// Dalībnieka telefons nodarbībā: anketa, gaidīšana, klātbūtne, apstiprinājums, vieta, sērija un noslēgums.
// Telefons atceras savu pieteikumu, tāpēc pēc pārlādes vai pārtrūkuma dati nav jāraksta vēlreiz.
import { scannerButton } from './scanner.js';
import { courseView } from '../course/course.js';
import { historyView } from './history.js';
import { addResult, replaceResult, setPaths } from '../results.js';
import { h } from '../shell/dom.js';
import { put, putAttr, t } from '../i18n.js';
import { icon } from '../dom.js';
import { ICE_SERVERS, RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { hostPair, newSecret } from '../connect/pairing.js';
import { sendRegistration } from '../connect/register.js';
import { createLink } from '../connect/link.js';
import { VALUE_MAX, cleanFields, cleanPerson } from '../data/people.js';
import { boardScreen } from './boards.js';
import { button, participantShell, status, text } from './connectUi.js';
import { askByCode, cleanCode } from '../connect/shortcode.js';
import { armSounds, signalCall, signalCount, signalDone, signalFire, signalStop } from './sounds.js';

const CODE = /^#\/savienot\/p\/([A-Za-z0-9_-]{43})\/([A-Za-z0-9_-]{0,400})$/;
const KEY = 'dryray_me_v1';
const RETRY_MS = 5000;
const TARGET = 'm1';

const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)));

// Pēc dalības pabeigšanas paliek tikai tas, kas jāparāda noslēguma ekrānā (arī pēc pārlādes).
const DONE = 'dryray_done_v1', CODE_SCREEN = 'dryray_code_v1';
const session = (key, value) => {
  try {
    if (value === undefined) return JSON.parse(sessionStorage.getItem(key) || 'null');
    if (value === null) sessionStorage.removeItem(key); else sessionStorage.setItem(key, JSON.stringify(value));
  } catch (_) { /* privātais režīms */ }
  return value;
};

const stored = () => {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) || 'null');
    return m && /^[A-Za-z0-9_-]{43}$/.test(m.secret) && typeof m.id === 'string' ? { ...m, fields: cleanFields(m.fields), values: m.values || {} } : null;
  } catch (_) { return null; }
};
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (_) { /* paliek atmiņā */ } };

let me = stored();                 // { secret, fields, id, name, surname, values, joined }
let ended = me ? null : session(DONE);   // { name, told } pēc „Beigt dalību”
let step = me?.joined ? 'joined' : me ? 'idle' : ended ? 'done' : session(CODE_SCREEN) ? 'code' : 'idle';
let trouble = null;                // 'inactive' | 'network': kāpēc nav savienojuma
let lesson = null, board = null, since = 0;
let link = null, abort = null, retry = null, lock = null, run = 0;
const PING_MS = 3000, SILENT_MS = 12000;
let heard = 0, silent = false;     // kad pēdējoreiz dzirdēts no vadītāja datora
let offAt = null;                  // sērijas laiks brīdī, kad mērķis kļuva nepieejams
let halted = false;                // vadītājs pārtrauca atskaiti
let codeState = { busy: false, error: '', value: '', failed: 0, until: 0 };
let changed = () => {};
export const onParticipantChange = (fn) => { changed = fn; };
export const hasParticipant = () => me !== null || ['code', 'done'].includes(step);
// Kamēr dalība nav pabeigta, „Atpakaļ” un citas adreses neaizved prom no dalībnieka ekrāna.
export const participantActive = () => !!me?.joined && !me.ended;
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
  silent = false; offAt = null;
}

setInterval(() => {
  if (!link || step !== 'joined') return;
  link.send('ping', { targetId: TARGET });
  const now = performance.now() - heard > SILENT_MS;
  if (now !== silent) { silent = now; changed(); }
}, PING_MS);

// Vai vadītāja dators redz dalībnieka mērķi. null: viss kārtībā vai pozīcijas vēl nav.
function targetProblem() {
  if (silent) return 'me.targetOff';
  return { off: 'me.targetOff', lost: 'me.targetLost', moved: 'me.targetMoved' }[lesson?.target] || null;
}

