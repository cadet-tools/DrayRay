// Sākuma ekrāns: šūnu gredzens izvēlas soli, blakus panelis rāda šī soļa iestatījumus.
import { TARGET_CONFIG } from './config.js';
import { el, markChoice, onChoice } from './dom.js';
import { setStatus } from './ui.js';
import { t, put, putRaw, putAttr, onLang } from './i18n.js';
import { cameraSupported, listVideoInputs, primePermissions } from './camera.js';
import { audio } from './audio.js';
import { assignCameraSlots, assignTargets, usedCameraCount } from './assign.js';
import { cleanName, NAME_MAX } from './storage.js';
import { SHOOTER_COLORS } from './shooter.js';

const STEPS = ['shooters', 'shots', 'mode', 'cameras'];

// Šāvienu skaits no lauka: 1–100 vai null, ja ievade nav derīga.
export function readShotCount(input, errorNode) {
  const n = Number(input.value);
  const ok = input.value.trim() !== '' && Number.isInteger(n) && n >= 1 && n <= 100;
  input.setAttribute('aria-invalid', String(!ok));
  errorNode.classList.toggle('hidden', ok);
  return ok ? n : null;
}

export function clearShotError(input, errorNode) {
  input.removeAttribute('aria-invalid');
  errorNode.classList.add('hidden');
}

export function bindShotInput(inputId, buttonId, errorId, onPick) {
  const input = el(inputId);
  const apply = () => {
    audio.click();
    const n = readShotCount(input, el(errorId));
    if (n) onPick(n);
  };
  el(buttonId).addEventListener('click', apply);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
}

