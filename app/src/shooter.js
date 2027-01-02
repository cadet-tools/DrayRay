import { FPS_LOW } from './connect/fps.js';
import { isPhoneCamera, phoneFps } from './camera.js';
import { openStudio } from './studio/dialog.js';
import { TARGET_CONFIG } from './config.js';
import { applyHomography, invert3x3, targetHomographyFromCorners } from './homography.js';
import { calibrationFromMarkers, drawDetectedMarkers, opencvState, markerModelCorners } from './aruco-opencv.js';
import { analyzeSpotAt, drawDetectionMask } from './laser.js';
import { AGAIN_MS, CONTROL_ZONES } from './control/controlSheet.js';
import { HitEngine } from './engine/hitEngine.js';
import { AroundEngine } from './engine/aroundEngine.js';
import { ExtraTarget, PERSON_TARGETS } from './engine/extraTarget.js';
import { BASE_TARGETS, MAX_SETS, controlSet } from './targets/codes.js';
import { MASKS_MAX, blank, corners, inside, maskSpans, within } from './engine/zones.js';
import { AROUND_MARGIN, nearSplit, targetRegion, toTarget, unitRectInCamera, zoneFor } from './engine/geometry.js';
import { scoreOf, groupStats, seriesSummary } from './scoring.js';
import { analysisButton } from './analysis/view.js';
import { drawDigitalTarget, drawShotTraces } from './digitalTarget.js';
import { zoneAt, zoneMax } from './targets/zoneHit.js';
import { SAME, sheetNeed } from './targets/fits.js';
import { outline, sheetImage, strokeZones } from './targets/picture.js';
import { icon } from './dom.js';
import { confirmAction, toast } from './ui.js';
import { LASER_KINDS, isOtherColour, laserSettings, seesSameLaser } from './laserKind.js';
import { NO_ZOOM, cleanZoom, zoomedDst, zoomAt, panBy, openZoomBox, zoomBoxFor } from './zoom.js';
import { num, onLang, put, putAttr, putRaw, t, translate } from './i18n.js';
import { fillType, typedSettings } from './cameraTypes.js';
import { ALERT_BODY, alertOf, viewAlert, wrongInView } from './flow/viewAlert.js';

const TRACE_MIN_DIST = 0.0006;
const TRACE_MAX_POINTS = 500;
const TRACE_CAPTURE_MS = 1200;
const TRACE_MAX_CELLS = 9; // lielāka izmaiņa ir roka vai gaisma, ne lāzera punkts
function adaptiveHAlpha(jump) {
  if (jump >= 0.10) return 1;
  if (jump >= 0.04) return 0.68;
  if (jump >= 0.015) return 0.34;
  return 0.08;
}

function adaptiveViewAlpha(jump) {
  if (jump >= 0.10) return 0.58;
  if (jump >= 0.04) return 0.36;
  if (jump >= 0.015) return 0.2;
  return 0.1;
}

// Dalībnieku krāsas. Tās apzināti atšķiras no statusu krāsām (zaļa, dzeltena, sarkana),
// un blakus vienmēr ir arī numurs.
export const SHOOTER_COLORS = ['#35c6e8', '#a78bfa', '#f472b6', '#c6e34f', '#ffb547', '#4ade80', '#fca5a5', '#e2e8f0'];

const FIRE = 'fire'; // atskaites beigas; tekstu izvēlas i18n

// Pārkalibrēšana pēc kustības: nobīde, no kuras mērķis skaitās pakustināts; cik mierīgam
// tam jābūt jaunajā vietā; un cik ilgi.
const MOVE_LIMIT = 0.012;
const MOVE_STILL = 0.006;
const MOVE_SETTLE_MS = 400;
const MOVE_WARN_MS = 250;
// Cik sekundes blakus mērķim jābūt neredzamam (vai atkal redzamam), pirms mainās tveršanas lauks.
export const RELEASE_SEC = 10;
const INSET_W = 220, INSET_H = 300; // vadības lapas lodziņa sākuma izmērs logā; lietotājs to maina
const INSET_MIN = 80;               // mazākais lodziņa platums
const INSET_LABEL = 22;             // lodziņa uzraksts augšā un norāde par otru lapu apakšā; tie paliek redzami arī pie malas
const INSET_START = { right: 8, top: 88 }; // sākuma vieta: augšā pa labi, zem loga paziņojumu joslas
const ZONE_COLORS = { start: '#35c486', stop: '#ff4438', wait: '#a9b3b0', clear: '#ffd21f' };
// Ar mazāk redzamiem stūru kodiem mērķis „nav redzams”: tas pats slieksnis paziņojumam un atskaitei.
const SEEN_CODES = 2;
// Pirms sērijas lapai jābūt gandrīz veselai: ar diviem aizsegtiem stūriem sākt nevar.
const SEEN_BEFORE = 3;
// Pēc pārkalibrēšanas tik ilgi turpina precizēt: kodu nogludināšana jauno vietu sasniedz pakāpeniski.
const MOVE_REFINE_MS = 3000;
const TURN_SHIFT = 0.003, TURN_EDGE = 0.15, TURN_CHECK_MS = 500; // skat. _settleHit
const TURN_REST_MS = 1000; // pēc pagriešanas tik ilgi precizē jauno vietu un mācās fonu, pirms skaita
const WIDE_CALM_MS = 1000; // tik ilgi daļēji redzamam mērķim jābūt mierīgam, pirms skatu atkal pietuvina

const STATE = {
  IDLE: 'idle',
  CALIBRATING: 'calibrating',
  READY: 'ready',
  ARMED: 'armed',
  COUNTDOWN: 'countdown',
  LIVE: 'live',
  PAUSED: 'paused',
  DONE: 'done'
};

export class Shooter {
  constructor({ index, name, camera, target, settings, audio, onFinish, onCommand, onState, onRetryCamera, onCorrect, neighbours }) {
    this.index = index;
    this.name = name;              // dalībnieka vārds vai ''
    this.camera = camera;
    this.target = target;          // { ids }
    this.laserOwn = null;          // sava lāzera krāsa; null = kā iestatījumos
    this.baseSettings = settings;
    this.settings = this._settingsFor(() => this.camera?.profile); // kopīgie iestatījumi ar savas kameras veidu un savu lāzeru
    this.audio = audio;
    this.onFinish = onFinish;
    this.onCommand = onCommand;
    this.onCorrect = onCorrect;
    this.removed = [];                  // vadītāja neieskaitītie šāvieni (B06)
    this.onState = onState;              // sesija atjauno kopējo statusu
    this.onRetryCamera = onRetryCamera;  // „Atjaunot kameru”
    this.blockedBy = () => null;         // nodarbībā: kāpēc šai pozīcijai sēriju sākt nedrīkst
    this.twinTarget = null;             // mērķa numurs, kas kamerā redzams uz divām lapām
    this.twinPrint = '';                // saite: izdrukāt lapu ar brīvu numuru
    this.wrongSheet = '';                // kamerā redzamās nederīgās lapas id (targets/sheetWatch.js)
    this.wrongIndex = null;              // kuram šī loga mērķim lapa neder
    this.freeSheets = new Map();         // brīvajā treniņā: mērķis → redzētā zonu lapa (targets/sheetWatch.js)
    this.sheetKnown = false;             // lapa ir salīdzināta; līdz tam zīmējuma figūras nerāda
    this.marks = [];                     // vingrinājuma iekrāsotās vietas (drills/marks.js)
    this.waitSignal = false;             // vingrinājumā līdz signālam: vēl nav jāšauj; teksta atslēga, ja iemesls ir cits
    this.titleKey = 'person.n';          // loga virsraksts bez vārda; trasē logs ir stacija
    this.halted = false;                 // „Pārtraukt”: sēriju var turpināt vai pabeigt
    this.controlPos = null;       // vadības lapas lodziņš logā: { x, y } vieta daļās, w lietotāja izvēlētais platums px; null = augšā pa labi
    this.controlSheets = () => []; // vadības lapas ar vietu kadrā (kamera -> lapas); piešķir sesija
    this.controlTarget = () => 'all'; // ko lapa vada: 'all' vai dalībnieka numurs
    this.controlState = () => 'start'; // ko lapas pirmā poga tagad darīs: 'start', 'stop', 'wait'
    this.controlAreas = () => []; // vadības lapas vietas kadrā (kamera -> četrstūri); piešķir sesija
    this.neighbours = neighbours;        // visi sesijas dalībnieki (zonu dalīšanai vienā kamerā)
    this._pausedAt = null;
    this._resultKey = '';                // kas jau uzzīmēts rezultātu skatā
    this.replaying = false;              // vai rezultātā atskaņo šāvienus

    this.targetIndex = Math.max(0, BASE_TARGETS.indexOf(target));
    this._smoothH = null;       // nogludinātā homogrāfija (pret raustīšanos)
    this._smoothViewSrc = null;
    this._smoothViewDst = null;
    this._lastCalibFrame = -1;
    this._calibJump = 0;
    this.color = SHOOTER_COLORS[(index - 1) % SHOOTER_COLORS.length];
    this.mode = settings.detectionMode || 'auto'; // auto | manual
    this.state = STATE.IDLE;
    this.H = null;
    this.Hinv = null;
    this.calPts = [];
    this.shots = [];
    this.prepShots = [];
    this.perTarget = false; // ar vairākiem mērķiem: sērija katrā mērķī, nevis viena visiem
    this.shotCount = settings.shotCount;
    this._prepStartTime = null;
    this._lastPrepRegisterTime = null;
    this.engine = new HitEngine(this.settings);
    this.around = new AroundEngine(this.settings); // strādā tikai ar settings.captureAround
    this.release = null;       // loga izvēle { on, sec }; null = ieslēgts, RELEASE_SEC
    this._near = new Map();    // blakus dalībnieks -> { gone, since }: vai tā laukums pārgājis šim
    this._zoneWait = null;     // notiekošā atskaite { left, gone }
    this.extras = [];       // papildu mērķi šai personai (engine/extraTarget.js)
    this.multiShown = false;
    this._multiBoxes = [];
    this._liveStartTime = null;
    this._lastShotRegisterTime = null;
    this._traceT0 = null;
    this._traceWindowUntil = 0;
    this._highlightShot = -1;
    this._shotHitAreas = [];
    this._countdownGen = 0;
    this.targetProblem = '';     // '' | 'lost' | 'moved'
    this._problemSince = null;
    this._heldHit = null;        // šāviens, kas gaida, vai kamera nesāk kustēties (_settleHit)
    this._restUntil = 0;
    this.turned = false;         // sērijas laikā kamera pagriezta uz citu mērķi (turnTo): šāvieniem ir mērķa numurs
    this.split = false;          // vai loga daļas zīmē flow/camGrid.js vai flow/windowCams.js
    this._pane = null;           // papildu mērķis, ko drawPane tagad zīmē
    this.wide = false;           // mērķis pazudis: rāda visu kadru, līdz mērķis droši atrasts
    this._calmSince = null;
    this._wideOwn = false;       // tuvinājumu pēc pazušanas mainījis pats lietotājs
    this._refineUntil = 0;
    this._moveTo = null;        // pakustināta mērķa jaunā vieta, kamēr vēl nav pārliecības, ka tas stāv
    this.showTraces = true;
    this.countLabel = null;
    this.viewSrc = { x0: 0, y0: 0, x1: 1, y1: 1 };
    this.viewDst = { x: 0, y: 0, w: 1, h: 1 };
    this.zoom = { ...NO_ZOOM };

    this._buildDom();
    this._bind();
    this.render();
  }

  // ---------- DOM ----------
  _buildDom() {
    const root = document.createElement('section');
    root.className = 'shooter';
    root.style.setProperty('--sh', this.color);

    root.innerHTML = `
      <div class="shooter-body">
        <header class="shooter-head">
          <span class="badge">${this.index}</span>
          <div class="who">
            <h2 class="name"></h2>
            <div class="phase"></div>
          </div>
          <button class="icon shot-edit hidden" type="button" data-i18n-attr="title:win.fix;aria-label:win.fix">${icon('undo')}<span class="cap" data-i18n="cap.fix"></span></button>
          <button class="icon phone-link" type="button" data-i18n-attr="title:conn.forShooter;aria-label:conn.forShooter">${icon('phone')}<span class="cap" data-i18n="cap.phone"></span></button>
          <button class="icon view-toggle" type="button">${icon('camera')}<span class="cap" data-i18n="cap.target"></span></button>
          <button class="icon around-off hidden" type="button" data-i18n-attr="title:win.aroundStop;aria-label:win.aroundStop">${icon('noaround')}<span class="cap" data-i18n="cap.aroundOff"></span></button>
          <button class="icon zoom-toggle" type="button" data-i18n-attr="title:zoom.title;aria-label:zoom.title">${icon('zoom')}<span class="cap" data-i18n="cap.zoom"></span></button>
          <button class="icon details-toggle" type="button" aria-expanded="false" data-i18n-attr="title:win.details;aria-label:win.details">${icon('gear')}<span class="cap" data-i18n="cap.setup"></span></button>
          <button class="icon fullscreen-toggle" type="button" data-i18n-attr="title:win.fullscreen;aria-label:win.fullscreen">${icon('full')}<span class="cap" data-i18n="cap.full"></span></button>
        </header>
        <div class="view-target">
          <canvas class="view" role="img"></canvas>
          <div class="lane-note hidden" role="status"></div>
          <div class="view-alert hidden" role="alert"><div class="va-card">${ALERT_BODY}<button class="cam-retry hidden" type="button" data-i18n="cam.retry"></button></div></div>
          <div class="cam-loading hidden" aria-hidden="true"><span data-i18n="cam.waiting"></span><i></i></div>
          <div class="adjusting hidden" role="status"><span data-i18n="cam.adjusting"></span><i></i></div>
          <div class="fps-warn hidden" role="status"><strong></strong><span data-i18n="cam.fpsHint"></span></div>
          <div class="light-hud" data-i18n-attr="title:light.title">
            <span class="lh-state"></span>
            <span class="lh-peak"></span>
            <span class="lh-bg"></span>
          </div>
          <dialog class="details hidden" data-i18n-attr="aria-label:win.details">
            <div class="details-head"><strong data-i18n="win.details"></strong><button class="details-close icon" type="button" data-i18n-attr="aria-label:common.close">${icon('close')}</button></div>
            <label class="field"><span data-i18n="win.target"></span><select class="target-select"></select></label>
            <label class="field camera-field"><span data-i18n="win.camera"></span><select class="camera-select"></select></label>
            <label class="field camera-type-field"><span data-i18n="cams.type"></span><select class="camera-type"></select></label>
            <button class="phone-add" type="button" data-i18n="conn.addCamera"></button>
            <div class="multi-box"></div>
            <label class="field laser-field"><span data-i18n="win.laser"></span><select class="laser-select"></select></label>
            <div class="field"><span data-i18n="win.detection"></span><button class="mode-toggle" type="button"></button></div>
            <div class="field"><span data-i18n="win.motion"></span><button class="trace-toggle" type="button"></button></div>
            <div class="field"><span data-i18n="set.around"></span><button class="around-toggle" type="button"></button></div>
            <p class="hint zone-note hidden" data-i18n="win.zoneHint"></p>
            <div class="release-box hidden">
              <div class="field"><span data-i18n="win.release"></span><button class="release-toggle" type="button"></button></div>
              <label class="field release-sec-field"><span data-i18n="win.releaseSec"></span><input class="release-sec" type="number" min="3" max="60" step="1" inputmode="numeric"></label>
            </div>
            <button class="zone-reset hidden" type="button" data-i18n="win.zoneReset"></button>
            <div class="field"><span data-i18n="set.masks"></span><button class="masks-toggle" type="button"></button></div>
            <button class="mask-add" type="button" data-i18n="win.maskAdd"></button>
            <p class="hint" data-i18n="win.maskHint"></p>
            <button class="mask-clear hidden" type="button" data-i18n="win.maskClear"></button>
            <dl><dt data-i18n="win.camera"></dt><dd class="cam-name"></dd><dt data-i18n="win.codes"></dt><dd class="codes"></dd></dl>
            <button class="control-sheets" type="button" data-i18n="win.controlSheets"></button>
            <p class="hint locked-note hidden" data-i18n="win.locked"></p>
          </dialog>
        </div>
        <div class="side">
          <div class="scoreboard">
            <div class="stat stat--total"><span data-i18n="score.total"></span><b class="s-total">0</b></div>
            <div class="stat"><span data-i18n="score.shots"></span><b class="s-shots">0 / 0</b></div>
            <div class="stat"><span data-i18n="score.last"></span><b class="s-last">—</b></div>
            <div class="stat"><span data-i18n="score.best"></span><b class="s-best">—</b></div>
            <div class="stat"><span data-i18n="score.avg"></span><b class="s-avg">—</b></div>
          </div>
          <div class="shot-strip"></div>
          <div class="shot-catalog hidden">
            <div class="catalog-cols"><span data-i18n="score.shot"></span><span data-i18n="score.points"></span><span data-i18n="score.time"></span></div>
            <div class="catalog-body"></div>
            <div class="cat-time"></div>
          </div>
          <div class="shot-analysis"></div>
          <div class="shooter-controls">
            <button class="start go solo" type="button"></button>
            <button class="pause-toggle solo hidden" type="button"></button>
            <button class="finish-toggle solo hidden" type="button" data-i18n="win.finish"></button>
            <button class="arm-toggle" type="button" data-i18n-attr="title:win.testTitle"></button>
            <button class="replay hidden" type="button" data-i18n="win.replay" data-i18n-attr="title:solo.replay;aria-label:solo.replay"></button>
            <button class="restart solo" type="button" data-i18n="one.restart"></button>
          </div>
        </div>
      </div>
    `;

    this.root = root;
    this.canvas = root.querySelector('.view');
    this.catalogEl = root.querySelector('.shot-catalog');
    this.catalogBody = root.querySelector('.catalog-body');
    this.catTime = root.querySelector('.cat-time');
    this.replayBtn = root.querySelector('.replay');
    this.editBtn = root.querySelector('.shot-edit');
    this.ctx = this.canvas.getContext('2d');
    this.nameEl = root.querySelector('.name');
    this.detailsEl = root.querySelector('.details');
    this.detailsBtn = root.querySelector('.details-toggle');
    this.viewBtn = root.querySelector('.view-toggle');
    this.phaseEl = root.querySelector('.phase');
    this.lightHud = root.querySelector('.light-hud');
    this.fpsWarn = root.querySelector('.fps-warn');
    this.lhPeak = root.querySelector('.lh-peak');
    this.lhBg = root.querySelector('.lh-bg');
    this.lhState = root.querySelector('.lh-state');
    this.modeBtn = root.querySelector('.mode-toggle');
    this.aroundBtn = root.querySelector('.around-toggle');
    this.masksBtn = root.querySelector('.masks-toggle');
    this.fullscreenBtn = root.querySelector('.fullscreen-toggle');
    this.targetSelect = root.querySelector('.target-select');
    this.startBtn = root.querySelector('.start');
    this.pauseBtn = root.querySelector('.pause-toggle');
    this.camRetryBtn = root.querySelector('.cam-retry');
    this._showAlert = viewAlert(root.querySelector('.view-alert'));
    this.armBtn = root.querySelector('.arm-toggle');
    this.finishBtn = root.querySelector('.finish-toggle');
    this.traceBtn = root.querySelector('.trace-toggle');
    this.restartBtn = root.querySelector('.restart');
    this.stripEl = root.querySelector('.shot-strip');
    this.elShots = root.querySelector('.s-shots');
    this.elLast = root.querySelector('.s-last');
    this.elTotal = root.querySelector('.s-total');
    this.elBest = root.querySelector('.s-best');
    this.elAvg = root.querySelector('.s-avg');

    if (this.name) putRaw(this.nameEl, this.name); else put(this.nameEl, this.titleKey, { n: this.index });
    this._labelView();
    BASE_TARGETS.forEach((_, i) => {
      const o = document.createElement('option');
      o.value = String(i);
      put(o, 'target.n', { n: i + 1 });
      if (i === this.targetIndex) o.selected = true;
      this.targetSelect.appendChild(o);
    });

    translate(root);
    this.addMultiBox(root.querySelector('.multi-box'));
    this._updateModeBtn();
    this._updateArmBtn();
    this._updateTraceBtn();
    this._updateSub();
    this._renderScore();
  }

