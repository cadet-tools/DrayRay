// Jauktā vingrinājuma ekrāna daļas: ko tagad darīt, punkti katrai daļai, rezultāts un vēstures ieraksts.
// Lieto drills/view.js un flow/history.js; aprēķins ir mix.js.
import { num, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { sheetById } from '../targets/catalog.js';
import { sheetNames } from '../targets/sheetWatch.js';
import { marksFor } from './marks.js';
import { isCourse, ownTargets } from './mix.js';
import { reviewView } from './review.js';
import { courseLane, courseMessage, courseRecord, courseResult, courseStatus, stationName } from './traseView.js';

export const partName = (id, shots) => (id === 'custom' ? t('mix.precision', { n: shots }) : t(`ex.${id}`));
const named = (part, i) => `${i + 1}. ${partName(part.exercise, part.drill.shots)}`;
const titled = (run, part, i) => (isCourse(run.drill) ? `${stationName(i)}, ${partName(part.exercise, part.drill.shots)}` : named(part, i));
const seconds = (s) => (s === null || s === undefined ? '—' : `${num(s, 2)} s`);
// Mērķa numurs, kurā ir w-tā lapa: individuāli katra savā logā, nodarbībā visas dalībnieka logā.
const number = (run, p, w) => (run.lesson ? (ownTargets(p.shooters[0])[w] ?? -1) : p.shooters[w].targetIndex) + 1;
const numbers = (run, w) => run.players.map((p) => number(run, p, w)).filter(Boolean).join(', ');

// „1. Precizitāte 5: Mērķis 1, Gredzenu mērķis · 2. Atmiņa: …”
export const mixSheets = (run) => run.drill.parts.map((part, i) => `${titled(run, part, i)}: ${t(run.players.length > 1 ? 'mix.targets' : 'target.n', { n: numbers(run, part.window) })}, ${sheetNames(run.drill.sheets[part.window])}`).join(' · ');

// Kuras vietas iekrāsot katrā logā; pēc kārtas tikai tās daļas, kura notiek. Pirms signāla — viss, kas jāiegaumē.
export function mixMarks(run) {
  for (const p of run.players) {
    const { active = -1, parts } = p.result || {};
    const now = (i) => run.phase !== 'go' || run.drill.order === 'together' || i === Math.max(active, parts ? -1 : 0);
    const all = run.drill.parts.map((part, i) => ({ part, i }));
    const marks = (own, target) => own.filter((x) => now(x.i) && !(parts && parts[x.i].end !== null)).flatMap(({ part, i }) => marksFor(
      { drill: part.drill, plan: run.plan.parts?.[i] || {}, phase: run.phase }, { out: false, result: parts?.[i].result || null }, () => target));
    p.shooters.forEach((s, w) => {
      const own = run.lesson ? all : all.filter((x) => x.part.window === w);
      // Nodarbībā katrai vietai jāpasaka mērķis, jo logā to ir vairāki.
      s.marks = run.lesson ? own.flatMap((x) => { const n = number(run, p, x.part.window); return marks([x], n).map((m) => ({ ...m, target: n })); }) : marks(own, s.targetIndex + 1);
      const memory = own.some((x) => x.part.drill.rule === 'atmina');
      s.tintSheet = memory && !run.lesson;
      // Trasē katrs logs ir stacija: citā stacijā tagad nešauj.
      const turn = isCourse(run.drill) && !run.lesson && run.phase === 'go' && !own.some((x) => now(x.i));
      s.waitSignal = (run.phase === 'wait' && memory) || (turn && 'trase.turn');
      s.root.classList.toggle('mix-now', !run.lesson && run.phase === 'go' && run.drill.order !== 'together' && run.playing.length > 1 && own.some((x) => now(x.i)));
    });
  }
}

// task: funkcija, kas daļas uzdevumu pasaka vārdos.
export function mixMessage(run, task) {
  if (isCourse(run.drill)) return courseMessage(run, task, partName, number);
  const { parts } = run.drill, p = run.players[0], many = run.players.length > 1, r = many ? null : p.result;
  const line = (part, i) => [named(part, i), task(run.plan.parts[i])].filter(Boolean).join(': ');
  // Vairākiem dalībniekiem katram ir sava daļa; kura, redzams viņa rindā.
  if (run.drill.order === 'turns' && many) return [t('phase.fire'), t('mix.order.turns'), parts.map(line).join(' → ')].join(' · ');
  if (run.drill.order === 'turns') {
    const i = Math.max(0, r?.active ?? 0);
    return t('mix.now', { part: line(parts[i], i), n: number(run, p, parts[i].window) });
  }
  const words = parts.map((part, i) => (task(run.plan.parts[i]) && !(r && r.parts[i].end !== null) ? line(part, i) : '')).filter(Boolean);
  return [t('phase.fire'), ...words].join(' · ');
}

// Vairākiem dalībniekiem katram viena rinda: punkti kopā un pa daļām, pēc kārtas arī tā daļa, kas notiek.
function laneRow(run, p) {
  const r = p.result, now = run.phase === 'go' && run.drill.order !== 'together' ? r ? r.active : 0 : -1;
  const text = !r ? '—' : isCourse(run.drill) ? courseLane(r) : [`${r.score} / ${r.max}`, r.parts.map((x) => x.score).join(' + ')].join(' = ');
  return h('li', { class: r?.over ? 'done' : null, 'data-lane': p.n, style: `--sh:${p.shooters[0].color}` }, h('b', {}, p.name),
    h('span', {}, now < 0 ? text : `${text} · ${t('mix.now', { part: named(run.drill.parts[now], now), n: number(run, p, run.drill.parts[now].window) })}`));
}

export function mixBoard(run) {
  if (run.players.length > 1) return run.players.map((p) => laneRow(run, p));
  const p = run.players[0], r = p?.result;
  if (!p) return [];
  const rows = run.drill.parts.map((part, i) => {
    const x = r?.parts?.[i], ended = !!x && x.end !== null;
    return h('li', { class: ended ? 'done' : null, 'data-part': i + 1, style: `--sh:${p.shooters[run.lesson ? 0 : part.window].color}` },
      h('b', {}, named(part, i)), h('span', {}, x && isCourse(run.drill) ? courseStatus(x) : x ? `${x.score} / ${x.max}${ended ? ` · ${t(x.state === 'done' ? 'mix.partDone' : 'mix.partLate')}` : ''}` : '—'));
  });
  return [...rows, h('li', { class: 'total', 'data-part': 'all' }, h('b', {}, t('hist.total')), h('span', {}, !r ? '—' : isCourse(run.drill) ? courseLane(r) : `${r.score} / ${r.max}`))];
}

// Šāvieni ar starplaikiem daļas iekšienē.
function split(row) {
  let last = row.from;
  return row.shots.map((s) => { const time = Math.max(0, s.t - last); last = s.t; return { u: s.u, v: s.v, score: s.score, time, trace: s.trace }; });
}

const errors = (x) => (x.result.errors || 0) + x.stray;
const row = (tag, cells, attrs) => h('tr', attrs || {}, ...cells.map((c, i) => h(i ? 'td' : 'th', i ? {} : { scope: tag }, c)));
const headRow = (cells) => h('thead', {}, h('tr', {}, ...cells.map((c) => h('th', { scope: 'col' }, c))));

// Viena dalībnieka daļas.
function partsTable(run, p) {
  const { drill } = run, r = p.result;
  return h('div', { class: 'hist-scroll' }, h('table', { class: 'result-table drill-table mix-table' },
    headRow(['mix.part', 'hist.target', 'score.points', 'drill.colHits', 'drill.colErrors', 'score.time'].map((k) => t(k))),
    h('tbody', {}, ...drill.parts.map((part, i) => { const x = r.parts[i]; return row('row', [named(part, i), String(number(run, p, part.window)), `${x.score} / ${x.max}`,
      `${x.shots.filter((s) => s.score > 0).length} / ${x.shots.length}`, String(errors(x)), seconds(x.seconds)]); })),
    h('tfoot', {}, row('row', [t('hist.total'), '', `${r.score} / ${r.max}`, `${r.hits} / ${r.shots.length}`, String(r.parts.reduce((n, x) => n + errors(x), 0)), seconds(r.time)]))));
}

const partReviews = (run, p) => h('div', { class: 'drill-reviews' }, ...run.drill.parts.map((part, i) => h('section', { class: 'drill-review', 'data-part': i + 1 },
  ...reviewView({ drill: part.drill, plan: run.plan.parts[i], shots: split(p.result.parts[i]), name: `${named(part, i)}: ${p.result.parts[i].score} / ${p.result.parts[i].max}`, remember: false }))));
const stray = (r) => (r.parts.some((x) => x.stray) ? h('p', { class: 'hint' }, t('mix.stray')) : null);

export function mixResult(run, actions) {
  const { drill, players } = run;
  if (isCourse(drill)) return courseResult(run, actions, { partName, number, reviews: (p) => partReviews(run, p) });
  const title = h('h2', { tabindex: -1 }, `${drill.name.lv}: ${t('mix.total')}`);
  if (players.length === 1) {
    const r = players[0].result;
    return [h('div', { class: 'drill-head' }, title, h('p', { class: 'drill-big' }, `${r.score} / ${r.max}`), partsTable(run, players[0]), stray(r), actions), partReviews(run, players[0])];
  }
  // Nodarbībā: visu dalībnieku punkti pa daļām, zem tabulas katra dalībnieka daļas ar mērķiem. Uzvarētāju nenosauc: tas nav duelis.
  const table = h('div', { class: 'hist-scroll' }, h('table', { class: 'result-table drill-table mix-lanes' },
    headRow([t('drill.colName'), ...drill.parts.map(named), t('hist.total'), t('score.time')]),
    h('tbody', {}, ...players.map((p) => row('row', [p.name, ...p.result.parts.map((x) => `${x.score} / ${x.max}`), `${p.result.score} / ${p.result.max}`, seconds(p.result.time)])))));
  return [h('div', { class: 'drill-head' }, title, table, actions),
    ...players.map((p) => h('details', { class: 'mix-lane', 'data-lane': p.n }, h('summary', {}, `${p.name}: ${p.result.score} / ${p.result.max}`), partsTable(run, p), stray(p.result), partReviews(run, p)))];
}

// Vēsturei: sastāvs un griesti, lai rezultātu var parādīt arī tad, ja scenārijs vēlāk mainīts vai izdzēsts.
export function mixRecord(run, p) {
  return { name: run.drill.name.lv, order: run.drill.order,
    ...(isCourse(run.drill) ? { course: courseRecord(p.result, run.drill) } : {}),
    parts: run.drill.parts.map((part, i) => ({ ex: part.exercise, target: number(run, p, part.window), max: p.result.parts[i].max, ...(part.drill.shots ? { shots: part.drill.shots } : {}) })) };
}

// Vēstures skatam: katra daļa ar saviem šāvieniem un lapu.
export const recordParts = (r) => r.mix.parts.map((p, i) => ({ ...p, name: `${i + 1}. ${partName(p.ex, p.shots)}`, list: r.shots.filter((s) => s.part === i + 1) }));
export const sheetFor = (drill) => (drill?.sheet ? sheetById(drill.sheet) : null);
