// DRYRAY ADMIN savā adresē: tie paši paneļa un beta sadaļas skati, kas programmā, bet caur ADMIN kanālu.
import { h, link } from './shell/dom.js';
import { initLang, put, putRaw } from './i18n.js';
import { call, useAdminChannel } from './access/licence.js';
import { adminPanel } from './access/admin.js';
import { betaAdmin } from './access/betaAdmin.js';
import { fail } from './access/fail.js';

useAdminChannel('./api');
const main = document.getElementById('adminMain');

function page() {
  if (location.hash !== '#/beta') return adminPanel(fail);
  const status = h('p', { class: 'status', role: 'status', id: 'panelStatus' });
  const back = link('#/panelis', { class: 'btn-link' });
  put(back, 'nav.panelis');
  return [status, h('div', { id: 'adminBody' }, h('div', { class: 'row' }, back), ...betaAdmin(status, fail))];
}
const show = () => main.replaceChildren(...page());

initLang();
addEventListener('hashchange', show);
call('whoami').then((who) => { putRaw(document.getElementById('adminWho'), who.email); show(); }, (error) => {
  const status = h('p', { class: 'status', role: 'status', id: 'panelStatus' });
  main.replaceChildren(status);
  fail(status, error);
});
