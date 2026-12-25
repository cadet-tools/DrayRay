// Savienojuma ekrānu kopīgās daļas: teksti, pogas, stāvokļa indikators un QR kods.
import { h } from '../shell/dom.js';
import { put } from '../i18n.js';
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
