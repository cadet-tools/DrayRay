// Vairāki konti vienā pārlūkā (B-21 līdz B-23): dati paliek nodalīti, nekas nepazūd. Konti ir IMITĒTI, dati izdomāti.
// Lietojums: node konti-dati.cjs <ports>
const L = require('./lib.cjs');
const base = `http://127.0.0.1:${process.argv[2]}/`;
let bad = 0, total = 0;
const ok = (name, pass, info = '') => { total++; if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} konti-dati | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

const seed = () => {
  const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  put('dryray_settings_v1', { role: 'instructor', setup: { names: ['Anna Ozola'], groupName: 'A grupa' } });
  put('dryray_groups_v1', [{ name: 'A grupa', members: ['Anna Ozola'] }]);
  put('dryray_people_v1', { optionsV: 2, fields: ['Klase'], fieldsSet: true, list: [{ id: 'p1', name: 'Anna', surname: 'Ozola', values: {}, time: Date.now(), manual: true }] });
  put('dryray_profile_v1', { name: 'Konts A', updatedAt: 5 });
  put('dryray_course_v1', { lessons: { safety: { read: true, done: 5 } } });
  put('dryray_results_v1', { deviceId: 'd', deleted: [], list: [{ eventId: 'ra', deviceId: 'd', time: Date.now(), exercise: 'p5', participant: 0, group: false, total: 40, shots: [] }] });
  put('dryray_sync_v1', { on: true, owner: 'drive-a', device: 'd1', ready: true });
};
const state = () => {
  const j = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
  return {
    people: (j('dryray_people_v1')?.list || []).map((p) => p.name), groups: (j('dryray_groups_v1') || []).map((g) => g.name),
    results: (j('dryray_results_v1')?.list || []).length,
    profile: j('dryray_profile_v1')?.name || '', course: Object.keys(j('dryray_course_v1')?.lessons || {}), sync: j('dryray_sync_v1')?.owner || '',
    names: j('dryray_settings_v1')?.setup?.names?.filter(Boolean) || [], group: j('dryray_settings_v1')?.setup?.groupName || ''
  };
};
const empty = (s) => !s.people.length && !s.groups.length && !s.profile && !s.results && !s.course.length && !s.sync && !s.names.length && !s.group;
const full = (s) => s.people.join() === 'Anna' && s.groups.join() === 'A grupa' && s.profile === 'Konts A' && s.results === 1 && s.course.join() === 'safety' && s.sync === 'drive-a' && s.names.join() === 'Anna Ozola' && s.group === 'A grupa';

(async () => {
  const b = await L.launch();
  try {
    const c = await L.ctx(b, { width: 1366, height: 768 });
    const p = await c.newPage();
    p.setDefaultTimeout(15000);
    const errs = [];
    p.on('pageerror', (e) => { if (!e.message.includes('getUserMedia')) errs.push(e.message); }); // about:blank nav kameras
    const as = (sub) => p.evaluate(async (sub) => {
      const A = await import('/src/account/auth.js');
      let who = sub;
      A.setAuthProvider({ user: () => (who ? { sub: who, name: who, email: `${who}@example.com` } : null), signOut: async () => { who = null; } });
    }, sub);
    const leave = () => p.evaluate(async () => (await import('/src/account/views.js')).signOut());
    const wait = (fn) => p.waitForFunction(fn).catch(() => {});
    const now = () => p.evaluate(state);

    await p.goto(base + '#/par'); await p.evaluate(seed);
    await p.goto('about:blank'); await p.goto(base + '#/dalibnieki');
    await p.waitForSelector('#intro', { state: 'detached' });
    await as('a'); await wait(() => localStorage.dryray_owner_v1 && JSON.parse(localStorage.dryray_profile_v1 || '{}').name === 'Konts A');
    ok('esošie dati paliek pirmajam, kas pieslēdzas', full(await now()), await now());
    await leave(); await wait(() => localStorage.dryray_owner_v1 === '');
    ok('pēc izrakstīšanās konta datus nerāda', empty(await now()), await now());
    ok('pārlūkā neglabā konta numuru', !(await p.evaluate(() => JSON.stringify({ ...localStorage }))).match(/@a"|"a"/), '');
    ok('ekrānā nav iepriekšējā konta vārdu un grupas', !(await p.locator('body').innerText()).includes('Anna Ozola'));
    await as('b'); await wait(() => !!localStorage.dryray_owner_v1);
    ok('otrs konts neredz pirmā dalībniekus, grupas, profilu, kursu un sinhronizāciju', empty(await now()), await now());
    await p.evaluate(async () => { const g = await import('/src/flow/groups.js'); g.writeGroups([{ name: 'B grupa', members: ['Bruno Kalns'] }]); (await import('/src/data/profile.js')).saveProfile('Konts B'); });
    await p.evaluate(() => { location.hash = '#/konts-privatums'; });
    await p.waitForSelector('#dataDelete');
    const [file] = await Promise.all([p.waitForEvent('download').catch(() => null), p.click('#dataExport')]).catch(() => [null]);
    const text = file ? require('fs').readFileSync(await file.path(), 'utf8') : '';
    ok('eksportā ir tikai sava konta dati', text.includes('B grupa') && !text.includes('Anna') && !text.includes('Konts A') && !text.includes('drive-a'), text.slice(0, 300));
    await p.click('#dataDelete'); await p.click('#confirmOk');
    await p.waitForTimeout(1500);
    await p.waitForSelector('#intro', { state: 'detached' }).catch(() => {});
    await as('a'); await wait(() => localStorage.dryray_owner_v1 && JSON.parse(localStorage.dryray_profile_v1 || '{}').name === 'Konts A');
    ok('otra konta datu dzēšana pirmā datus neskar, atgriežoties viss ir vietā', full(await now()), await now());

    const phone = await L.ctx(b, { width: 390, height: 844 }, { isMobile: true, hasTouch: true });
    const m = await phone.newPage();
    m.on('pageerror', (e) => { if (!e.message.includes('getUserMedia')) errs.push(e.message); });
    const titles = async (route) => { await m.goto('about:blank'); await m.goto(`${base}#/${route}`); await m.waitForSelector('#intro', { state: 'detached' }); await m.waitForTimeout(300); return m.evaluate(() => [location.hash, document.title]); };
    const home = await titles('');
    for (const route of ['dalibnieki', 'nodarbiba']) {
      const seen = await titles(route);
      ok(`telefonā #/${route}: adrese un nosaukums atbilst sākumam (B-23)`, seen[1] === home[1] && !seen[0].includes(route), { seen, home });
    }
    ok('lapās nav kļūdu', !errs.length, errs);
  } finally { await b.close(); }
  console.log(`${total - bad}/${total}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('KĻŪDA konti-dati |', e.message); process.exit(1); });
