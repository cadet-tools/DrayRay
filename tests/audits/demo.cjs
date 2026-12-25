// Publiskās demonstrācijas pārbaude: resursi, saites, imitēts treniņš, izglītības režīms, bibliotēka un redaktors, LV/EN un ekrānu izmēri.
// Lietojums: node demo.cjs                          saliek un pārbauda vietējo kopiju apakšmapē /DRYRAY/
//            node demo.cjs https://…/DRYRAY/       pārbauda publicēto adresi
// Pārlūks: DEMO_BROWSER=webkit (iPhone un iPad pārlūka dzinējs), citādi Chromium. Ierīces ir emulētas.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const pw = require('playwright-core');
const L = require('./lib.cjs');

const engine = process.env.DEMO_BROWSER || 'chromium';
const shots = path.join(__dirname, 'shots');
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} demo ${engine} | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

// GitHub Pages līdzinieks: tikai statiski faili, vietne atrodas apakšmapē.
function serve(dir) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
  const server = http.createServer((q, a) => {
    const u = new URL(q.url, 'http://x').pathname;
    const f = path.join(dir, u.replace(/^\/DRYRAY\//, '/').replace(/\/$/, '/index.html'));
    if (!u.startsWith('/DRYRAY/') || !fs.existsSync(f)) { a.writeHead(404).end(); return; }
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
    url = `http://127.0.0.1:${server.address().port}/DRYRAY/`;
  }
  fs.mkdirSync(shots, { recursive: true });
  const b = await pw[engine].launch(engine === 'chromium' ? { executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] } : {});

  async function open(vp, touch = false, lang) {
    const c = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
    await c.addInitScript(L.skipCalib);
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
    await p.waitForSelector('#intro', { state: 'detached' }); // BOOT animācija
    await L.enter(p);
    return p;
  }
  const clean = (p, name) => ok(`${name}: visi resursi ielādēti, nav kļūdu un citu vietņu`, !p.problems.length, p.problems);
  const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
  const fits = async (p, name) => {
    const r = await p.evaluate(() => {
      const bar = document.querySelector('.demo-bar').getBoundingClientRect();
      const root = ['setup', 'info', 'app', 'edu', 'library', 'editor'].map((id) => document.getElementById(id)).find((n) => !n.classList.contains('hidden'));
      const broken = [...document.images].filter((i) => i.complete && !i.naturalWidth && i.offsetParent).map((i) => i.src);
      const out = [...root.querySelectorAll('button,h1:not(.sr-only),h2')].filter((n) => n.offsetParent && !n.closest('.shot-strip,.edu-summary')).filter((n) => { const q = n.getBoundingClientRect(); return q.left < -1 || q.right > innerWidth + 1; }).map((n) => n.id || n.textContent.trim());
      return { wide: document.documentElement.scrollWidth - innerWidth, bar: bar.height, broken, out };
    });
    ok(`${name}: ietilpst ekrānā, attēli redzami, norāde redzama`, r.wide <= 0 && r.bar > 20 && !r.broken.length && !r.out.length, r);
  };

  // Caur sānu izvēlni, kā to dara lietotājs.
  const menu = async (p, route) => {
    if (await p.isVisible('#backHome')) await p.click('#backHome');
    await p.click('#menuBtn'); await p.click(`#navDlg a[data-route="${route}"]`);
  };
  // Izglītība nav izvēlnē; tā pieejama tikai ar tiešo adresi.
  const archive = async (p) => { await p.evaluate(() => { location.hash = '#/izglitiba'; }); await p.waitForSelector('#eduGoBtn:visible'); };

  async function training(p, name, shooters) {
    await p.evaluate((n) => {
      document.querySelector(`#shooterChooser [data-n="${n}"]`).click();
      document.querySelector('#setupShotPresets [data-n="3"]').click();
    }, shooters);
    await L.start(p);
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

  // Skolotājs izveido aktivitāti, atrod to bibliotēkā un sāk ar to stundu.
  async function library(p, name) {
    await archive(p);
    await p.click('#eduLibraryBtn');
    await p.waitForSelector('#library:not(.hidden)');
    await fits(p, `${name}, bibliotēka`);
    await p.click('#libNew');
    await p.waitForSelector('#editor:not(.hidden)');
    await p.fill('#edTitle', 'Daļas');
    await p.fill('.q textarea', 'Cik ir 1/2 + 1/4?');
    const answers = p.locator('.q-answer input[type=text]');
    await answers.nth(0).fill('1/2');
    await answers.nth(1).fill('3/4');
    await p.locator('.q-answer input[type=radio]').nth(1).check();
    await fits(p, `${name}, redaktors`);
    await p.screenshot({ path: `${shots}/demo-${engine}-${name}-redaktors.png` });
    await p.click('#edSave');
    await p.waitForSelector('#library:not(.hidden)');
    await p.fill('#libSearch', 'dalas');
    ok(`${name}: aktivitāte saglabāta un atrasta`, await p.locator('#libOwn .card').count() === 1);
    await p.click('#libOwn [data-act=use]');
    await p.waitForSelector('#setup:not(.hidden)');
    await p.click('#eduGoBtn');
    await p.waitForSelector('#edu:not(.hidden) #eduBoard > *');
    ok(`${name}: stunda ar savu aktivitāti`, await text(p, '#eduAsk') === 'Cik ir 1/2 + 1/4?' && /^Daļas/.test(await text(p, '#eduTitle')), await text(p, '#eduAsk'));
    await p.click('#eduBackBtn');
    await p.waitForSelector('#setup:not(.hidden)');
  }

  async function pages(p, name) {
    for (const route of ['demo', 'instrukcija', 'par', 'atbalsts', 'privatums', 'noteikumi']) {
      if (route === 'par' || route === 'atbalsts') await menu(p, route);
      else await p.evaluate((r) => { location.hash = `#/${r}`; }, route);
      await p.waitForSelector(`#info[data-route="${route}"]:not(.hidden)`);
      await fits(p, `${name}, lapa ${route}`);
    }
    await p.click('#backHome');
  }

  // Individuālais ceļš: drošība, starts, imitēti šāvieni, rezultāts.
  async function solo(p, name) {
    await p.evaluate(() => { location.hash = '#/kas'; });
    await p.click('[data-role=solo]');
    await fits(p, `${name}, individuālā sākumlapa`);
    await p.click('#trainBtn');
    await p.click('#safetyOk');
    await p.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 60000 });
    await fits(p, `${name}, starts`);
    await p.click('#soloStart');
    let done = false;
    try { await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'result', null, { timeout: 60000 }); done = true; } catch (_) { /* rāda zemāk */ }
    ok(`${name}: individuālā sērija ar imitētiem šāvieniem līdz rezultātam`, done && parseInt(await text(p, '#resultTotal'), 10) > 0, await text(p, '#resultTotal'));
    await fits(p, `${name}, rezultāts`);
    await p.screenshot({ path: `${shots}/demo-${engine}-${name}-rezultats.png` });
    await p.click('#backBtn');
    await p.evaluate(() => { location.hash = '#/kas'; });
    // Telefonā vadītāja vides nav (0.21.5).
    await p.click(await p.isVisible('[data-role=instructor]') ? '[data-role=instructor]' : '[data-role=solo]');
  }

  async function lesson(p, name) {
    await archive(p);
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

  // Telefons ar pārlūka joslām (iPhone Safari redzamais augstums): nekas nepārklājas un vadība ir ekrānā.
  async function phone(vp) {
    const name = `${vp.width}×${vp.height}`;
    const p = await open(vp, true);
    const inside = (s) => p.$eval(s, (e) => { const q = e.getBoundingClientRect(); return q.height > 0 && q.top >= -1 && q.bottom <= innerHeight + 1; });
    await p.evaluate(() => { location.hash = '#/kas'; });
    ok(`${name}: lomas izvēlē redzamas abas valodas pogas`, await inside('.whoscreen [data-lang-set=en]'));
    await p.evaluate(() => { location.hash = '#/kas'; });
    ok(`${name}: telefonā vadītāja vidi nepiedāvā`, !(await p.isVisible('[data-role=instructor]')));
    for (const role of ['solo']) {
      await p.evaluate(() => { location.hash = '#/kas'; });
      await p.click(`[data-role=${role}]`);
      await p.click('#menuBtn');
      const menu = await p.$eval('#navDlg', (e) => { const q = e.getBoundingClientRect(); return { top: q.top, gap: innerHeight - q.bottom }; });
      ok(`${name} ${role}: izvēlne aizņem visu augstumu`, Math.abs(menu.top) < 1 && Math.abs(menu.gap) < 1, menu);
      const routes = await p.$$eval('#navDlg a[data-route]', (l) => l.map((a) => a.getAttribute('data-route')));
      await p.keyboard.press('Escape');
      const failed = [];
      let last = '';
      for (const r of routes) {
        await p.waitForTimeout(250);
        if (await p.isVisible('#backHome')) await p.click('#backHome');
        try { await p.click('#menuBtn', { timeout: 5000 }); } catch (e) { throw new Error(`izvēlne nav pieejama pēc „${last}” (${await p.evaluate(() => location.hash)})`); }
        await p.click(`#navDlg a[data-route="${r}"]`);
        last = r;
        await p.waitForTimeout(150);
        const shown = await p.evaluate(() => [...document.querySelectorAll('#setup,#info,#app,#edu,dialog[open]')].some((n) => n.getClientRects().length && n.innerText.trim().length > 10));
        if (!shown) failed.push(r);
        if (await p.$('#safetyDlg[open]')) await p.click('#safetyBack');
        if (r === 'kas') await p.click(`[data-role=${role}]`);
      }
      ok(`${name} ${role}: visas izvēlnes saites atver saturu (${routes.length})`, !failed.length && routes.length > 5, failed);
      await p.waitForTimeout(250);
      if (await p.isVisible('#backHome')) await p.click('#backHome');
    }
    await p.evaluate(() => { location.hash = '#/kas'; });
    await p.click('[data-role=solo]');
    await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
    await p.waitForSelector('#exList input[type=number]');
    const own = await p.$eval('#exList input[type=number]', (i) => { const a = i.getBoundingClientRect(), q = i.parentElement.querySelector('button').getBoundingClientRect(); return a.right <= q.left + 1 || a.bottom <= q.top + 1; });
    ok(`${name}: sava skaita lauku neaizsedz poga`, own);
    await p.click('#exList [data-ex=p5]');
    await p.click('#safetyOk');
    await p.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 60000 });
    await p.click('#soloStart');
    await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'train');
    ok(`${name}: pauze un pārtraukšana ir ekrānā bez ritināšanas`, await inside('#trainPause') && await inside('#trainStop'));
    await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'result', null, { timeout: 60000 });
    // Šāvienu tabula ir virs pogām (Jāņa prasība), tāpēc īsā ekrānā līdz „Vēlreiz” var būt jāparitina.
    ok(`${name}: rezultātā šāvienu tabula sākas ekrānā`, await inside('#resultRows tr'));
    await p.locator('#resultAgain').scrollIntoViewIfNeeded();
    ok(`${name}: „Vēlreiz” sasniedzams`, await inside('#resultAgain'));
    // Fokuss seko pogas formai: taisnstūra apvilkuma nav, mala ir redzama.
    await p.keyboard.press('Tab');
    await p.focus('#resultAgain');
    const ring = await p.$eval('#resultAgain', (e) => ({ visible: e.matches(':focus-visible'), outline: getComputedStyle(e).outlineStyle, w: getComputedStyle(e).getPropertyValue('--w').trim() }));
    ok(`${name}: tastatūras fokuss ir pogas malā`, !ring.visible || (ring.outline === 'none' && ring.w === '3px'), ring);
    clean(p, name);
    await p.context().close();
  }

  // Tiešā saite „Kas trenējas?” arī rāda BOOT, un pēc publicēšanas vecie faili kešā programmu nesalauž.
  async function freshness() {
    const c = await b.newContext({ viewport: { width: 1366, height: 768 } });
    const p = await c.newPage();
    await p.goto(`${url}#/kas`);
    await p.waitForSelector('#boot', { state: 'detached' });
    ok('BOOT redzams arī adresē #/kas', await p.isVisible('#intro'));
    const html = await (await c.request.get(url)).text();
    const links = [...html.matchAll(/(?:src|href)="([^":#]+\.(?:js|css)[^"]*)"/g)].map((m) => m[1]);
    const app = await (await c.request.get(new URL('src/app.js', url).href)).text();
    const imports = [...app.matchAll(/from '(\.[^']+)'/g)].map((m) => m[1]);
    ok('failu adresēs ir šī salikuma versija', links.length > 3 && imports.length > 3 && [...links, ...imports].every((x) => /\?v=[0-9a-f]{10}$/.test(x)), [...links, ...imports].filter((x) => !/\?v=/.test(x)));
    await c.close();
  }

  try {
    await freshness();
    for (const vp of [{ width: 390, height: 664 }, { width: 375, height: 553 }]) await phone(vp);
    const SCREENS = [['dators', { width: 1440, height: 900 }, false, 2], ['plansete-gulus', { width: 1180, height: 820 }, true, 4], ['plansete', { width: 820, height: 1180 }, true, 2],
      ['telefons', { width: 390, height: 844 }, true, 1], ['mazs-telefons', { width: 360, height: 640 }, true, 1], ['telefons-gulus', { width: 844, height: 390 }, true, 1]];
    for (const [name, vp, touch, n] of SCREENS) {
      const p = await open(vp, touch);
      await fits(p, `${name}, sākums`);
      await p.screenshot({ path: `${shots}/demo-${engine}-${name}-sakums.png` });
      await pages(p, name);
      await solo(p, name);
      if (Math.min(vp.width, vp.height) > 600) await training(p, name, n);
      await lesson(p, name);
      await library(p, name);
      clean(p, name);
      await p.context().close();
    }

    const p = await open({ width: 1366, height: 768 });
    ok('norāde latviski', /^Izstrādes demonstrācija/.test(await text(p, '.demo-bar')), await text(p, '.demo-bar'));
    await L.lang(p, 'en');
    ok('norāde un programma angliski', /^Development demo/.test(await text(p, '.demo-bar')) && await text(p, '#eduSetup [data-i18n="edu.cell.task"]') === 'Task');
    const version = fs.readFileSync(path.join(__dirname, '../../app/src/version.js'), 'utf8').match(/APP_VERSION = '([^']+)'/)[1];
    ok(`redzama šī versija: ${version}`, await text(p, '#appVersion') === `v${version}`, await text(p, '#appVersion'));
    const [sheet] = await Promise.all([p.context().waitForEvent('page'), p.evaluate(() => document.querySelector('#printTargetsBtnSetup').click())]);
    await sheet.waitForSelector('.sheet');
    ok('mērķu drukas lapa atveras ar norādi', await sheet.locator('.sheet').count() === 4 && /^Development demo/.test(await text(sheet, '.demo-bar')));
    await sheet.close();
    await p.reload();
    ok('valoda saglabājas', /^Development demo/.test(await text(p, '.demo-bar')));
    clean(p, 'valodas un druka');
  } catch (e) { ok('pārbaude pabeigta', false, e.message); }
  // Bez interneta (03.f): pēc pirmās ielādes lapa atveras arī tad, kad serveris vairs neatbild.
  if (server && engine === 'chromium') {
    const c = await b.newContext({ viewport: { width: 1366, height: 768 } });
    await c.addInitScript(L.skipCalib);
    const p = await c.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(url);
    await p.evaluate(() => navigator.serviceWorker.ready);
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
    server = null;
    await p.reload();
    await p.waitForSelector('#setup:not(.hidden)');
    await p.waitForSelector('#intro', { state: 'detached' });
    await L.enter(p);
    await training(p, 'bez interneta', 1);
    await p.goto(url + 'targets/generator.html');
    ok('bez interneta: atveras arī mērķu druka', await p.locator('body *').count() > 3);
    ok('bez interneta: nav kļūdu', !errors.length, errors);
    await c.close();
  }
  await b.close();
  server?.close();
  process.exit(bad ? 1 : 0);
})();
