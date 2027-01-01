// Vingrinājumu un dueļu noteikumi (posms 05) bez pārlūka: shēma, rezultāts, uzvarētājs, neizšķirts.
// Lietojums: node drilli-logika.mjs
import { problems } from '../../app/src/drills/schema.js';
import { DRILLS, drill, register } from '../../app/src/drills/catalog.js';
import { RULES } from '../../app/src/drills/rules/index.js';
import { counted, finished, groupSize, knockoutLoser, plan, reactionStandings, reactionWinner, result, winner, zoneOf } from '../../app/src/drills/rules.js';

import { TARGET_CONFIG } from '../../app/src/config.js';
import { aimedShots } from '../../app/src/analysis/aim.js';
import { SHEETS } from '../../app/src/targets/catalog.js';

let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} drilli-logika | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const s = (t, score = 10, target = 1, u = 0.5, v = 0.707) => ({ t, score, target, u, v });
const R = (id, shots, ctx) => result(drill(id), shots, { aspect: 1.414, widthCm: 21, ...ctx });
const W = (id, ...lists) => winner(drill(id), lists);

ok('visi vingrinājumi atbilst shēmai', DRILLS.every((d) => !problems(d).length));
ok('ir desmit dueļi', DRILLS.filter((d) => d.duel).length === 10);
for (const [field, value] of [['rule', 'loterija'], ['start', 'kliedziens'], ['shots', 101], ['timeLimit', -1], ['targets', { count: 5, kind: 'aplis' }], ['targets', { count: 1, kind: 'kubs' }], ['pass', { minScore: 0 }], ['sequence', [1]], ['colour', 'red']]) {
  const got = problems({ ...drill('exam'), [field]: value });
  ok(`nepazīstamu vērtību noraida: ${field}=${JSON.stringify(value)}`, got.some((p) => p.field === field), got);
}

ok('šāvienu skaits un laika limits', counted(drill('timed'), [s(1), s(2), s(3), s(4), s(16), s(17)]).length === 4);
ok('šāviens pirms signāla neskaitās', counted(drill('timed'), [s(-0.2), s(1)]).length === 1);
ok('šāviena limits: novēlots šāviens ir 0', counted({ ...drill('timed'), shotTime: 2 }, [s(1), s(5)])[1].score === 0);

// Kļūdu analīze: nobīdi mēra no vietas, kurā bija jātrāpa.
{
  const dots = SHEETS.find((x) => x.id === 'dots').zones;
  const near = (list) => list.every((x) => Math.abs(x.u - 0.51) < 1e-6 && Math.abs(x.v - TARGET_CONFIG.targetAspect / 2) < 1e-6);
  const on = (i, score = 1) => ({ u: dots[i].cx + 0.01, v: dots[i].cy, score, time: 1 });
  ok('analīze: apļi pēc kārtas, katram sava vieta', near(aimedShots(drill('dots'), [on(0), on(1), on(2)]).shots));
  const miss = aimedShots(drill('dots'), [on(0), { ...on(1), u: dots[1].cx + 0.3, v: dots[1].cy + 0.4, score: 0 }, on(1)]).shots;
  ok('analīze: pēc kļūdas vieta paliek tā pati', near([miss[0], miss[2]]) && Math.abs(miss[1].u - 0.8) < 1e-6, miss);
  ok('analīze: nejauša secība bez uzdevuma nav zināma', aimedShots(drill('random-dots'), [on(0)]) === null && near(aimedShots(drill('random-dots'), [on(3)], { order: ['dot-4'] }).shots));
  ok('analīze: parasts mērķis paliek no centra', aimedShots(null, [on(0)]).aimed === false && aimedShots(drill('grouping'), [on(0)]).aimed === false);
  ok('analīze: mērķa pusēm un diska sektoriem kopīgas vietas nav', ['call', 'around', 'sectors', 'countdown-301'].every((id) => aimedShots(drill(id), [on(0)]) === null));
}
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

