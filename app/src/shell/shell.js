// Kopējā apvalka vadība: adreses (#/lapa), sānu izvēlne, profila izvēlne un BOOT animācija.
import { el, icon } from '../dom.js';
import { put } from '../i18n.js';
import { h, link } from './dom.js';
import { authProvider, currentUser } from '../account/auth.js';
import { licenceState, onLicence } from '../access/licence.js';
import { syncState } from '../sync/sync.js';
import { PAGE_ROUTES } from './pages.js';

export const PREP_ROUTES = { dalibnieki: 'list', aprikojums: 'equip', drosiba: 'safety' };
const SETUP_ROUTES = ['', 'kas', 'vingrinajumi', 'duelis', 'nodarbiba', ...Object.keys(PREP_ROUTES), 'iestatijumi', 'izglitiba'];
export const isPage = (route) => PAGE_ROUTES.includes(route);

// Nezināma adrese atver sākumu.
export function currentRoute() {
  const route = location.hash.replace(/^#\/?/, '').replace(/^savienot\/.*/, 'savienot');
  return SETUP_ROUTES.includes(route) || isPage(route) ? route : '';
}
export const urlFor = (route) => (route ? `#/${route}` : location.pathname + location.search);

// ---------- Sānu izvēlne ----------
export function markRoute(route) {
  document.querySelectorAll('#navDlg a[data-route]').forEach((a) => {
    if (a.dataset.route === route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

function initNav() {
  const dlg = el('navDlg');
  el('menuBtn').addEventListener('click', () => {
    dlg.showModal();
    (dlg.querySelector('[aria-current]') || el('navClose')).focus();
  });
  el('navClose').addEventListener('click', () => dlg.close());
  // Klikšķis uz aptumšotā fona aizver.
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}

// ---------- Izvēlnes saturs atkarībā no vides (maketi 14 un 19) ----------
// [adrese, nosaukuma atslēga, apraksta atslēga, „Izstrādē”]
const MENU = {
  solo: ['menu.groupTraining', [['', 'nav.home'], ['vingrinajumi', 'home.exercises'], ['pamatkurss', 'home.course'], ['progress', 'home.progress'], ['apmaciba', 'home.training'], ['duelis', 'home.duel']]],
  instructor: ['menu.groupLessons', [['', 'nav.home'], ['nodarbiba', 'menu.prepare'], ['vingrinajumi', 'home.exercises'], ['dalibnieki', 'home.participants'], ['rezultati', 'home.results'], ['aprikojums', 'home.equipment'], ['drosiba', 'home.safety'], ['apmaciba', 'home.training']]]
};
const onPhone = () => document.documentElement.classList.contains('phone');
const program = (role) => [
  ...(role === 'solo' ? [['aprikojums', 'home.equipment', 'menu.equipmentSub']] : []),
  ['merki', 'nav.merki', 'menu.libSub'],
  onPhone() ? ['savienot', 'menu.connectPc', 'menu.connectPcSub'] : ['savienot', 'menu.connectPhone', 'menu.connectPhoneSub'],
  ...(document.documentElement.classList.contains('phone') ? [] : [['kas', 'menu.switch', 'menu.switchSub']]),
  ...(onPhone() ? [] : [['projektors', 'nav.projektors', 'menu.projectorSub', true]]),
  ['konts', 'menu.account', 'menu.accountSub', !authProvider()],
  ...(licenceState()?.owner ? [['panelis', 'nav.panelis', 'menu.adminSub']] : []),
  ['iestatijumi', 'nav.iestatijumi', 'menu.settingsSub'],
  ['atbalsts', 'nav.atbalsts', 'menu.helpSub'],
  ['par', 'nav.par', 'menu.aboutSub']
];

let role = 'solo';
export function renderNav(next = role) {
  role = next;
  const item = ([route, key, sub, wip]) => {
    const a = link(`#/${route}`);
    const name = h('span', { class: 'nav-name' }); put(name, key);
    a.append(name);
    if (wip) { const tag = h('span', { class: 'wip' }); put(tag, 'common.wip'); a.append(tag); }
    if (sub) { const small = h('small'); put(small, sub); a.append(small); }
    return h('li', {}, a);
  };
  const group = (key, list) => { const title = h('h3'); put(title, key); return [title, h('ul', {}, ...list.map(item))]; };
  const [key, list] = MENU[role];
  const account = syncState() === 'login' ? 'menu.syncLogin' : currentUser() ? 'menu.signedIn' : 'menu.noAccount';
  // Ceļvedis ir pirmais abās vidēs, ar savu ikonu.
  const tour = item(['celvedis', 'nav.celvedis', 'menu.guideSub']);
  tour.firstChild.insertAdjacentHTML('afterbegin', icon('guide'));
  tour.firstChild.classList.add('nav-guide');
  el('navList').replaceChildren(h('ul', {}, tour), ...group(key, list), ...group('menu.groupStudio', [['studio', 'menu.targets', 'menu.targetsSub']]), ...group('menu.groupProgram', program(role)));
  for (const [id, k] of [['roleName', 'who.' + role], ['navRole', 'who.' + role], ['roleSub', account], ['navRoleSub', account]]) put(el(id), k);
}

// Visas saites ar data-route iet caur go(), lai notiekošu sēriju nevar pazaudēt nejauši.
export function initShell(go) {
  initNav();
  renderNav();
  onLicence(() => renderNav());
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-route]');
    if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (el('navDlg').open) el('navDlg').close();
    go(a.dataset.route);
  });
}

// ---------- BOOT ----------
export const BOOT_MS = 3000;

// Rāda logotipu un tad atklāj jau gatavo sākuma ekrānu. Izlaižams ar klikšķi (pieskārienu) vai taustiņu.
export function playIntro(done) {
  const intro = el('intro');
  const behind = ['appbar', 'setup', 'foot'].map(el);
  behind.forEach((n) => { n.inert = true; });
  intro.style.setProperty('--boot', `${BOOT_MS}ms`);
  intro.classList.remove('hidden');
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    document.removeEventListener('keydown', onKey, true);
    behind.forEach((n) => { n.inert = false; });
    intro.remove();
    done();
  };
  const onKey = (e) => {
    if (!['Escape', 'Enter', ' '].includes(e.key)) return;
    e.preventDefault(); // tas pats taustiņš nedrīkst uzreiz nospiest pogu zem animācijas
    e.stopPropagation();
    finish();
  };
  document.addEventListener('keydown', onKey, true);
  intro.addEventListener('click', finish);
  // Samazinātas kustības režīmā logotips stāv uz vietas (shell.css), bet ekrāns ilgst tikpat.
  const timer = setTimeout(finish, BOOT_MS);
}
