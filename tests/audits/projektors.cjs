// „Projektora mērķis”: imitētā kamera filmē pašu projektora logu (mazliet ieslīpi ierāmētu) un sarkanu punktu.
// Tā NAV pārbaude ar īstu projektoru, monitoru vai lāzeru.
const { launch, ctx, lang } = require('./lib.cjs');
const port = process.argv[2] || 8111;
const URL0 = `http://127.0.0.1:${port}/`;
let bad = 0;
const ok = (name, pass, extra = '') => { if (!pass) bad++; console.log(`${pass ? 'OK   ' : 'KĻŪDA'} projektors | ${name}${pass ? '' : ` | ${extra}`}`); };

// Kameras kadrs: projektora logs 1280x720 kadrā ar malām apkārt. __dot ir skatuves koordinātēs.
function fakeCamera() {
  const open = window.open.bind(window);
  window.open = (...a) => (window.__popup = open(...a));
  const c = document.createElement('canvas');
  c.width = 1280; c.height = 720;
  const x = c.getContext('2d');
  window.__dots = [];
  const box = { x: 100, y: 60, w: 1080, h: 607.5 };
  const draw = () => {
    x.fillStyle = '#35312e'; x.fillRect(0, 0, 1280, 720);
    const stage = window.__popup && !window.__popup.closed && window.__popup.document.getElementById('stage');
    if (stage && stage.width) {
      const s = Math.min(stage.width / 1600, stage.height / 900);
      x.drawImage(stage, (stage.width - 1600 * s) / 2, (stage.height - 900 * s) / 2, 1600 * s, 900 * s, box.x, box.y, box.w, box.h);
    }
    // Lāzera gaisma pieskaitās attēlam, nevis to aizsedz.
    x.save(); x.globalCompositeOperation = 'lighter';
    for (const d of window.__dots) {
      x.fillStyle = d.c || '#ff2a2a';
      x.beginPath(); x.arc(box.x + d.x * box.w / 1600, box.y + d.y * box.h / 900, d.r || 4, 0, 7); x.fill();
    }
    x.restore();
  };
  setInterval(draw, 16);
  navigator.mediaDevices.getUserMedia = async () => c.captureStream(60);
}

const wait = (p, ms) => p.waitForTimeout(ms);
const shot = async (p, x, y, extra = {}) => {
  await p.evaluate((d) => { window.__dots = [d]; }, { x, y, ...extra });
  await wait(p, 150);
  await p.evaluate(() => { window.__dots = []; });
  await wait(p, 600);
};

