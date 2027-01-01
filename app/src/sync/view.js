// Sinhronizācijas bloks konta lapā. Redzams, tikai ja pieteikšanās ar Google ir ieslēgta.
import { authProvider, currentUser } from '../account/auth.js';
import { h } from '../shell/dom.js';
import { getLang, put } from '../i18n.js';
import { confirmAction } from '../ui.js';
import { loadProfile } from '../data/profile.js';
import { connect, connected, deleteRemote, disconnect, lastSync, onSync, syncEnabled, syncNow, syncState } from './sync.js';

const t = (tag, key, attrs = {}) => { const n = h(tag, attrs); put(n, key); return n; };
const TONE = { ok: 'ok', offline: 'warn', login: 'warn', account: 'bad', denied: 'bad', error: 'bad' };
let paint = null;
onSync(() => paint?.());

export function driveSection() {
  if (!authProvider()) return [];
  const box = h('div', { id: 'driveSync' });
  paint = () => {
    if (!box.isConnected && box.firstChild) return;
    box.replaceChildren(...content());
    // No citas ierīces saņemtu segvārdu parāda, ja lietotājs lauku pats nav mainījis.
    const name = document.getElementById('profileName');
    if (name && name.value === name.defaultValue) name.value = name.defaultValue = loadProfile().name;
  };
  paint();
  return [box];
}

function content() {
  const state = syncState(), on = syncEnabled(), user = currentUser();
  const status = h('p', { class: 'status', role: 'status', id: 'driveStatus' });
  status.dataset.state = state;
  if (TONE[state]) status.classList.add(TONE[state]);
  if (state === 'ok') put(status, 'drive.ok', { time: new Date(lastSync()).toLocaleTimeString(getLang() === 'lv' ? 'lv-LV' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) });
  else if (state !== 'off') put(status, `drive.${state}`);
  const button = (key, id, run, attrs = {}) => {
    const b = t('button', key, { type: 'button', id, ...attrs });
    b.disabled = state === 'busy';
    b.addEventListener('click', run);
    return b;
  };
  const buttons = [];
  const email = user?.email || '';
  // Pēc lapas pārlādes pietiek ar vienu klikšķi: Google atļauju dod no jauna.
  if (on) buttons.push(button(connected() ? 'drive.now' : 'drive.reconnect', 'driveNow', () => { if (connected()) syncNow(); else connect(email); }, { class: 'go' }),
    button('drive.off', 'driveOff', () => disconnect()));
  else if (user) buttons.push(button('drive.on', 'driveOn', () => { connect(email); }, { class: 'go' }));
  if (on && connected()) buttons.push(button('drive.delete', 'driveDelete', async () => {
    if (await confirmAction({ title: 'dlg.driveTitle', text: 'dlg.driveText', ok: 'dlg.wipeOk' })) await deleteRemote();
  }, { class: 'danger' }));
  if (!on && !user) return [];
  return [t('h2', 'drive.title'), t('p', 'drive.hint'), status, h('div', { class: 'row' }, ...buttons)];
}
