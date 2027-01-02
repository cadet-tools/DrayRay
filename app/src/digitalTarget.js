// Digitālā mērķa zīmēšana — pilna A4 lapa ar marķieriem, gredzeniem un visiem šāvieniem
// (arī garām trāpījumiem ārpus gredzeniem).

import { t } from './i18n.js';
import { isFar } from './scoring.js';

// far: trāpījumi tālu ārpus lapas; tad zīmējumu attālina, lai tos redz.
export function targetLayout(canvas, config, far = []) {
  const W = canvas.width;
  const Hh = canvas.height;
  const A = config.targetAspect || 1;
  const spanX = config.markerSpanXmm || 186;
  const spanY = config.markerSpanYmm || 273;
  const marginMm = config.pageMarginMm ?? 12;
  const marginX = marginMm / spanX;
  const marginY = marginMm / spanY;
  const left = Math.min(-marginX, ...far.map((s) => s.u - 0.08));
  const top = Math.min(-marginY, ...far.map((s) => s.v - 0.08));
  const viewW = Math.max(1 + marginX, ...far.map((s) => s.u + 0.08)) - left;
  const viewH = Math.max(A + marginY, ...far.map((s) => s.v + 0.08)) - top;
  const cyNorm = A / 2;
  const pad = Math.max(8, Math.min(W, Hh) * 0.04);

  const canvasAspect = W / Hh;
  const sheetAspect = viewW / viewH;
  let drawW, drawH;
  if (sheetAspect > canvasAspect) {
    drawW = W - pad * 2;
    drawH = drawW / sheetAspect;
  } else {
    drawH = Hh - pad * 2;
    drawW = drawH * sheetAspect;
  }
  const ox = (W - drawW) / 2;
  const oy = (Hh - drawH) / 2;

  const toPx = (u, v) => ({
    x: ox + ((u - left) / viewW) * drawW,
    y: oy + ((v - top) / viewH) * drawH
  });

  const pageW = drawW / viewW;
  const pageH = drawH * (A / viewH);
  const { x: pageOx, y: pageOy } = toPx(0, 0);
  const sheet = toPx(-marginX, -marginY);
  const cx = pageOx + pageW * 0.5;
  // cyNorm = A/2 ir mērķa plaknes koordināte (0..A), nevis pikseļu frakcija (0..1).
  const cy = pageOy + pageH * 0.5;
  const Rpx = pageW * config.outerRadius;

  return {
    W, Hh, A, cx, cy, Rpx, toPx, cyNorm,
    ox: sheet.x, oy: sheet.y, drawW: pageW * (1 + marginX * 2), drawH: pageH * ((A + marginY * 2) / A),
    pageOx, pageOy, pageW, pageH,
    marginX, marginY,
    markerSizeX: (config.markerSizeMm ?? 35) / spanX,
    markerSizeY: (config.markerSizeMm ?? 35) / spanY
  };
}

function _traceColors(hi, miss) {
  if (miss) {
    return hi
      ? { glow: 'rgba(255,59,48,0.5)', line: '#ff3b30', dot: '#ff6b6b', vec: '#ff8a80' }
      : { glow: 'rgba(255,100,60,0.4)', line: '#ff6b35', dot: '#ff8c69', vec: '#ffa07a' };
  }
  return hi
    ? { glow: 'rgba(255,59,48,0.45)', line: '#ff2244', dot: '#ff6670', vec: '#ff8a80' }
    : { glow: 'rgba(255,140,0,0.45)', line: '#ff8c00', dot: '#ffb347', vec: '#ffa726' };
}