  _idList() {
    const ids = this.target.ids;
    return [ids.topLeft, ids.topRight, ids.bottomRight, ids.bottomLeft];
  }

  _updateSub() {
    const cam = this.root.querySelector('.cam-name');
    if (this.camera.label) putRaw(cam, this.camera.label); else put(cam, 'camera.default');
    this.root.querySelector('.codes').textContent = this._idList().join(' / ');
  }

  // Vārds paziņojumiem: dalībnieka ierakstītais vai „Dalībnieks 2”.
  // Nākamā maiņa tajā pašā logā.
  rename(name) {
    this.name = name;
    if (name) putRaw(this.nameEl, name); else put(this.nameEl, 'queue.free');
  }

  get _label() { return this.name || t(this.titleKey, { n: this.index }); }
  setTitleKey(key) { this.titleKey = key; if (!this.name) put(this.nameEl, key, { n: this.index }); }

  _labelView() { putAttr(this.canvas, 'aria-label', 'win.view', { name: this._label }); }

  _toggleDetails(open = this.detailsEl.classList.contains('hidden')) {
    this.detailsEl.classList.toggle('hidden', !open);
    const panel = this.detailsEl;
    const notice = this.root.querySelector('.lane-note');
    if (open) {
      // Paziņojumu saglabā dokumenta plūsmā virs iestatījumiem.
      panel.querySelector('.details-head').after(notice);
      if (document.documentElement.classList.contains('phone')) panel.showModal();
      else panel.show();
      panel.scrollTop = 0;
    } else {
      panel.close();
      this.canvas.after(notice);
    }
    this.detailsBtn.classList.toggle('on', open);
    this.detailsBtn.setAttribute('aria-expanded', String(open));
    this._fillCameras();
  }

