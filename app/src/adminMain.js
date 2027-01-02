// DRYRAY ADMIN savā adresē: galvene, navigācija un sadaļa pēc adreses; dati caur ADMIN kanālu.
import { h, link } from './shell/dom.js';
import { initLang, onLang, put, putRaw } from './i18n.js';
import { call, useAdminChannel } from './access/licence.js';
import { fail } from './access/fail.js';
import { PAGES, adminPage } from './admin/panel.js';
import { APP_VERSION } from './version.js';

useAdminChannel('./api');
const main = document.getElementById('adminMain');
const nav = document.getElementById('adminNav');
const ICONS = { parskats: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z', lietotaji: 'M12 4a4 4 0 110 8 4 4 0 010-8zM4 21c0-4 4-6 8-6s8 2 8 6',
  licences: 'M3 5h18v14H3zM3 10h18M7 15h5', izmeginajumi: 'M12 3a9 9 0 110 18 9 9 0 010-18zM12 7v5l4 2', beta: 'M9 3h6M10 3v6l-6 11h16L14 9V3M7 15h10',
  statistika: 'M4 4v16h16M7 15l4-5 3 3 5-7', sistema: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z' };
const icon = (d) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'ic'); svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path'); path.setAttribute('d', d); svg.append(path);
  return svg;
};
nav.replaceChildren(...PAGES.map((name) => { const a = link(`#/${name}`, { 'data-page': name }); const label = h('span'); put(label, `adm.page.${name}`); a.append(icon(ICONS[name]), label); return a; }));

function show() {
  const wanted = location.hash.slice(2);
  const name = PAGES.includes(wanted) ? wanted : 'parskats';
  for (const a of nav.children) if (a.dataset.page === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  main.replaceChildren(...adminPage(name));
  window.scrollTo(0, 0);
}

initLang();
putRaw(document.getElementById('adminVersion'), `v${APP_VERSION}`);
// Iziet: vispirms anulē šo ADMIN sesiju serverī, tad izrakstās no Cloudflare Access.
document.getElementById('adminOut').addEventListener('click', async () => {
  try { await call('revokeSession', { current: true }); } catch (error) { console.error(error); }
  location.href = '/cdn-cgi/access/logout';
});
call('whoami').then((who) => {
  putRaw(document.getElementById('adminWho'), who.email);
  addEventListener('hashchange', show);
  // Valodas maiņa pārzīmē datumus un skaitļus.
  onLang(show);
  show();
}, (error) => {
  const status = h('p', { class: 'status', role: 'status', id: 'panelStatus' });
  nav.replaceChildren();
  main.replaceChildren(status);
  fail(status, error);
});
