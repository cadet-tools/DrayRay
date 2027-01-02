// Piekļuves bloks sākuma ekrānā („Kurš trenējas”): ko var izmēģināt, kā pieslēgties un kāda ir licence.
import { authProvider, currentUser, onAuth } from '../account/auth.js';
import { el } from '../dom.js';
import { h, link } from '../shell/dom.js';
import { getLang, put, putRaw } from '../i18n.js';
import { licenceReady, licenceState, onLicence } from './licence.js';

const t = (tag, key, attrs = {}, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const go = (key, href, cls = 'btn-link') => { const a = link(href, { class: cls, 'data-route': href.slice(2) }); put(a, key); return a; };
export const day = (ms) => new Date(Number(ms)).toLocaleDateString(getLang() === 'lv' ? 'lv-LV' : 'en-GB');

// Licences stāvoklis vienā rindā.
export function licenceLine(node, state) {
  if (!state) put(node, 'lic.unknown');
  else if (state.owner) put(node, 'lic.owner');
  else if (state.blocked) put(node, 'lic.blocked');
  else if (state.licence?.beta) put(node, 'lic.betaUntil', { date: day(state.licence.until) });
  else if (state.licence) put(node, state.licence.until === null ? `lic.${state.licence.role}` : `lic.${state.licence.role}Until`, { date: state.licence.until === null ? '' : day(state.licence.until) });
  else put(node, 'lic.trials', { n: state.trialsLeft });
  return node;
}

function paint() {
  const box = el('whoAccess');
  const user = currentUser();
  // Bez Google sniedzēja un servera nekā nav, ko piedāvāt.
  if (!authProvider() && !licenceReady()) { const tag = h('span', { class: 'wip' }); put(tag, 'common.wip'); box.replaceChildren(t('span', 'who.account'), ' ', tag); return; }
  const parts = [];
  if (user) {
    const name = h('b'); putRaw(name, user.email || user.name);
    parts.push(h('p', {}, name));
    if (licenceReady()) parts.push(licenceLine(h('p', { id: 'whoLicence' }), licenceState()));
    parts.push(h('div', { class: 'row' }, go('nav.konts', '#/konts'), licenceState()?.owner ? go('nav.panelis', '#/panelis') : null));
  } else {
    if (licenceReady()) parts.push(t('p', 'who.trials'), t('p', 'who.afterTrials'));
    parts.push(h('div', { class: 'row' }, go('acc.google', '#/pieteikties', 'btn-link go'), licenceReady() ? go('who.how', '#/piekluve', 'text-link') : null));
  }
  box.replaceChildren(...parts);
}

export function initAccessHome() {
  onAuth(paint);
  onLicence(paint);
  paint();
}
