// Dalībnieka telefons (posms 03.d): vadītāja dators katra dalībnieka logā rāda savu QR kodu, un telefons redz tikai
// šī dalībnieka mērķi un trāpījumus. Dati iet tieši starp ierīcēm; kameru šeit nevajag.
import { h } from '../shell/dom.js';
import { el } from '../dom.js';
import { num, put, putRaw } from '../i18n.js';
import { TARGET_CONFIG } from '../config.js';
import { ICE_SERVERS, RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { guestPair, hostPair, newSecret } from '../connect/pairing.js';
import { createLink } from '../connect/link.js';
import { BOARD_MAX } from '../connect/message.js';
import { targetSvg } from './targetSvg.js';
import { button, deviceId, qr, status, text } from './connectUi.js';

const CODE = /^#\/savienot\/d\/([A-Za-z0-9_-]{43})$/;
const ERRORS = { gone: 'conn.errCode', used: 'conn.errCode', 'bad-code': 'conn.errCode', timeout: 'conn.errTimeout', rejected: 'conn.errRejected', 'direct-failed': 'conn.errDirect' };
const TARGET = 'm1';
const STATE_TEXT = { ready: 'conn.st.ready', running: 'conn.st.running', paused: 'conn.st.paused', stopped: 'conn.st.stopped' };
// Pirmās sekundes sūta atkārtoti: telefons var vēl nebūt gatavs saņemt.
const REPEAT_MS = 1000, REPEAT_FOR_MS = 5000;
// Ziņai jāpaspēj aiziet, pirms kanālu aizver.
const FLUSH_MS = 150;

// ---------- Vadītāja dators ----------
const hosts = new Map(); // dalībnieka logs → savienojums
let shown = null;        // dalībnieks, kura dialogs atvērts
let session = () => null, scored = () => true;

const nameOf = (shooter) => shooter.root.querySelector('.name').textContent;
const stateOf = (s) => (s.isLive ? 'running' : s.isPaused ? 'paused' : s.state === 'done' ? 'stopped' : 'ready');
const round = (v, k) => Math.round(v * k) / k;

// Vienīgais, ko telefons saņem: šī viena dalībnieka dati.
function boardOf(shooter) {
  return {
    targetId: TARGET,
    state: stateOf(shooter),
    n: shooter.index,
    name: (shooter.name || '').slice(0, 60),
    scored: !!scored(),
    count: shooter.shots.length,
    total: shooter.shots.reduce((sum, x) => sum + x.score, 0),
    shots: shooter.shots.slice(-BOARD_MAX).map((x) => [round(x.u, 1000), round(x.v, 1000), x.score, round(x.time || 0, 100)])
  };
}

function drop(shooter, tell = true) {
  const c = hosts.get(shooter);
  if (!c) return;
  hosts.delete(shooter);
  c.abort.abort();
  c.approve?.(false);
  if (c.link) {
    if (tell) c.link.send('status', { targetId: TARGET, state: 'stopped' });
    setTimeout(() => c.link.close(), FLUSH_MS);
  }
  shooter.root.querySelector('.phone-link').classList.remove('on');
  if (shown === shooter) renderDialog();
}

function renderDialog() {
  const dlg = el('boardDlg');
  if (!dlg.open || !shown) return;
  const c = hosts.get(shown);
  putRaw(el('boardName'), nameOf(shown));
  const step = c?.step || 'idle';
  const body = [];
  if (step === 'preparing') body.push(status('conn.preparing'));
  else if (step === 'waiting') body.push(status('conn.boardScan'), qr(c.url), h('details', {}, text('conn.address', 'summary'), h('code', { class: 'conn-url' }, c.url)));
  else if (step === 'ask') body.push(status('conn.boardAsk'), h('div', { class: 'conn-actions' }, button('conn.approve', () => c.approve?.(true), 'go'), button('conn.reject', () => c.approve?.(false))));
  else if (step === 'connecting') body.push(status('conn.connecting'));
  else if (step === 'connected') body.push(status('conn.connected', 'ok'), text('conn.boardOk'), button('conn.stop', () => drop(shown), 'danger'));
  else {
    const failed = step === 'error' ? ERRORS[c.error] || 'conn.errNetwork' : step === 'lost' ? 'conn.lost' : null;
    const shooter = shown;
    body.push(failed ? status(failed, 'bad') : text('conn.off'), RELAY_URL ? button('conn.again', () => pair(shooter), 'go') : null);
  }
  el('boardBody').dataset.step = step;
  el('boardBody').replaceChildren(...body.filter(Boolean));
}

async function pair(shooter) {
  drop(shooter);
  if (!RELAY_URL) { renderDialog(); return; }
  const c = { step: 'preparing', abort: new AbortController(), approve: null, link: null, url: '', error: '' };
  hosts.set(shooter, c);
  const mine = () => hosts.get(shooter) === c;
  const set = (step, error = '') => { if (!mine()) return; c.step = step; c.error = error; if (shown === shooter) renderDialog(); };
  set('preparing');
  try {
    const secret = newSecret();
    const id = deviceId('dators');
    c.url = `${location.origin}${location.pathname}#/savienot/d/${secret}`;
    const relay = createRelay(RELAY_URL);
    const found = await hostPair({
      relay: { ...relay, put: async (...a) => { await relay.put(...a); if (c.step === 'preparing') set('waiting'); } },
      secret, deviceId: id, iceServers: ICE_SERVERS, signal: c.abort.signal,
      approve: () => new Promise((resolve) => { c.approve = (yes) => { c.approve = null; if (yes) set('connecting'); resolve(yes); }; set('ask'); })
    });
    if (!mine()) { found.transport.close(); return; }
    c.link = createLink({ sessionId: found.sessionId, deviceId: id, peer: found.peer, transport: found.transport,
      onMessage: (msg) => { if (mine() && msg.type === 'status' && msg.state === 'stopped') lost(); } });
    const lost = () => { if (!mine() || !c.link) return; c.link.close(); c.link = null; shooter.root.querySelector('.phone-link').classList.remove('on'); set('lost'); };
    found.onClose(lost);
    c.since = performance.now(); c.sent = ''; c.sentAt = 0;
    shooter.root.querySelector('.phone-link').classList.add('on');
    set('connected');
  } catch (e) {
    set('error', e.code);
  }
}

export function watchBoards({ getSession, isScored }) {
  session = getSession;
  scored = isScored;
  const dlg = el('boardDlg');
  el('shooterGrid').addEventListener('click', (e) => {
    const root = e.target.closest('.phone-link')?.closest('.shooter');
    const shooter = root && session()?.shooters.find((s) => s.root === root);
    if (!shooter) return;
    shown = shooter;
    dlg.showModal();
    const c = hosts.get(shooter);
    if (c && c.step !== 'error' && c.step !== 'lost') renderDialog(); else pair(shooter);
  });
  el('boardClose').addEventListener('click', () => dlg.close());
  // Aizverot dialogu pirms savienojuma, kodu atceļ; savienots telefons paliek.
  dlg.addEventListener('close', () => {
    if (shown && hosts.get(shown)?.step !== 'connected') drop(shown, false);
    shown = null;
  });
  const loop = () => {
    requestAnimationFrame(loop);
    if (!hosts.size && !shown) return;
    const current = session();
    const alive = (s) => !!current && current.shooters.includes(s);
    if (shown && !alive(shown)) dlg.close();
    for (const [shooter, c] of hosts) {
      if (!alive(shooter)) { drop(shooter); continue; }
      if (c.step !== 'connected') continue;
      const board = boardOf(shooter);
      const next = JSON.stringify(board);
      const now = performance.now();
      if (next === c.sent && !(now - c.since < REPEAT_FOR_MS && now - c.sentAt >= REPEAT_MS)) continue;
      c.sent = next;
      c.sentAt = now;
      c.link.send('board', board);
    }
  };
  requestAnimationFrame(loop);
}

// ---------- Dalībnieka telefons ----------
let code = null, step = 'idle', error = '', board = null;
let link = null, abort = null, lock = null, run = 0;
let leaving = false; // pats nospieda „Atvienot”: otras puses aizvēršana nav pārtrūkums
let changed = () => {};
export const onBoardChange = (fn) => { changed = fn; };
export const hasBoard = () => code !== null || step !== 'idle';

const set = (next, problem = '') => { step = next; error = problem; changed(); };

function keepOn() {
  const mine = run;
  navigator.wakeLock?.request('screen').then((l) => { if (mine === run) lock = l; else l.release(); }).catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && link) keepOn(); });

