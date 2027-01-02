// Paziņojumi dalībnieka logā: mērķi neredz, kamera nav atrasta, aizsegta vai apstājusies. IMITĒTA kamera.
// Lietojums: node bridinajumi.cjs 8111 [kartites|nepareizs|vairaki|atskirt|kameras]
const L = require('./lib.cjs');
const port = process.argv[2] || 8111;
let failed = 0;
const ok = (name, pass, extra = '') => { if (!pass) failed++; console.log(`${pass ? 'OK' : 'KĻŪDA'} ${name}${extra ? `: ${extra}` : ''}`); };

async function run(b, name, viewport, language) {
  const c = await L.ctx(b, viewport);
  if (viewport.width < 700) await c.addInitScript(() => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'solo', setup: {} })); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const tag = `${name} ${language}`;
  await p.goto(`http://127.0.0.1:${port}/`);
  await p.waitForSelector('#intro', { state: 'detached' });
  if (viewport.width > 700) await L.enter(p);
  if (language === 'en') await L.lang(p, 'en');
  await p.evaluate(async (s) => {
    const { CameraController } = await import('/src/camera.js');
    const start = CameraController.prototype.start;
    CameraController.prototype.start = function (...a) { window.__cam = this; return start.apply(this, a); };
    const { Shooter } = await import('/src/shooter.js');
    const up = Shooter.prototype.update;
    Shooter.prototype.update = function (...a) { window.__sh = this; return up.apply(this, a); };
    await window.__sim.load([s], [{ x: 440, y: 60, w: 400 }]);
  }, L.sheets[0]);
  if (viewport.width > 700) { await L.pane(p, 'shooters'); await p.click('#shooterChooser [data-n="1"]'); await L.start(p); }
  else {
    await p.click('#homeSolo a[href="#/vingrinajumi"]');
    await p.click('#exList [data-ex=p3]');
    await p.waitForSelector('#safetyDlg[open]'); await p.click('#safetyOk');
  }
  const alert = (art) => p.waitForSelector(`.view-target .view-alert:not(.hidden) .va-art[data-art=${art}]`, { timeout: 15000 }).then(() => true, () => false);
  const calm = () => p.waitForFunction(() => window.__cam?.ready && document.querySelector('.view-target .view-alert').classList.contains('hidden')
    && /^(Gatavs|Ready)/.test(document.querySelector('.phase').textContent), null, { timeout: 30000 }).then(() => true, () => false);
  const words = () => p.$eval('.view-target .va-text', (n) => n.innerText.replace(/\n/g, ' · '));
  // Kartīte ietilpst logā, un poga ir spiežama.
  const fits = () => p.evaluate(() => {
    const box = document.querySelector('.view-target').getBoundingClientRect(), card = document.querySelector('.view-target .va-card').getBoundingClientRect();
    return card.left >= box.left - 1 && card.right <= box.right + 1 && card.top >= box.top - 1 && card.bottom <= box.bottom + 1;
  });
  const shot = (what) => p.screenshot({ path: `${__dirname}/shots/bridinajumi_${name}_${language}_${what}.png` });
  const state = async (what, art) => { const seen = await alert(art); await p.waitForTimeout(900); ok(`${tag}: ${what}`, seen && await fits(), seen ? await words() : 'nav'); await shot(what.split(' ')[0]); };

  ok(`${tag}: kad viss kārtībā, paziņojuma nav`, await calm(), await p.textContent('.phase'));
  // Aizsegti trīs stūra kodi: abi kreisie un augšējais labais.
  await p.evaluate(() => { const s = window.__sim; s.page = s.imgs[0]; const c = document.createElement('canvas'); c.width = s.page.width; c.height = s.page.height; const g = c.getContext('2d'); g.drawImage(s.page, 0, 0); g.fillStyle = '#ddd'; g.fillRect(0, 0, c.width, c.height * 0.4); g.fillRect(0, 0, c.width * 0.5, c.height); s.imgs = [c]; });
  await state('merkis pazudis', 'target');
  ok(`${tag}: rāda, cik kodu redz`, /1/.test(await words()) && await p.locator('.view-target .va-corner.on').count() === 1, await words());
  await p.evaluate(() => { window.__sim.imgs = [window.__sim.page]; });
  ok(`${tag}: mērķis atkal redzams, paziņojums pazūd`, await calm());

  // Divas lapas ar vienu numuru: kartīte ar saiti uz druku.
  await p.evaluate(() => { const s = window.__sim; s.old = [s.imgs, s.pos]; s.pos = [{ x: 180, y: 60, w: 400 }, { x: 700, y: 60, w: 400 }]; s.imgs = [s.imgs[0], s.imgs[0]]; });
  await state('vienadi merki', 'twin');
  ok(`${tag}: druka ar brīvu numuru`, await p.isVisible('.view-target .va-print') && /from=2&/.test(await p.getAttribute('.view-target .va-print', 'href')), await p.getAttribute('.view-target .va-print', 'href'));
  await p.evaluate(() => { [window.__sim.imgs, window.__sim.pos] = window.__sim.old; });
  ok(`${tag}: viena lapa, paziņojums pazūd`, await calm());

  // Roka uz objektīva: attēls nav melns, bet malu nav; kameras troksnis paliek.
  await p.evaluate(() => {
    const s = window.__sim; s.keep = [s.imgs, s.bg]; s.imgs = []; s.bg = '#4a2620';
    s.noise = setInterval(() => { const n = Math.round(Math.random() * 6); s.bg = `rgb(${70 + n},${36 + n},${30 + n})`; }, 30);
  });
  await state('roka uz objektiva', 'covered');
  await p.evaluate(() => { const s = window.__sim; clearInterval(s.noise); [s.imgs, s.bg] = s.keep; });
  ok(`${tag}: roku noņem, paziņojums pazūd`, await calm());

  await p.evaluate(() => { window.__sim.dim = 0; });
  await state('melns attels', 'covered');
  await p.evaluate(() => { window.__sim.dim = 1; });
  ok(`${tag}: attēls atjaunojas`, await calm());

  await p.evaluate(() => window.__sim.streams.at(-1).getTracks().forEach((t) => { window.__stop = t; t.stop(); }));
  await state('apstajusies kamera', 'frozen');
  await p.evaluate(() => { window.__stop.dispatchEvent(new Event('ended')); });
  await state('atvienota kamera', 'missing');
  await p.click('.cam-retry');
  ok(`${tag}: „Atjaunot kameru” paziņojumu noņem`, await calm());
  // Kameras nav vispār: pēc mēģinājuma atjaunot redzams iemesls.
  await p.evaluate(() => { window.__ask = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('none', 'NotFoundError'); }; window.__stop = window.__sim.streams.at(-1).getTracks()[0]; window.__stop.stop(); window.__stop.dispatchEvent(new Event('ended')); });
  await alert('missing'); await p.click('.cam-retry'); await p.waitForTimeout(500);
  await state('nav kameras', 'missing');
  ok(`${tag}: teksts par neatrastu kameru`, /nav atrasta|not found/i.test(await words()), await words());
  await p.evaluate(() => { navigator.mediaDevices.getUserMedia = window.__ask; });
  await p.evaluate(() => { const s = window.__sim; s.page = s.imgs[0]; const c = document.createElement('canvas'); c.width = s.page.width; c.height = s.page.height; const g = c.getContext('2d'); g.drawImage(s.page, 0, 0); g.fillStyle = '#ddd'; g.fillRect(0, 0, c.width, c.height * 0.3); s.imgs = [c]; });
  await p.click('.cam-retry');
  // Mērķi nosaka no jauna, kā pirmajā atvēršanā.
  await p.waitForFunction(() => window.__cam.ready); await p.evaluate(() => window.__sh._recalibrate());
  await state('neatrasts merkis', 'target');
  ok(`${tag}: neatrasts mērķis, redz 2 kodus`, /(nav atrasts|not found)[\s\S]*2/i.test(await words()), await words());
  await p.evaluate(() => { window.__sim.imgs = [window.__sim.page]; });
  ok(`${tag}: kamera atrasta, paziņojums pazūd`, await calm());
  ok(`${tag}: nav JS kļūdu`, !errs.length, errs.join());
  await c.close();
}

