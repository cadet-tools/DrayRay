// Auto-kalibrācija TIKAI PĒC FONA — lāzers NAV jātur (der impulsa lāzeram).
// Ideja: fiksē kameras ekspozīciju/balto balansu (lai fons nelec), izmēra fona troksni
// un atspīdumus, un noliek detektēšanas slieksni DROŠI virs izmērītā fona. Tad reāls
// lāzera zibsnis (kas ir daudz spožāks) tiek noķerts, bet fona svārstības — ne.

import { analyzeRegionStats, buildRegionGrid } from './laser.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function calibratedShooters(session) {
  return session.shooters.filter((s) => s.H && s.camera?.ready);
}

function uniqueCameras(session) {
  const seen = new Set();
  const cams = [];
  for (const s of calibratedShooters(session)) {
    if (s.camera && !seen.has(s.camera)) { seen.add(s.camera); cams.push(s.camera); }
  }
  return cams;
}

function percentile(arr, p) {
  const a = arr.filter((v) => v != null && !Number.isNaN(v)).sort((x, y) => x - y);
  if (!a.length) return 0;
  const idx = clamp(Math.floor(a.length * p), 0, a.length - 1);
  return a[idx];
}

function regionGrid(cam, shooter) {
  return buildRegionGrid(
    cam.frameData, cam.processCanvas.width, cam.processCanvas.height,
    shooter._targetBBox(1.12), 40, 40, 'any'
  );
}

// Izmēra fonu ~ms ilgi: per-šūnas spilgtuma diapazons (troksnis), p95, vidējais, atspīdums.
async function measureBackgroundOnly(session, ms) {
  const byShooter = new Map();
  const end = performance.now() + ms;
  while (performance.now() < end) {
    for (const s of calibratedShooters(session)) {
      const cam = s.camera;
      cam.grab();
      if (!cam.frameData) continue;
      const region = s._targetBBox(1.12);
      const stats = analyzeRegionStats(cam.frameData, cam.processCanvas.width, cam.processCanvas.height, region, 'any');
      const grid = regionGrid(cam, s);
      if (!byShooter.has(s)) byShooter.set(s, { statRows: [], min: null, max: null, cells: grid.cols * grid.rows });
      const bag = byShooter.get(s);
      bag.statRows.push(stats);
      const m = grid.maxGrid;
      if (!bag.min) { bag.min = Float32Array.from(m); bag.max = Float32Array.from(m); }
      else {
        for (let i = 0; i < m.length; i++) {
          if (m[i] < bag.min[i]) bag.min[i] = m[i];
          if (m[i] > bag.max[i]) bag.max[i] = m[i];
        }
      }
    }
    await sleep(33);
  }
  if (!byShooter.size) return null;

  // Apkopo pa visiem šāvējiem (vissliktākais gadījums = drošākais slieksnis).
  let noiseCeil = 0, p95 = 0, avg = 0, brightFrac = 0, glarePeak = 0;
  for (const [, bag] of byShooter) {
    if (!bag.statRows.length) continue;
    const ranges = [];
    for (let i = 0; i < bag.cells; i++) ranges.push(bag.max[i] - bag.min[i]);
    const cellNoise = percentile(ranges, 0.97); // ignorē dažas izlecošās šūnas
    noiseCeil = Math.max(noiseCeil, cellNoise);
    p95 = Math.max(p95, percentile(bag.statRows.map((r) => r.p95), 0.5));
    avg = Math.max(avg, percentile(bag.statRows.map((r) => r.avg), 0.5));
    brightFrac = Math.max(brightFrac, percentile(bag.statRows.map((r) => r.brightFrac), 0.5));
    glarePeak = Math.max(glarePeak, Math.max(...bag.statRows.map((r) => r.peak)));
  }
  return { noiseCeil, p95, avg, brightFrac, glarePeak };
}

// Ja kamera atbalsta īsto ekspozīciju — binārā meklēšana, lai fona p95 būtu mērenā joslā.
async function tuneRealExposure(session, onStatus) {
  const cams = uniqueCameras(session).filter((c) => c.supportsRealExposure);
  if (!cams.length) return false;
  const TARGET_LO = 85, TARGET_HI = 130;
  let lo = 0.06, hi = 0.6, chosen = 0.22;
  for (let i = 0; i < 5; i++) {
    const mid = (lo + hi) / 2;
    chosen = mid;
    for (const c of cams) await c.setRealExposureFraction(mid);
    await sleep(220);
    const prof = await measureBackgroundOnly(session, 360);
    const lvl = prof ? prof.p95 : 0;
    if (onStatus) onStatus(`Ekspozīcija ${(mid * 100).toFixed(0)}% · fons p95 ${Math.round(lvl)}`, '');
    if (lvl > TARGET_HI) hi = mid;
    else if (lvl < TARGET_LO) lo = mid;
    else break;
  }
  return true;
}

