// Treniņu rezultāti kā dati, nevis ekrāna elementi: sagatavoti sinhronizācijai (posms 04).
// Glabā tikai šajā pārlūkā, bez dalībnieku vārdiem. Katram ierakstam eventId, deviceId un laiks.
// Ieraksts nemainās; dzēstajam paliek atzīme `deleted`, lai sinhronizācija to neatgriež.
import { DELETED_MAX } from './data/model.js';
import { loadPrivacy } from './data/profile.js';

const KEY = 'dryray_results_v1';
// Sērijas, ko pārlūks neļāva ierakstīt (piemēram, krātuve pilna): paliek atmiņā līdz lapas aizvēršanai,
// lai tās var redzēt un eksportēt. Vēsturi nekad neapgriež pati programma.
let pending = [];
export const unsavedCount = () => pending.length;

const newId = () => (crypto.randomUUID ? crypto.randomUUID()
  : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''));

function stored() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    const data = JSON.parse(raw || 'null');
    if (data && typeof data.deviceId === 'string' && Array.isArray(data.list)) return { ...data, deleted: Array.isArray(data.deleted) ? data.deleted : [] };
    if (raw) localStorage.setItem(`${KEY}_bojats`, raw);
  } catch (_) {
    // Bojātu ierakstu pirms pārrakstīšanas noliek malā.
    try { if (raw) localStorage.setItem(`${KEY}_bojats`, raw); } catch (__) { /* krātuve pilna */ }
  }
  return { deviceId: newId(), list: [], deleted: [] };
}

function read() {
  const data = stored();
  const known = new Set(data.list.map((r) => r.eventId));
  return { ...data, list: [...data.list, ...pending.filter((r) => !known.has(r.eventId))] };
}

export const listResults = () => read().list;

const write = (data) => {
  try { localStorage.setItem(KEY, JSON.stringify(data)); pending = []; return true; } catch (_) { return false; }
};

export function clearResults(now = Date.now()) {
  const data = read();
  data.deleted = [...data.deleted, ...data.list.map((r) => ({ id: r.eventId, time: now }))].slice(-DELETED_MAX);
  data.list = [];
  pending = [];
  try { localStorage.removeItem('dryray_scoreboard_v1'); } catch (_) { /* privātais režīms */ } // flow/scoreboard.js
  return write(data);
}

// set: kopā sāktās sērijas; name un groupName tikai nodarbībā (paliek ierīcē).
// event, eventName: nodarbība, kurā sērija šauta (dalībnieka telefonā), lai vēsturi var dalīt pa nodarbībām.
// entry: { exercise, participant, group, distance, set, name, groupName, event, eventName, shots: [{ u, v, score, time }] }
// Ja rezultātu glabāšana privātuma iestatījumos ir izslēgta, neko neraksta.
export function addResult({ exercise, participant, group = false, distance = null, set = '', name = '', groupName = '', event = '', eventName = '', self = '', shots }, now = Date.now()) {
  const data = read();
  const record = {
    eventId: newId(),
    deviceId: data.deviceId,
    time: now,
    exercise,
    participant,
    group,
    ...(distance ? { distance } : {}),
    ...(set ? { set } : {}),
    ...(name ? { name } : {}),
    ...(groupName ? { groupName } : {}),
    ...(event ? { event } : {}),
    ...(eventName ? { eventName } : {}),
    ...(self ? { self } : {}),
    total: shots.reduce((s, x) => s + x.score, 0),
    shots: shots.map((s) => ({ u: s.u, v: s.v, score: s.score, time: s.time }))
  };
  if (!loadPrivacy().keepResults) return record;
  data.list = [...data.list, record];
  if (write(data)) return record;
  pending.push(record);
  return { ...record, unsaved: true };
}

// Kopš šīs nedēļas pirmdienas.
export function weekSummary(now = new Date()) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)).getTime();
  const week = listResults().filter((r) => r.time >= monday);
  return { sessions: week.length, shots: week.reduce((s, r) => s + (r.shots?.length || 0), 0) };
}
