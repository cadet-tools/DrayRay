// DRYRAY ADMIN savā adresē (standarts S06, S07). Katru pieprasījumu, arī lapas failus, dod tikai pēc Cloudflare Access
// paraksta pārbaudes; API izsaukumus nodod serverim caur servisa saiti, un tas pats pārbauda administratora tiesības.
// Bez ACCESS_AUD viss ir slēgts.
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const json = (s) => JSON.parse(new TextDecoder().decode(b64(s)));
let certs = null;

async function accessKey(team, kid, fetcher, now) {
  if (!certs || certs.team !== team || now - certs.at > 3600e3 || !certs.keys.some((k) => k.kid === kid)) {
    const response = await fetcher(`https://${team}/cdn-cgi/access/certs`);
    if (!response.ok) return null;
    certs = { team, at: now, keys: (await response.json()).keys || [] };
  }
  return certs.keys.find((k) => k.kid === kid) || null;
}

// Atgriež Access apstiprināto identitāti { email, session, expires } vai null. Pārbauda parakstu, izdevēju, lietotni (AUD) un termiņu.
export async function accessIdentity(token, env, fetcher, now) {
  try {
    const [head, body, signature] = String(token || '').split('.');
    const { alg, kid } = json(head), claims = json(body);
    if (alg !== 'RS256' || claims.iss !== `https://${env.ACCESS_TEAM}` || ![].concat(claims.aud).includes(env.ACCESS_AUD)
      || !(claims.exp * 1000 > now) || (claims.nbf && claims.nbf * 1000 > now + 60e3)) return null;
    const jwk = await accessKey(env.ACCESS_TEAM, kid, fetcher, now);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const good = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64(signature), new TextEncoder().encode(`${head}.${body}`));
    if (!good || !claims.email) return null;
    // Sesijas atslēga ir apliecības jaucējvērtība; pati apliecība serverim netiek nodota.
    const session = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))), (b) => b.toString(16).padStart(2, '0')).join('');
    return { email: String(claims.email).toLowerCase(), session, expires: claims.exp * 1000 };
  } catch (_) { return null; }
}

const HEADERS = {
  'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer',
  'x-robots-tag': 'noindex', 'content-security-policy': "frame-ancestors 'none'"
};
const closed = (status, lv, en) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>DRYRAY ADMIN</title><p lang="lv">${lv}</p><p lang="en">${en}</p>`, { status, headers: { ...HEADERS, 'content-type': 'text/html; charset=utf-8' } });

export async function serve(request, env, { fetcher = (...a) => fetch(...a), now = Date.now() } = {}) {
  if (!env.ACCESS_AUD || !env.ACCESS_TEAM) return closed(503, 'DRYRAY ADMIN vēl nav pieslēgts Cloudflare Access.', 'DRYRAY ADMIN is not connected to Cloudflare Access yet.');
  const who = await accessIdentity(request.headers.get('cf-access-jwt-assertion'), env, fetcher, now);
  if (!who) return closed(403, 'Pieeja tikai caur Cloudflare Access.', 'Access only through Cloudflare Access.');
  const url = new URL(request.url);
  if (url.pathname === '/api') {
    const origin = request.headers.get('origin');
    if (request.method !== 'POST' || (origin && origin !== url.origin)) return Response.json({ ok: false, error: 'forbidden' }, { status: 403, headers: HEADERS });
    // Pārsūta tikai saturu un pārbaudīto identitāti; pārlūka galvenes tālāk neiet.
    const response = await env.API.fetch(new Request('https://api.internal/api', { method: 'POST', headers: { 'x-access-email': who.email, 'x-access-session': who.session, 'x-access-expires': String(who.expires) }, body: await request.text() }));
    return new Response(response.body, { status: response.status, headers: { ...HEADERS, 'content-type': 'application/json' } });
  }
  const response = await env.ASSETS.fetch(request);
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(HEADERS)) headers.set(k, v);
  return new Response(response.body, { status: response.status, headers });
}

export default { fetch: (request, env) => serve(request, env) };
