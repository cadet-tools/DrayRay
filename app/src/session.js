import { sheetNeed } from './targets/fits.js';
import { wrongInView } from './flow/viewAlert.js';
import { TARGET_CONFIG, CAMERA_PROFILES } from './config.js';
import { el } from './dom.js';
import { confirmAction, setStatus, toast } from './ui.js';
import { put } from './i18n.js';
import { CameraController, isPhoneCamera, listVideoInputs } from './camera.js';
import { OpenCVArucoReader, opencvState } from './aruco-opencv.js';
import { Shooter } from './shooter.js';
import { audio } from './audio.js';
import { runAutoCalibration } from './autoCalib.js';
import { applyHomography } from './homography.js';
import { assignCameraSlots, assignTargets, usedCameraCount } from './assign.js';
import { ControlWatch } from './control/controlSheet.js';
import { BASE_TARGETS } from './targets/codes.js';
import { cameraType, setCameraType, typedSettings } from './cameraTypes.js';

const CLAIM_MS = 1500; // cik ilgi gaida savu mērķi, pirms paņem citu brīvu

export class Session {
  constructor(setup) {
    this.setup = setup; // { shooterCount, cameraCount, deviceIds[], shotCount, detectionMode, names[] }

    this.cameraProfile = setup.cameraProfile || TARGET_CONFIG.defaultCameraProfile || 'webcam';
    const profile = CAMERA_PROFILES[this.cameraProfile] || CAMERA_PROFILES.webcam;

    this.settings = {
      cameraProfile: this.cameraProfile,
      colorMode: 'any',
      redBoost: true, // sarkanā lāzera uztveršana arī pēc sarkanuma (tikai web kamera)
      threshold: TARGET_CONFIG.laserThreshold,
      refractory: TARGET_CONFIG.refractoryMs,
      brightMask: false,
      maskThreshold: TARGET_CONFIG.brightMaskThreshold,
      turning: false, // sērijas laikā kameru drīkst pagriezt uz citu mērķi (targets/retarget.js)
      controlHits: 2, // cik trāpījumu vajag vadības lapas pogai (1 vai 2)
      captureAround: false, // ieskaitīt arī trāpījumus ap mērķi un rādīt visu kameras attēlu
      masks: true, // ievērot izslēgtos laukumus, kur trāpījumus neskaita
      showGuides: true, // ArUco kodu cipari un dzeltenā robeža ap marķieriem
      detectionMode: setup.detectionMode,
      shotCount: setup.shotCount,
      countdownFrom: TARGET_CONFIG.countdownFrom,
      rings: TARGET_CONFIG.rings,
      ringStep: TARGET_CONFIG.ringStep,
      outerRadius: TARGET_CONFIG.outerRadius,
      calibrationWidthCm: TARGET_CONFIG.calibrationWidthCm,
      targetAspect: TARGET_CONFIG.targetAspect,
      pageMarginMm: TARGET_CONFIG.pageMarginMm,
      markerSizeMm: TARGET_CONFIG.markerSizeMm,
      markerSpanXmm: TARGET_CONFIG.markerSpanXmm,
      markerSpanYmm: TARGET_CONFIG.markerSpanYmm,
      cameraExposure: TARGET_CONFIG.cameraExposure,
      glareAreaLimit: TARGET_CONFIG.glareAreaLimit,
      glareContrastMin: TARGET_CONFIG.glareContrastMin,
      spotSizeMax: TARGET_CONFIG.spotSizeMax,
      deltaMargin: TARGET_CONFIG.deltaMargin ?? 0,
      // IR-specifiskie (lieto tikai, kad cameraProfile === 'ir').
      irMinPeak: profile.irMinPeak ?? 225,
      irConfirmFrames: profile.irConfirmFrames ?? 2,
      irConfirmRadius: profile.irConfirmRadius ?? 0.06,
      irConfirmGapMs: profile.irConfirmGapMs ?? 130,
      forceExposureLock: profile.forceExposureLock ?? false,
      exposureLevel: profile.exposureLevel ?? 0.25,
      irChannel: profile.irChannel ?? 'auto'
    };

    // Sapludina profila pārrakstījumus (IR režīmā maina sliekšņus u.c.).
    if (profile.overrides) Object.assign(this.settings, profile.overrides);

    this.reader = new OpenCVArucoReader(TARGET_CONFIG);
    this.cameras = [];        // unikāli CameraController
    this.cameraBySlot = [];   // slota indekss -> CameraController
    this.shooters = [];
    this.frameCount = 0;
    this.stopAnnounced = false;
    this.control = setup.onControl ? new ControlWatch((camera) => typedSettings(this.settings, () => camera.profile), { hits: () => this.settings.controlHits, onAction: setup.onControl, onFirst: setup.onControlFirst, onFound: () => toast('control.found', 'ok') }) : null;
    this.groupCountdownToken = 0;
    this._running = false;
    this._closed = false;
  }