async function group(b, n, cams) {
  const c = await L.ctx(b, { width: 1366, height: 768 });
  const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/`);
  await p.waitForSelector('#intro', { state: 'detached' });
  await L.enter(p);
  await p.evaluate(async (sheets) => {
    const { Shooter } = await import('/src/shooter.js');
    const up = Shooter.prototype.update; window.__all = [];
    Shooter.prototype.update = function (...a) { window.__all[this.index - 1] = this; return up.apply(this, a); };
    await window.__sim.load([sheets[0]], [{ x: 440, y: 60, w: 400 }]);
    window.__sheets = await Promise.all(sheets.map((u) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = u; })));
    // Aina vienai kamerai: scene(id, (g, trokšņa funkcija) => zīmē); attēlā vienmēr ir neliels troksnis kā īstai kamerai.
    window.__scene = (id, fn) => {
      const s = window.__sim, had = s.views[id], v = had?.canvas || Object.assign(document.createElement('canvas'), { width: 1280, height: 720 });
      const g = v.getContext('2d'); const me = {}; v.__me = me;
      (function paint() {
        if (v.__me !== me) return;
        fn(g);
        g.fillStyle = `rgba(255,255,255,${Math.random() * 0.02})`; g.fillRect(0, 0, 1280, 720);
        requestAnimationFrame(paint);
      })();
      s.views[id] = { canvas: v, dot: null };
    };
    window.__fill = (g, color) => { g.fillStyle = color; g.fillRect(0, 0, 1280, 720); };
    window.__page = (g, k, x = 440, w = 400) => g.drawImage(window.__sheets[k], x, 60, w, w * 297 / 210);
    for (const id of ['camA', 'camB']) window.__scene(id, (g) => { window.__fill(g, '#6a6a6a'); window.__page(g, id === 'camA' ? 0 : 1); });
  }, L.sheets);
  await L.pane(p, 'shooters');
  await p.press(`#shooterChooser [data-n="${n}"]`, 'Enter');
  if (cams > 1) { await L.pane(p, 'cameras'); await p.press(`#cameraChooser [data-n="${cams}"]`, 'Enter'); }
  await L.start(p);
  return p;
}
// Kas redzams k-tajā dalībnieka logā: '' vai kartītes teksts.
const card = (p, k = 0, sel = '.view-target > .view-alert') => p.evaluate(([i, q]) => {
  const box = document.querySelectorAll('.shooter')[i].querySelector(q);
  return !box || box.classList.contains('hidden') ? '' : `${box.querySelector('.va-art').dataset.art}|${box.querySelector('.va-title').textContent}|${box.querySelector('.va-hint').textContent}`;
}, [k, sel]);
const settle = (p, want, k, sel) => p.waitForFunction(([w, i, q]) => {
  const box = document.querySelectorAll('.shooter')[i].querySelector(q);
  const now = !box || box.classList.contains('hidden') ? '' : `${box.querySelector('.va-art').dataset.art}|${box.querySelector('.va-title').textContent}`;
  return w ? now.startsWith(w) : now === '';
}, [want, k || 0, sel || '.view-target > .view-alert'], { timeout: 15000 }).then(() => true, () => false);

