// Jauktais vingrinājums: Studio saliktas 2–4 daļas, katra ar savu vingrinājumu un lapu. Tikai aprēķins, bez ekrāna un kameras.
// Katru daļu vērtē tās pašas noteikums (rules/), skaitot tikai tās lapas šāvienus; daļu punktus saskaita kopā.
//   order 'together': visas lapas reizē, laiks visām no signāla.
//   order 'turns': daļas pēc kārtas; nākamā sākas, kad iepriekšējā pabeigta vai beidzies tās laiks. Vienādai lapai viens mērķis.
//   order 'course': trase (trase.js): tas pats pēc kārtas, bet katra daļa ir stacija ar savu mērķi, mēra pārejas un kļūdām ir sods.
import { TARGET_CONFIG } from '../config.js';
import { EXERCISES } from '../exercises.js';
import { sheetById } from '../targets/catalog.js';
import { sheetsFor } from '../targets/fits.js';
import { zoneMax } from '../targets/zoneHit.js';
import { drill } from './catalog.js';
import { finished, plan, result } from './rules.js';
import { RULES } from './rules/index.js';
import { COURSE, PENALTY, STATIONS, courseTotals, stationRow } from './trase.js';

export const MIX_ID = 'mix';
export const PARTS = { min: 2, max: 4 };
export const ORDERS = ['together', 'turns', COURSE];
export const isCourse = (mix) => mix?.order === COURSE;
export const maxParts = (order) => (order === COURSE ? STATIONS : PARTS.max);
export const POINTS = [1, 2, 5, 10, 20];
export const LIMIT = 600; // daļas laika limits, sekundes

// Uzdevumi, kuros skaita izpildītās vietas, ne gredzenus: par katru pareizo dod daļā izvēlētos punktus.
const TASKS = ['seciba', 'atmina', 'figuras'];
// Vingrinājumi, kuros šāvienu skaitu drīkst mainīt (citos to nosaka uzdevums).
const COUNTED = ['punkti', 'grupesana', 'jaukts', 'kilnieks', 'atrums'];

// Parastās precizitātes sērijas nav drills/catalog.js; te tās ir vingrinājums ar punktu noteikumu.
const plain = (e) => ({ id: e.id, shots: e.shots || 10, start: 'signals', timeLimit: null, shotTime: null, targets: { count: 1, kind: 'aplis' }, rule: 'punkti', sequence: null, pass: null });
const source = (id) => drill(id) || (EXERCISES.some((e) => e.id === id && e.scored && !e.drill) ? plain(EXERCISES.find((e) => e.id === id)) : null);

// Dueļi, kārtas un vingrinājumi ar vairākiem saviem mērķiem par daļu neder.
export const canMix = (id) => { const d = source(id); return !!d && !d.duel && !d.rounds && !d.knockout && d.targets.count === 1; };
// Precizitātes sērijas atšķiras tikai ar šāvienu skaitu, tāpēc daļā tā ir viena: „custom” ar savu skaitu.
const single = (id) => (!drill(id) && canMix(id) ? 'custom' : id);
export const mixable = () => ['custom', ...EXERCISES.filter((e) => !e.wip && e.drill && canMix(e.id)).map((e) => e.id)];
export const isTask = (id) => TASKS.includes(source(id)?.rule);
export const hasCount = (id) => { const d = source(id); return !!d && d.shots !== null && COUNTED.includes(d.rule); };
export const shotsOf = (id) => source(id)?.shots ?? null;
export const secondsOf = (id) => source(id)?.timeLimit ?? null;

