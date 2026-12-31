// Mērķu bibliotēka: katras drukas lapas zīmējums un vērtēšanas zonas vienuviet.
// Zīmē sheet.js. Zonas ir dzinēja koordinātēs: u = (x_mm - 12) / 186, v = (y_mm - 12) / 186.
// Zona: { id, shape: 'circle' (cx, cy, r) | 'rect' (x, y, w, h) | 'poly' (points), score, label, color, kind, number, noShoot }.
// Pirmā zona, kurā ir punkts, uzvar.
// scoring: 'rings' punktus skaita pēc gredzeniem; 'zones' pēc zonām vingrinājumos, kas nosauc šo lapu; 'control' vada treniņu.
import { TARGET_CONFIG } from '../config.js';

const CX = 105, CY = 148.5;
const FRAME = TARGET_CONFIG.markerSpanXmm, EDGE = TARGET_CONFIG.pageMarginMm;
const RING = FRAME * TARGET_CONFIG.ringStep;

const text = (lv, en) => ({ lv, en });
const f = (n) => Math.round(n * 100) / 100;
const uv = (mm) => Math.round(((mm - EDGE) / FRAME) * 10000) / 10000;
const len = (mm) => Math.round((mm / FRAME) * 10000) / 10000;
const points = (list) => list.map((p) => p.join(',')).join(' ');

// Zonas pieraksta milimetros (tāpat kā zīmējumu) un pārrēķina uz dzinēja koordinātēm.
const circle = (id, cx, cy, r, more) => ({ id, shape: 'circle', cx: uv(cx), cy: uv(cy), r: len(r), ...more });
const rect = (id, x, y, w, h, more) => ({ id, shape: 'rect', x: uv(x), y: uv(y), w: len(w), h: len(h), ...more });
const poly = (id, list, more) => ({ id, shape: 'poly', points: list.map(([x, y]) => [uv(x), uv(y)]), ...more });

const svgCircle = (cx, cy, r, fill, more = '') => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}" ${more}/>`;
const svgRect = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const svgPoly = (list, fill, more = '') => `<polygon points="${points(list)}" fill="${fill}" ${more}/>`;
const svgText = (x, y, size, fill, value, more = '') => `<text x="${f(x)}" y="${f(y + size * 0.36)}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${f(size)}" fill="${fill}" ${more}>${value}</text>`;
const line = (color, width = 0.7) => `stroke="${color}" stroke-width="${width}" stroke-linejoin="round"`;

// ---------- Gredzeni (tie paši, pēc kuriem programma skaita punktus) ----------
function ringArt(outside, inside) {
  let out = '';
  for (let k = 10; k >= 1; k--) out += svgCircle(CX, CY, RING * k, 'none', line(k <= inside.from ? inside.color : outside, 0.5));
  const size = RING * 0.62;
  for (let s = 1; s <= 9; s++) {
    const r = RING * ((10 - s) + 0.5);
    for (const side of [-1, 1]) out += svgText(CX + side * r, CY, size, s >= 11 - inside.from ? inside.color : outside, s);
  }
  return out + svgText(CX, CY, size, inside.color, 'X');
}

const rings = () => svgCircle(CX, CY, RING * 4, '#2b2b2b') + ringArt('#1b1b1b', { from: 4, color: '#f0f0f0' });

const BUST = 'M105 54C91 54 82 64 82 79C82 90 86 98 91 103L90 112C70 118 50 122 40 134C33 143 32 156 34 172L40 244L170 244L176 172C178 156 177 143 170 134C160 122 140 118 120 112L119 103C124 98 128 90 128 79C128 64 119 54 105 54Z';
const ringSilhouette = () => `<defs><clipPath id="bust"><path d="${BUST}"/></clipPath></defs>`
  + `<path d="${BUST}" fill="#6e6e6e" ${line('#2a2a2a', 0.8)}/>`
  + ringArt('#333333', { from: 0, color: '#333333' })
  + `<g clip-path="url(#bust)">${svgRect(0, 0, 210, 297, '#6e6e6e')}${ringArt('#f2f2f2', { from: 10, color: '#f2f2f2' })}</g>`;

