# CONTROL aprobācija, vēsture, defekti un progress (P07–P11)

Pārbaudīts 30.12.2026., lasot kodu (`progress/page.js`, `control/aprobacija.mjs`) un datus (`progress/data.json`). Panelis pārlūkā šajā uzdevumā nav darbināts. Panelis nav mainīts. Koda un datu īpašnieks: zars `claude/project-thread-v2vjrk` ([paneļa nodošana](../HANDOFF_CONTROL.md)).

## Kā skaita progresu (A15)

Viens aprēķins `progress/soli.js` CONTROL panelim (no 1.6.0), testa vides panelim un pārbaudēm (`progress/test.cjs`).

| Jēdziens | Definīcija | 01.01.2027. |
|---|---|---|
| Aprobējama prasība | unikāls `phases[].items[]`, nav atlikts vai atcelts un aprobācija uz to attiecas (`na` nesatur `ok`) | 131 |
| Apstiprināta prasība | ir īpašnieka apstiprinājums (`facts.ok` vai arhīvs) vai apstiprināti visi tās soļi; ja kāds solis neizdodas, neskaita | 9 |
| Aprobācijas solis | unikāls `AP-nn` no `steps[]`; skaitās vienreiz neatkarīgi no versiju skaita | 152 (0.82.0) |
| Apstiprināts solis | pēdējais īpašnieka rezultāts ir „darbojas” un jaunāka versija to nav likusi atkārtot | 4 (visi agrākās versijās, 0 šajā versijā) |
| Jāpārbauda atkārtoti | agrāk bija rezultāts, un jaunākas versijas sarakstā solis ir atkal | rāda CONTROL |
| Bloķēts, atlikts | `wait` vai īpašnieka rezultāts | 6 bloķēti (gaida 11. posmu) |
| Neattiecas | procentu apjomā neskaita | 0 aktīvu; AP-69–AP-75 ir vēsturiski |
| Vēsturisks ieraksts | viens rezultāts vienā versijā; procentus neietekmē | 5 |
| Tehniski pārbaudīts | programma konstatēja kritēriju; atsevišķs skaits, nekad nav apstiprinājums | rāda CONTROL |
| Defekts | `bugs[]` un `aprobacija/defekti.json`; novērsts ≠ slēgts: slēdz tikai īpašnieka apstiprināti soļi | 36: 10 atvērti, 26 novērsti un gaida pārbaudi |

Procenti = apstiprinātie / (visi − neattiecināmie). Kopš audita: 106 → 126 aktīvi soļi: atņemti 7 vēsturiskie, pielikti 27 (AP-107–AP-133) uzbūvētām prasībām bez soļa. Pārbaudes rindu ir vairāk nekā soļu, jo 9 ID ir vairākās versijās; neviena rinda nav dzēsta.

## Agrākie apstiprinājumi (A14)

`aprobacija/agrakie-apstiprinajumi.json` (9 prasības, 4 soļi) serveris tikai lasa, no privātā repozitorija `main` vai, kamēr tur nav, no zara `claude/project-thread-2y0p9r`. Tie paši apstiprinājumi jau ir reģistrā, tāpēc skaitļus nepalielina; fails dod datumu, versiju, avotu un citātu. Nevienam nav pierādījumu faila, un tā arī rāda. Oriģināls nav mainīts.

## Defektu sasaiste (A16)

26 no 27 defektiem ir aprobācijas solis; 23 jaunās saites (AP-84–AP-106) pārskatītas 30.12. pret defekta tekstu un prasību, neatbilstību nav. B-02 solim AP-08 pievienotas arī prasības 03-01 un T-13. **B-04** ir nestabila automātiskā pārbaude (`telefons.cjs`), nevis programmas uzvedība: īpašniekam nav ko praktiski pārbaudīt, tāpēc soļa nav; to aizver izstrādātājs, kad pārbaude stabila.

## Privātā glabātuve un tiesības (P22, P24)

- Lasīt un rakstīt testa vides panelī un rakstīt CONTROL drīkst tikai ar īpašnieka frāzi (`APROBACIJA_PHRASE`), kas nav testa vides frāze; sīkdatne ir `HttpOnly`, 30 dienas, 10 kļūdaini mēģinājumi aptur uz 10 minūtēm. GitHub atslēga ir tikai serverī.
- `aprobacija/<versija>.json`: `checks` (īpašnieka rezultāts, komentārs, attēli, `history`), `tech` (programmas konstatētais), `sessions` (vieta, ierīce, notikumu skaits), `notes` (komentārs bez vērtējuma un iesākts ziņojums; saglabājas pats, rezultātu nemaina; no CONTROL 1.6.1). `aprobacija/defekti.json`: `DF-001…`; tas pats automātiskais defekts palielina `count`, nevis dublējas.
- Rakstot novecojušu stāvokli, serveris atbild 409 un īpašnieks izvēlas; abi ieraksti paliek vēsturē. Atkārtotu sūtījumu atpazīst pēc `op`.
- Izstrādātājs, novēršot defektu `DF-…`, privātajā repozitorijā nomaina `st` uz `fixed`; apstiprina īpašnieks.

