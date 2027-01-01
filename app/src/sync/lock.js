// Vadītāja dalībnieku dati (grupas, dalībnieki, nodarbību rezultāti ar vārdiem) Drive glabājas šifrēti ar atsevišķu
// paroli (AES-256-GCM, atslēga no paroles ar PBKDF2), kā RouteMaster. Paroli neglabā un atjaunot to nevar.
export const PASSWORD_MIN = 12;
const ITERATIONS = 600000;
const bytes = (s) => new TextEncoder().encode(s);
const encode = (b) => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); };
const decode = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const params = (iv, owner) => ({ name: 'AES-GCM', iv, additionalData: bytes(`dryray-leader-v1:${owner}`) });
const aes = (key) => crypto.subtle.importKey('raw', decode(key), 'AES-GCM', false, ['encrypt', 'decrypt']);

export const newSalt = () => encode(crypto.getRandomValues(new Uint8Array(16)));
export async function derive(password, salt) {
  const material = await crypto.subtle.importKey('raw', bytes(password.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return encode(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: decode(salt), iterations: ITERATIONS, hash: 'SHA-256' }, material, 256));
}

// Šifrētais bloks faila laukā `leader`.
export const isBlock = (b) => !!b && b.v === 1 && [b.salt, b.iv, b.data].every((x) => typeof x === 'string' && x);
export async function seal(part, salt, key, owner) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return { v: 1, salt, iv: encode(iv), data: encode(await crypto.subtle.encrypt(params(iv, owner), await aes(key), bytes(JSON.stringify(part)))) };
}
// null: nav atslēgas, cita parole vai bojāts.
export async function open(block, keys, owner) {
  if (!keys[block.salt]) return null;
  try {
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(params(decode(block.iv), owner), await aes(keys[block.salt]), decode(block.data))));
  } catch (_) { return null; }
}

// Dokumenta dalīšana: kas paliek lasāms un kas iet šifrētajā blokā.
export function split(doc) {
  const secret = { groups: doc.groups, people: doc.people, results: doc.results.filter((r) => r.group) };
  return { plain: { ...doc, groups: [], people: [], results: doc.results.filter((r) => !r.group) }, secret };
}
export const hasSecret = (doc) => doc.groups.length + doc.people.length + doc.results.filter((r) => r.group).length > 0;
