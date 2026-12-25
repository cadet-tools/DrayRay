// Nosauktā vieta: kārtā viens šāviens, vai nu pareizajā vietā, vai kļūda.
import { CENTER, ZONES, hit, inZone, shuffle } from '../zones.js';

export const vieta = {
  plan: (drill, targets, random) => ({ order: [shuffle([...ZONES, CENTER], random)[0]] }),
  evaluate(out, list, drill, ctx) {
    if (!list.length) return;
    out.done = hit(list[0]) && inZone(list[0], ctx.order[0], ctx.aspect);
    if (out.done) { out.progress = 1; out.time = list[0].t; } else out.errors = 1;
  },
  roundTime: (r) => r.time,
  key: (r) => [r.time ?? Number.MAX_SAFE_INTEGER]
};