function deriveFromBackground(prof) {
  const noise = Math.round(prof.noiseCeil);
  // Delta-slieksnis: droši virs fona trokšņa. Tas ir GALVENAIS pret viltus šāvieniem.
  const deltaMargin = clamp(Math.round(noise * 1.7 + 12), 18, 140);
  // Absolūtais slieksnis (rezerves detektoram): virs fona p95 + trokšņa.
  const threshold = clamp(Math.round(prof.p95 + Math.max(25, noise)), 90, 245);
  const glareContrast = clamp(Math.round(noise * 1.5 + 12), 10, 60);
  const glareArea = clamp(Math.round((prof.brightFrac * 2.5 + 0.14) * 100), 14, 36);
  const maskThr = clamp(Math.round(Math.max(prof.p95 + 26, prof.glarePeak + 10)), 190, 255);
  return { deltaMargin, threshold, glareContrast, glareArea, maskThr, measuredNoise: noise };
}

export async function runAutoCalibration(session, onStatus) {
  if (session._autoCalibrating) return null;
  const shooters = calibratedShooters(session);
  if (!shooters.length) {
    onStatus('Vispirms jākalibrē mērķi (ArUco redzami kadrā)', 'warn');
    return null;
  }

  session._autoCalibrating = true;
  try {
    // 1. Fiksē kameras vadību (balts balanss/fokuss/ekspozīcija), lai fons nelec.
    onStatus('1/2 — Fiksē kameru. Lāzers NAV jātur, mērķis tukšs.', '');
    let realExp = false;
    for (const c of uniqueCameras(session)) {
      await c.lockCameraControls(0.25);
      realExp = realExp || c.supportsRealExposure;
    }
    await sleep(300);

    if (realExp) {
      await tuneRealExposure(session, onStatus);
    } else {
      session.setCameraExposure(100); // neitrāls programmatūras gain (citādi troksnis pastiprinās)
    }
    await sleep(250);

    // 2. Izmēra fonu (lāzers izslēgts).
    onStatus('2/2 — Mēra fonu ~2.5 s. Netēmē, neej priekšā.', '');
    const prof = await measureBackgroundOnly(session, 2500);
    if (!prof) {
      onStatus('Neizdevās nolasīt fona kadrus', 'bad');
      return null;
    }

    const settings = deriveFromBackground(prof);

    // 3. Pielieto iestatījumus.
    session.setThreshold(settings.threshold);
    session.setGlareAreaLimit(settings.glareArea);
    session.setGlareContrastMin(settings.glareContrast);
    session.setMaskThreshold(settings.maskThr);
    session.setDeltaMargin(settings.deltaMargin);

    // 4. Atiestata fona atsauci, lai šāvēji mācās no jauna ar fiksēto ekspozīciju.
    session.shooters.forEach((s) => { s._bgGrid = null; s._bgNoise = settings.measuredNoise; });

    const expNote = realExp ? 'ekspozīcija fiksēta' : 'programmatūras ekspozīcija (kamera neatbalsta manuālo)';
    onStatus(
      `Gatavs (tikai fons): troksnis ${settings.measuredNoise} · delta-slieksnis ${settings.deltaMargin} · ` +
      `fons p95 ${Math.round(prof.p95)} · ${expNote}`,
      realExp ? 'ok' : 'warn'
    );

    // Atgriež UI-saderīgu objektu (sinhronizē slīdņus, ja tādi ir).
    return {
      exposure: session.settings.cameraExposure,
      threshold: settings.threshold,
      glareArea: settings.glareArea,
      glareContrast: settings.glareContrast,
      spotSize: Math.round((session.settings.spotSizeMax ?? 0.18) * 100),
      maskThr: settings.maskThr,
      colorMode: session.settings.colorMode,
      deltaMargin: settings.deltaMargin
    };
  } catch (err) {
    onStatus('Kļūda: ' + (err?.message || err), 'bad');
    return null;
  } finally {
    session._autoCalibrating = false;
  }
}