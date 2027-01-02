// Treniņu rezultāti kā dati, nevis ekrāna elementi: sagatavoti sinhronizācijai (posms 04).
// Glabā tikai šajā pārlūkā, bez dalībnieku vārdiem. Katram ierakstam eventId, deviceId un laiks.
// Ieraksts nemainās; dzēstajam paliek atzīme `deleted`, lai sinhronizācija to neatgriež.
import { DELETED_MAX } from './data/model.js';
import { loadPrivacy } from './data/profile.js';
import { historyKept, historyOwner, ownRecord } from './access/history.js';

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

export const listResults = () => read().list.filter((r) => ownRecord(r));

// Ierakstus bez konta (no laika pirms kontiem) vienreiz piesaista pirmajam, kas pieslēdzas. Neko nedzēš.
export function claimResults(owner) {
  const data = read();
  if (!owner || !data.list.some((r) => !r.owner && !r.self)) return;
  data.list = data.list.map((r) => (r.owner || r.self ? r : { ...r, owner }));
  write(data);
}

const write = (data) => {
  try { localStorage.setItem(KEY, JSON.stringify(data)); pending = []; } catch (_) { return false; }
  globalThis.dispatchEvent?.(new Event('dryray:data')); // sync/sync.js
  return true;
};

export const deletedResults = () => read().deleted;

// No citām ierīcēm: pievieno trūkstošās sērijas un izpilda dzēšanu. Esošās nemaina, izņemot kustības līniju papildinājumu.
export function mergeResults(incoming, deleted) {
  const data = read();
  const gone = new Map(deleted.map((x) => [x.id, x]));
  for (const x of data.deleted) gone.set(x.id, x);
  const known = new Map(data.list.map((r) => [r.eventId, r]));
  let changed = gone.size !== data.deleted.length;
  for (const r of incoming) {
    const old = known.get(r.eventId);
    const traced = old && r.shots.some((s) => s.trace) && !old.shots.some((s) => s.trace);
    if (!old || traced) { known.set(r.eventId, old ? { ...old, shots: r.shots } : r); changed = true; }
  }
  for (const id of gone.keys()) if (known.delete(id)) changed = true;
  if (!changed) return true;
  data.list = [...known.values()].sort((a, b) => a.time - b.time);
  data.deleted = [...gone.values()].sort((a, b) => a.time - b.time).slice(-DELETED_MAX);
  pending = pending.filter((r) => !gone.has(r.eventId));
  return write(data);
}

export function clearResults(now = Date.now()) {
  const data = read();
  const mine = data.list.filter((r) => ownRecord(r));
  data.deleted = [...data.deleted, ...mine.map((r) => ({ id: r.eventId, time: now }))].slice(-DELETED_MAX);
  data.list = data.list.filter((r) => !ownRecord(r));
  pending = [];
  try { localStorage.removeItem('dryray_scoreboard_v1'); } catch (_) { /* privātais režīms */ } // flow/scoreboard.js
  return write(data);
}

// „Dzēst datus šajā ierīcē”: noņem šī konta sērijas bez dzēšanas atzīmēm (Drive kopiju neskar); citu kontu sērijas paliek.
export function purgeResults() {
  const data = read();
  const others = data.list.filter((r) => !ownRecord(r));
  pending = [];
  if (!others.length) { localStorage.removeItem(KEY); return; }
  write({ ...data, list: others });
}

// Dzēš tikai norādītās sērijas; dzēšanas atzīmes paliek, lai tās neatgriežas no citas ierīces.
export function deleteResults(ids, now = Date.now()) {
  const gone = new Set(ids);
  const data = read();
  const mine = data.list.filter((r) => gone.has(r.eventId) && ownRecord(r));
  const own = new Set(mine.map((r) => r.eventId));
  data.deleted = [...data.deleted, ...mine.map((r) => ({ id: r.eventId, time: now }))].slice(-DELETED_MAX);
  data.list = data.list.filter((r) => !own.has(r.eventId));
  // Nodarbību rezultātu vairs nav: arī rezultātu ekrāna vārdi un punkti nav vajadzīgi.
  if (mine.some((r) => r.group) && !data.list.some((r) => r.group)) {
    try { localStorage.removeItem('dryray_scoreboard_v1'); } catch (_) { /* privātais režīms */ } // flow/scoreboard.js
  }
  const left = pending.filter((r) => !own.has(r.eventId));
  const saved = write(data);
  if (!saved) pending = left;
  return saved;
}

