// Apmācības zīmējumi: pašu veidoti SVG, bez svešiem attēliem. Teksta zīmējumos nav, lai nevajadzētu tulkot.
const INK = 'url(#a-metal)', DARK = 'url(#a-steel)', CUT = '#0a0d0e';
const lin = (id, stops, dir = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const DEFS = `<defs>${lin('a-metal', [[0, '#f6f8f7'], [0.5, '#c3ccca'], [1, '#7f8c8f']])}${lin('a-steel', [[0, '#aab5b7'], [1, '#4a585b']])}
${lin('a-near', [[0, '#93a7ad'], [1, '#3f5056']], 'gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="350"')}${lin('a-far', [[0, '#4d6067'], [1, '#232e33']], 'gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="350"')}
${lin('a-arm', [[0, '#c3d0d3'], [1, '#6b7d81']], 'gradientUnits="userSpaceOnUse" x1="0" y1="140" x2="0" y2="250"')}
${rad('a-red', [[0, '#e10600', 0.55], [1, '#e10600', 0]])}${rad('a-green', [[0, '#35c486', 0.6], [1, '#35c486', 0]])}</defs>`;
// Fona režģis un tēmēkļa loks: vienots zīmējumu rāmis.
const grid = (w, h, x = 0, y = 0) => `<g stroke="#f3f4f0" stroke-opacity=".05">${Array.from({ length: Math.ceil(w / 28) }, (_, i) => `<path d="M${x + i * 28 + 14} ${y}v${h}"/>`).join('')}${Array.from({ length: Math.ceil(h / 28) }, (_, i) => `<path d="M${x} ${y + i * 28 + 14}h${w}"/>`).join('')}</g>`;

// Karabīne no sāna, stobrs pa labi. Koordinātes 600 x 200.
const CARBINE = `
<path fill="${DARK}" d="M14 58 L44 54 L120 60 L150 62 L150 92 L112 96 L60 128 Q52 134 40 132 L18 128 Q12 126 12 118 Z"/>
<path fill="${CUT}" d="M46 86 L96 80 L100 88 L52 112 Z"/>
<rect x="148" y="66" width="42" height="20" fill="${DARK}"/>
<path fill="${INK}" d="M186 56 L326 56 L332 62 L332 98 L292 102 L286 114 L206 114 L196 102 L186 98 Z"/>
<path fill="${DARK}" d="M205 108 L238 108 L222 166 Q219 176 208 174 L190 170 Q182 167 186 157 Z"/>
<path fill="none" stroke="${INK}" stroke-width="5" d="M236 112 Q240 138 262 138 L276 134 L278 114"/>
<path fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" d="M250 114 Q251 126 259 130"/>
<path fill="${DARK}" d="M282 108 L320 104 Q322 146 344 180 L308 192 Q284 152 282 108 Z"/>
<path fill="${INK}" d="M332 62 L462 62 L470 70 L470 90 L462 98 L332 98 Z"/>
<g fill="${CUT}"><rect x="346" y="72" width="20" height="9" rx="4"/><rect x="376" y="72" width="20" height="9" rx="4"/><rect x="406" y="72" width="20" height="9" rx="4"/><rect x="436" y="72" width="20" height="9" rx="4"/></g>
<rect x="470" y="74" width="86" height="11" fill="${DARK}"/>
<rect x="556" y="70" width="30" height="19" rx="2" fill="${INK}"/>
<path fill="${DARK}" d="M488 74 L497 34 L505 34 L512 74 Z"/>
<rect x="196" y="48" width="272" height="8" fill="${DARK}"/>
<path fill="${INK}" d="M206 48 L212 30 L232 30 L236 48 Z"/>`;

export const carbine = () => `<svg viewBox="0 0 600 240" aria-hidden="true">${DEFS}${grid(600, 240)}
<ellipse cx="300" cy="120" rx="290" ry="110" fill="url(#a-red)" opacity=".6"/>
<g fill="none" stroke="#e10600" stroke-opacity=".55" stroke-width="1.5"><circle cx="300" cy="120" r="108" stroke-dasharray="90 80"/><circle cx="300" cy="120" r="94" stroke-opacity=".25"/></g>
<g transform="translate(0 20)" style="filter:drop-shadow(0 10px 8px #000a)">${CARBINE}</g>
<path stroke="#ff6257" stroke-width="2" d="M590 99.5H600" style="filter:drop-shadow(0 0 6px #e10600)"/></svg>`;

const limb = (d, width, colour) => `<path d="${d}" fill="none" stroke="#0a0d0e" stroke-width="${width + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const NEAR = 'url(#a-near)', FAR = 'url(#a-far)', BODY = 'url(#a-near)';

// Septiņi pozīcijas elementi (tādā secībā, kā aprakstā) zīmējuma koordinātēs.
export const STANCE_POINTS = [[322, 150], [184, 148], [256, 170], [204, 224], [268, 236], [222, 128], [132, 258]];

// Šaušana no ceļa: aizmugurējais celis zemē, atbalsta rokas elkonis pie priekšējā ceļa.
export function kneeling(done = 0, active = -1) {
  const marks = STANCE_POINTS.map(([x, y], i) => {
    const on = i < done;
    return `<g data-point="${i}"><circle cx="${x}" cy="${y}" r="24" fill="url(#a-${on ? 'green' : 'red'})"/><circle cx="${x}" cy="${y}" r="${i === active ? 15 : 12}" fill="${on ? '#35c486' : '#e10600'}" stroke="#fff" stroke-opacity=".85" stroke-width="1.5"/><text x="${x}" y="${y + 5}" font-size="14" font-family="Oswald,sans-serif" text-anchor="middle" fill="${on ? '#04140d' : '#fff'}">${i + 1}</text></g>`;
  }).join('');
  return `<svg viewBox="40 80 380 280" aria-hidden="true">
${DEFS}${grid(380, 280, 40, 80)}
<circle cx="215" cy="210" r="132" fill="none" stroke="#e10600" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="70 46"/>
<ellipse cx="190" cy="342" rx="160" ry="11" fill="#000" opacity=".55"/><path d="M50 348H410" stroke="#e10600" stroke-opacity=".5" stroke-width="1.5"/>
${limb('M150 258 L268 244', 36, FAR)}${limb('M268 246 L270 326', 27, FAR)}${limb('M262 336 L304 336', 18, FAR)}

${limb('M148 260 L178 326', 38, NEAR)}${limb('M176 330 L92 326', 27, NEAR)}${limb('M90 320 L74 340', 17, NEAR)}
<path stroke="#0a0d0e" stroke-width="4" fill="${BODY}" d="M168 142 Q196 130 214 156 Q222 186 196 222 L170 276 Q146 290 126 272 Q118 254 132 232 L152 176 Q156 150 168 142 Z"/>
<circle cx="214" cy="120" r="26" fill="${NEAR}" stroke="#0a0d0e" stroke-width="3"/>
<path fill="${FAR}" d="M186 116 Q188 90 216 90 Q242 92 243 114 Z"/>
<g transform="translate(174 114.3) scale(.37)">${CARBINE}</g>
${limb('M204 168 L266 230 L320 160', 21, 'url(#a-arm)')}
<circle cx="256" cy="166" r="11" fill="${NEAR}"/>
${limb('M186 166 L204 220 L250 170', 23, NEAR)}
<circle cx="321" cy="152" r="11" fill="${NEAR}"/>
${marks}</svg>`;
}

// Mēlīte: plauksta cimdā uz roktura, rādītājpirksts uz mēlītes. Sarkanais punkts ir saskares vieta.
export function finger(at) {
  const tip = { tip: 133, pad: 147, deep: 170 }[at];
  return `<svg viewBox="0 0 210 160" aria-hidden="true">${DEFS}
<path fill="url(#a-steel)" d="M12 9H202V29H188L180 39H21Z"/>
<rect x="58" y="16" width="106" height="5" rx="2.5" fill="#162022"/>
<path fill="#435257" d="M55 39H102L85 154L36 145Z"/>
<path fill="none" stroke="#859698" stroke-width="6" d="M95 97H142Q177 97 180 38"/>
<path fill="none" stroke="#f3f4f0" stroke-width="7" stroke-linecap="round" d="M128 40Q122 65 134 82"/>
<g stroke="#402e29" stroke-linejoin="round" stroke-width="1.7">
  <path fill="#c38f71" d="M3 83Q16 66 29 59Q43 48 62 52L91 56L80 139Q64 149 42 143L22 135L3 132"/>
  <path fill="#e1ae8d" d="M35 80Q49 77 63 82L99 87C111 89 108 105 97 105L86 104C101 106 101 122 90 124L81 123C94 127 89 143 77 142L45 137Q34 134 38 122Q30 113 37 102Q26 93 35 80Z"/>
  <path fill="none" stroke="#976349" d="M37 102Q47 98 86 104M38 122Q48 118 81 123"/>
  <path fill="#edbc9c" d="M17 76C31 51 46 48 67 52L96 56L${tip-11} 55C${tip+4} 55 ${tip+4} 76 ${tip-10} 77L91 78Q77 76 64 77Q43 77 31 91"/>
  <path fill="none" stroke="#b57f61" stroke-width="1.5" d="M64 54Q59 59 61 63M${tip-31} 57q-3 5 -1 9M65 85l-1 7M62 105l-1 7M58 124l-1 6"/>
</g>
<circle cx="126" cy="66" r="11" fill="url(#a-red)"/><circle cx="126" cy="66" r="5" fill="#e10600" stroke="#fff" stroke-width="1.5"/></svg>`;
}

// Tēmēkļu savietošana, kā materiālā: apaļais mērķeklis, grauds ar sargiem, grauda augša centrā.
// Ass ir grauds; mērķis un mērķeklis nedaudz izplūduši. dx, dy = grauda nobīde no pareizās vietas.
export function sights(dx = 0, dy = 0) {
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
<defs>${rad('s-sky', [[0, '#ffffff'], [0.75, '#cfd6d2'], [1, '#8d999b']])}${rad('s-bull', [[0, '#566870'], [1, '#222c30']])}${lin('s-post', [[0, '#ff5a4f'], [1, '#b30500']])}</defs>
<circle cx="100" cy="100" r="96" fill="none" stroke="#e10600" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="40 35"/>
<circle cx="100" cy="100" r="88" fill="url(#s-sky)"/>
<g style="filter:blur(1.8px)"><circle cx="100" cy="100" r="34" fill="url(#s-bull)"/><circle cx="100" cy="100" r="50" fill="none" stroke="#8d999b" stroke-opacity=".6" stroke-width="2"/><circle cx="100" cy="100" r="86" fill="none" stroke="#10161a" stroke-width="16"/></g>
<path stroke="#566870" stroke-width="1.6" stroke-dasharray="6 5" d="M100 16 V184 M16 100 H184"/>
<g transform="translate(${dx} ${dy})">
<path fill="none" stroke="#050708" stroke-width="7" stroke-linecap="round" d="M78 142 Q76 114 56 98 M122 142 Q124 114 144 98"/>
<path fill="#050708" d="M74 138 H126 V186 H74 Z"/>
<rect x="92" y="100" width="16" height="40" rx="2" fill="url(#s-post)" style="filter:drop-shadow(0 0 5px #e10600)"/></g></svg>`;
}

