// Studio: jauktā vingrinājuma sastāvs. Katrai daļai vingrinājums, šāvienu skaits vai punkti un laika limits.
import { LIMIT, ORDERS, PARTS, POINTS, cleanPart, isCourse, maxParts, mixable, windowsOf } from '../drills/mix.js';
import { PENALTY } from '../drills/trase.js';
import { partName } from '../drills/mixView.js';
import { put, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { sheetNames } from '../targets/sheetWatch.js';

const ORDER_KEYS = { together: 'mix.order.together', turns: 'mix.order.turns', course: 'trase.order' };
const ORDER_HINTS = { together: 'mix.togetherHint', turns: 'mix.turnsHint', course: 'trase.hint' };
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
  const { at, sheets } = windowsOf(mix), course = isCourse(mix);
  // Trasē stacijas laikā ietilpst arī pāreja, tāpēc vingrinājuma paša limitu neliek.
  const fresh = (id) => cleanPart({ exercise: id, ...(course ? { seconds: null } : {}) });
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
      field('sc.exercise', select(mixable(), part.exercise, short, { 'data-key': `mix-exercise${i}` }, (id) => { mix.parts[i] = fresh(id); keep(`mix-exercise${i}`); })),
      part.exercise === 'custom' ? null : tx('p', `ex.${part.exercise}About`, { class: 'note' }),
      h('div', { class: 'mix-numbers' },
        part.shots === null ? null : field('sc.shots', number(part, 'shots', i, 1, 100)),
        part.points === null ? null : field('mix.points.each', select(POINTS, part.points, String, { 'data-key': `mix-points${i}` }, (v) => { part.points = Number(v); keep(`mix-points${i}`); })),
        field(course ? 'trase.seconds' : 'mix.seconds', number(part, 'seconds', i, 1, LIMIT, { placeholder: t('mix.noLimit') }))),
      tx('p', 'mix.partSheet', { class: 'note' }, { n: at[i] + 1, name: sheetNames(sheets[at[i]]) }));
  });
  const add = tx('button', course ? 'trase.add' : 'mix.add', { type: 'button', 'data-key': 'mix-add', disabled: mix.parts.length >= maxParts(mix.order) });
  add.addEventListener('click', () => {
    const free = ['custom', 'memory', 'hostage', 'zones', 'dots', 'find'].find((id) => !mix.parts.some((p) => p.exercise === id));
    mix.parts.push(fresh(free || 'custom'));
    keep(`mix-exercise${mix.parts.length - 1}`);
  });
  const penalty = h('input', { type: 'number', min: 0, max: PENALTY.max, inputmode: 'numeric', 'data-key': 'trase-penalty', value: mix.penalty ?? PENALTY.usual });
  penalty.addEventListener('change', () => { mix.penalty = penalty.value === '' ? PENALTY.usual : Math.min(PENALTY.max, Math.max(0, Math.round(Number(penalty.value)) || 0)); keep('trase-penalty'); });
  const orders = select(ORDERS, mix.order, (v) => t(ORDER_KEYS[v]), { 'data-key': 'mix-order' }, (v) => { mix.order = v; if (isCourse(mix)) mix.penalty ??= PENALTY.usual; else delete mix.penalty; keep('mix-order'); });
  // Jauktajam ir mazāk daļu: lai stacijas nepazustu, vispirms jānoņem liekās.
  [...orders.options].forEach((o) => { o.disabled = mix.parts.length > maxParts(o.value); });
  return h('div', { class: 'mix-editor' },
    field('mix.order', orders),
    tx('p', ORDER_HINTS[mix.order], { class: 'note' }),
    course ? field('trase.penaltyEach', penalty) : null,
    hasMemory(mix) ? tx('p', 'mix.memoryHint', { class: 'note' })
      : field('mix.start', select(Object.keys(START_KEYS), mix.start, (v) => t(START_KEYS[v]), { 'data-key': 'mix-start' }, (v) => { mix.start = v; keep('mix-start'); })),
    tx('h3', course ? 'trase.stations' : 'mix.parts'), h('ol', { class: 'mix-parts' }, ...rows), add);
}

// Priekšskatījumam: [teksta atslēga, vērtība].
export function mixFacts(mix) {
  const course = isCourse(mix);
  return [['mix.order', t(ORDER_KEYS[mix.order])], ...(course ? [['trase.penalty', t('trase.perError', { s: mix.penalty })]] : []), ['mix.start', t(hasMemory(mix) ? 'mix.start.memory' : START_KEYS[mix.start])],
    [course ? 'trase.stations' : 'mix.parts', mix.parts.map((p, i) => `${i + 1}. ${[partName(p.exercise, p.shots), p.shots && p.exercise !== 'custom' ? t('mix.shotsN', { n: p.shots }) : '',
      p.points ? t('mix.eachN', { n: p.points }) : '', p.seconds ? `${p.seconds} s` : t('mix.noLimit')].filter(Boolean).join(' · ')}`).join('\n')]];
}
