// Mērķu piešķiršana (F02, F19, F20, F23): viens mērķis nekad nepienākas diviem šāvējiem. IMITĒTA kamera;
// ar īstām kamerām un telefonu tas NAV pārbaudīts. Lietojums: node merki.cjs <ports>
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} merki | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const TWO = [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }];
const CODES = ['10 / 20', '50 / 60', '90 / 100', '130 / 140'];

(async () => {
  const b = await L.launch();
  fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
  try {
    // sheets: kuras lapas redz kamera; visas imitētās kameras redz vienu un to pašu.
    const open = async ({ sheets, shooters = 2, cameras = 1, vp = { width: 1366, height: 768 }, mode = 'auto', lang = 'lv' }) => {
      const c = await L.ctx(b, vp);
      await c.addInitScript((l) => localStorage.setItem('dryray_lang', l), lang);
      const p = await c.newPage();
      p.setDefaultTimeout(20000);
      p.errs = [];
      p.on('pageerror', (e) => p.errs.push(e.message));
      await p.goto(`http://127.0.0.1:${port}/#/iestatijumi`);
      await L.enter(p);
      await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
      await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [sheets.map((i) => L.sheets[i]), TWO.slice(0, sheets.length)]);
      await L.pane(p, 'mode'); await p.click(`#setupModeSeg [data-m="${mode}"]`);
      await p.evaluate(([n, m]) => {
        document.querySelector(`#shooterChooser [data-n="${n}"]`).click();
        document.querySelector(`#cameraChooser [data-n="${m}"]`).click();
      }, [shooters, cameras]);
      await L.start(p);
      await p.waitForSelector('.shooter >> nth=1');
      return p;
    };
    const codes = (p) => p.$$eval('.shooter .codes', (e) => e.map((x) => x.textContent.slice(0, x.textContent.indexOf(' / ', x.textContent.indexOf(' / ') + 1))));
    const phases = (p) => p.$$eval('.phase', (e) => e.map((x) => x.textContent));
    const chosen = (p) => p.$$eval('.target-select', (e) => e.map((x) => x.value));
    const shot = (p, name) => p.screenshot({ path: path.join(__dirname, 'shots', `target-${name}.png`) });

    // Viena kamera, lapas 3 un 4: logi paši paņem redzamos mērķus, katrs savu.
    let p = await open({ sheets: [2, 3] });
    await p.waitForTimeout(5000);
    ok('logi paši paņem kamerā redzamos mērķus, katrs savu', (await codes(p)).sort().join('|') === [CODES[2], CODES[3]].sort().join('|') && (await phases(p)).every((x) => /^Gatavs/.test(x)), [await codes(p), await phases(p)]);
    await shot(p, 'claim');
    ok('nav neparedzētu kļūdu', !p.errs.length, p.errs);
    await p.context().close();

    // Divas kameras redz vienu lapu: mērķi nedrīkst dabūt abi.
    for (const sheet of [0, 1]) {
      p = await open({ sheets: [sheet], cameras: 2 });
      await p.waitForTimeout(5000);
      const c = await codes(p), ph = await phases(p);
      ok(`divas kameras, viena lapa ${sheet + 1}: mērķis ir tikai vienam`, new Set(c).size === 2 && ph.filter((x) => /^Gatavs/.test(x)).length === 1 && c[ph.findIndex((x) => /^Gatavs/.test(x))] === CODES[sheet], [c, ph]);
      await p.click('#startAllBtn');
      await p.waitForFunction(() => [...document.querySelectorAll('.phase')].some((x) => /Šauj/.test(x.textContent)));
      await p.waitForTimeout(600);
      await p.evaluate(() => window.__sim.shot(0, 105, 148.5));
      await p.waitForTimeout(600);
      const counts = await p.$$eval('.s-shots', (e) => e.map((x) => Number(x.textContent.split('/')[0])));
      ok(`divas kameras, viena lapa ${sheet + 1}: šāviens ieskaitīts vienam`, counts[0] + counts[1] === 1, counts);
      await shot(p, `two-cameras-${sheet + 1}`);
      await p.context().close();
    }

    // Manuāla izvēle: aizņemts mērķis citam nav pieejams; vienu laukumu nevar iezīmēt divreiz.
    for (const [lang, vp] of [['lv', { width: 1366, height: 768 }], ['en', { width: 390, height: 844 }]]) {
      p = await open({ sheets: [0, 1], mode: 'manual', lang, vp: { width: 1366, height: 768 } });
      await p.setViewportSize(vp);
      const taken = await p.$$eval('.target-select', (e) => e.map((s) => [...s.options].filter((o) => o.disabled).map((o) => o.value)));
      ok(`${lang}: aizņemts mērķis sarakstā nav pieejams`, JSON.stringify(taken) === '[["1"],["0"]]', taken);
      const mark = async (i) => {
        const canvas = p.locator('.shooter canvas.view, .shooter canvas').nth(i);
        await canvas.scrollIntoViewIfNeeded();
        const r = await canvas.boundingBox();
        for (const [x, y] of [[0.15, 0.2], [0.4, 0.2], [0.4, 0.8], [0.15, 0.8]]) await p.mouse.click(r.x + r.width * x, r.y + r.height * y);
      };
      await mark(0); await mark(1);
      const ph = await phases(p);
      const warned = await p.evaluate(() => !!document.querySelector('#toasts .toast[data-key="toast.targetTaken"]'));
      ok(`${lang}: vienu laukumu divi šāvēji iezīmēt nevar`, warned && ph.filter((x) => /^(Gatavs|Ready)/.test(x)).length === 1, [ph, warned]);
      await shot(p, `manual-${lang}`);
      ok(`${lang}: nav neparedzētu kļūdu`, !p.errs.length, p.errs);
      await p.context().close();
    }
  } catch (e) {
    ok('pārbaude apstājās', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
