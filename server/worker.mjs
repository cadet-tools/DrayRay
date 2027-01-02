// DRYRAY API (posms 10): licences, aktivizācijas kodi, lietotāju reģistrs, izmēģinājumi un lietojuma skaitītāji D1.
// Viena adrese, POST ar JSON { a: darbība, token: Google ID marķieris, ... }. Identitāti pārbauda šeit; īpašnieku
// nosaka secret OWNER_EMAIL. Secrets: OWNER_EMAIL, LICENCE_PRIVATE_KEY (PKCS8 base64). Docs: docs/CLOUDFLARE_D1.md.
import { SURVEY_ACTIONS, SURVEY_OWNER_ACTIONS, purge, userSurveys } from './surveys.mjs';

const DAY = 86400000;
const CERTIFICATE_DAYS = 30;
const TRIALS = 2;
const TRIES = 10; // koda mēģinājumi stundā vienam kontam
const BODY_MAX = 32768; // anketas un atbildes
const CERTS = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];
export const FEATURES = ['app', 'series', 'lesson'];
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const encoder = new TextEncoder();
const bytes = (b64) => Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const base64url = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const hex = (buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
const digest = async (text) => hex(await crypto.subtle.digest('SHA-256', encoder.encode(text)));
const fail = (code, status = 400) => Object.assign(new Error(code), { code, status });

let certs = { keys: [], until: 0 };
async function googleKey(kid, fetcher, now) {
  let key = certs.keys.find((k) => k.kid === kid);
  if (!key || certs.until < now) {
    const response = await fetcher(CERTS);
    if (!response.ok) throw fail('server', 503);
    certs = { keys: (await response.json()).keys, until: now + 3600e3 };
    key = certs.keys.find((k) => k.kid === kid);
  }
  return key;
}

// Google paraksts, adresāts, izsniedzējs un termiņš.
async function identity(token, env, fetcher, now) {
  try {
    const [head, body, signature] = String(token).split('.');
    const { alg, kid } = JSON.parse(new TextDecoder().decode(bytes(head)));
    const claims = JSON.parse(new TextDecoder().decode(bytes(body)));
    if (alg !== 'RS256') throw fail('signIn', 401);
    const jwk = await googleKey(kid, fetcher, now);
    if (!jwk) throw fail('signIn', 401);
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(signature), encoder.encode(`${head}.${body}`)))
      || claims.aud !== env.GOOGLE_CLIENT_ID || !ISSUERS.includes(claims.iss) || !(claims.exp * 1000 > now) || !claims.sub) throw fail('signIn', 401);
    return { sub: String(claims.sub), email: String(claims.email || '').toLowerCase(), verified: claims.email_verified === true || claims.email_verified === 'true' };
  } catch (error) {
    throw error.code === 'server' ? error : fail('signIn', 401);
  }
}
const isOwner = (user, env) => user.verified && !!env.OWNER_EMAIL && user.email === env.OWNER_EMAIL.trim().toLowerCase();

