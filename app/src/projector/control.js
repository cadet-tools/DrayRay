// Sadaļa „Projektora mērķis”: kamera, kalibrēšana pēc projicētajiem stūra kodiem, spēles vadība un rezultāti.
import { TARGET_CONFIG } from '../config.js';
import { CameraController, listVideoInputs, primePermissions } from '../camera.js';
import { loadOpenCv, opencvState, OpenCVArucoReader } from '../aruco-opencv.js';
import { solveHomography, solveHomographyLS, applyHomography, invert3x3 } from '../homography.js';
import { getLang, put, putAttr, t } from '../i18n.js';
import { audio } from '../audio.js';
import { h } from '../shell/dom.js';
import { showSafety } from '../flow/safety.js';
import { STAGE, createRound, startRound, shoot, tick, platesLeft } from './game.js';
import { MARK, MARKS, MARK_BLOCKS } from './scene.js';
import { RedSpot } from './spot.js';
import { CHANNEL } from './channel.js';

const CONFIG = { ...TARGET_CONFIG, processWidth: 640 };
const corners = (x, y, size) => [{ x, y }, { x: x + size, y }, { x: x + size, y: y + size }, { x, y: y + size }];
const CENTRES = MARKS.map((m) => ({ x: m.x + MARK / 2, y: m.y + MARK / 2 }));

// Stāvoklis dzīvo, kamēr sadaļa atvērta; aizejot kameru izslēdz.
let view = null;
export function closeProjector() { view?.close(); view = null; }

export function projectorView() {
  closeProjector();
  view = new ProjectorControl();
  return [view.root];
}

const tx = (tag, key, attrs = {}) => { const n = h(tag, attrs); put(n, key); return n; };

