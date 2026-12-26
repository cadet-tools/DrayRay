// Darbību žurnāls izstrādātāja režīmam: kas spiests, kas atvēries, kādi paziņojumi un kļūdas.
// Tikai vēro lapu; programmas uzvedību un uztveršanu nemaina. Kamēr režīms ir izslēgts, neko nepieraksta.
// Ielādē pirms app.js, lai redzētu arī palaišanas kļūdas.
import { el } from '../dom.js';
import { FLAGS_KEY, ON_KEY, appendLog, isOn, openPanel, readFlags, setOn } from './store.js';

let on = false;
let pending = [];
let flushTimer = 0;

// ---------- Personas datu aizklāšana ----------
function names() {
  const list = [];
  try {
    for (const p of JSON.parse(localStorage.getItem('dryray_people_v1'))?.list || []) list.push(`${p.name || ''} ${p.surname || ''}`, p.name, p.surname);
  } catch (_) { /* nav saraksta */ }
  try { list.push(...(JSON.parse(localStorage.getItem('dryray_settings_v1'))?.setup?.names || [])); } catch (_) { /* nav iestatījumu */ }
  document.querySelectorAll('#nameInputs input, .shooter .name').forEach((n) => list.push(n.value ?? n.textContent));
  return [...new Set(list.map((n) => String(n || '').trim()).filter((n) => n.length > 2 && !/^\S+ \d$/.test(n)))].sort((a, b) => b.length - a.length);
}
function clean(value) {
  let s = String(value ?? '').replace(/\s+/g, ' ').trim();
  for (const n of names()) s = s.replaceAll(n, '‹name›');
  return s.replace(/[^\s@]+@[^\s@]+\.\w+/g, '‹email›')
    .replace(/(#\/savienot\/)[^\s"']+/g, '$1…')
    .replace(/[\w-]{24,}/g, '…')
    .slice(0, 220);
}

// ---------- Ieraksti ----------
// l: E kļūda, W brīdinājums, A darbība, N atvērts, I informācija. k: teksta atslēga, x: brīvais teksts.
export function note(l, k, x = '', extra) {
  if (!on) return;
  const entry = { t: Date.now(), l, k, x: clean(x), ...extra };
  const last = pending[pending.length - 1];
  if (last && last.k === k && last.x === entry.x && last.w === entry.w) { last.n = (last.n || 1) + 1; return; }
  pending.push(entry);
  if (!flushTimer) flushTimer = setTimeout(flush, 150);
}
function flush() {
  clearTimeout(flushTimer);
  flushTimer = 0;
  if (!pending.length || !isOn()) { pending = []; return; }
  appendLog(pending);
  pending = [];
}

// ---------- Kur notika ----------
const text = (node) => (node?.innerText || node?.textContent || '').replace(/\s+/g, ' ').trim();
function place(node) {
  const where = {};
  const shooter = node.closest?.('.shooter');
  if (shooter) where.s = [...shooter.parentNode.children].indexOf(shooter) + 1;
  const dlg = node.closest?.('dialog');
  if (dlg) where.w = clean(dlg.querySelector('h2, h3')?.textContent || dlg.id);
  return where;
}
function label(node) {
  const field = node.closest('label');
  // Ievadīto neraksta: laukam rāda tikai tā nosaukumu.
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(node.tagName)) return node.getAttribute('aria-label') || text(field?.querySelector('span')) || node.id || node.name || node.type;
  return node.getAttribute('aria-label') || text(node) || node.title || node.querySelector('img')?.alt || node.id || node.tagName.toLowerCase();
}
const idOf = (node) => (node.id ? { id: node.id } : {});

function onClick(e, source) {
  const node = e.target.closest?.('button, a[href], summary, [role=button], input, select, canvas, label');
  if (!node || node.tagName === 'SELECT' || node.tagName === 'TEXTAREA' || (node.tagName === 'INPUT' && !/^(button|submit|reset)$/.test(node.type))) return;
  if (node.tagName === 'LABEL' && node.querySelector('input, select')) return; // to pieraksta „change”
  note('A', node.tagName === 'CANVAS' ? 'dm.e.canvas' : 'dm.e.click', node.tagName === 'CANVAS' ? '' : label(node), { ...place(node), ...idOf(node), ...source });
}
function onChange(e, source) {
  const node = e.target;
  if (!node?.tagName) return;
  const extra = { ...place(node), ...idOf(node), ...source };
  if (node.type === 'checkbox' || node.type === 'radio') note('A', node.checked ? 'dm.e.check' : 'dm.e.uncheck', label(node), extra);
  else if (node.tagName === 'SELECT') note('A', 'dm.e.select', `${label(node)}: ${text(node.selectedOptions[0])}`, extra);
  else if (node.type === 'range' || node.type === 'number') note('A', 'dm.e.value', `${label(node)}: ${node.value}`, extra);
  else if (node.type === 'file') note('A', 'dm.e.file', label(node), extra);
  else note('A', 'dm.e.typed', label(node), extra);
}
function listen(doc, source) {
  doc.addEventListener('click', (e) => onClick(e, source), true);
  doc.addEventListener('change', (e) => onChange(e, source), true);
  doc.addEventListener('keydown', (e) => {
    if (e.repeat || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (['Enter', 'Escape', ' ', 'p', 'P', 'r', 'R', 'F11'].includes(e.key)) note('A', 'dm.e.key', e.code, source);
  }, true);
}

// ---------- Kas atvēries ----------
let lastScreen = '';
function screenChanged() {
  const view = el('app')?.classList.contains('hidden') ? document.body.dataset.view : el('app')?.dataset.view;
  const title = text(document.querySelector('#app:not(.hidden) #appTitle')) || text(el('pageTitle'));
  const now = `${location.hash || '#/'} · ${document.body.dataset.screen || 'setup'}/${view || ''}`;
  if (now === lastScreen) return;
  lastScreen = now;
  note('N', 'dm.e.screen', title ? `${title} (${now})` : now);
}

const seen = new WeakMap(); // elements -> pēdējais pierakstītais teksts vai skaits
function onMutations(records) {
  const statuses = new Set();
  const shooters = new Set();
  for (const r of records) {
    const node = r.target.nodeType === 1 ? r.target : r.target.parentElement;
    if (!node) continue;
    if (r.type === 'attributes') {
      if (r.attributeName === 'open' && /^(DIALOG|DETAILS)$/.test(node.tagName)) {
        const title = node.querySelector('h2, h3, summary')?.textContent || node.id;
        note('N', node.open ? 'dm.e.open' : 'dm.e.close', title, idOf(node));
      } else if (node === document.body || node.id === 'app') screenChanged();
      continue;
    }
    if (node.id === 'toasts') {
      r.addedNodes.forEach((toast) => {
        const bad = toast.classList?.contains('bad');
        note(bad ? 'E' : toast.classList?.contains('warn') ? 'W' : 'I', 'dm.e.toast', text(toast));
      });
      continue;
    }
    const status = node.closest('.status:not(.toast), .shooter .phase');
    if (status) statuses.add(status);
    const shooter = node.closest('.shooter');
    if (shooter) shooters.add(shooter);
  }
  for (const node of statuses) {
    const value = text(node);
    if (!value || seen.get(node) === value) continue;
    seen.set(node, value);
    const level = node.classList.contains('bad') ? 'E' : node.classList.contains('warn') ? 'W' : 'I';
    note(level, 'dm.e.status', value, { ...place(node), ...idOf(node) });
  }
  for (const node of shooters) {
    const count = node.querySelectorAll('tbody tr').length;
    const before = seen.get(node) || 0;
    if (count === before) continue;
    seen.set(node, count);
    if (count > before) note('I', 'dm.e.shot', String(count), place(node));
  }
}

// ---------- Jauni logi ----------
function watchWindow(win, url) {
  const source = { src: url.includes('results') ? 'results' : url ? 'window' : 'qr' };
  let attached = null;
  const attach = () => {
    try {
      const doc = win.document;
      if (doc !== attached) { attached = doc; listen(doc, source); }
    } catch (_) {
      // Logā atvērusies pārlūka kļūdas lapa vai cita vietne: tā saturu vairs nevar nedz lasīt, nedz zīmēt.
      note('E', 'dm.e.windowLost', url, source);
      clearInterval(timer);
    }
  };
  const timer = setInterval(() => {
    if (win.closed) { clearInterval(timer); note('N', 'dm.e.windowClosed', url, source); return; }
    attach();
  }, 700);
  attach();
}

// ---------- Sistēma ----------
function wrap(object, name, make) {
  const original = object?.[name];
  if (typeof original === 'function') object[name] = make(original.bind(object));
}
const describe = (error) => (error instanceof Error ? `${error.name === 'Error' ? '' : `${error.name}: `}${error.message}` : typeof error === 'string' ? error : JSON.stringify(error) ?? String(error));

function hook() {
  listen(document, {});
  window.addEventListener('error', (e) => {
    if (e.target !== window && e.target?.tagName) note('E', 'dm.e.load', e.target.src || e.target.href || e.target.tagName);
    else note('E', 'dm.e.error', `${describe(e.error || e.message)}${e.filename ? ` @ ${e.filename.split('/').pop()}:${e.lineno}` : ''}`);
  }, true);
  window.addEventListener('unhandledrejection', (e) => note('E', 'dm.e.error', describe(e.reason)));
  for (const [name, level] of [['error', 'E'], ['warn', 'W']]) {
    wrap(console, name, (original) => (...args) => { note(level, 'dm.e.console', args.map(describe).join(' ')); original(...args); });
  }
  wrap(window, 'open', (original) => (url = '', ...rest) => {
    const win = original(url, ...rest);
    if (rest[0] !== 'dryray-dev') {
      note(win ? 'N' : 'W', win ? 'dm.e.window' : 'dm.e.blocked', String(url) || rest[0] || '', {});
      if (win && on) watchWindow(win, String(url));
    }
    return win;
  });
  // Kameras atvēršana: rezultātu atdod nemainītu.
  wrap(navigator.mediaDevices, 'getUserMedia', (original) => (constraints) => {
    const result = original(constraints);
    result.then((stream) => {
      const track = stream.getVideoTracks()[0];
      if (!track) return;
      const s = track.getSettings?.() || {};
      note('I', 'dm.e.camera', `${track.label} ${s.width || '?'}×${s.height || '?'} ${s.frameRate ? Math.round(s.frameRate) : '?'} fps`);
      track.addEventListener('ended', () => note('W', 'dm.e.cameraEnded', track.label));
    }, (error) => note('E', 'dm.e.cameraError', describe(error)));
    return result;
  });
  for (const name of ['pushState', 'replaceState']) {
    wrap(history, name, (original) => (...args) => { original(...args); if (on) queueMicrotask(screenChanged); });
  }
  window.addEventListener('popstate', () => setTimeout(screenChanged));
  window.addEventListener('hashchange', () => setTimeout(screenChanged));
  window.addEventListener('online', () => note('I', 'dm.e.online'));
  window.addEventListener('offline', () => note('W', 'dm.e.offline'));
  document.addEventListener('visibilitychange', () => { note('I', document.hidden ? 'dm.e.hidden' : 'dm.e.visible'); if (document.hidden) flush(); });
  document.addEventListener('fullscreenchange', () => note('N', document.fullscreenElement ? 'dm.e.fullOn' : 'dm.e.fullOff'));
  window.addEventListener('pagehide', flush);
}

// ---------- Rādīšanas palīgi ----------
const AIDS = `
html.dev-bounds body *{outline:1px solid rgba(255,70,70,.75)!important;outline-offset:-1px}
html.dev-noanim *,html.dev-noanim *::before,html.dev-noanim *::after{transition:none!important;animation-duration:.001s!important;animation-delay:0s!important}
.dev-size{position:fixed;right:4px;bottom:2px;z-index:2147483646;pointer-events:none;padding:2px 6px;background:#000c;color:#ffb020;font:12px/1.4 monospace}
.dev-tap{position:fixed;z-index:2147483647;pointer-events:none;width:36px;height:36px;margin:-18px;border:3px solid #ffb020;border-radius:50%;animation:dev-tap .6s ease-out forwards}
@keyframes dev-tap{to{transform:scale(1.8);opacity:0}}`;
let sizeBadge = null;
function showSize() {
  if (!sizeBadge) return;
  const extra = document.documentElement.scrollWidth > innerWidth ? ' · ↔!' : '';
  sizeBadge.textContent = `${innerWidth}×${innerHeight} @${Math.round(devicePixelRatio * 100) / 100}${extra}`;
}
function tap(e) {
  const dot = document.createElement('i');
  dot.className = 'dev-tap';
  dot.style.left = `${e.clientX}px`;
  dot.style.top = `${e.clientY}px`;
  (e.target.closest?.('dialog[open]') || document.body).append(dot);
  setTimeout(() => dot.remove(), 650);
}
function applyFlags() {
  const flags = on ? readFlags() : {};
  if (on && !document.getElementById('devAids')) {
    const style = document.createElement('style');
    style.id = 'devAids';
    style.textContent = AIDS;
    document.head.append(style);
  }
  for (const name of ['bounds', 'noanim']) document.documentElement.classList.toggle(`dev-${name}`, !!flags[name]);
  document.removeEventListener('pointerdown', tap, true);
  if (flags.taps) document.addEventListener('pointerdown', tap, true);
  sizeBadge?.remove();
  sizeBadge = null;
  if (flags.size) {
    sizeBadge = document.createElement('div');
    sizeBadge.className = 'dev-size';
    document.body.append(sizeBadge);
    showSize();
  }
}
window.addEventListener('resize', showSize);

// ---------- Ieslēgšana ----------
let hooked = false;
let observer = null;
function start() {
  if (on) return;
  on = true;
  if (!hooked) { hooked = true; hook(); }
  observer = new MutationObserver(onMutations);
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['open', 'data-screen', 'data-view'] });
  applyFlags();
  note('I', 'dm.e.start', `${innerWidth}×${innerHeight}`);
  screenChanged();
}
function stop() {
  on = false;
  pending = [];
  observer?.disconnect();
  lastScreen = '';
  applyFlags();
}

function openDev() {
  setOn(true);
  start();
  if (!openPanel()) note('W', 'dm.e.blocked', 'dev.html');
}
el('devOpen').addEventListener('click', openDev);
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.code === 'KeyD') { e.preventDefault(); openDev(); }
});
// Panelis raksta krātuvē: programma pārņem izslēgšanu un palīgu izvēli bez pārlādēšanas.
window.addEventListener('storage', (e) => {
  if (e.key === ON_KEY || e.key === null) { if (isOn()) start(); else stop(); }
  if (e.key === FLAGS_KEY) applyFlags();
});
if (isOn()) start();
