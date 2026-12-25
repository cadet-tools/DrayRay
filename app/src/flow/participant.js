// Dalībnieka telefons nodarbībā: anketa, gaidīšana, klātbūtne, apstiprinājums, vieta, sērija un noslēgums.
// Telefons atceras savu pieteikumu, tāpēc pēc pārlādes vai pārtrūkuma dati nav jāraksta vēlreiz.
import { historyView } from './history.js';
import { addResult } from '../results.js';
import { h } from '../shell/dom.js';
import { put, t } from '../i18n.js';
import { icon } from '../dom.js';
import { ICE_SERVERS, RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { hostPair, newSecret } from '../connect/pairing.js';
import { sendRegistration } from '../connect/register.js';
import { createLink } from '../connect/link.js';
import { VALUE_MAX, cleanFields, cleanPerson } from '../data/people.js';
import { boardScreen } from './boards.js';
import { button, participantShell, status, text } from './connectUi.js';

const CODE = /^#\/savienot\/p\/([A-Za-z0-9_-]{43})\/([A-Za-z0-9_-]{0,400})$/;
const KEY = 'dryray_me_v1';
const RETRY_MS = 5000;
const TARGET = 'm1';

const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)));

const stored = () => {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) || 'null');
    return m && /^[A-Za-z0-9_-]{43}$/.test(m.secret) && typeof m.id === 'string' ? { ...m, fields: cleanFields(m.fields), values: m.values || {} } : null;
  } catch (_) { return null; }
};
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (_) { /* paliek atmiņā */ } };

let me = stored();                 // { secret, fields, id, name, surname, values, joined }
let step = me?.joined ? 'joined' : 'idle';
let lesson = null, board = null, since = 0, started = 0;
let link = null, abort = null, retry = null, lock = null, run = 0;
let changed = () => {};
export const onParticipantChange = (fn) => { changed = fn; };
export const hasParticipant = () => me !== null;
const set = (next) => { step = next; changed(); };
const finished = () => lesson?.step === 'finished';
const out = () => ['rejected', 'excluded'].includes(lesson?.step);

// Ekrāns neaizmieg, ja vadītājs to atļauj; sērijas laikā vienmēr.
function wake() {
  const on = step === 'joined' && !finished() && (board || lesson?.awake !== false);
  if (!on) { lock?.release().catch(() => {}); lock = null; return; }
  if (lock && !lock.released) return;
  navigator.wakeLock?.request('screen').then((l) => { lock = l; }).catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && me && step === 'joined') wake(); });

function release() {
  run += 1;
  clearTimeout(retry);
  abort?.abort(); abort = null;
  link?.close(); link = null;
}

export function takeRegisterCode() {
  const m = location.hash.match(CODE);
  if (!m) return false;
  history.replaceState(history.state, '', '#/savienot');
  release();
  let fields = [], group = '';
  try {
    const form = JSON.parse(unb64(m[2]));
    fields = cleanFields(Array.isArray(form) ? form : form.f);
    group = typeof form.g === 'string' ? form.g.slice(0, VALUE_MAX) : '';
  } catch (_) { /* bojāta adrese: tikai vārds un uzvārds */ }
  const old = me || stored();
  const same = old?.secret === m[1];
  me = { secret: m[1], fields, group, id: same ? old.id : newSecret().slice(0, 22), name: old?.name || '', surname: old?.surname || '', values: old?.values || {}, joined: same && !!old.joined };
  lesson = null; board = null;
  step = me.joined ? 'joined' : 'idle';
  if (me.joined) join();
  return true;
}

function leave() {
  release();
  try { localStorage.removeItem(KEY); } catch (_) { /* nav ko dzēst */ }
  me = null; lesson = null; board = null;
  step = 'idle';
  wake();
  changed();
}

function lost(mine) {
  if (mine !== run) return;
  link?.close(); link = null;
  // Noraidīts vai izslēgts telefons pats no jauna nepiesakās.
  if (finished() || out()) return;
  changed();
  retry = setTimeout(join, RETRY_MS);
}

