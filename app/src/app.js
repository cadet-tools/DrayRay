import { TARGET_CONFIG, CAMERA_PROFILES } from './config.js';
import { el, setStatus } from './dom.js';
import { listVideoInputs, primePermissions } from './camera.js';
import { audio } from './audio.js';
import { Session } from './session.js';

const state = {
  shooterCount: 2,
  cameraCount: 1,
  shotCount: TARGET_CONFIG.defaultShotCount,
  detectionMode: 'auto',
  cameraProfile: TARGET_CONFIG.defaultCameraProfile || 'webcam',
  devices: [],
  deviceIds: []
};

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
  const n = Math.max(1, Math.round(Number(el('setupShotCustom').value) || 0));
  if (!n) return;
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
    const prof = CAMERA_PROFILES[state.cameraProfile];
    const hint = el('camProfileHint');
    if (prof && hint) hint.textContent = prof.hint || '';
    renderPreview();
  });
});

el('enumBtn').addEventListener('click', async () => {
  audio.click();
  setStatus(el('setupStatus'), 'Pieprasa kameras atļauju…', '');
  await primePermissions();
  state.devices = await listVideoInputs();
  renderDeviceSelects();
  setStatus(el('setupStatus'),
    state.devices.length ? `Atrastas ${state.devices.length} kameras` : 'Kameras nav atrastas',
    state.devices.length ? 'ok' : 'warn');
  renderPreview();
});

function renderDeviceSelects() {
  const wrap = el('deviceSelects');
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
        if (idx === i) opt.selected = true;
        sel.appendChild(opt);
      });
    }
    sel.addEventListener('change', () => { audio.click(); renderPreview(); });
    row.appendChild(span);
    row.appendChild(sel);
    wrap.appendChild(row);
  }
}

function collectDeviceIds() {
  const ids = [];
  document.querySelectorAll('#deviceSelects select').forEach((sel) => {
    ids[Number(sel.dataset.slot)] = sel.value || null;
  });
  return ids;
}

function renderPreview() {
  const ids = collectDeviceIds();
  const perCam = Math.ceil(state.shooterCount / state.cameraCount);
  const wrap = el('assignPreview');
  wrap.innerHTML = '';

  const camCounts = {};

  for (let i = 0; i < state.shooterCount; i++) {
    const camIndex = Math.min(state.cameraCount - 1, Math.floor(i / perCam));
    const pos = (camCounts[camIndex] = (camCounts[camIndex] || 0) + 1); // 1-based vieta kamerā
    const target = TARGET_CONFIG.targets[(pos - 1) % TARGET_CONFIG.targets.length];
    const idStr = Object.values(target.ids).join('/');
    const dev = state.devices.find((d) => d.deviceId === ids[camIndex]);
    const camLabel = dev ? dev.label : `Kamera ${camIndex + 1}`;

    const item = document.createElement('div');
    item.className = 'assign-item';
    item.innerHTML = `<span class="ai-badge">${i + 1}</span>
      <div><b>Šāvējs ${i + 1}</b><div class="ai-sub">${camLabel.length > 26 ? camLabel.slice(0, 24) + '…' : camLabel}</div></div>
      <div class="ai-target">${target.name}<div class="ai-ids">ID ${idStr}</div></div>`;
    wrap.appendChild(item);
  }
}

