// Aprobācijas saglabāšanas pārbaude ar GitHub imitāciju: node control/test.mjs
import assert from 'node:assert';
import worker from './worker.mjs';
import testSite from '../cloudflare/test.mjs';

const files = new Map();
let conflicts = 0;
globalThis.fetch = async (url, init = {}) => {
    assert(init.headers.authorization === 'Bearer atslega');
    const path = url.split('/contents/')[1];
    if (init.method === 'PUT') {
        const { content, sha } = JSON.parse(init.body);
        if (conflicts) { conflicts--; return new Response('', { status: 409 }); }
        if (files.has(path) && files.get(path).sha !== sha) return new Response('', { status: 409 });
        files.set(path, { content, sha: String(Math.random()) });
        return new Response('{}');
    }
    if (path === undefined || !path.includes('/')) return Response.json([...files.keys()].filter((k) => /^aprobacija\/[^/]+$/.test(k)).map((k) => ({ name: k.slice(11) })));
    const f = files.get(path);
    if (!f) return new Response('', { status: 404 });
    return init.headers.accept.includes('raw') ? new Response(Buffer.from(f.content, 'base64')) : Response.json(f);
};
const env = { TEST_PHRASE: 'gara-testa-fraze', OWNER_PHRASE: 'cita-ipasnieka-fraze', APROBACIJA_TOKEN: 'atslega', APROBACIJA_REPO: 'x/y', ASSETS: { fetch: async () => new Response('lapa') },
    GATE: { idFromName: () => 1, get: () => ({ fetch: async () => Response.json({ blocked: false }) }) } };
const site = 'http://localhost';
const login = await worker.fetch(new Request(site + '/ieeja', { method: 'POST', body: JSON.stringify({ phrase: env.TEST_PHRASE }) }), env);
const guest = login.headers.get('set-cookie').split(';')[0];
let cookie = guest;
const call = (path, body, headers = {}) => worker.fetch(new Request(site + path, body ? { method: 'POST', body: JSON.stringify(body), headers: { cookie, origin: site, 'content-type': 'application/json', ...headers } } : { headers: { cookie } }), env);
const check = { ver: '0.61.0', check: { id: 'Zonas rokturi ā', result: 'fail', comment: 'Neiet — šķībi', images: ['/9j/4AAQSkZJRg=='] } };

// Ar testa frāzi vien CONTROL drīkst lasīt, bet ne rakstīt; testa vidē nedrīkst arī lasīt.
assert.strictEqual((await call('/aprobacija/dati', check)).status, 403);
assert.strictEqual((await call('/aprobacija/defekti', { bug: { title: 'x', ver: '0.74.0', op: 'a' } })).status, 403);
assert.strictEqual((await call('/aprobacija/dati?ver=0.61.0')).status, 200);
const onTest = (path, body, c = guest) => testSite.fetch(new Request(site + path, body ? { method: 'POST', body: JSON.stringify(body), headers: { cookie: c, origin: site, 'content-type': 'application/json' } } : { headers: { cookie: c } }), env);
for (const path of ['/aprobacija/viss', '/aprobacija/dati?ver=0.61.0', '/aprobacija/defekti']) assert.strictEqual((await onTest(path)).status, 403);
assert.strictEqual((await testSite.fetch(new Request(site + '/aprobacija/es'), env)).status, 401);
assert.deepStrictEqual(await (await onTest('/aprobacija/es')).json(), { owner: false, ready: true });
assert.strictEqual((await onTest('/aprobacija/ieeja', { phrase: env.TEST_PHRASE })).status, 403);
// Bez atsevišķas frāzes (vai ja tā ir tā pati) rakstīt nevar neviens.
for (const OWNER_PHRASE of ['', 'isa', env.TEST_PHRASE]) {
    const w = await worker.fetch(new Request(site + '/aprobacija/ieeja', { method: 'POST', body: JSON.stringify({ phrase: OWNER_PHRASE }), headers: { cookie, origin: site } }), { ...env, OWNER_PHRASE });
    assert.strictEqual(w.status, 503);
}
const owner = await onTest('/aprobacija/ieeja', { phrase: env.OWNER_PHRASE });
assert.strictEqual(owner.status, 204);
assert.match(owner.headers.get('set-cookie'), /^dryray_owner=.*Path=\/aprobacija; .*HttpOnly; Secure/);
cookie = `${guest}; ${owner.headers.get('set-cookie').split(';')[0]}`;
assert.deepStrictEqual(await (await onTest('/aprobacija/es', null, cookie)).json(), { owner: true, ready: true });
// Īpašnieka sīkdatne bez testa vides frāzes neder.
assert.strictEqual((await onTest('/aprobacija/es', null, cookie.split('; ')[1])).status, 401);

