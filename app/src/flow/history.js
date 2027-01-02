// Vēsture un analīze („Mans progress” un vadītāja „Rezultāti”). Rāda tikai šajā ierīcē
// saglabātās sērijas; visus skaitļus rēķina no tām.
import { aimedShots } from '../analysis/aim.js';
import { analysisButton } from '../analysis/view.js';
import { TARGET_CONFIG } from '../config.js';
import { exercise } from '../exercises.js';
import { getLang, num, t } from '../i18n.js';
import { loadPrivacy } from '../data/profile.js';
import { download } from '../edu/library.js';
import { deleteResults, listResults, unsavedCount } from '../results.js';
import { syncEnabled } from '../sync/sync.js';
import { confirmAction, toast } from '../ui.js';
import { historyKept } from '../access/history.js';
import { groupStats } from '../scoring.js';
import { h, link } from '../shell/dom.js';
import { barChart, lineChart, progressChart } from './charts.js';
import { exerciseName } from './home.js';
import { courseTile } from '../course/basic.js';
import { isDaily } from '../challenge/daily.js';
import { valueText } from './valueText.js';
import { curveOf, measureOf, mixKey, weekStats } from './progress.js';
import { recordParts, sheetFor } from '../drills/mixView.js';
import { secondsText, stationText } from '../drills/traseView.js';
import { printReport } from './report.js';
import { compareView } from './rounds.js';
import { hasTargets, targetTable } from './targetSplit.js';
import { replayPanel } from './replay.js';
import { targetSvg } from './targetSvg.js';
import { drill } from '../drills/catalog.js';
import { sheetById } from '../targets/catalog.js';
import { zoneMax } from '../targets/zoneHit.js';

const PAGE = 20;
const locale = () => (getLang() === 'lv' ? 'lv-LV' : 'en-GB');
const when = (time) => new Date(time).toLocaleString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const day = (time) => new Date(time).toLocaleDateString(locale(), { day: '2-digit', month: '2-digit' });
// all: šāvienu skaits sērijā, ja analīzei atstāti tikai viena mērķa šāvieni.
const name = (r) => (r.mix ? r.mix.name : exercise(r.exercise) ? exerciseName(exercise(r.exercise), r.all ?? r.shots.length) : r.exercise);
// Zonu lapas sērijām augstākais rezultāts un zīmējums nāk no lapas, ne no gredzeniem.
// „Atmiņa” līdz 0.77.0 bija uz gredzeniem: ja šāvienam ir vairāk punktu, nekā lapa dod, sēriju rāda uz gredzeniem.
const sheetOf = (r) => { const id = drill(r.exercise)?.sheet, sheet = id ? sheetById(id) : null; return sheet && !r.shots.some((s) => s.score > zoneMax(sheet)) ? sheet : null; };
// Jauktajam griesti ir daļu summa; ar izvēlētu mērķi (only) tikai tā daļām.
const max = (r) => (r.mix ? r.mix.parts.reduce((n, p) => n + (!r.only || p.target === r.only ? p.max : 0), 0) : r.shots.length * (sheetOf(r) ? zoneMax(sheetOf(r)) : TARGET_CONFIG.rings));
const points = (r) => `${r.total} / ${max(r)}`;
const percent = (r) => (r.total / (max(r) || 1)) * 100;
const average = (list) => (list.length ? list.reduce((s, x) => s + x, 0) / list.length : 0);
const exKey = (r) => (r.mix ? mixKey(r) : `${r.exercise}|${r.shots.length}`);
const person = (r) => r.name || t('hist.participant', { n: r.participant });
const lesson = (r) => !!(r.name || r.groupName);

// Jauktais: katrai daļai savs mērķis ar tās trāpījumiem un punktiem.
const mixTargets = (r) => h('div', { class: 'hist-mix' }, ...recordParts(r).map((p, i) => {
  const station = r.mix.course?.stations[i];
  const svg = targetSvg(TARGET_CONFIG, p.name, sheetFor(drill(p.ex))).zoomable();
  svg.setShots(p.list, { traces: true, connect: true });
  return h('figure', {}, svg, h('figcaption', {}, h('b', {}, p.name), ` ${p.list.reduce((n, s) => n + s.score, 0)} / ${p.max}`, station ? h('span', { class: 'hist-station' }, stationText(station)) : null));
}));
// Trases iznākums ir laiks kopā ar sodu.
const courseTime = (r) => (r.mix?.course ? `${t('trase.final')} ${secondsText(r.mix.course.final)}` : '');