// Elpošanas līkne: ierasta, ērta elpošana un fonā (raustīti) maksimālā ieelpa un izelpa.
// Pauze ir ērtas, nevis maksimālas izelpas līmenī. Skaidrojumi ir sarakstā zem zīmējuma.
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

// Dominējošā acs: skats ar izstieptām rokām. Rokas veido trijstūri, tālumā priekšmets (mērķis).
export function eyeView() {
  const hand = (side) => `<g transform="${side < 0 ? '' : 'translate(360 0) scale(-1 1)'}">
<path fill="url(#a-near)" stroke="#0a0d0e" stroke-width="3" stroke-linejoin="round" d="M40 222 C52 182 70 158 100 140 L168 66 Q178 56 186 64 Q190 72 182 82 L140 136 L188 168 Q196 176 188 184 Q180 190 170 184 L130 166 C118 182 112 202 108 222 Z"/>
<path fill="none" stroke="#0a0d0e" stroke-opacity=".6" stroke-width="2" d="M112 146 q14 8 22 22 M96 158 q16 8 24 24"/></g>`;
  return `<svg viewBox="0 0 360 220" aria-hidden="true">${DEFS}${grid(360, 220)}
<g class="eye-object"><circle cx="180" cy="118" r="26" fill="#f3f4f0"/><circle cx="180" cy="118" r="17" fill="#e10600"/><circle cx="180" cy="118" r="8" fill="#f3f4f0"/><circle cx="180" cy="118" r="3" fill="#e10600"/></g>
${hand(-1)}${hand(1)}
<path class="eye-arrow" d="M168 30 H120 m0 0 l12 -9 m-12 9 l12 9" fill="none" stroke="#ffb020" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// Tas pats no augšas: skata līnija caur trijstūri iet no dominējošās acs.
export function eyeTop() {
  return `<svg viewBox="0 0 360 84" aria-hidden="true">${DEFS}
<g class="eye-l"><circle cx="34" cy="22" r="11" fill="#f3f4f0"/><circle cx="38" cy="22" r="5" fill="#1f9bff"/></g>
<g class="eye-r"><circle cx="34" cy="62" r="11" fill="#f3f4f0"/><circle cx="38" cy="62" r="5" fill="#1f9bff"/></g>
<path class="ray-l" d="M48 22 L322 42" stroke="#ffb020" stroke-width="2" stroke-dasharray="6 5" fill="none"/>
<path class="ray-r" d="M48 62 L322 42" stroke="#35c486" stroke-width="3" fill="none"/>
<path d="M186 26 V44 M186 58 V74" stroke="#93a7ad" stroke-width="7" stroke-linecap="round"/>
<circle cx="326" cy="42" r="13" fill="#f3f4f0"/><circle cx="326" cy="42" r="6" fill="#e10600"/></svg>`;
}

// Mēlīte sprūda lokā: 0 miera stāvoklis, 1 brīvgājiena beigas, 2 šāviens. Atzīmes zem tās rāda abas fāzes.
export const TRIGGER_SWING = { slack: 40, shot: 112 }; // cik mēlītes gals pārvietojas (zīmējuma vienības)
export function trigger() {
  const blade = 'M232 30 C246 74 244 126 262 168 L276 172 C284 172 286 166 282 160 C266 124 266 74 268 30 Z';
  const ghost = (dx, label) => `<path class="trg-ghost ${label}" transform="skewX(0)" d="M232 30 C${246 - dx * 0.35} 74 ${244 - dx * 0.75} 126 ${262 - dx} 168 L${276 - dx} 172 C${284 - dx} 172 ${286 - dx} 166 ${282 - dx} 160 C${266 - dx * 0.75} 124 ${266 - dx * 0.3} 74 268 30 Z" fill="none" stroke="#93a7ad" stroke-width="2" stroke-dasharray="6 5"/>`;
  const x0 = 270, x1 = x0 - TRIGGER_SWING.slack, x2 = x0 - TRIGGER_SWING.shot;
  return `<svg viewBox="32 0 406 268" aria-hidden="true">${DEFS}
<path d="M46 30 H427 V6 H46 Z" fill="url(#a-steel)"/>
<path d="M421 30 V143 Q421 213 353 213 H164 Q65 213 65 112 V30" fill="none" stroke="#46575b" stroke-width="13" stroke-linecap="round"/>
<path d="M421 30 V143 Q421 213 353 213 H164 Q65 213 65 112 V30" fill="none" stroke="#aab9bc" stroke-width="4" stroke-linecap="round"/>
${ghost(TRIGGER_SWING.slack, 'one')}${ghost(TRIGGER_SWING.shot, 'two')}
<path class="trg-blade" d="${blade}" fill="url(#a-metal)" stroke="#0a0d0e" stroke-width="3"/>
<g stroke="#35c486" stroke-width="4" stroke-linecap="round" fill="none"><path d="M${x0 - 3} 184 H${x1 + 3}"/><path d="M${x1 - 5} 184 H${x2 + 3}"/></g>
<g font-family="Oswald,sans-serif" font-size="20" fill="#f3f4f0" text-anchor="middle"><text class="trg-no one" x="${(x0 + x1) / 2}" y="251">1</text><text class="trg-no two" x="${(x1 + x2) / 2}" y="251">2</text></g>
<circle class="trg-flash" cx="${x2}" cy="120" r="34" fill="url(#a-red)"/></svg>`;
}

// Stāvus un guļus: tie paši septiņi elementi un tā pati karabīne.
const POSES = {
  standing: {
    points: [[342, 148], [204, 142], [277, 164], [222, 207], [277, 212], [243, 131], [190, 228]],
    far: [['M192 224 L228 278 L250 328', 28], ['M250 334 L286 334', 18]],
    near: [['M182 224 L166 280 L150 328', 30], ['M148 334 L184 334', 18], ['M190 220 L206 152', 52]],
    head: [234, 114, 24], rifle: 'translate(196 113) scale(.36)',
    arms: [['M214 156 L276 212 L338 150', 'url(#a-arm)'], ['M206 154 L222 207 L272 166', NEAR]]
  },
  prone: {
    points: [[366, 278], [256, 274], [316, 292], [282, 332], [340, 332], [291, 260], [160, 316]],
    far: [['M160 314 L106 322 L58 318', 24]],
    near: [['M150 322 L96 332 L48 334', 24], ['M160 318 L250 284', 46]],
    head: [278, 254, 22], rifle: 'translate(256.6 251.7) scale(.27)',
    arms: [['M254 282 L340 332 L366 280', 'url(#a-arm)'], ['M248 284 L282 332 L314 290', NEAR]]
  }
};
const marksOf = (points, done, active) => points.map(([x, y], i) => {
  const on = i < done;
  return `<g data-point="${i}"><circle cx="${x}" cy="${y}" r="21" fill="url(#a-${on ? 'green' : 'red'})"/><circle cx="${x}" cy="${y}" r="${i === active ? 14 : 11}" fill="${on ? '#35c486' : '#e10600'}" stroke="#fff" stroke-opacity=".85" stroke-width="1.5"/><text x="${x}" y="${y + 5}" font-size="13" font-family="Oswald,sans-serif" text-anchor="middle" fill="${on ? '#04140d' : '#fff'}">${i + 1}</text></g>`;
}).join('');

function figure(pose, done, active) {
  const [hx, hy, r] = pose.head;
  return `<svg viewBox="40 80 380 280" aria-hidden="true">${DEFS}${grid(380, 280, 40, 80)}
<ellipse cx="210" cy="344" rx="175" ry="10" fill="#000" opacity=".55"/><path d="M50 348H410" stroke="#e10600" stroke-opacity=".5" stroke-width="1.5"/>
${pose.far.map(([d, w]) => limb(d, w, FAR)).join('')}${pose.near.map(([d, w]) => limb(d, w, NEAR)).join('')}
<circle cx="${hx}" cy="${hy}" r="${r}" fill="${NEAR}" stroke="#0a0d0e" stroke-width="3"/>
<path fill="url(#a-far)" d="M${hx - r - 2} ${hy - 4} Q${hx - r} ${hy - r - 6} ${hx} ${hy - r - 4} Q${hx + r} ${hy - r - 4} ${hx + r + 3} ${hy - 6} Z"/>
<g transform="${pose.rifle}">${CARBINE}</g>
${pose.arms.map(([d, colour]) => limb(d, 20, colour)).join('')}
${marksOf(pose.points, done, active)}</svg>`;
}
export const standing = (done = 0, active = -1) => figure(POSES.standing, done, active);
export const prone = (done = 0, active = -1) => figure(POSES.prone, done, active);
