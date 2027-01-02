// Nodarbības uzdevums (09-02): vairāki vingrinājumi pēc kārtas. Tikai dati un nosaukumi, bez ekrāna un kameras.
// „Viens vingrinājums” ir tāpat kā agrāk; uzdevums ir atsevišķa izvēle sagatavošanas pirmajā solī.
// Solis: { k, ex, shots?, minScore?, link? }. Jauktajam un trasei sastāvs ir saitē (scenarios/link.js): momentuzņēmums no Studio.
import { num, t } from '../i18n.js';
import { EXERCISES, exercise } from '../exercises.js';
import { drill } from '../drills/catalog.js';
import { MIX_ID, isCourse, mixDrill, windowsOf } from '../drills/mix.js';
import { cleanLink } from '../scenarios/link.js';
import { collection } from '../scenarios/collection.js';
import { sheetsFor } from '../targets/fits.js';
import { sheetById } from '../targets/catalog.js';

export const STEPS_MAX = 8;
export const TEMPOS = ['own', 'all']; // katrs savā tempā (noklusējums) vai visi kopā
export const TASK_NAME = 60;

const KEY = /^k[a-z0-9]{4,16}$/;
const newKey = () => `k${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 7)}`;
const line = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : undefined);

// Brīvais treniņš uzdevumā neder: tam nav ne beigu, ne rezultāta.
const allowed = (id) => id !== 'free' && EXERCISES.some((e) => e.id === id && !e.wip && e.scored);

export function cleanStep(raw) {
  const ex = raw?.ex, k = KEY.test(raw?.k || '') ? raw.k : newKey();
  if (ex === MIX_ID) {
    const link = cleanLink(raw.link);
    return link?.mix ? { k, ex, link } : null;
  }
  if (typeof ex !== 'string' || !allowed(ex)) return null;
  const own = exercise(ex).shots;
  return { k, ex, ...(own === null && !drill(ex) ? { shots: int(raw.shots, 1, 100) ?? 5 } : {}), ...(drill(ex)?.pass && int(raw.minScore, 1, 1000) ? { minScore: raw.minScore } : {}) };
}

const steps = (list) => (Array.isArray(list) ? list : []).map(cleanStep).filter(Boolean).slice(0, STEPS_MAX);

// Uzdevums, kas ir sagatavošanā. on: izvēlēts „Uzdevums”, nevis „Viens vingrinājums”.
export function cleanPlan(raw) {
  if (!raw || typeof raw !== 'object') return undefined;
  return { on: raw.on === true, pace: TEMPOS.includes(raw.pace) ? raw.pace : TEMPOS[0], name: line(raw.name, TASK_NAME), steps: steps(raw.steps) };
}

// Saglabātie uzdevumi: tikai šajā pārlūkā, tāpat kā Studio scenāriji.
function cleanTask(raw) {
  const now = new Date().toISOString(), date = (v) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : now);
  return { id: /^t-[a-z0-9-]{3,60}$/.test(raw?.id || '') ? raw.id : `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    rev: int(raw?.rev, 1, 1e6) ?? 1, created: date(raw?.created), updated: date(raw?.updated), name: line(raw?.name, TASK_NAME), pace: TEMPOS.includes(raw?.pace) ? raw.pace : TEMPOS[0], steps: steps(raw?.steps) };
}
const content = (x) => JSON.stringify([x.name, x.pace, x.steps]);
export const tasks = collection({ key: 'dryray_tasks_v1', format: 'dryray-task', version: 1, field: 'tasks', clean: cleanTask, same: (a, b) => content(a) === content(b), max: 50 });

// Vingrinājums norisei: drills/catalog.js, jauktais no saites vai null (parasta precizitātes sērija).
export function drillOf(step) {
  if (step.ex === MIX_ID) return mixDrill(step.link.mix, step.link.name);
  const d = drill(step.ex);
  return d && step.minScore && d.pass ? { ...d, pass: { minScore: step.minScore } } : d;
}
export const shotsOf = (step) => step.shots ?? exercise(step.ex).shots;
export const isDuel = (step) => !!drill(step.ex)?.duel;
export const kindOf = (step) => (step.ex === MIX_ID ? (isCourse(step.link.mix) ? 'course' : 'mix') : isDuel(step) ? 'duel' : 'one');

export const countText = (n) => t(n === 1 ? 'plan.countOne' : 'plan.count', { n });
export const stepName = (step) => (step.ex === MIX_ID ? step.link.name || t(`plan.kind.${kindOf(step)}`) : t(`ex.${step.ex}`, { n: shotsOf(step) }));

// Lapas katram dalībnieka mērķim pēc kārtas; vienā vietā var derēt vairākas.
export function sheetsOf(step) {
  if (step.ex === MIX_ID) return windowsOf(step.link.mix).sheets;
  return Array.from({ length: drill(step.ex)?.targets.count || 1 }, () => sheetsFor(step.ex));
}
const sets = (step) => JSON.stringify(sheetsOf(step).map((ids) => [...ids].sort()));
// Vai no viena vingrinājuma uz nākamo lapas nav jāmaina: derīgas ir tās pašas.
export const sameSheets = (a, b) => sets(a) === sets(b);
// Kuru lapu katrā vietā iesaka: to pašu, kas jau karājas no iepriekšējā vingrinājuma, ja tā der; citādi pirmo derīgo.
export function pickSheets(list) {
  let last = [];
  return list.map((step) => { last = sheetsOf(step).map((ids, w) => (ids.includes(last[w]) ? last[w] : ids[0])); return last; });
}

const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'lv');
// Lapas vārdos: „3 × Gredzenu mērķis, Ģeometriskās figūras”.
export function sheetText(ids) {
  const count = new Map();
  for (const id of ids) count.set(id, (count.get(id) || 0) + 1);
  return [...count].map(([id, n]) => `${n > 1 ? `${n} × ` : ''}${sheetById(id).name[lang()]}`).join(', ');
}

export function aboutStep(step) {
  const kind = kindOf(step), n = step.link?.mix.parts.length;
  if (kind === 'mix') return t('plan.parts', { n });
  if (kind === 'course') return t('plan.stations', { n, s: num(step.link.mix.penalty, 0) });
  return t(`ex.${step.ex}About`, { n: shotsOf(step) });
}

// Rinda nodarbībā: visu uzdevumu šauj vienā piegājienā; ja vadītājs norādījis vairākus piegājienus, katrā ir tik
// vingrinājumu, cik sēriju, un piegājienu ir tik, cik vajag visam uzdevumam.
export function queueFor({ series, passes, stay }, n) {
  return !stay && passes > 1 && series < n ? { series, passes: Math.ceil(n / series), stay: false } : { series: n, passes: 1, stay: false };
}
