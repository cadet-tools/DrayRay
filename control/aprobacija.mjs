// Aprobācijas atzīmes, komentāri un attēli no progresa lapas. Glabā GitHub repozitorijā; atslēga ir tikai šeit, serverī.
// Ceļi ir aiz testa vides piekļuves frāzes (worker.mjs). Nepieciešams APROBACIJA_TOKEN (secret) un APROBACIJA_REPO.
// Rakstīt drīkst tikai īpašnieks: vajag arī OWNER_PHRASE (secret APROBACIJA_PHRASE), kas nav testa vides frāze.
// To pašu failu lieto CONTROL un testa vide (cloudflare/test.mjs), tāpēc datu avots un noteikumi ir vieni.
import { allowed, login } from '../cloudflare/worker.mjs';

const OWNER = 'dryray_owner', HOME = '/aprobacija';
const RESULTS = ['none', 'ok', 'fail', 'unclear', 'again', 'na', 'later', 'blocked'];
const TECH = ['seen', 'pass', 'fail'];
const BUGS = 'defekti';
const MAX_IMAGE = 3e6, MAX_IMAGES = 6, MAX_TEXT = 4000;
const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
// Versija vai 'piezimes' (sarunā pateikto piezīmju atzīmes).
const isVer = (v) => v === 'piezimes' || isVersion(v);
const isVersion = (v) => /^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v || '');
const isFile = (f) => /^[0-9]{13}-[0-9a-f]{8}\.jpg$/.test(f || '');

