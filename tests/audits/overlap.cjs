// Vai punktu panelis tiešām redzams (nav aizklāts ar kameras attēlu), un auto kalibrācijas gaita.
const L = require('./lib.cjs');
(async () => {
  const b = await L.launch();
  await Promise.all([...[['V5', 8108], ['D1', 8109], ['D2', 8110], ['D3', 8111]].map(async ([n, port]) => {
    for (const [w, h, k] of [[1366, 768, 4], [1366, 768, 2], [1920, 1080, 4], [820, 1180, 4]]) {
      const p = await (await L.ctx(b, { width: w, height: h })).newPage();
      await p.goto(`http://127.0.0.1:${port}/`); await p.waitForTimeout(500);
      await p.evaluate((k) => { document.querySelector(`#shooterChooser [data-n="${k}"]`).click(); document.querySelector('#launchBtn').click(); }, k); await p.waitForTimeout(800);
      console.log(n, `${w}x${h}, ${k} šāvēji: punkti redzami =`, await p.evaluate(() => [...document.querySelectorAll('.scoreboard')].map((e) => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 8, r.y + r.height / 2); return !!(t && e.contains(t)); }).join(',')));
      await p.close();
    }
  }), (async () => {
    const p = await (await L.ctx(b)).newPage(); await p.goto('http://127.0.0.1:8111/');
    await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await p.evaluate(([s]) => { window.__sim.load([s], [{ x: 420, y: 20, w: 400 }]); document.querySelector('#shooterChooser [data-n="1"]').click(); document.querySelector('#launchBtn').click(); }, [L.sheets[0]]);
    await p.waitForTimeout(3000); await p.click('#settingsToggle'); await p.evaluate(() => document.querySelector('#autoCalibBtn').click()); await p.waitForTimeout(5000);
    console.log('D3 auto kalibrācija:', await p.$eval('#autoCalibStatus', (e) => e.textContent), '| slieksnis', await p.$eval('#thrV', (e) => e.textContent));
  })()]);
  await b.close();
})();
