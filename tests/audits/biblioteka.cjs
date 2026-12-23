// 0.17.0 aktivitāšu bibliotēka un redaktors. Internets izslēgts, kameru nelieto; ierīces ir emulētas.
// Lietojums: node biblioteka.cjs <ports> <grupa>, grupas: logika redaktors biblioteka fails drosiba pieejamiba ekrani
const fs = require('fs');
const os = require('os');
const path = require('path');
const L = require('./lib.cjs');
const axe = require('axe-core').source;
const [port, grp, part] = process.argv.slice(2);
let bad = 0;
const L_ERR = [];
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const KEY = 'dryray_library_v1';
const Q = (n, over = {}) => ({ ask: `Jautājums ${n}?`, answers: ['nē', 'jā', 'varbūt'], correct: 1, why: 'Tāpēc.', ...over });
const act = (n, over = {}) => ({ id: `a-tests-${n}`, title: `Aktivitāte ${n}`, about: '', task: 'quiz', category: 'math', level: 1, time: 0, rounds: 5, updated: n, questions: [Q(1), Q(2)], ...over });

async function open(b, { vp = { width: 1366, height: 768 }, touch = false, lib, saved = {}, lang, raw, go = true } = {}) {
  const c = await b.newContext({ viewport: vp, hasTouch: touch, acceptDownloads: true });
  const asked = [];
  await c.route((u) => u.hostname !== '127.0.0.1', (r) => { asked.push(r.request().url()); return r.abort(); });
  await c.addInitScript(([key, lib, saved, l, raw]) => {
    window.__cam = 0;
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { window.__cam++; throw new Error('nav'); };
    if (sessionStorage.getItem('sakts')) return;
    sessionStorage.setItem('sakts', '1');
    localStorage.setItem('dryray_settings_v1', JSON.stringify({ ui: { appMode: 'edu' }, edu: saved }));
    if (raw) localStorage.setItem(key, raw); else if (lib) localStorage.setItem(key, JSON.stringify({ format: 'drayray-activities', version: 1, activities: lib }));
    if (l) localStorage.setItem('dryray_lang', l);
  }, [KEY, lib, saved, lang, raw]);
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  p.asked = asked;
  p.errs = [];
  p.on('pageerror', (e) => { p.errs.push(e.message); L_ERR.push(e.stack); });
  await p.goto(`http://127.0.0.1:${port}/#/izglitiba`);
  await p.waitForSelector('#setup:not(.hidden)');
  if (go) { await p.click('#eduLibraryBtn'); await p.waitForSelector('#library:not(.hidden)'); }
  return p;
}
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const visible = (p, id) => p.waitForSelector(`#${id}:not(.hidden)`);
const stored = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{"activities":[]}').activities, KEY);
const titles = (p, list = 'libOwn') => p.$$eval(`#${list} h3`, (l) => l.map((x) => x.textContent));
const toastText = (p) => p.$eval('#toasts .toast:last-child', (e) => e.textContent);
const confirm = async (p, yes = true) => { await p.waitForSelector('dialog[open]'); await p.click(yes ? '#confirmOk' : '#confirmCancel'); await p.waitForTimeout(100); };
const onCard = (p, title, a) => p.locator('.card', { has: p.locator('h3', { hasText: title }) }).first().locator(`[data-act=${a}]`).click();
const fill = async (p, i, ask, answers, right = 0) => {
  const card = p.locator('#edList > li').nth(i);
  if (!(await card.locator('details').getAttribute('open') !== null)) await card.locator('summary').click();
  await card.locator('textarea').fill(ask);
  for (const [k, a] of answers.entries()) await card.locator('.q-answer input[type=text]').nth(k).fill(a);
  await card.locator('input[type=radio]').nth(right).check();
};
const clean = async (p) => { ok('nav JS kļūdu, interneta un kameras izsaukumu', !p.errs.length && !p.asked.length && !(await p.evaluate(() => window.__cam)), { e: p.errs, a: p.asked }); };

