// Programmatūras audits ar IMITĒTU kameru un punktu. Lietojums: node suite.cjs <vārds> <ports> <grupa>
const L = require('./lib.cjs');
const [name, port, grp] = process.argv.slice(2);
const rec = (k, v) => console.log(`${name} | ${k} | ${typeof v === 'string' ? v : JSON.stringify(v)}`);
const cx = 105, cy = 148.5, step = 186 * 0.045;

async function open(b, { sheets = [0], pos = [{ x: 420, y: 20, w: 400 }], pre, n, cams, prof, vp } = {}) {
  const c = await L.ctx(b, vp);
  const p = await c.newPage();
  p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/#/iestatijumi`);
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate(async ([u, pos]) => {
    const { Shooter } = await import('/src/shooter.js');
    window.__sh = new Set();
    const up = Shooter.prototype.update;
    Shooter.prototype.update = function () { window.__sh.add(this); return up.call(this); };
    window.__osc = 0;
    const co = BaseAudioContext.prototype.createOscillator;
    BaseAudioContext.prototype.createOscillator = function () { window.__osc++; return co.call(this); };
    await window.__sim.load(u, pos);
  }, [sheets.map((i) => L.sheets[i]), pos]);
  if (pre) await p.evaluate(pre);
  await p.evaluate(([n, cams, prof]) => {
    const k = (s) => document.querySelector(s)?.click();
    if (n) k(`#shooterChooser [data-n="${n}"]`);
    if (cams) k(`#cameraChooser [data-n="${cams}"]`);
    if (prof) k(`#setupCamProfileSeg [data-p="${prof}"]`);
    k('#launchBtn');
  }, [n || 1, cams, prof]);
  return p;
}
const phases = (p) => p.$$eval('.phase', (e) => e.map((x) => x.textContent));
const ready = (p) => p.waitForFunction(() => [...document.querySelectorAll('.phase')].some((x) => /Gatavs/.test(x.textContent)), null, { timeout: 8000 }).catch(() => {});
const live = async (p) => { await p.click('#startAllBtn'); await p.waitForTimeout(3900); };
const shot = (p, dx, dy = 0, ms, r, c) => p.evaluate((a) => window.__sim.shot(...a), [0, cx + dx, cy + dy, ms, r, c]);
const shots = (p) => p.evaluate(() => [...window.__sh].map((s) => s.shots.map((q) => q.score)));

