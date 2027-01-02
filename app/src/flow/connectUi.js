// Savienojuma ekrānu kopīgās daļas: teksti, pogas, stāvokļa indikators un QR kods.
import { blocks, h } from '../shell/dom.js';
import { getLang, put, putAttr } from '../i18n.js';
import PRIVACY from '../content/privacy.js';
import { APP_VERSION } from '../version.js';
import { icon } from '../dom.js';
import { newSecret } from '../connect/pairing.js';
import qrcode from '../connect/vendor/qrcode.js';

export const deviceId = (kind) => `${kind}-${newSecret().slice(0, 8)}`;

export function text(key, tag = 'p', attrs = {}) {
  const n = h(tag, attrs);
  put(n, key);
  return n;
}
export function button(key, fn, cls = '') {
  const b = text(key, 'button', { type: 'button', class: cls });
  b.addEventListener('click', fn);
  return b;
}

export function qr(value) {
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

// Savienojuma indikators: zaļš savienots, dzeltens gaida, sarkans pārtrūcis.
export function status(key, tone = 'wait') {
  const n = h('p', { class: `conn-status ${tone}`, role: 'status' });
  const label = h('span');
  put(label, key);
  n.append(h('i', { 'aria-hidden': 'true' }), label);
  return n;
}

// Pilnekrāna poga. iPhone pārlūks lapai pilnekrānu nedod, tur pogas nav.
export function fullscreenButton() {
  if (!document.fullscreenEnabled) return null;
  const b = h('button', { type: 'button', class: 'icon conn-fs' });
  b.innerHTML = icon('full');
  putAttr(b, 'aria-label', 'win.fullscreen');
  putAttr(b, 'title', 'win.fullscreen');
  b.addEventListener('click', () => {
    const done = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    done?.catch(() => {});
  });
  return b;
}

// Privātuma politika dalībniekam: logs virs viņa ekrāna, lai nezaudē anketu vai nodarbību.
function showPrivacy() {
  const close = () => { dlg.close(); dlg.remove(); };
  const body = h('div', { class: 'p-privacy' }, ...blocks(PRIVACY[getLang()]));
  // Saites uz programmas lapām aizvestu prom no nodarbības.
  body.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) { e.preventDefault(); e.stopPropagation(); } });
  const dlg = h('dialog', { class: 'dialog p-dlg' }, text('nav.privatums', 'h2'), body, h('div', { class: 'dialog-actions' }, button('common.close', close)));
  dlg.addEventListener('cancel', close);
  document.body.append(dlg);
  dlg.showModal();
}

// Dalībnieka telefona ekrāns: logotips, darbības ikona un pilnekrāns augšā, saturs, darbība un viena kājenes rinda apakšā.
export function participantShell(body, action = null, { fullscreen = true, status = null, quit = null } = {}) {
  return h('div', { class: 'conn-board' },
    h('header', { class: 'p-top' }, h('span', { class: 'env-logo' }, h('img', { src: './assets/dryray-logo.png', alt: 'DRYRAY' }), h('span', { class: 'env-badge' })), h('div', { class: 'p-right' }, status, fullscreen ? fullscreenButton() : null, quit)),
    h('div', { class: 'p-body' }, ...body.filter(Boolean)),
    action ? h('div', { class: 'p-foot' }, action) : null,
    h('footer', { class: 'p-legal' }, h('img', { src: './assets/cadet-lv.png', alt: 'CADET.LV' }), h('b', {}, 'DRYRAY'), h('small', {}, `v${APP_VERSION}`), button('nav.privatums', showPrivacy, 'p-privacy-link')));
}

// Izvēršama sadaļa: virsraksts izskatās kā poga ar bultiņu, lai var redzēt, ka to var atvērt.
export const summary = (key) => h('summary', { class: 'sum-btn' }, text(key, 'span'), h('i', { class: 'chev', 'aria-hidden': 'true' }));
