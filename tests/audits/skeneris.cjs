// QR skeneris (F15, F16, F24): kamera, nolasīšana, pievienošanās nodarbībai, nederīgi kodi, kļūdas un kameras
// atbrīvošana. Kamera IMITĒTA (kadrā uzzīmēts QR kods) un starpnieks imitēts; īsta telefona tas nepārbauda.
// Lietojums: node skeneris.cjs <ports>
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');
const relayScript = require('./relaysim.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} skeneris | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const BASE = `http://127.0.0.1:${port}/`;
const PHONE = { hasTouch: true, isMobile: true };

// Kamera rāda window.__qr tekstu kā QR kodu; __deny imitē atteiktu atļauju.
function fakeCamera() {
  window.__tracks = [];
  navigator.mediaDevices.getUserMedia = async () => {
    if (window.__deny) throw new DOMException('denied', 'NotAllowedError');
    const { default: qrcode } = await import('./src/connect/vendor/qrcode.js');
    const c = document.createElement('canvas');
    c.width = 1280; c.height = 720;
    const g = c.getContext('2d');
    const draw = () => {
      g.fillStyle = '#777'; g.fillRect(0, 0, c.width, c.height);
      if (!window.__qr) return;
      const q = qrcode(0, 'M'); q.addData(window.__qr); q.make();
      const n = q.getModuleCount(), s = Math.floor(520 / (n + 8)), x = (c.width - s * (n + 8)) / 2, y = (c.height - s * (n + 8)) / 2;
      g.fillStyle = '#fff'; g.fillRect(x, y, s * (n + 8), s * (n + 8));
      g.fillStyle = '#000';
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(x + s * (k + 4), y + s * (r + 4), s, s);
    };
    draw();
    const timer = setInterval(draw, 100);
    const stream = c.captureStream(15);
    const track = stream.getVideoTracks()[0];
    const stop = track.stop.bind(track);
    track.stop = () => { clearInterval(timer); stop(); };
    window.__tracks.push(track);
    return stream;
  };
}

(async () => {
  const relay = relayScript();
  const b = await L.launch();
  fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
  try {
    const open = async (vp, url, lang, extra = {}, role = '') => {
      const c = await L.ctx(b, vp, extra);
      if (role) await c.addInitScript((r) => { localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: r, setup: {} })); }, role);
      else await c.addInitScript(fakeCamera);
      await c.route(/\/src\/connect\/config\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: "export const RELAY_URL = 'https://relay.test/exec';\nexport const ICE_SERVERS = [];" }));
      await c.route('https://relay.test/**', (r) => r.fulfill({ body: relay.post(r.request().postData()), contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
      const p = await c.newPage();
      p.setDefaultTimeout(20000);
      p.errs = [];
      p.on('pageerror', (e) => p.errs.push(e.message));
      await p.goto(url);
      await p.waitForSelector('#intro', { state: 'detached' });
      await L.lang(p, lang);
      return p;
    };
    const live = (p) => p.evaluate(() => window.__tracks.filter((t) => t.readyState === 'live').length);
    const state = (p, key) => p.waitForSelector(`.qr-stage[data-state="${key}"]`);
    const shot = (p, name) => p.waitForTimeout(500).then(() => p.screenshot({ path: path.join(__dirname, 'shots', `scan-${name}.png`) }));
    const inside = (p) => p.evaluate(() => {
      const d = document.querySelector('dialog.qr-preview');
      return d.scrollHeight <= d.clientHeight + 1 && d.scrollWidth <= d.clientWidth + 1;
    });

    const pc = await open({ width: 1366, height: 768 }, BASE, 'lv', {}, 'instructor');
    await pc.click('#homeInstr .hex--go');
    await pc.click('#prepExList [data-ex=p3]');
    await pc.click('#nextBtn');
    await pc.click('#prepSteps [data-step=form]');
    await pc.fill('#regGroup', 'Skenera pārbaude'); await pc.press('#regGroup', 'Tab');
    await pc.click('#prepSteps [data-step=list]');
    await pc.click('#regOpen');
    const link = await pc.locator('#regBody .conn-url').textContent();

    for (const [lang, vp] of [['lv', { width: 390, height: 844 }], ['en', { width: 390, height: 844 }], ['lv', { width: 320, height: 568 }], ['en', { width: 844, height: 390 }], ['lv', { width: 1366, height: 768 }]]) {
      const name = `${lang}-${vp.width}`;
      const p = await open(vp, `${BASE}#/kods`, lang, vp.width < 1000 ? PHONE : {});
      const button = p.locator('.qr-preview-button');

      await p.evaluate(() => { window.__deny = true; });
      await button.click();
      await state(p, 'scan.denied');
      ok(`${name}: atteikta atļauja parāda paskaidrojumu un „Mēģināt vēlreiz”`, await p.isVisible('.qr-retry') && await inside(p));
      await shot(p, `${name}-denied`);
      await p.evaluate(() => { window.__deny = false; });
      await p.click('.qr-retry');
      await state(p, 'scan.aim');
      ok(`${name}: kamera ieslēdzas, logs ietilpst ekrānā`, await live(p) === 1 && await inside(p), await live(p));
      await shot(p, `${name}-aim`);

      await p.evaluate(() => { window.__qr = 'https://example.com/#/savienot/p/abc'; });
      await state(p, 'scan.foreign');
      ok(`${name}: svešs kods netiek atvērts`, p.url().startsWith(BASE) && await p.isVisible('dialog.qr-preview') && await inside(p));
      await shot(p, `${name}-foreign`);
      await p.evaluate((u) => { window.__qr = u.replace('127.0.0.1', 'other.test'); }, link);
      await state(p, 'scan.otherSite');
      ok(`${name}: citas adreses DRYRAY kods netiek atvērts`, await p.isVisible('dialog.qr-preview'));

      await p.evaluate(() => { window.__qr = ''; });
      await p.click('.qr-preview header button');
      await p.waitForSelector('dialog.qr-preview', { state: 'detached' });
      ok(`${name}: aizverot kamera ir atbrīvota`, await live(p) === 0 && await p.locator('dialog.qr-preview').count() === 0, await live(p));

      await p.evaluate((u) => { window.__qr = u; }, link);
      await button.click();
      await p.waitForSelector('#regName');
      ok(`${name}: nolasīts nodarbības kods atver anketu, kamera atbrīvota`, await live(p) === 0 && await p.locator('dialog.qr-preview').count() === 0 && !p.url().includes('savienot/p/'), [await live(p), p.url()]);
      ok(`${name}: nav neparedzētu kļūdu`, !p.errs.length, p.errs);
      await p.context().close();
    }

    // Beigta dalība: skenera poga noslēguma ekrānā strādā tāpat (F24), arī atkārtoti ar to pašu kodu.
    const p = await open({ width: 390, height: 844 }, link, 'lv', PHONE);
    for (let round = 1; round <= 2; round++) {
      await p.fill('#regName', 'Anna'); await p.fill('#regSurname', `Testa${round}`);
      await p.click('.reg-form button[type=submit]');
      await p.waitForSelector('.reg-form[data-step="joined"]');
      await p.click('.p-quit');
      await p.click('.p-dlg button.danger');
      await p.waitForSelector('.reg-form[data-step="done"]');
      await p.evaluate((u) => { window.__qr = u; }, link);
      await p.click('.qr-preview-button');
      await p.waitForSelector('#regName');
      ok(`pēc dalības beigām skeneris pievieno no jauna (${round}. reize)`, await live(p) === 0);
    }

    // Skeneri aizver, kamēr vēl gaida atļauju: vēlāk iedota kamera uzreiz jāaptur.
    await p.click('.reg-form form > button:not([type=submit])');
    await p.evaluate(() => { location.hash = '#/kods'; window.__qr = ''; });
    await p.evaluate(() => {
      const real = navigator.mediaDevices.getUserMedia;
      navigator.mediaDevices.getUserMedia = () => new Promise((resolve) => setTimeout(() => resolve(real()), 800));
    });
    await p.click('.qr-preview-button');
    await p.click('.qr-preview header button');
    await p.waitForTimeout(1500);
    ok('aizvērts pirms atļaujas: kamera nepaliek ieslēgta', await live(p) === 0, await live(p));
    ok('nav neparedzētu kļūdu', !p.errs.length, p.errs);
  } catch (e) {
    ok('pārbaude apstājās', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
