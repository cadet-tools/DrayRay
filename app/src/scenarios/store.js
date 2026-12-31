// Studio scenāriji: atkārtoti izmantojama nodarbības vai treniņa konfigurācija.
// Scenārijs tikai atsaucas uz esošajiem vingrinājumiem un drukas lapām; neko pats neizpilda.
// Glabā šajā pārlūkā; neko nekur nesūta. Imports esošos scenārijus nekad nepārraksta.
import { APP_VERSION } from '../version.js';
import { POSITIONS } from '../control/scope.js';
import { MAX_POSITIONS } from '../config.js';
import { DISTANCES, EXERCISES, exercise } from '../exercises.js';
import { drill } from '../drills/catalog.js';
import { MIX_ID, PARTS, cleanMix, windowsOf } from '../drills/mix.js';
import { PER_TARGET, PRINTABLE } from '../targets/order.js';

export const FORMAT = 'dryray-scenario';
export const FORMAT_VERSION = 1;
export { MAX_POSITIONS };

export const CATEGORIES = ['training', 'lesson', 'competition', 'check', 'other'];
export const MODES = ['both', 'solo', 'leader'];
export const REPORTS = ['summary', 'shots'];
export const DETECTION = ['auto', 'manual'];
export const LIMITS = { count: 200, name: 60, text: 600, short: 80, file: 1_000_000 };

