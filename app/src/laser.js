// Lāzera punkta detektēšana. Strādā ar jau iegūtu ImageData (lai vienā kadrā
// vienu reizi nolasītu pikseļus un sadalītu pa vairākiem mērķa reģioniem).
// Koordinātes atgriež normalizētas (0..1) attiecībā pret pilno kadru.

export function getFrameData(ctx, width, height) {
  return ctx.getImageData(0, 0, width, height);
}

// Lineāra ekspozīcija pikseļu datos (bez CSS filtra — uzticamāka detektēšanai).
export function applyExposureToImageData(imageData, gain) {
  if (!imageData || Math.abs(gain - 1) < 0.02) return imageData;
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = Math.min(255, d[i] * gain);
    d[i + 1] = Math.min(255, d[i + 1] * gain);
    d[i + 2] = Math.min(255, d[i + 2] * gain);
  }
  return imageData;
}

export function regionBounds(width, height, region) {
  return {
    rx0: Math.max(0, Math.floor((region ? region.x0 : 0) * width)),
    ry0: Math.max(0, Math.floor((region ? region.y0 : 0) * height)),
    rx1: Math.min(width, Math.ceil((region ? region.x1 : 1) * width)),
    ry1: Math.min(height, Math.ceil((region ? region.y1 : 1) * height))
  };
}

function colorHitAt(colorMode, r, g, b, margin = 30) {
  if (colorMode === 'red') return (r - g > margin && r - b > margin);
  if (colorMode === 'green') return (g - r > margin && g - b > margin);
  return true;
}

// Reģiona spilgtuma režģis — salīdzina fonu ar lāzera kadru (atrod jauno spožumu).
export function buildRegionGrid(imageData, width, height, region, cols = 28, rows = 28, colorMode = 'any') {
  const data = imageData.data;
  const { rx0, ry0, rx1, ry1 } = regionBounds(width, height, region);
  const cellW = Math.max(1, (rx1 - rx0) / cols);
  const cellH = Math.max(1, (ry1 - ry0) / rows);
  const maxGrid = new Float32Array(cols * rows);
  const sumGrid = new Float32Array(cols * rows);
  const cntGrid = new Uint32Array(cols * rows);

  for (let y = ry0; y < ry1; y++) {
    for (let x = rx0; x < rx1; x++) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (!colorHitAt(colorMode, r, g, b)) continue;
      const bright = Math.max(r, g, b);
      const cx = Math.min(cols - 1, Math.floor((x - rx0) / cellW));
      const cy = Math.min(rows - 1, Math.floor((y - ry0) / cellH));
      const idx = cy * cols + cx;
      if (bright > maxGrid[idx]) maxGrid[idx] = bright;
      sumGrid[idx] += bright;
      cntGrid[idx]++;
    }
  }

  const avgGrid = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    avgGrid[i] = cntGrid[i] ? sumGrid[i] / cntGrid[i] : 0;
  }
  return { maxGrid, avgGrid, cols, rows, rx0, ry0, rx1, ry1, cellW, cellH };
}

export function mergeRegionGrids(grids) {
  if (!grids.length) return null;
  const { cols, rows } = grids[0];
  const maxGrid = new Float32Array(cols * rows);
  const avgGrid = new Float32Array(cols * rows);
  for (const g of grids) {
    for (let i = 0; i < cols * rows; i++) {
      if (g.maxGrid[i] > maxGrid[i]) maxGrid[i] = g.maxGrid[i];
      avgGrid[i] += g.avgGrid[i];
    }
  }
  for (let i = 0; i < cols * rows; i++) avgGrid[i] /= grids.length;
  return { ...grids[0], maxGrid, avgGrid };
}

// Sarkanums: cik daudz sarkanais kanāls pārsniedz pārējos. Uz pelēka vai balta fona tas ir
// ap nulli, tāpēc sarkanam punktam ir daudz lielāka rezerve nekā spilgtumam.
const redness = (d, i) => d[i] - (d[i + 1] + d[i + 2]) / 2;

export function buildRedGrid(imageData, width, height, region, cols, rows) {
  const data = imageData.data;
  const { rx0, ry0, rx1, ry1 } = regionBounds(width, height, region);
  const cellW = Math.max(1, (rx1 - rx0) / cols);
  const cellH = Math.max(1, (ry1 - ry0) / rows);
  const grid = new Float32Array(cols * rows);
  for (let y = ry0; y < ry1; y++) {
    for (let x = rx0; x < rx1; x++) {
      const v = redness(data, (y * width + x) * 4);
      const idx = Math.min(rows - 1, Math.floor((y - ry0) / cellH)) * cols + Math.min(cols - 1, Math.floor((x - rx0) / cellW));
      if (v > grid[idx]) grid[idx] = v;
    }
  }
  return grid;
}