// ---------- Zonu lapas ----------
const { sheetById } = await import('../../app/src/targets/catalog.js');
const { zoneAt, zoneInfo, matches } = await import('../../app/src/targets/zoneHit.js');
const uv = (x, y) => [(x - 12) / 186, (y - 12) / 186];
const on = (id, t, x, y) => { const sh = sheetById(id), [u, v] = uv(x, y); return { t, u, v, score: zoneAt(sh, u, v)?.score || 0, target: 1, ...zoneInfo(sh, u, v) }; };
ok('zona: ķīlnieks ir aizliegts, roka virs tā skaitās uzbrucējā', on('hostage', 1, 132, 111).noShoot && on('hostage', 1, 132, 190).zone === 'arm');
ok('zona: „head” der galvas lodziņam, ne ķīlnieka galvai', matches(on('hostage', 1, 80, 97), 'head') && !matches(on('hostage', 1, 132, 111), 'head'));
const dh = (pts) => R('double-head', pts.map(([x, y], i) => on('silhouette-circles', i + 1, x, y)), { order: ['chest', 'chest', 'head'] });
ok('2 krūtīs, 1 galvā', dh([[105, 152], [110, 150], [105, 80]]).done && !dh([[105, 80], [105, 152], [105, 152]]).done);
const host = (pts) => R('hostage', pts.map(([x, y], i) => on('hostage', i + 1, x, y)));
ok('ķīlnieks: tīrs un ar trāpījumu ķīlniekā', host([[80, 97], [80, 97], [68, 160]]).score === 15 && host([[132, 111], [80, 97], [80, 97]]).errors === 1);
ok('ķīlnieka duelis: tīrais uzvar lielāku punktu skaitu', W('duel-hostage', host([[132, 111], [80, 97], [80, 97]]), host([[60, 230], [60, 230], [60, 230]])) === 1);
const dark = { color: 'dark', kind: 'circle' };
const spots = sheetById('shapes').zones.filter((z) => z.color === 'dark' && z.kind === 'circle');
const mid = (z, t) => ({ t, u: z.cx, v: z.cy, score: 1, target: 1, ...zoneInfo(sheetById('shapes'), z.cx, z.cy) });
ok('atrodi un trāpi: visas nosauktās figūras', spots.length === 3 && R('find', spots.map(mid), { find: dark, total: 3 }).done);
ok('atrodi un trāpi: tā pati divreiz neskaitās', R('find', [mid(spots[0], 1), mid(spots[0], 2)], { find: dark, total: 3 }).progress === 1);
const mem = plan(drill('memory'), 1, Math.random);
const shapeZone = (id, t) => { const z = sheetById('shapes').zones.find((x) => x.id === id); const [u, v] = z.shape === 'circle' ? [z.cx, z.cy] : z.shape === 'rect' ? [z.x + z.w / 2, z.y + z.h / 2] : [z.points.reduce((a, q) => a + q[0], 0) / z.points.length, z.points.reduce((a, q) => a + q[1], 0) / z.points.length]; return { t, u, v, score: 1, target: 1, ...zoneInfo(sheetById('shapes'), u, v) }; };
const other = sheetById('shapes').zones.find((z) => !mem.zones.includes(z.id)).id;
ok('atmiņa: trīs dažādas figūras', new Set(mem.zones).size === 3 && mem.total === 3, mem);
const mm = R('memory', [...mem.zones].reverse().map((id, i) => shapeZone(id, i + 1)), mem);
ok('atmiņa: izpilda jebkurā secībā bez kļūdām', mm.done && mm.errors === 0 && mm.time === 3, mm);
const mw = R('memory', [other, mem.zones[0], mem.zones[0]].map((id, i) => shapeZone(id, i + 1)), mem);
ok('atmiņa: neiekrāsota figūra ir kļūda, tā pati divreiz neskaitās', !mw.done && mw.errors === 1 && mw.progress === 1, mw);

