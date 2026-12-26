// Rezultātu ekrāns atsevišķā logā: nodarbības rinda un izsaukums, sērijas, vietas, vadītāja izvēles.
// IMITĒTA kamera un starpnieks; ar projektoru un īstu lāzeru tas NAV pārbaudīts.
// Lietojums: node ekrans.cjs <ports>
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');
const L = require('./lib.cjs');
const relayScript = require('./relaysim.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ekrans | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const URL = `http://127.0.0.1:${port}/`;

(async () => {
  // Testa vidē un demonstrācijā liek tikai uzskaitītos failus: ekrāna lapai jābūt abās būvēs.
  for (const script of ['cloudflare/build-test.cjs', 'demo/build.cjs']) {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'dryray-build-'));
    execFileSync(process.execPath, [path.join(__dirname, '../..', script), out], { stdio: 'ignore' });
    ok(`${script}: būvē ir ekrāna lapa`, fs.existsSync(path.join(out, 'results.html')));
    fs.rmSync(out, { recursive: true, force: true });
  }
  const relay = relayScript();
  const b = await L.launch();
  try {
    for (const [lang, vp] of [['lv', { width: 1366, height: 768 }], ['en', { width: 390, height: 844 }]]) {
      const c = await L.ctx(b, vp);
      await c.addInitScript(() => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'instructor', setup: {} })); });
      await c.route(/\/src\/connect\/config\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: "export const RELAY_URL = 'https://relay.test/exec';\nexport const ICE_SERVERS = [];" }));
      await c.route('https://relay.test/**', (r) => r.fulfill({ body: relay.post(r.request().postData()), contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
      const p = await c.newPage();
      p.setDefaultTimeout(30000);
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(URL);
      await p.waitForSelector('#intro', { state: 'detached' });
      await L.lang(p, lang);
      await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
      await p.evaluate((u) => window.__sim.load(u, [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }]), L.sheets.slice(0, 2));
      await p.click('#homeInstr .hex--go');
      await p.click('#prepExList [data-ex=p3]');
      await p.evaluate(() => { document.getElementById('setupShotCustom').value = '1'; document.getElementById('setupShotCustomBtn').click(); });
      await p.click('#nextBtn');
      await p.click('#shooterChooser [data-n="2"]');
      await p.click('#prepSteps [data-step=list]');
      await p.waitForSelector('#regOpen');
      await p.click('#regOpen'); await p.click('#regClose');
      for (const [name, surname] of [['Anna', 'Bērziņa'], ['Kārlis', 'Ozols'], ['Elza', 'Kalniņa'], ['Roberts', 'Liepa']]) {
        await p.click('#regAdd');
        await p.fill('.reg-first', name); await p.fill('.reg-last', surname);
        await p.locator('.reg-edit button.go').click();
      }

      await p.click('#resBtnSetup');
      const [w] = await Promise.all([p.waitForEvent('popup'), p.click('#resOpen')]);
      w.on('pageerror', (e) => errs.push(e.message));
      await w.setViewportSize(vp.width > 500 ? { width: 1920, height: 1080 } : vp);
      const shot = (name) => w.waitForTimeout(400).then(() => w.screenshot({ path: path.join(__dirname, 'shots', `ekrans-${name}-${lang}.png`) }));
      await w.waitForSelector('.rs-empty');
      ok(`${lang}: pirms sērijām rāda, ka rezultātu vēl nav`, true);
      ok(`${lang}: pirms sērijām redzami pieteikušies`, await w.locator('.rs-signed li').count() === 4 && (await w.locator('.rs-signed').textContent()).includes('Anna Bērziņa'));
      ok(`${lang}: ekrāna logā ir stili un logotips`, await w.evaluate(() => document.styleSheets.length === 2 && getComputedStyle(document.body).display === 'flex' && document.querySelector('.rs-logo').naturalWidth > 0));

      await p.click('#rotDraw');
      await w.waitForSelector('.rs-calls .rs-card');
      ok(`${lang}: pēc izlozes izsauc abus uz pozīcijām`, await w.locator('.rs-card').count() === 2);
      await shot('izsaukums');
      await w.waitForSelector('.rs-lane', { timeout: 20000 });
      ok(`${lang}: tablo rāda 2 pozīcijas un 2 rindā`, await w.locator('.rs-lane').count() === 2 && await w.locator('.rs-next li').count() === 2);

      await p.click('#prepSteps [data-step=safety]');
      await p.waitForSelector('#safetyDlg[open]'); await p.click('#safetyOk');
      for (const box of await p.$$('#safetyChecks input')) await box.check();
      await p.click('#nextBtn');
      await p.click('#launchBtn');
      await p.waitForSelector('#startAllBtn:not([disabled])', { timeout: 40000 });
      await p.waitForFunction(() => [...document.querySelectorAll('.shooter .phase')].every((e) => /Gatavs|Ready/.test(e.textContent)));
      await p.click('#startAllBtn');
      await w.waitForFunction(() => /Šauj|Shooting/.test(document.querySelector('.rs-st')?.textContent || ''));
      ok(`${lang}: pozīcijā redz, ka šauj`, true);
      await p.waitForTimeout(5000);
      await p.evaluate(() => { window.__sim.shot(1, 130, 148.5); });
      await p.waitForTimeout(1500);
      await p.evaluate(() => window.__sim.shot(0, 105, 148.5));
      await w.waitForFunction(() => document.querySelectorAll('.rs-results tbody tr').length === 2);
      const rows = await w.$$eval('.rs-results tbody tr', (l) => l.map((r) => [r.querySelector('.rs-place').textContent, r.querySelector('.rs-sum').textContent, r.querySelector('.rs-who').textContent]));
      ok(`${lang}: vietas pēc punktiem, ar numuru un vārdu`, rows[0][0] === '1.' && +rows[0][1] > +rows[1][1] && /^0\d\p{L}/u.test(rows[0][2]), rows);
      const fit = () => w.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && (innerWidth < innerHeight || [...document.querySelectorAll('main section')].every((s) => s.scrollHeight <= s.clientHeight + 1)));
      ok(`${lang}: ietilpst logā`, await fit());
      await shot('tablo');
      await p.screenshot({ path: path.join(__dirname, 'shots', `ekrans-vaditajs-${lang}.png`) });

      const option = async (name) => { await p.click('#resBtn'); await p.click(`#resDlg input[data-opt="${name}"]`); await p.click('#resClose'); };
      await p.click('#resBtn');
      await p.screenshot({ path: path.join(__dirname, 'shots', `ekrans-dialogs-${lang}.png`) });
      await p.click('#resClose');
      await option('names');
      await w.waitForFunction(() => !document.body.textContent.includes('Anna') && !document.body.textContent.includes('Ozols'));
      ok(`${lang}: vārdus var paslēpt, paliek numuri`, await w.locator('.rs-no').count() > 0);
      await option('names');
      await option('results');
      await w.waitForFunction(() => !document.querySelector('.rs-results'));
      ok(`${lang}: rezultātus var paslēpt`, await w.locator('.rs-lane').count() === 2);
      await option('results');
      await p.click('#resBtn'); await p.click('#resUndo'); await p.click('#resClose');
      await w.waitForFunction(() => document.querySelectorAll('.rs-results tbody tr').length === 1);
      ok(`${lang}: pēdējo sēriju var atsaukt`, true);
      await p.click('#resBtn'); await p.click('#resClear'); await p.click('#resClear'); await p.click('#resClose');
      await w.waitForSelector('.rs-empty');
      ok(`${lang}: ekrāna rezultātus var notīrīt`, true);

      await L.lang(p, lang === 'lv' ? 'en' : 'lv');
      await w.waitForFunction((t) => document.title.includes(t), lang === 'lv' ? 'Results screen' : 'Rezultātu ekrāns');
      ok(`${lang}: valoda mainās arī ekrānā`, true);
      // Neatvērusies ekrāna lapa nedrīkst atkārtoti mest kļūdas vadītāja logā.
      await w.close();
      await c.route(/results\.html/, (r) => r.fulfill({ status: 404, contentType: 'text/plain', body: '' }));
      await p.click('#resBtn'); await p.click('#resOpen');
      await p.waitForFunction(() => /neatvērās|did not open/.test(document.getElementById('toasts').textContent));
      await p.waitForTimeout(1500);
      ok(`${lang}: ja ekrāna lapa neatveras, to pasaka un logu aizver`, c.pages().length === 1, c.pages().length);
      ok(`${lang}: bez kļūdām`, !errs.length, errs);
      await c.close();
    }
  } catch (e) {
    ok('izpilde', false, [e.message.split('\n')[0], e.stack.split('\n').filter((l) => l.includes('ekrans.cjs'))]);
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
