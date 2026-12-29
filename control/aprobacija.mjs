// Aprobācijas atzīmes, komentāri un attēli no progresa lapas. Glabā GitHub repozitorijā; atslēga ir tikai šeit, serverī.
// Ceļi ir aiz testa vides piekļuves frāzes (worker.mjs). Nepieciešams APROBACIJA_TOKEN (secret) un APROBACIJA_REPO.
const RESULTS = ['none', 'ok', 'fail', 'unclear', 'again', 'na'];
const MAX_IMAGE = 3e6, MAX_IMAGES = 6, MAX_TEXT = 4000;
const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
// Versija vai 'piezimes' (sarunā pateikto piezīmju atzīmes).
const isVer = (v) => v === 'piezimes' || /^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v || '');
const isFile = (f) => /^[0-9]{13}-[0-9a-f]{8}\.jpg$/.test(f || '');

function github(env, path, init = {}) {
    return fetch(`https://api.github.com/repos/${env.APROBACIJA_REPO}/contents/${path}`, { ...init, headers: {
        authorization: `Bearer ${env.APROBACIJA_TOKEN.trim()}`, accept: init.accept || 'application/vnd.github+json', 'user-agent': 'dryray-tests', 'x-github-api-version': '2022-11-28' } });
}
const b64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const unb64 = (data) => new TextDecoder().decode(Uint8Array.from(atob(data.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

async function read(env, ver) {
    const r = await github(env, `aprobacija/${ver}.json`);
    if (r.status === 404) return { doc: { ver, checks: {}, done: '', note: '' } };
    if (!r.ok) throw new Error('github ' + r.status);
    const file = await r.json();
    return { doc: JSON.parse(unb64(file.content)), sha: file.sha };
}
const put = (env, path, content, message, sha) => github(env, path, { method: 'PUT', body: JSON.stringify({ message, content, sha }) });

// Maina tikai atsūtīto daļu; ja starplaikā saglabāts kas cits, nolasa vēlreiz un mēģina atkārtoti.
async function change(env, ver, message, apply) {
    for (let attempt = 0; attempt < 3; attempt++) {
        const { doc, sha } = await read(env, ver);
        apply(doc);
        const r = await put(env, `aprobacija/${ver}.json`, b64(JSON.stringify(doc, null, 1) + '\n'), message, sha);
        if (r.ok) return doc;
        if (r.status !== 409 && r.status !== 422) throw new Error('github ' + r.status);
    }
    throw new Error('conflict');
}

class Conflict extends Error {
    constructor(current) { super('conflict'); this.current = current; }
}
// Saglabāt drīkst tikai to, ko lietotājs ir redzējis: `base` ir redzētā ieraksta laiks. Citādi jāparāda jaunākais.
const unseen = (doc, id, base) => { const old = doc.checks[id]; if (old && old.at !== base) throw new Conflict(old); };

async function save(env, body) {
    const { ver, check, done, note } = body;
    if (!isVer(ver)) return json({ error: 'bad' }, 400);
    const at = new Date().toISOString();
    if (!check) {
        const decision = body.decision ?? '';
        if (typeof done !== 'boolean' || String(note ?? '').length > MAX_TEXT || !['', 'approved', 'fix'].includes(decision)) return json({ error: 'bad' }, 400);
        return json(await change(env, ver, `Aprobācija ${ver}: ${done ? 'pabeigta' : 'turpinās'}`, (doc) => {
            const newer = Object.values(doc.checks).find((c) => c.at > String(body.seen ?? ''));
            if (done && newer) throw new Conflict(newer);
            doc.done = done ? at : ''; doc.note = String(note ?? ''); doc.decision = done ? decision : '';
        }));
    }
    const id = String(check.id ?? ''), comment = String(check.comment ?? ''), title = String(check.title ?? ''), base = String(check.base ?? ''), images = check.images ?? [], remove = check.remove ?? [];
    if (!id || id.length > 200 || id === '__proto__' || !RESULTS.includes(check.result) || comment.length > MAX_TEXT || title.length > 300
        || !Array.isArray(images) || images.length > MAX_IMAGES || !Array.isArray(remove)) return json({ error: 'bad' }, 400);
    // Tikai JPEG (lapa attēlu pati pārveido un samazina).
    if (images.some((d) => typeof d !== 'string' || d.length > MAX_IMAGE * 1.4 || !/^\/9j\/[A-Za-z0-9+/]+=*$/.test(d))) return json({ error: 'image' }, 400);
    unseen((await read(env, ver)).doc, id, base);
    const files = [];
    for (const data of images) {
        const name = `${Date.now()}-${[...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, '0')).join('')}.jpg`;
        const r = await put(env, `aprobacija/${ver}/${name}`, data, `Aprobācija ${ver}: attēls`);
        if (!r.ok) throw new Error('github ' + r.status);
        files.push(name);
    }
    return json(await change(env, ver, `Aprobācija ${ver}: ${id}`, (doc) => {
        unseen(doc, id, base);
        const { history = [], ...old } = doc.checks[id] ?? {};
        doc.checks[id] = { result: check.result, comment, title, images: [...(old.images ?? []).filter((f) => !remove.includes(f)), ...files], at,
            history: old.at ? [...history, old] : history };
    }));
}

export async function aprobacija(request, env, url) {
    if (!env.APROBACIJA_TOKEN || !env.APROBACIJA_REPO) return json({ error: 'off' }, 503);
    try {
        if (request.method === 'GET' && url.pathname === '/aprobacija/attels') {
            const ver = url.searchParams.get('ver'), f = url.searchParams.get('f');
            if (!isVer(ver) || !isFile(f)) return json({ error: 'bad' }, 400);
            const r = await github(env, `aprobacija/${ver}/${f}`, { accept: 'application/vnd.github.raw+json' });
            return r.ok ? new Response(r.body, { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'private, max-age=86400' } }) : json({ error: 'missing' }, 404);
        }
        if (url.pathname !== '/aprobacija/dati') return json({ error: 'missing' }, 404);
        if (request.method === 'GET') {
            const ver = url.searchParams.get('ver');
            return isVer(ver) ? json((await read(env, ver)).doc) : json({ error: 'bad' }, 400);
        }
        // Citas vietnes forma nedrīkst rakstīt ar tavu sīkdatni.
        if (request.method !== 'POST' || request.headers.get('origin') !== url.origin || !(request.headers.get('content-type') || '').startsWith('application/json')) return json({ error: 'forbidden' }, 403);
        const body = await request.json().catch(() => null);
        return body ? await save(env, body) : json({ error: 'bad' }, 400);
    } catch (e) {
        if (e.message === 'conflict') return json({ error: 'conflict', current: e.current }, 409);
        return json({ error: 'github' }, 502);
    }
}
