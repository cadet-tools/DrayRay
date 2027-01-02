// 02. posma lietotāja ceļi ar IMITĒTU kameru (nav fiziska lāzera tests).
// Lietojums: node celi.cjs <ports> <grupa>, grupas: individuali kludas vaditajs sakumlapas
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const URL = `http://127.0.0.1:${port}/`;

async function open(b, { vp = { width: 1366, height: 768 }, role, pre, device } = {}) {
  const c = await L.ctx(b, vp, device);
  if (role) await c.addInitScript((r) => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: r, setup: {} })); }, role);
  const p = await c.newPage();
  p.setDefaultTimeout(12000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(URL);
  await p.waitForSelector('#intro', { state: 'detached' });
  if (role) await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate((u) => window.__sim.load(u, [{ x: 420, y: 20, w: 400 }]), [L.sheets[0]]);
  if (pre) await p.evaluate(pre);
  return p;
}
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const view = (p) => p.evaluate(() => (document.querySelector('#app').classList.contains('hidden') ? document.body.dataset.view : `app:${document.querySelector('#app').dataset.view}`));
const atView = (p, v) => p.waitForFunction((x) => (document.querySelector('#app').classList.contains('hidden') ? document.body.dataset.view : `app:${document.querySelector('#app').dataset.view}`) === x, v);
const ready = (p) => p.waitForFunction(() => !document.querySelector('#soloStart').disabled);
const shot = (p, d = 0) => p.evaluate((dx) => window.__sim.shot(0, 105 + dx, 148.5), d);
const safety = async (p) => { await p.waitForSelector('#safetyDlg[open]'); await p.click('#safetyOk'); };
const confirmOpen = (p) => p.$eval('#confirmDlg', (e) => e.open);
const live = async (p) => { await ready(p); await p.click('#soloStart'); await p.waitForFunction(() => !document.querySelector('#trainPause').disabled && !document.querySelector('#trainView').closest('.hidden') && document.querySelector('#trainCount').classList.contains('hidden')); await p.waitForTimeout(400); };
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);
const stored = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1') || '{"list":[]}'));

