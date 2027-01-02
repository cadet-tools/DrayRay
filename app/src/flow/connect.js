// „Savienot ar datoru” (posms 03.c): dators rāda QR kodu, telefons to noskenē un sūta savu kameras attēlu.
// Datoram var pievienot vairākus telefonus, katru ar savu nosaukumu.
// Savienojums saglabājas, pārejot uz citām lapām. Video neieraksta. Trāpījumus no telefona vēl neskaita.
import { h } from '../shell/dom.js';
import { put, putAttr, t } from '../i18n.js';
import { PHONE_CAMERA, namePhoneCamera, setPhoneCamera, setPhoneFps } from '../camera.js';
import { FPS_LOW, fpsMeter } from '../connect/fps.js';
import { ICE_SERVERS, RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { guestPair, hostPair, newSecret } from '../connect/pairing.js';
import { createLink } from '../connect/link.js';
import { button, deviceId, fullscreenButton, qr, status, text, summary } from './connectUi.js';
import { boardView, hasBoard, onBoardChange, takeBoardCode } from './boards.js';
import { scannerButton } from './scanner.js';
import { hasParticipant, leaveCodeScreens, onParticipantChange, participantView, takeRegisterCode } from './participant.js';

const CODE = /^#\/savienot\/([A-Za-z0-9_-]{43})$/;
const ERRORS = { gone: 'conn.errCode', used: 'conn.errCode', 'bad-code': 'conn.errCode', timeout: 'conn.errTimeout', rejected: 'conn.errRejected', 'direct-failed': 'conn.errDirect', camera: 'conn.errCamera' };

let code = null; // noskenētais noslēpums; no adreses to uzreiz izņem
let step = 'idle', error = '', url = '', approve = null;
let link = null, stream = null, lock = null, abort = null, run = 0;
let facing = 'environment', cameraCount = 1, flipping = false, peerConnection = null;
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
let main = () => {};
const watchers = new Set(); // atvērti logi, kas rāda to pašu savienojumu
const changed = () => { main(); watchers.forEach((fn) => fn()); };
export const onConnectChange = (fn) => { main = fn; onBoardChange(fn); onParticipantChange(fn); };
let phoneChanged = () => {};
export const onPhoneCamera = (fn) => { phoneChanged = fn; };

// Datorā: savienotie telefoni. id ir kameras ierīces id („phone”, „phone-2”…).
const phones = new Map(); // id → { id, peer, number, model, name, link, video }
const NAMES_KEY = 'dryray_phones_v1';
const savedNames = () => { try { return JSON.parse(localStorage.getItem(NAMES_KEY) || '{}'); } catch (_) { return {}; } };
const labelOf = (p) => p.name || `${p.model || t('conn.cameraName')} ${p.number}`;
function rename(p, name) {
  p.name = name.trim().slice(0, 30);
  const names = savedNames();
  if (p.name) names[p.peer] = p.name; else delete names[p.peer];
  try { localStorage.setItem(NAMES_KEY, JSON.stringify(Object.fromEntries(Object.entries(names).slice(-30)))); } catch (_) { /* krātuve pilna */ }
  namePhoneCamera(p.id, labelOf(p));
  phoneChanged(p.id, null, labelOf(p));
  changed();
}
function removePhone(p, problem) {
  if (phones.get(p.id) !== p) return;
  phones.delete(p.id);
  clearInterval(p.fpsTimer);
  p.link.close();
  p.video.srcObject = null;
  setPhoneCamera(p.id, null);
  phoneChanged(p.id, false);
  if (step === 'idle' || step === 'lost') set(problem);
  else changed();
}
// Reizi sekundē nolasa, cik kadru atnācis. pc.getStats strādā arī tad, ja attēls nekur nav redzams.
function watchFps(p, pc) {
  const meter = fpsMeter();
  p.fpsTimer = setInterval(async () => {
    let frames = null;
    try { (await pc.getStats()).forEach((r) => { if (r.type === 'inbound-rtp' && r.kind === 'video') frames = r.framesDecoded || 0; }); }
    catch (_) { return; /* savienojums tiek aizvērts */ }
    if (frames === null || phones.get(p.id) !== p) return;
    const fps = meter(frames, performance.now());
    setPhoneFps(p.id, fps);
    showFps(p, fps);
  }, 1000);
}
function showFps(p, fps) {
  const low = fps !== null && fps < FPS_LOW;
  p.fps.classList.toggle('hidden', fps === null);
  p.fps.classList.toggle('low', low);
  if (fps !== null) put(p.fps.firstElementChild, low ? 'conn.fpsLow' : 'conn.fps', { n: fps });
  p.fps.lastElementChild.classList.toggle('hidden', !low);
}

function addPhone(session, id) {
  let number = 1;
  while (phones.has(number === 1 ? PHONE_CAMERA : `${PHONE_CAMERA}-${number}`)) number += 1;
  const p = { id: number === 1 ? PHONE_CAMERA : `${PHONE_CAMERA}-${number}`, peer: session.peer, number, model: '', name: savedNames()[session.peer] || '' };
  p.video = h('video', { class: 'conn-video', autoplay: true, playsinline: true, muted: true });
  p.video.muted = true;
  p.video.srcObject = new MediaStream([session.videoTrack]);
  p.fps = h('p', { class: 'conn-fps hidden', role: 'status' }, h('span'), text('conn.fpsHint', 'small', { class: 'hidden' }));
  p.link = createLink({ sessionId: session.sessionId, deviceId: id, peer: session.peer, transport: session.transport,
    onMessage: (msg) => {
      if (msg.type === 'status' && msg.state === 'stopped') removePhone(p, p.leaving ? 'idle' : 'lost');
      if (msg.type === 'hello' && msg.model !== p.model) {
        p.model = msg.model;
        namePhoneCamera(p.id, labelOf(p));
        phoneChanged(p.id, null, labelOf(p));
        changed();
      }
    } });
  session.onClose(() => removePhone(p, p.leaving ? 'idle' : 'lost'));
  phones.set(p.id, p);
  setPhoneCamera(p.id, session.videoTrack, labelOf(p));
  watchFps(p, session.pc);
  set('idle');
  phoneChanged(p.id, true, labelOf(p));
}

// Telefona modelis noklusējuma nosaukumam; iPhone precīzu modeli pārlūkam neatklāj.
async function modelName() {
  try {
    const found = await navigator.userAgentData?.getHighEntropyValues(['model']);
    if (found?.model) return found.model.slice(0, 40);
  } catch (_) { /* pārlūks neatklāj */ }
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua)) return 'iPad';
  const model = ua.match(/Android [^;)]+; ([^;)]+)/)?.[1];
  return model && model !== 'K' ? model.replace(/ Build.*/, '').slice(0, 40) : /Android/.test(ua) ? 'Android' : '';
}

