# Aprobācijas plāns

Ģenerēts ar [registri.py](registri.py). Testa versija: **0.93.0**. Aprobāciju atzīmē tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev); šis ir pilnais saraksts, no kā veidot punktus, un pamats P16–P25 režīmam.

Statusi: Nav pārbaudīts, Aprobācija uzsākta, Aprobēts, Aprobēts ar piezīmēm, Neizturēja pārbaudi, Gaida labojumu, Gaida atkārtotu aprobāciju, Bloķēts, Nav attiecināms (ar pamatojumu). Automātiska pārbaude nav aprobācija. Agrāks apstiprinājums neattiecas automātiski uz jaunu versiju: ja iespēja mainīta, statusu maina uz „Gaida atkārtotu aprobāciju” un veco ierakstu patur; nesaistīts labojums aprobāciju neanulē.

**Kopējais pieņemšanas kritērijs** katram punktam: ar īstu ierīci darbība notiek, kā aprakstīts prasībā, latviski un angliski, bez dizaina defektiem datorā (1366×768) un telefonā (390×844). Šaurāks kritērijs, ja tāds ir, rakstīts posma uzdevumā.

## Īsais saraksts: atlikusī 1.0 aprobācija

Soļi, kuriem CONTROL reģistrā vēl nav tava „strādā”: **214 no 218**. Panelī saglabātās atzīmes ir noteicošās; vienkāršāk iet pa grupām, katrai sagatavojot vajadzīgo vienu reizi.

**Automātiski pārbaudīts** nozīmē: programma ar imitētu kameru, lāzeru, telefonu vai Google dara gaidīto. **Praktiskā pārbaude** katram solim vajadzīga tik un tā; automātiskā to neaizstāj.

| Kas vajadzīgs pārbaudei | Soļi | No tiem automātiski pārbaudīti | AP numuri |
|---|---|---|---|
| Pietiek ar datoru, pārlūku un vienu kameru | 55 | 55 | AP-03, AP-04, AP-06, AP-21, AP-25, AP-36, AP-39, AP-40, AP-41, AP-48, AP-50, AP-55, AP-56, AP-76, AP-77, AP-78, AP-80, AP-81, AP-82, AP-84, AP-86, AP-87, AP-88, AP-94, AP-107, AP-108, AP-109, AP-110, AP-111, AP-112, AP-113, AP-114, AP-117, AP-121, AP-122, AP-123, AP-124, AP-126, AP-128, AP-129, AP-130, AP-131, AP-132, AP-134, AP-135, AP-136, AP-138, AP-148, AP-162, AP-163, AP-168, AP-213, AP-214, AP-217, AP-220 |
| Google konti, Drive, licences, ADMIN (īsts Google konts, dažiem soļiem divi) | 44 | 44 | AP-165, AP-166, AP-167, AP-169, AP-170, AP-171, AP-172, AP-173, AP-182, AP-183, AP-184, AP-185, AP-186, AP-187, AP-188, AP-189, AP-190, AP-191, AP-192, AP-193, AP-194, AP-195, AP-196, AP-197, AP-198, AP-199, AP-200, AP-201, AP-202, AP-203, AP-204, AP-205, AP-206, AP-207, AP-208, AP-209, AP-210, AP-211, AP-218, AP-221, AP-222, AP-223, AP-224, AP-225 |
| Lāzers un izdrukāti mērķi | 74 | 69 | AP-05, AP-07, AP-09, AP-12, AP-13, AP-24, AP-33, AP-34, AP-35, AP-37, AP-38, AP-42, AP-43, AP-44, AP-45, AP-46, AP-47, AP-51, AP-52, AP-53, AP-54, AP-57, AP-59, AP-63, AP-64, AP-65, AP-66, AP-92, AP-93, AP-96, AP-98, AP-100, AP-101, AP-102, AP-103, AP-104, AP-115, AP-116, AP-119, AP-120, AP-125, AP-127, AP-137, AP-139, AP-140, AP-142, AP-143, AP-144, AP-145, AP-146, AP-147, AP-149, AP-150, AP-151, AP-152, AP-153, AP-154, AP-155, AP-156, AP-157, AP-158, AP-159, AP-160, AP-161, AP-164, AP-174, AP-176, AP-177, AP-178, AP-179, AP-180, AP-181, AP-216, AP-219 |
| Telefoni un dalībnieki | 25 | 24 | AP-08, AP-10, AP-15, AP-23, AP-28, AP-49, AP-58, AP-62, AP-67, AP-68, AP-79, AP-85, AP-89, AP-90, AP-91, AP-95, AP-97, AP-105, AP-106, AP-118, AP-133, AP-141, AP-175, AP-212, AP-215 |
| Vairākas kameras | 14 | 14 | AP-11, AP-17, AP-18, AP-19, AP-20, AP-22, AP-26, AP-27, AP-29, AP-30, AP-31, AP-32, AP-61, AP-83 |
| IR aprīkojums vai projektors | 2 | 1 | AP-60, AP-99 |

### Aprobācijas secība

Pr. ir prioritāte: 1 bez šī nepublicē, 2 vajag pilnai 1.0 aprobācijai, 3 ērtības un iekšējie rīki. Atzīmi katram solim liek CONTROL vai testa vides panelī „Aprobācija”, kā līdz šim.

#### A. Var pārbaudīt tagad (201)

Testa vidē ir 0.93.0. Soli atkārto tikai tad, ja pārbaudē atrod kļūdu vai vēlāka versija maina tieši šo daļu. Treniņam un iestatījumiem vispirms jāpieslēdzas ar Google.

**A1. Dators un viena kamera, bez mērķa (94)**

| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |
|---|---|---|---|---|
| AP-108 | 1 | **Visa saskarne latviski un angliski.** Pārslēdz LV un EN un izej galvenās sadaļas. | Viss teksts mainās uzreiz; nekas nav apgriezts vai otrā valodā. | dators ar kameru |
| AP-111 | 1 | **Drošības logs pirms treniņa.** Individuālajā vidē izvēlies vingrinājumu un sāc. | Vispirms parādās drošības noteikumi; bez apstiprinājuma treniņš nesākas. | dators ar kameru |
| AP-117 | 1 | **Tveršanas slēdzis katra dalībnieka logā.** Divu dalībnieku nodarbībā ieslēdz tveršanu ap mērķi tikai vienam. | Otra dalībnieka logā nekas nemainās. | dators ar kameru |
| AP-56 (kopā ar AP-117) | 2 | **Kamēr logā tver ap mērķi, poga „Netvert ap” to izslēdz šim logam (0.66.2).** Kad logā tver ap mērķi, spied „Netvert ap”. | Tveršana ap mērķi izslēdzas tikai šim logam. | dators ar kameru |
| AP-121 | 1 | **Iemesls pie neaktīvas pogas „Uz treniņu”.** Sagatavošanā atstāj neapstiprinātu drošību un ej uz pēdējo soli. | Blakus neaktīvajai pogai rakstīts iemesls; to nospiežot, nonāk vajadzīgajā solī. | dators ar kameru |
| AP-124 | 1 | **Konts, dati un privātums.** Iestatījumos atver savus datus un izlasi, kas tiek glabāts. | Saprotams, kas glabājas šajā ierīcē un kā to izdzēst. | dators ar kameru |
| AP-126 | 1 | **Dalībnieku grupas un salīdzinājums.** Sadaļā „Dalībnieki” izveido grupu, pievieno dalībniekus un atver rezultātus. | Grupa saglabājas un rezultātus var salīdzināt. | dators ar kameru |
| AP-220 (kopā ar AP-126) | 1 | **Atkārtoti AP-126: dalībnieku grupas un salīdzinājums.** Sadaļā „Dalībnieki” izveido grupu, pievieno dalībniekus un atver rezultātus. | Grupa saglabājas un rezultātus var salīdzināt. | dators ar kameru |
| AP-213 (kopā ar AP-126) | 2 | **Grupu ar jau esošu nosaukumu nepārraksta bez jautājuma.** Saglabā grupu ar jau esošu nosaukumu. | Programma pajautā, pirms pārraksta. | dators ar kameru |
| AP-165 | 1 | **Pieteikšanās ar Google.** Konta lapā spied „Pieteikties”, izvēlies savu Google kontu, tad „Ieslēgt sinhronizāciju”. | Redzi savu vārdu un „Sinhronizēts”. | dators ar kameru, īpašnieka Google konts |
| AP-170 (kopā ar AP-165) | 1 | **Mana licence.** Pēc Cloudflare Secret pievienošanas pieslēdzies ar Google un atver „Mana licence”. | Redzams licences stāvoklis vai atlikušie divi izmēģinājumi, bez kļūdas. | dators ar kameru, īpašnieka Google konts |
| AP-182 (kopā ar AP-165) | 1 | **Īsta Google pieteikšanās un „Mana licence”.** Testa vidē pieslēdzies ar īpašnieka Google kontu un atver „Mana licence”. | Licences stāvoklis bez kļūdas; redzama poga „DRYRAY ADMIN”. | dators ar kameru, īpašnieka Google konts |
| AP-187 (kopā ar AP-165) | 1 | **Sākuma ekrāns un pieslēgšanās ar Google.** Atver testa vidi privātā logā, apskati sākuma ekrānu un pieslēdzies ar īpašnieka Google kontu. | Pirms pieslēgšanās redzami 2 izmēģinājumi un Google poga; pēc tam konts, „Īpašnieks: pilna piekļuve” un DRYRAY ADMIN. | dators ar kameru, īpašnieka Google konts |
| AP-199 (kopā ar AP-165) | 1 | **Viss sākas ar pieslēgšanos.** Izraksties un atver testa vidi datorā un telefonā. | Redzamas divas kartītes: „Pieslēgties ar Google” un „Pievienoties nodarbībai, Bez konta”. Treniņa izvēle un izvēlne parādās tikai pēc pieslēgšanās. | dators ar kameru, telefons un Google konts |
| AP-208 (kopā ar AP-165) | 1 | **BOOT un sākuma ekrāns: divas kartītes, augšā „TESTA VIDE · 0.92.0”, pie logotipa žetona nav.** Atver testa vidi datorā un telefonā. | Divas sākuma kartītes, augšā testa vides zīme ar versiju, pie logotipa žetona nav. | dators ar kameru |
| AP-209 (kopā ar AP-165) | 1 | **„Mans konts”: piecas sadaļas datorā un telefonā; licences žetons rāda tikai tavu licenci.** Pieslēdzies un atver „Mans konts”, apskati visas piecas sadaļas. | Sadaļas ir sakārtotas; licences žetons rāda tikai tavu licenci. | dators ar kameru, Google konts un telefons |
| AP-221 (kopā ar AP-165) | 1 | **Bez pieslēgšanās nav izvēlnes, „?” un Studio pogas.** Atver testa vidi, nepieslēdzoties, datorā un telefonā. | Redzi tikai pieslēgšanos, pievienošanos ar kodu un „Kā iegūt licenci”. | dators ar kameru, telefons un privāts logs |
| AP-222 (kopā ar AP-165) | 1 | **Bez pieslēgšanās tiešās adreses neatver sadaļas un mērķu druku.** Nepieslēdzoties atver adreses ar #/apmaciba, #/studio, #/merki, #/progress, #/rezultati un targets/generator.html. | Visur atveras sākuma ekrāns. | dators ar kameru |
| AP-166 | 1 | **Sinhronizācija divās ierīcēs.** Datorā izšauj individuālu sēriju, telefonā pieslēdzies ar to pašu kontu un sinhronizē. Tad izdzēs rezultātus vienā ierīcē un sinhronizē abas. | Sērija parādās otrā ierīcē; izdzēstais neatgriežas. | dators ar kameru, viens Google konts, divas ierīces |
| AP-211 (kopā ar AP-166) | 2 | **Iestatījumu un privātuma teksti atbilst ieslēgtai sinhronizācijai.** Ieslēdz sinhronizāciju un izlasi iestatījumu un privātuma tekstus. | Teksti neapgalvo, ka dati ir tikai šajā pārlūkā. | dators ar kameru, Google konts |
| AP-218 (kopā ar AP-166) | 2 | **Vēstures, grupu un anketas teksti atbilst sinhronizācijai.** Ar ieslēgtu sinhronizāciju izlasi vēstures, grupu un anketas tekstus. | Teksti atbilst sinhronizācijai. | dators ar kameru, Google konts |
| AP-167 | 1 | **Dalībnieku datu parole.** Ar grupu un dalībniekiem iestati sinhronizācijas paroli, otrā ierīcē ievadi to pašu. Pamēģini arī nepareizu. | Dati parādās tikai pēc pareizas paroles; paskaidrots, ka paroli atjaunot nevar. | dators ar kameru, Google konts, divas ierīces |
| AP-168 | 1 | **Atvēršana bez interneta.** Atver testa vidi ar internetu, uzgaidi, atslēdz internetu un pārlādē. Skaties arī ielādes tekstu. | Lapa atveras bez interneta; START_WINDOWS.bat netiek pieminēts. | dators ar kameru, iespēja atslēgt internetu |
| AP-171 | 1 | **DRYRAY ADMIN un jauns kods.** Atver https://dryray-admin-test.cadet-latvia.workers.dev, pieslēdzies ar Cloudflare Access un izsniedz kodu. | Kods parādās vienreiz; sarakstā tikai tā beigas. | dators ar kameru, Access un autentifikators |
| AP-172 | 1 | **Koda aktivizēšana ar citu kontu.** Ar otru Google kontu ievadi kodu. Šim kontam DRYRAY ADMIN nedrīkst būt redzams. | Licence ar pareizu termiņu; ADMIN nav. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-173 | 1 | **Beta licence, atsaukšana un filtrs.** Izsniedz beta licenci, aktivizē, ieslēdz „Tikai beta testētāji”, tad atsauc. | Testētājs redzams filtrā; pēc atsaukšanas licence neder. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-191 (kopā ar AP-173) | 1 | **Apturēta licence.** ADMIN aptur testētāja licenci; testētājs pārlādē lapu, pieslēdzas un mēģina sākt treniņu. | Jaunu treniņu nevar sākt; savi dati paliek apskatāmi; pēc atjaunošanas var. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-198 (kopā ar AP-173) | 1 | **Atsaukšana ar iemeslu.** Mēģini atsaukt licenci bez iemesla, tad ar iemeslu. | Bez iemesla neatsauc; ar iemeslu atsauc un lietotājs redz, ka licence atsaukta. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-183 | 1 | **Beta nosacījumi pirms aktivizēšanas.** DRYRAY ADMIN izsniedz beta kodu. Ar otru Google kontu to ievadi. | Vispirms redzami programmas nosacījumi; licence rodas tikai pēc „Piekrītu un aktivizēju”. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-184 | 1 | **Anketas izveide un obligātā anketa.** ADMIN → Beta testētāji: „Sākt no parauga”, pirmā anketa pēc 0 reizēm, ieslēdz „Aktīva”, saglabā. Testētāja kontā atver „Mana licence” un mēģini sākt treniņu; tad aizpildi anketu. | Jaunu treniņu nevar sākt, kamēr anketa nav nosūtīta; pēc tam var. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-185 | 1 | **Iesāktu nodarbību neaptur; anketa bez interneta.** Iesāc nodarbību, tad ADMIN ieslēdz jaunu obligātu anketu. Pēc nodarbības atslēdz internetu un aizpildi anketu, tad pieslēdz. | Nodarbība turpinās; atbilde nonāk ADMIN pēc savienojuma atjaunošanas. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-186 | 1 | **Beta testētāju saraksts, kopsavilkums un CSV.** ADMIN → Beta testētāji: apskati sarakstu un atbildes, lejupielādē CSV; apturi un atsāc beta licenci. | Testētājs, vērtējumi un komentāri redzami; CSV atveras; apturēta licence neder. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-188 | 1 | **Divi izmēģinājumi, trešais neatļauts.** Ar citu Google kontu pabeidz divas sērijas, tad mēģini sākt trešo; atkārto citā ierīcē. | Trešo nevar sākt arī citā ierīcē; rezultāti paliek apskatāmi; iesākta sērija netiek pārtraukta. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-169 (kopā ar AP-188) | 1 | **Divi bezmaksas izmēģinājumi.** Konta lapā atver „Piekļuves statuss” un noteikumus. | Visur rakstīts par diviem izmēģinājumiem. | dators ar kameru |
| AP-197 (kopā ar AP-188) | 1 | **Izmēģinājumu noteikumi.** ADMIN sadaļā „Izmēģinājumi” nomaini reižu skaitu; lietotāju sarakstā vienam kontam pievieno izmēģinājumus. | Jaunam kontam ir jaunais skaits; izvēlētajam kontam atlikums palielinās. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-200 (kopā ar AP-188) | 1 | **Jauns konts tajā pašā pārlūkā.** Iztērē izmēģinājumus ar vienu kontu, tad tajā pašā pārlūkā pieslēdzies ar citu jaunu kontu. | Jaunajam kontam izmēģinājumu vairs nav; īpašnieks var piešķirt papildu ADMIN panelī. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-189 | 1 | **Licence no lietotāju saraksta.** ADMIN → Lietotāji: izsniedz licenci testētāja kontam; tad tajā kontā sāc treniņu. | Licence un termiņš redzami kontā; treniņu var sākt. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-190 | 1 | **Aktivizācijas kods citā kontā.** ADMIN → Licences: izveido kodu, aktivizē to citā Google kontā; mēģini to pašu kodu vēlreiz. | Pirmoreiz licence aktivizējas, otrreiz kodu noraida. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-195 | 1 | **Licences termiņu veidi.** ADMIN sadaļā Licences izsniedz kodu „Dienas no pirmās aktivizācijas” un licenci ar „Fiksēts periods” nākotnē. | Aktivizētajam kodam termiņš skaitās no aktivizēšanas; nākotnes periods vēl neder un lietotājs redz, ka licence gaida sākumu. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-196 | 1 | **Licence pēc e-pasta pirms reģistrācijas.** Laukā E-pasts ieraksti vēl nereģistrētu Google adresi un izsniedz licenci; tad pieslēdzies ar to. | Pēc pieslēgšanās licence ir spēkā bez koda. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-201 | 1 | **Vēsture ir tikai savam kontam.** Ar licenci izšauj sēriju, tad pieslēdzies ar citu kontu un atver vēsturi. | Cita konta rezultāti nav redzami; atgriežoties savā kontā, tie ir. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |
| AP-202 | 1 | **Bez licences vēsturi neglabā.** Bez licences izšauj sēriju un atver vēsturi. | Redzi brīdinājumu, un sērija vēsturē nepaliek. | dators ar kameru, Google konts bez licences |
| AP-205 | 1 | **Ieeja ADMIN ar Access un autentifikatoru.** Pieslēdzies ar administratora kontu un autentifikatora kodu. | Atveras ADMIN panelis. | dators ar kameru, Access un autentifikators |
| AP-193 (kopā ar AP-205) | 1 | **DRYRAY ADMIN telefonā un parastam lietotājam.** Telefonā atver https://dryray-admin-test.cadet-latvia.workers.dev, pieslēdzies un izej visas ADMIN sadaļas; parastā kontā programmā pārbaudi, ka ADMIN nav. | Sadaļas lasāmas un nav platākas par ekrānu; parastam lietotājam ADMIN nav pieejams. | dators ar kameru, telefons, Access un autentifikators |
| AP-204 (kopā ar AP-205) | 1 | **ADMIN bez Access nav pieejams.** Privātā logā atver ADMIN adresi, nepieslēdzoties Cloudflare. | Redzi Cloudflare pieteikšanos (vai paziņojumu, ka nav pieslēgts), nevis paneli. | dators ar kameru, privāts pārlūka logs |
| AP-206 (kopā ar AP-205) | 1 | **Vecais ADMIN programmā pāriet uz jauno adresi.** Pēc pirmās ieejas atver programmā ADMIN paneli. | Programmā ir tikai saite uz ADMIN adresi. | dators ar kameru, Access un autentifikators |
| AP-224 (kopā ar AP-205) | 1 | **Jaunais ADMIN: septiņas sadaļas datorā un telefonā, LV un EN.** Pieslēdzies ADMIN adresē un izej visas sadaļas. | Izskats atbilst maketam; skaitļi atbilst testa datiem. | dators ar kameru, Access un autentifikators |
| AP-225 (kopā ar AP-205) | 1 | **ADMIN sesijas, darbību žurnāls un „Iziet”.** Sadaļā „Sistēma un audits” apskati sesijas un žurnālu, tad spied „Iziet”. | Sesija un darbības ir redzamas; pēc iziešanas panelis prasa pieslēgties no jauna. | dators ar kameru, Access un autentifikators |
| AP-207 | 1 | **Parastos lietotājus tas neskar.** Ar parastu kontu pieslēdzies, apskati licenci un sāc treniņu; ar telefonu pievienojies nodarbībai. | Viss strādā kā iepriekš. | dators ar kameru, parasts Google konts un telefons |
| AP-210 | 1 | **Divi konti vienā pārlūkā: otrs neredz pirmā dalībniekus, grupas, profilu un vēsturi; pirmajam atgriežoties, dati ir atpakaļ.** Pieslēdzies ar vienu kontu un izveido grupu, iziet, pieslēdzies ar otru, tad atkal ar pirmo. | Otrs konts pirmā datus neredz; pirmajam tie ir atpakaļ. | dators ar kameru, divi Google konti |
| AP-03 | 2 | **Zonas rokturi un laukumi testa režīmā.** Pavelc zonas stūrus un sarkanos laukumus, arī testa režīmā. | Viss velkas brīvi; laukumos trāpījumus neskaita. | dators ar kameru |
| AP-04 | 2 | **Poga «pietuvināt mērķi / pilns skats».** Kad mērķis atrasts, loga pogu rindā spied „Mērķis”. | Skats pietuvinās mērķim; vēlreiz nospiežot, atgriežas pilnais skats. | dators ar kameru |
| AP-06 | 2 | **Tuvināšana ar «nemainīt loga izmēru»; poga loga augšējā rindā.** Loga augšējā rindā spied „Tuvināt” un ieslēdz „Nemainīt loga izmēru, mainīt skatu”. | Skats palielinās logā un to var pārbīdīt ar peli. | dators ar kameru |
| AP-48 | 2 | **Dalībnieku, kas tālāk nepiedalās, var noņemt no pozīcijas (loga joslā un pozīciju sarakstā), ar apstiprinājumu.** Loga joslā un pozīciju sarakstā noņem dalībnieku. | Programma prasa apstiprinājumu, un pozīcija atbrīvojas. | dators ar kameru |
| AP-76 | 2 | **„?” augšā atver ceļvedi jebkurā sadaļā.** Nospied „?” augšā pa labi. Atkārto vēl divās sadaļās. | Atveras „Ceļvedis” ar lauku „Ko gribi izdarīt?” un šai sadaļai noderīgo. | dators ar kameru |
| AP-77 | 2 | **Lauks „Ko gribi izdarīt?” atrod scenāriju.** Ceļvedī ieraksti savu vajadzību, piemēram, „izdrukāt mērķus”. | Parādās atbilstošs scenārijs ar pogu „Vadi mani”. | dators ar kameru |
| AP-78 | 2 | **„Vadi mani” apliek gredzenu īstajai pogai un pēc nospiešanas rāda nākamo.** Spied „Vadi mani” un izdari pirmos trīs soļus. | Gredzens ir ap īsto pogu; pēc nospiešanas ceļvedis rāda nākamo. | dators ar kameru |
| AP-84 | 2 | **Sēriju un piegājienu skaitu var mainīt pie pozīcijām.** Atver soli „Pozīcijas” un maini „Sērijas vienā piegājienā” un „Piegājieni”; atkārto, kad secība izlozēta. | Jaunie skaitļi stājas spēkā un izlozētā secība saglabājas. | dators ar kameru |
| AP-86 | 2 | **Komandai „Pie mērķiem!” ir skaidrojums.** Apmācībā atver komandas un sameklē „Pie mērķiem!”. | Aprakstīts, kā doties pie mērķiem, ar piemēriem „Gar labo malu” un „Taisni”. | dators ar kameru |
| AP-87 | 2 | **Komandai „Uz sagatavošanās / izejas līniju soļos marš!” ir skaidrojums.** Apmācībā atver komandas un sameklē „Uz sagatavošanās / izejas līniju soļos marš!”. | Redzams, ka dalībnieks dodas uz šo līniju, dublējot komandu. | dators ar kameru |
| AP-88 | 2 | **Mēlītes nospiediena vingrinājums kustas pareizi.** Apmācībā atver mēlītes vingrinājumu, lēni spied un atlaid. | Mēlīte kustas pareizajā virzienā un nestiepjas; izskats saskan ar programmu. | dators ar kameru |
| AP-107 | 2 | **Pauze vienam un visiem.** Sērijas laikā nospied pauzi vienam dalībniekam, tad „Pauze visiem” un taustiņu P. | Laiks apstājas un turpinās no tās pašas vietas. | dators ar kameru |
| AP-109 | 2 | **Iestatījumi paliek pēc pārlādes.** Nomaini valodu un šāvienu skaitu, tad pārlādē lapu. | Abas izvēles ir saglabātas un programma atveras bez kļūdām. | dators ar kameru |
| AP-110 | 2 | **Sākuma ekrāns un izvēlne atver visas sadaļas.** Atver katru sākuma šūnu un pēc tam katru izvēlnes rindu. | Katra sadaļa atveras; „Uz sākumu” vienmēr atved atpakaļ. | dators ar kameru |
| AP-112 | 2 | **Izvēle „Kamera / Grafiskais”.** Treniņā pārslēdz „Kamera” un „Grafiskais”. | Attēls mainās, trāpījumi un punkti paliek. | dators ar kameru |
| AP-122 | 2 | **Rezultātu ekrāns otram monitoram.** Treniņā spied „Ekrāns” un atver rezultātu logu otrā monitorā. | Logā redzami rezultāti un rinda, un tie mainās līdzi nodarbībai. | dators ar kameru, otrs monitors |
| AP-128 | 2 | **Studio scenāriju bibliotēka.** Studio atver scenārijus, apskati vienu, eksportē un importē to atpakaļ. | Priekšskatījums saprotams; importētais scenārijs ir sarakstā. | dators ar kameru |
| AP-134 | 2 | **Ceļvedis neizlaiž drošības laukus.** Ceļvedī pie „Novadi nodarbību” spied „Vadi mani” un ej līdz solim „Drošība”. Apstiprini logu un atzīmē laukus pa vienam. | Kartīte rāda, cik lauku vēl jāatzīmē, un tālāk ved tikai pēc pēdējā. | dators ar kameru |
| AP-135 | 2 | **Ceļvedis izskaidro dalībnieku iestatījumus.** Tajā pašā scenārijā turpini soli „Dalībnieki” līdz beigām. | Atsevišķi izskaidrots QR kods, vārdi, grupas un rezultātu ekrāns; „Uz treniņu” ir pēdējais. | dators ar kameru |
| AP-138 | 2 | **Studio gatavie scenāriji vadītāja nodarbībai.** Studio atver vingrinājuma vai dueļa scenāriju un izvēlies mazāk pozīciju vai mērķu, nekā vajag. | Scenārijs der vadītāja nodarbībai; Studio pasaka, kā ir par maz. | dators ar kameru |
| AP-162 | 2 | **Studio no dalībnieka loga maina tikai šo logu.** Nodarbībā ar diviem dalībniekiem no 2. dalībnieka loga atver Studio, cilni „Iestatījumi”, un maini „Tvert ap mērķi”. Tad Studio atver no augšējās joslas vai treniņa iestatījumiem. | No loga mainās tikai 2. dalībnieks un virsrakstā redzams, kurš logs atvērts. No augšas atveras kopīgie iestatījumi. | dators ar kameru |
| AP-163 | 2 | **Iestatījumu profils.** Studio, „Iestatījumi”: saglabā pašreizējos iestatījumus ar nosaukumu, nomaini dažus slēdžus un spied „Ielikt”. | Iestatījumi atgriežas tādi, kādi bija saglabāti; kalibrācija un mērķu vietas nemainās. | dators ar kameru |
| AP-214 | 2 | **Pārdēvējot vai noņemot anketas lauku, ierakstītais nepazūd.** Ieraksti dalībniekam anketas lauku, tad pārdēvē vai noņem lauku. | Ierakstītais nepazūd. | dators ar kameru |
| AP-21 | 3 | **Sānu paneļa platuma maiņa ar rokturi datorā.** Datorā velc sānu paneļa malu. | Paneļa platums mainās un saglabājas. | dators ar kameru |
| AP-36 | 3 | **Loga iestatījumos „Ja blakus mērķi neredz” (paplašināt vai nemainīt) un sekundes 3–60.** Loga iestatījumos atver „Ja blakus mērķi neredz” un nomaini sekundes. | Var izvēlēties paplašināt vai nemainīt un 3–60 sekundes; izvēle saglabājas. | dators ar kameru |
| AP-39 | 3 | **Šaurā dalībnieka logā pogas ir pa visu platumu ar nosaukumiem; platā ekrānā kā bija.** Sašaurini dalībnieka logu, tad paplašini. | Šaurā logā pogas ir pa visu platumu ar nosaukumiem; platā kā iepriekš. | dators ar kameru |
| AP-25 (kopā ar AP-39) | 3 | **Vadītāja logos dalībnieka vārds nav apgriezts, pogas ir zem tā.** Atver nodarbību ar diviem dalībniekiem un apskati logus. | Vārds redzams pilnībā, pogas ir zem tā. | dators ar kameru |
| AP-40 (kopā ar AP-39) | 3 | **„Mērķis un kamera”: mērķu pogas 1–12 ir četrās kolonnās.** Loga panelī atver „Mērķis un kamera”. | Pogas 1–12 ir četrās kolonnās un nelūzt. | dators ar kameru |
| AP-41 (kopā ar AP-39) | 3 | **Iestatījumu panelis un loga panelis ir platāks.** Atver „Iestatījumi” un viena loga paneli. | Teksti un pogas ietilpst bez lūšanas. | dators ar kameru |
| AP-50 | 3 | **Datorā dalībnieku logu platumu un augstumu var mainīt ar rokturiem; dubultklikšķis atjauno vienādus.** Datorā velc rokturus starp logiem; tad veic dubultklikšķi. | Platums un augstums mainās; dubultklikšķis atjauno vienādus. | dators ar kameru |
| AP-55 | 3 | **Loga iestatījumos poga „Vadības lapas” atver Studio; ekrānā līdz 1340 px augšējā joslā Studio pogas nav.** Loga iestatījumos spied „Vadības lapas”; tad sašaurini pārlūku zem 1340 px. | Atveras Studio; šaurākā ekrānā augšējā joslā Studio pogas nav. | dators ar kameru |
| AP-80 | 3 | **„Paslēpt”, „Atpakaļ”, „Izlaist” un × strādā.** Scenārija laikā pēc kārtas nospied „Paslēpt”, „Rādīt ceļvedi”, „Atpakaļ”, „Izlaist” un ×. | Katra poga dara to, kas uz tās rakstīts; × ceļvedi aizver. | dators ar kameru |
| AP-81 | 3 | **Progress un iesāktais solis paliek pēc pārlādes.** Scenārija vidū pārlādē lapu. | Ceļvedis turpina no tā paša soļa; pabeigtie scenāriji paliek atzīmēti. | dators ar kameru |
| AP-82 | 3 | **Teksti ir saprotami latviski un angliski.** Izlasi viena scenārija soļus latviski, tad pārslēdz uz EN. | Abās valodās saprotams, kas jādara. | dators ar kameru |
| AP-94 | 3 | **Paziņojumu logs aizveras, uzspiežot ārpus tā.** Atver paziņojumus un uzspied ārpus loga. | Logs aizveras. | dators ar kameru |
| AP-114 | 3 | **Testa vide ar piekļuves frāzi.** Atver testa vidi privātā pārlūka logā. | Bez frāzes programma nav redzama; ar frāzi atveras. | dators ar kameru |
| AP-123 | 3 | **Izstrādātāja režīms ar žurnālu.** Iestatījumos atver izstrādātāja režīmu un veic dažas darbības programmā. | Darbības parādās žurnālā. | dators ar kameru |
| AP-129 | 3 | **CONTROL sadaļas un atzīmes.** CONTROL atver visas astoņas sadaļas un atrodi šeit saglabātu rezultātu. | Sadaļas atveras; saglabātais rezultāts un komentārs ir redzams. | dators ar kameru |
| AP-130 | 3 | **CONTROL tēma un teksta izmērs.** CONTROL nomaini tēmu un teksta izmēru. | Viss salasāms visās tēmās. | dators ar kameru |
| AP-131 | 3 | **Kļūdas atzīmēšana uz attēla.** Pievieno attēlu un uzzīmē bultiņu un rāmi. | Atzīmētais attēls saglabājas un atveras. | dators ar kameru |
| AP-132 | 3 | **Piezīmes no Claude saziņas.** CONTROL atver „Piezīmes no Claude saziņas” un pārskati atvērtās. | Tavas sarunā teiktās piezīmes ir sarakstā ar pareizu stāvokli. | dators ar kameru |
| AP-136 | 3 | **Ceļveža kartītes ir bez tukšiem robiem.** Atver sadaļu „Ceļvedis” datorā un telefonā. | Kartītes ir cita zem citas bez tukšām vietām starp tām. | dators ar kameru |
| AP-148 | 3 | **Rokturi starp logiem.** Nodarbībā ar diviem dalībniekiem velc rokturi starp logiem un starp kamerām. | Rokturi ir labi redzami, ar līniju caur vidu, un maina loga izmēru. | dators ar kameru |
| AP-217 | 3 | **Atvērts logs neaizsedz citu lapu pēc „Atpakaļ”.** Atver logu (piemēram, QR) un spied pārlūka „Atpakaļ”. | Logs aizveras. | dators ar kameru |

