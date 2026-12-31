// Studio: jauktā vingrinājuma sastāvs. Katrai daļai vingrinājums, šāvienu skaits vai punkti un laika limits.
import { LIMIT, ORDERS, PARTS, POINTS, cleanPart, mixable, windowsOf } from '../drills/mix.js';
import { partName } from '../drills/mixView.js';
import { put, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { sheetNames } from '../targets/sheetWatch.js';

const ORDER_KEYS = { together: 'mix.order.together', turns: 'mix.order.turns' };
const START_KEYS = { signals: 'mix.start.count', nejauss: 'mix.start.random' };
const tx = (tag, key, attrs, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const field = (key, control) => h('label', { class: 'sc-field' }, tx('span', key), control);
const select = (values, value, label, attrs, onChange) => {
  const node = h('select', attrs, ...values.map((v) => h('option', { value: v, selected: v === value }, label(v))));
  node.addEventListener('change', () => onChange(node.value));
  return node;
};
const hasMemory = (mix) => mix.parts.some((p) => p.exercise === 'memory');
const short = (id) => (id === 'custom' ? t('mix.precisionAny') : t(`ex.${id}`));

// keep(fokuss): saglabā melnrakstu un pārzīmē.
export function mixEditor(mix, keep) {
  const { at, sheets } = windowsOf(mix);
  const number = (part, key, i, min, max, attrs = {}) => {
    const node = h('input', { type: 'number', min, max, inputmode: 'numeric', 'data-key': `mix-${key}${i}`, value: part[key] ?? '', ...attrs });
    node.addEventListener('change', () => {
      const v = Math.round(Number(node.value));
      part[key] = !node.value && key === 'seconds' ? null : Math.min(max, Math.max(min, v || min));
      keep(`mix-${key}${i}`);
    });
    return node;
  };
  const move = (i, by, key, label, sign) => {
    const b = h('button', { type: 'button', 'data-key': `${key}${i}`, 'aria-label': t(label), title: t(label), disabled: !mix.parts[i + by] }, sign);
    b.addEventListener('click', () => { [mix.parts[i], mix.parts[i + by]] = [mix.parts[i + by], mix.parts[i]]; keep(`${key}${i + by}`); });
    return b;
  };
  const rows = mix.parts.map((part, i) => {
    const drop = h('button', { type: 'button', 'data-key': `mix-drop${i}`, 'aria-label': t('sc.removeRow'), title: t('sc.removeRow'), disabled: mix.parts.length <= PARTS.min }, '✕');
    drop.addEventListener('click', () => { mix.parts.splice(i, 1); keep('mix-add'); });
    return h('li', { class: 'mix-part' },
      h('div', { class: 'mix-part-head' }, h('b', {}, `${i + 1}. ${partName(part.exercise, part.shots)}`), move(i, -1, 'mix-up', 'mix.up', '↑'), move(i, 1, 'mix-down', 'mix.down', '↓'), drop),
      field('sc.exercise', select(mixable(), part.exercise, short, { 'data-key': `mix-exercise${i}` }, (id) => { mix.parts[i] = cleanPart({ exercise: id }); keep(`mix-exercise${i}`); })),
      part.exercise === 'custom' ? null : tx('p', `ex.${part.exercise}About`, { class: 'note' }),
      h('div', { class: 'mix-numbers' },
        part.shots === null ? null : field('sc.shots', number(part, 'shots', i, 1, 100)),
        part.points === null ? null : field('mix.points.each', select(POINTS, part.points, String, { 'data-key': `mix-points${i}` }, (v) => { part.points = Number(v); keep(`mix-points${i}`); })),
        field('mix.seconds', number(part, 'seconds', i, 1, LIMIT, { placeholder: t('mix.noLimit') }))),
      tx('p', 'mix.partSheet', { class: 'note' }, { n: at[i] + 1, name: sheetNames(sheets[at[i]]) }));
  });
  const add = tx('button', 'mix.add', { type: 'button', 'data-key': 'mix-add', disabled: mix.parts.length >= PARTS.max });
  add.addEventListener('click', () => {
    const free = ['custom', 'memory', 'hostage', 'zones', 'dots', 'find'].find((id) => !mix.parts.some((p) => p.exercise === id));
    mix.parts.push(cleanPart({ exercise: free }));
    keep(`mix-exercise${mix.parts.length - 1}`);
  });
  return h('div', { class: 'mix-editor' },
    field('mix.order', select(ORDERS, mix.order, (v) => t(ORDER_KEYS[v]), { 'data-key': 'mix-order' }, (v) => { mix.order = v; keep('mix-order'); })),
    tx('p', mix.order === 'turns' ? 'mix.turnsHint' : 'mix.togetherHint', { class: 'note' }),
    hasMemory(mix) ? tx('p', 'mix.memoryHint', { class: 'note' })
      : field('mix.start', select(Object.keys(START_KEYS), mix.start, (v) => t(START_KEYS[v]), { 'data-key': 'mix-start' }, (v) => { mix.start = v; keep('mix-start'); })),
    tx('h3', 'mix.parts'), h('ol', { class: 'mix-parts' }, ...rows), add);
}

// Priekšskatījumam: [teksta atslēga, vērtība].
export function mixFacts(mix) {
  return [['mix.order', t(ORDER_KEYS[mix.order])], ['mix.start', t(hasMemory(mix) ? 'mix.start.memory' : START_KEYS[mix.start])],
    ['mix.parts', mix.parts.map((p, i) => `${i + 1}. ${[partName(p.exercise, p.shots), p.shots && p.exercise !== 'custom' ? t('mix.shotsN', { n: p.shots }) : '',
      p.points ? t('mix.eachN', { n: p.points }) : '', p.seconds ? `${p.seconds} s` : t('mix.noLimit')].filter(Boolean).join(' · ')}`).join('\n')]];
}
