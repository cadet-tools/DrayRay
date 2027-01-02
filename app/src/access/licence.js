// Saruna ar DRYRAY API (server/worker.mjs) un apliecība darbam bez interneta (posms 10). Tiesības nosaka serveris;
// pārlūkā glabāto apliecību pārbauda ar parakstu, lai to nevar pierakstīt ar roku.
import { authProvider, currentUser } from '../account/auth.js';
import { LICENCE_PUBLIC_KEY, LICENCE_URL } from './config.js';
import { remember } from './survey.js';
import { FREE_TRIALS, ENFORCE, access } from './entitlements.js';

const KEY = 'dryray_licence_v1';
let url = LICENCE_URL, publicKey = LICENCE_PUBLIC_KEY, enforce = ENFORCE;
let known = null; // pēdējā servera atbilde šim kontam
let channel = ''; // ADMIN lapā: tās pašas adreses API; identitāti tur apliecina Cloudflare Access, ne Google marķieris
export const useAdminChannel = (next) => { channel = next; };

// Pārbaudēm ar imitētu serveri.
export function configureLicence(next, key, options = {}) { url = next; publicKey = key; known = null; enforce = options.enforce ?? enforce; changed(); }
export const enforced = () => enforce && !!url;

// Pēdējā zināmā servera atbilde pieteiktajam kontam; ekrāni to rāda bez jauna pieprasījuma.
export const licenceState = () => (known && known.sub === currentUser()?.sub ? known : null);
const listeners = new Set();
export const onLicence = (fn) => { listeners.add(fn); };
const changed = () => listeners.forEach((fn) => fn());

// Izrakstoties apliecību izmet: kopīgā datorā nākamais ar to nesāk.
export function forgetLicence() {
  known = null;
  try { localStorage.removeItem(KEY); } catch (_) { /* nav krātuves */ }
  changed();
}
export const licenceReady = () => !!url;

// Nejauša ierīces atzīme: izmēģinājumus skaita arī ierīcei. Atslēga nesākas ar „dryray”, tāpēc datu dzēšana to neaiztiek.
export function deviceId() {
  try {
    let id = localStorage.getItem('dr_device');
    if (!/^[0-9a-f]{32}$/.test(id || '')) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem('dr_device', id);
    }
    return id;
  } catch (_) { return ''; }
}

export async function call(action, extra = {}) {
  const token = channel ? undefined : authProvider()?.idToken?.();
  if (!channel && !token) throw Object.assign(new Error('licence: signIn'), { code: 'signIn' });
  let reply;
  try {
    // text/plain: bez CORS priekšpieprasījuma.
    const response = await fetch(channel || url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(channel ? { a: action, ...extra } : { a: action, token, device: deviceId(), ...extra }), signal: AbortSignal.timeout(8000) });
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

// Šajā pārlūkā derīgas apliecības saturs vai null (licencēts darbs bez pieteikšanās un bez interneta).
export const certificateClaims = () => readCertificate(stored());

// Saņem stāvokli no servera un atjauno apliecību. Atsauktas licences apliecību izmet.
export async function refresh(action = 'me', extra = {}) {
  const reply = await call(action, extra);
  known = { sub: currentUser()?.sub, ...reply };
  if (known.sub) remember(known.sub, reply.surveys);
  try {
    if (reply.certificate) localStorage.setItem(KEY, JSON.stringify(reply.certificate));
    else localStorage.removeItem(KEY);
  } catch (_) { /* krātuve pilna: bez apliecības bez interneta */ }
  changed();
  return known;
}
// Publiskie izmēģinājumu noteikumi (bez pieteikšanās); ja serveris neatbild, null.
let offered = null;
export function trialOffer() {
  if (offered?.url !== url) {
    offered = { url, reply: fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ a: 'offer' }), signal: AbortSignal.timeout(8000) })
      .then((r) => r.json()).then((r) => (r.ok ? r : null), () => null) };
  }
  return offered.reply;
}
export const useTrialOnServer = (eventId) => refresh('trial', { eventId });

// Vai drīkst sākt treniņu vai nodarbību. queued: pabeigti, bet vēl nenosūtīti izmēģinājumi.
// Bez servera licencētam pietiek ar derīgu apliecību.
export async function mayStart({ enforce: on = enforce, queued = 0 } = {}) {
  if (!on) return access({}, { enforce: on });
  const user = currentUser();
  let server = null, reached = false;
  if (user) {
    try { server = await refresh(); reached = true; } catch (_) { server = licenceState(); }
  }
  const answer = (canStart, reason, trialsLeft = 0) => ({ canStart, canViewResults: true, reason, trialsLeft });
  if (server?.owner) return answer(true, 'owner');
  if (server?.blocked) return answer(false, 'blocked');
  if (server) {
    const left = Math.max(0, server.trialsLeft - queued);
    const result = access({ user, license: server.licence, trials: Array.from({ length: Math.max(0, FREE_TRIALS - left) }, (_, i) => i) }, { enforce: on });
    if (result.canStart || reached) return result;
  }
  const certificate = await readCertificate(stored());
  if (certificate && (!user || user.sub === certificate.sub)) return access({ user: { sub: certificate.sub }, license: { until: certificate.until } }, { enforce: on });
  return user ? answer(false, 'offline') : access({ user: null }, { enforce: on });
}