// Cits savienošanas kods (telefona kamera, tāfele) aizver koda un noslēguma ekrānu, ja dalības nav.
export function leaveCodeScreens() {
  if (me) return;
  ended = null; session(DONE, null); session(CODE_SCREEN, null);
  step = 'idle';
}

// Nodarbības QR kods vai adrese īsā koda ierakstīšanai.
export function takeRegisterCode() {
  if (location.hash === '#/kods') {
    history.replaceState(history.state, '', '#/savienot');
    armSounds();
    step = 'code';
    codeState = { ...codeState, busy: false, error: '' };
    session(CODE_SCREEN, true);
    return true;
  }
  const m = location.hash.match(CODE);
  if (!m) return false;
  history.replaceState(history.state, '', '#/savienot');
  enter(m[1], m[2]);
  return true;
}

// Cita nodarbība vai beigta nodarbība sākas ar anketu (vārds jau ierakstīts). Ja dalībnieks visu izpildījis
// un noskenē kodu vēlreiz, viņš nostājas rindas galā.
function enter(secret, data) {
  release();
  let fields = [], group = '';
  try {
    const form = JSON.parse(unb64(data));
    fields = cleanFields(Array.isArray(form) ? form : form.f);
    group = typeof form.g === 'string' ? form.g.slice(0, VALUE_MAX) : '';
  } catch (_) { /* bojāta adrese: tikai vārds un uzvārds */ }
  const old = me || stored();
  const same = old?.secret === secret && !old.ended;
  me = { secret, fields, group, id: old?.id || newSecret().slice(0, 22), name: old?.name || '', surname: old?.surname || '', values: old?.values || {}, saved: old?.saved, last: old?.last, joined: same && !!old.joined, again: same && !!old.completed };
  lesson = null; board = null; halted = false; trouble = null; ended = null; course = null;
  session(DONE, null); session(CODE_SCREEN, null);
  step = me.joined ? 'joined' : 'idle';
  keep();                        // arī neaizpildīta anketa pēc pārlādes paliek
  if (me.joined) join();
}

function forgetMe() {
  release();
  try { localStorage.removeItem(KEY); } catch (_) { /* nav ko dzēst */ }
  me = null; lesson = null; board = null; trouble = null; course = null;
}

// „Beigt dalību”: vadītājam to pasaka, telefonā dzēš pieteikumu (rezultātu vēsture paliek).
function leave() {
  const gone = me;
  const told = !gone.joined || !!gone.ended;
  link?.send('here', { targetId: TARGET, what: 'quit' });
  ended = { name: `${gone.name} ${gone.surname}`.trim(), told: told ? 'none' : 'sending' };
  const mine = ended;
  forgetMe();
  session(DONE, { ...mine, told: told ? 'none' : 'failed' });
  wake();
  set('done');
  if (told) return;
  // Caur starpnieku ar apstiprinājumu: tas strādā arī tad, ja tiešā savienojuma nav.
  const report = async () => {
    try { await sendRegistration({ relay: createRelay(RELAY_URL), secret: gone.secret, entry: { id: gone.id, quit: true }, peer: null }); mine.told = 'yes'; } catch (e) { mine.told = e.code === 'gone' ? 'none' : 'failed'; }
    if (ended !== mine) return;
    session(DONE, mine);
    changed();
  };
  report();
}

// Anketu atceļ pirms nosūtīšanas vai aizver noslēguma ekrānu.
function close() {
  forgetMe();
  ended = null; session(DONE, null); session(CODE_SCREEN, null);
  step = 'idle';
  wake();
  location.hash = '#/kas';
  changed();
}

function toCode() {
  forgetMe();
  ended = null; session(DONE, null); session(CODE_SCREEN, true);
  codeState = { ...codeState, busy: false, error: '', value: '' };
  set('code');
}

function lost(mine, why = null) {
  if (mine !== run) return;
  link?.close(); link = null;
  // Noraidīts vai izslēgts telefons pats no jauna nepiesakās.
  if (finished() || out()) return;
  trouble = why;
  changed();
  // Neaktīvu nodarbību aptaujā retāk, pārrautu savienojumu atjauno ātri.
  retry = setTimeout(join, why === 'inactive' ? RETRY_MS * 3 : RETRY_MS);
}

