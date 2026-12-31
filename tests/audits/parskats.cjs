// Pārskats PDF failam (09-03) vadītāja „Rezultātos” un „Mans progress”: saturs, filtri, īsts PDF, LV un EN, dators un telefons.
// Sintētiski dati; tas nav fiziska lāzera tests. Lietojums: node parskats.cjs <ports>
const path = require('path');
const fs = require('fs');
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} parskats | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const noon = new Date(); noon.setHours(12, 0, 0, 0);
let id = 0;
const rec = (exercise, ago, scores, extra = {}) => ({ eventId: `e${id++}`, deviceId: 'd', time: noon.getTime() - ago * 86400000 + id * 1000, exercise, participant: 0, group: false, byTarget: true,
  total: scores.reduce((a, b) => a + b, 0), shots: scores.map((score, i) => ({ u: 0.5 + (10 - score) * 0.03, v: 0.68 + i * 0.01, score, time: 1.5 })), ...extra });
const NAMES = ['Anna Bērziņa', 'Mārtiņš Kļaviņš', 'Ģirts Šķēle', '<b>Līga</b> Žagare'];
const lesson = NAMES.flatMap((name, i) => [1, 0].map((ago) => rec('p5', ago, [9, 8, 10, 9 - i, 7 + ago], { group: true, participant: i + 1, name, groupName: i < 3 ? '1. grupa' : '2. grupa' })));
const many = Array.from({ length: 80 }, (_, i) => rec('p5', i % 20, [8, 9, 7, 8, 9], { group: true, participant: 1, name: NAMES[0], groupName: '1. grupa' }));
const own = [rec('p5', 3, [9, 9, 8, 8, 7]), rec('p5', 1, [10, 9, 9, 9, 8]), rec('grouping', 0, [9, 9, 9, 8, 9]), rec('zones', 0, [5, 5, 4, 3, 5])];

