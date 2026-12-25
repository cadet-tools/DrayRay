// „Tvert ap mērķi” ar IMITĒTU kameru: slēdzis, trāpījumi ap lapu, viltus avoti un divi mērķi vienā kamerā.
// Tā ir programmatūras pārbaude, nevis fiziska lāzera tests. Lietojums: node apkart.cjs 8111
const L = require('./lib.cjs');
const port = process.argv[2] || 8111;
const check = (name, ok, extra = '') => console.log(`${ok ? 'OK' : 'KĻŪDA'} ${name}${extra ? `: ${extra}` : ''}`);
const RED = '#ff2a2a';

async function open(b, { around, prof, two, vp } = {}) {
  const c = await L.ctx(b, vp);
  const p = await c.newPage();
  p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/#/iestatijumi`);
  await L.enter(p);
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  const pos = two ? [{ x: 150, y: 120, w: 280 }, { x: 850, y: 120, w: 280 }] : [{ x: 440, y: 90, w: 380 }];
  await p.evaluate(async ([u, pos]) => {
    const { Shooter } = await import('/src/shooter.js');
    window.__sh = new Set();
    const up = Shooter.prototype.update;
    Shooter.prototype.update = function () { window.__sh.add(this); return up.call(this); };
    await window.__sim.load(u, pos);
  }, [L.sheets.slice(0, pos.length), pos]);
  if (around) await p.evaluate(() => document.querySelector('#aroundSet [data-around=on]').click());
  await p.evaluate(([two, prof]) => {
    const k = (s) => document.querySelector(s)?.click();
    k(`#shooterChooser [data-n="${two ? 2 : 1}"]`);
    if (two) k('#cameraChooser [data-n="1"]');
    if (prof) k(`#setupCamProfileSeg [data-p="${prof}"]`);
  }, [two, prof]);
  await L.start(p);
  await p.waitForFunction((n) => [...(window.__sh || [])].filter((s) => s.state === 'ready').length >= n, two ? 2 : 1, { timeout: 20000 });
  await p.evaluate(() => window.__sh.forEach((s) => { s.shotCount = 99; }));
  return p;
}
const live = async (p) => { await p.click('#startAllBtn'); await p.waitForTimeout(3900); };
// Punkts lapas milimetros; lapa ir 210 mm plata, tāpēc negatīvs x ir pa kreisi no lapas.
const shot = (p, mx, my, col = RED, k = 0, ms = 160) => p.evaluate((a) => window.__sim.shot(...a), [k, mx, my, ms, 5, col]);
const shots = (p) => p.evaluate(() => [...window.__sh].sort((a, b) => a.index - b.index)
  .map((s) => s.shots.map((q) => ({ score: q.score, u: +q.u.toFixed(2), unsure: !!q.unsure }))));
const view = (p) => p.evaluate(() => [...window.__sh][0].viewSrc);

