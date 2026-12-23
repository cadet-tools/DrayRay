// Kontu saskarne: pieteikšanās, reģistrācija, paroles atjaunošana, konts, privātums un piekļuves statuss.
// Viesim un pieteiktam lietotājam ir atšķirīgs skats. Formas pārbauda ievadi, bet bez pakalpojuma neko nesūta un neglabā.
import { authChanged, authProvider, currentUser } from './auth.js';
import { h, link, blocks } from '../shell/dom.js';
import { getLang, put, putRaw } from '../i18n.js';
import { confirmAction, setStatus, toast } from '../ui.js';
import { download } from '../edu/library.js';
import ACCESS from '../content/access.js';

export const PASSWORD_MIN = 12;

const t = (tag, key, attrs = {}) => { const n = h(tag, attrs); put(n, key); return n; };
const action = (key, href, cls = 'btn-link') => { const a = link(href, { class: cls }); put(a, key); return a; };

const CHECKS = {
  name: (v) => (v.trim() ? '' : 'acc.errName'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'acc.errEmail'),
  password: (v) => (v ? '' : 'acc.errPassword'),
  newPassword: (v) => (v.length >= PASSWORD_MIN ? '' : 'acc.errShort'),
  repeat: (v, form) => (v && v === form.querySelector('[data-check=newPassword]').value ? '' : 'acc.errRepeat'),
  accept: (v, form, input) => (input.checked ? '' : 'acc.errAccept')
};
const TYPES = { name: 'text', email: 'email', password: 'password', newPassword: 'password', repeat: 'password', accept: 'checkbox' };
const FILL = { name: 'name', email: 'username', password: 'current-password', newPassword: 'new-password', repeat: 'new-password' };

function field(check, labelKey) {
  const id = `f-${check}`;
  const input = h('input', { id, type: TYPES[check], 'data-check': check, autocomplete: FILL[check], required: true, 'aria-describedby': `${id}-err`, maxlength: check === 'accept' ? false : 200 });
  const error = h('p', { class: 'field-error hidden', id: `${id}-err` });
  const label = t('label', labelKey, { for: id });
  return h('div', { class: check === 'accept' ? 'field-row field-check' : 'field-row' }, ...(check === 'accept' ? [input, label] : [label, input]), error);
}

// submit: (vērtības, pakalpojums) => Promise; done: teksta atslēga pēc izdošanās.
function form(fields, button, submit, done) {
  const status = h('p', { class: 'status', role: 'status' });
  const f = h('form', { class: 'account-form', novalidate: true }, ...fields, t('button', button, { type: 'submit', class: 'go' }), status);
  const validate = (input) => {
    const key = CHECKS[input.dataset.check](input.value, f, input);
    const error = f.querySelector(`#${input.id}-err`);
    if (key) put(error, key, { n: PASSWORD_MIN });
    error.classList.toggle('hidden', !key);
    input.setAttribute('aria-invalid', String(!!key));
    return !key;
  };
  f.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') validate(e.target); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inputs = [...f.querySelectorAll('input')];
    const bad = inputs.filter((i) => !validate(i));
    if (bad.length) { setStatus(status, null); bad[0].focus(); return; }
    const values = Object.fromEntries(inputs.map((i) => [i.dataset.check, i.value]));
    // Parole nepaliek laukā ne mirkli ilgāk, nekā vajag.
    inputs.filter((i) => i.type === 'password').forEach((i) => { i.value = ''; });
    const provider = authProvider();
    if (!provider) { setStatus(status, 'acc.noService', 'warn'); return; }
    try {
      await submit(values, provider);
      setStatus(status, done, 'ok');
      authChanged();
    } catch (error) {
      console.error(error);
      setStatus(status, 'acc.failed', 'bad');
    }
  });
  return f;
}

const notReady = () => (authProvider() ? null : t('p', 'acc.notReady', { class: 'note' }));
const signedIn = () => [t('p', 'acc.signedInAlready'), action('nav.konts', '#/konts')];
const needSignIn = () => [t('p', 'acc.needSignIn', { class: 'note' }), h('div', { class: 'row' }, action('nav.pieteikties', '#/pieteikties'), action('nav.registreties', '#/registreties'), action('nav.kontsPrivatums', '#/konts-privatums'), action('nav.piekluve', '#/piekluve'))];

