// Vairāki konti vienā pārlūkā (B-21, standarts S04 un S14). Programmas atslēgās vienmēr ir tikai viena konta dati;
// kontam nomainoties, iepriekšējā dati tiek nolikti malā ar atslēgu `…@konts` un paša dati atlikti vietā. Neko nedzēš.
// Konta Google numuru šeit neglabā: atslēgās ir tikai tā īsais SHA-256.
const OWNER = 'dryray_owner_v1'; // kuram kontam pieder tas, kas šobrīd ir programmas atslēgās; '' = vēl nevienam
const PERSONAL = ['results', 'people', 'groups', 'profile', 'privacy', 'course', 'lesson', 'queue', 'phones', 'numbers', 'scoreboard',
  'scenarios', 'scenario_draft', 'profiles', 'tasks', 'plan_run', 'library', 'sync', 'voice_clips'].map((n) => `dryray_${n}_v1`).concat('dryray_voice_v2');
const KEYS = PERSONAL.flatMap((k) => [k, `${k}_bojats`]);
const SETTINGS = 'dryray_settings_v1'; // kamera un izvēles paliek ierīcei; vārdi un grupa pieder kontam
const NAMES = `dryray_names_v1`;

export const ownerKey = (key) => key === OWNER || key.includes('@');

const get = (k) => localStorage.getItem(k);
const put = (k, v) => (v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v));
const json = (k) => { try { return JSON.parse(get(k)) || {}; } catch (_) { return {}; } };
// Pārvieto: vispirms ieraksta jaunajā vietā, tikai tad noņem veco, lai pilna krātuve neko nepazaudē.
const move = (from, to) => { const v = get(from); if (v === null) return; put(to, v); put(from, null); };

function parkNames(id) {
  const s = json(SETTINGS);
  const names = { names: s.setup?.names, groupName: s.setup?.groupName, drills: s.drills?.names };
  if (names.names || names.groupName || names.drills) put(`${NAMES}@${id}`, JSON.stringify(names));
  if (s.setup) { delete s.setup.names; delete s.setup.groupName; }
  if (s.drills) delete s.drills.names;
  if (s.setup || s.drills) put(SETTINGS, JSON.stringify(s));
}
function restoreNames(id) {
  const names = json(`${NAMES}@${id}`);
  const s = json(SETTINGS);
  if (names.names || names.groupName) s.setup = { ...s.setup, names: names.names, groupName: names.groupName };
  if (names.drills) s.drills = { ...s.drills, names: names.drills };
  if (get(`${NAMES}@${id}`) !== null) { put(SETTINGS, JSON.stringify(s)); put(`${NAMES}@${id}`, null); }
}

const digest = async (text) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))).slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
let turn = Promise.resolve();

// sub: pieteiktā konta identifikators vai '' (neviens nav pieteicies). Atgriež true, ja redzamie dati mainījās.
// Maiņas notiek pa vienai, prasītajā secībā.
export function useOwner(sub) {
  turn = turn.then(async () => swap(sub ? await digest(sub) : '')).catch((error) => { console.error(error); return false; });
  return turn;
}
function swap(next) {
  let changed = false;
  try {
    const current = get(OWNER) || '';
    if (current === next) return false;
    if (current) {
      for (const k of KEYS) { if (get(k) !== null) changed = true; move(k, `${k}@${current}`); }
      parkNames(current);
      put(OWNER, '');
    }
    if (next) {
      // Nevienam nepiederošie dati (no laika pirms kontiem) paliek pirmajam, kas pieslēdzas.
      for (const k of KEYS) {
        if (get(`${k}@${next}`) === null) continue;
        move(k, `${k}@_`);
        move(`${k}@${next}`, k);
        changed = true;
      }
      restoreNames(next);
      put(OWNER, next);
    }
  } catch (error) {
    console.error(error);
    return false;
  }
  if (changed) globalThis.dispatchEvent?.(new Event('dryray:owner'));
  return changed;
}

// Kamēr šajā cilnē ir pieslēgts konts, citas cilnes tā datus malā neliek.
const HELD = 'dryray-signed-in';
let release = null;
export function holdSignedIn(on) {
  if (!navigator.locks) return;
  if (on && !release) navigator.locks.request(HELD, { mode: 'shared' }, () => new Promise((done) => { release = done; }));
  else if (!on && release) { release(); release = null; }
}
export const signedInElsewhere = async () => !!navigator.locks && (await navigator.locks.query()).held.some((l) => l.name === HELD);
