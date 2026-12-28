// Ķīlnieks: punkti pēc zonām, bet vispirms skaita trāpījumus aizliegtajā figūrā.
export const kilnieks = {
  evaluate(out, list, drill) {
    out.errors = list.filter((s) => s.noShoot).length;
    out.done = drill.shots !== null && list.length >= drill.shots;
    out.time = out.lastTime;
  },
  key: (r) => [r.errors, -r.score, r.time ?? Number.MAX_SAFE_INTEGER],
  status: (r) => ['drill.hostageStatus', { n: r.score, e: r.errors }],
  headline: (r) => (r.errors ? { head: 'drill.hostageHit', params: { n: r.errors } } : { head: 'drill.points', params: { n: r.score, of: r.shots.length } }),
  columns: [['score.points', (r) => r.score], ['drill.colHostage', (r) => r.errors], ['score.time', (r) => r.time, 'seconds']]
};
