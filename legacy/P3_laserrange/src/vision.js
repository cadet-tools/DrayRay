// vision.js — ģeometrija un attēla apstrāde

export const RING = 0.045;   // gredzena solis (normalizēts, 1.0 = mērķa platums)
export const OUTER = 0.45;   // ārējā gredzena rādiuss

// 4 punktu homogrāfija: src -> dst, atgriež 9 skaitļu masīvu (h8=1)
export function solveH(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i], u = dst[i].x, v = dst[i].y;
    A.push([x, y, 1, 0, 0, 0, -x * u, -y * u]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -x * v, -y * v]); b.push(v);
  }
  const h = gauss(A, b);
  return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
}

function gauss(A, b) {
  const n = 8;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  return b.map((bi, i) => bi / A[i][i]);
}

export function applyH(H, x, y) {
  const w = H[6] * x + H[7] * y + H[8];
  return { x: (H[0] * x + H[1] * y + H[2]) / w, y: (H[3] * x + H[4] * y + H[5]) / w };
}

export function inv3(H) {
  const [a, b, c, d, e, f, g, h, i] = H;
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  return [
    (e * i - f * h) / det, (c * h - b * i) / det, (b * f - c * e) / det,
    (f * g - d * i) / det, (a * i - c * g) / det, (c * d - a * f) / det,
    (d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det];
}

export function scoreOf(u, v) {
  const r = Math.hypot(u - 0.5, v - 0.5);
  if (r > OUTER) return 0;
  return Math.max(0, Math.min(10, 10 - Math.floor(r / RING)));
}

// Lāzera centroīds noteiktā taisnstūrī (proc koordinātes). bbox: {x0,y0,x1,y1}
export function detectLaser(data, w, h, bbox, thr, colorMode, margin = 35) {
  const x0 = Math.max(0, bbox.x0 | 0), y0 = Math.max(0, bbox.y0 | 0);
  const x1 = Math.min(w, bbox.x1 | 0), y1 = Math.min(h, bbox.y1 | 0);
  let sx = 0, sy = 0, n = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * w + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
      const bright = r > g ? (r > b ? r : b) : (g > b ? g : b);
      if (bright < thr) continue;
      let hit = colorMode === 'any';
      if (colorMode === 'red') hit = (r - g > margin && r - b > margin);
      else if (colorMode === 'green') hit = (g - r > margin && g - b > margin);
      if (hit) { sx += x; sy += y; n++; }
    }
  }
  return n ? { x: sx / n, y: sy / n, n } : { n: 0 };
}

// Automātiska 4 stūru atrašana: melnie kvadrāti, kvadrantu centroīdi (proc koord.)
// Atgriež [TL,TR,BR,BL] vai null. Pieņem, ka mērķis aizņem lielāko kadra daļu.
export function autoCorners(data, w, h, darkThr = 70, minPerQuad = 8) {
  const mx = w / 2, my = h / 2;
  const q = [{ sx: 0, sy: 0, n: 0 }, { sx: 0, sy: 0, n: 0 }, { sx: 0, sy: 0, n: 0 }, { sx: 0, sy: 0, n: 0 }];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (data[i] < darkThr && data[i + 1] < darkThr && data[i + 2] < darkThr) {
        const qi = (y < my ? 0 : 2) + (x < mx ? 0 : 1); // 0 TL,1 TR,2 BL,3 BR
        q[qi].sx += x; q[qi].sy += y; q[qi].n++;
      }
    }
  }
  if (q.some(c => c.n < minPerQuad)) return null;
  const C = q.map(c => ({ x: c.sx / c.n, y: c.sy / c.n }));
  return [C[0], C[1], C[3], C[2]]; // TL,TR,BR,BL
}
