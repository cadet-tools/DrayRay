// Spēles. Jaunu vingrinājumu pievieno šī faila saraksta beigās.
import { make, sheet, text } from './make.js';

export const games = [
  make('around', text('Pulkstenis', 'Around the clock'), text('Augša, labā puse, apakša, kreisā puse, tad centrs', 'Top, right, bottom, left, then the centre'),
    { group: 'games', shots: null, start: 'nejauss', rule: 'seciba', sequence: ['top', 'right', 'bottom', 'left', 'center'], timeLimit: 60, targets: { count: 1, kind: 'zonas' } }),
  make('countdown', text('101', '101'), text('Atņem punktus no 101 tieši līdz nullei', 'Take your points off 101 to exactly zero'),
    { group: 'games', shots: null, start: 'signals', rule: 'atpakal', goal: 101, timeLimit: 300 }),
  make('sectors', text('Ap disku', 'Around the board'), text('Trāpi sektoros 1, 2, 3, 4 un 5 pēc kārtas', 'Hit sectors 1, 2, 3, 4 and 5 in order'),
    { group: 'games', shots: null, start: 'signals', rule: 'seciba', sequence: ['1', '2', '3', '4', '5'], timeLimit: 180, ...sheet('sectors') }),
  make('countdown-301', text('301', '301'), text('Atņem sektoru punktus no 301 tieši līdz nullei', 'Take sector points off 301 to exactly zero'),
    { group: 'games', shots: null, start: 'signals', rule: 'atpakal', goal: 301, timeLimit: 600, ...sheet('sectors') })
];
