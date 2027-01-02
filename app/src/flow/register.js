// Vadītāja nodarbība sadaļā „Dalībnieki”: reģistrācija ar QR, dalībnieku saraksts un iestatījumi.
import { h } from '../shell/dom.js';
import { el } from '../dom.js';
import { num, put, putAttr, t } from '../i18n.js';
import { download } from '../edu/library.js';
import { csvCell } from './history.js';
import { RELAY_URL } from '../connect/config.js';
import { newSecret } from '../connect/pairing.js';
import { FIELDS_MAX, KEEP_DAYS, LABEL_MAX, OPTIONS, PROFILE_MAX, VALUE_MAX, cleanFields, cleanPerson, expired, fieldsOf, fullName, loadPeople, renameField, savePeople } from '../data/people.js';
import { numberOf } from './scoreboard.js';
import { placeOf } from './queue.js';
import { askContinue, dropButton } from './lanes.js';
import { approve, currentLesson, draw, eligible, endLesson, forget, isConnected, isGone, laneNames, loadQueue, retuneQueue, onLessonChange, newLesson, openLesson, formData, queueActions, reject, syncQueue } from './lesson.js';
import { MAX_SERIES } from './queue.js';
import { confirmAction } from '../ui.js';
import { admit } from '../access/gate.js';
import { showCode } from '../connect/shortcode.js';
import { button, qr, status, text, summary } from './connectUi.js';

const OPTION_TEXT = {
  register: 'reg.optRegister', presence: 'reg.optPresence', approval: 'reg.optApproval', liveView: 'reg.optLive',
  results: 'reg.optResults', training: 'reg.optTraining', afterSeries: 'reg.optAfterSeries', confirm: 'reg.optConfirm', fullscreen: 'reg.optFullscreen', awake: 'reg.optAwake'
};
// Visi iestatījumi sadalīti divās grupās; neviens nav noņemts.
const GROUPS = { join: ['register', 'presence', 'approval', 'confirm'], phone: ['training', 'liveView', 'results', 'afterSeries', 'fullscreen', 'awake'] };

export const lessonUrl = (lesson) => `${location.origin}${location.pathname}#/savienot/p/${lesson.secret}/${formData()}`;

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
  const top = h('header', { class: 'qs-top' }, h('img', { src: new URL('./assets/dryray-logo.png', location.href).href, alt: 'DRYRAY' }), h('span', { class: 'env-badge' }));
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
  const list = loadPeople().list.filter((p) => !p.past && !p.left);
  let count = body.querySelector('.reg-count');
  if (body.dataset.url !== lessonUrl(lesson) || body.dataset.code !== lesson.code) {
    body.dataset.url = lessonUrl(lesson);
    body.dataset.code = lesson.code;
    const short = shortCode(lesson);
    const wide = button('reg.newWindow', openScreen);
    wide.id = 'regWindow';
    count = h('p', { class: 'reg-count', role: 'status' });
    // Četri bloki: QR ar norādi, kods un adrese, darbības, pieteikušies.
    body.replaceChildren(
      h('section', { class: 'qr-block qr-main' }, status('reg.scan'), qr(body.dataset.url)),
      h('section', { class: 'qr-block' }, short, h('details', {}, summary('conn.address'), h('code', { class: 'conn-url' }, body.dataset.url))),
      h('section', { class: 'qr-block qr-acts' }, copyButton(body.dataset.url), wide, text('reg.keepOpen', 'small')),
      h('section', { class: 'qr-block' }, count, h('ul', { class: 'reg-latest' })));
  }
  put(count, 'reg.count', { n: list.length });
  body.querySelector('.reg-latest').replaceChildren(...[...list].reverse().map((p) => h('li', {}, fullName(p))));
}

// Tā pati adrese, kas QR kodā, lai to var nosūtīt kā saiti.
function copyButton(url) {
  const b = button('reg.copy', () => navigator.clipboard?.writeText(url).then(() => put(b, 'reg.copied')).catch(() => {}));
  return b;
}

async function showQr() {
  if (!(await admit())) return;
  const dlg = el('regDlg'), body = el('regBody');
  body.dataset.url = '';
  dlg.showModal();
  if (!RELAY_URL) { body.replaceChildren(text('conn.off')); return; }
  openLesson();
  drawQr();
}
// Treniņa loga telefona poga nodarbībā: tas pats pieteikšanās QR, nevis ierīču savienošana.
export function showLessonQr() {
  if (!currentLesson() || !loadPeople().options.register || !RELAY_URL) return false;
  showQr();
  return true;
}