// ---------- Siluets ar A, C un D zonām ----------
const HEAD = [[86, 54], [124, 54], [132, 62], [132, 108], [78, 108], [78, 62]];
const OUTER = [[72, 108], [138, 108], [178, 134], [178, 196], [152, 244], [58, 244], [32, 196], [32, 134]];
const MIDDLE = [[80, 114], [130, 114], [156, 136], [156, 190], [138, 228], [72, 228], [54, 190], [54, 136]];
const zoneSilhouette = () => svgPoly(OUTER, '#a8a8a8', line('#242424', 1)) + svgPoly(HEAD, '#a8a8a8', line('#242424', 1))
  + svgPoly(MIDDLE, '#959595', line('#555555')) + svgRect(83, 130, 44, 74, '#7d7d7d', line('#242424')) + svgRect(90, 72, 30, 16, '#7d7d7d', line('#242424'))
  + svgText(105, 80, 8, '#f2f2f2', 'A') + svgText(105, 167, 14, '#f2f2f2', 'A')
  + svgText(105, 99, 7, '#222222', 'C') + svgText(68, 167, 10, '#222222', 'C') + svgText(142, 167, 10, '#222222', 'C')
  + svgText(43, 167, 8, '#222222', 'D') + svgText(167, 167, 8, '#222222', 'D') + svgText(105, 236, 8, '#222222', 'D');

// ---------- Siluets ar apļiem ----------
const T_HEAD = [[82, 54], [128, 54], [128, 108], [82, 108]];
const T_OUTER = [[62, 108], [148, 108], [176, 142], [176, 204], [150, 244], [60, 244], [34, 204], [34, 142]];
const T_MIDDLE = [[84, 108], [126, 108], [152, 138], [152, 196], [126, 234], [84, 234], [58, 196], [58, 138]];
const circleSilhouette = () => svgPoly(T_OUTER, '#adadad', line('#4a4a4a', 1.1)) + svgPoly(T_HEAD, '#adadad', line('#4a4a4a', 1.1))
  + svgPoly(T_MIDDLE, '#9c9c9c', line('#4a4a4a', 1.1)) + svgCircle(CX, 80, 15, '#848484', line('#333333', 1.1)) + svgCircle(CX, 152, 34, '#848484', line('#333333', 1.1))
  + svgText(CX, 80, 9, '#f2f2f2', '5') + svgText(CX, 152, 16, '#f2f2f2', '5') + svgText(CX, 210, 11, '#222222', '3') + svgText(47, 172, 9, '#222222', '1') + svgText(163, 172, 9, '#222222', '1');

// ---------- Kvalifikācijas siluets ----------
const QUAL = [[84, 54], [126, 54], [134, 62], [134, 112], [160, 140], [176, 172], [176, 236], [168, 244], [42, 244], [34, 236], [34, 172], [50, 140], [76, 112], [76, 62]];
const qualification = () => svgPoly(QUAL, '#a9a9a9', line('#222222', 1))
  + svgRect(87, 64, 36, 32, '#8d8d8d', `rx="3" ${line('#222222', 0.9)}`) + svgRect(82, 142, 46, 74, '#8d8d8d', `rx="4" ${line('#222222', 0.9)}`)
  + svgText(CX, 80, 10, '#f4f4f4', '5') + svgText(CX, 179, 16, '#f4f4f4', '5') + svgText(56, 190, 10, '#222222', '2') + svgText(154, 190, 10, '#222222', '2');

