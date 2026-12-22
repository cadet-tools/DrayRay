// app.js — galvenā loģika
import { Sound } from './audio.js';
import { solveH, applyH, inv3, scoreOf, detectLaser, autoCorners, RING, OUTER } from './vision.js';

const PROC_W = 480;
const sound = new Sound();
const $ = s => document.querySelector(s);

const cfg = { shooters: 2, cameras: 1, shots: 5, detect: 'manual', widthCm: 18 };
const cameras = new Map();   // deviceId -> {stream,video,proc,pctx,lastData,ready}
let shooters = [];
let deviceList = [];
let seriesActive = false;

/* ---------------- Iestatīšana ---------------- */
function seg(id, key, cast = v => v) {
  document.querySelectorAll('#' + id + ' button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#' + id + ' button').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); cfg[key] = cast(b.dataset.v); sound.click();
    if (id === 'segShots') $('#shotsCustom').value = '';
  }));
}
seg('segShooters', 'shooters', Number);
seg('segCameras', 'cameras', Number);
seg('segShots', 'shots', Number);
seg('segDetect', 'detect');
$('#shotsCustom').addEventListener('input', e => {
  const v = parseInt(e.target.value, 10);
  if (v > 0) { cfg.shots = v; document.querySelectorAll('#segShots button').forEach(x => x.classList.remove('on')); }
});
$('#widthCm').addEventListener('input', e => cfg.widthCm = parseFloat(e.target.value) || 18);

$('#buildBtn').addEventListener('click', build);

async function build() {
  sound.resume(); sound.click();
  try {
    // atļauja + ierīču saraksts
    const tmp = await navigator.mediaDevices.getUserMedia({ video: true });
    tmp.getTracks().forEach(t => t.stop());
    deviceList = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
  } catch (e) {
    alert('Nevar piekļūt kamerai: ' + e.message + '\nVajag HTTPS vai localhost un kameras atļauju.');
    return;
  }
  $('#setup').style.display = 'none';
  $('#app').style.display = 'flex';
  $('#barShots').textContent = cfg.shots;
  $('#barDetect').textContent = cfg.detect === 'auto' ? 'automātiski' : 'manuāli';
  buildShooters();
}

function buildShooters() {
  const grid = $('#grid');
  grid.className = 'n' + cfg.shooters;
  grid.innerHTML = '';
  shooters = [];
  for (let i = 0; i < cfg.shooters; i++) {
    // noklusētā kamera: 1 kamera -> visiem pirmā; vairākas -> pa apli
    const dev = deviceList.length
      ? (cfg.cameras > 1 ? deviceList[i % deviceList.length] : deviceList[0]) : null;
    const s = new Shooter(i + 1, dev ? dev.deviceId : '');
    shooters.push(s);
    grid.appendChild(s.el);
    if (s.deviceId) ensureCamera(s.deviceId);
  }
  requestAnimationFrame(loop);
}

/* ---------------- Kameras ---------------- */
async function ensureCamera(deviceId) {
  if (cameras.has(deviceId)) return cameras.get(deviceId);
  const entry = { ready: false };
  cameras.set(deviceId, entry);
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } }
    });
    const video = document.createElement('video');
    video.srcObject = stream; video.playsInline = true; video.muted = true;
    await video.play();
    const proc = document.createElement('canvas');
    proc.width = PROC_W; proc.height = Math.round(PROC_W * video.videoHeight / video.videoWidth);
    Object.assign(entry, { stream, video, proc, pctx: proc.getContext('2d', { willReadFrequently: true }), ready: true });
  } catch (e) {
    entry.error = e.message;
  }
  return entry;
}

function deviceOptions(selected) {
  return deviceList.map((d, i) =>
    `<option value="${d.deviceId}" ${d.deviceId === selected ? 'selected' : ''}>${d.label || ('Kamera ' + (i + 1))}</option>`
  ).join('');
}

