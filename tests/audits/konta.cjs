// 04. posma pamati: datu modelis, licences noteikumi, Google sniedzējs (IMITĒTS), profils un privātums.
// Lietojums: node konta.cjs <ports>. Īsta Google pieteikšanās šeit netiek pārbaudīta.
const path = require('path');
const { pathToFileURL } = require('url');
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} konta | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const load = (f) => import(pathToFileURL(path.join(__dirname, '../../app/src', f)).href);
const base = `http://127.0.0.1:${port}/`;
const jwt = (claims) => `x.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.y`;
const CLAIMS = { iss: 'https://accounts.google.com', aud: 'test-id', sub: '1234567890', name: 'Jānis Tests', email: 'tests@example.com', exp: 4102444800 };

async function modules() {
  const M = await load('data/model.js');
  const doc = (x) => ({ format: M.FORMAT, version: M.VERSION, ...x });
  const rec = (id, time, extra = {}) => ({ eventId: id, deviceId: 'd', time, group: false, exercise: 'p5', participant: 0, total: 0, shots: [], ...extra });
  const a = doc({ results: [rec('a', 1), rec('b', 2)], profile: { name: 'Vecais', updatedAt: 1 }, settings: { values: { shotCount: 3, cameraProfile: 'ir' }, updatedAt: 9 } });
  const b = doc({ results: [rec('b', 2), rec('c', 3)], profile: { name: 'Jaunais', updatedAt: 5 }, settings: { values: { shotCount: 10 }, updatedAt: 2 } });
  const m = M.merge(a, b);
  ok('sērijas apvieno pēc ID bez dubultiem', m.results.map((r) => r.eventId).join() === 'a,b,c', m.results);
  ok('profilam un iestatījumiem uzvar jaunākais', m.profile.name === 'Jaunais' && m.settings.values.shotCount === 3, m);
  ok('kameras iestatījumi dokumentā nenonāk', !('cameraProfile' in m.settings.values), m.settings);
  ok('secība nemaina rezultātu, atkārtota apvienošana neko nemaina', JSON.stringify(M.merge(b, a)) === JSON.stringify(m) && JSON.stringify(M.merge(m, m)) === JSON.stringify(m));
  const del = M.merge(m, doc({ deleted: [{ id: 'b', time: 7 }] }));
  ok('dzēstā sērija neatgriežas', M.merge(del, a).results.map((r) => r.eventId).join() === 'a,c', M.merge(del, a).results);
  ok('sinhronizē individuālos un nodarbību ierakstus, neatzīmētus ne', [rec('g', 1, { group: true }), rec('o', 1, { group: undefined }), rec('s', 1)].filter(M.syncable).map((r) => r.eventId).join() === 'g,s');
  ok('bojātu vai svešu dokumentu neņem vērā', M.merge({ format: 'cits', results: [rec('z', 1)] }, null).results.length === 0 && M.merge(a, 'x').results.length === 2);

  const E = await load('access/entitlements.js');
  const on = { enforce: true, now: 1000 };
  ok('izstrādē viss atvērts bez pieslēgšanās', E.ENFORCE === false && E.access().canStart);
  ok('ar maksu: bez pieslēgšanās nesāk', E.access({}, on).reason === 'signIn');
  let trials = [];
  for (const id of ['1', '2', '2', '3']) trials = E.useTrial(trials, id);
  ok('viens eventId neskaitās divreiz', trials.length === 3 && E.FREE_TRIALS === 2);
  const used = E.access({ user: { sub: '1' }, trials }, on);
  ok('pēc diviem izmēģinājumiem nesāk, bet rezultātus redz', !used.canStart && used.canViewResults && used.reason === 'trialsUsed', used);
  ok('derīga licence ļauj, beigusies neļauj', E.access({ user: {}, trials, license: { until: 2000 } }, on).canStart && !E.access({ user: {}, trials, license: { until: 500 } }, on).canStart);

  const G = await load('account/google.js');
  ok('ID marķieri nolasa pēc sub, ar latviešu burtiem', G.readIdToken(jwt(CLAIMS), 'test-id').sub === '1234567890' && G.readIdToken(jwt(CLAIMS), 'test-id').name === 'Jānis Tests');
  const rejects = [{ aud: 'cits' }, { iss: 'https://evil.example' }, { exp: 1 }, { sub: '' }].map((x) => { try { G.readIdToken(jwt({ ...CLAIMS, ...x }), 'test-id'); return false; } catch (_) { return true; } });
  ok('svešu, beigušos vai nepilnu marķieri noraida', rejects.every(Boolean), rejects);
}

