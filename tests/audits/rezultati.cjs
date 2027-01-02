// Rezultāti pa mērķiem (F05–F08): saglabāšana, labošana, pārlāde, vecie dati, telefona ziņa, vēsture un CSV.
// Sintētiski dati; tas nav fiziska lāzera tests. Lietojums: node rezultati.cjs <ports>
const fs = require('fs');
const path = require('path');
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} rezultati | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const app = path.join(__dirname, '../../app/src');
const load = (file) => import('data:text/javascript;base64,' + fs.readFileSync(path.join(app, file)).toString('base64'));
(async () => {
  const { cleanMessage } = await load('connect/message.js');
  const msg = (extra) => cleanMessage({ v: 1, type: 'board', eventId: 'a:000001', sessionId: 'a', deviceId: 'a', t: 1, targetId: 'm1', state: 'stopped', n: 1, ex: '', name: '', scored: true, count: 2, total: 17, best: 9, of: 5, call: '', elapsed: 0, shots: [[0.5, 0.7, 9, 1], [0.5, 0.7, 8, 1]], traces: [], lines: false, ...extra });
  ok('telefona ziņa patur mērķa numurus', msg({ targets: [1, 2] })?.targets.join() === '1,2');
  ok('ziņa bez mērķiem (vecāks dators) derīga', !!msg({}));
  ok('nederīgu mērķa numuru nepieņem', msg({ targets: [13, 1] }) === null && msg({ targets: 'x' }) === null);

  const port = process.argv[2];
  const L = require('./lib.cjs');
  const b = await L.launch();
  try {
    fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
    const shot = (score, target) => ({ u: 0.5, v: 0.6, score, time: 1, ...(target ? { target } : {}) });
    const old = { eventId: 'old', deviceId: 'd', time: Date.now() - 86400000, exercise: 'zeroing', participant: 0, group: false, total: 15, shots: [shot(8), shot(7)] };
    for (const [lang, width, height] of [['lv', 1366, 768], ['en', 390, 844]]) {
      const c = await L.ctx(b, { width, height });
      await c.addInitScript(([l, rec]) => {
        localStorage.setItem('dryray_lang', l);
        if (!localStorage.getItem('dryray_results_v1')) localStorage.setItem('dryray_results_v1', JSON.stringify({ deviceId: 'd', list: [rec], deleted: [] }));
      }, [lang, old]);
      const p = await c.newPage();
      p.setDefaultTimeout(20000);
      const errors = [];
      p.on('pageerror', (e) => errors.push(String(e)));
      await p.goto(`http://127.0.0.1:${port}/#/progress`);
      await p.locator('.hist-item >> visible=true').first().waitFor();
      ok(`${lang}: veciem datiem dalījumu neizdomā`, await p.locator('.target-split').count() === 0 && await p.locator('[data-filter=target]').count() === 0);
      await p.locator('.hist-item >> visible=true').first().click();
      ok(`${lang}: veca sērija pasaka, ka dalījuma nav`, await p.locator('.hist-no-split').count() === 1);
      await p.click('.hist-close');
      // Saglabā ar divu mērķu šāvieniem, labo (noņem vienu) un pārlādē.
      const made = await p.evaluate(async () => {
        const R = await import('/src/results.js');
        const s = (score, target) => ({ u: 0.5, v: 0.6, score, time: 1, target });
        const rec = R.addResult({ exercise: 'zeroing', participant: 0, shots: [s(9, 1), s(5, 2), s(10, 2)] });
        const fixed = R.replaceResult(rec.eventId, [s(9, 1), s(10, 2)]);
        return R.listResults().find((r) => r.eventId === fixed);
      });
      ok(`${lang}: labojot mērķi saglabājas`, made.shots.map((s) => s.target).join() === '1,2' && made.total === 19 && made.byTarget === true, made);
      await p.reload();
      await p.locator('.hist-item >> visible=true').first().waitFor();
      const table = (scope) => p.locator(`${scope} tr`).evaluateAll((rows) => rows.slice(1).map((r) => [...r.cells].slice(1, 3).map((x) => x.textContent).join('/')));
      // Kopā: mērķis 1, mērķis 2, nav norādīts (vecā sērija), kopsumma.
      const all = await table('.history > .target-split');
      ok(`${lang}: kopsummas pa mērķiem sakrīt ar pirmdatiem`, all.join() === '1/9,1/10,2/15,4/34', all);
      await p.selectOption('[data-filter=target]', '2');
      const two = await table('.history > .target-split');
      ok(`${lang}: mērķa filtrs skaita tikai tā šāvienus`, two.join() === '1/10,1/10', two);
      await p.locator('.hist-item >> visible=true').last().click();
      ok(`${lang}: sērijā redzams katra šāviena mērķis`, await p.locator('.hist-view .result-table tbody tr').first().locator('td').count() >= 4);
      await p.click('.hist-close');
      const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#histExport')]);
      const rows = fs.readFileSync(await dl.path(), 'utf8').trim().split('\r\n').map((r) => r.split(';'));
      ok(`${lang}: CSV ar mērķa kolonnu beigās`, rows[0].length === 12 && rows.slice(1).map((r) => r[11]).filter(Boolean).join() === '1,2', rows);
      const wide = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(`${lang} ${width}: lapa nav platāka par ekrānu`, wide <= 0, wide);
      await p.screenshot({ path: path.join(__dirname, 'shots', `rezultati-${lang}.png`), fullPage: true });
      ok(`${lang}: bez kļūdām`, !errors.length, errors);
      await c.close();
    }
  } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
