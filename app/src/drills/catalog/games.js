// Spēles. Jaunu vingrinājumu pievieno šī faila saraksta beigās.
import { make, text } from './make.js';

export const games = [
  make('around', text('Pulkstenis', 'Around the clock'), text('Augša, labā puse, apakša, kreisā puse, tad centrs', 'Top, right, bottom, left, then the centre'),
    { group: 'games', shots: null, start: 'nejauss', rule: 'seciba', sequence: ['top', 'right', 'bottom', 'left', 'center'], timeLimit: 60, targets: { count: 1, kind: 'zonas' } }),
  make('countdown', text('101', '101'), text('Atņem punktus no 101 tieši līdz nullei', 'Take your points off 101 to exactly zero'),
    { group: 'games', shots: null, start: 'signals', rule: 'atpakal', goal: 101, timeLimit: 300 })
];
