// Vadības lapa: ja kamera redz lapu ar tās četriem kodiem, šāviens pa lauku sāk, aptur vai notīra treniņu.
// Lapas var būt vairākas (universālā un atsevišķas), katrai savi kodi un darbības apgabals.
// Lieto savu uztveršanas dzinēju; dalībnieku logu uztveršanu nemaina. Vajag automātisko mērķa atrašanu.
import { TARGET_CONFIG } from '../config.js';
import { HitEngine } from '../engine/hitEngine.js';
import { calibrationFromMarkers } from '../aruco-opencv.js';
import { applyHomography } from '../homography.js';
import { sheetById } from '../targets/catalog.js';
import { controlSet } from '../targets/codes.js';
import { CONTROL_SHEETS, controlScope, applies } from './scope.js';

export const PAUSE_MS = 2500;  // pēc darbības tik ilgi nākamo neizpilda
const MOVE_LIMIT = 0.03;       // lielāka nobīde (daļa no lapas platuma): lapa vai kamera kustas
const KEEP_MS = 3000;          // tik ilgi vietu atceras, ja kodus īsi aizsedz (lāzera punkts, roka)
const PAD = 0.06;              // rezerve ap lapu (daļa no lapas platuma)
const ZONES = sheetById('control').zones;

export const controlZone = (u, v) => ZONES.find((z) => u >= z.x && u <= z.x + z.w && v >= z.y && v <= z.y + z.h)?.id || null;

export class ControlWatch {
  // onAction(zona, k): 'start-stop' | 'clear' no lapas k. onFound(): lapa ieraudzīta pirmo reizi.
  // settingsFor(camera): uztveršanas iestatījumi šīs kameras veidam.
  constructor(settingsFor, { onAction, onFound }) {
    Object.assign(this, { settingsFor, onAction, onFound, found: false });
    this.lastAction = new Map();
    this.cameras = new Map();
  }

  // Kadra daļas (četrstūri, koordinātes 0..1), kur šajā kamerā ir vadības lapa: tur šāviens pieder lapai, ne dalībniekam.
  // Bez dalībnieka: visas lapas. Ar dalībnieku: tikai tās, kas darbojas uz viņu; viņa paša lapa pirmā.
  areas(camera, participant, now = performance.now()) {
    const sheets = [...(this.cameras.get(camera) || [])]
      .filter(([k, s]) => s.area && now - s.seen <= KEEP_MS && (!participant || applies(k, participant)));
    if (participant) sheets.sort(([a], [b]) => (controlScope(a) === 'all') - (controlScope(b) === 'all'));
    return sheets.map(([, s]) => s.area);
  }

  update(camera, now = performance.now()) {
    for (const k of CONTROL_SHEETS) this._updateSheet(camera, k, now);
  }

  _updateSheet(camera, k, now) {
    let state = this.cameras.get(camera)?.get(k);
    const cal = camera.ready && camera.frameData ? calibrationFromMarkers(camera.markers, controlSet(k), TARGET_CONFIG) : null;
    // Lapa nav redzama: aizmirst fonu, lai vecajā vietā nekas netiktu ieskaitīts.
    if (!cal) { if (state) state.Hinv = null; return; }
    if (!state) {
      if (!this.cameras.has(camera)) this.cameras.set(camera, new Map());
      this.cameras.get(camera).set(k, state = { engine: new HitEngine(this.settingsFor(camera)), Hinv: null });
    }
    const aspect = TARGET_CONFIG.targetAspect;
    const centre = (Hinv) => applyHomography(Hinv, 0.5, aspect / 2);
    const moved = !state.Hinv || (() => {
      const a = centre(state.Hinv), b = centre(cal.Hinv);
      const edge = applyHomography(cal.Hinv, 0, aspect / 2), other = applyHomography(cal.Hinv, 1, aspect / 2);
      return Math.hypot(a.x - b.x, a.y - b.y) > MOVE_LIMIT * Math.hypot(edge.x - other.x, edge.y - other.y);
    })();
    state.Hinv = cal.Hinv;
    state.seen = now;
    state.area = [[-PAD, -PAD], [1 + PAD, -PAD], [1 + PAD, aspect + PAD], [-PAD, aspect + PAD]].map(([u, v]) => applyHomography(cal.Hinv, u, v));
    if (moved) {
      state.engine.reset();
      state.engine.resetBackground();
      state.engine.holdFrom(now);
    }
    if (!this.found) { this.found = true; this.onFound?.(); }
    const frame = { image: camera.frameData, width: camera.processCanvas.width, height: camera.processCanvas.height, gain: camera.exposureGain || 1 };
    const geometry = { H: cal.H, Hinv: cal.Hinv, aspect };
    if (moved) { state.engine.observe(frame, geometry); return; }
    const event = state.engine.process(frame, geometry, now, false);
    if (event?.type !== 'hit' || now - (this.lastAction.get(k) ?? -1e9) < PAUSE_MS) return;
    const zone = controlZone(event.u, event.v);
    if (!zone) return;
    this.lastAction.set(k, now);
    this.onAction(zone, k);
  }
}
