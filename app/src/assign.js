// Šāvēju sadalījums pa kamerām. Lieto gan izvēlnes priekšskatījums, gan sesija,
// lai lietotājs redz tieši to, kas notiks treniņā.

// Kameru vietas, kas tiešām tiks lietotas (kamera bez šāvēja netiek ieslēgta).
export function usedCameraCount(shooterCount, cameraCount) {
  return Math.max(1, Math.min(shooterCount, cameraCount));
}

// Atgriež katram šāvējam kameras vietu, piemēram, 4 šāvēji un 3 kameras -> [0, 0, 1, 2].
export function assignCameraSlots(shooterCount, cameraCount) {
  const cams = usedCameraCount(shooterCount, cameraCount);
  return Array.from({ length: shooterCount }, (_, i) => Math.floor(i * cams / shooterCount));
}

// Mērķa numurs katram šāvējam: uz vienas fiziskas kameras mērķi nedrīkst atkārtoties.
// cameraKeys — fiziskās kameras pazīme katram šāvējam.
export function assignTargets(cameraKeys, targetCount) {
  const used = new Map();
  return cameraKeys.map((key) => {
    const n = used.get(key) || 0;
    used.set(key, n + 1);
    return n % targetCount;
  });
}
