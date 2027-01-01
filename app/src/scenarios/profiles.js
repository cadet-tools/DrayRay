// Iestatījumu profili: nosaukts treniņa iestatījumu komplekts (telpai, kamerai vai lāzeram), ko Studio ieliek ar vienu pogu.
// Profilā nav ierīču identifikatoru, kalibrācijas, mērķa vietas, izslēgto laukumu un dalībnieku vārdu: tie pieder konkrētai telpai.
import { cleanSaved } from '../storage.js';
import { collection } from './collection.js';

export const PROFILE_FORMAT = 'dryray-profile';
export const PROFILE_MAX = 50;
export const PROFILE_NAME = 60;
// Kas profilā ir: kopīgie slēdži, kameras veids, mērķa noteikšana un abu kameru veidu uztveršanas slīdņi.
export const UI_KEYS = ['around', 'masks', 'turning', 'controlHits', 'guides'];

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const date = (v, other) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : other);
const newId = () => `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Vērtību robežas ir tās pašas, kas saglabātajiem iestatījumiem (storage.js).
function cleanValues(raw) {
  const v = obj(raw);
  const { ui, setup, panel } = cleanSaved({ ui: v.ui, setup: { cameraProfile: v.cameraProfile, detectionMode: v.detectionMode }, panel: v.panel });
  return {
    ui: Object.fromEntries(UI_KEYS.filter((k) => ui[k] !== undefined).map((k) => [k, ui[k]])),
    cameraProfile: setup.cameraProfile || 'webcam', detectionMode: setup.detectionMode || 'auto', panel
  };
}

export function cleanProfile(raw) {
  const p = obj(raw), now = new Date().toISOString();
  return {
    id: typeof p.id === 'string' && /^p-[a-z0-9-]{3,60}$/.test(p.id) ? p.id : newId(),
    rev: Number.isInteger(p.rev) && p.rev >= 1 && p.rev <= 1e6 ? p.rev : 1,
    created: date(p.created, now),
    updated: date(p.updated, now),
    name: typeof p.name === 'string' ? p.name.replace(/\s+/g, ' ').trim().slice(0, PROFILE_NAME) : '',
    values: cleanValues(p.values)
  };
}

const content = (p) => JSON.stringify([p.name, p.values]);
export const profiles = collection({ key: 'dryray_profiles_v1', format: PROFILE_FORMAT, version: 1, field: 'profiles', clean: cleanProfile, same: (a, b) => content(a) === content(b), max: PROFILE_MAX });

// No pašreizējiem iestatījumiem. Trūkstošās vērtības ir programmas noklusējums, tāpēc tās ieraksta skaidri.
const DEFAULTS = { around: false, masks: true, turning: false, controlHits: 2, guides: true };
export const valuesFrom = (saved) => cleanValues({ ui: { ...DEFAULTS, ...saved.ui }, cameraProfile: saved.setup?.cameraProfile, detectionMode: saved.setup?.detectionMode, panel: saved.panel });
export const sameValues = (a, b) => JSON.stringify(a) === JSON.stringify(b);