**A2. Izdrukāti mērķi, bez lāzera (23)**

| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |
|---|---|---|---|---|
| AP-92 | 1 | **Viena kamera: katram dalībniekam automātiski savs mērķis.** Ar vienu kameru sāc nodarbību diviem dalībniekiem un parādi divus dažādus mērķus. | Katrs pats saņem citu mērķi. | dators ar kameru, izdrukāti mērķi |
| AP-143 | 1 | **Vingrinājums pieņem tikai savu mērķa lapu.** Sarakstā apskati lapas attēlu pie vingrinājuma. Atver „Atmiņa” un kamerai rādi gredzenu lapu, tad pareizo. Pēc tam rādi abas ar dažādiem numuriem un beigās divas ar vienu numuru. | Ar gredzenu lapu sākt nevar, un logs nosauc redzamo un vajadzīgo lapu; ar pareizo var; no abām programma paņem derīgo; ar vienādiem numuriem brīdina un sākt nevar. | dators ar kameru, izdrukāti mērķi |
| AP-150 (kopā ar AP-143) | 2 | **„Nav īstais mērķis” un aizsegti stūri.** 1) Atver „Atmiņa” un noliec gredzenu lapu. 2) Aizsedz tai divus stūrus. 3) Noliec pareizo lapu un pirms sākuma aizsedz divus stūrus. 4) Pavērs kameru pret tukšu, gaišu sienu. | 1. un 2.: animēta kartīte „Nav īstais mērķis” ar atrasto un vajadzīgo lapu, uz lapas figūru nav, sākt nevar. 3.: „Mērķis ir aizsegts”. 4.: „Mērķis nav redzams”, nevis „Kamera ir aizsegta”. | dators ar kameru, izdrukāti mērķi |
| AP-13 | 2 | **Studio: mērķu sagatavošana un druka uz papīra.** Studio izvēlies mērķi un 2 gabalus un izdrukā 100 % mērogā. | Lapām ir atšķirīgi kodi un kamera tos atpazīst. | dators ar kameru, izdrukāti mērķi, printeris |
| AP-33 | 2 | **Vienā kamerā blakus mērķi vairs neredz: pēc 10 s atskaites tveršanas lauks paņem arī tā daļu.** Vienā kamerā rādi divus mērķus un vienu aizsedz. | Pēc 10 s atskaites otra mērķa lauks paņem arī aizsegtā daļu. | dators ar kameru, izdrukāti mērķi |
| AP-34 (kopā ar AP-33) | 2 | **Mērķi atkal redz: pēc atskaites sadalījums atgriežas.** Atsedz mērķi. | Pēc atskaites sadalījums atgriežas. | dators ar kameru, izdrukāti mērķi |
| AP-38 (kopā ar AP-33) | 2 | **Ar īstu kameru: aizsegšana īsāk par 10 s tveršanas lauku nemaina.** Aizsedz mērķi uz dažām sekundēm. | Tveršanas lauks nemainās. | dators ar kameru, izdrukāti mērķi |
| AP-44 (kopā ar AP-33) | 2 | **Viena mērķa kodus aizsedz, līdz rāda „Mērķis nav redzams” (arī ja redz vienu stūra kodu): otrā logā sākas atskaite, pēc tās lauks paplašinās.** Aizsedz viena mērķa kodus, līdz rāda „Mērķis nav redzams”; atkārto, atstājot redzamu vienu kodu. | Otrā logā sākas atskaite, pēc tās lauks paplašinās. | dators ar kameru, izdrukāti mērķi |
| AP-46 (kopā ar AP-33) | 2 | **Mērķi atkal parāda: sākas atskaite, un lauks sadalās.** Atsedz abus mērķus. | Sākas atskaite un lauks sadalās. | dators ar kameru, izdrukāti mērķi |
| AP-35 (kopā ar AP-33) | 3 | **Atskaite un skaidrojums ir lauka vidū un parādās tikai šajā situācijā.** Vēro logu, kamēr aizsedz un atsedz mērķi. | Atskaite un skaidrojums ir lauka vidū un citādi neparādās. | dators ar kameru, izdrukāti mērķi |
| AP-43 | 2 | **Sērijas laikā tā loga mērķi paņemt nevar.** Kamēr vienam notiek sērija, citā logā mēģini paņemt viņa mērķi. | Mērķi paņemt nevar. | dators ar kameru, izdrukāti mērķi |
| AP-52 | 2 | **Katra loga lodziņā redzama vadības lapa; to var pārvilkt, un vieta saglabājas.** Pārvelc vadības lapu loga lodziņā un pārlādē lapu. | Lapa ir redzama katrā logā un vieta saglabājas. | dators ar kameru, izdrukāti mērķi |
| AP-53 | 2 | **Studio var izdrukāt universālo un atsevišķās lapas un izvēlēties darbības apgabalu.** Studio atver vadības lapas, izvēlies darbības apgabalu un izdrukā. | Var izdrukāt universālo un katra dalībnieka lapu. | dators ar kameru, izdrukāti mērķi, printeris |
| AP-96 | 2 | **Aizņemtu mērķi ar roku nevar piešķirt otram dalībniekam.** Panelī „Mērķis un kamera” izvēlies mērķi, kas jau ir citam dalībniekam. | Viens mērķis nepaliek abiem (logi mērķus samaina). | dators ar kameru, izdrukāti mērķi |
| AP-127 | 2 | **Visas mērķu bibliotēkas druka.** Studio izvēlies drukāt visu bibliotēku un norādi, cik lapas no katra mērķa vajag. | Druka satur visus mērķus izvēlētajā skaitā ar atšķirīgiem kodiem. | dators ar kameru, izdrukāti mērķi, printeris |
| AP-149 | 2 | **Kameras un mērķa brīdinājumu kartītes.** Treniņā 1) atvieno kameru, 2) aizsedz objektīvu ar roku, 3) aizklāj trīs mērķa stūra kodus, 4) noliec divas lapas ar vienu numuru. | Katru reizi dažu sekunžu laikā logā parādās animēta kartīte ar iemeslu un padomu, un tā pazūd, kad traucējums novērsts (kamerai spied „Atjaunot kameru”). | dators ar kameru, izdrukāti mērķi |
| AP-151 | 2 | **Vairāki mērķi vienai personai.** „Precizitātē 5” ieslēdz „Vienai personai vairāki mērķi”, izvēlies 1 un 2, izvēlies „Netvert”, tad „Tvert”. Sāc sēriju un pēc kārtas noņem katru lapu. | Abiem mērķiem ir krāsojums, „AUGŠA” un kodi; ar „Netvert” katrs ir pietuvināts savā loga daļā; kartīte nosauc noņemtā mērķa numuru. Attēla pogas ir rindā virs attēla. | dators ar kameru, izdrukāti mērķi |
| AP-152 | 2 | **Pazudis mērķis: programma meklē citu.** Brīvajā treniņā kamerai rādi mērķus 1 un 2, izmanto 1, tad aizklāj to. Pēc tam noliec lapu, kuras kamerā vēl nav bijis, un beigās atgriez mērķi 1. | Skats atiet no pietuvinājuma; par mērķi 2 pēc 3 s jautā „Izmantot” / „Neizmantot”; jaunu lapu paņem automātiski; iepriekšējo paņem, kad tā atkal redzama. | dators ar kameru, izdrukāti mērķi |
| AP-155 | 2 | **Lapas ar vienu numuru un jaunais lapas kods.** Noliec blakus veco gredzenu lapu un figūru lapu, abas ar numuru 1. Atver „Precizitāti 5”, tad „Atmiņu”, tad aizsedz figūru lapu. Izdrukā divas lapas pa vienai. | „Precizitātē 5” mērķis ir uz gredzeniem, „Atmiņā” uz figūrām; aizsedzot figūras, programma nepāriet uz gredzeniem. Drukāto lapu numuri ir pēc kārtas, un apakšā pa vidu ir piektais kods. | dators ar kameru, izdrukāti mērķi, printeris |
| AP-159 | 2 | **Vadības lapa un trāpījumu punkti lielajā skatā.** Noliec kamerai priekšā mērķi un vadības lapu, tad attālini tos no kameras. Izšauj sēriju un skaties lielo kameras skatu. | Arī lielajā skatā vadības lapa ir iekrāsota. Kodu cipari, „AUGŠA” un trāpījumu punkti samazinās līdz ar lapu un nenosedz to. | dators ar kameru, izdrukāti mērķi |
| AP-174 | 2 | **Trases izveide Studio.** Studio sadaļā „Scenāriji” spied „Jauna trase”. Saliec trīs stacijas, piemēram, precizitāti, ķīlnieku un figūru secību, ieraksti sodu, saglabā un izdrukā mērķus. | Katrai stacijai ir savs uzdevums un savs mērķa numurs. Saglabātajā trasē redzamas stacijas un sods par kļūdu. | dators ar kameru, izdrukāti mērķi |
| AP-42 | 3 | **Mērķi no cita loga var pārlikt uz savu: logi samainās, un atrastam mērķim redzams, kurā logā tas ir.** Savā logā izvēlies mērķi, kas ir citā logā. | Logi samainās; pie atrasta mērķa redzams, kurā logā tas ir. | dators ar kameru, izdrukāti mērķi |
| AP-59 | 3 | **5–8 pozīcijas ar izdrukātiem mērķiem Nr. 5–8 un īstu kameru; paskaties, vai dators tiek līdzi.** Izvēlies 5–8 pozīcijas, izdrukā mērķus Nr. 5–8 un parādi īstai kamerai. | Visi mērķi tiek atrasti un dators tiek līdzi. | dators ar kameru, izdrukāti mērķi, mērķi Nr. 5–8 |

