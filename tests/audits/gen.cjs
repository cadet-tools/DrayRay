const L = require('./lib.cjs');
(async () => {
  const b = await L.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1400 } });
  await p.goto('http://127.0.0.1:8111/targets/generator.html');
  const s = await p.$$('.sheet');
  for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `sheet${i + 1}.png` });
  const q = await (await L.ctx(b)).newPage();
  await q.goto('http://127.0.0.1:8111/');
  await q.waitForTimeout(4000);
  console.log(s.length, await q.evaluate(() => {
    const c = window.cv;
    return JSON.stringify({
      type: typeof c, then: !!(c && c.then), mat: !!(c && c.Mat),
      dict: !!(c && c.getPredefinedDictionary), det: !!(c && c.aruco_ArucoDetector), d250: c && c.DICT_4X4_250
    });
  }));
  await b.close();
})();
