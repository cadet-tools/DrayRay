// Laukumi kameras kadrā (punkti kadra daļās 0..1): tveršanas zona ap mērķi un izslēgtie laukumi.
export const MASKS_MAX = 6;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// Taisnstūra stūri pulksteņrādītāja virzienā.
export const corners = (r) => [{ x: r.x0, y: r.y0 }, { x: r.x1, y: r.y0 }, { x: r.x1, y: r.y1 }, { x: r.x0, y: r.y1 }];

// Zonas stūri nedrīkst iziet no dalībnieka daļas, tāpēc dalībnieku zonas nepārklājas.
export const within = (points, rect) => points.map((p) => ({ x: clamp(p.x, rect.x0, rect.x1), y: clamp(p.y, rect.y0, rect.y1) }));

export function inside(points, x, y) {
  let odd = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i], b = points[j];
    if ((a.y > y) !== (b.y > y) && x < a.x + (y - a.y) * (b.x - a.x) / (b.y - a.y)) odd = !odd;
  }
  return odd;
}

// Kadra rindu nogriežņi [no, līdz) baitos, kas jāaizkrāso izslēgtajiem laukumiem.
export function maskSpans(masks, width, height) {
  const spans = [];
  for (const points of masks) {
    for (let row = 0; row < height; row++) {
      const y = (row + 0.5) / height, cross = [];
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const a = points[i], b = points[j];
        if ((a.y > y) !== (b.y > y)) cross.push(a.x + (y - a.y) * (b.x - a.x) / (b.y - a.y));
      }
      cross.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cross.length; k += 2) {
        const from = Math.max(0, Math.floor(cross[k] * width)), to = Math.min(width, Math.ceil(cross[k + 1] * width));
        if (to > from) spans.push([(row * width + from) * 4, (row * width + to) * 4]);
      }
    }
  }
  return spans;
}

// Kadra kopija, kurā izslēgtie laukumi ir melni: dzinēji tajos neko neredz, pārējo neskar.
export function blank(image, spans, buffer) {
  const out = buffer && buffer.data.length === image.data.length ? buffer : { data: new Uint8ClampedArray(image.data.length), width: image.width, height: image.height };
  out.data.set(image.data);
  for (const [from, to] of spans) for (let i = from; i < to; i += 4) { out.data[i] = 0; out.data[i + 1] = 0; out.data[i + 2] = 0; }
  return out;
}
