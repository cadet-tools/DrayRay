// Posms 10: DRYRAY API (server/worker.mjs) ar tā paša SQL migrācijām SQLite atmiņā un imitētu Google atslēgu,
// un programmas licences lapas pret to. Īsts Cloudflare, D1 un Google šeit netiek pārbaudīti.
// Lietojums: node licences-serveris.cjs <ports>
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { pathToFileURL } = require('url');
const { DatabaseSync } = require('node:sqlite');
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} licencserveris | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const root = path.join(__dirname, '../..');
const pair = crypto.generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'der' }, privateKeyEncoding: { type: 'pkcs8', format: 'der' } });
const publicKey = pair.publicKey.toString('base64');
const google = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const stranger = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const CLIENT = 'test-client';
const USERS = { owner: { sub: '900', email: 'owner@example.com' }, one: { sub: '101', email: 'one@example.com' }, two: { sub: '102', email: 'two@example.com' } };
const uid = (s, who) => s.db.prepare('SELECT user_id FROM identities WHERE subject = ?').get(USERS[who].sub)?.user_id;
const part = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const jwt = (who, extra = {}, key = google.privateKey) => {
  const body = `${part({ alg: 'RS256', kid: 'k1' })}.${part({ iss: 'https://accounts.google.com', aud: CLIENT, exp: 4102444800, email_verified: true, ...USERS[who], ...extra })}`;
  return `${body}.${crypto.sign('sha256', Buffer.from(body), key).toString('base64url')}`;
};

// D1 saskarnes daļa, ko lieto serveris, virs node:sqlite.
function d1(only) {
  const db = new DatabaseSync(':memory:');
  for (const f of only || fs.readdirSync(path.join(root, 'server/migrations')).sort()) db.exec(fs.readFileSync(path.join(root, 'server/migrations', f), 'utf8'));
  const prepare = (sql) => {
    const make = (args) => ({
      bind: (...next) => make(next),
      first: async () => db.prepare(sql).get(...args) ?? null,
      all: async () => ({ results: db.prepare(sql).all(...args) }),
      run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } })
    });
    return make([]);
  };
  return { db, prepare };
}

