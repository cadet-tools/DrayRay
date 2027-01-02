// Nodarbības uzdevums (09-02): vairāki vingrinājumi pēc kārtas, katrs savā tempā vai visi kopā.
// IMITĒTA kamera un imitēts starpnieks; ar īstu lāzeru, kameru un telefonu tas NAV pārbaudīts.
// Lietojums: node uzdevums.cjs <ports> logika|sagatavosana|temps|lapas|duelis|kopa|rinda|ekrans|telefons
const L = require('./lib.cjs');
const relaySim = require('./relaysim.cjs');
const [port, grp] = process.argv.slice(2);
const URL = `http://127.0.0.1:${port}/`;
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} uzdevums | ${grp} | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

const NAMES = ['Anna Kalna', 'Juris Ozols', 'Marta Liepa', 'Edgars Bērziņš'];
const PLACES = [0, 1, 2, 3].map((i) => ({ x: 20 + i * 315, y: 60, w: 290 }));
const own = (k, shots) => ({ k, ex: 'custom', shots });
const DUEL = { k: 'kduelis', ex: 'duel-precision' }, SPEED = { k: 'katrums', ex: 'speed' };
const COURSE = { k: 'ktrase1', ex: 'mix', link: { id: 's-test-2', rev: 1, name: 'Trīs stacijas', exercise: 'mix', shots: 5, mix: { order: 'course', penalty: 5, parts: [1, 1, 1].map((shots) => ({ exercise: 'custom', shots, seconds: null })) } } };

