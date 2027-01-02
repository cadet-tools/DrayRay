// Konta saskarne: Google pieteikšanās, profils, privātuma iestatījumi un piekļuves statuss.
// Paroļu un reģistrācijas formu nav: programma paroles nesaņem.
import { plansView } from '../entry/plans.js';
import { holdSignedIn, ownerKey, useOwner } from '../data/accounts.js';
import { authChanged, authProvider, currentUser, takeSignInWish } from './auth.js';
import { h, link, blocks } from '../shell/dom.js';
import { getLang, put, putRaw } from '../i18n.js';
import { confirmAction, setStatus, toast } from '../ui.js';
import { download } from '../edu/library.js';
import { loadPrivacy, loadProfile, savePrivacy, saveProfile } from '../data/profile.js';
import { PROFILE_NAME_MAX } from '../data/model.js';
import { clearResults, listResults, purgeResults } from '../results.js';
import { driveSection } from '../sync/view.js';
import { betaPage, dataPage, layout, licencePage, overview } from './hub.js';
import { forgetToken, syncEnabled } from '../sync/sync.js';
import ACCESS from '../content/access.js';
import { forgetLicence, licenceReady } from '../access/licence.js';
import { LICENCE_VIEWS } from '../access/views.js';

const t = (tag, key, attrs = {}) => { const n = h(tag, attrs); put(n, key); return n; };
const action = (key, href, cls = 'btn-link') => { const a = link(href, { class: cls }); put(a, key); return a; };

export async function signOut() {
  forgetToken();
  forgetLicence();
  await authProvider()?.signOut();
  holdSignedIn(false);
  await useOwner('');
  authChanged();
}

function profile() {
  const input = h('input', { id: 'profileName', type: 'text', maxlength: PROFILE_NAME_MAX, autocomplete: 'nickname', value: loadProfile().name });
  const status = h('p', { class: 'status', role: 'status' });
  const form = h('form', { class: 'account-form', id: 'profileForm' },
    h('div', { class: 'field-row' }, t('label', 'acc.name', { for: 'profileName' }), input),
    t('button', 'acc.save', { type: 'submit' }), status);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const saved = saveProfile(input.value);
    input.value = loadProfile().name;
    setStatus(status, saved ? 'acc.saved' : 'toast.noStorage', saved ? 'ok' : 'warn');
  });
  return [form];
}

// Atcerētā dalībnieku datu atslēga lejupielādētajā failā nenonāk.
const withoutKeys = (v) => { try { const { keys, ...rest } = JSON.parse(v); return JSON.stringify(rest); } catch (_) { return v; } };
// Tikai pašreizējā konta dati: citu kontu noliktie paliek neskarti (data/accounts.js).
const localKeys = () => Object.keys(localStorage).filter((k) => k.startsWith('dryray') && !ownerKey(k) && k !== 'dryray_results_v1_bojats');

function localData() {
  const count = h('p', { id: 'dataCount' });
  const results = h('p', { id: 'resultCount' });
  const counts = () => {
    put(count, 'acc.dataCount', { n: localKeys().length });
    put(results, 'acc.resultCount', { n: listResults().length });
  };
  counts();
  const keep = h('input', { id: 'keepResults', type: 'checkbox', checked: loadPrivacy().keepResults });
  keep.addEventListener('change', () => {
    if (!savePrivacy({ keepResults: keep.checked })) { keep.checked = !keep.checked; toast('toast.noStorage', 'warn'); }
  });
  const clear = t('button', 'acc.resultsDelete', { type: 'button', id: 'resultsDelete' });
  clear.addEventListener('click', async () => {
    if (!(await confirmAction({ title: 'dlg.resultsTitle', text: syncEnabled() ? 'dlg.resultsSyncText' : 'dlg.resultsText', ok: 'dlg.wipeOk' }))) return;
    if (!clearResults()) toast('toast.noStorage', 'warn');
    counts();
  });
  const save = t('button', 'acc.dataExport', { type: 'button', id: 'dataExport' });
  save.addEventListener('click', () => {
    // Eksportā ir tikai sava konta rezultāti; katrā ierakstā ir konta numurs.
    const mine = (k) => (k === 'dryray_results_v1' ? JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), list: listResults() })
      : k === 'dryray_sync_v1' ? withoutKeys(localStorage.getItem(k)) : localStorage.getItem(k));
    download('dryray-mani-dati.json', JSON.stringify(Object.fromEntries(localKeys().map((k) => [k, mine(k)])), null, 2));
  });
  const wipe = t('button', 'acc.dataDelete', { type: 'button', id: 'dataDelete', class: 'danger' });
  wipe.addEventListener('click', async () => {
    if (!(await confirmAction({ title: 'dlg.wipeTitle', text: syncEnabled() ? 'dlg.wipeSyncText' : 'dlg.wipeText', ok: 'dlg.wipeOk' }))) return;
    try { localKeys().filter((k) => k !== 'dryray_results_v1').forEach((k) => localStorage.removeItem(k)); purgeResults(); } catch (_) { toast('toast.noStorage', 'warn'); return; }
    location.reload();
  });
  return [t('h2', 'acc.privacyChoices'),
    h('div', { class: 'account-form' }, h('div', { class: 'field-row field-check' }, keep, t('label', 'acc.keepResults', { for: 'keepResults' }))),
    results, h('div', { class: 'row' }, clear),
    t('h2', 'acc.localData'), t('p', syncEnabled() ? 'acc.localDataSync' : 'acc.localDataHint'), count, h('div', { class: 'row' }, save, wipe)];
}