**A3. Lāzers (45)**

| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |
|---|---|---|---|---|
| AP-05 | 1 | **Vienai personai vairāki mērķi.** Vienam dalībniekam izvēlies divus mērķus un šauj abos. | Trāpījumi pierakstās pie pareizā mērķa. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-12 | 1 | **Vingrinājumi, dueļi un mērķu bibliotēka.** Atver „Vingrinājumi”, izmēģini vienu individuālo un vienu divatā, tad apskati mērķu bibliotēku. | Noteikumi saprotami, uzdevums sākas un beidzas ar rezultātu. | dators ar kameru, lāzers, mērķa lapa |
| AP-142 (kopā ar AP-12) | 2 | **Pilns rezultāts pēc katra vingrinājuma.** Izpildi trīs dažādus vingrinājumus un dienas izaicinājumu; rezultātā spied „Atskaņot šāvienus” un „Analizēt”. | Katru reizi redzams grafiskais mērķis ar numurētiem trāpījumiem, atskaņošana, analīze un šāvienu tabula. | dators ar kameru, lāzers, mērķa lapa |
| AP-24 | 1 | **Viena kamera strādā kā 0.61.1 (tveršana, punkti, tuvināšana).** Ar vienu kameru izšauj sēriju un izmēģini tuvināšanu. | Tveršana, punkti un tuvināšana darbojas kā iepriekš. | dators ar kameru, lāzers, mērķa lapa |
| AP-63 | 1 | **Nodarbībā izvēlies vingrinājumu un sāc ar diviem dalībniekiem pozīcijās: rezultāts ar vārdiem redzams vēsturē un tablo.** Nodarbībā izvēlies vingrinājumu un sāc ar diviem dalībniekiem pozīcijās. | Rezultāts ar vārdiem redzams vēsturē un rezultātu ekrānā. | dators ar kameru, lāzers, mērķa lapa |
| AP-64 (kopā ar AP-63) | 2 | **Rindā sērija ir ieskaitīta; „Atpakaļ pie pozīcijām” atbrīvo tās un aicina nākamos.** Pēc vingrinājuma spied „Atpakaļ pie pozīcijām”. | Sērija ir ieskaitīta, pozīcijas atbrīvojas un aicina nākamos. | dators ar kameru, lāzers, mērķa lapa |
| AP-93 | 1 | **Diviem dalībniekiem nekad nav viens mērķis un vieni rezultāti.** Maini kameras, mērķus un pozīcijas, tad izšauj katrā mērķī. | Neviens mērķis nav diviem dalībniekiem; šāvienu ieskaita tikai vienam. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-101 | 1 | **Auto kalibrācija ar īstu aprīkojumu.** Palaid auto kalibrāciju pie ierastā un pie gaišāka apgaismojuma, tad izšauj piecus šāvienus. | Kalibrācija izdodas un visus piecus šāvienus uztver. | dators ar kameru, lāzers, mērķa lapa |
| AP-116 | 1 | **Tveršana ap mērķi individuālajā treniņā.** Individuālajā treniņā ieslēdz tveršanu ap mērķi, pievieno izslēgtu laukumu un šauj. | Trāpījumi ap mērķi redzami; izslēgtajā laukumā tos neskaita. | dators ar kameru, lāzers, mērķa lapa |
| AP-119 | 1 | **Trāpījuma neieskaitīšana un sērijas atskaņošana.** Pēc sērijas neieskaiti vienu trāpījumu un atskaņo sēriju. | Punktu summa mainās, un atskaņojums rāda šāvienus pēc kārtas. | dators ar kameru, lāzers, mērķa lapa |
| AP-120 | 1 | **„Turpināt” pozīcijā un milimetri analīzē.** Pēc sērijas ļauj dalībniekam turpināt un atver analīzi. | Dalībnieks turpina bez rindas; analīzē attālumi ir milimetros. | dators ar kameru, lāzers, mērķa lapa |
| AP-125 | 1 | **Sēriju vēsture, grafiki un CSV.** Izšauj divas sērijas, atver vēsturi, apskati grafiku un eksportē CSV. | Abas sērijas ir vēsturē ar pareiziem punktiem; CSV atveras izklājlapā. | dators ar kameru, lāzers, mērķa lapa |
| AP-219 (kopā ar AP-125) | 1 | **Atkārtoti AP-125: sēriju vēsture, grafiki un CSV.** Izšauj divas sērijas, atver vēsturi, apskati grafiku un eksportē CSV. | Abas sērijas ir vēsturē ar pareiziem punktiem; CSV atveras izklājlapā. | dators ar kameru, lāzers, mērķa lapa |
| AP-216 (kopā ar AP-125) | 2 | **Vēstures dzēšana neizdzēš vadītāja paša treniņus.** Rezultātos dzēs dalībnieku vēsturi. | Vadītāja paša treniņi paliek. | dators ar kameru, lāzers, mērķa lapa, pirms tam saglabāta viena individuāla un viena nodarbības sērija |
| AP-145 | 1 | **Vadības lapa ar īstu lāzeru.** 1) Iespīdini „SĀKT” ar īsu uzplaiksnījumu piecas reizes, starp reizēm gaidot 3 s. 2) Piecas reizes iededz lāzeru blakus lapai, uzved uz pogas un brīdi paturi. 3) Pamāj lapai priekšā ar roku bez lāzera. 4) Nospied „NOTĪRĪT”, kad sērija nenotiek. 5) „Grupēšanu” sāc vienreiz ar pogu, vienreiz no lapas. | Kopš 0.82.0 pogai vajag divus trāpījumus 3 s laikā; vienu var izvēlēties treniņa iestatījumos. 1. un 2. katrs spiediens nostrādā vienu reizi; 3. nekas netiek nospiests; 4. rezultāts notīrās; 5. abas reizes ir atskaite 3, 2, 1. Ja spiediens pazūd, komentārā raksti, vai lodziņā bija sarkana maska. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-51 (kopā ar AP-145) | 2 | **Ar ieslēgtu „Tvert ap” šāviens pa vadības lapu dalībniekam neskaitās; laukā ap lapu redzams izgriezums.** Ar ieslēgtu „Tvert ap” šauj pa vadības lapu. | Dalībniekam šāvienu neskaita; laukā ap lapu redzams izgriezums. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-54 (kopā ar AP-145) | 2 | **Atsevišķā lapa sāk, aptur un notīra tikai sava dalībnieka sēriju, universālā visiem.** Šauj pa viena dalībnieka lapu, tad pa universālo. | Atsevišķā lapa vada tikai savu sēriju, universālā visas. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-154 (kopā ar AP-145) | 2 | **Vadības lapa: divi vai viens trāpījums un visi vingrinājumi.** 1) Trāpi „SĀKT” divas reizes 3 s laikā. 2) Desmit reizes pavelc roku lapai priekšā bez lāzera, arī tuvu kamerai. 3) Atver trīs dažādus vingrinājumus un sāc tos no lapas. 4) Aizvelc lapas lodziņu līdz loga augšējai malai. 5) Treniņa iestatījumos izvēlies 1 trāpījumu un atkārto 1. punktu ar vienu trāpījumu. | 1.: pēc pirmā trāpījuma „VĒL 1×”, pēc otrā poga nostrādā. 2.: nekas netiek nospiests. 3.: lapa darbojas visos. 4.: lodziņš tur paliek. 5.: nostrādā ar vienu trāpījumu. Ja 2. punktā poga nostrādā, raksti komentārā, cik reižu. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-160 | 1 | **Studio scenārijs nodarbībā.** Studio, „Scenāriji”: atver scenāriju, kas der vadītājam, un spied „Atvērt sagatavošanā”. Izej sagatavošanas posmus, kaut ko nomaini un izšauj sēriju. | Vingrinājums, attālums un pozīcijas jau ir ielikti, visu var mainīt, pats scenārijs paliek, kāds bija. Drošība jāapstiprina kā parasti. Rezultātos un vēsturē redzams scenārija nosaukums. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-161 (kopā ar AP-160) | 2 | **Scenārijs individuāli un izmēģināšana bez saglabāšanas.** Studio atver savu scenāriju. Vispirms „Izmēģināt bez saglabāšanas” un izšauj sēriju, tad „Atvērt sagatavošanā” un izšauj vēlreiz. | Pēc izmēģinājuma vēsturē jauna ieraksta nav. Otrā sērija ir vēsturē ar scenārija nosaukumu un redzama arī scenārija skatā. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-179 (kopā ar AP-160) | 2 | **Izmēģināšana bez saglabāšanas nodarbībā.** Studio atver scenāriju nodarbībai un ieslēdz „Izmēģināt bez saglabāšanas”. Izšauj sēriju un atver vēsturi. | Ekrānā redzams, ka tas ir izmēģinājums, un vēsturē sērijas nav. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-07 | 2 | **Katram sava lāzera krāsa.** Diviem dalībniekiem izvēlies atšķirīgas lāzera krāsas un šauj ar abiem. | Katram ieskaita tikai viņa krāsu. | dators ar kameru, lāzers, mērķa lapa |
| AP-09 | 2 | **Kameras skata spoguļošana.** Tuvināšanas lodziņā ieslēdz „Spoguļattēls”. | Kameras skats apgriežas, trāpījumi paliek pareizās vietās. | dators ar kameru, lāzers, mērķa lapa |
| AP-37 | 2 | **Paplašinātajā daļā trāpījumu skaita vienu reizi.** Kad lauks paplašināts, šauj aizsegtā mērķa pusē. | Trāpījumu ieskaita vienu reizi. | dators ar kameru, lāzers, izdrukāti mērķi |
| AP-45 | 2 | **Aizsedz abus mērķus: pēc atskaites abi lauki ir pilni, trāpījumus neskaita.** Aizsedz abus mērķus un nogaidi atskaiti. | Abi lauki ir pilni un trāpījumus neskaita. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-47 | 2 | **Parāda vienu mērķi: tas skaita uzreiz.** Atsedz vienu mērķi un uzreiz šauj tajā. | Trāpījumu ieskaita uzreiz. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-57 | 2 | **Šauj pa diviem mērķiem: vēsturē un CSV redzams dalījums pa mērķiem, pēc pārlādes saglabājas.** Šauj pa diviem mērķiem, atver vēsturi un CSV, tad pārlādē. | Dalījums pa mērķiem redzams visur un saglabājas. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-65 | 2 | **Duelis starp diviem dalībniekiem pozīcijās.** Nodarbībā izvēlies dueli diviem dalībniekiem. | Duelis sākas abiem reizē un parāda uzvarētāju. | dators ar kameru, lāzers, mērķa lapa |
| AP-66 | 2 | **Vingrinājums ar 3 mērķiem (katra logā jāizvēlas 3 mērķi).** Katrā logā izvēlies 3 mērķus un sāc vingrinājumu, kam tie vajadzīgi. | Visi trīs mērķi tiek izmantoti un uzskaitīti pareizi. | dators ar kameru, izdrukāti mērķi, lāzers, vismaz trīs mērķi |
| AP-137 | 2 | **Progresa līkne.** Izšauj divas viena vingrinājuma sērijas un atver „Mans progress”. | Līkne rāda abas sērijas, rekordu un pēdējo rezultātu; augšā ir šīs nedēļas sērijas un šāvieni. | dators ar kameru, lāzers, mērķa lapa |
| AP-140 | 2 | **Pamatkurss un tā teksti.** Izlasi visas astoņas nodarbības un vienā izpildi vingrinājumu. Tekstu labojumus raksti komentārā. | Teksti ir pareizi un saprotami; pabeigtā nodarbība ir atzīmēta arī pēc pārlādes. | dators ar kameru, lāzers, mērķa lapa |
| AP-144 | 2 | **„Atmiņa” un „Ķīlnieks”: iekrāsotās vietas.** Izpildi „Atmiņu” uz lapas „Figūras un cipari”, tad „Ķīlnieku”. | „Atmiņā” iekrāsota lapa un trīs figūras, kas signāla brīdī pazūd, un jātrāpa tieši tajās; „Ķīlniekā” izcelts uzbrucējs. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-146 | 2 | **Balss: programma dzird „Uguni!” un „Stop!”.** Iestatījumos spied „Iemācīt savus vārdus” un iemāci „Uguni!” un „Stop!”. Treniņā saki „Uguni!”, tad „Stop!”, tad atkal „Uguni!”. Pamēģini arī ar šāvienu un sarunu troksni. | „Uguni!” sāk, „Stop!” aptur, atkārtots „Uguni!” turpina; troksnis un citi vārdi sēriju nesāk. | dators ar kameru, lāzers, mikrofons |
| AP-147 (kopā ar AP-146) | 2 | **Balss: programma pie pogām saka „Uguni!” un „Stop!”.** Iestatījumos ieslēdz „Balss” un treniņā spied „Sākt”, „Apturēt”, „Turpināt”. | Pēc starta pīkstiena skan „Uguni!”, apturot „Stop!”, turpinot „Uguni!”; laiku skaita no pīkstiena. | dators ar kameru, lāzers, skaļrunis |
| AP-156 (kopā ar AP-146) | 2 | **Balss: savi vārdi un skaņas stiprums no treniņa vietas.** Iestatījumos, „Balss komandas”: 1) spied „Pārbaudīt mikrofonu” un runā no treniņa vietas. 2) Spied „Iemācīt savus vārdus”: pasaki tos pie mikrofona un pēc atskaites no treniņa vietas. 3) Izmēģini no turienes katru vārdu desmit reizes. 4) Treniņā ar vārdiem sāc, apturi un turpini. | 1.: josla pārsniedz svītru. 2.: vārdi var būt jebkurā valodā. 3. un 4.: vārdi nostrādā. Komentārā raksti, cik reižu no desmit katru vārdu nesaprata. Agrāk mācītie vārdi jāiemāca no jauna. | dators ar kameru, lāzers, mikrofons |
| AP-157 (kopā ar AP-146) | 2 | **Balss: programma runā tavā balsī.** Iestatījumos ieslēdz „Balss”, ieraksti „Uguni!” un „Stop!” savā balsī, noklausies un sāc sēriju ar pogu. | Skan tavs ieraksts, un tas pats sēriju nesāk un neaptur. „Dzēst” atgriež ierīces balsi. | dators ar kameru, lāzers, mikrofons, skaļrunis |
| AP-153 | 2 | **Mērķa maiņa sērijas laikā.** Treniņa iestatījumos ieslēdz „Mērķa maiņa sērijas laikā”. „Precizitātē 5” trāpi divas reizes mērķī 1, pagriez kameru uz mērķi 2 un trāpi vēl. | Iepriekšējie trāpījumi paliek, jaunos skaita mērķim 2, un rezultātā ir tabula pa mērķiem. Pagriešana pati šāvienus nerada. Ar izslēgtu slēdzi mērķis nemainās. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-158 | 2 | **Jaukts vingrinājums Studio.** Studio, „Scenāriji”, „Jaukts vingrinājums”: 1. daļa „Precizitāte” ar 5 šāvieniem, 2. daļa „Atrodi un trāpi”. Saglabā, izdrukā mērķus (lapām jābūt ar dažādiem numuriem), noliec abas kamerai priekšā un spied „Sākt”. Izšauj abas daļas. Tad redaktorā izvēlies „Pēc kārtas” un atkārto. | Katrā logā ir sava lapa, norisē redzami punkti katrai daļai un kopā, par figūru dod izvēlētos punktus, nepareiza figūra ir kļūda. Rezultātā un „Mans progress” katrai daļai ir savs mērķis. Pēc kārtas programma pasaka, kura daļa ir tagad. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-164 | 2 | **Jauktais vingrinājums nodarbībā.** Studio saliec jaukto no divām daļām, spied „Atvērt sagatavošanā” nodarbībai ar diviem dalībniekiem. Izdrukā četras lapas ar dažādiem numuriem, noliec tās un izšauj. | Katram dalībniekam savas lapas ir vienā logā, punkti redzami pa daļām un kopā. Par nepareizu lapu programma brīdina. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-176 | 2 | **Trases kļūdas un sods.** Tajā pašā trasē tīši iešauj citas stacijas mērķī un vienreiz nepareizā figūrā. | Rezultātā pie stacijas redzamas kļūdas, un par katru pieskaitīts sods (parasti 5 s). | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-177 | 2 | **Kamera pazūd trases vidū.** Trases laikā atvieno kameru vai telefonu tajā stacijā, kurā šauj. Atjauno to un spied „Turpināt”. | Trase apstājas un laiks stāv, līdz spied „Turpināt”. Ja pazūd citas stacijas kamera, trase turpinās. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-178 | 2 | **Trase vadītāja nodarbībā.** Atver trasi sagatavošanā nodarbībai ar diviem dalībniekiem, katram noliec savas lapas un izšauj. | Katra dalībnieka stacijas ir viņa logā. Vietas sakārtotas pēc laika ar sodu, un rezultāts ir vēsturē ar vārdu. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-180 | 2 | **Punkti pa zonām brīvajā treniņā.** Izvēlies brīvo treniņu, noliec silueta lapu ar zonām un izšauj dažādās zonās. | Par katru šāvienu ir tās zonas punkti, arī rezultātā. Gredzenu lapai brīvajā treniņā punktu nav, kā līdz šim. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-181 | 2 | **Lapas ar numuriem 13–48.** Izdrukā Studio dažas lapas ar numuriem starp 13 un 48, loga iestatījumos izvēlies tās un izšauj ar īstu kameru. | Kamera atrod pareizo numuru, un trāpījumi ir pareizajā vietā. Ar īstu kameru tas vēl nav pārbaudīts. | dators ar kameru, izdrukāti mērķi, lāzers |
| AP-139 | 3 | **Dienas izaicinājums.** Sākumā atver „Dienas izaicinājums”, izšauj sēriju un tad vēl vienu. | Ieskaitīta ir pirmā pilnā sērija; otrā ir treniņš, un dienas rezultāts nemainās. | dators ar kameru, lāzers, mērķa lapa |

