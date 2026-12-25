// Šaušanas kļūdu analīze pēc trāpījumu grupas. Tikai lasa trāpījumus (u, v); uztveršanu un punktus nemaina.
// Iemesli ir iespējami, nevis droši: to pašu grupu var radīt arī tēmēkļu vai kameras nobīde.
// Sliekšņi ir gredzena platumos un nav pārbaudīti praksē.
export const MIN_SHOTS = 5;
const OFFSET = 1.5;        // grupas centrs tālāk no mērķa centra
const TIGHT = 1.3;         // vidējais attālums no grupas centra
const SCATTERED = 3;
const LONG = { min: 1.2, ratio: 2.2 }; // izstiepta grupa: garākās ass novirze un attiecība pret īsāko

// Virzieni shēmās ir labrocim; kreilim kreisā un labā puse mainās vietām.
const BY_SECTOR = {
  w: ['finger'],
  sw: ['shoulder'],
  s: ['support'],
  se: ['jerk'],
  ne: ['palm'],
  nw: ['follow', 'anticipate'],
  e: [],
  n: []
};
const SECTORS = ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'];

const mean = (list) => list.reduce((s, x) => s + x, 0) / list.length;
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const centre = (pts) => ({ x: mean(pts.map((p) => p.x)), y: mean(pts.map((p) => p.y)) });

// Atsevišķus tālu aizgājušus šāvienus (ne vairāk par vienu no astoņiem) grupas vērtējumā neņem.
function trim(pts) {
  const mid = { x: median(pts.map((p) => p.x)), y: median(pts.map((p) => p.y)) };
  const far = pts.map((p) => ({ p, d: Math.hypot(p.x - mid.x, p.y - mid.y) }));
  const limit = Math.max(SCATTERED, 3 * median(far.map((f) => f.d)));
  const out = new Set(far.filter((f) => f.d > limit).sort((a, b) => b.d - a.d).slice(0, Math.floor(pts.length / 8)).map((f) => f.p));
  return pts.filter((p) => !out.has(p));
}

// Galvenās asis: garākā un īsākā standartnovirze un garākās ass slīpums grādos (0 = horizontāli, 90 = vertikāli).
function axes(pts, c) {
  const xx = mean(pts.map((p) => (p.x - c.x) ** 2)), yy = mean(pts.map((p) => (p.y - c.y) ** 2));
  const xy = mean(pts.map((p) => (p.x - c.x) * (p.y - c.y)));
  const d = Math.hypot((xx - yy) / 2, xy), m = (xx + yy) / 2;
  return { long: Math.sqrt(m + d), short: Math.sqrt(Math.max(0, m - d)), angle: Math.abs(Math.atan2(2 * xy, xx - yy) / 2) * 180 / Math.PI };
}

export function analyseGroup(shots, { ringStep, targetAspect }, hand = 'right') {
  const all = shots.filter((s) => Number.isFinite(s.u) && Number.isFinite(s.v))
    .map((s) => ({ x: (s.u - 0.5) / ringStep, y: (s.v - targetAspect / 2) / ringStep }));
  if (all.length < MIN_SHOTS) return { state: 'few', count: all.length, need: MIN_SHOTS - all.length };
  const pts = trim(all);
  const c = centre(pts);
  const spread = mean(pts.map((p) => Math.hypot(p.x - c.x, p.y - c.y)));
  const a = axes(pts, c);
  const long = a.long >= LONG.min && a.long >= LONG.ratio * Math.max(a.short, 0.3);
  const shape = long && a.angle < 25 ? 'horizontal' : long && a.angle > 65 ? 'vertical'
    : spread <= TIGHT ? 'tight' : spread > SCATTERED && !long ? 'scattered' : 'normal';
  const off = Math.hypot(c.x, c.y) > OFFSET;
  const sector = off ? SECTORS[(Math.round(Math.atan2(-c.y, c.x) / (Math.PI / 4)) + 8) % 8] : null;
  const mirrored = hand === 'left' && sector ? SECTORS[(12 - SECTORS.indexOf(sector)) % 8] : sector;

  let causes = [];
  if (shape === 'scattered') causes = ['focus'];
  else {
    if (off && shape === 'tight') causes.push('same', 'forced');
    if (off) causes.push(...BY_SECTOR[mirrored]);
    if (shape === 'horizontal') causes.push('cant', 'frontsight');
    if (shape === 'vertical') causes.push('breath', 'eye');
    if (off) causes.push('sights');
  }
  return { state: 'ok', count: all.length, outliers: all.length - pts.length, shape, sector, causes };
}
