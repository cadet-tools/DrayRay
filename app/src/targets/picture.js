// Lapas zīmējums bez marķieriem un uzrakstiem: digitālajam mērķim rezultātā un vēsturē, un zonu kontūras kameras skatam.
import { TARGET_CONFIG } from '../config.js';
import { getLang } from '../i18n.js';

const EDGE = TARGET_CONFIG.pageMarginMm, W = TARGET_CONFIG.markerSpanXmm, H = TARGET_CONFIG.markerSpanYmm;

export const artMarkup = (sheet) => sheet.art((v) => v[getLang()]);

const images = new Map();
// Attēls mērķa plaknei (0..1 × 0..aspect). onLoad, ja attēls vēl nav gatavs.
export function sheetImage(sheet, onLoad) {
  const key = `${sheet.id}|${getLang()}`;
  let image = images.get(key);
  if (!image) {
    image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${EDGE} ${EDGE} ${W} ${H}" width="${W * 6}" height="${H * 6}"><rect x="${EDGE}" y="${EDGE}" width="${W}" height="${H}" fill="#c0c0c0"/>${artMarkup(sheet)}</svg>`)}`;
    images.set(key, image);
  }
  if (!image.complete && onLoad) image.addEventListener('load', onLoad, { once: true });
  return image;
}

// Zonas kontūra kā punktu saraksts (u, v).
export const outline = (z) => (z.shape === 'poly' ? z.points
  : z.shape === 'rect' ? [[z.x, z.y], [z.x + z.w, z.y], [z.x + z.w, z.y + z.h], [z.x, z.y + z.h]]
    : Array.from({ length: 32 }, (_, i) => [z.cx + z.r * Math.cos((i / 16) * Math.PI), z.cy + z.r * Math.sin((i / 16) * Math.PI)]));

export function strokeZones(ctx, sheet, toPx) {
  for (const z of sheet.zones) {
    ctx.beginPath();
    outline(z).forEach(([u, v], i) => { const p = toPx(u, v); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
    ctx.closePath();
    ctx.stroke();
  }
}
