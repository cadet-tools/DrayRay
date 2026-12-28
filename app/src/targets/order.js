// Drukas pasūtījums: kādi mērķi un cik. Katrai lapai savs stūru kodu komplekts, pēc kārtas no `from`.
import { MAX_SETS } from './codes.js';
import { SHEETS } from './catalog.js';

// Vadības lapa programmā vēl nedarbojas, tāpēc to nepiedāvā.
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

export const orderQuery = (rows, from) => `s=${rows.map((r) => `${r.id}:${r.n}`).join(',')}&from=${from}`;

export function parseOrder(query) {
  const rows = (query.get('s') || '').split(',').map((part) => {
    const [id, n] = part.split(':');
    return { id, n: clamp(n, 1, PER_TARGET) };
  }).filter((r) => PRINTABLE.some((s) => s.id === r.id)).slice(0, PRINTABLE.length);
  return orderPages(rows.length ? rows : [{ id: 'rings', n: 4 }], query.get('from'));
}