const title = (r) => [name(r), courseTime(r), isDaily(r) ? t('home.daily') : '', r.scenarioName && !r.mix ? t('sc.note', { name: r.scenarioName }) : '', r.groupName, r.group ? person(r) : '', r.distance ? `${r.distance} m` : ''].filter(Boolean).join(' · ');

// Viena sērija atsevišķā skatā: mērķis vidū, tabula, atskaņošana, iepriekšējā, nākamā un krustiņš.
function openViewer(list, start, all) {
  document.querySelector('.hist-view')?.remove();
  let at = start;
  const close = h('button', { type: 'button', class: 'icon hist-close', 'aria-label': t('common.close'), title: t('common.close') }, '✕');
  const heading = h('div', { class: 'hist-head' });
  const body = h('div', { class: 'hist-body' });
  const prev = h('button', { type: 'button', class: 'hist-prev' }, t('hist.prev'));
  const next = h('button', { type: 'button', class: 'hist-next' }, t('hist.next'));
  const where = h('span', { class: 'hist-where' });
  const replay = h('button', { type: 'button', class: 'hist-replay' }, t('solo.replay'));
  const nav = h('div', { class: 'hist-nav' }, replay, prev, where, next);
  const dlg = h('dialog', { class: 'hist-view' }, h('div', { class: 'hist-bar' }, heading, close), body, nav);
  let play = null, panel = null;

  const show = () => {
    const r = list[at];
    const svg = targetSvg(TARGET_CONFIG, '', sheetOf(r)).zoomable();
    const rows = [];
    const many = hasTargets(r.shots);
    let chosen = -1;
    const highlight = (i) => rows.forEach((row, n) => row.classList.toggle('hi', n === i));
    const pick = (i) => { chosen = chosen === i ? -1 : i; svg.highlight(chosen); highlight(chosen); };
    const shots = () => {
      svg.setShots(r.shots, { traces: true, connect: true });
      svg.querySelectorAll('.dt-shot').forEach((dot, i) => dot.addEventListener('click', () => pick(i)));
    };
    rows.push(...r.shots.map((s, i) => {
      const row = h('tr', {}, h('td', {}, `${i + 1}.`), many ? h('td', {}, s.target ? String(s.target) : '—') : null, h('td', {}, String(s.score)), h('td', {}, `${num(s.time || 0, 2)} s`));
      row.addEventListener('click', () => pick(i));
      return row;
    }));
    shots();
    panel?.close();
    play = () => {
      chosen = -1;
      shots();
      panel = replayPanel(svg, r.shots, { onShot: highlight, onClose: () => { panel = null; replay.hidden = false; dlg.classList.remove('replaying'); } });
      dlg.classList.add('replaying');
      replay.hidden = true;
      nav.before(panel.node);
    };
    dlg.dataset.id = r.eventId;
    heading.replaceChildren(h('span', { class: 'hist-when' }, when(r.time)), h('span', { class: 'hist-name' }, title(r)), h('b', {}, points(r)));
    const table = h('table', { class: 'result-table' }, h('thead', {}, h('tr', {}, ...['score.shot', ...(many ? ['hist.target'] : []), 'score.points', 'score.time'].map((k) => h('th', { scope: 'col' }, t(k))))), h('tbody', {}, ...rows));
    const split = many ? targetTable(r.shots) : r.byTarget ? null : h('p', { class: 'hint hist-no-split' }, t('hist.noSplit'));
    const aimed = r.mix ? null : aimedShots(drill(r.exercise), r.shots);
    replay.hidden = !!r.mix;
    body.replaceChildren(...[r.mix ? mixTargets(r) : svg, table, split, aimed && analysisButton(aimed.shots, { remember: !r.group, aimed: aimed.aimed })].filter(Boolean));
    // Kopā sāktās sērijas (duelis, maiņa): katram dalībniekam viena, jaunākā.
    const set = new Map();
    for (const x of all) if (r.set && x.set === r.set) set.set(x.participant, x);
    if (set.size > 1) {
      const people = [...set.values()].sort((a, b) => a.participant - b.participant).map((x) => ({ name: person(x), shots: x.shots }));
      body.append(h('div', { class: 'hist-compare' }, h('h3', {}, t('hist.compare')), compareView(people, true, sheetOf(r), drill(r.exercise))));
    }
    where.textContent = `${at + 1} / ${list.length}`;
    prev.disabled = at === 0;
    next.disabled = at === list.length - 1;
    body.scrollTop = 0;
  };
  const go = (by) => { const to = at + by; if (to >= 0 && to < list.length) { at = to; show(); } };
  const done = () => { window.removeEventListener('hashchange', done); dlg.close(); dlg.remove(); };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  replay.addEventListener('click', () => play());
  close.addEventListener('click', done);
  dlg.addEventListener('cancel', done);
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
  window.addEventListener('hashchange', done);
  document.body.append(dlg);
  show();
  dlg.showModal();
}

