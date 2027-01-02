// Saruna ar DRYRAY API (server/worker.mjs) un apliecība darbam bez interneta (posms 10). Tiesības nosaka serveris;
// pārlūkā glabāto apliecību pārbauda ar parakstu, lai to nevar pierakstīt ar roku.
import { authProvider, currentUser } from '../account/auth.js';
import { LICENCE_PUBLIC_KEY, LICENCE_URL } from './config.js';
import { remember } from './survey.js';
import { FREE_TRIALS, ENFORCE, access } from './entitlements.js';

const KEY = 'dryray_licence_v1';
let url = LICENCE_URL, publicKey = LICENCE_PUBLIC_KEY;
let known = null; // pēdējā servera atbilde šim kontam

// Pārbaudēm ar imitētu serveri.
export function configureLicence(next, key) { url = next; publicKey = key; known = null; }
export const licenceReady = () => !!url;

export async function call(action, extra = {}) {
  const token = authProvider()?.idToken?.();
  if (!token) throw Object.assign(new Error('licence: signIn'), { code: 'signIn' });
  let reply;
  try {
    // text/plain: bez CORS priekšpieprasījuma.
    const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ a: action, token, ...extra }) });
    reply = await response.json();
  } catch (_) {
    throw Object.assign(new Error('licence: network'), { code: 'offline' });
  }
  if (!reply.ok) throw Object.assign(new Error(`licence: ${reply.error}`), { code: reply.error });
  return reply;
}

const bytes = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export async function readCertificate(certificate, now = Date.now()) {
  try {
    const key = await crypto.subtle.importKey('spki', bytes(publicKey), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const data = new TextEncoder().encode(certificate.payload);
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(certificate.signature), data)) return null;
    const claims = JSON.parse(certificate.payload);
    return claims.until > now ? claims : null;
  } catch (_) { return null; }
}

const stored = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { return null; }
};

// Saņem stāvokli no servera un atjauno apliecību. Atsauktas licences apliecību izmet.
export async function refresh(action = 'me', extra = {}) {
  const reply = await call(action, extra);
  known = { sub: currentUser()?.sub, ...reply };
  if (known.sub) remember(known.sub, reply.surveys);
  try {
    if (reply.certificate) localStorage.setItem(KEY, JSON.stringify(reply.certificate));
    else localStorage.removeItem(KEY);
  } catch (_) { /* krātuve pilna: bez apliecības bez interneta */ }
  return known;
}

// Vai drīkst sākt treniņu vai nodarbību. Bez interneta pietiek ar derīgu apliecību.
export async function mayStart({ enforce = ENFORCE } = {}) {
  if (!enforce) return access({}, { enforce });
  const user = currentUser();
  let server = null;
  if (user) { try { server = await refresh(); } catch (_) { server = known?.sub === user.sub ? known : null; } }
  if (server) {
    const trials = Array.from({ length: Math.max(0, FREE_TRIALS - server.trialsLeft) }, (_, i) => i);
    return access({ user, license: server.licence, trials }, { enforce });
  }
  const certificate = await readCertificate(stored());
  if (certificate && (!user || user.sub === certificate.sub)) return access({ user: { sub: certificate.sub }, license: { until: certificate.until } }, { enforce });
  return access({ user: null }, { enforce });
}
