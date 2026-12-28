// Kurā lapas zonā ir punkts (dzinēja u, v). Pirmā zona, kurā tas ir, uzvar (sk. catalog.js).
function inPoly(points, u, v) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i], [bx, by] = points[j];
    if ((ay > v) !== (by > v) && u < ((bx - ax) * (v - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

const contains = (z, u, v) => (z.shape === 'circle' ? Math.hypot(u - z.cx, v - z.cy) <= z.r
  : z.shape === 'rect' ? u >= z.x && u <= z.x + z.w && v >= z.y && v <= z.y + z.h
    : inPoly(z.points, u, v));

export const zoneAt = (sheet, u, v) => sheet.zones.find((z) => contains(z, u, v)) || null;

// Kas šāvienam jāzina par zonu, lai noteikumi to var vērtēt.
export function zoneInfo(sheet, u, v) {
  const z = zoneAt(sheet, u, v);
  return z ? { zone: z.id, number: z.number, kind: z.kind, color: z.color, noShoot: !!z.noShoot } : { zone: null };
}

// Lapas augstākā zonas vērtība (rezultāta procentiem un ieskaites slieksnim).
export const zoneMax = (sheet) => Math.max(...sheet.zones.map((z) => z.score || 0));

// Vai šāviens atbilst uzdevuma vienībai: zonas id vai tā sākums ('head' der arī 'head-box'), figūra vai cipars.
export const matches = (s, item) => !!s.zone && (s.zone === item || s.zone.startsWith(`${item}-`) || s.kind === item || String(s.number) === item);
