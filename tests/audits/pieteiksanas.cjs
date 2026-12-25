// Posms 03.e: nodarbība ar dalībnieku telefoniem (pieteikšanās, klātbūtne, apstiprinājums, vieta, sērija,
// noslēgums, atjaunošanās) un vadītāja saraksts (labošana, dzēšana, eksports, iestatījumi, profili).
// Atsevišķas pārlūka sesijas un imitēts starpnieks; ar īstu telefonu tas NAV pārbaudīts.
// Lietojums: node pieteiksanas.cjs <ports>
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');
const relayScript = require('./relaysim.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} pieteiksanas | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const URL = `http://127.0.0.1:${port}/`;
const PHONE = { hasTouch: true, isMobile: true };

(async () => {
  const relay = relayScript();
  const b = await L.launch();
  try {
    const open = async (vp, url, lang, extra = {}, role = '') => {
      const c = await L.ctx(b, vp, { ...extra, acceptDownloads: true });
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
    const shot = (p, name) => p.screenshot({ path: path.join(__dirname, 'shots', `reg-${name}.png`) });
    const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    const step = (p, s) => p.waitForSelector(`.reg-form[data-step="${s}"]`);
    const screen = (p, s) => p.waitForSelector(`.reg-form[data-lesson="${s}"]`);
    const settings = async (p) => { if (!(await p.locator('#regKeep').isVisible())) await p.click('.reg-settings summary'); };

    for (const [lang, phone] of [['lv', { width: 390, height: 844 }], ['en', { width: 360, height: 640 }]]) {
      const pc = await open({ width: 1366, height: 768 }, URL, lang, {}, 'instructor');
      await pc.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
      await pc.evaluate((u) => window.__sim.load(u, [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }]), L.sheets.slice(0, 2));
      await pc.click('#homeInstr .hex--go');
      await pc.click('#prepExList [data-ex=p3]');
      await pc.click('#nextBtn');
      await pc.waitForSelector('#regOpen');
      await settings(pc);
      ok(`${lang}: anketā klases lauks bez iestatīšanas; klātbūtne un apstiprinājums ieslēgti`, await pc.inputValue('#regFields') === (lang === 'lv' ? 'Klase / kurss' : 'Class / course') && await pc.isChecked('#regOpt-presence') && await pc.isChecked('#regOpt-approval'));
      await pc.fill('#regFields', 'Klase'); await pc.press('#regFields', 'Tab');
      await pc.fill('#regGroup', 'VAM 10.A'); await pc.press('#regGroup', 'Tab');
      await pc.uncheck('#regOpt-presence'); await pc.uncheck('#regOpt-approval');
      await pc.click('#regOpen');
      await pc.waitForSelector('#regBody .conn-qr');
      const link = await pc.locator('#regBody .conn-url').textContent();
      ok(`${lang}: QR kods ar anketas adresi`, /#\/savienot\/p\/[A-Za-z0-9_-]{43}\/[A-Za-z0-9_-]+$/.test(link), link);
      ok(`${lang}: logs ietilpst ekrānā`, await pc.$eval('#regDlg', (d) => { const r = d.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
      await shot(pc, `pc-qr-${lang}`);

      // Divi telefoni noskenē vienu un to pašu kodu.
      const tel = await open(phone, link, lang, PHONE);
      const tel2 = await open(phone, link, lang, PHONE);
      await step(tel, 'idle'); await step(tel2, 'idle');
      ok(`${lang}: noslēpumu no adreses izņem`, await tel.evaluate(() => location.hash) === '#/savienot', tel.url());
      await tel.fill('#regName', 'Anna');
      await tel.click('.reg-form button[type=submit]');
      ok(`${lang}: bez uzvārda nepieņem`, await tel.isVisible('.reg-form .field-error') && await tel.locator('.reg-form[data-step="idle"]').count() === 1);
      ok(`${lang}: anketā grupas nosaukums`, (await tel.locator('.p-body').textContent()).includes('VAM 10.A'));
      await shot(tel, `tel-form-${lang}`);
      await tel.fill('#regSurname', 'Ozola');
      await tel.locator('.reg-form input').nth(2).fill('9.b');
      await tel2.fill('#regName', 'Bruno'); await tel2.fill('#regSurname', '=Kalns');
      await tel.click('.reg-form button[type=submit]');
      await step(tel, 'joined');
      await tel2.click('.reg-form button[type=submit]');
      await screen(tel, 'waiting'); await screen(tel2, 'waiting');
      ok(`${lang}: abi telefoni gaida vadītāju`, true);
      ok(`${lang}: telefonā tikai savi dati`, !(await tel.locator('body').textContent()).includes('Bruno') && !(await tel2.locator('body').textContent()).includes('Anna'));
      await shot(tel, `tel-wait-${lang}`);
      await pc.waitForFunction(() => document.querySelectorAll('.reg-latest li').length === 2);
      await pc.click('#regClose');
      await pc.waitForFunction(() => document.querySelectorAll('.reg-list li').length === 2 && document.querySelectorAll('.reg-chip.ok').length === 2);
      const rows = await pc.$$eval('.reg-list .reg-who b', (l) => l.map((e) => e.textContent));
      ok(`${lang}: sarakstā abi, savienoti`, rows.join('|') === 'Anna Ozola|Bruno =Kalns', rows);

      // Klātbūtne un apstiprinājums: ieslēdz nodarbības laikā.
      await settings(pc);
      await pc.check('#regOpt-presence'); await pc.check('#regOpt-approval');
      await screen(tel, 'presence');
      await shot(tel, `tel-presence-${lang}`);
      await tel.click('.p-center button.go');
      await tel.waitForSelector('.p-center .p-mark.wait');
      ok(`${lang}: pēc klātbūtnes gaida apstiprinājumu`, true);
      await shot(tel, `tel-approval-${lang}`);
      await pc.locator('.reg-list li', { hasText: 'Anna' }).locator('button.go').click();
      await screen(tel, 'approved');
      ok(`${lang}: vadītāja apstiprinājums nonāk telefonā; otrs vēl ne`, await tel2.locator('.reg-form[data-lesson="presence"]').count() === 1);
      await shot(tel, `tel-approved-${lang}`);
      await shot(pc, `pc-list-${lang}`);

      // Profils: saglabā iestatījumus un atjauno tos.
      await settings(pc);
      await pc.fill('#regProfileName', '9.b');
      await pc.click('#regProfileSave');
      await pc.uncheck('#regOpt-presence'); await pc.uncheck('#regOpt-approval');
      await pc.selectOption('#regProfile', '9.b');
      ok(`${lang}: profils atjauno iestatījumus`, await pc.isChecked('#regOpt-presence') && await pc.isChecked('#regOpt-approval'));
      await pc.uncheck('#regOpt-presence'); await pc.uncheck('#regOpt-approval');
      await screen(tel2, 'waiting');
      ok(`${lang}: izslēgts posms ekrānu nerada`, true);

      // Paziņojums vadītājam citā ekrānā: pieņem turpat.
      await pc.check('#regOpt-approval');
      await pc.click('#nextBtn');
      await pc.waitForSelector('#regNotice:not(.hidden)');
      ok(`${lang}: citā ekrānā redz, ka dalībnieks gaida`, (await pc.locator('#regNotice').textContent()).includes('Bruno'));
      await shot(pc, `pc-notice-${lang}`);
      await pc.click('#noticeApprove');
      await pc.waitForSelector('#regNotice.hidden', { state: 'attached' });
      await screen(tel2, 'approved');
      ok(`${lang}: pieņemšana no paziņojuma nonāk telefonā`, true);
      await pc.click('#prepBack');

      // Izloze: vārdus logos ieliek programma, roku ievades lauku nav.
      ok(`${lang}: reģistrētiem dalībniekiem vārdi nav jāraksta`, !await pc.isVisible('#nameInputs'));
      await pc.click('#rotDraw');
      await screen(tel, 'seated'); await screen(tel2, 'seated');
      const places = [await tel.locator('.p-number').textContent(), await tel2.locator('.p-number').textContent()];
      ok(`${lang}: izlozētas divas dažādas pozīcijas`, [...places].sort().join() === '01,02', places);
      const [one, two] = places[0] === '01' ? [tel, tel2] : [tel2, tel];
      ok(`${lang}: mērķu un pozīciju rinda, sava izcelta`, await two.locator('.p-seats.places li').count() === 2 && await two.locator('.p-seats.targets li').count() === 2 && await two.locator('.p-seats.places li.mine b').textContent() === '02');
      ok(`${lang}: sava pozīcija ir animēta`, await tel.$eval('.p-seats.places li.mine', (e) => getComputedStyle(e).animationName) === 'p-pulse');
      ok(`${lang}: vieta ietilpst bez ritināšanas`, await tel.$eval('.p-body', (b) => b.scrollHeight <= b.clientHeight + 1), await tel.$eval('.p-body', (b) => [b.scrollHeight, b.clientHeight]));
      await shot(tel, `tel-seat-${lang}`);
      await tel.setViewportSize({ width: phone.height, height: phone.width });
      ok(`${lang}: guļus ietilpst`, await fits(tel));
      await shot(tel, `tel-seat-land-${lang}`);
      await tel.setViewportSize(phone);

      // Vēlāk pieņemts dalībnieks: nākamā maiņa.
      const tel3 = await open(phone, link, lang, PHONE);
      await tel3.fill('#regName', 'Cilla'); await tel3.fill('#regSurname', 'Vēja');
      await tel3.click('.reg-form button[type=submit]');
      await screen(tel3, 'approval');
      await pc.locator('.reg-list li', { hasText: 'Cilla' }).locator('button.go').click();
      await screen(tel3, 'queued');
      ok(`${lang}: nākamās maiņas dalībnieks redz maiņu un pozīciju`, await tel3.locator('.p-number').textContent() === '02' && (await tel3.locator('.p-rows').textContent()).includes('01'));
      ok(`${lang}: gaidīšanas ekrāns ietilpst`, await tel3.$eval('.p-body', (b) => b.scrollHeight <= b.clientHeight + 1));
      await shot(tel3, `tel-queued-${lang}`);
      await pc.waitForSelector('.rot-card .rot-lanes >> nth=1');
      await shot(pc, `pc-draw-${lang}`);
      await pc.setViewportSize({ width: 390, height: 844 });
      ok(`${lang}: izloze ietilpst šaurā ekrānā`, await fits(pc));
      await shot(pc, `pc-draw-narrow-${lang}`);
      await pc.setViewportSize({ width: 1366, height: 768 });

      // Pārlāde: datus otrreiz neraksta, savienojums atjaunojas.
      await tel2.reload();
      await tel2.waitForSelector('#intro', { state: 'detached' });
      await screen(tel2, 'seated');
      ok(`${lang}: pēc pārlādes turpina bez anketas`, await tel2.locator('#regName').count() === 0 && await tel2.locator('.p-number').textContent() === places[1]);

      // Sērija: dalībnieka telefonā dzīvais pārskats.
      // Viens šāviens katram, lai maiņa ātri beidzas.
      await pc.evaluate(() => { document.getElementById('setupShotCustom').value = '1'; document.getElementById('setupShotCustomBtn').click(); });
      await pc.click('#nextBtn'); await pc.click('#nextBtn');
      await pc.waitForSelector('#safetyDlg[open]'); await pc.click('#safetyOk');
      for (const box of await pc.$$('#safetyChecks input')) await box.check();
      await pc.click('#launchBtn');
      await pc.waitForFunction(() => document.querySelectorAll('.shooter .start:not([disabled])').length === 2, null, { timeout: 40000 });
      // Sāk tikai, kad mērķis atrasts.
      await pc.waitForFunction(() => /Gatavs|Ready/.test(document.querySelector('.shooter .phase').textContent));
      await pc.click('#startAllBtn');
      await one.waitForSelector('.board-call.fire');
      ok(`${lang}: sērijā telefonā komanda`, true);
      await pc.waitForTimeout(1200);
      await pc.evaluate(() => window.__sim.shot(0, 105, 148.5));
      await one.waitForFunction(() => document.querySelectorAll('.board-rows tbody tr').length === 1);
      ok(`${lang}: sērijā telefonā savs trāpījums`, await one.locator('.board-head b').textContent() === '10' && await two.locator('.board-rows tbody tr').count() === 0);
      await shot(one, `tel-series-${lang}`);
      await pc.waitForTimeout(400);
      await pc.evaluate(() => window.__sim.shot(1, 105, 148.5));

      // Nākamā maiņa turpat no treniņa ekrāna.
      await pc.waitForSelector('#shiftBtn:not(.hidden)');
      await shot(pc, `pc-next-${lang}`);
      await pc.click('#shiftBtn');
      await screen(tel3, 'seated'); await screen(one, 'shot'); await screen(two, 'shot');
      ok(`${lang}: nākamajai maiņai pasaka iet uz pozīciju, pirmā ir izšāvusi`, await tel3.locator('.p-number').textContent() === '01');
      ok(`${lang}: pēc savas maiņas telefonā paliek rezultāts`, await one.locator('.board-rows tbody tr').count() === 1);
      await shot(tel3, `tel-go-${lang}`);

      // Noslēgums.
      if (await pc.isVisible('#backBtn')) await pc.click('#backBtn');
      if (await pc.locator('#confirmDlg[open]').count()) await pc.click('#confirmOk');
      await pc.evaluate(() => { location.hash = '#/dalibnieki'; });
      await pc.waitForSelector('.reg-lesson button');
      await pc.click('.reg-lesson button'); await pc.click('.reg-lesson button');
      await screen(tel, 'finished'); await screen(tel2, 'finished');
      ok(`${lang}: nodarbības beigas redz abi`, true);
      await shot(tel, `tel-finished-${lang}`);
      ok(`${lang}: noslēgumā grupa un dalība`, await tel.locator('.p-rows dd').count() === 2);
      await tel.click('.p-center button.danger');
      await tel.waitForFunction(() => !document.querySelector('.reg-form'));
      ok(`${lang}: „Beigt sesiju” izdzēš telefonā glabāto`, await tel.evaluate(() => localStorage.getItem('dryray_me_v1') === null));

      // Trešo izņem, lai tālākie soļi paliek ar diviem.
      const extra = pc.locator('.reg-list li', { hasText: 'Cilla' }).locator('button.danger');
      await extra.click(); await extra.click();

      // Saraksts: eksports, labošana, termiņš, dzēšana, pievienošana ar roku.
      const [dl] = await Promise.all([pc.waitForEvent('download'), pc.click('#regExport')]);
      const csv = fs.readFileSync(await dl.path(), 'utf8');
      ok(`${lang}: CSV ar laukiem, formulas neizpildās`, csv.includes('Klase') && csv.includes('Anna;Ozola;9.b') && csv.includes("'=Kalns"), csv);
      const anna = pc.locator('.reg-list li', { hasText: 'Anna' });
      await anna.locator('button:not(.danger):not(.go)').click();
      await pc.locator('.reg-edit input').nth(1).fill('');
      await pc.locator('.reg-edit button.go').click();
      ok(`${lang}: labojumu bez uzvārda nesaglabā`, await pc.isVisible('.reg-edit .field-error'));
      await pc.locator('.reg-edit input').nth(1).fill('Liepa');
      await pc.locator('.reg-edit button.go').click();
      ok(`${lang}: labojumu saglabā`, await pc.locator('.reg-who', { hasText: 'Anna Liepa' }).count() === 1);
      await pc.click('#regAdd');
      await pc.locator('.reg-edit input').nth(0).fill('Cēzars'); await pc.locator('.reg-edit input').nth(1).fill('Krūms');
      await pc.locator('.reg-edit button.go').click();
      ok(`${lang}: pievieno ar roku`, await pc.locator('.reg-list li').count() === 3);
      await pc.evaluate(() => { const d = JSON.parse(localStorage.getItem('dryray_people_v1')); d.list[0].time -= 40 * 86400000; localStorage.setItem('dryray_people_v1', JSON.stringify(d)); });
      await settings(pc);
      await pc.selectOption('#regKeep', '30');
      ok(`${lang}: pēc termiņa atzīmē, bet nedzēš`, await pc.locator('.reg-old').count() === 1 && await pc.locator('.reg-list li').count() === 3);
      const del = pc.locator('.reg-list li button.danger').first();
      await del.click();
      ok(`${lang}: dzēšanu pārjautā`, await pc.locator('.reg-list li').count() === 3);
      await del.click();
      ok(`${lang}: ierakstu dzēš`, await pc.locator('.reg-list li').count() === 2);
      ok(`${lang}: platums ietilpst`, await fits(pc) && await fits(tel2));
      ok(`${lang}: nav JS kļūdu`, !pc.errs.length && !tel.errs.length && !tel2.errs.length, [pc.errs, tel.errs, tel2.errs]);

      // Beigta nodarbība jaunas anketas nepieņem.
      const late = await open(phone, link, lang, PHONE);
      await late.fill('#regName', 'Dace'); await late.fill('#regSurname', 'Vilks'); await late.locator('.reg-form input').nth(2).fill('9.a');
      await late.evaluate(() => { const real = Date.now; let skew = 0; Date.now = () => real() + (skew += 4000); });
      await late.click('.reg-form button[type=submit]');
      await step(late, 'failed');
      ok(`${lang}: bez notiekošas nodarbības nesaka, ka pieteikts`, true);
      await shot(late, `tel-failed-${lang}`);
      await pc.context().close(); await tel.context().close(); await tel2.context().close(); await late.context().close();
    }
  } catch (e) {
    ok('pārbaude pabeigta', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
