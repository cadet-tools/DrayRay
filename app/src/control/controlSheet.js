// Vadības lapa: ja kamera redz lapu ar tās četriem kodiem, šāviens pa lauku sāk, aptur vai notīra treniņu.
// Lapas var būt vairākas (universālā un atsevišķas), katrai savi kodi un darbības apgabals.
// Lieto savu uztveršanas dzinēju; dalībnieku logu uztveršanu nemaina. Vajag automātisko mērķa atrašanu.
import { TARGET_CONFIG } from '../config.js';
import { HitEngine } from '../engine/hitEngine.js';
import { calibrationFromMarkers, markerModelCorners } from '../aruco-opencv.js';
import { applyHomography } from '../homography.js';
import { toTarget } from '../engine/geometry.js';
import { sheetById } from '../targets/catalog.js';
import { controlSet } from '../targets/codes.js';
import { CONTROL_SHEETS, controlScope, applies } from './scope.js';

export const PAUSE_MS = 2500;  // pēc darbības tik ilgi nākamo neizpilda
export const AGAIN_MS = 3000;  // ja pogai vajag divus trāpījumus: tik ilgi pēc pirmā gaida otro (roka vai atspīdums parasti trāpa vienreiz)
const MOVE_LIMIT = 0.03;       // lielāka nobīde (daļa no lapas platuma): lapa vai kamera kustas
const KEEP_MS = 3000;          // tik ilgi vietu atceras, ja kodus īsi aizsedz (lāzera punkts, roka)
const PAD = 0.06;              // rezerve ap lapu (daļa no lapas platuma)
const RELEASE_MS = 200;        // tik ilgi punkta nedrīkst būt, lai nākamais būtu jauns spiediens
const DWELL_MS = 250;          // punktam, kas pogā ieslīd no malas, tajā jāpaliek tik ilgi
const STUCK_MS = 3000;         // punkts, kas nepazūd: iemācās to par fonu, citādi tas bloķētu lapu
const MIN_CODES = 2;           // ar tik redzamiem kodiem lapas vieta vēl ir droša
const CODE_SHIFT = 0.05;       // redzama koda nobīde no gaidītās vietas (daļa no lapas platuma)
const NOISE_CAP = 30;          // kustība vai kameras ekspozīcijas maiņa nedrīkst uz sekundēm padarīt lapu nejutīgu
const DOT_CELLS = 40;          // lielāka izmaiņa (šūnas no 40×40) ir roka vai atspīdums, ne lāzers
export const CONTROL_ZONES = sheetById('control').zones;

export const controlZone = (u, v) => CONTROL_ZONES.find((z) => u >= z.x && u <= z.x + z.w && v >= z.y && v <= z.y + z.h)?.id || null;

const sheetWidth = (Hinv) => {
  const v = TARGET_CONFIG.targetAspect / 2, a = applyHomography(Hinv, 0, v), b = applyHomography(Hinv, 1, v);
  return Math.hypot(a.x - b.x, a.y - b.y);
};

export class ControlWatch {
  // onAction(zona, k): 'start-stop' | 'clear' no lapas k, pēc pēdējā vajadzīgā trāpījuma. onFirst(zona, k): pirmais no diviem.
  // hits(): cik trāpījumu pogai vajag, 2 vai 1 (Iestatījumi).
  // onFound(): lapa ieraudzīta pirmo reizi.
  // settingsFor(camera): uztveršanas iestatījumi šīs kameras veidam.
  constructor(settingsFor, { onAction, onFirst, onFound, hits = () => 2 }) {
    Object.assign(this, { settingsFor, onAction, onFirst, onFound, hits, found: false });
    this.lastAction = new Map();
    this.cameras = new Map();
  }

  // Kadra daļas (četrstūri, koordinātes 0..1), kur šajā kamerā ir vadības lapa: tur šāviens pieder lapai, ne dalībniekam.
  // Bez dalībnieka: visas lapas. Ar dalībnieku: tikai tās, kas darbojas uz viņu; viņa paša lapa pirmā.
  areas(camera, participant, now) { return this.sheets(camera, participant, now).map((s) => s.area); }

  // Tas pats ar lapas numuru, vietu kadrā (Hinv), pēdējo nospiesto pogu, pogu, kas gaida otro trāpījumu (again: { zone, left ms }), savu slieksni (deltaMin) un vai lapu tobrīd nelasa (blind): lodziņa zīmējumam.
  sheets(camera, participant, now = performance.now()) {
    const sheets = [...(this.cameras.get(camera) || [])]
      .filter(([k, s]) => s.area && now - s.seen <= KEEP_MS && (!participant || applies(k, participant)));
    if (participant) sheets.sort(([a], [b]) => (controlScope(a) === 'all') - (controlScope(b) === 'all'));
    return sheets.map(([k, s]) => ({ k, area: s.area, Hinv: s.place, pressed: s.pressed, again: this.hits() > 1 && s.again && now - s.again.t < AGAIN_MS ? { zone: s.again.zone, left: AGAIN_MS - (now - s.again.t) } : null, deltaMin: s.engine.deltaMin(), blind: !!s.blind || !s.Hinv }));
  }

  update(camera, now = performance.now()) {
    for (const k of CONTROL_SHEETS) this._updateSheet(camera, k, now);
  }

