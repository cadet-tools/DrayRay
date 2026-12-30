# CONTROL aprobācija, vēsture, defekti un progress (P07–P11)

Pārbaudīts 30.12.2026., lasot kodu (`progress/page.js`, `control/aprobacija.mjs`) un datus (`progress/data.json`). Panelis pārlūkā šajā uzdevumā nav darbināts. Panelis nav mainīts. Koda un datu īpašnieks: zars `claude/project-thread-v2vjrk` ([paneļa nodošana](../HANDOFF_CONTROL.md)).

## Kas darbojas un kā trūkst (P07)

| Spēja | Stāvoklis | Trūkst |
|---|---|---|
| Grupēšana pa moduļiem | nav; punktus grupē pa testa versijām | moduļu dalījums ([plāns pa moduļiem](APROBACIJAS_PLANS.md)) |
| Nepārbaudīto saraksts | daļēji: skaits katrai versijai | viens kopējs saraksts, filtrs pēc rezultāta |
| Saite ar versiju | ir | – |
| Komentāri | ir (līdz 4000 zīmēm) | – |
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

**Stāvoklis 30.12.:** privātā repo `main` zarā ir tikai automātiskās pārbaudes dati `aprobacija/0.0.0`; Jāņa atzīmes panelī nav atrastas. Zināmie apstiprinājumi nāk no sarunām un ir ierakstīti `data.json` un prasību reģistrā. Versiju lēmums (`decision`) nav dots nevienai no 14 kārtām A1–A14.

## Defektu izsekojamība (P09)

Ķēde: prasība (`items[].id`) → versija (`ver`) → aprobācijas punkts (`AP-nn`) → defekts (`bugs[].id`) → labojuma darbs (`work[]`, zars) → commit (`releases[]`) → testa versija → atkārtota aprobācija → Jāņa apstiprinājums (`ok`).

[Defektu saraksts](APROBACIJAS_PLANS.md#d-defekti): 27 defekti, no tiem 19 tehniski novērsti un gaida pārbaudi, 1 labojumā, 7 atvērti, 0 Jāņa apstiprināti. Atsevišķa „atlikts ar pamatojumu” nav; K1–K6 labošana pēc plāna ir 11. posmā.

Trūkumi ķēdē: daļai defektu nav saites uz konkrētu prasību vai commit; punktam nav defekta lauka. To nedrīkst aizpildīt ar minējumiem.

## Progress (P10)

Skaitļi no `data.json` (atliktās, atceltās un neattiecināmās neskaita; NA idejas procentos neietilpst).

| Rādītājs | Skaits |
|---|---|
| Apstiprinātas prasības (bez NA) | 133 |
| Uzbūvētas | 93 no 129 |
| Automātiski pārbaudītas (imitācija) | 84 no 120 |
| Testa vidē | 71 no 111 |
| Jāņa praktiski apstiprinātas | 9 no 120 |
| Publicētas | 30 no 118 |
| Aprobācijas soļi `AP-nn` | 82, no tiem „darbojas” 4 |
| Atvērti vai nepārbaudīti defekti | 27 |
| Neapstiprinātas idejas | 27 |

Publiskā versija 0.49.3, testa versija 0.74.0, CONTROL 1.4.0.

### Novecojuši ieraksti `data.json` (jālabo paneļa zarā)

| Ieraksts | Tagad rakstīts | Faktiski |
|---|---|---|
| 06-01 | plānots, nav uzbūvēts | uzbūvēts un testa vidē |
| 06-04 | plānots | vairākas kameras (USB un telefons) uzbūvētas |
| 06-09, 06-10, 06-11 | piezīmes „CI notiek”, „testa vidē nav” | testa vidē (0.74.0 satur) |
| 06-12, 06-13, 06-14 | „Vēl nav sākts” | uzbūvēts 0.71.0 |
| 06-21 | atsevišķa prasība | atkārto 05-06 |
| K-12, K-14 | „gaida repo/atslēgu” u. c. | pieslēgts un uzbūvēts |
| W1 | 0.69.0 | zarā `r9jpnf` testa vidē 0.74.0 |
| W11 | „testing”, testa vidē nav | 0.62.0 ietilpst testa versijā |

## Paralēlie darbi (P11)

CONTROL `work[]` ir 13 ieraksti (W1–W13); rinda „Gaida testa vidi” ir tukša. Trūkst: ceļveža darbs (zars `9p6pwo`, 0.73.0–0.74.0), vingrinājumi vadītāja nodarbībā, šis nodošanas darbs (`bpo023`). Aktīvo zaru stāvoklis: [STATUSS](STATUSS.md) un [zaru karte](ZARI.md).

Noteikumi: `data.json` pirms labošanas paņem jaunāko un saglabā caur `node progress/check.cjs`; cita aģenta ierakstus nedzēš un aktīvu darbu nepārņem bez saskaņošanas; kopīgo testa vidi maina tikai ar Jāņa vārdu un pa vienai versijai.