  _bind() {
    this.startBtn.addEventListener('click', () => this._onStartClick());
    this.pauseBtn.addEventListener('click', () => {
      this.audio.click();
      if (this.isPaused) this.resume(); else this.pause();
      this.onCommand?.(this.isPaused ? 'pause' : 'fire');
    });
    this.camRetryBtn.addEventListener('click', () => {
      this.audio.click();
      if (this.onRetryCamera) this.onRetryCamera(this.camera);
    });
    this.armBtn.addEventListener('click', () => this._toggleArm());
    this.finishBtn.addEventListener('click', () => { this.audio.click(); this.finishHalted(); });
    this.traceBtn.addEventListener('click', () => this._toggleTraces());
    // Atskaņošanu zīmē flow/groupLive.js virs rezultāta attēla.
    this.editBtn.addEventListener('click', () => { this.audio.click(); this.openShotEditor(); });
    this.replayBtn.addEventListener('click', () => { this.audio.click(); this.replaying = !this.replaying; });
    this.restartBtn.addEventListener('click', () => { this.audio.click(); this._requestRestart(); });
    this.detailsEl.querySelector('.details-close').addEventListener('click', () => {
      this._toggleDetails(false);
      this.detailsBtn.focus();
    });
    this.detailsEl.addEventListener('cancel', (event) => {
      event.preventDefault();
      this._toggleDetails(false);
    });
    this.detailsBtn.addEventListener('click', () => { this.audio.click(); this._toggleDetails(); });
    this.viewBtn.addEventListener('click', () => this._onViewClick());
    this.modeBtn.addEventListener('click', () => { this.audio.click(); this.toggleMode(); this.onWindowChoice?.('mode', this.mode); });
    // Aizver „Mērķis un kamera” ar Esc un atgriež fokusu pogai.
    this.root.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || this.detailsEl.classList.contains('hidden')) return;
      e.stopPropagation();
      this._toggleDetails(false);
      this.detailsBtn.focus();
    });
    // iPhone pārlūks pilnekrānu elementam neatbalsta, tāpēc pogu tur nerāda.
    this.fullscreenBtn.classList.toggle('hidden', !document.fullscreenEnabled);
    this.fullscreenBtn.addEventListener('click', () => { this.audio.click(); this.toggleFullscreen(); });
    this.cameraSelect = this.root.querySelector('.camera-select');
    this.cameraSelect.addEventListener('change', async () => {
      this.audio.click();
      await this.cameraChoice?.pick(this.cameraSelect.value);
      this._fillCameras();
    });
    this.root.querySelector('.camera-type').addEventListener('change', async (e) => {
      this.audio.click();
      await this.cameraChoice?.setType(this.cameraSelect.value, e.target.value);
      this._fillCameras();
    });
    this.root.querySelector('.phone-add').addEventListener('click', () => { this.audio.click(); this.cameraChoice?.addPhone?.(); });
    navigator.mediaDevices?.addEventListener?.('devicechange', this._onDevices = () => this._fillCameras());
    this.targetSelect.addEventListener('change', () => {
      this.audio.click();
      this.changeTarget(Number(this.targetSelect.value));
      this.onWindowChoice?.('target', this.targetIndex);
    });
    this.aroundBtn.addEventListener('click', () => {
      this.audio.click();
      this.aroundOwn = !this.captureAround;
      this._resetView();
      this.refreshAround();
      this.onWindowChoice?.('around', this.aroundOwn);
    });
    // Izeja no tveršanas ap mērķi turpat logā, bez iestatījumu atvēršanas.
    this.root.querySelector('.around-off').addEventListener('click', () => {
      if (this.isActive) { this.audio.click(); toast('win.locked', 'warn'); return; }
      this.aroundBtn.click();
    });
    this.masksBtn.addEventListener('click', () => {
      this.audio.click();
      this.masksOwn = !this.masksOn;
      this.refreshMasks();
      this.onWindowChoice?.('masksOn', this.masksOwn);
    });
    this.releaseBtn = this.root.querySelector('.release-toggle');
    this.releaseBtn.addEventListener('click', () => { this.audio.click(); this._setRelease({ on: !this.releaseSet.on }); });
    this.releaseSec = this.root.querySelector('.release-sec');
    this.releaseSec.addEventListener('change', () => this._setRelease({ sec: Number(this.releaseSec.value) }));
    this.root.querySelector('.zone-reset').addEventListener('click', () => { this.audio.click(); this._setZoneLimit(null); });
    this.root.querySelector('.mask-add').addEventListener('click', () => { this.audio.click(); this.addMask(); this._toggleDetails(false); });
    this.root.querySelector('.mask-clear').addEventListener('click', () => { this.audio.click(); this._setMasks([]); });
    this.root.querySelector('.control-sheets').addEventListener('click', () => { this.audio.click(); this._toggleDetails(false); openStudio({ window: this.index }); });
    this._bindZoneDrag();
    this._bindZoom();
    this.laserSelect = this.root.querySelector('.laser-select');
    this.laserSelect.addEventListener('change', () => {
      this.audio.click();
      this.setLaser(this.laserSelect.value || null);
      this.onWindowChoice?.('laser', this.laserOwn);
    });
    this.canvas.addEventListener('click', (e) => {
      if (this._dragged) { this._dragged = false; return; } // velkot robežu, neiezīmē mērķa stūri
      this._toggleDetails(false);
      this._onCanvasClick(e);
    });
    // Skaitļi un nosaukumi, ko raksta programma, jāatjauno arī pēc valodas maiņas.
    this._offLang = onLang(() => { this._labelView(); this._refreshScore(); this.render(); });
    this.canvas.addEventListener('mousemove', (e) => this._onCanvasHover(e));
    this.canvas.addEventListener('mouseleave', () => this._setHighlight(-1));
  }

  toggleFullscreen() {
    const target = this.root;
    if (!document.fullscreenElement) {
      if (target.requestFullscreen) target.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    }
  }

  // Kameru saraksts „Iestatījumos”: tāpat kā mērķi, kameru var mainīt katrā logā.
  async _fillCameras() {
    if (this.detailsEl.classList.contains('hidden') || !this.cameraChoice) return;
    const devices = await this.cameraChoice.list();
    this.cameraSelect.replaceChildren(...devices.map((d) => new Option(d.label, d.deviceId)));
    this.cameraSelect.value = this.camera.running ? this.camera.deviceId : '';
    // Izvēles saraksts jau nosauc kameru: otru rindu ar to pašu nosaukumu nerāda.
    const named = this.cameraSelect.selectedIndex >= 0;
    const info = this.root.querySelector('.cam-name');
    info.classList.toggle('hidden', named);
    info.previousElementSibling.classList.toggle('hidden', named);
    this.cameraSelect.disabled = this.isActive;
    const type = this.root.querySelector('.camera-type');
    fillType(type, this.cameraSelect.value, this.cameraChoice.type);
    type.disabled = this.isActive;
    this.root.querySelector('.camera-type-field').classList.toggle('hidden', type.hidden);
    this.root.querySelector('.phone-add').classList.toggle('hidden', !this.cameraChoice.addPhone);
  }

  // Vadītāja izvēle. Mērķi no cita loga var pārlikt šurp (logi samainās), izņemot tā sērijas laikā.
  changeTarget(idx) {
    const owner = this.targetOwner?.(idx);
    if (this.isActive || (owner && (owner.isActive || owner.targetIndex !== idx))) { this.targetSelect.value = String(this.targetIndex); return; }
    const old = this.targetIndex;
    this.setTarget(idx);
    if (!owner) return;
    owner.setTarget(old);
    owner.onWindowChoice?.('target', old);
  }

  setTarget(idx) {
    this.targetIndex = idx;
    this.extras = this.extras.filter((x) => x.index !== idx);
    this.targetSelect.value = String(idx);
    this.target = BASE_TARGETS[idx];
    this._recalibrate();
    this._updateSub();
  }

  // Sērijas laikā kamera pagriezta uz citu mērķi (iestatījums „Mērķa maiņa sērijas laikā”). Iepriekšējie šāvieni
  // paliek savam mērķim, jaunos skaita šim. Sērijas šāvienu skaits ir kopīgs.
  turnTo(idx) {
    const cal = calibrationFromMarkers(this.camera.markers, BASE_TARGETS[idx].ids, TARGET_CONFIG);
    if (!cal || !(this.isLive || this.isPaused) || this.extras.length || this.targetOwner?.(idx)) return false;
    for (const shot of [...this.shots, ...this.removed.map((r) => r.shot)]) shot.target ??= this.targetIndex + 1;
    this.turned = true;
    this._traceWindowUntil = 0; // iepriekšējā šāviena līniju jaunajā mērķī neturpina
    this.targetIndex = idx;
    this.targetSelect.value = String(idx);
    this.target = BASE_TARGETS[idx];
    this._placeAt(cal);
    this._refineUntil = this._restUntil = performance.now() + TURN_REST_MS;
    this.targetProblem = '';
    this._problemSince = null;
    this._updateSub();
    this.render();
    this._notify();
    return true;
  }

  // Šī loga mērķa numurs šāvienam; undefined, ja sērijā ir tikai viens mērķis.
  get _ownTag() { return this.extras.length || this.turned ? this.targetIndex + 1 : undefined; }

  // Aizmirst kalibrāciju un sērijas rezultātus (mainīts mērķis vai noteikšanas režīms).
  _recalibrate() {
    this.H = null; this.Hinv = null; this.calPts = []; this._resetCalibSmooth();
    this.extras.forEach((x) => x.forget());
    this._clearPrepShots();
    this._resetSession();
    this.render();
    this._notify();
  }

  _notify() { if (this.onState) this.onState(this); }

  _updateModeBtn() {
    put(this.modeBtn, this.mode === 'auto' ? 'common.auto' : 'common.manual');
  }

  toggleMode() {
    if (this.isActive) return;
    this.mode = this.mode === 'auto' ? 'manual' : 'auto';
    this._updateModeBtn();
    this._recalibrate();
  }

  _resetCalibSmooth() {
    this._smoothH = null;
    this._smoothViewSrc = null;
    this._smoothViewDst = null;
    this._lastCalibFrame = -1;
    this._calibJump = 0;
  }

  _lerp(a, b, t) { return a + t * (b - a); }

  _smoothBox(prev, next, t) {
    if (!prev) return { x0: next.x0, y0: next.y0, x1: next.x1, y1: next.y1 };
    return {
      x0: this._lerp(prev.x0, next.x0, t),
      y0: this._lerp(prev.y0, next.y0, t),
      x1: this._lerp(prev.x1, next.x1, t),
      y1: this._lerp(prev.y1, next.y1, t)
    };
  }

  _smoothDst(prev, next, t) {
    if (!prev) return { x: next.x, y: next.y, w: next.w, h: next.h };
    return {
      x: this._lerp(prev.x, next.x, t),
      y: this._lerp(prev.y, next.y, t),
      w: this._lerp(prev.w, next.w, t),
      h: this._lerp(prev.h, next.h, t)
    };
  }

  // ---------- Koordinātu pārveidojumi ----------
  // viewSrc — avota apgabals kamerā (cam-norm), viewDst — zīmējamais taisnstūris canvas (px).
  // Tas ļauj "contain" režīmā parādīt visu mērķi (ar marķieriem) bez nogriešanas.
  _normToCanvas(p) {
    const s = this.viewSrc, d = this.viewDst;
    let u = (p.x - s.x0) / (s.x1 - s.x0);
    if (this.zoom.mirror) u = 1 - u;
    const v = (p.y - s.y0) / (s.y1 - s.y0);
    return { x: d.x + u * d.w, y: d.y + v * d.h };
  }

  _canvasToNorm(cx, cy) {
    const s = this.viewSrc, d = this.viewDst;
    let u = (cx - d.x) / d.w;
    if (this.zoom.mirror) u = 1 - u;
    const v = (cy - d.y) / d.h;
    return { x: s.x0 + u * (s.x1 - s.x0), y: s.y0 + v * (s.y1 - s.y0) };
  }

  // Vai šāviens redzams loga kameras attēlā (citas kameras trāpījumi tur nav zīmējami).
  // Kurš mērķis šajā audeklā vienīgais redzams, ja logs dalīts pa mērķiem; citādi null.
  get _only() { return this._pane ? this._pane.index : this.turned || (this.split && !this.fullView && this._sameCamera.length) ? this.targetIndex : null; }

  _shownHere(shot) { return !(this._only !== null && shot.target && shot.target !== this._only + 1) && !(this.turned && shot.target && shot.target !== this.targetIndex + 1) && !this.extras.some((x) => x.camera && x.index === shot.target - 1); }

  _tracesHere(shots) { return shots.map((s) => (this._shownHere(s) ? s : { ...s, trace: [] })); }

  _unitToCanvas(u, v, shot) {
    const extra = shot?.target && this.extras.find((x) => x.index === shot.target - 1);
    const cam = applyHomography(extra?.Hinv || this.Hinv, u, v);
    return this._normToCanvas(cam);
  }

  get _aspect() { return this.settings.targetAspect || 1; }

  // Kas dzinējam jāzina par mērķi šajā kadrā.
  get _geometry() {
    const geometry = { H: this.H, Hinv: this.Hinv, aspect: this._aspect };
    if (!this.captureAround) return geometry;
    const holes = this._sameCamera.filter((x) => x.Hinv).map((x) => targetRegion({ Hinv: x.Hinv, aspect: this._aspect }, 1.12));
    return { ...geometry, margin: AROUND_MARGIN, zone: this._zone(), shape: this._shape(), holes };
  }

  // Šī dalībnieka daļa no kadra, ja tajā pašā kamerā ir vēl citi noteikti mērķi.
  _zone() {
    if (!this.Hinv) return undefined;
    const others = this._neighbourTargets().filter((s) => !this._near.get(s)?.gone);
    return zoneFor(this._targetBBox(1), others.flatMap((s) => s._boxes()));
  }

  _neighbourTargets() {
    return (this.neighbours?.() || []).filter((s) => s !== this && s.camera === this.camera && s.Hinv && s.targetIndex !== this.targetIndex);
  }

  // Vai kamera šobrīd redz kādu šīs personas mērķi (manuālā režīmā kodus nelasa).
  get _targetSeen() {
    if (this.mode !== 'auto') return true;
    const found = new Set(this.camera.markers.map((m) => m.id));
    return [this.target, ...this._sameCamera].some((x) => Object.values(x.ids).filter((id) => found.has(id)).length >= SEEN_CODES);
  }

  get releaseSet() { return { on: this.release?.on !== false, sec: this.release?.sec || RELEASE_SEC }; }

  _setRelease(change) {
    const next = { ...this.releaseSet, ...change };
    next.sec = Math.min(60, Math.max(3, Math.round(next.sec) || RELEASE_SEC));
    this.release = next;
    this._labelRelease();
    this.onWindowChoice?.('release', next);
  }

  _labelRelease() {
    const { on, sec } = this.releaseSet;
    const shown = this.captureAround && (this.neighbours?.() || []).some((s) => s !== this && s.camera === this.camera);
    this.root.querySelector('.release-box').classList.toggle('hidden', !shown);
    put(this.releaseBtn, on ? 'win.releaseOn' : 'win.releaseOff');
    this.releaseBtn.classList.toggle('on', on);
    this.releaseBtn.setAttribute('aria-pressed', String(on));
    this.root.querySelector('.release-sec-field').classList.toggle('hidden', !on);
    if (document.activeElement !== this.releaseSec && this.releaseSec.value !== String(sec)) this.releaseSec.value = String(sec);
  }

  // Ja blakus mērķi vairs neredz, pēc atskaites tā laukums pāriet šim dalībniekam; kad atkal redz, pēc atskaites atpakaļ.
  _watchNeighbours(now = performance.now()) {
    if (!this.camera.ready) return;
    const { on, sec } = this.releaseSet, active = on && this.captureAround;
    const others = this._neighbourTargets();
    for (const s of this._near.keys()) if (!others.includes(s)) this._near.delete(s);
    let changed = false, wait = null;
    for (const s of others) {
      let n = this._near.get(s);
      if (!n) this._near.set(s, n = { gone: false, since: null });
      const want = active && !s._targetSeen;
      if (want === n.gone) { n.since = null; continue; }
      n.since ??= now;
      // Izslēdzot slēdzi, sadalījums atgriežas uzreiz.
      const left = active ? sec - (now - n.since) / 1000 : 0;
      if (left <= 0) { n.gone = want; n.since = null; changed = true; }
      else if (!wait || left < wait.left) wait = { left, gone: n.gone };
    }
    this._zoneWait = wait;
    // Jaunajā laukā fons jāmācās no jauna, citādi noņemtais mērķis izskatītos pēc šāviena.
    if (changed) { this.around.reset(); this.around.resetBackground(); this._relearn(); }
  }

  get _expanded() { return [...this._near.values()].some((n) => n.gone); }

  // Šī dalībnieka laukumu pārņēmis blakus dalībnieks: šāvienu neskaita divreiz. Ja neredz nevienu mērķi,
  // visi laukumi ir pilni un neviens neskaita; kurš savu mērķi atkal redz, tas skaita pirmais.
  get _away() {
    const seen = this._targetSeen;
    return (this.neighbours?.() || []).some((s) => s !== this && s._near.get(this)?.gone && (!seen || s._targetSeen));
  }

  _targetBBox(pad = 1.0) { return targetRegion({ Hinv: this.Hinv, aspect: this._aspect }, pad); }

  // Visu šīs personas noteikto mērķu vietas kadrā.
  _boxes() { return [this._targetBBox(1), ...this._sameCamera.filter((x) => x.Hinv).map((x) => targetRegion({ Hinv: x.Hinv, aspect: this._aspect }, 1))]; }

  // Sērijas garums kopā. Ar „sērija katrā mērķī” tas ir šāvienu skaits reiz mērķu skaits.
  get shotCount() { return this._perSeries * (this.perTarget ? this.extras.length + 1 : 1); }
  set shotCount(n) { this._perSeries = n; }

  _settingsFor(type) { return laserSettings(typedSettings(this.baseSettings, type), () => this.laserOwn); }

  // Lapa, pēc kuras zonām skaita šī mērķa punktus; null — pēc gredzeniem. Vingrinājumā to nosaka vingrinājums.
  sheetFor(index = this.targetIndex) { return this.sheet || this.freeSheets.get(index) || null; }

  knowSheet(index, sheet) {
    if (sheet === undefined || (this.freeSheets.get(index) || null) === sheet) return;
    if (sheet) this.freeSheets.set(index, sheet); else this.freeSheets.delete(index);
    this.render();
  }

  forgetSheets() { if (this.freeSheets.size) { this.freeSheets.clear(); this.render(); } }

  // Lielākais punktu skaits par šiem šāvieniem un vēl `left` šāvieniem galvenajā mērķī.
  maxPoints(shots, left = 0) {
    const top = (index) => { const sheet = this.sheetFor(index); return sheet ? zoneMax(sheet) : TARGET_CONFIG.rings; };
    return shots.reduce((sum, s) => sum + top(s.target ? s.target - 1 : undefined), left * top());
  }

  holds(index) { return this.targetIndex === index || this.extras.some((x) => x.index === index); }

  // Papildu mērķi: tikai auto noteikšanā, un tikai tie, ko neviens cits nelieto.
  setExtras(list) {
    if (this.isActive) return;
    const posts = this.extras.filter((x) => x.camera);
    const want = (list || []).filter((i) => i !== this.targetIndex && i >= 0 && i < MAX_SETS && !this.targetOwner?.(i) && !posts.some((x) => x.index === i)).slice(0, PERSON_TARGETS - 1 - posts.length);
    this.extras = [...want.map((i) => this._sameCamera.find((x) => x.index === i) || new ExtraTarget(i, this.settings)), ...posts];
    if (this._sameCamera.length) this.multiShown = true;
    this._resetEngines();
    this._resetBackground();
    if (this.state !== STATE.DONE) this._renderScore();
    this._labelMulti();
    this.render();
  }

  // Mērķis ar savu kameru (camera: CameraController; null — noņemt).
  setPost(index, camera) {
    if (this.isActive) return false;
    if (camera && (index === this.targetIndex || !(index >= 0 && index < MAX_SETS) || this.extras.filter((x) => x.index !== index).length >= PERSON_TARGETS - 1 || this.targetOwner?.(index))) return false;
    this.extras = this.extras.filter((x) => x.index !== index);
    if (camera) this.extras.push(new ExtraTarget(index, this._settingsFor(() => camera.profile), camera));
    this._resetEngines();
    this._resetBackground();
    if (this.state !== STATE.DONE) this._renderScore();
    this._labelMulti();
    this.render();
    this._notify();
    return true;
  }

  get posts() { return this.extras.filter((x) => x.camera); }

  // Ķeksis „vairāki mērķi” un mērķu atlase: loga iestatījumos, individuālajā treniņā arī sānu panelī.
  addMultiBox(box) {
    box.innerHTML = `<label class="safe-check multi-check"><input type="checkbox"><span data-i18n="win.multi"></span></label>
      <div class="choices multi-targets" role="group" data-i18n-attr="aria-label:win.multiPick">${Array.from({ length: MAX_SETS }, (_, i) => `<button type="button" data-t="${i}">${i + 1}</button>`).join('')}</div>
      <button type="button" class="multi-more" aria-expanded="false"></button>
      <div class="choices multi-count" role="group" data-i18n-attr="aria-label:win.multiCount"><button type="button" data-per="0" data-i18n="win.multiShared"></button><button type="button" data-per="1" data-i18n="win.multiEach"></button></div>
      <p class="hint multi-hint" data-i18n="win.multiHint"></p>`;
    translate(box);
    box.querySelector('input').addEventListener('change', (e) => {
      this.audio.click();
      this.multiShown = e.target.checked;
      if (!e.target.checked) this._chooseExtras([]); else this._labelMulti();
    });
    box.querySelector('.multi-more').addEventListener('click', () => { this.audio.click(); this.multiMore = !this.multiMore; this._labelMulti(); });
    box.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
      this.audio.click();
      const i = Number(b.dataset.t), have = this._sameCamera.map((x) => x.index);
      this._chooseExtras(have.includes(i) ? have.filter((k) => k !== i) : [...have, i]);
    }));
    box.querySelectorAll('[data-per]').forEach((b) => b.addEventListener('click', () => {
      this.audio.click();
      this.setPerTarget(b.dataset.per === '1');
      this.onWindowChoice?.('perTarget', this.perTarget);
    }));
    this._multiBoxes = [...this._multiBoxes.filter((x) => x !== box && x.isConnected), box];
    this._labelMulti();
  }

  setPerTarget(on) {
    if (this.isActive) return;
    this.perTarget = on;
    if (this.state !== STATE.DONE) this._renderScore();
    this._labelMulti();
    this.render();
  }

  _chooseExtras(list) {
    this.setExtras(list);
    this.onWindowChoice?.('extra', this._sameCamera.map((x) => x.index));
  }

  _labelMulti() {
    const off = this.isActive || this.mode !== 'auto';
    for (const box of this._multiBoxes) {
      const check = box.querySelector('input');
      check.checked = this.multiShown;
      check.disabled = off;
      box.querySelector('.multi-targets').classList.toggle('hidden', !this.multiShown);
      box.querySelector('.multi-hint').classList.toggle('hidden', !this.multiShown);
      box.querySelector('.multi-count').classList.toggle('hidden', !this.multiShown);
      box.querySelectorAll('[data-per]').forEach((b) => {
        const on = (b.dataset.per === '1') === this.perTarget;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
        b.disabled = this.isActive;
      });
      const more = box.querySelector('.multi-more'), full = this.extras.length >= PERSON_TARGETS - 1;
      more.classList.toggle('hidden', !this.multiShown);
      more.setAttribute('aria-expanded', String(!!this.multiMore));
      put(more, this.multiMore ? 'win.multiLess' : 'win.multiMore', { a: PERSON_TARGETS + 1, b: MAX_SETS });
      box.querySelectorAll('[data-t]').forEach((b) => {
        const i = Number(b.dataset.t), on = this.holds(i);
        // Augstākos numurus rāda pēc pieprasījuma; izvēlētie redzami vienmēr.
        b.classList.toggle('hidden', i >= PERSON_TARGETS && !this.multiMore && !on);
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
        const label = `${t('target.n', { n: i + 1 })}`;
        b.setAttribute('aria-label', label);
        b.disabled = off || i === this.targetIndex || (!on && (full || !!this.targetOwner?.(i))) || this.posts.some((x) => x.index === i);
      });
    }
  }

  _onCanvasClick(e) {
    // Pieskāriena ekrānā punktu iezīmē ar vienu pieskārienu (pele to dara jau uzbraucot).
    if (this.mode === 'auto') this._onCanvasHover(e);
    if (this.mode !== 'manual' || !this.camera.ready) return;
    // Sērijas laikā un rezultātu skatā klikšķis nedrīkst nejauši dzēst kalibrāciju.
    if (this.isActive || this.state === STATE.DONE || this.state === STATE.ARMED) return;
    if (this.state !== STATE.CALIBRATING) {
      // Sākt manuālo kalibrāciju pēc pirmā klikšķa.
      this.state = STATE.CALIBRATING;
      this.calPts = [];
    }
    const rect = this.canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * this.canvas.width / rect.width;
    const cy = (e.clientY - rect.top) * this.canvas.height / rect.height;
    this.calPts.push(this._canvasToNorm(cx, cy));

    if (this.calPts.length === 4) {
      try {
        // Spoguļattēlā redzamais kreisais stūris ir lapas labais; kārtību apmaina atpakaļ.
        if (this.zoom.mirror) { const [a, b, c, e4] = this.calPts; this.calPts = [b, a, e4, c]; }
        this.H = targetHomographyFromCorners(this.calPts, this._aspect);
        this.Hinv = invert3x3(this.H);
        this.state = STATE.READY;
        // Divi logi nedrīkst skaitīt trāpījumus no viena laukuma.
        if (this.sharesArea?.()) {
          this.H = null; this.Hinv = null; this.calPts = [];
          this.state = STATE.IDLE;
          toast('toast.targetTaken', 'warn');
        }
      } catch (_) {
        this.calPts = [];
        this.state = STATE.IDLE;
      }
    }
    this.render();
  }

  // ---------- Atjaunināšana (no sesijas cikla) ----------
  update() {
    if (!this.camera.ready) return;

    // Auto kalibrācija, kamēr nešauj. Mērķi atrod pēc UNIKĀLAJIEM ArUco ID, un
    // homogrāfiju aprēķina no VISIEM 16 marķieru stūriem (mazākie kvadrāti) —
    // tas izlīdzina troksni un nelielu mērķa salocīšanos (centrs nenobīdās).
    // Matricu papildus nogludina laikā (EMA); strauja kustība tiek pieķerta uzreiz.
    if (this.mode === 'auto' && (this.state === STATE.IDLE || this.state === STATE.READY)) {
      const cal = calibrationFromMarkers(this.camera.markers, this.target.ids, TARGET_CONFIG);
      if (cal) {
        const frameId = this.camera.markersFrame;
        if (!this._smoothH) {
          this._smoothH = cal.H.slice();
          this._lastCalibFrame = frameId;
        } else if (frameId !== this._lastCalibFrame && !this._moveTo) {
          this._lastCalibFrame = frameId;
          const A = this._aspect;
          const c1 = applyHomography(invert3x3(this._smoothH), 0.5, A / 2);
          const c2 = applyHomography(cal.Hinv, 0.5, A / 2);
          const jump = Math.hypot(c1.x - c2.x, c1.y - c2.y);
          this._calibJump = Math.max(jump, this._calibJump * 0.6);
          // Lielāku nobīdi nepielīdzina pamazām: par to ziņo un pēc apstāšanās pārliek uzreiz.
          if (this._cornerShift(invert3x3(this._smoothH), cal.Hinv) <= MOVE_LIMIT) {
            const a = adaptiveHAlpha(jump);
            for (let i = 0; i < 9; i++) this._smoothH[i] += a * (cal.H[i] - this._smoothH[i]);
          }
        }
        this.H = this._smoothH.slice();
        this.Hinv = invert3x3(this.H);
        if (this.state === STATE.IDLE) this.state = STATE.READY;
      }
      // Ja mērķis pazūd, READY paliek ar pēdējo H (toleranti).
    }
    if (this.mode === 'auto' && (this.state === STATE.IDLE || this.state === STATE.READY)) this.extras.forEach((x) => { const cam = this._cameraOf(x); if (cam.ready) x.calibrate(cam.markers); });
    if (this._calibJump > 0.001) this._calibJump *= 0.9;
    this._watchTarget();
    this._watchExtras();
    this._watchNeighbours();
    this._labelRelease();

    // Lāzera detektēšana oficiālajā šaušanā vai sagatavošanās režīmā.
    // Ārpus šaušanas dzinējs tikai mācās fonu un mēra gaismu.
    const frame = this._engineFrame();
    const resting = this._restUntil > performance.now();
    if (this._restUntil && !resting) { this._restUntil = 0; this._resetBackground(); this._captureBackground(); }
    // Kamēr šablons nesakrīt ar mērķi, šāvienus neieskaita: punkti būtu nepareizi.
    const firing = this.state === STATE.LIVE || this.state === STATE.ARMED;
    if (frame && !this._moveTo && !resting && firing && !this._away) this._processLaserFrame(frame);
    else {
      this._traceAfterLast(frame);
      this.engine.observe(frame, this._geometry);
      this.extras.forEach((x) => (x.camera && firing) || x.engine.observe(x.H ? (x.camera ? this._frameOf(x.camera) : frame) : null, { H: x.H, Hinv: x.Hinv, aspect: this._aspect }));
      if (frame && this.captureAround) this.around.captureBackground(frame, this._geometry);
    }
    if (firing) this._processOtherCameras();
    this._updateLightHud();
    this._updateFpsWarning();

    this.render();
  }

  // Vai mērķis vēl ir tur, kur to zīmējam. Ja tas pakustināts, par to ziņo, šāvienus neieskaita
  // un, tiklīdz mērķis jaunajā vietā nostājies, kalibrāciju pārrēķina.
  _watchTarget(now = performance.now()) {
    let problem = '';
    let moving = false;
    if (this.mode === 'auto' && this.H) {
      const ids = this._idList();
      const seen = this.camera.markers.filter((m) => ids.includes(m.id)).length;
      if (seen < (this.isActive || this.isArmed ? SEEN_CODES : SEEN_BEFORE)) problem = 'lost';
      else if (seen === 4) {
        // Vajag visus četrus kodus: aizsegts kods (roka) kalibrāciju neizmaina.
        const cal = calibrationFromMarkers(this.camera.markers, this.target.ids, TARGET_CONFIG);
        if (cal && this._cornerShift(this.Hinv, cal.Hinv) > MOVE_LIMIT) {
          moving = true;
          problem = 'moved';
          if (!this._moveTo || this._cornerShift(this._moveTo.Hinv, cal.Hinv) > MOVE_STILL) {
            this._moveTo = { Hinv: cal.Hinv, since: now };
          } else if (now - this._moveTo.since >= MOVE_SETTLE_MS) {
            this._applyMove(cal);
            moving = false;
            problem = '';
          }
        } else if (now < this._refineUntil) this._refineMove();
      } else if (this._moveTo) { moving = true; problem = 'moved'; }
    }
    if (!moving && this._moveTo) {
      // Atgriezies vecajā vietā: kustībā iemācīto fonu aizmirst.
      this._moveTo = null;
      this._resetBackground();
    }
    // Kodu nogludināšana kustību pamana vēlāk (lēnā ierīcē pēc 0,6–0,7 s), tāpēc beigās lapas vietu izmēra no jauna.
    if (this._heldHit && (problem || now > this._heldHit.until)) this._settleHit(!!problem || this._turnShift() > MOVE_LIMIT);
    this._watchView(problem, now);
    // „Pazudis” gaida ilgāk, lai roka vai viens izlaists kadrs nemirgina.
    if (!problem) { this._problemSince = null; this.targetProblem = ''; return; }
    this._problemSince ??= now;
    if (now - this._problemSince >= (problem === 'moved' ? MOVE_WARN_MS : 1500)) this.targetProblem = problem;
  }

  // Cik tālu redzamie šī mērķa kodi šajā brīdī ir no savas vietas (kadra daļās); Infinity, ja redz mazāk par diviem.
  _turnShift(now = this.camera.markersNow()) {
    const model = markerModelCorners(TARGET_CONFIG), { ids } = this.target;
    const keys = Object.keys(ids).map((k) => [k, now.find((m) => m.id === ids[k])]).filter(([, m]) => m);
    if (keys.length < SEEN_CODES) return Infinity;
    return Math.max(...keys.flatMap(([k, m]) => m.corners.map((p, i) => { const want = applyHomography(this.Hinv, model[k][i].x, model[k][i].y); return Math.hypot(want.x - p.x, want.y - p.y); })));
  }

  // Ar mērķa maiņu sērijas laikā kameru groza tīšām, un kustības sākumā lapas mala vai kods var izskatīties pēc
  // trāpījuma. Ja lapa šāviena brīdī jau nedaudz nobīdījusies vai trāpījums ir pie lapas malas, to ieskaita (ar īsto
  // laiku) tikai pēc TURN_CHECK_MS, ja kamera pa to laiku nesāk kustēties. Pārējos ieskaita uzreiz.
  _settleHit(moved) {
    const hit = this._heldHit;
    if (!hit) return;
    this._heldHit = null;
    if (!moved && this.state === STATE.LIVE) this._registerShot(...hit.args);
  }

  // Pazudušu mērķi meklē visā attēlā, tāpēc arī rāda visu attēlu. Pietuvina atkal tad, kad redz visus četrus kodus
  // vai mērķis kādu brīdi ir mierīgs (piemēram, viens kods paliek aizsegts). Uztveršanu tas nemaina.
  _watchView(problem, now) {
    // Aizsegta, bet redzama lapa ir turpat, tāpēc skatu nemaina.
    const gone = this._idList().filter((id) => this.camera.markers.some((m) => m.id === id)).length < SEEN_CODES;
    if (this.targetProblem === 'lost' && problem && gone) { this.wide = true; this._calmSince = null; return; }
    if (!this.wide) return;
    if (problem) { this._calmSince = null; return; }
    this._calmSince ??= now;
    const ids = this._idList(), all = ids.every((id) => this.camera.markers.some((m) => m.id === id));
    if (all || !this.H || now - this._calmSince >= WIDE_CALM_MS) { this.wide = false; this._wideOwn = false; }
  }

  // Tuvinājums, ko tagad rāda: kamēr mērķis pazudis, bez paša lietotāja tuvinājuma (tas atgriežas ar mērķi).
  get _zoomNow() { return this.wide && !this._wideOwn ? { ...this.zoom, z: 1, x: 0.5, y: 0.5, fill: false } : this.zoom; }

  // Papildu mērķi: tas pats brīdinājums. Kad pakustināta lapa nostājas, tās vietu pārņem kā galvenajam mērķim.
  _watchExtras(now = performance.now()) {
    for (const x of this.extras) {
      const camera = this._cameraOf(x);
      let problem = '';
      if (this.mode === 'auto' && x.H && camera.ready) {
        const seen = Object.values(x.ids).filter((id) => camera.markers.some((m) => m.id === id)).length;
        if (seen < (this.isActive || this.isArmed ? SEEN_CODES : SEEN_BEFORE)) problem = 'lost';
        else if (seen === 4) {
          const cal = calibrationFromMarkers(camera.markers, x.ids, TARGET_CONFIG);
          if (cal && this._cornerShift(x.Hinv, cal.Hinv) > MOVE_LIMIT) {
            problem = 'moved';
            if (!x.moveTo || this._cornerShift(x.moveTo.Hinv, cal.Hinv) > MOVE_STILL) x.moveTo = { Hinv: cal.Hinv, since: now };
            else if (now - x.moveTo.since >= MOVE_SETTLE_MS) { x.calibrate(camera.markers); x.engine.resetBackground(); problem = ''; }
          }
        } else if (x.moveTo) problem = 'moved';
      }
      if (problem !== 'moved') x.moveTo = null;
      if (!problem) { x.problemSince = null; x.problem = ''; continue; }
      x.problemSince ??= now;
      if (now - x.problemSince >= (problem === 'moved' ? MOVE_WARN_MS : 1500)) x.problem = problem;
    }
  }
  // Pirmā problēma šīs kameras attēlā, arī papildu mērķiem.
  get anyProblem() { return this.targetProblem || this._sameCamera.find((x) => x.problem)?.problem || ''; }

  _refineMove() {
    const cal = calibrationFromMarkers(this.camera.markers, this.target.ids, TARGET_CONFIG);
    if (!cal) return;
    this._smoothH = cal.H.slice();
    this.H = cal.H.slice();
    this.Hinv = invert3x3(this.H);
  }

  // Lielākā mērķa stūra nobīde starp divām kalibrācijām (kamera normalizētās koordinātēs).
  _cornerShift(a, b) {
    const A = this._aspect;
    return Math.max(...[[0, 0], [1, 0], [1, A], [0, A]].map(([u, v]) => {
      const p = applyHomography(a, u, v), q = applyHomography(b, u, v);
      return Math.hypot(p.x - q.x, p.y - q.y);
    }));
  }

  // Jaunā mērķa vieta. Trāpījumi glabājas mērķa koordinātēs, tāpēc pārvietojas līdzi.
  // Fona atsauci ņem no jauna, lai pati kustība netiktu uztverta kā šāviens.
  _applyMove(cal) {
    this._placeAt(cal);
    // Ārpus sērijas paziņojums tikai aizsegtu kameras attēlu.
    if (this.state !== STATE.IDLE && this.state !== STATE.READY) toast('toast.recalibrated', 'ok', { name: this._label });
  }

  _placeAt(cal) {
    this._resetCalibSmooth();
    this._smoothH = cal.H.slice();
    this.H = cal.H.slice();
    this.Hinv = invert3x3(this.H);
    this._moveTo = null;
    this._refineUntil = performance.now() + MOVE_REFINE_MS;
    // Arī iemācīto troksni aizmirst: citādi kustība vēl dažas sekundes neļautu ieskaitīt šāvienus.
    this._resetBackground();
  }

  // ---------- Uztveršanas dzinējs (engine/README.md) ----------
  // Kadrs dzinējam; null, kamēr mērķis nav noteikts vai kamerai nav attēla.
  _engineFrame() {
    const { frameData, processCanvas } = this.camera;
    if (!this.H || !frameData) return null;
    let image = frameData;
    const masks = this._cameraMasks();
    if (masks.length) {
      const key = `${processCanvas.width}x${processCanvas.height}:${JSON.stringify(masks)}`;
      if (this._spansKey !== key) { this._spansKey = key; this._spans = maskSpans(masks, processCanvas.width, processCanvas.height); }
      image = this._masked = blank(frameData, this._spans, this._masked);
    }
    return { image, width: processCanvas.width, height: processCanvas.height, gain: this._exposureGain() };
  }

  _exposureGain() {
    return this.camera?.exposureGain || 1;
  }

  // Dzinēja pēdējā kadra diagnostika: rādītājiem, sarkanajam aplim un testiem.
  get _light() { return this.engine.light; }
  get _lastLaser() { return this.engine.lastLaser; }
  get _laserMark() {
    const a = this.engine.laserMark, b = this.captureAround ? this.around.laserMark : null;
    return b && !(a?.t >= b.t) ? b : a;
  }
  get present() { return this._presentHere || this.extras.some((x) => x.camera && x.engine.present); }
  get _presentHere() { return this.engine.present || (!!this.captureAround && this.around.present) || this._sameCamera.some((x) => x.engine.present); }

  // Abi dzinēji dzīvo vienā ritmā: mērķa zonas un tās, kas skata pārējo kadru.
  _release() { this.engine.release(); this.around.release(); this.extras.forEach((x) => x.engine.release()); }
  _resetEngines() { this.engine.reset(); this.around.reset(); this.extras.forEach((x) => x.engine.reset()); }
  _holdFrom(time) { this.engine.holdFrom(time); this.around.holdFrom(time); this.extras.forEach((x) => x.engine.holdFrom(time)); }
  _resetBackground() { this.engine.resetBackground(); this.around.resetBackground(); this.extras.forEach((x) => x.engine.resetBackground()); }

  // „Tvert ap mērķi” šim dalībniekam: paša izvēle loga iestatījumos, citādi kopējais slēdzis.
  get captureAround() { return this.aroundOwn ?? this.settings.captureAround; }

  // Izslēgtie laukumi šim dalībniekam: paša slēdzis, citādi kopējais. Pēc noklusējuma ieslēgti.
  get masksOn() { return this.masksOwn ?? this.settings.masks ?? true; }

  // Dzinēji fonu mācās no jauna: citādi tikko atklātais laukums izskatītos pēc šāviena.
  refreshMasks() {
    (this.neighbours?.() || [this]).filter((s) => s.camera === this.camera).forEach((s) => { s._resetEngines(); s._resetBackground(); s._relearn(); s.render(); });
    this._labelAround();
  }

  // Skats ir tikai tas, ko rāda: trāpījumus ārpus mērķa un izslēgtos laukumus tas nemaina.
  // Bez „Tvert ap mērķi” poga sākumā ir pelēka un paskaidro, kas tas ir; var ieslēgt vai turpināt bez.
  // Ar vairākiem mērķiem rāda visu kadru: pietuvinājums paslēptu pārējos.
  // Izņēmums: ja mērķu daļas zīmē flow/camGrid.js vai flow/windowCams.js (split), logā ir tikai tā galvenais mērķis.
  get fullView() { return this._sameCamera.length ? !(this.split && this.paneTargets.length) : this.viewOwn ?? this.captureAround; }

  // Tās pašas kameras papildu mērķi, kurus rāda pietuvinātus katru savā loga daļā: tikai bez „Tvert ap mērķi”
  // un ja lietotājs nav izvēlējies visu kameras attēlu.
  get paneTargets() { return this.captureAround || this.viewOwn || this.mode !== 'auto' ? [] : this._sameCamera.filter((x) => x.H); }
  // Loga daļas pēc kārtas: šīs kameras mērķi, tad mērķi ar savu kameru.
  get panes() { return [...this.paneTargets, ...this.posts]; }

  // Uzzīmē tās pašas kameras papildu mērķi pietuvinātu citā audeklā. Skatu uz brīdi nomaina, lai zīmē tās pašas funkcijas.
  drawPane(canvas, extra) {
    const keep = [this.canvas, this.ctx, this.viewSrc, this.viewDst, this.zoom, this._pane];
    const W = canvas.width, Hh = canvas.height, m = 0.22;
    const seen = Object.values(extra.ids).filter((id) => this.camera.markers.some((x) => x.id === id)).length;
    // Tas pats, kas galvenajam mērķim: pazudušu rāda visā attēlā.
    if (seen >= SEEN_CODES) extra.lostAt = null; else extra.lostAt ??= performance.now();
    const wide = extra.lostAt !== null && performance.now() - extra.lostAt >= 1500;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this._pane = extra;
    this.zoom = { ...NO_ZOOM, mirror: this.zoom.mirror };
    const src = wide ? { x0: 0, y0: 0, x1: 1, y1: 1 } : unitRectInCamera(extra.Hinv, -m, -m, 1 + m, this._aspect + m), old = extra.paneSrc;
    // Nelielu trīci nogludina, lielu pārvietošanos parāda uzreiz.
    const jump = old ? Math.max(...['x0', 'y0', 'x1', 'y1'].map((k) => Math.abs(old[k] - src[k]))) : 1;
    this.viewSrc = extra.paneSrc = jump > 0.1 ? src : this._smoothBox(old, src, adaptiveViewAlpha(jump));
    this.viewDst = this._containDst(this.viewSrc, this.camera.aspect, W, Hh);
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, Hh);
    this._drawCamera(ctx);
    if (this.camera.frameData) this._drawRisk(ctx, extra.engine);
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.viewDst.x, this.viewDst.y, this.viewDst.w, this.viewDst.h);
    ctx.clip();
    this._drawExtraTargets(ctx);
    this._drawControlSheets(ctx);
    this._drawMarks(ctx);
    if (this.settings.showGuides && this.camera.markers.length) this._drawMyMarkers(ctx);
    this._drawShotTraces(ctx);
    this._drawPrepShots(ctx);
    this._drawShots(ctx);
    this._drawMasks(ctx);
    ctx.restore();
    [this.canvas, this.ctx, this.viewSrc, this.viewDst, this.zoom, this._pane] = keep;
  }

  // Mainot tveršanu, skats atgriežas pie noklusējuma.
  _resetView() {
    if (this.viewOwn == null) return;
    this.viewOwn = null;
    this.onWindowChoice?.('view', null);
  }

  _labelViewToggle() {
    const full = this.fullView, off = !this.captureAround && this.viewOwn == null;
    const state = off ? 'off' : full ? 'full' : 'zoom';
    if (this._viewShown === state) return;
    this._viewShown = state;
    this.viewBtn.querySelector('use').setAttribute('href', full || off ? '#ic-aim' : '#ic-camera');
    const key = off || full ? 'win.zoomTarget' : 'win.fullView';
    put(this.viewBtn.querySelector('.cap'), off || full ? 'cap.target' : 'cap.all');
    putAttr(this.viewBtn, 'title', key);
    putAttr(this.viewBtn, 'aria-label', key);
    this.viewBtn.classList.toggle('inactive', off);
    this.viewBtn.setAttribute('aria-pressed', String(!off && !full));
  }

  async _onViewClick() {
    this.audio.click();
    if (!this.captureAround && this.viewOwn == null) {
      const answer = await confirmAction({ title: 'win.offTitle', text: 'win.offText', ok: 'win.offOk', alt: 'win.offSkip', okClass: 'go' });
      if (!answer) return;
      // Sērijas laikā uztveršanu nemaina; skatu drīkst.
      if (answer === true && this.isActive) { toast('win.locked', 'warn'); return; }
      if (answer === true) { this.aroundOwn = true; this.refreshAround(); this.onWindowChoice?.('around', true); }
      this.viewOwn = true;
    } else this.viewOwn = !this.fullView;
    this._smoothViewSrc = null; this._smoothViewDst = null;
    this.render();
    this.onWindowChoice?.('view', this.viewOwn);
  }

  // Ārējā zona fonu mācās no jauna, citādi vecs attēls izskatītos pēc šāviena.
  // Testa režīmā dzinējs fonu pats no jauna nemācās, tāpēc pēc laukuma maiņas to uzņem uzreiz.
  _relearn() {
    if (this.state === STATE.ARMED) this._captureBackground();
  }

  refreshAround() {
    this.around.reset(); this.around.resetBackground();
    this._relearn();
    this._labelAround();
    this.render();
  }

  // Sauc katrā kadrā, tāpēc DOM raksta tikai tad, kad kas tiešām mainījies.
  _labelAround() {
    this._labelLaser();
    const on = this.captureAround;
    const state = [on, this.isActive, this.masksOn, !!this.zoneLimit, this.masks?.length || 0, !this.H || !this.camera.ready || this.isActive].join();
    if (this._aroundShown === state) return;
    this._aroundShown = state;
    put(this.aroundBtn, on ? 'set.aroundOn' : 'set.aroundOff');
    this.root.querySelector('.around-off').classList.toggle('hidden', !on);
    this.aroundBtn.classList.toggle('on', on);
    this.aroundBtn.setAttribute('aria-pressed', String(on));
    this.root.querySelector('.zone-note').classList.toggle('hidden', !on);
    this.root.querySelector('.zone-reset').classList.toggle('hidden', !on || !this.zoneLimit);
    const excl = this.masksOn;
    put(this.masksBtn, excl ? 'win.maskOn' : 'win.maskOff');
    this.masksBtn.classList.toggle('on', excl);
    this.masksBtn.setAttribute('aria-pressed', String(excl));
    this.root.querySelector('.mask-add').disabled = !this.H || !this.camera.ready || this.isActive || (this.masks?.length || 0) >= MASKS_MAX;
    this.root.querySelector('.mask-clear').classList.toggle('hidden', !this.masks?.length);
  }

  _setZoneLimit(limit) {
    this.zoneLimit = limit;
    this.refreshAround();
    this.onWindowChoice?.('zone', limit);
  }

  _setMasks(masks) {
    this.masks = masks;
    this.refreshMasks();
    this.onWindowChoice?.('masks', masks);
  }

  addMask() {
    const d = this._visible(), n = this.masks?.length || 0;
    if (!this.H || !this.camera.ready || this.isActive || n >= MASKS_MAX) return;
    // Jauns laukums, ko neredz un neievēro, nevienam neder: slēdzi ieslēdz.
    if (!this.masksOn) { this.masksOwn = true; this.onWindowChoice?.('masksOn', true); }
    // Jauns laukums parādās redzamā attēla vidū, no turienes to aizvelk, kur vajag.
    const mid = this._canvasToNorm(d.x + d.w * (0.5 + 0.04 * n), d.y + d.h * (0.5 + 0.04 * n));
    const end = this._canvasToNorm(d.x + d.w * (0.7 + 0.04 * n), d.y + d.h * (0.66 + 0.04 * n));
    const w = (end.x - mid.x) / 2, h = (end.y - mid.y) / 2, clamp = (v) => Math.min(1, Math.max(0, v));
    this._setMasks([...(this.masks || []), corners({ x0: clamp(mid.x - w), y0: clamp(mid.y - h), x1: clamp(mid.x + w), y1: clamp(mid.y + h) })]);
  }

  // Izslēgtais laukums pieder kamerai un lāzera krāsai: atspīdumu nedrīkst skaitīt neviens dalībnieks, kas to lieto.
  _cameraMasks() {
    return (this.neighbours?.() || [this]).filter((s) => s.camera === this.camera && s.masksOn && seesSameLaser(s.settings.colorMode, this.settings.colorMode)).flatMap((s) => s.masks || []);
  }

  // Zonas forma: dalībnieka novilktie četri stūri viņa kadra daļā.
  _shape() {
    const zone = this._zone();
    // Paplašinātā laukā paša novilktie stūri neder; tie atgriežas kopā ar sadalījumu.
    return zone && within((!this._expanded && this.zoneLimit) || corners(zone), zone);
  }

  // Laukumus velk tikai tad, kad nešauj: sērijas laikā tie nedrīkst mainīties.
  // Arī testa režīmā: tieši tad redz, kur laukumu vajag mainīt.
  get _editable() { return !!this.H && this.camera.ready && !this.isActive && this.state !== STATE.CALIBRATING; }

  _eventPoint(e) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * this.canvas.width / rect.width, y: (e.clientY - rect.top) * this.canvas.height / rect.height, scale: this.canvas.width / rect.width };
  }

  // Punkts kadrā -> vieta uz audekla; rokturi vienmēr paliek redzamajā attēlā.
  _handle(p) {
    const d = this._visible(), q = this._normToCanvas(p);
    return { x: Math.min(d.x + d.w, Math.max(d.x, q.x)), y: Math.min(d.y + d.h, Math.max(d.y, q.y)) };
  }

  // Kas ir zem kursora: stūris, laukuma dzēšanas poga vai pats izslēgtais laukums (to var pārbīdīt).
  _grabAt(e) {
    if (!this._editable) return null;
    const p = this._eventPoint(e), reach = 24 * p.scale;
    const dist = (q) => Math.hypot(q.x - p.x, q.y - p.y);
    const found = [];
    const own = this.masksOn ? this.masks || [] : [];
    own.forEach((m, mask) => {
      found.push({ kind: 'delete', mask, d: dist(this._deleteAt(m, p.scale)) });
      m.forEach((c, i) => found.push({ kind: 'mask', mask, i, d: dist(this._handle(c)) }));
    });
    if (this.captureAround && this.fullView && !this._expanded) (this._shape() || []).forEach((c, i) => found.push({ kind: 'zone', i, d: dist(this._handle(c)) }));
    // Krustiņš ir mazs mērķis laukuma vidū, lai mazu laukumu var satvert un pārbīdīt blakus tam.
    const near = found.filter((f) => f.d <= (f.kind === 'delete' ? reach / 2 : reach)).sort((a, b) => a.d - b.d)[0];
    if (near) return near;
    const at = this._canvasToNorm(p.x, p.y);
    const mask = own.findIndex((m) => inside(m, at.x, at.y));
    return mask < 0 ? null : { kind: 'move', mask, from: at };
  }

  // Dzēšanas poga ir laukuma vidū, lai tā nesakrīt ar stūru rokturiem.
  _deleteAt(mask) {
    return this._handle({ x: mask.reduce((a, p) => a + p.x, 0) / mask.length, y: mask.reduce((a, p) => a + p.y, 0) / mask.length });
  }

  _bindZoneDrag() {
    const cv = this.canvas;
    cv.addEventListener('pointerdown', (e) => {
      this._dragged = false;
      const grab = this._grabAt(e);
      if (!grab) return;
      e.preventDefault();
      if (grab.kind === 'delete') {
        this._dragged = true; // nākamais „click” nav mērķa stūra iezīmēšana
        this._setMasks(this.masks.filter((_, k) => k !== grab.mask));
        return;
      }
      cv.setPointerCapture(e.pointerId);
      this._drag = grab;
    });
    cv.addEventListener('pointermove', (e) => {
      const drag = this._drag;
      if (!drag) {
        const g = this._grabAt(e);
        cv.style.cursor = !g ? '' : g.kind === 'delete' ? 'pointer' : g.kind === 'move' ? 'move' : 'grab';
        return;
      }
      const p = this._eventPoint(e), at = this._canvasToNorm(p.x, p.y);
      const clamp = (v) => Math.min(1, Math.max(0, v));
      const to = { x: clamp(at.x), y: clamp(at.y) };
      if (drag.kind === 'zone') this.zoneLimit = within(this._shape().map((c, i) => (i === drag.i ? to : c)), this._zone());
      else {
        const mask = this.masks[drag.mask];
        let next;
        if (drag.kind === 'mask') next = mask.map((c, i) => (i === drag.i ? to : c));
        else {
          // Pārbīde: laukuma forma nemainās, arī pie kadra malas.
          const dx = Math.min(1 - Math.max(...mask.map((c) => c.x)), Math.max(-Math.min(...mask.map((c) => c.x)), at.x - drag.from.x));
          const dy = Math.min(1 - Math.max(...mask.map((c) => c.y)), Math.max(-Math.min(...mask.map((c) => c.y)), at.y - drag.from.y));
          next = mask.map((c) => ({ x: clamp(c.x + dx), y: clamp(c.y + dy) }));
          drag.from = at;
        }
        this.masks = this.masks.map((m, k) => (k === drag.mask ? next : m));
      }
      this._dragged = true;
      this.render();
    });
    const end = () => {
      const drag = this._drag;
      this._drag = null;
      if (!drag || !this._dragged) return;
      if (drag.kind === 'zone') this._setZoneLimit(this.zoneLimit); else this._setMasks(this.masks);
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    // Skārienekrānā, velkot laukumu, lapa neritinās.
    cv.addEventListener('touchstart', (e) => { if (this._grabAt(e.touches[0])) e.preventDefault(); }, { passive: false });
  }

  _processLaserFrame(frame) {
    const now = performance.now();
    const prep = this.state === STATE.ARMED;
    const tracing = now <= this._traceWindowUntil && (
      prep ? this.prepShots.length > 0 : this.shots.length > 0
    );
    const geometry = this._geometry;
    let event = null, on = null; // on: papildu mērķis, kurā trāpīts
    if (!this.captureAround && !this._sameCamera.length) event = this.engine.process(frame, geometry, now, tracing);
    else {
      // Viens punkts, kas pāriet no viena apgabala citā (mērķis, cits mērķis, apkārtne), nav jauns šāviens.
      const before = this._presentHere;
      this.engine.present = before;
      event = this.engine.process(frame, geometry, now, tracing);
      let seen = !!this.engine.lastLaser?.detected;
      for (const x of this._sameCamera) {
        if (seen || !x.H) { x.engine.present = false; continue; }
        x.engine.present = before;
        const found = x.engine.process(frame, { H: x.H, Hinv: x.Hinv, aspect: this._aspect }, now, tracing);
        seen = !!x.engine.lastLaser?.detected;
        if (found) { event = found; on = x; }
      }
      if (this.captureAround) {
        this.around.present = before;
        if (seen) { this.around.present = false; if (event?.type === 'hit') this.around.holdFrom(now); }
        else event = this.around.process(frame, geometry, now, tracing);
      }
      if (event?.type === 'hit') {
        const source = on?.engine || (this.engine.lastLaser?.detected ? this.engine : null);
        [this.engine, ...this._sameCamera.map((x) => x.engine)].forEach((e) => { if (e !== source) e.holdFrom(now); });
      }
    }
    if (event?.type === 'hit') {
      if (this._otherLaser(frame, event, on?.Hinv || geometry.Hinv)) return;
      if (this._onControl(on?.Hinv || geometry.Hinv, event.u, event.v)) return;
      if (on ? this._falseHit(event.u, event.v, on.Hinv, on.ids) : this._falseHit(event.u, event.v)) return;
      const at = !on && geometry.zone && applyHomography(geometry.Hinv, event.u, event.v);
      const target = on ? on.index + 1 : this._ownTag;
      const args = [event.u, event.v, now, prep, !!at && nearSplit(geometry.zone, at.x, at.y), target];
      if (this.settings.turning && !prep && !on && this.isLive) {
        const shift = this._turnShift();
        if (shift > MOVE_LIMIT || this.targetProblem) return;
        this._settleHit(false);
        if (!this.isLive) return;
        const { u, v } = event, edge = u < TURN_EDGE || u > 1 - TURN_EDGE || v < TURN_EDGE || v > this._aspect - TURN_EDGE;
        if (shift > TURN_SHIFT || edge) {
          this._heldHit = { args, until: now + TURN_CHECK_MS };
          this._traceWindowUntil = 0; // līniju neturpina iepriekšējam šāvienam
          return;
        }
      }
      this._registerShot(...args);
    }
    // Kustības līniju turpina tikai tajā mērķī, kurā trāpīts.
    else if (event?.type === 'trace' && (this._traceTarget ?? null) === (on ? on.index + 1 : this._ownTag ?? null)) this._appendTrace(event.u, event.v, now);
  }

  // Mērķi ar savu kameru: katrai kamerai savs kadrs un savs „punkts vēl deg”. Šāvieni krājas tajā pašā sērijā.
  // Šāviens pa vadības lapu to darbina un dalībniekam neskaitās.
  _onControl(Hinv, u, v, camera = this.camera) {
    const at = applyHomography(Hinv, u, v);
    return this.controlAreas(camera).some((area) => inside(area, at.x, at.y));
  }

  _processOtherCameras() {
    const now = performance.now();
    const prep = this.state === STATE.ARMED;
    for (const [camera, list] of this._postsByCamera) {
      const frame = list.some((x) => x.H) ? this._frameOf(camera) : null;
      // Vienā kamerā var būt vairāki mērķi: punkts, kas pāriet no viena uz citu, nav jauns šāviens.
      const before = list.some((x) => x.engine.present);
      let seen = false, event = null, on = null;
      for (const x of list) {
        if (!frame || !x.H || seen) { x.engine.present = false; continue; }
        x.engine.present = before;
        const tracing = now <= this._traceWindowUntil && this._traceTarget === x.index + 1;
        const found = x.engine.process(frame, { H: x.H, Hinv: x.Hinv, aspect: this._aspect }, now, tracing);
        seen = !!x.engine.lastLaser?.detected;
        if (found) { event = found; on = x; }
      }
      if (event?.type === 'hit') {
        list.forEach((x) => { if (x !== on) x.engine.holdFrom(now); });
        if (!this._onControl(on.Hinv, event.u, event.v, camera) && !this._falseHit(event.u, event.v, on.Hinv, on.ids, camera) && !this._otherLaser(frame, event, on.Hinv, camera)) this._registerShot(event.u, event.v, now, prep, false, on.index + 1);
      } else if (event?.type === 'trace') this._appendTrace(event.u, event.v, now);
      // Pēdējais šāviens beidz sēriju: pārējās kameras vairs neskaita.
      if (this.state !== STATE.LIVE && this.state !== STATE.ARMED) return;
    }
  }

  get _postsByCamera() {
    const map = new Map();
    for (const x of this.extras) if (x.camera) map.set(x.camera, [...(map.get(x.camera) || []), x]);
    return map;
  }

  get _camerasReady() { return this.cameras.every((c) => c.ready); }
  _cameraOf(x) { return x.camera || this.camera; }
  get _sameCamera() { return this.extras.filter((x) => !x.camera); }
  // Visas šīs personas kameras.
  get cameras() { return [...new Set([this.camera, ...this.extras.map((x) => this._cameraOf(x))])]; }
  // Visi mērķi atrasti un visas kameras strādā.
  get targetsFound() { return !!this.H && this.cameras.every((c) => c.ready) && this.extras.every((x) => !x.camera || !!x.H) && !this.targetProblem && !this.wrongSheet; }

  _frameOf(camera) {
    const { frameData, processCanvas } = camera;
    if (!frameData || !camera.ready) return null;
    return { image: frameData, width: processCanvas.width, height: processCanvas.height, gain: camera.exposureGain || 1 };
  }

  // Kamerai kustoties, kodu malas izskatās pēc uzliesmojumiem. Tāpēc trāpījuma brīdī pārbauda,
  // vai mērķis tiešām ir tur, kur šablons, un vai gaisma nav uz paša koda.
  _falseHit(u, v, Hinv = this.Hinv, ids = this.target.ids, camera = this.camera) {
    if (this.mode !== 'auto' || !camera.markersNow) return false;
    const model = markerModelCorners(TARGET_CONFIG);
    const squares = Object.values(model);
    const inside = squares.some((q) => u >= q[0].u && u <= q[2].u && v >= q[0].v && v <= q[2].v);
    if (inside) return true;
        const seen = camera.markersNow().filter((m) => Object.values(ids).includes(m.id));
    if (seen.length < 2) return true;
    const cal = calibrationFromMarkers(seen, ids, TARGET_CONFIG);
    if (cal) return this._cornerShift(Hinv, cal.Hinv) > MOVE_LIMIT;
    // Redz tikai daļu kodu: salīdzina katra redzamā koda stūri ar tā gaidīto vietu.
    return seen.some((m) => {
      const key = Object.keys(ids).find((k) => ids[k] === m.id);
      const want = applyHomography(Hinv, model[key][0].u, model[key][0].v);
      return Math.hypot(want.x - m.corners[0].x, want.y - m.corners[0].y) > MOVE_LIMIT * 2;
    });
  }

  // Tīra fona atsauce tieši pirms šaušanas.
  _captureBackground() {
    const frame = this._engineFrame();
    if (!frame) return;
    this.engine.captureBackground(frame, this._geometry, true);
    if (this.captureAround) this.around.captureBackground(frame, this._geometry, true);
  }

  // Telefons sūta par maz kadru: īss lāzera zibsnis var neatnākt līdz datoram.
  _updateFpsWarning() {
    const id = this.camera.deviceId;
    const fps = this.camera.ready && isPhoneCamera(id) ? phoneFps(id) : null;
    const low = fps !== null && fps < FPS_LOW;
    this.fpsWarn.classList.toggle('hidden', !low);
    if (low) put(this.fpsWarn.firstElementChild, 'cam.fpsLow', { n: fps });
  }

  // Rāda mērķa zonas gaismas līmeni (pīķis/fons) un kāpēc šāviens var nereģistrēties.
  _updateLightHud() {
    const L = this._light;
    if (!L || !this.camera.ready) { this.lightHud.classList.remove('show'); return; }
    this.lightHud.classList.add('show');
    const peak = Math.round(L.peak || 0);
    const bg = Math.round(L.background != null ? L.background : (L.avg || 0));
    put(this.lhPeak, 'light.peak', { n: peak });
    put(this.lhBg, 'light.bg', { n: bg });

    const thr = this.engine.threshold(this._exposureGain());
    const contrast = L.localContrast != null ? L.localContrast : (peak - bg);
    let state = 'light.ok', cls = 'ok';
    const glareArea = this.settings.glareAreaLimit ?? 0.10;
    const glareCtr = this.settings.glareContrastMin ?? 30;
    const spotMax = this.settings.spotSizeMax ?? 0.18;
    const spotPct = Math.round((L.spotFrac || 0) * 100);
    const live = this.state === STATE.LIVE || this.state === STATE.ARMED;
    if (L.delta != null) put(this.lhPeak, 'light.peak', { n: `${peak} · Δ${Math.round(L.delta)}` });
    // IR režīmā parāda, pa kuru kanālu pašlaik detektē (auto izvēlas) — palīdz saprast fonu.
    if (this.settings.cameraProfile === 'ir' && this.camera) {
      const ch = { green: 'light.chGreen', min: 'light.chMin' }[this.camera.activeIrChannel] || 'light.chMax';
      put(this.lhBg, 'light.bgChannel', { n: bg, ch: t(ch) });
    }
    if (this._lastLaser && this._lastLaser.detected) { state = 'light.caught'; cls = 'ok'; }
    else if ((L.brightFrac || 0) > glareArea) { state = 'light.tooBright'; cls = 'bad'; }
    else if (L.oversized || ((L.spotFrac || 0) > spotMax && peak >= thr)) {
      state = 'light.tooLarge'; cls = 'warn';
    }
    else if (live && L.delta != null && L.delta < Math.max(14, Math.round(glareCtr * 0.6))) {
      state = 'light.waiting'; cls = 'muted';
    }
    else if (live && contrast < glareCtr && L.delta == null) {
      state = 'light.glare'; cls = 'warn';
    }
    put(this.lhState, state, { n: spotPct });
    this.lightHud.dataset.s = cls;
  }

  _registerShot(u, v, now = performance.now(), prep = false, unsure = false, target = undefined) {
    // Sērija katrā mērķī: pilnā mērķī vairs neskaita.
    if (!prep && target && this.perTarget && this.shots.filter((s) => s.target === target).length >= this._perSeries) return;
    // Zonu lapai punktus ņem no zonas, citādi no gredzeniem.
    const sheet = this.sheetFor(target ? target - 1 : undefined);
    const score = sheet ? zoneAt(sheet, u, v)?.score || 0 : scoreOf(u, v, this.settings);
    const shot = { u, v, score, time: 0, trace: [{ u, v, t: 0 }] };
    if (unsure) shot.unsure = true; // pie zonu robežas: varēja būt blakus šāvēja
    if (target) shot.target = target; // kurā no personas mērķiem trāpīts
    this._traceTarget = target ?? null;
    this._traceT0 = now;
    this._traceWindowUntil = now + TRACE_CAPTURE_MS;

    if (prep) {
      const elapsed = this._prepStartTime ? (now - this._prepStartTime) / 1000 : 0;
      shot.time = this._lastPrepRegisterTime
        ? (now - this._lastPrepRegisterTime) / 1000
        : elapsed;
      this._lastPrepRegisterTime = now;
      this.prepShots.push(shot);
      this.audio.shot();
      this._renderPrepScore();
      return;
    }

    const elapsed = this._liveStartTime ? (now - this._liveStartTime) / 1000 : 0;
    shot.time = this._lastShotRegisterTime
      ? (now - this._lastShotRegisterTime) / 1000
      : elapsed;
    this._lastShotRegisterTime = now;
    this.shots.push(shot);
    this.audio.shot();
    this._renderScore();
    if (this.shots.length >= this.shotCount) this._finish();
  }

  // Kļūdaini reģistrēts šāviens: vadītājs to neieskaita. Kamēr sērija notiek, tā vietā var šaut vēlreiz.
  // Noņemtā šāviena laiks pāriet uz nākamo, lai sērijas kopējais laiks nemainās.
  excludeShot(i) {
    if (!(this.isLive || this.isPaused || this.state === STATE.DONE) || !this.shots[i]) return;
    const before = this.shots.slice();
    const [shot] = this.shots.splice(i, 1);
    const next = this.shots[i];
    if (next) this.shots[i] = { ...next, time: next.time + shot.time };
    else if (this.state !== STATE.DONE) {
      if (this._lastShotRegisterTime != null) this._lastShotRegisterTime -= shot.time * 1000;
      this._traceWindowUntil = 0;
    }
    this.removed.push({ shot, at: i });
    this._corrected(before);
  }

  // Atjauno noņemtu šāvienu (pēc noklusējuma pēdējo), ja sērijā tam vēl ir vieta.
  restoreShot(k = this.removed.length - 1) {
    if (!(this.isLive || this.isPaused || this.state === STATE.DONE) || !this.removed[k] || this.shots.length >= this.shotCount) return;
    const before = this.shots.slice();
    const [{ shot, at }] = this.removed.splice(k, 1);
    const i = Math.min(at, this.shots.length);
    const next = this.shots[i];
    if (next) this.shots[i] = { ...next, time: Math.max(0, next.time - shot.time) };
    else if (this.state !== STATE.DONE && this._lastShotRegisterTime != null) this._lastShotRegisterTime += shot.time * 1000;
    this.shots.splice(i, 0, shot);
    this._corrected(before);
    if (this.state !== STATE.DONE && this.shots.length >= this.shotCount) this._finish();
  }

  _corrected(before) {
    this._highlightShot = -1;
    this._resultKey = '';
    this._renderScore();
    this.render();
    if (this.state === STATE.DONE) this.onCorrect?.(this, before);
    this._notify();
  }

  _renderFix() {
    const open = this.isLive || this.isPaused || this.state === STATE.DONE;
    this.editBtn.classList.toggle('hidden', !open || !(this.shots.length || this.removed.length));
    this._drawShotEditor?.();
  }

  // Šāvienu logs: tabulā vietu neaizņem un katra darbība ir pilna izmēra poga.
  openShotEditor() {
    if (this._drawShotEditor) return;
    const list = document.createElement('ul');
    const title = document.createElement('h2');
    put(title, 'win.fix');
    const close = document.createElement('button');
    close.type = 'button';
    put(close, 'common.close');
    const actions = document.createElement('div');
    actions.className = 'dialog-actions';
    actions.append(close);
    const dlg = document.createElement('dialog');
    dlg.className = 'dialog shot-dlg';
    dlg.append(title, list, actions);
    let shown = '';
    const row = (label, shot, key, act, off) => {
      const li = document.createElement('li');
      const info = document.createElement('span');
      put(info, label.key, { n: label.n, score: shot.score, s: num(shot.time || 0, 2) });
      const b = document.createElement('button');
      b.type = 'button';
      b.className = key === 'win.fixDrop' ? 'shot-drop' : 'shot-back';
      put(b, key);
      b.disabled = !!off;
      b.addEventListener('click', () => { this.audio.click(); act(); });
      li.append(info, b);
      return li;
    };
    this._drawShotEditor = () => {
      // Pārzīmē tikai pēc izmaiņām, lai poga nepazūd zem pirksta.
      const key = JSON.stringify([this.state, this.shots.map((x) => [x.score, x.time]), this.removed.map((r) => [r.shot.score, r.at])]);
      if (key === shown) return;
      shown = key;
      const open = this.isLive || this.isPaused || this.state === STATE.DONE;
      list.replaceChildren(
        ...this.shots.map((shot, i) => row({ key: 'win.fixShot', n: i + 1 }, shot, 'win.fixDrop', () => this.excludeShot(i), !open)),
        ...this.removed.map((r, k) => row({ key: 'win.fixRemoved', n: r.at + 1 }, r.shot, 'win.fixBack', () => this.restoreShot(k), !open || this.shots.length >= this.shotCount)));
    };
    const done = () => { this._drawShotEditor = null; dlg.remove(); };
    close.addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', done);
    this._drawShotEditor();
    (document.fullscreenElement || document.body).append(dlg);
    dlg.showModal();
  }

  // Pēc sērijas pēdējā šāviena kustību tikai nolasa (dzinēja changeAt neko nemaina un šāvienus neskaita),
  // lai atskaņošanā arī pēdējam šāvienam ir ceļš pēc trāpījuma.
  _traceAfterLast(frame, now = performance.now()) {
    if (this.state !== STATE.DONE || !frame || !this._stillEngine || now > this._traceWindowUntil || this._away) return;
    if ((this._traceTarget ?? null) !== (this._ownTag ?? null)) return;
    const spot = this._stillEngine.changeAt(frame, this._geometry);
    if (!spot?.cells || spot.cells > TRACE_MAX_CELLS) return;
    const at = analyzeSpotAt(frame.image, frame.width, frame.height, spot.px, spot.py, 'any');
    const p = toTarget(this._geometry, at.x, at.y);
    if (p) this._appendTrace(p.x, p.y, now);
  }

  get tracingLast() { return this.state === STATE.DONE && performance.now() <= this._traceWindowUntil; }

  _appendTrace(u, v, now = performance.now()) {
    const list = this.state === STATE.ARMED ? this.prepShots : this.shots;
    if (![STATE.LIVE, STATE.ARMED, STATE.DONE].includes(this.state) || !list.length) return;
    const shot = list[list.length - 1];
    if (!shot.trace) shot.trace = [{ u: shot.u, v: shot.v, t: 0 }];
    const last = shot.trace[shot.trace.length - 1];
    if (Math.hypot(u - last.u, v - last.v) < TRACE_MIN_DIST) return;
    if (shot.trace.length >= TRACE_MAX_POINTS) return;
    shot.trace.push({ u, v, t: (now - (this._traceT0 || now)) / 1000 });
  }

  // ---------- Stāvokļi ----------
  _onStartClick() {
    this.audio.click();
    if (this.lead?.running) { this.lead.stop(); return; }
    if (this.state === STATE.LIVE || this.state === STATE.COUNTDOWN) {
      this.stopEarly();
      this.onCommand?.('stop');
    } else {
      this.startSolo();
    }
  }

  _updateStartBtn() {
    // lead: nodarbības uzdevums (plan/run.js) nosaka, ko loga poga sāk, un vai tagad drīkst.
    const active = (this.isActive && !this.halted) || !!this.lead?.running;
    const lead = active || this.halted ? null : this.lead?.button();
    this._renderFix();
    put(this.startBtn, active ? 'win.stop' : lead?.key || 'win.start', lead?.params);
    this.startBtn.classList.toggle('go', !active);
    this.startBtn.classList.toggle('danger', active);
    this.startBtn.disabled = !active && !this.halted && (!!this.blockedBy() || (lead ? !!lead.off || (!lead.next && !!this.wrongSheet) : !!this.wrongSheet));
    this.finishBtn.classList.toggle('hidden', !this.halted);
    // Sērijas laikā testa vietā ir pauze; mērķi un noteikšanu tad mainīt nevar.
    const pausable = (this.isLive || this.isPaused) && !this.lead?.running;
    this.pauseBtn.classList.toggle('hidden', !pausable);
    this.armBtn.classList.toggle('hidden', pausable);
    this.armBtn.disabled = this.state !== STATE.READY && this.state !== STATE.ARMED;
    put(this.pauseBtn, this.isPaused ? 'one.resume' : 'one.pause');
    this.targetSelect.disabled = active;
    if (this.cameraSelect) this.cameraSelect.disabled = active;
    this.modeBtn.disabled = active;
    this.aroundBtn.disabled = active;
    this.masksBtn.disabled = active;
    const multi = [active, this.isActive, this.mode, this.targetIndex, this.multiShown, this.perTarget, this.extras.map((x) => x.index), Array.from({ length: MAX_SETS }, (_, i) => !!this.targetOwner?.(i))].join();
    if (this._multiState !== multi) { this._multiState = multi; this._labelMulti(); this.viewBtn.classList.toggle('hidden', !!this._sameCamera.length); }
    this._labelViewToggle();
    this._labelAround();
    this.root.querySelector('.locked-note').classList.toggle('hidden', !active);
    this.root.dataset.state = this.camera.error ? 'error' : this.state;
    this.camRetryBtn.classList.toggle('hidden', !this.camera.error);
    // Atvienotam telefonam poga atver jauno savienošanas QR.
    put(this.camRetryBtn, isPhoneCamera(this.camera.requestedDeviceId) ? 'conn.restore' : 'cam.retry');
    this.camRetryBtn.disabled = !!this.camera.retrying;
    this.root.querySelector('.cam-loading').classList.toggle('hidden', this.camera.ready || (!!this.camera.error && !this.camera.retrying));
    const adjusting = this.camera.ready && (this.autoCalibrating || !!this._moveTo || performance.now() < (this._refineUntil || 0));
    this.root.querySelector('.adjusting').classList.toggle('hidden', !adjusting);
  }

  // ---------- Pauze ----------
  // Pauzes laikā trāpījumus neskaita un pulkstenis stāv.
  pause() {
    if (this.state !== STATE.LIVE) return;
    this._settleHit(false);
    if (this.state !== STATE.LIVE) return;
    this.state = STATE.PAUSED;
    this._pausedAt = performance.now();
    this.countLabel = null;
    this._resetEngines();
    this._traceWindowUntil = 0;
    this.render();
    this._notify();
  }

  resume() {
    if (this.state !== STATE.PAUSED) return;
    if (this.blockedBy()) { toast('toast.blocked', 'warn', { name: this._label }); return; }
    if (!this._camerasReady) { toast('toast.cameraFirst', 'warn', { name: this._label }); return; }
    const now = performance.now();
    const gap = now - (this._pausedAt || now);
    if (this._liveStartTime != null) this._liveStartTime += gap;
    if (this._lastShotRegisterTime != null) this._lastShotRegisterTime += gap;
    this._pausedAt = null;
    this._holdFrom(now);
    this._captureBackground();
    this.halted = false;
    this.state = STATE.LIVE;
    this.render();
    this._notify();
  }

  // Sēriju aptur, bet nepabeidz: „Turpināt” šauj tālāk, „Pabeigt” saglabā rezultātu.
  halt() {
    if (this.state === STATE.LIVE) this.pause();
    if (this.state !== STATE.PAUSED) return;
    this.halted = true;
    this.render();
    this._notify();
  }

  finishHalted() {
    if (!this.halted) return;
    this._finish();
  }

  // Kamera pazuda: sēriju aptur pauzē, lai rezultāti nepazūd; atskaiti atceļ.
  onCameraChange() {
    if (this.cameras.some((c) => c.error)) {
      if (this.state === STATE.LIVE) this.pause();
      else if (this.state === STATE.COUNTDOWN) this.stopEarly();
      else if (this.state === STATE.ARMED) this._toggleArm();
    }
    this._updateSub();
    this.render();
  }

  dispose() {
    zoomBoxFor(this.root)?.close(true);
    navigator.mediaDevices?.removeEventListener?.('devicechange', this._onDevices);
    this._countdownGen += 1;
    this.state = STATE.IDLE;
    this._offLang();
  }

  _updateTraceBtn() {
    this.traceBtn.setAttribute('aria-pressed', String(this.showTraces));
    put(this.traceBtn, this.showTraces ? 'win.on' : 'win.off');
  }

  _toggleTraces() {
    this.audio.click();
    this.showTraces = !this.showTraces;
    this._updateTraceBtn();
    this.render();
  }

  _updateArmBtn() {
    const armed = this.state === STATE.ARMED;
    this.armBtn.classList.toggle('on', armed);
    this.armBtn.setAttribute('aria-pressed', String(armed));
    put(this.armBtn, armed ? 'win.testOff' : 'win.test');
  }

  _toggleArm() {
    this.audio.click();
    if (!this.H) { toast('toast.notCalibrated', 'warn', { name: this._label }); return; }
    if (this.isActive || this.state === STATE.DONE) return;
    if (this.state !== STATE.ARMED && !this._camerasReady) return;

    if (this.state === STATE.ARMED) {
      this.state = STATE.READY;
      this._release();
      this._renderScore();
    } else if (this.state === STATE.READY) {
      this.state = STATE.ARMED;
      this._resetEngines();
      this._captureBackground();
      this._holdFrom(-1e9);
      this._prepStartTime = performance.now();
      this._lastPrepRegisterTime = null;
      this._renderPrepScore();
    }
    this._updateArmBtn();
    this.render();
    this._notify();
  }

  _clearPrepShots() {
    this.prepShots = [];
    this._prepStartTime = null;
    this._lastPrepRegisterTime = null;
    this._traceWindowUntil = 0;
    this._traceT0 = null;
  }

  _renderPrepScore() {
    const n = this.prepShots.length;
    put(this.elShots, 'score.testShots', { n });
    this._renderTotals(this.prepShots);
    this._renderStrip(this.prepShots, n);
  }

  _refreshScore() {
    if (this.state === STATE.ARMED) this._renderPrepScore(); else this._renderScore();
    if (this.state === STATE.DONE) this._renderCatalog();
  }

  _renderTotals(shots) {
    const sum = seriesSummary(shots);
    const n = shots.length;
    this.elTotal.textContent = sum.total;
    // Punkti kontekstā: „12 / 50”, tāpat kā dalībniekam un vēsturē.
    const of = Math.max(Number.isFinite(this.shotCount) ? this.shotCount : 0, n);
    if (of) this.elTotal.dataset.max = ` / ${this.maxPoints(shots, of - n)}`; else delete this.elTotal.dataset.max;
    this.elLast.textContent = n ? shots[n - 1].score : '—';
    this.elBest.textContent = n ? sum.best : '—';
    this.elAvg.textContent = n ? num(sum.average, 1) : '—';
  }

  // Katram sērijas šāvienam sava vieta, lai uzreiz redz, cik vēl atlicis.
  _renderStrip(shots, slots) {
    const size = Number.isFinite(slots) ? Math.max(slots, shots.length) : shots.length; // brīvajā treniņā skaita nav
    this.stripEl.replaceChildren(...Array.from({ length: size }, (_, i) => {
      const chip = document.createElement('span');
      const shot = shots[i];
      chip.className = 'chip' + (shot ? (shot.score ? '' : ' miss') : ' empty') + (i === shots.length - 1 ? ' last' : '');
      if (shot) { chip.textContent = shot.score; putAttr(chip, 'title', 'score.chip', { n: i + 1, p: shot.score }); }
      return chip;
    }));
    const last = this.stripEl.children[shots.length - 1];
    if (last) this.stripEl.scrollLeft = last.offsetLeft - this.stripEl.clientWidth / 2;
  }

  stopEarly() {
    if (this.state === STATE.COUNTDOWN) {
      this._countdownGen += 1;
      this.countLabel = null;
      this.state = STATE.READY;
      this.render();
      this._notify();
      return;
    }
    if (this.halted) this.finishHalted();
    else if (this.isLive || this.isPaused) this.halt();
  }

  startSolo() {
    if (this.lead) {
      // Apturēto sēriju vispirms pabeidz; uz nākamo vingrinājumu ved „Tālāk”.
      if (this.halted) { this.finishHalted(); return; }
      if (!this.isActive && this.lead.start()) return;
    }
    if (!this._camerasReady) { toast('toast.cameraFirst', 'warn', { name: this._label }); return; }
    if (!this.H) { toast('toast.notCalibrated', 'warn', { name: this._label }); return; }
    // Pēc „Pārtraukt” „Sākt” saglabā apturēto sēriju un sāk jaunu.
    if (this.halted) this.finishHalted();
    if (this.isActive) return;
    if (this.blockedBy()) { toast('toast.blocked', 'warn', { name: this._label }); return; }
    if (this.wrongSheet) { toast(sheetNeed(this.wrongSheet), 'warn'); return; }
    if (this.state === STATE.DONE) {
      this._resetSession();
      this.render();
    }
    if (this.state === STATE.ARMED) {
      this._clearPrepShots();
      this.state = STATE.READY;
      this._updateArmBtn();
      this._renderScore();
    }
    if (this.state !== STATE.READY) return;
    this._beginSoloCountdown();
  }

  _beginSoloCountdown() {
    if (!this.H || this.state !== STATE.READY) return;
    this._clearPrepShots();
    this.shots = [];
    this._renderScore();
    this.state = STATE.COUNTDOWN;
    this._notify();
    const gen = ++this._countdownGen;
    this.audio.countdown(this.settings.countdownFrom, {
      isCancelled: () => gen !== this._countdownGen,
      onTick: (n) => {
        if (gen !== this._countdownGen) return;
        this.countLabel = String(n);
        this.render();
      },
      onFire: () => {
        if (gen !== this._countdownGen) return;
        this.goLive();
      }
    });
  }

  // Sagatavošana kopējai (sinhronai) atskaitei — sesija vada audio.
  armForGroupCountdown() {
    if (this.halted) this.finishHalted();
    if (this.lead && !this.lead.canArm) return false;
    if (!this._camerasReady || this.blockedBy() || this.wrongSheet) return false;
    if (this.state === STATE.DONE) this._resetSession();
    this._clearPrepShots(); // arī pēc „Beigt testu”: testa atzīmes sērijā neiet līdzi
    if (this.state === STATE.ARMED) {
      this.state = STATE.READY;
      this._updateArmBtn();
    }
    if (!this.H || this.state !== STATE.READY) return false;
    this.shots = [];
    this._renderScore();
    this.state = STATE.COUNTDOWN;
    return true;
  }

  showCountdown(n) {
    if (this.state !== STATE.COUNTDOWN) return;
    this.countLabel = n;
    this.render();
  }

  goLive() {
    if (this.state !== STATE.COUNTDOWN) return;
    this.countLabel = FIRE;
    this.state = STATE.LIVE;
    this._release();
    this._captureBackground();
    this._holdFrom(performance.now());
    this._liveStartTime = performance.now();
    this._lastShotRegisterTime = null;
    this._traceT0 = null;
    this._traceWindowUntil = 0;
    this.render();
    this._notify();
    setTimeout(() => { if (this.countLabel === FIRE) { this.countLabel = null; this.render(); } }, 900);
  }

  _finish() {
    this.halted = false;
    this.state = STATE.DONE;
    this._stillEngine = this.engine.still();
    this.countLabel = null;
    this._pausedAt = null;
    this._resultKey = '';
    this.audio.shooterFinished();
    this.render();
    if (this.onFinish) this.onFinish(this);
    this._notify();
  }

  _resetSession() {
    this.halted = false;
    this.turned = false;
    this._heldHit = null;
    this._restUntil = 0;
    this._countdownGen += 1;
    this.replaying = false;
    this.shots = [];
    this.removed = [];
    this._resetEngines();
    this.countLabel = null;
    this._liveStartTime = null;
    this._lastShotRegisterTime = null;
    this._traceT0 = null;
    this._traceWindowUntil = 0;
    this._highlightShot = -1;
    this._shotHitAreas = [];
    this._pausedAt = null;
    this._resultKey = '';
    this.shotCount = this.lead?.shots ?? this.settings.shotCount;
    this.catalogEl.classList.add('hidden');
    this.stripEl.classList.remove('hidden');
    this.catalogBody.innerHTML = '';
    this._renderScore();
    this.state = this.H ? STATE.READY : STATE.IDLE;
  }

  async _requestRestart() {
    if (this.isActive && !(await confirmAction({ title: 'dlg.restartTitle', text: 'dlg.restartText', ok: 'dlg.restartOk' }))) return;
    this.restart();
  }

  restart() {
    this.lead?.onRestart();
    this._clearPrepShots();
    if (this.state === STATE.ARMED) {
      this.state = this.H ? STATE.READY : STATE.IDLE;
      this._release();
      this._updateArmBtn();
      this._renderScore();
      this.render();
      this._notify();
      return;
    }
    this._resetSession();
    this._updateArmBtn();
    this.render();
    this._notify();
  }

  // ---------- Renderēšana ----------
  _syncCanvasSize() {
    const w = this.canvas.clientWidth || 320;
    const h = this.canvas.clientHeight || 240;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(w * dpr), Hh = Math.round(h * dpr);
    if (this.canvas.width !== W || this.canvas.height !== Hh) {
      this.canvas.width = W;
      this.canvas.height = Hh;
    }
  }

  // Nosaka, kuru kameras apgabalu (viewSrc) un kurā canvas taisnstūrī (viewDst) zīmēt.
  _computeView(W, Hh) {
    const frameAspect = this.camera.aspect;
    let src, dst;
    // Ar „tvert ap mērķi” rāda visu, ko kamera redz.
    if (this.H && !this.fullView && !this.wide) {
      const A = this._aspect;
      const m = 0.22;
      src = unitRectInCamera(this.Hinv, -m, -m, 1 + m, A + m);
      dst = this._containDst(src, frameAspect, W, Hh);
      const viewA = adaptiveViewAlpha(this._calibJump || 0);
      src = this._smoothBox(this._smoothViewSrc, src, viewA);
      dst = this._smoothDst(this._smoothViewDst, dst, viewA);
      this._smoothViewSrc = src;
      this._smoothViewDst = dst;
    } else {
      src = { x0: 0, y0: 0, x1: 1, y1: 1 };
      dst = this._containDst(src, frameAspect, W, Hh);
      this._smoothViewSrc = null;
      this._smoothViewDst = null;
    }
    this.viewSrc = src;
    this.viewDst = zoomedDst(dst, this._zoomNow, W, Hh);
  }

  setLaser(kind) {
    this.laserOwn = LASER_KINDS.includes(kind) ? kind : null;
    this._labelLaser();
    // Izslēgtie laukumi, kas attiecas uz kuru dalībnieku, atkarīgi no krāsām.
    (this.neighbours?.() || [this]).forEach((s) => s.refreshMasks());
  }

  // Saraksts ar „Kā iestatījumos (Sarkans)” un savām krāsām.
  _labelLaser() {
    const field = this.root.querySelector('.laser-field');
    const names = { any: 'set.any', red: 'set.red', green: 'set.green' };
    const base = Object.getPrototypeOf(this.settings).colorMode;
    const key = [base, this.laserOwn, this.isActive, t(names[base] || 'set.any')].join();
    field.classList.toggle('hidden', this.settings.cameraProfile === 'ir');
    if (key === this._laserKey) return;
    this._laserKey = key;
    this.laserSelect.replaceChildren(new Option(t('win.laserDefault', { name: t(names[base] || 'set.any') }), ''), ...LASER_KINDS.map((k) => new Option(t(names[k]), k)));
    this.laserSelect.value = this.laserOwn || '';
    this.laserSelect.disabled = this.isActive;
  }

  // Krāsu šķiro tikai tad, ja kāds šajā kamerā ir izvēlējies savu lāzeru; citādi viss kā līdz šim.
  _otherLaser(frame, event, Hinv, camera = this.camera) {
    if (!(this.neighbours?.() || [this]).some((s) => s.cameras.includes(camera) && s.laserOwn && s.laserOwn !== 'any')) return false;
    const at = applyHomography(Hinv, event.u, event.v);
    return isOtherColour(frame.image, frame.width, frame.height, at.x, at.y, this.settings.colorMode);
  }

  setZoom(zoom) {
    this.zoom = cleanZoom(zoom) || { ...NO_ZOOM };
    this.zoomBtn.classList.toggle('on', this.zoom.z > 1 || this.zoom.fill || this.zoom.mirror || this.zoom.size > 1);
    this.render();
    this.onZoom?.(this);
  }

  // Lietotāja maiņa: parāda un saglabā.
  _changeZoom(zoom) {
    this._wideOwn = this.wide;
    this.setZoom(zoom);
    this.onWindowChoice?.('zoom', this.zoom);
    zoomBoxFor(this.root)?.sync();
  }

  _bindZoom() {
    this.zoomBtn = this.root.querySelector('.zoom-toggle');
    this.zoomBtn.addEventListener('click', () => {
      this.audio.click();
      this._toggleDetails(false);
      openZoomBox({ near: this.root, name: this._label, sizable: !!this.neighbours && this.neighbours().length > 1, get: () => this.zoom, set: (v) => this._changeZoom(v), onClose: () => this.zoomBtn.focus() });
    });
    const cv = this.canvas;
    cv.addEventListener('wheel', (e) => {
      if (!this.camera.ready) return;
      e.preventDefault();
      const p = this._eventPoint(e);
      this._changeZoom(zoomAt(this._zoomNow, this.viewDst, this._zoomNow.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), p.x, p.y, cv.width, cv.height));
    }, { passive: false });
    // Pārbīde ar peli vai pirkstu, ja nekas cits netiek vilkts.
    const movable = () => this.viewDst.w > cv.width + 1 || this.viewDst.h > cv.height + 1;
    let from = null;
    cv.addEventListener('pointerdown', (e) => {
      if (e.button || this._grabAt(e) || !movable()) return;
      from = { ...this._eventPoint(e), moved: false };
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!from) return;
      const p = this._eventPoint(e);
      // Neliela roka trīce ir klikšķis (mērķa stūra iezīmēšana), nevis pārbīde.
      if (!from.moved && Math.hypot(p.x - from.x, p.y - from.y) < 5 * p.scale) return;
      this._dragged = true;
      const zoom = this._zoomNow;
      this._wideOwn = this.wide;
      this.setZoom(panBy(zoom, this.viewDst, p.x - from.x, p.y - from.y, cv.width, cv.height));
      from = { ...p, moved: true };
    });
    const end = () => {
      if (from?.moved) this.onWindowChoice?.('zoom', this.zoom);
      from = null;
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('touchstart', (e) => { if (movable()) e.preventDefault(); }, { passive: false });
  }

  // Attēla daļa, kas redzama uz audekla.
  _visible() {
    const d = this.viewDst, x = Math.max(0, d.x), y = Math.max(0, d.y);
    // Apakšā ir gaismas josla; rokturiem jāpaliek virs tās.
    const bar = this.root.querySelector('.light-hud.show')?.offsetHeight || 0;
    const bottom = this.canvas.height - bar * (this.canvas.width / (this.canvas.clientWidth || this.canvas.width));
    return { x, y, w: Math.min(this.canvas.width, d.x + d.w) - x, h: Math.min(bottom, d.y + d.h) - y };
  }

  _containDst(src, frameAspect, W, Hh) {
    const sw = src.x1 - src.x0, sh = src.y1 - src.y0;
    const pixAspect = (sw / Math.max(1e-6, sh)) * frameAspect;
    const canvasAspect = W / Hh;
    let w, h;
    if (pixAspect > canvasAspect) { w = W; h = W / pixAspect; }
    else { h = Hh; w = Hh * pixAspect; }
    return { x: (W - w) / 2, y: (Hh - h) / 2, w, h };
  }

  // Sarkanā maska: kur lāzeru tagad varētu neuztvert.
  _drawRisk(ctx, engine) {
    const d = this.viewDst;
    ctx.save();
    ctx.beginPath();
    ctx.rect(d.x, d.y, d.w, d.h);
    ctx.clip();
    drawDetectionMask({
      imageData: this.camera.frameData,
      width: this.camera.processCanvas.width,
      height: this.camera.processCanvas.height,
      overlayCtx: ctx,
      deltaMin: engine.deltaMin(),
      stride: 4,
      region: this.viewSrc,
      mapFn: (p) => this._normToCanvas(p),
      cache: (engine.maskCache ||= {})
    });
    ctx.restore();
  }

  // Kameras kadra daļa viewSrc taisnstūrī viewDst.
  _drawCamera(ctx) {
    const vw = this.camera.video.videoWidth;
    const vh = this.camera.video.videoHeight;
    const s = this.viewSrc, d = this.viewDst;
    const g = this._exposureGain();
    ctx.filter = Math.abs(g - 1) > 0.02 ? `brightness(${g})` : 'none';
    // Spoguļattēlā apgriež tikai kameras kadru; uzraksti un atzīmes paliek lasāmas.
    ctx.save();
    if (this.zoom.mirror) { ctx.translate(2 * d.x + d.w, 0); ctx.scale(-1, 1); }
    ctx.drawImage(
      this.camera.video,
      s.x0 * vw, s.y0 * vh, (s.x1 - s.x0) * vw, (s.y1 - s.y0) * vh,
      d.x, d.y, d.w, d.h
    );
    ctx.restore();
    ctx.filter = 'none';
  }

  render() {
    this._updateStartBtn();
    this._updateArmBtn();
    this._syncCanvasSize();
    this._drawControlInset();
    this._showAlert(alertOf(this));
    const ctx = this.ctx;
    const W = this.canvas.width, Hh = this.canvas.height;

    if (this.state === STATE.DONE) {
      this._renderResults();
      this._updatePhaseText();
      return;
    }

    ctx.clearRect(0, 0, W, Hh);

    if (this.camera.ready) {
      this._computeView(W, Hh);
      this._drawCamera(ctx);
    } else {
      ctx.fillStyle = '#0c1011';
      ctx.fillRect(0, 0, W, Hh);
    }

    // Detektēšanas risks maska — vienmēr, kur mērķis kalibrēts (tie paši sliekšņi kā šāvienam).
    if (this.H && this.camera.frameData && this.camera.ready) this._drawRisk(ctx, this.engine);

    if (this.H && this.captureAround) { this._drawZone(ctx); this._drawControlCut(ctx); this._drawZoneWait(ctx); }
    // Nepareizai lapai mērķi un figūras nezīmē, lai tā neizskatās pieņemta.
    const wrong = this.isWrongTarget(this.targetIndex);
    if (this.H && !this.targetProblem && !wrong) this._drawTargetOverlay(ctx);
    if (this.H && (this.targetProblem || wrong)) this._drawStaleTarget(ctx, this.Hinv, wrong || this.targetProblem === 'lost');
    this._drawExtraTargets(ctx);
    this._drawControlSheets(ctx);
    if (this.H && !this.targetProblem && !wrong) this._drawMarks(ctx);
    if (this.mode === 'auto' && this.settings.showGuides && this.camera.markers.length) this._drawMyMarkers(ctx);
    if (this.mode === 'manual') this._drawCalPoints(ctx);
    this._drawLaser(ctx); // sarkanais aplis pēdējā detektētā šāviena vietā (paliek ~0.9 s)
    if (this.H) {
      this._drawShotTraces(ctx);
      this._drawPrepShots(ctx);
      this._drawShots(ctx);
    }
    if (this.H) this._drawMasks(ctx);
    this._drawHandles(ctx);
    if (this.countLabel != null) this._drawCountdown(ctx);

    this._updatePhaseText();
  }

  // Šāvēja krāsa rgba formā (mērķa robežai/gredzeniem — katram mērķim sava krāsa).
  _accentRGBA(a) {
    const h = (this.color || '#36d399').replace('#', '');
    const r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return `rgba(${r},${g},${b},${a})`;
  }

  // Vairāki mērķi vienā kamerā: pārējo šāvēju daļa ir aptumšota.
  _drawZone(ctx) {
    const zone = this._zone();
    if (!zone) return;
    if (!this.zoneLimit && zone.x0 <= 0 && zone.y0 <= 0 && zone.x1 >= 1 && zone.y1 >= 1) {
      // Viss kadrs: rāmis parāda, ka tver ap mērķi. Šaušanas laikā kadru tas netērē.
      if (!this._editable || !this.fullView) return;
      const v = this._visible(), k = 3 * (this.canvas.width / (this.canvas.clientWidth || this.canvas.width));
      ctx.save();
      ctx.strokeStyle = this._accentRGBA(0.9);
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(v.x + k, v.y + k, v.w - 2 * k, v.h - 2 * k);
      ctx.restore();
      return;
    }
    const shape = this._shape();
    const d = this.viewDst;
    ctx.save();
    ctx.beginPath();
    ctx.rect(d.x, d.y, d.w, d.h);
    ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.beginPath();
    ctx.rect(d.x, d.y, d.w, d.h);
    this._path(ctx, shape);
    ctx.fill('evenodd');
    ctx.strokeStyle = this._accentRGBA(0.9);
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    this._path(ctx, shape);
    ctx.stroke();
    ctx.restore();
  }

  // Vadības lapa savā lodziņā: redzama arī tad, ja logā pietuvināts mērķis.
  _drawControlInset() {
    let camera = null, sheet = null;
    if (this.camera.ready) for (const c of this.cameras) { [sheet] = this.controlSheets(c); if (sheet) { camera = c; break; } }
    const hidden = !sheet || !camera.video?.videoWidth;
    if (this.inset && this.inset.classList.contains('hidden') !== hidden) this.inset.classList.toggle('hidden', hidden);
    if (hidden) return;
    // Lodziņu izveido tikai tad, kad vadības lapa kadrā tiešām ir.
    const box = this.inset ||= this._bindControlInset(), canvas = box.firstChild;
    // Kura lapa redzama un ko tā vada; ja kamera redz vēl kādu šī dalībnieka lapu, arī to.
    const others = [...new Set(this.cameras.flatMap((c) => this.controlSheets(c).map((s) => s.k)))].filter((k) => k !== sheet.k);
    this._labelInset(box.querySelector('b'), this._sheetLabel(sheet.k));
    this._labelInset(box.querySelector('small'), others.length ? t('control.also', { sheets: others.map((k) => this._sheetLabel(k)).join(', ') }) : '');
    const xs = sheet.area.map((p) => p.x), ys = sheet.area.map((p) => p.y);
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const vw = camera.video.videoWidth, vh = camera.video.videoHeight;
    const x0 = clamp(Math.min(...xs)) * vw, x1 = clamp(Math.max(...xs)) * vw, y0 = clamp(Math.min(...ys)) * vh, y1 = clamp(Math.max(...ys)) * vh;
    if (x1 - x0 < 2 || y1 - y0 < 2) return;
    const k = Math.min(2, window.devicePixelRatio || 1);
    this._insetRatio = (y1 - y0) / (x1 - x0);
    const w = this._insetWidth(), h = Math.round(w * this._insetRatio);
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k) || this._insetHad !== others.length) {
      this._insetHad = others.length;
      canvas.width = Math.round(w * k);
      canvas.height = Math.round(h * k);
      box.style.width = `${w}px`;
      box.style.height = `${h}px`;
      this._placeControlInset();
    }
    const ctx = canvas.getContext('2d');
    ctx.save();
    if (this.zoom.mirror) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(camera.video, x0, y0, x1 - x0, y1 - y0, 0, 0, canvas.width, canvas.height);
    ctx.restore();
    this._drawControlOverlay(ctx, k, sheet, camera, (p) => {
      const x = (p.x * vw - x0) / (x1 - x0);
      return { x: (this.zoom.mirror ? 1 - x : x) * canvas.width, y: (p.y * vh - y0) / (y1 - y0) * canvas.height };
    });
  }

  // Ko kamera lapā nolasa: zils laukums un stūru kodi kā mērķiem, pogas ar krāsu pēc tā, ko tās tagad darīs.
  _drawControlOverlay(ctx, k, sheet, camera, map, mask = (this._insetMask ||= {})) {
    const at = (u, v) => map(applyHomography(sheet.Hinv, u, v));
    const quad = (x, y, w, h) => {
      ctx.beginPath();
      [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].forEach(([u, v], i) => { const p = at(u, v); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
      ctx.closePath();
    };
    ctx.save();
    quad(0, 0, 1, this._aspect);
    ctx.fillStyle = 'rgba(40,130,255,.22)';
    ctx.fill();
    ctx.strokeStyle = this._accentRGBA(0.9);
    ctx.lineWidth = 2 * k;
    ctx.stroke();
    const state = this.controlState(sheet.k), now = performance.now();
    const zones = CONTROL_ZONES.map((z) => {
      const kind = z.id === 'clear' ? 'clear' : state;
      const pressed = sheet.pressed?.zone === z.id && now - sheet.pressed.t < 700;
      // Sērijas laikā notīrīt nevar: laukums paliek dzeltens, bet blāvāks.
      // Pirmais trāpījums ir, gaida otro: laukuma aizpildījums sarūk līdz ar atlikušo laiku.
      const again = sheet.again?.zone === z.id && !(kind === 'wait' || (kind === 'clear' && state === 'stop')) ? sheet.again.left / AGAIN_MS : 0;
      return { z, kind, pressed, again, alpha: kind === 'clear' && state === 'stop' && !pressed ? 0.45 : 1 };
    });
    for (const { z, kind, pressed, again, alpha } of zones) {
      ctx.globalAlpha = alpha;
      quad(z.x, z.y, z.w, z.h);
      ctx.fillStyle = ZONE_COLORS[kind] + (pressed ? 'b0' : '28');
      ctx.fill();
      if (again) { quad(z.x, z.y + z.h * (1 - 0.8 * again), z.w, z.h * 0.8 * again); ctx.fillStyle = ZONE_COLORS[kind] + '90'; ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    // Tā pati sarkanā maska, kas mērķim, tikai ar vadības lapas slieksni: te lāzeru tobrīd var neuztvert.
    if (sheet.blind) { quad(0, 0, 1, this._aspect); ctx.fillStyle = 'rgba(255,59,48,.35)'; ctx.fill(); }
    else if (camera.frameData) {
      const xs = sheet.area.map((p) => p.x), ys = sheet.area.map((p) => p.y);
      drawDetectionMask({
        imageData: camera.frameData, width: camera.processCanvas.width, height: camera.processCanvas.height, overlayCtx: ctx,
        deltaMin: sheet.deltaMin, stride: 4, mapFn: map, cache: mask,
        region: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
      });
    }
    // Pogas nosaukums ir pilnā krāsā, lai sarkano „APTURĒT” nesajauktu ar sarkano masku.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const { z, kind, again, alpha } of zones) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ctx.strokeStyle = ZONE_COLORS[kind];
      quad(z.x, z.y, z.w, z.h * 0.2);
      ctx.fill();
      quad(z.x, z.y, z.w, z.h);
      ctx.lineWidth = 3 * k;
      ctx.stroke();
      const text = t({ start: 'control.zoneStart', stop: 'control.zoneStop', wait: 'control.zoneWait', clear: 'control.zoneClear' }[kind]);
      const p = at(z.x + z.w / 2, z.y + z.h * 0.1), a = at(z.x, z.y), b = at(z.x + z.w, z.y);
      ctx.font = `700 ${16 * k}px Inter, sans-serif`;
      const size = Math.min(16 * k, 16 * k * Math.hypot(a.x - b.x, a.y - b.y) * 0.88 / ctx.measureText(text).width);
      ctx.font = `700 ${size}px Inter, sans-serif`;
      ctx.fillStyle = '#050a0c';
      ctx.fillText(text, p.x, p.y);
      if (!again) continue;
      const more = t('control.zoneAgain'), c = at(z.x + z.w / 2, z.y + z.h * 0.6);
      ctx.font = `800 ${24 * k}px Inter, sans-serif`;
      ctx.font = `800 ${Math.min(24 * k, 24 * k * Math.hypot(a.x - b.x, a.y - b.y) * 0.9 / ctx.measureText(more).width)}px Inter, sans-serif`;
      ctx.lineWidth = 5 * k;
      ctx.strokeStyle = '#050a0c';
      ctx.strokeText(more, c.x, c.y);
      ctx.fillStyle = '#fff';
      ctx.fillText(more, c.x, c.y);
    }
    ctx.restore();
    if (!this.settings.showGuides) return;
    const ids = Object.values(controlSet(sheet.k));
    drawDetectedMarkers(ctx, camera.markers.filter((m) => ids.includes(m.id)), map, Math.max(200, ctx.canvas.width * 1.6));
  }

  // Lietotāja platums, ja tāds ir; vienmēr tik liels, lai lodziņš ietilptu logā.
  _insetWidth(want = this.controlPos?.w) {
    const host = this.root.querySelector('.view-target'), ratio = this._insetRatio;
    const free = Math.min(host.clientWidth, (host.clientHeight - INSET_LABEL - this._insetBottom) / ratio);
    // Sākuma izmērs mazā logā nedrīkst aizsegt mērķi.
    const w = want || Math.min(INSET_W, INSET_H / ratio, host.clientWidth * 0.4, host.clientHeight * 0.6 / ratio);
    return Math.round(Math.max(Math.min(INSET_MIN, free), Math.min(w, free)));
  }

  _sheetLabel(k) {
    const target = this.controlTarget(k);
    return `${k ? t('control.sheetN', { n: k }) : t('control.sheetAll')} · ${target === 'all' ? t('control.everyone') : t('person.n', { n: target })}`;
  }

  _labelInset(node, text) {
    if (node.textContent === text) return;
    node.textContent = text;
    node.title = text;
  }

  // Apakšā vietu atstāj tikai tad, ja zem lodziņa ir norāde par otru lapu.
  get _insetBottom() { return this.inset?.querySelector('small').textContent ? INSET_LABEL : 0; }

  _placeControlInset() {
    if (!this.inset) return;
    const pos = this.controlPos, w = this.inset.style.width || '0px', h = this.inset.style.height || '0px';
    // Lietotāja vieta sniedzas no malas līdz malai.
    this.inset.style.left = pos ? `calc((100% - ${w}) * ${pos.x})` : `calc(100% - ${w} - ${INSET_START.right}px)`;
    this.inset.style.top = pos ? `calc((100% - ${h} - ${INSET_LABEL + this._insetBottom}px) * ${pos.y} + ${INSET_LABEL}px)`
      : `max(${INSET_LABEL}px, min(${INSET_START.top}px, 100% - ${h} - ${this._insetBottom}px))`;
  }

  // Lodziņa kreisais augšējais stūris un platums pikseļos -> glabājamā vieta (daļās, lai der citam loga izmēram).
  _setControlInset(left, top, width) {
    const host = this.inset.parentElement, clamp = (v) => Math.min(1, Math.max(0, v));
    const w = width ? this._insetWidth(Math.max(INSET_MIN, width)) : this.inset.offsetWidth;
    const h = w * this._insetRatio;
    this.controlPos = {
      ...(width || this.controlPos?.w ? { w: width ? w : this.controlPos.w } : {}),
      x: clamp(left / Math.max(1, host.clientWidth - w)),
      y: clamp((top - INSET_LABEL) / Math.max(1, host.clientHeight - h - INSET_LABEL - this._insetBottom))
    };
    this._placeControlInset();
  }

  _bindControlInset() {
    const box = document.createElement('div');
    box.className = 'control-inset';
    box.setAttribute('role', 'img');
    putAttr(box, 'title', 'control.inset');
    putAttr(box, 'aria-label', 'control.inset');
    box.append(document.createElement('canvas'), document.createElement('b'), document.createElement('small'), ...['nw', 'ne', 'sw', 'se'].map((c) => { const i = document.createElement('i'); i.dataset.c = c; return i; }));
    this.root.querySelector('.view-target').append(box);
    let from = null;
    box.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      from = { x: e.clientX, y: e.clientY, left: box.offsetLeft, top: box.offsetTop, w: box.offsetWidth, h: box.offsetHeight, corner: e.target.dataset.c };
      box.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', (e) => {
      if (!from) return;
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (!from.moved && Math.hypot(dx, dy) < 3) return;
      from.moved = true;
      if (!from.corner) { this._setControlInset(from.left + dx, from.top + dy); return; }
      // Malu attiecība nemainās; pretējais stūris paliek vietā.
      const west = from.corner.includes('w'), north = from.corner.includes('n');
      const w = this._insetWidth(Math.max(INSET_MIN, from.w + ((west ? -dx : dx) + (north ? -dy : dy) / this._insetRatio) / 2));
      this._setControlInset(west ? from.left + from.w - w : from.left, north ? from.top + from.h - w * this._insetRatio : from.top, w);
    });
    const end = () => { if (from?.moved) this.onWindowChoice?.('controlPos', this.controlPos); from = null; };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
    box.addEventListener('dblclick', () => { this.controlPos = null; this._placeControlInset(); this.onWindowChoice?.('controlPos', null); });
    return box;
  }

  // Vadības lapa kameras attēlā: tas pats iekrāsojums kā lodziņā, izmērs pēc lapas lieluma attēlā.
  _drawControlSheets(ctx) {
    if (!this.camera.ready) return;
    const d = this.viewDst, map = (p) => this._normToCanvas(p), scale = this.canvas.width / (this.canvas.clientWidth || this.canvas.width);
    for (const sheet of this.controlSheets(this.camera)) {
      const [a, b] = [0, 1].map((u) => map(applyHomography(sheet.Hinv, u, 0)));
      ctx.save();
      ctx.beginPath();
      ctx.rect(d.x, d.y, d.w, d.h);
      ctx.clip();
      this._drawControlOverlay(ctx, Math.min(1.5 * scale, Math.hypot(a.x - b.x, a.y - b.y) / INSET_W), sheet, this.camera, map, (this._sheetMask ||= {}));
      ctx.restore();
    }
  }

  // Izmērs zīmējumam uz lapas: audekla platums, bet mazai lapai attēlā mazāks.
  _fitWidth(at) {
    const a = at(0, 0), b = at(1, 0);
    return Math.min(this.canvas.width, 4 * Math.hypot(a.x - b.x, a.y - b.y));
  }

  // Šāviena punkta rādiuss: pēc tās lapas izmēra attēlā, kurā trāpīts.
  _shotDot(shot) {
    const fit = this._fitWidth((u, v) => this._unitToCanvas(u, v, shot));
    return Math.max(fit < this.canvas.width ? 5 : 7, fit / 75);
  }

  // Tveršanas lauks apiet vadības lapu. Šī loga lapas iekrāso _drawControlSheets, pārējās aptumšo.
  _drawControlCut(ctx) {
    const areas = this.controlAreas(this.camera);
    if (!areas.length) return;
    const d = this.viewDst, mine = this.controlSheets(this.camera).map((s) => s.area);
    ctx.save();
    ctx.beginPath();
    ctx.rect(d.x, d.y, d.w, d.h);
    ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.strokeStyle = this._accentRGBA(0.9);
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    for (const area of areas) {
      ctx.beginPath();
      this._path(ctx, area);
      if (!mine.includes(area)) ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Atskaite ar skaidrojumu lauka vidū: redzama tikai, kamēr lauks gatavojas mainīties.
  _drawZoneWait(ctx) {
    const wait = this._zoneWait, zone = wait && this._zone();
    if (!zone) return;
    const k = this.canvas.width / (this.canvas.clientWidth || this.canvas.width), v = this._visible();
    const a = this._normToCanvas({ x: zone.x0, y: zone.y0 }), b = this._normToCanvas({ x: zone.x1, y: zone.y1 });
    const title = t(wait.gone ? 'win.backTitle' : 'win.goneTitle'), text = t(wait.gone ? 'win.backText' : 'win.goneText');
    const font = (px, weight = 600) => `${weight} ${px * k}px Inter, sans-serif`;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font(14);
    const need = Math.max(ctx.measureText(title).width, ctx.measureText(text).width) + 24 * k;
    const fit = Math.min(1, (v.w - 8 * k) / need), w = need * fit, h = 96 * k * fit;
    const x = Math.min(v.x + v.w - w / 2 - 4 * k, Math.max(v.x + w / 2 + 4 * k, (a.x + b.x) / 2));
    const y = Math.min(v.y + v.h - h / 2 - 4 * k, Math.max(v.y + h / 2 + 4 * k, (a.y + b.y) / 2));
    ctx.fillStyle = 'rgba(10,13,14,.86)';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = '#fff';
    ctx.font = font(14 * fit);
    ctx.fillText(title, x, y - 30 * k * fit);
    ctx.fillText(text, x, y - 10 * k * fit);
    ctx.font = font(30 * fit, 700);
    ctx.fillStyle = this._accentRGBA(1);
    ctx.fillText(`${Math.ceil(wait.left)} s`, x, y + 24 * k * fit);
    ctx.restore();
  }

  _path(ctx, points) {
    points.forEach((p, i) => { const q = this._normToCanvas(p); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); });
    ctx.closePath();
  }

  // Izslēgtie laukumi: svītroti un vienmēr redzami, lai trāpījums tajos nepazustu nemanīts.
  _drawMasks(ctx) {
    const masks = this._cameraMasks();
    if (!masks.length) return;
    const d = this.viewDst, scale = this.canvas.width / (this.canvas.clientWidth || this.canvas.width);
    ctx.save();
    ctx.beginPath();
    ctx.rect(d.x, d.y, d.w, d.h);
    ctx.clip();
    for (const mask of masks) {
      ctx.save();
      ctx.beginPath();
      this._path(ctx, mask);
      ctx.fillStyle = 'rgba(200,28,28,.45)';
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,70,70,.95)';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      for (let x = d.x - d.h; x < d.x + d.w; x += 12 * scale) { ctx.moveTo(x, d.y + d.h); ctx.lineTo(x + d.h, d.y); }
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#ff5a5a';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      this._path(ctx, mask);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Rokturi: apļi laukumu stūros un dzēšanas krustiņš izslēgtā laukuma vidū.
  _drawHandles(ctx) {
    if (!this._editable) return;
    const scale = this.canvas.width / (this.canvas.clientWidth || this.canvas.width), r = 9 * scale;
    const d = this._visible(), keep = (v, lo, hi) => Math.min(hi - r - 2 * scale, Math.max(lo + r + 2 * scale, v));
    const dot = (at, fill) => {
      // Pie attēla malas rokturi pavelk uz iekšu, lai tas redzams vesels.
      const p = { x: keep(at.x, d.x, d.x + d.w), y: keep(at.y, d.y, d.y + d.h) };
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5 * scale;
      ctx.stroke();
    };
    ctx.save();
    if (this.captureAround && this.fullView && !this._expanded) (this._shape() || []).forEach((c) => dot(this._handle(c), this._accentRGBA(1)));
    for (const mask of this.masksOn ? this.masks || [] : []) {
      mask.forEach((c) => dot(this._handle(c), '#c21f1f'));
      const at = this._deleteAt(mask), k = r * 0.4;
      dot(at, '#0a0d0e');
      ctx.beginPath();
      ctx.moveTo(at.x - k, at.y - k); ctx.lineTo(at.x + k, at.y + k);
      ctx.moveTo(at.x + k, at.y - k); ctx.lineTo(at.x - k, at.y + k);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Vingrinājuma iekrāsotās vietas uz kameras attēla; zaļas ir jau trāpītās.
  _drawMarks(ctx) {
    if (!this.marks.length) return;
    ctx.save();
    ctx.lineJoin = 'round';
    for (const mark of this.marks) {
      // Mērķis citā kamerā šajā attēlā nav redzams.
      if (mark.target ? !this._shownHere(mark) : this._pane) continue;
      ctx.lineWidth = Math.max(2, this._fitWidth((u, v) => this._unitToCanvas(u, v, mark)) / 200);
      ctx.beginPath();
      outline(mark).forEach(([u, v], i) => { const p = this._unitToCanvas(u, v, mark); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
      ctx.closePath();
      ctx.fillStyle = mark.done ? 'rgba(53,196,134,.6)' : 'rgba(255,196,0,.62)';
      ctx.fill();
      ctx.strokeStyle = mark.done ? '#35c486' : '#ffc400';
      ctx.stroke();
    }
    ctx.restore();
  }

  // Papildu mērķi tajā pašā kamerā: tas pats zīmējums kā galvenajam.
  _drawExtraTargets(ctx) {
    for (const x of this._sameCamera) {
      if (!x.Hinv || (this._only !== null && this._only !== x.index)) continue;
      const wrong = this.isWrongTarget(x.index);
      if (wrong || x.problem) this._drawStaleTarget(ctx, x.Hinv, wrong || x.problem === 'lost');
      else this._drawTargetOverlay(ctx, x.Hinv, x.index);
    }
    // Papildu daļai nosaukums ir parakstā zem attēla.
    if (this._sameCamera.length && !this._pane) for (const x of [{ index: this.targetIndex, Hinv: this.Hinv }, ...this._sameCamera]) if (x.Hinv && (this._only === null || this._only === x.index)) this._drawTargetName(ctx, x);
  }

  // Vairākiem mērķiem virs katra ir tā nosaukums.
  _drawTargetName(ctx, { index, Hinv }) {
    const scale = this.canvas.width / (this.canvas.clientWidth || this.canvas.width);
    const [a, b] = [[0, 0], [1, 0]].map(([u, v]) => this._normToCanvas(applyHomography(Hinv, u, v)));
    const text = t('target.n', { n: index + 1 }), x = (a.x + b.x) / 2, y = Math.min(a.y, b.y) - 8 * scale;
    ctx.save();
    ctx.font = `700 ${Math.round(14 * scale)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4 * scale;
    ctx.strokeStyle = 'rgba(10,13,14,.85)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = '#fff';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  _drawTargetOverlay(ctx, Hinv = this.Hinv, index = this.targetIndex) {
    const sheet = this.sheetFor(index);
    const at = (u, v) => this._normToCanvas(applyHomography(Hinv, u, v));
    const A = this._aspect;
    const cyN = A / 2;
    // Mērķa robeža (marķieru taisnstūris) — vienmēr redzama.
    const quad = [[0, 0], [1, 0], [1, A], [0, A]].map(([u, v]) => at(u, v));
    ctx.save();
    ctx.beginPath();
    quad.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    // Zilgans caurspīdīgs pildījums: redzams, kur programma domā, ka mērķis atrodas.
    ctx.fillStyle = 'rgba(40,130,255,.22)';
    ctx.fill();
    ctx.strokeStyle = this._accentRGBA(0.9);
    const fit = this._fitWidth(at);
    ctx.lineWidth = Math.max(1.5, fit / 300);
    ctx.stroke();
    ctx.restore();
    this._drawOrientation(ctx, at);

    // Projicētie gredzeni (apļi ap mērķa centru 0.5, A/2) — šāvēja krāsā.
    ctx.save();
    ctx.strokeStyle = this._accentRGBA(0.45);
    ctx.lineWidth = Math.max(1, fit / 480);
    if (this.sheet && !this.sheetKnown && !this.isActive) { /* lapu vēl salīdzina */ }
    else if (sheet) strokeZones(ctx, sheet, at);
    else for (let s = this.settings.rings; s >= 1; s--) {
      const rr = this.settings.ringStep * (this.settings.rings - s + 1);
      ctx.beginPath();
      for (let a = 0; a <= 48; a++) {
        const t = a / 48 * Math.PI * 2;
        const p = at(0.5 + rr * Math.cos(t), cyN + rr * Math.sin(t));
        if (a) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Vai šim loga mērķim priekšā ir nederīga lapa (sērijas laikā lapu nesalīdzina).
  isWrongTarget(index) { return !!this.wrongSheet && this.wrongSheet !== SAME && this.wrongIndex === index && !this.isActive; }

  // Mērķis pazudis, pakustēts vai nepareizs: vieta kā mierīgi pulsējoši stūri. Iemesls ir joslā (flow/viewAlert.js).
  _drawStaleTarget(ctx, Hinv, bad) {
    const A = this._aspect;
    const quad = [[0, 0], [1, 0], [1, A], [0, A]].map(([u, v]) => this._normToCanvas(applyHomography(Hinv, u, v)));
    const still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    const pulse = still ? 1 : 0.7 + 0.3 * Math.sin(performance.now() / 320);
    const color = bad ? '255,98,87' : '255,176,32';
    const line = Math.max(1, this.canvas.width / 600);
    ctx.save();
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath();
    quad.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = `rgba(${color},.07)`;
    ctx.fill();
    ctx.lineWidth = line;
    ctx.strokeStyle = `rgba(${color},.35)`;
    ctx.stroke();
    ctx.beginPath();
    quad.forEach((p, i) => {
      const a = quad[(i + 3) % 4], b = quad[(i + 1) % 4], part = 0.18;
      ctx.moveTo(p.x + (a.x - p.x) * part, p.y + (a.y - p.y) * part);
      ctx.lineTo(p.x, p.y);
      ctx.lineTo(p.x + (b.x - p.x) * part, p.y + (b.y - p.y) * part);
    });
    // Tumša apmale, lai stūrus redz arī uz baltas lapas.
    ctx.lineWidth = line * 7;
    ctx.strokeStyle = 'rgba(10,13,14,.6)';
    ctx.stroke();
    ctx.lineWidth = line * 4;
    ctx.strokeStyle = `rgba(${color},${pulse})`;
    ctx.stroke();
    ctx.restore();
  }

  // Kur kalibrētajam taisnstūrim ir augša: tumšāka josla, bulta un uzraksts.
  _drawOrientation(ctx, at) {
    const A = this._aspect;
    const shape = (points) => {
      ctx.beginPath();
      points.forEach(([u, v], i) => {
        const p = at(u, v);
        if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fill();
    };
    ctx.save();
    ctx.fillStyle = 'rgba(40,130,255,.45)';
    shape([[0, 0], [1, 0], [1, A * 0.05], [0, A * 0.05]]);
    ctx.fillStyle = 'rgba(150,200,255,.95)';
    shape([[0.5, A * 0.065], [0.56, A * 0.115], [0.44, A * 0.115]]);
    const p = at(0.5, A * 0.145);
    const size = Math.max(8, this._fitWidth(at) / 55);
    ctx.font = `600 ${size}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.min(3, size * 0.3);
    ctx.strokeStyle = 'rgba(5,20,45,.85)';
    ctx.strokeText(t('win.top'), p.x, p.y);
    ctx.fillText(t('win.top'), p.x, p.y);
    ctx.restore();
  }

  // Katra šīs personas mērķa kodi; noteiktam mērķim tikai šī eksemplāra marķieri (tā robežkastē).
  _drawMyMarkers(ctx) {
    const mine = [{ index: this.targetIndex, ids: this.target.ids, Hinv: this.Hinv }, ...this._sameCamera].filter((x) => this._only === null || this._only === x.index).flatMap(({ ids, Hinv }) => {
      const own = Object.values(ids), bb = Hinv && targetRegion({ Hinv, aspect: this._aspect }, 1.4);
      return this.camera.markers.filter((m) => own.includes(m.id) && (!bb || (m.center.x >= bb.x0 && m.center.x <= bb.x1 && m.center.y >= bb.y0 && m.center.y <= bb.y1)));
    });
    if (mine.length) drawDetectedMarkers(ctx, mine, (p) => this._normToCanvas(p));
  }

  _drawCalPoints(ctx) {
    if (!this.calPts.length) return;
    ctx.save();
    ctx.strokeStyle = '#ffb020';
    ctx.fillStyle = '#ffb020';
    ctx.lineWidth = 2;
    ctx.beginPath();
    this.calPts.forEach((p, i) => {
      const c = this._normToCanvas(p);
      if (i) ctx.lineTo(c.x, c.y); else ctx.moveTo(c.x, c.y);
    });
    if (this.calPts.length === 4) ctx.closePath();
    ctx.stroke();
    this.calPts.forEach((p, i) => {
      const c = this._normToCanvas(p);
      ctx.beginPath();
      ctx.arc(c.x, c.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0c1011';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), c.x, c.y);
      ctx.fillStyle = '#ffb020';
    });
    ctx.restore();
  }

  _drawLaser(ctx) {
    const mark = this._laserMark;
    if (!mark) return;
    const age = performance.now() - mark.t;
    const HOLD = 900; // cik ilgi aplis paliek redzams pēc detektēšanas (ms)
    if (age > HOLD) return;
    const fade = 1 - age / HOLD; // pakāpeniski izgaist
    const c = this._normToCanvas({ x: mark.x, y: mark.y });
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, fade);
    ctx.strokeStyle = '#ff3b30';
    const fit = this.Hinv ? this._fitWidth((u, v) => this._unitToCanvas(u, v)) : this.canvas.width;
    ctx.lineWidth = Math.max(2, fit / 220);
    ctx.beginPath();
    ctx.arc(c.x, c.y, Math.max(Math.min(10, this.canvas.width / 40), fit / 40), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawShotTraces(ctx) {
    if (!this.showTraces) return;
    const toPx = (u, v, shot) => this._unitToCanvas(u, v, shot), scale = (shot) => Math.min(1, this._shotDot(shot) / Math.min(10, Math.max(7, this.canvas.width / 75)));
    const live = this.state === STATE.LIVE || this.state === STATE.ARMED;
    if (this.prepShots.length) {
      drawShotTraces(ctx, this._tracesHere(this.prepShots), toPx, { highlightIndex: -1, onlyLast: live, scale });
    }
    if (this.shots.length) {
      drawShotTraces(ctx, this._tracesHere(this.shots), toPx, {
        highlightIndex: this._highlightShot,
        onlyLast: live,
        scale
      });
    }
  }

  _drawPrepShots(ctx) {
    if (!this.prepShots.length) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    this.prepShots.forEach((shot, i) => {
      if (!this._shownHere(shot)) return;
      const c = this._unitToCanvas(shot.u, shot.v, shot), dot = this._shotDot(shot);
      ctx.beginPath();
      ctx.arc(c.x, c.y, dot, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,176,32,.55)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255,176,32,.95)';
      ctx.stroke();
      this._drawShotNumber(ctx, c, i + 1, dot);
    });
    ctx.restore();
  }

  _drawShotNumber(ctx, c, n, dot) {
    ctx.font = `700 ${Math.round(dot * 1.3)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.min(3, dot * 0.4);
    ctx.strokeStyle = 'rgba(5,16,20,.9)';
    ctx.strokeText(String(n), c.x, c.y);
    ctx.fillStyle = '#fff';
    ctx.fillText(String(n), c.x, c.y);
  }

  _drawShots(ctx) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    this.shots.forEach((shot, i) => {
      if (!this._shownHere(shot)) return;
      const c = this._unitToCanvas(shot.u, shot.v, shot), dot = this._shotDot(shot);
      const miss = !shot.score;
      const r = miss ? dot * 1.2 : dot;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      if (miss) {
        ctx.fillStyle = 'rgba(255,107,53,.2)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255,107,53,.95)';
        ctx.setLineDash([2, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = 'rgba(31,155,255,.92)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(255,255,255,.85)';
        ctx.stroke();
      }
      this._drawShotNumber(ctx, c, shot.unsure ? `${i + 1}?` : i + 1, dot);
    });
  }

  _drawCountdown(ctx) {
    const W = this.canvas.width, Hh = this.canvas.height;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(0, 0, W, Hh);
    const fire = this.countLabel === FIRE;
    ctx.fillStyle = fire ? '#35c486' : '#fff';
    ctx.font = `600 ${Math.min(Hh * 0.6, fire ? W / 6 : W / 3)}px Oswald, "Arial Narrow", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fire ? t('phase.fire') : String(this.countLabel), W / 2, Hh / 2);
    ctx.restore();
  }

  _renderResults() {
    this._syncCanvasSize();
    this.catalogEl.classList.remove('hidden');
    this.stripEl.classList.add('hidden');
    // render() tiek saukts katrā kadrā; pārzīmē tikai tad, ja kaut kas mainījies.
    this._syncCanvasSize();
    const key = [this.canvas.width, this.canvas.height, this.shots.length, this._highlightShot, this.showTraces, document.documentElement.lang, this.sheetFor()?.id].join('|');
    if (key === this._resultKey) return;
    if (!this._resultKey) this._renderCatalog();
    this._resultKey = key;
    this._drawResultTarget();
  }

  _drawResultTarget() {
    const sheet = this.sheetFor();
    const picture = sheet ? sheetImage(sheet, () => { this._resultKey = null; this.render(); }) : null;
    this._shotHitAreas = drawDigitalTarget(this.ctx, this.canvas, this.shots, this.settings, {
      picture,
      showOrder: true,
      connect: true,
      showTotal: false,
      title: '',
      highlightIndex: this._highlightShot,
      showTraces: this.showTraces
    }) || [];
  }

  _renderCatalog() {
    const totalTime = this.shots.reduce((s, x) => s + (x.time || 0), 0);
    put(this.catTime, 'score.timeTotal', { s: num(totalTime, 2) });

    this.catalogBody.innerHTML = '';
    this.shots.forEach((shot, i) => {
      const row = document.createElement('div');
      row.className = 'catalog-row' + (i === this._highlightShot ? ' hi' : '') + (!shot.score ? ' miss' : '');
      row.dataset.idx = String(i);
      row.innerHTML = `
        <span>${i + 1}${shot.unsure ? ' ?' : ''}${shot.target && this.posts.length ? `<small class="cat-target">${t('target.n', { n: shot.target })}</small>` : ''}</span>
        <span class="cat-score">${shot.score}</span>
        <span>${num(shot.time || 0, 2)} s</span>
      `;
      row.addEventListener('click', () => this._setHighlight(i));
      row.addEventListener('mouseenter', () => this._setHighlight(i));
      row.addEventListener('mouseleave', () => this._setHighlight(-1));
      this.catalogBody.appendChild(row);
    });
    // Vadītājam un šāvējam: kļūdu analīze par beigtu sēriju.
    // Zonu lapām nobīde no mērķa centra neko nepasaka; to analizē vingrinājuma rezultāts.
    const analyse = this.sheetFor() ? null : analysisButton(this.shots, { remember: false });
    this.root.querySelector('.shot-analysis').replaceChildren(...(analyse ? [analyse] : []));
  }

  _setHighlight(idx) {
    if (this.state !== STATE.DONE) return;
    if (this._highlightShot === idx) return;
    this._highlightShot = idx;
    this.catalogBody.querySelectorAll('.catalog-row').forEach((row, i) => {
      row.classList.toggle('hi', i === idx);
    });
    this._drawResultTarget();
  }

  _onCanvasHover(e) {
    if (this.state !== STATE.DONE || !this._shotHitAreas.length) return;
    const rect = this.canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * this.canvas.width / rect.width;
    const cy = (e.clientY - rect.top) * this.canvas.height / rect.height;
    let hit = -1;
    for (let i = 0; i < this._shotHitAreas.length; i++) {
      const a = this._shotHitAreas[i];
      if (Math.hypot(cx - a.x, cy - a.y) <= a.r * 1.4) { hit = i; break; }
    }
    this._setHighlight(hit);
  }

  _renderScore() {
    putRaw(this.elShots, `${this.shots.length} / ${Number.isFinite(this.shotCount) ? this.shotCount : '∞'}`);
    this._renderTotals(this.shots);
    this._renderStrip(this.shots, this.shotCount);
  }

  // Loga statuss: [teksta atslēga, veids, parametri]. Veids: '' | live | ok | warn | bad.
  _phaseNow() {
    const n = this.shots.length, of = Number.isFinite(this.shotCount) ? this.shotCount : '∞';
    if (this.state === STATE.DONE) {
      const g = n >= 2 ? groupStats(this.shots, this.settings.calibrationWidthCm) : null;
      return g ? ['phase.doneGroup', 'ok', { mm: g.mm.toFixed(0) }] : ['phase.done', 'ok'];
    }
    // Bez kameras „Gatavs” būtu maldinošs. Rezultātus gan rāda arī tad.
    if (!this.camera.ready) {
      if (this.isPaused) return ['phase.pausedNoCam', 'bad', { n, of }];
      if (this.camera.retrying) return ['status.reconnecting', ''];
      return this.camera.error ? ['cam.noImage', 'bad'] : ['cam.waiting', ''];
    }
    if (this.camera.frozen) return ['alert.frozen', 'bad'];
    if (this.camera.dark) return ['cam.blackShort', 'bad'];
    if (this.camera.covered) return [this.camera.covered === 'hand' ? 'alert.covered' : 'alert.dim', 'bad'];
    if (this.state === STATE.READY && wrongInView(this)) return ['sheet.short', 'bad'];
    if (this.targetProblem) return [this.targetProblem === 'moved' ? 'phase.moved' : 'phase.lost', 'bad'];
    const extra = this._sameCamera.find((x) => x.problem);
    if (extra) return [extra.problem === 'moved' ? 'alert.movedN' : 'alert.lostN', 'bad', { n: extra.index + 1 }];
    switch (this.state) {
      case STATE.CALIBRATING: return ['phase.corner', 'warn', { n: this.calPts.length + 1 }];
      case STATE.READY: if (this.wrongSheet) return [this.wrongSheet === SAME ? 'sheet.sameShort' : 'sheet.short', 'bad'];
        return this.blockedBy() ? ['phase.waitPerson', 'warn'] : ['phase.ready', 'ok'];
      case STATE.ARMED: return ['phase.test', '', { n: this.prepShots.length }];
      case STATE.COUNTDOWN: return ['phase.countdown', 'live'];
      case STATE.LIVE: if (this.waitSignal) return [this.waitSignal === true ? 'drill.wait' : this.waitSignal, 'warn'];
        return ['phase.live', 'live', { n, of }];
      case STATE.PAUSED: return ['phase.paused', 'warn', { n, of }];
      default: {
        if (this.mode === 'manual') return ['phase.click', 'warn'];
        const cv = opencvState();
        if (cv !== 'ready') return cv === 'failed' ? ['phase.cvFailed', 'bad'] : ['phase.cvLoading', ''];
        const found = this._idList().filter((id) => this.camera.markers.some((m) => m.id === id)).length;
        if (!found) return ['phase.notFound', 'warn'];
        return found < 4 ? ['phase.partial', 'warn', { n: found }] : ['phase.found', ''];
      }
    }
  }

  _updatePhaseText() {
    let [key, kind, params] = this._phaseNow();
    // Izvēlētu mērķi, ko kamera neredz, nedrīkst klusi izlaist.
    const lost = this.state === STATE.READY && this.extras.find((x) => !x.H);
    if (lost) [key, kind, params] = ['phase.extraMissing', 'warn', { n: lost.index + 1 }];
    const cls = `phase status ${kind}`.trim();
    if (this.phaseEl.className !== cls) this.phaseEl.className = cls;
    put(this.phaseEl, key, params);
  }

  setShotCount(n) {
    this.settings.shotCount = n;
    if (!this.isActive && this.state !== STATE.ARMED && this.state !== STATE.DONE) {
      this.shotCount = n;
      this._renderScore();
      this.render();
    }
  }

  get isReady() { return this.state === STATE.READY; }
  get isArmed() { return this.state === STATE.ARMED; }
  get isDone() { return this.state === STATE.DONE; }
  get isLive() { return this.state === STATE.LIVE; }
  get isPaused() { return this.state === STATE.PAUSED; }
  get isCountdown() { return this.state === STATE.COUNTDOWN; }
  // Sērija ir sākta un nav pabeigta (arī pauzē).
  get isActive() { return this.isLive || this.isPaused || this.isCountdown; }
}

export { STATE };