function item(r, open) {
  const node = h('button', { type: 'button', class: 'hist-item', 'data-id': r.eventId },
    h('span', { class: 'hist-when' }, when(r.time)), h('span', { class: 'hist-name' }, title(r)), h('b', {}, points(r)));
  node.addEventListener('click', open);
  return node;
}

// Notikums: viena nodarbība (vai diena, ja sērija nav šauta nodarbībā).
const eventKey = (r) => [new Date(r.time).toDateString(), r.event || '', r.groupName || ''].join('|');
const dayText = (time) => new Date(time).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' });

// list: vecākās pirmās. Jaunākais notikums atvērts; pārējos atver ar pieskārienu.
function events(list, all, openKeys) {
  const groups = new Map();
  for (const r of list) groups.set(eventKey(r), [...(groups.get(eventKey(r)) || []), r]);
  const keys = [...groups.keys()];
  return keys.map((key, n) => {
    const own = groups.get(key);
    const lessonName = own[0].eventName || own[0].groupName;
    const head = h('summary', {}, h('b', {}, dayText(own[0].time)), h('span', {}, own[0].event || own[0].groupName ? [t('hist.lesson'), lessonName].filter(Boolean).join(' · ') : t('hist.training')),
      h('small', {}, t('hist.eventSum', { n: own.length, avg: num(average(own.map(percent)), 0) })));
    const node = h('details', { class: 'hist-event' }, head, h('div', { class: 'hist-list' }, ...own.map((r) => item(r, () => openViewer(list, list.indexOf(r), all)))),
      hasTargets(own.flatMap((r) => r.shots)) ? targetTable(own.flatMap((r) => r.shots)) : null);
    node.open = openKeys.has(key) ? openKeys.get(key) : n === keys.length - 1;
    node.addEventListener('toggle', () => openKeys.set(key, node.open));
    return node;
  });
}

// Labākais rezultāts katram vingrinājumam un šāvienu skaitam.
function records(list) {
  const best = new Map();
  for (const r of list) if (!best.has(exKey(r)) || r.total > best.get(exKey(r)).total) best.set(exKey(r), r);
  return [...best.values()];
}

const tile = (label, value, note) => h('div', { class: 'hist-tile' }, h('span', {}, label), h('b', {}, value), note ? h('small', {}, note) : null);

