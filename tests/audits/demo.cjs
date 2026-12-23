// Publiskās demonstrācijas pārbaude: resursi, saites, imitēts treniņš, izglītības režīms, LV/EN un ekrānu izmēri.
// Lietojums: node demo.cjs                          saliek un pārbauda vietējo kopiju apakšmapē /DrayRay/
//            node demo.cjs https://…/DrayRay/       pārbauda publicēto adresi
// Pārlūks: DEMO_BROWSER=webkit (iPhone un iPad pārlūka dzinējs), citādi Chromium. Ierīces ir emulētas.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const pw = require('playwright-core');

const engine = process.env.DEMO_BROWSER || 'chromium';
const shots = path.join(__dirname, 'shots');
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} demo ${engine} | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

// GitHub Pages līdzinieks: tikai statiski faili, vietne atrodas apakšmapē.
function serve(dir) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
  const server = http.createServer((q, a) => {
    const u = new URL(q.url, 'http://x').pathname;
    const f = path.join(dir, u.replace(/^\/DrayRay\//, '/').replace(/\/$/, '/index.html'));
    if (!u.startsWith('/DrayRay/') || !fs.existsSync(f)) { a.writeHead(404).end(); return; }
    a.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(a);
  });
  return new Promise((r) => { server.listen(0, '127.0.0.1', () => r(server)); });
}

(async () => {
  let url = process.argv[2], server;
  if (!url) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-'));
    execFileSync(process.execPath, [path.join(__dirname, '../../demo/build.cjs'), dir]);
    server = await serve(dir);
    url = `http://127.0.0.1:${server.address().port}/DrayRay/`;
  }
  fs.mkdirSync(shots, { recursive: true });
  const b = await pw[engine].launch(engine === 'chromium' ? { executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] } : {});

  async function open(vp, touch = false, lang) {
    const c = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
    if (lang) await c.addInitScript((l) => { if (!localStorage.getItem('dryray_lang')) localStorage.setItem('dryray_lang', l); }, lang);
    const p = await c.newPage();
    p.setDefaultTimeout(15000);
    p.problems = [];
    c.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) p.problems.push(`${r.status()} ${r.url()}`); });
    c.on('request', (r) => { if (/^http/.test(r.url()) && new URL(r.url()).host !== new URL(url).host) p.problems.push(`cita vietne ${r.url()}`); });
    c.on('requestfailed', (r) => { if (!/^blob|abort/i.test(r.url() + r.failure()?.errorText)) p.problems.push(`${r.url()} ${r.failure()?.errorText}`); });
    p.on('pageerror', (e) => p.problems.push(e.message));
    await p.goto(url);
    await p.waitForSelector('#setup:not(.hidden)');
    return p;
  }
  const clean = (p, name) => ok(`${name}: visi resursi ielādēti, nav kļūdu un citu vietņu`, !p.problems.length, p.problems);
  const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
  const fits = async (p, name) => {
    const r = await p.evaluate(() => {
      const bar = document.querySelector('.demo-bar').getBoundingClientRect();
      const root = ['setup', 'app', 'edu'].map((id) => document.getElementById(id)).find((n) => !n.classList.contains('hidden'));
      const broken = [...document.images].filter((i) => i.complete && !i.naturalWidth && i.offsetParent).map((i) => i.src);
      const out = [...root.querySelectorAll('button,h1:not(.sr-only),h2')].filter((n) => n.offsetParent && !n.closest('.shot-strip,.edu-summary')).filter((n) => { const q = n.getBoundingClientRect(); return q.left < -1 || q.right > innerWidth + 1; }).map((n) => n.id || n.textContent.trim());
      return { wide: document.documentElement.scrollWidth - innerWidth, bar: bar.height, broken, out };
    });
    ok(`${name}: ietilpst ekrānā, attēli redzami, norāde redzama`, r.wide <= 0 && r.bar > 20 && !r.broken.length && !r.out.length, r);
  };

  async function training(p, name, shooters) {
    await p.click('[data-app=training]');
    await p.evaluate((n) => { document.querySelector(`#shooterChooser [data-n="${n}"]`)?.click(); }, shooters);
    await p.evaluate(() => document.querySelector('[data-cell=shots]').click());
    await p.evaluate(() => [...document.querySelectorAll('.detail .pane[data-pane=shots] button[data-n="3"]')][0]?.click());
    await p.click('#launchBtn');
    const count = (st) => p.locator(`.shooter[data-state=${st}]`).count();
    await p.waitForFunction((n) => document.querySelectorAll('.shooter').length === n, shooters);
    let ready = false;
    try { await p.waitForFunction(() => document.querySelector('#appStatus').classList.contains('ok'), null, { timeout: 60000 }); ready = true; } catch (_) { /* rāda zemāk */ }
    ok(`${name}: imitētie mērķi atrasti (${shooters})`, ready, await text(p, '#appStatus'));
    await fits(p, `${name}, treniņš`);
    if (!ready) { await p.screenshot({ path: `${shots}/demo-${engine}-${name}-kluda.png` }); return; }
    await p.click('#startAllBtn');
    let done = false;
    try { await p.waitForFunction((n) => document.querySelectorAll('.shooter[data-state=done]').length === n, shooters, { timeout: 60000 }); done = true; } catch (_) { /* rāda zemāk */ }
    const totals = await p.$$eval('.stat--total b', (l) => l.map((x) => x.textContent.trim()));
    ok(`${name}: sērija ar imitētiem šāvieniem pabeigta, rezultāts redzams`, done && totals.length === shooters && totals.every((x) => parseInt(x, 10) > 0), { done, live: await count('live'), totals });
    await p.screenshot({ path: `${shots}/demo-${engine}-${name}-trenins.png` });
    await p.click('#backBtn');
    if (!done && await p.$('dialog[open]')) await p.click('#confirmOk');
    await p.waitForSelector('#setup:not(.hidden)');
  }

  async function lesson(p, name) {
    await p.click('[data-app=edu]');
    await fits(p, `${name}, izglītības izvēlne`);
    for (const task of ['add', 'coord', 'mean', 'react', 'quiz', 'memory']) {
      await p.evaluate((t) => { document.querySelector('[data-edu-cell=task]').click(); document.querySelector(`[data-task=${t}]`).click(); }, task);
      await p.click('#eduGoBtn');
      await p.waitForSelector('#edu:not(.hidden) #eduBoard > *');
      await fits(p, `${name}, uzdevums ${task}`);
      if (task === 'quiz') {
        await p.locator('.edu-fields .edu-key').first().click();
        await p.click('#eduMain');
        await p.waitForFunction(() => document.querySelector('#eduVerdict').textContent.trim());
        ok(`${name}: atbildi pieņem un novērtē`, true);
        await p.screenshot({ path: `${shots}/demo-${engine}-${name}-izglitiba.png` });
      }
      await p.click('#eduBackBtn');
      if (await p.$('dialog[open]')) await p.click('#confirmOk');
      await p.waitForSelector('#setup:not(.hidden)');
    }
  }

  try {
    const SCREENS = [['dators', { width: 1440, height: 900 }, false, 2], ['plansete-gulus', { width: 1180, height: 820 }, true, 4], ['plansete', { width: 820, height: 1180 }, true, 2],
      ['telefons', { width: 390, height: 844 }, true, 1], ['mazs-telefons', { width: 360, height: 640 }, true, 1], ['telefons-gulus', { width: 844, height: 390 }, true, 1]];
    for (const [name, vp, touch, n] of SCREENS) {
      const p = await open(vp, touch);
      await fits(p, `${name}, sākums`);
      await p.screenshot({ path: `${shots}/demo-${engine}-${name}-sakums.png` });
      await training(p, name, n);
      await lesson(p, name);
      clean(p, name);
      await p.context().close();
    }

    const p = await open({ width: 1366, height: 768 });
    ok('norāde latviski', /^Izstrādes demonstrācija/.test(await text(p, '.demo-bar')), await text(p, '.demo-bar'));
    await p.click('#setup [data-lang-set=en]');
    ok('norāde un programma angliski', /^Development demo/.test(await text(p, '.demo-bar')) && await text(p, '#eduSetup [data-i18n="edu.cell.task"]') === 'Task');
    ok('redzama programmas versija', /^v\d+\.\d+\.\d+$/.test(await text(p, '#appVersion')));
    const [sheet] = await Promise.all([p.context().waitForEvent('page'), p.evaluate(() => document.querySelector('#printTargetsBtnSetup').click())]);
    await sheet.waitForSelector('.sheet');
    ok('mērķu drukas lapa atveras ar norādi', await sheet.locator('.sheet').count() === 4 && /^Development demo/.test(await text(sheet, '.demo-bar')));
    await sheet.close();
    await p.reload();
    ok('valoda saglabājas', /^Development demo/.test(await text(p, '.demo-bar')));
    clean(p, 'valodas un druka');
  } catch (e) { ok('pārbaude pabeigta', false, e.message); }
  await b.close();
  server?.close();
  process.exit(bad ? 1 : 0);
})();
