// Atņem punktus no „goal” tieši līdz nullei. Šāviens, kas aizietu zem nulles, neskaitās.
export const atpakal = {
  evaluate(out, list, drill) {
    let left = drill.goal;
    for (const s of list) {
      if (out.done) break;
      if (s.score > left) { out.errors += 1; continue; }
      left -= s.score;
      if (!left) { out.done = true; out.time = s.t; }
    }
    out.left = left;
  },
  finished: (drill, r) => r.done,
  firstWins: true,
  key: (r) => (r.done ? [0, r.time] : [1, r.left]),
  status: (r) => ['drill.left', { n: r.left }],
  headline: (r) => (r.done ? { head: 'drill.time', seconds: r.time } : { head: 'drill.notDone', big: String(r.left) }),
  columns: [['drill.colLeft', (r) => r.left], ['drill.colShots', (r) => r.shots.length], ['score.time', (r) => r.time, 'seconds']]
};
