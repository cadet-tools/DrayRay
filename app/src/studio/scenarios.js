// Studio sadaļa „Scenāriji”: bibliotēka, veidošana, priekšskatījums, imports un eksports.
import { download, fileNameFor } from '../edu/library.js';
import { exercise, DISTANCES, EXERCISES } from '../exercises.js';
import { PEOPLE, POSITIONS } from '../control/scope.js';
import { getLang, put, t } from '../i18n.js';
import * as store from '../scenarios/store.js';
import { h } from '../shell/dom.js';
import { loadSaved } from '../storage.js';
import { sheetById } from '../targets/catalog.js';
import { BASE_TARGETS } from '../targets/codes.js';
import { PER_TARGET, PRINTABLE, nextNumber, orderQuery } from '../targets/order.js';
import { sheetHtml } from '../targets/sheet.js';
import { MIX_ID } from '../drills/mix.js';
import { partName } from '../drills/mixView.js';
import { mixEditor, mixFacts } from './mix.js';
import { currentRole, openScenario } from './start.js';
import { scenarioResults } from './results.js';

// Nākamais numurs, ja visas lapas ietilpst 1–8, citādi no sākuma.
const startFor = (rows) => { const n = nextNumber(); return n - 1 + rows.reduce((sum, r) => sum + r.n, 0) <= BASE_TARGETS.length ? n : 1; };

const MODE_KEYS = { both: 'sc.mode.both', solo: 'sc.mode.solo', leader: 'sc.mode.leader' };
const CAT_KEYS = { training: 'sc.cat.training', lesson: 'sc.cat.lesson', competition: 'sc.cat.competition', check: 'sc.cat.check', other: 'sc.cat.other' };
const SOURCE_KEYS = { all: 'sc.src.all', own: 'sc.src.own', ready: 'sc.src.ready', imported: 'sc.src.imported' };
const REPORT_KEYS = { summary: 'sc.report.summary', shots: 'sc.report.shots' };
const DETECT_KEYS = { auto: 'sc.detect.auto', manual: 'sc.detect.manual' };
const WHY_KEYS = { declared: 'sc.why.declared', unknown: 'sc.why.unknown', duel: 'sc.why.duel', positions: 'sc.why.positions', mix: 'mix.why.leader', parts: 'mix.why.parts' };
const GAP_KEYS = { name: 'sc.gap.name', targets: 'sc.gap.targets', few: 'sc.gap.few', description: 'sc.gap.description' };
const OPEN_KEYS = { solo: 'sc.useSolo', leader: 'sc.useLeader' };
const IMPORT_KEYS = { foreign: 'sc.imp.foreign', newer: 'sc.imp.newer', large: 'sc.imp.large', full: 'sc.imp.full', storage: 'sc.imp.storage' };

// Skats un filtri paliek, kamēr programma atvērta.
const view = { page: 'list', id: '', q: '', source: 'all', mode: 'all', category: 'all', sort: 'updated', message: null };

