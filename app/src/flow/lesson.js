// Nodarbība (03.e paplašinājums): vadītāja dators pieņem pieteikšanos, savienojas ar katra dalībnieka telefonu un
// sūta viņam tikai viņa paša soli, vietu un sērijas datus. Kamēr lapa atvērta, nodarbība turpinās fonā.
import { fullName, loadPeople, savePeople, cleanPerson, upsertPerson } from '../data/people.js';
import { ICE_SERVERS, RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { guestPair, keys, newSecret } from '../connect/pairing.js';
import { openRegistration } from '../connect/register.js';
import { CODE_TTL_MS, cleanCode, codeSecret, newCode, openCodeRoom } from '../connect/shortcode.js';
import { createLink } from '../connect/link.js';
import { boardOf } from './boards.js';
import { numberOf } from './scoreboard.js';
import { cleanName } from '../storage.js';
import { addToQueue, allowPosition, clearQueue, dropFromQueue, extendPosition, inPosition, leavePosition, loadQueue, placeOf, refusePosition, rejoinQueue, placeManual, removeFromQueue, reorder, retune, seriesDone, skipPosition, startQueue } from './queue.js';
import { deviceId } from './connectUi.js';

const KEY = 'dryray_lesson_v1';
const POLL_MS = 2500;
const REPEAT_MS = 1000, REPEAT_FOR_MS = 5000;
const TARGET = 'm1';

export function loadLesson() {
  try {
    const l = JSON.parse(localStorage.getItem(KEY) || 'null');
    return l && typeof l.secret === 'string' && /^[A-Za-z0-9_-]{43}$/.test(l.secret) ? { secret: l.secret, started: Number(l.started) || Date.now(), open: !!l.open, code: cleanCode(l.code), codeAt: Number(l.codeAt) || 0 } : null;
  } catch (_) { return null; }
}
const saveLesson = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (_) { /* krātuve pilna: nodarbība paliek atmiņā */ } };

let lesson = loadLesson();
const links = new Map(); // dalībnieka id → { link, sentAt, sent, since, seen }
// Cits konts šajā pārlūkā: iepriekšējā nodarbība un tās savienojumi tam nepieder (data/accounts.js).
addEventListener('dryray:owner', () => {
  for (const c of links.values()) c.link.close();
  links.clear();
  everLinked.clear();
  lost.clear();
  lesson = loadLesson();
  changed();
});
// Telefoni, kas šajā nodarbībā bijuši savienoti: tikai tiem pazudis savienojums ir ziņojams.
const everLinked = new Set();
const PING_MS = 3000, SILENT_MS = 12000;
let changed = () => {};
let presence = () => {};    // dalībnieks pievienojies vai aizgājis (vadītāja paziņojums)
export const onPresence = (fn) => { presence = fn; };
const codes = new Set();    // īsie kodi, kuru istabas vēl var pastāvēt
let seats = () => ({ names: [], positions: 0, shooters: [] });
let scored = () => true;

export const onLessonChange = (fn) => { changed = fn; };
export const currentLesson = () => (lesson?.open ? lesson : null);
export const isConnected = (id) => links.has(id);
// Telefons bija savienots un tagad klusē vai savienojums aizvērts.
export function isGone(id) {
  if (!everLinked.has(id)) return false;
  const c = links.get(id);
  return !c || performance.now() - c.seen > SILENT_MS;
}
const lost = new Set();

export function openLesson() {
  if (!lesson?.open) {
    lesson = { secret: newSecret(), started: Date.now(), open: true, code: newCode(), codeAt: Date.now() };
    saveLesson(lesson);
    // Jauna nodarbība: klātbūtne un apstiprinājumi jāsāk no jauna.
    const data = loadPeople();
    // Ar QR pieteiktie paliek sarakstā kā „iepriekšējā nodarbība”, līdz piesakās no jauna.
    data.list.forEach((p) => { delete p.present; delete p.approved; delete p.safe; delete p.left; if (!p.manual) p.past = true; });
    data.removed = [];
    data.list.forEach((p) => { delete p.again; });
    savePeople(data);
    everLinked.clear();
    lost.clear();
    clearQueue();
    listen(lesson);
    globalThis.dispatchEvent?.(new Event('dryray:lesson')); // access/stats.js
  }
  changed();
  return lesson;
}

