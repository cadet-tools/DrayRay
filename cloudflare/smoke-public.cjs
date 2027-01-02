// Izvietotās publiskās vides pārbaude: atveras bez frāzes, ir īstā programma (ne imitēta) un prasa īstu kameru.
// Lietojums: node cloudflare/smoke-public.cjs <adrese>. Kameru pārlūkā aizstāj Chromium viltus ierīce.
const fs = require('fs');
const path = require('path');
const pw = require(path.join(__dirname, '../tests/audits/node_modules/playwright-core'));

const site = process.argv[2].replace(/\/?$/, '/');
const version = fs.readFileSync(path.join(__dirname, '../app/src/version.js'), 'utf8').match(/APP_VERSION = '([^']+)'/)[1];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} publiskā vide | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const b = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  for (const [name, viewport] of [['dators', { width: 1366, height: 768 }], ['telefons', { width: 390, height: 844 }]]) {
    const c = await b.newContext({ viewport });
    const page = await c.newPage();
    // Skaita īstās kameras pieprasījumus.
    await page.addInitScript(() => {
      window.cameraAsked = 0;
      const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = async (want) => { window.cameraAsked++; const stream = await real(want); window.cameraStream = stream; return stream; };
    });
    const problems = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) problems.push(`${r.status()} ${r.url()}`); });
    // Uzreiz pēc izvietošanas Cloudflare brīdi var atbildēt ar veco versiju, tāpēc mēģina vairākas reizes.
    let opened, foot;
    for (let i = 0; ; i++) {
      problems.length = 0;
      await page.goto(site);
      opened = await page.waitForSelector('#setup:not(.hidden)', { timeout: 30000 }).then(() => true, () => false);
      foot = await page.textContent('#foot').catch(() => '');
      if ((opened && !problems.length && foot.includes(version)) || i >= 11) break;
      await wait(10000);
    }
    ok(`${name}: programma atveras bez frāzes`, opened, problems);
    ok(`${name}: versija ${version}`, foot.includes(version), foot);
    ok(`${name}: nav imitācijas joslas un testa zīmes`, !await page.$('.demo-bar, #testBadge') && await page.getAttribute('html', 'data-env') === 'public');
    await page.evaluate(() => { location.hash = '#/kas'; });
    if (await page.isVisible('[data-role=solo]')) await page.click('[data-role=solo]');
    await page.click('#trainBtn');
    await page.click('#safetyOk');
    const video = await page.waitForFunction(() => window.cameraStream?.getVideoTracks()[0]?.readyState === 'live', null, { timeout: 60000 }).then(() => true, () => false);
    ok(`${name}: ieslēdzas kamera`, video, await page.evaluate(() => window.cameraAsked));
    ok(`${name}: nav kļūdu`, !problems.length, problems);
    await page.screenshot({ path: path.join(process.env.SHOTS || require('os').tmpdir(), `publiska-${name}.png`) });
    await c.close();
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(`KĻŪDA publiskā vide | ${e.message}`); process.exit(1); });