// Līdzīgas situācijas nedrīkst sajaukt.
async function atskirt(b) {
  const p = await group(b, 1, 1);
  const ready = () => p.waitForFunction(() => window.__all[0]?.H && !window.__all[0].targetProblem && window.__all[0].camera.markers.length >= 4, null, { timeout: 30000 });
  const good = () => p.evaluate(() => window.__scene('camA', (g) => { window.__fill(g, '#6a6a6a'); window.__page(g, 0); }));
  const say = async (name, scene, want) => {
    await good(); await ready(); await settle(p, '');
    await p.evaluate((code) => window.__scene('camA', new Function('g', code)), scene);
    if (!want) await p.waitForTimeout(3500);
    const right = await settle(p, want);
    ok(name, right, await card(p) || 'kartītes nav');
  };
  await ready();
  await say('tukša gaiša siena ir „mērķis nav redzams”, nevis aizsegta kamera', "window.__fill(g,'#b9b9b4')", 'target|Mērķis nav redzams');
  await say('dzeltenīga siena lampas gaismā nav aizsegta kamera', "window.__fill(g,'#b4966e')", 'target|');
  await say('roka uz objektīva: aizsegta', "window.__fill(g,'#5a2620')", 'covered|Kamera ir aizsegta');
  await say('gaismā caurspīdīga roka: aizsegta', "window.__fill(g,'#d0503c')", 'covered|Kamera ir aizsegta');
  await say('gandrīz tumša telpa: pasaka abas iespējas', "window.__fill(g,'#1e1e20')", 'covered|Kamera aizsegta vai ir tumšs');
  await say('melns attēls', "window.__fill(g,'#000')", 'covered|Kameras attēls ir melns');
  await say('roka pār malu, visi kodi redzami: kartītes nav', "window.__fill(g,'#6a6a6a');window.__page(g,0);g.fillStyle='#5a2620';g.fillRect(0,0,420,720)", '');
  await say('roka pār pusi objektīva: mērķis nav redzams', "window.__fill(g,'#6a6a6a');window.__page(g,0);g.fillStyle='#5a2620';g.fillRect(0,0,1280,560);g.fillRect(0,0,700,720)", 'target|Mērķis nav redzams');
  // Brīvu lapu programma paņem pati (mekle.cjs); padoms vajadzīgs, ja to lieto cits dalībnieks.
  await p.evaluate(() => { const s = window.__all[0]; s.__owner = s.targetOwner; s.targetOwner = (i) => (i === 2 ? {} : null); });
  await say('kadrā cita dalībnieka lapa: nosauc abus numurus', "window.__fill(g,'#6a6a6a');window.__page(g,2)", 'target|');
  ok('citas lapas padoms', /redz mērķi 3, bet šeit vajag mērķi 1/.test(await card(p)), await card(p));
  await p.evaluate(() => { const s = window.__all[0]; s.targetOwner = s.__owner; });
  await good(); await ready();
  await p.evaluate(() => { const c = window.__all[0].camera; Object.defineProperty(c, 'dark', { configurable: true, get: () => true, set() {} }); });
  await p.waitForTimeout(500);
  ok('ļoti tumšs attēls, bet mērķa kodi redzami: kartītes nav', await card(p) === '', await card(p));
  await p.evaluate(() => { delete window.__all[0].camera.dark; });
  // Kameras kļūdas: katrai savs iemesls.
  for (const [error, want] of [['NotFoundError', 'missing|Kamera nav atrasta'], ['NotReadableError', 'busy|Kamera ir aizņemta'], ['NotAllowedError', 'denied|Kamera nav atļauta'], ['TypeError', 'missing|Kameru neizdevās ieslēgt']]) {
    await p.evaluate((name) => { window.__ask ||= navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('x', name); }; const cam = window.__all[0].camera; cam.track.stop(); cam.track.dispatchEvent(new Event('ended')); window.__all[0].onRetryCamera(cam); }, error);
    ok(`${error}`, await settle(p, want), await card(p));
    await p.evaluate(() => { navigator.mediaDevices.getUserMedia = window.__ask; });
    await p.click('.view-target .cam-retry'); await ready();
  }
  ok('nav JS kļūdu', !p.errs.length, p.errs.join());
  await p.context().close();
}