**A4. Telefoni (24)**

| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |
|---|---|---|---|---|
| AP-89 | 1 | **„Pievienoties nodarbībai” sākumekrānā.** Telefonā atver sākumekrānu un spied „Pievienoties nodarbībai”. | Poga ir zem valodas izvēles; var ievadīt īso kodu un skenēt QR. | dators ar kameru, telefons |
| AP-223 (kopā ar AP-89) | 1 | **Dalībnieks bez konta pievienojas nodarbībai ar kodu vai QR.** Vadītājs atver nodarbību; otrā telefonā bez pieslēgšanās noskenē QR vai ievada kodu. | Dalībnieks pievienojas un redz savu ekrānu. | dators ar kameru, telefons |
| AP-90 | 1 | **Vienots QR skeneris ar sarkano līniju.** Telefonā atver QR skeneri no katras vietas, kur tas ir. | Visur vienāds pilnekrāna skats; sarkanai līnijai seko ēna pretējā pusē. | dators ar kameru, telefons |
| AP-91 | 1 | **„Atjaunot savienojumu” datorā un telefonā.** Pārtrauc telefona savienojumu un spied „Atjaunot savienojumu” telefonā; atkārto datorā. | Poga ir abās ierīcēs un savienojums atjaunojas. | dators ar kameru, telefons |
| AP-105 | 1 | **Vairāki pieslēgti telefoni šaurā ekrānā neiziet ārpus rāmja.** Sašaurini datora logu un pieslēdz vairākus telefonus. | Saraksts paliek rāmī un visas pogas ir redzamas. | dators ar kameru, telefons, vairāki telefoni |
| AP-118 | 1 | **Pilna nodarbība ar rindu.** Izlozē secību, izsauc dalībniekus un novadi vienu pilnu apli ar telefoniem. | Dalībnieks telefonā saņem aicinājumu, apstiprina „Esmu pozīcijā”, šauj un redz savu rezultātu. | dators ar kameru, telefons |
| AP-23 | 2 | **Telefona skatā logi viens zem otra, pogas netraucē.** Telefonā atver treniņu ar divām kamerām. | Logi ir viens zem otra un pogas netraucē. | dators ar kameru, telefons |
| AP-49 | 2 | **Noņemtā dalībnieka telefons rāda to pašu, ko visu izpildījušam.** Noņem dalībnieku, kuram pieslēgts telefons. | Telefonā redzams tas pats, ko redz visu izpildījušais. | dators ar kameru, telefons |
| AP-58 | 2 | **Dalībnieka telefonā redzams viņa dalījums pa mērķiem.** Dalībnieks ar telefonu izšauj sēriju pa diviem mērķiem. | Telefonā redzams dalījums pa mērķiem. | dators ar kameru, telefons, lāzers, mērķa lapa |
| AP-62 | 2 | **Telefona kameru var pārslēgt uz priekšējo vai aizmugurējo.** Pieslēgtam telefonam pārslēdz priekšējo un aizmugurējo kameru. | Attēls datorā nomainās, savienojums paliek. | dators ar kameru, telefons |
| AP-67 | 2 | **Zonu lapas vingrinājums: dalībnieka telefonā redzama tā pati lapa.** Sāc zonu lapas vingrinājumu dalībniekam ar telefonu. | Telefonā redzama tā pati lapa. | dators ar kameru, telefons, izdrukāti mērķi, zonu lapa |
| AP-68 | 2 | **Dalībnieks atvienojas kārtas laikā: kārta apstājas.** Kārtas laikā atvieno dalībnieka telefonu. | Kārta apstājas un ir redzams iemesls. | dators ar kameru, telefons, telefons |
| AP-79 | 2 | **Kartīte neaizsedz spiežamo pogu ne datorā, ne telefonā.** Izej vienu scenāriju datorā un vienu telefonā. | Izceltā poga vienmēr ir redzama un nospiežama. | dators ar kameru, telefons |
| AP-85 | 2 | **Telefona un datora kamera neņem vienu un to pašu mērķi.** Pieslēdz datora kameru un telefonu diviem dalībniekiem un parādi abām kamerām abus mērķus. | Katrs dalībnieks pats saņem savu mērķi; ar roku nekas nav jāmaina. | dators ar kameru, telefons, izdrukāti mērķi |
| AP-95 | 2 | **Pirms „Esmu pozīcijā” dalībnieks nesaņem ziņas par mērķi.** Izsauc dalībnieku un nogaidi; tad telefonā nospied „Esmu pozīcijā”. | Ziņas par mērķi telefonā parādās tikai pēc nospiešanas. | dators ar kameru, telefons |
| AP-97 | 2 | **QR skeneris pēc dalības beigām.** Telefonā pabeidz dalību. | Blakus īsajam kodam ir poga QR skenerim, un ar to var pievienoties jaunai nodarbībai. | dators ar kameru, telefons |
| AP-141 | 2 | **Rezultātu pārskats PDF failā.** Atver „Rezultāti” vai „Mans progress”, spied „Saglabāt PDF” un drukas logā saglabā failu; pamēģini arī telefonā. | PDF ir atlasītās sērijas, mērķi ar trāpījumiem un tabula; nekas nav nogriezts. | dators ar kameru, telefons |
| AP-215 | 2 | **Vadītāja iesāktais dalībnieka teksts nepazūd, kad piesakās cits.** Sāc rakstīt dalībnieka datus, kamēr ar telefonu piesakās cits. | Iesāktais teksts paliek. | dators ar kameru, telefons |
| AP-10 | 3 | **«?» skaidrojumi.** Atver dažus „?” pie izvēlēm datorā un telefonā. | Teksts ir saprotams un neko neaizsedz. | dators ar kameru, telefons |
| AP-15 | 3 | **Progresa lapa telefonā un datorā.** Atver CONTROL telefonā un datorā. | Logo, izkārtojums un teksti ir kārtībā. | dators ar kameru, telefons |
| AP-28 | 3 | **Telefons kā papildu kamera.** Dalībnieka logā pievieno telefonu kā papildu kameru. | Telefona attēls parādās tajā pašā logā. | dators ar kameru, telefons |
| AP-106 | 3 | **Pamācības izskats.** Izej apmācību datorā un telefonā. | Attēli, paraksti un pogas nepārklājas un nav apgriezti. | dators ar kameru, telefons |
| AP-133 | 3 | **Aprobācijas režīms.** Ieslēdz „Aprobācija”, pārvelc paneli uz otru monitoru un pārbaudi vienu soli. Aizver paneli, atver to vēlreiz, tad turpini telefonā. | Panelis uzreiz seko DRYRAY, DRYRAY ekrāns nemainās; rezultāts un vieta saglabājas abās ierīcēs. | dators ar kameru, telefons |
| AP-212 | 3 | **Telefonā vadītāja adrese atver sākumu ar pareizu cilnes nosaukumu.** Telefonā atver adresi ar #/dalibnieki. | Atveras sākums ar atbilstošu cilnes nosaukumu. | dators ar kameru, telefons |

