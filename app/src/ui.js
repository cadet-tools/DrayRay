// Kopīgie saskarnes elementi: statuss, īslaicīgi paziņojumi un apstiprinājuma dialogs.
import { el } from './dom.js';
import { put } from './i18n.js';

// Pastāvīgs stāvoklis. kind: '' | live | ok | warn | bad (krāsa un zīme kopā, ne tikai krāsa).
export function setStatus(node, key, kind = '', params) {
  if (!key) { node.className = 'status'; delete node.dataset.i18n; node.textContent = ''; return; }
  const cls = 'status' + (kind ? ` ${kind}` : '');
  if (node.className !== cls) node.className = cls;
  put(node, key, params);
}

// Notikums, kas pats pazūd. Tas pats paziņojums neuzkrājas.
export function toast(key, kind = '', params) {
  const area = el('toasts');
  area.querySelectorAll('.toast').forEach((n) => { if (n.dataset.key === key) n.remove(); });
  const node = document.createElement('div');
  node.className = `toast status ${kind}`;
  node.dataset.key = key;
  put(node, key, params);
  area.appendChild(node);
  // Virsējais slānis: paziņojums redzams arī tad, ja logs ir pilnekrānā.
  if (area.showPopover) {
    if (area.matches(':popover-open')) area.hidePopover();
    area.showPopover();
  }
  while (area.children.length > 3) area.firstChild.remove();
  setTimeout(() => node.remove(), kind === 'warn' || kind === 'bad' ? 6000 : 3500);
}

// „Atpakaļ” pārlūkā: logs pieder iepriekšējai lapai, tāpēc to aizver tāpat kā ar Escape. Darba ekrānos (treniņš,
// izglītība) par logiem lemj paši ekrāni. Šis klausītājs ir pirms app.js, kas pēc tam var atvērt jaunās lapas logu.
window.addEventListener('popstate', () => {
  if (!document.querySelector('#setup:not(.hidden), #info:not(.hidden)')) return;
  for (const dlg of document.querySelectorAll('dialog[open]')) {
    dlg.dispatchEvent(new Event('cancel', { cancelable: true }));
    if (dlg.open) dlg.close();
  }
});

export const dialogOpen = () => !!document.querySelector('dialog[open]');

// Jautā tikai pirms darbības, kas izdzēš notiekošas sērijas rezultātus.
// alt: trešā izvēle starp „Atcelt” un apstiprināšanu; tad atbilde ir 'alt'. okClass: ja darbība neko nedzēš.
export function confirmAction({ title, text, ok, alt, cancel = 'common.cancel', okClass = 'danger', params }) {
  const dlg = el('confirmDlg');
  if (dlg.open) return Promise.resolve(false);
  put(el('confirmTitle'), title, params);
  put(el('confirmText'), text, params);
  put(el('confirmOk'), ok);
  el('confirmOk').className = okClass;
  put(el('confirmCancel'), cancel);
  el('confirmAlt').classList.toggle('hidden', !alt);
  if (alt) put(el('confirmAlt'), alt);
  dlg.returnValue = '';
  dlg.showModal();
  el('confirmCancel').focus();
  return new Promise((resolve) => {
    dlg.addEventListener('close', () => resolve(dlg.returnValue === 'alt' ? 'alt' : dlg.returnValue === 'ok'), { once: true });
  });
}
