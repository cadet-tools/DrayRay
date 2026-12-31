// Paziņojums dalībnieka logā, kad kamera vai mērķis nav redzams: animēts zīmējums, iemesls un nākamais solis.
// Tikai rāda. Uztveršanu, kalibrāciju un sērijas gaitu nemaina.
import { put } from '../i18n.js';

const CAMERA = `<g class="va-cam"><rect x="22" y="26" width="84" height="56" rx="14"/><path d="M64 82v18M42 112c0-8 9-12 22-12s22 4 22 12z"/><circle cx="64" cy="54" r="18"/><circle class="va-lens" cx="64" cy="54" r="9"/></g><circle class="va-led" cx="94" cy="38" r="3"/>`;
const PHONE = '<g class="va-cam"><rect x="38" y="14" width="52" height="98" rx="10"/><circle cx="64" cy="42" r="14"/><circle class="va-lens" cx="64" cy="42" r="7"/><path d="M56 102h16"/></g>';
const SCREEN = '<g class="va-screen"><rect x="168" y="32" width="62" height="46" rx="6"/><path d="M199 78v14M182 92h34"/></g>';
const CROSS = '<path class="va-cross" d="M130 46l16 16M146 46l-16 16"/>';

const ART = {
  // Vads ar spraudni tuvojas ligzdai un atkal attālinās.
  missing: `${CAMERA}<g class="va-plug"><path class="va-wire" d="M106 54h34"/><rect x="140" y="43" width="22" height="22" rx="4"/><path class="va-wire" d="M162 49h8M162 59h8"/></g><path class="va-socket" d="M212 36h-14v36h14M198 49h8M198 59h8"/>`,
  // Vāciņš uzslīd objektīvam, un skats nodziest.
  covered: `${CAMERA}<g class="va-rays"><path d="M118 36l24-12M122 54h28M118 72l24 12"/></g><g class="va-cap"><circle cx="64" cy="54" r="24"/><path d="M54 54h20"/></g>`,
  // Kadri iet uz ekrānu un apstājas pusceļā.
  frozen: `${CAMERA}<g class="va-frames"><rect x="112" y="49" width="9" height="9" rx="2"/><rect x="112" y="49" width="9" height="9" rx="2"/></g>${CROSS}${SCREEN}`,
  phone: `${PHONE}<g class="va-frames"><rect x="98" y="49" width="9" height="9" rx="2"/><rect x="98" y="49" width="9" height="9" rx="2"/></g>${CROSS}${SCREEN}`,
  denied: `${CAMERA}<g class="va-lock"><path d="M160 54V44a14 14 0 0 1 28 0v10"/><rect x="152" y="54" width="44" height="34" rx="6"/><path d="M174 67v9"/></g>`
};
// Mērķa lapa ar četriem stūra kodiem: redzamie ir zaļi, trūkstošie pulsē.
const SHEET = '<svg viewBox="0 0 48 60" aria-hidden="true"><rect class="va-paper" x="2" y="2" width="44" height="56" rx="3"/><circle cx="24" cy="30" r="9"/><circle cx="24" cy="30" r="3"/>'
  + [[6, 6], [34, 6], [34, 46], [6, 46]].map(([x, y]) => `<rect class="va-code" x="${x}" y="${y}" width="8" height="8" rx="1"/>`).join('') + '</svg>';

// Iemesls -> [zīmējums, virsraksts, paskaidrojums].
const CAMERA_ERRORS = {
  'cam.missing': ['missing', 'alert.missing', 'alert.missingHint'],
  'cam.lost': ['missing', 'alert.lost', 'alert.missingHint'],
  'cam.lostPhone': ['phone', 'alert.phone', 'alert.phoneHint'],
  'cam.denied': ['denied', 'alert.denied', 'alert.deniedHint'],
  'cam.insecure': ['denied', 'alert.denied', 'alert.insecureHint'],
  'cam.busy': ['frozen', 'alert.busy', 'alert.busyHint'],
  'cam.failed': ['frozen', 'alert.failed', 'alert.failedHint']
};

// Ko logā rādīt; null: viss kārtībā. small: josla apakšā, lai attēls vai rezultāts paliek redzams.
export function alertOf(shooter) {
  const { camera } = shooter;
  if (camera.error) {
    if (camera.retrying) return null;
    const [art, title, hint] = CAMERA_ERRORS[camera.error] || CAMERA_ERRORS['cam.failed'];
    return { art, title, hint, small: shooter.isDone };
  }
  if (!camera.ready || shooter.isDone) return null;
  // Manuāli noteiktam mērķim tumšs attēls var būt tīšs (īsa ekspozīcija), tāpēc to neaizklāj.
  const small = shooter.mode === 'manual' && !!shooter.H;
  if (camera.frozen) return { art: 'frozen', title: 'alert.frozen', hint: 'alert.frozenHint', small };
  if (camera.dark || camera.covered) return { art: 'covered', title: 'alert.covered', hint: camera.dark ? 'alert.darkHint' : 'alert.coveredHint', small };
  if (!shooter.targetProblem) return null;
  const moved = shooter.targetProblem === 'moved';
  const seen = shooter._idList().map((id) => camera.markers.some((m) => m.id === id));
  return { art: 'sheet', title: moved ? 'phase.moved' : 'phase.lost', hint: moved ? 'alert.movedHint' : 'alert.targetHint', params: { n: seen.filter(Boolean).length }, small: true, warn: moved, seen };
}

// Piesaista esošam elementam .view-alert; atgriež funkciju, kas parāda alertOf rezultātu.
export function viewAlert(root) {
  const art = root.querySelector('.va-art'), title = root.querySelector('.va-title'), hint = root.querySelector('.va-hint');
  let shown = '';
  return (info) => {
    root.classList.toggle('hidden', !info);
    if (!info) { shown = ''; return; }
    root.classList.toggle('small', !!info.small);
    root.classList.toggle('warn', !!info.warn);
    if (shown !== info.art) {
      shown = info.art;
      art.innerHTML = info.art === 'sheet' ? SHEET : `<svg viewBox="0 0 240 124" aria-hidden="true">${ART[info.art]}</svg>`;
      art.dataset.art = info.art;
    }
    put(title, info.title);
    put(hint, info.hint, info.params);
    if (info.seen) art.querySelectorAll('.va-code').forEach((node, i) => node.classList.toggle('on', info.seen[i]));
  };
}

export const ALERT_BODY = '<div class="va-art"></div><div class="va-text"><strong class="va-title"></strong><span class="va-hint"></span></div>';
