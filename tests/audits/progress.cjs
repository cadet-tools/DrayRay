// Progresa līkne „Mans progress” (04-05): ko tajā rēķina, kad to nerāda, filtrs, dators un telefons, LV un EN.
// Sintētiski dati; tas nav fiziska lāzera tests. Lietojums: node progress.cjs <ports>
const path = require('path');
const fs = require('fs');
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} progress | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

const DAY = 86400000;
const noon = new Date(); noon.setHours(12, 0, 0, 0);
let id = 0;
const rec = (exercise, ago, scores, extra = {}) => ({ eventId: `e${id++}`, deviceId: 'd', time: noon.getTime() - ago * DAY, exercise, participant: 0, group: false, byTarget: true,
  total: scores.reduce((a, b) => a + b, 0), shots: scores.map((score) => ({ u: 0.5, v: 0.7, score, time: 1, ...extra.shot })), ...extra.rec });
const P5 = [[21, [7, 7, 7, 7, 8]], [19, [8, 8, 8, 8, 7]], [14, [8, 8, 8, 8, 6]], [12, [9, 8, 8, 8, 8]], [9, [9, 9, 9, 8, 9]], [7, [9, 9, 10, 9, 10]], [5, [8, 9, 9, 9, 8]], [0, [9, 9, 9, 9, 9]]];

