// Viena vingrinājuma ieraksts: noklusējumi un pārbaude.
import { validate } from '../schema.js';

const base = { shots: 5, start: 'signals', timeLimit: null, shotTime: null, targets: { count: 1, kind: 'aplis' }, rule: 'punkti', sequence: null, pass: null };
// Vingrinājums uz zonu lapas (targets/catalog.js): katram dalībniekam viena tāda lapa.
export const sheet = (id) => ({ sheet: id, targets: { count: 1, kind: 'lapa' } });
export const text = (lv, en) => ({ lv, en });
export const make = (id, name, description, more = {}) => validate({ ...base, id, name, description, ...more });
