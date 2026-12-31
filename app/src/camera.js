import { getFrameData, applyExposureToImageData } from './laser.js';
import { t } from './i18n.js';
import { kindOf, targetSet } from './targets/codes.js';
import { Twins } from './targets/twins.js';

// Bez drošas adreses (localhost vai HTTPS) pārlūks kameru vispār nepiedāvā.
export const cameraSupported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

// Kamera, ko nedod šī datora pārlūks: savienota telefona attēls (posms 03.c). Treniņam tā ir parasta kamera.
// Telefonu var būt vairāki: pirmā ierīces id ir „phone”, nākamie „phone-2”, „phone-3”…
export const PHONE_CAMERA = 'phone';
export const isPhoneCamera = (id) => typeof id === 'string' && /^phone(-\d+)?$/.test(id);
const phones = new Map(); // id → { track, label, users: kameru vadības, kas to lieto }
// Datora saņemtie kadri sekundē no katra telefona; null vai nav: vēl nav izmērīts.
const phoneRates = new Map();
export const setPhoneFps = (id, fps) => { if (fps === null) phoneRates.delete(id); else phoneRates.set(id, fps); };
export const phoneFps = (id) => phoneRates.get(id) ?? null;

export function setPhoneCamera(id, track, label = '') {
  const old = phones.get(id);
  phoneRates.delete(id);
  if (track) phones.set(id, { track, label, users: new Set() }); else phones.delete(id);
  // Celiņa aizvēršana attālinātā savienojumā „ended” neizsauc, tāpēc paziņo paši.
  old?.users.forEach((cam) => cam._onTrackEnded(cam.track));
}
export function namePhoneCamera(id, label) {
  const phone = phones.get(id);
  if (!phone) return;
  phone.label = label;
  phone.users.forEach((cam) => { cam.label = label; cam.onChange?.(cam); });
}

export async function listVideoInputs() {
  const extra = [...phones].map(([deviceId, p]) => ({ deviceId, label: p.label || t('conn.cameraName') }));
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices
      .filter((d) => d.kind === 'videoinput')
      .map((d, i) => ({ deviceId: d.deviceId, label: d.label || t('camera.n', { n: i + 1 }) }))
      .concat(extra);
  } catch (_) {
    return extra;
  }
}

// Atver kameru atļaujas, lai ierīču nosaukumi būtu pieejami sarakstā.
export async function primePermissions() {
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: true });
    s.getTracks().forEach((t) => t.stop());
    return true;
  } catch (_) {
    return false;
  }
}

// Teksta atslēga ar iemeslu un nākamo soli (i18n.js).
export function cameraErrorKey(error) {
  if (!cameraSupported()) return 'cam.insecure';
  switch (error && error.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'cam.denied';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'cam.missing';
    case 'NotReadableError':
    case 'AbortError':
      return 'cam.busy';
    default:
      return 'cam.failed';
  }
}

// Kāpēc attēlā nekas nav saskatāms: 'hand' (sarkanīgs, kā roka uz objektīva), 'dim' (tumšs) vai '' (kaut ko redz).
// Gaišs vienkrāsains attēls ir siena vai griesti, nevis aizsegta kamera, tāpēc arī ''.
// Salīdzina 32 × 18 laukumu vidējo gaišumu, tāpēc kameras troksnis netraucē.
export function blindKind({ data, width, height }) {
  const cols = 32, rows = 18, cells = [];
  let red = 0, green = 0, blue = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let sum = 0;
    for (let k = 0; k < 36; k++) {
      const x = Math.floor((c + (k % 6 + 0.5) / 6) * width / cols), y = Math.floor((r + (Math.floor(k / 6) + 0.5) / 6) * height / rows);
      const i = (y * width + x) * 4;
      sum += data[i] + data[i + 1] + data[i + 2];
      red += data[i]; green += data[i + 1]; blue += data[i + 2];
    }
    cells.push(sum / 108);
  }
  let edges = 0;
  for (let i = 0; i < cells.length; i++) {
    if ((i + 1) % cols && Math.abs(cells[i] - cells[i + 1]) > 10) edges++;
    if (i + cols < cells.length && Math.abs(cells[i] - cells[i + cols]) > 10) edges++;
  }
  if (edges > 6) return '';
  const n = cells.length * 36, light = (red + green + blue) / 3 / n;
  if (light > 12 && red > 1.6 * Math.max(green, blue)) return 'hand';
  return light < 80 ? 'dim' : '';
}

