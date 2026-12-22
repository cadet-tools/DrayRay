// Manuālā kalibrācija (4 klikšķi) P2, P3 un D3 + vērtēšana; P0 trāpījums mērķī.
const L = require('./lib.cjs');
const A = { x: 420, y: 20, w: 400 };
const mm = (x, y) => ({ x: A.x + x * A.w / 210, y: A.y + y * A.w / 210 });
(async () => {
  const b = await L.launch();
  const mk = async (u) => { const p = await (await L.ctx(b)).newPage(); await p.goto(u); await p.waitForTimeout(800); await p.evaluate(([s, A]) => { window.__sim.bg = '#333'; window.__sim.dim = 0.8; return window.__sim.load([s], [A]); }, [L.sheets[0], A]); return p; };
  const btn = (p, re) => p.evaluate((re) => [...document.querySelectorAll('button')].find((x) => x.offsetParent && new RegExp(re).test(x.textContent)).click(), re);
  // Klikšķina 4 stūrus canvas elementā, kas rāda pilnu kadru ar object-fit/contain.
  const corners = async (p, sel, pts) => { const r = await (await p.$(sel)).boundingBox(); const k = Math.min(r.width / 1280, r.height / 720); const ox = r.x + (r.width - 1280 * k) / 2, oy = r.y + (r.height - 720 * k) / 2; for (const q of pts) { await p.mouse.click(ox + q.x * k, oy + q.y * k); await p.waitForTimeout(150); } };
  const out = [mm(12, 12), mm(198, 12), mm(198, 285), mm(12, 285)];
  const sq = [mm(12, 55), mm(198, 55), mm(198, 241), mm(12, 241)];
  const fire = async (p) => { for (const d of [0, 1.5, 2.5]) { await p.evaluate((d) => window.__sim.shot(0, 105 + d * 8.37, 148.5, 130, 6, '#ff3030'), d); await p.waitForTimeout(350); } };
  const text = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await Promise.all([
    (async () => { const p = await mk('http://127.0.0.1:8101/treninsapp.html'); await btn(p, 'Sākt kameru'); await p.waitForTimeout(800); await btn(p, '^Kalibrēt'); const s = (await p.$$('canvas')).length; await corners(p, 'canvas', sq); await p.waitForTimeout(500); await fire(p); await p.screenshot({ path: 'shots/P2_man.png' }); console.log('P2 canvas=' + s, (await text(p)).match(/DIGITĀLAIS.*/)[0].slice(0, 260)); })(),
    (async () => { const p = await mk('http://127.0.0.1:8103/'); await p.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.textContent === '1')[0].click()); await btn(p, 'Izveidot'); await p.waitForTimeout(1200); await btn(p, '^Kalibrēt'); await corners(p, 'canvas', sq); await p.waitForTimeout(500); await btn(p, 'Sākt visiem'); await p.waitForTimeout(5000); await fire(p); await p.screenshot({ path: 'shots/P3_man.png' }); console.log('P3', (await text(p)).slice(0, 420)); })(),
    (async () => { const p = await mk('http://127.0.0.1:8111/'); await p.evaluate(() => { document.querySelector('#shooterChooser [data-n="1"]').click(); document.querySelector('#setupModeSeg [data-m="manual"]').click(); document.querySelector('#launchBtn').click(); }); await p.waitForTimeout(1200); await corners(p, 'canvas.view', out); await p.waitForTimeout(500); await p.click('#startAllBtn'); await p.waitForTimeout(4000); await fire(p); await p.screenshot({ path: 'shots/D3_man.png' }); console.log('D3 manuāli', await p.$eval('.shot-strip', (e) => [...e.children].map((x) => x.textContent).join(',')), await p.$eval('.phase', (e) => e.textContent)); })(),
    (async () => { const p = await mk('http://127.0.0.1:8100/'); await p.click('#btn-start'); await p.waitForTimeout(3500); const r = await (await p.$('#game')).boundingBox(); for (let y = 8; y < r.height; y += 22) for (let x = 8; x < r.width - 170; x += 22) await p.evaluate(([x, y]) => document.querySelector('#game').dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true })), [r.x + x, r.y + y]); console.log('P0 klikšķu režģis', await p.$eval('.hud', (e) => e.innerText.replace(/\s+/g, ' '))); await p.screenshot({ path: 'shots/P0_game.png' }); })()
  ].map((q) => q.catch((e) => console.log('KĻŪDA', e.message.slice(0, 200)))));
  await b.close();
})();
