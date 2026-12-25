// Signāli dalībnieka telefonā: tās pašas sintezētās skaņas kā datorā. Pārlūks skaņu atļauj tikai pēc pieskāriena,
// tāpēc audio atbloķē ar pirmo pieskārienu. iPhone klusais režīms šīs skaņas var apklusināt.
import { audio } from '../audio.js';

let armed = false;
export function armSounds() {
  if (armed) return;
  armed = true;
  const unlock = () => { try { audio.resume(); } catch (_) { /* pārlūks bez Web Audio */ } };
  document.addEventListener('pointerdown', unlock, { capture: true });
  unlock();
}

const tones = (list) => {
  if (!audio.ctx || audio.ctx.state !== 'running') return;
  list.forEach(([freq, when, dur = 0.16]) => audio._tone({ freq, type: 'square', dur, gain: 0.25, when }));
};
// Kārta klāt, ej uz pozīciju.
export function signalCall() { navigator.vibrate?.([200, 100, 200]); tones([[660, 0], [880, 0.22], [660, 0.44], [880, 0.66]]); }
export function signalCount() { tones([[440, 0, 0.18]]); }
export function signalFire() { navigator.vibrate?.(150); tones([[880, 0, 0.45]]); }
export function signalStop() { navigator.vibrate?.([400, 150, 400]); tones([[330, 0, 0.3], [330, 0.4, 0.3], [330, 0.8, 0.6]]); }
export function signalDone() { tones([[523, 0], [784, 0.18, 0.3]]); }
