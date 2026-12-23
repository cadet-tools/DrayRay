// 0.16.0 izglītības režīma testi. Uzdevumus risina tā kā skolēns: nolasa ekrānu un pieskaras, spiež peli vai taustiņus.
// Skārienekrāns ir pārlūka emulācija, nevis īsta tāfele vai telefons.
// Lietojums: node izglitiba.cjs <ports> <grupa>, grupas: logika rezims pieskariens tastatura stunda jautajumi pieejamiba ekrani
const L = require('./lib.cjs');
const axe = require('axe-core').source;
const [port, grp, part] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const IDS = ['add', 'coord', 'mean', 'react', 'quiz', 'memory'];

// Internets pilnībā izslēgts, kameras izsaukumus skaita: režīmam nav vajadzīgs ne viens, ne otrs.
async function open(b, { vp = { width: 1366, height: 768 }, touch = false, saved, lang, edu = true } = {}) {
  const c = await b.newContext({ viewport: vp, hasTouch: touch });
  const asked = [];
  await c.route((u) => u.hostname !== '127.0.0.1', (r) => { asked.push(r.request().url()); return r.abort(); });
  await c.addInitScript(([s, l, on]) => {
    window.__cam = 0;
    const md = navigator.mediaDevices;
    if (md) for (const f of ['getUserMedia', 'enumerateDevices']) { const old = md[f].bind(md); md[f] = (...a) => { window.__cam++; return old(...a); }; }
    if (sessionStorage.getItem('sakts')) return;
    sessionStorage.setItem('sakts', '1');
    if (s || on) localStorage.setItem('dryray_settings_v1', JSON.stringify({ ui: on ? { appMode: 'edu' } : {}, edu: s || {} }));
    if (l) localStorage.setItem('dryray_lang', l);
  }, [saved, lang, edu]);
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  p.asked = asked;
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/`);
  await p.waitForSelector('#setup:not(.hidden)');
  return p;
}
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const focus = (p) => p.evaluate(() => document.activeElement.id);
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);
const set = (p, o) => p.evaluate((x) => {
  const click = (id, attr, v) => v !== undefined && document.querySelector(`#${id} [data-${attr}="${v}"]`).click();
  click('eduTaskChooser', 'task', x.task); click('eduGroupChooser', 'n', x.groups); click('eduRoundChooser', 'n', x.rounds);
  click('eduLevelChooser', 'n', x.level); click('eduTimeChooser', 'n', x.time);
}, o);
const start = async (p, o) => { await set(p, o); await p.click('#eduGoBtn'); await p.waitForSelector('#edu:not(.hidden)'); };

// Nolasa ekrānu un atrod pareizo atbildi. wrong: apzināti nepareiza atbilde.
const solve = (p, wrong = false) => p.evaluate(async (wrong) => {
  const T = await import('/src/edu/tasks.js');
  const { QUESTIONS } = await import('/src/edu/questions.js');
  const kind = document.querySelector('#eduBoard').dataset.kind;
  const ask = document.querySelector('#eduAsk').textContent.replace(/−/g, '-');
  const n = (ask.match(/-?\d+/g) || []).map(Number);
  if (kind === 'target') {
    const banned = ask.match(/(\d+)\.\sgredzens ir aizliegts|Ring (\d+) is not/);
    const pr = { goal: n[0], taps: n[1], banned: banned ? Number(banned[1] || banned[2]) : 0, double: /dubult|double/.test(ask) };
    const rings = wrong ? Array(pr.taps).fill(pr.banned === 1 ? 2 : 1) : T.sumSolutions(pr, 1)[0];
    return { kind, rings };
  }
  const shift = (g) => (wrong ? { x: g.x === 4 ? 3 : 4, y: g.y } : g);
  if (kind === 'grid') {
    const labels = [...document.querySelectorAll('.grid-no:not(.left)')].map((t) => [Number(t.getAttribute('x')), t.textContent.replace('−', '-')]).filter((q) => q[1]);
    const [a, z] = [labels[0], labels.at(-1)], k = (z[0] - a[0]) / (z[1] - a[1]), min = Number(a[1]), line = !!document.querySelector('.grid-tick');
    const range = { min, max: Number(z[1]), line };
    const dots = [...document.querySelectorAll('.edu-dot.given')].map((d) => { const [x, y] = d.getAttribute('transform').match(/[\d.]+/g).map(Number); return { x: Math.round((x - 70) / k) + min, y: line ? 0 : Math.round((930 - y) / k) + min }; });
    let goal;
    if (dots.length) goal = { x: dots.reduce((s, q) => s + q.x, 0) / dots.length, y: dots.reduce((s, q) => s + q.y, 0) / dots.length };
    else if (n.length === 2) goal = { x: n[0], y: n[1] };
    else goal = { x: n[0] + n[2] * (/pa labi|right/.test(ask) ? 1 : -1), y: n[1] + n[3] * (/uz augšu|\bup\b/.test(ask) ? 1 : -1) };
    return { kind, goal: shift(goal), ...range };
  }
  if (kind === 'pair') {
    const m = [...document.querySelectorAll('.edu-pair .edu-key')].map((b) => {
      const g = [...b.querySelectorAll('.pair-dot')].map((c) => ({ x: (c.getAttribute('cx') - 100) / 92, y: (100 - c.getAttribute('cy')) / 92 }));
      return /izkliede|spread/.test(ask) ? T.spread(g) : T.offset(g);
    });
    return { kind, i: (m[0] < m[1] ? 0 : 1) ^ (wrong ? 1 : 0) };
  }
  if (kind === 'fields') {
    const raw = document.querySelector('#eduAsk').textContent;
    const it = Object.values(QUESTIONS).flat().find((q) => q.ask.includes(raw));
    const right = it ? [].concat(it.answers[0]) : [window.__right];
    const all = [...document.querySelectorAll('.edu-answer')].map((a) => right.includes(a.textContent));
    return { kind, i: all.findIndex((r) => r !== wrong) };
  }
  return { kind };
}, wrong);

