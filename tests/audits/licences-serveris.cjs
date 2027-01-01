// Posms 10: licenču serveris (licences/Code.gs) atmiņā ar imitētu Google tabulu un marķieru pārbaudi, un programmas
// licences lapas pret to. Īsts Google Apps Script un īsta Google pieteikšanās šeit netiek pārbaudīti.
// Lietojums: node licences-serveris.cjs <ports>
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} licencserveris | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const pair = crypto.generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'der' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
const publicKey = pair.publicKey.toString('base64');
const CLIENT = '380877993224-tk5i524uqj3v230mng4g8cmrj5nos7rr.apps.googleusercontent.com';
const USERS = { owner: { sub: '900', email: 'owner@example.com' }, one: { sub: '101', email: 'one@example.com' }, two: { sub: '102', email: 'two@example.com' } };
const claims = (who, extra = {}) => ({ iss: 'https://accounts.google.com', aud: CLIENT, exp: 4102444800, email_verified: 'true', name: who, ...USERS[who], ...extra });
const jwt = (c) => `x.${Buffer.from(JSON.stringify(c)).toString('base64url')}.y`;

// Minimāla Apps Script vide. Marķiera parakstu šeit „pārbauda” tikai forma.
function server() {
  const tabs = new Map(), cache = new Map();
  let now = Date.now();
  const sheet = () => {
    const rows = [];
    return {
      rows, appendRow: (r) => rows.push([...r]), getLastRow: () => rows.length,
      getDataRange: () => ({ getValues: () => rows.map((r) => r.map((v) => (typeof v === 'string' && v.startsWith("'") ? v.slice(1) : v))) }),
      getRange: (i, j) => ({ setValue: (v) => { rows[i - 1][j - 1] = v; } })
    };
  };
  const props = { OWNER_EMAIL: 'owner@example.com', PRIVATE_KEY: pair.privateKey.replace(/\n/g, '\\n') };
  const sandbox = {
    Date: class extends Date { static now() { return now; } },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => tabs.get(n) || null, insertSheet: (n) => { tabs.set(n, sheet()); return tabs.get(n); } }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (s) => ({ s, setMimeType() { return this; } }) },
    UrlFetchApp: { fetch: (u) => {
      let body = null;
      try { body = Buffer.from(decodeURIComponent(u.split('id_token=')[1]).split('.')[1], 'base64url').toString(); JSON.parse(body); } catch (_) { body = null; }
      return { getResponseCode: () => (body ? 200 : 400), getContentText: () => body };
    } },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      getUuid: () => crypto.randomUUID(),
      computeDigest: (_, s) => [...crypto.createHash('sha256').update(s).digest()].map((b) => (b > 127 ? b - 256 : b)),
      computeRsaSha256Signature: (s, key) => crypto.sign('sha256', Buffer.from(s), key),
      base64EncodeWebSafe: (b) => Buffer.from(b).toString('base64url')
    }
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../../licences/Code.gs'), 'utf8'), sandbox);
  sandbox.setup();
  const post = (body) => JSON.parse(sandbox.doPost({ postData: { contents: JSON.stringify(body) } }).s);
  return { tabs, post, as: (who, a, extra = {}) => post({ a, token: jwt(claims(who)), ...extra }), later: (days) => { now += days * 86400000; } };
}

function logic() {
  const s = server();
  ok('bez marķiera vai ar svešu, beigušos marķieri neatbild', [null, 'xx', jwt(claims('one', { aud: 'cits' })), jwt(claims('one', { exp: 1 })), jwt(claims('one', { iss: 'https://evil.example' }))].every((token) => s.post({ a: 'me', token }).error === 'signIn'));
  ok('ne īpašnieks licences neredz un neizsniedz', ['list', 'create', 'change'].every((a) => s.as('one', a).error === 'forbidden')
    && s.post({ a: 'list', token: jwt(claims('owner', { email_verified: 'false' })) }).error === 'forbidden');
  ok('divi izmēģinājumi, tas pats notikums divreiz neskaitās', ['event-001', 'event-001', 'event-002', 'event-003'].map((eventId) => s.as('one', 'trial', { eventId }).trialsLeft).join() === '1,1,0,0' && s.tabs.get('trials').rows.length === 3);
  const code = s.as('owner', 'create', { role: 'leader', billing: 'discount', discount: 20, days: 40, note: '=HYPERLINK("x")' }).code;
  ok('kods ir DR-XXXX-XXXX-XXXX, formula piezīmē nepaliek formula', /^DR(-[A-Z2-9]{4}){3}$/.test(code) && s.tabs.get('licences').rows[1][5].startsWith("'="), code);
  const mine = s.as('one', 'redeem', { code: code.toLowerCase().replace(/-/g, ' ') });
  ok('kodu aktivizē, arī rakstot ar maziem burtiem', mine.ok && mine.licence.role === 'leader' && mine.licence.until > Date.now() + 39 * 86400000, mine);
  ok('cits konts to pašu kodu izmantot nevar', s.as('two', 'redeem', { code }).error === 'code');
  const cert = mine.certificate, body = JSON.parse(cert.payload);
  ok('apliecība parakstīta, 30 dienas un ne ilgāk par licenci', crypto.verify('sha256', Buffer.from(cert.payload), { key: pair.publicKey, format: 'der', type: 'spki' }, Buffer.from(cert.signature, 'base64url'))
    && body.sub === '101' && body.until - body.issued === 30 * 86400000, body);
  s.later(20);
  const near = JSON.parse(s.as('one', 'me').certificate.payload);
  ok('tuvu beigām apliecība beidzas reizē ar licenci', near.until === mine.licence.until, near);
  s.later(21);
  ok('pēc termiņa licences un apliecības nav', s.as('one', 'me').licence === null && s.as('one', 'me').certificate === null);
  s.as('owner', 'change', { code, what: 'extend', value: 10 });
  ok('pagarināta licence atkal der', s.as('one', 'me').licence?.role === 'leader');
  s.as('owner', 'change', { code, what: 'revoke', value: true });
  ok('atsaukta neder', s.as('one', 'me').licence === null);
  for (let i = 0; i < 10; i++) s.as('two', 'redeem', { code: 'DR-AAAA-AAAA-AAAA' });
  ok('kodu minēšanu aptur', s.as('two', 'redeem', { code: 'DR-AAAA-AAAA-AAAA' }).error === 'wait');
  const listed = s.as('owner', 'list').licences;
  ok('īpašnieka sarakstā nav Google konta numura', listed.length === 1 && listed[0].email === 'one@example.com' && !('sub' in listed[0]), listed);
}

