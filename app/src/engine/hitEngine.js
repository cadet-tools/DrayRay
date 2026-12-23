import { analyzeSpotAt, buildRegionGrid, detectLaserInRegion, findDeltaSpot, measureRegionLight } from '../laser.js';
import { targetRegion, toTarget } from './geometry.js';

// Uztveršanas dzinējs vienam mērķim: kadrs → „trāpījums: kur un kad”.
// Nezina par treniņa stāvokļiem, punktiem, skaņu un ekrānu. Saskarne: README.md.
export class HitEngine {
  constructor(settings) {
    this.settings = settings;     // sesijas iestatījumu objekts; slīdņi to maina darbības laikā
    this.present = false;         // punkts vēl redzams kopš pēdējā trāpījuma
    this.lastLaser = null;        // pēdējā šaušanas kadra diagnostika
    this.light = null;            // gaismas līmenis mērķa zonā (rādītājiem)
    this.laserMark = null;        // pēdējā detektētā lāzera pozīcija kamerā + laiks (sarkanajam aplim)
    this._lastShotTime = -1e9;
    this._pendingHit = null;      // IR režīms: kandidāts, kas gaida apstiprinājumu (N kadri pēc kārtas)
    this._bgGrid = null;          // mērķa zonas "miera" spilgtuma atsauce (fona atņemšanai)
    this._bgNoise = 0;            // izmērītais fona trokšņa maksimums (adaptīvam slieksnim)
  }

  // ---------- Vadība ----------
  // Punkts vairs netiek uzskatīts par redzamu; nākamais var būt jauns trāpījums.
  release() { this.present = false; }

  // Tas pats, un aizmirst arī neapstiprināto IR kandidātu.
  reset() {
    this.present = false;
    this._pendingHit = null;
  }

  // Aizsardzības laiku (settings.refractory) skaita no šī brīža.
  holdFrom(time) { this._lastShotTime = time; }

  // Aizmirst fonu (pēc auto kalibrācijas); noise ir tikko izmērītais troksnis.
  resetBackground(noise = 0) {
    this._bgGrid = null;
    this._bgNoise = noise;
  }

  // ---------- Kadri ----------
  // Ārpus šaušanas: mācās fonu un mēra gaismas līmeni mērķa zonā. frame var būt null.
  observe(frame, geometry) {
    this.lastLaser = null;
    if (!frame) { this.light = null; return; }
    this.captureBackground(frame, geometry);
    this.light = measureRegionLight(
      frame.image, frame.width, frame.height, targetRegion(geometry, 1.0), this.threshold(frame.gain)
    );
  }

  // Šaušanas kadrs. Atgriež { type: 'hit' | 'trace', u, v } vai null.
  // tracing: vai pēc iepriekšējā trāpījuma vēl jāseko punkta kustībai.
  process(frame, geometry, now, tracing) {
    // Stingrā detektēšana — šāviena reģistrācijai.
    const delta = this._detectDelta(frame, geometry);
    let strict = delta && delta.detected ? delta : null;
    let diag = delta || null;
    if (!strict) {
      const abs = this._detectAbsolute(frame, geometry, false);
      if (abs.detected) strict = abs;
      diag = diag || abs;
    }

    // IR režīma papildu vārti: īsts 780 nm punkts piesātinās (pīķis ~255). Apkārtējais
    // IR (saule, kvēlspuldze) parasti nepiesātinās pie zemas ekspozīcijas, tāpēc prasām
    // gandrīz piesātinātu pīķi — tas nogriež lielāko daļu viltus kandidātu jau pirms
    // laika apstiprinājuma.
    if (strict && this.settings.cameraProfile === 'ir') {
      // Pīķa slieksnis seko "Spilgtuma slieksnis" regulatoram (mīnus neliela rezerve),
      // lai lietotājs to var noskaņot bez atsevišķa regulatora: zemāks slieksnis =
      // uztver vājāku/tālāku punktu, augstāks = stingrāk pret apkārtējo IR.
      const minPeak = Math.max(150, Math.min(this.settings.irMinPeak ?? 225, this.settings.threshold - 10));
      if ((strict.peak || 0) < minPeak) { diag = strict; strict = null; }
    }

    // Izsekošanas logā: vājāks detektors turpina trasēt pēc reģistrācijas.
    let traceLaser = strict;
    if (tracing && !strict?.detected) {
      const relaxed = this._detectAbsolute(frame, geometry, true);
      if (relaxed.detected) traceLaser = relaxed;
      diag = diag || relaxed;
    }

    this.lastLaser = strict?.detected ? strict : (traceLaser?.detected ? traceLaser : diag);
    this.light = this.lastLaser;

    if (strict?.detected) {
      const p = toTarget(geometry, strict.x, strict.y);
      // Pieraksta pēdējo detektēto pozīciju (sarkanajam aplim), lai vari izsekot šāvienam.
      this.laserMark = { x: strict.x, y: strict.y, t: now };
      return this.settings.cameraProfile === 'ir'
        ? this._strictIr(p, now, tracing)
        : this._strictWebcam(p, now, tracing);
    }

    if (traceLaser?.detected && tracing) {
      const p = toTarget(geometry, traceLaser.x, traceLaser.y);
      this.present = false;
      return p && { type: 'trace', u: p.x, v: p.y };
    }

    this.present = false;
    // IR režīmā nokrīt apstiprinājuma skaitītājs tikai pēc reāla pārtraukuma (lai viens
    // izlaists kadrs ātrā kamerā nesabojā secību).
    if (this._pendingHit && now - this._pendingHit.t > (this.settings.irConfirmGapMs ?? 130)) {
      this._pendingHit = null;
    }
    this.captureBackground(frame, geometry);
    return null;
  }

