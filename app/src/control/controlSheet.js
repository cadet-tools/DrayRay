// Vadības lapa: ja kamera redz lapu ar tās četriem kodiem, šāviens pa lauku sāk, aptur vai notīra treniņu.
// Lieto savu uztveršanas dzinēju; dalībnieku logu uztveršanu nemaina. Vajag automātisko mērķa atrašanu.
import { TARGET_CONFIG } from '../config.js';
import { HitEngine } from '../engine/hitEngine.js';
import { calibrationFromMarkers } from '../aruco-opencv.js';
import { applyHomography } from '../homography.js';
import { sheetById } from '../targets/catalog.js';

export const PAUSE_MS = 2500;  // pēc darbības tik ilgi nākamo neizpilda
const MOVE_LIMIT = 0.03;       // lielāka nobīde (daļa no lapas platuma): lapa vai kamera kustas
const ZONES = sheetById('control').zones;

export const controlZone = (u, v) => ZONES.find((z) => u >= z.x && u <= z.x + z.w && v >= z.y && v <= z.y + z.h)?.id || null;

export class ControlWatch {
  // onAction(zona): 'start-stop' | 'clear'. onFound(): lapa ieraudzīta pirmo reizi.
  constructor(settings, { onAction, onFound }) {
    Object.assign(this, { settings, onAction, onFound, found: false, lastAction: -1e9 });
    this.cameras = new Map();
  }

  update(camera, now = performance.now()) {
    let state = this.cameras.get(camera);
    const cal = camera.ready && camera.frameData ? calibrationFromMarkers(camera.markers, TARGET_CONFIG.controlIds, TARGET_CONFIG) : null;
    // Lapa nav redzama: aizmirst fonu, lai vecajā vietā nekas netiktu ieskaitīts.
    if (!cal) { if (state) state.Hinv = null; return; }
    if (!state) this.cameras.set(camera, state = { engine: new HitEngine(this.settings), Hinv: null });
    const aspect = TARGET_CONFIG.targetAspect;
    const centre = (Hinv) => applyHomography(Hinv, 0.5, aspect / 2);
    const moved = !state.Hinv || (() => {
      const a = centre(state.Hinv), b = centre(cal.Hinv);
      const edge = applyHomography(cal.Hinv, 0, aspect / 2), other = applyHomography(cal.Hinv, 1, aspect / 2);
      return Math.hypot(a.x - b.x, a.y - b.y) > MOVE_LIMIT * Math.hypot(edge.x - other.x, edge.y - other.y);
    })();
    state.Hinv = cal.Hinv;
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
    if (event?.type !== 'hit' || now - this.lastAction < PAUSE_MS) return;
    const zone = controlZone(event.u, event.v);
    if (!zone) return;
    this.lastAction = now;
    this.onAction(zone);
  }
}
