// Atrodi un trāpi: visas lapas figūras ar nosaukto toni un figūras veidu vai ciparu, katru vienreiz.
import { sheetById } from '../../targets/catalog.js';
import { hit, shuffle } from '../zones.js';
import { doneHeadline, progressStatus, taskColumns } from './seciba.js';

const fits = (s, find) => s.color === find.color && (find.kind ? s.kind === find.kind : s.number === find.number);

export const figuras = {
  plan(drill, targets, random) {
    const zones = sheetById(drill.sheet).zones;
    const pick = (list) => shuffle(list, random)[0];
    const color = pick(['dark', 'light']);
    const find = random() < 0.5 ? { color, kind: pick(['circle', 'square', 'hexagon']) } : { color, number: pick([1, 2, 3]) };
    return { find, total: zones.filter((z) => fits(z, find)).length };
  },
  evaluate(out, list, drill, ctx) {
    const done = new Set();
    for (const s of list) {
      if (out.done) break;
      if (!hit(s)) continue;
      if (!fits(s, ctx.find)) { out.errors += 1; continue; }
      done.add(s.zone);
      out.progress = done.size;
      if (done.size === ctx.total) { out.done = true; out.time = s.t; }
    }
  },
  finished: (drill, r) => r.done,
  firstWins: true,
  key: (r) => (r.done ? [0, r.errors, r.time] : [1, -r.progress, r.errors]),
  status: progressStatus,
  headline: (r) => doneHeadline(r, r.done && !r.errors ? 'drill.done' : r.done ? 'drill.doneErrors' : 'drill.notDone'),
  columns: taskColumns
};
