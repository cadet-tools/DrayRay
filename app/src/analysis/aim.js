// Uz kuru vietu katrs šāviens bija jāšauj. Kļūdu analīze mēra nobīdi no šīs vietas, tāpēc zonu lapām un secībām
// mērķa centrs neder. Tikai aprēķins no šāvieniem; punktus un uztveršanu nemaina.
import { TARGET_CONFIG } from '../config.js';
import { sheetById } from '../targets/catalog.js';
import { matches, zoneInfo } from '../targets/zoneHit.js';

const middle = (z) => {
  if (z.shape === 'circle') return { u: z.cx, v: z.cy };
  if (z.shape === 'rect') return { u: z.x + z.w / 2, v: z.y + z.h / 2 };
  const us = z.points.map((p) => p[0]), vs = z.points.map((p) => p[1]);
  return { u: (Math.min(...us) + Math.max(...us)) / 2, v: (Math.min(...vs) + Math.max(...vs)) / 2 };
};
const asShot = (z) => ({ zone: z.id, kind: z.kind, number: z.number });
const nearest = (zones, s) => zones.map(middle).sort((a, b) => Math.hypot(a.u - s.u, a.v - s.v) - Math.hypot(b.u - s.u, b.v - s.v))[0] || null;
const best = (zones) => { const top = Math.max(...zones.map((z) => z.score || 0)); return zones.filter((z) => (z.score || 0) === top); };

// { shots, aimed } analīzei vai null, ja kopīgas tēmēšanas vietas nav (piemēram, mērķa puses vai diska sektori).
// drill: kataloga ieraksts vai null (parasta sērija). plan: kārtas uzdevums, ja tas zināms (tikai uzreiz pēc vingrinājuma).
export function aimedShots(drill, shots, plan = null) {
  if (!drill) return { shots, aimed: false };
  if (!drill.sheet) return drill.targets.kind === 'zonas' ? null : { shots, aimed: false };
  const sheet = sheetById(drill.sheet);
  if (!sheet || sheet.id === 'sectors') return null;
  const order = Array.isArray(drill.sequence) ? drill.sequence : plan?.order;
  const find = plan?.find;
  if ((drill.sequence && !order) || (drill.rule === 'figuras' && !find)) return null;
  let step = 0;
  const { targetAspect } = TARGET_CONFIG;
  const out = [];
  for (const s of shots) {
    let zones = sheet.zones.filter((z) => !z.noShoot);
    if (drill.rule === 'figuras') zones = zones.filter((z) => z.color === find.color && (find.kind ? z.kind === find.kind : z.number === find.number));
    else if (plan?.zones) zones = zones.filter((z) => plan.zones.includes(z.id));
    else if (order) {
      const want = order[drill.rule === 'vieta' ? 0 : Math.min(step, order.length - 1)];
      zones = zones.filter((z) => matches(asShot(z), want));
      if (s.score > 0 && matches(zoneInfo(sheet, s.u, s.v), want)) step += 1;
    }
    const aim = nearest(best(zones), s);
    if (!aim) return null;
    const to = (p) => ({ ...p, u: p.u - aim.u + 0.5, v: p.v - aim.v + targetAspect / 2 });
    out.push({ ...to(s), ...(s.trace ? { trace: s.trace.map(to) } : {}) });
  }
  return { shots: out, aimed: true };
}
