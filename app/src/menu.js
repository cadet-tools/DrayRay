// Sagatavošana: nodarbība pa īsiem posmiem (vingrinājums, pozīcijas, aprīkojums, anketa, drošība, dalībnieki)
// un tās pašas izvēles kā atsevišķas lapas
// „Dalībnieki”, „Aprīkojums” un „Drošība”.
import { TARGET_CONFIG } from './config.js';
import { el, markChoice, onChoice } from './dom.js';
import { setStatus } from './ui.js';
import { t, put, putRaw, putAttr, onLang } from './i18n.js';
import { cameraSupported, listVideoInputs, primePermissions } from './camera.js';
import { audio } from './audio.js';
import { assignCameraSlots, assignTargets, usedCameraCount } from './assign.js';
import { cleanName, isFullName, NAME_MAX } from './storage.js';
import { SHOOTER_COLORS } from './shooter.js';
import { byShots, exercise } from './exercises.js';
import { groupPanel } from './flow/groups.js';
import { registrationPanel } from './flow/register.js';
import { loadPeople } from './data/people.js';
import { countText } from './plan/model.js';
import { BASE_TARGETS } from './targets/codes.js';
import { MIX_ID, laneTargets, windowsOf } from './drills/mix.js';
import { fillType, setCameraType, typeSelect } from './cameraTypes.js';

