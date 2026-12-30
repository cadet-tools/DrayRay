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
    const shot = (p, name) => p.waitForTimeout(900).then(() => p.screenshot({ path: path.join(__dirname, 'shots', `reg-${name}.png`) }));
    const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    const step = (p, s) => p.waitForSelector(`.reg-form[data-step="${s}"]`);
    const screen = (p, s) => p.waitForSelector(`.reg-form[data-lesson="${s}"]`);
    // Izej apmācību līdz pēdējam solim un apstiprina; ar nosaukumu pārbauda arī platumu katrā solī.
    // Soļa uzdevums: pareizās atbildes, visi stājas punkti, viens pilns nospiediens, visas komandas.
    const solve = async (p) => {
      if (await p.locator('.lesson-slides').count()) {
      const next = p.locator('.slide-nav button').last();
      while (await next.isEnabled()) {
        await p.locator('.lesson-slides img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
        await next.click();
      }
      await p.locator('.lesson-slides img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
    }
      if (await p.locator('.trg-range').count()) {
        await L.squeeze(p);
      }
      for (const b of await p.locator('.course-option[data-ok="1"]').all()) await b.click();
      for (const b of await p.locator('button.course-item').all()) await b.click();
    };
    const course = async (p, name = '') => {
      await p.waitForSelector('.study');
      let wide = true, steps = 1, skipped = false;
      for (;;) {
        await p.waitForTimeout(150);
        // Ne platumā, ne augstumā nekas nedrīkst iet ārpus ekrāna.
        wide = wide && await fits(p) && await p.evaluate(() => [...document.querySelectorAll('.p-body, .course-body')].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 2));
        const bad_ = await p.evaluate(() => [...document.querySelectorAll('.p-body, .course-body')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2).map((e) => [e.className, e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight, e.style.zoom, document.querySelector('.study').dataset.step])); if (bad_.length && name) console.log('PĀRI', name, JSON.stringify(bad_));
        // Katra komanda un katra kļūme arī jāietilpst.
        if (await p.locator('.course-command').count()) {
          const next = p.locator('.course-pair button').nth(1);
          for (let n = 1; n <= 14; n++) {
            for (const tab of [...await p.locator('.course-tabs button').all(), null]) {
              if (tab) await tab.click();
              await p.waitForTimeout(80);
              const over = await p.$eval('.course-body', (e) => e.scrollHeight - e.clientHeight);
              if (over > 2) { wide = false; console.log('PĀRI', name, 'komanda', n, over); }
              if (!tab) break;
            }
            if (n < 14) await next.click();
          }
        }
        if (await p.locator('.study [data-need]:not([data-done])').count()) {
          if (name && !skipped) { skipped = true; ok(`${name}: obligātu soli nevar izlaist`, await p.isDisabled('.course-next')); }
          await solve(p);
        }
        const at = await p.getAttribute('.study', 'data-step');
        await p.click('.course-next');
        if (!await p.locator(`.study[data-step="${Number(at) + 1}"]`).waitFor({ timeout: 2000 }).then(() => true, () => false)) break;
        steps += 1;
      }
      if (name) ok(`${name}: 17 soļi, katrs ietilpst ekrānā bez ritināšanas`, steps === 17 && wide, [steps, wide]);
    };
    const step_ = (p, s) => p.click(`#prepSteps [data-step=${s}]`);
    const settings = (p) => step_(p, 'form');
    // Drošība ir priekšpēdējais posms; no tā uz dalībniekiem un tad treniņā.
    const toTraining = async (p) => {
      await step_(p, 'safety');
      await p.waitForSelector('#safetyDlg[open]', { timeout: 2000 }).then(() => p.click('#safetyOk'), () => {});
      for (const box of await p.$$('#safetyChecks input')) await box.check();
      await p.click('#nextBtn');
      await p.click('#launchBtn');
    };

    for (const [lang, phone] of [['lv', { width: 390, height: 844 }], ['en', { width: 360, height: 640 }]]) {
      const pc = await open({ width: 1366, height: 768 }, URL, lang, {}, 'instructor');
      await pc.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
      await pc.evaluate((u) => window.__sim.load(u, [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }]), L.sheets.slice(0, 2));
      await pc.click('#homeInstr .hex--go');
      await pc.click('#prepExList [data-ex=p3]');
      await pc.click('#nextBtn');
      await settings(pc);
      ok(`${lang}: anketā klases lauks bez iestatīšanas; apstiprinājums ieslēgts, atļauja pozīcijā izslēgta, rezultāts pēc sērijas`, await pc.inputValue('.reg-field-name') === (lang === 'lv' ? 'Klase / kurss' : 'Class / course') && !await pc.isChecked('#regOpt-presence') && await pc.isChecked('#regOpt-approval') && !await pc.isChecked('#regOpt-confirm') && await pc.isChecked('#regOpt-afterSeries'));
      // Atļaujas ceļu pārbauda ar ieslēgtu iestatījumu.
      await pc.check('#regOpt-confirm');
      await pc.fill('.reg-field-name', 'Klase'); await pc.press('.reg-field-name', 'Tab');
      await pc.fill('#regGroup', 'VAM 10.A'); await pc.press('#regGroup', 'Tab');
      await step_(pc, 'list');
      await pc.click('#regOpen');
      await pc.waitForSelector('#regBody .conn-qr');
      const link = await pc.locator('#regBody .conn-url').textContent();
      ok(`${lang}: QR kods ar anketas adresi`, /#\/savienot\/p\/[A-Za-z0-9_-]{43}\/[A-Za-z0-9_-]+$/.test(link), link);
      ok(`${lang}: logs ietilpst ekrānā`, await pc.$eval('#regDlg', (d) => { const r = d.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
      await shot(pc, `pc-qr-${lang}`);
      const [win] = await Promise.all([pc.context().waitForEvent('page'), pc.click('#regWindow')]);
      await win.waitForSelector('.conn-qr');
      ok(`${lang}: QR un īso kodu var atvērt atsevišķā logā`, (await win.locator('.reg-code b').textContent()).length === 7);
      await win.setViewportSize({ width: 1366, height: 768 });
      await win.close();

      // Divi telefoni noskenē vienu un to pašu kodu.
      const tel = await open(phone, link, lang, PHONE);
      const tel2 = await open(phone, link, lang, PHONE);
      await step(tel, 'idle'); await step(tel2, 'idle');
      ok(`${lang}: dalībniekam sākumā BOOT ar pilnu logotipu un pēc tam logotips ekrānā`, await tel.locator('.p-top img[src$="dryray-logo.png"]').count() === 1);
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
      await screen(tel, 'approval'); await screen(tel2, 'approval');
      ok(`${lang}: abi telefoni gaida vadītāju`, true);
      ok(`${lang}: telefonā tikai savi dati`, !(await tel.locator('body').textContent()).includes('Bruno') && !(await tel2.locator('body').textContent()).includes('Anna'));
      await shot(tel, `tel-wait-${lang}`);
      await pc.waitForFunction(() => document.querySelectorAll('.reg-latest li').length === 2);
      await pc.click('#regClose');
      await pc.waitForFunction(() => document.querySelectorAll('.reg-list li').length === 2 && document.querySelectorAll('.reg-chip.ok').length === 2);
      const rows = await pc.$$eval('.reg-list .reg-who b', (l) => l.map((e) => e.textContent));
      ok(`${lang}: sarakstā abi, savienoti`, rows.join('|') === 'Anna Ozola|Bruno =Kalns', rows);

      // Apstiprinājums, tad drošības noteikumi telefonā. Trešais telefons: zvaniņš un noraidīšana.
      await screen(tel, 'approval');
      ok(`${lang}: pirms apstiprinājuma telefons gaida`, true);
      await step_(pc, 'equip');
      await pc.waitForSelector('.bell-count:not(:empty)');
      ok(`${lang}: zvaniņš citā ekrānā rāda gaidošos`, await pc.locator('.bell-count').textContent() === '2');
      await pc.click('#bellBtn');
      await pc.waitForSelector('#bellDlg[open] .bell-list li');
      await shot(pc, `pc-bell-${lang}`);
      await pc.click('#bellAll'); await pc.check('#bellEvery');
      await pc.click('#bellYes');
      await pc.waitForFunction(() => !document.querySelector('.bell-list li'));
      await pc.locator('#bellDlg .bell-close').click();
      await step_(pc, 'list');
      await screen(tel, 'safety'); await screen(tel2, 'safety');
      ok(`${lang}: pēc apstiprinājuma jāizlasa drošības noteikumi`, await tel.locator('.p-safety li').count() === 5);
      await shot(tel, `tel-safety-${lang}`);
      ok(`${lang}: pirms drošības izlozēt nevar`, await pc.isDisabled('#rotDraw'));
      await tel.click('.p-center button.go'); await tel2.click('.p-center button.go');
      await course(tel, `${lang}: apmācība`); await course(tel2);
      await screen(tel, 'approved'); await screen(tel2, 'approved');
      await shot(tel, `tel-wait-turn-${lang}`);

      const tel4 = await open(phone, link, lang, PHONE);
      await tel4.fill('#regName', 'Dīvains'); await tel4.fill('#regSurname', 'Viesis');
      await tel4.click('.reg-form button[type=submit]');
      await screen(tel4, 'approval');
      await pc.locator('.reg-list li', { hasText: 'Viesis' }).locator('button.reject').click();
      await screen(tel4, 'rejected');
      ok(`${lang}: noraidītais to redz un no saraksta pazūd`, await pc.locator('.reg-list li').count() === 2);

      // Profils: saglabā iestatījumus un atjauno tos.
      await settings(pc);
      await pc.check('#regOpt-presence');
      await pc.fill('#regProfileName', '9.b');
      await pc.click('#regProfileSave');
      await pc.uncheck('#regOpt-presence'); await pc.uncheck('#regOpt-confirm');
      await pc.selectOption('#regProfile', '9.b');
      ok(`${lang}: profils atjauno iestatījumus`, await pc.isChecked('#regOpt-presence') && await pc.isChecked('#regOpt-confirm'));
      await pc.uncheck('#regOpt-presence');

      await step_(pc, 'shooters');
      // Viena pozīcija: viens aicināts, otrs ir nākamais. Divas sērijas vienā piegājienā.
      await pc.click('#shooterChooser [data-n="1"]');
      await pc.fill('#regSeries', '2'); await pc.press('#regSeries', 'Tab');
      await pc.evaluate(() => { document.getElementById('setupShotCustom').value = '1'; document.getElementById('setupShotCustomBtn').click(); });
      ok(`${lang}: reģistrētiem dalībniekiem vārdi nav jāraksta`, !await pc.isVisible('#nameInputs'));
      await step_(pc, 'list');
      await pc.click('#rotDraw');
      await tel.waitForFunction(() => ['goto', 'next'].includes(document.querySelector('.reg-form')?.dataset.lesson));
      const firstIsAnna = await tel.locator('.reg-form[data-lesson="goto"]').count() === 1;
      const [one, two] = firstIsAnna ? [tel, tel2] : [tel2, tel];
      await screen(one, 'goto'); await screen(two, 'next');
      ok(`${lang}: vienam jāiet uz pozīciju 01, otrs ir nākamais`, await one.locator('.p-number').textContent() === '01');
      ok(`${lang}: pirms „Esmu pozīcijā” dalībniekam paziņojumu par mērķi nav`, await one.locator('.target-lost').count() === 0);
      // Sēriju un piegājienu skaitu var mainīt arī pēc izlozes; secība saglabājas.
      const before = await pc.evaluate(() => JSON.parse(localStorage.getItem('dryray_queue_v1')));
      await step_(pc, 'shooters');
      ok(`${lang}: sērijas un piegājienus pēc izlozes var mainīt`, await pc.isEnabled('#regSeries') && await pc.isEnabled('#regPasses') && await pc.isEnabled('#regStay'));
      await pc.fill('#regSeries', '3'); await pc.press('#regSeries', 'Tab');
      const after = await pc.evaluate(() => JSON.parse(localStorage.getItem('dryray_queue_v1')));
      ok(`${lang}: maiņa stājas spēkā, secība nemainās`, after.series === 3 && JSON.stringify([after.queue, after.lanes.map((l) => l?.id)]) === JSON.stringify([before.queue, before.lanes.map((l) => l?.id)]), [before, after]);
      await pc.fill('#regSeries', '2'); await pc.press('#regSeries', 'Tab');
      await step_(pc, 'list');
      // Paziņojumu logs aizveras, nospiežot ārpus tā.
      await pc.click('#bellBtn'); await pc.click('#bellDlg h2');
      ok(`${lang}: spiediens logā to neaizver`, await pc.$eval('#bellDlg', (d) => d.open));
      await pc.mouse.click(5, 700);
      ok(`${lang}: paziņojumu logs aizveras, nospiežot ārpus tā`, !await pc.$eval('#bellDlg', (d) => d.open));
      ok(`${lang}: aicinājums ietilpst bez ritināšanas`, await one.$eval('.p-body', (e) => e.scrollHeight <= e.clientHeight + 1), await one.$eval('.p-body', (e) => [e.scrollHeight, e.clientHeight]));
      await shot(one, `tel-goto-${lang}`); await shot(two, `tel-next-${lang}`);
      await one.setViewportSize({ width: phone.height, height: phone.width });
      ok(`${lang}: guļus ietilpst`, await fits(one));
      await one.setViewportSize(phone);

      // Trešais rindā: secību maina, pozīcijā neatnākušu izlaiž, izslēdz, un viņš piesakās no jauna.
      const tel5 = await open(phone, link, lang, PHONE);
      await tel5.fill('#regName', 'Eva'); await tel5.fill('#regSurname', 'Zariņa');
      await tel5.click('.reg-form button[type=submit]');
      await screen(tel5, 'approval');
      await pc.locator('.reg-list li', { hasText: 'Eva' }).locator('button.go').click();
      await screen(tel5, 'safety');
      await tel5.click('.p-center button.go');
      await course(tel5);
      await screen(tel5, 'queued');
      await pc.locator('.rot-queue li', { hasText: 'Eva' }).locator('[data-act="up"]').click();
      await screen(tel5, 'next'); await screen(two, 'queued');
      ok(`${lang}: vadītājs pārkārto rindu`, (await pc.locator('.rot-queue li').first().textContent()).includes('Eva'));
      await pc.locator('.rot-lanes [data-act="skip"]').click();
      await screen(tel5, 'goto'); await screen(one, 'queued');
      ok(`${lang}: izlaistais redz, ka pārcelts uz rindas beigām`, (await one.locator('.p-body').textContent()).includes(lang === 'lv' ? 'rindas beigām' : 'end of the queue'));
      await shot(one, `tel-moved-${lang}`);
      const out = pc.locator('.rot-lanes [data-act="exclude"]');
      await out.click(); await out.click();
      await screen(tel5, 'excluded');
      ok(`${lang}: izslēgtais to redz ar skaidrojumu`, true);
      await shot(tel5, `tel-excluded-${lang}`);
      await tel5.click('.p-center button.go');
      await tel5.waitForSelector('#regName');
      ok(`${lang}: izslēgtais var pieteikties no jauna`, await tel5.inputValue('#regName') === 'Eva');
      await tel5.context().close();
      await screen(two, 'goto');
      // Atpakaļ sākotnējā secībā: pozīcijā jābūt pirmajam.
      await pc.locator('.rot-lanes [data-act="skip"]').click();
      await screen(one, 'goto');

      await one.click('.p-center button.go');
      await screen(one, 'inpos');
      await pc.waitForSelector('.rot-lanes li[data-stage="waiting"]');
      await shot(pc, `pc-queue-${lang}`);

      // Atļauju dod no zvaniņa, jau treniņa ekrānā.
      await toTraining(pc);
      await pc.waitForFunction(() => /Gaida dalībnieku|Waiting for a participant/.test(document.querySelector('.shooter .phase')?.textContent || ''), null, { timeout: 40000 });
      // Kamēr dalībnieks nav apstiprināts pozīcijā, sēriju sākt nevar; „Tests” darbojas.
      await pc.waitForSelector('.lane-note.waiting');
      ok(`${lang}: bez apstiprinātas pozīcijas „Sākt” nedarbojas, „Tests” darbojas`, await pc.isDisabled('#startAllBtn') && await pc.isEnabled('.shooter .arm-toggle'));
      await shot(pc, `pc-lane-waiting-${lang}`);
      await pc.click('#bellBtn');
      await shot(pc, `pc-bell-train-${lang}`);
      await pc.locator('.bell-list li[data-kind="position"] [data-act="allow"]').click();
      await pc.locator('#bellDlg .bell-close').click();
      await screen(one, 'seated');
      await pc.waitForSelector('#startAllBtn:not([disabled])');
      await one.waitForSelector('.board-target .dtarget.inactive');
      // Pēc šāvieniem un pirms tiem mērķi var atvērt lielā logā.
      await one.click('.board-target .dtarget.zoomable');
      await one.waitForSelector('.zoom-dlg[open] .dtarget');
      ok(`${lang}: dalībnieks mērķi var palielināt`, true);
      await shot(one, `tel-zoom-${lang}`);
      await one.click('.zoom-dlg .zoom-bar button:last-child');
      ok(`${lang}: pozīcijā uzreiz savs mērķis, bez jauna QR`, true);
      await shot(one, `tel-ready-${lang}`);

      const series = async (n) => {
        await pc.click('#startAllBtn');
        await one.waitForSelector('.board-call.fire');
        await pc.waitForTimeout(1200);
        await pc.evaluate(() => window.__sim.shot(0, 105, 148.5));
        await one.waitForFunction(() => document.querySelectorAll('.board-rows tbody tr').length === 1 && document.querySelector('.board-bar b'));
      };
      await series(1);
      const big = await one.$eval('.board-target', (e) => [e.getBoundingClientRect().width, innerWidth, document.querySelector('.p-body').scrollHeight - document.querySelector('.p-body').clientHeight]);
      ok(`${lang}: sērijas laikā mērķis aizņem gandrīz visu platumu un nekas nav jāritina`, big[0] >= big[1] * 0.92 && big[2] <= 2, big);
      ok(`${lang}: sērijā telefonā savs trāpījums; otram paliek „nākamais”`, (await one.locator('.board-stats .stat--total b').textContent()).startsWith('10 / ') && await two.locator('.reg-form[data-lesson="next"]').count() === 1);
      await shot(one, `tel-series-${lang}`);
      await pc.waitForFunction(() => document.querySelector('.shooter[data-state="done"]'));
      await pc.waitForTimeout(800);
      await series(2);
      await screen(one, 'leave');
      ok(`${lang}: pēc abām sērijām „Atstāj pozīciju”`, await one.locator('.conn-board button.p-wide', { hasText: lang === 'lv' ? 'Sapratu' : 'I understand' }).count() === 1);
      await shot(one, `tel-leave-${lang}`);
      // „Turpināt”: vadītājs atļauj vēl sēriju; dalībnieks paliek pozīcijā.
      await pc.locator('.shooter .lane-note button', { hasText: lang === 'lv' ? 'Turpināt' : 'Continue' }).click();
      await pc.waitForSelector('.lane-dlg[open] #moreSeries');
      await shot(pc, `pc-continue-${lang}`);
      await pc.fill('#moreSeries', '0');
      await pc.click('.lane-dlg button[type=submit]');
      ok(`${lang}: bez sērijas un piegājiena turpināt nevar`, await pc.locator('.lane-dlg .field-error').isVisible());
      await pc.fill('#moreSeries', '1');
      await pc.click('.lane-dlg button[type=submit]');
      await screen(one, 'seated');
      await series(3);
      await screen(one, 'leave');
      ok(`${lang}: pēc „Turpināt” dalībnieks izšauj vēl sēriju un tad atstāj pozīciju`, true);
      const rowBox = await one.$$eval('.board-review > button', (e) => e.map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.width)]; }));
      ok(`${lang}: „Atskaņot šāvienus” un „Analizēt” (ja ir) vienā rindā`, rowBox.length >= 1 && rowBox.every((r) => r[0] === rowBox[0][0]), rowBox);
      // B09: telefonā pēc sērijas tā pati atskaņošana; B06: vadītāja neieskaitīts šāviens pazūd arī telefonā un vēsturē.
      await one.click('.board-replay');
      await one.waitForSelector('.board-target .dtarget.playing');
      ok(`${lang}: dalībnieks sēriju var atskaņot ar kustību`, await one.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1')).list.every((r) => r.shots.every((s) => s.trace?.length))));
      const saved = () => one.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1')).list.length);
      await pc.click('.shooter .shot-edit');
      await pc.locator('.shot-dlg .shot-drop').first().click();
      await one.waitForFunction(() => document.querySelectorAll('.board-rows tbody tr').length === 0);
      ok(`${lang}: neieskaitīts šāviens pazūd telefonā, punktos un vēsturē`, await saved() === 2 && (await pc.locator('.shooter .s-total').textContent()) === '0', [await saved()]);
      await pc.locator('.shot-dlg .shot-back').click();
      await pc.locator('.shot-dlg .dialog-actions button').click();
      await one.waitForFunction(() => document.querySelectorAll('.board-rows tbody tr').length === 1);
      await one.waitForFunction(() => JSON.parse(localStorage.getItem('dryray_results_v1')).list.length === 3);
      ok(`${lang}: atjaunotu šāvienu atkal ieskaita`, (await pc.locator('.shooter .s-total').textContent()) === '10');

      // Pārlāde: datus otrreiz neraksta, savienojums atjaunojas.
      await two.reload();
      await two.waitForSelector('#intro', { state: 'detached' });
      await screen(two, 'next');
      ok(`${lang}: pēc pārlādes turpina bez anketas`, await two.locator('#regName').count() === 0);

      await one.locator('.conn-board button.p-wide', { hasText: lang === 'lv' ? 'Sapratu' : 'I understand' }).click();
      await screen(one, 'complete'); await screen(two, 'goto');
      ok(`${lang}: pozīcija atbrīvota, nākamais aicināts`, true);
      ok(`${lang}: logā nākamā dalībnieka vārds`, await pc.waitForFunction((n) => document.querySelector('.shooter .name').textContent.startsWith(n), firstIsAnna ? 'Bruno' : 'Anna').then(() => true));
      ok(`${lang}: dalībnieks redz savu vēsturi ar grafikiem`, await one.locator('.history .hist-item').count() === 3 && await one.locator('.history svg').count() > 0, await one.evaluate(() => [document.querySelectorAll('.history .hist-item').length, localStorage.getItem('dryray_results_v1'), localStorage.getItem('dryray_me_v1')]));
      // A22: dalībnieka eksportā ir grupa un paša vārds.
      const [own] = await Promise.all([one.waitForEvent('download'), one.click('#histExport')]);
      const rows_ = fs.readFileSync(await own.path(), 'utf8');
      ok(`${lang}: dalībnieka CSV ar grupu un vārdu`, rows_.includes('VAM 10.A') && rows_.includes(firstIsAnna ? 'Anna Ozola' : 'Bruno'), rows_.slice(0, 300));
      ok(`${lang}: Google saglabāšana atzīmēta „Izstrādē”`, await one.isDisabled('.p-google'));
      ok(`${lang}: vēsture ietilpst platumā`, await fits(one));
      await shot(one, `tel-history-${lang}`);

      // Skats: viena sērija uz visu ekrānu ar iepriekšējo, nākamo un krustiņu.
      await one.locator('.history .hist-item').first().click();
      await one.waitForSelector('.hist-view[open] .dtarget .dt-shot');
      const centred = await one.$eval('.hist-view .dtarget', (e) => { const r = e.getBoundingClientRect(); return Math.abs(r.left - (innerWidth - r.right)); });
      ok(`${lang}: atsevišķā skatā mērķis vidū`, centred <= 2, centred);
      await shot(one, `tel-view-${lang}`);
      await one.click('.hist-next');
      ok(`${lang}: nākamais un iepriekšējais`, (await one.locator('.hist-where').textContent()) === '2 / 3' && !await one.isDisabled('.hist-next') && !await one.isDisabled('.hist-prev'));
      await one.click('.hist-close');
      ok(`${lang}: krustiņš aizver skatu`, await one.locator('.hist-view').count() === 0);

      // Vadītājs aptur sēriju: dalībnieks redz STOP.
      await two.click('.p-center button.go');
      await screen(two, 'inpos');
      await pc.locator('.rot-lanes, .bell-count').first().waitFor({ state: 'attached' });
      await pc.click('#bellBtn');
      await pc.locator('.bell-list li[data-kind="position"] [data-act="allow"]').click();
      await pc.locator('#bellDlg .bell-close').click();
      await screen(two, 'seated');
      await pc.waitForFunction(() => document.querySelector('#startAllBtn:not([disabled])'), null, { timeout: 40000 });
      await pc.click('#startAllBtn');
      await two.waitForSelector('.board-call.fire');
      await pc.click('#stopAllBtn');
      await two.waitForSelector('.board-call.stop');
      ok(`${lang}: kad vadītājs aptur, dalībnieks redz STOP`, (await two.locator('.board-bar .conn-status').textContent()).includes('STOP'));
      await shot(two, `tel-stop-${lang}`);

      // Vadītājs noņem dalībnieku, kas tālāk nepiedalās: pozīcija atbrīvota, telefons redz, ka viss beigts.
      await pc.click('#restartAllBtn');
      await pc.click('#confirmOk');
      const drop = pc.locator('.shooter .lane-note.in button').first();
      await drop.click(); await drop.click();
      await screen(two, 'complete');
      ok(`${lang}: noņemts dalībnieks atbrīvo pozīciju un rindā neatgriežas`, await pc.evaluate(() => { const q = JSON.parse(localStorage.getItem('dryray_queue_v1')); const out = Object.keys(q.done).filter((id) => q.done[id] === 999); return out.length === 1 && !q.queue.includes(out[0]) && !q.lanes.some((l) => l?.id === out[0]); }));

      // Visu izpildījušais piedalās vēlreiz.
      await one.locator('.conn-board button.p-wide', { hasText: lang === 'lv' ? 'Piedalīties vēlreiz' : 'Take part again' }).click();
      await screen(one, 'approval');
      ok(`${lang}: atkārtota dalība gaida vadītāja atļauju`, true);
      await pc.click('#bellBtn');
      await pc.locator('.bell-list li[data-kind="again"] [data-act="allow"]').click();
      await pc.locator('#bellDlg .bell-close').click();
      await one.waitForFunction(() => ['queued', 'next', 'goto'].includes(document.querySelector('.reg-form')?.dataset.lesson));
      ok(`${lang}: pēc atļaujas var piedalīties vēlreiz`, true);

      // Cita grupa: jauns QR, īsais kods, tas pats telefons piesakās no jauna.
      await pc.click('#backBtn');
      if (await pc.locator('#confirmDlg[open]').count()) await pc.click('#confirmOk');
      // Wait until the asynchronous return from training finishes before opening the participant page.
      await pc.waitForSelector('#homeInstr .hex--go');
      await pc.evaluate(() => { location.hash = '#/dalibnieki'; });
      await pc.click('.prep-links [data-goto=form]');
      await pc.fill('#regGroup', 'VAM 11.B'); await pc.press('#regGroup', 'Tab');
      await pc.waitForSelector('#confirmDlg[open]'); await pc.click('#confirmOk');
      await screen(tel, 'finished');
      await step_(pc, 'list');
      await pc.click('#regOpen');
      await pc.waitForSelector('#regBody .reg-code b');
      const link2 = await pc.locator('#regBody .conn-url').textContent();
      ok(`${lang}: cita grupa dod jaunu QR kodu`, link2.split('/p/')[1].slice(0, 43) !== link.split('/p/')[1].slice(0, 43));
      const code = (await pc.locator('#regBody .reg-code b').textContent()).replace(' ', '');
      await shot(pc, `pc-code-${lang}`);
      await pc.click('#regClose');

      await one.evaluate(() => { location.hash = '#/kods'; });
      await one.waitForSelector('#joinCode');
      await one.fill('#joinCode', code === 'AAAAAA' ? 'BBBBBB' : 'AAAAAA');
      await one.click('.p-center button[type=submit]');
      await one.waitForSelector('.p-center .field-error', { timeout: 40000 });
      ok(`${lang}: nepareizs kods netiek pieņemts`, true);
      await shot(one, `tel-code-${lang}`);
      await one.fill('#joinCode', code.toLowerCase());
      await one.click('.p-center button[type=submit]');
      await one.waitForSelector('#regName', { timeout: 40000 });
      ok(`${lang}: ar īso kodu atveras anketa ar jauno grupu un jau ierakstītu vārdu`, (await one.locator('.p-body').textContent()).includes('VAM 11.B') && await one.inputValue('#regName') !== '');
      await one.click('.reg-form button[type=submit]');
      await screen(one, 'approval');
      ok(`${lang}: tas pats dalībnieks piesakās jaunajā nodarbībā`, true);
      await pc.locator('.reg-list li', { has: pc.locator('button.reject') }).locator('button.go').first().click();

      // Noslēgums.
      await pc.waitForSelector('.reg-lesson button');
      await pc.click('.reg-lesson button'); await pc.click('.reg-lesson button');
      await screen(one, 'finished');
      ok(`${lang}: nodarbības beigas redz dalībnieki`, true);
      await shot(two, `tel-finished-${lang}`);
      await tel.locator('.conn-board button.p-wide:not(.go)').click();
      await tel.waitForFunction(() => document.body.dataset.view === 'solo');
      ok(`${lang}: aizverot beigtu nodarbību, telefonā glabāto pieteikumu izdzēš`, await tel.evaluate(() => localStorage.getItem('dryray_me_v1') === null));

      // Saraksts: eksports, labošana, termiņš, dzēšana, pievienošana ar roku.
      const [dl] = await Promise.all([pc.waitForEvent('download'), pc.click('#regExport')]);
      const csv = fs.readFileSync(await dl.path(), 'utf8');
      ok(`${lang}: CSV ar laukiem, formulas neizpildās`, csv.includes('Klase') && csv.includes('Anna;Ozola;9.b') && csv.includes("'=Kalns"), csv);
      // Kas nav pieteicies jaunajā nodarbībā, ir atsevišķi un netiek skaitīts.
      ok(`${lang}: iepriekšējās nodarbības dalībnieks ir atsevišķā sadaļā`, await pc.locator('.reg-earlier .reg-list li').count() === 1);
      await pc.click('.reg-earlier summary');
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
      ok(`${lang}: pievieno ar roku`, await pc.locator('.reg-list li').count() === 3, await pc.locator('#regBox').textContent());
      await pc.evaluate(() => { const d = JSON.parse(localStorage.getItem('dryray_people_v1')); d.list[0].time -= 40 * 86400000; localStorage.setItem('dryray_people_v1', JSON.stringify(d)); });
      await settings(pc);
      await pc.selectOption('#regKeep', '30');
      await step_(pc, 'list');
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
      await step(late, 'gone');
      ok(`${lang}: bez notiekošas nodarbības nesaka, ka pieteikts`, true);
      await shot(late, `tel-failed-${lang}`);
      await pc.context().close(); await tel.context().close(); await tel2.context().close(); await late.context().close();
    }
  } catch (e) {
    ok('pārbaude pabeigta', false, e.message + String(e.stack).split('\n').filter((l) => l.includes('pieteiksanas.cjs:')).join(' '));
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
