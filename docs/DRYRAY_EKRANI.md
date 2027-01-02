# DRYRAY ekrānu un skatu saraksts (0.45.0 un 0.46.0 dizaina audits, 0.46.1 aprobācija, 0.46.2 apmācība)

## V0.46.2 · Apmācība

Apmācības 1.–4. solī drošība, 5. tests, 6.–8. pozīcijas, 9. fokuss, 10. acis, 11.–12. elpošana, 13. pirksts, 14. slīdnis, 15. komandas, 16. galerija, 17. noslēgums. QR galvenē pilnais logo.

### Codex sākuma inventarizācija · 83667622

Pārbaudes apjoms ir visas zemāk norādītās rindas un to varianti. Atsevišķi uzskaita arī
BOOT pāreju uz sākumu, aizvērtu un atvērtu izvēlni, izstrādātāja režīma izslēgto stāvokli,
vadītāja anketas variantu bez QR un ekrānu ar samazinātu pieejamo augstumu.
Skata atrašanās sarakstā pati par sevi nenozīmē, ka tas pārbaudīts.

| Sākuma atradums | Kā pārbaudīt |
|---|---|
| S05–S10. 860 px režīma četru kolonnu režģi un 680 px divas kolonnas pārraksta vēlāks trīs kolonnu noteikums. Numuru un nosaukumu līdzinājums definēts vairākās vietās. | 768 px un šaurs datora logs, abas valodas |
| S08. Zem anketas kreisās kartītes paliek tukšums, kamēr labajā pusē profila iestatījumi jāmeklē ritinot. | 1366×768, arī ar izslēgtu QR |
| S10–S11. Reģistrācijas un manuālās pievienošanas pogām atšķiras platums un augstums. Garš vārds sadalījumā aizstāts ar daudzpunkti. | Pievienot izdomātu dalībnieku, pārbaudīt arī S07 |
| S14. Vienāda līmeņa darbību pogu malas nesakrīt. W05 aizvēršana šaurā galvenē viena pati pārlec nākamajā rindā. | 390×844 |
| G06–G07. Paziņojumu un vispārīgā apstiprinājuma loga saturs var iziet ārpus zema loga. | Samazināt augstumu un pārbaudīt pēdējās darbības pieejamību |
| X03. 320 px vairākās rindās sadalītu saišu ārējie taisnstūri krustojas. | Pārbaudīt katras teksta rindas robežas, pirms secināt, ka pārklājas teksts |

Kontrolsaraksts saskarnes auditam. Sastādīts no koda (`app/index.html`, `app/src/`), nevis izejot katru skatu; ja atrodi skatu, kura šeit nav, pieraksti.

**Katru rindu pārbauda:** LV un EN; 320, 360, 375, 390, 430, 768, 1024, 1366, 1920 px; telefonā stāvus un guļus. Telefons šeit nozīmē skārienierīci līdz 600 px platumā vai 500 px augstumā (`html.phone`): tur nav vadītāja vides un „Kas trenējas?”.

**Kā tikt pie skata:** `npm start` mapē `app/` un `http://localhost:8000`; bez kameras – demonstrācijas būve (`node demo/build.cjs _site`, imitēta kamera). Dalībnieka, vadītāja un telefona plūsmas ar imitētu starpnieku rāda testi `dalibnieks.cjs`, `pieteiksanas.cjs`, `aprobacija.cjs`, `telefons.cjs`, `savienojums.cjs` (`tests/audits/`).

### V0.46.1 apskatāmie ekrāni

| Skats | Aprobācijas punkti |
|---|---|
| Sākums, valoda un atvērta izvēlne | D04, D15 |
| Pievienošanās ar kodu, QR priekšskatījums un dalības noslēgums | D15, D16, D24 |
| Vadītāja pozīciju kartītes un manuālā dalībnieka dialogs | D18, D25 |
| Kameras logs un paziņojums, iestatījumi telefonā un datorā | D03, D12 |
| Drošības likumi, ilustrācijas, interaktīvais skats, 14 komandas | D05, D06, D07, D10, D11 |
| Drukāšanas lapa un A4 priekšskatījums | D13 |
| Progress un grafiku vērtības izvēle | D14 |

