// Kas notiek, kad mērķis pazūd: skats atiet, cits mērķis, jautājums un mērķa maiņa sērijas laikā. IMITĒTA kamera.
// Lietojums: node mekle.cjs <ports> <mekle|jauta|serija|divi|dala|numurs|zonas|kodi>
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const URL = `http://127.0.0.1:${port}/`;
const A = { x: 120, y: 60, w: 400 }, B = { x: 720, y: 60, w: 400 }, OUT = { x: -3000, y: 60, w: 400 };

async function page(b, { vp = { width: 1366, height: 768 }, lang, role = 'solo' } = {}) {
  const c = await L.ctx(b, vp);
  await c.addInitScript((r) => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: r, setup: {} })); }, role);
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(URL);
  await p.waitForSelector('#intro', { state: 'detached' });
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate(async () => {
    const { Shooter } = await import('/src/shooter.js'), up = Shooter.prototype.update;
    window.__all = new Set();
    Shooter.prototype.update = function (...a) { window.__s = this; window.__all.add(this); return up.apply(this, a); };
  });
  if (lang) await L.lang(p, lang);
  return p;
}
const load = (p, images, pos) => p.evaluate(([u, q]) => window.__sim.load(u, q), [images, pos]);
const place = (p, pos) => p.evaluate((q) => { window.__sim.pos = q; }, pos);
// Kameras pagriešana: lapas kadrā pārslīd pa dx pikseļiem.
const pan = (p, dx, ms = 1200) => p.evaluate(([d, t]) => new Promise((r) => {
  const from = window.__sim.pos.map((x) => ({ ...x })), t0 = performance.now();
  (function step() { const k = Math.min(1, (performance.now() - t0) / t); window.__sim.pos = from.map((x) => ({ ...x, x: x.x + d * k })); if (k < 1) requestAnimationFrame(step); else r(); })();
}), [dx, ms]);
async function training(p, id) {
  await p.evaluate(() => { if (window.__s?.isActive) { window.__s.stopEarly(); window.__s.finishHalted(); } });
  if (await p.isVisible('#backBtn')) await p.click('#backBtn');
  await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
  await p.click(`#exList [data-ex=${id}]`);
  await p.waitForTimeout(500);
  if (await p.$('.drill-dialog button[value=ok]')) { await p.click('.drill-dialog button[value=ok]'); await p.waitForTimeout(300); }
  if (await p.isVisible('#safetyOk')) await p.click('#safetyOk');
  await is(p, () => !!window.__s);
}
const is = (p, f, arg, ms = 15000) => p.waitForFunction(f, arg, { timeout: ms }).then(() => true, () => false);
const usesNow = (p, n, ms) => is(p, (k) => window.__s.targetIndex === k - 1 && !!window.__s.H && !window.__s.targetProblem, n, ms);
const state = (p) => p.evaluate(() => { const s = window.__s; return { target: s.targetIndex + 1, problem: s.targetProblem, wide: s.wide, src: s.viewSrc, wrong: s.wrongSheet, state: s.state, shots: s.shots.map((x) => [x.target, x.score]) }; });
const whole = (p) => is(p, () => window.__s.viewSrc.x0 === 0 && window.__s.viewSrc.x1 === 1 && window.__s.viewDst.w <= window.__s.canvas.width + 1);
const close = (p) => is(p, () => window.__s.viewSrc.x1 - window.__s.viewSrc.x0 < 0.7);
const asked = (p, ms = 9000) => is(p, () => document.querySelector('#confirmDlg').open, null, ms);
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);
const shapesSheet = (p, n) => printedSheet(p, 'shapes', n, n - 1);
// Lapa no īstās drukas lapas: kuru no izdrukas ņem, saka at.
const printedSheet = async (p, id, n, at = 0) => {
  const q = await p.context().newPage();
  await q.setViewportSize({ width: 1000, height: 1300 });
  await q.goto(`${URL}targets/generator.html?${typeof id === 'string' ? `t=${id}&n=${n}` : `s=${id.id}:1&from=${n}`}`);
  await q.waitForSelector('.sheet image');
  await q.addStyleTag({ content: '.bar{display:none}' });
  await q.waitForTimeout(400);
  const all = await q.$$('.sheet'), png = await all[at].screenshot();
  await q.close(); await p.bringToFront();
  return `data:image/png;base64,${png.toString('base64')}`;
};

