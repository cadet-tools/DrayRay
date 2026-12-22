// audio.js — skaņas efekti un balss komandas

export class Sound {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.voice = null;
    this._initVoices();
  }

  _initVoices() {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const vs = speechSynthesis.getVoices();
      this.voice = vs.find(v => v.lang && v.lang.toLowerCase().startsWith('lv')) || vs[0] || null;
    };
    pick();
    speechSynthesis.onvoiceschanged = pick;
  }

  // jāizsauc no lietotāja žesta (klikšķa)
  resume() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  _tone(freq, dur, type = 'sine', gain = 0.25, when = 0) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }

  click() { this.resume(); this._tone(880, 0.04, 'square', 0.12); }

  shot() {
    this.resume();
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    // īss trokšņa uzliesmojums + zems pliukšķis = "šāviens"
    const n = this.ctx.createBufferSource();
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.08, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
    n.buffer = buf;
    const g = this.ctx.createGain(); g.gain.value = 0.5;
    n.connect(g).connect(this.ctx.destination); n.start(t);
    this._tone(140, 0.12, 'sine', 0.4);
  }

  speak(text, rate = 1) {
    if (!this.enabled || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    if (this.voice) u.voice = this.voice;
    u.lang = this.voice ? this.voice.lang : 'lv-LV';
    u.rate = rate;
    speechSynthesis.speak(u);
  }

  // atpakaļskaitīšana 3,2,1 -> Uguni; izsauc onFire() kad jāsāk
  countdown(onFire) {
    this.resume();
    this._tone(660, 0.15, 'square', 0.3, 0.0);
    this._tone(660, 0.15, 'square', 0.3, 1.0);
    this._tone(660, 0.15, 'square', 0.3, 2.0);
    this.speak('Trīs'); 
    setTimeout(() => this.speak('Divi'), 1000);
    setTimeout(() => this.speak('Viens'), 2000);
    setTimeout(() => { this._tone(990, 0.4, 'sawtooth', 0.35); this.speak('Uguni!'); if (onFire) onFire(); }, 3000);
  }

  shooterDone(n) { this._tone(520, 0.12, 'sine', 0.25); this.speak(`${n}. šāvējs šaušanu beidzis`); }

  stopAll() {
    this.resume();
    this._tone(300, 0.5, 'sawtooth', 0.4);
    setTimeout(() => this._tone(220, 0.6, 'sawtooth', 0.4), 120);
    this.speak('Stop!');
  }
}