const tx = (tag, key, attrs, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const button = (key, onClick, attrs = {}) => { const b = tx('button', key, { type: 'button', ...attrs }); b.addEventListener('click', onClick); return b; };
const select = (values, value, label, attrs, onChange) => {
  const node = h('select', attrs, ...values.map((v) => h('option', { value: v, selected: String(v) === String(value) }, label(v))));
  node.addEventListener('change', () => onChange(node.value));
  return node;
};
const field = (key, control) => h('label', { class: 'sc-field' }, tx('span', key), control);
const tag = (key, params) => tx('span', key, { class: 'sc-tag' }, params);

const names = (e) => t(`ex.${e.id}`, { n: e.shots });
const exerciseName = (s) => {
  if (store.isMix(s)) return `${t('ex.mix')}: ${s.mix.parts.map((p) => partName(p.exercise, p.shots)).join(' + ')}`;
  const e = EXERCISES.find((x) => x.id === s.exercise);
  if (!e) return s.exercise;
  return t(`ex.${e.id}`, { n: e.id === 'custom' ? s.shots : e.shots });
};
const readyList = () => store.ready(names, (e) => (e.drill ? t(`ex.${e.id}About`) : ''));
const find = (id) => readyList().find((s) => s.id === id) || store.get(id);

function confirmBox(key, okKey, params) {
  const dlg = h('dialog', { class: 'dialog sc-confirm' }, h('form', { method: 'dialog' }, tx('p', key, {}, params),
    h('div', { class: 'dialog-actions' }, tx('button', 'common.cancel', { value: '' }), tx('button', okKey, { value: 'ok', class: 'go' }))));
  (document.fullscreenElement || document.body).append(dlg);
  dlg.showModal();
  return new Promise((resolve) => dlg.addEventListener('close', () => { const ok = dlg.returnValue === 'ok'; dlg.remove(); resolve(ok); }, { once: true }));
}

const say = (key, params, bad = false) => { view.message = { key, params, bad }; };

// Sāk rediģēt. Ja ir citas nesaglabātas izmaiņas, vispirms jautā.
async function edit(scenario, isNew, redraw) {
  const d = store.draft();
  if (d && d.scenario.id !== scenario.id && !await confirmBox('sc.dropDraft', 'sc.drop', { name: d.scenario.name || t('sc.untitled') })) return;
  if (!d || d.scenario.id !== scenario.id) store.setDraft({ scenario, isNew });
  view.page = 'edit';
  redraw();
}

function exportOne(scenarios, name) {
  download(fileNameFor(name), store.exportText(scenarios));
}

function library(redraw) {
  const results = h('ul', { class: 'sc-list' });
  const fill = () => {
    const q = view.q.trim().toLocaleLowerCase(getLang());
    const all = [...store.list(), ...readyList()]
      .filter((s) => view.source === 'all' || s.origin === view.source)
      .filter((s) => view.mode === 'all' || !store.obstacles(s, view.mode).length)
      .filter((s) => view.category === 'all' || s.category === view.category)
      .filter((s) => !q || `${s.name} ${s.description}`.toLocaleLowerCase(getLang()).includes(q));
    if (view.sort === 'name') all.sort((a, b) => a.name.localeCompare(b.name, getLang()));
    else all.sort((a, b) => (a.origin === 'ready') - (b.origin === 'ready') || (a.origin === 'ready' ? 0 : b.updated.localeCompare(a.updated)));
    results.replaceChildren(...all.map((s) => {
      const open = h('button', { type: 'button', class: 'sc-card', 'data-id': s.id },
        h('b', {}, s.name), s.name === exerciseName(s) ? null : h('span', { class: 'sc-sub' }, exerciseName(s)),
        h('span', { class: 'sc-tags' }, tag(SOURCE_KEYS[s.origin]), tag(MODE_KEYS[s.modes]), tag(CAT_KEYS[s.category])));
      open.addEventListener('click', () => { view.page = 'view'; view.id = s.id; view.message = null; redraw(); });
      return h('li', {}, open);
    }));
    if (!all.length) results.append(tx('li', 'sc.none', { class: 'note' }));
  };

  const search = h('input', { type: 'search', value: view.q, placeholder: t('sc.search'), 'aria-label': t('sc.search'), 'data-key': 'sc-q' });
  search.addEventListener('input', () => { view.q = search.value; fill(); });
  const filter = (key, prop, values, label) => field(key, select(values, view[prop], label, { 'data-key': `sc-${prop}` }, (v) => { view[prop] = v; fill(); }));

  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, 'data-key': 'sc-file' });
  file.addEventListener('change', async () => {
    const f = file.files[0];
    if (!f) return;
    const out = f.size > store.LIMITS.file ? { error: 'large' } : store.importText(await f.text(), (name) => t('sc.importedName', { name }));
    if (out.error) say(IMPORT_KEYS[out.error], {}, true);
    else say('sc.imp.done', { a: out.added, r: out.renamed, s: out.skipped });
    redraw();
  });

  const d = store.draft();
  const banner = d && h('div', { class: 'sc-draft' },
    tx('p', 'sc.draft', {}, { name: d.scenario.name || t('sc.untitled') }),
    button('sc.resume', () => { view.page = 'edit'; redraw(); }, { class: 'go', 'data-key': 'sc-resume' }),
    button('sc.drop', async () => {
      if (!await confirmBox('sc.dropDraft', 'sc.drop', { name: d.scenario.name || t('sc.untitled') })) return;
      store.setDraft(null);
      redraw();
    }));

  const own = store.list();
  const create = h('section', { class: 'studio-panel' }, tx('h2', 'sc.new'),
    h('div', { class: 'sc-actions' },
      button('sc.fromBlank', () => edit(store.blank(), true, redraw), { class: 'go', 'data-key': 'sc-blank' }),
      button('mix.new', () => edit(store.blankMix(), true, redraw), { class: 'go', 'data-key': 'sc-mix' }),
      button('sc.fromSolo', () => edit(store.fromSettings(loadSaved(), 'solo'), true, redraw), { 'data-key': 'sc-fromSolo' }),
      button('sc.fromLeader', () => edit(store.fromSettings(loadSaved(), 'leader'), true, redraw), { 'data-key': 'sc-fromLeader' })),
    tx('p', 'sc.fromOther', { class: 'note' }));

  const help = h('details', { class: 'sc-help' }, tx('summary', 'sc.helpTitle'),
    h('ol', {}, ...['sc.help1', 'sc.help2', 'sc.help3'].map((key) => tx('li', key))), tx('p', 'sc.helpExample', { class: 'note' }));

  fill();
  return [
    banner, create,
    h('section', { class: 'studio-panel' }, tx('h2', 'sc.library'),
      h('div', { class: 'sc-filters' }, search,
        filter('sc.source', 'source', Object.keys(SOURCE_KEYS), (v) => t(SOURCE_KEYS[v])),
        filter('sc.modeFilter', 'mode', ['all', 'solo', 'leader'], (v) => (v === 'all' ? t('sc.all') : t(MODE_KEYS[v]))),
        filter('sc.category', 'category', ['all', ...store.CATEGORIES], (v) => (v === 'all' ? t('sc.all') : t(CAT_KEYS[v]))),
        filter('sc.sort', 'sort', ['updated', 'name'], (v) => t(v === 'name' ? 'sc.sortName' : 'sc.sortUpdated'))),
      results,
      h('div', { class: 'sc-actions' },
        button('sc.import', () => file.click(), { 'data-key': 'sc-import' }),
        button('sc.exportAll', () => exportOne(own, `dryray-scenariji-${new Date().toISOString().slice(0, 10)}`), { 'data-key': 'sc-exportAll', disabled: !own.length }),
        file),
      tx('p', 'sc.where', { class: 'note' })),
    help
  ];
}