export function drawShotTraces(ctx, shots, toPx, options = {}) {
  const { highlightIndex = -1, onlyLast = false, scale = () => 1 } = options; // scale(shot): cik smalku zīmēt (maza lapa attēlā)
  if (!shots.length) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  shots.forEach((shot, i) => {
    if (onlyLast && i !== shots.length - 1) return;
    const trace = shot.trace;
    if (!trace || !trace.length) return;

    const hi = i === highlightIndex, k = scale(shot);
    ctx.globalAlpha = highlightIndex >= 0 && !hi ? 0.15 : 1;
    const miss = !shot.score;
    const col = _traceColors(hi, miss);
    const start = toPx(trace[0].u, trace[0].v, shot);
    const end = toPx(trace[trace.length - 1].u, trace[trace.length - 1].v, shot);

    if (trace.length >= 2) {
      ctx.strokeStyle = col.glow;
      ctx.lineWidth = k * (hi ? 9 : 7);
      ctx.beginPath();
      trace.forEach((pt, j) => {
        const p = toPx(pt.u, pt.v, shot);
        if (j) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
      });
      ctx.stroke();

      ctx.strokeStyle = col.line;
      ctx.lineWidth = k * (hi ? 4 : 3);
      ctx.beginPath();
      trace.forEach((pt, j) => {
        const p = toPx(pt.u, pt.v, shot);
        if (j) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
      });
      ctx.stroke();

      ctx.setLineDash([5 * k, 4 * k]);
      ctx.strokeStyle = col.vec;
      ctx.lineWidth = k * (hi ? 2.5 : 2);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      ctx.setLineDash([]);

      const dx = end.x - start.x, dy = end.y - start.y;
      const len = Math.hypot(dx, dy);
      if (len > 6 * k) {
        const ux = dx / len, uy = dy / len;
        const ah = k * (hi ? 9 : 7);
        ctx.fillStyle = col.line;
        ctx.beginPath();
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(end.x - ux * ah - uy * ah * 0.45, end.y - uy * ah + ux * ah * 0.45);
        ctx.lineTo(end.x - ux * ah + uy * ah * 0.45, end.y - uy * ah - ux * ah * 0.45);
        ctx.closePath();
        ctx.fill();
      }

      const step = Math.max(1, Math.floor(trace.length / 20));
      for (let j = 0; j < trace.length; j += step) {
        const p = toPx(trace[j].u, trace[j].v, shot);
        ctx.beginPath();
        ctx.arc(p.x, p.y, k * (hi ? 3.5 : 2.8), 0, Math.PI * 2);
        ctx.fillStyle = col.dot;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = k;
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.arc(start.x, start.y, k * (hi ? 14 : 11), 0, Math.PI * 2);
      ctx.strokeStyle = col.glow;
      ctx.lineWidth = k * (hi ? 8 : 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(start.x, start.y, k * (hi ? 9 : 7), 0, Math.PI * 2);
      ctx.strokeStyle = col.line;
      ctx.lineWidth = k * (hi ? 3 : 2.5);
      ctx.stroke();
    }
  });

  ctx.restore();
}

function drawPageSheet(ctx, layout, config) {
  const {
    ox, oy, drawW, drawH, pageOx, pageOy, pageW, pageH, Rpx, cx, cy
  } = layout;
  const rings = config.rings;
  const blackFrom = 7;
  const radForScore = (s) => Rpx * (config.ringStep * (rings - s + 1)) / config.outerRadius;

  // A4 fons (pelēks).
  ctx.fillStyle = '#b8b8b8';
  ctx.fillRect(ox, oy, drawW, drawH);

  // Kalibrācijas lapa (krēmkrāsa) — visa iekšējā zona, ne tikai riņķis.
  ctx.fillStyle = '#f4f1e8';
  ctx.fillRect(pageOx, pageOy, pageW, pageH);

  // Raustītais rāmis ap šaušanas zonu.
  ctx.strokeStyle = 'rgba(80,80,80,.55)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(pageOx, pageOy, pageW, pageH);
  ctx.setLineDash([]);

  // Melnā centra zona.
  ctx.fillStyle = '#1b1b1b';
  ctx.beginPath();
  ctx.arc(cx, cy, radForScore(blackFrom), 0, Math.PI * 2);
  ctx.fill();

  // Gredzenu līnijas.
  for (let s = 1; s <= rings; s++) {
    const r = radForScore(s);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = s >= blackFrom ? 'rgba(255,255,255,.65)' : 'rgba(20,20,20,.7)';
    ctx.lineWidth = s === 1 ? 2 : 1;
    ctx.stroke();
  }

  // Ciparu apzīmējumi.
  ctx.font = `bold ${Math.max(8, Rpx / 14)}px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let s = 1; s <= rings - 1; s++) {
    const rOuter = radForScore(s);
    const rInner = radForScore(s + 1);
    const r = (rOuter + rInner) / 2;
    ctx.fillStyle = s + 1 > blackFrom ? '#f4f1e8' : '#1b1b1b';
    ctx.fillText(String(s), cx, cy + r);
    ctx.fillText(String(s), cx, cy - r);
  }

  // Centra krusts.
  ctx.strokeStyle = 'rgba(255,255,255,.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy);
  ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5);
  ctx.stroke();
}

// Iekrāso visu mērķa apli (gredzenu), kurā trāpīts; izceltā šāviena apli spēcīgāk.
function drawHitRings(ctx, layout, config, shots, highlightIndex) {
  const step = layout.Rpx * config.ringStep / config.outerRadius;
  const hi = shots[highlightIndex]?.score;
  const shown = highlightIndex >= 0 ? [hi] : shots.map((s) => s.score);
  for (const score of new Set(shown.filter(Boolean))) {
    const outer = step * (config.rings - score + 1);
    ctx.beginPath();
    ctx.arc(layout.cx, layout.cy, outer, 0, Math.PI * 2);
    if (score < config.rings) ctx.arc(layout.cx, layout.cy, outer - step, 0, Math.PI * 2, true);
    ctx.fillStyle = score === hi ? 'rgba(255,59,48,.55)' : 'rgba(31,155,255,.42)';
    ctx.fill();
  }
}

function drawShotMarker(ctx, p, shot, index, options) {
  const { dot, isHi, showOrder } = options;
  const miss = !shot.score;
  const r = isHi ? dot * 1.6 : (miss ? dot * 1.25 : dot);

  if (isHi) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, r + dot * 0.9, 0, Math.PI * 2);
    ctx.strokeStyle = '#ff3b30';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  if (miss) {
    ctx.fillStyle = isHi ? 'rgba(255,59,48,.25)' : 'rgba(255,107,53,.18)';
    ctx.fill();
    ctx.lineWidth = isHi ? 2.5 : 2;
    ctx.strokeStyle = isHi ? '#ff3b30' : '#ff6b35';
    ctx.setLineDash([3, 2]);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.fillStyle = isHi ? '#ff3b30' : '#1f9bff';
    ctx.fill();
    ctx.lineWidth = isHi ? 2 : 1.5;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  }

  if (showOrder) {
    ctx.fillStyle = miss ? (isHi ? '#ff3b30' : '#c44a20') : '#fff';
    ctx.font = `bold ${Math.max(8, dot * (isHi ? 1.15 : 1))}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1), p.x, p.y);
  }
}

