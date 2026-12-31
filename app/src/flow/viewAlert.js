// Paziņojums dalībnieka logā, kad kamera vai mērķis nav redzams: animēts zīmējums, iemesls un nākamais solis.
// Tikai rāda. Uztveršanu, kalibrāciju un sērijas gaitu nemaina.
import { opencvState } from '../aruco-opencv.js';
import { isPhoneCamera } from '../camera.js';
import { PERSON_TARGETS } from '../engine/extraTarget.js';
import { applyHomography } from '../homography.js';
import { put, putRaw } from '../i18n.js';
import { sheetById } from '../targets/catalog.js';
import { targetSet } from '../targets/codes.js';
import { SAME } from '../targets/fits.js';
import { sheetImage } from '../targets/picture.js';
import { sheetNames } from '../targets/sheetWatch.js';
import { TARGET_CONFIG } from '../config.js';

// Zīmējumi 64 × 64. Kustība un krāsas ir app.css (.va-*); samazinātas kustības režīmā tie stāv.
const RINGS = '<i class="va-ring"></i><i class="va-ring late"></i>';
const BODY = '<rect class="va-fill" x="10" y="20" width="32" height="24" rx="5"/><path class="va-fill" d="M42 27l12-7v24l-12-7z"/><circle class="va-dim" cx="26" cy="32" r="5"/>';
const SLASH = '<path class="va-slash" d="M12 52L52 12"/>';
const svg = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
let clips = 0; // aizslēga izgriezumam katrā logā savs id
const ART = {
  missing: () => RINGS + svg(BODY + SLASH),
  phone: () => RINGS + svg(`<rect class="va-fill" x="20" y="10" width="24" height="44" rx="5"/><circle class="va-dim" cx="32" cy="21" r="4"/><path class="va-dim" d="M28 48h8"/>${SLASH}`),
  denied: () => RINGS + svg(`${BODY}<g class="va-lock"><path d="M37 44v-4a6 6 0 0 1 12 0v4"/><rect x="33" y="44" width="20" height="14" rx="3"/></g>`),
  // Kameru tur cita programma (logs priekšā).
  busy: () => RINGS + svg(`${BODY}<g class="va-pause"><rect x="32" y="36" width="24" height="18" rx="3"/><path d="M32 42h24"/></g>`),
  // Aizslēgs uzslīd objektīvam un atkal paceļas.
  covered: () => {
    const id = `vaClip${++clips}`;
    return svg(`<defs><clipPath id="${id}"><circle cx="32" cy="32" r="20"/></clipPath></defs><circle class="va-dim va-dash" cx="32" cy="32" r="26"/><circle class="va-fill" cx="32" cy="32" r="20"/><circle class="va-dim" cx="32" cy="32" r="9"/><circle class="va-dot" cx="32" cy="32" r="3"/><g clip-path="url(#${id})"><g class="va-shutter"><rect x="10" y="10" width="44" height="44"/><path d="M12 22h40M12 32h40M12 42h40"/></g></g><circle class="va-accent" cx="32" cy="32" r="20"/>`);
  },
  // Kadri vairs nenāk: attēls apstājies.
  frozen: () => svg(`${BODY}<g class="va-pause"><circle cx="46" cy="46" r="11"/><path d="M43 41.5v9M49 41.5v9"/></g>`),
  // Tēmeklis meklē; stūri ir mērķa četri kodi, redzamie kļūst zaļi.
  target: () => svg('<path class="va-corner" d="M10 22v-8a4 4 0 0 1 4-4h8"/><path class="va-corner" d="M42 10h8a4 4 0 0 1 4 4v8"/><path class="va-corner" d="M54 42v8a4 4 0 0 1-4 4h-8"/><path class="va-corner" d="M22 54h-8a4 4 0 0 1-4-4v-8"/><rect class="va-dim va-dash" x="20" y="20" width="24" height="24"/><g class="va-reticle"><circle cx="32" cy="32" r="7"/><path d="M32 21v4M32 39v4M21 32h4M39 32h4"/><circle class="va-core" cx="32" cy="32" r="1.8"/></g>'),
  // Atrasts cits mērķis: tas krata galvu, zīme X pulsē.
  wrong: () => svg('<g class="va-shake"><path class="va-frame" d="M6 16V9a3 3 0 0 1 3-3h7M48 6h7a3 3 0 0 1 3 3v7M58 48v7a3 3 0 0 1-3 3h-7M16 58H9a3 3 0 0 1-3-3v-7"/><circle class="va-outer" cx="32" cy="32" r="19"/><circle class="va-spin" cx="32" cy="32" r="11.5"/><path class="va-ticks" d="M32 9v6M32 49v6M9 32h6M49 32h6"/><circle class="va-core" cx="32" cy="32" r="4"/></g><g class="va-no"><circle cx="49" cy="49" r="11"/><path d="M45 45l8 8M53 45l-8 8"/></g>'),
  // Divi vienādi mērķi tuvojas vienādības zīmei.
  twin: () => {
    const one = (x, side) => `<circle class="va-tint" cx="${x}" cy="32" r="20"/><circle class="va-inner" cx="${x}" cy="32" r="12"/><circle class="va-bull" cx="${x}" cy="32" r="4.5"/><path d="M${x} 7v8M${x} 49v8M${side}h8"/>`;
    return `<svg viewBox="0 0 96 64" aria-hidden="true"><g class="va-twin">${one(28, '3 32')}</g><g class="va-twin right">${one(68, '85 32')}</g><g class="va-equal"><circle cx="48" cy="32" r="11"/><path d="M43 29h10M43 35h10"/></g></svg>`;
  }
};