/* ---------------- Šāvējs ---------------- */
class Shooter {
  constructor(id, deviceId) {
    this.id = id;
    this.name = 'Šāvējs ' + id;
    this.deviceId = deviceId;
    this.color = 'red';
    this.calPts = [];
    this.H = null; this.Hinv = null;
    this.state = 'setup';      // setup | ready | countdown | shooting | done
    this.calibrating = false;
    this.shots = [];
    this.present = false; this.lastShotT = -1e9;
    this.startTime = 0;
    this._buildDom();
  }

  _buildDom() {
    const el = document.createElement('div');
    el.className = 'pane';
    el.innerHTML = `
      <div class="phead">
        <span class="dot"></span>
        <input class="name" value="${this.name}">
        <span class="pstate">jākalibrē</span>
        <span class="sp"></span>
        <select class="camSel">${deviceOptions(this.deviceId)}</select>
        <select class="clrSel">
          <option value="red">Sarkans</option><option value="green">Zaļš</option><option value="any">Jebkura</option>
        </select>
        <div class="ctl">
          <button class="calBtn">Kalibrēt</button>
          <button class="startBtn primary" disabled>Sākt</button>
          <button class="resetBtn danger">Restart</button>
        </div>
      </div>
      <div class="stagewrap">
        <canvas class="cam"></canvas>
        <canvas class="ov click"></canvas>
        <div class="hud"><span class="shots">0 / ${cfg.shots}</span><span class="tot">0 p</span></div>
        <div class="lastscore"></div>
        <div class="banner"><div class="big"></div></div>
      </div>
      <div class="footer">
        <span>Vid: <b class="fAvg">—</b></span>
        <span>Grupa: <b class="fGrp">—</b></span>
        <span>Laiks: <b class="fTime">—</b></span>
      </div>`;
    this.el = el;
    this.cam = el.querySelector('.cam'); this.cctx = this.cam.getContext('2d');
    this.ov = el.querySelector('.ov'); this.octx = this.ov.getContext('2d');
    this.q = s => el.querySelector(s);

    el.querySelector('.name').addEventListener('input', e => this.name = e.target.value);
    el.querySelector('.camSel').addEventListener('change', e => {
      this.deviceId = e.target.value; this.calPts = []; this.H = null; this.state = 'setup';
      ensureCamera(this.deviceId); this._setState();
    });
    el.querySelector('.clrSel').addEventListener('change', e => this.color = e.target.value);
    el.querySelector('.calBtn').addEventListener('click', () => { sound.click(); this.calibrate(); });
    el.querySelector('.startBtn').addEventListener('click', () => { sound.click(); this.startSeq(); });
    el.querySelector('.resetBtn').addEventListener('click', () => { sound.click(); this.restart(); });
    this.ov.addEventListener('click', e => this.onClick(e));
    this._setState();
  }

  cam_() { return cameras.get(this.deviceId); }

  calibrate() {
    const c = this.cam_();
    if (!c || !c.ready) { this._flashState('kamera nav gatava'); return; }
    if (cfg.detect === 'auto') {
      const pts = autoCorners(c.lastData, c.proc.width, c.proc.height);
      if (!pts) { this._flashState('auto neizdevās — mēģini manuāli'); return; }
      const sc = c.video.videoWidth / c.proc.width;
      this.calPts = pts.map(p => ({ x: p.x * sc, y: p.y * sc }));
      this._finishCalib();
    } else {
      this.calibrating = true; this.calPts = []; this.H = null; this.state = 'setup';
      this._setState('klikšķini stūri 1');
    }
  }
  _finishCalib() {
    const dst = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
    this.H = solveH(this.calPts, dst); this.Hinv = inv3(this.H);
    this.calibrating = false; this.shots = []; this.state = 'ready';
    this.q('.startBtn').disabled = false;
    this._setState();
  }

  onClick(e) {
    if (!this.calibrating) return;
    const r = this.ov.getBoundingClientRect();
    const px = (e.clientX - r.left) * this.ov.width / r.width;
    const py = (e.clientY - r.top) * this.ov.height / r.height;
    // šobrīd rāda pilnu kadru -> pane->native ar pašreizējo cover transformāciju
    const t = this._view;
    const nx = t.bx + (px - t.ox) / t.scale;
    const ny = t.by + (py - t.oy) / t.scale;
    this.calPts.push({ x: nx, y: ny });
    if (this.calPts.length === 4) this._finishCalib();
    else this._setState('klikšķini stūri ' + (this.calPts.length + 1));
  }