// Daļa no saglabātā vai importētā; nederīgu izlaiž.
const int = (v, lo, hi, other) => (Number.isInteger(v) && v >= lo && v <= hi ? v : other);
export function cleanPart(raw) {
  const id = raw?.exercise;
  if (typeof id !== 'string' || !canMix(id)) return null;
  return { exercise: single(id), shots: hasCount(id) ? int(raw.shots, 1, 100, shotsOf(id)) : null,
    seconds: raw.seconds === null ? null : int(raw.seconds, 1, LIMIT, secondsOf(id)),
    points: isTask(id) ? (POINTS.includes(raw.points) ? raw.points : 10) : null };
}
export function cleanMix(raw) {
  const order = ORDERS.includes(raw?.order) ? raw.order : ORDERS[0];
  const parts = (Array.isArray(raw?.parts) ? raw.parts : []).slice(0, maxParts(order)).map(cleanPart).filter(Boolean);
  return { order, start: raw?.start === 'nejauss' ? 'nejauss' : 'signals', parts, ...(order === COURSE ? { penalty: int(raw.penalty, 0, PENALTY.max, PENALTY.usual) } : {}) };
}

// Kurā mērķī (no 0) ir katra daļa. Pēc kārtas viena lapa der vairākām daļām; reizē un trasē katrai daļai sava.
export function windowsOf(mix) {
  const list = [];
  const at = mix.parts.map((p) => {
    const sheets = sheetsFor(p.exercise);
    const i = mix.order === 'turns' ? list.findIndex((w) => w.some((id) => sheets.includes(id))) : -1;
    if (i < 0) return list.push(sheets) - 1;
    list[i] = list[i].filter((id) => sheets.includes(id));
    return i;
  });
  return { at, sheets: list };
}

// Nodarbībā visi dalībnieka mērķi ir viņa logā. Numuri (no 0) iet pa lapām, tāpat kā drukā: vispirms visu pozīciju pirmā lapa,
// tad otrā utt. Dalībnieka i mērķi: i, positions + i, 2 × positions + i. Kopā der tik, cik vienai personai ir mērķu.
export const LANE_TARGETS = 12;
export const laneTargets = (sheets, positions) => Array.from({ length: positions }, (_, i) => Array.from({ length: sheets }, (__, w) => w * positions + i).filter((n) => n < LANE_TARGETS));
// Loga mērķu numuri pēc kārtas; w-tais ir jauktā w-tais mērķis.
export const ownTargets = (s) => [s.targetIndex, ...s.extras.map((e) => e.index)].sort((a, b) => a - b);
export const sheetIdOf = (d, w) => d.parts.find((p) => p.window === w)?.drill.sheet || null;
// Loga „lapa”, kad tajā ir vairākas dažādas: kontūru nezīmē un punktus nosaka norise (run.js) katrai lapai atsevišķi.
export const MIXED_SHEET = { id: MIX_ID, name: { lv: '', en: '' }, scoring: 'zones', art: () => '', zones: [{ id: '', shape: 'poly', points: [], score: TARGET_CONFIG.rings }] };

// Vingrinājums norisei (run.js) no saglabātā jauktā. Pirms signāla iekrāsotām figūrām vajag gaidīšanas brīdi.
export function mixDrill(mix, name) {
  const { at, sheets } = windowsOf(mix);
  const parts = mix.parts.map((p, i) => {
    const d = source(p.exercise);
    return { exercise: p.exercise, window: at[i], points: p.points,
      drill: { ...d, shots: p.shots ?? d.shots, timeLimit: p.seconds, pass: null } };
  });
  const memory = parts.some((p) => p.drill.rule === 'atmina');
  return { id: MIX_ID, name: { lv: name, en: name }, rule: MIX_ID, order: mix.order, penalty: mix.penalty || 0, parts, sheets, memory, shots: null, timeLimit: null, shotTime: null,
    start: memory ? 'nejauss' : mix.start, sequence: null, pass: null, targets: { count: sheets.length, kind: 'aplis' } };
}

// Cik punktu daļā var iegūt. „Bez kļūdas” griestu nav: tur skaita izšauto.
export function maxOf(part, partPlan, fired = 0) {
  const d = part.drill;
  if (part.points) return part.points * (partPlan?.total || partPlan?.order?.length || 0);
  if (d.rule === 'atpakal') return d.goal;
  const top = d.sheet ? zoneMax(sheetById(d.sheet)) : TARGET_CONFIG.rings;
  return top * (d.rule === 'atrums' ? Math.max(d.shots, fired) : d.shots ?? fired);
}