// Iemesls -> [zīmējums, virsraksts, paskaidrojums, kods].
const CAMERA_ERRORS = {
  'cam.missing': ['missing', 'alert.missing', 'alert.missingHint', 'ERR_CAM_01'],
  'cam.lost': ['missing', 'alert.lost', 'alert.missingHint', 'ERR_CAM_01'],
  'cam.lostPhone': ['phone', 'alert.phone', 'alert.phoneHint', 'ERR_CAM_05'],
  'cam.denied': ['denied', 'alert.denied', 'alert.deniedHint', 'ERR_CAM_06'],
  'cam.insecure': ['denied', 'alert.denied', 'alert.insecureHint', 'ERR_CAM_06'],
  'cam.busy': ['busy', 'alert.busy', 'alert.busyHint', 'ERR_CAM_07'],
  'cam.failed': ['missing', 'alert.failed', 'alert.failedHint', 'ERR_CAM_08']
};

// Kameras stāvoklis. Svarīgākais pirmais: kameras nav > attēls apstājies > melns > aizsegta vai tumšs.
// Kamēr attēlā redz kaut vienu mērķa kodu, kamera nav aizsegta, lai cik tumšs būtu attēls (IR kamera ar filtru).
function cameraAlert(camera, small) {
  if (camera.error) {
    const [art, title, hint, code] = CAMERA_ERRORS[camera.error] || CAMERA_ERRORS['cam.failed'];
    return { art, title, hint, code };
  }
  if (camera.frozen) return { art: 'frozen', title: 'alert.frozen', hint: isPhoneCamera(camera.requestedDeviceId) ? 'alert.frozenPhoneHint' : 'alert.frozenHint', code: 'WARN_CAM_09', small, warn: true };
  if (camera.markers.length) return null;
  if (camera.dark) return { art: 'covered', title: 'alert.dark', hint: 'alert.darkHint', code: 'WARN_CAM_02', small, warn: true };
  if (camera.covered) return { art: 'covered', title: camera.covered === 'hand' ? 'alert.covered' : 'alert.dim', hint: 'alert.coveredHint', code: 'WARN_CAM_02', small, warn: true };
  return null;
}

const seenCodes = (camera, ids) => ids.map((id) => camera.markers.some((m) => m.id === id));

// Ar vairākiem mērķiem vienā attēlā kartīte nosauc mērķa numuru.
const NAMED = { 'phase.lost': 'alert.lostN', 'phase.moved': 'alert.movedN', 'phase.notFound': 'alert.notFoundN', 'alert.partly': 'alert.partlyN' };
const named = (info, n) => ({ ...info, title: NAMED[info.title], titleParams: { n } });
const movedAlert = (camera, ids) => ({ art: 'target', title: 'phase.moved', hint: 'alert.movedHint', code: 'SCAN_TGT_03', small: true, warn: true, seen: seenCodes(camera, ids) });
const lostAlert = (camera, ids, n, wait = 0) => targetAlert(camera, ids, n, seenCodes(camera, ids).some(Boolean) ? 'alert.partly' : 'phase.lost', wait);
const idList = ({ topLeft, topRight, bottomRight, bottomLeft }) => [topLeft, topRight, bottomRight, bottomLeft];

function targetAlert(camera, ids, n, title, wait) {
  const seen = seenCodes(camera, ids), count = seen.filter(Boolean).length;
  // Kadrā ir cita numura lapa: „parādi visu lapu” te maldinātu.
  const other = count ? 0 : Array.from({ length: PERSON_TARGETS }, (_, i) => i + 1).find((k) => k !== n && seenCodes(camera, Object.values(targetSet(k))).every(Boolean));
  return { art: 'target', title, hint: other ? 'alert.otherHint' : 'alert.targetHint', params: other ? { n, other } : { n: count }, code: 'SCAN_TGT_03', small: true, seen, wait };
}

