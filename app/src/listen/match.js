// Divu iemācītu vārdu („Uguni!”, „Stop!”) atpazīšana šajā ierīcē: skaņa → izrunas pazīmes → salīdzināšana ar paša lietotāja paraugiem.
// Bez ārēja pakalpojuma un bez pārlūka runas atpazīšanas. Tīra loģika bez DOM, lai to var pārbaudīt atsevišķi.
const BANDS = 24, COEF = 16, LOW = 150, HIGH = 5500;
const HOP = 0.01, WINDOW = 0.025;
const START = 3;          // tik reizes stiprāk par fonu sākas vārds
const FRAMES_ON = 3;      // un tik kadru pēc kārtas
const FRAMES_OFF = 22;    // klusums, pēc kura vārds beidzies: „Stop” vidū ir īsa pauze
const MIN_WORD = 10, MAX_WORD = 120; // kadri (0,14–1,2 s): klikšķis ir īsāks
const MAX_TALK = 400;     // garāku runu neskata vispār
const GAP = 5;            // tik klusu kadru runā ir vieta, kur meklēt vārda robežu
const PAD = 10;           // kadri pirms sākuma: klusais „s” un „u”
const RANGE = 6;          // ap 26 dB zem skaļākās vietas; klusāko neņem vērā
const KEEP = 8;           // tik dziļi paraugu glabā
const LIMIT = { fire: 0.27, stop: 0.29 }; // izmērīts ar 100 runātāju ierakstiem (docs/DRYRAY_ARCHITECTURE.md)
const FLOOR = 0.0015;     // zem šī skaļuma vārdu nemeklē

const mel = (f) => 2595 * Math.log10(1 + f / 700), hz = (m) => 700 * (10 ** (m / 2595) - 1);

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const step = -2 * Math.PI / len, half = len >> 1;
    for (let k = 0; k < half; k++) {
      const wr = Math.cos(step * k), wi = Math.sin(step * k);
      for (let i = k; i < n; i += len) {
        const j = i + half, xr = re[j] * wr - im[j] * wi, xi = re[j] * wi + im[j] * wr;
        re[j] = re[i] - xr; im[j] = im[i] - xi; re[i] += xr; im[i] += xi;
      }
    }
  }
}

// Viens kadrs: skaļums joslās (kā dzird auss) un kopā.
export function analyser(rate) {
  const size = Math.round(rate * WINDOW);
  let n = 256; while (n < size) n <<= 1;
  const win = Float32Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (size - 1)));
  const edges = Array.from({ length: BANDS + 2 }, (_, i) => hz(mel(LOW) + (mel(Math.min(HIGH, rate / 2)) - mel(LOW)) * i / (BANDS + 1)) * n / rate);
  const re = new Float64Array(n), im = new Float64Array(n);
  return {
    size, hop: Math.round(rate * HOP),
    frame(samples, at) {
      re.fill(0); im.fill(0);
      let sum = 0;
      for (let i = 0; i < size; i++) { const x = samples[at + i]; sum += x * x; re[i] = (x - 0.95 * (samples[at + i - 1] || 0)) * win[i]; }
      fft(re, im);
      const bands = [];
      for (let b = 0; b < BANDS; b++) {
        const [lo, mid, hi] = [edges[b], edges[b + 1], edges[b + 2]];
        let e = 0;
        for (let k = Math.ceil(lo); k < hi; k++) e += (re[k] ** 2 + im[k] ** 2) * (k < mid ? (k - lo) / (mid - lo) : (hi - k) / (hi - mid));
        bands.push(Math.log(e + 1e-7));
      }
      return { bands, rms: Math.sqrt(sum / size) };
    }
  };
}

const lifted = Array.from({ length: COEF }, (_, q) => Array.from({ length: BANDS }, (__, b) => (1 + 0.08 * q) * Math.cos(Math.PI * (q + 1) * (b + 0.5) / BANDS) * Math.sqrt(2 / BANDS)));
const top = (list) => list.reduce((a, x) => Math.max(a, x), -Infinity);

