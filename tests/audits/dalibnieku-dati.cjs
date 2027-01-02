// Dalībnieku dati (02.01.2027. kvalitātes pārbaude): grupas nepārraksta bez jautājuma, lauku vērtības nepazūd,
// iesāktais teksts paliek, dzēš tikai atlasītās sērijas, pārlūka „Atpakaļ” aizver logus. Dati ir izdomāti.
// Lietojums: node dalibnieku-dati.cjs <ports>
const fs = require('fs');
const L = require('./lib.cjs');
const URL = `http://127.0.0.1:${process.argv[2]}/`;
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} dalibnieku-dati | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

const seed = () => {
  const now = Date.now(), DAY = 86400000;
  const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  put('dryray_settings_v1', { role: 'instructor', setup: {} });
  put('dryray_groups_v1', [{ id: 'g1', name: '9.b', members: ['Cēzars Liepa'] }]);
  const person = (id, name, surname, group) => ({ id, name, surname, values: { Grupa: group }, time: now - DAY, manual: true });
  put('dryray_people_v1', { optionsV: 2, fields: ['Grupa'], fieldsSet: true, group: '', keepDays: 30, series: 1, passes: 1, options: {}, profiles: [], removed: [],
    list: [person('p1', 'Anna', 'Ozola', '10.a'), person('p2', 'Cēzars', 'Liepa', '9.b')] });
  const shots = [10, 8, 8, 7, 7].map((score, i) => ({ u: 0.5, v: 0.5, score, time: 1 + i * 0.4 }));
  const item = (i, name, groupName) => ({ eventId: `s${i}`, deviceId: 'd', time: now - i * 3600000, exercise: 'p5', participant: name ? 1 : 0, group: !!name, ...(name && { name, groupName }), byTarget: true, total: 40, shots });
  put('dryray_results_v1', { deviceId: 'd', deleted: [], list: [item(1, 'Anna Ozola', '10.a'), item(2, 'Anna Ozola', '10.a'), item(3, 'Cēzars Liepa', '9.b'), item(4), item(5)] });
};

