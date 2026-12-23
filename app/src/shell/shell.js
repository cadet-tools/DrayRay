// Kopējā apvalka vadība: adreses (#/lapa), sānu izvēlne, profila izvēlne un BOOT animācija.
import { el } from '../dom.js';
import { put, putRaw, onLang } from '../i18n.js';
import { currentUser, onAuth } from '../account/auth.js';
import { signOut } from '../account/views.js';
import { h, link } from './dom.js';
import { PAGE_ROUTES } from './pages.js';

const SETUP_ROUTES = ['', 'iestatijumi', 'izglitiba'];
export const isPage = (route) => PAGE_ROUTES.includes(route);

// Nezināma adrese atver sākumu.
export function currentRoute() {
  const route = location.hash.replace(/^#\/?/, '');
  return SETUP_ROUTES.includes(route) || isPage(route) ? route : '';
}
export const urlFor = (route) => (route ? `#/${route}` : location.pathname + location.search);

// ---------- Sānu izvēlne ----------
export function markRoute(route) {
  document.querySelectorAll('#navDlg a[data-route], #foot a[data-route]').forEach((a) => {
    if (a.dataset.route === route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

function initNav() {
  const dlg = el('navDlg');
  el('menuBtn').addEventListener('click', () => {
    closeProfile();
    dlg.showModal();
    (dlg.querySelector('[aria-current]') || el('navClose')).focus();
  });
  el('navClose').addEventListener('click', () => dlg.close());
  // Klikšķis uz aptumšotā fona aizver.
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}

// ---------- Profila izvēlne ----------
function renderProfile() {
  const user = currentUser();
  const item = (route, key) => { const a = link(`#/${route}`); put(a, key); return h('li', {}, a); };
  const who = h('p', { class: 'profile-who' });
  if (user) putRaw(who, user.name || user.email); else put(who, 'acc.guest');
  let items;
  if (user) {
    const out = h('button', { type: 'button', class: 'plain' });
    put(out, 'nav.signOut');
    out.addEventListener('click', () => { closeProfile(); signOut(); });
    items = [item('konts', 'nav.konts'), item('konts-privatums', 'nav.kontsPrivatums'), item('piekluve', 'nav.piekluve'), h('li', {}, out)];
  } else {
    items = [item('pieteikties', 'nav.pieteikties'), item('registreties', 'nav.registreties'), item('piekluve', 'nav.piekluve'), item('konts-privatums', 'nav.kontsPrivatums')];
  }
  el('profileMenu').replaceChildren(who, h('ul', {}, ...items));
  el('profileMenu').dataset.state = user ? 'user' : 'guest';
  el('loginLink').classList.toggle('hidden', !!user);
}

export function closeProfile(focus = false) {
  if (el('profileMenu').classList.contains('hidden')) return;
  el('profileMenu').classList.add('hidden');
  el('profileBtn').setAttribute('aria-expanded', 'false');
  if (focus) el('profileBtn').focus();
}

function initProfile() {
  el('profileBtn').addEventListener('click', () => {
    const open = el('profileMenu').classList.toggle('hidden') === false;
    el('profileBtn').setAttribute('aria-expanded', String(open));
  });
  const box = el('profileBtn').parentElement;
  document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) closeProfile(); });
  box.addEventListener('focusout', (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) closeProfile(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeProfile(box.contains(document.activeElement)); });
  renderProfile();
  onAuth(renderProfile);
  onLang(renderProfile);
}

// Visas saites ar data-route iet caur go(), lai notiekošu sēriju nevar pazaudēt nejauši.
export function initShell(go) {
  initNav();
  initProfile();
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-route]');
    if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    closeProfile();
    if (el('navDlg').open) el('navDlg').close();
    go(a.dataset.route);
  });
}

// ---------- BOOT ----------
export const BOOT_MS = 3000;
const BOOT_REDUCED_MS = 700;

// Rāda logotipu un tad atklāj jau gatavo sākuma ekrānu. Izlaižams ar pogu, klikšķi vai taustiņu.
export function playIntro(done) {
  const intro = el('intro');
  const behind = ['appbar', 'setup', 'foot'].map(el);
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  behind.forEach((n) => { n.inert = true; });
  intro.style.setProperty('--boot', `${BOOT_MS}ms`);
  intro.classList.remove('hidden');
  el('introSkip').focus({ preventScroll: true });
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
  const timer = setTimeout(finish, reduced ? BOOT_REDUCED_MS : BOOT_MS);
}
