// Ieejas punkts: saista sākuma ekrānu, treniņa sesiju, iestatījumu paneli un taustiņus.
import { lessonHandles } from './flow/gridHandles.js';
import { controlScope } from './control/scope.js';
import { TARGET_CONFIG } from './config.js';
import { el, onChoice } from './dom.js';
import { confirmAction, dialogOpen, setStatus, toast } from './ui.js';
import { initLang, onLang, put, putRaw, t } from './i18n.js';
import { audio } from './audio.js';
import { Session } from './session.js';
import { Menu, STEPS } from './menu.js';
import { byShots, exercise, shotsFor, DISTANCES } from './exercises.js';
import { addResult, replaceResult } from './results.js';
import { initScoreboard, lastSeries, recordSeries, replaceSeries } from './flow/scoreboard.js';
import { watchRounds } from './flow/rounds.js';
import { DrillView, drillOptions, passMarkFor } from './drills/view.js';
import { drill as drillById } from './drills/catalog.js';
import { isCourse, mixDrill } from './drills/mix.js';
import { onOpenScenario, onStudioContext } from './studio/start.js';
import { prepBanner } from './studio/prepBanner.js';
import { linkFits, linkOf, stamp } from './scenarios/link.js';
import { get as scenarioById } from './scenarios/store.js';
import { showSafety } from './flow/safety.js';
import { SoloView } from './flow/solo.js';
import { sheetNeed, sheetsFor } from './targets/fits.js';
import { initListening } from './listen/mic.js';
import { initOwnVoice } from './listen/own.js';
import { updateVoice } from './voice.js';
import { watchSheets } from './targets/sheetWatch.js';
import { watchLost } from './targets/retarget.js';
import { watchGroup } from './flow/groupLive.js';
import { initFeed } from './flow/feed.js';
import { initSideWidth } from './flow/sideWidth.js';
import { cameraPicks } from './flow/cameraPick.js';
import { postPicks } from './flow/posts.js';
import { windowCams } from './flow/windowCams.js';
import { Home, exerciseName } from './flow/home.js';
import { planPrep } from './plan/prep.js';
import { PlanRun, lastBoard } from './plan/run.js';
import { countText, queueFor } from './plan/model.js';
import { dailyShort } from './challenge/view.js';
import { courseShort } from './course/basic.js';
import { SettingsPanel } from './panel.js';
import { calibPrompt } from './flow/calibPrompt.js';
import { cleanSaved, loadSaved, save } from './storage.js';
import { loadOpenCv, retryOpenCv } from './aruco-opencv.js';
import { Education } from './edu/education.js';
import { Library } from './edu/library.js';
import { LibraryView } from './edu/libraryView.js';
import { Editor } from './edu/editor.js';
import { EMAIL } from './content/info.js';
import { APP_VERSION } from './version.js';
import { PREP_ROUTES, currentRoute, initShell, isPage, markRoute, playIntro, renderNav, urlFor } from './shell/shell.js';
import { onStartTask, renderPage } from './shell/pages.js';
import { initTour } from './tour/tour.js';
import { initGuideButton } from './tour/view.js';
import { invited, onConnectChange, onPhoneCamera, openPhoneDialog, takeCode } from './flow/connect.js';
import { participantActive } from './flow/participant.js';
import { isPhoneCamera, listVideoInputs } from './camera.js';
import { RELAY_URL } from './connect/config.js';
import { closeProjector } from './projector/control.js';
import { watchBoards } from './flow/boards.js';
import { showLessonQr } from './flow/register.js';
import { currentLesson, laneNames, loadQueue, queueActions, retuneQueue, setTune, watchLesson, loadLesson } from './flow/lesson.js';
import { laneBlock, watchLanes } from './flow/lanes.js';
import { startNotices } from './flow/notify.js';
import { authChanged, currentUser, onAuth, setAuthProvider } from './account/auth.js';
import { ACCOUNT_ROUTES } from './account/hub.js';
import { enforced } from './access/licence.js';
import { initSync, onSync, syncState } from './sync/sync.js';
import { initStats } from './access/stats.js';
import { initSurveys } from './access/survey.js';
import { admit, initGate, needSignIn, watchEntry } from './access/gate.js';
import { initAccessHome } from './access/home.js';
import { GOOGLE_CLIENT_ID } from './account/config.js';
import { googleProvider } from './account/google.js';
import { anyIrCamera } from './cameraTypes.js';

const saved = loadSaved();

const state = {
  shooterCount: 2,
  cameraCount: 1,
  shotCount: TARGET_CONFIG.defaultShotCount,
  detectionMode: 'auto',
  exercise: 'p5',
  cameraProfile: TARGET_CONFIG.defaultCameraProfile || 'webcam',
  deviceIds: [],
  cameraLabels: [],
  names: [],
  ...saved.setup,
  devices: []
};
// Telefonam ir tikai savas kameras: global shutter (USB) kameras izvēli tur nerāda.
if (window.matchMedia('(pointer:coarse) and (max-width:1024px)').matches) state.cameraProfile = 'webcam';
// „Savs skaits” bez vingrinājuma ieraksta (dati no vecākas versijas).
if (!saved.setup.exercise) state.exercise = byShots(state.shotCount);
let safetyWatched = false; // drošības animācija šajā lapas atvēršanā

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

// Vadītāja nodarbībai un individuālajam treniņam ir savs vingrinājums, šāvienu skaits un distance.
let ownRole = null; // kuras vides vērtības šobrīd ir „state”
function useRole(next) {
  if (next !== 'solo' && next !== 'instructor') return;
  if (ownRole === next) return;
  const from = next === 'solo' ? saved.solo : saved.setup;
  ownRole = next;
  state.exercise = from?.exercise || 'p5';
  state.shotCount = from?.shotCount || TARGET_CONFIG.defaultShotCount;
  state.distance = from?.distance || undefined;
}

const AREA_LISTS = { around: 'windowAround', release: 'windowRelease', controlPos: 'windowControl', view: 'windowView', zone: 'windowZones', masks: 'windowMasks', masksOn: 'windowMasksOn', extra: 'windowExtra', perTarget: 'windowPerTarget', zoom: 'windowZoom', laser: 'windowLaser', posts: 'windowPosts' };
const soloAreas = () => Object.fromEntries(Object.values(AREA_LISTS).map((list) => [list, saved.solo?.[list]]));

function persist() {
  const solo_ = ownRole === 'solo';
  const kept = saved.setup || {};
  if (!solo_ && ownRole) menu.fitMix(kept.exercise, kept.scenario);
  const { shooterCount, cameraCount, shotCount, detectionMode, cameraProfile, deviceIds, names, exercise: ex, cameraLabels, distance, groupName, windowCameras } = state;
  if (solo_) saved.solo = { ...saved.solo, exercise: ex, shotCount, distance };
  saved.setup = {
    exercise: solo_ ? kept.exercise : ex, distance: solo_ ? kept.distance : distance, shotCount: solo_ ? kept.shotCount : shotCount,
    windowTargets: state.windowTargets, windowModes: state.windowModes,
    windowAround: state.windowAround, windowRelease: state.windowRelease, windowControl: state.windowControl, windowView: state.windowView, windowZones: state.windowZones, windowMasks: state.windowMasks, windowMasksOn: state.windowMasksOn, windowExtra: state.windowExtra, windowPerTarget: state.windowPerTarget, windowZoom: state.windowZoom, windowLaser: state.windowLaser, windowPosts: state.windowPosts, plan: state.plan,
    groupName, shooterCount, cameraCount, detectionMode, cameraProfile, scenario: kept.scenario,
    // Telefona kamera pastāv tikai savienojuma laikā, tāpēc to nesaglabā.
    deviceIds: Array.from(deviceIds, (id) => (isPhoneCamera(id) ? null : id || null)),
    windowCameras: Array.from(windowCameras || [], (id) => (isPhoneCamera(id) ? null : id || null)),
    names: Array.from(names, (n) => n || ''),
    cameraLabels: Array.from(cameraLabels, (n) => n || '')
  };
  store();
  showPrepScenario();
}