  startSeq() {
    if (this.state !== 'ready') return;
    this.state = 'countdown'; this._setState();
    sound.countdown(() => this._fire());
  }
  _fire() {
    this.shots = []; this.state = 'shooting'; this.startTime = performance.now();
    this.q('.lastscore').textContent = ''; this.q('.banner').classList.remove('show');
    this._setState(); seriesActive = true;
  }
  restart() {
    this.shots = []; this.lastShotT = -1e9;
    this.state = this.H ? 'ready' : 'setup';
    this.q('.lastscore').textContent = ''; this.q('.banner').classList.remove('show');
    this._updateStats(); this._setState();
  }

  register(u, v) {
    const sc = scoreOf(u, v);
    this.shots.push({ u, v, score: sc, t: (performance.now() - this.startTime) / 1000 });
    sound.shot();
    this.q('.lastscore').textContent = sc;
    this._updateStats();
    if (this.shots.length >= cfg.shots) this._finish();
  }
  _finish() {
    this.state = 'done'; this._setState();
    const b = this.q('.banner'); b.querySelector('.big').textContent = this.totalPts() + ' p';
    b.classList.add('show');
    sound.shooterDone(this.id);
    checkAllDone();
  }

  totalPts() { return this.shots.reduce((s, x) => s + x.score, 0); }

