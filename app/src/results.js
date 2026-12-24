// Treniņu rezultāti kā dati, nevis ekrāna elementi: sagatavoti sinhronizācijai (posms 04).
// Glabā tikai šajā pārlūkā, bez dalībnieku vārdiem. Katram ierakstam eventId, deviceId un laiks.
// Ieraksts nemainās; dzēstajam paliek atzīme `deleted`, lai sinhronizācija to neatgriež.
import { DELETED_MAX, RESULTS_MAX } from './data/model.js';
import { loadPrivacy } from './data/profile.js';

const KEY = 'dryray_results_v1';
export { RESULTS_MAX };

const newId = () => (crypto.randomUUID ? crypto.randomUUID()
  : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''));

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (data && typeof data.deviceId === 'string' && Array.isArray(data.list)) return { ...data, deleted: Array.isArray(data.deleted) ? data.deleted : [] };
  } catch (_) { /* bojāts ieraksts: sāk no jauna */ }
  return { deviceId: newId(), list: [], deleted: [] };
}

export const listResults = () => read().list;

const write = (data) => {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (_) { return false; }
};

export function clearResults(now = Date.now()) {
  const data = read();
  data.deleted = [...data.deleted, ...data.list.map((r) => ({ id: r.eventId, time: now }))].slice(-DELETED_MAX);
  data.list = [];
  return write(data);
}

// set: kopā sāktās sērijas; name un groupName tikai nodarbībā (paliek ierīcē).
// entry: { exercise, participant, group, distance, set, name, groupName, shots: [{ u, v, score, time }] }
// Ja rezultātu glabāšana privātuma iestatījumos ir izslēgta, neko neraksta.
export function addResult({ exercise, participant, group = false, distance = null, set = '', name = '', groupName = '', shots }, now = Date.now()) {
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
    total: shots.reduce((s, x) => s + x.score, 0),
    shots: shots.map((s) => ({ u: s.u, v: s.v, score: s.score, time: s.time }))
  };
  if (!loadPrivacy().keepResults) return record;
  data.list = [...data.list, record].slice(-RESULTS_MAX);
  write(data); // neizdodoties rezultāts paliek tikai ekrānā
  return record;
}

// Kopš šīs nedēļas pirmdienas.
export function weekSummary(now = new Date()) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)).getTime();
  const week = listResults().filter((r) => r.time >= monday);
  return { sessions: week.length, shots: week.reduce((s, r) => s + (r.shots?.length || 0), 0) };
}
