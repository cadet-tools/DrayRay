// Posms 03.e: dalībnieki piesakās ar QR no saviem telefoniem; vadītājs sarakstu labo, dzēš un eksportē.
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

    for (const [lang, phone] of [['lv', { width: 390, height: 844 }], ['en', { width: 360, height: 640 }]]) {
      const pc = await open({ width: 1366, height: 768 }, `${URL}#/dalibnieki`, lang, {}, 'instructor');
      await pc.waitForSelector('#regOpen');
      await pc.click('.reg-settings summary');
      await pc.fill('#regFields', 'Klase');
      await pc.press('#regFields', 'Tab');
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
      await shot(tel, `tel-form-${lang}`);
      await tel.fill('#regSurname', 'Ozola');
      await tel.locator('.reg-form input').nth(2).fill('9.b');
      await tel2.fill('#regName', 'Bruno'); await tel2.fill('#regSurname', '=Kalns');
      await tel.click('.reg-form button[type=submit]');
      await tel2.click('.reg-form button[type=submit]');
      await step(tel, 'done'); await step(tel2, 'done');
      ok(`${lang}: abi telefoni saņem apstiprinājumu`, true);
      await shot(tel, `tel-done-${lang}`);
      await pc.waitForFunction(() => document.querySelectorAll('.reg-latest li').length === 2);
      await shot(pc, `pc-signed-${lang}`);
      // Labots un vēlreiz nosūtīts nedubultojas.
      await tel.click('.reg-form button');
      await tel.fill('#regSurname', 'Liepa');
      await tel.click('.reg-form button[type=submit]');
      await step(tel, 'done');
      await pc.click('#regClose');
      await pc.waitForFunction(() => document.querySelectorAll('.reg-list li').length === 2);
      const rows = await pc.$$eval('.reg-list .reg-who', (l) => l.map((e) => e.textContent).sort());
      ok(`${lang}: sarakstā divi, ar lauku, bez dubulta`, rows.join('|') === 'Anna Liepa9.b|Bruno =Kalns', rows);

      await pc.click('#regFill');
      const names = await pc.$$eval('#nameInputs input', (l) => l.slice(0, 2).map((i) => i.value).sort());
      ok(`${lang}: vārdus ieliek logos`, names.join('|') === 'Anna Liepa|Bruno =Kalns', names);
      await shot(pc, `pc-list-${lang}`);
      ok(`${lang}: platums ietilpst`, await fits(pc) && await fits(tel));

      const [dl] = await Promise.all([pc.waitForEvent('download'), pc.click('#regExport')]);
      const csv = fs.readFileSync(await dl.path(), 'utf8');
      ok(`${lang}: CSV ar laukiem, formulas neizpildās`, csv.includes('Klase') && csv.includes('Anna;Liepa;9.b') && csv.includes("'=Kalns"), csv);

      // Labošana prasa vārdu un uzvārdu.
      const anna = pc.locator('.reg-list li', { hasText: 'Anna' });
      await anna.locator('button').first().click();
      await pc.locator('.reg-edit input').nth(1).fill('');
      await pc.locator('.reg-edit button.go').click();
      ok(`${lang}: labojumu bez uzvārda nesaglabā`, await pc.isVisible('.reg-edit .field-error'));
      await pc.locator('.reg-edit input').nth(1).fill('Ozola');
      await pc.locator('.reg-edit button.go').click();
      ok(`${lang}: labojumu saglabā`, await pc.locator('.reg-who', { hasText: 'Anna Ozola' }).count() === 1);

      // Beidzies termiņš: tikai atzīmē, pati nedzēš.
      await pc.evaluate(() => { const d = JSON.parse(localStorage.getItem('dryray_people_v1')); d.list[0].time -= 40 * 86400000; localStorage.setItem('dryray_people_v1', JSON.stringify(d)); });
      if (!(await pc.locator('#regKeep').isVisible())) await pc.click('.reg-settings summary');
      await pc.selectOption('#regKeep', '30');
      ok(`${lang}: pēc termiņa atzīmē, bet nedzēš`, await pc.locator('.reg-old').count() === 1 && await pc.locator('.reg-list li').count() === 2);
      const del = pc.locator('.reg-list li button.danger').first();
      await del.click();
      ok(`${lang}: dzēšanu pārjautā`, await pc.locator('.reg-list li').count() === 2);
      await del.click();
      ok(`${lang}: ierakstu dzēš`, await pc.locator('.reg-list li').count() === 1);
      ok(`${lang}: nav JS kļūdu`, !pc.errs.length && !tel.errs.length && !tel2.errs.length, [pc.errs, tel.errs, tel2.errs]);

      // Aizvērts QR logs: telefons to pasaka.
      await tel2.click('.reg-form button');
      await tel2.evaluate(() => { const real = Date.now; let skew = 0; Date.now = () => real() + (skew += 4000); });
      await tel2.click('.reg-form button[type=submit]');
      await step(tel2, 'failed');
      ok(`${lang}: bez atvērta loga nesaka, ka pieteikts`, true);
      await shot(tel2, `tel-failed-${lang}`);
      await pc.context().close(); await tel.context().close(); await tel2.context().close();
    }
  } catch (e) {
    ok('pārbaude pabeigta', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