(async () => {
  const b = await L.launch();
  try {
    fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
    const open = async (list, route, lang, width, height) => {
      const c = await L.ctx(b, { width, height }, width < 600 ? { hasTouch: true, isMobile: true } : {});
      await c.addInitScript(([l, r, role]) => {
        localStorage.setItem('dryray_lang', l);
        localStorage.setItem('dryray_results_v1', JSON.stringify({ deviceId: 'd', list: r, deleted: [] }));
        localStorage.setItem('dryray_settings_v1', JSON.stringify({ role, setup: {} }));
        // Drukas logs testā neatveras; pārskats paliek lapā, līdz pārlūks izraisa „afterprint”.
        window.print = () => { window.__prints = (window.__prints || 0) + 1; };
      }, [lang, list, route === 'rezultati' ? 'instructor' : 'solo']);
      const p = await c.newPage();
      p.setDefaultTimeout(15000);
      p.errs = [];
      p.on('pageerror', (e) => p.errs.push(String(e)));
      p.on('console', (m) => { if (m.type() === 'error' && /Nav teksta/.test(m.text())) p.errs.push(m.text()); });
      await p.goto(`http://127.0.0.1:${port}/#/${route}`);
      await p.waitForSelector('#intro', { state: 'detached' });
      await p.waitForSelector('.history', { state: 'attached' });
      return p;
    };
    const pages = (pdf) => (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    const rows = (p, n) => p.$$eval('#report table', (t, i) => [...t[i].tBodies[0].rows].map((r) => [...r.cells].map((c) => c.textContent)), n);

    for (const [lang, width, height] of [['lv', 1366, 768], ['en', 390, 844]]) {
      const p = await open(lesson, 'rezultati', lang, width, height);
      const title = await p.title();
      await p.click('#histPdf');
      ok(`${lang}: atver druku vienu reizi, faila nosaukumā ir datums`, await p.evaluate(() => window.__prints) === 1 && /^dryray-rezultati-\d{4}-\d\d-\d\d$/.test(await p.title()), await p.title());
      ok(`${lang}: ekrānā pārskatu nerāda`, !(await p.isVisible('#report')));
      const people = await rows(p, 0), series = await rows(p, 1);
      ok(`${lang}: visi dalībnieki, labākie pirmie, vārds kā teksts`, people.length === 4 && people[0][0].startsWith('Anna Bērziņa') && people.some((r) => r[0].startsWith('<b>Līga</b> Žagare')) && !(await p.$('#report td b')), people);
      ok(`${lang}: visas sērijas ar punktiem un laiku`, series.length === 8 && series.every((r) => / \/ 50$/.test(r[3]) && /^7[.,]50 s$/.test(r[4])), series);
      ok(`${lang}: katram dalībniekam viens mērķis ar pieciem trāpījumiem`, (await p.$$eval('#report figure', (f) => f.map((x) => x.querySelectorAll('.dt-shot').length))).join() === '5,5,5,5');
      const text = await p.$eval('#report', (e) => e.textContent);
      ok(`${lang}: valoda`, lang === 'lv' ? /Nodarbību rezultāti/.test(text) && /nav oficiāls/.test(text) : /Lesson results/.test(text) && !/Dalībniek|Sērij|Izkliede/.test(text));
      await p.emulateMedia({ media: 'print' });
      ok(`${lang}: drukā ir tikai pārskats`, await p.isVisible('#report') && !(await p.isVisible('#appbar')) && !(await p.isVisible('#info')));
      ok(`${lang}: lapa ir balta arī malās`, await p.evaluate(() => [document.documentElement, document.body].every((e) => getComputedStyle(e).colorScheme === 'light' && getComputedStyle(e).backgroundColor === 'rgb(255, 255, 255)')));
      await p.setViewportSize({ width: 690, height: 980 });
      ok(`${lang}: A4 platumā nekas nav nogriezts`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.screenshot({ path: path.join(__dirname, `shots/parskats-${lang}.png`), fullPage: true });
      await p.emulateMedia({ media: null });
      // Īstais PDF; pārlūks pēc tā pats izraisa „afterprint”.
      const file = path.join(__dirname, `shots/parskats-${lang}.pdf`);
      const pdf = await p.pdf({ path: file, format: 'A4', printBackground: true });
      ok(`${lang}: izveidojas PDF uz dažām lapām`, pages(pdf) >= 1 && pages(pdf) <= 3, pages(pdf));
      ok(`${lang}: pēc drukas viss kā iepriekš`, !(await p.$('#report')) && await p.title() === title && await p.isVisible('#histPdf'));
      ok(`${lang}: nav kļūdu`, !p.errs.length, p.errs);
      await p.context().close();
    }

    const f = await open(lesson, 'rezultati', 'lv', 1366, 768);
    await f.selectOption('[data-filter=group]', '2. grupa');
    await f.click('#histPdf');
    ok('pārskatā tikai atlasītais, un filtrs ir nosaukts', (await rows(f, 0)).length === 1 && (await rows(f, 1)).length === 2 && /2\. grupa/.test(await f.$eval('#report > p:nth-of-type(2)', (e) => e.textContent)));
    await f.context().close();

    const big = await open(many, 'rezultati', 'lv', 1366, 768);
    await big.click('#histPdf');
    const all = (await rows(big, 1)).length;
    const pdf = await big.pdf({ format: 'A4' });
    ok('garš saraksts sadalās vairākās lapās', pages(pdf) >= 3 && all === 80, [pages(pdf), all]);
    await big.context().close();

    const s = await open(own, 'progress', 'lv', 1366, 768);
    await s.click('#histPdf');
    ok('„Mans progress”: bez dalībnieku tabulas, labākā sērija katram vingrinājumam', (await s.$$('#report table')).length === 1 && (await s.$$('#report figure')).length === 3 && /^dryray-progress-/.test(await s.title()));
    ok('zonu lapai rāda tās zīmējumu', !!(await s.$('#report figure:last-child .dtarget:not(:has(.dt-paper))')));
    await s.context().close();
    const none = await open([], 'progress', 'lv', 390, 844);
    ok('bez sērijām pārskata nav', !(await none.$('#histPdf')));
  } catch (e) { bad++; console.log('KĻŪDA parskats | izpilde |', e.message.split('\n').slice(0, 5).join(' ')); } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
