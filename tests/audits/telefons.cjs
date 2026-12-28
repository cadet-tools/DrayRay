// Posms 03.c: „Savienot ar datoru” lietotāja ceļš divās atsevišķās pārlūka sesijās (dators un telefons).
// Kamera un starpnieks ir imitēti, abas „ierīces” ir vienā datorā; ar īstu telefonu tas NAV pārbaudīts.
// Lietojums: node telefons.cjs <ports>
const path = require('path');
const L = require('./lib.cjs');
const relayScript = require('./relaysim.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} telefons | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const URL = `http://127.0.0.1:${port}/`;
const PHONE = { hasTouch: true, isMobile: true };

(async () => {
  const { fpsMeter } = await import(require('url').pathToFileURL(path.join(__dirname, '../../app/src/connect/fps.js')));
  const m = fpsMeter();
  ok('kadru skaitītājs: pirmajā sekundē neko neapgalvo', m(0, 0) === null && m(30, 1000) === null);
  ok('kadru skaitītājs: vienmērīga plūsma', m(60, 2000) === 30 && m(90, 3000) === 30);
  ok('kadru skaitītājs: kritumu parāda dažās sekundēs', (m(95, 4000), m(100, 5000), m(105, 6000)) === 5);
  ok('kadru skaitītājs: jauns savienojums sāk no jauna', m(3, 7000) === null);
  const relay = relayScript();
  const b = await L.launch();
  try {
    const open = async (vp, { on = true, extra = {}, url = URL, lang = 'lv' } = {}) => {
      const c = await L.ctx(b, vp, extra);
      if (!on) await c.route(/\/src\/connect\/config\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: "export const RELAY_URL = '';\nexport const ICE_SERVERS = [];" }));
      if (on) {
        await c.route(/\/src\/connect\/config\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: "export const RELAY_URL = 'https://relay.test/exec';\nexport const ICE_SERVERS = [];" }));
        await c.route('https://relay.test/**', (r) => r.fulfill({ body: relay.post(r.request().postData()), contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
      }
      const p = await c.newPage();
      p.setDefaultTimeout(30000);
      p.errs = [];
      p.on('pageerror', (e) => p.errs.push(e.message));
      await p.goto(url);
      await p.waitForSelector('#intro', { state: 'detached' });
      await L.lang(p, lang);
      return p;
    };
    const step = (p, s) => p.waitForSelector(`.conn[data-step="${s}"]`, { state: 'attached' });
    const shot = (p, name) => p.screenshot({ path: path.join(__dirname, 'shots', `conn-${name}.png`) });
    const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    const playing = (p) => p.waitForFunction(() => { const v = document.querySelector('.conn-video'); return v && v.videoWidth > 0 && v.currentTime > 0.3; });

    for (const [lang, vp] of [['lv', { width: 1366, height: 768 }], ['en', { width: 1366, height: 768 }]]) {
      const pc = await open(vp, { url: `${URL}#/savienot`, lang });
      await step(pc, 'idle');
      ok(`${lang}: datorā piedāvā parādīt QR kodu`, await pc.locator('.conn button.go').textContent() === (lang === 'lv' ? 'Parādīt QR kodu' : 'Show the QR code'));
      await pc.click('.conn button.go');
      await step(pc, 'waiting');
      const join = await pc.locator('.conn-url').textContent();
      ok(`${lang}: QR kods un adrese`, /#\/savienot\/[A-Za-z0-9_-]{43}$/.test(join) && await pc.locator('svg.conn-qr path').getAttribute('d').then((d) => d.length > 500));
      await shot(pc, `pc-qr-${lang}`);

      const tel = await open({ width: 390, height: 844 }, { extra: PHONE, url: join, lang });
      await step(tel, 'idle');
      ok(`${lang}: noslēpumu no adreses izņem`, await tel.evaluate(() => location.hash) === '#/savienot', tel.url());
      await shot(tel, `tel-join-${lang}`);
      await tel.click('.conn button.go');
      await step(pc, 'ask');
      ok(`${lang}: pirms apstiprinājuma attēla datorā nav`, await pc.locator('.conn-video').count() === 0);
      await step(tel, 'waitApprove');
      await pc.click('.conn button.go');
      await step(pc, 'connected'); await step(tel, 'connected');
      await playing(pc); await playing(tel);
      ok(`${lang}: datorā redz telefona kameras attēlu`, true);
      ok(`${lang}: platums ietilpst abos`, await fits(pc) && await fits(tel));
      await shot(pc, `pc-video-${lang}`); await shot(tel, `tel-video-${lang}`);

      // Pāriešana uz citu lapu savienojumu nepārtrauc.
      await pc.evaluate(() => { location.hash = '#/par'; });
      await pc.waitForSelector('#info[data-route="par"]');
      await pc.evaluate(() => { location.hash = '#/savienot'; });
      await step(pc, 'connected'); await playing(pc);
      ok(`${lang}: savienojums saglabājas, pārejot uz citu lapu`, true);

      const size = await tel.$eval('.conn-full .conn-video', (v) => [v.clientWidth, v.clientHeight]);
      ok(`${lang}: telefonā attēls pa visu ekrānu`, size.join() === '390,844', size);
      await tel.locator('.conn-full .conn-actions button').first().click();
      await tel.waitForSelector('.conn-dim');
      await shot(tel, `tel-dim-${lang}`);
      await playing(pc);
      ok(`${lang}: melnajā režīmā dators attēlu saņem`, true);
      await tel.click('.conn-dim');
      await tel.waitForSelector('.conn-full');

      await (lang === 'lv' ? tel : pc).click('.conn button.danger');
      await step(lang === 'lv' ? pc : tel, 'lost');
      await step(lang === 'lv' ? tel : pc, 'idle');
      ok(`${lang}: atvienojot otra puse to uzzina`, true);
      // F17: pēc pārtraukuma telefonā ir sava atjaunošanas poga (atver QR skeneri).
      if (lang === 'en') ok('en: telefonā ir „Atjaunot savienojumu”', await tel.locator('.qr-preview-button', { hasText: 'Restore the connection' }).count() === 1);
      ok(`${lang}: telefona kamera atbrīvota`, await tel.evaluate(() => window.__sim.streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended'))));
      ok(`${lang}: nav JS kļūdu`, !pc.errs.length && !tel.errs.length, [pc.errs, tel.errs]);

      if (lang === 'lv') {
        const old = await open({ width: 390, height: 844 }, { extra: PHONE, url: join });
        await old.click('.conn button.go');
        await step(old, 'error');
        ok('izmantotu kodu noraida ar skaidru tekstu', (await old.locator('.conn-status').textContent()).startsWith('Kods vairs nav derīgs'));
      }
      await pc.context().close(); await tel.context().close();
    }

    // Telefons kā kamera treniņā: mērķis un šāvieni ir TELEFONA imitētajā attēlā, skaita dators.
    {
      const pc = await open({ width: 1366, height: 768 }, { url: `${URL}#/savienot` });
      await step(pc, 'idle'); await pc.click('.conn button.go'); await step(pc, 'waiting');
      const tel = await open({ width: 390, height: 844 }, { extra: PHONE, url: await pc.locator('.conn-url').textContent() });
      await tel.evaluate((u) => window.__sim.load(u, [{ x: 420, y: 20, w: 400 }]), [L.sheets[0]]);
      await step(tel, 'idle'); await tel.click('.conn button.go');
      await step(pc, 'ask'); await pc.click('.conn button.go');
      await step(pc, 'connected'); await playing(pc);
      const rateLine = await pc.locator('.conn-fps:not(.hidden)').textContent({ timeout: 15000 }).catch(() => '');
      ok('savienojuma skatā redzams saņemto kadru skaits', /(Saņem \d+ kadrus|Maz kadru: \d+) sekundē/.test(rateLine), rateLine);
      await shot(pc, 'pc-connected-fps');
      await pc.click('.conn-train');
      await pc.click('[data-role=solo]');
      await pc.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
      await pc.click('#trainBtn');
      await pc.waitForSelector('#safetyDlg[open]'); await pc.click('#safetyOk');
      await pc.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 40000 });
      await pc.waitForSelector('#soloCameras select', { state: 'attached' });
      const pick = await pc.$eval('#soloCameras select', (e) => e.options[e.selectedIndex].textContent);
      ok('individuāli: telefons ir izvēlētā kamera un mērķis atrasts', pick === 'Telefons 1', pick);
      ok('datora kameru neieslēdz', await pc.evaluate(() => window.__sim.streams.length === 0));
      await shot(pc, 'pc-train-start');
      await pc.click('#soloStart');
      await pc.waitForFunction(() => !document.querySelector('#trainPause').disabled && document.querySelector('#trainCount').classList.contains('hidden'));
      await pc.waitForTimeout(600);
      const fire = async (dx, n) => {
        await tel.evaluate((d) => window.__sim.shot(0, 105 + d, 148.5), dx);
        await pc.waitForFunction((k) => document.querySelector('#trainShot').textContent.includes(`${k} no`), n).catch(() => {});
        await pc.waitForTimeout(600);
      };
      await fire(0, 2); await fire(14, 3);
      const total = await pc.$eval('#trainTotal', (e) => e.textContent);
      ok('individuāli: telefona attēlā redzētos šāvienus saskaita', total === '19', total);
      await shot(pc, 'pc-train');
      // Telefons sūta par maz kadru: dators brīdina; kad kadri atgriežas, brīdinājums pazūd.
      const rate = (n) => tel.evaluate((f) => window.__sim.streams[0].getVideoTracks()[0].applyConstraints({ frameRate: f }), n);
      await rate(5);
      const warn = pc.locator('.shooter .fps-warn:not(.hidden)').first();
      const warned = await warn.waitFor({ timeout: 15000 }).then(() => warn.textContent(), () => '');
      ok('maz kadru: treniņa logā ir brīdinājums ar kadru skaitu', /Maz kadru no telefona: \d+ sekundē/.test(warned), warned);
      await shot(pc, 'pc-train-fps');
      await pc.setViewportSize({ width: 1024, height: 700 });
      await pc.waitForTimeout(400);
      await shot(pc, 'pc-train-fps-1024');
      await pc.setViewportSize({ width: 1366, height: 768 });
      await rate(60);
      ok('kadri atgriežas: brīdinājums pazūd', await pc.waitForFunction(() => !document.querySelector('.shooter .fps-warn:not(.hidden)'), null, { timeout: 15000 }).then(() => true, () => false));
      // F17: telefons atvienojas treniņa laikā; loga poga datorā atver jaunu savienošanu.
      await tel.locator('.conn button.danger').click();
      const retry = pc.getByRole('button', { name: 'Atjaunot savienojumu' }).first();
      await retry.waitFor();
      await shot(pc, 'pc-train-lost');
      await retry.click();
      await pc.waitForSelector('dialog.phone-dlg[open]');
      ok('dators: „Atjaunot savienojumu” treniņa logā atver telefona savienošanu', true);
      // Jāņa 27.12. piezīme: šaurā un zemā logā saturs neiet ārā no loga kastes; ritinās tikai telefonu saraksts.
      const size = pc.viewportSize();
      await pc.setViewportSize({ width: 700, height: 520 });
      const box = await pc.$eval('dialog.phone-dlg', (d) => { const r = d.getBoundingClientRect(), c = d.querySelector('.dialog-actions button').getBoundingClientRect(); return [d.scrollHeight - d.clientHeight, c.bottom <= r.bottom + 1 && c.bottom <= innerHeight, d.querySelector('.conn').scrollWidth - d.querySelector('.conn').clientWidth]; });
      ok('telefonu logā zemā ekrānā „Aizvērt” paliek kastē', box[0] <= 1 && box[1] && box[2] <= 1, box);
      await pc.setViewportSize(size);
      await pc.locator('dialog.phone-dlg').evaluate((d) => d.close());

      // Vadītāja vide: tā pati kamera sagatavošanā. Atvienojot atgriežas datora kamera.
      await L.stop(pc, '#trainStop');
      if (await pc.locator('#confirmDlg[open]').count()) await pc.click('#confirmOk');
      await pc.goto(`${URL}#/kas`); await pc.reload();
      ok('pēc lapas pārlādes telefona kamera nav saglabāta', await pc.evaluate(() => !localStorage.getItem('dryray_settings_v1').includes('"phone"')));
      await pc.context().close(); await tel.context().close();
    }
    {
      const pc = await open({ width: 1366, height: 768 }, { url: `${URL}#/savienot` });
      await step(pc, 'idle'); await pc.click('.conn button.go'); await step(pc, 'waiting');
      const tel = await open({ width: 390, height: 844 }, { extra: PHONE, url: await pc.locator('.conn-url').textContent() });
      await step(tel, 'idle'); await tel.click('.conn button.go');
      await step(pc, 'ask'); await pc.click('.conn button.go'); await step(pc, 'connected');
      await pc.click('.conn-train'); await pc.click('[data-role=instructor]');
      await pc.evaluate(() => { location.hash = '#/aprikojums'; });
      await pc.waitForSelector('#deviceSelects select');
      const value = () => pc.$eval('#deviceSelects select', (e) => e.value);
      ok('vadītājs: telefons ir 1. kamera', await value() === 'phone', await value());
      await tel.click('.conn button.danger');
      await pc.waitForFunction(() => document.querySelector('#deviceSelects select')?.value !== 'phone');
      ok('vadītājs: pēc atvienošanas telefona sarakstā nav', await pc.locator('#deviceSelects option[value=phone]').count() === 0);
      ok('treniņa ceļā nav JS kļūdu', !pc.errs.length && !tel.errs.length, [pc.errs, tel.errs]);
      await pc.context().close(); await tel.context().close();
    }

    const off = await open({ width: 390, height: 844 }, { on: false, extra: PHONE, url: `${URL}#/savienot` });
    ok('bez starpnieka: skaidrs paziņojums un nav pogas', await off.locator('.conn button').count() === 0 && (await off.locator('.conn .note').textContent()).includes('vēl nav ieslēgta'));
    // Apakšlapās izvēlnes nav; to atver no sākumlapas.
    await off.evaluate(() => { location.hash = '#/'; });
    await off.click('#menuBtn');
    const item = await off.locator('#navList a[data-route="savienot"]').textContent();
    ok('telefona izvēlnē „Savienot ar datoru” bez „Izstrādē”', item.includes('Savienot ar datoru') && !item.includes('Izstrādē'), item);
    await shot(off, 'tel-off');
  } catch (e) {
    ok('pārbaude pabeigta', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
