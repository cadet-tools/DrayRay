// Mērķu bibliotēka: visas drukas lapas, komplekta lielums un ieteikums vingrinājumam.
import { TARGET_CONFIG } from '../config.js';
import { EXERCISES } from '../exercises.js';
import { drill } from '../drills/catalog.js';
import { getLang, put, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { markChoice } from '../dom.js';
import { SHEETS, sheetById } from '../targets/catalog.js';
import { sheetHtml } from '../targets/sheet.js';

const SETS = TARGET_CONFIG.targets.length;
// Izvēles paliek, kamēr programma atvērta.
const chosen = { copies: SETS, exercise: 'p5', sheet: null };

// Vingrinājums ar savu zonu lapu iesaka to; pārējiem lapas, ko vērtē pēc gredzeniem.
const recommended = (id) => {
  const d = drill(id);
  if (d?.sheet) return d.sheet;
  return d && (d.rule === 'atrums' || d.rule === 'jaukts' || d.id === 'timed') ? 'silhouette-rings' : 'rings';
};
// Cik dažādu mērķu vingrinājumam vajag: duelī pa vienam dalībniekam (2–4).
const needed = (id) => {
  const d = drill(id);
  if (d?.duel) return { n: null, key: 'lib.needDuel' };
  return { n: d?.targets.count || 1, key: 'lib.need' };
};

const tx = (tag, key, params, attrs = {}) => { const node = h(tag, attrs); put(node, key, params); return node; };
const preview = (sheet) => {
  const node = h('div', { class: 'lib-preview', 'aria-hidden': 'true' });
  node.innerHTML = sheetHtml(sheet, sheet.scoring === 'control' ? 0 : 1, getLang(), 'assets', true);
  return node;
};
const copiesOf = (sheet) => (sheet.scoring === 'control' ? 1 : chosen.copies);
const printLink = (sheet) => {
  const a = h('a', { class: 'btn-link lib-print', href: `targets/generator.html?t=${sheet.id}&n=${copiesOf(sheet)}&print=1`, target: '_blank', rel: 'noopener', 'data-sheet': sheet.id });
  put(a, 'lib.print', { n: copiesOf(sheet) });
  return a;
};

export function targetsView() {
  const root = h('div', { class: 'lib' });
  const draw = (focus) => {
    const name = (s) => s.name[getLang()];
    const copies = h('div', { class: 'choices lib-copies', role: 'group', 'aria-label': t('lib.copies') },
      ...Array.from({ length: SETS }, (_, i) => h('button', { type: 'button', 'data-v': i + 1 }, String(i + 1))));
    markChoice(copies, 'v', chosen.copies);
    copies.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      chosen.copies = Number(b.dataset.v);
      draw(`.lib-copies [data-v="${chosen.copies}"]`);
    });

    const exercises = h('select', { id: 'libExercise' }, ...EXERCISES.map((e) => h('option', { value: e.id }, e.id === 'custom' ? t('ex.custom') : t(`ex.${e.id}`))));
    exercises.value = chosen.exercise;
    exercises.addEventListener('change', () => { chosen.exercise = exercises.value; chosen.sheet = null; draw('#libExercise'); });
    const pick = chosen.sheet || recommended(chosen.exercise);
    const sheets = h('select', { id: 'libSheet' }, ...SHEETS.filter((s) => s.scoring !== 'control').map((s) => h('option', { value: s.id }, name(s))));
    sheets.value = pick;
    sheets.addEventListener('change', () => { chosen.sheet = sheets.value; draw('#libSheet'); });
    const need = needed(chosen.exercise);
    const short = need.n > chosen.copies;

    const card = (sheet) => h('li', { class: 'lib-card', 'data-sheet': sheet.id }, preview(sheet),
      h('h3', {}, name(sheet)), h('p', {}, sheet.about[getLang()]),
      sheet.scoring === 'zones' ? h('p', { class: 'lib-note' }, tx('span', 'lib.zonesNote')) : null,
      sheet.scoring === 'control' ? h('p', { class: 'lib-note' }, tx('span', 'lib.controlNote')) : null,
      printLink(sheet));

    root.replaceChildren(
      tx('p', 'lib.intro'),
      h('div', { class: 'lib-row' }, tx('span', 'lib.copies', null, { class: 'lib-label' }), copies),
      h('section', { class: 'lib-exercise' }, tx('h2', 'lib.forExercise'),
        h('label', {}, tx('span', 'lib.exercise'), exercises),
        h('label', {}, tx('span', 'print.target'), sheets),
        tx('p', need.key, { n: need.n }, { class: short ? 'lib-note bad' : 'lib-note' }),
        printLink(sheetById(pick))),
      tx('h2', 'lib.all'),
      h('ul', { class: 'lib-grid' }, ...SHEETS.map(card)));
    if (focus) root.querySelector(focus)?.focus();
  };
  draw();
  return [root];
}
