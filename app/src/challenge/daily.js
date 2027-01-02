// Dienas izaicinājums (posms 08): uzdevumu nosaka datums, dienā ieskaita vienu mēģinājumu. Tikai aprēķins, bez ekrāna.
// Mēģinājums ir parasta saglabāta sērija ar atzīmi `task: 'day:2026-12-31'`, tāpēc otras rezultātu glabātuves nav.
import { measureOf, valueOf } from '../flow/progress.js';

// Gatavs saraksts. Katram ir viens salīdzināms skaitlis un pietiek ar parasto mērķa lapu.
// Garums nav 7, lai tas pats uzdevums neiekrīt vienmēr vienā nedēļas dienā.
export const CHALLENGES = ['p5', 'grouping', 'timed', 'p10', 'speed', 'signal'];

const TAG = 'day:';
const two = (n) => String(n).padStart(2, '0');
// Diena ir ierīces vietējā diena, ne UTC.
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
export const tagOf = (d = new Date()) => TAG + dayKey(d);
export const isDaily = (r) => typeof r.task === 'string' && r.task.startsWith(TAG);

export function challengeFor(d = new Date()) {
  const n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return CHALLENGES[((n % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length];
}

// Ieskaitītie mēģinājumi, vecākie pirmie; katrai dienai tikai pirmais.
export function attempts(list) {
  const days = new Map();
  for (const r of list) if (isDaily(r) && !days.has(r.task)) days.set(r.task, { day: r.task.slice(TAG.length), r, value: valueOf(r) });
  return [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
}

// Vai a ir labāks par b: punktos vairāk, izkliedē un laikā mazāk.
export const better = (measure, a, b) => (measure === 'points' ? a > b : a < b);

// Dienas stāvoklis: uzdevums, šodienas mēģinājums un paša agrākie mēģinājumi tajā pašā uzdevumā.
export function dayState(list, now = new Date()) {
  const all = attempts(list);
  const key = dayKey(now);
  const today = all.find((x) => x.day === key) || null;
  const ex = today?.r.exercise || challengeFor(now);
  const earlier = all.filter((x) => x.day < key && x.r.exercise === ex);
  const measured = earlier.filter((x) => x.value !== null);
  const measure = measureOf(ex);
  return { ex, measure, today, earlier, count: all.length,
    last: measured[measured.length - 1] || null,
    best: measured.reduce((b, x) => (!b || better(measure, x.value, b.value) ? x : b), null) };
}
