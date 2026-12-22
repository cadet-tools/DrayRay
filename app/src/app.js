import { TARGET_CONFIG, CAMERA_PROFILES } from './config.js';
import { el, setStatus } from './dom.js';
import { listVideoInputs, primePermissions } from './camera.js';
import { audio } from './audio.js';
import { Session } from './session.js';
import { assignCameraSlots, assignTargets } from './assign.js';
import { loadSaved, save } from './storage.js';
import { APP_VERSION } from './version.js';

const saved = loadSaved();

const state = {
  shooterCount: 2,
  cameraCount: 1,
  shotCount: TARGET_CONFIG.defaultShotCount,
  detectionMode: 'auto',
  cameraProfile: TARGET_CONFIG.defaultCameraProfile || 'webcam',
  devices: [],
  deviceIds: [],
  ...saved.setup
};

// Saglabā tikai to, ko lietotājs pats izvēlējies.
function persist() {
  const { shooterCount, cameraCount, shotCount, detectionMode, cameraProfile, deviceIds } = state;
  saved.setup = { shooterCount, cameraCount, shotCount, detectionMode, cameraProfile, deviceIds };
  save(saved);
}

function persistPanel(key, value) {
  if (!session) return;
  saved.panel[session.cameraProfile][key] = value;
  save(saved);
}

function persistUi(key, value) {
  saved.ui[key] = value;
  save(saved);
}

// Šāvienu skaits no lauka: 1–100 vai null, ja ievade nav derīga.
function readShotCount(input) {
  const n = Number(input.value);
  const ok = input.value.trim() !== '' && Number.isInteger(n) && n >= 1 && n <= 100;
  input.setAttribute('aria-invalid', ok ? 'false' : 'true');
  return ok ? n : null;
}
const SHOT_COUNT_HINT = 'Šāvienu skaitam jābūt no 1 līdz 100';

let session = null;

function chooser(containerId, onPick) {
  document.querySelectorAll(`#${containerId} button`).forEach((b) => {
    b.addEventListener('click', () => {
      audio.click();
      document.querySelectorAll(`#${containerId} button`).forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      onPick(Number(b.dataset.n), b);
    });
  });
}

chooser('shooterChooser', (n) => { state.shooterCount = n; renderDeviceSelects(); renderPreview(); });
chooser('cameraChooser', (n) => { state.cameraCount = n; renderDeviceSelects(); renderPreview(); });
chooser('setupShotPresets', (n) => { state.shotCount = n; el('setupShotCustom').value = ''; renderPreview(); });

el('setupShotCustomBtn').addEventListener('click', () => {
  audio.click();
  const n = readShotCount(el('setupShotCustom'));
  if (!n) { setStatus(el('setupStatus'), SHOT_COUNT_HINT, 'warn'); return; }
  setStatus(el('setupStatus'), '', '');
  state.shotCount = n;
  document.querySelectorAll('#setupShotPresets button').forEach((x) => x.classList.remove('on'));
  renderPreview();
});

document.querySelectorAll('#setupModeSeg button').forEach((b) => {
  b.addEventListener('click', () => {
    audio.click();
    document.querySelectorAll('#setupModeSeg button').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    state.detectionMode = b.dataset.m;
    renderPreview();
  });
});

document.querySelectorAll('#setupCamProfileSeg button').forEach((b) => {
  b.addEventListener('click', () => {
    audio.click();
    document.querySelectorAll('#setupCamProfileSeg button').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    state.cameraProfile = b.dataset.p;
    renderProfileHint();
    renderPreview();
  });
});

// Kameras apraksts abās valodās: LV avotu glabā dataset, tulkojumu izvēlas i18n.
function renderProfileHint() {
  const prof = CAMERA_PROFILES[state.cameraProfile];
  const hint = el('camProfileHint');
  if (!prof || !hint) return;
  hint.dataset.i18n = state.cameraProfile === 'ir' ? 'camtype_hint_ir' : 'camtype_hint';
  hint.dataset.lvText = prof.hint || '';
  hint.textContent = window.DRYRAY_I18N ? window.DRYRAY_I18N.text(hint.dataset.i18n, hint.dataset.lvText) : hint.dataset.lvText;
}