const G = {
  async mekle(b) {
    const p = await page(b);
    await load(p, L.sheets.slice(0, 2), [A, OUT]);
    await training(p, 'p5');
    ok('mērķis atrasts un pietuvināts', await usesNow(p, 1) && await close(p), await state(p));
    await p.evaluate(() => window.__s._changeZoom({ ...window.__s.zoom, z: 2 }));
    await place(p, [OUT, OUT]);
    ok('pazudis: rāda visu attēlu, arī ja lietotājs bija pietuvinājis', await whole(p), await state(p));
    await place(p, [B, OUT]);
    ok('vecais mērķis citā vietā: paņem un pietuvina', await usesNow(p, 1) && await close(p), await state(p));
    ok('lietotāja tuvinājums atgriežas', await p.evaluate(() => window.__s.zoom.z === 2 && window.__s.viewDst.w > window.__s.canvas.width * 0.8));
    await place(p, [OUT, OUT]); await whole(p);
    await place(p, [OUT, B]);
    ok('jaunu mērķi paņem bez jautājuma', await usesNow(p, 2, 8000) && !(await p.evaluate(() => document.querySelector('#confirmDlg').open)), await state(p));
    ok('par to paziņo', (await text(p, '#toasts')).includes('Atrasts jauns mērķis'), await text(p, '#toasts'));
    await place(p, [A, OUT]);
    ok('iepriekšējais atkal redzams: paņem to', await usesNow(p, 1, 9000), await state(p));
    // Jauna, bet vingrinājumam nederīga lapa: to parāda, sākt neļauj, derīgā atkal to nomaina.
    const wrong = await shapesSheet(p, 3);
    await load(p, [L.sheets[0], wrong], [A, OUT]);
    await usesNow(p, 1);
    await place(p, [OUT, B]);
    ok('nederīga jaunā lapa: sākt neļauj', await is(p, () => window.__s.targetIndex === 2 && !!window.__s.wrongSheet) && await p.isDisabled('#soloStart'), await state(p));
    await place(p, [A, B]);
    ok('derīgā lapa atkal redzama: paņem to', await usesNow(p, 1) && await is(p, () => !window.__s.wrongSheet), await state(p));
    noErrors(p);
  },
  async jauta(b) {
    for (const [name, vp, lang] of [['dators', { width: 1366, height: 768 }], ['telefons', { width: 390, height: 844 }, 'en']]) {
      const p = await page(b, { vp, lang });
      await load(p, L.sheets.slice(0, 2), [A, B]);
      await training(p, 'p5');
      await usesNow(p, 1); await p.waitForTimeout(2500);
      await place(p, [OUT, B]);
      ok(`${name}: jautā par jau redzētu brīvu mērķi`, await asked(p), await state(p));
      const words = await p.$eval('#confirmDlg', (d) => d.innerText.replace(/\s+/g, ' '));
      ok(`${name}: teksts un pogas`, lang ? /Target 2 found.*Do not use.*Use/i.test(words) : /Atrasts mērķis 2.*Gredzenu mērķis.*Neizmantot.*Izmantot/i.test(words), words);
      ok(`${name}: logs ietilpst ekrānā`, await p.$eval('#confirmDlg', (d) => { const r = d.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }));
      await p.screenshot({ path: `shots/mekle-${name}.png` });
      await place(p, [A, B]);
      ok(`${name}: savs mērķis atgriežas, jautājums aizveras`, await is(p, () => !document.querySelector('#confirmDlg').open) && await usesNow(p, 1));
      await place(p, [OUT, B]);
      ok(`${name}: aizvērts pats, tāpēc jautā vēlreiz`, await asked(p));
      await p.click('#confirmCancel');
      await p.waitForTimeout(4500);
      ok(`${name}: „Neizmantot”: paliek pie sava un vairs nejautā`, (await state(p)).target === 1 && !(await p.evaluate(() => document.querySelector('#confirmDlg').open)));
      noErrors(p); await p.context().close();
      const q = await page(b, { vp, lang });
      await load(q, L.sheets.slice(0, 2), [A, B]);
      await training(q, 'p5');
      await usesNow(q, 1); await q.waitForTimeout(2500);
      await place(q, [OUT, B]);
      await asked(q); await q.click('#confirmOk');
      ok(`${name}: „Izmantot”: logs pāriet uz otru mērķi`, await usesNow(q, 2) && await is(q, () => !document.querySelector('#soloStart').disabled), await state(q));
      ok(`${name}: citiem jautājumiem poga paliek „Atcelt”`, await q.evaluate(async () => { const { confirmAction } = await import('/src/ui.js'); const done = confirmAction({ title: 'dlg.restartTitle', text: 'dlg.restartText', ok: 'dlg.restartOk' }); const t = document.querySelector('#confirmCancel').textContent; document.querySelector('#confirmDlg').close(); await done; return /Atcelt|Cancel/.test(t); }));
      noErrors(q); await q.context().close();
    }
  },
  async serija(b) {
    const p = await page(b);
    // Otrā lapa ārpus kadra labajā pusē; pagriežot kameru par 1000 px, tā ir pirmās vietā.
    const far = { x: A.x + 1000, y: 60, w: 400 };
    const start = async (id) => { await load(p, L.sheets.slice(0, 2), [A, far]); await training(p, id); await usesNow(p, 1); await p.waitForTimeout(300); await p.click('#soloStart'); await is(p, () => window.__s.state === 'live'); await p.waitForTimeout(700); };
    const shot = (k) => p.evaluate((n) => window.__sim.shot(n, 105, 148.5), k);
    await training(p, 'p5');
    ok('sākumā izslēgta', await p.getAttribute('#turnSet [data-turn=off]', 'aria-pressed') === 'true' && await p.getAttribute('#turnSolo [data-turn=off]', 'aria-pressed') === 'true');
    ok('pie nosaukuma ir jautājuma zīme ar skaidrojumu', await p.locator('#turnSolo').evaluate((n) => !!n.parentElement.querySelector('h3 .tip-btn')));
    await start('p5');
    await shot(0);
    await pan(p, -1000); await p.waitForTimeout(5000);
    let s = await state(p);
    ok('izslēgta: sērijā mērķi nemaina, trāpījums paliek', s.target === 1 && s.shots[0]?.[1] === 10 && s.state === 'live' && s.wide, s);
    await pan(p, 1000); await usesNow(p, 1);
    await p.evaluate(() => document.querySelector('#turnSolo [data-turn=on]').click());
    ok('slēdzis abās vietās un saglabāts', await p.evaluate(() => document.querySelector('#turnSet [data-turn=on]').getAttribute('aria-pressed') === 'true' && JSON.parse(localStorage.getItem('dryray_settings_v1')).ui.turning === true));
    await start('p5');
    await shot(0); await shot(0);
    await pan(p, -1000);
    ok('kamera pagriezta: skaita otro mērķi', await usesNow(p, 2, 9000), await state(p));
    s = await state(p);
    ok('iepriekšējie trāpījumi paliek pirmajam mērķim', JSON.stringify(s.shots) === '[[1,10],[1,10]]' && s.state === 'live', s);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: 'shots/mekle-serija.png' });
    await shot(1); await shot(1);
    s = await state(p);
    ok('jaunos skaita otrajam', JSON.stringify(s.shots) === '[[1,10],[1,10],[2,10],[2,10]]', s);
    await pan(p, 1000);
    ok('kamera pagriezta atpakaļ: atkal pirmais', await usesNow(p, 1, 9000), await state(p));
    await p.waitForTimeout(1500);
    await shot(0);
    await is(p, () => window.__s.state === 'done');
    s = await state(p);
    ok('sērija pabeigta ar mērķa numuriem', JSON.stringify(s.shots.map((x) => x[0])) === '[1,1,2,2,1]', s);
    ok('rezultātā kopsavilkums pa mērķiem', await is(p, () => [...document.querySelectorAll('#resultSplit tbody tr')].map((r) => r.innerText.replace(/\s+/g, ' ').trim()).join('|').startsWith('1 3 30')), await text(p, '#resultSplit'));
    await p.screenshot({ path: 'shots/mekle-rezultats.png', fullPage: true });
    const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1') || '{"list":[]}').list.at(-1)?.shots.map((x) => x.target));
    ok('vēsturē saglabāts mērķa numurs', JSON.stringify(kept) === '[1,1,2,2,1]', kept);
    // Kustības sākums: neviens viltus trāpījums, arī pagriežot vairākas reizes; šāviens ar kustīgu lapu, bet bez pagriešanas, paliek.
    await load(p, L.sheets.slice(0, 2), [A, far]); await training(p, 'free'); await usesNow(p, 1); await p.waitForTimeout(300);
    await p.click('#soloStart'); await is(p, () => window.__s.state === 'live');
    for (let i = 0; i < 8; i++) { await p.waitForTimeout(1800); await pan(p, i % 2 ? 1000 : -1000, 900); await usesNow(p, i % 2 ? 1 : 2, 9000); }
    s = await state(p);
    ok('astoņas pagriešanas, neviena viltus trāpījuma', s.shots.length === 0, s);
    await p.waitForTimeout(1500);
    await p.evaluate(() => { window.__s._turnShift = () => 0.005; });
    await shot(0); await p.waitForTimeout(900);
    s = await state(p);
    ok('nedaudz pakustējusies lapa bez pagriešanas: šāviens ieskaitīts', s.shots.length === 1 && s.shots[0][1] === 10, s);
    // Roka priekšā savam mērķim, otrs visu laiku stāv blakus: tā nav pagriezta kamera.
    await load(p, L.sheets.slice(0, 2), [A, B]);
    await training(p, 'p5'); await p.evaluate(() => { delete window.__s._turnShift; }); await usesNow(p, 1); await p.waitForTimeout(300);
    await p.click('#soloStart'); await is(p, () => window.__s.state === 'live'); await p.waitForTimeout(2000);
    await place(p, [OUT, B]); await p.waitForTimeout(5000);
    ok('aizsegts mērķis sērijā: uz blakus lapu nepāriet un nejautā', (await state(p)).target === 1 && !(await p.evaluate(() => document.querySelector('#confirmDlg').open)), await state(p));
    noErrors(p);
  },
  // Viena kamera, vairāki mērķi, „Netvert”: katrs atrastais mērķis pietuvināts savā loga daļā.
  async dala(b) {
    const views = [['dators', { width: 1366, height: 768 }, 'solo'], ['telefons', { width: 390, height: 844 }, 'solo'], ['vaditajs', { width: 1366, height: 768 }, 'instructor']];
    await Promise.all(views.map(async ([name, vp, role]) => {
      const p = await page(b, { vp, role });
      await load(p, L.sheets.slice(0, 3), [{ x: 40, y: 60, w: 260 }, { x: 440, y: 60, w: 260 }, { x: 840, y: 60, w: 260 }]);
      if (role === 'solo') await training(p, 'free');
      else { await L.enter(p); await L.pane(p, 'shooters'); await p.click('#shooterChooser [data-n="1"]'); await L.start(p); await is(p, () => !!window.__s); }
      await usesNow(p, 1);
      await p.evaluate(() => window.__s._chooseExtras([1, 2]));
      const tiles = role === 'solo' ? '.cam-tile' : '.win-tile';
      ok(`${name}: katram papildu mērķim sava daļa`, await is(p, (q) => document.querySelectorAll(q).length === 2, tiles), await p.locator(tiles).count());
      ok(`${name}: galvenais pietuvināts`, await close(p), await state(p));
      const zoomed = () => is(p, () => window.__s.extras.every((x) => x.paneSrc && x.paneSrc.x1 - x.paneSrc.x0 < 0.5));
      ok(`${name}: arī pārējie pietuvināti`, await zoomed());
      ok(`${name}: katra daļa ir redzama`, await p.$$eval(`${tiles} canvas`, (l) => l.every((c) => c.getBoundingClientRect().height > 80 && c.getContext('2d').getImageData(c.width / 2, c.height / 2, 1, 1).data[3] === 255)));
      await p.waitForTimeout(1500);
      await p.evaluate(() => window.__s._toggleArm());
      await p.waitForTimeout(900);
      for (const k of [0, 1, 2]) await p.evaluate((n) => window.__sim.shot(n, 105, 148.5), k);
      const got = await p.evaluate(() => window.__s.prepShots.map((x) => [x.target, x.score]));
      ok(`${name}: trāpījumi katram savi`, JSON.stringify(got) === '[[1,10],[2,10],[3,10]]', got);
      await p.screenshot({ path: `shots/mekle-dala-${name}.png` });
      await p.evaluate(() => window.__s._toggleArm());
      // Viens papildu mērķis pazūd: tikai tā daļa rāda visu attēlu.
      await place(p, [{ x: 40, y: 60, w: 260 }, OUT, { x: 840, y: 60, w: 260 }]);
      ok(`${name}: pazudušā mērķa daļa atiet no pietuvinājuma`, await is(p, () => { const [x, y] = window.__s.extras; return x.paneSrc.x1 - x.paneSrc.x0 > 0.95 && y.paneSrc.x1 - y.paneSrc.x0 < 0.5 && window.__s.viewSrc.x1 < 0.7; }));
      await p.evaluate(() => document.querySelector('#aroundSet [data-around=on]').click());
      ok(`${name}: ar „Tvert” viens pilns attēls kā līdz šim`, await is(p, (q) => !document.querySelectorAll(q).length, tiles) && await whole(p), await state(p));
      noErrors(p); await p.context().close();
    }));
  },
  // „Atmiņa”: vecā gredzenu lapa (2), jaunā figūru lapa. Brīvs numurs: paņem. Numurs jau ir citai lapai: pasaka.
  async numurs(b) {
    const p = await page(b);
    const shapes = await shapesSheet(p, 1);
    const left = { x: 30, y: 200, w: 300 }, top = { x: 420, y: 60, w: 300 }, right = { x: 850, y: 200, w: 300 };
    await load(p, [L.sheets[1]], [left]);
    await training(p, 'memory');
    ok('vecā lapa neder', await is(p, () => window.__s?.targetIndex === 1 && !!window.__s.wrongSheet), await state(p).catch(String));
    await load(p, [L.sheets[1], shapes, L.sheets[0]], [left, top, right]);
    ok('divas lapas ar numuru 1: paņem figūru lapu, ne gredzenu', await usesNow(p, 1) && await is(p, () => !window.__s.wrongSheet && !window.__s.twinTarget && Math.abs(window.__s.camera.markers.find((m) => m.id === 10).center.x - 420 / 1280) < 0.08), await state(p));
    await load(p, [L.sheets[1], shapes, shapes], [left, top, right]);
    ok('der abas ar numuru 1: to pasaka kartītē', await is(p, () => window.__s.twinTarget === 1 && !document.querySelector('.view-target .view-alert').classList.contains('hidden') && document.querySelector('.view-target .va-art').dataset.art === 'twin'), await state(p));
    await p.screenshot({ path: 'shots/mekle-numurs.png' });
    await load(p, [L.sheets[1], shapes], [left, top]);
    ok('derīgo lapu paņem pats', await usesNow(p, 1) && await is(p, () => !window.__s.wrongSheet && !window.__s.twinTarget), await state(p));
    noErrors(p);
  },
  // Brīvajā treniņā zonu lapai skaita zonas, gredzenu lapai punktus kā līdz šim nerāda; rezultātu nesaglabā.
  async zonas(b) {
    await Promise.all([['dators', { width: 1366, height: 768 }, 'lv'], ['telefons', { width: 390, height: 844 }, 'en']].map(async ([name, vp, lang]) => {
      const p = await page(b, { vp, lang });
      const zones = await printedSheet(p, 'silhouette-zones', 1), sheet = () => p.evaluate(() => window.__s.sheetFor()?.id || '');
      const saved = () => p.evaluate(() => Object.keys(localStorage).filter((k) => /result|history/i.test(k)).map((k) => localStorage.getItem(k)).join());
      await load(p, [zones, L.sheets[1]], [A, OUT]);
      await training(p, 'free');
      ok(`${name}: zonu lapa atpazīta`, await usesNow(p, 1) && await is(p, () => window.__s.sheetFor()?.id === 'silhouette-zones'), [await sheet(), await state(p)]);
      const before = await saved();
      await p.click('#soloStart'); await is(p, () => window.__s.isActive && window.__s.state === 'active', null, 20000); await p.waitForTimeout(900);
      await p.evaluate(() => window.__sim.shot(0, 105, 150)); await p.evaluate(() => window.__sim.shot(0, 20, 60));
      const got = await p.evaluate(async () => { const { zoneAt } = await import('/src/targets/zoneHit.js'), sh = window.__s.sheetFor(); return window.__s.shots.map((x) => [x.score, zoneAt(sh, x.u, x.v)?.score || 0]); });
      ok(`${name}: punkti pēc zonām`, got.length === 2 && got[0][0] > 0 && got[1][0] === 0 && got.every(([x, y]) => x === y), got);
      await p.screenshot({ path: `shots/mekle-zonas-${name}-treniņš.png` });
      await p.evaluate(() => { window.__s.stopEarly(); window.__s.finishHalted(); });
      ok(`${name}: rezultātā summa un lielākais iespējamais`, await is(p, () => window.__s.isDone), await state(p));
      await p.waitForTimeout(600);
      const shown = await p.evaluate(() => ({ text: document.querySelector('#resultOf')?.innerText || '', max: window.__s.maxPoints(window.__s.shots) }));
      ok(`${name}: punkti redzami rezultātā`, shown.text.includes(String(shown.max)), shown);
      ok(`${name}: brīvo treniņu nesaglabā`, await saved() === before);
      await p.screenshot({ path: `shots/mekle-zonas-${name}-rezultāts.png` });
      // Cita lapa: gredzenu mērķim zonas vairs neskaita.
      await training(p, 'free');
      await place(p, [OUT, A]);
      ok(`${name}: gredzenu lapai zonu nav`, await usesNow(p, 2) && await is(p, () => !window.__s.sheetFor()), [await sheet(), await state(p)]);
      // No brīvā treniņa uz precizitātes sēriju: zonu lapa vairs neder.
      await place(p, [A, OUT]);
      await usesNow(p, 1); await is(p, () => !!window.__s.sheetFor());
      // Brīvajā treniņā izvēlas 5 šāvienus: tā jau ir precizitātes sērija.
      await p.evaluate(() => document.querySelector('#shotPresets [data-n="5"]').click());
      ok(`${name}: mainot uz 5 šāvieniem, vajag gredzenu lapu`, await is(p, () => !window.__s.sheetFor() && window.__s.wrongSheet === 'silhouette-zones'), await state(p));
      await training(p, 'p5');
      ok(`${name}: precizitātes sērijā zonas neskaita un lapa neder`, await is(p, () => !window.__s.sheetFor() && window.__s.wrongSheet === 'silhouette-zones'), await state(p));
      noErrors(p); await p.context().close();
    }));
  },
  // 13.–48. koda lapas: kamera atrod, šāvienu ieskaita, izvēlē tās atver pēc pieprasījuma.
  async kodi(b) {
    const p = await page(b), list = await Promise.all([13, 30, 48].map((n) => printedSheet(p, { id: 'rings' }, n)));
    await load(p, [list[0], list[1]], [A, OUT]);
    await training(p, 'p5');
    ok('13. mērķi paņem pats', await usesNow(p, 13), await state(p));
    await load(p, [list[2]], [A]);
    ok('48. mērķi paņem pats', await usesNow(p, 48), await state(p));
    await p.evaluate(() => window.__s._toggleArm()); await p.waitForTimeout(900);
    await p.evaluate(() => window.__sim.shot(0, 105, 148.5));
    ok('trāpījums 48. mērķī', JSON.stringify(await p.evaluate(() => window.__s.prepShots.map((x) => x.score))) === '[10]', await p.evaluate(() => window.__s.prepShots));
    await p.evaluate(() => window.__s._toggleArm());
    await load(p, [list[2], list[1]], [A, B]);
    const box = await p.evaluateHandle(() => [...document.querySelectorAll('.multi-box')].find((x) => x.offsetParent) || document.querySelector('.multi-box'));
    await box.evaluate((x) => x.querySelector('.multi-check input').click());
    const count = () => box.evaluate((x) => [...x.querySelectorAll('[data-t]')].filter((y) => !y.classList.contains('hidden')).length);
    ok('izvēlē sākumā 1–12 un lietotais', await count() === 13, await count());
    await box.evaluate((x) => x.querySelector('.multi-more').click());
    ok('pēc pieprasījuma visi 48', await count() === 48, await count());
    await p.evaluate(() => [...document.querySelectorAll('.multi-box')].forEach((x) => x.querySelector('.multi-more').scrollIntoView({ block: 'end' })));
    await p.screenshot({ path: 'shots/mekle-kodi.png' });
    await box.evaluate((x) => x.querySelector('[data-t="29"]').click());
    ok('30. kā otrs mērķis tiek atrasts', await is(p, () => window.__s.extras.length === 1 && window.__s.extras[0].index === 29 && !!window.__s.extras[0].Hinv), await state(p));
    ok('vairāk par 12 mērķiem nevar', await p.evaluate(() => { window.__s.setExtras(Array.from({ length: 48 }, (_, i) => i)); const n = window.__s.extras.length; window.__s.setExtras([29]); return n; }) === 11);
    await p.reload(); await p.waitForSelector('#intro', { state: 'detached' });
    noErrors(p);
  },
  // Divi dalībnieki vienā kamerā: cita dalībnieka mērķi neņem un nepiedāvā.
  async divi(b) {
    const c = await L.ctx(b); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message));
    p.setDefaultTimeout(20000);
    await p.goto(URL); await p.waitForSelector('#intro', { state: 'detached' }); await L.enter(p);
    await p.evaluate(async () => { const { Shooter } = await import('/src/shooter.js'), up = Shooter.prototype.update; window.__all = new Set(); Shooter.prototype.update = function (...a) { window.__all.add(this); return up.apply(this, a); }; });
    await load(p, L.sheets.slice(0, 2), [A, B]);
    await L.pane(p, 'shooters'); await p.click('#shooterChooser [data-n="2"]'); await L.start(p);
    const both = () => p.evaluate(() => [...window.__all].sort((x, y) => x.index - y.index).map((s) => [s.targetIndex + 1, s.targetProblem, s.wide]));
    ok('abi mērķi atrasti', await is(p, () => window.__all.size === 2 && [...window.__all].every((s) => s.H && !s.targetProblem), null, 30000), await both());
    await p.waitForTimeout(2500);
    await place(p, [OUT, B]); await p.waitForTimeout(6000);
    let s = await both();
    ok('pirmais otra mērķi neņem un nejautā', s[0][0] === 1 && s[0][1] === 'lost' && s[1][0] === 2 && s[1][1] === '' && !(await p.evaluate(() => document.querySelector('#confirmDlg').open)), s);
    ok('attālina tikai pirmā logu', s[0][2] === true && s[1][2] === false, s);
    // Pirmajam noliek jaunu, brīvu lapu.
    await load(p, [L.sheets[2], L.sheets[1]], [A, B]); await p.waitForTimeout(3500);
    s = await both();
    ok('jaunu brīvu lapu paņem tikai tas, kura mērķis pazudis', s[0][0] === 3 && s[1][0] === 2, s);
    noErrors(p);
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log('KĻŪDA', grp, e.message.split('\n').slice(0, 4).join(' ')); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
