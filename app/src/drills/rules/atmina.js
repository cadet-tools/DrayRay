// Atmiņa: līdz signālam lapā iekrāso dažas figūras; pēc signāla jātrāpa tieši tajās, jebkurā secībā, katrā vienreiz.
import { sheetById } from '../../targets/catalog.js';
import { hit, shuffle } from '../zones.js';
import { figuras } from './figuras.js';

export const atmina = {
  plan(drill, targets, random) {
    const zones = sheetById(drill.sheet).zones.filter((z) => !z.noShoot).map((z) => z.id);
    return { zones: shuffle(zones, random).slice(0, drill.picks), total: drill.picks };
  },
  evaluate(out, list, drill, ctx) {
    const found = new Set();
    for (const s of list) {
      if (out.done) break;
      if (!hit(s)) continue;
      if (!ctx.zones.includes(s.zone)) { out.errors += 1; continue; }
      found.add(s.zone);
      out.progress = found.size;
      if (found.size === ctx.zones.length) { out.done = true; out.time = s.t; }
    }
    out.found = [...found];
  },
  finished: figuras.finished,
  firstWins: true,
  key: figuras.key,
  status: figuras.status,
  headline: figuras.headline,
  columns: figuras.columns
};