// Katram logam sava kamera, un katrai papildu kamerai sava kartīte.
async function kameras(b) {
  const p = await group(b, 2, 2);
  await p.waitForFunction(() => window.__all.length === 2 && window.__all.every((s) => s.H), null, { timeout: 40000 });
  ok('divas kameras', await p.evaluate(() => window.__all[0].camera !== window.__all[1].camera));
  await p.evaluate(() => window.__scene('camB', (g) => window.__fill(g, '#5a2620')));
  ok('aizsegta 2. kamera: kartīte 2. logā', await settle(p, 'covered|', 1), await card(p, 1));
  ok('1. logā kartītes nav', await card(p, 0) === '', await card(p, 0));
  await p.evaluate(() => { const t = window.__all[0].camera.track; t.stop(); t.dispatchEvent(new Event('ended')); });
  ok('atvienota 1. kamera: katram logam sava kartīte', await settle(p, 'missing|', 0) && await settle(p, 'covered|', 1), `${await card(p, 0)} / ${await card(p, 1)}`);
  await p.screenshot({ path: `${__dirname}/shots/bridinajumi_divi_logi.png` });
  ok('nav JS kļūdu', !p.errs.length, p.errs.join());
  await p.context().close();

  const q = await group(b, 1, 1);
  await q.waitForFunction(() => window.__all[0]?.H, null, { timeout: 40000 });
  await q.waitForSelector('.win-cam-add:not(.hidden)'); await q.click('.win-cam-add');
  await q.waitForFunction(() => window.__all[0].posts.length === 1 && window.__all[0].posts[0].H, null, { timeout: 30000 });
  const tile = '.win-tile .view-alert';
  ok('papildu kamera redz mērķi: kartītes nav', await settle(q, '', 0, tile));
  await q.evaluate(() => window.__scene('camB', (g) => window.__fill(g, '#5a2620')));
  ok('aizsegta papildu kamera: kartīte tās attēlā', await settle(q, 'covered|', 0, tile) && await card(q) === '', await card(q, 0, tile));
  await q.evaluate(() => window.__scene('camB', (g) => window.__fill(g, '#b9b9b4')));
  ok('papildu kamera neredz mērķi', await settle(q, 'target|Mērķis nav redzams', 0, tile), await card(q, 0, tile));
  await q.evaluate(() => { const t = window.__all[0].posts[0].camera.track; t.stop(); t.dispatchEvent(new Event('ended')); });
  ok('atvienota papildu kamera', await settle(q, 'missing|', 0, tile) && await card(q) === '', await card(q, 0, tile));
  await q.screenshot({ path: `${__dirname}/shots/bridinajumi_papildu.png` });
  await q.evaluate(() => window.__scene('camB', (g) => { window.__fill(g, '#6a6a6a'); window.__page(g, 1); }));
  await q.click('.win-tile');
  ok('pieskāriens papildu kameru atjauno', await settle(q, '', 0, tile), await card(q, 0, tile));
  ok('nav JS kļūdu (papildu)', !q.errs.length, q.errs.join());
  await q.context().close();
}