// Punkta centrs: logā ap šūnu to pikseļu vidus, kuru sarkanums ir tuvu lielākajam.
export function redSpotCentre(imageData, width, height, px, py, radius) {
  const data = imageData.data;
  const x0 = Math.max(0, px - radius), x1 = Math.min(width, px + radius + 1);
  const y0 = Math.max(0, py - radius), y1 = Math.min(height, py + radius + 1);
  let top = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) top = Math.max(top, redness(data, (y * width + x) * 4));
  let sx = 0, sy = 0, sum = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const v = redness(data, (y * width + x) * 4);
      if (v < top * 0.6) continue;
      sx += x * v; sy += y * v; sum += v;
    }
  }
  return sum ? { x: sx / sum / width, y: sy / sum / height } : null;
}

export function findDeltaSpot(bgGrid, laserGrid, width, height) {
  const n = bgGrid.cols * bgGrid.rows;
  let best = -1, bestDelta = 0;
  for (let i = 0; i < n; i++) {
    const delta = laserGrid.maxGrid[i] - bgGrid.maxGrid[i];
    if (delta > bestDelta) { bestDelta = delta; best = i; }
  }
  if (best < 0 || bestDelta < 10) return null;
  const cx = best % bgGrid.cols;
  const cy = Math.floor(best / bgGrid.cols);
  const px = Math.round(bgGrid.rx0 + (cx + 0.5) * bgGrid.cellW);
  const py = Math.round(bgGrid.ry0 + (cy + 0.5) * bgGrid.cellH);
  return {
    delta: bestDelta,
    bgPeak: bgGrid.maxGrid[best],
    laserPeak: laserGrid.maxGrid[best],
    px,
    py,
    x: px / width,
    y: py / height
  };
}

// Detalizēta punkta analīze ap konkrētu pikseli (lāzera kodols vs statisks atspīdums).
export function analyzeSpotAt(imageData, width, height, px, py, colorMode = 'any', win = null) {
  const data = imageData.data;
  const radius = win ?? Math.max(4, Math.round(Math.min(width, height) * 0.03));
  const wx0 = Math.max(0, px - radius);
  const wx1 = Math.min(width, px + radius);
  const wy0 = Math.max(0, py - radius);
  const wy1 = Math.min(height, py + radius);

  let peak = 0, peakR = 0, peakG = 0, peakB = 0, peakX = px, peakY = py;
  let localSum = 0, localCnt = 0, spotCnt = 0;
  const peakThr = 40;

  for (let y = wy0; y < wy1; y++) {
    for (let x = wx0; x < wx1; x++) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const bright = Math.max(r, g, b);
      localSum += bright;
      localCnt++;
      if (!colorHitAt(colorMode, r, g, b)) continue;
      if (bright > peak) {
        peak = bright;
        peakR = r;
        peakG = g;
        peakB = b;
        peakX = x;
        peakY = y;
      }
      if (bright >= peakThr) spotCnt++;
    }
  }

  const localAvg = localCnt ? localSum / localCnt : 0;
  const localContrast = peak - localAvg;
  const spotFrac = localCnt ? spotCnt / localCnt : 0;

  return {
    peak,
    peakR,
    peakG,
    peakB,
    peakX,
    peakY,
    localAvg,
    localContrast,
    spotFrac,
    x: peakX / width,
    y: peakY / height
  };
}

export function brightFracAtThreshold(imageData, width, height, region, threshold, colorMode = 'any') {
  const data = imageData.data;
  const { rx0, ry0, rx1, ry1 } = regionBounds(width, height, region);
  let total = 0, bright = 0;
  for (let y = ry0; y < ry1; y++) {
    for (let x = rx0; x < rx1; x++) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (!colorHitAt(colorMode, r, g, b)) continue;
      total++;
      if (Math.max(r, g, b) >= threshold) bright++;
    }
  }
  return total ? bright / total : 0;
}

