// Tiešs savienojums starp divām ierīcēm (WebRTC datu kanāls, šifrēts). Metodes kā pārējiem transportiem.
// Savienošanas datus apmaina pairing.js; visas adreses ir vienā ziņā, tāpēc starpnieku nenoslogo.
const GATHER_MS = 4000;
const OPEN_MS = 20000;

// video: šī puse (dators) gaida otras puses kameras attēlu.
// Lāzera punkts ir sīks: saglabā izšķirtspēju un atļauj lielāku datu plūsmu (vietējā tīklā tā pietiek).
export async function preferSharp(sender) {
  try {
    const p = sender.getParameters();
    p.degradationPreference = 'maintain-resolution';
    if (p.encodings?.[0]) p.encodings[0].maxBitrate = 8_000_000;
    await sender.setParameters(p);
  } catch (_) { /* pārlūks neļauj: paliek noklusējums */ }
}

export function createPeer({ iceServers = [], video = false } = {}) {
  const pc = new RTCPeerConnection({ iceServers });
  // Abas puses izveido to pašu kanālu pēc numura.
  const channel = pc.createDataChannel('dryray', { negotiated: true, id: 0 });
  const videoTrack = video ? pc.addTransceiver('video', { direction: 'recvonly' }).receiver.track : null;
  let receive = () => {}, onOpen = () => {}, onClose = () => {}, over = false;
  const lost = () => { if (!over) { over = true; onClose(); } };
  channel.onmessage = (e) => { if (typeof e.data === 'string') receive(e.data); };
  channel.onopen = () => onOpen();
  channel.onclose = lost;
  // „disconnected” mēdz atjaunoties pats, tāpēc par pazudušu uzskata tikai „failed” un „closed”.
  pc.addEventListener('connectionstatechange', () => { if (['failed', 'closed'].includes(pc.connectionState)) lost(); });

  const gathered = () => new Promise((resolve) => {
    if (pc.iceGatheringState === 'complete') { resolve(); return; }
    const timer = setTimeout(resolve, GATHER_MS); // ja STUN neatbild, lieto jau atrastās adreses
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(timer); resolve(); } });
  });
  const local = async (description) => { await pc.setLocalDescription(description); await gathered(); return pc.localDescription.sdp; };

  return {
    pc,
    videoTrack,
    onClose: (fn) => { onClose = fn; },
    offer: async () => local(await pc.createOffer()),
    // track: kameras attēls, ko sūtīt, ja otra puse to gaida.
    async answer(sdp, track) {
      await pc.setRemoteDescription({ type: 'offer', sdp });
      const line = track && pc.getTransceivers().find((x) => x.receiver.track.kind === 'video');
      if (line) { await line.sender.replaceTrack(track); line.direction = 'sendonly'; }
      const sdpText = await local(await pc.createAnswer());
      if (line) await preferSharp(line.sender);
      return sdpText;
    },
    accept: (sdp) => pc.setRemoteDescription({ type: 'answer', sdp }),
    opened: (ms = OPEN_MS) => new Promise((resolve) => {
      if (channel.readyState === 'open') { resolve(true); return; }
      const timer = setTimeout(() => resolve(false), ms);
      channel.addEventListener('open', () => { clearTimeout(timer); resolve(true); }, { once: true });
    }),
    transport: {
      send: (text) => channel.send(text), // ja kanāls nav atvērts, met kļūdu; ziņa paliek rindā
      onMessage: (fn) => { receive = fn; },
      onOpen: (fn) => { onOpen = fn; },
      close: () => { over = true; channel.close(); pc.close(); }
    }
  };
}
