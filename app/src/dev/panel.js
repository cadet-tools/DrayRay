// Izstrādātāja logs (dev.html): darbību žurnāls, ierīce, krātuve, rādīšanas palīgi. Lasa tikai šī pārlūka datus.
import { el } from '../dom.js';
import { getLang, initLang, onLang, put, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { APP_VERSION } from '../version.js';
import { guardPage } from '../access/pageGuard.js';
import { LIMIT, LOG_KEY, ON_KEY, clearLog, isOn, readFlags, readLog, setFlag, setOn } from './store.js';

await guardPage();

const LEVELS = ['E', 'W', 'A', 'N', 'I'];
const SHOW = 600;
const state = { tab: 'log', levels: new Set(LEVELS), query: '', live: true };
const main = el('dvMain');

const pad = (n, size = 2) => String(n).padStart(size, '0');
const time = (ms) => { const d = new Date(ms); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}. ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`; };
const size = (bytes) => (bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`);
const source = (x) => t(`dm.src.${x.src || 'app'}`);
const message = (x) => `${t(x.k)}${x.x ? `: ${x.x}` : ''}${x.n > 1 ? ` ×${x.n}` : ''}`;
const context = (x) => [x.s ? t('dm.shooter', { n: x.s }) : '', x.w || '', x.id ? `#${x.id}` : ''].filter(Boolean).join(' · ');
const line = (x) => `${time(x.t)} ${x.l} ${source(x)}: ${message(x)}${context(x) ? ` (${context(x)})` : ''}`;

