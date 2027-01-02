# Šaušanas efekti vingrinājumos: pamati un pieslēgšana

Secība (īpašnieks 02.01.2027.): 1) sākumlapa ar visu paredzēto, 2) Outland darbs, 3) tikai tad šis jaunais stils.

Īpašnieks 02.01.2027. par [maketu](https://claude.ai/artifact/NbM1c26GoLJFYQQAs8rEdL): pēc šāvieniem **nekas nerunā un neparādās lieki uzraksti** (vingrinājumos nav „Enemy down”), šaušanas efekts paliek, pārējais labs. Pamatus drīkst būvēt; pieslēgt, kad Outland gatavais darbs ir testa vidē.

Uzbūvēts (zars `claude/project-thread-k2641x`, programmā **nekas nav pieslēgts**): `app/src/fx/shot.js`, `app/src/fx/cells.js`, `app/css/shot-fx.css`, pārbaude `tests/audits/efekti.cjs`.

Pieslēdzot:

1. `index.html`: pievienot `css/shot-fx.css`.
2. Saraksts un sagatavošana: `createCells` fons, `.fx-ico` kartīšu ikonām, tēmēkļa kursors kā sākumlapā (`css/entry.css`). Kartītes izvēle: `shotSound`.
3. Norise: fons nekustas un nesarkst. Jauna skaņa aizstāj `audio.shot()` tikai pēc pārbaudes, ka tā netraucē.
4. Rezultāts un atskaņošana: `shotSound` katrā atskaņotā šāvienā, `hitPop` trāpījumam; rezultātā šūnu fons.
5. Dalībnieka telefons: `shotSound` un `hitPop` jaunam trāpījumam, ar skaņas slēdzi.
6. `entry/fx.js` var pāriet uz `shotSound` un `createCells`, lai zīmēšana nav divās vietās.
7. `efekti.cjs` pievienot `visi.cjs`.
