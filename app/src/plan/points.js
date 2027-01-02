// Uzdevuma vērtējums (09-02): rezultāts katrā vingrinājumā, vieta un punkti par vietu. Tikai aprēķins, bez ekrāna.
// Katrā vingrinājumā 1. vieta dod tik punktu, cik ir dalībnieku, pēdējā 1. Vietu nosaka tas pats, ko mēra vingrinājums:
// punkti, laiks vai uzvara duelī. Kopā vienādiem izšķir desmitnieki, tad kopējais laiks.
import { ruleOf } from '../drills/rules.js';
import { isCourse } from '../drills/mix.js';

const LAST = Number.MAX_SAFE_INTEGER;
const safe = (list) => list.map((x) => (Number.isFinite(x) ? x : LAST));
export const compare = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] ?? 0) - (b[i] ?? 0); if (Math.abs(d) > 1e-9) return d; } return 0; };

const ten = (list) => list.reduce((n, s) => n + s.score, 0);

// Viena dalībnieka iznākums ierakstam: key — mazāks ir labāks; show: { points | seconds | text }.
export function outcome(summary, player) {
  const { drill, players, winner, standings, rounds } = summary, i = players.indexOf(player), r = player.result;
  let key, show;
  if (drill.rounds) {
    const row = standings[i];
    key = drill.duel ? [row.mean] : [-row.hits, row.mean];
    show = { seconds: row.mean };
  } else if (drill.knockout) {
    // Jo vēlāk izkrita, jo augstāka vieta.
    const at = rounds.findIndex((x) => x.loser === i);
    key = [at < 0 ? -rounds.length : -at];
    show = { points: ten(player.all) };
  } else if (drill.parts && isCourse(drill)) {
    key = r.over ? [0, r.final] : [1, -r.score];
    show = { seconds: r.final };
  } else {
    key = player.all.length ? ruleOf(drill).key(r) : [LAST];
    const line = ruleOf(drill).headline(r, drill);
    show = 'seconds' in line ? { seconds: line.seconds } : drill.parts || line.big === undefined || drill.pass ? { points: r.score } : { text: typeof line.big === 'object' ? String(Math.round(line.big.num * 100) / 100) : String(line.big) };
  }
  // Duelī vispirms uzvara: pāri šauj atsevišķi, tāpēc uzvarētāji ir augstāk par zaudētājiem.
  if (drill.duel) key = [winner === i ? 0 : winner === null ? 1 : 2, ...key];
  if (show.seconds === null) show = { text: '–' };
  return { key: safe(key), show };
}

// Parasta sērija: punkti, tad laiks.
const plain = (x) => ({ key: [-x.scores.reduce((a, b) => a + b, 0), x.time || 0], show: { points: x.scores.reduce((a, b) => a + b, 0) } });

// list: sēriju ieraksti { who, name, position, step, scores, time, out? }; steps: uzdevuma soļu atslēgas; people: dalībnieku skaits.
// Ja vingrinājums šauts vēlreiz, ieskaita pēdējo.
export function planStandings(list, steps, people = 0) {
  const rows = new Map();
  for (const x of list) {
    if (!steps.includes(x.step)) continue;
    const row = rows.get(x.who) || { who: x.who, name: x.name, position: x.position, by: new Map() };
    row.position = x.position;
    row.by.set(x.step, { ...(x.out || plain(x)), time: x.time || 0, tens: x.scores.filter((n) => n === 10).length });
    rows.set(x.who, row);
  }
  const all = [...rows.values()], n = Math.max(people, all.length);
  for (const k of steps) {
    const order = all.filter((r) => r.by.has(k)).sort((a, b) => compare(a.by.get(k).key, b.by.get(k).key));
    order.forEach((r, i) => {
      const cell = r.by.get(k), prev = order[i - 1]?.by.get(k);
      cell.place = prev && compare(prev.key, cell.key) === 0 ? prev.place : i + 1;
      cell.points = n + 1 - cell.place;
    });
  }
  const sum = (r, get) => [...r.by.values()].reduce((a, c) => a + get(c), 0);
  for (const r of all) Object.assign(r, { total: sum(r, (c) => c.points), tens: sum(r, (c) => c.tens), time: sum(r, (c) => c.time), cells: steps.map((k) => r.by.get(k) || null) });
  const rank = (r) => [-r.total, -r.tens, r.time];
  // Kas izpildījis mazāk vingrinājumu, tam laiks nav priekšrocība: vienādiem vispirms skatās, cik izpildīts.
  const key = (r) => [rank(r)[0], rank(r)[1], -r.by.size, rank(r)[2]];
  all.sort((a, b) => compare(key(a), key(b)) || a.name.localeCompare(b.name, 'lv'));
  all.forEach((r, i) => { const prev = all[i - 1]; r.place = prev && compare(key(prev), key(r)) === 0 ? prev.place : i + 1; });
  return { rows: all, open: all.length < n || all.some((r) => r.by.size < steps.length) };
}
