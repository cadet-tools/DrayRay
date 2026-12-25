// Vadītāja nodarbība sadaļā „Dalībnieki”: reģistrācija ar QR, dalībnieku saraksts un iestatījumi.
import { h } from '../shell/dom.js';
import { el } from '../dom.js';
import { num, put, t } from '../i18n.js';
import { download } from '../edu/library.js';
import { csvCell } from './history.js';
import { RELAY_URL } from '../connect/config.js';
import { newSecret } from '../connect/pairing.js';
import { FIELDS_MAX, KEEP_DAYS, LABEL_MAX, OPTIONS, PROFILE_MAX, VALUE_MAX, cleanFields, cleanPerson, expired, fullName, loadPeople, savePeople } from '../data/people.js';
import { approve, currentLesson, endLesson, forget, isConnected, onLessonChange, openLesson } from './lesson.js';
import { button, qr, status, text } from './connectUi.js';

const OPTION_TEXT = {
  register: 'reg.optRegister', presence: 'reg.optPresence', approval: 'reg.optApproval', liveView: 'reg.optLive',
  results: 'reg.optResults', duration: 'reg.optDuration', fullscreen: 'reg.optFullscreen', awake: 'reg.optAwake'
};

const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
export const lessonUrl = (lesson) => `${location.origin}${location.pathname}#/savienot/p/${lesson.secret}/${b64(JSON.stringify({ f: loadPeople().fields, g: loadPeople().group }))}`;

const clockText = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
setInterval(() => {
  const lesson = currentLesson();
  const node = document.querySelector('.reg-duration');
  if (lesson && node) node.textContent = clockText(Date.now() - lesson.started);
}, 500);

function drawQr() {
  const lesson = currentLesson(), body = el('regBody');
  if (!el('regDlg').open || !lesson) return;
  const { list } = loadPeople();
  let count = body.querySelector('.reg-count');
  if (body.dataset.url !== lessonUrl(lesson)) {
    body.dataset.url = lessonUrl(lesson);
    count = h('p', { class: 'reg-count', role: 'status' });
    body.replaceChildren(status('reg.scan'), qr(body.dataset.url), h('details', {}, text('conn.address', 'summary'), h('code', { class: 'conn-url' }, body.dataset.url)),
      copyButton(body.dataset.url), count, h('ul', { class: 'reg-latest' }), text('reg.keepOpen', 'small'));
  }
  put(count, 'reg.count', { n: list.length });
  body.querySelector('.reg-latest').replaceChildren(...list.slice(-4).reverse().map((p) => h('li', {}, fullName(p))));
}

// Tā pati adrese, kas QR kodā, lai to var nosūtīt kā saiti.
function copyButton(url) {
  const b = button('reg.copy', () => navigator.clipboard?.writeText(url).then(() => put(b, 'reg.copied')).catch(() => {}));
  return b;
}

