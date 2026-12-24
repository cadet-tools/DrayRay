// „Savienot ar datoru” (posms 03.c): dators rāda QR kodu, telefons to noskenē un sūta savu kameras attēlu.
// Savienojums saglabājas, pārejot uz citām lapām. Video neieraksta. Trāpījumus no telefona vēl neskaita.
import { h } from '../shell/dom.js';
import { put } from '../i18n.js';
import { setPhoneCamera } from '../camera.js';
import { ICE_SERVERS, RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { guestPair, hostPair, newSecret } from '../connect/pairing.js';
import { createLink } from '../connect/link.js';
import qrcode from '../connect/vendor/qrcode.js';

const CODE = /^#\/savienot\/([A-Za-z0-9_-]{43})$/;
const ERRORS = { gone: 'conn.errCode', used: 'conn.errCode', 'bad-code': 'conn.errCode', timeout: 'conn.errTimeout', rejected: 'conn.errRejected', 'direct-failed': 'conn.errDirect', camera: 'conn.errCamera' };

let code = null; // noskenētais noslēpums; no adreses to uzreiz izņem
let step = 'idle', error = '', url = '', approve = null;
let link = null, stream = null, lock = null, abort = null, run = 0;
let leaving = false; // pats nospieda „Atvienot”: otras puses aizvēršana nav pārtrūkums
let changed = () => {};
export const onConnectChange = (fn) => { changed = fn; };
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
const deviceId = (kind) => `${kind}-${newSecret().slice(0, 8)}`;

export function takeCode() {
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
  abort?.abort(); abort = null;
  approve?.(false); approve = null;
  link?.close(); link = null;
  stream?.getTracks().forEach((t) => t.stop()); stream = null;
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

async function join() {
  const secret = code;
  release();
  const mine = run;
  set('connecting');
  try {
    let camera;
    try { camera = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } } }); }
    catch (_) { throw Object.assign(new Error('camera'), { code: 'camera' }); }
    if (mine !== run) { camera.getTracks().forEach((t) => t.stop()); return; }
    stream = camera;
    camera.getVideoTracks()[0].contentHint = 'detail'; // mazs punkts ir svarīgāks par plūstošu kustību
    video.srcObject = camera;
    const id = deviceId('tel');
    abort = new AbortController();
    const relay = createRelay(RELAY_URL);
    code = null; // kods der vienu reizi
    const session = await guestPair({
      relay: { ...relay, put: async (...a) => { await relay.put(...a); if (mine === run) set('waitApprove'); } },
      secret, deviceId: id, iceServers: ICE_SERVERS, track: camera.getVideoTracks()[0], signal: abort.signal
    });
    if (mine !== run) { session.transport.close(); return; }
    // Lai ekrāns neizslēdzas, kamēr telefons ir kamera.
    navigator.wakeLock?.request('screen').then((l) => { if (mine === run) lock = l; else l.release(); }).catch(() => {});
    connected(session, id, mine);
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

function text(key, tag = 'p', attrs = {}) {
  const n = h(tag, attrs);
  put(n, key);
  return n;
}
function button(key, fn, cls = '') {
  const b = text(key, 'button', { type: 'button', class: cls });
  b.addEventListener('click', fn);
  return b;
}

function toStart() {
  const a = text('conn.train', 'a', { class: 'conn-train', href: '#/', 'data-route': '' });
  return a;
}

function qr(value) {
  const code2 = qrcode(0, 'M');
  code2.addData(value);
  code2.make();
  const n = code2.getModuleCount(), quiet = 4;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (code2.isDark(r, c)) d += `M${c + quiet} ${r + quiet}h1v1h-1z`;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${n + quiet * 2} ${n + quiet * 2}`);
  svg.setAttribute('class', 'conn-qr');
  svg.setAttribute('role', 'img');
  const title = document.createElementNS(ns, 'title');
  put(title, 'conn.qr');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', d);
  svg.append(title, path);
  return svg;
}

export function connectView() {
  const guest = isGuest();
  const box = (...nodes) => [h('div', { class: 'conn', 'data-step': step, 'data-side': guest ? 'phone' : 'pc' }, ...nodes.filter(Boolean))];
  if (!RELAY_URL) return box(text('conn.off', 'p', { class: 'note' }), text('conn.privacy'));
  const status = (key) => text(key, 'p', { class: 'conn-status', role: 'status' });
  const picture = () => { video.play().catch(() => {}); return video; };
  const cancel = () => button('common.cancel', () => stop());
  const failed = step === 'error' ? status(ERRORS[error] || 'conn.errNetwork') : step === 'lost' ? status('conn.lost') : null;

  if (guest) {
    if (step === 'connecting') return box(status('conn.connecting'), picture(), cancel());
    if (step === 'waitApprove') return box(status('conn.waitApprove'), picture(), cancel());
    if (step === 'connected') return box(status('conn.sending'), picture(), button('conn.stop', disconnect, 'danger'), text('conn.note', 'p', { class: 'note' }));
    return box(failed, code ? button('conn.join', join, 'go') : text('conn.howPhone'), text('conn.privacy'));
  }
  if (step === 'preparing') return box(status('conn.preparing'), cancel());
  if (step === 'waiting') {
    return box(status('conn.scan'), qr(url),
      h('details', {}, text('conn.address', 'summary'), h('code', { class: 'conn-url' }, url)), cancel());
  }
  if (step === 'ask') return box(status('conn.ask'), h('div', { class: 'conn-actions' }, button('conn.approve', () => approve?.(true), 'go'), button('conn.reject', () => approve?.(false))));
  if (step === 'connecting') return box(status('conn.connecting'), cancel());
  if (step === 'connected') {
    return box(status('conn.connected'), picture(),
      h('div', { class: 'conn-actions' }, toStart(), button('conn.stop', disconnect, 'danger')), text('conn.note', 'p', { class: 'note' }));
  }
  return box(failed, button(failed ? 'conn.again' : 'conn.start', start, 'go'), text('conn.note', 'p', { class: 'note' }), text('conn.privacy'));
}
