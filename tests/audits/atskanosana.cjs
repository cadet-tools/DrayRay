// Atskaņošana (02-05): „Šāviena brīdis” un „Šāviena laika josla” ar IMITĒTU kameru (nav fiziska lāzera tests).
// Lietojums: node atskanosana.cjs <ports> <dators | telefons | logika>
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} atskanosana ${grp} | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const SIZE = { dators: [{ width: 1366, height: 768 }, {}], telefons: [{ width: 390, height: 844 }, { hasTouch: true, isMobile: true }] };

// Punkts deg 0,9 s un vienmērīgi slīd: tā dzinējs redz gan šāvienu, gan kustību pēc tā.
const drag = (p, [x, y, dx, dy]) => p.evaluate(async ([a, b, mx, my]) => {
  const S = window.__sim;
  for (let i = 0; i < 20; i++) { S.dot = { ...S.mm(0, 105 + a + i * mx, 148.5 + b + i * my), r: 5 }; await new Promise((r) => setTimeout(r, 45)); }
  S.dot = null;
  await new Promise((r) => setTimeout(r, 600));
}, [x, y, dx, dy]);

async function series(b) {
  const [vp, extra] = SIZE[grp];
  const c = await L.ctx(b, vp, extra);
  await c.addInitScript(() => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'solo', setup: {} })); });
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/#/vingrinajumi`);
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate((u) => window.__sim.load(u, [{ x: 420, y: 20, w: 400 }]), [L.sheets[0]]);
  await p.click('#exList [data-ex=p3]');
  await p.waitForSelector('#safetyDlg[open]'); await p.click('#safetyOk');
  await p.waitForFunction(() => !document.querySelector('#soloStart').disabled);
  await p.click('#soloStart');
  await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'train' && document.querySelector('#trainCount').classList.contains('hidden'));
  await p.waitForTimeout(500);
  await drag(p, [-16, -14, 0.5, 1]); await drag(p, [13, 3, 1.2, 0]); await drag(p, [12, -11, -1, -1]);
  await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'result');
  await p.waitForTimeout(1300);
  return p;
}
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());

