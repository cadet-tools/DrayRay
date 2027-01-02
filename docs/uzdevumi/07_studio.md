# 07. DRYRAY Studio

Adrese `#/studio`. Abās vidēs.

## Testa vidē ar 0.83.0 (02.01.2027.; noteicošais)

Pārbaudīts tikai ar imitētu kameru. Gaida īpašnieka aprobāciju; publiski Studio nav.

Pilnais komplekts GitHub uz 0.83.0 (`0b0e2ba`): 188 no 188 grupām, 3501 pārbaude. Pirms tam lokāli uz `4e1195f`: 187 no 188 grupām, 3497 pārbaudes. Neizturēja `valodas.cjs` (tekstu atslēgu nosaukumi); izlabots `a6932f6` un atkārtotas skartās grupas: `valodas.cjs`, `studio.cjs`, `scenariji.cjs` individuali un iestatijumi, visas izturētas. Sākuma stāvoklis pirms darba atsevišķi nav palaists (0.82.0: 181 no 181).

| Punkts | Kas uzbūvēts |
|---|---|
| ST10 | „Atvērt sagatavošanā”: nodarbībā ieliek vingrinājumu, šāvienus, attālumu, pozīcijas un noteikšanu; individuāli atver treniņa sākuma skatu. Pirms sākuma visu var mainīt; sagatavošanā redzams, no kura scenārija, un var to atjaunot vai turpināt bez tā. Drošības apstiprinājums paliek |
| ST11 | Rezultātā, vēsturē, filtrā un CSV scenārijs; scenārija skatā „Rezultāti ar šo scenāriju”. Vēlāks labojums vēsturi nemaina |
| 07-01 | „Izmēģināt bez saglabāšanas” (individuāli): neko neraksta vēsturē un tablo |
| ST02, ST08, 07-09 | Cilne „Iestatījumi”: no dalībnieka loga tikai šis logs, citur kopīgie; kurš līmenis ko nosaka. Ekrānā līdz 1340 px Studio poga ir treniņa iestatījumu galvenē |
| ST01 | Iestatījumu profili un aprīkojuma pārskats (tas, kas sagatavots vai darbojas; NA19 ierīču reģistrs nav sākts) |
| ST13 | Dzēšanas atzīmes un divu ierīču apvienošana scenārijiem un profiliem; Drive pieslēdz Jāņa konts (J2) |
| [Jauktie](15_jauktie_vingrinajumi.md) | Vadītāja nodarbībā: katram dalībniekam savi mērķi vienā logā, punkti pa daļām un kopā |
| ST16 | 6., 7., 11., 13.: `tests/audits/scenariji.cjs`; 14.: pilnais komplekts |

**Pēc 0.83.0 uzbūvēts zarā `claude/project-thread-u4vne5` (testa vidē nav):** izmēģināšana bez saglabāšanas vadītāja nodarbībā. Ieslēdz Studio vai sagatavošanas skatā; vēsturē un tablo neko neraksta. Ja notiek nodarbība ar pieteikšanos, rezultātus saglabā vienmēr; pēc lapas pārlādes izmēģinājums ir izslēgts. Pārbaude: `scenariji.cjs izmeginasana` un skartās blakus grupas izturētas (imitācija); pilnais komplekts pirms izvietošanas.

**Zonu punkti un kodi (L43, īpašnieks 02.01. izvēlējās abus), tajā pašā zarā, testa vidē nav:**

- 07-08: brīvajā treniņā lapai ar zonām rāda punktus pēc zonām (`shooter.sheetFor`, lapu nosaka `targets/sheetWatch.js` pirms sērijas pēc zīmējuma un veida koda). Gredzenu lapai punktu nav, kā līdz šim; brīvo treniņu nesaglabā. Precizitātes sērijām joprojām vajag gredzenu lapu.
- 07-07: logs atpazīst visus 48 kodu komplektus (`BASE_TARGETS`). Vienam cilvēkam reizē līdz 12 mērķiem; 13–48 izvēlē atver atsevišķa poga. Lāzera uztveršanas kods nav mainīts.
- Pārbaude: `mekle.cjs zonas`, `mekle.cjs kodi` (imitēta kamera). Pilnais komplekts kopā ar 0.84.0 (02.01.): 191 no 193 grupām uzreiz, divas pēc pārbaužu labošanas (`saskarne.cjs dalibnieki`: izvēlē tagad 48 mērķi; `scenariji.cjs izmeginasana`: pārbaude sāka sēriju, pirms mērķi atrasti). **Ar īstu kameru un izdrukātu 13.–48. lapu nav pārbaudīts.**

