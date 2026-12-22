// Vai statisks gaišs laukums (papīra baltā mala) bloķē šāvēju? Testē abus mērķus un gaišumus.
const L = require('./lib.cjs');
const [name, port] = process.argv.slice(2);
(async () => {
  const b = await L.launch();
  const p = await (await L.ctx(b)).newPage();
  await p.goto(`http://127.0.0.1:${port}/`);
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate(async () => {
    const { Shooter } = await import('/src/shooter.js');
    window.__sh = new Set();
    const u = Shooter.prototype.update;
    Shooter.prototype.update = function () { window.__sh.add(this); return u.call(this); };
  });
  await p.evaluate(() => document.querySelector('#launchBtn').click());
  for (const [dim, order] of [[1, [0, 1]], [1, [1, 0]], [0.8, [0, 1]], [0.6, [0, 1]]]) {
    await p.evaluate(([u, d]) => { window.__sim.dim = d; return window.__sim.load(u, [{ x: 130, y: 20, w: 400 }, { x: 680, y: 20, w: 400 }]); },
      [order.map((i) => L.sheets[i]), dim]);
    await p.click('#restartAllBtn'); await p.waitForTimeout(1500);
    await p.click('#startAllBtn'); await p.waitForTimeout(3700);
    const s0 = await p.evaluate(() => [...window.__sh].map((s) => {
      const l = s._lastLaser || {};
      return `T${s.targetIndex + 1} present=${s.present} det=${!!l.detected} peak=${Math.round(l.peak)} fons=${Math.round(l.background)} pos=${(l.x || 0).toFixed(2)},${(l.y || 0).toFixed(2)} hud="${s.lhState.textContent}"`;
    }));
    for (const k of [0, 1]) await p.evaluate((k) => window.__sim.shot(k, 105, 148.5), k);
    const s1 = await p.evaluate(() => [...window.__sh].map((s) => s.shots.map((q) => q.score).join(',') || 'NAV'));
    console.log(name, `gaišums=${dim} kārtība=${order}`, '\n   ', s0.join('\n    '), '\n    ieskaitīts:', s1.join(' | '));
  }
  await b.close();
})();
