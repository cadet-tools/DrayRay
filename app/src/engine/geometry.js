import { applyHomography } from '../homography.js';

// Mērķa plaknes taisnstūra projekcijas robežkaste kamerā (0..1 no kadra).
export function unitRectInCamera(Hinv, ux0, uy0, ux1, uy1) {
  const corners = [[ux0, uy0], [ux1, uy0], [ux1, uy1], [ux0, uy1]]
    .map(([u, v]) => applyHomography(Hinv, u, v));
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of corners) {
    x0 = Math.min(x0, c.x); y0 = Math.min(y0, c.y);
    x1 = Math.max(x1, c.x); y1 = Math.max(y1, c.y);
  }
  return {
    x0: Math.max(0, x0), y0: Math.max(0, y0),
    x1: Math.min(1, x1), y1: Math.min(1, y1)
  };
}

// Mērķa zona kamerā, palielināta pad reizes. Bez kalibrācijas: viss kadrs.
export function targetRegion({ Hinv, aspect }, pad = 1.0) {
  if (!Hinv) return { x0: 0, y0: 0, x1: 1, y1: 1 };
  const bb = unitRectInCamera(Hinv, 0, 0, 1, aspect);
  const mx = (bb.x1 - bb.x0) * (pad - 1) / 2;
  const my = (bb.y1 - bb.y0) * (pad - 1) / 2;
  return {
    x0: Math.max(0, bb.x0 - mx), y0: Math.max(0, bb.y0 - my),
    x1: Math.min(1, bb.x1 + mx), y1: Math.min(1, bb.y1 + my)
  };
}

// Cik tālu aiz mērķa malas (mērķa platumos) punktu vēl ieskaita. Ar „tvert ap mērķi” geometry.margin ir liels.
export const EDGE_MARGIN = 0.08;
export const AROUND_MARGIN = 8;

// Kameras punkts mērķa koordinātēs; null, ja tas ir tālu ārpus mērķa.
export function toTarget({ H, aspect, margin = EDGE_MARGIN }, x, y) {
  const p = applyHomography(H, x, y);
  return p.x > -margin && p.x < 1 + margin && p.y > -margin && p.y < aspect + margin ? p : null;
}

// Kadra daļa, kas pieder vienam mērķim, ja vienā kamerā ir vairāki: starp blakus mērķiem dala pa vidu.
export function zoneFor(own, others) {
  const zone = { x0: 0, y0: 0, x1: 1, y1: 1 };
  const mid = (a, b) => (a + b) / 2;
  for (const o of others) {
    const dx = mid(o.x0, o.x1) - mid(own.x0, own.x1);
    const dy = mid(o.y0, o.y1) - mid(own.y0, own.y1);
    // Atstarpe pa katru asi mērķa izmēros: dala pa to asi, kurā mērķi ir tālāk viens no otra.
    if (Math.abs(dx) / (own.x1 - own.x0) >= Math.abs(dy) / (own.y1 - own.y0)) {
      if (dx > 0) zone.x1 = Math.min(zone.x1, mid(own.x1, o.x0)); else zone.x0 = Math.max(zone.x0, mid(own.x0, o.x1));
    } else if (dy > 0) zone.y1 = Math.min(zone.y1, mid(own.y1, o.y0)); else zone.y0 = Math.max(zone.y0, mid(own.y0, o.y1));
  }
  return zone;
}

// Vai punkts ir tik tuvu dalījuma līnijai, ka nav skaidrs, kura šāvēja tas ir.
export function nearSplit(zone, x, y, tolerance = 0.03) {
  return (zone.x0 > 0 && x - zone.x0 < tolerance) || (zone.x1 < 1 && zone.x1 - x < tolerance)
    || (zone.y0 > 0 && y - zone.y0 < tolerance) || (zone.y1 < 1 && zone.y1 - y < tolerance);
}