async function browser() {
  const b = await L.launch();
  const c = await L.ctx(b, { width: 1366, height: 768 });
  const p = await c.newPage();
  const errs = [], outside = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('request', (r) => { if (!r.url().startsWith(base)) outside.push(r.url()); });
  await p.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ contentType: 'text/javascript', body: `
    window.google = { accounts: { id: {
      initialize: (o) => { window.__gsi = o; },
      renderButton: (box) => { const x = document.createElement('button'); x.id = 'fakeGoogle'; x.textContent = 'IMITĒTS Google'; x.onclick = () => window.__gsi.callback({ credential: '${jwt(CLAIMS)}' }); box.append(x); },
      disableAutoSelect() {} } } };` }));
  const go = async (route) => { await p.evaluate((r) => { location.hash = `#/${r}`; }, route); await p.waitForSelector(`#info[data-route="${route}"]`, { state: 'visible' }); };
  await p.goto(`${base}#/pieteikties`);
  await p.waitForSelector('#signIn');
  ok('poga ir ieslēgta un pirms nospiešanas Google neielādē', await p.isEnabled('#signIn') && !outside.some((u) => u.includes('google')), outside);
  await p.evaluate(async () => (await import('/src/account/auth.js')).setAuthProvider(null));
  await p.waitForSelector('#signIn:disabled');
  ok('bez klienta ID poga ir izslēgta, ar žetonu „Izstrādē”', await p.isVisible('#infoBody .wip'));
  ok('paroles lauku nav', !(await p.$('#infoBody input[type=password]')));

  await p.evaluate(async () => {
    const A = await import('/src/account/auth.js');
    const { googleProvider } = await import('/src/account/google.js');
    A.setAuthProvider(googleProvider('test-id', { onChange: A.authChanged, onError: console.error }));
  });
  ok('Google skriptu neielādē, pirms nospiesta poga', !outside.some((u) => u.includes('accounts.google.com')), outside);
  await p.click('#signIn');
  await p.click('#fakeGoogle');
  await p.waitForSelector('#infoBody a[data-route=konts]');
  await go('konts');
  ok('pēc pieteikšanās redz Google vārdu un e-pastu', (await p.textContent('#infoBody dl')).includes('tests@example.com'));
  ok('augšējā joslā „Google konts”', (await p.textContent('#roleSub')) === 'Google konts');
  ok('marķieri un e-pastu neglabā', await p.evaluate(() => !/tests@example|1234567890/.test(JSON.stringify({ ...localStorage, ...sessionStorage }) + document.cookie)));
  // Profila lauks ir tikai pieteiktam: saglabā pirms izrakstīšanās.
  await go('konts-dati');
  await p.fill('#profileName', '  Anna   B  '); await p.click('#profileForm button');
  ok('profila segvārds saglabājas sakārtots', (await p.inputValue('#profileName')) === 'Anna B');
  await go('konts');
  await p.click('#signOut');
  await p.waitForSelector('#info', { state: 'hidden' });
  await go('konts');
  ok('iziet no konta: ne datu, ne profila anketas', !(await p.$('#infoBody dl')) && !(await p.$('#profileForm')));

  const add = () => p.evaluate(async () => (await import('/src/results.js')).addResult({ exercise: 'p3', participant: 0, shots: [{ u: 0.5, v: 0.5, score: 10, time: 1 }] }));
  const count = () => p.evaluate(async () => (await import('/src/results.js')).listResults().length);
  await add();
  ok('rezultātu saglabā ar atzīmi, ka nav grupas', await p.evaluate(async () => (await import('/src/results.js')).listResults()[0].group === false));
  await go('konts-privatums');
  await p.uncheck('#keepResults'); await add();
  ok('izslēgta glabāšana jaunu rezultātu neraksta', await count() === 1, await count());
  await p.reload(); await p.waitForSelector('#keepResults');
  ok('izvēle saglabājas', !(await p.isChecked('#keepResults')));
  await p.click('#resultsDelete'); await p.click('#confirmOk');
  await p.waitForFunction(() => /0/.test(document.getElementById('resultCount').textContent));
  ok('rezultātus dzēš un atstāj dzēšanas atzīmi', await count() === 0 && await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1')).deleted.length) === 1);
  ok('lapas kļūdu nav', !errs.length, errs);
  await b.close();
}

(async () => {
  await modules();
  await browser();
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(`KĻŪDA ${e.stack}`); process.exit(1); });
