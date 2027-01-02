// Sinhronizācijas bloks konta lapā. Redzams, tikai ja pieteikšanās ar Google ir ieslēgta.
import { authProvider, currentUser } from '../account/auth.js';
import { h } from '../shell/dom.js';
import { getLang, put } from '../i18n.js';
import { confirmAction } from '../ui.js';
import { loadProfile } from '../data/profile.js';
import { PASSWORD_MIN, connect, connected, deleteRemote, disconnect, lastSync, leaderState, onSync, resetPassword, syncEnabled, syncNow, syncState, unlock } from './sync.js';

const t = (tag, key, attrs = {}) => { const n = h(tag, attrs); put(n, key); return n; };
const TONE = { ok: 'ok', offline: 'warn', login: 'warn', account: 'bad', denied: 'bad', error: 'bad' };
let paint = null;
onSync(() => paint?.());

export function driveSection() {
  if (!authProvider()) return [];
  const box = h('div', { id: 'driveSync' });
  paint = () => {
    if (!box.isConnected && box.firstChild) return;
    // Pārzīmējot nepazūd pusē ierakstīta parole.
    const typed = [...box.querySelectorAll('#leaderForm input')].map((i) => ({ id: i.id, value: i.value, checked: i.checked, focus: i === document.activeElement }));
    box.replaceChildren(...content());
    for (const old of typed) {
      const input = box.querySelector(`#${old.id}`);
      if (!input) continue;
      input.value = old.value;
      input.checked = old.checked;
      if (old.focus) input.focus();
    }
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
  else put(status, state === 'off' ? 'drive.notConnected' : `drive.${state}`);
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
  return [t('h2', 'drive.title'), t('p', 'drive.hint'), status, h('div', { class: 'row' }, ...buttons), ...(on ? leaderPart(state) : [])];
}

// Dalībnieku datu parole: redzama tikai tam, kam ir ko šifrēt.
function leaderPart(state) {
  const mode = leaderState();
  if (mode === 'none' || !connected() || state === 'account') return [];
  const note = t('p', `drive.leader.${mode}`, { class: 'status', id: 'leaderStatus' });
  note.dataset.state = mode;
  note.classList.add(mode === 'open' ? 'ok' : 'warn');
  const head = t('h3', 'drive.leader.title');
  if (mode === 'open') return [head, note];
  const field = (id, key) => {
    const input = h('input', { id, type: 'password', autocomplete: mode === 'new' ? 'new-password' : 'current-password', maxlength: 200 });
    return [h('div', { class: 'field-row' }, t('label', key, { for: id }), input), input];
  };
  const [first, password] = field('leaderPassword', 'drive.leader.password');
  const [second, repeat] = mode === 'new' ? field('leaderRepeat', 'drive.leader.repeat') : [null, null];
  const remember = h('input', { id: 'leaderRemember', type: 'checkbox' });
  const wrong = h('p', { class: 'status bad', role: 'alert', id: 'leaderError' });
  const form = h('form', { class: 'account-form', id: 'leaderForm' }, first, second,
    h('label', { class: 'check' }, remember, t('span', 'drive.leader.remember')),
    t('button', mode === 'new' ? 'drive.leader.set' : 'drive.leader.unlock', { type: 'submit', class: 'go' }), wrong);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (password.value.length < PASSWORD_MIN) { put(wrong, 'drive.leader.short', { n: PASSWORD_MIN }); return; }
    if (repeat && repeat.value !== password.value) { put(wrong, 'drive.leader.differ'); return; }
    const value = password.value;
    if (!(await unlock(value, remember.checked))) {
      // Sadaļa pa to laiku pārzīmēta: kļūdu ieraksta jaunajā.
      const shown = document.getElementById('leaderError');
      if (shown) put(shown, 'drive.leader.wrong');
    }
  });
  const out = [head, note, form, t('p', 'drive.leader.limits', { class: 'note' })];
  if (mode === 'locked') {
    const reset = t('button', 'drive.leader.reset', { type: 'button', class: 'danger', id: 'leaderReset' });
    reset.addEventListener('click', async () => {
      if (await confirmAction({ title: 'dlg.leaderResetTitle', text: 'dlg.leaderResetText', ok: 'dlg.wipeOk' })) await resetPassword();
    });
    out.push(h('div', { class: 'row' }, reset));
  }
  return out;
}