async function server(existing) {
  const { handle } = await import(pathToFileURL(path.join(root, 'server/worker.mjs')).href);
  const store = existing || d1();
  const env = { DB: store, GOOGLE_CLIENT_ID: CLIENT, OWNER_EMAIL: 'Owner@example.com', LICENCE_PRIVATE_KEY: pair.privateKey.toString('base64'), ALLOWED_ORIGINS: 'https://app.test' };
  let now = Date.now();
  const fetcher = async () => new Response(JSON.stringify({ keys: [{ ...google.publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256' }] }));
  const send = async (body, { origin = 'https://app.test', method = 'POST', raw } = {}) => {
    const response = await handle(new Request('https://api.test/api', { method, headers: origin ? { origin } : {}, body: method === 'POST' ? raw ?? JSON.stringify(body) : undefined }), env, { fetcher, now });
    return { status: response.status, cors: response.headers.get('access-control-allow-origin'), ...(response.status === 204 ? {} : await response.json()) };
  };
  return { db: store.db, env, send, as: (who, a, extra = {}) => send({ a, token: jwt(who), ...extra }), later: (days) => { now += days * 86400000; }, now: () => now };
}

async function logic() {
  const s = await server();
  const bad = [null, 'xx', jwt('one', { aud: 'cits' }), jwt('one', { exp: 1 }), jwt('one', { iss: 'https://evil.example' }), jwt('one', {}, stranger.privateKey)];
  ok('bez derīga Google paraksta, adresāta un termiņa neatbild', (await Promise.all(bad.map((token) => s.send({ a: 'me', token })))).every((r) => r.error === 'signIn' && r.status === 401));
  ok('sveša lapa noraidīta, sava saņem CORS galveni', (await s.send({ a: 'me', token: jwt('one') }, { origin: 'https://evil.example' })).status === 403 && (await s.send({ a: 'me', token: jwt('one') })).cors === 'https://app.test');
  ok('par lielu vai bojātu pieprasījumu un nezināmu darbību noraida', (await Promise.all([s.send(null, { raw: 'x'.repeat(40000) }), s.send(null, { raw: '{' }), s.as('one', 'constructor')])).every((r) => r.error === 'request'));
  const denied = await Promise.all(['create', 'list', 'change', 'users', 'block', 'usage'].map((a) => s.as('one', a)));
  ok('ne īpašnieks admin darbības nedabū; nepārbaudīts e-pasts nav īpašnieks', denied.every((r) => r.error === 'forbidden') && (await s.send({ a: 'list', token: jwt('owner', { email_verified: false }) })).error === 'forbidden');
  const trials = [];
  for (const eventId of ['event-001', 'event-001', 'event-002', 'event-003']) trials.push((await s.as('one', 'trial', { eventId })).trialsLeft);
  ok('divi izmēģinājumi, tas pats notikums divreiz neskaitās', trials.join() === '1,1,0,0' && s.db.prepare('SELECT COUNT(*) AS n FROM trials').get().n === 2, trials);
  const { code } = await s.as('owner', 'create', { billing: 'discount', discount: 20, term: 'activation', days: 40, note: 'Skola' });
  ok('kods ir DR-XXXX-XXXX-XXXX un datubāzē glabājas tikai jaucējvērtība', /^DR(-[A-Z2-9]{4}){3}$/.test(code) && !JSON.stringify(s.db.prepare('SELECT * FROM licences').all()).includes(code.slice(3, 12)), code);
  const mine = await s.as('one', 'redeem', { code: code.toLowerCase().replace(/-/g, ' ') });
  ok('kodu aktivizē, arī rakstot ar maziem burtiem', mine.ok && mine.licence.until === s.now() + 40 * 86400000, mine);
  ok('cits konts to pašu kodu izmantot nevar', (await s.as('two', 'redeem', { code })).error === 'code');
  const cert = mine.certificate, body = JSON.parse(cert.payload);
  ok('apliecība parakstīta, 30 dienas un ne ilgāk par licenci', crypto.verify('sha256', Buffer.from(cert.payload), { key: pair.publicKey, format: 'der', type: 'spki' }, Buffer.from(cert.signature, 'base64url'))
    && body.sub === '101' && body.user === uid(s, 'one') && body.until - body.issued === 30 * 86400000, body);
  s.later(20);
  ok('tuvu beigām apliecība beidzas reizē ar licenci', JSON.parse((await s.as('one', 'me')).certificate.payload).until === mine.licence.until);
  s.later(21);
  const after = await s.as('one', 'me');
  ok('pēc termiņa licences un apliecības nav', after.licence === null && after.certificate === null);
  const [row] = (await s.as('owner', 'list', { q: 'one@' })).licences;
  await s.as('owner', 'change', { id: row.id, what: 'extend', value: 10 });
  ok('pagarināta licence atkal der', !!(await s.as('one', 'me')).licence);
  ok('atsaukšanai vajag iemeslu', (await s.as('owner', 'change', { id: row.id, what: 'revoke', value: true })).error === 'reason');
  await s.as('owner', 'change', { id: row.id, what: 'revoke', value: true, reason: 'Tests' });
  const gone = await s.as('one', 'me');
  ok('atsaukta neder un stāvoklis to pasaka', gone.licence === null && gone.state === 'revoked', gone);
  await s.as('owner', 'change', { id: row.id, what: 'revoke', value: false });
  await s.as('owner', 'block', { id: uid(s, 'one'), value: true });
  const blocked = await s.as('one', 'me');
  ok('bloķētam lietotājam licences nav un kodu aktivizēt nevar', blocked.blocked && blocked.licence === null && (await s.as('one', 'redeem', { code: 'DR-AAAA' })).error === 'forbidden');
  for (let i = 0; i < 10; i++) await s.as('two', 'redeem', { code: 'DR-AAAA-AAAA-AAAA' });
  ok('kodu minēšanu aptur', (await s.as('two', 'redeem', { code: 'DR-AAAA-AAAA-AAAA' })).status === 429);
  for (const feature of ['app', 'app', 'series']) await s.send({ a: 'stat', feature, version: '1.2.3' });
  const refused = await Promise.all([s.send({ a: 'stat', feature: 'cits', version: '1.2.3' }), s.send({ a: 'stat', feature: 'app', version: 'Jānis' })]);
  const usage = (await s.as('owner', 'usage')).usage;
  ok('statistika skaita tikai zināmas funkcijas, bez konta datiem', refused.every((r) => r.error === 'request') && usage.map((r) => `${r.feature}:${r.count}`).join() === 'app:2,series:1' && Object.keys(usage[0]).join() === 'day,feature,version,count', usage);
  const users = await s.as('owner', 'users', { q: 'two' });
  ok('lietotāju reģistrs un meklēšana', users.total === 3 && users.users.length === 1 && users.users[0].email === 'two@example.com', users);
  ok('īpašnieka darbības ir žurnālā', s.db.prepare('SELECT COUNT(*) AS n FROM audit').get().n === 6);

  ok('beta licencei vajag termiņu', (await s.as('owner', 'create', { billing: 'beta', term: 'forever' })).error === 'term');
  const beta = await s.as('owner', 'create', { billing: 'beta', term: 'activation', days: 90 });
  await s.as('two', 'me');
  s.db.prepare('DELETE FROM attempts').run();
  const got = await s.as('two', 'redeem', { code: beta.code, accept: true });
  ok('beta kods dod statusu un terminētu bezmaksas licenci, ne admin tiesības', got.beta && got.licence.beta && got.licence.until === s.now() + 90 * 86400000 && !got.owner && (await s.as('two', 'list')).error === 'forbidden', got);
  const only = (await s.as('owner', 'list', { beta: true })).licences, testers = (await s.as('owner', 'users', { beta: true })).users;
  ok('filtrē beta licences un testētājus', only.length === 1 && only[0].billing === 'beta' && testers.length === 1 && testers[0].id === uid(s, 'two'), [only, testers]);
  ok('beta licenci nevar padarīt beztermiņa', (await s.as('owner', 'change', { id: only[0].id, what: 'forever' })).error === 'term');
  await s.as('owner', 'change', { id: only[0].id, what: 'extend', value: 30 });
  ok('beta licenci pagarina', (await s.as('two', 'me')).licence.until === s.now() + 120 * 86400000);
  let stats = await s.as('owner', 'betaStats');
  ok('beta statistika', stats.testers.total === 1 && stats.testers.week === 1 && stats.licences.active === 1 && stats.licences.revoked === 0 && stats.licences.unused === 0, stats);
  await s.as('owner', 'change', { id: only[0].id, what: 'revoke', value: true, reason: 'Tests' });
  stats = await s.as('owner', 'betaStats');
  const left = await s.as('two', 'me');
  ok('atsaukta beta licence neder, statuss paliek atsevišķi', left.licence === null && left.beta && stats.licences.active === 0 && stats.licences.revoked === 1, [left, stats]);
  await s.as('owner', 'beta', { id: uid(s, 'two'), value: false });
  ok('statusu var noņemt', !(await s.as('two', 'me')).beta && (await s.as('one', 'beta', { id: uid(s, 'one'), value: true })).error === 'forbidden');
}

// Iekšējais ID: migrācija saglabā datus; cita identitāte ar to pašu e-pastu ir cits lietotājs; izsniegšana lietotājam.
async function identities() {
  const old = d1(['0001_init.sql', '0002_beta_surveys.sql']);
  old.db.exec(`INSERT INTO users (sub, email, created, seen, beta) VALUES ('101', 'one@example.com', 1, 2, 1);
    INSERT INTO licences (code_hash, code_hint, sub, role, billing, days, created, used, until) VALUES ('h', 'ABCD', '101', 'leader', 'beta', 90, 1, 1, 9999999999999);
    INSERT INTO trials VALUES ('101', 'event-001', 1); INSERT INTO uses VALUES ('101', 'use-0001', 1);
    INSERT INTO surveys (family, version, title, questions, audience, created) VALUES (1, 1, 'A', '[]', 'beta', 1);
    INSERT INTO responses (client, survey, family, sub, answers, uses, version, at) VALUES ('101:client-0001', 1, 1, '101', '{}', 1, '0.87.0', 1);
    INSERT INTO exemptions VALUES ('101', 0, NULL); INSERT INTO audit (at, action, target) VALUES (1, 'block', '101');`);
  old.db.exec(fs.readFileSync(path.join(root, 'server/migrations/0003_identity.sql'), 'utf8'));
  old.db.exec(fs.readFileSync(path.join(root, 'server/migrations/0004_licence_terms.sql'), 'utf8'));
  const moved = old.db.prepare('SELECT term, activated, until FROM licences').get();
  const fresh = d1();
  ok('jaunā datubāzē sākuma tīrīšana neatstāj ierakstus', !fresh.db.prepare('SELECT COUNT(*) AS n FROM audit').get().n);
  const used = d1(fs.readdirSync(path.join(root, 'server/migrations')).sort().filter((f) => f < '0005'));
  used.db.exec("INSERT INTO users (id, email, created, seen) VALUES ('u_1', 'one@example.com', 1, 1); INSERT INTO licences (code_hash, code_hint, user_id, role, billing, days, created) VALUES ('h', 'ABCD', 'u_1', 'leader', 'paid', 5, 1); INSERT INTO trials VALUES ('u_1', 'event-001', 1); INSERT INTO settings VALUES ('retention', '30')");
  used.db.exec(fs.readFileSync(path.join(root, 'server/migrations/0005_fresh_start.sql'), 'utf8'));
  const count = (table) => used.db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
  ok('sākuma tīrīšana dzēš kontus, licences un izmēģinājumus; iestatījumi un žurnāls paliek', ['users', 'identities', 'licences', 'trials', 'responses'].every((x) => !count(x)) && count('settings') === 1 && count('audit') === 1);
  ok('migrācija: esošais termiņš nemainās un netiek pārstartēts', moved.term === 'activation' && moved.activated === 1 && moved.until === 9999999999999, moved);
  const s = await server(old);
  const me = await s.as('one', 'me'), id = uid(s, 'one');
  const owned = ['licences', 'trials', 'uses', 'responses', 'exemptions'].map((t) => old.db.prepare(`SELECT user_id FROM ${t}`).get().user_id);
  ok('migrācija: dati pāriet uz iekšējo ID un licence paliek', /^u_[0-9a-f]{32}$/.test(id) && owned.every((x) => x === id) && me.licence.beta && me.beta && me.trialsLeft === 1
    && old.db.prepare('SELECT client FROM responses').get().client === `${id}:client-0001` && old.db.prepare("SELECT target FROM audit WHERE action = 'block'").get().target === id, [id, owned, me]);
  const twin = await s.send({ a: 'me', token: jwt('one', { sub: '555' }) });
  ok('cita identitāte ar to pašu e-pastu licenci nedabū un netiek apvienota', twin.licence === null && twin.trialsLeft === 2 && old.db.prepare('SELECT COUNT(*) AS n FROM users').get().n === 2, twin);
  await s.as('two', 'me');
  ok('licenci lietotājam izsniedz tikai īpašnieks', (await s.as('two', 'grant', { id: uid(s, 'two'), billing: 'free', term: 'activation', days: 30 })).error === 'forbidden' && (await s.as('owner', 'grant', { id: 'u_nav', term: 'activation', days: 30 })).error === 'request');
  await s.as('owner', 'grant', { id: uid(s, 'two'), billing: 'free', term: 'activation', days: 30 });
  ok('izsniegtā licence uzreiz der', (await s.as('two', 'me')).licence?.until === s.now() + 30 * 86400000);
  const { users } = await s.as('owner', 'users', { status: 'other' });
  ok('lietotāju sarakstā stāvoklis, izmēģinājumi un filtrs', users.length === 1 && users[0].email === 'two@example.com' && users[0].trialsLeft === 2, users);
  const all = await s.as('owner', 'overview');
  ok('pārskats un datubāzes stāvoklis', all.database === 'ok' && all.api === 3 && all.users.total === 4 && all.licences.active === 2 && all.trials.used === 1 && (await s.as('one', 'overview')).error === 'forbidden', all);
  const mine = await s.as('owner', 'me');
  ok('īpašniekam apliecība bez licences', mine.owner && mine.licence === null && JSON.parse(mine.certificate.payload).until === s.now() + 30 * 86400000, mine);
}

async function surveys() {
  const s = await server();
  const q = [{ id: 'ease', type: 'scale', text: 'Lietošanas ērtums', required: true }, { id: 'bug', type: 'text', text: 'Problēmas' }, { id: 'parts', type: 'many', text: 'Ko lieto', options: ['Treniņu', 'Nodarbību'] }];
  const survey = { title: 'Beta anketa', questions: q, audience: 'beta', required: true, blocks: true, first_uses: 2, repeat_days: 14, active: true };
  ok('anketu veido tikai īpašnieks un pārbauda jautājumus', (await s.as('one', 'saveSurvey', survey)).error === 'forbidden' && (await s.as('owner', 'saveSurvey', { ...survey, questions: [{ type: 'one', text: 'x', options: ['a'] }] })).error === 'questions');
  const { id } = await s.as('owner', 'saveSurvey', survey);
  const beta = await s.as('owner', 'create', { billing: 'beta', term: 'activation', days: 90 });
  ok('beta kodu neaktivizē bez nosacījumu pieņemšanas', (await s.as('one', 'redeem', { code: beta.code })).error === 'terms');
  ok('pieņemot aktivizē', (await s.as('one', 'redeem', { code: beta.code, accept: true })).licence.beta);
  await s.as('one', 'use', { eventId: 'use-0001' }); await s.as('one', 'use', { eventId: 'use-0001' });
  ok('pirms noteiktā reižu skaita anketas nav', !(await s.as('one', 'me')).surveys.length);
  await s.as('one', 'use', { eventId: 'use-0002' });
  let me = await s.as('one', 'me');
  ok('pēc reižu skaita obligāta anketa ierobežo, licence un dati paliek', me.surveys.length === 1 && me.surveyBlock && !!me.licence, me);
  ok('bez obligātās atbildes nepieņem', (await s.as('one', 'answer', { survey: id, client: 'client-0001', answers: { bug: 'x' } })).error === 'answers');
  const send = () => s.as('one', 'answer', { survey: id, client: 'client-0001', version: '0.86.0', answers: { ease: 4, bug: 'Nav', parts: ['Treniņu', 'Svešs'], extra: 1 } });
  await send(); await send();
  me = await s.as('one', 'me');
  const got = (await s.as('owner', 'responses', {})).responses;
  ok('pēc aizpildīšanas piekļuve atjaunojas; atkārtota sūtīšana nedubulto', !me.surveyBlock && got.length === 1 && JSON.stringify(got[0].answers) === '{"ease":4,"bug":"Nav","parts":["Treniņu"]}', got);
  const [tester] = (await s.as('owner', 'testers')).testers;
  ok('īpašnieks redz testētāju sarakstu ar licenci un anketām', tester.status === 'beta' && tester.answered === 1 && !tester.pending.length && got[0].status === 'beta' && tester.until > s.now(), tester);
  ok('citu atbildes lietotājs neredz', (await s.as('one', 'responses', {})).error === 'forbidden' && (await s.as('two', 'surveys')).error === 'forbidden' && !JSON.stringify(await s.as('one', 'me')).includes('Nav'));
  s.later(15);
  ok('pēc noteiktām dienām prasa nākamo', (await s.as('one', 'me')).surveyBlock);
  await s.as('owner', 'exempt', { id: uid(s, 'one') });
  me = await s.as('one', 'me');
  ok('individuāls izņēmums: anketa brīvprātīga', !me.surveyBlock && me.surveys.length === 1 && !me.surveys[0].required);
  await s.as('owner', 'exempt', { id: uid(s, 'one'), value: false });
  const next = await s.as('owner', 'saveSurvey', { ...survey, id, questions: [{ id: 'ease', type: 'scale', text: 'Vai ērti?', required: true }], deadline: s.now() + 86400000 });
  const list = (await s.as('owner', 'surveys')).surveys;
  ok('atbildēta anketa saglabā veco versiju un atbildes', next.id !== id && list.length === 2 && list.filter((x) => x.active).length === 1 && list.find((x) => x.id === id).answers === 1 && (await s.as('owner', 'responses', {})).responses[0].questions[0].text === 'Lietošanas ērtums', list);
  ok('līdz termiņam neierobežo', !(await s.as('one', 'me')).surveyBlock);
  s.later(2);
  ok('pēc termiņa ierobežo', (await s.as('one', 'me')).surveyBlock);
  await s.as('owner', 'saveSurvey', { ...survey, id: next.id, copy: true });
  ok('kopija ir atsevišķa un neaktīva', (await s.as('owner', 'surveys')).surveys.filter((x) => x.family === 2 && !x.active && x.version === 1).length === 1);
  const [row] = (await s.as('owner', 'list', {})).licences;
  await s.as('owner', 'change', { id: row.id, what: 'pause', value: true });
  ok('apturēta licence neder', (await s.as('one', 'me')).licence === null);
  await s.as('owner', 'change', { id: row.id, what: 'pause', value: false });
  await s.as('owner', 'change', { id: row.id, what: 'convert', value: 'paid', term: 'activation', days: 365 });
  me = await s.as('one', 'me');
  ok('beta pārveido par maksas: anketas vairs neierobežo, atbildes un statuss paliek', !me.licence.beta && me.licence.until === s.now() + 365 * 86400000 && !me.surveyBlock && me.beta && (await s.as('owner', 'responses', {})).responses.length === 1, me);
  await s.as('owner', 'retention', { days: 1 });
  s.later(2);
  ok('glabāšanas termiņš izdzēš vecās atbildes', !(await s.as('owner', 'responses', {})).responses.length || (await s.as('owner', 'me'), !(await s.as('owner', 'responses', {})).responses.length));
}

// Viena pilna licence un trīs termiņa veidi (S08, S09): e-pasts pirms reģistrācijas, gaidošs termiņš, kodi.
async function termModels() {
  const s = await server(), DAY = 86400000;
  const bad = [{}, { term: 'activation', days: 0 }, { term: 'fixed', starts: 0, ends: s.now() + DAY }, { term: 'fixed', starts: s.now() + 2 * DAY, ends: s.now() + DAY }, { days: 0 }, { term: 'cits', days: 5 }];
  ok('tukšs vai kļūdains termiņš nerada licenci', (await Promise.all(bad.map((x) => s.as('owner', 'create', x)))).every((r) => r.error === 'term') && !s.db.prepare('SELECT COUNT(*) AS n FROM licences').get().n);

  const reserved = await s.as('owner', 'create', { billing: 'free', term: 'activation', days: 10, email: ' One@Example.com ' });
  ok('pēc e-pasta piešķirtai licencei kodu nerāda', reserved.ok && !reserved.code, reserved);
  const other = await s.send({ a: 'me', token: jwt('one', { sub: '777', email_verified: false }) });
  ok('nepārbaudīts e-pasts gaidošo licenci nedabū', other.licence === null);
  s.later(5);
  const mine = await s.as('one', 'me');
  ok('pārbaudītais to dabū pirmajā pieslēgšanās reizē, termiņš sākas tad', mine.licence?.until === s.now() + 10 * DAY, mine);
  const twin = await s.send({ a: 'me', token: jwt('one', { sub: '778' }) });
  ok('jau piesaistītu licenci cits ar to pašu e-pastu nepārņem', twin.licence === null, twin);

  const { code } = await s.as('owner', 'create', { billing: 'paid', term: 'activation', days: 30 });
  const both = await s.as('one', 'redeem', { code });
  const pending = () => s.db.prepare('SELECT activated, until FROM licences WHERE days = 30').get();
  ok('kamēr ir cita spēkā esoša, gaidošo nesāk', both.licence.until === mine.licence.until && pending().activated === null, both);
  ok('atkārtots sava koda pieprasījums neko nemaina', (await s.as('one', 'redeem', { code })).licence?.until === mine.licence.until && s.db.prepare('SELECT COUNT(*) AS n FROM licences').get().n === 2);
  s.later(11);
  const next = await s.as('one', 'me');
  ok('pēc pirmās beigām sākas nākamā', next.licence?.until === s.now() + 30 * DAY, next);
  s.later(1);
  ok('atkārtota pieslēgšanās termiņu nepārstartē', (await s.as('one', 'me')).licence.until === next.licence.until);

  const starts = s.now() + 3 * DAY, ends = s.now() + 40 * DAY;
  await s.as('two', 'me');
  await s.as('owner', 'grant', { id: uid(s, 'two'), billing: 'paid', term: 'fixed', starts, ends });
  const early = await s.as('two', 'me');
  ok('fiksētais periods pirms sākuma nav aktīvs', early.licence === null && early.state === 'pending', early);
  s.later(4);
  ok('no sākuma datuma der līdz beigu datumam', (await s.as('two', 'me')).licence?.until === ends);
  const [row] = (await s.as('owner', 'list', { q: 'two@' })).licences;
  await s.as('owner', 'change', { id: row.id, what: 'pause', value: true });
  s.later(10);
  await s.as('owner', 'change', { id: row.id, what: 'pause', value: false });
  ok('apturēšana termiņu nepagarina', (await s.as('two', 'me')).licence.until === ends);
  await s.as('owner', 'change', { id: row.id, what: 'forever' });
  s.later(400);
  ok('beztermiņa licence nebeidzas', (await s.as('two', 'me')).licence?.until === null);

  const spare = await s.as('owner', 'create', { billing: 'paid', term: 'forever' });
  const [unused] = (await s.as('owner', 'list', { q: spare.code.slice(-4) })).licences;
  await s.as('owner', 'change', { id: unused.id, what: 'revoke', value: true, reason: 'Nepareizs' });
  s.db.prepare('DELETE FROM attempts').run();
  ok('anulētu neizmantotu kodu aktivizēt nevar', (await s.as('two', 'redeem', { code: spare.code })).error === 'code');
}

// Regulējami izmēģinājumi (S11): noteikumus maina īpašnieks, sāktos nesaīsina.
async function trialRules() {
  const s = await server(), DAY = 86400000;
  const use = async (who, n) => (await s.as(who, 'trial', { eventId: `event-${n}` }));
  const offer = await s.send({ a: 'offer' });
  ok('noklusējums ir divas reizes, redzams arī bez pieteikšanās', offer.limit === 2 && offer.days === 0, offer);
  ok('noteikumus maina tikai īpašnieks, tikai ar veseliem skaitļiem', (await s.as('one', 'trialSettings', { limit: 9, days: 0 })).error === 'forbidden' && (await s.as('owner', 'trialSettings', { limit: -1, days: 0 })).error === 'trialValue' && (await s.as('owner', 'trialSettings', { limit: 3 })).error === 'trialValue');
  await s.as('owner', 'trialSettings', { limit: 3, days: 10 });
  const first = await use('one', 1);
  ok('jaunie noteikumi: trīs reizes desmit dienās', first.trialsLeft === 2 && first.trialEnds === s.now() + 10 * DAY, first);
  await s.as('owner', 'trialSettings', { limit: 1, days: 1 });
  s.later(5);
  ok('sāktu izmēģinājumu maiņa nesaīsina', (await s.as('one', 'me')).trialsLeft === 2);
  ok('jaunam lietotājam der jaunie', (await s.as('two', 'me')).trialsLeft === 1);
  s.later(6);
  ok('pēc termiņa izmēģinājumu vairs nav un neko nepieraksta', (await use('one', 2)).trialsLeft === 0 && s.db.prepare('SELECT COUNT(*) AS n FROM trials').get().n === 1);
  await s.as('owner', 'trialGrant', { id: uid(s, 'one'), days: 5 });
  ok('īpašnieks pagarina', (await s.as('one', 'me')).trialsLeft === 2);
  await use('one', 2); await use('one', 3);
  await s.as('owner', 'trialGrant', { id: uid(s, 'one'), uses: 1 });
  ok('un pievieno reizi; atkārtots notikums neskaitās', (await use('one', 3)).trialsLeft === 1 && (await use('one', 4)).trialsLeft === 0 && s.db.prepare('SELECT COUNT(*) AS n FROM trials').get().n === 4);
  ok('tukšu papildinājumu nepieņem; maiņas ir žurnālā', (await s.as('owner', 'trialGrant', { id: uid(s, 'one') })).error === 'trialValue' && s.db.prepare("SELECT COUNT(*) AS n FROM audit WHERE action LIKE 'trial%'").get().n === 4);
}

// Viena ierīce: jauns konts tajā pašā pārlūkā jaunus izmēģinājumus nedabū; īpašnieks var piešķirt.
async function devices() {
  const s = await server(), device = 'a'.repeat(32);
  await s.as('one', 'trial', { eventId: 'event-001', device }); await s.as('one', 'trial', { eventId: 'event-002', device });
  const twin = await s.as('two', 'me', { device });
  ok('jauns konts tajā pašā ierīcē izmēģinājumus nedabū un neko nepieraksta', twin.trialsLeft === 0 && (await s.as('two', 'trial', { eventId: 'event-003', device })).trialsLeft === 0 && s.db.prepare('SELECT COUNT(*) AS n FROM trials').get().n === 2, twin);
  ok('citā ierīcē kontam ir savi', (await s.as('two', 'me', { device: 'b'.repeat(32) })).trialsLeft === 2);
  await s.as('owner', 'trialGrant', { id: uid(s, 'two'), uses: 1 });
  ok('īpašnieks var piešķirt papildu reizi', (await s.as('two', 'me', { device })).trialsLeft === 1 && (await s.as('two', 'trial', { eventId: 'event-004', device })).trialsLeft === 0);
}

// Vēsture pieder kontam; bez licences to neglabā; dalībnieka ieraksti paliek.
async function historyRules(open) {
  const { p } = await open('one', { width: 390, height: 844 });
  const got = await p.evaluate(async () => {
    const rules = await import('/src/access/history.js'), results = await import('/src/results.js');
    const series = (extra = {}) => results.addResult({ exercise: 'basic', participant: 0, shots: [{ u: 0, v: 0, score: 10, time: 1 }], ...extra });
    let owner = 'A', keep = true;
    rules.setHistoryRule({ owner: () => owner, keep: () => keep });
    localStorage.removeItem('dryray_results_v1');
    series(); keep = false; series(); series({ self: 'Jānis Ozols' }); keep = true;
    const a = results.listResults().length;
    owner = 'B'; const b = results.listResults().length; series(); results.clearResults();
    owner = 'A'; const back = results.listResults().length;
    owner = null; const nobody = results.listResults().length;
    return { a, b, back, nobody };
  });
  // A: sava sērija un dalībnieka ieraksts (bez licences šautā nav). B: tikai dalībnieka ieraksts.
  ok('vēsture pieder kontam, bez licences netiek glabāta; dzēšana neskar citu kontu', got.a === 2 && got.b === 1 && got.back === 1 && got.nobody === 0, got);
}

// Beta programma: veidotājs, nosacījumi, bloķēšana tikai jaunai sesijai, atbilde bez interneta, kopsavilkums un CSV.
async function betaFlow(s, admin, open, { go, narrow, shot, setDown }) {
  await admin.setViewportSize({ width: 1366, height: 768 });
  await admin.click('[data-tab=overview]');
  await admin.click('#betaLink');
  await admin.waitForSelector('#svSample');
  await admin.click('#svSample');
  await admin.fill('#svFirst', '0'); await admin.check('#svActive');
  await admin.click('#svQuestions fieldset:nth-child(2) button:first-child'); // augstāk
  await admin.click('#svAdd');
  await admin.selectOption('#svType7', 'many'); await admin.fill('#svText7', 'Ko lieto?'); await admin.fill('#svOptions7', 'Treniņu\nNodarbību');
  await shot(admin, 'survey-editor-1366.png');
  await admin.click('#svSave');
  await admin.waitForSelector('#surveyList .licence-row');
  const saved = (await s.as('owner', 'surveys')).surveys[0];
  ok('veidotājā sāk no parauga, pārkārto, pievieno un saglabā', saved.active && saved.questions.length === 8 && saved.questions[0].id === 'stable' && saved.questions[7].options.length === 2, saved);

  const beta = await s.as('owner', 'create', { billing: 'beta', term: 'activation', days: 30 });
  s.db.prepare('DELETE FROM attempts').run();
  const { p } = await open('two', { width: 390, height: 844 });
  await p.waitForSelector('#redeemForm');
  await p.fill('#licenceCode', beta.code); await p.click('#redeemForm button');
  await p.waitForSelector('#betaAccept');
  ok('beta nosacījumus rāda pirms aktivizēšanas', (await s.as('two', 'me')).licence === null && /anketas/.test(await p.textContent('#betaTerms')));
  await shot(p, 'terms-390.png');
  await p.click('#betaAccept');
  await p.waitForSelector('#licenceStatus.ok');
  await p.evaluate(async () => (await import('/src/access/survey.js')).initSurveys());
  const gate = (ongoing) => p.evaluate(async (o) => (await import('/src/access/survey.js')).gateNewSession(o), ongoing);
  ok('iesāktu nodarbību neaptur', !(await gate(true)));
  ok('jaunu sesiju aptur un atver anketu', (await gate(false)) && (await p.waitForSelector('#info[data-route=anketa] form.survey', { timeout: 5000 }).then(() => true)));
  await shot(p, 'survey-390.png');
  ok('telefonā anketa nav platāka par ekrānu', await narrow(p));
  await p.click('form.survey button[type=submit]');
  ok('bez obligātajām atbildēm nenosūta', !!(await p.textContent('form.survey .status.bad')));
  setDown(true);
  for (const id of ['ease', 'stable', 'clear', 'useful']) await p.check(`[data-q=${id}] input[value="4"]`);
  await p.check('[data-q=hadBug] input[value="no"]');
  await p.fill('[data-q=ideas] textarea', '=1+1 "ideja"');
  await p.click('form.survey button[type=submit]');
  await p.waitForSelector('#surveyStatus.ok');
  ok('bez servera atbilde paliek rindā un sesiju vairs neaptur', !(await gate(false)) && (await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_survey_queue_v1')).length)) === 1);
  setDown(false);
  await p.evaluate(async () => (await import('/src/access/survey.js')).flush());
  await p.waitForFunction(() => localStorage.getItem('dryray_survey_queue_v1') === '[]');
  ok('atjaunojoties savienojumam, atbilde nonāk serverī', (await s.as('owner', 'responses', {})).responses.some((r) => r.email === 'two@example.com'));

  await go(admin, 'licence'); await go(admin, 'beta');
  await admin.waitForSelector('#surveySummary .licence-row');
  ok('panelī redz testētājus, vidējos vērtējumus un komentārus', (await admin.textContent('#testerList')).includes('two@example.com') && /4\.0/.test(await admin.textContent('#surveySummary')) && (await admin.textContent('#surveySummary')).includes('ideja'));
  const [file] = await Promise.all([admin.waitForEvent('download'), admin.click('#csvExport')]);
  const csv = fs.readFileSync(await file.path(), 'utf8');
  ok('CSV eksports; formulu neizpilda', csv.includes('two@example.com') && csv.includes(`'=1+1 ""ideja""`), csv);
  await admin.selectOption('#fStatus', 'revoked');
  ok('filtrs pēc licences statusa', !(await admin.$('#surveySummary .licence-row')));
  await admin.selectOption('#fStatus', '');
  await shot(admin, 'beta-admin-1366.png');
  await admin.setViewportSize({ width: 390, height: 844 });
  ok('telefonā beta sadaļa nav platāka par ekrānu', await narrow(admin));
  await shot(admin, 'beta-admin-390.png');
}

// Lietotāja ceļš ar ieslēgtu piekļuves kontroli: sākuma ekrāns, divi izmēģinājumi, aizliegums, licence, bez interneta.
async function accessFlow(s, admin, open, { go, narrow, shot, setDown }) {
  const { p } = await open('two', { width: 390, height: 844 });
  await s.as('owner', 'beta', { id: uid(s, 'two'), value: false });
  s.db.exec('UPDATE surveys SET active = 0; DELETE FROM licences; DELETE FROM trials');
  const run = (code) => p.evaluate(code);
  await run(async () => { const a = await import('/src/access/licence.js'); const c = await import('/src/access/config.js'); a.configureLicence('https://api.test/api', window.__key, { enforce: true }); });
  const admit = () => run(async () => (await import('/src/access/gate.js')).admit(null));
  const series = () => run(async () => { dispatchEvent(new Event('dryray:series')); await (await import('/src/access/gate.js')).flushTrials(); });
  await go(p, 'konts');
  await p.waitForFunction(() => /2 \/ 2/.test(document.getElementById('cardTrials')?.textContent || ''));
  ok('pārskatā ir e-pasts, izmēģinājumu atlikums un izrakstīšanās; statuss „Izmēģinājums”', !!(await p.$('#signOut')) && (await p.textContent('#cardAccount')).includes('two@example.com') && /Izmēģinājums/.test(await p.textContent('#cardLicence')));
  ok('bez licences bezsaistes piekļuve nav pieejama', /Nav pieejama/.test(await p.textContent('#cardOffline')));
  ok('telefonā pārskats nav platāks par ekrānu', await narrow(p));
  await go(p, 'licence');
  await p.waitForFunction(() => /2/.test(document.getElementById('licenceInfo')?.textContent || '') && document.getElementById('cardTrialDetails')?.querySelector('dl'));
  ok('licences sadaļā ir koda lauks, limits un izmantotie', !!(await p.$('#redeemForm')) && (await p.$$eval('#cardTrialDetails dd', (l) => l.map((x) => x.textContent).join())) === '2,0,2');
  await go(p, 'konts-beta'); ok('beta sadaļa bez statusa to pasaka', /nav piešķirts/.test(await p.textContent('#cardBeta')));
  await go(p, 'konts');
  await shot(p, 'account-390.png');
  ok('pirmais izmēģinājums', (await admit()) === true);
  await series(); await series();
  ok('viena treniņa sērijas ir viens izmēģinājums', s.db.prepare('SELECT COUNT(*) AS n FROM trials').get().n === 1);
  ok('otrais izmēģinājums', (await admit()) === true);
  setDown(true); await series(); setDown(false);
  await run(async () => (await import('/src/access/gate.js')).flushTrials());
  ok('bez servera pabeigto pieraksta vēlāk un vienreiz', s.db.prepare('SELECT COUNT(*) AS n FROM trials').get().n === 2);
  ok('pēc diviem izmēģinājumiem jaunu sākt nevar', (await admit()) === false && (await p.evaluate(() => location.hash)) === '#/konts');
  ok('iesāktu neaptur', (await run(async () => (await import('/src/access/gate.js')).admit({}))) === true);
  await s.as('owner', 'grant', { id: uid(s, 'two'), billing: 'paid', term: 'activation', days: 10 });
  ok('ar licenci var sākt', (await admit()) === true);
  setDown(true);
  ok('bez servera licencētam der apliecība', (await admit()) === true);
  s.db.exec('UPDATE licences SET paused = 1');
  setDown(false);
  ok('apturēta licence neder un apliecību izmet', (await admit()) === false && !(await p.evaluate(() => localStorage.getItem('dryray_licence_v1'))));
  await run(() => { location.hash = '#/progress'; });
  await p.waitForSelector('#info[data-route=progress]');
  ok('savus rezultātus var apskatīt arī bez licences', true);
  await admin.setViewportSize({ width: 768, height: 1024 });
  await go(admin, 'licence'); await go(admin, 'panelis');
  await admin.click('[data-tab=users]');
  await admin.waitForSelector('#userList .grant');
  await admin.click(`#userList [data-id="${uid(s, 'two')}"] .grant`);
  await admin.click('#grantForm button[type=submit]');
  await admin.waitForSelector('#panelStatus.ok');
  ok('licenci izsniedz no lietotāju saraksta', !!(await s.as('two', 'me')).licence);
  ok('planšetē panelis nav platāks par ekrānu', await narrow(admin));
  await shot(admin, 'users-768.png');
  await admin.click('[data-tab=overview]');
  await shot(admin, 'overview-768.png');
}

// ADMIN savā adresē (S06, S07): Access pārbaude, administratora tiesības un vecā ceļa aizvēršana.
async function adminAddress() {
  const s = await server();
  const { handle } = await import(pathToFileURL(path.join(root, 'server/worker.mjs')).href);
  const { serve } = await import(pathToFileURL(path.join(root, 'cloudflare/admin.mjs')).href);
  const access = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const team = 'team.example';
  const token = (extra = {}, key = access.privateKey) => {
    const body = `${part({ alg: 'RS256', kid: 'a1' })}.${part({ iss: `https://${team}`, aud: ['aud-1'], exp: 4102444800, email: 'owner@example.com', ...extra })}`;
    return `${body}.${crypto.sign('sha256', Buffer.from(body), key).toString('base64url')}`;
  };
  const fetcher = async () => new Response(JSON.stringify({ keys: [{ ...access.publicKey.export({ format: 'jwk' }), kid: 'a1', alg: 'RS256' }] }));
  const env = { ACCESS_TEAM: team, ACCESS_AUD: 'aud-1', API: { fetch: (request) => handle(request, { ...s.env, ADMIN_CHANNEL: true }) }, ASSETS: { fetch: async () => new Response('lapa') } };
  const ask = async (jwtToken, body, { headers = {}, settings = env, at = '/api' } = {}) => {
    const response = await serve(new Request(`https://admin.test${at}`, { method: body ? 'POST' : 'GET', headers: { ...(jwtToken ? { 'cf-access-jwt-assertion': jwtToken } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined }), settings, { fetcher });
    const text = await response.text();
    try { return { status: response.status, ...JSON.parse(text) }; } catch (_) { return { status: response.status, text }; }
  };
  const denied = await Promise.all([
    ask(null, null, { at: '/' }), ask(null, { a: 'overview' }), ask(null, { a: 'overview' }, { headers: { 'x-access-email': 'owner@example.com' } }),
    ask(token({}, stranger.privateKey), { a: 'overview' }), ask(token({ aud: ['cita'] }), { a: 'overview' }), ask(token({ iss: 'https://evil.example' }), { a: 'overview' }), ask(token({ exp: 1 }), null, { at: '/src/adminMain.js' })
  ]);
  ok('ADMIN adrese bez derīga Access paraksta neko nedod, arī ar viltotu galveni', denied.every((r) => r.status === 403 && !r.ok), denied.map((r) => r.status));
  ok('bez ACCESS_AUD viss slēgts', (await ask(token(), null, { at: '/', settings: { ...env, ACCESS_AUD: undefined } })).status === 503);
  ok('Access vien nepietiek: ne īpašnieks administratora darbības nedabū', (await ask(token({ email: 'one@example.com' }), { a: 'overview' })).error === 'forbidden' && (await ask(token(), { a: 'overview' }, { headers: { origin: 'https://evil.example' } })).status === 403);
  ok('publiskais API ADMIN kanālu neieslēdz ar galveni', (await s.send({ a: 'overview' }, {})).error === 'signIn' && (await s.as('owner', 'overview')).ok && (await s.as('owner', 'me')).adminUrl === null);
  const page = await ask(token(), null, { at: '/' });
  ok('īpašniekam lapa atveras', page.status === 200 && page.text === 'lapa', page);
  s.env.ADMIN_URL = 'https://admin.test/';
  const who = await ask(token(), { a: 'whoami' });
  const stats = await ask(token(), { a: 'overview' });
  ok('jaunajā adresē darbojas panelis; parasto darbību tur nav', who.email === 'owner@example.com' && stats.ok && stats.database === 'ok' && (await ask(token(), { a: 'me' })).error === 'request' && (await ask(token(), { a: 'surveys' })).ok, { who, stats });
  const old = await Promise.all(['overview', 'users', 'create', 'surveys', 'testers'].map((a) => s.as('owner', a)));
  const me = await s.as('owner', 'me');
  ok('pēc pirmās ieejas vecais ceļš caur publisko API ir slēgts; programma dod saiti', old.every((r) => r.error === 'adminMoved' && r.status === 403) && me.owner && me.adminUrl === 'https://admin.test/' && (await s.as('one', 'me')).adminUrl === null, { old: old.map((r) => r.error), me: me.adminUrl });
  ok('lietotājam pieeja nemainās un pāreja ir žurnālā', (await s.as('one', 'trial', { eventId: 'event-001' })).ok && s.db.prepare("SELECT COUNT(*) AS n FROM audit WHERE action = 'adminSeparated'").get().n === 1);

  // Sesijas (S07): katra Access apliecība ir viena sesija; anulētu serveris vairs nepieņem.
  const second = token({ iat: 2 });
  const listed = (await ask(second, { a: 'whoami' })).ok && (await ask(token(), { a: 'sessions' })).sessions;
  ok('sesijas ir sarakstā, sava atzīmēta, pati apliecība datubāzē nav', listed.length === 2 && listed.filter((x) => x.current).length === 1 && !JSON.stringify(s.db.prepare('SELECT * FROM admin_sessions').all()).includes(second.split('.')[2]), listed);
  await ask(token(), { a: 'revokeSession', id: listed.find((x) => !x.current).id });
  ok('anulēta sesija vairs neko nedabū, savējā strādā', (await ask(second, { a: 'overview' })).error === 'session' && (await ask(second, { a: 'whoami' })).status === 401 && (await ask(token(), { a: 'overview' })).ok);
  const out = token({ iat: 3 });
  await ask(out, { a: 'whoami' }); await ask(out, { a: 'revokeSession', current: true });
  ok('pēc „Iziet” tā pati Access apliecība ADMIN neatjauno', (await ask(out, { a: 'whoami' })).error === 'session');
  ok('sesiju un žurnālu nedod publiskais API', (await s.as('owner', 'sessions')).error === 'adminMoved' && (await s.as('one', 'auditLog')).error === 'forbidden');

  await s.as('two', 'me'); await s.as('two', 'trial', { eventId: 'event-002' });
  await ask(token(), { a: 'create', term: 'activation', days: 20, billing: 'beta', email: 'two@example.com' });
  await s.as('two', 'me');
  const dash = await ask(token(), { a: 'dashboard' });
  ok('pārskatā ir licences, kas drīz beidzas, stāvokļi un jaunie konti', dash.ok && dash.ending.length === 1 && dash.status.active === 1 && dash.newUsers >= 2, dash);
  const log = (await ask(token(), { a: 'auditLog' })).entries.map((e) => e.action);
  ok('darbību žurnālā ir pieslēgšanās, sesijas anulēšana un licence', ['adminLogin', 'revokeSession', 'reserve'].every((x) => log.includes(x)), log.slice(0, 12));

  const b = await L.launch();
  for (const [width, height] of [[1366, 768], [390, 844]]) {
    const c = await L.ctx(b, { width, height });
    const p = await c.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
    let broken = false;
    await p.route('**/api', async (r) => {
      if (broken && !r.request().postData().includes('whoami')) return r.fulfill({ status: 500, contentType: 'application/json', body: '{"ok":false,"error":"server"}' });
      const response = await serve(new Request(r.request().url(), { method: 'POST', headers: { 'cf-access-jwt-assertion': token() }, body: r.request().postData() }), env, { fetcher });
      await r.fulfill({ status: response.status, contentType: 'application/json', body: await response.text() });
    });
    const shot = (name) => (process.env.SHOTS ? p.screenshot({ path: path.join(process.env.SHOTS, `admin-${name}-${width}.png`), fullPage: true }) : null);
    const open = async (name, ready) => { await p.evaluate((n) => { location.hash = `#/${n}`; }, name); await p.waitForSelector(`#adminBody[data-page="${name}"] ${ready}`); };
    const wide = [];
    const narrow = async () => { if (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) > 0) wide.push(await p.evaluate(() => location.hash)); };
    await p.goto(`http://127.0.0.1:${port}/admin.html`);
    await p.waitForSelector('#overviewFigures');
    await narrow(); await shot('parskats');
    for (const [name, ready] of [['lietotaji', '#userList'], ['licences', '#licenceList'], ['izmeginajumi', '#trialList'], ['beta', '#testerList'], ['statistika', '#userStats'], ['sistema', '#auditList']]) {
      await open(name, ready); await narrow(); await shot(name);
    }
    ok(`${width}px: visas septiņas sadaļas atveras un nav platākas par ekrānu`, !wide.length && (await p.textContent('#adminWho')) === 'owner@example.com', wide);
    await open('licences', '#createForm');
    await p.click('#createForm button[type=submit]');
    await p.waitForSelector('#panelStatus.ok');
    await p.click('#licenceList .a-open'); await p.waitForSelector('#licenceList .a-detail:not(.hidden) button.revoke');
    await narrow(); await shot('licence-atverta');
    await open('lietotaji', '#userList');
    await p.click('#userList .a-open'); await p.click('#userList .a-detail:not(.hidden) .grant'); await p.waitForSelector('#grantForm');
    await narrow(); await shot('lietotajs-atverts');
    await p.click('[data-lang-set=en]');
    await p.waitForSelector('#userList');
    ok(`${width}px: licences kods, atvērta rinda un angļu valoda bez kļūdām`, !errors.length && !wide.length && (await p.textContent('.a-head h1')) === 'Users', { errors, wide });
    await p.click('[data-lang-set=lv]');
    broken = true;
    await open('parskats', '[role=alert]');
    ok(`${width}px: servera kļūdā nav nuļļu, ir paziņojums un „Mēģināt vēlreiz”`, !(await p.$('#overviewFigures')) && await p.isVisible('#adminBody button'));
    broken = false;
    await p.click('#adminBody button'); await p.waitForSelector('#overviewFigures');
    await c.close();
  }
  await b.close();
}

async function browser() {
  const s = await server();
  const b = await L.launch();
  const errs = [];
  let down = false;
  const open = async (who, viewport) => {
    const c = await L.ctx(b, viewport);
    await c.route('https://api.test/**', async (r) => {
      if (down) return r.abort();
      const { status, cors, ...data } = await s.send(null, { raw: r.request().postData() });
      return r.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(data) });
    });
    const p = await c.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${port}/#/licence`);
    await p.waitForSelector('#info[data-route=licence]');
    const dormant = await p.isVisible('#infoBody .wip') && !(await p.$('#redeemForm'));
    await p.evaluate(async ({ who, token, key }) => {
      window.__key = key;
      (await import('/src/access/licence.js')).configureLicence('https://api.test/api', key);
      (await import('/src/account/auth.js')).setAuthProvider({ user: () => ({ ...who, name: 'T' }), idToken: () => token, signOut: async () => {} });
    }, { who: USERS[who], token: jwt(who), key: publicKey });
    return { p, dormant };
  };
  const go = async (p, route) => { await p.evaluate((r) => { location.hash = `#/${r}`; }, route); await p.waitForSelector(`#info[data-route="${route}"]`, { state: 'visible' }); };
  const narrow = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  const shot = (p, name) => (process.env.SHOTS ? p.screenshot({ path: path.join(process.env.SHOTS, name), fullPage: true }) : null);

  const owner = await open('owner', { width: 1366, height: 768 });
  ok('bez servera adreses licenču daļa ir „Izstrādē”', owner.dormant);
  await owner.p.waitForSelector('#infoBody a[data-route=panelis]'); await go(owner.p, 'panelis');
  await owner.p.waitForSelector('#adminBody:not(.hidden)');
  await owner.p.click('[data-tab=licences]');
  await owner.p.fill('#newNote', '<b>Anna</b>'); await owner.p.click('#createForm button[type=submit]');
  await owner.p.waitForSelector('#licenceList .licence-row');
  const code = (await owner.p.textContent('#panelStatus')).match(/DR(-[A-Z2-9]{4}){3}/)?.[0];
  ok('īpašnieks izsniedz kodu; sarakstā tikai tā beigas; piezīme ir teksts', !!code && (await owner.p.textContent('#licenceList .licence-row b')).endsWith(code.slice(-4)) && (await owner.p.inputValue('#licenceList .licence-note')) === '<b>Anna</b>');

  const user = await open('one', { width: 390, height: 844 });
  await user.p.waitForFunction(() => /2/.test(document.getElementById('licenceInfo')?.textContent || ''));
  ok('bez licences redz atlikušos izmēģinājumus un paneli neredz', !(await user.p.$('a[data-route=panelis]')));
  await user.p.fill('#licenceCode', 'DR-NAV-TADS'); await user.p.click('#redeemForm button');
  await user.p.waitForSelector('#licenceStatus.bad');
  await user.p.fill('#licenceCode', code); await user.p.click('#redeemForm button');
  await user.p.waitForSelector('#licenceStatus.ok');
  ok('pēc koda redz licenci ar termiņu', /Licence līdz/.test(await user.p.textContent('#licenceInfo')));
  ok('telefonā licences lapa nav platāka par ekrānu', await narrow(user.p));
  await shot(user.p, 'licence-390.png');
  const may = () => user.p.evaluate(async () => (await import('/src/access/licence.js')).mayStart({ enforce: true }));
  ok('ar licenci drīkst sākt', (await may()).reason === 'license');
  down = true;
  await user.p.evaluate(async () => (await import('/src/account/auth.js')).setAuthProvider({ user: () => null }));
  ok('bez interneta un pieteikšanās derīga apliecība ļauj sākt', (await may()).canStart);
  await user.p.evaluate(() => { const c = JSON.parse(localStorage.getItem('dryray_licence_v1')); c.payload = c.payload.replace('"until":', '"until":9'); localStorage.setItem('dryray_licence_v1', JSON.stringify(c)); });
  ok('ar roku labotu apliecību nepieņem', !(await may()).canStart);
  down = false;

  await s.send({ a: 'stat', feature: 'series', version: '1.2.3' });
  await go(owner.p, 'licence'); await go(owner.p, 'panelis');
  await owner.p.click('[data-tab=users]');
  await owner.p.waitForSelector('#userList .licence-row');
  ok('panelī redz lietotājus un lietojumu', (await owner.p.textContent('#userList')).includes('one@example.com') && (await owner.p.$$('#usageList tbody tr')).length === 1 && (await owner.p.textContent('#dbStatus')).includes('atbild'));
  await shot(owner.p, 'admin-1366.png');
  await owner.p.check('#onlyBeta');
  await owner.p.waitForFunction(() => !document.querySelector('#userList .licence-row'));
  ok('filtrs „Tikai beta testētāji” paslēpj pārējos', !(await owner.p.$('#licenceList .licence-row')));
  await owner.p.uncheck('#onlyBeta'); await owner.p.waitForSelector('#userList .licence-row');
  await owner.p.setViewportSize({ width: 390, height: 844 });
  ok('telefonā panelis nav platāks par ekrānu', await narrow(owner.p));
  await shot(owner.p, 'admin-390.png');
  await owner.p.click('[data-tab=licences]');
  await owner.p.click('#licenceList button.danger');
  ok('panelī atsaukšanai prasa iemeslu', !(await owner.p.isVisible('#confirmOk')) && !!(await owner.p.textContent('#panelStatus.warn')));
  await owner.p.fill('#licenceList .licence-reason', 'Tests');
  await owner.p.click('#licenceList button.danger'); await owner.p.click('#confirmOk');
  await owner.p.waitForFunction(() => /atsaukta/.test(document.getElementById('licenceList')?.textContent || ''));
  ok('īpašnieks atsauc licenci', (await s.as('one', 'me')).licence === null);
  await owner.p.selectOption('#newTerm', 'fixed');
  ok('fiksētam periodam prasa datumus, nevis dienas', await owner.p.isVisible('#newStarts') && !(await owner.p.isVisible('#newDays')));
  await owner.p.fill('#newEmail', 'new@example.com'); await owner.p.fill('#newStarts', '2030-01-01'); await owner.p.fill('#newEnds', '2030-02-01'); await owner.p.click('#createForm button[type=submit]');
  await owner.p.waitForFunction(() => /new@example\.com/.test(document.getElementById('licenceList')?.textContent || ''));
  ok('pēc e-pasta piešķirtā redzama kā gaidoša, telefonā nav platāks', /gaida pieslēgšanos/.test(await owner.p.textContent('#licenceList')) && await narrow(owner.p));
  await shot(owner.p, 'admin-licences-390.png');
  await owner.p.setViewportSize({ width: 390, height: 844 });
  await owner.p.fill('#trialLimit', '3'); await owner.p.click('#trialForm button');
  await owner.p.waitForSelector('#panelStatus.ok');
  ok('panelī maina izmēģinājumu skaitu', (await s.send({ a: 'offer' })).limit === 3);
  await owner.p.click('[data-tab=users]');
  await owner.p.click(`#userList [data-id="${uid(s, 'one')}"] .trial-grant`);
  await owner.p.click('#trialGrantForm button[type=submit]');
  await owner.p.waitForSelector('#panelStatus.ok');
  ok('un pievieno izmēģinājumu vienam lietotājam', (await s.as('one', 'me')).trialsLeft === 4 && await narrow(owner.p));
  await shot(owner.p, 'admin-trials-390.png');
  await s.as('owner', 'trialSettings', { limit: 2, days: 0 });
  await historyRules(open);
  await betaFlow(s, owner.p, open, { go, narrow, shot, setDown: (v) => { down = v; } });
  await accessFlow(s, owner.p, open, { go, narrow, shot, setDown: (v) => { down = v; } });
  ok('lapas kļūdu nav', !errs.length, errs);
  await b.close();
}

(async () => {
  await logic();
  await identities(); await termModels(); await trialRules(); await devices();
  await surveys();
  await adminAddress();
  await browser();
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(`KĻŪDA ${e.stack}`); process.exit(1); });