// Anketas lauki un grupa, ko telefons saņem kopā ar QR kodu vai īso kodu.
export const formData = () => {
  const { fields, group } = loadPeople();
  return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ f: fields, g: group })))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
};

// Cita grupa ir cita nodarbība: jauns QR un īsais kods, un tie paši dalībnieki drīkst pieteikties no jauna.
export function newLesson() {
  if (!lesson?.open) return;
  endLesson();
  openLesson();
}

export function endLesson() {
  if (!lesson?.open) return;
  lesson = { ...lesson, open: false };
  saveLesson(lesson);
  clearQueue();
  everLinked.clear();
  lost.clear();
  for (const [id, c] of links) {
    c.link.send('lesson', { ...stepOf(null), step: 'finished' });
    setTimeout(() => c.link.close(), 500);
    links.delete(id);
  }
  closeRooms(lesson.secret, [...codes, lesson.code]);
  codes.clear();
  changed();
}

// Beigtas nodarbības istabas aizver, lai telefons uzreiz uzzina, ka kods vairs neder, nevis gaida atbildi.
async function closeRooms(secret, list) {
  if (!RELAY_URL) return;
  const relay = createRelay(RELAY_URL);
  for (const s of [secret, ...list.filter(Boolean).map((c) => codeSecret(c))]) {
    try { await relay.close((await keys(await s)).room); } catch (_) { /* nav tīkla: istaba noveco pati */ }
  }
}

const person = (id) => loadPeople().list.find((p) => p.id === id);
const noPhone = (id) => !!person(id)?.manual;
function mark(id, flags) {
  const data = loadPeople();
  const p = data.list.find((x) => x.id === id);
  if (!p) return false;
  Object.assign(p, flags);
  savePeople(data);
  return true;
}

// Vadītāja pieņemšana ir svarīgāka par klātbūtnes atzīmi telefonā.
export function approve(id) {
  const again = person(id)?.again;
  if (!mark(id, { approved: true, present: true, again: false })) return;
  if (again) rejoinQueue(id, noPhone);
  syncQueue();
  changed();
}

// Noraidīts vai izslēgts: telefonam to pasaka ar skaidrojumu, un ierakstu dzēš.
export function reject(id, step = 'rejected') {
  // Atteikta tikai atkārtotā dalība: ieraksts un rezultāti paliek.
  if (step === 'rejected' && person(id)?.again) { mark(id, { again: false }); changed(); return; }
  const c = links.get(id);
  if (c) {
    c.link.send('lesson', { ...stepOf(null), step });
    links.delete(id);
    setTimeout(() => c.link.close(), 500);
  }
  removeFromQueue(id, noPhone);
  const data = loadPeople();
  data.list = data.list.filter((p) => p.id !== id);
  data.removed = [...data.removed.filter((r) => r.id !== id), { id, step }].slice(-200);
  savePeople(data);
  changed();
}

// Dzēšot ierakstu: savienotais telefons to uzzina un pats no jauna nepiesakās.
export function forget(id) {
  if (lesson?.open && person(id) && !person(id).manual && !person(id).past) { reject(id, 'excluded'); return; }
  removeFromQueue(id, noPhone);
  disconnect(id);
  changed();
}

// Dalībnieks pats beidz dalību: no rindas un pozīcijas izņem, ierakstu un rezultātus patur.
function quit(id) {
  const p = person(id);
  if (!p || p.left) return;
  removeFromQueue(id, noPhone);
  mark(id, { left: true, again: false });
  everLinked.delete(id);
  lost.delete(id);
  const c = links.get(id);
  links.delete(id);
  if (c) setTimeout(() => c.link.close(), 500);
  presence('left', fullName(p));
  changed();
}
function disconnect(id) {
  everLinked.delete(id);
  lost.delete(id);
  links.get(id)?.link.close();
  links.delete(id);
}

