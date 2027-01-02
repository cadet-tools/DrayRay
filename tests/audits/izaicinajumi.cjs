// Dienas izaicinājums (08-01) un pamatkurss (08-02) no lapas līdz ieskaitītai sērijai ar IMITĒTU kameru
// (nav fiziska lāzera tests). Lietojums: node izaicinajumi.cjs <ports> <grupa>: logika diena vingrinajums kurss skati
const path = require('path');
const fs = require('fs');
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const URL = `http://127.0.0.1:${port}/`;
const LIST = ['p5', 'grouping', 'timed', 'p10', 'speed', 'signal'];
// Diena (no 2026. gada 31. decembra), kurā izaicinājums ir dotais vingrinājums.
const dateFor = (ex) => { for (let i = 0; ; i++) { const n = Date.UTC(2026, 11, 31 + i) / 86400000; if (LIST[n % 6] === ex) return new Date(2026, 11, 31 + i, 12); } };
const key = (d, ago = 0) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ago); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
let id = 0;
const rec = (day, exercise, ago, scores) => ({ eventId: `e${id++}`, deviceId: 'd', time: day.getTime() - ago * 86400000, exercise, participant: 0, group: false, task: `day:${key(day, ago)}`, byTarget: true,
  total: scores.reduce((a, b) => a + b, 0), shots: scores.map((score) => ({ u: 0.5, v: 0.5, score, time: 1 })) });

async function open(b, { day = dateFor('p5'), list = [], route = '', lang = 'lv', width = 1366, height = 768, role = 'solo', keep = true, sim = true } = {}) {
  const c = await L.ctx(b, { width, height }, width < 600 ? { hasTouch: true, isMobile: true } : {});
  await c.addInitScript(([l, r, who, k]) => {
    if (localStorage.getItem('dryray_lang')) return;
    localStorage.setItem('dryray_lang', l);
    localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: who, setup: {} }));
    localStorage.setItem('dryray_results_v1', JSON.stringify({ deviceId: 'd', list: r, deleted: [] }));
    if (!k) localStorage.setItem('dryray_privacy_v1', JSON.stringify({ keepResults: false }));
  }, [lang, list, role, keep]);
  const p = await c.newPage();
  await p.clock.setFixedTime(day);
  p.setDefaultTimeout(20000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error' && /Nav teksta/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(`${URL}${route && `#/${route}`}`);
  await p.waitForSelector('#intro', { state: 'detached' });
  if (sim) await p.evaluate((u) => window.__sim.load(u, [{ x: 420, y: 20, w: 400 }]), [L.sheets[0]]);
  return p;
}
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const results = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1')).list);
const course = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_course_v1') || '{"lessons":{}}').lessons);
const shot = (p, dx = 0) => p.evaluate((x) => window.__sim.shot(0, 105 + x, 148.5), dx);
const safety = async (p) => { await p.waitForSelector('#safetyDlg[open]'); await p.click('#safetyOk'); };
const cv = (p) => p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
const noErrors = (p) => ok('nav JS kļūdu un trūkstošu tekstu', !p.errs.length, p.errs);
const toastWith = (p, k) => p.waitForSelector(`#toasts [data-key="${k}"]`, { state: 'attached' }).then(() => true, () => false);

// Individuāla sērija: gaida mērķi, sāk un izšauj n šāvienus.
const live = async (p) => {
  await p.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 30000 });
  await p.click('#soloStart');
  await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'train' && !document.querySelector('#trainPause').disabled);
  await p.waitForTimeout(400);
};
const series = async (p, n, dx = 0) => {
  await live(p);
  for (let i = 0; i < n; i++) await shot(p, dx);
  await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'result');
};
// Sērija, ko vada vingrinājuma josla (grupēšana, sērija ar laiku).
const drill = async (p, n) => {
  await p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
  await p.click('#drillStart');
  await p.waitForFunction(() => document.querySelector('.drill-message')?.dataset.phase === 'go');
  await p.waitForTimeout(350);
  for (let i = 0; i < n; i++) await shot(p, i * 3);
  await p.waitForSelector('#app[data-drill-done] #drillResult h2', { timeout: 40000 });
};

