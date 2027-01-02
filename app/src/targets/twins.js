// Divas lapas ar vienu numuru vienā kadrā: atstāj tās lapas kodus, kas der vingrinājumam, otras lapas kodus izlaiž.
// Kodus sadala pa lapām pēc ģeometrijas, veidu nosaka sheetCheck.js. Ja der abas vai nav skaidrs, neko neizlaiž:
// tad kodi paliek divās vietās (camera.doubled) un sākt nevar.
import { TARGET_CONFIG } from '../config.js';
import { calibrationFromMarkers, markerModelCorners } from '../aruco-opencv.js';
import { applyHomography } from '../homography.js';
import { MAX_SETS, targetSet } from './codes.js';
import { sheetAt, sureKind } from './sheetCheck.js';

const CHECK_MS = 400;
const AGREE = 2;        // tik reižu pēc kārtas vienāds lēmums
const ALONE_MS = 2000;  // otra lapa vairs nav redzama: nav ko izlaist
const HIDDEN_MS = 10000; // derīgā aizsegta: otru lapu tās vietā neņem tik ilgi

const KEYS = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'];
const numberOf = new Map();
for (let n = 1; n <= MAX_SETS; n++) for (const id of Object.values(targetSet(n))) numberOf.set(id, n);
const model = markerModelCorners(TARGET_CONFIG);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const side = (m) => far(m.corners[0], m.corners[1]);

// Vai visi četri kodi tiešām ir vienas lapas stūri: modelis sakrīt ar visiem 16 punktiem.
function sheetOf(four, ids) {
  const cal = calibrationFromMarkers(four, ids, TARGET_CONFIG);
  if (!cal) return null;
  const limit = 0.2 * Math.min(...four.map(side));
  const fits = four.every((m, k) => model[KEYS[k]].every((p, c) => far(applyHomography(cal.Hinv, p.x, p.y), m.corners[c]) < limit));
  return fits ? { markers: four, Hinv: cal.Hinv } : null;
}

export function sheetsOf(markers, n) {
  const ids = targetSet(n), lists = KEYS.map((k) => markers.filter((m) => m.id === ids[k]));
  if (lists.some((l) => !l.length || l.length > 4)) return [];
  return lists.reduce((all, l) => all.flatMap((a) => l.map((m) => [...a, m])), [[]]).map((four) => sheetOf(four, ids)).filter(Boolean);
}

export class Twins {
  constructor() {
    this.wanted = null;      // vingrinājumam derīgās lapas; null — der jebkura
    this.known = new Map();  // numurs -> { keep, drop: Map(kods -> centrs) , keepAt, dropAt }
    this.guess = new Map();
    this.checked = new Map();
  }

  setWanted(wanted) {
    const key = wanted?.join() || '';
    if (key === this.key) return;
    this.key = key;
    this.wanted = wanted;
    this.known.clear(); this.guess.clear(); this.checked.clear();
  }

  _decide(n, markers, camera, now) {
    if (now - (this.checked.get(n) ?? -Infinity) < CHECK_MS) return false;
    this.checked.set(n, now);
    const sheets = sheetsOf(markers, n);
    if (sheets.length < 2 || !this.wanted) return false;
    const kinds = sheets.map((s) => sureKind(sheetAt(camera, s.Hinv)));
    if (kinds.includes('')) return false; // neskaidrs: paliek iepriekšējais lēmums
    const good = sheets.filter((_, i) => this.wanted.includes(kinds[i]));
    if (good.length !== 1) { this.known.delete(n); this.guess.delete(n); return false; }
    const places = (s) => new Map(s.markers.map((m) => [m.id, m.center]));
    const next = { keep: places(good[0]), drop: sheets.filter((s) => s !== good[0]).map(places), keepAt: now, dropAt: now };
    const first = [...next.keep.keys()][0], old = this.known.get(n), last = this.guess.get(n);
    const same = (x) => x && far(x.keep.get(first), next.keep.get(first)) < 0.05;
    this.guess.set(n, { keep: next.keep, times: same(last) ? last.times + 1 : 1 });
    if (this.guess.get(n).times < AGREE) return false;
    this.known.set(n, next);
    return !same(old);
  }

  // Atgriež { markers, changed }: changed — numuri, kam tikko izvēlēta cita lapa.
  pick(markers, camera, doubled, now) {
    const changed = [];
    for (const n of new Set([...doubled].map((id) => numberOf.get(id)).filter(Boolean))) if (this._decide(n, markers, camera, now)) changed.push(n);
    if (!this.known.size) return { markers, changed };
    const skip = new Set();
    for (const [n, k] of this.known) {
      for (const m of markers) {
        if (numberOf.get(m.id) !== n) continue;
        const to = far(m.center, k.keep.get(m.id));
        const other = k.drop.reduce((a, d) => (far(m.center, d.get(m.id)) < far(m.center, a.get(m.id)) ? d : a));
        if (far(m.center, other.get(m.id)) < to) { skip.add(m); other.set(m.id, m.center); k.dropAt = now; } else { k.keep.set(m.id, m.center); k.keepAt = now; }
      }
      if (now - k.dropAt > ALONE_MS || now - k.keepAt > HIDDEN_MS) { this.known.delete(n); this.guess.delete(n); }
    }
    return { markers: markers.filter((m) => !skip.has(m)), changed };
  }
}
