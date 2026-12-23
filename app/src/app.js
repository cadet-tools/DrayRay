// Ieejas punkts: saista sākuma ekrānu, treniņa sesiju, iestatījumu paneli un taustiņus.
import { TARGET_CONFIG } from './config.js';
import { el } from './dom.js';
import { confirmAction, dialogOpen, setStatus, toast } from './ui.js';
import { initLang, onLang, put } from './i18n.js';
import { audio } from './audio.js';
import { Session } from './session.js';
import { Menu } from './menu.js';
import { SettingsPanel } from './panel.js';
import { loadSaved, save } from './storage.js';
import { loadOpenCv, retryOpenCv } from './aruco-opencv.js';
import { Education } from './edu/education.js';
import { Library } from './edu/library.js';
import { LibraryView } from './edu/libraryView.js';
import { Editor } from './edu/editor.js';
import { APP_VERSION } from './version.js';
import { currentRoute, initShell, isPage, markRoute, playIntro, urlFor } from './shell/shell.js';
import { renderPage } from './shell/pages.js';
import { onAuth } from './account/auth.js';

const saved = loadSaved();

const state = {
  shooterCount: 2,
  cameraCount: 1,
  shotCount: TARGET_CONFIG.defaultShotCount,
  detectionMode: 'auto',
  cameraProfile: TARGET_CONFIG.defaultCameraProfile || 'webcam',
  deviceIds: [],
  names: [],
  ...saved.setup,
  devices: []
};

let session = null;
let launching = false;
let launchNo = 0; // atgriešanās izvēlnē atceļ palaišanu, kas vēl gaida kameras
let storageWarned = false;
let wakeLock = null;

function store() {
  if (save(saved) || storageWarned) return;
  storageWarned = true;
  toast('toast.noStorage', 'warn');
}

function persist() {
  const { shooterCount, cameraCount, shotCount, detectionMode, cameraProfile, deviceIds, names } = state;
  saved.setup = {
    shooterCount, cameraCount, shotCount, detectionMode, cameraProfile,
    deviceIds: Array.from(deviceIds, (id) => id || null),
    names: Array.from(names, (n) => n || '')
  };
  store();
}

const menu = new Menu(state, persist);
const panel = new SettingsPanel({
  getSession: () => session,
  saved,
  save: store,
  // Treniņā mainīto skaitu rāda arī sākuma ekrānā, lai abi sakrīt.
  onShotCount(n) {
    state.shotCount = n;
    menu.sync();
    if (!session) return;
    const busy = session.isBusy;
    session.setShotCount(n);
    toast(busy ? 'toast.shotsNext' : 'toast.shots', 'ok', { n });
  }
});

// ---------- Ekrānu maiņa ----------
// Katram ekrānam elements, kam pēc maiņas atdod fokusu, lai tastatūra un ekrāna lasītājs nepaliek paslēptā daļā.
const SCREENS = { setup: null, info: 'infoHeading', app: 'appTitle', edu: 'eduHeading', library: 'libHeading', editor: 'edHeading' };
// Kājene ir tikai ekrānos, kas nav darba ekrāni: treniņā un uzdevumā vajag visu augstumu.
const WITH_FOOT = ['setup', 'info', 'library'];
let screen = 'setup';
function showScreen(name, focus = true) {
  screen = name;
  for (const id of Object.keys(SCREENS)) el(id).classList.toggle('hidden', id !== name);
  el('foot').classList.toggle('hidden', !WITH_FOOT.includes(name));
  window.scrollTo(0, 0);
  if (!focus) return;
  // Sākumā bez atvērta paneļa fokuss ir uz pirmās šūnas, lai Enter nejauši neieslēdz kameru.
  const start = currentRoute() === 'izglitiba' ? 'eduGoBtn' : 'launchBtn';
  el(SCREENS[name] || start).focus({ preventScroll: true });
}

// Sākuma ekrāns pēc adreses: '' tikai šūnas, 'iestatijumi' ar paneli, 'izglitiba' arhīva sadaļa bez saites izvēlnē.
function showSetup(route) {
  const edu = route === 'izglitiba';
  el('setup').classList.toggle('home', route === '');
  for (const id of ['trainingSetup', 'trainingRoster']) el(id).classList.toggle('hidden', edu);
  for (const id of ['eduSetup', 'eduFoot']) el(id).classList.toggle('hidden', !edu);
  put(el('setupTitle'), edu ? 'edu.setupTitle' : 'setup.title');
  if (!edu) loadOpenCv();
}

// Parāda to, ko nosaka adrese. Darba ekrānus (treniņš, uzdevums, bibliotēka) adrese nemaina.
function render(focus = true) {
  const route = currentRoute();
  markRoute(route);
  if (isPage(route)) renderPage(route); else showSetup(route);
  showScreen(isPage(route) ? 'info' : 'setup', focus);
}

