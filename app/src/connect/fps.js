// Cik kadru sekundē dators tiešām saņem no telefona. Īsu lāzera zibsni, kura laikā kadrs
// neatnāk, programma neredz, tāpēc par maz kadriem jābrīdina.
export const FPS_LOW = 20;     // zem šī 50 ms zibsnis var iekrist starp diviem kadriem
const WINDOW_MS = 3000;        // vidējais pa pēdējām sekundēm, lai rādījums nelēkā
const MIN_SPAN_MS = 2000;      // pirmajās sekundēs vēl neko neapgalvo

export function fpsMeter() {
  let samples = [];
  // frames: kopā atkodētie kadri kopš savienojuma sākuma. Atdod kadrus sekundē vai null, ja vēl par agru.
  return (frames, now) => {
    if (samples.length && frames < samples.at(-1)[0]) samples = []; // skaitītājs sācies no jauna
    samples.push([frames, now]);
    while (samples.length > 2 && now - samples[1][1] >= WINDOW_MS) samples.shift();
    const [first, since] = samples[0];
    return now - since < MIN_SPAN_MS ? null : Math.round((frames - first) * 1000 / (now - since));
  };
}