// Vārda paraugs: joslu skaļums pret paša vārda skaļāko vietu (desmitdaļās) un fons tajā pašā mērogā.
// Skaļums pats par sevi nepaliek, tāpēc vārds no tālākas vietas ir tāds pats, tikai ar vairāk fona.
export function shape(raw, noise) {
  const all = raw.flatMap((f) => f.bands).sort((a, b) => b - a), peak = all[Math.floor(all.length / 100)];
  const rel = (list) => list.map((x) => Math.round(Math.max(x - peak, -KEEP) * 10));
  return { f: raw.map((f) => rel(f.bands)), n: rel(noise || Array(BANDS).fill(-Infinity)), rms: top(raw.map((f) => f.rms)) };
}

// Izrunas pazīmes: kas klusāks par grīdu, to nosedz (tur ir tikai fons), malās nogriež klusumu,
// pārvērš kepstra koeficientos bez mikrofona un telpas vidējā toņa; klāt skaļuma gaita.
function features(sample, floor) {
  let x = sample.f.map((f) => f.map((v, b) => Math.max(v / 10, floor[b])));
  const over = x.map((f) => f.reduce((a, v, b) => a + v - floor[b], 0)), edge = top(over) * 0.05;
  let from = 0, to = x.length - 1;
  while (from < to && over[from] < edge) from++;
  while (to > from && over[to] < edge) to--;
  x = x.slice(Math.max(0, from - 2), to + 3);
  const c = x.map((f) => lifted.map((row) => row.reduce((a, k, b) => a + k * f[b], 0)));
  const mean = lifted.map((_, q) => c.reduce((a, f) => a + f[q], 0) / c.length);
  const energy = x.map((f) => f.reduce((a, v) => a + v, 0) / BANDS), most = top(energy);
  return c.map((f, i) => {
    const row = Float64Array.from([...f.map((v, q) => v - mean[q]), 0.7 * (energy[i] - most)]);
    const size = Math.sqrt(row.reduce((a, v) => a + v * v, 0.001));
    return row.map((v) => v / size);
  });
}

// Dinamiskā laika salāgošana: attālums (0 = vienādi) neatkarīgi no runas ātruma (līdz divām reizēm) un skaļuma.
function align(a, b) {
  const n = a.length, m = b.length;
  if (n > 2.2 * m || m > 2.2 * n) return Infinity;
  const band = Math.max(Math.abs(n - m), Math.ceil(Math.max(n, m) * 0.3));
  let prev = new Float64Array(m + 1).fill(Infinity), row = new Float64Array(m + 1);
  prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    row.fill(Infinity);
    const x = a[i - 1];
    for (let j = Math.max(1, i - band); j <= Math.min(m, i + band); j++) {
      const y = b[j - 1];
      let d = 1;
      for (let k = 0; k <= COEF; k++) d -= x[k] * y[k];
      row[j] = Math.min(prev[j] + d, row[j - 1] + d, prev[j - 1] + 2 * d);
    }
    [prev, row] = [row, prev];
  }
  return prev[m] / (n + m);
}

// Klausoties abiem uzliek vienu un to pašu fonu: ko troksnis nosedz tagad, to neprasa arī no parauga.
const floorOf = (sample) => sample.n.map((v) => Math.max(-RANGE, v / 10 + 0.7));
export function distance(a, b) {
  const floor = floorOf(a).map((v, i) => Math.max(v, b.n[i] / 10 + 0.7));
  return align(features(a, floor), features(b, floor));
}

// Cik atšķirīgi drīkst būt teikts vārds; vārdiem, kas skan līdzīgi, stingrāk, lai tie nesajuktu.
// „Stop!” pieņem brīvāk: neapturēta sērija ir sliktāka par lieki apturētu.
export function limits(words) {
  const apart = Math.min(...words.fire.flatMap((a) => words.stop.map((b) => distance(a, b))));
  return { fire: Math.min(LIMIT.fire, 0.8 * apart), stop: Math.min(LIMIT.stop, 0.85 * apart), apart };
}

