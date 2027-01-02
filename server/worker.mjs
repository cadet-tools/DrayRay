// DRYRAY API (posms 10): licences, aktivizācijas kodi, lietotāju reģistrs, izmēģinājumi un lietojuma skaitītāji D1.
// Viena adrese, POST ar JSON { a: darbība, token: Google ID marķieris, ... }. Identitāti pārbauda šeit; īpašnieku
// nosaka secret OWNER_EMAIL. Secrets: OWNER_EMAIL, LICENCE_PRIVATE_KEY (PKCS8 base64). Docs: docs/CLOUDFLARE_D1.md.
import { SURVEY_ACTIONS, SURVEY_OWNER_ACTIONS, STATUS, purge, userSurveys } from './surveys.mjs';

const DAY = 86400000;
const CERTIFICATE_DAYS = 30;
const TRIALS = 2; // apstiprinātais noklusējums; īpašnieks to maina ADMIN (S11)
const TRIES = 10; // koda mēģinājumi stundā vienam kontam
const BODY_MAX = 32768; // anketas un atbildes
const CERTS = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];
export const API_VERSION = 3;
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
    return { provider: 'google', subject: String(claims.sub), email: String(claims.email || '').toLowerCase(), verified: claims.email_verified === true || claims.email_verified === 'true' };
  } catch (error) {
    throw error.code === 'server' ? error : fail('signIn', 401);
  }
}
// Īpašnieku atpazīst tikai pēc Google apstiprināta e-pasta: cits sniedzējs ar to pašu adresi tiesības nedod.
const isOwner = (user, env) => user.provider === 'google' && user.verified && !!env.OWNER_EMAIL && user.email === env.OWNER_EMAIL.trim().toLowerCase();

