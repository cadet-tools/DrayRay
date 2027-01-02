# Izmaiņu žurnāls

Numerācijas kārtība un vēsturisko versiju numuri: [docs/DRYRAY_VERSIJAS.md](docs/DRYRAY_VERSIJAS.md). Iekavās ir [audita](docs/DRYRAY_AUDIT.md) punkti.

## [Nākamā] (zarā `claude/project-thread-q9c6ho`, nav testa vidē; numuru piešķir pirms izvietošanas)

- 09-02: vadītāja nodarbībā atsevišķi izvēlas „Viens vingrinājums” (kā līdz šim) vai „Uzdevums”: līdz 8 vingrinājumi pēc kārtas, arī dueļi, jauktie un trases; uzdevumu var saglabāt. Temps: katrs savā vai visi kopā.
- Uzdevumā katrā logā ir josliņa ar vingrinājumiem; pabeidzis spied „Tālāk”, logs pāriet uz nākamo mērķi un pasaka, ja jāmaina lapa. Duelim ir kopīga zema josla; kamēr pretinieka nav, piedāvā nākamo vingrinājumu.
- Rezultātu ekrānā uzdevumam ir rezultāts un vieta katrā vingrinājumā (arī duelī) un vietu punkti kopā; pie pozīcijām un „Nākamie” redzams vingrinājums. Viena vingrinājuma nodarbībai tabula nemainās.
- Dalībnieka telefonā vingrinājums ir starp statusu un laiku, nākamais blakus vārdam.
- 02-05: atskaņošanai divi veidi, „Šāviena brīdis” un „Šāviena laika josla”; arī pēdējam šāvienam ir kustība pēc trāpījuma. Uztveršana un punkti nav mainīti.
- Pārbaudīts tikai ar imitētu kameru un telefonu.

## [0.93.0] – 2027-01-02 (testa vidē)

- B-26: kur ir licences kontrole (testa vidē), bez pieslēgšanās nav pieejama ne izvēlne, ne ceļvedis, ne kāda sadaļa pēc adreses, ne mērķu drukas, projektora un izstrādātāja lapas. Paliek pieslēgšanās, pievienošanās nodarbībai ar kodu vai QR, „Kā iegūt licenci”, privātuma politika un noteikumi. Tā ir saskarnes slēdzene; datus un tiesības sargā serveris.
- DRYRAY ADMIN savā adresē pārbūvēts pēc apstiprinātā maketa (L57): galvene ar versiju, valodu un konta izvēlni, sānu navigācija (Pārskats, Lietotāji, Licences, Izmēģinājumi, Beta testētāji, Statistika, Sistēma un audits), kartītes, tabulas, telefonā bloki. Ielādējot nerāda nulles; servera kļūdā ir paziņojums un „Mēģināt vēlreiz”.
- Jauns: licences, kas drīz beidzas, licenču stāvokļi, anketu iesniegumi, darbību žurnāls, ADMIN sesijas ar anulēšanu; „Iziet” anulē sesiju serverī (migrācija `0007`).
- Publiskās vides kolonna un rezerves kopiju statuss godīgi rāda, ka to vēl nav. Pārbaudīts tikai imitēti.

## [0.92.0] – 2027-01-02 (testa vidē)

- Vienā pārlūkā vairākiem kontiem katram ir savi dalībnieki, grupas, profils, kursa progress, nodarbība, rezultāti, scenāriji un sinhronizācijas izvēle; izrakstoties konta datus nerāda, atkal pieslēdzoties tie ir vietā. Eksports un „Izdzēst datus” skar tikai savu kontu (B-21). Tā ir nodalīšana programmā, ne šifrēšana.
- Iestatījumu un privātuma lapas teksts atbilst sinhronizācijai (B-22); telefonā vadītāja adreses pārvēršas par sākumu ar atbilstošu nosaukumu (B-23).
- Saglabājot grupu ar esošu nosaukumu, prasa apstiprinājumu; pārdēvēta vai noņemta anketas lauka dati nepazūd; vadītāja iesāktais teksts nepazūd, kad piesakās cits; „Dzēst vēsturi” dzēš tikai redzamās sērijas; pārlūka „Atpakaļ” aizver atvērtu logu; teksti par datu glabāšanu atbilst sinhronizācijai; atjaunota palīdzība un instrukcijas (B-15 līdz B-20, Outland konts).
- Vides žetonu pie logotipa vairs nav nekur; testa vidē atgriezta agrākā mazā zīme augšā centrā „TESTA VIDE · versija” (arī ADMIN adresē), publiskajā vidē zīmes nav (L54).
- Sākuma ekrāns pēc apstiprinātā maketa: „Pieslēgties ar Google” (izmēģinājumu skaits no ADMIN iestatījumiem) un „Pievienoties nodarbībai, Bez konta” kā divas vienādas kartītes; zem tām „Demonstrācija” (Izstrādē) un „Kā iegūt licenci”; galvenē ceļvedis un izvēlne.
- „Mans konts” pēc maketa: sānu navigācija (Pārskats, Licence un izmēģinājumi, Beta programma, Dati un sinhronizācija, Privātums); licences statuss, termiņš un brīdinājumi, licenču vēsture, izmēģinājumu limits un atlikums, bezsaistes apliecības statuss, Google Drive. Nepieslēgtam tās vietā ir pieslēgšanās; izrakstīšanās atgriež sākumā.
- Testa serveris paša konta atbildē pievieno izmēģinājumu limitu, licenču vēsturi, iesniegtās anketas un atbrīvojumus (bez kodiem un piezīmēm, bez jaunas datu glabāšanas).
- Pārbaudīts tikai imitēti.

## [0.91.0] – 2027-01-02 (testa vidē)

- Testa vidē DRYRAY ADMIN ir savā adresē `dryray-admin-test.cadet-latvia.workers.dev` (Worker `dryray-admin-test`) aiz Cloudflare Access: serveris pārbauda Access parakstu un to, ka identitāte ir īpašnieks (standarts S06, S07). Kamēr Access nav piesaistīts, adrese ir slēgta un ADMIN darbojas programmā kā līdz šim.
- Pēc pirmās sekmīgās ieejas jaunajā adresē publiskais API īpašnieka darbības vairs nepieņem; programmā paliek saite uz ADMIN. Lietotājiem, beta testētājiem un dalībniekiem nekas nemainās. Pārbaudīts tikai imitēti.

## [0.90.0] – 2027-01-02 (testa vidē)

- Pie logotipa ir vides žetons (publiskā, testa vai lokālā vide).
- Testa vidē viss sākas ar pieslēgšanos: bez tās sākuma ekrānā nav izvēles „Individuāli / Vadītājs” (izņemot derīgu apliecību šajā pārlūkā un aprobācijas režīma īpašnieku). Pievienošanās nodarbībai paliek bez konta.
- Sākuma ekrānā ir tā pati galvene kā pārējā programmā: konts, Studio, ceļvedis un izvēlne.
- Izmēģinājumus skaita arī ierīcei (nejauša atzīme pārlūkā, migrācija 0006): jauns konts tajā pašā pārlūkā jaunus nedod; īpašnieks var piešķirt papildu. Cita ierīce vai notīrīts pārlūks to apiet.
- Treniņu vēsture pieder kontam: citam kontam to nerāda, eksportā un Drive kopijā ir tikai sava; bez licences jaunu vēsturi neglabā. Dalībnieku un grupu saraksti kontam vēl nav piesaistīti. Pārbaudīts tikai imitēti.

## [0.89.0] – 2027-01-02 (testa vidē)

- Viena pilna DRYRAY licence (standarts V1.1, S08): atsevišķas personīgās un vadītāja licences vairs neveido; esošās licences, termiņi un vēsture saglabāti (migrācija 0004).
- Trīs termiņa veidi (S09): dienas no pirmās aktivizācijas, fiksēts periods, bez termiņa. Beztermiņa jāizvēlas nepārprotami.
- Licenci var piešķirt pēc e-pasta pirms pirmās pieslēgšanās; atsaukšanai vajag iemeslu; neizmantotu kodu var anulēt.
- Lietotājs redz, vai licence gaida sākumu, ir apturēta, atsaukta vai beigusies, un no 30 dienām pirms beigām atlikušo laiku.
- Izmēģinājumus regulē ADMIN (S11): reižu skaits, dienas no pirmās reizes un papildu izmēģinājumi vienam lietotājam; sāktos maiņa nesaīsina. Pārbaudīts tikai imitēti.
- Testa servera vecie dati dzēsti, lai pārbaude sāktos no nulles (migrācija 0005, L48); pārejas perioda nav. Pirms migrācijām darbplūsma pieraksta D1 atjaunošanas punktu.

## [0.88.0] – 2027-01-02 (testa vidē)

- Sākuma ekrānā redzami 2 bezmaksas izmēģinājumi, Google pieslēgšanās un licences stāvoklis; konta lapā licence un koda aktivizēšana (L46).
- Testa vidē ieslēgta piekļuves kontrole: bez izmēģinājuma vai licences nevar sākt jaunu treniņu vai nodarbību; iesāktu neaptur, rezultāti paliek pieejami.
- DRYRAY ADMIN: Pārskats, Lietotāji, Licences, Statistika un sistēma; licenci var izsniegt tieši no lietotāju saraksta.
- Licences, izmēģinājumi un beta statuss piesaistīti iekšējam DRYRAY lietotāja ID (migrācija 0003, L45). Pārbaudīts tikai imitēti.

## [0.87.0] – 2027-01-02 (testa vidē)