  // Vecā (web kameras) uzvedība — nemainīta. Viens detektēts kadrs = šāviens.
  _strictWebcam(p, now, tracing) {
    let event = null;
    if (p) {
      if (!this.present && now - this._lastShotTime > this.settings.refractory) {
        this._lastShotTime = now;
        event = { type: 'hit', u: p.x, v: p.y };
      } else if (tracing) {
        event = { type: 'trace', u: p.x, v: p.y };
      }
    }
    this.present = true;
    return event;
  }

  // Jaunā (IR / global shutter) uzvedība — punktam jāparādās VAIRĀKOS kadros pēc kārtas
  // aptuveni vienā vietā, pirms to ieskaita par šāvienu. Tas nogriež viltus šāvienus no
  // mirkļa IR atspīdumiem / trokšņa, neuzliekot stingrākas prasības patiesam punktam.
  _strictIr(p, now, tracing) {
    if (!p) { this.present = true; this._pendingHit = null; return null; }

    // Jau "noslēgti" uz reģistrēta lāzera — tikai trasējam, neskaitām atkārtoti.
    if (this.present) return tracing ? { type: 'trace', u: p.x, v: p.y } : null;

    const need = Math.max(1, this.settings.irConfirmFrames ?? 2);
    const rad = this.settings.irConfirmRadius ?? 0.06;
    const gap = this.settings.irConfirmGapMs ?? 130;
    const ph = this._pendingHit;
    if (ph && (now - ph.t) <= gap && Math.hypot(p.x - ph.x, p.y - ph.y) <= rad) {
      ph.frames++;
      ph.x = ph.x * 0.5 + p.x * 0.5;   // viegli nogludina apstiprinātā punkta centru
      ph.y = ph.y * 0.5 + p.y * 0.5;
      ph.t = now;
    } else {
      this._pendingHit = { x: p.x, y: p.y, frames: 1, t: now };
    }

    if (this._pendingHit.frames >= need && now - this._lastShotTime > this.settings.refractory) {
      const { x, y } = this._pendingHit;
      this._lastShotTime = now;
      this.present = true;
      this._pendingHit = null;
      return { type: 'hit', u: x, v: y };
    }
    // Citādi: present paliek false — gaidām nākamo apstiprinājuma kadru.
    return null;
  }

  // ---------- Sliekšņi ----------
  // Absolūtais spilgtuma slieksnis pie dotā programmatūras pastiprinājuma.
  threshold(gain) {
    return Math.max(55, Math.min(250, Math.round(this.settings.threshold * gain)));
  }

  // Vienots delta-slieksnis: to lieto GAN šāvienu detektors (_detectDelta),
  // GAN riska maska (drawDetectionMask), lai maska atbilstu īstajai detektēšanai.
  deltaMin() {
    const calibMargin = this.settings.deltaMargin ?? 0;
    const learned = Math.round((this._bgNoise || 0) * 1.5 + 8);
    return Math.max(16, calibMargin, learned, Math.round((this.settings.glareContrastMin ?? 22) * 0.6));
  }

  _laserOpts(relaxed) {
    const area = this.settings.glareAreaLimit ?? 0.10;
    const contrast = this.settings.glareContrastMin ?? 30;
    const spotSize = this.settings.spotSizeMax ?? 0.18;
    return {
      relaxed,
      brightLimit: relaxed ? Math.min(0.28, area * 1.55) : area,
      contrastMin: relaxed ? Math.max(8, contrast - 18) : contrast,
      spotSizeMax: relaxed ? Math.min(0.48, spotSize * 1.65) : spotSize
    };
  }

