// Ar QR pieteikušies dalībnieki (posms 03.e, lēmumi L3 un L4). Glabā vadītāja pārlūkā; ar ieslēgtu sinhronizāciju
// arī viņa paša Google Drive (sync/, lēmums L37).
// Neko nedzēš pati: beidzoties vadītāja noteiktajam termiņam, ierakstu tikai atzīmē.
import { cleanName } from '../storage.js';
import { t } from '../i18n.js';

const KEY = 'dryray_people_v1';
export const FIELDS_MAX = 4;
export const LABEL_MAX = 30;
export const VALUE_MAX = 60;
export const KEEP_DAYS = [0, 30, 180, 365]; // 0: līdz izdzēš

const clip = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const letters = (v) => /\p{L}/u.test(v);

export const cleanFields = (list) => [...new Set((Array.isArray(list) ? list : []).map((v) => clip(v, LABEL_MAX)).filter(Boolean))].slice(0, FIELDS_MAX);

// Lauki, kas jārāda un jāeksportē: pašreizējie un tie, kuros dalībniekam jau ir dati (lauks noņemts vai cits profils).
export const fieldsOf = (fields, people) => [...new Set([...fields, ...people.flatMap((p) => Object.keys(p.values).filter((k) => p.values[k]))])];

// Anketas lauka jauns nosaukums: dalībnieku ierakstītais paliek.
export function renameField(list, from, to) {
  for (const p of list) {
    if (!p.values[from]) continue;
    if (!p.values[to]) p.values[to] = p.values[from];
    delete p.values[from];
  }
}

// Anketa no telefona vai labojums. null, ja trūkst vārda vai uzvārda.
export function cleanPerson(raw, fields) {
  if (!raw || typeof raw !== 'object') return null;
  const name = clip(cleanName(raw.name), VALUE_MAX), surname = clip(cleanName(raw.surname), VALUE_MAX);
  const id = typeof raw.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(raw.id) ? raw.id : null;
  if (!id || !letters(name) || !letters(surname)) return null;
  const given = raw.values && typeof raw.values === 'object' ? raw.values : {};
  const values = Object.fromEntries(fields.map((f) => [f, clip(Object.hasOwn(given, f) ? given[f] : '', VALUE_MAX)]));
  return { id, name, surname, values, time: Number.isFinite(raw.time) ? raw.time : 0, ...flags(raw) };
}

// Vadītāja nodarbības iespējas; izslēgtas dalībnieka telefonā neveido ekrānu.
export const OPTIONS = { register: true, presence: false, approval: true, confirm: false, liveView: true, afterSeries: true, results: true, fullscreen: true, awake: true, training: true };
export const cleanOptions = (raw) => Object.fromEntries(Object.entries(OPTIONS).map(([k, v]) => [k, typeof raw?.[k] === 'boolean' ? raw[k] : v]));
export const PROFILE_MAX = 40;
const OPTIONS_V = 2;
const cleanDays = (d) => (KEEP_DAYS.includes(d) ? d : 0);
const cleanProfiles = (list) => (Array.isArray(list) ? list : []).map((p) => ({ name: clip(p?.name, PROFILE_MAX), options: cleanOptions(p?.options), fields: cleanFields(p?.fields), keepDays: cleanDays(p?.keepDays) })).filter((p) => p.name);

// Šajā nodarbībā noraidītie un izslēgtie: viņu telefoni paši no jauna nepiesakās.
const cleanRemoved = (list) => (Array.isArray(list) ? list : []).filter((r) => typeof r?.id === 'string' && ['rejected', 'excluded'].includes(r.step));
// Sēriju un piegājienu skaits: 1–10.
// Nodarbības atzīmes: klāt, pieņemts, izlasījis drošību, pievienots ar roku (bez telefona), no iepriekšējās nodarbības.
const flags = (x) => Object.fromEntries(['present', 'approved', 'safe', 'manual', 'past', 'left', 'again'].filter((k) => x[k]).map((k) => [k, true]));
export const count = (v) => (Number.isInteger(v) && v >= 1 && v <= 10 ? v : 1);

export function loadPeople() {
  let data = {};
  try { data = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) { /* bojāts: tukšs */ }
  const list = (Array.isArray(data.list) ? data.list : []).map((p) => cleanPerson(p, Object.keys(p?.values || {}))).filter(Boolean);
  // Kamēr vadītājs laukus nav mainījis, anketā ir klase vai kurss.
  const fields = data.fieldsSet || data.fields?.length ? cleanFields(data.fields) : [t('reg.defaultField')];
  // 0.34: atļauja katrai pozīcijai vairs nav ieslēgta pēc noklusējuma; vecais saglabātais iestatījums to nepatur.
  const options = cleanOptions(data.optionsV === OPTIONS_V ? data.options : { ...data.options, confirm: OPTIONS.confirm });
  return { optionsV: OPTIONS_V, fields, series: count(data.series), passes: count(data.passes), stay: !!data.stay, fieldsSet: !!data.fieldsSet, group: clip(data.group, LABEL_MAX), keepDays: cleanDays(data.keepDays), options, profiles: cleanProfiles(data.profiles), removed: cleanRemoved(data.removed), list };
}

export const fullName = (p) => cleanName(`${p.name} ${p.surname}`);

export function savePeople(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) { return false; }
  globalThis.dispatchEvent?.(new Event('dryray:data')); // sync/sync.js
  return true;
}

// Tas pats telefons, sūtot vēlreiz, savu ierakstu aizstāj.
export function upsertPerson(person) {
  const data = loadPeople();
  const i = data.list.findIndex((p) => p.id === person.id);
  const old = data.list[i];
  if (i < 0) data.list.push(person); else { const { past, left, again, ...kept } = flags(old); data.list[i] = { ...person, time: old.time, ...kept }; }
  return savePeople(data);
}

export const expired = (person, keepDays, now = Date.now()) => keepDays > 0 && now - person.time > keepDays * 86400000;