// Šāviens, ar kuru beidzās iepriekšējā daļa, nākamajā vairs neskaitās.
const since = (s, from) => s.t > from || (!from && s.t === 0);

// Viena daļa: pa vienam šāvienam, līdz uzdevums izpildīts. Beidzas ar pēdējo šāvienu vai laika limitu.
function runPart(part, shots, ctx, from, now, course) {
  const d = part.drill, until = d.timeLimit === null ? Infinity : from + d.timeLimit;
  const own = shots.filter((s) => s.target === part.window + 1 && since(s, from) && s.t <= until);
  // Trasē uzdevuma laiks sākas ar pirmo šāvienu stacijā: pirms tam ir pāreja.
  const zero = course && own.length ? own[0].t : from;
  const list = own.map((s) => ({ ...s, t: s.t - zero }));
  let r = result(d, [], ctx), used = [], kept = [], done = false;
  for (const s of list) {
    used.push(s);
    const next = result(d, used, ctx);
    // Uzdevumā punkti ir par izpildītu vietu, atņemšanā par derīgi atņemto, citur par trāpījumu.
    const score = part.points ? (next.progress > r.progress ? part.points : 0) : d.rule === 'atpakal' ? r.left - next.left : next.shots[next.shots.length - 1].score;
    kept.push({ ...s, score, t: s.t + zero });
    r = next;
    done = finished(d, r);
    if (done) break;
  }
  const end = done ? kept[kept.length - 1].t : now >= until ? until : null;
  return { result: r, shots: kept, until, end, state: done ? 'done' : end !== null ? 'late' : 'now' };
}

const mix = {
  plan: (d, targets, random) => ({ parts: d.parts.map((p) => plan(p.drill, 1, random)) }),
  // ctx.now: sekundes kopš signāla; bez tā kārta jau beigusies.
  evaluate(out, list, d, ctx) {
    const now = ctx.now ?? Infinity, course = d.order === COURSE, turns = course || d.order === 'turns';
    let from = 0;
    out.parts = d.parts.map((part, i) => {
      const own = { ...ctx, ...ctx.parts[i] };
      const x = from === null ? { result: result(part.drill, [], own), shots: [], end: null, state: 'wait' } : runPart(part, list, own, from, now, course);
      // Pēc kārtas: šāvieni citās lapās, kamēr notiek šī daļa.
      const stray = turns && from !== null ? list.filter((s) => s.target !== part.window + 1 && since(s, from) && s.t <= (x.end ?? now)).length : 0;
      const row = { ...x, from: from ?? 0, stray, score: x.shots.reduce((sum, s) => sum + s.score, 0), max: maxOf(part, own, x.shots.length),
        seconds: from === null || !x.shots.length ? null : (x.end ?? x.shots[x.shots.length - 1].t) - from };
      if (course) Object.assign(row, stationRow(part, row, own));
      if (turns) from = x.end;
      return row;
    });
    out.shots = out.parts.flatMap((p, i) => p.shots.map((s) => ({ ...s, part: i + 1 }))).sort((a, b) => a.t - b.t);
    out.score = out.shots.reduce((sum, s) => sum + s.score, 0);
    out.max = out.parts.reduce((sum, p) => sum + p.max, 0);
    out.hits = out.shots.filter((s) => s.score > 0).length;
    out.over = out.parts.every((p) => p.end !== null);
    out.done = out.parts.every((p) => p.state === 'done');
    out.time = out.shots.length ? out.shots[out.shots.length - 1].t : null;
    if (course) courseTotals(out, d);
    out.active = turns ? out.parts.findIndex((p) => p.state === 'now') : -1;
  },
  finished: (d, r) => r.over,
  firstWins: false,
  roundTime: () => null,
  key: (r) => [-r.score, r.time ?? Number.MAX_SAFE_INTEGER],
  status: (r) => ['mix.points', { n: r.score, of: r.max }],
  headline: (r) => ({ head: 'mix.total', big: `${r.score} / ${r.max}` }),
  columns: []
};
// Šeit, nevis rules/index.js: jauktais pats lieto pārējos noteikumus.
RULES[MIX_ID] = mix;
