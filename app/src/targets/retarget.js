// Ko darīt, kad loga mērķis pazudis un kamera visā attēlā redz citu mērķi.
//   Iepriekš šajā logā lietots mērķis atkal redzams: paņem automātiski.
//   Lapa, kas šajā kamerā vēl nav bijusi: paņem automātiski.
//   Lapa, kas kamerā jau bija redzama un ko neviens nelieto: jautā „Izmantot” vai „Neizmantot”.
// Sērijas laikā mērķi maina tikai ar ieslēgtu „Mērķa maiņa sērijas laikā” un tikai tad, ja pagriezta kamera
// (shooter.turnTo): iepriekšējie šāvieni paliek. Roka priekšā mērķim nav pagriezta kamera.
// Cita dalībnieka mērķi neaiztiek. Atskaites, testa un vingrinājumu laikā mērķus nemaina. Nodarbībā mērķus piešķir vadītājs.
// Uztveršanu nemaina. Mērķa pirmo atrašanu dara session.js _claimTargets.
import { TARGET_CONFIG } from '../config.js';
import { calibrationFromMarkers } from '../aruco-opencv.js';
import { t } from '../i18n.js';
import { confirmAction, toast } from '../ui.js';
import { currentLesson } from '../flow/lesson.js';
import { BASE_TARGETS } from './codes.js';
import { sheetAt, MIN_MATCH, wrongSheet, zoneSheetAt } from './sheetCheck.js';
import { wantedFor } from './fits.js';
import { sheetNames } from './sheetWatch.js';

const TICK_MS = 200;
const STEADY_MS = 800;   // tik ilgi jaunajai lapai jābūt redzamai ar visiem četriem kodiem
const HIDDEN_MS = 3000;  // jau redzamu lapu ņem vai piedāvā tikai tad, ja savs mērķis pazudis tik ilgi (priekšā var būt roka)
const KNOWN_MS = 1500;   // tik ilgi redzēta lapa skaitās „jau bijusi kamerā”
const LOST_MS = 500;     // sērijas laikā: tik ilgi savs mērķis nav savā vietā
const STILL = 0.02;      // lapas centra kustība (kadra daļās), līdz kurai tā skaitās mierīga
const TURNED = 0.05;     // pēc šādas nobīdes jau redzētai lapai skaidrs, ka pagriezta kamera
const GONE_MS = 1000;    // piedāvātā lapa pazudusi: jautājumu aizver

const codes = (camera, i) => Object.values(BASE_TARGETS[i].ids).filter((id) => camera.markers.some((m) => m.id === id)).length;
const twice = (camera, i) => Object.values(BASE_TARGETS[i].ids).some((id) => camera.doubled?.has(id));

// Lapas centrs kadrā (0..1), ja redzami visi četri kodi; citādi null.
function centre(camera, i) {
  const ids = Object.values(BASE_TARGETS[i].ids), found = ids.map((id) => camera.markers.find((m) => m.id === id));
  if (!found.every(Boolean)) return null;
  const all = found.flatMap((m) => m.corners);
  return { x: all.reduce((n, p) => n + p.x, 0) / all.length, y: all.reduce((n, p) => n + p.y, 0) / all.length };
}
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const DONE = { back: 'sheet.next.back', taken: 'sheet.next.taken' };

const states = new WeakMap(); // logs -> stāvoklis
function stateOf(s) {
  let st = states.get(s);
  if (!st || st.camera !== s.camera) {
    st = { camera: s.camera, index: s.targetIndex, used: new Set(), seen: new Map(), last: new Map(), steady: new Map(), place: new Map(), declined: new Set(), lostAt: null };
    states.set(s, st);
  }
  // Mērķi nomainījis kāds cits (cilvēks loga iestatījumos): iepriekšējie vairs nav „savi”.
  if (st.index !== s.targetIndex) { st.index = s.targetIndex; st.used.clear(); st.declined.delete(s.targetIndex); st.lostAt = null; }
  return st;
}

// Atzīmē, kas kamerā redzams, un cik ilgi savs mērķis pazudis.
function look(s, st, now) {
  const n4 = codes(s.camera, s.targetIndex);
  // Pagriežot kameru, vecā lapa var palikt kadra malā pa daļai: tad tā vairs nav savā vietā un skaitās pazudusi.
  const slid = s.isActive && s.settings.turning && n4 >= 2 && n4 < 4 && s._turnShift(s.camera.markers) > TURNED;
  const own = n4 >= 2 && !slid;
  if (s.H) st.used.add(s.targetIndex);
  if (own || !s.H) st.lostAt = null; else st.lostAt ??= now;
  BASE_TARGETS.forEach((_, i) => {
    const n = codes(s.camera, i);
    if (own && n >= 2) { st.seen.set(i, (st.seen.get(i) || 0) + TICK_MS); st.last.set(i, now); }
    const at = n === 4 ? centre(s.camera, i) : null, old = st.steady.get(i);
    if (!at) st.steady.delete(i);
    else if (!old || far(old.at, at) > STILL) st.steady.set(i, { at, since: now });
    // Kur lapa bija, kamēr kamera stāvēja mierīgi.
    if (own && !s.targetProblem && !s._moveTo) { if (at) st.place.set(i, at); else st.place.delete(i); }
  });
}

// Lapa bija redzama arī brīdī, kad pazuda savs mērķis.
const beside = (st, i) => (st.last.get(i) ?? -Infinity) >= st.lostAt - GONE_MS;