function release() {
  run += 1;
  leaving = false;
  abort?.abort(); abort = null;
  link?.close(); link = null;
  lock?.release().catch(() => {}); lock = null;
}

export function takeBoardCode() {
  const m = location.hash.match(CODE);
  if (!m) return false;
  history.replaceState(history.state, '', '#/savienot');
  release();
  [, code] = m;
  board = null; step = 'idle'; error = '';
  return true;
}

async function join() {
  const secret = code;
  release();
  const mine = run;
  set('connecting');
  try {
    const id = deviceId('tel');
    abort = new AbortController();
    const relay = createRelay(RELAY_URL);
    const found = await guestPair({
      relay: { ...relay, put: async (...a) => { await relay.put(...a); if (mine === run) set('waitApprove'); } },
      secret, deviceId: id, iceServers: ICE_SERVERS, signal: abort.signal
    });
    if (mine !== run) { found.transport.close(); return; }
    link = createLink({ sessionId: found.sessionId, deviceId: id, peer: found.peer, transport: found.transport,
      onMessage: (msg) => {
        if (mine !== run) return;
        if (msg.type === 'board') {
          // Tas pats stāvoklis atkārtoti: ekrānu nepārzīmē.
          const same = board && JSON.stringify({ ...msg, eventId: 0, t: 0 }) === JSON.stringify({ ...board, eventId: 0, t: 0 });
          board = msg;
          if (!same) changed();
        }
        if (msg.type === 'status' && msg.state === 'stopped') { release(); set('lost'); }
      } });
    found.onClose(() => { if (mine === run && !leaving) { release(); set('lost'); } });
    keepOn();
    set('connected');
  } catch (e) {
    if (mine === run) { release(); set('error', e.code); }
  }
}

