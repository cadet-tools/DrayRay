// Posms 04: Google pieteikšanās un sinhronizācija ar Drive, viss IMITĒTS (Google skripts un Drive serveris).
// Lietojums: node drive.cjs <ports>. Divi pārlūka konteksti ir divas viena lietotāja ierīces.
// Īsts Google konts šeit netiek pārbaudīts.
const path = require('path');
const { pathToFileURL } = require('url');
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} drive | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const base = `http://127.0.0.1:${port}/`;
const jwt = (claims) => `x.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.y`;
const USERS = {
  a: { sub: '111', permissionId: 'p-111', email: 'a@example.com', name: 'A Tests' },
  b: { sub: '222', permissionId: 'p-222', email: 'b@example.com', name: 'B Tests' }
};

// Viens imitēts Drive katram kontam.
const stores = { a: new Map(), b: new Map() };
let nextId = 1, uploads = 0;
const serveDrive = async (route) => {
  const request = route.request(), url = new URL(request.url()), method = request.method();
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PATCH,DELETE' };
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  const who = (request.headers().authorization || '').replace('Bearer token-', '');
  const files = stores[who];
  if (!files) return route.fulfill({ status: 401, headers: cors, body: '' });
  const json = (body) => route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(body) });
  if (url.pathname === '/drive/v3/about') return json({ user: { permissionId: USERS[who].permissionId, emailAddress: USERS[who].email } });
  if (url.pathname === '/drive/v3/files') return json({ files: [...files].map(([id, f]) => ({ id, name: f.name })) });
  if (url.pathname === '/upload/drive/v3/files' && method === 'POST') {
    const parts = request.postData().split(/\r\n/).filter((line) => line.startsWith('{'));
    const id = `f${nextId++}`;
    files.set(id, { name: JSON.parse(parts[0]).name, body: parts[1] });
    uploads++;
    return json({ id });
  }
  const id = url.pathname.split('/').pop();
  if (!files.has(id)) return route.fulfill({ status: 404, headers: cors, body: '' });
  if (method === 'PATCH') { files.get(id).body = request.postData(); uploads++; return json({ id }); }
  if (method === 'DELETE') { files.delete(id); return route.fulfill({ status: 204, headers: cors }); }
  return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: files.get(id).body });
};

const gsi = `
  window.google = { accounts: {
    id: {
      initialize: (o) => { window.__gsi = o; },
      renderButton: (box) => { const x = document.createElement('button'); x.id = 'fakeGoogle'; x.textContent = 'IMITĒTS Google'; x.onclick = () => window.__gsi.callback({ credential: window.__credential }); box.replaceChildren(x); },
      disableAutoSelect() {} },
    oauth2: {
      initTokenClient: (o) => ({ requestAccessToken: () => { window.__asked = o; setTimeout(() => (window.__deny ? o.error_callback({ type: 'popup_closed' }) : o.callback({ access_token: 'token-' + window.__who, expires_in: 3600 }))); } }),
      hasGrantedAllScopes: () => true } } };`;

async function device(browser, who, viewport = { width: 1366, height: 768 }) {
  const c = await L.ctx(browser, viewport);
  await c.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ contentType: 'text/javascript', body: gsi }));
  // Pārtvertie pieprasījumi setOffline neievēro: bez interneta tos pārtrauc pašu.
  await c.route('https://www.googleapis.com/**', (r) => (c.down ? r.abort('internetdisconnected') : serveDrive(r)));
  const p = await c.newPage();
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(e.message));
  await p.goto(`${base}#/konts-dati`);
  await p.waitForSelector('#info[data-route=konts-dati]');
  await provide(p, who);
  return { c, p };
}

// Imitēto sniedzēju ieliek pēc katras pārlādes: repozitorijā klienta ID nav.
async function provide(p, who) {
  const user = USERS[who];
  await p.evaluate(async ({ who, credential }) => {
    window.__who = who;
    window.__credential = credential;
    const A = await import('/src/account/auth.js');
    const { googleProvider } = await import('/src/account/google.js');
    A.setAuthProvider(googleProvider('test-id', { onChange: A.authChanged, onError: console.error }));
  }, { who, credential: jwt({ iss: 'https://accounts.google.com', aud: 'test-id', sub: user.sub, name: user.name, email: user.email, exp: 4102444800 }) });
}