const reason = (e) => (!navigator.onLine || ['network', 'direct-failed'].includes(e.code) ? 'network' : ['gone', 'timeout'].includes(e.code) ? 'inactive' : 'network');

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
    const answer = await sendRegistration({ relay, secret: current.secret, entry, peer: secret, signal: abort.signal });
    if (mine !== run) return;
    if (answer !== 'saved') { release(); lesson = { ...stepOf(answer) }; current.joined = false; trouble = null; keep(); set('joined'); return; }
    trouble = null;
    current.joined = true;
    keep();
    set('joined');
    wake();
    const found = await pairing;
    if (mine !== run) { found.transport.close(); return; }
    link = createLink({ sessionId: found.sessionId, deviceId: current.id, peer: found.peer, transport: found.transport,
      onMessage: (msg) => {
        if (mine !== run) return;
        heard = performance.now();
        if (silent) { silent = false; changed(); }
        if (msg.type === 'lesson') {
          const previous = lesson?.step;
          const same = !trouble && lesson && ['target', 'step', 'no', 'moved', 'position', 'positions', 'ahead', 'series', 'of', 'pass', 'passes', 'fullscreen', 'awake'].every((k) => lesson[k] === msg[k]);
          lesson = msg;
          trouble = null;
          // Pēc pārlādes pieteikumu no jauna nesūta.
          if (out()) { me.joined = false; keep(); }
          if (!['seated', 'leave'].includes(msg.step)) { board = null; halted = false; }
          if (['next', 'goto'].includes(msg.step) && msg.step !== previous) signalCall();
          if (msg.step === 'complete' && previous !== 'complete') signalDone();
          if (msg.step === 'complete') me.completed = true; else if (!['finished', 'waiting'].includes(msg.step)) me.completed = false;
          if (msg.step === 'complete' && me.again) { link.send('here', { targetId: TARGET, what: 'again' }); me.completed = false; }
          me.again = false;
          if (msg.step === 'finished') me.ended = true;
          keep();
          wake();
          if (!same) changed();
        }
        if (msg.type === 'board') {
          const key = (m) => JSON.stringify({ ...m, eventId: 0, t: 0, elapsed: 0 });
          const same = board && key(msg) === key(board);
          signals(board, msg);
          board = msg;
          keepSeries(msg);
          since = performance.now() - msg.elapsed * 1000;
          wake();
          if (!same) changed();
        }
      } });
    heard = performance.now();
    found.onClose(() => lost(mine));
    changed();
  } catch (e) {
    if (mine !== run) return;
    if (first) { set(['gone', 'used'].includes(e.code) ? 'gone' : 'failed'); return; }
    lost(mine, reason(e));
  }
}

const stepOf = (name) => ({ step: name, positions: 0, position: 0, no: 0, ahead: 0, series: 0, of: 0, pass: 0, passes: 0 });

// Skaņas pēc tā, kas mainījies: atskaite, „Uguni”, apturēšana, sērijas beigas.
function signals(before, now) {
  if (now.call && now.call !== before?.call) (now.call === 'fire' ? signalFire : signalCount)();
  if (now.state === 'running' || now.call) halted = false;
  if (!before) return;
  const aborted = /^\d+$/.test(before.call) && !now.call && now.state === 'ready';
  if (aborted) halted = true;
  const ended = now.state === 'stopped' && ['running', 'paused'].includes(before.state);
  const early = now.of > 0 && now.count < now.of;
  if (aborted || (now.state === 'paused' && before.state === 'running') || (ended && early)) signalStop();
  else if (ended) signalDone();
}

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

const SAFETY = [['goggles', 'safety.goggles'], ['nobody', 'safety.people'], ['ammo', 'safety.ammo'], ['aimdown', 'safety.direction'], ['eye', 'safety.ir']];

// Pēc drošības noteikumiem interaktīvā apmācība, ja vadītājs to nav izslēdzis; tās beigās dalībnieks apstiprina, ka ir gatavs.
let course = null;
function study() {
  course = courseView({
    start: me.course || 0,
    onStep: (at) => { me.course = at; keep(); },
    onDone: () => { course = null; delete me.course; keep(); tell('safety', 'approved')(); }
  });
  changed();
}