function showQr() {
  const dlg = el('regDlg'), body = el('regBody');
  body.dataset.url = '';
  dlg.showModal();
  if (!RELAY_URL) { body.replaceChildren(text('conn.off')); return; }
  openLesson();
  drawQr();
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

const field = (key, input) => {
  const label = h('span');
  if (key.startsWith('reg.')) put(label, key); else label.textContent = key;
  return h('label', { class: 'field' }, label, input);
};
const textInput = (value, max, attrs = {}) => {
  const i = h('input', { type: 'text', maxlength: max, autocomplete: 'off', ...attrs });
  i.value = value;
  return i;
};
const chip = (key, cls) => text(key, 'span', { class: `reg-chip ${cls}` });

export function registrationPanel({ onNames, shiftSize }) {
  let next = 0;        // no kura sākas nākamā maiņa
  let editing = null;  // labojamā ieraksta id vai 'new'
  let settingsOpen = false;
  let drawn = '';

  const render = () => {
    const box = el('regBox');
    const data = loadPeople();
    const lesson = currentLesson();
    const o = data.options;
    const key = [document.documentElement.lang, editing, JSON.stringify(data), lesson?.started, data.list.map((p) => isConnected(p.id)).join()].join('|');
    if (key === drawn) return;
    drawn = key;
    const change = (fn) => { const d = loadPeople(); fn(d); savePeople(d); render(); };

    const parts = [text('reg.hint', 'p', { class: 'hint' })];
    if (o.register) {
      const group = textInput(data.group, LABEL_MAX, { id: 'regGroup' });
      group.addEventListener('change', () => change((d) => { d.group = group.value.trim(); }));
      parts.push(field('reg.group', group));
      const open = button(lesson ? 'reg.showQr' : 'reg.open', showQr, 'go');
      open.id = 'regOpen';
      parts.push(open);
    }
    if (lesson) {
      const label = text('reg.running', 'span');
      parts.push(h('div', { class: 'reg-lesson' }, h('p', { class: 'reg-count' }, label, o.duration ? h('b', { class: 'reg-duration' }, clockText(Date.now() - lesson.started)) : null),
        sure('reg.end', () => { endLesson(); render(); })));
    }

    // Labošana un pievienošana ar roku.
    const editor = (p) => {
      const name = textInput(p.name, VALUE_MAX, { class: 'reg-first' }), surname = textInput(p.surname, VALUE_MAX, { class: 'reg-last' });
      const extra = data.fields.map((f) => [f, textInput(p.values[f] || '', VALUE_MAX)]);
      const error = text('reg.needName', 'p', { class: 'field-error hidden', role: 'alert' });
      const save = button('reg.save', () => {
        const person = cleanPerson({ ...p, name: name.value, surname: surname.value, values: Object.fromEntries(extra.map(([f, i]) => [f, i.value])) }, data.fields);
        if (!person) { error.classList.remove('hidden'); return; }
        editing = null;
        change((d) => { const i = d.list.findIndex((x) => x.id === p.id); if (i < 0) d.list.push(person); else d.list[i] = person; });
      }, 'go');
      return h('li', { class: 'reg-edit' }, field('reg.name', name), field('reg.surname', surname), ...extra.map(([f, i]) => field(f, i)), error,
        h('div', { class: 'group-row' }, save, button('common.cancel', () => { editing = null; render(); })));
    };

    const rows = data.list.map((p) => {
      if (editing === p.id) return editor(p);
      const details = data.fields.map((f) => p.values[f]).filter(Boolean).join(' · ');
      const chips = [
        expired(p, data.keepDays) ? chip('reg.expired', 'reg-old') : null,
        lesson && isConnected(p.id) ? chip('reg.online', 'ok') : null,
        lesson && o.presence ? chip(p.present ? 'reg.present' : 'reg.absent', p.present ? 'ok' : 'wait') : null,
        lesson && o.approval && p.approved ? chip('reg.approved', 'ok') : null
      ].filter(Boolean);
      const needsApproval = lesson && o.approval && !p.approved && (!o.presence || p.present);
      return h('li', {},
        h('div', { class: 'reg-who' }, h('b', {}, fullName(p)), details ? h('span', {}, details) : null, chips.length ? h('div', { class: 'reg-chips' }, ...chips) : null),
        needsApproval ? button('reg.approve', () => { approve(p.id); render(); }, 'go') : null,
        button('reg.edit', () => { editing = p.id; render(); }),
        sure('reg.delete', () => { forget(p.id); change((d) => { d.list = d.list.filter((x) => x.id !== p.id); }); }));
    });
    if (editing === 'new') rows.push(editor({ id: newSecret().slice(0, 22), name: '', surname: '', values: {}, time: Date.now() }));

    const title = h('p', { class: 'reg-count' });
    const waiting = lesson && o.approval ? data.list.filter((p) => !p.approved && (!o.presence || p.present)) : [];
    put(title, 'reg.count', { n: data.list.length });
    if (data.list.length) parts.push(title);
    if (rows.length) parts.push(h('ul', { class: 'reg-list' }, ...rows));

    const actions = [];
    if (waiting.length > 1) {
      const all = button('reg.approveAll', () => { waiting.forEach((p) => approve(p.id)); render(); }, 'go');
      all.id = 'regApproveAll';
      actions.push(all);
    }
    const add = button('reg.add', () => { editing = 'new'; render(); });
    add.id = 'regAdd';
    actions.push(add);
    if (data.list.length) {
      const fill = button('grp.fill', () => {
        const { list } = loadPeople();
        if (next >= list.length) next = 0;
        // Maiņā tik dalībnieku, cik vadītājs izvēlējies (pa diviem, pa četriem).
        const shift = list.slice(next, next + shiftSize());
        next += shift.length;
        onNames(shift.map(fullName));
      });
      fill.id = 'regFill';
      const save = button('reg.export', exportCsv);
      save.id = 'regExport';
      actions.push(fill, save);
      if (data.list.some((p) => expired(p, data.keepDays))) actions.push(sure('reg.deleteExpired', () => change((d) => { d.list = d.list.filter((p) => !expired(p, d.keepDays)); })));
      actions.push(sure('reg.deleteAll', () => { loadPeople().list.forEach((p) => forget(p.id)); change((d) => { d.list = []; }); }));
    }
    parts.push(h('div', { class: 'group-row' }, ...actions));

    // Iestatījumi un nosauktie profili.
    const checks = Object.keys(OPTIONS).map((k) => {
      const input = h('input', { type: 'checkbox', id: `regOpt-${k}` });
      input.checked = o[k];
      input.addEventListener('change', () => change((d) => { d.options[k] = input.checked; }));
      return h('label', { class: 'reg-check' }, input, text(OPTION_TEXT[k], 'span'));
    });
    const fields = textInput(data.fields.join(', '), (LABEL_MAX + 2) * FIELDS_MAX, { id: 'regFields' });
    fields.addEventListener('change', () => change((d) => { d.fields = cleanFields(fields.value.split(',')); d.fieldsSet = true; }));
    const keep = h('select', { id: 'regKeep' }, ...KEEP_DAYS.map((n) => h('option', { value: n }, n ? t('reg.days', { n: num(n, 0) }) : t('reg.keepAlways'))));
    keep.value = String(data.keepDays);
    keep.addEventListener('change', () => change((d) => { d.keepDays = Number(keep.value); }));

    const current = data.profiles.find((p) => JSON.stringify([p.options, p.fields, p.keepDays]) === JSON.stringify([o, data.fields, data.keepDays]));
    const profile = h('select', { id: 'regProfile' }, h('option', { value: '' }, t('reg.profileNone')), ...data.profiles.map((p) => h('option', { value: p.name }, p.name)));
    profile.value = current?.name || '';
    profile.addEventListener('change', () => change((d) => {
      const p = d.profiles.find((x) => x.name === profile.value);
      if (p) Object.assign(d, { options: { ...p.options }, fields: [...p.fields], fieldsSet: true, keepDays: p.keepDays });
    }));
    const profileName = textInput(current?.name || '', PROFILE_MAX, { id: 'regProfileName' });
    const saveProfile = button('reg.profileSave', () => {
      const name = profileName.value.trim();
      if (!name) { profileName.focus(); return; }
      change((d) => { d.profiles = [...d.profiles.filter((p) => p.name !== name), { name, options: d.options, fields: d.fields, keepDays: d.keepDays }]; });
    });
    saveProfile.id = 'regProfileSave';

    const settings = h('details', { class: 'reg-settings', open: settingsOpen }, text('reg.settings', 'summary'),
      data.profiles.length ? field('reg.profile', profile) : null,
      h('div', { class: 'reg-checks' }, ...checks),
      field('reg.fields', fields), field('reg.keep', keep), text('reg.keepHint', 'p', { class: 'hint' }),
      field('reg.profileName', profileName),
      h('div', { class: 'group-row' }, saveProfile, current ? sure('reg.profileDelete', () => change((d) => { d.profiles = d.profiles.filter((p) => p.name !== current.name); })) : null));
    settings.addEventListener('toggle', () => { settingsOpen = settings.open; });
    parts.push(settings);
    box.className = 'reg-box';
    box.replaceChildren(...parts);
  };

  onLessonChange(() => { render(); drawQr(); });
  el('regClose').addEventListener('click', () => el('regDlg').close());
  el('regDlg').addEventListener('close', () => { el('regBody').replaceChildren(); });
  return { draw: render };
}
