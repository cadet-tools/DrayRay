// Jauktā vingrinājuma ekrāna daļas: ko tagad darīt, punkti katrai daļai, rezultāts un vēstures ieraksts.
// Lieto drills/view.js un flow/history.js; aprēķins ir mix.js.
import { num, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { sheetById } from '../targets/catalog.js';
import { sheetNames } from '../targets/sheetWatch.js';
import { marksFor } from './marks.js';
import { reviewView } from './review.js';

export const partName = (id, shots) => (id === 'custom' ? t('mix.precision', { n: shots }) : t(`ex.${id}`));
const named = (part, i) => `${i + 1}. ${partName(part.exercise, part.drill.shots)}`;
const seconds = (s) => (s === null || s === undefined ? '—' : `${num(s, 2)} s`);
const player = (run) => run.players[0];
const number = (run, w) => player(run).shooters[w].targetIndex + 1;

// „1. Precizitāte 5: Mērķis 1, Gredzenu mērķis · 2. Atmiņa: …”
export const mixSheets = (run) => run.drill.parts.map((part, i) => `${named(part, i)}: ${t('target.n', { n: number(run, part.window) })}, ${sheetNames(run.drill.sheets[part.window])}`).join(' · ');

// Kuras vietas iekrāsot katrā logā; pēc kārtas tikai tās daļas, kura notiek. Pirms signāla — viss, kas jāiegaumē.
export function mixMarks(run) {
  const p = player(run), { active = -1, parts } = p.result || {};
  p.shooters.forEach((s, w) => {
    const now = (i) => run.phase !== 'go' || run.drill.order === 'together' || i === Math.max(active, parts ? -1 : 0);
    const own = run.drill.parts.map((part, i) => ({ part, i })).filter((x) => x.part.window === w);
    s.marks = own.filter((x) => now(x.i) && !(parts && parts[x.i].end !== null)).flatMap(({ part, i }) => marksFor(
      { drill: part.drill, plan: run.plan.parts?.[i] || {}, phase: run.phase }, { out: false, result: parts?.[i].result || null }, () => s.targetIndex + 1));
    s.tintSheet = own.some((x) => x.part.drill.rule === 'atmina');
    s.waitSignal = run.phase === 'wait' && s.tintSheet;
    s.root.classList.toggle('mix-now', run.phase === 'go' && run.drill.order === 'turns' && run.playing.length > 1 && own.some((x) => now(x.i)));
  });
}

// task: funkcija, kas daļas uzdevumu pasaka vārdos.
export function mixMessage(run, task) {
  const { parts } = run.drill, r = player(run).result;
  const line = (part, i) => [named(part, i), task(run.plan.parts[i])].filter(Boolean).join(': ');
  if (run.drill.order === 'turns') {
    const i = Math.max(0, r?.active ?? 0);
    return t('mix.now', { part: line(parts[i], i), n: number(run, parts[i].window) });
  }
  const words = parts.map((part, i) => (task(run.plan.parts[i]) && !(r && r.parts[i].end !== null) ? line(part, i) : '')).filter(Boolean);
  return [t('phase.fire'), ...words].join(' · ');
}

export function mixBoard(run) {
  const p = player(run), r = p.result;
  const rows = run.drill.parts.map((part, i) => {
    const x = r?.parts?.[i], ended = !!x && x.end !== null;
    return h('li', { class: ended ? 'done' : null, 'data-part': i + 1, style: `--sh:${p.shooters[part.window].color}` },
      h('b', {}, named(part, i)), h('span', {}, x ? `${x.score} / ${x.max}${ended ? ` · ${t(x.state === 'done' ? 'mix.partDone' : 'mix.partLate')}` : ''}` : '—'));
  });
  return [...rows, h('li', { class: 'total', 'data-part': 'all' }, h('b', {}, t('hist.total')), h('span', {}, r ? `${r.score} / ${r.max}` : '—'))];
}

// Šāvieni ar starplaikiem daļas iekšienē.
function split(row) {
  let last = row.from;
  return row.shots.map((s) => { const time = Math.max(0, s.t - last); last = s.t; return { u: s.u, v: s.v, score: s.score, time, trace: s.trace }; });
}

export function mixResult(run, actions) {
  const { drill, plan } = run, r = player(run).result;
  const errors = (x) => (x.result.errors || 0) + x.stray;
  const head = h('div', { class: 'drill-head' }, h('h2', { tabindex: -1 }, `${drill.name.lv}: ${t('mix.total')}`), h('p', { class: 'drill-big' }, `${r.score} / ${r.max}`),
    h('div', { class: 'hist-scroll' }, h('table', { class: 'result-table drill-table mix-table' },
      h('thead', {}, h('tr', {}, ...['mix.part', 'hist.target', 'score.points', 'drill.colHits', 'drill.colErrors', 'score.time'].map((k) => h('th', { scope: 'col' }, t(k))))),
      h('tbody', {}, ...drill.parts.map((part, i) => { const x = r.parts[i]; return h('tr', {}, h('th', { scope: 'row' }, named(part, i)), h('td', {}, String(number(run, part.window))),
        h('td', {}, `${x.score} / ${x.max}`), h('td', {}, `${x.shots.filter((s) => s.score > 0).length} / ${x.shots.length}`), h('td', {}, String(errors(x))), h('td', {}, seconds(x.seconds))); })),
      h('tfoot', {}, h('tr', {}, h('th', { scope: 'row' }, t('hist.total')), h('td', {}), h('td', {}, `${r.score} / ${r.max}`), h('td', {}, `${r.hits} / ${r.shots.length}`),
        h('td', {}, String(r.parts.reduce((n, x) => n + errors(x), 0))), h('td', {}, seconds(r.time)))))),
    r.parts.some((x) => x.stray) ? h('p', { class: 'hint' }, t('mix.stray')) : null, actions);
  return [head, h('div', { class: 'drill-reviews' }, ...drill.parts.map((part, i) => h('section', { class: 'drill-review', 'data-part': i + 1 },
    ...reviewView({ drill: part.drill, plan: plan.parts[i], shots: split(r.parts[i]), name: `${named(part, i)}: ${r.parts[i].score} / ${r.parts[i].max}`, remember: false }))))];
}

// Vēsturei: sastāvs un griesti, lai rezultātu var parādīt arī tad, ja scenārijs vēlāk mainīts vai izdzēsts.
export function mixRecord(run, scenario) {
  const r = player(run).result;
  return { name: scenario?.name || run.drill.name.lv, order: run.drill.order,
    parts: run.drill.parts.map((part, i) => ({ ex: part.exercise, target: number(run, part.window), max: r.parts[i].max, ...(part.drill.shots ? { shots: part.drill.shots } : {}) })) };
}

// Vēstures skatam: katra daļa ar saviem šāvieniem un lapu.
export const recordParts = (r) => r.mix.parts.map((p, i) => ({ ...p, name: `${i + 1}. ${partName(p.ex, p.shots)}`, list: r.shots.filter((s) => s.part === i + 1) }));
export const sheetFor = (drill) => (drill?.sheet ? sheetById(drill.sheet) : null);
