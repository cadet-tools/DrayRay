// Progresa līkne un nedēļu skaits (posms 04, makets 13). Tikai aprēķins no saglabātajām sērijām, bez ekrāna.
import { TARGET_CONFIG } from '../config.js';
import { drill } from '../drills/catalog.js';
import { hit } from '../drills/zones.js';
import { groupStats } from '../scoring.js';

// Ko vingrinājumā mēra: punktus, izkliedi milimetros vai laiku sekundēs. Pārējos vingrinājumos iznākums atkarīgs
// no kļūdām un secības, ko sērijas ieraksts neglabā, tāpēc tiem līkni nezīmē (null).
export function measureOf(id) {
  const d = drill(id);
  if (!d) return id === 'free' ? null : 'points';
  if (d.duel) return null;
  return { punkti: 'points', grupesana: 'mm', atrums: 'seconds' }[d.rule] || null;
}

// Sērijas vērtība vai null, ja sērija nav pabeigta un salīdzināt nevar.
export function valueOf(r) {
  if (r.mix?.course) return r.mix.course.final; // trase: laiks kopā ar sodu
  const d = drill(r.exercise);
  switch (measureOf(r.exercise)) {
    case 'points': return r.total;
    case 'mm': return r.shots.length >= d.shots ? groupStats(r.shots, TARGET_CONFIG.calibrationWidthCm).mm : null;
    case 'seconds': {
      const hits = r.shots.filter(hit);
      if (hits.length < d.shots * (d.rounds || 1)) return null;
      // Kārtās laiks ir no katra signāla, citur starp šāvieniem.
      return d.rounds ? hits.reduce((s, x) => s + x.time, 0) / hits.length : r.shots.reduce((s, x) => s + x.time, 0);
    }
    default: return null;
  }
}

// Punktus salīdzina tikai starp vienāda garuma sērijām.
// Jauktos salīdzina tikai ar tā paša sastāva mēģinājumiem.
export const mixKey = (r) => `mix|${r.scenarioId || r.mix.name}|${r.scenarioRev || 0}`;
const keyOf = (r) => (r.mix ? mixKey(r) : measureOf(r.exercise) === 'points' ? `${r.exercise}|${r.shots.length}` : r.exercise);

// own: paša sērijas, vecākās pirmās. chosen: filtrā izvēlēta vingrinājuma sērija; bez tās ņem pēdējo vingrinājumu,
// kuram jau ir vismaz divas sērijas. Atdod { measure, series: [{ r, value }], best } vai null.
export function curveOf(own, chosen = null) {
  const by = new Map();
  for (const r of own) {
    const value = valueOf(r);
    if (value === null) continue;
    const key = keyOf(r);
    // Map secība: pēdējais trenētais vingrinājums beigās.
    const series = by.get(key) || [];
    by.delete(key);
    by.set(key, [...series, { r, value }]);
  }
  const series = chosen ? by.get(keyOf(chosen)) : [...by.values()].reverse().find((s) => s.length > 1) || [...by.values()].pop();
  if (!series) return null;
  const measure = series[0].r.mix?.course ? 'seconds' : measureOf(series[0].r.exercise);
  const better = measure === 'points' ? (a, b) => a > b : (a, b) => a < b;
  return { measure, series, best: series.reduce((b, x, i) => (better(x.value, series[b].value) ? i : b), 0) };
}

const mondayOf = (time) => { const d = new Date(time); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)); };

export function weekStats(list, now = Date.now()) {
  const monday = mondayOf(now);
  const week = list.filter((r) => r.time >= monday.getTime());
  const active = new Set(list.map((r) => mondayOf(r.time).getTime()));
  // Šī nedēļa vēl nav galā: ja tajā nav trenēts, skaita līdz iepriekšējai.
  const at = new Date(monday);
  if (!active.has(at.getTime())) at.setDate(at.getDate() - 7);
  let weeks = 0;
  for (; active.has(at.getTime()); at.setDate(at.getDate() - 7)) weeks++;
  return { series: week.length, shots: week.reduce((s, r) => s + r.shots.length, 0), weeks };
}
