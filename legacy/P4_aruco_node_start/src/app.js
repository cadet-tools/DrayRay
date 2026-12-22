import { TARGET_CONFIG as config } from './config.js';
import { el, bindRange, setStatus } from './dom.js';
import { CameraController } from './camera.js';
import { applyHomography, invert3x3, targetHomographyFromCorners } from './homography.js';
import { detectLaser } from './laser.js';
import { scoreOf, groupStats } from './scoring.js';
import { drawDigitalTarget } from './digitalTarget.js';
import { OpenCVArucoReader, tryCreateAutoCalibration, drawDetectedMarkers } from './aruco-opencv.js';

const video = el('video');
const overlay = el('overlay');
const overlayCtx = overlay.getContext('2d');

const processCanvas = document.createElement('canvas');
const processCtx = processCanvas.getContext('2d', { willReadFrequently: true });

const digital = el('digital');
const digitalCtx = digital.getContext('2d');

const camera = new CameraController({
  video,
  select: el('camSel'),
  status: el('camStatus'),
  processCanvas,
  overlayCanvas: overlay,
  processWidth: config.processWidth
});
const aruco = new OpenCVArucoReader(config);

let colorMode = 'any';
let mode = 'idle';              // idle | calibrating | live
let autoEnabled = true;
let frame = 0;
let calPts = [];
let H = null;
let Hinv = null;
let present = false;
let lastShotTime = -1e9;
let shots = [];

bindRange('thr', 'thrV');
bindRange('ref', 'refV');
el('widthCm').value = String(config.calibrationWidthCm);

document.querySelectorAll('#colorSeg button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('#colorSeg button').forEach((x) => x.classList.remove('on'));
    button.classList.add('on');
    colorMode = button.dataset.c;
  });
});

el('startBtn').addEventListener('click', async () => {
  const ok = await camera.start();
  if (ok) {
    el('calBtn').disabled = false;
    el('calClear').disabled = false;
    el('autoBtn').disabled = false;
    el('manualBtn').disabled = false;
    setPhase();
    requestAnimationFrame(loop);
  }
});

el('camSel').addEventListener('change', () => {
  if (camera.running) el('startBtn').click();
});

el('autoBtn').addEventListener('click', () => {
  autoEnabled = !autoEnabled;
  el('autoBtn').textContent = autoEnabled ? 'Auto: ieslēgts' : 'Auto: izslēgts';
  setStatus(el('arucoStatus'), autoEnabled ? 'ArUco: meklē marķierus' : 'ArUco: izslēgts', autoEnabled ? '' : 'warn');
});

el('manualBtn').addEventListener('click', () => {
  mode = 'calibrating';
  autoEnabled = false;
  el('autoBtn').textContent = 'Auto: izslēgts';
  calPts = [];
  H = null;
  Hinv = null;
  setPhase();
});

el('calBtn').addEventListener('click', () => {
  mode = 'calibrating';
  autoEnabled = false;
  el('autoBtn').textContent = 'Auto: izslēgts';
  calPts = [];
  H = null;
  Hinv = null;
  setPhase();
});

el('calClear').addEventListener('click', () => {
  mode = 'idle';
  calPts = [];
  H = null;
  Hinv = null;
  setPhase();
});

overlay.addEventListener('click', (event) => {
  if (mode !== 'calibrating') return;

  const rect = overlay.getBoundingClientRect();
  const x = (event.clientX - rect.left) * overlay.width / rect.width;
  const y = (event.clientY - rect.top) * overlay.height / rect.height;

  calPts.push({ x, y });

  if (calPts.length === 4) {
    try {
      H = targetHomographyFromCorners(calPts);
      Hinv = invert3x3(H);
      mode = 'live';
    } catch (error) {
      setStatus(el('arucoStatus'), 'Manuālā kalibrācija kļūdaina: ' + error.message, 'bad');
      mode = 'idle';
    }
  }
  setPhase();
});

el('resetBtn').addEventListener('click', resetSeries);
navigator.mediaDevices?.enumerateDevices().then(() => camera.listCameras()).catch(() => {});
drawDigitalTarget(digitalCtx, digital, shots, config);
setPhase();

function setPhase() {
  const phase = el('phase');
  if (!camera.running) {
    phase.innerHTML = 'Solis 1: <b>startē kameru</b>';
    return;
  }
  if (mode === 'calibrating') {
    phase.innerHTML = 'Solis 2: klikšķini stūri <b>' + (calPts.length + 1) + '</b> / 4';
    return;
  }
  if (mode === 'live') {
    phase.innerHTML = 'Solis 3: <b>šauj</b> — trāpījumi tiek skaitīti';
    return;
  }
  phase.innerHTML = autoEnabled ? 'Solis 2: <b>parādi kamerai ArUco mērķi</b>' : 'Solis 2: <b>spied „Kalibrēt”</b>';
}

function resetSeries() {
  shots = [];
  renderStats();
  drawDigitalTarget(digitalCtx, digital, shots, config);
  el('logBody').innerHTML = '';
  el('lastScore').textContent = '—';
}

