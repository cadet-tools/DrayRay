// Dueļi. Jaunu vingrinājumu pievieno šī faila saraksta beigās.
import { make, sheet, text } from './make.js';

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
    { group: 'duo', duel: true, shots: 1, knockout: true, start: 'nejauss', timeLimit: 8 }),
  make('duel-double', text('Silueta duelis', 'Silhouette duel'), text('Uzvar, kurš pirmais trāpa 2 krūtīs un 1 galvā', 'First to hit 2 chest and 1 head wins'),
    { group: 'duo', duel: true, shots: null, start: 'nejauss', rule: 'seciba', sequence: ['chest', 'chest', 'head'], timeLimit: 30, ...sheet('silhouette-circles') }),
  make('duel-hostage', text('Ķīlnieka duelis', 'Hostage duel'), text('3 šāvieni, trāpījums ķīlniekā zaudē', '3 shots, hitting the hostage loses'),
    { group: 'duo', duel: true, shots: 3, start: 'nejauss', rule: 'kilnieks', timeLimit: 15, ...sheet('hostage') }),
  make('duel-301', text('301 duelis', '301 duel'), text('Uzvar, kurš pirmais no 301 nonāk tieši līdz nullei', 'First to get from 301 to exactly zero wins'),
    { group: 'duo', duel: true, shots: null, start: 'nejauss', rule: 'atpakal', goal: 301, timeLimit: 600, ...sheet('sectors') })
];