  // Atgriež false, ja sesija aizvērta, kamēr kameras vēl ieslēdzās.
  async start() {
    // Kamēr kameras slēdzas iekšā, neredz iepriekšējā treniņa logus un nevar neko sākt.
    const loading = document.createElement('div');
    loading.className = 'cam-loading cam-loading--grid';
    loading.innerHTML = '<span data-i18n="cam.waiting"></span><i aria-hidden="true"></i>';
    put(loading.firstChild, 'cam.waiting');
    el('shooterGrid').replaceChildren(loading);
    this._updateGlobalButtons();
    await this._createCameras();
    if (this._closed) return false;
    this.setCameraExposure(this.settings.cameraExposure);
    this._createShooters();
    // Logos agrāk izvēlētās kameras, ja tās joprojām ir pievienotas.
    const known = new Set((await listVideoInputs()).map((d) => d.deviceId));
    for (const [i, id] of (this.setup.windowCameras || []).entries()) if (id && known.has(id) && this.shooters[i]) await this.setShooterCamera(this.shooters[i], id);
    this.shooters.forEach((s, i) => {
      s.aroundOwn = this.setup.windowAround?.[i] ?? null;
      s.viewOwn = this.setup.windowView?.[i] ?? null;
      s.zoneLimit = this.setup.windowZones?.[i] ?? null;
      s.release = this.setup.windowRelease?.[i] ?? null;
      s.controlPos = this.setup.windowControl?.[i] ?? null;
      s.masks = this.setup.windowMasks?.[i] ?? [];
      s.perTarget = this.setup.windowPerTarget?.[i] === true;
      if (this.setup.windowExtra?.[i]?.length) s.setExtras(this.setup.windowExtra[i]);
      if (this.setup.solo) s.addMultiBox(el('soloMulti'));
      s.masksOwn = this.setup.windowMasksOn?.[i] ?? null;
      s.onZoom = () => this._sizeWindows();
      if (this.setup.windowLaser?.[i]) s.setLaser(this.setup.windowLaser[i]);
      if (this.setup.windowZoom?.[i]) s.setZoom(this.setup.windowZoom[i]);
      s.refreshAround();
    });
    this._running = true;
    requestAnimationFrame(() => this._loop());
    this._updateOcvStatus();
    this.refreshStatus();
    return true;
  }

  async _createCameras() {
    const byDevice = new Map();
    const count = usedCameraCount(this.setup.shooterCount, this.setup.cameraCount);
    for (let slot = 0; slot < count && !this._closed; slot++) {
      const devId = this.setup.deviceIds[slot] || null;
      const key = devId || `slot-${slot}`;
      let cam = byDevice.get(key);
      if (!cam) {
        cam = new CameraController(TARGET_CONFIG);
        cam.profile = cameraType(devId, this.cameraProfile); // 'webcam' | 'ir'
        cam.irChannel = this.settings.irChannel;   // auto|green|min|max
        cam.onChange = () => this._onCameraChange();
        byDevice.set(key, cam);
        this.cameras.push(cam); // pirms start(), lai teardown() to vienmēr var izslēgt
        let ok = await cam.start(devId);
        // Pārlūks (īpaši telefonā) var mainīt kameras identifikatoru: meklē to pašu pēc nosaukuma.
        if (!ok && devId && cam.error === 'cam.missing') {
          const label = this.setup.cameraLabels?.[slot];
          const same = label && (await listVideoInputs()).find((d) => d.label === label && d.deviceId);
          ok = await cam.start(same ? same.deviceId : null);
        }
        if (ok) await this._lockIrExposure(cam);
      }
      this.cameraBySlot[slot] = cam;
    }
  }

  // Viena loga kamera (tāpat kā mērķis): cita šī datora kamera vai savienots telefons.
  async setShooterCamera(shooter, deviceId) {
    const old = shooter.camera;
    if (this._closed || shooter.isActive || !deviceId) return false;
    if (old.deviceId === deviceId && old.running) return true;
    // Kamera, kas jau skatījās uz papildu mērķi, kļūst par loga kameru: mērķis paliek tajā pašā attēlā.
    if (shooter.isArmed) shooter.restart();
    const cam = this.cameras.find((c) => c !== old && c.deviceId === deviceId) || await this._openCamera(deviceId);
    if (!cam) return false;
    shooter.posts.filter((x) => x.camera === cam).forEach((x) => { x.camera = null; });
    // Robežas ir iezīmētas vecās kameras attēlā.
    if (shooter.camera !== cam && shooter.zoneLimit) shooter._setZoneLimit(null);
    if (shooter.camera !== cam && shooter.masks?.length) shooter._setMasks([]);
    shooter.camera = cam;
    shooter._recalibrate();
    shooter._updateSub();
    if (!this.shooters.some((s) => s.camera === old)) {
      this.cameraBySlot = this.cameraBySlot.map((c) => (c === old ? cam : c));
    }
    this._dropCamera(old);
    this._onCameraChange();
    return cam.running;
  }

