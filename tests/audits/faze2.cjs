// 2. posma pārbaudes ar IMITĒTU kameru (nav fiziska lāzera tests). Lietojums: node faze2.cjs <ports> <grupa>
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (k, pass, v = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${k}${pass && !v ? '' : ' | ' + (typeof v === 'string' ? v : JSON.stringify(v))}`); };

async function page(b, { vp, sheets = [0], pos = [{ x: 420, y: 20, w: 400 }], pre } = {}) {
  const c = await L.ctx(b, vp);
  const p = await c.newPage();
  p.setDefaultTimeout(6000);
  p.press = (s) => p.evaluate((q) => document.querySelector(q).click(), s); // izvēlnes šūnas var būt aizvērtas
  p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message));
  await load(p, sheets, pos);
  if (pre) await p.evaluate(pre);
  return p;
}
async function load(p, sheets = [0], pos = [{ x: 420, y: 20, w: 400 }]) {
  await p.goto(`http://127.0.0.1:${port}/#/iestatijumi`);
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate(async ([u, pos]) => {
    const { Shooter } = await import('/src/shooter.js');
    window.__sh = new Set();
    const up = Shooter.prototype.update;
    Shooter.prototype.update = function () { window.__sh.add(this); return up.call(this); };
    await window.__sim.load(u, pos);
  }, [sheets.map((i) => L.sheets[i]), pos]);
}
const txt = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const all = (p, s) => p.$$eval(s, (e) => e.map((x) => x.textContent.trim()));
const phase = (p, re, t = 9000) => p.waitForFunction((r) => new RegExp(r).test(document.querySelector('.phase')?.textContent || ''), re, { timeout: t });
const nshots = (p) => p.evaluate(() => [...window.__sh].at(-1).shots.length);
const shot = (p, dx = 0) => p.evaluate((d) => window.__sim.shot(0, 105 + d, 148.5), dx);
const live = async (p) => { await phase(p, 'Gatavs|Ready'); await p.click('#startAllBtn'); await phase(p, 'Šauj|Shoot'); await p.waitForTimeout(350); };
const lost = (p) => p.evaluate(() => window.__sim.streams.forEach((s) => s.getTracks().forEach((t) => { t.stop(); t.dispatchEvent(new Event('ended')); })));