class ProjectorControl {
  constructor() {
    this.state = createRound('tree', 1);
    this.names = ['', ''];
    this.camera = null;
    this.reader = new OpenCVArucoReader(CONFIG);
    this.spot = new RedSpot();
    this.H = null;          // kadrs (0..1) -> skatuve
    this.manual = null;     // ar roku atzīmētie stūri
    this.screenAt = -1e12;
    this.win = null;
    this.frame = 0;
    this.found = 0;
    this.closed = false;
    this.channel = new BroadcastChannel(CHANNEL);
    this.channel.onmessage = ({ data }) => {
      if (data.type === 'screen') { this.screenAt = performance.now(); this.send(); }
      if (data.type === 'closed') this.screenAt = -1e12;
    };
    this.build();
    loadOpenCv();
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
    this.screenStatus = h('p', { class: 'status', role: 'status' });
    this.select = h('select', { 'data-proj': 'camera' });
    this.select.addEventListener('change', () => this.startCamera(this.select.value));
    this.preview = h('canvas', { class: 'proj-preview', width: 640, height: 360, role: 'img' });
    putAttr(this.preview, 'aria-label', 'proj.preview');
    this.preview.addEventListener('click', (e) => this.mark(e));
    this.camStatus = h('p', { class: 'status', role: 'status' });
    this.manualBtn = button('proj.manual', () => { this.manual = this.manual ? null : []; this.H = null; this.spot.reset(); });

    const range = (key, min, max, value, fn) => {
      const input = h('input', { type: 'range', min, max, value });
      const fill = () => input.style.setProperty('--fill', `${(input.value - min) / (max - min) * 100}%`);
      fill();
      input.addEventListener('input', () => { fill(); fn(Number(input.value)); });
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
    this.stopBtn = button('proj.stop', () => { this.state = createRound('tree', this.state.players); this.changed(); }, 'danger');
    this.roundStatus = h('p', { class: 'status', role: 'status' });
    this.result = h('div', { class: 'proj-result' });

    const section = (key, ...nodes) => h('section', {}, tx('h2', key), ...nodes);
    this.root = h('div', { class: 'proj' },
      tx('p', 'proj.about'),
      section('proj.step1', tx('p', 'proj.step1Text', { class: 'hint' }), h('div', { class: 'proj-row' }, this.openBtn), this.screenStatus),
      section('proj.step2', tx('p', 'proj.step2Text', { class: 'hint' }),
        h('label', { class: 'proj-field' }, tx('span', 'win.camera'), this.select), this.preview, this.camStatus,
        h('div', { class: 'proj-row' }, this.manualBtn), this.sensitivity, this.exposure),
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
    this.H = null;
    this.spot.reset();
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

  // Ar roku: stūra kodu viduspunkti kameras attēlā secībā augšā pa kreisi, pa labi, apakšā pa labi, pa kreisi.
  mark(e) {
    if (!this.manual || this.manual.length >= 4) return;
    const box = this.preview.getBoundingClientRect();
    this.manual.push({ x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height });
    if (this.manual.length < 4) return;
    try { this.calibrate(solveHomography(this.manual, CENTRES)); } catch (_) { this.manual = []; }
  }

  calibrate(H) {
    const Hinv = invert3x3(H);
    // Fonu mācās no jauna tikai tad, ja skatuve kadrā tiešām pārvietojusies.
    const at = [{ x: 0, y: 0 }, { x: STAGE.w, y: STAGE.h }].map((p) => applyHomography(Hinv, p.x, p.y));
    const moved = !this.at || at.some((p, i) => Math.hypot(p.x - this.at[i].x, p.y - this.at[i].y) > 0.01);
    this.H = H;
    const size = `${this.camera.processCanvas.width}x${this.camera.processCanvas.height}`;
    if (!moved && this.spot.mask && size === this.size) return;
    this.at = at;
    this.size = size;
    this.spot.setArea(this.camera.processCanvas.width, this.camera.processCanvas.height, (x, y) => {
      const p = applyHomography(H, x, y);
      return p.x > 0 && p.x < STAGE.w && p.y > 0 && p.y < STAGE.h
        && !MARK_BLOCKS.some((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    });
  }

  findMarks() {
    const res = this.camera.detectMarkers(this.reader);
    if (!res.ready) return;
    const byId = new Map(res.markers.map((m) => [m.id, m]));
    this.found = MARKS.filter((m) => byId.has(m.id)).length;
    if (this.found < 4) return;
    const src = [], dst = [];
    for (const m of MARKS) { src.push(...byId.get(m.id).corners); dst.push(...corners(m.x, m.y, MARK)); }
    this.manual = null;
    this.calibrate(solveHomographyLS(src, dst));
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
      timeUp: t('proj.timeUp'), cleared: t('proj.cleared')
    };
  }

  send() { this.channel.postMessage({ type: 'state', state: this.state, labels: this.labels() }); }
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
      if (camera.checkDark() && camera.dark) camera.releaseExposure();
      // Spēles laikā kodus meklē retāk, lai kadrus netērētu.
      if (opencvState() === 'ready' && this.frame++ % (this.state.phase === 'live' ? 45 : 10) === 0) this.findMarks();
      if (this.H && image) {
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
      corners(0, 0, 1).forEach((c, i) => ctx[i ? 'lineTo' : 'moveTo'](...at(applyHomography(Hinv, c.x * STAGE.w, c.y * STAGE.h))));
      ctx.closePath();
      ctx.stroke();
    }
    for (const p of this.manual || []) { ctx.beginPath(); ctx.arc(...at(p), 6, 0, Math.PI * 2); ctx.stroke(); }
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
    else if (this.manual) set(this.camStatus, 'warn', 'proj.mark', { n: Math.min(4, this.manual.length + 1) });
    else if (this.H) set(this.camStatus, 'ok', 'proj.calibrated');
    else if (opencvState() === 'failed') set(this.camStatus, 'bad', 'proj.noOpenCv');
    else if (opencvState() !== 'ready') set(this.camStatus, 'warn', 'proj.loading');
    else set(this.camStatus, 'warn', 'proj.searching', { n: this.found });
    put(this.manualBtn, this.manual ? 'common.cancel' : 'proj.manual');

    const { phase } = this.state;
    const running = phase === 'countdown' || phase === 'live';
    const ready = open && !!this.H && !!camera?.ready;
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
      h('table', {}, h('thead', {}, h('tr', {}, tx('th', 'proj.colShooter'), tx('th', 'proj.hits'), tx('th', 'proj.colAccuracy'), tx('th', 'proj.colTimes'))), h('tbody', {}, ...rows))];
  }

  close() {
    this.closed = true;
    this.channel.postMessage({ type: 'state', state: createRound(), labels: this.labels() });
    this.channel.close();
    this.camera?.stop();
  }
}
