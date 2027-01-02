// Trases ekrāna daļas: kura stacija tagad, laiks katrā stacijā, rezultāts un vēstures ieraksts. Aprēķins ir trase.js.
import { num, t } from '../i18n.js';
import { h } from '../shell/dom.js';

export const secondsText = (s) => (s === null || s === undefined ? '—' : `${num(s, 2)} s`);
export const stationName = (i) => t('trase.station', { n: i + 1 });
const errorsText = (n) => t('trase.errorsN', { n });

export function courseMessage(run, task, partName, number) {
  const { parts } = run.drill;
  const line = (i) => [partName(parts[i].exercise, parts[i].drill.shots), task(run.plan.parts[i])].filter(Boolean).join(': ');
  if (run.players.length > 1) return [t('phase.fire'), parts.map((_, i) => `${stationName(i)}: ${line(i)}`).join(' → ')].join(' · ');
  const p = run.players[0], r = p.result, i = Math.max(0, r?.active ?? 0);
  // Līdz pirmajam šāvienam stacijā notiek pāreja.
  return t(r?.parts[i].shots.length ? 'trase.now' : i ? 'trase.go' : 'trase.first', { n: i + 1, task: line(i), target: number(run, p, parts[i].window) });
}

// Stacijas rinda norisē: „12,40 s · 1 kļūda”.
export const courseStatus = (x) => (x.state === 'wait' ? '—' : [x.end === null ? t('trase.going') : secondsText(x.total), x.state === 'late' ? t('mix.partLate') : '', x.errors ? errorsText(x.errors) : ''].filter(Boolean).join(' · '));
export const courseLane = (r) => (r.over ? t('trase.sum', { time: secondsText(r.time), penalty: secondsText(r.penalty), total: secondsText(r.final) }) : r.errors ? errorsText(r.errors) : '—');

const row = (tag, cells) => h('tr', {}, ...cells.map((c, i) => h(i ? 'td' : 'th', i ? {} : { scope: tag }, c)));
const head = (keys) => h('thead', {}, h('tr', {}, ...keys.map((k) => h('th', { scope: 'col' }, t(k)))));
const sum = (list, key) => list.reduce((n, x) => n + (x[key] || 0), 0);

function stationTable(run, p, { partName, number }) {
  const r = p.result, { penalty, parts } = run.drill;
  return h('div', { class: 'hist-scroll' }, h('table', { class: 'result-table drill-table mix-table trase-table' },
    head(['trase.col', 'hist.target', 'trase.move', 'trase.shoot', 'score.points', 'drill.colErrors', 'trase.penalty']),
    h('tbody', {}, ...parts.map((part, i) => { const x = r.parts[i]; return row('row', [`${i + 1}. ${partName(part.exercise, part.drill.shots)}`, String(number(run, p, part.window)),
      secondsText(x.move ?? x.total), secondsText(x.shoot), `${x.score} / ${x.max}`, String(x.errors), `+${num(x.errors * penalty, 0)} s`]); })),
    h('tfoot', {}, row('row', [t('hist.total'), '', secondsText(r.parts.reduce((n, x) => n + (x.move ?? x.total ?? 0), 0)), secondsText(sum(r.parts, 'shoot')), `${r.score} / ${r.max}`, String(r.errors), `+${num(r.penalty, 0)} s`]))));
}

// Ātrākais ar sodu ir pirmais; vienāds laiks, vienāda vieta.
export const standings = (players) => {
  const list = players.slice().sort((a, b) => (a.result.final ?? Infinity) - (b.result.final ?? Infinity));
  return list.map((p) => ({ p, place: list.findIndex((x) => x.result.final === p.result.final) + 1 }));
};

// tools: { partName, number, reviews(p) } no mixView.js.
export function courseResult(run, actions, tools) {
  const { drill, players } = run;
  const title = h('h2', { tabindex: -1 }, `${drill.name.lv}: ${t('trase.final')}`);
  const note = h('p', { class: 'hint' }, t('trase.errorsHint', { s: drill.penalty }));
  const sums = (r) => h('p', { class: 'trase-sum' }, t('trase.sum', { time: secondsText(r.time), penalty: secondsText(r.penalty), total: secondsText(r.final) }));
  if (players.length === 1) {
    const r = players[0].result;
    return [h('div', { class: 'drill-head' }, title, h('p', { class: 'drill-big' }, secondsText(r.final)), sums(r), stationTable(run, players[0], tools), note, actions), tools.reviews(players[0])];
  }
  const order = standings(players);
  const table = h('div', { class: 'hist-scroll' }, h('table', { class: 'result-table drill-table mix-lanes' },
    head(['drill.colPlace', 'drill.colName', 'trase.time', 'trase.penalty', 'trase.final', 'score.points']),
    h('tbody', {}, ...order.map(({ p, place }) => row('row', [String(place), p.name, secondsText(p.result.time), `+${num(p.result.penalty, 0)} s`, secondsText(p.result.final), `${p.result.score} / ${p.result.max}`])))));
  return [h('div', { class: 'drill-head' }, title, table, note, actions),
    ...order.map(({ p }) => h('details', { class: 'mix-lane', 'data-lane': p.n }, h('summary', {}, `${p.name}: ${secondsText(p.result.final)}`), stationTable(run, p, tools), tools.reviews(p)))];
}

const short = (x) => (x === null ? null : Math.round(x * 1000) / 1000);
// Vēsturei: laiki un kļūdas, kādi bija; vēlāk scenārija izmaiņas tos nemaina.
export const courseRecord = (r, drill) => ({ time: short(r.time), penalty: drill.penalty, errors: r.errors, final: short(r.final),
  stations: r.parts.map((x) => ({ move: short(x.move ?? x.total), shoot: short(x.shoot), errors: x.errors })) });
export const stationText = (s) => [`${t('trase.move')} ${secondsText(s.move)}`, `${t('trase.shoot')} ${secondsText(s.shoot)}`, errorsText(s.errors)].join(' · ');
