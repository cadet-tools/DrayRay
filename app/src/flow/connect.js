// „Savienot ar datoru” (posms 03.c): dators rāda QR kodu, telefons to noskenē un sūta savu kameras attēlu.
// Savienojums saglabājas, pārejot uz citām lapām. Video neieraksta. Trāpījumus no telefona vēl neskaita.
import { h } from '../shell/dom.js';
import { put } from '../i18n.js';
import { setPhoneCamera } from '../camera.js';
import { ICE_SERVERS, RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { guestPair, hostPair, newSecret } from '../connect/pairing.js';
import { ANSWER, guestLocal, hostLocal } from '../connect/local.js';
import { createLink } from '../connect/link.js';
import { button, deviceId, fullscreenButton, qr, status, text } from './connectUi.js';
import { boardView, hasBoard, onBoardChange, takeBoardCode } from './boards.js';
import { hasParticipant, onParticipantChange, participantView, takeRegisterCode } from './participant.js';

// Bez interneta: datora QR nes piedāvājumu, telefona QR atbildi.
const LOCAL = /^#\/savienot\/w\/([A-Za-z0-9_-]{100,4000})$/;
const CODE = /^#\/savienot\/([A-Za-z0-9_-]{43})$/;
const ERRORS = { gone: 'conn.errCode', used: 'conn.errCode', 'bad-code': 'conn.errCode', timeout: 'conn.errTimeout', rejected: 'conn.errRejected', 'direct-failed': 'conn.errDirect', camera: 'conn.errCamera' };

let code = null; // noskenētais noslēpums; no adreses to uzreiz izņem
let step = 'idle', error = '', url = '', approve = null;
let link = null, stream = null, lock = null, abort = null, run = 0;
let offer = null, answer = '', pending = null, scanner = null; // savienošana bez interneta
// Telefonā: melns ekrāns taupa bateriju (OLED). Kamera un savienojums turpina strādāt.
const DIM_MS = 60000;
let dim = false, dimTimer = null;
function setDim(on) {
  clearTimeout(dimTimer);
  dim = on;
  if (!on) dimTimer = setTimeout(() => { if (step === 'connected' && isGuest()) setDim(true); }, DIM_MS);
  changed();
}
// Ekrāns nedrīkst pats nobloķēties: tad pārlūks kameru aptur. Pēc atgriešanās lapā slēdzene jāņem no jauna.
function keepOn() {
  const mine = run;
  navigator.wakeLock?.request('screen').then((l) => { if (mine === run) lock = l; else l.release(); }).catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && stream) keepOn(); });
let leaving = false; // pats nospieda „Atvienot”: otras puses aizvēršana nav pārtrūkums
let changed = () => {};
export const onConnectChange = (fn) => { changed = fn; onBoardChange(fn); onParticipantChange(fn); };
let phoneChanged = () => {};
export const onPhoneCamera = (fn) => { phoneChanged = fn; };
let phoneOn = false;
function usePhone(track) {
  if (!track && !phoneOn) return;
  phoneOn = !!track;
  setPhoneCamera(track);
  phoneChanged(phoneOn);
}

const video = h('video', { class: 'conn-video', autoplay: true, playsinline: true, muted: true });
video.muted = true;

const isGuest = () => !!code || document.documentElement.classList.contains('phone');
const set = (next, problem = '') => { step = next; error = problem; changed(); };

export function takeCode() {
  // Dalībnieka tāfeles QR: kamera šai lapā tad nav vajadzīga.
  if (takeRegisterCode() || takeBoardCode()) { release(); code = null; step = 'idle'; return; }
  const w = location.hash.match(LOCAL);
  if (w) {
    history.replaceState(history.state, '', '#/savienot');
    release();
    [, offer] = w;
    code = null; step = 'idle'; error = '';
    return;
  }
  const m = location.hash.match(CODE);
  if (!m) return;
  history.replaceState(history.state, '', '#/savienot');
  release();
  [, code] = m;
  step = 'idle'; error = '';
}

function release() {
  run += 1;
  leaving = false;
  clearTimeout(dimTimer); dim = false;
  abort?.abort(); abort = null;
  approve?.(false); approve = null;
  link?.close(); link = null;
  stream?.getTracks().forEach((t) => t.stop()); stream = null;
  pending?.close(); pending = null;
  scanner?.stop(); scanner = null;
  answer = '';
  lock?.release().catch(() => {}); lock = null;
  video.srcObject = null;
  usePhone(null);
  url = '';
}

function stop(next = 'idle', problem = '') {
  release();
  set(next, problem);
}

function connected(session, id, mine) {
  link = createLink({ sessionId: session.sessionId, deviceId: id, peer: session.peer, transport: session.transport,
    onMessage: (msg) => { if (mine === run && msg.type === 'status' && msg.state === 'stopped') stop('lost'); } });
  session.onClose(() => { if (mine === run) stop(leaving ? 'idle' : 'lost'); });
  set('connected');
}