(async () => {
  const b = await L.launch();
  try {
    const open = async (route) => {
      const c = await L.ctx(b, { width: 1366, height: 900 }, { acceptDownloads: true });
      const p = await c.newPage();
      p.setDefaultTimeout(15000);
      p.errs = [];
      p.on('pageerror', (e) => p.errs.push(e.message));
      await p.goto(URL + '#/par'); await p.evaluate(seed);
      await p.goto('about:blank'); p.errs.length = 0;
      await p.goto(`${URL}#/${route}`);
      await p.waitForSelector('#intro', { state: 'detached' });
      return p;
    };
    const stored = (p, key) => p.evaluate((k) => JSON.parse(localStorage[k]), key);
    const list = (p) => p.$$eval('#regBox .reg-who', (e) => e.map((x) => x.textContent).join('|'));
    const members = async (p) => (await stored(p, 'dryray_groups_v1')).filter((g) => g.name === '9.b').map((g) => g.members.join());

    let p = await open('dalibnieki');
    await p.fill('#groupName', '9.b'); await p.fill('#groupMembers', 'Jauns Cilvēks\nJauns Cilvēks');
    await p.click('#groupSave'); await p.waitForSelector('#confirmDlg[open]'); await p.click('#confirmCancel');
    ok('atceļot esošā grupa un ierakstītais paliek', (await members(p)).join('|') === 'Cēzars Liepa' && (await p.inputValue('#groupMembers')).startsWith('Jauns'), await members(p));
    await p.click('#groupSave'); await p.click('#confirmOk');
    await p.waitForFunction(() => localStorage.dryray_groups_v1.includes('Jauns Cilvēks'));
    ok('apstiprinot aizstāj, vārdus nedublē', (await members(p)).join('|') === 'Jauns Cilvēks', await members(p));

    await p.$eval('.reg-field-name', (i) => { i.value = 'Klase'; i.dispatchEvent(new Event('change')); });
    ok('pārdēvēts lauks patur vērtības', (await stored(p, 'dryray_people_v1')).list[0].values.Klase === '10.a' && (await list(p)).includes('10.a'), await list(p));
    await p.$eval('.reg-field-del', (e) => e.click());
    ok('noņemta lauka vērtības redzamas sarakstā', (await list(p)).includes('10.a'), await list(p));
    const [file] = await Promise.all([p.waitForEvent('download'), p.click('#regExport')]);
    const csv = fs.readFileSync(await file.path(), 'utf8');
    ok('un eksportā', csv.includes('Klase') && csv.includes('10.a'), csv);
    await p.click('#regBox .reg-list li:nth-child(1) button:has-text("Labot")'); await p.click('.reg-edit button.go');
    ok('pēc labošanas vērtība paliek', (await stored(p, 'dryray_people_v1')).list.find((x) => x.id === 'p1').values.Klase === '10.a');

    await p.click('#regAdd'); await p.fill('.reg-edit .reg-first', 'Zane'); await p.fill('.reg-edit .reg-last', 'Kal');
    await p.evaluate(async () => { const m = await import('/src/data/people.js'); m.upsertPerson({ id: 'x9', name: 'Kāds', surname: 'Cits', values: {}, time: Date.now() }); });
    await p.waitForFunction(() => document.querySelector('#regBox').textContent.includes('Kāds Cits'));
    await p.keyboard.type('ns');
    ok('iesāktais teksts un kursors paliek, kad pievienojas cits', await p.inputValue('.reg-edit .reg-first') === 'Zane' && await p.inputValue('.reg-edit .reg-last') === 'Kalns', await p.inputValue('.reg-edit .reg-last'));
    await p.click('.reg-edit button.go');
    ok('iesākto var saglabāt', (await list(p)).includes('Zane Kalns'), await list(p));
    ok('bez kļūdām', !p.errs.length, p.errs);
    await p.context().close();

    p = await open('rezultati');
    await p.selectOption('[data-filter=person]', 'Anna Ozola');
    ok('poga rāda, cik sēriju dzēsīs', (await p.textContent('#histClear')) === 'Dzēst atlasītās (2)', await p.textContent('#histClear'));
    await p.click('#histClear'); await p.click('#confirmOk');
    const left = async (n) => { await p.waitForFunction((x) => JSON.parse(localStorage.dryray_results_v1).list.length === x, n, { timeout: 5000 }).catch(() => {}); return stored(p, 'dryray_results_v1'); };
    let r = await left(3);
    ok('izdzēstas tikai viena dalībnieka sērijas', r.list.length === 3 && !r.list.some((x) => x.name === 'Anna Ozola') && r.deleted.length === 2, r);
    await p.click('#histClear'); await p.click('#confirmOk');
    r = await left(2);
    ok('nodarbību vēstures dzēšana neskar paša treniņus', r.list.length === 2 && r.list.every((x) => !x.group), r);
    ok('bez kļūdām rezultātos', !p.errs.length, p.errs);
    await p.context().close();

    for (const [route, click, id] of [['drosiba', '', 'safetyDlg'], ['konts-privatums', '#dataDelete', 'confirmDlg'], ['dalibnieki', '#guideBtn', 'guideDlg'], ['dalibnieki', '#regOpen', 'regDlg']]) {
      p = await open('');
      await p.evaluate((x) => { location.hash = `#/${x}`; }, route);
      if (click) await p.click(click);
      await p.waitForSelector(`#${id}[open]`);
      await p.goBack();
      await p.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 5000 }).catch(() => {});
      ok(`pārlūka „Atpakaļ” aizver ${id}`, !(await p.locator('dialog[open]').count()));
      await p.context().close();
    }
  } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('KĻŪDA dalibnieku-dati |', e.message); process.exit(1); });