// Viena fiziska kamera. Vienu CameraController var koplietot vairāki šāvēji
// (kad 1 kamera detektē vairākus mērķus).
// Kodi, kas vienā kadrā redzami divās vietās: kamerai priekšā ir divas lapas ar vienu numuru.
// Salīdzina nenogludinātos marķierus; tuvāk par vienu marķieri tas ir tas pats, atrasts divreiz.
export function doubledIds(markers) {
  const out = new Set();
  markers.forEach((a, i) => markers.slice(i + 1).forEach((b) => {
    const side = Math.max(...a.corners.map((c) => Math.hypot(c.x - a.center.x, c.y - a.center.y))) * 1.5;
    if (a.id === b.id && Math.hypot(a.center.x - b.center.x, a.center.y - b.center.y) > side) out.add(a.id);
  }));
  return out;
}

export class CameraController {
  constructor(config) {
    this.config = config;
    this.video = document.createElement('video');
    this.video.playsInline = true;
    this.video.muted = true;
    this.video.setAttribute('playsinline', '');
    // Telefona attēla izmērs mainās (savienojums pielāgojas, telefonu pagriež).
    this.video.addEventListener('resize', () => { if (isPhoneCamera(this.deviceId) && this.running) this._sizeFrame(); });

    this.processCanvas = document.createElement('canvas');
    this.processCtx = this.processCanvas.getContext('2d', { willReadFrequently: true });

    this.arucoCanvas = document.createElement('canvas');
    this.arucoCtx = this.arucoCanvas.getContext('2d', { willReadFrequently: true });

    this.stream = null;
    this.running = false;
    this.deviceId = null;
    this.label = '';
    this.profile = 'webcam';      // 'webcam' | 'ir' — uzstāda session pirms start()
    this.irChannel = 'auto';      // IR detektēšanas kanāls: auto|green|min|max
    this.activeIrChannel = 'max'; // pašlaik aktīvais (auto izvēlas)
    this._pinkEMA = 0;            // izlīdzināta fona "rozā" pakāpe (R−G) auto izvēlei
    this.markers = [];
    this.frameData = null;
    this.error = '';
    this.requestedDeviceId = null; // ko prasīja lietotājs (atjaunošanai)
    this.disposed = false;         // sesija aizvērta — vēlu atvērtu straumi uzreiz izslēdz
    this.onChange = null;          // sesija: kamera pazuda vai atjaunota
    this.exposureGain = 1;
    this.track = null;            // aktīvais video celiņš (īstai ekspozīcijas vadībai)
    this.manualLocked = false;    // vai izdevās fiksēt īsto ekspozīciju (nevis tikai programmatūras gain)
    this.camCaps = null;          // track.getCapabilities() rezultāts
    this.baseExposure = null;     // fiksētā ekspozīcija (0..1 no diapazona), pret kuru darbojas slīdnis
    this.exposureScale = 1;
    this._markerSmooth = new Map();
    this.kinds = [];              // redzamie lapu veida kodi (targets/codes.js KIND_IDS)
    this.twins = new Twins();
    this.markersFrame = 0;
    this.motionLevel = 0;
    this.dark = false;            // attēls ir melns (kamera aizsegta, aizņemta vai par īsa ekspozīcija)
    this._darkSince = null;
    this._resetView();
    this._released = false;       // ekspozīcija jau atgriezta uz automātisko
    this._frameNo = 0;
  }

  _markerMotion(raw) {
    let maxDelta = 0;
    for (const m of raw) {
      const prev = this._markerSmooth.get(m.id);
      if (!prev) continue;
      for (let i = 0; i < m.corners.length; i++) {
        const c = m.corners[i];
        const p = prev.corners[i];
        if (!p) continue;
        maxDelta = Math.max(maxDelta, Math.hypot(c.x - p.x, c.y - p.y));
      }
    }
    return maxDelta;
  }

  _markerSmoothAlpha(motion) {
    if (motion >= 0.028) return 0.58;
    if (motion >= 0.012) return 0.38;
    if (motion >= 0.005) return 0.24;
    return 0.14;
  }

