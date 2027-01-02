// Trase: stacijas pēc kārtas, katrai savs uzdevums un mērķis. Tikai aprēķins; norise ir run.js, ekrāns traseView.js.
// Trase ir jauktā vingrinājuma kārtība 'course' (mix.js), tāpēc scenārijs, iedalīšana un vēsture ir kopīga.
// Laiks iet bez apstājas no signāla līdz pēdējās stacijas beigām. Stacijā: pāreja (līdz pirmajam šāvienam) un šaušana.
// Kļūda: nepareizs mērķis vai secība, garām, šāviens citā stacijā un viss, kas palika neizdarīts, kad beidzās stacijas laiks.
import { hit } from './zones.js';

export const COURSE = 'course';
export const STATIONS = 8;
export const PENALTY = { usual: 5, max: 60 }; // sekundes par katru kļūdu

// Uzdevumi ar noteiktu šāvienu skaitu: garām raidītu atkārtot nevar, tāpēc tas ir kļūda. Citur garām maksā laiku.
const FIXED = ['punkti', 'grupesana', 'jaukts', 'kilnieks'];

function errorsOf(part, row, plan) {
  const d = part.drill, r = row.result;
  const missed = FIXED.includes(d.rule) ? row.shots.filter((s) => !hit(s) && !s.noShoot).length : 0;
  let left = 0;
  if (row.state === 'late') {
    if (part.points) left = (plan.total || plan.order?.length || 0) - r.progress;
    else if (d.rule === 'atpakal') left = 1;
    else if (d.rule === 'atrums') left = d.shots - r.hits;
    else if (d.shots !== null) left = d.shots - row.shots.length;
  }
  return r.errors + row.stray + missed + left;
}

// row: daļas rinda no mix.js; plan: šīs daļas uzdevums.
export function stationRow(part, row, plan) {
  const first = row.shots[0]?.t ?? null;
  return { errors: errorsOf(part, row, plan), move: first === null ? null : first - row.from, shoot: first === null || row.end === null ? null : row.end - first,
    total: row.end === null ? null : row.end - row.from };
}

// out.time: trases laiks; final: laiks kopā ar sodu. Kamēr trase nav galā, abi ir null.
export function courseTotals(out, drill) {
  out.errors = out.parts.reduce((n, p) => n + p.errors, 0);
  out.penalty = out.errors * drill.penalty;
  out.time = out.over ? out.parts[out.parts.length - 1].end : null;
  out.final = out.over ? out.time + out.penalty : null;
}
