// Dalībnieku pieteikšanās ar QR (posms 03.e): vadītāja saraksts sadaļā „Dalībnieki” un anketa dalībnieka telefonā.
import { h } from '../shell/dom.js';
import { el } from '../dom.js';
import { num, put, t } from '../i18n.js';
import { download } from '../edu/library.js';
import { csvCell } from './history.js';
import { RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { newSecret } from '../connect/pairing.js';
import { openRegistration, sendRegistration } from '../connect/register.js';
import { FIELDS_MAX, KEEP_DAYS, LABEL_MAX, VALUE_MAX, cleanFields, cleanPerson, expired, loadPeople, savePeople, upsertPerson } from '../data/people.js';
import { button, qr, status, text } from './connectUi.js';

const POSITIONS = 4;
const POLL_MS = 2000;
// Starpnieks kodu tur 10 minūtes; jaunu parāda pirms tam, veco vēl kādu brīdi klausās.
const RENEW_MS = 9 * 60 * 1000;

// ---------- Vadītāja saraksts un QR logs ----------
let draw = () => {};
let session = 0; // atvērtā QR loga numurs; aizverot mainās

const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)));

const fullName = (p) => `${p.name} ${p.surname}`;

async function showQr() {
  const dlg = el('regDlg'), body = el('regBody');
  const mine = ++session;
  dlg.showModal();
  if (!RELAY_URL) { body.replaceChildren(text('conn.off')); return; }
  const rooms = [];
  let current = null, since = 0;
  const count = h('p', { class: 'reg-count', role: 'status' });
  const latest = h('ul', { class: 'reg-latest' });
  const listed = () => {
    const { list } = loadPeople();
    put(count, 'reg.count', { n: list.length });
    latest.replaceChildren(...list.slice(-4).reverse().map((p) => h('li', {}, fullName(p))));
  };
  body.replaceChildren(status('conn.preparing'));
  while (mine === session) {
    try {
      if (!current || Date.now() - since > RENEW_MS) {
        const secret = newSecret();
        const room = await openRegistration({ relay: createRelay(RELAY_URL), secret });
        if (mine !== session) return;
        current = room; since = Date.now();
        rooms.unshift(room);
        rooms.length = Math.min(rooms.length, 2);
        const url = `${location.origin}${location.pathname}#/savienot/p/${secret}/${b64(JSON.stringify(loadPeople().fields))}`;
        listed();
        body.replaceChildren(status('reg.scan'), qr(url), h('details', {}, text('conn.address', 'summary'), h('code', { class: 'conn-url' }, url)), count, latest, text('reg.keepOpen', 'small'));
      }
      for (const room of rooms) {
        for (const data of await room.take()) {
          const person = cleanPerson({ ...data.entry, time: Date.now() }, loadPeople().fields);
          // Nesaglabātu anketu neapstiprina: telefonā tad redz, ka nav saņemts.
          if (!person || !upsertPerson(person)) continue;
          listed(); draw();
          await room.answer(data.reply);
        }
      }
    } catch (e) {
      if (mine !== session) return;
      // Īslaicīga tīkla kļūda: turpina. Citādi sāk ar jaunu kodu.
      if (e.code !== 'network') current = null;
      if (!rooms.length) body.replaceChildren(status('conn.errNetwork', 'bad'));
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}

function exportCsv() {
  const { fields, list } = loadPeople();
  const rows = [[t('reg.name'), t('reg.surname'), ...fields, t('reg.added')], ...list.map((p) => [p.name, p.surname, ...fields.map((f) => p.values[f] || ''), new Date(p.time).toISOString().slice(0, 10)])];
  download(`dryray-dalibnieki-${new Date().toISOString().slice(0, 10)}.csv`, `\uFEFF${rows.map((r) => r.map(csvCell).join(';')).join('\r\n')}\r\n`, 'text/csv;charset=utf-8');
}

// Poga, kas pirms neatgriezeniskas darbības prasa otru spiedienu.
function sure(key, fn) {
  const b = button(key, () => {
    if (!b.dataset.sure) { b.dataset.sure = '1'; put(b, 'grp.deleteSure'); return; }
    fn();
  }, 'danger');
  return b;
}

const field = (label, input) => h('label', { class: 'field' }, h('span', {}, label), input);
const textInput = (value, max, attrs = {}) => {
  const i = h('input', { type: 'text', maxlength: max, autocomplete: 'off', ...attrs });
  i.value = value;
  return i;
};

export function registrationPanel({ onNames }) {
  let next = 0;        // no kura sākas nākamā maiņa
  let editing = null;  // labojamā ieraksta id
  let settingsOpen = false;
  let drawn = '';

  const render = () => {
    const box = el('regBox');
    const data = loadPeople();
    const key = [document.documentElement.lang, editing, JSON.stringify(data)].join('|');
    if (key === drawn) return;
    drawn = key;
    const change = (fn) => { const d = loadPeople(); fn(d); savePeople(d); render(); };

    const open = button('reg.open', showQr, 'go');
    open.id = 'regOpen';
    const parts = [text('reg.hint', 'p', { class: 'hint' }), open];

    const rows = data.list.map((p) => {
      if (editing === p.id) {
        const name = textInput(p.name, VALUE_MAX), surname = textInput(p.surname, VALUE_MAX);
        const extra = data.fields.map((f) => [f, textInput(p.values[f] || '', VALUE_MAX)]);
        const error = text('reg.needName', 'p', { class: 'field-error hidden', role: 'alert' });
        const save = button('reg.save', () => {
          const person = cleanPerson({ id: p.id, time: p.time, name: name.value, surname: surname.value, values: Object.fromEntries(extra.map(([f, i]) => [f, i.value])) }, data.fields);
          if (!person) { error.classList.remove('hidden'); return; }
          editing = null;
          change((d) => { d.list = d.list.map((x) => (x.id === p.id ? person : x)); });
        }, 'go');
        const reg = h('li', { class: 'reg-edit' });
        const nameLabel = field('', name), surnameLabel = field('', surname);
        put(nameLabel.firstChild, 'reg.name'); put(surnameLabel.firstChild, 'reg.surname');
        reg.append(nameLabel, surnameLabel, ...extra.map(([f, i]) => field(f, i)), error, h('div', { class: 'group-row' }, save, button('common.cancel', () => { editing = null; render(); })));
        return reg;
      }
      const details = data.fields.map((f) => p.values[f]).filter(Boolean).join(' · ');
      const old = expired(p, data.keepDays);
      return h('li', {},
        h('div', { class: 'reg-who' }, h('b', {}, fullName(p)), details ? h('span', {}, details) : null, old ? text('reg.expired', 'span', { class: 'reg-old' }) : null),
        button('reg.edit', () => { editing = p.id; render(); }),
        sure('reg.delete', () => change((d) => { d.list = d.list.filter((x) => x.id !== p.id); })));
    });

    if (rows.length) {
      const put4 = button('grp.fill', () => {
        const { list } = loadPeople();
        if (next >= list.length) next = 0;
        const shift = list.slice(next, next + POSITIONS);
        next += shift.length;
        onNames(shift.map(fullName));
      });
      put4.id = 'regFill';
      const save = button('reg.export', exportCsv);
      save.id = 'regExport';
      const title = h('p', { class: 'reg-count' });
      put(title, 'reg.count', { n: data.list.length });
      const old = data.list.filter((p) => expired(p, data.keepDays));
      parts.push(title, h('ul', { class: 'reg-list' }, ...rows),
        h('div', { class: 'group-row' }, put4, save,
          old.length ? sure('reg.deleteExpired', () => change((d) => { d.list = d.list.filter((p) => !expired(p, d.keepDays)); })) : null,
          sure('reg.deleteAll', () => change((d) => { d.list = []; }))));
    }

    const fields = textInput(data.fields.join(', '), (LABEL_MAX + 2) * FIELDS_MAX, { id: 'regFields' });
    fields.addEventListener('change', () => change((d) => { d.fields = cleanFields(fields.value.split(',')); }));
    const keep = h('select', { id: 'regKeep' }, ...KEEP_DAYS.map((n) => h('option', { value: n }, n ? t('reg.days', { n: num(n, 0) }) : t('reg.keepAlways'))));
    keep.value = String(data.keepDays);
    keep.addEventListener('change', () => change((d) => { d.keepDays = Number(keep.value); }));
    const fieldsLabel = field('', fields), keepLabel = field('', keep);
    put(fieldsLabel.firstChild, 'reg.fields'); put(keepLabel.firstChild, 'reg.keep');
    const settings = h('details', { class: 'reg-settings', open: settingsOpen }, text('reg.settings', 'summary'), fieldsLabel, keepLabel, text('reg.keepHint', 'p', { class: 'hint' }));
    settings.addEventListener('toggle', () => { settingsOpen = settings.open; });
    parts.push(settings);
    box.className = 'reg-box';
    box.replaceChildren(...parts);
  };

  draw = render;
  el('regClose').addEventListener('click', () => el('regDlg').close());
  el('regDlg').addEventListener('close', () => { session += 1; el('regBody').replaceChildren(); });
  return { draw: render };
}

// ---------- Dalībnieka telefons ----------
const CODE = /^#\/savienot\/p\/([A-Za-z0-9_-]{43})\/([A-Za-z0-9_-]{0,400})$/;
let form = null; // { secret, fields, id, name, surname, values }
let step = 'idle';
let changed = () => {};
export const onRegisterChange = (fn) => { changed = fn; };
export const hasRegister = () => form !== null;
const set = (next) => { step = next; changed(); };

export function takeRegisterCode() {
  const m = location.hash.match(CODE);
  if (!m) return false;
  history.replaceState(history.state, '', '#/savienot');
  let fields = [];
  try { fields = cleanFields(JSON.parse(unb64(m[2]))); } catch (_) { /* bojāta adrese: tikai vārds un uzvārds */ }
  form = { secret: m[1], fields, id: newSecret().slice(0, 22), name: '', surname: '', values: {} };
  step = 'idle';
  return true;
}

async function send() {
  const current = form;
  set('sending');
  try {
    const entry = { id: current.id, name: current.name, surname: current.surname, values: current.values };
    await sendRegistration({ relay: createRelay(RELAY_URL), secret: current.secret, entry });
    if (form === current) set('done');
  } catch (e) {
    if (form === current) set(['gone', 'used'].includes(e.code) ? 'gone' : 'failed');
  }
}

export function registerView() {
  const box = (...nodes) => [h('div', { class: 'conn reg-form', 'data-step': step, 'data-side': 'form' }, ...nodes.filter(Boolean))];
  if (step === 'sending') return box(status('reg.sending'));
  if (step === 'done') return box(status('reg.done', 'ok'), h('p', { class: 'reg-me' }, `${form.name} ${form.surname}`.trim()), button('reg.again', () => set('idle')));
  if (step === 'gone') return box(status('conn.errCode', 'bad'), text('conn.boardHow'));
  const input = (label, value, onInput, attrs = {}) => {
    const i = textInput(value, VALUE_MAX, attrs);
    i.addEventListener('input', () => onInput(i.value));
    const wrap = field(label, i);
    return wrap;
  };
  const name = input(t('reg.name'), form.name, (v) => { form.name = v; }, { id: 'regName', autocomplete: 'given-name' });
  const surname = input(t('reg.surname'), form.surname, (v) => { form.surname = v; }, { id: 'regSurname', autocomplete: 'family-name' });
  const extra = form.fields.map((f) => input(f, form.values[f] || '', (v) => { form.values[f] = v; }));
  const error = text('reg.needName', 'p', { class: 'field-error hidden', role: 'alert' });
  const submit = text('reg.send', 'button', { type: 'submit', class: 'go' });
  const node = h('form', { novalidate: true }, name, surname, ...extra, error, submit);
  node.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!cleanPerson({ ...form, time: 0 }, form.fields)) { error.classList.remove('hidden'); return; }
    send();
  });
  return box(step === 'failed' ? status('reg.failed', 'bad') : null, text('reg.formTitle', 'h2'), node, text('reg.privacy', 'small'));
}