## Stāvoklis pirms aprobācijas režīma

Zemāk ir 30.12. pārņemšanas pārbaudes ieraksts (P07–P11), vēsture. Jaunākie skaitļi vienmēr ir CONTROL; augšējā tabulā ir 01.01.2027. stāvoklis.

## Kas darbojas un kā trūkst (P07)

| Spēja | Stāvoklis | Trūkst |
|---|---|---|
| Grupēšana pa moduļiem | nav; punktus grupē pa testa versijām | moduļu dalījums ([plāns pa moduļiem](APROBACIJAS_PLANS.md)) |
| Nepārbaudīto saraksts | daļēji: skaits katrai versijai | viens kopējs saraksts, filtrs pēc rezultāta |
| Saite ar versiju | ir | – |
| Komentāri | ir (līdz 4000 zīmēm); arī bez vērtējuma (kopš 31.12.) | – |
| Ekrānuzņēmumi | ir (6 vienā saglabāšanā, ar atzīmēšanu attēlā) | – |
| Saite ar defektu | daļēji: versijas `bugs` saraksts | saite no konkrēta punkta |
| Atkārtota pārbaude | ir rezultāts „Jāpārbauda atkārtoti”; redz agrāko versiju rezultātu | automātiska atzīmēšana, kad iespēja mainīta |
| Vēsture | glabā (`history[]` katrā punktā privātajā repo) | lapā to nerāda |
| Filtri | statuss, aģents, versija, posms, prioritāte, meklēšana | aprobācijas rezultāts, modulis |
| Daļējas gaitas saglabāšana | ir: katru punktu atsevišķi, melnraksts pārlūkā, „Aprobācija pabeigta” / „Atsākt” | – |

### Statusu atbilstība

| Vienotais statuss | CONTROL šodien |
|---|---|
| Nav pārbaudīts | `none` |
| Aprobācija uzsākta | nav (tuvākais: versijai ir atzīmes, bet nav „pabeigta”) |
| Aprobēts | `ok` |
| Aprobēts ar piezīmēm | nav; `ok` ar komentāru |
| Neizturēja pārbaudi | `fail` |
| Gaida labojumu | nav; versijas lēmums „Vispirms jāizlabo” |
| Gaida atkārtotu aprobāciju | `again` |
| Bloķēts | nav (ir tikai prasību un darbu statusiem) |
| Nav attiecināms, ar pamatojumu | `na`; pamatojums komentārā, nav obligāts |
| (nav sarakstā) | `unclear`, „Neskaidri definēts uzdevums” |

Trūkstošos statusus pievieno P16–P25 darbā; jaunu interaktīvo paneli šajā uzdevumā nebūvē.

## Aprobācijas vēstures saglabāšana (P08)

1. Punktus, rezultātus, komentārus, attēlus, defektus un labojumus nedzēš. Pārrakstot punktu, serveris iepriekšējo ieliek `history[]`.
2. Katrai versijai savs fails `aprobacija/<versija>.json`. Agrāks „darbojas” neattiecas automātiski uz jaunu versiju.
3. Ja apstiprināta iespēja mainīta: vecais ieraksts paliek, jaunajā versijā punkts ar to pašu ID un „Gaida atkārtotu aprobāciju”.
4. Sīks, nesaistīts labojums citus apstiprinājumus neanulē.
5. Automātiska pārbaude, apvienošana un publicēšana nav aprobācija.

**Stāvoklis 30.12.:** privātā repo `main` zarā ir tikai automātiskās pārbaudes dati `aprobacija/0.0.0`; Jāņa atzīmju panelī nav. Zināmie apstiprinājumi (9 prasības un 4 soļi; tās ir dažādas vienības, nesummē) nāk no sarunām; to avoti, datumi, versijas un citāti ir privātajā repo, zarā `claude/project-thread-2y0p9r`, `aprobacija/agrakie-apstiprinajumi.json`. Pierādījumu failu nevienam no tiem nav. Versiju lēmums (`decision`) nav dots nevienai no 14 kārtām A1–A14.

## Defektu izsekojamība (P09)

Ķēde: prasība (`items[].id`) → versija (`ver`) → aprobācijas punkts (`AP-nn`) → defekts (`bugs[].id`) → labojuma darbs (`work[]`, zars) → commit (`releases[]`) → testa versija → atkārtota aprobācija → Jāņa apstiprinājums (`ok`).