  _updateStats() {
    const n = this.shots.length;
    this.q('.shots').innerHTML = `<b>${n}</b> / ${cfg.shots}`;
    this.q('.tot').textContent = this.totalPts() + ' p';
    this.q('.fAvg').textContent = n ? (this.totalPts() / n).toFixed(1) : '—';
    let maxd = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++)
      maxd = Math.max(maxd, Math.hypot(this.shots[i].u - this.shots[j].u, this.shots[i].v - this.shots[j].v));
    this.q('.fGrp').textContent = n >= 2 ? (maxd * cfg.widthCm * 10).toFixed(0) + ' mm' : '—';
    const last = this.shots[n - 1];
    this.q('.fTime').textContent = last ? last.t.toFixed(1) + ' s' : '—';
  }

  _setState(msg) {
    const map = { setup: 'jākalibrē', ready: 'gatavs', countdown: 'gatavies...', shooting: 'šauj!', done: 'pabeigts' };
    this.q('.pstate').textContent = msg || map[this.state] || '';
    this.el.classList.toggle('shooting', this.state === 'shooting');
    this.el.classList.toggle('done', this.state === 'done');
    this.ov.classList.toggle('click', this.calibrating);
  }
  _flashState(m) { this._setState(m); setTimeout(() => this._setState(), 1800); }

  // skata transformācija (avota apgabals -> paneļa pikseļi, cover)
  _computeView(c) {
    const vw = c.video.videoWidth, vh = c.video.videoHeight;
    let bx = 0, by = 0, bw = vw, bh = vh;
    if (this.H && this.calPts.length === 4 && !this.calibrating) {
      const xs = this.calPts.map(p => p.x), ys = this.calPts.map(p => p.y);
      bx = Math.min(...xs); by = Math.min(...ys);
      bw = Math.max(...xs) - bx; bh = Math.max(...ys) - by;
      const pad = 0.08; bx -= bw * pad; by -= bh * pad; bw *= 1 + 2 * pad; bh *= 1 + 2 * pad;
    }
    const PW = this.ov.width, PH = this.ov.height;
    const scale = Math.max(PW / bw, PH / bh);
    const ox = (PW - bw * scale) / 2, oy = (PH - bh * scale) / 2;
    this._view = { bx, by, bw, bh, scale, ox, oy };
    return this._view;
  }
  toPane(nx, ny) { const t = this._view; return { x: t.ox + (nx - t.bx) * t.scale, y: t.oy + (ny - t.by) * t.scale }; }

  render(c) {
    // sinhronizē izšķirtspēju ar izmēru
    const w = this.cam.clientWidth, h = this.cam.clientHeight;
    if (w && (this.cam.width !== w || this.cam.height !== h)) {
      this.cam.width = this.ov.width = w; this.cam.height = this.ov.height = h;
    }
    this.octx.clearRect(0, 0, this.ov.width, this.ov.height);

    if (this.state === 'done') { this._drawDigital(); return; }
    if (!c || !c.ready) { this.cctx.fillStyle = '#000'; this.cctx.fillRect(0, 0, this.cam.width, this.cam.height); return; }

    const t = this._computeView(c);
    this.cctx.drawImage(c.video, t.bx, t.by, t.bw, t.bh, t.ox, t.oy, t.bw * t.scale, t.bh * t.scale);

    // kalibrēšanas punkti
    if (this.calibrating && this.calPts.length) {
      const o = this.octx; o.strokeStyle = '#ffb020'; o.fillStyle = '#ffb020'; o.lineWidth = 2;
      o.beginPath();
      this.calPts.forEach((p, i) => { const q = this.toPane(p.x, p.y); i ? o.lineTo(q.x, q.y) : o.moveTo(q.x, q.y); });
      o.stroke();
      this.calPts.forEach((p, i) => { const q = this.toPane(p.x, p.y); o.beginPath(); o.arc(q.x, q.y, 7, 0, 7); o.fill();
        o.fillStyle = '#0c1011'; o.font = 'bold 11px monospace'; o.textAlign = 'center'; o.textBaseline = 'middle';
        o.fillText(i + 1, q.x, q.y); o.fillStyle = '#ffb020'; });
    }

    // mērķa robežas + viegls iekrāsojums (kad kalibrēts)
    if (this.Hinv && !this.calibrating) {
      const o = this.octx;
      // ārējā kontūra (mērķa kvadrāts) ar caurspīdīgu pildījumu
      const corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => {
        const p = applyH(this.Hinv, u, v); return this.toPane(p.x, p.y);
      });
      o.beginPath(); corners.forEach((q, i) => i ? o.lineTo(q.x, q.y) : o.moveTo(q.x, q.y)); o.closePath();
      o.fillStyle = 'rgba(54,211,153,.10)'; o.fill();
      o.strokeStyle = 'rgba(54,211,153,.6)'; o.lineWidth = 2; o.stroke();
      // gredzeni
      o.strokeStyle = 'rgba(54,211,153,.45)'; o.lineWidth = 1.2;
      for (let k = 10; k >= 2; k -= 2) {
        o.beginPath();
        for (let a = 0; a <= 48; a++) {
          const ang = a / 48 * 6.2832, rr = RING * k;
          const p = applyH(this.Hinv, 0.5 + rr * Math.cos(ang), 0.5 + rr * Math.sin(ang));
          const q = this.toPane(p.x, p.y); a ? o.lineTo(q.x, q.y) : o.moveTo(q.x, q.y);
        }
        o.stroke();
      }
      // jau reģistrētie šāvieni dzīvajā skatā
      this.shots.forEach((s, i) => {
        const p = applyH(this.Hinv, s.u, s.v), q = this.toPane(p.x, p.y);
        o.beginPath(); o.arc(q.x, q.y, 5, 0, 7); o.fillStyle = '#ff3b30'; o.fill();
        o.fillStyle = '#fff'; o.font = 'bold 8px monospace'; o.fillText(i + 1, q.x, q.y);
      });
    }

    // detektēšana
    if (this.H && c.lastData) {
      const sc = c.proc.width / c.video.videoWidth;
      const xs = this.calPts.map(p => p.x * sc), ys = this.calPts.map(p => p.y * sc);
      const bbox = { x0: Math.min(...xs) - 5, y0: Math.min(...ys) - 5, x1: Math.max(...xs) + 5, y1: Math.max(...ys) + 5 };
      const thr = 235, det = detectLaser(c.lastData, c.proc.width, c.proc.height, bbox, thr, this.color);
      const detected = det.n >= 2;
      this.q('.dot') && (this.el.querySelector('.dot').className = 'dot' + (detected ? ' live' : ''));
      if (detected) {
        const nx = det.x / sc, ny = det.y / sc, q = this.toPane(nx, ny);
        const o = this.octx; o.strokeStyle = '#ff3b30'; o.lineWidth = 2;
        o.beginPath(); o.arc(q.x, q.y, 9, 0, 7); o.stroke();
        const now = performance.now();
        if (this.state === 'shooting' && !this.present && now - this.lastShotT > 280) {
          this.lastShotT = now;
          const p = applyH(this.H, nx, ny);
          if (p.x > -0.12 && p.x < 1.12 && p.y > -0.12 && p.y < 1.12) this.register(p.x, p.y);
        }
        this.present = true;
      } else this.present = false;
    }
  }

  _drawDigital() {
    const ctx = this.cctx, W = this.cam.width, H = this.cam.height;
    ctx.fillStyle = '#0c1113'; ctx.fillRect(0, 0, W, H);
    const c = Math.min(W, H) / 2, cx = W / 2, cy = H / 2, R = c * 0.82;
    for (let k = 10; k >= 1; k--) {
      ctx.beginPath(); ctx.arc(cx, cy, R * (RING * k / OUTER), 0, 7);
      ctx.strokeStyle = k === 10 ? '#36d399' : '#2c3a36'; ctx.lineWidth = k === 10 ? 1.6 : 1; ctx.stroke();
    }
    this.shots.forEach((s, i) => {
      const x = cx + (s.u - 0.5) / OUTER * R, y = cy + (s.v - 0.5) / OUTER * R;
      const last = i === this.shots.length - 1;
      ctx.beginPath(); ctx.arc(x, y, last ? 7 : 5, 0, 7);
      ctx.fillStyle = last ? '#ff3b30' : '#e8f1ec'; ctx.fill();
      ctx.fillStyle = '#0c1011'; ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(i + 1, x, y);
    });
    ctx.fillStyle = '#36d399'; ctx.font = 'bold ' + Math.round(W / 14) + 'px ui-monospace,monospace';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(this.totalPts() + ' p', 12, 10);
    ctx.font = Math.round(W / 26) + 'px ui-monospace,monospace'; ctx.fillStyle = '#7d8e88';
    ctx.fillText(this.shots.length + ' šāvieni', 12, 14 + W / 14);
  }
}

