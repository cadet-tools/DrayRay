// Nodarbība (03.e paplašinājums): vadītāja dators pieņem pieteikšanos, savienojas ar katra dalībnieka telefonu un
// sūta viņam tikai viņa paša soli, vietu un sērijas datus. Kamēr lapa atvērta, nodarbība turpinās fonā.
import { fullName, loadPeople, savePeople, cleanPerson, upsertPerson } from '../data/people.js';
import { ICE_SERVERS, RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { guestPair, newSecret } from '../connect/pairing.js';
import { openRegistration } from '../connect/register.js';
import { CODE_TTL_MS, cleanCode, newCode, openCodeRoom } from '../connect/shortcode.js';
import { createLink } from '../connect/link.js';
import { boardOf } from './boards.js';
import { numberOf } from './scoreboard.js';
import { cleanName } from '../storage.js';
import { addToQueue, allowPosition, clearQueue, inPosition, leavePosition, loadQueue, placeOf, refusePosition, rejoinQueue, removeFromQueue, reorder, seriesDone, skipPosition, startQueue } from './queue.js';
import { deviceId } from './connectUi.js';

const KEY = 'dryray_lesson_v1';
const POLL_MS = 2500;
const REPEAT_MS = 1000, REPEAT_FOR_MS = 5000;
const TARGET = 'm1';

export const MINUTES_MAX = 600;
const minutes = (v) => (Number.isInteger(v) && v > 0 && v <= MINUTES_MAX ? v : 0);

export function loadLesson() {
  try {
    const l = JSON.parse(localStorage.getItem(KEY) || 'null');
    return l && typeof l.secret === 'string' && /^[A-Za-z0-9_-]{43}$/.test(l.secret) ? { secret: l.secret, started: Number(l.started) || Date.now(), open: !!l.open, planned: minutes(l.planned), clockFrom: Number(l.clockFrom) || 0, code: cleanCode(l.code), codeAt: Number(l.codeAt) || 0 } : null;
  } catch (_) { return null; }
}
const saveLesson = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (_) { /* krātuve pilna: nodarbība paliek atmiņā */ } };

let lesson = loadLesson();
const links = new Map(); // dalībnieka id → { link, sentAt, sent, since }
let changed = () => {};
let seats = () => ({ names: [], positions: 0, shooters: [] });
let scored = () => true;

export const onLessonChange = (fn) => { changed = fn; };
export const currentLesson = () => (lesson?.open ? lesson : null);
// No kura brīža skaita laiku: nodarbības sākuma vai vadītāja iestatītā.
export const clockStart = (l = lesson) => l?.clockFrom || l?.started || Date.now();

// Vadītāja savs laiks minūtēs: skaita atpakaļ no šī brīža. 0 — rāda, cik ilgi nodarbība notiek.
export function setClock(value) {
  if (!lesson?.open) return;
  const planned = minutes(value);
  lesson = { ...lesson, planned, clockFrom: planned ? Date.now() : 0 };
  saveLesson(lesson);
  for (const c of links.values()) c.sent.lesson = '';
  changed();
}
export const isConnected = (id) => links.has(id);

