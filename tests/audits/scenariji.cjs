// Studio scenārijs no bibliotēkas līdz rezultātam ar IMITĒTU kameru (nav fiziska lāzera tests).
// Lietojums: node scenariji.cjs <ports> <grupa>
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const URL = `http://127.0.0.1:${port}/`;
const PLACES = [0, 1, 2, 3].map((i) => ({ x: 20 + i * 315, y: 60, w: 290 }));
const WIDE = { width: 1366, height: 768 }, SMALL = { width: 390, height: 844 };

// scenarios: saglabātie scenāriji; vide un iestatījumi pirms programmas atvēršanas.
async function open(b, { role = 'solo', vp = WIDE, sheets = 2, scenarios = [], device } = {}) {
  const c = await L.ctx(b, vp, device);
  await c.addInitScript(([r, list]) => {
    if (localStorage.getItem('dryray_settings_v1')) return;
    localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: r, setup: { exercise: 'p3', shotCount: 3, shooterCount: 1, distance: 3 }, solo: { exercise: 'p3', shotCount: 3, distance: 3 } }));
    if (list.length) localStorage.setItem('dryray_scenarios_v1', JSON.stringify({ format: 'dryray-scenario', version: 1, scenarios: list }));
  }, [role, scenarios]);
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(`${URL}#/studio`);
  await p.waitForSelector('.sc-card');
  await p.waitForFunction(() => window.cv?.Mat || !document.querySelector('script[src*=opencv]'), null, { timeout: 40000 });
  await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [L.sheets.slice(0, sheets), PLACES.slice(0, sheets)]);
  await p.evaluate(() => { Math.random = () => 0; });
  return p;
}
const S = (id, x) => ({ id: `s-${id}`, rev: 3, created: '2027-01-01T10:00:00.000Z', updated: '2027-01-01T10:00:00.000Z', origin: 'own', name: id, category: 'training', modes: 'both', exercise: 'p5', shots: 10, distance: 7, detection: 'auto', positions: 2, targets: [{ id: 'rings', n: 2 }], ...x });
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const card = async (p, name) => {
  if (await p.$('.studio [data-key=sc-back]')) await p.click('.studio [data-key=sc-back]');
  await p.click(`.sc-card:has(b:text-is("${name}"))`);
};
const saved = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_settings_v1')));
const results = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1') || '{"list":[]}').list);
const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const shot = (p, k, dx = 0, dy = 0) => p.evaluate(([n, x, y]) => window.__sim.shot(n, 105 + x, 148.5 + y), [k, dx, dy]);
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);
const note = (p) => p.$eval('#scenarioNote', (e) => (e.classList.contains('hidden') ? '' : e.textContent));
async function soloSeries(p, n) {
  await p.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 40000 });
  await p.click('#soloStart');
  await p.waitForFunction(() => document.querySelector('#trainNote')?.classList.contains('live') && document.querySelector('#trainCount').classList.contains('hidden'), null, { timeout: 20000 });
  await p.waitForTimeout(350);
  for (let i = 0; i < n; i++) await shot(p, 0);
  await p.waitForSelector('#app[data-view=result]');
}
const drillReady = (p) => p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 40000 });
async function drillGo(p) {
  await p.click('#drillStart');
  await p.waitForFunction(() => document.querySelector('.drill-message')?.dataset.phase === 'go', null, { timeout: 20000 });
  await p.waitForTimeout(350);
}

// Programmas drukas lapa attēlā (kā drilli.cjs).
async function printed(c, query) {
  const p = await c.newPage();
  await p.setViewportSize({ width: 1000, height: 1300 });
  await p.goto(`${URL}targets/generator.html?${query}`);
  await p.waitForSelector('.sheet image');
  await p.addStyleTag({ content: '.bar{display:none}' });
  await p.waitForTimeout(400);
  const list = [];
  for (const node of await p.$$('.sheet')) list.push(`data:image/png;base64,${(await node.screenshot()).toString('base64')}`);
  await p.close();
  return list;
}

