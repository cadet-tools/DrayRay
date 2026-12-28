// Ar kādu lāzeru šauj dalībnieks. Noklusējumā tas, kas iestatījumos; var izvēlēties savu.
// Šeit ir viena vieta, kur vēlāk pievienot citus veidus (piemēram, IR viļņus ar filtriem).
export const LASER_KINDS = ['any', 'red', 'green'];
export const cleanLaser = (v) => (LASER_KINDS.includes(v) ? v : undefined);

// Dalībnieka dzinēju iestatījumi: kopīgie (arī vēlākās maiņas) ar viņa lāzera krāsu.
// Monohroma IR kamera krāsu neredz, tāpēc tur izvēli neņem vērā.
export function laserSettings(base, own) {
  return Object.create(base, {
    colorMode: { get: () => (own() && base.cameraProfile !== 'ir' ? own() : base.colorMode) }
  });
}

// Vai viena dalībnieka izslēgtais laukums attiecas uz otru: tikai skaidri dažādas krāsas to nošķir.
export const seesSameLaser = (a, b) => a === b || a === 'any' || b === 'any';

// Vai punkts (kadra daļās x, y) ir skaidri otra lāzera krāsā. Detektors pēc izmaiņas pret fonu krāsu
// neskatās, tāpēc to pārbauda šeit. Balts vai neskaidrs punkts netiek atmests, lai nepazustu šāvieni.
export function isOtherColour(image, width, height, x, y, kind) {
  if (kind !== 'red' && kind !== 'green') return false;
  const r = Math.max(4, Math.round(Math.min(width, height) * 0.03));
  const cx = Math.round(x * width), cy = Math.round(y * height);
  let red = 0, green = 0;
  for (let py = Math.max(0, cy - r); py < Math.min(height, cy + r); py++) {
    for (let px = Math.max(0, cx - r); px < Math.min(width, cx + r); px++) {
      const i = (py * width + px) * 4, cr = image.data[i], cg = image.data[i + 1], cb = image.data[i + 2];
      if (cr - cg > 60 && cr - cb > 40) red++;
      else if (cg - cr > 60 && cg - cb > 40) green++;
    }
  }
  return kind === 'red' ? green > red : red > green;
}