// ---------- Ķīlnieks ----------
const AGGRESSOR = [[58, 128], [112, 124], [122, 150], [116, 244], [30, 244], [32, 170], [42, 140]];
const ARM = [[46, 168], [92, 188], [148, 162], [156, 178], [96, 214], [40, 196]];
const VICTIM = [[108, 140], [150, 140], [170, 152], [178, 176], [174, 244], [96, 244], [92, 176], [96, 152]];
// Redzamā uzbrucēja daļa bez ķīlnieka: iekrāsojumam. Sakrīt ar vietām, par ko ir punkti.
const ATTACKER = [[42, 140], [32, 170], [30, 244], [96, 244], [94.2, 213.4], [96, 214], [156, 178], [148, 162], [92.7, 187.7], [92, 176], [96, 152], [108, 140], [118.2, 140], [113.3, 127.5], [110.8, 124.1], [58, 128]];
const hostage = (t) => svgPoly(AGGRESSOR, '#666666', line('#2a2a2a'))
  + svgCircle(80, 97, 27, '#666666', line('#2a2a2a')) + svgCircle(80, 97, 13, '#4c4c4c') + svgCircle(68, 160, 17, '#4c4c4c')
  + svgPoly(VICTIM, '#bcbcbc', line('#2a2a2a')) + svgCircle(132, 111, 25, '#bcbcbc', line('#2a2a2a'))
  + svgPoly(ARM, '#666666', line('#2a2a2a'))
  + svgText(135, 224, 7, '#222222', t({ lv: 'NEŠAUT', en: 'DO NOT SHOOT' }));

// ---------- Numurēti apļi ----------
const DOTS = [[105, 74], [55, 121], [105, 121], [155, 121], [55, 168], [105, 168], [155, 168], [55, 215], [105, 215], [155, 215]];
const dots = () => DOTS.map(([x, y], i) => svgCircle(x, y, 20, '#b4b4b4', line('#222222', 1.4)) + svgCircle(x, y, 7, '#8a8a8a') + svgText(x, y - 13, 7, '#1c1c1c', i + 1)).join('');

// ---------- Sektori ----------
const SECTORS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const BOARD = { bull: 7, outer: 15, t0: 46, t1: 55, d0: 71, d1: 80 };
const at = (r, deg) => [f(CX + r * Math.sin((deg * Math.PI) / 180)), f(CY - r * Math.cos((deg * Math.PI) / 180))];
const sector = (i, r0, r1) => {
  const from = i * 18 - 9;
  const arc = (r) => [0, 6, 12, 18].map((d) => at(r, from + d));
  return r0 ? [...arc(r1), ...arc(r0).reverse()] : [[CX, CY], ...arc(r1)];
};
const board = () => SECTORS.map((value, i) => {
  const [dark, ring] = i % 2 ? ['#a9a9a9', '#8a8a8a'] : ['#7c7c7c', '#4e4e4e'];
  return svgPoly(sector(i, 0, BOARD.d1), dark, line('#2a2a2a', 0.35))
    + svgPoly(sector(i, BOARD.t0, BOARD.t1), ring, line('#2a2a2a', 0.35)) + svgPoly(sector(i, BOARD.d0, BOARD.d1), ring, line('#2a2a2a', 0.35))
    + svgText(...at(87, i * 18), 8, '#111111', value);
}).join('') + svgCircle(CX, CY, BOARD.outer, '#8f8f8f', line('#222222', 0.6)) + svgCircle(CX, CY, BOARD.bull, '#4a4a4a', line('#222222', 0.6));

const boardZones = () => [
  circle('bull', CX, CY, BOARD.bull, { score: 50, label: '50' }),
  circle('outer-bull', CX, CY, BOARD.outer, { score: 25, label: '25' }),
  ...SECTORS.flatMap((value, i) => [
    poly(`d${value}`, sector(i, BOARD.d0, BOARD.d1), { score: value * 2, label: `2×${value}`, number: value }),
    poly(`t${value}`, sector(i, BOARD.t0, BOARD.t1), { score: value * 3, label: `3×${value}`, number: value }),
    poly(`s${value}`, sector(i, 0, BOARD.d1), { score: value, label: `${value}`, number: value })
  ])
];

