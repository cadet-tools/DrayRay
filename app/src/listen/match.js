// Divu iemācītu vārdu („Uguni!”, „Stop!”) atpazīšana šajā ierīcē: skaņa → izrunas pazīmes → salīdzināšana ar paša lietotāja paraugiem.
// Bez ārēja pakalpojuma un bez pārlūka runas atpazīšanas. Tīra loģika bez DOM, lai to var pārbaudīt atsevišķi.
const BANDS = 24, COEF = 12, LOW = 150, HIGH = 5500;
const HOP = 0.01, WINDOW = 0.025;
const START = 3;          // tik reizes stiprāk par fonu sākas vārds
const FRAMES_ON = 3;      // un tik kadru pēc kārtas
const FRAMES_OFF = 22;    // klusums, pēc kura vārds beidzies: „Stop” vidū ir īsa pauze
const MIN_WORD = 10, MAX_WORD = 120; // kadri (0,14–1,2 s): klikšķis ir īsāks, saruna garāka
const PAD = 10;           // kadri pirms sākuma: klusais „s” un „u”
const RANGE = 6;           // ap 26 dB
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

const cosine = Array.from({ length: COEF }, (_, q) => Array.from({ length: BANDS }, (__, b) => Math.cos(Math.PI * (q + 1) * (b + 0.5) / BANDS) * Math.sqrt(2 / BANDS)));

// Vārda paraugs: klusāko par RANGE zem skaļākās vietas nogriež (tur ir tikai troksnis), pārvērš 12 kepstra koeficientos,
// noņem mikrofona un balss vidējo toni; klāt skaļuma gaita.
export function shape(raw) {
  const low = Math.max(...raw.map((f) => Math.max(...f.bands))) - RANGE;
  const frames = raw.map((f) => {
    const x = f.bands.map((v) => Math.max(v, low));
    return { rms: f.rms, c: cosine.map((row) => row.reduce((a, k, b) => a + k * x[b], 0)) };
  });
  const mean = Array.from({ length: COEF }, (_, q) => frames.reduce((a, f) => a + f.c[q], 0) / frames.length);
  const peak = Math.max(...frames.map((f) => f.rms));
  return frames.map((f) => [...f.c.map((x, q) => x - mean[q]), 2 * Math.max(-2, Math.log(f.rms / peak + 1e-6))].map((x) => Math.round(x * 10) / 10));
}

// Dinamiskā laika salāgošana: attālums starp diviem paraugiem neatkarīgi no runas ātruma (līdz divām reizēm).
export function distance(a, b) {
  const n = a.length, m = b.length;
  if (n > 2 * m || m > 2 * n) return Infinity;
  const band = Math.max(Math.abs(n - m), Math.ceil(Math.max(n, m) * 0.3));
  let prev = new Float64Array(m + 1).fill(Infinity), row = new Float64Array(m + 1);
  prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    row.fill(Infinity);
    for (let j = Math.max(1, i - band); j <= Math.min(m, i + band); j++) {
      let d = 0;
      for (let k = 0; k <= COEF; k++) d += (a[i - 1][k] - b[j - 1][k]) ** 2;
      d = Math.sqrt(d);
      row[j] = Math.min(prev[j] + d, row[j - 1] + d, prev[j - 1] + 2 * d);
    }
    [prev, row] = [row, prev];
  }
  return prev[m] / (n + m);
}

// Cik atšķirīgi drīkst būt teikts vārds: no paša paraugu izkliedes, bet nekad tik daudz, lai vārdi sajuktu.
export function limits(words) {
  const spread = (list) => Math.max(0, ...list.flatMap((a, i) => list.slice(i + 1).map((b) => distance(a, b))));
  const apart = Math.min(...words.fire.flatMap((a) => words.stop.map((b) => distance(a, b))));
  // „Stop!” pieņem brīvāk: neapturēta sērija ir sliktāka par lieki apturētu.
  const one = (list, low, high, part) => Math.min(Math.max(spread(list) * 1.3, low), high, part * apart);
  return { fire: one(words.fire, 1.7, 2.2, 0.55), stop: one(words.stop, 1.9, 2.3, 0.6), apart };
}

// Kurš iemācītais vārds tas ir; null, ja neviens nav pietiekami līdzīgs vai abi līdzīgi vienādi.
export function recognise(sample, words, limit = limits(words)) {
  const best = (list) => Math.min(...list.map((x) => distance(sample, x)));
  const d = { fire: best(words.fire), stop: best(words.stop) };
  const word = d.fire < d.stop ? 'fire' : 'stop', other = word === 'fire' ? 'stop' : 'fire';
  return { word: d[word] <= limit[word] && d[word] < 0.8 * d[other] ? word : null, d };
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
    const on = f.rms > Math.max(FLOOR, this.floor * START);
    // Fons: strauji uz leju, lēni uz augšu; garā troksnī paceļas arī vārda laikā.
    this.floor += (f.rms - this.floor) * (f.rms < this.floor ? 0.2 : this.word && this.word.length < MAX_WORD ? 0.0005 : 0.01);
    this.loud = on ? this.loud + 1 : 0;
    if (!this.word) {
      this.before.push(f);
      if (this.before.length > PAD + FRAMES_ON) this.before.shift();
      if (this.loud >= FRAMES_ON) { this.word = this.before; this.before = []; this.quietFor = 0; }
      return;
    }
    if (this.word.length <= MAX_WORD + FRAMES_OFF) this.word.push(f);
    this.quietFor = on ? 0 : this.quietFor + 1;
    if (this.quietFor < FRAMES_OFF) return;
    const frames = this.word.slice(0, this.word.length - FRAMES_OFF + 4);
    this.word = null;
    if (frames.length - PAD >= MIN_WORD && frames.length <= MAX_WORD) this.onWord(shape(frames));
  }
}
