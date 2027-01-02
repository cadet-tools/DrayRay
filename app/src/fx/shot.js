// Šaušanas efekts vingrinājumiem: šāviena skaņa un trāpījuma uzplaiksnījums. Bez balss un bez uzrakstiem
// (īpašnieka lēmums 02.01.2027.). Vēl nekur nav pieslēgts: docs/uzdevumi/efekti_pieslegsana.md.
const noise = new WeakMap();

// audio: kopīgais AudioEngine (audio.js), tā „Skaņa” slēdzis un skaļums der arī šeit.
export function shotSound(audio) {
  if (audio.muted) return false;
  audio.resume();
  const { ctx, master } = audio, t = ctx.currentTime;
  let buffer = noise.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate);
    const d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    noise.set(ctx, buffer);
  }
  const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buffer; lp.type = 'lowpass';
  lp.frequency.setValueAtTime(7000, t); lp.frequency.exponentialRampToValueAtTime(500, t + .25);
  g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .38);
  src.connect(lp).connect(g).connect(master); src.start(t);
  const o = ctx.createOscillator(), og = ctx.createGain();
  o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + .18);
  og.gain.setValueAtTime(.7, t); og.gain.exponentialRampToValueAtTime(.001, t + .22);
  o.connect(og).connect(master); o.start(t); o.stop(t + .23);
  return true;
}

// mark: mērķa SVG trāpījuma grupa (.dt-shot, targetSvg.js). Apli pievieno un pēc animācijas noņem;
// pašas grupas novietojumu neaiztiek.
export function hitPop(mark) {
  const dot = mark.querySelector('circle');
  if (!dot) return;
  const ring = dot.cloneNode();
  ring.removeAttribute('style');
  ring.setAttribute('class', 'fx-ring');
  ring.addEventListener('animationend', () => ring.remove());
  mark.append(ring);
}