// Scenārija priekšskatījums: tikai rāda, neko nesāk un nemaina.
function preview(s) {
  const lang = getLang();
  const fact = (key, value) => [tx('dt', key), h('dd', {}, value)];
  const block = (key, ...children) => h('section', { class: 'sc-block' }, tx('h3', key), ...children);
  const e = EXERCISES.find((x) => x.id === s.exercise);
  const about = e?.drill ? t(`ex.${e.id}About`) : '';
  const compat = h('ul', { class: 'sc-compat' }, ...['solo', 'leader'].map((mode) => {
    const why = store.obstacles(s, mode);
    return h('li', { class: why.length ? 'no' : 'yes', 'data-mode': mode },
      h('b', {}, `${why.length ? '✕' : '✓'} ${t(MODE_KEYS[mode])}`),
      ...why.map((w) => tx('span', WHY_KEYS[w], {}, { n: POSITIONS })));
  }));
  const targets = h('ul', { class: 'studio-preview' }, ...s.targets.map((row) => {
    const sheet = sheetById(row.id);
    const picture = h('div', { class: 'studio-sheet', role: 'img', 'aria-label': sheet.name[lang] });
    // Zīmējums nāk tikai no programmas kataloga, ne no lietotāja ievades.
    picture.innerHTML = sheetHtml(sheet, 1, lang, './assets', true);
    return h('li', {}, picture, h('span', {}, `${row.n} × ${sheet.name[lang]}`));
  }));
  const printLinks = [
    s.targets.length && h('a', { class: 'btn-link', href: `targets/generator.html?${orderQuery(s.targets, startFor(s.targets))}&print=1`, target: '_blank', rel: 'noopener' }, t('sc.printTargets')),
    s.controlSheets.length && h('a', { class: 'btn-link', href: `targets/generator.html?c=${s.controlSheets.join(',')}&print=1`, target: '_blank', rel: 'noopener' }, t('sc.printControl'))
  ];
  const columns = s.report === 'shots' ? ['sc.col.who', 'sc.col.shot', 'sc.col.points', 'sc.col.time'] : ['sc.col.who', 'sc.col.shots', 'sc.col.points'];
  const missing = store.gaps(s);
  return h('div', { class: 'sc-preview' },
    h('div', { class: 'sc-head' }, h('h2', {}, s.name || t('sc.untitled')), h('span', { class: 'sc-tags' }, tag(MODE_KEYS[s.modes]), tag(CAT_KEYS[s.category]))),
    s.description ? h('p', {}, s.description) : null,
    block('sc.compat', compat),
    missing.length ? h('ul', { class: 'sc-gaps' }, ...missing.map((g) => tx('li', GAP_KEYS[g], {}, { n: store.sheetsNeeded(s) }))) : null,
    block('sc.contents', h('dl', {},
      ...fact('sc.exercise', exerciseName(s)),
      ...(about && about !== s.description ? fact('sc.how', about) : []),
      ...(store.isMix(s) ? mixFacts(s.mix).flatMap(([key, value]) => fact(key, value)) : []),
      ...fact('sc.distance', `${s.distance} m`),
      ...fact('sc.detection', t(DETECT_KEYS[s.detection])),
      ...(s.modes === 'solo' ? [] : fact('sc.positions', String(s.positions))),
      ...(s.place ? fact('sc.place', s.place) : []),
      ...(s.minutes ? fact('sc.minutes', String(s.minutes)) : []),
      ...(s.controlSheets.length ? fact('sc.controls', s.controlSheets.map((k) => (k ? String(k) : 'U')).join(', ')) : []),
      ...(s.notes ? fact('sc.notes', s.notes) : []))),
    block('sc.targets', targets, h('div', { class: 'sc-actions' }, ...printLinks.filter(Boolean))),
    block('sc.report', tx('p', REPORT_KEYS[s.report]),
      h('ul', { class: 'sc-tags sc-columns' }, ...columns.map((c) => tx('li', c, { class: 'sc-tag' })))));
}

