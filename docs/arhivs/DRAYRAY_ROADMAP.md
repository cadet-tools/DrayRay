# DrayRay izstrādes plāns

> **Arhīvs, nav spēkā.** Spēkā ir [produkts](../DRYRAY_PRODUKTS.md) un [plāns](../DRYRAY_PLANS.md).

Mērķis: līdz 2027. gada janvāra vidum stabila, praktiski aprobējama pamatversija. Stabilitāte ir svarīgāka par jaunām funkcijām.

## Paveikts 2026-12-22

- Audits un versiju salīdzināšana.
- Visas versijas saglabātas GitHub.
- Apstiprināta pamatversija: D3 (`app/`).
- Versija 0.13.0: statusi, kameras kļūdas, sesiju vadība, pauze, iestatījumu saglabāšana, izkārtojums, LV/EN.
- Versija 0.14.0: vienota saskarne pēc [dizaina koncepcijas](../DRAYRAY_DIZAINS.md).
- Versija 0.15.0: stabilitāte, pieejamība, GitHub Actions testi, instrukcijas, licences, izglītības koncepcija.
- Versija 0.16.0: režīmu izvēle, [izglītības režīms](../DRAYRAY_IZGLITIBA.md) ar sešiem uzdevumiem, autortiesību un licenču uzskaite.
- [Publiskā izstrādes demonstrācija](../DRAYRAY_DEMONSTRACIJA.md) ar imitētu kameru.
- Versija 0.17.0 (2026-12-23): aktivitāšu bibliotēka un redaktors skolotājam, imports un eksports.
- Versija 0.18.0: [produkta platforma](../DRAYRAY_PLATFORMA.md), kontu saskarne, juridisko dokumentu projekti.

## 1. prioritāte: uzticama trāpījumu reģistrācija

| Darbs | Audita punkts | Gatavs, kad |
|---|---|---|
| Nekustīgs gaišs laukums nebloķē trāpījumus | K1 | `block.cjs` ieskaita punktus visos gaišumos |
| IR profils strādā arī bez manuālas ekspozīcijas | K2 | `ir.cjs` visos trijos režīmos dod 10, 9, 8 |
| Punkta centrs, nevis pirmais pikselis | K3 | Nobīde zem 1 mm visiem testa rādiusiem |
| Pareiza fona procentile auto kalibrācijā | K4 | Gradienta tests dod 242 ± 1 |
| Liels gaišs laukums netiek ieskaitīts | K5 | `suite.cjs noise` dod 0 |
| Krāsu filtrs strādā vai tiek noņemts | K6 | Izvēle atbilst rezultātam |

Uzdevuma apraksts: [nākamais uzdevums](DRAYRAY_NAKAMAIS_UZDEVUMS.md). Katrai kļūdai vispirms tests, tad labojums, atsevišķā ierakstā.

## 2. prioritāte: redzami punkti un saprotamas kļūdas

- ~~R1–R4, R6, R8 un K7–K16~~ izdarīts versijā 0.13.0.
- ~~Fonti projektā~~ izdarīts versijā 0.14.0.
- OpenCV.js projektā, lai automātiskā noteikšana strādā bez interneta: [izvērtēts](../DRAYRAY_BEZSAISTE.md), gaida salīdzinājumu ar īstu kameru.

## 3. prioritāte: fiziskā pārbaude

- [Testu plāna](../DRAYRAY_TEST_PLAN.md) F daļa ar īstu kameru un aprīkojumu.
- Izglītības režīms ar īstu interaktīvo tāfeli, planšeti un telefonu (E daļa).
- Atrasto kļūdu labošana un atkārtota pārbaude.
- Pamatversijas atzīme GitHub.

## 4. prioritāte: saskarne

~~Dizaina pārbūve~~ izdarīta versijā 0.14.0, navigācija 0.18.0. Turpmāk tikai labojumi pēc Jāņa un lietotāju atsauksmēm.

## Pēc pamatversijas

1. Sesiju vēsture un eksports.
2. Otrs ekrāns projektoram vai tāfelei.
3. No vecajām versijām: spoguļošana, balss komandas, kustīgie mērķi.
4. ~~Izglītības režīms bez lāzera~~ izdarīts versijā 0.16.0. Tālāk: izmēģinājums stundā ar skolotāju un labojumi pēc tā.
5. Telefoni ar QR savienošanu.
6. Tāfeles pārlūka režīms.
7. Elektroniskie mērķi.
8. Licencēšana un komerciālais izvietojums.
