// Vingrinājumu un dueļu noteikumi (posms 05) bez pārlūka: shēma, rezultāts, uzvarētājs, neizšķirts.
// Lietojums: node drilli-logika.mjs
import { problems } from '../../app/src/drills/schema.js';
import { DRILLS, drill, register } from '../../app/src/drills/catalog.js';
import { RULES } from '../../app/src/drills/rules/index.js';
import { counted, finished, groupSize, knockoutLoser, plan, reactionStandings, reactionWinner, result, winner, zoneOf } from '../../app/src/drills/rules.js';

let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} drilli-logika | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const s = (t, score = 10, target = 1, u = 0.5, v = 0.707) => ({ t, score, target, u, v });
const R = (id, shots, ctx) => result(drill(id), shots, { aspect: 1.414, widthCm: 21, ...ctx });
const W = (id, ...lists) => winner(drill(id), lists);

ok('visi vingrinājumi atbilst shēmai', DRILLS.every((d) => !problems(d).length));
ok('ir septiņi dueļi', DRILLS.filter((d) => d.duel).length === 7);
for (const [field, value] of [['rule', 'loterija'], ['start', 'kliedziens'], ['shots', 101], ['timeLimit', -1], ['targets', { count: 5, kind: 'aplis' }], ['targets', { count: 1, kind: 'kubs' }], ['pass', { minScore: 0 }], ['sequence', [1]], ['colour', 'red']]) {
  const got = problems({ ...drill('exam'), [field]: value });
  ok(`nepazīstamu vērtību noraida: ${field}=${JSON.stringify(value)}`, got.some((p) => p.field === field), got);
}

ok('šāvienu skaits un laika limits', counted(drill('timed'), [s(1), s(2), s(3), s(4), s(16), s(17)]).length === 4);
ok('šāviens pirms signāla neskaitās', counted(drill('timed'), [s(-0.2), s(1)]).length === 1);
ok('šāviena limits: novēlots šāviens ir 0', counted({ ...drill('timed'), shotTime: 2 }, [s(1), s(5)])[1].score === 0);

ok('grupēšana mm', Math.abs(groupSize([{ u: 0.4, v: 0.7 }, { u: 0.5, v: 0.7 }], 21) - 21) < 0.001);
ok('grupēšana: mazāka uzvar', Math.abs(R('grouping', [s(1), s(2, 8, 1, 0.6), s(3), s(4), s(5)]).mm - 21) < 0.001);
ok('ieskaite: slieksnis 70', R('exam', Array.from({ length: 10 }, (_, i) => s(i, 7))).passed && !R('exam', Array.from({ length: 10 }, (_, i) => s(i, 6))).passed);

const five = (score, dt = 1) => Array.from({ length: 5 }, (_, i) => s((i + 1) * dt, score));
ok('precizitāte: vairāk punktu', W('duel-precision', R('duel-precision', five(9)), R('duel-precision', five(8))) === 0);
ok('precizitāte: vienādi punkti, īsāks laiks', W('duel-precision', R('duel-precision', five(9, 2)), R('duel-precision', five(9, 1))) === 1);
ok('precizitāte: neizšķirts', W('duel-precision', R('duel-precision', five(9)), R('duel-precision', five(9))) === null);
ok('bez šāvieniem neuzvar', W('duel-precision', R('duel-precision', []), R('duel-precision', [])) === null);

const sp = (list) => R('duel-speed', list);
ok('ātrums: pirmais ar 3 trāpījumiem', W('duel-speed', sp([s(1), s(2, 0), s(3), s(4)]), sp([s(1), s(2), s(3, 1)])) === 1);
ok('ātrums: vienāds laiks, vairāk punktu', W('duel-speed', sp([s(1), s(2), s(3)]), sp([s(1, 9), s(2), s(3)])) === 0);
ok('ātrums: neizšķirts', W('duel-speed', sp([s(1), s(2), s(3)]), sp([s(1), s(2), s(3)])) === null);
ok('ātrums: laiks ir 3. trāpījums', sp([s(1), s(2, 0), s(3), s(4), s(9)]).time === 4);

const mx = (list) => R('duel-mixed', list);
ok('jauktais: punkti sekundē', W('duel-mixed', mx(five(10, 2)), mx(five(8, 1))) === 1);
ok('jauktais: vienāda attiecība, vairāk punktu', W('duel-mixed', mx(five(5, 1)), mx(five(10, 2))) === 1);
ok('jauktais: neizšķirts', W('duel-mixed', mx(five(9)), mx(five(9))) === null);

let rows = reactionStandings([[0.5, 0.7], [0.6, 0.4], [0.3, 0.9]], 2);
ok('reakcija: vairāk uzvarētu kārtu', reactionWinner(rows) === 0 && rows[0].won === 2, rows);
ok('reakcija: vienādas uzvaras, mazāks vidējais', reactionWinner(reactionStandings([[0.5, 0.9], [0.8, 0.6]], 2)) === 0);
ok('reakcija: neizšķirts', reactionWinner(reactionStandings([[0.5, 0.7], [0.7, 0.5]], 2)) === null);
ok('reakcija: neviens nešauj', reactionWinner(reactionStandings([[null, null]], 2)) === null);

