// „Mans konts” pēc apstiprinātā maketa (docs/dizaina-atsauces/): sānu navigācija un piecas sadaļas.
// Visi skaitļi un datumi nāk no licenču servera un šīs ierīces; ko serveris nav apstiprinājis, par derīgu nerāda.
import { authChanged, currentUser, wishSignIn } from './auth.js';
import { h, link } from '../shell/dom.js';
import { icon } from '../dom.js';
import { put, putRaw } from '../i18n.js';
import { certificateClaims, licenceReady, licenceState, refresh } from '../access/licence.js';
import { day, licenceStatus } from '../access/home.js';
import { licenceBlock } from '../access/views.js';
import { pending } from '../access/survey.js';
import { driveSection } from '../sync/view.js';
import { connect, connected, onSync, syncEnabled } from '../sync/sync.js';

const t = (tag, key, attrs = {}, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const raw = (tag, text, attrs = {}) => { const n = h(tag, attrs); putRaw(n, text); return n; };
const to = (key, href, cls = 'btn-link') => { const a = link(href, { class: cls, 'data-route': href.slice(2) }); put(a, key); return a; };
const glyph = (name, cls = '') => { const s = h('span', { class: `glyph ${cls}`.trim(), 'aria-hidden': 'true' }); s.innerHTML = icon(name); return s; };
const DAY = 86400000;

export const ACCOUNT_ROUTES = ['konts', 'licence', 'konts-beta', 'konts-dati', 'konts-privatums'];
const SECTIONS = [['konts', 'hub.overview', 'grid'], ['licence', 'hub.licence', 'card'], ['konts-beta', 'hub.beta', 'flask'], ['konts-dati', 'hub.data', 'sync'], ['konts-privatums', 'acc.privacy', 'shield']];

export function layout(route, content) {
  const nav = h('nav', { class: 'account-nav account-card' }, ...SECTIONS.map(([to_, key, name]) => {
    const a = link(`#/${to_}`, { 'data-route': to_ });
    if (to_ === route) a.setAttribute('aria-current', 'page');
    a.append(glyph(name), t('span', key));
    return a;
  }));
  nav.setAttribute('aria-label', 'Konts');
  return [h('div', { class: 'account-layout' }, nav, h('div', { class: 'account-main' }, ...content))];
}

const card = (id, title, ...parts) => h('section', { class: 'account-card', id }, title ? t('h2', title) : null, ...parts.filter(Boolean));
// Statuss vienmēr ar ikonu un tekstu, ne tikai ar krāsu.
const badge = (key, tone, attrs = {}) => h('p', { class: 'licence-state', 'data-tone': tone, ...attrs }, glyph(tone === 'ok' ? 'check' : tone === 'bad' ? 'close' : 'warn'), t('span', key));
const warn = (key, params) => h('p', { class: 'hub-warn' }, glyph('warn'), t('span', key, {}, params));
const fact = (label, value) => h('p', { class: 'hub-fact' }, t('span', label), ' ', value);
const wip = () => t('span', 'common.wip', { class: 'wip' });

const daysLeft = (until) => (until === null || until === undefined ? Infinity : Math.max(1, Math.ceil((until - Date.now()) / DAY)));

// Zīmē ar pēdējo zināmo stāvokli un vēlreiz, kad serveris atbildējis.
function live(box, paint) {
  paint(licenceState());
  if (licenceReady()) refresh().then(paint, () => paint(licenceState()));
  return box;
}

const trialTotal = (state) => state.trials.limit + state.trials.extra;

// Google zīme pie konta, kā maketā; to pašu rāda sākuma ekrāna kartīte.
const googleMark = () => { const s = document.querySelector('#startGoogle svg').cloneNode(true); s.setAttribute('class', 'hub-g'); return s; };

// ---------- Pārskats ----------
let paintDrive = null;
onSync(() => paintDrive?.());

function identity(signOut) {
  const user = currentUser();
  const other = t('button', 'acc.switch', { type: 'button', id: 'switchAccount' });
  other.addEventListener('click', async () => { await signOut(); wishSignIn(); authChanged(); });
  const out = t('button', 'nav.signOut', { type: 'button', id: 'signOut' });
  out.addEventListener('click', async () => { await signOut(); location.hash = '#/'; });
  return h('section', { class: 'account-card hub-who', id: 'cardAccount' },
    glyph('user', 'avatar'), googleMark(),
    h('dl', { class: 'hub-id' }, t('dt', 'acc.googleName', { class: 'sr-only' }), raw('dd', user.name || '—', { class: 'hub-name' }), t('dt', 'acc.email', { class: 'sr-only' }), raw('dd', user.email || '—')),
    h('div', { class: 'row' }, other, out));
}

function licenceCard() {
  const box = h('section', { class: 'account-card', id: 'cardLicence' });
  return live(box, (state) => {
    const until = state?.licence?.until;
    const forever = !!(state?.owner || (state?.licence && until == null));
    const left = state?.licence && !state.owner ? daysLeft(until) : Infinity;
    box.replaceChildren(...[t('h2', 'nav.licence'),
      licenceReady() ? badge(...licenceStatus(state)) : h('p', {}, wip()),
      !licenceReady() ? t('p', 'lic.notReady', { class: 'hint' }) : null,
      state?.owner ? t('p', 'lic.owner') : state?.licence ? t('p', state.licence.beta ? 'hub.betaLicence' : 'hub.fullLicence') : null,
      state?.licence && !state.owner ? (forever ? t('p', 'lic.termForever') : fact('hub.until', raw('b', day(until)))) : null,
      left <= 30 ? warn('hub.daysLeft', { n: left }) : null,
      licenceReady() ? h('div', { class: 'row' }, forever ? null : to('lic.redeem', '#/licence', 'btn-link accent'), to('hub.history', '#/licence')) : null].filter(Boolean));
  });
}

function betaCard() {
  const box = h('section', { class: 'account-card', id: 'cardBeta' });
  return live(box, (state) => {
    const waiting = pending();
    box.replaceChildren(...[t('h2', 'hub.beta'),
      !state ? badge('st.check', 'warn') : state.beta ? badge('hub.betaOn', 'ok') : t('p', 'hub.betaOff'),
      state?.beta ? h('p', {}, t('span', 'hub.betaEnv'), ' ', wip()) : null,
      waiting.length ? warn('hub.surveysDue', { n: waiting.length }) : null,
      waiting.length ? h('div', { class: 'row' }, to('hub.openSurvey', '#/anketa', 'btn-link accent')) : h('div', { class: 'row' }, to('hub.details', '#/konts-beta'))].filter(Boolean));
  });
}

function trialsCard() {
  const box = h('section', { class: 'account-card', id: 'cardTrials' });
  return live(box, (state) => {
    box.replaceChildren(...[t('h2', 'hub.trials'),
      state?.trials ? h('p', { class: 'hub-big' }, raw('b', `${state.trialsLeft} / ${trialTotal(state)}`), t('span', 'hub.left')) : badge('st.check', 'warn'),
      state?.licence || state?.owner ? h('p', { class: 'hub-ok' }, glyph('check'), t('span', 'st.active')) : null].filter(Boolean));
  });
}

function offlineCard() {
  const box = h('section', { class: 'account-card', id: 'cardOffline' });
  return live(box, async (state) => {
    const claims = licenceReady() ? await certificateClaims() : null;
    const valid = claims && claims.sub === currentUser()?.sub;
    const today = valid && new Date(claims.issued).toDateString() === new Date().toDateString();
    box.replaceChildren(...[t('h2', 'hub.offline'),
      valid ? badge('hub.offlineValid', 'ok') : !state && licenceReady() ? badge('hub.offlineCheck', 'warn') : badge('hub.offlineNone', 'bad'),
      valid ? fact('hub.to', raw('b', day(claims.until))) : null,
      valid && claims.issued ? t('p', today ? 'hub.checkedToday' : 'hub.checked', { class: 'hint' }, { date: day(claims.issued) }) : null].filter(Boolean));
  });
}

function driveCard() {
  if (!driveSection().length) return null;
  const box = h('section', { class: 'account-card', id: 'cardDrive' });
  paintDrive = () => {
    const on = syncEnabled();
    const action = on ? to('hub.manage', '#/konts-dati') : t('button', 'hub.connect', { type: 'button', id: 'driveOn', class: 'accent' });
    if (!on) action.addEventListener('click', () => { connect(currentUser()?.email || ''); });
    box.replaceChildren(t('h2', 'drive.title'),
      h('p', { class: on && connected() ? 'hub-ok' : '' }, glyph(on && connected() ? 'check' : 'sync'), t('span', !on ? 'drive.notConnected' : connected() ? 'hub.connected' : 'drive.login', { id: 'driveStatus' })),
      h('div', { class: 'row' }, action));
  };
  paintDrive();
  return box;
}

export const overview = (signOut) => layout('konts', [identity(signOut),
  h('div', { class: 'hub-top' }, licenceCard(), betaCard()),
  h('div', { class: 'hub-bottom' }, trialsCard(), offlineCard(), driveCard())]);

// ---------- Licence un izmēģinājumi ----------
const BILLING = { paid: 'hub.fullLicence', free: 'hub.fullLicence', discount: 'hub.fullLicence', beta: 'hub.betaLicence' };
const entryStatus = (l, now = Date.now()) => (l.revoked ? 'st.revoked' : l.paused ? 'st.paused' : l.until && l.until <= now ? 'st.expired'
  : (l.term === 'fixed' && l.starts > now) || (l.term === 'activation' && !l.activated) ? 'st.pending' : 'st.active');
const termLine = (l) => {
  if (l.term === 'forever' || (!l.days && !l.until)) return t('p', 'lic.termForever');
  if (l.term === 'activation' && !l.activated) return t('p', 'lic.afterFirst', {}, { n: l.days });
  return t('p', 'hub.period', {}, { from: day(l.term === 'fixed' ? l.starts : l.activated || l.created), to: day(l.until) });
};

function history() {
  const box = card('cardHistory', 'hub.history');
  const head = box.firstChild;
  return live(box, (state) => {
    const list = state?.licences || [];
    box.replaceChildren(head, ...(list.length ? list.map((l) => h('div', { class: 'licence-row' }, h('b', {}, t('span', BILLING[l.billing] || 'hub.fullLicence'), ' · ', t('span', entryStatus(l))), termLine(l))) : [t('p', state ? 'hub.noHistory' : 'st.check', { class: 'hint' })]));
  });
}

function trialDetails() {
  const box = h('section', { class: 'account-card', id: 'cardTrialDetails' });
  return live(box, (state) => {
    const x = state?.trials;
    box.replaceChildren(...[t('h2', 'hub.trials'),
      x ? h('dl', { class: 'facts' }, t('dt', 'hub.limit'), raw('dd', String(x.limit)), t('dt', 'hub.used'), raw('dd', String(x.used)), t('dt', 'hub.left'), raw('dd', String(state.trialsLeft)),
        ...(x.extra ? [t('dt', 'hub.extra'), raw('dd', String(x.extra))] : []), ...(state.trialEnds ? [t('dt', 'hub.until'), raw('dd', day(state.trialEnds))] : [])) : badge('st.check', 'warn')].filter(Boolean));
  });
}

export const licencePage = () => layout('licence', [h('section', { class: 'account-card', id: 'cardLicence' }, ...licenceBlock()), ...(licenceReady() ? [trialDetails(), history()] : [])]);

// ---------- Beta programma ----------
export function betaPage() {
  const box = h('section', { class: 'account-card', id: 'cardBeta' });
  return layout('konts-beta', [live(box, (state) => {
    const waiting = pending();
    const rows = (title, list) => (list.length ? [t('h3', title), ...list] : []);
    box.replaceChildren(...[t('h2', 'hub.beta'),
      !licenceReady() ? h('p', {}, wip()) : !state ? badge('st.check', 'warn') : state.beta ? badge('hub.betaOn', 'ok') : t('p', 'hub.betaOff'),
      state?.beta ? h('p', {}, t('span', 'hub.betaEnv'), ' ', wip()) : null,
      ...rows('hub.surveysOpen', waiting.map((s) => h('div', { class: 'licence-row' }, raw('b', s.title),
        h('p', {}, t('span', s.required ? 'hub.required' : 'hub.optional'), ...(s.deadline ? [' · ', t('span', 'hub.deadline', {}, { date: day(s.deadline) })] : []))))),
      waiting.length ? h('div', { class: 'row' }, to('hub.openSurvey', '#/anketa', 'btn-link accent')) : null,
      state?.exempt?.length ? t('p', 'hub.exempt') : null,
      ...rows('hub.surveysDone', (state?.answered || []).map((r) => h('div', { class: 'licence-row' }, raw('b', r.title), t('p', 'hub.sent', {}, { date: day(r.at) }))))].filter(Boolean));
  })]);
}

// ---------- Dati un sinhronizācija ----------
export const dataPage = (profile) => {
  const drive = driveSection();
  return layout('konts-dati', [
    ...(drive.length ? [card('cardDrive', null, ...drive)] : []),
    card('cardProfile', 'hub.profile', ...profile),
    card('cardExport', 'hub.export', h('div', { class: 'row' }, to('hub.exportOpen', '#/konts-privatums')))]);
};
