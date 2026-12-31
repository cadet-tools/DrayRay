// Uzrauga, vai katrā logā kamerai priekšā ir vingrinājumam derīga lapa. Ja nav, sēriju sākt nevar (shooter.wrongSheet).
// Ja kamerā redzama arī derīga lapa ar citu numuru, logs pāriet uz to. Sērijas laikā nesalīdzina, lai uztveršanu nekavētu.
import { TARGET_CONFIG } from '../config.js';
import { calibrationFromMarkers } from '../aruco-opencv.js';
import { put, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { toast } from '../ui.js';
import { sheetById } from './catalog.js';
import { BASE_TARGETS } from './codes.js';
import { likeness, wrongSheet } from './sheetCheck.js';

const CHECK_MS = 600;
const AGREE = 3; // tik reižu pēc kārtas vienāds iznākums, pirms tam tic

export const sheetNames = (ids) => ids.map((id) => sheetById(id).name[document.documentElement.lang === 'en' ? 'en' : 'lv']).join(` ${t('common.or')} `);

// Derīgas lapas numurs tajā pašā kamerā vai -1.
function fitting(s, wanted) {
  return BASE_TARGETS.findIndex((x, i) => {
    if (i === s.targetIndex || s.targetOwner?.(i)) return false;
    const cal = calibrationFromMarkers(s.camera.markers, x.ids, TARGET_CONFIG);
    const list = cal && likeness(s.camera.video, cal.Hinv);
    return !!list && wanted.includes(list[0].id) && !wrongSheet(list, wanted);
  });
}

const seen = new WeakMap(); // logs -> { id, n }

function check(s, wanted, fixed) {
  // Visi šī dalībnieka mērķi, arī papildu un citās kamerās.
  const views = [[s.camera, s.Hinv], ...s.extras.map((x) => [x.camera || s.camera, x.Hinv])];
  const id = views.map(([camera, Hinv]) => (Hinv && camera.ready ? wrongSheet(likeness(camera.video, Hinv), wanted) : '')).find(Boolean) || '';
  const last = seen.get(s);
  const now = last?.id === id ? { id, n: last.n + 1 } : { id, n: 1 };
  seen.set(s, now);
  if (now.n < AGREE) return;
  if (id && !fixed && s.mode === 'auto' && !s.extras.length) {
    const next = fitting(s, wanted);
    if (next >= 0) {
      s.setTarget(next);
      seen.delete(s);
      s.wrongSheet = '';
      toast('sheet.picked', 'ok', { n: next + 1 });
      return;
    }
  }
  s.wrongSheet = id;
}

// Paziņojums logā: kas redzams, kas vajadzīgs un saite uz drukāšanu.
function draw(s, wanted, count) {
  const box = s.sheetNote;
  const key = s.wrongSheet && !s.isActive ? [s.wrongSheet, wanted, count, document.documentElement.lang].join('|') : '';
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  box.classList.toggle('hidden', !key);
  if (!key) { box.replaceChildren(); return; }
  const text = h('p'), link = h('a', { class: 'btn-link', href: `targets/generator.html?t=${wanted[0]}&n=${count}&print=1`, target: '_blank', rel: 'noopener' });
  put(text, 'sheet.wrong', { seen: sheetNames([s.wrongSheet]), name: sheetNames(wanted) });
  put(link, 'lib.print', { n: count });
  box.replaceChildren(text, link);
}

// getSession: aktīvā sesija; session.setup.sheets — derīgās lapas (fits.js) vai null. busy: vai notiek vingrinājums.
export function watchSheets({ getSession, busy }) {
  setInterval(() => {
    const session = getSession();
    if (!session || document.hidden) return;
    const { sheets: wanted, blockedBy } = session.setup;
    if (!wanted) return;
    // Nodarbībā mērķus pozīcijām piešķir vadītājs, tāpēc tos nemaina.
    for (const s of session.shooters) {
      if (!busy() && !s.isActive && !s.isArmed) check(s, wanted, !!blockedBy);
      draw(s, wanted, session.shooters.length);
    }
  }, CHECK_MS);
}