  // Jauna kamera sesijā; null, ja sesija pa to laiku aizvērta.
  async _openCamera(deviceId) {
    const cam = new CameraController(TARGET_CONFIG);
    cam.profile = cameraType(deviceId, this.cameraProfile);
    cam.irChannel = this.settings.irChannel;
    cam.onChange = () => this._onCameraChange();
    this.cameras.push(cam);
    setStatus(el('appStatus'), 'status.reconnecting');
    const ok = await cam.start(deviceId);
    if (this._closed) { cam.stop(); return null; }
    if (ok) {
      await this._lockIrExposure(cam);
      this.setCameraExposure(this.settings.cameraExposure);
    }
    return cam;
  }

  // Izslēdz kameru, ko vairs neviens nelieto.
  _dropCamera(cam) {
    if (this.shooters.some((s) => s.cameras.includes(cam)) || !this.cameras.includes(cam)) return;
    cam.stop();
    this.cameras.splice(this.cameras.indexOf(cam), 1);
  }

  // Vēl viena kamera dalībniekam ar savu mērķi. Atgriež false, ja neizdevās; kameru, kas neieslēdzas, nepievieno.
  async addPost(shooter, index, deviceId) {
    if (this._closed || shooter.isActive || !deviceId) return false;
    // Šī dalībnieka kamerai pievieno vēl vienu mērķi: kameru otrreiz neatver.
    const own = shooter.posts.find((x) => x.camera.requestedDeviceId === deviceId || x.camera.deviceId === deviceId)?.camera;
    if (own) {
      if (!shooter.setPost(index, own)) return false;
      shooter.render();
      this.refreshStatus();
      return true;
    }
    if (this.cameras.some((c) => c.requestedDeviceId === deviceId || c.deviceId === deviceId)) return false;
    const cam = await this._openCamera(deviceId);
    if (!cam) return false;
    const ok = cam.running && shooter.setPost(index, cam);
    if (ok) shooter.render(); else this._dropCamera(cam);
    this.refreshStatus();
    return ok;
  }

  removePost(shooter, index) {
    const post = shooter.posts.find((x) => x.index === index);
    if (!post || !shooter.setPost(index, null)) return false;
    this._dropCamera(post.camera);
    this.refreshStatus();
    return true;
  }

  // Cits mērķis tai pašai papildu kamerai.
  retargetPost(shooter, from, to) {
    const post = shooter.posts.find((x) => x.index === from);
    if (!post || !shooter.setPost(to, post.camera)) return false;
    shooter.setPost(from, null);
    return true;
  }

  // IR režīmā cieti fiksē ekspozīciju zemā līmenī, lai fons nelec (auto-AGC
  // izraisītu viltus šāvienus). Fiksācija jau notiek start() iekšienē, bet šeit
  // to pielietojam ar profila ekspozīcijas līmeni.
  async _lockIrExposure(cam) {
    const settings = typedSettings(this.settings, () => cam.profile);
    if (cam.profile !== 'ir' || !settings.forceExposureLock) return;
    await cam.lockCameraControls(settings.exposureLevel);
  }

  _onCameraChange() {
    if (this._closed) return;
    this.shooters.forEach((s) => s.onCameraChange());
    this.refreshStatus();
  }

  // Atkārtoti ieslēdz pazudušu vai liegtu kameru, saglabājot šāvējus un rezultātus.
  async retryCamera(cam) {
    if (this._closed || cam.running || cam.retrying) return;
    // Telefona kamera bez savienojuma pati neatgriezīsies: parāda jauno QR.
    const id = cam.requestedDeviceId;
    if (isPhoneCamera(id) && !(await listVideoInputs()).some((d) => d.deviceId === id)) { this.setup.openPhone?.(); return; }
    cam.retrying = true;
    setStatus(el('appStatus'), 'status.reconnecting');
    try {
      const ok = await cam.start(cam.requestedDeviceId);
      if (this._closed) return;
      if (ok) {
        await this._lockIrExposure(cam);
        this.setCameraExposure(this.settings.cameraExposure);
      }
    } finally {
      cam.retrying = false;
      this._onCameraChange();
    }
  }

  // Telefons savienots no jauna: logi, kas gaidīja tā kameru, to ieslēdz paši.
  phoneBack(id) {
    this.cameras.filter((c) => c.requestedDeviceId === id && !c.running).forEach((c) => this.retryCamera(c));
  }

  // Cita kamera tajā pašā vietā. Notiekošā sērijā nemaina; mērķi jānosaka no jauna.
  async switchCamera(cam, deviceId) {
    if (this._closed || this.isBusy || cam.retrying) return false;
    const mine = this.shooters.filter((s) => s.cameras.includes(cam));
    mine.forEach((s) => { if (s.isArmed) s.restart(); });
    // Divas kontroles vienai ierīcei nedrīkst: papildu kamera ar šo ierīci atbrīvojas.
    this.shooters.forEach((s) => s.posts.filter((x) => x.camera !== cam && x.camera.deviceId === deviceId).forEach((x) => this.removePost(s, x.index)));
    cam.retrying = true;
    setStatus(el('appStatus'), 'status.reconnecting');
    try {
      const ok = await cam.start(deviceId);
      if (this._closed) return false;
      if (ok) {
        await this._lockIrExposure(cam);
        this.setCameraExposure(this.settings.cameraExposure);
      }
      return ok;
    } finally {
      cam.retrying = false;
      if (!this._closed) {
        mine.forEach((s) => { s._recalibrate(); s.onCameraChange(); });
        this.refreshStatus();
      }
    }
  }

