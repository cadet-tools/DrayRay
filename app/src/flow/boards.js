// Dalībnieka telefons (posms 03.d): vadītāja dators katra dalībnieka logā rāda savu QR kodu, un telefons redz tikai
// šī dalībnieka mērķi un trāpījumus. Dati iet tieši starp ierīcēm; kameru šeit nevajag.
import { aimedShots } from '../analysis/aim.js';
import { analysisButton, closeAnalysis } from '../analysis/view.js';
import { h } from '../shell/dom.js';
import { el } from '../dom.js';
import { num, put, putRaw, t } from '../i18n.js';
import { TARGET_CONFIG } from '../config.js';
import { ICE_SERVERS, RELAY_URL } from '../connect/config.js';
import { createRelay } from '../connect/relay.js';
import { guestPair, hostPair, newSecret } from '../connect/pairing.js';
import { createLink } from '../connect/link.js';
import { BOARD_MAX, TRACE_SENT } from '../connect/message.js';
import { replayPanel } from './replay.js';
import { targetSvg } from './targetSvg.js';
import { drill as drillById } from '../drills/catalog.js';
import { sheetById } from '../targets/catalog.js';
import { zoneMax } from '../targets/zoneHit.js';
import { hasTargets, targetTable } from './targetSplit.js';
import { scannerButton } from './scanner.js';
import { button, deviceId, fullscreenButton, participantShell, qr, status, text, summary } from './connectUi.js';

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

// Laiks kopš starta; pauzē tas stāv.
const elapsedOf = (s) => {
  if (!s.isLive && !s.isPaused) return 0;
  const now = s.isPaused && s._pausedAt ? s._pausedAt : performance.now();
  return Math.max(0, round((now - (s._liveStartTime || now)) / 1000, 10));
};
// Kustības līniju retina, lai ziņa paliek maza; pēdējo punktu patur.
const thin = (trace = []) => {
  const step = Math.max(1, Math.ceil(trace.length / TRACE_SENT));
  const kept = trace.filter((_, i) => i % step === 0).slice(0, TRACE_SENT);
  if (trace.length && kept.length) kept[kept.length - 1] = trace[trace.length - 1];
  return kept.map((p) => [round(p.u, 1000), round(p.v, 1000), round(Math.min(60, Math.max(0, p.t || 0)), 100)]);
};

// Augstākie punkti par šāvienu: zonu lapai pēc tās zonām.
const sheetOfEx = (ex) => { const id = drillById(ex)?.sheet; return id ? sheetById(id) : null; };
const perShot = (ex) => { const sheet = sheetOfEx(ex); return sheet ? zoneMax(sheet) : TARGET_CONFIG.rings; };

