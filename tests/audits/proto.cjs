// Vecie prototipi P0-P4: starts, imitēts šāviens vai klikšķis, ekrānuzņēmumi.
const L = require('./lib.cjs');
const rec = (n, k, v) => console.log(n, '|', k, '|', typeof v === 'string' ? v : JSON.stringify(v));
(async () => {
  const b = await L.launch();
  const mk = async (url) => { const c = await L.ctx(b); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); await p.goto(url); return p; };
  const txt = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 900));
  await Promise.all([
    (async () => {
      const p = await mk('http://127.0.0.1:8100/'); await p.waitForTimeout(3500);
      await p.click('#btn-start'); await p.waitForTimeout(2500);
      const box = await (await p.$('#game')).boundingBox();
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) await p.mouse.click(box.x + box.width * (i + 0.5) / 5, box.y + box.height * (j + 0.5) / 4);
      rec('P0', 'spēle ar peli', await p.$eval('.hud', (e) => e.innerText.replace(/\s+/g, ' ')));
      await p.screenshot({ path: 'shots/P0_game.png' });
      await p.evaluate(() => document.querySelector('#btn-pause').click()); await p.waitForTimeout(200);
      const t1 = await p.$eval('#hud-time', (e) => e.textContent); await p.waitForTimeout(1500);
      rec('P0', 'pauze aptur laiku', t1 + ' -> ' + await p.$eval('#hud-time', (e) => e.textContent));
      await p.click('#btn-save'); rec('P0', 'saglabātās atslēgas', await p.evaluate(() => Object.keys(localStorage)));
      await p.evaluate(() => { const S = window.__sim; S.bg = '#111'; S.lamp = { x: 200, y: 100, w: 800, h: 450 }; document.querySelector('#btn-auto').click(); });
      let s = ''; for (let i = 0; i < 32; i++) { await p.waitForTimeout(500); s = await p.$eval('#cam-status', (e) => e.textContent); if (/timeout|^OK$/.test(s) && i > 3) break; }
      rec('P0', 'auto kalibrācija ar ideālu, nekustīgu gaišu ekrānu', s + ' / saglabāta: ' + await p.evaluate(() => !!localStorage.getItem('sim_calib')));
      rec('P0', 'JS kļūdas', [...new Set(p.errs)].slice(0, 4));
    })(),
    (async () => {
      const p = await mk('http://127.0.0.1:8101/lazertesteris.html');
      await p.evaluate(() => { window.__sim.bg = '#333'; window.__sim.pos = [{ x: 420, y: 20, w: 400 }]; [...document.querySelectorAll('button')].find((x) => /Sākt/.test(x.textContent)).click(); });
      await p.waitForTimeout(1500);
      for (let i = 0; i < 3; i++) { await p.evaluate(() => window.__sim.shot(0, 105, 148, 130, 8)); await p.waitForTimeout(200); }
      await p.screenshot({ path: 'shots/P1_run.png' }); rec('P1', '3 imitēti punkti', (await txt(p)).slice(0, 420)); rec('P1', 'JS kļūdas', p.errs);
    })(),
    ...[['P2', 'http://127.0.0.1:8101/treninsapp.html'], ['P4', 'http://127.0.0.1:8104/']].map(async ([n, u]) => {
      const p = await mk(u); await p.waitForTimeout(3000);
      await p.evaluate(([s]) => { window.__sim.bg = '#333'; return window.__sim.load([s], [{ x: 420, y: 20, w: 400 }]); }, [L.sheets[0]]);
      await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => /Sākt kameru/.test(x.textContent)).click());
      await p.waitForTimeout(3000);
      for (const d of [0, 1.5, 2.5]) { await p.evaluate((d) => window.__sim.shot(0, 105 + d * 8.37, 148.5, 130, 6), d); await p.waitForTimeout(300); }
      await p.screenshot({ path: `shots/${n}_run.png` }); rec(n, 'pēc 3 imitētiem punktiem', await txt(p)); rec(n, 'JS kļūdas', p.errs);
    }),
    (async () => {
      const p = await mk('http://127.0.0.1:8103/'); await p.waitForTimeout(500);
      await p.evaluate(([s]) => { window.__sim.bg = '#333'; return window.__sim.load([s], [{ x: 420, y: 20, w: 400 }]); }, [L.sheets[0]]);
      await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => /Izveidot/.test(x.textContent)).click());
      await p.waitForTimeout(2500); await p.screenshot({ path: 'shots/P3_run.png' });
      rec('P3', 'pēc "Izveidot"', await txt(p)); rec('P3', 'JS kļūdas', p.errs);
    })()
  ]);
  await b.close();
})();