export class Menu {
  // state: kopīgais iestatījumu objekts; onChange: saglabāt izvēles.
  constructor(state, onChange) {
    this.state = state;
    this.onChange = onChange;
    this.step = 'shooters';

    document.querySelectorAll('[data-cell]').forEach((b) => {
      b.addEventListener('click', () => { audio.click(); this.open(b.dataset.cell, true); });
    });
    el('nextBtn').addEventListener('click', () => {
      audio.click();
      this.open(STEPS[STEPS.indexOf(this.step) + 1], true);
    });

    const pick = (id, attr, key, cast = Number) => onChoice(id, attr, (v) => {
      audio.click();
      state[key] = cast(v);
      this.sync();
    });
    pick('shooterChooser', 'n', 'shooterCount');
    pick('cameraChooser', 'n', 'cameraCount');
    pick('setupShotPresets', 'n', 'shotCount');
    pick('setupModeSeg', 'm', 'detectionMode', String);
    pick('setupCamProfileSeg', 'p', 'cameraProfile', String);
    bindShotInput('setupShotCustom', 'setupShotCustomBtn', 'setupShotError', (n) => { state.shotCount = n; this.sync(); });
    el('enumBtn').addEventListener('click', () => { audio.click(); this.findCameras(); });

    this._buildNames();
    this.open('shooters');
    this.sync();
    onLang(() => this.sync());

    // Pievienota vai atvienota USB kamera: atjauno sarakstu, ja atļauja jau dota.
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', async () => {
        if (!state.devices.length) return;
        state.devices = (await listVideoInputs()).filter((d) => d.deviceId);
        this.sync();
      });
    }
  }

  open(step, focus = false) {
    this.step = step;
    document.querySelectorAll('[data-cell]').forEach((b) => {
      const on = b.dataset.cell === step;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-pane]').forEach((p) => p.classList.toggle('hidden', p.dataset.pane !== step));
    const i = STEPS.indexOf(step);
    el('detailNo').textContent = String(i + 1);
    put(el('detailTitle'), `cell.${step}`);
    const next = STEPS[i + 1];
    el('nextBtn').classList.toggle('hidden', !next);
    this._renderNext();
    if (!focus) return;
    const detail = el('detail');
    detail.focus({ preventScroll: true });
    // Mazā ekrānā panelis ir zem šūnām.
    if (detail.getBoundingClientRect().bottom > window.innerHeight) detail.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }

  _renderNext() {
    const next = STEPS[STEPS.indexOf(this.step) + 1];
    if (next) put(el('nextLabel'), 'setup.next', { name: t(`cell.${next}`) });
  }

  // Viss sākuma ekrāns atbilstoši stāvoklim.
  sync() {
    const s = this.state;
    markChoice(el('shooterChooser'), 'n', s.shooterCount);
    markChoice(el('cameraChooser'), 'n', s.cameraCount);
    markChoice(el('setupShotPresets'), 'n', s.shotCount);
    markChoice(el('setupModeSeg'), 'm', s.detectionMode);
    markChoice(el('setupCamProfileSeg'), 'p', s.cameraProfile);
    el('setupShotCustom').value = TARGET_CONFIG.shotPresets.includes(s.shotCount) ? '' : s.shotCount;
    clearShotError(el('setupShotCustom'), el('setupShotError'));

    const cur = (k) => document.querySelector(`[data-cur="${k}"]`);
    putRaw(cur('shooters'), String(s.shooterCount));
    putRaw(cur('shots'), String(s.shotCount));
    put(cur('mode'), s.detectionMode === 'auto' ? 'common.auto' : 'common.manual');
    putRaw(cur('cameras'), `${s.cameraCount} · ${t(s.cameraProfile === 'ir' ? 'cams.irShort' : 'cams.webShort')}`);

    put(el('modeHint'), s.detectionMode === 'auto' ? 'mode.hintAuto' : 'mode.hintManual');
    put(el('camProfileHint'), s.cameraProfile === 'ir' ? 'cams.hintIr' : 'cams.hintWebcam');
    const used = usedCameraCount(s.shooterCount, s.cameraCount);
    if (used < s.cameraCount) put(el('camCountHint'), 'cams.unused', { n: used });
    else put(el('camCountHint'), 'cams.hintCount');

    this.nameInputs.forEach((row, i) => row.classList.toggle('hidden', i >= s.shooterCount));
    this._renderNext();
    this._renderDevices();
    this._renderRoster();
    this.onChange();
  }

  _buildNames() {
    this.nameInputs = SHOOTER_COLORS.map((color, i) => {
      const row = document.createElement('label');
      row.className = 'name-row';
      row.style.setProperty('--sh', color);
      row.innerHTML = `<span class="badge">${i + 1}</span><input type="text" maxlength="${NAME_MAX}" autocomplete="off" spellcheck="false">`;
      const input = row.querySelector('input');
      input.value = this.state.names[i] || '';
      putAttr(input, 'placeholder', 'person.n', { n: i + 1 });
      putAttr(input, 'aria-label', 'shooters.nameLabel', { n: i + 1 });
      input.addEventListener('input', () => {
        this.state.names[i] = cleanName(input.value);
        this._renderRoster();
        this.onChange();
      });
      input.addEventListener('blur', () => { input.value = this.state.names[i] || ''; });
      el('nameInputs').appendChild(row);
      return row;
    });
  }

  async findCameras() {
    const s = this.state;
    setStatus(el('setupStatus'), 'cams.asking');
    const allowed = await primePermissions();
    s.devices = (await listVideoInputs()).filter((d) => d.deviceId);
    const n = s.devices.length;
    if (!cameraSupported()) setStatus(el('setupStatus'), 'cam.insecure', 'bad');
    else if (!allowed) setStatus(el('setupStatus'), 'cams.denied', 'bad');
    else if (!n) setStatus(el('setupStatus'), 'cams.none', 'warn');
    else setStatus(el('setupStatus'), 'cams.found', 'ok', { n });
    this.sync();
  }

  _renderDevices() {
    const s = this.state;
    const wrap = el('deviceSelects');
    wrap.innerHTML = '';
    if (!s.devices.length) return; // izvēlēties vēl nav no kā
    for (let i = 0; i < s.cameraCount; i++) {
      const row = document.createElement('label');
      row.className = 'device-row';
      const span = document.createElement('span');
      put(span, 'camera.n', { n: i + 1 });
      const sel = document.createElement('select');
      sel.dataset.slot = String(i);
      s.devices.forEach((d) => sel.add(new Option(d.label, d.deviceId)));
      // Iepriekšējā izvēle ir svarīgāka par secību, ja šī kamera joprojām ir pievienota.
      const known = s.devices.some((d) => d.deviceId === s.deviceIds[i]);
      // Telefonā saraksta pirmā parasti ir priekšējā kamera, bet mērķi redz aizmugurējā.
      const rear = i === 0 && window.matchMedia('(pointer:coarse)').matches && s.devices.find((d) => /back|rear|environment|aizmug/i.test(d.label));
      const pick = known ? s.deviceIds[i] : (rear || s.devices[i] || s.devices[0]).deviceId;
      sel.value = pick;
      s.deviceIds[i] = pick;
      sel.addEventListener('change', () => {
        audio.click();
        s.deviceIds[i] = sel.value;
        this._renderRoster();
        this.onChange();
      });
      row.append(span, sel);
      wrap.appendChild(row);
    }
  }

  // Kas ar kuru kameru un mērķi šaus. Tas pats aprēķins, ko lieto treniņš.
  _renderRoster() {
    const s = this.state;
    const slots = assignCameraSlots(s.shooterCount, s.cameraCount);
    const targets = assignTargets(slots.map((x) => s.deviceIds[x] || `slot-${x}`), TARGET_CONFIG.targets.length);
    el('assignPreview').replaceChildren(...slots.map((slot, i) => {
      const item = document.createElement('li');
      item.className = 'assign-item';
      item.style.setProperty('--sh', SHOOTER_COLORS[i]);
      item.innerHTML = `<span class="badge">${i + 1}</span><b></b><span class="ai-sub"><span class="ai-target"></span> · <span class="ai-cam"></span></span>`;
      const dev = s.devices.find((d) => d.deviceId === s.deviceIds[slot]);
      // Vārds un kameras nosaukums ir ārējs teksts, tāpēc nekad ne HTML.
      if (s.names[i]) putRaw(item.querySelector('b'), s.names[i]); else put(item.querySelector('b'), 'person.n', { n: i + 1 });
      put(item.querySelector('.ai-target'), 'target.n', { n: targets[i] + 1 });
      if (dev) putRaw(item.querySelector('.ai-cam'), dev.label); else put(item.querySelector('.ai-cam'), 'camera.n', { n: slot + 1 });
      return item;
    }));
  }
}
