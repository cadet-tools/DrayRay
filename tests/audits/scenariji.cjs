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

const G = {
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
  // Režīmi: noklusējums pēc vides, otrs ar savu pogu; telefonā vadītāja nav; virs treniņa sākt nevar; angliski.
  async rezimi(b) {
    const list = [S('Abi', { id: 's-abi' }), S('Solo', { id: 's-solo', modes: 'solo' }), S('Grupai', { id: 's-grupai', modes: 'leader' })];
    const p = await open(b, { scenarios: list });
    await card(p, 'Abi');
    ok('abiem režīmiem divas pogas', (await text(p, '[data-key=sc-use2]')) === 'Atvērt nodarbībā');
    await card(p, 'Solo');
    ok('tikai individuālajam otras pogas nav', !(await p.$('[data-key=sc-use2]')));
    await card(p, 'Grupai');
    ok('tikai vadītāja scenāriju izmēģināt individuāli nevar', !(await p.$('[data-key=sc-try]')) && (await p.textContent('.studio')).includes('nodarbības sagatavošana'));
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
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { ok('izpilde', false, e.message.split('\n').slice(0, 3).join(' ')); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