function renderStats() {
  const n = shots.length;
  const total = shots.reduce((sum, shot) => sum + shot.score, 0);

  el('sShots').textContent = n;
  el('sTotal').textContent = total;
  el('sAvg').textContent = n ? (total / n).toFixed(1) : '—';
  el('sLast').textContent = n ? shots[n - 1].score : '—';

  if (n >= 2) {
    const widthCm = Number(el('widthCm').value) || config.calibrationWidthCm;
    const group = groupStats(shots, widthCm);
    el('sGrpP').textContent = group.percent.toFixed(1);
    el('sGrpM').textContent = group.mm.toFixed(0);
  } else {
    el('sGrpP').textContent = '—';
    el('sGrpM').textContent = '—';
  }
}

function drawManualPoints() {
  if (!calPts.length) return;

  overlayCtx.strokeStyle = '#ffb020';
  overlayCtx.fillStyle = '#ffb020';
  overlayCtx.lineWidth = Math.max(2, overlay.width / 350);
  overlayCtx.beginPath();

  calPts.forEach((point, i) => {
    if (i) overlayCtx.lineTo(point.x, point.y);
    else overlayCtx.moveTo(point.x, point.y);
  });

  if (calPts.length === 4) overlayCtx.closePath();
  overlayCtx.stroke();

  calPts.forEach((point, i) => {
    overlayCtx.beginPath();
    overlayCtx.arc(point.x, point.y, overlay.width / 120, 0, Math.PI * 2);
    overlayCtx.fill();
    overlayCtx.fillStyle = '#0c1011';
    overlayCtx.font = 'bold ' + (overlay.width / 60) + 'px monospace';
    overlayCtx.textAlign = 'center';
    overlayCtx.textBaseline = 'middle';
    overlayCtx.fillText(i + 1, point.x, point.y);
    overlayCtx.fillStyle = '#ffb020';
  });
}

function drawProjectedRings() {
  if (!Hinv) return;

  overlayCtx.strokeStyle = 'rgba(54,211,153,.55)';
  overlayCtx.lineWidth = Math.max(1, overlay.width / 500);

  for (let k = 10; k >= 2; k -= 2) {
    overlayCtx.beginPath();

    for (let a = 0; a <= 64; a++) {
      const t = a / 64 * Math.PI * 2;
      const rr = config.ringStep * k;
      const u = 0.5 + rr * Math.cos(t);
      const v = 0.5 + rr * Math.sin(t);
      const point = applyHomography(Hinv, u, v);
      if (a) overlayCtx.lineTo(point.x, point.y);
      else overlayCtx.moveTo(point.x, point.y);
    }

    overlayCtx.stroke();
  }
}

function tryAutoCalibrate() {
  if (!autoEnabled || !camera.running) return;

  frame++;
  if (frame % config.arucoEveryNFrames !== 0) return;

  const scaleX = overlay.width / processCanvas.width;
  const scaleY = overlay.height / processCanvas.height;
  const result = aruco.detect(processCanvas, scaleX, scaleY);

  if (!result.ready) {
    setStatus(el('arucoStatus'), 'ArUco: ' + result.error, 'warn');
    return;
  }

  drawDetectedMarkers(overlayCtx, result.markers);

  const calibration = tryCreateAutoCalibration(result.markers, config);
  if (!calibration.ok) {
    setStatus(el('arucoStatus'), 'ArUco: trūkst ID ' + calibration.missing.join(', '), 'warn');
    return;
  }

  H = calibration.H;
  Hinv = calibration.Hinv;
  mode = 'live';
  setStatus(el('arucoStatus'), 'ArUco: mērķis atrasts, auto kalibrācija aktīva', 'ok');
  setPhase();
}

function handleLaser(laser) {
  if (laser.detected) {
    overlayCtx.strokeStyle = '#ff3b30';
    overlayCtx.lineWidth = Math.max(2, overlay.width / 250);
    overlayCtx.beginPath();
    overlayCtx.arc(laser.x, laser.y, overlay.width / 45, 0, Math.PI * 2);
    overlayCtx.stroke();

    const now = performance.now();
    const refractory = Number(el('ref').value);

    if (mode === 'live' && H && !present && now - lastShotTime > refractory) {
      lastShotTime = now;
      const p = applyHomography(H, laser.x, laser.y);

      if (p.x > -0.1 && p.x < 1.1 && p.y > -0.1 && p.y < 1.1) {
        const score = scoreOf(p.x, p.y, config);
        shots.push({ u: p.x, v: p.y, score });

        el('lastScore').textContent = score;

        const row = document.createElement('tr');
        row.innerHTML = '<td>' + shots.length + '</td><td>' + score + '</td><td>' +
          (p.x * 100).toFixed(0) + '</td><td>' + (p.y * 100).toFixed(0) + '</td>';
        el('logBody').prepend(row);

        renderStats();
        drawDigitalTarget(digitalCtx, digital, shots, config);
      }
    }

    present = true;
  } else {
    present = false;
  }
}

function loop() {
  if (!camera.running) return;
  requestAnimationFrame(loop);

  if (video.readyState < 2) return;

  processCtx.drawImage(video, 0, 0, processCanvas.width, processCanvas.height);
  overlayCtx.clearRect(0, 0, overlay.width, overlay.height);

  drawManualPoints();
  tryAutoCalibrate();
  drawProjectedRings();

  const laser = detectLaser({
    canvas: processCanvas,
    ctx: processCtx,
    threshold: Number(el('thr').value),
    colorMode,
    overlayWidth: overlay.width,
    overlayHeight: overlay.height
  });

  handleLaser(laser);
}
