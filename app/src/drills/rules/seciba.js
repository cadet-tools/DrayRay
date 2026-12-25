// Trāpīt mērķos vai mērķa zonās dotajā secībā.
import { ZONES, hit, inZone, shuffle } from '../zones.js';

export const progressStatus = (r, drill, plan) => ['drill.progress', { n: r.progress, of: (plan.order || plan.shoot).length, e: r.errors }];
export const doneHeadline = (r, head = r.done ? 'drill.done' : 'drill.notDone') => ({ head, ...(r.done ? { seconds: r.time } : {}) });
export const taskColumns = [['drill.colDone', (r) => r.progress], ['drill.colErrors', (r) => r.errors], ['score.time', (r) => r.time, 'seconds']];

export const seciba = {
  plan(drill, targets, random) {
    if (Array.isArray(drill.sequence)) return { order: drill.sequence };
    return { order: shuffle(drill.targets.kind === 'zonas' ? ZONES : Array.from({ length: targets }, (_, i) => i + 1), random) };
  },
  evaluate(out, list, drill, ctx) {
    const zones = drill.targets.kind === 'zonas';
    for (const s of list) {
      if (out.done) break;
      if (!hit(s)) continue;
      const want = ctx.order[out.progress];
      if (!(zones ? inZone(s, want, ctx.aspect) : s.target === want)) { out.errors += 1; continue; }
      out.progress += 1;
      if (out.progress === ctx.order.length) { out.done = true; out.time = s.t; }
    }
  },
  finished: (drill, r) => r.done,
  firstWins: true,
  key: (r) => (r.done ? [0, r.time, r.errors] : [1, -r.progress, r.errors]),
  status: progressStatus,
  headline: (r) => doneHeadline(r),
  columns: taskColumns
};