// Sagatavošanā redzams, no kura Studio scenārija ieliktas izvēles.
const planOn = () => ownRole === 'instructor' && !!state.plan?.on;
const lessonScenario = () => (ownRole === 'instructor' && !planOn() && linkFits(saved.setup.scenario, state) ? saved.setup.scenario : null);
// Nodarbības izmēģinājums: rezultātus nesaglabā, kamēr izvēlēts tas pats scenārijs. Pieteiktiem dalībniekiem saglabā vienmēr.
// Atzīmi neglabā: pēc lapas pārlādes rezultātus atkal saglabā, lai nekas nepazūd nemanot.
let lessonTrial = false;
const isLessonTrial = () => lessonTrial && !currentLesson() && !!lessonScenario();
function showPrepScenario() {
  if (document.body.dataset.view !== 'prep') return;
  const link = (!planOn() && saved.setup.scenario) || null;
  prepBanner(el('prepScenario'), { link, fits: linkFits(link, state), trial: isLessonTrial(), canTry: !currentLesson(),
    onTrial(on) { audio.click(); lessonTrial = on; showPrepScenario(); },
    onRestore() {
      audio.click();
      menu.setExercise(link);
      menu.sync();
      renderPrepCards();
    },
    onDrop() {
      audio.click();
      // Jauktais bez sava scenārija nepastāv: tad paliek parasta precizitātes sērija.
      if (link.mix && state.exercise === link.exercise) { state.exercise = 'p5'; state.shotCount = exercise('p5').shots; }
      delete saved.setup.scenario;
      lessonTrial = false;
      menu.sync();
      renderPrepCards();
    } });
}

const menu = new Menu(state, persist, {
  onStep: (step) => goStep(step),
  onSafetyChange: () => renderHome()
});
const home = new Home({ state, onPick: (ex, n) => pickExercise(ex, n) });
// Nodarbības uzdevums (vairāki vingrinājumi pēc kārtas): izvēle un saraksts sagatavošanas pirmajā solī.
const plans = planPrep({ state, saved, store, cards: (list, onPick) => home.cards(list, { instructor: true, onPick }), onChange: () => { if (currentLesson() && loadQueue()) retuneQueue(); menu.sync(); renderHome(); } });
setTune((turns) => (state.plan?.on && state.plan.steps.length ? queueFor(turns, state.plan.steps.length) : turns));
let planRun = null; // notiekošais uzdevums (plan/run.js)
// Kalibrēšanas vērtības der līdz lapas pārlādēšanai; nākamajā treniņā kalibrē no jauna.
const calibration = calibPrompt({ getSession: () => session, onDone: (s) => panel.showSettings(s.settings) });
const panel = new SettingsPanel({
  getSession: () => session,
  onCalibrated: (s) => calibration.calibrated(s),
  onAroundAll: () => { state.windowAround = []; if (saved.solo) saved.solo.windowAround = []; persist(); },
  onMasksAll: () => { state.windowMasksOn = []; if (saved.solo) saved.solo.windowMasksOn = []; persist(); },
  saved,
  save: store,
  // Treniņā mainīto skaitu rāda arī sākuma ekrānā, lai abi sakrīt.
  onShotCount(n) {
    state.shotCount = n;
    state.exercise = byShots(n);
    menu.sync();
    if (!session) return;
    // Derīgās lapas mainās līdzi: sērijai ar punktiem vajag gredzenus, brīvajā treniņā der jebkura lapa.
    session.setup.sheets = sheetsFor(state.exercise);
    // Cits šāvienu skaits vairs nav izaicinājums, kursa vingrinājums vai scenārijs; uz Studio atgriezties un izmēģināt var tāpat.
    soloTask = soloTask?.route === 'studio' ? { ...soloTask, ex: state.exercise, shots: n, scenario: null } : null;
    showScenarioNote();
    if (session.setup.solo) { solo.exercise = exercise(state.exercise); solo.key = ''; showSoloTexts(); }
    const busy = session.isBusy;
    session.setShotCount(n);
    toast(busy ? 'toast.shotsNext' : 'toast.shots', 'ok', { n });
  }
});

// ---------- Ekrānu maiņa ----------
// Katram ekrānam elements, kam pēc maiņas atdod fokusu, lai tastatūra un ekrāna lasītājs nepaliek paslēptā daļā.
const drillView = new DrillView();
const SCREENS = { setup: null, info: 'infoHeading', app: 'appTitle', edu: 'eduHeading', library: 'libHeading', editor: 'edHeading' };
// Kājene ir tikai ekrānos, kas nav darba ekrāni: treniņā un uzdevumā vajag visu augstumu.
const WITH_FOOT = ['setup', 'info', 'library'];
let screen = 'setup';
function showScreen(name, focus = true) {
  screen = name;
  document.body.dataset.screen = name;
  for (const id of Object.keys(SCREENS)) el(id).classList.toggle('hidden', id !== name);
  el('foot').classList.toggle('hidden', !WITH_FOOT.includes(name));
  setAppbar();
  window.scrollTo(0, 0);
  if (focus) focusScreen(name);
}

function focusScreen(name = screen) {
  // Sākumlapā fokuss ir uz galvenās šūnas.
  const view = document.body.dataset.view;
  const start = { who: 'whoTitle', solo: 'trainBtn', instructor: 'pageTitle', edu: 'eduGoBtn' }[view] || 'pageTitle';
  el(SCREENS[name] || start).focus({ preventScroll: true });
}

