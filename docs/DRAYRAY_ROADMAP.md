# DrayRay izstrādes plāns

Mērķis: līdz 2027. gada janvāra vidum stabila, praktiski aprobējama pamatversija. Stabilitāte ir svarīgāka par jaunām funkcijām.

## Paveikts 2026-12-22

- Audits un versiju salīdzināšana.
- Visas versijas saglabātas GitHub.
- Izvēlēta ieteicamā pamatversija: D3 (`app/`).

## 1. prioritāte: uzticama trāpījumu reģistrācija

| Darbs | Audita punkts | Gatavs, kad |
|---|---|---|
| Nekustīgs gaišs laukums nebloķē trāpījumus | K1 | `block.cjs` ieskaita punktus visos gaišumos |
| IR profils strādā arī bez manuālas ekspozīcijas | K2 | `ir.cjs` visos trijos režīmos dod 10, 9, 8 |
| Punkta centrs, nevis pirmais pikselis | K3 | Nobīde zem 1 mm visiem testa rādiusiem |
| Pareiza fona procentile auto kalibrācijā | K4 | Gradienta tests dod 242 ± 1 |
| Liels gaišs laukums netiek ieskaitīts | K5 | `suite.cjs noise` dod 0 |
| Krāsu filtrs strādā vai tiek noņemts | K6 | Izvēle atbilst rezultātam |

Katrai kļūdai vispirms tests, tad labojums, atsevišķā ierakstā.

## 2. prioritāte: redzami punkti un saprotamas kļūdas

- Punktu panelis redzams visos atbalstītajos izmēros (R1–R4).
- Kameras atļaujas un atvienošanas paziņojumi (K7).
- Kameru sadalījums un izvēle (K8, K9).
- Mazākās kļūdas K10–K16.
- Iestatījumu saglabāšana starp palaišanām (R6).
- OpenCV.js un fonti projektā, lai strādā bez interneta.

## 3. prioritāte: fiziskā pārbaude

- [Testu plāna](DRAYRAY_TEST_PLAN.md) F daļa ar īstu kameru un aprīkojumu.
- Atrasto kļūdu labošana un atkārtota pārbaude.
- Pamatversijas atzīme GitHub.

## 4. prioritāte: saskarne

Dizaina pārbūve pēc apstiprinātas koncepcijas ([arhitektūra, 8. sadaļa](DRAYRAY_ARCHITECTURE.md)). Ja līdz janvāra vidum laika nepietiek, šī daļa tiek pārcelta, nevis 1.–3. prioritāte.

## Pēc pamatversijas

1. Dalībnieku vārdi, sesiju vēsture un eksports.
2. Otrs ekrāns projektoram vai tāfelei.
3. No vecajām versijām: pauze, spoguļošana, balss komandas, kustīgie mērķi.
4. Telefoni ar QR savienošanu.
5. Tāfeles pārlūka režīms.
6. Elektroniskie mērķi.
7. Licencēšana un komerciālais izvietojums.
