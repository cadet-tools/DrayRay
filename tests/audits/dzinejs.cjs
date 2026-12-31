// Uztveršanas etalons: fiksēti imitēti kadri un notikumu saraksts, kas no tiem iegūts.
// Pārbauda, ka uztveršana dod tieši to pašu rezultātu (arī zināmās kļūdas K1–K6), ne to, vai rezultāts ir labs.
// Kadri ir aprēķināti, laiks ir vadīts, tāpēc rezultāts nav atkarīgs no datora ātruma. Tas nav fiziska lāzera tests.
// Pārbaudīt: node dzinejs.cjs 8111
// Pārrakstīt etalonu (tikai, ja uzdevums uztveršanu maina apzināti): node dzinejs.cjs 8111 --ieraksti
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');
const port = process.argv[2] || 8111;
const FILE = path.join(__dirname, 'etalons/dzinejs.json');

// Izpildās pārlūkā. Skatās tikai uz to, ko Shooter dara ar kadru: ieskaitītie šāvieni, trases punkti, rādītāji, maska.
async function record() {
  const W = 480, H = 270;
  const { Shooter } = await import('/src/shooter.js');
  const { Session } = await import('/src/session.js');
  const { targetHomographyFromCorners, invert3x3 } = await import('/src/homography.js');

  // Vadīts laiks: performance.now un setTimeout iet uz priekšu tikai ar advance().
  let now = 1000, timers = [];
  performance.now = () => now;
  window.setTimeout = (fn, ms = 0) => timers.push({ at: now + ms, fn });
  const advance = (ms) => {
    const end = now + ms;
    for (;;) {
      const due = timers.filter((x) => x.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      timers = timers.filter((x) => x !== due);
      now = Math.max(now, due.at);
      due.fn();
    }
    now = end;
  };
  // Gaida solījumu, laiku virzot no taimera uz taimeri.
  const settle = async (promise) => {
    let done = false;
    promise.finally(() => { done = true; });
    const flush = async () => { for (let i = 0; i < 20; i++) await null; };
    await flush();
    while (!done) {
      if (!timers.length) throw new Error('Nekas nevirzās uz priekšu');
      advance(Math.max(0, Math.min(...timers.map((x) => x.at)) - now));
      await flush();
    }
    return promise;
  };

  const random = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const round = (v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6
    : Array.isArray(v) ? v.map(round)
      : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, round(v[k])])) : v);
  const hash = (h, s) => { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };

  // Kadrs: pelēka siena, papīrs ar melnu apli un gaismas kritumu, troksnis, tad gaismas plankumi.
  const CORNERS = [{ x: 0.36, y: 0.08 }, { x: 0.63, y: 0.10 }, { x: 0.64, y: 0.92 }, { x: 0.35, y: 0.90 }];
  const AT = { x: 238, y: 135 }; // mērķa centrs kadrā
  function frame(scene, rnd) {
    const img = new ImageData(W, H), d = img.data;
    const { paper = 150, noise = 3, light = 0, grad = 30, spots = [] } = scene;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const inside = x > 160 && x < 316 && y > 16 && y < 254;
        const r2 = (x - AT.x) ** 2 + (y - AT.y) ** 2;
        let v = inside ? (r2 < 900 ? 40 : paper + grad * (y / H)) : 90;
        v += light + (rnd() - 0.5) * 2 * noise;
        const i = (y * W + x) * 4;
        d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
      }
    }
    for (const s of spots) {
      const [r, g, b] = s.c || [255, 255, 255];
      for (let y = Math.max(0, s.y - s.r); y <= Math.min(H - 1, s.y + s.r); y++) {
        for (let x = Math.max(0, s.x - s.r); x <= Math.min(W - 1, s.x + s.r); x++) {
          if (!s.square && (x - s.x) ** 2 + (y - s.y) ** 2 > s.r * s.r) continue;
          const i = (y * W + x) * 4;
          d[i] = Math.max(d[i], r); d[i + 1] = Math.max(d[i + 1], g); d[i + 2] = Math.max(d[i + 2], b);
        }
      }
    }
    return img;
  }

  const silent = new Proxy({}, { get: () => () => {} });
  function rig(profile, seed = 1, over = {}) {
    timers = [];
    const rnd = random(seed);
    const session = new Session({ shooterCount: 1, cameraCount: 1, deviceIds: [], shotCount: 99, detectionMode: 'manual', cameraProfile: profile });
    // Etalonā krāsa ir „Jebkura”, ja secība neizvēlas citu (lietotnes noklusējums ir sarkana).
    Object.assign(session.settings, { colorMode: 'any' }, over);
    const video = document.createElement('canvas'); video.width = W; video.height = H; video.videoWidth = W; video.videoHeight = H;
    const cam = {
      ready: true, error: '', label: 'etalons', video, aspect: W / H, frameData: null, markers: [], markersFrame: 0,
      processCanvas: { width: W, height: H }, exposureGain: 1, activeIrChannel: 'max', supportsRealExposure: false,
      scene: {}, grab() { this.frameData = frame(this.scene, rnd); },
      setExposureGain(g) { this.exposureGain = g; }, async lockCameraControls() { return false; }
    };
    const s = new Shooter({ index: 1, name: 'E', camera: cam, target: { ids: { topLeft: 10, topRight: 20, bottomRight: 30, bottomLeft: 40 } }, settings: session.settings, audio: silent });
    session.cameras.push(cam); session.shooters.push(s);
    document.body.appendChild(s.root);
    const aim = (dx = 0, dy = 0) => {
      s.H = targetHomographyFromCorners(CORNERS.map((c) => ({ x: c.x + dx, y: c.y + dy })), session.settings.targetAspect);
      s.Hinv = invert3x3(s.H);
    };
    aim(); s.state = 'ready';

    const events = [];
    let frames = 0, diag = 2166136261;
    const start = now;
    const log = (type) => (u, v, t, prep) => events.push([type, frames, Math.round(t - start), round(u), round(v), ...(prep ? ['tests'] : [])]);
    for (const [name, type] of [['_registerShot', 'hit'], ['_appendTrace', 'trace']]) {
      const inner = s[name].bind(s), note = log(type);
      s[name] = (...a) => { note(...a); return inner(...a); };
    }
    const T = {
      s, cam, session, settings: session.settings, aim, rnd,
      // Viens kadrs: laiks +ms, aina ar plankumiem, atjaunināšana, rādītāju kontrolsumma.
      step(spots = [], ms = 33, scene = {}) {
        advance(ms);
        cam.scene = { ...T.scene, ...scene, spots };
        cam.grab(); frames++;
        s.update();
        diag = hash(diag, JSON.stringify(round([
          s.state, s._lastLaser, s._light, !!s.present, s._laserMark, Array.from(s.engine.maskCache?.buf || []).reduce((a, b) => a + b, 0),
          s.lhState.dataset.i18n, s.lightHud.dataset.s, s.lhPeak.textContent, s.lhBg.textContent
        ])));
      },
      idle(n, scene) { for (let i = 0; i < n; i++) T.step([], 33, scene); },
      live() { s.state = 'countdown'; s.goLive(); },
      note(x) { events.push(['solis', frames, x]); },
      scene: {},
      end() {
        const shots = [...s.shots, ...s.prepShots].map((q) => round([q.score, q.time, q.trace.length]));
        s.dispose(); s.root.remove();
        return { frames, events, shots, state: s.state, diag };
      }
    };
    return T;
  }
  const dot = (dx, dy, r = 3, c) => ({ x: AT.x + dx, y: AT.y + dy, r, c });
  const out = {};

  const basic = (profile) => {
    const T = rig(profile);
    T.idle(5); T.live(); T.idle(10);
    for (const [dx, dy] of [[0, 0], [12, 4], [-40, 30], [60, -70], [0, 112]]) {
      for (let i = 0; i < 4; i++) T.step([dot(dx, dy)]);
      T.idle(10);
    }
    return T.end();
  };
  out['web: pieci šāvieni'] = basic('webcam');
  out['IR: pieci šāvieni'] = basic('ir');

  {
    const T = rig('webcam'); T.idle(3); T.live();
    T.note('šāviens aizsardzības laikā pēc starta'); T.step([dot(0, 0)]); T.idle(8);
    T.note('atkārtots punkts pēc 66 ms'); T.step([dot(5, 5)]); T.idle(1); T.step([dot(5, 5)]); T.idle(10);
    T.note('punkts deg un kustas'); for (let i = 0; i < 20; i++) T.step([dot(i, -i)]); T.idle(10);
    T.note('vājš punkts trases logā'); T.step([dot(0, 0)]);
    for (let i = 0; i < 12; i++) T.step([dot(i * 2, 0, 2, [215 - i * 12, 215 - i * 12, 215 - i * 12])]); T.idle(40);
    T.note('ārpus mērķa'); T.step([dot(-120, 0)]); T.step([dot(84, 0)]); T.step([dot(86, 100)]); T.idle(10);
    out['web: atkārtots punkts, trase, mala'] = T.end();
  }
  {
    const T = rig('webcam'); T.idle(3);
    T.note('punkts jau fonā, delta to neredz'); T.step([dot(0, 0)]); T.live(); T.step([dot(0, 0)]);
    for (let i = 0; i < 10; i++) T.step([dot(0, 0)]);
    T.note('šāviens ar statisku punktu kadrā'); T.step([dot(0, 0), dot(30, 30)]); T.idle(12);
    T.note('šāviens pēc tam'); T.step([dot(10, 0)]); T.idle(5);
    out['web: absolūtais detektors, statisks punkts (K1)'] = T.end();
  }
  for (const profile of ['webcam', 'ir']) {
    const T = rig(profile); T.scene = { paper: 60, grad: 10 }; T.idle(3); T.live(); T.idle(10);
    T.note('liels gaišs laukums'); for (let i = 0; i < 3; i++) T.step([{ ...dot(0, 0, 25), square: true }]); T.idle(15);
    T.note('viss kadrs gaišāks'); T.idle(6, { light: 60 }); T.idle(15);
    T.note('lēna gaismas maiņa'); for (let i = 0; i < 30; i++) T.idle(1, { light: i * 3 }); T.idle(15);
    T.note('troksnis'); T.idle(20, { noise: 25 }); T.step([dot(0, 0)], 33, { noise: 25 }); T.step([dot(0, 0)], 33, { noise: 25 }); T.idle(20);
    T.note('mērķis kustas'); for (let i = 0; i < 10; i++) { T.aim(i * 0.004, 0); T.idle(1); } T.step([dot(0, 0)]); T.step([dot(0, 0)]); T.idle(5);
    out[`${profile === 'ir' ? 'IR' : 'web'}: gaisma, troksnis, kustība`] = T.end();
  }
  for (const color of ['red', 'green']) {
    const T = rig('webcam', 1, { colorMode: color }); T.idle(3); T.live(); T.idle(10);
    for (const c of [[255, 40, 40], [40, 255, 40], [255, 255, 255]]) { T.step([dot(0, 0, 3, c)]); T.idle(10); }
    T.note('punkts jau fonā'); T.step([dot(20, 0, 3, [255, 40, 40])]); T.s.pause(); T.step([dot(20, 0, 3, [255, 40, 40])]); T.s.resume();
    for (let i = 0; i < 10; i++) T.step([dot(20, 0, 3, [255, 40, 40])]);
    out[`web: krāsu filtrs ${color} (K6)`] = T.end();
  }
  {
    const T = rig('ir'); T.idle(3); T.live(); T.idle(10);
    T.note('viens kadrs'); T.step([dot(0, 0)]); T.idle(10);
    T.note('divi kadri tālu viens no otra'); T.step([dot(-40, 0)]); T.step([dot(40, 0)]); T.idle(10);
    T.note('izlaists kadrs, 66 ms'); T.step([dot(3, 0)]); T.idle(1); T.step([dot(5, 0)]); T.idle(10);
    T.note('pārtraukums 165 ms'); T.step([dot(3, 0)]); T.idle(4); T.step([dot(3, 0)]); T.idle(10);
    T.note('vājš punkts'); for (let i = 0; i < 4; i++) T.step([dot(0, 0, 3, [215, 215, 215])]); T.idle(10);
    T.note('tieši pie sliekšņa'); for (const v of [224, 225, 226]) { for (let i = 0; i < 3; i++) T.step([dot(0, 0, 3, [v, v, v])]); T.idle(10); }
    T.note('otrs šāviens aizsardzības laikā'); T.step([dot(0, 0)]); T.step([dot(0, 0)]); T.idle(1); for (let i = 0; i < 8; i++) T.step([dot(9, 9)]); T.idle(10);
    T.note('ārpus mērķa, tad mērķī'); T.step([dot(88, 0)]); T.step([dot(0, 0)]); T.step([dot(0, 0)]); T.idle(5);
    T.note('īsa pauze starp diviem kadriem'); T.session.setRefractory(10); T.step([dot(0, 0)]); T.s.pause(); T.step([dot(0, 0)]); T.s.resume(); T.step([dot(0, 0)]); T.idle(10); T.session.setRefractory(200);
    T.note('programmas ekspozīcija 0,8'); T.session.setCameraExposure(80); T.idle(5); T.step([dot(0, 0)]); T.step([dot(0, 0, 3, [204, 204, 204])]); T.step([dot(0, 0, 3, [204, 204, 204])]);
    out['IR: apstiprinājums'] = T.end();
  }
  for (const profile of ['webcam', 'ir']) {
    const T = rig(profile); T.idle(5);
    T.note('izmēģinājums'); T.s._toggleArm(); T.idle(3); for (let i = 0; i < 3; i++) T.step([dot(0, 0)]); T.idle(10);
    T.note('izmēģinājums izslēgts un ieslēgts ar punktu kadrā'); T.step([dot(8, 8)]); T.s._toggleArm(); T.step([dot(8, 8)]); T.s._toggleArm(); for (let i = 0; i < 3; i++) T.step([dot(8, 8)]); T.idle(8);
    T.s._toggleArm(); T.live(); T.idle(10);
    T.note('pauze apstiprinājuma vidū'); T.step([dot(0, 0)]); T.s.pause(); T.step([dot(0, 0)]); T.idle(3); T.s.resume(); T.step([dot(0, 0)]); T.idle(8); T.step([dot(0, 0)]); T.step([dot(0, 0)]); T.idle(8);
    T.note('kamera pazūd un atgriežas'); T.cam.ready = false; T.cam.error = 'cam.missing'; T.s.onCameraChange(); T.idle(3); T.cam.ready = true; T.cam.error = ''; T.s.onCameraChange(); T.s.resume(); T.idle(10); T.step([dot(0, 0)]); T.step([dot(0, 0)]); T.idle(5);
    T.note('no jauna'); T.s.restart(); T.idle(5); T.s.shotCount = 2; T.live(); T.idle(10);
    for (let k = 0; k < 3; k++) { T.step([dot(k, 0)]); T.step([dot(k, 0)]); T.idle(10); }
    T.note(T.s.state);
    out[`${profile === 'ir' ? 'IR' : 'web'}: stāvokļu maiņa`] = T.end();

    const C = rig(profile, 7); C.idle(5); C.s._toggleArm(); C.idle(5);
    const status = [];
    const result = await settle(C.session.autoCalibrateCamera((...a) => status.push(a[0])));
    C.note(JSON.stringify(round([result, status])));
    C.step([dot(0, 0)]); C.step([dot(0, 0)]); C.idle(10); C.step([dot(20, 0)]); C.step([dot(20, 0)]); C.idle(10); C.step([dot(0, 40)]); C.step([dot(0, 40)]); C.idle(5);
    out[`${profile === 'ir' ? 'IR' : 'web'}: automātiskā kalibrācija`] = C.end();
  }

  // Nejaušas, bet vienmēr vienādas virknes: punkti, gaisma, slīdņi, pauzes.
  for (const profile of ['webcam', 'ir']) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const T = rig(profile, seed * 101), r = T.rnd, n = (k) => Math.floor(r() * k);
      T.idle(3); T.live();
      for (let k = 0; k < 40; k++) {
        const a = r(), at = dot(n(170) - 85, n(230) - 115, 1 + n(6), [150 + n(106), 150 + n(106), 150 + n(106)]);
        const ms = 8 + n(60);
        if (a < 0.6) for (let i = 0, m = 1 + n(5); i < m; i++) { T.step([{ ...at, x: at.x + n(5), y: at.y + n(5) }], ms); if (r() < 0.2) T.step([], ms); }
        else if (a < 0.7) T.scene = { light: n(60) - 20, noise: n(12), paper: 60 + n(150) };
        else if (a < 0.8) { T.session.setThreshold(120 + n(130)); T.session.setDeltaMargin(n(60)); T.session.setGlareContrastMin(5 + n(50)); T.session.setGlareAreaLimit(5 + n(30)); T.session.setSpotSizeMax(5 + n(40)); }
        else if (a < 0.85) T.session.setCameraExposure(50 + n(130));
        else if (a < 0.9) { T.s.pause(); T.idle(n(4)); T.s.resume(); }
        else if (a < 0.95) T.aim(r() * 0.02, r() * 0.02);
        else T.session.setRefractory(50 + n(300));
        for (let i = 0, m = n(8); i < m; i++) T.step([], ms);
      }
      out[`${profile === 'ir' ? 'IR' : 'web'}: nejauša virkne ${seed}`] = T.end();
    }
  }
  return out;
}