async function screen(b) {
  const p = await series(b);
  await p.click('#resultReplay');
  ok('atveras „Šāviena laika josla”, un tā atskaņo', await p.getAttribute('#resultView .rp-panel', 'data-mode') === 'line' && await text(p, '.rp-play') === 'Pauze');
  ok('izvēlei ir abi veidi', (await p.$$eval('.rp-mode button', (l) => l.map((x) => x.textContent))).join() === 'Šāviena brīdis,Šāviena laika josla');
  await p.click('.rp-play');
  const at = () => p.$eval('.rp-head', (e) => parseFloat(e.style.left));
  const paused = await at(); await p.waitForTimeout(250);
  ok('pauze aptur laiku', await at() === paused && await text(p, '.rp-play') === 'Turpināt');
  // Trešais šāviens: 0,6 s pirms tā; tad kustība, arī pēc pēdējā šāviena.
  await p.click('.rp-mark:nth-of-type(3)');
  const info = () => p.$$eval('.rp-info > *', (l) => l.map((x) => x.textContent));
  const before = await info();
  ok('pirms šāviena redzams tā numurs un laiks, bet ne punkti', before[0] === '3. šāviens' && /^pirms \d/.test(before[1]) && before[2] === 'pēc –', before);
  const shown = () => p.$$eval('#resultTarget .dt-shot', (l) => l.filter((x) => x.style.display !== 'none').length);
  ok('vēl neizšautu šāvienu uz mērķa nerāda', await shown() === 2, await shown());
  await p.click('.rp-play');
  await p.waitForFunction(() => /^3\. šāviens: \d/.test(document.querySelector('.rp-info b').textContent));
  const after = await info();
  ok('pēdējam šāvienam ir punkti un kustība', /^3\. šāviens: \d+$/.test(after[0]) && /^pēc \d+ mm pa kreisi augšup$/.test(after[2]), after);
  ok('rinda tabulā iezīmēta', await p.$$eval('#resultRows tr', (l) => l.map((x) => x.classList.contains('hi')).join()) === 'false,false,true');
  const page = await p.evaluate(() => ({ over: document.documentElement.scrollHeight - innerHeight, wide: document.documentElement.scrollWidth - innerWidth,
    close: document.querySelector('.rp-close').getBoundingClientRect().bottom, foot: document.querySelector('#foot').getBoundingClientRect(), h: innerHeight, table: document.querySelector('.result-rows table').getBoundingClientRect().top, panel: document.querySelector('.rp-panel').getBoundingClientRect().top }));
  ok('viss vienā ekrānā, pogas zem tabulas', page.over <= 0 && page.wide <= 0 && page.close <= page.h && page.table < page.panel, page);
  if (grp === 'telefons') ok('kājene pašā apakšā zem pogām', Math.abs(page.foot.bottom - page.h) < 1 && page.foot.top >= page.close, page);
  await p.waitForFunction(() => document.querySelector('.rp-play').textContent === 'Atskaņot');
  ok('beigās redzami visi šāvieni un vidējie', await shown() === 3 && /^Punkti: \d+$/.test((await info())[0]) && /^vidēji/.test((await info())[1]), await info());
  await p.click('.rp-next'); await p.click('.rp-prev');
  ok('◀ atgriež pie pēdējā šāviena', (await info())[0] === '3. šāviens', await info());
  await p.click('.rp-rate');
  ok('ātrums mainās 1× uz 2×', await text(p, '.rp-rate') === '2×');
  // Vecais veids: šāvieni pa vienam; izvēli atceras.
  await p.click('.rp-mode button');
  ok('„Šāviena brīdis” ir bez laika joslas', !(await p.isVisible('.rp-line')) && await p.$eval('#resultTarget svg', (e) => e.classList.contains('playing')));
  await p.click('.rp-close');
  ok('„Aizvērt atskaņošanu” atgriež rezultātu un pogas', await p.isVisible('#resultAgain') && await shown() === 3 && !(await p.$('.rp-panel')));
  await p.click('#resultReplay');
  ok('izvēli atceras', await p.getAttribute('.rp-panel', 'data-mode') === 'moment');
  await p.click('.rp-close');
  await p.click('#resultAgain');
  await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'train');
  ok('jauna sērija atskaņošanu neatstāj', !(await p.$('.rp-panel')));
  ok('nav JS kļūdu', !p.errs.length, p.errs);
}

async function logic(b) {
  const p = await (await L.ctx(b)).newPage();
  await p.goto(`http://127.0.0.1:${port}/`);
  const r = await p.evaluate(async () => {
    const { moments, drift } = await import('/src/flow/replay.js');
    const s = (u, v, trace) => ({ u, v, time: 1, score: 9, trace });
    return { at: moments([{ time: 0.5 }, { time: 1.25 }, {}]), none: drift(s(0.5, 0.5)), still: drift(s(0.5, 0.5, [{ u: 0.5, v: 0.5 }, { u: 0.505, v: 0.5 }])),
      right: drift(s(0.5, 0.5, [{ u: 0.5, v: 0.5 }, { u: 0.55, v: 0.5 }])), down: drift(s(0.5, 0.5, [{ u: 0.5, v: 0.5 }, { u: 0.45, v: 0.55 }])) };
  });
  ok('laiki ir summa no starplaikiem', r.at.join() === '0.5,1.75,1.75', r.at);
  ok('bez ierakstītas kustības neko neizdomā', r.none === null);
  ok('zem 2 mm ir gandrīz nekustējās', r.still.to.length === 0);
  ok('virziens un mm', r.right.to.join() === 'right' && Math.round(r.right.mm) === 9 && r.down.to.join() === 'left,down', r);
}

(async () => {
  const b = await L.launch();
  try { await (grp === 'logika' ? logic(b) : screen(b)); } catch (e) { ok('izpilde', false, e.message); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