el('launchBtn').addEventListener('click', async () => {
  audio.resume();
  audio.click();
  state.deviceIds = collectDeviceIds();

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

  session = new Session(setup);
  // Saskaņo treniņa ekrāna šāvienu skaita izvēli ar iestatīto.
  if (TARGET_CONFIG.shotPresets.includes(state.shotCount)) {
    highlightShotPreset(state.shotCount);
    el('shotCustom').value = '';
  } else {
    highlightShotPreset(-1);
    el('shotCustom').value = state.shotCount;
  }

  try {
    await session.start();
    syncPanelToSettings(session.settings);
    setStatus(el('appStatus'), 'Gatavs. Kalibrē mērķus un spied „Sākt”.', 'ok');
  } catch (e) {
    setStatus(el('appStatus'), 'Kļūda: ' + (e.message || e), 'bad');
  }
});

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
  el('restartAllBtn').addEventListener('click', () => { audio.click(); session && session.restartAll(); });

  const muteBtn = el('muteBtn');
  muteBtn.addEventListener('click', () => {
    const muted = !audio.muted;
    audio.setMuted(muted);
    muteBtn.textContent = muted ? 'Skaņa: izslēgta' : 'Skaņa: ieslēgta';
    muteBtn.classList.toggle('on', !muted);
    if (!muted) audio.click();
  });

  bindRange('volume', 'volV', (v) => audio.setVolume(v / 100));

  document.querySelectorAll('#colorSeg button').forEach((b) => {
    b.addEventListener('click', () => {
      audio.click();
      document.querySelectorAll('#colorSeg button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      session && session.setColorMode(b.dataset.c);
    });
  });

  document.querySelectorAll('#irChannelSeg button').forEach((b) => {
    b.addEventListener('click', () => {
      audio.click();
      document.querySelectorAll('#irChannelSeg button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      session && session.setIrChannel(b.dataset.ch);
    });
  });

  bindRange('thr', 'thrV', (v) => session && session.setThreshold(v));
  bindRange('ref', 'refV', (v) => session && session.setRefractory(v));
  bindRange('exposure', 'expV', (v) => session && session.setCameraExposure(v));
  bindRange('glareArea', 'glareAreaV', (v) => session && session.setGlareAreaLimit(v));
  bindRange('glareContrast', 'glareCtrV', (v) => session && session.setGlareContrastMin(v));
  bindRange('spotSize', 'spotSizeV', (v) => session && session.setSpotSizeMax(v));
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
      const result = await session.autoCalibrateCamera((msg, kind) => setStatus(status, msg, kind));
      syncCalibToUI(result);
    } finally {
      btn.disabled = false;
    }
  });

  const guidesBtn = el('guidesBtn');
  guidesBtn.addEventListener('click', () => {
    audio.click();
    const on = !guidesBtn.classList.contains('on');
    guidesBtn.classList.toggle('on', on);
    guidesBtn.textContent = on ? 'Kodi: ieslēgti' : 'Kodi: izslēgti';
    session && session.setShowGuides(on);
  });

  document.querySelectorAll('#shotPresets button').forEach((b) => {
    b.addEventListener('click', () => {
      audio.click();
      const n = Number(b.dataset.n);
      el('shotCustom').value = '';
      highlightShotPreset(n);
      session && session.setShotCount(n);
    });
  });
  el('shotCustomBtn').addEventListener('click', () => {
    audio.click();
    const n = Math.max(1, Math.round(Number(el('shotCustom').value) || 0));
    if (!n) return;
    highlightShotPreset(-1);
    session && session.setShotCount(n);
  });

  el('settingsToggle').addEventListener('click', () => {
    audio.click();
    el('settingsPanel').classList.toggle('hidden');
  });

  el('backBtn').addEventListener('click', () => {
    audio.click();
    if (session) { session.teardown(); session = null; }
    el('app').classList.add('hidden');
    el('setup').classList.remove('hidden');
  });

  // Klaviatūras saīsnes treniņa ekrānā.
  document.addEventListener('keydown', (e) => {
    if (el('app').classList.contains('hidden')) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); session && session.startAll(); }
    else if (e.key === 'r' || e.key === 'R') { session && session.restartAll(); }
  });
}

function openTargets() {
  audio.click();
  window.open('targets/generator.html', '_blank');
}
el('printTargetsBtnSetup').addEventListener('click', openTargets);
el('printTargetsBtn').addEventListener('click', openTargets);

// Sākotnējā attēlošana.
wireGlobalControls();
renderDeviceSelects();
renderPreview();