  _smoothMarkerList(raw, alpha = 0.18) {
    const out = [];
    for (const m of raw) {
      const prev = this._markerSmooth.get(m.id);
      let smoothed;
      if (!prev) {
        smoothed = {
          id: m.id,
          corners: m.corners.map((c) => ({ x: c.x, y: c.y })),
          center: { x: m.center.x, y: m.center.y }
        };
      } else {
        const corners = m.corners.map((c, i) => {
          const p = prev.corners[i] || c;
          return {
            x: p.x + alpha * (c.x - p.x),
            y: p.y + alpha * (c.y - p.y)
          };
        });
        smoothed = {
          id: m.id,
          corners,
          center: {
            x: corners.reduce((s, p) => s + p.x, 0) / corners.length,
            y: corners.reduce((s, p) => s + p.y, 0) / corners.length
          }
        };
      }
      this._markerSmooth.set(m.id, smoothed);
      out.push(smoothed);
    }
    return out;
  }

  setExposureGain(gain) {
    const ir = this.profile === 'ir';
    if (this.manualLocked) {
      // IR režīmā atļaujam programmatūras PARETINĀŠANU (≤1) kā papildu, smalku regulatoru
      // virs cietās sensora ekspozīcijas; citos gadījumos turam 1, lai nepavairotu troksni.
      this.exposureGain = ir ? Math.max(0.2, Math.min(1, gain)) : 1;
      return;
    }
    const g = Math.max(0.5, Math.min(1.8, gain));
    // IR režīmā nekad nepastiprinām virs 1 (gaišs IR punkts tāpat piesātinās; boost tikai
    // pavairotu troksni → viltus šāvieni).
    this.exposureGain = ir ? Math.min(1, g) : g;
  }