const G = {
  async score(b) {
    const p = await open(b); await ready(p);
    rec('kalibrācija', await phases(p));
    await p.screenshot({ path: `shots/${name}_ready1.png` });
    await live(p);
    for (const d of [0, 1.5, 2.5, 5.5]) await shot(p, d * step);
    rec('punkti, sagaidāms 10,9,8,5', await shots(p));
    await p.screenshot({ path: `shots/${name}_live1.png` });
    await shot(p, 0, 11 * step, 900);
    rec('0,9 s punkts ārpus gredzeniem, sagaidāms +1 ar 0', await shots(p));
    await p.waitForTimeout(400);
    rec('beigas', await phases(p));
    rec('katalogs', await p.$eval('.shot-catalog', (e) => e.innerText.replace(/\s+/g, ' ')));
    await p.screenshot({ path: `shots/${name}_done1.png` });
    rec('kataloga rindu pārbūves 1 s laikā rezultātu skatā', await p.evaluate(() => new Promise((r) => {
      let n = 0; new MutationObserver((m) => { n += m.some((x) => x.removedNodes.length) ? 1 : 0; }).observe(document.querySelector('.catalog-body'), { childList: true });
      setTimeout(() => r(n), 1000);
    })));
    rec('JS kļūdas', p.errs);
  },
  async bias(b) {
    const p = await open(b); await ready(p); await live(p);
    await p.evaluate(() => { [...window.__sh][0].shotCount = 99; });
    for (const r of [3, 6, 10, 14]) await shot(p, 0, 0, 130, r);
    const q = await p.evaluate(() => [...window.__sh][0].shots.map((s) => [((s.u - 0.5) * 186).toFixed(1), ((s.v - 273 / 372) * 186).toFixed(1), s.score]));
    rec('punkts tieši centrā; kļūda mm [x,y,punkti] rādiusam 3,6,10,14 px (1 px = 0,53 mm)', q);
  },
  async noise(b) {
    const p = await open(b); await ready(p); await live(p);
    await p.evaluate(() => { [...window.__sh][0].shotCount = 99; });
    await p.evaluate(async () => { const S = window.__sim; const q = S.mm(0, 105, 100); S.lamp = { x: q.x, y: q.y, w: 90, h: 90 }; await new Promise((r) => setTimeout(r, 200)); S.lamp = null; await new Promise((r) => setTimeout(r, 400)); });
    rec('liels gaišs laukums 47x47 mm (ne lāzers), sagaidāms 0 šāvienu', await shots(p));
    const n0 = (await shots(p))[0].length;
    const has = await p.evaluate(() => { const x = document.querySelector('#colorSeg [data-c="red"]'); if (x) x.click(); return !!x; });
    await shot(p, 2 * step, 0, 130, 5, '#30ff30');
    rec('filtrs "Sarkans", zaļš punkts, sagaidāms 0 jaunu', has ? (await shots(p))[0].length - n0 : 'filtra nav');
  },
  async cams(b) {
    let p = await open(b, { n: 4, cams: 3 }); await p.waitForTimeout(900);
    rec('4 šāvēji / 3 kameras: šāvēji uz kameras', await p.evaluate(() => { const m = new Map(); window.__sh.forEach((s) => m.set(s.camera, (m.get(s.camera) || 0) + 1)); return `${[...m.values()].join('+')}; atvērtas ${window.__sim.opened.length}`; }));
    rec('kameras bez iepriekšējas "Atļaut": deviceId pieprasījumos', await p.evaluate(() => window.__sim.opened.map((x) => /deviceId/.test(x))));
    p = await open(b, { pre: () => { window.__sim.deny = true; } }); await p.waitForTimeout(900);
    rec('liegta atļauja: statuss', await p.$eval('#appStatus', (e) => e.textContent) + ' / ' + (await phases(p)));
    p = await open(b); await ready(p);
    await p.evaluate(() => window.__sim.streams.forEach((s) => s.getTracks().forEach((t) => { t.stop(); t.dispatchEvent(new Event('ended')); })));
    await p.waitForTimeout(1500);
    rec('kamera atvienota darbības laikā: statuss', await p.$eval('#appStatus', (e) => e.textContent) + ' / ' + (await phases(p)));
  },
  async control(b) {
    const p = await open(b); await ready(p);
    await p.click('#startAllBtn'); await p.waitForTimeout(700);
    const o0 = await p.evaluate(() => window.__osc);
    if (await p.$('#stopAllBtn')) await p.click('#stopAllBtn'); else await p.evaluate(() => document.querySelector('.start').click());
    await p.waitForTimeout(200);
    const o1 = await p.evaluate(() => window.__osc); await p.waitForTimeout(3500);
    rec('atskaite atcelta: stāvoklis', await phases(p));
    rec('skaņas pēc atcelšanas (sagaidāms 0)', (await p.evaluate(() => window.__osc)) - o1);
    await p.click('#restartAllBtn').catch(() => {}); await p.waitForTimeout(300);
    await p.focus('#settingsToggle'); await p.keyboard.press('Space'); await p.waitForTimeout(400);
    rec('Atstarpe uz fokusētas pogas "Iestatījumi": panelis atvērts?', await p.evaluate(() => !document.querySelector('#settingsPanel').classList.contains('hidden')) + ', stāvoklis ' + (await phases(p)));
    await p.click('#restartAllBtn'); await p.waitForTimeout(3600);
    await p.click('#settingsToggle'); await p.waitForTimeout(300); await p.screenshot({ path: `shots/${name}_settings.png` });
    await p.evaluate(() => { const t = document.querySelector('#thr'); t.value = 180; t.dispatchEvent(new Event('input')); });
    await p.click('#backBtn'); await p.waitForTimeout(300);
    rec('atpakaļ uz izvēlni: kameras apturētas', await p.evaluate(() => window.__sim.streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended'))));
    rec('localStorage atslēgas', await p.evaluate(() => Object.keys(localStorage)));
    await p.evaluate(() => { document.querySelector('#launchBtn').click(); document.querySelector('#backBtn').click(); }); await p.waitForTimeout(1200);
    rec('ātri "Izvēlne" kameras startēšanas laikā: kamera palika ieslēgta?', await p.evaluate(() => window.__sim.streams.at(-1).getTracks().some((t) => t.readyState === 'live')));
    rec('JS kļūdas', p.errs);
  },
  async ir(b) {
    const p = await open(b, { prof: 'ir' }); await ready(p); await live(p);
    for (const d of [0, 1.5, 2.5]) await shot(p, d * step);
    rec('IR profils, punkti, sagaidāms 10,9,8', await shots(p));
    rec('IR statuss', await p.$eval('#appStatus', (e) => e.textContent));
    rec('p95 no gradienta 0..255 (īstā 95. procentile = 242)', await p.evaluate(async () => {
      const { analyzeRegionStats } = await import('/src/laser.js');
      const d = new ImageData(256, 10); for (let i = 0; i < 2560; i++) { d.data.fill(i % 256, i * 4, i * 4 + 3); d.data[i * 4 + 3] = 255; }
      const s = analyzeRegionStats(d, 256, 10, null); return { p90: s.p90, p95: s.p95 };
    }));
  }
};
(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { rec(`${grp} IZPILDES KĻŪDA`, e.message.slice(0, 300)); }
  await b.close();
})();
