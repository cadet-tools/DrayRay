// Posma 05 vingrinājumi un dueļi no starta līdz rezultātam ar IMITĒTU kameru (nav fiziska lāzera tests).
// Lietojums: node drilli.cjs <ports> <grupa>
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const URL = `http://127.0.0.1:${port}/`;
// Četras lapas blakus.
const PLACES = [0, 1, 2, 3].map((i) => ({ x: 20 + i * 315, y: 60, w: 290 }));

// Zonu lapu attēli no īstās drukas lapas (targets/generator.html), lai kamera redz to pašu, ko drukā.
// old: lapa bez piektā (veida) koda, kā to drukāja agrāk.
async function printed(c, id, n, old = false) {
  const p = await c.newPage();
  await p.setViewportSize({ width: 1000, height: 1300 }); // šaurā logā lapa būtu samazināta
  await p.goto(`${URL}targets/generator.html?t=${id}&n=${n}`);
  await p.waitForSelector('.sheet image');
  await p.addStyleTag({ content: `.bar{display:none}${old ? '.sheet>.mwrap:last-child{visibility:hidden}' : ''}` }); // josla citādi aizsedz augšējos marķierus
  await p.waitForTimeout(400);
  const list = [];
  for (const node of await p.$$('.sheet')) list.push(`data:image/png;base64,${(await node.screenshot()).toString('base64')}`);
  await p.close();
  return list;
}
async function open(b, { sheets = 2, art, vp = { width: 1366, height: 768 }, lang, device } = {}) {
  const c = await L.ctx(b, vp, device);
  await c.addInitScript(() => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'solo', setup: {} })); });
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(URL);
  await p.waitForSelector('#intro', { state: 'detached' });
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  const images = art ? await printed(c, art, sheets) : L.sheets.slice(0, sheets);
  await p.bringToFront();
  await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [images, PLACES.slice(0, sheets)]);
  // Signāls vienmēr pēc īsākā brīža, secība un šaujamie — zināmi.
  await p.evaluate(() => { Math.random = () => 0; });
  if (lang) await L.lang(p, lang);
  return p;
}
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
async function begin(p, id, { players, targets, mark } = {}) {
  if (await p.isVisible('#backBtn')) await p.click('#backBtn');
  else await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
  await p.click(`#exList [data-ex=${id}]`);
  const dialog = await p.$('.drill-dialog');
  if (dialog) {
    const groups = await p.$$('.drill-dialog .choices');
    const n = players || targets;
    if (n) await (await groups[0].$(`[data-v="${n}"]`)).click();
    if (mark) await (await groups[groups.length - 1].$(`[data-v="${mark}"]`)).click();
    await p.click('.drill-dialog button[value=ok]');
  }
  await p.click('#safetyOk');
  await p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
}
const phase = (p, name) => p.waitForFunction((x) => document.querySelector('.drill-message')?.dataset.phase === x, name);
// Dzinējs pirmās 200 ms pēc starta šāvienu neskaita (aizsardzības laiks), tāpēc brīdi nogaida.
const settle = (p) => p.waitForTimeout(350);
const go = async (p) => { await p.click('#drillStart'); await phase(p, 'go'); await settle(p); };
// Šāviens k-tajā lapā; dx/dy mm no centra.
const shot = (p, k, dx = 0, dy = 0) => p.evaluate(([n, x, y]) => window.__sim.shot(n, 105 + x, 148.5 + y), [k, dx, dy]);
// Vienlaicīgi punkti divās lapās nav iespējami (viens imitētais punkts), tāpēc šauj pēc kārtas.
// Šāviens lapas koordinātēs (mm).
const at = (p, k, x, y) => shot(p, k, x - 105, y - 148.5);
async function volley(p, shots) { for (const x of shots) await shot(p, ...x); }
// Pēc katra vingrinājuma: katram dalībniekam mērķis ar tik trāpījumiem, cik rindu tabulā, atskaņošana un analīze.
async function fullResult(p) {
  const list = await p.$$eval('#drillResult .drill-target', (all) => all.map((x) => {
    const info = x.nextElementSibling;
    return { drawn: x.getBoundingClientRect().height > 100, dots: x.querySelectorAll('.dt-shot').length, rows: info.querySelectorAll('.drill-shots tbody tr').length, replay: !!info.querySelector('.drill-replay'), facts: info.querySelectorAll('.drill-facts dd').length, none: !!info.querySelector('.hint') };
  }));
  const people = await p.$$eval('#drillResult .drill-table tbody tr', (r) => r.length);
  if (list.length !== people || !list.every((x) => x.drawn && x.dots === x.rows && (x.dots ? x.replay && x.facts : x.none))) ok('pēc vingrinājuma redzams mērķis, atskaņošana un analīze', false, [people, list]);
}
async function done(p) {
  await p.waitForSelector('#app[data-drill-done] #drillResult h2', { timeout: 40000 });
  await fullResult(p);
  return {
    head: await text(p, '#drillResult h2'),
    big: await p.$('.drill-big') ? await text(p, '.drill-big') : '',
    rows: await p.$$eval('#drillResult .drill-table tbody tr', (rows) => rows.map((r) => [...r.children].map((c) => c.textContent)))
  };
}
const fullMix = async (p, dots) => {
  const list = await p.$$eval('#drillResult .drill-review', (all) => all.map((x) => [x.querySelectorAll('.dt-shot').length, x.querySelectorAll('.drill-shots tbody tr').length, !!x.querySelector('.drill-replay')]));
  ok('katrai daļai mērķis, šāvieni un atskaņošana', JSON.stringify(list) === JSON.stringify(dots.map((n) => [n, n, true])), list);
};
const history = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1') || '{"list":[]}').list);
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);

