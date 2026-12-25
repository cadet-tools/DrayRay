// Visi vingrinājumi kā dati (produkts, 3. sadaļa). Noteikumus rēķina rules.js, norisi vada run.js.
// Trase (vairākas vietas) ir 06. posms.
import { validate } from './schema.js';

const base = { shots: 5, start: 'signals', timeLimit: null, shotTime: null, targets: { count: 1, kind: 'aplis' }, rule: 'punkti', sequence: null, pass: null };
const text = (lv, en) => ({ lv, en });
const make = (id, name, description, more = {}) => validate({ ...base, id, name, description, ...more });

export const DRILLS = [
  make('grouping', text('Grupēšana', 'Grouping'), text('5 šāvieni, mērīta grupas izkliede milimetros', '5 shots, group size measured in millimetres'),
    { start: 'uzreiz', rule: 'grupesana' }),
  make('exam', text('Ieskaite', 'Test series'), text('10 šāvieni, ieskaitīts no 70 punktiem', '10 shots, pass at 70 points'),
    { shots: 10, start: 'uzreiz', pass: { minScore: 70 } }),
  make('timed', text('Sērija ar laiku', 'Timed series'), text('5 šāvieni 15 sekundēs', '5 shots in 15 seconds'),
    { timeLimit: 15 }),
  make('speed', text('Ātrums', 'Speed'), text('Cik ātri trāpīsi 5 reizes pēc signāla', 'How fast you can hit 5 times after the signal'),
    { start: 'nejauss', rule: 'atrums', timeLimit: 60 }),
  make('mixed', text('Precizitāte un ātrums', 'Precision and speed'), text('5 šāvieni, punkti sekundē', '5 shots, points per second'),
    { start: 'nejauss', rule: 'jaukts', timeLimit: 60 }),
  make('signal', text('Uz signālu', 'On signal'), text('5 kārtas, vidējais reakcijas laiks', '5 rounds, average reaction time'),
    { shots: 1, rounds: 5, start: 'nejauss', rule: 'atrums', timeLimit: 5 }),
  make('choice', text('Šaut / nešaut', 'Shoot / no-shoot'), text('Trāpi tikai pareizajos mērķos', 'Hit only the right targets'),
    { shots: null, start: 'nejauss', rule: 'izvele', timeLimit: 10, targets: { count: 3, kind: 'aplis' } }),
  make('sequence', text('Secība', 'Sequence'), text('Trāpi mērķos dotajā secībā', 'Hit the targets in the given order'),
    { shots: null, start: 'nejauss', rule: 'seciba', sequence: 'nejauss', timeLimit: 30, targets: { count: 3, kind: 'aplis' } }),

  make('duel-precision', text('Precizitātes duelis', 'Precision duel'), text('5 šāvieni, uzvar vairāk punktu', '5 shots, most points wins'),
    { duel: true, start: 'nejauss', timeLimit: 60 }),
  make('duel-speed', text('Ātruma duelis', 'Speed duel'), text('Uzvar, kurš pirmais trāpa 3 reizes', 'First to hit 3 times wins'),
    { duel: true, shots: 3, start: 'nejauss', rule: 'atrums', timeLimit: 30 }),
  make('duel-mixed', text('Jauktais duelis', 'Mixed duel'), text('5 šāvieni, uzvar vairāk punktu sekundē', '5 shots, most points per second wins'),
    { duel: true, start: 'nejauss', rule: 'jaukts', timeLimit: 60 }),
  make('duel-reaction', text('Reakcijas duelis', 'Reaction duel'), text('5 kārtas, kārtu uzvar pirmais trāpījums', '5 rounds, the first hit wins a round'),
    { duel: true, shots: 1, rounds: 5, start: 'nejauss', rule: 'atrums', timeLimit: 5 }),
  make('duel-sequence', text('Secības duelis', 'Sequence duel'), text('Uzvar, kurš pirmais trāpa mērķa zonas secībā', 'First to hit the target zones in order wins'),
    { duel: true, shots: null, start: 'nejauss', rule: 'seciba', sequence: 'nejauss', timeLimit: 60, targets: { count: 1, kind: 'zonas' } }),
  make('duel-knockout', text('Izslēgšanas duelis', 'Knockout duel'), text('Katrā kārtā izkrīt vājākais', 'The weakest drops out each round'),
    { duel: true, shots: 1, knockout: true, start: 'nejauss', timeLimit: 8 })
];

export const drill = (id) => DRILLS.find((d) => d.id === id) || null;
