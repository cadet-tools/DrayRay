# 11. Testēšana un dzinēja uzlabojumi

## Darbi
1. Kontrolsaraksts Jānim: web kamera un sarkanais, speciālā kamera un IR, telefoni; attālumi un apgaismojums; 20 šāvieni katrā kombinācijā; [testu plāns](../DRYRAY_TEST_PLAN.md) F1–F14.
2. Kļūdas K1–K6 ([saraksts](../DRYRAY_NEATRISINATIE.md)) un Jāņa atrastās: pa vienai, ar testu pirms un pēc, tikai `engine/` un uztveršanas failos.

| Nr. | Kas |
|---|---|
| K4 | Auto kalibrācijā `p95` nebija 95. procentile: labots 0.21.4, jāpārbauda ar īstu aprīkojumu |
| K1 | Nekustīgs gaišs laukums bloķē trāpījumus |
| K3 | Punkta vieta nobīdīta; jāņem centrs |
| K5 | Liels gaišs laukums tiek ieskaitīts |
| K2 | IR bez manuālas ekspozīcijas neieskaita |
| K6 | Krāsu filtrs neietekmē galveno detektoru |
| K17 | Lāzers pauzē tiek iemācīts kā troksnis. Piesardzība pēc kustības un sarkanā maska ir ar nolūku pret viltus šāvieniem: saglabāt (īpašnieks 31.12.2026.) |

Kombinācijas, kas Jānim jau strādā, nedrīkst kļūt sliktākas.

## Gatavs, kad
Jānis apstiprina rezultātus ar īstu aprīkojumu.