const SCREENS = {
  waiting: () => [mark('check', 'ok'), h('h1', {}, fullName()), text('me.registered', 'span', { class: 'reg-chip ok' }), groupLine(), extras() ? h('p', { class: 'p-extra big' }, extras()) : null,
    h('div', { class: 'p-box' }, mark('clock', 'wait'), text('me.waitLeader', 'b'), text('me.noNumber', 'p'))],
  presence: () => [...who(), mark('user'), text('me.presence', 'h1'), text('me.presenceHint', 'p'), button('me.confirm', tell('presence', 'approval-pending'), 'go p-wide')],
  'approval-pending': () => [mark('shield', 'wait'), text('me.waitApproval', 'h1'), text('me.sent', 'p'), ...who()],
  approval: () => [mark('shield', 'wait'), text('me.waitApproval', 'h1'), text('me.sent', 'p'), text('me.waitLeaderChip', 'span', { class: 'reg-chip wait' }), ...who()],
  // Tas pats drošības logs ar ikonām un animāciju, ko redz vadītājs.
  safety: () => [h('div', { class: 'safety p-safety' }, text('safety.title', 'h1'), h('ul', {}, ...SAFETY.map(([name, key]) => {
    const item = h('li', { class: name === 'eye' ? 'ir' : null });
    item.innerHTML = icon(name);
    item.append(text(key, 'span'));
    return item;
  }))), button('me.understood', lesson.course === false ? tell('safety', 'approved') : study, 'go p-wide')],
  approved: () => [mark('clock', 'wait'), text('me.waitTurn', 'h1'), ...who(), text('me.noNumber', 'p')],
  queued: () => [mark('clock', 'wait'), text('me.waitTurn', 'h1'), ...who(), lesson.moved ? text('me.moved', 'p', { class: 'reg-chip wait' }) : null, text('me.inLine', 'p', { class: 'p-caption' }), h('p', { class: 'p-number' }, `${lesson.ahead + 1}.`), rows(['me.ahead', String(lesson.ahead)]), passLine(), text('me.getReady', 'p')],
  next: () => [mark('user', 'ok'), text('me.next', 'h1'), h('p', { class: 'p-number' }, '1.'), ...who(), lesson.moved ? text('me.moved', 'p', { class: 'reg-chip wait' }) : null, passLine(), text('me.nextHint', 'p')],
  goto: () => [h('p', { class: 'p-name' }, fullName()), ...places(), text('me.go', 'h1'), h('p', { class: 'p-number' }, pos()), cards('user', 'places'), passLine(),
    button('me.inPlace', tell('position', 'inpos'), 'go p-wide')],
  inpos: () => [mark('shield', 'wait'), text('me.atPlace', 'h1'), h('p', { class: 'p-number' }, pos()), text('me.waitAllow', 'p'), ...who()],
  seated: () => [h('p', { class: 'p-name' }, fullName()), ...places(), text('me.yourPlace', 'h1'), h('p', { class: 'p-number' }, pos()), seriesLine(), passLine()],
  leave: () => [mark('check', 'ok'), text('me.leavePlace', 'h1'), h('p', { class: 'p-number' }, pos()), ...who(), button('me.understood', tell('left', 'approved'), 'go p-wide')],
  excluded: () => [mark('shield', 'wait'), text('me.excluded', 'h1'), text('me.excludedHint', 'p'), ...who(), button('me.again', again, 'go p-wide')],
  complete: () => [mark('check', 'ok'), text('me.complete', 'h1'), text('me.stillOn', 'span', { class: 'reg-chip wait' }), ...who()],
  rejected: () => [mark('shield', 'wait'), text('me.rejected', 'h1'), ...who(), button('common.close', close, 'p-wide')],
  finished: () => [mark('check', 'ok pop'), text('me.finished', 'h1'), h('p', { class: 'p-name' }, fullName()),
    rows(['me.group', me.group || extras()], ['me.taking', t('me.confirmed')]), button('me.newLesson', toCode, 'go p-wide'), scannerButton(), button('common.close', close, 'p-wide')]
};