**Nav:** savs „šaut / nešaut” treniņš, pasākumi (trases ir [06. posmā](06_trases.md)), loga kameras un papildu mērķu maiņa Studio (paliek logā, jo vajag kameras attēlu), kameras uztveršanas slīdņi Studio (paliek treniņa iestatījumos; profils tos ietver).

**Aprobācijas soļi** (CONTROL AP-160 līdz AP-164):

1. Scenārijs nodarbībā: Studio atver savu scenāriju, „Atvērt sagatavošanā”, izej posmus, izšauj sēriju. Jānotiek: viss ielikts, rezultātos redzams scenārijs.
2. Scenārijs individuāli un „Izmēģināt bez saglabāšanas”. Jānotiek: pēc izmēģinājuma vēsturē jauna ieraksta nav.
3. Studio no 2. dalībnieka loga: maini „Tvert ap mērķi”. Jānotiek: mainās tikai šis logs.
4. Iestatījumu profils: saglabā, nomaini iestatījumus, ieliec profilu. Jānotiek: iestatījumi atgriežas.
5. Jauktais vadītāja nodarbībā ar diviem dalībniekiem un četrām lapām. Jānotiek: katram punkti pa daļām un kopā.

Jāatkārto: AP-55, AP-121, AP-128, AP-138 un AP-158.

## Stāvoklis 01.01.2027. (0.82.0, pirms tā; zemāk ir vēsture)

**Atbild:** Outland Claude konts ([dalījums, sākumpunkts un kopīgie faili](../nodosana/PARALELA_IZSTRADE.md)). Viss uzbūvētais ir testa vidē, gaida īpašnieka aprobāciju; publiski Studio nav.

| Punkts | Stāvoklis | Kas atlicis |
|---|---|---|
| ST01 | daļēji | iestatījumu profili, aprīkojuma pārskats |
| ST02 | daļēji | režīma konteksts; loga skatā ir tikai vadības lapas; augšējās joslas poga paslēpta ekrānā līdz 1340 px |
| ST03, ST05, ST06, ST07, ST12 | uzbūvēts | aprobācija |
| ST04 | uzbūvēts | jauktie vingrinājumi vadītāja nodarbībā |
| ST08 | daļēji | redzami iestatījumu līmeņi, pārējie loga iestatījumi |
| ST09 | uzbūvēts | druka uz papīra; 13.–48. lapas ar īstu kameru |
| ST10 | nav | poga „Atvērt sagatavošanā” ir izslēgta ar žetonu „Izstrādē”; pirmais darbs, sagatavošanas skatu drīkst mainīt (L39) |
| ST11 | daļēji | `scenarioId` un `scenarioRev` aizpilda tikai jauktie vingrinājumi |
| ST13 | vietējā glabāšana ir | Drive pēc 04-04; vajag dzēšanas atzīmes |
| ST14 | daļēji | planšete, skaidrojumi scenārijiem |
| ST16 | daļēji | kritēriji 6, 7, 11, 13, 14 |
| [Jauktie vingrinājumi](15_jauktie_vingrinajumi.md) | individuāli uzbūvēts | vadītāja nodarbība |
| Sākotnējais uzdevums | daļēji | savs „šaut / nešaut” treniņš, izmēģināšana bez saglabāšanas; trases un pasākumi pēc 06-03 |

## Uzbūvēts (0.60.0; testa vidē kopš 0.61.0)

Mērķu sagatavošana drukai: mērķis, daudzums (līdz 12 katram), sākuma numurs, visa bibliotēka ar izvēlētu daudzumu, līdz 48 stūru kodu komplektiem (`app/src/targets/codes.js`, vienīgais saraksts drukai un uztveršanai). Vadības lapu nepiedāvā, kamēr tā programmā nedarbojas. Kameras atpazīst 1.–4. komplektu; zonu punktus vēl neskaita.

