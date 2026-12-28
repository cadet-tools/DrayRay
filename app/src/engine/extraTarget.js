// Vairāki mērķi vienai personai: katram papildu mērķim sava kalibrācija un savs HitEngine.
// Pirmais (galvenais) mērķis paliek dalībnieka logā, tā uzvedība nemainās.
import { TARGET_CONFIG } from '../config.js';
import { invert3x3 } from '../homography.js';
import { calibrationFromMarkers } from '../aruco-opencv.js';
import { HitEngine } from './hitEngine.js';

export class ExtraTarget {
  // camera: sava kamera (mērķis aiz stūra, citā telpā); null — tā pati, kas dalībnieka logā.
  constructor(index, settings, camera = null) {
    this.index = index;
    this.camera = camera;
    this.engine = new HitEngine(settings);
    this.H = null;
    this.Hinv = null;
  }

  get ids() { return TARGET_CONFIG.targets[this.index].ids; }

  calibrate(markers) {
    const cal = calibrationFromMarkers(markers, this.ids, TARGET_CONFIG);
    if (!cal) return;
    this.H = cal.H.slice();
    this.Hinv = invert3x3(this.H);
  }

  forget() { this.H = null; this.Hinv = null; this.engine.reset(); this.engine.resetBackground(); }
}
