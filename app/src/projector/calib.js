// Kalibrēšana bez kodiem: logs pa vienam rāda gaišus apļus zināmās vietās, un kamera tos atrod,
// salīdzinot ar melnu ekrānu. Četri apļi dod attēla vietu kadrā, piektais (vidus) to pārbauda.
import { STAGE } from './game.js';
import { solveHomography, applyHomography } from '../homography.js';

export const CAL_POINTS = [
  { x: 170, y: 150 }, { x: STAGE.w - 170, y: 150 },
  { x: STAGE.w - 170, y: STAGE.h - 150 }, { x: 170, y: STAGE.h - 150 },
  { x: STAGE.w / 2, y: STAGE.h / 2 }
];
export const DISC_R = 80;
export const SETTLE_MS = 700;  // projektoram un kamerai jāparāda jaunais attēls

const MIN_RISE = 40;   // par cik aplim jābūt gaišākam par melno ekrānu
const MIN_PIXELS = 12;
const MAX_PART = 0.08; // lielāka izmaiņa nav aplis (piem., ieslēgta gaisma)
const MAX_ERROR = 30;  // vidus apļa pieļaujamā nobīde skatuves vienībās

// Spilgtums, zem kura ir 90 % kadra: pēc tā izvēlas ekspozīciju, kamēr ekrāns ir gaišs.
export function brightness({ data }) {
  const count = new Uint32Array(256);
  let n = 0;
  for (let p = 0; p < data.length; p += 16) { count[Math.max(data[p], data[p + 1], data[p + 2])]++; n++; }
  let v = 255;
  for (let above = 0; v > 0; v--) { above += count[v]; if (above >= n / 10) break; }
  return v;
}

export const GOOD_CONTRAST = 90;
const NEAR = 30;   // skatuves vienības: apmēram puse plāksnes rādiusa

// Pārbaudes šāvieni pa tiem pašiem pieciem punktiem: nobīde procentos no attēla platuma.
export function offsets(shots) {
  const d = shots.map((s, i) => Math.hypot(s.x - CAL_POINTS[i].x, s.y - CAL_POINTS[i].y));
  const max = Math.max(...d);
  return { avg: d.reduce((a, b) => a + b, 0) / d.length / STAGE.w * 100, max: max / STAGE.w * 100, near: max <= NEAR };
}
// Sarkanuma slieksnis no tukšā attēlā izmērītā trokšņa.
export const thresholdFor = (noise) => Math.max(35, Math.min(90, Math.round(noise * 1.5 + 25)));

// Lielākais laukums, kas kļuvis gaišāks: tā viduspunkts kadra koordinātēs 0..1 vai null.
export function findDisc(black, lit) {
  const { width: w, height: h, data } = lit;
  if (black.width !== w || black.height !== h) return null;
  const rise = new Int16Array(w * h);
  let max = 0;
  for (let i = 0, p = 0; i < rise.length; i++, p += 4) {
    rise[i] = (data[p] + data[p + 1] + data[p + 2] - black.data[p] - black.data[p + 1] - black.data[p + 2]) / 3;
    if (rise[i] > max) max = rise[i];
  }
  if (max < MIN_RISE) return null;
  const cut = Math.max(MIN_RISE, max * 0.5);
  const done = new Uint8Array(w * h);
  let best = null;
  for (let start = 0; start < rise.length; start++) {
    if (done[start] || rise[start] < cut) continue;
    done[start] = 1;
    const stack = [start];
    let sx = 0, sy = 0, size = 0;
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i - x) / w;
      sx += x; sy += y; size++;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < rise.length && !done[j] && rise[j] >= cut) { done[j] = 1; stack.push(j); }
      }
    }
    if (!best || size > best.size) best = { size, x: (sx / size + 0.5) / w, y: (sy / size + 0.5) / h };
  }
  return best && best.size >= MIN_PIXELS && best.size <= w * h * MAX_PART ? { x: best.x, y: best.y, rise: max } : null;
}

// found: pieci atrastie punkti. Atgriež homogrāfiju kadrs -> skatuve vai null, ja vidus nesakrīt.
export function solveCalibration(found) {
  try {
    const H = solveHomography(found.slice(0, 4), CAL_POINTS.slice(0, 4));
    const centre = applyHomography(H, found[4].x, found[4].y);
    return Math.hypot(centre.x - CAL_POINTS[4].x, centre.y - CAL_POINTS[4].y) <= MAX_ERROR ? H : null;
  } catch (_) {
    return null;
  }
}