## Darbi
1. Soļi: nosaukums, mērķi, šāvieni un laiks, noteikumi, izmēģināt. Var sākt no gatavā kopijas; gatavos nemaina.
2. Treniņi, trases un pasākumi (trase ar dalībniekiem un rezultātu tabulu, arī ar draugiem).
3. Saglabāt, dublēt, dzēst ar apstiprinājumu, eksportēt un importēt `.dryray.json`; imports nepārraksta. Sinhronizē ar Drive.
4. Izmēģinājuma rezultātus nesaglabā.

## Gatavs, kad
Lietotājs izveido „šaut / nešaut” treniņu un trasi, izpilda, eksportē un importē citā pārlūkā.

---

# Papildinājums 29.12.2026.: scenāriju un konfigurāciju vide (ST01–ST16)

Jāņa uzdevums. Tas papildina iepriekš rakstīto, neko neaizstāj: esošās prasības (arī `.dryray.json`, Drive, „izmēģinājuma rezultātus nesaglabā”, treniņi, trases, pasākumi) paliek spēkā. Studio ir viens; otru neveido. Pilnais teksts: [07_studio_ST_uzdevums.md](07_studio_ST_uzdevums.md).

## Stāvoklis uzdevuma saņemšanas brīdī (0.69.0, `r9jpnf` 86d4435)

| Punkts | Stāvoklis | Kas ir, kas trūkst |
|---|---|---|
| ST01 Struktūra | Daļēji | Ir sadaļas „Mērķi” (bibliotēka, druka, priekšskatījums) un „Vadības lapas”. Nav scenāriju, gatavo konfigurāciju, importa/eksporta, profilu, aprīkojuma pārskata |
| ST02 Atvēršana | Daļēji (0.69.0) | Augšējā josla atver kopīgo skatu, dalībnieka loga poga viņa loga skatu; aizverot paliek treniņš. Nenosaka režīmu; loga skatā ir tikai vadības lapas |
| ST03 Scenārija izveide | Jāizdara | |
| ST04 Abi režīmi | Jāizdara, daļēji atkarīgs | Kurš vingrinājums kurā režīmā darbojas, nosaka programma un F02–F04 uzdevums |
| ST05 Saglabāšana | Jāizdara | |
| ST06 Gatavie un savie | Jāizdara | Gatavo konfigurāciju avots ir esošie vingrinājumi (`exercises.js`, `drills/catalog.js`) |
| ST07 Priekšskatījums | Daļēji | Ir tikai drukas lapu priekšskatījums |
| ST08 Iestatījumu līmeņi | Daļēji | Vadības lapu apgabals Studio ir kopīgs; loga iestatījumi paliek logos |
| ST09 Mērķi un druka | Izdarīts (0.60.0; vadības lapas 0.69.0) | `tests/audits/studio.cjs` ar imitāciju; drukā uz papīra un ar īstu kameru nav pārbaudīts |
| ST10 Izmantošana nodarbībā | Jāizdara, atkarīgs | Skar treniņa un nodarbības sagatavošanu, ko šobrīd maina citi darbi |
| ST11 Rezultātu sasaiste | Atkarīgs no F05–F08 | Rezultātu dzinēju Studio neveido; vajag scenārija id un versiju rezultāta ierakstā |
| ST12 Imports un eksports | Jāizdara | `.dryray.json` jau lieto izglītības aktivitātes, tāpēc scenārijam savs `format` lauks |
| ST13 Glabāšana un Drive | Jāizdara (lokāli); Drive atkarīgs no konta moduļa | Jaunus ārējos pakalpojumus neveido |
| ST14 Dizains un palīdzība | Daļēji | LV/EN, dators un telefons; planšete atsevišķi nav pārbaudīta; skaidrojumi tikai vadības lapām |
| ST15 Koordinēšana | Notiek | Kameras un F01–F10: „Saskaņot individuālo un vadītāja režīmu”; uztveršana: tveršanas pavediens |
| ST16 Pārbaudes | Jāizdara | 12. kritēriju jau daļēji sedz `studio.cjs` |

## Secība

1. Scenāriji: datu modelis (`app/src/scenarios/`), savi un gatavie, izveide, saglabāšana, priekšskatījums, imports un eksports, savietojamība (ST01, ST03–ST07, ST12, ST13 lokāli).
2. Scenārija atvēršana sagatavošanas skatā un režīma konteksts (ST02, ST08, ST10), kad F02–F04 un kameru darbi ir apvienoti.
3. Rezultātu sasaiste (ST11) pēc F05–F08.
4. Profili, aprīkojuma pārskats, Drive (ST01, ST13).