const KEY = 'dryray_scenarios_v1';
const BROKEN_KEY = 'dryray_scenarios_v1_bojats';
const DRAFT_KEY = 'dryray_scenario_draft_v1';

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const line = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v, lo, hi, other) => (Number.isInteger(v) && v >= lo && v <= hi ? v : other);
const one = (v, list, other = list[0]) => (list.includes(v) ? v : other);
const date = (v, other) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : other);
export const newId = () => `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const blank = () => clean({ exercise: 'p10', targets: [{ id: 'rings', n: 1 }] });
// Jauktais vingrinājums: gredzeni un figūras kā sākums, ko maina redaktorā.
export const blankMix = () => clean({ exercise: MIX_ID, mix: { parts: [{ exercise: 'custom', shots: 5 }, { exercise: 'find' }] } });
export const isMix = (s) => s.exercise === MIX_ID;

// Jauktajam lapas izriet no daļām, un pagaidām to šauj viens cilvēks individuālajā vidē.
function mixed(s, raw) {
  const mix = cleanMix(raw), counts = new Map();
  windowsOf(mix).sheets.forEach(([id]) => counts.set(id, (counts.get(id) || 0) + 1));
  return { ...s, mix, modes: 'solo', positions: 1, targets: [...counts].map(([id, n]) => ({ id, n })) };
}

// Bojātus laukus aizstāj ar noklusējumu. Nezināmu vingrinājumu patur (citas versijas fails), to parāda savietojamība.
export function clean(raw) {
  const s = obj(raw), now = new Date().toISOString();
  const out = {
    id: typeof s.id === 'string' && /^s-[a-z0-9-]{3,60}$/.test(s.id) ? s.id : newId(),
    rev: int(s.rev, 1, 1e6, 1),
    created: date(s.created, now),
    updated: date(s.updated, now),
    origin: one(s.origin, ['own', 'imported']),
    name: line(s.name, LIMITS.name),
    description: text(s.description, LIMITS.text),
    category: one(s.category, CATEGORIES),
    modes: one(s.modes, MODES),
    exercise: typeof s.exercise === 'string' && /^[a-z0-9-]{1,40}$/.test(s.exercise) ? s.exercise : 'p10',
    shots: int(s.shots, 1, 100, 10),
    distance: one(s.distance, DISTANCES, 10),
    detection: one(s.detection, DETECTION),
    positions: int(s.positions, 1, MAX_POSITIONS, 1),
    targets: (Array.isArray(s.targets) ? s.targets : []).slice(0, PRINTABLE.length)
      .filter((r) => r && PRINTABLE.some((p) => p.id === r.id))
      .map((r) => ({ id: r.id, n: int(r.n, 1, PER_TARGET, 1) })),
    controlSheets: [...new Set(Array.isArray(s.controlSheets) ? s.controlSheets : [])].filter((k) => int(k, 0, MAX_POSITIONS, null) !== null).sort(),
    place: line(s.place, LIMITS.short),
    minutes: int(s.minutes, 1, 600, null),
    report: one(s.report, REPORTS),
    notes: text(s.notes, LIMITS.text)
  };
  return isMix(out) ? mixed(out, s.mix) : out;
}

// Kāpēc scenāriju nevar lietot režīmā ('solo' | 'leader'). Tukšs saraksts: var.
export function obstacles(s, mode) {
  const out = [];
  if (isMix(s)) return mode === 'leader' ? ['mix'] : s.mix.parts.length < PARTS.min ? ['parts'] : [];
  if (s.modes !== 'both' && s.modes !== mode) out.push('declared');
  if (!EXERCISES.some((e) => e.id === s.exercise && !e.wip)) out.push('unknown');
  // Nodarbībā duelē tie, kas ir pozīcijās (drills/run.js minPlayers).
  else if (mode === 'leader' && drill(s.exercise)?.duel && s.positions < 2) out.push('duel');
  if (mode === 'leader' && s.positions > POSITIONS) out.push('positions');
  return out;
}

// Cik mērķu lapu vajag vienlaikus: katrā pozīcijā tik, cik prasa vingrinājums. Individuālā duelī katram sava.
export function sheetsNeeded(s) {
  if (isMix(s)) return windowsOf(s.mix).sheets.length;
  const d = drill(s.exercise);
  return Math.max(s.modes === 'solo' ? 1 : s.positions, d?.duel ? 2 : 1) * (d?.targets.count || 1);
}

// Trūkstošā informācija: neliedz saglabāt (izņemot nosaukumu).
export function gaps(s) {
  const sheets = s.targets.reduce((sum, r) => sum + r.n, 0);
  return [!s.name && 'name', !s.targets.length && 'targets', sheets > 0 && sheets < sheetsNeeded(s) && 'few', !s.description && 'description'].filter(Boolean);
}

// Tas, kas nosaka scenārija saturu; datumi un versija nē.
const content = ({ id, rev, created, updated, origin, ...rest }) => JSON.stringify(rest);
export const same = (a, b) => content(a) === content(b);

function read(key) {
  try { return localStorage.getItem(key); } catch (_) { return null; }
}

export function list() {
  const raw = read(KEY);
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (data.format !== FORMAT || !Array.isArray(data.scenarios)) throw new Error('foreign');
    return data.scenarios.map(clean);
  } catch (_) {
    try { localStorage.setItem(BROKEN_KEY, raw); } catch (__) { /* krātuve pilna */ }
    return [];
  }
}

function write(scenarios) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ format: FORMAT, version: FORMAT_VERSION, scenarios }));
    return true;
  } catch (_) {
    return false;
  }
}

export const get = (id) => list().find((s) => s.id === id) || null;

// Saglabā jaunu vai esošu; saturam mainoties, pieaug rev. Atgriež saglabāto vai null.
export function put(scenario) {
  const all = list();
  const i = all.findIndex((s) => s.id === scenario.id);
  const next = clean(scenario);
  if (i < 0 && all.length >= LIMITS.count) return null;
  if (i >= 0) {
    if (same(all[i], next)) return all[i];
    Object.assign(next, { rev: all[i].rev + 1, created: all[i].created, updated: new Date().toISOString() });
    all[i] = next;
  } else {
    all.push(next);
  }
  return write(all) ? next : null;
}

export function copyOf(scenario, name) {
  const now = new Date().toISOString();
  return clean({ ...scenario, id: newId(), rev: 1, created: now, updated: now, origin: 'own', name });
}

export const remove = (id) => write(list().filter((s) => s.id !== id));

// Nesaglabātais melnraksts pārdzīvo lapas pārlādi: { scenario, isNew }.
export function draft() {
  try {
    const d = JSON.parse(read(DRAFT_KEY));
    return d && d.scenario ? { scenario: clean(d.scenario), isNew: !!d.isNew } : null;
  } catch (_) {
    return null;
  }
}
export function setDraft(d) {
  try {
    if (d) localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    else localStorage.removeItem(DRAFT_KEY);
  } catch (_) { /* privātais režīms: melnraksts paliek tikai atvērtajā lapā */ }
}

export const exportText = (scenarios) => JSON.stringify({ format: FORMAT, version: FORMAT_VERSION, app: APP_VERSION, scenarios }, null, 2);

// Atgriež { added, renamed, skipped } vai { error: 'foreign' | 'newer' | 'large' | 'full' | 'storage' }.
export function importText(source, renamedName = (n) => n) {
  if (source.length > LIMITS.file) return { error: 'large' };
  let data;
  try { data = JSON.parse(source); } catch (_) { return { error: 'foreign' }; }
  if (data?.format !== FORMAT || !Array.isArray(data.scenarios) || !data.scenarios.length) return { error: 'foreign' };
  if (!(data.version <= FORMAT_VERSION)) return { error: 'newer' };
  const all = list();
  const result = { added: 0, renamed: 0, skipped: 0 };
  for (const raw of data.scenarios) {
    if (!line(obj(raw).name, LIMITS.name)) { result.skipped++; continue; }
    const next = clean({ ...raw, origin: 'imported' });
    const old = all.find((s) => s.id === next.id);
    if (all.some((s) => same(s, next))) { result.skipped++; continue; }
    if (old) Object.assign(next, { id: newId(), name: line(renamedName(next.name), LIMITS.name) }), result.renamed++;
    if (all.length >= LIMITS.count) return { error: 'full' };
    all.push(next);
    result.added++;
  }
  return write(all) ? result : { error: 'storage' };
}

// Gatavās konfigurācijas: viena no katra programmas vingrinājuma. Tās nevar pārrakstīt, tikai kopēt.
export function ready(name, about) {
  return EXERCISES.filter((e) => !e.wip && e.id !== 'custom').map((e) => {
    const d = drill(e.id);
    const sheet = d?.sheet && PRINTABLE.some((p) => p.id === d.sheet) ? d.sheet : 'rings';
    return {
      ...clean({
        name: name(e), description: about(e), exercise: e.id, shots: Number.isFinite(e.shots) ? e.shots : 10,
        category: d?.duel ? 'competition' : 'training', modes: 'both', positions: d?.duel ? 2 : 1,
        targets: [{ id: sheet, n: (d?.targets.count || 1) * (d?.duel ? 2 : 1) }]
      }),
      id: `sys-${e.id}`, origin: 'ready'
    };
  });
}

// No pašreizējiem treniņa (solo) vai nodarbības (leader) iestatījumiem; neko tajos nemaina.
export function fromSettings(saved, mode) {
  const s = mode === 'solo' ? saved.solo : saved.setup;
  const e = exercise(s.exercise || 'p10');
  const made = {
    modes: mode, exercise: e.id, shots: s.shotCount, distance: s.distance,
    detection: mode === 'solo' ? s.mode : s.detectionMode,
    positions: mode === 'leader' ? s.shooterCount : 1,
    targets: []
  };
  return clean({ ...made, targets: [{ id: drill(e.id)?.sheet || 'rings', n: Math.min(PER_TARGET, sheetsNeeded(clean(made))) }] });
}
