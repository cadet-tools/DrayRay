# DrayRay 0.18.0: kopsavilkums, testi un atlikušie darbi

2026-12-23. **Demonstrācija nav publicēta**: tā mainīsies tikai pēc Jāņa apstiprinājuma (PR apvienošanas).

## Kas mainīts

- BOOT animācija, sākuma ekrāns ar sešstūru gredzenu, augšējā josla, sānu izvēlne, kājene.
- Izglītības sadaļa izņemta no navigācijas; kods paliek, adrese `#/izglitiba`.
- Kontu saskarne bez kontu pakalpojuma; privātuma politikas un noteikumu projekti; instrukcija un atbalsts programmā.
- Lāzera uztveršanas un aparatūras vadības faili nav mainīti.

Sīkāk: [izmaiņu žurnāls](../CHANGELOG.md), [platforma](DRAYRAY_PLATFORMA.md), [konti](arhivs/DRAYRAY_KONTI.md), [piekļuve](arhivs/DRAYRAY_PIEKLUVE.md), [juridiskie materiāli](DRAYRAY_JURIDISKIE.md).

## Testi

| Veids | Kā | Rezultāts |
|---|---|---|
| Automātiski, imitēta kamera (Chromium) | `npm test` mapē `tests/audits` | 964 pārbaudes izturētas, 0 grupas ar kļūdām (no 63) |
| Demonstrācija, vietējā kopija (Chromium) | `node demo.cjs` | 144 pārbaudes izturētas |
| Demonstrācija WebKit pārlūkā | GitHub Actions | Skat. PR pārbaudes |
| Ekrānu izmēri (emulācija) | 360×800, 390×844, 768×1024, 1024×768, 1366×768, 1920×1080, 2560×1440, 3840×2160 | Bez horizontālas pārplūšanas; sākuma gredzens redzams bez ritināšanas |
| Vizuāli | Ekrānuzņēmumi datoram, telefonam un 4K | Apskatīti |
| **Reālas ierīces** | – | **Nekas nav pārbaudīts** |

Testos salabots: telefonā logotips izstūma izvēlnes pogu ārpus ekrāna; 1280×720 četru dalībnieku logi neietilpa; caurspīdīgas pogas uzvedne veidoja baltu laukumu; pieejamības (axe) piezīmes par rīkjoslām.

## Ekrānuzņēmumi

| Dators | Telefons | Liels ekrāns |
|---|---|---|
| ![](ekranuznemumi/0.18_dators_sakums.jpg) | ![](ekranuznemumi/0.18_telefons_sakums.jpg) | ![](ekranuznemumi/0.18_liels_sakums.jpg) |
| ![](ekranuznemumi/0.18_dators_trenins.jpg) | ![](ekranuznemumi/0.18_telefons_trenins.jpg) | ![](ekranuznemumi/0.18_liels_iestatijumi.jpg) |

## Kā es sapratu uzdevumu (maini, ja domāts citādi)

- „Galvenā izvēlne pēc BOOT” ir sešstūru sākuma ekrāns, nevis atvērta sānu izvēlne.
- „Iestatījumi” izvēlnē atver treniņa iestatījumu paneli.
- Treniņa un uzdevuma ekrānā kājenes nav.
- „Lietotāja instrukcija un palīdzības centrs” ir sadaļas „Lietotāja instrukcija” un „Atbalsts”.

## Atlikušie darbi

Jāņa lēmumi (L9–L13 [sarakstā](DRAYRAY_NEATRISINATIE.md)): kontu pakalpojums; piekļuves līmeņi un cenas; atbalsta adrese, pārzinis un juridiskā pārbaude; izglītības sadaļas liktenis; izpētes un citu projektu dokumentācija.

Izstrāde:

- K1–K6 trāpījumu reģistrācijas kļūdas un fiziskie testi F1–F14.
- Pārbaude ar īstu telefonu, planšeti, interaktīvo tāfeli un ekrāna lasītāju.
- Kontu pakalpojuma adapteris, e-pasta apstiprināšana, paroles maiņas lapa, konta dzēšana.
- OpenCV.js iekļaušana projektā (L5).
