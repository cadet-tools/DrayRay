// Ar ieslēgtu licences kontroli bez pieteikšanās nekas no programmas nav pieejams: ne izvēlne, ne tiešas adreses.
// Lietojums: node bez-pieteiksanas.cjs <ports>. Serveris un Google šeit nav; ieslēgtu tikai iestatījumu imitē.
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} bez pieteikšanās | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const base = `http://127.0.0.1:${port}/`;
const config = fs.readFileSync(path.join(__dirname, '../../app/src/access/config.js'), 'utf8')
  .replace("LICENCE_URL = ''", "LICENCE_URL = 'https://api.test/api'")
  .replace('LICENCE_ENFORCE = false', 'LICENCE_ENFORCE = true');

(async () => {
  const b = await L.launch();
  for (const [width, height, touch] of [[1366, 768, false], [390, 844, true]]) {
    const c = await L.ctx(b, { width, height }, touch ? { hasTouch: true, isMobile: true } : {});
    await c.route('**/src/access/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: config }));
    await c.route('https://api.test/**', (r) => r.abort());
    const p = await c.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(base);
    await p.waitForSelector('body.entry.locked', { timeout: 20000 });
    await p.waitForSelector('#intro', { state: 'detached' });
    const shown = (sel) => p.evaluate((s) => [...document.querySelectorAll(s)].some((n) => n.getClientRects().length), sel);
    ok(`${width}: nav izvēlnes, ceļveža, Studio un konta pogas`, !(await shown('#menuBtn, #guideBtn, #studioLink, #roleLink')));
    ok(`${width}: ir pieslēgšanās, pievienošanās ar kodu un „Kā iegūt licenci”`, await shown('#startGoogle') && await shown('#startJoin') && await shown('a[href="#/piekluve"]'));
    const closed = ['vingrinajumi', 'duelis', 'nodarbiba', 'dalibnieki', 'aprikojums', 'drosiba', 'iestatijumi', 'izglitiba', 'apmaciba', 'pamatkurss', 'izaicinajums', 'progress', 'rezultati', 'savienot', 'studio', 'merki', 'projektors', 'celvedis', 'instrukcija', 'atbalsts', 'par', 'demo', 'panelis'];
    const open = [];
    for (const route of closed) {
      await p.evaluate((r) => { location.hash = `#/${r}`; }, route);
      await p.waitForTimeout(60);
      if (!(await p.evaluate(() => document.body.dataset.view === 'who' && !!document.querySelector('#startGoogle').getClientRects().length))) open.push(route);
    }
    ok(`${width}: tiešās adreses rāda tikai sākumu`, !open.length, open);
    await p.goto(`${base}#/izglitiba`); await p.waitForSelector('body.locked');
    ok(`${width}: arī pārlādēta adrese`, await shown('#startGoogle') && !(await shown('#eduSetup')));
    for (const route of ['pieteikties', 'konts', 'piekluve', 'privatums', 'noteikumi']) {
      await p.evaluate((r) => { location.hash = `#/${r}`; }, route);
      await p.waitForSelector(`#info[data-route="${route}"]`, { state: 'visible' });
    }
    ok(`${width}: pieteikšanās, licences iegūšana, privātums un noteikumi atveras, izvēlnes tur nav`, !(await shown('#menuBtn, #guideBtn')));
    await p.goto(`${base}#/kods`); await p.waitForSelector('#info[data-route="savienot"]', { state: 'visible' });
    ok(`${width}: dalībnieks var ierakstīt nodarbības kodu`, await shown('#infoBody input') && !(await shown('#menuBtn')));
    for (const page of ['targets/generator.html', 'projector.html', 'dev.html']) {
      await p.goto(base + page);
      await p.waitForURL((u) => u.pathname.endsWith('/index.html'), { timeout: 10000 }).catch(() => {});
      ok(`${width}: ${page} ar tiešu adresi neatveras`, p.url().endsWith('/index.html'), p.url());
    }
    // Info bloks ir tikai teksts; interaktīvais fons ir sākuma, pieslēgšanās un abonementu lapā, citur nav.
    await p.goto(base); await p.waitForSelector('body.entry.fx');
    ok(`${width}: info blokā nav saišu uz slēgtām lapām`, await p.evaluate(() => !document.querySelector('#entryAbout a, #entryAbout button')));
    await p.click('#entryMore'); await p.waitForFunction(() => document.querySelector('#entryAbout').getBoundingClientRect().top < innerHeight / 2);
    await p.evaluate(() => { location.hash = '#/abonementi'; }); await p.waitForSelector('#info[data-route="abonementi"] .plan');
    ok(`${width}: abonementi bez pieslēgšanās: 3 plāni, pogas izslēgtas`, await p.evaluate(() => document.querySelectorAll('.plan button:disabled').length === 3 && document.body.classList.contains('fx')));
    await p.click('[data-tab="org"]');
    ok(`${width}: organizāciju plāni`, await shown('[data-plan="club"]') && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await p.evaluate(() => { location.hash = '#/privatums'; }); await p.waitForSelector('#info[data-route="privatums"]', { state: 'visible' });
    ok(`${width}: privātuma lapā fona nav`, !(await shown('#fxCells, #fxSound')));
    ok(`${width}: bez lapas kļūdām`, !errs.length, errs);
    await c.close();
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