// Nosūta pieteikumu un izveido tiešu savienojumu ar vadītāja datoru.
async function join() {
  release();
  const mine = run;
  const current = me;
  const first = !current.joined;
  if (first) set('sending');
  try {
    const secret = newSecret();
    abort = new AbortController();
    const relay = createRelay(RELAY_URL);
    let offered;
    const ready = new Promise((resolve) => { offered = resolve; });
    const pairing = hostPair({ relay: { ...relay, put: async (...a) => { await relay.put(...a); offered(); } }, secret, deviceId: current.id, iceServers: ICE_SERVERS, waitMs: 60000, signal: abort.signal });
    pairing.catch(() => {});
    await Promise.race([ready, pairing]);
    const entry = { id: current.id, name: current.name, surname: current.surname, values: current.values };
    await sendRegistration({ relay, secret: current.secret, entry, peer: secret, signal: abort.signal });
    if (mine !== run) return;
    current.joined = true;
    keep();
    set('joined');
    wake();
    const found = await pairing;
    if (mine !== run) { found.transport.close(); return; }
    link = createLink({ sessionId: found.sessionId, deviceId: current.id, peer: found.peer, transport: found.transport,
      onMessage: (msg) => {
        if (mine !== run) return;
        if (msg.type === 'lesson') {
          const previous = lesson?.step;
          const same = lesson && ['step', 'no', 'moved', 'position', 'positions', 'ahead', 'series', 'of', 'pass', 'passes', 'duration', 'fullscreen', 'awake'].every((k) => lesson[k] === msg[k]);
          lesson = msg;
          // Pēc pārlādes pieteikumu no jauna nesūta.
          if (out()) { me.joined = false; keep(); }
          started = Date.now() - msg.elapsed * 1000;
          if (!['seated', 'leave'].includes(msg.step)) board = null;
          if (['next', 'goto'].includes(msg.step) && msg.step !== previous) navigator.vibrate?.(300);
          wake();
          if (!same) changed();
        }
        if (msg.type === 'board') {
          const key = (m) => JSON.stringify({ ...m, eventId: 0, t: 0, elapsed: 0 });
          const same = board && key(msg) === key(board);
          board = msg;
          keepSeries(msg);
          since = performance.now() - msg.elapsed * 1000;
          wake();
          if (!same) changed();
        }
      } });
    found.onClose(() => lost(mine));
    changed();
  } catch (e) {
    if (mine !== run) return;
    if (first) { set(['gone', 'used'].includes(e.code) ? 'gone' : 'failed'); return; }
    lost(mine);
  }
}

const clockText = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
setInterval(() => {
  const node = document.querySelector('.p-duration');
  if (node && started) node.textContent = clockText(Date.now() - started);
}, 500);

const mark = (name, cls = '') => {
  const n = h('div', { class: `p-mark ${cls}`.trim(), 'aria-hidden': 'true' });
  n.innerHTML = icon(name);
  return n;
};
const fullName = () => `${me.name} ${me.surname}`.trim();
const extras = () => me.fields.map((f) => me.values[f]).filter(Boolean).join(' · ');
const groupLine = () => (me.group ? h('p', { class: 'p-extra' }, me.group) : null);
const who = () => [h('p', { class: 'p-name' }, fullName()), lesson?.no ? h('p', { class: 'p-extra' }, t('me.number', { n: two(lesson.no) })) : null, groupLine(), extras() ? h('p', { class: 'p-extra' }, extras()) : null];
const two = (n) => String(n).padStart(2, '0');

// Vietas un mērķi: savs izcelts, pārējie pelēki. Divi vai četri lauki, kā nodarbībā.
function cards(name, cls) {
  const count = Math.max(lesson.positions, lesson.position);
  return h('ol', { class: `p-seats ${cls}`, 'data-count': count }, ...Array.from({ length: count }, (_, i) => h('li', { class: i + 1 === lesson.position ? 'mine' : null }, mark(name), h('b', {}, two(i + 1)))));
}
const rows = (...pairs) => h('dl', { class: 'p-rows' }, ...pairs.flatMap(([key, value]) => (value ? [text(key, 'dt'), h('dd', {}, value)] : [])));

// Dalībnieka darbību nosūta un uzreiz parāda nākamo ekrānu; īsto soli atsūtīs dators.
const tell = (what, next) => () => { link?.send('here', { targetId: TARGET, what }); lesson = { ...lesson, step: next }; changed(); };
const pos = () => two(lesson.position);
const seriesLine = () => (lesson.of > 1 ? h('p', { class: 'p-extra' }, t('me.seriesOf', { n: Math.min(lesson.series + 1, lesson.of), of: lesson.of })) : null);
const passLine = () => (lesson.passes > 1 ? h('p', { class: 'p-extra' }, t('me.passOf', { n: lesson.pass, of: lesson.passes })) : null);
const places = () => (lesson.positions ? [text('me.targets', 'p', { class: 'p-caption' }), cards('target', 'targets')] : []);

