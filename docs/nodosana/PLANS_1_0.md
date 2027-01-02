# Sākotnējais 13 posmu plāns un DRYRAY 1.0

Jāņa virziens: **līdz 1.0 jāizpilda sākotnējais 13 posmu plāns** (30.12.2026.), **izņemot 13. posmu** (01.01.2027.). Agrākais mērķis ap 2027. gada janvāra vidu vairs nav spēkā: pārskata termiņu, ne apjomu (L55). Plāns: [DRYRAY_PLANS](../DRYRAY_PLANS.md) un [uzdevumi 01–13](../uzdevumi/); sākotnējā redakcija [arhīvā](../arhivs/DRYRAY_PLANS_sakotnejais.md). Papildinājumi, kas pieskaitīti posmiem: [F01–F10](../uzdevumi/14_rezimi_un_8_pozicijas.md) un 8 pozīcijas (06, 09), [ST01–ST16](../uzdevumi/07_studio_ST_uzdevums.md) (07), ceļvedis (07-10), sadaļas T (uztveršana), CF (vides), K (caurviju prasības). Apjomu Jānis noteica 30.12.2026. (CONTROL L16–L18) un 01.01.2027. (L28–L33, L35–L37); prasību sadalījumu pa rindām pēc šiem lēmumiem veica aģents.

## Īpašnieka lēmumi par apjomu (01.01.2027.)

Jaunākie; kur atšķiras no 30.12., spēkā ir šie.

- **L28.** Reģistrācija un pieslēgšanās tikai ar Google kontu. Cita veida reģistrācija pēc 1.0.
- **L29.** Lietotāja dati glabājas viņa Google Drive.
- **L30.** Divi bezmaksas izmēģinājumi (agrāk trīs). To datu saglabāšanu groza jaunākais L50 (02.01.): bez licences vēsturi neglabā.
- **L31.** Licences izsniedz manuāli; īpašnieka panelī kodi, atlaides un bezmaksas licences. Automatizēta pārdošana pēc 1.0.
- **L32.** Bezsaistes licences apliecība uz 30 dienām ir 1.0.
- **L33.** Arduino un citu ārējo mērķu integrācija pēc 1.0; 13. posms vairs nav 1.0 daļa.
- **L35.** Katram vadītājam sava licence; viena licence vairākiem vadītājiem pēc 1.0.
- **L36.** Bez interneta strādā viss treniņš, arī mērķa atrašana un lāzera uztveršana.
- **L37.** Nodarbību dati ar dalībnieku vārdiem sinhronizējas vadītāja Google Drive starp viņa ierīcēm; pēc 1.0 veidu pārskatīs.