// ---------- Iekrāsotās vietas un katra vingrinājuma lapas ----------
const { marksFor, ringZone } = await import('../../app/src/drills/marks.js');
const { sheetsFor } = await import('../../app/src/targets/fits.js');
const { wrongSheet } = await import('../../app/src/targets/sheetCheck.js');
const { EXERCISES } = await import('../../app/src/exercises.js');
const run = (id, phase, order, more = {}) => ({ drill: drill(id), phase, plan: { ...(order ? { order } : {}), ...more } });
const player = (r) => ({ out: false, result: r || null });
ok('iekrāso: atmiņu tikai līdz signālam, pēc tam tikai atrastās', marksFor(run('memory', 'wait', null, mem), player()).length === 3 && marksFor(run('memory', 'go', null, mem), player()).length === 0
  && marksFor(run('memory', 'go', null, mem), player({ found: [mem.zones[0]] })).every((z) => z.done && z.id === mem.zones[0]));
ok('iekrāso: secībā nākamo, pirms signāla neko', marksFor(run('double-head', 'go', ['chest', 'chest', 'head']), player({ progress: 2 }))[0].id === 'head' && !marksFor(run('double-head', 'wait', ['chest']), player()).length);
ok('iekrāso: „atrodi un trāpi” figūras neatklāj', !marksFor(run('find', 'go', null, { find: dark, total: 3 }), player()).length);
{
  const { outline } = await import('../../app/src/targets/picture.js');
  const { zoneAt } = await import('../../app/src/targets/zoneHit.js');
  const inside = (pts, x, y) => pts.reduce((c, [ax, ay], i) => { const [bx, by] = pts[(i + pts.length - 1) % pts.length]; return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !c : c; }, false);
  for (const id of ['hostage', 'duel-hostage']) {
    const areas = marksFor(run(id, 'go'), player()).map(outline);
    let wrong = 0, all = 0;
    for (let u = 0; u <= 1; u += 0.01) for (let v = 0; v <= 273 / 186; v += 0.01) { all += 1; const z = zoneAt(sheetById('hostage'), u, v); if (areas.some((a) => inside(a, u, v)) !== !!(z && !z.noShoot)) wrong += 1; }
    ok(`iekrāso: ${id} tikai uzbrucēju, ne ķīlnieku`, areas.length === 2 && wrong / all < 0.004, [wrong, all]);
  }
}
ok('iekrāso: nosauktā vieta sakrīt ar vērtēto', ['top', 'right', 'bottom', 'left'].every((n) => { const pts = ringZone(n).points, m = pts[7]; return zoneOf({ u: m[0], v: m[1] }, 273 / 186) === n; }));
ok('katram vingrinājumam ir savas lapas; brīvajā der jebkura', EXERCISES.every((e) => (e.id === 'free' ? sheetsFor(e.id) === null : sheetsFor(e.id)?.length > 0 && sheetsFor(e.id).every((id) => sheetById(id).id === id))));
ok('zonu vingrinājumam der tikai tā lapa', DRILLS.filter((d) => d.sheet).every((d) => sheetsFor(d.id).join() === d.sheet));
const sees = (...l) => l.map(([id, score]) => ({ id, score }));
ok('cita lapa: pārliecinoši līdzīgāka', wrongSheet(sees(['rings', 0.9], ['shapes', 0.05]), ['shapes']) === 'rings');
ok('cita lapa: pareizā vai šaubu gadījumā neaiztur', !wrongSheet(sees(['shapes', 0.9], ['rings', 0]), ['shapes']) && !wrongSheet(sees(['rings', 0.4], ['shapes', 0]), ['shapes']) && !wrongSheet(sees(['rings', 0.6], ['shapes', 0.55]), ['shapes']) && !wrongSheet(null, ['shapes']));
const p5 = plan(drill('random-dots'), 1, () => 0).order;
ok('nejaušie apļi: pieci dažādi', p5.length === 5 && new Set(p5).size === 5, p5);
ok('sektori: 3×20 ir 60, centrs 50', on('sectors', 1, 105, 98).score === 60 && on('sectors', 1, 105, 148.5).score === 50);
ok('301: tieši līdz nullei', R('countdown-301', [...Array.from({ length: 5 }, (_, i) => on('sectors', i + 1, 105, 98)), on('sectors', 6, 114.3, 120)]).done);

