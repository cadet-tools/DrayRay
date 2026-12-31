// Sadaļa „Projektora mērķis”: kamera, kalibrēšana ar sākuma ekrānu, spēles vadība un rezultāti.
import { TARGET_CONFIG } from '../config.js';
import { CameraController, listVideoInputs, primePermissions } from '../camera.js';
import { solveHomography, applyHomography, invert3x3 } from '../homography.js';
import { getLang, put, putAttr, t } from '../i18n.js';
import { audio } from '../audio.js';
import { h } from '../shell/dom.js';
import { showSafety } from '../flow/safety.js';
import { STAGE, createRound, startRound, shoot, tick, platesLeft } from './game.js';
import { LOGO_AREA } from './scene.js';
import { CAL_POINTS, SETTLE_MS, GOOD_CONTRAST, brightness, thresholdFor, findDisc, solveCalibration, offsets } from './calib.js';
import { RedSpot } from './spot.js';
import { gameReview } from './review.js';
import { CHANNEL } from './channel.js';

const CONFIG = { ...TARGET_CONFIG, processWidth: 640 };
const CORNERS = [{ x: 0, y: 0 }, { x: STAGE.w, y: 0 }, { x: STAGE.w, y: STAGE.h }, { x: 0, y: STAGE.h }];

// Stāvoklis dzīvo, kamēr sadaļa atvērta (arī mainot valodu); aizejot kameru izslēdz.
let view = null;
export function closeProjector() { view?.close(); view = null; }

export function projectorView() {
  view ||= new ProjectorControl();
  return [view.root];
}

const tx = (tag, key, attrs = {}) => { const n = h(tag, attrs); put(n, key); return n; };