// list: vecākās pirmās.
function analysis(list) {
  const shots = list.flatMap((r) => r.shots);
  const scores = list.map(percent);
  const best = scores.indexOf(Math.max(...scores));
  const last = average(scores.slice(-5));
  const before = scores.slice(-10, -5);
  const diff = Math.round(last - average(before)) || 0;
  const times = list.flatMap((r) => r.shots.slice(1).map((s) => s.time || 0)).filter(Boolean);
  const tiles = h('div', { class: 'hist-tiles' },
    tile(t('hist.tileSeries'), String(list.length)),
    tile(t('hist.tileShots'), String(shots.length)),
    tile(t('hist.tileBest'), `${num(scores[best], 0)} %`, `${points(list[best])} · ${when(list[best].time)}`),
    tile(t('hist.tileAvg'), `${num(last, 0)} %`, before.length ? t('hist.trend', { d: `${diff >= 0 ? '+' : ''}${num(diff, 0)} %` }) : ''),
    tile(t('hist.tileHits'), `${num((shots.filter((s) => s.score).length / shots.length) * 100, 0)} %`),
    times.length ? tile(t('hist.tileTime'), `${num(average(times), 2)} s`) : null);

  const recent = list.slice(-30);
  const charts = [lineChart(t('hist.chartScore'), recent.map((r) => ({ value: percent(r), label: day(r.time), title: `${when(r.time)} · ${name(r)} · ${points(r)}` })), { max: 100, best: best - (list.length - recent.length) })];
  const spread = list.filter((r) => !r.mix && r.shots.filter((s) => s.score).length >= 2)
    .map((r) => ({ r, mm: groupStats(r.shots, TARGET_CONFIG.calibrationWidthCm).mm })).slice(-30);
  if (spread.length > 1) charts.push(lineChart(t('hist.chartSpread'), spread.map((x) => ({ value: x.mm, label: day(x.r.time), title: `${when(x.r.time)} · ${num(x.mm, 0)} mm` }))));

  const today = new Date();
  const days = Array.from({ length: 14 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - 13 + i));
  charts.push(barChart(t('hist.chartDays'), days.map((d) => ({ label: day(d), value: list.filter((r) => new Date(r.time).toDateString() === d.toDateString()).length })), { every: 3 }));
  charts.push(barChart(t('hist.chartHours'), ['hist.night', 'hist.morning', 'hist.day', 'hist.evening'].map((k, i) => ({ label: t(k), value: list.filter((r) => Math.floor(new Date(r.time).getHours() / 6) === i).length }))));
  charts.push(barChart(t('hist.chartPoints'), Array.from({ length: TARGET_CONFIG.rings + 1 }, (_, p) => ({ label: String(p), value: list.filter((r) => !r.mix && !sheetOf(r)).flatMap((r) => r.shots).filter((s) => s.score === p).length }))));
  return [tiles, ...charts];
}

const CURVE_MAX = 30;
const UNIT = { points: 'prog.title.points', mm: 'prog.title.mm', seconds: 'prog.title.seconds' };

// Viena vingrinājuma līkne: pēdējās sērijas un rekords no visām. own: tikai paša sērijas; dueļos un kopējos
// treniņos vienā ierīcē ir vairāki cilvēki, tāpēc tās līknē nejauc.
function progress(own, chosen) {
  if (chosen && !measureOf(chosen.exercise)) return h('p', { class: 'hint progress-none' }, t('prog.none'));
  const c = curveOf(own, chosen);
  if (!c) return null;
  const { measure, series } = c;
  if (series.length < 2) return h('p', { class: 'hint progress-none' }, t('prog.more', { name: name(series[0].r) }));
  const digits = measure === 'seconds' ? 2 : 0;
  const shown = (v) => valueText(measure, v);
  const limit = measure === 'points' ? max(series[0].r) : Infinity;
  const exName = measure === 'points' ? name(series[0].r) : exerciseName(exercise(series[0].r.exercise));
  const recent = series.slice(-CURVE_MAX);
  const last = recent[recent.length - 1], best = series[c.best];
  const values = recent.map((x) => x.value);
  return progressChart(t(UNIT[measure], { name: exName, max: limit }),
    t('prog.summary', { day: day(last.r.time), last: shown(last.value), best: shown(best.value), bestDay: day(best.r.time) }),
    recent.map(({ r, value }) => ({ value, label: day(r.time), title: [when(r.time), shown(value), r.distance ? `${r.distance} m` : ''].filter(Boolean).join(' · ') })),
    { best: c.best - (series.length - recent.length), record: t('prog.record', { n: num(best.value, digits) }), limit,
      axis: (v) => num(v, Math.max(...values) - Math.min(...values) < 3 && measure === 'seconds' ? 1 : 0) });
}

