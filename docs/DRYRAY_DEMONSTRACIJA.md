# Publiskā izstrādes demonstrācija

Adrese: <https://dryray.cadet-latvia.workers.dev/> ([Cloudflare vides](DRYRAY_CLOUDFLARE.md)). GitHub Pages vairs neatjaunina; vecajā `github.io` adresē paliek pēdējā tur publicētā versija.

Tā ir **izstrādes demonstrācija**, nevis gatavs produkts. To katras lapas augšā rāda dzeltena josla latviski vai angliski. Demonstrācija neapstiprina fiziskā simulatora gatavību; K1–K6 un aprīkojuma jautājumi paliek [neatrisināto sarakstā](DRYRAY_NEATRISINATIE.md).

## Kas tajā darbojas

| Daļa | Demonstrācijā |
|---|---|
| BOOT, sākuma ekrāns, navigācija, lapas, kontu saskarne, iestatījumi, LV/EN, mērķu druka | Tā pati programma, kas `app/` |
| Treniņš | Īstā programma ar **imitētu kameru**. Attēlā ir zīmēti drukas mērķi, un pēc „Sākt” šāvieni rodas paši |
| Izglītības sadaļa | Izvēlnē nav; tikai ar tiešo adresi `#/izglitiba` |

Īsto kameru demonstrācija neprasa. Node.js serveris, lāzers un cits aprīkojums nav vajadzīgi. Izvēles saglabājas tikai skatītāja pārlūkā. Mērķu atpazīšana (OpenCV.js, ap 10 MB) ielādējas treniņa režīmā no tās pašas adreses, tāpēc pirmā reize telefonā var ilgt dažas sekundes.

Imitētajiem mērķiem ir maigāks kontrasts nekā drukātajiem, jo pie dažiem izmēriem pilns kontrasts izraisa K1 un šāvienus neieskaita. Imitētā kamera arī „atbalsta” manuālu ekspozīciju, citādi IR profils punktus neieskaita (K2). Tāpēc demonstrācijas rezultāti neko nepasaka par īstu kameru un lāzeru.

## Kā tā tiek publicēta

1. Izmaiņas nonāk `main` zarā.
2. PR un `main` zarā `.github/workflows/demonstracija.yml` salikto kopiju ar `tests/audits/demo.cjs` pārbauda Chromium un WebKit pārlūkā sešos ekrāna izmēros.
3. Pēc apvienošanas, kad „Saskarnes testi” ir izturēti, `.github/workflows/cloudflare.yml` to publicē un ar to pašu pārbaudi (Chromium) atver publisko adresi.

Ierīces pārbaudēs ir emulētas. Vietējā pārbaude: `cd tests/audits && npm ci && node demo.cjs`.

## Kešatmiņa

Lai pēc publicēšanas nesajauktos veci un jauni faili, `demo/build.cjs` katrai skriptu un stilu adresei pievieno salikuma versiju (`?v=…`), un, ja programma tomēr neielādējas, `demo.js` vienreiz ielādē lapu no jauna. Pārlūkā, kurā vēl ir 0.20.0 kopija, pirmajā reizē var vajadzēt pilno pārlādi (Ctrl+F5).