(async () => {
  const b = await L.launch();
  let got;
  try {
    const p = await (await L.ctx(b)).newPage();
    p.on('pageerror', (e) => console.log('KĻŪDA lapā:', e.message));
    await p.goto(`http://127.0.0.1:${port}/#/iestatijumi`);
    await L.enter(p);
    const seeds = Number(process.env.DZINEJS_VIRKNES) || 6;
    got = await p.evaluate(`(${record.toString().replace('SEEDS', String(seeds))})()`);
  } finally { await b.close(); }

  const text = `{\n${Object.entries(got).map(([k, v]) => `${JSON.stringify(k)}: {"frames": ${v.frames}, "state": ${JSON.stringify(v.state)}, "diag": ${v.diag}, "shots": ${JSON.stringify(v.shots)}, "events": [\n${v.events.map((e) => `  ${JSON.stringify(e)}`).join(',\n')}\n]}`).join(',\n')}\n}\n`;
  if (process.argv.includes('--ieraksti')) {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(process.env.DZINEJS_FAILS || FILE, text);
    console.log(`Ierakstīts: ${Object.keys(got).length} virknes`);
    return;
  }
  const want = JSON.parse(fs.readFileSync(process.env.DZINEJS_FAILS || FILE, 'utf8'));
  got = JSON.parse(text);
  let bad = 0;
  for (const name of new Set([...Object.keys(want), ...Object.keys(got)])) {
    const a = want[name], c = got[name];
    if (JSON.stringify(a) === JSON.stringify(c)) {
      console.log(`OK ${name}: ${c.frames} kadri, ${c.events.filter((e) => e[0] === 'hit').length} šāvieni, ${c.events.filter((e) => e[0] === 'trace').length} trases punkti`);
      continue;
    }
    bad = 1;
    const i = a && c ? a.events.findIndex((e, k) => JSON.stringify(e) !== JSON.stringify(c.events[k])) : -1;
    const why = !a || !c ? 'virknes nav vienā no pusēm'
      : i >= 0 ? `${i}. notikums: bija ${JSON.stringify(a.events[i])}, tagad ${JSON.stringify(c.events[i])}`
        : a.events.length !== c.events.length ? `lieks notikums ${JSON.stringify(c.events[a.events.length])}`
          : 'notikumi sakrīt, atšķiras rādītāji, maska vai rezultāts';
    console.log(`KĻŪDA ${name}: ${why}`);
  }
  process.exitCode = bad;
})().catch((e) => { console.log('KĻŪDA', e.message); process.exit(1); });