// Rindā drīkst: pieņemtie (ja pieņemšana ieslēgta), kas izlasījuši drošības noteikumus. Bez telefona drošību instruē vadītājs.
export function eligible() {
  const { options, list } = loadPeople();
  return list.filter((p) => !p.past && !p.left && (!options.approval || p.approved) && (p.safe || p.manual));
}
export function draw(size) {
  const { series, passes, stay } = loadPeople();
  startQueue(eligible().map((p) => p.id), size, tune({ series, passes, stay }), noPhone);
  changed();
}
export function retuneQueue() {
  const { series, passes, stay } = loadPeople();
  retune(tune({ series, passes, stay }), eligible().map((p) => p.id), noPhone);
  changed();
}
export function syncQueue() { addToQueue(eligible().map((p) => p.id), noPhone); }
// Brīvā pozīcijā vadītājs pievieno dalībnieku bez telefona. false, ja nav vārda un uzvārda.
export function addManual(entry, lane, size) {
  const data = loadPeople();
  const clean = cleanPerson({ id: newSecret().slice(0, 22), values: {}, ...entry, time: Date.now() }, data.fields);
  if (!clean) return false;
  data.list.push({ ...clean, approved: true, present: true, manual: true });
  savePeople(data);
  const { series, passes, stay } = data;
  placeManual(clean.id, lane, size, tune({ series, passes, stay }), noPhone);
  changed();
  return true;
}
// Uzdevumā pozīcijā šauj vairākus vingrinājumus, tāpēc sēriju un piegājienu skaitu nosaka uzdevuma garums (plan/model.js).
let tune = (x) => x;
export const setTune = (fn) => { tune = fn; };
export const queueActions = {
  allow: (id) => { allowPosition(id, noPhone); changed(); },
  refuse: (id) => { refusePosition(id, noPhone); changed(); },
  seriesDone: (id) => { seriesDone(id, noPhone); changed(); },
  leave: (id) => { leavePosition(id, noPhone); changed(); },
  skip: (id) => { skipPosition(id, noPhone); changed(); },
  // Tālāk nepiedalās: atbrīvo pozīciju un rindā vairs neliek; ieraksts un rezultāti paliek.
  drop: (id) => { dropFromQueue(id, noPhone); changed(); },
  more: (id, n) => { extendPosition(id, n, noPhone); changed(); },
  move: (id, by) => { reorder(id, by, noPhone); changed(); }
};
export { loadQueue };
// Vārdi logiem pozīciju secībā; brīva pozīcija ir ''.
export function laneNames() {
  return (loadQueue()?.lanes || []).map((l) => (l && person(l.id) ? shownName(person(l.id)) : ''));
}
// Vienādiem vārdiem pievieno dalībnieka numuru, lai rezultāti un vēsture nesajaucas.
function shownName(p) {
  const name = cleanName(fullName(p));
  const twin = loadPeople().list.some((x) => x.id !== p.id && !x.past && cleanName(fullName(x)) === name);
  return twin ? cleanName(`${name} (${String(numberOf(p.id)).padStart(2, '0')})`) : name;
}

// Dalībnieka solis (docs/uzdevumi/03_nodarbibas_gaita.md). null: nodarbība beigta vai pieteikums noraidīts.
const LANE_STEP = { called: 'goto', waiting: 'inpos', ready: 'seated', leave: 'leave' };
function stepOf(p) {
  const o = loadPeople().options;
  const place = p ? placeOf(p.id) : null;
  let step = 'waiting';
  if (p) {
    if (o.presence && !p.present) step = 'presence';
    else if (p.again || (o.approval && !p.approved)) step = 'approval';
    else if (!p.safe && !p.manual) step = 'safety';
    else if (!place) step = 'approved';
    else if (place.kind === 'lane') step = LANE_STEP[place.stage];
    else if (place.kind === 'queue') step = place.ahead ? 'queued' : 'next';
    else step = 'complete';
  }
  return { targetId: TARGET, step, no: p ? numberOf(p.id) : 0, position: place?.position || 0, positions: place?.positions || 0, ahead: place?.ahead || 0, series: place?.series || 0, of: place?.of || 0, pass: place?.pass || 0, passes: place?.passes || 0, moved: !!place?.moved,
    fullscreen: o.fullscreen, awake: o.awake, course: o.training };
}