// Bez frāzes nevar ne lasīt, ne rakstīt.
assert.strictEqual((await worker.fetch(new Request(site + '/aprobacija/dati?ver=0.61.0'), env)).status, 401);
assert.strictEqual((await call('/aprobacija/dati', check, { origin: 'https://cits.lv' })).status, 403);
assert.strictEqual((await call('/aprobacija/dati', { ...check, ver: '../x' })).status, 400);
assert.strictEqual((await call('/aprobacija/dati', { ver: '0.61.0', check: { ...check.check, images: ['PHN2Zz4='] } })).status, 400);
assert.strictEqual((await call('/aprobacija/attels?ver=0.61.0&f=../../x')).status, 400);
let doc = await (await call('/aprobacija/dati', check)).json();
const saved = doc.checks['Zonas rokturi ā'];
assert.strictEqual(saved.comment, 'Neiet — šķībi');
assert.strictEqual(saved.images.length, 1);
assert.strictEqual((await call(`/aprobacija/attels?ver=0.61.0&f=${saved.images[0]}`)).headers.get('content-type'), 'image/jpeg');
// Sadursmē nekas nepazūd; cita rinda un gala atzīme saglabā iepriekšējo.
conflicts = 1;
await call('/aprobacija/dati', { ver: '0.61.0', check: { id: 'Studio', result: 'ok', comment: '' } });
doc = await (await call('/aprobacija/dati', { ver: '0.61.0', done: true, note: 'viss', seen: '9999' })).json();
assert.deepStrictEqual(Object.keys(doc.checks), ['Zonas rokturi ā', 'Studio']);
assert(doc.done);
assert.deepStrictEqual(await (await call('/aprobacija/dati?ver=0.61.0')).json(), doc);
// Tas pats punkts no divām ierīcēm: otrais nepārraksta nemanot; pēc apskates saglabā, un iepriekšējais paliek vēsturē.
const row = (base, comment) => ({ ver: '0.61.0', check: { id: 'Studio', title: 'Studio mērķi', base, result: 'fail', comment } });
const stale = await call('/aprobacija/dati', row('', 'vecs skats'));
assert.strictEqual(stale.status, 409);
const { current } = await stale.json();
assert.strictEqual(current.result, 'ok');
doc = await (await call('/aprobacija/dati', row(current.at, 'jaunais'))).json();
assert.strictEqual(doc.checks.Studio.comment, 'jaunais');
assert.strictEqual(doc.checks.Studio.history[0].result, 'ok');
assert.strictEqual(doc.checks.Studio.title, 'Studio mērķi');
// Pabeigt nevar, ja ir kas jauns, ko lietotājs nav redzējis.
assert.strictEqual((await call('/aprobacija/dati', { ver: '0.61.0', done: true, seen: '' })).status, 409);
// Sarunas piezīmēm ir savs fails.
doc = await (await call('/aprobacija/dati', { ver: 'piezimes', check: { id: 'PZ-001', result: 'ok', comment: '' } })).json();
assert.strictEqual(doc.checks['PZ-001'].result, 'ok');
assert(files.has('aprobacija/piezimes.json'));
// Atkārtots tas pats sūtījums neveido otru ierakstu; sesija un tehniskais stāvoklis nemaina īpašnieka rezultātu.
const one = { ver: '0.74.0', check: { id: 'AP-76', result: 'later', comment: '', op: 'op-1' }, session: { id: 's1', step: 'AP-76', dev: 'dators', events: { sadala: 2, 'slikta atslēga': 1 } }, tech: [{ id: 'AP-76', state: 'pass' }, { id: 'AP-77', state: 'ok' }] };
doc = await (await call('/aprobacija/dati', one)).json();
const again = await (await call('/aprobacija/dati', one)).json();
assert.strictEqual(again.checks['AP-76'].history.length, 0);
assert.deepStrictEqual(Object.keys(doc.tech), ['AP-76']);
assert.deepStrictEqual(doc.sessions.s1.events, { sadala: 2 });
doc = await (await call('/aprobacija/dati', { ver: '0.74.0', session: { id: 's1', step: 'AP-77', end: true }, tech: [{ id: 'AP-77', state: 'pass' }] })).json();
assert(doc.sessions.s1.end && doc.sessions.s1.step === 'AP-77');
// Komentārs bez vērtējuma saglabājas, rezultātu nemaina un pēc vērtējuma pazūd no neizvērtētajiem, bet paliek vēsturē.
doc = await (await call('/aprobacija/dati', { ver: '0.74.0', session: { id: 's1', step: 'AP-77' }, notes: [{ id: 'AP-77', text: 'Pus' }] })).json();
doc = await (await call('/aprobacija/dati', { ver: '0.74.0', session: { id: 's1', step: 'AP-77' }, notes: [{ id: 'AP-77', text: 'Pusteikums' }] })).json();
assert(doc.notes['AP-77'].text === 'Pusteikums' && !doc.notes['AP-77'].history.length && !doc.checks['AP-77']);
doc = await (await call('/aprobacija/dati', { ver: '0.74.0', session: { id: 's2', step: 'AP-77' }, notes: [{ id: 'AP-77', text: 'No citas ierīces' }] })).json();
assert(doc.notes['AP-77'].history[0].text === 'Pusteikums');
assert.strictEqual(doc.checks['AP-77'], undefined);
// Defekti: īpašnieka ziņots, automātisks bez dublikātiem, atkārtots pēc novēršanas.
const bug = (b) => call('/aprobacija/defekti', { bug: { ver: '0.74.0', check: 'AP-76', section: 'sakums', ...b } });
let list = await (await bug({ title: 'Teksts sīks', op: 'b1', blocks: true, images: ['/9j/4AAQSkZJRg=='] })).json();
await bug({ title: 'Teksts sīks', op: 'b1' });
await bug({ title: 'TypeError', op: 'b2', auto: true, sig: 'x@y' });
list = await (await bug({ title: 'TypeError', op: 'b3', auto: true, sig: 'x@y', count: 3, ver: '0.75.0' })).json();
assert.deepStrictEqual(Object.keys(list.bugs), ['DF-001', 'DF-002']);
assert.strictEqual(list.bugs['DF-002'].count, 4);
assert.strictEqual(list.bugs['DF-001'].images.length, 1);
assert.strictEqual((await call(`/aprobacija/attels?ver=defekti&f=${list.bugs['DF-001'].images[0]}`)).status, 200);
assert.strictEqual((await call('/aprobacija/defekti', { id: 'DF-002', st: 'ok', base: 'vecs' })).status, 409);
list = await (await call('/aprobacija/defekti', { id: 'DF-002', st: 'ok', base: list.bugs['DF-002'].at })).json();
assert.strictEqual(list.bugs['DF-002'].st, 'ok');
list = await (await bug({ title: 'TypeError', op: 'b4', auto: true, sig: 'x@y', ver: '0.75.0' })).json();
assert.strictEqual(list.bugs['DF-002'].st, 'again');
assert.strictEqual((await bug({ title: '', op: 'b5' })).status, 400);
const all = await (await call('/aprobacija/viss')).json();
assert.deepStrictEqual(Object.keys(all.docs), ['0.74.0', '0.61.0']);
assert.strictEqual(Object.keys(all.bugs).length, 2);
// Agrākie apstiprinājumi no sarunām: tikai lasa, no main vai no zara, kurā arhīvs saglabāts.
assert.strictEqual((await (await call('/aprobacija/viss')).json()).archive, null);
files.set('aprobacija/agrakie-apstiprinajumi.json?ref=claude/project-thread-2y0p9r', { content: Buffer.from(JSON.stringify({ prasibas: [{ id: 'T-02' }], soli: [] })).toString('base64'), sha: '1' });
assert.strictEqual((await (await call('/aprobacija/viss')).json()).archive.prasibas[0].id, 'T-02');
// Aktīvu aprobācijas sesiju pirms izvietošanas atpazīst; pabeigtu un vecu ne.
const { active } = (await import('../cloudflare/sesija.cjs')).default;
const at = (min) => new Date(Date.now() - min * 60e3).toISOString();
assert.deepStrictEqual(active([{ ver: '1', sessions: { a: { last: at(5), end: '' }, b: { last: at(5), end: at(5) }, c: { last: at(90), end: '' } } }]).length, 1);

env.APROBACIJA_TOKEN = '';
assert.strictEqual((await call('/aprobacija/dati?ver=0.61.0')).status, 503);
console.log('Aprobācijas saglabāšana: izturēts');
