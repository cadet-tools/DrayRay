// Drošības animācija pirms uzdevuma (produkts, 4. sadaļa). Īsa, beidzas ar apstiprinājumu.
// Samazinātas kustības režīmā visi punkti redzami uzreiz.
import { el } from '../dom.js';
import { audio } from '../audio.js';

export const SAFETY_STEP_MS = 600;

// ir: IR lāzeram atsevišķs brīdinājums. Atgriež Promise<true>, ja apstiprināts.
export function showSafety({ ir }) {
  const dlg = el('safetyDlg');
  if (dlg.open) return Promise.resolve(false);
  const ok = el('safetyOk');
  const items = [...dlg.querySelectorAll('li')];
  el('safetyIr').classList.toggle('hidden', !ir);
  const shown = items.filter((n) => !n.classList.contains('hidden'));
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  shown.forEach((n, i) => { n.style.animationDelay = `${i * SAFETY_STEP_MS}ms`; });
  ok.disabled = !still;
  const timer = setTimeout(() => { ok.disabled = false; ok.focus(); }, still ? 0 : shown.length * SAFETY_STEP_MS);
  dlg.returnValue = '';
  dlg.showModal();
  el('safetyBack').focus();
  return new Promise((resolve) => {
    dlg.addEventListener('close', () => {
      clearTimeout(timer);
      audio.click();
      resolve(dlg.returnValue === 'ok');
    }, { once: true });
  });
}