  // Vai notiek sērija, kuras rezultātus vēl var pazaudēt.
  get isBusy() { return this.shooters.some((s) => s.isActive); }

  // Galvenā statusa rinda: vispirms problēmas, tad treniņa gaita, tad nākamais solis.
  _statusNow() {
    const list = this.shooters;
    const of = list.length;
    const count = (key) => list.filter((s) => s[key]).length;
    const bad = this.cameras.find((c) => c.error);
    if (bad) return [bad.retrying ? 'status.reconnecting' : bad.error, bad.retrying ? '' : 'bad'];
    if (this.cameras.some((c) => c.frozen)) return ['cam.frozen', 'bad'];
    if (this.cameras.some((c) => c.dark)) return ['cam.black', 'bad'];
    if (this.cameras.some((c) => c.covered)) return ['cam.covered', 'bad'];
    if (list.some(wrongInView)) return ['sheet.need', 'bad'];
    const problem = list.find((s) => s.anyProblem);
    if (problem) return [problem.anyProblem === 'moved' ? 'status.targetMoved' : 'status.targetLost', 'bad'];
    const wrong = list.find((s) => s.wrongSheet && !s.isActive);
    if (wrong) return [sheetNeed(wrong.wrongSheet), 'bad'];
    if (count('isPaused')) return ['status.paused', 'warn'];
    const done = count('isDone');
    if (count('isLive')) return done ? ['status.liveDone', 'live', { n: done, of }] : ['status.live', 'live'];
    if (count('isActive')) return ['status.countdown', 'live'];
    if (count('isArmed')) return ['status.test', ''];
    if (done) return ['status.done', 'ok'];
    if (this.cameras.some((c) => c.profile === 'ir' && !c.manualLocked)) return ['status.irExposure', 'warn'];
    const ready = count('isReady');
    // Kamēr atpazīšana nav ielādēta, „mērķis nav atrasts” būtu maldinošs.
    const cv = opencvState();
    if (cv !== 'ready' && list.some((s) => s.mode === 'auto' && !s.isReady)) {
      return cv === 'failed' ? ['status.cvFailed', 'bad'] : ['status.cvLoading', ''];
    }
    if (!ready) return [list.every((s) => s.mode === 'manual') ? 'status.clickCorners' : 'status.searching', 'warn'];
    if (ready < of) return ['status.partReady', 'warn', { n: ready, of }];
    if (this.setup.solo) return ['status.seesTarget', 'ok'];
    // Nodarbībā kamera var būt gatava, bet pozīcijā vēl nav apstiprināta dalībnieka: „Spied Sākt” tad maldina.
    if (list.some((s) => s.blockedBy())) return ['status.waitPerson', 'warn'];
    return [of === 1 ? 'status.ready' : 'status.allReady', 'ok'];
  }

  refreshStatus() {
    if (this._closed || !this.shooters.length) return;
    const [key, kind, params] = this._statusNow();
    setStatus(el('appStatus'), key, kind, params);
    el('cvRetryBtn').classList.toggle('hidden', key !== 'status.cvFailed');
    this._updateGlobalButtons();
  }

  // Vienam dalībniekam pogas nesauc „visiem”.
  _updateGlobalButtons() {
    const g = this.setup.shooterCount > 1 ? 'all' : 'one';
    const live = this.shooters.some((s) => s.isLive && !s.lead?.running);
    const paused = this.shooters.some((s) => s.isPaused);
    // Vienīgajam logam savas pogas nav: kopīgā poga saka to pašu („Tālāk: 2. Ātrums”, plan/run.js).
    const only = this.shooters.length === 1 ? this.shooters[0].lead?.button() : null;
    put(el('startAllBtn'), only?.key || `${g}.start`, only?.params);
    // Kad viss apturēts, tā pati poga sēriju pabeidz.
    const halted = this.shooters.some((s) => s.halted) && !this.shooters.some((s) => s.isCountdown || (s.isActive && !s.halted));
    put(el('stopAllBtn'), `${g}.${halted ? 'finish' : 'stop'}`);
    put(el('restartAllBtn'), `${g}.restart`);
    put(el('pauseAllBtn'), !live && paused ? `${g}.resume` : `${g}.pause`);
    el('pauseAllBtn').disabled = !live && !paused;
    el('stopAllBtn').disabled = !this.isBusy && !this.shooters.some((s) => s.lead?.running);
    el('restartAllBtn').disabled = !this.shooters.length;
    el('startAllBtn').disabled = this.shooters.every((s) => (s.lead ? s.lead.noStart : (s.isActive && !s.halted) || (!s.isActive && (!!s.blockedBy() || !!s.wrongSheet))));
  }