// Izslēgtais, kas ieradies, piesakās no jauna un nostājas rindas galā.
function again() {
  link?.close(); link = null;
  lesson = null; board = null;
  me.joined = false;
  me.id = newSecret().slice(0, 22);
  keep();
  set('idle');
}

const SCREENS = {
  waiting: () => [mark('check', 'ok'), h('h1', {}, fullName()), text('me.registered', 'span', { class: 'reg-chip ok' }), groupLine(), extras() ? h('p', { class: 'p-extra big' }, extras()) : null,
    h('div', { class: 'p-box' }, mark('clock', 'wait'), text('me.waitLeader', 'b'), text('me.noNumber', 'p'))],
  presence: () => [...who(), mark('user'), text('me.presence', 'h1'), text('me.presenceHint', 'p'), button('me.confirm', tell('presence', 'approval-pending'), 'go p-wide')],
  'approval-pending': () => [mark('shield', 'wait'), text('me.waitApproval', 'h1'), text('me.sent', 'p'), ...who()],
  approval: () => [mark('shield', 'wait'), text('me.waitApproval', 'h1'), text('me.sent', 'p'), text('me.waitLeaderChip', 'span', { class: 'reg-chip wait' }), ...who()],
  safety: () => [text('safety.title', 'h1'), h('ul', { class: 'p-safety' }, ...['safety.goggles', 'safety.people', 'safety.ammo', 'safety.direction', 'safety.ir'].map((k) => text(k, 'li'))),
    button('me.understood', tell('safety', 'approved'), 'go p-wide')],
  approved: () => [mark('clock', 'wait'), text('me.waitTurn', 'h1'), ...who(), text('me.noNumber', 'p')],
  queued: () => [mark('clock', 'wait'), text('me.waitTurn', 'h1'), ...who(), lesson.moved ? text('me.moved', 'p', { class: 'reg-chip wait' }) : null, text('me.inLine', 'p', { class: 'p-caption' }), h('p', { class: 'p-number' }, `${lesson.ahead + 1}.`), rows(['me.ahead', String(lesson.ahead)]), passLine(), text('me.getReady', 'p')],
  next: () => [mark('user', 'ok'), text('me.next', 'h1'), h('p', { class: 'p-number' }, '1.'), ...who(), lesson.moved ? text('me.moved', 'p', { class: 'reg-chip wait' }) : null, passLine(), text('me.nextHint', 'p')],
  goto: () => [h('p', { class: 'p-name' }, fullName()), ...places(), text('me.go', 'h1'), h('p', { class: 'p-number' }, pos()), cards('user', 'places'), passLine(),
    button('me.inPlace', tell('position', 'inpos'), 'go p-wide')],
  inpos: () => [mark('shield', 'wait'), text('me.atPlace', 'h1'), h('p', { class: 'p-number' }, pos()), text('me.waitAllow', 'p'), ...who()],
  seated: () => [h('p', { class: 'p-name' }, fullName()), ...places(), text('me.yourPlace', 'h1'), h('p', { class: 'p-number' }, pos()), seriesLine(), passLine()],
  leave: () => [mark('check', 'ok'), text('me.leavePlace', 'h1'), h('p', { class: 'p-number' }, pos()), ...who(), button('me.understood', tell('left', 'approved'), 'go p-wide')],
  excluded: () => [mark('shield', 'wait'), text('me.excluded', 'h1'), text('me.excludedHint', 'p'), ...who(), button('me.again', again, 'go p-wide')],
  complete: () => [mark('check', 'ok'), text('me.complete', 'h1'), ...who()],
  rejected: () => [mark('shield', 'wait'), text('me.rejected', 'h1'), ...who(), button('common.close', leave, 'p-wide')],
  finished: () => [mark('check', 'ok'), text('me.finished', 'h1'), h('p', { class: 'p-name' }, fullName()),
    rows(['me.group', me.group || extras()], ['me.taking', t('me.confirmed')]), button('me.leave', leave, 'danger p-wide')]
};

// Pabeigtu sēriju saglabā šīs ierīces vēsturē (tās pašas „Rezultāti” kā individuālajā vidē). Vienu reizi.
function keepSeries(msg) {
  if (msg.state !== 'stopped' || !msg.shots.length || !msg.scored || !msg.ex) return;
  const id = JSON.stringify(msg.shots);
  if (me.saved?.includes(id)) return;
  me.saved = [...(me.saved || []), id].slice(-100);
  keep();
  addResult({ exercise: msg.ex, participant: 0, shots: msg.shots.map(([u, v, score, time]) => ({ u, v, score, time })) });
}

