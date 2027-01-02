// Uzrauga, vai katrā logā kamerai priekšā ir vingrinājumam derīga lapa. Ja nav, sēriju sākt nevar (shooter.wrongSheet).
// Neļauj sākt arī tad, ja kamera redz divas lapas ar loga mērķa numuru: tās sajauktos vienā mērķī.
// Ja kamerā redzama arī derīga lapa ar citu numuru, logs pāriet uz to. Sērijas laikā nesalīdzina, lai uztveršanu nekavētu.
import { TARGET_CONFIG } from '../config.js';
import { calibrationFromMarkers } from '../aruco-opencv.js';
import { t } from '../i18n.js';
import { toast } from '../ui.js';
import { sheetById } from './catalog.js';
import { currentLesson } from '../flow/lesson.js';
import { BASE_TARGETS, targetSet } from './codes.js';
import { SAME, sheetSetup, wantedAt, wantedFor } from './fits.js';
import { orderQuery } from './order.js';
import { sheetAt, wrongSheet, zoneSheetAt } from './sheetCheck.js';

const CHECK_MS = 600;
const AGREE = 3; // tik reižu pēc kārtas vienāds iznākums, pirms tam tic
const FORGET = 10; // tik reižu vesela, bet neskaidra lapa, līdz atmet agrāko „nepareiza lapa”

export const sheetNames = (ids) => ids.map((id) => sheetById(id).name[document.documentElement.lang === 'en' ? 'en' : 'lv']).join(` ${t('common.or')} `);

const twice = (camera, index) => camera.ready && Object.values(targetSet(index + 1)).some((id) => camera.doubled?.has(id));

// Derīgas lapas numurs tajā pašā kamerā vai -1. swap: jauktajā vingrinājumā drīkst ņemt arī cita loga mērķi, ja tam šī
// lapa neder; tad logi samainās. only: numuri, no kuriem drīkst ņemt (uzdevumā dalībnieka paša mērķi).
function fitting(s, wanted, swap, only) {
  return BASE_TARGETS.findIndex((x, i) => {
    const owner = s.targetOwner?.(i);
    if (i === s.targetIndex || (only && !only.includes(i)) || (owner && !(swap && owner.wrongSheet && owner.wrongSheet !== SAME)) || twice(s.camera, i)) return false;
    const cal = calibrationFromMarkers(s.camera.markers, x.ids, TARGET_CONFIG);
    const list = cal && sheetAt(s.camera, cal.Hinv);
    return !!list && wanted.includes(list[0].id) && !wrongSheet(list, wanted);
  });
}

// Druka lapai ar numuru, ko šī kamera vēl neredz.
function printFree(camera, wanted) {
  const n = BASE_TARGETS.findIndex((x) => !camera.markers.some((m) => Object.values(x.ids).includes(m.id))) + 1 || BASE_TARGETS.length + 1;
  return `targets/generator.html?${orderQuery([{ id: wanted?.[0] || 'rings', n: 1 }], n)}&print=1`;
}

const seen = new WeakMap(); // logs -> { id, n }
const UNSURE = 'unsure', RIGHT = 'right';

// Ko rāda viens mērķis: { id: nederīgās lapas id | RIGHT | UNSURE } vai null, ja tagad spriest nevar.
// Spriež tikai pēc veselas lapas: aizsegts stūris vai roka lapu nepadara par pareizo.
function verdict(s, { camera, Hinv, index }, wanted) {
  if (!Hinv || !camera.ready || (index === s.targetIndex && s.targetProblem)) return null;
  if (s.mode === 'auto' && !Object.values(targetSet(index + 1)).every((id) => camera.markers.some((m) => m.id === id))) return null;
  const list = sheetAt(camera, Hinv);
  return list && (wrongSheet(list, wanted) || (wanted.includes(list[0].id) ? RIGHT : UNSURE));
}

const clear = (s) => { s.wrongSheet = ''; s.wrongIndex = null; s.twinTarget = null; s.twinPrint = ''; };

