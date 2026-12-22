# DrayRay testu plāns

Divas pārbaudes, kuras nedrīkst jaukt:

- **P daļa:** programmatūras testi ar imitētu kameru un punktu.
- **F daļa:** fiziskie testi ar īstu kameru, mērķi un treniņa lāzeru.

P daļas rezultāts nekad nav pierādījums, ka fiziskā uztveršana strādā.

## P. Programmatūras testi

Vajag Node.js 22 un Google Chrome. Ja Chrome nav noklusējuma vietā, ceļu norāda mainīgajā `CHROME`.

```bash
cd tests/audits
npm install
mkdir -p shots
node srv.cjs            # atstāj darboties
node gen.cjs            # otrā logā: sagatavo mērķu attēlus
node suite.cjs D3 8111 score
```

| Fails | Ko pārbauda | Stāvoklis 2026-12-22 |
|---|---|---|
| `suite.cjs … score` | Kalibrācija, punkti, katalogs | Izpildās |
| `suite.cjs … bias` | Punkta vietas precizitāte | Atrod K3 |
| `suite.cjs … noise` | Liels laukums, krāsu filtrs | Atrod K5, K6 |
| `suite.cjs … cams` | Kameras un to kļūdas | Atrod K7–K9 |
| `suite.cjs … control` | Vadība un saglabāšana | Atrod K10–K12 |
| `suite.cjs … ir`, `ir.cjs` | IR profils, procentile | Atrod K2, K4 |
| `block.cjs D3 8111` | Bloķēšana gaiša laukuma dēļ | Atrod K1 |
| `overlap.cjs`, `resp.cjs`, `vis.cjs` | Izkārtojums dažādos ekrānos | Atrod R1–R3 |
| `man.cjs`, `proto.cjs` | Manuālā kalibrācija, vecie prototipi | Izpildās |
| `marker_bits.py` | Marķieru raksti pret OpenCV | Sakrīt |

Skripti izdrukā rezultātus; tie vēl nav automātiski „izturēts/neizturēts” testi.

## F. Fiziskie testi

Šajā auditā **neviens no tiem nav veikts**.

### Drošība

- Lietot tikai treniņa lāzeru ar zināmu, acīm drošu klasi. Nekad nevērst to pret cilvēkiem vai spoguļojošām virsmām.
- IR stars nav redzams, tāpēc ar to rīkoties īpaši uzmanīgi un ievērot ražotāja norādes.
- Telpā nedrīkst būt īsta munīcija.

### Pieraksts katram testam

Datums, versija (commit), kamera, pārlūks, attālums, apgaismojums, lāzera tips, iestatījumi, rezultāts, ekrānuzņēmums.

| Nr. | Tests | Darbības | Sagaidāmais |
|---|---|---|---|
| F1 | Kameras saraksts | Pievieno 1, 2 un vairāk kameru | Visas redzamas ar pareizo attēlu |
| F2 | Kameras atvienošana | Atvieno darba laikā | Skaidrs paziņojums, darbu var atjaunot |
| F3 | Kalibrācija | Mērķis 2, 3 un 5 m attālumā, taisni un leņķī | Kodi 4/4, robeža sakrīt ar lapu |
| F4 | Drukas mērogs | Izmēri ārējo rāmi | 186 × 273 mm |
| F5 | Precizitāte | 10 punkti zināmās vietās | Pierakstīt nobīdi milimetros |
| F6 | Reģistrācija | 50 impulsi vienā mērķī | Pierakstīt neieskaitītos |
| F7 | Viltus trāpījumi | 5 minūtes bez lāzera | 0 trāpījumu |
| F8 | Apgaismojums | F6 un F7 tumšā, parastā un saulainā telpā | Pierakstīt atšķirības |
| F9 | Bloķēšana (K1) | Balta drukas mala, dažādi attālumi | Logs bez lāzera nerāda „Lāzers noķerts” |
| F10 | IR profils | IR kamera ar un bez manuālas ekspozīcijas | Trāpījumi tiek ieskaitīti |
| F11 | Vairāki šāvēji | 2 un 4 mērķi vienā kamerā | Trāpījumi nonāk pareizajā logā |
| F12 | Vairākas kameras | 2–4 kameras 15 minūtes | Attēls nesastingst |
| F13 | Ilgstoša darbība | 60 minūtes | Nav palēnināšanās |
| F14 | Projektors un planšete | Atver uz abiem | Punkti salasāmi |

F5–F7 robežvērtības jānosaka pēc pirmajiem mērījumiem kopā ar projekta īpašnieku.
