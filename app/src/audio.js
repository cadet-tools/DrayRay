// Skaņas dzinējs. Visas skaņas tiek sintezētas ar Web Audio API —
// bez ārējiem failiem. Balss komandas pēc izvēles pievieno voice.js.
import { quiet, speak } from './voice.js';

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.volume = 0.9;
  }

  // Jāizsauc no lietotāja žesta (klikšķa), lai atbloķētu audio kontekstu.
  resume() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) quiet();
    if (this.master) this.master.gain.value = muted ? 0 : this.volume;
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && !this.muted) this.master.gain.value = this.volume;
  }

  _now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  _tone({ freq = 440, type = 'sine', dur = 0.12, gain = 0.3, attack = 0.005, when = 0 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this._now() + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noiseBurst({ dur = 0.18, gain = 0.6, cutoff = 1800, when = 0 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this._now() + when;
    const frames = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, frames, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / frames, 1.6);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(200, cutoff / 6), t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  // --- Publiskās skaņas ---

  click() {
    this.resume();
    this._tone({ freq: 520, type: 'triangle', dur: 0.05, gain: 0.18 });
    this._tone({ freq: 880, type: 'sine', dur: 0.04, gain: 0.1, when: 0.01 });
  }

  // Vadības lapa: pirmais trāpījums uztverts, vajag otru. Divi augoši toņi, lai nesajauktu ar atskaiti.
  first() {
    this.resume();
    this._tone({ freq: 620, type: 'triangle', dur: 0.1, gain: 0.3 });
    this._tone({ freq: 930, type: 'triangle', dur: 0.14, gain: 0.3, when: 0.12 });
  }

  // Reālistiskāks šāviens: zems "thump" + augšējais "crack".
  shot() {
    this.resume();
    this._noiseBurst({ dur: 0.22, gain: 0.7, cutoff: 2600 });
    this._tone({ freq: 90, type: 'sine', dur: 0.18, gain: 0.5 });
    this._tone({ freq: 160, type: 'square', dur: 0.06, gain: 0.2 });
  }

  // Balss komanda (ready, fire, stop, pause, done), ja lietotājs tās ieslēdzis.
  say(command) { clearTimeout(this._fire); if (!this.muted) speak(command, this.volume, this); }

  countBeep(isFinal = false) {
    this.resume();
    if (isFinal) { // laiku skaita no signāla; „Uguni!” tikai pēc tā, lai balss signālu neaizsedz un neaizkavē
      quiet();
      clearTimeout(this._fire);
      this._fire = setTimeout(() => this.say('fire'), 450);
    }
    if (isFinal) {
      this._tone({ freq: 880, type: 'square', dur: 0.45, gain: 0.35 });
    } else {
      this._tone({ freq: 440, type: 'square', dur: 0.18, gain: 0.28 });
    }
  }

  // Atskaite: īsi pīkstieni (3, 2, 1), garāks pīkstiens = „Uguni!”.
  // isCancelled: ja atgriež true, atskaite klusi beidzas (bez pīkstieniem un onFire).
  countdown(from, { onTick, onFire, isCancelled } = {}) {
    this.resume();
    return new Promise((resolve) => {
      let n = from;
      if (from > 0) this.say('ready');
      const step = () => {
        if (isCancelled && isCancelled()) { resolve(); return; }
        if (n > 0) {
          this.countBeep(false);
          if (onTick) onTick(n);
          n -= 1;
          setTimeout(step, 1000);
        } else {
          this.countBeep(true);
          if (onFire) onFire();
          resolve();
        }
      };
      step();
    });
  }

  shooterFinished() {
    this.resume();
    this._tone({ freq: 660, type: 'sine', dur: 0.12, gain: 0.22 });
  }

  // Izglītības režīms: mierīgi signāli bez šāviena skaņas.
  right() {
    this.resume();
    this._tone({ freq: 523, type: 'sine', dur: 0.14, gain: 0.22 });
    this._tone({ freq: 784, type: 'sine', dur: 0.22, gain: 0.22, when: 0.12 });
  }

  wrong() {
    this.resume();
    this._tone({ freq: 247, type: 'triangle', dur: 0.22, gain: 0.22 });
  }

  stopAll() {
    this.resume();
    this._tone({ freq: 440, type: 'square', dur: 1.0, gain: 0.35 });
  }
}

export const audio = new AudioEngine();
