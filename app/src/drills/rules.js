// Vingrinājumu un dueļu kopīgā daļa: tikai aprēķins no šāvieniem, bez ekrāna un kameras. Katra noteikuma
// atšķirības ir savā failā mapē rules/.
// Šāviens: { t, u, v, score, target }. t — sekundes kopš signāla; target — mērķa numurs (no 1).
import { RULES, LAST } from './rules/index.js';
import { hit } from './zones.js';

export { hit, zoneOf } from './zones.js';
export { groupSize } from './rules/grupesana.js';

export const ruleOf = (drill) => RULES[drill.rule];

// Kārtas uzdevums: secība vai šaujamie mērķi. targets — mērķu skaits šajā palaidienā.
export const plan = (drill, targets, random = Math.random) => ruleOf(drill).plan(drill, targets, random);

// Šāvieni, ko noteikumi ņem vērā: laika limitā, šāviena limitā un ne vairāk par atļauto skaitu.
export function counted(drill, shots) {
  let list = shots.filter((s) => s.t >= 0 && (drill.timeLimit === null || s.t <= drill.timeLimit));
  if (drill.shotTime !== null) {
    let last = 0;
    list = list.map((s) => { const late = s.t - last > drill.shotTime; last = s.t; return late ? { ...s, score: 0, late: true } : s; });
  }
  // Ātrumā skaita trāpījumus, pārējos noteikumos šāvienus.
  if (drill.shots !== null && drill.rule !== 'atrums') list = list.slice(0, drill.shots);
  return list;
}

// Viena dalībnieka rezultāts. ctx: { order, shoot, aspect, widthCm }.
export function result(drill, shots, ctx = {}) {
  const list = counted(drill, shots);
  const out = { shots: list, score: list.reduce((sum, s) => sum + s.score, 0), hits: list.filter(hit).length, errors: 0, progress: 0, time: null, done: false, lastTime: list.length ? list[list.length - 1].t : null };
  ruleOf(drill).evaluate(out, list, drill, ctx);
  return out;
}

// Vai dalībniekam kārtā vairs nav ko šaut.
export const finished = (drill, r) => ruleOf(drill).finished(drill, r);

// Kārtu beidz pirmais, kas izpildījis uzdevumu (pārējiem vairs nav par ko cīnīties).
export const firstWins = (drill) => !!drill.duel && !drill.rounds && ruleOf(drill).firstWins;

const compare = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] ?? 0) - (b[i] ?? 0); if (Math.abs(d) > 1e-9) return d; } return 0; };

// Uzvarētāja indekss vai null (neizšķirts). Bez neviena šāviena uzvarēt nevar.
export function winner(drill, results) {
  const order = results.map((r, i) => ({ i, r, k: ruleOf(drill).key(r) })).filter((x) => x.r.shots.length).sort((a, b) => compare(a.k, b.k));
  if (!order.length || (order[1] && compare(order[0].k, order[1].k) === 0)) return null;
  return order[0].i;
}

// ---------- Kārtas (signāls, reakcija) ----------
// rounds: [[dalībnieka pirmā trāpījuma laiks vai null, …], …]
export function reactionStandings(rounds, players) {
  const rows = Array.from({ length: players }, (_, i) => {
    const times = rounds.map((r) => r[i]).filter((x) => x !== null);
    return { i, won: 0, mean: times.length ? times.reduce((s, x) => s + x, 0) / times.length : null, hits: times.length };
  });
  for (const round of rounds) {
    const best = Math.min(...round.map((x) => x ?? LAST));
    const who = round.map((x, i) => (x === best ? i : -1)).filter((i) => i >= 0);
    if (best !== LAST && who.length === 1) rows[who[0]].won += 1;
  }
  return rows;
}
export function reactionWinner(rows) {
  const order = rows.filter((r) => r.hits).sort((a, b) => b.won - a.won || a.mean - b.mean);
  if (!order.length || (order[1] && order[1].won === order[0].won && Math.abs(order[1].mean - order[0].mean) < 1e-9)) return null;
  return order[0].i;
}

// ---------- Izslēgšana ----------
// alive: dalībnieku indeksi; shots: indekss → šāviens vai undefined. Atgriež izkritušo vai null (papildu kārta).
export function knockoutLoser(alive, shots) {
  const k = (i) => (shots[i] ? [0, -shots[i].score, shots[i].t] : [1]);
  const order = alive.slice().sort((a, b) => compare(k(b), k(a)));
  return compare(k(order[0]), k(order[1])) === 0 ? null : order[0];
}