// „Beigt dalību” ar apstiprinājumu. Logs ir ārpus ekrāna satura, tāpēc pārzīmēšana to neaizver.
function askQuit() {
  const dlg = h('dialog', { class: 'dialog p-dlg' }, text('me.quitTitle', 'h2'), text('me.quitText'));
  const done = () => { dlg.close(); dlg.remove(); };
  dlg.append(h('div', { class: 'dialog-actions' }, button('common.cancel', done), button('me.quit', () => { done(); if (me) leave(); }, 'danger')));
  dlg.addEventListener('cancel', done);
  document.body.append(dlg);
  dlg.showModal();
}
function quitButton() {
  const b = h('button', { type: 'button', class: 'icon p-quit' });
  b.innerHTML = icon('exit');
  putAttr(b, 'aria-label', 'me.quit');
  putAttr(b, 'title', 'me.quit');
  b.addEventListener('click', askQuit);
  return b;
}

// Nodarbība neatbild vai nav tīkla: to nejauc ar datu sinhronizāciju.
function troubleScreen(kind, ...actions) {
  const inactive = kind === 'inactive';
  return [h('div', { class: 'p-state', role: 'status' }, mark(inactive ? 'clock' : 'sync', inactive ? 'wait breathe' : 'sync'),
    text(inactive ? 'me.inactive' : 'me.offline', 'h1'), text(inactive ? 'me.inactiveHint' : 'me.offlineHint')), ...actions];
}

// Pabeigtu sēriju saglabā šīs ierīces vēsturē (tās pašas „Rezultāti” kā individuālajā vidē). Vienu reizi.
// Divām sērijām var sakrist visi skaitļi, tāpēc salīdzina tikai ar tikko saglabāto un to aizmirst, kad sākas jauna.
const seriesShots = (msg) => msg.shots.map(([u, v, score, time], i) => ({ u, v, score, time, target: msg.targets?.[i] || 0,
  trace: (msg.traces[i] || []).map(([tu, tv, t]) => ({ u: tu, v: tv, t: t || 0 })) }));
function keepSeries(msg) {
  if (msg.state !== 'stopped') { if (me.last) { delete me.last; delete me.record; keep(); } return; }
  if (!msg.scored || !msg.ex || (!msg.shots.length && !me.record)) return;
  const id = JSON.stringify(msg.shots);
  if (me.last === id) { if (me.record) setPaths(me.record, seriesShots(msg)); return; }
  // Tā pati beigtā sērija ar citiem šāvieniem: vadītājs to labojis, ierakstu aizstāj.
  const fixed = me.last && me.record;
  me.last = id;
  me.saved = [...(me.saved || []), id].slice(-100);
  me.record = fixed ? replaceResult(me.record, seriesShots(msg))
    : addResult({ exercise: msg.ex, participant: 0, event: me.secret.slice(0, 12), eventName: me.group, self: fullName(), paths: true, shots: seriesShots(msg) }).eventId;
  keep();
}

// Noslēgumā dalībnieks redz savu vēsturi ar grafikiem un atkārtojumu.
function historyScreen(foot, again = null, connection = null) {
  const over = lesson.step === 'finished';
  return participantShell([text(over ? 'me.finished' : 'me.complete', 'h2'), over ? null : text('me.stillOn', 'span', { class: 'reg-chip wait' }), again, ...historyView(false),
    h('button', { type: 'button', class: 'p-google', disabled: true }, t('me.google'), ' ', text('me.wip', 'span', { class: 'reg-chip wait' }))],
    foot, { fullscreen: lesson?.fullscreen !== false, status: connection, quit: over ? null : quitButton() });
}