function weeks(list) {
  const w = weekStats(list);
  const course = courseTile();
  return h('div', { class: 'hist-tiles hist-week' }, tile(t('prog.weekSeries'), String(w.series)), tile(t('prog.weekShots'), String(w.shots)), tile(t('prog.weeks'), String(w.weeks)),
    course ? tile(t('crs.tile', { of: course.of }), course.value) : null);
}

// Vadītājam: katra dalībnieka sērijas, labākā, vidējā un pēdējā (tabulai lapā un pārskatam).
const PEOPLE_HEAD = ['hist.person', 'hist.tileSeries', 'hist.tileBest', 'hist.avg', 'hist.last'];
function peopleRows(list) {
  const by = new Map();
  for (const r of list) {
    const key = `${r.groupName || ''}|${person(r)}`;
    by.set(key, [...(by.get(key) || []), r]);
  }
  return [...by.values()].map((own) => ({ own, avg: average(own.map(percent)) })).sort((a, b) => b.avg - a.avg)
    .map(({ own, avg }) => ({ own, cells: [[person(own[0]), own[0].groupName].filter(Boolean).join(' · '), String(own.length),
      `${num(Math.max(...own.map(percent)), 0)} %`, `${num(avg, 0)} %`, `${num(percent(own[own.length - 1]), 0)} %`] }));
}
function people(list) {
  const rows = peopleRows(list).map(({ cells }) => h('tr', {}, ...cells.map((x) => h('td', {}, x))));
  return h('div', { class: 'hist-scroll' }, h('table', { class: 'result-table' },
    h('thead', {}, h('tr', {}, ...PEOPLE_HEAD.map((k) => h('th', { scope: 'col' }, t(k))))),
    h('tbody', {}, ...rows)));
}

