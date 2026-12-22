# Šaušanas treniņš — ArUco multi-šāvējs (v3)

Lāzera šaušanas simulators ar ArUco auto-kalibrāciju. Atbalsta **1–4 šāvējus** un
**1–4 kameras**, katram šāvējam savs logs ar dzīvo kameras attēlu, mērķi, punktu
skaitītāju, atsevišķām pogām un skaņas efektiem.

## Galvenās iespējas

- **Iestatīšanas izvēlne**: šāvēju skaits (1–4), kameru skaits (1–4), šāvienu skaits
  (ātrā izvēle 3 / 5 / 10 + brīvi ievadāms skaitlis), mērķa noteikšana auto/manuāli.
- **Vairāki mērķi vienā kamerā**: ja izmanto 1 kameru vairākiem šāvējiem, katrs
  šāvējs izmanto savu ArUco kodu komplektu (skat. zemāk), un sistēma atšķir mērķus.
- **Atsevišķs logs katram šāvējam**: kameras attēls pilnā apmērā (bez melnām malām),
  ap mērķi uzzīmēta robeža un viegli iekrāsota zona, projicēti gredzeni 1–10,
  reāllaikā redzami šāvieni ar kārtas numuriem.
- **Punktu skaitītājs** katrā logā: šāvieni, pēdējais, kopā, labākais + šāvienu josla.
- **Rezultātu skats**: pēc noteiktā šāvienu skaita logā parādās virtuālais mērķis ar
  visiem šāvieniem, to secību (savienojuma līnija) un kopējo punktu skaitu. Katrs
  šāvējs rezultātu saņem uzreiz, negaidot pārējos.
- **Pogas Sākt / Restartēt** katram logam un **Sākt visiem / Restartēt visiem**.
- **Skaņas efekti**: pogu klikšķi, šāviena skaņa, atskaite „3, 2, 1 — Uguni!“,
  paziņojums kad šāvējs pabeidz, un „STOP!“ kad visi pabeiguši. Skaļuma regulators
  un skaņas izslēgšana.
- **Papildu**: pārgaismojuma maska, lāzera krāsas/sliekšņa/aiztures regulēšana,
  grupas izmērs (mm), klaviatūras saīsnes (Atstarpe/Enter = sākt visiem, R = restartēt).

## Palaišana (Windows)

Neatver `index.html` ar dubultklikšķi — pārlūks bloķē moduļus no `file://`.

Palaid lokālo serveri:

```text
START_WINDOWS.bat
```

vai

```bash
npm start
```

Tad atver `http://localhost:8000`. Kamera pārlūkā strādā tikai uz `localhost` vai `https`.

## Lietošana

1. **Izvēlnē** izvēlies šāvēju skaitu, kameru skaitu un (pēc „Atļaut / atjaunot
   kameras“) katrai kamerai ierīci. Izvēlies šāvienu skaitu un noteikšanas režīmu.
   Sadalījuma sadaļa parāda, kurš šāvējs izmanto kuru kameru un mērķa ID.
2. Spied **Sākt treniņu**.
3. Katrā logā kalibrē mērķi:
   - **Auto**: parādi kamerai attiecīgā šāvēja ArUco mērķi — ap to parādīsies robeža.
   - **Manuāli**: logā noklikšķini 4 mērķa stūrus secībā TL → TR → BR → BL.
4. Spied **Sākt** (vienam) vai **Sākt visiem** — sākas atskaite, tad var šaut.
5. Pēc noteiktā šāvienu skaita logā parādās rezultāti. **Restartēt** sāk no jauna.

## Drukājamie mērķi

Katram šāvējam vajag savu mērķi ar atšķirīgiem ArUco ID:

| Mērķis | TL | TR | BR | BL |
|---|---:|---:|---:|---:|
| Mērķis 1 | 10 | 20 | 30 | 40 |
| Mērķis 2 | 50 | 60 | 70 | 80 |
| Mērķis 3 | 90 | 100 | 110 | 120 |
| Mērķis 4 | 130 | 140 | 150 | 160 |

Vārdnīca: `DICT_4X4_250` (ID līdz 160 neietilpst `DICT_4X4_50`). Katram šāvējam savs
**unikāls** mērķis — Šāvējs 1→Mērķis 1, Šāvējs 2→Mērķis 2 utt. Kalibrācijas platums
starp kreisā un labā marķiera centru sagatavotajā A4 mērķī ir `15.1 cm`.

> Svarīgi: tā kā vārdnīca nomainīta uz `DICT_4X4_250`, **vecie izdrukātie mērķi vairs neder** —
> izdrukā no jauna ar `targets/generator.html` (poga „Mērķi drukāšanai“).

### Kā izveidot mērķus

**Pārlūkā (bez Python):** ar serveri atver `http://localhost:8000/targets/generator.html`,
spied „Drukāt visus“ — tiek izdrukātas 4 lapas (pa vienai katram šāvējam).
Marķieri tiek ģenerēti ar to pašu OpenCV.js vārdnīcu, ko izmanto detektēšana.

**Ar Python (augstas kvalitātes SVG):**

```bash
pip install opencv-python pillow
python tools/generate_target.py
```

Faili tiek saglabāti mapē `targets/`. Drukā **100% mērogā, bez mērogošanas**.

## Failu struktūra

```text
index.html              Iestatīšanas + treniņa ekrāns
css/app.css
src/
  app.js                Ieejas punkts, izvēlne, globālo vadību pieslēgšana
  session.js            Orķestrators: kameras, šāvēji, kopējās vadības, galvenais cikls
  shooter.js            Viena šāvēja logs, stāvokļu mašīna, renderēšana
  camera.js             Vienas kameras kontrolieris (koplietojams)
  audio.js              Skaņas dzinējs (sintezēts) + balss komandas
  aruco-opencv.js       ArUco detektēšana + kalibrācija katram mērķim
  laser.js              Lāzera detektēšana reģionā + pārgaismojuma maska
  scoring.js            Punkti 1–10, grupas statistika
  digitalTarget.js      Detalizēts mērķis ar gredzeniem, šāvieniem, secību, kopsummu
  homography.js         Homogrāfijas matemātika
  config.js             Konfigurācija (mērķu ID, gredzeni, noklusējumi)
  dom.js                Palīgfunkcijas
targets/
  generator.html        Mērķu ģenerators drukāšanai (OpenCV.js)
tools/
  generate_target.py    Mērķu ģenerators (Python/OpenCV)
```

## Mērķu ID maiņa

`src/config.js` → `TARGET_CONFIG.targets`. Ja maini ID, atjauno arī
`tools/generate_target.py` un `targets/generator.html` un pārģenerē mērķus.

## Auto kalibrācija

Lietotne ielādē OpenCV.js no oficiālā CDN. Auto kalibrācija strādā, ja ielādētais
build satur ArUco/objdetect moduli (oficiālais `4.x` build to satur). Ja ArUco nav
pieejams, izmanto manuālo režīmu.
