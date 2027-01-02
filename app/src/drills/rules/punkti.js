// Vairāk punktu, pie vienādiem īsāks laiks. Ar „pass” — ieskaite.
export const punkti = {
  evaluate(out, list, drill) {
    out.done = drill.shots !== null && list.length >= drill.shots;
    out.time = out.lastTime;
    if (drill.pass) out.passed = out.score >= drill.pass.minScore;
  },
  key: (r) => [-r.score, r.time ?? Number.MAX_SAFE_INTEGER],
  headline: (r, drill) => (drill.pass
    ? { head: r.passed ? 'drill.passed' : 'drill.failed', params: { n: drill.pass.minScore }, big: String(r.score) }
    : { head: 'drill.points', params: { n: r.score, of: r.shots.length } })
};