function fromPhone(id, what) {
  if (what === 'presence') mark(id, { present: true });
  if (what === 'safety') { mark(id, { safe: true }); syncQueue(); }
  if (what === 'position') inPosition(id, loadPeople().options.confirm, noPhone);
  if (what === 'left' && placeOf(id)?.stage === 'leave') leavePosition(id, noPhone);
  // Atkārtota dalība tikai ar vadītāja atļauju.
  if (what === 'again' && placeOf(id)?.kind === 'complete') mark(id, { again: true });
  if (what === 'quit') quit(id);
  changed();
}

async function connect(secret, who, mine) {
  const relay = createRelay(RELAY_URL);
  const id = deviceId('dators');
  const found = await guestPair({ relay, secret, deviceId: id, iceServers: ICE_SERVERS, waitMs: 60000 });
  // Kamēr savienojās, nodarbība varēja beigties vai sākties cita: veco telefonu jaunajā neielaiž.
  // Viņam pasaka, ka viņa nodarbība beigta.
  if (!lesson?.open || lesson.secret !== mine.secret) {
    const late = createLink({ sessionId: found.sessionId, deviceId: id, peer: found.peer, transport: found.transport });
    late.send('lesson', { ...stepOf(null), step: 'finished' });
    setTimeout(() => late.close(), 500);
    return;
  }
  disconnect(who);
  const c = { link: null, since: performance.now(), seen: performance.now(), sent: {}, sentAt: {} };
  c.link = createLink({ sessionId: found.sessionId, deviceId: id, peer: found.peer, transport: found.transport,
    onMessage: (msg) => { c.seen = performance.now(); if (msg.type === 'here') fromPhone(who, msg.what); } });
  links.set(who, c);
  everLinked.add(who);
  found.onClose(() => { if (links.get(who) === c) { c.link.close(); links.delete(who); changed(); } });
  changed();
}

// Īso kodu maina, pirms starpnieka istaba noveco; iepriekšējo vēl klausās, kamēr tā pastāv.
async function codeRooms(rooms) {
  if (!lesson.code || Date.now() - lesson.codeAt > CODE_TTL_MS) {
    lesson = { ...lesson, code: newCode(), codeAt: Date.now() };
    saveLesson(lesson);
    changed();
  }
  codes.add(lesson.code);
  if (rooms[0]?.code !== lesson.code) {
    const room = await openCodeRoom({ relay: createRelay(RELAY_URL), code: lesson.code });
    rooms.splice(0, rooms.length, room, ...rooms.slice(0, 1));
  }
  for (const room of [...rooms]) {
    try {
      for (const request of await room.take()) {
        if (!lesson?.open || !loadPeople().options.register) return;
        await room.answer(request.reply, { secret: lesson.secret, form: formData() });
      }
    } catch (e) {
      if (e.code !== 'gone') throw e;
      rooms.splice(rooms.indexOf(room), 1);
    }
  }
}