class ProjectorControl {
  constructor() {
    this.state = createRound('tree', 1);
    this.names = ['', ''];
    this.camera = null;
    this.spot = new RedSpot();
    this.H = null;          // kadrs (0..1) -> skatuve
    this.cal = null;        // notiekošā kalibrēšana: { point, at, black, found } vai { manual, clicks }
    this.failed = false;
    this.report = null;     // ko kalibrēšana iestatīja: { contrast, exposure }
    this.screenSize = '';
    this.screenAt = -1e12;
    this.win = null;
    this.closed = false;
    this.channel = new BroadcastChannel(CHANNEL);
    this.channel.onmessage = ({ data }) => {
      if (data.type === 'screen') {
        // Pilnekrāns vai cits loga izmērs pārvieto attēlu: jākalibrē no jauna.
        if (this.screenSize && data.size !== this.screenSize) this.uncalibrate();
        this.screenSize = data.size;
        this.screenAt = performance.now();
        this.send();
      }
      if (data.type === 'closed') this.screenAt = -1e12;
    };
    this.build();
    this.startCamera();
    const loop = () => {
      if (this.closed) return;
      if (this.root.isConnected) this.step();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  build() {
    const button = (key, fn, cls) => {
      const b = tx('button', key, { type: 'button', class: cls });
      b.addEventListener('click', () => { audio.click(); fn(); });
      return b;
    };
    this.openBtn = button('proj.open', () => this.openWindow(), 'go');
    this.openBtn.dataset.proj = 'open';
    this.screenStatus = h('p', { class: 'status', role: 'status' });
    this.select = h('select', { 'data-proj': 'camera' });
    this.select.addEventListener('change', () => this.startCamera(this.select.value));
    this.preview = h('canvas', { class: 'proj-preview', width: 640, height: 360, role: 'img' });
    putAttr(this.preview, 'aria-label', 'proj.preview');
    this.preview.addEventListener('click', (e) => this.mark(e));
    this.camStatus = h('p', { class: 'status', role: 'status' });
    this.calibBtn = button('proj.calibrate', () => this.begin({ step: 'light', point: -1, at: performance.now(), found: [], level: 0.25, tries: 0 }), 'go');
    this.calibBtn.dataset.proj = 'calib';
    this.reportStatus = h('p', { class: 'status' });
    this.acceptBtn = button('proj.continue', () => this.accept(), 'go');
    this.acceptBtn.dataset.proj = 'accept';
    this.offsetStatus = h('p', { class: 'status', role: 'status' });
    this.manualBtn = button('proj.manual', () => (this.cal?.step === 'manual' ? this.uncalibrate() : this.begin({ step: 'manual', point: -1, clicks: [], rises: [] })));

    const range = (key, min, max, value, fn) => {
      const input = h('input', { type: 'range', min, max, value });
      const fill = () => input.style.setProperty('--fill', `${(input.value - min) / (max - min) * 100}%`);
      fill();
      input.addEventListener('input', () => { fill(); fn(Number(input.value)); });
      input.fill = fill;
      return h('label', { class: 'proj-field' }, tx('span', key), input);
    };
    this.exposure = range('proj.exposure', 0, 100, 25, (v) => this.camera?.setRealExposureFraction(v / 100));
    this.exposure.hidden = true;
    // Lielāka jutība = zemāks sarkanuma slieksnis.
    this.sensitivity = range('proj.sensitivity', 0, 100, 60, (v) => { this.spot.threshold = 110 - v; });

    const players = [1, 2].map((n) => {
      const b = tx('button', n === 1 ? 'proj.players1' : 'proj.players2', { type: 'button', 'data-players': n, 'aria-pressed': n === 1 });
      b.classList.toggle('on', n === 1);
      b.addEventListener('click', () => {
        audio.click();
        this.state = createRound('tree', n);
        players.forEach((p) => { const on = p === b; p.classList.toggle('on', on); p.setAttribute('aria-pressed', on); });
        this.nameInputs[1].hidden = n === 1;
        this.changed();
      });
      return b;
    });
    this.nameInputs = [0, 1].map((i) => {
      const input = h('input', { type: 'text', maxlength: 16, 'data-proj': `name${i}` });
      for (const attr of ['aria-label', 'placeholder']) putAttr(input, attr, i ? 'proj.nameB' : 'proj.nameA');
      input.addEventListener('input', () => { this.names[i] = input.value.trim(); this.changed(); });
      return input;
    });
    this.nameInputs[1].hidden = true;
    this.startBtn = button('proj.start', () => this.start(), 'go');
    this.startBtn.dataset.proj = 'start';
    this.stopBtn = button('proj.stop', () => { this.state = createRound('tree', this.state.players); this.changed(); }, 'danger');
    this.roundStatus = h('p', { class: 'status', role: 'status' });
    this.result = h('div', { class: 'proj-result' });

    const section = (key, ...nodes) => h('section', {}, tx('h2', key), ...nodes);
    this.root = h('div', { class: 'proj' },
      tx('p', 'proj.about'),
      section('proj.step1', tx('p', 'proj.step1Text', { class: 'hint' }), h('div', { class: 'proj-row' }, this.openBtn), this.screenStatus),
      section('proj.step2', tx('p', 'proj.step2Text', { class: 'hint' }),
        h('label', { class: 'proj-field' }, tx('span', 'win.camera'), this.select), this.preview, this.camStatus, this.reportStatus, this.offsetStatus,
        h('div', { class: 'proj-row' }, this.calibBtn, this.acceptBtn, this.manualBtn), this.sensitivity, this.exposure),
      section('proj.step3', tx('p', 'proj.step3Text', { class: 'hint' }),
        h('div', { class: 'proj-row' }, ...players), h('div', { class: 'proj-row' }, ...this.nameInputs),
        h('div', { class: 'proj-row' }, this.startBtn, this.stopBtn), this.roundStatus, this.result),
      tx('p', 'proj.note', { class: 'note' }));
  }

  openWindow() {
    // Atkārtots spiediens to pašu logu izceļ priekšā.
    this.win = window.open('./projector.html', 'dryray-projector', 'popup,width=1280,height=720');
    if (!this.win) { this.blocked = true; return; }
    this.blocked = false;
    this.win.focus();
  }

  async startCamera(deviceId) {
    const turn = (this.turn = (this.turn || 0) + 1);
    this.camera?.stop();
    this.camera = null;
    this.uncalibrate();
    let devices = await listVideoInputs();
    if (!devices.some((d) => d.deviceId)) { await primePermissions(); devices = await listVideoInputs(); }
    if (this.closed || turn !== this.turn) return;
    const camera = new CameraController(CONFIG);
    const ok = await camera.start(deviceId);
    if (this.closed || turn !== this.turn) { camera.stop(); return; }
    this.camera = camera;
    devices = await listVideoInputs();
    this.select.replaceChildren(...devices.filter((d) => d.deviceId).map((d) => new Option(d.label, d.deviceId)));
    if (ok && devices.some((d) => d.deviceId === camera.deviceId)) this.select.value = camera.deviceId;
    this.exposure.hidden = !camera.supportsRealExposure;
  }

  uncalibrate() {
    this.H = null;
    this.cal = null;
    this.failed = false;
    this.report = null;
    this.offset = null;
    this.spot.reset();
    this.changed();
  }

  begin(cal) {
    this.uncalibrate();
    this.state = createRound('tree', this.state.players);
    this.cal = cal;
    this.changed();
  }

  // Ar roku: ekrānā redzamo krustu 1–4 vietas kameras attēlā.
  mark(e) {
    if (this.cal?.step !== 'manual' || this.cal.clicks.length >= 4) return;
    const box = this.preview.getBoundingClientRect();
    const clicks = this.cal.clicks;
    clicks.push({ x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height });
    if (clicks.length < 4) return;
    try { this.calibrate(solveHomography(clicks, CAL_POINTS.slice(0, 4))); } catch (_) { this.cal.clicks = []; }
  }

  next(step, extra) {
    Object.assign(this.cal, { step, at: performance.now() }, extra);
    this.changed();
  }

  // Pats: ekspozīcija pie gaiša ekrāna, melns ekrāns un pieci apļi, tad troksnis spēles ainā.
  // Katram solim pagaida, līdz kamera parāda jauno attēlu.
  advance(image) {
    const cal = this.cal, now = performance.now();
    if (cal.step === 'noise') {
      // Pirmo pussekundi izlaiž: projektors vēl pārslēdz attēlu.
      if (now - cal.at > SETTLE_MS) cal.noise = Math.max(cal.noise, this.spot.measure(image));
      if (now - cal.at > SETTLE_MS + 1000) this.finish();
      return;
    }
    if (now - cal.at < SETTLE_MS || cal.busy) return;
    if (cal.step === 'light') return this.expose(image);
    if (cal.point < 0) cal.black = image;
    else {
      const disc = findDisc(cal.black, image);
      if (!disc) return this.fail();
      cal.found.push(disc);
    }
    if (cal.point + 1 < CAL_POINTS.length) return this.next('disc', { point: cal.point + 1 });
    const H = solveCalibration(cal.found);
    if (H) this.calibrate(H); else this.fail();
  }

  // Ja kamera ļauj mainīt ekspozīciju, gaišo ekrānu notur starp pelēku un nepārgaismotu.
  async expose(image) {
    const cal = this.cal, camera = this.camera;
    const value = brightness(image);
    const change = value > 235 ? 0.6 : value < 140 ? 1.6 : 1;
    if (!camera.supportsRealExposure || change === 1 || cal.tries >= 6) return this.next('disc');
    cal.busy = true;
    cal.tries += 1;
    cal.level = Math.max(0.005, Math.min(1, cal.level * change));
    const done = await camera.setRealExposureFraction(cal.level);
    if (this.cal !== cal) return;
    cal.busy = false;
    if (!done) return this.next('disc');
    cal.exposed = true;
    this.exposure.querySelector('input').value = Math.round(cal.level * 100);
    this.exposure.querySelector('input').fill();
    cal.at = performance.now();
  }

  fail() {
    this.uncalibrate();
    this.failed = true;
  }

  // Ģeometrija zināma: atliek izmērīt troksni.
  calibrate(H) {
    this.H = H;
    const { width, height } = this.camera.processCanvas;
    this.spot.setArea(width, height, (x, y) => {
      const p = applyHomography(H, x, y);
      return p.x > 0 && p.x < STAGE.w && p.y > 0 && p.y < STAGE.h && !(p.x < LOGO_AREA.w && p.y < LOGO_AREA.h);
    });
    const rises = (this.cal.found || []).map((d) => d.rise);
    this.next('noise', { noise: 0, contrast: rises.length ? Math.min(...rises) : null });
  }

  finish() {
    const { noise, contrast, exposed } = this.cal;
    this.spot.threshold = thresholdFor(noise);
    const slider = this.sensitivity.querySelector('input');
    slider.value = 110 - this.spot.threshold;
    slider.fill();
    this.report = { contrast, exposed: !!exposed };
    this.next('verify', { shots: [] });
  }

  // Lāzera pārbaude: katrs jaunais punkts ir šāviens pašreizējā krustā.
  verify(image) {
    const spot = this.spot.process(image, performance.now())[0];
    if (!spot) return;
    const cal = this.cal;
    cal.shots.push(applyHomography(this.H, spot.x, spot.y));
    audio.shot();
    if (cal.shots.length === CAL_POINTS.length) cal.step = 'review';
    this.changed();
  }

  // „Turpināt” (arī izlaižot pārbaudi).
  accept() {
    this.offset = this.cal.step === 'review' ? offsets(this.cal.shots) : null;
    this.cal = null;
    this.changed();
  }

  // Ko rādīt par pārbaudi: atslēgas un skaitļi.
  verdict() {
    const o = this.cal?.step === 'review' ? offsets(this.cal.shots) : this.cal ? null : this.offset;
    if (!o) return null;
    const num = (v) => v.toLocaleString(getLang(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return { key: o.near ? 'proj.offsetNone' : 'proj.offsetSome', kind: o.near ? 'ok' : 'warn', params: { avg: num(o.avg), max: num(o.max) } };
  }

  get screenOpen() { return performance.now() - this.screenAt < 2500; }

  async start() {
    if (this.asking) return;
    this.asking = true;
    audio.resume();
    const agreed = this.safe || await showSafety({ ir: false });
    this.asking = false;
    if (!agreed || this.closed) return;
    this.safe = true;
    startRound(this.state, Date.now());
    this.changed();
    audio.countdown(3, { isCancelled: () => this.closed || this.state.phase === 'idle' });
  }

  labels() {
    return {
      lang: getLang(), title: t('nav.projektors'), fullscreen: t('proj.fullscreen'),
      names: [0, 1].map((i) => this.names[i] || (this.state.players === 1 ? t('proj.shooter') : t(i ? 'proj.shooterB' : 'proj.shooterA'))),
      go: t('proj.go'), left: t('proj.left'), hits: t('proj.hits'), winner: t('proj.winner'), draw: t('proj.draw'),
      timeUp: t('proj.timeUp'), cleared: t('proj.cleared'), calibManual: t('proj.calibManual'),
      verify: [t('proj.verify', { n: Math.min(5, (this.cal?.shots?.length || 0) + 1) }), t('proj.verifySub')],
      review: this.review()
    };
  }

  review() {
    if (this.cal?.step !== 'review') return ['', ''];
    const v = this.verdict();
    return [t(v.key, v.params), t('proj.reviewSub')];
  }

  send() { this.channel.postMessage({ type: 'state', state: this.state, labels: this.labels(), cal: this.cal && { step: this.cal.step, point: this.cal.point, shots: this.cal.shots } }); }
  changed() { this.send(); this.key = ''; }

  step() {
    const now = Date.now();
    const before = this.state.phase;
    tick(this.state, now);
    if (this.state.phase !== before) this.changed();
    const camera = this.camera;
    if (camera?.ready) {
      const image = camera.grab();
      // Projektoru bieži tur tumšā telpā; pārāk tumšu fiksēto ekspozīciju atgriež uz automātisko.
      // Kalibrēšanā ekrāns ir melns ar nolūku.
      if (!this.cal && camera.checkDark() && camera.dark) camera.releaseExposure();
      if (image && this.cal?.step === 'verify') this.verify(image);
      else if (image && this.cal && !['manual', 'review'].includes(this.cal.step)) this.advance(image);
      else if (image && this.H && !this.cal) {
        for (const spot of this.spot.process(image, performance.now())) {
          const p = applyHomography(this.H, spot.x, spot.y);
          if (shoot(this.state, p.x, p.y, now) === 'hit') audio.shot();
          this.changed();
        }
      }
    }
    this.draw();
    this.texts();
  }

  draw() {
    const ctx = this.preview.getContext('2d');
    const video = this.camera?.ready ? this.camera.video : null;
    const height = video ? Math.round(640 / this.camera.aspect) : 360;
    if (this.preview.height !== height) this.preview.height = height;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 640, height);
    if (video) ctx.drawImage(video, 0, 0, 640, height);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#35c486';
    const at = (p) => [p.x * 640, p.y * height];
    if (this.H) {
      const Hinv = invert3x3(this.H);
      ctx.beginPath();
      CORNERS.forEach((c, i) => ctx[i ? 'lineTo' : 'moveTo'](...at(applyHomography(Hinv, c.x, c.y))));
      ctx.closePath();
      ctx.stroke();
    }
    for (const p of this.cal?.clicks || []) { ctx.beginPath(); ctx.arc(...at(p), 6, 0, Math.PI * 2); ctx.stroke(); }
    for (const p of this.spot.visible) { ctx.beginPath(); ctx.arc(...at(p), 10, 0, Math.PI * 2); ctx.stroke(); }
  }

  texts() {
    const set = (node, kind, key, params) => {
      const next = `${kind}|${key}|${JSON.stringify(params)}|${getLang()}`;
      if (node.dataset.shown === next) return;
      node.dataset.shown = next;
      node.className = `status ${kind}`;
      if (key) put(node, key, params); else node.textContent = '';
    };
    const open = this.screenOpen;
    set(this.screenStatus, open ? 'ok' : 'warn', this.blocked ? 'proj.blocked' : open ? 'proj.screenOn' : 'proj.screenOff');

    const camera = this.camera;
    if (!camera) set(this.camStatus, 'warn', 'cam.waiting');
    else if (!camera.ready) set(this.camStatus, 'bad', camera.error || 'cam.waiting');
    else if (this.cal?.step === 'manual') set(this.camStatus, 'warn', 'proj.mark', { n: Math.min(4, this.cal.clicks.length + 1) });
    else if (this.cal?.step === 'verify') set(this.camStatus, 'live', 'proj.verify', { n: this.cal.shots.length + 1 });
    else if (this.cal?.step === 'review') set(this.camStatus, 'ok', 'proj.reviewSub');
    else if (this.cal) set(this.camStatus, 'live', 'proj.calibrating');
    else if (this.H) set(this.camStatus, 'ok', 'proj.calibrated');
    else if (this.failed) set(this.camStatus, 'bad', 'proj.failed');
    else set(this.camStatus, 'warn', 'proj.needCalib');
    const r = this.report;
    set(this.reportStatus, r && r.contrast !== null && r.contrast < GOOD_CONTRAST ? 'warn' : 'ok',
      !r ? '' : r.contrast === null ? (r.exposed ? 'proj.autoExposure' : 'proj.autoDot') : r.contrast < GOOD_CONTRAST ? 'proj.weakContrast' : r.exposed ? 'proj.autoExposure' : 'proj.autoDot');
    const step = this.cal?.step;
    this.acceptBtn.hidden = step !== 'verify' && step !== 'review';
    put(this.acceptBtn, step === 'verify' ? 'proj.skip' : 'proj.continue');
    const v = this.verdict();
    set(this.offsetStatus, v?.kind || 'ok', v?.key || '', v?.params);
    put(this.calibBtn, step === 'verify' || step === 'review' || this.H ? 'proj.again' : 'proj.calibrate');
    put(this.manualBtn, step === 'manual' ? 'common.cancel' : 'proj.manual');
    this.calibBtn.disabled = !open || !camera?.ready || (!!this.cal && step !== 'verify' && step !== 'review') || this.state.phase === 'countdown' || this.state.phase === 'live';
    this.manualBtn.disabled = this.cal?.step !== 'manual' && this.calibBtn.disabled;

    const { phase } = this.state;
    const running = phase === 'countdown' || phase === 'live';
    const ready = open && !!this.H && !this.cal && !!camera?.ready;
    this.startBtn.disabled = !ready || running;
    this.stopBtn.disabled = phase === 'idle';
    set(this.roundStatus, running ? 'live' : ready ? 'ok' : 'warn',
      running ? 'proj.running' : ready ? 'proj.ready' : 'proj.notReady');

    const key = [phase, this.state.stats.map((s) => `${s.hits}/${s.shots}`), this.names, getLang()].join('|');
    if (key === this.key) return;
    this.key = key;
    this.send();
    this.result.replaceChildren(...(phase === 'done' ? this.summary() : []));
  }

  summary() {
    const { names, winner, cleared, draw, timeUp } = this.labels();
    const s = this.state;
    const num = (ms) => (ms / 1000).toLocaleString(getLang(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const head = s.players === 2 ? (s.winner < 0 ? draw : `${winner}: ${names[s.winner]}`) : platesLeft(s, 0) ? timeUp : cleared;
    const rows = s.stats.map((st, i) => h('tr', {},
      h('th', { scope: 'row' }, names[i]),
      h('td', {}, `${st.hits}/${st.shots}`),
      h('td', {}, st.shots ? `${Math.round(st.hits / st.shots * 100)} %` : '—'),
      h('td', {}, st.times.length ? st.times.map(num).join(' · ') : '—')));
    return [h('h3', {}, `${head} · ${num(s.endAt - s.startAt)} s`),
      h('table', {}, h('thead', {}, h('tr', {}, tx('th', 'proj.colShooter'), tx('th', 'proj.hits'), tx('th', 'proj.colAccuracy'), tx('th', 'proj.colTimes'))), h('tbody', {}, ...rows)), ...gameReview(s, names)];
  }

  close() {
    this.closed = true;
    this.channel.postMessage({ type: 'state', state: createRound(), labels: this.labels(), cal: null });
    this.channel.close();
    this.camera?.stop();
  }
}
