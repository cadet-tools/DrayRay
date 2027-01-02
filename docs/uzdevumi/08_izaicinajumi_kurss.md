# 08. Izaicinājumi un pamatkurss

## Dienas izaicinājums
Uzdevumu nosaka datums no gatava saraksta; dienā viens ieskaitāms mēģinājums; salīdzina ar paša agrākajiem.

## Pamatkurss
Katrā nodarbībā skaidrojums, paškontroles saraksts, vingrinājums, ieskaite.

| Nr. | Tēma | Vingrinājums |
|---|---|---|
| 1 | Drošība | Jautājumi, 3 brīvi šāvieni |
| 2 | Stāja | 5 šāvieni |
| 3 | Satvēriens | 5 šāvieni |
| 4 | Tēmēšana | Grupēšana |
| 5 | Elpošana | Grupēšana |
| 6 | Mēlīte | 2 × 5 šāvieni |
| 7 | Sērija | Sērija ar laiku |
| 8 | Ieskaite | 10 šāvieni |

Tekstus atzīmē kā melnrakstu, līdz Jānis apstiprina. Skaitliskos sliekšņus liek iestatāmus un ieslēdz pēc posma 11; līdz tam progress bez ieskaites.

## Gatavs, kad
Kursu var iziet no 1. līdz 8. nodarbībai; progress saglabājas.

## Izdarīts: 0.76.0 (31.12.2026., testa vidē ar 0.77.0)

Pārbaudīts tikai ar imitētu kameru (`tests/audits/izaicinajumi.cjs`), ne ar īstu lāzeru.

- **Izaicinājumu saraksts** (`app/src/challenge/daily.js`, secība pa dienām): Precizitāte 5, Grupēšana, Sērija ar laiku, Precizitāte 10, Ātrums, Uz signālu. Katram ir viens salīdzināms skaitlis un pietiek ar parasto mērķa lapu. Seši, nevis septiņi, lai uzdevums nepaliek vienmēr tajā pašā nedēļas dienā.
- **Ieskaita** dienas pirmo pilno sēriju; pārtraukta sērija mēģinājumu neizlieto. Laika uzdevumā mēģinājums ir arī tad, ja laiks beidzies un nav izšauts viss.
- **Pamatkurss** (`app/src/course/lessons.js`, `basic.js`, teksti `app/src/content/lessons.js`): nodarbība ir pabeigta, kad izlasīts skaidrojums, atzīmēta paškontrole un izšauts vingrinājums. Attēlus un uzdevumus ņem no jau esošās Apmācības. Nodarbības nav bloķētas.
- **Slieksnis** ir `PASS` failā `lessons.js`: izslēgts, skaitļu nav. Ieslēdz pēc 11. posma.

### Jāizlemj Jānim

1. Nodarbību teksti (melnraksts): apstiprināt vai labot. Pēc apstiprinājuma `DRAFT = false` failā `content/lessons.js`.
2. Pēc 11. posma: ieskaites sliekšņi katrai nodarbībai.