function details(redraw, dialog) {
  const s = find(view.id);
  if (!s) { view.page = 'list'; return library(redraw); }
  const isReady = s.origin === 'ready';
  // Režīmi, kuros scenāriju var atvērt; pirmais ir tas, kurā programma ir tagad. Telefonā vadītāja vides nav.
  const phone = document.documentElement.classList.contains('phone');
  const now = currentRole() === 'instructor' ? 'leader' : 'solo';
  const fits = [now, now === 'solo' ? 'leader' : 'solo'].filter((mode) => !store.obstacles(s, mode).length && !(phone && mode === 'leader'));
  const openers = dialog ? [] : [
    fits[0] ? button('sc.use', () => openScenario(s, { mode: fits[0] }), { class: 'go', 'data-key': 'sc-use' }) : tx('button', 'sc.use', { type: 'button', disabled: true, 'data-key': 'sc-use' }),
    fits[1] ? button(OPEN_KEYS[fits[1]], () => openScenario(s, { mode: fits[1] }), { 'data-key': 'sc-use2' }) : null,
    fits.includes('solo') ? button('sc.try', () => openScenario(s, { mode: 'solo', trial: true }), { 'data-key': 'sc-try' }) : null];
  const where = fits[0] ? (fits[0] === 'solo' ? 'sc.opensSolo' : 'sc.opensLeader') : null;
  const copy = () => edit(store.copyOf(s, t('sc.copyName', { name: s.name })), true, redraw);
  return [
    button('sc.back', () => { view.page = 'list'; view.message = null; redraw(); }, { class: 'sc-back', 'data-key': 'sc-back' }),
    h('div', { class: 'sc-actions' },
      ...openers.filter(Boolean),
      isReady ? button('sc.ownCopy', copy, { 'data-key': 'sc-copy' }) : button('sc.edit', () => edit(s, false, redraw), { 'data-key': 'sc-edit' }),
      isReady ? null : button('sc.duplicate', () => {
        const saved = store.put(store.copyOf(s, t('sc.copyName', { name: s.name })));
        if (saved) { view.id = saved.id; say('sc.duplicated'); } else say('sc.imp.storage', {}, true);
        redraw();
      }, { 'data-key': 'sc-duplicate' }),
      button('sc.export', () => exportOne([s], s.name), { 'data-key': 'sc-export' }),
      isReady ? null : button('sc.delete', async () => {
        if (!await confirmBox('sc.deleteAsk', 'sc.delete', { name: s.name })) return;
        store.remove(s.id);
        if (store.draft()?.scenario.id === s.id) store.setDraft(null);
        view.page = 'list';
        say('sc.deleted');
        redraw();
      }, { 'data-key': 'sc-delete' })),
    dialog ? tx('p', 'mix.fromPage', { class: 'note' }) : where ? tx('p', where, { class: 'note' }) : null,
    isReady ? tx('p', 'sc.readyHint', { class: 'note' }) : tx('p', 'sc.dates', { class: 'note' }, { a: new Date(s.created).toLocaleDateString(getLang()), b: new Date(s.updated).toLocaleDateString(getLang()), v: s.rev }),
    preview(s),
    isReady ? null : scenarioResults(s)
  ];
}