let dup = false;
try { register([drill('exam'), drill('exam')]); } catch (_) { dup = true; }
ok('divus vingrinājumus ar vienu id noraida', dup);
ok('katram vingrinājumam ir reģistrēts noteikums ar aprēķinu', DRILLS.every((d) => typeof RULES[d.rule]?.evaluate === 'function' && typeof RULES[d.rule]?.key === 'function'));

// ---------- Trase (Studio) ----------
{
  const { cleanMix, mixDrill, windowsOf } = await import('../../app/src/drills/mix.js');
  const { result, finished } = await import('../../app/src/drills/rules.js');
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const ring = (t, score, target = 1, more = {}) => ({ t, u: 0.5, v: 0.7, score, target, ...more });
  const course = { order: 'course', parts: [{ exercise: 'custom', shots: 2, seconds: null }, { exercise: 'hostage', seconds: null }, { exercise: 'custom', shots: 3, seconds: 10 }] };
  const d = mixDrill(cleanMix(course), 'x');
  const run = (shots, now, drill = d) => result(drill, shots, { parts: [{}, {}, {}], now, aspect: 273 / 186, widthCm: 18.6 });
  ok('trase: katrai stacijai savs mērķis arī ar vienādu lapu', windowsOf(cleanMix(course)).at.join() === '0,1,2');
  ok('trase: sods noklusējumā 5 s, savs saglabājas, nederīgu neņem', [undefined, 3, 0, 99, 'x'].map((penalty) => cleanMix({ ...course, penalty }).penalty).join() === '5,3,0,5,5');
  ok('trase: līdz 8 stacijām, jauktajam līdz 4', cleanMix({ order: 'course', parts: Array(12).fill({ exercise: 'custom' }) }).parts.length === 8 && cleanMix({ order: 'turns', parts: Array(12).fill({ exercise: 'custom' }) }).parts.length === 4);
  ok('jauktajam soda lauka nav', !('penalty' in cleanMix({ order: 'turns', parts: [] })));
  // 1. stacija 1–2 s; 2. stacija pēc 4 s pārejas, viens ķīlniekā; 3. stacijā viens garām un laiks beidzas.
  const shots = [ring(1, 9), ring(2, 8), ring(6, 5, 2), ring(7, 0, 2, { noShoot: true }), ring(8, 5, 2), ring(12, 10, 3), ring(13, 0, 3)];
  const mid = run(shots.slice(0, 2), 3);
  ok('trase: pēc 1. stacijas notiek 2., iznākuma vēl nav', mid.active === 1 && !mid.over && mid.time === null && mid.final === null);
  const r = run(shots, 18.5);
  ok('trase: pāreja un šaušana katrā stacijā', [[1, 1], [4, 2], [4, 6]].every(([m, s], i) => near(r.parts[i].move, m) && near(r.parts[i].shoot, s)), r.parts);
  ok('trase: kļūdas — ķīlnieks, garām un neizšautais', r.parts.map((p) => p.errors).join() === '0,1,2' && r.parts[2].state === 'late', r.parts.map((p) => p.errors));
  ok('trase: laiks, sods un kopā', finished(d, r) && near(r.time, 18) && r.penalty === 15 && near(r.final, 33), [r.time, r.penalty, r.final]);
  ok('trase: šāviens citā stacijā ir kļūda', run([ring(1, 9), ring(1.5, 9, 3), ring(2, 8)], 3).parts[0].errors === 1);
  ok('trase: bez neviena šāviena stacijas laiks beidzas, viss neizšautais ir kļūda', (() => { const x = run(shots.slice(0, 5), 30); return x.over && x.parts[2].errors === 3 && x.parts[2].move === null && near(x.parts[2].total, 10); })());
  // Uzdevumam ar savu šāviena laiku pāreja neskaitās.
  const clock = mixDrill(cleanMix({ order: 'course', parts: [{ exercise: 'custom', shots: 1, seconds: null }, { exercise: 'shot-clock', seconds: null }] }), 'x');
  const c = run([ring(1, 9), ...[20, 22, 24, 26, 28].map((t) => ring(t, 10, 2))], 29, clock);
  ok('trase: pāreja netērē šāviena pulksteni', c.parts[1].score === 50 && c.parts[1].errors === 0, c.parts[1]);
  const { curveOf } = await import('../../app/src/flow/progress.js');
  const rec = (final, total) => ({ exercise: 'mix', time: 1, total, shots: [], scenarioId: 's-1', scenarioRev: 1, mix: { name: 'x', parts: [], course: { final } } });
  const curve = curveOf([rec(40, 90), rec(30, 50)]);
  ok('trase: progresā laiks ar sodu, īsāks ir labāks', curve.measure === 'seconds' && curve.series[curve.best].value === 30, curve);
}

