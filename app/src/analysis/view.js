// Analīzes bloks rezultātā un vēsturē. Rāda grupas raksturu un iespējamos iemeslus.
import { TARGET_CONFIG } from '../config.js';
import { num, put } from '../i18n.js';
import { h } from '../shell/dom.js';
import { analyseGroup } from './group.js';
import { targetSvg } from '../flow/targetSvg.js';

// Pierādījums: tie paši trāpījumi mērķī, grupas vidus, izkliedes aplis un nobīde no centra.
function evidence(shots, r) {
  const svg = targetSvg(TARGET_CONFIG, '');
  svg.setShots(shots);
  const { ringStep, targetAspect } = TARGET_CONFIG;
  const x = 500 + r.centre.x * ringStep * 1000, y = 500 + r.centre.y * ringStep * 1000;
  const mark = (tag, attrs) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };
  svg.append(mark('circle', { cx: x, cy: y, r: Math.max(24, r.spread * ringStep * 1000), class: 'an-spread' }),
    mark('line', { x1: 500, y1: 500, x2: x, y2: y, class: 'an-off' }),
    mark('path', { d: `M${x - 22} ${y}H${x + 22}M${x} ${y - 22}V${y + 22}`, class: 'an-mid' }));
  svg.zoomable?.();
  const legend = h('p', { class: 'an-legend' }, line('span', 'an.legend.shots', {}, { class: 'shots' }), line('span', 'an.legend.mid', {}, { class: 'mid' }),
    line('span', 'an.legend.spread', {}, { class: 'spread' }), line('span', 'an.legend.off', {}, { class: 'off' }));
  return h('figure', { class: 'an-target' }, svg, legend);
}

const KEY = 'dryray_hand';
const hand = () => { try { return localStorage.getItem(KEY) === 'left' ? 'left' : 'right'; } catch (_) { return 'right'; } };

const line = (tag, key, params, attrs = {}) => { const n = h(tag, attrs); put(n, key, params); return n; };

const title = (r) => {
  if (r.state === 'few') return ['an.few'];
  if (r.shape === 'scattered') return ['an.scattered'];
  if (r.sector) return [`an.${r.shape === 'tight' ? 'tight' : 'group'}.${r.sector}`];
  return [{ tight: 'an.centred', horizontal: 'an.horizontal', vertical: 'an.vertical', normal: 'an.around' }[r.shape]];
};

export const closeAnalysis = () => document.querySelectorAll('.an-dlg').forEach((d) => d.close());

// Logs, kas ietilpst telefona ekrānā: secinājums un viens iemesls uzreiz. remember: paša šāvēja rezultātā
// izvēlēto roku atceras; vadītāja skatā izvēle attiecas tikai uz šo logu.
function openAnalysis(shots, remember, aimed) {
  closeAnalysis();
  const body = h('div', { class: 'an-body' });
  const close = line('button', 'an.close', {}, { type: 'button', class: 'an-close' });
  const dlg = h('dialog', { class: 'an-dlg' }, body, close);
  close.addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => dlg.remove());
  let own = null, at = 0;
  const draw = () => {
    const side = own || hand();
    const r = analyseGroup(shots, TARGET_CONFIG, side);
    at = Math.min(at, Math.max(0, r.causes.length - 1));
    // Viena gredzena platums uz lapas, kas drukāta 100% mērogā.
    const ringMm = TARGET_CONFIG.ringStep * TARGET_CONFIG.markerSpanXmm;
    const nodes = [line('span', 'an.title', {}, { class: 'an-label' }), line('h2', ...title(r)),
      line('p', 'an.facts', { n: r.count, off: num(r.offset, 1), spread: num(r.spread, 1), offMm: num(r.offset * ringMm, 0), spreadMm: num(r.spread * ringMm, 0) }, { class: 'hint' }),
      line('p', 'an.mmNote', { mm: num(ringMm, 1) }, { class: 'hint' })];
    if (aimed) nodes.push(line('p', 'an.aimed', {}, { class: 'hint' }));
    if (r.early) nodes.push(line('p', 'an.early', {}, { class: 'hint' }));
    nodes.push(evidence(shots, r));
    for (const s of r.seen) nodes.push(line('p', `an.seen.${s}`, {}, { class: 'an-seen' }));
    const pressed = (on, b, fn) => { b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', () => { fn(); draw(); body.querySelector(`[data-key="${b.dataset.key}"]`)?.focus(); }); return b; };
    if (r.causes.length) {
      const c = r.causes[at];
      nodes.push(line('p', 'an.likely', {}, { class: 'hint' }),
        h('div', { class: 'an-tabs', role: 'group' }, ...r.causes.map((_, i) => pressed(i === at, h('button', { type: 'button', 'data-key': `c${i}` }, String(i + 1)), () => { at = i; }))),
        h('div', { class: 'an-cause' }, line('b', `an.c.${c}`), line('span', `an.why.${c}`),
          h('p', {}, line('em', 'an.advice'), line('span', `an.fix.${c}`)),
          h('p', {}, line('em', 'an.drill'), line('span', `an.drill.${c}`))));
    } else nodes.push(line('p', r.shape === 'tight' ? 'an.good' : 'an.none'));
    if (r.outliers) nodes.push(line('p', 'an.outliers', { n: r.outliers }, { class: 'hint' }));
    const pick = (value) => pressed(side === value, line('button', `an.${value}`, {}, { type: 'button', 'data-key': value }), () => {
      own = value;
      if (remember) try { localStorage.setItem(KEY, value); } catch (_) { /* paliek šajā logā */ }
    });
    nodes.push(h('div', { class: 'an-hand', role: 'group' }, pick('right'), pick('left')));
    body.replaceChildren(...nodes);
  };
  draw();
  (document.fullscreenElement || document.body).append(dlg);
  dlg.showModal();
}

// Poga „Analizēt” zem rezultāta; null, ja trāpījumu analīzei par maz.
// aimed: šāvieni jau pārrēķināti ap vietu, kurā bija jātrāpa (aim.js).
export function analysisButton(shots, { remember = true, aimed = false } = {}) {
  if (analyseGroup(shots, TARGET_CONFIG).state !== 'ok') return null;
  const b = line('button', 'an.analyse', {}, { type: 'button', class: 'analyse' });
  b.addEventListener('click', () => openAnalysis(shots.map((s) => ({ ...s })), remember, aimed));
  return b;
}