async function start() {
  release();
  const mine = run;
  set('preparing');
  try {
    const secret = newSecret();
    const id = deviceId('dators');
    abort = new AbortController();
    url = `${location.origin}${location.pathname}#/savienot/${secret}`;
    const relay = createRelay(RELAY_URL);
    const pairing = hostPair({
      relay: { ...relay, put: async (...a) => { await relay.put(...a); if (mine === run && step === 'preparing') set('waiting'); } },
      secret, deviceId: id, iceServers: ICE_SERVERS, video: true, signal: abort.signal,
      approve: () => new Promise((resolve) => { approve = (yes) => { approve = null; if (yes) set('connecting'); resolve(yes); }; set('ask'); })
    });
    const session = await pairing;
    if (mine !== run) { session.transport.close(); return; }
    video.srcObject = new MediaStream([session.videoTrack]);
    connected(session, id, mine);
    usePhone(session.videoTrack);
  } catch (e) {
    if (mine === run) stop('error', e.code);
  }
}

// Datora kamera meklē telefona QR kodu. Atgriež apturēšanas funkciju un priekšskatījumu.
async function createScanner(onText) {
  const media = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 1280 }, height: { ideal: 720 } } });
  await import('../connect/vendor/jsqr.js');
  const view = h('video', { class: 'conn-video conn-mirror', autoplay: true, playsinline: true });
  view.muted = true;
  view.srcObject = media;
  view.play().catch(() => {});
  const canvas = h('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
  const timer = setInterval(() => {
    if (!view.videoWidth) return;
    if (view.paused) view.play().catch(() => {});
    canvas.width = view.videoWidth; canvas.height = view.videoHeight;
    ctx.drawImage(view, 0, 0);
    const found = self.jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: 'dontInvert' });
    if (found?.data.startsWith(ANSWER)) { stop2(); onText(found.data); }
  }, 250);
  const stop2 = () => { clearInterval(timer); media.getTracks().forEach((t) => t.stop()); };
  return { view, stop: stop2 };
}

async function startLocal() {
  release();
  const mine = run;
  set('preparing');
  try {
    const id = deviceId('dators');
    // Kameru prasa pirms koda: tad pārlūks kodā ieraksta īstās tīkla adreses.
    let found = () => {};
    const camera = await createScanner((text) => found(text)).catch(() => { throw Object.assign(new Error('camera'), { code: 'camera' }); });
    if (mine !== run) { camera.stop(); return; }
    scanner = camera;
    const host = await hostLocal({ deviceId: id });
    if (mine !== run) { host.close(); return; }
    pending = host;
    url = `${location.origin}${location.pathname}#/savienot/w/${host.offer}`;
    found = async (text) => {
      set('connecting');
      try {
        const session = await host.accept(text);
        if (mine !== run) { session.transport.close(); return; }
        pending = null;
        video.srcObject = new MediaStream([session.videoTrack]);
        connected(session, id, mine);
        usePhone(session.videoTrack);
      } catch (e) {
        if (mine === run) stop('error', e.code);
      }
    };
    set('local');
  } catch (e) {
    if (mine === run) stop('error', e.code);
  }
}

async function phoneCamera() {
  let camera;
  try { camera = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } } }); }
  catch (_) { throw Object.assign(new Error('camera'), { code: 'camera' }); }
  return camera;
}

async function joinLocal() {
  const data = offer;
  release();
  const mine = run;
  set('connecting');
  document.documentElement.requestFullscreen?.().catch(() => {});
  try {
    const camera = await phoneCamera();
    if (mine !== run) { camera.getTracks().forEach((t) => t.stop()); return; }
    stream = camera;
    camera.getVideoTracks()[0].contentHint = 'detail';
    video.srcObject = camera;
    keepOn();
    const id = deviceId('tel');
    const guest = await guestLocal({ offer: data, deviceId: id, track: camera.getVideoTracks()[0] });
    if (mine !== run) { guest.close(); return; }
    offer = null;
    pending = guest;
    answer = guest.answer;
    set('showAnswer');
    const session = await guest.connected();
    if (mine !== run) { session.transport.close(); return; }
    pending = null; answer = '';
    connected(session, id, mine);
    setDim(false);
  } catch (e) {
    if (mine !== run) return;
    if (e.code === 'camera') offer = data;
    stop('error', e.code);
  }
}

