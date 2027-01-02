// Lietotāja paša balss komandām, ko saka programma (voice.js). Ieraksta tikai pēc pogas „Ierakstīt”; glabā tikai šajā pārlūkā.
const KEY = 'dryray_voice_clips_v1';
export const CLIP_KEYS = ['ready', 'fire', 'stop', 'pause', 'done'];
export const CLIP_RATE = 16000;
const MAX = 3;         // garākais ieraksts, s
const QUIET = 0.7;     // klusums, pēc kura ieraksts beidzas, s

const valid = (x) => typeof x === 'string' && x.length > 1000 && x.length < 140000 && /^[A-Za-z0-9+/]+=*$/.test(x);
export function cleanClips(raw) {
  return Object.fromEntries(CLIP_KEYS.filter((k) => valid(raw?.[k])).map((k) => [k, raw[k]]));
}
let clips = {};
try { clips = cleanClips(JSON.parse(localStorage.getItem(KEY))); } catch (_) { /* nav ierakstu */ }
let ready = {}; // atšifrētā skaņa
addEventListener('dryray:owner', () => {
  try { clips = cleanClips(JSON.parse(localStorage.getItem(KEY))); } catch (_) { clips = {}; }
  ready = {};
});

export const hasClip = (key) => !!clips[key];
// Atgriež false, ja pārlūka krātuve ir pilna; tad paliek iepriekšējais.
export function setClip(key, samples) {
  const next = { ...clips };
  if (samples) next[key] = pack(samples); else delete next[key];
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (_) { return false; }
  clips = next; ready = {};
  return true;
}

function pack(samples) {
  const bytes = new Uint8Array(Int16Array.from(samples, (x) => Math.max(-1, Math.min(1, x)) * 32767).buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}
export function clipBuffer(ctx, key) {
  if (!clips[key]) return null;
  if (!ready[key]) {
    const text = atob(clips[key]), bytes = Uint8Array.from({ length: text.length & ~1 }, (_, i) => text.charCodeAt(i)), ints = new Int16Array(bytes.buffer);
    ready[key] = ctx.createBuffer(1, ints.length, CLIP_RATE);
    ready[key].getChannelData(0).set(Float32Array.from(ints, (x) => x / 32768));
  }
  return ready[key];
}

// Mikrofona frekvence → 16 kHz: katrs punkts ir sava posma vidējais.
function resample(all, rate) {
  const step = rate / CLIP_RATE, out = new Float32Array(Math.floor(all.length / step));
  for (let i = 0; i < out.length; i++) {
    const from = Math.floor(i * step), to = Math.max(from + 1, Math.floor((i + 1) * step));
    let sum = 0;
    for (let j = from; j < to; j++) sum += all[j];
    out[i] = sum / (to - from);
  }
  return out;
}

// Viens ieraksts: sākas ar balsi, beidzas ar klusumu; malas nogriež, lai komanda skan uzreiz.
export class Recorder {
  constructor(rate, onDone) {
    this.rate = rate; this.onDone = onDone;
    this.parts = []; this.floor = 0.01; this.loud = 0; this.started = false; this.quietFor = 0; this.time = 0; this.done = false;
  }

  feed(chunk) {
    if (this.done) return;
    const sec = chunk.length / this.rate, rms = Math.sqrt(chunk.reduce((a, x) => a + x * x, 0) / chunk.length);
    const on = rms > Math.max(0.0025, this.floor * 3);
    this.parts.push(chunk);
    if (!this.started) {
      this.floor += (rms - this.floor) * (rms < this.floor ? 0.4 : 0.02);
      this.loud = on ? this.loud + 1 : 0;
      if (this.loud >= 3) this.started = true;
      else if (this.parts.length > Math.ceil(0.15 / sec) + this.loud) this.parts.shift();
      return;
    }
    this.time += sec;
    this.quietFor = on ? 0 : this.quietFor + sec;
    if (this.quietFor < QUIET && this.time < MAX) return;
    const spoken = this.time - this.quietFor;
    const cut = Math.floor(Math.max(0, this.quietFor - 0.12) / sec);
    const parts = cut ? this.parts.slice(0, -cut) : this.parts;
    if (spoken < 0.12) { Object.assign(this, { parts: [], loud: 0, started: false, quietFor: 0, time: 0 }); return; } // klikšķis
    this.done = true;
    const all = new Float32Array(parts.reduce((a, p) => a + p.length, 0));
    let at = 0;
    for (const p of parts) { all.set(p, at); at += p.length; }
    const x = resample(all, this.rate), peak = x.reduce((a, v) => Math.max(a, Math.abs(v)), 0), gain = Math.min(0.9 / peak, 12);
    this.onDone(x.map((v) => v * gain));
  }
}
