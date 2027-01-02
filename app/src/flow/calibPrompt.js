// Gaismas kalibrēšanas piedāvājums ekrāna vidū, tiklīdz kameras redz mērķi. Viena kalibrēšana
// der visam treniņam. Izvēli atceras, kamēr lapa atvērta; „Iestatījumos” var pārkalibrēt.
import { el } from '../dom.js';
import { put } from '../i18n.js';
import { setStatus } from '../ui.js';
import { audio } from '../audio.js';

const SEEN_MS = 800;     // tik ilgi mērķim jābūt redzamam
const DONE_MS = 1800;    // tik ilgi redzams rezultāts

export function calibPrompt({ getSession, onDone }) {
  const dlg = el('calibDlg');
  let choice = '';           // '' | 'yes' | 'no'
  let asked = null;          // sesija, kurai jau piedāvāts
  let since = 0;
  let closer = 0;

  const ready = (s) => s.cameras.length && !s.isBusy
    && s.cameras.every((c) => c.ready && (s.shooters.some((x) => x.camera === c && x.H && !x.targetProblem) || s.shooters.some((x) => x.posts.some((q) => q.camera === c && q.H))))
    && !s.shooters.some((x) => x.isArmed);

  const stage = (name) => {
    put(el('calibText'), name === 'ask' ? 'calib.text' : 'calib.running');
    el('calibStatus').classList.toggle('hidden', name === 'ask');
    el('calibGo').classList.toggle('hidden', name === 'run' || name === 'done');
    el('calibSkip').classList.toggle('hidden', name === 'done');
    el('calibText').classList.toggle('hidden', name === 'done' || name === 'failed');
    put(el('calibGo'), name === 'failed' ? 'calib.again' : 'calib.go');
  };

  async function run(session) {
    stage('run');
    let result = null;
    try {
      result = await session.autoCalibrateCamera((key, kind, params) => setStatus(el('calibStatus'), key, kind, params));
    } finally {
      if (getSession() === session) {
        if (result) {
          onDone(session);
          stage('done');
          closer = setTimeout(() => dlg.close(), DONE_MS);
        } else stage('failed');
      }
    }
  }

  el('calibGo').addEventListener('click', () => {
    const session = getSession();
    if (!session) return;
    audio.click();
    choice = 'yes';
    run(session);
  });
  el('calibSkip').addEventListener('click', () => { audio.click(); choice = 'no'; dlg.close(); });
  dlg.addEventListener('cancel', () => { choice ||= 'no'; });
  dlg.addEventListener('close', () => clearTimeout(closer));

  setInterval(() => {
    const session = getSession();
    if (dlg.open && session !== asked) dlg.close();
    if (!session || session === asked || choice === 'no' || document.querySelector('dialog[open]') || !ready(session)) { since = 0; return; }
    since ||= performance.now();
    if (performance.now() - since < SEEN_MS) return;
    asked = session;
    since = 0;
    stage('ask');
    dlg.showModal();
    // Jauna kamera (cits treniņš): izvēlēto kalibrēšanu veic bez atkārtota jautājuma.
    if (choice === 'yes') run(session);
  }, 200);

  // Kalibrēts no „Iestatījumiem”: šajā sesijā vairs nepiedāvā.
  return { calibrated(session) { asked = session; choice = 'yes'; } };
}