const go = async (p, route) => { await p.evaluate((r) => { location.hash = `#/${r}`; }, route); await p.waitForSelector(`#info[data-route="${route}"]`, { state: 'visible' }); };
const signIn = async (p) => { await go(p, 'pieteikties'); await p.click('#signIn'); await p.click('#fakeGoogle'); await go(p, 'konts-dati'); };
const state = (p, want) => p.waitForSelector(`#driveStatus[data-state="${want}"]`, { timeout: 10000 });
const add = (p, score, extra = {}) => p.evaluate(async ({ score, extra }) => (await import('/src/results.js')).addResult({ exercise: 'p3', participant: 0, shots: [{ u: 0.5, v: 0.5, score, time: 1 }], ...extra }).eventId, { score, extra });
const totals = (p) => p.evaluate(async () => (await import('/src/results.js')).listResults().filter((r) => !r.group).map((r) => r.total).sort((a, b) => a - b).join());
const sync = async (p) => { await p.click('#driveNow'); await p.waitForTimeout(100); await state(p, 'ok'); };
const remoteText = (who) => [...stores[who].values()].map((f) => f.body).join('\n');

async function lessons() {
  const M = await import(pathToFileURL(path.join(__dirname, '../../app/src/data/model.js')).href);
  const doc = (course) => ({ format: M.FORMAT, version: M.VERSION, course });
  const a = doc({ x: { read: true, checks: [1], series: 2, done: 0 } }), b = doc({ x: { quiz: true, checks: [0, 1], series: 1, done: 5 }, y: { read: true } });
  const m = M.merge(a, b).course;
  ok('kursa progress tikai krājas, secība neietekmē', m.x.read && m.x.quiz && m.x.checks.join() === '0,1' && m.x.series === 2 && m.x.done === 5 && m.y.read
    && JSON.stringify(M.merge(b, a).course) === JSON.stringify(m), m);
}

