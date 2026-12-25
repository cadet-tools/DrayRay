// Nodarbība (03.e paplašinājums): vadītāja dators pieņem pieteikšanos, savienojas ar katra dalībnieka telefonu un
// sūta viņam tikai viņa paša soli, vietu un sērijas datus. Kamēr lapa atvērta, nodarbība turpinās fonā.
import { fullName, loadPeople, savePeople, cleanPerson, upsertPerson } from '../data/people.js';
import { ICE_SERVERS, RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { guestPair, newSecret } from '../connect/pairing.js';
import { openRegistration } from '../connect/register.js';
import { createLink } from '../connect/link.js';
import { boardOf } from './boards.js';
import { cleanName } from '../storage.js';
import { addToDraw, clearDraw, loadDraw, makeDraw, nextShift, placeOf, removeFromDraw } from './rotation.js';
import { deviceId } from './connectUi.js';

const KEY = 'dryray_lesson_v1';
const POLL_MS = 2500;
const REPEAT_MS = 1000, REPEAT_FOR_MS = 5000;
const TARGET = 'm1';

export function loadLesson() {
  try {
    const l = JSON.parse(localStorage.getItem(KEY) || 'null');
    return l && typeof l.secret === 'string' && /^[A-Za-z0-9_-]{43}$/.test(l.secret) ? { secret: l.secret, started: Number(l.started) || Date.now(), open: !!l.open } : null;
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
export const isConnected = (id) => links.has(id);

export function openLesson() {
  if (!lesson?.open) {
    lesson = { secret: newSecret(), started: Date.now(), open: true };
    saveLesson(lesson);
    // Jauna nodarbība: klātbūtne un apstiprinājumi jāsāk no jauna.
    const data = loadPeople();
    data.list.forEach((p) => { delete p.present; delete p.approved; });
    savePeople(data);
    clearDraw();
    listen(lesson);
  }
  changed();
  return lesson;
}

export function endLesson() {
  if (!lesson?.open) return;
  lesson = { ...lesson, open: false };
  saveLesson(lesson);
  clearDraw();
  for (const [id, c] of links) {
    c.link.send('lesson', { ...stepOf(null), step: 'finished' });
    setTimeout(() => c.link.close(), 500);
    links.delete(id);
  }
  changed();
}

export function approve(id) {
  const data = loadPeople();
  const person = data.list.find((p) => p.id === id);
  if (!person) return;
  // Vadītāja pieņemšana ir svarīgāka par klātbūtnes atzīmi telefonā.
  person.approved = true;
  person.present = true;
  savePeople(data);
  syncDraw();
  changed();
}

// Izlozē piedalās pieņemtie; ja apstiprinājums izslēgts, visi saraksta dalībnieki.
export function eligible() {
  const { options, list } = loadPeople();
  return list.filter((p) => !options.approval || p.approved);
}
export function draw(size) { makeDraw(eligible().map((p) => p.id), size); changed(); }
export function syncDraw() { addToDraw(eligible().map((p) => p.id)); }
export function advance() { nextShift(); changed(); }
export { loadDraw };
// Vārdi logiem pašreizējā maiņā, pozīciju secībā. Tukša vieta paliek '' (dalībnieks dzēsts).
export function shiftNames() {
  const d = loadDraw();
  const { list } = loadPeople();
  return (d?.shifts[d.at] || []).map((id) => { const p = list.find((x) => x.id === id); return p ? cleanName(fullName(p)) : ''; });
}

export function forget(id) {
  removeFromDraw(id);
  disconnect(id);
}
function disconnect(id) {
  links.get(id)?.link.close();
  links.delete(id);
}

// Dalībnieka solis. Vietu dod logs, kurā ierakstīts viņa vārds un uzvārds.
function stepOf(person) {
  const data = loadPeople();
  const o = data.options;
  const { names, positions } = seats();
  const place = person ? placeOf(person.id) : null;
  let position = place ? place.position : (person && !loadDraw() ? names.indexOf(cleanName(fullName(person))) + 1 : 0);
  let step = 'waiting';
  if (person) {
    if (o.presence && !person.present) step = 'presence';
    else if (o.approval && !person.approved) step = 'approval';
    else if (place) step = place.shift === place.at ? 'seated' : place.shift > place.at ? 'queued' : 'shot';
    else if (position) step = 'seated';
    else if (o.presence || o.approval) step = 'approved';
  }
  return { targetId: TARGET, step, position, positions: place ? place.size : positions, shift: place ? place.shift + 1 : 0, ahead: place ? Math.max(0, place.shift - place.at) : 0, elapsed: Math.max(0, Math.round((Date.now() - (lesson?.started || Date.now())) / 1000)), duration: o.duration, fullscreen: o.fullscreen, awake: o.awake };
}

async function connect(secret, person) {
  const relay = createRelay(RELAY_URL);
  const id = deviceId('dators');
  const found = await guestPair({ relay, secret, deviceId: id, iceServers: ICE_SERVERS, waitMs: 60000 });
  if (!lesson?.open) { found.transport.close(); return; }
  disconnect(person);
  const c = { link: null, since: performance.now(), sent: {}, sentAt: {} };
  c.link = createLink({ sessionId: found.sessionId, deviceId: id, peer: found.peer, transport: found.transport,
    onMessage: (msg) => {
      if (msg.type !== 'here') return;
      const data = loadPeople();
      const p = data.list.find((x) => x.id === person);
      if (!p) return;
      p.present = true;
      savePeople(data);
      changed();
    } });
  links.set(person, c);
  found.onClose(() => { if (links.get(person) === c) { c.link.close(); links.delete(person); changed(); } });
  changed();
}

async function listen(mine) {
  if (!RELAY_URL) return;
  let room = null;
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
        syncDraw();
        changed();
        if (typeof data.peer === 'string') connect(data.peer, person.id).catch(() => {});
      }
    } catch (e) {
      if (e.code === 'gone') room = null;
    }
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

export function watchLesson({ getSeats, isScored }) {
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
      const person = data.list.find((p) => p.id === id);
      if (!person) { forget(id); continue; }
      const step = stepOf(person);
      push(c, 'lesson', step);
      // Kamēr logos vēl ir iepriekšējā maiņa, tās datus jaunajai nerāda.
      const at = step.step === 'seated' && data.options.liveView ? shooters[step.position - 1] : null;
      const shooter = at && at.name === cleanName(fullName(person)) ? at : null;
      if (!shooter) { c.sent.board = ''; continue; }
      const board = boardOf(shooter, scored);
      // Rezultāti izslēgti: telefons redz tikai stāvokli, laiku un komandu.
      push(c, 'board', data.options.results ? board : { ...board, scored: false, count: 0, total: 0, best: 0, of: 0, shots: [], traces: [] });
    }
  };
  requestAnimationFrame(loop);
}
