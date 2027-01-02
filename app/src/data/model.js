// DRYRAY lietotāja datu dokuments un apvienošanas noteikumi (posms 04). Tīras funkcijas bez pārlūka un tīkla.
// Šādu dokumentu app/src/sync/ raksta Google Drive (drive.appdata); apraksts: docs/DRYRAY_ARCHITECTURE.md, 9. sadaļa.
//
//   { format: 'dryray-data', version: 1,
//     profile:  { name, updatedAt } | null,
//     settings: { values, updatedAt } | null,   // tikai SYNCED_SETTINGS
//     results:  [ { eventId, deviceId, time, group, exercise, participant, total, shots } ],
//     deleted:  [ { id, time } ],               // dzēšanas atzīmes, lai dzēstais neatgriežas
//     course:   { nodarbība: { read, quiz, checks, series, done } },    // pamatkursa progress
//     groups:   [ { name, members, at } | { name, at, gone } ],          // vadītāja grupas
//     people:   [ { id, name, surname, values, time, at } | { id, at, gone } ] } // vadītāja dalībnieki
// at: kad ieraksts pēdējoreiz mainīts; gone: dzēsts. Uzvar jaunākais, tāpēc pievienotu no jauna var.
export const FORMAT = 'dryray-data';
export const VERSION = 1;
// Dzēšanas atzīmēm jāpietiek visai vēsturei, citādi dzēstais atgriežas no citas ierīces.
export const DELETED_MAX = 10000;
export const PROFILE_NAME_MAX = 40;
// Kameras, kalibrācija un valoda paliek ierīcē.
export const SYNCED_SETTINGS = ['exercise', 'shotCount'];

const list = (v) => (Array.isArray(v) ? v : []);
const time = (v) => (Number.isFinite(v) && v >= 0 ? v : 0);
const text = (v) => typeof v === 'string' && v !== '';

export const cleanProfileName = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, PROFILE_NAME_MAX) : '');
const cleanProfile = (p) => (p && typeof p.name === 'string' ? { name: cleanProfileName(p.name), updatedAt: time(p.updatedAt) } : null);
const cleanSettings = (s) => (s && s.values && typeof s.values === 'object' ? {
  values: Object.fromEntries(SYNCED_SETTINGS.filter((k) => s.values[k] !== undefined).map((k) => [k, s.values[k]])),
  updatedAt: time(s.updatedAt)
} : null);

// Vecie ieraksti bez atzīmes paliek ierīcē. Nodarbību rezultātus ar vārdiem sinhronizē tikai paša vadītāja Drive (L37).
export const syncable = (r) => r.group === false || r.group === true;

const count = (v) => (Number.isInteger(v) && v > 0 ? v : 0);
const checks = (v) => [...new Set(list(v).filter((n) => Number.isInteger(n) && n >= 0 && n < 20))].sort((a, b) => a - b);
const lesson = (x) => ({ read: x?.read === true, quiz: x?.quiz === true, checks: checks(x?.checks), series: count(x?.series), done: time(x?.done) });
const cleanCourse = (c) => Object.fromEntries(Object.keys(c && typeof c === 'object' ? c : {}).sort().map((id) => [id, lesson(c[id])]));
// Progress tikai krājas: kas kādā ierīcē izdarīts, paliek izdarīts.
export function mergeLessons(one, two) {
  const a = cleanCourse(one), b = cleanCourse(two);
  return cleanCourse(Object.fromEntries(Object.keys({ ...a, ...b }).map((id) => {
    const x = lesson(a[id]), y = lesson(b[id]);
    return [id, { read: x.read || y.read, quiz: x.quiz || y.quiz, checks: [...x.checks, ...y.checks], series: Math.max(x.series, y.series), done: x.done && y.done ? Math.min(x.done, y.done) : x.done || y.done }];
  })));
}

// Ieraksti ar atslēgu (grupa pēc nosaukuma, dalībnieks pēc ID): vienai atslēgai paliek jaunākais, vienādā laikā dzēšana.
const rank = (x) => `${String(x.at).padStart(16, '0')}${x.gone ? 1 : 0}${JSON.stringify(x)}`;
function keyed(key, ...lists) {
  const out = new Map();
  for (const x of lists.flatMap(list)) {
    if (!x || !text(x[key])) continue;
    const entry = x.gone ? { [key]: x[key], at: time(x.at), gone: true } : { ...x, at: time(x.at) };
    if (!out.has(entry[key]) || rank(entry) > rank(out.get(entry[key]))) out.set(entry[key], entry);
  }
  return [...out.values()].sort((a, b) => a[key].localeCompare(b[key]));
}

export function cleanDocument(raw) {
  const d = raw && raw.format === FORMAT && raw.version === VERSION ? raw : {};
  return {
    format: FORMAT,
    version: VERSION,
    profile: cleanProfile(d.profile),
    settings: cleanSettings(d.settings),
    results: list(d.results).filter((r) => r && text(r.eventId) && Array.isArray(r.shots)),
    deleted: list(d.deleted).filter((x) => x && text(x.id)).map((x) => ({ id: x.id, time: time(x.time) })),
    course: cleanCourse(d.course),
    groups: keyed('name', d.groups),
    people: keyed('id', d.people)
  };
}

const newer = (a, b) => (!a ? b : !b ? a : b.updatedAt > a.updatedAt ? b : a);

// Sērijas ir nemainīgas: apvieno pēc eventId. Dzēšanas atzīme ir stiprāka par ierakstu.
export function merge(one, two) {
  const a = cleanDocument(one), b = cleanDocument(two);
  const gone = new Map();
  for (const x of [...a.deleted, ...b.deleted]) gone.set(x.id, Math.max(x.time, gone.get(x.id) || 0));
  const results = new Map();
  // Vienas sērijas divas kopijas atšķiras tikai ar vēlāk pievienotām kustības līnijām: patur pilnāko.
  const fuller = (x, y) => { const p = JSON.stringify(x), q = JSON.stringify(y); return p.length > q.length || (p.length === q.length && p > q) ? x : y; };
  for (const r of [...a.results, ...b.results]) if (!gone.has(r.eventId)) results.set(r.eventId, results.has(r.eventId) ? fuller(results.get(r.eventId), r) : r);
  return {
    format: FORMAT,
    version: VERSION,
    profile: newer(a.profile, b.profile),
    settings: newer(a.settings, b.settings),
    results: [...results.values()].sort((x, y) => x.time - y.time || x.eventId.localeCompare(y.eventId)),
    deleted: [...gone].map(([id, at]) => ({ id, time: at })).sort((x, y) => x.time - y.time || x.id.localeCompare(y.id)).slice(-DELETED_MAX),
    course: mergeLessons(a.course, b.course),
    groups: keyed('name', a.groups, b.groups),
    people: keyed('id', a.people, b.people)
  };
}
