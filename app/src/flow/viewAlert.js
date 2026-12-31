// Paziņojums dalībnieka logā, kad kamera vai mērķis nav redzams: animēts zīmējums, iemesls un nākamais solis.
// Tikai rāda. Uztveršanu, kalibrāciju un sērijas gaitu nemaina.
import { opencvState } from '../aruco-opencv.js';
import { isPhoneCamera } from '../camera.js';
import { PERSON_TARGETS } from '../engine/extraTarget.js';
import { targetSet } from '../targets/codes.js';
import { put } from '../i18n.js';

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

function targetAlert(camera, ids, n, title, wait) {
  const seen = seenCodes(camera, ids), count = seen.filter(Boolean).length;
  // Kadrā ir cita numura lapa: „parādi visu lapu” te maldinātu.
  const other = count ? 0 : Array.from({ length: PERSON_TARGETS }, (_, i) => i + 1).find((k) => k !== n && seenCodes(camera, Object.values(targetSet(k))).every(Boolean));
  return { art: 'target', title, hint: other ? 'alert.otherHint' : 'alert.targetHint', params: other ? { n, other } : { n: count }, code: 'SCAN_TGT_03', small: true, seen, wait };
}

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
  if (shooter.targetProblem === 'moved') return { art: 'target', title: 'phase.moved', hint: 'alert.movedHint', code: 'SCAN_TGT_03', small: true, warn: true, seen: seenCodes(camera, shooter._idList()) };
  const n = shooter.targetIndex + 1;
  if (shooter.targetProblem) return targetAlert(camera, shooter._idList(), n, 'phase.lost', 0);
  // Mērķis vēl nav atrasts: vispirms ļauj iekārtoties, tikai tad paskaidro.
  if (!shooter.H && shooter.mode === 'auto' && opencvState() === 'ready') return targetAlert(camera, shooter._idList(), n, 'phase.notFound', 2500);
  return null;
}

// Papildu kameras attēls (flow/camGrid.js): tie paši stāvokļi pēc šīs kameras un šī mērķa.
export function alertOfPost(shooter, post) {
  const { camera } = post;
  if (shooter.isDone || (camera.error ? camera.retrying : !camera.ready)) return null;
  const blind = cameraAlert(camera, false);
  if (blind) return blind;
  if (opencvState() !== 'ready') return null;
  const { ids } = post, list = [ids.topLeft, ids.topRight, ids.bottomRight, ids.bottomLeft];
  if (!post.H) return targetAlert(camera, list, post.index + 1, 'phase.notFound', 2500);
  // Tāpat kā galvenajam mērķim: divi redzami kodi vēl skaitās redzams mērķis.
  return seenCodes(camera, list).filter(Boolean).length < 2 ? targetAlert(camera, list, post.index + 1, 'phase.lost', 1500) : null;
}

// Piesaista esošam elementam .view-alert; atgriež funkciju, kas parāda alertOf rezultātu.
export function viewAlert(root) {
  const art = root.querySelector('.va-art'), title = root.querySelector('.va-title'), hint = root.querySelector('.va-hint'), code = root.querySelector('.va-code-no'), print = root.querySelector('.va-print');
  let shown = '', since = null, waiting = '';
  return (info) => {
    if (!info?.wait) { since = null; waiting = ''; }
    else { if (waiting !== info.title) { waiting = info.title; since = null; } since ??= performance.now(); if (performance.now() - since < info.wait) info = null; }
    root.classList.toggle('hidden', !info);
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
    if (info.print && print.getAttribute('href') !== info.print) print.href = info.print;
    put(title, info.title);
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