- Beta testētāju programma (L44, 10. posms): programmas nosacījumi pirms beta licences aktivizēšanas; atgriezeniskās saites anketas (#/anketa), kas gaida arī bez interneta; neaizpildīta obligātā anketa liedz sākt tikai jaunu sesiju.
- DRYRAY ADMIN: sadaļa „Beta testētāji” ar anketu veidotāju, testētāju sarakstu, atbildēm, kopsavilkumu, filtriem un CSV; licenci var apturēt un beta licenci pārveidot.
- Datubāzes migrācija 0002; privātuma politika un noteikumi papildināti. Pārbaudīts tikai imitēti.

## [0.86.0] – 2027-01-02 (testa vidē)

- Trases ar stacijām (06-03): Studio „Jauna trase” saliek 2–8 stacijas, katrai savs uzdevums, mērķis un kamera vai telefons. Rezultātā pārejas un šaušanas laiks katrā stacijā, kļūdas un kopējais laiks ar sodu (parasti 5 s par kļūdu). Darbojas individuāli un vadītāja nodarbībā.
- Ja trases vidū pazūd tās stacijas kamera, kurā šauj, pulkstenis apstājas un pēc atjaunošanas trasi var turpināt.
- Scenāriju bez saglabāšanas var izmēģināt arī vadītāja nodarbībā: to ieslēdz Studio vai sagatavošanas skatā, un vēsturē un tablo nekas netiek ierakstīts. Nodarbībai ar pieteiktiem dalībniekiem rezultātus saglabā vienmēr.
- Brīvajā treniņā lapai ar zonām rāda punktus pēc tās zonām, arī rezultātā (07-08). Gredzenu lapai brīvajā treniņā punktu nav, tāpat kā līdz šim; brīvo treniņu nesaglabā.
- Kamera atpazīst lapas ar visiem numuriem 1–48 (07-07). Vienam cilvēkam reizē ir līdz 12 mērķiem; izvēlē 13–48 atver atsevišķa poga. Pārbaudīts tikai ar imitētu kameru.

## [0.85.0] – 2027-01-02 (testa vidē)

- Licences (10-01, 10-03, 10-04), tikai testa videi: DRYRAY API uz Cloudflare Workers un D1 (lietotāju reģistrs, aktivizācijas kodi, 30 dienu apliecība, dienas lietojuma skaitītāji) un īpašnieka panelis DRYRAY ADMIN. Beta testētāja statuss un terminēta bezmaksas licence ar filtru un statistiku. Sākšanu vēl nebloķē. Privātuma politika papildināta.

## [0.84.0] – 2027-01-02 (testa vidē)

- Sinhronizācija ar Google Drive (04-04, 04-06): profila segvārds, individuālie rezultāti un to dzēšana, vingrinājums, šāvienu skaits un pamatkursa progress starp viena lietotāja ierīcēm. Stāvoklis redzams konta lapā. Vadītāja grupas, dalībnieki ar vārdiem un nodarbību rezultāti sinhronizējas arī, ar dzēšanu (04-08), bet tikai šifrēti ar atsevišķu vismaz 12 zīmju paroli; paroli atjaunot nevar. Ielikts īpašnieka Google klienta ID: poga „Pieteikties ar Google” ir ieslēgta. Pārbaudīts tikai ar imitētu Google.
- Privātuma politika un noteikumi papildināti.
- Testa un publiskās vides lapa pēc pirmās ielādes atveras bez interneta (03-15), ar mērķa atpazīšanas bibliotēku. Ar internetu vienmēr ielādē jaunāko versiju. Pārbaudīts tikai ar imitāciju.
- Ielādes laikā vairs nerāda tekstu par START_WINDOWS.bat (B-14).
- Bezmaksas izmēģinājumi ir divi, nevis trīs (10-05).

## [0.83.0] – 2027-01-02 (testa vidē)

- Studio scenāriju var atvērt sagatavošanā: vadītāja nodarbībai vai individuāli. Vingrinājums, attālums, pozīcijas un noteikšana jau ir ielikti, un pirms sākuma visu var mainīt.
- „Izmēģināt bez saglabāšanas”: individuāli izšauj scenāriju, neko neierakstot vēsturē.
- Rezultātos, vēsturē un CSV redzams scenārijs; vēsturi var filtrēt pēc tā, un scenārija skatā ir ar to šautās sērijas.
- Studio jauna cilne „Iestatījumi”: no dalībnieka loga tā maina tikai šo logu, citur kopīgos iestatījumus. Tur ir arī aprīkojuma pārskats un skaidrojums, kurš iestatījums ko nosaka.
- Iestatījumu profili: saglabā iestatījumus ar nosaukumu un ieliek ar vienu pogu.
- Jauktos vingrinājumus var šaut vadītāja nodarbībā: programma katram dalībniekam iedala mērķus, punktus skaita katrai daļai un kopā.
- Šaurākā ekrānā Studio atver arī no treniņa iestatījumiem.
- Izdzēsts scenārijs vai profils atstāj atzīmi, lai tas neatgrieztos, kad būs sinhronizācija ar Google Drive.
- Labots novecojis Studio teksts par punktiem pēc zonām.

## [0.82.0] – 2026-12-31 (testa vidē)

- Mērķa maiņa sērijas laikā: lēnā datorā, pagriežot kameru, vairs nerodas viltus trāpījums; pirms ieskaitīšanas lapas vietu izmēra no jauna. Citur uztveršana nav mainīta.
- Jauktā vingrinājuma rezultātu tabula ietilpst telefonā.
- Balss komandas atpazīst arī klusāk un no tālākas vietas. Mērīts ar īstu cilvēku ierakstiem un imitētu attālumu; ar īpašnieka mikrofonu vēl nav pārbaudīts. Agrāk mācītie vārdi jāiemāca no jauna.
- Sākšanai un apturēšanai der savs vārds jebkurā valodā; katru var mācīt atsevišķi. Mācot daļu paraugu ņem no treniņa vietas, ar skaņas signālu par katru.
- Skaņas stipruma josla, vērtējums (par klusu, laba, par skaļu, apkārt skaļi) un mikrofona izvēle. Mikrofonu var pārbaudīt arī bez mācīšanas.
- Izmēģinot programma pasaka, ja vārdu nesaprata, un to var pievienot paraugiem.
- Piecas komandas, ko saka programma, var ierakstīt savā balsī; ieraksti paliek šajā pārlūkā.
- „Stop, stop!” un „Stop!” uzreiz pēc citas runas aptur. Ja „sākt” ir dzirdēts, bet sākt nevar, programma to pasaka.
- Vadības lapa ir iekrāsota arī lielajā kameras skatā: zils laukums, stūru kodi un pogas krāsās, tāpat kā mazajā lodziņā. Agrāk lielajā skatā tā bija tikai aptumšota ar raustītu līniju un izskatījās neatrasta.
- Kodu cipari, uzraksts „AUGŠA”, trāpījumu punkti ar numuriem, kustības līnija un līniju biezums pielāgojas lapas izmēram kameras attēlā; maza lapa vairs nav aizsegta.
- Studio var pats salikt jauktu vingrinājumu no 2–4 daļām, piemēram, gredzenus un figūras. Katrai daļai izvēlas vingrinājumu, šāvienu skaitu vai punktus par pareizu trāpījumu un laika limitu.
- Kārtība: „Visi reizē” vai „Pēc kārtas”. Pēc kārtas vienu lapu var lietot vairākām daļām.
- Punktus skaita katrai daļai atsevišķi un kopā. Rezultātā un vēsturē katrai daļai ir savs mērķis ar trāpījumiem.
- Katram logam ir savas daļas lapa. Ja lapas noliktas otrādi, logi samainās paši; „Sākt” ir pieejams, kad katrā logā atpazīta vajadzīgā lapa.
- Pagaidām tikai individuālajā vidē. Dueļus, kārtu vingrinājumus un tos, kam pašiem vajag vairākus mērķus, jauktajā likt nevar.

## [0.81.1] – 2026-12-31 (iekļauts 0.82.0)

Mērķa meklēšana (zars `claude/project-thread-tdnnrq`):

- Kad mērķis pazūd, skats atiet no pietuvinājuma un meklē visā attēlā. Iepriekšējo mērķi un kamerā vēl nebijušu lapu pieņem automātiski; par citu brīvu lapu pēc 3 s jautā „Izmantot” / „Neizmantot”. Cita dalībnieka lapu paņemt nevar.
- Iestatījumos jauns slēdzis ar skaidrojumu (sākumā izslēgts): sērijas laikā kameru drīkst pagriezt uz citu mērķi. Iepriekšējie trāpījumi paliek, jaunos skaita otrajam mērķim, un rezultātā ir tabula pa mērķiem.
- „Netvert”: ja vienai kamerai ir vairāki mērķi, katru rāda pietuvinātu savā loga daļā. Ar „Tvert” attēls ir kā līdz šim.
- Ja kamerā ir vingrinājumam derīga lapa, programma to paņem, nevis paliek pie nederīgās. Ja divām lapām ir viens numurs, to pasaka un piedāvā drukāt ar citu numuru.

Lapu kodi (zars `claude/project-thread-phb69s`):

- Ja kamerā ir divas lapas ar vienu numuru, programma ņem vingrinājumam derīgo. Sākt neļauj tikai tad, ja der abas vai nav skaidrs, kura.
- Jaunām mērķu lapām apakšā pa vidu ir piektais kods, kas pasaka lapas veidu. Stūru kodi nav mainīti: agrāk drukātās lapas der, tām veidu nosaka pēc zīmējuma. Vadības lapām veida koda nav.
- Drukājot programma piedāvā nākamo numuru (1–8), nevis vienmēr 1. Drukas lapā numuru var izvēlēties pats.

Brīdinājumu kartītes parādās tikai savā situācijā un tajā attēlā, uz kuru tās attiecas.

- Tukša, gaiša siena vairs nav „Kamera ir aizsegta”, bet „Mērķis nav redzams”. „Kamera ir aizsegta” ir tikai sarkanīgam attēlam bez malām (roka); ja attēls ir vienkārši tumšs, kartīte saka „Kamera aizsegta vai ir tumšs”, un melnam attēlam „Kameras attēls ir melns”.
- Kamēr kamera redz kaut vienu mērķa kodu, to par aizsegtu nesauc, arī ja attēls ir ļoti tumšs (IR kamera).
- Papildu kamerām kartīte ir to pašu attēlā, arī ar atjaunošanu. Agrāk tur bija tikai paraksts.
- Ja kadrā ir cita numura lapa, padoms nosauc abus numurus.
- Aizņemtai kamerai savs zīmējums, telefona kamerai savs padoms. Rezultātu skatā kartīšu nav.
- Nepareizai lapai ir animēta kartīte „Nav īstais mērķis” un atsevišķs lodziņš: „Atrasts” ar dzīvu kameras attēlu un „Vajag” ar vingrinājuma lapu. Kartītē ir poga „Drukāt vajadzīgo lapu”. Šaurā joslā rakstītā paziņojuma vairs nav.
- Uz nepareizas lapas mērķa krāsojumu, „AUGŠA” un figūras vairs nezīmē: ap to ir tikai sarkani stūri. Ja nepareizajai lapai aizsedz stūrus, tā paliek nepareiza, līdz kamera redz veselu derīgu lapu (agrāk pēc brīža rādīja „Gatavs” un figūras).
- Pirms sērijas kamerai jāredz vismaz trīs no četriem stūra kodiem. Ja divi ir aizsegti, kartīte saka „Mērķis ir aizsegts” un sākt nevar. Sērijas laikā kā līdz šim pietiek ar diviem, lai roka sēriju neaptur.
- Vadības lapas poga nostrādā, kad lāzers tajā trāpa divas reizes 3 sekunžu laikā, lai roka lapas priekšā to nenospiestu (B-13). Pēc pirmā trāpījuma lodziņā ir „VĒL 1×”, paziņojums un skaņa. Der divi īsi uzplaiksnījumi, divreiz iedegts lāzers vai degošs lāzers, ko aizved prom un atgriež. Uz jaunām lapām rakstīts „TRĀPI 2×”; jau izdrukātās der arī turpmāk.
- Iestatījumos (un treniņa sākumā) izvēle „Vadības lapas poga”: 2 trāpījumi (sākumā) vai 1. Lodziņš, paziņojumi, Studio un jaunas izdrukas atbilst izvēlei.
- Vadības lapa der visos vingrinājumos. Vingrinājumā vai tad, ja šauj viens, der jebkura vadības lapa, arī ar cita dalībnieka numuru; agrāk tādas lapas lodziņu nerādīja un brīvajā treniņā un sērijās to nepieņēma.
- Ja vingrinājumu sākt nevar (nav mērķa vai lapa ir nepareiza), vadības lapa pasaka iemeslu un poga lodziņā ir pelēka. Agrāk tā rakstīja „sākt”, bet nekas nesākās.
- Vadības lapas lodziņu var aizvilkt līdz visām loga malām, arī līdz pašai augšai.
- Ja vienai personai ir vairāki mērķi, katram ir pilns zīmējums: krāsojums, „AUGŠA”, gredzeni vai figūras, stūra kodi un nosaukums. Agrāk pilnu zīmējumu rādīja tikai laukā „Mērķis” izvēlētajam.
- Ja jebkurš no šiem mērķiem pakustas, pazūd vai ir aizsegts, kartīte nosauc tā numuru. Kad pakustināts papildu mērķis nostājas, programma pārņem jauno vietu, kā jau galvenajam mērķim (agrāk trāpījumus rēķināja pēc vecās vietas).
- Viena dalībnieka skatā attēla pogas (telefons, mērķis, tuvināt, iestatīt, pilnekrāns) ir rindā virs attēla kā vadītāja logos, nevis kolonnā uz tā. Panelis „Mērķis un kamera” vairs nav aizsegts.
- Rezultātā ļoti zems mērķa attēls (četri logi un atvērti iestatījumi mazā ekrānā) vairs nerada paziņojumu „Negaidīta kļūda”.
- Izmēra rokturiem starp logiem, kameru attēliem un pie sānu paneļa līnija ir visā robežas garumā, ne tikai rokturī (06-23).

## [0.81.0] – 2026-12-31 (bija testa vidē)

Iekļauj arī 0.77.1–0.80.1; tie atsevišķi testa vidē nav bijuši.

- Vadības lapas lodziņā rakstīts, kura lapa tā ir un ko tā vada: „Lapa 2 · Dalībnieks 2” vai „Universālā · Visi”. Ja kamera redz vēl kādu šī dalībnieka lapu, zem lodziņa tā nosaukta (piemēram, „Arī: Universālā · Visi”).
- Vadības lapas lodziņā ir tā pati sarkanā maska kā mērķiem, bet pēc lapas pašas sliekšņa: redzams, kur lāzeru tobrīd var neuztvert. Ja kamera lapas kodus neredz, sarkans ir viss laukums.
- Drukātajai vadības lapai liels uzraksts „LAPA 2” vai „VISI”. Jau izdrukātās lapas der arī turpmāk.
- Vingrinājumu sarakstā katrai kartītei ir vajadzīgās lapas attēls, nosaukums un skaits.
- „Atmiņa”: arī skatā „Grafiskais” visa lapa ir zilgani iekrāsota kā kameras attēlā, un iegaumējamās figūras izceltas atsevišķi.
- „Ķīlnieks” un „Ķīlnieka duelis”: pēc signāla iekrāsots uzbrucējs; ķīlnieks paliek neiekrāsots.
- Ja kamera redz divas lapas ar vienu numuru, programma to pasaka un neļauj sākt. Agrāk tā mērķi uzzīmēja starp abām lapām.
- Brīdinājumi dalībnieka logā ir animētas kartītes ar iemeslu un nākamo soli: „Kamera nav atrasta” (arī atvienota, aizņemta vai neatļauta), „Kamera ir aizsegta”, „Kamera nesūta attēlu”, „Mērķis nav atrasts” un „Mērķi ir vienādi” ar pogu „Drukāt ar citu numuru”. Mērķa kartītē redzams, kurus stūra kodus kamera redz.
- Aizsegtu kameru programma pamana arī tad, ja attēls nav melns (roka uz objektīva), un pasaka, ja kamera pārstāj sūtīt jaunus kadrus. Uztveršana nav mainīta.
- Pazudušam mērķim vecā vieta ir pulsējoši stūri, nevis raustīta līnija ar uzrakstu pāri attēlam.
- Vingrinājumi Grupēšana, Ieskaite, Bez kļūdas, Silueta zonas un Apļi uz silueta tagad sākas ar starta atskaiti 3, 2, 1 tāpat kā pārējās sērijas; agrāk tie sākās uzreiz. Starts no vadības lapas un ar pogu ir vienāds. Vingrinājumos ar nejaušu signālu paliek „Gaidi signālu”.

## [0.80.0] – 2026-12-31 (iekļauts 0.81.0)

Iekļauj arī 0.77.1, 0.78.0 un 0.79.0.

- Balss komandas (K-10): programma balsī saka „Sagatavoties”, „Uguni” (sākot un turpinot), „Stop”, „Pauze” un „Šaušana pabeigta”, latviski vai angliski. Sākumā izslēgtas; ieslēdz „Iestatījumos” vai treniņa iestatījumu cilnē „Skaņa”.
- Klausīšanās: tu saki „Uguni!”, un programma sāk vai turpina apturētu sēriju; saki „Stop!”, un tā aptur. Pogu darbība nav mainīta; nepareiza lapa vai neapstiprināta drošība neļauj sākt arī balsī. Sākumā izslēgta; katru vārdu trīs reizes pasaka programmai priekšā.
- Balsi atpazīst pašā ierīcē: skaņu neieraksta un nesūta, glabājas tikai vārdu izrunas pazīmes. Pārbaudīts ar mākslīgu balsi, ne ar cilvēka balsi un šautuves troksni.
- Laiku joprojām skaita no pīkstiena; „Uguni” skan uzreiz pēc tā un laikus neietekmē.
- Automātiski izmanto tikai ierīcē esošu balsi. Ja latviešu balss nav, programma to pasaka un skan signāli; sarakstā var izvēlēties citu, arī tiešsaistes balsi.
- Vairāku dalībnieku nodarbībā balsī izsauc tikai kopējās komandas, nevis viena loga pogas.

## [0.79.0] – 2026-12-31 (iekļauts 0.80.0)

Iekļauj arī 0.78.0 un 0.77.1.

- Katram vingrinājumam ir savas derīgās mērķa lapas (B-12). Stūra kodi pasaka tikai mērķa numuru, tāpēc programma tagad salīdzina kameras attēlu ar visu desmit lapu zīmējumiem. Ja priekšā ir cita lapa, logs nosauc redzamo un vajadzīgo, piedāvā to izdrukāt, un sēriju sākt nevar. Neskaidrā attēlā programma neaiztur. Attiecas uz visiem vingrinājumiem, dueļiem un precizitātes sērijām, arī nodarbībā; brīvajā treniņā der jebkura lapa.
- Ja tā pati kamera redz arī derīgu lapu ar citu numuru, individuāli un ar draugiem logs pāriet uz to pats. Nodarbībā mērķus piešķir vadītājs.
- „Atmiņa” ir uz lapas „Figūras un cipari”: pēc „Sākt” iekrāsojas trīs figūras, signāla brīdī tās pazūd, un jātrāpa tieši tajās jebkurā secībā. Trāpītā kļūst zaļa. Agrāk tā bija četru gredzenu mērķa pušu secība, ko rādīja tikai tekstā.
- Vingrinājumos ar nosauktu vietu vai secību (nosauktā vieta, pulkstenis, secība, šaut / nešaut, galva, 2 krūtīs un 1 galvā, apļi, sektori, figūru secība un dueļi) vajadzīgā vieta pēc signāla iekrāsojas uz mērķa kameras un grafiskajā skatā. „Atrodi un trāpi” neiekrāso, jo meklēšana ir pats uzdevums.
- Līdz signālam loga statuss ir „Gaidi signālu”, nevis „Šauj!”.
- Uztveršana un punktu skaitīšana nav mainīta. Lapu atpazīšana pārbaudīta ar imitāciju un vienu īsta attēla ekrānuzņēmumu, ne ar īstu kameru.

## [0.78.0] – 2026-12-31 (iekļauts 0.80.0)

- Pēc katra vingrinājuma, dueļa un spēles rezultātā ir grafiskais mērķis ar numurētiem trāpījumiem, „Atskaņot šāvienus”, analīze (precizitāte, ātrākais un vidējais trāpījums, izkliede), poga „Analizēt” un visu šāvienu tabula. Agrāk 39 vingrinājumiem ar savu norisi (arī dienas izaicinājumā un pamatkursā) bija tikai skaitļi (B-10). Vairākiem dalībniekiem katram savs mērķis.
- Zonu lapām un secībām kļūdu analīze mēra nobīdi no vietas, kurā bija jātrāpa, nevis no lapas centra; tāpat vēsturē un dalībnieka telefonā. Kur katrs šāviens ir uz citu vietu (mērķa puses, diska sektori), programma pasaka, ka kopīgas grupas analīzes nav.
- Brīvajā treniņā arī ir „Analizēt”.
- Projektora mērķis: pēc spēles skatuve ar katra šāviena vietu, atskaņošana, garām šāvieni un vidējais laiks starp trāpījumiem.
- Uztveršana, punkti un saglabātie dati nav mainīti.

## [0.77.1] – 2026-12-31 (iekļauts 0.80.0)

- Vadības lapa: lāzera spiedieni pa pogām vairs nepazūd (B-11). Poga nostrādā arī tad, ja lāzers iedegts blakus un uz pogas uzvests, ja kādu lapas kodu brīdi nenolasa un ja punkts ir blāvāks par balto papīru blakus. Paliekošs gaismas laukums lapu bloķē ne ilgāk par 3 sekundēm, un kameras ekspozīcijas maiņa lapu vairs nepadara nejutīgu.
- Pogai, uz kuru lāzeru uzved, punkts jāpatur ap ceturtdaļsekundi, tāpēc ceļā pāri „NOTĪRĪT” nekas netiek nospiests. Turēts lāzers pogu nospiež vienu reizi.
- Vadības lapas lodziņš: sākumā divreiz lielāks, stūru rokturi izmēra maiņai; vietu un izmēru programma atceras, dubultklikšķis atjauno. Lapai zils uztveres laukums un stūru kodi kā mērķiem (kodus slēdz kopējais slēdzis).
- Lodziņā poga ir zaļa, kad ar to var sākt, un sarkana, kad ar to var apturēt; „NOTĪRĪT” ir dzeltens, sērijas laikā blāvāks. Nospiestā poga uz brīdi iemirdzas.
- Rokturi starp dalībnieku logiem, kameru logiem un pie sānu paneļa ir vienādi un vienmēr labi redzami: gaiši, ar līniju caur vidu, zem kursora zaļi; skārienekrānā lielāki. Četru logu skatā abi rokturi vairs nesakrīt vienā punktā.
- Mērķu trāpījumu uztveršana un punkti nemainās. Pārbaudīts tikai ar imitāciju.

## [0.77.0] – 2026-12-31 (bija testa vidē)

- „Rezultāti” un „Mans progress”: poga „Saglabāt PDF”. Atveras pārlūka drukas logs, kur pārskatu saglabā kā PDF vai izdrukā (09-03).
- Pārskatā ir atlasītās sērijas: kopsavilkums, vadītājam dalībnieku salīdzinājums, labākās sērijas mērķis ar trāpījumiem, punktiem un izklidi, un visu sēriju tabula. Izvēlētos filtrus nosauc pārskata augšā.
- Pārskatu veido ierīcē; neko nesūta un jaunus datus neglabā.

## [0.76.0] – 2026-12-31 (testa vidē ar 0.77.0)

- „Dienas izaicinājums”: uzdevumu nosaka datums no saraksta ar sešiem vingrinājumiem. Dienā ieskaita pirmo pilno sēriju, nākamās ir treniņš. Lapā ir šodienas rezultāts, salīdzinājums ar iepriekšējo reizi tajā pašā uzdevumā un agrākie mēģinājumi.
- „Pamatkurss”: astoņas nodarbības (drošība, stāja, satvēriens, tēmēšana, elpošana, mēlīte, sērija, ieskaite) ar skaidrojumu, paškontroli un vingrinājumu. Nodarbības nav bloķētas; progress saglabājas šajā pārlūkā un ir redzams sākumā un sadaļā „Mans progress”.
- Nodarbību teksti ir melnraksts, līdz Jānis tos apstiprina. Vērtēšana ar punktu slieksni ir sagatavota, bet izslēgta līdz 11. posma fiziskajām pārbaudēm.
- Sākuma šūnām „Dienas izaicinājums” un „Pamatkurss” vairs nav žetona „Izstrādē”.

## [0.75.0] – 2026-12-31 (testa vidē ar 0.77.0)

- „Mans progress”: viena vingrinājuma progresa līkne ar rekordu un pēdējo rezultātu. Punktu vingrinājumiem punkti, grupēšanai izkliede milimetros, „Ātrums” un „Uz signālu” laiks sekundēs. Vingrinājumu izvēlas filtrā; bez izvēles rāda pēdējo, kuram ir vismaz divas sērijas.
- Augšā sērijas un šāvieni šonedēļ un nedēļas pēc kārtas, kurās trenēts.
- Līknē ir tikai paša sērijas, ne dueļi un kopējie treniņi. Vingrinājumiem, kuru iznākums nav viens skaitlis, līknes nav, un to pasaka.
- Rēķina no jau saglabātajām sērijām; jaunus datus neglabā un nesūta.
- Studio: gatavie vingrinājumu un dueļu scenāriji der arī vadītāja nodarbībai (tā tie darbojas kopš 0.72.0). Duelim nodarbībā vajag vismaz divas pozīcijas, un Studio pasaka, ja scenārijam ir par maz mērķu. Agrāk saglabāto scenāriju režīms nemainās.

## [0.74.1] – 2026-12-31

- Ceļvedis „Novadi nodarbību”: drošības logs un drošības lauki ir divi soļi; tālāk var tikt tikai tad, kad atzīmēti visi lauki, un kartīte rāda, cik vēl palicis (B-07).
- Solī „Dalībnieki” atsevišķi izskaidrota pieteikšanās ar QR kodu, vārdi, grupas, rezultātu ekrāns un „Uz treniņu” (B-08). Papildināti arī šāvienu skaita un aprīkojuma soļi.
- Ceļveža sadaļā kartītes ir blīvi divās kolonnās bez tukšiem robiem (B-09).
- Pārskatīti visi 13 scenāriji: „Sagatavo kameru” papildināts ar kameras izvēli, „Valoda, skaņa un ekrāns” ar valodu.

## Aprobācijas panelis, 31.12.2026. (testa vidē; CONTROL 1.6.1)

- Komentārs pie soļa un iesākts problēmas ziņojums saglabājas pats arī bez vērtējuma, ir redzams citā ierīcē un CONTROL sadaļā „Tavi komentāri”. Soli tas neapstiprina.

## Testa vide, 30.12.2026. (programmas versija nemainās)

- Testa vides augšējā joslā slēdzis „Aprobācija”: atsevišķā pārlūka logā atveras panelis ar soļiem, rezultātu, komentāriem, attēliem, problēmu ziņošanu un progresu. Programma un publiskā vide nav mainīta. Apraksts: [aprobācijas režīms](docs/makets/aprobacijas-rezims/README.md).

## [0.74.0] – 2026-12-29

- Ceļvedis pārbūvēts, lai darbotos interaktīvi: gredzens ap īsto pogu un maza kartīte, kas programmu neaizsedz; pogas spiež pats lietotājs, un ceļvedis iet līdzi. Slaidu logs ir aizstāts.
- 13 scenāriji visās 7 tēmās ar „Vadi mani” (telefonā bez vadītāja scenārijiem), lauks „Ko gribi izdarīt?”, „?” poga augšējā joslā, progress un iesāktais solis saglabājas šajā pārlūkā.

## [0.73.0] – 2026-12-29

- Jauns „Ceļvedis” (izvēlnē pirmais): 7 tēmas, kopējais un tēmas progress šajā pārlūkā. „Pirmā iepazīšanās” atver 5 vietas programmā un izceļ elementu; var turpināt, atkārtot un aizvērt. Pārējo tēmu soļi ir izstrādē.

## [0.72.0] – 2026-12-29

- Vadītāja nodarbībā ir pieejami visi vingrinājumi, dueļi un spēles. Dalībnieki ir tie, kas ir pozīcijās; pēc vingrinājuma sērija rindā ir ieskaitīta, rezultāts ar vārdu saglabājas vēsturē un nonāk rezultātu tablo.
- Vingrinājumiem ar vairākiem mērķiem katra dalībnieka logā izvēlas vajadzīgo mērķu skaitu.
- Dalībnieka telefons zonu lapas vingrinājumā rāda to pašu lapu un pareizos augstākos punktus; kārtu vingrinājumā sēriju saglabā, kad beidzies viss vingrinājums.

## [0.71.0] – 2026-12-29

- Vienlaicīgas dalībnieku pozīcijas 1–8 (līdz šim 1–4). Mērķiem Nr. 5–8 drukā savas lapas; logiem 5–8 ir savas krāsas; vairāk par četriem logiem ritina.
- Kameras veidu (parastā web kamera vai global shutter ar IR lāzeru) izvēlas katrai kamerai atsevišķi, un veidus var kombinēt. Iestatījumu slīdņi un auto kalibrācija darbojas uz sagatavošanā izvēlētā veida kamerām.
- Papildu kamera var skatīties uz vairākiem mērķiem.
- Telefonā, kas darbojas kā kamera, var pārslēgt aizmugurējo un priekšējo kameru.
- Studio: scenāriji abiem režīmiem (gatavie un savi), priekšskatījums, saglabāšana šajā pārlūkā, melnraksts, imports un eksports (`dryray-scenario`).

## [0.70.0] – 2026-12-29

- Mērķa numurs saglabājas rezultātos: saglabājot, labojot, pārlādējot, pārsūtot dalībnieka telefonam un eksportējot. Vingrinājumos tas vairs nepazūd.
- Vēsturē un dalībnieka telefonā ir kopsumma un dalījums pa mērķiem, mērķa filtrs un katra šāviena mērķis. Vecākām sērijām dalījumu neizdomā, to pasaka.
- CSV beigās ir kolonna „Mērķis”.
- Vadītāja nodarbībā atkal atjaunojas loga lāzera krāsa.

## [0.69.0] – 2026-12-29

- Vadības lapa katra dalībnieka logā redzama atsevišķā pārbīdāmā lodziņā.
- Vadības lapas var būt vairākas: universālā un atsevišķas dalībniekiem, katrai savi kodi; Studio izvēlas darbības apgabalu un izdrukā tās. Loga iestatījumos ir poga „Vadības lapas”.

## [0.67.1] – 2026-12-29

- Trāpījums pa redzamu vadības lapu dalībniekam vairs neskaitās; tveršanas lauks to apiet.

## [0.67.0] – 2026-12-29

- Vadītājs var noņemt dalībnieku, kas tālāk nepiedalās: poga „Noņemt, tālāk nepiedalās” uz loga joslas un pozīciju sarakstā, ar apstiprinājumu. Dalībnieka telefons rāda to pašu, ko visu izpildījušam.
- Datorā starp dalībnieku logiem ir rokturi platuma un augstuma maiņai; dubultklikšķis atjauno vienādus.

## [0.66.2] – 2026-12-29

- Kamēr logā tver ap mērķi, augšā ir poga „Netvert ap”, kas to izslēdz šim logam.

## [0.66.1] – 2026-12-29

- Atskaite un lauka paplašināšanās sākas ar to pašu nosacījumu, kā paziņojums „Mērķis nav redzams”: redz mazāk par diviem stūru kodiem. Līdz šim atskaitei pietika ar vienu redzamu kodu.
- Ja neredz nevienu mērķi, pēc atskaites visi lauki atgriežas uz pilno attēlu; trāpījumus tad neskaita, kamēr kāds mērķis atkal redzams.

## [0.66.0] – 2026-12-29

- Vadītāja dalībnieka logā, kad pogas ir savā rindā, tās aizņem visu platumu un zem ikonas ir nosaukums.
- „Mērķis un kamera”: mērķu pogas 1–12 ir četras rindā, nevis visas vienā.
- Iestatījumu sānu panelis un loga panelis „Mērķis un kamera” ir platāks.
- Mērķis vairs nav rezervēts: arī logs bez savas kameras to neaiztur, un vadītājs mērķi var pārlikt uz citu logu (logi samainās).

## [0.65.0] – 2026-12-28

- Ja vienā kamerā ir vairāki dalībnieki un blakus mērķi vairs neredz, pēc 10 sekunžu atskaites tveršanas lauks paņem arī tā daļu; kad mērķi atkal redz, pēc atskaites sadalījums atgriežas. Atskaite un skaidrojums ir lauka vidū.
- Katra loga iestatījumos: „Ja blakus mērķi neredz” (paplašināt vai nemainīt) un atskaites sekundes (3–60).

## [0.64.0] – 2026-12-28

Pārbaudīts tikai ar imitētām kamerām.

- Vadītāja nodarbībā katram dalībniekam var pievienot vēl kameras, katrai savu mērķi: dalībnieka loga iestatījumos („Mērķis un kamera”, „Vēl kameras”) vai ar pogu „+ Pievienot kameru” logā. Šāvieni no visām krājas viņa sērijā; tabulā redz, kurā mērķī trāpīts.
- Papildu kameru attēli ir dalībnieka logā zem galvenās; pieskaroties attēlu parāda visā logā. Nākamajā reizē kameras pievienojas pašas.
- Ar 4 dalībniekiem papildu mērķi sākas no 5. (lapas sagatavo Studio). Rokturu starp kamerām dalībnieka logā nav; tveršana ap mērķi un izslēgtie laukumi uz papildu kamerām neattiecas.
- Versija 0.63.0 atstāta tveršanas lauka atskaitei.

## [0.62.1] – 2026-12-28

- Labots: vadītāja skatā šauros logos dalībnieka vārds bija apgriezts („MAN…”). Tagad vārds ir savā rindā un loga pogas zem tā.

## [0.62.0] – 2026-12-28

- Individuālajā treniņā ar vairākām kamerām lielais laukums sadalās tik daļās, cik kameru; katru var parādīt pa visu laukumu un atgriezties pie visām.
- Uz lielā laukuma poga „+ Pievienot kameru”; logu var būt līdz 12 (katram vajag savu kameru).
- Starp kameru logiem ir rokturi to platuma un augstuma maiņai; dubultklikšķis atjauno vienādus.
- Sānu paneļa platumu var mainīt ar rokturi (dators); dubultklikšķis atjauno.
- Labots: ja papildu kameru izvēlējās par loga kameru, sānu panelī palika tās vecā rinda ar melnu priekšskatu.
- Labots (no 0.61.1): šaurā logā ar 4 dalībniekiem loga pogas pārgāja divās rindās un mērķa attēls kļuva sīks.

## [0.61.1] – 2026-12-28

- Lupas (tuvināšanas) poga pārcelta no kameras attēla uz loga pogu rindu blakus kamerai un iestatījumiem.

## [0.61.0] – 2026-12-28

Testa vides apkopojums pēc Jāņa prasības; nav publicēts. Vienā versijā apvienots 0.55.1–0.60.0, arī projektora mērķis (0.59.0).

- Tuvināšanas lodziņā „Nemainīt loga izmēru, mainīt skatu”: „Loga lielums” tad palielina skatu logā, un to pārbīda ar peli.
- Izslēgtos laukumus un tveršanas zonu var mainīt un noņemt arī testa režīmā.
- Lupas poga vairs neaizsedz zonas stūra rokturi; tveršanas laukam rāmis redzams arī vienam dalībniekam.

## [0.60.0] – 2026-12-28

Nav publicēta un nav testa vidē. Pārbaudīts tikai ar imitētu kameru; neviena lapa nav izdrukāta uz papīra.

- DRYRAY Studio (poga augšējā joslā un izvēlnē): mērķu sagatavošana. Izvēlas mērķi (9 lapas) un daudzumu, vairākus mērķus vienā drukā, sākuma numuru; priekšskatījums un druka. Viena mērķa līdz 12 gabaliem; poga „Drukāt visu bibliotēku” ar izvēli, cik no katra.
- Katrai lapai savs stūru kodu komplekts, līdz 48; lielākā drukā numuri pēc 48. sākas no 1. 1.–4. komplekts nemainās. Programma kamerā joprojām atpazīst 1.–4.
- Punktus pēc zonām programma vēl neskaita; tas lapā atzīmēts „Izstrādē”.

## [0.59.0] – 2026-12-28

Nav publicēta. Pārbaudīts tikai ar imitētu kameru.

### Pievienots

- „Projektora mērķis” (Izstrādē): duelis ar pagriežamām plāksnēm 1 vai 2 šāvējiem atsevišķā logā projektoram vai monitoram. Kalibrēšana bez kodiem: sākuma ekrāns parāda piecus apļus, ko kamera atrod pati; rezerves ceļš ir četri krusti, ko atzīmē ar roku. Ekspozīciju un punkta jutību iestata pati; pēc tam piecu šāvienu lāzera pārbaude parāda nobīdi. Projektora logā ir BOOT un logotips (kalibrējot ūdenszīme, spēlē stūrī). Skaita sarkanā lāzera punktus. Papīra mērķu uztveršana nav mainīta. Pārbaudīts tikai ar imitētu kameru.

## [0.58.0] – 2026-12-28

- Pie izvēlēm visā programmā „?” ar īsu skaidrojumu (datorā arī uzvirzot peli). Garās paskaidrojuma rindas, ko tas aizstāj, ekrānā vairs nestāv. Uztveršana un punkti nemainās. Versiju numuri 0.56–0.57 rezervēti paralēliem darbiem.

## [0.57.0] – 2026-12-28

Testa vidē vēl nav. Pārbaudīts tikai ar imitētu kameru.

- Vingrinājumi, dueļi, mērķu bibliotēka un vadības lapa (zari 0.32.0–0.37.0, skat. zemāk) pārnesti uz 0.55.0 dizainu un trāpījumu tveršanu.

## [0.56.0] – 2026-12-28

- Individuālajā treniņā vienam dalībniekam var pievienot vēl kameras (USB vai telefons), katrai savu mērķi, piemēram, aiz stūra. Šāvieni no visām krājas vienā sērijā ar vienu laiku; rezultātā redz, kurā mērķī trāpīts. Vienai personai līdz 12 mērķiem (5.–12. lapas druku nodrošina Studio). Pagaidām bez tveršanas ap mērķi un izslēgtajiem laukumiem papildu kamerās.

## [0.55.1] – 2026-12-28

- Tuvināšanas lodziņā „Spoguļattēls”: apgriež kameras skatu pa kreisi un pa labi. Trāpījumu uztveršana nemainās.

## [0.55.0] – 2026-12-28

Nav publicēta. Pārbaudīts tikai ar imitētu kameru.

- Telefona kamerai datorā redz saņemto kadru skaitu; ja to ir par maz, parādās brīdinājums, jo īss zibsnis var pazust.

## [0.54.0] – 2026-12-28

- Katram dalībniekam loga iestatījumos sava lāzera krāsa; noklusējumā tā, kas iestatījumos. Ar dažādām krāsām katram savi izslēgtie laukumi. IR kamerai izvēles nav.

## [0.53.0] – 2026-12-28

- Katrā logā tuvināšanas poga: kameras tuvinājums, attēls pa visu logu un loga lielums pārvietojamā lodziņā; „Atcelt” atjauno iepriekšējo.
- Logā var tuvināt ar peles ritenīti un pārbīdīt velkot. Trāpījumu uztveršana nemainās.

## [0.52.0] – 2026-12-28

Nav publicēta. Pārbaudīts tikai ar imitētu kameru.

- Ķeksis „Vienai personai vairāki mērķi” mērķa loga iestatījumos un individuālā treniņa sānu panelī; atlasa lapas 1–4, ko lietot. Tām jābūt vienas kameras attēlā, noteikšana automātiska. Izvēlas, vai sērija ir viena visiem mērķiem vai katrā mērķī sava (individuāli lietotājs, nodarbībā vadītājs); katram šāvienam paliek mērķa numurs.
- Individuālajā treniņā izslēgto laukumu slēdzis un poga sānu panelī; tur tveršanas, skata, zonas un laukumu izvēles saglabājas.

## [0.51.0] – 2026-12-28

Nav publicēta. Pārbaudīts tikai ar imitētu kameru.

- „Tvert ap mērķi” slēdzis arī katra mērķa loga iestatījumos; kopējais paliek un, pārslēdzot, attiecas uz visiem.
- Tveršanas zonu veido četri brīvi velkami stūri; tā nepārsniedz dalībnieka kadra daļu, un mērķis tajā paliek vienmēr.
- Izslēgtie laukumi (līdz 6 logā): sarkani svītroti, velkami aiz stūriem vai vidus; tajos trāpījumus neskaita, arī uz mērķa. Slēdzis katrā logā un kopējais.
- Mērķa loga augšā poga pietuvinātam mērķim vai pilnam kameras skatam; uztveršanu tā nemaina. Bez tveršanas tā sākumā ir pelēka un piedāvā ieslēgt, turpināt bez funkcijas vai atcelt.

## [0.50.0] – 2026-12-28

Testa vidē, gaida Jāņa aprobāciju; nav publicēta. Pārbaudīts tikai ar imitētu kameru.

- Zars „trāpījumi ap mērķi” (sākotnēji 0.32.0, skat. zemāk) pievienots 0.49.2: slēdzis „Tvert ap mērķi”, pēc noklusējuma izslēgts.

## [0.49.3] – 2026-12-28

Publiskā vide darbojas ar īstu kameru (Jāņa lēmums 28.12.2026.). Funkcijas tās pašas, kas 0.49.2.

- Publiskajā adresē imitētās demonstrācijas vietā ir īstā programma.
- Noteikumi, piekļuve un lapa „Demonstrācija” atbilst īstai kamerai; „Par DRYRAY” saite uz demonstrāciju noņemta.

## [0.49.2] – 2026-12-28

Publicēta publiskajā vidē 28.12.2026. (kopā ar 0.29.0–0.49.1). Pārbaudīts tikai ar imitētu kameru un starpnieku.

- Iemesls pie neaktīvas „Uz treniņu” tagad ir dzeltena brīdinājuma poga vienā rindā ar pogām; tā ved uz posmu „Drošība”. 0.49.1 pelēko tekstu nevarēja pamanīt.

## [0.49.1] – 2026-12-28

Testa vidē.

- Kad poga „Uz treniņu” ir neaktīva, zem tās redzams iemesls: posmā „Drošība” apstiprināto punktu skaits. Bloķēšanas nosacījumi nav mainīti; treniņu var atvērt arī bez dalībniekiem.

## [0.49.0] – 2026-12-28

Jāņa piezīmes pēc 0.48.0 aprobācijas. Pārbaudīts tikai ar imitētu kameru un starpnieku. Testa vidē vēl nav.

- Poga „Turpināt”: kad dalībnieks atstāj pozīciju, vadītājs var atļaut vēl sērijas tajā pašā pozīcijā vai vēl piegājienus rindas galā.
- Dalībnieka telefonā „Atskaņot šāvienus” un „Analizēt” ir vienā rindā; pārējās pogas zem tām pilnā platumā.
- Kļūdu analīzē nobīde un izkliede ir arī milimetros (mērķa lapai 100% mērogā).

## [0.48.0] – 2026-12-27

Jāņa piezīmes pēc 0.47.0 pārbaudes. Pārbaudīts tikai ar imitētu kameru un starpnieku. Testa vidē vēl nav.

- Telefona kameru logs: ar vairākiem telefoniem šaurā vai zemā logā saturs vairs neiet ārā no kastes. Ritinās telefonu saraksts.
- B06: mērķa loga poga „Labot šāvienus” vadītājam ļauj neieskaitīt kļūdaini reģistrētu šāvienu un to atjaunot. Sērijas laikā neieskaitītā vietā var šaut vēlreiz. Vēsture, kopvērtējums un dalībnieka telefons atjaunojas.
- B09: dalībnieka telefonā pēc sērijas ir „Atskaņot šāvienus” ar to pašu kustību kā vadītājam, un kustības līnijas saglabājas dalībnieka vēsturē.

## [0.47.0] – 2026-12-27

Claude funkcionālie labojumi pēc Codex dizaina. Testa vidē (PR #33, Jāņa atļauja 27.12.2026.). Neapvienots, publiskā vide nemainīta. Pārbaudīts tikai ar imitētu kameru un starpnieku.

- QR skeneris nolasa DRYRAY kodus (pievienošanās, telefona kamera, dalībnieka tāfele, savienojuma atjaunošana).
- Mēlītes slīdnis: norāvienu neieskaita, atlaiž tikai līdz 2. fāzei, vajag divus šāvienus pēc kārtas. Elpošanas diagrammā „Šaut” vienreiz ciklā, ārpus pauzes sarkans.
- Katram šāvējam savs mērķis arī ar vairākām kamerām; aizņemtu izvēlēties nevar.
- Poga „Atjaunot savienojumu” datorā un telefonā.
- Sērijas un piegājienus var mainīt pēc izlozes; paziņojumu logs aizveras ārpus tā; par mērķi ziņo tikai pozīcijā.
- Komandu 3 un 14 nosaukums un komandu 3, 13 un 14 skaidrojumi; pabeigta dalība rāda „Pabeigta”.

## [0.46.3] – 2026-12-26

Apmācībā palielinājums un panoramēšana notiek attēla logā. Pēc aizvēršanas atjaunojas kursa izkārtojums. Desmit kļūdu attēliem vienāds laukums ar parakstu virs apakšējās malas.

## [0.46.2] – 2026-12-26

Apmācībā 30 PNG attēli, 17 soļi, sinhronas acu kartītes, slīdņa posmu gaismas, 10 kļūdu piemēri un animēts ķeksītis. Attēlus var palielināt un aizvērt ar ×. Palielinātas A/B/C kartītes un atbilžu pogas. QR priekšskatījuma galvenē pilnais logo.

## [0.46.1] – 2026-12-26

V0.46.0 praktiskās aprobācijas dizaina labojumi. Kameras iestatījumi telefonā atveras dialogā, pozīcijas aizpilda rindu, mērķu priekšskatījums pielāgojas logam. Pārskatīta izvēlne, apmācība, grafika izvēles līnija un manuālā dalībnieka anketa. Sākumā zem valodas ir „Pievienoties nodarbībai”. QR skenera priekšskatījums atzīmēts „Izstrādē”, kameru neieslēdz. Visu punktu statuss [reģistrā](docs/DRYRAY_PLANS.md#jāņa-prasību-reģistrs).

## [0.46.0] – 2026-12-26

Dizaina kandidāts Jāņa pārbaudei darba zarā. Vienādoti vadīklu izmēri, anketas, kartīšu atstarpes un soļu virsraksti. Īsos logos uzlabota rezultātu un izglītības uzdevumu redzamība. Pievienotas vizuālās pārbaudes abās valodās un attēli salīdzināšanai. Programmas loģika saglabāta. Izvietošana gaida atļauju.

## [0.45.0] – 2026-12-26

03. posma atkārtotās aprobācijas labojumi (29 punkti, [reģistrs](docs/uzdevumi/03_aprobacija_2026-12-26.md)). Pārbaudīts tikai ar imitētu kameru un starpnieku.

### Pievienots

- Vadītāja sagatavošana sešos soļos ar kopsavilkumu; anketas papildu lauki ar nosaukumiem.
- Nodarbības sākšana bez dalībniekiem un dalībnieka pievienošana ar roku; atkārtošanai vajag vadītāja atļauju.
- Vairāki telefoni kā kameras ar nosaukumiem; kameras izvēle katram mērķa logam.
- „Turpināt” un „Pabeigt” pēc sērijas apturēšanas; mērķa palielināšana ar pieskārienu; mērķa attēls analīzē.
- Interaktīvi dominējošās acs un mēlītes nospiešanas soļi; lielāks elpošanas grafiks.

### Mainīts

- Vadītāja un individuālā treniņa iestatījumi saglabājas atsevišķi.
- Kājene vienā rindā bez paziņojuma par izstrādi; nodarbību beidz ar ikonu galvenē.
- Testa vides uzraksts ir neliels paziņojums augšā centrā.

### Labots

- Bez apstiprināta dalībnieka pozīcijā sēriju nevar sākt; atvienošanos un zaudētu mērķi redz dalībnieks un vadītājs, sērija apstājas.

## [0.44.0] – 2026-12-25

03. posma aprobācijas labojumi ([reģistrs](docs/uzdevumi/03_aprobacija_2026-12-25.md)). Pārbaudīts tikai ar imitētu kameru un starpnieku.

### Pievienots

- Dalībniekam „Beigt dalību” ar apstiprinājumu, noslēguma ekrāns un privātuma politika.
- Atsevišķi stāvokļi „Nodarbība šobrīd nav aktīva” un „Nav savienojuma”.
- Vadītājam paziņojums, kad dalībnieks pievienojas vai aiziet.
- Rezultātu ekrānā pirms rezultātiem pieteikušies dalībnieki.

### Labots

- Iepriekšējo nodarbību dalībnieki vairs netiek skaitīti jaunajā nodarbībā; dzēsts vai noraidīts telefons pats neatgriežas.
- Pēc pārlādes anketa paliek anketa; beigtas nodarbības kodu noraida uzreiz.
- Obligātās apmācības soļus nevar izlaist.
- QR logs četros blokos; vēstures kartītes, pogas un telefona galvene šaurā ekrānā.
- Punkti ar maksimumu („19 / 30”); dalībnieka CSV ar grupu un vārdu.

## [0.43.0] – 2026-12-25

### Mainīts

- Dalībnieka telefonā apmācības soļi ietilpst vienā ekrānā bez ritināšanas; pogas vairs neiziet ārpus rāmjiem.
- Savienojuma statuss ir augšā pa labi.
- Kļūdu analīze neatveras pati: zem rezultāta ir poga „Analizēt” (dalībniekam un vadītājam), analīze atveras logā.
- Sērijas laikā telefonā mērķis aizņem visu ekrānu.
- Vadītājs nodarbības iestatījumos var izslēgt apmācību telefonā.
- Jautājumā par mēlīti: „Turēt pirkstu uz mēlītes, kamēr nešauj” (nedrīkst). Poga „Šaut” ir zem elpošanas skaidrojumiem.
- Pārbaudīts tikai ar imitētu kameru.

## [0.42.0] – 2026-12-25

### Pievienots

- Izstrādātāja režīms testēšanai: iestatījumos „Atvērt izstrādātāja logu” (arī Ctrl+Shift+D). Jaunā logā darbību žurnāls (kas spiests, kas atvēries, paziņojumi, stāvokļi, kamera, kļūdas), ierīce, krātuve, rādīšanas palīgi un ekrāna izmēri. LV un EN.
- Žurnāls paliek tikai pārlūkā; ievadīto tekstu neraksta, dalībnieku vārdus aizklāj.
- Pārbaudīts tikai ar imitētu kameru.

## [0.41.2] – 2026-12-25

### Labots

- „Nodarbības iestatījumi” un „Parādīt adresi” izskatās kā pogas ar bultiņu, lai var redzēt, ka tos var atvērt.

## [0.41.1] – 2026-12-25

### Labots

- Rezultātu ekrāns testa vidē un demonstrācijā rādīja „404”: lapa `results.html` netika likta būvē. Ja lapa neatveras, logs aizveras ar paziņojumu, nevis atkārtoti rāda „Negaidīta kļūda”.

## [0.41.0] – 2026-12-25

### Labots

- Paziņojumu logā „Atvērt visu sarakstu” un „Aizvērt” datorā ir vienā rindā.

### Izņemts

- Nodarbības laika skaitītājs vadītāja ekrānā un dalībnieku telefonos, arī tā iestatījums (Jāņa lēmums: nekas no tā nebija atkarīgs).

## [0.40.0] – 2026-12-25

### Mainīts

- Vadītāja nodarbības un pozīciju ekrāns pārveidots: viena nodarbības kartīte, vienādas pozīciju kartītes, parasta izmēra pogas; „Izslēgt”, „Beigt nodarbību” un „Izlozēt no jauna” kļūst sarkanas tikai pirms apstiprinājuma.
- Nodarbības laiks virs stundas rādās kā „3 h 57 min”.

## [0.39.0] – 2026-12-25

### Pievienots

- Interaktīva apmācība pirms pozīcijas: 4 drošības likumi ar ātru pārbaudi, stabila pozīcija (stāvus, no ceļa, guļus), tēmēšana un dominējošā acs, elpošana, mēlītes nospiediens, komandas un darbības šautuvē, ieroča kļūmes, kļūdu atpazīšana. Dalībniekam tā atveras telefonā pēc drošības noteikumiem; individuālajā un vadītāja izvēlnē sadaļa „Apmācība”. LV un EN.
- Trāpījumu grupas analīze no 3 trāpījumiem: visticamākie iemesli, skaidrojums, ieteikums un vingrinājums. Rādās rezultātā dalībniekam un vadītājam.
- Pārbaudīts tikai ar imitētu kameru.

## [0.38.0] – 2026-12-25

### Pievienots

- Rezultātu ekrāns atsevišķā logā (otram monitoram vai projektoram): vietas pēc punktiem un desmitniekiem, sērijas, pozīcijas, rinda un izsaukums uz pozīciju. LV un EN.
- Dalībnieka numurs ekrānā un telefonā.
- Vadītājs var paslēpt vārdus, rezultātus vai izsaukumu, atsaukt pēdējo sēriju un notīrīt ekrāna rezultātus.
- Ar projektoru un īstu lāzeru nav pārbaudīts.

## [0.37.1] – 2026-12-25

### Labots

- Dalībnieka telefona vēsturē vairs nepazūd sērija, kurai visi šāvienu skaitļi sakrīt ar iepriekšējo.

## [0.37.0] – 2026-12-25

Pēc Jāņa pārbaudes ar īstu telefonu (0.33.0). Numuri 0.34.0–0.36.0 aizņemti citos zaros.

### Pievienots

- Īsais 6 zīmju kods (`#/kods`), ja telefona kamera nevar noskenēt QR. Kods mainās apmēram ik pēc 9 minūtēm; starpnieka kods (`Code.gs`) nav jāmaina.
- QR un īsais kods atsevišķā logā („Atvērt jaunā logā”) otram ekrānam vai projektoram, pēc Jāņa apstiprināta maketa.
- Dalībnieka telefonā skaņas signāli (aicinājums, atskaite, „Uguni”, apturēšana, noslēgums) un STOP, kad vadītājs aptur.
- Iestatījums „Dalībnieks trāpījumus redz tikai pēc sērijas” (noklusējumā ieslēgts).
- Poga „Piedalīties vēlreiz” tam, kurš visu izpildījis.
- Sērija atveras atsevišķā skatā ar „Iepriekšējais”, „Nākamais” un krustiņu; vēsture sadalīta pa nodarbībām un dienām.

### Mainīts

- Mainot grupu, sākas jauna nodarbība ar jaunu QR; tas pats telefons drīkst pieteikties no jauna. Iepriekšējās nodarbības dalībnieki sarakstā atzīmēti un neprasa uzņemšanu.
- Atļauja katrai pozīcijai („Atļaut”) noklusējumā izslēgta. Vadītājam jāuzņem, jāizlozē un jāsāk.
- Telefonā drošības noteikumi ar tām pašām ikonām kā vadītājam, apaļi animācijas apļi, pogām gaismas josla ēnas vietā, galvenā poga apakšā.
- Pēc sērijas rezultātu lapa ritinās un mērķis ir mazāks; vēstures mērķis ir vidū, pogas vienā režģī.
- Pārbaudīts tikai ar imitētu kameru, starpnieku un telefoniem.

## [0.37.0] – 2026-12-25

### Pievienots

- Vingrinājumi uz zonu lapām: silueta zonas, apļi uz silueta, kvalifikācija, desmit apļi, 2 krūtīs un 1 galvā, galva pēc signāla, ķīlnieks, ķīlnieka galva, atrodi un trāpi, figūru secība, nejaušie apļi, ap disku, 301 un trīs dueļi. Izvēles logs pasaka, kura lapa jāizdrukā.
- Punktus dod lapas zonas; kameras skats, grafiskais mērķis, rezultāts un vēsture rāda to pašu lapu.
- Pārbaudīts ar imitētu kameru un drukas lapu attēliem; ar izdrukātām lapām un īstu lāzeru nav.

### Zināms

- Telefonā, kas spoguļo datora rezultātu, zonu lapas vietā vēl redzams gredzenu mērķis (punkti ir pareizi).

## [0.36.0] – 2026-12-25

### Pievienots

- Mērķu bibliotēka (**Izvēlne → Mērķu bibliotēka**): gredzenu mērķis, pieci silueti (tostarp ķīlnieks), desmit apļi, sektoru mērķis, figūras un cipari un vadības lapa. Visi ar DRYRAY logo, komplektā 1–4 lapas ar saviem stūra kodiem, ar ieteikumu vingrinājumam.
- Vadības lapa: ar lāzeru sāk, aptur un notīra treniņu (`app/src/control/`). Pārbaudīta tikai ar imitētu kameru.
- Mērķu zīmējumi un vērtēšanas zonas kā dati (`app/src/targets/`); pārbaude `tests/audits/lapas.cjs`.

### Mainīts

- Drukas lapa: izvēlas mērķi un lapu skaitu; jauns izkārtojums ar logo. Kodi un gredzeni ir tajās pašās vietās.
- Uz lapām logo ir pelēktoņos: web kameras režīmā sarkanu laukumu uz lapas uztver kā lāzera punktu.

### Zināms

- Siluetu, sektoru un figūru zonu punktus šajā versijā programma vēl neskaita (skaita no 0.37.0).

## [0.35.0] – 2026-12-25

### Pievienots

- Taktiskie: nosauktā vieta, atmiņa, laika norma, seši ātri, šāviena pulkstenis. Precizitāte: bez kļūdas. Spēles: pulkstenis, 101 un 101 duelis. Filtrs „Spēles”.
- Pārbaudīts ar imitētu kameru; ar īstu lāzeru nav.

### Mainīts

- Vingrinājumi un noteikumi sadalīti atsevišķos failos, lai jaunus var pievienot bez konfliktiem.

## [0.33.1] – 2026-12-25

### Mainīts

- Kājene ir viena tieva josla: pa kreisi izstrādātājs CADET.LV (saite uz e-pastu), pa labi DRYRAY ar versiju, viens paziņojums, ka rīks ir izstrādē, un privātuma politika; telefonā divas rindas. Autora vārda programmā vairs nav.
- „Par DRYRAY” blokos; privātuma politika atbilstoši tam, ko programma glabā un sūta (arī QR pieteikšanās, dalībnieka telefons, starpnieks); palīdzība, noteikumi, piekļuve un demonstrācija bez izstrādes tekstiem.
- Īpašnieks, gadi un e-pasts vienuviet (`app/src/content/info.js`); CLAUDE.md noteikums informāciju atjaunot līdz ar izmaiņām.
- Uztveršana nav mainīta.

## [0.33.0] – 2026-12-25

### Mainīts

- Nodarbības gaita pārbūvēta pēc [Jāņa apraksta](docs/uzdevumi/03_nodarbibas_gaita.md): vadītājs uzņem dalībnieku, telefonā drošības noteikumi, pozīciju rinda (nākamais, ej uz pozīciju, esmu pozīcijā, atstāj pozīciju), atļauja pozīcijā (ieslēdzama), piegājieni un sērijas, „Izlaist” un „Izslēgt”, rindas pārkārtošana. Aizstāj 0.31.2 maiņas.
- Vadītāja zvaniņš ar paziņojumiem un sarakstu (uzņemt vai noraidīt atsevišķus vai visus).
- Dalībnieka vēsture telefonā ar grafikiem un CSV; Google konts „Izstrādē”.
- Dalībnieka telefonā sākuma animācija, kustīgas ikonas un pārejas.
- Ar īstiem telefoniem nav pārbaudīts.

## [0.32.0] – 2026-12-25

0.29.0–0.31.1 ir atsevišķos 03. posma PR.

### Pievienots

- Slēdzis **„Tvert ap mērķi” (Tvert / Netvert)** treniņa sākumā un iestatījumos (Sērija). Ieslēgts: ieskaita garāmšāvienus visā kameras redzamajā laukumā (0 punktu), kameras skats rāda visu kadru, digitālais mērķis attālinās, lai tālus trāpījumus redzētu. Pēc noklusējuma izslēgts.
- Vairāki mērķi vienā kamerā: ārējo laukumu dala pa vidu; trāpījumu pie dalījuma līnijas atzīmē ar „?”.
- Pārbaude `tests/audits/apkart.cjs`.

### Mainīts

- Uztveršana mērķa zonā nemainās. Ārpus tās strādā atsevišķa uztveršana, kas skaita tikai nelielu jaunu punktu (web kamerai ar sarkano lāzeru tikai sarkanu). Ar īstu lāzeru un kameru nav pārbaudīts.

## [0.32.0] – 2026-12-25

Šie ieraksti (0.32.0–0.37.0) veidoti atsevišķos zaros pirms 0.53.0.

### Pievienots

- Posms 05: vingrinājumi kā dati (`app/src/drills/`) individuālajā vidē: grupēšana, ieskaite, sērija ar laiku, ātrums, precizitāte un ātrums, uz signālu, šaut / nešaut, secība.
- Seši dueļi 2–4 dalībniekiem pie vienas kameras: precizitātes, ātruma, jauktais, reakcijas, secības, izslēgšanas. Kopīgs nejaušs signāls, priekšlaicīga šāviena pārbaude, uzvarētāja ekrāns.
- Vingrinājumu filtrs „Taktiskie”; „Duelis” sākumlapā un izvēlnē vairs nav „Izstrādē”.
- Pārbaudes `tests/audits/drilli-logika.mjs` un `drilli.cjs` (imitēta kamera).

### Mainīts

- Dalībnieka logā neierobežotu šāvienu skaitu rāda ar „∞”, nevis „Infinity”.
- Precizitātes sērijas, punktu skaitīšana un uztveršana nav mainītas. Vadītāja nodarbībā jaunie veidi vēl ir „Izstrādē”. Ar īstu lāzeru nekas nav pārbaudīts.

## [0.31.2] – 2026-12-25

### Mainīts

- Reģistrētiem dalībniekiem vadītājs vārdus neraksta: dalībniekus pieņem, un programma izlozē maiņas un pozīcijas. Telefons rāda maiņu, pozīciju, maiņas pirms sevis un „Ej uz pozīciju”; pēc savas maiņas paliek rezultāts.
- „Nākamā maiņa” sagatavošanā un treniņa ekrānā; vēlāk pieņemtie nāk rindas galā.
- Paziņojums vadītājam jebkurā ekrānā, kad dalībnieks gaida pieņemšanu, ar pogu „Pieņemt”. Vadītāja pieņemšana der arī bez klātbūtnes atzīmes.

## [0.31.1] – 2026-12-25

### Mainīts

- Anketā bez iestatīšanas ir lauks „Klase / kurss”; vadītājs to var mainīt vai izņemt un pierakstīt grupas nosaukumu, ko dalībnieks redz anketā.
- Klātbūtnes un vadītāja apstiprinājums ir ieslēgti (var izslēgt); visus gaidošos var apstiprināt reizē.
- Maiņā ir tik dalībnieku, cik šāvēju izvēlēts; dalībnieka telefonā mērķu un pozīciju rinda, noslēgumā grupa un dalība.
- QR logā saiti var nokopēt. Treniņu vēsture kārtota no vecākā augšā līdz jaunākajam apakšā.

## [0.31.0] – 2026-12-25

### Pievienots

- Nodarbības gaita dalībnieka telefonā: anketa, gaidīšana, klātbūtnes apstiprinājums, vadītāja apstiprinājums, piešķirtā vieta ar animāciju, sērijas pārskats un noslēgums; nodarbības ilgums un savienojuma statuss. Telefons atceras pieteikumu un savienojas no jauna pēc pārlādes vai pārtrūkuma.
- Vadītāja nodarbības iestatījumi (katrs posms atsevišķi), nosaukti profili, dalībnieka pievienošana ar roku, „Beigt nodarbību”. Ar īstiem telefoniem nav pārbaudīts.

## [0.30.0] – 2026-12-25

### Mainīts

- Dalībnieka telefons rāda to pašu pārskatu, ko vadītājs: laiku kopš starta, atskaiti un komandu „UGUNI!”, pelēku mērķi pirms starta, statistiku, šāvienu tabulu (pirmais augšā) un pēc sērijas līnijas mērķī. Stāvus un guļus.
- Pilnekrāna poga dalībnieka un telefona-kameras ekrānā; pievienojoties pilnekrānu ieslēdz (kur pārlūks to ļauj).
- Individuālā lāzera testa sarakstā pirmais šāviens augšā.

## [0.29.0] – 2026-12-25

### Pievienots

- Posms 03.e: nodarbības solī „Dalībnieki” poga „Parādīt QR anketu”. Dalībnieki no saviem telefoniem piesakās ar vārdu, uzvārdu un vadītāja noteiktiem laukiem (līdz 4); viens kods visai grupai. Vadītājs sarakstu labo, dzēš, lejupielādē (CSV) un ieliek vārdus logos; glabāšanas termiņš tikai atzīmē, neko automātiski nedzēš. Ar īstiem telefoniem nav pārbaudīts.
- Lietošanas noteikumos un privātuma politikā (projektos) aprakstīta atbildība par dalībnieku datiem.

## [0.28.0] – 2026-12-25

### Pievienots

- Posms 03.d: dalībnieka telefons. Grupas treniņā katra dalībnieka logā ir telefona poga; tā parāda vienreizēju QR kodu, vadītājs ierīci apstiprina, un telefonā redzams tikai šī dalībnieka mērķis, trāpījumi un punkti. Vairāki telefoni reizē. Ar īstu telefonu nav pārbaudīts.

### Mainīts

- Telefons kā datora kamera vairs nav atzīmēts „Izstrādē”: Jānis 0.27.0 pārbaudīja praksē ([rezultāti](docs/DRYRAY_TEST_PLAN.md)).

## [0.27.0] – 2026-12-25

### Pievienots

- Posms 03.c: savienotu telefonu var lietot par treniņa kameru gan individuālajā, gan vadītāja vidē. Attēlu apstrādā dators ar to pašu uztveršanu, ko web kamerai; dzinējs nav mainīts. Ar lāzeru nav pārbaudīts.
- Telefonā kameras attēls pa visu ekrānu, savienojuma indikators, melnais baterijas taupīšanas režīms (pēc minūtes vai ar pogu) un aizsardzība pret ekrāna nobloķēšanos.

## [0.26.0] – 2026-12-24

### Pievienots

- Posma 03 trešās daļas pirmā puse (03.c): „Savienot telefonu” datorā un „Savienot ar datoru” telefonā, vienreizējs QR kods, apstiprinājums datorā, telefona kameras tiešraide datorā; pārbaude `tests/audits/telefons.cjs`. Trāpījumus no telefona vēl neskaita, tāpēc sadaļa izvēlnē ir atzīmēta „Izstrādē”.

## [0.25.0] – 2026-12-24

### Pievienots

- Posma 03 otrā daļa (03.b): [starpnieka kods](starpnieks/README.md) Google Apps Script, savienošana ar vienreizēju kodu un šifrētu WebRTC savienojumu; pārbaude `tests/audits/starpnieks.cjs`. Saskarne nav mainīta. Starpnieks izvietots, adrese ierakstīta `config.js`; darbplūsma „Starpnieka pārbaude” to pārbauda no GitHub.

## [0.24.1] – 2026-12-24

### Mainīts

- Rezultātu vēstures 200 ierakstu ierobežojums noņemts; ja pārlūka krātuve ir pilna, par to brīdina.
- Vēsturē poga „Eksportēt CSV”.
- GitHub pārbaudes neatkārto jau pārbaudītu, identisku kodu.

## [0.24.0] – 2026-12-24

### Pievienots

- Posma 03 pirmā daļa (03.a): savienojuma slānis [`app/src/connect/`](app/src/connect/README.md) ar ziņu formātu un pārbaudi, rindu, apstiprinājumiem un dubultu atmešanu; pārbaude `tests/audits/savienojums.cjs`. Saskarne un uztveršana nav mainīta, programma slāni vēl nelieto.

## [0.23.2] – 2026-12-24

### Mainīts

- „Instruktors” visur programmā un instrukcijās ir „Vadītājs” (angliski „Leader”).
- Dokumentos ierakstīti apstiprinātie 03. posma lēmumi L1–L5.

## [0.23.1] – 2026-12-24

### Mainīts

- Labots: rezultāta atskaņošanu vairs nepārtrauc kameras stāvokļa maiņa.
- „Rezultātos”, „Mans progress” un pārējās lapās sadaļas nosaukums ir galvenē blakus logotipam.
- Instruktora nodarbībā katram dalībniekam obligāts vārds un uzvārds (lauks līdz 60 zīmēm); grupā tāpat. Individuālajā vidē nekas nemainās.

## [0.23.0] – 2026-12-24

Pārbaudīts ar imitētu kameru.

### Pievienots

- Vēsturē grafiki un rādītāji, filtri, šāvienu atskaņošana un kopā sākto sēriju salīdzinājums.
- Instruktora dalībnieku grupas un dalībnieku salīdzinājums.
- Rezultātu tabulā mērķi blakus, uzvarētie raundi un vidējais.

### Mainīts

- **Uztveršana:** automātiskajā režīmā neieskaita šāvienu uz koda un brīdī, kad kodi nav redzami vai nobīdījušies.
- Gredzeni atskaņojot parādās pa vienam; izvēlētam šāvienam rāda tikai tā gredzenu un kustību.
- Datorā pilns logo visās galvenēs.

### Labots

- Poga „Tabula” palika neaktīva pēc atgriešanās izvēlnē.
- Vēstures tabula telefonā.

## [0.22.0] – 2026-12-24

Uztveršana un punktu skaitīšana nav mainīta. Pārbaudīts ar imitētu kameru.

### Pievienots

- Sēriju vēsture šajā ierīcē: „Mans progress” un „Rezultāti” ar mērķi, šāvienu tabulu, labākajiem rezultātiem un dzēšanu.
- Vairāku dalībnieku rezultātu tabula ar raunda un sērijas uzvarētāju un ātrāko trāpījumu.
- Distances izvēle, ko saglabā pie rezultāta.
- „Pielāgojas…” rādītājs, kamēr kamera noregulējas.

### Mainīts

- Garāmšāvieni uz mērķa numurēti ar savu kārtas numuru („0” vietā).

## [0.21.7] – 2026-12-24

Jāņa telefona pārbaude (0.21.6). Uztveršana nav mainīta. Datora skats nav mainīts, izņemot iekrāsotos gredzenus. Pārbaudīts ar telefona izmēra pārlūka logu, ne ar īstu telefonu.

### Mainīts

- Telefonā „kopā ar draugiem” visi mērķi ir vienā ekrānā (guļus blakus, stāvus viens zem otra) ar vienu kopēju vadību.
- Telefons guļus: drošības logs, individuālais starts, treniņš un rezultāts pielāgojas ekrāna augstumam.

### Pievienots

- Rezultātā iekrāso visus mērķa gredzenus, kuros trāpīts; izvēlētā šāviena gredzenu izceļ.

## [0.21.6] – 2026-12-24

Jāņa telefona pārbaude: uz pelēkā un baltā lāzeru uztver slikti. **Maina uztveršanu** (Jāņa piekrišana izmēģināt). Pārbaudīts tikai ar imitētu kameru.

### Pievienots

- Web kamerai ar sarkano lāzeru šāvienu meklē arī pēc sarkanuma pieauguma, ne tikai spožuma. Izslēdzams: „Iestatījumi” → „Papildu” → „Sarkanais uz gaiša fona”. Uz pilnīgi izbalināta balta tas nepalīdz; iespējami viltus šāvieni no maziem sarkaniem priekšmetiem, kas ienāk kadrā.

## [0.21.5] – 2026-12-24

Jāņa telefona pārbaudes (0.21.4) labojumi. **Maina uztveršanas uzvedību.** Pārbaudīts tikai ar imitētu kameru un telefona izmēra pārlūka logu.

### Pievienots

- Tiklīdz visas kameras redz mērķi, ekrāna vidū piedāvā gaismas kalibrāciju („Kalibrēt” vai „Neveikt kalibrēšanu”). Izvēli atceras, līdz lapu pārlādē; nākamajā treniņā izvēlēto kalibrāciju veic bez jautājuma. „Iestatījumos” var pārkalibrēt.

### Mainīts

- Web kameras noklusējuma lāzera krāsa ir sarkana. Saglabātā izvēle paliek.
- Par pakustinātu mērķi paziņo uzreiz visos stāvokļos; kamēr šablons nesakrīt ar mērķi, šāvienus neieskaita. Jaunajā vietā kalibrāciju pārliek pēc 0,4 s miera (iepriekš 0,8 s).
- Telefonā ir tikai individuālā vide. Instruktora vidi nerāda; savienošana ar datoru paredzēta 03. posmā.
- Telefona rezultātā šāvienu tabula ir virs pogām.
- Drošības tekstos: „pārliecinies, ka ierocis neizmanto īstu munīciju”, nevis apgalvojums par telpu.

### Labots

- Rezultātā un treniņā punktu iezīmē ar vienu pieskārienu; teksts neiezīmējas.
- Auto kalibrācija nepielieto mērījumu, ja attēls kustējās (telefons rokā deva slieksni, pie kura lāzeru vairs neuztvēra), un to pasaka.
- Ja pārlūks mainījis kameras identifikatoru, saglabāto kameru atrod pēc nosaukuma.

## [0.21.4] – 2026-12-23

Uztveršanas labojumi pēc Jāņa lēmuma tos darīt pirms 03. posma. **Maina uztveršanas uzvedību.** Pārbaudīts tikai ar imitētu kameru.

### Labots

- Auto kalibrācija fonu mēra pareizi (K4): `p95` tagad ir 95. procentile, nevis 5. Slieksnis ir virs papīra spilgtuma, un „Pārāk gaišs fons” pēc kalibrācijas vairs nerodas no šīs kļūdas. Dzinēja etalonā mainītas tikai divas auto kalibrācijas virknes (slieksnis 90 → 202 un vairāk ieskaitīts šāviens).
- Web kameras ekspozīcijas slīdnis maina fiksēto ekspozīcijas laiku (100% ir fiksētā vai auto kalibrācijā atrastā vērtība). Ja slīdni nekustina, kamerai nekas nemainās.
- Ja sērijas laikā mērķi pakustina, redzami visi četri kodi un tas jaunajā vietā nostāv 0,8 s, kalibrāciju pārrēķina un par to paziņo.

### Zināms

- Pakustinot mērķi sērijas laikā, pati kustība var tikt ieskaitīta kā šāviens (novērots imitācijā; uztveršanas noteikumi nav mainīti). Pirms pārvietošanas spied „Pauze”.

## [0.21.3] – 2026-12-23

Jāņa lūgumi un telefona pārbaudes atradumi. Uztveršana nav mainīta. Pārbaudīts ar imitētu kameru un telefona izmēra pārlūka logu, ne ar īstu telefonu.

### Pievienots

- „Atskaņot šāvienus” arī grupas (instruktora) rezultātā, katra šāvēja logā.

### Labots telefonā

- Galvenē ir pilnais logo; nosaukums ir rindā zem tā.
- Starta skatā zemāk esošais vairs nepārklāj kameras attēlu.
- Individuālā rezultātā punkti un pogas redzamas bez ritināšanas; šāvienu tabula ir zem tām.
- Kameras tipa izvēli (web / global shutter) telefonā nerāda.

### Mainīts

- Sākuma ekrāna galvenā šūna („Trenēties”) ir zīmola sarkanā, nevis zaļā.

### Noņemts

- Poga „Izlaist” BOOT animācijā. Animāciju joprojām var izlaist ar pieskārienu, klikšķi vai taustiņu.

## [0.21.2] – 2026-12-23

Labojumi pēc Jāņa praktiskās pārbaudes ar web kameru Logi C270 (testa vide, 0.21.1; [visi atradumi](docs/DRYRAY_SASKARNE_SALIDZINAJUMS.md), 8. sadaļa). Trāpījumu uztveršana, kalibrācija un punktu skaitīšana nav mainīta. Pārbaudīts ar imitētu kameru.

### Labots

- Lāzera pārbaudes punkti vairs nepaliek sērijā.
- Ja mērķis pazūd vai sērijas laikā tiek pakustināts, programma to parāda, vecās robežas vairs nezīmē kā spēkā esošas, un individuāli „Sākt” ir bloķēts, kamēr mērķis pazudis. Pati kalibrācija netiek pārrēķināta.
- Augšējā poga „Atpakaļ” individuālajā treniņā ved uz vingrinājumiem, nevis sākumu; rezultātā ir poga „Cits vingrinājums”.
- Viena šāvēja skata izkārtojums, arī platā ekrānā.
- Ja web kameras ekspozīcija ir fiksēta, ekspozīcijas slīdnis ir izslēgts un paskaidrots (agrāk tas kustējās, bet neko nemainīja).

### Pievienots

- Šāvienu numuri pie punktiem kameras skatā.
- Ielādes josla un animācija, kamēr kamera pieslēdzas.
- „Trenēties kopā ar draugiem” (2–4 dalībnieki, viena kamera) no individuālā treniņa.
- Rezultātā „Atskaņot šāvienus”: lāzera ceļš pēc šāviena un trāpījumi pa vienam. Ceļš pirms šāviena netiek ierakstīts.

## [0.21.1] – 2026-12-23

02. posma labojumi: atgriež sākotnējās versijas funkcijas, kas pārbūvē bija pazudušas ([salīdzinājums](docs/DRYRAY_SASKARNE_SALIDZINAJUMS.md), B kategorija). Trāpījumu uztveršana un punktu skaitīšana nav mainīta. Pārbaudīts ar imitētu kameru, ne ar īstu kameru un lāzeru.

### Atjaunots

- Izvēle „Kamera / Grafiskais”, noklusējums ir kameras skats. Sērijas laikā atkal redz dzīvu kameras attēlu ar robežu, gredzeniem, kodiem, riska masku, uztvertā punkta apli un kustības līnijām.
- Gaismas rādītājs vienmēr redzams; „UGUNI!” uz ekrāna.
- Individuālajā rezultātā kustības līnijas, līnija starp trāpījumiem, grupas izmērs mm, šāviena izcelšana un garām šāvienu skaits.
- Lāzera pārbaudē punktu skaitļi un saraksts; „Restartēt” sērijas laikā; pilnekrāns sērijā un rezultātā; iestatījumu panelis aizveras, klikšķinot ārpus tā.

### Pievienots

- Kalibrētajam mērķim zilgans caurspīdīgs pildījums un augšas atzīme (josla, bulta, „AUGŠA”).
- Kameras izvēle starta lapā un „Iestatījumi” → „Kamera”.
- Melna kameras attēla paziņojums; web kamerai tad mēģina atgriezt automātisko ekspozīciju.

### Labots (Jāņa praktiskā pārbaude testa vidē, 0.21.0)

- Pirms BOOT animācijas uz brīdi parādījās nepabeigta saskarne.
- Nevarēja izvēlēties, kuru pieslēgto kameru lietot.
- Melns video ar atpazītu kameru: cēlonis nav apstiprināts, tāpēc labojums jāpārbauda ar to pašu kameru.

## [0.21.0] – 2026-12-23

Konta un datu pamati (plāna 04. posma daļa). Trāpījumu uztveršana un punktu skaitīšana nav mainīta. Google pieslēgšanās pārbaudīta tikai ar imitāciju, un publicētajā programmā tā vēl ir izslēgta.

### Pievienots

- Sadaļā „Profils un konts” neobligāts segvārds.
- „Privātuma iestatījumi”: izvēle glabāt vai neglabāt rezultātus un poga „Izdzēst rezultātus”.
- Google pieslēgšanās sniedzējs, kas ieslēdzas, kad `app/src/account/config.js` ieraksta OAuth klienta ID.
- Datu dokuments un apvienošanas noteikumi sinhronizācijai ([arhitektūra](docs/DRYRAY_ARCHITECTURE.md), 9. sadaļa).
- Licences noteikumi kā atsevišķs modulis; programma tos vēl neizmanto.
- Tests `konta.cjs`.

### Mainīts

- E-pasta un paroles pieteikšanās, reģistrācijas un paroles atjaunošanas formas noņemtas; paliek viena poga „Pieteikties ar Google”.
- „Piekļuves statuss” atbilst produkta aprakstam (bez „viesa” piekļuves).
- Publiskā demonstrācija ir tikai Cloudflare adresē; GitHub Pages publicēšana izņemta, saites un privātuma teksts atjaunoti.

## [0.20.2] – 2026-12-23

Infrastruktūra. Programmas uzvedība, trāpījumu uztveršana un punktu skaitīšana nav mainīta.

### Pievienots

- Cloudflare Workers vides: privāta testa vide ar piekļuves frāzi un publiskā demonstrācija ([apraksts](docs/DRYRAY_CLOUDFLARE.md)). GitHub Pages pagaidām paliek.

### Mainīts

- Testu ekrānuzņēmumus saglabā tikai pēc kļūdas un 2 dienas.

## [0.20.1] – 2026-12-23

Saskarnes labojumi pēc Jāņa manuālās pārbaudes. Trāpījumu uztveršana un punktu skaitīšana nav mainīta. Pārbaudīts ar imitētu kameru un pārlūka emulāciju, ne ar īstu iPhone.

### Labots

- Publiskajā demonstrācijā pēc jaunas versijas publicēšanas pārlūks varēja sajaukt vecos un jaunos failus: „Demonstrācija neielādējās” un nebija BOOT animācijas. Katra failu adrese tagad satur salikuma versiju, un neizdevusies ielāde vienreiz tiek atkārtota.
- BOOT rādās arī adresē `#/kas` un ilgst 3 s arī samazinātas kustības režīmā (tad nekas nekustas).
- Telefonā: izvēlne aizņem visu augstumu; zemā ekrānā treniņa vadība un „Vēlreiz” ir redzami; sava šāvienu skaita lauku neaizsedz poga; paziņojumi neaizsedz augšējo joslu; soļi un grupas pogas aizņem mazāk vietas.
- Balto taisnstūri ap pogām aizstāj fokusa mala pa pogas formu (augsta kontrasta režīmā paliek kontūra).
- Saites, kas izskatās kā pogas („Uz sākumu” u. c.), ir tādā pašā formā kā pogas.

## [0.20.0] – 2026-12-23

Jauna lietotāja saskarne ar divām vidēm un nosaukums **DRYRAY** (plāna 02. posms). Trāpījumu uztveršana, sliekšņi un punktu skaitīšana nav mainīta. Pārbaudīts ar imitētu kameru un pārlūka emulāciju.

### Pievienots

- „Kas trenējas?”: **Individuāli** vai **Instruktors**, bez pieteikšanās.
- Divas sākumlapas ar šūnām, sānu izvēlne katrai videi, lapa **Iestatījumi**.
- Vingrinājumi: Precizitāte 3, 5 un 10, savs skaits un brīvais treniņš. Aprakstīti vienā failā `app/src/exercises.js`.
- Drošības animācija pirms uzdevuma, IR kamerai ar atsevišķu brīdinājumu.
- Individuālais ceļš: starts, treniņš ar lielu digitālo mērķi un rezultāts ar „Vēlreiz”.
- Grupas nodarbība četros soļos; sērijā katrā logā digitālais mērķis.
- Rezultāti kā dati ar `eventId`, `deviceId` un laiku (tikai šajā pārlūkā, bez vārdiem).
- Tests `celi.cjs`: ceļš no starta līdz rezultātam, kameras kļūda, drošības bloķēšana un „Atpakaļ”.

### Mainīts

- Nosaukums visur DRYRAY; dokumentu faili `docs/DRYRAY_*`. Jauni aktivitāšu faili ir `dryray-activities`; vecos joprojām var importēt.
- Atbalsta un saziņas adrese: cadet.latvia@gmail.com.
- Nepabeigtās sadaļas rāda žetonu „Izstrādē” un paskaidrojumu.
- Profila izvēlne un kājenes saites noņemtas; tās pašas lapas ir sadaļās „Profils un konts” un „Par DRYRAY”.

## [0.19.0] – 2026-12-23

Uztveršanas dzinējs atdalīts no treniņa loģikas un ekrāna. Lietotājam nekas nemainās: sliekšņi, laiki un zināmās kļūdas K1–K6 ir tādas pašas. Pārbaudīts ar imitētiem kadriem un imitētu kameru.

### Pievienots

- [`app/src/engine/`](app/src/engine/README.md): dzinējs saņem kadru un atdod trāpījumu, trases punktu vai neko.
- Tests `dzinejs.cjs`: 25 fiksētas kadru virknes un ar 0.18.0 kodu ierakstīts notikumu saraksts.
- [Produkts](docs/DRYRAY_PRODUKTS.md), [plāns](docs/DRYRAY_PLANS.md), posmu uzdevumi un maketi.

### Mainīts

- `shooter.js` vairs tikai patērē dzinēja notikumus; auto kalibrācija fonu atiestata ar dzinēja metodi.
- Agrākais plāns, nākamais uzdevums, kontu un piekļuves koncepcija pārvietoti uz [arhīvu](docs/arhivs/).

## [0.18.0] – 2026-12-23

Produkta platforma: kopēja navigācija, kontu saskarne un juridisko dokumentu projekti. Trāpījumu uztveršana un aparatūras vadība nav mainīta. Pārbaudīts ar imitētu kameru un pārlūka emulāciju.

### Pievienots

- BOOT animācija ar oriģinālo logotipu (ap 3 s), izlaižama, ar samazinātas kustības režīmu.
- Kopēja augšējā josla (logotips, LV/EN, profils, pieteikšanās, izvēlne), sānu izvēlne un kājene.
- Lapas: Demonstrācija, Lietotāja instrukcija, Par DRYRAY, Atbalsts, Privātuma politika (projekts), Lietošanas noteikumi (projekts).
- Kontu saskarne: pieteikšanās, reģistrācija, paroles atjaunošana, konts, privātuma iestatījumi, piekļuves statuss. Kontu pakalpojuma vēl nav.
- Vietējo datu lejupielāde un dzēšana.
- Dokumenti: [platforma](docs/DRYRAY_PLATFORMA.md), [konti](docs/arhivs/DRYRAY_KONTI.md), [piekļuve](docs/arhivs/DRYRAY_PIEKLUVE.md), [juridiskie](docs/DRYRAY_JURIDISKIE.md).
- Testu grupas `platforma.cjs`, arī astoņos ekrāna izmēros.

### Mainīts

- Sākumā redzams tikai sešstūru gredzens; iestatījumu panelis neatveras pats.
- Izglītības sadaļa izņemta no navigācijas (tiešā adrese `#/izglitiba`), augšējās režīmu pogas noņemtas.
- Pogām ar caurspīdīgu fonu uzvedne vairs neveido baltu laukumu.

## [0.17.0] – 2026-12-23

Skolotāja vide: aktivitāšu bibliotēka un redaktors. Treniņa funkcijas un trāpījumu uztveršana nav mainītas. Pārbaudīts tikai pārlūkā ar ierīču emulāciju.

### Pievienots

- **Bibliotēka** izglītības režīmā: savas aktivitātes un seši esošie uzdevumi kā demonstrācijas aktivitātes. Meklēšana bez garumzīmēm, kategorijas (arī savas) un grūtības pakāpes.
- **Redaktors:** nosaukums, apraksts, kategorija, grūtība, laiks 5–600 s vai bez tā, 1–20 uzdevumi grupai, jautājumi ar 2–4 atbildēm un paskaidrojumu. Jautājumus var pārkārtot, dublēt, dzēst un ielīmēt vairākus uzreiz.
- Aktivitāšu dublēšana, dzēšana ar apstiprinājumu un brīdinājums par nesaglabātām izmaiņām.
- **Imports un eksports** `.dryray.json` failā; jautājumus importē arī no `.csv` un `.txt`, tostarp Excel Windows-1257 kodējumā. Imports nekad nepārraksta esošo.

### Mainīts

- Šūnas „Savi jautājumi” vietā ir „Bibliotēka”. Versijā 0.16.0 ierakstītie jautājumi pirmajā palaišanā kļūst par aktivitāti „Mani jautājumi”.

## Bez versijas – 2026-12-22

- [Publiskā izstrādes demonstrācija](docs/DRYRAY_DEMONSTRACIJA.md) GitHub Pages ar imitētu kameru un šāvieniem. To automātiski publicē no `main`. Programma `app/` nav mainīta.

## [0.16.0] – 2026-12-22

Izglītības režīms, kas strādā bez lāzera, kameras un interneta. Treniņa funkcijas un trāpījumu uztveršana nav mainītas. Pārbaudīts tikai pārlūkā ar skārienekrāna emulāciju un imitētu kameru.

### Pievienots

- Režīmu izvēle **Treniņš / Izglītība** sākuma ekrānā. Pēdējā izvēle saglabājas.
- Seši uzdevumi, katrs trijos līmeņos: Izrēķini un trāpi, Koordinātas, Vidējais un izkliede, Reakcijas laiks, Atbilžu lauki, Secība. Sīkāk: [izglītības režīms](docs/DRYRAY_IZGLITIBA.md).
- 1–4 grupas pēc kārtas, 3, 5 vai 10 uzdevumi katrai, laiks izslēgts, 30 s vai 60 s.
- Padoms, otrs mēģinājums, paskaidrojums pēc katras atbildes un kopsavilkums ar to, ko atkārtot.
- 36 gatavi jautājumi un skolotāja jautājumi no teksta vai faila.
- Vadība ar pieskārienu, peli un tastatūru; pilnekrāns; lielāks teksts 4K tāfelēm.
- `npm run tikls`: izglītības režīmu var atvērt planšetē, telefonā vai tāfeles pārlūkā tajā pašā Wi-Fi. Parastā palaišana joprojām ir redzama tikai šajā datorā.
- [Autortiesību paziņojums](AUTORTIESIBAS.md), redzams arī sākuma ekrānā.
- Testu grupas `izglitiba.cjs`.

### Mainīts

- Parastā tekstā nosaukums visur ir **DRYRAY**, arī lapas virsrakstā un uz drukātajiem mērķiem. Logotipi nav mainīti.
- OpenCV.js ielādē tikai treniņam.
- Versija sākuma ekrānā ir apakšējā rindā blakus autortiesībām.

### Zināms, nav labots

- Trāpījumu reģistrācijas kļūdas K1–K6 un fiziskā aprīkojuma jautājumi: [saraksts](docs/DRYRAY_NEATRISINATIE.md). Fiziskā simulatora gatavība nav apstiprināta.
- Izglītības režīms vēl nav izmēģināts ar īstu tāfeli, planšeti, telefonu vai skolēniem.

## [0.15.0] – 2026-12-22

Stabilitāte, pieejamība un dokumentācija. Apstiprinātais 0.14.0 dizains un trāpījumu uztveršana nav mainīti. Pārbaudīts tikai ar imitētu kameru.

### Pievienots

- Visas saskarnes pārbaudes ar vienu komandu (`npm test` mapē `tests/audits`) un automātiski GitHub Actions.
- Lietotāja instrukcija [latviski](docs/LIETOTAJA_INSTRUKCIJA.md) un [angliski](docs/USER_GUIDE.md).
- [Licenču pārskats](docs/DRYRAY_LICENCES.md), [bezsaistes izvērtējums](docs/DRYRAY_BEZSAISTE.md) un [izglītības režīma koncepcija](docs/DRYRAY_IZGLITIBA.md).
- Ekrāns treniņa laikā nenodziest, ja pārlūks to atļauj.
- Poga „Mēģināt vēlreiz”, ja mērķu atpazīšana neielādējas.

### Mainīts

- Pārlūka „Atpakaļ” ved uz izvēlni, nevis ārā no programmas. Sērijas laikā programma pārjautā; tāpat, pārlādējot lapu.
- Paslēptā logā sērija apstājas pauzē, jo pārlūks tad kadrus neapstrādā un šāvieni pazustu.
- Telefonā bez izvēlētas kameras lieto aizmugurējo.
- Fokuss seko ekrānam, Esc aizver loga iestatījumus, augstā kontrasta režīmā pogām ir malas.
- `START_WINDOWS.bat` atver `localhost`, tāpat kā instrukcijās. Kas agrāk lietoja `127.0.0.1`, tam iestatījumi vienreiz jāizvēlas no jauna.

### Labots

- Bez interneta programma rādīja „Mērķis nav atrasts”; tagad tā nosauc īsto iemeslu.
- Manuālās noteikšanas teksts nepateica, ka jāatzīmē kodu ārējie stūri.
- Nedrošā adresē (piemēram, datora IP telefonā) paziņojums vainoja kameru, nevis adresi.
- Neizdevusies iestatījumu saglabāšana un neparedzētas kļūdas tagad ir redzamas ekrānā.
- Paziņojumi redzami arī pilnekrānā.
- Atgriežoties izvēlnē, kamēr meklē kameras, treniņš vairs neatveras pats.
- 320 px platā ekrānā nekas neiziet ārpus malas.

### Zināms, nav labots

- Trāpījumu reģistrācijas kļūdas K1–K6 un fiziskā aprīkojuma jautājumi: [saraksts](docs/DRYRAY_NEATRISINATIE.md).

## [0.14.0] – 2026-12-22

Jauna saskarne. Pārbaudīts tikai programmatūrā ar imitētu kameru. Trāpījumu uztveršana nav mainīta: salīdzinošie testi dod tos pašus rezultātus kā 0.13.0.

### Pievienots

- Vienota [dizaina koncepcija](docs/DRYRAY_DIZAINS.md) no D3 un V5.
- Dalībnieku vārdi (nav obligāti, glabājas tikai šajā pārlūkā).
- Vidējais rezultāts, vieta katram sērijas šāvienam un kopējais laiks.
- Apstiprinājums, pirms pazūd notiekošas sērijas rezultāti.
- Īslaicīgi paziņojumi un kopējais statuss ar skaitu, piemēram, „Gatavi 2 no 4”.
- Paziņojums, ja programma neielādējas.
- [Neatrisināto jautājumu saraksts](docs/DRYRAY_NEATRISINATIE.md).

### Mainīts

- Sākuma ekrāns: sešas vienādas šūnas ap DR zīmi, iestatījumi panelī blakus, nevis uznirstošos lodziņos.
- Dalībnieku logi: sava krāsa, statuss galvenē, lieli punkti. Vienam dalībniekam ir viena vadības rinda.
- Iestatījumi ir četrās cilnēs blakus kameras attēlam. IR kanāls redzams tikai IR kamerai.
- „Sākt” ir zaļš; sarkans paliek zīmolam un apturēšanai.
- Nosaukumi: „Šāvējs” ir „Dalībnieks”, „Ieroči” ir „Tests”, „Novirzes” ir „Kustības līnijas”.
- Visi LV/EN teksti ir vienā vārdnīcā. Arī mērķu drukas lapa ir abās valodās.
- Fonti ir projektā, nevis Google serverī.
- Mērķu lapā vairs nav tukšā „Brenda logo” rāmja. Kodi, gredzeni un izmēri nav mainīti, tāpēc izdrukātie mērķi der.

### Labots

- Sākot nākamo treniņu, kamēr kameras ieslēdzas, vairs neredz iepriekšējā treniņa logus ar „Gatavs” un aktīvu „Sākt”.
- Bez atrasta mērķa vairs netiek rādīts „Gatavs”.
- Aizejot no treniņa sērijas laikā, rezultāti vairs nepazūd bez brīdinājuma.

### Zināms, nav labots

- Trāpījumu reģistrācijas kļūdas K1–K6.

## [0.13.0] – 2026-12-22

Pārbaudīts tikai programmatūrā ar imitētu kameru. Trāpījumu detekcija nav mainīta.

### Pievienots

- Pauze katram šāvējam un visiem, arī ar taustiņu P. Pauzes laiks netiek skaitīts (R8).
- Iestatījumu saglabāšana pārlūkā un poga „Atjaunot noklusējumu” (R6).
- Poga „Atjaunot kameru”; atvienota kamera sēriju nopauzē, nevis pazaudē.
- Versijas numurs programmā un vienota numerācija.

### Labots

- Bez kameras vairs netiek rādīts „Gatavs”; paziņojums pasaka iemeslu un nākamo soli (K7).
- 4 šāvēji ar 3 kamerām lieto visas trīs; vairākas kameras atver katra savu ierīci (K8, K9).
- Pēc atskaites atcelšanas vairs neskan signāli (K10).
- Atstarpe uz fokusētas pogas nospiež pogu, nevis sāk treniņu; Ctrl+R vairs neaiztiek programmu (K11).
- Ātri atgriežoties izvēlnē, kamera izslēdzas (K12).
- Skaitītājs „0 / 0”, liekā rezultātu tabulas pārbūve, servera apstāšanās uz nederīgas adreses (K13–K15).
- EN režīmā nav latviešu tekstu (K16).
- Tukšs vai nederīgs šāvienu skaits tiek noraidīts; atļauts 1–100.
- Punkti redzami ar 4 šāvējiem 1920 × 1080, 1366 × 768, 820 × 1180 un telefonā; garumzīmes netiek nogrieztas; „Pabeigts” nav zem pilnekrāna pogas (R1–R4).

### Zināms, nav labots

- Trāpījumu reģistrācijas kļūdas K1–K6. Skat. [neatrisināto jautājumu sarakstu](docs/DRYRAY_NEATRISINATIE.md).

## Audits – 2026-12-22

- Saglabātas visas arhīvā atrastās versijas, logotipi un dizaina maketi.
- Pievienota dokumentācija, ekrānuzņēmumi un testi ar imitētu kameru.

## 0.1.0–0.12.0 – 2025-11-02 līdz 2026-06-15

Versijas pirms Git vēstures (P0–D3). Saraksts ir [versiju vēsturē](docs/DRYRAY_VERSIJAS.md).
