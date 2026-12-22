// Punktu paneļa redzamība un burtu garumzīmju apgriešana V5 pret D1-D3.
const L = require('./lib.cjs');
(async () => {
  const b = await L.launch();
  await Promise.all([['V5', 8108], ['D1', 8109], ['D2', 8110], ['D3', 8111]].map(async ([n, port]) => {
    for (const [w, h] of [[1366, 768], [1920, 1080], [820, 1180]]) {
      const p = await (await L.ctx(b, { width: w, height: h })).newPage();
      await p.goto(`http://127.0.0.1:${port}/`); await p.waitForTimeout(600);
      await p.evaluate(() => { document.querySelector('#shooterChooser [data-n="4"]').click(); document.querySelector('#launchBtn').click(); }); await p.waitForTimeout(900);
      console.log(n, `${w}x${h}`, await p.evaluate(() => { const v = (s) => { const e = document.querySelector(s); if (!e) return 'nav'; const r = e.getBoundingClientRect(); return getComputedStyle(e).display === 'none' ? 'PASLĒPTS' : Math.round(r.height) + 'px' + (r.bottom > innerHeight ? ' zem ekrāna malas' : ''); }; const l = document.querySelector('.stat span'), c = getComputedStyle(l); return JSON.stringify({ punkti: v('.scoreboard'), sērija: v('.shot-strip'), virsraksts: `${c.fontSize}/${c.lineHeight} overflow=${c.overflow}`, skaitītājs: document.querySelector('.s-shots').textContent }); }));
      if (n === 'D3' && w === 1920) await p.screenshot({ path: 'shots/crop.png', clip: { x: 0, y: 880, width: 480, height: 130 } });
      if (w === 1366) await p.screenshot({ path: `shots/${n}_4sh_1366.png` });
      await p.close();
    }
  }));
  await b.close();
})();
