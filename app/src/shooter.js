import { TARGET_CONFIG } from './config.js';
import { applyHomography, invert3x3, targetHomographyFromCorners } from './homography.js';
import { calibrationFromMarkers, drawDetectedMarkers } from './aruco-opencv.js';
import { detectLaserInRegion, drawDetectionMask, measureRegionLight, buildRegionGrid, findDeltaSpot, analyzeSpotAt } from './laser.js';
import { scoreOf, groupStats, seriesSummary } from './scoring.js';
import { drawDigitalTarget, drawShotTraces } from './digitalTarget.js';

const TRACE_MIN_DIST = 0.0006;
const TRACE_MAX_POINTS = 500;
const TRACE_CAPTURE_MS = 1200;
function adaptiveHAlpha(jump) {
  if (jump >= 0.10) return 1;
  if (jump >= 0.04) return 0.68;
  if (jump >= 0.015) return 0.34;
  return 0.08;
}

function adaptiveViewAlpha(jump) {
  if (jump >= 0.10) return 0.58;
  if (jump >= 0.04) return 0.36;
  if (jump >= 0.015) return 0.2;
  return 0.1;
}

// Canvas tekstiem: tulkojums, ja ieslēgta EN valoda.
const tr = (text) => (window.DRYRAY_I18N && window.DRYRAY_I18N.tr ? window.DRYRAY_I18N.tr(text) : text);

// Raksta DOM tikai tad, ja teksts mainījies. Tulkotājs LV tekstu glabā __lv laukā.
function setText(node, text) {
  const shown = node.__en !== undefined && node.textContent === node.__en ? node.__lv : node.textContent;
  if (shown !== text) node.textContent = text;
}

const SHOOTER_COLORS = ['#36d399', '#1f9bff', '#ffb020', '#ff6b6b'];

const STATE = {
  IDLE: 'idle',
  CALIBRATING: 'calibrating',
  READY: 'ready',
  ARMED: 'armed',
  COUNTDOWN: 'countdown',
  LIVE: 'live',
  PAUSED: 'paused',
  DONE: 'done'
};

export class Shooter {
  constructor({ index, camera, target, settings, audio, onFinish, onState, onRetryCamera }) {
    this.index = index;
    this.camera = camera;
    this.target = target;          // { name, ids }
    this.settings = settings;      // koplietots iestatījumu objekts
    this.audio = audio;
    this.onFinish = onFinish;
    this.onState = onState;              // sesija atjauno kopējo statusu
    this.onRetryCamera = onRetryCamera;  // „Atjaunot kameru”
    this._pausedAt = null;
    this._resultKey = '';                // kas jau uzzīmēts rezultātu skatā

    this.targetIndex = Math.max(0, TARGET_CONFIG.targets.indexOf(target));
    this._smoothH = null;       // nogludinātā homogrāfija (pret raustīšanos)
    this._smoothViewSrc = null;
    this._smoothViewDst = null;
    this._lastCalibFrame = -1;
    this._calibJump = 0;
    this.color = SHOOTER_COLORS[(index - 1) % SHOOTER_COLORS.length];
    this.mode = settings.detectionMode || 'auto'; // auto | manual
    this.state = STATE.IDLE;
    this.H = null;
    this.Hinv = null;
    this.calPts = [];
    this.shots = [];
    this.prepShots = [];
    this.shotCount = settings.shotCount;
    this._prepStartTime = null;
    this._lastPrepRegisterTime = null;
    this.present = false;
    this._pendingHit = null;      // IR režīms: kandidāts, kas gaida apstiprinājumu (N kadri pēc kārtas)
    this._bgGrid = null;          // mērķa zonas "miera" spilgtuma atsauce (fona atņemšanai)
    this._bgNoise = 0;            // izmērītais fona trokšņa maksimums (adaptīvam slieksnim)
    this._laserMark = null;       // pēdējā detektētā lāzera pozīcija + laiks (sarkanajam aplim)
    this.lastShotTime = -1e9;
    this._liveStartTime = null;
    this._lastShotRegisterTime = null;
    this._traceT0 = null;
    this._traceWindowUntil = 0;
    this._highlightShot = -1;
    this._shotHitAreas = [];
    this._countdownGen = 0;
    this.showTraces = true;
    this.countLabel = null;
    this.viewSrc = { x0: 0, y0: 0, x1: 1, y1: 1 };
    this.viewDst = { x: 0, y: 0, w: 1, h: 1 };

    this._buildDom();
    this._bind();
    this.render();
  }

  // ---------- DOM ----------
  _buildDom() {
    const root = document.createElement('section');
    root.className = 'shooter';
    root.style.setProperty('--sh', this.color);

    root.innerHTML = `
      <div class="shooter-head">
        <div class="title">
          <span class="badge">${this.index}</span>
          <div>
            <div class="name">Šāvējs ${this.index}</div>
            <div class="sub"></div>
          </div>
        </div>
        <div class="head-ctl">
          <div class="target-picker">
            <select class="target-select" title="Kuru mērķi (ArUco kodus) šis logs uztver" aria-label="Izvēlēties mērķi"></select>
          </div>
          <button class="mode-toggle ghost" type="button"></button>
        </div>
      </div>
      <div class="view-wrap">
        <div class="view-target">
          <canvas class="view"></canvas>
          <button class="frame-icon fullscreen-toggle" type="button" title="Atvērt šo šāvēja logu pilnekrānā" aria-label="Pilnekrāns">⛶</button>
          <div class="phase"></div>
          <button class="cam-retry primary hidden" type="button">Atjaunot kameru</button>
          <div class="result-badge"></div>
          <div class="light-hud" title="Gaismas līmenis mērķa zonā">
            <span class="lh-peak">Pīķis —</span>
            <span class="lh-bg">Fons —</span>
            <span class="lh-state"></span>
          </div>
        </div>
        <aside class="shot-catalog hidden">
          <div class="catalog-head">
            <div class="catalog-stat"><span>Šāvieni</span><b class="cat-rounds">0</b></div>
            <div class="catalog-stat"><span>Kopā</span><b class="cat-total">0</b></div>
            <div class="catalog-stat"><span>Laiks</span><b class="cat-time">0s</b></div>
          </div>
          <div class="catalog-cols"><span>Šāviens</span><span>Punkti</span><span>Laiks</span></div>
          <div class="catalog-body"></div>
        </aside>
      </div>
      <div class="scoreboard">
        <div class="stat"><span>Šāvieni</span><b class="s-shots">0 / 0</b></div>
        <div class="stat"><span>Pēdējais</span><b class="s-last">—</b></div>
        <div class="stat"><span>Kopā</span><b class="s-total">0</b></div>
        <div class="stat"><span>Labākais</span><b class="s-best">—</b></div>
      </div>
      <div class="shot-strip"></div>
      <div class="shooter-controls">
        <button class="start primary" type="button">Sākt</button>
        <button class="pause-toggle ghost hidden" type="button">Pauze</button>
        <button class="arm-toggle ghost" type="button" title="Atļaut šaut sagatavošanās režīmā bez Sākt">Ieroči</button>
        <button class="trace-toggle ghost on" type="button" title="Rādīt vai paslēpt noviržu trases">Novirzes</button>
        <button class="restart ghost" type="button">Restartēt</button>
      </div>
    `;

    this.root = root;
    this.viewWrap = root.querySelector('.view-wrap');
    this.canvas = root.querySelector('.view');
    this.catalogEl = root.querySelector('.shot-catalog');
    this.catalogBody = root.querySelector('.catalog-body');
    this.catRounds = root.querySelector('.cat-rounds');
    this.catTotal = root.querySelector('.cat-total');
    this.catTime = root.querySelector('.cat-time');
    this.ctx = this.canvas.getContext('2d');
    this.subEl = root.querySelector('.sub');
    this.phaseEl = root.querySelector('.phase');
    this.resultBadge = root.querySelector('.result-badge');
    this.lightHud = root.querySelector('.light-hud');
    this.lhPeak = root.querySelector('.lh-peak');
    this.lhBg = root.querySelector('.lh-bg');
    this.lhState = root.querySelector('.lh-state');
    this.modeBtn = root.querySelector('.mode-toggle');
    this.fullscreenBtn = root.querySelector('.fullscreen-toggle');
    this.targetSelect = root.querySelector('.target-select');
    this.startBtn = root.querySelector('.start');
    this.pauseBtn = root.querySelector('.pause-toggle');
    this.camRetryBtn = root.querySelector('.cam-retry');
    this.armBtn = root.querySelector('.arm-toggle');
    this.traceBtn = root.querySelector('.trace-toggle');
    this.restartBtn = root.querySelector('.restart');
    this.stripEl = root.querySelector('.shot-strip');
    this.elShots = root.querySelector('.s-shots');
    this.elLast = root.querySelector('.s-last');
    this.elTotal = root.querySelector('.s-total');
    this.elBest = root.querySelector('.s-best');

    TARGET_CONFIG.targets.forEach((t, i) => {
      const o = document.createElement('option');
      o.value = String(i);
      o.textContent = t.name;
      if (i === this.targetIndex) o.selected = true;
      this.targetSelect.appendChild(o);
    });

    this._updateModeBtn();
    this._updateArmBtn();
    this._updateTraceBtn();
    this._updateSub();
    this._renderScore();
  }