// Sērijas laikā: uz kuru mērķi kamera pagriezta. Lapa parādījusies no jauna vai stipri pārvietojusies kadrā.
function turned(s, st, wanted, now) {
  return BASE_TARGETS.findIndex((x, i) => {
    const at = st.steady.get(i);
    if (i === s.targetIndex || !at || now - at.since < STEADY_MS || twice(s.camera, i) || s.targetOwner?.(i)) return false;
    const was = st.place.get(i);
    // Ja miera stāvoklī lapa nebija redzama visa, tagad tā ir iebraukusi kadrā.
    if (beside(st, i) && was && far(was, at.at) <= TURNED) return false;
    const cal = calibrationFromMarkers(s.camera.markers, x.ids, TARGET_CONFIG);
    return !!cal && !(wanted && wrongSheet(sheetAt(s.camera, cal.Hinv), wanted));
  });
}

function candidates(s, st, wanted, now) {
  const list = [];
  BASE_TARGETS.forEach((x, i) => {
    if (i === s.targetIndex || now - (st.steady.get(i)?.since ?? now) < STEADY_MS || twice(s.camera, i) || s.targetOwner?.(i)) return;
    const used = st.used.has(i), known = (st.seen.get(i) || 0) >= KNOWN_MS;
    if (beside(st, i) && now - st.lostAt < HIDDEN_MS) return;
    if (!used && known && st.declined.has(i)) return;
    list.push({ i, ids: x.ids, how: used ? 'back' : known ? 'ask' : 'taken' });
  });
  const rate = { back: 0, taken: 1, ask: 2 };
  list.sort((a, b) => rate[a.how] - rate[b.how]);
  for (const c of list) {
    const cal = calibrationFromMarkers(s.camera.markers, c.ids, TARGET_CONFIG);
    const like = cal && sheetAt(s.camera, cal.Hinv);
    c.sheet = like?.[0].score >= MIN_MATCH ? like[0].id : '';
    c.wrong = !!wanted && !!wrongSheet(like, wanted);
  }
  // Vingrinājumam derīga lapa vispirms. Nederīgu, kas jau stāvēja kamerā, nepiedāvā; jaunu paņem, lai logs
  // parādītu, kas ar to nav kārtībā (sheetWatch.js sākt neļauj un pats pāriet uz derīgu, tiklīdz to redz).
  return list.find((c) => !c.wrong) || list.find((c) => c.how !== 'ask');
}

export function watchLost({ getSession, busy }) {
  let asking = null; // { s, i, gone, stale }

  const who = (session, s) => (session.shooters.length > 1 ? `${s._label}: ` : '');
  const take = (s, i) => { states.get(s).index = i; s.setTarget(i); };
  const calm = (session) => !busy() && !session.isBusy;
  const waiting = (s) => s.targetProblem === 'lost' && s.camera.ready && (s.isReady || (!s.isDone && !s.isArmed && !s.isActive));

  async function ask(session, s, c) {
    const mine = asking = { s, i: c.i, session, gone: null, stale: false };
    const yes = await confirmAction({
      title: 'sheet.next.title', text: 'sheet.next.ask', ok: 'sheet.next.use', cancel: 'sheet.next.skip', okClass: 'go',
      params: { n: c.i + 1, who: who(session, s), sheet: c.sheet ? ` (${sheetNames([c.sheet])})` : '' }
    });
    asking = null;
    if (mine.stale || getSession() !== session) return;
    if (!yes) { states.get(s)?.declined.add(c.i); return; }
    // Kamēr logs bija atvērts, mērķi varēja paņemt cits dalībnieks.
    if (calm(session) && waiting(s) && !s.targetOwner?.(c.i)) take(s, c.i);
  }

  // Jautājums vairs nav vajadzīgs: savs mērķis atgriezies, piedāvātais pazudis vai sākusies sērija.
  function watchQuestion(now) {
    const { s, i, session } = asking;
    if (codes(s.camera, i) >= 2) asking.gone = null; else asking.gone ??= now;
    if (getSession() === session && calm(session) && waiting(s) && !s.targetOwner?.(i) && !(asking.gone && now - asking.gone > GONE_MS)) return;
    asking.stale = true;
    document.getElementById('confirmDlg').close();
  }

  setInterval(() => {
    const session = getSession(), now = performance.now();
    if (asking) watchQuestion(now);
    if (!session || document.hidden) return;
    const { blockedBy } = session.setup, lesson = !!blockedBy && !!currentLesson();
    for (const s of session.shooters) {
      const wanted = wantedFor(session.setup, s);
      if (s.mode !== 'auto' || !s.camera.ready) continue;
      const st = stateOf(s);
      look(s, st, now);
      // Vairākus mērķus vienam cilvēkam izvēlas pats cilvēks, tāpēc tos nemaina.
      if (asking || lesson || s.extras.length || st.lostAt === null || busy(s)) continue;
      if (s.isLive || s.isPaused) {
        const next = s.settings.turning && now - st.lostAt >= LOST_MS ? turned(s, st, wanted, now) : -1;
        if (next < 0 || !s.turnTo(next)) continue;
        st.index = next;
        // Brīvajā treniņā otrā lapa var būt cita: punktus skaita pēc tās zonām.
        if (!session.setup.sheets) s.knowSheet(next, zoneSheetAt(s.camera, s.Hinv));
        toast('sheet.next.turned', 'ok', { n: next + 1, who: who(session, s) });
        continue;
      }
      if (!waiting(s) || !calm(session)) continue;
      const c = candidates(s, st, wanted, now);
      if (!c) continue;
      if (c.how === 'ask') { if (!document.querySelector('dialog[open]')) ask(session, s, c); continue; }
      take(s, c.i);
      toast(DONE[c.how], 'ok', { n: c.i + 1, who: who(session, s) });
    }
  }, TICK_MS);
}