const zone = { top: [0.5, 0.5], right: [0.7, 0.707], bottom: [0.5, 0.9], left: [0.3, 0.707] };
ok('mērķa zonas', Object.entries(zone).every(([name, [u, v]]) => zoneOf({ u, v }, 1.414) === name));
const order = ['top', 'left', 'bottom', 'right'];
const z = (names, from = 1) => names.map((n, i) => s(from + i, 8, 1, ...zone[n]));
const sq = (list) => R('duel-sequence', list, { order });
ok('secība: izpildīta, kļūdas skaitītas', sq(z(['top', 'top', 'left', 'bottom', 'right'])).done && sq(z(['top', 'top', 'left', 'bottom', 'right'])).errors === 1);
ok('secība: pirmais uzvar', W('duel-sequence', sq(z(order, 2)), sq(z(order, 1))) === 1);
ok('secība: vienāds laiks, mazāk kļūdu', W('duel-sequence', sq(z(['right', ...order], 1)), sq(z(order, 2))) === 1);
ok('secība: neizšķirts', W('duel-sequence', sq(z(order)), sq(z(order))) === null);
ok('secība mērķos', R('sequence', [s(1, 5, 2), s(2, 5, 1), s(3, 5, 3)], { order: [2, 1, 3] }).done);

const ch = (list) => R('choice', list, { shoot: [1, 3] });
ok('šaut/nešaut: visi pareizie', ch([s(1, 5, 1), s(2, 5, 3)]).done && ch([s(1, 5, 1), s(2, 5, 3)]).errors === 0);
ok('šaut/nešaut: kļūda par nešaujamo', ch([s(1, 5, 2), s(2, 5, 1)]).errors === 1 && !ch([s(1, 5, 2), s(2, 5, 1)]).done);
for (let i = 0; i < 50; i++) {
  const p = plan(drill('choice'), 3);
  if (!(p.shoot.length >= 1 && p.shoot.length <= 2)) { ok('šaujamo skaits', false, p); break; }
}
ok('secības plāns satur visus mērķus', plan(drill('sequence'), 4).order.slice().sort().join() === '1,2,3,4');

ok('izslēgšana: izkrīt mazāk punktu', knockoutLoser([0, 1, 2], { 0: s(1, 9), 1: s(1, 4), 2: s(1, 8) }) === 1);
ok('izslēgšana: bez šāviena ir vājākais', knockoutLoser([0, 1], { 0: s(1, 0) }) === 1);
ok('izslēgšana: vienādi ir papildu kārta', knockoutLoser([0, 1], { 0: s(1, 8), 1: s(1, 8) }) === null);
ok('izslēgšana: vienādi punkti, lēnākais izkrīt', knockoutLoser([0, 1], { 0: s(2, 8), 1: s(1, 8) }) === 0);
ok('kārtas beigas', finished(drill('duel-knockout'), R('duel-knockout', [s(1)])));

const at = { ...zone, center: [0.5, 0.707] };
const call = (name, score = 8, want = 'left') => R('call', [s(1, score, 1, ...at[name])], { order: [want] });
ok('nosauktā vieta: trāpīts', call('left').done && call('left').time === 1);
ok('nosauktā vieta: cita vieta ir kļūda', !call('top').done && call('top').errors === 1);
ok('nosauktā vieta: centrs prasa vismaz 9', call('center', 9, 'center').done && !call('center', 8, 'center').done);
const st = (scores) => R('streak', scores.map((x, i) => s(i + 1, x)));
ok('bez kļūdas: sērija līdz pirmajam vājam', st([9, 8, 7, 10]).progress === 2 && st([9, 8, 7]).done && !st([9, 9]).done);
const cd = (scores) => R('countdown', scores.map((x, i) => s(i + 1, x)));
ok('101: tieši līdz nullei', cd([...Array(10).fill(10), 1]).done);
ok('101: šāviens zem nulles neskaitās', cd([...Array(10).fill(10), 5]).left === 1 && !cd([...Array(10).fill(10), 5]).done);
ok('101 duelis: kurš pabeidz', W('duel-countdown', cd(Array(5).fill(10)), cd([...Array(10).fill(10), 1])) === 1);
ok('101 duelis: neizšķirts', W('duel-countdown', cd([10]), cd([10])) === null);
ok('pulkstenis: piecas vietas pēc kārtas', R('around', ['top', 'right', 'bottom', 'left', 'center'].map((n, i) => s(i + 1, n === 'center' ? 10 : 8, 1, ...at[n])), { order: drill('around').sequence }).done);
ok('seši ātri un laika norma', R('six', [1, 2, 3, 4, 5, 6].map((i) => s(i))).done && counted(drill('par'), [s(1), s(3), s(5)]).length === 2);
ok('šāviena pulkstenis: novēlots ir 0', counted(drill('shot-clock'), [s(1), s(5)])[1].score === 0);

let dup = false;
try { register([drill('exam'), drill('exam')]); } catch (_) { dup = true; }
ok('divus vingrinājumus ar vienu id noraida', dup);
ok('katram vingrinājumam ir reģistrēts noteikums ar aprēķinu', DRILLS.every((d) => typeof RULES[d.rule]?.evaluate === 'function' && typeof RULES[d.rule]?.key === 'function'));

process.exit(bad ? 1 : 0);