// Telefona, planšetes vai tāfeles ekrāns darba laikā nedrīkst nodzist.
async function keepAwake() {
  if (!(session || edu.playing) || !navigator.wakeLock || document.hidden) return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    wakeLock?.release();
    wakeLock = lock;
    if (!session && !edu.playing) letSleep();
  } catch (_) { /* pārlūks vai baterijas režīms neatļauj */ }
}
function letSleep() { wakeLock?.release(); wakeLock = null; }

async function launch() {
  audio.resume();
  audio.click();
  const no = ++launchNo;
  showScreen('app');
  setStatus(el('appStatus'), 'status.starting');
  // Pārlūka „Atpakaļ” ved uz izvēlni, nevis ārā no programmas.
  if (!history.state?.training) history.pushState({ training: true }, '');

  // Vairākām kamerām vajag konkrētas ierīces, citādi visas vietas atvērtu vienu un to pašu.
  if (state.cameraCount > 1 && !state.devices.length) await menu.findCameras();
  if (no !== launchNo) return;
  persist();

  const { shooterCount, cameraCount, deviceIds, shotCount, detectionMode, cameraProfile, names } = state;
  const current = new Session({ shooterCount, cameraCount, deviceIds, shotCount, detectionMode, cameraProfile, names: names.slice() });
  session = current;
  keepAwake();
  panel.applySaved(current);
  panel.showShotCount(shotCount);
  try {
    const started = await current.start();
    if (!started || session !== current) return; // lietotājs jau atgriezies izvēlnē
    panel.showSettings(current.settings);
  } catch (e) {
    console.error(e);
    if (session === current) setStatus(el('appStatus'), 'status.error', 'bad', { msg: e.message || e });
  }
}

// Šūna sākuma ekrānā vispirms atver paneli (Menu pēc tam tajā ieliek fokusu).
el('ring').addEventListener('click', (e) => {
  if (!e.target.closest('[data-cell]') || currentRoute() !== '') return;
  history.pushState(null, '', urlFor('iestatijumi'));
  markRoute('iestatijumi');
  showSetup('iestatijumi');
}, true);

el('launchBtn').addEventListener('click', async () => {
  if (launching) return;
  launching = true;
  try { await launch(); } finally { launching = false; }
});

// Atgriež izvēlnē. false, ja lietotājs izvēlas palikt notiekošā sērijā.
async function leave() {
  if (session?.isBusy && !(await confirmAction({ title: 'dlg.leaveTitle', text: 'dlg.leaveText', ok: 'dlg.leaveOk' }))) return false;
  launchNo += 1;
  if (session) { session.teardown(); session = null; }
  letSleep();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  panel.toggle(false);
  el('toasts').replaceChildren();
  el('cvRetryBtn').classList.add('hidden');
  // Lai nākamais treniņš nesākas ar šī logiem un aktīvām pogām.
  el('shooterGrid').replaceChildren();
  document.querySelectorAll('.global-controls button').forEach((b) => { b.disabled = true; });
  showScreen('setup');
  return true;
}

const library = new Library();
const edu = new Education({
  saved,
  library,
  store,
  awake: (on) => (on ? keepAwake() : letSleep()),
  screen(name) {
    if (!history.state?.edu) history.pushState({ edu: true }, '');
    if (screen !== name) showScreen(name);
  }
});
async function leaveEdu() {
  if (!(await edu.leave())) return false;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  showScreen('setup');
  return true;
}
// ---------- Skolotāja vide: bibliotēka un redaktors ----------
const libraryView = new LibraryView({
  library,
  level: () => saved.edu.level,
  use(activity) {
    edu.use(activity);
    showScreen('setup');
    if (history.state?.library) history.back();
  },
  edit(activity, isNew) {
    editor.open(activity, isNew);
    if (!history.state?.editor) history.pushState({ library: true, editor: true }, '');
    showScreen('editor');
  }
});
const editor = new Editor({
  library,
  done(id) {
    if (edu.set.activity === id) edu.use(library.get(id));
    editor.leave();
    showScreen('library');
    if (history.state?.editor) history.back();
  }
});
async function leaveEditor() {
  if (!(await editor.leave())) return false;
  showScreen('library');
  return true;
}
async function leaveLibrary() { showScreen('setup'); return true; }
el('eduLibraryBtn').addEventListener('click', () => {
  audio.click();
  libraryView.render();
  if (!history.state?.library) history.pushState({ library: true }, '');
  showScreen('library');
});
el('libBackBtn').addEventListener('click', () => {
  audio.click();
  leaveLibrary();
  if (history.state?.library) history.back();
});
el('edBackBtn').addEventListener('click', async () => {
  audio.click();
  if (await leaveEditor() && history.state?.editor) history.back();
});

el('eduBackBtn').addEventListener('click', async () => {
  audio.click();
  if (await leaveEdu() && history.state?.edu) history.back();
});