// Detalizēta reģiona analīze (auto-kalibrācijai): histogramma, p90/p95, krāsu pīķis.
export function analyzeRegionStats(imageData, width, height, region, colorMode = 'any') {
  const data = imageData.data;
  const { rx0, ry0, rx1, ry1 } = regionBounds(width, height, region);
  const hist = new Uint32Array(256);
  const margin = 30;
  const colorHit = (r, g, b) => {
    if (colorMode === 'red') return (r - g > margin && r - b > margin);
    if (colorMode === 'green') return (g - r > margin && g - b > margin);
    return true;
  };

  let sum = 0, cnt = 0, peak = 0, peakR = 0, peakG = 0, peakB = 0;
  for (let y = ry0; y < ry1; y++) {
    for (let x = rx0; x < rx1; x++) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (!colorHit(r, g, b)) continue;
      const bright = Math.max(r, g, b);
      hist[bright]++;
      sum += bright;
      cnt++;
      if (bright > peak) {
        peak = bright;
        peakR = r;
        peakG = g;
        peakB = b;
      }
    }
  }
  if (!cnt) return { avg: 0, peak: 0, p90: 0, p95: 0, brightFrac: 0, peakR, peakG, peakB };

  const avg = sum / cnt;
  // p-tā procentile: virs tās paliek (1−p) daļa pikseļu (skaita no spožākā gala).
  const pct = (p) => {
    const need = Math.max(1, Math.ceil(cnt * (1 - p)));
    let seen = 0;
    for (let v = 255; v >= 0; v--) {
      seen += hist[v];
      if (seen >= need) return v;
    }
    return 0;
  };
  const atThr = (t) => {
    let n = 0;
    for (let v = t; v < 256; v++) n += hist[v];
    return n / cnt;
  };

  return {
    avg,
    peak,
    p90: pct(0.90),
    p95: pct(0.95),
    brightFrac: atThr(Math.round(avg + 35)),
    brightFrac220: atThr(220),
    peakR,
    peakG,
    peakB
  };
}

// Ātri izmēra gaismas līmeni reģionā (HUD rādītājiem): pīķis, vidējais (fons) un
// to pikseļu daļa, kas pārsniedz slieksni. Skenē ar soli, lai būtu ātri.
export function measureRegionLight(imageData, width, height, region, threshold) {
  const data = imageData.data;
  const { rx0, ry0, rx1, ry1 } = regionBounds(width, height, region);
  const stride = 3;
  let peak = 0, sum = 0, n = 0, bright = 0;
  for (let y = ry0; y < ry1; y += stride) {
    for (let x = rx0; x < rx1; x += stride) {
      const i = (y * width + x) * 4;
      const b = Math.max(data[i], data[i + 1], data[i + 2]);
      sum += b; n++;
      if (b > peak) peak = b;
      if (b >= threshold) bright++;
    }
  }
  const avg = n ? sum / n : 0;
  return { peak, avg, brightFrac: n ? bright / n : 0 };
}