**A5. Vairākas kameras (15)**

| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |
|---|---|---|---|---|
| AP-11 | 2 | **Vairākas kameras vienai personai, līdz 12 mērķiem.** Pievieno otru kameru (USB vai telefonu) ar savu mērķi un šauj abos. | Šāvieni no abām krājas vienā sērijā. | dators ar kameru, otra kamera, izdrukāti mērķi, lāzers |
| AP-18 | 2 | **Kamera aiz stūra: viena sērija uz abiem mērķiem, trāpījumi pie pareizā mērķa.** Otru kameru noliec citā vietā un izšauj vienu sēriju pa abiem mērķiem. | Sērija ir viena, trāpījumi ir pie pareizā mērķa. | dators ar kameru, otra kamera, izdrukāti mērķi, lāzers |
| AP-19 | 2 | **Lielais laukums sadalās pa kamerām; „Uz lielo laukumu” un „Rādīt visas”.** Ar divām kamerām spied „Uz lielo laukumu” un „Rādīt visas”. | Vispirms viena kamera ir lielajā laukumā, tad atkal redzamas visas. | dators ar kameru, otra kamera |
| AP-26 | 2 | **„+ Pievienot kameru” dalībnieka logā pievieno USB kameru ar savu mērķi.** Vadītāja nodarbībā dalībnieka logā spied „+ Pievienot kameru”. | USB kamera pievienojas ar savu mērķi. | dators ar kameru, otra kamera |
| AP-17 (kopā ar AP-26) | 2 | **Otras kameras pievienošana ar „+ Pievienot kameru” un citu mērķi.** Logā spied „+ Pievienot kameru” un izvēlies citu mērķi. | Otrā kamera parādās ar izvēlēto mērķi. | dators ar kameru, otra kamera |
| AP-22 (kopā ar AP-26) | 2 | **„Noņemt” un kameras maiņa nepalaiž liekas vai melnas rindas.** Noņem vienu kameru un nomaini otru. | Nepaliek liekas vai melnas rindas. | dators ar kameru, otra kamera |
| AP-27 (kopā ar AP-26) | 2 | **To pašu var panelī „Mērķis un kamera” → „Vēl kameras”, arī nomainīt mērķi un noņemt.** Loga panelī „Mērķis un kamera” atver „Vēl kameras”, nomaini mērķi un kameru noņem. | Visas trīs darbības izdodas. | dators ar kameru, otra kamera |
| AP-29 | 2 | **Šāvieni no visām dalībnieka kamerām krājas vienā sērijā, tabulā redz mērķi.** Izšauj sēriju pa visām dalībnieka kamerām un atver tabulu. | Sērija ir viena; tabulā redzams mērķis. | dators ar kameru, otra kamera, lāzers, mērķa lapa |
| AP-30 | 2 | **Pieskaroties mazajam attēlam, to parāda visā logā; vēlreiz atpakaļ.** Pieskaries mazajam kameras attēlam, tad vēlreiz. | Tas aizpilda logu un pēc tam atgriežas. | dators ar kameru, otra kamera |
| AP-31 | 2 | **„Sākt visiem” ar vairākiem dalībniekiem, kamēr vienam ir vairākas kameras.** Ar diviem dalībniekiem, no kuriem vienam ir divas kameras, spied „Sākt visiem”. | Sērija sākas visiem reizē. | dators ar kameru, otra kamera |
| AP-60 | 2 | **Vienā treniņā divas dažāda veida kameras.** Pievieno parasto un IR kameru un katrai izvēlies tipu. | Katra kamera darbojas ar savu veidu. | dators ar kameru, otra kamera, IR kamera un IR lāzers |
| AP-61 | 2 | **Papildu kamera ar diviem mērķiem.** Papildu kamerai izvēlies divus mērķus. | Abi mērķi tiek atrasti un uzskaitīti. | dators ar kameru, otra kamera, izdrukāti mērķi |
| AP-83 | 2 | **Cik logu var salikt ar savām kamerām un telefoniem (robeža 12).** Pievieno visas pieejamās kameras un telefonus. | Programma paliek lietojama; pieraksti, cik izdevās. | dators ar kameru, otra kamera, telefons |
| AP-20 | 3 | **Rokturi starp logiem datorā; dubultklikšķis atjauno vienādus.** Datorā velc rokturi starp logiem, tad veic dubultklikšķi. | Izmērs mainās; dubultklikšķis atjauno vienādus. | dators ar kameru, otra kamera |
| AP-32 | 3 | **Pēc lapas pārlādes papildu kameras pievienojas pašas.** Pārlādē lapu un atgriezies treniņā. | Papildu kameras pievienojas pašas. | dators ar kameru, otra kamera |

