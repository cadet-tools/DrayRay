// Apmācības elpošanas līkne.
const lin = (id, stops, dir = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const DEFS = `<defs>${lin('a-metal', [[0, '#f6f8f7'], [0.5, '#c3ccca'], [1, '#7f8c8f']])}${lin('a-steel', [[0, '#aab5b7'], [1, '#4a585b']])}
${lin('a-near', [[0, '#93a7ad'], [1, '#3f5056']], 'gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="350"')}${lin('a-far', [[0, '#4d6067'], [1, '#232e33']], 'gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="350"')}
${lin('a-arm', [[0, '#c3d0d3'], [1, '#6b7d81']], 'gradientUnits="userSpaceOnUse" x1="0" y1="140" x2="0" y2="250"')}
${rad('a-red', [[0, '#e10600', 0.55], [1, '#e10600', 0]])}${rad('a-green', [[0, '#35c486', 0.6], [1, '#35c486', 0]])}</defs>`;
// Fona režģis un tēmēkļa loks: vienots zīmējumu rāmis.
const grid = (w, h, x = 0, y = 0) => `<g stroke="#f3f4f0" stroke-opacity=".05">${Array.from({ length: Math.ceil(w / 28) }, (_, i) => `<path d="M${x + i * 28 + 14} ${y}v${h}"/>`).join('')}${Array.from({ length: Math.ceil(h / 28) }, (_, i) => `<path d="M${x} ${y + i * 28 + 14}h${w}"/>`).join('')}</g>`;

const BREATH_K = 1.55;
export const BREATH_PAUSE_Y = Math.round(110 * BREATH_K);
export function breath() {
  const Y = (v) => Math.round(v * BREATH_K);
  const scale = (d) => d.replace(/([MCSH])([^MCSH]*)/g, (m, c, rest) => (c === 'H' ? m : c + rest.trim().split(/\s+/).map((n, i) => (i % 2 ? Y(Number(n)) : n)).join(' ') + ' '));
  const wave = scale('M4 110 C30 110 26 58 52 58 S74 110 100 110 S122 58 148 58 S170 110 196 110 H262 C288 110 284 58 310 58 S332 110 356 110');
  const full = scale('M4 150 C30 150 26 16 52 16 S74 150 100 150 S122 16 148 16 S170 150 196 150 H262 C288 150 284 16 310 16 S332 150 356 150');
  const mark = (n, x, y) => `<circle cx="${x}" cy="${Y(y)}" r="13" fill="#0a0d0e" stroke="#f3f4f0" stroke-width="1.5"/><text x="${x}" y="${Y(y) + 5}" text-anchor="middle" font-size="15" font-family="Oswald,sans-serif" fill="#f3f4f0">${n}</text>`;
  return `<svg viewBox="0 0 360 ${Y(168)}" aria-hidden="true">${DEFS}${grid(360, Y(168))}
<defs>${lin('b-fill', [[0, '#35c486', 0.3], [1, '#35c486', 0]])}</defs>
<path stroke="#a9b3b0" stroke-opacity=".35" stroke-dasharray="2 5" d="M0 ${Y(16)}H360M0 ${Y(150)}H360"/>
<path fill="none" stroke="#ffb020" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="6 6" d="${full}"/>
<rect x="196" y="${Y(24)}" width="66" height="${Y(102)}" rx="8" fill="#e10600" opacity=".14"/>
<path fill="url(#b-fill)" d="${wave} V${Y(128)} H4 Z"/>
<path fill="none" stroke="#35c486" stroke-opacity=".25" stroke-width="12" stroke-linecap="round" d="${wave}"/>
<path class="b-wave" fill="none" stroke="#bdf0d8" stroke-width="4" stroke-linecap="round" d="${wave}"/>
<path stroke="#e10600" stroke-width="9" stroke-linecap="round" d="M196 ${Y(110)} H262" style="filter:drop-shadow(0 0 6px #e10600)"/>
<g class="b-dot"><circle cx="229" cy="${Y(110)}" r="20" fill="url(#a-green)"/><circle cx="229" cy="${Y(110)}" r="8" fill="#fff" stroke="#35c486" stroke-width="3"/></g>
${mark(1, 100, 134)}${mark(2, 196, 134)}${mark(3, 229, 72)}${mark(4, 262, 134)}</svg>`;
}