async function join() {
  const secret = code;
  release();
  const mine = run;
  set('connecting');
  // Android to atļauj; iPhone pārlūkā paliek adreses josla.
  document.documentElement.requestFullscreen?.().catch(() => {});
  try {
    const camera = await phoneCamera();
    if (mine !== run) { camera.getTracks().forEach((t) => t.stop()); return; }
    stream = camera;
    camera.getVideoTracks()[0].contentHint = 'detail'; // mazs punkts ir svarīgāks par plūstošu kustību
    video.srcObject = camera;
    keepOn();
    const id = deviceId('tel');
    abort = new AbortController();
    const relay = createRelay(RELAY_URL);
    code = null; // kods der vienu reizi
    const session = await guestPair({
      relay: { ...relay, put: async (...a) => { await relay.put(...a); if (mine === run) set('waitApprove'); } },
      secret, deviceId: id, iceServers: ICE_SERVERS, track: camera.getVideoTracks()[0], signal: abort.signal
    });
    if (mine !== run) { session.transport.close(); return; }
    connected(session, id, mine);
    setDim(false);
  } catch (e) {
    if (mine !== run) return;
    if (e.code === 'camera') code = secret; // kods vēl nav izmantots
    stop('error', e.code);
  }
}

function disconnect() {
  leaving = true;
  link?.send('status', { targetId: 'm1', state: 'stopped' });
  // Ziņai jāpaspēj aiziet, pirms kanālu aizver.
  const closing = run;
  setTimeout(() => { if (closing === run) stop(); }, 150);
}

// Tas pats ceļš kā „Uz sākumu”, lai nav otra veida pogas.
const toStart = () => button('conn.train', () => document.getElementById('backHome').click(), 'go conn-train');

// Telefons kā kamera: attēls pa visu ekrānu, maz teksta.
function phoneStage() {
  if (step === 'connected' && dim) {
    const black = h('button', { type: 'button', class: 'conn-dim' }, status('conn.live', 'ok'), text('conn.wake', 'small'));
    black.addEventListener('click', () => setDim(false));
    return black;
  }
  video.play().catch(() => {});
  const live = step === 'connected';
  if (step === 'showAnswer') {
    return h('div', { class: 'conn-full conn-answer' }, text('conn.showAnswer', 'p'), qr(answer), button('common.cancel', () => stop()));
  }
  return h('div', { class: 'conn-full' }, video, fullscreenButton(),
    live ? status('conn.live', 'ok') : status(step === 'waitApprove' ? 'conn.waitApprove' : 'conn.connecting'),
    h('div', { class: 'conn-actions' },
      live ? button('conn.save', () => setDim(true)) : null,
      live ? button('conn.stop', disconnect, 'danger') : button('common.cancel', () => stop())));
}

export function connectView() {
  if (hasParticipant()) return participantView();
  if (hasBoard()) return boardView();
  const guest = isGuest();
  const box = (...nodes) => [h('div', { class: 'conn', 'data-step': step, 'data-side': guest ? 'phone' : 'pc' }, ...nodes.filter(Boolean))];
  if (!RELAY_URL) return box(text('conn.off', 'p', { class: 'note' }));
  const failed = step === 'error' ? status(ERRORS[error] || 'conn.errNetwork', 'bad') : step === 'lost' ? status('conn.lost', 'bad') : null;

  if (guest) {
    if (['connecting', 'waitApprove', 'showAnswer', 'connected'].includes(step)) return box(phoneStage());
    if (offer) return box(failed, button('conn.join', joinLocal, 'go'), text('conn.privacy', 'small'));
    return box(failed, code ? button('conn.join', join, 'go') : text('conn.howPhone'), text('conn.privacy', 'small'));
  }
  if (step === 'preparing') return box(status('conn.preparing'), button('common.cancel', () => stop()));
  if (step === 'waiting') {
    return box(status('conn.scan'), qr(url),
      h('details', {}, text('conn.address', 'summary'), h('code', { class: 'conn-url' }, url)), button('common.cancel', () => stop()));
  }
  if (step === 'local') {
    scanner.view.play().catch(() => {});
    return box(status('conn.scanLocal'), h('div', { class: 'conn-pair' }, qr(url), scanner.view), text('conn.localHow', 'p', { class: 'note' }),
      h('details', {}, text('conn.address', 'summary'), h('code', { class: 'conn-url' }, url)), button('common.cancel', () => stop()));
  }
  if (step === 'ask') return box(status('conn.ask'), h('div', { class: 'conn-actions' }, button('conn.approve', () => approve?.(true), 'go'), button('conn.reject', () => approve?.(false))));
  if (step === 'connecting') return box(status('conn.connecting'), button('common.cancel', () => stop()));
  if (step === 'connected') {
    video.play().catch(() => {});
    return box(status('conn.connected', 'ok'), video,
      h('div', { class: 'conn-actions' }, toStart(), button('conn.stop', disconnect, 'danger')), text('conn.note', 'small'));
  }
  return box(failed, button(failed ? 'conn.again' : 'conn.start', start, 'go'), button('conn.local', startLocal), text('conn.privacy', 'small'));
}
