# Nākamais uzdevums: uzticama trāpījumu reģistrācija

> **Arhīvs, nav spēkā.** Spēkā ir [produkts](../DRYRAY_PRODUKTS.md) un [plāns](../DRYRAY_PLANS.md).

Mērķa versija: vēl nav noteikta. Sākuma punkts: `app/` 0.17.0. (Versijas 0.16.0 un 0.17.0 Jānis atvēlēja izglītības režīmam.)

Jānis 2026-12-22 lika K1–K6 pagaidām tikai dokumentēt, tāpēc darbu sāk pēc viņa ziņas. Kopsavilkums ir [neatrisināto jautājumu sarakstā](../DRAYRAY_NEATRISINATIE.md).

## Mērķis

Katrs lāzera punkts tiek ieskaitīts vienu reizi un pareizajā vietā, un citas gaismas netiek ieskaitītas. Darbs notiek programmatūrā; tas sagatavo fizisko pārbaudi, bet neaizstāj to.

## Darbi šādā secībā

| Nr. | Darbs | Kur | Gatavs, kad |
|---|---|---|---|
| 1 | K4: `p95` jābūt 95. procentilei | `laser.js`, `autoCalib.js` | Gradienta tests dod 242 ± 1 un auto kalibrācija nesamazina slieksni līdz 90 |
| 2 | K1: nekustīgs gaišs laukums nebloķē trāpījumus | `laser.js`, `shooter.js` | `block.cjs` ieskaita punktus visos gaišumos |
| 3 | K3: punkta centrs, nevis pirmais pikselis | `laser.js` | Nobīde zem 1 mm testa rādiusiem |
| 4 | K5: liels laukums netiek ieskaitīts | `laser.js`, `shooter.js` | `suite.cjs … noise` dod 0 |
| 5 | K2: IR profils bez manuālas ekspozīcijas | `config.js`, `shooter.js` | `ir.cjs` visos režīmos dod 10, 9, 8 |
| 6 | K6: krāsu filtrs | `laser.js` | „Sarkans” neieskaita zaļu punktu; no saskarnes noņemta piezīme `set.backupHint` |

K4 ir pirmais, jo no tā atkarīgi pārējo sliekšņi.

## Noteikumi

- Katrai kļūdai vispirms tests, kas to parāda, tad labojums, atsevišķā commit.
- Pēc katra labojuma `suite.cjs … score` joprojām dod 10, 9, 8, 5 un 0.
- Jāņa agrākā pieredze: ELP global shutter kamera strādāja, un web kamera strādāja ar sarkanu lāzeru. Labojumi nedrīkst pasliktināt šīs divas kombinācijas, tāpēc izmaiņas detektorā jātur mazas.
- Visi testi (`npm test`) joprojām izpildās. Labotās K kļūdas testu pievieno `visi.cjs`, lai tā neatgrieztos.
- `legacy/` netiek mainīts.

## Pēc tam: fiziskā pārbaude kopā ar Jāni

Pirms tās vajag zināt:

1. ELP kameras precīzo modeli.
2. Lāzera veidu un viļņa garumu katrai kamerai.
3. Attālumu un apgaismojumu telpā.

Secība: F1–F4, tad F5–F7 ar abām zināmajām kombinācijām ([testu plāns](../DRAYRAY_TEST_PLAN.md)). Ja tās izturētas un atrastās kļūdas labotas, versija kļūst par 1.0.0.
