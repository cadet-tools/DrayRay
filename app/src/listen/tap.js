// Skaņas pavedienā: mikrofona skaņu nodod atpazīšanai pa gabaliem. Neko nesaglabā.
class Tap extends AudioWorkletProcessor {
  constructor() { super(); this.part = new Float32Array(1024); this.at = 0; }
  process([input]) {
    const x = input[0];
    if (!x) return true;
    for (let i = 0; i < x.length; i++) {
      this.part[this.at++] = x[i];
      if (this.at === this.part.length) { this.port.postMessage(this.part.slice()); this.at = 0; }
    }
    return true;
  }
}
registerProcessor('dryray-tap', Tap);
