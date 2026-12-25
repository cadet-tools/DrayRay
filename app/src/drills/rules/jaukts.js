// Punkti sekundē, pie vienādiem vairāk punktu.
export const jaukts = {
  evaluate(out, list, drill) {
    out.done = drill.shots !== null && list.length >= drill.shots;
    out.time = out.lastTime;
    out.rate = out.time ? out.score / out.time : 0;
  },
  key: (r) => [-r.rate, -r.score],
  headline: (r) => ({ head: 'drill.rate', big: { num: r.rate, digits: 2 } }),
  columns: [['score.points', (r) => r.score], ['drill.colHits', (r) => r.hits], ['score.time', (r) => r.time, 'seconds'], ['drill.colRate', (r) => ({ num: r.rate, digits: 2 })]]
};