// set: kopā sāktās sērijas; name un groupName tikai nodarbībā (paliek ierīcē).
// event, eventName: nodarbība, kurā sērija šauta (dalībnieka telefonā), lai vēsturi var dalīt pa nodarbībām.
// entry: { exercise, participant, group, distance, set, name, groupName, event, eventName, shots: [{ u, v, score, time, target? }] }
// target: mērķa numurs, ja logā bija vairāki mērķi vai vingrinājums to zina. byTarget atzīmē ierakstus, kas to saglabā;
// vecākiem ierakstiem dalījumu pa mērķiem neizdomā. scenarioId, scenarioRev, scenarioName: Studio scenārija momentuzņēmums.
// task: ieskaitīts dienas izaicinājums (`day:GGGG-MM-DD`) vai pamatkursa nodarbība (`course:id`).
// mix: jauktā vingrinājuma nosaukums un daļas (drills/mixView.js mixRecord); šāvienam tad ir part.
// Ja rezultātu glabāšana privātuma iestatījumos ir izslēgta, neko neraksta.
const keptShot = (s, paths) => ({ u: s.u, v: s.v, score: s.score, time: s.time, ...(s.target ? { target: s.target } : {}), ...(s.part ? { part: s.part } : {}), ...(paths && s.trace?.length ? { trace: s.trace } : {}) });

export function addResult({ exercise, participant, group = false, distance = null, set = '', name = '', groupName = '', event = '', eventName = '', self = '', scenarioId = '', scenarioRev = 0, scenarioName = '', task = '', mix = null, shots, paths = false }, now = Date.now()) {
  const data = read();
  const owner = historyOwner();
  const record = {
    ...(owner && !self ? { owner } : {}),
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
    ...(scenarioId ? { scenarioId, scenarioRev, ...(scenarioName ? { scenarioName } : {}) } : {}),
    ...(task ? { task } : {}),
    ...(mix ? { mix } : {}),
    byTarget: true,
    total: shots.reduce((s, x) => s + x.score, 0),
    // paths: dalībnieka telefons patur arī retinātās kustības līnijas, lai atskaņošana ir tāda kā vadītājam.
    shots: shots.map((s) => keptShot(s, paths))
  };
  globalThis.dispatchEvent?.(new Event('dryray:series')); // access/stats.js
  // Bez licences vēsturi neglabā: rezultātu rāda, bet nepatur. Dalībnieka nodarbībai licences nevajag.
  if (!loadPrivacy().keepResults || (!self && !historyKept())) return record;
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

// Labota sērija (B06): veco atzīmē kā dzēstu un pievieno jaunu ar tiem pašiem datiem un laiku, lai sinhronizācija
// nesajauc. Bez šāvieniem paliek tikai dzēšanas atzīme. Atdod jaunā ieraksta eventId vai null.
export function replaceResult(eventId, shots, now = Date.now()) {
  const data = read();
  const old = data.list.find((r) => r.eventId === eventId);
  if (!old) return null;
  data.deleted = [...data.deleted, { id: eventId, time: now }].slice(-DELETED_MAX);
  data.list = data.list.filter((r) => r.eventId !== eventId);
  pending = pending.filter((r) => r.eventId !== eventId);
  const paths = old.shots.some((s) => s.trace);
  const record = shots.length ? {
    ...old,
    eventId: newId(),
    total: shots.reduce((s, x) => s + x.score, 0),
    shots: shots.map((s) => keptShot(s, paths))
  } : null;
  if (record) data.list.push(record);
  if (!write(data) && record) pending.push(record);
  return record?.eventId || null;
}

// Tās pašas sērijas kustības līnijas pienāk pēc pēdējā šāviena: papildina jau saglabāto.
export function setPaths(eventId, shots) {
  const data = read();
  const record = data.list.find((r) => r.eventId === eventId);
  if (!record || record.shots.length !== shots.length) return;
  record.shots = record.shots.map((s, i) => (shots[i].trace?.length ? { ...s, trace: shots[i].trace } : s));
  write(data);
}