(async () => {
  const b = await L.launch();
  try {
    let p = await open(b);
    check('slēdzis pēc noklusējuma izslēgts', await p.$eval('#aroundSet [data-around=off]', (e) => e.getAttribute('aria-pressed') === 'true'));
    const near = await view(p);
    check('izslēgts: kameras skats rāda mērķi', near.x1 - near.x0 < 0.8, JSON.stringify(near));
    await live(p);
    await shot(p, -150, 150);
    check('izslēgts: tālu garām neskaita', (await shots(p))[0].length === 0, JSON.stringify(await shots(p)));
    await shot(p, 105, 148.5);
    check('izslēgts: centrs ir 10', (await shots(p))[0][0]?.score === 10, JSON.stringify(await shots(p)));

    p = await open(b, { around: true });
    const full = await view(p);
    check('ieslēgts: kameras skats rāda visu kadru', full.x0 === 0 && full.y0 === 0 && full.x1 === 1 && full.y1 === 1, JSON.stringify(full));
    await p.evaluate(() => { window.__sim.lamp = { x: 1100, y: 40, w: 60, h: 60 }; });
    await p.waitForTimeout(600);
    await live(p);
    await p.waitForTimeout(800);
    check('nekustīga lampa nav šāviens', (await shots(p))[0].length === 0, JSON.stringify(await shots(p)));
    await shot(p, 105, 148.5);
    await shot(p, -150, 150);
    await shot(p, 360, 100);
    let s = (await shots(p))[0];
    check('centrs ir 10, divi garām pa abām pusēm ir 0', s.length === 3 && s[0].score === 10 && !s[1].score && !s[2].score && s[1].u < -0.5 && s[2].u > 1.5, JSON.stringify(s));
    await shot(p, -150, 250, '#30ff30');
    check('sarkanā režīmā zaļu punktu ārpus mērķa neskaita', (await shots(p))[0].length === 3, JSON.stringify(await shots(p)));
    await p.evaluate(async () => { const S = window.__sim; S.lamp = { x: 40, y: 300, w: 250, h: 250 }; await new Promise((r) => setTimeout(r, 300)); S.lamp = null; await new Promise((r) => setTimeout(r, 500)); });
    check('liels gaismas laukums ārpus mērķa nav šāviens', (await shots(p))[0].length === 3, JSON.stringify(await shots(p)));
    // Viens nedziestošs punkts, ko pārvelk no mērķa uz sienu.
    await p.evaluate(async (c) => {
      const S = window.__sim;
      for (let x = 105; x >= -120; x -= 9) { S.dot = { ...S.mm(0, x, 200), r: 5, c }; await new Promise((r) => setTimeout(r, 50)); }
      S.dot = null; await new Promise((r) => setTimeout(r, 400));
    }, RED);
    check('punkts no mērķa uz sienu ir viens šāviens', (await shots(p))[0].length === 4, JSON.stringify(await shots(p)));
    await p.screenshot({ path: 'shots/apkart_kamera.png' });
    await p.evaluate(() => document.querySelector('#stopAllBtn')?.click());
    await p.waitForTimeout(900);
    await p.screenshot({ path: 'shots/apkart_rezultats.png' });
    check('bez JS kļūdām', !p.errs.length, p.errs.join());

    p = await open(b, { around: true, two: true });
    await live(p);
    await shot(p, -90, 150, RED, 0);
    await shot(p, 300, 150, RED, 1);
    await shot(p, 105, 148.5, RED, 1);
    const two = await shots(p);
    check('divi mērķi: katrs trāpījums tikai savam šāvējam', two[0].length === 1 && two[1].length === 2, JSON.stringify(two));
    // Lapas ir pie x=150 un x=850 (platums 280): dalījuma līnija ir ap x=640 px.
    await p.evaluate(async (c) => { const S = window.__sim; S.dot = { x: 628, y: 300, r: 5, c }; await new Promise((r) => setTimeout(r, 160)); S.dot = null; await new Promise((r) => setTimeout(r, 400)); }, RED);
    const edge = await shots(p);
    check('pie dalījuma līnijas: viens šāvējs, atzīmēts neskaidrs', edge[0].length === 2 && edge[1].length === 2 && edge[0][1].unsure, JSON.stringify(edge));
    await p.screenshot({ path: 'shots/apkart_divi.png' });

    p = await open(b, { around: true, prof: 'ir' });
    // Zināmā kļūda K2: bez manuālas ekspozīcijas IR punktus neieskaita ar noklusējuma 80 %.
    await p.evaluate(() => { const e = document.querySelector('#exposure'); e.value = 100; e.dispatchEvent(new Event('input')); });
    await p.waitForTimeout(500);
    await live(p);
    await shot(p, -150, 150, '#fff');
    await shot(p, 105, 148.5, '#fff');
    s = (await shots(p))[0];
    check('IR: garām un centrā', s.length === 2 && !s[0].score && s[1].score === 10, JSON.stringify(s));
  } finally { await b.close(); }
})().catch((e) => { console.log('KĻŪDA', e.message); process.exit(1); });