// Noslēgumā dalībnieks redz savu vēsturi ar grafikiem un atkārtojumu.
function historyScreen(line) {
  return participantShell([text('me.complete', 'h2'), ...historyView(false),
    h('button', { type: 'button', class: 'p-google', disabled: true }, t('me.google'), ' ', text('me.wip', 'span', { class: 'reg-chip wait' }))],
    h('div', {}, line), { fullscreen: lesson?.fullscreen !== false });
}

function lessonScreen() {
  const live = !!link;
  // Pēc savas maiņas telefonā paliek paša rezultāts.
  // Pozīcijā uzreiz redz savu mērķi; pēc pēdējās sērijas to redz līdz „Sapratu”.
  const inSeries = board && ['seated', 'leave'].includes(lesson?.step);
  const line = h('div', { class: 'p-line' }, finished() ? null : status(live ? 'me.connected' : 'me.reconnect', live ? 'ok' : 'wait'),
    lesson?.duration && !finished() ? h('span', {}, text('me.duration', 'span'), h('b', { class: 'p-duration' }, clockText(Date.now() - started))) : null);
  if (inSeries) {
    const action = lesson.step === 'leave' ? h('div', {}, text('me.leavePlace', 'h2'), button('me.understood', tell('left', 'approved'), 'go p-wide'), line) : h('div', {}, seriesLine(), line);
    return boardScreen(board, since, { live, action });
  }
  if (lesson?.step === 'complete' || (lesson?.step === 'finished' && me.saved?.length)) return historyScreen(h('div', {}, line, lesson.step === 'finished' ? button('me.leave', leave, 'danger p-wide') : null));
  const body = SCREENS[lesson?.step || 'waiting']();
  // Kamēr tiešā savienojuma vēl nav, to rāda ar kustīgu ikonu.
  if (!live && !finished()) body.unshift(h('div', { class: 'p-sync', role: 'status' }, mark('sync', 'sync'), text('me.syncing', 'span')));
  const node = participantShell([h('div', { class: 'p-center' }, ...body.filter(Boolean))],
    h('div', {}, line, !live && !finished() ? button('me.leave', leave) : null), { fullscreen: lesson?.fullscreen !== false });
  return node;
}

function formScreen() {
  const input = (label, key, value, onInput, attrs = {}) => {
    const i = h('input', { type: 'text', maxlength: VALUE_MAX, autocomplete: 'off', ...attrs });
    i.value = value;
    i.addEventListener('input', () => onInput(i.value));
    const caption = h('span');
    if (key) put(caption, key); else caption.textContent = label;
    return h('label', { class: 'field' }, caption, i);
  };
  const error = text('reg.needName', 'p', { class: 'field-error hidden', role: 'alert' });
  const form = h('form', { novalidate: true },
    input('', 'reg.name', me.name, (v) => { me.name = v; }, { id: 'regName', autocomplete: 'given-name' }),
    input('', 'reg.surname', me.surname, (v) => { me.surname = v; }, { id: 'regSurname', autocomplete: 'family-name' }),
    ...me.fields.map((f) => input(f, '', me.values[f] || '', (v) => { me.values[f] = v; })),
    error, text('reg.send', 'button', { type: 'submit', class: 'go' }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const person = cleanPerson({ ...me, time: 0 }, me.fields);
    if (!person) { error.classList.remove('hidden'); return; }
    Object.assign(me, { name: person.name, surname: person.surname, values: person.values });
    // Android to atļauj; iPhone pārlūkā paliek adreses josla.
    document.documentElement.requestFullscreen?.().catch(() => {});
    join();
  });
  return participantShell([step === 'failed' ? status('reg.failed', 'bad') : null, text('reg.formTitle', 'h2'), groupLine(), form, text('reg.privacy', 'small')]);
}

let resumed = false;
export function participantView() {
  const box = (node) => [h('div', { class: 'conn reg-form', 'data-step': step, 'data-lesson': lesson?.step || '', 'data-side': 'participant' }, node)];
  // Pēc lapas pārlādes savienojumu atjauno pats.
  if (step === 'joined' && !resumed && !link && !abort) { resumed = true; queueMicrotask(join); }
  resumed = true;
  if (step === 'sending') return box(participantShell([h('div', { class: 'p-center' }, mark('sync', 'sync'), text('me.connecting', 'h1'), status('reg.sending'))]));
  if (step === 'gone') return box(participantShell([status('conn.errCode', 'bad'), text('conn.boardHow')], button('common.close', leave)));
  if (step === 'joined') return box(lessonScreen());
  return box(formScreen());
}
