// Kopīgs vizuālais priekšskatījums. Nav kameras piekļuves vai savienojuma.
import { h } from '../shell/dom.js';
import { button, text } from './connectUi.js';

export function scannerPreviewButton() {
  const open = () => {
    const dlg = h('dialog', { class: 'qr-preview', 'aria-labelledby': 'scanTitle' },
      h('header', {}, h('img', { src: './assets/dryray-logo.png', alt: 'DRYRAY', id: 'scanTitle' }), button('common.close', () => dlg.close())),
      h('div', { class: 'qr-stage', 'aria-hidden': 'true' },
        h('div', { class: 'qr-frame' }, h('i', { class: 'qr-beam' }))),
      text('common.wip', 'strong', { class: 'wip' }));
    dlg.addEventListener('close', () => dlg.remove(), { once: true });
    (document.fullscreenElement || document.body).append(dlg);
    dlg.showModal();
  };
  const b = h('button', { type: 'button', class: 'qr-preview-button' }, text('me.scanQr', 'span'));
  b.addEventListener('click', open);
  b.setAttribute('aria-haspopup', 'dialog');
  b.append(text('common.wip', 'small', { class: 'wip' }));
  return b;
}
