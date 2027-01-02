// „Mana licence” un īpašnieka panelis. Kurš ir īpašnieks, nosaka serveris, ne šī lapa.
import { EMAIL } from '../content/info.js';
import { currentUser } from '../account/auth.js';
import { h, link } from '../shell/dom.js';
import { put } from '../i18n.js';
import { icon } from '../dom.js';
import { setStatus } from '../ui.js';
import { licenceReady, licenceState, refresh } from './licence.js';
import { fail } from './fail.js';
import { pending } from './survey.js';
import { surveyPage } from './surveyView.js';
import { betaAdmin } from './betaAdmin.js';
import { day, licenceLine, licenceStatus } from './home.js';
import { adminPanel } from './admin.js';

const t = (tag, key, attrs = {}, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const action = (key, href) => { const a = link(href, { class: 'btn-link' }); put(a, key); return a; };
// Pēc ADMIN nodalīšanas programmā paliek tikai saite uz tā adresi.
const adminLink = (url) => { const a = h('a', { class: 'btn-link', id: 'adminLink', href: url, target: '_blank', rel: 'noopener' }); put(a, 'nav.panelis'); return a; };
const moved = (page) => () => {
  const url = licenceState()?.adminUrl;
  return url ? [t('p', 'adm.moved', { class: 'note', id: 'adminMoved' }), h('div', { class: 'row' }, adminLink(url))] : page();
};

// Lapas, kam vajag serveri un pieteikšanos.
const guard = (page) => () => {
  if (!licenceReady()) return [h('p', {}, t('span', 'common.wip', { class: 'wip' })), t('p', 'lic.notReady', { class: 'note' })];
  if (!currentUser()) return [t('p', 'lic.signIn', { class: 'note' }), h('div', { class: 'row' }, action('nav.pieteikties', '#/pieteikties'))];
  return page();
};

function mine() {
  const status = h('p', { class: 'status', role: 'status', id: 'licenceStatus' });
  const name = h('p', { class: 'licence-state', id: 'licenceState' });
  const info = h('p', { id: 'licenceInfo' });
  const owner = h('div', { class: 'row' });
  const surveys = h('div', { class: 'row' });
  const tester = t('p', 'lic.tester', { class: 'note hidden', id: 'testerNote' });
  const input = h('input', { id: 'licenceCode', type: 'text', maxlength: 24, autocomplete: 'off', spellcheck: 'false' });
  const form = h('form', { class: 'account-form', id: 'redeemForm' },
    h('div', { class: 'field-row' }, t('label', 'lic.code', { for: 'licenceCode' }), input),
    t('button', 'lic.redeem', { type: 'submit', class: 'go' }));
  // Kods un ceļš uz licenci nav vajadzīgs, ja licence jau ir bez termiņa.
  const get = h('div', { class: 'licence-get' }, form,
    t('p', 'lic.order', { class: 'hint' }, { email: EMAIL }), h('div', { class: 'row' }, action('start.licence', '#/piekluve')));
  const label = (state) => {
    const [key, tone] = licenceStatus(state);
    const mark = h('span', { class: 'glyph', 'aria-hidden': 'true' });
    mark.innerHTML = icon(tone === 'ok' ? 'check' : tone === 'bad' ? 'close' : 'warn');
    name.replaceChildren(mark, t('span', key));
    name.dataset.tone = tone;
  };
  const show = (state) => {
    label(state);
    licenceLine(info, state);
    info.classList.remove('hidden');
    get.classList.toggle('hidden', !!(state.owner || (state.licence && state.licence.until == null)));
    tester.classList.toggle('hidden', !state.beta);
    surveys.replaceChildren(...(pending().length ? [action('nav.anketa', '#/anketa')] : []));
    owner.replaceChildren(...(state.owner ? [state.adminUrl ? adminLink(state.adminUrl) : action('nav.panelis', '#/panelis')] : []));
  };
  // Beta kodu aktivizē tikai pēc programmas nosacījumu pieņemšanas.
  const terms = h('div', { id: 'betaTerms' });
  const redeem = async (accept) => {
    setStatus(status, null);
    try {
      show(await refresh('redeem', { code: input.value, ...(accept ? { accept: true } : {}) }));
      input.value = ''; terms.replaceChildren(); setStatus(status, 'lic.redeemed', 'ok');
    } catch (error) {
      if (error.code !== 'terms') { fail(status, error); return; }
      const ok = t('button', 'beta.accept', { type: 'button', class: 'go', id: 'betaAccept' });
      ok.addEventListener('click', () => redeem(true));
      terms.replaceChildren(t('h3', 'beta.termsTitle'), ...['beta.terms1', 'beta.terms2', 'beta.terms3'].map((k) => t('p', k)), h('div', { class: 'row' }, ok));
    }
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value.trim()) redeem(false);
  });
  // Pēdējo zināmo stāvokli rāda uzreiz; bez tā, kamēr serveris atbild, statuss ir „jāpārbauda”.
  if (licenceState()) show(licenceState()); else { label(null); info.classList.add('hidden'); }
  refresh().then(show, (error) => fail(status, error));
  return [name, info, tester, surveys, status, terms, get, owner];
}

// ADMIN sadaļa „Beta testētāji”.
function testers() {
  const status = h('p', { class: 'status', role: 'status', id: 'panelStatus' });
  const back = h('div', { class: 'row' }, action('nav.panelis', '#/panelis'));
  return [status, h('div', { id: 'adminBody' }, back, ...betaAdmin(status, fail))];
}

// Konta lapā tas pats licences bloks.
export const licenceBlock = () => {
  const h2 = t('h2', 'nav.licence');
  return licenceReady() ? [h2, ...mine()] : [h2, h('p', {}, t('span', 'common.wip', { class: 'wip' })), t('p', 'lic.notReady', { class: 'note' })];
};

export const LICENCE_VIEWS = { panelis: guard(moved(() => adminPanel(fail))), beta: guard(moved(testers)), anketa: surveyPage };
