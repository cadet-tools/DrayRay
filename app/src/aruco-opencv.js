import { solveHomography, solveHomographyLS, invert3x3 } from './homography.js';

function centerOfCorners(corners) {
  return {
    x: corners.reduce((sum, p) => sum + p.x, 0) / corners.length,
    y: corners.reduce((sum, p) => sum + p.y, 0) / corners.length
  };
}

function opencvReady() {
  const cv = window.cv;
  return !!(cv && cv.Mat && cv.imread && cv.MatVector && cv.getPredefinedDictionary);
}

// OpenCV.js nāk no interneta: 'ready' | 'loading' | 'failed'.
export function opencvState() {
  if (opencvReady()) return 'ready';
  return window.opencvFailed ? 'failed' : 'loading';
}

// Ielādē tikai treniņam: izglītības režīmam ne OpenCV.js, ne internets nav vajadzīgs.
const OPENCV_URL = 'https://docs.opencv.org/4.x/opencv.js';
let script = null;

export function loadOpenCv() {
  if (script) return;
  script = document.createElement('script');
  script.async = true;
  script.src = OPENCV_URL;
  script.onerror = () => { window.opencvFailed = true; };
  document.head.appendChild(script);
}

export function retryOpenCv() {
  if (opencvState() !== 'failed') return;
  window.opencvFailed = false;
  script?.remove();
  script = null;
  loadOpenCv();
}

function createDetector(cv, dictionary) {
  const params = cv.aruco_DetectorParameters ? new cv.aruco_DetectorParameters() : null;
  const refine = cv.aruco_RefineParameters ? new cv.aruco_RefineParameters(10, 3, true) : null;

  if (cv.aruco_ArucoDetector) {
    const attempts = [];
    if (params && refine) attempts.push(() => new cv.aruco_ArucoDetector(dictionary, params, refine));
    if (params) attempts.push(() => new cv.aruco_ArucoDetector(dictionary, params));
    attempts.push(() => new cv.aruco_ArucoDetector(dictionary));

    let lastError = null;
    for (const attempt of attempts) {
      try {
        const detector = attempt();
        return { type: 'detector', detector, params, refine };
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError || new Error('ArUco detector failed');
  }

  if (cv.aruco && cv.aruco.detectMarkers) {
    return { type: 'legacy', detector: null, params, refine };
  }

  throw new Error('no ArUco detector in OpenCV.js');
}

export class OpenCVArucoReader {
  constructor(config) {
    this.config = config;
    this.detector = null;
    this.dictionary = null;
    this.params = null;
    this.refine = null;
    this.lastError = '';
  }

  isReady() {
    if (!opencvReady()) {
      this.lastError = opencvState();
      return false;
    }

    const cv = window.cv;
    const dictCode = cv[this.config.arucoDictionary];

    if (dictCode === undefined) {
      this.lastError = `OpenCV.js does not know ${this.config.arucoDictionary}`;
      return false;
    }

    if (!this.detector) {
      try {
        this.dictionary = cv.getPredefinedDictionary(dictCode);
        const created = createDetector(cv, this.dictionary);
        this.detector = created;
        this.params = created.params || null;
        this.refine = created.refine || null;
      } catch (error) {
        this.lastError = error.message || String(error);
        return false;
      }
    }

    this.lastError = '';
    return true;
  }

  // Atgriež marķierus normalizētās kameras koordinātēs (0..1), ja sauc ar
  // scaleX = 1/canvas.width, scaleY = 1/canvas.height.
  detect(canvas, scaleX, scaleY) {
    if (!this.isReady()) return { ready: false, markers: [], error: this.lastError };

    const cv = window.cv;
    const src = cv.imread(canvas);
    const gray = new cv.Mat();
    const corners = new cv.MatVector();
    const ids = new cv.Mat();
    const markers = [];

    try {
      cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

      if (this.detector.type === 'legacy') {
        if (this.params) cv.aruco.detectMarkers(gray, this.dictionary, corners, ids, this.params);
        else cv.aruco.detectMarkers(gray, this.dictionary, corners, ids);
      } else {
        this.detector.detector.detectMarkers(gray, corners, ids);
      }

      const count = ids.rows || 0;
      for (let i = 0; i < count; i++) {
        const id = ids.intAt(i, 0);
        const mat = corners.get(i);
        const values = Array.from(mat.data32F);
        const markerCorners = [];
        for (let j = 0; j < 8; j += 2) {
          markerCorners.push({ x: values[j] * scaleX, y: values[j + 1] * scaleY });
        }
        mat.delete();
        markers.push({ id, corners: markerCorners, center: centerOfCorners(markerCorners) });
      }

      return { ready: true, markers, error: '' };
    } catch (error) {
      return { ready: false, markers: [], error: error.message || String(error) };
    } finally {
      src.delete(); gray.delete(); corners.delete(); ids.delete();
    }
  }
}

// Aprēķina homogrāfiju konkrētam mērķim no tā 4 kodu komplekta.
// markers — visi atrastie marķieri (normalizētās koordinātēs).
// ids — { topLeft, topRight, bottomRight, bottomLeft }.
// aspect — mērķa plaknes proporcija (augstums/platums), lai apļi nesaspiestos.
export function calibrationForTarget(markers, ids, aspect = 1) {
  const byId = new Map(markers.map((m) => [m.id, m]));
  const required = [ids.topLeft, ids.topRight, ids.bottomRight, ids.bottomLeft];

  if (!required.every((id) => byId.has(id))) {
    return { ok: false, missing: required.filter((id) => !byId.has(id)) };
  }

  const src = [
    byId.get(ids.topLeft).center,
    byId.get(ids.topRight).center,
    byId.get(ids.bottomRight).center,
    byId.get(ids.bottomLeft).center
  ];
  const dst = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: aspect },
    { x: 0, y: aspect }
  ];
  const H = solveHomography(src, dst);
  return { ok: true, H, Hinv: invert3x3(H), src, corners: src };
}

