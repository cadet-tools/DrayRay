// Ieejas punkts: saista sākuma ekrānu, treniņa sesiju, iestatījumu paneli un taustiņus.
import { TARGET_CONFIG } from './config.js';
import { el } from './dom.js';
import { confirmAction, dialogOpen, setStatus, toast } from './ui.js';
import { initLang } from './i18n.js';
import { audio } from './audio.js';
import { Session } from './session.js';
import { Menu } from './menu.js';
import { SettingsPanel } from './panel.js';
import { loadSaved, save } from './storage.js';
import { retryOpenCv } from './aruco-opencv.js';
import { APP_VERSION } from './version.js';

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
function showScreen(training) {
  el('setup').classList.toggle('hidden', training);
  el('app').classList.toggle('hidden', !training);
  window.scrollTo(0, 0);
  // Fokuss seko ekrānam, lai tastatūra un ekrāna lasītājs nepaliek paslēptā daļā.
  el(training ? 'appTitle' : 'launchBtn').focus({ preventScroll: true });
}

// Telefona vai planšetes ekrāns treniņa laikā nedrīkst nodzist.
async function keepAwake() {
  if (!session || !navigator.wakeLock || document.hidden) return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    wakeLock?.release();
    wakeLock = lock;
    if (!session) letSleep();
  } catch (_) { /* pārlūks vai baterijas režīms neatļauj */ }
}
function letSleep() { wakeLock?.release(); wakeLock = null; }

async function launch() {
  audio.resume();
  audio.click();
  const no = ++launchNo;
  showScreen(true);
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
  showScreen(false);
  return true;
}
const inTraining = () => !el('app').classList.contains('hidden');

el('backBtn').addEventListener('click', async () => {
  audio.click();
  if (await leave() && history.state?.training) history.back();
});

window.addEventListener('popstate', async () => {
  if (!inTraining() || history.state?.training) return;
  // Kamēr atbilde uz jautājumu nav zināma, treniņš paliek vēsturē.
  if (session?.isBusy) {
    history.pushState({ training: true }, '');
    if (await leave()) history.back();
  } else leave();
});

// Pārlādējot vai aizverot lapu sērijas laikā, pārlūks pārjautā.
window.addEventListener('beforeunload', (e) => { if (session?.isBusy) e.preventDefault(); });

document.addEventListener('visibilitychange', () => {
  if (document.hidden) session?.onHidden(); else keepAwake();
});

el('cvRetryBtn').addEventListener('click', () => { audio.click(); retryOpenCv(); });
window.addEventListener('online', retryOpenCv);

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
el('appVersion').textContent = `v${APP_VERSION}`;
el('boot').remove();
el('setup').classList.remove('hidden');
