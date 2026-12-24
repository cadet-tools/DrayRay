// 0.15.0 stabilitātes, mobilās lietošanas un pieejamības testi ar IMITĒTU kameru (nav fiziska lāzera tests).
// Lietojums: node stabilitate.cjs <ports> <grupa>, grupas: bezsaiste navigacija kludas pieejamiba mobilais ilgums
const L = require('./lib.cjs');
const axe = require('axe-core').source;
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const FOUR = [20, 330, 640, 950].map((x) => ({ x, y: 60, w: 290 }));
const ONE = [{ x: 420, y: 20, w: 400 }];

// opencv: 'ok' | 'off' (nav interneta); after: skripts pēc imitētās kameras; ctx: papildu konteksta iestatījumi.
async function open(b, { vp = { width: 1366, height: 768 }, sheets = 1, opencv = 'ok', after, ctx = {} } = {}) {
  const c = await b.newContext({ viewport: vp, ...ctx });
  await c.addInitScript(L.skipCalib);
  const net = { opencv, asked: [] };
  await c.route((u) => u.hostname !== '127.0.0.1', (r) => {
    net.asked.push(r.request().url());
    return net.opencv === 'ok' && /opencv.*\.js/.test(r.request().url())
      ? r.fulfill({ path: L.cvp, contentType: 'text/javascript' }) : r.abort();
  });
  await c.addInitScript({ path: `${__dirname}/simcam.js` });
  if (after) await c.addInitScript(after);
  const p = await c.newPage();
  p.setDefaultTimeout(12000);
  p.net = net;
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/#/iestatijumi`);
  await L.enter(p);
  if (opencv === 'ok') await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [L.sheets.slice(0, sheets), sheets === 1 ? ONE : FOUR.slice(0, sheets)]);
  return p;
}
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const focus = (p) => p.evaluate(() => document.activeElement.id);
const visible = (p) => p.evaluate(() => (document.querySelector('#app').classList.contains('hidden') ? 'izvēlne' : 'treniņš'));
const phase = (p, re) => p.waitForFunction((r) => { const l = [...document.querySelectorAll('.phase')]; return l.length && l.every((x) => new RegExp(r).test(x.textContent)); }, re);
const count = (p, n) => p.evaluate((x) => document.querySelector(`#shooterChooser [data-n="${x}"]`).click(), n);
const go = async (p, n = 1) => { await count(p, n); await L.start(p); };
const live = async (p) => { await phase(p, '^Gatavs'); await p.click('#startAllBtn'); await phase(p, '^Šauj'); await p.waitForTimeout(400); };
const shot = (p, k = 0, d = 0) => p.evaluate(([k, d]) => window.__sim.shot(k, 105 + d, 148.5), [k, d]);
const hide = (p, on) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { value: h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, on);
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);
const violations = async (p) => {
  await p.evaluate(axe);
  return p.evaluate(async () => (await window.axe.run(document)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3)}`));
};

const G = {
  // Kas strādā, ja nav interneta. Atbilst docs/DRYRAY_BEZSAISTE.md.
  async bezsaiste(b) {
    const p = await open(b, { opencv: 'off' });
    ok('sākuma ekrāns atveras', await p.isVisible('#homeInstr'));
    ok('fonti nāk no projekta', await p.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px Inter') && document.fonts.check('16px Oswald'); }));
    ok('no interneta prasa tikai OpenCV.js', p.net.asked.every((u) => u === 'https://docs.opencv.org/4.x/opencv.js'), p.net.asked);
    await go(p); await phase(p, 'Nav mērķu atpazīšanas');
    ok('statuss nosauc īsto iemeslu', /neielādējās/.test(await text(p, '#appStatus')), await text(p, '#appStatus'));
    await p.click('#startAllBtn'); ok('starts nesauc rādīt mērķi', !(await text(p, '#toasts')), await text(p, '#toasts'));

    // Manuālā noteikšana ir bezsaistes ceļš.
    await p.click('.details-toggle'); await p.click('.mode-toggle'); await p.keyboard.press('Escape');
    ok('manuālais režīms gaida stūrus', await text(p, '.phase') === 'Noklikšķini 4 mērķa stūrus', await text(p, '.phase'));
    const box = await p.locator('.view').boundingBox();
    const k = Math.min(box.width / 1280, box.height / 720);
    const corners = await p.evaluate(() => [[12, 12], [198, 12], [198, 285], [12, 285]].map(([x, y]) => window.__sim.mm(0, x, y)));
    for (const c of corners) await p.mouse.click(box.x + (box.width - 1280 * k) / 2 + c.x * k, box.y + (box.height - 720 * k) / 2 + c.y * k);
    await live(p); for (const d of [0, 14, 23]) await shot(p, 0, d);
    ok('manuāli kalibrēts treniņš ieskaita 10, 9, 8', await p.$$eval('.chip:not(.empty)', (e) => e.map((x) => x.textContent).join()) === '10,9,8', await p.$$eval('.chip', (e) => e.map((x) => x.textContent).join()));
    await p.click('#stopAllBtn');

    // Internets atgriezies.
    await p.click('.details-toggle'); await p.click('.mode-toggle'); await p.keyboard.press('Escape');
    await phase(p, 'Nav mērķu atpazīšanas'); p.net.opencv = 'ok'; await p.click('#cvRetryBtn');
    await phase(p, '^Gatavs'); ok('„Mēģināt vēlreiz” ielādē atpazīšanu', !(await p.isVisible('#cvRetryBtn')));
    const g = await p.context().newPage(); await g.goto(`http://127.0.0.1:${port}/targets/generator.html`);
    ok('mērķu lapas var sagatavot bez interneta', (await g.$$('.sheet')).length === 4);
    noErrors(p);
  },

  async navigacija(b) {
    const p = await open(b); await go(p);
    ok('fokuss pāriet uz treniņa ekrānu', await focus(p) === 'appTitle', await focus(p));
    await phase(p, '^Gatavs'); await p.goBack();
    ok('pārlūka „Atpakaļ” ved uz izvēlni', await visible(p) === 'izvēlne' && /127/.test(p.url()));
    ok('fokuss atgriežas uz sākuma ekrānu', await focus(p) === 'pageTitle', await focus(p));
    await go(p); await live(p); await shot(p); await p.goBack();
    await p.waitForSelector('#confirmDlg[open]'); ok('„Atpakaļ” sērijas laikā pārjautā', await visible(p) === 'treniņš');
    await p.click('#confirmCancel'); ok('„Atcelt” saglabā rezultātu', await text(p, '.s-total') === '10' && /^Šauj! 1/.test(await text(p, '.phase')), await text(p, '.phase'));
    await p.goBack(); await p.click('#confirmOk'); await p.waitForTimeout(200);
    ok('apstiprinot atgriežas izvēlnē', await visible(p) === 'izvēlne' && /127/.test(p.url()));
    ok('kameras izslēgtas', await p.evaluate(() => window.__sim.streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended'))));

    await go(p); await live(p);
    const ask = new Promise((r) => p.once('dialog', async (d) => { const type = d.type(); await d.dismiss(); r(type); }));
    p.reload({ timeout: 1500 }).catch(() => {});
    ok('pārlādēšana sērijas laikā pārjautā', await Promise.race([ask, p.waitForTimeout(3000).then(() => 'nekas')]) === 'beforeunload');
    ok('sērija turpinās', /^Šauj/.test(await text(p, '.phase')));

    // Izvēlne, kamēr vēl tiek meklētas vairākas kameras.
    const q = await open(b, { sheets: 2, after: () => { const g = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = async (k) => { await new Promise((r) => setTimeout(r, 900)); return g(k); }; } });
    await count(q, 2); await q.evaluate(() => document.querySelector('#cameraChooser [data-n="2"]').click()); await L.start(q);
    ok('gaidot atļauju, redzams treniņa ekrāns ar statusu', await visible(q) === 'treniņš' && await text(q, '#appStatus') === 'Ieslēdz kameras…');
    await q.click('#backBtn'); await q.waitForTimeout(2300);
    ok('atceltā palaišana neatsākas', await visible(q) === 'izvēlne' && !(await q.$$('.shooter')).length && await q.evaluate(() => window.__sim.streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended'))));
    noErrors(p); noErrors(q);
  },

  async kludas(b) {
    const p = await open(b); await go(p); await live(p); await shot(p);
    await hide(p, true); ok('paslēpta cilne aptur sēriju', /^Pauze 1/.test(await text(p, '.phase')) && /nebija redzams/.test(await text(p, '#toasts')), await text(p, '.phase'));
    await hide(p, false); await p.click('#pauseAllBtn'); ok('sērija turpinās ar rezultātu', /^Šauj! 1/.test(await text(p, '.phase')));
    await p.click('#stopAllBtn'); await p.click('#startAllBtn'); await p.waitForTimeout(300); await hide(p, true); await hide(p, false); await p.waitForTimeout(3600);
    ok('paslēpta cilne atceļ atskaiti', await text(p, '.phase') === 'Gatavs', await text(p, '.phase'));
    await p.evaluate(() => { setTimeout(() => { throw new Error('pārbaude'); }); }); await p.waitForTimeout(100);
    ok('neparedzēta kļūda redzama ekrānā', /Negaidīta kļūda: pārbaude/.test(await text(p, '#toasts')), await text(p, '#toasts'));
    if (await p.evaluate(() => document.fullscreenEnabled)) {
      await p.click('.fullscreen-toggle'); await p.waitForFunction(() => document.fullscreenElement);
      await p.evaluate(() => import('/src/ui.js').then((m) => m.toast('toast.reset', 'ok'))); await p.waitForTimeout(250);
ok('paziņojums ir virs pilnekrāna loga', await p.evaluate(() => document.querySelector('#toasts').matches(':popover-open') && document.querySelector('.toast').getBoundingClientRect().height > 30));
    }

    const s = await open(b, { after: () => { Storage.prototype.setItem = () => { throw new DOMException('pilna', 'QuotaExceededError'); }; } });
    ok('nesaglabāti iestatījumi tiek paziņoti', /neļauj saglabāt/.test(await text(s, '#toasts')), await text(s, '#toasts'));
    await go(s); await phase(s, '^Gatavs'); ok('bez krātuves treniņš strādā', true); noErrors(s);

    const h = await open(b, { after: () => { Object.defineProperty(Navigator.prototype, 'mediaDevices', { value: undefined }); } });
    await L.pane(h, 'cameras'); await h.click('#enumBtn');
    ok('nedrošā adresē iemesls redzams izvēlnē', /localhost/.test(await text(h, '#setupStatus')), await text(h, '#setupStatus'));
    await go(h); await phase(h, 'Nav kameras'); ok('nedrošā adresē iemesls redzams treniņā', /localhost/.test(await text(h, '#appStatus')), await text(h, '#appStatus')); noErrors(h);
  },

  // Automātiskā daļa atrod tikai daļu problēmu; tastatūras ceļš pārbaudīts atsevišķi.
  async pieejamiba(b) {
    const check = async (p, name) => { const v = await violations(p); ok(`axe: ${name}`, !v.length, v); };
    await Promise.all([{ width: 1366, height: 768 }, { width: 390, height: 844 }].map(async (vp) => {
      const p = await open(b, { vp }); const w = vp.width;
      for (const c of ['shooters', 'shots', 'mode', 'cameras']) { await L.pane(p, c); if (c === 'cameras') { await p.click('#enumBtn'); await p.waitForSelector('#deviceSelects select'); } await check(p, `${w} sākums/${c}`); }
      await go(p); await phase(p, '^Gatavs'); await p.click('.details-toggle'); await check(p, `${w} mērķis un kamera`); await p.keyboard.press('Escape');
      ok(`${w} Esc aizver un atgriež fokusu`, await p.evaluate(() => document.querySelector('.details').classList.contains('hidden') && document.activeElement.classList.contains('details-toggle')));
      await p.click('#settingsToggle');
      for (const t of ['series', 'camera', 'sound', 'advanced']) { await p.click(`#tab-${t}`); await check(p, `${w} iestatījumi/${t}`); }
      await p.click('#settingsClose'); await live(p); await shot(p); await check(p, `${w} sērija`);
      await p.click('#backBtn'); await p.waitForSelector('#confirmDlg[open]'); await check(p, `${w} dialogs`); await p.click('#confirmCancel');
      await p.click('#stopAllBtn'); await check(p, `${w} rezultāti`); noErrors(p);
    }));
    // Viss treniņš tikai ar tastatūru (automātiskā noteikšana): sākumlapa, četri soļi, drošība, treniņš.
    const k = await open(b);
    const tab = async (sel) => { for (let i = 0; i < 60; i++) { if (await k.evaluate((s) => document.activeElement.matches(s), sel)) return true; await k.keyboard.press('Tab'); } return false; };
    await count(k, 1); await k.evaluate(() => document.activeElement.blur());
    ok('tastatūra: „Sākt nodarbību” sasniedzams', await tab('#homeInstr .hex--go')); await k.keyboard.press('Enter');
    let steps = true;
    for (let i = 0; i < 3; i++) {
      if (i === 1) { steps = await tab('#nameInputs input') && steps; await k.keyboard.type('Anna Ozola'); }
      steps = await tab('#nextBtn') && steps; await k.keyboard.press('Enter');
    }
    ok('tastatūra: vedņa soļi', steps);
    await k.waitForSelector('#safetyDlg[open] #safetyOk:not([disabled])'); ok('tastatūra: drošību var apstiprināt', await tab('#safetyOk')); await k.keyboard.press('Enter');
    for (let i = 0; i < 4; i++) { await tab('#safetyChecks input:not(:checked)'); await k.keyboard.press('Space'); }
    ok('tastatūra: „Uz treniņu” sasniedzams', await tab('#launchBtn')); await k.keyboard.press('Enter'); await phase(k, '^Gatavs');
    await k.keyboard.press('Space'); await phase(k, '^Šauj'); ok('tastatūra: Atstarpe sāk sēriju', true);
    ok('tastatūra: „Pārtraukt” sasniedzams', await tab('#stopAllBtn')); await k.keyboard.press('Enter');
    ok('tastatūra: rezultāts redzams', /^Pabeigts/.test(await text(k, '.phase')), await text(k, '.phase'));
    const ring = await k.evaluate(() => { document.querySelector('#backBtn').focus(); const s = getComputedStyle(document.activeElement); return `${s.outlineStyle} ${s.getPropertyValue('--w').trim()}`; }); ok('fokuss ir redzams: mala pa pogas formu', ring === 'none 3px', ring);
    const g = await k.context().newPage(); await g.goto(`http://127.0.0.1:${port}/targets/generator.html`); await g.waitForSelector('.sheet'); await check(g, 'mērķu druka');
    // Windows augstais kontrasts: pogām paliek mala.
    const f = await open(b, { ctx: { forcedColors: 'active' } }); ok('augstā kontrastā pogām ir mala', await f.$eval('#launchBtn', (e) => getComputedStyle(e).borderTopStyle) === 'solid');
  },

  async mobilais(b) {
    // Skārienekrāns ar grupas treniņu: planšete, jo telefonā instruktora vides nav (0.21.5).
    const phone = { hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
    const p = await open(b, { vp: { width: 820, height: 1180 }, sheets: 2, ctx: phone });
    await L.pane(p, 'shooters'); await p.waitForTimeout(500);
    ok('ievades lauks iPhone nepietuvina lapu', await p.$eval('#nameInputs input', (e) => parseFloat(getComputedStyle(e).fontSize)) >= 16);
    ok('pogas ir vismaz 44 px', await p.$$eval('button', (e) => e.filter((x) => x.checkVisibility()).every((x) => x.getBoundingClientRect().height >= 43.5)));
    await p.evaluate(() => { const w = []; window.__wake = w; Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { w.push('ieslēgts'); return { release: async () => { w.push('izslēgts'); } }; } } }); });
    await L.start(p); await phase(p, '^Gatavs');
    ok('lieto aizmugurējo kameru', await p.evaluate(() => window.__sim.opened.some((o) => /environment/.test(o))), await p.evaluate(() => window.__sim.opened));
    ok('ekrāns treniņā nenodziest', await p.evaluate(() => window.__wake.join()) === 'ieslēgts');
    await p.tap('#startAllBtn'); await phase(p, '^Šauj'); await p.waitForTimeout(400); await shot(p, 1);
    ok('skārienvadība: sērija un šāviens', await p.$$eval('.s-shots', (e) => e[1].textContent) === '1 / 5');
    ok('kopējās pogas vienmēr redzamas', await p.$eval('.global-controls', (e) => e.getBoundingClientRect().bottom <= innerHeight + 1));
    await p.setViewportSize({ width: 1180, height: 820 }); await p.waitForTimeout(300);
    ok('pagriežot ierīci, sērija turpinās', /^Šauj! 1/.test(await p.$$eval('.phase', (e) => e[1].textContent)) && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.tap('#backBtn'); await p.tap('#confirmOk'); await p.waitForTimeout(200);
    ok('izvēlnē ekrāns drīkst nodzist', await p.evaluate(() => window.__wake.at(-1)) === 'izslēgts'); noErrors(p);
    const d = await open(b); await go(d); await phase(d, '^Gatavs'); ok('datorā kameras izvēle nav mainīta', !(await d.evaluate(() => window.__sim.opened.some((o) => /environment/.test(o)))));
  },

  // Atkārtoti treniņi: nekas neuzkrājas un nekas nepaliek ieslēgts.
  async ilgums(b) {
    const p = await open(b, { sheets: 4 }); let nodes = 0;
    for (let i = 0; i < 12; i++) {
      await go(p, 4); await phase(p, '^Gatavs'); await p.click('#settingsToggle'); await p.click('#settingsClose');
      await p.click('#startAllBtn'); await p.waitForTimeout(150); await p.click('#stopAllBtn'); await p.click('#restartAllBtn');
      await p.click('#backBtn'); await p.waitForTimeout(60);
      if (i === 1) nodes = await p.evaluate(() => document.querySelectorAll('*').length);
    }
    ok('12 treniņi: lapas elementi neuzkrājas', await p.evaluate(() => document.querySelectorAll('*').length) <= nodes, `${nodes}`);
    ok('12 treniņi: visas kameras izslēgtas', await p.evaluate(() => window.__sim.streams.length >= 12 && window.__sim.streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended'))));
    noErrors(p);
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log(`KĻŪDA ${grp} | izpilde | ${e.message.slice(0, 500)}`); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
