import { solveHomography, invert3x3 } from './homography.js';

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

export class OpenCVArucoReader {
  constructor(config) {
    this.config = config;
    this.detector = null;
    this.dictionary = null;
    this.lastError = '';
  }

  isReady() {
    if (!opencvReady()) {
      this.lastError = 'OpenCV.js vēl nav ielādējies';
      return false;
    }

    const cv = window.cv;
    const dictCode = cv[this.config.arucoDictionary];

    if (dictCode === undefined) {
      this.lastError = `OpenCV.js build neatpazīst ${this.config.arucoDictionary}`;
      return false;
    }

    if (!this.detector) {
      try {
        this.dictionary = cv.getPredefinedDictionary(dictCode);

        if (cv.aruco_ArucoDetector && cv.aruco_DetectorParameters) {
          const params = new cv.aruco_DetectorParameters();
          this.detector = new cv.aruco_ArucoDetector(this.dictionary, params);
        } else if (cv.aruco && cv.aruco.detectMarkers) {
          this.detector = 'legacy';
        } else {
          this.lastError = 'Šim OpenCV.js build nav ArUco detektora';
          return false;
        }
      } catch (error) {
        this.lastError = error.message || String(error);
        return false;
      }
    }

    this.lastError = '';
    return true;
  }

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

      if (this.detector === 'legacy') {
        cv.aruco.detectMarkers(gray, this.dictionary, corners, ids);
      } else {
        this.detector.detectMarkers(gray, corners, ids);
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

export function tryCreateAutoCalibration(markers, config) {
  const ids = config.markerIds;
  const byId = new Map(markers.map((m) => [m.id, m]));
  const required = [ids.topLeft, ids.topRight, ids.bottomRight, ids.bottomLeft];

  if (!required.every((id) => byId.has(id))) {
    return {
      ok: false,
      missing: required.filter((id) => !byId.has(id))
    };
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
    { x: 1, y: 1 },
    { x: 0, y: 1 }
  ];
  const H = solveHomography(src, dst);
  return { ok: true, H, Hinv: invert3x3(H), src };
}

export function drawDetectedMarkers(ctx, markers) {
  ctx.save();
  ctx.lineWidth = Math.max(2, ctx.canvas.width / 500);
  ctx.font = `bold ${Math.max(14, ctx.canvas.width / 55)}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const marker of markers) {
    ctx.strokeStyle = '#ffb020';
    ctx.fillStyle = '#ffb020';
    ctx.beginPath();
    marker.corners.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(marker.center.x, marker.center.y, Math.max(4, ctx.canvas.width / 180), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillText(String(marker.id), marker.center.x, marker.center.y - 18);
  }

  ctx.restore();
}