function github(env, path, init = {}) {
    return fetch(`https://api.github.com/repos/${env.APROBACIJA_REPO}/contents/${path}`, { ...init, headers: {
        authorization: `Bearer ${env.APROBACIJA_TOKEN.trim()}`, accept: init.accept || 'application/vnd.github+json', 'user-agent': 'dryray-tests', 'x-github-api-version': '2022-11-28' } });
}
const b64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const unb64 = (data) => new TextDecoder().decode(Uint8Array.from(atob(data.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

async function read(env, ver) {
    const r = await github(env, `aprobacija/${ver}.json`);
    if (r.status === 404) return { doc: ver === BUGS ? { bugs: {} } : { ver, checks: {}, done: '', note: '' } };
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

const text = (v, max = 300) => String(v ?? '').slice(0, max);
const keyOk = (k) => /^[\w-]{1,60}$/.test(k || '') && k !== '__proto__';
// Aprobācijas sesija: kad sākta, kur apstājās, cik soļu un kādi notikumi (tikai skaits pa veidiem, bez satura).
function session(doc, s, at) {
    if (!s || !keyOk(s.id)) return;
    const old = (doc.sessions ??= {})[s.id] ?? {};
    const events = Object.fromEntries(Object.entries(s.events ?? {}).filter(([k, n]) => keyOk(k) && Number.isFinite(n)).slice(0, 20));
    doc.sessions[s.id] = { start: old.start ?? at, last: at, step: text(s.step, 60), dev: text(s.dev, 80), events, end: s.end ? at : '' };
}
// Komentārs, kam vērtējuma vēl nav: saglabājas pats, lai uzrakstītais nepaliek tikai ierīcē. Rezultātu tas nemaina.
function remarks(doc, list, by, at) {
    for (const n of Array.isArray(list) ? list.slice(0, 50) : []) {
        if (!keyOk(n.id)) continue;
        const { history = [], ...old } = doc.notes?.[n.id] ?? {}, now = text(n.text, MAX_TEXT);
        if ((old.text ?? '') === now) continue;
        // Turpinot rakstīt tajā pašā sesijā, starpposmus nekrāj; citas sesijas tekstu un izdzēsto patur vēsturē.
        (doc.notes ??= {})[n.id] = { text: now, by: text(by, 60), at, history: old.text && (old.by !== by || !now) ? [...history, old] : history };
    }
}
// Ko programma konstatēja pati. Tas nekad nav īpašnieka rezultāts un `checks` nemaina.
function technical(doc, list, at) {
    for (const t of Array.isArray(list) ? list.slice(0, 50) : []) if (keyOk(t.id) && TECH.includes(t.state)) (doc.tech ??= {})[t.id] = { state: t.state, note: text(t.note), at };
}

async function pictures(env, dir, images) {
    const files = [];
    for (const data of images) {
        const name = `${Date.now()}-${[...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, '0')).join('')}.jpg`;
        const r = await put(env, `aprobacija/${dir}/${name}`, data, `Aprobācija ${dir}: attēls`);
        if (!r.ok) throw new Error('github ' + r.status);
        files.push(name);
    }
    return files;
}
// Tikai JPEG (lapa attēlu pati pārveido un samazina).
const badImage = (images) => images.some((d) => typeof d !== 'string' || d.length > MAX_IMAGE * 1.4 || !/^\/9j\/[A-Za-z0-9+/]+=*$/.test(d));

async function save(env, body) {
    const { ver, check, done, note } = body;
    if (!isVer(ver)) return json({ error: 'bad' }, 400);
    const at = new Date().toISOString();
    if (!check && done === undefined && (body.session || body.tech || body.notes)) {
        return json(await change(env, ver, `Aprobācija ${ver}: sesija`, (doc) => { session(doc, body.session, at); technical(doc, body.tech, at); remarks(doc, body.notes, body.session?.id, at); }));
    }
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
    if (badImage(images)) return json({ error: 'image' }, 400);
    // Atkārtots sūtījums (atbilde pazuda ceļā) neveido otru ierakstu.
    const op = keyOk(check.op) ? check.op : '';
    const before = (await read(env, ver)).doc;
    if (op && before.checks[id]?.op === op) return json(before);
    unseen(before, id, base);
    const files = await pictures(env, ver, images);
    return json(await change(env, ver, `Aprobācija ${ver}: ${id}`, (doc) => {
        if (op && doc.checks[id]?.op === op) return;
        unseen(doc, id, base);
        session(doc, body.session, at);
        technical(doc, body.tech, at);
        const { history = [], ...old } = doc.checks[id] ?? {};
        doc.checks[id] = { result: check.result, comment, title, images: [...(old.images ?? []).filter((f) => !remove.includes(f)), ...files], at, ...(op && { op }),
            history: old.at ? [...history, old] : history };
        // Komentārs ir vērtējumā; atsevišķi to vairs nerāda.
        remarks(doc, [{ id, text: '' }], body.session?.id, at);
    }));
}

// Defekti no aprobācijas: īpašnieka ziņotie un automātiski konstatētie. CONTROL tos rāda kopā ar data.json `bugs`.
// Vienu un to pašu automātisko kļūdu (`sig`) papildina, nevis dublē.
async function bug(env, body) {
    const b = body.bug ?? {}, images = b.images ?? [], at = new Date().toISOString();
    if (body.id) {
        const st = body.st;
        if (!keyOk(body.id) || !['open', 'fixed', 'ok', 'again', 'invalid'].includes(st)) return json({ error: 'bad' }, 400);
        let missing = false;
        const doc = await change(env, BUGS, `Defekts ${body.id}: ${st}`, (d) => {
            const old = d.bugs[body.id];
            if (!old) { missing = true; return; }
            if (old.at !== body.base) throw new Conflict(old);
            const { history = [], ...was } = old;
            d.bugs[body.id] = { ...was, st, at, history: [...history, { st: was.st, at: was.at }] };
        });
        return missing ? json({ error: 'missing' }, 404) : json(doc);
    }
    if (!text(b.title).trim() || !isVersion(b.ver) || !keyOk(b.op) || !Array.isArray(images) || images.length > MAX_IMAGES) return json({ error: 'bad' }, 400);
    if (badImage(images)) return json({ error: 'image' }, 400);
    const auto = !!b.auto, sig = auto ? text(b.sig, 200) : '';
    const known = (d) => Object.values(d.bugs).find((x) => (x.ops ?? []).includes(b.op));
    const before = (await read(env, BUGS)).doc;
    if (known(before)) return json(before);
    const files = await pictures(env, BUGS, images);
    return json(await change(env, BUGS, auto ? 'Automātiski konstatēta kļūda' : 'Īpašnieka ziņots defekts', (d) => {
        if (known(d)) return;
        const where = { ver: b.ver, check: text(b.check, 60), req: text(b.req, 60), section: text(b.section, 60), dev: text(b.dev, 80) };
        const twin = sig && Object.values(d.bugs).find((x) => x.sig === sig);
        if (twin) {
            twin.count = (twin.count ?? 1) + Math.max(1, Math.min(1000, Number(b.count) || 1));
            twin.last = at; twin.at = at; twin.ops = [...(twin.ops ?? []), b.op].slice(-20);
            twin.cases = [...(twin.cases ?? []), { at, ...where }].slice(-20);
            // Kļūda, ko uzskatīja par novērstu, jaunā versijā atkal parādās.
            if (['fixed', 'ok'].includes(twin.st)) { twin.history = [...(twin.history ?? []), { st: twin.st, at }]; twin.st = 'again'; }
            return;
        }
        const n = Math.max(0, ...Object.keys(d.bugs).map((k) => Number(k.slice(3)) || 0)) + 1, id = `DF-${String(n).padStart(3, '0')}`;
        d.bugs[id] = { id, title: text(b.title), note: text(b.note, MAX_TEXT), kind: text(b.kind, 40), auto, ...(sig && { sig }), blocks: !!b.blocks, ...where, images: files, st: 'open', count: Math.max(1, Math.min(1000, Number(b.count) || 1)), created: at, last: at, at, ops: [b.op], history: [] };
    }));
}

// Visi ieraksti vienā reizē (panelim): visas versijas un defekti.
// Agrākie īpašnieka apstiprinājumi no sarunām (9 prasības, 4 soļi). Failu tikai lasa: oriģināls paliek nemainīts.
// Kamēr tas nav privātā repozitorija main zarā, to paņem no zara, kurā tas saglabāts.
const ARCHIVE = 'aprobacija/agrakie-apstiprinajumi.json';
async function archive(env) {
    for (const ref of ['', '?ref=claude/project-thread-2y0p9r']) {
        const r = await github(env, ARCHIVE + ref);
        if (r.ok) return JSON.parse(unb64((await r.json()).content));
    }
    return null;
}
async function all(env) {
    const old = await archive(env).catch(() => null);
    const r = await github(env, 'aprobacija');
    if (r.status === 404) return { docs: {}, bugs: {}, archive: old };
    if (!r.ok) throw new Error('github ' + r.status);
    const vers = (await r.json()).map((f) => f.name.replace(/\.json$/, '')).filter((v) => isVersion(v) && v !== '0.0.0')
        .sort((a, b) => b.localeCompare(a, undefined, { numeric: true })).slice(0, 40);
    const [bugs, ...docs] = await Promise.all([BUGS, ...vers].map((v) => read(env, v).then((x) => x.doc)));
    return { docs: Object.fromEntries(vers.map((v, i) => [v, docs[i]])), bugs: bugs.bugs, archive: old };
}

// private: arī lasīt drīkst tikai īpašnieks (testa vide, kur frāze var būt arī dalībniekiem).
export async function aprobacija(request, env, url, { private: closed = false } = {}) {
    if (!env.APROBACIJA_TOKEN || !env.APROBACIJA_REPO) return json({ error: 'off' }, 503);
    const secret = (env.OWNER_PHRASE || '').trim();
    // Par īsa vai tā pati testa frāze tiesības nedod.
    const ready = secret.length >= 12 && secret !== (env.TEST_PHRASE || '').trim();
    const own = request.method === 'GET' || request.headers.get('origin') === url.origin;
    try {
        const owner = ready && await allowed(request, secret, OWNER);
        if (url.pathname === `${HOME}/es`) return json({ owner, ready });
        if (url.pathname === `${HOME}/ieeja`) return !own ? json({ error: 'forbidden' }, 403) : ready ? await login(request, env, secret, OWNER, HOME, 'owner') : json({ error: 'owner-off' }, 503);
        if (url.pathname === `${HOME}/iziet`) return !own || request.method !== 'POST' ? json({ error: 'forbidden' }, 403)
            : new Response(null, { status: 204, headers: { 'set-cookie': `${OWNER}=; Path=${HOME}; Max-Age=0; HttpOnly; Secure; SameSite=Lax` } });
        if (!owner && (closed || request.method !== 'GET')) return json({ error: 'owner', ready }, 403);
        if (request.method === 'GET' && url.pathname === '/aprobacija/attels') {
            const ver = url.searchParams.get('ver'), f = url.searchParams.get('f');
            if (!(isVer(ver) || ver === BUGS) || !isFile(f)) return json({ error: 'bad' }, 400);
            const r = await github(env, `aprobacija/${ver}/${f}`, { accept: 'application/vnd.github.raw+json' });
            return r.ok ? new Response(r.body, { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'private, max-age=86400' } }) : json({ error: 'missing' }, 404);
        }
        if (request.method === 'GET' && url.pathname === `${HOME}/viss`) return json(await all(env));
        if (!['dati', BUGS].includes(url.pathname.slice(HOME.length + 1))) return json({ error: 'missing' }, 404);
        const bugs = url.pathname.endsWith(BUGS);
        if (request.method === 'GET') {
            if (bugs) return json((await read(env, BUGS)).doc);
            const ver = url.searchParams.get('ver');
            return isVer(ver) ? json((await read(env, ver)).doc) : json({ error: 'bad' }, 400);
        }
        // Citas vietnes forma nedrīkst rakstīt ar tavu sīkdatni.
        if (request.method !== 'POST' || request.headers.get('origin') !== url.origin || !(request.headers.get('content-type') || '').startsWith('application/json')) return json({ error: 'forbidden' }, 403);
        const body = await request.json().catch(() => null);
        return body ? await (bugs ? bug : save)(env, body) : json({ error: 'bad' }, 400);
    } catch (e) {
        if (e.message === 'conflict') return json({ error: 'conflict', current: e.current }, 409);
        return json({ error: 'github' }, 502);
    }
}
