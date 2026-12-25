// Dalībnieka pieteikšanās (posms 03.e). Viens QR kods visai grupai: katrs telefons atstāj šifrētu anketu
// starpniekā, vadītāja dators to paņem un apstiprina. Tiešais savienojums (WebRTC) nav vajadzīgs.
// Starpnieks redz tikai šifrētu tekstu un tur to līdz paņemšanai (ne ilgāk par QR koda 10 minūtēm).
import { keys, newSecret, PairingError } from './pairing.js';

const POLL_MS = 2000;
const WAIT_MS = 30000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Vadītāja dators: istaba vienam QR kodam. take() atdod anketas, answer() apstiprina saņemšanu.
export async function openRegistration({ relay, secret }) {
  const k = await keys(secret);
  await relay.create(k.room);
  return {
    async take() {
      const found = [];
      for (const text of await relay.take(k.room, 'host')) {
        const data = await k.open('host', text);
        if (data?.kind === 'register') found.push(data);
      }
      return found;
    },
    async answer(replySecret) {
      const r = await keys(replySecret);
      await relay.put(r.room, 'guest', await r.seal('guest', { kind: 'saved' }));
    }
  };
}

// Telefons: nosūta anketu un gaida, līdz vadītāja dators to saglabā.
export async function sendRegistration({ relay, secret, entry, waitMs = WAIT_MS, pollMs = POLL_MS, signal }) {
  const k = await keys(secret);
  const reply = newSecret();
  const r = await keys(reply);
  await relay.create(r.room);
  await relay.put(k.room, 'host', await k.seal('host', { kind: 'register', reply, entry }));
  const until = Date.now() + waitMs;
  while (Date.now() < until) {
    if (signal?.aborted) throw new PairingError('aborted');
    let messages = [];
    try { messages = await relay.take(r.room, 'guest'); } catch (e) { if (e.code !== 'network') throw e; }
    for (const text of messages) {
      if ((await r.open('guest', text))?.kind === 'saved') { relay.close(r.room).catch(() => {}); return; }
    }
    await sleep(pollMs);
  }
  throw new PairingError('timeout');
}
