// Studio virs treniņa ekrāna: treniņš paliek, kā bija.
// openStudio({ window: n }) rāda loga n skatu; openStudio() kopīgo.
import { put } from '../i18n.js';
import { h } from '../shell/dom.js';
import { studioView } from './view.js';

export function openStudio({ window: participant = 0 } = {}) {
  const close = h('button', { type: 'button', class: 'studio-close' });
  put(close, 'common.close');
  const title = h('h2', {});
  put(title, 'nav.studio');
  const dlg = h('dialog', { class: 'studio-dlg', 'aria-label': 'DRYRAY Studio' },
    h('div', { class: 'studio-dlg-bar' }, title, close), h('div', { class: 'studio-dlg-body' }, ...studioView({ participant, dialog: true })));
  close.addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => dlg.remove());
  // Pilnekrānā logs jāliek pilnekrāna elementā, citādi to neredz.
  (document.fullscreenElement || document.body).append(dlg);
  dlg.showModal();
}

// Augšējā josla treniņa ekrānā: kopīgais skats.
document.getElementById('studioBtn')?.addEventListener('click', () => openStudio());
// Šaurā ekrānā joslā tai nav vietas: tā pati poga ir treniņa iestatījumu galvenē.
document.querySelector('[data-studio]')?.addEventListener('click', () => openStudio());