// ---------- Figūras un cipari ----------
const PLACES = [[66, 72], [105, 72], [144, 72], [33, 112], [81, 112], [129, 112], [177, 112], [33, 152], [81, 152], [129, 152], [177, 152], [33, 192], [81, 192], [129, 192], [177, 192], [66, 229], [105, 229], [144, 229]];
// Katra figūra ar katru ciparu gaišā un tumšā tonī; secība izkaisīta, lai jāmeklē.
const MIX = [0, 11, 14, 7, 16, 3, 9, 4, 13, 2, 17, 6, 12, 1, 8, 15, 5, 10];
const SHAPES = PLACES.map(([x, y], i) => {
  const n = MIX[i];
  return { x, y, kind: ['circle', 'square', 'hexagon'][n % 3], number: (Math.floor(n / 3) % 3) + 1, color: n < 9 ? 'light' : 'dark' };
});
const hexagon = (x, y, r) => [[x - r, y], [x - r / 2, y - r * 0.87], [x + r / 2, y - r * 0.87], [x + r, y], [x + r / 2, y + r * 0.87], [x - r / 2, y + r * 0.87]].map(([a, b]) => [f(a), f(b)]);
const shapes = () => SHAPES.map((s) => {
  const fill = s.color === 'dark' ? '#565656' : '#b2b2b2';
  const body = s.kind === 'circle' ? svgCircle(s.x, s.y, 16, fill, line('#1f1f1f', 0.7))
    : s.kind === 'square' ? svgRect(s.x - 14, s.y - 14, 28, 28, fill, line('#1f1f1f', 0.7))
      : svgPoly(hexagon(s.x, s.y, 17.5), fill, line('#1f1f1f', 0.7));
  return body + svgText(s.x, s.y, 15, s.color === 'dark' ? '#ededed' : '#111111', s.number);
}).join('');
const shapeZones = () => SHAPES.map((s, i) => {
  const more = { score: 1, label: `${s.number}`, kind: s.kind, color: s.color, number: s.number };
  const id = `shape-${i + 1}`;
  if (s.kind === 'circle') return circle(id, s.x, s.y, 16, more);
  return s.kind === 'square' ? rect(id, s.x - 14, s.y - 14, 28, 28, more) : poly(id, hexagon(s.x, s.y, 17.5), more);
});

// ---------- Vadības lapa ----------
// hits: cik trāpījumu pogai vajag (Iestatījumi).
const control = (t, hits = 2) => svgRect(22, 70, 80, 166, '#a6a6a6', `rx="4" ${line('#1f1f1f', 1)}`) + svgRect(108, 70, 80, 166, '#a6a6a6', `rx="4" ${line('#1f1f1f', 1)}`)
  + svgText(62, 138, 13, '#0d0d0d', t({ lv: 'SĀKT', en: 'START' })) + svgText(62, 168, 13, '#0d0d0d', t({ lv: 'APTURĒT', en: 'STOP' }))
  + svgText(148, 153, 12, '#0d0d0d', t({ lv: 'NOTĪRĪT', en: 'CLEAR' }))
  + [62, 148].map((x) => svgText(x, 222, 9, '#0d0d0d', t({ lv: `TRĀPI ${hits}×`, en: `HIT ${hits}×` }))).join('');

