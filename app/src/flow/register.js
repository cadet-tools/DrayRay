// Vadītāja nodarbība sadaļā „Dalībnieki”: reģistrācija ar QR, dalībnieku saraksts un iestatījumi.
import { h } from '../shell/dom.js';
import { el } from '../dom.js';
import { num, put, putAttr, t } from '../i18n.js';
import { download } from '../edu/library.js';
import { csvCell } from './history.js';
import { RELAY_URL } from '../connect/config.js';
import { newSecret } from '../connect/pairing.js';
import { FIELDS_MAX, KEEP_DAYS, LABEL_MAX, OPTIONS, PROFILE_MAX, VALUE_MAX, cleanFields, cleanPerson, expired, fullName, loadPeople, savePeople } from '../data/people.js';
import { approve, currentLesson, draw, eligible, endLesson, forget, isConnected, laneNames, loadQueue, onLessonChange, newLesson, openLesson, MINUTES_MAX, clockStart, setClock, formData, queueActions, reject, syncQueue } from './lesson.js';
import { MAX_SERIES } from './queue.js';
import { confirmAction } from '../ui.js';
import { showCode } from '../connect/shortcode.js';
import { button, qr, status, text } from './connectUi.js';

const OPTION_TEXT = {
  register: 'reg.optRegister', presence: 'reg.optPresence', approval: 'reg.optApproval', liveView: 'reg.optLive',
  results: 'reg.optResults', afterSeries: 'reg.optAfterSeries', confirm: 'reg.optConfirm', duration: 'reg.optDuration', fullscreen: 'reg.optFullscreen', awake: 'reg.optAwake'
};

export const lessonUrl = (lesson) => `${location.origin}${location.pathname}#/savienot/p/${lesson.secret}/${formData()}`;

// Līdz stundai minūtes un sekundes; ilgāk stundas un minūtes, lai nerodas „237:39”.
const clockText = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000)), two = (n) => String(n).padStart(2, '0');
  return s < 3600 ? `${Math.floor(s / 60)}:${two(s % 60)}` : `${Math.floor(s / 3600)} h ${two(Math.floor(s / 60) % 60)} min`;
};
// Iestatītam laikam rāda atlikušo, citādi pagājušo.
const lessonTime = (lesson) => {
  const passed = Date.now() - clockStart(lesson);
  if (!lesson.planned) return clockText(passed);
  const left = lesson.planned * 60000 - passed;
  return left > 0 ? t('reg.timeLeft', { time: clockText(left + 999) }) : t('reg.timeUp');
};
setInterval(() => {
  const lesson = currentLesson();
  const node = document.querySelector('.reg-duration');
  if (lesson && node) node.textContent = lessonTime(lesson);
}, 500);

// Īsais kods ar adresi, ko ieraksta ar roku, ja telefona kamera nestrādā.
const shortCode = (lesson) => h('div', { class: 'reg-code' }, text('reg.codeHow', 'span'),
  h('span', { class: 'reg-code-url' }, `${location.host}${location.pathname.replace(/index\.html$/, '')}#/kods`), h('b', {}, showCode(lesson.code)));