function exportCsv() {
  const { fields: asked, list } = loadPeople();
  const fields = fieldsOf(asked, list);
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
  i.dataset.start = i.value;
  return i;
};
// Atceras nesaglabāto tekstu laukos un atjauno to pēc pārzīmēšanas, ja atvērta tā pati forma.
function keepTyping(box) {
  const find = () => [...box.querySelectorAll('input[type=text]')];
  const form = () => box.querySelector('[data-typing]')?.dataset.typing;
  const before = find().map((i) => ({ value: i.value, start: i.dataset.start, focus: i === document.activeElement, at: [i.selectionStart, i.selectionEnd] }));
  const id = form();
  return () => {
    const now = find();
    if (now.length !== before.length || form() !== id) return;
    now.forEach((i, n) => {
      const old = before[n];
      if (old.value !== old.start && i.dataset.start === old.start) i.value = old.value;
      if (old.focus) { i.focus({ preventScroll: true }); i.setSelectionRange(...old.at); }
    });
  };
}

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
    const series = (lane.of || q.series) > 1 ? text('reg.series', 'span', { class: 'lane-series' }) : null;
    if (series) put(series, 'reg.series', { n: lane.series, of: lane.of || q.series });
    const manual = person(lane.id)?.manual;
    const acts = [];
    if (lane.stage === 'waiting') acts.push(small('reg.allow', 'allow', () => queueActions.allow(lane.id), 'go'));
    if (lane.stage === 'called') acts.push(small('reg.inPlace', 'allow', () => queueActions.allow(lane.id), 'go'));
    if (lane.stage === 'leave') acts.push(small('lane.more', 'more', () => askContinue(lane.id, name(lane.id))));
    if (lane.stage === 'leave') acts.push(small('reg.free', 'leave', () => queueActions.leave(lane.id), 'go'));
    if (lane.stage === 'ready' && manual) acts.push(small('reg.free', 'leave', () => queueActions.leave(lane.id)));
    if (lane.stage === 'ready' || lane.stage === 'leave') acts.push(dropButton(lane.id));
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

