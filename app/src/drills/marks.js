// Kuras vietas mērķī iekrāsot, lai uzdevumu redz uz paša mērķa, ne tikai augšējās joslas tekstā.
// Atgriež zonas dzinēja koordinātēs (u, v) ar papildu laukiem: done — jau trāpīta; target — mērķa numurs, ja uzdevums ir par veselu mērķi.
import { TARGET_CONFIG } from '../config.js';
import { sheetById } from '../targets/catalog.js';
import { matches } from '../targets/zoneHit.js';
import { CENTER, ZONES } from './zones.js';

const NONE = [];
const A = TARGET_CONFIG.targetAspect, RING = TARGET_CONFIG.ringStep;

// Apļu mērķa vieta: ceturtdaļa līdz ārējam gredzenam vai centrs (9 un 10). Tās pašas robežas, ko vērtē zones.js.
export function ringZone(name) {
  if (name === CENTER) return { shape: 'circle', cx: 0.5, cy: A / 2, r: RING * 2 };
  const mid = -90 + ZONES.indexOf(name) * 90, r = RING * TARGET_CONFIG.rings; // augša, labā, apakša, kreisā
  const arc = Array.from({ length: 13 }, (_, i) => { const a = ((mid - 45 + i * 7.5) * Math.PI) / 180; return [0.5 + r * Math.cos(a), A / 2 + r * Math.sin(a)]; });
  return { shape: 'poly', points: [[0.5, A / 2], ...arc] };
}

const page = (target) => ({ shape: 'rect', x: 0, y: 0, w: 1, h: A, target });
const asShot = (z) => ({ zone: z.id, kind: z.kind, number: z.number });

function spots(drill, item, targetOf) {
  if (typeof item === 'number') return [page(targetOf(item))];
  if (drill.sheet) return sheetById(drill.sheet).zones.filter((z) => !z.noShoot && matches(asShot(z), item));
  return [ringZone(item)];
}

// run: DrillRun; player: viens no run.players. targetOf: uzdevuma mērķa numurs -> loga mērķa numurs (nodarbībā tos numurē no 1).
export function marksFor(run, player, targetOf = (n) => n) {
  const { drill, plan, phase } = run;
  if (player.out) return NONE;
  if (plan.zones) {
    const zones = sheetById(drill.sheet).zones;
    if (phase === 'wait') return zones.filter((z) => plan.zones.includes(z.id));
    // Pēc signāla rāda tikai jau atrastās.
    return phase === 'go' ? zones.filter((z) => player.result?.found?.includes(z.id)).map((z) => ({ ...z, done: true })) : NONE;
  }
  if (phase !== 'go' || player.result?.done) return NONE;
  if (plan.shoot) return plan.shoot.flatMap((n) => spots(drill, n, targetOf));
  if (drill.rule === 'kilnieks') return sheetById(drill.sheet).aim;
  // „Atrodi un trāpi” neko neiekrāso: meklēšana ir pats uzdevums.
  const item = plan.order?.[drill.rule === 'vieta' ? 0 : player.result?.progress || 0];
  return item === undefined ? NONE : spots(drill, item, targetOf);
}