function lessonScreen() {
  const live = !!link;
  const over = finished() || out();
  // Pēc savas maiņas telefonā paliek paša rezultāts.
  // Pozīcijā uzreiz redz savu mērķi; pēc pēdējās sērijas to redz līdz „Sapratu”.
  const inSeries = board && ['seated', 'leave'].includes(lesson?.step);
  // Savienojuma statuss vienmēr augšā pa labi.
  const connection = over ? null : live && !silent ? status('me.connected', 'ok') : live ? status('me.stOffline', 'bad')
    : trouble === 'inactive' ? status('me.stInactive', 'wait') : trouble === 'network' ? status('me.stOffline', 'bad') : status('me.reconnect', 'wait');
  // Savienojumu var atjaunot ar roku, kad vien tas nav pilnīgs.
  const restore = !over && (!live || silent) ? button('conn.restore', () => join(), 'p-wide p-restore') : null;
  if (inSeries && !(trouble === 'inactive' && !live)) {
    const leaving = lesson.step === 'leave' ? [text('me.leavePlace', 'h2'), button('me.understood', tell('left', 'approved'), 'go p-wide')] : [];
    const action = leaving.length || restore ? h('div', {}, ...leaving, ...(restore ? [restore] : [])) : null;
    const problem = targetProblem();
    if (!problem) offAt = null; else offAt ??= board.state === 'running' ? (performance.now() - since) / 1000 : board.elapsed;
    return boardScreen(board, since, { live, action, sub: lesson.step === 'leave' ? null : seriesLine(), lost: problem ? [problem, offAt] : null, halted, connection, quit: quitButton() });
  }
  if (lesson?.step === 'complete' || (lesson?.step === 'finished' && me.saved?.length)) {
    const again = lesson.step === 'complete' && live ? button('me.joinAgain', tell('again', 'approved'), 'go p-wide') : null;
    const foot = lesson.step === 'finished' ? h('div', {}, button('me.newLesson', toCode, 'go p-wide'), scannerButton(), button('common.close', close, 'p-wide')) : null;
    return historyScreen(foot, again, connection);
  }
  if (lesson?.step !== 'safety') course = null;
  if (course && live) {
    queueMicrotask(() => course?.resume());
    return participantShell([course], null, { fullscreen: lesson?.fullscreen !== false, status: connection, quit: quitButton() });
  }
  let body;
  if (!live && !over && trouble) body = troubleScreen(trouble, button('conn.restore', () => join(), 'go p-wide p-restore'));
  else {
    body = SCREENS[lesson?.step || 'waiting']();
    // Kamēr tiešā savienojuma vēl nav, to rāda ar kustīgu ikonu.
    if (!live && !over) body.unshift(h('div', { class: 'p-sync', role: 'status' }, mark('sync', 'sync'), text('me.syncing', 'span')));
    if (restore) body.push(restore);
  }
  // Pozīcijā (pēc „Esmu pozīcijā”): paziņojums, vai mērķis tiek tverts.
  const problem = live && ['inpos', 'seated'].includes(lesson?.step) ? targetProblem() : null;
  if (problem) body.unshift(text(problem, 'p', { class: 'target-lost inline', role: 'alert' }));
  return participantShell([h('div', { class: 'p-center' }, ...body.filter(Boolean))],
    null, { fullscreen: lesson?.fullscreen !== false, status: connection, quit: over ? null : quitButton() });
}

// Noslēgts: dalība pabeigta paša izvēlēta. Ierīču savienošana šeit nav vajadzīga.
function doneScreen() {
  const told = { yes: 'me.doneTold', sending: 'me.doneSending', failed: 'me.doneFailed' }[ended?.told];
  return participantShell([h('div', { class: 'p-center' }, mark('check', 'ok pop'), text('me.done', 'h1'), ended?.name ? h('p', { class: 'p-name' }, ended.name) : null,
    told ? text(told) : null, text('me.doneData', 'p', { class: 'p-extra' }), button('me.newLesson', toCode, 'go p-wide'), scannerButton(), button('common.close', close, 'p-wide'))]);
}