export function registrationPanel({ onNames, shiftSize, onChange = () => {} }) {
  let editing = null;  // labojamā ieraksta id vai 'new'
  let earlierOpen = false;
  let drawn = '';

  let adding = false;   // atvērta tukša jauna lauka rinda
  const extraFields = (fields) => {
    const set = (list, from, to) => {
      const d = loadPeople();
      d.fields = cleanFields(list);
      if (from && to && !fields.includes(to)) renameField(d.list, from, to);
      d.fieldsSet = true;
      savePeople(d);
      drawn = '';
      render();
    };
    const row = (name, i) => {
      const input = textInput(name, LABEL_MAX, { class: 'reg-field-name' });
      putAttr(input, 'aria-label', 'reg.fieldName', { n: i + 1 });
      putAttr(input, 'placeholder', 'reg.fieldName', { n: i + 1 });
      input.addEventListener('change', () => { adding = false; set(Object.assign([...fields], { [i]: input.value }), fields[i], cleanFields([input.value])[0]); });
      const remove = h('button', { type: 'button', class: 'icon reg-field-del' }, '×');
      putAttr(remove, 'aria-label', 'reg.fieldRemove');
      putAttr(remove, 'title', 'reg.fieldRemove');
      remove.addEventListener('click', () => { if (i >= fields.length) { adding = false; drawn = ''; render(); return; } set(fields.filter((_, k) => k !== i)); });
      return h('li', {}, input, remove);
    };
    const rows = [...fields, ...(adding && fields.length < FIELDS_MAX ? [''] : [])].map(row);
    const add = button('reg.fieldAdd', () => { adding = true; drawn = ''; render(); box().querySelector('.reg-fields li:last-child input')?.focus(); });
    add.id = 'regFieldAdd';
    add.disabled = adding || fields.length >= FIELDS_MAX;
    return h('div', { class: 'reg-fields' }, text('reg.fieldsTitle', 'b'), text('reg.fieldsHint', 'p', { class: 'hint' }), h('ul', {}, ...rows), add);
  };
  const box = () => el('regBox');

  const render = (background = false) => {
    const box = el('regBox');
    const data = loadPeople();
    const lesson = currentLesson();
    const o = data.options;
    const rot = loadQueue();
    const mode = !!lesson && o.register;
    const formBox = el('regForm'), turnBox = el('regTurns');
    const pane = box.closest('[data-pane]');
    pane.classList.toggle('reg-mode', mode);
    const key = [document.documentElement.lang, editing, JSON.stringify(rot), shiftSize(), JSON.stringify(data), lesson?.started, data.list.map((p) => `${isConnected(p.id)}${isGone(p.id)}`).join()].join('|');
    if (key === drawn) return;
    drawn = key;
    queueMicrotask(onChange);
    const change = (fn) => { const d = loadPeople(); fn(d); savePeople(d); render(); };

    const parts = o.register ? [text('reg.hint', 'p', { class: 'hint' })] : [text('reg.off', 'p', { class: 'hint' })];
    const formParts = [];
    // Nodarbības kartīte: stāvoklis, grupa un abas darbības vienuviet.
    const card = [];
    if (lesson) {
      card.push(h('div', { class: 'les-status' }, h('i', { 'aria-hidden': 'true' }), text('reg.running', 'span')));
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
      formParts.push(h('div', { class: 'les-card' }, field('reg.group', group), text('reg.groupHint', 'p', { class: 'hint' }), extraFields(data.fields)));
      if (data.group) card.push(h('p', { class: 'les-group' }, data.group));
      const open = button(lesson ? 'reg.showQr' : 'reg.open', showQr, 'go');
      open.id = 'regOpen';
      actions_.push(open);
    }
    if (lesson) actions_.push(h('div', { class: 'reg-lesson' }, sure('reg.end', () => { endLesson(); render(); }, 'quiet')));
    if (actions_.length) card.push(h('div', { class: 'les-actions' }, ...actions_));
    if (card.length) parts.push(h('div', { class: 'les-card' }, ...card));

    // Labošana un pievienošana ar roku.
    const editor = (p) => {
      const name = textInput(p.name, VALUE_MAX, { class: 'reg-first' }), surname = textInput(p.surname, VALUE_MAX, { class: 'reg-last' });
      const own = fieldsOf(data.fields, [p]);
      const extra = own.map((f) => [f, textInput(p.values[f] || '', VALUE_MAX)]);
      const error = text('reg.needName', 'p', { class: 'field-error hidden', role: 'alert' });
      const save = button('reg.save', () => {
        const person = cleanPerson({ ...p, name: name.value, surname: surname.value, values: Object.fromEntries(extra.map(([f, i]) => [f, i.value])) }, own);
        if (!person) { error.classList.remove('hidden'); return; }
        editing = null;
        change((d) => { const i = d.list.findIndex((x) => x.id === p.id); if (i < 0) d.list.push({ ...person, approved: true, present: true, manual: true }); else d.list[i] = { ...d.list[i], ...person }; });
        syncQueue(); render();
      }, 'go');
      return h('li', { class: 'reg-edit', 'data-typing': editing }, field('reg.name', name), field('reg.surname', surname), ...extra.map(([f, i]) => field(f, i)), error,
        h('div', { class: 'group-row' }, save, button('common.cancel', () => { editing = null; render(); })));
    };

    const start = () => { draw(shiftSize()); onNames(laneNames()); render(); };
    if (mode && rot) parts.push(queueCard(rot, data.list, start));
    const ready = eligible();
    // Cik šāvienu sērijā nosaka vingrinājums (1. posms); šeit sērijas un piegājienus.
    const turns = [];
    if (o.register) {
      const number = (key, id, label) => {
        const i = h('input', { type: 'number', id, min: 1, max: MAX_SERIES, inputmode: 'numeric' });
        i.value = data[key];
        i.addEventListener('change', () => { change((d) => { d[key] = Math.min(MAX_SERIES, Math.max(1, Math.round(Number(i.value)) || 1)); }); retuneQueue(); render(); });
        return field(label, i);
      };
      const stay = h('select', { id: 'regStay' }, h('option', { value: '' }, t('reg.turnQueue')), h('option', { value: '1' }, t('reg.turnStay')));
      stay.value = data.stay ? '1' : '';
      stay.addEventListener('change', () => { change((d) => { d.stay = stay.value === '1'; }); retuneQueue(); render(); });
      turns.push(h('div', { class: 'rot-setup' }, number('series', 'regSeries', 'reg.seriesCount'), number('passes', 'regPasses', 'reg.passCount'), field('reg.turnMode', stay)));
      if (rot) turns.push(text('reg.turnsLive', 'p', { class: 'hint' }));
    }
    if (mode && !rot) {
      const draws = button('rot.draw', start, 'go');
      draws.id = 'rotDraw';
      draws.disabled = !ready.length;
      parts.push(text(ready.length ? 'rot.ready' : 'rot.wait', 'p', { class: 'hint' }), draws);
    }

    const current_ = data.list.filter((p) => !p.past), earlier = data.list.filter((p) => p.past);
    const row = (p) => {
      if (editing === p.id) return editor(p);
      const details = fieldsOf(data.fields, [p]).map((f) => p.values[f]).filter(Boolean).join(' · ');
      const chips = [
        expired(p, data.keepDays) ? chip('reg.expired', 'reg-old') : null,
        lesson && !p.past && !p.left && isGone(p.id) ? chip('reg.gone', 'wait') : lesson && isConnected(p.id) ? chip('reg.online', 'ok') : null,
        lesson && o.presence && !p.past && !p.left ? chip(p.present ? 'reg.present' : 'reg.absent', p.present ? 'ok' : 'wait') : null,
        lesson && o.approval && p.approved && !p.left ? chip('reg.approved', 'ok') : null,
        lesson && p.again && !p.left ? chip('reg.again', 'wait') : null,
        lesson && !p.manual && !p.past && !p.left ? chip(p.safe ? 'reg.safe' : 'reg.unsafe', p.safe ? 'ok' : 'wait') : null,
        p.left ? chip('reg.left', 'wait') : null,
        lesson && !p.past && !p.left && placeOf(p.id)?.kind === 'complete' ? chip('reg.done', 'ok') : null,
        p.manual ? chip('reg.manual', '') : null,
        lesson && p.past ? chip('reg.past', '') : null
      ].filter(Boolean);
      const needsApproval = lesson && (p.again || (o.approval && !p.approved)) && !p.past && !p.left;
      return h('li', {},
        h('div', { class: 'reg-who' }, h('b', {}, fullName(p)), details ? h('span', {}, details) : null, chips.length ? h('div', { class: 'reg-chips' }, ...chips) : null),
        needsApproval ? button('reg.approve', () => { approve(p.id); render(); }, 'go') : null,
        needsApproval ? button('reg.reject', () => { reject(p.id); render(); }, 'danger reject') : null,
        button('reg.edit', () => { editing = p.id; render(); }),
        sure('reg.delete', () => { forget(p.id); change((d) => { d.list = d.list.filter((x) => x.id !== p.id); }); }));
    };
    const rows = current_.map(row);
    if (editing === 'new') rows.push(editor({ id: newSecret().slice(0, 22), name: '', surname: '', values: {}, time: Date.now() }));

    const title = h('p', { class: 'reg-count' });
    const waiting = lesson ? current_.filter((p) => !p.left && (p.again || (o.approval && !p.approved))) : [];
    put(title, 'reg.count', { n: current_.filter((p) => !p.left).length });
    if (current_.length) parts.push(title);
    if (rows.length) parts.push(h('ul', { class: 'reg-list' }, ...rows));
    if (earlier.length) {
      const sum = h('summary', { class: 'sum-btn' }, h('span', {}, t('reg.earlier', { n: earlier.length })), h('i', { class: 'chev', 'aria-hidden': 'true' }));
      const old = h('details', { class: 'reg-earlier', open: earlierOpen }, sum, h('ul', { class: 'reg-list' }, ...earlier.map(row)));
      old.addEventListener('toggle', () => { earlierOpen = old.open; });
      parts.push(old);
    }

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

    // Iestatījumi un nosauktie profili: atsevišķā posmā „Anketa”, sakārtoti pa grupām.
    const check = (k) => {
      const input = h('input', { type: 'checkbox', id: `regOpt-${k}` });
      input.checked = o[k];
      input.addEventListener('change', () => change((d) => { d.options[k] = input.checked; }));
      return h('label', { class: 'reg-check' }, input, text(OPTION_TEXT[k], 'span'));
    };
    const group_ = (key, ...nodes) => h('section', { class: 'reg-group' }, text(key, 'h3'), ...nodes);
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

    formParts.push(h('div', { class: 'reg-settings' },
      group_('reg.grpJoin', ...GROUPS.join.map(check)),
      group_('reg.grpPhone', ...GROUPS.phone.map(check)),
      o.register ? null : h('section', { class: 'reg-group' }, extraFields(data.fields)),
      group_('reg.grpKeep', field('reg.keep', keep), text('reg.keepHint', 'p', { class: 'hint' }),
        data.profiles.length ? field('reg.profile', profile) : null, field('reg.profileName', profileName),
        h('div', { class: 'group-row' }, saveProfile, current ? sure('reg.profileDelete', () => change((d) => { d.profiles = d.profiles.filter((p) => p.name !== current.name); })) : null))));
    // Pārzīmējot fonā (piesakās cits dalībnieks), vadītāja iesāktais teksts un kursors paliek.
    const back = background ? [keepTyping(box), keepTyping(formBox)] : [];
    box.className = 'reg-box';
    box.replaceChildren(...parts);
    turnBox.replaceChildren(...turns);
    formBox.replaceChildren(...formParts);
    back.forEach((put_) => put_());
  };

  onLessonChange(() => { render(true); drawQr(); fillScreen(); });
  setInterval(() => { if (['regBox', 'regForm', 'regTurns'].some((id) => el(id).offsetParent)) render(true); }, 1000);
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