  // Fiksē balto balansu, fokusu un (ja atbalstīts) manuālo ekspozīciju. Tas aptur
  // webkameras auto-"medīšanu", kas, mainoties gaismai, rada viltus šāvienus.
  // exposureLevel: 0..1 daļa no atbalstītā ekspozīcijas diapazona (mazāks = tumšāks/stabilāks).
  async lockCameraControls(exposureLevel = 0.25) {
    const track = this.track;
    if (!track || !track.applyConstraints) return false;
    let caps = this.camCaps;
    if (!caps) { try { caps = track.getCapabilities ? track.getCapabilities() : null; } catch (_) { caps = null; } }
    if (!caps) return false;
    const adv = {};
    if (Array.isArray(caps.whiteBalanceMode) && caps.whiteBalanceMode.includes('manual')) adv.whiteBalanceMode = 'manual';
    if (Array.isArray(caps.focusMode) && caps.focusMode.includes('manual')) adv.focusMode = 'manual';
    if (Array.isArray(caps.exposureMode) && caps.exposureMode.includes('manual')) {
      adv.exposureMode = 'manual';
      if (caps.exposureTime && typeof caps.exposureTime.min === 'number') {
        const { min, max, step } = caps.exposureTime;
        let t = min + (max - min) * Math.max(0, Math.min(1, exposureLevel));
        if (step) t = Math.round(t / step) * step;
        adv.exposureTime = t;
      }
    } else if (Array.isArray(caps.exposureMode) && caps.exposureMode.includes('continuous')) {
      adv.exposureMode = 'continuous';
    }
    if (!Object.keys(adv).length) return false;
    try {
      await track.applyConstraints({ advanced: [adv] });
      this.manualLocked = !!adv.exposureMode && adv.exposureMode === 'manual';
      if (this.manualLocked) {
        this.exposureGain = 1;
        this.baseExposure = adv.exposureTime != null ? exposureLevel : null;
        this.exposureScale = 1;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  // Iestata īsto ekspozīcijas laiku (0..1 daļa no diapazona). Atgriež true, ja izdevās.
  async setRealExposureFraction(level) {
    const track = this.track;
    const caps = this.camCaps;
    if (!track || !track.applyConstraints || !caps || !caps.exposureTime) return false;
    if (!(Array.isArray(caps.exposureMode) && caps.exposureMode.includes('manual'))) return false;
    const { min, max, step } = caps.exposureTime;
    let t = min + (max - min) * Math.max(0, Math.min(1, level));
    if (step) t = Math.round(t / step) * step;
    try {
      await track.applyConstraints({ advanced: [{ exposureMode: 'manual', exposureTime: t }] });
      this.manualLocked = true;
      this.exposureGain = 1;
      this.baseExposure = level;
      this.exposureScale = 1;
      return true;
    } catch (_) {
      return false;
    }
  }

  // Web kameras ekspozīcijas slīdnis, kad ekspozīcija ir fiksēta: maina īsto ekspozīcijas laiku
  // pret fiksēto vērtību (1 = tā pati). Ja slīdnis nav kustināts, kamerai neko nesūta.
  async setExposureScale(scale) {
    if (!this.manualLocked || this.baseExposure == null || scale === this.exposureScale) return false;
    const base = this.baseExposure;
    const done = await this.setRealExposureFraction(base * scale);
    this.baseExposure = base;
    if (done) this.exposureScale = scale;
    return done;
  }

  get supportsRealExposure() {
    return !!(this.camCaps && Array.isArray(this.camCaps.exposureMode) &&
      this.camCaps.exposureMode.includes('manual') && this.camCaps.exposureTime);
  }

  get ready() {
    return this.running && this.video.readyState >= 2 && this.video.videoWidth > 0;
  }

  get aspect() {
    return this.video.videoWidth / this.video.videoHeight || 16 / 9;
  }

  async start(deviceId) {
    this.requestedDeviceId = deviceId || null;
    this.markers = [];
    this.frameData = null;
    this._markerSmooth.clear();
    this.manualLocked = false;
    this.dark = false;
    this._darkSince = null;
    this._resetView();
    this._released = false;
    const constraints = {
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } }
    };
    if (deviceId) constraints.video.deviceId = { exact: deviceId };
    // Telefonā bez izvēlētas kameras lieto aizmugurējo: priekšējā mērķi neredz.
    else if (window.matchMedia('(pointer:coarse)').matches) constraints.video.facingMode = { ideal: 'environment' };

    try {
      this._stopStream();
      this.running = false;
      let stream;
      const phone = isPhoneCamera(deviceId) ? phones.get(deviceId) : null;
      if (isPhoneCamera(deviceId)) {
        if (!phone) throw Object.assign(new Error('telefons nav savienots'), { name: 'NotFoundError' });
        phone.users.add(this);
        stream = new MediaStream([phone.track.clone()]); // aptur tikai kopiju, nevis savienojumu
      } else {
        if (!cameraSupported()) throw new Error('getUserMedia nav pieejams');
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      }
      if (this.disposed) { stream.getTracks().forEach((t) => t.stop()); return false; }
      this.stream = stream;
      this.video.srcObject = this.stream;
      await this.video.play();
      // Attālinātam attēlam izmērs ir zināms tikai pēc pirmā kadra.
      if (!this.video.videoWidth) await new Promise((r) => { this.video.addEventListener('resize', r, { once: true }); setTimeout(r, 5000); });
      if (!this.video.videoWidth) throw new Error('no video frames');

      const track = this.stream.getVideoTracks()[0];
      this.label = phone ? phone.label || t('conn.cameraName') : track ? track.label : '';
      this.track = track || null;
      if (track) track.addEventListener('ended', () => this._onTrackEnded(track));
      this.deviceId = deviceId || (track && track.getSettings ? track.getSettings().deviceId : null);
      try { this.camCaps = track && track.getCapabilities ? track.getCapabilities() : null; } catch (_) { this.camCaps = null; }
      // Fiksē balto balansu/fokusu un (ja iespējams) īsto ekspozīciju, lai fons nelec.
      // IR režīmā ekspozīciju fiksējam ZEMU (tikai punkts spīd; fons nepiesātinās).
      await this.lockCameraControls(this.profile === 'ir' ? 0.10 : 0.25);

      this._sizeFrame();

      if (this.disposed) { this._stopStream(); return false; }
      this.running = true;
      this.error = '';
      return true;
    } catch (error) {
      console.warn('Kamera:', error);
      this._stopStream();
      this.error = cameraErrorKey(error);
      this.running = false;
      return false;
    }
  }

  _sizeFrame() {
    const { videoWidth: vw, videoHeight: vh } = this.video;
    if (!vw || !vh) return;
    this.processCanvas.width = this.config.processWidth;
    this.processCanvas.height = Math.round(this.config.processWidth * vh / vw);
  }

  // Pārlūks ziņo, ka kamera pazudusi (atvienots vads, atņemta atļauja).
  _onTrackEnded(track) {
    if (this.disposed || track !== this.track) return;
    this.running = false;
    this.frameData = null;
    this.markers = [];
    this._markerSmooth.clear();
    this.manualLocked = false;
    this.error = isPhoneCamera(this.requestedDeviceId) ? 'cam.lostPhone' : 'cam.lost';
    if (this.onChange) this.onChange(this);
  }

  _stopStream() {
    if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
    this.stream = null;
  }

  _readFrame(ctx, canvas) {
    ctx.drawImage(this.video, 0, 0, canvas.width, canvas.height);
    const imageData = getFrameData(ctx, canvas.width, canvas.height);
    applyExposureToImageData(imageData, this.exposureGain);
    return imageData;
  }

  setIrChannel(mode) {
    this.irChannel = mode || 'auto';
  }

  // Izlemj, pa kuru kanālu detektēt, balstoties uz fona "rozā" pakāpi (R−G).
  // Augsts R−G = IR-piesārņots krāsu sensors → nomāc ar zaļo/min kanālu.
  _decideIrChannel(d) {
    let sr = 0, sg = 0, n = 0;
    for (let i = 0; i < d.length; i += 32) { sr += d[i]; sg += d[i + 1]; n++; } // ~katrs 8. pikselis
    if (!n) return 'max';
    const pink = (sr - sg) / n;
    this._pinkEMA = this._pinkEMA ? this._pinkEMA * 0.8 + pink * 0.2 : pink;
    const p = this._pinkEMA;
    const cur = this.activeIrChannel;
    // Histerēze, lai nemētātos starp režīmiem.
    if (cur === 'min')   return p > 22 ? 'min' : (p > 8  ? 'green' : 'max');
    if (cur === 'green') return p > 40 ? 'min' : (p > 6  ? 'green' : 'max');
    return p > 45 ? 'min' : (p > 14 ? 'green' : 'max');
  }

  // IR režīmā pārveido kadru uz pelēktoņiem pēc izvēlētā kanāla, lai nomāktu rozā ambient
  // fonu (skar TIKAI lāzera detektēšanas frameData; redzamais video un ArUco paliek neskarti).
  _applyIrChannel(imageData) {
    const d = imageData.data;
    let mode = this.irChannel;
    if (mode === 'auto') mode = this._decideIrChannel(d);
    this.activeIrChannel = mode;
    if (mode === 'max') return; // oriģinālā uzvedība (max(r,g,b))
    if (mode === 'green') {
      for (let i = 0; i < d.length; i += 4) { const g = d[i + 1]; d[i] = g; d[i + 2] = g; }
    } else { // 'min' — neitrāli balts lāzera kodols paliek, rozā fons nokrīt
      for (let i = 0; i < d.length; i += 4) {
        const m = Math.min(d[i], d[i + 1], d[i + 2]);
        d[i] = m; d[i + 1] = m; d[i + 2] = m;
      }
    }
  }

  grab() {
    if (!this.ready) { this.frameData = null; return null; }
    this.processCtx.drawImage(this.video, 0, 0, this.processCanvas.width, this.processCanvas.height);
    this.frameData = getFrameData(this.processCtx, this.processCanvas.width, this.processCanvas.height);
    applyExposureToImageData(this.frameData, this.exposureGain);
    if (this.profile === 'ir') this._applyIrChannel(this.frameData);
    return this.frameData;
  }

  // Melna attēla pārbaude: ik 15. kadrs, retināti pikseļi. Uztveršanu tā nemaina.
  // Atgriež true, ja stāvoklis „melns attēls” tikko mainījies.
  checkDark(now = performance.now()) {
    if (!this.frameData || this._frameNo++ % 15) return false;
    const d = this.frameData.data;
    let max = 0, sum = 0, n = 0;
    for (let i = 0; i < d.length; i += 64) {
      const v = Math.max(d[i], d[i + 1], d[i + 2]);
      if (v > max) max = v;
      sum += v; n++;
    }
    const black = max < 60 && sum / n < 12;
    if (!black) this._darkSince = null; else this._darkSince ??= now;
    const dark = black && now - this._darkSince >= 1500;
    if (dark === this.dark) return false;
    this.dark = dark;
    return true;
  }

  _resetView() {
    this.covered = '';            // attēlā nekas nav saskatāms: 'hand' | 'dim' (blindKind)
    this.frozen = false;          // kamera ir ieslēgta, bet jauni kadri nenāk
    this._flatSince = null;
    this._frames = null;
    this._frameAt = null;
    this._viewAt = null;
  }

  // Tikai paziņojumam logā: vai kamera ir aizsegta vai apstājusies. Uztveršanu tā nemaina.
  // Atgriež true, ja stāvoklis tikko mainījies.
  checkView(now = performance.now()) {
    if (!this.frameData || (this._viewAt != null && now - this._viewAt < 250)) return false;
    // Pēc paslēptas cilnes skaita no jauna.
    if (this._viewAt == null || now - this._viewAt > 1500) { this._frameAt = this._frames = null; this._flatSince = null; }
    this._viewAt = now;
    const frames = this.video.getVideoPlaybackQuality?.().totalVideoFrames;
    // Skaitītājam vismaz reizi jāpakustas, citādi pārlūks to nedod.
    if (this._frames != null && frames !== this._frames) this._frameAt = now;
    this._frames = frames ?? null;
    const frozen = this._frameAt != null && now - this._frameAt >= 3000;
    // IR kamerai ar filtru gandrīz tukšs attēls ir normāls.
    const blind = this.profile !== 'ir' && !this.markers.length ? blindKind(this.frameData) : '';
    if (blind) this._flatSince ??= now; else this._flatSince = null;
    const covered = this._flatSince != null && now - this._flatSince >= 2000 ? blind : '';
    if (frozen === this.frozen && covered === this.covered) return false;
    this.frozen = frozen;
    this.covered = covered;
    return true;
  }

  // Ja attēls ir melns un ekspozīciju fiksējām mēs (vai cita programma), atgriež automātisko.
  // Tikai web kamerai: IR kamerai ar filtru tumšs attēls ir normāls.
  async releaseExposure() {
    const modes = this.camCaps?.exposureMode;
    if (this._released || this.profile === 'ir' || !modes?.includes('continuous')) return false;
    this._released = true;
    const adv = { exposureMode: 'continuous' };
    if (this.camCaps.whiteBalanceMode?.includes('continuous')) adv.whiteBalanceMode = 'continuous';
    try {
      await this.track.applyConstraints({ advanced: [adv] });
      this.manualLocked = false;
      this._darkSince = null;
      return true;
    } catch (_) {
      return false;
    }
  }

  // Marķieri tieši šajā brīdī, bez nogludināšanas (this.markers nemaina).
  markersNow() {
    return this._reader && this.ready ? this._detect(this._reader).markers || [] : [];
  }

  _detect(reader) {
    const vw = this.video.videoWidth;
    const vh = this.video.videoHeight;
    const aw = Math.min(this.config.arucoProcessWidth, vw);
    const ah = Math.round(aw * vh / vw);
    if (this.arucoCanvas.width !== aw || this.arucoCanvas.height !== ah) {
      this.arucoCanvas.width = aw;
      this.arucoCanvas.height = ah;
    }
    const imageData = this._readFrame(this.arucoCtx, this.arucoCanvas);
    this.arucoCtx.putImageData(imageData, 0, 0);
    const res = reader.detect(this.arucoCanvas, 1 / aw, 1 / ah);
    // Lapu veida kodi atsevišķi: mērķa vietu tie nenosaka, un vienāds var būt uz vairākām lapām.
    this.kinds = res.markers.filter((m) => kindOf(m.id));
    const corners = res.markers.filter((m) => !kindOf(m.id));
    const { markers, changed } = this.twins.pick(corners, this, doubledIds(corners), performance.now());
    for (const n of changed) for (const id of Object.values(targetSet(n))) this._markerSmooth.delete(id);
    return { ...res, markers };
  }

  // Palaiž ArUco detektēšanu augstākā izšķirtspējā, atjauno this.markers.
  detectMarkers(reader) {
    if (!this.ready) return { ready: false, markers: [], error: 'kamera nav gatava' };
    this._reader = reader;
    const res = this._detect(reader);
    if (res.ready) {
      this.doubled = doubledIds(res.markers);
      const motion = this._markerMotion(res.markers);
      this.motionLevel = this.motionLevel
        ? this.motionLevel * 0.55 + motion * 0.45
        : motion;
      const alpha = this._markerSmoothAlpha(motion);
      this.markers = this._smoothMarkerList(res.markers, alpha);
      this.markersFrame++;
    }
    return res;
  }

  stop() {
    this.disposed = true;
    this._stopStream();
    this.running = false;
  }
}