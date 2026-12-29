// Katras vadības lapas darbības apgabals: visi dalībnieki vai viens. Izvēli glabā tikai šajā pārlūkā.
// scope(k): 'all' vai dalībnieka numurs no 1 līdz POSITIONS. k = 0 ir universālā lapa; lapas k noklusējums ir dalībnieks k.
// Cik pozīcijas programma šobrīd atbalsta. Kad 1–8 pozīcijas ir ieviestas, maina tikai šo skaitli.
export const POSITIONS = 4;
export const PEOPLE = Array.from({ length: POSITIONS }, (_, i) => i + 1);
export const CONTROL_SHEETS = [0, ...PEOPLE];
const KEY = 'dryray_control_v1';
const valid = (v) => v === 'all' || (Number.isInteger(v) && v >= 1 && v <= POSITIONS);

const load = () => {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; }
};

export function controlScope(k) {
  if (!k) return 'all';
  const stored = load()[k];
  return valid(stored) ? stored : k;
}

export function setControlScope(k, scope) {
  if (!k || !CONTROL_SHEETS.includes(k) || !valid(scope)) return;
  try { localStorage.setItem(KEY, JSON.stringify({ ...load(), [k]: scope })); } catch (_) { /* privātais režīms: paliek noklusējums */ }
}

export const applies = (k, participant) => ['all', participant].includes(controlScope(k));