function editor(redraw) {
  const d = store.draft();
  if (!d) { view.page = 'list'; return library(redraw); }
  const s = d.scenario;
  // Izvēloties jaukto, sāk ar gatavu paraugu.
  if (store.isMix(s) && !s.mix.parts.length) s.mix = store.blankMix().mix;
  const shown = h('div', {});
  const saved = d.isNew ? null : store.get(s.id);
  const state = h('p', { class: 'note', 'aria-live': 'polite' });
  // Melnrakstu glabā pēc katras izmaiņas, lai nekas nepazūd.
  const keep = (focus) => {
    store.setDraft({ scenario: s, isNew: d.isNew });
    put(state, saved && store.same(saved, store.clean(s)) ? 'sc.saved' : 'sc.unsaved');
    shown.replaceChildren(preview(store.clean(s)));
    if (focus) redraw(focus);
  };
  const input = (prop, attrs, area) => {
    const node = h(area ? 'textarea' : 'input', { ...(area ? { rows: 3 } : { type: 'text' }), 'data-key': `sc-${prop}`, ...attrs });
    node.value = s[prop] ?? '';
    node.addEventListener('input', () => { s[prop] = node.value; keep(); });
    return node;
  };
  const pick = (prop, values, label, number, again) => select(values, s[prop], label, { 'data-key': `sc-${prop}` }, (v) => { s[prop] = number ? Number(v) : v; keep(again && `sc-${prop}`); });
  const minutes = h('input', { type: 'number', min: 1, max: 600, inputmode: 'numeric', value: s.minutes ?? '', 'data-key': 'sc-minutes' });
  minutes.addEventListener('input', () => { s.minutes = minutes.value ? Math.round(Number(minutes.value)) : null; keep(); });
  const exercises = EXERCISES.filter((e) => !e.wip);

  const rows = h('ul', { class: 'studio-rows' }, ...s.targets.map((row, i) => h('li', {},
    select(PRINTABLE.map((p) => p.id), row.id, (id) => sheetById(id).name[getLang()], { 'data-key': `sc-target${i}`, 'aria-label': t('studio.target') }, (v) => { row.id = v; keep(); }),
    h('div', { class: 'studio-count' }, select(Array.from({ length: PER_TARGET }, (_, n) => n + 1), row.n, String, { 'data-key': `sc-count${i}`, 'aria-label': t('studio.count') }, (v) => { row.n = Number(v); keep(); })),
    button('sc.removeRow', () => { s.targets.splice(i, 1); keep('sc-addTarget'); }, { class: 'studio-drop' }))));

  const controls = h('div', { class: 'sc-checks' }, ...[0, ...PEOPLE, ...s.controlSheets.filter((k) => k > POSITIONS)].map((k) => {
    const box = h('input', { type: 'checkbox', checked: s.controlSheets.includes(k), 'data-key': `sc-ctl${k}` });
    box.addEventListener('change', () => { s.controlSheets = box.checked ? [...s.controlSheets, k].sort() : s.controlSheets.filter((x) => x !== k); keep(); });
    return h('label', {}, box, k ? t('studio.ctl.sheet', { n: k }) : t('studio.ctl.universal'));
  }));

  const commit = (asCopy) => {
    if (!store.clean(s).name) { say('sc.needName', {}, true); redraw('sc-name'); return; }
    const target = asCopy ? store.copyOf(s, store.clean(s).name === saved?.name ? t('sc.copyName', { name: s.name }) : s.name) : s;
    const out = store.put(target);
    if (!out) { say('sc.imp.storage', {}, true); redraw(); return; }
    store.setDraft(null);
    view.page = 'view';
    view.id = out.id;
    say('sc.savedDone');
    redraw();
  };

  const form = h('section', { class: 'studio-panel sc-form' }, tx('h2', d.isNew ? 'sc.newTitle' : 'sc.editTitle'),
    field('sc.name', input('name', { maxlength: store.LIMITS.name })),
    field('sc.description', input('description', { maxlength: store.LIMITS.text }, true)),
    field('sc.category', pick('category', store.CATEGORIES, (v) => t(CAT_KEYS[v]))),
    store.isMix(s) ? null : field('sc.modes', pick('modes', store.MODES, (v) => t(MODE_KEYS[v]), false, true)),
    field('sc.exercise', pick('exercise', [...new Set([MIX_ID, ...exercises.map((e) => e.id), s.exercise])], (id) => (id === MIX_ID ? t('ex.mix') : id === 'custom' ? t('sc.custom') : exercises.some((e) => e.id === id) ? names(exercise(id)) : id), false, true)),
    store.isMix(s) ? mixEditor(s.mix, keep) : null,
    s.exercise === 'custom' ? field('sc.shots', pick('shots', Array.from({ length: 100 }, (_, i) => i + 1), String, true)) : null,
    field('sc.distance', pick('distance', DISTANCES, (v) => `${v} m`, true)),
    field('sc.detection', pick('detection', store.DETECTION, (v) => t(DETECT_KEYS[v]))),
    store.isMix(s) || s.modes === 'solo' ? null : field('sc.positions', pick('positions', Array.from({ length: store.MAX_POSITIONS }, (_, i) => i + 1), String, true)),
    ...(store.isMix(s) ? [] : [tx('h3', 'sc.targets'), rows]),
    store.isMix(s) ? null : button('studio.add', () => { s.targets.push({ id: (PRINTABLE.find((p) => !s.targets.some((r) => r.id === p.id)) || PRINTABLE[0]).id, n: 1 }); keep(`sc-target${s.targets.length - 1}`); }, { 'data-key': 'sc-addTarget', disabled: s.targets.length >= PRINTABLE.length }),
    tx('h3', 'sc.controls'), controls,
    tx('h3', 'sc.admin'),
    field('sc.place', input('place', { maxlength: store.LIMITS.short })),
    field('sc.minutes', minutes),
    field('sc.report', pick('report', store.REPORTS, (v) => t(REPORT_KEYS[v]))),
    field('sc.notes', input('notes', { maxlength: store.LIMITS.text }, true)),
    tx('p', 'sc.noPersonal', { class: 'note' }),
    state,
    h('div', { class: 'sc-actions' },
      button('sc.save', () => commit(false), { class: 'go', 'data-key': 'sc-save' }),
      d.isNew ? null : button('sc.saveCopy', () => commit(true), { 'data-key': 'sc-saveCopy' }),
      button('sc.discard', async () => {
        const clean = saved && store.same(saved, store.clean(s));
        if (!clean && !await confirmBox('sc.dropDraft', 'sc.drop', { name: s.name || t('sc.untitled') })) return;
        store.setDraft(null);
        view.page = d.isNew ? 'list' : 'view';
        view.id = s.id;
        redraw();
      }, { 'data-key': 'sc-discard' })));

  keep();
  return [
    button('sc.back', () => { view.page = 'list'; view.message = null; redraw(); }, { class: 'sc-back', 'data-key': 'sc-back' }),
    form,
    h('section', { class: 'studio-panel' }, shown)
  ];
}

export function scenarioPanel({ redraw, dialog = false }) {
  const pages = { list: library, view: details, edit: editor };
  const nodes = pages[view.page](redraw, dialog);
  const m = view.message;
  const note = m && tx('p', m.key, { class: m.bad ? 'sc-msg bad' : 'sc-msg', role: 'status' }, m.params);
  view.message = null;
  return [note, ...nodes].filter(Boolean);
}
