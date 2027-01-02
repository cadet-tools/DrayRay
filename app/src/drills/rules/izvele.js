// Šaut / nešaut: trāpīt tikai nosauktajos mērķos.
import { hit, shuffle } from '../zones.js';
import { doneHeadline, progressStatus, taskColumns } from './seciba.js';

export const izvele = {
  plan(drill, targets, random) {
    // Vismaz viens šaujams un vismaz viens nešaujams, ja mērķu ir vairāk par vienu.
    const count = targets < 2 ? 1 : 1 + Math.floor(random() * (targets - 1));
    return { shoot: shuffle(Array.from({ length: targets }, (_, i) => i + 1), random).slice(0, count).sort() };
  },
  evaluate(out, list, drill, ctx) {
    const open = new Set(ctx.shoot);
    for (const s of list) {
      if (!hit(s)) continue;
      if (!ctx.shoot.includes(s.target)) out.errors += 1;
      else if (open.delete(s.target)) { out.progress += 1; if (!open.size && !out.done) { out.done = true; out.time = s.t; } }
    }
  },
  finished: (drill, r) => r.done,
  key: (r) => [r.errors, -r.progress, r.time ?? Number.MAX_SAFE_INTEGER],
  status: progressStatus,
  headline: (r) => doneHeadline(r, r.done && !r.errors ? 'drill.done' : r.done ? 'drill.doneErrors' : 'drill.notDone'),
  columns: taskColumns
};