const G = {
  async logika(b) {
    const p = await open(b, { sim: false });
    const out = await p.evaluate(async () => {
      const d = await import('/src/challenge/daily.js');
      const { measureOf } = await import('/src/flow/progress.js');
      const { LESSONS, passes } = await import('/src/course/lessons.js');
      const at = (y, m, day, h = 12) => new Date(y, m, day, h);
      const seq = Array.from({ length: 12 }, (_, i) => d.challengeFor(at(2026, 11, 28 + i)));
      const r = (day, exercise, scores, n = 0) => ({ eventId: day + n, task: `day:${day}`, exercise, total: scores.reduce((a, x) => a + x, 0), shots: scores.map((score, i) => ({ u: 0.5 + i * 0.01, v: 0.5, score, time: 1 })) });
      const list = [r('2026-12-19', 'p5', [9, 9, 9, 9, 9]), r('2026-12-25', 'p5', [8, 8, 8, 8, 8]), r('2026-12-25', 'p5', [10, 10, 10, 10, 10], 1), { ...r('2026-12-26', 'p5', [10, 10, 10, 10, 10]), task: undefined }, r('2026-12-31', 'p5', [9, 9, 9, 8, 8])];
      const s = d.dayState(list, at(2026, 11, 31));
      return {
        seq, all: d.CHALLENGES, measured: d.CHALLENGES.every(measureOf),
        sameDay: d.challengeFor(at(2026, 11, 31, 0)) === d.challengeFor(at(2026, 11, 31, 23)), key: [d.dayKey(at(2026, 0, 5, 0)), d.dayKey(at(2026, 0, 5, 23))],
        s: [s.ex, s.today.value, s.last.value, s.best.value, s.earlier.length, s.count], future: d.dayState(list, at(2026, 11, 25)).earlier.length,
        lessons: LESSONS.map((l) => `${l.id}:${l.ex}:${l.shots || ''}:${l.series}`),
        pass: [passes('aim', 'mm', 900), passes('test', 'points', 10), passes('test', 'points', 69, { on: true, marks: { test: 70 } }), passes('test', 'points', 70, { on: true, marks: { test: 70 } }), passes('aim', 'mm', 41, { on: true, marks: { aim: 40 } }), passes('aim', 'mm', null, { on: true, marks: { aim: 40 } })]
      };
    });
    ok('uzdevumi iet pa kārtu un pēc sešām dienām atkārtojas, arī pāri gadu mijai', out.seq.slice(0, 6).join() === out.seq.slice(6).join() && new Set(out.seq).size === 6, out.seq);
    ok('testa saraksts sakrīt ar programmas sarakstu', out.all.join() === LIST.join(), out.all);
    ok('katram uzdevumam ir viens salīdzināms skaitlis', out.measured);
    ok('dienu nosaka vietējais laiks', out.sameDay && out.key.join() === '2026-01-05,2026-01-05', out.key);
    ok('dienā ieskaita pirmo; salīdzina ar iepriekšējo un labāko', out.s.join() === 'p5,43,40,45,2,3', out.s);
    ok('nākamās dienas agrākajos nerāda', out.future === 1, out.future);
    ok('astoņas nodarbības ar plānā noteiktajiem vingrinājumiem', out.lessons.join() === 'safety:free:3:1,stance:p5::1,grip:p5::1,aim:grouping::1,breath:grouping::1,trigger:p5::2,series:timed::1,test:p10::1', out.lessons);
    ok('sliekšņi izslēgti; ieslēgti strādā punktiem un izkliedei', out.pass.join() === 'true,true,false,true,false,false', out.pass);
    noErrors(p);
  },

  async diena(b) {
    const day = dateFor('p5');
    const p = await open(b, { day, list: [rec(day, 'p5', 6, [8, 8, 8, 8, 8]), rec(day, 'p5', 12, [9, 9, 9, 9, 9]), rec(day, 'p10', 3, Array(10).fill(9))] });
    ok('sākumā uzdevuma nosaukums, bez „Izstrādē”', await text(p, '#dailySub') === 'Precizitāte 5' && !(await p.$('#homeSolo .wip')), await text(p, '#dailySub'));
    await p.click('#homeSolo a[href="#/izaicinajums"]');
    ok('lapā šodienas uzdevums', await text(p, '.day-card h2') === 'Precizitāte 5' && !(await p.$('.day-result')));
    ok('tabulā tikai tā paša uzdevuma mēģinājumi, labākais iezīmēts', (await p.$$eval('.day-earlier tbody tr', (r) => r.map((x) => x.lastChild.textContent + (x.className ? '*' : '')))).join('|') === '40 p.|45 p. · labākais*', await text(p, '.day-earlier'));
    await cv(p);
    await p.click('#dayStart'); await safety(p);
    // Pārtraukta sērija dienas mēģinājumu neizlieto.
    await live(p); await shot(p); await shot(p);
    await p.click('#trainStop'); if (await p.isEnabled('#trainStop').catch(() => false) && await p.evaluate(() => document.querySelector('#app').dataset.view === 'train')) await p.click('#trainStop');
    await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'result');
    ok('pārtrauktu sēriju neieskaita', (await results(p)).filter((r) => r.task === `day:${key(day)}`).length === 0);
    await p.click('#resultAgain');
    await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'train' && !document.querySelector('#trainPause').disabled); await p.waitForTimeout(400);
    for (let i = 0; i < 5; i++) await shot(p);
    await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'result');
    ok('pilnu ieskaita ar paziņojumu', await toastWith(p, 'day.toastCounted'));
    // Otra pilna sērija ir treniņš.
    await p.click('#resultAgain');
    await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'train' && !document.querySelector('#trainPause').disabled); await p.waitForTimeout(400);
    for (let i = 0; i < 5; i++) await shot(p, 40);
    await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'result');
    ok('nākamā sērija ir treniņš', await toastWith(p, 'day.toastExtra'));
    const mine = (await results(p)).filter((r) => r.task === `day:${key(day)}`);
    ok('dienā ieskaitīts viens mēģinājums: pirmais pilnais', mine.length === 1 && mine[0].total === 50 && mine[0].exercise === 'p5', mine);
    ok('no rezultāta ved atpakaļ uz izaicinājumu', await text(p, '#resultOther') === 'Uz izaicinājumu' && await text(p, '#backLabel') === 'Uz izaicinājumu');
    await p.click('#resultOther');
    ok('lapā rezultāts un salīdzinājums ar iepriekšējo reizi', await text(p, '.day-result b') === '50 p.' && /Labāk nekā .*10 p\./.test(await text(p, '.day-up')), await text(p, '.day-card'));
    ok('izvēlētais vingrinājums nav mainīts', (await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_settings_v1')).solo?.exercise ?? 'p5')) === 'p5');
    await p.evaluate(() => { location.hash = ''; });
    ok('sākumā redzams rezultāts', await text(p, '#dailySub') === 'Izpildīts: 50 p.', await text(p, '#dailySub'));
    await p.evaluate(() => { location.hash = '#/progress'; });
    ok('vēsturē sērijai ir izaicinājuma nosaukums', /Dienas izaicinājums/.test(await text(p, '.hist-events')));
    // Parasts treniņš pēc izaicinājuma atkal ved uz vingrinājumiem.
    await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
    await p.click('#exList [data-ex=p3]'); await safety(p); await series(p, 3);
    ok('parastā treniņā saite ir uz vingrinājumiem un atzīmes nav', await text(p, '#resultOther') === 'Cits vingrinājums' && !(await results(p)).pop().task);
    noErrors(p);
    await p.context().close();

    const off = await open(b, { day, keep: false, route: 'izaicinajums' });
    ok('ar izslēgtu saglabāšanu to pasaka', /neieskaita/.test(await text(off, '#infoBody .status')));
    await off.click('#dayStart'); await safety(off); await series(off, 5);
    ok('neko nesaglabā un par to paziņo', await toastWith(off, 'day.toastOff') && !(await results(off)).length);
    noErrors(off);
  },

  // Izaicinājums, ko vada vingrinājuma josla.
  async vingrinajums(b) {
    const day = dateFor('grouping');
    const p = await open(b, { day, route: 'izaicinajums' });
    await p.click('#dayStart'); await safety(p); await drill(p, 5);
    const mine = (await results(p)).filter((r) => r.task === `day:${key(day)}`);
    ok('grupēšana ieskaitīta', mine.length === 1 && mine[0].exercise === 'grouping' && await toastWith(p, 'day.toastCounted'), mine);
    await p.click('#drillResult a[data-route=izaicinajums]');
    ok('rezultāts ir izkliede milimetros', /^\d+ mm$/.test(await text(p, '.day-result b')), await text(p, '.day-result b'));
    noErrors(p);
  },

  async kurss(b) {
    const p = await open(b);
    await cv(p);
    ok('sākumā nākamā nodarbība, bez „Izstrādē”', await text(p, '#courseSub') === '1. nodarbība no 8', await text(p, '#courseSub'));
    await p.click('#homeSolo a[href="#/pamatkurss"]');
    ok('astoņas nodarbības un melnraksta norāde', (await p.$$('.basic-list button')).length === 8 && /Melnraksts/.test(await text(p, '.basic .note')));
    const steps = async () => { // iziet apmācības soļus līdz galam
      for (let i = 0; i < 12 && await p.$('.basic .study'); i++) {
        for (const o of await p.$$('.study .course-option[data-ok]')) await o.click();
        for (const o of await p.$$('.study .course-item')) await o.click().catch(() => {});
        while (await p.$('.study .slide-nav button:last-child:not([disabled])')) await p.click('.study .slide-nav button:last-child');
        if (await p.$('.trg-range')) await L.squeeze(p);
        await p.click('.study .course-next');
      }
    };
    const finish = async (n, id, shoot, times = 1) => {
      if (n > 1) await p.click('.basic button:text-is("Nākamā nodarbība")');
      ok(`${n}. nodarbība atveras`, new RegExp(`^${n}\\. nodarbība`).test(await text(p, '.basic-head .hint')), await text(p, '.basic-head'));
      if (await p.$('[data-do=steps]')) { await p.click('[data-do=steps]'); await steps(); } else await p.click('[data-do=read]');
      ok(`${n}: skaidrojums izpildīts`, !!(await p.$('[data-part=read] .basic-mark[data-ok]')));
      if (n === 1) { await p.click('[data-do=quiz]'); await steps(); ok('1: uz jautājumiem atbildēts', /pareizi/.test(await text(p, '[data-part=task]'))); }
      const count = (await p.$$('.basic-checks input')).length;
      for (let i = 0; i < count; i++) await p.check(`.basic-checks li:nth-child(${i + 1}) input`);
      ok(`${n}: vēl nav pabeigta`, !(await p.$('.basic-done')));
      for (let i = 0; i < times; i++) {
        await p.click('[data-do=start]'); await safety(p); await shoot();
        await p.click(await p.isVisible('#resultOther') ? '#resultOther' : '#drillResult a[data-route=pamatkurss]');
      }
      ok(`${n}: pabeigta un saglabāta`, !!(await p.$('.basic-done')) && (await course(p))[id].done > 0, await text(p, '.basic-parts'));
    };
    await p.click('.basic-list [data-lesson=safety]');
    await finish(1, 'safety', () => series(p, 3));
    ok('brīvos šāvienus vēsturē neraksta', !(await results(p)).length);
    await finish(2, 'stance', () => series(p, 5));
    // Pārlāde progresu nepazaudē un atver to pašu nodarbību.
    await p.reload(); await p.waitForSelector('.basic-head');
    await p.evaluate((u) => window.__sim.load(u, [{ x: 420, y: 20, w: 400 }]), [L.sheets[0]]);
    ok('pēc pārlādes progress saglabāts', !!(await p.$('.basic-done')));
    await finish(3, 'grip', () => series(p, 5));
    await finish(4, 'aim', () => drill(p, 5));
    await finish(5, 'breath', () => drill(p, 5));
    await finish(6, 'trigger', () => series(p, 5), 2);
    await finish(7, 'series', () => drill(p, 5));
    await finish(8, 'test', () => series(p, 10));
    const tasks = (await results(p)).map((r) => `${r.task}:${r.exercise}`);
    ok('sērijas vēsturē ar nodarbības atzīmi', tasks.join() === 'course:stance:p5,course:grip:p5,course:aim:grouping,course:breath:grouping,course:trigger:p5,course:trigger:p5,course:series:timed,course:test:p10', tasks);
    await p.click('.basic-back');
    ok('sarakstā pabeigts 8 no 8', await text(p, '.basic-sum') === 'Pabeigts 8 no 8' && (await p.$$('.basic-list .basic-mark[data-ok]')).length === 8);
    await p.evaluate(() => { location.hash = '#/progress'; });
    ok('„Mans progress” rāda kursu', /Kursā pabeigts no 8/.test(await text(p, '.hist-week')) && await text(p, '.hist-week .hist-tile:last-child b') === '8', await text(p, '.hist-week'));
    await p.evaluate(() => { location.hash = ''; });
    ok('sākumā „Kurss iziets”', await text(p, '#courseSub') === 'Kurss iziets');
    noErrors(p);
  },

  async skati(b) {
    fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
    const day = dateFor('p5');
    const past = [rec(day, 'p5', 6, [8, 8, 8, 8, 8]), rec(day, 'p5', 12, [9, 9, 9, 9, 9]), rec(day, 'p5', 0, [9, 8, 9, 8, 9])];
    for (const [width, height] of [[1366, 768], [390, 844], [320, 640]]) for (const lang of ['lv', 'en']) {
      const p = await open(b, { day, list: past, lang, width, height, sim: false });
      const wide = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      // Ar peli pogas ir zemākas (dizaina mainīgais --btn-h); 44 px prasa pieskārienam.
      const small = async () => (width > 600 ? [] : p.$$eval('#infoBody button, #infoBody a.btn-link, #infoBody label', (l) => l.filter((x) => x.getClientRects().length && x.getBoundingClientRect().height < 43.5).map((x) => x.textContent)));
      const name = `${width} ${lang}`;
      const cut = await p.$$eval('#homeSolo .hex', (l) => l.filter((x) => [...x.children].some((k) => { const a = k.getBoundingClientRect(), c = x.getBoundingClientRect(); return a.width && (a.left < c.left - 1 || a.right > c.right + 1 || a.top < c.top - 1 || a.bottom > c.bottom + 1); })).map((x) => x.textContent.trim()));
      ok(`${name}: sākuma šūnās teksti ietilpst`, !cut.length, cut);
      await p.screenshot({ path: path.join(__dirname, `shots/08-sakums-${width}-${lang}.png`) });
      await p.evaluate(() => { location.hash = '#/izaicinajums'; }); await p.waitForSelector('.day-card');
      ok(`${name}: izaicinājums ietilpst, pogas pietiekami lielas`, await wide() <= 0 && !(await small()).length, [await wide(), await small()]);
      await p.screenshot({ path: path.join(__dirname, `shots/08-izaicinajums-${width}-${lang}.png`), fullPage: true });
      await p.evaluate(() => { location.hash = '#/pamatkurss'; }); await p.waitForSelector('.basic-list');
      ok(`${name}: kurss ietilpst, pogas pietiekami lielas`, await wide() <= 0 && !(await small()).length, [await wide(), await small()]);
      await p.screenshot({ path: path.join(__dirname, `shots/08-kurss-${width}-${lang}.png`), fullPage: true });
      const latvian = [];
      for (const l of ['safety', 'stance', 'grip', 'aim', 'breath', 'trigger', 'series', 'test']) {
        await p.click(`.basic-list [data-lesson=${l}]`);
        if (await wide() > 0 || (await small()).length) ok(`${name}: nodarbība ${l} ietilpst`, false, [await wide(), await small()]);
        if (lang === 'en' && /[āčēģīķļņšūž]/i.test(await text(p, '.basic'))) latvian.push(l);
        if (l === 'safety' || l === 'trigger') await p.screenshot({ path: path.join(__dirname, `shots/08-${l}-${width}-${lang}.png`), fullPage: true });
        if (l === 'aim') { // pārlūka „Atpakaļ” ved uz sarakstu
          await p.goBack(); await p.waitForSelector('.basic-list');
        } else await p.click('.basic-back');
      }
      ok(`${name}: visas nodarbības atveras${lang === 'en' ? ' un ir angliski' : ''}`, !latvian.length, latvian);
      noErrors(p);
      await p.context().close();
    }
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log('KĻŪDA', grp, '| izpilde |', e.message.split('\n').slice(0, 6).join(' ')); } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