function button(key, onClick, cls = '') {
  const b = h('button', { type: 'button', ...(cls && { class: cls }) }, t(key));
  b.addEventListener('click', onClick);
  return b;
}
const card = (title, ...body) => h('section', { class: 'dv-card' }, h('h2', {}, t(title)), ...body);
const facts = (rows) => h('dl', { class: 'dv-facts' }, ...rows.flatMap(([k, v]) => [h('dt', {}, t(k)), h('dd', {}, v)]));
const yes = (ok) => h('span', { class: ok ? 'dv-ok' : 'dv-bad' }, t(ok ? 'dm.yes' : 'dm.no'));
function download(name, value) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }));
  const a = h('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

// ---------- Žurnāls ----------
const filtered = () => {
  const q = state.query.toLowerCase();
  return readLog().filter((x) => state.levels.has(x.l) && (!q || line(x).toLowerCase().includes(q))).reverse();
};
function fillLog() {
  const box = el('dvLog');
  if (!box) return;
  const all = readLog();
  const count = (l) => all.filter((x) => x.l === l).length;
  put(el('dvCount'), 'dm.count', { n: all.length, e: count('E'), w: count('W') });
  const list = filtered();
  box.replaceChildren(...(list.length ? list.slice(0, SHOW).map((x) => h('div', { class: `dv-row dv-${x.l}` },
    h('time', {}, time(x.t)), h('b', { title: t(`dm.level.${x.l}`) }, x.l), h('span', { class: 'dv-src' }, source(x)),
    h('span', { class: 'dv-msg' }, message(x), context(x) ? h('small', {}, ` ${context(x)}`) : ''))) : [h('p', { class: 'dv-empty' }, t('dm.empty'))]));
}
function logPage() {
  const chips = LEVELS.map((l) => {
    const b = button(`dm.level.${l}`, () => {
      if (!state.levels.delete(l)) state.levels.add(l);
      b.setAttribute('aria-pressed', String(state.levels.has(l)));
      fillLog();
    }, 'dv-chip');
    b.setAttribute('aria-pressed', String(state.levels.has(l)));
    return b;
  });
  const search = h('input', { type: 'search', id: 'dvSearch', placeholder: t('dm.search'), 'aria-label': t('dm.search'), value: state.query });
  search.addEventListener('input', () => { state.query = search.value; fillLog(); });
  const live = h('input', { type: 'checkbox' });
  live.checked = state.live;
  live.addEventListener('change', () => { state.live = live.checked; fillLog(); });
  const copy = button('dm.copy', async () => {
    try { await navigator.clipboard.writeText(filtered().map(line).join('\n')); put(copy, 'dm.copied'); } catch (_) { put(copy, 'dm.copyFailed'); }
  });
  const clear = button('dm.clear', () => {
    if (!clear.dataset.sure) { clear.dataset.sure = '1'; put(clear, 'dm.clearSure'); return; }
    clearLog(); delete clear.dataset.sure; put(clear, 'dm.clear'); fillLog();
  }, 'danger');
  return [
    h('p', { class: 'dv-count', id: 'dvCount' }),
    h('div', { class: 'dv-bar' }, ...chips),
    h('div', { class: 'dv-bar' }, search, h('label', { class: 'dv-live' }, live, t('dm.live'))),
    h('div', { class: 'dv-bar dv-actions' }, button('dm.download', () => download(`dryray-log-${stamp()}.json`, {
      version: APP_VERSION, exported: new Date().toISOString(), userAgent: navigator.userAgent, language: getLang(),
      entries: readLog().map((x) => ({ time: new Date(x.t).toISOString(), level: x.l, source: source(x), message: message(x), context: context(x) }))
    }), 'go'), copy, button('dm.testEntry', () => { window.opener?.console.error('DRYRAY test'); if (!window.opener) put(el('dvCount'), 'dm.noApp'); }), clear),
    h('div', { class: 'dv-log', id: 'dvLog', role: 'log' }),
    h('p', { class: 'hint' }, t('dm.logNote', { n: LIMIT }))
  ];
}

// ---------- Ierīce ----------
async function devicePage() {
  const n = navigator, mm = (q) => matchMedia(q).matches;
  let cameras = [];
  try { cameras = (await n.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput'); } catch (_) { /* bez atļaujas vai HTTP */ }
  let est = null;
  try { est = await n.storage?.estimate(); } catch (_) { /* pārlūks neatbalsta */ }
  // Programmas logs, ja tas vēl atvērts: tā izmērs ir svarīgāks par šī paneļa izmēru.
  const app = window.opener && !window.opener.closed ? window.opener : null;
  const brands = n.userAgentData?.brands?.filter((b) => !/Not/.test(b.brand)).map((b) => `${b.brand} ${b.version}`).join(', ');
  return [h('div', { class: 'dv-grid' },
    card('dm.browser', facts([['dm.browserName', brands || '—'], ['dm.platform', n.userAgentData?.platform || n.platform || '—'], ['dm.language', n.language],
      ['dm.network', yes(n.onLine)], ['dm.memory', `${n.deviceMemory ? `${n.deviceMemory} GB` : '—'} / ${n.hardwareConcurrency || '—'}`], ['dm.agent', h('small', {}, n.userAgent)]])),
    card('dm.screenCard', facts([['dm.appView', app ? `${app.innerWidth} × ${app.innerHeight}` : '—'], ['dm.screenSize', `${screen.width} × ${screen.height}`],
      ['dm.density', String(devicePixelRatio)], ['dm.touch', String(n.maxTouchPoints || 0)], ['dm.reducedMotion', yes(mm('(prefers-reduced-motion: reduce)'))]])),
    card('dm.features', facts([['dm.secure', yes(isSecureContext)], ['dm.cameras', String(cameras.length)],
      ['dm.cameraNames', cameras.map((c) => c.label).filter(Boolean).join(', ') || '—'], ['dm.wakeLock', yes('wakeLock' in n)],
      ['dm.fullscreen', yes(document.fullscreenEnabled)], ['dm.webrtc', yes('RTCPeerConnection' in window)],
      ['dm.storageUse', est ? `${size(est.usage || 0)} / ${size(est.quota || 0)}` : '—']])))];
}

// ---------- Krātuve ----------
function shape(raw) {
  try {
    const v = JSON.parse(raw);
    if (Array.isArray(v)) return t('dm.shape.list', { n: v.length });
    if (v && typeof v === 'object') return t('dm.shape.object', { n: Object.keys(v).length });
  } catch (_) { /* parasts teksts */ }
  return t('dm.shape.value');
}
// Tikai atslēgu nosaukumi, izmēri un uzbūve: vērtībās var būt dalībnieku vārdi.
const storageRows = () => [['localStorage', localStorage], ['sessionStorage', sessionStorage]].flatMap(([area, store]) => Object.keys(store).map((key) => {
  const raw = store.getItem(key) || '';
  return { area, key, bytes: (key.length + raw.length) * 2, shape: shape(raw) };
})).sort((a, b) => b.bytes - a.bytes);
function storagePage() {
  const rows = storageRows();
  return [card('dm.storageTitle',
    h('p', {}, t('dm.storageSum', { n: rows.length, size: size(rows.reduce((sum, r) => sum + r.bytes, 0)) })),
    h('div', { class: 'dv-scroll' }, h('table', {},
      h('thead', {}, h('tr', {}, h('th', {}, t('dm.key')), h('th', {}, t('dm.structure')), h('th', {}, t('dm.sizeCol')))),
      h('tbody', {}, ...rows.map((r) => h('tr', {}, h('td', {}, h('code', {}, r.key), r.area === 'sessionStorage' ? h('small', {}, ' session') : ''), h('td', {}, r.shape), h('td', {}, size(r.bytes))))))),
    h('div', { class: 'dv-bar' }, button('dm.storageDownload', () => download(`dryray-storage-${stamp()}.json`, { version: APP_VERSION, keys: storageRows() }))),
    h('p', { class: 'hint' }, t('dm.storageNote')))];
}

// ---------- Rādīšana ----------
const SIZES = [['dm.size.phone', 390, 844], ['dm.size.tablet', 820, 1180], ['dm.size.computer', 1366, 768], ['dm.size.wide', 2560, 1300]];
function displayPage() {
  const flags = readFlags();
  const toggle = (name) => {
    const box = h('input', { type: 'checkbox', 'data-flag': name });
    box.checked = !!flags[name];
    box.addEventListener('change', () => setFlag(name, box.checked));
    return h('label', { class: 'dv-toggle' }, h('span', {}, h('b', {}, t(`dm.flag.${name}`)), h('small', {}, t(`dm.flag.${name}Text`))), box);
  };
  return [h('div', { class: 'dv-grid' },
    card('dm.aids', ...['bounds', 'taps', 'size', 'noanim'].map(toggle)),
    card('dm.sizes', h('p', { class: 'hint' }, t('dm.sizesText')),
      h('div', { class: 'dv-bar' }, ...SIZES.map(([key, w, height]) => {
        const b = button(key, () => window.open('./', `dryray-size-${w}`, `popup,width=${w},height=${height}`));
        b.append(` ${w}×${height}`);
        return b;
      }))))];
}

// ---------- Lietotne ----------
function appPage() {
  let badge = '';
  try { badge = window.opener?.document.getElementById('testBadge')?.textContent || ''; } catch (_) { /* programmas logs aizvērts */ }
  return [h('div', { class: 'dv-grid' },
    card('dm.appCard', facts([['dm.version', APP_VERSION], ['dm.environment', badge || '—'], ['dm.address', h('small', {}, new URL('./', location.href).href)]]),
      h('div', { class: 'dv-bar' }, button('dm.openApp', () => window.open('./', '_blank')), button('dm.openResults', () => window.open('results.html', '_blank')))),
    card('dm.title', h('p', {}, t('dm.offText')), h('div', { class: 'dv-bar' }, button('dm.off', () => { setOn(false); window.close(); render(); }, 'danger'))))];
}

const PAGES = { log: logPage, device: devicePage, storage: storagePage, display: displayPage, app: appPage };
let drawing = 0;
async function render() {
  const no = ++drawing;
  document.querySelectorAll('.dv-tabs [data-tab]').forEach((b) => {
    b.classList.toggle('on', b.dataset.tab === state.tab);
    b.setAttribute('aria-selected', String(b.dataset.tab === state.tab));
  });
  const nodes = isOn() ? await PAGES[state.tab]() : [card('dm.title', h('p', {}, t('dm.isOff')), h('div', { class: 'dv-bar' }, button('dm.on', () => { setOn(true); render(); }, 'go')))];
  if (no !== drawing) return;
  main.replaceChildren(...nodes);
  fillLog();
}

document.querySelectorAll('.dv-tabs [data-tab]').forEach((b) => b.addEventListener('click', () => { state.tab = b.dataset.tab; render(); }));
el('dvClose').addEventListener('click', () => { window.close(); if (!window.closed) location.assign('./#/iestatijumi'); });
window.addEventListener('storage', (e) => {
  if (e.key === ON_KEY || e.key === null) render();
  else if (e.key === LOG_KEY && state.live) fillLog();
});
el('dvVer').textContent = `v${APP_VERSION}`;
initLang();
onLang(render);
render();
