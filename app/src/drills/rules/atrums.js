// Laiks līdz noteiktam trāpījumu skaitam („shots” šeit ir trāpījumi).
import { hit } from '../zones.js';

export const atrums = {
  evaluate(out, list, drill) {
    let hits = 0;
    const end = list.findIndex((s) => hit(s) && ++hits === drill.shots);
    out.shots = end >= 0 ? list.slice(0, end + 1) : list;
    out.done = end >= 0;
    out.score = out.shots.reduce((sum, s) => sum + s.score, 0);
    out.hits = out.shots.filter(hit).length;
    if (out.done) out.time = out.shots[end].t;
  },
  finished: (drill, r) => r.done,
  firstWins: true,
  key: (r) => (r.done ? [0, r.time, -r.score] : [1, -r.hits, -r.score]),
  status: (r, drill) => ['drill.hits', { n: r.hits, of: drill.shots }],
  headline: (r, drill) => (r.done ? { head: 'drill.time', seconds: r.time } : { head: 'drill.notDone', big: `${r.hits}/${drill.shots}` })
};
