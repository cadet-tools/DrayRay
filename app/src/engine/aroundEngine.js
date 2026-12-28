// „Tvert ap mērķi”: otra uztveršana visam, ko kamera redz ārpus mērķa zonas.
// Mērķa zonā strādā tas pats HitEngine kā vienmēr, tāpēc uzvedība uz mērķa nemainās.
// Ārpus tās istabā ir lampas, logi un kustība, tāpēc te skaita tikai nelielu jaunu punktu
// (izmaiņu pret fonu), bet web kamerai ar sarkano lāzeru tikai tādu, kas ir arī sarkans.
import { buildRegionGrid, buildRedGrid } from '../laser.js';
import { HitEngine } from './hitEngine.js';
import { targetRegion } from './geometry.js';
import { inside } from './zones.js';

const CELL_PX = 6;       // režģa šūna kameras pikseļos
const MAX_CELLS = 9;     // lielāka izmaiņa nav lāzera punkts
const NOISE_CAP = 30;    // garāmgājējs nedrīkst uz ilgu laiku padarīt uztveršanu nejutīgu
const FULL = { x0: 0, y0: 0, x1: 1, y1: 1 };

export class AroundEngine extends HitEngine {
  get _red() {
    const s = this.settings;
    return s.cameraProfile !== 'ir' && s.colorMode === 'red';
  }

  get _redOn() { return this._red; }

  // Režģis vienmēr aptver visu kadru: kalibrācijas trīce tad nepārbīda fona šūnas.
  _cells(frame) {
    return [Math.ceil(frame.width / CELL_PX), Math.ceil(frame.height / CELL_PX)];
  }

  // Šūnas, kuras šis dzinējs neskata: mērķa zona un blakus dalībnieku puse (geometry.zone).
  _skipped(frame, geometry, i, cols, rows) {
    const x = (i % cols + 0.5) / cols, y = (Math.floor(i / cols) + 0.5) / rows;
    const inner = targetRegion(geometry, 1.12), zone = geometry.zone || FULL;
    return (x >= inner.x0 && x <= inner.x1 && y >= inner.y0 && y <= inner.y1)
      || x < zone.x0 || x > zone.x1 || y < zone.y0 || y > zone.y1
      || (!!geometry.shape && !inside(geometry.shape, x, y))
      // Tās pašas personas pārējie mērķi: tur strādā to HitEngine.
      || !!geometry.holes?.some((r) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1);
  }

  _regionGrid(frame, geometry) {
    const [cols, rows] = this._cells(frame);
    const grid = buildRegionGrid(frame.image, frame.width, frame.height, FULL, cols, rows, 'any');
    // Meklējot punktu, neskatāmās šūnas izskatās kā fons; pats fons mācās visu kadru.
    if (this._searching && this._bgGrid?.cols === cols && this._bgGrid.rows === rows) {
      for (let i = 0; i < grid.maxGrid.length; i++) if (this._skipped(frame, geometry, i, cols, rows)) grid.maxGrid[i] = this._bgGrid.maxGrid[i];
    }
    return grid;
  }

  _redGrid(frame, geometry) {
    const [cols, rows] = this._cells(frame);
    const grid = buildRedGrid(frame.image, frame.width, frame.height, FULL, cols, rows);
    if (this._searching && this._bgRed?.length === grid.length) {
      for (let i = 0; i < grid.length; i++) if (this._skipped(frame, geometry, i, cols, rows)) grid[i] = this._bgRed[i];
    }
    return grid;
  }

  captureBackground(frame, geometry, force = false) {
    super.captureBackground(frame, geometry, force);
    this._bgNoise = Math.min(this._bgNoise, NOISE_CAP);
  }

  _search(run) {
    this._searching = true;
    try { return run(); } finally { this._searching = false; }
  }

  _detectRed(frame, geometry) {
    return this._search(() => super._detectRed(frame, geometry));
  }

  _detectDelta(frame, geometry) {
    if (this._red) return null;
    return this._search(() => {
      const found = super._detectDelta(frame, geometry);
      if (!found?.detected) return found;
      const cur = this._regionGrid(frame, geometry).maxGrid, bg = this._bgGrid.maxGrid, min = this.deltaMin();
      let cells = 0;
      for (let i = 0; i < cur.length; i++) if (cur[i] - bg[i] >= min) cells++;
      return cells > MAX_CELLS ? { ...found, detected: false } : found;
    });
  }

  // Absolūtā spilgtuma meklētāju visā kadrā nelieto: nekustīga lampa to bloķētu.
  _detectAbsolute() { return { detected: false, x: 0, y: 0, count: 0, peak: 0, background: 0, delta: 0 }; }
}