// Vienīgais, ko telefons saņem: šī viena dalībnieka dati.
export function boardOf(shooter, scored = () => true, ex = '') {
  // Nodarbības vingrinājumā šāvienus un „beigts” nosaka vingrinājums, ne viena loga kārta.
  const drill = shooter.drillBoard?.();
  const all = drill ? drill.shots : shooter.shots;
  const shots = all.slice(-BOARD_MAX);
  const task = shooter.lead?.info() || undefined; // nodarbības uzdevums (plan/run.js)
  return {
    targetId: TARGET,
    state: drill?.running && stateOf(shooter) === 'stopped' ? 'running' : stateOf(shooter),
    ex: task?.ex || ex,
    task,
    n: shooter.index,
    name: (shooter.name || '').slice(0, 60),
    scored: !!scored(),
    count: all.length,
    total: all.reduce((sum, x) => sum + x.score, 0),
    best: all.reduce((max, x) => Math.max(max, x.score), 0),
    of: Number.isFinite(shooter.shotCount) ? shooter.shotCount : 0,
    call: shooter.countLabel == null ? '' : String(shooter.countLabel),
    elapsed: elapsedOf(shooter),
    shots: shots.map((x) => [round(x.u, 1000), round(x.v, 1000), x.score, round(x.time || 0, 100)]),
    targets: shots.some((x) => x.target) ? shots.map((x) => x.target || 0) : [],
    // Rezultātā kustība vajadzīga atskaņošanai; nekustīgas līnijas rāda tikai, ja tās ieslēgtas vadītāja ekrānā.
    // Pēdējā šāviena kustību nosūta vienreiz, kad tā uztverta līdz galam.
    traces: shooter.state === 'done' && !drill?.running ? shots.map((x, i) => thin(shooter.tracingLast && i === shots.length - 1 ? x.trace.slice(0, 1) : x.trace)) : [],
    lines: !!shooter.showTraces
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
  else if (step === 'waiting') body.push(status('conn.boardScan'), qr(c.url), h('details', {}, summary('conn.address'), h('code', { class: 'conn-url' }, c.url)));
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

export function watchBoards({ getSession, isScored, openLessonQr = () => false }) {
  session = getSession;
  scored = isScored;
  const dlg = el('boardDlg');
  el('shooterGrid').addEventListener('click', (e) => {
    const root = e.target.closest('.phone-link')?.closest('.shooter');
    const shooter = root && session()?.shooters.find((s) => s.root === root);
    if (!shooter || openLessonQr()) return;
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
      const board = boardOf(shooter, scored);
      const next = JSON.stringify({ ...board, elapsed: 0 });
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
let since = 0; // kad sākās sērija pēc šī telefona pulksteņa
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
  // Android to atļauj; iPhone pārlūkā paliek adreses josla.
  document.documentElement.requestFullscreen?.().catch(() => {});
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
          const key = (m) => JSON.stringify({ ...m, eventId: 0, t: 0, elapsed: 0 });
          const same = board && key(msg) === key(board);
          board = msg;
          since = performance.now() - msg.elapsed * 1000;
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

// Laiks augšā: sērijas laikā skaita, pēc tam rāda līdz pēdējam šāvienam.
let ticking = null; // ekrānā redzamā sērija: { since }
const clock = (board, since) => {
  if (!board) return 0;
  if (board.state === 'running') return (performance.now() - since) / 1000;
  if (board.state === 'paused') return board.elapsed;
  return board.shots.reduce((sum, s) => sum + s[3], 0);
};
setInterval(() => {
  const node = document.querySelector('.board-time');
  if (node && ticking) node.textContent = `${num((performance.now() - ticking.since) / 1000, 1)} s`;
}, 100);

const stat = (key, value, cls = '') => {
  const label = h('span');
  put(label, key);
  return h('div', { class: `stat ${cls}`.trim() }, label, h('b', {}, value));
};

const taskName = (x) => x.name || t(`ex.${x.ex}`, { n: x.shots });

// Tāds pats rezultātu pārskats kā vadītājam, tikai par pašu dalībnieku.
// live: savienojums ir; action, note un sub (augšā pie laika) pielāgo tas, kurš rāda (dalībnieka QR vai nodarbība).
// lost: [teksta atslēga, sekundes]: vadītāja dators mērķi neredz; laiks stāv un uz mērķa ir paziņojums.
export function boardScreen(board, since, { live, action, note = null, sub = null, lost = null, halted = false, connection = null, quit = null }) {
  // Vadītājs sēriju apturējis (pauze, pārtraukta atskaite vai beigta pirms pēdējā šāviena): lielu STOP.
  const stopped = !!board && live && (halted || board.state === 'paused' || (board.state === 'stopped' && board.of > 0 && board.count < board.of));
  const head = !live ? status('conn.lost', 'bad') : stopped ? status('phase.stop', 'bad')
    : status(board ? STATE_TEXT[board.state] || 'conn.st.ready' : 'conn.boardWait', board?.state === 'running' ? 'ok' : 'wait');
  ticking = live && !lost && board?.state === 'running' ? { since } : null;
  const seconds = lost && board?.state === 'running' ? lost[1] : board && !live && board.state === 'running' ? board.elapsed : clock(board, since);
  const over = board?.state === 'stopped';
  const task = board?.task;
  const bar = h('div', { class: 'board-bar' }, head, task ? h('b', { class: 'board-task' }, `${task.n}/${task.of} ${taskName(task)}`) : sub, board ? h('b', { class: 'board-time' }, `${num(seconds, 1)} s`) : null);
  const nodes = [bar];
  if (board) {
    const title = h('h1');
    if (board.name) putRaw(title, board.name); else put(title, 'person.n', { n: board.n });
    nodes.push(h('div', { class: 'board-head' }, title, task?.next ? h('span', { class: 'board-next' }, t('plan.nextShort', { name: taskName(task.next) })) : null));
    const first = board.count - board.shots.length + 1;
    const shots = board.shots.map(([u, v, score, time], i) => ({ u, v, score, time, target: board.targets?.[i] || 0, trace: (board.traces[i] || []).map(([tu, tv, t]) => ({ u: tu, v: tv, t: t || 0 })) }));
    // Vingrinājumam ar savu drukas lapu telefons zīmē to pašu lapu.
    const svg = targetSvg(TARGET_CONFIG, '', sheetOfEx(board.ex));
    svg.setShots(shots, { connect: board.state === 'stopped', traces: board.lines !== false && board.traces.length > 0 });
    // Pirms starta mērķis ir pelēks; atskaite un komanda ir uz mērķa.
    const idle = live && board.state === 'ready';
    svg.classList.toggle('inactive', idle);
    const call = h('div', { class: board.call === 'fire' ? 'board-call fire' : 'board-call', role: 'status' });
    if (board.call === 'fire') put(call, 'phase.fire'); else putRaw(call, board.call);
    // STOP uz mērķa: pauzē paliek, pēc beigtas sērijas pazūd, lai var apskatīt rezultātu.
    if (stopped) { put(call, 'phase.stop'); call.className = over ? 'board-call stop brief' : 'board-call stop'; }
    const wait = board.hidden ? h('p', { class: 'board-wait' }) : null;
    if (wait) put(wait, 'me.afterSeries');
    svg.zoomable();
    const gone = lost ? h('p', { class: 'target-lost', role: 'alert' }) : null;
    if (gone) put(gone, lost[0]);
    nodes.push(h('div', { class: 'board-target' }, svg, stopped || board.call ? call : null, stopped ? null : wait, gone));
    const last = shots[shots.length - 1];
    if (board.hidden) nodes.push(h('div', { class: 'board-stats' }, stat('score.shots', board.of ? `${board.count} / ${board.of}` : String(board.count))));
    else nodes.push(h('div', { class: 'board-stats' },
      board.scored ? stat('score.total', `${board.total} / ${(board.of || board.count) * perShot(board.ex)}`, 'stat--total') : null,
      stat('score.shots', board.of ? `${board.count} / ${board.of}` : String(board.count)),
      stat('score.last', last ? String(board.scored ? last.score : num(last.time, 2)) : '—'),
      board.scored ? stat('score.best', board.count ? String(board.best) : '—') : null,
      board.scored ? stat('score.avg', board.count ? num(board.total / board.count, 1) : '—') : null));
    // Pirmais šāviens augšā, pēdējais apakšā.
    let sum = 0;
    const many = hasTargets(shots);
    const rows = shots.map((s, i) => {
      sum += s.time;
      const row = h('tr', { class: s.score || !board.scored ? null : 'miss' }, h('td', {}, String(first + i)), many ? h('td', {}, s.target ? String(s.target) : '—') : null, board.scored ? h('td', {}, String(s.score)) : null, h('td', {}, `${num(s.time, 2)} s`), h('td', {}, `${num(sum, 2)} s`));
      row.addEventListener('click', () => {
        const on = !row.classList.contains('hi');
        row.parentNode.querySelectorAll('tr').forEach((r) => r.classList.remove('hi'));
        row.classList.toggle('hi', on);
        svg.highlight(on ? i : -1);
      });
      return row;
    });
    const th = (key) => { const c = h('th', { scope: 'col' }); put(c, key); return c; };
    if (!board.hidden) nodes.push(h('div', { class: 'board-table' }, h('table', { class: 'board-rows' },
      h('thead', {}, h('tr', {}, th('score.shot'), many ? th('hist.target') : null, board.scored ? th('score.points') : null, th('score.time'), th('conn.timeAll'))), h('tbody', {}, ...rows))));
    if (!board.hidden && board.scored && many) nodes.push(targetTable(shots));
    // Tā pati atskaņošana, kas vadītājam: punkts iet pa ierakstīto kustību.
    const review = [];
    if (over && !board.hidden && shots.length) {
      const again = h('button', { type: 'button', class: 'board-replay' });
      put(again, 'solo.replay');
      const rowsNow = () => [...again.closest('.p-body').querySelectorAll('.board-rows tbody tr')];
      again.addEventListener('click', () => {
        const box = again.closest('.board-review'), body = again.closest('.p-body');
        const panel = replayPanel(svg, shots, { points: board.scored, onShot: (i) => rowsNow().forEach((r, n) => r.classList.toggle('hi', n === i)), onClose: () => { body.classList.remove('replaying'); again.focus({ preventScroll: true }); } });
        body.classList.add('replaying');
        box.before(panel.node);
      });
      review.push(again);
    }
    // Pēc sērijas zem tabulas var atvērt kļūdu analīzi; bez tās turpina kā parasti.
    const aimed = over && !board.hidden ? aimedShots(drillById(board.ex), shots) : null;
    const analyse = aimed && analysisButton(aimed.shots, { aimed: aimed.aimed });
    if (analyse) review.push(analyse);
    // Atskaņošana un analīze vienā rindā; pārējās pogas (atjaunot, „Sapratu”) paliek zem tām pilnā platumā.
    if (review.length) nodes.push(h('div', { class: 'board-review' }, ...review));
    if (!over) closeAnalysis();
  }
  if (note) nodes.push(note);
  const view = participantShell(nodes, action, { status: connection, quit });
  // Sērijas laikā galvenais ir mērķis: tas ir visa ekrāna platumā, tabula aizpilda to, kas paliek pāri.
  view.querySelector('.p-body').classList.toggle('live', !over);
  // Viss ir vienā ekrānā: mērķis saraujas, ritinās tikai gara tabula. Sērijas laikā redzams jaunākais šāviens.
  queueMicrotask(() => { const t = view.querySelector('.board-table'); if (t && !over) t.scrollTop = t.scrollHeight; });
  return view;
}

export function boardView() {
  const box = (...nodes) => [h('div', { class: 'conn', 'data-step': step, 'data-side': 'board' }, ...nodes.filter(Boolean))];
  if (step === 'connected' || (step === 'lost' && board)) {
    const live = step === 'connected';
    return box(boardScreen(board, since, { live, note: live ? null : text('conn.boardHow'),
      action: live ? button('conn.stop', leave, 'danger') : h('div', { class: 'conn-actions' }, scannerButton('conn.restore'), button('common.close', () => { code = null; board = null; set('idle'); })) }));
  }
  if (step === 'connecting' || step === 'waitApprove') {
    return box(status(step === 'waitApprove' ? 'conn.waitApprove' : 'conn.connecting'), button('common.cancel', () => { release(); code = null; set('idle'); }));
  }
  const failed = step === 'error' ? status(ERRORS[error] || 'conn.errNetwork', 'bad') : step === 'lost' ? status('conn.lost', 'bad') : null;
  return box(failed, failed ? text('conn.boardHow') : button('conn.boardJoin', join, 'go'), failed ? scannerButton('conn.restore') : null, text('conn.boardPrivacy', 'small'));
}
