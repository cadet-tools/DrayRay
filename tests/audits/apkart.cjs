// „Tvert ap mērķi” ar IMITĒTU kameru: slēdzis, trāpījumi ap lapu, viltus avoti un divi mērķi vienā kamerā.
// Tā ir programmatūras pārbaude, nevis fiziska lāzera tests. Lietojums: node apkart.cjs 8111
const L = require('./lib.cjs');
const port = process.argv[2] || 8111;
const check = (name, ok, extra = '') => console.log(`${ok ? 'OK' : 'KĻŪDA'} ${name}${extra ? `: ${extra}` : ''}`);
const RED = '#ff2a2a';

let last = null;
async function open(b, { around, prof, two, vp } = {}) {
  // Iepriekšējo lapu aizver: tās kameras cikls lēnā datorā atņemtu kadrus nākamajai pārbaudei.
  await last?.close();
  const c = last = await L.ctx(b, vp);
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

    // Blakus mērķi vairs neredz: pēc atskaites tā laukums pāriet pirmajam, un tāpat atpakaļ.
    p = await open(b, { around: true, two: true });
    const zoneNow = () => p.evaluate(() => {
      const [a, c] = [...window.__sh].sort((x, y) => x.index - y.index);
      return { wait: a._zoneWait && { left: a._zoneWait.left, gone: a._zoneWait.gone }, x1: a._zone().x1, other: c._away };
    });
    await p.evaluate(() => { const input = document.querySelector('.shooter .release-sec'); input.value = '3'; input.dispatchEvent(new Event('change')); });
    check('logā var iestatīt atskaites laiku', await p.evaluate(() => [...window.__sh].sort((x, y) => x.index - y.index)[0].releaseSet.sec === 3));
    await p.click('.shooter .details-toggle');
    await p.$eval('.shooter .release-box', (e) => e.scrollIntoView({ block: 'center' }));
    check('loga iestatījumos ir atskaites slēdzis un laiks', await p.isVisible('.shooter .release-toggle') && await p.isVisible('.shooter .release-sec'));
    await p.screenshot({ path: 'shots/apkart_atskaite_iestatijumi.png' });
    await p.click('.shooter .details-close');
    await live(p);
    const split = await zoneNow();
    // Trīs stūru kodus aizsedz, viens paliek redzams: ar to nepietiek.
    await p.evaluate(() => {
      const im = window.__hidden = window.__sim.imgs[1];
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const s = c.width * 0.27; g.fillStyle = '#c8c8c8';
      g.fillRect(0, 0, s, s); g.fillRect(c.width - s, 0, s, s); g.fillRect(0, c.height - s, s, s);
      window.__sim.imgs[1] = c;
    });
    await p.waitForTimeout(1500);
    const counting = await zoneNow();
    await p.screenshot({ path: 'shots/apkart_atskaite.png' });
    check('blakus mērķi neredz: atskaite, lauks vēl dalīts', !split.wait && split.x1 < 0.7 && counting.wait?.gone === false && counting.x1 < 0.7, JSON.stringify([split, counting]));
    await p.waitForTimeout(3500);
    const wide2 = await zoneNow();
    check('pēc atskaites lauks paņem visu', !wide2.wait && wide2.x1 === 1 && wide2.other, JSON.stringify(wide2));
    await shot(p, 300, 150, RED, 0);
    await shot(p, 450, 150, RED, 0);
    const taken = await shots(p);
    check('pārņemtajā daļā trāpījumu skaita tikai pirmajam', taken[0].length >= 1 && taken[1].length === 0, JSON.stringify(taken));
    await p.evaluate(() => { window.__sim.imgs[1] = window.__hidden; });
    await p.waitForTimeout(1500);
    const back = await zoneNow();
    await p.waitForTimeout(3500);
    const again = await zoneNow();
    check('mērķi atkal redz: atskaite un sadalījums atgriežas', back.wait?.gone === true && back.x1 === 1 && !again.wait && again.x1 < 0.7 && !again.other, JSON.stringify([back, again]));
    // Neredz nevienu mērķi: abi lauki atgriežas uz pilno, un neviens neskaita (otrā logā atskaite ir 10 s).
    const both = () => p.evaluate(() => [...window.__sh].sort((x, y) => x.index - y.index).map((s) => ({ x0: s._zone().x0, x1: s._zone().x1, away: s._away, shots: s.shots.length })));
    await p.evaluate(() => { window.__all = window.__sim.imgs.splice(0); });
    await p.waitForTimeout(11500);
    const before = await both();
    await shot(p, 105, 148.5, RED, 0).catch(() => {});
    const none = await both();
    check('neredz nevienu mērķi: abi lauki pilni, neviens neskaita', none.every((s) => s.x0 === 0 && s.x1 === 1 && s.away) && none[0].shots === before[0].shots && none[1].shots === before[1].shots, JSON.stringify([before, none]));
    // Atgriežas tikai pirmais mērķis: tas skaita uzreiz, otrs vēl nē.
    await p.evaluate(() => { window.__sim.imgs.push(window.__all[0]); });
    await p.waitForTimeout(1500);
    const solo1 = await both();
    check('viens mērķis atgriezies: tas skaita, otrs ne', !solo1[0].away && solo1[1].away, JSON.stringify(solo1));
    check('bez JS kļūdām (atskaite)', !p.errs.length, p.errs.join());

    // Izeja no tveršanas ap mērķi: poga logā, sērijas laikā neko nemaina.
    p = await open(b, { around: true, two: true });
    const around = () => p.evaluate(() => { const s = [...window.__sh].sort((x, y) => x.index - y.index)[0]; return { on: s.captureAround, btn: !s.root.querySelector('.around-off').classList.contains('hidden') }; });
    const onBefore = await around();
    await p.screenshot({ path: 'shots/apkart_netvert.png' });
    await p.click('.shooter .around-off');
    const offAfter = await around();
    check('poga logā izslēdz tveršanu ap mērķi un pazūd', onBefore.on && onBefore.btn && !offAfter.on && !offAfter.btn, JSON.stringify([onBefore, offAfter]));

    // Katra dalībnieka paša slēdzis, brīvas formas zona un izslēgti laukumi (kopējais slēdzis izslēgts).
    p = await open(b, { two: true });
    const win = (i) => p.evaluate((i) => { const s = [...window.__sh].sort((a, b) => a.index - b.index)[i]; return { on: s.captureAround, rect: s._zone(), shape: s._shape(), masks: s.masks || [] }; }, i);
    const toggle = (i) => p.evaluate((i) => document.querySelectorAll('.shooter .around-toggle')[i].click(), i);
    const viewBtn = (i) => p.evaluate((i) => { const b = document.querySelectorAll('.shooter .view-toggle')[i]; return { inactive: b.classList.contains('inactive'), disabled: b.disabled }; }, i);
    check('bez tveršanas skata poga ir pelēka, bet nospiežama', (await viewBtn(0)).inactive && !(await viewBtn(0)).disabled);
    await p.locator('.shooter .view-toggle').first().click();
    await p.waitForSelector('#confirmDlg[open]');
    await p.screenshot({ path: 'shots/apkart_skats_jautajums.png' });
    await p.click('#confirmCancel');
    check('pelēkā poga paskaidro; „Atcelt” neko nemaina', (await win(0)).on === false);
    await p.locator('.shooter .view-toggle').first().click();
    await p.click('#confirmOk');
    await p.waitForTimeout(300);
    check('„Ieslēgt” ieslēdz tveršanu šim dalībniekam un poga aktivizējas', (await win(0)).on === true && (await win(1)).on === false && !(await viewBtn(0)).inactive);
    await toggle(0);
    await p.waitForTimeout(300);
    check('izslēdzot tveršanu, poga atkal pelēka', (await viewBtn(0)).inactive);
    const srcW = () => p.evaluate(() => { const v = [...window.__sh].sort((a, b) => a.index - b.index)[0].viewSrc; return v.x1 - v.x0; });
    await p.locator('.shooter .view-toggle').first().click();
    await p.click('#confirmAlt');
    await p.waitForTimeout(700);
    check('„Turpināt bez funkcijas”: pilns skats bez tveršanas', (await win(0)).on === false && (await srcW()) === 1 && !(await viewBtn(0)).inactive, String(await srcW()));
    await p.locator('.shooter .view-toggle').first().click();
    await p.waitForTimeout(700);
    check('skatu var mainīt arī bez funkcijas', (await srcW()) < 0.8 && !(await p.$('#confirmDlg[open]')), String(await srcW()));
    await toggle(0);
    check('loga slēdzis ieslēdz tikai savam dalībniekam', (await win(0)).on === true && (await win(1)).on === false);
    await toggle(1);
    await p.waitForTimeout(500);
    // Velk i. loga rokturi (vai vietu) no kadra punkta `from` uz `to`; punkti kadra daļās.
    const drag = async (i, from, to) => {
      const at = await p.evaluate(([i, from, to]) => {
        const s = [...window.__sh].sort((a, b) => a.index - b.index)[i];
        s.canvas.scrollIntoView({ block: 'center' });
        const r = s.canvas.getBoundingClientRect(), k = r.width / s.canvas.width;
        const page = (q) => ({ x: r.left + q.x * k, y: r.top + q.y * k });
        const d = s.viewDst, size = 4 / k;
        const c = s._handle(from);
        const within = { x: Math.min(d.x + d.w - size, Math.max(d.x + size, c.x)), y: Math.min(d.y + d.h - size, Math.max(d.y + size, c.y)) };
        return { from: page(within), to: page(s._normToCanvas(to)) };
      }, [i, from, to]);
      await p.mouse.move(at.from.x, at.from.y); await p.mouse.down();
      await p.mouse.move(at.to.x, at.to.y, { steps: 6 }); await p.mouse.up();
      await p.waitForTimeout(400);
    };
    const at2 = (q, x, y) => Math.abs(q.x - x) < 0.03 && Math.abs(q.y - y) < 0.03;
    await drag(0, (await win(0)).shape[0], { x: 0.05, y: 0.08 });
    await drag(0, (await win(0)).shape[3], { x: 0.12, y: 0.7 });
    let z = await win(0);
    check('katrs zonas stūris velkams atsevišķi', at2(z.shape[0], 0.05, 0.08) && at2(z.shape[3], 0.12, 0.7) && at2(z.shape[1], z.rect.x1, 0), JSON.stringify(z.shape));
    await drag(0, z.shape[2], { x: 0.95, y: 0.95 });
    check('pāri blakus dalībnieka daļai izvilkt nevar', (await win(0)).shape.every((q) => q.x <= z.rect.x1 + 1e-6) && (await win(1)).rect.x0 >= z.rect.x1 - 1e-6, JSON.stringify(await win(0)));
    await p.screenshot({ path: 'shots/apkart_forma.png' });
    // Kadrs 1280×720. Punkts (60, 650) ir ārpus noslīpinātās malas, bet taisnstūrī.
    const dot = (x, y) => p.evaluate(async ([x, y, c]) => { const S = window.__sim; S.dot = { x, y, r: 5, c }; await new Promise((r) => setTimeout(r, 160)); S.dot = null; await new Promise((r) => setTimeout(r, 400)); }, [x, y, RED]);
    // Izslēgts laukums ap mērķa centru: poga loga iestatījumos, tad pārbīde un stūri.
    await p.evaluate(() => document.querySelector('.shooter .mask-add').click());
    await p.waitForTimeout(300);
    let m = (await win(0)).masks[0];
    check('izslēgtu laukumu var pievienot', !!m && m.length === 4, JSON.stringify(m));
    const centre = await p.evaluate(() => { const S = window.__sim, c = S.mm(0, 105, 148.5); return { x: c.x / 1280, y: c.y / 720 }; });
    const mid = { x: (m[0].x + m[2].x) / 2, y: (m[0].y + m[2].y) / 2 };
    // Aiz vidus ir dzēšanas krustiņš, tāpēc pārbīdi sāk blakus tam.
    const off = { x: (m[1].x - m[0].x) * 0.3, y: 0 };
    await drag(0, { x: mid.x + off.x, y: mid.y }, { x: centre.x + off.x, y: centre.y });
    m = (await win(0)).masks[0];
    check('laukumu var pārbīdīt', at2({ x: (m[0].x + m[2].x) / 2, y: (m[0].y + m[2].y) / 2 }, centre.x, centre.y), JSON.stringify([m, centre]));
    await drag(0, m[2], { x: m[2].x + 0.02, y: m[2].y + 0.05 });
    check('laukuma stūri velkas atsevišķi', (await win(0)).masks[0][2].y > m[2].y + 0.02 && Math.abs((await win(0)).masks[0][0].y - m[0].y) < 1e-6);
    await p.screenshot({ path: 'shots/apkart_izslegts.png' });
    // Skata poga maina tikai rādīto; uztveršana ap mērķi paliek.
    const src = () => p.evaluate(() => { const s = [...window.__sh].sort((a, b) => a.index - b.index)[0]; return s.viewSrc; });
    const zoom = () => p.evaluate(() => document.querySelector('.shooter .view-toggle').click());
    await zoom(); await p.waitForTimeout(700);
    let v = await src();
    check('skata poga pietuvina mērķi', v.x1 - v.x0 < 0.6 && (await win(0)).on === true, JSON.stringify(v));
    await p.screenshot({ path: 'shots/apkart_tuvumā.png' });
    // Izslēgtā laukuma slēdzis: logā un kopējais.
    const excl = () => p.evaluate(() => [...window.__sh].sort((a, b) => a.index - b.index).map((s) => s.masksOn));
    await p.evaluate(() => document.querySelector('.shooter .masks-toggle').click());
    check('loga slēdzis izslēdz savus izslēgtos laukumus', (await excl())[0] === false && (await excl())[1] === true);
    await p.evaluate(() => document.querySelector('#masksSet [data-masks=on]').click());
    check('kopējais izslēgto laukumu slēdzis attiecas uz visiem', (await excl()).every(Boolean));
    await live(p);
    await dot(60, 650);
    check('ārpus novilktās formas neskaita', (await shots(p))[0].length === 0, JSON.stringify(await shots(p)));
    await shot(p, 105, 148.5);
    check('izslēgtā laukumā uz mērķa neskaita', (await shots(p))[0].length === 0, JSON.stringify(await shots(p)));
    await shot(p, 105, 60);
    await shot(p, -30, 150);
    check('pārējā mērķī un zonā skaita, arī pietuvinātā skatā', (await shots(p))[0].length === 2, JSON.stringify(await shots(p)));
    await zoom(); await p.waitForTimeout(700);
    v = await src();
    check('skata poga atgriež pilnu skatu', v.x0 === 0 && v.x1 === 1, JSON.stringify(v));
    check('sērijas laikā laukumus nevelk un nepievieno', await p.evaluate(() => !([...window.__sh][0]._editable) && document.querySelector('.shooter .mask-add').disabled));
    await p.evaluate(() => document.querySelector('#stopAllBtn')?.click());
    await p.waitForTimeout(500);
    const saved = await p.evaluate(() => Object.values(localStorage).some((v) => v.includes('windowZones') && v.includes('windowMasks') && v.includes('windowAround')));
    check('slēdzis, forma un laukumi tiek saglabāti', saved);
    await p.evaluate(() => document.querySelector('.shooter .mask-clear').click());
    check('laukumus var dzēst', (await win(0)).masks.length === 0);
    await p.evaluate(() => document.querySelector('#aroundSet [data-around=off]').click());
    check('kopējais slēdzis attiecas uz visiem', (await win(0)).on === false && (await win(1)).on === false);
    check('bez JS kļūdām (robežas)', !p.errs.length, p.errs.join());

    // Individuālais treniņš: tās pašas iespējas, un tās saglabājas.
    {
      await last?.close();
      const c = last = await L.ctx(b);
      const q = await c.newPage();
      q.errs = []; q.on('pageerror', (e) => q.errs.push(e.message));
      const enter = async () => {
        await q.goto(`http://127.0.0.1:${port}/#/`); await q.waitForSelector('#intro', { state: 'detached' });
        await q.evaluate(async (u) => window.__sim.load(u, [{ x: 440, y: 90, w: 380 }]), [L.sheets[0]]);
        if (await q.isVisible('[data-role=solo]')) await q.click('[data-role=solo]');
        await q.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
        await q.click('#trainBtn'); await q.waitForSelector('#safetyDlg[open]'); await q.click('#safetyOk');
        await q.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 40000 });
        await q.waitForTimeout(600);
      };
      const state = () => q.evaluate(() => ({ around: document.querySelector('.shooter .around-toggle').getAttribute('aria-pressed'), masks: Object.values(localStorage).join().includes('windowMasks') }));
      await enter();
      await q.evaluate(() => document.querySelector('.shooter .around-toggle').click());
      await q.click('#soloMaskAdd');
      await q.waitForTimeout(300);
      check('individuāli: laukumu var pievienot no sānu paneļa', (await state()).masks);
      await q.screenshot({ path: 'shots/apkart_individuali.png' });
      await q.reload(); await enter();
      check('individuāli: slēdzis saglabājas', (await state()).around === 'true', JSON.stringify(await state()));
      check('individuāli: izslēgtais laukums saglabājas', await q.evaluate(() => !document.querySelector('.shooter .mask-clear').classList.contains('hidden')));
      check('bez JS kļūdām (individuāli)', !q.errs.length, q.errs.join());
    }

    // Viena persona, divi mērķi vienā kamerā.
    p = await open(b);
    await p.evaluate(async (u) => window.__sim.load(u, [{ x: 150, y: 120, w: 280 }, { x: 850, y: 120, w: 280 }]), L.sheets.slice(0, 2));
    await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('.shooter .multi-check input').click(); document.querySelector('.shooter .multi-box [data-t="1"]').click(); });
    await p.waitForTimeout(1200);
    const one = () => p.evaluate(() => { const s = [...window.__sh][0]; return { extras: s.extras.map((x) => [x.index, !!x.H]), shots: s.shots.map((q) => ({ score: q.score, target: q.target, u: +q.u.toFixed(1) })), full: s.fullView }; });
    check('ķeksis un izvēle: otrs mērķis noteikts, „Netvert” abus rāda pietuvinātus', JSON.stringify((await one()).extras) === '[[1,true]]' && !(await one()).full, JSON.stringify(await one()));
    await live(p);
    await shot(p, 105, 148.5, RED, 0);
    await shot(p, 105, 148.5, RED, 1);
    let got = (await one()).shots;
    check('abos mērķos centrs ir 10, ar mērķa numuru', got.length === 2 && got.every((q) => q.score === 10) && got[0].target === 1 && got[1].target === 2, JSON.stringify(got));
    await p.screenshot({ path: 'shots/apkart_vairaki.png' });
    await p.evaluate(() => document.querySelector('#stopAllBtn')?.click());
    await p.waitForTimeout(600);
    await p.evaluate(() => { document.querySelector('#aroundSet [data-around=on]').click(); });
    await p.evaluate(() => document.querySelector('#restartAllBtn')?.click());
    await p.waitForTimeout(400);
    if (await p.$('#confirmDlg[open]')) await p.click('#confirmOk');
    await p.waitForTimeout(1200);
    await live(p);
    await shot(p, 105, 148.5, RED, 1);
    await shot(p, 330, 150, RED, 0);
    got = (await one()).shots;
    check('ar tveršanu: otrā mērķī viens šāviens (ne divi), starp mērķiem garām', got.length === 2 && got[0].score === 10 && got[0].target === 2 && !got[1].score, JSON.stringify(got));
    // Sērija katrā mērķī: 2 mērķi × 1 šāviens; otrs šāviens tajā pašā mērķī vairs neskaitās.
    await p.evaluate(() => document.querySelector('#stopAllBtn')?.click());
    await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelector('#restartAllBtn')?.click());
    await p.waitForTimeout(400);
    if (await p.$('#confirmDlg[open]')) await p.click('#confirmOk');
    await p.waitForFunction(() => ![...window.__sh][0].isActive);
    await p.evaluate(() => { document.querySelector('.shooter .multi-box [data-per="1"]').click(); [...window.__sh][0].shotCount = 1; });
    await p.waitForTimeout(1200);
    check('sērija katrā mērķī: kopējais garums ir reiz mērķu skaits', await p.evaluate(() => [...window.__sh][0].shotCount) === 2, await p.evaluate(() => { const s = [...window.__sh][0]; return JSON.stringify([s.shotCount, s.perTarget, s._perSeries, s.extras.length, s.state, document.querySelectorAll('.shooter').length, window.__sh.size]); }));
    await live(p);
    await shot(p, 105, 148.5, RED, 0);
    await shot(p, 140, 148.5, RED, 0);
    check('pilnā mērķī vairs neskaita', (await one()).shots.length === 1, JSON.stringify((await one()).shots));
    await shot(p, 105, 148.5, RED, 1);
    await p.waitForTimeout(400);
    check('sērija beidzas, kad pilni visi mērķi', await p.evaluate(() => [...window.__sh][0].state === 'done') && (await one()).shots.length === 2, JSON.stringify((await one()).shots));
    check('bez JS kļūdām (vairāki mērķi)', !p.errs.length, p.errs.join());

    p = await open(b, { two: true });
    const view2 = () => p.evaluate(() => [...window.__sh].sort((a, c) => a.index - c.index).map((s) => ({ z: s.zoom.z, fill: s.zoom.fill, size: s.zoom.size, x: s.viewDst.x, w: s.viewDst.w, cw: s.canvas.width, box: s.canvas.clientWidth, win: s.root.clientWidth, h: s.canvas.clientHeight, cols: document.querySelector('#shooterGrid').style.gridTemplateColumns })));
    const first = '.shooter:nth-of-type(1)';
    const start = await view2();
    await p.click(`${first} .zoom-toggle`);
    for (let i = 0; i < 4; i++) await p.click('.zoom-box [data-row=z] [data-step="1"]');
    await p.click('.zoom-box .zoom-fill');
    await p.click('.zoom-box [data-row=size] [data-step="1"]');
    await p.click('.zoom-box [data-row=size] [data-step="1"]');
    await p.waitForTimeout(400);
    let vz = await view2();
    check('tuvinājums palielina tikai šī loga attēlu', vz[0].z === 2 && vz[0].fill && vz[0].w > start[0].w * 1.8 && vz[1].z === 1, JSON.stringify(vz));
    check('loga lielums: pirmais logs ir platāks par otru', vz[0].win > vz[1].win * 1.3, JSON.stringify(vz));
    const head = await p.$('.zoom-box .zoom-head'), at = await head.boundingBox();
    await p.mouse.move(at.x + 20, at.y + 8); await p.mouse.down(); await p.mouse.move(at.x - 200, at.y + 90, { steps: 4 }); await p.mouse.up();
    const moved = await (await p.$('.zoom-box')).boundingBox();
    check('lodziņu var pārvietot', moved.x < at.x - 100, `${at.x} ${moved.x}`);
    await p.screenshot({ path: 'shots/apkart_tuvinajums.png' });
    await p.click('.zoom-box .zoom-cancel');
    await p.waitForTimeout(400);
    vz = await view2();
    check('„Atcelt” atjauno iepriekšējo skatu', vz[0].z === 1 && !vz[0].fill && vz[0].size === 1 && Math.abs(vz[0].win - vz[1].win) <= 2, JSON.stringify(vz));
    const cv = await (await p.$(`${first} canvas.view`)).boundingBox();
    await p.mouse.move(cv.x + cv.width / 2, cv.y + cv.height / 2);
    for (let i = 0; i < 8; i++) await p.mouse.wheel(0, -100);
    await p.waitForTimeout(300);
    const wheeled = (await view2())[0];
    await p.mouse.down(); await p.mouse.move(cv.x + cv.width / 2 + 60, cv.y + cv.height / 2, { steps: 4 }); await p.mouse.up();
    await p.waitForTimeout(300);
    vz = await view2();
    check('ritenītis tuvina, velkot attēls pārbīdās', wheeled.z > 1.5 && vz[0].x > wheeled.x + 10, JSON.stringify([wheeled, vz[0]]));
    await p.evaluate(() => window.__sh.forEach((s) => { s.shotCount = 99; }));
    await live(p);
    await shot(p, 105, 148.5);
    check('tuvinātā logā trāpījumu skaita kā parasti', (await shots(p))[0][0]?.score === 10, JSON.stringify(await shots(p)));
    const mirrorAt = () => p.evaluate(() => { const [a] = [...window.__sh].sort((x, y) => x.index - y.index); return { x: a._normToCanvas({ x: 0.3, y: 0.5 }).x, back: a._canvasToNorm(a._normToCanvas({ x: 0.3, y: 0.5 }).x, 10).x, mid: a.viewDst.x + a.viewDst.w / 2 }; });
    const plain = await mirrorAt();
    await p.click(`${first} .zoom-toggle`);
    await p.click('.zoom-box .zoom-mirror');
    await p.waitForTimeout(300);
    const flipped = await mirrorAt();
    check('spoguļattēls apgriež skatu, koordinātas paliek pareizas', Math.abs((flipped.x - flipped.mid) + (plain.x - plain.mid)) < 1 && Math.abs(flipped.back - 0.3) < 0.001, JSON.stringify([plain, flipped]));
    await p.screenshot({ path: 'shots/apkart_spogulis.png' });
    await p.click('.zoom-box .zoom-done');
    await p.click(`${first} .zoom-toggle`);
    await p.click('.zoom-box [data-row=size] [data-step="1"]');
    await p.click('.zoom-box [data-row=size] [data-step="1"]');
    const wide = (await view2())[0];
    await p.click('.zoom-box .zoom-keep');
    await p.waitForTimeout(300);
    const kept = await view2();
    check('„nemainīt loga izmēru”: logs paliek, skats palielinās', wide.win > kept[0].win * 1.2 && Math.abs(kept[0].win - kept[1].win) <= 2 && kept[0].w > wide.w * 0.9 && kept[0].w > kept[0].cw * 1.05, JSON.stringify([wide, kept]));
    await p.click('.zoom-box .zoom-done');
    const box2 = await (await p.$(`${first} canvas.view`)).boundingBox();
    await p.mouse.move(box2.x + box2.width / 2, box2.y + box2.height / 2); await p.mouse.down(); await p.mouse.move(box2.x + box2.width / 2 - 70, box2.y + box2.height / 2, { steps: 4 }); await p.mouse.up();
    await p.waitForTimeout(300);
    check('palielināto skatu pārbīda ar peli', (await view2())[0].x < kept[0].x - 10, JSON.stringify([kept[0], (await view2())[0]]));
    const testMode = await p.evaluate(() => {
      const [a] = [...window.__sh].sort((x, y) => x.index - y.index);
      return a.state;
    });
    await p.evaluate(() => { const [a] = [...window.__sh].sort((x, y) => x.index - y.index); if (a.state !== 'ready') a.state = 'ready'; a._toggleArm(); a.addMask(); });
    check('testa režīmā laukumu var mainīt un noņemt', await p.evaluate(() => { const [a] = [...window.__sh].sort((x, y) => x.index - y.index); return a.state === 'armed' && a._editable && a.masks.length === 1; }), testMode);
    await p.evaluate(() => { const [a] = [...window.__sh].sort((x, y) => x.index - y.index); a._setMasks([]); a._toggleArm(); });
    check('bez JS kļūdām (tuvinājums)', !p.errs.length, p.errs.join());

    p = await open(b, { two: true });
    const lasers = () => p.evaluate(() => [...window.__sh].sort((a, c) => a.index - c.index).map((s) => ({ c: s.settings.colorMode, masks: s._cameraMasks().length })));
    await p.evaluate(() => { const [a] = [...window.__sh].sort((x, y) => x.index - y.index); a.addMask(); });
    let lz = await lasers();
    check('viena krāsa visiem: izslēgtais laukums kopējs', lz[0].masks === 1 && lz[1].masks === 1, JSON.stringify(lz));
    await p.evaluate(() => { const s = [...window.__sh].sort((a, c) => a.index - c.index)[1].laserSelect; s.value = 'green'; s.dispatchEvent(new Event('change')); });
    lz = await lasers();
    check('sava krāsa: otrajam zaļš, pirmā laukums viņu neietekmē', lz[0].c === 'red' && lz[1].c === 'green' && lz[0].masks === 1 && lz[1].masks === 0, JSON.stringify(lz));
    // Laukums ir pirmā mērķa vidū; pirms šaušanas to noņem.
    await p.evaluate(() => { const [a] = [...window.__sh].sort((x, y) => x.index - y.index); a._setMasks([]); });
    await p.evaluate(() => window.__sh.forEach((s) => { s.shotCount = 99; }));
    await live(p);
    await shot(p, 105, 148.5, RED, 1);
    await shot(p, 105, 148.5, '#30ff30', 0);
    s = await shots(p);
    check('svešas krāsas punktu neskaita', s[0].length === 0 && s[1].length === 0, JSON.stringify(s));
    await shot(p, 105, 148.5, RED, 0);
    await shot(p, 105, 148.5, '#30ff30', 1);
    s = await shots(p);
    check('katram skaita savas krāsas punktu', s[0].length === 1 && s[1].length === 1, JSON.stringify(s));
    check('bez JS kļūdām (krāsas)', !p.errs.length, p.errs.join());

    p = await open(b, { around: true, prof: 'ir' });
    check('IR kamerai krāsas izvēles nav', await p.$eval('.shooter .laser-field', (e) => e.classList.contains('hidden')));
    // Zināmā kļūda K2: bez manuālas ekspozīcijas IR punktus neieskaita ar noklusējuma 80 %.
    await p.evaluate(() => { const e = document.querySelector('#exposure'); e.value = 100; e.dispatchEvent(new Event('input')); });
    await p.waitForTimeout(500);
    await live(p);
    await shot(p, -150, 150, '#fff');
    await shot(p, 105, 148.5, '#fff');
    s = (await shots(p))[0];
    check('IR: garām un centrā', s.length === 2 && !s[0].score && s[1].score === 10, JSON.stringify(s));
  } finally { await b.close(); }
})().catch((e) => { console.log("KĻŪDA", e.stack); process.exit(1); });