(async () => {
  const browser = await launch();
  const c = await ctx(browser, { width: 1366, height: 768 });
  await c.addInitScript(fakeCamera);
  const p = await c.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(URL0);
  await p.click('#setup [data-role=solo]');
  await p.click('#menuBtn');
  await p.click('#navDlg a[data-route=projektors]');
  await p.waitForSelector('.proj');
  const startOff = () => p.locator('.proj button.go').nth(1).isDisabled();
  ok('bez projektora loga spēli nevar sākt', await startOff());

  const [screen] = await Promise.all([p.waitForEvent('popup'), p.click('.proj button.go >> nth=0')]);
  screen.on('pageerror', (e) => errors.push(e.message));
  await screen.setViewportSize({ width: 1280, height: 720 });
  await p.bringToFront();
  const calibrated = await p.waitForFunction(() => document.querySelector('.proj-preview') && !document.querySelectorAll('.proj button.go')[1].disabled, null, { timeout: 40000 }).then(() => true, () => false);
  ok('kalibrējas pēc četriem projicētajiem kodiem', calibrated, await p.locator('.proj').innerText());

  const red = await screen.evaluate(() => {
    const cv = document.getElementById('stage');
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let max = -255;
    for (let i = 0; i < d.length; i += 4) max = Math.max(max, d[i] - Math.max(d[i + 1], d[i + 2]));
    return max;
  });
  ok('projicētajā ainā nav sarkanīgu toņu', red <= 20, red);

  const start = async () => {
    await p.click('.proj button.go >> nth=1');
    if (await p.isVisible('#safetyDlg[open]')) { await p.waitForSelector('#safetyOk:not([disabled])'); await p.click('#safetyOk'); }
  };
  const table = () => p.locator('.proj-result').innerText();
  const rowY = (row) => 180 + 122 * row;
  const X = [530, 1070];

  // Viens šāvējs: viens garām, tad visas sešas plāksnes.
  await start();
  await shot(p, X[0], rowY(0));
  ok('šāviens atskaites laikā neskaitās', (await p.locator('.proj-result').innerText()) === '');
  await wait(p, 3000);
  await shot(p, 800 - 100, 450);
  for (let row = 0; row < 6; row++) await shot(p, X[row % 2], rowY(row));
  await p.waitForSelector('.proj-result table', { timeout: 5000 }).catch(() => {});
  ok('viens šāvējs: 6 trāpījumi no 7 šāvieniem', /6\/7/.test(await table()), await table());

  // Divi šāvēji: A šauj kreisās puses plāksnes; B vienu reizi trāpa un atsūta vienu atpakaļ.
  await p.click('.proj [data-players="2"]');
  await start();
  await wait(p, 3200);
  await shot(p, X[1], rowY(1));      // B: plāksne pārlec pie A
  await shot(p, X[0], rowY(1));      // A trāpa to pašu atpakaļ
  for (const row of [0, 2, 4]) await shot(p, X[0], rowY(row));
  await p.waitForSelector('.proj-result table', { timeout: 5000 }).catch(() => {});
  const duel = await table();
  ok('duelis: uzvar šāvējs A', /Uzvar: Šāvējs A/.test(duel), duel);
  ok('duelis: A 4/4, B 1/1', /4\/4/.test(duel) && /1\/1/.test(duel), duel);

  // Abi lāzeri vienlaikus un zaļš punkts, kas neskaitās.
  await start();
  await wait(p, 3200);
  await p.evaluate(([a, b]) => { window.__dots = [a, b]; }, [{ x: X[0], y: rowY(0) }, { x: X[1], y: rowY(1) }]);
  await wait(p, 150);
  await p.evaluate(() => { window.__dots = []; });
  await wait(p, 600);
  await shot(p, X[0], rowY(2), { c: '#30ff60' });
  const counted = await screen.evaluate(() => document.getElementById('stage').toDataURL());
  if (process.env.SHOTS) require('fs').writeFileSync(`${__dirname}/shots/projektors_logs.png`, Buffer.from(counted.split(',')[1], 'base64'));
  if (process.env.SHOTS) await p.screenshot({ path: `${__dirname}/shots/projektors_dators.png`, fullPage: true });
  await p.click('.proj button.danger');
  ok('pārtraukšana atgriež sākuma stāvoklī', (await p.locator('.proj button.danger').isDisabled()) && (await table()) === '');

  await lang(p, 'en');
  await wait(p, 300);
  ok('angļu valoda sadaļā un logā', /Picture found|Ready/.test(await p.locator('.proj').innerText()) && (await screen.title()).includes('Projector target'), await screen.title());
  await p.setViewportSize({ width: 390, height: 844 });
  await wait(p, 300);
  ok('390 px platumā nav horizontālas ritināšanas', await p.evaluate(() => document.documentElement.scrollWidth <= 390));
  if (process.env.SHOTS) await p.screenshot({ path: `${__dirname}/shots/projektors_telefons.png`, fullPage: true });

  await p.click('#backHome');
  await wait(p, 300);
  ok('aizejot sadaļa aizveras', !(await p.locator('.proj').isVisible()));
  ok('bez kļūdām konsolē', !errors.length, errors.join('; '));
  await browser.close();
  process.exit(bad ? 1 : 0);
})();
