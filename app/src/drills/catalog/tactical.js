// Taktiskie: signāls, laiks un konkrēta vieta. Siluetu uzdevumi nāk kopā ar mērķu bibliotēkas lapām. Jaunu vingrinājumu pievieno šī faila saraksta beigās.
import { make, sheet, text } from './make.js';

export const tactical = [
  make('choice', text('Šaut / nešaut', 'Shoot / no-shoot'), text('Trāpi tikai pareizajos mērķos', 'Hit only the right targets'),
    { group: 'tactical', shots: null, start: 'nejauss', rule: 'izvele', timeLimit: 10, targets: { count: 3, kind: 'aplis' } }),
  make('sequence', text('Secība', 'Sequence'), text('Trāpi mērķos dotajā secībā', 'Hit the targets in the given order'),
    { group: 'tactical', shots: null, start: 'nejauss', rule: 'seciba', sequence: 'nejauss', timeLimit: 30, targets: { count: 3, kind: 'aplis' } }),
  make('call', text('Nosauktā vieta', 'Called spot'), text('Pēc signāla trāpi nosauktajā mērķa vietā, 5 kārtas', 'After the signal hit the called part of the target, 5 rounds'),
    { group: 'tactical', shots: 1, rounds: 5, start: 'nejauss', rule: 'vieta', sequence: 'nejauss', timeLimit: 5, targets: { count: 1, kind: 'zonas' } }),
  make('memory', text('Atmiņa', 'Memory'), text('Iegaumē iekrāsotās figūras: signāla brīdī tās pazūd, un jātrāpa tieši tajās', 'Remember the highlighted shapes: they disappear at the signal, then hit exactly those'),
    { group: 'tactical', shots: null, start: 'nejauss', rule: 'atmina', picks: 3, timeLimit: 30, ...sheet('shapes') }),
  make('par', text('Laika norma', 'Par time'), text('3 šāvieni 4 sekundēs pēc signāla', '3 shots within 4 seconds of the signal'),
    { group: 'tactical', shots: 3, start: 'nejauss', timeLimit: 4 }),
  make('six', text('Seši ātri', 'Six fast'), text('6 trāpījumi pēc iespējas ātrāk pēc signāla', '6 hits as fast as possible after the signal'),
    { group: 'tactical', shots: 6, start: 'nejauss', rule: 'atrums', timeLimit: 30 }),
  make('shot-clock', text('Šāviena pulkstenis', 'Shot clock'), text('5 šāvieni, katram ne vairāk kā 3 sekundes', '5 shots, no more than 3 seconds each'),
    { group: 'tactical', start: 'nejauss', shotTime: 3, timeLimit: 30 }),
  make('double-head', text('2 krūtīs, 1 galvā', '2 chest, 1 head'), text('Pēc signāla divi šāvieni krūšu aplī, tad viens galvā', 'After the signal two shots in the chest circle, then one in the head'),
    { group: 'tactical', shots: null, start: 'nejauss', rule: 'seciba', sequence: ['chest', 'chest', 'head'], timeLimit: 15, ...sheet('silhouette-circles') }),
  make('head-only', text('Galva pēc signāla', 'Head on signal'), text('5 kārtas pa vienam šāvienam galvā', '5 rounds, one shot to the head'),
    { group: 'tactical', shots: 1, rounds: 5, start: 'nejauss', rule: 'vieta', sequence: ['head'], timeLimit: 5, ...sheet('silhouette-zones') }),
  make('hostage', text('Ķīlnieks', 'Hostage'), text('3 šāvieni uzbrucējā, ķīlnieku netrāpi', '3 shots on the attacker, do not hit the hostage'),
    { group: 'tactical', shots: 3, start: 'nejauss', rule: 'kilnieks', timeLimit: 10, ...sheet('hostage') }),
  make('hostage-head', text('Ķīlnieks: galva', 'Hostage: head'), text('5 kārtas pa vienam šāvienam uzbrucēja galvā', '5 rounds, one shot to the attacker’s head'),
    { group: 'tactical', shots: 1, rounds: 5, start: 'nejauss', rule: 'vieta', sequence: ['head'], timeLimit: 5, ...sheet('hostage') }),
  make('find', text('Atrodi un trāpi', 'Find and hit'), text('Trāpi visās figūrās, ko nosauc pēc signāla', 'Hit every shape that is called after the signal'),
    { group: 'tactical', shots: null, start: 'nejauss', rule: 'figuras', timeLimit: 30, ...sheet('shapes') }),
  make('shape-order', text('Figūru secība', 'Shape order'), text('Trāpi figūru veidus dotajā secībā', 'Hit the kinds of shape in the given order'),
    { group: 'tactical', shots: null, start: 'nejauss', rule: 'seciba', sequence: 'nejauss', pool: ['circle', 'square', 'hexagon'], timeLimit: 30, ...sheet('shapes') }),
  make('random-dots', text('Nejaušie apļi', 'Random dots'), text('Pieci nosaukti apļi pēc kārtas', 'Five called dots, one after another'),
    { group: 'tactical', shots: null, start: 'nejauss', rule: 'seciba', sequence: 'nejauss', pool: Array.from({ length: 10 }, (_, i) => `dot-${i + 1}`), picks: 5, timeLimit: 30, ...sheet('dots') })
];
