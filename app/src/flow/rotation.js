// Izloze un maiņas: reģistrētie dalībnieki nejaušā secībā, maiņā tik, cik pozīciju. Glabā tikai šis pārlūks.
const KEY = 'dryray_draw_v1';

export function loadDraw() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    return d && d.size >= 1 && d.size <= 4 && Array.isArray(d.shifts) && d.shifts.every(Array.isArray) ? { size: d.size, at: Number(d.at) || 0, shifts: d.shifts } : null;
  } catch (_) { return null; }
}
const save = (d) => { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); } catch (_) { /* krātuve pilna */ } };

const random = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

export const clearDraw = () => save(null);

export function makeDraw(ids, size) {
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i--) { const j = random(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  const shifts = [];
  for (let i = 0; i < order.length; i += size) shifts.push(order.slice(i, i + size));
  save(order.length ? { size, at: 0, shifts } : null);
}

// Vēlāk pieņemtie nāk rindas galā, lai pārējiem maiņa un pozīcija nemainās.
export function addToDraw(ids) {
  const d = loadDraw();
  if (!d) return;
  const known = new Set(d.shifts.flat());
  for (const id of ids.filter((x) => !known.has(x))) {
    const last = d.shifts[d.shifts.length - 1];
    if (last && d.shifts.length - 1 >= d.at && last.length < d.size) last.push(id);
    else d.shifts.push([id]);
  }
  save(d);
}

export function removeFromDraw(id) {
  const d = loadDraw();
  if (!d) return;
  d.shifts = d.shifts.map((s, i) => (i > d.at ? s.filter((x) => x !== id) : s.map((x) => (x === id ? null : x)))).filter((s, i) => i <= d.at || s.length);
  save(d);
}

export function nextShift() {
  const d = loadDraw();
  if (d && d.at < d.shifts.length) { d.at += 1; save(d); }
}

// Dalībnieka vieta: maiņa (no 0) un pozīcija (no 1).
export function placeOf(id) {
  const d = loadDraw();
  const shift = d ? d.shifts.findIndex((s) => s.includes(id)) : -1;
  return shift < 0 ? null : { shift, position: d.shifts[shift].indexOf(id) + 1, at: d.at, size: d.size, shifts: d.shifts.length };
}
