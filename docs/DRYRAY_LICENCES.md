# Autortiesības un licences

- **Autors:** Jānis Eglis
- **Autortiesības:** © 2025–2026 Jānis Eglis
- **Visas tiesības aizsargātas.**
- Ārējās bibliotēkas un resursi saglabā to attiecīgās licences.

Paziņojums ir arī failā [AUTORTIESIBAS.md](../AUTORTIESIBAS.md) un programmas sākuma ekrānā.

Stāvoklis 2026-12-22. Saraksta pilnīgumu pārbauda `tests/audits/licences.cjs`: jauns resurss bez ieraksta šeit testu neiztur. Šis ir tehnisks pārskats, nevis juridisks atzinums.

## Kopsavilkums

- Programmā nav nevienas bibliotēkas ar noteikumiem, kas liegtu komerciālu lietošanu.
- **DRYRAY nav atvērtā pirmkoda projekts.** Tas paredzēts kā komerciāls produkts; MIT, GPL vai cita atvērtā licence pagaidām nav izvēlēta (Jāņa lēmums 2026-12-22). `package.json` tāpēc ir `UNLICENSED`.
- Repozitorijs izstrādes laikā ir publisks. To var skatīt, un GitHub noteikumi ļauj to atzarot vietnē, bet tas nedod atļauju izmantot kodu vai logotipu citos produktos.
- **Logotipu autors ir apstiprināts:** Jānis Eglis visus DRYRAY logotipus un to variācijas izstrādājis pats.
- Vienam dizaina failam un vienam fontam licence vēl jāapstiprina (zemāk atzīmēti ar **?**). Programmā tie netiek lietoti.

## Programmā (`app/`)