const G = {
  async logika(b) {
    const p = await open(b, { go: false });
    const r = await p.evaluate(async () => {
      const { Library, cleanActivity, cleanQuestion, copyOf, playItems, search, DEMOS, LIMITS } = await import('/src/edu/library.js');
      const q = (o) => cleanQuestion({ ask: 'A?', answers: ['x', 'y'], correct: 1, ...o });
      const base = { title: 'T', task: 'quiz', questions: [{ ask: 'A?', answers: ['x', 'y', '', ''], correct: 1 }] };
      const a = cleanActivity(base);
      const list = [cleanActivity({ ...base, title: 'Daļas un šķēles', category: 'math', level: 2 }), cleanActivity({ ...base, title: 'Upes', category: 'Mana novada', level: 1 })];
      const names = (f) => search([...list, ...DEMOS], f).map((x) => x.title || x.id);
      const lib = new Library();
      return {
        good: q({}), badIndex: q({ correct: 7 }), noIndex: q({ correct: undefined }), emptyRight: q({ answers: ['x', ''], correct: 1 }), same: q({ answers: ['x', 'x'] }), five: q({ answers: ['1', '2', '3', '4', '5'] }), one: q({ answers: ['x'], correct: 0 }),
        hole: cleanQuestion({ ask: 'A?', answers: ['x', '', 'y'], correct: 2 }),
        a, none: [null, 5, [], {}, { title: 'T', task: 'cits' }, { ...base, questions: [] }, { ...base, title: ' ' }].map(cleanActivity),
        junk: cleanActivity({ ...base, level: 9, time: 3, rounds: 1000, extra: 'x', id: '../x' }),
        play: playItems(a), many: cleanActivity({ ...base, questions: Array(500).fill(base.questions[0]) }).questions.length, limit: LIMITS.questions,
        s1: names({ text: 'dalas' }), s2: names({ text: 'SKELES dalas' }), s3: names({ category: 'Mana novada' }), s4: names({ level: 2 }), s5: names({ text: 'koordinatas' }), s6: names({ text: 'nav tada' }),
        demoCopy: copyOf(DEMOS.find((d) => d.task === 'quiz'), 2),
        json: lib.importText('{"format":"cits"}').error, broken: lib.importText('{"a":').error, newer: lib.importText('{"format":"drayray-activities","version":2,"activities":[]}').error, empty: lib.importText('tikai teksts').error
      };
    });
    ok('jautājumu pieņem ar 2–4 dažādām atbildēm un derīgu pareizo', r.good.correct === 1 && ['badIndex', 'noIndex', 'emptyRight', 'same', 'five', 'one'].every((k) => r[k] === null), r);
    ok('tukša atbilde vidū nepārbīda pareizo', r.hole.answers.join() === 'x,y' && r.hole.correct === 1, r.hole);
    ok('nederīgas aktivitātes atmet', r.none.every((x) => x === null), r.none);
    ok('nederīgus skaitļus un svešus laukus aizstāj', r.junk.level === 1 && r.junk.time === 0 && r.junk.rounds === 5 && !('extra' in r.junk) && r.junk.id.startsWith('a-'), r.junk);
    ok('stundā pareizā atbilde ir pirmā', r.play[0].answers.join() === 'y,x');
    ok('jautājumu skaita robeža', r.many === r.limit);
    ok('meklēšana bez garumzīmēm, pa vārdiem, kategorijas un pakāpes', r.s1.join() === 'Daļas un šķēles' && r.s2.length === 1 && r.s3.join() === 'Upes' && r.s4.length === 7 && r.s5.join() === 'demo-coord' && !r.s6.length, r);
    ok('demonstrācijas kopijā ir 12 izvēlētā līmeņa jautājumi', r.demoCopy.questions.length === 12 && r.demoCopy.level === 2 && !r.demoCopy.demo);
    ok('svešu, bojātu un jaunāku failu nosauc atšķirīgi', new Set([r.json, r.broken, r.newer, r.empty]).size === 4 && r.json && r.newer, r);
    await clean(p);
  },

  async redaktors(b) {
    const p = await open(b);
    ok('sešas demonstrācijas aktivitātes, savu vēl nav', (await titles(p, 'libDemos')).length === 6 && (await titles(p)).length === 0 && await p.isVisible('#libOwnEmpty') && await p.isDisabled('#libExport'));
    await p.click('#libNew'); await visible(p, 'editor');
    ok('fokuss virsrakstā', await p.evaluate(() => document.activeElement.id) === 'edHeading');
    await p.click('#edSave');
    ok('bez nosaukuma nesaglabā un rāda lauku', await text(p, '#edError') === 'Ieraksti nosaukumu.' && await p.evaluate(() => document.activeElement.id) === 'edTitle');
    await p.fill('#edTitle', 'Daļas');
    await p.click('#edSave'); ok('bez jautājumiem nesaglabā', await text(p, '#edError') === 'Pievieno vismaz vienu jautājumu.');
    await fill(p, 0, 'Cik ir 1/2 + 1/4?', ['1/2'], 0);
    await p.click('#edSave'); ok('viena atbilde: pasaka, kas trūkst', /vismaz divas/.test(await text(p, '#edList .field-error')) && await text(p, '#edError') === 'Izlabo 1. jautājumu.');
    await fill(p, 0, 'Cik ir 1/2 + 1/4?', ['1/2', '1/2'], 0);
    await p.click('#edSave'); ok('vienādas atbildes', /vienādas/.test(await text(p, '#edList .field-error')));
    await fill(p, 0, 'Cik ir 1/2 + 1/4?', ['1/2', '3/4'], 2);
    await p.click('#edSave'); ok('tukša pareizā atbilde', /Pareizā atbilde ir tukša/.test(await text(p, '#edList .field-error')));
    await fill(p, 0, 'Cik ir 1/2 + 1/4?', ['1/2', '3/4'], 1);
    for (const v of ['3', '601', '7.5']) { await p.fill('#edTime', v); await p.click('#edSave'); ok(`laiku ${v} noraida`, /no 5 līdz 600/.test(await text(p, '#edError'))); }
    await p.fill('#edTime', '45');
    for (const v of ['0', '21', '']) { await p.fill('#edRounds', v); await p.click('#edSave'); ok(`uzdevumu skaitu „${v}” noraida`, /no 1 līdz 20/.test(await text(p, '#edError'))); }
    await p.fill('#edRounds', '2');
    await p.click('#edLevel [data-n="3"]');
    await p.selectOption('#edCategory', '+'); await p.fill('#edNewCategory', 'Olimpiāde');
    await p.click('#edAdd');
    await fill(p, 1, 'Cik ir 1/3 + 1/3?', ['2/3', '2/6', '1/9', '1'], 0);
    await p.click('#edList > li:nth-child(2) [data-q=copy]');
    ok('jautājuma dublēšana', await p.locator('#edList > li').count() === 3);
    await p.locator('#edList > li').nth(2).locator('textarea').fill('Trešais?');
    await p.click('#edList > li:nth-child(3) [data-q=up]');
    ok('jautājuma pārvietošana', (await p.$$eval('.q-title', (l) => l.map((x) => x.textContent))).join('|') === 'Cik ir 1/2 + 1/4?|Trešais?|Cik ir 1/3 + 1/3?');
    await p.click('#edList > li:nth-child(2) [data-q=remove]'); await confirm(p);
    await p.waitForFunction(() => document.querySelectorAll('#edList > li').length === 2);
    ok('jautājuma dzēšana', await p.locator('#edList > li').count() === 2);
    await p.click('.ed-paste summary');
    await p.fill('#edPaste', 'Cik ir 2+2?; 4; 5\nslikta rinda\nTab\tjā\tnē');
    await p.click('#edPasteBtn');
    ok('vairāki uzreiz: derīgās pievieno, slikto atstāj', await p.locator('#edList > li').count() === 4 && await p.inputValue('#edPaste') === 'slikta rinda');
    await p.click('#appbar [data-lang-set=en]');
    ok('valodas maiņa melnrakstu nepazaudē', await text(p, '#edHeading') === 'New activity' && await p.inputValue('#edTitle') === 'Daļas' && await p.inputValue('#edTime') === '45' && await p.inputValue('#edNewCategory') === 'Olimpiāde' && await p.locator('#edList > li').count() === 4);
    await p.click('#appbar [data-lang-set=lv]');
    await p.click('#edSave'); await visible(p, 'library');
    const [a] = await stored(p);
    ok('saglabāts viss ievadītais', a.title === 'Daļas' && a.time === 45 && a.rounds === 2 && a.level === 3 && a.category === 'Olimpiāde' && a.questions.length === 4 && a.questions[0].correct === 1 && a.questions[0].answers.length === 2, a);
    await p.reload(); await p.click('#eduLibraryBtn');
    ok('pēc pārlādes aktivitāte ir bibliotēkā', (await titles(p)).join() === 'Daļas' && /Olimpiāde · 4 jautājumi/.test(await text(p, '#libOwn .card-facts')));

    await onCard(p, 'Daļas', 'edit'); await visible(p, 'editor');
    ok('labojot veids ir fiksēts', await p.isDisabled('#edTask'));
    await p.goBack(); await visible(p, 'library');
    ok('bez izmaiņām „Atpakaļ” nejautā', !(await p.$('dialog[open]')));
    await onCard(p, 'Daļas', 'edit'); await visible(p, 'editor'); await p.fill('#edTitle', 'Mainīts');
    await p.goBack(); await confirm(p, false); await visible(p, 'editor');
    ok('ar izmaiņām „Atpakaļ” pārjautā un var palikt', await p.inputValue('#edTitle') === 'Mainīts');
    await p.click('#edBackBtn'); await confirm(p); await visible(p, 'library');
    ok('nesaglabātais netiek paturēts', (await stored(p))[0].title === 'Daļas');
    await onCard(p, 'Daļas', 'edit'); await p.fill('#edTitle', 'Daļas 2'); await p.click('#edSave'); await visible(p, 'library');
    ok('labojums nomaina to pašu aktivitāti', (await titles(p)).join() === 'Daļas 2');

    // Izmanto stundā: pareizo atbildi zina no saglabātā.
    await onCard(p, 'Daļas 2', 'use'); await visible(p, 'setup');
    ok('sākuma ekrānā aktivitātes vērtības', await text(p, '[data-edu-cur=task]') === 'Daļas 2' && await text(p, '[data-edu-cur=level]') === '3' && await text(p, '[data-edu-cur=time]') === '45 s' && await text(p, '#eduRoundChooser .on') === '2' && await text(p, '#eduTimeChooser .on') === '45 s');
    await p.click('#eduGoBtn'); await visible(p, 'edu');
    ok('stundā redzams aktivitātes nosaukums', /^Daļas 2/.test(await text(p, '#eduTitle')));
    const qs = (await stored(p))[0].questions;
    for (let i = 0; i < 2; i++) {
      const ask = await text(p, '#eduAsk'), now = qs.find((x) => x.ask === ask);
      ok(`${i + 1}. jautājums ir no aktivitātes`, !!now, ask);
      await p.locator('.edu-fields .edu-key').filter({ has: p.locator('.edu-answer', { hasText: new RegExp(`^${now.answers[now.correct].replace(/[+/]/g, '\\$&')}$`) }) }).click();
      await p.click('#eduMain');
      await p.waitForSelector('#eduVerdict.ok');
      await p.click('#eduMain');
    }
    ok('stunda pabeigta pēc 2 uzdevumiem', await text(p, '#eduStatus') === 'Uzdevums pabeigts');
    await p.click('#eduBackBtn'); await visible(p, 'setup');
    await p.click('[data-task=add]');
    ok('demonstrācijas uzdevums noņem aktivitāti', !(await p.isVisible('#eduChosen')) && await text(p, '[data-edu-cur=task]') === 'Izrēķini un trāpi');
    await clean(p);
  },

  async biblioteka(b) {
    const lib = [act(1, { title: 'Upes un ezeri', category: 'science', level: 1 }), act(2, { title: 'Šķirkļi', category: 'language', level: 2 }), act(3, { title: 'Ātrums', category: 'Olimpiāde', level: 3, questions: [Q(1, { ask: 'Kas ir ņūtons?' })] })];
    const p = await open(b, { lib });
    ok('jaunākās vispirms', (await titles(p)).join() === 'Ātrums,Šķirkļi,Upes un ezeri');
    await p.fill('#libSearch', 'skirkli'); ok('meklē bez garumzīmēm', (await titles(p)).join() === 'Šķirkļi' && !(await p.isVisible('#libDemoSection')) && await text(p, '#libStatus') === 'Redzama 1 aktivitāte');
    await p.fill('#libSearch', 'newton'); ok('nekas neatbilst: pasaka', await text(p, '#libOwnEmpty') === 'Tavās aktivitātēs nekas neatbilst meklēšanai.');
    await p.fill('#libSearch', 'nutons'); ok('meklē arī jautājumos', (await titles(p)).join() === 'Ātrums');
    await p.click('#libClear'); ok('notīrīt atjauno visu', (await titles(p)).length === 3 && (await titles(p, 'libDemos')).length === 6);
    await p.selectOption('#libCategory', 'math'); ok('kategorija atlasa arī demonstrācijas', (await titles(p)).length === 0 && (await titles(p, 'libDemos')).length === 3);
    ok('sava kategorija ir sarakstā', (await p.$$eval('#libCategory option', (l) => l.map((o) => o.textContent))).includes('Olimpiāde'));
    await p.selectOption('#libCategory', ''); await p.selectOption('#libLevel', '2'); ok('grūtības pakāpe', (await titles(p)).join() === 'Šķirkļi');
    await p.click('#appbar [data-lang-set=en]'); ok('valodas maiņa patur filtru', await p.inputValue('#libLevel') === '2' && await text(p, '#libHeading') === 'Library' && (await titles(p)).length === 1);
    await p.click('#appbar [data-lang-set=lv]'); await p.click('#libClear');

    await onCard(p, 'Šķirkļi', 'duplicate'); await visible(p, 'editor');
    ok('kopija atveras ar jaunu nosaukumu', await p.inputValue('#edTitle') === 'Šķirkļi (kopija)');
    await p.click('#edSave'); await visible(p, 'library');
    ok('kopija saglabāta blakus oriģinālam', (await titles(p)).join() === 'Šķirkļi (kopija),Ātrums,Šķirkļi,Upes un ezeri');
    await onCard(p, 'Ātrums', 'remove'); await confirm(p, false); ok('dzēšanu var atcelt', (await titles(p)).length === 4);
    await onCard(p, 'Ātrums', 'remove'); ok('dzēšot nosauc aktivitāti', /Ātrums/.test(await text(p, '#confirmText'))); await confirm(p);
    ok('dzēsta tikai izvēlētā', !(await titles(p)).includes('Ātrums') && (await stored(p)).length === 3);
    ok('demonstrācijas nevar labot vai dzēst', await p.locator('#libDemos [data-act=edit], #libDemos [data-act=remove]').count() === 0);
    await onCard(p, 'Atbilžu lauki', 'duplicate'); await visible(p, 'editor');
    ok('no demonstrācijas kopē gatavos jautājumus', await p.locator('#edList > li').count() === 12);
    await p.click('#edSave'); await visible(p, 'library');
    await onCard(p, 'Koordinātas', 'duplicate'); await visible(p, 'editor');
    ok('uzdevumam bez jautājumiem tos nerāda', !(await p.isVisible('#edQuestionsBox')));
    await p.fill('#edTime', '90'); await p.click('#edSave'); await visible(p, 'library');
    await onCard(p, 'Koordinātas (kopija)', 'use'); await visible(p, 'setup'); await p.click('#eduGoBtn');
    ok('arī šādu aktivitāti var izmantot', /^Koordinātas \(kopija\)/.test(await text(p, '#eduTitle')) && await p.$eval('#eduBoard', (e) => e.dataset.kind) === 'grid' && await text(p, '#eduClock') === '90 s');
    await p.click('#eduBackBtn'); await visible(p, 'setup');
    // Izvēlētās aktivitātes dzēšana.
    await p.click('#eduLibraryBtn'); await onCard(p, 'Koordinātas (kopija)', 'remove'); await confirm(p); await p.click('#libBackBtn'); await visible(p, 'setup');
    ok('izdzēstu aktivitāti sākuma ekrāns vairs nerāda', await text(p, '[data-edu-cur=task]') === 'Koordinātas' && !(await p.isVisible('#eduChosen')));

    // Divas cilnes.
    const two = await p.context().newPage(); await two.goto(`http://127.0.0.1:${port}/#/izglitiba`); await two.click('#eduLibraryBtn');
    await onCard(two, 'Upes un ezeri', 'remove'); await confirm(two);
    await p.click('#eduLibraryBtn');
    await onCard(p, 'Šķirkļi', 'edit'); await p.fill('#edAbout', 'x'); await p.click('#edSave'); await visible(p, 'library');
    ok('divas cilnes viena otru nepārraksta', !(await titles(p)).includes('Upes un ezeri') && !(await stored(p)).some((a) => a.title === 'Upes un ezeri'));
    await two.close();
    await p.goBack(); await visible(p, 'setup'); ok('„Atpakaļ” no bibliotēkas ved uz izvēlni', true);
    await clean(p);

    // 0.16.0 jautājumi.
    const old = await open(b, { saved: { task: 'quiz', own: 'Viens?; 1; 2\nDivi?; 2; 3' }, go: false });
    ok('0.16.0 jautājumi kļūst par izvēlētu aktivitāti', await text(old, '[data-edu-cur=task]') === 'Mani jautājumi' && (await stored(old))[0].questions.length === 2);
    await old.reload(); await old.waitForSelector('#setup:not(.hidden)');
    ok('pārnes tikai vienreiz un veco tekstu nedzēš', (await stored(old)).length === 1 && await old.evaluate(() => /Viens/.test(JSON.parse(localStorage.getItem('dryray_settings_v1')).edu.own)));
  },

  async fails(b) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bib-'));
    const p = await open(b, { lib: [act(1, { title: 'Daļas & <b>šķēles</b>' }), act(2, { task: 'memory', questions: undefined, category: 'Mana' })] });
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('#libExport')]);
    const all = path.join(dir, d.suggestedFilename()); await d.saveAs(all);
    const data = JSON.parse(fs.readFileSync(all, 'utf8'));
    ok('eksportē visas', /^drayray-aktivitates-\d{4}-\d\d-\d\d\.drayray\.json$/.test(d.suggestedFilename()) && data.format === 'drayray-activities' && data.activities.length === 2, d.suggestedFilename());
    const [one] = await Promise.all([p.waitForEvent('download'), onCard(p, 'Daļas', 'exportOne')]);
    ok('eksportē vienu ar tās nosaukumu', one.suggestedFilename() === 'dalas-b-skeles-b.drayray.json', one.suggestedFilename());
    const load = async (q, name, body) => { const f = path.join(dir, name); fs.writeFileSync(f, body); await q.evaluate(() => document.querySelector('#toasts').replaceChildren()); await q.setInputFiles('#libFile', f); await q.waitForSelector('#toasts .toast'); return toastText(q); };
    ok('to pašu failu atkārtoti neimportē', /Pievienotas aktivitātes: 0\. Jau bija: 2/.test(await load(p, 'a.json', fs.readFileSync(all))) && (await stored(p)).length === 2);
    const q = await open(b);
    await load(q, 'a.json', fs.readFileSync(all));
    const strip = (l) => JSON.stringify(l.map(({ updated, ...x }) => x).sort((x, y) => x.id.localeCompare(y.id)));
    ok('citā datorā atjauno visu bez zudumiem', strip(await stored(q)) === strip(await stored(p)) && (await titles(q)).includes('Daļas & <b>šķēles</b>'));
    const changed = structuredClone(data); changed.activities[0].about = 'mainīts';
    await load(q, 'b.json', JSON.stringify(changed));
    ok('mainītu versiju pievieno, nevis pārraksta', (await stored(q)).length === 3 && new Set((await stored(q)).map((a) => a.id)).size === 3);
    ok('nederīgos ierakstus saskaita', /Pievienotas aktivitātes: 1\. Jau bija: 0\. Izlaisti nederīgi ieraksti: 3\./.test(await load(q, 'c.json', JSON.stringify({ format: 'drayray-activities', version: 1, activities: [{}, null, act(9, { questions: [Q(1), { ask: 'bez atbildēm' }] })] }))), await toastText(q));
    const n = (await stored(q)).length;
    for (const [name, body, want] of [['x.json', '{"a":1', /bojāts/], ['x.json', '[1,2]', /nav DrayRay/], ['x.json', '{"format":"drayray-activities","version":9,"activities":[]}', /jaunākā/], ['x.txt', 'sveiki', /derīga jautājuma/], ['x.csv', '', /derīga jautājuma/]]) ok(`noraida: ${want}`, want.test(await load(q, name, body)), await toastText(q));
    ok('noraidīts fails neko nemaina', (await stored(q)).length === n);
    await load(q, 'Gada darbs.csv', '\uFEFFCik ir 2+2?;4;5;;\r\nKrāsa?;zaļa;zila;sarkana;\r\n');
    ok('CSV kļūst par aktivitāti ar faila nosaukumu', (await stored(q)).find((a) => a.title === 'Gada darbs')?.questions.length === 2);
    await load(q, 'Windows.csv', Buffer.from([0x4b, 0x72, 0xe2, 0x73, 0x61, 0x3f, 0x3b, 0x7a, 0x61, 0xef, 0x61, 0x3b, 0x7a, 0x69, 0x6c, 0x61]));
    ok('Excel Windows-1257 failā garumzīmes paliek', (await stored(q)).find((a) => a.title === 'Windows')?.questions[0].ask === 'Krāsa?', (await stored(q)).at(-1));
    await clean(q);
    fs.rmSync(dir, { recursive: true });
  },

  async drosiba(b) {
    const evil = '<img src=x onerror="window.__xss=1">';
    const p = await open(b, { lib: [act(1, { title: evil, about: evil, category: evil, questions: [Q(1, { ask: evil, answers: [evil, 'b'], correct: 0, why: evil })] })] });
    await onCard(p, 'img', 'edit'); await visible(p, 'editor'); await p.locator('.q summary').click(); await p.click('#edBackBtn'); await visible(p, 'library');
    await onCard(p, 'img', 'use'); await visible(p, 'setup'); await p.click('#eduGoBtn'); await visible(p, 'edu');
    await p.locator('.edu-fields .edu-key').first().click(); await p.click('#eduMain'); await p.waitForTimeout(300);
    ok('HTML no aktivitātes rāda kā tekstu', !(await p.evaluate(() => window.__xss)) && !(await p.$('img[src=x]')) && await text(p, '#eduAsk') === evil);

    const full = await open(b, { lib: [act(1)] });
    await full.evaluate(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'dryray_library_v1') throw new DOMException('pilns', 'QuotaExceededError'); return set.call(this, k, v); }; });
    await full.click('#libNew'); await full.fill('#edTitle', 'Pilns'); await fill(full, 0, 'A?', ['1', '2']); await full.click('#edSave');
    ok('pilna krātuve: pasaka un darbu nepazaudē', /neļauj saglabāt/.test(await text(full, '#edError')) && await full.inputValue('#edTitle') === 'Pilns' && await full.isVisible('#editor'));
    await full.click('#edBackBtn'); await confirm(full); await onCard(full, 'Aktivitāte 1', 'remove'); await confirm(full);
    ok('pilna krātuve: neizdzēstu nerāda kā dzēstu', (await titles(full)).join() === 'Aktivitāte 1');

    const broken = await open(b, { raw: '{nav json' });
    ok('bojāta bibliotēka netraucē un kopija paliek', (await titles(broken, 'libDemos')).length === 6 && await broken.evaluate(() => localStorage.getItem('dryray_library_v1_bojats')) === '{nav json');
    const partly = await open(b, { lib: [act(1), { title: 5 }] });
    ok('viena bojāta aktivitāte neaizskar pārējās', (await titles(partly)).join() === 'Aktivitāte 1' && await partly.evaluate(() => !!localStorage.getItem('dryray_library_v1_bojats')));
    await partly.click('#libNew'); await partly.fill('#edTitle', 'x');
    ok('aizverot lapu ar nesaglabātu darbu, pārlūks pārjautā', await partly.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; }));
    await clean(p); await clean(full); await clean(broken);
  },

  async pieejamiba(b) {
    for (const lang of ['lv', 'en']) {
      const p = await open(b, { lib: [act(1), act(2, { about: 'Apraksts' })], lang });
      const check = async (name) => {
        await p.evaluate(axe);
        const v = await p.evaluate(() => window.axe.run(document, { resultTypes: ['violations'] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes[0].target}`)));
        ok(`axe ${lang}, ${name}`, !v.length, v);
      };
      await check('bibliotēka');
      await p.click('#libOwn [data-act=edit]'); await p.locator('.q summary').first().click(); await p.click('.ed-paste summary'); await check('redaktors');
      await p.fill('#edTitle', ''); await p.click('#edSave'); await check('redaktors ar kļūdu');
      await p.click('#edBackBtn'); await p.waitForSelector('dialog[open]'); await p.click('#confirmOk'); await p.click('#libOwn [data-act=use]'); await visible(p, 'setup'); await check('izvēlēta aktivitāte');
    }
    // Tikai ar tastatūru: izveido, saglabā un izvēlas.
    const p = await open(b, { go: false });
    const press = async (...k) => { for (const x of k) await p.keyboard.press(x); };
    await p.focus('#eduLibraryBtn'); await press('Enter'); await visible(p, 'library');
    await p.focus('#libNew'); await press('Enter'); await visible(p, 'editor');
    await p.focus('#edTitle'); await p.keyboard.type('Tastatūra');
    await p.focus('.q textarea'); await p.keyboard.type('Cik?'); await press('Tab'); await press('ArrowDown'); // otrā atbilde pareiza
    await p.focus('.q-answer:nth-of-type(1) input[type=text]'); await p.keyboard.type('1'); await press('Tab', 'Tab'); await p.keyboard.type('2');
    await p.focus('#edSave'); await press('Enter'); await visible(p, 'library');
    const [a] = await stored(p);
    ok('tikai ar tastatūru izveido aktivitāti', a?.title === 'Tastatūra' && a.questions[0].correct === 1 && a.questions[0].answers.join() === '1,2', a);
    ok('vienādām pogām ir atšķirīgi nosaukumi', new Set(await p.$$eval('.card button', (l) => l.map((x) => x.getAttribute('aria-label')))).size === await p.locator('.card button').count());
    await clean(p);
  },

  async ekrani(b) {
    const SIZES = { 3840: [3840, 2160], 1920: [1920, 1080], 1366: [1366, 768], 1280: [1280, 800, 1], 1180: [1180, 820, 1], 1024: [1024, 768, 1], 820: [820, 1180, 1], 768: [768, 1024, 1], 844: [844, 390, 1], 390: [390, 844, 1], 360: [360, 640, 1], 320: [320, 568, 1] };
    const long = 'Ļoti garš nosaukums par dalīšanu un daudzciparuskaitļureizināšanaspaņēmieniem 5.';
    const lib = [act(1, { title: long.slice(0, 80), about: long.repeat(3), category: 'Garākais kategorijas nosaukums olimpiādēm', time: 600, rounds: 20 }), act(2)];
    for (const w of part.split(',')) for (const lang of ['lv', 'en']) {
      const [width, height, touch] = SIZES[w];
      const p = await open(b, { vp: { width, height }, touch: !!touch, lib, lang });
      const look = async (name, root) => {
        const r = await p.evaluate(([root, touch]) => {
          const all = [...document.querySelectorAll(`${root} :is(button,input:not([hidden]),select,textarea,h1,h2,h3,summary)`)].filter((n) => n.offsetParent && !n.closest('.sr-only'));
          const box = (n) => n.getBoundingClientRect(), id = (n) => n.id || n.dataset.act || n.dataset.q || n.textContent.trim().slice(0, 20);
          return {
            wide: document.documentElement.scrollWidth - innerWidth,
            who: [...document.querySelectorAll('body *')].filter((n) => box(n).right > innerWidth + 1 && n.offsetParent).map((n) => n.tagName + id(n)).slice(0, 5),
            out: all.filter((n) => box(n).left < -1 || box(n).right > innerWidth + 1).map(id),
            cut: all.filter((n) => n.tagName === 'BUTTON' && !n.matches('.hex') && n.scrollWidth > n.clientWidth + 1).map(id),
            small: touch ? all.filter((n) => /BUTTON|SELECT|TEXTAREA|SUMMARY/.test(n.tagName) && (box(n).height < 43 || box(n).width < 39)).map(id) : []
          };
        }, [root, touch]);
        ok(`${w} ${lang}, ${name}`, r.wide <= 0 && !r.out.length && !r.cut.length && !r.small.length, r);
        fs.mkdirSync('shots', { recursive: true });
        if (lang === 'lv') await p.screenshot({ path: `shots/bib_${w}_${name.replace(/[^a-z]/gi, '')}.png` });
      };
      await look('biblioteka', '#library');
      await p.click('#libOwn .card:last-child [data-act=edit]'); await visible(p, 'editor'); await p.locator('.q summary').first().click();
      await look('redaktors', '#editor');
      const hid = await p.evaluate(() => { const t = document.querySelector('.q [data-why]'); t.focus(); const a = t.getBoundingClientRect(), f = document.querySelector('.ed-foot').getBoundingClientRect(); return a.bottom > f.top + 1 && a.top < f.bottom; });
      ok(`${w} ${lang}, fokusētais lauks nav zem pogas`, !hid);
      await p.click('#edBackBtn'); await visible(p, 'library'); await p.click('#libOwn .card:last-child [data-act=use]'); await visible(p, 'setup');
      await look('izveleta', '#eduSetup');
      const hex = await p.evaluate(() => { const v = document.querySelector('[data-edu-cur=task]').getBoundingClientRect(), h = document.querySelector('[data-edu-cell=task]').getBoundingClientRect(); return v.bottom <= h.bottom + 1 && v.left >= h.left && v.right <= h.right; });
      ok(`${w} ${lang}, garš nosaukums paliek šūnā`, hex);
      await p.click('#eduGoBtn'); await visible(p, 'edu'); await look('stunda', '#edu');
      await p.context().close();
    }
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { ok('grupa pabeigta', false, [e.stack, L_ERR]); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
