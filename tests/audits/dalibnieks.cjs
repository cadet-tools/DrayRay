// Posms 03.d: dalībnieka telefons redz tikai sava mērķa trāpījumus. Divas atsevišķas pārlūka sesijas
// (vadītāja dators un dalībnieka telefons), imitēta kamera un starpnieks; ar īstu telefonu tas NAV pārbaudīts.
// Lietojums: node dalibnieks.cjs <ports>
const path = require('path');
const L = require('./lib.cjs');
const relayScript = require('./relaysim.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} dalibnieks | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const URL = `http://127.0.0.1:${port}/`;
const PHONE = { hasTouch: true, isMobile: true };

(async () => {
  const relay = relayScript();
  const b = await L.launch();
  try {
    const open = async (vp, url, lang, extra = {}, role = '') => {
      const c = await L.ctx(b, vp, extra);
      if (role) await c.addInitScript((r) => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: r, setup: {} })); }, role);
      await c.route(/\/src\/connect\/config\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: "export const RELAY_URL = 'https://relay.test/exec';\nexport const ICE_SERVERS = [];" }));
      await c.route('https://relay.test/**', (r) => r.fulfill({ body: relay.post(r.request().postData()), contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
      const p = await c.newPage();
      p.setDefaultTimeout(30000);
      p.errs = [];
      p.on('pageerror', (e) => p.errs.push(e.message));
      await p.goto(url);
      await p.waitForSelector('#intro', { state: 'detached' });
      await L.lang(p, lang);
      return p;
    };
    const shotPng = (p, name) => p.screenshot({ path: path.join(__dirname, 'shots', `board-${name}.png`) });
    const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    const dlg = (p, s) => p.waitForSelector(`#boardBody[data-step="${s}"]`);
    const step = (p, s) => p.waitForSelector(`.conn[data-step="${s}"]`, { state: 'attached' });

    for (const [lang, vp, phone] of [['lv', { width: 1366, height: 768 }, { width: 390, height: 844 }], ['en', { width: 1366, height: 768 }, { width: 360, height: 640 }]]) {
      const pc = await open(vp, URL, lang, {}, 'instructor');
      await pc.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
      await pc.evaluate((u) => window.__sim.load(u, [{ x: 420, y: 20, w: 400 }]), [L.sheets[0]]);
      const safety = async () => { await pc.waitForSelector('#safetyDlg[open]'); await pc.click('#safetyOk'); };
      await pc.click('#homeInstr .hex--go');
      await pc.click('#prepExList [data-ex=p3]');
      await pc.click('#nextBtn');
      await pc.click('#nextBtn'); await pc.click('#nextBtn'); await pc.click('#nextBtn'); await safety();
      for (const box of await pc.$$('#safetyChecks input')) await box.check();
      await pc.click('#nextBtn');
      await pc.fill('#nameInputs input >> nth=0', 'Anna Ozola'); await pc.fill('#nameInputs input >> nth=1', 'Bruno Kalns');
      await pc.click('#launchBtn');
      await pc.waitForFunction(() => document.querySelectorAll('.shooter .start:not([disabled])').length === 2, null, { timeout: 40000 });
      await shotPng(pc, `pc-group-${lang}`);

      await pc.click('.shooter >> nth=0 >> .phone-link');
      await dlg(pc, 'waiting');
      const join = await pc.locator('#boardBody .conn-url').textContent();
      ok(`${lang}: dialogā dalībnieka vārds un QR kods`, /#\/savienot\/d\/[A-Za-z0-9_-]{43}$/.test(join) && await pc.locator('#boardName').textContent() === 'Anna Ozola' && await pc.locator('#boardBody svg.conn-qr').count() === 1, join);
      ok(`${lang}: dialogs ietilpst ekrānā`, await pc.$eval('#boardDlg', (d) => { const r = d.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
      await shotPng(pc, `pc-qr-${lang}`);

      const tel = await open(phone, join, lang, PHONE);
      await step(tel, 'idle');
      ok(`${lang}: noslēpumu no adreses izņem`, await tel.evaluate(() => location.hash) === '#/savienot', tel.url());
      await shotPng(tel, `tel-join-${lang}`);
      await tel.click('.conn button.go');
      await dlg(pc, 'ask');
      await pc.click('#boardBody button.go');
      await dlg(pc, 'connected'); await step(tel, 'connected');
      await tel.waitForSelector('.board-head h1');
      ok(`${lang}: telefonā savs vārds un tukšs mērķis`, await tel.locator('.board-head h1').textContent() === 'Anna Ozola' && await tel.locator('.conn-board .dt-shot').count() === 0 && await tel.locator('.conn-board .dtarget.inactive').count() === 1);
      ok(`${lang}: dalībnieka telefons kameru neieslēdz`, await tel.evaluate(() => window.__sim.streams.length === 0));
      await shotPng(pc, `pc-ok-${lang}`);
      await pc.click('#boardClose');
      ok(`${lang}: pēc aizvēršanas poga rāda savienojumu`, await pc.locator('.shooter >> nth=0 >> .phone-link.on').count() === 1);

      await pc.click('.shooter >> nth=0 >> .start');
      await tel.waitForSelector('.board-call');
      ok(`${lang}: telefonā atskaite`, true);
      await tel.waitForSelector('.board-call.fire');
      ok(`${lang}: telefonā komanda „Uguns”`, /UGUNI|FIRE/.test(await tel.locator('.board-call').textContent()));
      await pc.waitForFunction(() => /pause|pauz/i.test(document.querySelector('.shooter .pause-toggle:not(.hidden)')?.textContent || ''), null, { timeout: 20000 });
      await pc.waitForTimeout(600);
      await shotPng(tel, `tel-live-${lang}`);
      ok(`${lang}: sērijas laikā telefonā iet laiks un mērķis ir aktīvs`, parseFloat((await tel.locator('.board-time').textContent()).replace(',', '.')) > 0 && await tel.locator('.dtarget.inactive').count() === 0);
      for (const [i, dx] of [[1, 0], [2, 14]]) {
        await pc.evaluate((d) => window.__sim.shot(0, 105 + d, 148.5), dx);
        await tel.waitForFunction((k) => document.querySelectorAll('.conn-board .dt-shot').length === k, i);
        await pc.waitForTimeout(600);
      }
      const total = await pc.locator('.shooter >> nth=0 >> .s-total').textContent();
      ok(`${lang}: telefonā tie paši punkti, kas datorā`, total === '19' && await tel.locator('.board-stats .stat--total b').textContent() === '19 / 30', [total, await tel.locator('.board-stats .stat--total b').textContent()]);
      ok(`${lang}: telefonā nav cita dalībnieka datu`, !(await tel.locator('body').textContent()).includes('Bruno'));
      ok(`${lang}: platums ietilpst`, await fits(pc) && await fits(tel));
      const rows = await tel.$$eval('.board-table tbody tr', (l) => l.map((r) => r.firstElementChild.textContent));
      ok(`${lang}: tabulā pirmais šāviens augšā`, rows.join() === '1,2', rows);
      await tel.setViewportSize({ width: phone.height, height: phone.width });
      ok(`${lang}: guļus ietilpst`, await fits(tel) && await tel.$eval('.p-foot button', (b) => b.getBoundingClientRect().bottom <= innerHeight));
      await shotPng(tel, `tel-land-${lang}`);
      await tel.setViewportSize(phone);
      await shotPng(tel, `tel-board-${lang}`); await shotPng(pc, `pc-live-${lang}`);

      // Trešais šāviens pabeidz sēriju: telefonā līnijas kā vadītājam.
      await pc.evaluate(() => window.__sim.shot(0, 100, 140));
      await tel.waitForFunction(() => document.querySelectorAll('.conn-board .dt-shot').length === 3 && document.querySelector('.conn-board .dt-connect'));
      await shotPng(tel, `tel-done-${lang}`);
      // Analīze neatveras pati: zem tabulas ir poga, logs ietilpst ekrānā.
      const fitsAll = () => tel.evaluate(() => [...document.querySelectorAll('.p-body, .an-dlg[open]')].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 2));
      ok(`${lang}: pēc sērijas poga „Analizēt” zem tabulas, viss vienā ekrānā`, await tel.locator('.board-review > button.analyse').isVisible() && await tel.locator('.an-dlg').count() === 0 && await fitsAll());
      await tel.click('button.analyse');
      ok(`${lang}: analīzes logs ietilpst telefonā`, await tel.isVisible('.an-dlg[open] .an-hand') && await fitsAll());
      await shotPng(tel, `tel-analyse-${lang}`);
      await tel.click('.an-close');

      // Divi telefoni reizē: otrs redz tikai savu (tukšo) mērķi.
      await pc.click('.shooter >> nth=1 >> .phone-link');
      await dlg(pc, 'waiting');
      const tel2 = await open(phone, await pc.locator('#boardBody .conn-url').textContent(), lang, PHONE);
      await step(tel2, 'idle'); await tel2.click('.conn button.go');
      await dlg(pc, 'ask'); await pc.click('#boardBody button.go');
      await dlg(pc, 'connected'); await tel2.waitForSelector('.board-head h1');
      await pc.click('#boardClose');
      ok(`${lang}: otrs telefons redz savu mērķi`, await tel2.locator('.board-head h1').textContent() === 'Bruno Kalns' && await tel2.locator('.conn-board .dt-shot').count() === 0 && !(await tel2.locator('body').textContent()).includes('Anna'));
      ok(`${lang}: pirmais telefons paliek savienots`, await tel.locator('.conn-board .dt-shot').count() === 3);

      await tel2.click('.conn-board button.danger');
      await step(tel2, 'idle');
      await pc.waitForFunction(() => !document.querySelectorAll('.shooter')[1].querySelector('.phone-link.on'));
      ok(`${lang}: telefons atvienojas, datorā to redz`, true);

      // Treniņa beigas pārtrauc savienojumu; telefonā pēdējais rezultāts paliek.
      const final = await tel.locator('.board-stats .stat--total b').textContent();
      await pc.click('#backBtn');
      if (await pc.locator('#confirmDlg[open]').count()) await pc.click('#confirmOk');
      await step(tel, 'lost');
      ok(`${lang}: pēc treniņa aizvēršanas telefons paliek ar rezultātu`, await tel.locator('.board-stats .stat--total b').textContent() === final);
      await shotPng(tel, `tel-lost-${lang}`);
      ok(`${lang}: nav JS kļūdu`, !pc.errs.length && !tel.errs.length && !tel2.errs.length, [pc.errs, tel.errs, tel2.errs]);
      await pc.context().close(); await tel.context().close(); await tel2.context().close();
    }
  } catch (e) {
    ok('pārbaude pabeigta', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
