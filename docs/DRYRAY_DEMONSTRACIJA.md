# Publiskā izstrādes demonstrācija

Adrese: <https://cadet-tools.github.io/DrayRay/>

Tā pati demonstrācija no `main` tiek publicēta arī <https://dryray.cadet-latvia.workers.dev> ([Cloudflare vides](DRYRAY_CLOUDFLARE.md)). GitHub Pages adresi izslēdz pirms repozitorija privatizēšanas.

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
2. `.github/workflows/demonstracija.yml` ar `demo/build.cjs` saliek vietni no `app/` un pievieno `demo/demo.js`. Mapē `app/` nekas nemainās.
3. `tests/audits/demo.cjs` pārbauda vietējo kopiju Chromium un WebKit pārlūkā sešos ekrāna izmēros. Ja kaut kas neizdodas, publicēšana nenotiek.
4. GitHub Pages publicē vietni, un tā pati pārbaude atver publisko adresi.

Ierīces pārbaudēs ir emulētas. Vietējā pārbaude: `cd tests/audits && npm ci && node demo.cjs`.

Lai publicēšanu apturētu, [Pages iestatījumos](https://github.com/cadet-tools/DrayRay/settings/pages) izvēlies „Unpublish site” vai izslēdz darbplūsmu „Demonstrācija”.

## Kešatmiņa

GitHub Pages ļauj pārlūkam failus paturēt 10 minūtes. Tāpēc `demo/build.cjs` katrai skriptu un stilu adresei pievieno salikuma versiju (`?v=…`), un, ja programma tomēr neielādējas, `demo.js` vienreiz ielādē lapu no jauna. Pārlūkā, kurā vēl ir 0.20.0 kopija, pirmajā reizē var vajadzēt pilno pārlādi (Ctrl+F5).