  _updateSheet(camera, k, now) {
    let state = this.cameras.get(camera)?.get(k);
    const usable = camera.ready && camera.frameData;
    const cal = usable ? calibrationFromMarkers(camera.markers, controlSet(k), TARGET_CONFIG) : null;
    if (!cal) {
      if (!state?.Hinv) return;
      // Lapa nav redzama ilgāk: aizmirst vietu un fonu, lai tur nekas netiktu ieskaitīts.
      if (now - state.seen > KEEP_MS) { state.Hinv = state.again = null; return; }
      // Kādu kodu brīdi nenolasa (maza lapa, roka, lāzers): turpina zināmajā vietā, ja pārējie kodi to apstiprina.
      if (usable && this._holds(camera, k, state)) this._watch(camera, k, state, now); else state.blind = true;
      return;
    }
    if (!state) {
      if (!this.cameras.has(camera)) this.cameras.set(camera, new Map());
      this.cameras.get(camera).set(k, state = { engine: new HitEngine(Object.create(this.settingsFor(camera), { noiseCap: { value: NOISE_CAP } })), Hinv: null });
    }
    const aspect = TARGET_CONFIG.targetAspect;
    const centre = (Hinv) => applyHomography(Hinv, 0.5, aspect / 2);
    const moved = !state.Hinv || (() => {
      const a = centre(state.Hinv), b = centre(cal.Hinv);
      return Math.hypot(a.x - b.x, a.y - b.y) > MOVE_LIMIT * sheetWidth(cal.Hinv);
    })();
    state.H = cal.H;
    state.Hinv = cal.Hinv;
    state.place = cal.Hinv;
    state.seen = now;
    state.area = [[-PAD, -PAD], [1 + PAD, -PAD], [1 + PAD, aspect + PAD], [-PAD, aspect + PAD]].map(([u, v]) => applyHomography(cal.Hinv, u, v));
    if (!this.found) { this.found = true; this.onFound?.(); }
    if (moved) {
      state.engine.reset();
      state.engine.resetBackground();
      state.engine.holdFrom(now);
      state.dot = state.again = null;
      state.engine.observe(this._frame(camera), this._geometry(state));
      return;
    }
    this._watch(camera, k, state, now);
  }

  // Vai redzamie lapas kodi ir tur, kur tiem jābūt.
  _holds(camera, k, state) {
    const ids = controlSet(k), model = markerModelCorners(TARGET_CONFIG);
    const limit = CODE_SHIFT * sheetWidth(state.Hinv);
    const seen = Object.keys(ids).map((key) => [model[key][0], camera.markers.find((m) => m.id === ids[key])?.corners[0]]).filter(([, at]) => at);
    return seen.length >= MIN_CODES && seen.every(([m, at]) => {
      const p = applyHomography(state.Hinv, m.x, m.y);
      return Math.hypot(p.x - at.x, p.y - at.y) <= limit;
    });
  }

  _frame(camera) {
    return { image: camera.frameData, width: camera.processCanvas.width, height: camera.processCanvas.height, gain: camera.exposureGain || 1 };
  }

  _geometry(state) { return { H: state.H, Hinv: state.Hinv, aspect: TARGET_CONFIG.targetAspect }; }

  // Seko punktam, nevis tikai tā pirmajam kadram: lāzeru bieži iededz blakus un ieved pogā.
  _watch(camera, k, state, now) {
    const { engine } = state, frame = this._frame(camera), geometry = this._geometry(state);
    // Pēc pārtraukuma fons var būt mainījies: šo kadru ņem par jaunu atsauci.
    if (state.blind) { state.blind = false; state.dot = null; engine.reset(); engine.captureBackground(frame, geometry, true); return; }
    engine.process(frame, geometry, now, false);
    const at = engine.present && engine.lastLaser?.detected ? engine.changeAt(frame, geometry) : null;
    if (!at) {
      if (state.dot && now - state.dot.last > RELEASE_MS) state.dot = null;
      return;
    }
    const p = (at.cells || 0) <= DOT_CELLS && toTarget(geometry, at.x, at.y);
    const zone = p ? controlZone(p.x, p.y) : null;
    // used: šis punkts jau ieskaitīts; nākamais trāpījums ir tad, kad tas nodzisis vai izgājis no pogas un atgriezies.
    const fresh = !state.dot, paused = now - (this.lastAction.get(k) ?? -1e9) < PAUSE_MS;
    const dot = state.dot ||= { since: now, zone, zoneSince: now, used: paused && zone };
    dot.last = now;
    if (zone !== dot.zone) { dot.zone = zone; dot.zoneSince = now; }
    if (dot.used && zone !== dot.used && now - dot.zoneSince >= RELEASE_MS) dot.used = null;
    if (zone && !dot.used && !paused && (fresh || now - dot.zoneSince >= DWELL_MS)) {
      dot.used = zone;
      this._hit(state, k, zone, now);
      return;
    }
    // Otro trāpījumu gaida no brīža, kad pirmais punkts nodzisis vai izgājis no pogas.
    if (state.again && zone === state.again.zone) state.again.t = now;
    if (now - dot.since >= STUCK_MS) { dot.since = now; engine.captureBackground(frame, geometry, true); }
  }

  // Ar diviem trāpījumiem pirmais pogu tikai sagatavo, otrs tajā pašā pogā izpilda. Citā pogā skaitīšana sākas no jauna.
  _hit(state, k, zone, now) {
    state.pressed = { zone, t: now };
    if (this.hits() < 2 || (state.again?.zone === zone && now - state.again.t < AGAIN_MS)) {
      state.again = null;
      this.lastAction.set(k, now);
      this.onAction(zone, k);
      return;
    }
    state.again = { zone, t: now };
    this.onFirst?.(zone, k);
  }
}
