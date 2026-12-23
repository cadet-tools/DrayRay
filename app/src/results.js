// Treniņu rezultāti kā dati, nevis ekrāna elementi: sagatavoti sinhronizācijai (posms 04).
// Glabā tikai šajā pārlūkā, bez dalībnieku vārdiem. Katram ierakstam eventId, deviceId un laiks.
const KEY = 'dryray_results_v1';
export const RESULTS_MAX = 200;

const newId = () => (crypto.randomUUID ? crypto.randomUUID()
  : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''));

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (data && typeof data.deviceId === 'string' && Array.isArray(data.list)) return data;
  } catch (_) { /* bojāts ieraksts: sāk no jauna */ }
  return { deviceId: newId(), list: [] };
}

export const listResults = () => read().list;

// entry: { exercise, participant, shots: [{ u, v, score, time }] }
export function addResult({ exercise, participant, shots }, now = Date.now()) {
  const data = read();
  const record = {
    eventId: newId(),
    deviceId: data.deviceId,
    time: now,
    exercise,
    participant,
    total: shots.reduce((s, x) => s + x.score, 0),
    shots: shots.map((s) => ({ u: s.u, v: s.v, score: s.score, time: s.time }))
  };
  data.list = [...data.list, record].slice(-RESULTS_MAX);
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) { /* rezultāts paliek tikai ekrānā */ }
  return record;
}

// Kopš šīs nedēļas pirmdienas.
export function weekSummary(now = new Date()) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)).getTime();
  const week = listResults().filter((r) => r.time >= monday);
  return { sessions: week.length, shots: week.reduce((s, r) => s + (r.shots?.length || 0), 0) };
}