async function open(b, { steps = [], n = 2, pace = 'own', vp = { width: 1366, height: 768 }, extra = {}, hook, sheets, go = true } = {}) {
  const c = await L.ctx(b, vp);
  await hook?.(c);
  await c.addInitScript(([plan, count, names, more]) => {
    if (localStorage.dryray_settings_v1) return;
    localStorage.dryray_settings_v1 = JSON.stringify({ role: 'instructor', setup: { shooterCount: count, names, plan } });
    for (const k in more) localStorage[k] = JSON.stringify(more[k]);
  }, [{ on: !!steps.length, pace, steps }, n, NAMES.slice(0, n), extra]);
  const p = await c.newPage();
  p.setDefaultTimeout(25000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(`${URL}#/nodarbiba`);
  if (!go) { await p.waitForSelector('#planPick'); return p; }
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await load(p, sheets || L.sheets.slice(0, n));
  await L.start(p);
  await allPhase(p, /Gatavs/);
  return p;
}
const load = async (p, sheets) => { await p.evaluate(([u, pos]) => window.__sim.load(u, pos), [sheets, PLACES.slice(0, sheets.length)]); await p.waitForTimeout(400); };
const allPhase = (p, re) => p.waitForFunction((r) => { const l = [...document.querySelectorAll('.phase')]; return l.length && l.every((x) => new RegExp(r).test(x.textContent)); }, re.source);
const lane = (p, i) => p.evaluate((k) => {
  const s = document.querySelectorAll('.shooter')[k], b = s.querySelector('.start');
  return { phase: s.querySelector('.phase').textContent, at: s.querySelector('.task-at').textContent, warn: s.querySelector('.task-at').classList.contains('warn'), strip: [...s.querySelectorAll('.stp i')].map((x) => x.className || '-').join(), btn: b.textContent, off: b.disabled };
}, i);
const until = (p, i, re) => p.waitForFunction(([k, r]) => new RegExp(r).test(document.querySelectorAll('.shooter')[k].querySelector('.start').textContent), [i, re.source]);
const press = (p, i) => p.locator('.shooter').nth(i).locator('.start').click();
const live = async (p, i) => { await p.waitForFunction((k) => /Šauj/.test(document.querySelectorAll('.phase')[k].textContent), i); await p.waitForTimeout(900); };
// Šāvieni pēc kārtas; lanes: kuros mērķos, off: nobīde no centra, mm.
const fire = async (p, lanes, n, off = () => 0) => { for (let k = 0; k < n; k++) for (const i of lanes) { await p.evaluate(([t, x]) => window.__sim.shot(t, 105 + x, 151.5), [i, 9 * k - 9 + off(i)]); await p.waitForTimeout(450); } };
const series = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_scoreboard_v1') || '[]'));
const noErrors = (p) => ok('bez JavaScript kļūdām', !p.errs.length, p.errs);
const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

const PEOPLE = [['a', 'Anna', 'Kalna'], ['j', 'Juris', 'Ozols'], ['m', 'Marta', 'Liepa']];
const lesson = (size, steps) => ({
  dryray_people_v1: { list: PEOPLE.map(([id, name, surname]) => ({ id, name, surname, values: {}, time: 1, approved: true, manual: true })) },
  dryray_lesson_v1: { secret: 'A'.repeat(43), started: 1000, open: true, code: '', codeAt: 0 },
  dryray_queue_v1: { size, series: steps, passes: 1, queue: PEOPLE.slice(size).map((x) => x[0]), lanes: PEOPLE.slice(0, size).map(([id]) => ({ id, stage: 'ready', series: 0 })), done: {}, moved: {}, more: {} }
});

const G = {
  async logika(b) {
    const p = await open(b, { go: false });
    const r = await p.evaluate(async () => {
      const { planStandings } = await import('/src/plan/points.js');
      const { cleanPlan, queueFor } = await import('/src/plan/model.js');
      const rec = (who, step, scores, time, out) => ({ who, name: who, position: 1, step, scores, time, ...(out ? { out } : {}) });
      const list = [rec('a', 'x', [10, 9], 5), rec('b', 'x', [10, 10], 9), rec('c', 'x', [9, 10], 4), rec('a', 'y', [8], 3, { key: [3], show: { seconds: 3 } }), rec('b', 'y', [10], 6, { key: [6], show: { seconds: 6 } })];
      const s = planStandings(list, ['x', 'y'], 3);
      const again = planStandings([...list, rec('a', 'x', [10, 10], 1)], ['x', 'y'], 3);
      const tie = planStandings([rec('a', 'x', [5], 2), rec('b', 'x', [5], 2)], ['x'], 2);
      return { s: s.rows.map((x) => [x.who, x.place, x.total, x.cells.map((c) => c?.place ?? 0).join('/')].join(' ')), open: s.open, again: again.rows[0].who + again.rows[0].total, tie: tie.rows.map((x) => x.place).join(), tieOpen: tie.open,
        clean: cleanPlan({ on: true, pace: 'nav', steps: [{ k: 'a b', ex: 'p5' }, { ex: 'nav-tada' }, { k: 'ok1', ex: 'speed' }, 7] }), queue: queueFor({ series: 1, passes: 1, stay: 1 }, 5) };
    });
    ok('vietas katrā vingrinājumā: punkti, vienādiem laiks; laika vingrinājumā ātrākais', r.s.join() === 'b 1 5 1/2,a 2 4 3/1,c 3 2 2/0', r.s);
    ok('kamēr kāds nav pabeidzis, rezultāts ir starprezultāts', r.open === true && r.tieOpen === false, r);
    ok('atkārtotam vingrinājumam ieskaita pēdējo', r.again === 'a6', r.again);
    ok('pilnīgi vienādiem tā pati vieta', r.tie === '1,1', r.tie);
    ok('bojātus soļus izmet, temps pēc noklusējuma katram savs', r.clean.pace === 'own' && r.clean.steps.every((x) => ['p5', 'speed'].includes(x.ex)), r.clean);
    ok('dalībnieks pozīcijā paliek uz visu uzdevumu', r.queue.series * r.queue.passes === 5, r.queue);
    noErrors(p);
  },

  async sagatavosana(b) {
    for (const vp of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
      const w = vp.width, p = await open(b, { go: false, vp });
      await p.waitForSelector('#prepExList [data-ex=p5]');
      ok(`${w}: pēc noklusējuma viens vingrinājums, kā līdz šim`, await p.locator('#planPick [data-v=one][aria-pressed=true]').count() === 1 && await p.isHidden('#planView') && await p.isVisible('#prepExList [data-ex=p5]'));
      await p.click('#planPick [data-v=task]');
      ok(`${w}: tukšu uzdevumu nevar turpināt`, await p.isVisible('#planView') && await p.isDisabled('#nextBtn'));
      for (const ex of ['p5', 'duel-precision']) {
        await p.locator('.plan-add button').nth(ex === 'p5' ? 0 : 1).click();
        await p.click(`.plan-dlg [data-ex="${ex}"]`);
        if (ex !== 'p5') await p.locator('dialog.drill-dialog button.go').click(); // duelim apstiprina noteikumus
        await p.waitForFunction((n) => document.querySelectorAll('.plan-list > li').length === n, ex === 'p5' ? 1 : 2);
      }
      const rows = () => p.$$eval('.plan-list > li', (l) => l.map((x) => x.querySelector('.plan-what b').textContent));
      ok(`${w}: divi vingrinājumi sarakstā`, (await rows()).join() === 'Precizitāte 5,Precizitātes duelis' && await p.isEnabled('#nextBtn'), await rows());
      await p.locator('.plan-list > li').nth(1).locator('.plan-tools button').first().click();
      ok(`${w}: secību var mainīt`, (await rows())[0] === 'Precizitātes duelis');
      ok(`${w}: ietilpst ekrānā`, await fits(p));
      await p.click('#planSave'); await p.fill('#planName', 'Vakara uzdevums'); await p.click('.plan-save button[type=submit]');
      await p.waitForFunction(() => (localStorage.getItem('dryray_tasks_v1') || '').includes('Vakara uzdevums'));
      if (await p.locator('.plan-dlg').count()) await p.keyboard.press('Escape');
      await p.reload(); await p.waitForSelector('.plan-list > li');
      ok(`${w}: saraksts un saglabātais uzdevums paliek pēc pārlādes`, (await rows()).length === 2);
      await p.click('#planPick [data-v=one]');
      ok(`${w}: viena vingrinājuma izvēle atpakaļ`, await p.isHidden('#planView') && await p.isVisible('#prepExList [data-ex=p5]'));
      noErrors(p);
      await p.context().close();
    }
  },

  async temps(b) {
    const p = await open(b, { steps: [own('kpirmais', 2), own('kotrais', 3)] });
    let a = await lane(p, 0);
    ok('josliņa un vingrinājums katrā logā', a.strip === 'now,-' && /^1\/2 /.test(a.at) && a.btn === 'Sākt', a);
    await press(p, 0); await live(p, 0); await fire(p, [0], 2);
    await until(p, 0, /Tālāk/);
    a = await lane(p, 0);
    const c = await lane(p, 1);
    ok('pabeidzis: nākamais poga, otrs dalībnieks netraucēts', /^Tālāk: 2\. /.test(a.btn) && a.strip === 'done,nx' && c.btn === 'Sākt' && c.strip === 'now,-', [a, c]);
    await press(p, 0); await live(p, 0);
    a = await lane(p, 0);
    ok('nākamais vingrinājums ar savu šāvienu skaitu', /0\/3/.test(a.phase) && a.strip === 'done,now', a);
    await press(p, 1); await live(p, 1);
    await fire(p, [0, 1], 2); await fire(p, [0], 1, () => 18);
    await until(p, 0, /pabeigts/); await until(p, 1, /Tālāk/);
    const list = await series(p);
    ok('sērijas ierakstītas pa vingrinājumiem', list.map((x) => `${x.name[0]}:${x.step}:${x.scores.length}`).sort().join() === 'A:kotrais:3,A:kpirmais:2,J:kpirmais:2', list);
    a = await lane(p, 0);
    ok('pabeigtam nav ko sākt', a.off && a.strip === 'done,done', a);
    noErrors(p);
  },

  async lapas(b) {
    const p = await open(b, { n: 1, steps: [own('kpirmais', 1), COURSE] });
    // Vienīgajam logam ir kopīgās pogas.
    const main = (re) => p.waitForFunction((r) => new RegExp(r).test(document.querySelector('#startAllBtn').textContent), re.source);
    await p.click('#startAllBtn'); await live(p, 0); await fire(p, [0], 1);
    await main(/Tālāk: 2/);
    let a = await lane(p, 0);
    ok('pirms nākamā vingrinājuma norāda lapas', a.warn && /Nomaini lapu/.test(a.at), a);
    await p.click('#startAllBtn');
    await p.waitForFunction(() => /neredz/.test(document.querySelector('.phase').textContent));
    a = await lane(p, 0);
    ok('kamēr mērķu nav, sēriju nesāk', a.strip === 'done,now' && !/Šauj/.test(a.phase), a);
    await load(p, L.sheets.slice(0, 3));
    await allPhase(p, /Gatavs/);
    await p.click('#startAllBtn'); await live(p, 0);
    for (const i of [0, 1, 2]) { await p.evaluate((t) => window.__sim.shot(t, 105, 148.5), i); await p.waitForTimeout(500); }
    await main(/pabeigts/);
    const last = (await series(p)).at(-1), rec = await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1')).list.map((x) => x.exercise));
    ok('trase trijos mērķos ieskaitīta ar laiku', last.step === 'ktrase1' && last.scores.length === 3 && last.out.show.seconds > 0, last);
    ok('vēsturē ir abi vingrinājumi', rec.length === 2 && rec.includes('mix') && rec.includes('custom'), rec);
    noErrors(p);
  },

  async duelis(b) {
    const p = await open(b, { n: 3, steps: [own('kpirmais', 1), DUEL, own('kotrais', 1)] });
    await press(p, 0); await live(p, 0); await fire(p, [0], 1);
    await until(p, 0, /Tālāk/);
    ok('kamēr pretinieka nav, piedāvā nākamo vingrinājumu', /^Tālāk: 3\. /.test((await lane(p, 0)).btn), await lane(p, 0));
    await press(p, 1); await live(p, 1); await fire(p, [1], 1);
    await until(p, 0, /Tālāk: 2\./);
    await press(p, 0);
    await p.waitForSelector('.drill-bar.cp');
    const bar = await p.evaluate(() => ({ strip: [...document.querySelectorAll('.drill-strip .stp i')].map((x) => x.className || '-').join(), h: document.querySelector('.drill-bar').offsetHeight, aside: document.querySelector('#app').dataset.aside }));
    ok('duelim viena josliņa un zema josla; trešais šauj savu', bar.strip === 'done,now,-' && bar.h <= 100 && bar.aside === '1', bar);
    await press(p, 2); await live(p, 2);
    await p.click('#drillStart'); await live(p, 0);
    await fire(p, [0], 5, () => -9); await fire(p, [1], 5, () => 20);
    await p.waitForSelector('#drillNext:not(.hidden)');
    ok('trešais dalībnieks dueļa laikā netraucēts', /Šauj! 0\/1/.test((await lane(p, 2)).phase), await lane(p, 2));
    const duel = (await series(p)).filter((x) => x.step === 'kduelis');
    ok('duelī uzvarētājs ir pirmais', duel.length === 2 && duel.find((x) => x.name.startsWith('Anna')).out.key[0] === 0 && duel.find((x) => x.name.startsWith('Juris')).out.key[0] === 2, duel);
    await p.click('#drillNext');
    await p.waitForSelector('.drill-bar', { state: 'hidden' });
    await p.waitForTimeout(400);
    ok('pēc dueļa katrs pie nākamā vingrinājuma', (await lane(p, 0)).strip === 'done,done,now' && (await lane(p, 1)).strip === 'done,done,now', [await lane(p, 0), await lane(p, 1)]);
    noErrors(p);
  },

  async kopa(b) {
    const p = await open(b, { pace: 'all', steps: [own('kpirmais', 1), DUEL] });
    await p.click('#startAllBtn'); await live(p, 0); await live(p, 1);
    await fire(p, [0], 1);
    await until(p, 0, /Gaida/);
    ok('visi kopā: pirmais gaida pārējos', (await lane(p, 0)).off, await lane(p, 0));
    await fire(p, [1], 1);
    await until(p, 1, /Tālāk: 2\./);
    await press(p, 1);
    await p.waitForSelector('#drillStart');
    ok('duelis atveras abiem', await p.textContent('#appTitle') === 'Precizitātes duelis');
    await p.click('#drillStart'); await live(p, 0);
    await fire(p, [0, 1], 5, (i) => (i ? 12 : -9));
    await p.waitForSelector('.drill-result, #drillAgain, .step-head');
    await p.waitForTimeout(600);
    ok('pēdējam vingrinājumam „Tālāk” nav', !(await p.locator('#stepNext').count()));
    noErrors(p);
  },

  async rinda(b) {
    const steps = [own('kpirmais', 1), own('kotrais', 1)];
    const p = await open(b, { steps, extra: lesson(2, 2) });
    await press(p, 0); await live(p, 0); await fire(p, [0], 1);
    await until(p, 0, /Tālāk/);
    const queue = () => p.evaluate(() => JSON.parse(localStorage.getItem('dryray_queue_v1')));
    ok('pēc pirmā vingrinājuma dalībnieks paliek pozīcijā', (await queue()).lanes[0]?.id === 'a', await queue());
    await press(p, 0); await live(p, 0); await fire(p, [0], 1);
    await p.waitForFunction(() => { const q = JSON.parse(localStorage.getItem('dryray_queue_v1')); return q.lanes[0]?.stage === 'leave' || q.lanes[0]?.id !== 'a'; });
    ok('pēc visa uzdevuma atbrīvo pozīciju', true);
    const [w] = await Promise.all([p.context().waitForEvent('page'), p.evaluate(() => { document.querySelector('#resBtn').click(); document.querySelector('#resOpen').click(); })]);
    await w.waitForSelector('.rs-plan table');
    const text = await w.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    ok('rezultātu ekrānā vingrinājumi, vietas, pozīcijas un nākamais', /1\. vieta/.test(text) && /Starprezultāts/.test(text) && /Marta Liepa/.test(text) && /1\/2/.test(text), text);
    await p.reload(); await p.waitForTimeout(500);
    const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_plan_run_v1')));
    ok('pēc pārlādes zināms, kas izpildīts', kept.done.a?.join() === 'kpirmais,kotrais', kept);
    noErrors(p);
  },

  async ekrans(b) {
    const steps = [own('kserija1', 5), SPEED, DUEL], rec = (who, step, x, sec) => ({ key: '1000', run: '1000', who, name: NAMES['ajm'.indexOf(who)], position: 1, step, time: 9, scores: [10], out: { key: [sec ? x : -x], show: sec ? { seconds: x } : { points: x } } });
    const list = [rec('a', 'kserija1', 47), rec('j', 'kserija1', 44), rec('a', 'katrums', 6.42, true), rec('j', 'katrums', 5.87, true), rec('m', 'kserija1', 45)];
    const p = await open(b, { go: false, steps, extra: { ...lesson(2, 3), dryray_scoreboard_v1: list, dryray_plan_run_v1: { key: '1000', done: { a: ['kserija1', 'katrums'], j: ['kserija1', 'katrums'], m: ['kserija1'] }, steps, pace: 'own' } } });
    const [w] = await Promise.all([p.context().waitForEvent('page'), p.evaluate(() => { document.querySelector('#resBtnSetup').click(); document.querySelector('#resOpen').click(); })]);
    for (const vp of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
      await w.setViewportSize(vp); await w.waitForSelector('.rs-plan table'); await w.waitForTimeout(600);
      const r = await w.evaluate(() => {
        const box = (n) => n.getBoundingClientRect(), side = document.querySelector('.rs-places'), t = document.querySelector('.rs-plan');
        const next = [...document.querySelectorAll('.rs-next li')].map((li) => ({ li: box(li), parts: [...li.querySelectorAll('.rs-no,.rs-who,.rs-task,em')].map(box) }));
        return { wide: document.documentElement.scrollWidth <= innerWidth + 1, apart: getComputedStyle(side.parentNode).gridTemplateColumns.split(' ').length < 2 || t.querySelector('table').getBoundingClientRect().right <= box(side).left + 1,
          next: next.length > 0 && next.every((n) => n.parts.length === 4 && n.parts.every((q) => q.top >= n.li.top - 1 && q.bottom <= n.li.bottom + 1)), rows: [...document.querySelectorAll('.rs-plan tbody tr')].map((x) => x.querySelector('.rs-who').textContent + x.querySelector('.rs-sum').textContent) };
      });
      ok(`${vp.width}: vietu punkti kopā`, r.rows.join() === '01Anna Kalna5,02Juris Ozols4,03Marta Liepa2', r.rows);
      ok(`${vp.width}: tabula un pozīcijas nepārklājas, „Nākamie” ietilpst rindā`, r.wide && r.apart && r.next, r);
    }
    noErrors(p);
  },

  async telefons(b) {
    const relay = relaySim();
    const hook = async (c) => {
      await c.route(/\/src\/connect\/config\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: "export const RELAY_URL = 'https://relay.test/exec';\nexport const ICE_SERVERS = [];" }));
      await c.route('https://relay.test/**', (r) => r.fulfill({ body: relay.post(r.request().postData()), contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
    };
    const p = await open(b, { hook, steps: [own('kpirmais', 2), SPEED] });
    await p.click('.shooter >> nth=0 >> .phone-link');
    await p.waitForSelector('#boardBody[data-step=waiting]');
    const c = await L.ctx(b, { width: 390, height: 844 }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    await hook(c);
    const tel = await c.newPage(); tel.errs = []; tel.on('pageerror', (e) => tel.errs.push(e.message));
    await tel.goto(await p.locator('#boardBody .conn-url').textContent());
    await tel.waitForSelector('#intro', { state: 'detached' });
    await tel.locator('.conn button.go').first().click();
    await p.waitForSelector('#boardBody[data-step=ask]'); await p.click('#boardBody button.go');
    await p.waitForSelector('#boardBody[data-step=connected]'); await p.keyboard.press('Escape');
    await press(p, 0); await live(p, 0); await fire(p, [0], 1);
    await tel.waitForSelector('.board-task');
    const r = await tel.evaluate(() => { const q = (s) => document.querySelector(s).getBoundingClientRect(), bar = q('.board-bar'), at = q('.board-task'); return { task: document.querySelector('.board-task').textContent, next: document.querySelector('.board-next').textContent, between: at.left >= q('.board-bar .conn-status').right && at.right <= q('.board-time').left, row: at.top >= bar.top - 1 && at.bottom <= bar.bottom + 1, h: bar.height }; });
    ok('vingrinājums starp statusu un laiku vienā rindā, blakus vārdam nākamais', /^1\/2 /.test(r.task) && r.next === 'Tālāk: Ātrums' && r.between && r.row && r.h < 40, r);
    ok('telefonā ietilpst platumā', await fits(tel));
    await fire(p, [0], 1, () => 18); await until(p, 0, /Tālāk/); await press(p, 0);
    await tel.waitForFunction(() => /^2\/2 Ātrums/.test(document.querySelector('.board-task')?.textContent));
    ok('telefons pāriet uz nākamo vingrinājumu', !(await tel.locator('.board-next').count()));
    noErrors(p); noErrors(tel);
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { ok('izpildīts līdz galam', false, e.stack.slice(0, 500)); } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