async function enumerateCameras() {
  setStatus(el('setupStatus'), 'Pieprasa kameras atļauju…', '');
  const allowed = await primePermissions();
  state.devices = (await listVideoInputs()).filter((d) => d.deviceId);
  renderDeviceSelects();
  const n = state.devices.length;
  if (!allowed) setStatus(el('setupStatus'), 'Kamera nav pieejama. Pārbaudi savienojumu un pārlūka atļauju.', 'bad');
  else setStatus(el('setupStatus'), n ? `Atrastas ${n} kameras` : 'Kameras nav atrastas', n ? 'ok' : 'warn');
  renderPreview();
}

el('enumBtn').addEventListener('click', () => { audio.click(); enumerateCameras(); });

// Pievienota vai atvienota USB kamera: atjauno sarakstu, ja atļauja jau dota.
if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
  navigator.mediaDevices.addEventListener('devicechange', async () => {
    if (session || !state.devices.length) return;
    state.devices = (await listVideoInputs()).filter((d) => d.deviceId);
    renderDeviceSelects();
    renderPreview();
  });
}

function renderDeviceSelects() {
  const wrap = el('deviceSelects');
  const wanted = collectDeviceIds();
  wrap.innerHTML = '';
  for (let i = 0; i < state.cameraCount; i++) {
    const row = document.createElement('label');
    row.className = 'device-row';
    const span = document.createElement('span');
    span.textContent = `Kamera ${i + 1}`;
    const sel = document.createElement('select');
    sel.dataset.slot = String(i);
    if (!state.devices.length) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Noklusējuma kamera';
      sel.appendChild(opt);
    } else {
      state.devices.forEach((d, idx) => {
        const opt = document.createElement('option');
        opt.value = d.deviceId;
        opt.textContent = d.label;
        sel.appendChild(opt);
        if (idx === i) opt.selected = true;
      });
      // Iepriekšējā izvēle ir svarīgāka par secību, ja šī kamera joprojām ir pievienota.
      if (state.devices.some((d) => d.deviceId === wanted[i])) sel.value = wanted[i];
    }
    sel.addEventListener('change', () => { audio.click(); renderPreview(); });
    row.appendChild(span);
    row.appendChild(sel);
    wrap.appendChild(row);
  }
}

function collectDeviceIds() {
  // Kamēr kameru saraksts nav nolasīts, paliek spēkā saglabātā izvēle.
  const ids = (state.deviceIds || []).slice(0, 4);
  document.querySelectorAll('#deviceSelects select').forEach((sel) => {
    if (sel.value) ids[Number(sel.dataset.slot)] = sel.value;
  });
  return Array.from(ids, (id) => id || null);
}

function renderPreview() {
  const ids = collectDeviceIds();
  state.deviceIds = ids;
  persist();
  const wrap = el('assignPreview');
  wrap.innerHTML = '';

  const slots = assignCameraSlots(state.shooterCount, state.cameraCount);
  const targets = assignTargets(slots.map((s) => ids[s] || `slot-${s}`), TARGET_CONFIG.targets.length);

  for (let i = 0; i < state.shooterCount; i++) {
    const camIndex = slots[i];
    const target = TARGET_CONFIG.targets[targets[i]];
    const idStr = Object.values(target.ids).join('/');
    const dev = state.devices.find((d) => d.deviceId === ids[camIndex]);
    const camLabel = dev ? dev.label : `Kamera ${camIndex + 1}`;

    const item = document.createElement('div');
    item.className = 'assign-item';
    item.innerHTML = `<span class="ai-badge">${i + 1}</span>
      <div><b>Šāvējs ${i + 1}</b><div class="ai-sub"></div></div>
      <div class="ai-target"><span class="ai-name">${target.name}</span><div class="ai-ids">ID ${idStr}</div></div>`;
    // Kameras nosaukums nāk no ierīces, tāpēc to liek kā tekstu, nevis HTML.
    item.querySelector('.ai-sub').textContent = camLabel.length > 26 ? camLabel.slice(0, 24) + '…' : camLabel;
    wrap.appendChild(item);
  }
}

el('launchBtn').addEventListener('click', async () => {
  if (launching) return;
  launching = true;
  try {
    await launch();
  } finally {
    launching = false;
  }
});

let launching = false;