// region — normalizēts {x0, y0, x1, y1} (0..1). Ja nav norādīts, skenē visu kadru.
// Algoritms: atrod spožāko punktu (lāzera kodolu), pārbauda, ka tas ir LOKĀLS un
// KONTRASTĒ ar fonu (citādi tas ir pārgaismojums), tad aprēķina centroidu logā ap to.
// Atgriež arī diagnostiku (peak/background), lai lietotājs redz, kāpēc nereģistrē.
export function detectLaserInRegion(imageData, width, height, region, threshold, colorMode, opts = {}) {
  if (typeof opts === 'boolean') opts = { relaxed: opts };
  const {
    relaxed = false,
    brightLimit = relaxed ? 0.16 : 0.10,
    contrastMin = relaxed ? 12 : 30,
    spotSizeMax = relaxed ? 0.42 : 0.18
  } = opts;
  const data = imageData.data;
  const margin = 30;
  const { rx0, ry0, rx1, ry1 } = regionBounds(width, height, region);

  const colorHit = (r, g, b) => {
    if (colorMode === 'red') return (r - g > margin && r - b > margin);
    if (colorMode === 'green') return (g - r > margin && g - b > margin);
    return true; // any
  };

  // 1. solis: atrod spožāko (krāsai atbilstošo) pikseli un fona vidējo spilgtumu.
  // Kandidāta meklēšanai izmanto zemu "grīdas" slieksni, lai punktu atrastu arī uz
  // gaiša (pelēka/balta) fona, kur lāzera pīķis ir zemāks par absolūto slieksni.
  const floor = relaxed ? 45 : 70;
  const hist = new Uint32Array(256); // krāsai atbilstošo pikseļu spilgtuma histogramma
  let peakVal = -1, px = -1, py = -1, sum = 0, cnt = 0;
  for (let y = ry0; y < ry1; y++) {
    for (let x = rx0; x < rx1; x++) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const bright = Math.max(r, g, b);
      sum += bright; cnt++;
      if (!colorHit(r, g, b)) continue;
      hist[bright]++;
      if (bright >= floor && bright > peakVal) {
        peakVal = bright; px = x; py = y;
      }
    }
  }
  const background = cnt ? sum / cnt : 0;

  // ADAPTĪVAIS slieksnis: lāzera punktam jābūt spožākam par fonu par noteiktu rezervi.
  // Uz tumša fona tas nokrīt zemu (punkts tāpat saturēts ~255), uz gaiša fona paceļas,
  // tā ka pati gaišā virsma netiek uzskatīta par punktu. Ierobežots ar [floor, threshold].
  const relMargin = relaxed ? 22 : 34;
  const needPeak = Math.max(floor, Math.min(threshold, Math.round(background + relMargin)));

  // brightFrac tagad attiecībā pret ADAPTĪVO slieksni — gaišu fonu vairs neuzskata par gaismu.
  let total = 0;
  for (let v = needPeak; v < 256; v++) total += hist[v];
  const regionArea = Math.max(1, (rx1 - rx0) * (ry1 - ry0));
  const brightFrac = total / regionArea;
  const base = { peak: Math.max(0, peakVal), background, brightFrac };

  // Punkts par fonu pietiekami spožāks netika atrasts.
  if (peakVal < needPeak) return { detected: false, x: 0, y: 0, count: 0, ...base, peak: Math.max(0, peakVal) };

  // Aizsargs pret pārgaismojumu: pārāk daudz gaišu pikseļu = gaišs fons, nevis punkts.
  if (brightFrac > brightLimit) return { detected: false, x: 0, y: 0, count: total, ambient: true, ...base };

  // 2. solis: logs ap spožāko punktu — centroids + LOKĀLAIS kontrasts.
  // Lāzera punkts ir mazs un krietni spožāks par savu tuvāko apkārtni; statisks
  // atspīdums/gaišs laukums aizpilda logu (vidējais ~ pīķis) → to noraidām.
  const win = Math.max(4, Math.round(Math.min(width, height) * 0.03));
  let sx = 0, sy = 0, n = 0, localSum = 0, localCnt = 0;
  const wx0 = Math.max(rx0, px - win), wx1 = Math.min(rx1, px + win);
  const wy0 = Math.max(ry0, py - win), wy1 = Math.min(ry1, py + win);
  for (let y = wy0; y < wy1; y++) {
    for (let x = wx0; x < wx1; x++) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const bright = Math.max(r, g, b);
      localSum += bright; localCnt++;
      if (bright < needPeak) continue;
      if (!colorHit(r, g, b)) continue;
      sx += x; sy += y; n++;
    }
  }
  const localAvg = localCnt ? localSum / localCnt : 0;
  const localContrast = peakVal - localAvg;
  const spotFrac = localCnt ? n / localCnt : 0;
  base.localContrast = localContrast;
  base.spotFrac = spotFrac;
  base.spotPx = n;

  if (n < (relaxed ? 1 : 2)) return { detected: false, x: 0, y: 0, count: n, ...base };
  // Plašs gaišs laukums (atspīdums) — pīķis maz atšķiras no loka vidējā → noraidām.
  if (localContrast < contrastMin) return { detected: false, x: 0, y: 0, count: n, ambient: true, ...base };
  // Lāzera punkts ir kompakts; liels gaišs laukums = atspīdums, ne šāviens.
  if (spotFrac > spotSizeMax) return { detected: false, x: 0, y: 0, count: n, oversized: true, ...base };

  const pi = (py * width + px) * 4;
  return {
    detected: true,
    x: sx / n / width,
    y: sy / n / height,
    count: n,
    peakR: data[pi],
    peakG: data[pi + 1],
    peakB: data[pi + 2],
    ...base
  };
}

