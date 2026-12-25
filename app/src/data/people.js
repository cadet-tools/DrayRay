// Ar QR pieteikušies dalībnieki (posms 03.e, lēmumi L3 un L4). Glabā tikai vadītāja pārlūkā.
// Neko nedzēš pati: beidzoties vadītāja noteiktajam termiņam, ierakstu tikai atzīmē.
import { cleanName } from '../storage.js';

const KEY = 'dryray_people_v1';
export const FIELDS_MAX = 4;
export const LABEL_MAX = 30;
export const VALUE_MAX = 60;
export const KEEP_DAYS = [0, 30, 180, 365]; // 0: līdz izdzēš

const clip = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const letters = (v) => /\p{L}/u.test(v);

export const cleanFields = (list) => [...new Set((Array.isArray(list) ? list : []).map((v) => clip(v, LABEL_MAX)).filter(Boolean))].slice(0, FIELDS_MAX);

// Anketa no telefona vai labojums. null, ja trūkst vārda vai uzvārda.
export function cleanPerson(raw, fields) {
  if (!raw || typeof raw !== 'object') return null;
  const name = clip(cleanName(raw.name), VALUE_MAX), surname = clip(cleanName(raw.surname), VALUE_MAX);
  const id = typeof raw.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(raw.id) ? raw.id : null;
  if (!id || !letters(name) || !letters(surname)) return null;
  const given = raw.values && typeof raw.values === 'object' ? raw.values : {};
  const values = Object.fromEntries(fields.map((f) => [f, clip(Object.hasOwn(given, f) ? given[f] : '', VALUE_MAX)]));
  return { id, name, surname, values, time: Number.isFinite(raw.time) ? raw.time : 0 };
}

export function loadPeople() {
  let data = {};
  try { data = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) { /* bojāts: tukšs */ }
  const list = (Array.isArray(data.list) ? data.list : []).map((p) => cleanPerson(p, Object.keys(p?.values || {}))).filter(Boolean);
  return { fields: cleanFields(data.fields), keepDays: KEEP_DAYS.includes(data.keepDays) ? data.keepDays : 0, list };
}

export function savePeople(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (_) { return false; }
}

// Tas pats telefons, sūtot vēlreiz, savu ierakstu aizstāj.
export function upsertPerson(person) {
  const data = loadPeople();
  const i = data.list.findIndex((p) => p.id === person.id);
  if (i < 0) data.list.push(person); else data.list[i] = { ...person, time: data.list[i].time };
  return savePeople(data);
}

export const expired = (person, keepDays, now = Date.now()) => keepDays > 0 && now - person.time > keepDays * 86400000;
