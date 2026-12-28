// Sarkanā lāzera punkts uz projicēta vai monitora attēla. Atsevišķs no papīra mērķu dzinēja:
// projicētā aina kustas, tāpēc skatās tikai sarkanumu (R − max(G, B)) pret nekustīgo fonu.
const MAX_SPOT = 0.006;   // lielākais punkts kā daļa no skatuves pikseļiem
const FLASH = 0.03;       // ja sarkans ir vairāk, tā ir gaismas maiņa (piem., projektora krāsu mirgošana)
const SAME = 0.025;       // tik tuvu (daļa no kadra platuma) ir tas pats punkts
const HOLD_MS = 250;      // īsāks pārtraukums neskaitās jauns šāviens

export class RedSpot {
  constructor() { this.threshold = 50; this.reset(); }

  reset() { this.mask = null; this.base = null; this.seen = []; this.visible = []; }

  // inside(x, y): vai kadra punkts (0..1) ir skatuvē un ārpus stūra kodiem.
  setArea(width, height, inside) {
    this.width = width;
    this.height = height;
    const mask = new Uint8Array(width * height);
    let area = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) if (inside((x + 0.5) / width, (y + 0.5) / height)) { mask[y * width + x] = 1; area++; }
    }
    this.mask = mask;
    this.area = area;
    this.base = null;
  }

  // Kalibrēšanā, kad neviens nešauj: lielākais sarkanuma pieaugums pret iepriekšējiem kadriem.
  measure(image) {
    const { data } = image, first = !this.base;
    if (first) this.base = new Float32Array(image.width * image.height);
    let max = 0;
    for (let i = 0, p = 0; i < this.base.length; i++, p += 4) {
      if (!this.mask[i]) continue;
      const red = Math.max(0, data[p] - Math.max(data[p + 1], data[p + 2]));
      if (first) { this.base[i] = red; continue; }
      max = Math.max(max, red - this.base[i]);
      this.base[i] += 0.2 * (red - this.base[i]);
    }
    return max;
  }

  // Atgriež JAUNOS punktus šajā kadrā: [{ x, y }] kadra koordinātēs 0..1.
  process(image, now) {
    const { width: w, height: h, data } = image;
    if (!this.mask || w !== this.width || h !== this.height) return [];
    const n = w * h, mask = this.mask;
    const first = !this.base;
    if (first) this.base = new Float32Array(n);
    const base = this.base, hot = new Map();
    for (let i = 0, p = 0; i < n; i++, p += 4) {
      if (!mask[i]) continue;
      // Tikai sarkanā pārsvars: tumšāks vai zilāks fons (kustīga plāksne) nav „sarkanāks”.
      const red = Math.max(0, data[p] - Math.max(data[p + 1], data[p + 2]));
      if (first) { base[i] = red; continue; }
      const d = red - base[i];
      if (d > this.threshold) { hot.set(i, d); base[i] += 0.01 * d; } else base[i] += 0.1 * d;
    }
    const spots = [];
    if (hot.size <= this.area * FLASH) {
      const left = new Set(hot.keys());
      for (const start of hot.keys()) {
        if (!left.delete(start)) continue;
        const stack = [start];
        let sx = 0, sy = 0, sum = 0, size = 0;
        while (stack.length) {
          const i = stack.pop(), x = i % w, y = (i - x) / w, d = hot.get(i);
          sx += x * d; sy += y * d; sum += d; size++;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const j = (y + dy) * w + x + dx;
              if (x + dx >= 0 && x + dx < w && left.delete(j)) stack.push(j);
            }
          }
        }
        if (size <= Math.max(12, this.area * MAX_SPOT)) spots.push({ x: (sx / sum + 0.5) / w, y: (sy / sum + 0.5) / h });
      }
    }
    this.visible = spots;
    this.seen = this.seen.filter((s) => now - s.at < HOLD_MS);
    const fresh = [];
    for (const s of spots) {
      const old = this.seen.find((o) => Math.hypot(o.x - s.x, (o.y - s.y) * h / w) < SAME);
      if (old) Object.assign(old, s, { at: now });
      else { this.seen.push({ ...s, at: now }); fresh.push(s); }
    }
    return fresh;
  }
}
