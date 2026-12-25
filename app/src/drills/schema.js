// Vingrinājuma shēma (posms 05). Vingrinājums ir tikai dati; nepazīstamu lauku vai vērtību noraida ar paziņojumu.
import { RULES as REGISTRY } from './rules/index.js';
import { CENTER, ZONES } from './zones.js';

export const STARTS = ['uzreiz', 'signals', 'nejauss'];
export const RULES = Object.keys(REGISTRY);
export const GROUPS = ['precision', 'speed', 'tactical', 'games', 'duo'];
export const KINDS = ['aplis', 'zonas', 'sensors'];
export { CENTER, ZONES };

const FIELDS = ['id', 'name', 'description', 'shots', 'start', 'timeLimit', 'shotTime', 'targets', 'rule', 'sequence', 'pass', 'duel', 'rounds', 'knockout', 'group', 'goal', 'minRing', 'memory'];

const int = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const seconds = (v) => v === null || (typeof v === 'number' && v > 0);
const both = (v) => !!v && typeof v.lv === 'string' && !!v.lv.trim() && typeof v.en === 'string' && !!v.en.trim();

// Atgriež kļūdu sarakstu [{ field, value }]; tukšs saraksts nozīmē, ka vingrinājums der.
export function problems(d) {
  if (!d || typeof d !== 'object') return [{ field: 'exercise', value: d }];
  const bad = [];
  const check = (field, pass, value = d[field]) => { if (!pass) bad.push({ field, value }); };
  Object.keys(d).forEach((k) => check(k, FIELDS.includes(k)));
  check('id', typeof d.id === 'string' && /^[a-z0-9-]+$/.test(d.id));
  check('name', both(d.name));
  check('description', both(d.description));
  check('shots', d.shots === null || int(d.shots, 1, 100));
  check('start', STARTS.includes(d.start));
  check('timeLimit', seconds(d.timeLimit));
  check('shotTime', seconds(d.shotTime));
  const t = d.targets || {};
  check('targets', int(t.count, 1, 4) && KINDS.includes(t.kind));
  check('rule', RULES.includes(d.rule));
  const zones = t.kind === 'zonas';
  const item = (x) => (zones ? ZONES.includes(x) || x === CENTER : int(x, 1, t.count));
  check('sequence', d.sequence === null || (['seciba', 'vieta'].includes(d.rule) && (d.sequence === 'nejauss' || (Array.isArray(d.sequence) && d.sequence.length > 0 && d.sequence.every(item)))));
  if (d.rule === 'seciba' || d.rule === 'vieta') check('sequence', d.sequence !== null);
  check('pass', d.pass === null || int(d.pass?.minScore, 1, 1000));
  if ('group' in d) check('group', GROUPS.includes(d.group));
  if ('goal' in d || d.rule === 'atpakal') check('goal', int(d.goal, 2, 1000));
  if ('minRing' in d || d.rule === 'serija') check('minRing', int(d.minRing, 1, 10));
  if ('memory' in d) check('memory', typeof d.memory === 'boolean' && d.rule === 'seciba');
  if ('duel' in d) check('duel', typeof d.duel === 'boolean');
  if ('knockout' in d) check('knockout', typeof d.knockout === 'boolean');
  if ('rounds' in d) check('rounds', int(d.rounds, 1, 20));
  return bad;
}

export function validate(d) {
  const bad = problems(d);
  if (!bad.length) return d;
  const error = new Error(`Invalid exercise "${d?.id}": ${bad.map((b) => `${b.field}=${JSON.stringify(b.value)}`).join(', ')}`);
  error.problems = bad;
  throw error;
}