| Kas | Kur | Avots un autors | Licence | Kas jāievēro |
|---|---|---|---|---|
| OpenCV.js | Ielādē no `https://docs.opencv.org`, projektā nav | OpenCV | [Apache-2.0](https://opencv.org/license/) (no versijas 4.5.0) | Ja to iekļaus projektā, jāpievieno licences teksts un paziņojumi. [Publiskajā demonstrācijā](DRYRAY_DEMONSTRACIJA.md) ir kopija no `@techstark/opencv-js` ar licences tekstu `vendor/opencv-LICENSE.txt` |
| Inter: `inter-latin-wght-normal.woff2`, `inter-latin-ext-wght-normal.woff2` | `app/assets/fonts/` | The Inter Project Authors | SIL OFL 1.1, teksts failā `LICENSE-Inter.txt` | Licences fails paliek blakus fontam; fontu nedrīkst pārdot atsevišķi |
| Oswald: `oswald-latin-wght-normal.woff2`, `oswald-latin-ext-wght-normal.woff2` | `app/assets/fonts/` | The Oswald Project Authors | SIL OFL 1.1, teksts failā `LICENSE-Oswald.txt` | Tas pats |
| CADET.LV logotips `cadet-lv.png` (Jāņa fails 2026-12-25, krāsas pielāgotas tumšam fonam) | `app/assets/` | CADET.LV | © CADET.LV | Kājenē pie „Izstrādātājs” |
| Logotips `dryray-logo.png` un zīme `dr-mark.png` | `app/assets/` | Jānis Eglis | © Jānis Eglis | Nemaina rakstību, proporcijas un elementus |
| Drukas lapu logotips `dryray-logo-print.svg` (pelēktoņu) | `app/assets/` | No DRYRAY logotipa | © Jānis Eglis | Drukas lapās nedrīkst būt sarkanu laukumu |
| Ikonas un uzdevumu simboli | `app/index.html`, `app/src/edu/boards.js`, SVG | Zīmēti šim projektam | Projekta īpašums | – |
| Skaņas | `app/src/audio.js` | Rada programma; audio failu nav | Projekta īpašums | – |
| Izglītības uzdevumi un jautājumi | `app/src/edu/` | Sastādīti šim projektam | Projekta īpašums | Faktus pirms lietošanas skolā pārskata skolotājs |
| Mērķu stūru kodi | `app/src/targets/markers.js`, `app/targets/` | Raksti no OpenCV vārdnīcas `DICT_4X4_250` | Apache-2.0 | Drukātajām lapām papildu prasību neesam atraduši |
| Google Identity Services | Ielādē no `https://accounts.google.com` tikai pēc pogas „Pieteikties ar Google” vai sinhronizācijas pogas; pašlaik izslēgts, projektā nav | Google | [Google API noteikumi](https://developers.google.com/terms) | Jāievēro Google pogas noformējums un privātuma politikā jāapraksta |
| Google Drive API | `https://www.googleapis.com`, tikai programmas slēptā mape, kad lietotājs ieslēdz sinhronizāciju; `https://myaccount.google.com` ir saite uz atļaujas atsaukšanu | Google | [Google API noteikumi](https://developers.google.com/terms) | Aprakstīts privātuma politikā |

Sadaļā „Demonstrācija” ir saite uz publisko demonstrāciju `https://dryray.cadet-latvia.workers.dev/`; programma no turienes neko neielādē.

`npm` pakotņu programmai nav. OpenCV.js adrese `4.x` vienmēr rāda jaunāko 4. versiju, tāpēc lietotais laidiens var mainīties bez mūsu ziņas. Vairāk: [bezsaistes izvērtējums](DRYRAY_BEZSAISTE.md).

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
| `DRYRAY FULL LOGO.png`, `DRYRAY FULL LOGO.svg`, `DRYRAY_FULL_LOGO_clean_no_background.svg`, `DRYRAY_editable_layers.png`, `DRYRAY_editable_layers.psd`, `DRY_editable_layers.svg`, `logo_skice_2026-06-13.png` | Jānis Eglis, apstiprināts | Nē, tikai no tiem veidotais logotips |
| `LOGO/DR.png`, `LOGO/DRYRAY_4K.png`, `LOGO/DRYRAY_FULL.psd`, `LOGO/DRYRAY_FULL.svg`, `LOGO/DRYRAY_FULL_NO_BG.png`, `LOGO/DRYRAY_FULL_NO_BG.svg`, `LOGO/DR_BG.png`, `LOGO/DR_NO_BG.svg` | Jānis Eglis, apstiprināts | Nē, tikai no tiem veidotais logotips |
| `DIZAINS.pptx`, `IZVELNE.pptx`, `4SAVEJU.pptx`, `10POINTTARGET.docx` | Jāņa maketi | Nē, tikai paraugs |
| `dropdown-arrow-svgrepo-com.svg` | SVG Repo **?** | Nē |

- **Fonts logotipa avota failā ?** `DRYRAY_FULL.svg` tekstā min fontu Doppio One. Fonts projektam nav pievienots; tā licence jāpārbauda pirms komercializācijas.
- **SVG Repo bultiņa.** Vietnē katrai ikonai ir sava licence. [Līdzīga ikona ar to pašu nosaukumu](https://www.svgrepo.com/svg/509905/dropdown-arrow) ir ar MIT licenci, bet nav apstiprināts, ka tā ir tieši šī. Programma lieto savu bultiņu.

## QR kodu bibliotēka

`app/src/connect/vendor/qrcode.js` ir [qrcode-generator](https://www.npmjs.com/package/qrcode-generator) 2.0.4 (`dist/qrcode.mjs`), © 2009 Kazuhiko Arase, MIT licence (teksts faila sākumā). „QR Code” ir DENSO WAVE reģistrēta preču zīme.

## QR koda lasītāja bibliotēka

`app/src/connect/vendor/jsqr.js` ir [jsQR](https://www.npmjs.com/package/jsqr) 1.4.0 (`dist/jsQR.js`, ietīts kā ES modulis), © Cosmo Wolfe, Apache-2.0 licence (teksts `jsQR-LICENSE.txt`). Vajadzīga, jo iPhone pārlūkā nav iebūvēta QR lasītāja. Attēlu apstrādā tikai ierīcē.

## Starpnieks

Savienošanai lieto Google Apps Script tīmekļa lietotni `https://script.google.com` ([starpnieks](../starpnieks/README.md)) un publisko STUN serveri `stun.l.google.com`.

## Vēsturiskās versijas (`legacy/`)

Tur ir projekta kods un mērķu attēli; citu autoru bibliotēku kopiju nav. P0 un P4–D2 ielādē OpenCV.js no `docs.opencv.org`, bet D1 un D2 arī Inter un Oswald no Google Fonts. Mape netiek mainīta.

## Pirms komercializācijas

1. Sagatavot lietošanas noteikumus pircējiem (komerciālo licenci).
2. Apstiprināt vai izņemt no lietošanas SVG Repo bultiņu un pārbaudīt Doppio One fonta licenci (L6).
3. Ja OpenCV.js iekļauj projektā, pievienot Apache-2.0 tekstu.
4. Pārbaudīt, vai nosaukums DRYRAY un logotipa rakstība „DRYRAY” nav aizņemts kā preču zīme.

## V0.46.2 apmācības materiāli

Jāņa iesniegtie DRYRAY PNG faili mapē `app/assets/course/`. Attēli saglabāti pilnā kadrā ar oriģinālajām zīmēm. Kļūdu piemēri no KVADRĀTA.7z.

- `A.png`
- `B.png`
- `C.png`
- `deep.png`
- `error1.png`
- `error10.png`
- `error2.png`
- `error3.png`
- `error4.png`
- `error5.png`
- `error6.png`
- `error7.png`
- `error8.png`
- `error9.png`
- `eye1.png`
- `eye2.png`
- `eye3.png`
- `kneeling.png`
- `law1.png`
- `law2.png`
- `law3.png`
- `law4.png`
- `pad.png`
- `press.png`
- `prone.png`
- `standing.png`
- `tip.png`
- `top1.png`
- `top2.png`
- `top3.png`
