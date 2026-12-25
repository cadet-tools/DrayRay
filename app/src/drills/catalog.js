// Visi vingrinājumi kā dati (produkts, 3. sadaļa). Katra grupa ir savā failā mapē catalog/.
// Noteikumi ir rules/, norisi vada run.js. Trase (vairākas vietas) ir 06. posms.
import { precision } from './catalog/precision.js';
import { speed } from './catalog/speed.js';
import { tactical } from './catalog/tactical.js';
import { games } from './catalog/games.js';
import { duels } from './catalog/duels.js';

// Divi vingrinājumi ar vienu id sabojātu vēsturi un tekstus, tāpēc to noraida uzreiz.
export function register(list) {
  const seen = new Set();
  for (const d of list) {
    if (seen.has(d.id)) throw new Error(`Duplicate exercise id "${d.id}"`);
    seen.add(d.id);
  }
  return list;
}

export const DRILLS = register([...precision, ...speed, ...tactical, ...games, ...duels]);

export const drill = (id) => DRILLS.find((d) => d.id === id) || null;
