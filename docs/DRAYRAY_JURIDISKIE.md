# Juridiskie materiāli pārskatīšanai

Versija 0.18.0. Šie ir **projekti**, nevis juridisks atzinums. Uzņēmuma rekvizīti, garantijas un saziņas adrese nav izdomāti; tie jānosaka Jānim.

| Materiāls | Kur |
|---|---|
| Privātuma politikas projekts (LV, EN) | programmā `#/privatums`, teksts `app/src/content/privacy.js` |
| Lietošanas noteikumu projekts (LV, EN) | programmā `#/noteikumi`, teksts `app/src/content/terms.js` |
| Autortiesību paziņojums | [AUTORTIESIBAS.md](../AUTORTIESIBAS.md), kājene, `#/par` |
| Ārējo bibliotēku licences | [DRAYRAY_LICENCES.md](DRAYRAY_LICENCES.md), `#/par` |

DrayRay ir komerciāls projekts bez atvērtā pirmkoda licences.

## Datu glabāšana un dzēšana

1. Glabā tikai to, kas vajadzīgs, un tikai pārlūkā (`localStorage`, atslēgas ar priedēkli `dryray`): iestatījumi un vārdi, valoda, skolotāja aktivitātes.
2. Kameras attēlu un šāvienu rezultātus neglabā un nenosūta.
3. Termiņa nav: dati paliek, līdz lietotājs tos izdzēš. To var izdarīt `#/konts-privatums` („Izdzēst datus šajā pārlūkā”) vai pārlūka iestatījumos. Turpat var lejupielādēt kopiju.
4. Pēc dzēšanas programma atsākas ar noklusējuma iestatījumiem, kurus tā atkal saglabā.
5. Kad būs konti: jānosaka glabāšanas termiņš, konta dzēšana, datu eksports, pārzinis un apstrādātāji.

## Programmatūras ierobežojumi

- Fiziskā simulatora gatavība nav apstiprināta; pārbaudes notiek ar imitētu kameru.
- Trāpījumu reģistrācijas kļūdas K1–K6 nav labotas ([saraksts](DRAYRAY_NEATRISINATIE.md)).
- Automātiskajai mērķa noteikšanai lokālajā versijā vajag internetu (OpenCV.js).
- Rezultātu vēstures, kontu pakalpojuma un licenču kontroles nav.
- Skārienekrāni pārbaudīti tikai emulācijā.
