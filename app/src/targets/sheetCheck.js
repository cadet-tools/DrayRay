// Kura drukas lapa ir kameras priekšā. Stūra kodi pasaka tikai mērķa numuru, ne zīmējumu, tāpēc iztaisnotu kameras attēlu
// salīdzina ar visu lapu zīmējumiem. Tikai brīdina: uztveršanu un punktus tas nemaina.
import { TARGET_CONFIG } from '../config.js';
import { applyHomography } from '../homography.js';
import { SHEETS } from './catalog.js';
import { kindOf } from './codes.js';
import { sheetImage } from './picture.js';

const A = TARGET_CONFIG.targetAspect;
const NX = 48, NY = Math.round(NX * A);
// Zīmējuma laukums bez stūra kodiem, logotipa un uzrakstiem (v robežas mērķa platuma daļās).
const V0 = 0.225, V1 = A - 0.225;
const BLUR = 9;          // apkārtnes rādiuss šūnās: noņem ēnas un nevienmērīgu gaismu
const FRAME_MAX = 960;   // kadra platums salīdzināšanai
export const MIN_MATCH = 0.45, MIN_LEAD = 0.12;

const row0 = Math.ceil((V0 / A) * NY), row1 = Math.floor((V1 / A) * NY);
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const luma = (d, i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;

// Lokāli izlīdzināts zīmējums ar vidējo 0 un garumu 1; null, ja attēlā nav, ko salīdzināt.
export function normal(gray, w, h) {
  const sum = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) for (let x = 0, line = 0; x < w; x++) { line += gray[y * w + x]; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + line; }
  const out = new Float32Array(w * h);
  let mean = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - BLUR), x1 = Math.min(w, x + BLUR + 1), y0 = Math.max(0, y - BLUR), y1 = Math.min(h, y + BLUR + 1);
    const around = (sum[y1 * (w + 1) + x1] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0] + sum[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    out[y * w + x] = gray[y * w + x] - around;
    mean += out[y * w + x];
  }
  mean /= out.length;
  let size = 0;
  for (let i = 0; i < out.length; i++) { out[i] -= mean; size += out[i] ** 2; }
  size = Math.sqrt(size);
  if (size / Math.sqrt(out.length) < 2) return null;
  for (let i = 0; i < out.length; i++) out[i] /= size;
  return out;
}

const arts = new Map();
function artOf(sheet) {
  const image = sheetImage(sheet);
  if (!image.complete || !image.naturalWidth) return null;
  if (!arts.has(image)) {
    const c = canvasOf(NX, NY), g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(image, 0, 0, NX, NY);
    const d = g.getImageData(0, row0, NX, row1 - row0).data;
    arts.set(image, normal(Float32Array.from({ length: d.length / 4 }, (_, i) => luma(d, i * 4)), NX, row1 - row0));
  }
  return arts.get(image);
}

let frame = null;
// Atgriež [{ id, score }] no līdzīgākās lapas; null, ja kadru vēl nevar salīdzināt.
export function likeness(video, Hinv) {
  if (!Hinv || !video?.videoWidth) return null;
  const candidates = SHEETS.map((s) => ({ id: s.id, art: artOf(s) }));
  if (candidates.some((c) => !c.art)) return null;
  const k = Math.min(1, FRAME_MAX / video.videoWidth), w = Math.round(video.videoWidth * k), h = Math.round(video.videoHeight * k);
  frame ||= canvasOf(w, h);
  if (frame.width !== w || frame.height !== h) { frame.width = w; frame.height = h; }
  const g = frame.getContext('2d', { willReadFrequently: true });
  g.drawImage(video, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, rows = row1 - row0, gray = new Float32Array(NX * rows);
  // Katrā šūnā vidējais no 3 × 3 punktiem.
  for (let y = 0; y < rows; y++) for (let x = 0; x < NX; x++) {
    let sum = 0;
    for (let n = 0; n < 9; n++) {
      const p = applyHomography(Hinv, (x + ((n % 3) + 0.5) / 3) / NX, ((y + row0 + (Math.floor(n / 3) + 0.5) / 3) / NY) * A);
      const px = Math.floor(p.x * w), py = Math.floor(p.y * h);
      if (px < 0 || py < 0 || px >= w || py >= h) return null; // lapa kadrā nav vesela
      sum += luma(d, (py * w + px) * 4);
    }
    gray[y * NX + x] = sum / 9;
  }
  const seen = normal(gray, NX, rows);
  if (!seen) return null;
  return candidates.map(({ id, art }) => ({ id, score: art.reduce((s, v, i) => s + v * seen[i], 0) })).sort((a, b) => b.score - a.score);
}

// Veida koda vieta uz lapas (sheet.js KIND_AT) mērķa koordinātēs un puse no tā malas.
const KIND_U = 0.5, KIND_HALF = TARGET_CONFIG.markerSizeMm / 2 / TARGET_CONFIG.markerSpanXmm, KIND_V = A - KIND_HALF;

// Lapas veids pēc piektā koda; '' — koda nav (agrāk drukāta lapa) vai tas aizsegts.
function kindAt(kinds, Hinv) {
  if (!kinds?.length) return '';
  const at = applyHomography(Hinv, KIND_U, KIND_V), edge = applyHomography(Hinv, KIND_U + KIND_HALF, KIND_V);
  const limit = Math.hypot(edge.x - at.x, edge.y - at.y);
  return kindOf(kinds.find((m) => Math.hypot(m.center.x - at.x, m.center.y - at.y) < limit)?.id);
}

// Kas par lapu šajā vietā: vispirms tās veida kods, bez tā zīmējums. Tāds pats saraksts kā likeness().
export function sheetAt(camera, Hinv) {
  const kind = Hinv && kindAt(camera.kinds, Hinv);
  if (!kind) return likeness(camera.video, Hinv);
  return SHEETS.map((s) => ({ id: s.id, score: s.id === kind ? 1 : 0 })).sort((a, b) => b.score - a.score);
}

// Veids, par kuru nav šaubu, vai ''.
export const sureKind = (list) => (list && list[0].score >= MIN_MATCH && list[0].score - list[1].score >= MIN_LEAD ? list[0].id : '');

// Zonu lapa šajā vietā; null — lapa ar gredzeniem; undefined — nav skaidrs.
export function zoneSheetAt(camera, Hinv) {
  const id = sureKind(sheetAt(camera, Hinv));
  const sheet = id ? SHEETS.find((s) => s.id === id) : undefined;
  return sheet && (sheet.scoring === 'zones' ? sheet : null);
}

// Citas lapas id, ja tā pārliecinoši līdzīgāka par visām derīgajām; '' — viss kārtībā vai nav pārliecības.
export function wrongSheet(list, wanted) {
  if (!list?.length) return '';
  const best = list[0], right = Math.max(...list.filter((x) => wanted.includes(x.id)).map((x) => x.score));
  return !wanted.includes(best.id) && best.score >= MIN_MATCH && best.score - right >= MIN_LEAD ? best.id : '';
}
