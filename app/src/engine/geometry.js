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

// Kameras punkts mērķa koordinātēs; null, ja tas ir tālu ārpus mērķa.
export function toTarget({ H, aspect }, x, y) {
  const p = applyHomography(H, x, y);
  return p.x > -0.08 && p.x < 1.08 && p.y > -0.08 && p.y < aspect + 0.08 ? p : null;
}
