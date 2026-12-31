// Kuras drukas lapas der katram vingrinājumam. Vienīgā vieta: to lieto pārbaude pirms sērijas, teksti un drukas ieteikums.
// Vingrinājumam ar savām zonām der tikai tā lapa; ar gredzenu punktiem un vietām — abas gredzenu lapas.
// Brīvajā treniņā punktu nav, tāpēc der jebkura lapa.
import { drill } from '../drills/catalog.js';
import { SHEETS } from './catalog.js';

const RINGS = SHEETS.filter((s) => s.scoring === 'rings').map((s) => s.id);

// Lapu id saraksts, pirmā ir ieteicamā; null — der jebkura.
export function sheetsFor(id) {
  if (id === 'free') return null;
  const d = drill(id);
  if (d?.sheet) return [d.sheet];
  return d && (d.rule === 'atrums' || d.rule === 'jaukts' || d.id === 'timed') ? RINGS.slice().reverse() : RINGS;
}