// CSV šūna. Teksts, kas sākas kā formula, Excel netiek izpildīts.
export const csvCell = (v) => {
  const s = String(v ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[";\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

// Viena rinda katram šāvienam. Semikols un BOM, lai Excel atver ar latviešu burtiem.
function csv(list) {
  const head = ['hist.csvTime', 'hist.exercise', 'hist.group', 'hist.person', 'hist.csvDistance', 'score.shot', 'score.points', 'score.time'].map((k) => t(k));
  // Jaunās kolonnas pievieno beigās, lai agrākās paliek savās vietās.
  const scenario = list.some((r) => r.scenarioId);
  const rows = list.flatMap((r) => r.shots.map((s, i) => [when(r.time), name(r), r.groupName || r.eventName || '', r.group ? person(r) : r.self || '', r.distance || '', i + 1, s.score, num(s.time || 0, 2), s.u, s.v, r.eventId, s.target || '', ...(scenario ? [r.scenarioId || '', r.scenarioRev ?? '', r.scenarioName || r.mix?.name || ''] : [])]));
  return `\uFEFF${[[...head, 'u', 'v', 'ID', t('hist.target'), ...(scenario ? ['scenarioId', 'scenarioRev', t('hist.scenario')] : [])], ...rows].map((row) => row.map(csvCell).join(';')).join('\r\n')}\r\n`;
}

// Atlasītās sērijas PDF pārskatā. list: vecākās pirmās, ar izvēlētu mērķi tikai tā šāvieni; filters: izvēlēto filtru teksti.
function report(list, instructor, filters) {
  const best = (own) => own.reduce((b, r) => (percent(r) > percent(b) ? r : b));
  const figure = (r, label) => {
    const hits = r.shots.filter((s) => s.score);
    return { name: label, shots: r.shots, sheet: sheetOf(r),
      lines: [instructor ? name(r) : '', points(r), hits.length > 1 ? `${t('rep.spread')}: ${num(groupStats(r.shots, TARGET_CONFIG.calibrationWidthCm).mm, 0)} mm` : '', when(r.time)].filter(Boolean) };
  };
  const shots = list.flatMap((r) => r.shots);
  const from = dayText(list[0].time), to = dayText(list[list.length - 1].time);
  const rows = instructor ? peopleRows(list) : [];
  const today = new Date();
  printReport({
    title: t(instructor ? 'rep.titleLesson' : 'nav.progress'), period: from === to ? from : `${from} – ${to}`, filters: filters.join(' · '),
    facts: [[t('hist.tileSeries'), String(list.length)], [t('hist.tileShots'), String(shots.length)],
      ...(instructor ? [[t('rep.people'), String(rows.length)]] : []),
      [t('hist.avg'), `${num(average(list.map(percent)), 0)} %`], [t('hist.tileHits'), `${num((shots.filter((s) => s.score).length / shots.length) * 100, 0)} %`]],
    people: instructor ? { head: PEOPLE_HEAD.map((k) => t(k)), rows: rows.map((x) => x.cells) } : null,
    best: instructor ? rows.map(({ own, cells }) => figure(best(own), cells[0])) : records(list).flatMap((r) => (r.mix ? recordParts(r).map((p) => ({ name: `${name(r)}: ${p.name}`, shots: p.list, sheet: sheetFor(drill(p.ex)), lines: [`${p.list.reduce((n, s) => n + s.score, 0)} / ${p.max}`, when(r.time)] })) : figure(r, name(r)))),
    series: { head: ['hist.csvTime', ...(instructor ? ['hist.person'] : []), 'hist.exercise', 'score.points', 'score.time'].map((k) => t(k)),
      rows: list.map((r) => [when(r.time), ...(instructor ? [[person(r), r.groupName].filter(Boolean).join(' · ')] : []),
        [name(r), r.distance ? `${r.distance} m` : ''].filter(Boolean).join(' · '), points(r), `${num(r.shots.reduce((s, x) => s + (x.time || 0), 0), 2)} s`]) },
    file: `dryray-${instructor ? 'rezultati' : 'progress'}-${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  });
}

export function historyView(instructor = false) {
  const box = h('div', { class: 'history' });
  const filter = { ex: '', scenario: '', group: '', person: '', target: '' };
  const openKeys = new Map();
  let shown = PAGE;

  const select = (key, label, options) => {
    const node = h('select', { 'data-filter': key }, h('option', { value: '' }, t('hist.every')), ...options.map(([v, text]) => h('option', { value: v }, text)));
    node.value = filter[key];
    node.addEventListener('change', () => { filter[key] = node.value; if (key === 'group') filter.person = ''; shown = PAGE; draw(); });
    return h('label', {}, t(label), node);
  };

  const draw = () => {
    const stored = listResults();
    // „Mans progress” neietver nodarbību dalībniekus; „Rezultāti” rāda grupu sērijas.
    const scope = stored.filter((r) => (instructor ? r.group : !lesson(r)));
    const parts = [h('p', { class: 'note' }, t('hist.local')), h('p', { class: 'hint' }, t('hist.unverified'))];
    if (!loadPrivacy().keepResults) parts.push(h('p', { class: 'status warn' }, t('hist.off'), ' ', link('#/konts-privatums', {}, t('nav.kontsPrivatums'))));
    if (!historyKept()) parts.push(h('p', { class: 'status warn', id: 'histNoLicence' }, t('hist.noLicence'), ' ', link('#/konts', {}, t('nav.konts'))));
    if (unsavedCount()) parts.push(h('p', { class: 'status warn' }, t('hist.unsaved', { n: unsavedCount() })));
    if (!scope.length) parts.push(h('p', { class: 'hist-empty' }, t('hist.empty')));
    else {
      const uniq = (pairs) => [...new Map(pairs).entries()];
      const filters = [select('ex', 'hist.exercise', uniq(scope.map((r) => [exKey(r), name(r)])))];
      // Scenārija nosaukumu rāda tādu, kāds tas bija jaunākajā sērijā.
      const scenarios = uniq(scope.filter((r) => r.scenarioId && r.scenarioName).map((r) => [r.scenarioId, r.scenarioName]));
      if (scenarios.length) filters.push(select('scenario', 'hist.scenario', scenarios));
      if (instructor) {
        filters.push(select('group', 'hist.group', uniq(scope.filter((r) => r.groupName).map((r) => [r.groupName, r.groupName]))));
        filters.push(select('person', 'hist.person', uniq(scope.filter((r) => !filter.group || r.groupName === filter.group).map((r) => [person(r), person(r)]))));
      }
      const list = scope.filter((r) => (!filter.ex || exKey(r) === filter.ex) && (!filter.scenario || r.scenarioId === filter.scenario) && (!filter.group || r.groupName === filter.group) && (!filter.person || person(r) === filter.person) && (!filter.target || r.shots.some((s) => String(s.target) === filter.target)));
      // Ar izvēlētu mērķi kopsavilkumā skaita tikai tā šāvienus; sērijas sarakstā paliek pilnas.
      const counted = !filter.target ? list : list.map((r) => {
        const own = r.shots.filter((s) => String(s.target) === filter.target);
        return { ...r, all: r.shots.length, only: Number(filter.target), shots: own, total: own.reduce((sum, s) => sum + s.score, 0) };
      });
      const numbers = [...new Set(scope.flatMap((r) => r.shots.map((s) => s.target).filter(Boolean)))].sort((a, b) => a - b);
      if (numbers.length) filters.push(select('target', 'hist.target', numbers.map((n) => [String(n), String(n)])));
      const own = instructor ? [] : scope.filter((r) => !r.group);
      if (own.length) parts.push(weeks(own));
      parts.push(h('div', { class: 'hist-filters' }, ...filters));
      const curve = own.length ? progress(own, filter.ex ? scope.find((r) => exKey(r) === filter.ex) : null) : null;
      if (curve) parts.push(curve);
      if (list.length) {
        parts.push(...analysis(counted));
        const shots = counted.flatMap((r) => r.shots);
        if (hasTargets(shots)) parts.push(h('h2', {}, t('hist.byTarget')), targetTable(shots));
        if (instructor) parts.push(h('h2', {}, t('hist.people')), people(counted));
        parts.push(h('h2', {}, t('hist.best')), h('ul', { class: 'hist-best' }, ...records(list).map((r) => h('li', {}, `${name(r)}${r.group ? `, ${person(r)}` : ''}: `, h('b', {}, points(r)), ` (${when(r.time)})`))));
        const newest = [...list].reverse();
        // Hronoloģiski: vecākais augšā, jaunākais apakšā. „Rādīt vēl” pievieno vecākos.
        parts.push(h('h2', {}, t('hist.all')), h('div', { class: 'hist-events' }, ...events(newest.slice(0, shown).reverse(), stored, openKeys)));
        if (newest.length > shown) {
          const more = h('button', { type: 'button', id: 'histMore' }, t('hist.more'));
          more.addEventListener('click', () => { shown += PAGE; draw(); });
          parts.push(more);
        }
      }
      // Dzēš tieši to, kas atlasīts: viena dalībnieka sērijas var izdzēst pēc viņa lūguma, pārējās paliek.
      const some = list.length < scope.length;
      const clear = h('button', { type: 'button', class: 'danger', id: 'histClear' }, t(some ? 'hist.clearSome' : 'hist.clear', { n: list.length }));
      clear.disabled = !list.length;
      clear.addEventListener('click', async () => {
        if (!(await confirmAction({ title: 'hist.delTitle', text: syncEnabled() ? 'hist.delSyncText' : 'hist.delText', ok: 'dlg.wipeOk', params: { n: list.length } }))) return;
        if (!deleteResults(list.map((r) => r.eventId))) toast('toast.noStorage', 'warn');
        for (const k of Object.keys(filter)) filter[k] = '';
        draw();
      });
      const save = h('button', { type: 'button', id: 'histExport' }, t('hist.export'));
      save.disabled = !list.length;
      save.addEventListener('click', () => download(`dryray-rezultati-${new Date().toISOString().slice(0, 10)}.csv`, csv(list), 'text/csv;charset=utf-8'));
      const pdf = h('button', { type: 'button', id: 'histPdf' }, t('rep.save'));
      pdf.disabled = !list.length;
      pdf.addEventListener('click', () => report(counted, instructor, filters.map((l) => l.querySelector('select')).filter((s) => s.value)
        .map((s) => (s.dataset.filter === 'target' ? `${t('hist.target')} ${s.value}` : s.selectedOptions[0].textContent))));
      parts.push(h('div', { class: 'hist-buttons' }, pdf, save, clear), h('p', { class: 'hint' }, t('rep.hint')));
    }
    box.replaceChildren(...parts);
  };
  draw();
  return [box];
}