// Nepareiza lapa (gredzeni „Atmiņā”): kartīte, lodziņš ar atrasto un vajadzīgo; arī ar aizsegtiem stūriem tā paliek nepareiza.
async function printed(c, id) {
  const p = await c.newPage();
  await p.setViewportSize({ width: 1000, height: 1300 });
  await p.goto(`http://127.0.0.1:${port}/targets/generator.html?t=${id}&n=1`);
  await p.waitForSelector('.sheet image');
  await p.addStyleTag({ content: '.bar{display:none}' });
  await p.waitForTimeout(400);
  const url = `data:image/png;base64,${(await (await p.$('.sheet')).screenshot()).toString('base64')}`;
  await p.close();
  return url;
}
async function nepareizs(b, name, viewport, language) {
  const c = await L.ctx(b, viewport), tag = `${name} ${language}`;
  await c.addInitScript(() => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'solo', setup: {} })); });
  const p = await c.newPage(); p.setDefaultTimeout(30000);
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/`);
  await p.waitForSelector('#intro', { state: 'detached' });
  const shapes = await printed(c, 'shapes');
  await p.bringToFront();
  if (language === 'en') await L.lang(p, 'en');
  await p.evaluate(async ([rings, good]) => {
    const { Shooter } = await import('/src/shooter.js');
    const up = Shooter.prototype.update, over = Shooter.prototype._drawTargetOverlay;
    Shooter.prototype.update = function (...a) { window.__s = this; return up.apply(this, a); };
    window.__drawn = 0;
    Shooter.prototype._drawTargetOverlay = function (...a) { window.__drawn++; return over.apply(this, a); };
    const im = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; });
    window.__im = { rings: await im(rings), good: await im(good) };
    const hand = document.createElement('canvas'); hand.width = 210; hand.height = 297; const g = hand.getContext('2d'); g.fillStyle = '#b98a70'; g.fillRect(0, 0, 210, 297);
    // Roka pār lapas labo pusi: redzami tikai abi kreisie kodi.
    window.__put = (what, covered) => { const s = window.__sim; s.pos = [{ x: 440, y: 60, w: 400 }, { x: 640, y: 10, w: 460 }]; s.imgs = covered ? [window.__im[what], hand] : [window.__im[what]]; };
    window.__put('rings');
  }, [L.sheets[0], shapes]);
  await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
  await p.click('#exList [data-ex=memory]');
  await p.click('.drill-dialog button[value=ok]');
  await p.click('#safetyOk');
  const at = '.view-target > .view-alert';
  const is = (art) => p.waitForSelector(`${at}:not(.hidden) .va-art[data-art=${art}]`, { timeout: 15000 }).then(() => true, () => false);
  const noStart = () => p.isDisabled('#drillStart');
  const figures = async (ms = 700) => { await p.evaluate(() => { window.__drawn = 0; }); await p.waitForTimeout(ms); return p.evaluate(() => window.__drawn); };
  const words = () => p.$eval(at, (n) => n.innerText.replace(/\n+/g, ' · '));
  const shot = (what) => p.screenshot({ path: `${__dirname}/shots/bridinajumi_${name}_${language}_${what}.png` });
  ok(`${tag}: nepareizai lapai ir kartīte`, await is('wrong'), await words());
  await p.waitForTimeout(500); await shot('nepareizs');
  const said = await words();
  ok(`${tag}: nosauc atrasto un vajadzīgo`, language === 'en' ? /Wrong target/i.test(said) && /Found/i.test(said) : /Nav īstais mērķis/i.test(said) && /Gredzenu mērķis/.test(said) && /Figūras un cipari/.test(said), said);
  ok(`${tag}: lodziņā dzīvs attēls un vajadzīgais zīmējums`, await p.evaluate((q) => [...document.querySelectorAll(`${q} .va-found canvas`)].every((v) => { const d = v.getContext('2d').getImageData(0, 0, v.width, v.height).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 16) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); } return hi - lo > 80; }), at) && await p.isVisible(`${at} .va-found`));
  ok(`${tag}: kartīte un lodziņš ir logā un nepārklājas`, await p.evaluate((q) => { const r = (x) => document.querySelector(x).getBoundingClientRect(), v = r('.view-target'), a = r(`${q} .va-card`), f = r(`${q} .va-found`); const inside = (k) => k.left >= v.left - 1 && k.right <= v.right + 1 && k.top >= v.top - 1 && k.bottom <= v.bottom + 1; return inside(a) && inside(f) && (f.bottom <= a.top || f.right <= a.left); }, at));
  ok(`${tag}: figūras uz nepareizas lapas nezīmē, sākt nevar`, await figures() === 0 && await noStart());
  await p.evaluate(() => window.__put('rings', true));
  await p.waitForTimeout(1000);
  const drawn = await figures(8000);
  await shot('nepareizs_aizsegts');
  ok(`${tag}: divi stūri aizsegti: joprojām nepareizs, figūru nav, sākt nevar`, drawn === 0 && await noStart() && await is('wrong') && await p.evaluate(() => window.__s.camera.markers.length) === 2, `${drawn} ${await p.textContent('.phase')}`);
  await p.evaluate(() => window.__put('good'));
  await p.waitForFunction(() => !document.querySelector('#drillStart').disabled).catch(() => {});
  ok(`${tag}: pareizā lapa: kartītes nav, figūras redzamas, var sākt`, await p.isHidden(at) && await figures() > 0 && !await noStart());
  await p.evaluate(() => window.__put('good', true));
  const part = await is('target'); await p.waitForTimeout(400); await shot('aizsegts');
  ok(`${tag}: pareizā lapa ar diviem aizsegtiem stūriem: kartīte, sākt nevar`, part && await noStart() && await figures() === 0 && /2/.test(await words()), await words());
  await p.evaluate(() => window.__put('good'));
  await p.waitForFunction(() => !document.querySelector('#drillStart').disabled).catch(() => {});
  ok(`${tag}: roku noņem, var sākt`, !await noStart() && await p.isHidden(at));
  await p.click('#drillStart'); await p.waitForFunction(() => window.__s.isActive);
  // Strauja „roka” imitācijā pati skaitītos par šāvienu, tāpēc sērijā atņem tikai divus kodus.
  await p.evaluate(() => { let all = window.__s.camera.markers; Object.defineProperty(window.__s.camera, 'markers', { configurable: true, get: () => all.slice(0, 2), set: (v) => { all = v; } }); });
  await p.waitForTimeout(2500);
  ok(`${tag}: sērijas laikā divi aizsegti stūri neko neaptur`, await p.evaluate(() => window.__s.isActive && !window.__s.targetProblem), await p.evaluate(() => JSON.stringify([window.__s.state, window.__s.targetProblem, window.__s.shots.length, document.querySelector('.drill-message').textContent])));
  ok(`${tag}: nav JS kļūdu`, !errs.length, errs.join());
  await c.close();
}

// Viena persona, divi mērķi vienā kamerā: pilns zīmējums un brīdinājums arī papildu mērķim.
async function vairaki(b) {
  const c = await L.ctx(b, { width: 1366, height: 768 });
  await c.addInitScript(() => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'solo', setup: {} })); });
  const p = await c.newPage(); p.setDefaultTimeout(30000);
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/`);
  await p.waitForSelector('#intro', { state: 'detached' });
  await p.evaluate(async (sheets) => {
    const { Shooter } = await import('/src/shooter.js');
    const up = Shooter.prototype.update; Shooter.prototype.update = function (...a) { window.__s = this; return up.apply(this, a); };
    const top = Shooter.prototype._drawOrientation; window.__top = 0;
    Shooter.prototype._drawOrientation = function (...a) { window.__top++; return top.apply(this, a); };
    const frame = Shooter.prototype.render; window.__frames = 0;
    Shooter.prototype.render = function (...a) { window.__frames++; return frame.apply(this, a); };
    await window.__sim.load(sheets, [{ x: 150, y: 120, w: 280 }, { x: 800, y: 120, w: 280 }]);
  }, L.sheets.slice(0, 2));
  await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
  await p.click('#exList [data-ex=p5]'); await p.click('#safetyOk');
  await p.waitForFunction(() => window.__s?.H);
  await p.click('.shooter .details-toggle');
  await p.waitForTimeout(300);
  ok('attēla pogas neaizsedz paneli', await p.evaluate(() => { const d = document.querySelector('.details').getBoundingClientRect(); return [...document.querySelectorAll('.shooter-head button')].filter((x) => x.offsetWidth).every((x) => { const r = x.getBoundingClientRect(); return r.left >= d.right || r.right <= d.left || r.bottom <= d.top || r.top >= d.bottom; }); }));
  ok('attēla pogas ir vienā rindā virs attēla', await p.evaluate(() => { const v = document.querySelector('.view-target').getBoundingClientRect(), r = [...document.querySelectorAll('.shooter-head button')].filter((x) => x.offsetWidth).map((x) => x.getBoundingClientRect()); return r.length > 2 && r.every((x) => x.bottom <= v.top + 1 && Math.abs(x.top - r[0].top) < 2); }));
  await p.click('.shooter .multi-check input'); await p.click('.shooter .multi-box [data-t="1"]');
  await p.waitForFunction(() => window.__s.extras[0]?.H && !document.querySelector('#soloStart').disabled);
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${__dirname}/shots/bridinajumi_vairaki_panelis.png` });
  await p.click('.shooter .details-close');
  await p.waitForTimeout(400);
  const per = () => p.evaluate(async () => { window.__top = window.__frames = 0; await new Promise((r) => setTimeout(r, 500)); return window.__top / window.__frames; });
  const two = await per();
  ok('abiem mērķiem pilns zīmējums', two === 2, two);
  await p.screenshot({ path: `${__dirname}/shots/bridinajumi_vairaki.png` });
  const says = (re) => p.waitForFunction((x) => { const a = document.querySelector('.view-target > .view-alert'); return !a.classList.contains('hidden') && new RegExp(x).test(a.innerText.toUpperCase()); }, re, { timeout: 8000 }).then(() => true, () => false);
  const none = () => p.waitForFunction(() => document.querySelector('.view-target > .view-alert').classList.contains('hidden'), null, { timeout: 8000 }).then(() => true, () => false);
  ok('viss redzams: kartītes nav', await none());
  await p.evaluate(() => { document.querySelector('#app').dataset.feed = 'camera'; window.__s.setShotCount?.(5); });
  await p.click('#soloStart'); await p.waitForFunction(() => window.__s.isLive);
  await p.evaluate(() => { document.querySelector('#app').dataset.feed = 'camera'; });
  await p.waitForTimeout(500);
  await p.evaluate(() => { const s = window.__sim; s.pos[1] = { x: 800, y: 2000, w: 280 }; });
  ok('sērijā pazūd papildu mērķis: kartīte ar numuru', await says('MĒRĶIS 2 NAV REDZAMS') && (await p.textContent('.phase')) === 'Mērķis 2 nav redzams', await p.textContent('.phase'));
  const names = await p.$$eval('.cam-label', (all) => all.map((n) => n.textContent).filter((x) => /Mērķis 2/.test(x)));
  ok('pazudušā mērķa logā paraksts nesaka „atrasts”', names.length > 0 && names.every((x) => /nav redzams/.test(x)), names.join());
  await p.screenshot({ path: `${__dirname}/shots/bridinajumi_vairaki_pazudis.png` });
  await p.evaluate(() => { window.__sim.pos[1] = { x: 800, y: 120, w: 280 }; });
  ok('atgriežas: kartīte pazūd', await none());
  await p.evaluate(() => { window.__drift = setInterval(() => { window.__sim.pos[1] = { ...window.__sim.pos[1], x: window.__sim.pos[1].x + (window.__k = -(window.__k || 40)) }; }, 400); });
  ok('papildu mērķis kustas: kartīte ar numuru', await says('MĒRĶIS 2 KUSTAS'));
  await p.evaluate(() => { clearInterval(window.__drift); window.__sim.pos[1] = { x: 860, y: 140, w: 280 }; });
  ok('nostājas jaunā vietā: kartīte pazūd', await none());
  await p.waitForTimeout(1500);
  await p.evaluate(async () => { window.__s.shots.length = 0; await window.__sim.shot(1, 105, 148.5); await window.__sim.shot(0, 105, 148.5); });
  const got = await p.evaluate(() => window.__s.shots.map((x) => [x.target, x.score]));
  ok('jaunajā vietā centrs ir 10, otrs mērķis kā bija', JSON.stringify(got) === '[[2,10],[1,10]]', JSON.stringify(got));
  await p.evaluate(() => { window.__sim.pos[0] = { x: 150, y: 2000, w: 280 }; });
  ok('pazūd galvenais: kartīte ar tā numuru', await says('MĒRĶIS 1 NAV REDZAMS'));
  ok('nav JS kļūdu (vairāki)', !errs.length, errs.join());
  await c.close();
}

(async () => {
  const b = await L.launch();
  try {
    const only = process.argv[3];
    if (!only || only === 'kartites') await Promise.all([
      run(b, 'dators', { width: 1366, height: 768 }, 'lv'),
      run(b, 'telefons', { width: 390, height: 844 }, 'lv'),
      run(b, 'telefons', { width: 390, height: 844 }, 'en')
    ]);
    if (!only || only === 'nepareizs') await Promise.all([
      nepareizs(b, 'dators', { width: 1366, height: 768 }, 'lv'),
      nepareizs(b, 'telefons', { width: 390, height: 844 }, 'lv'),
      nepareizs(b, 'telefons', { width: 390, height: 844 }, 'en')
    ]);
    if (!only || only === 'vairaki') await vairaki(b);
    if (!only || only === 'atskirt') await atskirt(b);
    if (!only || only === 'kameras') await kameras(b);
  } catch (e) { failed++; console.log('KĻŪDA', e.message.split('\n').slice(0, 4).join(' ')); }
  await b.close();
  process.exit(failed ? 1 : 0);
})();
