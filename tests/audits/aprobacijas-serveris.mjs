// Testa vide uz šī datora: īstais serveris (cloudflare/test.mjs) un īstā būve, bet GitHub ir imitēts atmiņā.
// Lietojums: node aprobacijas-serveris.mjs <ports> <būves mape>. Imitācijas vadība: /_imit (tikai pārbaudei).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import site from '../../cloudflare/test.mjs';

const [port, root] = [Number(process.argv[2]), path.resolve(process.argv[3])];
export const PHRASE = 'parbaudes-testa-fraze', OWNER = 'parbaudes-ipasnieka-fraze';
const files = new Map(), log = [];
let down = false, n = 0;
globalThis.fetch = async (url, init = {}) => {
    const p = url.split('/contents/')[1].split('?')[0];
    if (down) return new Response('', { status: 500 });
    if (init.method === 'PUT') {
        const b = JSON.parse(init.body);
        if (files.has(p) && files.get(p).sha !== b.sha) return new Response('', { status: 409 });
        files.set(p, { content: b.content, sha: String(++n) }); log.push(b.message);
        return new Response('{}');
    }
    if (!p.includes('/')) return Response.json([...files.keys()].filter((k) => k.split('/').length === 2).map((k) => ({ name: k.slice(11) })));
    const f = files.get(p);
    return !f ? new Response('', { status: 404 }) : init.headers.accept.includes('raw') ? new Response(Buffer.from(f.content, 'base64')) : Response.json(f);
};
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' };
const ASSETS = { fetch: async (r) => {
    let p = decodeURIComponent(new URL(r.url).pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f)) return new Response('nav', { status: 404 });
    return new Response(fs.readFileSync(f), { headers: { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' } });
} };
let tries = 0;
const env = { TEST_PHRASE: PHRASE, OWNER_PHRASE: OWNER, APROBACIJA_TOKEN: 'x', APROBACIJA_REPO: 'a/b', ASSETS, GATE: { idFromName: () => 1, get: () => ({ fetch: async (u, i) => { if (JSON.parse(i.body).failed) tries++; return Response.json({ blocked: tries >= 10 }); } }) } };
http.createServer(async (q, s) => {
    const body = await new Promise((ok) => { const c = []; q.on('data', (x) => c.push(x)); q.on('end', () => ok(Buffer.concat(c))); });
    if (q.url === '/_imit') {
        const c = body.length ? JSON.parse(body) : {};
        if ('down' in c) down = c.down;
        if (c.owner !== undefined) env.OWNER_PHRASE = c.owner;
        if (c.put) files.set(c.put[0], { content: Buffer.from(JSON.stringify(c.put[1])).toString('base64'), sha: String(++n) });
        s.setHeader('content-type', 'application/json');
        return s.end(JSON.stringify({ log, files: Object.fromEntries([...files].map(([k, f]) => [k, k.endsWith('.json') ? JSON.parse(Buffer.from(f.content, 'base64')) : f.content.length])) }));
    }
    const r = await site.fetch(new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers: q.headers, ...(body.length && { body }) }), env);
    s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer()));
}).listen(port, '127.0.0.1', () => console.log('gatavs'));