const newCode = () => {
  const random = crypto.getRandomValues(new Uint8Array(12));
  const s = Array.from(random, (b) => ALPHABET[b % ALPHABET.length]).join('');
  return `DR-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
};
// Kodu var rakstīt ar maziem burtiem, atstarpēm un bez svītrām.
const normalCode = (code) => String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^DR/, '');

// Identitāte (sniedzējs, numurs) → iekšējais lietotājs. Jaunai identitātei vienmēr jauns lietotājs:
// pēc e-pasta sakritības kontus neapvieno (cita veida piesaisti vēlāk veiks pats lietotājs, pieteicies abos).
async function userId(db, who, now) {
  const find = () => db.prepare('SELECT user_id FROM identities WHERE provider = ?1 AND subject = ?2').bind(who.provider, who.subject).first();
  let row = await find();
  if (!row) {
    await db.prepare('INSERT OR IGNORE INTO identities (provider, subject, user_id, email, created, seen) VALUES (?1, ?2, ?3, ?4, ?5, ?5)')
      .bind(who.provider, who.subject, `u_${hex(crypto.getRandomValues(new Uint8Array(16)))}`, who.email, now).run();
    row = await find();
  } else await db.prepare('UPDATE identities SET email = ?3, seen = ?4 WHERE provider = ?1 AND subject = ?2').bind(who.provider, who.subject, who.email, now).run();
  await db.prepare('INSERT INTO users (id, email, created, seen) VALUES (?1, ?2, ?3, ?3) ON CONFLICT (id) DO UPDATE SET email = ?2, seen = ?3').bind(row.user_id, who.email, now).run();
  return row.user_id;
}

// Licence ir viena un pilna. Termiņa veidi: 'activation' (dienas no pirmās saņemšanas), 'fixed' (no–līdz), 'forever'.
// Spēkā esošā: neatsaukta, neapturēta un savā termiņā; vispirms beztermiņa, tad tā, kas beidzas vēlāk.
const current = (db, id, now) => db.prepare(
  `SELECT id, until, billing, term FROM licences WHERE user_id = ?1 AND revoked = 0 AND paused = 0
    AND (term = 'forever' OR (term = 'fixed' AND starts <= ?2 AND until > ?2) OR (term = 'activation' AND activated IS NOT NULL AND until > ?2))
    ORDER BY term = 'forever' DESC, until DESC LIMIT 1`
).bind(id, now).first();

// Gaidošu termiņa licenci sāk tikai tad, kad citas spēkā esošas nav. Datumu ieraksta vienreiz.
async function active(db, id, now) {
  let licence = await current(db, id, now);
  if (!licence) {
    await db.prepare(`UPDATE licences SET activated = ?2, until = ?2 + days * ?3 WHERE activated IS NULL AND id =
      (SELECT id FROM licences WHERE user_id = ?1 AND term = 'activation' AND activated IS NULL AND revoked = 0 AND paused = 0 ORDER BY used, id LIMIT 1)`).bind(id, now, DAY).run();
    licence = await current(db, id, now);
  }
  // Fiksētai un beztermiņa licencei aktivizācija ir pirmā reize, kad tā tiek saņemta.
  if (licence) await db.prepare('UPDATE licences SET activated = ?2 WHERE id = ?1 AND activated IS NULL').bind(licence.id, now).run();
  return licence;
}

// Pirms reģistrācijas pēc e-pasta piešķirtās licences piesaista tikai ar pārbaudītu e-pastu un tikai vēl nevienam nepiederošas.
async function claim(db, user, now) {
  if (!user.verified || !user.email) return;
  const done = await db.prepare('UPDATE licences SET user_id = ?1, used = ?2 WHERE user_id IS NULL AND email = ?3 AND revoked = 0').bind(user.id, now, user.email).run();
  if (done.meta.changes) await db.prepare("UPDATE users SET beta = 1 WHERE id = ?1 AND EXISTS (SELECT 1 FROM licences WHERE user_id = ?1 AND billing = 'beta' AND revoked = 0)").bind(user.id).run();
}

// Izmēģinājumu noteikumi: reižu skaits un, ja iestatīts, dienas no pirmās reizes (0: bez termiņa).
async function trialRules(db) {
  const { results } = await db.prepare("SELECT key, value FROM settings WHERE key IN ('trials', 'trialDays')").all();
  const value = Object.fromEntries(results.map((r) => [r.key, Number(r.value)]));
  return { limit: value.trials ?? TRIALS, days: value.trialDays ?? 0 };
}
// Sāktam izmēģinājumam limits nesamazinās un termiņš paliek tāds, kāds bija pirmajā reizē.
function trialsLeft(row, used, rules, now) {
  if (row?.trial_ends && row.trial_ends <= now) return 0;
  const limit = row?.trial_limit == null ? rules.limit : Math.max(row.trial_limit, rules.limit);
  return Math.max(0, limit + (row?.trial_extra || 0) - used);
}

// Parakstīta apliecība darbam bez interneta: līdz 30 dienām un ne ilgāk par licenci.
// user: iekšējais ID; sub: identitāte, ar kuru pieteicās (pārlūks to salīdzina ar pieteikto).
async function certificate(env, user, licence, now) {
  if (!licence || !env.LICENCE_PRIVATE_KEY) return null;
  const until = Math.min(now + CERTIFICATE_DAYS * DAY, licence.until ?? Infinity);
  const payload = JSON.stringify({ user: user.id, sub: user.subject, issued: now, until });
  const key = await crypto.subtle.importKey('pkcs8', bytes(env.LICENCE_PRIVATE_KEY.replace(/\s+/g, '')), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  return { payload, signature: base64url(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, encoder.encode(payload))) };
}

// „Mans konts” pārskats: paša konta licences, izmēģinājumi, iesniegtās anketas un atbrīvojumi. Kodu un piezīmes nerāda.
async function overview(db, id, row, used, now) {
  const rules = await trialRules(db);
  const limit = row?.trial_limit == null ? rules.limit : Math.max(row.trial_limit, rules.limit);
  const all = async (sql) => (await db.prepare(sql).bind(id).all()).results;
  const licences = await all('SELECT billing, term, days, created, activated, starts, until, revoked, paused FROM licences WHERE user_id = ?1 ORDER BY used DESC, id DESC LIMIT 20');
  const answered = await all('SELECT s.title, s.version, r.at FROM responses r JOIN surveys s ON s.id = r.survey WHERE r.user_id = ?1 ORDER BY r.at DESC LIMIT 20');
  const exempt = (await db.prepare('SELECT family, until FROM exemptions WHERE user_id = ?1 AND (until IS NULL OR until > ?2)').bind(id, now).all()).results;
  return {
    trials: { limit, extra: row?.trial_extra || 0, used },
    licences: licences.map((l) => ({ ...l, revoked: !!l.revoked, paused: !!l.paused })),
    answered,
    exempt
  };
}

// Ierīces atzīme no pārlūka; citādu neņem vērā.
const deviceOf = (body) => (/^[0-9a-f]{32}$/.test(body?.device || '') ? body.device : null);
// Izmēģinājumi, ko šajā ierīcē jau izmantojuši visi konti kopā, arī skaitās: jauns konts jaunus nedod.
async function usedTrials(db, userId, device) {
  const own = (await db.prepare('SELECT COUNT(*) AS n FROM trials WHERE user_id = ?1').bind(userId).first()).n;
  const here = device ? (await db.prepare('SELECT COUNT(*) AS n FROM trials WHERE device = ?1').bind(device).first()).n : 0;
  return { own, counted: Math.max(own, here) };
}

async function account(env, user, now, device = null) {
  const db = env.DB;
  const row = await db.prepare('SELECT blocked, beta, trial_limit, trial_ends, trial_extra FROM users WHERE id = ?1').bind(user.id).first();
  const owner = isOwner(user, env);
  const blocked = !!row?.blocked && !owner;
  if (!blocked) await claim(db, user, now);
  const licence = blocked ? null : await active(db, user.id, now);
  await purge(db, now);
  const surveys = blocked ? [] : await userSurveys(db, user.id, !licence ? 'none' : licence.billing === 'beta' ? 'beta' : 'paid', now);
  const used = (await usedTrials(db, user.id, device)).counted;
  return {
    licence: licence ? { until: licence.until, beta: licence.billing === 'beta' } : null,
    // Stāvoklis vārdā (S10): active, pending (gaida sākumu), paused, revoked, expired, none.
    state: licence ? 'active' : (await db.prepare(`SELECT ${STATUS('?1', now)} AS s`).bind(user.id).first()).s,
    beta: !!row?.beta,
    surveys,
    surveyBlock: surveys.some((s) => s.blocking),
    trialsLeft: blocked ? 0 : trialsLeft(row, used, await trialRules(db), now),
    trialEnds: row?.trial_ends ?? null,
    ...(await overview(db, user.id, row, used, now)),
    blocked,
    owner,
    adminUrl: owner && env.ADMIN_URL && (await separated(db)) ? env.ADMIN_URL : null,
    // Īpašniekam licences ierobežojumu nav, arī bez interneta.
    certificate: await certificate(env, user, licence || (owner ? { until: null } : null), now)
  };
}

const audit = (db, now, action, target) => db.prepare('INSERT INTO audit (at, action, target) VALUES (?1, ?2, ?3)').bind(now, action, String(target)).run();
const like = (q) => `%${String(q || '').slice(0, 100).replace(/[\\%_]/g, '\\$&')}%`;

// Termiņu vienmēr norāda nepārprotami: tukšs lauks nekad nerada beztermiņa licenci.
function terms(body, billing, now) {
  const term = body.term;
  if (term === 'activation') {
    const days = Math.round(Number(body.days));
    if (!(days >= 1 && days <= 3660)) throw fail('term');
    return { term, days, starts: null, until: null };
  }
  if (term === 'fixed') {
    const starts = Math.round(Number(body.starts)), ends = Math.round(Number(body.ends));
    if (!(starts > 0 && ends > starts && ends > now && ends < now + 3660 * DAY)) throw fail('term');
    return { term, days: Math.ceil((ends - starts) / DAY), starts, until: ends };
  }
  // Beta licence vienmēr ir ar termiņu.
  if (term === 'forever' && billing !== 'beta') return { term, days: 0, starts: null, until: null };
  throw fail('term');
}
const percent = (v) => Math.min(100, Math.max(0, Math.round(Number(v) || 0)));

async function insertLicence(db, body, now) {
  const billing = ['paid', 'free', 'discount', 'beta'].includes(body.billing) ? body.billing : 'paid';
  const t = terms(body, billing, now);
  const email = String(body.email || '').trim().toLowerCase();
  if (email && !/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/.test(email)) throw fail('email');
  const code = newCode();
  await db.prepare("INSERT INTO licences (code_hash, code_hint, role, billing, discount, days, created, note, term, starts, until, email) VALUES (?1, ?2, 'leader', ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)")
    .bind(await digest(normalCode(code)), code.slice(-4), billing, billing === 'discount' ? percent(body.discount) : 0, t.days, now, String(body.note || '').slice(0, 200), t.term, t.starts, t.until, email || null).run();
  return { code, days: t.days, email };
}

const ACTIONS = {
  async me({ env, user, body, now }) { return account(env, user, now, deviceOf(body)); },

  async trial({ env, user, body, now }) {
    const event = String(body.eventId || '');
    if (!/^[\w-]{4,64}$/.test(event)) throw fail('request');
    const db = env.DB;
    const rules = await trialRules(db);
    const row = await db.prepare('SELECT trial_limit, trial_ends, trial_extra FROM users WHERE id = ?1').bind(user.id).first();
    const device = deviceOf(body);
    const used = await usedTrials(db, user.id, device);
    const left = trialsLeft(row, used.counted, rules, now);
    if (left > 0) {
      // Vairāk par atļauto vienam kontam neraksta; tas pats notikums divreiz neskaitās.
      const done = await db.prepare('INSERT OR IGNORE INTO trials (user_id, event, at, device) SELECT ?1, ?2, ?3, ?5 WHERE (SELECT COUNT(*) FROM trials WHERE user_id = ?1) < ?4').bind(user.id, event, now, used.own + left, device).run();
      if (done.meta.changes && row.trial_limit === null) await db.prepare('UPDATE users SET trial_limit = ?2, trial_ends = ?3 WHERE id = ?1').bind(user.id, rules.limit, rules.days ? now + rules.days * DAY : null).run();
    }
    return account(env, user, now, device);
  },

  async redeem({ env, user, body, now }) {
    const db = env.DB;
    if ((await account(env, user, now, deviceOf(body))).blocked) throw fail('forbidden', 403);
    await db.prepare('DELETE FROM attempts WHERE at < ?1').bind(now - 3600e3).run();
    if ((await db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE user_id = ?1').bind(user.id).first()).n >= TRIES) throw fail('wait', 429);
    // Beta licenci aktivizē tikai pēc nosacījumu pieņemšanas: pirmajā reizē atbild ar tiem.
    const pending = await db.prepare("SELECT 1 AS x FROM licences WHERE code_hash = ?1 AND billing = 'beta' AND user_id IS NULL AND revoked = 0").bind(await digest(normalCode(body.code))).first();
    if (pending && body.accept !== true) throw fail('terms');
    await db.prepare('INSERT INTO attempts (user_id, at) VALUES (?1, ?2)').bind(user.id, now).run();
    const hash = await digest(normalCode(body.code));
    // Atkārtots pieprasījums par savu kodu (piemēram, pazudusi atbilde) neko nemaina.
    if (await db.prepare('SELECT 1 AS x FROM licences WHERE code_hash = ?1 AND user_id = ?2 AND revoked = 0').bind(hash, user.id).first()) return account(env, user, now, deviceOf(body));
    // Viena darbība: to pašu kodu divi konti vienlaikus dabūt nevar. E-pastam piesaistītu kodu dabū tikai tas.
    const done = await db.prepare('UPDATE licences SET user_id = ?1, used = ?2 WHERE code_hash = ?3 AND user_id IS NULL AND revoked = 0 AND (email IS NULL OR email = ?4)')
      .bind(user.id, now, hash, user.verified ? user.email : '').run();
    if (!done.meta.changes) throw fail('code');
    await audit(db, now, 'redeem', `${user.id}:${normalCode(body.code).slice(-4)}`);
    // Beta licences kods piešķir arī beta testētāja statusu.
    await db.prepare("UPDATE users SET beta = 1, terms = ?3 WHERE id = ?1 AND EXISTS (SELECT 1 FROM licences WHERE code_hash = ?2 AND billing = 'beta')").bind(user.id, hash, now).run();
    return account(env, user, now, deviceOf(body));
  },

  // Ar e-pastu: licence gaida pirmo pieslēgšanos ar šo pārbaudīto adresi, kodu nevienam nerāda.
  async create({ env, body, now }) {
    const { code, email } = await insertLicence(env.DB, body, now);
    await audit(env.DB, now, email ? 'reserve' : 'create', code.slice(-4));
    return email ? {} : { code };
  },

  // Licence konkrētam reģistrētam lietotājam: tā pati licenču tabula; kodu nevienam nerāda.
  async grant({ env, body, now }) {
    const db = env.DB, id = String(body.id);
    if (!(await db.prepare('SELECT 1 AS x FROM users WHERE id = ?1').bind(id).first())) throw fail('request');
    const { code } = await insertLicence(db, { ...body, email: '' }, now);
    await db.prepare('UPDATE licences SET user_id = ?1, used = ?2 WHERE code_hash = ?3').bind(id, now, await digest(normalCode(code))).run();
    if (body.billing === 'beta') await db.prepare('UPDATE users SET beta = 1 WHERE id = ?1').bind(id).run();
    await audit(db, now, 'grant', `${id}:${code.slice(-4)}`);
    return {};
  },

  async list({ env, body }) {
    const { results } = await env.DB.prepare(
      "SELECT * FROM (SELECT l.id, l.code_hint AS hint, l.role, l.billing, l.discount, l.days, l.created, l.used, l.until, l.paid, l.revoked, l.paused, l.note, l.term, l.starts, l.activated, l.revoke_reason AS reason, l.email AS reserved, u.email FROM licences l LEFT JOIN users u ON u.id = l.user_id WHERE ?1 = '%%' OR u.email LIKE ?1 ESCAPE '\\' OR l.email LIKE ?1 ESCAPE '\\' OR l.note LIKE ?1 ESCAPE '\\' OR l.code_hint LIKE ?1 ESCAPE '\\') WHERE ?2 = 0 OR billing = 'beta' ORDER BY id DESC LIMIT 200"
    ).bind(like(body.q), body.beta ? 1 : 0).all();
    return { licences: results };
  },

  async change({ env, body, now }) {
    const db = env.DB, id = Number(body.id);
    const row = await db.prepare('SELECT used, activated, until, days, billing, term FROM licences WHERE id = ?1').bind(id).first();
    if (!row) throw fail('request');
    const flag = { paid: 'paid', pause: 'paused' }[body.what];
    if (flag) {
      // Apturēšana termiņu nepagarina un nepārstartē.
      await db.prepare(`UPDATE licences SET ${flag} = ?1 WHERE id = ?2`).bind(body.value ? 1 : 0, id).run();
    } else if (body.what === 'revoke') {
      const reason = String(body.reason || '').trim().slice(0, 200);
      if (body.value && !reason) throw fail('reason');
      await db.prepare('UPDATE licences SET revoked = ?1, revoke_reason = ?2 WHERE id = ?3').bind(body.value ? 1 : 0, body.value ? reason : '', id).run();
    } else if (body.what === 'note') {
      await db.prepare('UPDATE licences SET note = ?1 WHERE id = ?2').bind(String(body.value || '').slice(0, 200), id).run();
    } else if (body.what === 'convert') {
      // Beta licenci pārveido par maksas, bezmaksas vai atlaides licenci: tā pati rinda un konts, jauns termiņš.
      const billing = ['paid', 'free', 'discount'].includes(body.value) ? body.value : null;
      if (!billing) throw fail('request');
      const t = terms(body, billing, now);
      await db.prepare('UPDATE licences SET billing = ?1, discount = ?2, term = ?3, days = ?4, starts = ?5, until = ?6, activated = NULL WHERE id = ?7')
        .bind(billing, billing === 'discount' ? percent(body.discount) : 0, t.term, t.days, t.starts, t.until, id).run();
    } else if (body.what === 'extend') {
      // Pieliek dienas: aktivizētai termiņa beigām (beigušos skaita no šodienas), neaktivizētai ilgumam.
      const days = Math.round(Number(body.value));
      if (!(days >= 1 && days <= 3660) || row.term === 'forever') throw fail('term');
      if (row.term === 'activation' && row.activated === null) await db.prepare('UPDATE licences SET days = days + ?1 WHERE id = ?2').bind(days, id).run();
      else await db.prepare('UPDATE licences SET until = ?1 WHERE id = ?2').bind(Math.max(now, row.until) + days * DAY, id).run();
    } else if (body.what === 'forever') {
      if (row.billing === 'beta') throw fail('term');
      await db.prepare("UPDATE licences SET term = 'forever', days = 0, starts = NULL, until = NULL WHERE id = ?1").bind(id).run();
    } else throw fail('request');
    // Žurnālā paliek arī iepriekšējais termiņš.
    await audit(db, now, body.what, body.what === 'note' ? id : `${id}:${body.value ?? ''}:${row.term}:${row.until ?? ''}`);
    return {};
  },

  // Bez vērtībām tikai nolasa. Maiņa neskar jau sāktu izmēģinājumu termiņu un nesamazina to limitu.
  async trialSettings({ env, body, now }) {
    const db = env.DB;
    if (body.limit !== undefined || body.days !== undefined) {
      const limit = Number(body.limit), days = Number(body.days);
      if (!(Number.isInteger(limit) && limit >= 0 && limit <= 1000 && Number.isInteger(days) && days >= 0 && days <= 3660)) throw fail('trialValue');
      const before = await trialRules(db);
      for (const [key, value] of [['trials', limit], ['trialDays', days]]) await db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?1, ?2)').bind(key, String(value)).run();
      await audit(db, now, 'trialSettings', `${before.limit}/${before.days} -> ${limit}/${days}`);
    }
    return trialRules(db);
  },

  // Vienam lietotājam: papildu reizes un/vai pagarinātas dienas (beigušos skaita no šodienas).
  async trialGrant({ env, body, now }) {
    const db = env.DB, id = String(body.id), uses = Number(body.uses || 0), days = Number(body.days || 0);
    if (!(Number.isInteger(uses) && uses >= 0 && uses <= 1000 && Number.isInteger(days) && days >= 0 && days <= 3660 && uses + days > 0)) throw fail('trialValue');
    const row = await db.prepare('SELECT trial_ends FROM users WHERE id = ?1').bind(id).first();
    if (!row) throw fail('request');
    await db.prepare('UPDATE users SET trial_extra = trial_extra + ?2, trial_ends = ?3 WHERE id = ?1')
      .bind(id, uses, row.trial_ends === null ? null : days ? Math.max(now, row.trial_ends) + days * DAY : row.trial_ends).run();
    await audit(db, now, 'trialGrant', `${id}:+${uses}:+${days}d`);
    return {};
  },

  // Lietotāju reģistrs ar licences stāvokli, atlikušajiem izmēģinājumiem un pirmo un pēdējo aktivitāti.
  async users({ env, body, now }) {
    const status = ['beta', 'other', 'pending', 'paused', 'expired', 'revoked', 'none'].includes(body.status) ? body.status : '';
    const { results } = await env.DB.prepare(
      `SELECT * FROM (SELECT u.id, u.email, u.created, u.seen, u.blocked, u.beta, u.trial_limit, u.trial_ends, u.trial_extra, ${STATUS('u.id', now)} AS status,
        (SELECT COUNT(*) FROM trials t WHERE t.user_id = u.id) AS trials, (SELECT COUNT(*) FROM licences l WHERE l.user_id = u.id AND l.revoked = 0) AS licences
        FROM users u WHERE u.email LIKE ?1 ESCAPE '\\' AND (?2 = 0 OR u.beta = 1)) WHERE ?3 = '' OR status = ?3 ORDER BY seen DESC LIMIT 200`
    ).bind(like(body.q), body.beta ? 1 : 0, status).all();
    const total = (await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first()).n;
    const rules = await trialRules(env.DB);
    return { users: results.map((u) => ({ ...u, trialsLeft: trialsLeft(u, u.trials, rules, now) })), total };
  },

  // Pārskats un sistēmas stāvoklis. Atbilde pati apliecina, ka datubāze atbild.
  async overview({ env, now }) {
    const db = env.DB;
    const users = await db.prepare('SELECT COUNT(*) AS total, COALESCE(SUM(seen > ?1), 0) AS week, COALESCE(SUM(seen > ?2), 0) AS month, COALESCE(SUM(beta), 0) AS beta, COALESCE(SUM(blocked), 0) AS blocked FROM users').bind(now - 7 * DAY, now - 30 * DAY).first();
    const licences = await db.prepare(`SELECT
      COALESCE(SUM(revoked = 0 AND paused = 0 AND activated IS NOT NULL AND (term = 'forever' OR until > ?1)), 0) AS active,
      COALESCE(SUM(revoked = 0 AND used IS NOT NULL AND until <= ?1), 0) AS expired,
      COALESCE(SUM(revoked = 0 AND paused = 1), 0) AS paused,
      COALESCE(SUM(revoked = 0 AND used IS NULL), 0) AS unused
      FROM licences`).bind(now).first();
    const rules = await trialRules(db);
    const { results } = await db.prepare('SELECT u.trial_limit, u.trial_ends, u.trial_extra, COUNT(*) AS n FROM trials t JOIN users u ON u.id = t.user_id GROUP BY u.id').all();
    const trials = { used: results.reduce((sum, u) => sum + u.n, 0), users: results.length, spent: results.filter((u) => !trialsLeft(u, u.n, rules, now)).length };
    return { users, licences, trials, api: API_VERSION, database: 'ok' };
  },

  async block({ env, body, now }) {
    await env.DB.prepare('UPDATE users SET blocked = ?1 WHERE id = ?2').bind(body.value ? 1 : 0, String(body.id)).run();
    await audit(env.DB, now, body.value ? 'block' : 'unblock', body.id);
    return {};
  },

  // Beta testētāja statuss atsevišķi no licences: to noņemot, licenci neatsauc.
  async beta({ env, body, now }) {
    await env.DB.prepare('UPDATE users SET beta = ?1 WHERE id = ?2').bind(body.value ? 1 : 0, String(body.id)).run();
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
// ADMIN sadaļām. Šīs darbības pieejamas tikai īpašniekam (OWNER_ONLY).
Object.assign(ACTIONS, {
  // Pārskata papildinājums: licences, kurām tuvojas beigas, stāvokļi, jauni konti un anketas.
  async dashboard({ env, now }) {
    const db = env.DB;
    const count = async (sql, ...args) => (await db.prepare(sql).bind(...args).first()).n;
    const { results: ending } = await db.prepare(`SELECT l.id, l.billing, l.until, u.email, l.email AS reserved FROM licences l LEFT JOIN users u ON u.id = l.user_id
      WHERE l.revoked = 0 AND l.paused = 0 AND l.used IS NOT NULL AND l.until > ?1 AND l.until <= ?2 ORDER BY l.until LIMIT 50`).bind(now, now + 30 * DAY).all();
    const status = await db.prepare(`SELECT
      COALESCE(SUM(revoked = 0 AND paused = 0 AND used IS NOT NULL AND (term = 'forever' OR (until > ?1 AND (term <> 'fixed' OR starts <= ?1)))), 0) AS active,
      COALESCE(SUM(revoked = 0 AND paused = 0 AND used IS NOT NULL AND ((term = 'fixed' AND starts > ?1) OR (term = 'activation' AND activated IS NULL))), 0) AS pending,
      COALESCE(SUM(revoked = 0 AND paused = 1), 0) AS paused,
      COALESCE(SUM(revoked = 0 AND paused = 0 AND used IS NOT NULL AND until <= ?1), 0) AS expired,
      COALESCE(SUM(revoked = 1), 0) AS revoked,
      COALESCE(SUM(revoked = 0 AND paused = 0 AND used IS NULL), 0) AS unused
      FROM licences`).bind(now).first();
    const { results: surveys } = await db.prepare('SELECT s.family, s.title, (SELECT COUNT(*) FROM responses r WHERE r.family = s.family) AS answers FROM surveys s WHERE s.active = 1 ORDER BY s.family').all();
    const { results: testers } = await db.prepare('SELECT id FROM users WHERE beta = 1 AND blocked = 0 LIMIT 200').all();
    const waiting = new Map();
    for (const u of testers) {
      const kind = await db.prepare(`SELECT ${STATUS('?1', now)} AS s`).bind(u.id).first();
      for (const s of await userSurveys(db, u.id, kind.s === 'beta' ? 'beta' : kind.s === 'other' ? 'paid' : 'none', now)) waiting.set(s.family, (waiting.get(s.family) || 0) + 1);
    }
    return {
      newUsers: await count('SELECT COUNT(*) AS n FROM users WHERE created > ?1', now - 7 * DAY),
      ending, status,
      surveys: surveys.map((s) => ({ title: s.title, answers: s.answers, waiting: waiting.get(s.family) || 0 }))
    };
  },

  // Administratora darbību žurnāls: jaunākie ieraksti; lietotāja numuram pievieno e-pastu, ja tāds ir.
  async auditLog({ env }) {
    const { results } = await env.DB.prepare(`SELECT a.at, a.action, a.target, u.email FROM audit a LEFT JOIN users u ON u.id = substr(a.target, 1, 34) ORDER BY a.id DESC LIMIT 200`).all();
    return { entries: results };
  },

  // Sesijas: sava atzīmēta ar current. Anulēt var jebkuru, arī savu.
  async sessions({ env, user, now }) {
    const { results } = await env.DB.prepare('SELECT id, email, created, seen, expires, revoked FROM admin_sessions WHERE expires > ?1 ORDER BY seen DESC LIMIT 50').bind(now - 30 * DAY).all();
    return { sessions: results.map(({ id, ...s }) => ({ ...s, id: id.slice(0, 16), current: id === user.session })) };
  },

  async revokeSession({ env, user, body, now }) {
    const id = body.current ? user.session : String(body.id || '');
    if (!/^[0-9a-f]{16,64}$/.test(id || '')) throw fail('request');
    const done = await env.DB.prepare('UPDATE admin_sessions SET revoked = ?2 WHERE substr(id, 1, ?3) = ?1 AND revoked IS NULL').bind(id, now, id.length).run();
    if (done.meta.changes) await audit(env.DB, now, 'revokeSession', id.slice(0, 16));
    return {};
  }
});

// Access apliecība = viena ADMIN sesija. Anulētu vai beigušos nepieņem.
async function session(db, email, id, expires, now) {
  if (!/^[0-9a-f]{64}$/.test(id) || !(expires > now)) throw fail('session', 401);
  const row = await db.prepare('SELECT revoked FROM admin_sessions WHERE id = ?1').bind(id).first();
  if (row?.revoked) throw fail('session', 401);
  if (row) await db.prepare('UPDATE admin_sessions SET seen = ?2 WHERE id = ?1').bind(id, now).run();
  else {
    await db.prepare('INSERT OR IGNORE INTO admin_sessions (id, email, created, seen, expires) VALUES (?1, ?2, ?3, ?3, ?4)').bind(id, email, now, expires).run();
    await audit(db, now, 'adminLogin', id.slice(0, 16));
  }
}

const OWNER_ONLY = new Set(['dashboard', 'auditLog', 'sessions', 'revokeSession', 'create', 'grant', 'overview', 'list', 'change', 'users', 'block', 'usage', 'beta', 'betaStats', 'trialSettings', 'trialGrant']);

// ADMIN sava adrese (standarts S06, S07). ADMIN kanālu sasniedz tikai cloudflare/admin.mjs caur servisa saiti
// (server/index.mjs), pēc tam kad tas pārbaudījis Cloudflare Access parakstu; publiskais API šo kanālu neieslēdz.
// Šeit atsevišķi pārbauda produkta administratora tiesības: Access identitātei jābūt īpašniekam.
const ownerAction = (name) => OWNER_ONLY.has(name) || Object.hasOwn(SURVEY_OWNER_ACTIONS, name);
const separated = async (db) => (await db.prepare("SELECT value FROM settings WHERE key = 'adminSeparate'").first())?.value === '1';
// Pirmā sekmīgā ieeja jaunajā adresē apliecina, ka īpašnieks tiek klāt; tad vecais ceļš caur publisko API aizveras.
async function separate(db, now) {
  const done = await db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('adminSeparate', '1')").run();
  if (done.meta.changes) await audit(db, now, 'adminSeparated', '');
}

// Publiski izmēģinājumu noteikumi, ko rāda pirms pieteikšanās.
const offer = async (env) => trialRules(env.DB);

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
  const admin = env.ADMIN_CHANNEL === true;
  // Svešas lapas pieprasījumu neizpilda.
  if (origin && !allowed) return reply({ ok: false, error: 'forbidden' }, 403);
  try {
    const text = await request.text();
    let body;
    try { body = text.length <= BODY_MAX ? JSON.parse(text) : null; } catch (_) { body = null; }
    if (!body || typeof body !== 'object') throw fail('request');
    const all = { ...ACTIONS, ...SURVEY_ACTIONS, ...SURVEY_OWNER_ACTIONS };
    const action = Object.hasOwn(all, body.a) ? all[body.a] : null;
    const run = async (user) => {
      const result = await action({ env, user, body, now });
      // Īpašnieka anketu darbības žurnālā (bez atbilžu satura).
      if (['saveSurvey', 'exempt', 'removeResponses', 'retention'].includes(body.a)) await audit(env.DB, now, body.a, result.id ?? body.id ?? body.user ?? body.days ?? '');
      return reply({ ok: true, ...result });
    };
    if (admin) {
      const email = String(request.headers.get('x-access-email') || '').toLowerCase();
      if (!email || !env.OWNER_EMAIL || email !== env.OWNER_EMAIL.trim().toLowerCase()) throw fail('forbidden', 403);
      if (body.a !== 'whoami' && !(action && ownerAction(body.a))) throw fail('request');
      const id = String(request.headers.get('x-access-session') || '');
      await session(env.DB, email, id, Number(request.headers.get('x-access-expires')), now);
      await separate(env.DB, now);
      return body.a === 'whoami' ? reply({ ok: true, email }) : await run({ id: 'owner', email, session: id });
    }
    if (body.a === 'offer') return reply({ ok: true, ...(await offer(env)) });
    if (body.a === 'stat') return reply({ ok: true, ...(await stat(env, body, now)) });
    if (!action) throw fail('request');
    const who = await identity(body.token, env, fetcher, now);
    if (ownerAction(body.a)) {
      if (!isOwner(who, env)) throw fail('forbidden', 403);
      if (await separated(env.DB)) throw fail('adminMoved', 403);
    }
    return await run({ ...who, id: await userId(env.DB, who, now) });
  } catch (error) {
    if (!error.status) console.error(error);
    return reply({ ok: false, error: error.status ? error.code : 'server' }, error.status || 500);
  }
}