// Tas pats QR un kods atsevišķā logā, ko pārvelk uz otru ekrānu vai projektoru. Logu zīmē šī lapa,
// tāpēc tajā neielādē otru programmas kopiju.
let screenWin = null;
function fillScreen() {
  if (!screenWin || screenWin.closed) { screenWin = null; return; }
  const lesson = currentLesson(), body = screenWin.document.body;
  const key = lesson ? `${lessonUrl(lesson)}|${lesson.code}|${document.documentElement.lang}` : `off|${document.documentElement.lang}`;
  if (body.dataset.key === key) return;
  body.dataset.key = key;
  body.replaceChildren(...screenView(lesson));
}
// Logo augšā, QR pa kreisi, soļi un īsais kods pa labi, kājene apakšā: tas pats dizains, kas programmā.
function screenView(lesson) {
  const top = h('header', { class: 'qs-top' }, h('img', { src: new URL('./assets/dryray-logo.png', location.href).href, alt: 'DRYRAY' }));
  const foot = h('footer', { class: 'qs-foot' }, 'CADET.LV · DRYRAY');
  if (!lesson) return [top, h('main', { class: 'qs-main off' }, text('reg.closed', 'h1')), foot];
  const { group } = loadPeople();
  const step = (no, key) => h('li', {}, h('b', {}, no), text(key, 'span'));
  return [top, h('main', { class: 'qs-main' },
    h('div', { class: 'qs-qr' }, qr(lessonUrl(lesson))),
    h('div', { class: 'qs-info' }, text('reg.screenTitle', 'h1'), group ? h('p', { class: 'qs-group' }, group) : '',
      h('ol', { class: 'qs-steps' }, step('1', 'reg.screenStep1'), step('2', 'reg.screenStep2'), step('3', 'reg.screenStep3')),
      shortCode(lesson))), foot];
}
function openScreen() {
  screenWin = window.open('', 'dryray-qr', 'popup,width=760,height=900');
  if (!screenWin) return;
  const doc = screenWin.document;
  doc.title = 'DRYRAY QR';
  // Stilus ieliek kā tekstu: tie strādā uzreiz un arī bez interneta. Fontu adreses paliek attiecībā pret stila failu.
  const css = [...document.styleSheets].map((sheet) => [...sheet.cssRules].map((r) => r.cssText).join('\n')
    .replace(/url\("([^")]+)"\)/g, (m, u) => `url("${new URL(u, sheet.href || location.href).href}")`)).join('\n');
  const style = doc.createElement('style');
  style.textContent = css;
  doc.head.replaceChildren(style);
  doc.body.className = 'qr-screen';
  delete doc.body.dataset.key;
  fillScreen();
  screenWin.focus();
}
setInterval(fillScreen, 1000);

