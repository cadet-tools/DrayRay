// Studio scenāriji: atkārtoti izmantojama nodarbības vai treniņa konfigurācija.
// Scenārijs tikai atsaucas uz esošajiem vingrinājumiem un drukas lapām; neko pats neizpilda.
// Glabā šajā pārlūkā; neko nekur nesūta. Imports esošos scenārijus nekad nepārraksta.
import { APP_VERSION } from '../version.js';
import { POSITIONS } from '../control/scope.js';
import { MAX_POSITIONS } from '../config.js';
import { DISTANCES, EXERCISES, exercise } from '../exercises.js';
import { drill } from '../drills/catalog.js';
import { LANE_TARGETS, MIX_ID, PARTS, cleanMix, isCourse, windowsOf } from '../drills/mix.js';
import { COURSE } from '../drills/trase.js';
import { PER_TARGET, PRINTABLE } from '../targets/order.js';
import { collection } from './collection.js';

export const FORMAT = 'dryray-scenario';
export const FORMAT_VERSION = 1;
export { MAX_POSITIONS };

export const CATEGORIES = ['training', 'lesson', 'competition', 'check', 'other'];
export const MODES = ['both', 'solo', 'leader'];
export const REPORTS = ['summary', 'shots'];
export const DETECTION = ['auto', 'manual'];
export const LIMITS = { count: 200, name: 60, text: 600, short: 80, file: 1_000_000 };

const KEY = 'dryray_scenarios_v1';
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
// Trase: trīs stacijas kā sākums. Laika limita nav: to ieliek redaktorā, jo tajā ietilpst arī pāreja.
export const blankCourse = () => clean({ exercise: MIX_ID, mix: { order: COURSE, parts: [{ exercise: 'custom', shots: 3, seconds: null }, { exercise: 'hostage', seconds: null }, { exercise: 'shape-order', seconds: null }] } });
export const isMix = (s) => s.exercise === MIX_ID;
export const isTrase = (s) => isMix(s) && isCourse(s.mix);

// Jauktajam lapas izriet no daļām un pozīciju skaita; secība ir tā pati, kurā mērķus numurē (drills/mix.js laneTargets).
// Der abos režīmos: līdz 0.82.0 tam bija tikai individuālais, tāpēc ierakstīto režīmu neņem vērā.
function mixed(s, raw) {
  const mix = cleanMix(raw), targets = [];
  for (const [id] of windowsOf(mix).sheets) {
    const last = targets[targets.length - 1];
    if (last?.id === id) last.n += s.positions; else targets.push({ id, n: s.positions });
  }
  return { ...s, mix, modes: 'both', targets };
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
  if (isMix(s)) return s.mix.parts.length < PARTS.min ? ['parts'] : mode === 'leader' && sheetsNeeded(s) > LANE_TARGETS ? ['mix'] : [];
  if (s.modes !== 'both' && s.modes !== mode) out.push('declared');
  if (!EXERCISES.some((e) => e.id === s.exercise && !e.wip)) out.push('unknown');
  // Nodarbībā duelē tie, kas ir pozīcijās (drills/run.js minPlayers).
  else if (mode === 'leader' && drill(s.exercise)?.duel && s.positions < 2) out.push('duel');
  if (mode === 'leader' && s.positions > POSITIONS) out.push('positions');
  return out;
}

// Cik mērķu lapu vajag vienlaikus: katrā pozīcijā tik, cik prasa vingrinājums. Individuālā duelī katram sava.
export function sheetsNeeded(s) {
  if (isMix(s)) return windowsOf(s.mix).sheets.length * s.positions;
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

const read = (key) => { try { return localStorage.getItem(key); } catch (_) { return null; } };

// Bibliotēka ar dzēšanas atzīmēm; snapshot() un absorb() ir sinhronizācijai starp ierīcēm (collection.js).
export const library = collection({ key: KEY, format: FORMAT, version: FORMAT_VERSION, field: 'scenarios', clean, same, max: LIMITS.count });
export const { list, get, put, remove } = library;

export function copyOf(scenario, name) {
  const now = new Date().toISOString();
  return clean({ ...scenario, id: newId(), rev: 1, created: now, updated: now, origin: 'own', name });
}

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
  const stored = library.load(), all = stored.items;
  const result = { added: 0, renamed: 0, skipped: 0 };
  for (const raw of data.scenarios) {
    if (!line(obj(raw).name, LIMITS.name)) { result.skipped++; continue; }
    const next = clean({ ...raw, origin: 'imported' });
    const old = all.find((s) => s.id === next.id);
    if (all.some((s) => same(s, next))) { result.skipped++; continue; }
    if (old) Object.assign(next, { id: newId(), name: line(renamedName(next.name), LIMITS.name) }), result.renamed++;
    // Agrāk izdzēstu atgriež ar jaunu id, citādi sinhronizācija to izdzēstu vēlreiz.
    else if (stored.deleted.some((x) => x.id === next.id)) next.id = newId();
    if (all.length >= LIMITS.count) return { error: 'full' };
    all.push(next);
    result.added++;
  }
  return library.write(stored) ? result : { error: 'storage' };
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
