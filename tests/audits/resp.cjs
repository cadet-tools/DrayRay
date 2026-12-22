// Ekrāna izmēru pielāgošanās: D3 izvēlne, atvērta šūna, 4 šāvēju logi, iestatījumi, EN valoda.
const L = require('./lib.cjs');
(async () => {
  const b = await L.launch();
  await Promise.all([['pc', 1920, 1080], ['laptop', 1366, 768], ['tabL', 1024, 768], ['tabP', 820, 1180], ['tel', 390, 844]].map(async ([n, w, h]) => {
    const p = await (await L.ctx(b, { width: w, height: h })).newPage();
    await p.goto('http://127.0.0.1:8111/'); await p.waitForTimeout(1200);
    const chk = () => p.evaluate(() => {
      const off = [...document.querySelectorAll('button,select,input,.cell-label,.name,.sub,.phase')].filter((e) => e.offsetParent).filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }).map((e) => (e.className + ':' + e.textContent.trim().slice(0, 18)));
      const small = [...document.querySelectorAll('button,select')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 32).length;
      const tiny = [...document.querySelectorAll('body *')].filter((e) => e.offsetParent && e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12).length;
      const clip = [...document.querySelectorAll('.name,.sub,button,.phase,select')].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 2).map((e) => e.className.split(' ')[0] + ':' + e.textContent.trim().slice(0, 16));
      return JSON.stringify({ ritH: document.documentElement.scrollWidth - innerWidth, ritV: document.documentElement.scrollHeight - innerHeight, arpus: off.slice(0, 6), pogas_zem_32px: small, teksti_zem_12px: tiny, apgriezti: clip.slice(0, 8) });
    });
    await p.screenshot({ path: `shots/R_${n}_menu.png` }); console.log(n, 'izvēlne', await chk());
    await p.evaluate(() => document.querySelector('[data-cell="cameras"] .cell-face').click()); await p.waitForTimeout(300);
    await p.screenshot({ path: `shots/R_${n}_cell.png` });
    await p.evaluate(() => { document.querySelector('#shooterChooser [data-n="4"]').click(); document.querySelector('#launchBtn').click(); });
    await p.waitForTimeout(1200); await p.screenshot({ path: `shots/R_${n}_4sh.png` }); console.log(n, '4 šāvēji', await chk());
    if (n === 'pc') {
      await p.click('.fullscreen-toggle'); await p.waitForTimeout(400);
      console.log('pilnekrāns', await p.evaluate(() => document.fullscreenElement && document.fullscreenElement.className));
      await p.evaluate(() => document.exitFullscreen()); await p.waitForTimeout(200);
      await p.click('#backBtn'); await p.click('[data-lang-set="en"]'); await p.evaluate(() => document.querySelector('#launchBtn').click()); await p.waitForTimeout(1200);
      await p.screenshot({ path: 'shots/D3_en.png' });
      const t = await p.evaluate(() => document.querySelector('#app').innerText); console.log('EN režīmā palikušie latviešu teksti', JSON.stringify([...new Set(t.split('\n').filter((x) => /[āčēģīķļņšūž]/i.test(x)))].slice(0, 12)));
    }
  }));
  await b.close();
})();
