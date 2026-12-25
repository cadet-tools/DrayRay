// Ātrums. Jaunu vingrinājumu pievieno šī faila saraksta beigās.
import { make, text } from './make.js';

export const speed = [
  make('timed', text('Sērija ar laiku', 'Timed series'), text('5 šāvieni 15 sekundēs', '5 shots in 15 seconds'),
    { group: 'speed', timeLimit: 15 }),
  make('speed', text('Ātrums', 'Speed'), text('Cik ātri trāpīsi 5 reizes pēc signāla', 'How fast you can hit 5 times after the signal'),
    { group: 'speed', start: 'nejauss', rule: 'atrums', timeLimit: 60 }),
  make('mixed', text('Precizitāte un ātrums', 'Precision and speed'), text('5 šāvieni, punkti sekundē', '5 shots, points per second'),
    { group: 'speed', start: 'nejauss', rule: 'jaukts', timeLimit: 60 }),
  make('signal', text('Uz signālu', 'On signal'), text('5 kārtas, vidējais reakcijas laiks', '5 rounds, average reaction time'),
    { group: 'speed', shots: 1, rounds: 5, start: 'nejauss', rule: 'atrums', timeLimit: 5 })
];