export function drawDigitalTarget(ctx, canvas, shots, config, options = {}) {
  const {
    showOrder = true,
    connect = false,
    showTotal = false,
    title = '',
    highlightIndex = -1,
    showTraces = true,
    picture = null // zonu lapas zīmējums gredzenu vietā
  } = options;

  const layout = targetLayout(canvas, config, shots.filter((s) => isFar(s, config.targetAspect || 1)));
  const { W, Hh, toPx } = layout;

  ctx.clearRect(0, 0, W, Hh);
  ctx.fillStyle = '#1a1f1e';
  ctx.fillRect(0, 0, W, Hh);

  if (layout.pageW <= 0 || layout.pageH <= 0) return []; // logs tik zems, ka lapai nav vietas

  if (picture) {
    const { ox, oy, drawW, drawH, pageOx, pageOy, pageW, pageH } = layout;
    ctx.fillStyle = '#b8b8b8';
    ctx.fillRect(ox, oy, drawW, drawH);
    if (picture.complete && picture.naturalWidth) ctx.drawImage(picture, pageOx, pageOy, pageW, pageH);
  } else {
    drawPageSheet(ctx, layout, config);
    drawHitRings(ctx, layout, config, shots, highlightIndex);
  }

  if (showTraces) drawShotTraces(ctx, shots, toPx, { highlightIndex });

  if (connect && shots.length > 1 && highlightIndex < 0) {
    ctx.strokeStyle = 'rgba(54,211,153,.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    shots.forEach((shot, i) => {
      const p = toPx(shot.u, shot.v);
      if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
    });
    ctx.stroke();
  }

  const dot = Math.max(5, layout.Rpx / 20);
  const positions = [];
  shots.forEach((shot, index) => {
    const p = toPx(shot.u, shot.v);
    const isHi = index === highlightIndex;
    ctx.globalAlpha = highlightIndex >= 0 && !isHi ? 0.25 : 1;
    drawShotMarker(ctx, p, shot, index, { dot, isHi, showOrder });
    ctx.globalAlpha = 1;
    positions.push({ x: p.x, y: p.y, r: (isHi ? dot * 1.6 : dot) + dot * 0.5 });
  });

  if (title) {
    ctx.fillStyle = 'rgba(230,239,233,.9)';
    ctx.font = `bold ${Math.max(10, layout.Rpx / 16)}px Inter, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, 8, 8);
  }

  const missCount = shots.filter((s) => !s.score).length;
  ctx.font = `${Math.max(9, layout.Rpx / 18)}px Inter, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = 'rgba(200,210,205,.85)';
  ctx.fillText(t('legend.hits'), 8, Hh - 8);
  if (missCount) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff8c69';
    ctx.fillText(t('legend.missed', { n: missCount }), W - 8, Hh - 8);
  }

  if (showTotal) {
    const total = shots.reduce((s, x) => s + x.score, 0);
    ctx.fillStyle = '#36d399';
    ctx.font = `bold ${Math.max(12, layout.Rpx / 9)}px Inter, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(`${total} p.`, W - 8, 8);
  }

  return positions;
}