function formScreen() {
  const input = (label, key, value, onInput, attrs = {}) => {
    const i = h('input', { type: 'text', maxlength: VALUE_MAX, autocomplete: 'off', ...attrs });
    i.value = value;
    i.addEventListener('input', () => { onInput(i.value); keep(); });
    const caption = h('span');
    if (key) put(caption, key); else caption.textContent = label;
    return h('label', { class: 'field' }, caption, i);
  };
  const error = text('reg.needName', 'p', { class: 'field-error hidden', role: 'alert' });
  const form = h('form', { novalidate: true },
    input('', 'reg.name', me.name, (v) => { me.name = v; }, { id: 'regName', autocomplete: 'given-name' }),
    input('', 'reg.surname', me.surname, (v) => { me.surname = v; }, { id: 'regSurname', autocomplete: 'family-name' }),
    ...me.fields.map((f) => input(f, '', me.values[f] || '', (v) => { me.values[f] = v; })),
    error, text('reg.send', 'button', { type: 'submit', class: 'go' }), button('common.cancel', close));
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

// Īsais kods, ja kamera nevar noskenēt QR. Pēc vairākām kļūdām jāpagaida.
async function useCode(value) {
  codeState.value = value;
  const code = cleanCode(value);
  const fail = (error) => { codeState = { ...codeState, busy: false, error }; changed(); };
  if (Date.now() < codeState.until) return fail('me.codeWait');
  if (!code) return fail('me.codeBad');
  codeState = { ...codeState, busy: true, error: '' };
  changed();
  try {
    const found = await askByCode({ relay: createRelay(RELAY_URL), code });
    if (step !== 'code') return;
    codeState = { busy: false, error: '', value: '', failed: 0, until: 0 };
    session(CODE_SCREEN, null);
    enter(found.secret, found.form);
    changed();
  } catch (e) {
    codeState.failed += 1;
    if (codeState.failed % 5 === 0) codeState.until = Date.now() + 30000;
    fail(['gone', 'bad-code'].includes(e.code) ? 'me.codeBad' : e.code === 'timeout' ? 'me.codeNoAnswer' : 'conn.errNetwork');
  }
}

function codeScreen() {
  const input = h('input', { type: 'text', id: 'joinCode', class: 'p-code', maxlength: 9, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false' });
  input.value = codeState.value;
  input.addEventListener('input', () => { codeState.value = input.value; });
  const label = h('label', { for: 'joinCode' });
  put(label, 'me.codeLabel');
  const send = text('me.codeJoin', 'button', { type: 'submit', class: 'go p-wide', disabled: codeState.busy });
  const form = h('form', { novalidate: true }, label, input, codeState.error ? text(codeState.error, 'p', { class: 'field-error', role: 'alert' }) : null,
    codeState.busy ? status('me.connecting') : null, send);
  form.addEventListener('submit', (e) => { e.preventDefault(); useCode(input.value); });
  const back = () => {
    session(CODE_SCREEN, null);
    if (!me) { step = 'idle'; location.hash = '#/kas'; return; }
    step = me.joined ? 'joined' : 'idle';
    if (step === 'joined' && !link) join();
    changed();
  };
  return participantShell([h('div', { class: 'p-center' }, mark('phone'), text('me.codeTitle', 'h1'), text('me.codeHint', 'p'), form, scannerButton(), button('common.close', back, 'p-wide'))]);
}

let resumed = false;
export function participantView() {
  const box = (node) => [h('div', { class: 'conn reg-form', 'data-step': step, 'data-lesson': lesson?.step || '', 'data-side': 'participant' }, node)];
  // Pēc lapas pārlādes savienojumu atjauno pats. Beigtu nodarbību no jauna nemeklē.
  if (step === 'joined' && me.ended && !lesson) lesson = stepOf('finished');
  if (step === 'joined' && !resumed && !link && !abort && !finished() && !out()) { resumed = true; queueMicrotask(join); }
  resumed = true;
  armSounds();
  if (step === 'code') return box(codeScreen());
  if (step === 'done') return box(doneScreen());
  if (step === 'sending') return box(participantShell([h('div', { class: 'p-center' }, mark('sync', 'sync'), text('me.connecting', 'h1'), status('reg.sending'))]));
  if (step === 'gone') return box(participantShell([h('div', { class: 'p-center' }, ...troubleScreen('inactive', button('me.newLesson', toCode, 'go p-wide'), scannerButton(), button('common.close', close, 'p-wide')))]));
  if (step === 'joined') return box(lessonScreen());
  return box(formScreen());
}