const video = h('video', { class: 'conn-video', autoplay: true, playsinline: true, muted: true });
video.muted = true;

const isGuest = () => !!code || document.documentElement.classList.contains('phone');
// Kāds šo lapu atvēra ar nodarbības, tāfeles vai kameras kodu: tā ir pieejama arī bez konta.
export const invited = () => code !== null || step !== 'idle' || hasParticipant() || hasBoard();
const set = (next, problem = '') => { step = next; error = problem; changed(); };

export function takeCode() {
  // Dalībnieka tāfeles QR: kamera šai lapā tad nav vajadzīga.
  if (takeRegisterCode()) { release(); code = null; step = 'idle'; return; }
  if (takeBoardCode()) { leaveCodeScreens(); release(); code = null; step = 'idle'; return; }
  const m = location.hash.match(CODE);
  if (!m) return;
  history.replaceState(history.state, '', '#/savienot');
  leaveCodeScreens();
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
  lock?.release().catch(() => {}); lock = null;
  video.srcObject = null;
  url = '';
}

function stop(next = 'idle', problem = '') {
  release();
  set(next, problem);
}

function connected(session, id, mine) {
  peerConnection = session.pc || null;
  link = createLink({ sessionId: session.sessionId, deviceId: id, peer: session.peer, transport: session.transport,
    onMessage: (msg) => { if (mine === run && msg.type === 'status' && msg.state === 'stopped') stop('lost'); } });
  session.onClose(() => { if (mine === run) stop(leaving ? 'idle' : 'lost'); });
  set('connected');
  modelName().then((model) => { if (mine === run) link?.send('hello', { targetId: 'm1', model }); });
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
    abort = null; url = '';
    addPhone(session, id);
  } catch (e) {
    if (mine === run) stop('error', e.code);
  }
}

// Telefona kamera: aizmugurējā vai priekšējā (ko telefons pats piedāvā). Veida izvēles telefonam nav.
const openCamera = () => navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } } });

async function flip(pc) {
  const sender = pc.getSenders().find((x) => x.track?.kind === 'video');
  if (!sender || flipping) return;
  flipping = true;
  const mine = run;
  // iPhone otru kameru atver tikai pēc pirmās aizvēršanas.
  stream?.getTracks().forEach((t) => t.stop());
  facing = facing === 'user' ? 'environment' : 'user';
  let camera = await openCamera().catch(() => null);
  if (!camera) { facing = facing === 'user' ? 'environment' : 'user'; camera = await openCamera().catch(() => null); }
  flipping = false;
  if (mine !== run) { camera?.getTracks().forEach((t) => t.stop()); return; }
  if (!camera) { stop('error', 'camera'); return; }
  stream = camera;
  const [track] = camera.getVideoTracks();
  track.contentHint = 'detail';
  await sender.replaceTrack(track);
  video.srcObject = camera;
  set(step);
}

