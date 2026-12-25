// Posma 05 vingrinājumi un dueļi no starta līdz rezultātam ar IMITĒTU kameru (nav fiziska lāzera tests).
// Lietojums: node drilli.cjs <ports> <grupa>
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const URL = `http://127.0.0.1:${port}/`;
// Četras lapas blakus.
const PLACES = [0, 1, 2, 3].map((i) => ({ x: 20 + i * 315, y: 60, w: 290 }));

async function open(b, { sheets = 2, vp = { width: 1366, height: 768 }, lang, device } = {}) {
  const c = await L.ctx(b, vp, device);
  await c.addInitScript(() => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'solo', setup: {} })); });
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(URL);
  await p.waitForSelector('#intro', { state: 'detached' });
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [L.sheets.slice(0, sheets), PLACES.slice(0, sheets)]);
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
async function volley(p, shots) { for (const x of shots) await shot(p, ...x); }
async function done(p) {
  await p.waitForSelector('#app[data-drill-done] #drillResult h2', { timeout: 40000 });
  return {
    head: await text(p, '#drillResult h2'),
    big: await p.$('.drill-big') ? await text(p, '.drill-big') : '',
    rows: await p.$$eval('#drillResult tbody tr', (rows) => rows.map((r) => [...r.children].map((c) => c.textContent)))
  };
}
const history = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1') || '{"list":[]}').list);
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);

const G = {
  async grupesana(b) {
    const p = await open(b, { sheets: 1 });
    await begin(p, 'grouping'); await go(p);
    await volley(p, [[0], [0, 10], [0], [0, 0, 10], [0]]);
    const r = await done(p);
    ok('grupēšana: izkliede mm', r.head === 'Grupas izkliede' && /^1[2-6] mm$/.test(r.big), r);
    const kept = await history(p);
    ok('saglabāts vēsturē', kept.length === 1 && kept[0].exercise === 'grouping' && kept[0].shots.length === 5, kept);
    await p.click('#drillResult button.go'); await phase(p, 'go');
    ok('„Vēlreiz” sāk no nulles', (await text(p, '.drill-board li span')).startsWith('0'), await text(p, '.drill-board li span'));
    noErrors(p);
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
    await begin(p, 'memory');
    await p.click('#drillStart'); await phase(p, 'wait');
    const order = (await text(p, '.drill-message')).split('Secība: ')[1].split(' → ');
    await phase(p, 'go'); await settle(p);
    ok('atmiņa: secība pēc signāla nav redzama', !(await text(p, '.drill-message')).includes('→'), await text(p, '.drill-message'));
    for (const name of order) await shot(p, 0, ...spots[name]);
    ok('atmiņa izpildīta', (await done(p)).head === 'Uzdevums izpildīts');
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
    const p = await open(b);
    await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('dryray_settings_v1')); localStorage.setItem('dryray_settings_v1', JSON.stringify({ ...d, role: 'instructor' })); });
    await p.goto(`${URL}#/vingrinajumi`); await p.reload();
    await p.waitForSelector('#exList [data-ex=duel-speed]');
    ok('nodarbībā jaunie veidi ir „Izstrādē” un neaktīvi', await p.isDisabled('#exList [data-ex=duel-speed]') && !!(await p.$('#exList [data-ex=duel-speed] .wip')));
    ok('precizitātes sērijas paliek pieejamas', !(await p.isDisabled('#exList [data-ex=p5]')));
    noErrors(p);
  },
  async valodas(b) {
    for (const vp of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
      for (const lang of ['lv', 'en']) {
        const p = await open(b, { vp, lang });
        const name = `${vp.width} ${lang}`;
        await p.evaluate(() => { location.hash = '#/duelis'; });
        ok(`${name}: „Duelis” rāda septiņus dueļus`, (await p.$$('#exList .ex-card')).length === 7);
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
