// Studio sadaļa „Vadības lapas”: kā tās darbojas (zīmējums un soļi), katras lapas darbības apgabals un druka.
import { CONTROL_SHEETS, applies, controlScope, setControlScope } from '../control/scope.js';
import { getLang, put, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { sheetById } from '../targets/catalog.js';
import { sheetHtml } from '../targets/sheet.js';

const PEOPLE = [1, 2, 3, 4];
const picked = new Set([0]); // drukai atzīmētās lapas

const tx = (tag, key, attrs, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const wip = (key) => h('p', { class: 'note' }, tx('span', 'common.wip', { class: 'wip' }), ' ', tx('span', key));
const print = (list) => window.open(`targets/generator.html?c=${list.join(',')}&print=1`, '_blank');
const sheetName = (k) => (k ? t('studio.ctl.sheet', { n: k }) : t('studio.ctl.universal'));

function sheetPicture(k) {
  const node = h('div', { class: 'studio-sheet', role: 'img', 'aria-label': sheetName(k) });
  // Zīmējums nāk tikai no programmas kataloga, ne no lietotāja ievades.
  node.innerHTML = sheetHtml(sheetById('control'), k, getLang(), './assets', true);
  return node;
}

// Kā izskatīsies logi: katram dalībniekam savs mērķis un lodziņš ar lapām, kas uz viņu darbojas.
function rangeDiagram(participant) {
  return h('ul', { class: 'studio-range' }, ...PEOPLE.map((p) => {
    const mine = CONTROL_SHEETS.filter((k) => applies(k, p));
    return h('li', { class: p === participant ? 'on' : false },
      tx('b', 'person.n', {}, { n: p }),
      h('div', { class: 'studio-window' },
        h('div', { class: 'studio-inset' }, ...mine.map((k) => h('span', {}, k ? String(k) : 'U'))),
        h('div', { class: 'studio-mini-target', 'aria-hidden': 'true' })),
      h('small', {}, mine.map(sheetName).join(', ')));
  }));
}

// Tveršanas lauks ap mērķi ar izgriezumu ap vadības lapu.
function cutDiagram() {
  const node = h('div', { class: 'studio-cut', role: 'img', 'aria-label': t('studio.ctl.cutAlt') });
  node.innerHTML = '<svg viewBox="0 0 320 180" width="100%"><rect width="320" height="180" fill="#0a0d0e"/>'
    + '<polygon points="16,14 196,14 196,66 304,66 304,166 16,166" fill="#35c48622" stroke="#35c486" stroke-width="2" stroke-dasharray="7 5"/>'
    + '<rect x="70" y="40" width="80" height="112" fill="#c0c0c0"/><circle cx="110" cy="96" r="30" fill="none" stroke="#222" stroke-width="2"/><circle cx="110" cy="96" r="13" fill="#222"/>'
    + '<rect x="212" y="14" width="66" height="44" fill="#c0c0c0"/><rect x="218" y="22" width="24" height="28" fill="#888"/><rect x="248" y="22" width="24" height="28" fill="#888"/></svg>';
  return node;
}

export function controlPanel({ participant, redraw }) {
  const context = participant
    ? tx('p', 'studio.ctl.fromWindow', { class: 'studio-context' }, { n: participant })
    : tx('p', 'studio.ctl.common', { class: 'studio-context' });

  const rows = CONTROL_SHEETS.map((k) => {
    const check = h('input', { type: 'checkbox', id: `ctlPrint${k}`, checked: picked.has(k), 'data-key': `ctl-check${k}` });
    check.addEventListener('change', () => { if (check.checked) picked.add(k); else picked.delete(k); redraw(`ctl-check${k}`); });
    const scope = controlScope(k);
    let target;
    if (!k) target = tx('span', 'studio.ctl.all', { class: 'studio-scope' });
    else {
      target = h('select', { class: 'studio-scope', 'data-key': `ctl-scope${k}`, 'aria-label': `${sheetName(k)}: ${t('studio.ctl.scope')}` },
        h('option', { value: 'all', selected: scope === 'all' }, t('studio.ctl.all')),
        ...PEOPLE.map((p) => h('option', { value: p, selected: scope === p }, t('studio.ctl.only', { n: p }))));
      target.addEventListener('change', () => { setControlScope(k, target.value === 'all' ? 'all' : Number(target.value)); redraw(`ctl-scope${k}`); });
    }
    const here = participant && applies(k, participant);
    return h('li', { class: here ? 'on' : false },
      sheetPicture(k),
      h('div', {},
        h('label', { for: `ctlPrint${k}` }, check, h('b', {}, sheetName(k))),
        target,
        here ? tx('small', 'studio.ctl.hereToo', {}, { n: participant }) : null));
  });

  const go = tx('button', 'studio.print', { type: 'button', class: 'go', 'data-key': 'ctl-print', disabled: !picked.size });
  go.addEventListener('click', () => print([...picked].sort()));

  return [
    context,
    h('section', { class: 'studio-panel' }, tx('h2', 'studio.ctl.how'),
      h('ol', {}, ...['studio.ctl.step1', 'studio.ctl.step2', 'studio.ctl.step3'].map((key) => tx('li', key))),
      rangeDiagram(participant), cutDiagram(), tx('p', 'studio.ctl.cutHint', { class: 'note' }),
      wip('studio.ctl.wip')),
    h('section', { class: 'studio-panel' }, tx('h2', 'studio.ctl.sheets'),
      h('ul', { class: 'studio-ctl' }, ...rows), go)
  ];
}
