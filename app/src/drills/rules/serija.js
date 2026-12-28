// Bez kļūdas: skaita šāvienus pēc kārtas līdz pirmajam, kas ir zem „minRing”.
export const serija = {
  evaluate(out, list, drill) {
    const end = list.findIndex((s) => s.score < drill.minRing);
    out.done = end >= 0;
    out.progress = out.done ? end : list.length;
    out.time = out.lastTime;
  },
  finished: (drill, r) => r.done,
  key: (r) => [-r.progress, r.time ?? Number.MAX_SAFE_INTEGER],
  status: (r) => ['drill.streak', { n: r.progress }],
  headline: (r) => ({ head: 'drill.streakHead', big: String(r.progress) })
};
