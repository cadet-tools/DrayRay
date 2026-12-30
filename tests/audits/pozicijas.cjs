// Astoņas vienlaicīgas pozīcijas (F09): 8 dalībnieku logi, 8 pamatmērķi vienā IMITĒTAS kameras kadrā, atsevišķi
// rezultāti un agrāko iestatījumu saderība. Tas nav īstas kameras, lāzera vai veiktspējas tests. Lietojums: node pozicijas.cjs <ports>
const L = require('./lib.cjs');
const port = process.argv[2] || 8111;
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} pozīcijas | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

(async () => {
  const b = await L.launch();
  try {
    require('fs').mkdirSync(`${__dirname}/shots`, { recursive: true });
    // Drukas lapas Nr. 1–8 no paša ģeneratora.
    const gen = await (await L.ctx(b, { width: 1200, height: 900 })).newPage();
    await gen.goto(`http://127.0.0.1:${port}/targets/generator.html?t=rings&n=8`);
    await gen.locator('.sheet').nth(7).waitFor();
    await gen.addStyleTag({ content: '.bar{display:none}' });
    const sheets = [];
    for (let i = 0; i < 8; i++) sheets.push('data:image/png;base64,' + (await gen.locator('.sheet').nth(i).screenshot()).toString('base64'));
    await gen.context().close();

    const c = await L.ctx(b, { width: 1920, height: 1080 });
    const p = await c.newPage();
    p.setDefaultTimeout(40000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e)));
    await p.goto(`http://127.0.0.1:${port}/`);
    // Agrāks iestatījums ar diviem logiem paliek divi.
    await p.evaluate(() => localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'instructor', setup: { shooterCount: 2, names: ['Anna A', 'Bruno B'], windowTargets: [1, 0] } })));
    await p.reload();
    const old = await p.evaluate(async () => (await import('/src/storage.js')).cleanSaved(JSON.parse(localStorage.getItem('dryray_settings_v1'))).setup);
    ok('agrāki iestatījumi saglabājas', old.shooterCount === 2 && old.windowTargets.join() === '1,0', old);

    await p.evaluate(() => localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'instructor', setup: { shooterCount: 8, cameraCount: 1 } })));
    await p.reload();
    await L.enter(p);
    await L.pane(p, 'shooters');
    ok('var izvēlēties 1–8 pozīcijas', await p.locator('#shooterChooser button').count() === 8 && await p.locator('#shooterChooser [data-n="8"].on, #shooterChooser [data-n="8"][aria-pressed="true"]').count() === 1);
    await L.start(p);
    await p.waitForSelector('#shooterGrid .shooter >> nth=7');
    await p.waitForFunction(() => window.cv && window.cv.Mat);
    await p.evaluate(async (urls) => {
      const { Shooter } = await import('/src/shooter.js');
      const up = Shooter.prototype.update;
      window.__all = [];
      Shooter.prototype.update = function () { window.__all[this.index - 1] = this; return up.call(this); };
      // Četras lapas rindā, divas rindas.
      await window.__sim.load(urls, urls.map((_, i) => ({ x: 130 + (i % 4) * 260, y: 20 + Math.floor(i / 4) * 360, w: 220 })));
    }, sheets);
    await p.waitForFunction(() => window.__all.filter(Boolean).length === 8 && window.__all.every((s) => s.H), null, { timeout: 60000 }).catch(() => {});
    const found = await p.evaluate(() => window.__all.map((s) => [s.targetIndex + 1, !!s.H]));
    ok('viena kamera atrod visus 8 mērķus, katram logam savs', found.map((x) => x[0]).join() === '1,2,3,4,5,6,7,8' && found.every((x) => x[1]), found);

    const look = async (stage, needView) => {
      for (const [width, height] of [[1920, 1080], [1366, 768], [1024, 700], [390, 844]]) {
        await p.setViewportSize({ width, height });
        await p.waitForTimeout(500);
        const at = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, views: [...document.querySelectorAll('#shooterGrid .shooter')].map((s) => Math.round(s.querySelector('.view-target')?.getBoundingClientRect().height ?? -1)) }));
        ok(`${width} ${stage}: nav platāks par ekrānu${needView ? ' un katrā logā redz kameras skatu' : ''}`, at.wide <= 0 && (!needView || at.views.every((h) => h >= 80)), at);
        await p.screenshot({ path: `${__dirname}/shots/pozicijas_${stage}_${width}.png` });
      }
      await p.setViewportSize({ width: 1920, height: 1080 });
    };
    await look('pirms', true);

    // Katra loga šāvieni paliek tikai viņa rezultātā.
    const results = await p.evaluate(async () => {
      const R = await import('/src/results.js');
      const { boardOf } = await import('/src/flow/boards.js');
      // i-tais dalībnieks: pieci šāvieni ar atšķirīgu attālumu no centra.
      window.__all.forEach((s, i) => { for (let k = 0; k < 5; k++) s._registerShot(0.5 + i * 0.04, 0.734, performance.now() + k * 500); });
      const boards = window.__all.map((s) => boardOf(s));
      return { kept: R.listResults().map((r) => ({ n: r.participant, name: r.name, scores: r.shots.map((x) => x.score) })), boards: boards.map((x) => [x.n, x.name, x.count, x.total]), live: window.__all.map((s) => s.shots.map((x) => x.score)) };
    });
    ok('8 atsevišķi saglabāti rezultāti', results.kept.length === 8 && new Set(results.kept.map((r) => r.n)).size === 8 && new Set(results.kept.map((r) => r.name)).size === 8, results.kept);
    ok('katram saglabāti tikai viņa šāvieni', results.kept.every((r) => r.scores.join() === results.live[r.n - 1].join()), results);
    ok('telefona tāfelē tikai sava loga dati', results.boards.every((x, i) => x[0] === i + 1 && x[2] === 5 && x[3] === results.live[i].reduce((a, v) => a + v, 0)), results.boards);
    const colours = await p.locator('#shooterGrid .shooter').evaluateAll((list) => new Set(list.map((n) => n.style.getPropertyValue('--sh'))).size);
    ok('astoņas atšķirīgas logu krāsas', colours === 8, colours);
    await look('pec', false);
    ok('bez kļūdām', !errors.length, errors);
  } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