async function browser() {
  const s = server();
  const b = await L.launch();
  const errs = [];
  const open = async (who, viewport) => {
    const c = await L.ctx(b, viewport);
    let down = false;
    await c.route('https://licences.test/**', (r) => (down ? r.abort() : r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(s.post(JSON.parse(r.request().postData()))) })));
    const p = await c.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${port}/#/licence`);
    await p.waitForSelector('#info[data-route=licence]');
    const dormant = await p.isVisible('#infoBody .wip') && !(await p.$('#redeemForm'));
    await p.evaluate(async ({ who, token, key }) => {
      (await import('/src/access/licence.js')).configureLicence('https://licences.test/exec', key);
      (await import('/src/account/auth.js')).setAuthProvider({ user: () => ({ ...who, name: 'T' }), idToken: () => token, signOut: async () => {} });
    }, { who: USERS[who], token: jwt(claims(who)), key: publicKey });
    return { p, dormant, offline: () => { down = true; } };
  };
  const go = async (p, route) => { await p.evaluate((r) => { location.hash = `#/${r}`; }, route); await p.waitForSelector(`#info[data-route="${route}"]`, { state: 'visible' }); };

  const owner = await open('owner', { width: 1366, height: 768 });
  ok('bez servera adreses licenču daļa ir „Izstrādē”', owner.dormant);
  await owner.p.waitForSelector('a[data-route=panelis]'); await go(owner.p, 'panelis');
  await owner.p.waitForSelector('#createForm:not(.hidden)');
  await owner.p.selectOption('#newRole', 'personal'); await owner.p.fill('#newNote', '<b>Anna</b>'); await owner.p.click('#createForm button[type=submit]');
  await owner.p.waitForSelector('.licence-row');
  const code = await owner.p.getAttribute('.licence-row', 'data-code');
  ok('īpašnieks izsniedz kodu; piezīme ir teksts', (await owner.p.textContent('#panelStatus')).includes(code) && (await owner.p.textContent('.licence-row small')) === '<b>Anna</b>');

  const user = await open('one', { width: 390, height: 844 });
  await user.p.waitForFunction(() => /2/.test(document.getElementById('licenceInfo')?.textContent || ''));
  ok('bez licences redz atlikušos izmēģinājumus un paneli neredz', !(await user.p.$('a[data-route=panelis]')));
  await user.p.fill('#licenceCode', 'DR-NAV-TADS'); await user.p.click('#redeemForm button');
  await user.p.waitForSelector('#licenceStatus.bad');
  await user.p.fill('#licenceCode', code); await user.p.click('#redeemForm button');
  await user.p.waitForSelector('#licenceStatus.ok');
  ok('pēc koda redz licenci ar termiņu', /Personīgā licence līdz/.test(await user.p.textContent('#licenceInfo')));
  ok('telefonā lapa nav platāka par ekrānu', await user.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const may = () => user.p.evaluate(async () => (await import('/src/access/licence.js')).mayStart({ enforce: true }));
  ok('ar licenci drīkst sākt', (await may()).reason === 'license');
  user.offline();
  await user.p.evaluate(async () => (await import('/src/account/auth.js')).setAuthProvider({ user: () => null }));
  ok('bez interneta un pieteikšanās derīga apliecība ļauj sākt', (await may()).canStart);
  await user.p.evaluate(() => { const c = JSON.parse(localStorage.getItem('dryray_licence_v1')); c.payload = c.payload.replace('personal', 'leader'); localStorage.setItem('dryray_licence_v1', JSON.stringify(c)); });
  ok('ar roku labotu apliecību nepieņem', !(await may()).canStart);
  await go(owner.p, 'panelis'); await owner.p.waitForSelector('.licence-row');
  await owner.p.click('.licence-row button.danger'); await owner.p.click('#confirmOk');
  await owner.p.waitForFunction(() => /atsaukta/.test(document.querySelector('.licence-row')?.textContent || ''));
  ok('īpašnieks atsauc licenci', s.as('one', 'me').licence === null);
  ok('lapas kļūdu nav', !errs.length, errs);
  await b.close();
}

(async () => {
  logic();
  await browser();
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(`KĻŪDA ${e.stack}`); process.exit(1); });
