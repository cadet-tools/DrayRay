// Centrālā konfigurācija visam simulatoram.
// Šeit definēti ArUco mērķu kodu komplekti (līdz 4 mērķiem vienā kadrā),
// šāvienu skaita iestatījumi, gredzenu (1-10) parametri un detektēšanas noklusējumi.

// Cik dalībnieku pozīciju var būt vienlaikus.
export const MAX_POSITIONS = 8;

export const TARGET_CONFIG = {
  // DICT_4X4_250, jo ID iet līdz 160 (DICT_4X4_50 ir tikai 0-49).
  arucoDictionary: 'DICT_4X4_250',

  // Katram mērķim savs UNIKĀLS 4 ArUco kodu komplekts — tas ir drošais risinājums,
  // lai vienā kamerā nepārprotami atšķirtu vairākus mērķus. Izdrukā attiecīgo
  // mērķi katram šāvējam (poga „Mērķi drukāšanai“).
  targets: [
    { ids: { topLeft: 10, topRight: 20, bottomRight: 30, bottomLeft: 40 } },
    { ids: { topLeft: 50, topRight: 60, bottomRight: 70, bottomLeft: 80 } },
    { ids: { topLeft: 90, topRight: 100, bottomRight: 110, bottomLeft: 120 } },
    { ids: { topLeft: 130, topRight: 140, bottomRight: 150, bottomLeft: 160 } }
  ],

  // Vadības lapa (šāviens pa to sāk, aptur vai notīra treniņu). Nav dalībnieka mērķis.
  controlIds: { topLeft: 170, topRight: 180, bottomRight: 190, bottomLeft: 200 },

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

  // Šāvienu skaita ātrās izvēles vadītājam.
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
  countdownFrom: 3,

  // Noklusējuma kameras profils.
  defaultCameraProfile: 'webcam'
};

// ── KAMERAS PROFILI ─────────────────────────────────────────────────────────
// Divi darbības režīmi. "webcam" = vecā uzvedība bez izmaiņām (parastā krāsu
// web kamera + redzamais sarkanais lāzers). "ir" = jaunais režīms monohromai
// global-shutter kamerai ar 780 nm IR lāzeru (piem. ELP OV9281). IR režīms ir
// stingrāks pret viltus šāvieniem: krāsa vienmēr "any", laika apstiprinājums
// (punktam jāparādās vairākos kadros pēc kārtas), augstāks pīķa/kontrasta/delta
// slieksnis, mazāks max. punkta izmērs un cieta ekspozīcijas fiksācija.
export const CAMERA_PROFILES = {
  // Web kamerai noklusējums ir sarkanais lāzers; citu krāsu izvēlas „Papildu” iestatījumos.
  webcam: { overrides: { colorMode: 'red' } },
  ir: {
    // Iestatījumu pārrakstījumi (sapludināti session.settings).
    overrides: {
      colorMode: 'any',          // mono sensors nevar atšķirt krāsu
      threshold: 235,            // IR punkts piesātinās — prasām augstu slieksni
      glareContrastMin: 34,      // stingrāks lokālais kontrasts
      glareAreaLimit: 0.10,      // mazāk pielaides gaišam fonam
      spotSizeMax: 0.14,         // IR punkts kompakts; lielāks laukums = atspīdums
      deltaMargin: 26,           // augstāka fona-atņemšanas rezerve
      cameraExposure: 80         // tumšāks = vairāk vietas lāzeram virs fona (IR slīdnis vada sensora ekspozīciju)
    },
    // IR-specifiskie detektēšanas parametri (lieto tikai shooter, ja profils = ir).
    irMinPeak: 225,              // punkta pīķim jābūt gandrīz piesātinātam
    irConfirmFrames: 2,          // cik kadrus pēc kārtas jāredz punkts pirms šāviena
    irConfirmRadius: 0.06,       // cik tuvu (mērķa telpā 0..1) jāsakrīt kadriem
    irConfirmGapMs: 130,         // maks. pārtraukums starp apstiprinājuma kadriem
    forceExposureLock: true,     // cieti fiksē ekspozīciju (aptur auto-"medīšanu")
    exposureLevel: 0.10,         // sākotnējais zemais ekspozīcijas līmenis (0..1); slīdnis to pārņem
    // Krāsu-IR kamerai (Bayer bez IR-cut) ambient IR piesārņo sarkano/zilo kanālu (rozā fons),
    // bet zaļo mazāk. Detektēšana pa zaļo/min kanālu nomāc rozā fonu, lāzers paliek spožs.
    // 'auto' = mēra fona rozā pakāpi un izvēlas pats; 'green'/'min' = fiksēts; 'max' = izslēgts.
    irChannel: 'auto'
  }
};