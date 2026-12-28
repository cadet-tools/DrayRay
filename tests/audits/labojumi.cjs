// B06 (neieskaitīt kļūdainu šāvienu), B09 (atskaņošana telefonā kā vadītājam) un datu slānis. Lietojums: node labojumi.cjs <ports>
const fs = require('fs');
const path = require('path');
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} labojumi | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const app = path.join(__dirname, '../../app/src');
(async () => {
  const { cleanMessage } = await import('data:text/javascript;base64,' + fs.readFileSync(path.join(app, 'connect/message.js')).toString('base64'));
  const board = (traces) => cleanMessage({ v: 1, type: 'board', eventId: 'a:000001', sessionId: 'a', deviceId: 'a', t: 1, targetId: 'm1', state: 'stopped', n: 1, ex: '', name: '', scored: true, count: 1, total: 9, best: 9, of: 5, call: '', elapsed: 0, shots: [[0.5, 0.7, 9, 1]], traces, lines: false });
  const sent = board([[[0.5, 0.7, 0], [0.52, 0.71, 0.4]]]);
  ok('tāfeles ziņa patur kustības punkta laiku', sent?.traces[0][1][2] === 0.4 && sent.lines === false, sent);
  ok('nederīgu laiku nepieņem', board([[[0.5, 0.7, -1]]]) === null);

  // Pozīciju rinda: „Turpināt” dod vēl sērijas tikai šim dalībniekam un vēl piegājienus rindas galā.
  const mem = new Map();
  globalThis.localStorage = { getItem: (key) => mem.get(key) ?? null, setItem: (key, v) => mem.set(key, String(v)), removeItem: (key) => mem.delete(key) };
  const Q = await import('data:text/javascript;base64,' + fs.readFileSync(path.join(app, 'flow/queue.js')).toString('base64'));
  const no = () => false;
  Q.startQueue(['a'], 1, { series: 1, passes: 1, stay: false }, no);
  Q.allowPosition('a', no); Q.seriesDone('a', no);
  Q.extendPosition('a', { series: 2, passes: 1 }, no);
  let at = Q.placeOf('a');
  ok('„Turpināt” atgriež pozīcijā ar vēl 2 sērijām', at.stage === 'ready' && at.of === 3 && at.passes === 2, at);
  Q.seriesDone('a', no); Q.seriesDone('a', no);
  ok('pēc papildu sērijām atstāj pozīciju', Q.placeOf('a').stage === 'leave', Q.placeOf('a'));
  Q.leavePosition('a', no);
  at = Q.placeOf('a');
  ok('papildu piegājienam nostājas pozīcijā no jauna ar parasto sēriju skaitu', at.kind === 'lane' && at.of === 1 && at.pass === 2, at);
  Q.allowPosition('a', no); Q.seriesDone('a', no); Q.leavePosition('a', no);
  ok('pēc papildu piegājiena dalība pabeigta', Q.placeOf('a').kind === 'complete', Q.placeOf('a'));
  const port = process.argv[2];
  const L = require('./lib.cjs');
  const b = await L.launch();
  try {
    fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
    for (const [lang, width, height] of [['lv', 1366, 768], ['en', 1024, 700]]) {
      const c = await L.ctx(b, { width, height });
      await c.addInitScript((l) => localStorage.setItem('dryray_lang', l), lang);
      const p = await c.newPage();
      p.setDefaultTimeout(20000);
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(`http://127.0.0.1:${port}/#/iestatijumi`);
      await L.enter(p);
      await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
      await p.evaluate((u) => window.__sim.load(u, [{ x: 420, y: 60, w: 400 }]), [L.sheets[0]]);
      await p.evaluate(() => document.querySelector('#shooterChooser [data-n="1"]').click());
      await L.start(p);
      await p.waitForSelector('.shooter[data-state="ready"]', { timeout: 40000 });
      const count = () => p.$eval('.shooter .s-shots', (e) => Number(e.textContent.split('/')[0]));
      const total = () => p.$eval('.shooter .s-total', (e) => Number(e.textContent));
      const stored = () => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1') || '{"list":[]}').list.map((r) => r.total));
      const fire = async (n, dx = 0) => { await p.evaluate((d) => window.__sim.shot(0, 105 + d, 148.5), dx); await p.waitForFunction((k) => Number(document.querySelector('.shooter .s-shots').textContent.split('/')[0]) === k, n); await p.waitForTimeout(700); };
      const editor = async (act) => {
        await p.click('.shooter .shot-edit');
        await p.waitForSelector('.shot-dlg[open]');
        const r = await act(p.locator('.shot-dlg'));
        await p.locator('.shot-dlg .dialog-actions button').click();
        return r;
      };
      const drop = (i) => editor((d) => (i === undefined ? d.locator('.shot-drop').last() : d.locator('.shot-drop').nth(i)).click());
      const back = () => editor((d) => d.locator('.shot-back').last().click());
      const noBack = () => editor((d) => d.locator('.shot-back').evaluateAll((l) => l.every((b) => b.disabled)));
      await p.click('#startAllBtn');
      await p.waitForFunction(() => document.querySelector('.shooter[data-state="live"]'));
      await p.waitForTimeout(600);
      await fire(1); await fire(2, 14);
      await drop();
      ok(`${lang}: sērijas laikā neieskaitīts šāviens: skaits un punkti samazinās`, await count() === 1 && await total() === 10, [await count(), await total()]);
      await p.screenshot({ path: path.join(__dirname, 'shots', `fix-live-${lang}.png`) });
      await back();
      ok(`${lang}: atjaunots šāviens atkal ieskaitīts`, await count() === 2 && await total() === 19 && await noBack(), [await count(), await total()]);
      await drop();
      await fire(2); await fire(3); await fire(4); await fire(5);
      await p.waitForSelector('.shooter[data-state="done"]');
      ok(`${lang}: neieskaitītā vietā var šaut vēlreiz, pilnā sērijā atjaunot nevar`, await total() === 50 && await noBack() && JSON.stringify(await stored()) === '[50]', [await total(), await stored()]);
      await drop(1);
      await p.click('.shooter .shot-edit');
      await p.screenshot({ path: path.join(__dirname, 'shots', `fix-dlg-${lang}.png`) });
      await p.setViewportSize({ width: 390, height: 640 });
      await p.screenshot({ path: path.join(__dirname, 'shots', `fix-dlg-tel-${lang}.png`) });
      const out = await p.$eval('.shot-dlg', (d) => [d.scrollHeight - d.clientHeight, d.querySelector('ul').scrollWidth - d.querySelector('ul').clientWidth, d.getBoundingClientRect().bottom - innerHeight]);
      ok(`${lang}: šāvienu logs ietilpst arī telefona platumā`, out.every((x) => x <= 1), out);
      await p.setViewportSize({ width, height });
      await p.locator('.shot-dlg .dialog-actions button').click();
      ok(`${lang}: beigtā sērijā neieskaitīts šāviens labo arī vēsturi`, await count() === 4 && await total() === 40 && JSON.stringify(await stored()) === '[40]', [await count(), await stored()]);
      await p.screenshot({ path: path.join(__dirname, 'shots', `fix-done-${lang}.png`) });
      await back();
      ok(`${lang}: atjaunošana beigtā sērijā atgriež punktus un vēsturi`, await total() === 50 && JSON.stringify(await stored()) === '[50]', [await total(), await stored()]);
      await p.click('.shooter .shot-analysis .analyse');
      await p.waitForSelector('.an-dlg[open]');
      const facts = await p.$eval('.an-dlg', (d) => d.textContent);
      ok(`${lang}: analīzē gredzeni un milimetri`, /\(\d+\s?mm\)/.test(facts) && /8[.,]4\s?mm/.test(facts), facts.slice(0, 300));
      await p.screenshot({ path: path.join(__dirname, 'shots', `fix-analysis-${lang}.png`) });
      await p.click('.an-close');
      ok(`${lang}: nav neparedzētu kļūdu`, !errs.length, errs);
      await c.close();
    }
    // Vadītājs atver treniņu bez neviena dalībnieka (bez nodarbības un nodarbības laikā), lai noliktu vietas un kalibrētu.
    const relay = require('./relaysim.cjs');
    for (const [lang, width, height, lesson] of [['lv', 1366, 768, false], ['lv', 1366, 768, true], ['en', 844, 390, true]]) {
      const tag = `${lang} ${width}×${height}${lesson ? ', nodarbība' : ''}`;
      const server = relay();
      const c = await L.ctx(b, { width, height });
      await c.addInitScript((l) => { localStorage.setItem('dryray_lang', l); localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'instructor', setup: {} })); }, lang);
      await c.route(/\/src\/connect\/config\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: "export const RELAY_URL = 'https://relay.test/exec';\nexport const ICE_SERVERS = [];" }));
      await c.route('https://relay.test/**', (r) => r.fulfill({ body: server.post(r.request().postData()), contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
      const p = await c.newPage();
      p.setDefaultTimeout(20000);
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(`http://127.0.0.1:${port}/#/nodarbiba`);
      await p.waitForSelector('#intro', { state: 'detached' });
      await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
      await p.evaluate((u) => window.__sim.load(u, [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }]), L.sheets.slice(0, 2));
      const step = async (name) => {
        await p.click(`#prepSteps [data-step=${name}]`);
        if (name === 'safety') await p.evaluate(() => document.querySelector('#safetyDlg[open]')?.close());
      };
      const tick = (n) => p.evaluate((k) => { const list = document.querySelector('#safetyChecks'); list.querySelectorAll('input').forEach((x, i) => { x.checked = i < k; }); list.dispatchEvent(new Event('change', { bubbles: true })); }, n);
      await step('list');
      if (lesson) {
        await p.locator('#regBox button.go').first().click();
        await p.waitForSelector('.reg-lesson', { state: 'attached' });
        await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
      }
      const why = async () => ({ off: await p.isDisabled('#launchBtn'), seen: await p.isVisible('#launchWhy'), text: await p.textContent('#launchWhy') });
      let at = await why();
      ok(`${tag}: neaktīvai „Uz treniņu” blakus ir iemesls`, at.off && at.seen && /0 (no|of) 4/.test(at.text), at);
      const placed = await p.evaluate(() => { const why = document.querySelector('#launchWhy'), w = why.getBoundingClientRect(), a = document.querySelector('#launchBtn').getBoundingClientRect(); return why.tagName === 'BUTTON' && w.height >= 40 && w.left >= 0 && a.right <= innerWidth + 1 && Math.abs(w.top - a.top) < 2; });
      ok(`${tag}: iemesls ir brīdinājuma poga vienā rindā ar „Uz treniņu”`, placed);
      await p.screenshot({ path: path.join(__dirname, 'shots', `why-${lang}-${width}${lesson ? '-lesson' : ''}.png`) });
      await p.click('#launchWhy');
      ok(`${tag}: brīdinājuma poga ved uz drošības posmu`, await p.isVisible('#safetyChecks'));
      await p.evaluate(() => document.querySelector('#safetyDlg[open]')?.close());
      await tick(3); await step('list');
      at = await why();
      ok(`${tag}: skaits seko atzīmēm`, at.off && /3 (no|of) 4/.test(at.text), at);
      await step('safety'); await tick(4); await step('list');
      at = await why();
      ok(`${tag}: pēc apstiprināšanas poga aktīva un iemesla nav`, !at.off && !at.seen, at);
      await p.click('#launchBtn');
      await p.waitForFunction(() => document.querySelectorAll('.shooter[data-state="ready"]').length === 2, null, { timeout: 40000 });
      ok(`${tag}: bez dalībniekiem atveras treniņš un atrod abus mērķus`, true);
      if (lesson) {
        await p.waitForSelector('.lane-note.free');
        const test = await p.$$eval('.shooter', (l) => l.map((s) => [...s.querySelectorAll('button')].filter((x) => /^(Tests|Test)$/.test(x.textContent.trim())).map((x) => x.disabled)));
        ok(`${tag}: brīvā pozīcijā sēriju sākt nevar, testa šāviens strādā`, await p.isDisabled('#startAllBtn') && test.length === 2 && test.every((x) => x.length === 1 && !x[0]), test);
        await p.screenshot({ path: path.join(__dirname, 'shots', `why-train-${lang}-${width}.png`) });
      }
      ok(`${tag}: nav neparedzētu kļūdu`, !errs.length, errs);
      await c.close();
    }
  } catch (e) {
    ok('pārbaude apstājās', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
