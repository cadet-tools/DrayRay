// Dueļi. Jaunu vingrinājumu pievieno šī faila saraksta beigās.
import { make, text } from './make.js';

export const duels = [
  make('duel-countdown', text('101 duelis', '101 duel'), text('Uzvar, kurš pirmais no 101 nonāk tieši līdz nullei', 'First to get from 101 to exactly zero wins'),
    { group: 'duo', duel: true, shots: null, start: 'nejauss', rule: 'atpakal', goal: 101, timeLimit: 300 }),
  make('duel-precision', text('Precizitātes duelis', 'Precision duel'), text('5 šāvieni, uzvar vairāk punktu', '5 shots, most points wins'),
    { group: 'duo', duel: true, start: 'nejauss', timeLimit: 60 }),
  make('duel-speed', text('Ātruma duelis', 'Speed duel'), text('Uzvar, kurš pirmais trāpa 3 reizes', 'First to hit 3 times wins'),
    { group: 'duo', duel: true, shots: 3, start: 'nejauss', rule: 'atrums', timeLimit: 30 }),
  make('duel-mixed', text('Jauktais duelis', 'Mixed duel'), text('5 šāvieni, uzvar vairāk punktu sekundē', '5 shots, most points per second wins'),
    { group: 'duo', duel: true, start: 'nejauss', rule: 'jaukts', timeLimit: 60 }),
  make('duel-reaction', text('Reakcijas duelis', 'Reaction duel'), text('5 kārtas, kārtu uzvar pirmais trāpījums', '5 rounds, the first hit wins a round'),
    { group: 'duo', duel: true, shots: 1, rounds: 5, start: 'nejauss', rule: 'atrums', timeLimit: 5 }),
  make('duel-sequence', text('Secības duelis', 'Sequence duel'), text('Uzvar, kurš pirmais trāpa mērķa zonas secībā', 'First to hit the target zones in order wins'),
    { group: 'duo', duel: true, shots: null, start: 'nejauss', rule: 'seciba', sequence: 'nejauss', timeLimit: 60, targets: { count: 1, kind: 'zonas' } }),
  make('duel-knockout', text('Izslēgšanas duelis', 'Knockout duel'), text('Katrā kārtā izkrīt vājākais', 'The weakest drops out each round'),
    { group: 'duo', duel: true, shots: 1, knockout: true, start: 'nejauss', timeLimit: 8 })
];