async function launch() {
  audio.resume();
  audio.click();
  // Vairākām kamerām vajag konkrētas ierīces, citādi visas vietas atvērtu vienu un to pašu.
  if (state.cameraCount > 1 && !state.devices.length) await enumerateCameras();
  state.deviceIds = collectDeviceIds();
  persist();

  const setup = {
    shooterCount: state.shooterCount,
    cameraCount: state.cameraCount,
    deviceIds: state.deviceIds,
    shotCount: state.shotCount,
    detectionMode: state.detectionMode,
    cameraProfile: state.cameraProfile
  };

  el('setup').classList.add('hidden');
  el('app').classList.remove('hidden');
  setStatus(el('appStatus'), 'Startē kameras…', '');

  const current = new Session(setup);
  session = current;
  applySavedPanel(current);
  // Saskaņo treniņa ekrāna šāvienu skaita izvēli ar iestatīto.
  if (TARGET_CONFIG.shotPresets.includes(state.shotCount)) {
    highlightShotPreset(state.shotCount);
    el('shotCustom').value = '';
  } else {
    highlightShotPreset(-1);
    el('shotCustom').value = state.shotCount;
  }

  try {
    const started = await current.start();
    if (!started || session !== current) return; // lietotājs jau atgriezies izvēlnē
    syncPanelToSettings(current.settings);
  } catch (e) {
    console.error(e);
    if (session === current) setStatus(el('appStatus'), 'Kļūda: ' + (e.message || e), 'bad');
  }
}

// Saglabātie slīdņi attiecas uz to pašu kameras tipu. IR krāsa vienmēr paliek „Jebkura”.
function applySavedPanel(s) {
  const p = saved.panel[s.cameraProfile];
  const t = s.settings;
  if (p.colorMode && s.cameraProfile !== 'ir') t.colorMode = p.colorMode;
  if (p.irChannel) t.irChannel = p.irChannel;
  if (p.threshold != null) t.threshold = p.threshold;
  if (p.refractory != null) t.refractory = p.refractory;
  if (p.cameraExposure != null) t.cameraExposure = p.cameraExposure;
  if (p.glareArea != null) t.glareAreaLimit = p.glareArea / 100;
  if (p.glareContrast != null) t.glareContrastMin = p.glareContrast;
  if (p.spotSize != null) t.spotSizeMax = p.spotSize / 100;
  t.showGuides = saved.ui.guides ?? true;
}

// Atspoguļo sesijas FAKTISKOS iestatījumus (ieskaitot IR profila pārrakstījumus)
// iestatījumu paneļa slīdņos, lai redzamās vērtības sakrīt ar dzinēja izmantotajām.
function syncPanelToSettings(s) {
  if (!s) return;
  const set = (rangeId, valId, val) => {
    const r = el(rangeId), vEl = el(valId);
    if (r) r.value = val;
    if (vEl) vEl.textContent = val;
  };
  set('thr', 'thrV', Math.round(s.threshold));
  set('ref', 'refV', Math.round(s.refractory));
  set('exposure', 'expV', Math.round(s.cameraExposure));
  set('glareArea', 'glareAreaV', Math.round((s.glareAreaLimit ?? 0.14) * 100));
  set('glareContrast', 'glareCtrV', Math.round(s.glareContrastMin ?? 22));
  set('spotSize', 'spotSizeV', Math.round((s.spotSizeMax ?? 0.18) * 100));
  document.querySelectorAll('#colorSeg button').forEach((b) => {
    b.classList.toggle('on', b.dataset.c === s.colorMode);
  });
  // IR režīmā krāsas izvēle nav lietojama (monohroms) — atspējo pogas vizuāli.
  const ir = s.cameraProfile === 'ir';
  document.querySelectorAll('#colorSeg button').forEach((b) => {
    b.disabled = ir && b.dataset.c !== 'any';
    b.style.opacity = (ir && b.dataset.c !== 'any') ? '0.4' : '';
  });
  // IR kanāla seg atspoguļo iestatījumu; web režīmā tas nav lietojams — pieklusinām.
  document.querySelectorAll('#irChannelSeg button').forEach((b) => {
    b.classList.toggle('on', b.dataset.ch === (s.irChannel || 'auto'));
    b.disabled = !ir;
    b.style.opacity = ir ? '' : '0.4';
  });
  const irSeg = document.getElementById('irChannelSeg');
  if (irSeg) irSeg.title = ir ? '' : 'Pieejams tikai IR / Global shutter kameras režīmā';
}