// Google „G” kopē no sākuma ekrāna kartītes, lai zīme ir viena.
const googleMark = () => document.querySelector('#startGoogle .who-g').cloneNode(true);

const signInPage = () => [...VIEWS.pieteikties(), h('div', { class: 'row signin-links' }, action('nav.kontsPrivatums', '#/konts-privatums', 'text-link'), action('start.licence', '#/piekluve', 'text-link')),
  // Pēc lapas pārlādes Google neatceras pieteikšanos: ieslēgtu sinhronizāciju atjauno ar vienu klikšķi.
  ...(syncEnabled() ? [h('section', { class: 'account-card signin-card', id: 'cardDrive' }, ...driveSection())] : [])];
const account = (page) => () => (currentUser() ? page() : signInPage());

export const VIEWS = {
  ...LICENCE_VIEWS,
  abonementi: plansView,
  pieteikties() {
    if (currentUser()) return [t('p', 'acc.signedInAlready'), action('nav.konts', '#/konts')];
    const provider = authProvider();
    const status = h('p', { class: 'status', role: 'status' });
    const box = h('div', { id: 'googleButton', class: 'gframe' });
    const button = t('button', 'acc.google', { type: 'button', id: 'signIn', class: 'gbtn', disabled: !provider });
    button.prepend(googleMark());
    button.addEventListener('click', async () => {
      button.disabled = true;
      setStatus(status, null);
      try {
        await provider.signIn(box);
        button.classList.add('hidden');
      } catch (error) {
        console.error(error);
        button.disabled = false;
        setStatus(status, 'acc.failed', 'bad');
      }
    });
    // Atnācis ar sākuma ekrāna kartīti vai „Mainīt kontu”: pogu otrreiz nespiež.
    if (takeSignInWish() && provider) button.click();
    const wip = provider ? null : h('p', {}, t('span', 'common.wip', { class: 'wip' }));
    return [h('section', { class: 'account-card signin-card' }, ...[wip, t('h2', 'who.signInTitle'), h('div', { class: 'row' }, button), box, status,
      t('p', provider ? 'acc.googleHint' : 'acc.notReady', { class: 'hint' }),
      h('div', { class: 'row' }, action('nav.noteikumi', '#/noteikumi', 'text-link'), action('nav.privatums', '#/privatums', 'text-link'))].filter(Boolean))];
  },
  // Nepieslēgtam konta sadaļu vietā ir pieslēgšanās; pēc tās tajā pašā adresē atveras „Mans konts”.
  konts: account(() => overview(signOut)),
  // Bez licenču servera rāda „Izstrādē” arī nepieslēgtam.
  licence: () => (licenceReady() ? account(licencePage)() : licencePage()),
  'konts-beta': account(betaPage),
  'konts-dati': account(() => dataPage(profile())),
  // Šīs ierīces datus var pārvaldīt arī bez pieslēgšanās.
  'konts-privatums'() {
    const privacy = h('section', { class: 'account-card', id: 'cardPrivacy' }, ...localData(), t('h2', 'acc.accountData'), t('p', 'acc.noServerData'),
      h('div', { class: 'row' }, action('nav.privatums', '#/privatums', 'text-link'), action('nav.noteikumi', '#/noteikumi', 'text-link')));
    return currentUser() ? layout('konts-privatums', [privacy]) : [privacy];
  },
  piekluve() {
    const badge = h('p', { class: 'access-now', id: 'accessNow' });
    put(badge, currentUser() ? 'acc.statusUser' : 'acc.statusGuest');
    return [badge, h('div', { class: 'row' }, action('nav.abonementi', '#/abonementi')), ...blocks(ACCESS[getLang()])];
  }
};
