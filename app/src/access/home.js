// Piekļuves bloks sākuma ekrānā („Kurš trenējas”): ko var izmēģināt, kā pieslēgties un kāda ir licence.
import { authProvider, currentUser, onAuth, wishSignIn } from '../account/auth.js';
import { el } from '../dom.js';
import { h, link } from '../shell/dom.js';
import { offerPlans } from '../entry/plans.js';
import { getLang, put, putRaw } from '../i18n.js';
import { licenceReady, licenceState, onLicence, trialOffer } from './licence.js';

const t = (tag, key, attrs = {}, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const go = (key, href, cls = 'btn-link') => { const a = link(href, { class: cls, 'data-route': href.slice(2) }); put(a, key); return a; };
export const day = (ms) => new Date(Number(ms)).toLocaleDateString(getLang() === 'lv' ? 'lv-LV' : 'en-GB');

const DAY = 86400000;
const WARN_DAYS = 30; // no šī brīža rāda, cik dienu atlicis (standarts: 30, 7 un 1)

// Licences statuss vienā vārdā (standarts V1.2) un tā tonis: zaļš tikai derīgai licencei.
export function licenceStatus(state) {
  if (!state) return ['st.check', 'warn'];
  if (state.blocked) return ['st.blocked', 'bad'];
  if (state.owner) return ['st.forever', 'ok'];
  if (state.licence) {
    const { until } = state.licence;
    // Termiņa tuvošanos rāda atsevišķs brīdinājums; statuss paliek „aktīva”.
    return [until === null || until === undefined ? 'st.forever' : 'st.active', 'ok'];
  }
  if (state.state === 'pending') return ['st.pending', 'warn'];
  if (['paused', 'revoked', 'expired'].includes(state.state)) return [`st.${state.state}`, 'bad'];
  return state.trialsLeft ? ['st.trial', 'warn'] : ['st.none', 'bad'];
}

// Licences stāvoklis vienā rindā.
export function licenceLine(node, state) {
  const until = state?.licence?.until ?? null;
  const left = until === null ? Infinity : Math.ceil((until - Date.now()) / DAY);
  node.classList.toggle('ending', !state?.owner && left <= WARN_DAYS);
  if (!state) put(node, 'lic.unknown');
  else if (state.owner) put(node, 'lic.owner');
  else if (state.blocked) put(node, 'lic.blocked');
  else if (state.licence && left <= WARN_DAYS) put(node, 'lic.ending', { n: Math.max(1, left), date: day(until) });
  else if (state.licence?.beta) put(node, 'lic.betaUntil', { date: day(until) });
  else if (state.licence) put(node, until === null ? 'lic.full' : 'lic.fullUntil', { date: until === null ? '' : day(until) });
  else if (['pending', 'paused', 'revoked', 'expired'].includes(state.state)) put(node, `lic.state.${state.state}`, { n: state.trialsLeft });
  else if (state.trialEnds && state.trialsLeft) put(node, 'lic.trialsUntil', { n: state.trialsLeft, date: day(state.trialEnds) });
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
    // Kur licences kontroles nav, pieslēgšanās nav obligāta: pietiek ar saiti zem vides izvēles.
    parts.push(h('div', { class: 'row' }, go('acc.google', '#/pieteikties')));
  }
  box.replaceChildren(...parts);
}

// Izmēģinājumu skaitu nosaka īpašnieks ADMIN; kamēr serveris nav atbildējis, skaitli nerāda.
function paintTrials() {
  const node = el('startTrials');
  put(node, 'start.trialsUnknown');
  if (licenceReady()) trialOffer().then((r) => { if (r) put(node, r.limit ? 'start.trials' : 'start.noTrials', { n: r.limit }); });
}

export function initAccessHome() {
  el('startGoogle').addEventListener('click', () => { wishSignIn(); offerPlans(); location.hash = '#/pieteikties'; });
  el('entryMore').addEventListener('click', () => {
    const about = el('entryAbout');
    about.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    about.focus({ preventScroll: true });
  });
  onLicence(paintTrials);
  paintTrials();
  onAuth(paint);
  onLicence(paint);
  paint();
}
