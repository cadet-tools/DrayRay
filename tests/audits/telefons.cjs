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
    const step = (p, s) => p.waitForSelector(`.conn[data-step="${s}"]`);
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

      await (lang === 'lv' ? tel : pc).click('.conn button.danger');
      await step(lang === 'lv' ? pc : tel, 'lost');
      await step(lang === 'lv' ? tel : pc, 'idle');
      ok(`${lang}: atvienojot otra puse to uzzina`, true);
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

    const off = await open({ width: 390, height: 844 }, { on: false, extra: PHONE, url: `${URL}#/savienot` });
    ok('bez starpnieka: skaidrs paziņojums un nav pogas', await off.locator('.conn button').count() === 0 && (await off.locator('.conn .note').textContent()).includes('vēl nav ieslēgta'));
    // Apakšlapās izvēlnes nav; to atver no sākumlapas.
    await off.evaluate(() => { location.hash = '#/'; });
    await off.click('[data-role=solo]');
    await off.click('#menuBtn');
    const item = await off.locator('#navList a[data-route="savienot"]').textContent();
    ok('telefona izvēlnē „Savienot ar datoru” ar „Izstrādē”', item.includes('Savienot ar datoru') && item.includes('Izstrādē'), item);
    await shot(off, 'tel-off');
  } catch (e) {
    ok('pārbaude pabeigta', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
