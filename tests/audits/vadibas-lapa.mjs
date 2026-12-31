// Vadības lapas lēmumi ar APRĒĶINĀTIEM kadriem un vadītu laiku: rezultāts nav atkarīgs no datora ātruma.
// Tas nav fiziska lāzera tests. Lietojums: node vadibas-lapa.mjs
import { ControlWatch } from '../../app/src/control/controlSheet.js';
import { CAMERA_PROFILES, TARGET_CONFIG } from '../../app/src/config.js';

const W = 480, H = 270, STEP = 1000 / 30;
const IDS = [170, 180, 190, 200];
let bad = 0;
const ok = (name, pass, info) => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} vadibas-lapa | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

const random = (seed) => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

const settings = {
  ...{ threshold: TARGET_CONFIG.laserThreshold, refractory: TARGET_CONFIG.refractoryMs, glareAreaLimit: TARGET_CONFIG.glareAreaLimit,
    glareContrastMin: TARGET_CONFIG.glareContrastMin, spotSizeMax: TARGET_CONFIG.spotSizeMax, deltaMargin: 0, redBoost: true, cameraProfile: 'webcam' },
  ...CAMERA_PROFILES.webcam.overrides
};

// Skats: A4 lapa kadrā (x, y, platums w pikseļos apstrādes kadrā). dot un light ir lapas milimetros.
class Scene {
  constructor({ w = 100, x = 180, y = 60, seed = 1, own = settings, hits = 2 } = {}) {
    Object.assign(this, { w, x, y, rnd: random(seed), now: 1000, actions: [], hits: [], dot: null, light: null, lost: [], shown: true });
    this.camera = { ready: true, processCanvas: { width: W, height: H }, exposureGain: 1, markers: [], frameData: null };
    this.need = hits;
    this.watch = new ControlWatch(() => own, {
      hits: () => this.need, onAction: (zone) => { this.hits.push(zone); this.actions.push([zone, Math.round(this.now)]); }, onFirst: (zone) => this.hits.push(zone) });
  }

  pixel(mx, my) {
    if (!this.shown || mx < 0 || my < 0 || mx > 210 || my > 297) return 105;
    const inMarker = (mx > 12 && mx < 47 || mx > 163 && mx < 198) && (my > 12 && my < 47 || my > 250 && my < 285);
    if (inMarker) return 45;
    return this.dimmed(my > 70 && my < 236 && (mx > 22 && mx < 102 || mx > 108 && mx < 188) ? 150 : 228);
  }

  dimmed(v) { return v * (this.level ?? 1); }

  // Skats bez trokšņa, gaismas un punkta mainās tikai līdz ar lapu.
  base() {
    const key = [this.x, this.y, this.shown, this.level].join();
    if (this.key !== key) {
      const k = 210 / this.w;
      this.key = key;
      this.still = Float32Array.from({ length: W * H }, (_, i) => this.pixel((i % W + 0.5 - this.x) * k, (Math.floor(i / W) + 0.5 - this.y) * k));
    }
    return this.still;
  }

  frame() {
    const data = new Uint8ClampedArray(W * H * 4), k = 210 / this.w, still = this.base();
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const mx = (px + 0.5 - this.x) * k, my = (py + 0.5 - this.y) * k;
      let v = still[py * W + px] + (this.rnd() - 0.5) * 6;
      if (this.light && mx > this.light.x0 && mx < this.light.x1 && my > this.light.y0 && my < this.light.y1) v += this.light.add;
      let r = v, g = v, b = v;
      if (this.dot) {
        const a = (this.dot.a ?? 1) * Math.max(0, Math.min(1, (this.dot.r ?? 1.6) + 0.5 - Math.hypot(mx - this.dot.x, my - this.dot.y) / k));
        // glow: blāvs, gandrīz bezkrāsains punkts (kamera sarkano izdedzina); citādi piesātināts sarkans.
        if (this.dot.glow) { r += this.dot.glow * a; g += this.dot.glow * a * 0.8; b += this.dot.glow * a * 0.8; }
        else { r += (255 - r) * a; g += (110 - g) * a; b += (110 - b) * a; }
      }
      const i = (py * W + px) * 4;
      data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
    }
    this.camera.frameData = { data, width: W, height: H };
    const quad = (mx, my) => [[0, 0], [35, 0], [35, 35], [0, 35]].map(([a, b]) => ({ x: (this.x + (mx + a) / k) / W, y: (this.y + (my + b) / k) / H }));
    this.camera.markers = !this.shown ? [] : [[12, 12], [163, 12], [163, 250], [12, 250]].map(([mx, my], i) => {
      const corners = quad(mx, my);
      return { id: IDS[i], corners, center: { x: (corners[0].x + corners[2].x) / 2, y: (corners[0].y + corners[2].y) / 2 } };
    }).filter((m) => !this.lost.includes(m.id));
  }

  run(ms, each) {
    for (let t = 0; t < ms; t += STEP) {
      this.now += STEP;
      each?.(t / ms, t);
      this.frame();
      this.watch.update(this.camera, this.now);
    }
    return this;
  }
  pulse(x, y, ms = 90) { this.dot = { x, y }; this.run(ms); this.dot = null; return this.run(400); }
  // zones: katrs uztvertais trāpījums pogā; done: izpildītās darbības (otrais trāpījums tajā pašā pogā).
  get zones() { return this.hits; }
  get done() { return this.actions.map((a) => a[0]); }
}
const START = [62, 150], CLEAR = [148, 150];
const same = (a, ...b) => JSON.stringify(a) === JSON.stringify(b);

