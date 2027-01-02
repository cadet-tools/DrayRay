// Treniņa iestatījumu panelis. Atveras blakus dalībnieku logiem, lai izmaiņas uzreiz redzētu kamerā.
import { TARGET_CONFIG } from './config.js';
import { el, markChoice, onChoice } from './dom.js';
import { setStatus, toast } from './ui.js';
import { put } from './i18n.js';
import { audio } from './audio.js';
import { initVoice } from './voice.js';
import { bindShotInput, clearShotError } from './menu.js';

const TABS = ['series', 'camera', 'sound', 'advanced'];

export class SettingsPanel {
  // getSession: aktīvā sesija vai null; saved/save: pārlūkā saglabātās izvēles.
  constructor({ getSession, saved, save, onShotCount, onCalibrated, onAroundAll, onMasksAll }) {
    this.onAroundAll = onAroundAll;
    this.onMasksAll = onMasksAll;
    this.onCalibrated = onCalibrated;
    this.getSession = getSession;
    this.saved = saved;
    this.save = save;

    this._wireFrame();
    this._wireSeries(onShotCount);
    this._wireSound();
    this._wireDetection();
    this.showTab('series');
  }

  // ---------- Atvēršana un cilnes ----------
  _wireFrame() {
    el('settingsToggle').addEventListener('click', () => { audio.click(); this.toggle(); });
    el('settingsClose').addEventListener('click', () => { audio.click(); this.toggle(false); el('settingsToggle').focus(); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !this.isOpen || document.querySelector('dialog[open]')) return;
      this.toggle(false);
      el('settingsToggle').focus();
    });
    // Klikšķis ārpus paneļa to aizver (kā sākotnējā versijā). Slīdņa vilkšana ārā no paneļa neskaitās.
    let startedInside = false;
    const inside = (e) => e.composedPath().some((n) => n === el('settingsPanel') || n === el('settingsToggle') || n.tagName === 'DIALOG' || n.id === 'toasts');
    document.addEventListener('pointerdown', (e) => { startedInside = inside(e); });
    document.addEventListener('click', (e) => {
      if (this.isOpen && e.isTrusted && !inside(e) && !startedInside) this.toggle(false);
    });
    TABS.forEach((name, i) => {
      const tab = el(`tab-${name}`);
      tab.addEventListener('click', () => { audio.click(); this.showTab(name); });
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        const next = TABS[(i + step + TABS.length) % TABS.length];
        this.showTab(next);
        el(`tab-${next}`).focus();
      });
    });
  }

  get isOpen() { return !el('settingsPanel').classList.contains('hidden'); }

  toggle(open = !this.isOpen) {
    el('settingsPanel').classList.toggle('hidden', !open);
    el('app').classList.toggle('with-drawer', open);
    el('settingsToggle').classList.toggle('on', open);
    el('settingsToggle').setAttribute('aria-expanded', String(open));
    this._markTuning();
  }

  showTab(name) {
    this.tab = name;
    TABS.forEach((n) => {
      const on = n === name;
      const tab = el(`tab-${n}`);
      tab.setAttribute('aria-selected', String(on));
      tab.classList.toggle('on', on);
      tab.tabIndex = on ? 0 : -1;
      el(`set-${n}`).classList.toggle('hidden', !on);
    });
    el('resetRow').classList.toggle('hidden', !this._isDetectionTab);
    this._markTuning();
  }

  get _isDetectionTab() { return this.tab === 'camera' || this.tab === 'advanced'; }

  // Gaismas skaitļi logos ir vajadzīgi tikai kameras regulēšanai.
  _markTuning() { el('app').classList.toggle('tuning', this.isOpen && this._isDetectionTab); }

  // ---------- Sērija ----------
  _wireSeries(onShotCount) {
    const pick = (n) => {
      onShotCount(n);
      this.showShotCount(n);
    };
    onChoice('shotPresets', 'n', (n) => { audio.click(); pick(Number(n)); });
    bindShotInput('shotCustom', 'shotCustomBtn', 'shotError', pick);

    const btn = el('guidesBtn');
    const show = (on) => {
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', String(on));
      put(btn, on ? 'set.guidesOn' : 'set.guidesOff');
    };
    show(this.saved.ui.guides ?? true);
    btn.addEventListener('click', () => {
      audio.click();
      const on = !btn.classList.contains('on');
      show(on);
      this._saveUi('guides', on);
      this.getSession()?.setShowGuides(on);
    });

    // „Tvert ap mērķi”: tas pats slēdzis iestatījumos un treniņa sākumā.
    const switches = ['aroundSet', 'aroundSolo'];
    const showAround = (on) => switches.forEach((id) => markChoice(el(id), 'around', on ? 'on' : 'off'));
    showAround(this.saved.ui.around ?? false);
    switches.forEach((id) => onChoice(id, 'around', (value) => {
      audio.click();
      const on = value === 'on';
      showAround(on);
      this._saveUi('around', on);
      this.onAroundAll?.();
      this.getSession()?.setCaptureAround(on);
    }));

    // Izslēgtie laukumi: kopējais slēdzis; katra dalībnieka logā ir savs.
    const maskSwitches = ['masksSet', 'masksSolo'];
    const showMasks = (on) => maskSwitches.forEach((id) => markChoice(el(id), 'masks', on ? 'on' : 'off'));
    showMasks(this.saved.ui.masks ?? true);
    maskSwitches.forEach((id) => onChoice(id, 'masks', (value) => {
      audio.click();
      const on = value === 'on';
      showMasks(on);
      this._saveUi('masks', on);
      this.onMasksAll?.();
      this.getSession()?.setMasks(on);
    }));

    // Mērķa maiņa sērijas laikā: sākumā izslēgta, viens slēdzis visiem.
    const turnSwitches = ['turnSet', 'turnSolo'];
    const showTurn = (on) => turnSwitches.forEach((id) => markChoice(el(id), 'turn', on ? 'on' : 'off'));
    showTurn(this.saved.ui.turning ?? false);
    turnSwitches.forEach((id) => onChoice(id, 'turn', (value) => {
      audio.click();
      const on = value === 'on';
      showTurn(on);
      this._saveUi('turning', on);
      this.getSession()?.setTurning(on);
    }));

    // Vadības lapas poga: 2 trāpījumi (sākumā) vai 1. Druka un Studio skaitu nolasa no saglabātā (control/scope.js).
    const hitSwitches = ['ctlHitsSet', 'ctlHitsSolo'];
    const showHits = (n) => hitSwitches.forEach((id) => markChoice(el(id), 'hits', String(n)));
    showHits(this.saved.ui.controlHits ?? 2);
    hitSwitches.forEach((id) => onChoice(id, 'hits', (value) => {
      audio.click();
      showHits(value);
      this._saveUi('controlHits', Number(value));
      this.getSession()?.setControlHits(Number(value));
    }));
    // Studio iestatījumu profils nomaina visus kopīgos slēdžus reizē.
    this.showCommon = () => {
      const { ui } = this.saved;
      show(ui.guides ?? true); showAround(ui.around ?? false); showMasks(ui.masks ?? true); showTurn(ui.turning ?? false); showHits(ui.controlHits ?? 2);
    };
    el('soloMaskAdd').addEventListener('click', () => { audio.click(); this.getSession()?.shooters[0]?.addMask(); });
  }

  showShotCount(n) {
    markChoice(el('shotPresets'), 'n', n);
    el('shotCustom').value = TARGET_CONFIG.shotPresets.includes(n) ? '' : n;
    clearShotError(el('shotCustom'), el('shotError'));
  }

  // ---------- Skaņa ----------
  _wireSound() {
    // Treniņa un izglītības ekrānā ir sava poga, bet skaņa ir viena.
    const buttons = document.querySelectorAll('[data-mute]');
    const show = (muted) => {
      audio.setMuted(muted);
      buttons.forEach((btn) => {
        put(btn.querySelector('.mute-label'), muted ? 'bar.soundOff' : 'bar.soundOn');
        btn.querySelector('use').setAttribute('href', muted ? '#ic-mute' : '#ic-sound');
        btn.setAttribute('aria-pressed', String(!muted));
      });
    };
    show(!!this.saved.ui.muted);
    buttons.forEach((btn) => btn.addEventListener('click', () => {
      const muted = !audio.muted;
      show(muted);
      this._saveUi('muted', muted);
      if (!muted) audio.click();
    }));
    if (this.saved.ui.volume != null) {
      this._setRange('volume', 'volV', this.saved.ui.volume);
      audio.setVolume(this.saved.ui.volume / 100);
    }
    initVoice({ saved: this.saved.ui, save: (key, value) => this._saveUi(key, value), click: () => audio.click(), say: (command) => audio.say(command) });
    this._bindRange('volume', 'volV', (v) => { audio.setVolume(v / 100); this._saveUi('volume', v); });
  }

  // ---------- Kamera un uztveršana ----------
  _wireDetection() {
    const range = (id, out, key, method) => this._bindRange(id, out, (v) => {
      this.getSession()?.[method](v);
      this._savePanel(key, v);
    });
    range('thr', 'thrV', 'threshold', 'setThreshold');
    range('ref', 'refV', 'refractory', 'setRefractory');
    range('exposure', 'expV', 'cameraExposure', 'setCameraExposure');
    range('glareArea', 'glareAreaV', 'glareArea', 'setGlareAreaLimit');
    range('glareContrast', 'glareCtrV', 'glareContrast', 'setGlareContrastMin');
    range('spotSize', 'spotSizeV', 'spotSize', 'setSpotSizeMax');

    onChoice('colorSeg', 'c', (c) => { audio.click(); this.getSession()?.setColorMode(c); this._savePanel('colorMode', c);
      if (this.getSession()) this.showSettings(this.getSession().settings);
    });
    onChoice('redBoostSeg', 'r', (r) => {
      audio.click();
      this.getSession()?.setRedBoost(r === 'on');
      this._savePanel('redBoost', r === 'on');
      if (this.getSession()) this.showSettings(this.getSession().settings);
    });
    onChoice('irChannelSeg', 'ch', (ch) => { audio.click(); this.getSession()?.setIrChannel(ch); this._savePanel('irChannel', ch); });

    // Aizmirst šī kameras tipa slīdņus un atgriež noklusējumu, neaizverot treniņu.
    el('resetPanelBtn').addEventListener('click', () => {
      audio.click();
      const session = this.getSession();
      if (!session) return;
      this.saved.panel[session.cameraProfile] = {};
      this.save();
      session.resetDetectionSettings();
      this.showSettings(session.settings);
      toast('toast.reset', 'ok');
    });

    el('autoCalibBtn').addEventListener('click', async () => {
      const session = this.getSession();
      if (!session) return;
      audio.click();
      const btn = el('autoCalibBtn');
      btn.disabled = true;
      try {
        const result = await session.autoCalibrateCamera((key, kind, params) => setStatus(el('autoCalibStatus'), key, kind, params));
        if (result && this.getSession() === session) {
          this.showSettings(session.settings);
          this.onCalibrated?.(session);
        }
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Slīdņi rāda sesijas faktiskās vērtības (arī IR profila un auto kalibrācijas).
  showSettings(s) {
    this._setRange('thr', 'thrV', s.threshold);
    this._setRange('ref', 'refV', s.refractory);
    this._setRange('exposure', 'expV', s.cameraExposure);
    const fixed = !!this.getSession()?.exposureFixed;
    el('exposure').disabled = fixed;
    put(el('exposureHint'), fixed ? 'set.exposureLocked' : 'set.exposureHint');
    this._setRange('glareArea', 'glareAreaV', (s.glareAreaLimit ?? 0.14) * 100);
    this._setRange('glareContrast', 'glareCtrV', s.glareContrastMin ?? 22);
    this._setRange('spotSize', 'spotSizeV', (s.spotSizeMax ?? 0.18) * 100);
    markChoice(el('colorSeg'), 'c', s.colorMode);
    markChoice(el('irChannelSeg'), 'ch', s.irChannel || 'auto');
    // Rāda tikai to, kas šim kameras tipam der: IR sensors krāsas neatšķir.
    const ir = s.cameraProfile === 'ir';
    el('colorField').classList.toggle('hidden', ir);
    markChoice(el('redBoostSeg'), 'r', s.redBoost ? 'on' : 'off');
    el('redBoostField').classList.toggle('hidden', ir || s.colorMode !== 'red');
    el('irChannelField').classList.toggle('hidden', !ir);
  }

  // Saglabātie slīdņi attiecas uz to pašu kameras tipu. IR krāsa vienmēr paliek „Jebkura”.
  applySaved(session) {
    const p = this.saved.panel[session.cameraProfile];
    const s = session.settings;
    if (p.colorMode && session.cameraProfile !== 'ir') s.colorMode = p.colorMode;
    if (p.irChannel) s.irChannel = p.irChannel;
    if (p.redBoost != null) s.redBoost = p.redBoost;
    if (p.threshold != null) s.threshold = p.threshold;
    if (p.refractory != null) s.refractory = p.refractory;
    if (p.cameraExposure != null) s.cameraExposure = p.cameraExposure;
    if (p.glareArea != null) s.glareAreaLimit = p.glareArea / 100;
    if (p.glareContrast != null) s.glareContrastMin = p.glareContrast;
    if (p.spotSize != null) s.spotSizeMax = p.spotSize / 100;
    s.showGuides = this.saved.ui.guides ?? true;
    s.captureAround = this.saved.ui.around ?? false;
    s.masks = this.saved.ui.masks ?? true;
    s.controlHits = this.saved.ui.controlHits ?? 2;
    s.turning = this.saved.ui.turning ?? false;
    setStatus(el('autoCalibStatus'), 'cal.intro');
  }

  // ---------- Palīgi ----------
  _bindRange(id, out, onInput) {
    const r = el(id);
    r.addEventListener('input', () => { el(out).textContent = r.value; this._fill(r); onInput(Number(r.value)); });
    this._fill(r);
  }

  _setRange(id, out, value) {
    const r = el(id);
    r.value = Math.round(value);
    el(out).textContent = String(Math.round(value));
    this._fill(r);
  }

  _fill(r) { r.style.setProperty('--fill', `${((r.value - r.min) / (r.max - r.min)) * 100}%`); }

  _saveUi(key, value) { this.saved.ui[key] = value; this.save(); }

  _savePanel(key, value) {
    const session = this.getSession();
    if (!session) return;
    this.saved.panel[session.cameraProfile][key] = value;
    this.save();
  }
}