/* ---------------- Globālie ---------------- */
function checkAllDone() {
  const active = shooters.some(s => s.state === 'shooting' || s.state === 'countdown');
  if (seriesActive && !active) { seriesActive = false; sound.stopAll(); }
}

$('#globalStart').addEventListener('click', () => {
  sound.click();
  const ready = shooters.filter(s => s.state === 'ready');
  if (!ready.length) return;
  ready.forEach(s => { s.state = 'countdown'; s._setState(); });
  sound.countdown(() => { ready.forEach(s => s._fire()); });
});
$('#globalReset').addEventListener('click', () => { sound.click(); shooters.forEach(s => s.restart()); });
$('#soundBtn').addEventListener('click', () => {
  sound.enabled = !sound.enabled; sound.resume();
  $('#soundBtn').textContent = sound.enabled ? '🔊 Skaņa' : '🔇 Klusums';
});
$('#fsBtn').addEventListener('click', () => {
  sound.click();
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
});
$('#exitBtn').addEventListener('click', () => location.reload());

/* ---------------- Cikls ---------------- */
function loop() {
  requestAnimationFrame(loop);
  // katru kameru apstrādā vienreiz
  for (const c of cameras.values()) {
    if (!c.ready || c.video.readyState < 2) continue;
    c.pctx.drawImage(c.video, 0, 0, c.proc.width, c.proc.height);
    c.lastData = c.pctx.getImageData(0, 0, c.proc.width, c.proc.height).data;
  }
  shooters.forEach(s => s.render(s.cam_()));
}
