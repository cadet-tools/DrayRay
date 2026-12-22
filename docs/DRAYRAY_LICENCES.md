# Bibliotēku un grafikas licences

Stāvoklis 2026-12-22. Saraksta pilnīgumu pārbauda `tests/audits/licences.cjs`: jauns resurss bez ieraksta šeit testu neiztur. Šis ir tehnisks pārskats, nevis juridisks atzinums.

## Kopsavilkums

- Programmā nav nevienas bibliotēkas ar noteikumiem, kas liegtu komerciālu lietošanu.
- **Pašam projektam licences vēl nav** (jautājums L2). Kamēr tās nav, repozitoriju var skatīt, bet citiem nav atļaujas kodu pārpublicēt vai izmantot savos produktos.
- Diviem dizaina failiem izcelsme jāapstiprina (zemāk atzīmēti ar **?**). Programmā tie netiek lietoti.

## Programmā (`app/`)

| Kas | Kur | Avots un autors | Licence | Kas jāievēro |
|---|---|---|---|---|
| OpenCV.js | Ielādē no `https://docs.opencv.org`, projektā nav | OpenCV | [Apache-2.0](https://opencv.org/license/) (no versijas 4.5.0) | Ja to iekļaus projektā, jāpievieno licences teksts un paziņojumi |
| Inter: `inter-latin-wght-normal.woff2`, `inter-latin-ext-wght-normal.woff2` | `app/assets/fonts/` | The Inter Project Authors | SIL OFL 1.1, teksts failā `LICENSE-Inter.txt` | Licences fails paliek blakus fontam; fontu nedrīkst pārdot atsevišķi |
| Oswald: `oswald-latin-wght-normal.woff2`, `oswald-latin-ext-wght-normal.woff2` | `app/assets/fonts/` | The Oswald Project Authors | SIL OFL 1.1, teksts failā `LICENSE-Oswald.txt` | Tas pats |
| Logotips `dryray-logo.png` un zīme `dr-mark.png` | `app/assets/` | Projekta materiāls no Jāņa | Projekta īpašums | Autorība jāapstiprina (L6) |
| Ikonas | `app/index.html`, SVG | Zīmētas šim projektam 0.14.0 | Projekta īpašums | – |
| Skaņas | `app/src/audio.js` | Rada programma; audio failu nav | Projekta īpašums | – |
| Mērķu stūru kodi | `app/targets/` | Raksti no OpenCV vārdnīcas `DICT_4X4_250` | Apache-2.0 | Drukātajām lapām papildu prasību neesam atraduši |

`npm` pakotņu programmai nav. OpenCV.js adrese `4.x` vienmēr rāda jaunāko 4. versiju, tāpēc lietotais laidiens var mainīties bez mūsu ziņas. Vairāk: [bezsaistes izvērtējums](DRAYRAY_BEZSAISTE.md).

## Tikai testos (`tests/audits/`)

Lietotājam šīs bibliotēkas nenonāk.

| Pakotne | Licence |
|---|---|
| `playwright-core` | Apache-2.0 |
| `@techstark/opencv-js` | Apache-2.0 |
| `axe-core` | MPL-2.0 (nemainītu drīkst lietot arī komerciālā projektā) |

GitHub Actions lieto `actions/checkout`, `actions/setup-node` un `actions/upload-artifact`; visām ir MIT licence.

## Rīks `app/tools/generate_target.py`

Lieto Python pakotnes `opencv-python` un Pillow. Projektā to nav, lietotājs tās instalē pats.

## Dizaina materiāli (`design/`)

| Fails | Izcelsme | Lieto programmā |
|---|---|---|
| `DRYRAY FULL LOGO.png`, `DRYRAY FULL LOGO.svg`, `DRYRAY_FULL_LOGO_clean_no_background.svg`, `DRYRAY_editable_layers.png`, `DRYRAY_editable_layers.psd`, `DRY_editable_layers.svg`, `logo_skice_2026-06-13.png` | Jāņa logotipa materiāli **?** | Nē, tikai no tiem veidotais logotips |
| `LOGO/DR.png`, `LOGO/DRYRAY_4K.png`, `LOGO/DRYRAY_FULL.psd`, `LOGO/DRYRAY_FULL.svg`, `LOGO/DRYRAY_FULL_NO_BG.png`, `LOGO/DRYRAY_FULL_NO_BG.svg`, `LOGO/DR_BG.png`, `LOGO/DR_NO_BG.svg` | Jāņa logotipa materiāli **?** | Nē, tikai no tiem veidotais logotips |
| `DIZAINS.pptx`, `IZVELNE.pptx`, `4SAVEJU.pptx`, `10POINTTARGET.docx` | Jāņa maketi | Nē, tikai paraugs |
| `dropdown-arrow-svgrepo-com.svg` | SVG Repo **?** | Nē |

- **Logotips.** Jānis vai cits autors to zīmējis, failos nav norādīts. Ja lietots mākslīgā intelekta rīks, veidne vai cits dizainers, pirms komercializācijas vajag skaidras lietošanas tiesības. `DRYRAY_FULL.svg` tekstā min fontu Doppio One.
- **SVG Repo bultiņa.** Vietnē katrai ikonai ir sava licence. [Līdzīga ikona ar to pašu nosaukumu](https://www.svgrepo.com/svg/509905/dropdown-arrow) ir ar MIT licenci, bet nav apstiprināts, ka tā ir tieši šī. Programma lieto savu bultiņu.

## Vēsturiskās versijas (`legacy/`)

Tur ir projekta kods un mērķu attēli; citu autoru bibliotēku kopiju nav. P0 un P4–D2 ielādē OpenCV.js no `docs.opencv.org`, bet D1 un D2 arī Inter un Oswald no Google Fonts. Mape netiek mainīta.

## Pirms komercializācijas

1. Izvēlēties projekta licenci (L2) un pievienot failu `LICENSE`.
2. Apstiprināt logotipa autorību (L6).
3. Ja OpenCV.js iekļauj projektā, pievienot Apache-2.0 tekstu.
4. Pārbaudīt, vai nosaukums „DRY RAY” nav aizņemts kā preču zīme.