export async function signOut() {
  await authProvider()?.signOut();
  authChanged();
}

const localKeys = () => Object.keys(localStorage).filter((k) => k.startsWith('dryray'));

function localData() {
  const count = h('p', { id: 'dataCount' });
  put(count, 'acc.dataCount', { n: localKeys().length });
  const save = t('button', 'acc.dataExport', { type: 'button', id: 'dataExport' });
  save.addEventListener('click', () => {
    download('dryray-mani-dati.json', JSON.stringify(Object.fromEntries(localKeys().map((k) => [k, localStorage.getItem(k)])), null, 2));
  });
  const wipe = t('button', 'acc.dataDelete', { type: 'button', id: 'dataDelete', class: 'danger' });
  wipe.addEventListener('click', async () => {
    if (!(await confirmAction({ title: 'dlg.wipeTitle', text: 'dlg.wipeText', ok: 'dlg.wipeOk' }))) return;
    try { localKeys().forEach((k) => localStorage.removeItem(k)); } catch (_) { toast('toast.noStorage', 'warn'); return; }
    location.reload();
  });
  return [t('h2', 'acc.localData'), t('p', 'acc.localDataHint'), count, h('div', { class: 'row' }, save, wipe)];
}

export const VIEWS = {
  pieteikties() {
    if (currentUser()) return signedIn();
    return [notReady(),
      form([field('email', 'acc.email'), field('password', 'acc.password')], 'nav.pieteikties', (v, p) => p.signIn(v.email, v.password), 'acc.signedIn'),
      h('div', { class: 'row' }, action('acc.forgot', '#/parole', 'text-link'), action('acc.noAccount', '#/registreties', 'text-link'))];
  },
  registreties() {
    if (currentUser()) return signedIn();
    return [notReady(),
      form([field('name', 'acc.name'), field('email', 'acc.email'), field('newPassword', 'acc.newPassword'), field('repeat', 'acc.repeat'), field('accept', 'acc.accept')],
        'nav.registreties', (v, p) => p.signUp(v.name.trim(), v.email.trim(), v.newPassword), 'acc.registered'),
      h('div', { class: 'row' }, action('nav.noteikumi', '#/noteikumi', 'text-link'), action('nav.privatums', '#/privatums', 'text-link'), action('acc.haveAccount', '#/pieteikties', 'text-link'))];
  },
  parole() {
    return [notReady(),
      t('p', 'acc.resetHint'),
      form([field('email', 'acc.email')], 'acc.sendLink', (v, p) => p.resetPassword(v.email.trim()), 'acc.linkSent'),
      action('acc.backToSignIn', '#/pieteikties', 'text-link')];
  },
  konts() {
    const user = currentUser();
    if (!user) return needSignIn();
    const name = h('dd'); putRaw(name, user.name || '—');
    const email = h('dd'); putRaw(email, user.email || '—');
    const out = t('button', 'nav.signOut', { type: 'button' });
    out.addEventListener('click', () => { signOut(); });
    return [h('dl', { class: 'facts' }, t('dt', 'acc.name'), name, t('dt', 'acc.email'), email),
      h('div', { class: 'row' }, action('nav.kontsPrivatums', '#/konts-privatums'), action('nav.piekluve', '#/piekluve'), out)];
  },
  'konts-privatums'() {
    const account = currentUser()
      ? [t('h2', 'acc.accountData'), t('p', 'acc.accountDataHint')]
      : [t('h2', 'acc.accountData'), t('p', 'acc.guestNoData')];
    return [...localData(), ...account, action('nav.privatums', '#/privatums', 'text-link')];
  },
  piekluve() {
    const badge = h('p', { class: 'access-now', id: 'accessNow' });
    put(badge, currentUser() ? 'acc.statusUser' : 'acc.statusGuest');
    return [badge, ...blocks(ACCESS[getLang()])];
  }
};
