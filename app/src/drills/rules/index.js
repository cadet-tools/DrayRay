// Noteikumu reģistrs. Jauns noteikums ir viens fails šajā mapē un viena rinda šeit.
//
// Noteikuma lauki (obligāti: evaluate, key; pārējiem ir noklusējums):
//   plan(drill, targets, random)  kārtas uzdevums: { order }, { shoot }, { find } vai { zones }
//   evaluate(out, list, drill, ctx)  no šāvieniem aizpilda rezultātu out (sk. ../rules.js)
//   finished(drill, r)            vai dalībniekam kārtā vairs nav ko šaut
//   key(r)                        salīdzināšanas atslēga, mazāks ir labāks
//   firstWins                     duelī kārtu beidz pirmais, kas izpildījis
//   roundTime(r)                  laiks, ko vērtē kārtu uzdevumos
//   status(r, drill, plan)        [teksta atslēga, parametri] dalībnieka rindai
//   headline(r, drill)            { head, params, seconds | big } individuālajam rezultātam
//   columns                       rezultāta tabulas kolonnas [teksta atslēga, vērtība(r), 'seconds']
import { punkti } from './punkti.js';
import { atrums } from './atrums.js';
import { jaukts } from './jaukts.js';
import { grupesana } from './grupesana.js';
import { seciba } from './seciba.js';
import { izvele } from './izvele.js';
import { vieta } from './vieta.js';
import { serija } from './serija.js';
import { atpakal } from './atpakal.js';
import { figuras } from './figuras.js';
import { atmina } from './atmina.js';
import { kilnieks } from './kilnieks.js';
import { hit } from '../zones.js';

export const LAST = Number.MAX_SAFE_INTEGER;

const defaults = {
  plan: () => ({}),
  finished: (drill, r) => drill.shots !== null && r.shots.length >= drill.shots,
  firstWins: false,
  roundTime: (r) => r.shots.find(hit)?.t ?? null,
  status: (r) => ['drill.points', { n: r.score, of: r.shots.length }],
  headline: (r) => ({ head: 'drill.points', params: { n: r.score, of: r.shots.length } }),
  columns: [['score.points', (r) => r.score], ['drill.colHits', (r) => r.hits], ['score.time', (r) => r.time, 'seconds']]
};

export const RULES = Object.fromEntries(
  Object.entries({ punkti, atrums, jaukts, grupesana, seciba, izvele, vieta, serija, atpakal, figuras, atmina, kilnieks }).map(([id, rule]) => [id, { ...defaults, ...rule }])
);
