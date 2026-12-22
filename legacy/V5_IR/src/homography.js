export function solveHomography(src, dst) {
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i];
    const { x: u, y: v } = dst[i];
    A.push([x, y, 1, 0, 0, 0, -x * u, -y * u]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -x * v, -y * v]); b.push(v);
  }
  const h = gauss(A, b);
  return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
}

// Pārpietiekami noteikta homogrāfija no N>=4 punktu pāriem (mazākie kvadrāti).
// Izmanto VISUS marķieru stūrus, tāpēc rezultāts ir stabils un izlīdzina gan
// detektēšanas troksni, gan nelielu mērķa salocīšanos (centrs nenobīdās).
export function solveHomographyLS(src, dst) {
  const n = src.length;
  if (n < 4) throw new Error('Vajag vismaz 4 punktus homogrāfijai.');
  // M (2n x 8), rhs (2n). Atrisinām normālvienādojumus (M^T M) h = M^T rhs.
  const ATA = Array.from({ length: 8 }, () => new Array(8).fill(0));
  const ATb = new Array(8).fill(0);
  const addRow = (row, rhs) => {
    for (let i = 0; i < 8; i++) {
      ATb[i] += row[i] * rhs;
      for (let j = 0; j < 8; j++) ATA[i][j] += row[i] * row[j];
    }
  };
  for (let k = 0; k < n; k++) {
    const { x, y } = src[k];
    const { x: u, y: v } = dst[k];
    addRow([x, y, 1, 0, 0, 0, -x * u, -y * u], u);
    addRow([0, 0, 0, x, y, 1, -x * v, -y * v], v);
  }
  const h = gauss(ATA, ATb);
  return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
}

function gauss(A, b) {
  const n = 8;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) {
      if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    }
    [A[c], A[p]] = [A[p], A[c]];
    [b[c], b[p]] = [b[p], b[c]];

    const pivot = A[c][c];
    if (Math.abs(pivot) < 1e-12) throw new Error('Kalibrācijas punkti nav derīgi homogrāfijai.');

    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = A[r][c] / pivot;
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  return b.map((bi, i) => bi / A[i][i]);
}

export function applyHomography(H, x, y) {
  const w = H[6] * x + H[7] * y + H[8];
  return {
    x: (H[0] * x + H[1] * y + H[2]) / w,
    y: (H[3] * x + H[4] * y + H[5]) / w
  };
}

export function invert3x3(H) {
  const [a, b, c, d, e, f, g, h, i] = H;
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  if (Math.abs(det) < 1e-12) throw new Error('Homogrāfiju nevar invertēt.');
  return [
    (e * i - f * h) / det, (c * h - b * i) / det, (b * f - c * e) / det,
    (f * g - d * i) / det, (a * i - c * g) / det, (c * d - a * f) / det,
    (d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det
  ];
}

// aspect = mērķa plaknes augstums/platums. Marķieru taisnstūris tiek attēlots uz
// [0..1] x [0..aspect], lai saglabātu pareizu proporciju (apļi paliek apļi).
export function targetHomographyFromCorners(corners, aspect = 1) {
  const dst = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: aspect },
    { x: 0, y: aspect }
  ];
  return solveHomography(corners, dst);
}
