// Vienkārši vienas rindas grafiki (SVG). Vērtību rāda, uzvedot vai pieskaroties.
import { t } from '../i18n.js';
import { h } from '../shell/dom.js';

const NS = 'http://www.w3.org/2000/svg';
const node = (tag, attrs, text) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
};

const W = 640, H = 220, LEFT = 40, RIGHT = 14, TOP = 20, BOTTOM = 26;

function frame(title, max, { w = W, min = 0, ticks = [0, max / 2, max], axis = Math.round, top = TOP } = {}) {
  const svg = node('svg', { viewBox: `0 0 ${w} ${H}`, role: 'img', 'aria-label': title });
  const y = (v) => H - BOTTOM - ((v - min) / (max - min)) * (H - top - BOTTOM);
  for (const v of ticks) {
    svg.append(node('line', { x1: LEFT, x2: w - RIGHT, y1: y(v), y2: y(v), class: 'grid' }),
      node('text', { x: LEFT - 6, y: y(v) + 5, class: 'axis', 'text-anchor': 'end' }, axis(v)));
  }
  const note = h('p', { class: 'chart-note' }, t('hist.tap'));
  // Trāpījuma laukums ir platāks par pašu zīmi.
  const cursor = node('line', { class: 'chart-cursor', y1: TOP, y2: H - BOTTOM, 'aria-hidden': 'true' });
  const hit = (x, width, text) => {
    const r = node('rect', { x, y: TOP, width, height: H - TOP - BOTTOM, class: 'hit' });
    r.append(node('title', {}, text));
    const show = () => {
      note.textContent = text;
      for (const attr of ['x1', 'x2']) cursor.setAttribute(attr, x + width / 2);
      svg.append(cursor);
    };
    r.addEventListener('click', show);
    r.addEventListener('pointerenter', show);
    svg.append(r);
  };
  return { svg, y, hit, box: h('figure', { class: 'chart' }, h('figcaption', {}, title), svg, note) };
}

const xLabel = (svg, x, text, anchor = 'middle') => svg.append(node('text', { x, y: H - 6, class: 'axis', 'text-anchor': anchor }, text));

// points: [{ value, label, title }]; best: izceltā punkta indekss.
export function lineChart(title, points, { max, best = -1 } = {}) {
  const top = max || Math.max(10, Math.ceil(Math.max(...points.map((p) => p.value)) / 10) * 10);
  const f = frame(title, top);
  const step = (W - LEFT - RIGHT) / points.length;
  const x = (i) => LEFT + step * (i + 0.5);
  f.svg.append(node('polyline', { class: 'line', points: points.map((p, i) => `${x(i)},${f.y(p.value)}`).join(' ') }));
  points.forEach((p, i) => f.svg.append(node('circle', { class: i === best ? 'point best' : 'point', cx: x(i), cy: f.y(p.value), r: 5 })));
  // Tiešais paraksts tikai labākajam un pēdējam, lai cipari nesaplūst.
  for (const i of new Set([best, points.length - 1])) if (i >= 0) f.svg.append(node('text', { class: 'value', x: x(i), y: f.y(points[i].value) - 8 }, Math.round(points[i].value)));
  xLabel(f.svg, LEFT, points[0].label, 'start');
  if (points.length > 1) xLabel(f.svg, W - RIGHT, points[points.length - 1].label, 'end');
  points.forEach((p, i) => f.hit(x(i) - step / 2, step, p.title));
  return f.box;
}

// Asi sāk pie mazākās vērtības, lai izmaiņas ir redzamas; iedaļas ir apaļi skaitļi.
function scale(values, limit) {
  const lo = Math.min(...values), hi = Math.max(...values);
  const size = Math.max(hi - lo, hi * 0.1, 0.1) / 3;
  const power = 10 ** Math.floor(Math.log10(size));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= size - 1e-9);
  let from = Math.floor(lo / step + 1e-9), to = Math.ceil(hi / step - 1e-9);
  if (from === to) { if ((to + 1) * step <= limit) to++; else from--; }
  return Array.from({ length: to - from + 1 }, (_, i) => Number(((from + i) * step).toFixed(6))).filter((v) => v >= 0 && v <= limit + 1e-9);
}

// Viena vingrinājuma progress (makets 13). points: [{ value, label, title }]; best: rekorda indekss vai -1.
export function progressChart(title, summary, points, { best = -1, record = '', limit = Infinity, axis = String } = {}) {
  // Telefonā šaurāks zīmējums, lai cipari paliek salasāmi.
  const w = window.innerWidth < 700 ? 360 : W;
  const ticks = scale(points.map((p) => p.value), limit);
  const f = frame(title, ticks[ticks.length - 1], { w, min: ticks[0], ticks, axis, top: 34 });
  f.box.classList.add('chart-progress');
  f.box.querySelector('figcaption').append(h('small', {}, summary));
  const step = (w - LEFT - RIGHT) / points.length;
  const x = (i) => LEFT + step * (i + 0.5);
  f.svg.append(node('polyline', { class: 'line', points: points.map((p, i) => `${x(i)},${f.y(p.value)}`).join(' ') }));
  points.forEach((p, i) => f.svg.append(node('circle', { class: i === best ? 'point best' : 'point', cx: x(i), cy: f.y(p.value), r: i === points.length - 1 ? 7 : 5 })));
  // Pie malas parakstu pagriež uz iekšu, lai tas neiziet ārpus zīmējuma.
  if (best >= 0) {
    const side = x(best) < LEFT + 60 ? 'start' : x(best) > w - RIGHT - 60 ? 'end' : 'middle';
    f.svg.append(node('text', { class: 'value', style: `text-anchor:${side}`, x: x(best), y: f.y(points[best].value) - 12 }, record));
  }
  const labels = Math.min(points.length, w === W ? 5 : 3);
  for (const i of new Set(Array.from({ length: labels }, (_, n) => Math.round((n * (points.length - 1)) / Math.max(1, labels - 1))))) xLabel(f.svg, x(i), points[i].label);
  points.forEach((p, i) => f.hit(x(i) - step / 2, step, p.title));
  return f.box;
}

export function barChart(title, bars, { every = 1 } = {}) {
  const top = Math.max(2, ...bars.map((b) => b.value));
  const f = frame(title, top % 2 ? top + 1 : top);
  const step = (W - LEFT - RIGHT) / bars.length;
  bars.forEach((b, i) => {
    const x = LEFT + step * i + step * 0.2, width = step * 0.6;
    if (b.value) {
      const height = H - BOTTOM - f.y(b.value), r = Math.min(4, height);
      f.svg.append(node('path', { class: 'bar', d: `M${x} ${H - BOTTOM}V${f.y(b.value) + r}q0 ${-r} ${r} ${-r}h${width - 2 * r}q${r} 0 ${r} ${r}V${H - BOTTOM}z` }));
      f.svg.append(node('text', { class: 'value', x: x + width / 2, y: f.y(b.value) - 5 }, b.value));
    }
    if (i % every === 0) xLabel(f.svg, x + width / 2, b.label);
    f.hit(LEFT + step * i, step, b.title || `${b.label}: ${b.value}`);
  });
  return f.box;
}