function bindRange(rangeId, valueId, onChange) {
  const r = el(rangeId);
  const v = el(valueId);
  if (!r || !v) return; // vadīkla nav HTML lapā — izlaižam, neavarējam visu lietotni
  const update = () => { v.textContent = r.value; onChange(Number(r.value)); };
  r.addEventListener('input', update);
}

function highlightShotPreset(n) {
  document.querySelectorAll('#shotPresets button').forEach((b) => {
    b.classList.toggle('on', Number(b.dataset.n) === n);
  });
}

// Globālās treniņa ekrāna vadības — pieslēdz vienu reizi, darbojas ar aktīvo sesiju.
function wireGlobalControls() {
  el('startAllBtn').addEventListener('click', () => { audio.click(); session && session.startAll(); });
  const stopAllBtn = el('stopAllBtn');
  if (stopAllBtn) stopAllBtn.addEventListener('click', () => { audio.click(); session && session.stopAll(); });
  el('pauseAllBtn').addEventListener('click', () => { audio.click(); session && session.togglePauseAll(); });
  el('restartAllBtn').addEventListener('click', () => { audio.click(); session && session.restartAll(); });

  const muteBtn = el('muteBtn');
  muteBtn.addEventListener('click', () => {
    const muted = !audio.muted;
    showMuted(muted);
    persistUi('muted', muted);
    if (!muted) audio.click();
  });
  function showMuted(muted) {
    audio.setMuted(muted);
    muteBtn.textContent = muted ? 'Skaņa: izslēgta' : 'Skaņa: ieslēgta';
    muteBtn.classList.toggle('on', !muted);
  }
  if (saved.ui.muted) showMuted(true);

  bindRange('volume', 'volV', (v) => { audio.setVolume(v / 100); persistUi('volume', v); });
  if (saved.ui.volume != null) {
    el('volume').value = saved.ui.volume;
    el('volV').textContent = saved.ui.volume;
    audio.setVolume(saved.ui.volume / 100);
  }

  document.querySelectorAll('#colorSeg button').forEach((b) => {
    b.addEventListener('click', () => {
      audio.click();
      document.querySelectorAll('#colorSeg button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      session && session.setColorMode(b.dataset.c);
      persistPanel('colorMode', b.dataset.c);
    });
  });

  document.querySelectorAll('#irChannelSeg button').forEach((b) => {
    b.addEventListener('click', () => {
      audio.click();
      document.querySelectorAll('#irChannelSeg button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      session && session.setIrChannel(b.dataset.ch);
      persistPanel('irChannel', b.dataset.ch);
    });
  });

  bindRange('thr', 'thrV', (v) => { if (session) session.setThreshold(v); persistPanel('threshold', v); });
  bindRange('ref', 'refV', (v) => { if (session) session.setRefractory(v); persistPanel('refractory', v); });
  bindRange('exposure', 'expV', (v) => { if (session) session.setCameraExposure(v); persistPanel('cameraExposure', v); });
  bindRange('glareArea', 'glareAreaV', (v) => { if (session) session.setGlareAreaLimit(v); persistPanel('glareArea', v); });
  bindRange('glareContrast', 'glareCtrV', (v) => { if (session) session.setGlareContrastMin(v); persistPanel('glareContrast', v); });
  bindRange('spotSize', 'spotSizeV', (v) => { if (session) session.setSpotSizeMax(v); persistPanel('spotSize', v); });

  // Aizmirst šī kameras tipa slīdņus un atgriež noklusējumu, neaizverot treniņu.
  el('resetPanelBtn').addEventListener('click', () => {
    audio.click();
    if (!session) return;
    saved.panel[session.cameraProfile] = {};
    save(saved);
    session.resetDetectionSettings();
    syncPanelToSettings(session.settings);
    setStatus(el('autoCalibStatus'), 'Atjaunoti noklusējuma iestatījumi.', 'ok');
  });
  function syncCalibToUI(s) {
    if (!s) return;
    const set = (rangeId, valId, val) => {
      const r = el(rangeId), vEl = el(valId);
      if (!r || !vEl) return;
      r.value = val;
      vEl.textContent = val;
    };
    set('exposure', 'expV', s.exposure);
    set('thr', 'thrV', s.threshold);
    set('glareArea', 'glareAreaV', s.glareArea);
    set('glareContrast', 'glareCtrV', s.glareContrast);
    if (s.spotSize != null) set('spotSize', 'spotSizeV', s.spotSize);
    if (s.colorMode) {
      document.querySelectorAll('#colorSeg button').forEach((b) => {
        b.classList.toggle('on', b.dataset.c === s.colorMode);
      });
    }
  }

  el('autoCalibBtn').addEventListener('click', async () => {
    if (!session) return;
    audio.click();
    const btn = el('autoCalibBtn');
    const status = el('autoCalibStatus');
    btn.disabled = true;
    try {
      const current = session;
      const result = await current.autoCalibrateCamera((msg, kind) => setStatus(status, msg, kind));
      if (session === current) syncCalibToUI(result);
    } finally {
      btn.disabled = false;
    }
  });

  const guidesBtn = el('guidesBtn');
  const showGuides = (on) => {
    guidesBtn.classList.toggle('on', on);
    guidesBtn.textContent = on ? 'Kodi: ieslēgti' : 'Kodi: izslēgti';
  };
  if (saved.ui.guides === false) showGuides(false);
  guidesBtn.addEventListener('click', () => {
    audio.click();
    const on = !guidesBtn.classList.contains('on');
    showGuides(on);
    persistUi('guides', on);
    session && session.setShowGuides(on);
  });

  document.querySelectorAll('#shotPresets button').forEach((b) => {
    b.addEventListener('click', () => {
      audio.click();
      const n = Number(b.dataset.n);
      el('shotCustom').value = '';
      highlightShotPreset(n);
      applyShotCount(n);
    });
  });
  el('shotCustomBtn').addEventListener('click', () => {
    audio.click();
    const n = readShotCount(el('shotCustom'));
    if (!n) { setStatus(el('appStatus'), SHOT_COUNT_HINT, 'warn'); return; }
    highlightShotPreset(-1);
    applyShotCount(n);
  });
  // Treniņā mainīto skaitu rāda arī izvēlnē, lai abi ekrāni sakrīt.
  function applyShotCount(n) {
    state.shotCount = n;
    if (session) { session.setShotCount(n); session.refreshStatus(); }
    syncSetupControls();
    persist();
  }

  el('settingsToggle').addEventListener('click', () => {
    audio.click();
    el('settingsPanel').classList.toggle('hidden');
  });

  el('backBtn').addEventListener('click', () => {
    audio.click();
    if (session) { session.teardown(); session = null; }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    el('settingsPanel').classList.add('hidden');
    el('app').classList.add('hidden');
    el('setup').classList.remove('hidden');
  });

  // Klaviatūras saīsnes treniņa ekrānā.
  document.addEventListener('keydown', (e) => {
    if (el('app').classList.contains('hidden')) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; // Ctrl+R jāpaliek pārlūkam
    if (e.code === 'Space' || e.code === 'Enter') {
      if (e.target.closest && e.target.closest('button, a')) return; // fokusētā poga strādā pati
      e.preventDefault();
      session && session.startAll();
    } else if (e.key === 'p' || e.key === 'P') { session && session.togglePauseAll(); }
    else if (e.key === 'r' || e.key === 'R') { session && session.restartAll(); }
  });
}

function openTargets() {
  audio.click();
  window.open('targets/generator.html', '_blank');
}
el('printTargetsBtnSetup').addEventListener('click', openTargets);
el('printTargetsBtn').addEventListener('click', openTargets);

// Izvēlnes pogas atbilstoši (saglabātajam) stāvoklim.
function syncSetupControls() {
  const mark = (sel, attr, value) => document.querySelectorAll(sel).forEach((b) => b.classList.toggle('on', b.dataset[attr] === String(value)));
  mark('#shooterChooser button', 'n', state.shooterCount);
  mark('#cameraChooser button', 'n', state.cameraCount);
  mark('#setupShotPresets button', 'n', state.shotCount);
  mark('#setupModeSeg button', 'm', state.detectionMode);
  mark('#setupCamProfileSeg button', 'p', state.cameraProfile);
  el('setupShotCustom').value = TARGET_CONFIG.shotPresets.includes(state.shotCount) ? '' : state.shotCount;
}

// Sākotnējā attēlošana.
wireGlobalControls();
el('appVersion').textContent = `v${APP_VERSION}`;
syncSetupControls();
renderProfileHint();
renderDeviceSelects();
renderPreview();