export const SHEETS = [
  { id: 'rings', scoring: 'rings', name: text('Gredzenu mērķis', 'Ring target'), about: text('Precizitāte: 10 gredzeni. Noklusējuma mērķis.', 'Precision: 10 rings. The default target.'), art: rings, zones: [] },
  { id: 'silhouette-rings', scoring: 'rings', name: text('Siluets ar gredzeniem', 'Silhouette with rings'), about: text('Auguma siluets, punktus skaita pēc gredzeniem.', 'Torso silhouette scored by the rings.'), art: ringSilhouette, zones: [] },
  { id: 'silhouette-zones', scoring: 'zones', name: text('Siluets ar A, C, D zonām', 'Silhouette with A, C, D zones'), about: text('Galva un rumpis ar trim vērtības zonām.', 'Head and torso with three value zones.'), art: zoneSilhouette,
    zones: [rect('head-a', 90, 72, 30, 16, { score: 5, label: 'A' }), poly('head', HEAD, { score: 3, label: 'C' }), rect('a', 83, 130, 44, 74, { score: 5, label: 'A' }), poly('c', MIDDLE, { score: 3, label: 'C' }), poly('d', OUTER, { score: 1, label: 'D' })] },
  { id: 'silhouette-circles', scoring: 'zones', name: text('Siluets ar apļiem', 'Silhouette with circles'), about: text('Aplis galvā un krūtīs, pakāpeniskas zonas.', 'A circle on head and chest, stepped zones.'), art: circleSilhouette,
    zones: [circle('head', CX, 80, 15, { score: 5, label: '5' }), circle('chest', CX, 152, 34, { score: 5, label: '5' }), poly('head-box', T_HEAD, { score: 3, label: '3' }), poly('middle', T_MIDDLE, { score: 3, label: '3' }), poly('outer', T_OUTER, { score: 1, label: '1' })] },
  { id: 'qualification', scoring: 'zones', name: text('Kvalifikācijas siluets', 'Qualification silhouette'), about: text('Galvas un vidus lodziņš ieskaites vingrinājumiem.', 'Head box and centre box for test drills.'), art: qualification,
    zones: [rect('head', 87, 64, 36, 32, { score: 5, label: '5' }), rect('centre', 82, 142, 46, 74, { score: 5, label: '5' }), poly('body', QUAL, { score: 2, label: '2' })] },
  { id: 'hostage', scoring: 'zones', name: text('Ķīlnieks', 'Hostage'), about: text('Trāpi tikai tumšajā figūrā; gaišā ir aizliegta.', 'Hit only the dark figure; the light one is off limits.'), art: hostage,
    aim: [circle('head', 80, 97, 27), poly('body', ATTACKER)],
    zones: [poly('arm', ARM, { score: 1, label: '1' }), circle('hostage-head', 132, 111, 25, { score: 0, noShoot: true }), poly('hostage-body', VICTIM, { score: 0, noShoot: true }),
      circle('head-centre', 80, 97, 13, { score: 5, label: '5' }), circle('head', 80, 97, 27, { score: 3, label: '3' }), circle('shoulder', 68, 160, 17, { score: 5, label: '5' }), poly('body', AGGRESSOR, { score: 2, label: '2' })] },
  { id: 'dots', scoring: 'zones', name: text('Desmit apļi', 'Ten dots'), about: text('Numurēti apļi sērijām pa vienam.', 'Numbered dots for one-by-one series.'), art: dots,
    zones: DOTS.map(([x, y], i) => circle(`dot-${i + 1}`, x, y, 20, { score: 1, label: `${i + 1}`, number: i + 1 })) },
  { id: 'sectors', scoring: 'zones', name: text('Sektoru mērķis', 'Sector board'), about: text('20 sektori ar dubulto un trīskāršo joslu.', '20 sectors with double and triple bands.'), art: board, zones: boardZones() },
  { id: 'shapes', scoring: 'zones', name: text('Figūras un cipari', 'Shapes and numbers'), about: text('Meklē un trāpi: figūra, tonis, cipars.', 'Find and hit: shape, shade, number.'), art: shapes, zones: shapeZones() },
  { id: 'control', scoring: 'control', name: text('Vadības lapa', 'Control sheet'), about: text('Ar lāzeru sāk, aptur un notīra treniņu.', 'Start, stop and clear the training with the laser.'), art: control,
    zones: [rect('start-stop', 22, 70, 80, 166, {}), rect('clear', 108, 70, 80, 166, {})] }
];

export const sheetById = (id) => SHEETS.find((s) => s.id === id) || SHEETS[0];

// Lapas id ir pastāvīgs: vingrinājumi to nosauc, lai paņemtu zonas. Divas lapas ar vienu id nav atļautas.
const doubled = SHEETS.map((s) => s.id).filter((id, i, all) => all.indexOf(id) !== i);
if (doubled.length) throw new Error(`Duplicate sheet id: ${doubled.join(', ')}`);