// Kamera redz nederīgu lapu, un tās kods vēl ir kadrā.
function wrongTarget(shooter, camera, index) {
  if (!shooter.isWrongTarget(index) || !shooter.sheetWanted || !seenCodes(camera, Object.values(targetSet(index + 1))).some(Boolean) && shooter.mode === 'auto') return null;
  const Hinv = index === shooter.targetIndex ? shooter.Hinv : shooter.extras.find((x) => x.index === index)?.Hinv;
  const { wrongSheet: seen, sheetWanted: wanted } = shooter;
  return { art: 'wrong', title: 'alert.wrong', hint: 'sheet.wrong', params: { seen: sheetNames([seen]), name: sheetNames(wanted) }, code: 'ERR_TGT_05', small: true, print: shooter.sheetPrint, printText: 'alert.printNeeded', found: { camera, Hinv, seen, need: wanted[0] } };
}
export const wrongInView = (shooter) => !!shooter.wrongSheet && shooter.wrongSheet !== SAME && !!wrongTarget(shooter, shooter.camera, shooter.targetIndex);

// Ko dalībnieka logā rādīt; null: viss kārtībā. small: josla apakšā, lai attēls paliek redzams.
// Rezultātā (isDone) kameras attēla logā nav, tāpēc nav arī brīdinājuma; tas atgriežas ar nākamo sēriju.
export function alertOf(shooter) {
  const { camera } = shooter;
  if (shooter.isDone || (camera.error ? camera.retrying : !camera.ready)) return null;
  // Manuāli noteiktam mērķim tumšs attēls var būt tīšs (īsa ekspozīcija), tāpēc to neaizklāj.
  const blind = cameraAlert(camera, shooter.mode === 'manual' && !!shooter.H);
  if (blind) return blind;
  // Divām lapām viens numurs (nosaka shooter.twinTarget): kuru no tām skaitīt, nav zināms.
  if (shooter.twinTarget && !shooter.isActive) return { art: 'twin', title: 'alert.twin', hint: 'alert.twinHint', params: { n: shooter.twinTarget }, code: 'WARN_DUP_04', small: true, warn: true, print: shooter.twinPrint };
  const wrong = wrongTarget(shooter, camera, shooter.targetIndex) || shooter._sameCamera.map((x) => wrongTarget(shooter, camera, x.index)).find(Boolean);
  if (wrong) return wrong;
  const n = shooter.targetIndex + 1, ids = shooter._idList(), extras = shooter._sameCamera, one = !extras.length;
  if (shooter.targetProblem) {
    const info = shooter.targetProblem === 'moved' ? movedAlert(camera, ids) : lostAlert(camera, ids, n);
    return one ? info : named(info, n);
  }
  // Mērķis vēl nav atrasts: vispirms ļauj iekārtoties, tikai tad paskaidro.
  if (!shooter.H && shooter.mode === 'auto' && opencvState() === 'ready') {
    const info = targetAlert(camera, ids, n, 'phase.notFound', 2500);
    return one ? info : named(info, n);
  }
  // Pārējie šīs personas mērķi tajā pašā attēlā.
  const bad = extras.find((x) => x.problem);
  if (bad) return named(bad.problem === 'moved' ? movedAlert(camera, idList(bad.ids)) : lostAlert(camera, idList(bad.ids), bad.index + 1), bad.index + 1);
  return null;
}

// Papildu kameras attēls (flow/camGrid.js): tie paši stāvokļi pēc šīs kameras un šī mērķa.
export function alertOfPost(shooter, post) {
  const camera = post.camera || shooter.camera;
  if (shooter.isDone || (camera.error ? camera.retrying : !camera.ready)) return null;
  const blind = cameraAlert(camera, false);
  if (blind) return blind;
  if (opencvState() !== 'ready') return null;
  const list = idList(post.ids);
  const wrong = post.H && wrongTarget(shooter, camera, post.index);
  if (wrong) return wrong;
  if (!post.H) return targetAlert(camera, list, post.index + 1, 'phase.notFound', 2500);
  if (post.problem === 'moved') return movedAlert(camera, list);
  // Tāpat kā galvenajam mērķim: sērijā pietiek ar diviem kodiem, pirms tās vajag trīs.
  return seenCodes(camera, list).filter(Boolean).length < (shooter.isActive || shooter.isArmed ? 2 : 3) ? targetAlert(camera, list, post.index + 1, 'phase.lost', 1500) : null;
}