  // „Loga lielums”: rindai un kolonnai, kurā logs atrodas, dod lielāku daļu no režģa.
  _sizeWindows() {
    const grid = el('shooterGrid');
    const sizes = this.shooters.map((s) => (s.zoom.keep ? 1 : s.zoom.size));
    const key = sizes.join();
    if (key === this._sizes) return;
    this._sizes = key;
    grid.style.gridTemplateColumns = grid.style.gridTemplateRows = grid.style.gridAutoRows = '';
    if (sizes.every((v) => v === 1)) return;
    const style = getComputedStyle(grid);
    const cols = style.gridTemplateColumns.split(' ').length;
    const rows = Math.ceil(sizes.length / cols);
    const weight = (test) => Math.max(1, ...sizes.filter((_, i) => test(i)));
    if (cols > 1) grid.style.gridTemplateColumns = Array.from({ length: cols }, (_, c) => `minmax(0,${weight((i) => i % cols === c)}fr)`).join(' ');
    if (rows > 1) {
      // Vienā kolonnā ar ritināšanu logs kļūst augstāks, nevis atņem vietu citiem.
      const base = parseFloat(style.gridTemplateRows) || 320;
      grid.style.gridTemplateRows = Array.from({ length: rows }, (_, r) => `${Math.round(base * weight((i) => Math.floor(i / cols) === r))}px`).join(' ');
    }
  }

  _createShooters() {
    const grid = el('shooterGrid');
    grid.innerHTML = '';
    grid.style.gridTemplateColumns = grid.style.gridTemplateRows = '';
    this._sizes = '';
    grid.dataset.count = String(this.setup.shooterCount);
    el('app').dataset.count = String(this.setup.shooterCount);

    const slots = assignCameraSlots(this.setup.shooterCount, this.setup.cameraCount);
    const cams = slots.map((slot) => this.cameraBySlot[slot]);
    const targets = assignTargets(this.setup.shooterCount, BASE_TARGETS.length, this.setup.windowTargets);

    for (let i = 0; i < this.setup.shooterCount; i++) {
      const camera = cams[i];
      // Katram šāvējam savs mērķis visā treniņā, arī ar vairākām kamerām. Vadītājs var mainīt uz brīvu.
      const target = BASE_TARGETS[targets[i]];

      const shooter = new Shooter({
        index: i + 1,
        name: (this.setup.names || [])[i] || '',
        camera,
        target,
        settings: this.settings, // koplietots objekts globālajai sinhronizācijai
        audio,
        onFinish: (sh) => this._onShooterFinish(sh),
        // Viena loga pogu izsauc balsī tikai, ja šauj viens: pārējiem dalībniekiem tā nav komanda.
        onCommand: (command) => { if (this.shooters.length === 1) audio.say(command); },
        onCorrect: (sh, before) => this.setup.onCorrect?.(sh, before),
        onState: () => this.refreshStatus(),
        onRetryCamera: (cam) => this.retryCamera(cam),
        neighbours: () => this.shooters
      });
      if (this.setup.blockedBy) shooter.blockedBy = () => this.setup.blockedBy(shooter);
      shooter.onWindowChoice = (key, value) => { this.setup.onWindow?.(i, key, value); this._markTargets(); };
      shooter.targetOwner = (index) => this.shooters.find((s) => s !== shooter && s.holds(index)) || null;
      for (const type of ['pointerdown', 'focus']) shooter.targetSelect.addEventListener(type, () => this._markTargets());
      shooter.sharesArea = () => this._sharesArea(shooter);
      // Ja lapa vada visus (viens dalībnieks vai vingrinājums), der jebkura vadības lapa, ne tikai šī dalībnieka.
      shooter.controlAreas = (camera, participant) => this.control?.areas(camera, participant) || [];
      shooter.controlSheets = (camera) => this.control?.sheets(camera, this.setup.controlShared?.() ? 0 : i + 1) || [];
      shooter.controlTarget = (sheet) => this.setup.controlTarget?.(sheet) || 'all';
      shooter.controlState = (sheet) => this.setup.controlState?.(sheet) || 'start';
      const mode = this.setup.windowModes?.[i];
      if (mode && mode !== shooter.mode) shooter.toggleMode();
      shooter.cameraChoice = {
        list: async () => (await listVideoInputs()).filter((d) => d.deviceId),
        pick: async (deviceId) => {
          const ok = await this.setShooterCamera(shooter, deviceId);
          if (ok) this.setup.onCameraPick?.(i, deviceId);
          return ok;
        },
        addPhone: this.setup.openPhone,
        type: this.cameraProfile,
        setType: (deviceId, type) => this.changeCameraType(deviceId, type)
      };
      this.shooters.push(shooter);
      grid.appendChild(shooter.root);
    }
    this._markTargets();
  }

  // Mērķis nav rezervēts: to var pārlikt uz citu logu (logi samainās). Ciet tikai, kamēr tā logā notiek
  // sērija vai tas tur ir papildu mērķis. Pie atrasta mērķa redzams, kurā logā tas ir.
  _markTargets() {
    for (const s of this.shooters) {
      [...s.targetSelect.options].forEach((o) => {
        const index = Number(o.value), owner = s.targetOwner(index);
        const other = owner && owner.targetIndex === index ? owner : null;
        o.disabled = !!owner && (!other || other.isActive);
        if (o.disabled) put(o, 'target.taken', { n: index + 1 });
        else if (other?.H) put(o, 'target.inWindow', { n: index + 1, w: other.index });
        else put(o, 'target.n', { n: index + 1 });
      });
      s.targetSelect.value = String(s.targetIndex);
    }
  }