// Augšējā josla: sākumlapās logotips, vide un izvēlne; citur DR zīme, nosaukums un „Uz sākumu”.
const TITLES = { vingrinajumi: 'home.exercises', duelis: 'home.duel', nodarbiba: 'prep.title', dalibnieki: 'home.participants', aprikojums: 'home.equipment', drosiba: 'home.safety', iestatijumi: 'nav.iestatijumi', izglitiba: 'common.education' };
function setAppbar() {
  const route = currentRoute();
  const view = document.body.dataset.view;
  const isWho = screen === 'setup' && view === 'who';
  const isHome = isWho || (screen === 'setup' && (view === 'solo' || view === 'instructor'));
  el('appbar').dataset.mode = isHome ? 'home' : 'page';
  // Sākuma ekrānā vides vēl nav: tās vietā galvenē ir konts.
  const account = el('roleLink');
  account.href = isWho ? '#/konts' : '#/kas';
  account.dataset.route = isWho ? 'konts' : 'kas';
  account.title = t(isWho ? 'menu.account' : 'menu.switch');
  account.dataset.i18nAttr = `title:${isWho ? 'menu.account' : 'menu.switch'}`;
  if (isWho) put(el('roleName'), 'bar.account');
  // Nepieslēgtam sākuma ekrānā ir divas kartītes (pieslēgšanās un pievienošanās), nevis vides izvēle.
  document.body.classList.toggle('entry', isWho && needSignIn());
  el('whoTitle').dataset.i18n = needSignIn() ? 'who.signInTitle' : 'who.title';
  put(el('whoTitle'), el('whoTitle').dataset.i18n);
  // Bez pieteikšanās nav ne izvēlnes, ne ceļveža, ne Studio.
  document.body.classList.toggle('locked', needSignIn());
  const key = isWho ? null : screen === 'info' ? (ACCOUNT_ROUTES.includes(route) ? 'nav.konts' : `nav.${route}`)
    : screen !== 'setup' ? null : TITLES[route];
  if (key) put(el('pageTitle'), key); else putRaw(el('pageTitle'), screen === 'setup' ? 'DRYRAY' : '');
  el('pageTitle').classList.toggle('sr-only', !key);
  // Darba ekrāniem ir savs virsraksts; tukšu neatstāj.
  el('pageTitle').hidden = screen !== 'setup' && screen !== 'info';
  // Lapas virsraksts ir galvenē, tāpat kā „Vingrinājumos”; lapā tas paliek tikai ekrāna lasītājam.
  el('pageTitle').toggleAttribute('aria-hidden', screen === 'info');
}

// Vadītāja vide telefonā nav lietojama (mazs ekrāns, vairāki šāvēji): telefonā ir tikai
// individuālā. Telefonu kā kameru datoram pievienos 03. posmā.
const phone = window.matchMedia('(pointer:coarse) and (max-width:600px), (pointer:coarse) and (max-height:500px)').matches;
document.documentElement.classList.toggle('phone', phone);
// Telefonā nav ko izvēlēties: tur vienmēr individuālā vide, tāpēc jautājumu „Kas trenējas?” nerāda.
const role = () => (phone ? 'solo' : saved.role);

// Bez pieteikšanās atveras tikai pieteikšanās, licences iegūšana, privātums, noteikumi un uzaicinājums ar kodu.
// Adresi nemaina: kad pieteikšanās vai apliecība apstiprinās, atveras prasītā lapa.
const OPEN_ROUTES = ['', 'kas', 'pieteikties', 'konts', 'licence', 'konts-beta', 'konts-dati', 'konts-privatums', 'piekluve', 'privatums', 'noteikumi'];
const locked = (route) => needSignIn() && !(route === 'savienot' ? invited() : OPEN_ROUTES.includes(route));

function viewFor(route) {
  if (route === 'izglitiba') return 'edu';
  if (needSignIn() || (!phone && (route === 'kas' || !role()))) return 'who';
  if (route === 'kas') return 'solo';
  if (phone && (route === 'nodarbiba' || route === 'dalibnieki')) return 'solo';
  if (route === 'vingrinajumi' || route === 'duelis') return 'exercises';
  if (route === 'nodarbiba' || route in PREP_ROUTES) return 'prep';
  if (route === 'iestatijumi') return 'settings';
  return role();
}

function renderHome() {
  home.render({ safetyDone: menu.safetyDone, daily: dailyShort(), course: courseShort(), role: screen === 'setup' && ['solo', 'instructor'].includes(document.body.dataset.view) ? role() : '' });
}

// Sākumlapa, „Kas trenējas?” un sagatavošanas lapas pēc adreses.
let lastList = '';
function showSetup(route) {
  const view = viewFor(route);
  // Sagatavošanas lapas vienmēr rāda vadītāja izvēles.
  const want = view === 'prep' ? 'instructor' : role();
  if (want && want !== ownRole) {
    useRole(want);
    menu.sync();
    showDistance();
  }
  document.body.dataset.view = view;
  document.querySelectorAll('#setup [data-view]').forEach((n) => n.classList.toggle('hidden', n.dataset.view !== view));
  for (const id of ['eduSetup', 'eduFoot']) el(id).classList.toggle('hidden', view !== 'edu');
  if (view === 'exercises') {
    // „Duelis” ir tas pats saraksts ar dueļu filtru.
    if (route === 'duelis') home.filter = 'duo';
    else if (lastList === 'duelis') home.filter = 'all';
    lastList = route;
    home.renderExercises(role() === 'instructor');
  }
  if (view === 'prep') {
    const step = route === 'nodarbiba' ? history.state?.step || STEPS[0] : PREP_ROUTES[route];
    menu.open(step, route === 'nodarbiba');
    renderPrepCards();
    showPrepScenario();
    if (step === 'safety') watchSafety(route);
  }
  if (view !== 'who' && view !== 'edu') loadOpenCv();
}

const showDistance = () => document.querySelectorAll('.distance-select').forEach((s) => { s.value = String(state.distance || ''); });

function renderPrepCards() {
  plans.draw();
  el('prepExList').replaceChildren(...home.cards('all', { selected: state.exercise, instructor: true }).filter((li) => !li.querySelector('[data-ex=custom]')));
}

// Parāda to, ko nosaka adrese. Darba ekrānus (treniņš, uzdevums, bibliotēka) adrese nemaina.
function render(focus = true) {
  takeCode();
  // Kamēr dalība nodarbībā nav pabeigta, „Atpakaļ” un sākuma adrese paliek dalībnieka ekrānā.
  if (participantActive() && !['savienot', 'privatums'].includes(currentRoute())) history.replaceState(history.state, '', urlFor('savienot'));
  // Telefonā vadītāja lapu nav: adresei un nosaukumam jāatbilst redzamajam sākumam (B-23).
  if (phone && ['nodarbiba', 'dalibnieki'].includes(currentRoute())) history.replaceState(history.state, '', urlFor(''));
  const route = locked(currentRoute()) ? '' : currentRoute();
  markRoute(route);
  renderNav(role() || 'solo');
  markRoute(route);
  const page = isPage(route);
  if (route !== 'projektors') closeProjector();
  if (page) { document.body.dataset.view = 'page'; renderPage(route); } else showSetup(route);
  showScreen(page ? 'info' : 'setup', focus);
  renderHome();
}

// ---------- Vide, vingrinājumi un nodarbības soļi ----------
document.querySelectorAll('[data-role]').forEach((b) => b.addEventListener('click', () => {
  audio.click();
  saved.role = b.dataset.role;
  store();
  useRole(saved.role);
  menu.sync();
  go('');
}));

