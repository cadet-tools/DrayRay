// Trase (06-03) no Studio līdz vēsturei ar IMITĒTĀM kamerām, katrai stacijai sava. Nav fizisku kameru vai lāzera tests.
// Lietojums: node trase.cjs <ports> <grupa>
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const URL = `http://127.0.0.1:${port}/`;
const WIDE = { width: 1366, height: 768 }, SMALL = { width: 390, height: 844 };
const AT = { x: 440, y: 60, w: 400 };
const mix = { order: 'course', start: 'signals', penalty: 5, parts: [{ exercise: 'custom', shots: 2, seconds: null }, { exercise: 'custom', shots: 1, seconds: null }, { exercise: 'sectors', seconds: null, points: 10 }] };
const S = (id, x) => ({ id: `s-${id}`, rev: 2, created: '2027-01-02T10:00:00.000Z', updated: '2027-01-02T10:00:00.000Z', origin: 'own', name: id, exercise: 'mix', mix, shots: 10, distance: 7, detection: 'auto', positions: 1, ...x });

async function open(b, { role = 'solo', vp = WIDE, scenarios = [], lang = 'lv' } = {}) {
  const c = await L.ctx(b, vp);
  await c.addInitScript(([r, list, l]) => {
    if (localStorage.getItem('dryray_settings_v1')) return;
    localStorage.setItem('dryray_lang', l);
    localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: r, setup: { exercise: 'p3', shotCount: 3, shooterCount: 1, distance: 3 } }));
    if (list.length) localStorage.setItem('dryray_scenarios_v1', JSON.stringify({ format: 'dryray-scenario', version: 1, scenarios: list }));
  }, [role, scenarios, lang]);
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(`${URL}#/studio`);
  await p.waitForSelector('.sc-card');
  if (lang === 'en') await L.lang(p, 'en');
  return p;
}
const ready = async (p) => {
  await p.evaluate(async () => { const { Shooter } = await import('/src/shooter.js'), up = Shooter.prototype.update; window.__w = []; Shooter.prototype.update = function () { window.__w[this.index - 1] = this; return up.call(this); }; });
};
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const results = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1') || '{"list":[]}').list);
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);
const canStart = (p) => p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 40000 });
const phase = (p, x) => p.waitForFunction((v) => document.querySelector('.drill-message')?.dataset.phase === v, x, { timeout: 20000 });
const message = (p, re) => p.waitForFunction((s) => new RegExp(s).test(document.querySelector('.drill-message').textContent), re, { timeout: 10000 });
const done = (p) => p.waitForSelector('#app[data-drill-done] #drillResult h2', { timeout: 20000 });
const row = (p, n) => p.$$eval('.trase-table tbody tr', (l, k) => [...l[k - 1].children].map((c) => c.textContent), n);
const num = (x) => parseFloat(x.replace(',', '.').replace('+', ''));
// Šāviens stacijas kamerā; dx un dy milimetros no lapas centra.
const shot = (p, cam, dx = 0, dy = 0) => p.evaluate(([c, x, y]) => window.__sim.views[c].shot(105 + x, 148.5 + y), [cam, dx, dy]);
const drop = (p, cam) => p.evaluate((c) => { const w = window.__w.flatMap((s) => s.cameras).find((x) => x.deviceId === c); const t = w.video.srcObject.getVideoTracks()[0]; t.stop(); t.dispatchEvent(new Event('ended')); }, cam);
const restore = (p, cam) => p.evaluate(async (c) => { for (const s of window.__w) for (const x of s.cameras) if (x.requestedDeviceId === c && !x.running) { s.onRetryCamera(x); return; } }, cam);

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
// Katrai stacijai sava kamera ar savu lapu.
async function views(p, query, cams = ['camA', 'camB', 'camC']) {
  const sheets = await printed(p.context(), query);
  await p.bringToFront();
  await p.evaluate(async ([list, ids, at]) => { for (const [i, url] of list.entries()) await window.__sim.view(ids[i], url, at); }, [sheets, cams, AT]);
}
const printQuery = async (p) => (await p.$eval('.sc-preview a.btn-link', (a) => a.getAttribute('href'))).split('?')[1].replace('&print=1', '');
// Sektoru 1–5 vidus lapā milimetros no centra.
const sectors = (p) => p.evaluate(async () => { const { sheetById } = await import('/src/targets/catalog.js'); const { zoneAt } = await import('/src/targets/zoneHit.js'); const s = sheetById('sectors'), out = {};
  for (let x = -80; x <= 80; x += 4) for (let y = -80; y <= 80; y += 4) { const u = (93 + x) / 186, v = (136.5 + y) / 186, z = zoneAt(s, u, v); if (!z?.number) continue; const near = [[6, 0], [-6, 0], [0, 6], [0, -6]].every(([a, b]) => zoneAt(s, u + a / 186, v + b / 186)?.number === z.number); if (near) out[z.number] ??= [x, y]; }
  return [1, 2, 3, 4, 5].map((n) => out[n]); });

