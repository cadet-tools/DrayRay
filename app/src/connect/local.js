// Savienošana Wi-Fi tīklā bez interneta (03.f): bez starpnieka. Dators rāda QR ar piedāvājumu,
// telefons rāda QR ar atbildi, un datora kamera to nolasa. Nolasīšana ir arī apstiprinājums.
// Caur QR iet tikai datu kanāls (īss kods); video pēc tam vienojas pa pašu kanālu.
import { isId } from './message.js';
import { PairingError } from './pairing.js';
import { createPeer, preferSharp } from './transports/webrtc.js';

const b64 = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const unb64 = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export const ANSWER = 'DR1.';
const pack = async (deviceId, sdp) => b64(await through(new TextEncoder().encode(JSON.stringify([deviceId, sdp])), new CompressionStream('deflate-raw')));
async function unpack(text) {
  try {
    if (text.length > 4000) throw new Error('long');
    const [deviceId, sdp] = JSON.parse(new TextDecoder().decode(await through(unb64(text), new DecompressionStream('deflate-raw'))));
    if (isId(deviceId) && typeof sdp === 'string' && sdp.startsWith('v=0')) return { deviceId, sdp };
  } catch (_) { /* bojāts vai svešs kods */ }
  throw new PairingError('bad-code');
}

const session = (peer, id) => ({ transport: peer.transport, pc: peer.pc, videoTrack: peer.videoTrack, onClose: peer.onClose, sessionId: 'local', peer: id });
const local = async (pc, description) => { await pc.setLocalDescription(description); return pc.localDescription.sdp; };
// Viena ziņa no otras puses video vienošanās laikā.
const next = (peer) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new PairingError('direct-failed')), 15000);
  peer.transport.onMessage((text) => { clearTimeout(timer); resolve(text); });
});

// Dators. offer: teksts QR kodam; accept(atbilde no telefona QR) → sesija ar telefona video.
export async function hostLocal({ deviceId }) {
  const peer = createPeer({});
  const offer = await pack(deviceId, await peer.offer());
  return {
    offer,
    close: () => peer.transport.close(),
    async accept(text) {
      const answer = await unpack(text.slice(ANSWER.length));
      await peer.accept(answer.sdp);
      const reply = next(peer);
      reply.catch(() => {});
      if (!(await peer.opened())) throw new PairingError('direct-failed');
      const line = peer.pc.addTransceiver('video', { direction: 'recvonly' });
      peer.transport.send(await local(peer.pc, await peer.pc.createOffer()));
      await peer.pc.setRemoteDescription({ type: 'answer', sdp: await reply });
      return { ...session(peer, answer.deviceId), videoTrack: line.receiver.track };
    }
  };
}

// Telefons. answer: teksts atbildes QR kodam; connected() gaida, līdz dators to nolasa.
export async function guestLocal({ offer, deviceId, track, waitMs = 5 * 60 * 1000 }) {
  const host = await unpack(offer);
  const peer = createPeer({});
  const video = next0(peer, waitMs);
  const answer = ANSWER + await pack(deviceId, await peer.answer(host.sdp));
  return {
    answer,
    close: () => peer.transport.close(),
    async connected() {
      const sdp = await video;
      await peer.pc.setRemoteDescription({ type: 'offer', sdp });
      const line = peer.pc.getTransceivers().find((x) => x.receiver.track.kind === 'video');
      await line.sender.replaceTrack(track);
      line.direction = 'sendonly';
      peer.transport.send(await local(peer.pc, await peer.pc.createAnswer()));
      await preferSharp(line.sender);
      return session(peer, host.deviceId);
    }
  };
}
const next0 = (peer, ms) => {
  const p = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new PairingError('timeout')), ms);
    peer.transport.onMessage((text) => { clearTimeout(timer); resolve(text); });
  });
  p.catch(() => {});
  return p;
};
