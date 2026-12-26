// Šaušanas kļūdu analīze pēc trāpījumu grupas. Tikai lasa trāpījumus (u, v); uztveršanu un punktus nemaina.
// Iemesli ir iespējami, nevis droši: to pašu grupu var radīt arī tēmēkļu vai kameras nobīde.
// Sliekšņi ir gredzena platumos un nav pārbaudīti praksē.
export const MIN_SHOTS = 3;
const SURE_SHOTS = 5;      // ar mazāk šāvieniem secinājums ir sākotnējs
const OFFSET = 1.5;        // grupas centrs tālāk no mērķa centra
const TIGHT = 1.3;         // vidējais attālums no grupas centra
const SCATTERED = 2.5;     // tik tālu cits no cita: trāpījumi nav grupēti
const DRIFT = 2;           // grupas pārvietošanās no sērijas sākuma uz beigām
const FAST_S = 1;          // vidējais laiks starp šāvieniem
const AFTER = 1.5;         // kustība uzreiz pēc šāviena (trase)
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
  const to = (s) => ({ x: (s.u - 0.5) / ringStep, y: (s.v - targetAspect / 2) / ringStep });
  const valid = shots.filter((s) => Number.isFinite(s.u) && Number.isFinite(s.v));
  const all = valid.map(to);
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

  // Vairāk ziņu nekā tikai grupas forma: secība, laiks starp šāvieniem un kustība pēc šāviena.
  const seen = [];
  const half = Math.floor(all.length / 2);
  if (all.length >= 6) {
    const a1 = all.slice(0, half), a2 = all.slice(-half);
    const first = centre(a1), last = centre(a2);
    const inside = (list, m) => mean(list.map((p) => Math.hypot(p.x - m.x, p.y - m.y)));
    const moved2 = Math.hypot(last.x - first.x, last.y - first.y);
    // Pārbīdei jābūt lielākai par pašu grupiņu izkliedi, citādi tā ir nejaušība.
    if (moved2 > DRIFT && moved2 > inside(a1, first) + inside(a2, last)) seen.push(last.y - first.y > Math.abs(last.x - first.x) ? 'sinking' : 'drift');
  }
  const gaps = valid.slice(1).map((s) => s.time).filter((x) => x > 0);
  if (gaps.length >= 2 && median(gaps) < FAST_S && shape !== 'tight') seen.push('fast');
  const moved = valid.filter((s) => s.trace?.length > 1).map((s) => {
    const from = to(s.trace[0]), end = to(s.trace[s.trace.length - 1]);
    return Math.hypot(end.x - from.x, end.y - from.y);
  });
  if (moved.length >= 2 && median(moved) > AFTER) seen.push('after');

  let causes = [];
  if (shape === 'scattered') causes = ['focus', 'stance', 'breath', 'finger'];
  else {
    if (off) causes.push(...BY_SECTOR[mirrored]);
    if (shape === 'horizontal') causes.push('cant', 'frontsight');
    if (shape === 'vertical') causes.push('breath', 'eye');
    if (off && shape === 'tight') causes.push('forced');
  }
  if (seen.includes('sinking')) causes.push('support');
  if (seen.includes('drift')) causes.push('stance');
  if (seen.includes('fast')) causes.push('anticipate');
  if (seen.includes('after')) causes.push('follow');
  if (off && shape !== 'scattered') causes.push('sights');
  return {
    state: 'ok', count: all.length, early: all.length < SURE_SHOTS, outliers: all.length - pts.length,
    shape, sector, offset: Math.hypot(c.x, c.y), spread, centre: c, causes: [...new Set(causes)], seen
  };
}