[Defektu saraksts](APROBACIJAS_PLANS.md#d-defekti): 27 defekti, no tiem 19 tehniski novērsti un gaida pārbaudi, 1 labojumā, 7 atvērti, 0 Jāņa apstiprināti. Atsevišķa „atlikts ar pamatojumu” nav; K1–K6 labošana pēc plāna ir 11. posmā.

**Papildināts 30.12. vakarā:** 23 defektiem pievienoti soļi AP-84–AP-106, tāpēc tagad ir 106 unikāli soļi (4 darbojas, 7 neattiecas, 95 nav pārbaudīti, no tiem 6 gaida labojumu 11. posmā) un soļa nav tikai B-04. Zemāk un A03 tabulā ir stāvoklis pirms tam.

Kopš 30.12. katram defektam `data.json` ir `items`, `checks`, `fix` un `missing`. Saite uz prasību ir 26 defektiem (B-04 ir testa kļūda), uz labojuma vai brīdinājuma commit 20, uz konkrētu pārbaudes soli `AP-nn` tikai 3 (B-02, B-05, B-06). Pārējiem 23 produkta defektiem konkrēta soļa nav; tos izveido P17. Trūkstošo nedrīkst aizpildīt ar minējumiem.

## Progress (P10)

Skaitļi no `data.json` (atliktās, atceltās un neattiecināmās neskaita; NA idejas procentos neietilpst).

| Rādītājs | Skaits |
|---|---|
| Prasības kopā (bez NA) | 134 |
| no tām aktīvas (bez 4 atliktām un 1 atceltas) | 129 |
| Uzbūvētas | 94 no 129 |
| Automātiski pārbaudītas (imitācija) | 86 no 120 |
| Testa vidē | 73 no 111 |
| Jāņa praktiski apstiprinātas | 9 no 119 |
| Publicētas | 31 no 118 |
| Aprobācijas soļi, unikāli `AP-nn` | 83: 4 darbojas, 7 neattiecas, 72 nav pārbaudīti |
| Atvērti vai nepārbaudīti defekti | 27 (19 gaida pārbaudi, 1 labojumā, 7 atvērti) |
| Neapstiprinātas idejas | 27 |

### Kāpēc bija 119, 118 un 82 (A03, 30.12.)

| Uzskaite | Bija | Ir | Pamatojums |
|---|---|---|---|
| Aprobējamās prasības CONTROL | 119 | 118 + 1 jauna = 119 | 00-05 (izglītības režīms) skaitīja CONTROL, bet ne plāns. Sadaļa ir arhīvā (L7), tāpēc aprobācija tai neattiecas. Pieskaitīta jaunā K-19 (P16–P25) |
| `APR-` punkti aprobācijas plānā | 118 | 119 | tas pats noteikums, ko lieto CONTROL (`na` satur `ok`); izņēmumu vairs nav skriptā |
| Unikālie soļi `AP-nn` | 82 | 83 | AP-12 bija dots divām dažādām pārbaudēm: vingrinājumi un bibliotēka (0.61.0, 0.61.1) un logu skaits (0.62.0). Otrā tagad ir AP-83 |
| Soļu rindas pa versijām | 94 | 95 | 83 unikāli un 12 atkārtojumi (9 ID vairākās versijās) |
| Vēsturiski soļi | – | 7 | AP-69–AP-75: 0.73.0 ceļvedis noraidīts, aizstāts ar 0.74.0 |

No 134 prasībām aprobācijai neattiecas 10 aktīvas (00-01, 00-05, K-02, K-04–K-09, K-13); 5 ir atliktas vai atceltas (00-08, 03-14, 10-02, 12-02, 06-21). Vienu soli vairākās versijās progresā skaita vienreiz. Neviens ieraksts nav dzēsts.

Publiskā versija 0.49.3, testa versija 0.74.0, CONTROL 1.4.0.

### Saskaņošana 30.12.

Novecojušie ieraksti (06-01, 06-04, 06-09–06-14, 06-21, K-12, K-14, W1, W11) salaboti zarā `v2vjrk`, commit `5f4337b`; 06-21 atcelts kā 05-06 dublikāts.

## Paralēlie darbi (P11)

CONTROL `work[]` ir W1–W18 (W17: P14 un A01–A09; W18: P16–P25, nav sākts); rinda „Gaida testa vidi” ir tukša. Saite uz šo mapi panelī ir grupā „Caurviju prasības”; atsevišķo failu adreses W16 tekstā nav klikšķināmas. Aktīvo zaru stāvoklis: [STATUSS](STATUSS.md) un [zaru karte](ZARI.md).

Noteikumi: `data.json` pirms labošanas paņem jaunāko un saglabā caur `node progress/check.cjs`; cita aģenta ierakstus nedzēš un aktīvu darbu nepārņem bez saskaņošanas; kopīgo testa vidi maina tikai ar Jāņa vārdu un pa vienai versijai.