  // Manuālā noteikšana: vai šī loga laukums tajā pašā kamerā pārklāj cita loga mērķi.
  _sharesArea(shooter) {
    const corners = (s) => [[0, 0], [1, 0], [1, s._aspect], [0, s._aspect]].map(([u, v]) => applyHomography(s.Hinv, u, v));
    const middle = (s) => applyHomography(s.Hinv, 0.5, s._aspect / 2);
    const inside = (p, q) => q.reduce((odd, a, i) => {
      const b = q[(i + 1) % q.length];
      return (a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x ? !odd : odd;
    }, false);
    return this.shooters.some((s) => s !== shooter && s.Hinv && s.camera.deviceId === shooter.camera.deviceId &&
      (inside(middle(shooter), corners(s)) || inside(middle(s), corners(shooter))));
  }

  // Automātiska mērķa paņemšana: ja loga mērķis kamerā nav redzams, bet ir redzams cits, ko neviens nelieto,
  // logs to paņem. Ja redzamais pieder logam, kura kamera to neredz, abi mērķus samaina. Jau noteiktu
  // (kalibrētu) mērķi neaiztiek.
  _claimTargets(now = performance.now()) {
    // Kameras redzamie kodi vienreiz kadrā: mērķu ir daudz, un šo izsauc katrā kadrā.
    const codes = new Map();
    const seen = (c) => { if (!codes.has(c)) codes.set(c, new Set(c.markers.map((m) => m.id))); return codes.get(c); };
    const sees = (s, i, need) => s.camera.ready && Object.values(BASE_TARGETS[i].ids).filter((id) => seen(s.camera).has(id)).length >= need;
    const unfound = (s) => s.mode === 'auto' && !s.H && !s.isActive;
    const free = (s) => unfound(s) && s.camera.ready;
    for (const s of this.shooters) {
      if (!free(s) || sees(s, s.targetIndex, 2)) { s.searchSince = null; continue; }
      s.searchSince ??= now;
      if (now - s.searchSince < CLAIM_MS) continue;
      const next = BASE_TARGETS.findIndex((_, i) => {
        if (i === s.targetIndex || !sees(s, i, 4)) return false;
        const owner = s.targetOwner(i);
        return !s.extras.some((x) => x.index === i) && (!owner || (owner.targetIndex === i && unfound(owner) && !sees(owner, i, 2)));
      });
      if (next < 0) continue;
      const owner = s.targetOwner(next);
      if (owner) owner.setTarget(s.targetIndex);
      s.setTarget(next);
      s.searchSince = null;
      this._markTargets();
    }
  }

  _onShooterFinish(shooter) {
    this.setup.onFinish?.(shooter);
    const anyActive = this.shooters.some((s) => s.isActive);
    if (!anyActive && !this.stopAnnounced) {
      this.stopAnnounced = true;
      setTimeout(() => {
        audio.stopAll();
        setTimeout(() => { if (!this._closed && !this.shooters.some((s) => s.isActive)) audio.say('done'); }, 1100); // pēc signāla
      }, 600);
    }
  }

  // ---------- Globālo iestatījumu seteri (sauc no app.js) ----------
  setColorMode(c) {
    // IR (monohromā) režīmā krāsu filtrs nostrādātu nepareizi — vienmēr 'any'.
    this.settings.colorMode = this.cameraProfile === 'ir' ? 'any' : c;
  }

  setRedBoost(on) {
    this.settings.redBoost = on;
  }

  setIrChannel(mode) {
    this.settings.irChannel = mode;
    this.cameras.forEach((c) => c.setIrChannel(mode));
    this.shooters.forEach((s) => s.render());
  }
  setThreshold(v) { this.settings.threshold = v; }
  setRefractory(v) { this.settings.refractory = v; }
  setMaskThreshold(v) { this.settings.maskThreshold = v; }
  setBrightMask(on) { this.settings.brightMask = on; }
  setCaptureAround(on) {
    this.settings.captureAround = on;
    // Kopējais slēdzis attiecas uz visiem: dalībnieku atsevišķās izvēles atceļ.
    this.shooters.forEach((s) => { s.aroundOwn = null; s.onWindowChoice?.('around', null); s._resetView(); s.refreshAround(); });
  }
  setControlHits(n) { this.settings.controlHits = n; }
  setTurning(on) { this.settings.turning = on; }
  setMasks(on) {
    this.settings.masks = on;
    this.shooters.forEach((s) => { s.masksOwn = null; s.onWindowChoice?.('masksOn', null); });
    this.shooters.forEach((s) => s.refreshMasks());
  }
  setShowGuides(on) { this.settings.showGuides = on; this.shooters.forEach((s) => s.render()); }

  // Slīdnis regulē sagatavošanā izvēlētā veida kameras; otra veida kamerai paliek tās noklusējums.
  setCameraExposure(percent) {
    this.settings.cameraExposure = percent;
    this.cameras.forEach((c) => this._expose(c));
    this.shooters.forEach((s) => s.render());
  }

  _expose(c) {
    const percent = typedSettings(this.settings, () => c.profile).cameraExposure;
    if ((c.profile || this.cameraProfile) === 'ir') {
      // IR režīmā slīdnis vada ĪSTO sensora ekspozīciju ZEMĀ diapazonā, lai gaišais
      // (IR-bagātais) fons nepiesātinās un lāzeram paliek "vieta" virs fona. Mazāks % =
      // tumšāks = vairāk vietas detektēšanai. Papildus neliela programmatūras paretināšana.
      const frac = Math.max(0, Math.min(1, (percent - 50) / 130)) * 0.30; // 50%→0, 180%→0.30
      if (c.supportsRealExposure) c.setRealExposureFraction(frac);
      c.setExposureGain(Math.min(1, percent / 100));
    } else {
      c.setExposureGain(Math.max(0.5, Math.min(1.8, percent / 100)));
      c.setExposureScale?.(percent / 100);
    }
  }

  // Kameras veida maiņa: kameru ieslēdz no jauna ar tā veida fiksāciju un mērķi nosaka vēlreiz.
  async changeCameraType(deviceId, type) {
    setCameraType(deviceId, type);
    if (type === 'ir') toast('safety.ir', 'warn');
    for (const cam of this.cameras) {
      if (this._closed || (cam.requestedDeviceId !== deviceId && cam.deviceId !== deviceId)) continue;
      const next = cameraType(deviceId, this.cameraProfile);
      if (cam.profile === next || this.shooters.some((s) => s.isActive && s.cameras.includes(cam))) continue;
      cam.profile = next;
      cam._stopStream();
      cam.running = false;
      await cam.start(deviceId);
      if (this._closed) return;
      await this._lockIrExposure(cam);
      this._expose(cam);
    }
    this._onCameraChange();
  }

  setGlareAreaLimit(percent) {
    this.settings.glareAreaLimit = percent / 100;
  }

  setGlareContrastMin(v) {
    this.settings.glareContrastMin = v;
  }

  setSpotSizeMax(percent) {
    this.settings.spotSizeMax = percent / 100;
  }

  setDeltaMargin(v) {
    this.settings.deltaMargin = Math.max(0, Math.round(v));
  }

  // Fiksētu ekspozīciju bez maināma ekspozīcijas laika slīdnis mainīt nevar.
  get exposureFixed() { return this.cameras.some((c) => c.profile !== 'ir' && c.manualLocked && !c.supportsRealExposure); }

  async autoCalibrateCamera(onStatus) {
    const mark = (on) => this.shooters.forEach((s) => { s.autoCalibrating = on; s.render(); });
    mark(true);
    try { return await runAutoCalibration(this, onStatus); } finally { mark(false); }
  }

  // Detektēšanas slīdņi atpakaļ uz izvēlētā kameras tipa noklusējumu.
  resetDetectionSettings() {
    const o = (CAMERA_PROFILES[this.cameraProfile] || {}).overrides || {};
    const def = (key, base) => o[key] ?? base;
    Object.assign(this.settings, {
      colorMode: def('colorMode', 'any'), // web kamerai profils dod 'red'
      redBoost: true,
      threshold: def('threshold', TARGET_CONFIG.laserThreshold),
      refractory: TARGET_CONFIG.refractoryMs,
      glareAreaLimit: def('glareAreaLimit', TARGET_CONFIG.glareAreaLimit),
      glareContrastMin: def('glareContrastMin', TARGET_CONFIG.glareContrastMin),
      spotSizeMax: def('spotSizeMax', TARGET_CONFIG.spotSizeMax),
      deltaMargin: def('deltaMargin', TARGET_CONFIG.deltaMargin ?? 0)
    });
    this.setIrChannel((CAMERA_PROFILES[this.cameraProfile] || {}).irChannel ?? 'auto');
    this.setCameraExposure(def('cameraExposure', TARGET_CONFIG.cameraExposure));
  }

  setShotCount(n) {
    this.settings.shotCount = n;
    this.shooters.forEach((s) => s.setShotCount(n));
  }

  startAll() {
    if (!this.shooters.length) return; // kameras vēl ieslēdzas
    if (this.setup.startAll && !this.setup.startAll()) return; // nodarbības uzdevums (plan/run.js)
    this.stopAnnounced = false;
    if (!this.shooters.some((s) => s.isActive && !s.halted)) this.setId = Date.now().toString(36);
    const ready = this.shooters.filter((s) => s.armForGroupCountdown());
    if (!ready.length) {
      if (this.isBusy) return; // treniņš jau notiek
      // Kameras vai atpazīšanas kļūda jau ir redzama statusā.
      if (!this.cameras.some((c) => c.error) && opencvState() === 'ready') toast('toast.noneReady', 'warn');
      this.refreshStatus();
      return;
    }
    const token = ++this.groupCountdownToken;
    const total = this.shooters.length;
    this.refreshStatus();
    if (ready.length < total && !this.setup.startAll) toast('toast.partStart', 'warn', { n: ready.length, of: total });
    audio.countdown(this.settings.countdownFrom, {
      isCancelled: () => this._closed || token !== this.groupCountdownToken || !ready.some((s) => s.isCountdown),
      onTick: (num) => { if (token === this.groupCountdownToken) ready.forEach((s) => s.showCountdown(num)); },
      onFire: () => { if (token === this.groupCountdownToken) ready.forEach((s) => s.goLive()); }
    });
  }

  // Aptur visus, kas šauj; ja visi jau pauzē, turpina.
  togglePauseAll() {
    // Vingrinājumu, ko vada signāls, pauzēt nevar.
    const live = this.shooters.filter((s) => s.isLive && !s.lead?.running);
    if (live.length) { live.forEach((s) => s.pause()); audio.say('pause'); }
    else { this.shooters.filter((s) => s.isPaused).forEach((s) => s.resume()); if (this.shooters.some((s) => s.isLive)) audio.say('fire'); }
  }

  // Neredzamā cilnē pārlūks aptur kadru apstrādi, un šāvieni pazustu nemanot.
  onHidden() {
    if (this.shooters.some((s) => s.isCountdown)) {
      this.groupCountdownToken += 1;
      this.shooters.filter((s) => s.isCountdown).forEach((s) => s.stopEarly());
      toast('toast.hiddenCountdown', 'warn');
    }
    const live = this.shooters.filter((s) => s.isLive);
    if (!live.length) return;
    live.forEach((s) => s.pause());
    toast('toast.hidden', 'warn');
  }

  stopAll() {
    this.groupCountdownToken += 1;
    this.setup.stopAll?.();
    if (!this.isBusy) return;
    // Pirmais spiediens aptur visus, otrs pabeidz jau apturētos.
    const running = this.shooters.filter((s) => s.isCountdown || (s.isActive && !s.halted));
    (running.length ? running : this.shooters.filter((s) => s.halted)).forEach((s) => s.stopEarly());
    if (running.length) audio.say('stop');
    if (running.some((s) => s.halted)) toast('toast.stopped', 'warn');
  }

  // Notiekošu sēriju bez apstiprinājuma neizdzēš.
  async requestRestartAll() {
    if (this.isBusy && !(await confirmAction({ title: 'dlg.restartTitle', text: 'dlg.restartText', ok: 'dlg.restartOk' }))) return;
    if (!this._closed && this.shooters.length) this.restartAll();
  }

  restartAll() {
    this.stopAnnounced = false;
    this.setId = Date.now().toString(36);
    this.groupCountdownToken += 1;
    this.shooters.forEach((s) => s.restart());
    this.refreshStatus();
    if (!this.cameras.some((c) => c.error)) toast('toast.restarted', 'ok');
  }

  teardown() {
    this._closed = true;
    this._running = false;
    this.groupCountdownToken += 1;
    this.shooters.forEach((s) => s.dispose());
    this.cameras.forEach((c) => c.stop());
  }

  _updateOcvStatus() {
    const node = el('ocvStatus');
    if (!node) return;
    const tick = () => {
      if (!this._running) return;
      if (this.reader.isReady()) {
        setStatus(node, 'aruco.ready', 'ok');
      } else {
        const msg = this.reader.lastError;
        if (msg === 'loading') setStatus(node, 'aruco.loading', 'warn');
        else if (msg === 'failed') setStatus(node, 'aruco.failed', 'bad');
        else setStatus(node, 'aruco.error', 'bad', { msg });
        setTimeout(tick, 1000);
      }
    };
    tick();
  }

  _loop() {
    if (!this._running) return;
    requestAnimationFrame(() => this._loop());
    this.frameCount++;

    for (const cam of this.cameras) {
      if (!cam.ready) continue;
      cam.grab();
      if (cam.checkDark() && cam.dark && !this.isBusy) {
        cam.releaseExposure().then((done) => { if (done && !this._closed) this.setCameraExposure(this.settings.cameraExposure); });
      }
      cam.checkView();
      const needsAruco = this.shooters.some((s) => s.mode === 'auto' && s.cameras.includes(cam));
      if (needsAruco) {
        const motion = cam.motionLevel || 0;
        const interval = motion >= 0.02
          ? TARGET_CONFIG.arucoEveryNFramesFast
          : (motion >= 0.007 ? TARGET_CONFIG.arucoEveryNFrames : TARGET_CONFIG.arucoEveryNFramesSlow);
        if (this.frameCount % interval === 0) {
          cam.detectMarkers(this.reader);
        }
      }
    }

    this._claimTargets();
    for (const s of this.shooters) s.update();
    if (this.control) for (const cam of this.cameras) this.control.update(cam);

    // Mērķis atrasts vai pazudis: statusu atjauno tikai tad, ja kāds stāvoklis mainījies.
    const states = this.shooters.map((s) => s.state + s.mode + s.camera.dark + s.camera.covered + s.camera.frozen + s.anyProblem + s.targetsFound).join() + opencvState();
    if (states !== this._shownStates) { this._shownStates = states; this.refreshStatus(); }
  }
}