// Rokturi starp kameru logiem (individuāli) un dalībnieku logiem (vadītājam): velkot maina kolonnu platumu vai rindu augstumu; dubultklikšķis atjauno vienādus.
// Telefonā un šaurā logā kameras ir viena zem otras ar noteiktu augstumu, tur rokturu nav.
import { el } from '../dom.js';
import { putAttr } from '../i18n.js';

const KEY = 'dryray_cam_sizes';
const MIN = 120, STEP = 24;
const AXES = {
  x: { prop: 'gridTemplateColumns', gap: 'columnGap', label: 'solo.camsColumns', pos: 'clientX', keys: ['ArrowLeft', 'ArrowRight'] },
  y: { prop: 'gridTemplateRows', gap: 'rowGap', label: 'solo.camsRows', pos: 'clientY', keys: ['ArrowUp', 'ArrowDown'] }
};

// min: mazākais daļas izmērs velkot; rowFloor: rindu nesaspiež zemāk, arī mazā ekrānā.
export function gridHandles({ key = KEY, min = MIN, rowFloor = 0, labels = {} } = {}) {
  let shown = 0, handles = [];
  const wide = matchMedia('(min-width:901px) and (orientation:landscape)');
  const read = () => { try { const v = JSON.parse(localStorage.getItem(key)); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; } };
  let sizes = read();
  const store = () => { try { localStorage.setItem(key, JSON.stringify(sizes)); } catch (_) { /* krātuve nav pieejama */ } };
  const tracks = (axis) => getComputedStyle(el('shooterGrid'))[AXES[axis].prop].split(' ').map(parseFloat).filter(Number.isFinite);
  // Izmēri atsevišķi katram kameru skaitam; glabā proporcijas, lai der jebkuram ekrānam.
  const slot = (axis) => `${shown}${axis}`;
  const template = (axis, list) => list.map((n) => `minmax(${axis === 'y' ? rowFloor : 0}px,${n}fr)`).join(' ');

  function set(axis, list) {
    el('shooterGrid').style[AXES[axis].prop] = list ? template(axis, list) : '';
  }

  // Divu blakus esošu daļu robežu pārbīda par `by` pikseļiem.
  function shift(axis, i, from, by) {
    const list = from.slice();
    const pair = from[i] + from[i + 1];
    list[i] = Math.max(min, Math.min(from[i] + by, pair - min));
    list[i + 1] = pair - list[i];
    if (pair < min * 2) return;
    const total = list.reduce((a, b) => a + b, 0);
    sizes[slot(axis)] = list.map((n) => Math.round((n / total) * list.length * 1000) / 1000);
    set(axis, sizes[slot(axis)]);
    place();
  }

  function handle(axis, i) {
    const { pos, keys } = AXES[axis];
    const label = labels[axis] || AXES[axis].label;
    const node = document.createElement('div');
    node.className = `cam-handle cam-handle--${axis}`;
    node.tabIndex = 0;
    node.setAttribute('role', 'separator');
    node.setAttribute('aria-orientation', axis === 'x' ? 'vertical' : 'horizontal');
    putAttr(node, 'aria-label', label);
    putAttr(node, 'title', label);
    let start = 0, from = null;
    node.addEventListener('pointerdown', (e) => { e.preventDefault(); node.setPointerCapture(e.pointerId); node.classList.add('is-dragged'); start = e[pos]; from = tracks(axis); });
    node.addEventListener('pointermove', (e) => { if (from && node.hasPointerCapture(e.pointerId)) shift(axis, i, from, e[pos] - start); });
    node.addEventListener('lostpointercapture', () => { from = null; node.classList.remove('is-dragged'); store(); });
    const reset = () => { delete sizes[slot(axis)]; set(axis, null); store(); place(); };
    node.addEventListener('dblclick', reset);
    node.addEventListener('keydown', (e) => {
      const at = keys.indexOf(e.key);
      if (at < 0 && e.key !== 'Home') return;
      e.preventDefault();
      e.stopPropagation();
      if (at < 0) { reset(); return; }
      shift(axis, i, tracks(axis), at ? STEP : -STEP);
      store();
    });
    return { node, axis, i };
  }

  // Rokturis atstarpes vidū starp divām daļām.
  function place() {
    if (!handles.length) return;
    const grid = el('shooterGrid');
    const style = getComputedStyle(grid);
    const lists = { x: tracks('x'), y: tracks('y') };
    for (const { node, axis, i } of handles) {
      const gap = parseFloat(style[AXES[axis].gap]) || 0;
      const at = lists[axis].slice(0, i + 1).reduce((a, b) => a + b, 0) + gap * i + gap / 2;
      const other = axis === 'x' ? lists.y : lists.x;
      const length = other.reduce((a, b) => a + b, 0) + (parseFloat(style[AXES[axis === 'x' ? 'y' : 'x'].gap]) || 0) * Math.max(0, other.length - 1);
      // Kad ir gan kolonnas, gan rindas, rokturi ir pirmās daļas vidū, citādi tie krustotos viens virs otra.
      node.style.setProperty('--at', other.length > 1 ? `${other[0] / 2}px` : '50%');
      if (axis === 'x') { node.style.left = `${at}px`; node.style.height = `${length}px`; }
      else { node.style.top = `${at}px`; node.style.width = `${length}px`; }
    }
  }

  // count: cik daļu redzams. Sauc pēc katras izkārtojuma maiņas.
  function update(count) {
    handles.forEach((h) => h.node.remove());
    handles = [];
    shown = count;
    set('x', null);
    set('y', null);
    if (count < 2 || !wide.matches) return;
    const grid = el('shooterGrid');
    for (const axis of ['x', 'y']) {
      const length = tracks(axis).length;
      const saved = sizes[slot(axis)];
      if (Array.isArray(saved) && saved.length === length && saved.every((n) => n > 0)) set(axis, saved);
      for (let i = 0; i < length - 1; i++) handles.push(handle(axis, i));
    }
    grid.append(...handles.map((h) => h.node));
    place();
  }

  wide.addEventListener('change', () => update(shown));
  return { update, place };
}

// Vadītāja nodarbība: rokturi starp dalībnieku logiem. Paši seko skatam, logu skaitam un laukuma izmēram.
export function lessonHandles() {
  const app = el('app'), grid = el('shooterGrid');
  const handles = gridHandles({ key: 'dryray_window_sizes', min: 220, rowFloor: 220, labels: { x: 'win.sizeColumns', y: 'win.sizeRows' } });
  let active = false, frame = 0;
  const refresh = () => {
    frame = 0;
    const count = app.dataset.view === 'group' && !document.documentElement.classList.contains('phone') ? grid.querySelectorAll(':scope>.shooter').length : 0;
    // Ārpus nodarbības režģi neaiztiek: tur tas pieder individuālā treniņa kameru logiem.
    if (!count && !active) return;
    active = count > 0;
    handles.update(count);
  };
  const later = () => { frame ||= requestAnimationFrame(refresh); };
  new ResizeObserver(later).observe(grid);
  new MutationObserver((list) => {
    if (list.some((m) => m.type === 'attributes' || [...m.addedNodes, ...m.removedNodes].some((n) => n.classList?.contains('shooter')))) later();
  }).observe(grid, { childList: true });
  new MutationObserver(later).observe(app, { attributes: true, attributeFilter: ['data-view'] });
}