export function openLesson() {
  if (!lesson?.open) {
    lesson = { secret: newSecret(), started: Date.now(), open: true, code: newCode(), codeAt: Date.now() };
    saveLesson(lesson);
    // Jauna nodarbība: klātbūtne un apstiprinājumi jāsāk no jauna.
    const data = loadPeople();
    // Ar QR pieteiktie paliek sarakstā kā „iepriekšējā nodarbība”, līdz piesakās no jauna.
    data.list.forEach((p) => { delete p.present; delete p.approved; delete p.safe; if (!p.manual) p.past = true; });
    savePeople(data);
    clearQueue();
    listen(lesson);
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
  for (const [id, c] of links) {
    c.link.send('lesson', { ...stepOf(null), step: 'finished' });
    setTimeout(() => c.link.close(), 500);
    links.delete(id);
  }
  changed();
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
  if (!mark(id, { approved: true, present: true })) return;
  syncQueue();
  changed();
}

// Noraidīts vai izslēgts: telefonam to pasaka ar skaidrojumu, un ierakstu dzēš.
export function reject(id, step = 'rejected') {
  const c = links.get(id);
  if (c) {
    c.link.send('lesson', { ...stepOf(null), step });
    links.delete(id);
    setTimeout(() => c.link.close(), 500);
  }
  removeFromQueue(id, noPhone);
  const data = loadPeople();
  data.list = data.list.filter((p) => p.id !== id);
  savePeople(data);
  changed();
}

export function forget(id) {
  removeFromQueue(id, noPhone);
  disconnect(id);
  changed();
}
function disconnect(id) {
  links.get(id)?.link.close();
  links.delete(id);
}

// Rindā drīkst: pieņemtie (ja pieņemšana ieslēgta), kas izlasījuši drošības noteikumus. Bez telefona drošību instruē vadītājs.
export function eligible() {
  const { options, list } = loadPeople();
  return list.filter((p) => !p.past && (!options.approval || p.approved) && (p.safe || p.manual));
}
export function draw(size) {
  const { series, passes, stay } = loadPeople();
  startQueue(eligible().map((p) => p.id), size, { series, passes, stay }, noPhone);
  changed();
}
export function syncQueue() { addToQueue(eligible().map((p) => p.id), noPhone); }
export const queueActions = {
  allow: (id) => { allowPosition(id, noPhone); changed(); },
  refuse: (id) => { refusePosition(id, noPhone); changed(); },
  seriesDone: (id) => { seriesDone(id, noPhone); changed(); },
  leave: (id) => { leavePosition(id, noPhone); changed(); },
  skip: (id) => { skipPosition(id, noPhone); changed(); },
  move: (id, by) => { reorder(id, by, noPhone); changed(); }
};
export { loadQueue };
// Vārdi logiem pozīciju secībā; brīva pozīcija ir ''.
export function laneNames() {
  return (loadQueue()?.lanes || []).map((l) => (l && person(l.id) ? cleanName(fullName(person(l.id))) : ''));
}

// Dalībnieka solis (docs/uzdevumi/03_nodarbibas_gaita.md). null: nodarbība beigta vai pieteikums noraidīts.
const LANE_STEP = { called: 'goto', waiting: 'inpos', ready: 'seated', leave: 'leave' };
function stepOf(p) {
  const o = loadPeople().options;
  const place = p ? placeOf(p.id) : null;
  let step = 'waiting';
  if (p) {
    if (o.presence && !p.present) step = 'presence';
    else if (o.approval && !p.approved) step = 'approval';
    else if (!p.safe && !p.manual) step = 'safety';
    else if (!place) step = 'approved';
    else if (place.kind === 'lane') step = LANE_STEP[place.stage];
    else if (place.kind === 'queue') step = place.ahead ? 'queued' : 'next';
    else step = 'complete';
  }
  return { targetId: TARGET, step, no: p ? numberOf(p.id) : 0, position: place?.position || 0, positions: place?.positions || 0, ahead: place?.ahead || 0, series: place?.series || 0, of: place?.of || 0, pass: place?.pass || 0, passes: place?.passes || 0, moved: !!place?.moved,
    elapsed: Math.max(0, Math.round((Date.now() - clockStart()) / 1000)), planned: lesson?.planned || 0, duration: o.duration, fullscreen: o.fullscreen, awake: o.awake };
}

function fromPhone(id, what) {
  if (what === 'presence') mark(id, { present: true });
  if (what === 'safety') { mark(id, { safe: true }); syncQueue(); }
  if (what === 'position') inPosition(id, loadPeople().options.confirm, noPhone);
  if (what === 'left' && placeOf(id)?.stage === 'leave') leavePosition(id, noPhone);
  if (what === 'again') rejoinQueue(id, noPhone);
  changed();
}

async function connect(secret, who) {
  const relay = createRelay(RELAY_URL);
  const id = deviceId('dators');
  const found = await guestPair({ relay, secret, deviceId: id, iceServers: ICE_SERVERS, waitMs: 60000 });
  if (!lesson?.open) { found.transport.close(); return; }
  disconnect(who);
  const c = { link: null, since: performance.now(), sent: {}, sentAt: {} };
  c.link = createLink({ sessionId: found.sessionId, deviceId: id, peer: found.peer, transport: found.transport,
    onMessage: (msg) => { if (msg.type === 'here') fromPhone(who, msg.what); } });
  links.set(who, c);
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
        if (!lesson?.open) break;
        const fields = loadPeople().fields;
        const person = cleanPerson({ ...data.entry, time: Date.now() }, fields);
        if (!person || !loadPeople().options.register || !upsertPerson(person)) continue;
        await room.answer(data.reply);
        syncQueue();
        changed();
        if (typeof data.peer === 'string') connect(data.peer, person.id).catch(() => {});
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

export function watchLesson({ getSeats, isScored, getExercise }) {
  seats = getSeats;
  scored = isScored;
  if (lesson?.open) listen(lesson);
  let last = 0;
  const loop = () => {
    requestAnimationFrame(loop);
    if (!links.size || performance.now() - last < 100) return;
    last = performance.now();
    const data = loadPeople();
    const { shooters } = seats();
    for (const [id, c] of links) {
      const p = data.list.find((x) => x.id === id);
      if (!p) { disconnect(id); continue; }
      const step = stepOf(p);
      push(c, 'lesson', step);
      // Logā vēl var būt iepriekšējais dalībnieks: tā datus jaunajam nerāda.
      const at = ['seated', 'leave'].includes(step.step) && data.options.liveView ? shooters[step.position - 1] : null;
      const shooter = at && at.name === cleanName(fullName(p)) ? at : null;
      if (!shooter) { c.sent.board = ''; continue; }
      let board = boardOf(shooter, scored, getExercise());
      // Vadītāja izvēle: sērijas laikā telefons redz tikai šāvienu skaitu, lai dalībnieks neskatās ekrānā.
      if (data.options.afterSeries && board.state !== 'stopped') board = { ...board, hidden: true, total: 0, best: 0, shots: [], traces: [] };
      // Rezultāti izslēgti: telefons redz tikai stāvokli, laiku un komandu.
      push(c, 'board', data.options.results ? board : { ...board, scored: false, count: 0, total: 0, best: 0, of: 0, shots: [], traces: [] });
    }
  };
  requestAnimationFrame(loop);
}