// ---------- Jauktais vingrinājums (Studio) ----------
{
  const { cleanMix, mixDrill, laneTargets, windowsOf, mixable } = await import('../../app/src/drills/mix.js');
  const { result, plan, finished } = await import('../../app/src/drills/rules.js');
  const store = await import('../../app/src/scenarios/store.js');
  const run = (raw, shots, ctx = {}, random = () => 0) => { const d = mixDrill(cleanMix(raw), 'x'); const pl = plan(d, d.sheets.length, random); return { d, pl, r: result(d, shots(pl), { ...pl, aspect: 273 / 186, widthCm: 18.6, ...ctx }) }; };
  const ring = (t, score, target = 1) => ({ t, u: 0.5, v: 0.7, score, target });
  const figure = (id, t, target = 2) => ({ ...shapeZone(id, t), target });
  const both = { order: 'together', parts: [{ exercise: 'custom', shots: 3 }, { exercise: 'memory', points: 10 }] };
  const a = run(both, (pl) => [ring(1, 9), figure(pl.parts[1].zones[0], 2), ring(3, 7), figure(pl.parts[1].zones[1], 4), figure(pl.parts[1].zones[2], 5), ring(6, 10)], { now: 6 });
  ok('jauktais: punkti katrai lapai un kopā', a.r.parts.map((p) => `${p.score}/${p.max}`).join() === '26/30,30/30' && a.r.score === 56 && a.r.max === 60 && a.r.done && finished(a.d, a.r), a.r);
  ok('jauktais: ar „Atmiņu” sākas ar iegaumēšanu', a.d.memory && a.d.start === 'nejauss');
  const wrong = sheetById('shapes').zones.find((z) => !a.pl.parts[1].zones.includes(z.id)).id;
  const b = run(both, () => [figure(wrong, 1)], { now: 2 });
  ok('jauktais: nepareiza figūra ir kļūda bez punktiem', b.r.parts[1].score === 0 && b.r.parts[1].result.errors === 1 && !b.r.over);
  const more = run(both, () => [1, 2, 3, 4].map((t) => ring(t, 5)), { now: 5 });
  ok('jauktais: liekus šāvienus pēc daļas beigām neskaita', more.r.parts[0].score === 15 && more.r.shots.length === 3);
  const late = run({ ...both, parts: [{ exercise: 'custom', shots: 3, seconds: 5 }, both.parts[1]] }, () => [ring(2, 9), ring(7, 9)], { now: 8 });
  ok('jauktais: daļas laiks beidzas arī bez šāviena', late.r.parts[0].state === 'late' && late.r.parts[0].score === 9 && late.r.parts[1].state === 'now', late.r.parts);

  const turns = { order: 'turns', parts: [{ exercise: 'custom', shots: 2 }, { exercise: 'dots', points: 5, seconds: 20 }, { exercise: 'speed' }] };
  const w = windowsOf(cleanMix(turns));
  ok('jauktais pēc kārtas: vienai lapai viens mērķis', w.at.join() === '0,1,0' && w.sheets.length === 2, w);
  ok('jauktais reizē: katrai daļai savs mērķis', windowsOf(cleanMix({ ...turns, order: 'together' })).sheets.length === 3);
  const dot = (n, t) => ({ ...on('dots', t, ...(() => { const z = sheetById('dots').zones[n - 1]; return [12 + z.cx * 186, 12 + z.cy * 186]; })()), target: 2 });
  const c = run(turns, () => [ring(1, 8), dot(1, 1.5), ring(2, 9), dot(1, 3), dot(2, 4), ring(5, 10), ring(23, 10)], { now: 24 });
  ok('jauktais pēc kārtas: cita lapa pirms laika ir kļūda, nevis punkti', c.r.parts[0].score === 17 && c.r.parts[0].stray === 1 && c.r.parts[1].score === 10 && c.r.parts[1].stray === 1, c.r.parts);
  ok('jauktais pēc kārtas: nākamā daļa sākas ar iepriekšējās beigām', c.r.parts[1].state === 'late' && c.r.parts[2].from === 22 && c.r.parts[2].score === 10 && c.r.active === 2, c.r.parts.map((p) => [p.from, p.end, p.state]));
  const g = run({ order: 'together', parts: [{ exercise: 'countdown-301' }, { exercise: 'hostage' }] }, () => [on('sectors', 1, 105, 98), { ...on('hostage', 2, 132, 111), target: 2 }], { now: 3 });
  ok('jauktais: atņemtie punkti un ķīlnieks', g.r.parts[0].score === 60 && g.r.parts[0].max === 301 && g.r.parts[1].score === 0 && g.r.parts[1].result.errors === 1, g.r.parts);
  ok('jauktais: katru derīgo vingrinājumu var vērtēt', mixable().length >= 20 && mixable().every((id) => { const x = run({ parts: [{ exercise: id }, { exercise: 'custom', shots: 1 }] }, () => [ring(1, 5, 2)], { now: 1 }); return Number.isFinite(x.r.max) && x.r.score === 5; }), mixable());
  ok('jauktais: dueļus, kārtas un vairākus mērķus neņem', !['duel-hostage', 'signal', 'call', 'choice', 'free'].some((id) => mixable().includes(id)));
  const s = store.clean({ exercise: 'mix', name: 'x', modes: 'both', mix: { order: 'zz', parts: [{ exercise: 'p5', shots: 7, seconds: 9999 }, { exercise: 'signal' }, { exercise: 'find', points: 3 }] } });
  ok('jauktais: nederīgu importu sakārto', s.modes === 'both' && s.mix.order === 'together' && s.mix.parts.map((p) => `${p.exercise}:${p.shots}:${p.seconds}:${p.points}`).join() === 'custom:7:null:null,find:null:30:10' && s.targets.map((x) => x.id).join() === 'rings,shapes', s);
  const two = store.clean({ ...s, positions: 2 });
  ok('jauktais nodarbībā: numuri iet pa lapām, tāpat kā drukā', JSON.stringify(laneTargets(2, 2)) === '[[0,2],[1,3]]' && laneTargets(3, 8)[7].join() === '7' && two.targets.map((x) => x.id + x.n).join() === 'rings2,shapes2', two.targets);
  ok('jauktais: režīmi', !store.obstacles(s, 'leader').length && store.obstacles({ ...s, positions: 7 }, 'leader').join() === 'mix' && !store.obstacles(s, 'solo').length && store.obstacles(store.clean({ exercise: 'mix' }), 'solo').join() === 'parts' && store.same(s, store.clean(JSON.parse(JSON.stringify(s)))));
}

process.exit(bad ? 1 : 0);