async function join() {
  const secret = code;
  release();
  const mine = run;
  set('connecting');
  // Android to atļauj; iPhone pārlūkā paliek adreses josla.
  document.documentElement.requestFullscreen?.().catch(() => {});
  try {
    let camera;
    try { camera = await openCamera(); }
    catch (_) { throw Object.assign(new Error('camera'), { code: 'camera' }); }
    if (mine !== run) { camera.getTracks().forEach((t) => t.stop()); return; }
    stream = camera;
    cameraCount = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput').length;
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
  return h('div', { class: 'conn-full' }, video, fullscreenButton(),
    live ? status('conn.live', 'ok') : status(step === 'waitApprove' ? 'conn.waitApprove' : 'conn.connecting'),
    h('div', { class: 'conn-actions' },
      live ? button('conn.save', () => setDim(true)) : null,
      live && peerConnection && cameraCount > 1 ? button(facing === 'user' ? 'conn.camBack' : 'conn.camFront', () => flip(peerConnection)) : null,
      live ? button('conn.stop', disconnect, 'danger') : button('common.cancel', () => stop())));
}

export function connectView() {
  if (hasParticipant()) return participantView();
  if (hasBoard()) return boardView();
  const guest = isGuest();
  const shown = !guest && phones.size && ['idle', 'lost'].includes(step) ? 'connected' : step;
  const box = (...nodes) => [h('div', { class: 'conn', 'data-step': shown, 'data-side': guest ? 'phone' : 'pc' }, ...nodes.filter(Boolean))];
  if (!RELAY_URL) return box(text('conn.off', 'p', { class: 'note' }));
  const failed = step === 'error' ? status(ERRORS[error] || 'conn.errNetwork', 'bad') : step === 'lost' ? status('conn.lost', 'bad') : null;

  if (guest) {
    if (['connecting', 'waitApprove', 'connected'].includes(step)) return box(phoneStage());
    return box(failed, code ? button('conn.join', join, 'go') : text(failed ? 'conn.restoreHow' : 'conn.howPhone'), code ? null : scannerButton(failed ? 'conn.restore' : 'me.scanQr'), text('conn.privacy', 'small'));
  }
  return box(...computerNodes(failed, true));
}

// Datora puse: savienotie telefoni ar nosaukumiem un jauna pievienošana.
function computerNodes(failed, page) {
  if (step === 'preparing') return [status('conn.preparing'), button('common.cancel', () => stop())];
  if (step === 'waiting') {
    return [status('conn.scan'), qr(url),
      h('details', {}, summary('conn.address'), h('code', { class: 'conn-url' }, url)), button('common.cancel', () => stop())];
  }
  if (step === 'ask') return [status('conn.ask'), h('div', { class: 'conn-actions' }, button('conn.approve', () => approve?.(true), 'go'), button('conn.reject', () => approve?.(false)))];
  if (step === 'connecting') return [status('conn.connecting'), button('common.cancel', () => stop())];
  if (!phones.size) return [failed, button(failed ? 'conn.again' : 'conn.start', start, 'go'), text('conn.privacy', 'small')];
  const list = [...phones.values()].map((p) => {
    p.video.play().catch(() => {});
    const input = h('input', { type: 'text', maxlength: 30, class: 'conn-name', autocomplete: 'off' });
    input.value = p.name;
    input.placeholder = labelOf({ ...p, name: '' });
    putAttr(input, 'aria-label', 'conn.nameLabel');
    input.addEventListener('change', () => rename(p, input.value));
    return h('li', {}, p.video, p.fps, h('label', { class: 'field' }, text('conn.nameLabel', 'span'), input),
      button('conn.stop', () => {
        p.leaving = true; // otras puses aizvēršana pēc tam nav pārtrūkums
        p.link.send('status', { targetId: 'm1', state: 'stopped' });
        // Ziņai jāpaspēj aiziet, pirms kanālu aizver.
        setTimeout(() => removePhone(p, 'idle'), 150);
      }, 'danger'));
  });
  const add = button('conn.more', start);
  add.classList.add('conn-more');
  return [failed, status('conn.connected', 'ok'), h('ul', { class: 'conn-phones' }, ...list),
    h('div', { class: 'conn-actions' }, page ? toStart() : null, add), text('conn.note', 'small')].filter(Boolean);
}

// Treniņa ekrānā: tas pats logā, neizejot no mērķiem.
export function openPhoneDialog() {
  if (!RELAY_URL || document.querySelector('dialog.phone-dlg')) return;
  const body = h('div', { class: 'conn', 'data-side': 'pc' });
  const draw = () => {
    body.dataset.step = step === 'idle' && phones.size ? 'connected' : step;
    body.replaceChildren(...computerNodes(step === 'error' ? status(ERRORS[error] || 'conn.errNetwork', 'bad') : step === 'lost' ? status('conn.lost', 'bad') : null, false).filter(Boolean));
  };
  const close = () => {
    watchers.delete(draw);
    // Nepabeigtu savienošanu atceļ; savienotie telefoni paliek.
    if (['preparing', 'waiting', 'ask', 'connecting'].includes(step)) stop();
    dlg.close(); dlg.remove();
  };
  const dlg = h('dialog', { class: 'dialog phone-dlg' }, text('conn.addCamera', 'h2'), body, h('div', { class: 'dialog-actions' }, button('common.close', close)));
  dlg.addEventListener('cancel', close);
  (document.fullscreenElement || document.body).append(dlg);
  watchers.add(draw);
  dlg.showModal();
  if (!phones.size && ['idle', 'lost', 'error'].includes(step)) start(); else draw();
}
