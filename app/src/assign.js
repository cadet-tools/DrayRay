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

// Mērķa numurs katram šāvējam. Viens mērķis nekad nepienākas diviem, arī ar dažādām kamerām: divas kameras
// (piemēram, dators un telefons) var redzēt vienu un to pašu lapu, un tad abi saņemtu vienus trāpījumus.
// chosen — vadītāja agrāk logā izvēlētie numuri; atkārtotu vai nederīgu neņem vērā.
export function assignTargets(shooterCount, targetCount, chosen = []) {
  const used = new Set();
  const out = Array.from({ length: shooterCount }, (_, i) => {
    const want = chosen?.[i];
    if (!Number.isInteger(want) || want < 0 || want >= targetCount || used.has(want)) return null;
    used.add(want);
    return want;
  });
  return out.map((value, i) => {
    if (value !== null) return value;
    let free = used.has(i) || i >= targetCount ? 0 : i;
    while (used.has(free) && free < targetCount - 1) free += 1;
    used.add(free);
    return free;
  });
}