el('backBtn').addEventListener('click', async () => {
  audio.click();
  if (await leave() && history.state?.training) history.back();
});

const WORK = {
  app: { state: 'training', busy: () => session?.isBusy, leave },
  edu: { state: 'edu', busy: () => edu.busy, leave: leaveEdu },
  editor: { state: 'editor', busy: () => editor.busy, leave: leaveEditor },
  library: { state: 'library', busy: () => false, leave: leaveLibrary }
};

// Pāreja no izvēlnes, logotipa, kājenes vai saites tekstā. Notiekošu sēriju vispirms pārjautā.
let moving = false;
async function go(route) {
  if (moving) return;
  moving = true;
  try {
    const work = WORK[screen];
    if (work && !(await work.leave())) return;
    if (screen === 'library' || screen === 'editor') await leaveLibrary();
    const url = urlFor(route);
    // Darba ekrāna ierakstu aizstāj, lai „Atpakaļ” neved uz jau aizvērtu treniņu.
    const s = history.state;
    if (s?.training || s?.edu || s?.library || s?.editor) history.replaceState(null, '', url);
    else if (route !== currentRoute()) history.pushState(null, '', url);
    render();
  } finally { moving = false; }
}

window.addEventListener('popstate', async () => {
  const now = WORK[screen];
  if (!now) { render(); return; }
  if (history.state?.[now.state]) return;
  // Kamēr atbilde uz jautājumu nav zināma, ekrāns paliek vēsturē.
  if (now.busy()) {
    history.pushState({ [now.state]: true, ...(screen === 'editor' && { library: true }) }, '');
    if (await now.leave()) history.back();
    return;
  }
  await now.leave();
  if (screen === 'library' && !history.state?.library) leaveLibrary(); // atpakaļ uzreiz par diviem soļiem
  if (screen === 'setup') render(false);
});

// Pārlādējot vai aizverot lapu sērijas laikā, pārlūks pārjautā.
window.addEventListener('beforeunload', (e) => { if (session?.isBusy || edu.busy || editor.busy) e.preventDefault(); });

document.addEventListener('visibilitychange', () => {
  if (document.hidden) session?.onHidden(); else keepAwake();
});

el('cvRetryBtn').addEventListener('click', () => { audio.click(); retryOpenCv(); });
window.addEventListener('online', () => { if (currentRoute() !== 'izglitiba') retryOpenCv(); });

// Neparedzēta kļūda nedrīkst palikt tikai pārlūka konsolē.
let lastError = -Infinity;
function reportError(error) {
  if (!(error instanceof Error) || performance.now() - lastError < 8000) return;
  lastError = performance.now();
  toast('toast.unexpected', 'bad', { msg: error.message });
}
window.addEventListener('error', (e) => reportError(e.error));
window.addEventListener('unhandledrejection', (e) => reportError(e.reason));

// ---------- Kopējā vadība ----------
const onClick = (id, fn) => el(id).addEventListener('click', () => { audio.click(); if (session) fn(session); });
onClick('startAllBtn', (s) => s.startAll());
onClick('pauseAllBtn', (s) => s.togglePauseAll());
onClick('stopAllBtn', (s) => s.stopAll());
onClick('restartAllBtn', (s) => s.requestRestartAll());

for (const id of ['printTargetsBtnSetup', 'printTargetsBtn']) {
  el(id).addEventListener('click', () => {
    audio.click();
    window.open('targets/generator.html', '_blank');
  });
}

// Taustiņi treniņa ekrānā: Atstarpe/Enter sāk, P pauze, R restartē.
document.addEventListener('keydown', (e) => {
  if (!session || dialogOpen()) return;
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; // Ctrl+R jāpaliek pārlūkam
  if (e.code === 'Space' || e.code === 'Enter') {
    if (e.target.closest && e.target.closest('button, a')) return; // fokusētā poga strādā pati
    e.preventDefault();
    session.startAll();
  } else if (e.key === 'p' || e.key === 'P') session.togglePauseAll();
  else if (e.key === 'r' || e.key === 'R') session.requestRestartAll();
});

// ---------- Palaišana ----------
initLang();
initShell(go);
// Lapas, kuru saturu veido skripts, pārzīmē, mainot valodu vai piekļuves stāvokli.
const redraw = () => { if (screen === 'info') renderPage(currentRoute()); };
onLang(redraw);
onAuth(redraw);
el('appVersion').textContent = `v${APP_VERSION}`;
el('boot').remove();
// Animācija tikai, atverot sākuma adresi. Tieša saite uz sadaļu atveras uzreiz.
const fromStart = currentRoute() === '';
history.replaceState(null, '', location.href);
render(!fromStart);
if (fromStart) playIntro(() => el('launchBtn').focus({ preventScroll: true }));
else el('intro').remove();