#### B. Vai teorētiski atrastās uztveršanas problēmas vispār pastāv: var pārbaudīt tagad; neko nelabo bez īpašnieka „jā” (6)

| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |
|---|---|---|---|---|
| AP-98 | 2 | **Nekustīgs gaišs laukums nebloķē trāpījumus.** Atstāj kameras skatā nekustīgu gaišu laukumu un šauj mērķī. | Trāpījumus uztver. | dators ar kameru, lāzers, mērķa lapa |
| AP-99 | 2 | **IR profils ieskaita punktus bez manuālas ekspozīcijas.** Izvēlies IR kameru, manuālo ekspozīciju neiestati un šauj ar IR lāzeri. | Punktus ieskaita. | dators ar kameru, IR kamera un IR lāzers |
| AP-100 | 2 | **Punkta vieta sakrīt ar trāpījumu.** Šauj mērķa centrā un pie četrām malām. | Punkts ekrānā ir tur, kur trāpīts. | dators ar kameru, lāzers, mērķa lapa |
| AP-102 | 2 | **Lielu gaišu laukumu neieskaita kā trāpījumu.** Uzspīdini mērķim lielu gaismas laukumu. | Trāpījumu neieskaita. | dators ar kameru, lāzers, mērķa lapa |
| AP-103 | 2 | **Krāsu filtrs ietekmē uztveršanu.** Izvēlies lāzera krāsu un šauj ar citas krāsas lāzeri, tad ar izvēlēto. | Ieskaita tikai izvēlēto krāsu. | dators ar kameru, lāzers, mērķa lapa |
| AP-104 | 2 | **Lāzers pauzes laikā nekļūst par fona troksni.** Pauzē turi lāzeru uz mērķa, turpini sēriju un šauj tajā pašā vietā. | Trāpījumu uztver. | dators ar kameru, lāzers, mērķa lapa |

#### C. Pēc apliecības atslēgu maiņas (10-04) (1)

| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |
|---|---|---|---|---|
| AP-192 | 1 | **Licencēts darbs bez interneta.** Pieslēdzies ar licencētu kontu, tad atslēdz internetu, pārlādē lapu un sāc treniņu. | Treniņu var sākt bez interneta. | dators ar kameru, īpašnieka un otrs Google konts, ADMIN |

