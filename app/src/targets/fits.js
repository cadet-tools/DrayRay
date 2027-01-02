// Kuras drukas lapas der katram vingrinājumam. Vienīgā vieta: to lieto pārbaude pirms sērijas, teksti un drukas ieteikums.
// Vingrinājumam ar savām zonām der tikai tā lapa; ar gredzenu punktiem un vietām — abas gredzenu lapas.
// Brīvajā treniņā punktu nav, tāpēc der jebkura lapa.
import { drill } from '../drills/catalog.js';
import { SHEETS } from './catalog.js';

// shooter.wrongSheet vērtība lapas id vietā, ja kamera redz divas lapas ar vienu numuru, un teksts pogām.
export const SAME = 'same-number';
export const sheetNeed = (wrong) => (wrong === SAME ? 'sheet.sameNeed' : 'sheet.need');

const RINGS = SHEETS.filter((s) => s.scoring === 'rings').map((s) => s.id);

// Lapu id saraksts, pirmā ir ieteicamā; null — der jebkura.
export function sheetsFor(id) {
  if (id === 'free') return null;
  const d = drill(id);
  if (d?.sheet) return [d.sheet];
  return d && (d.rule === 'atrums' || d.rule === 'jaukts' || d.id === 'timed') ? RINGS.slice().reverse() : RINGS;
}

// Uzdevumā (plan/run.js) katrs logs ir savā vingrinājumā, tāpēc tam ir savas lapas: setup.sheetsFor(logs) -> { sheets, ownSheets }.
export const sheetSetup = (setup, shooter) => setup.sheetsFor?.(shooter) || setup;

// Derīgās lapas šim logam: jauktajā vingrinājumā katram logam savas (setup.windowSheets), citur visiem vienas.
export const wantedFor = (setup, shooter) => setup.windowSheets?.[shooter.index - 1] || sheetSetup(setup, shooter).sheets;

// Nodarbībā jauktā vingrinājuma lapas ir vienā logā (setup.ownSheets): zemākajam dalībnieka mērķa numuram pirmā lapa utt.
export function wantedAt(setup, shooter, index) {
  const { ownSheets, sheets } = sheetSetup(setup, shooter);
  if (!ownSheets) return wantedFor(setup, shooter);
  const own = [shooter.targetIndex, ...shooter.extras.map((x) => x.index)].sort((a, b) => a - b);
  return ownSheets[own.indexOf(index)] || sheets;
}
