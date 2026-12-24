// Tiešs savienojums starp divām ierīcēm (WebRTC datu kanāls, šifrēts). Metodes kā pārējiem transportiem.
// Savienošanas datus apmaina pairing.js; visas adreses ir vienā ziņā, tāpēc starpnieku nenoslogo.
const GATHER_MS = 4000;
const OPEN_MS = 20000;

export function createPeer({ iceServers = [] } = {}) {
  const pc = new RTCPeerConnection({ iceServers });
  // Abas puses izveido to pašu kanālu pēc numura.
  const channel = pc.createDataChannel('dryray', { negotiated: true, id: 0 });
  let receive = () => {}, onOpen = () => {};
  channel.onmessage = (e) => { if (typeof e.data === 'string') receive(e.data); };
  channel.onopen = () => onOpen();

  const gathered = () => new Promise((resolve) => {
    if (pc.iceGatheringState === 'complete') { resolve(); return; }
    const timer = setTimeout(resolve, GATHER_MS); // ja STUN neatbild, lieto jau atrastās adreses
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(timer); resolve(); } });
  });
  const local = async (description) => { await pc.setLocalDescription(description); await gathered(); return pc.localDescription.sdp; };

  return {
    pc,
    offer: async () => local(await pc.createOffer()),
    async answer(sdp) { await pc.setRemoteDescription({ type: 'offer', sdp }); return local(await pc.createAnswer()); },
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
      close: () => { channel.close(); pc.close(); }
    }
  };
}