  // ---------- Fons ----------
  _regionGrid(frame, geometry) {
    return buildRegionGrid(frame.image, frame.width, frame.height, targetRegion(geometry, 1.12), 40, 40, 'any');
  }

  // Saglabā/atjauno mērķa zonas "miera" spilgtuma atsauci (bez lāzera). EMA gludināšana
  // pielāgojas lēni mainīgam apgaismojumam; izsaucam TIKAI tad, kad nav trāpījuma, lai
  // pats punkts netiktu "iemācīts" par fonu. force: šo kadru ņem par jaunu atsauci.
  captureBackground(frame, geometry, force = false) {
    const cur = this._regionGrid(frame, geometry);
    if (force || !this._bgGrid || this._bgGrid.cols !== cur.cols || this._bgGrid.rows !== cur.rows) {
      this._bgGrid = cur;
      return;
    }
    const a = 0.12;
    const bg = this._bgGrid.maxGrid, cm = cur.maxGrid;
    let fmax = 0;
    for (let i = 0; i < bg.length; i++) { const d = cm[i] - bg[i]; if (d > fmax) fmax = d; }
    // Lēni krītošs fona trokšņa maksimums — adaptīvais slieksnis pielāgojas telpai pats.
    this._bgNoise = Math.max((this._bgNoise || 0) * 0.985, fmax);
    for (let i = 0; i < bg.length; i++) bg[i] += a * (cm[i] - bg[i]);
    this._bgGrid.rx0 = cur.rx0; this._bgGrid.ry0 = cur.ry0;
    this._bgGrid.rx1 = cur.rx1; this._bgGrid.ry1 = cur.ry1;
    this._bgGrid.cellW = cur.cellW; this._bgGrid.cellH = cur.cellH;
  }

  // ---------- Detektori ----------
  _detectAbsolute(frame, geometry, relaxed) {
    const base = this.threshold(frame.gain);
    const thr = relaxed ? Math.max(65, base - 35) : base;
    return detectLaserInRegion(
      frame.image, frame.width, frame.height, targetRegion(geometry, 1.12), thr, this.settings.colorMode, this._laserOpts(relaxed)
    );
  }

  // Krāsu-NEATKARĪGA detektēšana pēc IZMAIŅAS pret fonu. Lāzera punkts vienmēr PIEVIENO
  // gaismu — der uz melna, pelēka un balta fona, arī kad punkta centrs "izdeg" baltā
  // (kur sarkanuma tests nostrādātu nepareizi).
  _detectDelta(frame, geometry) {
    if (!this._bgGrid) return null;
    const { image, width: w, height: h } = frame;
    const cur = this._regionGrid(frame, geometry);
    if (cur.cols !== this._bgGrid.cols || cur.rows !== this._bgGrid.rows) {
      this._bgGrid = cur;
      return { detected: false, x: 0, y: 0, count: 0, peak: 0, background: 0, delta: 0 };
    }
    const spot = findDeltaSpot(this._bgGrid, cur, w, h);
    // Slieksnis pielāgojas izmērītajam fona troksnim un kalibrācijas rezervei —
    // tā telpā ar mainīgu gaismu viltus šāvieni tiek nomākti bez manuālas regulēšanas.
    const deltaMin = this.deltaMin();
    const absFloor = 45;
    // Izmaiņas KONCENTRĀCIJA: vidējā delta pa visām šūnām = globāls apgaismojuma lēciens.
    // Lāzera punkts ir lokāls pīķis krietni virs vidējā; vienmērīgu izmaiņu noraidām.
    let sum = 0; const n = this._bgGrid.cols * this._bgGrid.rows;
    for (let i = 0; i < n; i++) sum += Math.max(0, cur.maxGrid[i] - this._bgGrid.maxGrid[i]);
    const meanDelta = sum / n;
    if (!spot || spot.delta < deltaMin || (spot.delta - meanDelta) < deltaMin) {
      return {
        detected: false, x: 0, y: 0, count: 0,
        peak: spot ? spot.laserPeak : 0, background: spot ? spot.bgPeak : 0,
        delta: spot ? spot.delta : 0
      };
    }
    // Precizē centroidu (faktiskais spožākais pikselis logā ap delta šūnu).
    const ref = analyzeSpotAt(image, w, h, spot.px, spot.py, 'any');
    const detected = ref.peak >= absFloor;
    return {
      detected,
      x: ref.x, y: ref.y,
      count: detected ? 4 : 0,
      peak: ref.peak,
      background: spot.bgPeak,
      delta: spot.delta,
      localContrast: ref.localContrast,
      spotFrac: ref.spotFrac
    };
  }
}