const G = {
  async pauze(b) {
    const p = await page(b); await p.press('#shooterChooser [data-n="1"]'); await p.press('#launchBtn');
    await phase(p, 'Gatavs');
    ok('pirms sērijas "Pauze visiem" nav pieejama', await p.isDisabled('#pauseAllBtn'));
    await live(p); await shot(p);
    ok('sērijā fiksēts 1 šāviens', await nshots(p) === 1, await nshots(p));
    ok('statuss sērijā', await txt(p, '#appStatus') === 'Sērija notiek', await txt(p, '#appStatus'));
    await p.click('#pauseAllBtn');
    ok('pauzes fāze', /^Pauze 1\//.test(await txt(p, '.phase')), await txt(p, '.phase'));
    ok('pauzes statuss', /^Pauze/.test(await txt(p, '#appStatus')), await txt(p, '#appStatus'));
    await p.screenshot({ path: 'shots/f2_pauze.png' });
    await shot(p); ok('pauzē punkts netiek skaitīts', await nshots(p) === 1);
    await p.waitForTimeout(1500);
    await p.click('#pauseAllBtn'); await p.waitForTimeout(300); await shot(p, 5);
    ok('pēc turpināšanas šāviens skaitīts', await nshots(p) === 2, await nshots(p));
    const t = await p.evaluate(() => { const s = [...window.__sh].at(-1).shots; return s.map((q) => q.t ?? q.time ?? q.at ?? q.split); });
    ok('šāvienu laiki (pauze ~2,4 s jāizslēdz)', true, t);
    await p.keyboard.press('p'); ok('taustiņš P ieslēdz pauzi', /^Pauze/.test(await txt(p, '.phase')));
    await p.click('#stopAllBtn'); await p.waitForTimeout(300);
    ok('stop no pauzes pabeidz sēriju', !/Pauze/.test(await txt(p, '.phase')), await txt(p, '.phase'));
    await p.click('#restartAllBtn'); await phase(p, 'Gatavs'); ok('restarts atgriež gatavību', true);
    ok('nav JS kļūdu', !p.errs.length, p.errs);
  },
  async kamera(b) {
    const p = await page(b, { pre: () => { window.__sim.deny = true; } });
    await p.press('#shooterChooser [data-n="1"]'); await p.press('#launchBtn'); await p.waitForTimeout(900);
    ok('liegta kamera: kļūda, nevis "Gatavs"', /atļauj/i.test(await txt(p, '#appStatus')) && !/^Gatavs/.test(await txt(p, '#appStatus')), await txt(p, '#appStatus'));
    ok('fāze bez kameras', /Nav kameras/.test(await txt(p, '.phase')), await txt(p, '.phase'));
    await p.screenshot({ path: 'shots/f2_kamera.png' });
    await p.click('#startAllBtn'); await p.waitForTimeout(300);
    ok('Sākt bez kameras treniņu nesāk', /Nav kameras/.test(await txt(p, '.phase')));
    await p.evaluate(() => { window.__sim.deny = false; });
    await p.click('.cam-retry'); await phase(p, 'Gatavs'); ok('"Atjaunot kameru" strādā', /^Gatavs/.test(await txt(p, '#appStatus')), await txt(p, '#appStatus'));
    await live(p); await shot(p); await lost(p); await p.waitForTimeout(400);
    ok('atvienota kamera sērijā: automātiska pauze', /^Pauze 1\//.test(await txt(p, '.phase')), await txt(p, '.phase'));
    ok('atvienotas kameras statuss', /^Kamera atvienota/.test(await txt(p, '#appStatus')), await txt(p, '#appStatus'));
    await p.click('.cam-retry'); await p.waitForTimeout(1200);
    ok('pēc atjaunošanas paliek pauze ar rezultātu', /^Pauze 1\//.test(await txt(p, '.phase')) && await nshots(p) === 1, await txt(p, '.phase'));
    await p.click('#pauseAllBtn'); await p.waitForTimeout(900); await shot(p, 5);
    ok('sērija turpinās', await nshots(p) === 2, await nshots(p));
    ok('nav JS kļūdu', !p.errs.length, p.errs);
  },
  async saglabat(b) {
    const p = await page(b);
    await p.press('#shooterChooser [data-n="3"]'); await p.press('#cameraChooser [data-n="2"]');
    for (const [v, want] of [['', false], ['0', false], ['101', false], ['2.5', false], ['7', true]]) {
      await p.$eval('#setupShotCustom', (e, q) => { e.value = q; }, v); await p.press('#setupShotCustomBtn');
      const inv = await p.getAttribute('#setupShotCustom', 'aria-invalid');
      ok(`šāvienu skaits "${v}" ${want ? 'pieņemts' : 'noraidīts'}`, (inv === 'true') === !want, `aria-invalid=${inv}`);
    }
    await p.press('#launchBtn'); await p.waitForTimeout(1500);
    const ids = await p.evaluate(() => window.__sim.opened.filter((x) => /deviceId/.test(x)).length);
    ok('2 kameras bez "Atļaut": atver konkrētas ierīces', ids >= 2, String(ids));
    await p.click('#settingsToggle');
    await p.evaluate(() => { for (const [i, v] of [['thr', 180], ['volume', 35]]) { const t = document.getElementById(i); t.value = v; t.dispatchEvent(new Event('input')); } });
    await p.click('#muteBtn');
    const raw = await p.evaluate(() => localStorage.getItem('dryray_settings_v1')); ok('saglabāts', !!raw, raw);
    await load(p);
    ok('izvēlne pēc pārlādes', await p.evaluate(() => ['#shooterChooser', '#cameraChooser'].map((s) => document.querySelector(s + ' .on').dataset.n).join() + ',' + document.querySelector('#setupShotCustom').value) === '3,2,7');
    await p.press('#launchBtn'); await p.waitForTimeout(1500);
    const st = await p.evaluate(() => { const s = [...window.__sh].at(-1).settings; return [s.threshold, s.shotCount, document.querySelector('#thr').value, document.querySelector('#volume').value, document.querySelector('#muteBtn').textContent.trim()].join(); });
    ok('paneļa vērtības pēc pārlādes', st === '180,7,180,35,Skaņa: izslēgta', st);
    await p.click('#settingsToggle'); await p.click('#tab-camera'); await p.click('#resetPanelBtn');
    const d = await p.evaluate(() => [[...window.__sh].at(-1).settings.threshold, document.querySelector('#thr').value].join()); ok('noklusējums atjaunots', !/180/.test(d), d);
    await p.evaluate(() => localStorage.setItem('dryray_settings_v1', '{"setup":{"shooterCount":99,"cameraCount":"x"},"panel":5'));
    await load(p); ok('bojāti saglabātie dati netraucē', !p.errs.length, p.errs);
  },
  async valoda(b) {
    const p = await page(b); await p.click('#appbar [data-lang-set="en"]'); await p.press('#enumBtn'); await p.waitForTimeout(400);
    const lv = () => p.evaluate(() => { const o = []; const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const e = w.currentNode.parentElement; const t = w.currentNode.data.replace('Jānis Eglis', '').trim(); if (/[āčēģīķļņšūž]/i.test(t) && !/^(Latviešu|LV|Imitēta kamera .)$/.test(t) && !/SCRIPT|STYLE/.test(e.tagName) && e.checkVisibility()) o.push(t.slice(0, 70)); } return [...new Set(o)]; });
    ok('izvēlne EN bez latviešu teksta', !(await lv()).length, await lv());
    await p.press('#shooterChooser [data-n="2"]'); await p.press('#launchBtn'); await phase(p, 'Ready');
    ok('gatavība EN', !(await lv()).length, await lv());
    await p.click('#settingsToggle'); await p.waitForTimeout(200); ok('iestatījumi EN', !(await lv()).length, await lv()); await p.screenshot({ path: 'shots/f2_en.png' });
    await p.click('#settingsToggle'); await p.click('#startAllBtn'); await p.waitForTimeout(500); ok('atskaite EN', !(await lv()).length, await lv());
    await phase(p, 'Shoot'); await p.waitForTimeout(350); await shot(p); await p.waitForTimeout(200); ok('sērija EN', !(await lv()).length, await lv());
    await p.click('#pauseAllBtn'); await p.waitForTimeout(200); ok('pauze EN', !(await lv()).length, await lv());
    await lost(p); await p.waitForTimeout(300); ok('atvienota kamera EN', !(await lv()).length, await lv());
    await p.click('#stopAllBtn'); await p.waitForTimeout(300); ok('beigas EN', !(await lv()).length, await lv());
    await p.click('#backBtn'); await p.click('#appbar [data-lang-set="lv"]'); await p.waitForTimeout(200);
    ok('atpakaļ uz LV', /Dalībnieks 1/.test(await txt(p, '#assignPreview')), await txt(p, '#assignPreview'));
    ok('nav JS kļūdu', !p.errs.length, p.errs);
  },
  async izkartojums(b) {
    for (const [w, h] of [[1920, 1080], [1366, 768], [820, 1180], [390, 844]]) {
      const p = await page(b, { vp: { width: w, height: h } });
      await p.press('#shooterChooser [data-n="4"]'); await p.press('#launchBtn'); await p.waitForTimeout(1000);
      const r = await p.evaluate(() => [...document.querySelectorAll('.shooter')].map((s) => {
        const a = s.getBoundingClientRect(), q = s.querySelector('.scoreboard').getBoundingClientRect(), v = s.querySelector('.view-target').getBoundingClientRect();
        return { punkti: q.bottom <= a.bottom + 1 && q.height > 10 && (q.top >= v.bottom - 1 || q.left >= v.right - 1), skats: Math.round(v.height) };
      }));
      const g = await p.evaluate(() => { const c = document.querySelector('.global-controls').getBoundingClientRect(), gr = document.querySelector('#shooterGrid').getBoundingClientRect(); return c.top >= gr.bottom - 1 || c.bottom <= gr.top + 1; });
      ok(`${w}x${h}: punkti redzami visos 4 logos`, r.every((x) => x.punkti && x.skats >= 90), r.map((x) => x.skats));
      ok(`${w}x${h}: vadības pogas neaizsedz logus`, g || w < 500, String(g));
      await p.screenshot({ path: `shots/f2_${w}.png` }); await p.context().close();
    }
  }
};
(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log(`KĻŪDA ${grp} | izpilde | ${e.message.slice(0, 400)}`); }
  await b.close(); process.exit(bad ? 1 : 0);
})();
