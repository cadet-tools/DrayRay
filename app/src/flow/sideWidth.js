// Individuālā treniņa sānu paneļa platums: rokturi velk vai groza ar bultām; dubultklikšķis atjauno.
import { el } from '../dom.js';

const KEY = 'dryray_side_width';
const MIN = 280, STEP = 24;

export function initSideWidth() {
  const app = el('app'), handle = el('sideDivider');
  // Lielajam laukumam vienmēr paliek vismaz 360 px.
  const clamp = (w) => Math.round(Math.max(MIN, Math.min(w, app.clientWidth - 360)));
  const read = () => { try { return Number(localStorage.getItem(KEY)) || 0; } catch (_) { return 0; } };
  let width = read();
  const apply = () => {
    if (width) app.style.setProperty('--side-w', `${clamp(width)}px`); else app.style.removeProperty('--side-w');
    app.classList.toggle('side-set', !!width);
  };
  const save = () => { try { if (width) localStorage.setItem(KEY, String(width)); else localStorage.removeItem(KEY); } catch (_) { /* krātuve nav pieejama */ } };
  // Roktura kreisā puse atrodas atstarpē, tāpēc paneļa platums ir no rādītāja līdz labajai malai.
  const fromPointer = (x) => app.getBoundingClientRect().right - parseFloat(getComputedStyle(app).paddingRight) - x - 12;
  const current = () => app.getBoundingClientRect().right - parseFloat(getComputedStyle(app).paddingRight) - handle.getBoundingClientRect().right;

  handle.addEventListener('pointerdown', (e) => { e.preventDefault(); handle.setPointerCapture(e.pointerId); handle.classList.add('is-dragged'); });
  handle.addEventListener('pointermove', (e) => { if (handle.hasPointerCapture(e.pointerId)) { width = clamp(fromPointer(e.clientX)); apply(); } });
  handle.addEventListener('lostpointercapture', () => { handle.classList.remove('is-dragged'); save(); });
  handle.addEventListener('dblclick', () => { width = 0; apply(); save(); });
  handle.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: STEP, ArrowRight: -STEP }[e.key];
    if (!by && e.key !== 'Home') return;
    e.preventDefault();
    e.stopPropagation();
    width = by ? clamp((width || current() + 12) + by) : 0;
    apply();
    save();
  });
  addEventListener('resize', apply);
  apply();
}
