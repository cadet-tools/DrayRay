// Jautājums pirms soļa, ko nevar atsaukt.
import { put } from '../i18n.js';
import { h } from '../shell/dom.js';

const tx = (tag, key, attrs, params) => { const n = h(tag, attrs); put(n, key, params); return n; };

export function confirmBox(key, okKey, params) {
  const dlg = h('dialog', { class: 'dialog sc-confirm' }, h('form', { method: 'dialog' }, tx('p', key, {}, params),
    h('div', { class: 'dialog-actions' }, tx('button', 'common.cancel', { value: '' }), tx('button', okKey, { value: 'ok', class: 'go' }))));
  (document.fullscreenElement || document.body).append(dlg);
  dlg.showModal();
  return new Promise((resolve) => dlg.addEventListener('close', () => { const ok = dlg.returnValue === 'ok'; dlg.remove(); resolve(ok); }, { once: true }));
}
