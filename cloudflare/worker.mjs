// Privātā testa vide (docs/DRYRAY_CLOUDFLARE.md): pirms katra faila vajag piekļuves frāzi.
import { loginPage } from './login.mjs';

const COOKIE = 'dryray_test', DAYS = 30, TRIES = 10, WINDOW = 10 * 60e3, encoder = new TextEncoder();
export const headers = (extra = {}) => ({ 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'same-origin', ...extra });
const hmac = secret => crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const hex = buffer => [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, '0')).join('');
const unhex = text => new Uint8Array(text.match(/../g).map(pair => parseInt(pair, 16)));

// Nepareizo mēģinājumu skaitītājs vienai adresei.
export class LoginGate {
    tries = new Map();
    recent(who) { return (this.tries.get(who) || []).filter(at => at > Date.now() - WINDOW); }
    async fetch(request) {
        const { who, failed } = await request.json();
        const list = this.recent(who);
        if (failed) list.push(Date.now());
        if (list.length) this.tries.set(who, list); else this.tries.delete(who);
        return Response.json({ blocked: list.length >= TRIES });
    }
}

export async function ticket(phrase) {
    const until = String(Date.now() + DAYS * 864e5);
    return until + '.' + hex(await crypto.subtle.sign('HMAC', await hmac(phrase), encoder.encode(until)));
}
// Parakstīts ar pašu frāzi: jauna frāze izraksta visas ierīces.
export async function allowed(request, phrase, cookie = COOKIE) {
    const [, until, signature] = (request.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + cookie + '=(\\d+)\\.([a-f0-9]{64})(?:;|$)')) || [];
    return !!until && Number(until) > Date.now() && crypto.subtle.verify('HMAC', await hmac(phrase), unhex(signature), encoder.encode(until));
}
// Salīdzina tā, lai pēc laika nevar noteikt, cik liela frāzes daļa bija pareiza.
async function same(a, b) {
    const key = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
    return crypto.subtle.verify('HMAC', key, await crypto.subtle.sign('HMAC', key, encoder.encode(a)), encoder.encode(b));
}

// Tā pati ieeja testa videi un (ar citu frāzi un sīkdatni) īpašnieka tiesībām aprobācijā (control/aprobacija.mjs).
export async function login(request, env, phrase = env.TEST_PHRASE, cookie = COOKIE, path = '/', room = 'test') {
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: headers() });
    const who = request.headers.get('cf-connecting-ip') || 'local';
    const gate = env.GATE.get(env.GATE.idFromName(room));
    const blocked = async failed => (await (await gate.fetch('https://gate/', { method: 'POST', body: JSON.stringify({ who, failed }) })).json()).blocked;
    if (await blocked(false)) return Response.json({ error: 'wait' }, { status: 429, headers: headers() });
    const body = await request.json().catch(() => null);
    if (!await same(String(body?.phrase ?? '').trim(), phrase.trim())) {
        await blocked(true);
        return Response.json({ error: 'wrong' }, { status: 403, headers: headers() });
    }
    return new Response(null, { status: 204, headers: headers({
        'set-cookie': `${cookie}=${await ticket(phrase)}; Path=${path}; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax` }) });
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
        if (url.protocol === 'http:' && !local) return Response.redirect('https://' + url.host + url.pathname + url.search, 308);
        // Bez frāzes neko nerāda: nepareiza uzstādīšana nedrīkst atvērt testa vidi.
        if ((env.TEST_PHRASE || '').trim().length < 12) return new Response('Testa videi nav iestatīta piekļuves frāze. / The test site has no access phrase.', { status: 503, headers: headers() });
        if (url.pathname === '/ieeja') return login(request, env);
        if (!await allowed(request, env.TEST_PHRASE)) {
            return (request.headers.get('accept') || '').includes('text/html')
                ? new Response(loginPage, { status: 401, headers: headers({ 'content-type': 'text/html; charset=utf-8' }) })
                : new Response('Vajag piekļuves frāzi / Access phrase required', { status: 401, headers: headers() });
        }
        const found = await env.ASSETS.fetch(request);
        const response = new Response(found.body, found);
        response.headers.set('cache-control', 'private, no-cache');
        response.headers.set('x-robots-tag', 'noindex, nofollow');
        return response;
    }
};
