// Analīzes bloks rezultātā un vēsturē. Rāda grupas raksturu un iespējamos iemeslus.
import { TARGET_CONFIG } from '../config.js';
import { num, put } from '../i18n.js';
import { h } from '../shell/dom.js';
import { analyseGroup } from './group.js';

const KEY = 'dryray_hand';
const hand = () => { try { return localStorage.getItem(KEY) === 'left' ? 'left' : 'right'; } catch (_) { return 'right'; } };

const line = (tag, key, params, attrs = {}) => { const n = h(tag, attrs); put(n, key, params); return n; };

const title = (r) => {
  if (r.state === 'few') return ['an.few'];
  if (r.shape === 'scattered') return ['an.scattered'];
  if (r.sector) return [`an.${r.shape === 'tight' ? 'tight' : 'group'}.${r.sector}`];
  return [{ tight: 'an.centred', horizontal: 'an.horizontal', vertical: 'an.vertical', normal: 'an.around' }[r.shape]];
};

// Rezultātā tā ir atvērta. remember: paša šāvēja rezultātā izvēlēto roku atceras; vadītāja skatā
// izvēle attiecas tikai uz šo vienu bloku.
export function analysisView(shots, { open = true, remember = true } = {}) {
  const node = h('details', { class: 'analysis', open });
  let own = null;
  const draw = () => {
    const side = own || hand();
    const r = analyseGroup(shots, TARGET_CONFIG, side);
    const summary = h('summary', {}, line('span', 'an.title', {}, { class: 'an-label' }), line('b', ...title(r)));
    const body = [];
    if (r.state === 'few') body.push(line('p', 'an.need', { min: r.count + r.need, n: r.need }));
    else {
      body.push(line('p', 'an.facts', { n: r.count, off: num(r.offset, 1), spread: num(r.spread, 1) }, { class: 'hint' }));
      if (r.early) body.push(line('p', 'an.early', {}, { class: 'hint' }));
      for (const s of r.seen) body.push(line('p', `an.seen.${s}`, {}, { class: 'an-seen' }));
      if (r.causes.length) {
        body.push(line('p', 'an.likely', {}, { class: 'hint' }),
          h('ol', { class: 'an-causes' }, ...r.causes.map((c, i) => h('li', { class: i ? null : 'top' },
            line('b', `an.c.${c}`), line('span', `an.why.${c}`),
            h('p', {}, line('em', 'an.advice'), line('span', `an.fix.${c}`)),
            h('p', {}, line('em', 'an.drill'), line('span', `an.drill.${c}`))))));
      } else body.push(line('p', r.shape === 'tight' ? 'an.good' : 'an.none'));
      if (r.outliers) body.push(line('p', 'an.outliers', { n: r.outliers }, { class: 'hint' }));
      const pick = (value) => {
        const b = line('button', `an.${value}`, {}, { type: 'button', class: side === value ? 'on' : null, 'aria-pressed': String(side === value) });
        b.addEventListener('click', () => {
          own = value;
          if (remember) try { localStorage.setItem(KEY, value); } catch (_) { /* paliek šajā skatā */ }
          draw();
          node.querySelector(`[aria-pressed="true"]`)?.focus();
        });
        return b;
      };
      body.push(h('div', { class: 'an-hand', role: 'group' }, pick('right'), pick('left')));
    }
    node.replaceChildren(summary, ...body);
  };
  draw();
  return node;
}
