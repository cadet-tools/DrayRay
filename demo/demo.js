// Publiskās demonstrācijas papildinājums. Programmā (app/) tā nav: failu pievieno tikai demo/build.cjs.
// Īstās kameras vietā dod zīmētu attēlu ar drukas mērķiem un pats „šauj” tajos dalībniekos, kuru sērija notiek.
// Pārējais ir īstā programma: mērķus un punktus atrod tā pati apstrāde. Tas NAV fiziska lāzera tests.
(() => {
  const TEXT = {
    lv: ['Izstrādes demonstrācija', 'imitēta kamera un šāvieni', 'Imitēta kamera'],
    en: ['Development demo', 'simulated camera and shots', 'Simulated camera']
  };
  const text = () => TEXT[document.documentElement.lang === 'en' ? 'en' : 'lv'];

  // Ja programma neielādējās (piemēram, pārlūka kešatmiņā sajaukušies vecie un jaunie faili), vienreiz ielādē no jauna.
  window.addEventListener('load', async () => {
    try {
      if (!document.getElementById('boot')) { sessionStorage.removeItem('dryray_retry'); return; }
      if (sessionStorage.getItem('dryray_retry')) return;
      sessionStorage.setItem('dryray_retry', '1');
      await fetch(location.pathname, { cache: 'reload' });
      location.reload();
    } catch (_) { /* paliek paziņojums „Demonstrācija neielādējās” */ }
  });

  /* ---------- Norāde katras lapas augšā ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('aside');
    bar.className = 'demo-bar';
    bar.append(document.createElement('strong'), document.createElement('span'));
    const show = () => {
      bar.children[0].textContent = text()[0];
      bar.children[1].textContent = ` · ${text()[1]}`;
      bar.setAttribute('aria-label', text()[0]);
    };
    show();
    new MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    document.body.prepend(bar);
  });

  const bits = window.DEMO_MARKERS;
  if (!bits) return; // mērķu drukas lapai kamera nav vajadzīga

  /* ---------- Mērķa lapa (tie paši izmēri mm, kas targets/generator.html) ---------- */
  const IDS = [[10, 20, 30, 40], [50, 60, 70, 80], [90, 100, 110, 120], [130, 140, 150, 160]];
  const MM = 5; // pikseļi uz milimetru
  // Maigs kontrasts kā mēreni eksponētā kamerā. Balts papīrs ar melniem marķieriem dažos izmēros
  // bloķē šāvienu ieskaitīšanu (zināmā, vēl neatrisinātā problēma K1), un demonstrācija apstātos.
  const PAPER = '#a0a0a0', INK = '#262626';
  // art: vingrinājuma lapas zīmējums; bez tā gredzenu mērķis.
  function sheet(ids, art) {
    const c = document.createElement('canvas');
    c.width = 210 * MM;
    c.height = 297 * MM;
    const x = c.getContext('2d');
    x.scale(MM, MM);
    x.fillStyle = PAPER;
    x.fillRect(0, 0, 210, 297);
    if (art) {
      // Tas pats papīra tonis, kas gredzenu mērķim.
      x.filter = 'brightness(.83)';
      x.drawImage(art, 12, 12, 186, 273);
      x.filter = 'none';
    } else rings(x);
    corners(x, ids);
    return c;
  }
  function rings(x) {
    const step = 186 * 0.045, ring = (r) => { x.beginPath(); x.arc(105, 148.5, r, 0, 7); };
    x.fillStyle = '#3c3c3c';
    ring(step * 4);
    x.fill();
    x.lineWidth = 0.5;
    for (let k = 10; k >= 1; k--) { x.strokeStyle = k <= 4 ? PAPER : INK; ring(step * k); x.stroke(); }
    x.font = `700 ${step * 0.62}px Arial, sans-serif`;
    x.textAlign = 'center';
    for (let s = 1; s <= 9; s++) {
      x.fillStyle = s >= 7 ? PAPER : INK;
      for (const side of [-1, 1]) x.fillText(String(s), 105 + side * step * (10.5 - s), 148.5 + step * 0.22);
    }
  }
  function corners(x, ids) {
    [[12, 12], [163, 12], [163, 250], [12, 250]].forEach(([mx, my], i) => {
      x.fillStyle = PAPER;
      x.fillRect(mx - 3, my - 3, 41, 41);
      x.fillStyle = INK;
      x.fillRect(mx, my, 35, 35);
      x.fillStyle = PAPER;
      const cell = 35 / 6;
      bits[ids[i]].forEach((row, r) => row.forEach((on, k) => { if (on) x.fillRect(mx + (k + 1) * cell, my + (r + 1) * cell, cell + 0.02, cell + 0.02); }));
    });
  }

  /* ---------- Imitētās kameras ---------- */
  const W = 1280, H = 720;
  const setup = () => { try { return JSON.parse(localStorage.getItem('dryray_settings_v1')).setup || {}; } catch (_) { return {}; } };
  const cameras = [0, 1, 2, 3].map((no) => ({ no, id: `demo-${no + 1}`, dots: new Map() }));
  let sheets = null, shown = '';
  // Katram vingrinājumam sava lapa (body data-sheet no programmas).
  async function sheetsNow() {
    const id = document.body.dataset.sheet || 'rings';
    if (sheets && shown === id) return;
    let art = null;
    if (id !== 'rings') {
      const [{ sheetById }, { sheetImage }] = await Promise.all([import('./src/targets/catalog.js'), import('./src/targets/picture.js')]);
      art = sheetImage(sheetById(id));
      await art.decode();
    }
    sheets = IDS.map((ids) => sheet(ids, art));
    shown = id;
  }

  function open(cam) {
    // Attēlā ir tik mērķu, cik dalībnieku.
    const n = Math.min(4, Math.max(1, Number(document.body.dataset.shooters) || setup().shooterCount || 1));
    const w = [430, 420, 380, 290][n - 1], gap = (W - n * w) / (n + 1);
    cam.place = Array.from({ length: n }, (_, i) => ({ x: gap + i * (w + gap), y: (H - w * 297 / 210) / 2, w }));
    cam.back = document.createElement('canvas');
    cam.back.width = W;
    cam.back.height = H;
    const b = cam.back.getContext('2d');
    b.imageSmoothingQuality = 'high';
    b.fillStyle = '#565656';
    b.fillRect(0, 0, W, H);
    cam.place.forEach((p, i) => b.drawImage(sheets[i], p.x, p.y, p.w, p.w * 297 / 210));
    cam.canvas ||= Object.assign(document.createElement('canvas'), { width: W, height: H });
    // Straumes vietā vienkāršs objekts ar to, ko no tās lieto programma.
    const track = Object.assign(new EventTarget(), {
      kind: 'video', label: `${text()[2]} ${cam.no + 1}`,
      stop() {},
      getSettings: () => ({ deviceId: cam.id, width: W, height: H }),
      // IR profils bez manuālas ekspozīcijas punktus neieskaita (K2), tāpēc imitētā kamera to „atbalsta”.
      getCapabilities: () => ({ exposureMode: ['continuous', 'manual'], exposureTime: { min: 1, max: 1000, step: 1 } }),
      applyConstraints: async () => {}
    });
    return { demo: cam, getTracks: () => [track], getVideoTracks: () => [track] };
  }

  // Zīmē kadru brīdī, kad programma to nolasa. Punkts paliek vismaz trīs kadrus, lai to pamana arī lēns telefons.
  function paint(cam) {
    const now = performance.now();
    if (now - (cam.painted || 0) < 10) return cam.canvas;
    cam.painted = now;
    const x = cam.canvas.getContext('2d');
    x.drawImage(cam.back, 0, 0);
    for (const [k, d] of cam.dots) {
      const p = cam.place[k];
      if (!p || (now > d.until && d.frames >= 3)) { cam.dots.delete(k); continue; }
      d.frames += 1;
      const at = [p.x + d.x * p.w / 210, p.y + d.y * p.w / 210], r = Math.max(4, p.w / 85);
      x.fillStyle = '#ff3020';
      x.beginPath(); x.arc(...at, r, 0, 7); x.fill();
      x.fillStyle = '#fff';
      x.beginPath(); x.arc(...at, r * 0.75, 0, 7); x.fill();
    }
    return cam.canvas;
  }

  // Programma zīmēto kadru saņem tieši. Caur captureStream un īstu video WebKit pārlūkā (iPhone, iPad)
  // imitētie šāvieni dažās palaišanas reizēs netika pamanīti.
  const native = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'srcObject');
  Object.defineProperty(HTMLMediaElement.prototype, 'srcObject', {
    configurable: true,
    get() { return this.demoStream || native.get.call(this); },
    set(stream) {
      this.demoStream = stream?.demo ? stream : null;
      if (!this.demoStream) { native.set.call(this, stream); return; }
      for (const [key, value] of Object.entries({ readyState: 4, videoWidth: W, videoHeight: H })) Object.defineProperty(this, key, { configurable: true, value });
      this.play = async () => {};
    }
  });
  const drawImage = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (source, ...rest) {
    return drawImage.call(this, source.demoStream ? paint(source.demoStream.demo) : source, ...rest);
  };

  const devices = {
    addEventListener() {}, removeEventListener() {},
    async getUserMedia(want) {
      await sheetsNow();
      const id = want?.video?.deviceId?.exact;
      return open(cameras.find((c) => c.id === id) || cameras[0]);
    },
    async enumerateDevices() {
      return cameras.map((c) => ({ kind: 'videoinput', deviceId: c.id, groupId: '', label: `${text()[2]} ${c.no + 1}` }));
    }
  };
  // Demonstrācija nekad neprasa īsto kameru.
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: devices });

  /* ---------- Imitētie šāvieni ---------- */
  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const next = new WeakMap();
  setInterval(() => {
    const windows = [...document.querySelectorAll('.shooter')], s = setup(), now = performance.now();
    const cams = Math.max(1, Math.min(windows.length, s.cameraCount || 1));
    windows.forEach((win, i) => {
      if (win.dataset.state !== 'live') { next.delete(win); return; }
      if (!next.has(win)) next.set(win, now + 1200 + Math.random() * 900);
      if (now < next.get(win)) return;
      next.set(win, now + 1500 + Math.random() * 1500);
      const cam = cameras.find((c) => c.id === s.deviceIds?.[Math.floor(i * cams / windows.length)]) || cameras[0];
      cam.dots.set(Number(win.querySelector('.target-select').value), { x: 105 + normal() * 17, y: 148.5 + normal() * 17, until: now + 170, frames: 0 });
    });
  }, 100);
})();