// Saderībai ar veco kodu — izmanto config.markerIds.
export function tryCreateAutoCalibration(markers, config) {
  return calibrationForTarget(markers, config.markerIds);
}

// Katra marķiera 4 stūru MODEĻA koordinātes mērķa plaknē (vienībās 0..1 / 0..aspect).
// ArUco atgriež stūrus secībā [TL, TR, BR, BL] marķiera paša rāmī, un visi marķieri
// ir izdrukāti vertikāli, tāpēc šī secība atbilst plaknes stūriem.
export function markerModelCorners(layout) {
  const margin = layout.pageMarginMm;
  const mk = layout.markerSizeMm;
  const spanX = layout.markerSpanXmm; // mm uz vienību (gan X, gan Y vienāds mērogs)
  const spanY = layout.markerSpanYmm;
  const u = (xmm) => (xmm - margin) / spanX;
  const v = (ymm) => (ymm - margin) / spanX;
  const xL = margin, xR = margin + spanX - mk;     // marķieru kreisās malas
  const yT = margin, yB = margin + spanY - mk;     // marķieru augšmalas
  const quad = (x, y) => [
    { x: u(x), y: v(y) },           // TL
    { x: u(x + mk), y: v(y) },      // TR
    { x: u(x + mk), y: v(y + mk) }, // BR
    { x: u(x), y: v(y + mk) }       // BL
  ];
  return {
    topLeft: quad(xL, yT),
    topRight: quad(xR, yT),
    bottomRight: quad(xR, yB),
    bottomLeft: quad(xL, yB)
  };
}

// Robusta kalibrācija no VISIEM 4 marķieru 16 stūriem (mazākie kvadrāti).
// Tas izlīdzina detektēšanas troksni un nelielu mērķa salocīšanos — centrs
// nenobīdās un robeža paliek stabila. Atgriež { ok, H, Hinv, src } vai null.
export function calibrationFromMarkers(markers, ids, layout) {
  const byId = new Map();
  for (const m of markers) if (!byId.has(m.id)) byId.set(m.id, m);
  const order = [ids.topLeft, ids.topRight, ids.bottomRight, ids.bottomLeft];
  if (!order.every((id) => byId.has(id))) return null;

  const model = markerModelCorners(layout);
  const keys = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'];
  const src = [], dst = [];
  for (let p = 0; p < 4; p++) {
    const m = byId.get(order[p]);
    const mc = model[keys[p]];
    const cn = Math.min(4, m.corners.length);
    for (let c = 0; c < cn; c++) { src.push(m.corners[c]); dst.push(mc[c]); }
  }
  if (src.length < 4) return null;
  const H = solveHomographyLS(src, dst);
  return { ok: true, H, Hinv: invert3x3(H), src };
}

// Uzzīmē atrastos marķierus, koordinātes pārveidojot ar mapFn(normPoint)->{x,y}.
// size: platums, pēc kura izvēlas līniju un ciparu lielumu. Mazai lapai kadrā abi ir mazāki, lai cipari neaizsedz lapu.
export function drawDetectedMarkers(ctx, markers, mapFn, size = ctx.canvas.width) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const marker of markers) {
    const pts = marker.corners.map((p) => mapFn(p));
    const c = mapFn(marker.center);
    const fit = Math.min(size, 21 * Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)), font = Math.max(fit < size ? 7 : 11, fit / 40);
    ctx.lineWidth = Math.max(fit < size ? 1 : 2, fit / 500);
    ctx.font = `bold ${font}px ui-monospace, monospace`;
    ctx.strokeStyle = '#ffb020';
    ctx.fillStyle = '#ffb020';
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(c.x, c.y, Math.max(fit < size ? 1.5 : 3, fit / 200), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText(String(marker.id), c.x, c.y - Math.min(14, font * 0.6));
  }

  ctx.restore();
}
