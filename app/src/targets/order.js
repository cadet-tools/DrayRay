// Drukas pasūtījums: kādi mērķi un cik. Katrai lapai savs stūru kodu komplekts, pēc kārtas no `from`.
import { MAX_POSITIONS } from '../config.js';
import { CONTROL_MAX, MAX_SETS } from './codes.js';
import { SHEETS } from './catalog.js';

// Vadības lapas sagatavo atsevišķi (parseControl), tās nav mērķi.
export const PRINTABLE = SHEETS.filter((s) => s.scoring !== 'control');

export const clamp = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v)) || min));

// Katru mērķi sagatavo līdz PER_TARGET gabaliem.
export const PER_TARGET = 12;

// rows: [{ id, n }] -> [{ id, n: komplekta numurs }]. Numuri iet pēc kārtas no `from`;
// atšķirīgu ir MAX_SETS, tāpēc pēc pēdējā tie sākas no 1.
export function orderPages(rows, from = 1) {
  let at = clamp(from, 1, MAX_SETS) - 1;
  return rows.flatMap((row) => Array.from({ length: row.n }, () => ({ id: row.id, n: (at++ % MAX_SETS) + 1 })));
}

// Visa bibliotēka: katrs mērķis `copies` gabalos.
export const libraryRows = (copies) => PRINTABLE.map((s) => ({ id: s.id, n: clamp(copies, 1, PER_TARGET) }));

// Nākamais drukas numurs (1–8), lai pa vienai drukātām lapām numuri nesakristu. Glabājas tikai šajā pārlūkā.
const NEXT_KEY = 'dryray_print_next', AROUND = MAX_POSITIONS;
export const nextNumber = () => { try { return clamp(localStorage.getItem(NEXT_KEY), 1, AROUND); } catch (_) { return 1; } };
export const printed = (last) => { try { localStorage.setItem(NEXT_KEY, String((last % AROUND) + 1)); } catch (_) { /* privātais režīms */ } };
// Viena veida lapas: numuri pa apli 1–8, tos logi atrod paši.
export const copyPages = (id, n, from) => Array.from({ length: n }, (_, i) => ({ id, n: ((from - 1 + i) % AROUND) + 1 }));

export const orderQuery = (rows, from) => `s=${rows.map((r) => `${r.id}:${r.n}`).join(',')}&from=${from}`;

// ?c=0,1,2 — vadības lapas: 0 universālā, 1–8 atsevišķās.
export const parseControl = (query) => [...new Set((query.get('c') || '').split(','))]
  .filter((k) => /^\d$/.test(k) && Number(k) <= CONTROL_MAX).map((k) => ({ id: 'control', n: Number(k) }));

export function parseOrder(query) {
  const control = parseControl(query);
  if (control.length) return control;
  const rows = (query.get('s') || '').split(',').map((part) => {
    const [id, n] = part.split(':');
    return { id, n: clamp(n, 1, PER_TARGET) };
  }).filter((r) => PRINTABLE.some((s) => s.id === r.id)).slice(0, PRINTABLE.length);
  return orderPages(rows.length ? rows : [{ id: 'rings', n: 4 }], query.get('from'));
}