async function listen(mine) {
  if (!RELAY_URL) return;
  let room = null, turn = 0;
  const rooms = [];
  while (lesson === mine || (lesson?.secret === mine.secret && lesson.open)) {
    try {
      // Starpnieks istabu tur 10 minūtes; pēc tam to izveido no jauna ar to pašu kodu.
      if (!room) room = await openRegistration({ relay: createRelay(RELAY_URL), secret: mine.secret, reuse: true });
      for (const data of await room.take()) {
        // Beigtas vai nomainītas nodarbības anketas jaunajā neieskaita.
        if (!lesson?.open || lesson.secret !== mine.secret) break;
        const stored = loadPeople();
        if (data.entry?.quit) { quit(data.entry.id); await room.answer(data.reply); continue; }
        const gone = stored.removed.find((r) => r.id === data.entry?.id);
        if (gone) { await room.answer(data.reply, gone.step); continue; }
        const person = cleanPerson({ ...data.entry, time: Date.now() }, stored.fields);
        const old = person && stored.list.find((p) => p.id === person.id);
        if (!person || !stored.options.register || !upsertPerson(person)) continue;
        // Kas pats beidza dalību un piesakās no jauna, jāpieņem vēlreiz.
        if (old?.left && stored.options.approval) mark(person.id, { approved: false });
        await room.answer(data.reply);
        if (!old || old.past || old.left) presence('joined', fullName(person));
        syncQueue();
        changed();
        if (typeof data.peer === 'string') connect(data.peer, person.id, mine).catch(() => {});
      }
    } catch (e) {
      if (e.code === 'gone') room = null;
    }
    // Ne katrā reizē, lai starpnieku neaptaujātu divreiz biežāk.
    if (turn++ % 2 === 0 && lesson?.open) await codeRooms(rooms).catch(() => {});
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}

// Sūta, kad mainās; pirmās sekundes atkārto, jo telefons var vēl nebūt gatavs saņemt.
function push(c, type, message) {
  const next = JSON.stringify({ ...message, elapsed: 0 });
  const now = performance.now();
  if (next === c.sent[type] && !(now - c.since < REPEAT_FOR_MS && now - (c.sentAt[type] || 0) >= REPEAT_MS)) return;
  c.sent[type] = next;
  c.sentAt[type] = now;
  c.link.send(type, message);
}

// target: vai vadītāja dators šobrīd redz dalībnieka mērķi. 'off': mērķa skats nav atvērts vai lapa paslēpta.
function targetState(shooter) {
  if (!shooter || document.hidden || !shooter.camera.ready) return 'off';
  if (shooter.targetProblem) return shooter.targetProblem;
  return shooter.H ? 'ok' : 'lost';
}

export function watchLesson({ getSeats, isScored, getExercise }) {
  seats = getSeats;
  scored = isScored;
  if (lesson?.open) listen(lesson);
  const sync = () => {
    if (!links.size) return;
    const data = loadPeople();
    const { shooters } = seats();
    for (const [id, c] of links) {
      const p = data.list.find((x) => x.id === id);
      if (!p || p.past) { disconnect(id); continue; }
      const step = stepOf(p);
      const lane = step.position ? shooters[step.position - 1] : null;
      // Par mērķi dalībnieks uzzina tikai pēc „Esmu pozīcijā”.
      push(c, 'lesson', { ...step, target: step.position && step.step !== 'goto' ? targetState(lane) : 'none' });
      // Logā vēl var būt iepriekšējais dalībnieks: tā datus jaunajam nerāda.
      const at = ['seated', 'leave'].includes(step.step) ? lane : null;
      const shooter = at && at.name === shownName(p) ? at : null;
      if (!shooter) { c.sent.board = ''; continue; }
      let board = boardOf(shooter, scored, getExercise());
      // Vadītāja izvēle: sērijas laikā telefons redz tikai šāvienu skaitu, lai dalībnieks neskatās ekrānā.
      if (data.options.afterSeries && board.state !== 'stopped') board = { ...board, hidden: true, total: 0, best: 0, shots: [], traces: [] };
      // Rezultāti vai tiešraide izslēgta: telefons redz tikai stāvokli, laiku un komandu.
      const full = data.options.results && data.options.liveView;
      push(c, 'board', full ? board : { ...board, scored: false, count: 0, total: 0, best: 0, of: 0, shots: [], traces: [] });
    }
  };
  let last = 0;
  const loop = () => {
    requestAnimationFrame(loop);
    if (performance.now() - last < 100) return;
    last = performance.now();
    sync();
  };
  requestAnimationFrame(loop);
  // Paslēptā lapā kadri neiet: stāvokli telefonam nosūta uzreiz.
  document.addEventListener('visibilitychange', () => setTimeout(sync, 0));
  // Abas puses regulāri atgādina, ka ir dzīvas; klusumu uzskata par pārtrūkušu savienojumu.
  setInterval(() => {
    for (const [, c] of links) c.link.send('ping', { targetId: TARGET });
    for (const id of everLinked) {
      const p = person(id);
      if (!p || p.past || p.left) continue;
      if (isGone(id)) { if (!lost.has(id)) { lost.add(id); presence('lost', fullName(p)); changed(); } }
      else if (lost.delete(id)) { presence('joined', fullName(p)); changed(); }
    }
  }, PING_MS);
}