// Atsevišķs lodziņš: kas atrasts (dzīvs kameras attēls) un kas vajadzīgs.
function foundPanel(root) {
  const box = document.createElement('div');
  box.className = 'va-found hidden';
  box.innerHTML = '<figure class="bad"><figcaption data-i18n="alert.found"></figcaption><canvas width="176" height="248"></canvas><b></b></figure><figure class="good"><figcaption data-i18n="alert.needed"></figcaption><canvas width="176" height="248"></canvas><b></b></figure>';
  root.prepend(box);
  const [live, need] = box.querySelectorAll('canvas'), names = box.querySelectorAll('b'), caps = box.querySelectorAll('figcaption');
  let drawn = 0, art = null;
  return (found) => {
    box.classList.toggle('hidden', !found);
    if (!found) { art = null; return; }
    put(caps[0], 'alert.found'); put(caps[1], 'alert.needed');
    putRaw(names[0], sheetNames([found.seen])); putRaw(names[1], sheetNames([found.need]));
    const image = sheetImage(sheetById(found.need));
    if (image !== art && image.complete && image.naturalWidth) { need.getContext('2d').drawImage(image, 0, 0, need.width, need.height); art = image; }
    if (performance.now() - drawn < 200) return;
    drawn = performance.now();
    drawFound(live, found);
  };
}
// Kameras kadra daļa ap atrasto lapu, ar nelielu malu.
function drawFound(canvas, { camera, Hinv }) {
  const { video } = camera, g = canvas.getContext('2d'), A = TARGET_CONFIG.targetAspect;
  if (!Hinv || !video?.videoWidth) return;
  const pts = [[0, 0], [1, 0], [1, A], [0, A]].map(([u, v]) => { const p = applyHomography(Hinv, u, v); return [p.x * video.videoWidth, p.y * video.videoHeight]; });
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
  const k = Math.min(canvas.width / w, canvas.height / h) * 0.94;
  g.fillStyle = '#0a0d0e'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.drawImage(video, (canvas.width - w * k) / 2 - x * k, (canvas.height - h * k) / 2 - y * k, video.videoWidth * k, video.videoHeight * k);
}

// Piesaista esošam elementam .view-alert; atgriež funkciju, kas parāda alertOf rezultātu.
export function viewAlert(root) {
  const art = root.querySelector('.va-art'), title = root.querySelector('.va-title'), hint = root.querySelector('.va-hint'), code = root.querySelector('.va-code-no'), print = root.querySelector('.va-print');
  let panel = null; // lodziņu veido tikai tad, kad tas vajadzīgs
  const found = (x) => { if (x) panel ||= foundPanel(root); panel?.(x); };
  let shown = '', since = null, waiting = '';
  return (info) => {
    if (!info?.wait) { since = null; waiting = ''; }
    else { if (waiting !== info.title) { waiting = info.title; since = null; } since ??= performance.now(); if (performance.now() - since < info.wait) info = null; }
    root.classList.toggle('hidden', !info);
    found(info?.found);
    if (!info) { shown = ''; return; }
    root.classList.toggle('small', !!info.small);
    root.classList.toggle('warn', !!info.warn);
    if (shown !== info.art) {
      shown = info.art;
      art.innerHTML = ART[info.art]();
      art.dataset.art = info.art;
    }
    if (code.textContent !== info.code) code.textContent = info.code;
    print.classList.toggle('hidden', !info.print);
    if (info.print) put(print, info.printText || 'alert.twinPrint');
    if (info.print && print.getAttribute('href') !== info.print) print.href = info.print;
    put(title, info.title, info.titleParams);
    put(hint, info.hint, info.params);
    if (info.seen) art.querySelectorAll('.va-corner').forEach((node, i) => node.classList.toggle('on', info.seen[i]));
  };
}

export const ALERT_BODY = '<div class="va-art"></div><div class="va-text"><span class="va-code-no" aria-hidden="true"></span><strong class="va-title"></strong><span class="va-hint"></span></div><a class="btn-link va-print hidden" target="_blank" rel="noopener" data-i18n="alert.twinPrint"></a>';

// Kartīte bez pogas, ko ielikt pie jebkura kameras attēla.
export function makeAlert() {
  const root = document.createElement('div');
  root.className = 'view-alert hidden';
  root.setAttribute('role', 'alert');
  root.innerHTML = `<div class="va-card">${ALERT_BODY}</div>`;
  return { root, show: viewAlert(root) };
}