(async () => {
  const b = await L.launch();
  try {
    fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
    const open = async (list, { lang = 'lv', width = 1366, height = 768, role = 'solo', hash = '#/progress' } = {}) => {
      const c = await L.ctx(b, { width, height }, width < 600 ? { hasTouch: true, isMobile: true } : {});
      await c.addInitScript(([l, r]) => { localStorage.setItem('dryray_lang', l); if (!localStorage.getItem('dryray_results_v1')) localStorage.setItem('dryray_results_v1', JSON.stringify({ deviceId: 'd', list: r, deleted: [] })); }, [lang, list]);
      const p = await c.newPage();
      p.setDefaultTimeout(20000);
      p.errs = [];
      p.on('pageerror', (e) => p.errs.push(String(e)));
      p.on('console', (m) => { if (m.type() === 'error' && /Nav teksta/.test(m.text())) p.errs.push(m.text()); });
      await p.goto(`http://127.0.0.1:${port}/${hash}`);
      await p.waitForSelector('.history', { state: 'attached' });
      await p.waitForSelector('#intro', { state: 'detached' });
      return p;
    };

    const calc = await open([]);
    const out = await calc.evaluate(async () => {
      const { curveOf, measureOf, valueOf, weekStats } = await import('/src/flow/progress.js');
      const r = (exercise, scores, times = [], time = 0) => ({ exercise, time, total: scores.reduce((a, x) => a + x, 0), shots: scores.map((score, i) => ({ u: 0.5 + i * 0.01, v: 0.7, score, time: times[i] ?? 1 })) });
      const at = (y, m, d) => new Date(y, m, d, 12).getTime();
      const w = (...times) => times.map((time) => ({ time, shots: [1, 2] }));
      const now = at(2026, 11, 31); // ceturtdiena
      return {
        measures: ['p5', 'custom', 'grouping', 'speed', 'signal', 'exam', 'streak', 'dots', 'mixed', 'free'].map(measureOf),
        speed: valueOf(r('speed', [9, 0, 9, 9, 9, 9], [1, 0.5, 0.5, 0.5, 0.5, 0.5])),
        speedOpen: valueOf(r('speed', [9, 9, 9])),
        signal: valueOf(r('signal', [9, 9, 9, 9, 9], [1, 0.8, 0.6, 0.8, 0.8])),
        signalMiss: valueOf(r('signal', [9, 0, 9, 9, 9])),
        mm: Math.round(valueOf(r('grouping', [9, 9, 9, 9, 9])) * 10) / 10,
        bestLow: curveOf([r('speed', [9, 9, 9, 9, 9], [3]), r('speed', [9, 9, 9, 9, 9], [1]), r('speed', [9, 9, 9, 9, 9], [2])]).best,
        bestHigh: curveOf([r('p3', [7, 7, 7]), r('p3', [9, 9, 9]), r('p3', [8, 8, 8])]).best,
        lengths: curveOf([r('p5', [9, 9, 9, 9, 9]), r('p5', [9, 9]), r('p5', [8, 8, 8, 8, 8])]).series.length,
        latest: curveOf([r('p3', [7, 7, 7]), r('p5', [9, 9, 9, 9, 9]), r('p5', [9, 9, 9, 9, 9]), r('p3', [8, 8, 8]), r('p10', Array(10).fill(9))]).series[0].r.exercise,
        weeks: weekStats(w(at(2026, 11, 7), at(2026, 11, 15), at(2026, 11, 20), at(2026, 11, 21), at(2026, 11, 29)), now),
        weeksNotYet: weekStats(w(at(2026, 11, 15), at(2026, 11, 22)), now).weeks,
        weeksGap: weekStats(w(at(2026, 11, 7), at(2026, 11, 15)), now).weeks,
        weeksDst: weekStats(w(at(2026, 9, 19), at(2026, 9, 26), at(2026, 10, 2)), at(2026, 10, 3)).weeks
      };
    });
    ok('mērs atbilst vingrinājumam', out.measures.join() === 'points,points,mm,seconds,seconds,points,,,,', out.measures);
    ok('ātrums: laiks līdz pēdējam trāpījumam, ar garāmšāvienu', Math.abs(out.speed - 3.5) < 1e-9, out.speed);
    ok('nepabeigtu ātruma sēriju un izlaistu signālu neskaita', out.speedOpen === null && out.signalMiss === null, out);
    ok('uz signālu: vidējais laiks', Math.abs(out.signal - 0.8) < 1e-9, out.signal);
    ok('grupēšana milimetros', out.mm === 7.4, out.mm);
    ok('rekords: laikam mazākais, punktiem lielākais', out.bestLow === 1 && out.bestHigh === 1, out);
    ok('pārtrauktu īsāku sēriju ar pilnām nesalīdzina', out.lengths === 2, out.lengths);
    ok('bez filtra: pēdējais vingrinājums ar divām sērijām', out.latest === 'p3', out.latest);
    ok('nedēļas pēc kārtas', out.weeks.weeks === 4 && out.weeks.series === 1 && out.weeks.shots === 2, out.weeks);
    ok('nedēļa vēl nav galā; pārtraukums; laika maiņa', out.weeksNotYet === 2 && out.weeksGap === 0 && out.weeksDst === 3, out);
    ok('bez sērijām nav ne līknes, ne nedēļu', await calc.locator('.chart-progress,.hist-week').count() === 0);
    await calc.context().close();

    const group = [rec('p5', 2, [10, 10, 10, 10, 10], { rec: { group: true, participant: 1 } })];
    const list = [...P5.map(([ago, s]) => rec('p5', ago, s)), rec('dots', 1, [1, 1, 1]), rec('grouping', 0, [9, 9, 9, 9, 9]), ...group].sort((x, y) => x.time - y.time);
    await Promise.all([['lv', 1366, 768], ['en', 390, 844], ['lv', 390, 844], ['en', 1366, 768]].map(async ([lang, width, height]) => {
      const p = await open(list, { lang, width, height });
      const n = `${lang} ${width}`;
      const caption = () => p.locator('.chart-progress figcaption').textContent();
      ok(`${n}: līkne ar visām paša sērijām`, await p.locator('.chart-progress .point').count() === 8, await caption());
      ok(`${n}: rekords ir paša, ne kopējā treniņa`, /Rekords 47|Record 47/.test(await p.locator('.chart-progress .value').textContent()));
      ok(`${n}: pēdējais rezultāts virsrakstā`, (await caption()).includes(lang === 'lv' ? '45 p.' : '45 pts'), await caption());
      const outside = await p.locator('.chart-progress svg').evaluate((s) => { const v = s.viewBox.baseVal; return [...s.querySelectorAll('text,circle')].filter((x) => { const q = x.getBBox(); return q.x < 0 || q.y < 0 || q.x + q.width > v.width || q.y + q.height > v.height; }).length; });
      ok(`${n}: paraksti neiziet ārpus zīmējuma`, outside === 0, outside);
      const px = await p.locator('.chart-progress .axis').first().evaluate((e) => e.getBoundingClientRect().height);
      ok(`${n}: asu cipari salasāmi`, px >= 13, px);
      await p.locator('.chart-progress .hit').nth(5).click();
      ok(`${n}: pieskāriens rāda sērijas vērtību`, (await p.locator('.chart-progress .chart-note').textContent()).includes('47'));
      const wide = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(`${n}: lapa nav platāka par ekrānu`, wide <= 0, wide);
      await p.screenshot({ path: path.join(__dirname, 'shots', `progress-${lang}-${width}.png`), fullPage: true });
      await p.selectOption('[data-filter=ex]', 'dots|3');
      ok(`${n}: vingrinājumam bez viena skaitļa līknes vietā skaidrojums`, await p.locator('.chart-progress').count() === 0 && await p.locator('.progress-none').count() === 1);
      await p.selectOption('[data-filter=ex]', 'grouping|5');
      ok(`${n}: ar vienu sēriju pasaka, kad līkne būs`, await p.locator('.chart-progress').count() === 0 && await p.locator('.progress-none').count() === 1);
      ok(`${n}: bez kļūdām`, !p.errs.length, p.errs);
      await p.context().close();
    }));

    const lead = await open(group, { role: 'instructor', hash: '#/rezultati' });
    ok('vadītāja rezultātos līknes nav: tur ir vairāki cilvēki', await lead.locator('.chart-progress,.hist-week').count() === 0);
    await lead.context().close();
  } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
