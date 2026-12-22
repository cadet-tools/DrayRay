// IR profils: noklusējuma ekspozīcija pret 100 %, un kamera ar manuālu ekspozīciju.
const L = require('./lib.cjs');
const [name, port] = process.argv.slice(2);
(async () => {
  const b = await L.launch();
  await Promise.all([['noklusējums, kamera bez manuālas ekspozīcijas', 0, 0], ['slīdnis 100 %, kamera bez manuālas ekspozīcijas', 100, 0], ['noklusējums, kamera AR manuālu ekspozīciju', 0, 1]].map(async ([t, exp, man]) => {
    const p = await (await L.ctx(b)).newPage();
    await p.goto(`http://127.0.0.1:${port}/`);
    await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await p.evaluate(async ([u, man]) => {
      if (man) {
        MediaStreamTrack.prototype.getCapabilities = () => ({ exposureMode: ['manual', 'continuous'], exposureTime: { min: 1, max: 1000, step: 1 } });
        MediaStreamTrack.prototype.applyConstraints = async () => {};
      }
      const { Shooter } = await import('/src/shooter.js');
      window.__sh = new Set(); const up = Shooter.prototype.update;
      Shooter.prototype.update = function () { window.__sh.add(this); return up.call(this); };
      await window.__sim.load(u, [{ x: 420, y: 20, w: 400 }]);
      document.querySelector('#shooterChooser [data-n="1"]').click();
      document.querySelector('#setupCamProfileSeg [data-p="ir"]').click();
      document.querySelector('#launchBtn').click();
    }, [[L.sheets[0]], man]);
    await p.waitForTimeout(3000);
    if (exp) await p.evaluate((v) => { const e = document.querySelector('#exposure'); e.value = v; e.dispatchEvent(new Event('input')); }, exp);
    await p.waitForTimeout(500); await p.click('#startAllBtn'); await p.waitForTimeout(3900);
    for (const d of [0, 1.5, 2.5]) await p.evaluate((d) => window.__sim.shot(0, 105 + d * 8.37, 148.5, 200), d);
    console.log(name, t, await p.evaluate(() => { const s = [...window.__sh][0]; return `gain=${s.camera.exposureGain} šāvieni=[${s.shots.map((q) => q.score)}]`; }));
  }));
  await b.close();
})();
