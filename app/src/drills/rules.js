// Vingrinājumu un dueļu noteikumi: tikai aprēķins no šāvieniem, bez ekrāna un kameras.
// Šāviens: { t, u, v, score, target }. t — sekundes kopš signāla; target — mērķa numurs (no 1).
import { ZONES } from './schema.js';

export const hit = (s) => s.score > 0;

export function zoneOf(s, aspect) {
  const dx = s.u - 0.5, dy = s.v - aspect / 2;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'bottom' : 'top');
}

const shuffle = (list, random) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Kārtas uzdevums: secība vai šaujamie mērķi. targets — mērķu skaits šajā palaidienā.
export function plan(drill, targets, random = Math.random) {
  const numbers = Array.from({ length: targets }, (_, i) => i + 1);
  if (drill.rule === 'seciba') {
    if (Array.isArray(drill.sequence)) return { order: drill.sequence };
    return { order: shuffle(drill.targets.kind === 'zonas' ? ZONES : numbers, random) };
  }
  if (drill.rule === 'izvele') {
    // Vismaz viens šaujams un vismaz viens nešaujams, ja mērķu ir vairāk par vienu.
    const count = targets < 2 ? 1 : 1 + Math.floor(random() * (targets - 1));
    return { shoot: shuffle(numbers, random).slice(0, count).sort() };
  }
  return {};
}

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

export function groupSize(shots, widthCm) {
  let max = 0;
  for (let i = 0; i < shots.length; i++) for (let j = i + 1; j < shots.length; j++) max = Math.max(max, Math.hypot(shots[i].u - shots[j].u, shots[i].v - shots[j].v));
  return max * widthCm * 10;
}

// Viena dalībnieka rezultāts. ctx: { order, shoot, aspect, widthCm }.
export function result(drill, shots, ctx = {}) {
  let list = counted(drill, shots);
  const out = { shots: list, score: 0, hits: 0, errors: 0, progress: 0, time: null, done: false };
  if (drill.rule === 'atrums') {
    let hits = 0;
    const end = list.findIndex((s) => hit(s) && ++hits === drill.shots);
    if (end >= 0) list = list.slice(0, end + 1);
    out.shots = list;
    out.done = end >= 0;
  }
  out.score = list.reduce((sum, s) => sum + s.score, 0);
  out.hits = list.filter(hit).length;
  const last = list.length ? list[list.length - 1].t : null;
  if (drill.rule === 'seciba') {
    const zones = drill.targets.kind === 'zonas';
    for (const s of list) {
      if (out.done) break;
      if (!hit(s)) continue;
      if ((zones ? zoneOf(s, ctx.aspect) : s.target) !== ctx.order[out.progress]) { out.errors += 1; continue; }
      out.progress += 1;
      if (out.progress === ctx.order.length) { out.done = true; out.time = s.t; }
    }
  } else if (drill.rule === 'izvele') {
    const open = new Set(ctx.shoot);
    for (const s of list) {
      if (!hit(s)) continue;
      if (!ctx.shoot.includes(s.target)) out.errors += 1;
      else if (open.delete(s.target)) { out.progress += 1; if (!open.size && !out.done) { out.done = true; out.time = s.t; } }
    }
  } else if (drill.rule === 'atrums') {
    if (out.done) out.time = last;
  } else {
    out.done = drill.shots !== null && list.length >= drill.shots;
    out.time = last;
  }
  if (drill.rule === 'jaukts') out.rate = out.time ? out.score / out.time : 0;
  if (drill.rule === 'grupesana') out.mm = list.length > 1 ? groupSize(list, ctx.widthCm) : null;
  if (drill.pass) out.passed = out.score >= drill.pass.minScore;
  return out;
}

// Vai dalībniekam kārtā vairs nav ko šaut.
export function finished(drill, r) {
  if (drill.rule === 'seciba' || drill.rule === 'izvele' || drill.rule === 'atrums') return r.done;
  return drill.shots !== null && r.shots.length >= drill.shots;
}

// Kārtu beidz pirmais, kas izpildījis uzdevumu (pārējiem vairs nav par ko cīnīties).
export const firstWins = (drill) => !!drill.duel && !drill.rounds && (drill.rule === 'atrums' || drill.rule === 'seciba');

// Salīdzināšanas atslēga: mazāks ir labāks. Vienādas atslēgas nozīmē neizšķirtu.
const LAST = Number.MAX_SAFE_INTEGER;
function key(drill, r) {
  const time = r.time ?? LAST;
  if (drill.rule === 'atrums') return r.done ? [0, time, -r.score] : [1, -r.hits, -r.score];
  if (drill.rule === 'jaukts') return [-r.rate, -r.score];
  if (drill.rule === 'seciba') return r.done ? [0, time, r.errors] : [1, -r.progress, r.errors];
  if (drill.rule === 'izvele') return [r.errors, -r.progress, time];
  if (drill.rule === 'grupesana') return [r.mm ?? LAST];
  return [-r.score, time];
}
const compare = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] ?? 0) - (b[i] ?? 0); if (Math.abs(d) > 1e-9) return d; } return 0; };

// Uzvarētāja indekss vai null (neizšķirts). Bez neviena šāviena uzvarēt nevar.
export function winner(drill, results) {
  const order = results.map((r, i) => ({ i, r, k: key(drill, r) })).filter((x) => x.r.shots.length).sort((a, b) => compare(a.k, b.k));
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
