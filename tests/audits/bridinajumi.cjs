// Paziņojumi dalībnieka logā: mērķi neredz, kamera nav atrasta, aizsegta vai apstājusies. IMITĒTA kamera.
// Lietojums: node bridinajumi.cjs 8111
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

(async () => {
  const b = await L.launch();
  try {
    await Promise.all([
      run(b, 'dators', { width: 1366, height: 768 }, 'lv'),
      run(b, 'telefons', { width: 390, height: 844 }, 'lv'),
      run(b, 'telefons', { width: 390, height: 844 }, 'en')
    ]);
  } catch (e) { failed++; console.log('KĻŪDA', e.message.split('\n').slice(0, 4).join(' ')); }
  await b.close();
  process.exit(failed ? 1 : 0);
})();