[Statusi un atlikušais](DRYRAY_PLANS.md#jāņa-prasību-reģistrs). Sākotnējais saraksts zemāk saglabāts.

### Audita pārklājums

| Grupa | Pārbaudītie piemēri | Atkārtošana |
|---|---|---|
| G01–G07 | BOOT, neielādēta lietotne, abas galvenes, izvēlnes, kājene, paziņojumi un apstiprināšana | vizualais, platforma, saskarne |
| G08 | Zīme pārbaudīta lokālā testa būvē abās valodās. Izvietotās testa vides zīmes redzamība jāpārbauda pēc atļaujas | cloudflare/build-test.cjs |
| S01–S15 | Lomas, šūnas, vingrinājumi, visi seši soļi, saraksts bez datiem un ar garu vārdu, kļūdaina anketa, aprīkojums, drošība, iestatījumi un izstrādes lapas | vizualais, celi, saskarne |
| T01–T17 | Drošība, kalibrācija, starts, kamera un grafika, dalībnieku logi, pauze, rezultāts, vēsture, analīze, paziņojumi un beigšana | saskarne, telefons, celi, faze2, pieteiksanas, aprobacija |
| W01–W06 | QR, prezentācija, izsaukums, tablo, izstrādātāja cilnes izslēgtā un ieslēgtā režīmā, četras drukas lapas | ekrans, pieteiksanas, vizualais |
| P01–P14, C01–C03 | Kods, reģistrācija, privātums, gaidīšana, apstiprināšana, pozīcijas, mērķis, STOP, rezultāti, iziešana, neaktīva nodarbība, ierīču pāri un saiknes zudums | dalibnieks, pieteiksanas, aprobacija, savienojums, telefons |
| Apmācība | 18 soļi un noslēgums. Iekļautas arī interaktīvās atbildes | vizualais, aprobacija |
| R01–R03, K01–K03, X01–X07 | Vēsture, grafiki, atkārtošana, konts, privātums, palīdzība, informatīvās lapas un savienošana | vizualais, konta, celi, platforma |
| E01–E04 | Šūnas, visas sešas uzdevumu saimes, bibliotēka, redaktors | izglitiba, biblioteka |

Tabula norāda, kur atrast pārbaudes. Ne katram pārejas stāvoklim ir atsevišķs
attēls visos izmēros. Piemēram, kameras kļūdu, pieslēgšanās un gaidīšanas plūsmas
izspēlē ar imitāciju noteiktos izmēros. Nav praktiski apstiprināta īsta telefona
tastatūra, fiziskas ierīces, drukāšana uz papīra vai reāls otrais monitors.

## Projektora mērķis (0.59.0)

| ID | Skats | Adrese vai ceļš |
|---|---|---|
| PR1 | Sagatavošana: logs, kalibrēšana, spēle, rezultātu tabula | `#/projektors` (tikai datorā izvēlnē) |
| PR2 | Projektora logs: BOOT, kalibrēšanas ekrāni, lāzera pārbaude, spēle, uzvarētājs | `projector.html` |

## 1. Kopējie elementi

| ID | Elements | Kur kodā |
|---|---|---|
| G01 | BOOT animācija (tikai sākuma adresē) | `#intro`, `shell/shell.js` |
| G02 | „Programma neielādējās” | `#boot` |
| G03 | Galvene: sākumlapas un iekšlapas variants | `#appbar` |
| G04 | Sānu izvēlne: individuālā, vadītāja, telefona | `#navDlg`, `shell/shell.js` |
| G05 | Kājene (CADET.LV logo, DRYRAY, versija, privātums; viena rinda) | `#foot` |
| G06 | Paziņojumi (toast) | `#toasts`, `ui.js` |
| G07 | Apstiprinājuma logs | `#confirmDlg` |
| G08 | Testa vides zīme augšā centrā (tikai testa vidē) | `cloudflare/build-test.cjs` |

## 2. Sākums un sagatavošana (dators, planšete)

| ID | Skats | Adrese vai ceļš |
|---|---|---|
| S01 | „Kas trenējas?” | `#/kas`, pirmā atvēršana |
| S02 | Individuālā sākumlapa (šūnas); telefonā ar koda saiti un valodu | `#/` |
| S03 | Vadītāja sākumlapa (šūnas) | `#/` vadītāja vidē |
| S04 | Vingrinājumi un filtri (individuāli un vadītājam) | `#/vingrinajumi` |
| S05 | Nodarbība, 1. posms: Vingrinājums | `#/nodarbiba` |
| S06 | 2. posms: Pozīcijas | turpat |
| S07 | 3. posms: Aprīkojums | turpat |
| S08 | 4. posms: Anketa (arī papildlauki) | turpat |
| S09 | 5. posms: Drošība | turpat |
| S10 | 6. posms: Dalībnieki, kopsavilkums, grupas, rezultātu ekrāna poga | turpat |
| S11 | Dalībnieki (atsevišķa lapa): tukša, ar sarakstu, gaidošie, vecie | `#/dalibnieki` |
| S12 | Aprīkojums: auto un manuāli, web un IR, 1–4 kameras, nav atļaujas, nav kameras | `#/aprikojums` |
| S13 | Drošība (apstiprinājumi) | `#/drosiba` |
| S14 | Iestatījumi | `#/iestatijumi` |
| S15 | Dienas izaicinājums un pamatkurss (kopš 0.76.0; līdz tam lapas „Izstrādē”), duelis | `#/izaicinajums`, `#/pamatkurss`, `#/duelis` |

## 3. Treniņš

| ID | Skats | Piezīme |
|---|---|---|
| T01 | Drošības logs ar animāciju (arī IR variants) | `flow/safety.js` |
| T02 | Kalibrācijas piedāvājums un gaita | `#calibDlg` |
| T03 | Viens dalībnieks: starts | skati „Kamera” un „Grafiskais” |
| T04 | Viens dalībnieks: testa režīms ar punktiem | |
| T05 | Sērija: atskaite, „Šauj”, pauze, kameras kļūda | liels mērķis |
| T06 | Rezultāts: tabula, analīzes poga, atskaņošana, trasējums, grupa, garāmšāvieni | |
| T07 | 2, 3 un 4 dalībnieku logi: gatavs, sērija, pabeigts, kļūda, pilnekrāns | `#shooterGrid` |
| T08 | Loga josla vadītāja nodarbībā: brīva, aicināts, gaida atļauju, pozīcijā, jāatstāj, atvienojies, pazudis mērķis | `flow/lanes.js` |
| T09 | Manuāla dalībnieka pievienošana pozīcijā | `.lane-dlg` |
| T10 | Raundu tabula ar uzvarētāju | `#rounds` |
| T11 | Iestatījumu panelis: Sērija, Kamera, Skaņa, Papildu | `#settingsPanel` |
| T12 | Telefona kameras pievienošana no treniņa | `.phone-dlg` |
| T13 | Kameras (dalībnieka ekrāna) pievienošana | `#boardDlg` |
| T14 | Mērķa palielinājums | `flow/targetSvg.js` |
| T15 | Analīze ar pierādījumiem uz mērķa | `analysis/view.js` |
| T16 | Zvaniņš un paziņojumu saraksts; dalībnieka pievienošanās un iziešanas paziņojums | `flow/notify.js` |
| T17 | Nodarbības beigšana (ikona galvenē un apstiprinājums) | |
| T18 | Trase: staciju kameras, norise, apturēta pārrāvuma dēļ, rezultāts pa stacijām, nodarbības vietas pēc laika | `drills/traseView.js`, `stationPicks.js` |

## 4. Atsevišķi logi

| ID | Skats | Stāvokļi |
|---|---|---|
| W01 | QR pieteikšanās logs | atvērts, slēgts, saraksts |
| W02 | QR logs otram ekrānam | atvērta un slēgta reģistrācija |
| W03 | Rezultātu ekrāna iestatījumu logs | `#resDlg`, bloķēts uznirstošais logs |
| W04 | Rezultātu prezentācijas ekrāns (`results.html`) | pirms rezultātiem, tabula, vairākas lapas, pozīcijas un rinda, izsaukums (viens, vairāki) |
| W05 | Izstrādātāja režīms (`dev.html`) | cilnes: žurnāls, ierīce, krātuve, displejs, programma |
| W06 | Drukas lapas (mērķi) | drukas priekšskatījums, `app/targets/` |

## 5. Dalībnieka telefons (`flow/participant.js`)

| ID | Skats (soļa nosaukums kodā) |
|---|---|
| P01 | Īsā koda ievade (`#/kods`): tukša, nepareizs, gaida, nav tīkla |
| P02 | Anketa (ar papildlaukiem, kļūda, neizdevās nosūtīt), privātuma logs |
| P03 | Sūta; `waiting` reģistrēts; `presence`; `approval-pending`, `approval` |
| P04 | `safety` drošības noteikumi |
| P05 | Apmācība (18 soļi un noslēgums, skat. 7. sadaļu) |
| P06 | `approved`, `queued` (arī pārcelts), `next` |
| P07 | `goto`, `inpos`, `seated` |
| P08 | Sērijas tablo: gatavs, atskaite, notiek, pauze, pabeigta; savs liels mērķis |
| P09 | `leave` „Atstāj pozīciju” |
| P10 | `complete` (ar vēsturi, „Vēlreiz”), `finished` (ar un bez vēstures) |
| P11 | `excluded`, `rejected` |
| P12 | Dalība pabeigta pašam (`done`), „Beigt dalību” apstiprinājums |
| P13 | Nodarbība nav aktīva, nav savienojuma, sinhronizē, beigusies (`gone`) |
| P14 | Pazudis mērķis un nav savienojuma ar mērķi (pār mērķi) |

Augšā pa labi savienojuma statuss visos skatos, kur dalība aktīva.

## 6. Ierīču savienošana (`flow/connect.js`, `flow/boards.js`)

| ID | Skats |
|---|---|
| C01 | Datorā: sākt, gatavo, QR, apstiprinājums, savieno, savienoti telefoni ar nosaukumiem, kļūda, pārtrūcis, nav starpnieka |
| C02 | Telefonā kā kamera: instrukcija, pievienoties, gaida, tiešraide, melnais taupīšanas ekrāns |
| C03 | Telefonā kā mērķa ekrāns: pievienoties, gaida, tablo, pārtrūcis |

## 7. Apmācība (`course/course.js`, `#/apmaciba`, arī P05)

Soļi pēc kārtas: četri drošības likumi (1–4), tests, pozīcijas stāvus, no ceļa, guļus, tēmēšana, dominējošā acs, elpošana, pauze, satvēriens, mēlīte, komandas, trīs kļūdu atpazīšanas gadījumi, noslēgums. Pārbauda arī nepabeigtu un pabeigtu soļa stāvokli un 360×640.

## 8. Rezultāti, vēsture, konts, teksti

| ID | Skats | Adrese |
|---|---|---|
| R01 | „Mans progress”: tukšs, ar datiem, filtri, grafiki | `#/progress` |
| R02 | Vadītāja rezultāti: dalībnieki, labākie, visi | `#/rezultati` |
| R03 | Sērijas skatītājs, salīdzinājums, atskaņošana, dzēšanas apstiprinājums | `flow/history.js` |
| K01 | Pieteikšanās un „Mans konts”: pārskats, licence un izmēģinājumi, beta, dati un sinhronizācija | `#/pieteikties`, `#/konts`, `#/licence`, `#/konts-beta`, `#/konts-dati` |
| K02 | Privātuma iestatījumi (dati, dzēšana) | `#/konts-privatums` |
| K03 | Piekļuves līmeņi | `#/piekluve` |
| X01–X07 | Instrukcija, atbalsts, par rīku, privātuma politika, noteikumi, demonstrācija, savienošana | `#/instrukcija`, `#/atbalsts`, `#/par`, `#/privatums`, `#/noteikumi`, `#/demo`, `#/savienot` |

## 9. Izglītības sadaļa (nav galvenajā navigācijā, paliek strādājoša)

| ID | Skats | Adrese |
|---|---|---|
| E01 | Izglītības šūnas un soļu panelis | `#/izglitiba` |
| E02 | Uzdevumu ekrāni: saskaitīšana, koordinātas, vidējais, reakcija, tests, atmiņa | |
| E03 | Aktivitāšu bibliotēka | `#library` |
| E04 | Redaktors | `#editor` |

## Ārpus šīs versijas

Šie skati ir tikai neapvienotos zaros un 0.45.0 nav: vingrinājumi un dueļi, mērķu bibliotēka, trāpījumi ap mērķi, projektora mērķis, darbs bez interneta. Tos šajā auditā nesakārto ([zaru tabula](DRYRAY_PLANS.md#zari-un-pr)).
