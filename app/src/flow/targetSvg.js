// Digitālais mērķis ar numurētiem trāpījumiem (maketi 11, 12, 17). Tikai zīmē datus; punktus neskaita.
const NS = 'http://www.w3.org/2000/svg';
const node = (tag, attrs, text) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
};

// Koordinātes mērķa platuma daļās, kā dzinējā: centrs (0.5, aspect/2).
export function targetSvg(config, label) {
  const { rings, ringStep, targetAspect } = config;
  const cx = 500, cy = 500, unit = 1000; // 1 = mērķa platums
  const R = (s) => ringStep * (rings - s + 1) * unit;
  const svg = node('svg', { viewBox: '0 0 1000 1000', class: 'dtarget' });
  // Bez nosaukuma attēls atkārto punktus, kas ir tekstā blakus.
  if (label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); } else svg.setAttribute('aria-hidden', 'true');
  svg.append(node('rect', { x: 0, y: 0, width: 1000, height: 1000, class: 'dt-paper' }),
    node('circle', { cx, cy, r: R(7), class: 'dt-black' }));
  for (let s = 1; s <= rings; s++) svg.append(node('circle', { cx, cy, r: R(s), class: s >= 7 ? 'dt-ring in' : 'dt-ring' }));
  for (let s = 1; s < rings; s++) {
    const r = (R(s) + R(s + 1)) / 2;
    svg.append(node('text', { x: cx, y: cy - r, class: s + 1 > 7 ? 'dt-no in' : 'dt-no' }, s));
  }
  const lines = node('g', {});
  const dots = node('g', {});
  const banner = node('text', { x: cx, y: cy, class: 'dt-banner' });
  svg.append(lines, dots, banner);
  const clamp = (v) => Math.max(20, Math.min(980, v));
  const at = (p) => [clamp(cx + (p.u - 0.5) * unit), clamp(cy + (p.v - targetAspect / 2) * unit)];
  const path = (list) => list.map((p) => at(p).join(',')).join(' ');
  // Rezultātā papildus: kustības līnijas, līnija starp trāpījumiem un izcelšana, uzvedot.
  svg.setShots = (shots, { traces = false, connect = false, onHover } = {}) => {
    lines.replaceChildren();
    if (connect && shots.length > 1) lines.append(node('polyline', { points: path(shots), class: 'dt-connect' }));
    if (traces) shots.forEach((shot, i) => {
      if (shot.trace?.length > 1) lines.append(node('polyline', { points: path(shot.trace), class: 'dt-trace', 'data-i': i }));
    });
    dots.replaceChildren(...shots.map((shot, i) => {
      const [x, y] = at(shot);
      const g = node('g', { class: shot.score ? 'dt-shot' : 'dt-shot miss', 'data-i': i });
      g.append(node('circle', { cx: x, cy: y, r: 22 }), node('text', { x, y }, i + 1));
      if (onHover) {
        g.addEventListener('pointerenter', () => onHover(i));
        g.addEventListener('pointerleave', () => onHover(-1));
      }
      return g;
    }));
  };
  svg.highlight = (i) => svg.querySelectorAll('[data-i]').forEach((n) => n.classList.toggle('hi', Number(n.dataset.i) === i));
  svg.setBanner = (text) => { if (banner.textContent !== text) banner.textContent = text; };
  return svg;
}
