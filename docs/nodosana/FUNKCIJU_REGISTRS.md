# Funkcionalitātes un prasību reģistrs

Ģenerēts ar [registri.py](registri.py) no CONTROL datiem (`progress/data.json`, 2027-01-02T18:49:14Z) un [CHANGELOG](../../CHANGELOG.md). Identifikatori ir tie paši, kas CONTROL panelī. Jāņa sākotnējie formulējumi un papildinājumu vēsture: [prasību reģistrs](../DRYRAY_PLANS.md#jāņa-prasību-reģistrs) un [uzdevumi](../uzdevumi/).

Kolonnas: U uzbūvēts, A automātiski pārbaudīts (imitācija), T testa vidē, Ap Jāņa praktiski apstiprināts, P publicēts.

## 00. Pārņemšana un pamats

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 00-01 | Visu veco versiju inventarizācija, audits un saglabāšana GitHub | apvienots | – | main | jā | n/a | n/a | n/a | n/a | – | – |
| 00-02 | Pamatversija D3 sakārtota (0.13.0); pauze un iestatījumu saglabāšana atjaunota | publicēts | 0.13.0 | main | jā | jā | n/a | – | jā | – | – |
| 00-03 | Jaunā saskarne ar šūnām, LV un EN (0.14.0) | publicēts | 0.14.0 | main | jā | jā | n/a | – | jā | – | – |
| 00-04 | Stabilitāte, automātiskie testi, instrukcijas, licenču uzskaite (0.15.0) | publicēts | 0.15.0 | main | jā | jā | n/a | – | jā | – | – |
| 00-05 | Izglītības režīms un aktivitāšu redaktors (0.16.0–0.17.0) | publicēts | 0.16.0 | main | jā | jā | n/a | n/a | jā | – | Vēlāk izņemts no galvenās navigācijas, saglabāts vēsturē. Aprobācija neattiecas: sadaļa ir arhīvā (lēmums L7, 28.12.) |
| 00-06 | Produkta platforma (0.18.0) | publicēts | 0.18.0 | main | jā | jā | n/a | – | jā | – | – |
| 00-07 | Spoguļošana: kameras attēls apgriezts pa kreisi un pa labi | gaida aprobāciju | 0.55.1 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju |
| 00-08 | Izglītības režīms netiek turpināts, paliek arhīvā | atlikts | – | – | – | n/a | n/a | n/a | – | – | Tavs lēmums |

## 01. Dzinēja atdalīšana

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 01-01 | Uztveršanas dzinējs atdalīts, uzvedība nemainīta (0.19.0) | publicēts | 0.19.0 | main | jā | jā | n/a | – | jā | – | – |

## 02. Lietotāja ceļš, DRYRAY nosaukums, drošība

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 02-01 | Jaunā saskarne, DRYRAY nosaukums, drošības animācijas (0.20.0–0.20.1) | publicēts | 0.20.0 | main | jā | jā | jā | – | jā | B-14, B-19, B-23 | – |
| 02-02 | Kameras skats treniņā, izvēle «Kamera / Grafiskais», BOOT, telefona labojumi (0.21.1–0.21.3) | publicēts | 0.21.1 | main | jā | jā | jā | – | jā | – | – |
| 02-03 | Jauna kājene, informācija par rīku, privātuma politika | publicēts | – | main | jā | jā | jā | – | jā | – | – |
| 02-04 | Codex dizaina audits un sakārtošana (0.46.x) | publicēts | 0.46.0 | main | jā | jā | jā | – | jā | B-03 | – |
| 02-05 | Pilna šāviena cikla animācija (ceļš līdz šāvienam) | plānots | – | – | – | – | – | – | – | – | – |
| 02-06 | Šāvienu animācija un analīze vadītāja grupas skatā | publicēts | 0.43.0 | main | jā | jā | jā | – | jā | – | Jau bija izdarīts: atskaņošana 0.21.3, „Analizēt” 0.43.0, publicēts; uzskaitē bija palicis „plānots”. Praktiski nav aprobēts |

## CF. Testa un publiskā vide

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| CF-01 | Cloudflare testa vide ar frāzi un publiskā vide (0.20.2) | publicēts | 0.20.2 | main | jā | jā | jā | – | jā | – | – |
| CF-02 | Ātrais ceļš sīkiem labojumiem testa vidē | apvienots | – | main | jā | jā | jā | – | n/a | – | – |
| CF-03 | Publiskā vide darbojas pa īstam, ar īstu kameru (nevis demonstrācija) | publicēts | 0.49.3 | main | jā | jā | – | – | jā | – | Publicēta 0.49.3 ar īstu kameru; praktiski vēl neesi apstiprinājis |

## T. Uztveršana un tveršana

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T-01 | Auto kalibrācija, mērķa kustības paziņojums, sarkanais lāzers uz gaiša fona (0.21.4–0.21.6) | publicēts | 0.21.4 | main | jā | jā | jā | – | jā | – | Jāpārbauda ar īstu aprīkojumu |
| T-02 | Viena kamera ņem vairākus mērķus | Jānis apstiprināja | – | main | jā | jā | jā | jā | jā | – | – |
| T-03 | Tvert trāpījumus ap mērķi, slēdzis «Tvert / Netvert» (0.50.0) | Jānis apstiprināja | 0.50.0 | r9jpnf | jā | jā | jā | jā | – | – | Tava ziņa 28.12.: darbojas tavā pārbaudē (visticamāk 0.51.0) |
| T-04 | Tveršanas slēdzis katra dalībnieka logā, kopējais paliek (0.51.0) | gaida aprobāciju | 0.51.0 | r9jpnf | jā | jā | jā | – | – | – | – |
| T-05 | Zonas stūrus velk brīvā formā (0.51.0) | gaida aprobāciju | 0.51.0 | r9jpnf | jā | jā | jā | – | – | – | – |
| T-06 | Vairāki izslēgti laukumi, kuros trāpījumus neskaita (0.51.0) | Jānis apstiprināja | 0.51.0 | r9jpnf | jā | jā | jā | jā | – | – | Tava ziņa 28.12.: darbojas tavā pārbaudē (visticamāk 0.51.0) |
| T-07 | Poga «pietuvināt mērķi / pilns skats» (0.51.0) | gaida aprobāciju | 0.51.0 | r9jpnf | jā | jā | jā | – | – | – | – |
| T-08 | Tveršanas iespējas arī individuālajā treniņā (0.51.0–0.52.0) | gaida aprobāciju | 0.51.0 | r9jpnf | jā | jā | jā | – | – | – | – |
| T-09 | Vienai personai vairāki mērķi vienas kameras attēlā; sērija kopīga vai katrā mērķī (0.52.0) | gaida aprobāciju | 0.52.0 | r9jpnf | jā | jā | jā | – | – | – | – |
| T-10 | Tuvināšana mērķa logā (0.55.0) | gaida aprobāciju | 0.55.0 | r9jpnf | jā | jā | jā | – | – | – | 0.55.0 testa vidē, gaida tavu pārbaudi |
| T-11 | Katram dalībniekam sava lāzera krāsa un savs netveršanas lauks; vēlāk IR filtri un citas kameras | gaida aprobāciju | 0.55.0 | r9jpnf | jā | jā | jā | – | – | – | 0.55.0 testa vidē, gaida tavu pārbaudi |
| T-12 | Telefona kadru skaita rādītājs un brīdinājums | gaida aprobāciju | 0.55.0 | r9jpnf | jā | jā | jā | – | – | B-02 | 0.55.0 testa vidē, gaida tavu pārbaudi |
| T-13 | Telefons īsi glabā trāpījumus, līdz dators apstiprina | plānots | – | – | – | – | – | – | – | B-02 | Atrasts: ar maz kadriem īsi uzliesmojumi nepienāk (25 no 30 pazuda) |
| T-14 | Tuvināšanas lodziņā izvēle «nemainīt loga izmēru, mainīt skatu» | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju |
| T-15 | 10 sekunžu atskaite tveršanas laukumam | gaida aprobāciju | 0.65.0 | r9jpnf | jā | jā | jā | – | – | B-05 | Testa vidē kopš 0.65.0, labots 0.66.1 (B-05) |
| T-16 | Tuvināšanas poga loga augšējā pogu rindā, nevis kameras attēla vidū | gaida aprobāciju | 0.61.1 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.1; pārbaudīts tikai ar imitāciju |

## 03. Savienojums, dalībnieku telefoni un nodarbības gaita

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 03-01 | Telefons kā datora kamera, arī mobilajos datos; vairāki telefoni (0.27.0) | Jānis apstiprināja | 0.27.0 | main | jā | jā | jā | jā | jā | B-01, B-02 | – |
| 03-02 | Dalībnieka telefons ar savu mērķi (0.28.0) | Jānis apstiprināja | 0.28.0 | main | jā | jā | jā | jā | jā | – | Apstiprināji 27.12.: «funkcija arī darbojas» |
| 03-03 | QR skeneris un savienojumi ar īstām ierīcēm (0.47.0) | Jānis apstiprināja | 0.47.0 | main | jā | jā | jā | jā | jā | – | – |
| 03-04 | Pieteikšanās anketa sūta datus vadītājam | Jānis apstiprināja | – | main | jā | jā | jā | jā | jā | B-16, B-17 | Apstiprināta tikai anketa |
| 03-05 | Nodarbības gaita: rinda, izloze, «Esmu pozīcijā», «UGUNI», paziņojumu zvaniņš, vēsture telefonā | publicēts | – | main | jā | jā | jā | – | jā | – | Publicēta; visa gaita ar īstām ierīcēm nav apstiprināta |
| 03-06 | 34 aprobācijas punkti (25.12.) un 29 punkti (26.12.) | publicēts | – | main | jā | jā | jā | – | jā | – | Izlaboti un publicēti; atsevišķi katru neesi apstiprinājis |
| 03-07 | Apmācība pirms pozīcijas un kļūdu analīze | Jānis apstiprināja | – | main | jā | jā | jā | jā | jā | – | Apstiprināji Codex apmācības sadaļu; kļūdu analīzi atsevišķi nē |
| 03-08 | 14 funkcionālie punkti F01–F24 no V0.46.0 (0.47.0) | publicēts | 0.46.0 | main | jā | jā | jā | – | jā | F01, F02, F08, F09, F11, F15, F16, F17, F19, F20, F21, F22, F23, F24 | – |
| 03-09 | Kļūdaina trāpījuma neieskaitīšana (B06) un atskaņošana dalībniekam (B09) | publicēts | – | main | jā | jā | jā | – | jā | – | – |
| 03-10 | «Turpināt» pozīcijā, pogas vienā rindā, milimetri analīzē (0.49.0) | publicēts | 0.49.0 | main | jā | jā | jā | – | jā | – | – |
| 03-11 | Iemesls pie neaktīvas pogas «Uz treniņu» (0.49.1–0.49.2) | publicēts | 0.49.1 | main | jā | jā | jā | – | jā | – | – |
| 03-12 | Rezultātu un rindas ekrāns otram displejam vai projektoram | publicēts | – | main | jā | jā | jā | – | jā | – | Ar projektoru nav pārbaudīts |
| 03-13 | Izstrādātāja režīms ar darbību žurnālu | publicēts | – | main | jā | jā | jā | – | jā | – | – |
| 03-14 | Darbs bez interneta (03.f), QR abos virzienos | plānots | – | mwjxn4-03f | – | – | – | – | – | – | 1.0 obligāts (L36, 01.01.), pēc tiešsaistes funkcijām (L18). Nepabeigts zarā mwjxn4-03f; jāpārnes uz jauno kodu |
| 03-15 | Lapa atveras bez interneta, un tajā strādā mērķa atrašana un lāzera uztveršana | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.84.0 (sw.js), pārbaudīts ar imitāciju; ar īstu ierīci nav pārbaudīts |

## 04. Google konts un sinhronizācija

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 04-01 | Konta, datu un privātuma pamati (0.21.0) | publicēts | 0.21.0 | main | jā | jā | jā | – | jā | – | – |
| 04-02 | Sēriju vēsture ierīcē, grafiki, analīze, grupas, CSV eksports, bez limita (0.22.0–0.24.1) | publicēts | 0.22.0 | main | jā | jā | jā | – | jā | B-15, B-18 | – |
| 04-03 | Google pieslēgšanās klients tavā kontā | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | – | Klientu tu izveidoji 01.01.; Client ID ielikts programmā (testa vidē kopš 0.84.0). Ar īstu Google kontu vēl nav pārbaudīts. Pirms publicēšanas Google konsolē „Publish app” · Standarts S04 |
| 04-04 | Pieslēgšanās ar Google un sinhronizācija ar Drive | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.84.0, pārbaudīts tikai ar imitētu Google · Standarts S04 |
| 04-05 | Progresa līkne, datu lejupielāde un dzēšana | gaida aprobāciju | 0.75.0 | r9jpnf | jā | jā | jā | – | – | – | Līkne ar rekordu un nedēļas pēc kārtas; datu lejupielāde un dzēšana jau bija. Testa vidē kopš 0.77.0 |
| 04-06 | Vēsturi saglabāt Google kontā (arī dalībniekam) | izstrādē | – | – | – | – | – | – | – | – | Savi individuālie rezultāti sinhronizējas (testa vidē kopš 0.84.0, imitācija). Dalībnieka „Saglabāt sev” ir 09-04 un vēl nav |
| 04-07 | Cita veida kontu reģistrācija, ne tikai Google | atlikts | – | – | – | – | – | – | – | – | Nākamajās versijās (L28, 01.01.) |
| 04-08 | Vadītāja nodarbību dati ar dalībnieku vārdiem sinhronizējas starp viņa ierīcēm caur Google Drive | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | B-20, B-21, B-22 | Testa vidē kopš 0.84.0 ar atsevišķu paroli (L41), pārbaudīts tikai ar imitētu Google |
| 04-09 | Sākuma lapa pirms pieslēgšanās: informācija par rīku, Google poga dizainā, interaktīvs šūnu fons, abonementu kartītes individuāli un organizācijai (makets, gaida lēmumu) | waiting | – | – | – | – | – | – | – | – | – |

## 05. Vingrinājumi, dueļi, mērķi, projektors

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 05-01 | Individuālie veidi un seši dueļi | gaida aprobāciju | 0.57.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju |
| 05-02 | Taktiskie vingrinājumi ar laiku un signālu | gaida aprobāciju | 0.57.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju |
| 05-03 | Jauni mērķi: silueti, ķīlnieks, galva, figūras ar cipariem, punkti 1–10, sektoru disks, vadības lapa | gaida aprobāciju | 0.57.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju |
| 05-04 | Mērķu bibliotēka, komplekti pa 4 ar logo, drukāšana pēc vingrinājuma | gaida aprobāciju | 0.57.0 | r9jpnf | jā | jā | jā | – | – | B-12 | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju |
| 05-05 | Vingrinājumi arī individuālajā profilā | gaida aprobāciju | 0.57.0 | r9jpnf | jā | jā | jā | – | – | B-10, B-12 | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju |
| 05-06 | Vingrinājumi vadītāja nodarbībā | gaida aprobāciju | 0.72.0 | r9jpnf | jā | jā | jā | – | – | B-10, B-12 | – |
| 05-07 | Projektora mērķis (duelējošais koks) jaunā logā, kalibrācija bez stūra kodiem | Jānis apstiprināja | 0.59.0 | r9jpnf | jā | jā | jā | jā | – | – | Provizoriski darbojas (tava pārbaude 28.12.); iespējami vēlāki uzlabojumi |
| 05-08 | Citas projektora spēles: krītoši un kustīgi mērķi, ātrums, izsekošana, virtuāla šautuve | plānots | – | – | – | – | – | – | – | – | Pēc 1.0 (L18, 30.12.) |

## 06. Trases un taktiskie uzdevumi

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 06-01 | Vairākas kameras: plāns apstiprināts un uzbūvēts (sākotnēji: Vairākas kameras: plāns apstiprināts, vēl nav uzbūvēts) | gaida aprobāciju | 0.64.0 | r9jpnf | jā | jā | jā | – | – | – | 0.56.0–0.64.0, testa vidē |
| 06-02 | Vairākas kameras individuālajā un vadītāja režīmā, vingrinājumi pa kamerām | izstrādē | – | – | – | – | – | – | – | – | Uzbūvēts pa daļām un ir testa vidē: 06-01, 06-04, 06-14, 05-06. Atliek pārbaude ar īstām kamerām; trases ir 06-03 |
| 06-03 | Trases ar stacijām, laiks starp tām, «šaut / nešaut» un secība | gaida aprobāciju | 0.86.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē: 2–8 stacijas ar savu uzdevumu un kameru, pārejas laiks, sods, pārrāvums vidū, individuāli un nodarbībā. Pārbaudīts tikai ar imitāciju. Telefonu pievienot bez interneta vēl nevar (03-14) |
| 06-04 | Vairākām kamerām der gan telefoni, gan USB kameras | gaida aprobāciju | 0.64.0 | r9jpnf | jā | jā | jā | – | – | – | USB kameras un telefoni, testa vidē; ar īstu aprīkojumu vēl jāpārbauda |
| 06-05 | IP kameras (ieplānot, vēlāk) | plānots | – | – | – | – | – | – | – | – | Pēc 1.0 (L18, 30.12.) |
| 06-06 | Līdz 12 mērķiem katrai personai, ar atšķirīgiem stūru kodiem | gaida aprobāciju | 0.62.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju |
| 06-07 | Poga, kas izvēlēto kameru izliek lielajā logā; lielais laukums sadalās pa kamerām un vienā logā var redzēt abus mērķus | gaida aprobāciju | 0.62.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.62.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 06-08 | Maināms paneļu platums ar rokturi (kā RouteMaster) | gaida aprobāciju | 0.62.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.62.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 06-09 | Dalībnieka loga pogas izkārtot pa visu platumu (vispirms makets) | gaida aprobāciju | 0.66.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.66.0 |
| 06-10 | Panelī „Mērķis un kamera” mērķu pogas 1–12 nav saspiestas vienā rindā un 10–12 nelūzt (vispirms makets) | gaida aprobāciju | 0.66.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.66.0 |
| 06-11 | Mērķis nav rezervēts un pārliekams uz citu logu | gaida aprobāciju | 0.66.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.66.0 |
| 06-12 | Kameras veida izvēle katrai kamerai | gaida aprobāciju | 0.71.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.71.0 |
| 06-13 | Telefona priekšējās vai aizmugurējās kameras izvēle | gaida aprobāciju | 0.71.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.71.0 |
| 06-14 | Vairākas kameras ar vairākiem mērķiem katrā (papildu iespēja) | gaida aprobāciju | 0.71.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.71.0 |
| 06-15 | Vadītājs var noņemt dalībnieku no pozīcijas | gaida aprobāciju | 0.67.0 | r9jpnf | jā | jā | jā | – | – | – | – |
| 06-16 | Poga iziešanai no režīma „tver ap mērķi” | gaida aprobāciju | 0.66.2 | r9jpnf | jā | jā | jā | – | – | – | – |
| 06-17 | Loga izmēru rokturi vadītāja logos | gaida aprobāciju | 0.67.0 | r9jpnf | jā | jā | jā | – | – | – | – |
| 06-18 | Līdz 8 vienlaicīgām pozīcijām (F09, Studio ST15; apstiprināts 29.12.) (sākotnēji: Vairāk par 4 dalībniekiem (piedāvāti 8, nav apstiprināts)) | gaida aprobāciju | 0.71.0 | r9jpnf | jā | jā | jā | – | – | – | – |
| 06-19 | Kontroles lapa dalībnieka logā: pārvietojams lodziņš, visos scenārijos, vairākas lapas (universāla vai vienam dalībniekam), tveršana ap mērķi to apiet | gaida aprobāciju | 0.69.0 | r9jpnf | jā | jā | jā | – | – | B-13, B-11 | – |
| 06-20 | F01–F10: režīmu sakārtošana, rezultāti pa mērķiem (plāns: https://claude.ai/artifact/QjLXxy77Y9NJph9yNXBPB9) | gaida aprobāciju | 0.72.0 | r9jpnf | jā | jā | jā | – | – | – | – |
| 06-21 | Vingrinājumi arī vadītāja nodarbībā (pēc 0.72.0, atsevišķs solis) | atcelts | 0.72.0 | r9jpnf | jā | jā | jā | – | – | – | Atkārto 05-06; uzskaita tur |
| 06-22 | Vadības lapas lodziņš: maināms izmērs, ko atceras, stūru kodi, zils uztveres laukums un pogu krāsas (sākt zaļa, apturēt sarkana, notīrīt dzeltena) | gaida aprobāciju | 0.81.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.81.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 06-23 | Rokturi starp dalībnieku logiem, kameru logiem un pie sānu paneļa: vienmēr redzami, ar līniju caur vidu | gaida aprobāciju | 0.81.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.81.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 06-24 | Vadības lapas uzraksti: lodziņā, kura lapa un ko tā vada, norāde par otru lapu; uz drukātās lapas liels „LAPA 2” vai „VISI”; sarkanā maska lodziņā pēc vadības lapas sliekšņa; starta atskaite 3, 2, 1 vienāda no lapas un ar pogu, arī precizitātes vingrinājumos (sākotnēji: Vadības lapas uzraksti: lodziņā, kura lapa un ko tā vada, norāde par otru lapu; uz drukātās lapas liels „LAPA 2” vai „VISI”) | gaida aprobāciju | 0.81.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.81.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 06-25 | Vadības lapa der visos vingrinājumos (viens šāvējs vai vingrinājums: ar jebkuru numuru), pasaka iemeslu, ja sākt nevar; lodziņu velk līdz visām loga malām | gaida aprobāciju | 0.81.1 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.82.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 06-26 | Vadības lapa iekrāsota arī lielajā kameras skatā; kodu cipari, „AUGŠA” un trāpījumu punkti pielāgojas lapas izmēram kadrā (sākotnēji: Vadības lapa iekrāsota arī lielajā kameras skatā; kodu cipari un „AUGŠA” pielāgojas lapas izmēram kadrā) | gaida aprobāciju | 0.82.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.82.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 06-27 | Pazudis mērķis: skats atiet un meklē citu lapu, par brīvu lapu jautā „Izmantot”; mērķa maiņa sērijas laikā ar slēdzi; „Netvert” pietuvina katru mērķi | gaida aprobāciju | 0.81.1 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.82.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 06-28 | Lapas veida kods (piektais kods) un nākamais drukas numurs; no divām lapām ar vienu numuru programma ņem derīgo | gaida aprobāciju | 0.81.1 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.82.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |

## 07. DRYRAY Studio

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 07-01 | Veidot, izmēģināt, saglabāt, eksportēt un importēt savus uzdevumus | gaida aprobāciju | 0.86.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē, arī izmēģināšana bez saglabāšanas nodarbībā. Pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 07-02 | Studio sāk būvēt jau tagad, paralēli pārējam | gaida aprobāciju | 0.60.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju, uz papīra nē |
| 07-03 | Pirmais Studio rīks: izvēlies mērķi un skaitu, sagatavo drukāšanai ar dažādiem stūru kodiem (nevis vienkārši «drukāt visu») | gaida aprobāciju | 0.60.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju, uz papīra nē |
| 07-04 | Studio ir sava ieeja rīkā | gaida aprobāciju | 0.60.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju, uz papīra nē |
| 07-05 | Poga «drukāt visu bibliotēku» | gaida aprobāciju | 0.60.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju, uz papīra nē |
| 07-06 | Drukājot visu komplektu, var izvēlēties, cik mērķus ar atšķirīgiem kodiem drukāt (ne obligāti 12 no katra) | gaida aprobāciju | 0.60.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju, uz papīra nē |
| 07-07 | Uztveršana 5.–48. stūru kodu komplektam | gaida aprobāciju | 0.86.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē: atpazīst lapas 1–48, vienam cilvēkam līdz 12 mērķiem. Ar īstu kameru 13–48 nav pārbaudīts |
| 07-08 | Punkti pēc mērķa zonām | gaida aprobāciju | 0.86.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē: arī brīvajā treniņā punkti pa zonām. Pārbaudīts tikai ar imitāciju |
| 07-09 | Studio no loga atver tā loga iestatīšanu, no augšējā paneļa kopējo; vizualizācijas un skaidrojumi | gaida aprobāciju | 0.83.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē: No loga tikai šī loga iestatījumi, citur kopīgie. Pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 07-10 | Ceļvedis lietotājam, līdzīgs RouteMaster. Apstiprināts: divos soļos pēc lielo izmaiņu apvienošanas; vispirms sākuma ekrāns un «Pirmā iepazīšanās», pēc tavas pārbaudes pārējais. Ikona izvēlnē, sadaļas ceļvedis no sadaļas, kopējais progress, ritināšana telefonā, jaunumu atzīme (sākotnēji: Ceļvedis lietotājam, līdzīgs RouteMaster (priekšlikums ar maketu, gaida apstiprinājumu)) | gaida aprobāciju | 0.74.0 | r9jpnf | jā | jā | jā | – | – | B-06, B-07, B-08, B-09 | – |
| 07-11 | Studio ST01–ST16, 1. solis: scenāriju bibliotēka, priekšskatījums, imports un eksports (zars claude/project-thread-pm6k14, docs/uzdevumi/07_studio.md) | gaida aprobāciju | 0.71.0 | r9jpnf | jā | jā | jā | – | – | – | – |
| 07-12 | Studio ST01–ST16 pārējie soļi: atvēršana nodarbībā, rezultātu sasaiste, profili, aprīkojums, Drive | gaida aprobāciju | 0.83.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē: Atvēršana, rezultātu sasaiste, profili, aprīkojuma pārskats, dzēšanas atzīmes. Drive pieslēdz Jāņa konts (J2). Pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| 07-13 | Jaukts vingrinājums Studio: pats izvēlies, kurus vingrinājumus un mērķus likt kopā (piemēram, figūras un gredzenus); punkti katrai lapai un kopā | gaida aprobāciju | 0.82.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē: Individuāli kopš 0.82.0, vadītāja nodarbībā kopš 0.83.0. Pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |

## 08. Izaicinājumi un pamatkurss

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 08-01 | Dienas izaicinājums | gaida aprobāciju | 0.76.0 | r9jpnf | jā | jā | jā | – | – | B-10 | Uzdevumu nosaka datums, sešu vingrinājumu saraksts; ieskaita dienas pirmo pilno sēriju. Testa vidē kopš 0.77.0 |
| 08-02 | Pamatkurss: drošība, stāja, satvēriens, tēmēšana, elpošana, mēlīte, sērija, ieskaite | gaida aprobāciju | 0.76.0 | r9jpnf | jā | jā | jā | – | – | – | Astoņas nodarbības ar skaidrojumu, paškontroli un vingrinājumu; teksti ir melnraksts, sliekšņi izslēgti līdz 11. posmam. Testa vidē kopš 0.77.0 |

## 09. Vadītāja vide

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 09-01 | Dalībnieku grupas un salīdzinājums (daļa izdarīta agrāk) | publicēts | – | main | jā | jā | jā | – | jā | – | – |
| 09-02 | Nodarbība ar visiem uzdevumu veidiem, dueļiem un trasēm | plānots | – | – | – | – | – | – | – | – | – |
| 09-03 | Rezultātu tabula PDF un CSV | gaida aprobāciju | 0.77.0 | r9jpnf | jā | jā | jā | – | – | – | Poga „Saglabāt PDF” sadaļās „Rezultāti” un „Mans progress”; CSV jau bija |
| 09-04 | Dalībnieka QR uz savu pārskatu ar «Saglabāt sev» | plānots | – | – | – | – | – | – | – | – | – |

## 10. Licences un maksa

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 10-01 | Licenču serveris: divi izmēģinājumi kontam, licenču kodi, pārbaude serverī; izmēģinājumu dati saglabājas (sākotnēji: Licenču serveris, izmēģinājumi, organizāciju vietas, kodi) | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | B-24 | Agrāk trīs izmēģinājumi un organizāciju vietas; tagad divi (L30). Organizāciju vietas ir atsevišķi: 10-06 · Standarts S02 · Izmēģinājumu dati: jaunākais lēmums L50 (bez licences vēsturi neglabā) groza L30 |
| 10-02 | Cenas un licences veids (tavs lēmums) | atlikts | – | – | – | – | – | – | – | – | Vajag līdz 1.0 (L16, 30.12.); lēmums pagaidām atlikts (L1) |
| 10-03 | Īpašnieka panelis: licenču kodi, atlaides un bezmaksas licences; licences izsniedz manuāli | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | – | L31, 01.01.; pēc 10-01. Termiņš, pagarināšana, atsaukšana un maksājuma atzīme pēc 01.01. uzdevuma · Standarts S05, S06, S08, S12 |
| 10-04 | Licences apliecība darbam bez interneta uz 30 dienām | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | – | L32, 01.01.; kopā ar 10-01 · Standarts S15 |
| 10-05 | Programmas tekstos un noteikumos divi izmēģinājumi, nevis trīs (LV un EN) | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | – | Divi izmēģinājumi kodā un tekstos (testa vidē kopš 0.84.0) · Standarts S11 |
| 10-06 | Organizāciju vietas: viena licence vairākiem vadītājiem | atlikts | – | – | – | – | – | – | – | – | Pēc 1.0: šobrīd katram vadītājam sava licence (L35, 01.01.) |
| 10-07 | Automatizēta licenču pārdošana | atlikts | – | – | – | – | – | – | – | – | Nākamajās versijās (L31, 01.01.) |
| 10-08 | Licences, izmēģinājumi, beta un lietotāji pie iekšējā DRYRAY ID; vēlāk vairāki pieteikšanās veidi bez apvienošanas pēc e-pasta | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | – | L45, 02.01. 0.88.0 testa vidē (migrācija 0003); pārbaudīts tikai imitēti · Standarts S03 |
| 10-09 | Vienots konta ceļš sākuma ekrānā, ieslēgta licences kontrole testa vidē un DRYRAY ADMIN četrās sadaļās | gaida aprobāciju | – | r9jpnf | jā | jā | jā | – | – | B-26 | L46, 02.01. 0.88.0 testa vidē; pārbaudīts tikai imitēti; gaida tavu pārbaudi · Standarts S01, S04, S05, S13, S17, S18 |
| 10-10 | Viena pilna licence; piešķiršana arī pēc e-pasta pirms reģistrācijas; fiksēts, no aktivizācijas skaitīts un beztermiņa termiņš; brīdinājumi 30, 7 un 1 dienu iepriekš; pēctermiņa nav | gaida aprobāciju | 0.89.0 | r9jpnf | jā | jā | jā | – | – | – | 0.89.0 testa vidē; pārbaudīts tikai imitēti · Standarts S08, S09, S10, S14 |
| 10-11 | Izmēģinājumu skaits un termiņš regulējams ADMIN, papildu izmēģinājumi lietotājam | gaida aprobāciju | 0.89.0 | r9jpnf | jā | jā | jā | – | – | – | 0.89.0 testa vidē; pārbaudīts tikai imitēti · Standarts S11 |
| 10-12 | ADMIN savā adresē ar Cloudflare Access un divpakāpju apstiprinājumu; darbību žurnāls, sesijas | gaida aprobāciju | 0.93.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.93.0: jaunais panelis, darbību žurnāls, sesijas (AP-204–AP-207, AP-224, AP-225). Nav: pieprasījumu limits, īpašnieks pēc pastāvīgā ID, rezerves kopijas · Standarts S06, S07 |
| 10-13 | D1 ikdienas rezerves kopijas atsevišķi, atjaunošanas pārbaude un statuss ADMIN | plānots | – | – | – | – | – | – | – | – | Audits: docs/uzdevumi/10_licences.md (zars i44km8) · Standarts S16 |
| 10-14 | Demonstrācija bez konta ar izdomātiem datiem | plānots | – | – | – | – | – | – | – | – | Audits: docs/uzdevumi/10_licences.md (zars i44km8) · Standarts S11 |
| 10-15 | Beta testētāji testa vidē pieslēdzas ar Google, ne kopīgo frāzi | plānots | – | – | – | – | – | – | – | – | Audits: docs/uzdevumi/10_licences.md (zars i44km8) · Standarts S12 |

## 11. Testēšana ar īstu aprīkojumu un dzinēja kļūdas

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 11-01 | Praktiskā sistēmas un drošības pārbaude ar īstu aprīkojumu | izstrādē | – | – | – | – | – | – | – | K19 | 28.12. ar īstu lāzeri un mērķi trāpījumi tiek tverti; pārējais vēl nav apstiprināts, arī global shutter kamera un IR lāzers |
| 11-02 | K4: auto kalibrācijas fona vērtība izlabota, jāpārbauda ar aprīkojumu | publicēts | 0.21.4 | main | jā | jā | jā | – | jā | K4 | Labojums be3d204 ir publiskajā 0.49.3 un testa 0.74.0; automātiski pārbaudīts ar imitāciju. Ar īstu aprīkojumu vēl jāpārbauda |
| 11-03 | K1: nekustīgs gaišs laukums bloķē trāpījumus | plānots | – | – | – | – | – | – | – | K1 | – |
| 11-04 | K2: IR profils bez manuālas ekspozīcijas neieskaita | plānots | – | – | – | – | – | – | – | K2 | – |
| 11-05 | K3: trāpījuma vieta nobīdīta | plānots | – | – | – | – | – | – | – | K3 | – |
| 11-06 | K5: liels gaišs laukums tiek ieskaitīts | plānots | – | – | – | – | – | – | – | K5 | – |
| 11-07 | K6: krāsu filtrs neietekmē galveno detektoru | plānots | – | – | – | – | – | – | – | K6 | – |
| 11-08 | K17: lāzers pauzes laikā tiek iemācīts kā troksnis | plānots | – | – | – | – | – | – | – | K17 | Piesardzība pēc kustības un sarkanā maska ir ar nolūku pret viltus šāvieniem (īpašnieks 31.12.): saglabāt. Vērtē tikai to, ka par troksni iemācās pašu lāzeru |

## 12. Publicēšana un pārdošana

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 12-01 | Privāts repozitorijs un domēns dryray.lv (pieejamība jāpārbauda) | plānots | – | – | – | – | – | – | – | – | – |
| 12-02 | Juridiskā persona, rekvizīti un juridiskā pārbaude | atlikts | – | – | – | – | – | – | – | – | Vajag līdz 1.0 (L16, 30.12.); lēmums pagaidām atlikts (L1) |
| 12-03 | Sākumlapa, privātuma politika, pārdošanas noteikumi | plānots | – | – | – | – | – | – | – | B-24, B-25 | – |

## 13. Sensoru mērķi

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 13-01 | Arduino mērķis caur USB, skice un shēma | atlikts | – | – | – | – | – | – | – | – | Pēc 1.0 (L33, 01.01.2027.) |

## K. Caurviju prasības

| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |
|---|---|---|---|---|---|---|---|---|---|---|---|
| K-01 | Īsi «?» skaidrojumi pie izvēlēm visā rīkā (kā Dropbox) | gaida aprobāciju | 0.58.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju |
| K-02 | Vienots dizains, pārbaude telefonā un datorā pirms nodošanas tev | apvienots | – | main | jā | n/a | n/a | n/a | n/a | – | Spēkā katrai versijai |
| K-03 | Šī progresa un plāna lapa, atjaunota ar katru ideju | gaida aprobāciju | – | v2vjrk | jā | jā | jā | – | – | – | – |
| K-04 | Dokumentācijas sakārtošana: posmu tabula, zari un nodošana atbilst šodienas stāvoklim | apvienots | – | main | jā | n/a | n/a | n/a | n/a | – | PR 31, galvenajā versijā |
| K-05 | Ja beidzas lietojuma limits, darbu saglabā un turpina, kad limits atjaunojas | apvienots | – | main | jā | n/a | n/a | n/a | n/a | – | Noteikums aģentiem, galvenajā versijā |
| K-06 | Jaunās prasības (kameras, 12 mērķi, Studio) prasību reģistrā | apvienots | – | main | jā | n/a | n/a | n/a | n/a | – | PR 35, galvenajā versijā |
| K-07 | Progresa lapu atjaunot pēc katra notikuma: obligāta prasība dokumentos | apvienots | – | main | jā | n/a | n/a | n/a | n/a | – | PR 36, galvenajā versijā |
| K-08 | Ziņot, kad gatava jaunākā dokumentācija un kad gatava jauna versija, ar to, kas tajā ir | izstrādē | – | – | – | n/a | n/a | n/a | – | – | – |
| K-09 | Progress lasāms arī AI (PROGRESS.md un data.json), saite dokumentos | apvienots | – | main | jā | n/a | n/a | n/a | n/a | – | PR 37, galvenajā versijā |
| K-10 | Balss komandas: tu saki „Uguni!” vai „Stop!”, un programma izpilda; pie pogām programma tās pati izsauc (sākotnēji: Balss komandas: programma izsauc komandas balsī) | gaida aprobāciju | 0.81.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.81.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| K-11 | Progresa lapas dizains: īstais logo, visa ekrāna platums, teksts nepārklājas | gaida aprobāciju | – | v2vjrk | jā | jā | jā | – | – | – | Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju |
| K-12 | Aprobāciju atzīmēt lapā ar komentāriem un attēliem, glabāt GitHub | gaida aprobāciju | – | v2vjrk | jā | jā | – | – | – | – | Pieslēgts privātajam repozitorijam; gaida tavu apstiprinājumu |
| K-13 | Katrai jaunai testa versijai aprobācijas tabula un saite uz to progresa lapā (dara visi aģenti) | uzbūvēts | – | r9jpnf | jā | n/a | n/a | n/a | – | – | Sākot ar 0.61.0; ierakstīts norādēs aģentiem |
| K-14 | DRYRAY CONTROL: privāts vadības sākuma ekrāns ar astoņām sadaļām, atsevišķa izvietošana | gaida aprobāciju | – | v2vjrk | jā | jā | – | – | – | – | Izvietots; vēl neesi apstiprinājis |
| K-15 | DRYRAY CONTROL nepilnību novēršana C01–C11: privātā glabātuve, sinhronizācija, uzskaite katrai versijai, punktu identifikatori, datu aizsardzība, paneļa versija, vecās adreses, testu uzskaite, publicēšanas statuss | gaida aprobāciju | CONTROL 1.1.0 | v2vjrk | jā | jā | n/a | – | n/a | – | Izvietots DRYRAY CONTROL 1.1.0; pilns aprobācijas cikls īstajā panelī ar testa datiem izturēts. Gaida tavu praktisko pārbaudi |
| K-16 | DRYRAY CONTROL: tumšā, gaišā un sistēmas tēma, palielināms teksts un pieejamības iestatījumi visās sadaļās | gaida aprobāciju | CONTROL 1.2.0 | v2vjrk | jā | jā | n/a | – | n/a | – | Tavs uzdevums 29.12. naktī. Publisko un testa rīku neaiztikt |
| K-17 | DRYRAY CONTROL aprobācijā pievienot bildes un uz tām norādīt kļūdas | gaida aprobāciju | CONTROL 1.3.0 | v2vjrk | jā | jā | n/a | – | n/a | – | Bultiņa, rāmis, aplis, teksts; gaida tavu pārbaudi |
| K-18 | DRYRAY CONTROL aprobācijā sadaļa «Piezīmes no Claude saziņas»: visas sarunā teiktās piezīmes ar stāvokli un atzīmēšanu | gaida aprobāciju | CONTROL 1.4.0 | v2vjrk | jā | jā | – | – | – | – | – |
| K-19 | Integrētais aprobācijas režīms testa vidē (P16–P25): slēdzis, ceļvedis pa soļiem, notikumu un kļūdu fiksēšana, komentāri, progress, sinhronizācija ar CONTROL, vēsture | testa vidē | – | v2vjrk | jā | jā | jā | – | – | – | 30.12.: testa vidē ar 0.74.0 (būve c578ef9). Panelis atsevišķā pārlūka logā, DRYRAY ekrānā tikai slēdzis. Jāpārbauda īpašniekam: divi monitori, telefons |
| K-20 | Visu izstrādes zaru konsolidācija vienā testa versijā | testa vidē | – | r9jpnf | jā | jā | jā | n/a | n/a | – | Pabeigta 31.12.: viss gatavais ir vienā zarā un testa vidē; jaunais tur nāk klāt pa versijām. Ārpusē darbs bez interneta (03-14) un divi atcelti vai aizstāti zari. Praktiski aprobē pašas funkcijas, nevis apvienošanu |
| K-21 | Balss: savi vārdi jebkurā valodā, mācīšana no treniņa vietas, skaņas stipruma josla, savā balsī ierakstītas komandas; uztver arī klusāk un no tālienes | gaida aprobāciju | 0.82.0 | r9jpnf | jā | jā | jā | – | – | – | Testa vidē kopš 0.82.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi |
| K-22 | Divi Claude konti strādā paralēli ar vienu dokumentāciju un vienu CONTROL | uzbūvēts | – | r9jpnf | jā | n/a | n/a | n/a | n/a | – | Darba dalījums, jau izdarītais, kopīgie faili un integrācija: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/nodosana/PARALELA_IZSTRADE.md |

## NA. Neapstiprinātas nākotnes idejas

Izstrādi nesākt. Pilnā tabula: [DRYRAY_PLANS](../DRYRAY_PLANS.md#nākotnes-attīstības-priekšlikumi-na01na27).

| ID | Ideja |
|---|---|
| NA01 | Automātiska datu rezerves kopēšana un atjaunošana citā ierīcē |
| NA02 | Profesionāli individuālie, grupu un nodarbību PDF pārskati |
| NA03 | Instruktora (vadītāja) piezīmes pie nodarbības un dalībnieka kartītes |
| NA04 | Dalībnieka ilgtermiņa kartīte, apmeklējums un dalības vēsture |
| NA05 | Vadītāju darba un sistēmas izmantošanas statistika |
| NA06 | Privāta saglabāto konfigurāciju kopīgošana ar saitēm |
| NA07 | Organizācijas koplietojama dokumentu un apstiprināto materiālu bibliotēka |
| NA08 | Strukturēti mācību kursi ar apguves uzskaiti |
| NA09 | Zināšanu pārbaudes pirms un pēc kursa, īpaši par drošību |
| NA10 | Vadītāja prezentāciju un zināšanu aptauju vide |
| NA11 | Kursa apguves apliecinājumi |
| NA12 | Nodarbību audio un video dokumentēšana ar privātuma un datu aizsardzību |
| NA13 | Gatavi aprīkojuma komplekti un lietotāju atbalsta sistēma |
| NA14 | Specializētas VR un vairāku projekcijas ekrānu sistēmas (tikai izvērtēt) |
| NA15 | Organizāciju pārvaldība: vairāki vadītāji, administrators, grupas, piekļuves tiesības |
| NA16 | Papildu valodas un starptautisks lietotāju atbalsts |
| NA17 | Telefons kā specializēta mērķa ierīce: drošuma, iespējamības un saderības izpēte |
| NA18 | Trešo pušu elektronisko mērķu savietojamības izvērtējums |
| NA19 | Vienots ārējo ierīču un aprīkojuma reģistrs Studio |
| NA20 | Atbalstīto ierīču, aprīkojuma un ražotāju saderības katalogs |
| NA21 | Ierīču savienojumu statusa un kļūdu pārskats |
| NA22 | DRYRAY aparatūras un programmatūras ekosistēmas ilgtermiņa koncepcija |
| NA23 | Ārējo sensoru un trigeru integrācijas perspektīva (mēlītes nospiediens, pārlādēšana, magazīnas maiņa, citas fiziskas darbības) |
| NA24 | Sadarbība ar specializētā aprīkojuma un sensoru ražotājiem (izpētes piemēri: Mantis, iDryfire, Laser Ammo un citi) |
| NA25 | Oficiālo API, SDK un datu apmaiņas iespēju izvērtēšana |
| NA26 | Partnerību, kopīgu produktu un licencēšanas modeļu izpēte |
| NA27 | Saderības un partnerību pārvaldības koncepcija |

## Iespējas un izmaiņas pa versijām

Katrs CHANGELOG ieraksts ar identifikatoru, no pirmās versijas. Ietver arī labojumus, tāpēc tas nav unikālu funkciju skaits.

| ID | Versija | Ieraksts |
|---|---|---|
| V0.93.0-01 | 0.93.0 | B-26: kur ir licences kontrole (testa vidē), bez pieslēgšanās nav pieejama ne izvēlne, ne ceļvedis, ne kāda sadaļa pēc adreses, ne mērķu drukas, projektora un izstrādātāja lapas. Paliek pieslēgšanās, pievienošanās nodarbībai ar kodu vai QR, „Kā iegūt licenci”, privātuma politika un noteikumi. Tā ir saskarnes slēdzene; datus un tiesības sargā serveris. |
| V0.93.0-02 | 0.93.0 | DRYRAY ADMIN savā adresē pārbūvēts pēc apstiprinātā maketa (L57): galvene ar versiju, valodu un konta izvēlni, sānu navigācija (Pārskats, Lietotāji, Licences, Izmēģinājumi, Beta testētāji, Statistika, Sistēma un audits), kartītes, tabulas, telefonā bloki. Ielādējot nerāda nulles; servera kļūdā ir paziņojums un „Mēģināt vēlreiz”. |
| V0.93.0-03 | 0.93.0 | Jauns: licences, kas drīz beidzas, licenču stāvokļi, anketu iesniegumi, darbību žurnāls, ADMIN sesijas ar anulēšanu; „Iziet” anulē sesiju serverī (migrācija `0007`). |
| V0.93.0-04 | 0.93.0 | Publiskās vides kolonna un rezerves kopiju statuss godīgi rāda, ka to vēl nav. Pārbaudīts tikai imitēti. |
| V0.92.0-01 | 0.92.0 | Vienā pārlūkā vairākiem kontiem katram ir savi dalībnieki, grupas, profils, kursa progress, nodarbība, rezultāti, scenāriji un sinhronizācijas izvēle; izrakstoties konta datus nerāda, atkal pieslēdzoties tie ir vietā. Eksports un „Izdzēst datus” skar tikai savu kontu (B-21). Tā ir nodalīšana programmā, ne šifrēšana. |
| V0.92.0-02 | 0.92.0 | Iestatījumu un privātuma lapas teksts atbilst sinhronizācijai (B-22); telefonā vadītāja adreses pārvēršas par sākumu ar atbilstošu nosaukumu (B-23). |
| V0.92.0-03 | 0.92.0 | Saglabājot grupu ar esošu nosaukumu, prasa apstiprinājumu; pārdēvēta vai noņemta anketas lauka dati nepazūd; vadītāja iesāktais teksts nepazūd, kad piesakās cits; „Dzēst vēsturi” dzēš tikai redzamās sērijas; pārlūka „Atpakaļ” aizver atvērtu logu; teksti par datu glabāšanu atbilst sinhronizācijai; atjaunota palīdzība un instrukcijas (B-15 līdz B-20, Outland konts). |
| V0.92.0-04 | 0.92.0 | Vides žetonu pie logotipa vairs nav nekur; testa vidē atgriezta agrākā mazā zīme augšā centrā „TESTA VIDE · versija” (arī ADMIN adresē), publiskajā vidē zīmes nav (L54). |
| V0.92.0-05 | 0.92.0 | Sākuma ekrāns pēc apstiprinātā maketa: „Pieslēgties ar Google” (izmēģinājumu skaits no ADMIN iestatījumiem) un „Pievienoties nodarbībai, Bez konta” kā divas vienādas kartītes; zem tām „Demonstrācija” (Izstrādē) un „Kā iegūt licenci”; galvenē ceļvedis un izvēlne. |
| V0.92.0-06 | 0.92.0 | „Mans konts” pēc maketa: sānu navigācija (Pārskats, Licence un izmēģinājumi, Beta programma, Dati un sinhronizācija, Privātums); licences statuss, termiņš un brīdinājumi, licenču vēsture, izmēģinājumu limits un atlikums, bezsaistes apliecības statuss, Google Drive. Nepieslēgtam tās vietā ir pieslēgšanās; izrakstīšanās atgriež sākumā. |
| V0.92.0-07 | 0.92.0 | Testa serveris paša konta atbildē pievieno izmēģinājumu limitu, licenču vēsturi, iesniegtās anketas un atbrīvojumus (bez kodiem un piezīmēm, bez jaunas datu glabāšanas). |
| V0.92.0-08 | 0.92.0 | Pārbaudīts tikai imitēti. |
| V0.91.0-01 | 0.91.0 | Testa vidē DRYRAY ADMIN ir savā adresē `dryray-admin-test.cadet-latvia.workers.dev` (Worker `dryray-admin-test`) aiz Cloudflare Access: serveris pārbauda Access parakstu un to, ka identitāte ir īpašnieks (standarts S06, S07). Kamēr Access nav piesaistīts, adrese ir slēgta un ADMIN darbojas programmā kā līdz šim. |
| V0.91.0-02 | 0.91.0 | Pēc pirmās sekmīgās ieejas jaunajā adresē publiskais API īpašnieka darbības vairs nepieņem; programmā paliek saite uz ADMIN. Lietotājiem, beta testētājiem un dalībniekiem nekas nemainās. Pārbaudīts tikai imitēti. |
| V0.90.0-01 | 0.90.0 | Pie logotipa ir vides žetons (publiskā, testa vai lokālā vide). |
| V0.90.0-02 | 0.90.0 | Testa vidē viss sākas ar pieslēgšanos: bez tās sākuma ekrānā nav izvēles „Individuāli / Vadītājs” (izņemot derīgu apliecību šajā pārlūkā un aprobācijas režīma īpašnieku). Pievienošanās nodarbībai paliek bez konta. |
| V0.90.0-03 | 0.90.0 | Sākuma ekrānā ir tā pati galvene kā pārējā programmā: konts, Studio, ceļvedis un izvēlne. |
| V0.90.0-04 | 0.90.0 | Izmēģinājumus skaita arī ierīcei (nejauša atzīme pārlūkā, migrācija 0006): jauns konts tajā pašā pārlūkā jaunus nedod; īpašnieks var piešķirt papildu. Cita ierīce vai notīrīts pārlūks to apiet. |
| V0.90.0-05 | 0.90.0 | Treniņu vēsture pieder kontam: citam kontam to nerāda, eksportā un Drive kopijā ir tikai sava; bez licences jaunu vēsturi neglabā. Dalībnieku un grupu saraksti kontam vēl nav piesaistīti. Pārbaudīts tikai imitēti. |
| V0.89.0-01 | 0.89.0 | Viena pilna DRYRAY licence (standarts V1.1, S08): atsevišķas personīgās un vadītāja licences vairs neveido; esošās licences, termiņi un vēsture saglabāti (migrācija 0004). |
| V0.89.0-02 | 0.89.0 | Trīs termiņa veidi (S09): dienas no pirmās aktivizācijas, fiksēts periods, bez termiņa. Beztermiņa jāizvēlas nepārprotami. |
| V0.89.0-03 | 0.89.0 | Licenci var piešķirt pēc e-pasta pirms pirmās pieslēgšanās; atsaukšanai vajag iemeslu; neizmantotu kodu var anulēt. |
| V0.89.0-04 | 0.89.0 | Lietotājs redz, vai licence gaida sākumu, ir apturēta, atsaukta vai beigusies, un no 30 dienām pirms beigām atlikušo laiku. |
| V0.89.0-05 | 0.89.0 | Izmēģinājumus regulē ADMIN (S11): reižu skaits, dienas no pirmās reizes un papildu izmēģinājumi vienam lietotājam; sāktos maiņa nesaīsina. Pārbaudīts tikai imitēti. |
| V0.89.0-06 | 0.89.0 | Testa servera vecie dati dzēsti, lai pārbaude sāktos no nulles (migrācija 0005, L48); pārejas perioda nav. Pirms migrācijām darbplūsma pieraksta D1 atjaunošanas punktu. |
| V0.88.0-01 | 0.88.0 | Sākuma ekrānā redzami 2 bezmaksas izmēģinājumi, Google pieslēgšanās un licences stāvoklis; konta lapā licence un koda aktivizēšana (L46). |
| V0.88.0-02 | 0.88.0 | Testa vidē ieslēgta piekļuves kontrole: bez izmēģinājuma vai licences nevar sākt jaunu treniņu vai nodarbību; iesāktu neaptur, rezultāti paliek pieejami. |
| V0.88.0-03 | 0.88.0 | DRYRAY ADMIN: Pārskats, Lietotāji, Licences, Statistika un sistēma; licenci var izsniegt tieši no lietotāju saraksta. |
| V0.88.0-04 | 0.88.0 | Licences, izmēģinājumi un beta statuss piesaistīti iekšējam DRYRAY lietotāja ID (migrācija 0003, L45). Pārbaudīts tikai imitēti. |
| V0.87.0-01 | 0.87.0 | Beta testētāju programma (L44, 10. posms): programmas nosacījumi pirms beta licences aktivizēšanas; atgriezeniskās saites anketas (#/anketa), kas gaida arī bez interneta; neaizpildīta obligātā anketa liedz sākt tikai jaunu sesiju. |
| V0.87.0-02 | 0.87.0 | DRYRAY ADMIN: sadaļa „Beta testētāji” ar anketu veidotāju, testētāju sarakstu, atbildēm, kopsavilkumu, filtriem un CSV; licenci var apturēt un beta licenci pārveidot. |
| V0.87.0-03 | 0.87.0 | Datubāzes migrācija 0002; privātuma politika un noteikumi papildināti. Pārbaudīts tikai imitēti. |
| V0.86.0-01 | 0.86.0 | Trases ar stacijām (06-03): Studio „Jauna trase” saliek 2–8 stacijas, katrai savs uzdevums, mērķis un kamera vai telefons. Rezultātā pārejas un šaušanas laiks katrā stacijā, kļūdas un kopējais laiks ar sodu (parasti 5 s par kļūdu). Darbojas individuāli un vadītāja nodarbībā. |
| V0.86.0-02 | 0.86.0 | Ja trases vidū pazūd tās stacijas kamera, kurā šauj, pulkstenis apstājas un pēc atjaunošanas trasi var turpināt. |
| V0.86.0-03 | 0.86.0 | Scenāriju bez saglabāšanas var izmēģināt arī vadītāja nodarbībā: to ieslēdz Studio vai sagatavošanas skatā, un vēsturē un tablo nekas netiek ierakstīts. Nodarbībai ar pieteiktiem dalībniekiem rezultātus saglabā vienmēr. |
| V0.86.0-04 | 0.86.0 | Brīvajā treniņā lapai ar zonām rāda punktus pēc tās zonām, arī rezultātā (07-08). Gredzenu lapai brīvajā treniņā punktu nav, tāpat kā līdz šim; brīvo treniņu nesaglabā. |
| V0.86.0-05 | 0.86.0 | Kamera atpazīst lapas ar visiem numuriem 1–48 (07-07). Vienam cilvēkam reizē ir līdz 12 mērķiem; izvēlē 13–48 atver atsevišķa poga. Pārbaudīts tikai ar imitētu kameru. |
| V0.85.0-01 | 0.85.0 | Licences (10-01, 10-03, 10-04), tikai testa videi: DRYRAY API uz Cloudflare Workers un D1 (lietotāju reģistrs, aktivizācijas kodi, 30 dienu apliecība, dienas lietojuma skaitītāji) un īpašnieka panelis DRYRAY ADMIN. Beta testētāja statuss un terminēta bezmaksas licence ar filtru un statistiku. Sākšanu vēl nebloķē. Privātuma politika papildināta. |
| V0.84.0-01 | 0.84.0 | Sinhronizācija ar Google Drive (04-04, 04-06): profila segvārds, individuālie rezultāti un to dzēšana, vingrinājums, šāvienu skaits un pamatkursa progress starp viena lietotāja ierīcēm. Stāvoklis redzams konta lapā. Vadītāja grupas, dalībnieki ar vārdiem un nodarbību rezultāti sinhronizējas arī, ar dzēšanu (04-08), bet tikai šifrēti ar atsevišķu vismaz 12 zīmju paroli; paroli atjaunot nevar. Ielikts īpašnieka Google klienta ID: poga „Pieteikties ar Google” ir ieslēgta. Pārbaudīts tikai ar imitētu Google. |
| V0.84.0-02 | 0.84.0 | Privātuma politika un noteikumi papildināti. |
| V0.84.0-03 | 0.84.0 | Testa un publiskās vides lapa pēc pirmās ielādes atveras bez interneta (03-15), ar mērķa atpazīšanas bibliotēku. Ar internetu vienmēr ielādē jaunāko versiju. Pārbaudīts tikai ar imitāciju. |
| V0.84.0-04 | 0.84.0 | Ielādes laikā vairs nerāda tekstu par START_WINDOWS.bat (B-14). |
| V0.84.0-05 | 0.84.0 | Bezmaksas izmēģinājumi ir divi, nevis trīs (10-05). |
| V0.83.0-01 | 0.83.0 | Studio scenāriju var atvērt sagatavošanā: vadītāja nodarbībai vai individuāli. Vingrinājums, attālums, pozīcijas un noteikšana jau ir ielikti, un pirms sākuma visu var mainīt. |
| V0.83.0-02 | 0.83.0 | „Izmēģināt bez saglabāšanas”: individuāli izšauj scenāriju, neko neierakstot vēsturē. |
| V0.83.0-03 | 0.83.0 | Rezultātos, vēsturē un CSV redzams scenārijs; vēsturi var filtrēt pēc tā, un scenārija skatā ir ar to šautās sērijas. |
| V0.83.0-04 | 0.83.0 | Studio jauna cilne „Iestatījumi”: no dalībnieka loga tā maina tikai šo logu, citur kopīgos iestatījumus. Tur ir arī aprīkojuma pārskats un skaidrojums, kurš iestatījums ko nosaka. |
| V0.83.0-05 | 0.83.0 | Iestatījumu profili: saglabā iestatījumus ar nosaukumu un ieliek ar vienu pogu. |
| V0.83.0-06 | 0.83.0 | Jauktos vingrinājumus var šaut vadītāja nodarbībā: programma katram dalībniekam iedala mērķus, punktus skaita katrai daļai un kopā. |
| V0.83.0-07 | 0.83.0 | Šaurākā ekrānā Studio atver arī no treniņa iestatījumiem. |
| V0.83.0-08 | 0.83.0 | Izdzēsts scenārijs vai profils atstāj atzīmi, lai tas neatgrieztos, kad būs sinhronizācija ar Google Drive. |
| V0.83.0-09 | 0.83.0 | Labots novecojis Studio teksts par punktiem pēc zonām. |
| V0.82.0-01 | 0.82.0 | Mērķa maiņa sērijas laikā: lēnā datorā, pagriežot kameru, vairs nerodas viltus trāpījums; pirms ieskaitīšanas lapas vietu izmēra no jauna. Citur uztveršana nav mainīta. |
| V0.82.0-02 | 0.82.0 | Jauktā vingrinājuma rezultātu tabula ietilpst telefonā. |
| V0.82.0-03 | 0.82.0 | Balss komandas atpazīst arī klusāk un no tālākas vietas. Mērīts ar īstu cilvēku ierakstiem un imitētu attālumu; ar īpašnieka mikrofonu vēl nav pārbaudīts. Agrāk mācītie vārdi jāiemāca no jauna. |
| V0.82.0-04 | 0.82.0 | Sākšanai un apturēšanai der savs vārds jebkurā valodā; katru var mācīt atsevišķi. Mācot daļu paraugu ņem no treniņa vietas, ar skaņas signālu par katru. |
| V0.82.0-05 | 0.82.0 | Skaņas stipruma josla, vērtējums (par klusu, laba, par skaļu, apkārt skaļi) un mikrofona izvēle. Mikrofonu var pārbaudīt arī bez mācīšanas. |
| V0.82.0-06 | 0.82.0 | Izmēģinot programma pasaka, ja vārdu nesaprata, un to var pievienot paraugiem. |
| V0.82.0-07 | 0.82.0 | Piecas komandas, ko saka programma, var ierakstīt savā balsī; ieraksti paliek šajā pārlūkā. |
| V0.82.0-08 | 0.82.0 | „Stop, stop!” un „Stop!” uzreiz pēc citas runas aptur. Ja „sākt” ir dzirdēts, bet sākt nevar, programma to pasaka. |
| V0.82.0-09 | 0.82.0 | Vadības lapa ir iekrāsota arī lielajā kameras skatā: zils laukums, stūru kodi un pogas krāsās, tāpat kā mazajā lodziņā. Agrāk lielajā skatā tā bija tikai aptumšota ar raustītu līniju un izskatījās neatrasta. |
| V0.82.0-10 | 0.82.0 | Kodu cipari, uzraksts „AUGŠA”, trāpījumu punkti ar numuriem, kustības līnija un līniju biezums pielāgojas lapas izmēram kameras attēlā; maza lapa vairs nav aizsegta. |
| V0.82.0-11 | 0.82.0 | Studio var pats salikt jauktu vingrinājumu no 2–4 daļām, piemēram, gredzenus un figūras. Katrai daļai izvēlas vingrinājumu, šāvienu skaitu vai punktus par pareizu trāpījumu un laika limitu. |
| V0.82.0-12 | 0.82.0 | Kārtība: „Visi reizē” vai „Pēc kārtas”. Pēc kārtas vienu lapu var lietot vairākām daļām. |
| V0.82.0-13 | 0.82.0 | Punktus skaita katrai daļai atsevišķi un kopā. Rezultātā un vēsturē katrai daļai ir savs mērķis ar trāpījumiem. |
| V0.82.0-14 | 0.82.0 | Katram logam ir savas daļas lapa. Ja lapas noliktas otrādi, logi samainās paši; „Sākt” ir pieejams, kad katrā logā atpazīta vajadzīgā lapa. |
| V0.82.0-15 | 0.82.0 | Pagaidām tikai individuālajā vidē. Dueļus, kārtu vingrinājumus un tos, kam pašiem vajag vairākus mērķus, jauktajā likt nevar. |
| V0.81.1-01 | 0.81.1 | Kad mērķis pazūd, skats atiet no pietuvinājuma un meklē visā attēlā. Iepriekšējo mērķi un kamerā vēl nebijušu lapu pieņem automātiski; par citu brīvu lapu pēc 3 s jautā „Izmantot” / „Neizmantot”. Cita dalībnieka lapu paņemt nevar. |
| V0.81.1-02 | 0.81.1 | Iestatījumos jauns slēdzis ar skaidrojumu (sākumā izslēgts): sērijas laikā kameru drīkst pagriezt uz citu mērķi. Iepriekšējie trāpījumi paliek, jaunos skaita otrajam mērķim, un rezultātā ir tabula pa mērķiem. |
| V0.81.1-03 | 0.81.1 | „Netvert”: ja vienai kamerai ir vairāki mērķi, katru rāda pietuvinātu savā loga daļā. Ar „Tvert” attēls ir kā līdz šim. |
| V0.81.1-04 | 0.81.1 | Ja kamerā ir vingrinājumam derīga lapa, programma to paņem, nevis paliek pie nederīgās. Ja divām lapām ir viens numurs, to pasaka un piedāvā drukāt ar citu numuru. |
| V0.81.1-05 | 0.81.1 | Ja kamerā ir divas lapas ar vienu numuru, programma ņem vingrinājumam derīgo. Sākt neļauj tikai tad, ja der abas vai nav skaidrs, kura. |
| V0.81.1-06 | 0.81.1 | Jaunām mērķu lapām apakšā pa vidu ir piektais kods, kas pasaka lapas veidu. Stūru kodi nav mainīti: agrāk drukātās lapas der, tām veidu nosaka pēc zīmējuma. Vadības lapām veida koda nav. |
| V0.81.1-07 | 0.81.1 | Drukājot programma piedāvā nākamo numuru (1–8), nevis vienmēr 1. Drukas lapā numuru var izvēlēties pats. |
| V0.81.1-08 | 0.81.1 | Tukša, gaiša siena vairs nav „Kamera ir aizsegta”, bet „Mērķis nav redzams”. „Kamera ir aizsegta” ir tikai sarkanīgam attēlam bez malām (roka); ja attēls ir vienkārši tumšs, kartīte saka „Kamera aizsegta vai ir tumšs”, un melnam attēlam „Kameras attēls ir melns”. |
| V0.81.1-09 | 0.81.1 | Kamēr kamera redz kaut vienu mērķa kodu, to par aizsegtu nesauc, arī ja attēls ir ļoti tumšs (IR kamera). |
| V0.81.1-10 | 0.81.1 | Papildu kamerām kartīte ir to pašu attēlā, arī ar atjaunošanu. Agrāk tur bija tikai paraksts. |
| V0.81.1-11 | 0.81.1 | Ja kadrā ir cita numura lapa, padoms nosauc abus numurus. |
| V0.81.1-12 | 0.81.1 | Aizņemtai kamerai savs zīmējums, telefona kamerai savs padoms. Rezultātu skatā kartīšu nav. |
| V0.81.1-13 | 0.81.1 | Nepareizai lapai ir animēta kartīte „Nav īstais mērķis” un atsevišķs lodziņš: „Atrasts” ar dzīvu kameras attēlu un „Vajag” ar vingrinājuma lapu. Kartītē ir poga „Drukāt vajadzīgo lapu”. Šaurā joslā rakstītā paziņojuma vairs nav. |
| V0.81.1-14 | 0.81.1 | Uz nepareizas lapas mērķa krāsojumu, „AUGŠA” un figūras vairs nezīmē: ap to ir tikai sarkani stūri. Ja nepareizajai lapai aizsedz stūrus, tā paliek nepareiza, līdz kamera redz veselu derīgu lapu (agrāk pēc brīža rādīja „Gatavs” un figūras). |
| V0.81.1-15 | 0.81.1 | Pirms sērijas kamerai jāredz vismaz trīs no četriem stūra kodiem. Ja divi ir aizsegti, kartīte saka „Mērķis ir aizsegts” un sākt nevar. Sērijas laikā kā līdz šim pietiek ar diviem, lai roka sēriju neaptur. |
| V0.81.1-16 | 0.81.1 | Vadības lapas poga nostrādā, kad lāzers tajā trāpa divas reizes 3 sekunžu laikā, lai roka lapas priekšā to nenospiestu (B-13). Pēc pirmā trāpījuma lodziņā ir „VĒL 1×”, paziņojums un skaņa. Der divi īsi uzplaiksnījumi, divreiz iedegts lāzers vai degošs lāzers, ko aizved prom un atgriež. Uz jaunām lapām rakstīts „TRĀPI 2×”; jau izdrukātās der arī turpmāk. |
| V0.81.1-17 | 0.81.1 | Iestatījumos (un treniņa sākumā) izvēle „Vadības lapas poga”: 2 trāpījumi (sākumā) vai 1. Lodziņš, paziņojumi, Studio un jaunas izdrukas atbilst izvēlei. |
| V0.81.1-18 | 0.81.1 | Vadības lapa der visos vingrinājumos. Vingrinājumā vai tad, ja šauj viens, der jebkura vadības lapa, arī ar cita dalībnieka numuru; agrāk tādas lapas lodziņu nerādīja un brīvajā treniņā un sērijās to nepieņēma. |
| V0.81.1-19 | 0.81.1 | Ja vingrinājumu sākt nevar (nav mērķa vai lapa ir nepareiza), vadības lapa pasaka iemeslu un poga lodziņā ir pelēka. Agrāk tā rakstīja „sākt”, bet nekas nesākās. |
| V0.81.1-20 | 0.81.1 | Vadības lapas lodziņu var aizvilkt līdz visām loga malām, arī līdz pašai augšai. |
| V0.81.1-21 | 0.81.1 | Ja vienai personai ir vairāki mērķi, katram ir pilns zīmējums: krāsojums, „AUGŠA”, gredzeni vai figūras, stūra kodi un nosaukums. Agrāk pilnu zīmējumu rādīja tikai laukā „Mērķis” izvēlētajam. |
| V0.81.1-22 | 0.81.1 | Ja jebkurš no šiem mērķiem pakustas, pazūd vai ir aizsegts, kartīte nosauc tā numuru. Kad pakustināts papildu mērķis nostājas, programma pārņem jauno vietu, kā jau galvenajam mērķim (agrāk trāpījumus rēķināja pēc vecās vietas). |
| V0.81.1-23 | 0.81.1 | Viena dalībnieka skatā attēla pogas (telefons, mērķis, tuvināt, iestatīt, pilnekrāns) ir rindā virs attēla kā vadītāja logos, nevis kolonnā uz tā. Panelis „Mērķis un kamera” vairs nav aizsegts. |
| V0.81.1-24 | 0.81.1 | Rezultātā ļoti zems mērķa attēls (četri logi un atvērti iestatījumi mazā ekrānā) vairs nerada paziņojumu „Negaidīta kļūda”. |
| V0.81.1-25 | 0.81.1 | Izmēra rokturiem starp logiem, kameru attēliem un pie sānu paneļa līnija ir visā robežas garumā, ne tikai rokturī (06-23). |
| V0.81.0-01 | 0.81.0 | Vadības lapas lodziņā rakstīts, kura lapa tā ir un ko tā vada: „Lapa 2 · Dalībnieks 2” vai „Universālā · Visi”. Ja kamera redz vēl kādu šī dalībnieka lapu, zem lodziņa tā nosaukta (piemēram, „Arī: Universālā · Visi”). |
| V0.81.0-02 | 0.81.0 | Vadības lapas lodziņā ir tā pati sarkanā maska kā mērķiem, bet pēc lapas pašas sliekšņa: redzams, kur lāzeru tobrīd var neuztvert. Ja kamera lapas kodus neredz, sarkans ir viss laukums. |
| V0.81.0-03 | 0.81.0 | Drukātajai vadības lapai liels uzraksts „LAPA 2” vai „VISI”. Jau izdrukātās lapas der arī turpmāk. |
| V0.81.0-04 | 0.81.0 | Vingrinājumu sarakstā katrai kartītei ir vajadzīgās lapas attēls, nosaukums un skaits. |
| V0.81.0-05 | 0.81.0 | „Atmiņa”: arī skatā „Grafiskais” visa lapa ir zilgani iekrāsota kā kameras attēlā, un iegaumējamās figūras izceltas atsevišķi. |
| V0.81.0-06 | 0.81.0 | „Ķīlnieks” un „Ķīlnieka duelis”: pēc signāla iekrāsots uzbrucējs; ķīlnieks paliek neiekrāsots. |
| V0.81.0-07 | 0.81.0 | Ja kamera redz divas lapas ar vienu numuru, programma to pasaka un neļauj sākt. Agrāk tā mērķi uzzīmēja starp abām lapām. |
| V0.81.0-08 | 0.81.0 | Brīdinājumi dalībnieka logā ir animētas kartītes ar iemeslu un nākamo soli: „Kamera nav atrasta” (arī atvienota, aizņemta vai neatļauta), „Kamera ir aizsegta”, „Kamera nesūta attēlu”, „Mērķis nav atrasts” un „Mērķi ir vienādi” ar pogu „Drukāt ar citu numuru”. Mērķa kartītē redzams, kurus stūra kodus kamera redz. |
| V0.81.0-09 | 0.81.0 | Aizsegtu kameru programma pamana arī tad, ja attēls nav melns (roka uz objektīva), un pasaka, ja kamera pārstāj sūtīt jaunus kadrus. Uztveršana nav mainīta. |
| V0.81.0-10 | 0.81.0 | Pazudušam mērķim vecā vieta ir pulsējoši stūri, nevis raustīta līnija ar uzrakstu pāri attēlam. |
| V0.81.0-11 | 0.81.0 | Vingrinājumi Grupēšana, Ieskaite, Bez kļūdas, Silueta zonas un Apļi uz silueta tagad sākas ar starta atskaiti 3, 2, 1 tāpat kā pārējās sērijas; agrāk tie sākās uzreiz. Starts no vadības lapas un ar pogu ir vienāds. Vingrinājumos ar nejaušu signālu paliek „Gaidi signālu”. |
| V0.80.0-01 | 0.80.0 | Balss komandas (K-10): programma balsī saka „Sagatavoties”, „Uguni” (sākot un turpinot), „Stop”, „Pauze” un „Šaušana pabeigta”, latviski vai angliski. Sākumā izslēgtas; ieslēdz „Iestatījumos” vai treniņa iestatījumu cilnē „Skaņa”. |
| V0.80.0-02 | 0.80.0 | Klausīšanās: tu saki „Uguni!”, un programma sāk vai turpina apturētu sēriju; saki „Stop!”, un tā aptur. Pogu darbība nav mainīta; nepareiza lapa vai neapstiprināta drošība neļauj sākt arī balsī. Sākumā izslēgta; katru vārdu trīs reizes pasaka programmai priekšā. |
| V0.80.0-03 | 0.80.0 | Balsi atpazīst pašā ierīcē: skaņu neieraksta un nesūta, glabājas tikai vārdu izrunas pazīmes. Pārbaudīts ar mākslīgu balsi, ne ar cilvēka balsi un šautuves troksni. |
| V0.80.0-04 | 0.80.0 | Laiku joprojām skaita no pīkstiena; „Uguni” skan uzreiz pēc tā un laikus neietekmē. |
| V0.80.0-05 | 0.80.0 | Automātiski izmanto tikai ierīcē esošu balsi. Ja latviešu balss nav, programma to pasaka un skan signāli; sarakstā var izvēlēties citu, arī tiešsaistes balsi. |
| V0.80.0-06 | 0.80.0 | Vairāku dalībnieku nodarbībā balsī izsauc tikai kopējās komandas, nevis viena loga pogas. |
| V0.79.0-01 | 0.79.0 | Katram vingrinājumam ir savas derīgās mērķa lapas (B-12). Stūra kodi pasaka tikai mērķa numuru, tāpēc programma tagad salīdzina kameras attēlu ar visu desmit lapu zīmējumiem. Ja priekšā ir cita lapa, logs nosauc redzamo un vajadzīgo, piedāvā to izdrukāt, un sēriju sākt nevar. Neskaidrā attēlā programma neaiztur. Attiecas uz visiem vingrinājumiem, dueļiem un precizitātes sērijām, arī nodarbībā; brīvajā treniņā der jebkura lapa. |
| V0.79.0-02 | 0.79.0 | Ja tā pati kamera redz arī derīgu lapu ar citu numuru, individuāli un ar draugiem logs pāriet uz to pats. Nodarbībā mērķus piešķir vadītājs. |
| V0.79.0-03 | 0.79.0 | „Atmiņa” ir uz lapas „Figūras un cipari”: pēc „Sākt” iekrāsojas trīs figūras, signāla brīdī tās pazūd, un jātrāpa tieši tajās jebkurā secībā. Trāpītā kļūst zaļa. Agrāk tā bija četru gredzenu mērķa pušu secība, ko rādīja tikai tekstā. |
| V0.79.0-04 | 0.79.0 | Vingrinājumos ar nosauktu vietu vai secību (nosauktā vieta, pulkstenis, secība, šaut / nešaut, galva, 2 krūtīs un 1 galvā, apļi, sektori, figūru secība un dueļi) vajadzīgā vieta pēc signāla iekrāsojas uz mērķa kameras un grafiskajā skatā. „Atrodi un trāpi” neiekrāso, jo meklēšana ir pats uzdevums. |
| V0.79.0-05 | 0.79.0 | Līdz signālam loga statuss ir „Gaidi signālu”, nevis „Šauj!”. |
| V0.79.0-06 | 0.79.0 | Uztveršana un punktu skaitīšana nav mainīta. Lapu atpazīšana pārbaudīta ar imitāciju un vienu īsta attēla ekrānuzņēmumu, ne ar īstu kameru. |
| V0.78.0-01 | 0.78.0 | Pēc katra vingrinājuma, dueļa un spēles rezultātā ir grafiskais mērķis ar numurētiem trāpījumiem, „Atskaņot šāvienus”, analīze (precizitāte, ātrākais un vidējais trāpījums, izkliede), poga „Analizēt” un visu šāvienu tabula. Agrāk 39 vingrinājumiem ar savu norisi (arī dienas izaicinājumā un pamatkursā) bija tikai skaitļi (B-10). Vairākiem dalībniekiem katram savs mērķis. |
| V0.78.0-02 | 0.78.0 | Zonu lapām un secībām kļūdu analīze mēra nobīdi no vietas, kurā bija jātrāpa, nevis no lapas centra; tāpat vēsturē un dalībnieka telefonā. Kur katrs šāviens ir uz citu vietu (mērķa puses, diska sektori), programma pasaka, ka kopīgas grupas analīzes nav. |
| V0.78.0-03 | 0.78.0 | Brīvajā treniņā arī ir „Analizēt”. |
| V0.78.0-04 | 0.78.0 | Projektora mērķis: pēc spēles skatuve ar katra šāviena vietu, atskaņošana, garām šāvieni un vidējais laiks starp trāpījumiem. |
| V0.78.0-05 | 0.78.0 | Uztveršana, punkti un saglabātie dati nav mainīti. |
| V0.77.1-01 | 0.77.1 | Vadības lapa: lāzera spiedieni pa pogām vairs nepazūd (B-11). Poga nostrādā arī tad, ja lāzers iedegts blakus un uz pogas uzvests, ja kādu lapas kodu brīdi nenolasa un ja punkts ir blāvāks par balto papīru blakus. Paliekošs gaismas laukums lapu bloķē ne ilgāk par 3 sekundēm, un kameras ekspozīcijas maiņa lapu vairs nepadara nejutīgu. |
| V0.77.1-02 | 0.77.1 | Pogai, uz kuru lāzeru uzved, punkts jāpatur ap ceturtdaļsekundi, tāpēc ceļā pāri „NOTĪRĪT” nekas netiek nospiests. Turēts lāzers pogu nospiež vienu reizi. |
| V0.77.1-03 | 0.77.1 | Vadības lapas lodziņš: sākumā divreiz lielāks, stūru rokturi izmēra maiņai; vietu un izmēru programma atceras, dubultklikšķis atjauno. Lapai zils uztveres laukums un stūru kodi kā mērķiem (kodus slēdz kopējais slēdzis). |
| V0.77.1-04 | 0.77.1 | Lodziņā poga ir zaļa, kad ar to var sākt, un sarkana, kad ar to var apturēt; „NOTĪRĪT” ir dzeltens, sērijas laikā blāvāks. Nospiestā poga uz brīdi iemirdzas. |
| V0.77.1-05 | 0.77.1 | Rokturi starp dalībnieku logiem, kameru logiem un pie sānu paneļa ir vienādi un vienmēr labi redzami: gaiši, ar līniju caur vidu, zem kursora zaļi; skārienekrānā lielāki. Četru logu skatā abi rokturi vairs nesakrīt vienā punktā. |
| V0.77.1-06 | 0.77.1 | Mērķu trāpījumu uztveršana un punkti nemainās. Pārbaudīts tikai ar imitāciju. |
| V0.77.0-01 | 0.77.0 | „Rezultāti” un „Mans progress”: poga „Saglabāt PDF”. Atveras pārlūka drukas logs, kur pārskatu saglabā kā PDF vai izdrukā (09-03). |
| V0.77.0-02 | 0.77.0 | Pārskatā ir atlasītās sērijas: kopsavilkums, vadītājam dalībnieku salīdzinājums, labākās sērijas mērķis ar trāpījumiem, punktiem un izklidi, un visu sēriju tabula. Izvēlētos filtrus nosauc pārskata augšā. |
| V0.77.0-03 | 0.77.0 | Pārskatu veido ierīcē; neko nesūta un jaunus datus neglabā. |
| V0.76.0-01 | 0.76.0 | „Dienas izaicinājums”: uzdevumu nosaka datums no saraksta ar sešiem vingrinājumiem. Dienā ieskaita pirmo pilno sēriju, nākamās ir treniņš. Lapā ir šodienas rezultāts, salīdzinājums ar iepriekšējo reizi tajā pašā uzdevumā un agrākie mēģinājumi. |
| V0.76.0-02 | 0.76.0 | „Pamatkurss”: astoņas nodarbības (drošība, stāja, satvēriens, tēmēšana, elpošana, mēlīte, sērija, ieskaite) ar skaidrojumu, paškontroli un vingrinājumu. Nodarbības nav bloķētas; progress saglabājas šajā pārlūkā un ir redzams sākumā un sadaļā „Mans progress”. |
| V0.76.0-03 | 0.76.0 | Nodarbību teksti ir melnraksts, līdz Jānis tos apstiprina. Vērtēšana ar punktu slieksni ir sagatavota, bet izslēgta līdz 11. posma fiziskajām pārbaudēm. |
| V0.76.0-04 | 0.76.0 | Sākuma šūnām „Dienas izaicinājums” un „Pamatkurss” vairs nav žetona „Izstrādē”. |
| V0.75.0-01 | 0.75.0 | „Mans progress”: viena vingrinājuma progresa līkne ar rekordu un pēdējo rezultātu. Punktu vingrinājumiem punkti, grupēšanai izkliede milimetros, „Ātrums” un „Uz signālu” laiks sekundēs. Vingrinājumu izvēlas filtrā; bez izvēles rāda pēdējo, kuram ir vismaz divas sērijas. |
| V0.75.0-02 | 0.75.0 | Augšā sērijas un šāvieni šonedēļ un nedēļas pēc kārtas, kurās trenēts. |
| V0.75.0-03 | 0.75.0 | Līknē ir tikai paša sērijas, ne dueļi un kopējie treniņi. Vingrinājumiem, kuru iznākums nav viens skaitlis, līknes nav, un to pasaka. |
| V0.75.0-04 | 0.75.0 | Rēķina no jau saglabātajām sērijām; jaunus datus neglabā un nesūta. |
| V0.75.0-05 | 0.75.0 | Studio: gatavie vingrinājumu un dueļu scenāriji der arī vadītāja nodarbībai (tā tie darbojas kopš 0.72.0). Duelim nodarbībā vajag vismaz divas pozīcijas, un Studio pasaka, ja scenārijam ir par maz mērķu. Agrāk saglabāto scenāriju režīms nemainās. |
| V0.74.1-01 | 0.74.1 | Ceļvedis „Novadi nodarbību”: drošības logs un drošības lauki ir divi soļi; tālāk var tikt tikai tad, kad atzīmēti visi lauki, un kartīte rāda, cik vēl palicis (B-07). |
| V0.74.1-02 | 0.74.1 | Solī „Dalībnieki” atsevišķi izskaidrota pieteikšanās ar QR kodu, vārdi, grupas, rezultātu ekrāns un „Uz treniņu” (B-08). Papildināti arī šāvienu skaita un aprīkojuma soļi. |
| V0.74.1-03 | 0.74.1 | Ceļveža sadaļā kartītes ir blīvi divās kolonnās bez tukšiem robiem (B-09). |
| V0.74.1-04 | 0.74.1 | Pārskatīti visi 13 scenāriji: „Sagatavo kameru” papildināts ar kameras izvēli, „Valoda, skaņa un ekrāns” ar valodu. |
| V31.12.2026-01 | 31.12.2026 | Komentārs pie soļa un iesākts problēmas ziņojums saglabājas pats arī bez vērtējuma, ir redzams citā ierīcē un CONTROL sadaļā „Tavi komentāri”. Soli tas neapstiprina. |
| V30.12.2026-01 | 30.12.2026 | Testa vides augšējā joslā slēdzis „Aprobācija”: atsevišķā pārlūka logā atveras panelis ar soļiem, rezultātu, komentāriem, attēliem, problēmu ziņošanu un progresu. Programma un publiskā vide nav mainīta. Apraksts: [aprobācijas režīms](../../docs/makets/aprobacijas-rezims/README.md). |
| V0.74.0-01 | 0.74.0 | Ceļvedis pārbūvēts, lai darbotos interaktīvi: gredzens ap īsto pogu un maza kartīte, kas programmu neaizsedz; pogas spiež pats lietotājs, un ceļvedis iet līdzi. Slaidu logs ir aizstāts. |
| V0.74.0-02 | 0.74.0 | 13 scenāriji visās 7 tēmās ar „Vadi mani” (telefonā bez vadītāja scenārijiem), lauks „Ko gribi izdarīt?”, „?” poga augšējā joslā, progress un iesāktais solis saglabājas šajā pārlūkā. |
| V0.73.0-01 | 0.73.0 | Jauns „Ceļvedis” (izvēlnē pirmais): 7 tēmas, kopējais un tēmas progress šajā pārlūkā. „Pirmā iepazīšanās” atver 5 vietas programmā un izceļ elementu; var turpināt, atkārtot un aizvērt. Pārējo tēmu soļi ir izstrādē. |
| V0.72.0-01 | 0.72.0 | Vadītāja nodarbībā ir pieejami visi vingrinājumi, dueļi un spēles. Dalībnieki ir tie, kas ir pozīcijās; pēc vingrinājuma sērija rindā ir ieskaitīta, rezultāts ar vārdu saglabājas vēsturē un nonāk rezultātu tablo. |
| V0.72.0-02 | 0.72.0 | Vingrinājumiem ar vairākiem mērķiem katra dalībnieka logā izvēlas vajadzīgo mērķu skaitu. |
| V0.72.0-03 | 0.72.0 | Dalībnieka telefons zonu lapas vingrinājumā rāda to pašu lapu un pareizos augstākos punktus; kārtu vingrinājumā sēriju saglabā, kad beidzies viss vingrinājums. |
| V0.71.0-01 | 0.71.0 | Vienlaicīgas dalībnieku pozīcijas 1–8 (līdz šim 1–4). Mērķiem Nr. 5–8 drukā savas lapas; logiem 5–8 ir savas krāsas; vairāk par četriem logiem ritina. |
| V0.71.0-02 | 0.71.0 | Kameras veidu (parastā web kamera vai global shutter ar IR lāzeru) izvēlas katrai kamerai atsevišķi, un veidus var kombinēt. Iestatījumu slīdņi un auto kalibrācija darbojas uz sagatavošanā izvēlētā veida kamerām. |
| V0.71.0-03 | 0.71.0 | Papildu kamera var skatīties uz vairākiem mērķiem. |
| V0.71.0-04 | 0.71.0 | Telefonā, kas darbojas kā kamera, var pārslēgt aizmugurējo un priekšējo kameru. |
| V0.71.0-05 | 0.71.0 | Studio: scenāriji abiem režīmiem (gatavie un savi), priekšskatījums, saglabāšana šajā pārlūkā, melnraksts, imports un eksports (`dryray-scenario`). |
| V0.70.0-01 | 0.70.0 | Mērķa numurs saglabājas rezultātos: saglabājot, labojot, pārlādējot, pārsūtot dalībnieka telefonam un eksportējot. Vingrinājumos tas vairs nepazūd. |
| V0.70.0-02 | 0.70.0 | Vēsturē un dalībnieka telefonā ir kopsumma un dalījums pa mērķiem, mērķa filtrs un katra šāviena mērķis. Vecākām sērijām dalījumu neizdomā, to pasaka. |
| V0.70.0-03 | 0.70.0 | CSV beigās ir kolonna „Mērķis”. |
| V0.70.0-04 | 0.70.0 | Vadītāja nodarbībā atkal atjaunojas loga lāzera krāsa. |
| V0.69.0-01 | 0.69.0 | Vadības lapa katra dalībnieka logā redzama atsevišķā pārbīdāmā lodziņā. |
| V0.69.0-02 | 0.69.0 | Vadības lapas var būt vairākas: universālā un atsevišķas dalībniekiem, katrai savi kodi; Studio izvēlas darbības apgabalu un izdrukā tās. Loga iestatījumos ir poga „Vadības lapas”. |
| V0.67.1-01 | 0.67.1 | Trāpījums pa redzamu vadības lapu dalībniekam vairs neskaitās; tveršanas lauks to apiet. |
| V0.67.0-01 | 0.67.0 | Vadītājs var noņemt dalībnieku, kas tālāk nepiedalās: poga „Noņemt, tālāk nepiedalās” uz loga joslas un pozīciju sarakstā, ar apstiprinājumu. Dalībnieka telefons rāda to pašu, ko visu izpildījušam. |
| V0.67.0-02 | 0.67.0 | Datorā starp dalībnieku logiem ir rokturi platuma un augstuma maiņai; dubultklikšķis atjauno vienādus. |
| V0.66.2-01 | 0.66.2 | Kamēr logā tver ap mērķi, augšā ir poga „Netvert ap”, kas to izslēdz šim logam. |
| V0.66.1-01 | 0.66.1 | Atskaite un lauka paplašināšanās sākas ar to pašu nosacījumu, kā paziņojums „Mērķis nav redzams”: redz mazāk par diviem stūru kodiem. Līdz šim atskaitei pietika ar vienu redzamu kodu. |
| V0.66.1-02 | 0.66.1 | Ja neredz nevienu mērķi, pēc atskaites visi lauki atgriežas uz pilno attēlu; trāpījumus tad neskaita, kamēr kāds mērķis atkal redzams. |
| V0.66.0-01 | 0.66.0 | Vadītāja dalībnieka logā, kad pogas ir savā rindā, tās aizņem visu platumu un zem ikonas ir nosaukums. |
| V0.66.0-02 | 0.66.0 | „Mērķis un kamera”: mērķu pogas 1–12 ir četras rindā, nevis visas vienā. |
| V0.66.0-03 | 0.66.0 | Iestatījumu sānu panelis un loga panelis „Mērķis un kamera” ir platāks. |
| V0.66.0-04 | 0.66.0 | Mērķis vairs nav rezervēts: arī logs bez savas kameras to neaiztur, un vadītājs mērķi var pārlikt uz citu logu (logi samainās). |
| V0.65.0-01 | 0.65.0 | Ja vienā kamerā ir vairāki dalībnieki un blakus mērķi vairs neredz, pēc 10 sekunžu atskaites tveršanas lauks paņem arī tā daļu; kad mērķi atkal redz, pēc atskaites sadalījums atgriežas. Atskaite un skaidrojums ir lauka vidū. |
| V0.65.0-02 | 0.65.0 | Katra loga iestatījumos: „Ja blakus mērķi neredz” (paplašināt vai nemainīt) un atskaites sekundes (3–60). |
| V0.64.0-01 | 0.64.0 | Vadītāja nodarbībā katram dalībniekam var pievienot vēl kameras, katrai savu mērķi: dalībnieka loga iestatījumos („Mērķis un kamera”, „Vēl kameras”) vai ar pogu „+ Pievienot kameru” logā. Šāvieni no visām krājas viņa sērijā; tabulā redz, kurā mērķī trāpīts. |
| V0.64.0-02 | 0.64.0 | Papildu kameru attēli ir dalībnieka logā zem galvenās; pieskaroties attēlu parāda visā logā. Nākamajā reizē kameras pievienojas pašas. |
| V0.64.0-03 | 0.64.0 | Ar 4 dalībniekiem papildu mērķi sākas no 5. (lapas sagatavo Studio). Rokturu starp kamerām dalībnieka logā nav; tveršana ap mērķi un izslēgtie laukumi uz papildu kamerām neattiecas. |
| V0.64.0-04 | 0.64.0 | Versija 0.63.0 atstāta tveršanas lauka atskaitei. |
| V0.62.1-01 | 0.62.1 | Labots: vadītāja skatā šauros logos dalībnieka vārds bija apgriezts („MAN…”). Tagad vārds ir savā rindā un loga pogas zem tā. |
| V0.62.0-01 | 0.62.0 | Individuālajā treniņā ar vairākām kamerām lielais laukums sadalās tik daļās, cik kameru; katru var parādīt pa visu laukumu un atgriezties pie visām. |
| V0.62.0-02 | 0.62.0 | Uz lielā laukuma poga „+ Pievienot kameru”; logu var būt līdz 12 (katram vajag savu kameru). |
| V0.62.0-03 | 0.62.0 | Starp kameru logiem ir rokturi to platuma un augstuma maiņai; dubultklikšķis atjauno vienādus. |
| V0.62.0-04 | 0.62.0 | Sānu paneļa platumu var mainīt ar rokturi (dators); dubultklikšķis atjauno. |
| V0.62.0-05 | 0.62.0 | Labots: ja papildu kameru izvēlējās par loga kameru, sānu panelī palika tās vecā rinda ar melnu priekšskatu. |
| V0.62.0-06 | 0.62.0 | Labots (no 0.61.1): šaurā logā ar 4 dalībniekiem loga pogas pārgāja divās rindās un mērķa attēls kļuva sīks. |
| V0.61.1-01 | 0.61.1 | Lupas (tuvināšanas) poga pārcelta no kameras attēla uz loga pogu rindu blakus kamerai un iestatījumiem. |
| V0.61.0-01 | 0.61.0 | Tuvināšanas lodziņā „Nemainīt loga izmēru, mainīt skatu”: „Loga lielums” tad palielina skatu logā, un to pārbīda ar peli. |
| V0.61.0-02 | 0.61.0 | Izslēgtos laukumus un tveršanas zonu var mainīt un noņemt arī testa režīmā. |
| V0.61.0-03 | 0.61.0 | Lupas poga vairs neaizsedz zonas stūra rokturi; tveršanas laukam rāmis redzams arī vienam dalībniekam. |
| V0.60.0-01 | 0.60.0 | DRYRAY Studio (poga augšējā joslā un izvēlnē): mērķu sagatavošana. Izvēlas mērķi (9 lapas) un daudzumu, vairākus mērķus vienā drukā, sākuma numuru; priekšskatījums un druka. Viena mērķa līdz 12 gabaliem; poga „Drukāt visu bibliotēku” ar izvēli, cik no katra. |
| V0.60.0-02 | 0.60.0 | Katrai lapai savs stūru kodu komplekts, līdz 48; lielākā drukā numuri pēc 48. sākas no 1. 1.–4. komplekts nemainās. Programma kamerā joprojām atpazīst 1.–4. |
| V0.60.0-03 | 0.60.0 | Punktus pēc zonām programma vēl neskaita; tas lapā atzīmēts „Izstrādē”. |
| V0.59.0-01 | 0.59.0 | „Projektora mērķis” (Izstrādē): duelis ar pagriežamām plāksnēm 1 vai 2 šāvējiem atsevišķā logā projektoram vai monitoram. Kalibrēšana bez kodiem: sākuma ekrāns parāda piecus apļus, ko kamera atrod pati; rezerves ceļš ir četri krusti, ko atzīmē ar roku. Ekspozīciju un punkta jutību iestata pati; pēc tam piecu šāvienu lāzera pārbaude parāda nobīdi. Projektora logā ir BOOT un logotips (kalibrējot ūdenszīme, spēlē stūrī). Skaita sarkanā lāzera punktus. Papīra mērķu uztveršana nav mainīta. Pārbaudīts tikai ar imitētu kameru. |
| V0.58.0-01 | 0.58.0 | Pie izvēlēm visā programmā „?” ar īsu skaidrojumu (datorā arī uzvirzot peli). Garās paskaidrojuma rindas, ko tas aizstāj, ekrānā vairs nestāv. Uztveršana un punkti nemainās. Versiju numuri 0.56–0.57 rezervēti paralēliem darbiem. |
| V0.57.0-01 | 0.57.0 | Vingrinājumi, dueļi, mērķu bibliotēka un vadības lapa (zari 0.32.0–0.37.0, skat. zemāk) pārnesti uz 0.55.0 dizainu un trāpījumu tveršanu. |
| V0.56.0-01 | 0.56.0 | Individuālajā treniņā vienam dalībniekam var pievienot vēl kameras (USB vai telefons), katrai savu mērķi, piemēram, aiz stūra. Šāvieni no visām krājas vienā sērijā ar vienu laiku; rezultātā redz, kurā mērķī trāpīts. Vienai personai līdz 12 mērķiem (5.–12. lapas druku nodrošina Studio). Pagaidām bez tveršanas ap mērķi un izslēgtajiem laukumiem papildu kamerās. |
| V0.55.1-01 | 0.55.1 | Tuvināšanas lodziņā „Spoguļattēls”: apgriež kameras skatu pa kreisi un pa labi. Trāpījumu uztveršana nemainās. |
| V0.55.0-01 | 0.55.0 | Telefona kamerai datorā redz saņemto kadru skaitu; ja to ir par maz, parādās brīdinājums, jo īss zibsnis var pazust. |
| V0.54.0-01 | 0.54.0 | Katram dalībniekam loga iestatījumos sava lāzera krāsa; noklusējumā tā, kas iestatījumos. Ar dažādām krāsām katram savi izslēgtie laukumi. IR kamerai izvēles nav. |
| V0.53.0-01 | 0.53.0 | Katrā logā tuvināšanas poga: kameras tuvinājums, attēls pa visu logu un loga lielums pārvietojamā lodziņā; „Atcelt” atjauno iepriekšējo. |
| V0.53.0-02 | 0.53.0 | Logā var tuvināt ar peles ritenīti un pārbīdīt velkot. Trāpījumu uztveršana nemainās. |
| V0.52.0-01 | 0.52.0 | Ķeksis „Vienai personai vairāki mērķi” mērķa loga iestatījumos un individuālā treniņa sānu panelī; atlasa lapas 1–4, ko lietot. Tām jābūt vienas kameras attēlā, noteikšana automātiska. Izvēlas, vai sērija ir viena visiem mērķiem vai katrā mērķī sava (individuāli lietotājs, nodarbībā vadītājs); katram šāvienam paliek mērķa numurs. |
| V0.52.0-02 | 0.52.0 | Individuālajā treniņā izslēgto laukumu slēdzis un poga sānu panelī; tur tveršanas, skata, zonas un laukumu izvēles saglabājas. |
| V0.51.0-01 | 0.51.0 | „Tvert ap mērķi” slēdzis arī katra mērķa loga iestatījumos; kopējais paliek un, pārslēdzot, attiecas uz visiem. |
| V0.51.0-02 | 0.51.0 | Tveršanas zonu veido četri brīvi velkami stūri; tā nepārsniedz dalībnieka kadra daļu, un mērķis tajā paliek vienmēr. |
| V0.51.0-03 | 0.51.0 | Izslēgtie laukumi (līdz 6 logā): sarkani svītroti, velkami aiz stūriem vai vidus; tajos trāpījumus neskaita, arī uz mērķa. Slēdzis katrā logā un kopējais. |
| V0.51.0-04 | 0.51.0 | Mērķa loga augšā poga pietuvinātam mērķim vai pilnam kameras skatam; uztveršanu tā nemaina. Bez tveršanas tā sākumā ir pelēka un piedāvā ieslēgt, turpināt bez funkcijas vai atcelt. |
| V0.50.0-01 | 0.50.0 | Zars „trāpījumi ap mērķi” (sākotnēji 0.32.0, skat. zemāk) pievienots 0.49.2: slēdzis „Tvert ap mērķi”, pēc noklusējuma izslēgts. |
| V0.49.3-01 | 0.49.3 | Publiskajā adresē imitētās demonstrācijas vietā ir īstā programma. |
| V0.49.3-02 | 0.49.3 | Noteikumi, piekļuve un lapa „Demonstrācija” atbilst īstai kamerai; „Par DRYRAY” saite uz demonstrāciju noņemta. |
| V0.49.2-01 | 0.49.2 | Iemesls pie neaktīvas „Uz treniņu” tagad ir dzeltena brīdinājuma poga vienā rindā ar pogām; tā ved uz posmu „Drošība”. 0.49.1 pelēko tekstu nevarēja pamanīt. |
| V0.49.1-01 | 0.49.1 | Kad poga „Uz treniņu” ir neaktīva, zem tās redzams iemesls: posmā „Drošība” apstiprināto punktu skaits. Bloķēšanas nosacījumi nav mainīti; treniņu var atvērt arī bez dalībniekiem. |
| V0.49.0-01 | 0.49.0 | Poga „Turpināt”: kad dalībnieks atstāj pozīciju, vadītājs var atļaut vēl sērijas tajā pašā pozīcijā vai vēl piegājienus rindas galā. |
| V0.49.0-02 | 0.49.0 | Dalībnieka telefonā „Atskaņot šāvienus” un „Analizēt” ir vienā rindā; pārējās pogas zem tām pilnā platumā. |
| V0.49.0-03 | 0.49.0 | Kļūdu analīzē nobīde un izkliede ir arī milimetros (mērķa lapai 100% mērogā). |
| V0.48.0-01 | 0.48.0 | Telefona kameru logs: ar vairākiem telefoniem šaurā vai zemā logā saturs vairs neiet ārā no kastes. Ritinās telefonu saraksts. |
| V0.48.0-02 | 0.48.0 | B06: mērķa loga poga „Labot šāvienus” vadītājam ļauj neieskaitīt kļūdaini reģistrētu šāvienu un to atjaunot. Sērijas laikā neieskaitītā vietā var šaut vēlreiz. Vēsture, kopvērtējums un dalībnieka telefons atjaunojas. |
| V0.48.0-03 | 0.48.0 | B09: dalībnieka telefonā pēc sērijas ir „Atskaņot šāvienus” ar to pašu kustību kā vadītājam, un kustības līnijas saglabājas dalībnieka vēsturē. |
| V0.47.0-01 | 0.47.0 | QR skeneris nolasa DRYRAY kodus (pievienošanās, telefona kamera, dalībnieka tāfele, savienojuma atjaunošana). |
| V0.47.0-02 | 0.47.0 | Mēlītes slīdnis: norāvienu neieskaita, atlaiž tikai līdz 2. fāzei, vajag divus šāvienus pēc kārtas. Elpošanas diagrammā „Šaut” vienreiz ciklā, ārpus pauzes sarkans. |
| V0.47.0-03 | 0.47.0 | Katram šāvējam savs mērķis arī ar vairākām kamerām; aizņemtu izvēlēties nevar. |
| V0.47.0-04 | 0.47.0 | Poga „Atjaunot savienojumu” datorā un telefonā. |
| V0.47.0-05 | 0.47.0 | Sērijas un piegājienus var mainīt pēc izlozes; paziņojumu logs aizveras ārpus tā; par mērķi ziņo tikai pozīcijā. |
| V0.47.0-06 | 0.47.0 | Komandu 3 un 14 nosaukums un komandu 3, 13 un 14 skaidrojumi; pabeigta dalība rāda „Pabeigta”. |
| V0.46.3-01 | 0.46.3 | Apmācībā palielinājums un panoramēšana notiek attēla logā. Pēc aizvēršanas atjaunojas kursa izkārtojums. Desmit kļūdu attēliem vienāds laukums ar parakstu virs apakšējās malas. |
| V0.46.2-01 | 0.46.2 | Apmācībā 30 PNG attēli, 17 soļi, sinhronas acu kartītes, slīdņa posmu gaismas, 10 kļūdu piemēri un animēts ķeksītis. Attēlus var palielināt un aizvērt ar ×. Palielinātas A/B/C kartītes un atbilžu pogas. QR priekšskatījuma galvenē pilnais logo. |
| V0.46.1-01 | 0.46.1 | V0.46.0 praktiskās aprobācijas dizaina labojumi. Kameras iestatījumi telefonā atveras dialogā, pozīcijas aizpilda rindu, mērķu priekšskatījums pielāgojas logam. Pārskatīta izvēlne, apmācība, grafika izvēles līnija un manuālā dalībnieka anketa. Sākumā zem valodas ir „Pievienoties nodarbībai”. QR skenera priekšskatījums atzīmēts „Izstrādē”, kameru neieslēdz. Visu punktu statuss [reģistrā](../../docs/DRYRAY_PLANS.md#jāņa-prasību-reģistrs). |
| V0.46.0-01 | 0.46.0 | Dizaina kandidāts Jāņa pārbaudei darba zarā. Vienādoti vadīklu izmēri, anketas, kartīšu atstarpes un soļu virsraksti. Īsos logos uzlabota rezultātu un izglītības uzdevumu redzamība. Pievienotas vizuālās pārbaudes abās valodās un attēli salīdzināšanai. Programmas loģika saglabāta. Izvietošana gaida atļauju. |
| V0.45.0-01 | 0.45.0 | Vadītāja sagatavošana sešos soļos ar kopsavilkumu; anketas papildu lauki ar nosaukumiem. |
| V0.45.0-02 | 0.45.0 | Nodarbības sākšana bez dalībniekiem un dalībnieka pievienošana ar roku; atkārtošanai vajag vadītāja atļauju. |
| V0.45.0-03 | 0.45.0 | Vairāki telefoni kā kameras ar nosaukumiem; kameras izvēle katram mērķa logam. |
| V0.45.0-04 | 0.45.0 | „Turpināt” un „Pabeigt” pēc sērijas apturēšanas; mērķa palielināšana ar pieskārienu; mērķa attēls analīzē. |
| V0.45.0-05 | 0.45.0 | Interaktīvi dominējošās acs un mēlītes nospiešanas soļi; lielāks elpošanas grafiks. |
| V0.45.0-06 | 0.45.0 | Vadītāja un individuālā treniņa iestatījumi saglabājas atsevišķi. |
| V0.45.0-07 | 0.45.0 | Kājene vienā rindā bez paziņojuma par izstrādi; nodarbību beidz ar ikonu galvenē. |
| V0.45.0-08 | 0.45.0 | Testa vides uzraksts ir neliels paziņojums augšā centrā. |
| V0.45.0-09 | 0.45.0 | Bez apstiprināta dalībnieka pozīcijā sēriju nevar sākt; atvienošanos un zaudētu mērķi redz dalībnieks un vadītājs, sērija apstājas. |
| V0.44.0-01 | 0.44.0 | Dalībniekam „Beigt dalību” ar apstiprinājumu, noslēguma ekrāns un privātuma politika. |
| V0.44.0-02 | 0.44.0 | Atsevišķi stāvokļi „Nodarbība šobrīd nav aktīva” un „Nav savienojuma”. |
| V0.44.0-03 | 0.44.0 | Vadītājam paziņojums, kad dalībnieks pievienojas vai aiziet. |
| V0.44.0-04 | 0.44.0 | Rezultātu ekrānā pirms rezultātiem pieteikušies dalībnieki. |
| V0.44.0-05 | 0.44.0 | Iepriekšējo nodarbību dalībnieki vairs netiek skaitīti jaunajā nodarbībā; dzēsts vai noraidīts telefons pats neatgriežas. |
| V0.44.0-06 | 0.44.0 | Pēc pārlādes anketa paliek anketa; beigtas nodarbības kodu noraida uzreiz. |
| V0.44.0-07 | 0.44.0 | Obligātās apmācības soļus nevar izlaist. |
| V0.44.0-08 | 0.44.0 | QR logs četros blokos; vēstures kartītes, pogas un telefona galvene šaurā ekrānā. |
| V0.44.0-09 | 0.44.0 | Punkti ar maksimumu („19 / 30”); dalībnieka CSV ar grupu un vārdu. |
| V0.43.0-01 | 0.43.0 | Dalībnieka telefonā apmācības soļi ietilpst vienā ekrānā bez ritināšanas; pogas vairs neiziet ārpus rāmjiem. |
| V0.43.0-02 | 0.43.0 | Savienojuma statuss ir augšā pa labi. |
| V0.43.0-03 | 0.43.0 | Kļūdu analīze neatveras pati: zem rezultāta ir poga „Analizēt” (dalībniekam un vadītājam), analīze atveras logā. |
| V0.43.0-04 | 0.43.0 | Sērijas laikā telefonā mērķis aizņem visu ekrānu. |
| V0.43.0-05 | 0.43.0 | Vadītājs nodarbības iestatījumos var izslēgt apmācību telefonā. |
| V0.43.0-06 | 0.43.0 | Jautājumā par mēlīti: „Turēt pirkstu uz mēlītes, kamēr nešauj” (nedrīkst). Poga „Šaut” ir zem elpošanas skaidrojumiem. |
| V0.43.0-07 | 0.43.0 | Pārbaudīts tikai ar imitētu kameru. |
| V0.42.0-01 | 0.42.0 | Izstrādātāja režīms testēšanai: iestatījumos „Atvērt izstrādātāja logu” (arī Ctrl+Shift+D). Jaunā logā darbību žurnāls (kas spiests, kas atvēries, paziņojumi, stāvokļi, kamera, kļūdas), ierīce, krātuve, rādīšanas palīgi un ekrāna izmēri. LV un EN. |
| V0.42.0-02 | 0.42.0 | Žurnāls paliek tikai pārlūkā; ievadīto tekstu neraksta, dalībnieku vārdus aizklāj. |
| V0.42.0-03 | 0.42.0 | Pārbaudīts tikai ar imitētu kameru. |
| V0.41.2-01 | 0.41.2 | „Nodarbības iestatījumi” un „Parādīt adresi” izskatās kā pogas ar bultiņu, lai var redzēt, ka tos var atvērt. |
| V0.41.1-01 | 0.41.1 | Rezultātu ekrāns testa vidē un demonstrācijā rādīja „404”: lapa `results.html` netika likta būvē. Ja lapa neatveras, logs aizveras ar paziņojumu, nevis atkārtoti rāda „Negaidīta kļūda”. |
| V0.41.0-01 | 0.41.0 | Paziņojumu logā „Atvērt visu sarakstu” un „Aizvērt” datorā ir vienā rindā. |
| V0.41.0-02 | 0.41.0 | Nodarbības laika skaitītājs vadītāja ekrānā un dalībnieku telefonos, arī tā iestatījums (Jāņa lēmums: nekas no tā nebija atkarīgs). |
| V0.40.0-01 | 0.40.0 | Vadītāja nodarbības un pozīciju ekrāns pārveidots: viena nodarbības kartīte, vienādas pozīciju kartītes, parasta izmēra pogas; „Izslēgt”, „Beigt nodarbību” un „Izlozēt no jauna” kļūst sarkanas tikai pirms apstiprinājuma. |
| V0.40.0-02 | 0.40.0 | Nodarbības laiks virs stundas rādās kā „3 h 57 min”. |
| V0.39.0-01 | 0.39.0 | Interaktīva apmācība pirms pozīcijas: 4 drošības likumi ar ātru pārbaudi, stabila pozīcija (stāvus, no ceļa, guļus), tēmēšana un dominējošā acs, elpošana, mēlītes nospiediens, komandas un darbības šautuvē, ieroča kļūmes, kļūdu atpazīšana. Dalībniekam tā atveras telefonā pēc drošības noteikumiem; individuālajā un vadītāja izvēlnē sadaļa „Apmācība”. LV un EN. |
| V0.39.0-02 | 0.39.0 | Trāpījumu grupas analīze no 3 trāpījumiem: visticamākie iemesli, skaidrojums, ieteikums un vingrinājums. Rādās rezultātā dalībniekam un vadītājam. |
| V0.39.0-03 | 0.39.0 | Pārbaudīts tikai ar imitētu kameru. |
| V0.38.0-01 | 0.38.0 | Rezultātu ekrāns atsevišķā logā (otram monitoram vai projektoram): vietas pēc punktiem un desmitniekiem, sērijas, pozīcijas, rinda un izsaukums uz pozīciju. LV un EN. |
| V0.38.0-02 | 0.38.0 | Dalībnieka numurs ekrānā un telefonā. |
| V0.38.0-03 | 0.38.0 | Vadītājs var paslēpt vārdus, rezultātus vai izsaukumu, atsaukt pēdējo sēriju un notīrīt ekrāna rezultātus. |
| V0.38.0-04 | 0.38.0 | Ar projektoru un īstu lāzeru nav pārbaudīts. |
| V0.37.1-01 | 0.37.1 | Dalībnieka telefona vēsturē vairs nepazūd sērija, kurai visi šāvienu skaitļi sakrīt ar iepriekšējo. |
| V0.37.0-01 | 0.37.0 | Īsais 6 zīmju kods (`#/kods`), ja telefona kamera nevar noskenēt QR. Kods mainās apmēram ik pēc 9 minūtēm; starpnieka kods (`Code.gs`) nav jāmaina. |
| V0.37.0-02 | 0.37.0 | QR un īsais kods atsevišķā logā („Atvērt jaunā logā”) otram ekrānam vai projektoram, pēc Jāņa apstiprināta maketa. |
| V0.37.0-03 | 0.37.0 | Dalībnieka telefonā skaņas signāli (aicinājums, atskaite, „Uguni”, apturēšana, noslēgums) un STOP, kad vadītājs aptur. |
| V0.37.0-04 | 0.37.0 | Iestatījums „Dalībnieks trāpījumus redz tikai pēc sērijas” (noklusējumā ieslēgts). |
| V0.37.0-05 | 0.37.0 | Poga „Piedalīties vēlreiz” tam, kurš visu izpildījis. |
| V0.37.0-06 | 0.37.0 | Sērija atveras atsevišķā skatā ar „Iepriekšējais”, „Nākamais” un krustiņu; vēsture sadalīta pa nodarbībām un dienām. |
| V0.37.0-07 | 0.37.0 | Mainot grupu, sākas jauna nodarbība ar jaunu QR; tas pats telefons drīkst pieteikties no jauna. Iepriekšējās nodarbības dalībnieki sarakstā atzīmēti un neprasa uzņemšanu. |
| V0.37.0-08 | 0.37.0 | Atļauja katrai pozīcijai („Atļaut”) noklusējumā izslēgta. Vadītājam jāuzņem, jāizlozē un jāsāk. |
| V0.37.0-09 | 0.37.0 | Telefonā drošības noteikumi ar tām pašām ikonām kā vadītājam, apaļi animācijas apļi, pogām gaismas josla ēnas vietā, galvenā poga apakšā. |
| V0.37.0-10 | 0.37.0 | Pēc sērijas rezultātu lapa ritinās un mērķis ir mazāks; vēstures mērķis ir vidū, pogas vienā režģī. |
| V0.37.0-11 | 0.37.0 | Pārbaudīts tikai ar imitētu kameru, starpnieku un telefoniem. |
| V0.37.0-01 | 0.37.0 | Vingrinājumi uz zonu lapām: silueta zonas, apļi uz silueta, kvalifikācija, desmit apļi, 2 krūtīs un 1 galvā, galva pēc signāla, ķīlnieks, ķīlnieka galva, atrodi un trāpi, figūru secība, nejaušie apļi, ap disku, 301 un trīs dueļi. Izvēles logs pasaka, kura lapa jāizdrukā. |
| V0.37.0-02 | 0.37.0 | Punktus dod lapas zonas; kameras skats, grafiskais mērķis, rezultāts un vēsture rāda to pašu lapu. |
| V0.37.0-03 | 0.37.0 | Pārbaudīts ar imitētu kameru un drukas lapu attēliem; ar izdrukātām lapām un īstu lāzeru nav. |
| V0.37.0-04 | 0.37.0 | Telefonā, kas spoguļo datora rezultātu, zonu lapas vietā vēl redzams gredzenu mērķis (punkti ir pareizi). |
| V0.36.0-01 | 0.36.0 | Mērķu bibliotēka (**Izvēlne → Mērķu bibliotēka**): gredzenu mērķis, pieci silueti (tostarp ķīlnieks), desmit apļi, sektoru mērķis, figūras un cipari un vadības lapa. Visi ar DRYRAY logo, komplektā 1–4 lapas ar saviem stūra kodiem, ar ieteikumu vingrinājumam. |
| V0.36.0-02 | 0.36.0 | Vadības lapa: ar lāzeru sāk, aptur un notīra treniņu (`app/src/control/`). Pārbaudīta tikai ar imitētu kameru. |
| V0.36.0-03 | 0.36.0 | Mērķu zīmējumi un vērtēšanas zonas kā dati (`app/src/targets/`); pārbaude `tests/audits/lapas.cjs`. |
| V0.36.0-04 | 0.36.0 | Drukas lapa: izvēlas mērķi un lapu skaitu; jauns izkārtojums ar logo. Kodi un gredzeni ir tajās pašās vietās. |
| V0.36.0-05 | 0.36.0 | Uz lapām logo ir pelēktoņos: web kameras režīmā sarkanu laukumu uz lapas uztver kā lāzera punktu. |
| V0.36.0-06 | 0.36.0 | Siluetu, sektoru un figūru zonu punktus šajā versijā programma vēl neskaita (skaita no 0.37.0). |
| V0.35.0-01 | 0.35.0 | Taktiskie: nosauktā vieta, atmiņa, laika norma, seši ātri, šāviena pulkstenis. Precizitāte: bez kļūdas. Spēles: pulkstenis, 101 un 101 duelis. Filtrs „Spēles”. |
| V0.35.0-02 | 0.35.0 | Pārbaudīts ar imitētu kameru; ar īstu lāzeru nav. |
| V0.35.0-03 | 0.35.0 | Vingrinājumi un noteikumi sadalīti atsevišķos failos, lai jaunus var pievienot bez konfliktiem. |
| V0.33.1-01 | 0.33.1 | Kājene ir viena tieva josla: pa kreisi izstrādātājs CADET.LV (saite uz e-pastu), pa labi DRYRAY ar versiju, viens paziņojums, ka rīks ir izstrādē, un privātuma politika; telefonā divas rindas. Autora vārda programmā vairs nav. |
| V0.33.1-02 | 0.33.1 | „Par DRYRAY” blokos; privātuma politika atbilstoši tam, ko programma glabā un sūta (arī QR pieteikšanās, dalībnieka telefons, starpnieks); palīdzība, noteikumi, piekļuve un demonstrācija bez izstrādes tekstiem. |
| V0.33.1-03 | 0.33.1 | Īpašnieks, gadi un e-pasts vienuviet (`app/src/content/info.js`); CLAUDE.md noteikums informāciju atjaunot līdz ar izmaiņām. |
| V0.33.1-04 | 0.33.1 | Uztveršana nav mainīta. |
| V0.33.0-01 | 0.33.0 | Nodarbības gaita pārbūvēta pēc [Jāņa apraksta](../../docs/uzdevumi/03_nodarbibas_gaita.md): vadītājs uzņem dalībnieku, telefonā drošības noteikumi, pozīciju rinda (nākamais, ej uz pozīciju, esmu pozīcijā, atstāj pozīciju), atļauja pozīcijā (ieslēdzama), piegājieni un sērijas, „Izlaist” un „Izslēgt”, rindas pārkārtošana. Aizstāj 0.31.2 maiņas. |
| V0.33.0-02 | 0.33.0 | Vadītāja zvaniņš ar paziņojumiem un sarakstu (uzņemt vai noraidīt atsevišķus vai visus). |
| V0.33.0-03 | 0.33.0 | Dalībnieka vēsture telefonā ar grafikiem un CSV; Google konts „Izstrādē”. |
| V0.33.0-04 | 0.33.0 | Dalībnieka telefonā sākuma animācija, kustīgas ikonas un pārejas. |
| V0.33.0-05 | 0.33.0 | Ar īstiem telefoniem nav pārbaudīts. |
| V0.32.0-01 | 0.32.0 | Slēdzis **„Tvert ap mērķi” (Tvert / Netvert)** treniņa sākumā un iestatījumos (Sērija). Ieslēgts: ieskaita garāmšāvienus visā kameras redzamajā laukumā (0 punktu), kameras skats rāda visu kadru, digitālais mērķis attālinās, lai tālus trāpījumus redzētu. Pēc noklusējuma izslēgts. |
| V0.32.0-02 | 0.32.0 | Vairāki mērķi vienā kamerā: ārējo laukumu dala pa vidu; trāpījumu pie dalījuma līnijas atzīmē ar „?”. |
| V0.32.0-03 | 0.32.0 | Pārbaude `tests/audits/apkart.cjs`. |
| V0.32.0-04 | 0.32.0 | Uztveršana mērķa zonā nemainās. Ārpus tās strādā atsevišķa uztveršana, kas skaita tikai nelielu jaunu punktu (web kamerai ar sarkano lāzeru tikai sarkanu). Ar īstu lāzeru un kameru nav pārbaudīts. |
| V0.32.0-01 | 0.32.0 | Posms 05: vingrinājumi kā dati (`app/src/drills/`) individuālajā vidē: grupēšana, ieskaite, sērija ar laiku, ātrums, precizitāte un ātrums, uz signālu, šaut / nešaut, secība. |
| V0.32.0-02 | 0.32.0 | Seši dueļi 2–4 dalībniekiem pie vienas kameras: precizitātes, ātruma, jauktais, reakcijas, secības, izslēgšanas. Kopīgs nejaušs signāls, priekšlaicīga šāviena pārbaude, uzvarētāja ekrāns. |
| V0.32.0-03 | 0.32.0 | Vingrinājumu filtrs „Taktiskie”; „Duelis” sākumlapā un izvēlnē vairs nav „Izstrādē”. |
| V0.32.0-04 | 0.32.0 | Pārbaudes `tests/audits/drilli-logika.mjs` un `drilli.cjs` (imitēta kamera). |
| V0.32.0-05 | 0.32.0 | Dalībnieka logā neierobežotu šāvienu skaitu rāda ar „∞”, nevis „Infinity”. |
| V0.32.0-06 | 0.32.0 | Precizitātes sērijas, punktu skaitīšana un uztveršana nav mainītas. Vadītāja nodarbībā jaunie veidi vēl ir „Izstrādē”. Ar īstu lāzeru nekas nav pārbaudīts. |
| V0.31.2-01 | 0.31.2 | Reģistrētiem dalībniekiem vadītājs vārdus neraksta: dalībniekus pieņem, un programma izlozē maiņas un pozīcijas. Telefons rāda maiņu, pozīciju, maiņas pirms sevis un „Ej uz pozīciju”; pēc savas maiņas paliek rezultāts. |
| V0.31.2-02 | 0.31.2 | „Nākamā maiņa” sagatavošanā un treniņa ekrānā; vēlāk pieņemtie nāk rindas galā. |
| V0.31.2-03 | 0.31.2 | Paziņojums vadītājam jebkurā ekrānā, kad dalībnieks gaida pieņemšanu, ar pogu „Pieņemt”. Vadītāja pieņemšana der arī bez klātbūtnes atzīmes. |
| V0.31.1-01 | 0.31.1 | Anketā bez iestatīšanas ir lauks „Klase / kurss”; vadītājs to var mainīt vai izņemt un pierakstīt grupas nosaukumu, ko dalībnieks redz anketā. |
| V0.31.1-02 | 0.31.1 | Klātbūtnes un vadītāja apstiprinājums ir ieslēgti (var izslēgt); visus gaidošos var apstiprināt reizē. |
| V0.31.1-03 | 0.31.1 | Maiņā ir tik dalībnieku, cik šāvēju izvēlēts; dalībnieka telefonā mērķu un pozīciju rinda, noslēgumā grupa un dalība. |
| V0.31.1-04 | 0.31.1 | QR logā saiti var nokopēt. Treniņu vēsture kārtota no vecākā augšā līdz jaunākajam apakšā. |
| V0.31.0-01 | 0.31.0 | Nodarbības gaita dalībnieka telefonā: anketa, gaidīšana, klātbūtnes apstiprinājums, vadītāja apstiprinājums, piešķirtā vieta ar animāciju, sērijas pārskats un noslēgums; nodarbības ilgums un savienojuma statuss. Telefons atceras pieteikumu un savienojas no jauna pēc pārlādes vai pārtrūkuma. |
| V0.31.0-02 | 0.31.0 | Vadītāja nodarbības iestatījumi (katrs posms atsevišķi), nosaukti profili, dalībnieka pievienošana ar roku, „Beigt nodarbību”. Ar īstiem telefoniem nav pārbaudīts. |
| V0.30.0-01 | 0.30.0 | Dalībnieka telefons rāda to pašu pārskatu, ko vadītājs: laiku kopš starta, atskaiti un komandu „UGUNI!”, pelēku mērķi pirms starta, statistiku, šāvienu tabulu (pirmais augšā) un pēc sērijas līnijas mērķī. Stāvus un guļus. |
| V0.30.0-02 | 0.30.0 | Pilnekrāna poga dalībnieka un telefona-kameras ekrānā; pievienojoties pilnekrānu ieslēdz (kur pārlūks to ļauj). |
| V0.30.0-03 | 0.30.0 | Individuālā lāzera testa sarakstā pirmais šāviens augšā. |
| V0.29.0-01 | 0.29.0 | Posms 03.e: nodarbības solī „Dalībnieki” poga „Parādīt QR anketu”. Dalībnieki no saviem telefoniem piesakās ar vārdu, uzvārdu un vadītāja noteiktiem laukiem (līdz 4); viens kods visai grupai. Vadītājs sarakstu labo, dzēš, lejupielādē (CSV) un ieliek vārdus logos; glabāšanas termiņš tikai atzīmē, neko automātiski nedzēš. Ar īstiem telefoniem nav pārbaudīts. |
| V0.29.0-02 | 0.29.0 | Lietošanas noteikumos un privātuma politikā (projektos) aprakstīta atbildība par dalībnieku datiem. |
| V0.28.0-01 | 0.28.0 | Posms 03.d: dalībnieka telefons. Grupas treniņā katra dalībnieka logā ir telefona poga; tā parāda vienreizēju QR kodu, vadītājs ierīci apstiprina, un telefonā redzams tikai šī dalībnieka mērķis, trāpījumi un punkti. Vairāki telefoni reizē. Ar īstu telefonu nav pārbaudīts. |
| V0.28.0-02 | 0.28.0 | Telefons kā datora kamera vairs nav atzīmēts „Izstrādē”: Jānis 0.27.0 pārbaudīja praksē ([rezultāti](../../docs/DRYRAY_TEST_PLAN.md)). |
| V0.27.0-01 | 0.27.0 | Posms 03.c: savienotu telefonu var lietot par treniņa kameru gan individuālajā, gan vadītāja vidē. Attēlu apstrādā dators ar to pašu uztveršanu, ko web kamerai; dzinējs nav mainīts. Ar lāzeru nav pārbaudīts. |
| V0.27.0-02 | 0.27.0 | Telefonā kameras attēls pa visu ekrānu, savienojuma indikators, melnais baterijas taupīšanas režīms (pēc minūtes vai ar pogu) un aizsardzība pret ekrāna nobloķēšanos. |
| V0.26.0-01 | 0.26.0 | Posma 03 trešās daļas pirmā puse (03.c): „Savienot telefonu” datorā un „Savienot ar datoru” telefonā, vienreizējs QR kods, apstiprinājums datorā, telefona kameras tiešraide datorā; pārbaude `tests/audits/telefons.cjs`. Trāpījumus no telefona vēl neskaita, tāpēc sadaļa izvēlnē ir atzīmēta „Izstrādē”. |
| V0.25.0-01 | 0.25.0 | Posma 03 otrā daļa (03.b): [starpnieka kods](../../starpnieks/README.md) Google Apps Script, savienošana ar vienreizēju kodu un šifrētu WebRTC savienojumu; pārbaude `tests/audits/starpnieks.cjs`. Saskarne nav mainīta. Starpnieks izvietots, adrese ierakstīta `config.js`; darbplūsma „Starpnieka pārbaude” to pārbauda no GitHub. |
| V0.24.1-01 | 0.24.1 | Rezultātu vēstures 200 ierakstu ierobežojums noņemts; ja pārlūka krātuve ir pilna, par to brīdina. |
| V0.24.1-02 | 0.24.1 | Vēsturē poga „Eksportēt CSV”. |
| V0.24.1-03 | 0.24.1 | GitHub pārbaudes neatkārto jau pārbaudītu, identisku kodu. |
| V0.24.0-01 | 0.24.0 | Posma 03 pirmā daļa (03.a): savienojuma slānis [`app/src/connect/`](../../app/src/connect/README.md) ar ziņu formātu un pārbaudi, rindu, apstiprinājumiem un dubultu atmešanu; pārbaude `tests/audits/savienojums.cjs`. Saskarne un uztveršana nav mainīta, programma slāni vēl nelieto. |
| V0.23.2-01 | 0.23.2 | „Instruktors” visur programmā un instrukcijās ir „Vadītājs” (angliski „Leader”). |
| V0.23.2-02 | 0.23.2 | Dokumentos ierakstīti apstiprinātie 03. posma lēmumi L1–L5. |
| V0.23.1-01 | 0.23.1 | Labots: rezultāta atskaņošanu vairs nepārtrauc kameras stāvokļa maiņa. |
| V0.23.1-02 | 0.23.1 | „Rezultātos”, „Mans progress” un pārējās lapās sadaļas nosaukums ir galvenē blakus logotipam. |
| V0.23.1-03 | 0.23.1 | Instruktora nodarbībā katram dalībniekam obligāts vārds un uzvārds (lauks līdz 60 zīmēm); grupā tāpat. Individuālajā vidē nekas nemainās. |
| V0.23.0-01 | 0.23.0 | Vēsturē grafiki un rādītāji, filtri, šāvienu atskaņošana un kopā sākto sēriju salīdzinājums. |
| V0.23.0-02 | 0.23.0 | Instruktora dalībnieku grupas un dalībnieku salīdzinājums. |
| V0.23.0-03 | 0.23.0 | Rezultātu tabulā mērķi blakus, uzvarētie raundi un vidējais. |
| V0.23.0-04 | 0.23.0 | **Uztveršana:** automātiskajā režīmā neieskaita šāvienu uz koda un brīdī, kad kodi nav redzami vai nobīdījušies. |
| V0.23.0-05 | 0.23.0 | Gredzeni atskaņojot parādās pa vienam; izvēlētam šāvienam rāda tikai tā gredzenu un kustību. |
| V0.23.0-06 | 0.23.0 | Datorā pilns logo visās galvenēs. |
| V0.23.0-07 | 0.23.0 | Poga „Tabula” palika neaktīva pēc atgriešanās izvēlnē. |
| V0.23.0-08 | 0.23.0 | Vēstures tabula telefonā. |
| V0.22.0-01 | 0.22.0 | Sēriju vēsture šajā ierīcē: „Mans progress” un „Rezultāti” ar mērķi, šāvienu tabulu, labākajiem rezultātiem un dzēšanu. |
| V0.22.0-02 | 0.22.0 | Vairāku dalībnieku rezultātu tabula ar raunda un sērijas uzvarētāju un ātrāko trāpījumu. |
| V0.22.0-03 | 0.22.0 | Distances izvēle, ko saglabā pie rezultāta. |
| V0.22.0-04 | 0.22.0 | „Pielāgojas…” rādītājs, kamēr kamera noregulējas. |
| V0.22.0-05 | 0.22.0 | Garāmšāvieni uz mērķa numurēti ar savu kārtas numuru („0” vietā). |
| V0.21.7-01 | 0.21.7 | Telefonā „kopā ar draugiem” visi mērķi ir vienā ekrānā (guļus blakus, stāvus viens zem otra) ar vienu kopēju vadību. |
| V0.21.7-02 | 0.21.7 | Telefons guļus: drošības logs, individuālais starts, treniņš un rezultāts pielāgojas ekrāna augstumam. |
| V0.21.7-03 | 0.21.7 | Rezultātā iekrāso visus mērķa gredzenus, kuros trāpīts; izvēlētā šāviena gredzenu izceļ. |
| V0.21.6-01 | 0.21.6 | Web kamerai ar sarkano lāzeru šāvienu meklē arī pēc sarkanuma pieauguma, ne tikai spožuma. Izslēdzams: „Iestatījumi” → „Papildu” → „Sarkanais uz gaiša fona”. Uz pilnīgi izbalināta balta tas nepalīdz; iespējami viltus šāvieni no maziem sarkaniem priekšmetiem, kas ienāk kadrā. |
| V0.21.5-01 | 0.21.5 | Tiklīdz visas kameras redz mērķi, ekrāna vidū piedāvā gaismas kalibrāciju („Kalibrēt” vai „Neveikt kalibrēšanu”). Izvēli atceras, līdz lapu pārlādē; nākamajā treniņā izvēlēto kalibrāciju veic bez jautājuma. „Iestatījumos” var pārkalibrēt. |
| V0.21.5-02 | 0.21.5 | Web kameras noklusējuma lāzera krāsa ir sarkana. Saglabātā izvēle paliek. |
| V0.21.5-03 | 0.21.5 | Par pakustinātu mērķi paziņo uzreiz visos stāvokļos; kamēr šablons nesakrīt ar mērķi, šāvienus neieskaita. Jaunajā vietā kalibrāciju pārliek pēc 0,4 s miera (iepriekš 0,8 s). |
| V0.21.5-04 | 0.21.5 | Telefonā ir tikai individuālā vide. Instruktora vidi nerāda; savienošana ar datoru paredzēta 03. posmā. |
| V0.21.5-05 | 0.21.5 | Telefona rezultātā šāvienu tabula ir virs pogām. |
| V0.21.5-06 | 0.21.5 | Drošības tekstos: „pārliecinies, ka ierocis neizmanto īstu munīciju”, nevis apgalvojums par telpu. |
| V0.21.5-07 | 0.21.5 | Rezultātā un treniņā punktu iezīmē ar vienu pieskārienu; teksts neiezīmējas. |
| V0.21.5-08 | 0.21.5 | Auto kalibrācija nepielieto mērījumu, ja attēls kustējās (telefons rokā deva slieksni, pie kura lāzeru vairs neuztvēra), un to pasaka. |
| V0.21.5-09 | 0.21.5 | Ja pārlūks mainījis kameras identifikatoru, saglabāto kameru atrod pēc nosaukuma. |
| V0.21.4-01 | 0.21.4 | Auto kalibrācija fonu mēra pareizi (K4): `p95` tagad ir 95. procentile, nevis 5. Slieksnis ir virs papīra spilgtuma, un „Pārāk gaišs fons” pēc kalibrācijas vairs nerodas no šīs kļūdas. Dzinēja etalonā mainītas tikai divas auto kalibrācijas virknes (slieksnis 90 → 202 un vairāk ieskaitīts šāviens). |
| V0.21.4-02 | 0.21.4 | Web kameras ekspozīcijas slīdnis maina fiksēto ekspozīcijas laiku (100% ir fiksētā vai auto kalibrācijā atrastā vērtība). Ja slīdni nekustina, kamerai nekas nemainās. |
| V0.21.4-03 | 0.21.4 | Ja sērijas laikā mērķi pakustina, redzami visi četri kodi un tas jaunajā vietā nostāv 0,8 s, kalibrāciju pārrēķina un par to paziņo. |
| V0.21.4-04 | 0.21.4 | Pakustinot mērķi sērijas laikā, pati kustība var tikt ieskaitīta kā šāviens (novērots imitācijā; uztveršanas noteikumi nav mainīti). Pirms pārvietošanas spied „Pauze”. |
| V0.21.3-01 | 0.21.3 | „Atskaņot šāvienus” arī grupas (instruktora) rezultātā, katra šāvēja logā. |
| V0.21.3-02 | 0.21.3 | Galvenē ir pilnais logo; nosaukums ir rindā zem tā. |
| V0.21.3-03 | 0.21.3 | Starta skatā zemāk esošais vairs nepārklāj kameras attēlu. |
| V0.21.3-04 | 0.21.3 | Individuālā rezultātā punkti un pogas redzamas bez ritināšanas; šāvienu tabula ir zem tām. |
| V0.21.3-05 | 0.21.3 | Kameras tipa izvēli (web / global shutter) telefonā nerāda. |
| V0.21.3-06 | 0.21.3 | Sākuma ekrāna galvenā šūna („Trenēties”) ir zīmola sarkanā, nevis zaļā. |
| V0.21.3-07 | 0.21.3 | Poga „Izlaist” BOOT animācijā. Animāciju joprojām var izlaist ar pieskārienu, klikšķi vai taustiņu. |
| V0.21.2-01 | 0.21.2 | Lāzera pārbaudes punkti vairs nepaliek sērijā. |
| V0.21.2-02 | 0.21.2 | Ja mērķis pazūd vai sērijas laikā tiek pakustināts, programma to parāda, vecās robežas vairs nezīmē kā spēkā esošas, un individuāli „Sākt” ir bloķēts, kamēr mērķis pazudis. Pati kalibrācija netiek pārrēķināta. |
| V0.21.2-03 | 0.21.2 | Augšējā poga „Atpakaļ” individuālajā treniņā ved uz vingrinājumiem, nevis sākumu; rezultātā ir poga „Cits vingrinājums”. |
| V0.21.2-04 | 0.21.2 | Viena šāvēja skata izkārtojums, arī platā ekrānā. |
| V0.21.2-05 | 0.21.2 | Ja web kameras ekspozīcija ir fiksēta, ekspozīcijas slīdnis ir izslēgts un paskaidrots (agrāk tas kustējās, bet neko nemainīja). |
| V0.21.2-06 | 0.21.2 | Šāvienu numuri pie punktiem kameras skatā. |
| V0.21.2-07 | 0.21.2 | Ielādes josla un animācija, kamēr kamera pieslēdzas. |
| V0.21.2-08 | 0.21.2 | „Trenēties kopā ar draugiem” (2–4 dalībnieki, viena kamera) no individuālā treniņa. |
| V0.21.2-09 | 0.21.2 | Rezultātā „Atskaņot šāvienus”: lāzera ceļš pēc šāviena un trāpījumi pa vienam. Ceļš pirms šāviena netiek ierakstīts. |
| V0.21.1-01 | 0.21.1 | Izvēle „Kamera / Grafiskais”, noklusējums ir kameras skats. Sērijas laikā atkal redz dzīvu kameras attēlu ar robežu, gredzeniem, kodiem, riska masku, uztvertā punkta apli un kustības līnijām. |
| V0.21.1-02 | 0.21.1 | Gaismas rādītājs vienmēr redzams; „UGUNI!” uz ekrāna. |
| V0.21.1-03 | 0.21.1 | Individuālajā rezultātā kustības līnijas, līnija starp trāpījumiem, grupas izmērs mm, šāviena izcelšana un garām šāvienu skaits. |
| V0.21.1-04 | 0.21.1 | Lāzera pārbaudē punktu skaitļi un saraksts; „Restartēt” sērijas laikā; pilnekrāns sērijā un rezultātā; iestatījumu panelis aizveras, klikšķinot ārpus tā. |
| V0.21.1-05 | 0.21.1 | Kalibrētajam mērķim zilgans caurspīdīgs pildījums un augšas atzīme (josla, bulta, „AUGŠA”). |
| V0.21.1-06 | 0.21.1 | Kameras izvēle starta lapā un „Iestatījumi” → „Kamera”. |
| V0.21.1-07 | 0.21.1 | Melna kameras attēla paziņojums; web kamerai tad mēģina atgriezt automātisko ekspozīciju. |
| V0.21.1-08 | 0.21.1 | Pirms BOOT animācijas uz brīdi parādījās nepabeigta saskarne. |
| V0.21.1-09 | 0.21.1 | Nevarēja izvēlēties, kuru pieslēgto kameru lietot. |
| V0.21.1-10 | 0.21.1 | Melns video ar atpazītu kameru: cēlonis nav apstiprināts, tāpēc labojums jāpārbauda ar to pašu kameru. |
| V0.21.0-01 | 0.21.0 | Sadaļā „Profils un konts” neobligāts segvārds. |
| V0.21.0-02 | 0.21.0 | „Privātuma iestatījumi”: izvēle glabāt vai neglabāt rezultātus un poga „Izdzēst rezultātus”. |
| V0.21.0-03 | 0.21.0 | Google pieslēgšanās sniedzējs, kas ieslēdzas, kad `app/src/account/config.js` ieraksta OAuth klienta ID. |
| V0.21.0-04 | 0.21.0 | Datu dokuments un apvienošanas noteikumi sinhronizācijai ([arhitektūra](../../docs/DRYRAY_ARCHITECTURE.md), 9. sadaļa). |
| V0.21.0-05 | 0.21.0 | Licences noteikumi kā atsevišķs modulis; programma tos vēl neizmanto. |
| V0.21.0-06 | 0.21.0 | Tests `konta.cjs`. |
| V0.21.0-07 | 0.21.0 | E-pasta un paroles pieteikšanās, reģistrācijas un paroles atjaunošanas formas noņemtas; paliek viena poga „Pieteikties ar Google”. |
| V0.21.0-08 | 0.21.0 | „Piekļuves statuss” atbilst produkta aprakstam (bez „viesa” piekļuves). |
| V0.21.0-09 | 0.21.0 | Publiskā demonstrācija ir tikai Cloudflare adresē; GitHub Pages publicēšana izņemta, saites un privātuma teksts atjaunoti. |
| V0.20.2-01 | 0.20.2 | Cloudflare Workers vides: privāta testa vide ar piekļuves frāzi un publiskā demonstrācija ([apraksts](../../docs/DRYRAY_CLOUDFLARE.md)). GitHub Pages pagaidām paliek. |
| V0.20.2-02 | 0.20.2 | Testu ekrānuzņēmumus saglabā tikai pēc kļūdas un 2 dienas. |
| V0.20.1-01 | 0.20.1 | Publiskajā demonstrācijā pēc jaunas versijas publicēšanas pārlūks varēja sajaukt vecos un jaunos failus: „Demonstrācija neielādējās” un nebija BOOT animācijas. Katra failu adrese tagad satur salikuma versiju, un neizdevusies ielāde vienreiz tiek atkārtota. |
| V0.20.1-02 | 0.20.1 | BOOT rādās arī adresē `#/kas` un ilgst 3 s arī samazinātas kustības režīmā (tad nekas nekustas). |
| V0.20.1-03 | 0.20.1 | Telefonā: izvēlne aizņem visu augstumu; zemā ekrānā treniņa vadība un „Vēlreiz” ir redzami; sava šāvienu skaita lauku neaizsedz poga; paziņojumi neaizsedz augšējo joslu; soļi un grupas pogas aizņem mazāk vietas. |
| V0.20.1-04 | 0.20.1 | Balto taisnstūri ap pogām aizstāj fokusa mala pa pogas formu (augsta kontrasta režīmā paliek kontūra). |
| V0.20.1-05 | 0.20.1 | Saites, kas izskatās kā pogas („Uz sākumu” u. c.), ir tādā pašā formā kā pogas. |
| V0.20.0-01 | 0.20.0 | „Kas trenējas?”: **Individuāli** vai **Instruktors**, bez pieteikšanās. |
| V0.20.0-02 | 0.20.0 | Divas sākumlapas ar šūnām, sānu izvēlne katrai videi, lapa **Iestatījumi**. |
| V0.20.0-03 | 0.20.0 | Vingrinājumi: Precizitāte 3, 5 un 10, savs skaits un brīvais treniņš. Aprakstīti vienā failā `app/src/exercises.js`. |
| V0.20.0-04 | 0.20.0 | Drošības animācija pirms uzdevuma, IR kamerai ar atsevišķu brīdinājumu. |
| V0.20.0-05 | 0.20.0 | Individuālais ceļš: starts, treniņš ar lielu digitālo mērķi un rezultāts ar „Vēlreiz”. |
| V0.20.0-06 | 0.20.0 | Grupas nodarbība četros soļos; sērijā katrā logā digitālais mērķis. |
| V0.20.0-07 | 0.20.0 | Rezultāti kā dati ar `eventId`, `deviceId` un laiku (tikai šajā pārlūkā, bez vārdiem). |
| V0.20.0-08 | 0.20.0 | Tests `celi.cjs`: ceļš no starta līdz rezultātam, kameras kļūda, drošības bloķēšana un „Atpakaļ”. |
| V0.20.0-09 | 0.20.0 | Nosaukums visur DRYRAY; dokumentu faili `docs/DRYRAY_*`. Jauni aktivitāšu faili ir `dryray-activities`; vecos joprojām var importēt. |
| V0.20.0-10 | 0.20.0 | Atbalsta un saziņas adrese: cadet.latvia@gmail.com. |
| V0.20.0-11 | 0.20.0 | Nepabeigtās sadaļas rāda žetonu „Izstrādē” un paskaidrojumu. |
| V0.20.0-12 | 0.20.0 | Profila izvēlne un kājenes saites noņemtas; tās pašas lapas ir sadaļās „Profils un konts” un „Par DRYRAY”. |
| V0.19.0-01 | 0.19.0 | [`app/src/engine/`](../../app/src/engine/README.md): dzinējs saņem kadru un atdod trāpījumu, trases punktu vai neko. |
| V0.19.0-02 | 0.19.0 | Tests `dzinejs.cjs`: 25 fiksētas kadru virknes un ar 0.18.0 kodu ierakstīts notikumu saraksts. |
| V0.19.0-03 | 0.19.0 | [Produkts](../../docs/DRYRAY_PRODUKTS.md), [plāns](../../docs/DRYRAY_PLANS.md), posmu uzdevumi un maketi. |
| V0.19.0-04 | 0.19.0 | `shooter.js` vairs tikai patērē dzinēja notikumus; auto kalibrācija fonu atiestata ar dzinēja metodi. |
| V0.19.0-05 | 0.19.0 | Agrākais plāns, nākamais uzdevums, kontu un piekļuves koncepcija pārvietoti uz [arhīvu](../../docs/arhivs/). |
| V0.18.0-01 | 0.18.0 | BOOT animācija ar oriģinālo logotipu (ap 3 s), izlaižama, ar samazinātas kustības režīmu. |
| V0.18.0-02 | 0.18.0 | Kopēja augšējā josla (logotips, LV/EN, profils, pieteikšanās, izvēlne), sānu izvēlne un kājene. |
| V0.18.0-03 | 0.18.0 | Lapas: Demonstrācija, Lietotāja instrukcija, Par DRYRAY, Atbalsts, Privātuma politika (projekts), Lietošanas noteikumi (projekts). |
| V0.18.0-04 | 0.18.0 | Kontu saskarne: pieteikšanās, reģistrācija, paroles atjaunošana, konts, privātuma iestatījumi, piekļuves statuss. Kontu pakalpojuma vēl nav. |
| V0.18.0-05 | 0.18.0 | Vietējo datu lejupielāde un dzēšana. |
| V0.18.0-06 | 0.18.0 | Dokumenti: [platforma](../../docs/DRYRAY_PLATFORMA.md), [konti](../../docs/arhivs/DRYRAY_KONTI.md), [piekļuve](../../docs/arhivs/DRYRAY_PIEKLUVE.md), [juridiskie](../../docs/DRYRAY_JURIDISKIE.md). |
| V0.18.0-07 | 0.18.0 | Testu grupas `platforma.cjs`, arī astoņos ekrāna izmēros. |
| V0.18.0-08 | 0.18.0 | Sākumā redzams tikai sešstūru gredzens; iestatījumu panelis neatveras pats. |
| V0.18.0-09 | 0.18.0 | Izglītības sadaļa izņemta no navigācijas (tiešā adrese `#/izglitiba`), augšējās režīmu pogas noņemtas. |
| V0.18.0-10 | 0.18.0 | Pogām ar caurspīdīgu fonu uzvedne vairs neveido baltu laukumu. |
| V0.17.0-01 | 0.17.0 | **Bibliotēka** izglītības režīmā: savas aktivitātes un seši esošie uzdevumi kā demonstrācijas aktivitātes. Meklēšana bez garumzīmēm, kategorijas (arī savas) un grūtības pakāpes. |
| V0.17.0-02 | 0.17.0 | **Redaktors:** nosaukums, apraksts, kategorija, grūtība, laiks 5–600 s vai bez tā, 1–20 uzdevumi grupai, jautājumi ar 2–4 atbildēm un paskaidrojumu. Jautājumus var pārkārtot, dublēt, dzēst un ielīmēt vairākus uzreiz. |
| V0.17.0-03 | 0.17.0 | Aktivitāšu dublēšana, dzēšana ar apstiprinājumu un brīdinājums par nesaglabātām izmaiņām. |
| V0.17.0-04 | 0.17.0 | **Imports un eksports** `.dryray.json` failā; jautājumus importē arī no `.csv` un `.txt`, tostarp Excel Windows-1257 kodējumā. Imports nekad nepārraksta esošo. |
| V0.17.0-05 | 0.17.0 | Šūnas „Savi jautājumi” vietā ir „Bibliotēka”. Versijā 0.16.0 ierakstītie jautājumi pirmajā palaišanā kļūst par aktivitāti „Mani jautājumi”. |
| VBez versijas – 2026-12-22-01 | Bez versijas – 2026-12-22 | [Publiskā izstrādes demonstrācija](../../docs/DRYRAY_DEMONSTRACIJA.md) GitHub Pages ar imitētu kameru un šāvieniem. To automātiski publicē no `main`. Programma `app/` nav mainīta. |
| V0.16.0-01 | 0.16.0 | Režīmu izvēle **Treniņš / Izglītība** sākuma ekrānā. Pēdējā izvēle saglabājas. |
| V0.16.0-02 | 0.16.0 | Seši uzdevumi, katrs trijos līmeņos: Izrēķini un trāpi, Koordinātas, Vidējais un izkliede, Reakcijas laiks, Atbilžu lauki, Secība. Sīkāk: [izglītības režīms](../../docs/DRYRAY_IZGLITIBA.md). |
| V0.16.0-03 | 0.16.0 | 1–4 grupas pēc kārtas, 3, 5 vai 10 uzdevumi katrai, laiks izslēgts, 30 s vai 60 s. |
| V0.16.0-04 | 0.16.0 | Padoms, otrs mēģinājums, paskaidrojums pēc katras atbildes un kopsavilkums ar to, ko atkārtot. |
| V0.16.0-05 | 0.16.0 | 36 gatavi jautājumi un skolotāja jautājumi no teksta vai faila. |
| V0.16.0-06 | 0.16.0 | Vadība ar pieskārienu, peli un tastatūru; pilnekrāns; lielāks teksts 4K tāfelēm. |
| V0.16.0-07 | 0.16.0 | `npm run tikls`: izglītības režīmu var atvērt planšetē, telefonā vai tāfeles pārlūkā tajā pašā Wi-Fi. Parastā palaišana joprojām ir redzama tikai šajā datorā. |
| V0.16.0-08 | 0.16.0 | [Autortiesību paziņojums](../../AUTORTIESIBAS.md), redzams arī sākuma ekrānā. |
| V0.16.0-09 | 0.16.0 | Testu grupas `izglitiba.cjs`. |
| V0.16.0-10 | 0.16.0 | Parastā tekstā nosaukums visur ir **DRYRAY**, arī lapas virsrakstā un uz drukātajiem mērķiem. Logotipi nav mainīti. |
| V0.16.0-11 | 0.16.0 | OpenCV.js ielādē tikai treniņam. |
| V0.16.0-12 | 0.16.0 | Versija sākuma ekrānā ir apakšējā rindā blakus autortiesībām. |
| V0.16.0-13 | 0.16.0 | Trāpījumu reģistrācijas kļūdas K1–K6 un fiziskā aprīkojuma jautājumi: [saraksts](../../docs/DRYRAY_NEATRISINATIE.md). Fiziskā simulatora gatavība nav apstiprināta. |
| V0.16.0-14 | 0.16.0 | Izglītības režīms vēl nav izmēģināts ar īstu tāfeli, planšeti, telefonu vai skolēniem. |
| V0.15.0-01 | 0.15.0 | Visas saskarnes pārbaudes ar vienu komandu (`npm test` mapē `tests/audits`) un automātiski GitHub Actions. |
| V0.15.0-02 | 0.15.0 | Lietotāja instrukcija [latviski](../../docs/LIETOTAJA_INSTRUKCIJA.md) un [angliski](../../docs/USER_GUIDE.md). |
| V0.15.0-03 | 0.15.0 | [Licenču pārskats](../../docs/DRYRAY_LICENCES.md), [bezsaistes izvērtējums](../../docs/DRYRAY_BEZSAISTE.md) un [izglītības režīma koncepcija](../../docs/DRYRAY_IZGLITIBA.md). |
| V0.15.0-04 | 0.15.0 | Ekrāns treniņa laikā nenodziest, ja pārlūks to atļauj. |
| V0.15.0-05 | 0.15.0 | Poga „Mēģināt vēlreiz”, ja mērķu atpazīšana neielādējas. |
| V0.15.0-06 | 0.15.0 | Pārlūka „Atpakaļ” ved uz izvēlni, nevis ārā no programmas. Sērijas laikā programma pārjautā; tāpat, pārlādējot lapu. |
| V0.15.0-07 | 0.15.0 | Paslēptā logā sērija apstājas pauzē, jo pārlūks tad kadrus neapstrādā un šāvieni pazustu. |
| V0.15.0-08 | 0.15.0 | Telefonā bez izvēlētas kameras lieto aizmugurējo. |
| V0.15.0-09 | 0.15.0 | Fokuss seko ekrānam, Esc aizver loga iestatījumus, augstā kontrasta režīmā pogām ir malas. |
| V0.15.0-10 | 0.15.0 | `START_WINDOWS.bat` atver `localhost`, tāpat kā instrukcijās. Kas agrāk lietoja `127.0.0.1`, tam iestatījumi vienreiz jāizvēlas no jauna. |
| V0.15.0-11 | 0.15.0 | Bez interneta programma rādīja „Mērķis nav atrasts”; tagad tā nosauc īsto iemeslu. |
| V0.15.0-12 | 0.15.0 | Manuālās noteikšanas teksts nepateica, ka jāatzīmē kodu ārējie stūri. |
| V0.15.0-13 | 0.15.0 | Nedrošā adresē (piemēram, datora IP telefonā) paziņojums vainoja kameru, nevis adresi. |
| V0.15.0-14 | 0.15.0 | Neizdevusies iestatījumu saglabāšana un neparedzētas kļūdas tagad ir redzamas ekrānā. |
| V0.15.0-15 | 0.15.0 | Paziņojumi redzami arī pilnekrānā. |
| V0.15.0-16 | 0.15.0 | Atgriežoties izvēlnē, kamēr meklē kameras, treniņš vairs neatveras pats. |
| V0.15.0-17 | 0.15.0 | 320 px platā ekrānā nekas neiziet ārpus malas. |
| V0.15.0-18 | 0.15.0 | Trāpījumu reģistrācijas kļūdas K1–K6 un fiziskā aprīkojuma jautājumi: [saraksts](../../docs/DRYRAY_NEATRISINATIE.md). |
| V0.14.0-01 | 0.14.0 | Vienota [dizaina koncepcija](../../docs/DRYRAY_DIZAINS.md) no D3 un V5. |
| V0.14.0-02 | 0.14.0 | Dalībnieku vārdi (nav obligāti, glabājas tikai šajā pārlūkā). |
| V0.14.0-03 | 0.14.0 | Vidējais rezultāts, vieta katram sērijas šāvienam un kopējais laiks. |
| V0.14.0-04 | 0.14.0 | Apstiprinājums, pirms pazūd notiekošas sērijas rezultāti. |
| V0.14.0-05 | 0.14.0 | Īslaicīgi paziņojumi un kopējais statuss ar skaitu, piemēram, „Gatavi 2 no 4”. |
| V0.14.0-06 | 0.14.0 | Paziņojums, ja programma neielādējas. |
| V0.14.0-07 | 0.14.0 | [Neatrisināto jautājumu saraksts](../../docs/DRYRAY_NEATRISINATIE.md). |
| V0.14.0-08 | 0.14.0 | Sākuma ekrāns: sešas vienādas šūnas ap DR zīmi, iestatījumi panelī blakus, nevis uznirstošos lodziņos. |
| V0.14.0-09 | 0.14.0 | Dalībnieku logi: sava krāsa, statuss galvenē, lieli punkti. Vienam dalībniekam ir viena vadības rinda. |
| V0.14.0-10 | 0.14.0 | Iestatījumi ir četrās cilnēs blakus kameras attēlam. IR kanāls redzams tikai IR kamerai. |
| V0.14.0-11 | 0.14.0 | „Sākt” ir zaļš; sarkans paliek zīmolam un apturēšanai. |
| V0.14.0-12 | 0.14.0 | Nosaukumi: „Šāvējs” ir „Dalībnieks”, „Ieroči” ir „Tests”, „Novirzes” ir „Kustības līnijas”. |
| V0.14.0-13 | 0.14.0 | Visi LV/EN teksti ir vienā vārdnīcā. Arī mērķu drukas lapa ir abās valodās. |
| V0.14.0-14 | 0.14.0 | Fonti ir projektā, nevis Google serverī. |
| V0.14.0-15 | 0.14.0 | Mērķu lapā vairs nav tukšā „Brenda logo” rāmja. Kodi, gredzeni un izmēri nav mainīti, tāpēc izdrukātie mērķi der. |
| V0.14.0-16 | 0.14.0 | Sākot nākamo treniņu, kamēr kameras ieslēdzas, vairs neredz iepriekšējā treniņa logus ar „Gatavs” un aktīvu „Sākt”. |
| V0.14.0-17 | 0.14.0 | Bez atrasta mērķa vairs netiek rādīts „Gatavs”. |
| V0.14.0-18 | 0.14.0 | Aizejot no treniņa sērijas laikā, rezultāti vairs nepazūd bez brīdinājuma. |
| V0.14.0-19 | 0.14.0 | Trāpījumu reģistrācijas kļūdas K1–K6. |
| V0.13.0-01 | 0.13.0 | Pauze katram šāvējam un visiem, arī ar taustiņu P. Pauzes laiks netiek skaitīts (R8). |
| V0.13.0-02 | 0.13.0 | Iestatījumu saglabāšana pārlūkā un poga „Atjaunot noklusējumu” (R6). |
| V0.13.0-03 | 0.13.0 | Poga „Atjaunot kameru”; atvienota kamera sēriju nopauzē, nevis pazaudē. |
| V0.13.0-04 | 0.13.0 | Versijas numurs programmā un vienota numerācija. |
| V0.13.0-05 | 0.13.0 | Bez kameras vairs netiek rādīts „Gatavs”; paziņojums pasaka iemeslu un nākamo soli (K7). |
| V0.13.0-06 | 0.13.0 | 4 šāvēji ar 3 kamerām lieto visas trīs; vairākas kameras atver katra savu ierīci (K8, K9). |
| V0.13.0-07 | 0.13.0 | Pēc atskaites atcelšanas vairs neskan signāli (K10). |
| V0.13.0-08 | 0.13.0 | Atstarpe uz fokusētas pogas nospiež pogu, nevis sāk treniņu; Ctrl+R vairs neaiztiek programmu (K11). |
| V0.13.0-09 | 0.13.0 | Ātri atgriežoties izvēlnē, kamera izslēdzas (K12). |
| V0.13.0-10 | 0.13.0 | Skaitītājs „0 / 0”, liekā rezultātu tabulas pārbūve, servera apstāšanās uz nederīgas adreses (K13–K15). |
| V0.13.0-11 | 0.13.0 | EN režīmā nav latviešu tekstu (K16). |
| V0.13.0-12 | 0.13.0 | Tukšs vai nederīgs šāvienu skaits tiek noraidīts; atļauts 1–100. |
| V0.13.0-13 | 0.13.0 | Punkti redzami ar 4 šāvējiem 1920 × 1080, 1366 × 768, 820 × 1180 un telefonā; garumzīmes netiek nogrieztas; „Pabeigts” nav zem pilnekrāna pogas (R1–R4). |
| V0.13.0-14 | 0.13.0 | Trāpījumu reģistrācijas kļūdas K1–K6. Skat. [neatrisināto jautājumu sarakstu](../../docs/DRYRAY_NEATRISINATIE.md). |
| VAudits – 2026-12-22-01 | Audits – 2026-12-22 | Saglabātas visas arhīvā atrastās versijas, logotipi un dizaina maketi. |
| VAudits – 2026-12-22-02 | Audits – 2026-12-22 | Pievienota dokumentācija, ekrānuzņēmumi un testi ar imitētu kameru. |
| V0.1.0-01 | 0.1.0 | Versijas pirms Git vēstures (P0–D3). Saraksts ir [versiju vēsturē](../../docs/DRYRAY_VERSIJAS.md). |