function leave() {
  leaving = true;
  link?.send('status', { targetId: TARGET, state: 'stopped' });
  const closing = run;
  setTimeout(() => {
    if (closing !== run) return;
    release();
    code = null; board = null;
    set('idle');
  }, FLUSH_MS);
}

// Mērķis, punkti un pēdējie šāvieni. Pēc pārtraukuma pēdējais stāvoklis paliek redzams.
function boardScreen() {
  const nodes = [step === 'connected' ? status(board ? STATE_TEXT[board.state] || 'conn.st.ready' : 'conn.boardWait', board?.state === 'running' ? 'ok' : 'wait') : status('conn.lost', 'bad')];
  if (board) {
    const title = h('h1');
    if (board.name) putRaw(title, board.name); else put(title, 'person.n', { n: board.n });
    nodes.push(h('div', { class: 'board-head' }, title, board.scored ? h('b', {}, String(board.total)) : null));
    const shots = board.shots.map(([u, v, score, time]) => ({ u, v, score, time }));
    const svg = targetSvg(TARGET_CONFIG, '');
    svg.setShots(shots);
    const first = board.count - shots.length + 1;
    nodes.push(svg, h('ol', { class: 'board-shots' }, ...shots.map((s, i) => h('li', {}, h('small', {}, `${first + i}.`), board.scored ? h('b', {}, String(s.score)) : null, h('small', {}, `${num(s.time, 2)} s`))).reverse()));
  }
  if (step === 'lost') nodes.push(text('conn.boardHow'));
  nodes.push(step === 'connected' ? button('conn.stop', leave, 'danger') : button('common.close', () => { code = null; board = null; set('idle'); }));
  return h('div', { class: 'conn-board' }, ...nodes);
}

export function boardView() {
  const box = (...nodes) => [h('div', { class: 'conn', 'data-step': step, 'data-side': 'board' }, ...nodes.filter(Boolean))];
  if (step === 'connected' || (step === 'lost' && board)) return box(boardScreen());
  if (step === 'connecting' || step === 'waitApprove') {
    return box(status(step === 'waitApprove' ? 'conn.waitApprove' : 'conn.connecting'), button('common.cancel', () => { release(); code = null; set('idle'); }));
  }
  const failed = step === 'error' ? status(ERRORS[error] || 'conn.errNetwork', 'bad') : step === 'lost' ? status('conn.lost', 'bad') : null;
  return box(failed, failed ? text('conn.boardHow') : button('conn.boardJoin', join, 'go'), text('conn.boardPrivacy', 'small'));
}