// Vadītāja vide, imitētā kamerā n lapas, vingrinājumu saraksts.
async function leader(p, n) {
  await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('dryray_settings_v1') || '{}'); localStorage.setItem('dryray_settings_v1', JSON.stringify({ ...d, role: 'instructor' })); });
  await p.goto(`${URL}#/vingrinajumi`); await p.reload();
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [L.sheets.slice(0, n), PLACES.slice(0, n)]);
  await p.evaluate(() => { Math.random = () => 0; });
}
const G = {
  async grupesana(b) {
    const p = await open(b, { sheets: 1 });
    await begin(p, 'grouping'); await go(p);
    await volley(p, [[0], [0, 10], [0], [0, 0, 10], [0]]);
    const r = await done(p);
    ok('grupēšana: izkliede mm', r.head === 'Grupas izkliede' && /^1[2-6] mm$/.test(r.big), r);
    const kept = await history(p);
    ok('saglabāts vēsturē', kept.length === 1 && kept[0].exercise === 'grouping' && kept[0].shots.length === 5, kept);
    // Atskaņošana: mērķis rāda pa vienam un beigās atkal visus; „Analizēt” atver kļūdu analīzi.
    await p.screenshot({ path: 'shots/parskats-grupesana.png' });
    await p.click('#drillResult .drill-replay');
    ok('atskaņošana sākas un iezīmē rindu', await p.$eval('#drillResult .dtarget', (e) => e.classList.contains('playing')) && (await p.$$('#drillResult .drill-shots tr.hi')).length === 1);
    await p.waitForFunction(() => !document.querySelector('#drillResult .dtarget.playing'), null, { timeout: 15000 });
    ok('pēc atskaņošanas redzami visi šāvieni', (await p.$$eval('#drillResult .dt-shot', (l) => l.filter((x) => x.style.display !== 'none').length)) === 5);
    await p.click('#drillResult .rp-close');
    await p.click('#drillResult button.analyse');
    await p.screenshot({ path: 'shots/parskats-analize.png' });
    ok('atveras kļūdu analīze', await p.isVisible('.an-dlg[open] .an-target') && !(await p.$('.an-dlg [data-i18n="an.aimed"]')));
    await p.click('.an-close');
    await p.click('#drillResult button.go'); await phase(p, 'go');
    ok('„Vēlreiz” sāk no nulles', (await text(p, '.drill-board li span')).startsWith('0'), await text(p, '.drill-board li span'));
    noErrors(p);
  },
  // Pārskats visiem kataloga vingrinājumiem: abas valodas, viens dalībnieks un vairāki, telefons un dators.
  async parskats(b) {
    for (const [width, height] of [[1366, 768], [390, 844]]) for (const lang of ['lv', 'en']) {
      const p = await open(b, { sheets: 1, vp: { width, height }, lang });
      const bad = await p.evaluate(async () => {
        const { DRILLS } = await import('/src/drills/catalog.js');
        const { plan } = await import('/src/drills/rules.js');
        const { reviewView } = await import('/src/drills/review.js');
        const out = [];
        for (const d of DRILLS) {
          const box = document.createElement('div');
          const shots = Array.from({ length: 6 }, (_, i) => ({ u: 0.45 + i * 0.02, v: 0.7, score: d.sheet ? 1 : 8, time: 1 + i, target: (i % d.targets.count) + 1, trace: [{ u: 0.5, v: 0.7, t: 0 }, { u: 0.52, v: 0.7, t: 0.4 }] }));
          box.append(...reviewView({ drill: d, plan: plan(d, d.targets.count, () => 0.3), shots }));
          const good = box.querySelectorAll('.dt-shot').length === 6 && box.querySelectorAll('.drill-shots tbody tr').length === 6 && box.querySelector('.drill-replay')
            && box.querySelectorAll('.drill-facts dd').length >= 3 && (box.querySelector('button.analyse') || box.querySelector('.drill-info > .hint')) && !!d.sheet === !box.querySelector('.dt-ring') && !/drill\.|undefined|NaN/.test(box.textContent);
          if (!good) out.push(d.id);
        }
        return [DRILLS.length, out];
      });
      ok(`${width} ${lang}: visiem ${bad[0]} vingrinājumiem mērķis, atskaņošana un analīze`, bad[0] >= 35 && !bad[1].length, bad);
      noErrors(p);
      await p.context().close();
    }
  },
  async ieskaite(b) {
    const p = await open(b, { sheets: 1 });
    await begin(p, 'exam', { mark: 90 }); await go(p);
    for (let i = 0; i < 10; i++) await shot(p, 0);
    const r = await done(p);
    ok('ieskaite ar izvēlētu slieksni', r.head === 'Ieskaitīts (vajag 90)' && r.big === '100', r);
    noErrors(p);
  },
  async laiks(b) {
    const p = await open(b, { sheets: 1 });
    await begin(p, 'timed'); await go(p);
    await volley(p, [[0], [0]]);
    const r = await done(p);
    ok('sērija ar laiku beidzas pēc 15 s', r.head === '20 punkti, šāvieni: 2', r);
    noErrors(p);
  },
  async atrums(b) {
    const p = await open(b, { sheets: 1 });
    await begin(p, 'speed'); await go(p);
    for (let i = 0; i < 5; i++) await shot(p, 0);
    const r = await done(p);
    ok('ātrums: laiks līdz 5 trāpījumiem', r.head === 'Laiks' && / s$/.test(r.big), r);
    await begin(p, 'mixed'); await go(p);
    for (let i = 0; i < 5; i++) await shot(p, 0);
    const m = await done(p);
    ok('precizitāte un ātrums: punkti sekundē', m.head === 'Punkti sekundē' && parseFloat(m.big.replace(',', '.')) > 5, m);
    noErrors(p);
  },
  async signals(b) {
    const p = await open(b, { sheets: 1 });
    await begin(p, 'signal');
    await p.click('#drillStart');
    for (let n = 1; n <= 5; n++) {
      await p.waitForFunction((x) => document.querySelector('.drill-message').dataset.phase === 'go' && document.querySelector('.drill-message').textContent.includes(`${x} no 5`), n);
      await shot(p, 0);
    }
    const r = await done(p);
    ok('uz signālu: vidējais laiks no 5 kārtām', r.head === 'Vidējais reakcijas laiks' && / s$/.test(r.big) && r.rows[0].at(-1) === '5/5', r);
    noErrors(p);
  },
  async izvele(b) {
    const p = await open(b, { sheets: 3 });
    await begin(p, 'choice', { targets: 3 }); await go(p);
    const task = await text(p, '.drill-message');
    const wanted = [...task.matchAll(/Mērķis (\d)/g)].map((m) => Number(m[1]));
    ok('pasaka, kurus šaut', wanted.length >= 1 && wanted.length < 3, task);
    const wrong = [1, 2, 3].find((n) => !wanted.includes(n));
    await shot(p, wrong - 1);
    for (const n of wanted) await shot(p, n - 1);
    const r = await done(p);
    ok('šaut/nešaut: kļūda un izpilde', r.head === 'Izpildīts ar kļūdām' && r.rows[0][2] === '1', r);
    noErrors(p);
  },
  async seciba(b) {
    const p = await open(b, { sheets: 3 });
    await begin(p, 'sequence', { targets: 3 }); await go(p);
    const order = [...(await text(p, '.drill-message')).matchAll(/Mērķis (\d)/g)].map((m) => Number(m[1]));
    ok('pasaka secību', order.length === 3, order);
    await shot(p, order[2] - 1);
    for (const n of order) await shot(p, n - 1);
    const r = await done(p);
    ok('secība izpildīta, 1 kļūda', r.head === 'Uzdevums izpildīts' && r.rows[0][1] === '3' && r.rows[0][2] === '1', r);
    noErrors(p);
  },
  async precizitate(b) {
    const p = await open(b);
    await begin(p, 'duel-precision', { players: 2 }); await go(p);
    for (let i = 0; i < 5; i++) await volley(p, [[0, 30], [1]]);
    const r = await done(p);
    ok('precizitātes duelis: uzvar vairāk punktu', r.head === 'Uzvar Dalībnieks 2' && r.rows[1][1] === '50', r);
    const kept = await history(p);
    ok('abu sērijas vēsturē ar kopīgu komplektu', kept.length === 2 && kept[0].set && kept[0].set === kept[1].set, kept);
    await p.click('#backBtn');
    ok('pēc duēļa atgriežas sarakstā', await p.evaluate(() => !document.querySelector('#app').dataset.drill && !document.querySelector('#drillResult')));
    noErrors(p);
  },
  async priekslaicigs(b) {
    const p = await open(b);
    await p.evaluate(() => { Math.random = () => 0.99; }); // signāls pēc ~5 s
    await begin(p, 'duel-speed', { players: 2 });
    await p.click('#drillStart'); await phase(p, 'wait'); await settle(p);
    await shot(p, 0);
    await phase(p, 'between');
    ok('priekšlaicīgs šāviens sāk kārtu no jauna', (await text(p, '.drill-message')).includes('Priekšlaicīgs šāviens (Dalībnieks 1)'), await text(p, '.drill-message'));
    await phase(p, 'wait'); await settle(p); await shot(p, 0);
    await p.waitForFunction(() => document.querySelector('.drill-message').textContent.includes('Atkārtots'));
    ok('atkārtotu neieskaita un kārtu nesāk no jauna', (await text(p, '.drill-board li')).includes('Kārta neskaitās') && await p.$eval('.drill-message', (e) => e.dataset.phase) === 'wait');
    await phase(p, 'go');
    for (let i = 0; i < 3; i++) await volley(p, [[0], [1]]);
    const r = await done(p);
    ok('uzvar otrs; pārkāpējam kārtas nav', r.head === 'Uzvar Dalībnieks 2' && r.rows[0][1] === '0', r);
    noErrors(p);
  },
  async atrums2(b) {
    const p = await open(b);
    await begin(p, 'duel-speed', { players: 2 }); await go(p);
    await volley(p, [[0], [1], [0], [1], [0]]);
    const r = await done(p);
    ok('ātruma duelis: pirmais ar 3 trāpījumiem', r.head === 'Uzvar Dalībnieks 1', r);
    await begin(p, 'duel-mixed', { players: 2 }); await go(p);
    for (let i = 0; i < 5; i++) await volley(p, [[0], [1, 60]]);
    const m = await done(p);
    ok('jauktais duelis', m.head === 'Uzvar Dalībnieks 1', m);
    await begin(p, 'duel-precision', { players: 2 }); await go(p);
    await p.click('#drillStop');
    await phase(p, 'ready');
    ok('„Apturēt” kārtu neieskaita', (await history(p)).length === 4);
    noErrors(p);
  },
  async reakcija(b) {
    const p = await open(b);
    await begin(p, 'duel-reaction', { players: 2 });
    await p.click('#drillStart');
    for (let n = 1; n <= 5; n++) {
      await p.waitForFunction((x) => document.querySelector('.drill-message').dataset.phase === 'go' && document.querySelector('.drill-message').textContent.includes(`${x} no 5`), n);
      await volley(p, n <= 3 ? [[0], [1]] : [[1], [0]]);
    }
    const r = await done(p);
    ok('reakcijas duelis: 3 pret 2 kārtām', r.head === 'Uzvar Dalībnieks 1' && r.rows[0][1] === '3' && r.rows[1][1] === '2', r);
    noErrors(p);
  },
  async secibaduelis(b) {
    const p = await open(b);
    await begin(p, 'duel-sequence', { players: 2 }); await go(p);
    const names = { augša: [0, -40], 'labā puse': [40, 0], apakša: [0, 40], 'kreisā puse': [-40, 0] };
    const order = (await text(p, '.drill-message')).split('Secība: ')[1].split(' → ');
    ok('pasaka zonu secību', order.length === 4 && order.every((x) => names[x]), order);
    for (const zone of order) await shot(p, 1, ...names[zone]);
    const r = await done(p);
    ok('secības duelis: uzvar, kurš izpildīja', r.head === 'Uzvar Dalībnieks 2', r);
    noErrors(p);
  },
  async izslegsana(b) {
    const p = await open(b, { sheets: 3 });
    await begin(p, 'duel-knockout', { players: 3 });
    await p.click('#drillStart');
    const round = async (n) => p.waitForFunction((x) => document.querySelector('.drill-message').dataset.phase === 'go' && document.querySelector('.drill-message').textContent.startsWith(`${x}. kārta`), n);
    await round(1); await volley(p, [[0], [1, 30], [2, 60]]);
    await round(2); await volley(p, [[1], [0, 30]]);
    const r = await done(p);
    ok('izslēgšana: pēdējais palicis uzvar', r.head === 'Uzvar Dalībnieks 2' && r.rows.map((x) => x[1]).join() === '2,1,3', r);
    noErrors(p);
  },
  async neizskirts(b) {
    const p = await open(b);
    await begin(p, 'duel-knockout', { players: 2 });
    await p.click('#drillStart');
    // Neviens nešauj: trīs tukšas kārtas ir neizšķirts.
    const r = await done(p);
    ok('neizšķirts, ja neviens nešauj', r.head === 'Neizšķirts', r);
    noErrors(p);
  },
  async telefons(b) {
    for (const vp of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
      const p = await open(b, { vp, device: { isMobile: true, hasTouch: true } });
      const name = `${vp.width}×${vp.height}`;
      await begin(p, 'duel-precision', { players: 2 });
      const seen = () => p.evaluate(() => ['#drillStart', '.drill-message', '#shooterGrid .shooter canvas.view'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.height > 20 && r.top >= 0 && r.bottom <= window.innerHeight + 1; }));
      ok(`${name}: „Sākt”, paziņojums un kameras attēls redzami uzreiz`, (await seen()).every(Boolean), await seen());
      await p.screenshot({ path: `shots/drilli-telefons-${vp.width}.png` });
      await go(p);
      for (let i = 0; i < 5; i++) await volley(p, [[0, 20], [1]]);
      ok(`${name}: rezultāts`, (await done(p)).head === 'Uzvar Dalībnieks 2');
      await p.screenshot({ path: `shots/drilli-telefons-rez-${vp.width}.png` });
      noErrors(p);
      await p.context().close();
    }
  },
  async vieta(b) {
    const p = await open(b, { sheets: 1 });
    const spots = { augša: [0, -40], 'labā puse': [40, 0], apakša: [0, 40], 'kreisā puse': [-40, 0], centrs: [0, 0] };
    await begin(p, 'call');
    await p.click('#drillStart');
    for (let n = 1; n <= 5; n++) {
      await p.waitForFunction((x) => document.querySelector('.drill-message').dataset.phase === 'go' && document.querySelector('.drill-message').textContent.includes(`${x} no 5`), n);
      await settle(p);
      const want = (await text(p, '.drill-message')).split('Trāpi: ')[1];
      await shot(p, 0, ...spots[want]);
    }
    const r = await done(p);
    ok('nosauktā vieta: 5 no 5', r.rows[0].at(-1) === '5/5', r);
    await begin(p, 'around'); await go(p);
    for (const name of ['augša', 'labā puse', 'apakša', 'kreisā puse', 'centrs']) await shot(p, 0, ...spots[name]);
    ok('pulkstenis izpildīts', (await done(p)).head === 'Uzdevums izpildīts');
    noErrors(p);
  },
  async laiksignals(b) {
    const p = await open(b, { sheets: 1 });
    for (const [id, shots, want] of [['par', 3, /^30 punkti/], ['six', 6, /^Laiks$/], ['shot-clock', 5, /^50 punkti/]]) {
      await begin(p, id); await go(p);
      for (let i = 0; i < shots; i++) await shot(p, 0);
      const r = await done(p);
      ok(`${id} no starta līdz rezultātam`, want.test(r.head), r);
    }
    noErrors(p);
  },
  async serija(b) {
    const p = await open(b, { sheets: 1 });
    await begin(p, 'streak'); await go(p);
    await volley(p, [[0], [0], [0, 60]]);
    const r = await done(p);
    ok('bez kļūdas: 2 pēc kārtas', r.head === 'Šāvieni bez kļūdas' && r.big === '2', r);
    await begin(p, 'countdown'); await go(p);
    for (let i = 0; i < 10; i++) await shot(p, 0);
    ok('101: rāda atlikumu', (await text(p, '.drill-board li span')) === 'Atlikuši 1');
    await shot(p, 0, 80);
    const c = await done(p);
    ok('101: tieši līdz nullei', c.head === 'Laiks', c);
    noErrors(p);
  },
  async duelis101(b) {
    const p = await open(b);
    await begin(p, 'duel-countdown', { players: 2 }); await go(p);
    for (let i = 0; i < 10; i++) await shot(p, 1);
    await shot(p, 1, 80);
    const r = await done(p);
    ok('101 duelis: uzvar, kurš pabeidz', r.head === 'Uzvar Dalībnieks 2' && r.rows[1][1] === '0', r);
    noErrors(p);
  },
  async vaditajs(b) {
    const p = await open(b, { sheets: 2 });
    await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('dryray_settings_v1') || '{}'); localStorage.setItem('dryray_settings_v1', JSON.stringify({ ...d, role: 'instructor' })); });
    await p.goto(`${URL}#/vingrinajumi`); await p.reload();
    await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [L.sheets.slice(0, 2), PLACES.slice(0, 2)]);
    await p.evaluate(() => { Math.random = () => 0; });
    await p.waitForSelector('#exList [data-ex=duel-speed]');
    ok('nodarbībā vingrinājumi ir pieejami', !(await p.isDisabled('#exList [data-ex=duel-speed]')) && !(await p.$('#exList [data-ex] .wip')));
    await p.click('#exList [data-ex=grouping]');
    await p.waitForSelector('#prep [data-pane="shooters"]:not(.hidden)');
    ok('izvēlēts nodarbībai, treniņš vēl nesākas', !(await p.$('#app:not(.hidden) .drill-bar')));
    const start = () => p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
    await L.start(p);
    await start();
    ok('pozīcijas ir dalībnieki', (await p.$$eval('.drill-board li b', (e) => e.map((x) => x.textContent))).join() === 'User A,User B');
    await go(p);
    for (let i = 0; i < 5; i++) { await shot(p, 0); await shot(p, 1, 0, 10); }
    const r = await done(p);
    ok('katram sava rinda rezultātā', r.rows.length === 2 && r.rows[0][0] === 'User A' && r.rows[1][0] === 'User B', r);
    const kept = await history(p);
    ok('vēsturē abi ar vārdu un kopīgu norises numuru', kept.length === 2 && kept.map((x) => x.name).join() === 'User A,User B' && kept.every((x) => x.group && x.exercise === 'grouping' && x.shots.length === 5) && kept[0].set && kept[0].set === kept[1].set, kept.map((x) => [x.name, x.set, x.shots.length]));
    // Ar rindu: šauj tikai tas, kas ir pozīcijā; pēc vingrinājuma sērija ieskaitīta.
    await p.click('#drillResult .drill-lanes');
    await p.evaluate(async () => {
      const l = await import('/src/flow/lesson.js');
      l.openLesson();
      l.addManual({ name: 'Anna', surname: 'Kalna' }, 0, 2);
    });
    await p.waitForFunction(() => [...document.querySelectorAll('.drill-board li b')].map((x) => x.textContent).join() === 'Anna Kalna', null, { timeout: 20000 });
    await start(); await go(p);
    for (let i = 0; i < 5; i++) await shot(p, 0);
    const q = await done(p);
    ok('brīva pozīcija nepiedalās', q.rows.length === 1 && q.rows[0][0] === 'Anna Kalna', q);
    const lane = await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_queue_v1')).lanes[0]);
    ok('rindā sērija ieskaitīta', lane.series === 1 && lane.stage === 'leave', lane);
    ok('vēsturē jaunais ieraksts', (await history(p)).at(-1).name === 'Anna Kalna');
    await p.click('#drillResult .drill-lanes');
    ok('var atbrīvot pozīciju, sākt nav ar ko', await p.isVisible('.shooter .lane-note.leave') && await p.isDisabled('#drillStart'));
    await p.screenshot({ path: 'shots/nodarbiba-vingrinajums.png' });
    noErrors(p);
  },
  async nodarbibasDuelis(b) {
    const p = await open(b, { sheets: 2, lang: 'en' });
    await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('dryray_settings_v1') || '{}'); localStorage.setItem('dryray_settings_v1', JSON.stringify({ ...d, role: 'instructor' })); });
    await p.goto(`${URL}#/vingrinajumi`); await p.reload();
    await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [L.sheets.slice(0, 2), PLACES.slice(0, 2)]);
    await p.evaluate(() => { Math.random = () => 0; });
    await p.click('#exList [data-ex=duel-countdown]');
    ok('dueļa izvēlē vārdus nejautā', !(await p.$('.drill-dialog input')) && !(await p.$('.drill-dialog .choices')));
    await p.click('.drill-dialog button[value=ok]');
    // Izvēle saglabājas pēc dialoga aizvēršanas: treniņu sāk tikai, kad atvērts nākamais solis.
    await p.waitForSelector('#prep [data-pane="shooters"]:not(.hidden)');
    await L.start(p);
    await p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
    await go(p);
    for (let i = 0; i < 10; i++) await shot(p, 1);
    await shot(p, 1, 80);
    const r = await done(p);
    ok('nodarbības duelis: uzvar dalībnieks pozīcijā', r.head === 'User B wins', r);
    noErrors(p);
  },
  async nodarbibasKartas(b) {
    const p = await open(b, { sheets: 2 });
    await leader(p, 2);
    await p.click('#exList [data-ex=signal]');
    await L.start(p);
    await p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
    await p.evaluate(async () => {
      const { boardOf } = await import('/src/flow/boards.js');
      const { Shooter } = await import('/src/shooter.js');
      const up = Shooter.prototype.update;
      Shooter.prototype.update = function () { if (this.index === 1) window.__board = () => boardOf(this, () => true, 'signal'); return up.call(this); };
    });
    await go(p);
    const seen = [];
    for (let i = 0; i < 5; i++) {
      if (i) { await phase(p, 'go'); await settle(p); }
      await shot(p, 0); await shot(p, 1);
      if (i < 4) { await phase(p, 'between'); seen.push(await p.evaluate(() => [window.__board().state, window.__board().count])); }
    }
    await done(p);
    ok('kārtu starpā telefons sēriju vēl nesaglabā, šāvieni krājas', seen.map((x) => x.join()).join(';') === 'running,1;running,2;running,3;running,4', seen);
    const end = await p.evaluate(() => [window.__board().state, window.__board().count]);
    ok('beigās telefonā visi 5 šāvieni', end.join() === 'stopped,5', end);
    const kept = await history(p);
    ok('vēsturē abiem 5 kārtu šāvieni', kept.length === 2 && kept.every((x) => x.shots.length === 5), kept.map((x) => x.shots.length));
    noErrors(p);
  },
  async nodarbibasMerki(b) {
    const p = await open(b, { sheets: 3 });
    await leader(p, 3);
    await p.click('#exList [data-ex=sequence]');
    ok('dialogs pasaka, ka vajag vairākus mērķus', /3/.test(await text(p, '.drill-dialog')));
    await p.click('.drill-dialog button[value=ok]');
    await p.click('#shooterChooser [data-n="1"]');
    await L.start(p);
    await p.waitForSelector('.details-toggle', { state: 'visible', timeout: 30000 });
    await p.waitForFunction(() => /3/.test(document.querySelector('.drill-message')?.textContent || ''), null, { timeout: 30000 });
    ok('ar vienu mērķi sākt nevar', await p.isDisabled('#drillStart'));
    await p.click('.shooter .details-toggle');
    await p.click('.shooter .multi-check input');
    await p.click('.shooter .multi-box [data-t="1"]');
    await p.click('.shooter .multi-box [data-t="2"]');
    await p.click('.shooter .details-close');
    await p.waitForFunction(() => !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
    await go(p);
    const order = (await text(p, '.drill-message')).match(/\d+/g).map(Number);
    for (const n of order) await shot(p, n - 1);
    const r = await done(p);
    const kept = await history(p);
    ok('secība pozīcijā ar 3 mērķiem, vēsturē mērķu numuri', order.length === 3 && kept.length === 1 && kept[0].shots.map((x) => x.target).join() === order.join(), [order, r, kept[0]?.shots]);
    noErrors(p);
  },
  async zonas(b) {
    const p = await open(b, { sheets: 1, art: 'silhouette-zones' });
    await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
    await p.click('#exList [data-ex=zones]');
    ok('dialogs pasaka, kura lapa jāizdrukā', /Siluets ar A, C, D zonām/.test(await text(p, '.drill-sheet')) && /t=silhouette-zones&n=1/.test(await p.$eval('.drill-sheet a', (a) => a.href)), await text(p, '.drill-sheet'));
    await p.click('.drill-dialog button[value=ok]'); await p.click('#safetyOk');
    await p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
    await go(p);
    await p.click('#feedHead [data-feed=graphic]');
    await p.waitForSelector('.live-target:not(.hidden) polygon');
    ok('„Grafiskais” rāda to pašu lapu', !(await p.$('.live-target:not(.hidden) .dt-ring')));
    for (const [x, y] of [[105, 180], [68, 167], [43, 167], [105, 80], [20, 100]]) await at(p, 0, x, y);
    await p.screenshot({ path: 'shots/zonas-rezultats-gaida.png' });
    const r = await done(p);
    ok('punkti pēc zonām: A 5, C 3, D 1, galvas A 5, garām 0', r.head === '14 punkti, šāvieni: 5', r);
    ok('vēsturē zonu punkti', (await history(p))[0].shots.map((x) => x.score).join() === '5,3,1,5,0');
    await p.screenshot({ path: 'shots/zonas-rezultats.png', fullPage: true });
    await p.evaluate(() => { location.hash = '#/progress'; });
    await p.click('.hist-item');
    await p.waitForSelector('.hist-view svg.dtarget polygon');
    ok('vēsture rāda lapas zīmējumu un 14 no 25', (await text(p, '.hist-head b')) === '14 / 25', await text(p, '.hist-head b'));
    await p.locator('.hist-view').screenshot({ path: 'shots/zonas-vesture.png' });
    noErrors(p);
  },
  async kvalifikacija(b) {
    const p = await open(b, { sheets: 1, art: 'qualification' });
    await begin(p, 'qualification', { mark: 35 }); await go(p);
    for (let i = 0; i < 10; i++) await at(p, 0, i % 2 ? 105 : 110, i % 2 ? 180 : 80);
    const r = await done(p);
    ok('kvalifikācija: 50 punkti, ieskaitīts', r.head === 'Ieskaitīts (vajag 35)' && r.big === '50', r);
    noErrors(p);
  },
  async apli(b) {
    const p = await open(b, { sheets: 1, art: 'silhouette-circles' });
    await begin(p, 'circles'); await go(p);
    for (const [x, y] of [[105, 152], [105, 80], [70, 180], [45, 190], [105, 152]]) await at(p, 0, x, y);
    ok('apļi uz silueta: 5+5+3+1+5', (await done(p)).head === '19 punkti, šāvieni: 5');
    await begin(p, 'double-head'); await go(p);
    ok('pasaka secību ar vietu nosaukumiem', (await text(p, '.drill-message')).includes('Secība: krūtis → krūtis → galva'), await text(p, '.drill-message'));
    for (const [x, y] of [[105, 80], [105, 152], [110, 152], [105, 80]]) await at(p, 0, x, y);
    const r = await done(p);
    ok('2 krūtīs, 1 galvā: izpildīts, 1 kļūda', r.head === 'Uzdevums izpildīts' && r.rows[0][2] === '1', r);
    noErrors(p);
  },
  async siluetuduelis(b) {
    const p = await open(b, { art: 'silhouette-circles' });
    await begin(p, 'duel-double', { players: 2 }); await go(p);
    for (const [x, y] of [[105, 152], [105, 152], [105, 80]]) await at(p, 1, x, y);
    ok('silueta duelis: uzvar, kurš izpildīja', (await done(p)).head === 'Uzvar Dalībnieks 2');
    noErrors(p);
  },
  async kilnieks(b) {
    const p = await open(b, { sheets: 1, art: 'hostage' });
    await begin(p, 'hostage');
    await p.evaluate(() => { document.querySelector('#app').dataset.feed = 'graphic'; });
    await go(p);
    ok('uzbrucējs iekrāsots, ķīlnieks nav', (await p.$$('.live-target:not(.hidden) .dt-mark')).length === 2 && await p.$eval('.live-target:not(.hidden) .dt-tint', (n) => getComputedStyle(n).fill) === 'none');
    for (const [x, y] of [[80, 97], [132, 111], [68, 160]]) await at(p, 0, x, y);
    const r = await done(p);
    ok('ķīlnieks: trāpījums ķīlniekā ir rezultātā', r.head === 'Trāpīts ķīlniekā: 1' && r.rows[0][1] === '10' && r.rows[0][2] === '1', r);
    await p.screenshot({ path: 'shots/kilnieks.png', fullPage: true });
    await begin(p, 'hostage-head');
    await p.click('#drillStart');
    for (let n = 1; n <= 5; n++) {
      await p.waitForFunction((x) => document.querySelector('.drill-message').dataset.phase === 'go' && document.querySelector('.drill-message').textContent.includes(`${x} no 5`), n);
      await settle(p);
      await at(p, 0, 80, 97);
    }
    const h = await done(p);
    ok('ķīlnieks, galva: 5 no 5', h.rows[0].at(-1) === '5/5', h);
    noErrors(p);
  },
  async kilniekaduelis(b) {
    const p = await open(b, { art: 'hostage' });
    await begin(p, 'duel-hostage', { players: 2 }); await go(p);
    for (let i = 0; i < 3; i++) { await at(p, 0, i ? 80 : 132, i ? 97 : 111); await at(p, 1, 60, 230); }
    ok('ķīlnieka duelis: uzvar, kurš netrāpīja ķīlniekā', (await done(p)).head === 'Uzvar Dalībnieks 2');
    noErrors(p);
  },
  async galva(b) {
    const p = await open(b, { sheets: 1, art: 'silhouette-zones' });
    await begin(p, 'head-only');
    await p.click('#drillStart');
    for (let n = 1; n <= 5; n++) {
      await p.waitForFunction((x) => document.querySelector('.drill-message').dataset.phase === 'go' && document.querySelector('.drill-message').textContent.includes(`${x} no 5`), n);
      await settle(p);
      await at(p, 0, 105, n === 5 ? 180 : 80);
    }
    const r = await done(p);
    ok('galva pēc signāla: 4 no 5', r.rows[0].at(-1) === '4/5', r);
    noErrors(p);
  },
  async figuras(b) {
    const { SHEETS } = await import('../../app/src/targets/catalog.js');
    const zones = SHEETS.find((s) => s.id === 'shapes').zones;
    const mm = (z) => { const u = z.cx ?? (z.x !== undefined ? z.x + z.w / 2 : z.points.reduce((s, q) => s + q[0], 0) / z.points.length); const v = z.cy ?? (z.y !== undefined ? z.y + z.h / 2 : z.points.reduce((s, q) => s + q[1], 0) / z.points.length); return [12 + u * 186, 12 + v * 186]; };
    const shade = { tumšie: 'dark', gaišie: 'light' };
    const kind = { apļi: 'circle', kvadrāti: 'square', sešstūri: 'hexagon' };
    const p = await open(b, { sheets: 1, art: 'shapes' });
    await begin(p, 'find'); await go(p);
    const task = (await text(p, '.drill-message')).split('Trāpi: ')[1];
    const words = task.split(' ');
    const wanted = zones.filter((z) => z.color === shade[words[0]] && (kind[words[1]] ? z.kind === kind[words[1]] : z.number === Number(words.at(-1))));
    ok('pasaka, ko meklēt', wanted.length === 3, task);
    for (const z of wanted) await at(p, 0, ...mm(z));
    ok('atrodi un trāpi: izpildīts bez kļūdām', (await done(p)).head === 'Uzdevums izpildīts');
    await begin(p, 'shape-order'); await go(p);
    const names = { aplis: 'circle', kvadrāts: 'square', sešstūris: 'hexagon' };
    const order = (await text(p, '.drill-message')).split('Secība: ')[1].split(' → ');
    for (const name of order) await at(p, 0, ...mm(zones.find((z) => z.kind === names[name])));
    ok('figūru secība izpildīta', (await done(p)).head === 'Uzdevums izpildīts', order);
    noErrors(p);
  },
  async atmina(b) {
    const { SHEETS } = await import('../../app/src/targets/catalog.js');
    const zones = SHEETS.find((s) => s.id === 'shapes').zones;
    const mm = (z) => { const [u, v] = z.points ? [z.points.reduce((s, q) => s + q[0], 0) / z.points.length, z.points.reduce((s, q) => s + q[1], 0) / z.points.length] : z.shape === 'rect' ? [z.x + z.w / 2, z.y + z.h / 2] : [z.cx, z.cy]; return [12 + u * 186, 12 + v * 186]; };
    const p = await open(b, { sheets: 1, art: 'shapes' });
    // Iekrāsotās figūras pēc grafiskā mērķa daudzstūru centriem.
    const shown = () => p.$$eval('.live-target:not(.hidden) .dt-mark', (l) => l.map((n) => { const q = n.getAttribute('points').split(' ').map((s) => s.split(',').map(Number)); return [q.reduce((s, x) => s + x[0], 0) / q.length, q.reduce((s, x) => s + x[1], 0) / q.length]; }));
    const zoneOf = ([x, y]) => zones.map((z) => { const [mx, my] = mm(z); return { z, d: Math.hypot((mx - 105) / 186 * 1000 + 500 - x, (my - 148.5) / 186 * 1000 + 500 - y) }; }).sort((a, c) => a.d - c.d)[0];
    await begin(p, 'memory');
    await p.evaluate(() => { document.querySelector('#app').dataset.feed = 'graphic'; });
    await p.click('#drillStart'); await phase(p, 'wait');
    await p.waitForSelector('.live-target:not(.hidden) .dt-mark');
    const marked = (await shown()).map(zoneOf);
    ok('pirms signāla iekrāsotas trīs figūras', marked.length === 3 && marked.every((m) => m.d < 10), marked);
    ok('pirms signāla logs neteic „Šauj!”', (await text(p, '.shooter .phase')) === 'Gaidi signālu', await text(p, '.shooter .phase'));
    const tint = () => p.$eval('.live-target:not(.hidden) .dt-tint', (n) => getComputedStyle(n).fill);
    ok('visa lapa iekrāsota tāpat kā kameras attēlā', (await tint()) === 'rgba(40, 130, 255, 0.22)', await tint());
    await phase(p, 'go'); await settle(p);
    ok('signāla brīdī iekrāsojums pazūd', (await shown()).length === 0);
    ok('lapa paliek iekrāsota arī pēc signāla', (await tint()) === 'rgba(40, 130, 255, 0.22)');
    await at(p, 0, ...mm(marked[2].z));
    await p.waitForSelector('.dt-mark.done');
    ok('trāpītā figūra ir zaļa', (await shown()).length === 1);
    for (const m of marked.slice(0, 2)) await at(p, 0, ...mm(m.z));
    ok('atmiņa izpildīta jebkurā secībā', (await done(p)).head === 'Uzdevums izpildīts');
    noErrors(p);
  },
  // Katram vingrinājumam sava lapa: ar citu sākt nevar; ja kamerā ir arī derīgā, logs to paņem pats.
  // Studio saliktais jauktais: gredzeni un figūras, punkti katrai lapai un kopā, rezultāts, vēsture.
  async jauktais(b) {
    for (const [width, height] of [[1366, 768], [390, 844]]) {
      const p = await open(b, { sheets: 2, vp: { width, height } });
      const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
      const shapes = (await printed(p.context(), 'shapes', 2))[1];
      await p.bringToFront();
      // Lapas ir otrādi: Mērķis 1 ir figūras, Mērķis 2 ir gredzeni; logiem tās jāsamaina pašiem.
      const shapes1 = (await printed(p.context(), 'shapes', 1))[0];
      await p.bringToFront();
      const swapped = width > 600;
      await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [swapped ? [shapes1, L.sheets[1]] : [L.sheets[0], shapes], PLACES.slice(0, 2)]);
      const [rings, figures] = swapped ? [1, 0] : [0, 1];
      await p.evaluate(() => { location.hash = '#/studio'; });
      await p.click('.studio [data-key=sc-mix]');
      ok(`${width}: paraugā ir gredzeni un figūras`, (await p.$$('.mix-part')).length === 2 && await p.inputValue('[data-key=mix-exercise1]') === 'find');
      await p.fill('[data-key=sc-name]', 'Gredzeni un atmiņa');
      await p.fill('[data-key=mix-shots0]', '3'); await p.press('[data-key=mix-shots0]', 'Tab');
      await p.selectOption('[data-key=mix-exercise1]', 'memory');
      await p.selectOption('[data-key=mix-points1]', '5');
      await p.click('[data-key=mix-add]');
      ok(`${width}: pievieno trešo daļu`, (await p.$$('.mix-part')).length === 3);
      await p.click('[data-key=mix-drop2]');
      ok(`${width}: redaktors ietilpst platumā`, await fits());
      await p.screenshot({ path: `shots/jauktais-redaktors-${width}.png`, fullPage: true });
      await p.click('[data-key=sc-save]');
      ok(`${width}: priekšskatījums pasaka sastāvu un režīmus`, (await text(p, '.sc-contents, .sc-preview')).includes('5 p. par pareizu') && await p.$('.sc-compat li[data-mode=leader].yes') && await p.$('.sc-compat li[data-mode=solo].yes'));
      await p.screenshot({ path: `shots/jauktais-studio-${width}.png`, fullPage: true });
      await p.click('[data-key=sc-use]');
      await p.click('#safetyOk');
      await p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 40000 });
      ok(`${width}: katram logam sava lapa`, (await p.$$eval('.target-select', (l) => l.slice(0, 2).map((x) => x.value))).join() === `${rings},${figures}`, await p.$$eval('.target-select', (l) => l.map((x) => x.value)));
      await go(p);
      const want = await p.evaluate(async () => (await import('/src/targets/catalog.js')).sheetById('shapes').zones.filter((z) => !z.noShoot).map((z) => z));
      const order = await p.evaluate(async () => { const { plan } = await import('/src/drills/rules.js'); const { drill } = await import('/src/drills/catalog.js'); return plan(drill('memory'), 1, () => 0).zones; });
      const mid = (id) => { const z = want.find((x) => x.id === id); const [u, v] = z.shape === 'circle' ? [z.cx, z.cy] : z.shape === 'rect' ? [z.x + z.w / 2, z.y + z.h / 2] : [z.points.reduce((a, q) => a + q[0], 0) / z.points.length, z.points.reduce((a, q) => a + q[1], 0) / z.points.length]; return [12 + u * 186, 12 + v * 186]; };
      await shot(p, rings);
      await at(p, figures, ...mid(order[0]));
      await shot(p, rings, 0, 12);
      await at(p, figures, ...mid(want.find((z) => !order.includes(z.id)).id));
      await p.waitForFunction(() => /^5 /.test(document.querySelector('.drill-board [data-part="2"] span').textContent));
      await p.screenshot({ path: `shots/jauktais-norise-${width}.png` });
      ok(`${width}: norisē ietilpst platumā`, await fits());
      await at(p, figures, ...mid(order[1]));
      await at(p, figures, ...mid(order[2]));
      await shot(p, rings);
      await p.waitForSelector('#app[data-drill-done] #drillResult h2', { timeout: 40000 });
      const rows = await p.$$eval('.mix-table tr', (l) => l.map((r) => [...r.children].map((c) => c.textContent)));
      const ringPoints = Number(rows[1][2].split(' /')[0]);
      ok(`${width}: punkti katrai lapai un kopā`, ringPoints >= 27 && ringPoints <= 30 && rows[2][2] === '15 / 15' && rows[2][4] === '1' && await text(p, '.drill-big') === `${ringPoints + 15} / 45`, rows);
      await fullMix(p, [3, 4]);
      ok(`${width}: rezultāts ietilpst platumā`, await fits());
      await p.screenshot({ path: `shots/jauktais-rezultats-${width}.png` });
      const kept = await history(p);
      ok(`${width}: vēsturē viens ieraksts ar daļām`, kept.length === 1 && kept[0].exercise === 'mix' && kept[0].mix.name === 'Gredzeni un atmiņa' && kept[0].total === ringPoints + 15 && kept[0].scenarioId && kept[0].shots.every((s) => s.part), kept);
      await p.click('#drillResult [data-route=studio]');
      await p.waitForSelector('.studio [data-key=sc-use]');
      await p.evaluate(() => { location.hash = '#/progress'; });
      await p.click('.hist-item');
      ok(`${width}: vēsturē katrai daļai savs mērķis`, (await p.$$eval('.hist-mix figure', (l) => l.map((f) => f.querySelectorAll('.dt-shot').length))).join() === '3,4' && (await text(p, '.hist-head b')) === `${ringPoints + 15} / 45`);
      await p.screenshot({ path: `shots/jauktais-vesture-${width}.png` });
      noErrors(p);
      await p.context().close();
    }
  },
  // Pēc kārtas: viena gredzenu lapa divām daļām, trešā daļa ar laika limitu; angliski.
  async jauktaisKartas(b) {
    const p = await open(b, { sheets: 1, lang: 'en' });
    await p.evaluate(async () => {
      const m = await import('/src/scenarios/store.js');
      m.put(m.clean({ name: 'Two in a row', exercise: 'mix', mix: { order: 'turns', parts: [{ exercise: 'custom', shots: 2 }, { exercise: 'speed', shots: 2 }, { exercise: 'custom', shots: 5, seconds: 2 }] } }));
      location.hash = '#/studio';
    });
    await p.locator('.sc-card', { hasText: 'Two in a row' }).click();
    ok('angļu priekšskatījumā nav latviešu burtu', !/[āčēģīķļņšūž]/i.test(await text(p, '.sc-preview')), await text(p, '.sc-preview'));
    await p.click('[data-key=sc-use]'); await p.click('#safetyOk');
    await p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 40000 });
    ok('vienai lapai viens logs', (await p.$$('#shooterGrid .shooter')).length === 1);
    await p.click('#drillStart'); await phase(p, 'go'); await settle(p);
    ok('pasaka, kura daļa tagad', (await text(p, '.drill-message')).startsWith('Now 1. Precision 2'), await text(p, '.drill-message'));
    await volley(p, [[0], [0]]);
    await p.waitForFunction(() => document.querySelector('.drill-message').textContent.startsWith('Now 2. Speed'));
    await volley(p, [[0], [0]]);
    await p.waitForSelector('#app[data-drill-done] #drillResult h2', { timeout: 15000 });
    const rows = await p.$$eval('.mix-table tbody tr', (l) => l.map((r) => [...r.children].map((c) => c.textContent)));
    ok('daļas beidzas pēc kārtas, trešā ar laiku', rows.map((r) => r[3]).join() === '2 / 2,2 / 2,0 / 0' && rows[2][2] === '0 / 50', rows);
    ok('pārtrauc un sāk vēlreiz no nulles', await (async () => { await p.click('#drillResult button.go'); await phase(p, 'go'); return (await text(p, '.drill-board [data-part="1"] span')) .startsWith('0 /'); })());
    await p.click('#drillStop'); await phase(p, 'ready');
    noErrors(p);
  },
  async nepareizaLapa(b) {
    const p = await open(b, { sheets: 1 });
    const c = p.context();
    const [shapes, shapes2] = await printed(c, 'shapes', 2);
    await p.bringToFront();
    await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
    await p.click('#exList [data-ex=memory]');
    await p.click('.drill-dialog button[value=ok]');
    await p.click('#safetyOk');
    await p.waitForSelector('.view-target > .view-alert:not(.hidden) [data-art=wrong]', { timeout: 30000 });
    const note = await text(p, '.view-target > .view-alert .va-hint');
    ok('nosauc redzamo un vajadzīgo lapu', note.includes('Gredzenu mērķis') && note.includes('Figūras un cipari'), note);
    ok('sākt nevar', await p.isDisabled('#drillStart'));
    await p.keyboard.press('Space'); await p.waitForTimeout(300);
    ok('arī ar taustiņu nesākas', (await p.getAttribute('.drill-message', 'data-phase')) === 'ready');
    await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [[L.sheets[0], shapes2], PLACES.slice(0, 2)]);
    await p.waitForFunction(() => document.querySelector('.target-select').value === '1' && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
    ok('blakus esošo derīgo lapu izvēlas pats', await p.isHidden('.view-target > .view-alert [data-art=wrong]'));
    // Precizitātes sērija ar figūru lapu.
    await p.click('#backBtn');
    await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [[shapes], PLACES.slice(0, 1)]);
    await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
    await p.click('#exList [data-ex=p5]');
    if (await p.isVisible('#safetyOk')) await p.click('#safetyOk');
    await p.waitForSelector('.view-target > .view-alert:not(.hidden) [data-art=wrong]', { timeout: 30000 });
    ok('precizitātes sēriju ar figūru lapu sākt nevar', await p.isDisabled('#soloStart'));
    await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [L.sheets.slice(0, 1), PLACES.slice(0, 1)]);
    await p.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 30000 });
    ok('ar gredzenu lapu var sākt', await p.isHidden('.view-target > .view-alert [data-art=wrong]'));
    noErrors(p);
  },
  // Divas lapas ar vienu numuru: paņem vingrinājumam derīgo; ja der abas, sākt nevar. L.sheets ir agrāk drukātas lapas bez veida koda.
  async viensNumurs(b) {
    const p = await open(b, { sheets: 1 });
    const c = p.context(), old = L.sheets[0];
    const [shapes] = await printed(c, 'shapes', 1), [fresh] = await printed(c, 'rings', 1), [oldShapes] = await printed(c, 'shapes', 1, true);
    await p.bringToFront();
    const show = (...list) => p.evaluate(([u, pos]) => window.__sim.load(u, pos), [list, PLACES.slice(0, list.length)]);
    await p.evaluate(async () => { const { Shooter } = await import('./src/shooter.js'), up = Shooter.prototype.update; Shooter.prototype.update = function () { window.__s = this; return up.call(this); }; });
    // Loga mērķa centrs kadra daļās.
    const centre = () => p.evaluate(async () => { const { applyHomography } = await import('./src/homography.js'); const s = window.__s; return s?.Hinv ? applyHomography(s.Hinv, 0.5, 273 / 372).x : -1; });
    const inPlace = async (k) => Math.abs(await centre() - (PLACES[k].x + PLACES[k].w / 2) / 1280) < 0.02;
    const pick = async (id) => {
      if (await p.isVisible('#backBtn')) await p.click('#backBtn');
      await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
      await p.click(`#exList [data-ex=${id}]`);
      if (await p.isVisible('.drill-dialog button[value=ok]')) await p.click('.drill-dialog button[value=ok]');
      await p.waitForTimeout(800);
      if (await p.isVisible('#safetyOk')) await p.click('#safetyOk');
    };
    const ready = (id) => p.waitForFunction((q) => document.querySelector(q)?.disabled === false, id === 'memory' ? '#drillStart' : '#soloStart', { timeout: 30000 }).then(() => true, () => false);
    for (const [name, first, second] of [['vecas lapas', old, oldShapes], ['vecā un jaunā', old, shapes], ['jaunas lapas', fresh, shapes]]) {
      for (const [id, k] of [['p5', 0], ['memory', 1]]) {
        await show(first, second);
        await pick(id);
        ok(`${name}, ${id}: var sākt`, await ready(id));
        for (let i = 0; i < 20 && !(await inPlace(k)); i++) await p.waitForTimeout(300);
        await p.waitForTimeout(1500);
        ok(`${name}, ${id}: mērķis ir uz derīgās lapas`, await inPlace(k) && await p.evaluate(() => window.__s.twinTarget) === null, await centre());
      }
    }
    // „Atmiņā” derīgā lapa ir otrā: ja to aizsedz, logs nepāriet uz pirmo lapu ar to pašu numuru.
    await p.evaluate(() => { window.__sim.pos = [window.__sim.pos[0], { ...window.__sim.pos[1], y: 3000 }]; });
    await p.waitForTimeout(4000);
    ok('derīgā aizsegta: otru lapu neņem', await inPlace(1) && await p.isDisabled('#drillStart'), await centre());
    for (const id of ['p5', 'free']) {
      await show(old);
      await pick(id);
      ok(`${id}: ar vienu lapu var sākt`, await ready(id));
      await show(old, id === 'p5' ? fresh : shapes);
      await p.waitForFunction(() => document.querySelector('#soloStart').textContent.trim() === 'Divām lapām ir viens numurs', null, { timeout: 30000 });
      const twin = await p.evaluate(() => [window.__s.twinTarget, window.__s.twinPrint]);
      ok(`${id}: der abas, tāpēc sākt nevar; zināms numurs un druka ar brīvu`, twin[0] === 1 && /from=2&/.test(twin[1]) && await p.isDisabled('#soloStart'), twin);
      await show(old);
      ok(`${id}: ar vienu lapu atkal var sākt`, await ready(id) && await p.evaluate(() => window.__s.twinTarget) === null);
    }
    noErrors(p);
  },
  // Druka piedāvā nākamo numuru 1–8.
  async drukasNumurs(b) {
    const c = await L.ctx(b, { width: 1366, height: 900 }), p = await c.newPage();
    const numbers = () => p.$$eval('.sheet .sh-title', (l) => l.map((n) => n.textContent.trim().slice(-1)).join());
    const pages = async (q) => { await p.goto(`${URL}targets/generator.html?${q}`); await p.waitForSelector('.sheet'); return numbers(); };
    const print = () => p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    ok('pirmā lapa ir 1', (await pages('t=rings&n=1')) === '1'); await print();
    ok('nākamā cita veida lapa ir 2', (await pages('t=shapes&n=1')) === '2'); await print();
    ok('vairākas lapas turpina', (await pages('t=rings&n=4')) === '3,4,5,6'); await print();
    ok('pēc 8 atkal no 1', (await pages('t=dots&n=3')) === '7,8,1');
    await p.selectOption('#fromPick', '5');
    ok('numuru var izvēlēties pats', (await numbers()) === '5,6,7');
    ok('norādīts numurs paliek', (await pages('t=rings&n=1&from=4')) === '4');
    ok('uz lapas pieci kodi', (await p.$$('.sheet .mwrap svg')).length === 5);
    await p.setViewportSize({ width: 390, height: 844 }); await pages('t=rings&n=1');
    ok('šaurā logā ietilpst', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.screenshot({ path: 'shots/druka-numurs-390.png' });
  },
  async apluseciba(b) {
    const DOTS = [[105, 74], [55, 121], [105, 121], [155, 121], [55, 168], [105, 168], [155, 168], [55, 215], [105, 215], [155, 215]];
    const p = await open(b, { sheets: 1, art: 'dots' });
    await begin(p, 'dots'); await go(p);
    for (const q of DOTS) await at(p, 0, ...q);
    ok('desmit apļi pēc kārtas', (await done(p)).head === 'Uzdevums izpildīts');
    await begin(p, 'random-dots'); await go(p);
    const order = (await text(p, '.drill-message')).split('Secība: ')[1].split(' → ').map(Number);
    for (const n of order) await at(p, 0, ...DOTS[n - 1]);
    ok('pieci nosaukti apļi', order.length === 5 && (await done(p)).head === 'Uzdevums izpildīts', order);
    noErrors(p);
  },
  async sektori(b) {
    // Cipara sektora vidus: rādiuss 30 mm (vienkāršs), 50,5 mm (trīskāršs).
    const RING = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
    const spot = (n, r = 30) => { const a = (RING.indexOf(n) * 18 * Math.PI) / 180; return [105 + r * Math.sin(a), 148.5 - r * Math.cos(a)]; };
    const p = await open(b, { sheets: 1, art: 'sectors' });
    await begin(p, 'sectors'); await go(p);
    for (const n of [1, 2, 3, 4, 5]) await at(p, 0, ...spot(n));
    ok('ap disku: 1–5', (await done(p)).head === 'Uzdevums izpildīts');
    await begin(p, 'countdown-301'); await go(p);
    for (let i = 0; i < 5; i++) await at(p, 0, ...spot(20, 50.5));
    ok('301: trīskāršais 20 ir 60', (await text(p, '.drill-board li span')) === 'Atlikuši 1', await text(p, '.drill-board li span'));
    await at(p, 0, ...spot(1));
    ok('301: tieši līdz nullei', (await done(p)).head === 'Laiks');
    await p.screenshot({ path: 'shots/sektori.png', fullPage: true });
    noErrors(p);
  },
  async duelis301(b) {
    const p = await open(b, { art: 'sectors' });
    await begin(p, 'duel-301', { players: 2 }); await go(p);
    for (let i = 0; i < 5; i++) await at(p, 1, 105, 98);
    await at(p, 1, 114.3, 120);
    ok('301 duelis: uzvar, kurš pabeidz', (await done(p)).head === 'Uzvar Dalībnieks 2');
    noErrors(p);
  },
  async lapas(b) {
    for (const vp of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
      for (const lang of ['lv', 'en']) {
        const p = await open(b, { sheets: 1, art: 'hostage', vp, lang });
        const name = `${vp.width} ${lang}`;
        const wide = () => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
        ok(`${name}: saraksts neiet pāri malai`, await wide() <= 0, await wide());
        await p.click('#exList [data-ex=hostage]');
        ok(`${name}: dialogā lapas nosaukums`, /Ķīlnieks|Hostage/.test(await text(p, '.drill-sheet p')));
        await p.screenshot({ path: `shots/lapa-dialogs-${vp.width}-${lang}.png` });
        await p.click('.drill-dialog button[value=ok]'); await p.click('#safetyOk');
        await p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
        await go(p);
        await at(p, 0, 80, 97);
        await p.screenshot({ path: `shots/lapa-norise-${vp.width}-${lang}.png` });
        for (const [x, y] of [[132, 111], [68, 160]]) await at(p, 0, x, y);
        await done(p);
        ok(`${name}: rezultāts neiet pāri malai`, await wide() <= 0, await wide());
        await p.screenshot({ path: `shots/lapa-rezultats-${vp.width}-${lang}.png`, fullPage: true });
        noErrors(p);
        await p.context().close();
      }
    }
  },
  async valodas(b) {
    for (const vp of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
      for (const lang of ['lv', 'en']) {
        const p = await open(b, { vp, lang });
        const name = `${vp.width} ${lang}`;
        await p.evaluate(() => { location.hash = '#/duelis'; });
        ok(`${name}: „Duelis” rāda desmit dueļus`, (await p.$$('#exList .ex-card')).length === 10);
        ok(`${name}: katrai kartītei lapas attēls un nosaukums`, await p.$$eval('#exList .ex-card', (l) => l.every((c) => c.querySelector('.ex-sheet')?.naturalWidth > 0 && /^(Lapa|Sheet): 2 × /.test(c.querySelector('.ex-needs').textContent))));
        const wide = () => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        ok(`${name}: saraksts neiet pāri malai`, await wide() <= 0, await wide());
        await p.screenshot({ path: `shots/drilli-saraksts-${vp.width}-${lang}.png` });
        await begin(p, 'duel-precision', { players: 2 });
        ok(`${name}: treniņā neiet pāri malai`, await wide() <= 0, await wide());
        await p.screenshot({ path: `shots/drilli-gatavs-${vp.width}-${lang}.png` });
        await go(p);
        for (let i = 0; i < 5; i++) await volley(p, [[0, 20], [1]]);
        const r = await done(p);
        ok(`${name}: rezultāts izvēlētajā valodā`, r.head === (lang === 'lv' ? 'Uzvar Dalībnieks 2' : 'Participant 2 wins'), r);
        ok(`${name}: rezultāts neiet pāri malai`, await wide() <= 0, await wide());
        await p.screenshot({ path: `shots/drilli-rezultats-${vp.width}-${lang}.png` });
        noErrors(p);
        await p.context().close();
      }
    }
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { ok('izpilde', false, e.message.split('\n').slice(0, 3).join(' ')); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