  _idList() {
    const ids = this.target.ids;
    return [ids.topLeft, ids.topRight, ids.bottomRight, ids.bottomLeft];
  }

  _updateSub() {
    const cam = this.camera.label ? this.shortLabel(this.camera.label) : 'kamera';
    this.subEl.textContent = `ID ${this._idList().join('/')} · ${cam}`;
  }

  shortLabel(s) {
    return s.length > 18 ? s.slice(0, 16) + '…' : s;
  }

  _bind() {
    this.startBtn.addEventListener('click', () => this._onStartClick());
    this.pauseBtn.addEventListener('click', () => {
      this.audio.click();
      if (this.isPaused) this.resume(); else this.pause();
    });
    this.camRetryBtn.addEventListener('click', () => {
      this.audio.click();
      if (this.onRetryCamera) this.onRetryCamera(this.camera);
    });
    this.armBtn.addEventListener('click', () => this._toggleArm());
    this.traceBtn.addEventListener('click', () => this._toggleTraces());
    this.restartBtn.addEventListener('click', () => { this.audio.click(); this.restart(); });
    this.modeBtn.addEventListener('click', () => { this.audio.click(); this.toggleMode(); });
    if (this.fullscreenBtn) this.fullscreenBtn.addEventListener('click', () => { this.audio.click(); this.toggleFullscreen(); });
    this.targetSelect.addEventListener('change', () => {
      this.audio.click();
      this.changeTarget(Number(this.targetSelect.value));
    });
    this.canvas.addEventListener('click', (e) => this._onCanvasClick(e));
    this.canvas.addEventListener('mousemove', (e) => this._onCanvasHover(e));
    this.canvas.addEventListener('mouseleave', () => this._setHighlight(-1));
  }

  toggleFullscreen() {
    const target = this.root;
    if (!document.fullscreenElement) {
      if (target.requestFullscreen) target.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    }
  }

  changeTarget(idx) {
    if (this.isActive) { this.targetSelect.value = String(this.targetIndex); return; }
    this.targetIndex = idx;
    this.target = TARGET_CONFIG.targets[idx];
    this._recalibrate();
    this._updateSub();
  }

  // Aizmirst kalibrāciju un sērijas rezultātus (mainīts mērķis vai noteikšanas režīms).
  _recalibrate() {
    this.H = null; this.Hinv = null; this.calPts = []; this._resetCalibSmooth();
    this._clearPrepShots();
    this._resetSession();
    this.render();
    this._notify();
  }

  _notify() { if (this.onState) this.onState(this); }

  _updateModeBtn() {
    this.modeBtn.textContent = this.mode === 'auto' ? 'Auto' : 'Man.';
    this.modeBtn.classList.toggle('on', this.mode === 'auto');
  }

  toggleMode() {
    if (this.isActive) return;
    this.mode = this.mode === 'auto' ? 'manual' : 'auto';
    this._updateModeBtn();
    this._recalibrate();
  }

  _resetCalibSmooth() {
    this._smoothH = null;
    this._smoothViewSrc = null;
    this._smoothViewDst = null;
    this._lastCalibFrame = -1;
    this._calibJump = 0;
  }

  _lerp(a, b, t) { return a + t * (b - a); }

  _smoothBox(prev, next, t) {
    if (!prev) return { x0: next.x0, y0: next.y0, x1: next.x1, y1: next.y1 };
    return {
      x0: this._lerp(prev.x0, next.x0, t),
      y0: this._lerp(prev.y0, next.y0, t),
      x1: this._lerp(prev.x1, next.x1, t),
      y1: this._lerp(prev.y1, next.y1, t)
    };
  }

  _smoothDst(prev, next, t) {
    if (!prev) return { x: next.x, y: next.y, w: next.w, h: next.h };
    return {
      x: this._lerp(prev.x, next.x, t),
      y: this._lerp(prev.y, next.y, t),
      w: this._lerp(prev.w, next.w, t),
      h: this._lerp(prev.h, next.h, t)
    };
  }

  // ---------- Koordinātu pārveidojumi ----------
  // viewSrc — avota apgabals kamerā (cam-norm), viewDst — zīmējamais taisnstūris canvas (px).
  // Tas ļauj "contain" režīmā parādīt visu mērķi (ar marķieriem) bez nogriešanas.
  _normToCanvas(p) {
    const s = this.viewSrc, d = this.viewDst;
    const u = (p.x - s.x0) / (s.x1 - s.x0);
    const v = (p.y - s.y0) / (s.y1 - s.y0);
    return { x: d.x + u * d.w, y: d.y + v * d.h };
  }

  _canvasToNorm(cx, cy) {
    const s = this.viewSrc, d = this.viewDst;
    const u = (cx - d.x) / d.w;
    const v = (cy - d.y) / d.h;
    return { x: s.x0 + u * (s.x1 - s.x0), y: s.y0 + v * (s.y1 - s.y0) };
  }

  _unitToCanvas(u, v) {
    const cam = applyHomography(this.Hinv, u, v);
    return this._normToCanvas(cam);
  }

  get _aspect() { return this.settings.targetAspect || 1; }