// Kurš iemācītais vārds tas ir; null, ja neviens nav pietiekami līdzīgs vai abi līdzīgi vienādi.
// parts: ja vārds teikts kopā ar citiem („Stop, stop!”), arī atsevišķās daļas; tajās meklē tikai „Stop!”.
export function recognise(sample, words, limit = limits(words), parts = []) {
  const near = (one) => {
    const floor = floorOf(one), x = features(one, floor);
    const best = (list) => { const [a, b = a] = list.map((w) => align(x, features(w, floor))).sort((p, q) => p - q); return b === Infinity ? a : 0.6 * a + 0.4 * b; };
    return { fire: best(words.fire), stop: best(words.stop) };
  };
  const d = near(sample), word = d.fire < d.stop ? 'fire' : 'stop', other = word === 'fire' ? 'stop' : 'fire';
  if (d[word] <= limit[word] && d[word] < 0.9 * d[other]) return { word, d };
  for (const part of parts) { const p = near(part); if (p.stop <= (limit.part ?? limit.stop) && p.stop < 0.85 * p.fire) return { word: 'stop', d: p }; }
  return { word: null, d };
}

// Plūsma: pievieno skaņas gabalus, atgriež pabeigtos vārdus. Fona skaļumam pielāgojas pati.
export class Ear {
  constructor(rate, onWord) {
    this.a = analyser(rate);
    this.onWord = onWord;
    this.rest = new Float32Array(0);
    this.floor = 0.01;
    this.before = [];
    this.word = null;
    this.loud = this.quietFor = 0;
    this.level = 0;
    this.threshold = FLOOR; // skaļums, no kura sākas vārds
    this.noise = null;     // fona joslas, kad neviens nerunā
  }

  feed(chunk) {
    const { size, hop } = this.a;
    const all = new Float32Array(this.rest.length + chunk.length);
    all.set(this.rest); all.set(chunk, this.rest.length);
    let at = 0;
    for (; at + size <= all.length; at += hop) this._frame(this.a.frame(all, at));
    this.rest = all.slice(at);
  }

  _frame(f) {
    this.level = f.rms;
    this.threshold = Math.max(FLOOR, this.floor * START);
    const on = f.rms > this.threshold;
    // Fons: strauji uz leju, lēni uz augšu; garā troksnī paceļas arī vārda laikā.
    this.floor += (f.rms - this.floor) * (f.rms < this.floor ? 0.2 : this.word && this.word.length < MAX_WORD ? 0.0005 : 0.01);
    this.loud = on ? this.loud + 1 : 0;
    f.on = on;
    if (!this.word) {
      if (!on) this.noise = this.noise ? this.noise.map((v, b) => v + (f.bands[b] - v) * 0.05) : f.bands;
      this.before.push(f);
      if (this.before.length > PAD + FRAMES_ON) this.before.shift();
      if (this.loud >= FRAMES_ON) { this.word = this.before; this.before = []; this.quietFor = 0; }
      return;
    }
    if (this.word.length <= MAX_TALK + FRAMES_OFF) this.word.push(f);
    this.quietFor = on ? 0 : this.quietFor + 1;
    if (this.quietFor < FRAMES_OFF) return;
    const frames = this.word.slice(0, this.word.length - FRAMES_OFF + 4);
    this.word = null;
    if (frames.length - PAD < MIN_WORD || frames.length > MAX_TALK) return;
    this.onWord(shape(frames.slice(-MAX_WORD), this.noise), { whole: frames.length <= MAX_WORD, floor: this.floor, parts: () => this._parts(frames) });
  }

  // Runas daļas starp īsām pauzēm, jaunākās vispirms: „Stop, stop!” vai „labi, stop!” satur arī vienu pašu „Stop!”.
  _parts(frames) {
    const cuts = [0];
    for (let i = PAD, quiet = 0; i < frames.length; i++) {
      quiet = frames[i].on ? 0 : quiet + 1;
      if (quiet === GAP) cuts.push(i - 2);
    }
    cuts.push(frames.length);
    const list = [];
    for (let to = cuts.length - 1; to > 0; to--) for (let from = to - 1; from >= 0; from--) {
      const n = cuts[to] - cuts[from];
      if (n >= MIN_WORD + 5 && n <= MAX_WORD && n < frames.length) list.push(shape(frames.slice(cuts[from], cuts[to]), this.noise));
    }
    return list.slice(0, 12);
  }
}