// Detektēšanas riska maska — SASKAŅOTA ar delta-detektoru (fona atņemšanu).
// Lāzers reģistrējas, ja (255 − fons) >= deltaMin. Tāpēc riska zona = vieta, kur fons
// jau tik gaišs, ka pat pilns zibsnis (~255) nesasniedz slieksni — proti, nepietiek
// "vietas" virs fona. Sarkans = šeit lāzers, visticamāk, NETIKS uztverts.
// `deltaMin` jāpadod tas pats, ko lieto _detectLaserDelta (skat. shooter._effectiveDeltaMin).
export function drawDetectionMask({
  imageData, width, height, overlayCtx, deltaMin = 24,
  stride = 4, mapFn, cache, region
}) {
  const data = imageData.data;
  const { rx0, ry0, rx1, ry1 } = regionBounds(width, height, region);
  const cols = Math.ceil(width / stride);
  const rows = Math.ceil(height / stride);

  if (cache && (cache.cols !== cols || cache.rows !== rows || !cache.buf)) {
    cache.cols = cols; cache.rows = rows; cache.buf = new Float32Array(cols * rows);
  }
  const buf = cache ? cache.buf : null;
  let cells = 0;
  // Neliela rezerve, lai brīdinātu jau tad, kad tuvojas robežai (ne tikai pilnā piesātinājumā).
  const need = deltaMin + 6;

  overlayCtx.save();
  overlayCtx.fillStyle = '#ff3b30';
  for (let y = ry0; y < ry1; y += stride) {
    const gy = Math.floor(y / stride);
    for (let x = rx0; x < rx1; x += stride) {
      const gx = Math.floor(x / stride);
      let maxBright = 0;
      for (let yy = 0; yy < stride && y + yy < height; yy++) {
        for (let xx = 0; xx < stride && x + xx < width; xx++) {
          const i = ((y + yy) * width + (x + xx)) * 4;
          const b = Math.max(data[i], data[i + 1], data[i + 2]);
          if (b > maxBright) maxBright = b;
        }
      }
      const headroom = 255 - maxBright;            // cik vēl lāzers var pievienot virs fona
      const raw = headroom < need ? 1 : 0;         // par maz vietas detektējamam zibsnim
      let level = raw;
      if (buf) {
        const idx = gy * cols + gx;
        buf[idx] += (raw - buf[idx]) * 0.22;
        level = buf[idx];
      }
      if (level <= 0.5) continue;
      const p0 = mapFn({ x: x / width, y: y / height });
      const p1 = mapFn({ x: (x + stride) / width, y: (y + stride) / height });
      overlayCtx.globalAlpha = Math.min(0.4, 0.18 + level * 0.22);
      overlayCtx.fillRect(p0.x, p0.y, Math.ceil(p1.x - p0.x), Math.ceil(p1.y - p0.y));
      cells++;
    }
  }
  overlayCtx.restore();
  return cells;
}

// Vecā absolūtā spilgtuma maska (atstāta saderībai).
export function drawBrightMask({ imageData, width, height, overlayCtx, threshold, stride = 4, mapFn, cache, region }) {
  const data = imageData.data;
  const { rx0, ry0, rx1, ry1 } = regionBounds(width, height, region);
  const cols = Math.ceil(width / stride), rows = Math.ceil(height / stride);
  if (cache && (cache.cols !== cols || cache.rows !== rows || !cache.buf)) {
    cache.cols = cols; cache.rows = rows; cache.buf = new Float32Array(cols * rows);
  }
  const buf = cache ? cache.buf : null;
  let cells = 0;

  overlayCtx.save();
  overlayCtx.fillStyle = '#ff3b30';

  for (let y = ry0; y < ry1; y += stride) {
    const gy = Math.floor(y / stride);
    for (let x = rx0; x < rx1; x += stride) {
      const gx = Math.floor(x / stride);
      let maxBright = 0;
      for (let yy = 0; yy < stride && y + yy < height; yy++) {
        for (let xx = 0; xx < stride && x + xx < width; xx++) {
          const i = ((y + yy) * width + (x + xx)) * 4;
          const bright = Math.max(data[i], data[i + 1], data[i + 2]);
          if (bright > maxBright) maxBright = bright;
        }
      }
      const raw = maxBright >= threshold ? 1 : 0;
      let level = raw;
      if (buf) {
        const idx = gy * cols + gx;
        buf[idx] += (raw - buf[idx]) * 0.25; // EMA → stabilas zonas
        level = buf[idx];
      }
      if (level > 0.5) {
        const p0 = mapFn({ x: x / width, y: y / height });
        const p1 = mapFn({ x: (x + stride) / width, y: (y + stride) / height });
        overlayCtx.globalAlpha = Math.min(0.34, 0.14 + level * 0.22);
        overlayCtx.fillRect(p0.x, p0.y, Math.ceil(p1.x - p0.x), Math.ceil(p1.y - p0.y));
        cells++;
      }
    }
  }

  overlayCtx.restore();
  return cells;
}