const newCode = () => {
  const random = crypto.getRandomValues(new Uint8Array(12));
  const s = Array.from(random, (b) => ALPHABET[b % ALPHABET.length]).join('');
  return `DR-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
};
// Kodu var rakstīt ar maziem burtiem, atstarpēm un bez svītrām.
const normalCode = (code) => String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^DR/, '');

// Spēkā esošā licence: neatsaukta, nebeigusies; vadītāja licence der arī individuāli, tāpēc tā ir pirmā.
const active = (db, sub, now) => db.prepare(
  "SELECT role, until, billing FROM licences WHERE sub = ?1 AND revoked = 0 AND paused = 0 AND (until IS NULL OR until > ?2) ORDER BY role = 'leader' DESC, until IS NULL DESC, until DESC LIMIT 1"
).bind(sub, now).first();

// Parakstīta apliecība darbam bez interneta: līdz 30 dienām un ne ilgāk par licenci.
async function certificate(env, sub, licence, now) {
  if (!licence || !env.LICENCE_PRIVATE_KEY) return null;
  const until = Math.min(now + CERTIFICATE_DAYS * DAY, licence.until ?? Infinity);
  const payload = JSON.stringify({ sub, role: licence.role, issued: now, until });
  const key = await crypto.subtle.importKey('pkcs8', bytes(env.LICENCE_PRIVATE_KEY.replace(/\s+/g, '')), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  return { payload, signature: base64url(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, encoder.encode(payload))) };
}

async function account(env, user, now) {
  const db = env.DB;
  const row = await db.prepare('SELECT blocked, beta FROM users WHERE sub = ?1').bind(user.sub).first();
  const blocked = !!row?.blocked;
  const licence = blocked ? null : await active(db, user.sub, now);
  await purge(db, now);
  const surveys = blocked ? [] : await userSurveys(db, user.sub, !licence ? 'none' : licence.billing === 'beta' ? 'beta' : 'paid', now);
  const used = (await db.prepare('SELECT COUNT(*) AS n FROM trials WHERE sub = ?1').bind(user.sub).first()).n;
  return {
    licence: licence ? { role: licence.role, until: licence.until, beta: licence.billing === 'beta' } : null,
    beta: !!row?.beta,
    surveys,
    surveyBlock: surveys.some((s) => s.blocking),
    trialsLeft: blocked ? 0 : Math.max(0, TRIALS - used),
    blocked,
    owner: isOwner(user, env),
    certificate: await certificate(env, user.sub, licence, now)
  };
}

const audit = (db, now, action, target) => db.prepare('INSERT INTO audit (at, action, target) VALUES (?1, ?2, ?3)').bind(now, action, String(target)).run();
const like = (q) => `%${String(q || '').slice(0, 100).replace(/[\\%_]/g, '\\$&')}%`;

const ACTIONS = {
  async me({ env, user, now }) { return account(env, user, now); },

  async trial({ env, user, body, now }) {
    const event = String(body.eventId || '');
    if (!/^[\w-]{4,64}$/.test(event)) throw fail('request');
    // Vairāk par diviem vienam kontam neraksta.
    await env.DB.prepare('INSERT OR IGNORE INTO trials (sub, event, at) SELECT ?1, ?2, ?3 WHERE (SELECT COUNT(*) FROM trials WHERE sub = ?1) < ?4').bind(user.sub, event, now, TRIALS).run();
    return account(env, user, now);
  },

  async redeem({ env, user, body, now }) {
    const db = env.DB;
    if ((await account(env, user, now)).blocked) throw fail('forbidden', 403);
    await db.prepare('DELETE FROM attempts WHERE at < ?1').bind(now - 3600e3).run();
    if ((await db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE sub = ?1').bind(user.sub).first()).n >= TRIES) throw fail('wait', 429);
    // Beta licenci aktivizē tikai pēc nosacījumu pieņemšanas: pirmajā reizē atbild ar tiem.
    const pending = await db.prepare("SELECT 1 AS x FROM licences WHERE code_hash = ?1 AND billing = 'beta' AND sub IS NULL AND revoked = 0").bind(await digest(normalCode(body.code))).first();
    if (pending && body.accept !== true) throw fail('terms');
    await db.prepare('INSERT INTO attempts (sub, at) VALUES (?1, ?2)').bind(user.sub, now).run();
    // Viena darbība: to pašu kodu divi konti vienlaikus dabūt nevar.
    const done = await db.prepare('UPDATE licences SET sub = ?1, used = ?2, until = CASE WHEN days = 0 THEN NULL ELSE ?2 + days * ?3 END WHERE code_hash = ?4 AND sub IS NULL AND revoked = 0')
      .bind(user.sub, now, DAY, await digest(normalCode(body.code))).run();
    if (!done.meta.changes) throw fail('code');
    // Beta licences kods piešķir arī beta testētāja statusu.
    await db.prepare("UPDATE users SET beta = 1, terms = ?3 WHERE sub = ?1 AND EXISTS (SELECT 1 FROM licences WHERE code_hash = ?2 AND billing = 'beta')").bind(user.sub, await digest(normalCode(body.code)), now).run();
    return account(env, user, now);
  },

  async create({ env, body, now }) {
    const role = body.role === 'personal' ? 'personal' : 'leader';
    const billing = ['paid', 'free', 'discount', 'beta'].includes(body.billing) ? body.billing : 'paid';
    const int = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
    // Beta licence ir bezmaksas un vienmēr ar termiņu.
    if (billing === 'beta' && !int(body.days, 3660)) throw fail('term');
    const code = newCode();
    await env.DB.prepare('INSERT INTO licences (code_hash, code_hint, role, billing, discount, days, created, note) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)')
      .bind(await digest(normalCode(code)), code.slice(-4), role, billing, billing === 'discount' ? int(body.discount, 100) : 0, int(body.days, 3660), now, String(body.note || '').slice(0, 200)).run();
    await audit(env.DB, now, 'create', code.slice(-4));
    return { code };
  },

  async list({ env, body }) {
    const { results } = await env.DB.prepare(
      "SELECT * FROM (SELECT l.id, l.code_hint AS hint, l.role, l.billing, l.discount, l.days, l.created, l.used, l.until, l.paid, l.revoked, l.paused, l.note, u.email FROM licences l LEFT JOIN users u ON u.sub = l.sub WHERE ?1 = '%%' OR u.email LIKE ?1 ESCAPE '\\' OR l.note LIKE ?1 ESCAPE '\\' OR l.code_hint LIKE ?1 ESCAPE '\\') WHERE ?2 = 0 OR billing = 'beta' ORDER BY id DESC LIMIT 200"
    ).bind(like(body.q), body.beta ? 1 : 0).all();
    return { licences: results };
  },

  async change({ env, body, now }) {
    const db = env.DB, id = Number(body.id);
    const row = await db.prepare('SELECT used, until, days, billing FROM licences WHERE id = ?1').bind(id).first();
    if (!row) throw fail('request');
    const flag = { paid: 'paid', revoke: 'revoked', pause: 'paused' }[body.what];
    if (flag) {
      await db.prepare(`UPDATE licences SET ${flag} = ?1 WHERE id = ?2`).bind(body.value ? 1 : 0, id).run();
    } else if (body.what === 'convert') {
      // Beta licenci pārveido par maksas, bezmaksas vai atlaides licenci: tā pati rinda un konts, jauns termiņš no šodienas.
      const billing = ['paid', 'free', 'discount'].includes(body.value) ? body.value : null;
      const days = Math.min(3660, Math.max(0, Math.round(Number(body.days) || 0)));
      if (!billing) throw fail('request');
      const discount = billing === 'discount' ? Math.min(100, Math.max(0, Math.round(Number(body.discount) || 0))) : 0;
      await db.prepare('UPDATE licences SET billing = ?1, discount = ?2, days = ?3, until = CASE WHEN used IS NULL OR ?3 = 0 THEN NULL ELSE ?4 + ?3 * ?5 END WHERE id = ?6')
        .bind(billing, discount, days, now, DAY, id).run();
    } else if (body.what === 'extend') {
      const days = Math.min(3660, Math.max(0, Math.round(Number(body.value) || 0)));
      if (row.billing === 'beta' && !days) throw fail('term');
      // Aktivizētai pagarina termiņu (beigušos skaita no šodienas); neaktivizētai maina dienas. 0: bez termiņa.
      if (!row.used) await db.prepare('UPDATE licences SET days = ?1 WHERE id = ?2').bind(days && row.days ? row.days + days : 0, id).run();
      else await db.prepare('UPDATE licences SET until = ?1 WHERE id = ?2').bind(days && row.until !== null ? Math.max(now, row.until) + days * DAY : null, id).run();
    } else throw fail('request');
    await audit(db, now, body.what, `${id}:${body.value}`);
    return {};
  },

  async users({ env, body }) {
    const { results } = await env.DB.prepare(
      "SELECT u.sub AS id, u.email, u.created, u.seen, u.blocked, u.beta, (SELECT COUNT(*) FROM trials t WHERE t.sub = u.sub) AS trials, (SELECT COUNT(*) FROM licences l WHERE l.sub = u.sub AND l.revoked = 0) AS licences FROM users u WHERE u.email LIKE ?1 ESCAPE '\\' AND (?2 = 0 OR u.beta = 1) ORDER BY u.seen DESC LIMIT 200"
    ).bind(like(body.q), body.beta ? 1 : 0).all();
    const total = (await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first()).n;
    return { users: results, total };
  },

  async block({ env, body, now }) {
    await env.DB.prepare('UPDATE users SET blocked = ?1 WHERE sub = ?2').bind(body.value ? 1 : 0, String(body.id)).run();
    await audit(env.DB, now, body.value ? 'block' : 'unblock', body.id);
    return {};
  },

  // Beta testētāja statuss atsevišķi no licences: to noņemot, licenci neatsauc.
  async beta({ env, body, now }) {
    await env.DB.prepare('UPDATE users SET beta = ?1 WHERE sub = ?2').bind(body.value ? 1 : 0, String(body.id)).run();
    await audit(env.DB, now, body.value ? 'beta' : 'unbeta', body.id);
    return {};
  },

  async betaStats({ env, now }) {
    const testers = await env.DB.prepare('SELECT COUNT(*) AS total, COALESCE(SUM(seen > ?1), 0) AS week, COALESCE(SUM(seen > ?2), 0) AS month FROM users WHERE beta = 1').bind(now - 7 * DAY, now - 30 * DAY).first();
    const licences = await env.DB.prepare(`SELECT
      COALESCE(SUM(revoked = 0 AND used IS NOT NULL AND until > ?1), 0) AS active,
      COALESCE(SUM(revoked = 0 AND used IS NOT NULL AND until > ?1 AND until <= ?2), 0) AS ending,
      COALESCE(SUM(revoked = 0 AND used IS NOT NULL AND until <= ?1), 0) AS expired,
      COALESCE(SUM(revoked = 1), 0) AS revoked,
      COALESCE(SUM(revoked = 0 AND used IS NULL), 0) AS unused
      FROM licences WHERE billing = 'beta'`).bind(now, now + 30 * DAY).first();
    return { testers, licences };
  },

  async usage({ env, now }) {
    const from = new Date(now - 29 * DAY).toISOString().slice(0, 10);
    const { results } = await env.DB.prepare('SELECT day, feature, version, count FROM usage_daily WHERE day >= ?1 ORDER BY day DESC, feature, version').bind(from).all();
    return { usage: results };
  }
};
const OWNER_ONLY = new Set(['create', 'list', 'change', 'users', 'block', 'usage', 'beta', 'betaStats']);

// Skaitītājs bez konta: pieņem tikai zināmas funkcijas un versijas numuru.
async function stat(env, body, now) {
  if (!FEATURES.includes(body.feature) || !/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(body.version || '')) throw fail('request');
  await env.DB.prepare('INSERT INTO usage_daily (day, feature, version, count) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, feature, version) DO UPDATE SET count = count + 1')
    .bind(new Date(now).toISOString().slice(0, 10), body.feature, body.version).run();
  return {};
}

export async function handle(request, env, { fetcher = (...a) => fetch(...a), now = Date.now() } = {}) {
  const origin = request.headers.get('origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').includes(origin);
  const cors = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', vary: 'origin', ...(allowed ? { 'access-control-allow-origin': origin } : {}) };
  const reply = (data, status = 200) => Response.json(data, { status, headers: cors });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } });
  if (request.method !== 'POST' || new URL(request.url).pathname !== '/api') return reply({ ok: false, error: 'request' }, 404);
  // Svešas lapas pieprasījumu neizpilda.
  if (origin && !allowed) return reply({ ok: false, error: 'forbidden' }, 403);
  try {
    const text = await request.text();
    let body;
    try { body = text.length <= BODY_MAX ? JSON.parse(text) : null; } catch (_) { body = null; }
    if (!body || typeof body !== 'object') throw fail('request');
    if (body.a === 'stat') return reply({ ok: true, ...(await stat(env, body, now)) });
    const all = { ...ACTIONS, ...SURVEY_ACTIONS, ...SURVEY_OWNER_ACTIONS };
    const action = Object.hasOwn(all, body.a) ? all[body.a] : null;
    if (!action) throw fail('request');
    const user = await identity(body.token, env, fetcher, now);
    if ((OWNER_ONLY.has(body.a) || Object.hasOwn(SURVEY_OWNER_ACTIONS, body.a)) && !isOwner(user, env)) throw fail('forbidden', 403);
    await env.DB.prepare('INSERT INTO users (sub, email, created, seen) VALUES (?1, ?2, ?3, ?3) ON CONFLICT (sub) DO UPDATE SET email = ?2, seen = ?3').bind(user.sub, user.email, now).run();
    const result = await action({ env, user, body, now });
    // Īpašnieka anketu darbības žurnālā (bez atbilžu satura).
    if (['saveSurvey', 'exempt', 'removeResponses', 'retention'].includes(body.a)) await audit(env.DB, now, body.a, result.id ?? body.id ?? body.sub ?? body.days ?? '');
    return reply({ ok: true, ...result });
  } catch (error) {
    if (!error.status) console.error(error);
    return reply({ ok: false, error: error.status ? error.code : 'server' }, error.status || 500);
  }
}

export default { fetch: (request, env) => handle(request, env) };
