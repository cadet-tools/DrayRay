// Aprobācijas saglabāšanas pārbaude ar GitHub imitāciju: node control/test.mjs
import assert from 'node:assert';
import worker from './worker.mjs';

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
    const f = files.get(path);
    if (!f) return new Response('', { status: 404 });
    return init.headers.accept.includes('raw') ? new Response(Buffer.from(f.content, 'base64')) : Response.json(f);
};
const env = { TEST_PHRASE: 'gara-testa-fraze', APROBACIJA_TOKEN: 'atslega', APROBACIJA_REPO: 'x/y', ASSETS: { fetch: async () => new Response('lapa') },
    GATE: { idFromName: () => 1, get: () => ({ fetch: async () => Response.json({ blocked: false }) }) } };
const site = 'http://localhost';
const login = await worker.fetch(new Request(site + '/ieeja', { method: 'POST', body: JSON.stringify({ phrase: env.TEST_PHRASE }) }), env);
const cookie = login.headers.get('set-cookie').split(';')[0];
const call = (path, body, headers = {}) => worker.fetch(new Request(site + path, body ? { method: 'POST', body: JSON.stringify(body), headers: { cookie, origin: site, 'content-type': 'application/json', ...headers } } : { headers: { cookie } }), env);
const check = { ver: '0.61.0', check: { id: 'Zonas rokturi ā', result: 'fail', comment: 'Neiet — šķībi', images: ['/9j/4AAQSkZJRg=='] } };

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
env.APROBACIJA_TOKEN = '';
assert.strictEqual((await call('/aprobacija/dati?ver=0.61.0')).status, 503);
console.log('Aprobācijas saglabāšana: izturēts');