function goStep(step) {
  history.pushState({ step }, '', urlFor('nodarbiba'));
  render(false);
  el('detail').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

// Pirmo reizi atverot drošības soli, vispirms animācija. Atcelšana atgriež soli atpakaļ.
async function watchSafety(route) {
  if (safetyWatched) return;
  if (await showSafety({ ir: anyIrCamera(state.cameraProfile) })) { safetyWatched = true; return; }
  if (screen !== 'setup' || currentRoute() !== route) return;
  if (route === 'nodarbiba') goStep('form'); else go('');
}
el('safetyAgain').addEventListener('click', async () => {
  audio.click();
  if (await showSafety({ ir: anyIrCamera(state.cameraProfile) })) safetyWatched = true;
});

async function pickExercise(ex, custom) {
  if (ex.drill && role() !== 'instructor') { startDrill(drillById(ex.id)); return; }
  // Nodarbībai vingrinājumu tikai izvēlas; to sāk no kameru skata, kad dalībnieki ir pozīcijās.
  if (ex.drill) {
    const options = await drillOptions(drillById(ex.id), saved.drills, { positions: state.shooterCount });
    if (!options) return;
    if (options.minScore) { saved.drills = { ...saved.drills, minScore: options.minScore }; store(); }
  }
  state.exercise = ex.id;
  if (ex.id === 'custom') state.shotCount = custom;
  else if (Number.isFinite(ex.shots)) state.shotCount = ex.shots;
  menu.sync();
  if (role() !== 'instructor') { startSolo(); return; }
  if (currentRoute() === 'nodarbiba') { renderPrepCards(); renderHome(); } else goStep('shooters');
}

// Posma 05 vingrinājumi un dueļi: izvēles, drošība, tad logi pie vienas kameras un sava norises josla.
async function startDrill(drill, assign = null) {
  if (launching) return;
  launching = true;
  audio.resume();
  try {
    if (!(await admit(session))) return;
    const options = await drillOptions(drill, assign?.players ? { ...saved.drills, players: assign.players } : saved.drills);
    if (!options) return;
    saved.drills = { ...saved.drills, ...options, names: drill.duel ? options.names : saved.drills?.names };
    store();
    if (!(await showSafety({ ir: anyIrCamera(state.cameraProfile) }))) return;
    await launch(false, drill.duel ? options.players : options.targets, { drill, options }, assign);
  } finally { launching = false; }
}

// Nodarbības vingrinājums beidzies: tablo un rinda, tāpat kā pēc parastas sērijas.
function lessonResult(shooter, shots) {
  const lane = currentLesson() ? loadQueue()?.lanes[shooter.index - 1] : null;
  if (lane?.stage === 'ready' && shooter.name === laneNames()[shooter.index - 1]) queueActions.seriesDone(lane.id);
  if (shots.length && !isLessonTrial()) recordSeries(shooter.index, shooter.name, shots);
}

// Individuālais treniņš: vispirms drošība, tad starts. „Vēlreiz” to neatkārto.
async function startSolo(assign = null) {
  if (launching) return;
  launching = true;
  audio.resume();
  try {
    if (!(await admit(session))) return;
    if (!(await showSafety({ ir: anyIrCamera(state.cameraProfile) }))) return;
    await launch(true, 0, null, assign);
  } finally { launching = false; }
}
el('trainBtn').addEventListener('click', () => { audio.click(); startSolo(); });

// Dienas izaicinājums vai pamatkursa vingrinājums: { ex, shots, route, back, tag(), done(record) }. Izvēlēto
// vingrinājumu (state.exercise) nemaina; pēc tā atgriežas lapā, no kuras sākts.
async function startTask(task) {
  loadOpenCv(); // lapu var atvērt ar tiešu saiti, un tad mērķa atrašana vēl nav ielādēta
  useRole('solo');
  menu.sync();
  const ex = exercise(task.ex);
  if (ex.drill) await startDrill(drillById(ex.id), task); else await startSolo(task);
}
onStartTask(startTask);

// Studio scenārijs. Nodarbībai izvēles ieliek sagatavošanā; individuāli atver treniņa sākuma skatu ar to pašu.
// Sēriju vienmēr sāk cilvēks, pēc drošības apstiprinājuma. Individuāli izvēlēto vingrinājumu nemaina; pēc treniņa atgriežas Studio.
// trial: izmēģināšana — rezultātu nekur nesaglabā.
async function openScenario(scenario, { mode = 'solo', trial = false } = {}) {
  if (launching) return;
  if (mode === 'leader') {
    if (trial && currentLesson()) { toast('sc.trialLesson', 'warn'); return; }
    if (currentLesson() && !(await confirmAction({ title: 'sc.lessonTitle', text: 'sc.lessonText', ok: 'sc.lessonOk' }))) return;
    audio.click();
    saved.role = 'instructor';
    useRole('instructor');
    saved.setup.scenario = linkOf(scenario) || undefined;
    lessonTrial = trial;
    if (state.plan) state.plan.on = false; // scenārijs ir viens vingrinājums
    if (scenario.mix) saved.setup.exercise = undefined; // mērķus iedala no jauna, arī ja sastāvs mainīts
    menu.applyScenario(scenario);
    showDistance();
    await go('nodarbiba');
    return;
  }
  loadOpenCv();
  useRole('solo');
  state.distance = scenario.distance;
  menu.sync();
  showDistance();
  const ex = exercise(scenario.exercise);
  const assign = { ex: ex.id, shots: ex.shots === null && !scenario.mix ? scenario.shots : undefined, detection: scenario.detection,
    players: Math.min(4, Math.max(2, scenario.positions)), scenario: linkOf(scenario), trial, route: 'studio', back: 'mix.back', tag: () => '', done() {} };
  if (scenario.mix) await startMix(scenario, assign);
  else if (ex.drill) await startDrill(drillById(ex.id), assign);
  else await startSolo(assign);
}

async function startMix(scenario, assign) {
  launching = true;
  audio.resume();
  try {
    if (!(await admit(session))) return;
    if (!(await showSafety({ ir: anyIrCamera(state.cameraProfile) }))) return;
    const drill = mixDrill(scenario.mix, scenario.name);
    await launch(false, drill.sheets.length, { drill, options: { names: [], minScore: null }, mixed: scenario }, assign);
  } finally { launching = false; }
}
onOpenScenario(openScenario);
onStudioContext({ session: () => session, role: () => role() || 'solo', apply: applyProfile });

// Studio iestatījumu profils: kopīgie slēdži, kamera, noteikšana un uztveršanas slīdņi. Loga izvēles, kas tos pārrakstītu, atmet.
function applyProfile(v) {
  if (session) return;
  Object.assign(saved.ui, v.ui);
  saved.panel = structuredClone(v.panel);
  state.detectionMode = v.detectionMode;
  if (!phone) state.cameraProfile = v.cameraProfile;
  for (const list of ['windowModes', 'windowAround', 'windowMasksOn']) state[list] = [];
  saved.solo = { ...saved.solo, mode: v.detectionMode, windowAround: [], windowMasksOn: [] };
  panel.showCommon();
  menu.sync();
}

// Treniņa ekrāna virsrakstā: scenārijs, kuram pieder rezultāts, un vai to saglabā.
function showScenarioNote() {
  const note = el('scenarioNote');
  const link = session?.setup.lesson ? lessonScenario() : soloTask?.scenario;
  const key = (session?.setup.lesson ? isLessonTrial() : soloTask?.trial) ? 'sc.trialNote' : link && link.name !== el('appTitle').textContent ? 'sc.note' : '';
  note.classList.toggle('hidden', !key);
  if (key) put(note, key, { name: link?.name || '' });
}

let soloTask = null; // izaicinājums vai kursa nodarbība, kuras dēļ sākts šis treniņš
function showBack() {
  const link = el('resultOther');
  link.dataset.route = soloTask?.route || 'vingrinajumi';
  link.href = `#/${link.dataset.route}`;
  put(link, soloTask?.back || 'solo.another');
  put(el('backLabel'), soloTask?.back || (role() === 'instructor' ? 'common.toStart' : 'solo.allExercises'));
}

function showSoloTexts() {
  const ex = solo.exercise;
  const n = soloTask?.shots || shotsFor(ex, state.shotCount);
  putRaw(el('appTitle'), exerciseName(ex, n));
  put(el('soloTitle'), ex.scored ? 'solo.title' : 'solo.freeTitle', { n });
  put(el('soloAbout'), ex.scored ? 'solo.about' : 'solo.freeAbout');
}

const solo = new SoloView({
  getSession: () => session,
  onView(view) {
    el('app').dataset.view = view;
    if (view !== 'start') panel.toggle(false);
    // Logs, ko šajā skatā paslēpj, nedrīkst palikt pilnekrānā.
    const hidden = view === 'result' || (view === 'train' && el('app').dataset.feed === 'graphic');
    if (hidden && document.fullscreenElement?.classList.contains('shooter')) document.exitFullscreen().catch(() => {});
    showBack();
  }
});
watchGroup(() => session);
// Uzdevumā aizņemts ir tikai tas logs, kurā notiek vingrinājums.
const drillRuns = (shooter) => (planRun ? (shooter ? planRun.includes(shooter) : planRun.busy) : drillView.busy);
watchSheets({ getSession: () => session, busy: drillRuns });
watchLost({ getSession: () => session, busy: drillRuns });
const renderPosts = postPicks({
  getSession: () => session,
  onChange(list) { ((saved.solo ||= {}).windowPosts ||= [])[0] = list; store(); }
});
const lessonCams = windowCams({
  getSession: () => session,
  onChange(i, list) { (state.windowPosts ||= [])[i] = list; persist(); }
});
const renderCameraPicks = cameraPicks({
  getSession: () => session,
  onPick(slots, deviceId, label) {
    for (const slot of slots) { state.deviceIds[slot] = deviceId; state.cameraLabels[slot] = label; }
    state.windowCameras = [];
    persist();
    if (session) panel.showSettings(session.settings);
    renderPosts();
  }
});
// Pieteikšanās atver nodarbību, un tās rezultātus saglabā: izmēģinājums beidzas.
el('regDlg').addEventListener('close', () => {
  if (!lessonTrial || !currentLesson()) return;
  lessonTrial = false;
  toast('sc.trialEnded', 'ok');
  showPrepScenario();
  showScenarioNote();
});
initFeed({ saved, store });
initSideWidth();
// Pirmais savienotais telefons kļūst par 1. kameru abās vidēs; atvienojot atgriežas iepriekšējā izvēle.
// Nākamie telefoni parādās kameru sarakstos, un vadītājs tos izvēlas pats. on === null: mainīts nosaukums.
const beforePhone = new Map();
onPhoneCamera(async (id, on, label) => {
  if (on && !state.deviceIds.some(isPhoneCamera)) {
    beforePhone.set(id, [state.deviceIds[0], state.cameraLabels[0]]);
    state.deviceIds[0] = id;
    state.cameraLabels[0] = label;
  } else if (on === false) {
    state.deviceIds.forEach((d, slot) => { if (d === id) [state.deviceIds[slot], state.cameraLabels[slot]] = beforePhone.get(id) || [null, '']; });
    beforePhone.delete(id);
  } else if (on === null) state.deviceIds.forEach((d, slot) => { if (d === id) state.cameraLabels[slot] = label; });
  state.devices = (await listVideoInputs()).filter((d) => d.deviceId);
  menu.sync();
  renderCameraPicks();
  renderPosts();
  if (on) session?.phoneBack(id);
});
el('phoneCamBtn').classList.toggle('hidden', !RELAY_URL);
el('phoneCamBtn').addEventListener('click', () => { audio.click(); openPhoneDialog(); });
for (const button of document.querySelectorAll('[data-page-full]')) {
  button.classList.toggle('hidden', !document.fullscreenEnabled);
  button.addEventListener('click', () => { audio.click(); togglePageFull(); });
}
function togglePageFull() {
  const done = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  done?.catch(() => {});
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

// friends: individuālajā vidē „kopā ar draugiem” — tik daudz logu pie vienas kameras, bez nodarbības soļiem.
async function launch(isSolo, friends = 0, task = null, assign = null) {
  audio.resume();
  audio.click();
  const no = ++launchNo;
  const ex = exercise(task ? task.drill.id : assign?.ex || state.exercise);
  soloTask = assign;
  drillView.close();
  // Vingrinājums vadītāja nodarbībā: tie paši logi un rinda, tikai norisi vada vingrinājums.
  closePlan();
  const plan = !task && !isSolo && !friends && planOn() ? structuredClone(state.plan) : null;
  if (!task && !isSolo && !friends && !plan && ex.drill) {
    const mixed = lessonScenario()?.mix ? lessonScenario() : null;
    const drill = mixed ? mixDrill(mixed.mix, mixed.name) : drillById(ex.id);
    task = { ...(mixed ? { mixed } : {}), drill, options: { names: [], minScore: passMarkFor(drill, saved.drills?.minScore) }, lesson: { groupName: () => state.groupName || '', onResult: lessonResult } };
  }
  el('app').dataset.view = isSolo ? 'start' : 'group';
  showScreen('app', false);
  if (isSolo) {
    solo.open(ex, true);
    showSoloTexts();
  } else {
    if (plan) planTitle(plan);
    else if (task?.mixed) putRaw(el('appTitle'), task.mixed.name);
    else if (task) put(el('appTitle'), `ex.${ex.id}`);
    else putRaw(el('appTitle'), exerciseName(ex, friends ? shotsFor(ex, state.shotCount) : state.shotCount));
    showBack();
  }
  focusScreen('app');
  setStatus(el('appStatus'), 'status.starting');
  // Pārlūka „Atpakaļ” ved uz iepriekšējo lapu, nevis ārā no programmas.
  if (!history.state?.training) history.pushState({ training: true }, '');

  // Vairākām kamerām vajag konkrētas ierīces, citādi visas vietas atvērtu vienu un to pašu.
  if (!isSolo && !friends && state.cameraCount > 1 && !state.devices.length) await menu.findCameras();
  if (no !== launchNo) return;
  persist();

  const { cameraProfile, names, deviceIds, cameraLabels } = state;
  const detectionMode = assign?.detection || state.detectionMode;
  const scored = plan ? true : ex.scored;
  // Scenārijs, kuram pieder rezultāts. Nodarbībā to pārbauda brīdī, kad sērija beidzas: vingrinājumu varēja nomainīt.
  const link = () => (assign ? (soloTask === assign ? assign.scenario : null) : !isSolo && !friends ? lessonScenario() : null);
  // Nodarbībā to pārbauda sērijas beigās: pa to laiku varēja pieteikties dalībnieki vai mainīties vingrinājums.
  const trial = () => (assign ? !!assign.trial : !isSolo && !friends && isLessonTrial());
  const shotCount = plan ? 5 : task ? Infinity : assign?.shots ? assign.shots : isSolo || friends ? shotsFor(ex, state.shotCount) : state.shotCount;
  const common = {
    deviceIds, cameraLabels, shotCount, detectionMode, cameraProfile, sheets: task?.drill.sheets ? [...new Set(task.drill.sheets.flat())] : sheetsFor(ex.id), windowSheets: (!task?.lesson && task?.drill.sheets) || null, ownSheets: (task?.lesson && task.drill.sheets) || null, openPhone: RELAY_URL ? openPhoneDialog : null,
    controlTarget: (sheet) => (controlShared(current) ? 'all' : controlScope(sheet)),
    controlShared: () => controlShared(current),
    controlState: (sheet) => controlState(current, sheet),
    onControl: (zone, sheet) => { if (session === current) controlAction(zone, sheet); },
    onControlFirst: (zone, sheet) => { if (session === current) controlFirst(zone, sheet); },
    onFinish(shooter) {
      if (plan) { planRun?.finish(shooter); return; }
      if (task) return; // vingrinājuma rezultātu saglabā drills/view.js
      // Pabeigta sērija pozīcijā, kurā dalībnieks šauj.
      const lane = !isSolo && !friends && currentLesson() ? loadQueue()?.lanes[shooter.index - 1] : null;
      if (lane?.stage === 'ready' && shooter.name === laneNames()[shooter.index - 1]) queueActions.seriesDone(lane.id);
      shooter.distance = state.distance || null;
      // Izaicinājumu un kursa sēriju ieskaita tikai pilnu.
      const whole = isSolo && soloTask === assign && assign && shooter.shots.length >= shotCount ? assign : null;
      const kept = scored && !trial() && shooter.shots.length ? addResult({ exercise: ex.id, participant: isSolo ? 0 : shooter.index, group: !isSolo, distance: shooter.distance, shots: shooter.shots, task: whole?.tag() || '',
        ...stamp(link()),
        set: isSolo ? '' : current.setId,
        // Logā var jau būt nākamais dalībnieks (names): rezultāts pieder tam, kas šāva.
        ...(isSolo || friends ? {} : { name: shooter.name || '', groupName: state.groupName || '' }) }) : null;
      shooter.resultId = kept?.eventId || null;
      if (kept?.unsaved) toast('toast.historyFull', 'warn');
      whole?.done(kept);
      if (scored && !trial() && !isSolo && shooter.shots.length) recordSeries(shooter.index, shooter.name, shooter.shots);
    },
    // Vadītājs labojis beigtu sēriju: tāpat jālabo vēsture un rezultātu ekrāns.
    onCorrect(shooter, before) {
      if (shooter.resultId) shooter.resultId = replaceResult(shooter.resultId, shooter.shots);
      if (scored && !trial() && !isSolo) replaceSeries(shooter.index, before, shooter.shots);
    }
  };
  const current = new Session(isSolo
    // Individuālajam treniņam loga tveršanas izvēles glabā atsevišķi no nodarbības.
    ? { ...common, solo: true, shooterCount: 1, cameraCount: 1, names: [''], ...soloAreas(),
        onWindow: (i, key, value) => { const list = AREA_LISTS[key]; if (!list) return; ((saved.solo ||= {})[list] ||= [])[i] = value; store(); } }
    : friends ? { ...common, shooterCount: friends, cameraCount: 1, names: [],
        // Trasē katrai stacijai sava kamera; izvēli atceras nākamajai reizei.
        ...(isCourse(task?.drill) ? { windowCameras: (saved.solo?.stationCameras || []).slice(0, friends), onCameraPick: (i, id) => { ((saved.solo ||= {}).stationCameras ||= [])[i] = id; store(); } } : {}) }
      : { ...common, lesson: true,
        ...(plan ? { sheetsFor: (s) => planRun?.sheetsFor(s), laneNumbers: (s) => planRun?.numbers(s), startAll: () => (planRun ? planRun.startAll() : false), stopAll: () => planRun?.stopAll() } : {}), shooterCount: state.shooterCount, cameraCount: state.cameraCount, names: names.slice(), blockedBy: (s) => laneBlock(s.index - 1),
        windowCameras: (state.windowCameras || []).slice(), windowTargets: state.windowTargets, windowModes: state.windowModes,
        windowAround: state.windowAround, windowRelease: state.windowRelease, windowControl: state.windowControl, windowView: state.windowView, windowZones: state.windowZones, windowMasks: state.windowMasks, windowMasksOn: state.windowMasksOn, windowExtra: plan ? [] : state.windowExtra, windowPerTarget: plan ? [] : state.windowPerTarget, windowZoom: state.windowZoom, windowLaser: state.windowLaser, windowPosts: state.windowPosts,
        // Loga mērķa, noteikšanas un kameras izvēli saglabā nākamajai reizei.
        onWindow: (i, key, value) => { const list = { target: 'windowTargets', mode: 'windowModes', ...AREA_LISTS }[key]; (state[list] ||= [])[i] = value; persist(); },
        onCameraPick: (i, id) => { (state.windowCameras ||= [])[i] = id; persist(); },
        onPosts: (i, list) => { (state.windowPosts ||= [])[i] = list; persist(); } });
  session = current;
  showScenarioNote();
  // Publiskā demonstrācija pēc šī zina, cik mērķu zīmēt imitētajā attēlā.
  document.body.dataset.shooters = String(current.setup.shooterCount);
  document.body.dataset.sheet = current.setup.sheets?.[0] || '';
  keepAwake();
  panel.applySaved(current);
  panel.showShotCount(shotCount);
  try {
    const started = await current.start();
    if (!started || session !== current) return; // lietotājs jau atgriezies
    panel.showSettings(current.settings);
    if (isSolo) await renderPosts.restore(current.setup.windowPosts?.[0]);
    await lessonCams.restore(current.setup.windowPosts);
    if (session !== current) return;
    renderCameraPicks();
    renderPosts();
    if (plan) startPlan(current, plan, trial);
    if (task) drillView.open({ ...task, session: current, history: { distance: () => state.distance || null }, task: assign, scenario: link(), trial });
  } catch (e) {
    console.error(e);
    if (session === current) setStatus(el('appStatus'), 'status.error', 'bad', { msg: e.message || e });
  }
}

// Nodarbības uzdevums: katrs logs iet pa vingrinājumiem; rezultāti un rinda kā parastā sērijā.
function startPlan(current, plan, trial) {
  const person = (s) => { const q = currentLesson() && loadQueue(); return q ? q.lanes[s.index - 1]?.id || null : s.name ? `n:${s.name}` : `p:${s.index}`; };
  el('app').dataset.plan = plan.pace;
  planRun = new PlanRun({ session: current, view: drillView, audio, plan, deps: {
    title: (name) => planTitle(plan, name),
    laneOf: person, others: () => (currentLesson() && loadQueue()?.queue) || [], trial, distance: () => state.distance || null, groupName: () => state.groupName || '',
    lessonKey: () => (currentLesson() ? String(currentLesson().started) : null), record: recordSeries,
    seriesDone(shooter) { const lane = currentLesson() ? loadQueue()?.lanes[shooter.index - 1] : null; if (lane?.stage === 'ready' && shooter.name === laneNames()[shooter.index - 1]) queueActions.seriesDone(lane.id); }
  } });
  current.refreshStatus();
}
function planTitle(plan, name = '') { if (name || plan.name) putRaw(el('appTitle'), name || plan.name); else put(el('appTitle'), 'plan.task'); }
function closePlan() {
  planRun?.dispose();
  planRun = null;
  delete el('app').dataset.plan;
}

lessonHandles();

el('launchBtn').addEventListener('click', async () => {
  if (launching || !menu.safetyDone) return;
  if (planOn() && !state.plan.steps.length) { toast('plan.empty', 'warn'); goStep('exercise'); return; }
  launching = true;
  try {
    if (!(await admit(session))) return;
    menu.registration.ensureDraw();
    await launch(false);
  } finally { launching = false; }
});

onChoice('soloTogether', 'n', async (n) => {
  if (launching || !session?.setup.solo || session.isBusy || !el('soloSafe').checked) return;
  launching = true;
  try {
    closePlan();
    session.teardown();
    session = null;
    solo.close();
    await launch(false, Number(n), null, soloTask?.route === 'studio' ? soloTask : null);
  } finally { launching = false; }
});

const seriesRuns = (shooter) => !!shooter.lead?.running || shooter.isCountdown || (shooter.isActive && !shooter.halted);

// Uzdevumā duelis var notikt divos logos, kamēr pārējie šauj savu: tad kopīgās joslas pogas ir tikai dueļa dalībniekiem.
const drillShared = () => !!drillView.run && !drillView.step?.aside();

// Vai jebkura vadības lapa vada visus: vingrinājumā un tad, ja šauj viens. Citādi lapai ir savs dalībnieks (control/scope.js).
const controlShared = (s) => drillShared() || s.setup.solo || s.shooters.length === 1;

// Pārrāvuma dēļ apturētu trasi „Sākt” turpina, tāpēc tad tā nav aizņemta.
const drillBusy = () => drillView.busy && !drillView.held;

// Ko lapas pirmā poga tagad darīs: 'start', 'stop' vai 'wait' (sākt vēl nevar). Rāda dalībnieka loga lodziņš.
function controlState(s, sheet) {
  const scope = controlShared(s) ? 'all' : controlScope(sheet);
  if (scope !== 'all') return s.shooters[scope - 1] && seriesRuns(s.shooters[scope - 1]) ? 'stop' : 'start';
  if (drillShared() ? drillBusy() : s.isBusy || planRun?.busy) return 'stop';
  if (drillShared() && !drillView.canStart) return 'wait';
  return s.setup.solo && !el('soloSafe').checked ? 'wait' : 'start';
}

// Pirmais trāpījums pogā: pasaka, ka vajag otru; ja darbību tagad nevar izpildīt, uzreiz pasaka iemeslu.
function controlFirst(zone, sheet = 0) {
  const s = session, state = controlState(s, sheet);
  if (zone === 'clear' && state === 'stop') { toast('control.busy', 'warn'); return; }
  if (zone !== 'clear' && state === 'wait') { controlAction(zone, sheet); return; }
  audio.first();
  toast(zone === 'clear' ? 'control.againClear' : state === 'stop' ? 'control.againStop' : 'control.againStart', 'ok');
}

// Vadības lapas poga nospiesta (vajadzīgo trāpījumu skaits ir Iestatījumos): tas pats, ko dara pogas, ar tiem pašiem priekšnoteikumiem.
function controlAction(zone, sheet = 0) {
  const s = session;
  if (!s?.shooters.length) return;
  const scope = controlShared(s) ? 'all' : controlScope(sheet);
  if (scope !== 'all') { controlOne(s.shooters[scope - 1], zone, scope); return; }
  const drillRun = drillShared() ? drillView.run : null;
  const solo1 = s.setup.solo;
  const busy = drillRun ? drillBusy() : s.isBusy || !!planRun?.busy;
  if (zone === 'clear') {
    if (busy) { toast('control.busy', 'warn'); return; }
    if (drillRun) drillRun.stop(); else s.restartAll();
    toast('control.clear', 'ok');
    return;
  }
  if (busy) {
    if (drillRun) drillRun.stop();
    else if (solo1) el('trainStop').click();
    else s.stopAll();
    toast('control.stop', 'warn');
    return;
  }
  // Drošības apstiprinājumu individuālajā treniņā ar lāzeru apiet nevar.
  if (solo1 && !el('soloSafe').checked) { toast('control.notReady', 'warn'); return; }
  if (drillRun) {
    // Mērķis nav redzams vai lapa ir nepareiza: pasaka iemeslu, nevis „sākt”.
    const wrong = s.shooters.find((sh) => sh.wrongSheet)?.wrongSheet;
    if (drillView.start()) toast('control.start', 'ok'); else toast(wrong ? sheetNeed(wrong) : 'drill.needTarget', 'warn');
    return;
  }
  toast('control.start', 'ok');
  if (!planRun && s.shooters.every((sh) => sh.isDone)) s.shooters.forEach((sh) => sh.restart());
  s.startAll();
}

// Balsī teiktas komandas (listen/mic.js): „Uguni!” sāk vai turpina, „Stop!” aptur; tie paši priekšnoteikumi kā pogām.
function voiceCommand(word) {
  const s = session, drillRun = drillShared() ? drillView.run : null;
  if (!s?.shooters.length) return false;
  if (word === 'stop') {
    if (drillRun) { if (!drillBusy()) return false; drillRun.stop(); return true; }
    if (!planRun?.busy && !s.shooters.some((sh) => sh.isCountdown || (sh.isActive && !sh.halted))) return false; // apturētu sēriju nepabeidz
    if (s.setup.solo) el('trainStop').click(); else s.stopAll();
    return true;
  }
  // Dzirdēts, bet sākt nevar: pasaka, lai neizskatās, ka vārds nav uztverts.
  const cannot = () => { toast('listen.cannot', 'warn'); return false; };
  if (dialogOpen()) return cannot();
  if (drillRun) return !drillBusy() && (!!drillView.start() || cannot());
  if (s.shooters.some((sh) => sh.isLive || sh.isCountdown)) return false;
  if (s.shooters.some((sh) => sh.isPaused)) { s.togglePauseAll(); return s.shooters.some((sh) => sh.isLive); }
  if (s.setup.solo && !el('soloSafe').checked) { toast('control.notReady', 'warn'); return false; }
  if (!planRun && s.shooters.every((sh) => sh.isDone)) s.shooters.forEach((sh) => sh.restart());
  s.startAll();
  return s.isBusy || !!planRun?.busy || !!planRun?.shared || cannot();
}

// Lapa, kas darbina tikai vienu dalībnieku: pārējo sērijas neaiztiek.
function controlOne(shooter, zone, n) {
  if (!shooter) return;
  const busy = seriesRuns(shooter);
  if (zone === 'clear') {
    if (busy) { toast('control.busy', 'warn'); return; }
    shooter.restart();
    toast('control.clearOne', 'ok', { n });
    return;
  }
  if (busy) {
    if (shooter.lead?.running) shooter.lead.stop(); else shooter.stopEarly();
    toast('control.stopOne', 'warn', { n });
    return;
  }
  toast('control.startOne', 'ok', { n });
  shooter.startSolo();
}

// Atgriež izvēlnē. false, ja lietotājs izvēlas palikt notiekošā sērijā.
async function leave() {
  if ((session?.isBusy || drillView.busy || planRun?.busy) && !(await confirmAction({ title: 'dlg.leaveTitle', text: 'dlg.leaveText', ok: 'dlg.leaveOk' }))) return false;
  launchNo += 1;
  closePlan();
  drillView.close();
  if (session) { session.teardown(); session = null; }
  solo.close();
  renderCameraPicks();
  renderPosts();
  letSleep();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  panel.toggle(false);
  el('toasts').replaceChildren();
  el('cvRetryBtn').classList.add('hidden');
  // Lai nākamais treniņš nesākas ar šī logiem un aktīvām pogām.
  el('shooterGrid').replaceChildren();
  document.querySelectorAll('.global-controls button').forEach((b) => { b.disabled = true; });
  showScreen('setup');
  renderHome();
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

el('backBtn').addEventListener('click', () => {
  audio.click();
  go(soloTask ? soloTask.route : role() === 'instructor' ? '' : 'vingrinajumi'); // individuāli: uz nākamo uzdevumu, nevis sākumu
});

const WORK = {
  app: { state: 'training', busy: () => session?.isBusy || drillView.busy || planRun?.busy, leave },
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
    else if (route !== currentRoute() || s?.step) history.pushState(null, '', url);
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
window.addEventListener('beforeunload', (e) => { if (session?.isBusy || drillView.busy || edu.busy || editor.busy) e.preventDefault(); });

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
const isScored = () => !!planRun || exercise(state.exercise).scored;
watchRounds({ getSession: () => (planRun ? null : session), isScored });
watchBoards({ getSession: () => session, isScored, openLessonQr: showLessonQr });
// Pozīciju rinda: logos tie, kas tagad ir pozīcijās; brīvas un nepieejamas pozīcijas redzamas uz mērķa.
watchLanes({ getSession: () => session, state, ensureDraw: () => menu.registration.ensureDraw() });
startNotices();
// Kamēr nenotiek cita norise, rezultātu ekrānā paliek pēdējais uzdevums.
const planBoard = () => planRun?.board || (!session && lastSeries()?.step ? lastBoard(currentLesson() ? String(currentLesson().started) : null) : null);
initScoreboard(() => ({
  shooters: session && !session.setup.solo ? session.shooters : [],
  exercise: exerciseName(exercise(state.exercise), shotsFor(exercise(state.exercise), state.shotCount)),
  groupName: state.groupName, distance: state.distance, plan: planBoard()
}), () => String(loadLesson()?.open ? loadLesson().started : 'free'));
watchLesson({
  getExercise: () => exercise(state.exercise).id,
  isScored,
  getSeats: () => {
    const shooters = session && !session.setup.solo ? session.shooters : [];
    const names = shooters.length ? shooters.map((s) => s.name) : state.names.slice(0, state.shooterCount).map((n) => n || '');
    return { names, shooters, positions: names.length };
  }
});
document.querySelectorAll('.distance-select').forEach((select) => {
  select.append(...DISTANCES.map((m) => new Option(`${m} m`, String(m))));
  select.value = String(state.distance || '');
  select.addEventListener('change', () => {
    state.distance = Number(select.value) || null;
    document.querySelectorAll('.distance-select').forEach((s) => { s.value = select.value; });
    persist();
  });
});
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
  // Vingrinājumā sērijas vada tā josla, nevis kopējie taustiņi.
  if (el('app').dataset.drill && drillShared()) {
    if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && !e.target.closest?.('button, a, input, select')) { e.preventDefault(); drillView.start(); }
    return;
  }
  // Individuālajā treniņā sākt drīkst tikai ar apstiprinātu drošību.
  const unsafe = session.setup.solo && !el('soloSafe').checked;
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; // Ctrl+R jāpaliek pārlūkam
  if (e.code === 'Space' || e.code === 'Enter') {
    if (e.target.closest && e.target.closest('button, a')) return; // fokusētā poga strādā pati
    e.preventDefault();
    if (!unsafe) session.startAll();
  } else if (e.key === 'p' || e.key === 'P') session.togglePauseAll();
  else if (e.key === 'r' || e.key === 'R') session.requestRestartAll();
});

// ---------- Palaišana ----------
initLang();
initShell(go);
initTour(go);
initGuideButton();
initListening({ saved: panel.saved.ui, save: (key, value) => panel._saveUi(key, value), click: () => audio.click(), command: voiceCommand, isActive: () => !!session, signal: (good) => { if (good) audio.right(); else audio.wrong(); } });
initOwnVoice({ click: () => audio.click(), say: (key) => { audio.resume(); audio.say(key); }, changed: updateVoice });
// Lapas, kuru saturu veido skripts, pārzīmē, mainot valodu vai piekļuves stāvokli.
const redraw = () => {
  if (screen === 'info') renderPage(currentRoute());
  if (screen === 'app' && solo.exercise) { solo.key = ''; showSoloTexts(); }
  drillView.refresh();
  if (screen !== 'setup') return;
  const view = document.body.dataset.view;
  if (view === 'exercises') home.renderExercises();
  if (view === 'prep') renderPrepCards();
  renderHome();
};
onLang(redraw);
onAuth(() => { renderNav(); redraw(); });
// Sinhronizējas tikai individuālā treniņa vingrinājums un šāvienu skaits (data/model.js SYNCED_SETTINGS).
initStats();
initSurveys();
initGate(currentLesson);
initAccessHome();
watchEntry(() => { if (screen === 'setup' || screen === 'info') render(false); });
// Cits konts: vārdi un grupa no iepriekšējā nepaliek atmiņā, un ekrānu pārzīmē.
addEventListener('dryray:owner', () => {
  const now = loadSaved(), kept = now.setup;
  state.names = kept.names || [];
  state.groupName = kept.groupName;
  saved.setup = { ...saved.setup, names: kept.names, groupName: kept.groupName };
  saved.drills = { ...saved.drills, names: now.drills?.names };
  redraw();
});
onAuth(() => { if (currentRoute() === 'pieteikties' && currentUser() && enforced()) go(''); });
initSync({
  get: () => Object.fromEntries(['exercise', 'shotCount'].filter((k) => saved.solo?.[k] !== undefined).map((k) => [k, saved.solo[k]])),
  set(values) {
    const { exercise: ex, shotCount } = cleanSaved({ solo: values }).solo;
    saved.solo = { ...saved.solo, ...(ex ? { exercise: ex } : {}), ...(shotCount ? { shotCount } : {}) };
    // Notiekošu treniņu nemaina: tur jaunās vērtības stājas spēkā nākamreiz.
    if (ownRole === 'solo' && screen !== 'app') { ownRole = null; useRole('solo'); menu.sync(); }
    store();
  }
});
let lastShown = '';
onSync(() => {
  const now = syncState();
  if (now === lastShown) return;
  lastShown = now;
  renderNav();
});
// Bez klienta ID sniedzēja nav: pieteikšanās poga ir izslēgta un Google neielādē.
if (GOOGLE_CLIENT_ID) {
  setAuthProvider(googleProvider(GOOGLE_CLIENT_ID, {
    onChange: authChanged,
    onError: (error) => { console.error(error); toast('acc.failed', 'warn'); }
  }));
}
el('appVersion').textContent = `v${APP_VERSION}`;
el('footDev').firstElementChild.alt = 'CADET.LV';
el('footDev').href = `mailto:${EMAIL}`;
el('footDev').title = EMAIL;
el('boot').remove();
// Animācija tikai, atverot sākuma adresi. Tieša saite uz sadaļu atveras uzreiz.
onConnectChange(() => { if (screen === 'info' && currentRoute() === 'savienot') renderPage('savienot'); });
// Dalībnieks, kas noskenējis nodarbības QR, arī redz sākuma animāciju.
const joining = location.hash.startsWith('#/savienot/p/') || location.hash === '#/kods';
takeCode();
const fromStart = ['', 'kas'].includes(currentRoute());
history.replaceState(history.state?.step || Number.isInteger(history.state?.lesson) ? history.state : null, '', location.href);
render(!fromStart);
if (fromStart || joining) playIntro(() => { if (fromStart) focusScreen('setup'); });
else el('intro').remove();

// ---------- Iestatījumu lapa ----------
el('pageFullBtn').closest('section').classList.toggle('hidden', !document.fullscreenEnabled);
el('pageFullBtn').addEventListener('click', () => { audio.click(); togglePageFull(); });