(async () => {
  await lessons();
  const browser = await L.launch();
  const one = await device(browser, 'a');
  const p = one.p;
  await add(p, 7);
  await add(p, 99, { group: true, name: 'Grupas Dalībnieks' });
  ok('bez pieteikšanās sinhronizācijas nav', !(await p.$('#driveSync h2')));
  await signIn(p);
  ok('pēc pieteikšanās piedāvā ieslēgt, Drive vēl neprasa', !!(await p.$('#driveOn')) && !(await p.evaluate(() => window.__asked)) && stores.a.size === 0);
  await p.fill('#profileName', 'Anna'); await p.click('#profileForm button');
  await p.click('#driveOn'); await state(p, 'ok');
  ok('prasa tikai programmas mapes atļauju', (await p.evaluate(() => window.__asked.scope)) === 'https://www.googleapis.com/auth/drive.appdata');
  ok('viens fails ar individuālo sēriju un segvārdu', stores.a.size === 1 && remoteText('a').includes('"total":7') && remoteText('a').includes('Anna'), remoteText('a'));
  ok('bez paroles nodarbības sērija ar vārdu Drive nenonāk', !remoteText('a').includes('"total":99') && !remoteText('a').includes('Grupas Dalībnieks') && (await p.getAttribute('#leaderStatus', 'data-state')) === 'new', remoteText('a'));
  const password = async (d, value, repeat, remember = false) => {
    await d.fill('#leaderPassword', value);
    if (repeat !== undefined) await d.fill('#leaderRepeat', repeat);
    if (remember) await d.check('#leaderRemember');
    await d.click('#leaderForm button');
  };
  const leaderIs = (d, want) => d.waitForSelector(`#leaderStatus[data-state="${want}"]`, { timeout: 20000 });
  await p.fill('#leaderPassword', 'pusē ierakstīta'); await sync(p);
  ok('sinhronizācija neizdzēš pusē ierakstītu paroli', (await p.inputValue('#leaderPassword')) === 'pusē ierakstīta');
  await password(p, 'isa', 'isa');
  ok('īsu paroli nepieņem', /12/.test(await p.textContent('#leaderError')));
  await password(p, 'ļoti-gara-parole-1', 'ļoti-gara-parole-2');
  ok('nesakrītošas nepieņem', (await p.textContent('#leaderError')) !== '' && !remoteText('a').includes('"leader"'));
  ok('pasaka, ka paroli nevar atjaunot', /nevar atjaunot/.test(await p.textContent('#driveSync')));
  await password(p, 'ļoti-gara-parole-1', 'ļoti-gara-parole-1');
  await leaderIs(p, 'open');
  ok('ar paroli dalībnieku dati Drive ir tikai šifrēti', remoteText('a').includes('"leader"') && !remoteText('a').includes('Grupas Dalībnieks') && !remoteText('a').includes('"total":99'), remoteText('a'));
  ok('paroli un atslēgu bez „Atcerēties” neglabā', await p.evaluate(() => !JSON.stringify({ ...localStorage, ...sessionStorage }).includes('gara-parole') && !JSON.parse(localStorage.getItem('dryray_sync_v1')).keys));
  ok('ne marķieri, ne e-pastu, ne Google numuru neglabā', await p.evaluate(() => !/token-a|a@example|p-111|"111"/.test(JSON.stringify({ ...localStorage, ...sessionStorage }))));
  const before = uploads;
  await sync(p);
  ok('bez izmaiņām neaugšupielādē', uploads === before, { before, uploads });

  const two = await device(browser, 'a', { width: 390, height: 844 });
  const q = two.p;
  await add(q, 5);
  await signIn(q);
  await q.click('#driveOn'); await state(q, 'ok');
  ok('otra ierīce saņem pirmās sēriju un segvārdu', (await totals(q)) === '5,7' && (await q.inputValue('#profileName')) === 'Anna', [await totals(q), await q.inputValue('#profileName')]);
  ok('katrai ierīcei savs fails', stores.a.size === 2);
  await leaderIs(q, 'locked');
  await password(q, 'nepareiza-parole-1');
  await q.waitForFunction(() => document.getElementById('leaderError')?.textContent);
  const leaderHidden = () => q.evaluate(async () => (await import('/src/results.js')).listResults().filter((r) => r.group).length);
  ok('ar nepareizu paroli datus neatver un Drive neaiztiek', (await leaderHidden()) === 0 && remoteText('a').includes('"leader"'));
  await password(q, 'ļoti-gara-parole-1', undefined, true);
  await leaderIs(q, 'open');
  ok('ar pareizo paroli otra ierīce saņem nodarbības sēriju', (await leaderHidden()) === 1);
  await sync(p);
  ok('pirmā ierīce saņem otrās sēriju', (await totals(p)) === '5,7', await totals(p));
  ok('telefonā lapa nav platāka par ekrānu', await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await add(p, 9);
  await p.waitForTimeout(4500);
  ok('jaunu sēriju augšupielādē pati', remoteText('a').includes('"total":9'));

  await go(p, 'konts-privatums'); await p.click('#resultsDelete');
  ok('dzēšot brīdina par citām ierīcēm', /ierīcēs/.test(await p.textContent('dialog[open]')));
  await p.click('#confirmOk');
  await go(p, 'konts-dati'); await sync(p); await sync(q);
  ok('dzēstais pazūd arī otrā ierīcē un neatgriežas', (await totals(q)) === '' && (await totals(p)) === '', [await totals(p), await totals(q)]);

  two.c.down = true;
  await q.context().setOffline(true);
  await add(q, 3);
  await q.click('#driveNow'); await state(q, 'offline');
  ok('bez interneta sērija paliek ierīcē un stāvoklis to pasaka', (await totals(q)) === '3');
  two.c.down = false;
  await q.context().setOffline(false);
  await state(q, 'ok');
  ok('atjaunojoties internetam sinhronizē pati', remoteText('a').includes('"total":3'));

  await p.reload(); await p.waitForSelector('#info[data-route=konts-dati]'); await provide(p, 'a');
  await p.waitForSelector('#driveNow'); await state(p, 'login');
  ok('pēc pārlādes redz „Jāpieslēdzas”', (await p.textContent('#navRoleSub')) === 'Jāpieslēdzas');
  await p.click('#driveNow'); await state(p, 'ok');
  ok('ar vienu klikšķi pieslēdzas un saņem jauno', (await totals(p)) === '3');

  await p.reload(); await p.waitForSelector('#info[data-route=konts-dati]'); await provide(p, 'b');
  await p.click('#driveNow'); await state(p, 'account');
  ok('cita konta Drive neko neieraksta', stores.b.size === 0);

  await provide(p, 'a');
  await p.evaluate(() => { window.__deny = true; });
  await p.click('#driveNow'); await state(p, 'denied');
  await p.evaluate(() => { window.__deny = false; });
  await p.click('#driveNow'); await state(p, 'ok');
  ok('atteikta atļauja neko nesalauž', true);

  ok('pēc pārlādes bez „Atcerēties” prasa paroli', (await p.getAttribute('#leaderStatus', 'data-state').catch(() => null)) !== 'open');
  await sync(p);
  if (await p.$('#leaderForm')) await password(p, 'ļoti-gara-parole-1');
  const exported = async (d) => {
    await go(d, 'konts-privatums');
    const [file] = await Promise.all([d.waitForEvent('download'), d.click('#dataExport')]);
    const text = require('fs').readFileSync(await file.path(), 'utf8');
    await go(d, 'konts-dati');
    return text;
  };
  ok('atcerētā atslēga lejupielādētajos datos nenonāk', (await q.evaluate(() => !!JSON.parse(localStorage.getItem('dryray_sync_v1')).keys)) && !(await exported(q)).includes('keys'));
  // 04-08: grupas un dalībnieki starp vadītāja ierīcēm, arī dzēšana.
  const groups = (d, list) => d.evaluate(async (list) => (await import('/src/flow/groups.js')).writeGroups(list), list);
  const names = (d) => d.evaluate(async () => [
    (await import('/src/flow/groups.js')).listGroups().map((g) => `${g.name}:${g.members.join('+')}`).sort().join(),
    (await import('/src/data/people.js')).loadPeople().list.map((x) => `${x.name} ${x.surname}`).sort().join()].join(' | '));
  const person = (d, id, name) => d.evaluate(async ({ id, name }) => (await import('/src/data/people.js')).upsertPerson({ id, name, surname: 'Koks', values: {}, time: 1 }), { id, name });
  await groups(p, [{ name: '7.a', members: ['Anna Kalns', 'Juris Ozols'] }]);
  await person(p, 'id1', 'Eva'); await person(p, 'id2', 'Ivo');
  await sync(p); await sync(q);
  ok('grupas un dalībnieki nonāk otrā ierīcē', (await names(q)) === '7.a:Anna Kalns+Juris Ozols | Eva Koks,Ivo Koks', await names(q));
  await groups(q, [{ name: '7.a', members: ['Anna Kalns'] }]);
  await q.evaluate(async () => { const P = await import('/src/data/people.js'); const data = P.loadPeople(); data.list = data.list.filter((x) => x.id !== 'id2'); P.savePeople(data); });
  await sync(q); await sync(p);
  ok('labota grupa un dzēsts dalībnieks mainās arī pirmajā', (await names(p)) === '7.a:Anna Kalns | Eva Koks', await names(p));
  await groups(p, []); await sync(p); await sync(q); await sync(p);
  ok('dzēsta grupa neatgriežas', (await names(p)) === ' | Eva Koks' && (await names(q)) === ' | Eva Koks', [await names(p), await names(q)]);
  await groups(q, [{ name: '7.a', members: ['Jauns Koks'] }]); await sync(q); await sync(p);
  ok('grupu ar to pašu nosaukumu var izveidot no jauna', (await names(p)).startsWith('7.a:Jauns Koks'), await names(p));
  ok('dalībnieku vārdi Drive nav lasāmi', !['Ivo', 'Eva', 'Juris', 'Jauns', '7.a'].some((n) => remoteText('a').includes(n)), remoteText('a'));
  await person(p, 'id3', 'Pirmais'); await sync(p); await sync(q);
  await q.evaluate(async () => { const P = await import('/src/data/people.js'); const data = P.loadPeople(); data.list = data.list.filter((x) => x.id !== 'id1'); P.savePeople(data); });
  await sync(q); await sync(p); await sync(p);
  ok('pirmajā reizē sinhronizēts dalībnieks pēc dzēšanas citā ierīcē neatgriežas', (await names(p)).endsWith('Pirmais Koks') && !(await names(p)).includes('Eva'), await names(p));

  // Aizmirsta parole: trešā ierīce to nezina, dzēš šifrēto kopiju, ierīcēs dati paliek.
  const three = await device(browser, 'a');
  await signIn(three.p);
  await three.p.click('#driveOn'); await leaderIs(three.p, 'locked');
  await three.p.click('#leaderReset'); await three.p.click('#confirmOk');
  await three.p.waitForSelector('#leaderReset', { state: 'detached', timeout: 20000 });
  ok('„Aizmirsu paroli” izdzēš šifrēto kopiju', !remoteText('a').includes('"leader"'));
  await sync(p);
  ok('ierīcē dati paliek un ar veco atslēgu šifrējas no jauna vai prasa paroli', (await names(p)).includes('Pirmais Koks'), await names(p));
  await three.c.close();

  await p.click('#driveDelete'); await p.click('#confirmOk');
  await p.waitForFunction(() => !document.querySelector('#driveDelete'));
  ok('Drive kopiju izdzēš, dati ierīcē paliek', stores.a.size === 0 && (await totals(p)) === '3');
  ok('lapas kļūdu nav', !p.errors.length && !q.errors.length, [...p.errors, ...q.errors]);
  await browser.close();
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(`KĻŪDA ${e.stack}`); process.exit(1); });
