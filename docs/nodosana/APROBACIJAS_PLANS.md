# Aprobācijas plāns

Ģenerēts ar [registri.py](registri.py). Testa versija: **0.91.0**. Aprobāciju atzīmē tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev); šis ir pilnais saraksts, no kā veidot punktus, un pamats P16–P25 režīmam.

Statusi: Nav pārbaudīts, Aprobācija uzsākta, Aprobēts, Aprobēts ar piezīmēm, Neizturēja pārbaudi, Gaida labojumu, Gaida atkārtotu aprobāciju, Bloķēts, Nav attiecināms (ar pamatojumu). Automātiska pārbaude nav aprobācija. Agrāks apstiprinājums neattiecas automātiski uz jaunu versiju: ja iespēja mainīta, statusu maina uz „Gaida atkārtotu aprobāciju” un veco ierakstu patur; nesaistīts labojums aprobāciju neanulē.

**Kopējais pieņemšanas kritērijs** katram punktam: ar īstu ierīci darbība notiek, kā aprakstīts prasībā, latviski un angliski, bez dizaina defektiem datorā (1366×768) un telefonā (390×844). Šaurāks kritērijs, ja tāds ir, rakstīts posma uzdevumā.

## Īsais saraksts: atlikusī 1.0 aprobācija

Soļi, kuriem CONTROL reģistrā vēl nav tava „strādā”: **196 no 200**. Panelī saglabātās atzīmes ir noteicošās; vienkāršāk iet pa grupām, katrai sagatavojot vajadzīgo vienu reizi.

**Automātiski pārbaudīts** nozīmē: programma ar imitētu kameru, lāzeru, telefonu vai Google dara gaidīto. **Praktiskā pārbaude** katram solim vajadzīga tik un tā; automātiskā to neaizstāj.

| Kas vajadzīgs pārbaudei | Soļi | No tiem automātiski pārbaudīti | AP numuri |
|---|---|---|---|
| Pietiek ar datoru, pārlūku un vienu kameru | 51 | 51 | AP-03, AP-04, AP-06, AP-21, AP-25, AP-36, AP-39, AP-40, AP-41, AP-48, AP-50, AP-55, AP-56, AP-76, AP-77, AP-78, AP-80, AP-81, AP-82, AP-84, AP-86, AP-87, AP-88, AP-94, AP-107, AP-108, AP-109, AP-110, AP-111, AP-112, AP-113, AP-114, AP-117, AP-121, AP-122, AP-123, AP-124, AP-126, AP-128, AP-129, AP-130, AP-131, AP-132, AP-134, AP-135, AP-136, AP-138, AP-148, AP-162, AP-163, AP-168 |
| Google konti, Drive, licences, ADMIN (īsts Google konts, dažiem soļiem divi) | 34 | 30 | AP-165, AP-166, AP-167, AP-169, AP-170, AP-171, AP-172, AP-173, AP-182, AP-183, AP-184, AP-185, AP-186, AP-187, AP-188, AP-189, AP-190, AP-191, AP-192, AP-193, AP-194, AP-195, AP-196, AP-197, AP-198, AP-199, AP-200, AP-201, AP-202, AP-203, AP-204, AP-205, AP-206, AP-207 |
| Lāzers un izdrukāti mērķi | 67 | 67 | AP-05, AP-07, AP-09, AP-12, AP-13, AP-24, AP-33, AP-34, AP-35, AP-37, AP-38, AP-42, AP-43, AP-44, AP-45, AP-46, AP-47, AP-51, AP-52, AP-53, AP-54, AP-57, AP-59, AP-63, AP-64, AP-65, AP-66, AP-92, AP-93, AP-96, AP-101, AP-115, AP-116, AP-119, AP-120, AP-125, AP-127, AP-137, AP-139, AP-140, AP-142, AP-143, AP-144, AP-145, AP-146, AP-147, AP-149, AP-150, AP-151, AP-152, AP-153, AP-154, AP-155, AP-156, AP-157, AP-158, AP-159, AP-160, AP-161, AP-164, AP-174, AP-176, AP-177, AP-178, AP-179, AP-180, AP-181 |
| Telefoni un dalībnieki | 23 | 22 | AP-08, AP-10, AP-15, AP-23, AP-28, AP-49, AP-58, AP-62, AP-67, AP-68, AP-79, AP-85, AP-89, AP-90, AP-91, AP-95, AP-97, AP-105, AP-106, AP-118, AP-133, AP-141, AP-175 |
| Vairākas kameras | 14 | 14 | AP-11, AP-17, AP-18, AP-19, AP-20, AP-22, AP-26, AP-27, AP-29, AP-30, AP-31, AP-32, AP-61, AP-83 |
| IR aprīkojums vai projektors | 1 | 1 | AP-60 |
| Vēl nepārbaudi: gaida uztveršanas labojumus (11. posms) | 6 | – | AP-98, AP-99, AP-100, AP-102, AP-103, AP-104 |

### Prioritātes

