import { TARGET_CONFIG, CAMERA_PROFILES } from './config.js';
import { el, setStatus } from './dom.js';
import { CameraController } from './camera.js';
import { OpenCVArucoReader } from './aruco-opencv.js';
import { Shooter } from './shooter.js';
import { audio } from './audio.js';
import { runAutoCalibration } from './autoCalib.js';

export class Session {
  constructor(setup) {
    this.setup = setup; // { shooterCount, cameraCount, deviceIds[], shotCount, detectionMode }

    this.cameraProfile = setup.cameraProfile || TARGET_CONFIG.defaultCameraProfile || 'webcam';
    const profile = CAMERA_PROFILES[this.cameraProfile] || CAMERA_PROFILES.webcam;

    this.settings = {
      cameraProfile: this.cameraProfile,
      colorMode: 'any',
      threshold: TARGET_CONFIG.laserThreshold,
      refractory: TARGET_CONFIG.refractoryMs,
      brightMask: false,
      maskThreshold: TARGET_CONFIG.brightMaskThreshold,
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
    this.groupCountdownToken = 0;
    this._running = false;
  }

  async start() {
    await this._createCameras();
    this.setCameraExposure(this.settings.cameraExposure);
    this._createShooters();
    this._running = true;
    requestAnimationFrame(() => this._loop());
    this._updateOcvStatus();
  }

  async _createCameras() {
    const byDevice = new Map();
    for (let slot = 0; slot < this.setup.cameraCount; slot++) {
      const devId = this.setup.deviceIds[slot] || null;
      const key = devId || `slot-${slot}`;
      let cam = byDevice.get(key);
      if (!cam) {
        cam = new CameraController(TARGET_CONFIG);
        cam.profile = this.cameraProfile;          // 'webcam' | 'ir'
        cam.irChannel = this.settings.irChannel;   // auto|green|min|max
        const ok = await cam.start(devId);
        if (!ok) setStatus(el('appStatus'), 'Kameras kļūda: ' + cam.error, 'bad');
        // IR režīmā cieti fiksē ekspozīciju zemā līmenī, lai fons nelec (auto-AGC
        // izraisītu viltus šāvienus). Fiksācija jau notiek start() iekšienē, bet šeit
        // to pielietojam ar profila ekspozīcijas līmeni un paziņojam, ja neizdevās.
        if (ok && this.cameraProfile === 'ir' && this.settings.forceExposureLock) {
          const locked = await cam.lockCameraControls(this.settings.exposureLevel);
          if (!cam.manualLocked) {
            setStatus(el('appStatus'),
              'IR režīms: kamera neatļauj manuālo ekspozīciju — ieslēdz to kameras draiverī/utilītā, citādi iespējami viltus šāvieni.',
              'warn');
          }
          void locked;
        }
        byDevice.set(key, cam);
        this.cameras.push(cam);
      }
      this.cameraBySlot[slot] = cam;
    }
  }

  _createShooters() {
    const grid = el('shooterGrid');
    grid.innerHTML = '';
    grid.dataset.count = String(this.setup.shooterCount);

    const perCam = Math.ceil(this.setup.shooterCount / this.setup.cameraCount);

    for (let i = 0; i < this.setup.shooterCount; i++) {
      const camIndex = Math.min(this.setup.cameraCount - 1, Math.floor(i / perCam));
      const slotInCam = i - camIndex * perCam;
      const camera = this.cameraBySlot[camIndex];
      // Drošais risinājums: katram šāvējam uz vienas kameras savs UNIKĀLS mērķis
      // (Mērķis 1/2/3/4). Lietotājs katram logam var mainīt mērķi.
      const target = TARGET_CONFIG.targets[slotInCam % TARGET_CONFIG.targets.length];

      const shooter = new Shooter({
        index: i + 1,
        camera,
        target,
        settings: this.settings, // koplietots objekts globālajai sinhronizācijai
        audio,
        onFinish: (sh) => this._onShooterFinish(sh)
      });
      this.shooters.push(shooter);
      grid.appendChild(shooter.root);
    }
  }

  _onShooterFinish() {
    const anyActive = this.shooters.some((s) => s.isActive);
    if (!anyActive && !this.stopAnnounced) {
      this.stopAnnounced = true;
      setTimeout(() => audio.stopAll(), 600);
    }
  }

  // ---------- Globālo iestatījumu seteri (sauc no app.js) ----------
  setColorMode(c) {
    // IR (monohromā) režīmā krāsu filtrs nostrādātu nepareizi — vienmēr 'any'.
    this.settings.colorMode = this.cameraProfile === 'ir' ? 'any' : c;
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
  setShowGuides(on) { this.settings.showGuides = on; this.shooters.forEach((s) => s.render()); }

  setCameraExposure(percent) {
    this.settings.cameraExposure = percent;
    if (this.cameraProfile === 'ir') {
      // IR režīmā slīdnis vada ĪSTO sensora ekspozīciju ZEMĀ diapazonā, lai gaišais
      // (IR-bagātais) fons nepiesātinās un lāzeram paliek "vieta" virs fona. Mazāks % =
      // tumšāks = vairāk vietas detektēšanai. Papildus neliela programmatūras paretināšana.
      const frac = Math.max(0, Math.min(1, (percent - 50) / 130)) * 0.30; // 50%→0, 180%→0.30
      this.cameras.forEach((c) => {
        if (c.supportsRealExposure) c.setRealExposureFraction(frac);
        c.setExposureGain(Math.min(1, percent / 100));
      });
    } else {
      const gain = Math.max(0.5, Math.min(1.8, percent / 100));
      this.cameras.forEach((c) => c.setExposureGain(gain));
    }
    this.shooters.forEach((s) => s.render());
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

  async autoCalibrateCamera(onStatus) {
    return runAutoCalibration(this, onStatus);
  }

  setShotCount(n) {
    this.settings.shotCount = n;
    this.shooters.forEach((s) => s.setShotCount(n));
  }

  startAll() {
    this.stopAnnounced = false;
    const ready = this.shooters.filter((s) => s.armForGroupCountdown());
    if (!ready.length) {
      setStatus(el('appStatus'), 'Neviens šāvējs nav kalibrēts / gatavs', 'warn');
      return;
    }
    const token = ++this.groupCountdownToken;
    setStatus(el('appStatus'), `Kopējā atskaite — ${ready.length} šāvēji`, 'ok');
    audio.countdown(this.settings.countdownFrom, {
      onTick: (num) => { if (token === this.groupCountdownToken) ready.forEach((s) => s.showCountdown(num)); },
      onFire: () => { if (token === this.groupCountdownToken) ready.forEach((s) => s.goLive()); }
    });
  }

  stopAll() {
    this.groupCountdownToken += 1;
    this.shooters.forEach((s) => s.stopEarly());
    setStatus(el('appStatus'), 'Treniņš pārtraukts', 'warn');
  }

  restartAll() {
    this.stopAnnounced = false;
    this.groupCountdownToken += 1;
    this.shooters.forEach((s) => s.restart());
    setStatus(el('appStatus'), 'Visi šāvēji restartēti', '');
  }

  teardown() {
    this._running = false;
    this.cameras.forEach((c) => c.stop());
  }

  _updateOcvStatus() {
    const node = el('ocvStatus');
    if (!node) return;
    const tick = () => {
      if (!this._running) return;
      if (this.reader.isReady()) {
        setStatus(node, 'ArUco: gatavs', 'ok');
      } else {
        setStatus(node, 'ArUco: ' + this.reader.lastError, 'warn');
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
      const needsAruco = this.shooters.some((s) => s.camera === cam && s.mode === 'auto');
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

    for (const s of this.shooters) s.update();
  }
}