Kurš Claude konts ko dara: [paralēlais darbs](PARALELA_IZSTRADE.md). Vēl neatbildēts, kas ietekmē apjomu: [L1](../DRYRAY_NEATRISINATIE.md#jautājumi-īpašniekam-01012027).

## Īpašnieka lēmumi par apjomu (30.12.2026.)

- **L16.** (grozīts ar L33) 1.0 ir viss 13 posmu plāns, ieskaitot vajadzīgās praktiskās pārbaudes. Automātiska pārbaude to neaizstāj.
- **L17.** (grozīts ar L33: arī 13-01 ir pēc 1.0) NA17–NA23 paliek pēc 1.0, ja tās nav sākotnējā plāna obligātās prasības. Pārbaudīts pret sākotnējo plānu un [13. posma uzdevumu](../uzdevumi/13_sensori.md): neviena nav. 30.12. obligāts bija uzdevumā rakstītais: savs Arduino mērķis caur USB (13-01).
- **L18.** Citas projektora spēles (05-08) un IP kameras (06-05) paliek pēc 1.0. Tās nav atceltas.

### Darba bez interneta vieta 1.0 plānā

L36 (01.01.2027.): bez interneta jāstrādā visam treniņam. Savienojumu bez interneta joprojām realizē pēc tiešsaistes funkcijām ([03. posma L5](../uzdevumi/03_savienojums.md)). Tas ir 13 posmu plāna daļa, tāpēc jāizdara līdz 1.0.

| Kas jāstrādā bez interneta | Posms | Kad |
|---|---|---|
| Datora un telefona savienojums ar QR abos virzienos, lapas atvēršana, rezultāta QR (03-14) | [03.f](../uzdevumi/03_savienojums.md) | pēc 03. posma tiešsaistes daļas aprobācijas; darbs sākts zarā `mwjxn4-03f`, jāpārnes uz jauno kodu |
| Lapas atvēršana bez interneta un automātiskā mērķa atrašana (03-15, L36) | [izvērtējums](../DRYRAY_BEZSAISTE.md) | var sākt uzreiz; sākums zarā `mwjxn4-03f` (`34b9fab`) |
| Treniņš bez interneta, vēlāk progress sinhronizējas | [04](../uzdevumi/04_google_progress.md) | kopā ar Google sinhronizāciju |
| Trase ar trim stacijām bez interneta un ar pārrāvumu | [06](../uzdevumi/06_trases.md) | pēc 03.f |
| Licences apliecība uz 30 dienām | [10](../uzdevumi/10_licences.md) | kopā ar licencēm |

Lapas atvēršana bez interneta (03-15) testa vidē ir kopš 0.84.0.

## Noslēguma plāns P0–P3

Avots: CONTROL lauks `plan`. Apjoms: S viena vieta, M vairāki moduļi ar testiem, L serveris un programma ar savu izvietošanu; „–” nozīmē lēmumu vai pārbaudi, ne izstrādi. Apjoms paliek pilns (L55, 02.01.).

### Darbu secība

Soli pabeidz, kad izpildīts tā nosacījums; neatkarīgus darbus drīkst sākt agrāk. Publicēšanas datumu nosaka pēc 3. soļa, kad zināms aprobācijas temps; datuma dēļ apjomu nesamazina (L55).

| Solis | Darbi | Pabeigts, kad | Īpašnieks tajā laikā |
|---|---|---|---|
| 1. Vienota bāze testa vidē | D23 (0.92.0), B-25 | Pilnais pārbaužu komplekts izturēts, 0.92.0 ar Outland labojumiem ir testa vidē | Soļi, ko var pārbaudīt jau tagad; ADMIN makets |
| 2. Uztveršanas pārbaude ar īstu aprīkojumu | D24 (0.93.0), 11-03, 11-04, 11-05, 11-06, 11-07, 11-08, K19 | Par katru no septiņiem ierakstiem zināms, vai tas praktiski pastāv; labo tikai ar atsevišķu „jā” | Lāzera soļi un IR aprīkojums; lēmums par katru ierakstu |
| 3. Konts, ADMIN un datu drošība | 10-04, 10-12, 10-13, B-24 | Kopija atjaunota izmēģinājumā; kontu var izdzēst no servera; ADMIN pabeigts | Google, licenču un ADMIN soļi; datu pārzinis (L1) |
| 4. Trūkstošās funkcijas | 02-05, T-13, 03-14, 04-06, 09-02, 09-04, 10-14, 10-15, B-02 | Visas 1.0 prasības uzbūvētas un testa vidē; jaunas funkcijas vairs nepievieno | T-13 risinājuma izvēle |
| 5. Pilnā praktiskā aprobācija | 06-02, 11-01 | 1. un 2. prioritātes soļi atzīmēti „strādā” vai defekti izlaboti un pārbaudīti vēlreiz | Lāzers un mērķi, telefoni, vairākas kameras |
| 6. Publiskā vide un juridiskie teksti | 10-01, 10-02, 12-01, 12-02, 12-03 | Publiskais serveris un ADMIN pārbaudīti, kopijas darbojas, teksti apstiprināti | Politikas un noteikumu apstiprinājums; cenas; repozitorijs un domēns |
| 7. Publicēšana | 04-03 | Jauna abu repozitoriju kopija un atjaunošanas punkts, pilnais komplekts, tavs „jā” | Google „Publish app” un „jā” publicēšanai |

Uztveršanu nemaina bez īpašnieka atsevišķa „jā” (L56).

### P0: kritiski šķēršļi publicēšanai (11)

| ID | Darbs | Atbildīgais | Statuss | Apjoms | Atkarības un piezīmes |
|---|---|---|---|---|---|
| D23 (0.92.0) | BOOT, sākuma ekrāns un „Mans konts” pēc apstiprinātajiem maketiem | Jāņa konts | gatavs izvietošanai | S | Vienotā 0.92.0 ar Outland labojumiem un B-21 līdz B-23 ir r9jpnf (38d605a); GitHub pilnais komplekts notiek, izvieto tikai pēc tā |
| 04-03 | Google pieslēgšanās klients tavā kontā | īpašnieks | gaida aprobāciju | S | Google konsolē „Publish app”, kad gatava publiskā vide un 12-03 teksti |
| 10-01 | Licenču serveris: divi izmēģinājumi kontam, licenču kodi, pārbaude serverī; izmēģinājumu dati saglabājas | Jāņa konts | gaida aprobāciju | L | Publiskā vide (S02): savs API Worker, D1, atslēgas un ADMIN ar Access. Pēc 10-04, 10-12, 10-13 un B-24 |
| 10-04 | Licences apliecība darbam bez interneta uz 30 dienām | Jāņa konts | gaida aprobāciju | M | S15: apliecībā nav produkta, vides un atslēgas numura, nav atslēgu maiņas. Jāizdara pirms pirmās publiskās apliecības |
| 10-12 | ADMIN savā adresē ar Cloudflare Access un divpakāpju apstiprinājumu; darbību žurnāls, sesijas | Jāņa konts | daļēji | M | Adrese un MFA darbojas. Trūkst nelabojama žurnāla skata, sesiju saraksta, pieprasījumu limita; īpašnieku atpazīst pēc e-pasta, ne pastāvīgā ID (S05, S06). Gaida tavu „jā” ADMIN maketam |
| 10-13 | D1 ikdienas rezerves kopijas atsevišķi, atjaunošanas pārbaude un statuss ADMIN | Jāņa konts | plānots | M | S16: nav nevienas automātiskas kopijas un atjaunošanas pārbaudes. Pirms publiskās D1 |
| 11-01 | Praktiskā sistēmas un drošības pārbaude ar īstu aprīkojumu | īpašnieks (pārbauda), abi konti (labo) | daļēji | L | Praktiskā aprobācija pa prioritātēm: APROBACIJAS_PLANS.md. Publicēšanai vajag visu 1. prioritāti; 1.0 pilnai aprobācijai arī 2. |
| 12-02 | Juridiskā persona, rekvizīti un juridiskā pārbaude | īpašnieks | atlikts | – | L1: kas ir datu pārzinis un ar kādiem rekvizītiem. Publicēšanai ar kontiem vajag pārzini; pārdošanai arī juridisku pārbaudi |
| 12-03 | Sākumlapa, privātuma politika, pārdošanas noteikumi | Jāņa konts (teksti), īpašnieks (apstiprina) | plānots | M | Privātuma politika un noteikumi ir melnraksti. Pēc 12-02 un B-24, B-25 |
| B-24 | Lietotājs nevar izdzēst savu kontu un tā datus no licenču servera | Jāņa konts | atvērts | M | Dzēšana serverī un poga „Mans konts”. Pēc 0.92.0 |
| B-25 | Privātuma politikas sākums saka „neglabā tavus datus savā serverī”, bet licenču serveris glabā kontu | Jāņa konts | atvērts | S | Teksts; kopā ar 12-03 |

### P1: obligāti pirms 1.0 (20)

| ID | Darbs | Atbildīgais | Statuss | Apjoms | Atkarības un piezīmes |
|---|---|---|---|---|---|
| D24 (0.93.0) | Jaunais DRYRAY ADMIN pēc apstiprinātā maketa | Jāņa konts | gatavs izvietošanai | M | Apstiprināts; liek pēc 0.92.0 testa vidē |
| 02-05 | Pilna šāviena cikla animācija (ceļš līdz šāvienam) | Outland konts (priekšlikums Jāņa kontam) | plānots | M | Izstrāde gaida īpašnieka apstiprinājumu maketam: https://claude.ai/artifact/Rgs1z7Afd1tB8qTDMiQcSY. Maketā ir laiks pirms šāviena, trāpījums un kustība pēc tā. Daļa „ceļš līdz šāvienam” skar uztveršanu un paliek atvērta (L56). Kodā un imitācijā redzams (praktiski nav apstiprināts): pēdējam sērijas šāvienam kustību neieraksta |
| T-13 | Telefons īsi glabā trāpījumus, līdz dators apstiprina | nav piešķirts: gaida tavu „jā” | plānots | M | Kopā ar B-02. Risinājumu vispirms izskaidro tev. Paliek 1.0 (L55) |
| 03-14 | Darbs bez interneta (03.f), QR abos virzienos | Jāņa konts | plānots | L | L36. Zars mwjxn4-03f konfliktē ar tagadējo kodu, jāpārnes. Paliek 1.0 (L55) |
| 04-06 | Vēsturi saglabāt Google kontā (arī dalībniekam) | Jāņa konts | daļēji | S | Savi rezultāti jau sinhronizējas; atlikusī dalībnieka daļa ir 09-04 |
| 06-02 | Vairākas kameras individuālajā un vadītāja režīmā, vingrinājumi pa kamerām | īpašnieks | daļēji | – | Daļas uzbūvētas; atliek pārbaude ar vairākām īstām kamerām (soļi AP-11 līdz AP-32) |
| 09-02 | Nodarbība ar visiem uzdevumu veidiem, dueļiem un trasēm | Outland konts (priekšlikums Jāņa kontam) | plānots | M | Izstrāde gaida īpašnieka apstiprinājumu maketam: https://claude.ai/artifact/Rgs1z7Afd1tB8qTDMiQcSY. Dueļi un trases nodarbībā atsevišķi jau ir; jāsaliek vienā nodarbībā. Kodā un imitācijā redzams (praktiski nav apstiprināts): rezultātu ekrāns saskaita kopā dažādu uzdevumu punktus |
| 09-04 | Dalībnieka QR uz savu pārskatu ar «Saglabāt sev» | Jāņa konts | plānots | M | Kopā ar 04-06 dalībnieka daļu. Paliek 1.0 (L55) |
| 10-02 | Cenas un licences veids (tavs lēmums) | īpašnieks | atlikts | – | L1: cenas. Vajag pirms pārdošanas, ne pirms bezmaksas publicēšanas |
| 10-14 | Demonstrācija bez konta ar izdomātiem datiem | Jāņa konts | plānots | M | S11. Demonstrācija bez konta. Pēc 0.92.0 (tas pats sākuma ekrāns) |
| 10-15 | Beta testētāji testa vidē pieslēdzas ar Google, ne kopīgo frāzi | Jāņa konts | plānots | M | S12. Beta piekļuve katrai videi atsevišķi. Kopā ar publisko serveri (10-01) |
| 11-03 | K1: nekustīgs gaišs laukums bloķē trāpījumus | īpašnieks (pārbauda un izlemj) | plānots | M | Praktiski nav apstiprināts (L56). Vispirms saraksts ar izcelsmi un pārbaude ar īstu aprīkojumu; labo tikai ar tavu „jā” |
| 11-04 | K2: IR profils bez manuālas ekspozīcijas neieskaita | īpašnieks (pārbauda un izlemj) | plānots | M | Praktiski nav apstiprināts (L56). Vispirms saraksts ar izcelsmi un pārbaude ar īstu aprīkojumu; labo tikai ar tavu „jā” |
| 11-05 | K3: trāpījuma vieta nobīdīta | īpašnieks (pārbauda un izlemj) | plānots | M | Praktiski nav apstiprināts (L56). Vispirms saraksts ar izcelsmi un pārbaude ar īstu aprīkojumu; labo tikai ar tavu „jā” |
| 11-06 | K5: liels gaišs laukums tiek ieskaitīts | īpašnieks (pārbauda un izlemj) | plānots | M | Praktiski nav apstiprināts (L56). Vispirms saraksts ar izcelsmi un pārbaude ar īstu aprīkojumu; labo tikai ar tavu „jā” |
| 11-07 | K6: krāsu filtrs neietekmē galveno detektoru | īpašnieks (pārbauda un izlemj) | plānots | S | Praktiski nav apstiprināts (L56). Vispirms saraksts ar izcelsmi un pārbaude ar īstu aprīkojumu; labo tikai ar tavu „jā” |
| 11-08 | K17: lāzers pauzes laikā tiek iemācīts kā troksnis | īpašnieks (pārbauda un izlemj) | plānots | M | Praktiski nav apstiprināts (L56). Vispirms saraksts ar izcelsmi un pārbaude ar īstu aprīkojumu; labo tikai ar tavu „jā” |
| 12-01 | Privāts repozitorijs un domēns dryray.lv (pieejamība jāpārbauda) | īpašnieks, Jāņa konts | plānots | S | Kods tagad ir publiskā repozitorijā. Privātu vajag pirms pārdošanas; domēna pieejamība nav pārbaudīta |
| B-02 | Telefons kā kamera pazaudē šāvienus pie maza kadru skaita | nav piešķirts: gaida tavu „jā” | daļēji | M | Brīdinājums (T-12) ir; atlikušais ir T-13 |
| K19 | Viltus trāpījumu filtrs nesalīdzina ar stūra koda vietu | īpašnieks (pārbauda un izlemj) | atvērts | S | Praktiski nav apstiprināts (L56). Vispirms saraksts ar izcelsmi un pārbaude ar īstu aprīkojumu; labo tikai ar tavu „jā” |

### P2: neobligāti uzlabojumi (2)

| ID | Darbs | Atbildīgais | Statuss | Apjoms | Atkarības un piezīmes |
|---|---|---|---|---|---|
| B-04 | Automātiskā telefona šāvienu skaita pārbaude ir nestabila | Jāņa konts | atvērts | S | Nestabila automātiskā pārbaude, lietotāju neskar |
| PZ-216 | Studio papildinājums ST01–ST16: scenāriju un konfigurāciju vide | Outland konts | daļēji | M | Atlikušais no saraksta „Nav” docs/uzdevumi/07_studio.md. 07. posma prasības ir uzbūvētas; 1.0 tas netur |

### P3: pēc 1.0 (6)

| ID | Darbs | Atbildīgais | Statuss | Apjoms | Atkarības un piezīmes |
|---|---|---|---|---|---|
| 04-07 | Cita veida kontu reģistrācija, ne tikai Google | Jāņa konts | atlikts | L | L28 |
| 05-08 | Citas projektora spēles: krītoši un kustīgi mērķi, ātrums, izsekošana, virtuāla šautuve | nav piešķirts | plānots | L | L18 |
| 06-05 | IP kameras (ieplānot, vēlāk) | nav piešķirts | plānots | L | L18 |
| 10-06 | Organizāciju vietas: viena licence vairākiem vadītājiem | Jāņa konts | atlikts | M | L35 |
| 10-07 | Automatizēta licenču pārdošana | Jāņa konts | atlikts | L | L31; kopā ar PZ-278 |
| 13-01 | Arduino mērķis caur USB, skice un shēma | nav piešķirts | atlikts | L | L33 |

**Pēdējais solis:** jauna abu repozitoriju kopija un atjaunošanas punkts ([kārtība](../SAKT_SEIT.md#rezerves-kopijas)), pilns pārbaužu komplekts, īpašnieka „jā”, tad `main`.

Idejas NA01–NA27 un PZ-278 arī ir pēc 1.0; to izstrāde nav apstiprināta.

## Līdz 1.0: vēl jāizdara vai jāaprobē (110)

| ID | Posms | Prasība | Statuss |
|---|---|---|---|
| 00-07 | 00 | Spoguļošana: kameras attēls apgriezts pa kreisi un pa labi | gaida aprobāciju |
| 02-05 | 02 | Pilna šāviena cikla animācija (ceļš līdz šāvienam) | plānots |
| T-04 | T | Tveršanas slēdzis katra dalībnieka logā, kopējais paliek (0.51.0) | gaida aprobāciju |
| T-05 | T | Zonas stūrus velk brīvā formā (0.51.0) | gaida aprobāciju |
| T-07 | T | Poga «pietuvināt mērķi / pilns skats» (0.51.0) | gaida aprobāciju |
| T-08 | T | Tveršanas iespējas arī individuālajā treniņā (0.51.0–0.52.0) | gaida aprobāciju |
| T-09 | T | Vienai personai vairāki mērķi vienas kameras attēlā; sērija kopīga vai katrā mērķī (0.52.0) | gaida aprobāciju |
| T-10 | T | Tuvināšana mērķa logā (0.55.0) | gaida aprobāciju |
| T-11 | T | Katram dalībniekam sava lāzera krāsa un savs netveršanas lauks; vēlāk IR filtri un citas kameras | gaida aprobāciju |
| T-12 | T | Telefona kadru skaita rādītājs un brīdinājums | gaida aprobāciju |
| T-13 | T | Telefons īsi glabā trāpījumus, līdz dators apstiprina | plānots |
| T-14 | T | Tuvināšanas lodziņā izvēle «nemainīt loga izmēru, mainīt skatu» | gaida aprobāciju |
| T-15 | T | 10 sekunžu atskaite tveršanas laukumam | gaida aprobāciju |
| T-16 | T | Tuvināšanas poga loga augšējā pogu rindā, nevis kameras attēla vidū | gaida aprobāciju |
| 03-14 | 03 | Darbs bez interneta (03.f), QR abos virzienos | plānots: pēc tiešsaistes funkcijām; vieta plānā augstāk |
| 03-15 | 03 | Lapa atveras bez interneta, un tajā strādā mērķa atrašana un lāzera uztveršana | gaida aprobāciju |
| 04-03 | 04 | Google pieslēgšanās klients tavā kontā | gaida aprobāciju |
| 04-04 | 04 | Pieslēgšanās ar Google un sinhronizācija ar Drive | gaida aprobāciju |
| 04-05 | 04 | Progresa līkne, datu lejupielāde un dzēšana | gaida aprobāciju |
| 04-06 | 04 | Vēsturi saglabāt Google kontā (arī dalībniekam) | izstrādē |
| 04-08 | 04 | Vadītāja nodarbību dati ar dalībnieku vārdiem sinhronizējas starp viņa ierīcēm caur Google Drive | gaida aprobāciju |
| 05-01 | 05 | Individuālie veidi un seši dueļi | gaida aprobāciju |
| 05-02 | 05 | Taktiskie vingrinājumi ar laiku un signālu | gaida aprobāciju |
| 05-03 | 05 | Jauni mērķi: silueti, ķīlnieks, galva, figūras ar cipariem, punkti 1–10, sektoru disks, vadības lapa | gaida aprobāciju |
| 05-04 | 05 | Mērķu bibliotēka, komplekti pa 4 ar logo, drukāšana pēc vingrinājuma | gaida aprobāciju |
| 05-05 | 05 | Vingrinājumi arī individuālajā profilā | gaida aprobāciju |
| 05-06 | 05 | Vingrinājumi vadītāja nodarbībā | gaida aprobāciju |
| 06-01 | 06 | Vairākas kameras: plāns apstiprināts un uzbūvēts | gaida aprobāciju |
| 06-02 | 06 | Vairākas kameras individuālajā un vadītāja režīmā, vingrinājumi pa kamerām | izstrādē |
| 06-03 | 06 | Trases ar stacijām, laiks starp tām, «šaut / nešaut» un secība | gaida aprobāciju |
| 06-04 | 06 | Vairākām kamerām der gan telefoni, gan USB kameras | gaida aprobāciju |
| 06-06 | 06 | Līdz 12 mērķiem katrai personai, ar atšķirīgiem stūru kodiem | gaida aprobāciju |
| 06-07 | 06 | Poga, kas izvēlēto kameru izliek lielajā logā; lielais laukums sadalās pa kamerām un vienā logā var redzēt abus mērķus | gaida aprobāciju |
| 06-08 | 06 | Maināms paneļu platums ar rokturi (kā RouteMaster) | gaida aprobāciju |
| 06-09 | 06 | Dalībnieka loga pogas izkārtot pa visu platumu (vispirms makets) | gaida aprobāciju |
| 06-10 | 06 | Panelī „Mērķis un kamera” mērķu pogas 1–12 nav saspiestas vienā rindā un 10–12 nelūzt (vispirms makets) | gaida aprobāciju |
| 06-11 | 06 | Mērķis nav rezervēts un pārliekams uz citu logu | gaida aprobāciju |
| 06-12 | 06 | Kameras veida izvēle katrai kamerai | gaida aprobāciju |
| 06-13 | 06 | Telefona priekšējās vai aizmugurējās kameras izvēle | gaida aprobāciju |
| 06-14 | 06 | Vairākas kameras ar vairākiem mērķiem katrā (papildu iespēja) | gaida aprobāciju |
| 06-15 | 06 | Vadītājs var noņemt dalībnieku no pozīcijas | gaida aprobāciju |
| 06-16 | 06 | Poga iziešanai no režīma „tver ap mērķi” | gaida aprobāciju |
| 06-17 | 06 | Loga izmēru rokturi vadītāja logos | gaida aprobāciju |
| 06-18 | 06 | Līdz 8 vienlaicīgām pozīcijām (F09, Studio ST15; apstiprināts 29.12.) | gaida aprobāciju |
| 06-19 | 06 | Kontroles lapa dalībnieka logā: pārvietojams lodziņš, visos scenārijos, vairākas lapas (universāla vai vienam dalībniekam), tveršana ap mērķi to apiet | gaida aprobāciju |
| 06-20 | 06 | F01–F10: režīmu sakārtošana, rezultāti pa mērķiem (plāns: https://claude.ai/artifact/QjLXxy77Y9NJph9yNXBPB9) | gaida aprobāciju |
| 06-22 | 06 | Vadības lapas lodziņš: maināms izmērs, ko atceras, stūru kodi, zils uztveres laukums un pogu krāsas (sākt zaļa, apturēt sarkana, notīrīt dzeltena) | gaida aprobāciju |
| 06-23 | 06 | Rokturi starp dalībnieku logiem, kameru logiem un pie sānu paneļa: vienmēr redzami, ar līniju caur vidu | gaida aprobāciju |
| 06-24 | 06 | Vadības lapas uzraksti: lodziņā, kura lapa un ko tā vada, norāde par otru lapu; uz drukātās lapas liels „LAPA 2” vai „VISI”; sarkanā maska lodziņā pēc vadības lapas sliekšņa; starta atskaite 3, 2, 1 vienāda no lapas un ar pogu, arī precizitātes vingrinājumos | gaida aprobāciju |
| 06-25 | 06 | Vadības lapa der visos vingrinājumos (viens šāvējs vai vingrinājums: ar jebkuru numuru), pasaka iemeslu, ja sākt nevar; lodziņu velk līdz visām loga malām | gaida aprobāciju |
| 06-26 | 06 | Vadības lapa iekrāsota arī lielajā kameras skatā; kodu cipari, „AUGŠA” un trāpījumu punkti pielāgojas lapas izmēram kadrā | gaida aprobāciju |
| 06-27 | 06 | Pazudis mērķis: skats atiet un meklē citu lapu, par brīvu lapu jautā „Izmantot”; mērķa maiņa sērijas laikā ar slēdzi; „Netvert” pietuvina katru mērķi | gaida aprobāciju |
| 06-28 | 06 | Lapas veida kods (piektais kods) un nākamais drukas numurs; no divām lapām ar vienu numuru programma ņem derīgo | gaida aprobāciju |
| 07-01 | 07 | Veidot, izmēģināt, saglabāt, eksportēt un importēt savus uzdevumus | gaida aprobāciju |
| 07-02 | 07 | Studio sāk būvēt jau tagad, paralēli pārējam | gaida aprobāciju |
| 07-03 | 07 | Pirmais Studio rīks: izvēlies mērķi un skaitu, sagatavo drukāšanai ar dažādiem stūru kodiem (nevis vienkārši «drukāt visu») | gaida aprobāciju |
| 07-04 | 07 | Studio ir sava ieeja rīkā | gaida aprobāciju |
| 07-05 | 07 | Poga «drukāt visu bibliotēku» | gaida aprobāciju |
| 07-06 | 07 | Drukājot visu komplektu, var izvēlēties, cik mērķus ar atšķirīgiem kodiem drukāt (ne obligāti 12 no katra) | gaida aprobāciju |
| 07-07 | 07 | Uztveršana 5.–48. stūru kodu komplektam | gaida aprobāciju |
| 07-08 | 07 | Punkti pēc mērķa zonām | gaida aprobāciju |
| 07-09 | 07 | Studio no loga atver tā loga iestatīšanu, no augšējā paneļa kopējo; vizualizācijas un skaidrojumi | gaida aprobāciju |
| 07-10 | 07 | Ceļvedis lietotājam, līdzīgs RouteMaster. Apstiprināts: divos soļos pēc lielo izmaiņu apvienošanas; vispirms sākuma ekrāns un «Pirmā iepazīšanās», pēc tavas pārbaudes pārējais. Ikona izvēlnē, sadaļas ceļvedis no sadaļas, kopējais progress, ritināšana telefonā, jaunumu atzīme | gaida aprobāciju |
| 07-11 | 07 | Studio ST01–ST16, 1. solis: scenāriju bibliotēka, priekšskatījums, imports un eksports (zars claude/project-thread-pm6k14, docs/uzdevumi/07_studio.md) | gaida aprobāciju |
| 07-12 | 07 | Studio ST01–ST16 pārējie soļi: atvēršana nodarbībā, rezultātu sasaiste, profili, aprīkojums, Drive | gaida aprobāciju |
| 07-13 | 07 | Jaukts vingrinājums Studio: pats izvēlies, kurus vingrinājumus un mērķus likt kopā (piemēram, figūras un gredzenus); punkti katrai lapai un kopā | gaida aprobāciju |
| 08-01 | 08 | Dienas izaicinājums | gaida aprobāciju |
| 08-02 | 08 | Pamatkurss: drošība, stāja, satvēriens, tēmēšana, elpošana, mēlīte, sērija, ieskaite | gaida aprobāciju |
| 09-02 | 09 | Nodarbība ar visiem uzdevumu veidiem, dueļiem un trasēm | plānots |
| 09-03 | 09 | Rezultātu tabula PDF un CSV | gaida aprobāciju |
| 09-04 | 09 | Dalībnieka QR uz savu pārskatu ar «Saglabāt sev» | plānots |
| 10-01 | 10 | Licenču serveris: divi izmēģinājumi kontam, licenču kodi, pārbaude serverī; izmēģinājumu dati saglabājas | gaida aprobāciju |
| 10-02 | 10 | Cenas un licences veids (tavs lēmums) | atlikts (CONTROL L1), bet vajadzīgs līdz 1.0 |
| 10-03 | 10 | Īpašnieka panelis: licenču kodi, atlaides un bezmaksas licences; licences izsniedz manuāli | gaida aprobāciju |
| 10-04 | 10 | Licences apliecība darbam bez interneta uz 30 dienām | gaida aprobāciju |
| 10-05 | 10 | Programmas tekstos un noteikumos divi izmēģinājumi, nevis trīs (LV un EN) | gaida aprobāciju |
| 10-08 | 10 | Licences, izmēģinājumi, beta un lietotāji pie iekšējā DRYRAY ID; vēlāk vairāki pieteikšanās veidi bez apvienošanas pēc e-pasta | gaida aprobāciju |
| 10-09 | 10 | Vienots konta ceļš sākuma ekrānā, ieslēgta licences kontrole testa vidē un DRYRAY ADMIN četrās sadaļās | gaida aprobāciju |
| 10-10 | 10 | Viena pilna licence; piešķiršana arī pēc e-pasta pirms reģistrācijas; fiksēts, no aktivizācijas skaitīts un beztermiņa termiņš; brīdinājumi 30, 7 un 1 dienu iepriekš; pēctermiņa nav | gaida aprobāciju |
| 10-11 | 10 | Izmēģinājumu skaits un termiņš regulējams ADMIN, papildu izmēģinājumi lietotājam | gaida aprobāciju |
| 10-12 | 10 | ADMIN savā adresē ar Cloudflare Access un divpakāpju apstiprinājumu; darbību žurnāls, sesijas | izstrādē |
| 10-13 | 10 | D1 ikdienas rezerves kopijas atsevišķi, atjaunošanas pārbaude un statuss ADMIN | plānots |
| 10-14 | 10 | Demonstrācija bez konta ar izdomātiem datiem | plānots |
| 10-15 | 10 | Beta testētāji testa vidē pieslēdzas ar Google, ne kopīgo frāzi | plānots |
| 11-01 | 11 | Praktiskā sistēmas un drošības pārbaude ar īstu aprīkojumu | izstrādē |
| 11-03 | 11 | K1: nekustīgs gaišs laukums bloķē trāpījumus | plānots |
| 11-04 | 11 | K2: IR profils bez manuālas ekspozīcijas neieskaita | plānots |
| 11-05 | 11 | K3: trāpījuma vieta nobīdīta | plānots |
| 11-06 | 11 | K5: liels gaišs laukums tiek ieskaitīts | plānots |
| 11-07 | 11 | K6: krāsu filtrs neietekmē galveno detektoru | plānots |
| 11-08 | 11 | K17: lāzers pauzes laikā tiek iemācīts kā troksnis | plānots |
| 12-01 | 12 | Privāts repozitorijs un domēns dryray.lv (pieejamība jāpārbauda) | plānots |
| 12-02 | 12 | Juridiskā persona, rekvizīti un juridiskā pārbaude | atlikts (CONTROL L1), bet vajadzīgs līdz 1.0 |
| 12-03 | 12 | Sākumlapa, privātuma politika, pārdošanas noteikumi | plānots |
| K-01 | K | Īsi «?» skaidrojumi pie izvēlēm visā rīkā (kā Dropbox) | gaida aprobāciju |
| K-03 | K | Šī progresa un plāna lapa, atjaunota ar katru ideju | gaida aprobāciju |
| K-08 | K | Ziņot, kad gatava jaunākā dokumentācija un kad gatava jauna versija, ar to, kas tajā ir | izstrādē |
| K-10 | K | Balss komandas: tu saki „Uguni!” vai „Stop!”, un programma izpilda; pie pogām programma tās pati izsauc | gaida aprobāciju |
| K-11 | K | Progresa lapas dizains: īstais logo, visa ekrāna platums, teksts nepārklājas | gaida aprobāciju |
| K-12 | K | Aprobāciju atzīmēt lapā ar komentāriem un attēliem, glabāt GitHub | gaida aprobāciju |
| K-13 | K | Katrai jaunai testa versijai aprobācijas tabula un saite uz to progresa lapā (dara visi aģenti) | uzbūvēts |
| K-14 | K | DRYRAY CONTROL: privāts vadības sākuma ekrāns ar astoņām sadaļām, atsevišķa izvietošana | gaida aprobāciju |
| K-15 | K | DRYRAY CONTROL nepilnību novēršana C01–C11: privātā glabātuve, sinhronizācija, uzskaite katrai versijai, punktu identifikatori, datu aizsardzība, paneļa versija, vecās adreses, testu uzskaite, publicēšanas statuss | gaida aprobāciju |
| K-16 | K | DRYRAY CONTROL: tumšā, gaišā un sistēmas tēma, palielināms teksts un pieejamības iestatījumi visās sadaļās | gaida aprobāciju |
| K-17 | K | DRYRAY CONTROL aprobācijā pievienot bildes un uz tām norādīt kļūdas | gaida aprobāciju |
| K-18 | K | DRYRAY CONTROL aprobācijā sadaļa «Piezīmes no Claude saziņas»: visas sarunā teiktās piezīmes ar stāvokli un atzīmēšanu | gaida aprobāciju |
| K-19 | K | Integrētais aprobācijas režīms testa vidē (P16–P25): slēdzis, ceļvedis pa soļiem, notikumu un kļūdu fiksēšana, komentāri, progress, sinhronizācija ar CONTROL, vēsture | testa vidē |
| K-20 | K | Visu izstrādes zaru konsolidācija vienā testa versijā | testa vidē |
| K-21 | K | Balss: savi vārdi jebkurā valodā, mācīšana no treniņa vietas, skaņas stipruma josla, savā balsī ierakstītas komandas; uztver arī klusāk un no tālienes | gaida aprobāciju |
| K-22 | K | Divi Claude konti strādā paralēli ar vienu dokumentāciju un vienu CONTROL | uzbūvēts |

## Līdz 1.0: jau apvienots, publicēts vai apstiprināts (43)

Publicēts nenozīmē praktiski aprobēts; skat. aprobācijas plānu.

| ID | Posms | Prasība | Statuss |
|---|---|---|---|
| 00-01 | 00 | Visu veco versiju inventarizācija, audits un saglabāšana GitHub | apvienots |
| 00-02 | 00 | Pamatversija D3 sakārtota (0.13.0); pauze un iestatījumu saglabāšana atjaunota | publicēts |
| 00-03 | 00 | Jaunā saskarne ar šūnām, LV un EN (0.14.0) | publicēts |
| 00-04 | 00 | Stabilitāte, automātiskie testi, instrukcijas, licenču uzskaite (0.15.0) | publicēts |
| 00-05 | 00 | Izglītības režīms un aktivitāšu redaktors (0.16.0–0.17.0) | publicēts |
| 00-06 | 00 | Produkta platforma (0.18.0) | publicēts |
| 01-01 | 01 | Uztveršanas dzinējs atdalīts, uzvedība nemainīta (0.19.0) | publicēts |
| 02-01 | 02 | Jaunā saskarne, DRYRAY nosaukums, drošības animācijas (0.20.0–0.20.1) | publicēts |
| 02-02 | 02 | Kameras skats treniņā, izvēle «Kamera / Grafiskais», BOOT, telefona labojumi (0.21.1–0.21.3) | publicēts |
| 02-03 | 02 | Jauna kājene, informācija par rīku, privātuma politika | publicēts |
| 02-04 | 02 | Codex dizaina audits un sakārtošana (0.46.x) | publicēts |
| 02-06 | 02 | Šāvienu animācija un analīze vadītāja grupas skatā | publicēts |
| CF-01 | CF | Cloudflare testa vide ar frāzi un publiskā vide (0.20.2) | publicēts |
| CF-02 | CF | Ātrais ceļš sīkiem labojumiem testa vidē | apvienots |
| CF-03 | CF | Publiskā vide darbojas pa īstam, ar īstu kameru (nevis demonstrācija) | publicēts |
| T-01 | T | Auto kalibrācija, mērķa kustības paziņojums, sarkanais lāzers uz gaiša fona (0.21.4–0.21.6) | publicēts |
| T-02 | T | Viena kamera ņem vairākus mērķus | Jānis apstiprināja |
| T-03 | T | Tvert trāpījumus ap mērķi, slēdzis «Tvert / Netvert» (0.50.0) | Jānis apstiprināja |
| T-06 | T | Vairāki izslēgti laukumi, kuros trāpījumus neskaita (0.51.0) | Jānis apstiprināja |
| 03-01 | 03 | Telefons kā datora kamera, arī mobilajos datos; vairāki telefoni (0.27.0) | Jānis apstiprināja |
| 03-02 | 03 | Dalībnieka telefons ar savu mērķi (0.28.0) | Jānis apstiprināja |
| 03-03 | 03 | QR skeneris un savienojumi ar īstām ierīcēm (0.47.0) | Jānis apstiprināja |
| 03-04 | 03 | Pieteikšanās anketa sūta datus vadītājam | Jānis apstiprināja |
| 03-05 | 03 | Nodarbības gaita: rinda, izloze, «Esmu pozīcijā», «UGUNI», paziņojumu zvaniņš, vēsture telefonā | publicēts |
| 03-06 | 03 | 34 aprobācijas punkti (25.12.) un 29 punkti (26.12.) | publicēts |
| 03-07 | 03 | Apmācība pirms pozīcijas un kļūdu analīze | Jānis apstiprināja |
| 03-08 | 03 | 14 funkcionālie punkti F01–F24 no V0.46.0 (0.47.0) | publicēts |
| 03-09 | 03 | Kļūdaina trāpījuma neieskaitīšana (B06) un atskaņošana dalībniekam (B09) | publicēts |
| 03-10 | 03 | «Turpināt» pozīcijā, pogas vienā rindā, milimetri analīzē (0.49.0) | publicēts |
| 03-11 | 03 | Iemesls pie neaktīvas pogas «Uz treniņu» (0.49.1–0.49.2) | publicēts |
| 03-12 | 03 | Rezultātu un rindas ekrāns otram displejam vai projektoram | publicēts |
| 03-13 | 03 | Izstrādātāja režīms ar darbību žurnālu | publicēts |
| 04-01 | 04 | Konta, datu un privātuma pamati (0.21.0) | publicēts |
| 04-02 | 04 | Sēriju vēsture ierīcē, grafiki, analīze, grupas, CSV eksports, bez limita (0.22.0–0.24.1) | publicēts |
| 05-07 | 05 | Projektora mērķis (duelējošais koks) jaunā logā, kalibrācija bez stūra kodiem | Jānis apstiprināja |
| 09-01 | 09 | Dalībnieku grupas un salīdzinājums (daļa izdarīta agrāk) | publicēts |
| 11-02 | 11 | K4: auto kalibrācijas fona vērtība izlabota, jāpārbauda ar aprīkojumu | publicēts |
| K-02 | K | Vienots dizains, pārbaude telefonā un datorā pirms nodošanas tev | apvienots |
| K-04 | K | Dokumentācijas sakārtošana: posmu tabula, zari un nodošana atbilst šodienas stāvoklim | apvienots |
| K-05 | K | Ja beidzas lietojuma limits, darbu saglabā un turpina, kad limits atjaunojas | apvienots |
| K-06 | K | Jaunās prasības (kameras, 12 mērķi, Studio) prasību reģistrā | apvienots |
| K-07 | K | Progresa lapu atjaunot pēc katra notikuma: obligāta prasība dokumentos | apvienots |
| K-09 | K | Progress lasāms arī AI (PROGRESS.md un data.json), saite dokumentos | apvienots |

## Apstiprināts, bet pēc 1.0 (6)

Jāņa lēmumi L18, L28, L31, L33 un L35.

| ID | Posms | Prasība | Statuss |
|---|---|---|---|
| 04-07 | 04 | Cita veida kontu reģistrācija, ne tikai Google | atlikts |
| 05-08 | 05 | Citas projektora spēles: krītoši un kustīgi mērķi, ātrums, izsekošana, virtuāla šautuve | plānots |
| 06-05 | 06 | IP kameras (ieplānot, vēlāk) | plānots |
| 10-06 | 10 | Organizāciju vietas: viena licence vairākiem vadītājiem | atlikts |
| 10-07 | 10 | Automatizēta licenču pārdošana | atlikts |
| 13-01 | 13 | Arduino mērķis caur USB, skice un shēma | atlikts |

## Atcelts vai arhīvā (2)

| ID | Posms | Prasība | Statuss |
|---|---|---|---|
| 00-08 | 00 | Izglītības režīms netiek turpināts, paliek arhīvā | atlikts |
| 06-21 | 06 | Vingrinājumi arī vadītāja nodarbībā (pēc 0.72.0, atsevišķs solis) | atcelts |

## Neapstiprinātas idejas (27)

NA01–NA27, 1.0 apjomā neietilpst. Skat. [reģistru](FUNKCIJU_REGISTRS.md).