Lāzera soļus ieteicams pārbaudīt vienreiz, pēc uztveršanas labojumiem ([secība](PLANS_1_0.md#darbu-secība)). Tie paši soļi pēc svarīguma. Iekavās aiz soļa ir tie, kurus pārbauda tajā pašā reizē; katram atzīmi liek atsevišķi. **Pēc 0.92.0** nozīmē: šos ekrānus nākamā versija maina, tāpēc tagad tos pārbaudīt nav vērts.

**1. prioritāte: bez šī nepublicē (62 soļi)**

| Kas vajadzīgs | Tagad | Pēc 0.92.0 ielikšanas |
|---|---|---|
| Pietiek ar datoru, pārlūku un vienu kameru | AP-108 Visa saskarne latviski un angliski; AP-111 Drošības logs pirms treniņa; AP-117 Tveršanas slēdzis katra dalībnieka logā; AP-121 Iemesls pie neaktīvas pogas „Uz treniņu”; AP-168 Atvēršana bez interneta | AP-113 Kājene un privātuma politika; AP-124 Konts, dati un privātums; AP-126 Dalībnieku grupas un salīdzinājums |
| Google konti, Drive, licences, ADMIN (īsts Google konts, dažiem soļiem divi) | AP-205 Ieeja ADMIN ar Access un autentifikatoru (+ AP-193, AP-204, AP-206) | AP-165 Pieteikšanās ar Google (+ AP-170, AP-182, AP-187, AP-199); AP-166 Sinhronizācija divās ierīcēs; AP-167 Dalībnieku datu parole; AP-171 DRYRAY ADMIN un jauns kods (+ AP-172, AP-190); AP-173 Beta licence, atsaukšana un filtrs (+ AP-186, AP-191, AP-198); AP-183 Beta nosacījumi pirms aktivizēšanas; AP-184 Anketas izveide un obligātā anketa; AP-185 Iesāktu nodarbību neaptur; anketa bez interneta; AP-188 Divi izmēģinājumi, trešais neatļauts (+ AP-169, AP-197, AP-200); AP-189 Licence no lietotāju saraksta; AP-192 Licencēts darbs bez interneta; AP-195 Licences termiņu veidi; AP-196 Licence pēc e-pasta pirms reģistrācijas; AP-201 Vēsture ir tikai savam kontam; AP-202 Bez licences vēsturi neglabā; AP-207 Parastos lietotājus tas neskar |
| Lāzers un izdrukāti mērķi | AP-05 Vienai personai vairāki mērķi; AP-12 Vingrinājumi, dueļi un mērķu bibliotēka; AP-24 Viena kamera strādā kā 0.61.1 (tveršana, punkti, tuvināšana); AP-63 Nodarbībā izvēlies vingrinājumu un sāc ar diviem dalībniekiem pozīcijās: rezultāts ar vārdiem redzams vēsturē un tablo; AP-92 Viena kamera: katram dalībniekam automātiski savs mērķis; AP-93 Diviem dalībniekiem nekad nav viens mērķis un vieni rezultāti; AP-101 Auto kalibrācija ar īstu aprīkojumu; AP-116 Tveršana ap mērķi individuālajā treniņā; AP-119 Trāpījuma neieskaitīšana un sērijas atskaņošana; AP-120 „Turpināt” pozīcijā un milimetri analīzē; AP-143 Vingrinājums pieņem tikai savu mērķa lapu; AP-145 Vadības lapa ar īstu lāzeru; AP-160 Studio scenārijs nodarbībā | AP-115 Publiskā vide ar īstu kameru (publicējot); AP-125 Sēriju vēsture, grafiki un CSV |
| Telefoni un dalībnieki | AP-08 Telefona kadru skaita rādītājs un brīdinājums; AP-89 „Pievienoties nodarbībai” sākumekrānā; AP-90 Vienots QR skeneris ar sarkano līniju; AP-91 „Atjaunot savienojumu” datorā un telefonā; AP-105 Vairāki pieslēgti telefoni šaurā ekrānā neiziet ārpus rāmja; AP-118 Pilna nodarbība ar rindu; AP-175 Trase ar trim stacijām | – |

**2. prioritāte: pirms 1.0 pilnas aprobācijas (95 soļi)**

| Kas vajadzīgs | Tagad | Pēc 0.92.0 ielikšanas |
|---|---|---|
| Pietiek ar datoru, pārlūku un vienu kameru | AP-03 Zonas rokturi un laukumi testa režīmā; AP-04 Poga «pietuvināt mērķi / pilns skats»; AP-06 Tuvināšana ar «nemainīt loga izmēru»; poga loga augšējā rindā; AP-48 Dalībnieku, kas tālāk nepiedalās, var noņemt no pozīcijas (loga joslā un pozīciju sarakstā), ar apstiprinājumu; AP-56 Kamēr logā tver ap mērķi, poga „Netvert ap” to izslēdz šim logam (0.66.2); AP-76 „?” augšā atver ceļvedi jebkurā sadaļā; AP-77 Lauks „Ko gribi izdarīt?” atrod scenāriju; AP-78 „Vadi mani” apliek gredzenu īstajai pogai un pēc nospiešanas rāda nākamo; AP-84 Sēriju un piegājienu skaitu var mainīt pie pozīcijām; AP-86 Komandai „Pie mērķiem!” ir skaidrojums; AP-87 Komandai „Uz sagatavošanās / izejas līniju soļos marš!” ir skaidrojums; AP-88 Mēlītes nospiediena vingrinājums kustas pareizi; AP-107 Pauze vienam un visiem; AP-109 Iestatījumi paliek pēc pārlādes; AP-112 Izvēle „Kamera / Grafiskais”; AP-122 Rezultātu ekrāns otram monitoram; AP-128 Studio scenāriju bibliotēka; AP-134 Ceļvedis neizlaiž drošības laukus; AP-135 Ceļvedis izskaidro dalībnieku iestatījumus; AP-138 Studio gatavie scenāriji vadītāja nodarbībai; AP-162 Studio no dalībnieka loga maina tikai šo logu; AP-163 Iestatījumu profils | AP-110 Sākuma ekrāns un izvēlne atver visas sadaļas |
| Lāzers un izdrukāti mērķi | AP-07 Katram sava lāzera krāsa; AP-09 Kameras skata spoguļošana; AP-13 Studio: mērķu sagatavošana un druka uz papīra; AP-33 Vienā kamerā blakus mērķi vairs neredz: pēc 10 s atskaites tveršanas lauks paņem arī tā daļu (+ AP-34, AP-37, AP-38, AP-44, AP-45, AP-46, AP-47); AP-43 Sērijas laikā tā loga mērķi paņemt nevar; AP-51 Ar ieslēgtu „Tvert ap” šāviens pa vadības lapu dalībniekam neskaitās; laukā ap lapu redzams izgriezums; AP-52 Katra loga lodziņā redzama vadības lapa; to var pārvilkt, un vieta saglabājas; AP-53 Studio var izdrukāt universālo un atsevišķās lapas un izvēlēties darbības apgabalu; AP-54 Atsevišķā lapa sāk, aptur un notīra tikai sava dalībnieka sēriju, universālā visiem; AP-57 Šauj pa diviem mērķiem: vēsturē un CSV redzams dalījums pa mērķiem, pēc pārlādes saglabājas; AP-64 Rindā sērija ir ieskaitīta; „Atpakaļ pie pozīcijām” atbrīvo tās un aicina nākamos; AP-65 Duelis starp diviem dalībniekiem pozīcijās; AP-66 Vingrinājums ar 3 mērķiem (katra logā jāizvēlas 3 mērķi); AP-96 Aizņemtu mērķi ar roku nevar piešķirt otram dalībniekam; AP-127 Visas mērķu bibliotēkas druka; AP-137 Progresa līkne; AP-140 Pamatkurss un tā teksti; AP-142 Pilns rezultāts pēc katra vingrinājuma; AP-144 „Atmiņa” un „Ķīlnieks”: iekrāsotās vietas; AP-146 Balss: programma dzird „Uguni!” un „Stop!” (+ AP-147, AP-156, AP-157); AP-149 Kameras un mērķa brīdinājumu kartītes; AP-150 „Nav īstais mērķis” un aizsegti stūri; AP-151 Vairāki mērķi vienai personai; AP-152 Pazudis mērķis: programma meklē citu; AP-153 Mērķa maiņa sērijas laikā; AP-154 Vadības lapa: divi vai viens trāpījums un visi vingrinājumi; AP-155 Lapas ar vienu numuru un jaunais lapas kods; AP-158 Jaukts vingrinājums Studio; AP-159 Vadības lapa un trāpījumu punkti lielajā skatā; AP-161 Scenārijs individuāli un izmēģināšana bez saglabāšanas; AP-164 Jauktais vingrinājums nodarbībā; AP-174 Trases izveide Studio; AP-176 Trases kļūdas un sods; AP-177 Kamera pazūd trases vidū; AP-178 Trase vadītāja nodarbībā; AP-179 Izmēģināšana bez saglabāšanas nodarbībā; AP-180 Punkti pa zonām brīvajā treniņā; AP-181 Lapas ar numuriem 13–48 | – |
| Telefoni un dalībnieki | AP-23 Telefona skatā logi viens zem otra, pogas netraucē; AP-49 Noņemtā dalībnieka telefons rāda to pašu, ko visu izpildījušam; AP-58 Dalībnieka telefonā redzams viņa dalījums pa mērķiem; AP-62 Telefona kameru var pārslēgt uz priekšējo vai aizmugurējo; AP-67 Zonu lapas vingrinājums: dalībnieka telefonā redzama tā pati lapa; AP-68 Dalībnieks atvienojas kārtas laikā: kārta apstājas; AP-79 Kartīte neaizsedz spiežamo pogu ne datorā, ne telefonā; AP-85 Telefona un datora kamera neņem vienu un to pašu mērķi; AP-95 Pirms „Esmu pozīcijā” dalībnieks nesaņem ziņas par mērķi; AP-97 QR skeneris pēc dalības beigām; AP-141 Rezultātu pārskats PDF failā | – |
| Vairākas kameras | AP-11 Vairākas kameras vienai personai, līdz 12 mērķiem; AP-18 Kamera aiz stūra: viena sērija uz abiem mērķiem, trāpījumi pie pareizā mērķa; AP-19 Lielais laukums sadalās pa kamerām; „Uz lielo laukumu” un „Rādīt visas”; AP-26 „+ Pievienot kameru” dalībnieka logā pievieno USB kameru ar savu mērķi (+ AP-17, AP-22, AP-27); AP-29 Šāvieni no visām dalībnieka kamerām krājas vienā sērijā, tabulā redz mērķi; AP-30 Pieskaroties mazajam attēlam, to parāda visā logā; vēlreiz atpakaļ; AP-31 „Sākt visiem” ar vairākiem dalībniekiem, kamēr vienam ir vairākas kameras; AP-61 Papildu kamera ar diviem mērķiem; AP-83 Cik logu var salikt ar savām kamerām un telefoniem (robeža 12) | – |
| IR aprīkojums vai projektors | AP-60 Vienā treniņā divas dažāda veida kameras | – |

**3. prioritāte: ērtības un iekšējie rīki, publicēšanu netur (32 soļi)**

| Kas vajadzīgs | Tagad | Pēc 0.92.0 ielikšanas |
|---|---|---|
| Pietiek ar datoru, pārlūku un vienu kameru | AP-21 Sānu paneļa platuma maiņa ar rokturi datorā; AP-36 Loga iestatījumos „Ja blakus mērķi neredz” (paplašināt vai nemainīt) un sekundes 3–60; AP-39 Šaurā dalībnieka logā pogas ir pa visu platumu ar nosaukumiem; platā ekrānā kā bija (+ AP-25, AP-40, AP-41); AP-55 Loga iestatījumos poga „Vadības lapas” atver Studio; ekrānā līdz 1340 px augšējā joslā Studio pogas nav; AP-80 „Paslēpt”, „Atpakaļ”, „Izlaist” un × strādā; AP-81 Progress un iesāktais solis paliek pēc pārlādes; AP-82 Teksti ir saprotami latviski un angliski; AP-94 Paziņojumu logs aizveras, uzspiežot ārpus tā; AP-114 Testa vide ar piekļuves frāzi; AP-123 Izstrādātāja režīms ar žurnālu; AP-129 CONTROL sadaļas un atzīmes; AP-130 CONTROL tēma un teksta izmērs; AP-131 Kļūdas atzīmēšana uz attēla; AP-132 Piezīmes no Claude saziņas; AP-136 Ceļveža kartītes ir bez tukšiem robiem | – |
| Google konti, Drive, licences, ADMIN (īsts Google konts, dažiem soļiem divi) | – | AP-203 Vides žetons pie logo |
| Lāzers un izdrukāti mērķi | AP-35 Atskaite un skaidrojums ir lauka vidū un parādās tikai šajā situācijā; AP-42 Mērķi no cita loga var pārlikt uz savu: logi samainās, un atrastam mērķim redzams, kurā logā tas ir; AP-59 5–8 pozīcijas ar izdrukātiem mērķiem Nr. 5–8 un īstu kameru; paskaties, vai dators tiek līdzi; AP-139 Dienas izaicinājums | – |
| Telefoni un dalībnieki | AP-10 «?» skaidrojumi; AP-15 Progresa lapa telefonā un datorā; AP-28 Telefons kā papildu kamera; AP-106 Pamācības izskats; AP-133 Aprobācijas režīms | – |
| Vairākas kameras | AP-20 Rokturi starp logiem datorā; dubultklikšķis atjauno vienādus (+ AP-50, AP-148); AP-32 Pēc lapas pārlādes papildu kameras pievienojas pašas | – |

**Novecojuši:** AP-194 Sākšana no nulles (Vienreizēja pārbaude pēc migrācijas 0005; kopš tam serverī ir jauni dati). Rezultāts nav mainīts; par „nav attiecināms” izlemj īpašnieks.

**Vēl nav uzbūvēts, tāpēc soļu nav** (arī tas vajadzīgs līdz 1.0):

- 02-05 Pilna šāviena cikla animācija (ceļš līdz šāvienam)
- 03-14 Darbs bez interneta (03.f), QR abos virzienos
- 04-06 Vēsturi saglabāt Google kontā (arī dalībniekam) (uzbūvēts pa daļām)
- 06-02 Vairākas kameras individuālajā un vadītāja režīmā, vingrinājumi pa kamerām (uzbūvēts pa daļām)
- 09-02 Nodarbība ar visiem uzdevumu veidiem, dueļiem un trasēm
- 09-04 Dalībnieka QR uz savu pārskatu ar «Saglabāt sev»
- 10-02 Cenas un licences veids (tavs lēmums)
- 10-13 D1 ikdienas rezerves kopijas atsevišķi, atjaunošanas pārbaude un statuss ADMIN
- 10-14 Demonstrācija bez konta ar izdomātiem datiem
- 10-15 Beta testētāji testa vidē pieslēdzas ar Google, ne kopīgo frāzi
- 12-01 Privāts repozitorijs un domēns dryray.lv (pieejamība jāpārbauda)
- 12-02 Juridiskā persona, rekvizīti un juridiskā pārbaude
- 12-03 Sākumlapa, privātuma politika, pārdošanas noteikumi

## A. Pa prasībām un moduļiem

Punkta ID ir `APR-` + prasības ID. Komentārs, pierādījumi un datums tukši, kamēr Jānis nav pārbaudījis.

| ID | Prasība un pārbaudes mērķis | Sadaļa | Versija | Ierīces | Automātiski | Aprobācija | Atkārtot? | Defekti | Komentārs / pierādījums |
|---|---|---|---|---|---|---|---|---|---|
| APR-00-02 | Pamatversija D3 sakārtota (0.13.0); pauze un iestatījumu saglabāšana atjaunota | Pārņemšana un pamats | 0.13.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-00-03 | Jaunā saskarne ar šūnām, LV un EN (0.14.0) | Pārņemšana un pamats | 0.14.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-00-04 | Stabilitāte, automātiskie testi, instrukcijas, licenču uzskaite (0.15.0) | Pārņemšana un pamats | 0.15.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-00-06 | Produkta platforma (0.18.0) | Pārņemšana un pamats | 0.18.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-00-07 | Spoguļošana: kameras attēls apgriezts pa kreisi un pa labi | Pārņemšana un pamats | 0.55.1 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-01-01 | Uztveršanas dzinējs atdalīts, uzvedība nemainīta (0.19.0) | Dzinēja atdalīšana | 0.19.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-02-01 | Jaunā saskarne, DRYRAY nosaukums, drošības animācijas (0.20.0–0.20.1) | Lietotāja ceļš, DRYRAY nosaukums, drošība | 0.20.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | B-14, B-19, B-23 | – |
| APR-02-02 | Kameras skats treniņā, izvēle «Kamera / Grafiskais», BOOT, telefona labojumi (0.21.1–0.21.3) | Lietotāja ceļš, DRYRAY nosaukums, drošība | 0.21.1 | iPhone un Android + dators | jā | Nav pārbaudīts | – | – | – |
| APR-02-03 | Jauna kājene, informācija par rīku, privātuma politika | Lietotāja ceļš, DRYRAY nosaukums, drošība | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-02-04 | Codex dizaina audits un sakārtošana (0.46.x) | Lietotāja ceļš, DRYRAY nosaukums, drošība | 0.46.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | B-03 | – |
| APR-02-05 | Pilna šāviena cikla animācija (ceļš līdz šāvienam) | Lietotāja ceļš, DRYRAY nosaukums, drošība | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
| APR-02-06 | Šāvienu animācija un analīze vadītāja grupas skatā | Lietotāja ceļš, DRYRAY nosaukums, drošība | 0.43.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-CF-01 | Cloudflare testa vide ar frāzi un publiskā vide (0.20.2) | Testa un publiskā vide | 0.20.2 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-CF-02 | Ātrais ceļš sīkiem labojumiem testa vidē | Testa un publiskā vide | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-CF-03 | Publiskā vide darbojas pa īstam, ar īstu kameru (nevis demonstrācija) | Testa un publiskā vide | 0.49.3 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-T-01 | Auto kalibrācija, mērķa kustības paziņojums, sarkanais lāzers uz gaiša fona (0.21.4–0.21.6) | Uztveršana un tveršana | 0.21.4 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-T-02 | Viena kamera ņem vairākus mērķus | Uztveršana un tveršana | – | dators, web kamera (Logi C270), sarkans lāzers | jā | Aprobēts | jā, pašreizējā versijā | – | 12-25 |
| APR-T-03 | Tvert trāpījumus ap mērķi, slēdzis «Tvert / Netvert» (0.50.0) | Uztveršana un tveršana | 0.50.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Aprobēts | jā, pašreizējā versijā | – | 12-24 Tava ziņa 28.12.: darbojas tavā pārbaudē (visticamāk 0.51.0) |
| APR-T-04 | Tveršanas slēdzis katra dalībnieka logā, kopējais paliek (0.51.0) | Uztveršana un tveršana | 0.51.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-T-05 | Zonas stūrus velk brīvā formā (0.51.0) | Uztveršana un tveršana | 0.51.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-T-06 | Vairāki izslēgti laukumi, kuros trāpījumus neskaita (0.51.0) | Uztveršana un tveršana | 0.51.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Aprobēts | jā, pašreizējā versijā | – | 12-28 Tava ziņa 28.12.: darbojas tavā pārbaudē (visticamāk 0.51.0) |
| APR-T-07 | Poga «pietuvināt mērķi / pilns skats» (0.51.0) | Uztveršana un tveršana | 0.51.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-T-08 | Tveršanas iespējas arī individuālajā treniņā (0.51.0–0.52.0) | Uztveršana un tveršana | 0.51.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-T-09 | Vienai personai vairāki mērķi vienas kameras attēlā; sērija kopīga vai katrā mērķī (0.52.0) | Uztveršana un tveršana | 0.52.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-T-10 | Tuvināšana mērķa logā (0.55.0) | Uztveršana un tveršana | 0.55.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-T-11 | Katram dalībniekam sava lāzera krāsa un savs netveršanas lauks; vēlāk IR filtri un citas kameras | Uztveršana un tveršana | 0.55.0 | global shutter + IR lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-T-12 | Telefona kadru skaita rādītājs un brīdinājums | Uztveršana un tveršana | 0.55.0 | iPhone un Android + dators | jā | Nav pārbaudīts | – | B-02 | – |
| APR-T-13 | Telefons īsi glabā trāpījumus, līdz dators apstiprina | Uztveršana un tveršana | vēl nav uzbūvēts | iPhone un Android + dators | – | Nav pārbaudīts | – | B-02 | – |
| APR-T-14 | Tuvināšanas lodziņā izvēle «nemainīt loga izmēru, mainīt skatu» | Uztveršana un tveršana | – | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-T-15 | 10 sekunžu atskaite tveršanas laukumam | Uztveršana un tveršana | 0.65.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | B-05 | – |
| APR-T-16 | Tuvināšanas poga loga augšējā pogu rindā, nevis kameras attēla vidū | Uztveršana un tveršana | 0.61.1 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-03-01 | Telefons kā datora kamera, arī mobilajos datos; vairāki telefoni (0.27.0) | Savienojums, dalībnieku telefoni un nodarbības gaita | 0.27.0 | iPhone un Android + dators | jā | Aprobēts | jā, pašreizējā versijā | B-01, B-02 | 12-24 |
| APR-03-02 | Dalībnieka telefons ar savu mērķi (0.28.0) | Savienojums, dalībnieku telefoni un nodarbības gaita | 0.28.0 | iPhone un Android + dators | jā | Aprobēts | jā, pašreizējā versijā | – | 12-24 Apstiprināji 27.12.: «funkcija arī darbojas» |
| APR-03-03 | QR skeneris un savienojumi ar īstām ierīcēm (0.47.0) | Savienojums, dalībnieku telefoni un nodarbības gaita | 0.47.0 | dators un telefons, Chrome un Safari | jā | Aprobēts | jā, pašreizējā versijā | – | 12-27 |
| APR-03-04 | Pieteikšanās anketa sūta datus vadītājam | Savienojums, dalībnieku telefoni un nodarbības gaita | – | dators un telefons, Chrome un Safari | jā | Aprobēts | jā, pašreizējā versijā | B-16, B-17 | 12-27 Apstiprināta tikai anketa |
| APR-03-05 | Nodarbības gaita: rinda, izloze, «Esmu pozīcijā», «UGUNI», paziņojumu zvaniņš, vēsture telefonā | Savienojums, dalībnieku telefoni un nodarbības gaita | – | iPhone un Android + dators | jā | Nav pārbaudīts | – | – | – |
| APR-03-06 | 34 aprobācijas punkti (25.12.) un 29 punkti (26.12.) | Savienojums, dalībnieku telefoni un nodarbības gaita | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-03-07 | Apmācība pirms pozīcijas un kļūdu analīze | Savienojums, dalībnieku telefoni un nodarbības gaita | – | dators un telefons, Chrome un Safari | jā | Aprobēts | jā, pašreizējā versijā | – | 12-25 Apstiprināji Codex apmācības sadaļu; kļūdu analīzi atsevišķi nē |
| APR-03-08 | 14 funkcionālie punkti F01–F24 no V0.46.0 (0.47.0) | Savienojums, dalībnieku telefoni un nodarbības gaita | 0.46.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | F01, F02, F08, F09, F11, F15, F16, F17, F19, F20, F21, F22, F23, F24 | – |
| APR-03-09 | Kļūdaina trāpījuma neieskaitīšana (B06) un atskaņošana dalībniekam (B09) | Savienojums, dalībnieku telefoni un nodarbības gaita | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-03-10 | «Turpināt» pozīcijā, pogas vienā rindā, milimetri analīzē (0.49.0) | Savienojums, dalībnieku telefoni un nodarbības gaita | 0.49.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-03-11 | Iemesls pie neaktīvas pogas «Uz treniņu» (0.49.1–0.49.2) | Savienojums, dalībnieku telefoni un nodarbības gaita | 0.49.1 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-03-12 | Rezultātu un rindas ekrāns otram displejam vai projektoram | Savienojums, dalībnieku telefoni un nodarbības gaita | – | projektors, sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-03-13 | Izstrādātāja režīms ar darbību žurnālu | Savienojums, dalībnieku telefoni un nodarbības gaita | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-03-14 | Darbs bez interneta (03.f), QR abos virzienos | Savienojums, dalībnieku telefoni un nodarbības gaita | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
| APR-03-15 | Lapa atveras bez interneta, un tajā strādā mērķa atrašana un lāzera uztveršana | Savienojums, dalībnieku telefoni un nodarbības gaita | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-04-01 | Konta, datu un privātuma pamati (0.21.0) | Google konts un sinhronizācija | 0.21.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-04-02 | Sēriju vēsture ierīcē, grafiki, analīze, grupas, CSV eksports, bez limita (0.22.0–0.24.1) | Google konts un sinhronizācija | 0.22.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | B-15, B-18 | – |
| APR-04-03 | Google pieslēgšanās klients tavā kontā | Google konts un sinhronizācija | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-04-04 | Pieslēgšanās ar Google un sinhronizācija ar Drive | Google konts un sinhronizācija | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-04-05 | Progresa līkne, datu lejupielāde un dzēšana | Google konts un sinhronizācija | 0.75.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-04-06 | Vēsturi saglabāt Google kontā (arī dalībniekam) | Google konts un sinhronizācija | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
| APR-04-08 | Vadītāja nodarbību dati ar dalībnieku vārdiem sinhronizējas starp viņa ierīcēm caur Google Drive | Google konts un sinhronizācija | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | B-20, B-21, B-22 | – |
| APR-05-01 | Individuālie veidi un seši dueļi | Vingrinājumi, dueļi, mērķi, projektors | 0.57.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-05-02 | Taktiskie vingrinājumi ar laiku un signālu | Vingrinājumi, dueļi, mērķi, projektors | 0.57.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-05-03 | Jauni mērķi: silueti, ķīlnieks, galva, figūras ar cipariem, punkti 1–10, sektoru disks, vadības lapa | Vingrinājumi, dueļi, mērķi, projektors | 0.57.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-05-04 | Mērķu bibliotēka, komplekti pa 4 ar logo, drukāšana pēc vingrinājuma | Vingrinājumi, dueļi, mērķi, projektors | 0.57.0 | dators + papīra druka | jā | Nav pārbaudīts | – | B-12 | – |
| APR-05-05 | Vingrinājumi arī individuālajā profilā | Vingrinājumi, dueļi, mērķi, projektors | 0.57.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | B-10, B-12 | – |
| APR-05-06 | Vingrinājumi vadītāja nodarbībā | Vingrinājumi, dueļi, mērķi, projektors | 0.72.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | B-10, B-12 | – |
| APR-05-07 | Projektora mērķis (duelējošais koks) jaunā logā, kalibrācija bez stūra kodiem | Vingrinājumi, dueļi, mērķi, projektors | 0.59.0 | projektors, sarkans lāzers | jā | Aprobēts | jā, pašreizējā versijā | – | 12-25 Provizoriski darbojas (tava pārbaude 28.12.); iespējami vēlāki uzlabojumi |
| APR-05-08 | Citas projektora spēles: krītoši un kustīgi mērķi, ātrums, izsekošana, virtuāla šautuve | Vingrinājumi, dueļi, mērķi, projektors | vēl nav uzbūvēts | projektors, sarkans lāzers | – | Nav pārbaudīts | – | – | – |
| APR-06-01 | Vairākas kameras: plāns apstiprināts un uzbūvēts | Trases un taktiskie uzdevumi | 0.64.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-02 | Vairākas kameras individuālajā un vadītāja režīmā, vingrinājumi pa kamerām | Trases un taktiskie uzdevumi | vēl nav uzbūvēts | dators, web kamera (Logi C270), sarkans lāzers | – | Nav pārbaudīts | – | – | – |
| APR-06-03 | Trases ar stacijām, laiks starp tām, «šaut / nešaut» un secība | Trases un taktiskie uzdevumi | 0.86.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-04 | Vairākām kamerām der gan telefoni, gan USB kameras | Trases un taktiskie uzdevumi | 0.64.0 | iPhone un Android + dators | jā | Nav pārbaudīts | – | – | – |
| APR-06-05 | IP kameras (ieplānot, vēlāk) | Trases un taktiskie uzdevumi | vēl nav uzbūvēts | dators, web kamera (Logi C270), sarkans lāzers | – | Nav pārbaudīts | – | – | – |
| APR-06-06 | Līdz 12 mērķiem katrai personai, ar atšķirīgiem stūru kodiem | Trases un taktiskie uzdevumi | 0.62.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-07 | Poga, kas izvēlēto kameru izliek lielajā logā; lielais laukums sadalās pa kamerām un vienā logā var redzēt abus mērķus | Trases un taktiskie uzdevumi | 0.62.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-08 | Maināms paneļu platums ar rokturi (kā RouteMaster) | Trases un taktiskie uzdevumi | 0.62.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-09 | Dalībnieka loga pogas izkārtot pa visu platumu (vispirms makets) | Trases un taktiskie uzdevumi | 0.66.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-10 | Panelī „Mērķis un kamera” mērķu pogas 1–12 nav saspiestas vienā rindā un 10–12 nelūzt (vispirms makets) | Trases un taktiskie uzdevumi | 0.66.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-11 | Mērķis nav rezervēts un pārliekams uz citu logu | Trases un taktiskie uzdevumi | 0.66.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-12 | Kameras veida izvēle katrai kamerai | Trases un taktiskie uzdevumi | 0.71.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-13 | Telefona priekšējās vai aizmugurējās kameras izvēle | Trases un taktiskie uzdevumi | 0.71.0 | iPhone un Android + dators | jā | Nav pārbaudīts | – | – | – |
| APR-06-14 | Vairākas kameras ar vairākiem mērķiem katrā (papildu iespēja) | Trases un taktiskie uzdevumi | 0.71.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-15 | Vadītājs var noņemt dalībnieku no pozīcijas | Trases un taktiskie uzdevumi | 0.67.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-16 | Poga iziešanai no režīma „tver ap mērķi” | Trases un taktiskie uzdevumi | 0.66.2 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-17 | Loga izmēru rokturi vadītāja logos | Trases un taktiskie uzdevumi | 0.67.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-18 | Līdz 8 vienlaicīgām pozīcijām (F09, Studio ST15; apstiprināts 29.12.) | Trases un taktiskie uzdevumi | 0.71.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-19 | Kontroles lapa dalībnieka logā: pārvietojams lodziņš, visos scenārijos, vairākas lapas (universāla vai vienam dalībniekam), tveršana ap mērķi to apiet | Trases un taktiskie uzdevumi | 0.69.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | B-13, B-11 | – |
| APR-06-20 | F01–F10: režīmu sakārtošana, rezultāti pa mērķiem (plāns: https://claude.ai/artifact/QjLXxy77Y9NJph9yNXBPB9) | Trases un taktiskie uzdevumi | 0.72.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-22 | Vadības lapas lodziņš: maināms izmērs, ko atceras, stūru kodi, zils uztveres laukums un pogu krāsas (sākt zaļa, apturēt sarkana, notīrīt dzeltena) | Trases un taktiskie uzdevumi | 0.81.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-23 | Rokturi starp dalībnieku logiem, kameru logiem un pie sānu paneļa: vienmēr redzami, ar līniju caur vidu | Trases un taktiskie uzdevumi | 0.81.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-24 | Vadības lapas uzraksti: lodziņā, kura lapa un ko tā vada, norāde par otru lapu; uz drukātās lapas liels „LAPA 2” vai „VISI”; sarkanā maska lodziņā pēc vadības lapas sliekšņa; starta atskaite 3, 2, 1 vienāda no lapas un ar pogu, arī precizitātes vingrinājumos | Trases un taktiskie uzdevumi | 0.81.0 | dators + papīra druka | jā | Nav pārbaudīts | – | – | – |
| APR-06-25 | Vadības lapa der visos vingrinājumos (viens šāvējs vai vingrinājums: ar jebkuru numuru), pasaka iemeslu, ja sākt nevar; lodziņu velk līdz visām loga malām | Trases un taktiskie uzdevumi | 0.81.1 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-26 | Vadības lapa iekrāsota arī lielajā kameras skatā; kodu cipari, „AUGŠA” un trāpījumu punkti pielāgojas lapas izmēram kadrā | Trases un taktiskie uzdevumi | 0.82.0 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-27 | Pazudis mērķis: skats atiet un meklē citu lapu, par brīvu lapu jautā „Izmantot”; mērķa maiņa sērijas laikā ar slēdzi; „Netvert” pietuvina katru mērķi | Trases un taktiskie uzdevumi | 0.81.1 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-06-28 | Lapas veida kods (piektais kods) un nākamais drukas numurs; no divām lapām ar vienu numuru programma ņem derīgo | Trases un taktiskie uzdevumi | 0.81.1 | dators + papīra druka | jā | Nav pārbaudīts | – | – | – |
| APR-07-01 | Veidot, izmēģināt, saglabāt, eksportēt un importēt savus uzdevumus | DRYRAY Studio | 0.86.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-07-02 | Studio sāk būvēt jau tagad, paralēli pārējam | DRYRAY Studio | 0.60.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-07-03 | Pirmais Studio rīks: izvēlies mērķi un skaitu, sagatavo drukāšanai ar dažādiem stūru kodiem (nevis vienkārši «drukāt visu») | DRYRAY Studio | 0.60.0 | dators + papīra druka | jā | Nav pārbaudīts | – | – | – |
| APR-07-04 | Studio ir sava ieeja rīkā | DRYRAY Studio | 0.60.0 | global shutter + IR lāzers | jā | Nav pārbaudīts | – | – | – |
| APR-07-05 | Poga «drukāt visu bibliotēku» | DRYRAY Studio | 0.60.0 | dators + papīra druka | jā | Nav pārbaudīts | – | – | – |
| APR-07-06 | Drukājot visu komplektu, var izvēlēties, cik mērķus ar atšķirīgiem kodiem drukāt (ne obligāti 12 no katra) | DRYRAY Studio | 0.60.0 | dators + papīra druka | jā | Nav pārbaudīts | – | – | – |
| APR-07-07 | Uztveršana 5.–48. stūru kodu komplektam | DRYRAY Studio | 0.86.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-07-08 | Punkti pēc mērķa zonām | DRYRAY Studio | 0.86.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-07-09 | Studio no loga atver tā loga iestatīšanu, no augšējā paneļa kopējo; vizualizācijas un skaidrojumi | DRYRAY Studio | 0.83.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-07-10 | Ceļvedis lietotājam, līdzīgs RouteMaster. Apstiprināts: divos soļos pēc lielo izmaiņu apvienošanas; vispirms sākuma ekrāns un «Pirmā iepazīšanās», pēc tavas pārbaudes pārējais. Ikona izvēlnē, sadaļas ceļvedis no sadaļas, kopējais progress, ritināšana telefonā, jaunumu atzīme | DRYRAY Studio | 0.74.0 | iPhone un Android + dators | jā | Nav pārbaudīts | – | B-06, B-07, B-08, B-09 | – |
| APR-07-11 | Studio ST01–ST16, 1. solis: scenāriju bibliotēka, priekšskatījums, imports un eksports (zars claude/project-thread-pm6k14, docs/uzdevumi/07_studio.md) | DRYRAY Studio | 0.71.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-07-12 | Studio ST01–ST16 pārējie soļi: atvēršana nodarbībā, rezultātu sasaiste, profili, aprīkojums, Drive | DRYRAY Studio | 0.83.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-07-13 | Jaukts vingrinājums Studio: pats izvēlies, kurus vingrinājumus un mērķus likt kopā (piemēram, figūras un gredzenus); punkti katrai lapai un kopā | DRYRAY Studio | 0.82.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-08-01 | Dienas izaicinājums | Izaicinājumi un pamatkurss | 0.76.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | B-10 | – |
| APR-08-02 | Pamatkurss: drošība, stāja, satvēriens, tēmēšana, elpošana, mēlīte, sērija, ieskaite | Izaicinājumi un pamatkurss | 0.76.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-09-01 | Dalībnieku grupas un salīdzinājums (daļa izdarīta agrāk) | Vadītāja vide | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-09-02 | Nodarbība ar visiem uzdevumu veidiem, dueļiem un trasēm | Vadītāja vide | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
| APR-09-03 | Rezultātu tabula PDF un CSV | Vadītāja vide | 0.77.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-09-04 | Dalībnieka QR uz savu pārskatu ar «Saglabāt sev» | Vadītāja vide | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
| APR-10-01 | Licenču serveris: divi izmēģinājumi kontam, licenču kodi, pārbaude serverī; izmēģinājumu dati saglabājas | Licences un maksa | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | B-24 | – |
| APR-10-03 | Īpašnieka panelis: licenču kodi, atlaides un bezmaksas licences; licences izsniedz manuāli | Licences un maksa | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-10-04 | Licences apliecība darbam bez interneta uz 30 dienām | Licences un maksa | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-10-05 | Programmas tekstos un noteikumos divi izmēģinājumi, nevis trīs (LV un EN) | Licences un maksa | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-10-08 | Licences, izmēģinājumi, beta un lietotāji pie iekšējā DRYRAY ID; vēlāk vairāki pieteikšanās veidi bez apvienošanas pēc e-pasta | Licences un maksa | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-10-09 | Vienots konta ceļš sākuma ekrānā, ieslēgta licences kontrole testa vidē un DRYRAY ADMIN četrās sadaļās | Licences un maksa | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-10-10 | Viena pilna licence; piešķiršana arī pēc e-pasta pirms reģistrācijas; fiksēts, no aktivizācijas skaitīts un beztermiņa termiņš; brīdinājumi 30, 7 un 1 dienu iepriekš; pēctermiņa nav | Licences un maksa | 0.89.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-10-11 | Izmēģinājumu skaits un termiņš regulējams ADMIN, papildu izmēģinājumi lietotājam | Licences un maksa | 0.89.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-10-12 | ADMIN savā adresē ar Cloudflare Access un divpakāpju apstiprinājumu; darbību žurnāls, sesijas | Licences un maksa | 0.91.0 | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
| APR-10-13 | D1 ikdienas rezerves kopijas atsevišķi, atjaunošanas pārbaude un statuss ADMIN | Licences un maksa | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
| APR-10-14 | Demonstrācija bez konta ar izdomātiem datiem | Licences un maksa | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
| APR-10-15 | Beta testētāji testa vidē pieslēdzas ar Google, ne kopīgo frāzi | Licences un maksa | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
| APR-11-01 | Praktiskā sistēmas un drošības pārbaude ar īstu aprīkojumu | Testēšana ar īstu aprīkojumu un dzinēja kļūdas | vēl nav uzbūvēts | dators, web kamera (Logi C270), sarkans lāzers | – | Nav pārbaudīts | – | K19 | – |
| APR-11-02 | K4: auto kalibrācijas fona vērtība izlabota, jāpārbauda ar aprīkojumu | Testēšana ar īstu aprīkojumu un dzinēja kļūdas | 0.21.4 | dators, web kamera (Logi C270), sarkans lāzers | jā | Nav pārbaudīts | – | K4 | – |
| APR-11-03 | K1: nekustīgs gaišs laukums bloķē trāpījumus | Testēšana ar īstu aprīkojumu un dzinēja kļūdas | vēl nav uzbūvēts | dators, web kamera (Logi C270), sarkans lāzers | – | Nav pārbaudīts | – | K1 | – |
| APR-11-04 | K2: IR profils bez manuālas ekspozīcijas neieskaita | Testēšana ar īstu aprīkojumu un dzinēja kļūdas | vēl nav uzbūvēts | global shutter + IR lāzers | – | Nav pārbaudīts | – | K2 | – |
| APR-11-05 | K3: trāpījuma vieta nobīdīta | Testēšana ar īstu aprīkojumu un dzinēja kļūdas | vēl nav uzbūvēts | dators, web kamera (Logi C270), sarkans lāzers | – | Nav pārbaudīts | – | K3 | – |
| APR-11-06 | K5: liels gaišs laukums tiek ieskaitīts | Testēšana ar īstu aprīkojumu un dzinēja kļūdas | vēl nav uzbūvēts | dators, web kamera (Logi C270), sarkans lāzers | – | Nav pārbaudīts | – | K5 | – |
| APR-11-07 | K6: krāsu filtrs neietekmē galveno detektoru | Testēšana ar īstu aprīkojumu un dzinēja kļūdas | vēl nav uzbūvēts | dators, web kamera (Logi C270), sarkans lāzers | – | Nav pārbaudīts | – | K6 | – |
| APR-11-08 | K17: lāzers pauzes laikā tiek iemācīts kā troksnis | Testēšana ar īstu aprīkojumu un dzinēja kļūdas | vēl nav uzbūvēts | dators, web kamera (Logi C270), sarkans lāzers | – | Nav pārbaudīts | – | K17 | – |
| APR-12-01 | Privāts repozitorijs un domēns dryray.lv (pieejamība jāpārbauda) | Publicēšana un pārdošana | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
| APR-12-03 | Sākumlapa, privātuma politika, pārdošanas noteikumi | Publicēšana un pārdošana | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | B-24, B-25 | – |
| APR-K-01 | Īsi «?» skaidrojumi pie izvēlēm visā rīkā (kā Dropbox) | Caurviju prasības | 0.58.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-K-03 | Šī progresa un plāna lapa, atjaunota ar katru ideju | Caurviju prasības | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-K-10 | Balss komandas: tu saki „Uguni!” vai „Stop!”, un programma izpilda; pie pogām programma tās pati izsauc | Caurviju prasības | 0.81.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-K-11 | Progresa lapas dizains: īstais logo, visa ekrāna platums, teksts nepārklājas | Caurviju prasības | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-K-12 | Aprobāciju atzīmēt lapā ar komentāriem un attēliem, glabāt GitHub | Caurviju prasības | – | CONTROL datorā un telefonā | jā | Nav pārbaudīts | – | – | – |
| APR-K-14 | DRYRAY CONTROL: privāts vadības sākuma ekrāns ar astoņām sadaļām, atsevišķa izvietošana | Caurviju prasības | – | CONTROL datorā un telefonā | jā | Nav pārbaudīts | – | – | – |
| APR-K-15 | DRYRAY CONTROL nepilnību novēršana C01–C11: privātā glabātuve, sinhronizācija, uzskaite katrai versijai, punktu identifikatori, datu aizsardzība, paneļa versija, vecās adreses, testu uzskaite, publicēšanas statuss | Caurviju prasības | CONTROL 1.1.0 | CONTROL datorā un telefonā | jā | Nav pārbaudīts | – | – | – |
| APR-K-16 | DRYRAY CONTROL: tumšā, gaišā un sistēmas tēma, palielināms teksts un pieejamības iestatījumi visās sadaļās | Caurviju prasības | CONTROL 1.2.0 | CONTROL datorā un telefonā | jā | Nav pārbaudīts | – | – | – |
| APR-K-17 | DRYRAY CONTROL aprobācijā pievienot bildes un uz tām norādīt kļūdas | Caurviju prasības | CONTROL 1.3.0 | CONTROL datorā un telefonā | jā | Nav pārbaudīts | – | – | – |
| APR-K-18 | DRYRAY CONTROL aprobācijā sadaļa «Piezīmes no Claude saziņas»: visas sarunā teiktās piezīmes ar stāvokli un atzīmēšanu | Caurviju prasības | CONTROL 1.4.0 | CONTROL datorā un telefonā | jā | Nav pārbaudīts | – | – | – |
| APR-K-19 | Integrētais aprobācijas režīms testa vidē (P16–P25): slēdzis, ceļvedis pa soļiem, notikumu un kļūdu fiksēšana, komentāri, progress, sinhronizācija ar CONTROL, vēsture | Caurviju prasības | – | CONTROL datorā un telefonā | jā | Nav pārbaudīts | – | – | – |
| APR-K-21 | Balss: savi vārdi jebkurā valodā, mācīšana no treniņa vietas, skaņas stipruma josla, savā balsī ierakstītas komandas; uztver arī klusāk un no tālienes | Caurviju prasības | 0.82.0 | CONTROL datorā un telefonā | jā | Nav pārbaudīts | – | – | – |

## B. Konkrētie testa versiju soļi (CONTROL `approvals[]`)

| ID | Pārbaude un kritērijs | Versijas | Rezultāts | Piezīme |
|---|---|---|---|---|
| AP-01 | Trāpījumus uztver arī ap mērķi | 0.55.0 | Aprobēts | 28.12. |
| AP-02 | Izslēgtajos laukumos trāpījumus neskaita | 0.55.0 | Aprobēts | 28.12. |
| AP-03 | Zonas rokturi un laukumi testa režīmā | 0.55.0, 0.61.0, 0.61.1 | Nav pārbaudīts | – |
| AP-04 | Poga «pietuvināt mērķi / pilns skats» | 0.55.0 | Nav pārbaudīts | – |
| AP-05 | Vienai personai vairāki mērķi | 0.55.0 | Nav pārbaudīts | – |
| AP-06 | Tuvināšana ar «nemainīt loga izmēru»; poga loga augšējā rindā | 0.55.0, 0.61.0, 0.61.1 | Nav pārbaudīts | – |
| AP-07 | Katram sava lāzera krāsa | 0.55.0 | Nav pārbaudīts | – |
| AP-08 | Telefona kadru skaita rādītājs un brīdinājums | 0.55.0 | Nav pārbaudīts | – |
| AP-09 | Kameras skata spoguļošana | 0.61.0, 0.61.1 | Nav pārbaudīts | – |
| AP-10 | «?» skaidrojumi | 0.61.0, 0.61.1 | Nav pārbaudīts | – |
| AP-11 | Vairākas kameras vienai personai, līdz 12 mērķiem | 0.61.0, 0.61.1 | Nav pārbaudīts | – |
| AP-12 | Vingrinājumi, dueļi un mērķu bibliotēka | 0.61.0, 0.61.1, 0.62.0 | Nav pārbaudīts | – |
| AP-13 | Studio: mērķu sagatavošana un druka uz papīra | 0.61.0, 0.61.1 | Nav pārbaudīts | – |
| AP-14 | Projektora mērķis ar īstu projektoru | 0.61.0, 0.61.1 | Aprobēts | Provizoriski. Tavi vārdi 28.12.: «projektora logs un kalibrācija strādā pirmšķietami un trāpijumus arī ķer iespējams vajadzēs uzlabot kautko bet vispārināti darbojas» |
| AP-15 | Progresa lapa telefonā un datorā | 0.61.0, 0.61.1 | Nav pārbaudīts | – |
| AP-16 | Trāpījumu tveršana ar īstu lāzeri un mērķi | 0.61.1 | Aprobēts | Tavs vārds 28.12. 20:20: «tas tiek tverts». Versiju nenosauci; testa vidē tad bija 0.61.1. |
| AP-17 | Otras kameras pievienošana ar „+ Pievienot kameru” un citu mērķi | 0.62.0 | Nav pārbaudīts | – |
| AP-18 | Kamera aiz stūra: viena sērija uz abiem mērķiem, trāpījumi pie pareizā mērķa | 0.62.0 | Nav pārbaudīts | – |
| AP-19 | Lielais laukums sadalās pa kamerām; „Uz lielo laukumu” un „Rādīt visas” | 0.62.0 | Nav pārbaudīts | – |
| AP-20 | Rokturi starp logiem datorā; dubultklikšķis atjauno vienādus | 0.62.0 | Nav pārbaudīts | – |
| AP-21 | Sānu paneļa platuma maiņa ar rokturi datorā | 0.62.0 | Nav pārbaudīts | – |
| AP-22 | „Noņemt” un kameras maiņa nepalaiž liekas vai melnas rindas | 0.62.0 | Nav pārbaudīts | – |
| AP-23 | Telefona skatā logi viens zem otra, pogas netraucē | 0.62.0 | Nav pārbaudīts | – |
| AP-24 | Viena kamera strādā kā 0.61.1 (tveršana, punkti, tuvināšana) | 0.62.0 | Nav pārbaudīts | – |
| AP-25 | Vadītāja logos dalībnieka vārds nav apgriezts, pogas ir zem tā | 0.64.0 | Nav pārbaudīts | – |
| AP-26 | „+ Pievienot kameru” dalībnieka logā pievieno USB kameru ar savu mērķi | 0.64.0 | Nav pārbaudīts | – |
| AP-27 | To pašu var panelī „Mērķis un kamera” → „Vēl kameras”, arī nomainīt mērķi un noņemt | 0.64.0 | Nav pārbaudīts | – |
| AP-28 | Telefons kā papildu kamera | 0.64.0 | Nav pārbaudīts | – |
| AP-29 | Šāvieni no visām dalībnieka kamerām krājas vienā sērijā, tabulā redz mērķi | 0.64.0 | Nav pārbaudīts | – |
| AP-30 | Pieskaroties mazajam attēlam, to parāda visā logā; vēlreiz atpakaļ | 0.64.0 | Nav pārbaudīts | – |
| AP-31 | „Sākt visiem” ar vairākiem dalībniekiem, kamēr vienam ir vairākas kameras | 0.64.0 | Nav pārbaudīts | – |
| AP-32 | Pēc lapas pārlādes papildu kameras pievienojas pašas | 0.64.0 | Nav pārbaudīts | – |
| AP-33 | Vienā kamerā blakus mērķi vairs neredz: pēc 10 s atskaites tveršanas lauks paņem arī tā daļu | 0.65.0 | Nav pārbaudīts | – |
| AP-34 | Mērķi atkal redz: pēc atskaites sadalījums atgriežas | 0.65.0 | Nav pārbaudīts | – |
| AP-35 | Atskaite un skaidrojums ir lauka vidū un parādās tikai šajā situācijā | 0.65.0 | Nav pārbaudīts | – |
| AP-36 | Loga iestatījumos „Ja blakus mērķi neredz” (paplašināt vai nemainīt) un sekundes 3–60 | 0.65.0 | Nav pārbaudīts | – |
| AP-37 | Paplašinātajā daļā trāpījumu skaita vienu reizi | 0.65.0 | Nav pārbaudīts | – |
| AP-38 | Ar īstu kameru: aizsegšana īsāk par 10 s tveršanas lauku nemaina | 0.65.0 | Nav pārbaudīts | – |
| AP-39 | Šaurā dalībnieka logā pogas ir pa visu platumu ar nosaukumiem; platā ekrānā kā bija | 0.66.0 | Nav pārbaudīts | – |
| AP-40 | „Mērķis un kamera”: mērķu pogas 1–12 ir četrās kolonnās | 0.66.0 | Nav pārbaudīts | – |
| AP-41 | Iestatījumu panelis un loga panelis ir platāks | 0.66.0 | Nav pārbaudīts | – |
| AP-42 | Mērķi no cita loga var pārlikt uz savu: logi samainās, un atrastam mērķim redzams, kurā logā tas ir | 0.66.0 | Nav pārbaudīts | – |
| AP-43 | Sērijas laikā tā loga mērķi paņemt nevar | 0.66.0 | Nav pārbaudīts | – |
| AP-44 | Viena mērķa kodus aizsedz, līdz rāda „Mērķis nav redzams” (arī ja redz vienu stūra kodu): otrā logā sākas atskaite, pēc tās lauks paplašinās | 0.66.1 | Nav pārbaudīts | – |
| AP-45 | Aizsedz abus mērķus: pēc atskaites abi lauki ir pilni, trāpījumus neskaita | 0.66.1 | Nav pārbaudīts | – |
| AP-46 | Mērķi atkal parāda: sākas atskaite, un lauks sadalās | 0.66.1 | Nav pārbaudīts | – |
| AP-47 | Parāda vienu mērķi: tas skaita uzreiz | 0.66.1 | Nav pārbaudīts | – |
| AP-48 | Dalībnieku, kas tālāk nepiedalās, var noņemt no pozīcijas (loga joslā un pozīciju sarakstā), ar apstiprinājumu | 0.67.0 | Nav pārbaudīts | – |
| AP-49 | Noņemtā dalībnieka telefons rāda to pašu, ko visu izpildījušam | 0.67.0 | Nav pārbaudīts | – |
| AP-50 | Datorā dalībnieku logu platumu un augstumu var mainīt ar rokturiem; dubultklikšķis atjauno vienādus | 0.67.0 | Nav pārbaudīts | – |
| AP-51 | Ar ieslēgtu „Tvert ap” šāviens pa vadības lapu dalībniekam neskaitās; laukā ap lapu redzams izgriezums | 0.69.0 | Nav pārbaudīts | – |
| AP-52 | Katra loga lodziņā redzama vadības lapa; to var pārvilkt, un vieta saglabājas | 0.69.0 | Nav pārbaudīts | – |
| AP-53 | Studio var izdrukāt universālo un atsevišķās lapas un izvēlēties darbības apgabalu | 0.69.0 | Nav pārbaudīts | – |
| AP-54 | Atsevišķā lapa sāk, aptur un notīra tikai sava dalībnieka sēriju, universālā visiem | 0.69.0, 0.81.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.81.0 |
| AP-55 | Loga iestatījumos poga „Vadības lapas” atver Studio; ekrānā līdz 1340 px augšējā joslā Studio pogas nav | 0.69.0, 0.83.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.83.0 |
| AP-56 | Kamēr logā tver ap mērķi, poga „Netvert ap” to izslēdz šim logam (0.66.2) | 0.69.0 | Nav pārbaudīts | – |
| AP-57 | Šauj pa diviem mērķiem: vēsturē un CSV redzams dalījums pa mērķiem, pēc pārlādes saglabājas | 0.71.0 | Nav pārbaudīts | – |
| AP-58 | Dalībnieka telefonā redzams viņa dalījums pa mērķiem | 0.71.0 | Nav pārbaudīts | – |
| AP-59 | 5–8 pozīcijas ar izdrukātiem mērķiem Nr. 5–8 un īstu kameru; paskaties, vai dators tiek līdzi | 0.71.0 | Nav pārbaudīts | – |
| AP-60 | Vienā treniņā divas dažāda veida kameras | 0.71.0 | Nav pārbaudīts | – |
| AP-61 | Papildu kamera ar diviem mērķiem | 0.71.0 | Nav pārbaudīts | – |
| AP-62 | Telefona kameru var pārslēgt uz priekšējo vai aizmugurējo | 0.71.0 | Nav pārbaudīts | – |
| AP-63 | Nodarbībā izvēlies vingrinājumu un sāc ar diviem dalībniekiem pozīcijās: rezultāts ar vārdiem redzams vēsturē un tablo | 0.72.0 | Nav pārbaudīts | – |
| AP-64 | Rindā sērija ir ieskaitīta; „Atpakaļ pie pozīcijām” atbrīvo tās un aicina nākamos | 0.72.0 | Nav pārbaudīts | – |
| AP-65 | Duelis starp diviem dalībniekiem pozīcijās | 0.72.0 | Nav pārbaudīts | – |
| AP-66 | Vingrinājums ar 3 mērķiem (katra logā jāizvēlas 3 mērķi) | 0.72.0 | Nav pārbaudīts | – |
| AP-67 | Zonu lapas vingrinājums: dalībnieka telefonā redzama tā pati lapa | 0.72.0 | Nav pārbaudīts | – |
| AP-68 | Dalībnieks atvienojas kārtas laikā: kārta apstājas | 0.72.0 | Nav pārbaudīts | – |
| AP-69 | Izvēlnē pirmais ir „Ceļvedis”: 7 tēmas un progress | 0.73.0 | Nav attiecināms | 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82 |
| AP-70 | „Pirmā iepazīšanās”: 5 soļi datorā atver sadaļas un izceļ vajadzīgo vietu | 0.73.0 | Nav attiecināms | 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82 |
| AP-71 | Tas pats telefonā: kartīte neaizsedz izcelto | 0.73.0 | Nav attiecināms | 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82 |
| AP-72 | Aizver ceļvedi vidū un pārlādē: progress paliek, un var spiest „Turpināt” | 0.73.0 | Nav attiecināms | 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82 |
| AP-73 | Pēc pabeigšanas redzams 100% un „Atkārtot” | 0.73.0 | Nav attiecināms | 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82 |
| AP-74 | Vadītāja vidē soļi rāda nodarbību un rezultātus | 0.73.0 | Nav attiecināms | 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82 |
| AP-75 | Pārējām 6 tēmām ir „Izstrādē”, un „Atvērt sadaļu” strādā | 0.73.0 | Nav attiecināms | 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82 |
| AP-76 | „?” augšā atver ceļvedi jebkurā sadaļā | 0.74.0, 0.74.1 | Nav pārbaudīts | – |
| AP-77 | Lauks „Ko gribi izdarīt?” atrod scenāriju | 0.74.0 | Nav pārbaudīts | – |
| AP-78 | „Vadi mani” apliek gredzenu īstajai pogai un pēc nospiešanas rāda nākamo | 0.74.0, 0.74.1 | Nav pārbaudīts | – |
| AP-79 | Kartīte neaizsedz spiežamo pogu ne datorā, ne telefonā | 0.74.0, 0.74.1 | Nav pārbaudīts | – |
| AP-80 | „Paslēpt”, „Atpakaļ”, „Izlaist” un × strādā | 0.74.0 | Nav pārbaudīts | – |
| AP-81 | Progress un iesāktais solis paliek pēc pārlādes | 0.74.0 | Nav pārbaudīts | – |
| AP-82 | Teksti ir saprotami latviski un angliski | 0.74.0, 0.74.1 | Nav pārbaudīts | – |
| AP-83 | Cik logu var salikt ar savām kamerām un telefoniem (robeža 12) | 0.62.0 | Nav pārbaudīts | Līdz 30.12. kļūdaini ar ID AP-12, kas jau piederēja citai pārbaudei (vingrinājumi, dueļi un bibliotēka) |
| AP-84 | Sēriju un piegājienu skaitu var mainīt pie pozīcijām | 0.74.0 | Nav pārbaudīts | Defekts F01, labots 0.47.0 |
| AP-85 | Telefona un datora kamera neņem vienu un to pašu mērķi | 0.74.0 | Nav pārbaudīts | Defekts F02, labots 0.47.0 |
| AP-86 | Komandai „Pie mērķiem!” ir skaidrojums | 0.74.0 | Nav pārbaudīts | Defekts F08, labots 0.47.0 |
| AP-87 | Komandai „Uz sagatavošanās / izejas līniju soļos marš!” ir skaidrojums | 0.74.0 | Nav pārbaudīts | Defekts F09, labots 0.47.0 |
| AP-88 | Mēlītes nospiediena vingrinājums kustas pareizi | 0.74.0 | Nav pārbaudīts | Defekts F11, labots 0.47.0 |
| AP-89 | „Pievienoties nodarbībai” sākumekrānā | 0.74.0 | Nav pārbaudīts | Defekts F15, labots 0.47.0 |
| AP-90 | Vienots QR skeneris ar sarkano līniju | 0.74.0 | Nav pārbaudīts | Defekts F16, labots 0.47.0 |
| AP-91 | „Atjaunot savienojumu” datorā un telefonā | 0.74.0 | Nav pārbaudīts | Defekts F17, labots 0.47.0 |
| AP-92 | Viena kamera: katram dalībniekam automātiski savs mērķis | 0.74.0 | Nav pārbaudīts | Defekts F19, labots 0.47.0 |
| AP-93 | Diviem dalībniekiem nekad nav viens mērķis un vieni rezultāti | 0.74.0 | Nav pārbaudīts | Defekts F20, labots 0.47.0 |
| AP-94 | Paziņojumu logs aizveras, uzspiežot ārpus tā | 0.74.0 | Nav pārbaudīts | Defekts F21, labots 0.47.0 |
| AP-95 | Pirms „Esmu pozīcijā” dalībnieks nesaņem ziņas par mērķi | 0.74.0 | Nav pārbaudīts | Defekts F22, labots 0.47.0 |
| AP-96 | Aizņemtu mērķi ar roku nevar piešķirt otram dalībniekam | 0.74.0 | Nav pārbaudīts | Defekts F23, labots 0.47.0 |
| AP-97 | QR skeneris pēc dalības beigām | 0.74.0 | Nav pārbaudīts | Defekts F24, labots 0.47.0 |
| AP-98 | Nekustīgs gaišs laukums nebloķē trāpījumus | 0.74.0 | Nav pārbaudīts | K1. Gaida labojumu 11. posmā; pārbauda pēc labojuma |
| AP-99 | IR profils ieskaita punktus bez manuālas ekspozīcijas | 0.74.0 | Nav pārbaudīts | K2. Gaida labojumu 11. posmā; pārbauda pēc labojuma |
| AP-100 | Punkta vieta sakrīt ar trāpījumu | 0.74.0 | Nav pārbaudīts | K3. Gaida labojumu 11. posmā; pārbauda pēc labojuma |
| AP-101 | Auto kalibrācija ar īstu aprīkojumu | 0.74.0 | Nav pārbaudīts | Defekts K4, labots 0.21.4 |
| AP-102 | Lielu gaišu laukumu neieskaita kā trāpījumu | 0.74.0 | Nav pārbaudīts | K5. Gaida labojumu 11. posmā; pārbauda pēc labojuma |
| AP-103 | Krāsu filtrs ietekmē uztveršanu | 0.74.0 | Nav pārbaudīts | K6. Gaida labojumu 11. posmā; pārbauda pēc labojuma |
| AP-104 | Lāzers pauzes laikā nekļūst par fona troksni | 0.74.0 | Nav pārbaudīts | K17. Gaida labojumu 11. posmā; pārbauda pēc labojuma |
| AP-105 | Vairāki pieslēgti telefoni šaurā ekrānā neiziet ārpus rāmja | 0.74.0 | Nav pārbaudīts | Defekts B-01, labots 0.48.0 |
| AP-106 | Pamācības izskats | 0.74.0 | Nav pārbaudīts | Defekts B-03, labots 0.46.3 |
| AP-107 | Pauze vienam un visiem | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-108 | Visa saskarne latviski un angliski | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-109 | Iestatījumi paliek pēc pārlādes | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-110 | Sākuma ekrāns un izvēlne atver visas sadaļas | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-111 | Drošības logs pirms treniņa | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-112 | Izvēle „Kamera / Grafiskais” | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-113 | Kājene un privātuma politika | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-114 | Testa vide ar piekļuves frāzi | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-115 | Publiskā vide ar īstu kameru | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-116 | Tveršana ap mērķi individuālajā treniņā | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-117 | Tveršanas slēdzis katra dalībnieka logā | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-118 | Pilna nodarbība ar rindu | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-119 | Trāpījuma neieskaitīšana un sērijas atskaņošana | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-120 | „Turpināt” pozīcijā un milimetri analīzē | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-121 | Iemesls pie neaktīvas pogas „Uz treniņu” | 0.74.0, 0.83.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.83.0 |
| AP-122 | Rezultātu ekrāns otram monitoram | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-123 | Izstrādātāja režīms ar žurnālu | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-124 | Konts, dati un privātums | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-125 | Sēriju vēsture, grafiki un CSV | 0.74.0, 0.77.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.75.0–0.77.0 |
| AP-126 | Dalībnieku grupas un salīdzinājums | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-127 | Visas mērķu bibliotēkas druka | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-128 | Studio scenāriju bibliotēka | 0.74.0, 0.77.0, 0.83.0, 0.86.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.86.0 |
| AP-129 | CONTROL sadaļas un atzīmes | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-130 | CONTROL tēma un teksta izmērs | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-131 | Kļūdas atzīmēšana uz attēla | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-132 | Piezīmes no Claude saziņas | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-133 | Aprobācijas režīms | 0.74.0 | Nav pārbaudīts | Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija |
| AP-134 | Ceļvedis neizlaiž drošības laukus | 0.74.1 | Nav pārbaudīts | – |
| AP-135 | Ceļvedis izskaidro dalībnieku iestatījumus | 0.74.1 | Nav pārbaudīts | – |
| AP-136 | Ceļveža kartītes ir bez tukšiem robiem | 0.74.1 | Nav pārbaudīts | – |
| AP-137 | Progresa līkne | 0.77.0 | Nav pārbaudīts | – |
| AP-138 | Studio gatavie scenāriji vadītāja nodarbībai | 0.77.0, 0.83.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.83.0 |
| AP-139 | Dienas izaicinājums | 0.77.0, 0.81.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.81.0 |
| AP-140 | Pamatkurss un tā teksti | 0.77.0 | Nav pārbaudīts | – |
| AP-141 | Rezultātu pārskats PDF failā | 0.77.0 | Nav pārbaudīts | – |
| AP-142 | Pilns rezultāts pēc katra vingrinājuma | 0.81.0 | Nav pārbaudīts | – |
| AP-143 | Vingrinājums pieņem tikai savu mērķa lapu | 0.81.0, 0.82.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.82.0 |
| AP-144 | „Atmiņa” un „Ķīlnieks”: iekrāsotās vietas | 0.81.0 | Nav pārbaudīts | – |
| AP-145 | Vadības lapa ar īstu lāzeru | 0.81.0, 0.82.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.82.0 |
| AP-146 | Balss: programma dzird „Uguni!” un „Stop!” | 0.81.0, 0.82.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.82.0 |
| AP-147 | Balss: programma pie pogām saka „Uguni!” un „Stop!” | 0.81.0, 0.82.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.82.0 |
| AP-148 | Rokturi starp logiem | 0.81.0, 0.82.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.82.0 |
| AP-149 | Kameras un mērķa brīdinājumu kartītes | 0.81.0, 0.82.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.82.0 |
| AP-150 | „Nav īstais mērķis” un aizsegti stūri | 0.82.0 | Nav pārbaudīts | – |
| AP-151 | Vairāki mērķi vienai personai | 0.82.0 | Nav pārbaudīts | – |
| AP-152 | Pazudis mērķis: programma meklē citu | 0.82.0 | Nav pārbaudīts | – |
| AP-153 | Mērķa maiņa sērijas laikā | 0.82.0 | Nav pārbaudīts | – |
| AP-154 | Vadības lapa: divi vai viens trāpījums un visi vingrinājumi | 0.82.0 | Nav pārbaudīts | – |
| AP-155 | Lapas ar vienu numuru un jaunais lapas kods | 0.82.0 | Nav pārbaudīts | – |
| AP-156 | Balss: savi vārdi un skaņas stiprums no treniņa vietas | 0.82.0 | Nav pārbaudīts | – |
| AP-157 | Balss: programma runā tavā balsī | 0.82.0 | Nav pārbaudīts | – |
| AP-158 | Jaukts vingrinājums Studio | 0.82.0, 0.83.0, 0.86.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.86.0 |
| AP-159 | Vadības lapa un trāpījumu punkti lielajā skatā | 0.82.0 | Nav pārbaudīts | – |
| AP-160 | Studio scenārijs nodarbībā | 0.83.0 | Nav pārbaudīts | – |
| AP-161 | Scenārijs individuāli un izmēģināšana bez saglabāšanas | 0.83.0, 0.86.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.86.0 |
| AP-162 | Studio no dalībnieka loga maina tikai šo logu | 0.83.0 | Nav pārbaudīts | – |
| AP-163 | Iestatījumu profils | 0.83.0 | Nav pārbaudīts | – |
| AP-164 | Jauktais vingrinājums nodarbībā | 0.83.0, 0.86.0 | Nav pārbaudīts | Atkārtot: sadaļa mainīta 0.86.0 |
| AP-165 | Pieteikšanās ar Google | 0.84.0 | Nav pārbaudīts | – |
| AP-166 | Sinhronizācija divās ierīcēs | 0.84.0 | Nav pārbaudīts | – |
| AP-167 | Dalībnieku datu parole | 0.84.0 | Nav pārbaudīts | – |
| AP-168 | Atvēršana bez interneta | 0.84.0 | Nav pārbaudīts | – |
| AP-169 | Divi bezmaksas izmēģinājumi | 0.84.0 | Nav pārbaudīts | – |
| AP-170 | Mana licence | 0.85.0 | Nav pārbaudīts | – |
| AP-171 | DRYRAY ADMIN un jauns kods | 0.85.0 | Nav pārbaudīts | – |
| AP-172 | Koda aktivizēšana ar citu kontu | 0.85.0 | Nav pārbaudīts | – |
| AP-173 | Beta licence, atsaukšana un filtrs | 0.85.0 | Nav pārbaudīts | – |
| AP-174 | Trases izveide Studio | 0.86.0 | Nav pārbaudīts | – |
| AP-175 | Trase ar trim stacijām | 0.86.0 | Nav pārbaudīts | – |
| AP-176 | Trases kļūdas un sods | 0.86.0 | Nav pārbaudīts | – |
| AP-177 | Kamera pazūd trases vidū | 0.86.0 | Nav pārbaudīts | – |
| AP-178 | Trase vadītāja nodarbībā | 0.86.0 | Nav pārbaudīts | – |
| AP-179 | Izmēģināšana bez saglabāšanas nodarbībā | 0.86.0 | Nav pārbaudīts | – |
| AP-180 | Punkti pa zonām brīvajā treniņā | 0.86.0 | Nav pārbaudīts | – |
| AP-181 | Lapas ar numuriem 13–48 | 0.86.0 | Nav pārbaudīts | – |
| AP-182 | Īsta Google pieteikšanās un „Mana licence” | 0.87.0 | Nav pārbaudīts | – |
| AP-183 | Beta nosacījumi pirms aktivizēšanas | 0.87.0 | Nav pārbaudīts | – |
| AP-184 | Anketas izveide un obligātā anketa | 0.87.0 | Nav pārbaudīts | – |
| AP-185 | Iesāktu nodarbību neaptur; anketa bez interneta | 0.87.0 | Nav pārbaudīts | – |
| AP-186 | Beta testētāju saraksts, kopsavilkums un CSV | 0.87.0 | Nav pārbaudīts | – |
| AP-187 | Sākuma ekrāns un pieslēgšanās ar Google | 0.88.0 | Nav pārbaudīts | – |
| AP-188 | Divi izmēģinājumi, trešais neatļauts | 0.88.0 | Nav pārbaudīts | – |
| AP-189 | Licence no lietotāju saraksta | 0.88.0 | Nav pārbaudīts | – |
| AP-190 | Aktivizācijas kods citā kontā | 0.88.0 | Nav pārbaudīts | – |
| AP-191 | Apturēta licence | 0.88.0 | Nav pārbaudīts | – |
| AP-192 | Licencēts darbs bez interneta | 0.88.0 | Nav pārbaudīts | – |
| AP-193 | DRYRAY ADMIN telefonā un parastam lietotājam | 0.88.0 | Nav pārbaudīts | – |
| AP-194 | Sākšana no nulles | 0.89.0 | Nav pārbaudīts | – |
| AP-195 | Licences termiņu veidi | 0.89.0 | Nav pārbaudīts | – |
| AP-196 | Licence pēc e-pasta pirms reģistrācijas | 0.89.0 | Nav pārbaudīts | – |
| AP-197 | Izmēģinājumu noteikumi | 0.89.0 | Nav pārbaudīts | – |
| AP-198 | Atsaukšana ar iemeslu | 0.89.0 | Nav pārbaudīts | – |
| AP-199 | Viss sākas ar pieslēgšanos | 0.90.0 | Nav pārbaudīts | – |
| AP-200 | Jauns konts tajā pašā pārlūkā | 0.90.0 | Nav pārbaudīts | – |
| AP-201 | Vēsture ir tikai savam kontam | 0.90.0 | Nav pārbaudīts | – |
| AP-202 | Bez licences vēsturi neglabā | 0.90.0 | Nav pārbaudīts | – |
| AP-203 | Vides žetons pie logo | 0.90.0 | Nav pārbaudīts | – |
| AP-204 | ADMIN bez Access nav pieejams | 0.91.0 | Nav pārbaudīts | – |
| AP-205 | Ieeja ADMIN ar Access un autentifikatoru | 0.91.0 | Nav pārbaudīts | – |
| AP-206 | Vecais ADMIN programmā pāriet uz jauno adresi | 0.91.0 | Nav pārbaudīts | – |
| AP-207 | Parastos lietotājus tas neskar | 0.91.0 | Nav pārbaudīts | – |

## C. Agrākās aprobāciju kārtas (vēsture, neko nedzēst)

| Kārta | Kur |
|---|---|
| 25.12., 34 punkti (A01–A22, B01–B12), 0.43.0 | [reģistrs](../uzdevumi/03_aprobacija_2026-12-25.md) |
| 26.12., 29 punkti, 0.44.0 (nav izturēta) | [reģistrs](../uzdevumi/03_aprobacija_2026-12-26.md) |
| 26.12., D un F punkti, 0.46.x | [neatrisinātie](../DRYRAY_NEATRISINATIE.md), [testu plāns](../DRYRAY_TEST_PLAN.md) |
| 27.–28.12., 0.47.0–0.49.2 | [prasību reģistrs](../DRYRAY_PLANS.md#jāņa-prasību-reģistrs) |
| 28.12.–, pa testa versijām | CONTROL; atzīmes un attēli privātajā `cadet-tools/dryray-aprobacija`, `aprobacija/` |

## D. Defekti

Defekts nav slēgts tikai tāpēc, ka labots: vajag atkārtotu pārbaudi un Jāņa apstiprinājumu. Slēgtos nedzēš.

Ķēde: prasība → aprobācijas punkts → versija → defekts → labojuma commit → atkārtota aprobācija. Saites ir `data.json` laukos `items`, `checks`, `fix`, `missing`; „trūkst” nozīmē, ka saite nav atrodama, un to neaizpilda ar minējumu. F ID šeit ir V0.46.0 defekti, nevis 29.12. uzdevums F01–F10.

| ID | Defekts | Konstatēts | Labots versijā | Statuss | Prasība | Aprobācijas punkts | Labojuma commit | Trūkst |
|---|---|---|---|---|---|---|---|---|
| F01 | Sēriju un piegājienu iestatījumi | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-84 | bf41f31 | – |
| F02 | Kameru mērķu dublēšanās (telefons un dators) | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-85 | 8714f5d | – |
| F08 | Komandas „Pie mērķiem!” trūkstošais skaidrojums | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-86 | bf41f31 | – |
| F09 | Sagatavošanās / izejas līnijas komandas skaidrojums | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-87 | bf41f31 | – |
| F11 | Interaktīvās pamācības kustības problēma | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-88 | 8714f5d | – |
| F15 | Pievienošanās nodarbībai | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-89 | 8714f5d | – |
| F16 | Vienotais QR skeneris visā rīkā | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-90 | 8714f5d | – |
| F17 | Savienojuma atjaunošana datorā un telefonā | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-91 | bf41f31 | – |
| F19 | Viena kamera, vairāki dalībnieki | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-92 | 8714f5d | – |
| F20 | Dublēta mērķa un rezultātu datu problēma | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-93 | 8714f5d | – |
| F21 | Paziņojumu logs | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-94 | bf41f31 | – |
| F22 | Dalībnieka statuss pirms pozīcijas apstiprināšanas | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-95 | bf41f31 | – |
| F23 | Manuālās izvēles konflikts | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-96 | 8714f5d | – |
| F24 | QR skeneris pēc dalības beigām | 0.46.0 | 0.47.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-08 | AP-97 | 8714f5d | – |
| K1 | Nekustīgs gaišs laukums bloķē trāpījumus | 0.13.0 | – | atvērts | 11-03 | AP-98 | – | labojums (plānots 11. posmā) |
| K2 | IR profils bez manuālas ekspozīcijas neieskaita punktus | 0.13.0 | – | atvērts | 11-04 | AP-99 | – | labojums (plānots 11. posmā) |
| K3 | Punkta vieta nobīdās uz augšu un pa kreisi | 0.13.0 | – | atvērts | 11-05 | AP-100 | – | labojums (plānots 11. posmā) |
| K4 | Auto kalibrācija lietoja nepareizu fona vērtību | 0.13.0 | 0.21.4 | tehniski novērsts, gaida atkārtotu pārbaudi | 11-02 | AP-101 | 06e2986, be3d204 | – |
| K5 | Liels gaišs laukums tiek ieskaitīts | 0.13.0 | – | atvērts | 11-06 | AP-102 | – | labojums (plānots 11. posmā) |
| K6 | Krāsu filtrs neietekmē galveno detektoru | 0.13.0 | – | atvērts | 11-07 | AP-103 | – | labojums (plānots 11. posmā) |
| K17 | Lāzers pauzes laikā tiek iemācīts kā fona troksnis | 0.19.0 | – | atvērts | 11-08 | AP-104 | – | labojums (plānots 11. posmā) |
| B-01 | Vairāku telefonu logs iziet ārpus rāmja | 0.47.0 | 0.48.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-01 | AP-105 | d5cd0b4 | – |
| B-02 | Telefons kā kamera pazaudē šāvienus pie maza kadru skaita | 0.49.2 | – | labojums izstrādē | 03-01, T-12, T-13 | AP-08 | 77a5312 | labojums: 77a5312 un AP-08 ir tikai brīdinājums; T-13 nav sākts |
| B-03 | Pamācības dizaina defekti | 0.46.1 | 0.46.3 | tehniski novērsts, gaida atkārtotu pārbaudi | 02-04 | AP-106 | 2314b49, ae790f5 | – |
| B-04 | Automātiskā telefona šāvienu skaita pārbaude ir nestabila | 0.52.0 | – | atvērts | – | – | – | prasība un aprobācijas punkts neattiecas (testa kļūda), labojums |
| B-05 | 0.65.0: atskaite un lauka paplašināšanās nesākas, kad mērķis nav redzams | 0.65.0 | 0.66.1 | tehniski novērsts, gaida atkārtotu pārbaudi | T-15 | AP-33, AP-44, AP-45, AP-46 | a108bac, 9c380a5 | – |
| B-06 | 0.73.0 ceļvedis: slaidu loģika nav interaktīva | 0.73.0 | 0.74.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 07-10 | AP-76, AP-77, AP-78, AP-79, AP-80, AP-81, AP-82 | 8d8e93c | – |
| B-07 | Ceļvedis: drošības solis pāriet tālāk, pirms atzīmēti visi drošības lauki | 0.74.0 | 0.74.1 | tehniski novērsts, gaida atkārtotu pārbaudi | 07-10 | AP-76, AP-134 | 920ee4c | – |
| B-08 | Ceļvedis: solī „Dalībnieki” nav izskaidroti iestatījumi | 0.74.0 | 0.74.1 | tehniski novērsts, gaida atkārtotu pārbaudi | 07-10 | AP-76, AP-135 | 920ee4c | – |
| B-09 | Ceļveža sadaļa: starp kartītēm ir tukši robi | 0.74.0 | 0.74.1 | tehniski novērsts, gaida atkārtotu pārbaudi | 07-10 | AP-76, AP-136 | 920ee4c | – |
| B-10 | Pēc vingrinājuma redzami tikai skaitļi, bez mērķa, atskaņošanas un analīzes | 0.77.0 | 0.81.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 05-05, 05-06, 08-01 | AP-139, AP-142 | ca97540 | – |
| B-13 | Rokas aizsardzība vadības lapai nedarbojas līdz galam | 0.81.0 | 0.82.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 06-19 | AP-154 | 23d1d23 | iekļaut nākamajā testa versijā, pārbaude ar īstu kameru un lāzeru |
| B-12 | Vingrinājums pieņem jebkuru mērķa lapu; „Atmiņa” uz mērķa neko neiekrāso | 0.77.0 | 0.81.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 05-04, 05-05, 05-06 | AP-143, AP-144 | ca97540 | – |
| B-11 | Vadības lapas pogas slikti uztver lāzeru | 0.77.0 | 0.81.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 06-19 | AP-54, AP-145 | e0be42d, 1a4fe21 | – |
| K19 | Viltus trāpījumu filtrs nesalīdzina ar stūra koda vietu | 0.81.0 | – | atvērts | 11-01 | – | – | aprobācijas solis, labojums (plānots 11. posmā) |
| B-14 | Kamēr lapa ielādējas, redzams nepareizs teksts par START_WINDOWS.bat | 0.82.0 | 0.84.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 02-01 | AP-168 | 95895d4 | – |
| B-15 | Saglabājot grupu ar jau esošu nosaukumu, cita grupa pazūd bez jautājuma | 0.91.0 | – | built | 04-02 | – | 6367108 | aprobācijas solis (pievieno, kad nonāk testa vidē) |
| B-16 | Pārdēvējot vai noņemot anketas lauku, dalībnieku ierakstītais pazūd no saraksta un eksporta | 0.91.0 | – | built | 03-04 | – | 6367108 | aprobācijas solis (pievieno, kad nonāk testa vidē) |
| B-17 | Vadītāja iesāktais dalībnieka teksts pazūd, kad tikmēr piesakās cits | 0.91.0 | – | built | 03-04 | – | 6367108 | aprobācijas solis (pievieno, kad nonāk testa vidē) |
| B-18 | Dzēst vēsturi Rezultātos izdzēš arī vadītāja paša treniņus | 0.91.0 | – | built | 04-02 | – | 6367108 | aprobācijas solis (pievieno, kad nonāk testa vidē) |
| B-19 | Atvērts logs paliek virsū citai lapai pēc pārlūka „Atpakaļ” | 0.91.0 | – | built | 02-01 | – | 6367108 | aprobācijas solis (pievieno, kad nonāk testa vidē) |
| B-20 | Teksti saka, ka dati ir tikai šajā pārlūkā, lai gan ir sinhronizācija | 0.91.0 | – | built | 04-08 | – | 6367108 | aprobācijas solis (pievieno, kad nonāk testa vidē) |
| B-21 | Dalībnieki, grupas, profils un kursa progress nav piesaistīti kontam | 0.91.0 | – | atvērts | 04-08 | – | – | aprobācijas solis, labojums |
| B-22 | Iestatījumos un privātuma iestatījumos teksts „tikai šajā pārlūkā” neatbilst sinhronizācijai | 0.91.0 | – | atvērts | 04-08 | – | – | aprobācijas solis, labojums |
| B-23 | Telefonā vadītāja adreses rāda sākumu, bet lapas nosaukums ir cits | 0.91.0 | – | atvērts | 02-01 | – | – | aprobācijas solis, labojums |
| B-24 | Lietotājs nevar izdzēst savu kontu un tā datus no licenču servera | 0.91.0 | – | atvērts | 10-01, 12-03 | – | – | aprobācijas solis, labojums |
| B-25 | Privātuma politikas sākums saka „neglabā tavus datus savā serverī”, bet licenču serveris glabā kontu | 0.91.0 | – | atvērts | 12-03 | – | – | aprobācijas solis, labojums |