const at = async (p, x, y) => { const r = await p.locator('.edu-canvas svg').boundingBox(); return [r.x + (x / 1000) * r.width, r.y + (y / 1000) * r.height]; };
const tapAt = async (p, x, y, touch) => { const q = await at(p, x, y); if (touch) await p.touchscreen.tap(...q); else await p.mouse.click(...q); };
const gridXY = (s) => { const k = 860 / (s.max - s.min); return [70 + (s.goal.x - s.min) * k, s.line ? 500 : 930 - (s.goal.y - s.min) * k]; };
const press = (p, sel, touch) => (touch ? p.tap(sel) : p.click(sel));

// Atbild vienu reizi (līdz „Pārbaudīt” ieskaitot).
async function answer(p, { wrong = false, touch = false } = {}) {
  const s = await solve(p, wrong);
  if (s.kind === 'target') {
    for (const [i, ring] of s.rings.entries()) { const r = 470 * (10.5 - ring) / 10, a = i + 0.6; await tapAt(p, 500 + r * Math.cos(a), 500 + r * Math.sin(a), touch); }
  } else if (s.kind === 'grid') await tapAt(p, ...gridXY(s), touch);
  else if (s.kind === 'pair' || s.kind === 'fields') await press(p, `.edu-key[data-i="${s.i}"]`, touch);
  else if (s.kind === 'react') { await press(p, '#eduMain', touch); await p.waitForSelector('.edu-key.go', { timeout: 15000 }); await press(p, '.edu-key.go', touch); return; }
  else if (s.kind === 'memory') {
    const seq = await watch(p, () => press(p, '#eduMain', touch));
    if (wrong) await press(p, `.edu-key[data-i="${(seq[0] + 1) % 4}"]`, touch);
    else for (const i of seq) await press(p, `.edu-key[data-i="${i}"]`, touch);
    return;
  }
  await press(p, '#eduMain', touch);
}
async function watch(p, begin) {
  await p.evaluate(() => {
    window.__seq = [];
    window.__mo = new MutationObserver((l) => l.forEach((m) => { if (m.target.classList.contains('lit') && !/\blit\b/.test(m.oldValue || '')) window.__seq.push(Number(m.target.dataset.i)); }));
    window.__mo.observe(document.querySelector('.edu-memory'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  });
  await begin();
  await p.waitForFunction(() => document.querySelector('.edu-memory .edu-key')?.getAttribute('aria-disabled') === 'false', null, { timeout: 15000 });
  return p.evaluate(() => { window.__mo.disconnect(); return window.__seq; });
}
const verdict = (p) => p.$eval('#eduVerdict', (e) => ({ kind: e.className.replace('status', '').trim(), text: e.textContent }));

const G = {
  // Uzdevumu ģeneratori un vērtēšana bez ekrāna: katrs līmenis simtiem reižu.
  async logika(b) {
    const p = await open(b);
    const r = await p.evaluate(async () => {
      const T = await import('/src/edu/tasks.js');
      const { QUESTIONS, parseOwn } = await import('/src/edu/questions.js');
      const { add, coord, mean, react, quiz, memory } = T.TASKS;
      const rnd = Math.random, many = (n, f) => Array.from({ length: n }, f), out = {};
      const val = (q, r) => (q.double && r >= 7 ? r * 2 : r);
      out.ring = [[0, 0], [0.099, 0], [0.101, 0], [0, -0.55], [0.999, 0], [1, 0], [0.8, 0.8]].map(([x, y]) => T.ringAt(x, y)).join();
      out.add = [1, 2, 3].map((l) => many(400, () => add.make(l, rnd)).filter((q) => {
        const sols = T.sumSolutions(q, 4);
        const max = [20, 30, 80][l - 1];
        return !(sols.length && q.goal <= max && sols.every((s) => s.length === q.taps && !s.includes(q.banned) && s.reduce((a, x) => a + val(q, x), 0) === q.goal)
          && add.check(q, sols[0].map((ring) => ({ ring }))) && (l === 2) === (q.banned > 0) && (l === 3) === q.double);
      }).length);
      // Padoms vienmēr ved pie atrisinājuma, arī no nejauša sākuma.
      out.hint = many(300, () => { const q = add.make(1 + Math.floor(rnd() * 3), rnd), first = { ring: 1 + Math.floor(rnd() * 10) }; if (first.ring === q.banned) return true;
        const can = T.sumSolutions({ ...q, goal: q.goal - val(q, first.ring), taps: q.taps - 1 }, 1).length > 0;
        return can === /\d/.test(add.hint(q, [first])); }).every(Boolean);
      out.coord = [1, 2, 3].map((l) => many(400, () => coord.make(l, rnd)).filter((q) => {
        const inside = (c) => [c.x, c.y].every((v) => Number.isInteger(v) && v >= q.min && v <= q.max);
        return !(inside(q.goal) && (!q.start || inside(q.start)) && coord.check(q, [{ ...q.goal }]) && !coord.check(q, [{ x: q.goal.y, y: q.goal.x }]) && (l !== 2 || q.goal.x < 0 || q.goal.y < 0));
      }).length);
      out.mean = [1, 2].map((l) => many(300, () => mean.make(l, rnd)).filter((q) => {
        const m = ['x', 'y'].map((k) => q.points.reduce((a, c) => a + c[k], 0) / q.points.length);
        return !(q.goal.x === m[0] && q.goal.y === m[1] && m.every(Number.isInteger) && !q.points.some((c) => c.x === m[0] && c.y === m[1]));
      }).length);
      const pairs = many(400, () => mean.make(3, rnd));
      const gap = (f) => Math.min(...pairs.map((q) => { const [a, c] = q.groups.map(f); return Math.max(a, c) / Math.min(a, c); }));
      out.pair = pairs.every((q) => { const f = q.by === 'spread' ? T.spread : T.offset; return f(q.groups[q.goal]) < f(q.groups[1 - q.goal]); });
      out.pairInside = pairs.every((q) => q.groups.flat().every((c) => Math.hypot(c.x, c.y) < 1));
      out.gap = [gap(T.spread), gap(T.offset)];
      const rs = many(300, () => react.make(3, rnd));
      out.react = rs.every((q) => q.wait >= 1500 && q.wait <= 4000 && q.cell >= 0 && q.cell < 9);
      out.quizData = Object.values(QUESTIONS).flat().filter((q) => {
        const lv = q.answers.map((a) => [].concat(a)[0]), en = q.answers.map((a) => [].concat(a).at(-1));
        return q.ask.length !== 2 || q.why.length !== 2 || q.answers.length !== 4 || new Set(lv).size !== 4 || new Set(en).size !== 4 || /[āčēģīķļņšūž]/i.test(q.ask[1] + q.why[1] + en.join(''));
      }).map((q) => q.ask[0]);
      const ctx = { shared: { own: null } }, first12 = many(12, () => quiz.make(1, rnd, ctx).item.ask[0]);
      out.noRepeat = new Set(first12).size === 12;
      out.quizCheck = many(200, () => quiz.make(2, rnd, { shared: {} })).every((q) => q.options.filter((_, i) => quiz.check(q, [i])).length === 1 && !quiz.dropped(q).some((i) => quiz.check(q, [i])) && quiz.dropped(q).length === 2);
      const c = {}, m1 = memory.make(1, rnd, c); memory.after(c, true, m1); const up = memory.make(1, rnd, c).seq.length; memory.after(c, false, m1);
      out.memory = [m1.seq.length, up, memory.make(1, rnd, c).seq.length].join();
      out.memorySeq = many(200, () => memory.make(3, rnd, { length: 9 })).every((q) => q.seq.length === 9 && q.seq.every((s, i) => s < 9 && s !== q.seq[i - 1]));
      out.own = parseOwn('Cik ir 2+2?; 4; 5; 3\n\nBez atbildes\nViena; a\nAtkārtota; a; a\nTab\tjā\tnē\nGari; 1; 2; 3; 4; 5\nBeigas; x; y;');
      return out;
    });
    ok('gredzena vērtība pēc vietas', r.ring === '10,10,9,5,1,0,0', r.ring);
    ok('U1: 1200 uzdevumiem ir risinājums, un robežas ievērotas', r.add.every((n) => n === 0), r.add);
    ok('U1: padoms saka tikai to, kas ved pie summas', r.hint);
    ok('U2: 1200 punkti ir tīklā, samainītas koordinātas neder', r.coord.every((n) => n === 0), r.coord);
    ok('U3: vidējais ir vesels skaitlis un sakrīt ar aprēķinu', r.mean.every((n) => n === 0), r.mean);
    ok('U3: grupu salīdzinājums ir pareizs un skaidri atšķirams', r.pair && r.pairInside && r.gap.every((g) => g > 1.5), r);
    ok('U4: gaidīšana 1,5–4 s, lauks no deviņiem', r.react);
    ok('U5: 36 jautājumi abās valodās ar 4 dažādām atbildēm', !r.quizData.length, r.quizData);
    ok('U5: 12 jautājumi pēc kārtas neatkārtojas, viena pareiza atbilde', r.noRepeat && r.quizCheck);
    ok('U6: secība pēc panākuma garāka, pēc kļūdas īsāka', r.memory === '3,4,2' && r.memorySeq, r.memory);
    ok('skolotāja jautājumi: derīgās rindas pieņemtas, bojātās nosauktas', r.own.items.length === 3 && r.own.badLines.join() === '3,4,5,7' && r.own.items[1].answers.join() === 'jā,nē', r.own);
    noErrors(p);
  },

  async rezims(b) {
    const p = await open(b, { edu: false });
    ok('sākumā izvēlēts treniņš', await p.isVisible('#trainingSetup') && !(await p.isVisible('#eduSetup')) && await p.getAttribute('[data-app=training]', 'aria-pressed') === 'true');
    await p.click('[data-app=edu]');
    ok('izglītība rāda savas šūnas, treniņa paslēptas', await p.isVisible('#eduGoBtn') && !(await p.isVisible('#launchBtn')) && !(await p.isVisible('#trainingRoster')));
    for (const [c, title] of [['groups', 'Grupas'], ['level', 'Līmenis'], ['time', 'Laiks'], ['own', 'Savi jautājumi'], ['task', 'Uzdevums']]) {
      await p.click(`[data-edu-cell=${c}]`);
      ok(`šūna „${title}” atver tikai savu paneli`, await text(p, '#eduDetailTitle') === title && await p.$$eval('[data-edu-pane]', (e) => e.filter((x) => x.checkVisibility()).map((x) => x.dataset.eduPane).join()) === c);
    }
    let steps = 0; while (await p.isVisible('#eduNextBtn')) { await p.click('#eduNextBtn'); steps++; }
    ok('„Tālāk” iziet visus soļus', steps === 3 && await text(p, '#eduDetailNo') === '4', steps);
    await set(p, { task: 'react' });
    ok('uzdevumam bez laika laika izvēle ir atslēgta ar paskaidrojumu', await p.isDisabled('#eduTimeChooser [data-n="30"]') && /nav/.test(await text(p, '#eduTimeAbout')));
    await set(p, { task: 'coord', groups: 3, level: 2, time: 60, rounds: 3 });
    await p.reload(); await p.waitForSelector('#setup:not(.hidden)');
    ok('režīms un izvēles saglabājas', await p.isVisible('#eduGoBtn') && (await p.$$eval('[data-edu-cur]', (e) => e.map((x) => x.textContent).join('|'))) === 'Koordinātas|3|2|60 s|Nav pievienoti', await p.$$eval('[data-edu-cur]', (e) => e.map((x) => x.textContent)));
    p.asked.length = 0;
    await p.reload(); await start(p, {});
    ok('izglītībā nekas netiek prasīts no interneta un kameras', !p.asked.length && await p.evaluate(() => window.__cam) === 0, p.asked);

    // Atgriešanās un pārlūka „Atpakaļ”.
    await p.goBack(); await p.waitForSelector('#eduGoBtn:visible');
    ok('„Atpakaļ” bez atbildēm uzreiz ved uz izvēlni, fokuss uz „Sākt”', await focus(p) === 'eduGoBtn');
    await start(p, {}); await answer(p); await p.goBack(); await p.waitForSelector('#confirmDlg[open]');
    ok('iesāktu uzdevumu pārjautā', /Beigt uzdevumu/.test(await text(p, '#confirmTitle')));
    await p.click('#confirmCancel'); ok('„Atcelt” paliek uzdevumā', await p.isVisible('#edu'));
    await p.click('#eduBackBtn'); await p.click('#confirmOk'); await p.waitForSelector('#eduGoBtn:visible');
    ok('apstiprinot atgriežas izvēlnē', !(await p.isVisible('#edu')));
    await p.click('[data-app=training]');
    // Vietējais serveris: parasti tikai šim datoram, ar „tikls” arī citām ierīcēm.
    const lan = Object.values(require('os').networkInterfaces()).flat().find((a) => a.family === 'IPv4' && !a.internal)?.address;
    const server = async (args, port2, use) => {
      const s = require('child_process').spawn(process.execPath, [`${__dirname}/../../app/scripts/local-server.cjs`, String(port2), ...args]);
      await new Promise((r) => s.stdout.once('data', r));
      try { return await use(); } finally { s.kill(); }
    };
    const get = (url) => new Promise((r) => require('http').get(url, (x) => { x.resume(); r(x.statusCode); }).on('error', () => r(0)));
    if (lan) {
      ok('parastais serveris tīklā nav redzams', await server([], 8123, async () => [await get('http://127.0.0.1:8123/'), await get(`http://${lan}:8123/`)].join()) === '200,0');
      const opened = await server(['tikls'], 8124, async () => {
        const c = await b.newContext({ hasTouch: true, viewport: { width: 820, height: 1180 } }), q = await c.newPage(), errs = [];
        q.on('pageerror', (e) => errs.push(e.message));
        await q.route(/docs.opencv.org/, (r) => r.abort());
        await q.goto(`http://${lan}:8124/`); await q.tap('[data-app=edu]'); await start(q, { task: 'coord', level: 1 }); await answer(q, { touch: true });
        return [(await verdict(q)).kind, errs.length, await get(`http://${lan}:8124/..%2f..%2fREADME.md`)].join();
      });
      ok('ar „tikls” cita ierīce atver izglītību (bez HTTPS), bet ne failus ārpus app', opened === 'ok,0,403', opened);
    }
    ok('pārslēdzot uz treniņu, prasa OpenCV.js', p.asked.some((u) => /opencv/.test(u)), p.asked);
    noErrors(p);
  },

  // Katrs uzdevums katrā līmenī ar pieskārienu, līdz pareizai atbildei.
  async pieskariens(b) {
    const p = await open(b, { vp: { width: 1024, height: 768 }, touch: true });
    for (const id of IDS.filter((x) => !part || part.split(',').includes(x))) for (const level of [1, 2, 3]) {
      await start(p, { task: id, level, groups: 1, rounds: 3, time: 0 });
      await answer(p, { touch: true });
      const v = await verdict(p);
      const why = await text(p, '#eduWhy');
      ok(`${id} ${level}. līmenis: pareiza atbilde pieņemta un paskaidrota`, v.kind === 'ok' && why.length > 4, [v, why, await text(p, '#eduAsk')]);
      if (id !== 'react') {
        await press(p, '#eduMain', true); await answer(p, { touch: true, wrong: true });
        const w = await verdict(p);
        ok(`${id} ${level}. līmenis: nepareiza atbilde nav pareiza`, w.kind === 'warn' || w.kind === 'bad', w);
        if (w.kind === 'warn') {
          ok(`${id} ${level}. līmenis: pēc pirmās kļūdas var mēģināt vēlreiz`, /Mēģini vēlreiz/.test(w.text), w);
          await answer(p, { touch: true });
          ok(`${id} ${level}. līmenis: otrais mēģinājums dod 1 punktu`, /\+1/.test((await verdict(p)).text) && await text(p, '.edu-group b') === '3', [await verdict(p), await text(p, '.edu-group b')]);
        }
      }
      await p.tap('#eduBackBtn'); await p.tap('#confirmOk'); await p.waitForSelector('#eduGoBtn:visible');
    }
    if (!part || part.includes('add')) {
      // Vairāki pirksti: otrais pieskāriens, kamēr pirmais nav pacelts, neskaitās.
      await start(p, { task: 'add', level: 1 });
      const touchCount = await p.evaluate(() => {
        const s = document.querySelector('.edu-canvas svg'), r = s.getBoundingClientRect();
        const ev = (type, id, fx, fy) => s.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', button: type === 'pointermove' ? -1 : 0, clientX: r.x + r.width * fx, clientY: r.y + r.height * fy, bubbles: true }));
        ev('pointerdown', 11, 0.5, 0.5); ev('pointerdown', 12, 0.8, 0.8); ev('pointerup', 12, 0.8, 0.8); ev('pointermove', 11, 0.5, 0.45); ev('pointerup', 11, 0.5, 0.45);
        const one = document.querySelectorAll('.edu-boxes .box:not(.empty)').length;
        ev('pointerdown', 13, 0.5, 0.3); ev('pointercancel', 13, 0.5, 0.3);
        return [one, document.querySelectorAll('.edu-boxes .box:not(.empty)').length].join();
      });
      ok('plauksta vai otrs pirksts neskaitās, atcelts pieskāriens arī', touchCount === '1,1', touchCount);
      await tapAt(p, 500, 5, true);
      await tapAt(p, 20, 20, true);
      ok('pieskāriens ārpus mērķa neskaitās un tiek paskaidrots', await p.$$eval('.edu-boxes .box:not(.empty)', (e) => e.length) === 1 && /gredzenam/.test(await text(p, '#eduVerdict')), await text(p, '#eduVerdict'));
    }
    noErrors(p);
  },

  async tastatura(b) {
    const p = await open(b);
    await p.focus('[data-app=training]'); await p.keyboard.press('Tab');
    ok('režīmu var sasniegt ar Tab', await p.evaluate(() => document.activeElement.dataset.app) === 'edu');
    for (const [id, level] of [['add', 1], ['coord', 2], ['mean', 1], ['mean', 3], ['quiz', 1], ['react', 1], ['react', 3], ['memory', 1]]) {
      await set(p, { task: id, level, groups: 1, rounds: 3, time: 0 });
      await p.focus('#eduGoBtn'); await p.keyboard.press('Enter'); await p.waitForSelector('#edu:not(.hidden)');
      const s = await solve(p), key = (k, n) => (async () => { for (let i = 0; i < n; i++) await p.keyboard.press(k); })();
      const tabTo = async (sel) => { for (let i = 0; i < 25; i++) { if (await p.evaluate((q) => document.activeElement.matches(q), sel)) return true; await p.keyboard.press('Tab'); } return false; };
      if (s.kind === 'target') {
        let from = 10; for (const r of s.rings) { await key(r < from ? 'ArrowUp' : 'ArrowDown', Math.abs(from - r)); from = r; await p.keyboard.press('Enter'); }
        ok('bultiņas nosauc gredzenu ekrāna lasītājam', new RegExp(`^${from}\\.`).test(await text(p, '#eduSay')), await text(p, '#eduSay'));
        await p.keyboard.press('Backspace'); ok('Backspace atsauc pēdējo', await p.$$eval('.box.empty', (e) => e.length) === 1); await p.keyboard.press('Enter');
      } else if (s.kind === 'grid') {
        const mid = Math.round((s.min + s.max) / 2), dx = s.goal.x - mid, dy = s.line ? 0 : s.goal.y - mid;
        await key(dx > 0 ? 'ArrowRight' : 'ArrowLeft', Math.abs(dx)); await key(dy > 0 ? 'ArrowUp' : 'ArrowDown', Math.abs(dy)); await p.keyboard.press('Enter');
      } else if (s.kind === 'pair' || s.kind === 'fields') { await tabTo(`.edu-key[data-i="${s.i}"]`); await p.keyboard.press('Enter'); }
      else if (s.kind === 'react') {
        await p.keyboard.press('Enter'); await p.waitForSelector('.edu-key.go', { timeout: 15000 });
        await p.keyboard.press(level === 3 ? String(Number(await p.getAttribute('.edu-key.go', 'data-i')) + 1) : ' ');
      } else {
        const seq = await watch(p, () => p.keyboard.press('Enter'));
        await p.waitForFunction(() => document.activeElement.closest('.edu-memory'));
        let cur = 0; for (const i of seq) { await key(i > cur ? 'Tab' : 'Shift+Tab', Math.abs(i - cur)); await p.keyboard.press('Enter'); cur = i; }
      }
      if (['target', 'grid', 'pair', 'fields'].includes(s.kind)) { ok(`${id}: „Pārbaudīt” sasniedzama ar Tab`, await tabTo('#eduMain')); await p.keyboard.press('Enter'); }
      ok(`${id} ${level}: atrisināts tikai ar tastatūru`, (await verdict(p)).kind === 'ok', await verdict(p));
      ok(`${id} ${level}: fokuss uz „Tālāk”`, await focus(p) === 'eduMain');
      await p.click('#eduBackBtn'); await p.click('#confirmOk'); await p.waitForSelector('#eduGoBtn:visible');
    }
    noErrors(p);
  },

  // Vesela stunda: vairākas grupas, padoms, laiks, kopsavilkums.
  async stunda(b) {
    const p = await open(b);
    await start(p, { task: 'coord', level: 1, groups: 3, rounds: 3, time: 30 });
    const order = [];
    for (let i = 0; i < 9; i++) {
      order.push(await text(p, '[aria-current=true] .badge'));
      if (i === 1) { await p.click('#eduHint'); ok('padoms parāda x līniju', await p.$$eval('.grid-guide', (e) => e.length) === 1); }
      if (i === 2) { await answer(p, { wrong: true }); await answer(p, { wrong: true }); ok('pēc otrās kļūdas rāda pareizo vietu un skaidrojumu', (await verdict(p)).kind === 'bad' && await p.$$eval('.edu-dot.right', (e) => e.length) === 1 && /Punkts \(/.test(await text(p, '#eduWhy'))); }
      else await answer(p);
      if (i === 8) ok('pēdējais ved uz kopsavilkumu', await text(p, '#eduMain') === 'Kopsavilkums');
      await p.click('#eduMain');
    }
    ok('grupas atbild pēc kārtas', order.join('') === '123123123', order);
    const rows = await p.$$eval('.edu-summary tbody tr', (e) => e.map((r) => [...r.cells].map((c) => c.textContent).join('|')));
    ok('punkti: 2 par pirmo reizi, 1 ar padomu, 0 par kļūdu', rows.join() === '11. grupa|3 / 3|6,22. grupa|3 / 3|5,33. grupa|2 / 3|4', rows);
    ok('kopsavilkumā ir, ko atkārtot', await p.$$eval('.edu-summary li', (e) => e.length) === 1 && /89%/.test(await text(p, '.edu-summary')));
    await p.click('[data-lang-set=en]:visible');
    ok('kopsavilkums pārtulkojas', /Share of correct answers: 89%/.test(await text(p, '.edu-summary')) && !/[āčēģīķļņšūž]/i.test(await p.evaluate(() => document.body.innerText)));
    await p.click('[data-lang-set=lv]:visible');
    ok('rezultāti netiek saglabāti', !/points|turns|input/.test(await p.evaluate(() => JSON.stringify({ ...localStorage }))));
    await p.click('#eduMain'); ok('„Vēlreiz” sāk no jauna', /1\. uzdevums/.test(await text(p, '#eduStatus')) && await text(p, '.edu-group b') === '0');

    // Laiks: pulksteni pagriež uz priekšu, nevis gaida.
    await p.clock?.install?.().catch(() => {});
    await p.goto(`http://127.0.0.1:${port}/`); await p.waitForSelector('#setup:not(.hidden)');
    await start(p, { task: 'quiz', level: 1, groups: 1, rounds: 3, time: 30 });
    await p.clock.runFor(21000); ok('laiks iet uz leju un pēdējās 10 s ir iezīmētas', await p.$eval('#eduClock', (e) => e.classList.contains('low') && parseInt(e.textContent, 10) <= 10), await text(p, '#eduClock'));
    await p.click('#eduBackBtn').catch(() => {}); // vēl nekas nav atbildēts: atgriežas uzreiz
    await start(p, {}); await p.clock.runFor(31500);
    ok('laikam beidzoties, rāda pareizo atbildi', /Laiks beidzies/.test((await verdict(p)).text) && /Pareizā atbilde/.test(await text(p, '#eduWhy')), await verdict(p));
    noErrors(p);

    // Reakcija: par agru neskaitās, viltus zīme neskaitās, paslēpts logs atceļ.
    const q = await open(b, { saved: { task: 'react', level: 2, rounds: 3 } });
    await start(q, {}); await q.click('#eduMain'); await q.click('.edu-key');
    ok('pārāk agrs pieskāriens neskaitās', /Par agru/.test((await verdict(q)).text) && await text(q, '#eduMain') === 'Sākam');
    await q.click('#eduMain');
    await q.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    ok('paslēpts logs atceļ mērījumu', /atcelts/.test((await verdict(q)).text), await verdict(q));
    await q.evaluate(() => Object.defineProperty(document, 'hidden', { value: false, configurable: true }));
    const times = [];
    for (let i = 0; i < 3; i++) { await answer(q); times.push(Number((await text(q, '#eduWhy')).match(/\d+/)[0])); await q.click('#eduMain'); }
    const row = await q.$$eval('.edu-summary tbody td', (e) => e.map((x) => x.textContent));
    ok('reakcijas vidējais un ātrākais sakrīt ar mērījumiem', row[0] === `${Math.round((times[0] + times[1] + times[2]) / 3)} ms` && row[1] === `${Math.min(...times)} ms`, [times, row]);
    ok('mērījumi ir ticami (1–2000 ms)', times.every((x) => x > 0 && x < 2000), times);
    noErrors(q);
  },

  async jautajumi(b) {
    const p = await open(b);
    await p.click('[data-edu-cell=own]');
    await p.fill('#eduOwn', 'Kāda krāsa ir zālei?; Zaļa; Sarkana\nBojāta rinda\n<img src=x onerror=window.__xss=1>; <b>jā</b>; nē; varbūt');
    ok('bojātā rinda nosaukta', /Izlaistas rindas: 2\./.test(await text(p, '#eduOwnStatus')), await text(p, '#eduOwnStatus'));
    ok('šūna rāda skaitu', await text(p, '[data-edu-cur=own]') === '2 jautājumi');
    await set(p, { task: 'quiz', rounds: 3 });
    ok('līmeni ar saviem jautājumiem neizvēlas', await p.isDisabled('#eduLevelChooser [data-n="1"]'));
    await p.reload(); await p.waitForSelector('#setup:not(.hidden)');
    await start(p, {});
    const seen = [];
    for (let i = 0; i < 2; i++) {
      const ask = await text(p, '#eduAsk'); seen.push(ask);
      const right = ask.startsWith('Kāda') ? 'Zaļa' : '<b>jā</b>';
      if (right === 'Zaļa') ok('divu atbilžu jautājumam padoma nav', await p.isDisabled('#eduHint'));
      else { await p.click('#eduHint'); ok('padoms izslēdz nepareizu atbildi', await p.$$eval('.dropped', (e) => e.length) === 1); }
      await p.evaluate((r) => { window.__right = r; }, right);
      await answer(p); ok(`savs jautājums ${i + 1} atbildēts`, (await verdict(p)).kind === 'ok', await verdict(p));
      await p.click('#eduMain');
    }
    ok('abi jautājumi parādīti kā teksts, nevis HTML', seen.some((s) => s.startsWith('<img')) && await p.evaluate(() => window.__xss === undefined));
    await p.click('#eduBackBtn'); await p.click('#confirmOk'); await p.click('[data-edu-cell=own]');
    await p.setInputFiles('#eduOwnFile', { name: 'jautajumi.csv', mimeType: 'text/csv', buffer: Buffer.from('\uFEFFCik ir 1+1?;2;3;4\r\nCik ir 2+2?;4;5;6\r\n', 'utf8') });
    await p.waitForFunction(() => /Gatavi 2/.test(document.querySelector('#eduOwnStatus').textContent)); ok('fails ar jautājumiem ielādēts', true);
    await p.click('#eduOwnClearBtn'); ok('dzēšot atgriežas gatavie jautājumi', await text(p, '[data-edu-cur=own]') === 'Nav pievienoti' && await p.inputValue('#eduOwn') === '');
    noErrors(p);
  },

  async pieejamiba(b) {
    const p = await open(b);
    const check = async (name) => { await p.evaluate(axe); const v = await p.evaluate(async () => (await window.axe.run(document)).violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.target.join(' ')).slice(0, 3)}`)); ok(`axe: ${name}`, !v.length, v); };
    for (const c of ['task', 'groups', 'level', 'time', 'own']) { await p.click(`[data-edu-cell=${c}]`); await check(`izvēlne, ${c}`); }
    for (const [task, level] of [['add', 2], ['coord', 3], ['mean', 3], ['react', 3], ['quiz', 1], ['memory', 3]]) {
      await start(p, { task, level, groups: 4, rounds: 3, time: 30 }); await check(`${task}, uzdevums`);
      await answer(p); await check(`${task}, atbilde`);
      await p.click('#eduBackBtn'); await p.click('#confirmOk');
    }
    await start(p, { task: 'quiz', level: 1, groups: 1, rounds: 3, time: 0 });
    for (let i = 0; i < 3; i++) { await answer(p, { wrong: i === 0 }); if (!i) await answer(p, { wrong: true }); await p.click('#eduMain'); }
    await check('kopsavilkums');
    ok('aizliegti vārdi: izglītības tekstos nav šaušanas valodas', !(await p.evaluate(async () => { const { textTable } = await import('/src/i18n.js'); return Object.entries(textTable()).filter(([k]) => /^(edu|task|about|level|shape)\./.test(k)).map(([, v]) => JSON.stringify(v)).filter((s) => /šāv|šauj|šaut|uguni|\bshoot|\bshot|\bfire\b/i.test(s)); })).length);
    noErrors(p);
  },

  // Katrs uzdevums katrā izmērā: nekas nav nogriezts, pogas sasniedzamas, laukums pietiekami liels.
  async ekrani(b) {
    const all = [[3840, 2160], [1920, 1080], [1366, 768], [1280, 720], [1180, 820], [1024, 768], [820, 1180], [768, 1024], [844, 390], [390, 844], [360, 740], [320, 640]];
    for (const [w, h] of all.filter(([x]) => !part || part.split(',').includes(String(x)))) for (const lang of ['lv', 'en']) {
      const p = await open(b, { vp: { width: w, height: h }, touch: true, lang });
      const bads = [];
      const look = async (name, screen) => {
        const r = await p.evaluate(([scr, W, H, name]) => {
          const out = [], root = document.querySelector(scr), vis = (e) => e.checkVisibility() && getComputedStyle(e).clipPath !== 'inset(50%)';
          if (document.documentElement.scrollWidth > W) out.push(`platums ${document.documentElement.scrollWidth}`);
          for (const e of root.querySelectorAll('button,textarea,p,h2,h3,span,b')) {
            if (!vis(e) || e.closest('.sr-only')) continue;
            const q = e.getBoundingClientRect();
            if (q.width && (q.left < -1 || q.right > W + 1)) out.push(`ārpus: ${e.id || e.className || e.textContent.slice(0, 20)}`);
            if (e.tagName === 'BUTTON' && q.height < 40) out.push(`zema poga ${e.id || e.className} ${Math.round(q.height)}`);
            if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 1) out.push(`nogriezts: ${e.id || e.className} ${e.textContent.trim().slice(0, 20)}`);
          }
          if (scr === '#edu') {
            const main = document.querySelector('#eduMain'), board = document.querySelector('#eduBoard').getBoundingClientRect();
            if (vis(main)) { const q = main.getBoundingClientRect(); if (q.bottom > H + 1) out.push(`vadība zem ekrāna ${Math.round(q.bottom)}`); }
            const keys = [...document.querySelectorAll('.edu-key')].filter(vis).map((e) => e.getBoundingClientRect()).filter((q) => q.width < 64 || q.height < 64);
            if (keys.length) out.push(`atbilžu lauks < 64 px: ${Math.round(keys[0].width)}×${Math.round(keys[0].height)}`);
            const c = document.querySelector('.edu-canvas')?.getBoundingClientRect();
            if (c && (c.width < 200 || c.right > board.right + 1 || c.bottom > board.bottom + 1)) out.push(`laukums ${Math.round(c.width)}`);
            const note = document.querySelector('.edu-note').getBoundingClientRect(), ctl = document.querySelector('.edu-controls').getBoundingClientRect();
            if (/atbilde/.test(name) && (note.top < 0 || note.bottom > ctl.top + 1)) out.push(`skaidrojums nav redzams ${Math.round(note.bottom)} > ${Math.round(ctl.top)}`);
            const px = parseFloat(getComputedStyle(document.querySelector('#eduAsk')).fontSize);
            if (px < H / 60) out.push(`uzdevuma teksts ${px} px`);
            if (H >= 700 && !/atbilde/.test(name) && board.bottom > H + 1) out.push('laukums jāritina');
          }
          return out;
        }, [screen, w, h, name]);
        if (r.length) bads.push(`${name}: ${[...new Set(r)].slice(0, 4).join(', ')}`);
      };
      for (const c of ['task', 'groups', 'level', 'time', 'own']) { await p.click(`[data-edu-cell=${c}]`); await look(`izvēlne ${c}`, '#eduSetup'); }
      for (const [task, level] of [['add', 3], ['coord', 3], ['mean', 1], ['mean', 3], ['react', 3], ['quiz', 3], ['memory', 3]]) {
        await start(p, { task, level, groups: 4, rounds: 3, time: 60 });
        await look(`${task}${level}`, '#edu');
        if (task === 'add' || task === 'quiz') { await answer(p, { wrong: true }); await answer(p, { wrong: true }); await look(`${task}${level} atbilde`, '#edu'); }
        if (lang === 'lv') await p.screenshot({ path: `${__dirname}/shots/izglitiba-${w}-${task}${level}.png` });
        await p.click('#eduBackBtn'); if (await p.isVisible('#confirmDlg')) await p.click('#confirmOk'); await p.waitForSelector('#eduGoBtn:visible');
      }
      ok(`${w}×${h} ${lang}: visi uzdevumi redzami un lietojami`, !bads.length, bads);
      if (p.errs.length) noErrors(p);
      await p.context().close();
    }
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log(`KĻŪDA ${grp} | ${e.stack.split('\n').slice(0, 6).join('\n')}`); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
