// Centrālā konfigurācija visam simulatoram.
// Šeit definēti ArUco mērķu kodu komplekti (līdz 4 mērķiem vienā kadrā),
// šāvienu skaita iestatījumi, gredzenu (1-10) parametri un detektēšanas noklusējumi.

export const TARGET_CONFIG = {
  // DICT_4X4_250, jo ID iet līdz 160 (DICT_4X4_50 ir tikai 0-49).
  arucoDictionary: 'DICT_4X4_250',

  // Katram mērķim savs UNIKĀLS 4 ArUco kodu komplekts — tas ir drošais risinājums,
  // lai vienā kamerā nepārprotami atšķirtu vairākus mērķus. Izdrukā attiecīgo
  // mērķi katram šāvējam (poga „Mērķi drukāšanai“).
  targets: [
    { name: 'Mērķis 1', ids: { topLeft: 10, topRight: 20, bottomRight: 30, bottomLeft: 40 } },
    { name: 'Mērķis 2', ids: { topLeft: 50, topRight: 60, bottomRight: 70, bottomLeft: 80 } },
    { name: 'Mērķis 3', ids: { topLeft: 90, topRight: 100, bottomRight: 110, bottomLeft: 120 } },
    { name: 'Mērķis 4', ids: { topLeft: 130, topRight: 140, bottomRight: 150, bottomLeft: 160 } }
  ],

  // Saglabāts saderībai ar veco kodu (pirmais mērķis).
  markerIds: { topLeft: 10, topRight: 20, bottomRight: 30, bottomLeft: 40 },

  // Kalibrācija balstās uz marķieru ĀRĒJIEM stūriem (ne centriem), lai robeža
  // sakristu ar uz lapas izdrukāto rāmi. Šie izmēri = marķieru ārējo stūru
  // veidotā taisnstūra izmēri (mm) uz A4 mērķa (A4 mala 12 mm, marķieris 35 mm).
  // X = 210 - 2*12 = 186 mm, Y = 297 - 2*12 = 273 mm.
  calibrationWidthCm: 18.6,
  markerSpanXmm: 186,
  markerSpanYmm: 273,
  // Mērķa plaknes proporcija (augstums / platums).
  targetAspect: 273 / 186,

  // Marķieru izkārtojums uz A4 (mm) — vajadzīgs precīzai kalibrācijai no VISIEM
  // 16 marķieru stūriem. Jāsakrīt ar mērķu ģeneratoru.
  pageMarginMm: 12,
  markerSizeMm: 35,

  // Lāzera apstrādes izšķirtspēja (mazāka = ātrāka).
  processWidth: 480,
  // ArUco vajag augstāku izšķirtspēju nekā lāzera punktam, citādi mazie kodi pazūd.
  // Augstāka vērtība palīdz, kad vienā kadrā ir vairāki (mazāki) mērķi.
  arucoProcessWidth: 1280,
  arucoEveryNFrames: 5,
  arucoEveryNFramesSlow: 8,
  arucoEveryNFramesFast: 3,

  // Gredzenu sistēma: 10 gredzeni, "X" (10) centrā.
  // Rādiusi ir daļa no ārējā rāmja platuma (186 mm). Lieli gredzeni, kas aizpilda
  // lapu: ringStep 0.045 ≈ 8.4 mm, ārējais gredzens 0.45 ≈ 84 mm rādiuss.
  // Jāsakrīt ar mērķu ģeneratoru (generator.html / generate_target.py).
  rings: 10,
  ringStep: 0.045,
  outerRadius: 0.45,

  // Šāvienu skaita ātrās izvēles instruktoram.
  shotPresets: [3, 5, 10],
  defaultShotCount: 5,

  // Šāvēju / kameru robežas.
  maxShooters: 4,
  maxCameras: 4,

  // Pārgaismojuma maska.
  brightMaskThreshold: 245,
  brightMaskStride: 4,

  // Lāzera noklusējumi.
  laserThreshold: 220,
  refractoryMs: 200,
  cameraExposure: 100,
  glareAreaLimit: 0.14,
  glareContrastMin: 22,
  // Maks. gaišā punkta daļa lokālajā logā (0..1). Lāzera dots ir kompakts, atspīdums — plašs.
  spotSizeMax: 0.18,
  // Minimālā lāzera spilgtuma izmaiņa pret fonu (delta), lai reģistrētu šāvienu.
  // 0 = izmanto tikai automātiski izmērīto fona troksni; auto-kalibrācija to uzstāda.
  deltaMargin: 0,

  // Atskaites garums (sekundes) pirms "Uguni!".
  countdownFrom: 3
};