function drawQr() {
  const lesson = currentLesson(), body = el('regBody');
  if (!el('regDlg').open || !lesson) return;
  const { list } = loadPeople();
  let count = body.querySelector('.reg-count');
  if (body.dataset.url !== lessonUrl(lesson) || body.dataset.code !== lesson.code) {
    body.dataset.url = lessonUrl(lesson);
    body.dataset.code = lesson.code;
    const short = shortCode(lesson);
    const wide = button('reg.newWindow', openScreen);
    wide.id = 'regWindow';
    count = h('p', { class: 'reg-count', role: 'status' });
    body.replaceChildren(status('reg.scan'), qr(body.dataset.url), short, wide, h('details', {}, text('conn.address', 'summary'), h('code', { class: 'conn-url' }, body.dataset.url)),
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

// Poga, kas pirms neatgriezeniskas darbības prasa otru spiedienu. „quiet” sarkana kļūst tikai tad.
function sure(key, fn, cls = 'danger') {
  const b = button(key, () => {
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.classList.add('danger'); put(b, 'grp.deleteSure'); return; }
    fn();
  }, cls);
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

const STAGE = { called: ['reg.stCalled', 'wait'], waiting: ['reg.stWaiting', 'wait'], ready: ['reg.stReady', 'ok'], leave: ['reg.stLeave', 'wait'] };
const small = (key, id, fn, cls) => { const b = button(key, fn, cls); b.dataset.act = id; return b; };

// Pozīcijas un rinda: kas kur ir tagad, un ko vadītājs var izdarīt viņa vietā.
function queueCard(q, list, again) {
  const person = (id) => list.find((p) => p.id === id);
  const name = (id) => { const p = person(id); return p ? fullName(p) : '—'; };
  const exclude = (id) => { const b = sure('reg.exclude', () => reject(id, 'excluded'), 'quiet'); b.dataset.act = 'exclude'; return b; };
  // Rindā: secību maina ar bultām.
  const arrow = (id, by, sign, key, off) => {
    const b = h('button', { type: 'button', class: 'icon', 'data-act': by < 0 ? 'up' : 'down', disabled: off }, sign);
    putAttr(b, 'aria-label', key);
    putAttr(b, 'title', key);
    b.addEventListener('click', () => queueActions.move(id, by));
    return b;
  };
  const lanes = q.lanes.map((lane, i) => {
    const no = h('b', { class: 'lane-no' }, String(i + 1).padStart(2, '0'));
    if (!lane) return h('li', { 'data-stage': 'free' }, h('div', { class: 'lane-head' }, no, text('queue.free', 'span', { class: 'lane-free' })));
    const [key, tone] = STAGE[lane.stage];
    const series = q.series > 1 ? text('reg.series', 'span', { class: 'lane-series' }) : null;
    if (series) put(series, 'reg.series', { n: lane.series, of: q.series });
    const manual = person(lane.id)?.manual;
    const acts = [];
    if (lane.stage === 'waiting') acts.push(small('reg.allow', 'allow', () => queueActions.allow(lane.id), 'go'));
    if (lane.stage === 'called') acts.push(small('reg.inPlace', 'allow', () => queueActions.allow(lane.id), 'go'));
    if (lane.stage === 'leave') acts.push(small('reg.free', 'leave', () => queueActions.leave(lane.id), 'go'));
    if (lane.stage === 'ready' && manual) acts.push(small('reg.free', 'leave', () => queueActions.leave(lane.id)));
    if (lane.stage === 'called' || lane.stage === 'waiting') acts.push(small('reg.skip', 'skip', () => queueActions.skip(lane.id)), exclude(lane.id));
    return h('li', { 'data-stage': lane.stage },
      h('div', { class: 'lane-head' }, no, h('b', { class: 'lane-name' }, name(lane.id))),
      h('div', { class: 'lane-state' }, chip(key, tone), series),
      acts.length ? h('div', { class: 'lane-acts' }, ...acts) : null);
  });
  const done = !q.queue.length && q.lanes.every((l) => !l);
  const redraw = sure('rot.again', again, 'quiet');
  redraw.id = 'rotAgain';
  return h('div', { class: 'rot-card' },
    h('div', { class: 'rot-head' }, text(done ? 'rot.allDone' : 'rot.positionsNow', 'p', { class: 'rot-title' }), redraw),
    h('ol', { class: 'rot-lanes' }, ...lanes),
    q.queue.length ? text('rot.queue', 'p', { class: 'rot-sub' }) : null,
    q.queue.length ? h('ol', { class: 'rot-queue' }, ...q.queue.map((id, i) => h('li', {}, h('b', {}, `${i + 1}.`), h('span', {}, name(id)),
      h('div', { class: 'rot-acts' }, arrow(id, -1, '↑', 'rot.up', i === 0), arrow(id, 1, '↓', 'rot.down', i === q.queue.length - 1), exclude(id))))) : null);
}

export function registrationPanel({ onNames, shiftSize }) {
  let editing = null;  // labojamā ieraksta id vai 'new'
  let settingsOpen = false;
  let minutesDraft = null; // ierakstītais, vēl neiestatītais laiks
  let drawn = '';

  const render = () => {
    const box = el('regBox');
    const data = loadPeople();
    const lesson = currentLesson();
    const o = data.options;
    const rot = loadQueue();
    const mode = !!lesson && o.register;
    const pane = box.closest('[data-pane]');
    pane.classList.toggle('reg-mode', mode);
    put(pane.querySelector('h3'), mode ? 'rot.positions' : 'shooters.count');
    const key = [document.documentElement.lang, editing, JSON.stringify(rot), shiftSize(), JSON.stringify(data), lesson?.started, lesson?.planned, lesson?.clockFrom, data.list.map((p) => isConnected(p.id)).join()].join('|');
    if (key === drawn) return;
    drawn = key;
    const change = (fn) => { const d = loadPeople(); fn(d); savePeople(d); render(); };

    const parts = [text('reg.hint', 'p', { class: 'hint' })];
    // Nodarbības kartīte: stāvoklis, grupa un abas darbības vienuviet.
    const card = [];
    if (lesson) {
      card.push(h('div', { class: 'les-status' }, h('i', { 'aria-hidden': 'true' }), text('reg.running', 'span'),
        o.duration ? h('b', { class: 'reg-duration' }, lessonTime(lesson)) : null));
      if (o.duration) {
        const own = h('input', { type: 'number', id: 'regMinutes', min: 1, max: MINUTES_MAX, inputmode: 'numeric' });
        own.value = minutesDraft ?? (lesson.planned || '');
        own.addEventListener('input', () => { minutesDraft = own.value; });
        const set = button('reg.timeSet', () => {
          const value = Math.round(Number(own.value));
          if (!(value >= 1 && value <= MINUTES_MAX)) { own.focus(); return; }
          minutesDraft = null;
          setClock(value);
        });
        set.id = 'regTimeSet';
        own.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); set.click(); } });
        const off = lesson.planned ? button('reg.timeOff', () => { minutesDraft = null; setClock(0); }) : null;
        if (off) off.id = 'regTimeOff';
        card.push(h('div', { class: 'les-time' }, field('reg.timeOwn', own), set, off));
      }
    }
    const actions_ = [];
    if (o.register) {
      const group = textInput(data.group, LABEL_MAX, { id: 'regGroup' });
      group.addEventListener('change', async () => {
        const value = group.value.trim();
        if (value === loadPeople().group) return;
        // Notiekošu rindu vai savienotus telefonus bez apstiprinājuma nepārtrauc.
        const busy = currentLesson() && (loadQueue() || loadPeople().list.some((p) => isConnected(p.id)));
        if (busy && !(await confirmAction({ title: 'reg.groupTitle', text: 'reg.groupText', ok: 'reg.groupOk' }))) { drawn = ''; render(); return; }
        change((d) => { d.group = value; });
        newLesson();
        render();
      });
      card.push(field('reg.group', group));
      const open = button(lesson ? 'reg.showQr' : 'reg.open', showQr, 'go');
      open.id = 'regOpen';
      actions_.push(open);
    }
    if (lesson) actions_.push(h('div', { class: 'reg-lesson' }, sure('reg.end', () => { endLesson(); render(); }, 'quiet')));
    if (actions_.length) card.push(h('div', { class: 'les-actions' }, ...actions_));
    if (lesson && o.register) card.push(text('reg.groupHint', 'p', { class: 'hint' }));
    if (card.length) parts.push(h('div', { class: 'les-card' }, ...card));

    // Labošana un pievienošana ar roku.
    const editor = (p) => {
      const name = textInput(p.name, VALUE_MAX, { class: 'reg-first' }), surname = textInput(p.surname, VALUE_MAX, { class: 'reg-last' });
      const extra = data.fields.map((f) => [f, textInput(p.values[f] || '', VALUE_MAX)]);
      const error = text('reg.needName', 'p', { class: 'field-error hidden', role: 'alert' });
      const save = button('reg.save', () => {
        const person = cleanPerson({ ...p, name: name.value, surname: surname.value, values: Object.fromEntries(extra.map(([f, i]) => [f, i.value])) }, data.fields);
        if (!person) { error.classList.remove('hidden'); return; }
        editing = null;
        change((d) => { const i = d.list.findIndex((x) => x.id === p.id); if (i < 0) d.list.push({ ...person, approved: true, present: true, manual: true }); else d.list[i] = { ...d.list[i], ...person }; });
        syncQueue(); render();
      }, 'go');
      return h('li', { class: 'reg-edit' }, field('reg.name', name), field('reg.surname', surname), ...extra.map(([f, i]) => field(f, i)), error,
        h('div', { class: 'group-row' }, save, button('common.cancel', () => { editing = null; render(); })));
    };

    const start = () => { draw(shiftSize()); onNames(laneNames()); render(); };
    if (mode && rot) parts.push(queueCard(rot, data.list, start));
    const ready = eligible();
    if (mode) {
      // Cik šāvienu sērijā nosaka vingrinājums (1. solis); šeit sērijas un piegājienus.
      const number = (key, id, label) => {
        const i = h('input', { type: 'number', id, min: 1, max: MAX_SERIES, inputmode: 'numeric' });
        i.value = data[key];
        i.addEventListener('change', () => change((d) => { d[key] = Math.min(MAX_SERIES, Math.max(1, Math.round(Number(i.value)) || 1)); }));
        return field(label, i);
      };
      if (!rot) {
        const stay = h('select', { id: 'regStay' }, h('option', { value: '' }, t('reg.turnQueue')), h('option', { value: '1' }, t('reg.turnStay')));
        stay.value = data.stay ? '1' : '';
        stay.addEventListener('change', () => change((d) => { d.stay = stay.value === '1'; }));
        const draws = button('rot.draw', start, 'go');
        draws.id = 'rotDraw';
        draws.disabled = !ready.length;
        parts.push(h('div', { class: 'rot-setup' }, number('series', 'regSeries', 'reg.seriesCount'), number('passes', 'regPasses', 'reg.passCount'), field('reg.turnMode', stay)),
          text(ready.length ? 'rot.ready' : 'rot.wait', 'p', { class: 'hint' }), draws);
      }
    }

    const rows = data.list.map((p) => {
      if (editing === p.id) return editor(p);
      const details = data.fields.map((f) => p.values[f]).filter(Boolean).join(' · ');
      const chips = [
        expired(p, data.keepDays) ? chip('reg.expired', 'reg-old') : null,
        lesson && isConnected(p.id) ? chip('reg.online', 'ok') : null,
        lesson && o.presence && !p.past ? chip(p.present ? 'reg.present' : 'reg.absent', p.present ? 'ok' : 'wait') : null,
        lesson && o.approval && p.approved ? chip('reg.approved', 'ok') : null,
        lesson && !p.manual && !p.past ? chip(p.safe ? 'reg.safe' : 'reg.unsafe', p.safe ? 'ok' : 'wait') : null,
        p.manual ? chip('reg.manual', '') : null,
        lesson && p.past ? chip('reg.past', '') : null
      ].filter(Boolean);
      const needsApproval = lesson && o.approval && !p.approved && !p.past;
      return h('li', {},
        h('div', { class: 'reg-who' }, h('b', {}, fullName(p)), details ? h('span', {}, details) : null, chips.length ? h('div', { class: 'reg-chips' }, ...chips) : null),
        needsApproval ? button('reg.approve', () => { approve(p.id); render(); }, 'go') : null,
        needsApproval ? button('reg.reject', () => { reject(p.id); render(); }, 'danger reject') : null,
        button('reg.edit', () => { editing = p.id; render(); }),
        sure('reg.delete', () => { forget(p.id); change((d) => { d.list = d.list.filter((x) => x.id !== p.id); }); }));
    });
    if (editing === 'new') rows.push(editor({ id: newSecret().slice(0, 22), name: '', surname: '', values: {}, time: Date.now() }));

    const title = h('p', { class: 'reg-count' });
    const waiting = lesson && o.approval ? data.list.filter((p) => !p.approved && !p.past) : [];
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
      const save = button('reg.export', exportCsv);
      save.id = 'regExport';
      actions.push(save);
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

  onLessonChange(() => { render(); drawQr(); fillScreen(); });
  setInterval(() => { if (el('regBox').offsetParent) render(); }, 1000);
  el('regClose').addEventListener('click', () => el('regDlg').close());
  el('regDlg').addEventListener('close', () => { el('regBody').replaceChildren(); });
  return {
    draw: render,
    queued: () => !!(currentLesson() && loadQueue()),
    // Palaižot treniņu bez izlozes, to izdara pats.
    ensureDraw() {
      if (currentLesson() && loadPeople().options.register && !loadQueue() && eligible().length) { draw(shiftSize()); onNames(laneNames()); }
    }
  };
}
