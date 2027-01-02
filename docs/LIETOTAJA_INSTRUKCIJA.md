# DRYRAY lietotāja instrukcija

## V0.46.3 aprobācija

M11. Atver mēlītes attēlu. Pieskaries vēlreiz, izplet divus pirkstus un pārbīdi attēlu. Aizver ar ×. Pārbaudi, ka ir redzamas abas galvenes malas un slīdnis, pogas paliek savā vietā. Atkārto pēc telefona pagriešanas.

M12. Pāršķir visus desmit kļūdu piemērus, īpaši 1., 3., 5. un 6. kartīti. Attēla laukumam jāpaliek vienādam, parakstam jābūt salasāmam zem ārējā riņķa. Pārbaudi abās valodās.

## V0.46.2 · Apmācība

Atver [testa vidi](https://dryray-tests.cadet-latvia.workers.dev) un pārbaudi atzīmi „TESTA VIDE · 0.46.3”. Izvēlnē atver „Apmācība”. Atkārto LV un EN datorā un telefonā, arī horizontāli. Visur pārbaudi pilnas attēlu malas, DR zīmogus un pogu pieejamību. Pieskaries attēlam, lai atvērtu to pa visu ekrānu. Pieskaries vēlreiz, lai divkāršotu mērogu. Pārbīdi attēlu un aizver ar ×. Atbildi izvēlies ar burtu vai nosaukumu. Telefonā portretā A un B ir augšā, C centrā zem tiem.

- [ ] M01. Pāršķir visus četrus drošības likumus. Salīdzini numuru, virsrakstu un atbilstošo attēlu.
- [ ] M02. Katrā no trim pozīcijām pārbaudi 7 mazos numurus un atbilstošās saraksta pogas. Pagriežot telefonu, numuriem jāpaliek savās vietās.
- [ ] M03. Pārbaudi sadaļas nosaukumu „Precīzas šaušanas pamatprincipi”. Izvēlies A, C un B. A un C jāparāda atšķirīgi kļūdu skaidrojumi, B jāatzīmē kā pareizā atbilde. Pirms izvēles atbilde nav redzama.
- [ ] M04. Pāršķir acu kartītes turp un atpakaļ. Secība ir abas acis, labā, kreisā. Apakšējai shēmai un parakstam jāmainās reizē ar kartīti.
- [ ] M05. Pēc elpošanas soļiem izvēlies visas trīs pirksta kartītes. Pārbaudi attēlu, nosaukumu un atbildes atzīmi. Telefonā pogai jāaizņem viss attēla augstums.
- [ ] M06. Pārbaudi jauno nosaukumu un tekstu. Velc slīdni cauri abiem posmiem. Pirmajā jāizceļas zilajam 1, otrajā oranžajam 2. Attēls nedrīkst deformēties.
- [ ] M07. Pāršķir 14 komandas. Skaitītājs ir augšā pa kreisi, komandas centrā.
- [ ] M08. Atver kļūdu galeriju. Pāršķir visus 10 attēlus, īpaši pārbaudi 3. un 6. paraksta beigas. Atgriezies iepriekšējā kartītē. Atbilžu pogu nav.
- [ ] M09. Pēdējā solī pārbaudi lielā ķeksīša parādīšanos. Ar samazinātu kustību tas ir statisks. Dalībnieka režīmā pārbaudi arī kursa pabeigšanu pēc visu kartīšu apskates.
- [ ] M10. No sākuma un pēc dalības beigām atver QR priekšskatījumu. Galvenē jābūt pilnam DRYRAY logo un aizvēršanas pogai. Skenera pieslēgšana vēl ir izstrādē.

Turpini ar [iepriekšējiem 15 punktiem](DRYRAY_TEST_PLAN.md#v0461-aprobācija). D06 ilustrācijas pārbaudi pēc M01 un M05, D11 aizstāj M06, D16 un D24 papildina M10. Pie katras neatbilstības norādi numuru, ierīci, valodu un ekrānuzņēmumu.

Versijai 0.23.1. [In English](USER_GUIDE.md)

**0.46.1 apskate.** Telefonā izvēlies „Pievienoties nodarbībai” zem valodas pogām un ievadi kodu. Poga „Skenēt QR kodu” ar žetonu „Izstrādē” atver tikai dizaina priekšskatījumu. Kamera netiek ieslēgta. Kameras loga iestatījumus aizver ar krustiņu.

**0.46.0 dizaina kandidāts.** Ja logs ir zems, ritini saturu virs apakšējās pogu joslas. Vadītāja anketas iestatījumi šaurā logā izkārtojas cits zem cita.

> Pirmajā reizē programma jautā, kas trenējas. Īsa instrukcija ir arī programmā: **Izvēlne → Palīdzība**.

DRYRAY galvenā daļa ir treniņš. Izglītības sadaļa ir saglabāta, bet izvēlnē tās nav:

- **Treniņš:** kamera atrod izdrukātu mērķi un lāzera punktu uz tā, programma skaita punktus. Vienlaikus var trenēties 1–4 dalībnieki.
- **Izglītība:** seši mācību uzdevumi tāfelei, planšetei vai datoram. Vajag tikai programmu un pārlūku. Skat. [Izglītības režīms](#izglītības-režīms).

> Treniņa režīms ir pārbaudīts ar imitētu kameru, bet vēl nav pārbaudīts ar īstu aprīkojumu. Punktus pagaidām neizmanto sacensībām.

## Drošība

- Lieto tikai treniņa lāzeru ar zināmu, acīm drošu klasi.
- Nekad nevērs lāzeru pret cilvēkiem, dzīvniekiem, spoguļiem vai citām spīdīgām virsmām.
- IR lāzera stars nav redzams, tāpēc rīkojies ar to īpaši uzmanīgi.
- Pārliecinies, ka ierocis neizmanto īstu munīciju.
- Telefonā ir pieejama tikai individuālā vide. Trenējoties kopā ar draugu, pagriez telefonu guļus: mērķi ir blakus un sērija sākas abiem ar vienu pogu.

## Kas vajadzīgs treniņam

- Dators ar Chrome vai Edge un [Node.js](https://nodejs.org/).
- Web kamera un redzams lāzers vai IR kamera un IR lāzers.
- Printeris un A4 papīrs.
- Internets automātiskajai mērķa noteikšanai. Bez tā strādā [manuālā noteikšana](#bez-interneta).

## 1. Palaid programmu

1. Windows datorā atver mapi `app` un divreiz uzklikšķini uz `START_WINDOWS.bat`. Citur šajā mapē palaid `npm start`.
2. Pārlūkā atver `http://localhost:8000`.
3. Valodu **LV / EN** maini sākuma jautājumā, izvēlnes apakšā vai sadaļā **Iestatījumi**.

## 2. Izdrukā mērķus

1. Atver **Izvēlne → Mērķu bibliotēka**. Izvēlies, cik lapu komplektā (1–4), un pie vajadzīgā mērķa spied **Drukāt**. Sadaļā **Komplekts vingrinājumam** programma iesaka mērķi izvēlētajam vingrinājumam.
2. Izvēlies A4 un **100% mērogu**, bez pielāgošanas lapai.
3. Katram dalībniekam vajag savu lapu: 1. dalībniekam „Mērķis 1”, otrajam „Mērķis 2”.
4. Piestiprini lapu līdzeni. Visiem četriem stūru kodiem jābūt redzamiem.

Programma punktus pagaidām skaita pēc 10 gredzeniem ap lapas centru, tāpēc precīzi rezultāti ir gredzenu mērķim un siluetam ar gredzeniem. Pārējo mērķu zonas vēl neskaita.

**Vadības lapa.** Izdrukā to un novieto kamerai redzamā vietā, prom no mērķiem. Katrā pogā jātrāpa **divas reizes** 3 sekunžu laikā; pēc pirmās lodziņš rāda „VĒL 1×” un atskan signāls. Skaitu maina sadaļā **Iestatījumi → Vadības lapas poga**: 2 (sākumā) vai 1; ar 1 pogu vieglāk nejauši nospiež roka. **SĀKT / APTURĒT** sāk vai aptur sēriju, **NOTĪRĪT** notīra rezultātu (tikai tad, kad sērija nenotiek). Treniņa logā lapu rāda lodziņš: zaļa poga sāk, sarkana aptur, dzeltenā notīra. Virs lodziņa rakstīts, kura lapa tā ir un ko tā vada: „Lapa 2 · Dalībnieks 2” vai „Universālā · Visi”. Sarkani laukumi lodziņā rāda, kur lāzeru tobrīd var neuztvert. Lodziņu velk līdz jebkurai loga malai, izmēru maina ar stūru rokturiem, dubultklikšķis atjauno. Lapa der visos vingrinājumos; vingrinājumā vai tad, ja šauj viens, der vadības lapa ar jebkuru numuru. Pelēka poga nozīmē, ka sākt vēl nevar. Der gan divi īsi uzplaiksnījumi, gan lāzers, kas deg, kamēr tur: iededz to divas reizes vai aizved no pogas prom un atgriez. Ja lāzers iedegts blakus, uzved to uz pogas un brīdi paturi. Pēc nostrādāšanas nākamais trāpījums der pēc 2,5 sekundēm. Vecās izdrukātās lapas der arī turpmāk. Vajag automātisko mērķa atrašanu. Individuālajā treniņā drošībai jābūt apstiprinātai.

## 3. Izvēlies, kas trenējas

![Kas trenējas](ekranuznemumi/0.20_kas.jpg)

**Individuāli** ir treniņš vienam. **Vadītājs** ir grupas nodarbība 1–4 dalībniekiem. Izvēli vēlāk maina ar **Izvēlne → Mainīt vidi**. Testa vidē sāk ar **Pieslēgties ar Google**; nodarbībai var pievienoties bez konta. Sadaļā **Izvēlne → Mans konts** ir licence, izmēģinājumi, beta programma, Google Drive un profils; **Privātums** ļauj izslēgt rezultātu glabāšanu, tos izdzēst un lejupielādēt savus datus. Publiskajā versijā konts vēl nav vajadzīgs.

Sadaļas ar žetonu **Izstrādē** vēl nestrādā; atverot tās, programma to pasaka.

## 4. Individuāls treniņš

![Individuālā sākumlapa](ekranuznemumi/0.20_sakums_individuali.jpg)

1. Spied **Trenēties**, lai atkārtotu pēdējo uzdevumu, vai **Vingrinājumi**, lai izvēlētos citu: Precizitāte 3, 5 vai 10, savs skaits (1–100) vai brīvais treniņš bez punktiem.
2. Noskaties īso drošības animāciju un spied **Saprotu un apstiprinu**.
3. Atļauj kameru un pavērs to tā, lai redzama visa lapa. Kad parādās **Kamera redz mērķi**, spied **Sākt**. Ja gribi, pirms tam spied **Pārbaudīt lāzeru**. Ja datoram ir vairākas kameras, īsto izvēlies sarakstā **Kamera**. Ja attēls ir melns, pārbaudi objektīva aizsegu un vai kameru nelieto cita programma.
4. Pēc atskaites 3, 2, 1 atskan garāks signāls, un var šaut. Ekrānā ir kameras attēls ar mērķi un punkti; ar **Grafiskais** tā vietā redzi zīmētu mērķi. **Pauze** aptur sēriju, **Pārtraukt** to beidz, **Restartēt** sāk no jauna.
5. Pēc pēdējā šāviena redzi punktus, trāpījumus, kustības līnijas, grupas izmēru un laikus. **Atskaņot šāvienus** parāda lāzera ceļu pēc šāviena. **Vēlreiz** atkārto to pašu uzdevumu, **Cits vingrinājums** atver sarakstu, **Uz sākumu** aizver treniņu.

Ja treniņa laikā parādās, ka mērķis pazudis vai pakustējies, parādi kamerai visus četrus kodus; ja mērķis jāpārvieto sērijas laikā, spied **Pauze**, pārvieto, noturi mierā, līdz programma paziņo, ka kalibrācija atjaunota, un turpini. Kamēr mērķis kustas, šāvienus neieskaita. Lai trenētos ar draugu, starta ekrānā izvēlies **Trenēties kopā ar draugiem** un dalībnieku skaitu; katram vajag savu mērķi kamerā.

![Treniņš](ekranuznemumi/0.21.1_trenins.jpg)

![Rezultāts](ekranuznemumi/0.20_rezultats.jpg)

### Vingrinājumi un dueļi

Sadaļā **Vingrinājumi** individuālajā vidē ir arī grupēšana, ieskaite, sērija ar laiku, ātrums, precizitāte un ātrums, uz signālu, šaut / nešaut un secība. Sadaļā **Duelis** ir seši dueļi 2–4 dalībniekiem.

1. Izvēlies veidu un, ja jautā, dalībnieku vai mērķu skaitu. Katram mērķim vajag savu izdrukātu lapu, visām jābūt vienas kameras skatā.
2. Apstiprini drošību un spied **Sākt**. Pēc atskaites 3, 2, 1 atskan garāks signāls; ja ir nejaušs signāls, atskaites nav, gaidi pīkstienu. Starts no vadības lapas ir tāds pats.
3. Šāviens pirms signāla kārtu sāk no jauna; atkārtotu neieskaita un kārtu šis dalībnieks zaudē.
Vēl ir nosauktā vieta (pēc signāla trāpi tur, kur pateikts), atmiņa (pēc **Sākt** iekrāsojas trīs figūras, signāla brīdī tās pazūd; trāpi tieši tajās, jebkurā secībā), laika norma, seši ātri, šāviena pulkstenis, bez kļūdas, pulkstenis un 101 (atņem punktus tieši līdz nullei).

**Katram vingrinājumam savs mērķis.** Vajadzīgā lapa rakstīta vingrinājuma joslā. Ja kamerai priekšā ir cita lapa, logā ir kartīte „Nav īstais mērķis”, lodziņš ar atrasto un vajadzīgo lapu un poga „Drukāt vajadzīgo lapu”, un sākt nevar. Pirms sērijas kamerai jāredz vismaz trīs no četriem lapas stūra kodiem. Ja kamera redz arī pareizo lapu ar citu numuru, programma to izvēlas pati (nodarbībā mērķus piešķir vadītājs). Lapas attēls ir arī vingrinājumu sarakstā. Ja vienas kameras skatā ir divas lapas ar vienu numuru, programma ņem to, kas der vingrinājumam; ja der abas, to pasaka un sākt neļauj. Drukājot programma pati piedāvā nākamo numuru (1–8), un to var arī izvēlēties. Lapām, kas drukātas no šīs versijas, apakšā pa vidu ir piektais kods, kas pasaka lapas veidu; agrāk drukātās lapas der tālāk, tām veidu atpazīst pēc zīmējuma. Vieta, kurā jātrāpa, pēc signāla iekrāsojas uz mērķa ekrānā.

| Lapa | Vingrinājumi |
|---|---|
| Gredzenu mērķis vai Siluets ar gredzeniem | visi pārējie, arī precizitātes sērijas |
| Siluets ar A, C, D zonām | Silueta zonas, Galva pēc signāla |
| Siluets ar apļiem | Apļi uz silueta; 2 krūtīs, 1 galvā; Silueta duelis |
| Kvalifikācijas siluets | Kvalifikācija |
| Ķīlnieks | Ķīlnieks, Ķīlnieks: galva, Ķīlnieka duelis |
| Desmit apļi | Desmit apļi, Nejaušie apļi |
| Sektoru mērķis | Ap disku, 301, 301 duelis |
| Figūras un cipari | Atmiņa, Atrodi un trāpi, Figūru secība |
| Jebkura | Brīvais treniņš |

4. Beigās redzams rezultāts vai uzvarētājs un katram dalībniekam mērķis ar trāpījumiem, **Atskaņot šāvienus**, analīze un šāvienu tabula. **Vēlreiz** sāk to pašu uzdevumu, **Apturēt** kārtu neieskaita.

## 5. Grupas nodarbība

Vadītāja sākumlapā spied **Sākt nodarbību**. Priekšā ir seši īsi soļi:

1. **Vingrinājums:** uzdevums un šāvienu skaits.
2. **Dalībnieki:** pozīciju skaits, sērijas, piegājieni un rindas kārtība.
3. **Aprīkojums:** automātiska vai manuāla mērķa noteikšana, kameras tips un skaits, mērķu un kameru sadalījums.
4. **Anketa:** grupa, papildu lauki ar nosaukumiem, pieteikšanās telefonā un datu glabāšana.
5. **Drošība:** pēc animācijas apstiprini visus četrus punktus.
6. **Kopsavilkums:** izvēlētais vienuviet, QR reģistrācija, rinda un vārdi pozīcijām bez telefoniem.

Vadītāja un individuālā treniņa iestatījumi saglabājas atsevišķi. Nodarbību var sākt arī bez dalībniekiem un pievienot tos vēlāk (ar QR kodu vai ar roku).

Spied **Uz treniņu**. Sēriju var sākt, kad pozīcijā ir apstiprināts dalībnieks; kameru un mērķi pārbauda ar **Tests**. Sērijas laikā katra logā redzams kameras attēls vai, izvēloties **Grafiskais**, zīmēts mērķis. **Pārtraukt visiem** aptur sēriju, pēc tam var **Turpināt** vai **Pabeigt**. Ja dalībnieks atvienojas vai aiziet, sērija apstājas un vadītājs to redz mērķa logā. Ja dalībniekam jāatkārto vingrinājums, to apstiprina vadītājs. Nodarbību beidz ar pogu **Beigt nodarbību** dalībnieku sagatavošanas lapā pie reģistrācijas. Sērijas un piegājienus var mainīt arī pēc izlozes.

**QR skeneris un savienojums:** telefonā **Skenēt QR kodu** ieslēdz kameru, kamēr skenera logs ir atvērts. Ja savienojums pārtrūkst, spied **Atjaunot savienojumu**.

**Mērķi:** katram šāvējam ir savs mērķa numurs, arī ar vairākām kamerām.

**Telefoni kā kameras:** poga **+ Telefons** rāda QR kodu. Var pievienot vairākus telefonus, katru nosaukt un mērķa loga iestatījumos izvēlēties kameru. Ar daudziem telefoniem vienlaikus tas vēl nav pārbaudīts.

| Poga | Taustiņš | Ko dara |
|---|---|---|
| Sākt | Atstarpe vai Enter | Sāk sēriju |
| Pauze / Turpināt | P | Aptur un turpina; pauzes laiks netiek skaitīts |
| Pārtraukt | – | Beidz sēriju un rāda rezultātu |
| Restartēt | R | Notīra rezultātu jaunai sērijai |
| Uz sākumu | Pārlūka „Atpakaļ” | Atgriežas sākumlapā |

Ja sērija vēl notiek, programma pirms rezultātu dzēšanas pārjautā.

**Labi zināt**

- Kamēr sērija notiek, programmas logam jābūt redzamam. Ja to paslēpj, sērija pati apstājas pauzē.
- Individuālā sākumlapā rāda, cik treniņu un šāvienu bijis šonedēļ. Visas sērijas ar punktiem ir sadaļā **Mans progress** (vadītājam **Rezultāti**): atver sēriju, lai redzētu mērķi un katra šāviena punktus un laiku. Ar **Eksportēt CSV** atlasītās sērijas saglabā failā (atver ar Excel). **Saglabāt PDF** atver drukas logu: izvēlies „Saglabāt kā PDF” vai printeri. Pārskatā ir atlasīto sēriju kopsavilkums, labākie mērķi un tabula; vadītājam arī dalībnieku salīdzinājums. Vēsture netiek automātiski dzēsta. Vēsture glabājas tikai šajā ierīcē; to var izdzēst turpat. Augšā ir šīs nedēļas sērijas, šāvieni un nedēļas pēc kārtas, zem tām izvēlētā vingrinājuma **progresa līkne** ar rekordu; bez izvēles rāda pēdējo vingrinājumu, kuram ir vismaz divas sērijas. Dueļus un kopējos treniņus līknē neieskaita.
- **Dienas izaicinājums** (sākuma augšējā šūna) katru dienu dod vienu uzdevumu. Ieskaita dienas pirmo pilno sēriju un salīdzina ar taviem agrākajiem mēģinājumiem tajā pašā uzdevumā; pēc tam vari trenēties, cik gribi.
- **Pamatkurss** ir astoņas nodarbības. Katrā izlasi skaidrojumu (vai apskati to ar attēliem), atzīmē paškontroli un izšauj vingrinājumu. Progress saglabājas šajā pārlūkā. Nodarbību teksti vēl ir melnraksts, un vērtēšana ar punktu slieksni nav ieslēgta.
- Vēsturē ir grafiki (rezultāts laikā, grupējums, sērijas pa dienām un diennakts laiku, punktu sadalījums), filtri un šāvienu atskaņošana.
- Vadītājs sadaļā **Dalībnieki** var saglabāt grupas (vārdus pa rindām) un ar „Ielikt nākamos logos” mainīt šāvējus; **Rezultāti** tos salīdzina.
- **Distance** izvēle sākuma ekrānā tikai pieraksta attālumu pie rezultāta.
- Ja trenējas vairāki, pēc sērijas redzama **Rezultātu tabula** (telefonā poga „Tabula”) ar uzvarētāju un ātrāko trāpījumu.

Grupas rezultātā katra šāvēja logā ir poga **Atskaņot**. Dalībnieka telefonā pēc sērijas ir **Atskaņot šāvienus** ar to pašu kustību.

Kad dalībnieks atstāj pozīciju, vadītājs ar pogu **Turpināt** var atļaut vēl sērijas vai piegājienus. Analīzē attālumi ir gredzenos un milimetros.

Ja šāviens reģistrēts kļūdaini, vadītājs mērķa loga augšā spiež **Labot šāvienus** un pie šāviena **Neieskaitīt**; **Atjaunot** to atgriež. Sērijas laikā neieskaitītā vietā var šaut vēlreiz.

## 6. Iestatījumi treniņa laikā

Poga **Iestatījumi** treniņa ekrāna augšā:

- **Sērija:** šāvienu skaits, kodu norādes, **Tvert ap mērķi** un treniņa attēls (**Kamera / Grafiskais**).
- **Tvert ap mērķi (Tvert / Netvert):** ieslēgts, ieskaita arī garāmšāvienus ap lapu (0 punktu) un rāda visu, ko redz kamera. Tas pats slēdzis ir treniņa sākumā. Ja istabā kustība vai mirgo gaismas, var rasties viltus šāvieni. Ja vienā kamerā ir vairāki mērķi, uz katra redzams tā nosaukums un krāsojums, brīdinājums nosauc pazudušā vai kustīgā mērķa numuru, un laukumu starp tiem dala pa vidu; „?” pie šāviena nozīmē, ka tas trāpīja pie robežas.
- **Ja mērķis pazūd:** skats atiet no pietuvinājuma, un programma meklē visā attēlā. Iepriekšējo mērķi un kamerā vēl nebijušu lapu tā paņem pati, bet par citu brīvu lapu jautā „Izmantot” vai „Neizmantot”. Cita dalībnieka lapu tā neņem. **Mērķa maiņa sērijas laikā** (treniņa iestatījumos, sākumā izslēgta): brīvajā treniņā un precizitātes sērijās kameru drīkst pagriezt uz citu mērķi. Iepriekšējie trāpījumi paliek, jaunos skaita otrajam mērķim, un rezultātā ir tabula pa mērķiem. Kamēr kamera kustas, trāpījumus neskaita. Ja kamerai ir vairāki mērķi un izvēlēts **Netvert**, katru mērķi rāda pietuvinātu savā loga daļā.
- **Sarkanais uz gaiša fona** („Papildu”; web kamera, sarkanais lāzers): uztver punktu arī pēc sarkanuma. Izslēdz, ja parādās viltus šāvieni.
- **Kalibrēšana:** tiklīdz kamera redz mērķi, programma ekrāna vidū piedāvā kalibrēt gaismai. Tās laikā turi kameru un mērķi nekustīgi (telefonu noliec, netur rokā) un nešauj. Vari izvēlēties **Neveikt kalibrēšanu**.
- **Kamera:** kameras izvēle, auto kalibrācija un ekspozīcija. Auto kalibrāciju palaid pēc kameras novietošanas; tās laikā nelieto lāzeru un nestāvi priekšā mērķim.
- **Skaņa:** skaļums.
- **Balss komandas** ieslēdz sadaļā **Iestatījumi** vai treniņa iestatījumu cilnē **Skaņa** (sākumā izslēgtas). Programma saka „Sagatavoties”, „Stop”, „Pauze”, „Uguni” (sākot un turpinot) un „Šaušana pabeigta”; startu vienmēr dod pīkstiens. Ja ierīcē nav latviešu balss, vai gribi citu valodu, zem **Tava balss programmas komandām** pie komandas spied **Ierakstīt** un pasaki to; ieraksts beidzas pats, un programma to turpmāk saka tavā balsī.
- **Klausīšanās:** programma dzird tavu vārdu sākšanai (sāk vai turpina apturētu sēriju) un vārdu apturēšanai. Vārdi var būt jebkurā valodā, piemēram, „Uguni!” un „Stop!”; izvēlies tādus, kas skan atšķirīgi. Tās pašas pogas un nosacījumi darbojas kā līdz šim. Tajā pašā vietā spied **Iemācīt savus vārdus**: katru pasaki trīs reizes pie mikrofona, tad 10 sekundēs aizej uz treniņa vietu un pasaki katru vēl divas reizes. Augsts signāls nozīmē „pieņemts”, zems „pasaki vēlreiz”. Josla rāda skaņas stiprumu; runai jāpārsniedz svītra. **Izmēģināt** no treniņa vietas parāda, vai vārdu atpazīst; ja nē, pievieno šo paraugu ar **Tas bija „sākt”** vai **Tas bija „apturēt”**. Ja ir vairāki mikrofoni, tur var izvēlēties citu. Mikrofons ir ieslēgts tikai atvērtā treniņā, mācot, izmēģinot vai ierakstot. Ļoti skaļā vidē programma vārdu var nesadzirdēt, tāpēc apturēšanai vienmēr der arī poga.
- **Papildu:** uztveršanas sliekšņi. Maini tikai tad, ja šāvieni netiek ieskaitīti vai parādās viltus šāvieni.

Izvēles saglabājas šajā pārlūkā. **Atjaunot kameras noklusējumu** atceļ kameras un papildu izmaiņas.

Poga ar slīdņiem kameras attēla logā ļauj mainīt mērķi un noteikšanas veidu tikai tam dalībniekam. Tur manuālo noteikšanu var ieslēgt arī individuālajā treniņā.

## Bez interneta

1. Loga iestatījumos **Mērķis un kamera** pārslēdz **Noteikšana** uz **Manuāli**.
2. Kameras attēlā noklikšķini četru stūra kodu **ārējos stūrus**, tieši melnā kvadrāta malā: augšā pa kreisi, augšā pa labi, apakšā pa labi, apakšā pa kreisi. Jo precīzāk, jo pareizāki punkti.
3. Pēc tam nekustini ne kameru, ne mērķi. Ja tie pakustējušies, atzīmē stūrus no jauna.

## Izglītības režīms

![Izglītības izvēlne](ekranuznemumi/0.17_izglitiba_izvelne.jpg)

1. Atver `http://localhost:8000/#/izglitiba`.
2. Šūnās izvēlies uzdevumu, grupu skaitu (1–4), uzdevumu skaitu, līmeni un laiku.
3. Spied **Sākt**. Uz tāfeles ieslēdz **Pilnekrānu**.
4. Augšā redzams, kura grupa atbild. Pieskaries laukumam, tad spied **Pārbaudīt**. **Atsaukt** noņem pēdējo pieskārienu, **Padoms** palīdz, bet dod mazāk punktu.
5. Pēc skaidrojuma spied **Tālāk**. Beigās ir kopsavilkums ar to, ko atkārtot.

![Uzdevums](ekranuznemumi/0.16_izrekini_un_trapi.jpg)

| Uzdevums | Ko dara |
|---|---|
| Izrēķini un trāpi | Savāc uzdoto summu ar mērķa gredzeniem |
| Koordinātas | Atrod punktu koordinātu tīklā |
| Vidējais un izkliede | Atzīmē vidējo vai salīdzina divas punktu grupas |
| Reakcijas laiks | Pieskaras, tiklīdz parādās zaļais aplis |
| Atbilžu lauki | Izvēlas pareizo atbildi |
| Secība | Atkārto redzēto simbolu secību |

### Savas aktivitātes

![Redaktors](ekranuznemumi/0.17_redaktors.jpg)

1. Atver pelēko šūnu **Bibliotēka** un spied **Jauna aktivitāte**. Vari arī dublēt demonstrācijas aktivitāti.
2. Ieraksti nosaukumu, izvēlies kategoriju, grūtību un laiku.
3. Ieraksti jautājumus, katram 2–4 atbildes, un atzīmē pareizo. Vairākus uzreiz: **Pievienot vairākus uzreiz**, katrā rindā `jautājums; pareizā atbilde; nepareizā; nepareizā`.
4. Spied **Saglabāt**, tad kartītē **Izmantot** un sākuma ekrānā **Sākt**.

Aktivitātes glabājas tikai šajā pārlūkā. **Eksportēt** saglabā failu, ko citā datorā atver ar **Importēt**. Importēt var arī `.csv` vai `.txt` ar jautājumu rindām.


**Tastatūra:** bultiņas pārvieto krustiņu, Enter atzīmē, Backspace atsauc, Tab ved uz pogām.

Rezultāti netiek saglabāti. Ja tos vajag, uzņem kopsavilkuma ekrānattēlu. Gatavos jautājumus pirms stundas pārskati. Sīkāk: [izglītības režīma apraksts](DRYRAY_IZGLITIBA.md).

## Telefons un planšete

Izglītības režīmu var atvērt citā ierīcē tajā pašā Wi-Fi:

1. Datorā mapē `app` palaid `npm run tikls`. Ja Windows jautā, atļauj piekļuvi privātajā tīklā.
2. Planšetē, telefonā vai tāfeles pārlūkā atver adresi, ko parāda logs, piemēram, `http://192.168.1.20:8000`.
3. Lieto tikai uzticamā tīklā. Kad beidz, aizver servera logu.

Tāfelei, kas pieslēgta datoram kā ekrāns, tas nav vajadzīgs: pietiek ar parasto palaišanu.

Treniņa saskarne der arī mazam ekrānam, taču pārlūks kameru atļauj tikai adresē `localhost` vai ar HTTPS, tāpēc telefonā nepietiek ar datora IP adresi. Pagaidām treniņam lieto datoru.

## Telefons kā datora kamera

Savienots telefons kļūst par 1. kameru individuālajā un vadītāja vidē; trāpījumus no tā attēla skaita dators. Telefonu noliec stabili (vēlams statīvā) tā, lai redz visus četrus mērķa kodus, un atstāj lapu atvērtu. „Taupīt bateriju” (vai pēc minūtes) ekrāns kļūst melns; pieskāriens to atjauno. Telefonu nebloķē: bloķētā telefonā pārlūks kameru aptur.

1. Datorā: izvēlne → „Savienot telefonu” → „Parādīt QR kodu”.
2. Telefonā noskenē kodu ar kameru, nospied „Ieslēgt kameru un savienot” un atļauj kameru.
3. Datorā nospied „Pievienot”, tad „Uz treniņu”. Atvienot var abās ierīcēs; tad dators atgriežas pie savas kameras.

## Dalībnieka telefons

Grupas treniņā dalībnieks var redzēt savu mērķi savā telefonā un nenākt pie datora.

1. Dalībnieka logā datorā nospied telefona pogu. Parādās QR kods.
2. Dalībnieks noskenē kodu ar telefona kameru un nospiež „Skatīt manu mērķi”.
3. Datorā nospied „Pievienot”. Telefonā redzami tikai šī dalībnieka dati: laiks, komanda „UGUNI!”, mērķis, punkti un šāvienu tabula. Poga augšā ieslēdz pilnekrānu (iPhone pārlūks to neļauj).

Kods der vienai ierīcei. Savienojums beidzas, kad aizver treniņu vai nospiež „Atvienot”; lai savienotu vēlreiz, vajag jaunu kodu.

## Nodarbība: dalības beigas un savienojums

- „Beigt dalību” telefona apakšā izņem dalībnieku no rindas. Pieteikuma datus telefonā dzēš, rezultātu vēsture paliek; vadītāja sarakstā ieraksts ir ar atzīmi „Beidza dalību”.
- „Nodarbība šobrīd nav aktīva”: vadītāja dators neatbild. „Nav savienojuma”: jāpārbauda tīkls. Telefons turpina mēģināt pats.
- Sākot jaunu nodarbību, iepriekšējie dalībnieki ir sadaļā „Iepriekšējo nodarbību ieraksti”.

## Rezultātu ekrāns

Otrs monitors vai projektors dalībniekiem: vietas, rezultāti, kas šauj, kas nākamais un kurā pozīcijā jāiet.

1. Vadītāja sagatavošanā (solis „Dalībnieki”) vai grupas treniņā spied „Ekrāns”, tad „Atvērt ekrānu jaunā logā”.
2. Pārvelc logu uz otru ekrānu un uzklikšķini tajā, lai tas atvērtos pa visu ekrānu.
3. Galveno logu neaizver: ekrāns rāda to, kas notiek tajā.

Vietu nosaka punktu summa, vienādas summas gadījumā desmitnieku skaits. Numurs ir pieteiktajiem un ar roku pievienotajiem dalībniekiem; telefonā tas ir zem vārda. Ekrānā redzami vārdi, tāpēc pirms rādīšanas pārliecinies, ka tas dalībniekiem ir pieņemami; vārdus, rezultātus un izsaukumu var izslēgt. Jauna nodarbība sāk jaunu tabulu; bez nodarbības tā paliek līdz „Notīrīt ekrāna rezultātus”.

## Apmācība un kļūdu analīze

Sadaļā „Apmācība” soli pa solim atkārto drošības likumus, precīzas šaušanas pamatus, komandas šautuvē un kļūdu atpazīšanu. Dalībnieka telefonā tā atveras pēc drošības noteikumiem; pēdējā solī dalībnieks apstiprina, ka ir gatavs pozīcijai. Vadītājs to var izslēgt nodarbības iestatījumos („Apmācība telefonā pirms pozīcijas”).

Ja sērijā ir vismaz 3 trāpījumi, zem rezultāta ir poga „Analizēt”. Tā parāda, kas visticamāk nav kārtībā, kāpēc un kā to labot. Zem 5 trāpījumiem tā ir agrīna norāde. Trāpījumi rāda tikai iespējamos iemeslus. Kreiļiem jāizvēlas „Kreilis”.

## Izstrādātāja režīms (testēšanai)

**Iestatījumi → Atvērt izstrādātāja logu** (vai Ctrl+Shift+D) atver jaunu logu. **Žurnālā** redzams, kas spiests, kas atvēries, paziņojumi, stāvokļi, kamera un kļūdas; ar **Lejupielādēt žurnālu** vai **Kopēt tekstu** to var pievienot kļūdas aprakstam. **Ierīce**, **Krātuve** un **Rādīšana** palīdz pārbaudīt datoru vai telefonu: elementu robežas, pieskārieni, ekrāna izmērs. Dati paliek šajā pārlūkā; ievadīto tekstu neraksta, dalībnieku vārdus aizklāj. Režīmu izslēdz cilnē **Lietotne**.

## Projektora mērķis (izstrādē)

Plāksnes uz sienas vai monitorā, ko trāpot tās pagriežas. Vajag sarkanu lāzeru un krāsu kameru.

1. Izvēlnē atver „Projektora mērķis” un nospied „Atvērt projektora logu”. Ievelc logu projektora vai monitora ekrānā un ar dubultklikšķi ieslēdz pilnu ekrānu.
2. Pavērs kameru tā, lai tā redz visu attēlu, un nospied „Kalibrēt”: tālāk viss notiek pats (gaišs ekrāns, pieci apļi melnā, spēles aina), un programma iestata ekspozīciju un punkta jutību. Pēc tam šauj piecos krustos: aplītim jāparādās tur, kur redzi sarkano punktu. Programma parāda nobīdi, un vari „Turpināt” vai „Kalibrēt vēlreiz”. Ja neizdodas, „Atzīmēt stūrus ar roku”. Ja kameru vai projektoru pakustina, kalibrē vēlreiz.
3. Izvēlies 1 vai 2 šāvējus un „Sākt”. Divatā A šauj kreisās puses plāksnes, B labās; trāpītā pārlec pretiniekam. Uzvar tas, kura puse paliek tukša, vai pēc 60 sekundēm tas, kam plākšņu mazāk.

Programmas logam jāpaliek redzamam. **Glancēts ekrāns atstaro staru kā spogulis:** novieto to tā, lai stars neatlec pret cilvēkiem.

## Ceļvedis

**Ceļvedis** ir izvēlnē pirmais, un **?** augšējā joslā to atver jebkurā sadaļā. Ieraksti, ko gribi izdarīt, vai izvēlies scenāriju un spied **Vadi mani**. Programmā ap vajadzīgo pogu parādās gredzens un blakus maza kartīte. Pogu spied pats; ceļvedis pamana darbību un parāda nākamo. Kartītē ir **Atpakaļ**, **Izlaist** vai **Tālāk**, **Paslēpt** un aizvēršanas krustiņš. Izietie scenāriji un iesāktais solis saglabājas šajā pārlūkā, un scenāriju var **Atkārtot**. Ceļvedis pats neko nenospiež; tas, ko tu spied tā laikā, notiek pa īstam. Telefonā vadītāja scenāriju nav.

## Ja kaut kas nestrādā

| Ko redzi | Ko darīt |
|---|---|
| „Programma neielādējās” | Palaid `START_WINDOWS.bat` un atver `http://localhost:8000`; failu neatver ar dubultklikšķi |
| „Kamerai nav atļaujas” | Atļauj kameru pārlūka adreses joslā, tad spied **Atjaunot kameru** |
| „Kamera ir aizņemta” | Aizver Zoom, Teams vai citu programmu, kas to lieto |
| „Mērķis nav atrasts” | Parādi visu lapu, novērs atspīdumus, pievirzi kameru |
| „Kamera ir aizsegta” | Noņem no objektīva roku vai vāciņu, ieslēdz gaismu |
| „Kamera nesūta attēlu” | Atvieno kameru un pievieno to no jauna |
| „Mērķi ir vienādi” | Izdrukā vienu no lapām ar citu numuru (poga kartītē) |
| „Meklē mērķi: kodi 3/4” | Viens stūra kods ir aizsegts vai ārpus kadra |
| „Mērķu atpazīšana neielādējās” | Pārbaudi internetu un spied **Mēģināt vēlreiz** vai lieto manuālo noteikšanu |
| Šāvieni netiek ieskaitīti | Samazini ekspozīciju, palaid auto kalibrāciju, aptumšo telpu |
| Parādās lieki šāvieni | Novērs atspīdumus un kustīgas gaismas, palielini spilgtuma slieksni |

Zināmās nepilnības ir [neatrisināto jautājumu sarakstā](DRYRAY_NEATRISINATIE.md).

## Privātums

Kameras attēls tiek apstrādāts tikai pārlūkā. Tas netiek ierakstīts vai nosūtīts. Vārdi, iestatījumi, treniņu punkti ar laikiem (bez vārdiem) un skolotāja jautājumi glabājas tikai šajā pārlūkā; tos izdzēš, notīrot vietnes datus. Izglītības rezultāti netiek saglabāti.

## Saziņa

cadet.latvia@gmail.com

## Autortiesības

Autors: Jānis Eglis. © 2025–2026 Jānis Eglis. Visas tiesības aizsargātas. Ārējās bibliotēkas un resursi saglabā to attiecīgās licences.

## Nodarbība ar dalībnieku telefoniem

1. Nodarbības solī „Dalībnieki” nospied „Atvērt reģistrāciju” un parādi QR kodu.
2. Dalībnieki noskenē kodu, ieraksta vārdu un uzvārdu un nospiež „Pieteikties”. Sarakstā redzi, kurš savienots.
3. „Ielikt nākamos logos” piešķir vietas; katra telefonā parādās viņa vieta, bet sērijas laikā mērķis un rezultāti.
4. „Beigt nodarbību” aizver nodarbību visos telefonos.

**Nodarbības gaita:** 1. solī izvēlies vingrinājumu (šāvienu skaitu sērijā). 2. solī izvēlies pozīciju skaitu, sērijas un piegājienus un parādi QR. Dalībnieku uzņem no saraksta vai zvaniņa labajā augšā. Dalībnieks telefonā izlasa drošības noteikumus. Spied **Izlozēt un aicināt**: telefonā parādās, kurš rindā, „Tu esi nākamais” un uz kuru pozīciju iet. Ja iestatījumos ieslēgta atļauja pozīcijā, pēc „Esmu pozīcijā” spied **Atļaut**. Sāc ar **Sākt visiem** vai katru logu atsevišķi. Pēc pēdējās sērijas telefonā ir „Atstāj pozīciju”, un pēc „Sapratu” tiek aicināts nākamais. Neatnākušu **Izlaid** vai **Izslēdz**; rindu pārkārto ar bultām. Dalībniekam bez telefona spied **Pievienot dalībnieku**, un pēc viņa sērijām **Atbrīvot pozīciju**.

Vadītāja lapai nodarbības laikā jāpaliek atvērtai. Sadaļā „Nodarbības iestatījumi” var izslēgt klātbūtnes un vadītāja apstiprinājumu (tie ir ieslēgti) un citas iespējas, mainīt anketas laukus (sākumā „Klase / kurss”), pievienot anketas laukus, noteikt glabāšanas termiņu un saglabāt profilu. Dalībnieku var pievienot arī ar roku, labot, dzēst un lejupielādēt sarakstu. Dati glabājas tikai vadītāja pārlūkā.

- **Kamera nestrādā:** zem QR koda ir adrese `…/#/kods` un 6 zīmju kods. Dalībnieks atver adresi un ieraksta kodu (tas der apmēram 10 minūtes; ekrānā vienmēr ir derīgais).
- **Otrs ekrāns:** „Atvērt jaunā logā” atver QR un kodu atsevišķā logā, ko var pārvilkt uz monitoru vai projektoru.
- **Cita grupa:** mainot grupas nosaukumu, sākas jauna nodarbība ar jaunu kodu. Kas visu izpildījis, var spiest „Piedalīties vēlreiz”.
- **Rezultāti telefonā:** ja ieslēgts „trāpījumus redz tikai pēc sērijas”, sērijas laikā redzams tikai šāvienu skaits. Vēsturē sēriju atver ar pieskārienu.
- Telefona skaņas sāk darboties pēc pirmā pieskāriena; iPhone klusais režīms tās var apklusināt.
