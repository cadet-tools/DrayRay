// Īsais nodarbības kods (ja telefona kamera nevar noskenēt QR). Vadītāja dators klausās starpnieka istabā, kas
// izrēķināta no koda; telefons tajā atstāj pieprasījumu un saņem to pašu, kas ir QR kodā. Starpnieka kods nav jāmaina.
// Aizsardzība pret minēšanu: 31^6 (ap 887 miljoniem) kodu, kods der apmēram 10 minūtes, atslēgu rēķina lēni (PBKDF2),
// un ar kodu var tikai pieteikties: dalībnieku joprojām pieņem vadītājs.
import { keys, newSecret, PairingError } from './pairing.js';

const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // bez 0/O un 1/I/L
export const CODE_LENGTH = 6;
export const CODE_TTL_MS = 9 * 60 * 1000; // starpnieks istabu tur 10 minūtes
const ROUNDS = 200000;
const POLL_MS = 2000;
const WAIT_MS = 20000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function newCode() {
  const out = [];
  const limit = 256 - (256 % ABC.length); // vienāda iespēja katrai zīmei
  while (out.length < CODE_LENGTH) {
    for (const b of crypto.getRandomValues(new Uint8Array(12))) if (b < limit && out.length < CODE_LENGTH) out.push(ABC[b % ABC.length]);
  }
  return out.join('');
}

// Ierakstītais teksts → kods vai ''. Atstarpes, svītras un mazie burti netraucē.
export function cleanCode(text) {
  const code = String(text || '').toUpperCase().replace(/[\s-]/g, '');
  return code.length === CODE_LENGTH && [...code].every((c) => ABC.includes(c)) ? code : '';
}
export const showCode = (code) => `${code.slice(0, 3)} ${code.slice(3)}`;

export async function codeSecret(code) {
  const utf8 = (s) => new TextEncoder().encode(s);
  const key = await crypto.subtle.importKey('raw', utf8(code), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: utf8('dryray-code'), iterations: ROUNDS }, key, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export async function openCodeRoom({ relay, code }) {
  const k = await keys(await codeSecret(code));
  try { await relay.create(k.room); } catch (e) { if (e.code !== 'used') throw e; }
  return {
    code,
    async take() {
      const found = [];
      for (const text of await relay.take(k.room, 'host')) {
        const data = await k.open('host', text);
        if (data?.kind === 'code' && /^[A-Za-z0-9_-]{43}$/.test(data.reply)) found.push(data);
      }
      return found;
    },
    async answer(replySecret, lesson) {
      const r = await keys(replySecret);
      await relay.put(r.room, 'guest', await r.seal('guest', { kind: 'lesson', ...lesson }));
    }
  };
}

// Telefons: iedod kodu, saņem { secret, form }. Nepareizu vai novecojušu kodu starpnieks neatrod ('gone').
export async function askByCode({ relay, code, waitMs = WAIT_MS, pollMs = POLL_MS, signal }) {
  const k = await keys(await codeSecret(code));
  const reply = newSecret();
  const r = await keys(reply);
  await relay.create(r.room);
  await relay.put(k.room, 'host', await k.seal('host', { kind: 'code', reply }));
  const until = Date.now() + waitMs;
  while (Date.now() < until) {
    if (signal?.aborted) throw new PairingError('aborted');
    let messages = [];
    try { messages = await relay.take(r.room, 'guest'); } catch (e) { if (e.code !== 'network') throw e; }
    for (const text of messages) {
      const data = await r.open('guest', text);
      if (data?.kind === 'lesson' && typeof data.secret === 'string' && typeof data.form === 'string') { relay.close(r.room).catch(() => {}); return { secret: data.secret, form: data.form }; }
    }
    await sleep(pollMs);
  }
  throw new PairingError('timeout');
}
