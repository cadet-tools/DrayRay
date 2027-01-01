// DRYRAY Studio. Pirmā daļa: mērķu sagatavošana drukai (mērķis, daudzums, numuri).
// Izvēli patur tikai atvērtajā lapā; neko nesaglabā un nekur nesūta.
import { getLang, put, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { controlPanel } from './control.js';
import { scenarioPanel } from './scenarios.js';
import { settingsPanel, windowOf } from './settings.js';
import { BASE_TARGETS, MAX_SETS } from '../targets/codes.js';
import { sheetById } from '../targets/catalog.js';
import { PER_TARGET, PRINTABLE, clamp, libraryRows, nextNumber, orderPages, orderQuery } from '../targets/order.js';
import { sheetHtml } from '../targets/sheet.js';

// Cik komplektus programma šobrīd atpazīst kamerā.
const KNOWN = BASE_TARGETS.length;

const rows = [{ id: 'rings', n: 4 }];
let from = 0; // 0: vēl nav izvēlēts, piedāvā nākamo
let copies = 1; // visas bibliotēkas drukai: cik no katra mērķa
let tab = 'scenarios';

const tx = (tag, key, attrs, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const print = (list, start) => window.open(`targets/generator.html?${orderQuery(list, start)}&print=1`, '_blank');
const repeats = (pages) => new Set(pages.map((p) => p.n)).size < pages.length;

// Daudzumus un sākuma numuru notur robežās.
function fit() {
  if (!from) from = nextNumber();
  from = clamp(from, 1, MAX_SETS);
  copies = clamp(copies, 1, PER_TARGET);
  rows.forEach((r) => { r.n = clamp(r.n, 1, PER_TARGET); });
}

// participant: loga numurs, no kura Studio atvērts; bez tā rāda kopīgo skatu.
// dialog: atvērts virs treniņa; tad citu treniņu no tā nesāk.
export function studioView({ participant = 0, dialog = false } = {}) {
  const root = h('div', { class: 'studio' });
  const lang = getLang();
  // No treniņa loga vispirms rāda šī loga iestatījumus.
  if (participant) tab = windowOf(participant) ? 'settings' : 'control';
  let scope = 'window';

  // Pēc izmaiņas pārzīmē un atgriež fokusu uz to pašu vadīklu.
  const draw = (focus) => {
    fit();
    const pages = orderPages(rows, from);
    const list = h('ul', { class: 'studio-rows' }, ...rows.map((row, i) => {
      const pick = h('select', { 'data-key': `id${i}`, 'aria-label': t('studio.target') },
        ...PRINTABLE.map((s) => h('option', { value: s.id, selected: s.id === row.id }, s.name[lang])));
      pick.addEventListener('change', () => { row.id = pick.value; draw(`id${i}`); });
      const count = h('input', { type: 'number', min: 1, max: PER_TARGET, inputmode: 'numeric', value: row.n, 'data-key': `n${i}`, 'aria-label': t('studio.count') });
      count.addEventListener('change', () => { row.n = count.value; draw(`n${i}`); });
      const step = (d, key, label, sign) => {
        const b = h('button', { type: 'button', 'data-key': `${key}${i}`, 'aria-label': t(label), disabled: d < 0 ? row.n <= 1 : row.n >= PER_TARGET }, sign);
        b.addEventListener('click', () => { row.n += d; draw(`${key}${i}`); });
        return b;
      };
      const drop = h('button', { type: 'button', class: 'studio-drop', 'aria-label': t('studio.remove'), title: t('studio.remove'), disabled: rows.length < 2 }, '✕');
      drop.addEventListener('click', () => { rows.splice(i, 1); draw('add'); });
      return h('li', {}, pick, h('div', { class: 'studio-count' }, step(-1, 'less', 'studio.less', '−'), count, step(1, 'more', 'studio.more', '+')), drop);
    }));

    const add = tx('button', 'studio.add', { type: 'button', 'data-key': 'add', disabled: rows.length >= PRINTABLE.length });
    add.addEventListener('click', () => {
      const next = PRINTABLE.find((s) => !rows.some((r) => r.id === s.id)) || PRINTABLE[0];
      rows.push({ id: next.id, n: 1 });
      draw(`id${rows.length - 1}`);
    });

    const start = h('input', { type: 'number', id: 'studioFrom', min: 1, max: MAX_SETS, inputmode: 'numeric', value: from, 'data-key': 'from' });
    start.addEventListener('change', () => { from = start.value; draw('from'); });
    const startLabel = tx('label', 'studio.from', { for: 'studioFrom' });

    const go = tx('button', 'studio.print', { type: 'button', class: 'go', 'data-key': 'print' });
    go.addEventListener('click', () => print(rows, from));
    const wraps = repeats(pages);
    const sum = tx('p', wraps || pages[pages.length - 1].n < from ? 'studio.sheets' : 'studio.sum', { class: 'studio-sum', 'aria-live': 'polite' }, { n: pages.length, a: from, b: pages[pages.length - 1].n });

    // Visa bibliotēka uzreiz, no katra mērķa izvēlētais daudzums.
    const whole = orderPages(libraryRows(copies));
    const each = h('select', { id: 'studioCopies', 'data-key': 'copies' }, ...Array.from({ length: PER_TARGET }, (_, i) => h('option', { value: i + 1, selected: i + 1 === copies }, String(i + 1))));
    each.addEventListener('change', () => { copies = each.value; draw('copies'); });
    const all = tx('button', 'studio.printAll', { type: 'button', 'data-key': 'printAll' });
    all.addEventListener('click', () => print(libraryRows(copies), 1));
    const library = h('section', { class: 'studio-panel' }, tx('h2', 'studio.library'),
      h('div', { class: 'studio-from' }, tx('label', 'studio.copies', { for: 'studioCopies' }), each),
      tx('p', 'studio.sheets', { class: 'studio-sum', 'aria-live': 'polite' }, { n: whole.length }), all,
      ...[repeats(whole) && tx('p', 'studio.repeats', { class: 'note' })].filter(Boolean));

    const wip = (key, params) => h('p', { class: 'note' }, tx('span', 'common.wip', { class: 'wip' }), ' ', tx('span', key, {}, params));
    const notes = [
      tx('p', 'studio.hint', { class: 'note' }),
      wraps && tx('p', 'studio.repeats', { class: 'note' }),
      pages.some((p) => p.n > KNOWN) && wip('studio.over', { n: KNOWN }),
      pages.some((p) => sheetById(p.id).scoring === 'zones') && tx('p', 'studio.zones', { class: 'note' })
    ].filter(Boolean);

    const preview = h('ul', { class: 'studio-preview' }, ...pages.map((p) => {
      const sheet = h('div', { class: 'studio-sheet', role: 'img', 'aria-label': `${p.n}. ${sheetById(p.id).name[lang]}` });
      // Zīmējums nāk tikai no programmas kataloga, ne no lietotāja ievades.
      sheet.innerHTML = sheetHtml(sheetById(p.id), p.n, lang, './assets', true);
      return h('li', {}, sheet, h('span', {}, `${p.n}. ${sheetById(p.id).name[lang]}`));
    }));

    const soon = h('ul', { class: 'studio-soon' }, ...['studio.drills', 'studio.courses', 'studio.events'].map((key) => h('li', {}, tx('span', key), tx('span', 'common.wip', { class: 'wip' }))));

    const tabs = h('div', { class: 'choices studio-tabs', role: 'group', 'aria-label': t('studio.sections') }, ...[['scenarios', 'studio.tabScenarios'], ['targets', 'studio.tabTargets'], ['control', 'studio.tabControl'], ['settings', 'studio.tabSettings']].map(([name, key]) => {
      const b = tx('button', key, { type: 'button', 'data-key': `tab-${name}`, 'aria-pressed': String(tab === name), class: tab === name ? 'on' : false });
      b.addEventListener('click', () => { tab = name; draw(`tab-${name}`); });
      return b;
    }));
    if (tab === 'scenarios') {
      root.replaceChildren(tabs, ...scenarioPanel({ redraw: draw, dialog }));
      focusKey(focus);
      return;
    }
    if (tab === 'control') {
      root.replaceChildren(tabs, ...controlPanel({ participant, redraw: draw }));
      focusKey(focus);
      return;
    }

    if (tab === 'settings') {
      root.replaceChildren(tabs, ...settingsPanel({ participant, scope, dialog, redraw: draw, setScope: (v) => { scope = v; }, toControl: () => { tab = 'control'; draw('tab-control'); } }));
      focusKey(focus);
      return;
    }

    root.replaceChildren(tabs,
      h('section', { class: 'studio-panel' }, tx('h2', 'studio.targets'), list, add,
        h('div', { class: 'studio-from' }, startLabel, start), sum, go, ...notes),
      library,
      h('section', {}, tx('h2', 'studio.preview'), preview),
      h('section', {}, tx('h2', 'studio.soon'), soon));
    focusKey(focus);
  };
  const focusKey = (key) => {
    const node = key && root.querySelector(`[data-key="${key}"]`);
    if (node && !node.disabled) node.focus({ preventScroll: true });
  };
  draw();
  return [root];
}