const G = {
  async individuali(b) {
    const p = await open(b);
    ok('pirmajā reizē jautā „Kas trenējas?”', await view(p) === 'who', await view(p));
    await p.click('[data-role=solo]');
    ok('sākumlapa ir individuālā', await view(p) === 'solo', await view(p));
    await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await p.click('#homeSolo a[href="#/vingrinajumi"]');
    ok('vingrinājumu saraksts', await view(p) === 'exercises', await view(p));

    // Drošība bloķē: bez apstiprinājuma treniņš nesākas.
    await p.click('#exList [data-ex=p3]');
    await p.waitForSelector('#safetyDlg[open]');
    ok('apstiprināt var tikai pēc animācijas', await p.isDisabled('#safetyOk'));
    ok('tīmekļa kamerai IR brīdinājuma nav', !(await p.isVisible('#safetyIr')));
    await p.click('#safetyBack');
    ok('„Atpakaļ” drošībā neko nesāk', await view(p) === 'exercises' && await p.evaluate(() => !window.__sim.streams.length), await view(p));
    await p.click('#exList [data-ex=p3]'); await safety(p);
    await atView(p, 'app:start'); await ready(p);
    ok('mērķis atrasts, „Sākt” pieejams', await text(p, '#soloStart') === 'Sākt', await text(p, '#soloStart'));
    await p.uncheck('#soloSafe');
    ok('bez apstiprinājuma „Sākt” bloķēts', await p.isDisabled('#soloStart'));
    await p.evaluate(() => document.activeElement.blur());
    await p.keyboard.press('Space'); await p.waitForTimeout(400);
    ok('Atstarpe drošību neapiet', await view(p) === 'app:start', await view(p));
    await p.check('#soloSafe');

    // Ceļš no starta līdz rezultātam.
    await live(p);
    ok('treniņa skats', await view(p) === 'app:train' && await text(p, '#trainShot') === 'Šāviens 1 no 3', await text(p, '#trainShot'));
    const seen = () => p.evaluate(() => ['#shooterGrid canvas.view', '#trainTarget'].map((s) => document.querySelector(s).checkVisibility()).join());
    ok('noklusējums: sērijā redz kameru', await seen() === 'true,false', await seen());
    await p.click('#feedTrain [data-feed=graphic]');
    ok('„Grafiskais” sērijā rāda zīmēto mērķi', await seen() === 'false,true', await seen());
    ok('attēla izvēle saglabāta', await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_settings_v1')).ui.feed === 'graphic'));
    await p.click('#feedTrain [data-feed=camera]');
    await shot(p); await shot(p, 14);
    ok('punkti skaitās', await text(p, '#trainTotal') === '19', await text(p, '#trainTotal'));
    await p.click('#trainRestart'); await p.waitForSelector('#confirmDlg[open]'); await p.click('#confirmCancel');
    ok('„Restartēt” sērijā pārjautā un „Atcelt” saglabā', await view(p) === 'app:train' && await text(p, '#trainTotal') === '19');
    ok('punkti lieli (vismaz 120 px)', await p.$eval('#trainTotal', (e) => parseFloat(getComputedStyle(e).fontSize)) >= 120);
    await p.click('#trainPause'); await shot(p, 23);
    ok('pauzē šāvienu neskaita', await text(p, '#trainTotal') === '19' && await text(p, '#trainPause') === 'Turpināt', await text(p, '#trainTotal'));
    // Notiekošu sēriju nevar pazaudēt bez jautājuma.
    await p.goBack(); await p.waitForSelector('#confirmDlg[open]');
    ok('pārlūka „Atpakaļ” sērijā pārjautā', await view(p) === 'app:train', await view(p));
    await p.click('#confirmCancel');
    ok('„Atcelt” saglabā sēriju', await view(p) === 'app:train' && await text(p, '#trainTotal') === '19');
    await p.click('#trainPause'); await p.waitForTimeout(500); await shot(p, 23);
    await atView(p, 'app:result');
    ok('rezultāts 10+9+8', await text(p, '#resultTotal') === '27' && await text(p, '#resultOf') === 'no 30', await text(p, '#resultTotal'));
    ok('trīs rindas ar punktiem un laiku', (await p.$$('#resultRows tr')).length === 3);
    ok('rezultātā grupas izmērs mm', /\d+ mm/.test(await text(p, '#resultGroup')), await text(p, '#resultGroup'));
    await p.hover('#resultRows tr:nth-child(2)');
    ok('uzvedot uz rindas, izceļ šāvienu mērķī', await p.$eval('#resultTarget .dt-shot.hi text', (e) => e.textContent === '2'));
    let data = await stored(p);
    ok('rezultāts kā dati ar eventId, deviceId un laiku', data.list.length === 1 && !!data.deviceId && !!data.list[0].eventId && !!data.list[0].deviceId && !!data.list[0].time && data.list[0].shots.length === 3, data);
    await p.click('#resultAgain');
    ok('„Vēlreiz” neatkārto drošības animāciju', !(await p.$eval('#safetyDlg', (e) => e.open)));
    await atView(p, 'app:train');
    await p.waitForFunction(() => document.querySelector('#trainCount').classList.contains('hidden'));
    await L.stop(p, '#trainStop'); await atView(p, 'app:start');
    ok('pārtraucot bez šāviena atgriež pie starta', (await stored(p)).list.length === 1);
    await p.click('#backBtn');
    ok('„Visi vingrinājumi” ved uz sarakstu', await view(p) === 'exercises', await view(p));
    ok('kameras izslēgtas', await p.evaluate(() => window.__sim.streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended'))));

    // Brīvais treniņš: bez punktiem un bez saglabāšanas.
    await p.click('#exList [data-ex=free]'); await safety(p); await live(p);
    await shot(p); await shot(p, 14);
    ok('brīvajā treniņā rāda trāpījumus', await text(p, '#trainTotal') === '2' && !(await p.isVisible('#trainLastBox')), await text(p, '#trainTotal'));
    await L.stop(p, '#trainStop'); await atView(p, 'app:result');
    ok('brīvā treniņa rezultātu nesaglabā', (await stored(p)).list.length === 1 && await p.isVisible('#resultFree'));
    await p.click('#resultView a[href="#/"]'); await atView(p, 'solo');
    ok('„Uz sākumu” no rezultāta', true);

    // Savs skaits.
    await p.goto(`${URL}#/vingrinajumi`);
    await p.fill('#exList input', '7'); await p.click('#exList [data-ex=custom] button'); await safety(p); await ready(p);
    // Dialoga aizvēršanās notiek atsevišķā solī, un „Sākt” no iepriekšējās reizes jau ir aktīvs; sagaida virsrakstu.
    await p.waitForFunction(() => document.querySelector('#soloTitle').textContent.trim().startsWith('7 ')).catch(() => {});
    ok('savs skaits 7', (await text(p, '#soloTitle')).startsWith('7 '), await text(p, '#soloTitle'));
    ok('izvēle saglabāta', await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('dryray_settings_v1')); return s.role === 'solo' && s.solo.exercise === 'custom' && s.solo.shotCount === 7; }));
    noErrors(p);
  },

  async kludas(b) {
    const p = await open(b, { role: 'solo', pre: () => { window.__sim.deny = true; } });
    await p.click('#trainBtn'); await safety(p); await atView(p, 'app:start');
    await p.waitForSelector('.cam-retry', { state: 'visible' });
    ok('liegta kamera: iemesls redzams un „Sākt” bloķēts', /atļauj/i.test(await text(p, '#appStatus')) && await p.isDisabled('#soloStart'), await text(p, '#appStatus'));
    await p.evaluate(() => { window.__sim.deny = false; });
    await p.click('.cam-retry'); await ready(p);
    ok('„Atjaunot kameru” strādā', true);
    await live(p); await shot(p);
    await p.evaluate(() => window.__sim.streams.forEach((s) => s.getTracks().forEach((t) => { t.stop(); t.dispatchEvent(new Event('ended')); })));
    await p.waitForSelector('#trainRetry', { state: 'visible' });
    ok('atvienota kamera: pauze ar rezultātu', await text(p, '#trainTotal') === '10' && await text(p, '#trainPause') === 'Turpināt', await text(p, '#trainNote'));
    await p.click('#trainRetry'); await p.waitForSelector('#trainRetry', { state: 'hidden' });
    await p.click('#trainPause'); await p.waitForTimeout(900); await shot(p, 14);
    ok('pēc atjaunošanas sērija turpinās', await text(p, '#trainTotal') === '19', await text(p, '#trainTotal'));
    await p.evaluate(() => { location.hash = '#/'; });
    await p.waitForTimeout(300);
    if (await confirmOpen(p)) await p.click('#confirmCancel');
    noErrors(p);

    // Manuālā noteikšana: četrus stūrus atzīmē starta ekrānā.
    const m = await open(b, { role: 'solo' });
    await m.click('#trainBtn'); await safety(m); await ready(m);
    await m.click('.details-toggle'); await m.click('.mode-toggle'); await m.keyboard.press('Escape');
    ok('manuālajā režīmā „Sākt” gaida stūrus', await m.isDisabled('#soloStart'));
    const box = await m.locator('#shooterGrid canvas.view').boundingBox();
    const k = Math.min(box.width / 1280, box.height / 720);
    const corners = await m.evaluate(() => [[12, 12], [198, 12], [198, 285], [12, 285]].map(([x, y]) => window.__sim.mm(0, x, y)));
    for (const c of corners) await m.mouse.click(box.x + (box.width - 1280 * k) / 2 + c.x * k, box.y + (box.height - 720 * k) / 2 + c.y * k);
    await live(m); await shot(m);
    ok('manuāli kalibrēts šāviens dod 10', await text(m, '#trainTotal') === '10', await text(m, '#trainTotal'));
    noErrors(m);

    // IR kamerai atsevišķs brīdinājums.
    const i = await open(b, { role: 'solo' });
    await i.evaluate(() => localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'solo', setup: { cameraProfile: 'ir' } })));
    await i.reload(); await i.waitForSelector('#intro', { state: 'detached' });
    await i.click('#trainBtn'); await i.waitForSelector('#safetyDlg[open]');
    ok('IR brīdinājums redzams', await i.isVisible('#safetyIr'));
    noErrors(i);
  },

  // Jāņa 2026-12-23 praktiskās pārbaudes atradumi: mirgošana pirms BOOT, melns attēls, kameras izvēle.
  async atradumi(b) {
    const c = await L.ctx(b, { width: 1366, height: 768 });
    let release;
    const held = new Promise((r) => { release = r; });
    await c.route(/\/src\/app\.js/, async (r) => { await held; await r.continue(); });
    const first = await c.newPage();
    first.goto(URL).catch(() => {});
    await first.waitForSelector('#appbar', { state: 'attached' });
    await first.waitForTimeout(500);
    ok('pirms skripta ielādes neko nerāda (nav mirgošanas pirms BOOT)', await first.evaluate(() => [...document.body.children].every((n) => !n.checkVisibility({ visibilityProperty: true }))));
    release();
    await first.waitForSelector('#intro', { state: 'visible' });
    await c.close();

    const p = await open(b, { role: 'solo' });
    await p.click('#trainBtn'); await safety(p); await ready(p);
    await p.waitForSelector('#soloCameras select');
    const names = await p.$$eval('#soloCameras option', (o) => o.map((x) => x.textContent));
    ok('starta lapā var izvēlēties kameru', names.length === 4, names);
    await p.selectOption('#soloCameras select', 'camB');
    await p.waitForFunction(() => window.__sim.opened.some((k) => k.includes('camB')));
    ok('izvēlētā kamera tiek atvērta un iepriekšējā izslēgta', await p.evaluate(() => window.__sim.streams.slice(0, -1).every((s) => s.getTracks().every((t) => t.readyState === 'ended'))));
    await ready(p);
    ok('izvēle saglabāta', await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_settings_v1')).setup.deviceIds[0] === 'camB'));
    await p.evaluate(() => { window.__sim.dim = 0; });
    await p.waitForFunction(() => /melns/.test(document.querySelector('#appStatus').textContent));
    ok('melns attēls: skaidrs paziņojums', true);
    await p.evaluate(() => { window.__sim.dim = 1; });
    await p.waitForFunction(() => !/melns/.test(document.querySelector('#appStatus').textContent));
    ok('attēlam atgriežoties, paziņojums pazūd', true);
    noErrors(p);
  },

  // Jāņa 2026-12-23 otrā praktiskā pārbaude.
  async atsauksmes(b) {
    const p = await open(b, { role: 'solo' });
    await p.click('#trainBtn'); await safety(p); await ready(p);
    await p.click('#soloTest'); await p.waitForTimeout(600); await shot(p); await p.click('#soloTest');
    await live(p);
    ok('pēc lāzera testa sērijā nav testa atzīmju', await text(p, '#trainTotal') === '0' && await p.evaluate(() => document.querySelector('#trainLast').textContent === '—'));
    // Mērķi sērijā pakustina: kalibrācija atjaunojas, un trāpījums jaunajā vietā ir precīzs.
    // Kustību uztveršana var noturēt par šāvienu (zināma īpašība), tāpēc pārvieto pauzē.
    // Jaunā vieta izvēlēta tā, lai gaiša papīra mala nebloķē šāvienus (zināmā K1, bez pārvietošanas tāpat).
    await p.click('#trainPause');
    await p.evaluate(() => { window.__sim.pos = [{ x: 520, y: 20, w: 400 }]; });
    await p.waitForFunction(() => /kalibrācija atjaunota/.test(document.body.textContent));
    ok('sērijā pakustinātu mērķi pārkalibrē', true);
    await p.waitForTimeout(3000); await p.click('#trainPause'); await p.waitForTimeout(600);
    ok('pārvietošana pauzē nerada šāvienu', await text(p, '#trainLast') === '—', await text(p, '#trainLast'));
    // Noslogotā datorā 130 ms uzliesmojums var iekrist starp diviem kadriem; tad spīdina vēlreiz. Vērtē pirmo ieskaitīto.
    for (let n = 0; n < 4 && await text(p, '#trainLast') === '—'; n++) {
      await shot(p);
      await p.waitForFunction(() => document.querySelector('#trainLast').textContent !== '—', null, { timeout: 2500 }).catch(() => {});
    }
    ok('trāpījums pēc kustības tiek vērtēts jaunajā vietā', await text(p, '#trainTotal') === '10', await text(p, '#trainTotal') + ' / ' + await text(p, '#trainLast'));
    await p.evaluate(() => { window.__sim.pos = [{ x: 3000, y: 20, w: 400 }]; });
    await p.waitForFunction(() => /nav redzams/.test(document.querySelector('#trainNote').textContent));
    ok('sērijā pazudušu mērķi parāda', true);
    await p.evaluate(() => { window.__sim.pos = [{ x: 420, y: 20, w: 400 }]; });
    await p.waitForFunction(() => !/nav redzams/.test(document.querySelector('#trainNote').textContent));
    await L.stop(p, '#trainStop'); await atView(p, 'app:result');
    ok('rezultātā ir „Cits vingrinājums” un atskaņošana', await p.isVisible('#resultView a[href="#/vingrinajumi"]') && await p.isVisible('#resultReplay'));
    // Zīme uz punkta: ja rezultātu pārzīmē (tas pārtrauc atskaņošanu), tā pazūd.
    await p.$eval('#resultTarget .dt-shot', (d) => { d.dataset.keep = '1'; });
    await p.click('#resultReplay');
    await p.locator('.rp-mode button').first().click(); // „Šāviena brīdis”: agrākā atskaņošana
    await p.waitForSelector('#resultTarget .dt-laser', { state: 'attached' });
    await p.evaluate(() => { window.__sim.pos = [{ x: 3000, y: 20, w: 400 }]; });
    await p.waitForTimeout(2500);
    await p.waitForSelector('#resultTarget .dt-laser', { state: 'detached' });
    ok('kameras stāvoklis nepārzīmē rezultātu un nepārtrauc atskaņošanu', await p.$$eval('#resultTarget .dt-shot[data-keep]', (e) => e.length) === 1);
    await p.evaluate(() => { window.__sim.pos = [{ x: 420, y: 20, w: 400 }]; });
    ok('atskaņošana beidzas, un trāpījumi paliek redzami', await p.$$eval('#resultTarget .dt-shot', (d) => d.every((x) => x.style.display === '')));
    await p.click('#backBtn');
    ok('augšējā poga no rezultāta ved uz vingrinājumiem', await view(p) === 'exercises', await view(p));
    await p.click('#exList [data-ex=p3]'); await safety(p); await ready(p);
    await p.evaluate(() => { window.__sim.pos = [{ x: 3000, y: 20, w: 400 }]; });
    await p.waitForFunction(() => /nav (redzams|atrasts)/.test(document.querySelector('#appStatus').textContent));
    await p.waitForFunction(() => document.querySelector('#soloStart').disabled);
    ok('pazudušu mērķi parāda un „Sākt” bloķē', true);
    await p.evaluate(() => { window.__sim.pos = [{ x: 420, y: 20, w: 400 }]; });
    await ready(p);
    await p.click('#soloTogether [data-n="2"]');
    await p.waitForFunction(() => document.querySelectorAll('.shooter').length === 2);
    ok('individuāli var trenēties ar draugu', await view(p) === 'app:group', await view(p));
    await p.waitForFunction(() => [...document.querySelectorAll('.phase')].some((x) => x.textContent === 'Gatavs'));
    await p.click('#startAllBtn'); await p.waitForTimeout(3800); await shot(p);
    await L.stop(p, '#stopAllBtn');
    const replay = p.locator('.shooter').first().locator('.replay');
    await replay.click();
    await p.waitForSelector('.shooter .dt-laser', { state: 'attached' });
    ok('grupas rezultātā atskaņo šāvienus', true);
    await p.waitForSelector('.shooter .dt-laser', { state: 'detached' });
    await p.waitForFunction(() => document.querySelector('.shooter .live-target').classList.contains('hidden'));
    ok('pēc atskaņošanas atgriežas rezultāts', true);
    noErrors(p);
  },

  // Uztveršanas labojumi (K4, ekspozīcijas slīdnis). Kameras spējas ir imitētas.
  async uztversana(b) {
    const p = await open(b, { role: 'solo', pre: () => {
      window.__exp = [];
      MediaStreamTrack.prototype.getCapabilities = () => ({ exposureMode: ['manual', 'continuous'], exposureTime: { min: 0, max: 1000, step: 1 } });
      MediaStreamTrack.prototype.applyConstraints = async (c) => { const t = c.advanced?.[0]?.exposureTime; if (t != null) window.__exp.push(t); };
    } });
    const pct = await p.evaluate(async () => {
      const { analyzeRegionStats } = await import('./src/laser.js');
      const img = new ImageData(100, 1);
      for (let i = 0; i < 100; i++) img.data.fill(i < 80 ? 200 : 20, i * 4, i * 4 + 3);
      const r = analyzeRegionStats(img, 100, 1, { x0: 0, y0: 0, x1: 1, y1: 1 }, 'any');
      return [r.p90, r.p95];
    });
    ok('auto kalibrācijas p95 ir gaišā papīra līmenis, ne tumšākie 5%', pct.join() === '200,200', pct.join());
    await p.click('#trainBtn'); await safety(p); await ready(p);
    await p.waitForFunction(() => window.__exp.length > 0);
    ok('bez slīdņa kustināšanas web kameras ekspozīcija paliek fiksētā', (await p.evaluate(() => window.__exp.join())) === '250', await p.evaluate(() => window.__exp.join()));
    await p.click('#settingsToggle');
    ok('slīdnis ar maināmu ekspozīcijas laiku ir ieslēgts', !(await p.isDisabled('#exposure')));
    for (const v of [150, 100]) await p.$eval('#exposure', (e, x) => { e.value = x; e.dispatchEvent(new Event('input')); }, v);
    await p.waitForFunction(() => window.__exp.at(-1) === 250);
    ok('slīdnis maina īsto ekspozīciju pret fiksēto', (await p.evaluate(() => window.__exp.join())) === '250,375,250', await p.evaluate(() => window.__exp.join()));
    noErrors(p);
  },

  // 0.21.7: telefons guļus — nekas nav jāritina, divi dalībnieki vienā skatā, trāpītie apļi iekrāsoti.
  async gulus(b) {
    const p = await open(b, { vp: { width: 844, height: 370 }, role: 'solo', device: { hasTouch: true, isMobile: true } });
    await p.evaluate((u) => window.__sim.load(u, [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }]), L.sheets.slice(0, 2));
    const size = () => p.evaluate(() => ({ h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth, vh: innerHeight, vw: innerWidth, low: [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().bottom > innerHeight + 1 && e.checkVisibility()).slice(0, 6).map((e) => `${e.id || e.className}:${Math.round(e.getBoundingClientRect().bottom)}`) }));
    const fits = () => p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1);
    await p.click('#trainBtn'); await p.waitForSelector('#safetyDlg[open]');
    ok('drošības logs ietilpst bez ritināšanas', await p.$eval('#safetyDlg', (e) => e.scrollHeight <= e.clientHeight + 1 && e.getBoundingClientRect().bottom <= innerHeight + 1));
    await safety(p); await ready(p);
    // Tūlīt pēc mērķa atrašanas izkārtojums vēl var pārkārtoties; gaida, līdz nostājas.
    const settled = await p.waitForFunction(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1, null, { timeout: 3000 }).then(() => true, () => false);
    ok('starta skats bez lapas ritināšanas', settled, await size());
    await p.click('#soloTogether [data-n="2"]');
    await p.waitForFunction(() => document.querySelectorAll('.shooter').length === 2);
    await p.waitForFunction(() => [...document.querySelectorAll('.phase')].every((x) => x.textContent === 'Gatavs'));
    const boxes = () => p.$$eval('.shooter', (e) => e.map((x) => x.getBoundingClientRect()).map((r) => [r.left, r.top, r.right, r.bottom]));
    const [a, c] = await boxes();
    ok('abi mērķi blakus vienā ekrānā', await fits() && a[2] <= c[0] && a[1] === c[1] && c[3] <= 370, [a, c]);
    ok('viena kopēja starta poga', (await p.$$eval('button', (e) => e.filter((x) => x.checkVisibility() && /^Sākt/.test(x.textContent)).map((x) => x.id))).join() === 'startAllBtn');
    await p.click('#startAllBtn'); await p.waitForTimeout(3900);
    for (let i = 0; i < 5; i++) { await shot(p, i * 12); await p.evaluate((d) => window.__sim.shot(1, 105 + d, 148), i * 12); }
    await p.waitForFunction(() => [...document.querySelectorAll('.shooter')].every((x) => x.dataset.state === 'done'));
    ok('rezultāts abiem bez ritināšanas', await fits() && (await p.$$('.shooter .replay:visible')).length === 2);
    noErrors(p);

    const s = await open(b, { role: 'solo' });
    await s.click('#trainBtn'); await safety(s); await live(s);
    await shot(s); await shot(s, 30); await L.stop(s, '#trainStop'); await atView(s, 'app:result');
    const zones = () => s.$$eval('#resultTarget .dt-zone', (e) => e.map((x) => `${x.dataset.score}${x.classList.contains('hi') ? '*' : ''}`).join());
    const first = (await zones()).split(',');
    ok('trāpītie gredzeni iekrāsoti', first.length === 2 && first[0] === '10', first);
    await s.click('#resultRows tr:nth-child(2)');
    ok('izvēlētā šāviena gredzens izcelts', (await zones()) === `10,${first[1]}*`, await zones());
    noErrors(s);
  },

  // 0.22.0: distance, vēsture ierīcē, dalībnieku tabula ar uzvarētāju.
  async vesture(b) {
    const p = await open(b, { role: 'solo' });
    await p.evaluate(() => { location.hash = '#/progress'; });
    await p.waitForSelector('.hist-empty');
    ok('sadaļas nosaukums galvenē blakus logotipam', (await text(p, '#pageTitle')) === 'Mans progress' && await p.isVisible('#pageTitle') && await p.isVisible('#appbar .brand-full'));
    ok('tukša vēsture bez izdomātiem datiem', (await p.$$('.hist-item')).length === 0);
    await p.evaluate(() => { location.hash = '#/'; });
    await p.click('#trainBtn'); await safety(p);
    await p.selectOption('#soloSide .distance-select', '7');
    await live(p); await shot(p); await shot(p, 30); await L.stop(p, '#trainStop'); await atView(p, 'app:result');
    ok('rezultātā distance', (await p.textContent('#resultDistance')).includes('7 m'));
    await p.click('#resultView a[data-route=progress]');
    await p.waitForSelector('.hist-item');
    ok('sērija vēsturē ar distanci', (await p.textContent('.hist-item')).includes('7 m'));
    await p.click('.hist-item');
    await p.waitForSelector('.hist-view .dtarget .dt-shot');
    ok('atvērtā sērijā tabula un mērķis', (await p.$$('.hist-view tbody tr')).length === 2 && (await p.$$('.hist-view .dt-shot')).length === 2);
    await p.reload(); await p.waitForSelector('.hist-item');
    ok('vēsture saglabājas pēc pārlādēšanas', (await p.$$('.hist-item')).length === 1);
    await p.click('#histClear');
    await p.waitForSelector('#confirmDlg[open]');
    ok('dzēšana prasa apstiprinājumu', (await p.$$('.hist-item')).length === 1);
    await p.click('#confirmOk');
    await p.waitForSelector('.hist-empty');
    noErrors(p);

    const g = await open(b, { role: 'solo' });
    await g.evaluate((u) => window.__sim.load(u, [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }]), L.sheets.slice(0, 2));
    await g.click('#trainBtn'); await safety(g); await ready(g);
    await g.click('#soloTogether [data-n="2"]');
    await g.waitForFunction(() => document.querySelectorAll('.shooter').length === 2 && [...document.querySelectorAll('.phase')].every((x) => x.textContent === 'Gatavs'));
    ok('tabulas pirms sērijas nav', !(await g.isVisible('#rounds')));
    await g.click('#startAllBtn'); await g.waitForTimeout(3900);
    for (let i = 0; i < 5; i++) { await shot(g, i * 12); await g.evaluate((d) => window.__sim.shot(1, 105 + d, 148), i * 12); }
    await g.waitForSelector('#rounds:not(.hidden) .rounds-table');
    ok('tabulā katram šāvienam rinda', (await g.$$('.rounds-table tbody tr')).length === 5);
    ok('atzīmēts uzvarētājs un ātrākais', (await g.$$('.rounds-table thead th.win')).length === 1 && (await g.$$('.rounds-table .fastest')).length >= 1);
    await g.setViewportSize({ width: 390, height: 844 });
    noErrors(g);
  },

  // 0.23.0: izvēlēts šāviens, tabula pēc atgriešanās, viltus šāviens uz koda, grupas un analīze.
  async analize(b) {
    const p = await open(b, { role: 'solo' });
    await p.click('#trainBtn'); await safety(p); await live(p);
    await p.evaluate(() => window.__sim.shot(0, 22, 22));
    await p.waitForTimeout(600);
    ok('gaisma uz koda nav šāviens', (await text(p, '#trainTotal')) === '0' && (await p.$$('#trainChips .chip:not(.empty)')).length === 0, await text(p, '#trainChips'));
    await shot(p); await shot(p, 30); await L.stop(p, '#trainStop'); await atView(p, 'app:result');
    await p.click('#resultRows tr:nth-child(2)');
    const shownRings = () => p.$$eval('#resultTarget .dt-zone', (e) => e.filter((x) => getComputedStyle(x).display !== 'none').length);
    ok('izvēlētam šāvienam tikai tā gredzens', await shownRings() === 1);
    await p.hover('#resultTotal'); // pele nost no rindas
    ok('bez izvēles visi trāpītie gredzeni', await shownRings() === 2, await shownRings());
    await p.click('#resultReplay');
    ok('atskaņojot gredzeni vēl nav redzami', await shownRings() === 0);
    await p.waitForFunction(() => !document.querySelector('#resultTarget svg').classList.contains('playing'));
    ok('pēc atskaņošanas visi gredzeni', await shownRings() === 2);
    await p.click('#resultView .rp-close'); // atskaņotāju aizver, un pārējās pogas ir atpakaļ
    await p.click('#resultView a[data-route=progress]');
    await p.waitForSelector('.hist-item');
    ok('analīzes rādītāji un grafiki', (await p.$$('.hist-tile')).length >= 5 && (await p.$$('.chart svg')).length >= 4);
    await p.click('.hist-item');
    await p.click('.hist-replay');
    ok('vēsturē ir atskaņošana', await p.$eval('.hist-view svg.dtarget', (e) => e.classList.contains('playing')));
    noErrors(p);

    const g = await open(b, { role: 'instructor' });
    await g.evaluate((u) => window.__sim.load(u, [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }]), L.sheets.slice(0, 2));
    await g.evaluate(() => { location.hash = '#/dalibnieki'; });
    await g.waitForSelector('#groupName');
    await g.fill('#groupName', '10.a');
    await g.fill('#groupMembers', 'Anna Ozola\nBruno Kalns\nCēzars Liepa');
    await g.click('#groupSave');
    await g.click('#groupFill');
    const inputs = () => g.$$eval('#nameInputs input', (e) => e.map((x) => x.value).join());
    ok('grupa aizpilda logus', (await inputs()).startsWith('Anna Ozola,Bruno Kalns,Cēzars Liepa'), await inputs());
    await g.reload(); await g.waitForSelector('#groupSelect');
    ok('grupa saglabāta', (await g.$$eval('#groupSelect option', (e) => e.map((x) => x.textContent))).includes('10.a (3)'));
    noErrors(g);

    const d = await open(b, { role: 'solo' });
    await d.evaluate((u) => window.__sim.load(u, [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }]), L.sheets.slice(0, 2));
    for (let round = 1; round <= 2; round++) {
      if (round === 1) { await d.click('#trainBtn'); await safety(d); } else {
        await d.click('#backBtn');
        await d.click('#setup [data-ex=p5]:visible'); await safety(d);
      }
      await ready(d);
      await d.click('#soloTogether [data-n="2"]');
      await d.waitForFunction(() => document.querySelectorAll('.shooter').length === 2 && [...document.querySelectorAll('.phase')].every((x) => x.textContent === 'Gatavs'));
      await d.click('#startAllBtn'); await d.waitForTimeout(3900);
      for (let i = 0; i < 5; i++) { await shot(d, i * 12); await d.evaluate((x) => window.__sim.shot(1, 105 + x, 148), i * 12); }
      await d.waitForSelector('#rounds:not(.hidden) .rounds-table');
      ok(`tabula pieejama ${round}. reizē`, await d.isEnabled('#roundsBtn') || !(await d.isVisible('#roundsBtn')));
      ok(`tabulā abi mērķi ${round}. reizē`, (await d.$$('#roundsBody .compare-targets figure')).length === 2);
    }
    noErrors(d);
  },

  // 0.21.6: sarkans punkts, kas nav spožāks par papīru (kā īsts lāzers uz izbalināta fona), tikai sarkanāks.
  async sarkanais(b) {
    const p = await open(b, { role: 'solo' });
    await p.click('#trainBtn'); await safety(p); await live(p);
    const red = (r) => p.evaluate((size) => window.__sim.shot(0, 105, 60, 130, size, '#c06060'), r);
    const next = () => text(p, '#trainShot');
    await red(45);
    ok('lielu sarkanu laukumu (roka, priekšmets) neieskaita', /^Šāviens 1 /.test(await next()), await next());
    await red(5);
    await p.waitForFunction(() => /^Šāviens 2 /.test(document.querySelector('#trainShot').textContent));
    ok('sarkanu punktu uz balta papīra ieskaita', true);
    noErrors(p);

    const off = await open(b, { role: 'solo' });
    await off.click('#trainBtn'); await safety(off); await ready(off);
    await off.click('#settingsToggle'); await off.click('#tab-advanced');
    await off.click('#redBoostSeg [data-r=off]'); await off.click('#settingsClose');
    await live(off);
    await off.evaluate(() => window.__sim.shot(0, 105, 60, 130, 5, '#c06060'));
    ok('ar izslēgtu slēdzi uztveršana ir kā iepriekš', /^Šāviens 1 /.test(await text(off, '#trainShot')), await text(off, '#trainShot'));
    ok('slēdža izvēle saglabāta', await off.evaluate(() => JSON.parse(localStorage.getItem('dryray_settings_v1')).panel.webcam.redBoost === false));
    noErrors(off);
  },

  // 0.21.5: kalibrēšanas piedāvājums, kustība, sarkanais lāzers, telefona rezultāts un vide.
  async telefons(b) {
    const keep = () => { window.__keepCalib = true; };
    const status = (p) => text(p, '#calibStatus');
    const p = await open(b, { role: 'solo', pre: keep });
    await p.click('#trainBtn'); await safety(p);
    await p.waitForSelector('#calibDlg[open]');
    ok('tiklīdz mērķis redzams, piedāvā kalibrēt', await p.isVisible('#calibGo') && await p.isVisible('#calibSkip'));
    await p.click('#calibGo');
    await p.evaluate(() => { window.__move = setInterval(() => { window.__sim.pos = [{ x: 420 + Math.round(Math.random() * 60), y: 20, w: 400 }]; }, 150); });
    await p.waitForFunction(() => /nav mainīta/.test(document.querySelector('#calibStatus').textContent), null, { timeout: 30000 });
    ok('kustībā mērītu kalibrāciju nepielieto', await p.isVisible('#calibGo'), await status(p));
    await p.evaluate(() => { clearInterval(window.__move); window.__sim.pos = [{ x: 420, y: 20, w: 400 }]; });
    await p.waitForTimeout(2500);
    await p.click('#calibGo');
    await p.waitForSelector('#calibDlg', { state: 'hidden', timeout: 30000 });
    ok('mierīgā attēlā kalibrē un logu aizver', /Kalibrēts|Gatavs/.test(await status(p)), await status(p));
    ok('web kameras noklusējums ir sarkanais lāzers', (await p.$eval('#colorSeg .on', (e) => e.dataset.c)) === 'red');
    await p.click('#backBtn');
    await p.click('#setup [data-ex=p5]:visible'); await safety(p);
    await p.waitForFunction(() => /Kalibrēts|Gatavs\./.test(document.querySelector('#calibStatus').textContent) && !document.querySelector('#calibDlg').open, null, { timeout: 30000 });
    ok('nākamajā treniņā kalibrē bez atkārtota jautājuma', true);

    await live(p);
    await p.evaluate(() => { let x = 500; window.__move = setInterval(() => { x = x === 500 ? 560 : 500; window.__sim.pos = [{ x, y: 20, w: 400 }]; }, 250); });
    await p.waitForFunction(() => /kustas/.test(document.querySelector('#trainNote').textContent), null, { timeout: 2000 });
    await shot(p);
    ok('par kustību paziņo uzreiz, un šāvienu kustībā neieskaita', /^Šāviens 1 /.test(await text(p, '#trainShot')), await text(p, '#trainShot'));
    await p.evaluate(() => { clearInterval(window.__move); window.__sim.pos = [{ x: 520, y: 20, w: 400 }]; });
    await p.waitForFunction(() => !/kustas/.test(document.querySelector('#trainNote').textContent), null, { timeout: 4000 });
    await p.waitForTimeout(600); await shot(p);
    await p.waitForFunction(() => /^Šāviens 2 /.test(document.querySelector('#trainShot').textContent));
    ok('pēc apstāšanās šāvienus atkal ieskaita', true);
    noErrors(p);

    const m = await open(b, { vp: { width: 390, height: 844 }, role: 'instructor', device: { hasTouch: true, isMobile: true } });
    ok('telefonā vadītāja vides vietā ir individuālā', await view(m) === 'solo' && !(await m.isVisible('#roleLink')), await view(m));
    await m.goto(URL + '#/kas'); await m.waitForTimeout(200);
    ok('telefonā vadītāja vidi nevar izvēlēties un nejautā, kas trenējas', !(await m.isVisible('[data-role=instructor]')) && await view(m) === 'solo', await view(m));
    await m.goto(URL); await m.waitForSelector('#intro', { state: 'detached' });
    await m.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await m.evaluate((u) => window.__sim.load(u, [{ x: 420, y: 20, w: 400 }]), [L.sheets[0]]);
    await m.click('#trainBtn'); await safety(m); await m.waitForSelector('#calibDlg', { state: 'hidden' });
    await live(m); await shot(m); await shot(m, 20);
    await L.stop(m, '#trainStop'); await atView(m, 'app:result');
    const top = (s) => m.$eval(s, (e) => e.getBoundingClientRect().top);
    ok('telefonā šāvienu tabula ir virs pogām', await top('#resultView .result-table') < await top('#resultAgain'));
    const hi = () => m.$$eval('#resultRows tr', (r) => r.map((x) => x.classList.contains('hi')).join());
    await m.tap('#resultRows tr:nth-child(2)');
    ok('viens pieskāriens rindai iezīmē punktu', await hi() === 'false,true', await hi());
    await m.tap('#resultRows tr:nth-child(2)');
    ok('otrs pieskāriens noņem iezīmi', await hi() === 'false,false', await hi());
    await m.tap('#resultTarget .dt-shot[data-i="0"]');
    ok('pieskāriens punktam mērķī iezīmē rindu', await hi() === 'true,false', await hi());
    ok('pieskāriens neiezīmē tekstu', (await m.$eval('#resultView .result-table', (e) => getComputedStyle(e).userSelect)) === 'none');
    noErrors(m);
  },

  async krajums(b) {
    const p = await open(b, { role: 'solo' });
    const r = await p.evaluate(async () => {
      const m = await import('/src/results.js');
      const shots = [{ u: 0.5, v: 0.5, score: 10, time: 1 }];
      for (let i = 0; i < 230; i++) m.addResult({ exercise: 'p3', participant: 0, shots }, Date.now() - 1000 + i);
      const kept = m.listResults().length;
      const real = Storage.prototype.setItem;
      Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
      const full = m.addResult({ exercise: 'p3', participant: 0, shots });
      const held = m.listResults().length;
      Storage.prototype.setItem = real;
      m.addResult({ exercise: 'p3', participant: 0, shots });
      return { kept, unsaved: full.unsaved === true, held, after: JSON.parse(localStorage.getItem('dryray_results_v1')).list.length, left: m.unsavedCount() };
    });
    ok('glabā vairāk nekā 200 sērijas', r.kept === 230, JSON.stringify(r));
    ok('pilnā krātuvē sērija nepazūd un to pasaka', r.unsaved && r.held === 231, JSON.stringify(r));
    ok('kad vieta ir, nesaglabātā sērija tiek ierakstīta', r.after === 232 && r.left === 0, JSON.stringify(r));
    await p.evaluate(() => { location.hash = '#/progress'; });
    await p.waitForSelector('#histExport:visible');
    const [file] = await Promise.all([p.waitForEvent('download'), p.click('#histExport')]);
    const text = require('fs').readFileSync(await file.path(), 'utf8');
    ok('CSV eksportā ir visas sērijas', /\.csv$/.test(file.suggestedFilename()) && text.trim().split('\r\n').length === 233, `${file.suggestedFilename()} ${text.trim().split('\r\n').length}`);
    noErrors(p);
  },

  async vaditajs(b) {
    const p = await open(b, { role: 'instructor' });
    await p.click('#homeInstr .hex--go');
    ok('1. solis: vingrinājums', await view(p) === 'prep' && await p.isVisible('#prepExList'), await view(p));
    await p.click('#prepExList [data-ex=p3]');
    await p.click('#nextBtn');
    ok('2. solis: pozīcijas', await p.isVisible('#shooterChooser'));
    await p.click('#nextBtn');
    ok('3. solis: aprīkojums', await p.isVisible('#setupModeSeg'));
    await p.goBack();
    ok('pārlūka „Atpakaļ” ved soli atpakaļ', await p.isVisible('#shooterChooser'));
    await p.click('#nextBtn'); await p.click('#prepBack');
    ok('„Atpakaļ” poga ved soli atpakaļ', await p.isVisible('#shooterChooser'));
    await p.click('#nextBtn'); await p.click('#nextBtn'); await p.click('#nextBtn');
    await p.waitForSelector('#safetyDlg[open]'); await p.click('#safetyBack');
    await p.waitForSelector('#regForm', { state: 'visible' });
    ok('atceļot drošību, atgriežas pie anketas', true);
    await p.click('#nextBtn'); await safety(p);
    await p.click('#nextBtn');
    ok('bez četriem apstiprinājumiem treniņš bloķēts', await p.isDisabled('#launchBtn'));
    await p.click('#prepBack');
    for (const box of await p.$$('#safetyChecks input')) await box.check();
    await p.click('#nextBtn');
    ok('nodarbību var sākt bez dalībnieku vārdiem', await p.isEnabled('#launchBtn'));
    await p.click('#launchBtn');
    await p.waitForFunction(() => [...document.querySelectorAll('.shooter')].length === 2);
    ok('grupas treniņa skats', await view(p) === 'app:group', await view(p));
    ok('„Pārtraukt visiem” ir lielākā poga', await p.$$eval('.global-controls button', (e) => { const w = e.map((x) => [x.id, x.getBoundingClientRect().width]); return w.sort((a, c) => c[1] - a[1])[0][0] === 'stopAllBtn'; }));
    await p.waitForFunction(() => [...document.querySelectorAll('.phase')].some((x) => x.textContent === 'Gatavs'));
    await p.click('#startAllBtn'); await p.waitForTimeout(3800); await shot(p);
    // Beigtas sērijas logā vadītājs var atvērt kļūdu analīzi.
    for (let i = 0; i < 5; i++) { await p.evaluate((d) => window.__sim.shot(0, 120 + d, 160), i * 4); await p.waitForTimeout(900); }
    const analyse = p.locator('.shooter .shot-analysis button.analyse').first();
    await analyse.click({ timeout: 10000 });
    ok('vadītājs beigtai sērijai atver kļūdu analīzi', await p.isVisible('.an-dlg[open] .an-hand'));
    await shot(p);
    await p.click('.an-dlg .an-close');
    ok('analīzi aizver un turpina', await p.locator('.an-dlg').count() === 0);
    await p.click('#startAllBtn'); await p.waitForTimeout(3800);
    await p.click('#backBtn'); await p.waitForSelector('#confirmDlg[open]');
    ok('„Uz sākumu” sērijas laikā pārjautā', true);
    await p.click('#confirmOk'); await atView(p, 'instructor');
    ok('sākumlapa rāda apstiprinātu drošību', /apstiprināta/i.test(await p.textContent('#safetySub')), await p.textContent('#safetySub'));
    noErrors(p);
  },

  // Neviena sākumlapas vai izvēlnes saite neved uz tukšu ekrānu; vecās adreses strādā.
  async sakumlapas(b) {
    for (const role of ['solo', 'instructor']) {
      const p = await open(b, { role });
      const hrefs = await p.$$eval('#setup a[href^="#/"], #navList a[href^="#/"], #roleLink', (e) => [...new Set(e.map((x) => x.getAttribute('href')))]);
      const old = ['#/iestatijumi', '#/izglitiba', '#/instrukcija', '#/atbalsts', '#/par', '#/privatums', '#/noteikumi', '#/demo', '#/konts-privatums', '#/nav-tadas'];
      const empty = [];
      for (const h of [...new Set([...hrefs, ...old])]) {
        await p.goto(URL + h);
        await p.waitForTimeout(150);
        if (await p.$eval('#safetyDlg', (e) => e.open)) await p.click('#safetyBack');
        const length = await p.evaluate(() => [...document.querySelectorAll('#setup, #info, #edu, #app')].filter((n) => !n.classList.contains('hidden')).map((n) => n.innerText.trim()).join('').length);
        if (length < 20) empty.push(h);
      }
      ok(`${role}: nav tukšu ekrānu (${hrefs.length} saites)`, !empty.length && hrefs.length > 5, empty);
      await p.goto(URL);
      ok(`${role}: sākumlapā nav iestatījumu`, !(await p.isVisible(`#home${role === 'solo' ? 'Solo' : 'Instr'} input, #home${role === 'solo' ? 'Solo' : 'Instr'} select`)));
      noErrors(p);
    }
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log(`KĻŪDA ${grp} | izpilde | ${e.message.slice(0, 500)}`); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