async function launch(p, name) {
  await p.click(`.sc-card:has(b:text-is("${name}"))`);
  await ready(p);
  await views(p, await printQuery(p));
  await p.click('[data-key=sc-use]');
  await p.click('#safetyOk');
  await p.waitForSelector('.trase-cam');
}
async function pickCameras(p) {
  for (const [n, cam] of [[1, 'camA'], [2, 'camB'], [3, 'camC']]) {
    await p.waitForFunction((k) => { const s = document.querySelector(`[data-station="${k}"]`); return s && !s.disabled && s.options.length === 4; }, n);
    await p.selectOption(`[data-station="${n}"]`, cam);
    await p.waitForFunction(([k, c]) => { const s = document.querySelector(`[data-station="${k}"]`); return s && !s.disabled && s.value === c && [...window.__w].some((w) => w?.cameras.some((x) => x.deviceId === c && x.running)); }, [n, cam]);
    await p.evaluate(() => document.activeElement.blur());
  }
}

const G = {
  // Redaktors: jauna trase, stacijas, sods, saglabāšana.
  async redaktors(b) {
    for (const [vp, lang] of [[WIDE, 'lv'], [SMALL, 'en']]) {
      const p = await open(b, { vp, lang }), w = vp.width;
      await p.click('[data-key=sc-course]');
      ok(`${w}: sāk ar trim stacijām un 5 s sodu`, (await p.$$('.mix-part')).length === 3 && await p.inputValue('[data-key=trase-penalty]') === '5');
      for (let i = 0; i < 5; i++) await p.click('[data-key=mix-add]');
      ok(`${w}: ne vairāk par 8 stacijām`, (await p.$$('.mix-part')).length === 8 && await p.isDisabled('[data-key=mix-add]'));
      ok(`${w}: ar 8 stacijām uz jaukto pāriet nevar`, await p.$eval('[data-key=mix-order]', (s) => [...s.options].map((o) => o.disabled).join()) === 'true,true,false');
      for (let i = 0; i < 5; i++) await p.click('[data-key=mix-drop3]');
      await p.fill('[data-key=trase-penalty]', '3'); await p.dispatchEvent('[data-key=trase-penalty]', 'change');
      await p.fill('[data-key=sc-name]', 'Course A');
      ok(`${w}: redaktors ietilpst platumā`, await fits(p));
      await p.screenshot({ path: `shots/trase-redaktors-${w}.png`, fullPage: true });
      await p.click('[data-key=sc-save]');
      await p.waitForSelector('[data-key=sc-use]');
      const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_scenarios_v1')).scenarios[0]);
      ok(`${w}: saglabāta ar sodu un bez laika limita`, kept.mix.order === 'course' && kept.mix.penalty === 3 && kept.mix.parts.length === 3 && kept.mix.parts.every((x) => x.seconds === null), kept.mix);
      ok(`${w}: katrai stacijai savs mērķa numurs drukā`, (await printQuery(p)) === 's=rings:1,hostage:1,shapes:1&from=1', await printQuery(p));
      if (lang === 'en') ok('angļu skatā nav latviešu burtu', !/[āčēģīķļņšūž]/i.test(await text(p, '.sc-preview')), await text(p, '.sc-preview'));
      await p.screenshot({ path: `shots/trase-skats-${w}.png`, fullPage: true });
      noErrors(p);
      await p.context().close();
    }
  },
  // Trīs stacijas, trīs kameras: izvēle, secība, kļūdas, rezultāts, vēsture un nākamā reize.
  async stacijas(b) {
    const p = await open(b, { scenarios: [S('Trīs stacijas', { id: 's-tris' })] });
    await launch(p, 'Trīs stacijas');
    ok('kamēr stacijām nav kameru, sākt nevar', await p.isDisabled('#drillStart') && /Katras stacijas kamerai/.test(await text(p, '.drill-message')), await text(p, '.drill-message'));
    await pickCameras(p);
    await canStart(p);
    ok('katrā logā sava kamera un mērķis', (await p.evaluate(() => window.__w.map((s) => `${s.targetIndex + 1}:${s.camera.deviceId}`).join())) === '1:camA,2:camB,3:camC');
    ok('izvēli atceras', JSON.stringify(await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_settings_v1')).solo.stationCameras)) === '["camA","camB","camC"]');
    await p.waitForTimeout(600);
    await p.screenshot({ path: 'shots/trase-gatavs-1366.png' });
    await p.click('#drillStart'); await phase(p, 'go'); await p.waitForTimeout(400);
    ok('pasaka pirmo staciju', /^1\. stacija, mērķis 1/.test(await text(p, '.drill-message')), await text(p, '.drill-message'));
    ok('logi nosaukti par stacijām, pārējās gaida', (await p.$$eval('.shooter .name', (l) => l.map((x) => x.textContent).join())) === '1. stacija,2. stacija,3. stacija' && (await p.$$eval('.shooter .phase', (l) => l.map((x) => /Gaida savu/.test(x.textContent)).join())) === 'false,true,true', await p.$$eval('.shooter .phase', (l) => l.map((x) => x.textContent)));
    ok('kameru izvēle norises laikā paslēpta', await p.isHidden('.trase-picks'));
    await shot(p, 'camA'); await message(p, '^Šauj: 1');
    await shot(p, 'camB'); // cita stacija pirms laika
    await shot(p, 'camA');
    await message(p, '^Ej uz 2\\. staciju, mērķis 2');
    ok('iezīmēta 2. stacija', (await p.$$eval('.shooter', (l) => l.map((x) => x.classList.contains('mix-now')).join())) === 'false,true,false');
    await p.screenshot({ path: 'shots/trase-norise-1366.png' });
    await p.waitForTimeout(1500);
    await shot(p, 'camB');
    await message(p, '^Ej uz 3');
    const at = await sectors(p);
    await shot(p, 'camC', ...at[0]); await shot(p, 'camC', ...at[2]); // nepareizā secībā
    for (const k of [1, 2, 3, 4]) await shot(p, 'camC', ...at[k]);
    await done(p);
    const r = [await row(p, 1), await row(p, 2), await row(p, 3)];
    ok('kļūdas: cita stacija un secība', r.map((x) => x[5]).join() === '1,0,1' && r.map((x) => x[6]).join() === '+5 s,+0 s,+5 s', r);
    ok('pārejas laiks izmērīts', num(r[1][2]) > 1.5 && num(r[1][2]) < 4, r[1]);
    const [rec] = await results(p), c = rec?.mix.course;
    ok('vēsturē laiki, kļūdas un sods', !!c && c.errors === 2 && c.penalty === 5 && Math.abs(c.final - c.time - 10) < 0.01 && c.stations.length === 3 && rec.scenarioId === 's-tris', rec);
    ok('staciju laiki kopā ir trases laiks', !!c && Math.abs(c.stations.reduce((n, s) => n + s.move + s.shoot, 0) - c.time) < 0.02, c);
    await p.waitForTimeout(300);
    await p.screenshot({ path: 'shots/trase-rezultats-1366.png', fullPage: true });
    await p.setViewportSize(SMALL);
    ok('rezultāts telefonā ietilpst platumā', await fits(p));
    await p.screenshot({ path: 'shots/trase-rezultats-390.png', fullPage: true });
    await p.setViewportSize(WIDE);
    await p.click('#backBtn');
    await p.evaluate(() => { location.hash = '#/progress'; });
    await p.waitForSelector('.hist-name');
    ok('vēstures sarakstā laiks ar sodu', /Laiks ar sodu \d+,\d\d s/.test(await text(p, '.hist-name')), await text(p, '.hist-name'));
    await p.evaluate(() => document.querySelector('.hist-name').closest('button, li, tr, summary').click());
    await p.waitForSelector('.hist-station', { state: 'attached' });
    ok('vēsturē katras stacijas laiki', (await p.$$eval('.hist-station', (l) => l.length)) === 3 && /Pāreja .* Šaušana .* kļūda/.test(await text(p, '.hist-station')), await text(p, '.hist-station'));
    await p.screenshot({ path: 'shots/trase-vesture-1366.png' });
    if (await p.isVisible('.hist-close')) await p.click('.hist-close');
    await p.evaluate(() => { location.hash = '#/studio'; });
    await p.waitForSelector('.studio');
    if (!(await p.$('[data-key=sc-use]'))) await p.click('.sc-card:has(b:text-is("Trīs stacijas"))');
    ok('scenārija skatā labākais laiks', / s \(/.test(await text(p, '.sc-results')), await text(p, '.sc-results'));
    await p.click('[data-key=sc-use]'); await p.click('#safetyOk');
    await canStart(p);
    ok('nākamreiz stacijām tās pašas kameras', (await p.evaluate(() => window.__w.map((s) => s.camera.deviceId).join())) === 'camA,camB,camC');
    noErrors(p);
  },
  // Kamera pazūd: citā stacijā trase turpinās, savā stacijā laiks stāv līdz „Turpināt”.
  async parravums(b) {
    const p = await open(b, { scenarios: [S('Trase', { id: 's-trase', mix: { ...mix, parts: [{ exercise: 'custom', shots: 2, seconds: null }, { exercise: 'custom', shots: 2, seconds: null }, { exercise: 'custom', shots: 1, seconds: null }] } })] });
    await launch(p, 'Trase');
    await pickCameras(p);
    await canStart(p);
    await p.click('#drillStart'); await phase(p, 'go'); await p.waitForTimeout(400);
    const t0 = Date.now();
    await shot(p, 'camA');
    await drop(p, 'camB');
    await p.waitForTimeout(1500);
    ok('citas stacijas pārrāvums trasi neaptur', (await p.getAttribute('.drill-message', 'data-phase')) === 'go');
    await restore(p, 'camB');
    await p.waitForFunction(() => window.__w[1].isLive, null, { timeout: 15000 });
    await p.waitForTimeout(500);
    await shot(p, 'camA');
    await message(p, '^Ej uz 2');
    await p.waitForTimeout(500);
    await shot(p, 'camB');
    const one = (Date.now() - t0) / 1000;
    await drop(p, 'camB');
    await phase(p, 'hold');
    ok('savā stacijā trase apstājas, „Turpināt” vēl nevar', await p.isDisabled('#drillStart') && /Laiks stāv/.test(await text(p, '.drill-message')), await text(p, '.drill-message'));
    await p.screenshot({ path: 'shots/trase-parravums-1366.png' });
    await p.waitForTimeout(4000);
    await restore(p, 'camB');
    await canStart(p);
    ok('pati bez „Turpināt” neatsākas', (await p.getAttribute('.drill-message', 'data-phase')) === 'hold' && (await text(p, '#drillStart')) === 'Turpināt', await text(p, '#drillStart'));
    await p.click('#drillStart'); await phase(p, 'go'); await p.waitForTimeout(500);
    const t1 = Date.now();
    await shot(p, 'camB'); await message(p, '^Ej uz 3');
    await shot(p, 'camC');
    await done(p);
    const c = (await results(p))[0].mix.course, real = one + (Date.now() - t1) / 1000;
    ok('pārtraukuma laiks nav pieskaitīts, citas stacijas pārrāvums laiku nesabojā', Math.abs(c.time - real) < 2.5 && c.stations[1].move > 0.4 && c.stations[1].move < 2, [c, real]);
    ok('visas trīs stacijas pabeigtas', c.errors === 0 && (await results(p))[0].shots.length === 5, c);
    // „Apturēt” pārrāvuma laikā atmet mēģinājumu.
    await p.click('#drillResult button.go'); await phase(p, 'go'); await p.waitForTimeout(300);
    await drop(p, 'camA'); await phase(p, 'hold');
    await p.click('#drillStop'); await phase(p, 'ready');
    ok('apturētu trasi vēsturē neraksta', (await results(p)).length === 1);
    noErrors(p);
  },
  // Vadītāja nodarbībā dalībniekam visas stacijas ir viņa logā, katrai sava kamera; diviem dalībniekiem vietas pēc laika.
  async vaditajs(b) {
    const two = { ...mix, parts: [{ exercise: 'custom', shots: 1, seconds: null }, { exercise: 'custom', shots: 1, seconds: null }] };
    const p = await open(b, { role: 'instructor', scenarios: [S('Vienam', { id: 's-viens' }), S('Diviem', { id: 's-divi', mix: two, positions: 2 })] });
    await p.click('.sc-card:has(b:text-is("Vienam"))');
    await ready(p);
    await views(p, await printQuery(p));
    await p.click('[data-key=sc-use]');
    await p.waitForSelector('#prepScenario:not(.hidden)');
    await L.start(p);
    await p.waitForSelector('.trase-cam');
    await pickCameras(p);
    await canStart(p);
    const posts = () => p.evaluate(() => window.__w[0].posts.map((x) => `${x.index + 1}:${x.camera.deviceId}`).sort().join());
    ok('vienā logā trīs kameras', (await posts()) === '2:camB,3:camC', await posts());
    await p.selectOption('[data-station="3"]', 'camA');
    await p.waitForFunction(() => window.__w[0].posts.length === 1 && window.__w[0].extras.length === 2);
    await p.evaluate(() => document.activeElement.blur());
    await p.waitForFunction(() => !document.querySelector('[data-station="3"]').disabled && document.querySelector('[data-station="3"]').value === 'camA');
    await p.selectOption('[data-station="3"]', 'camC');
    await p.waitForFunction(() => window.__w[0].posts.length === 2);
    await p.evaluate(() => document.activeElement.blur());
    await canStart(p);
    ok('staciju var pārlikt uz loga kameru un atpakaļ', (await posts()) === '2:camB,3:camC' && JSON.stringify(await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_settings_v1')).setup.windowPosts?.[0].map((x) => x.target).sort())) === '[1,2]');
    await p.screenshot({ path: 'shots/trase-nodarbiba-gatavs.png' });
    await p.click('#drillStart'); await phase(p, 'go'); await p.waitForTimeout(400);
    await shot(p, 'camA');
    await drop(p, 'camB'); await phase(p, 'hold');
    await restore(p, 'camB'); await canStart(p);
    await p.click('#drillStart'); await phase(p, 'go'); await p.waitForTimeout(400);
    await shot(p, 'camA'); await shot(p, 'camB');
    const at = await sectors(p);
    for (const x of at) await shot(p, 'camC', ...x);
    await done(p);
    const [rec] = await results(p);
    ok('ieraksts ar vārdu un staciju laikiem', rec.group && !!rec.name && rec.mix.course.errors === 0 && rec.mix.course.stations.length === 3 && rec.mix.parts.map((x) => x.target).join() === '1,2,3', rec);
    await p.click('#backBtn');
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('dryray_settings_v1')); delete s.setup.windowPosts; delete s.setup.windowCameras; localStorage.setItem('dryray_settings_v1', JSON.stringify(s)); });
    await p.goto(`${URL}?no-jauna#/studio`);
    await p.waitForSelector('.sc-card');
    await p.click('.sc-card:has(b:text-is("Diviem"))');
    await ready(p);
    const sheets = await printed(p.context(), await printQuery(p));
    await p.bringToFront();
    await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [sheets, [0, 1, 2, 3].map((i) => ({ x: 20 + i * 315, y: 60, w: 290 }))]);
    await p.click('[data-key=sc-use]');
    await p.waitForSelector('#prepScenario:not(.hidden)');
    await L.start(p);
    await canStart(p);
    await p.click('#drillStart'); await phase(p, 'go'); await p.waitForTimeout(400);
    const hit = (k, dy = 0) => p.evaluate(([n, y]) => window.__sim.shot(n, 105, 148.5 + y), [k, dy]);
    await hit(0); await hit(1); await hit(2); // 1. dalībnieks beidz pirmais
    await p.waitForTimeout(500);
    await p.screenshot({ path: 'shots/trase-nodarbiba-norise.png' });
    await hit(3);
    await done(p);
    const rows = await p.$$eval('.mix-lanes tbody tr', (l) => l.map((r) => [...r.children].map((c) => c.textContent)));
    ok('vietas pēc laika ar sodu', rows.length === 2 && rows[0][0] === '1' && rows[1][0] === '2' && num(rows[0][4]) < num(rows[1][4]), rows);
    await p.screenshot({ path: 'shots/trase-nodarbiba-rezultats.png', fullPage: true });
    noErrors(p);
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { ok('izpildīts līdz galam', false, e.stack.slice(0, 600)); } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
