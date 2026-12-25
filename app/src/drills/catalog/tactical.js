// Taktiskie: signāls, laiks un konkrēta vieta. Siluetu uzdevumi nāk kopā ar mērķu bibliotēkas lapām. Jaunu vingrinājumu pievieno šī faila saraksta beigās.
import { make, text } from './make.js';

export const tactical = [
  make('choice', text('Šaut / nešaut', 'Shoot / no-shoot'), text('Trāpi tikai pareizajos mērķos', 'Hit only the right targets'),
    { group: 'tactical', shots: null, start: 'nejauss', rule: 'izvele', timeLimit: 10, targets: { count: 3, kind: 'aplis' } }),
  make('sequence', text('Secība', 'Sequence'), text('Trāpi mērķos dotajā secībā', 'Hit the targets in the given order'),
    { group: 'tactical', shots: null, start: 'nejauss', rule: 'seciba', sequence: 'nejauss', timeLimit: 30, targets: { count: 3, kind: 'aplis' } }),
  make('call', text('Nosauktā vieta', 'Called spot'), text('Pēc signāla trāpi nosauktajā mērķa vietā, 5 kārtas', 'After the signal hit the called part of the target, 5 rounds'),
    { group: 'tactical', shots: 1, rounds: 5, start: 'nejauss', rule: 'vieta', sequence: 'nejauss', timeLimit: 5, targets: { count: 1, kind: 'zonas' } }),
  make('memory', text('Atmiņa', 'Memory'), text('Iegaumē zonu secību, signāla brīdī tā pazūd', 'Remember the order of zones; it disappears at the signal'),
    { group: 'tactical', shots: null, start: 'nejauss', rule: 'seciba', sequence: 'nejauss', memory: true, timeLimit: 30, targets: { count: 1, kind: 'zonas' } }),
  make('par', text('Laika norma', 'Par time'), text('3 šāvieni 4 sekundēs pēc signāla', '3 shots within 4 seconds of the signal'),
    { group: 'tactical', shots: 3, start: 'nejauss', timeLimit: 4 }),
  make('six', text('Seši ātri', 'Six fast'), text('6 trāpījumi pēc iespējas ātrāk pēc signāla', '6 hits as fast as possible after the signal'),
    { group: 'tactical', shots: 6, start: 'nejauss', rule: 'atrums', timeLimit: 30 }),
  make('shot-clock', text('Šāviena pulkstenis', 'Shot clock'), text('5 šāvieni, katram ne vairāk kā 3 sekundes', '5 shots, no more than 3 seconds each'),
    { group: 'tactical', start: 'nejauss', shotTime: 3, timeLimit: 30 })
];
