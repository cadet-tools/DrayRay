// Precizitāte. Jaunu vingrinājumu pievieno šī faila saraksta beigās.
import { make, sheet, text } from './make.js';

export const precision = [
  make('grouping', text('Grupēšana', 'Grouping'), text('5 šāvieni, mērīta grupas izkliede milimetros', '5 shots, group size measured in millimetres'),
    { group: 'precision', start: 'uzreiz', rule: 'grupesana' }),
  make('exam', text('Ieskaite', 'Test series'), text('10 šāvieni, ieskaitīts no 70 punktiem', '10 shots, pass at 70 points'),
    { group: 'precision', shots: 10, start: 'uzreiz', pass: { minScore: 70 } }),
  make('streak', text('Bez kļūdas', 'No mistakes'), text('Šauj, kamēr katrs šāviens ir vismaz 8 punkti', 'Keep shooting while every shot scores at least 8'),
    { group: 'precision', shots: null, start: 'uzreiz', rule: 'serija', minRing: 8, timeLimit: 300 }),
  make('zones', text('Silueta zonas', 'Silhouette zones'), text('5 šāvieni, punkti pēc A, C un D zonām', '5 shots scored by the A, C and D zones'),
    { group: 'precision', start: 'uzreiz', ...sheet('silhouette-zones') }),
  make('circles', text('Apļi uz silueta', 'Silhouette circles'), text('5 šāvieni, augstākie punkti galvas un krūšu aplī', '5 shots, top points in the head and chest circles'),
    { group: 'precision', start: 'uzreiz', ...sheet('silhouette-circles') }),
  make('qualification', text('Kvalifikācija', 'Qualification'), text('10 šāvieni siluetā, ieskaitīts no 35 punktiem', '10 shots on the silhouette, pass at 35 points'),
    { group: 'precision', shots: 10, start: 'signals', pass: { minScore: 35 }, ...sheet('qualification') }),
  make('dots', text('Desmit apļi', 'Ten dots'), text('Trāpi apļos pēc kārtas no 1 līdz 10', 'Hit the dots in order from 1 to 10'),
    { group: 'precision', shots: null, rule: 'seciba', sequence: Array.from({ length: 10 }, (_, i) => `dot-${i + 1}`), timeLimit: 120, ...sheet('dots') })
];