#### D. Pēc trāpījumu glabāšanas telefonā (T-13) (2)

| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |
|---|---|---|---|---|
| AP-08 | 1 | **Telefona kadru skaita rādītājs un brīdinājums.** Pieslēdz telefonu kā kameru un vēro kadru skaitu; tad aizklāj gaismu vai attālinies no Wi-Fi. | Skaits ir redzams, un pie zema skaita parādās brīdinājums. | dators ar kameru, telefons |
| AP-175 | 1 | **Trase ar trim stacijām.** Atver trasi sagatavošanā individuāli. Katrai stacijai izvēlies kameru; vismaz vienai „Pievienot telefonu” un telefonu noliec uz statīva. Spied „Sākt”, izšauj visas stacijas un laiku reizē mēri ar hronometru. | Signāls un teksts pasaka, kad iet uz nākamo staciju. Rezultātā katrai stacijai ir pārejas un šaušanas laiks, un kopējais laiks sakrīt ar hronometru. | dators ar kameru, telefons, izdrukāti mērķi, lāzers |

#### E. Pēc privātuma politikas pabeigšanas (12-03) (1)

| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |
|---|---|---|---|---|
| AP-113 | 1 | **Kājene un privātuma politika.** Apskati kājeni datorā un telefonā un atver „Privātuma politika”. | Kājene ir vienā rindā: CADET.LV, DRYRAY, versija un privātuma politika; teksts atveras. | dators ar kameru |

#### F. Publicējot 1.0 (1)

| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |
|---|---|---|---|---|
| AP-115 | 1 | **Publiskā vide ar īstu kameru.** Atver publisko vidi, atļauj kameru un izšauj sēriju. | Darbojas īsta kamera; aprobācijas slēdža tur nav. | dators ar kameru, lāzers, mērķa lapa, lāzers un mērķis |

**Novecojuši:** AP-194 Sākšana no nulles (Vienreizēja pārbaude pēc migrācijas 0005; kopš tam serverī ir jauni dati); AP-203 Vides žetons pie logo (Žetonu pie logotipa 0.92.0 noņem (tavs lēmums 02.01.)). Rezultāts nav mainīts; par „nav attiecināms” izlemj īpašnieks.

**Vēl nav uzbūvēts, tāpēc soļu nav** (arī tas vajadzīgs līdz 1.0):

- 02-05 Pilna šāviena cikla animācija (ceļš līdz šāvienam)
- 03-14 Darbs bez interneta (03.f), QR abos virzienos
- 04-06 Vēsturi saglabāt Google kontā (arī dalībniekam) (uzbūvēts pa daļām)
- 04-09 Sākuma lapa pirms pieslēgšanās: informācija par rīku, Google poga dizainā, interaktīvs šūnu fons, abonementu kartītes individuāli un organizācijai (makets, gaida lēmumu)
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
| APR-04-09 | Sākuma lapa pirms pieslēgšanās: informācija par rīku, Google poga dizainā, interaktīvs šūnu fons, abonementu kartītes individuāli un organizācijai (makets, gaida lēmumu) | Google konts un sinhronizācija | vēl nav uzbūvēts | dators un telefons, Chrome un Safari | – | Nav pārbaudīts | – | – | – |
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
| APR-10-09 | Vienots konta ceļš sākuma ekrānā, ieslēgta licences kontrole testa vidē un DRYRAY ADMIN četrās sadaļās | Licences un maksa | – | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | B-26 | – |
| APR-10-10 | Viena pilna licence; piešķiršana arī pēc e-pasta pirms reģistrācijas; fiksēts, no aktivizācijas skaitīts un beztermiņa termiņš; brīdinājumi 30, 7 un 1 dienu iepriekš; pēctermiņa nav | Licences un maksa | 0.89.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-10-11 | Izmēģinājumu skaits un termiņš regulējams ADMIN, papildu izmēģinājumi lietotājam | Licences un maksa | 0.89.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
| APR-10-12 | ADMIN savā adresē ar Cloudflare Access un divpakāpju apstiprinājumu; darbību žurnāls, sesijas | Licences un maksa | 0.93.0 | dators un telefons, Chrome un Safari | jā | Nav pārbaudīts | – | – | – |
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
| AP-208 | BOOT un sākuma ekrāns: divas kartītes, augšā „TESTA VIDE · 0.92.0”, pie logotipa žetona nav | 0.92.0 | Nav pārbaudīts | – |
| AP-209 | „Mans konts”: piecas sadaļas datorā un telefonā; licences žetons rāda tikai tavu licenci | 0.92.0 | Nav pārbaudīts | – |
| AP-210 | Divi konti vienā pārlūkā: otrs neredz pirmā dalībniekus, grupas, profilu un vēsturi; pirmajam atgriežoties, dati ir atpakaļ | 0.92.0 | Nav pārbaudīts | – |
| AP-211 | Iestatījumu un privātuma teksti atbilst ieslēgtai sinhronizācijai | 0.92.0 | Nav pārbaudīts | – |
| AP-212 | Telefonā vadītāja adrese atver sākumu ar pareizu cilnes nosaukumu | 0.92.0 | Nav pārbaudīts | – |
| AP-213 | Grupu ar jau esošu nosaukumu nepārraksta bez jautājuma | 0.92.0 | Nav pārbaudīts | – |
| AP-214 | Pārdēvējot vai noņemot anketas lauku, ierakstītais nepazūd | 0.92.0 | Nav pārbaudīts | – |
| AP-215 | Vadītāja iesāktais dalībnieka teksts nepazūd, kad piesakās cits | 0.92.0 | Nav pārbaudīts | – |
| AP-216 | Vēstures dzēšana neizdzēš vadītāja paša treniņus | 0.92.0 | Nav pārbaudīts | – |
| AP-217 | Atvērts logs neaizsedz citu lapu pēc „Atpakaļ” | 0.92.0 | Nav pārbaudīts | – |
| AP-218 | Vēstures, grupu un anketas teksti atbilst sinhronizācijai | 0.92.0 | Nav pārbaudīts | – |
| AP-219 | Atkārtoti AP-125: sēriju vēsture, grafiki un CSV | 0.92.0 | Nav pārbaudīts | – |
| AP-220 | Atkārtoti AP-126: dalībnieku grupas un salīdzinājums | 0.92.0 | Nav pārbaudīts | – |
| AP-221 | Bez pieslēgšanās nav izvēlnes, „?” un Studio pogas | 0.93.0 | Nav pārbaudīts | – |
| AP-222 | Bez pieslēgšanās tiešās adreses neatver sadaļas un mērķu druku | 0.93.0 | Nav pārbaudīts | – |
| AP-223 | Dalībnieks bez konta pievienojas nodarbībai ar kodu vai QR | 0.93.0 | Nav pārbaudīts | – |
| AP-224 | Jaunais ADMIN: septiņas sadaļas datorā un telefonā, LV un EN | 0.93.0 | Nav pārbaudīts | – |
| AP-225 | ADMIN sesijas, darbību žurnāls un „Iziet” | 0.93.0 | Nav pārbaudīts | – |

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
| K1 | Nekustīgs gaišs laukums bloķē trāpījumus | 0.12.0 | – | atvērts | 11-03 | AP-98 | – | labojums (plānots 11. posmā) |
| K2 | IR profils bez manuālas ekspozīcijas neieskaita punktus | 0.12.0 | – | atvērts | 11-04 | AP-99 | – | labojums (plānots 11. posmā) |
| K3 | Punkta vieta nobīdās uz augšu un pa kreisi | 0.12.0 | – | atvērts | 11-05 | AP-100 | – | labojums (plānots 11. posmā) |
| K4 | Auto kalibrācija lietoja nepareizu fona vērtību | 0.13.0 | 0.21.4 | tehniski novērsts, gaida atkārtotu pārbaudi | 11-02 | AP-101 | 06e2986, be3d204 | – |
| K5 | Liels gaišs laukums tiek ieskaitīts | 0.12.0 | – | atvērts | 11-06 | AP-102 | – | labojums (plānots 11. posmā) |
| K6 | Krāsu filtrs neietekmē galveno detektoru | 0.12.0 | – | atvērts | 11-07 | AP-103 | – | labojums (plānots 11. posmā) |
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
| B-15 | Saglabājot grupu ar jau esošu nosaukumu, cita grupa pazūd bez jautājuma | 0.91.0 | 0.92.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 04-02 | AP-213 | 6367108 | – |
| B-16 | Pārdēvējot vai noņemot anketas lauku, dalībnieku ierakstītais pazūd no saraksta un eksporta | 0.91.0 | 0.92.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-04 | AP-214 | 6367108 | – |
| B-17 | Vadītāja iesāktais dalībnieka teksts pazūd, kad tikmēr piesakās cits | 0.91.0 | 0.92.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 03-04 | AP-215 | 6367108 | – |
| B-18 | Dzēst vēsturi Rezultātos izdzēš arī vadītāja paša treniņus | 0.91.0 | 0.92.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 04-02 | AP-216 | 6367108 | – |
| B-19 | Atvērts logs paliek virsū citai lapai pēc pārlūka „Atpakaļ” | 0.91.0 | 0.92.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 02-01 | AP-217 | 6367108 | – |
| B-20 | Teksti saka, ka dati ir tikai šajā pārlūkā, lai gan ir sinhronizācija | 0.91.0 | 0.92.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 04-08 | AP-218 | 6367108 | – |
| B-21 | Dalībnieki, grupas, profils un kursa progress nav piesaistīti kontam | 0.91.0 | 0.92.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 04-08 | AP-210 | 38d605a | – |
| B-22 | Iestatījumos un privātuma iestatījumos teksts „tikai šajā pārlūkā” neatbilst sinhronizācijai | 0.91.0 | 0.92.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 04-08 | AP-211 | 38d605a | – |
| B-23 | Telefonā vadītāja adreses rāda sākumu, bet lapas nosaukums ir cits | 0.91.0 | 0.92.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 02-01 | AP-212 | 38d605a | – |
| B-24 | Lietotājs nevar izdzēst savu kontu un tā datus no licenču servera | 0.91.0 | – | atvērts | 10-01, 12-03 | – | – | aprobācijas solis, labojums |
| B-25 | Privātuma politikas sākums saka „neglabā tavus datus savā serverī”, bet licenču serveris glabā kontu | 0.91.0 | – | atvērts | 12-03 | – | – | aprobācijas solis, labojums |
| B-26 | Bez pieslēgšanās var atvērt sadaļas, piemēram, lasīt materiālus Apmācībā | 0.92.0 | 0.93.0 | tehniski novērsts, gaida atkārtotu pārbaudi | 10-09 | AP-221, AP-222, AP-223 | 17bc2c9 | – |