export const STEPS = ['exercise', 'shooters', 'equip', 'form', 'safety', 'list'];
const HEADINGS = { exercise: 'prep.qExercise', shooters: 'prep.qShooters', equip: 'prep.qEquip', form: 'prep.qForm', safety: 'prep.qSafety', list: 'prep.qList' };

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
  // onStep(solis): vednī pāriet uz citu soli; onSafetyChange: apstiprinājumi mainījušies.
  constructor(state, onChange, { onStep, onSafetyChange }) {
    this.state = state;
    this.onChange = onChange;
    this.onSafetyChange = onSafetyChange;
    this.step = 'exercise';
    this.wizard = true;

    el('nextBtn').addEventListener('click', () => {
      audio.click();
      onStep(STEPS[STEPS.indexOf(this.step) + 1]);
    });
    el('prepBack').addEventListener('click', () => {
      audio.click();
      onStep(STEPS[STEPS.indexOf(this.step) - 1]);
    });
    el('prepSteps').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-step]');
      if (b) { audio.click(); onStep(b.dataset.step); }
    });
    // Kopsavilkuma rinda un saites uz posmu (pēdējā posmā un lapā „Dalībnieki”).
    el('prep').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-goto]');
      if (b) { audio.click(); onStep(b.dataset.goto); }
    });
    el('safetyChecks').addEventListener('change', () => { this.sync(); this.onSafetyChange(); });

    const pick = (id, attr, key, cast = Number) => onChoice(id, attr, (v) => {
      audio.click();
      state[key] = cast(v);
      this.sync();
    });
    const fillNames = this.fillNames = (names) => {
      names.forEach((n, i) => {
        state.names[i] = cleanName(n);
        this.nameInputs[i].querySelector('input').value = state.names[i];
      });
      if (names.length) state.shooterCount = names.length;
      this.sync();
    };
    this.groups = groupPanel({ state, onNames: fillNames });
    this.registration = registrationPanel({ onNames: fillNames, shiftSize: () => this.shiftSize, onChange: () => this._renderSteps() });
    // Maiņas lielums ir vadītāja izvēle; nepilna pēdējā maiņa to nemaina.
    this.shiftSize = state.shooterCount;
    onChoice('shooterChooser', 'n', (v) => { audio.click(); this.setPositions(Number(v)); this.sync(); });
    pick('cameraChooser', 'n', 'cameraCount');
    // Jauna noteikšanas vai pozīciju izvēle atceļ logos agrāk mainīto.
    el('setupModeSeg').addEventListener('click', () => { state.windowModes = []; this.onChange(); });
    for (const id of ['shooterChooser', 'cameraChooser']) el(id).addEventListener('click', () => { this.forgetWindows(); this.onChange(); });
    onChoice('setupShotPresets', 'n', (v) => { audio.click(); this.setShots(Number(v)); });
    pick('setupModeSeg', 'm', 'detectionMode', String);
    pick('setupCamProfileSeg', 'p', 'cameraProfile', String);
    bindShotInput('setupShotCustom', 'setupShotCustomBtn', 'setupShotError', (n) => this.setShots(n));
    el('enumBtn').addEventListener('click', () => { audio.click(); this.findCameras(); });

    this._buildNames();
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

  setPositions(n) { this.state.shooterCount = n; this.shiftSize = n; }

  // Citam pozīciju vai kameru skaitam logos agrāk mainītais vairs neder.
  forgetWindows() {
    for (const key of ['windowTargets', 'windowCameras', 'windowAround', 'windowView', 'windowZones', 'windowMasks', 'windowMasksOn', 'windowExtra', 'windowPerTarget', 'windowZoom', 'windowLaser']) this.state[key] = [];
  }

  // Jauktajā vingrinājumā dalībniekam vajag vairākus mērķus; tos iedala programma. Vadītāja paša mainītos neaiztiek,
  // un, izvēloties citu vingrinājumu, katram atkal ir viens mērķis. before: vingrinājums līdz šim.
  fitMix(before, link) {
    const { state } = this;
    if (state.exercise !== MIX_ID) { if (before === MIX_ID) this.forgetWindows(); return; }
    if (!link?.mix || (before === MIX_ID && state.windowExtra?.some((x) => x?.length))) return;
    const lanes = laneTargets(windowsOf(link.mix).sheets.length, state.shooterCount);
    this.forgetWindows();
    state.windowTargets = lanes.map((x) => x[0]);
    state.windowExtra = lanes.map((x) => x.slice(1));
  }

  // Vingrinājums ar tā šāvienu skaitu; „savs skaits” ņem scenārijā ierakstīto.
  setExercise(s) {
    this.state.exercise = s.exercise;
    const own = exercise(s.exercise).shots;
    if (own === null) this.state.shotCount = s.shots; else if (Number.isFinite(own)) this.state.shotCount = own;
  }

  // Studio scenārija izvēles sagatavošanā. Loga iestatījumus atmet tikai tad, ja mainās tas, no kā tie atkarīgi.
  applyScenario(s) {
    const { state } = this;
    this.setExercise(s);
    state.distance = s.distance;
    if (state.shooterCount !== s.positions) { this.setPositions(s.positions); this.forgetWindows(); }
    if (state.detectionMode !== s.detection) { state.detectionMode = s.detection; state.windowModes = []; }
    this.sync();
  }

  setShots(n) {
    this.state.shotCount = n;
    this.state.exercise = byShots(n);
    this.sync();
  }

  get safetyDone() { return [...el('safetyChecks').querySelectorAll('input')].every((x) => x.checked); }
  get safetyCount() { return [...el('safetyChecks').querySelectorAll('input')].filter((x) => x.checked).length; }
  resetSafety() {
    el('safetyChecks').querySelectorAll('input').forEach((x) => { x.checked = false; });
    this.sync();
  }

  // wizard: rāda soļu joslu un „Tālāk”; citādi tikai šo vienu lapu.
  open(step, wizard = true) {
    this.step = step;
    this.wizard = wizard;
    el('prep').classList.toggle('single', !wizard);
    document.querySelectorAll('[data-pane]').forEach((p) => p.classList.toggle('hidden', p.dataset.pane !== step));
    put(el('detailTitle'), HEADINGS[step]);
    this.sync();
  }

  _summaries() {
    const s = this.state;
    const data = loadPeople();
    const present = data.list.filter((p) => !p.past && !p.left).length;
    return {
      exercise: this._exerciseName(),
      shooters: t('prep.lanes', { n: s.shooterCount }),
      equip: `${s.cameraCount} · ${t(s.cameraProfile === 'ir' ? 'cams.irShort' : 'cams.webShort')}`,
      form: data.options.register ? data.group || t('prep.noGroup') : t('prep.noForm'),
      safety: t('prep.confirmed', { n: this.safetyCount, of: 4 }),
      list: t('prep.people', { n: data.options.register ? present : s.names.slice(0, s.shooterCount).filter(Boolean).length })
    };
  }

  _renderSteps() {
    const sub = this._summaries();
    el('prepSteps').replaceChildren(...STEPS.map((step, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.step = step;
      if (step === this.step) { b.className = 'on'; b.setAttribute('aria-current', 'step'); }
      const no = document.createElement('span'); no.className = 'step-no'; no.textContent = i + 1;
      const name = document.createElement('b'); name.textContent = this._stepName(step);
      const small = document.createElement('small'); small.textContent = sub[step];
      if (step === 'safety' && !this.safetyDone) small.className = 'pending';
      b.append(no, name, small);
      return b;
    }));
    // Pēdējā posmā viss izvēlētais vienuviet, lai neko nepalaiž garām; katra rinda ved uz savu posmu.
    el('prepSummary').replaceChildren(...STEPS.slice(0, -1).map((step) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.goto = step;
      const name = document.createElement('span'); name.textContent = this._stepName(step);
      const value = document.createElement('b'); value.textContent = sub[step];
      if (step === 'safety' && !this.safetyDone) value.className = 'pending';
      b.append(name, value);
      const li = document.createElement('li');
      li.append(b);
      return li;
    }));
  }

  _stepName(step) { return t(step === 'exercise' && this.state.plan?.on ? 'plan.task' : `prep.${step}`); }

  _exerciseName() {
    if (this.state.plan?.on) return countText(this.state.plan.steps.length);
    const ex = exercise(this.state.exercise);
    return t(`ex.${ex.id}`, { n: this.state.shotCount });
  }

  // Viss sagatavošanas saturs atbilstoši stāvoklim.
  sync() {
    const s = this.state;
    markChoice(el('shooterChooser'), 'n', s.shooterCount);
    this.groups.draw();
    this.registration.draw();
    markChoice(el('cameraChooser'), 'n', s.cameraCount);
    markChoice(el('setupShotPresets'), 'n', s.shotCount);
    markChoice(el('setupModeSeg'), 'm', s.detectionMode);
    markChoice(el('setupCamProfileSeg'), 'p', s.cameraProfile);
    el('setupShotCustom').value = TARGET_CONFIG.shotPresets.includes(s.shotCount) ? '' : s.shotCount;
    clearShotError(el('setupShotCustom'), el('setupShotError'));

    put(el('modeHint'), s.detectionMode === 'auto' ? 'mode.hintAuto' : 'mode.hintManual');
    put(el('camProfileHint'), s.cameraProfile === 'ir' ? 'cams.hintIr' : 'cams.hintWebcam');
    const used = usedCameraCount(s.shooterCount, s.cameraCount);
    if (used < s.cameraCount) put(el('camCountHint'), 'cams.unused', { n: used });
    else put(el('camCountHint'), 'cams.hintCount');

    this.nameInputs.forEach((row, i) => row.classList.toggle('hidden', i >= s.shooterCount));

    const i = STEPS.indexOf(this.step);
    const next = STEPS[i + 1];
    this._renderSteps();
    put(el('prepCount'), 'prep.stepOf', { n: i + 1, of: STEPS.length });
    el('prepCount').classList.toggle('hidden', !this.wizard);
    el('prepBack').classList.toggle('hidden', !this.wizard || !i);
    el('nextBtn').classList.toggle('hidden', !this.wizard || !next);
    if (next) put(el('nextLabel'), 'setup.next', { name: t(`prep.${next}`) });
    // Tukšu uzdevumu sākt nevar.
    el('nextBtn').disabled = this.step === 'exercise' && !!s.plan?.on && !s.plan.steps.length;
    el('launchBtn').classList.toggle('hidden', !this.wizard || !!next);
    el('launchBtn').disabled = !this.safetyDone;
    // Neaktīvai pogai blakus brīdinājuma poga: kas vēl jāizdara, un ved uz to.
    el('launchWhy').classList.toggle('hidden', !this.wizard || !!next || this.safetyDone);
    put(el('launchWhyText'), 'setup.goNeedSafety', { n: this.safetyCount, of: 4 });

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
        if (input.getAttribute('aria-invalid') === 'true' && isFullName(input.value)) input.setAttribute('aria-invalid', 'false');
        this._renderRoster();
        this._renderSteps();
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
    else if (!allowed && !n) setStatus(el('setupStatus'), 'cams.denied', 'bad');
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
        s.windowCameras = []; // jaunā izvēle ir svarīgāka par logos agrāk izvēlēto
        this._renderRoster();
        this.onChange();
      });
      // Veids pieder kamerai; vienā treniņā tos var kombinēt. Telefonam izvēles nav.
      const type = typeSelect(pick, s.cameraProfile, (value) => { audio.click(); setCameraType(sel.value, value); });
      sel.addEventListener('change', () => fillType(type, sel.value, s.cameraProfile));
      row.append(span, sel, type);
      wrap.appendChild(row);
    }
  }

  // Kas ar kuru kameru un mērķi šaus. Tas pats aprēķins, ko lieto treniņš.
  _renderRoster() {
    const s = this.state;
    const slots = assignCameraSlots(s.shooterCount, s.cameraCount);
    const targets = assignTargets(s.shooterCount, BASE_TARGETS.length, s.windowTargets);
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