Treniņu „šaut / nešaut” veidotājs un trases no sākotnējā uzdevuma ir atsevišķs solis pēc 1.–3.: scenārijs atsaucas uz esošiem vingrinājumiem un jaunu izpildes dzinēju neveido.

## 1. solis: uzbūvēts (testa vidē kopš 0.71.0)

`app/src/scenarios/store.js` (modelis, saglabāšana, imports un eksports, savietojamība), `app/src/studio/scenarios.js` (bibliotēka, redaktors, priekšskatījums). Formāts `dryray-scenario` v1; `id` un `rev` (pieaug, mainoties saturam) ir rezultātu sasaistei (`scenarioId`, `scenarioRev`, ST11).

| Punkts | Stāvoklis pēc 1. soļa |
|---|---|
| ST01 | Daļēji: pievienota sadaļa „Scenāriji” (savi, gatavie, importētie, melnraksts); profilu un aprīkojuma pārskata nav |
| ST03 | Uzbūvēts |
| ST04 | Uzbūvēts savietojamības rādītājs; sesiju un rezultātu daļa atkarīga no F01–F10 |
| ST05, ST06, ST07, ST12 | Uzbūvēts |
| ST10 | Jāizdara; poga „Atvērt sagatavošanā” ar žetonu „Izstrādē” |
| ST13 | Lokāli uzbūvēts; Drive atkarīgs no konta moduļa |
| ST15 | 8 pozīcijas: scenāriji, vadības lapas un mērķu brīdinājums seko programmas limitam (`MAX_POSITIONS`, `config.js`) |
| ST16 | 1.–5., 8.–10., 12. un 15. sedz `tests/audits/studio.cjs` ar imitāciju. 6.–7. daļēji (loga iestatījumus Studio vēl nemaina); 11., 13., 14. vēl ar pilno komplektu |

## Nodošana 30.12.2026. (Studio)

Studio kods ir apvienotajā zarā `claude/project-thread-r9jpnf` (0.74.0, testa vidē); turpini no tā. Zarā `claude/project-thread-pm6k14` atšķirīga koda nav. Publiskajā vidē Studio nav.

**Izdarīts:** mērķu sagatavošana un druka (0.60.0), vadības lapas (0.69.0), scenāriju 1. solis (bibliotēka, priekšskatījums, saglabāšana, imports un eksports) un 8 pozīciju limits (testa vidē no 0.71.0). Iepriekš rakstītais „nav testa vidē” pie 1. soļa vairs nav spēkā.

**Zināmas nepilnības (nav labotas):**
- ~~Scenāriju savietojamība ir novecojusi~~ **Labots 31.12. (0.75.0, testa vidē kopš 0.77.0):** gatavie vingrinājumi un dueļi der abiem režīmiem, duelim nodarbībā vajag divas pozīcijas, trūkstošo mērķu skaits redzams (`sheetsNeeded`). Kopijas, kas agrāk saglabātas kā individuālas, paliek tādas; režīmu maina redaktorā. **Nākamais Studio solis:** ST10, scenārija atvēršana sagatavošanā.
- Augšējās joslas Studio poga ekrānā ≤1340 px ir paslēpta (citādi josla pārlūza). Jāņa prasība, ka Studio atverams no augšējā paneļa, tur nav izpildīta; vajag kompaktu vietu.
- Studio nerāda un nemaina pārējos loga iestatījumus (zonas, lāzers u. c.), lai gan Jānis 29.12. minēja, ka tur visu var salabot.

**Nav izdarīts:** ST10 (atvērt scenāriju sagatavošanā), ST02 un ST08 režīma konteksts, ST11 (rezultātos ielikt `scenarioId` un `scenarioRev` caur `session.setup`; lauki rezultātos jau paredzēti), profili, aprīkojuma pārskats, Drive, trases un pasākumi. Secība augstāk.

**Nav pārbaudīts:** druka uz papīra, īsta kamera, vadības lapas telpā, angļu valodas izstaigāšana scenāriju sadaļā, pilnais ST16 (6., 7., 11., 13., 14.).

**Īpašnieka lēmumi:** atsevišķu, tikai sarunā palikušu Studio lēmumu nav; prasības ir [reģistrā](../DRYRAY_PLANS.md) un [pilnajā uzdevumā](07_studio_ST_uzdevums.md).