// wantedOf(numurs): derīgās lapas šim loga mērķim; jauktajā vingrinājumā nodarbībā katram savas.
function check(s, wanted, fixed, swap, wantedOf = () => wanted, only = null) {
  // Visi šī dalībnieka mērķi, arī papildu un citās kamerās.
  const views = [{ camera: s.camera, Hinv: s.Hinv, index: s.targetIndex }, ...s.extras.map((x) => ({ camera: x.camera || s.camera, Hinv: x.Hinv, index: x.index }))];
  const same = s.mode === 'auto' && views.find(({ camera, index }) => twice(camera, index));
  s.sheetKnown = !!s.H && (!wanted || s.sheetKnown);
  if (!same && (!wanted || !s.H || wantedOf(s.wrongIndex ?? s.targetIndex).includes(s.wrongSheet))) { clear(s); seen.delete(s); return; }
  let id = SAME, at = null;
  if (!same) {
    const all = views.map((v) => verdict(s, v, wantedOf(v.index))), k = all.findIndex((x) => x && x !== RIGHT && x !== UNSURE);
    if (k >= 0) { id = all[k]; at = views[k].index; }
    else if (all.includes(null)) id = s.wrongSheet === SAME ? UNSURE : null;
    else id = all.includes(UNSURE) ? UNSURE : RIGHT;
  }
  if (id) {
    const last = seen.get(s);
    seen.set(s, last?.id === id ? { id, n: last.n + 1 } : { id, n: 1 });
    if (seen.get(s).n >= AGREE) {
      s.sheetKnown = true;
      if (id === RIGHT || (id === UNSURE && (s.wrongSheet === SAME || !s.wrongSheet || seen.get(s).n >= FORGET))) clear(s);
      else if (id !== UNSURE) {
        s.wrongSheet = id;
        s.wrongIndex = at;
        // Kartītes zīmē flow/viewAlert.js pēc šiem laukiem.
        s.twinTarget = same ? same.index + 1 : null;
        s.twinPrint = same ? printFree(same.camera, wanted) : '';
      }
    }
  }
  if (s.wrongSheet && s.wrongSheet !== SAME && !same && !fixed && s.mode === 'auto' && !s.extras.length) {
    const next = fitting(s, wanted, swap, only);
    if (next < 0) {
      // Derīgā lapa var būt kadrā, bet tās numurs ir vēl uz kādas lapas: kuru ņemt, nav zināms. To pasaka, nevis klusē.
      const n = BASE_TARGETS.findIndex((_, i) => i !== s.targetIndex && !s.targetOwner?.(i) && twice(s.camera, i));
      s.twinTarget = n < 0 ? null : n + 1;
      s.twinPrint = n < 0 ? '' : printFree(s.camera, wanted);
      return;
    }
    const owner = s.targetOwner?.(next);
    if (owner) { owner.setTarget(s.targetIndex); seen.delete(owner); clear(owner); }
    s.setTarget(next);
    seen.delete(s);
    clear(s);
    toast('sheet.picked', 'ok', { n: next + 1 });
  }
}

// Brīvajā treniņā der jebkura lapa: ja tā ir zonu lapa, punktus skaita pēc zonām (shooter.sheetFor).
// Sērijas laikā un rezultātā lapu vairs nemaina.
const learned = new WeakMap(); // logs -> Map(mērķis -> { sheet, n })
function learn(s) {
  if (!learned.has(s)) learned.set(s, new Map());
  const last = learned.get(s);
  for (const { camera, Hinv, index } of [{ camera: s.camera, Hinv: s.Hinv, index: s.targetIndex }, ...s.extras.map((x) => ({ camera: x.camera || s.camera, Hinv: x.Hinv, index: x.index }))]) {
    if (!Hinv || !camera.ready || (index === s.targetIndex && s.targetProblem)) continue;
    if (s.mode === 'auto' && !Object.values(targetSet(index + 1)).every((id) => camera.markers.some((m) => m.id === id))) continue;
    const sheet = zoneSheetAt(camera, Hinv);
    if (sheet === undefined) continue;
    const old = last.get(index), n = old?.sheet === sheet ? old.n + 1 : 1;
    last.set(index, { sheet, n });
    if (n >= AGREE) s.knowSheet(index, sheet);
  }
}

// getSession: aktīvā sesija; session.setup.sheets — derīgās lapas (fits.js) vai null. busy(logs): vai logā notiek vingrinājums.
export function watchSheets({ getSession, busy }) {
  setInterval(() => {
    const session = getSession();
    if (!session || document.hidden) return;
    const { windowSheets, blockedBy } = session.setup;
    // Nodarbībā mērķus pozīcijām piešķir vadītājs, tāpēc tos nemaina.
    for (const s of session.shooters) {
      const wanted = wantedFor(session.setup, s), own = sheetSetup(session.setup, s), mixed = !!own.ownSheets, only = session.setup.laneNumbers?.(s) || null;
      if (!busy(s) && !s.isActive && !s.isArmed) check(s, wanted, !only && !!blockedBy && !!currentLesson(), !!windowSheets, (index) => wantedAt(session.setup, s, index), only);
      if (!busy(s) && !s.isActive && !s.isDone) { if (own.sheets) s.forgetSheets(); else learn(s); }
      // Pēc pārbaudes: brīdinājumam vajag to lapu, kas pienākas nederīgajam mērķim.
      const at = s.wrongIndex ?? s.targetIndex, need = mixed ? wantedAt(session.setup, s, at) : wanted;
      s.sheetWanted = need;
      // Viena kamera var skatīties uz vairākiem dalībniekiem, kas uzdevumā ir katrs savā vingrinājumā.
      const near = session.setup.sheetsFor ? [...new Set(session.shooters.filter((x) => x.cameras.some((c) => s.cameras.includes(c))).flatMap((x) => sheetSetup(session.setup, x).sheets || []))] : session.setup.sheets;
      s.cameras.forEach((c) => c.twins?.setWanted(near));
      s.sheetPrint = !wanted ? '' : mixed ? `targets/generator.html?${orderQuery([{ id: need[0], n: 1 }], at + 1)}&print=1` : windowSheets ? `targets/generator.html?${orderQuery([{ id: wanted[0], n: 1 }], s.targetIndex + 1)}&print=1`
        : `targets/generator.html?t=${wanted[0]}&n=${session.shooters.length}&print=1`;
    }
  }, CHECK_MS);
}