const G = {
  // Jauktais vadītāja nodarbībā: divi dalībnieki, katram gredzeni un figūras; punkti pa daļām, rezultāts, vēsture, pēc kārtas.
  async jauktais(b) {
    const mix = { order: 'together', start: 'signals', parts: [{ exercise: 'custom', shots: 2 }, { exercise: 'find', points: 5 }] };
    const p = await open(b, { role: 'instructor', scenarios: [S('Gredzeni un figūras', { id: 's-jaukts', exercise: 'mix', mix, modes: 'solo', positions: 2 }), S('Kārtas', { id: 's-kartas', exercise: 'mix', mix: { ...mix, order: 'turns' }, positions: 2 }), S('Parasts', { id: 's-parasts' })] });
    await card(p, 'Gredzeni un figūras');
    const href = await p.$eval('.sc-preview a.btn-link', (a) => a.getAttribute('href'));
    ok('druka: numuri pa lapām no 1', href.includes('s=rings:2,shapes:2&from=1'), href);
    const sheets = await printed(p.context(), href.split('?')[1].replace('&print=1', ''));
    await p.bringToFront();
    await p.click('[data-key=sc-use]');
    await p.waitForSelector('#prepScenario:not(.hidden)');
    let s = (await saved(p)).setup;
    ok('mērķi iedalīti paši', s.exercise === 'mix' && s.windowTargets.join() === '0,1' && JSON.stringify(s.windowExtra) === '[[2],[3]]', [s.exercise, s.windowTargets, s.windowExtra]);
    await p.reload();
    await p.waitForSelector('#prepScenario:not(.hidden)');
    ok('pēc pārlādes jauktais paliek', (await saved(p)).setup.exercise === 'mix' && !(await p.$('[data-key=prep-restore]')));
    await p.click('#prepExList [data-ex=p10]');
    await p.waitForSelector('[data-key=prep-restore]');
    ok('citam vingrinājumam atkal viens mērķis', !(await saved(p)).setup.windowExtra.some((x) => x?.length));
    await p.click('[data-key=prep-restore]');
    s = (await saved(p)).setup;
    ok('atjaunojot mērķi atgriežas', s.exercise === 'mix' && JSON.stringify(s.windowExtra) === '[[2],[3]]', s.windowExtra);
    await p.waitForFunction(() => window.cv?.Mat, null, { timeout: 40000 });
    // Sākumā 2. dalībnieka figūru lapas vietā ir gredzeni ar to pašu numuru: pasaka, kas nav kārtībā.
    const [wrong] = await printed(p.context(), 's=rings:1&from=4');
    await p.bringToFront();
    const load = (list) => p.evaluate(([u, pos]) => window.__sim.load(u, pos), [list, PLACES]);
    await load([...sheets.slice(0, 3), wrong]);
    await p.evaluate(() => { Math.random = () => 0; });
    await L.start(p);
    await p.waitForSelector('.shooter:nth-of-type(2) .view-alert:not(.hidden) [data-art=wrong]', { timeout: 40000 });
    const said = (await p.$$eval('.shooter:nth-of-type(2) .view-alert:not(.hidden)', (x) => x.map((n) => `${n.textContent} ${n.querySelector('a')?.getAttribute('href') || ''}`))).join(' | ');
    ok('nepareizu lapu nosauc, sākt nevar', await p.isDisabled('#drillStart') && /vajag: Figūras/.test(said) && /s=shapes:1&from=4/.test(said), [await p.isDisabled('#drillStart'), said]);
    await p.screenshot({ path: 'shots/jaukts-nodarbiba-nepareiza.png' });
    await load(sheets);
    await drillReady(p);
    ok('augšā: kura lapa kurai daļai', /Mērķi 1, 2/.test(await text(p, '.drill-about')) && /Mērķi 3, 4/.test(await text(p, '.drill-about')), await text(p, '.drill-about'));
    await p.waitForTimeout(800);
    await p.screenshot({ path: 'shots/jaukts-nodarbiba-gatavs.png' });
    const spots = await p.evaluate(async () => { const { plan } = await import('/src/drills/rules.js'); const { drill } = await import('/src/drills/catalog.js'); const { sheetById } = await import('/src/targets/catalog.js'); const { matches } = await import('/src/targets/zoneHit.js');
      const pl = plan(drill('find'), 1, () => 0); const mid = (z) => { const [u, v] = z.shape === 'circle' ? [z.cx, z.cy] : z.shape === 'rect' ? [z.x + z.w / 2, z.y + z.h / 2] : [0, 1].map((k) => z.points.reduce((a, q) => a + q[k], 0) / z.points.length); return [12 + u * 186, 12 + v * 186]; };
      const want = pl.find, zones = sheetById('shapes').zones.filter((z) => !z.noShoot);
      const right = zones.filter((z) => z.color === want.color && (want.kind ? z.kind === want.kind : String(z.number) === String(want.number)));
      return { right: right.map(mid), wrong: mid(zones.find((z) => !right.includes(z))), all: right.length, want }; });
    const at = (k, [x, y]) => shot(p, k, x - 105, y - 148.5);
    const play = async (gap) => {
      await p.click('#drillStart');
      await p.waitForFunction(() => document.querySelector('.drill-message')?.dataset.phase === 'go', null, { timeout: 20000 });
      await p.waitForTimeout(350);
      await shot(p, 0); await shot(p, 1);
      await shot(p, 0);
      if (gap) await gap();
      await shot(p, 1, 0, 30);
      await at(2, spots.right[0]); await at(3, spots.wrong);
      for (const x of spots.right.slice(1)) await at(2, x);
      for (const x of spots.right) await at(3, x);
      await p.waitForSelector('#app[data-drill-done] #drillResult h2', { timeout: 45000 });
      return p.$$eval('.mix-lanes tbody tr', (l) => l.map((r) => [...r.children].map((c) => c.textContent)));
    };
    const rows = await play(async () => { await p.waitForTimeout(300); await p.screenshot({ path: 'shots/jaukts-nodarbiba-norise.png' }); });
    const max = `${5 * spots.all}`;
    ok('katram dalībniekam punkti pa daļām', rows.length === 2 && rows.every((r) => r[2] === `${max} / ${max}`) && parseInt(rows[0][1], 10) >= 18 && parseInt(rows[1][1], 10) < parseInt(rows[0][1], 10), [rows, spots]);
    await p.screenshot({ path: 'shots/jaukts-nodarbiba-rezultats.png' });
    await p.click('.mix-lane[data-lane="2"] summary');
    ok('dalībnieka daļas ar mērķiem', (await p.$$('.mix-lane[data-lane="2"] .drill-review .drill-target')).length === 2 && (await p.$$eval('.mix-lane[data-lane="2"] .mix-table tbody td:nth-child(2)', (x) => x.map((n) => n.textContent).join())) === '2,4');
    await p.screenshot({ path: 'shots/jaukts-nodarbiba-dalibnieks.png', fullPage: true });
    const kept = await results(p);
    ok('vēsturē katram savs ieraksts ar scenāriju un daļām', kept.length === 2 && kept.every((r) => r.exercise === 'mix' && r.group && r.scenarioId === 's-jaukts' && r.mix.parts.length === 2 && r.shots.every((x) => x.part && x.target)) && kept.some((r) => r.mix.parts.map((x) => x.target).join() === '2,4'), kept);
    await p.click('#backBtn');
    await p.evaluate(() => { location.hash = '#/rezultati'; });
    await p.waitForSelector('.hist-name');
    await p.screenshot({ path: 'shots/jaukts-nodarbiba-vesture.png' });
    // Pēc kārtas: katrs savā daļā; rindā redzams, kura daļa tagad.
    await p.evaluate(() => { location.hash = '#/studio'; });
    await p.waitForSelector('.studio');
    await card(p, 'Kārtas');
    await p.click('[data-key=sc-use]');
    await p.waitForSelector('#prepScenario:not(.hidden)');
    await L.start(p);
    await drillReady(p);
    const turns = await play(async () => {
      await p.waitForFunction(() => /2\./.test(document.querySelector('.drill-board [data-lane="1"] span')?.textContent.split('Tagad')[1] || ''), null, { timeout: 5000 });
      ok('pēc kārtas katram sava daļa', /Tagad 1\./.test(await text(p, '.drill-board [data-lane="2"] span')), await text(p, '.drill-board'));
      await p.screenshot({ path: 'shots/jaukts-nodarbiba-kartas.png' });
    });
    ok('logā tie paši punkti', (await p.$$eval('.shooter', (x) => x.map((n) => parseInt(n.querySelector('.total,.s-total')?.textContent, 10)))).every((n, i) => Number.isNaN(n) || n === parseInt(turns[i][3], 10)));
    ok('pēc kārtas punkti', turns.length === 2 && turns.every((r) => r[2] === `${max} / ${max}`), turns);
    noErrors(p);
  },
  // Individuāli: sērija ar scenāriju, atgriešanās Studio, rezultāti tā skatā, izmēģinājums bez saglabāšanas.
  async individuali(b) {
    for (const vp of [WIDE, SMALL]) {
      const w = vp.width;
      const p = await open(b, { vp, scenarios: [S('Rīta sērija', { id: 's-rits', exercise: 'custom', shots: 2, distance: 15 })] });
      await card(p, 'Rīta sērija');
      ok(`${w}: poga atver individuālajā režīmā`, (await p.textContent('.studio')).includes('individuālā treniņa sākuma skats'));
      ok(`${w}: skats ietilpst platumā`, await fits(p));
      await p.screenshot({ path: `shots/scenarijs-skats-${w}.png`, fullPage: true });
      await p.click('[data-key=sc-use]');
      await p.click('#safetyOk');
      await p.waitForSelector('#app[data-view=start]');
      ok(`${w}: ielikts vingrinājums un attālums`, /2/.test(await text(p, '#appTitle')) && await p.inputValue('#soloSide .distance-select') === '15', await text(p, '#appTitle'));
      ok(`${w}: virsrakstā scenārijs`, (await note(p)) === 'Scenārijs: Rīta sērija', await note(p));
      await p.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 40000 });
      await p.screenshot({ path: `shots/scenarijs-sakums-${w}.png` });
      ok(`${w}: sākuma skats ietilpst platumā`, await fits(p));
      await soloSeries(p, 2);
      const [r] = await results(p);
      ok(`${w}: rezultātā scenārijs, versija un nosaukums`, r.scenarioId === 's-rits' && r.scenarioRev === 3 && r.scenarioName === 'Rīta sērija' && r.distance === 15 && r.shots.length === 2, r);
      ok(`${w}: izvēlētais vingrinājums paliek`, (await saved(p)).solo.exercise === 'p3', (await saved(p)).solo);
      await p.click('#resultOther');
      await p.waitForSelector('.sc-results dl');
      ok(`${w}: atgriežas pie scenārija, redzama sērija`, (await text(p, '.sc-results')).includes('20 ('), await text(p, '.sc-results'));
      // Scenāriju pārdēvē: saglabātais rezultāts nemainās.
      const before = await p.evaluate(() => localStorage.getItem('dryray_results_v1'));
      await p.click('[data-key=sc-edit]');
      await p.fill('[data-key=sc-name]', 'Vakara sērija');
      await p.click('[data-key=sc-save]');
      ok(`${w}: scenārija labojums rezultātu nemaina`, before === await p.evaluate(() => localStorage.getItem('dryray_results_v1')) && (await text(p, '.sc-results')).includes('20 ('));

      await p.click('[data-key=sc-try]');
      await p.click('#safetyOk');
      await p.waitForSelector('#app[data-view=start]');
      ok(`${w}: izmēģinājums ir pateikts`, (await note(p)).startsWith('Izmēģinājums'));
      await soloSeries(p, 2);
      ok(`${w}: izmēģinājumu nesaglabā`, (await results(p)).length === 1);
      noErrors(p);
      await p.context().close();
    }
  },
  // Individuāls vingrinājums ar savu norisi un duelis: scenārijs rezultātā, izmēģinājums ne.
  async vingrinajums(b) {
    const p = await open(b, { scenarios: [S('Grupa', { id: 's-grupa', exercise: 'grouping' }), S('Trīs', { id: 's-duelis', exercise: 'duel-precision', positions: 3, targets: [{ id: 'rings', n: 3 }] })], sheets: 3 });
    await card(p, 'Trīs');
    await p.click('[data-key=sc-use]');
    await p.waitForSelector('.drill-dialog');
    ok('duelī dalībnieku skaits no scenārija', (await p.$$('.drill-dialog input[type=text]')).length === 3);
    await p.click('.drill-dialog button[value=""]');
    await card(p, 'Grupa');
    for (const trial of [true, false]) {
      await p.click(trial ? '[data-key=sc-try]' : '[data-key=sc-use]');
      await p.click('#safetyOk');
      await drillReady(p);
      await drillGo(p);
      for (let i = 0; i < 5; i++) await shot(p, 0, 0, i % 2 ? 10 : 0);
      await p.waitForSelector('#app[data-drill-done] #drillResult h2');
      const list = await results(p);
      ok(trial ? 'izmēģinājumu nesaglabā' : 'rezultātā scenārijs', trial ? !list.length : list.length === 1 && list[0].scenarioId === 's-grupa' && list[0].distance === 7, list);
      if (trial) await p.screenshot({ path: 'shots/scenarijs-izmeginajums.png' });
      await p.click('#drillResult a[data-route=studio]');
      await p.waitForSelector('.sc-results');
    }
    noErrors(p);
  },
  // Vadītāja nodarbība: sagatavošana, maiņa, atjaunošana, sērija un rezultāts ar scenāriju.
  async vaditajs(b) {
    const p = await open(b, { role: 'instructor', scenarios: [S('Otrdienas grupa', { id: 's-otrdiena' })] });
    await card(p, 'Otrdienas grupa');
    ok('poga atver nodarbību', (await p.textContent('.studio')).includes('nodarbības sagatavošana'));
    await p.click('[data-key=sc-use]');
    await p.waitForSelector('#prepScenario:not(.hidden)');
    const s = (await saved(p)).setup;
    ok('ieliktas visas izvēles', s.exercise === 'p5' && s.shotCount === 5 && s.distance === 7 && s.shooterCount === 2 && s.detectionMode === 'auto', s);
    ok('pozīcijas redzamas posmos', (await text(p, '#prepSteps [data-step=shooters] small')).startsWith('2'));
    ok('sagatavošana ietilpst platumā', await fits(p));
    await p.screenshot({ path: 'shots/scenarijs-sagatavosana-1366.png' });
    // Cits vingrinājums: pasaka, ka scenārijs vairs neder; atjauno ar vienu pogu.
    await p.click('#prepExList [data-ex=p10]');
    await p.waitForSelector('[data-key=prep-restore]');
    await p.click('[data-key=prep-restore]');
    ok('atjauno scenārija vingrinājumu', (await saved(p)).setup.exercise === 'p5' && !(await p.$('[data-key=prep-restore]')) && await p.$eval('#prepExList [data-ex=p5]', (e) => e.closest('.ex-card').classList.contains('selected')));
    // Pārlāde izvēli nepazaudē.
    await p.reload();
    await p.waitForSelector('#prepScenario:not(.hidden)');
    await p.waitForFunction(() => window.cv?.Mat, null, { timeout: 40000 });
    await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [L.sheets.slice(0, 2), PLACES.slice(0, 2)]);
    await L.start(p);
    await p.waitForFunction(() => !document.querySelector('#startAllBtn').disabled && document.querySelectorAll('.shooter').length === 2, null, { timeout: 40000 });
    ok('treniņā virsrakstā scenārijs', (await note(p)).includes('Otrdienas grupa'));
    await p.waitForTimeout(1500);
    await p.screenshot({ path: 'shots/scenarijs-nodarbiba-1366.png' });
    await p.click('#startAllBtn');
    await p.waitForTimeout(5000);
    for (let i = 0; i < 5; i++) { await shot(p, 0); await shot(p, 1); }
    await p.waitForFunction(() => (JSON.parse(localStorage.getItem('dryray_results_v1') || '{"list":[]}').list).length === 2, null, { timeout: 20000 });
    const list = await results(p);
    ok('abiem rezultātā scenārijs', list.every((r) => r.scenarioId === 's-otrdiena' && r.scenarioName === 'Otrdienas grupa' && r.group), list);
    await p.click('#backBtn');
    await p.evaluate(() => { location.hash = '#/rezultati'; });
    await p.waitForSelector('[data-filter=scenario]');
    ok('rezultātos filtrs pēc scenārija', (await text(p, '.hist-name')).includes('Scenārijs: Otrdienas grupa'), await text(p, '.hist-name'));
    // Scenārijs bez saites: izvēles paliek.
    await p.evaluate(() => { location.hash = '#/nodarbiba'; });
    await p.click('[data-key=prep-drop]');
    ok('turpina bez scenārija', !(await saved(p)).setup.scenario && (await saved(p)).setup.exercise === 'p5' && await p.$('#prepScenario.hidden'));
    noErrors(p);
  },
  // Izmēģināšana nodarbībā: neko neraksta vēsturē un tablo; slēdzis sagatavošanā; pieteikšanās to beidz.
  async izmeginasana(b) {
    const p = await open(b, { role: 'instructor', scenarios: [S('Otrdienas grupa', { id: 's-otrdiena' })] });
    const series = () => p.evaluate(async () => (await import('/src/flow/scoreboard.js')).standings().length);
    const shoot = async () => {
      await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [L.sheets.slice(0, 2), PLACES.slice(0, 2)]);
      await L.start(p);
      await p.waitForFunction(() => !document.querySelector('#startAllBtn').disabled && document.querySelectorAll('.shooter').length === 2, null, { timeout: 40000 });
      const head = await note(p);
      const phase = (word) => p.waitForFunction((w) => [...document.querySelectorAll('.shooter .phase')].every((e) => e.textContent.startsWith(w)), word, { timeout: 20000 });
      await phase('Gatavs'); // pirms mērķi atrasti, programma sākt neļauj
      await p.click('#startAllBtn');
      await phase('Šauj');
      await p.waitForTimeout(500);
      for (let i = 0; i < 5; i++) { await shot(p, 0); await shot(p, 1); }
      // Noslogotā datorā īss uzplaiksnījums var pazust: nepabeigtu sēriju pabeidz ar vēl vienu šāvienu.
      const open = () => p.$$eval('.shooter', (l) => l.map((e, k) => (/Pabeigts/.test(e.querySelector('.phase').textContent) ? -1 : k)).filter((k) => k >= 0));
      await p.waitForTimeout(2500);
      for (let i = 0, left = await open(); i < 3 && left.length; i++, left = await open()) { for (const k of left) await shot(p, k); await p.waitForTimeout(1500); }
      return head;
    };
    await card(p, 'Otrdienas grupa');
    await p.click('[data-key=sc-try]');
    await p.waitForSelector('#prepScenario:not(.hidden)');
    ok('sagatavošanā redzams izmēģinājums', (await text(p, '#prepScenario')).includes('rezultātus nesaglabās'));
    ok('ietilpst platumā', await fits(p));
    await p.screenshot({ path: 'shots/scenarijs-izmeginasana-nodarbiba.png' });
    await p.waitForFunction(() => window.cv?.Mat, null, { timeout: 40000 });
    ok('treniņa virsrakstā izmēģinājums', (await shoot()).includes('Izmēģinājums'));
    const shots = await p.$$eval('.shooter', (n) => n.map((e) => e.querySelector('.s-total').textContent === '50'));
    ok('sērijas izšautas', shots.length === 2 && shots.every(Boolean), shots);
    ok('vēsturē un tablo nekā nav', !(await results(p)).length && !(await series()));
    // Otrreiz ar saglabāšanu: poga sagatavošanā.
    await p.click('#backBtn');
    await p.evaluate(() => { location.hash = '#/nodarbiba'; });
    await p.click('[data-key=prep-trial]');
    ok('izmēģinājumu izslēdz', (await text(p, '#prepScenario')).includes('Sagatavots no'));
    ok('virsrakstā scenārijs', (await shoot()).includes('Scenārijs: Otrdienas'));
    ok('tagad saglabā vēsturē un tablo', (await results(p)).length === 2 && (await series()) === 2);
    await p.click('#backBtn');
    // Pieteikšanās atver nodarbību: tās rezultātus saglabā vienmēr.
    await p.evaluate(() => { location.hash = '#/nodarbiba'; });
    await p.click('[data-key=prep-trial]');
    await p.evaluate(async () => { (await import('/src/flow/lesson.js')).openLesson(); document.querySelector('#regDlg').showModal(); document.querySelector('#regDlg').close(); });
    await p.waitForFunction(() => document.querySelector('#prepScenario').textContent.includes('Sagatavots no'));
    ok('pēc pieteikšanās izmēģināt nevar', !(await p.$('[data-key=prep-trial]')));
    await p.evaluate(() => { location.hash = '#/studio'; });
    await card(p, 'Otrdienas grupa');
    await p.click('[data-key=sc-try]');
    ok('Studio pasaka, kāpēc nevar', (await text(p, '#toasts')).includes('Nodarbība jau notiek') && !!(await p.$('.studio')));
    noErrors(p);
  },
  // Režīmi: noklusējums pēc vides, otrs ar savu pogu; telefonā vadītāja nav; virs treniņa sākt nevar; angliski.
  async rezimi(b) {
    const list = [S('Abi', { id: 's-abi' }), S('Solo', { id: 's-solo', modes: 'solo' }), S('Grupai', { id: 's-grupai', modes: 'leader' })];
    const p = await open(b, { scenarios: list });
    await card(p, 'Abi');
    ok('abiem režīmiem divas pogas', (await text(p, '[data-key=sc-use2]')) === 'Atvērt nodarbībā');
    await card(p, 'Solo');
    ok('tikai individuālajam otras pogas nav', !(await p.$('[data-key=sc-use2]')));
    await card(p, 'Grupai');
    ok('vadītāja scenāriju izmēģina nodarbībā', !!(await p.$('[data-key=sc-try]')) && (await p.textContent('.studio')).includes('nodarbības sagatavošana'));
    await p.click('[data-key=sc-use]');
    await p.waitForSelector('#prepScenario:not(.hidden)');
    ok('pārslēdz uz vadītāja vidi', (await saved(p)).role === 'instructor');
    // Notiekošu nodarbību nemaina bez jautājuma.
    await p.evaluate(async () => { (await import('/src/flow/lesson.js')).openLesson(); location.hash = '#/studio'; });
    await p.waitForSelector('.studio');
    await card(p, 'Abi');
    await p.click('[data-key=sc-use]');
    await p.waitForSelector('#confirmDlg[open]');
    await p.click('#confirmCancel');
    ok('atceļot nodarbība nemainās', (await saved(p)).setup.scenario.id === 's-grupai');
    await L.lang(p, 'en');
    await p.screenshot({ path: 'shots/scenarijs-en.png', fullPage: true });
    ok('angliski', (await text(p, '[data-key=sc-use]')) === 'Open for preparation');
    await p.evaluate(async () => { (await import('/src/studio/dialog.js')).openStudio(); });
    ok('virs treniņa atvērtā Studio sākt nevar', !(await p.$('.studio-dlg [data-key=sc-use]')));
    noErrors(p);
    await p.context().close();
    const q = await open(b, { vp: SMALL, scenarios: list, device: { hasTouch: true, isMobile: true } });
    await card(q, 'Abi');
    ok('telefonā tikai individuāli', !(await q.$('[data-key=sc-use2]')) && (await q.textContent('.studio')).includes('individuālā treniņa'));
    await card(q, 'Grupai');
    ok('telefonā vadītāja scenāriju neatver', await q.isDisabled('[data-key=sc-use]'));
    noErrors(q);
  },
  // Studio „Iestatījumi”: kopīgie, profili un līmeņi lapā; viena loga iestatījumi no treniņa.
  async iestatijumi(b) {
    for (const vp of [WIDE, SMALL]) {
      const w = vp.width;
      const p = await open(b, { vp });
      await p.click('[data-key=tab-settings]');
      ok(`${w}: kopīgais skats un vide`, (await text(p, '.studio-context')).startsWith('Individuālais treniņš. Kopīgie'));
      await p.fill('[data-key=st-name]', 'Zāle A');
      await p.click('[data-key=st-save]');
      ok(`${w}: profils saglabāts un ielikts`, (await p.$$('.st-list li.on')).length === 1 && await p.isDisabled('.st-list [data-key^=st-apply]'));
      await p.click('[data-key=aroundSet0]');
      await p.waitForFunction(() => document.querySelector('[data-key=aroundSet0]').classList.contains('on'));
      await p.click('[data-key=ctlHitsSet1]');
      await p.waitForFunction(() => document.querySelector('[data-key=ctlHitsSet1]').classList.contains('on') && !document.querySelector('.st-list li.on'));
      const s = (await saved(p)).ui;
      ok(`${w}: kopīgais slēdzis saglabājas`, s.around === true && s.controlHits === 1, s);
      await p.fill('[data-key=st-name]', 'zāle a');
      await p.click('[data-key=st-save]');
      ok(`${w}: vienādu nosaukumu nepieņem`, (await p.$$('.st-list li')).length === 1 && !!(await p.$('.sc-msg.bad')));
      await p.fill('[data-key=st-name]', 'Zāle B');
      await p.click('[data-key=st-save]');
      await p.click('.st-list li:not(.on) [data-key^=st-apply]');
      const back = await saved(p);
      ok(`${w}: profils atjauno iestatījumus`, back.ui.around === false && back.ui.controlHits === 2 && back.ui.masks === true, back.ui);
      ok(`${w}: slēdži rāda ielikto`, await p.$eval('#aroundSolo [data-around=off]', (e) => e.classList.contains('on')) && await p.$eval('[data-key=aroundSet1]', (e) => e.classList.contains('on')));
      await p.click('.st-levels summary');
      ok(`${w}: pieci līmeņi, iezīmēts kopīgais`, (await p.$$('.st-levels li')).length === 5 && (await text(p, '.st-levels li.on')).includes('Programma'));
      ok(`${w}: ietilpst platumā`, await fits(p));
      await p.screenshot({ path: `shots/studio-iestatijumi-${w}.png`, fullPage: true });
      await p.click('.st-list li:not(.on) [data-key^=st-delete]');
      await p.click('.sc-confirm button[value=ok]');
      await p.waitForFunction(() => document.querySelectorAll('.st-list li').length === 1);
      await p.reload();
      await p.waitForSelector('.studio');
      await p.click('[data-key=tab-settings]');
      const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_profiles_v1')));
      ok(`${w}: profils pēc pārlādes, dzēstajam atzīme`, (await p.$$('.st-list li')).length === 1 && kept.profiles.length === 1 && kept.deleted.length === 1, kept);
      if (w === 390) { await L.lang(p, 'en'); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: 'shots/studio-iestatijumi-en-390.png' }); ok('390 angliski ietilpst', await fits(p)); }
      if (w === 1366) { await L.lang(p, 'en'); ok('angliski', (await text(p, '.st-profiles h2')) === 'Settings profiles' && (await text(p, '[data-key=aroundSet0]')) === 'Capture', await text(p, '[data-key=aroundSet0]')); }
      noErrors(p);
      await p.context().close();
    }
    // Treniņā: 2. loga iestatījumi, pārējie nemainās; no kopīgā skata var atgriezties.
    const p = await open(b, { role: 'instructor', scenarios: [S('Pāris', { id: 's-paris' })] });
    await card(p, 'Pāris');
    await p.click('[data-key=sc-use]');
    await p.waitForSelector('#prepScenario:not(.hidden)');
    await L.start(p);
    await p.waitForFunction(() => !document.querySelector('#startAllBtn').disabled && document.querySelectorAll('.shooter').length === 2, null, { timeout: 40000 });
    await p.evaluate(() => document.querySelectorAll('.shooter')[1].querySelector('.control-sheets').click());
    await p.waitForSelector('.studio-dlg .st-window');
    ok('no loga: šī loga iestatījumi', (await text(p, '.studio-dlg .studio-context')).includes('dalībnieks 2') && (await text(p, '.st-window h2')).includes('2'));
    await p.click('.studio-dlg [data-key=win-around-toggle]');
    await p.waitForFunction(() => document.querySelector('.studio-dlg [data-key=win-around-toggle]').classList.contains('on'));
    const st = (await saved(p)).setup;
    ok('mainās tikai 2. logs', st.windowAround[1] === true && !st.windowAround[0] && (await saved(p)).ui.around !== true && await p.$$eval('.shooter', (x) => x.map((n) => n.querySelector('.around-toggle').classList.contains('on')).join()) === 'false,true', st.windowAround);
    await p.screenshot({ path: 'shots/studio-logs-1366.png' });
    await p.click('[data-key=st-scope]');
    ok('kopīgais skats treniņā: profilu ielikt nevar', !!(await p.$('.studio-dlg .st-profiles')) && (await text(p, '[data-key=st-scope]')).includes('2'));
    await p.click('[data-key=st-scope]');
    await p.click('[data-key=st-control]');
    ok('no loga uz vadības lapām', (await text(p, '.studio-dlg .studio-context')).includes('2') && (await p.$$('.studio-dlg .studio-ctl')).length === 1);
    await p.click('.studio-close');
    // Ekrānā, kur joslā Studio pogai nav vietas, tā ir treniņa iestatījumu galvenē.
    await p.setViewportSize({ width: 1280, height: 720 });
    await p.click('#settingsToggle');
    await p.click('[data-studio]');
    await p.screenshot({ path: 'shots/studio-no-iestatijumiem-1280.png' });
    ok('1280: Studio no iestatījumiem, kopīgais skats', await p.isVisible('.studio-dlg') && !(await p.$('.studio-dlg .st-window')));
    noErrors(p);
  },
  // Dzēšanas atzīmes un divu ierīču apvienošana (sinhronizācijai ar Drive).
  async datori(b) {
    const p = await open(b, { scenarios: [S('A', { id: 's-aaa' }), S('B', { id: 's-bbb' })] });
    const r = await p.evaluate(async () => {
      const store = await import('./src/scenarios/store.js');
      const { mergeLibrary } = await import('./src/scenarios/collection.js');
      const KEY = 'dryray_scenarios_v1';
      const device = (text, fn) => { const keep = localStorage.getItem(KEY); localStorage.setItem(KEY, text); const out = fn(); const now = localStorage.getItem(KEY); localStorage.setItem(KEY, keep); return [now, out]; };
      const start = localStorage.getItem(KEY), out = {};
      const names = (x) => x.scenarios.map((s) => s.name).sort().join();
      // 1. ierīcē izdzēš A, 2. ierīcē izlabo B: abās paliek tikai izlabotais B.
      const [one] = device(start, () => store.remove('s-aaa'));
      const [two] = device(start, () => store.put({ ...store.get('s-bbb'), name: 'B2' }));
      const [m1] = device(one, () => store.library.absorb(JSON.parse(two)));
      const [m2] = device(two, () => store.library.absorb(JSON.parse(one)));
      out.same = m1 === m2; out.gone = names(JSON.parse(m1)); out.rev = JSON.parse(m1).scenarios[0].rev;
      const [again] = device(m1, () => store.library.absorb(JSON.parse(m1)));
      out.idempotent = again === m1;
      // Vecs fails atkal atnestais A neatgriežas; labots pēc dzēšanas atgriežas.
      out.old = names(JSON.parse(device(m1, () => store.library.absorb(JSON.parse(start)))[0]));
      const late = JSON.parse(start); late.scenarios[0].updated = new Date(Date.now() + 60000).toISOString(); late.scenarios[0].name = 'A-jauns';
      out.late = names(JSON.parse(device(m1, () => store.library.absorb(late))[0]));
      // Divi dažādi labojumi vienam: paliek vēlākais, versija lielāka par abām.
      const x = { ...store.get('s-aaa'), name: 'X', rev: 5, updated: '2027-01-02T00:00:00.000Z' }, y = { ...x, name: 'Y', rev: 4, updated: '2027-01-03T00:00:00.000Z' };
      const w = [[x, y], [y, x]].map(([a, c]) => mergeLibrary({ items: [a], deleted: [] }, { items: [c], deleted: [] }, store.same).items[0]);
      out.conflict = w.map((z) => z.name + z.rev).join();
      // Izdzēsta scenārija imports dod jaunu id.
      const file = store.exportText([store.get('s-aaa')]);
      const [imp, res] = device(one, () => store.importText(file));
      out.imported = res.added === 1 && !JSON.parse(imp).scenarios.some((s) => s.id === 's-aaa') && names(JSON.parse(imp)) === 'A,B';
      out.foreign = device(start, () => store.library.absorb({ format: 'cits', version: 1, scenarios: [] }))[1] === null && device(start, () => store.library.absorb({ format: 'dryray-scenario', version: 99, scenarios: [] }))[1] === null;
      return out;
    });
    ok('abās ierīcēs vienāds rezultāts', r.same && r.idempotent, r);
    ok('dzēstais neatgriežas', r.gone === 'B2' && r.old === 'B2' && r.rev === 4, r);
    ok('pēc dzēšanas labotais atgriežas', r.late === 'A-jauns,B2', r);
    ok('divi labojumi: paliek vēlākais', r.conflict === 'Y6,Y6', r);
    ok('izdzēstā imports ar jaunu id', r.imported, r);
    ok('svešus un jaunākus datus nepieņem', r.foreign, r);
    noErrors(p);
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { ok('izpilde', false, e.message.split('\n').slice(0, 3).join(' ')); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