  // Mērķa plaknes stūru (unit-rect) projekcijas robežkaste kamerā (cam-norm).
  _camBBoxOfUnitRect(ux0, uy0, ux1, uy1) {
    const corners = [[ux0, uy0], [ux1, uy0], [ux1, uy1], [ux0, uy1]]
      .map(([u, v]) => applyHomography(this.Hinv, u, v));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const c of corners) {
      x0 = Math.min(x0, c.x); y0 = Math.min(y0, c.y);
      x1 = Math.max(x1, c.x); y1 = Math.max(y1, c.y);
    }
    return {
      x0: Math.max(0, x0), y0: Math.max(0, y0),
      x1: Math.min(1, x1), y1: Math.min(1, y1)
    };
  }

  // Lāzera detektēšanas apgabals (mērķa gredzenu zona) cam-norm koordinātēs.
  _targetBBox(pad = 1.0) {
    if (!this.Hinv) return { x0: 0, y0: 0, x1: 1, y1: 1 };
    const A = this._aspect;
    const bb = this._camBBoxOfUnitRect(0, 0, 1, A);
    const mx = (bb.x1 - bb.x0) * (pad - 1) / 2;
    const my = (bb.y1 - bb.y0) * (pad - 1) / 2;
    return {
      x0: Math.max(0, bb.x0 - mx), y0: Math.max(0, bb.y0 - my),
      x1: Math.min(1, bb.x1 + mx), y1: Math.min(1, bb.y1 + my)
    };
  }

  _onCanvasClick(e) {
    if (this.mode !== 'manual' || !this.camera.ready) return;
    // Sērijas laikā un rezultātu skatā klikšķis nedrīkst nejauši dzēst kalibrāciju.
    if (this.isActive || this.state === STATE.DONE || this.state === STATE.ARMED) return;
    if (this.state !== STATE.CALIBRATING) {
      // Sākt manuālo kalibrāciju pēc pirmā klikšķa.
      this.state = STATE.CALIBRATING;
      this.calPts = [];
    }
    const rect = this.canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * this.canvas.width / rect.width;
    const cy = (e.clientY - rect.top) * this.canvas.height / rect.height;
    this.calPts.push(this._canvasToNorm(cx, cy));

    if (this.calPts.length === 4) {
      try {
        this.H = targetHomographyFromCorners(this.calPts, this._aspect);
        this.Hinv = invert3x3(this.H);
        this.state = STATE.READY;
      } catch (_) {
        this.calPts = [];
        this.state = STATE.IDLE;
      }
    }
    this.render();
  }

  // ---------- Atjaunināšana (no sesijas cikla) ----------
  update() {
    if (!this.camera.ready) return;

    // Auto kalibrācija, kamēr nešauj. Mērķi atrod pēc UNIKĀLAJIEM ArUco ID, un
    // homogrāfiju aprēķina no VISIEM 16 marķieru stūriem (mazākie kvadrāti) —
    // tas izlīdzina troksni un nelielu mērķa salocīšanos (centrs nenobīdās).
    // Matricu papildus nogludina laikā (EMA); strauja kustība tiek pieķerta uzreiz.
    if (this.mode === 'auto' && (this.state === STATE.IDLE || this.state === STATE.READY)) {
      const cal = calibrationFromMarkers(this.camera.markers, this.target.ids, TARGET_CONFIG);
      if (cal) {
        const frameId = this.camera.markersFrame;
        if (!this._smoothH) {
          this._smoothH = cal.H.slice();
          this._lastCalibFrame = frameId;
        } else if (frameId !== this._lastCalibFrame) {
          this._lastCalibFrame = frameId;
          const A = this._aspect;
          const c1 = applyHomography(invert3x3(this._smoothH), 0.5, A / 2);
          const c2 = applyHomography(cal.Hinv, 0.5, A / 2);
          const jump = Math.hypot(c1.x - c2.x, c1.y - c2.y);
          this._calibJump = Math.max(jump, this._calibJump * 0.6);
          const a = adaptiveHAlpha(jump);
          for (let i = 0; i < 9; i++) this._smoothH[i] += a * (cal.H[i] - this._smoothH[i]);
        }
        this.H = this._smoothH.slice();
        this.Hinv = invert3x3(this.H);
        if (this.state === STATE.IDLE) this.state = STATE.READY;
      }
      // Ja mērķis pazūd, READY paliek ar pēdējo H (toleranti).
    }
    if (this._calibJump > 0.001) this._calibJump *= 0.9;

    // Lāzera detektēšana oficiālajā šaušanā vai sagatavošanās režīmā.
    if ((this.state === STATE.LIVE || this.state === STATE.ARMED) && this.H && this.camera.frameData) {
      this._processLaserFrame();
    } else {
      this._lastLaser = null;
      // Ārpus šaušanas: mēra gaismas līmeni mērķa zonā (diagnostikai).
      if (this.H && this.camera.frameData) {
        this._captureBackground();
        this._light = measureRegionLight(
          this.camera.frameData, this.camera.processCanvas.width,
          this.camera.processCanvas.height, this._targetBBox(1.0), this._effectiveThreshold()
        );
      } else {
        this._light = null;
      }
    }
    this._updateLightHud();

    this.render();
  }

  _exposureGain() {
    return this.camera?.exposureGain || 1;
  }

  _effectiveThreshold() {
    const gain = this._exposureGain();
    return Math.max(55, Math.min(250, Math.round(this.settings.threshold * gain)));
  }

  _detectLaser(relaxed = false) {
    const fd = this.camera.frameData;
    const region = this._targetBBox(1.12);
    const w = this.camera.processCanvas.width;
    const h = this.camera.processCanvas.height;
    const thr = relaxed
      ? Math.max(65, this._effectiveThreshold() - 35)
      : this._effectiveThreshold();
    return detectLaserInRegion(
      fd, w, h, region, thr, this.settings.colorMode, this._laserOpts(relaxed)
    );
  }

  _targetPt(lx, ly) {
    const p = applyHomography(this.H, lx, ly);
    const A = this._aspect;
    return p.x > -0.08 && p.x < 1.08 && p.y > -0.08 && p.y < A + 0.08 ? p : null;
  }

  _processLaserFrame() {
    const now = performance.now();
    const prep = this.state === STATE.ARMED;
    const tracing = now <= this._traceWindowUntil && (
      prep ? this.prepShots.length > 0 : this.shots.length > 0
    );

    // Stingrā detektēšana — šāviena reģistrācijai.
    const delta = this._detectLaserDelta();
    let strict = delta && delta.detected ? delta : null;
    let diag = delta || null;
    if (!strict) {
      const abs = this._detectLaser(false);
      if (abs.detected) strict = abs;
      diag = diag || abs;
    }

    // IR režīma papildu vārti: īsts 780 nm punkts piesātinās (pīķis ~255). Apkārtējais
    // IR (saule, kvēlspuldze) parasti nepiesātinās pie zemas ekspozīcijas, tāpēc prasām
    // gandrīz piesātinātu pīķi — tas nogriež lielāko daļu viltus kandidātu jau pirms
    // laika apstiprinājuma.
    if (strict && this.settings.cameraProfile === 'ir') {
      // Pīķa slieksnis seko "Spilgtuma slieksnis" regulatoram (mīnus neliela rezerve),
      // lai lietotājs to var noskaņot bez atsevišķa regulatora: zemāks slieksnis =
      // uztver vājāku/tālāku punktu, augstāks = stingrāk pret apkārtējo IR.
      const minPeak = Math.max(150, Math.min(this.settings.irMinPeak ?? 225, this.settings.threshold - 10));
      if ((strict.peak || 0) < minPeak) { diag = strict; strict = null; }
    }

    // Izsekošanas logā: vājāks detektors turpina trasēt pēc reģistrācijas.
    let traceLaser = strict;
    if (tracing && !strict?.detected) {
      const relaxed = this._detectLaser(true);
      if (relaxed.detected) traceLaser = relaxed;
      diag = diag || relaxed;
    }

    this._lastLaser = strict?.detected ? strict : (traceLaser?.detected ? traceLaser : diag);
    this._light = this._lastLaser;

    if (strict?.detected) {
      if (this.settings.cameraProfile === 'ir') {
        this._handleStrictIr(strict, now, prep, tracing);
      } else {
        this._handleStrictWebcam(strict, now, prep, tracing);
      }
      return;
    }

    if (traceLaser?.detected && tracing) {
      const p = this._targetPt(traceLaser.x, traceLaser.y);
      if (p) this._appendTrace(p.x, p.y, now);
      this.present = false;
      return;
    }

    this.present = false;
    // IR režīmā nokrīt apstiprinājuma skaitītājs tikai pēc reāla pārtraukuma (lai viens
    // izlaists kadrs ātrā kamerā nesabojā secību).
    if (this._pendingHit && now - this._pendingHit.t > (this.settings.irConfirmGapMs ?? 130)) {
      this._pendingHit = null;
    }
    this._captureBackground();
  }

  // Vecā (web kameras) uzvedība — nemainīta. Viens detektēts kadrs = šāviens.
  _handleStrictWebcam(strict, now, prep, tracing) {
    const p = this._targetPt(strict.x, strict.y);
    // Pieraksta pēdējo detektēto pozīciju (sarkanajam aplim), lai vari izsekot šāvienam.
    this._laserMark = { x: strict.x, y: strict.y, t: now };
    if (p) {
      if (!this.present && now - this.lastShotTime > this.settings.refractory) {
        this.lastShotTime = now;
        this._registerShot(p.x, p.y, now, prep);
      } else if (tracing) {
        this._appendTrace(p.x, p.y, now);
      }
    }
    this.present = true;
  }

  // Jaunā (IR / global shutter) uzvedība — punktam jāparādās VAIRĀKOS kadros pēc kārtas
  // aptuveni vienā vietā, pirms to ieskaita par šāvienu. Tas nogriež viltus šāvienus no
  // mirkļa IR atspīdumiem / trokšņa, neuzliekot stingrākas prasības patiesam punktam.
  _handleStrictIr(strict, now, prep, tracing) {
    const p = this._targetPt(strict.x, strict.y);
    this._laserMark = { x: strict.x, y: strict.y, t: now };
    if (!p) { this.present = true; this._pendingHit = null; return; }

    // Jau "noslēgti" uz reģistrēta lāzera — tikai trasējam, neskaitām atkārtoti.
    if (this.present) {
      if (tracing) this._appendTrace(p.x, p.y, now);
      return;
    }

    const need = Math.max(1, this.settings.irConfirmFrames ?? 2);
    const rad = this.settings.irConfirmRadius ?? 0.06;
    const gap = this.settings.irConfirmGapMs ?? 130;
    const ph = this._pendingHit;
    if (ph && (now - ph.t) <= gap && Math.hypot(p.x - ph.x, p.y - ph.y) <= rad) {
      ph.frames++;
      ph.x = ph.x * 0.5 + p.x * 0.5;   // viegli nogludina apstiprinātā punkta centru
      ph.y = ph.y * 0.5 + p.y * 0.5;
      ph.t = now;
    } else {
      this._pendingHit = { x: p.x, y: p.y, frames: 1, t: now };
    }

    if (this._pendingHit.frames >= need && now - this.lastShotTime > this.settings.refractory) {
      this.lastShotTime = now;
      this._registerShot(this._pendingHit.x, this._pendingHit.y, now, prep);
      this.present = true;
      this._pendingHit = null;
    }
    // Citādi: present paliek false — gaidām nākamo apstiprinājuma kadru.
  }

  _laserOpts(relaxed) {
    const area = this.settings.glareAreaLimit ?? 0.10;
    const contrast = this.settings.glareContrastMin ?? 30;
    const spotSize = this.settings.spotSizeMax ?? 0.18;
    return {
      relaxed,
      brightLimit: relaxed ? Math.min(0.28, area * 1.55) : area,
      contrastMin: relaxed ? Math.max(8, contrast - 18) : contrast,
      spotSizeMax: relaxed ? Math.min(0.48, spotSize * 1.65) : spotSize
    };
  }

  // Vienots delta-slieksnis: to lieto GAN šāvienu detektors (_detectLaserDelta),
  // GAN riska maska (drawDetectionMask), lai maska atbilstu īstajai detektēšanai.
  _effectiveDeltaMin() {
    const calibMargin = this.settings.deltaMargin ?? 0;
    const learned = Math.round((this._bgNoise || 0) * 1.5 + 8);
    return Math.max(16, calibMargin, learned, Math.round((this.settings.glareContrastMin ?? 22) * 0.6));
  }

  _regionGrid() {
    const fd = this.camera.frameData;
    const w = this.camera.processCanvas.width;
    const h = this.camera.processCanvas.height;
    return buildRegionGrid(fd, w, h, this._targetBBox(1.12), 40, 40, 'any');
  }

  // Saglabā/atjauno mērķa zonas "miera" spilgtuma atsauci (bez lāzera). EMA gludināšana
  // pielāgojas lēni mainīgam apgaismojumam; izsaucam TIKAI tad, kad nav trāpījuma, lai
  // pats punkts netiktu "iemācīts" par fonu.
  _captureBackground(force = false) {
    if (!this.H || !this.camera.frameData) return;
    const cur = this._regionGrid();
    if (force || !this._bgGrid || this._bgGrid.cols !== cur.cols || this._bgGrid.rows !== cur.rows) {
      this._bgGrid = cur;
      return;
    }
    const a = 0.12;
    const bg = this._bgGrid.maxGrid, cm = cur.maxGrid;
    let fmax = 0;
    for (let i = 0; i < bg.length; i++) { const d = cm[i] - bg[i]; if (d > fmax) fmax = d; }
    // Lēni krītošs fona trokšņa maksimums — adaptīvais slieksnis pielāgojas telpai pats.
    this._bgNoise = Math.max((this._bgNoise || 0) * 0.985, fmax);
    for (let i = 0; i < bg.length; i++) bg[i] += a * (cm[i] - bg[i]);
    this._bgGrid.rx0 = cur.rx0; this._bgGrid.ry0 = cur.ry0;
    this._bgGrid.rx1 = cur.rx1; this._bgGrid.ry1 = cur.ry1;
    this._bgGrid.cellW = cur.cellW; this._bgGrid.cellH = cur.cellH;
  }

  // Krāsu-NEATKARĪGA detektēšana pēc IZMAIŅAS pret fonu. Lāzera punkts vienmēr PIEVIENO
  // gaismu — der uz melna, pelēka un balta fona, arī kad punkta centrs "izdeg" baltā
  // (kur sarkanuma tests nostrādātu nepareizi).
  _detectLaserDelta() {
    if (!this._bgGrid) return null;
    const fd = this.camera.frameData;
    const w = this.camera.processCanvas.width;
    const h = this.camera.processCanvas.height;
    const cur = this._regionGrid();
    if (cur.cols !== this._bgGrid.cols || cur.rows !== this._bgGrid.rows) {
      this._bgGrid = cur;
      return { detected: false, x: 0, y: 0, count: 0, peak: 0, background: 0, delta: 0 };
    }
    const spot = findDeltaSpot(this._bgGrid, cur, w, h);
    // Slieksnis pielāgojas izmērītajam fona troksnim un kalibrācijas rezervei —
    // tā telpā ar mainīgu gaismu viltus šāvieni tiek nomākti bez manuālas regulēšanas.
    const deltaMin = this._effectiveDeltaMin();
    const absFloor = 45;
    // Izmaiņas KONCENTRĀCIJA: vidējā delta pa visām šūnām = globāls apgaismojuma lēciens.
    // Lāzera punkts ir lokāls pīķis krietni virs vidējā; vienmērīgu izmaiņu noraidām.
    let sum = 0; const n = this._bgGrid.cols * this._bgGrid.rows;
    for (let i = 0; i < n; i++) sum += Math.max(0, cur.maxGrid[i] - this._bgGrid.maxGrid[i]);
    const meanDelta = sum / n;
    if (!spot || spot.delta < deltaMin || (spot.delta - meanDelta) < deltaMin) {
      return {
        detected: false, x: 0, y: 0, count: 0,
        peak: spot ? spot.laserPeak : 0, background: spot ? spot.bgPeak : 0,
        delta: spot ? spot.delta : 0
      };
    }
    // Precizē centroidu (faktiskais spožākais pikselis logā ap delta šūnu).
    const ref = analyzeSpotAt(fd, w, h, spot.px, spot.py, 'any');
    const detected = ref.peak >= absFloor;
    return {
      detected,
      x: ref.x, y: ref.y,
      count: detected ? 4 : 0,
      peak: ref.peak,
      background: spot.bgPeak,
      delta: spot.delta,
      localContrast: ref.localContrast,
      spotFrac: ref.spotFrac
    };
  }

  // Rāda mērķa zonas gaismas līmeni (pīķis/fons) un kāpēc šāviens var nereģistrēties.
  _updateLightHud() {
    const L = this._light;
    if (!L || !this.camera.ready) { this.lightHud.classList.remove('show'); return; }
    this.lightHud.classList.add('show');
    const peak = Math.round(L.peak || 0);
    const bg = Math.round(L.background != null ? L.background : (L.avg || 0));
    this.lhPeak.textContent = `Pīķis ${peak}`;
    this.lhBg.textContent = `Fons ${bg}`;

    const thr = this._effectiveThreshold();
    const contrast = L.localContrast != null ? L.localContrast : (peak - bg);
    let state = '', cls = 'ok';
    const glareArea = this.settings.glareAreaLimit ?? 0.10;
    const glareCtr = this.settings.glareContrastMin ?? 30;
    const spotMax = this.settings.spotSizeMax ?? 0.18;
    const spotPct = Math.round((L.spotFrac || 0) * 100);
    const live = this.state === STATE.LIVE || this.state === STATE.ARMED;
    if (L.delta != null) this.lhPeak.textContent = `Pīķis ${peak} · Δ${Math.round(L.delta)}`;
    // IR režīmā parāda, pa kuru kanālu pašlaik detektē (auto izvēlas) — palīdz saprast fonu.
    if (this.settings.cameraProfile === 'ir' && this.camera) {
      const ch = { green: 'zaļš', min: 'min', max: 'pilns' }[this.camera.activeIrChannel] || this.camera.activeIrChannel;
      this.lhBg.textContent = `Fons ${bg} · kanāls: ${ch}`;
    }
    if (this._lastLaser && this._lastLaser.detected) { state = 'Lāzers noķerts'; cls = 'ok'; }
    else if ((L.brightFrac || 0) > glareArea) { state = '⚠ Pārāk gaišs fons'; cls = 'bad'; }
    else if (L.oversized || ((L.spotFrac || 0) > spotMax && peak >= thr)) {
      state = `⚠ Punkts pārāk liels (${spotPct}%)`; cls = 'warn';
    }
    else if (live && L.delta != null && L.delta < Math.max(14, Math.round(glareCtr * 0.6))) {
      state = 'Gaida lāzeri'; cls = 'muted';
    }
    else if (live && contrast < glareCtr && L.delta == null) {
      state = '⚠ Atspīdums (vājš kontrasts)'; cls = 'warn';
    }
    else if (this.state === STATE.ARMED) { state = 'Sagatavošanās — šauj!'; cls = 'ok'; }
    else { state = this.state === STATE.LIVE ? 'Šauj!' : 'Gatavs'; cls = 'ok'; }
    this.lhState.textContent = state;
    this.lightHud.dataset.s = cls;
  }

  _registerShot(u, v, now = performance.now(), prep = false) {
    const score = scoreOf(u, v, this.settings);
    const shot = { u, v, score, time: 0, trace: [{ u, v, t: 0 }] };
    this._traceT0 = now;
    this._traceWindowUntil = now + TRACE_CAPTURE_MS;

    if (prep) {
      const elapsed = this._prepStartTime ? (now - this._prepStartTime) / 1000 : 0;
      shot.time = this._lastPrepRegisterTime
        ? (now - this._lastPrepRegisterTime) / 1000
        : elapsed;
      this._lastPrepRegisterTime = now;
      this.prepShots.push(shot);
      this.audio.shot();
      this._renderPrepScore();
      return;
    }

    const elapsed = this._liveStartTime ? (now - this._liveStartTime) / 1000 : 0;
    shot.time = this._lastShotRegisterTime
      ? (now - this._lastShotRegisterTime) / 1000
      : elapsed;
    this._lastShotRegisterTime = now;
    this.shots.push(shot);
    this.audio.shot();
    this._renderScore();
    if (this.shots.length >= this.shotCount) this._finish();
  }

  _appendTrace(u, v, now = performance.now()) {
    const list = this.state === STATE.ARMED ? this.prepShots : this.shots;
    if ((this.state !== STATE.LIVE && this.state !== STATE.ARMED) || !list.length) return;
    const shot = list[list.length - 1];
    if (!shot.trace) shot.trace = [{ u: shot.u, v: shot.v, t: 0 }];
    const last = shot.trace[shot.trace.length - 1];
    if (Math.hypot(u - last.u, v - last.v) < TRACE_MIN_DIST) return;
    if (shot.trace.length >= TRACE_MAX_POINTS) return;
    shot.trace.push({ u, v, t: (now - (this._traceT0 || now)) / 1000 });
  }

  // ---------- Stāvokļi ----------
  _onStartClick() {
    this.audio.click();
    if (this.state === STATE.LIVE || this.state === STATE.COUNTDOWN) {
      this.stopEarly();
    } else {
      this.startSolo();
    }
  }

  _updateStartBtn() {
    const active = this.isActive;
    setText(this.startBtn, active ? 'Stop' : 'Sākt');
    this.startBtn.classList.toggle('primary', !active);
    this.startBtn.classList.toggle('stop', active);
    // Sērijas laikā „Ieroči” vietā ir „Pauze”; mērķi un režīmu tad mainīt nevar.
    const pausable = this.isLive || this.isPaused;
    this.pauseBtn.classList.toggle('hidden', !pausable);
    this.armBtn.classList.toggle('hidden', pausable);
    setText(this.pauseBtn, this.isPaused ? 'Turpināt' : 'Pauze');
    this.pauseBtn.classList.toggle('on', this.isPaused);
    this.targetSelect.disabled = active;
    this.modeBtn.disabled = active;
    this.camRetryBtn.classList.toggle('hidden', !this.camera.error);
    this.camRetryBtn.disabled = !!this.camera.retrying;
  }

  // ---------- Pauze ----------
  // Pauzes laikā trāpījumus neskaita un pulkstenis stāv.
  pause() {
    if (this.state !== STATE.LIVE) return;
    this.state = STATE.PAUSED;
    this._pausedAt = performance.now();
    this.countLabel = null;
    this.present = false;
    this._pendingHit = null;
    this._traceWindowUntil = 0;
    this.render();
    this._notify();
  }

  resume() {
    if (this.state !== STATE.PAUSED) return;
    if (!this.camera.ready) { this._flashPhase('Vispirms atjauno kameru'); return; }
    const now = performance.now();
    const gap = now - (this._pausedAt || now);
    if (this._liveStartTime != null) this._liveStartTime += gap;
    if (this._lastShotRegisterTime != null) this._lastShotRegisterTime += gap;
    this._pausedAt = null;
    this.lastShotTime = now;
    this._captureBackground(true);
    this.state = STATE.LIVE;
    this.render();
    this._notify();
  }

  // Kamera pazuda: sēriju aptur pauzē, lai rezultāti nepazūd; atskaiti atceļ.
  onCameraChange() {
    if (this.camera.error) {
      if (this.state === STATE.LIVE) this.pause();
      else if (this.state === STATE.COUNTDOWN) this.stopEarly();
      else if (this.state === STATE.ARMED) this._toggleArm();
    }
    this._updateSub();
    this.render();
  }

  dispose() {
    this._countdownGen += 1;
    this.state = STATE.IDLE;
  }

  _updateTraceBtn() {
    this.traceBtn.classList.toggle('on', this.showTraces);
    this.traceBtn.title = this.showTraces
      ? 'Noviržu trases ir redzamas — klikšķis, lai paslēptu'
      : 'Noviržu trases ir paslēptas — klikšķis, lai rādītu';
  }

  _toggleTraces() {
    this.audio.click();
    this.showTraces = !this.showTraces;
    this._updateTraceBtn();
    this.render();
  }

  _updateArmBtn() {
    const armed = this.state === STATE.ARMED;
    this.armBtn.classList.toggle('on', armed);
    this.armBtn.title = armed
      ? 'Sagatavošanās režīms aktīvs — klikšķis, lai aizliegtu šaušanu'
      : 'Atļaut šaut sagatavošanās režīmā bez Sākt';
  }

  _toggleArm() {
    this.audio.click();
    if (!this.H) { this._flashPhase('Nav kalibrēts'); return; }
    if (this.isActive || this.state === STATE.DONE) return;
    if (this.state !== STATE.ARMED && !this.camera.ready) return;

    if (this.state === STATE.ARMED) {
      this.state = STATE.READY;
      this.present = false;
      this._renderScore();
    } else if (this.state === STATE.READY) {
      this.state = STATE.ARMED;
      this.present = false;
      this._captureBackground(true);
      this.lastShotTime = -1e9;
      this._pendingHit = null;
      this._prepStartTime = performance.now();
      this._lastPrepRegisterTime = null;
      this._renderPrepScore();
    }
    this._updateArmBtn();
    this.render();
  }

  _clearPrepShots() {
    this.prepShots = [];
    this._prepStartTime = null;
    this._lastPrepRegisterTime = null;
    this._traceWindowUntil = 0;
    this._traceT0 = null;
  }

  _renderPrepScore() {
    const n = this.prepShots.length;
    const sum = seriesSummary(this.prepShots);
    this.elShots.textContent = `${n} sag.`;
    this.elLast.textContent = n ? this.prepShots[n - 1].score : '—';
    this.elTotal.textContent = sum.total;
    this.elBest.textContent = n ? sum.best : '—';

    this.stripEl.innerHTML = '';
    this.prepShots.forEach((s, i) => {
      const chip = document.createElement('span');
      chip.className = 'chip prep';
      chip.textContent = s.score;
      chip.title = `Sagatavošanās ${i + 1}: ${s.score} p.`;
      this.stripEl.appendChild(chip);
    });
  }

  stopEarly() {
    if (this.state === STATE.COUNTDOWN) {
      this._countdownGen += 1;
      this.countLabel = null;
      this.state = STATE.READY;
      this.render();
      this._notify();
      return;
    }
    if (this.isLive || this.isPaused) this._finish();
  }

  startSolo() {
    if (!this.camera.ready) { this._flashPhase('Vispirms atjauno kameru'); return; }
    if (!this.H) { this._flashPhase('Nav kalibrēts'); return; }
    if (this.isActive) return;
    if (this.state === STATE.DONE) {
      this._resetSession();
      this.render();
    }
    if (this.state === STATE.ARMED) {
      this._clearPrepShots();
      this.state = STATE.READY;
      this._updateArmBtn();
      this._renderScore();
    }
    if (this.state !== STATE.READY) return;
    this._beginSoloCountdown();
  }

  _beginSoloCountdown() {
    if (!this.H || this.state !== STATE.READY) return;
    this._clearPrepShots();
    this.shots = [];
    this._renderScore();
    this.state = STATE.COUNTDOWN;
    this._notify();
    const gen = ++this._countdownGen;
    this.audio.countdown(this.settings.countdownFrom, {
      isCancelled: () => gen !== this._countdownGen,
      onTick: (n) => {
        if (gen !== this._countdownGen) return;
        this.countLabel = String(n);
        this.render();
      },
      onFire: () => {
        if (gen !== this._countdownGen) return;
        this.goLive();
      }
    });
  }

  // Sagatavošana kopējai (sinhronai) atskaitei — sesija vada audio.
  armForGroupCountdown() {
    if (!this.camera.ready) return false;
    if (this.state === STATE.DONE) this._resetSession();
    if (this.state === STATE.ARMED) {
      this._clearPrepShots();
      this.state = STATE.READY;
      this._updateArmBtn();
    }
    if (!this.H || this.state !== STATE.READY) return false;
    this.shots = [];
    this._renderScore();
    this.state = STATE.COUNTDOWN;
    return true;
  }

  showCountdown(n) {
    if (this.state !== STATE.COUNTDOWN) return;
    this.countLabel = n;
    this.render();
  }

  goLive() {
    if (this.state !== STATE.COUNTDOWN) return;
    this.countLabel = 'UGUNI!';
    this.state = STATE.LIVE;
    this.present = false;
    this._captureBackground(true);   // tīra fona atsauce tieši pirms šaušanas
    this.lastShotTime = performance.now();
    this._liveStartTime = performance.now();
    this._lastShotRegisterTime = null;
    this._traceT0 = null;
    this._traceWindowUntil = 0;
    this.render();
    this._notify();
    setTimeout(() => { if (this.countLabel === 'UGUNI!') { this.countLabel = null; this.render(); } }, 900);
  }

  _finish() {
    this.state = STATE.DONE;
    this.countLabel = null;
    this._pausedAt = null;
    this._resultKey = '';
    this.audio.shooterFinished();
    this.render();
    if (this.onFinish) this.onFinish(this);
    this._notify();
  }

  _resetSession() {
    this._countdownGen += 1;
    this.shots = [];
    this.present = false;
    this.countLabel = null;
    this._liveStartTime = null;
    this._lastShotRegisterTime = null;
    this._traceT0 = null;
    this._traceWindowUntil = 0;
    this._highlightShot = -1;
    this._shotHitAreas = [];
    this._pausedAt = null;
    this._pendingHit = null;
    this._resultKey = '';
    this.shotCount = this.settings.shotCount;
    this.viewWrap.classList.remove('has-catalog');
    this.catalogEl.classList.add('hidden');
    this.catalogBody.innerHTML = '';
    this._renderScore();
    this.state = this.H ? STATE.READY : STATE.IDLE;
  }

  restart() {
    this._clearPrepShots();
    if (this.state === STATE.ARMED) {
      this.state = this.H ? STATE.READY : STATE.IDLE;
      this.present = false;
      this._updateArmBtn();
      this._renderScore();
      this.render();
      return;
    }
    this._resetSession();
    this._updateArmBtn();
    this.render();
    this._notify();
  }

  // Īss paziņojums; _updatePhaseText to nepārraksta, kamēr laiks nav beidzies.
  _flashPhase(text) {
    this._flashUntil = performance.now() + 1600;
    this.phaseEl.textContent = text;
    this.phaseEl.classList.add('flash');
    setTimeout(() => {
      if (performance.now() < this._flashUntil - 20) return;
      this.phaseEl.classList.remove('flash');
      this._updatePhaseText();
    }, 1620);
  }

  // ---------- Renderēšana ----------
  _syncCanvasSize() {
    const w = this.canvas.clientWidth || 320;
    const h = this.canvas.clientHeight || 240;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(w * dpr), Hh = Math.round(h * dpr);
    if (this.canvas.width !== W || this.canvas.height !== Hh) {
      this.canvas.width = W;
      this.canvas.height = Hh;
    }
  }

  // Nosaka, kuru kameras apgabalu (viewSrc) un kurā canvas taisnstūrī (viewDst) zīmēt.
  _computeView(W, Hh) {
    const frameAspect = this.camera.aspect;
    let src, dst;
    if (this.H) {
      const A = this._aspect;
      const m = 0.22;
      src = this._camBBoxOfUnitRect(-m, -m, 1 + m, A + m);
      dst = this._containDst(src, frameAspect, W, Hh);
      const viewA = adaptiveViewAlpha(this._calibJump || 0);
      src = this._smoothBox(this._smoothViewSrc, src, viewA);
      dst = this._smoothDst(this._smoothViewDst, dst, viewA);
      this._smoothViewSrc = src;
      this._smoothViewDst = dst;
    } else {
      src = { x0: 0, y0: 0, x1: 1, y1: 1 };
      dst = this._containDst(src, frameAspect, W, Hh);
      this._smoothViewSrc = null;
      this._smoothViewDst = null;
    }
    this.viewSrc = src;
    this.viewDst = dst;
  }

  _containDst(src, frameAspect, W, Hh) {
    const sw = src.x1 - src.x0, sh = src.y1 - src.y0;
    const pixAspect = (sw / Math.max(1e-6, sh)) * frameAspect;
    const canvasAspect = W / Hh;
    let w, h;
    if (pixAspect > canvasAspect) { w = W; h = W / pixAspect; }
    else { h = Hh; w = Hh * pixAspect; }
    return { x: (W - w) / 2, y: (Hh - h) / 2, w, h };
  }

  render() {
    this._updateStartBtn();
    this._updateArmBtn();
    this._syncCanvasSize();
    const ctx = this.ctx;
    const W = this.canvas.width, Hh = this.canvas.height;

    if (this.state === STATE.DONE) {
      this._renderResults();
      this._updatePhaseText();
      return;
    }

    ctx.clearRect(0, 0, W, Hh);

    if (this.camera.ready) {
      this._computeView(W, Hh);
      const vw = this.camera.video.videoWidth;
      const vh = this.camera.video.videoHeight;
      const s = this.viewSrc, d = this.viewDst;
      const g = this._exposureGain();
      ctx.filter = Math.abs(g - 1) > 0.02 ? `brightness(${g})` : 'none';
      ctx.drawImage(
        this.camera.video,
        s.x0 * vw, s.y0 * vh, (s.x1 - s.x0) * vw, (s.y1 - s.y0) * vh,
        d.x, d.y, d.w, d.h
      );
      ctx.filter = 'none';
    } else {
      ctx.fillStyle = '#0c1011';
      ctx.fillRect(0, 0, W, Hh);
      ctx.fillStyle = '#7d8e88';
      ctx.font = `${Math.max(11, W / 26)}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr(this.camera.error ? 'Nav kameras attēla' : 'Gaida kameru…'), W / 2, Hh / 2);
    }

    // Detektēšanas risks maska — vienmēr, kur mērķis kalibrēts (tie paši sliekšņi kā šāvienam).
    if (this.H && this.camera.frameData && this.camera.ready) {
      const d = this.viewDst;
      ctx.save();
      ctx.beginPath();
      ctx.rect(d.x, d.y, d.w, d.h);
      ctx.clip();
      drawDetectionMask({
        imageData: this.camera.frameData,
        width: this.camera.processCanvas.width,
        height: this.camera.processCanvas.height,
        overlayCtx: ctx,
        deltaMin: this._effectiveDeltaMin(),
        stride: 4,
        region: this.viewSrc,
        mapFn: (p) => this._normToCanvas(p),
        cache: (this._maskCache ||= {})
      });
      ctx.restore();
    }

    if (this.H) this._drawTargetOverlay(ctx);
    if (this.mode === 'auto' && this.settings.showGuides && this.camera.markers.length) this._drawMyMarkers(ctx);
    if (this.mode === 'manual') this._drawCalPoints(ctx);
    this._drawLaser(ctx); // sarkanais aplis pēdējā detektētā šāviena vietā (paliek ~0.9 s)
    if (this.H) {
      this._drawShotTraces(ctx);
      this._drawPrepShots(ctx);
      this._drawShots(ctx);
    }
    if (this.countLabel != null) this._drawCountdown(ctx);

    this._updatePhaseText();
  }

  // Šāvēja krāsa rgba formā (mērķa robežai/gredzeniem — katram mērķim sava krāsa).
  _accentRGBA(a) {
    const h = (this.color || '#36d399').replace('#', '');
    const r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return `rgba(${r},${g},${b},${a})`;
  }

  _drawTargetOverlay(ctx) {
    const A = this._aspect;
    const cyN = A / 2;
    // Mērķa robeža (marķieru taisnstūris) — vienmēr redzama.
    const quad = [[0, 0], [1, 0], [1, A], [0, A]].map(([u, v]) => this._unitToCanvas(u, v));
    ctx.save();
    ctx.beginPath();
    quad.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = this._accentRGBA(0.10);
    ctx.fill();
    ctx.strokeStyle = this._accentRGBA(0.9);
    ctx.lineWidth = Math.max(1.5, this.canvas.width / 300);
    ctx.stroke();
    ctx.restore();

    // Projicētie gredzeni (apļi ap mērķa centru 0.5, A/2) — šāvēja krāsā.
    ctx.save();
    ctx.strokeStyle = this._accentRGBA(0.45);
    ctx.lineWidth = Math.max(1, this.canvas.width / 480);
    for (let s = this.settings.rings; s >= 1; s--) {
      const rr = this.settings.ringStep * (this.settings.rings - s + 1);
      ctx.beginPath();
      for (let a = 0; a <= 48; a++) {
        const t = a / 48 * Math.PI * 2;
        const p = this._unitToCanvas(0.5 + rr * Math.cos(t), cyN + rr * Math.sin(t));
        if (a) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawMyMarkers(ctx) {
    const ids = this._idList();
    let mine = this.camera.markers.filter((m) => ids.includes(m.id));
    // Ja mērķis jau kalibrēts, rādām tikai šī eksemplāra marķierus (tā robežkastē).
    if (this.Hinv) {
      const bb = this._targetBBox(1.4);
      mine = mine.filter((m) => m.center.x >= bb.x0 && m.center.x <= bb.x1 && m.center.y >= bb.y0 && m.center.y <= bb.y1);
    }
    if (mine.length) drawDetectedMarkers(ctx, mine, (p) => this._normToCanvas(p));
  }

  _drawCalPoints(ctx) {
    if (!this.calPts.length) return;
    ctx.save();
    ctx.strokeStyle = '#ffb020';
    ctx.fillStyle = '#ffb020';
    ctx.lineWidth = 2;
    ctx.beginPath();
    this.calPts.forEach((p, i) => {
      const c = this._normToCanvas(p);
      if (i) ctx.lineTo(c.x, c.y); else ctx.moveTo(c.x, c.y);
    });
    if (this.calPts.length === 4) ctx.closePath();
    ctx.stroke();
    this.calPts.forEach((p, i) => {
      const c = this._normToCanvas(p);
      ctx.beginPath();
      ctx.arc(c.x, c.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0c1011';
      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), c.x, c.y);
      ctx.fillStyle = '#ffb020';
    });
    ctx.restore();
  }

  _drawLaser(ctx) {
    const mark = this._laserMark;
    if (!mark) return;
    const age = performance.now() - mark.t;
    const HOLD = 900; // cik ilgi aplis paliek redzams pēc detektēšanas (ms)
    if (age > HOLD) return;
    const fade = 1 - age / HOLD; // pakāpeniski izgaist
    const c = this._normToCanvas({ x: mark.x, y: mark.y });
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, fade);
    ctx.strokeStyle = '#ff3b30';
    ctx.lineWidth = Math.max(2, this.canvas.width / 220);
    ctx.beginPath();
    ctx.arc(c.x, c.y, this.canvas.width / 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawShotTraces(ctx) {
    if (!this.showTraces) return;
    const toPx = (u, v) => this._unitToCanvas(u, v);
    const live = this.state === STATE.LIVE || this.state === STATE.ARMED;
    if (this.prepShots.length) {
      drawShotTraces(ctx, this.prepShots, toPx, { highlightIndex: -1, onlyLast: live });
    }
    if (this.shots.length) {
      drawShotTraces(ctx, this.shots, toPx, {
        highlightIndex: this._highlightShot,
        onlyLast: live
      });
    }
  }

  _drawPrepShots(ctx) {
    if (!this.prepShots.length) return;
    const dot = Math.max(2.5, this.canvas.width / 150);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    this.prepShots.forEach((shot) => {
      const c = this._unitToCanvas(shot.u, shot.v);
      ctx.beginPath();
      ctx.arc(c.x, c.y, dot, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,176,32,.55)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255,176,32,.95)';
      ctx.stroke();
    });
    ctx.restore();
  }

  _drawShots(ctx) {
    const dot = Math.max(2.5, this.canvas.width / 150);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    this.shots.forEach((shot, i) => {
      const c = this._unitToCanvas(shot.u, shot.v);
      const miss = !shot.score;
      const r = miss ? dot * 1.2 : dot;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      if (miss) {
        ctx.fillStyle = 'rgba(255,107,53,.2)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255,107,53,.95)';
        ctx.setLineDash([2, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = 'rgba(31,155,255,.92)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(255,255,255,.85)';
        ctx.stroke();
      }
    });
  }

  _drawCountdown(ctx) {
    const W = this.canvas.width, Hh = this.canvas.height;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(0, 0, W, Hh);
    ctx.fillStyle = this.countLabel === 'UGUNI!' ? '#36d399' : '#fff';
    ctx.font = `bold ${this.countLabel === 'UGUNI!' ? W / 7 : W / 4}px ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let _lbl = String(this.countLabel);
    if (_lbl === 'UGUNI!' && window.DRYRAY_I18N && window.DRYRAY_I18N.get() === 'en') _lbl = 'FIRE!';
    ctx.fillText(_lbl, W / 2, Hh / 2);
    ctx.restore();
  }

  _renderResults() {
    this._syncCanvasSize();
    this.viewWrap.classList.add('has-catalog');
    this.catalogEl.classList.remove('hidden');
    // render() tiek saukts katrā kadrā; pārzīmē tikai tad, ja kaut kas mainījies.
    this._syncCanvasSize();
    const key = [this.canvas.width, this.canvas.height, this.shots.length, this._highlightShot, this.showTraces, document.documentElement.lang].join('|');
    if (key === this._resultKey) return;
    if (!this._resultKey) this._renderCatalog();
    this._resultKey = key;
    this._drawResultTarget();
    setText(this.resultBadge, 'PABEIGTS');
    this.resultBadge.classList.add('show');
  }

  _drawResultTarget() {
    this._shotHitAreas = drawDigitalTarget(this.ctx, this.canvas, this.shots, this.settings, {
      showOrder: true,
      connect: true,
      showTotal: false,
      title: '',
      highlightIndex: this._highlightShot,
      showTraces: this.showTraces
    }) || [];
  }

  _renderCatalog() {
    const sum = seriesSummary(this.shots);
    const totalTime = this.shots.reduce((s, x) => s + (x.time || 0), 0);
    this.catRounds.textContent = String(this.shots.length);
    this.catTotal.textContent = String(sum.total);
    this.catTime.textContent = `${totalTime.toFixed(2)}s`;

    this.catalogBody.innerHTML = '';
    this.shots.forEach((shot, i) => {
      const row = document.createElement('div');
      row.className = 'catalog-row' + (i === this._highlightShot ? ' hi' : '') + (!shot.score ? ' miss' : '');
      row.dataset.idx = String(i);
      row.innerHTML = `
        <span class="cat-round"><b>${i + 1}</b></span>
        <span class="cat-score">${shot.score}</span>
        <span class="cat-time">${(shot.time || 0).toFixed(2)}s</span>
      `;
      row.addEventListener('mouseenter', () => this._setHighlight(i));
      row.addEventListener('mouseleave', () => this._setHighlight(-1));
      this.catalogBody.appendChild(row);
    });
  }

  _setHighlight(idx) {
    if (this.state !== STATE.DONE) return;
    if (this._highlightShot === idx) return;
    this._highlightShot = idx;
    this.catalogBody.querySelectorAll('.catalog-row').forEach((row, i) => {
      row.classList.toggle('hi', i === idx);
    });
    this._drawResultTarget();
  }

  _onCanvasHover(e) {
    if (this.state !== STATE.DONE || !this._shotHitAreas.length) return;
    const rect = this.canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * this.canvas.width / rect.width;
    const cy = (e.clientY - rect.top) * this.canvas.height / rect.height;
    let hit = -1;
    for (let i = 0; i < this._shotHitAreas.length; i++) {
      const a = this._shotHitAreas[i];
      if (Math.hypot(cx - a.x, cy - a.y) <= a.r * 1.4) { hit = i; break; }
    }
    this._setHighlight(hit);
  }

  _renderScore() {
    const sum = seriesSummary(this.shots);
    this.elShots.textContent = `${this.shots.length} / ${this.shotCount}`;
    this.elLast.textContent = this.shots.length ? this.shots[this.shots.length - 1].score : '—';
    this.elTotal.textContent = sum.total;
    this.elBest.textContent = this.shots.length ? sum.best : '—';

    this.stripEl.innerHTML = '';
    this.shots.forEach((s, i) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = s.score;
      chip.title = `Šāviens ${i + 1}: ${s.score} p.`;
      this.stripEl.appendChild(chip);
    });
  }

  _updatePhaseText() {
    if (this._flashUntil && performance.now() < this._flashUntil) return;
    const widthCm = this.settings.calibrationWidthCm;
    let text = '';
    let warn = false;
    switch (this.state) {
      case STATE.IDLE:
        if (this.mode === 'auto') {
          const found = this._idList().filter((id) => this.camera.markers.some((m) => m.id === id)).length;
          if (found === 0) {
            text = `⚠ Mērķis nav atrasts · ${this.target.name} (${this._idList().join('/')})`;
            warn = true;
          } else if (found < 4) {
            text = `Meklē ${this.target.name}: kodi ${found}/4 (${this._idList().join('/')})`;
            warn = true;
          } else {
            text = `Atrasts ${this.target.name}: kodi 4/4`;
          }
        } else {
          text = 'Klikšķini 4 mērķa stūrus';
        }
        break;
      case STATE.CALIBRATING:
        text = `Stūris ${this.calPts.length + 1} / 4`;
        break;
      case STATE.READY:
        text = this.prepShots.length
          ? `Gatavs · ${this.prepShots.length} sagatavošanās šāv. — spied „Sākt” vai „Restartēt”`
          : `Gatavs · ${this.target.name} — spied „Sākt”`;
        break;
      case STATE.ARMED:
        text = `Sagatavošanās · ${this.prepShots.length} šāv. — var šaut bez Sākt`;
        break;
      case STATE.COUNTDOWN:
        text = 'Atskaite…';
        break;
      case STATE.LIVE:
        text = `Šauj! ${this.shots.length}/${this.shotCount}`;
        break;
      case STATE.PAUSED:
        text = `Pauze ${this.shots.length}/${this.shotCount}`;
        warn = true;
        break;
      case STATE.DONE: {
        const g = this.shots.length >= 2 ? groupStats(this.shots, widthCm) : null;
        text = g ? `Grupa: ${g.mm.toFixed(0)} mm` : 'Pabeigts';
        break;
      }
    }
    // Bez kameras „Gatavs” būtu maldinošs. Rezultātus gan rāda arī tad.
    if (this.state !== STATE.DONE && !this.camera.ready) {
      text = this.camera.retrying ? 'Atjauno kameru…' : (this.camera.error ? 'Nav kameras attēla' : 'Gaida kameru…');
      if (this.isPaused) text = `Pauze ${this.shots.length}/${this.shotCount} · nav kameras`;
      warn = !!this.camera.error;
    }
    setText(this.phaseEl, text);
    this.phaseEl.classList.toggle('warn', warn);
    if (this.state !== STATE.DONE) this.resultBadge.classList.remove('show');
  }

  setShotCount(n) {
    this.settings.shotCount = n;
    if (!this.isActive && this.state !== STATE.ARMED && this.state !== STATE.DONE) {
      this.shotCount = n;
      this._renderScore();
      this.render();
    }
  }

  get isReady() { return this.state === STATE.READY; }
  get isDone() { return this.state === STATE.DONE; }
  get isLive() { return this.state === STATE.LIVE; }
  get isPaused() { return this.state === STATE.PAUSED; }
  get isCountdown() { return this.state === STATE.COUNTDOWN; }
  // Sērija ir sākta un nav pabeigta (arī pauzē).
  get isActive() { return this.isLive || this.isPaused || this.isCountdown; }
}

export { STATE };