for (const w of [60, 100, 150]) {
  let n = 0;
  for (let i = 0; i < 10; i++) { const s = new Scene({ w, x: 160, y: 20, seed: i + 1 }).run(1500); s.pulse(30 + 8 * i, 85 + 14 * i); if (same(s.zones, 'start-stop')) n++; }
  ok(`īss uzplaiksnījums pa „SĀKT”, lapa ${w} px: 10 no 10`, n === 10, n);
}
{ // Kodus katrā nolasīšanā (ik 8 kadri) var nepamanīt: tā dara īsta kamera ar nelielu lapu.
  let n = 0;
  for (let i = 0; i < 20; i++) {
    const s = new Scene({ seed: i + 1 }).run(1500), r = random(100 + i);
    let f = 0;
    const flicker = () => { if (f++ % 8 === 0) s.lost = r() < 0.4 ? [IDS[Math.floor(r() * 4)]] : []; };
    s.run(1500, flicker); s.dot = { x: START[0], y: START[1] }; s.run(90, flicker); s.dot = null; s.run(400, flicker);
    if (same(s.zones, 'start-stop')) n++;
  }
  ok('viens kods brīžiem nav nolasīts: 20 no 20', n === 20, n);
}
{
  const s = new Scene().run(1500);
  s.run(300, (k) => { s.dot = { x: -20 + 80 * k, y: 150 }; }); s.run(500); s.dot = null; s.run(500);
  ok('degošs lāzers ieslīd pogā no malas: pogu nospiež', same(s.zones, 'start-stop'), s.zones);
}
{
  const s = new Scene().run(1500);
  s.run(300, (k) => { s.dot = { x: 225 - 163 * k, y: 150 }; }); s.run(500); s.dot = null; s.run(500);
  ok('ceļā pāri „NOTĪRĪT” uz „SĀKT”: nospiež tikai „SĀKT”', same(s.zones, 'start-stop'), s.zones);
}
{
  const s = new Scene().run(1500);
  s.light = { x0: -10, x1: 60, y0: -10, y1: 60, add: 70 }; s.run(6000);
  s.pulse(...START);
  ok('gaismas laukums blakus pogām pēc brīža vairs nebloķē', same(s.zones, 'start-stop'), s.zones);
}
{
  let n = 0;
  const spots = [[99, 150], [25, 150], [62, 73], [62, 233]];
  for (const [x, y] of spots) if (same(new Scene({ w: 80 }).run(1500).pulse(x, y).zones, 'start-stop')) n++;
  ok('punkts pie pogas malas pieder pogai', n === spots.length, n);
}
{
  let n = 0;
  const spots = [[97, 150], [27, 150], [62, 75], [62, 231]];
  for (const [x, y] of spots) { const s = new Scene({ w: 80 }).run(1500); s.dot = { x, y, a: 0.55 }; s.run(90); s.dot = null; s.run(400); if (same(s.zones, 'start-stop')) n++; }
  ok('vājš punkts pie baltā papīra malas pieder pogai', n === spots.length, n);
}
{
  const s = new Scene().run(1500);
  s.dot = { x: START[0], y: START[1] }; s.run(9000, () => { s.dot = { x: 62 + 3 * (s.rnd() - 0.5), y: 150 + 3 * (s.rnd() - 0.5) }; }); s.dot = null; s.run(500);
  ok('ilgi turēts lāzers nospiež vienu reizi', same(s.zones, 'start-stop'), s.zones);
  s.pulse(...START);
  ok('pēc atlaišanas nākamais šāviens der', same(s.zones, 'start-stop', 'start-stop'), s.zones);
}
// ---------- Divi trāpījumi tajā pašā pogā ----------
{
  const s = new Scene().run(1500);
  s.pulse(...START);
  ok('viens uzplaiksnījums neko neizpilda, bet gaida otro', !s.done.length && s.watch.sheets(s.camera, 0, s.now)[0].again?.zone === 'start-stop', s.done);
  s.pulse(...START);
  ok('otrs uzplaiksnījums izpilda', same(s.done, 'start-stop') && !s.watch.sheets(s.camera, 0, s.now)[0].again, s.done);
  s.pulse(...START); s.pulse(...START);
  ok('pauzē pēc darbības trāpījumi neskaitās', same(s.zones, 'start-stop', 'start-stop'), s.zones);
  s.run(2600); s.pulse(...CLEAR); s.pulse(...CLEAR);
  ok('pēc pauzes atkal der divi trāpījumi', same(s.done, 'start-stop', 'clear'), s.done);
}
for (const gap of [250, 600, 1500, 2700]) {
  let n = 0;
  for (let i = 0; i < 10; i++) {
    const s = new Scene({ seed: i + 1, w: [60, 100, 150][i % 3], x: 160, y: 20 }).run(1500);
    for (let k = 0; k < 2; k++) { s.dot = { x: 35 + 6 * i + 4 * k, y: 90 + 13 * i }; s.run(90); s.dot = null; s.run(k ? 300 : gap); }
    if (same(s.done, 'start-stop')) n++;
  }
  ok(`divi īsi uzplaiksnījumi ar ${gap} ms starpu: 10 no 10`, n === 10, n);
}
for (const hold of [600, 1500, 2500]) {
  const s = new Scene().run(1500);
  for (let k = 0; k < 2; k++) { s.dot = { x: START[0], y: START[1] }; s.run(hold); ok(`turēts ${hold} ms, ${k + 1}. reize: ${k ? 'izpilda' : 'vēl neizpilda'}`, s.done.length === k, s.done); s.dot = null; s.run(500); }
}
{
  const s = new Scene().run(1500), go = (a, b, ms) => s.run(ms, (k) => { s.dot = { x: a + (b - a) * k, y: 150 }; });
  go(-20, 60, 300); s.run(400); go(60, -20, 250); s.run(300); go(-20, 60, 300); s.run(400);
  ok('lāzers nemitīgi deg: aizved prom un atgriez', same(s.done, 'start-stop'), s.done);
}
{
  const s = new Scene().run(1500);
  s.pulse(...START); s.run(3200); s.pulse(...START);
  ok('ja starp trāpījumiem par ilgu, skaita no jauna', !s.done.length, s.done);
  s.pulse(...CLEAR);
  ok('viens trāpījums katrā pogā neko neizpilda', !s.done.length, s.done);
  s.pulse(...CLEAR);
  ok('divi pēc kārtas tajā pašā pogā izpilda', same(s.done, 'clear'), s.done);
}
{
  const s = new Scene().run(1500);
  s.pulse(105, 150); s.pulse(105, 20); s.pulse(105, 280); s.pulse(-30, 150);
  ok('starp pogām, virs, zem un blakus lapai nekas nenotiek', !s.hits.length, s.zones);
}
{
  const s = new Scene().run(1500);
  s.shown = false; s.run(1000); s.pulse(...START); s.shown = true; s.run(1500);
  ok('lapa noņemta: vecajā vietā nekas netiek nospiests', !s.hits.length, s.zones);
  s.pulse(...START);
  ok('lapa atkal redzama: šāviens der', same(s.zones, 'start-stop'), s.zones);
  s.run(3000); s.run(600, () => { s.x += 4; s.y += 1; }); s.run(1000);
  ok('lapu pārvietojot nekas netiek nospiests', s.hits.length === 1, s.zones);
}
{
  const s = new Scene().run(1500);
  s.run(1200, (k) => { s.light = { x0: 220 - 300 * k, x1: 300 - 300 * k, y0: 90, y1: 320, add: -80 }; s.lost = k > 0.2 && k < 0.8 ? [180, 190] : []; });
  s.light = null; s.lost = []; s.run(1500);
  ok('roka pāri lapai nekas netiek nospiests', !s.hits.length, s.zones);
}
{
  const own = { ...settings, ...CAMERA_PROFILES.ir.overrides, cameraProfile: 'ir', irMinPeak: 225, irConfirmFrames: 2, irConfirmRadius: 0.06, irConfirmGapMs: 130 };
  const s = new Scene({ own }).run(1500).pulse(...START, 130);
  ok('IR kamera: punkts divos kadros nospiež pogu', same(s.zones, 'start-stop'), s.zones);
}
{ // Kā īpašnieka kadrā 31.12.: fons ap 65, punkts +71. Kustība pirms tam nedrīkst padarīt lapu nejutīgu.
  let n = 0;
  for (let i = 0; i < 5; i++) {
    const s = new Scene({ seed: i + 1 }); s.level = 0.45; s.run(1500);
    s.run(500, (k) => { s.light = { x0: -80 + 300 * k, x1: 300 * k, y0: 0, y1: 320, add: 90 }; }); s.light = null; s.run(200);
    s.dot = { x: 40 + 10 * i, y: 150, glow: 75 }; s.run(100); s.dot = null; s.run(300);
    if (same(s.zones, 'start-stop')) n++;
  }
  ok('blāvs punkts uzreiz pēc kustības lapas priekšā: 5 no 5', n === 5, n);
}
{ // Kamera pati pieregulē ekspozīciju: viss kadrs kļūst gaišāks, tad šāviens pēc 0,7 s.
  let n = 0;
  for (let i = 0; i < 5; i++) {
    const s = new Scene({ seed: i + 1 }); s.level = 0.4; s.run(1500);
    s.run(200, (k) => { s.level = 0.4 + 0.4 * k; }); s.run(700);
    s.dot = { x: 40 + 10 * i, y: 150, glow: 75 }; s.run(100); s.dot = null; s.run(300);
    if (same(s.zones, 'start-stop')) n++;
  }
  ok('blāvs punkts drīz pēc ekspozīcijas maiņas: 5 no 5', n === 5, n);
}
{
  const s = new Scene(); s.level = 0.45; s.run(1500);
  s.run(1500, (k) => { s.light = { x0: 230 - 260 * k, x1: 330 - 260 * k, y0: 100, y1: 320, add: 90 }; }); s.light = null; s.run(1000);
  s.run(1500, (k) => { s.light = { x0: 230 - 260 * k, x1: 245 - 260 * k, y0: -20, y1: 320, add: 90 }; }); s.light = null; s.run(1000);
  ok('gaiša roka vai svītra pāri lapai nekas netiek nospiests', !s.hits.length, s.zones);
}
{ // Iestatījums „1 trāpījums”: poga nostrādā uzreiz, un par otru nekas nav jāgaida.
  let n = 0;
  for (let i = 0; i < 10; i++) { const s = new Scene({ hits: 1, seed: i + 1 }).run(1500); s.pulse(30 + 8 * i, 85 + 14 * i); if (same(s.done, 'start-stop') && same(s.hits, 'start-stop') && !s.watch.sheets(s.camera, 0, s.now)[0].again) n++; }
  ok('1 trāpījums: poga nostrādā ar pirmo, 10 no 10', n === 10, n);
  const held = new Scene({ hits: 1 }).run(1500).pulse(...START, 4000);
  ok('1 trāpījums: turēts lāzers nospiež tikai vienreiz', same(held.done, 'start-stop'), held.actions);
  const s = new Scene().run(1500).pulse(...START);
  s.need = 1;
  ok('pārslēdzot uz 1, norāde „vēl 1×” pazūd', !s.watch.sheets(s.camera, 0, s.now)[0].again);
  s.pulse(...START); s.run(3000); s.need = 2; s.pulse(...CLEAR);
  ok('pārslēdzot atpakaļ uz 2, atkal vajag divus', same(s.done, 'start-stop'), s.done);
}
process.exit(bad ? 1 : 0);
