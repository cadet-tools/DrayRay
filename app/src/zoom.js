// Loga skats: digitālais tuvinājums, pārbīde, attēls pa visu logu un loga lielums.
// Maina tikai to, ko rāda; trāpījumu uztveršana strādā ar pilnu kadru kā līdz šim.
import { put, putAttr, translate } from './i18n.js';

export const ZOOM_MAX = 6;
export const SIZE_MAX = 3;
export const NO_ZOOM = Object.freeze({ z: 1, x: 0.5, y: 0.5, fill: false, size: 1, mirror: false, keep: false });
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function cleanZoom(v) {
  if (!v || typeof v !== 'object') return undefined;
  const n = (x, lo, hi, d) => (Number.isFinite(x) ? clamp(x, lo, hi) : d);
  return { z: n(v.z, 1, ZOOM_MAX, 1), x: n(v.x, 0, 1, 0.5), y: n(v.y, 0, 1, 0.5), fill: v.fill === true, mirror: v.mirror === true, keep: v.keep === true, size: n(v.size, 1, SIZE_MAX, 1) };
}

// Attēla taisnstūris uz audekla pēc tuvinājuma. Attēls nekad neatstāj tukšu malu, ko var aizpildīt.
export function zoomedDst(dst, zoom, W, H) {
  const k = zoom.z * (zoom.keep ? zoom.size : 1) * (zoom.fill ? Math.max(W / dst.w, H / dst.h) : 1);
  if (k === 1) return dst;
  const w = dst.w * k, h = dst.h * k;
  const axis = (size, len, at) => (len > size ? clamp(size / 2 - at * len, size - len, 0) : (size - len) / 2);
  return { x: axis(W, w, zoom.x), y: axis(H, h, zoom.y), w, h };
}

// Jauns tuvinājums tā, lai punkts zem kursora (px, py) paliek savā vietā.
export function zoomAt(zoom, dst, z, px, py, W, H) {
  const next = clamp(z, 1, ZOOM_MAX);
  const u = (px - dst.x) / dst.w, v = (py - dst.y) / dst.h;
  const w = dst.w * (next / zoom.z), h = dst.h * (next / zoom.z);
  return { ...zoom, z: next, x: clamp(u + (W / 2 - px) / w, 0, 1), y: clamp(v + (H / 2 - py) / h, 0, 1) };
}

// Pārbīde par (dx, dy) pikseļiem. Sāk no redzamās vietas, lai pie malas nav „tukšā” gājiena.
export function panBy(zoom, dst, dx, dy, W, H) {
  const at = (size, start, len, d) => clamp((size / 2 - start - d) / len, 0, 1);
  return { ...zoom, x: at(W, dst.x, dst.w, dx), y: at(H, dst.y, dst.h, dy) };
}

let open = null;

// Pārvietojams lodziņš. „Atcelt” atjauno to, kas bija, kad to atvēra.
export function openZoomBox({ near, name, get, set, sizable, onClose }) {
  open?.close(true);
  const before = { ...get() };
  const box = document.createElement('div');
  box.className = 'zoom-box';
  box.popover = 'manual';
  box.setAttribute('role', 'dialog');
  const step = (key, label) => `<div class="zoom-row" data-row="${key}"><span data-i18n="${label}"></span>
    <div><button type="button" class="icon" data-step="-1">−</button><output></output><button type="button" class="icon" data-step="1">+</button></div></div>`;
  box.innerHTML = `<div class="zoom-head"><strong data-i18n="zoom.title"></strong><span class="zoom-who"></span></div>
    ${step('z', 'zoom.image')}
    <label class="zoom-row"><span data-i18n="zoom.fill"></span><input type="checkbox" class="zoom-fill"></label>
    <label class="zoom-row"><span data-i18n="zoom.mirror"></span><input type="checkbox" class="zoom-mirror"></label>
    ${sizable ? `${step('size', 'zoom.size')}
    <label class="zoom-row"><span data-i18n="zoom.keep"></span><input type="checkbox" class="zoom-keep"></label>` : ''}
    <p class="hint" data-i18n="zoom.hint"></p>
    <div class="dialog-actions"><button type="button" class="zoom-cancel" data-i18n="common.cancel"></button><button type="button" class="zoom-done go" data-i18n="zoom.done"></button></div>`;
  box.querySelector('.zoom-who').textContent = name;
  translate(box);
  putAttr(box, 'aria-label', 'zoom.title');
  const fill = box.querySelector('.zoom-fill');
  const mirror = box.querySelector('.zoom-mirror');
  const keep = box.querySelector('.zoom-keep');
  const sync = () => {
    const v = get();
    fill.checked = v.fill;
    mirror.checked = v.mirror;
    if (keep) keep.checked = v.keep;
    for (const [key, max, step_] of [['z', ZOOM_MAX, 0.25], ['size', SIZE_MAX, 0.25]]) {
      const row = box.querySelector(`[data-row="${key}"]`);
      if (!row) continue;
      row.querySelector('output').textContent = `${Math.round(v[key] * 100)}%`;
      const [less, more] = row.querySelectorAll('button');
      less.disabled = v[key] <= 1;
      more.disabled = v[key] >= max;
      less.onclick = () => { set({ ...get(), [key]: clamp(get()[key] - step_, 1, max) }); sync(); };
      more.onclick = () => { set({ ...get(), [key]: clamp(get()[key] + step_, 1, max) }); sync(); };
    }
  };
  mirror.addEventListener('change', () => set({ ...get(), mirror: mirror.checked }));
  keep?.addEventListener('change', () => set({ ...get(), keep: keep.checked }));
  fill.addEventListener('change', () => set({ ...get(), fill: fill.checked }));
  const close = (keep) => {
    if (!keep) set(before);
    box.remove();
    if (open?.box === box) open = null;
    onClose?.();
  };
  box.querySelector('.zoom-done').addEventListener('click', () => close(true));
  box.querySelector('.zoom-cancel').addEventListener('click', () => close(false));
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(false); } });
  near.appendChild(box);
  box.showPopover();
  const place = (x, y) => {
    box.style.left = `${clamp(x, 8, Math.max(8, innerWidth - box.offsetWidth - 8))}px`;
    box.style.top = `${clamp(y, 8, Math.max(8, innerHeight - box.offsetHeight - 8))}px`;
  };
  const r = near.getBoundingClientRect();
  place(r.right - box.offsetWidth - 12, r.top + 70);
  const head = box.querySelector('.zoom-head');
  head.addEventListener('pointerdown', (e) => {
    const b = box.getBoundingClientRect(), dx = e.clientX - b.left, dy = e.clientY - b.top;
    head.setPointerCapture(e.pointerId);
    head.onpointermove = (m) => place(m.clientX - dx, m.clientY - dy);
    head.onpointerup = head.onpointercancel = () => { head.onpointermove = null; };
  });
  sync();
  open = { box, near, close, sync };
  return open;
}

export const zoomBoxFor = (near) => (open?.near === near ? open : null);
