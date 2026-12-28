// Savienošana ar vienreizēju kodu. „host” rāda QR (dators), „guest” to noskenē (telefons).
// QR kodā ir nejaušs noslēpums. No tā iegūst istabas numuru (to redz starpnieks) un atslēgu (to starpnieks neredz).
import { isId } from './message.js';
import { createPeer } from './transports/webrtc.js';

const POLL_MS = 1500;
const WAIT_MS = 5 * 60 * 1000;

export class PairingError extends Error {
  constructor(code) { super(`pairing: ${code}`); this.code = code; } // timeout | rejected | bad-code | direct-failed | aborted
}

const b64 = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const unb64 = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const utf8 = (s) => new TextEncoder().encode(s);

export const newSecret = () => b64(crypto.getRandomValues(new Uint8Array(32)));

export async function keys(secret) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(secret)) throw new PairingError('bad-code');
  const raw = unb64(secret);
  const digest = async (label) => new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array([...utf8(label), ...raw])));
  const room = Array.from((await digest('dryray-room')).slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
  const key = await crypto.subtle.importKey('raw', await digest('dryray-key'), 'AES-GCM', false, ['encrypt', 'decrypt']);
  // Saņēmēja vārds ir daļa no paraksta: savu ziņu nevar atsūtīt atpakaļ kā otras puses.
  return {
    room,
    async seal(to, data) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const body = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: utf8(to) }, key, utf8(JSON.stringify(data)));
      return b64(new Uint8Array([...iv, ...new Uint8Array(body)]));
    },
    async open(to, text) {
      try {
        const bytes = unb64(text);
        const body = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12), additionalData: utf8(to) }, key, bytes.slice(12));
        return JSON.parse(new TextDecoder().decode(body));
      } catch (_) { return null; } // svešs vai bojāts: neņem vērā
    }
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Aptaujā starpnieku tikai savienošanas laikā; īslaicīgu tīkla kļūdu pārcieš.
async function wait(relay, k, me, kinds, { waitMs, pollMs, signal }) {
  const until = Date.now() + waitMs;
  while (Date.now() < until) {
    if (signal?.aborted) throw new PairingError('aborted');
    let messages = [];
    try { messages = await relay.take(k.room, me); } catch (e) { if (e.code !== 'network') throw e; }
    for (const text of messages) {
      const data = await k.open(me, text);
      if (data && kinds.includes(data.kind) && isId(data.deviceId)) return data;
    }
    await sleep(pollMs);
  }
  throw new PairingError('timeout');
}

const done = (peer, k, deviceId) => ({ transport: peer.transport, pc: peer.pc, videoTrack: peer.videoTrack, onClose: peer.onClose, sessionId: k.room, peer: deviceId });

// approve(deviceId): vadītājs apstiprina ierīci, pirms to pievieno.
export async function hostPair({ relay, secret, deviceId, approve = () => true, iceServers, waitMs = WAIT_MS, pollMs = POLL_MS, openMs, signal, video = false }) {
  const k = await keys(secret);
  const peer = createPeer({ iceServers, video });
  try {
    await relay.create(k.room);
    await relay.put(k.room, 'guest', await k.seal('guest', { kind: 'offer', deviceId, sdp: await peer.offer() }));
    const answer = await wait(relay, k, 'host', ['answer'], { waitMs, pollMs, signal });
    if (!(await approve(answer.deviceId))) {
      await relay.put(k.room, 'guest', await k.seal('guest', { kind: 'reject', deviceId }));
      throw new PairingError('rejected');
    }
    await peer.accept(answer.sdp);
    await relay.put(k.room, 'guest', await k.seal('guest', { kind: 'accept', deviceId }));
    if (!(await peer.opened(openMs))) throw new PairingError('direct-failed');
    return done(peer, k, answer.deviceId);
  } catch (e) {
    peer.transport.close();
    // Noraidījuma ziņa telefonam vēl jāizņem, tāpēc tad istabu neaizver; tā noveco pati.
    if (!['used', 'rejected'].includes(e.code)) relay.close(k.room).catch(() => {});
    throw e;
  }
}

export async function guestPair({ relay, secret, deviceId, iceServers, waitMs = WAIT_MS, pollMs = POLL_MS, openMs, signal, track = null }) {
  const k = await keys(secret);
  await relay.join(k.room); // izmantotu vai novecojušu kodu noraida starpnieks
  const peer = createPeer({ iceServers });
  try {
    const offer = await wait(relay, k, 'guest', ['offer'], { waitMs, pollMs, signal });
    await relay.put(k.room, 'host', await k.seal('host', { kind: 'answer', deviceId, sdp: await peer.answer(offer.sdp, track) }));
    const verdict = await wait(relay, k, 'guest', ['accept', 'reject'], { waitMs, pollMs, signal });
    if (verdict.kind === 'reject') throw new PairingError('rejected');
    if (!(await peer.opened(openMs))) throw new PairingError('direct-failed');
    return done(peer, k, offer.deviceId);
  } catch (e) {
    peer.transport.close();
    throw e;
  }
}
