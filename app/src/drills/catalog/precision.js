// Precizitāte. Jaunu vingrinājumu pievieno šī faila saraksta beigās.
import { make, text } from './make.js';

export const precision = [
  make('grouping', text('Grupēšana', 'Grouping'), text('5 šāvieni, mērīta grupas izkliede milimetros', '5 shots, group size measured in millimetres'),
    { group: 'precision', start: 'uzreiz', rule: 'grupesana' }),
  make('exam', text('Ieskaite', 'Test series'), text('10 šāvieni, ieskaitīts no 70 punktiem', '10 shots, pass at 70 points'),
    { group: 'precision', shots: 10, start: 'uzreiz', pass: { minScore: 70 } }),
  make('streak', text('Bez kļūdas', 'No mistakes'), text('Šauj, kamēr katrs šāviens ir vismaz 8 punkti', 'Keep shooting while every shot scores at least 8'),
    { group: 'precision', shots: null, start: 'uzreiz', rule: 'serija', minRing: 8, timeLimit: 300 })
];
