# DRYRAY progress un plāns

Veidots no data.json ar `node progress/check.cjs`; nelabot ar roku. Atjaunots 2027-01-02T18:49:14Z.

Publiskā vide: 0.49.3 (īsta kamera; pārbaudīta tikai ar imitētu). Testa vide: 0.93.0 (0.93.0 jaunais ADMIN un „bez pieslēgšanās viss slēgts”; gaida tavu pārbaudi (AP-221–AP-225)). Izvietošanā: nekas.

## Progress pēc prasību skaita

- Uzbūvēts: 131/154 (85%), kods vai darbs ir gatavs
- Automātiski pārbaudīts: 122/144 (85%), ar imitētu kameru
- Testa vidē: 109/135 (81%), ir vai ir bijis testa vidē
- Praktiski aprobēts: 9/142 (6%), Jānis, ar īstām ierīcēm
- Publicēts: 32/141 (23%), programma izvietota publiskajā vidē

Atliktās un atceltās prasības, kā arī neattiecināmās, netiek skaitītas. Tas nav darba stundu vai termiņa mērs.

## Gaida Jāņa lēmumu

- L1 · Cenas, licences veids, juridiskā persona un rekvizīti · prioritāte zema · nebloķē · apzināti atlikts · Vajag pirms pārdošanas (10. un 12. posms) · Licenču veidi un termiņi vajadzīgi pirms 10. posma pabeigšanas; cenas un juridiskā persona pirms pārdošanas
- L24 · Vai pamatkursa astoņu nodarbību teksti der? · prioritāte vidēja · nebloķē · Plāns prasa tekstus atzīmēt kā melnrakstu, līdz tu tos apstiprini · Līdz tam kursā redzama norāde „Melnraksts”; izstrādi neaptur

## Lēmumu vēsture

- L2 · 2026-12-28 · Vai publisko vidi darbināt ar īstu kameru? · atbilde: Jā, darbināt pa īstam. Izpildīts: 0.49.3
- L3 · 2026-12-28 · Praktiskā pārbaude ar īstu aprīkojumu · atbilde: Jau notiek; vēl nav global shutter kameras un IR lāzera
- L4 · 2026-12-28 · Google pieslēgšanās klienta izveide · atbilde: Izveidošu pēc pašreizējām izmaiņām, kad būs gatavs
- L5 · 2026-12-28 · Balss komandas · atbilde: Ieviesīsim
- L6 · 2026-12-28 · Kameras attēla spoguļošana · atbilde: Ieviest
- L7 · 2026-12-28 · Izglītības sadaļa · atbilde: Neturpinām, paliek arhīvā
- L8 · 2026-12-28 · Vai likt 0.55.0 testa vidē? · atbilde: Liec iekšā 0.55.0
- L9 · 2026-12-28 · Vai likt testa vidē visas gaidošās versijas? · atbilde: Liec visas
- L10 · 2026-12-28 · Kur GitHub glabāt aprobācijas komentārus un attēlus? · atbilde: Atsevišķā privātā repozitorijā
- L11 · 2026-12-29 · Vai ar nākamo testa versiju veco progresa lapas adresi pāradresēt uz DRYRAY CONTROL? · atbilde: Jā, ar nākamo testa versiju
- L12 · 2026-12-29 · Vai turpmāk pietiek ar aprobācijas uzskaiti CONTROL panelī, bez atsevišķa dokumenta katrai versijai? · atbilde: Pietiek ar CONTROL
- L13 · 2026-12-29 · Vai esošajiem vingrinājumiem jābūt pieejamiem arī vadītāja nodarbībā (F04)? · atbilde: Jā, pēc 0.72.0. Vispirms F01–F10 labojumi, tad vingrinājumi nodarbībās kā atsevišķs solis
- L14 · 2026-12-29 · Vai saglabāt DRYRAY nosaukumu, logo un saukli? · atbilde: Jā: paliek DRYRAY, esošais logo un sauklis «Taktiskā treniņu sistēma»
- L15 · 2026-12-29 · Vai atcelt NA12 (nodarbību audio un video dokumentēšana)? · atbilde: Neatcelt, pārcelt uz P4. Pirms izstrādes atsevišķi izvērtēt privātumu un datu aizsardzību; līdz tam video neieraksta un serverī neglabā
- L16 · 2026-12-30 · Vai DRYRAY 1.0 prasa arī 10.–13. posmu pilnā apjomā un izturētas fiziskās pārbaudes? · atbilde: Jā: līdz 1.0 jāizpilda viss sākotnējais 13 posmu plāns, ieskaitot vajadzīgās praktiskās pārbaudes
- L17 · 2026-12-30 · Vai 1.0 pietiek ar 13. posma uzdevumā rakstīto, bez NA17–NA23? · atbilde: NA17–NA23 paliek pēc 1.0, ja tās nav sākotnējā 13 posmu plāna obligātās prasības. Pārbaudīts pret plānu un 13. posma uzdevumu: nav; obligāts paliek 13-01
- L18 · 2026-12-30 · Vai pēc 1.0 atstāt citas projektora spēles (05-08) un IP kameras (06-05), bet darbu bez interneta (03-14) iekļaut 1.0? · atbilde: Citas projektora spēles (05-08) un IP kameras (06-05) paliek pēc 1.0. Bezsaistes vietu 1.0 plānā precizēt, nemainot iepriekšējos lēmumus: 03-14 ir 1.0, bet pēc tiešsaistes funkcijām
- L19 · 2026-12-30 · Kur glabāt neatkarīgu rezerves kopiju abiem repozitorijiem? · atbilde: Jānis glabās kopijas savā datorā vai ārējā diskā pēc sagatavotas kārtības (docs/SAKT_SEIT.md, 8. sadaļa); jaunus maksas pakalpojumus neveido. Izpildīts: pirmās kopijas izveidotas un pārbaudītas 30.12. plkst. 23.41
- L20 · 2026-12-30 · Kur un kā notiek aprobācija? · atbilde: Esošajā testa vidē, bez jaunas vides vai adreses: slēdzis «Aprobācija» augšējā joslā datorā, planšetē un telefonā, sakļaujams panelis, lietošana un aprobācija vienlaikus. Dati vienā privātajā glabātuvē kopā ar CONTROL; testa frāze viena pati nedod tiesības mainīt rezultātus. Publiskajā vidē slēdža nav (K-19)
- L21 · 2026-12-30 · Kad un kā apvienot visus izstrādes zarus? · atbilde: Pēc P16–P25 tā ir galvenā prioritāte: pārbaudītais un saderīgais vienā testa versijā, neko nezaudējot un nedublējot. Vēsturiskos zarus nedzēst; jaunam zaram vajag mērķi un integrācijas plānu (K-20)
- L22 · 2026-12-30 · Vai izstrāde apstājas, kamēr notiek aprobācija? · atbilde: Nē. 13 posmu plānu turpina daļās, kas nav atkarīgas no neatrisinātiem rezultātiem. Rezultāti paliek saistīti ar pārbaudīto versiju; atkārto tikai izmaiņu skartās pārbaudes; aktīvu aprobācijas sesiju atjauninājums nepārtrauc bez brīdinājuma
- L23 · 2026-12-30 · Kā versijas nonāk publiskajā vidē? · atbilde: Pakāpeniski, esošajā adresē: tikai stabilas, pārbaudītas versijas pēc tava apstiprinājuma un pilnām pārbaudēm. Zīmolu un dizainu nemaina
- L25 · 2026-12-31 · Cik lāzera trāpījumu vajag vadības lapas pogai? · atbilde: Divi trāpījumi; iestatījumos var izvēlēties arī vienu
- L26 · 2026-12-31 · Kā atšķirt lapas ar vienu numuru? · atbilde: Kodi pēc lapas veida, nevis zīmējuma lasīšana
- L27 · 2026-12-31 · Vai likt testa vidē 0.81.1 un 0.82.0? · atbilde: Jā abām; ja pārbaude neiziet, salabo, atkārto to daļu un liec iekšā
- L28 · 2027-01-01 · Kā lietotājs reģistrējas un pieslēdzas? · atbilde: Tikai ar Google kontu. Cita veida reģistrācija nākamajās versijās
- L29 · 2027-01-01 · Kur glabājas lietotāja dati? · atbilde: Lietotāja paša Google Drive
- L30 · 2027-01-01 · Cik bezmaksas izmēģinājumu, un kas notiek ar datiem? · atbilde: Divi. Izmēģinājumos iegūtie dati saglabājas arī pēc izmēģinājumu beigām
- L31 · 2027-01-01 · Kā izsniedz licences? · atbilde: Manuāli. Īpašnieka panelī licenču kodi, atlaides un bezmaksas licences. Automatizēta pārdošana nākamajās versijās
- L32 · 2027-01-01 · Vai bezsaistes licences apliecība ir 1.0? · atbilde: Jā, uz 30 dienām
- L33 · 2027-01-01 · Vai Arduino un citi ārējie mērķi ir 1.0? · atbilde: Nē, pēc 1.0. Pārējās apstiprinātās prasības paliek spēkā; 1.0 mērķis ap janvāra vidu, neizlaižot pārbaudes
- L34 · 2027-01-01 · Kā darbu dala divi Claude konti? · atbilde: Jāņa konts: 04. un 10. posms, koordinēšana un integrācija. Outland konts: 07. posms un Studio konfigurācijas abos režīmos. Viena dokumentācija un viens CONTROL. Precizēts 01.01. vakarā: versijas testa vidē drīkst likt arī Outland konts, kā līdz šim
- L35 · 2027-01-01 · Vai organizāciju vietas (viena licence vairākiem vadītājiem) vajag jau 1.0? · atbilde: Katram vadītājam šobrīd sava licence; viena licence vairākiem pēc 1.0
- L36 · 2027-01-01 · Vai automātiskajai mērķa atrašanai jāstrādā bez interneta jau 1.0? · atbilde: Jā, un principā visam jāstrādā bez interneta, arī lāzera uztveršanai
- L37 · 2027-01-01 · Kur glabāt vadītāja nodarbību datus ar dalībnieku vārdiem? · atbilde: Google Drive sinhronizācija starp ierīcēm, kā RouteMaster. Tā ir 1.0 kārtība; vēlāk izvērtēsi, kā darīt pareizāk
- L38 · 2027-01-01 · Kurš konts dara vēl nesadalītos 1.0 darbus? · atbilde: Apstiprināts: trases Outland kontam pēc Studio, pārējo sadala Jāņa konts
- L39 · 2027-01-01 · Vai Studio drīkst mainīt sagatavošanas skatu, kamēr tu to aprobē? · atbilde: Drīkst, jo vēl nav aprobēts
- L40 · 2027-01-02 · Kur glabāt centrālos produkta datus (konti, licences)? · atbilde: Cloudflare D1; atbild Jāņa konts
- L43 · 2027-01-02 · Vai būvēt punktus pa zonām brīvajā treniņā un mērķu kodus 13.–48.? · atbilde: Abus
- L47 · 2027-01-02 · CADET.LV Accounts & Licensing Standard V1.0 · atbilde: Apstiprināts ar jaunākajiem lēmumiem; docs/CADET-ACCOUNTS-LICENSING-STANDARD.md
- L48 · 2027-01-02 · Vai DRYRAY esošajiem lietotājiem vajag pārejas periodu, kad licences kontroli ieslēgs publiski? · atbilde: Pārejas perioda nav; testa dati dzēsti, sāk no nulles (Jānis)
- L49 · 2027-01-02 · CADET.LV Accounts & Licensing Standard V1.1 · atbilde: Saglabāts docs/CADET-ACCOUNTS-LICENSING-STANDARD.md (SHA-256 7ba8a9d96c34b3179a3e9d1949fc0304cbb054a58171eceb5b695a327f0fad26)
- L50 · 2027-01-02 · Kā neļaut atkārtot izmēģinājumus ar jauniem kontiem un jaukt vēsturi starp kontiem? · atbilde: Rezultāti piesaistīti konta ID un citam kontam neredzami; Drive kopija un eksports tikai tajā pašā kontā; bez licences vēsturi neglabā; pārlūkā ierīces atzīme, izmēģinājumus skaita arī ierīcei. Uzbūve zarā i44km8, vēl nav testa vidē
- L54 · 2027-01-02 · Vai likt kvalitātes labojumus (B-15 līdz B-20) testa vidē? · atbilde: Jā, kopā ar 0.92.0: Jāņa konts abus darbus apvieno, izpilda pilno pārbaužu komplektu un izvieto vienā versijā (izvēlēts lēmuma kartītē 02.01. 18:07)
- L41 · 2027-01-01 · Vai dalībnieku dati Google Drive jāšifrē? · atbilde: Jā, ar atsevišķu paroli, līdzīgi kā RouteMaster; papildina L37
- L42 · 2027-01-02 · Kur glabāt licences, lietotāju reģistru un statistiku? · atbilde: Cloudflare Workers + D1 esošajā 5 USD abonementā, ne Google tabulā vai Supabase
- L44 · 2027-01-02 · Vai beta testētāju programma ar obligātām anketām ir 1.0? · atbilde: Jā, iekļaut DRYRAY 1.0 apjomā
- L45 · 2027-01-02 · Kam piesaistīt licences un izmēģinājumus? · atbilde: Iekšējam DRYRAY lietotāja ID, ne Google ID vai e-pastam; kontus neapvieno tikai pēc e-pasta
- L46 · 2027-01-02 · Google konta, licenču un ADMIN integrācija pēc 0.87.0 · atbilde: Viens konta ceļš no sākuma ekrāna; piekļuves kontroli ieslēdz pēc sekmīgām pārbaudēm
- L51 · 2027-01-02 · CADET.LV Accounts & Licensing Standard V1.2 · atbilde: „1.2 paņem lai vienoti”; aizstāj V1.1 (L49), DRYRAY uzvedību nemaina
- L52 · 2027-01-02 · Kur atrodas DRYRAY ADMIN? · atbilde: Atsevišķā Worker ar savu adresi, aiz Cloudflare Access ar politiku CADET ADMIN MFA; tikai testa vidē
- L53 · 2027-01-02 · BOOT, sākuma ekrāns un „Mans konts” · atbilde: Pēc apstiprinātajiem maketiem (docs/dizaina-atsauces) un V1.2; aizstāj agrāko konta lapu
- L55 · 2027-01-02 · Vai 1.0 apjomu samazināt, pārceļot četrus darbus uz laiku pēc 1.0? · atbilde: Atstāt pilnu apjomu (kartīte 02.01. 18:46). Tavi vārdi 02.01.: „Saglabāt visu iepriekš apstiprināto DRYRAY 1.0 apjomu. Prasības nesamazināt. Ja nepieciešams, pārskatīt publicēšanas termiņu, nevis produkta funkcionalitāti.”
- L56 · 2027-01-02 · Vai drīkst labot uztveršanas defektus (11-03 līdz 11-08, K19)? · atbilde: Nē, kamēr nav atsevišķa „jā”. Tavi vārdi: „Es praktiskajā aprobācijā neesmu konstatējis minētos uztveršanas defektus. […] Bez mana atsevišķa apstiprinājuma uztveršanas sistēmu nemaini. Neatzīmē teorētiski identificētu problēmu kā praktiski apstiprinātu defektu.”
- L57 · 2027-01-02 · Apstiprināt jauno DRYRAY ADMIN maketu būvēšanai? · atbilde: Apstiprinu, būvē. Testa vidē tikai ar atsevišķu „jā”
- L58 · 2027-01-02 · Vai likt testa vidē aizslēgšanu bez pieslēgšanās? · atbilde: „Likt iekšā ar ADMIN”
- L59 · 2027-01-02 · Kas 1.0 ir šāviena animācijā (02-05)? · atbilde: Atskaņošanai divi veidi: „Šāviena brīdis” (pašreizējais) un „Šāviena laika josla”; telefonā pogas lejā un zema kājene. Ceļš līdz šāvienam nav 1.0: nākotnē atsevišķs IR lāzers, žiroskops vai līdzīgs sensors, cita ražotāja ierīce (Mantix) vai mēlītes sensors. Tavi vārdi: „līdz 1.0 tas netiek ieviests”
- L60 · 2027-01-02 · Kā nodarbībā nodala uzdevumu un vingrinājumu (09-02)? · atbilde: Divas skaidri nosauktas izvēles: „Vingrinājums” (viens, kā tagad) un „Uzdevums” (vairāki vingrinājumi pēc kārtas). Uzdevumā katrs dalībnieks iet savā tempā, logi pārslēdzas automātiski, mērķis ekrānā ir svarīgākais. Rezultātu ekrānu tikai papildina: pozīcijas un tie, kas gatavojas, paliek. Vietas ir arī dueļos, pēc precizitātes, laika un citiem datiem

## Gaida uz testa vidi

Pašlaik nekas.

## Izvietotie no rindas

- 0.61.0 · Apvienotā testa versija · 0.55.1, 0.56.0, 0.57.0, 0.58.0, 0.60.0 un, ja paspēj, 0.59.0 vienā versijā
- 0.55.1 · Spoguļattēls kameras skatā · Kameras attēlu var apgriezt pa kreisi un pa labi
- 0.56.0 · Līdz 12 mērķiem vienai personai · Vairākas kameras un līdz 12 mērķiem individuālajā režīmā
- 0.57.0 · Vingrinājumi, dueļi, mērķu bibliotēka · Jaunajā dizainā
- 0.58.0 · «?» skaidrojumi pie izvēlēm · Īsi paskaidrojumi visā rīkā
- 0.59.0 · Projektora mērķis · Duelējošais koks jaunā logā
- 0.60.0 · Studio mērķu sagatavošanas rīks · Mērķi un daudzums, bibliotēkas druka, 48 stūru kodi
- 0.62.0 · Kameras lielajā logā un paneļu platums · Lielais laukums sadalās pa kamerām, vienu var parādīt pa visu; maināms sānu paneļa platums; salabota vecās kameras rinda
- 0.75.0 · Progresa līkne un Studio scenāriju savietojamība · Viena vingrinājuma līkne ar rekordu, sērijas un šāvieni šonedēļ, nedēļas pēc kārtas; Studio vingrinājumu un dueļu scenāriji der arī vadītāja nodarbībai
- 0.76.0 · Dienas izaicinājums un pamatkurss · Katru dienu viens uzdevums ar vienu ieskaitītu sēriju un salīdzinājumu ar agrākajiem; astoņu nodarbību kurss ar saglabātu progresu
- 0.77.0 · Rezultātu pārskats PDF failā · Poga „Saglabāt PDF” sadaļās „Rezultāti” un „Mans progress”; versijā ir arī 0.74.1, 0.75.0 un 0.76.0
- 0.81.0 · Kopīgā versija ar visiem 31.12. labojumiem un balss komandām · Pilns rezultāts pēc katra vingrinājuma (B-10), vadības lapas pogas un lodziņš (B-11), katram vingrinājumam savs mērķis (B-12), redzami rokturi (06-23), balss: programma saka un dzird „Uguni!” un „Stop!” (K-10); vadības lapas uzraksti, sarkanā maska un atskaite (06-24), lapu attēli sarakstā, brīdinājumu kartītes
- 0.82.0 · Labojumi pēc 0.81.0, balss, jauktie vingrinājumi · Robežas līnijas, brīdinājumi, mērķa meklēšana, vairāki mērķi, vadības lapa visos vingrinājumos, 2 vai 1 trāpījums, lapas veida kods; Savi vārdi un sava balss (K-21), jauktie vingrinājumi Studio (07-13), vadības lapas iekrāsojums un punktu izmērs (06-26)
- 0.83.0 · Studio: scenāriji nodarbībā, iestatījumi, profili, jauktie vadītājam · Scenārija atvēršana sagatavošanā, izmēģināšana bez saglabāšanas, scenārijs rezultātos, loga un kopīgie iestatījumi, iestatījumu profili, jauktie vingrinājumi vadītāja nodarbībā
- 0.84.0 · Google sinhronizācija, dalībnieku datu parole, darbs bez interneta, 2 izmēģinājumi · Pieteikšanās ar Google un sinhronizācija ar tavu Drive; dalībnieku dati šifrēti ar atsevišķu paroli; lapa atveras bez interneta; ielādes teksts labots
- 0.86.0 · Trases ar stacijām un Studio jauninājumi · Trases (06-03); izmēģināšana bez saglabāšanas nodarbībā; zonu punkti brīvajā treniņā (07-08); kodi 13.–48. (07-07)
- 0.85.0 · Licences (Cloudflare D1), DRYRAY ADMIN, beta testētāji · API Worker testa videi, aktivizācijas kodi, lietotāju reģistrs, beta statuss un licence, lietojuma statistika
- 0.87.0 · Beta testētāju anketas un ADMIN sadaļa „Beta testētāji” · Programmas nosacījumi, anketas ar veidotāju, testētāju saraksts, kopsavilkums, CSV, licences apturēšana un pārveidošana
- 0.88.0 · Konta, licenču un ADMIN integrācija · Iekšējais lietotāja ID (migrācija 0003), licences kontrole testa vidē, konta ceļš sākuma ekrānā, DRYRAY ADMIN četrās sadaļās
- 0.89.0 · Viena pilna licence un regulējami izmēģinājumi · Viena licence ar trīs termiņa veidiem, piešķiršana pēc e-pasta, izmēģinājumu noteikumi ADMIN panelī (migrācija 0004); testa servera vecie dati dzēsti (migrācija 0005, L48)
- 0.90.0 · Sākuma ekrāns ar pieslēgšanos, izmēģinājumu aizsardzība, vides žetons · Viss sākas ar pieslēgšanos un augšējo galveni; izmēģinājumus skaita arī pārlūka ierīcei; vēsture piesaistīta kontam un bez licences netiek glabāta; vides žetons pie logotipa
- 0.91.0 · DRYRAY ADMIN savā adresē aiz Cloudflare Access · Atsevišķs Worker dryray-admin-test; serveris pārbauda Access identitāti un īpašnieka tiesības; parastie lietotāji neskarti
- 0.92.0 · BOOT, sākuma ekrāns un „Mans konts” pēc apstiprinātajiem maketiem · Divas sākuma kartītes; „Mans konts” ar piecām sadaļām; licences, izmēģinājumu, beta, bezsaistes un Drive stāvokļi; BOOT bez žetona. Vēl nav demonstrācija (S11) un atsevišķa vides beta piekļuve (S12)
- 0.93.0 · Jaunais DRYRAY ADMIN un „bez pieslēgšanās viss slēgts” (B-26) · Septiņas sadaļas, pārskats ar īstiem datiem, darbību žurnāls, ADMIN sesijas ar anulēšanu (migrācija 0007). Rezerves kopiju vēl nav

## Paralēlie darbi

- W37 · Aprobācijas secība un darbu sadalījums pēc 0.92.0 · Soļi, ko var pārbaudīt tagad, un soļi, kas gaida; darbs abiem kontiem bez kopīgiem failiem · posms 11 · Claude (Outland konts) · zars claude/project-thread-huyjps · versija – · sākts 2027-01-02T16:51:31Z · pēdējā darbība 2027-01-02T18:49:14Z · Uzbūvēts · 09-02 un 02-05: saturs noteikts (L59, L60), izstrādes sākšana gaida īpašnieka „jā” · jāturpina no: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-huyjps/docs/nodosana/PARALELA_IZSTRADE.md
- W36 · Gatavības audits pirms 1.0 · Faktiskais progress, publicēšanas gatavība, S01–S18, noslēguma plāns P0–P3 un aprobācijas prioritātes · posms 11 · Claude (Outland konts) · zars claude/project-thread-huyjps · versija – · sākts 2027-01-02T16:25:46Z · pēdējā darbība 2027-01-02T16:46:49Z · Uzbūvēts · jāturpina no: Plāns: docs/nodosana/PLANS_1_0.md; aprobācija: docs/nodosana/APROBACIJAS_PLANS.md; S01–S18: docs/HANDOFF.md (zars huyjps)
- W35 · Kvalitātes pārbaude pirms 1.0 · Dalībnieku dati, administratīvie ekrāni, dokumentācija un atlikušās aprobācijas saraksts · posms 11 · Claude (Outland konts) · zars claude/project-thread-n9j6ui · versija – · sākts 2027-01-02T15:50:00Z · pēdējā darbība 2027-01-02T16:07:27Z · Uzbūvēts · jāturpina no: Viss ir testa vidē 0.92.0
- W34 · Pārējie 1.0 darbi · Darbs bez interneta, trāpījumi telefonā, uztveršanas kļūdas, nodarbības, publicēšana · posms 11 · Claude (Jāņa konts) · zars  · versija – · sākts  · pēdējā darbība 2027-01-01T19:53:58Z · Plānots · Gaida tavu uzdevumu; uztveršanas izmaiņām vajag tavu „jā” un pārbaudi ar īstu aprīkojumu · jāturpina no: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/nodosana/PARALELA_IZSTRADE.md 3. sadaļa
- W33 · Trases ar stacijām · 06-03 pēc Studio pabeigšanas · posms 06 · Claude (Outland konts) · zars claude/project-thread-p5tgyi · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.86.0 · sākts 2027-01-01T22:32:00Z · pēdējā darbība 2027-01-02T04:11:49Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi (AP-174 līdz AP-181); savienojums bez interneta gaida 03-14 · jāturpina no: docs/uzdevumi/06_trases.md zarā r9jpnf
- W32 · Darba plāns abiem kontiem · Kurš konts ko dara un kādā secībā; atbildes L35–L39 · posms K · Claude (Outland konts) · zars claude/project-thread-r9jpnf · versija – · sākts 2027-01-01 · pēdējā darbība 2027-01-01T19:53:58Z · Uzbūvēts · Gaida tavu apskati · jāturpina no: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/nodosana/PARALELA_IZSTRADE.md 3. sadaļa
- W31 · Dokumentācija abiem Claude kontiem · Lai otrs konts var pārņemt un neatkārto izdarīto · posms K · Claude (Outland konts) · zars claude/project-thread-7r5tql · versija – · sākts 2027-01-01 · pēdējā darbība 2027-01-01T19:00:31Z · Uzbūvēts · Gaida tavu apskati · jāturpina no: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/nodosana/PARALELA_IZSTRADE.md
- W30 · Licences un īpašnieka panelis · 10. posms · posms 10 · Claude (Jāņa konts) · zars claude/project-thread-i44km8 · versija 0.91.0 · sākts  · pēdējā darbība 2027-01-02T10:52:59Z · Izstrādē · Testa vidē 0.91.0, gatava 0.92.0; gaida aprobāciju ar īstu Google kontu. Līdz 1.0: 10-04 (S15), 10-12, 10-13, 10-14, 10-15, publiskais serveris · jāturpina no: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-i44km8/docs/HANDOFF.md
- W29 · Google pieslēgšanās, konti un Drive · 04. posms · posms 04 · Claude (Jāņa konts) · zars claude/project-thread-i44km8 · versija 0.84.0 · sākts 2027-01-01T20:47:14Z · pēdējā darbība 2027-01-02T00:38:31Z · Gaida Jāņa aprobāciju · Testa vidē 0.84.0; gaida tavu pārbaudi ar īstu Google kontu (AP-165–AP-169) · jāturpina no: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-i44km8/docs/HANDOFF.md
- W28 · DRYRAY Studio pabeigšana · 07. posms un konfigurāciju pārvaldība abos režīmos · posms 07 · Claude (Outland konts) · zars claude/project-thread-u4vne5 · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.86.0 · sākts 2027-01-01T19:57:00Z · pēdējā darbība 2027-01-02T04:11:49Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi (0.83.0 un 0.86.0 soļi) · jāturpina no: docs/uzdevumi/07_studio.md zarā r9jpnf, saraksts „Nav”
- W20 · 13 posmu plāna turpināšana · Izstrāde paralēli tavai aprobācijai · posms 09 · Claude · zars claude/project-thread-wquo68 · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.82.0 · sākts 2026-12-31 · pēdējā darbība 2026-12-31T15:02:32Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi · jāturpina no: docs/HANDOFF.md zarā r9jpnf
- W27 · Jauktie vingrinājumi Studio · Pats saliec vingrinājumu no daļām · posms 07 · Claude · zars claude/project-thread-heaw0a · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.82.0 · sākts 2026-12-31 · pēdējā darbība 2026-12-31T15:02:32Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi; vadītāja nodarbībā vēl nav · jāturpina no: docs/arhivs/HANDOFF_vesture_lidz_0.82.md zarā r9jpnf
- W26 · Balss apmācība un sava balss · Komandas jebkurā valodā un no attāluma · posms K · Claude · zars claude/project-thread-avn2w8 · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.82.0 · sākts 2026-12-31 · pēdējā darbība 2026-12-31T15:02:32Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi · jāturpina no: docs/arhivs/HANDOFF_vesture_lidz_0.82.md zarā r9jpnf
- W25 · Vadības lapa · Droša sākšana un apturēšana ar lāzeru · posms 06 · Claude · zars claude/project-thread-umzq6v · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.82.0 · sākts 2026-12-31 · pēdējā darbība 2026-12-31T15:02:32Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi · jāturpina no: docs/arhivs/HANDOFF_vesture_lidz_0.82.md zarā r9jpnf
- W24 · Pazudis mērķis un mērķa maiņa · Programma pati atrod nākamo mērķi · posms 06 · Claude · zars claude/project-thread-tdnnrq · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.82.0 · sākts 2026-12-31 · pēdējā darbība 2026-12-31T15:02:32Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi · jāturpina no: docs/arhivs/HANDOFF_vesture_lidz_0.82.md zarā r9jpnf
- W23 · Kameras un mērķa brīdinājumi · Saprotamas animētas kartītes · posms 06 · Claude · zars claude/project-thread-zsey8e · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.82.0 · sākts 2026-12-31 · pēdējā darbība 2026-12-31T15:02:32Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi · jāturpina no: docs/arhivs/HANDOFF_vesture_lidz_0.82.md zarā r9jpnf
- W22 · Katram vingrinājumam savs mērķis un lapas kods · Programma atšķir lapas · posms 06 · Claude · zars claude/project-thread-phb69s · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.82.0 · sākts 2026-12-31 · pēdējā darbība 2026-12-31T15:02:32Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi · jāturpina no: docs/arhivs/HANDOFF_vesture_lidz_0.82.md zarā r9jpnf
- W21 · Pilns rezultāts pēc katra vingrinājuma · Mērķis, atskaņošana un analīze visur · posms 05 · Claude · zars claude/project-thread-y45ebm · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.81.0 · sākts 2026-12-31 · pēdējā darbība 2026-12-31 · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi · jāturpina no: docs/arhivs/HANDOFF_vesture_lidz_0.82.md zarā r9jpnf
- W19 · Zaru konsolidācija vienā testa versijā · Visa gatavā funkcionalitāte vienuviet · posms K · Claude · zars claude/project-thread-r9jpnf · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.74.0 · sākts 2026-12-31 · pēdējā darbība 2026-12-30T23:56:58Z · Testa vidē · Pabeigta; tālāk funkciju praktiskā aprobācija · jāturpina no: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/nodosana/ZARI.md
- W18 · Integrētais aprobācijas režīms (P16–P25) · Aprobēt pa soļiem pašā testa vidē · posms K · Claude · zars claude/project-thread-fyarxz · 34 · versija 0.74.0 · sākts 2026-12-30 · pēdējā darbība 2026-12-30 · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi (divi monitori, telefons) · jāturpina no: docs/makets/aprobacijas-rezims/README.md: testa vidē; gaida īpašnieka praktisko pārbaudi (divi monitori, telefons)
- W17 · Pārņemšanas pārbaude P14 un audits A01–A19 · Jebkurš autorizēts izstrādātājs var turpināt bez iepriekšējām sarunām · posms K · Claude · zars claude/project-thread-bpo023 · versija – · sākts 2026-12-30 · pēdējā darbība 2026-12-30 · Uzbūvēts · Pabeigts 30.12.; atlicis tikai tas, ka Jānis, ja var, atrod vecos materiālus · jāturpina no: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/nodosana/STATUSS.md
- W16 · Projekta saglabāšana un nodošana · Lai darbu var turpināt cits konts vai aģents · posms K · Claude · zars claude/project-thread-bpo023 · versija – · sākts 2026-12-29 · pēdējā darbība 2026-12-30T21:20:00Z · Gaida Jāņa aprobāciju · P01–P15 izdarīti; gaida tavu pārbaudi · jāturpina no: Zaru karte: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/nodosana/ZARI.md · funkciju reģistrs: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/nodosana/FUNKCIJU_REGISTRS.md · 1.0 apjoms: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/nodosana/PLANS_1_0.md · aprobācijas plāns: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/nodosana/APROBACIJAS_PLANS.md
- W15 · Vingrinājumi vadītāja nodarbībā · Vingrinājumi, dueļi un spēles nodarbībā · posms 05 · Claude · zars claude/project-thread-km70vw · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.72.0 · sākts 2026-12-29 · pēdējā darbība 2026-12-29T17:29:00Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi
- W14 · Ceļvedis · Lietotājs aptver visu funkcionalitāti · posms 07 · Claude · zars claude/project-thread-9p6pwo · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.74.0 · sākts 2026-12-29 · pēdējā darbība 2026-12-29T20:57:00Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi
- W13 · Režīmu sakārtošana F01–F10 · Kopīgas funkcijas režīmos, rezultāti pa mērķiem · posms 06 · Claude · zars claude/project-thread-km70vw · https://github.com/cadet-tools/DrayRay/pull/40 · versija 0.72.0 · sākts 2026-12-29 · pēdējā darbība 2026-12-29T17:29:00Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi · jāturpina no: https://claude.ai/artifact/QjLXxy77Y9NJph9yNXBPB9
- W12 · DRYRAY CONTROL C01–C11 · Novērst atlikušās paneļa nepilnības · posms K · Claude · zars claude/project-thread-v2vjrk · versija CONTROL 1.1.0 · sākts 2026-12-28 · pēdējā darbība 2026-12-28T18:46:00Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi
- W1 · Tveršana un apvienotā testa versija · Trāpījumi ap mērķi, tuvināšana, lāzera krāsas; visu gaidošo apvienot · posms T · Claude · zars claude/project-thread-r9jpnf · https://github.com/cadet-tools/DrayRay/pull/34 · versija 0.74.0 · sākts 2026-12-27 · pēdējā darbība 2026-12-29T20:57:00Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi
- W2 · Progresa un plāna lapa · Viens pārskats Jānim un aģentiem · posms K · Claude · zars claude/project-thread-v2vjrk · versija – · sākts 2026-12-28 · pēdējā darbība 2026-12-28T16:27:05Z · Gaida Jāņa aprobāciju
- W3 · Publiskā vide ar īstu kameru · Publiski darbojas īstā programma · posms CF · Claude · zars claude/project-thread-fc50hr · https://github.com/cadet-tools/DrayRay/pull/38 · versija 0.49.3 · sākts 2026-12-28 · pēdējā darbība 2026-12-28T14:16:32+00:00 · Publicēts
- W4 · Vairākas kameras vienai personai · Mērķi aiz stūra; līdz 12 mērķiem · posms 06 · Claude · zars claude/project-thread-km70vw · https://github.com/cadet-tools/DrayRay/pull/40 · versija 0.64.0 · sākts 2026-12-28 · pēdējā darbība 2026-12-29T00:05:00Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi
- W5 · Studio mērķu rīks · Sagatavot un drukāt mērķus pēc vajadzības · posms 07 · Claude · zars claude/project-thread-pm6k14 · versija 0.60.0 · sākts 2026-12-28 · pēdējā darbība 2026-12-28T16:27:05Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi
- W6 · Vingrinājumi, dueļi un bibliotēka · Pārnest jaunajā dizainā · posms 05 · Claude · zars claude/project-thread-b66q7r-taktiskie · versija 0.57.0 · sākts 2026-12-25 · pēdējā darbība 2026-12-28T16:27:05Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi
- W7 · «?» skaidrojumi · Īsi paskaidrojumi pie izvēlēm · posms K · Claude · zars claude/project-thread-x3bogc · versija 0.58.0 · sākts 2026-12-28 · pēdējā darbība 2026-12-28T16:27:05Z · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi
- W8 · Projektora mērķis · Animēts mērķis uz projektora · posms 05 · Claude · zars claude/project-thread-rw393s · versija 0.59.0 · sākts 2026-12-25 · pēdējā darbība 2026-12-28T16:27:05Z · Jānis apstiprināja · Iespējami vēlāki uzlabojumi
- W9 · Dokumentācija un prasību reģistrs · Lai darbu var pārņemt cits aģents · posms K · Claude · zars claude/project-thread-2h2h62 · https://github.com/cadet-tools/DrayRay/pull/37 · versija – · sākts 2026-12-25 · pēdējā darbība 2026-12-28T13:43:08+00:00 · Publicēts
- W10 · Codex dizaina audits · Vienots dizains · posms 02 · Codex · zars codex/dizaina-audits · https://github.com/cadet-tools/DrayRay/pull/33 · versija 0.49.2 · sākts 2026-12-26 · pēdējā darbība  · Publicēts
- W11 · Kameru skats lielajā logā un paneļu platums · Redzēt kameru aiz stūra uz galvenās virsmas · posms 06 · Claude · zars claude/project-thread-7yngji · https://github.com/cadet-tools/DrayRay/pull/39 · versija 0.62.0 · sākts 2026-12-28 · pēdējā darbība 2026-12-28T18:18:11+00:00 · Gaida Jāņa aprobāciju · Gaida tavu pārbaudi

## Gaida Jāņa pārbaudi

- Aprobē 0.93.0: 201 soļi pārbaudāmi tagad, no tiem 67 ir 1. prioritāte. Darbība, rezultāts un aprīkojums: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-huyjps/docs/nodosana/APROBACIJAS_PLANS.md#aprobācijas-secība
- Fiziskie testi: notiek; vēl jāpārbauda ar global shutter kameru un IR lāzeru (arī projektors).

## Aprobācija 0.93.0 (izvietota 2027-01-02T18:08:00Z)

- Iekļauts: Jaunais DRYRAY ADMIN; bez pieslēgšanās viss slēgts (B-26)
- Atkārtotās pārbaudes: AP-204 līdz AP-207 (ADMIN piekļuve) pārbauda šajā versijā
- Kā pārbaudīt: Bez pieslēgšanās punktus pārbauda privātā logā. ADMIN vajag Access un autentifikatoru.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Bez pieslēgšanās nav izvēlnes, „?” un Studio pogas · Nav pārbaudīts
- Bez pieslēgšanās tiešās adreses neatver sadaļas un mērķu druku · Nav pārbaudīts
- Dalībnieks bez konta pievienojas nodarbībai ar kodu vai QR · Nav pārbaudīts
- Jaunais ADMIN: septiņas sadaļas datorā un telefonā, LV un EN · Nav pārbaudīts
- ADMIN sesijas, darbību žurnāls un „Iziet” · Nav pārbaudīts
- Prasības: 10-09, 10-12

## Aprobācija 0.92.0 (izvietota 2027-01-02T17:12:00Z)

- Iekļauts: Jauns BOOT, sākuma ekrāns un „Mans konts”; dati nodalīti pa kontiem (B-21); B-15 līdz B-23
- Atkārtotās pārbaudes: AP-125, AP-126 (AP-219, AP-220)
- Kā pārbaudīt: Atver testa vidi datorā un telefonā. AP-210 vajag divus Google kontus.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- BOOT un sākuma ekrāns: divas kartītes, augšā „TESTA VIDE · 0.92.0”, pie logotipa žetona nav · Nav pārbaudīts
- „Mans konts”: piecas sadaļas datorā un telefonā; licences žetons rāda tikai tavu licenci · Nav pārbaudīts
- Divi konti vienā pārlūkā: otrs neredz pirmā dalībniekus, grupas, profilu un vēsturi; pirmajam atgriežoties, dati ir atpakaļ · Nav pārbaudīts
- Iestatījumu un privātuma teksti atbilst ieslēgtai sinhronizācijai · Nav pārbaudīts
- Telefonā vadītāja adrese atver sākumu ar pareizu cilnes nosaukumu · Nav pārbaudīts
- Grupu ar jau esošu nosaukumu nepārraksta bez jautājuma · Nav pārbaudīts
- Pārdēvējot vai noņemot anketas lauku, ierakstītais nepazūd · Nav pārbaudīts
- Vadītāja iesāktais dalībnieka teksts nepazūd, kad piesakās cits · Nav pārbaudīts
- Vēstures dzēšana neizdzēš vadītāja paša treniņus · Nav pārbaudīts
- Atvērts logs neaizsedz citu lapu pēc „Atpakaļ” · Nav pārbaudīts
- Vēstures, grupu un anketas teksti atbilst sinhronizācijai · Nav pārbaudīts
- Atkārtoti AP-125: sēriju vēsture, grafiki un CSV · Nav pārbaudīts
- Atkārtoti AP-126: dalībnieku grupas un salīdzinājums · Nav pārbaudīts
- Prasības: 02-01, 03-04, 04-02, 04-08

## Aprobācija 0.91.0 (izvietota 2027-01-02T15:00:00Z)

- Iekļauts: ADMIN atsevišķā adresē https://dryray-admin-test.cadet-latvia.workers.dev
- Atkārtotās pārbaudes: AP-199 līdz AP-203 (0.90.0) pārbauda šajā versijā
- Kā pārbaudīt: Vispirms piesaisti Access politiku CADET ADMIN MFA un pievieno ACCESS_AUD (docs/CLOUDFLARE_D1.md).
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- ADMIN bez Access nav pieejams · Nav pārbaudīts
- Ieeja ADMIN ar Access un autentifikatoru · Nav pārbaudīts
- Vecais ADMIN programmā pāriet uz jauno adresi · Nav pārbaudīts
- Parastos lietotājus tas neskar · Nav pārbaudīts
- Prasības: 10-12

## Aprobācija 0.90.0 (izvietota 2027-01-02T14:01:55Z)

- Iekļauts: Sākuma ekrāns sākas ar pieslēgšanos, izmēģinājumus skaita arī pārlūkam, vēsture piesaistīta kontam un bez licences netiek glabāta, vides žetons pie logo
- Atkārtotās pārbaudes: AP-194 līdz AP-198 (0.89.0) un AP-187 līdz AP-193 (0.88.0) pārbauda šajā versijā
- Kā pārbaudīt: Vajag īpašnieka Google kontu un vēl vienu vai divus citus.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Viss sākas ar pieslēgšanos · Nav pārbaudīts
- Jauns konts tajā pašā pārlūkā · Nav pārbaudīts
- Vēsture ir tikai savam kontam · Nav pārbaudīts
- Bez licences vēsturi neglabā · Nav pārbaudīts
- Vides žetons pie logo · Nav pārbaudīts
- Prasības: 10-09, 10-10, 10-11

## Aprobācija 0.89.0 (izvietota 2027-01-02T12:20:45Z)

- Iekļauts: Viena pilna licence (atsevišķu individuālās un vadītāja licences vairs nav), trīs termiņa veidi, piešķiršana pēc e-pasta, brīdinājums par beigām, izmēģinājumi regulējami ADMIN, testa servera vecie dati dzēsti
- Atkārtotās pārbaudes: AP-187 līdz AP-193 (0.88.0), AP-170 līdz AP-173 un AP-182 līdz AP-186 pārbauda šajā versijā
- Kā pārbaudīt: Vajag īpašnieka Google kontu un vēl vienu vai divus citus. Ja gribi sākt pilnīgi tīri: Profils un konts, vispirms „Izdzēst kopiju Google Drive”, tad „Izdzēst datus šajā pārlūkā”.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Sākšana no nulles · Nav pārbaudīts
- Licences termiņu veidi · Nav pārbaudīts
- Licence pēc e-pasta pirms reģistrācijas · Nav pārbaudīts
- Izmēģinājumu noteikumi · Nav pārbaudīts
- Atsaukšana ar iemeslu · Nav pārbaudīts
- Prasības: 10-10, 10-11

## Aprobācija 0.88.0 (izvietota 2027-01-02T10:52:59Z)

- Iekļauts: Konts sākuma ekrānā, 2 izmēģinājumi, ieslēgta licences kontrole, DRYRAY ADMIN četrās sadaļās, iekšējais lietotāja ID. Viss no 0.87.0 paliek
- Atkārtotās pārbaudes: AP-170 līdz AP-173 un AP-182 līdz AP-186 pārbauda šajā versijā
- Kā pārbaudīt: Vajag īpašnieka Google kontu un vēl vienu Google kontu. Pirmais solis ir pieslēgšanās: ja tā neizdodas, Google Cloud konsolē pievieno kontus pie „Test users”. Individuālā un vadītāja licence vēl ir atsevišķas; viena pilna licence pēc standarta V1.1 nāk vēlāk.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Sākuma ekrāns un pieslēgšanās ar Google · Nav pārbaudīts
- Divi izmēģinājumi, trešais neatļauts · Nav pārbaudīts
- Licence no lietotāju saraksta · Nav pārbaudīts
- Aktivizācijas kods citā kontā · Nav pārbaudīts
- Apturēta licence · Nav pārbaudīts
- Licencēts darbs bez interneta · Nav pārbaudīts
- DRYRAY ADMIN telefonā un parastam lietotājam · Nav pārbaudīts
- Prasības: 10-01, 10-03, 10-04, 10-08, 10-09

## Aprobācija 0.87.0 (izvietota 2027-01-02T08:30:50Z)

- Iekļauts: Beta testētāju anketas un ADMIN sadaļa „Beta testētāji”; programmā licenču publiskā atslēga. Viss no 0.86.0 paliek
- Atkārtotās pārbaudes: AP-170 līdz AP-173 (0.85.0) pārbauda šajā versijā
- Kā pārbaudīt: Vajag īpašnieka Google kontu un vēl vienu Google kontu testētājam. Ja Google pieteikšanos atsaka, Google Cloud konsolē OAuth piekrišanas ekrānā pievieno abus pie „Test users”. Ar īstu Google vēl nav pārbaudīts.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Īsta Google pieteikšanās un „Mana licence” · Nav pārbaudīts
- Beta nosacījumi pirms aktivizēšanas · Nav pārbaudīts
- Anketas izveide un obligātā anketa · Nav pārbaudīts
- Iesāktu nodarbību neaptur; anketa bez interneta · Nav pārbaudīts
- Beta testētāju saraksts, kopsavilkums un CSV · Nav pārbaudīts
- Prasības: 10-01, 10-03, 10-04

## Aprobācija 0.86.0 (izvietota 2027-01-02T04:11:49Z)

- Iekļauts: Trases ar stacijām; izmēģināšana bez saglabāšanas nodarbībā; zonu punkti brīvajā treniņā; mērķu kodi 13–48. Viss no 0.85.0 paliek
- Atkārtotās pārbaudes: AP-128, AP-158, AP-161 un AP-164, jo šīs sadaļas ir mainītas. Agrāko versiju soļi un rezultāti paliek.
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.86.0. Automātiski pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Trases izveide Studio · Nav pārbaudīts
- Trase ar trim stacijām · Nav pārbaudīts
- Trases kļūdas un sods · Nav pārbaudīts
- Kamera pazūd trases vidū · Nav pārbaudīts
- Trase vadītāja nodarbībā · Nav pārbaudīts
- Izmēģināšana bez saglabāšanas nodarbībā · Nav pārbaudīts
- Punkti pa zonām brīvajā treniņā · Nav pārbaudīts
- Lapas ar numuriem 13–48 · Nav pārbaudīts
- Studio scenāriju bibliotēka · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.86.0
- Jaukts vingrinājums Studio · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.86.0
- Scenārijs individuāli un izmēģināšana bez saglabāšanas · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.86.0
- Jauktais vingrinājums nodarbībā · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.86.0
- Prasības: 06-03, 07-01, 07-07, 07-08

## Aprobācija 0.85.0 (izvietota 2027-01-02T03:26:22Z)

- Iekļauts: Licenču serveris testa videi, DRYRAY ADMIN, aktivizācijas kodi, beta testētāju statuss un licence, lietojuma skaitītāji
- Atkārtotās pārbaudes: 
- Kā pārbaudīt: Vispirms Cloudflare → Workers & Pages → dryray-api-test → Settings → Variables and Secrets: pievieno Secret OWNER_EMAIL un LICENCE_PRIVATE_KEY (atslēgu izveido ar server/atslega.html). Pārbaudīts tikai imitēti.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Mana licence · Nav pārbaudīts
- DRYRAY ADMIN un jauns kods · Nav pārbaudīts
- Koda aktivizēšana ar citu kontu · Nav pārbaudīts
- Beta licence, atsaukšana un filtrs · Nav pārbaudīts
- Prasības: 10-01, 10-03

## Aprobācija 0.84.0 (izvietota 2027-01-02T00:41:00Z)

- Iekļauts: Pieteikšanās ar Google un sinhronizācija ar Drive; dalībnieku dati šifrēti ar atsevišķu paroli; lapa atveras bez interneta; ielādes teksts; divi izmēģinājumi. Viss no 0.83.0 paliek
- Atkārtotās pārbaudes: 
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.84.0. Pārbaudīts tikai ar imitētu Google; ar īstu Google kontu vēl nav.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Pieteikšanās ar Google · Nav pārbaudīts
- Sinhronizācija divās ierīcēs · Nav pārbaudīts
- Dalībnieku datu parole · Nav pārbaudīts
- Atvēršana bez interneta · Nav pārbaudīts
- Divi bezmaksas izmēģinājumi · Nav pārbaudīts
- Prasības: 04-03, 04-04, 04-08, 03-15, 10-05

## Aprobācija 0.83.0 (izvietota 2027-01-01T23:19:18Z)

- Iekļauts: Studio: scenārija atvēršana sagatavošanā, izmēģināšana bez saglabāšanas, scenārijs rezultātos, loga un kopīgie iestatījumi, profili, jauktie vingrinājumi vadītāja nodarbībā. Viss no 0.82.0 paliek
- Atkārtotās pārbaudes: AP-55, AP-121, AP-128, AP-138 un AP-158, jo šīs sadaļas ir mainītas. 0.82.0 soļi un agrākie rezultāti paliek.
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.83.0. Automātiski pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Studio scenārijs nodarbībā · Nav pārbaudīts
- Scenārijs individuāli un izmēģināšana bez saglabāšanas · Nav pārbaudīts
- Studio no dalībnieka loga maina tikai šo logu · Nav pārbaudīts
- Iestatījumu profils · Nav pārbaudīts
- Jauktais vingrinājums nodarbībā · Nav pārbaudīts
- Loga iestatījumos poga „Vadības lapas” atver Studio; ekrānā līdz 1340 px augšējā joslā Studio pogas nav · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.83.0
- Iemesls pie neaktīvas pogas „Uz treniņu” · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.83.0
- Studio scenāriju bibliotēka · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.83.0
- Studio gatavie scenāriji vadītāja nodarbībai · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.83.0
- Jaukts vingrinājums Studio · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.83.0
- Prasības: 07-01, 07-09, 07-12, 07-13

## Aprobācija 0.82.0 (izvietota 2026-12-31T15:02:32Z)

- Iekļauts: Tevis 0.81.0 atrastais: līnija visā augstumā, „Nav īstais mērķis”, jauna mērķa meklēšana, vairāki mērķi, vadības lapa visos vingrinājumos ar 2 vai 1 trāpījumu, lapas veida kods. Jauns: Balss apmācība ar saviem vārdiem un savu balsi, jauktie vingrinājumi Studio, vadības lapas iekrāsojums lielajā skatā
- Atkārtotās pārbaudes: Mērķa lapas (AP-143), vadības lapa (AP-145), rokturi (AP-148) un brīdinājumu kartītes (AP-149), jo šīs sadaļas ir mainītas. Balss (AP-146, AP-147), jo šī sadaļa ir mainīta. Agrākie rezultāti paliek.
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.82.0. Automātiski pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- „Nav īstais mērķis” un aizsegti stūri · Nav pārbaudīts
- Vairāki mērķi vienai personai · Nav pārbaudīts
- Pazudis mērķis: programma meklē citu · Nav pārbaudīts
- Mērķa maiņa sērijas laikā · Nav pārbaudīts
- Vadības lapa: divi vai viens trāpījums un visi vingrinājumi · Nav pārbaudīts
- Lapas ar vienu numuru un jaunais lapas kods · Nav pārbaudīts
- Balss: savi vārdi un skaņas stiprums no treniņa vietas · Nav pārbaudīts
- Balss: programma runā tavā balsī · Nav pārbaudīts
- Jaukts vingrinājums Studio · Nav pārbaudīts
- Vadības lapa un trāpījumu punkti lielajā skatā · Nav pārbaudīts
- Vingrinājums pieņem tikai savu mērķa lapu · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.82.0
- Vadības lapa ar īstu lāzeru · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.82.0
- Rokturi starp logiem · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.82.0
- Kameras un mērķa brīdinājumu kartītes · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.82.0
- Balss: programma dzird „Uguni!” un „Stop!” · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.82.0
- Balss: programma pie pogām saka „Uguni!” un „Stop!” · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.82.0
- Prasības: 05-05, 06-19, 06-23, 06-25, 06-26, 06-27, 06-28, 07-13, K-21

## Aprobācija 0.81.0 (izvietota 2026-12-31T04:49:18Z)

- Iekļauts: Pilns rezultāts pēc katra vingrinājuma, katram vingrinājumam sava lapa, vadības lapas pogas, uzraksti un atskaite, kameras un mērķa brīdinājumu kartītes, redzami rokturi, balss „Uguni!” un „Stop!”
- Atkārtotās pārbaudes: Vadības lapas (AP-54) un dienas izaicinājums (AP-139), jo šīs sadaļas ir mainītas. Agrākie rezultāti paliek.
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.81.0. Automātiski pārbaudīts tikai ar imitāciju; klausīšanās ar mākslīgu balsi.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Pilns rezultāts pēc katra vingrinājuma · Nav pārbaudīts
- Vingrinājums pieņem tikai savu mērķa lapu · Nav pārbaudīts
- „Atmiņa” un „Ķīlnieks”: iekrāsotās vietas · Nav pārbaudīts
- Vadības lapa ar īstu lāzeru · Nav pārbaudīts
- Balss: programma dzird „Uguni!” un „Stop!” · Nav pārbaudīts
- Balss: programma pie pogām saka „Uguni!” un „Stop!” · Nav pārbaudīts
- Rokturi starp logiem · Nav pārbaudīts
- Kameras un mērķa brīdinājumu kartītes · Nav pārbaudīts
- Atsevišķā lapa sāk, aptur un notīra tikai sava dalībnieka sēriju, universālā visiem · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.81.0
- Dienas izaicinājums · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.81.0
- Prasības: 05-04, 05-05, 06-19, 06-22, 06-23, 06-24, 08-01, K-10

## Aprobācija 0.77.0 (izvietota 2026-12-31T02:23:03Z)

- Iekļauts: Progresa līkne, dienas izaicinājums, pamatkurss, rezultātu pārskats PDF, Studio scenāriju labojums; iekļauti 0.74.1 ceļveža labojumi
- Atkārtotās pārbaudes: Sēriju vēsture un CSV (AP-125) un Studio scenāriju bibliotēka (AP-128), jo šīs sadaļas ir mainītas. Agrākie rezultāti paliek.
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.77.0. Automātiski pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Progresa līkne · Nav pārbaudīts
- Studio gatavie scenāriji vadītāja nodarbībai · Nav pārbaudīts
- Dienas izaicinājums · Nav pārbaudīts
- Pamatkurss un tā teksti · Nav pārbaudīts
- Rezultātu pārskats PDF failā · Nav pārbaudīts
- Sēriju vēsture, grafiki un CSV · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.75.0–0.77.0
- Studio scenāriju bibliotēka · Nav pārbaudīts · Atkārtot: sadaļa mainīta 0.75.0–0.77.0
- Prasības: 04-05, 07-11, 08-01, 08-02, 09-03

## Aprobācija 0.74.1 (izvietota 2026-12-31T01:51:09Z)

- Iekļauts: Ceļveža labojumi pēc taviem komentāriem: drošības lauki, dalībnieku iestatījumi, kartīšu robi
- Atkārtotās pārbaudes: B-07, B-08, B-09; pārējos 0.74.0 punktus pārbaudi šajā versijā
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.74.1. Automātiski pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Ceļvedis neizlaiž drošības laukus · Nav pārbaudīts
- Ceļvedis izskaidro dalībnieku iestatījumus · Nav pārbaudīts
- Ceļveža kartītes ir bez tukšiem robiem · Nav pārbaudīts
- „?” augšā atver ceļvedi jebkurā sadaļā · Nav pārbaudīts
- „Vadi mani” apliek gredzenu īstajai pogai un pēc nospiešanas rāda nākamo · Nav pārbaudīts
- Kartīte neaizsedz spiežamo pogu ne datorā, ne telefonā · Nav pārbaudīts
- Teksti ir saprotami latviski un angliski · Nav pārbaudīts
- Prasības: 07-10

## Aprobācija 0.74.0 (izvietota 2026-12-29T20:57:13Z)

- Iekļauts: Interaktīvs ceļvedis; aizstāj 0.73.0 slaidus
- Atkārtotās pārbaudes: B-06; 0.73.0 ceļveža punktus vairs nepārbaudi, pārējos agrākos pārbaudi šajā versijā
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.74.0. Automātiski pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- „?” augšā atver ceļvedi jebkurā sadaļā · Nav pārbaudīts
- Lauks „Ko gribi izdarīt?” atrod scenāriju · Nav pārbaudīts
- „Vadi mani” apliek gredzenu īstajai pogai un pēc nospiešanas rāda nākamo · Nav pārbaudīts
- Kartīte neaizsedz spiežamo pogu ne datorā, ne telefonā · Nav pārbaudīts
- „Paslēpt”, „Atpakaļ”, „Izlaist” un × strādā · Nav pārbaudīts
- Progress un iesāktais solis paliek pēc pārlādes · Nav pārbaudīts
- Teksti ir saprotami latviski un angliski · Nav pārbaudīts
- Sēriju un piegājienu skaitu var mainīt pie pozīcijām · Nav pārbaudīts · Defekts F01, labots 0.47.0
- Telefona un datora kamera neņem vienu un to pašu mērķi · Nav pārbaudīts · Defekts F02, labots 0.47.0
- Komandai „Pie mērķiem!” ir skaidrojums · Nav pārbaudīts · Defekts F08, labots 0.47.0
- Komandai „Uz sagatavošanās / izejas līniju soļos marš!” ir skaidrojums · Nav pārbaudīts · Defekts F09, labots 0.47.0
- Mēlītes nospiediena vingrinājums kustas pareizi · Nav pārbaudīts · Defekts F11, labots 0.47.0
- „Pievienoties nodarbībai” sākumekrānā · Nav pārbaudīts · Defekts F15, labots 0.47.0
- Vienots QR skeneris ar sarkano līniju · Nav pārbaudīts · Defekts F16, labots 0.47.0
- „Atjaunot savienojumu” datorā un telefonā · Nav pārbaudīts · Defekts F17, labots 0.47.0
- Viena kamera: katram dalībniekam automātiski savs mērķis · Nav pārbaudīts · Defekts F19, labots 0.47.0
- Diviem dalībniekiem nekad nav viens mērķis un vieni rezultāti · Nav pārbaudīts · Defekts F20, labots 0.47.0
- Paziņojumu logs aizveras, uzspiežot ārpus tā · Nav pārbaudīts · Defekts F21, labots 0.47.0
- Pirms „Esmu pozīcijā” dalībnieks nesaņem ziņas par mērķi · Nav pārbaudīts · Defekts F22, labots 0.47.0
- Aizņemtu mērķi ar roku nevar piešķirt otram dalībniekam · Nav pārbaudīts · Defekts F23, labots 0.47.0
- QR skeneris pēc dalības beigām · Nav pārbaudīts · Defekts F24, labots 0.47.0
- Nekustīgs gaišs laukums nebloķē trāpījumus · Nav pārbaudīts · K1. Gaida labojumu 11. posmā; pārbauda pēc labojuma
- IR profils ieskaita punktus bez manuālas ekspozīcijas · Nav pārbaudīts · K2. Gaida labojumu 11. posmā; pārbauda pēc labojuma
- Punkta vieta sakrīt ar trāpījumu · Nav pārbaudīts · K3. Gaida labojumu 11. posmā; pārbauda pēc labojuma
- Auto kalibrācija ar īstu aprīkojumu · Nav pārbaudīts · Defekts K4, labots 0.21.4
- Lielu gaišu laukumu neieskaita kā trāpījumu · Nav pārbaudīts · K5. Gaida labojumu 11. posmā; pārbauda pēc labojuma
- Krāsu filtrs ietekmē uztveršanu · Nav pārbaudīts · K6. Gaida labojumu 11. posmā; pārbauda pēc labojuma
- Lāzers pauzes laikā nekļūst par fona troksni · Nav pārbaudīts · K17. Gaida labojumu 11. posmā; pārbauda pēc labojuma
- Vairāki pieslēgti telefoni šaurā ekrānā neiziet ārpus rāmja · Nav pārbaudīts · Defekts B-01, labots 0.48.0
- Pamācības izskats · Nav pārbaudīts · Defekts B-03, labots 0.46.3
- Visa saskarne latviski un angliski · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Sākuma ekrāns un izvēlne atver visas sadaļas · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Iestatījumi paliek pēc pārlādes · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Kājene un privātuma politika · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Drošības logs pirms treniņa · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Tveršana ap mērķi individuālajā treniņā · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Tveršanas slēdzis katra dalībnieka logā · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Pilna nodarbība ar rindu · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Iemesls pie neaktīvas pogas „Uz treniņu” · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Trāpījuma neieskaitīšana un sērijas atskaņošana · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- „Turpināt” pozīcijā un milimetri analīzē · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Rezultātu ekrāns otram monitoram · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Pauze vienam un visiem · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Izvēle „Kamera / Grafiskais” · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Visas mērķu bibliotēkas druka · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Studio scenāriju bibliotēka · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Sēriju vēsture, grafiki un CSV · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Dalībnieku grupas un salīdzinājums · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Konts, dati un privātums · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Izstrādātāja režīms ar žurnālu · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- CONTROL sadaļas un atzīmes · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- CONTROL tēma un teksta izmērs · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Kļūdas atzīmēšana uz attēla · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Piezīmes no Claude saziņas · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Aprobācijas režīms · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Testa vide ar piekļuves frāzi · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Publiskā vide ar īstu kameru · Nav pārbaudīts · Jauns solis: uzbūvēta prasība, kurai aprobācijas soļa nebija
- Prasības: 03-08, 11-02, 03-01, 02-04, 00-03, 00-06, 02-01, 00-04, 02-03, T-08, T-04, 06-16, 03-05, 03-11, 03-09, 03-10, 03-12, 00-02, 02-02, 07-05, 07-06, 07-11, 04-02, 09-01, 04-01, 03-13, K-12, K-14, K-15, K-16, K-17, K-18, K-19, CF-01, CF-03

## Aprobācija 0.73.0 (izvietota 2026-12-29T18:47:34Z)

- Iekļauts: Ceļvedis, 1. solis; iekļauta 0.72.0
- Atkārtotās pārbaudes: 0.72.0 un agrākos punktus pārbaudi šajā versijā un atzīmē pie tām
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.73.0. Automātiski pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Izvēlnē pirmais ir „Ceļvedis”: 7 tēmas un progress · Nav attiecināms · 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82
- „Pirmā iepazīšanās”: 5 soļi datorā atver sadaļas un izceļ vajadzīgo vietu · Nav attiecināms · 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82
- Tas pats telefonā: kartīte neaizsedz izcelto · Nav attiecināms · 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82
- Aizver ceļvedi vidū un pārlādē: progress paliek, un var spiest „Turpināt” · Nav attiecināms · 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82
- Pēc pabeigšanas redzams 100% un „Atkārtot” · Nav attiecināms · 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82
- Vadītāja vidē soļi rāda nodarbību un rezultātus · Nav attiecināms · 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82
- Pārējām 6 tēmām ir „Izstrādē”, un „Atvērt sadaļu” strādā · Nav attiecināms · 0.73.0 ceļvedi noraidīji 29.12. (B-06); to aizstāj 0.74.0 punkti AP-76 līdz AP-82
- Prasības: 

## Aprobācija 0.72.0 (izvietota 2026-12-29T17:29:00Z)

- Iekļauts: Vingrinājumi, dueļi un spēles vadītāja nodarbībā; iekļauta 0.71.0
- Atkārtotās pārbaudes: 0.71.0 un agrākos punktus pārbaudi šajā versijā un atzīmē pie tām
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.72.0. Automātiski pārbaudīts tikai ar imitāciju; īsts telefons un aprīkojums nav pārbaudīts.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Nodarbībā izvēlies vingrinājumu un sāc ar diviem dalībniekiem pozīcijās: rezultāts ar vārdiem redzams vēsturē un tablo · Nav pārbaudīts
- Rindā sērija ir ieskaitīta; „Atpakaļ pie pozīcijām” atbrīvo tās un aicina nākamos · Nav pārbaudīts
- Duelis starp diviem dalībniekiem pozīcijās · Nav pārbaudīts
- Vingrinājums ar 3 mērķiem (katra logā jāizvēlas 3 mērķi) · Nav pārbaudīts
- Zonu lapas vingrinājums: dalībnieka telefonā redzama tā pati lapa · Nav pārbaudīts
- Dalībnieks atvienojas kārtas laikā: kārta apstājas · Nav pārbaudīts
- Prasības: 

## Aprobācija 0.71.0 (izvietota 2026-12-29T09:29:00Z)

- Iekļauts: Rezultāti pa mērķiem, 5–8 pozīcijas, dažādas kameras, telefona kameras izvēle, Studio scenāriju bibliotēka; iekļauta 0.69.0
- Atkārtotās pārbaudes: 0.69.0 un 0.67.0 punktus pārbaudi šajā versijā un atzīmē pie tām
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.71.0. Automātiski pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Šauj pa diviem mērķiem: vēsturē un CSV redzams dalījums pa mērķiem, pēc pārlādes saglabājas · Nav pārbaudīts
- Dalībnieka telefonā redzams viņa dalījums pa mērķiem · Nav pārbaudīts
- 5–8 pozīcijas ar izdrukātiem mērķiem Nr. 5–8 un īstu kameru; paskaties, vai dators tiek līdzi · Nav pārbaudīts
- Vienā treniņā divas dažāda veida kameras · Nav pārbaudīts
- Papildu kamera ar diviem mērķiem · Nav pārbaudīts
- Telefona kameru var pārslēgt uz priekšējo vai aizmugurējo · Nav pārbaudīts
- Prasības: 

## Aprobācija 0.69.0 (izvietota 2026-12-29T08:23:00Z)

- Iekļauts: Vadības lapas, poga „Netvert ap”; iekļauta 0.66.x un 0.67.x
- Atkārtotās pārbaudes: 0.67.0 punktus pārbaudi šajā versijā un atzīmē pie 0.67.0
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.69.0. Pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Ar ieslēgtu „Tvert ap” šāviens pa vadības lapu dalībniekam neskaitās; laukā ap lapu redzams izgriezums · Nav pārbaudīts
- Katra loga lodziņā redzama vadības lapa; to var pārvilkt, un vieta saglabājas · Nav pārbaudīts
- Studio var izdrukāt universālo un atsevišķās lapas un izvēlēties darbības apgabalu · Nav pārbaudīts
- Atsevišķā lapa sāk, aptur un notīra tikai sava dalībnieka sēriju, universālā visiem · Nav pārbaudīts
- Loga iestatījumos poga „Vadības lapas” atver Studio; ekrānā līdz 1340 px augšējā joslā Studio pogas nav · Nav pārbaudīts
- Kamēr logā tver ap mērķi, poga „Netvert ap” to izslēdz šim logam (0.66.2) · Nav pārbaudīts
- Prasības: 

## Aprobācija 0.67.0 (izvietota 2026-12-29T08:23:00Z)

- Iekļauts: Dalībnieka noņemšana, logu rokturi vadītājam
- Atkārtotās pārbaudes: 
- Kā pārbaudīt: Testa vidē kopā ar 0.69.0. Pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Dalībnieku, kas tālāk nepiedalās, var noņemt no pozīcijas (loga joslā un pozīciju sarakstā), ar apstiprinājumu · Nav pārbaudīts
- Noņemtā dalībnieka telefons rāda to pašu, ko visu izpildījušam · Nav pārbaudīts
- Datorā dalībnieku logu platumu un augstumu var mainīt ar rokturiem; dubultklikšķis atjauno vienādus · Nav pārbaudīts
- Prasības: 

## Aprobācija 0.66.1 (izvietota 2026-12-29T06:52:00Z)

- Iekļauts: Atskaite sākas, kad rāda „Mērķis nav redzams”
- Atkārtotās pārbaudes: B-05; 0.65.0 atskaites punktus pārbaudi šajā versijā
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.66.1. Pārbaudīts tikai ar imitāciju. Divi logi vienā kamerā, „Tvert ap mērķi” ieslēgts.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Viena mērķa kodus aizsedz, līdz rāda „Mērķis nav redzams” (arī ja redz vienu stūra kodu): otrā logā sākas atskaite, pēc tās lauks paplašinās · Nav pārbaudīts
- Mērķi atkal parāda: sākas atskaite, un lauks sadalās · Nav pārbaudīts
- Aizsedz abus mērķus: pēc atskaites abi lauki ir pilni, trāpījumus neskaita · Nav pārbaudīts
- Parāda vienu mērķi: tas skaita uzreiz · Nav pārbaudīts
- Prasības: 

## Aprobācija 0.66.0 (izvietota 2026-12-29T06:52:00Z)

- Iekļauts: Dalībnieka loga pogas, mērķu pogas, platāki paneļi, mērķis pārliekams uz citu logu
- Atkārtotās pārbaudes: 
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.66.1. Pārbaudīts tikai ar imitāciju.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Šaurā dalībnieka logā pogas ir pa visu platumu ar nosaukumiem; platā ekrānā kā bija · Nav pārbaudīts
- „Mērķis un kamera”: mērķu pogas 1–12 ir četrās kolonnās · Nav pārbaudīts
- Iestatījumu panelis un loga panelis ir platāks · Nav pārbaudīts
- Mērķi no cita loga var pārlikt uz savu: logi samainās, un atrastam mērķim redzams, kurā logā tas ir · Nav pārbaudīts
- Sērijas laikā tā loga mērķi paņemt nevar · Nav pārbaudīts
- Prasības: 

## Aprobācija 0.65.0 (izvietota 2026-12-29T06:00:00Z)

- Iekļauts: Tveršanas lauks pēc atskaites, kad blakus mērķi neredz; iekļauta 0.64.0
- Atkārtotās pārbaudes: 0.64.0 punktus vari pārbaudīt šajā versijā; to rezultātus atzīmē pie 0.64.0
- Kā pārbaudīt: Atver testa vidi, pārlādē, pārliecinies par versiju 0.65.0. Pārbaudīts tikai ar imitāciju. Vajag 2 vai vairāk dalībniekus vienā kamerā un ieslēgtu „Tvert ap mērķi”.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Vienā kamerā blakus mērķi vairs neredz: pēc 10 s atskaites tveršanas lauks paņem arī tā daļu · Nav pārbaudīts
- Mērķi atkal redz: pēc atskaites sadalījums atgriežas · Nav pārbaudīts
- Atskaite un skaidrojums ir lauka vidū un parādās tikai šajā situācijā · Nav pārbaudīts
- Loga iestatījumos „Ja blakus mērķi neredz” (paplašināt vai nemainīt) un sekundes 3–60 · Nav pārbaudīts
- Paplašinātajā daļā trāpījumu skaita vienu reizi · Nav pārbaudīts
- Ar īstu kameru: aizsegšana īsāk par 10 s tveršanas lauku nemaina · Nav pārbaudīts
- Prasības: 

## Aprobācija 0.64.0 (izvietota 2026-12-28T23:58:59Z)

- Iekļauts: Vairākas kameras vienam dalībniekam vadītāja nodarbībā; 0.62.1: vārds vadītāja logos nav apgriezts
- Atkārtotās pārbaudes: 0.62.0 nepārbaudītos punktus vari pārbaudīt šajā versijā; to rezultātus atzīmē pie 0.62.0
- Kā pārbaudīt: Atver testa vidi, pārlādē (Ctrl+F5), pārliecinies par versiju 0.64.0. Pārbaudīts tikai ar imitētām kamerām.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: https://claude.ai/artifact/UioJXpUr17FzyBPzt2UPjE
- Vadītāja logos dalībnieka vārds nav apgriezts, pogas ir zem tā · Nav pārbaudīts
- „+ Pievienot kameru” dalībnieka logā pievieno USB kameru ar savu mērķi · Nav pārbaudīts
- To pašu var panelī „Mērķis un kamera” → „Vēl kameras”, arī nomainīt mērķi un noņemt · Nav pārbaudīts
- Telefons kā papildu kamera · Nav pārbaudīts
- Šāvieni no visām dalībnieka kamerām krājas vienā sērijā, tabulā redz mērķi · Nav pārbaudīts
- Pieskaroties mazajam attēlam, to parāda visā logā; vēlreiz atpakaļ · Nav pārbaudīts
- „Sākt visiem” ar vairākiem dalībniekiem, kamēr vienam ir vairākas kameras · Nav pārbaudīts
- Pēc lapas pārlādes papildu kameras pievienojas pašas · Nav pārbaudīts
- Prasības: 06-06

## Aprobācija 0.62.0 (izvietota 2026-12-28T19:07:35Z)

- Iekļauts: Vairākas kameras vienai personai: lielā laukuma dalīšana, rokturi, „Pievienot kameru”, sānu paneļa platums
- Atkārtotās pārbaudes: 0.61.1 nepārbaudītos punktus vari pārbaudīt šajā versijā; to rezultātus atzīmē pie 0.61.1
- Kā pārbaudīt: Atver testa vidi, pārliecinies par versiju 0.62.0; katrai kamerai vajag savu ierīci. Individuālais treniņš. Pārbaudīts tikai ar imitētām kamerām.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: https://claude.ai/artifact/Le3824nbNCdSjh5PQDkwrB
- Otras kameras pievienošana ar „+ Pievienot kameru” un citu mērķi · Nav pārbaudīts
- Kamera aiz stūra: viena sērija uz abiem mērķiem, trāpījumi pie pareizā mērķa · Nav pārbaudīts
- Lielais laukums sadalās pa kamerām; „Uz lielo laukumu” un „Rādīt visas” · Nav pārbaudīts
- Rokturi starp logiem datorā; dubultklikšķis atjauno vienādus · Nav pārbaudīts
- Sānu paneļa platuma maiņa ar rokturi datorā · Nav pārbaudīts
- Cik logu var salikt ar savām kamerām un telefoniem (robeža 12) · Nav attiecināms · ID dublējās ar 0.61.0 pārbaudi; šī pārbaude turpinās kā AP-83
- Cik logu var salikt ar savām kamerām un telefoniem (robeža 12) · Nav pārbaudīts · Līdz 30.12. kļūdaini ar ID AP-12, kas jau piederēja citai pārbaudei (vingrinājumi, dueļi un bibliotēka)
- „Noņemt” un kameras maiņa nepalaiž liekas vai melnas rindas · Nav pārbaudīts
- Telefona skatā logi viens zem otra, pogas netraucē · Nav pārbaudīts
- Viena kamera strādā kā 0.61.1 (tveršana, punkti, tuvināšana) · Nav pārbaudīts
- Prasības: 06-06

## Aprobācija 0.61.1 (izvietota 2026-12-28T18:00:00Z)

- Iekļauts: Tuvināšanas poga pārcelta uz loga augšējo pogu rindu; pārējais kā 0.61.0
- Atkārtotās pārbaudes: 0.61.0 pārbaudes veic šajā versijā
- Kā pārbaudīt: Atver testa vidi un ej cauri sarakstam ar īstu kameru un lāzeru.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: https://claude.ai/artifact/KJtmr57whX532Jo83xP3J7
- Trāpījumu tveršana ar īstu lāzeri un mērķi · Pārbaudīts — darbojas · Tavs vārds 28.12. 20:20: «tas tiek tverts». Versiju nenosauci; testa vidē tad bija 0.61.1.
- Kameras skata spoguļošana · Nav pārbaudīts
- Tuvināšana ar «nemainīt loga izmēru»; poga loga augšējā rindā · Nav pārbaudīts
- Zonas rokturi un laukumi testa režīmā · Nav pārbaudīts
- «?» skaidrojumi · Nav pārbaudīts
- Vairākas kameras vienai personai, līdz 12 mērķiem · Nav pārbaudīts
- Vingrinājumi, dueļi un mērķu bibliotēka · Nav pārbaudīts
- Studio: mērķu sagatavošana un druka uz papīra · Nav pārbaudīts
- Projektora mērķis ar īstu projektoru · Pārbaudīts — darbojas · Provizoriski. Tavi vārdi 28.12.: «projektora logs un kalibrācija strādā pirmšķietami un trāpijumus arī ķer iespējams vajadzēs uzlabot kautko bet vispārināti darbojas»
- Progresa lapa telefonā un datorā · Nav pārbaudīts
- Prasības: 00-07, 05-01, 05-02, 05-03, 05-04, 05-05, 05-07, 06-06, 07-02, 07-03, 07-04, 07-05, 07-06, K-01, K-11, T-14, T-16

## Aprobācija 0.61.0 (izvietota 2026-12-28T16:26:00Z)

- Iekļauts: Spoguļošana, „?”, vairākas kameras, vingrinājumi un mērķu bibliotēka, Studio, projektora mērķis, tuvināšanas izvēle, progresa lapas dizains
- Atkārtotās pārbaudes: Zonas rokturi un rāmis, laukumi testa režīmā, „?” pārklāšanās. 0.55.0 neizpildītās pārbaudes arī pārbaudi šeit.
- Kā pārbaudīt: Atver testa vidi un ej cauri sarakstam ar īstu kameru un lāzeru.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: https://claude.ai/artifact/KJtmr57whX532Jo83xP3J7
- Kameras skata spoguļošana · Nav pārbaudīts
- Tuvināšana ar «nemainīt loga izmēru» · Nav pārbaudīts
- Zonas rokturi un laukumi testa režīmā · Nav pārbaudīts
- «?» skaidrojumi · Nav pārbaudīts
- Vairākas kameras vienai personai, līdz 12 mērķiem · Nav pārbaudīts
- Vingrinājumi, dueļi un mērķu bibliotēka · Nav pārbaudīts
- Studio: mērķu sagatavošana un druka uz papīra · Nav pārbaudīts
- Projektora mērķis ar īstu projektoru · Nav pārbaudīts
- Progresa lapa telefonā un datorā · Nav pārbaudīts
- Prasības: 00-07, 05-01, 05-02, 05-03, 05-04, 05-05, 05-07, 06-06, 07-02, 07-03, 07-04, 07-05, 07-06, K-01, K-11, T-14

## Aprobācija 0.55.0 (izvietota 2026-12-28T14:06:00Z)

- Iekļauts: Trāpījumi ap mērķi, zonas, vairāki mērķi, tuvināšana, lāzera krāsas, telefona kadru rādītājs
- Atkārtotās pārbaudes: Trāpījumi ap mērķi un izslēgtie laukumi pārbaudīti (visticamāk 0.51.0)
- Kā pārbaudīt: Atver testa vidi, kalibrē mērķi un ej cauri sarakstam ar īstu kameru un lāzeru.
- Jāņa gala apstiprinājums: nav
- Aprobācijas tabula: nav
- Trāpījumus uztver arī ap mērķi · Pārbaudīts — darbojas · 28.12.
- Izslēgtajos laukumos trāpījumus neskaita · Pārbaudīts — darbojas · 28.12.
- Zonas stūrus var vilkt brīvā formā · Nav pārbaudīts
- Poga «pietuvināt mērķi / pilns skats» · Nav pārbaudīts
- Vienai personai vairāki mērķi · Nav pārbaudīts
- Tuvināšanas logs · Nav pārbaudīts
- Katram sava lāzera krāsa · Nav pārbaudīts
- Telefona kadru skaita rādītājs un brīdinājums · Nav pārbaudīts
- Prasības: T-03, T-04, T-05, T-06, T-07, T-08, T-09, T-10, T-11, T-12

## Piezīmes no Claude saziņas

- PZ-001 · 12-22 · Darba kārtība un projekta noteikumi · Pārņemt iesākto, praktiski testēto projektu; saglabāt visas vēsturiskās versijas un nerakstīt no nulles · izdarīts · Audits un saglabāšana GitHub izdarīta; vēsturiskās versijas saglabātas
- PZ-002 · 12-22 · Darba kārtība un projekta noteikumi · Repozitorijs pagaidām publisks; pirms augšupielādes pārbaudīt sensitīvos datus · izdarīts · Repozitorijs publisks; lēmums dokumentēts
- PZ-003 · 12-22 · Darba kārtība un projekta noteikumi · Nosaukums DRYRAY, saīsinājums DR; logotipus, proporcijas un grafiskos elementus nemainīt · izdarīts · Ierakstīts norādēs aģentiem
- PZ-004 · 12-22 · Publicēšana, testi un infrastruktūra · Publicēt demonstrācijas versiju tīmeklī, lai var apskatīt datorā un telefonā · izdarīts · Publiskā vide darbojas
- PZ-005 · 12-22 · Sākuma ekrāns, dizains un saskarne · Saglabāt sākuma ekrāna šūnu konceptu un LV un EN valodas · izdarīts · Publicēts
- PZ-006 · 12-22 · Trāpījumu uztveršana un mērķi · Pārbaudīts ar global shutter un web kameru tikai sarkanais lāzers; jāsaglabā tveršana · nav zināms · Uztveršana saglabāta; global shutter ar IR lāzeru vēl nav pārbaudīta
- PZ-007 · 12-23 · Darba kārtība un projekta noteikumi · Neapvienot PR, kamēr visas pārbaudes nav zaļas; par neveiksmi vispirms noskaidrot cēloni · izdarīts · Ierakstīts noteikumos
- PZ-008 · 12-23 · Darba kārtība un projekta noteikumi · Repozitorija privatizēšanu atlikt; testu apjomu nesamazināt, lai taupītu minūtes · izdarīts · Lēmums dokumentēts; repozitorijs publisks
- PZ-009 · 12-23 · Publicēšana, testi un infrastruktūra · Testa un publiskā vide Cloudflare, līdzīgi RouteMaster; testa vide privāta ar piekļuvi · izdarīts · 0.20.2, abas vides darbojas
- PZ-010 · 12-23 · Publicēšana, testi un infrastruktūra · Kešatmiņas dēļ datorā nerādās BOOT un „Demonstrācija neielādējās” · izdarīts · Labots 0.20.1, publicēts
- PZ-011 · 12-23 · Sākuma ekrāns, dizains un saskarne · Jaunā saskarne pēc maketiem; saglabāt oriģinālo logo un drošības animāciju · izdarīts · 0.20.0–0.20.1 publicēts; virzienu tu apstiprināji
- PZ-012 · 12-23 · Sākuma ekrāns, dizains un saskarne · Ielādē nedrīkst uzmirgot cits logs pirms BOOT · izdarīts · Labots 0.21.1
- PZ-013 · 12-23 · Sākuma ekrāns, dizains un saskarne · No BOOT noņemt pogu „izlaist” · izdarīts · Izmaiņu žurnāls: poga noņemta
- PZ-014 · 12-23 · Sākuma ekrāns, dizains un saskarne · Sākuma ekrāna zaļā poga neietilpst dizainā · nav zināms · Nav atsevišķa pieraksta par labojumu
- PZ-015 · 12-23 · Sākuma ekrāns, dizains un saskarne · Uzlabot navigāciju: nemet uz sākumu, bet uz nākamo uzdevumu · izdarīts · Labots 02. posma labojumos un 0.46.x dizaina auditā; atsevišķi nav apstiprināts
- PZ-016 · 12-23 · Sākuma ekrāns, dizains un saskarne · Telefonā nav pilna logo un skats ir nesakārtots, pārklājas · izdarīts · 0.21.x un Codex audits 0.46.x, publicēts
- PZ-017 · 12-23 · Vadītāja nodarbība · Vadītāja panelī vajag arī šāvienu animācijas un analīzi · izdarīts · 0.43.0, publicēts 0.49.2
- PZ-018 · 12-23 · Rezultāti · Pēc lāzera testa, sākot treniņu, testa punkti jānotīra · izdarīts · 02. posma labojumi, apvienots
- PZ-019 · 12-23 · Trāpījumu uztveršana un mērķi · Kameras izvēle un grafiskais skats; noklusējumā kamera · izdarīts · 0.21.1; tu pārbaudīji ar web kameru
- PZ-020 · 12-23 · Trāpījumu uztveršana un mērķi · Kamera atrasta, bet video melns · izdarīts · 0.21.1: kļūdu pasaka un atjauno ekspozīciju; 23.12. vakarā tev kamera darbojās
- PZ-021 · 12-23 · Trāpījumu uztveršana un mērķi · Automātika un fona iestatījumi šķiet nedarbojamies; vajag vairāk pārbaužu · nav zināms · 0.21.4 labota auto kalibrācija (K4); ar aprīkojumu nav apstiprināts
- PZ-022 · 12-23 · Konts un turpmākie posmi · Konta, datu un privātuma pamati, bez maksas pakalpojumiem un viltus autentifikācijas · izdarīts · 0.21.0 publicēts
- PZ-023 · 12-24 · Darba kārtība un projekta noteikumi · Atsevišķus zarus un PR veidot bez atļaujas; neatkarīgus darbus neapturēt, gaidot atbildi · izdarīts · Ierakstīts noteikumos
- PZ-024 · 12-24 · Darba kārtība un projekta noteikumi · Tehniskos ikdienas lēmumus pieņemt pašiem; mani iesaistīt tikai būtiskos jautājumos · izdarīts · Ierakstīts noteikumos
- PZ-025 · 12-24 · Darba kārtība un projekta noteikumi · Lēmumi L1–L5 ir galīgi, atkārtoti neprasīt · izdarīts · Ierakstīti lēmumu reģistrā
- PZ-026 · 12-24 · Darba kārtība un projekta noteikumi · „Instruktors” visur jāsauc par „vadītāju”, bez fokusa uz vienu nozari · izdarīts · Publicēts 0.23.2
- PZ-027 · 12-24 · Darba kārtība un projekta noteikumi · Jaunus maksas pakalpojumus nepieslēgt bez atļaujas · izdarīts · Ierakstīts noteikumos
- PZ-028 · 12-24 · Publicēšana, testi un infrastruktūra · Google Apps Script kā starpnieks, ar vienkāršu darbspējas pārbaudi · izdarīts · Izvietots; savienojumi darbojas, tu pārbaudīji
- PZ-029 · 12-24 · Sākuma ekrāns, dizains un saskarne · Visur pilns logo galvenē, virsrakstus logo vietā nelikt, sākumā BOOT · izdarīts · Publicēts 0.49.2
- PZ-030 · 12-24 · Sākuma ekrāns, dizains un saskarne · Sadaļā „Rezultāti” galvenē trūkst sadaļas nosaukuma · izdarīts · Publicēts 0.23.2
- PZ-031 · 12-24 · Vadītāja nodarbība · Vadītāja nodarbībā dalībnieka vārds un uzvārds obligāti; vadītāja noteikti papildu lauki · izdarīts · Publicēts 0.49.2
- PZ-032 · 12-24 · Dalībnieka telefons · Telefonā divus dalībniekus (dueli) rādīt vienā skatā, bez ritināšanas · izdarīts · Publicēts 0.49.2
- PZ-033 · 12-24 · Dalībnieka telefons · Telefonā vadītāja režīmu nerādīt; tā vietā savienošana ar datoru · izdarīts · Apvienots un publicēts
- PZ-034 · 12-24 · Dalībnieka telefons · Telefona rezultātu pārskats bez nekārtības: tabula pēc dueļa, punktu apļi animācijā, atsevišķs trāpījums · izdarīts · Publicēts
- PZ-035 · 12-24 · Dalībnieka telefons · Vēsturē atskaņošana, grafiks pa datumiem un labākie rezultāti · izdarīts · Publicēts 0.22.0 un vēlāk
- PZ-036 · 12-24 · Dalībnieka telefons · Dalībnieks noskenē kodu un telefonā redz savu mērķi un trāpījumus · izdarīts · 0.28.0, publicēts; tu pārbaudīji
- PZ-037 · 12-24 · Rezultāti · Vēstures limitu (200) noņemt, eksports · izdarīts · 0.24.1 publicēts
- PZ-038 · 12-24 · Trāpījumu uztveršana un mērķi · Ziņot, ja mērķis izkustas, un salāgot ātrāk · izdarīts · 0.21.4 publicēts; ar īstu telefonu nav apstiprināts
- PZ-039 · 12-24 · Trāpījumu uztveršana un mērķi · Lāzers slikti ķer uz mērķa pelēkās un baltās daļas · izdarīts · Publicēts; tu atzini par noderīgu
- PZ-040 · 12-24 · Trāpījumu uztveršana un mērķi · Uztvert trāpījumus arī ap mērķi; slēdzis „tvert vai netvert”, rādot visu laukumu · izdarīts · 0.50.0–0.51.0 testa vidē; tu pārbaudīji 28.12.
- PZ-041 · 12-24 · Kameras, tuvināšana un logu izkārtojums · Telefons kā datora kamera individuālajā un vadītāja režīmā, arī mobilajos datos · izdarīts · 0.27.0, tu pārbaudīji
- PZ-042 · 12-24 · Kameras, tuvināšana un logu izkārtojums · Telefona kameras ekrāns sakārtots, maksimāli liels mērķis, aptumšots ekrāns baterijai · izdarīts · 0.27.0, tu pārbaudīji aptumšoto režīmu
- PZ-043 · 12-24 · Konts un turpmākie posmi · Darbs bez interneta nav steidzams, darīt pēc pārējiem zariem · vēl nav izdarīts · Nepabeigts, apturēts
- PZ-044 · 12-24 · Darba kārtība un projekta noteikumi · Pilns projekta stāvokļa pārskats neatkarīgai izvērtēšanai, ar L1–L5 pamatojumu · izdarīts · Pārskats sagatavots, tu ar to iepazinies
- PZ-045 · 12-25 · Darba kārtība un projekta noteikumi · Katru jaunu ekrānu uzreiz sakārtot: vienots dizains, bez nejaušiem tekstiem, lai nav jālabo katru reizi · nav zināms · Ierakstīts noteikumos; vai ievērots, vērtē tu (dizaina piezīmes atkārtojušās arī vēlāk)
- PZ-046 · 12-25 · Darba kārtība un projekta noteikumi · Ja beidzas lietojuma limits, visu saglabāt un turpināt, kad limits atjaunojas · izdarīts · Ierakstīts norādēs aģentiem
- PZ-047 · 12-25 · Darba kārtība un projekta noteikumi · Darbus darīt paralēli atsevišķos zaros; testa vidē versijas likt pa vienai · izdarīts · Tā tiek strādāts; ierakstīts noteikumos
- PZ-048 · 12-25 · Sākuma ekrāns, dizains un saskarne · Kājene nedrīkst aizņemt pusi ekrāna; CADET logo pielāgotās krāsās · izdarīts · Publicēts
- PZ-049 · 12-25 · Sākuma ekrāns, dizains un saskarne · Kājenē tikai CADET.LV logo, DRYRAY, versija un privātuma politika, vienā rindā · izdarīts · Publicēts 0.49.2
- PZ-050 · 12-25 · Sākuma ekrāns, dizains un saskarne · Animācijas un ikonas savienošanai un gaidīšanai; moderns un interaktīvs, nemainot kopējo dizainu · izdarīts · Publicēts 0.49.2 (prasību reģistrs)
- PZ-051 · 12-25 · Sākuma ekrāns, dizains un saskarne · Paziņojumu loga pogas datorā vienā rindā · izdarīts · Publicēts 0.49.2
- PZ-052 · 12-25 · Sākuma ekrāns, dizains un saskarne · Izvēršama sadaļa („Nodarbības iestatījumi”) jāatpazīst kā poga · izdarīts · Publicēts 0.49.2
- PZ-053 · 12-25 · Sākuma ekrāns, dizains un saskarne · Sakārtot lapu par rīku, privātuma politiku un e-pastu cadet.latvia@gmail.com; atjaunot pēc izmaiņām · izdarīts · Publicēts 0.49.2
- PZ-054 · 12-25 · Vadītāja nodarbība · QR anketa dalībniekiem; aizpildot nonāk vadītāja sarakstā ar visiem laukiem · izdarīts · Publicēts 0.49.2; tu apstiprināji, ka anketa sūta datus
- PZ-055 · 12-25 · Vadītāja nodarbība · Nodarbības gaita: rinda, izloze, vadītājs uzņem dalībnieku, telefonā redz kārtu un pozīciju · izdarīts · Publicēts 0.49.2; visa gaita atsevišķi nav apstiprināta
- PZ-056 · 12-25 · Vadītāja nodarbība · Paziņojumu zvaniņš vadītājam, arī kameru skatā, ar apstiprināšanu vai noraidīšanu · izdarīts · Publicēts 0.49.2
- PZ-057 · 12-25 · Vadītāja nodarbība · Atļauju „esmu pozīcijā” var ieslēgt un izslēgt · izdarīts · Publicēts 0.49.2
- PZ-058 · 12-25 · Vadītāja nodarbība · „UGUNI” visām pozīcijām vienlaikus, paliek arī atsevišķs starts katrā logā · izdarīts · Publicēts 0.49.2
- PZ-059 · 12-25 · Vadītāja nodarbība · Piegājienus uzreiz vai ar atgriešanos rindā izvēlas vadītājs; neieradušos var pārcelt vai izslēgt · izdarīts · Publicēts 0.49.2
- PZ-060 · 12-25 · Vadītāja nodarbība · Vadītāja pozīciju ekrāna dizains: pogas un kartītes vienādas, ne pārlieku lielas · izdarīts · Publicēts 0.49.2
- PZ-061 · 12-25 · Vadītāja nodarbība · Nodarbības laika skaitītāju izņemt · izdarīts · Publicēts 0.49.2
- PZ-062 · 12-25 · Vadītāja nodarbība · Apmācību pirms nodarbības var ieslēgt un izslēgt · izdarīts · 0.43.0, publicēts
- PZ-063 · 12-25 · Dalībnieka telefons · Dalībnieka telefonā taimeris, neaktīvs pelēks mērķis, „UGUNI”, rezultāti kā vadītājam, pirmais šāviens augšā · izdarīts · Publicēts 0.49.2
- PZ-064 · 12-25 · Dalībnieka telefons · Pilnekrāns un telefons neaizmieg, arī kā kamera · izdarīts · Publicēts 0.49.2
- PZ-065 · 12-25 · Dalībnieka telefons · Sērijas laikā dalībniekam liels mērķis pa visu ekrānu · izdarīts · 0.43.0, publicēts
- PZ-066 · 12-25 · Dalībnieka telefons · Galvenais telefonā redzams bez ritināšanas · izdarīts · Publicēts; ne visi ekrāni pārskatīti
- PZ-067 · 12-25 · Dalībnieka telefons · Īsais kods, ja telefona kamera nevar noskenēt; anketas QR atveram jaunā logā otram ekrānam · izdarīts · Publicēts 0.49.2
- PZ-068 · 12-25 · Apmācība un kļūdu analīze · Pirms pozīcijas interaktīvs atkārtojums: drošības likumi, šaušanas pamati, komandas; arī individuāli · izdarīts · Publicēts 0.49.2; Codex apmācības sadaļu tu apstiprināji
- PZ-069 · 12-25 · Apmācība un kļūdu analīze · Kļūdu analīze pēc trāpījumiem ar skaidrojumu un ieteikumu, uzreiz rezultātā · izdarīts · Publicēts 0.49.2; pārbaudīts ar imitāciju
- PZ-070 · 12-25 · Apmācība un kļūdu analīze · Katra šaušanas pozīcija savā ekrānā; saprotami zīmējumi pēc maketiem · izdarīts · Publicēts 0.49.2
- PZ-071 · 12-25 · Apmācība un kļūdu analīze · Atbilžu labojumi: pirksts uz mēlītes, poga „Šaut” zem elpošanas skaidrojumiem · izdarīts · 0.43.0, publicēts
- PZ-072 · 12-25 · Apmācība un kļūdu analīze · Apskates komandas tieši avota formulējumā; parādīt, kur ir „Kļūme” a, b, c · izdarīts · Publicēts 0.49.2
- PZ-073 · 12-25 · Rezultāti · Rezultātu ekrāns prezentēšanai: rezultāti, vieta grupā, kurš iet nākamais; bez vārda „Sacensības” · izdarīts · Publicēts 0.49.2; ar projektoru nav pārbaudīts
- PZ-074 · 12-25 · Rezultāti · Uzspiežot uz mērķa pēc šāvieniem, to var palielināt · izdarīts · 0.45.0, publicēts
- PZ-075 · 12-25 · Vingrinājumi, projektors un Studio · Vairāk vingrinājumu: taktiskie ar laiku un signālu, precizitāte, dueļi; arī individuāli · izdarīts · 0.57.0 testa vidē; gaida tavu aprobāciju
- PZ-076 · 12-25 · Vingrinājumi, projektors un Studio · Jauni mērķi: silueti un citi pēc paraugiem, pa 4 komplektā ar logo, bibliotēka ar druku, kontroles lapas · izdarīts · 0.57.0 testa vidē; druka uz papīra nav pārbaudīta
- PZ-077 · 12-25 · Vingrinājumi, projektors un Studio · Vingrinājumi arī vadītāja nodarbībā · izdarīts · 0.72.0 testa vidē; gaida tavu pārbaudi
- PZ-078 · 12-25 · Vingrinājumi, projektors un Studio · Projektora mērķis jaunā logā, rezultātus rādīt dalībniekiem · izdarīts · 0.59.0 testa vidē; tu pārbaudīji, ka darbojas
- PZ-079 · 12-25 · Vingrinājumi, projektors un Studio · Kalibrācija bez stūra kodiem, ar sākuma ekrānu un pārbaudi stūros un centrā; logo un BOOT · izdarīts · 0.59.0 testa vidē; tu pārbaudīji kalibrāciju, var vajadzēt uzlabot
- PZ-080 · 12-25 · Vingrinājumi, projektors un Studio · Darbība arī uz glancēta monitora ekrāna · nav zināms · Nav pārbaudīts ar īstu lāzeru
- PZ-081 · 12-25 · Vingrinājumi, projektors un Studio · Vēlāk citi projektora veidi un spēles · vēl nav izdarīts · Plānā, nav būvēts
- PZ-082 · 12-25 · Darba kārtība un projekta noteikumi · Izstrādātāja režīms jaunā logā ar darbību sarakstu · izdarīts · 0.43.0, publicēts
- PZ-083 · 12-25 · 25.12. aprobācijas saraksts · Rezultātu ekrāns pirms pirmajiem rezultātiem gandrīz tukšs (25.12. saraksta A03) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-084 · 12-25 · 25.12. aprobācijas saraksts · Var izlaist vadītāja ieslēgtās obligātās apmācības sadaļas (25.12. saraksta A04) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-085 · 12-25 · 25.12. aprobācijas saraksts · Dalībnieka skatā skaitlis bez paskaidrojuma (25.12. saraksta A07) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-086 · 12-25 · 25.12. aprobācijas saraksts · Rezultāti saprotami kontekstā (12/50) (25.12. saraksta A08) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-087 · 12-25 · 25.12. aprobācijas saraksts · Starpstāvokļa paziņojums izskatās kā nodarbības beigas (25.12. saraksta A09) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-088 · 12-25 · 25.12. aprobācijas saraksts · Pievienošanās un iziešana nav pamanāma (25.12. saraksta A10) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-089 · 12-25 · 25.12. aprobācijas saraksts · Vēstures kartītēs teksts pielīp augšai; funkcionalitāte patīk, saglabāt (25.12. saraksta A12) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-090 · 12-25 · 25.12. aprobācijas saraksts · Vadītājam izejot, dalībnieka panelis nepareizi rāda stāvokli; nošķirt aktīvu, neaktīvu, pabeigtu, savienojuma problēmu (25.12. saraksta A13) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-091 · 12-25 · 25.12. aprobācijas saraksts · „Testa D2 dators” parādījās jaunā nodarbībā bez jaunā koda (25.12. saraksta A14) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-092 · 12-25 · 25.12. aprobācijas saraksts · „Sinhronizē datus” un „Atjauno savienojumu” atkārtojas bez beigām (25.12. saraksta A15) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-093 · 12-25 · 25.12. aprobācijas saraksts · QR logs šaurs, jāritina; četri bloki (25.12. saraksta A16) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-094 · 12-25 · 25.12. aprobācijas saraksts · Pēc „Beigt sesiju” atveras ierīču savienošana (25.12. saraksta A17) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-095 · 12-25 · 25.12. aprobācijas saraksts · Pārlādējot anketu, parādās ierīču savienošana (25.12. saraksta A18) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-096 · 12-25 · 25.12. aprobācijas saraksts · Dalībniekam nav pieejama privātuma politika (25.12. saraksta A19) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-097 · 12-25 · 25.12. aprobācijas saraksts · Dalībniekam vajag „Beigt dalību” ar apstiprinājumu (25.12. saraksta A20) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-098 · 12-25 · 25.12. aprobācijas saraksts · Beigušās nodarbības kodu pārbauda pārāk ilgi (25.12. saraksta A21) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-099 · 12-25 · 25.12. aprobācijas saraksts · CSV tukši grupas, dalībnieka un distances lauki (25.12. saraksta A22) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-100 · 12-25 · 25.12. aprobācijas saraksts · Pabeigtas dalības statuss nesakrīt ar vadītāja paneli; risks piesaistīt rezultātu citam (25.12. saraksta B12) · izdarīts · 0.44.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-101 · 12-26 · Darba kārtība un projekta noteikumi · Pirms nodošanas man pilnībā vizuāli pārbaudīt visus ekrānus · nav zināms · Ierakstīts noteikumos; vai ievērots, vērtē tu
- PZ-102 · 12-26 · Darba kārtība un projekta noteikumi · Uzreiz ziņot, kad darbs pabeigts, versija testa vidē, darbs apturēts vai vajag manu lēmumu · nav zināms · Ierakstīts norādēs; 28.12. tu atkārtoti aizrādīji, ka neziņoju
- PZ-103 · 12-26 · Vadītāja nodarbība · Vadītāja sagatavošanos sadalīt saprotamos posmos, iestatījumus saglabāt, neko neņemt nost · izdarīts · 0.45.0, publicēts; gaida tavu aprobāciju
- PZ-104 · 12-26 · Apmācība un kļūdu analīze · Mēlītes un dominējošās acs animācijas interaktīvas; skices ir tikai paraugs, ne attēli · izdarīts · 0.45.0, publicēts; gaida tavu aprobāciju
- PZ-105 · 12-26 · Darba kārtība un projekta noteikumi · Stāvokļa audits un pilna inventarizācija, neko nedzēšot · izdarīts · Sagatavoti 26.12.
- PZ-106 · 12-26 · Darba kārtība un projekta noteikumi · Projektu nodot Codex dizaina auditam, funkcionalitāti pa to laiku nemainīt · izdarīts · Nodošana izpildīta
- PZ-107 · 12-26 · 26.12. aprobācijas saraksts · Anketā pievienojami papildlauki ar nosaukumiem (26.12. saraksta 1. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-108 · 12-26 · 26.12. aprobācijas saraksts · Saglabāt vadītāja un individuālos iestatījumus (26.12. saraksta 2. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-109 · 12-26 · 26.12. aprobācijas saraksts · Pozīcijas pogās numurs pa kreisi, teksts vidū (26.12. saraksta 5. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-110 · 12-26 · 26.12. aprobācijas saraksts · Dominējošā acs: vajag reālu animāciju (26.12. saraksta 6. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-111 · 12-26 · 26.12. aprobācijas saraksts · Elpošanas grafiks mazs un saspiests (26.12. saraksta 7. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-112 · 12-26 · 26.12. aprobācijas saraksts · Interaktīva mēlīte: brīvgājiens, tad šāviena fāze (atkārtota) (26.12. saraksta 8. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-113 · 12-26 · 26.12. aprobācijas saraksts · „Beigt nodarbību” no kājenes uz galveni kā simbols, ar apstiprinājumu (26.12. saraksta 9. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-114 · 12-26 · 26.12. aprobācijas saraksts · Bez apstiprinātas pozīcijas nevar startēt un skaitīt; testa poga darbojas (atkārtota) (26.12. saraksta 10. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-115 · 12-26 · 26.12. aprobācijas saraksts · „Sērija X no X” augšā pie laika (26.12. saraksta 11. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-116 · 12-26 · 26.12. aprobācijas saraksts · Analīzē pierādījumi no mērķa (atkārtota) (26.12. saraksta 15. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-117 · 12-26 · 26.12. aprobācijas saraksts · Pēc Stop jābūt „Turpināt” (26.12. saraksta 16. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-118 · 12-26 · 26.12. aprobācijas saraksts · Kad jāatstāj pozīcija, „Start” nedarbojas (atkārtota) (26.12. saraksta 17. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-119 · 12-26 · 26.12. aprobācijas saraksts · „Pozīcija brīva” uz mērķa, tad vārds; manuāla pievienošana (atkārtota) (26.12. saraksta 18. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-120 · 12-26 · 26.12. aprobācijas saraksts · Atkārtotai dalībai vajag vadītāja atļauju (26.12. saraksta 19. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-121 · 12-26 · 26.12. aprobācijas saraksts · Telefonā nav jautājuma „Kas trenējas?” (26.12. saraksta 20. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-122 · 12-26 · 26.12. aprobācijas saraksts · „Ierīce nav reģistrēta” pēc QR no dalībnieka telefona (26.12. saraksta 21. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-123 · 12-26 · 26.12. aprobācijas saraksts · Atvienošanos rāda vadītājam uz mērķa un aptur sērijas (26.12. saraksta 22. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-124 · 12-26 · 26.12. aprobācijas saraksts · Mērķu skatā poga pievienot telefona kameru (26.12. saraksta 23. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-125 · 12-26 · 26.12. aprobācijas saraksts · Vairāki telefoni ar nosaukumiem; bez nosaukuma modelis un numurs (26.12. saraksta 24. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-126 · 12-26 · 26.12. aprobācijas saraksts · „Testa vide X” maza zīme augšā centrā (26.12. saraksta 25. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-127 · 12-26 · 26.12. aprobācijas saraksts · Katra loga iestatījumos izvēlēties kameru (26.12. saraksta 26. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-128 · 12-26 · 26.12. aprobācijas saraksts · Pazudušu mērķi rāda arī dalībniekam, arī bez aktīvas sērijas (jau 0.43.0) (26.12. saraksta 27. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-129 · 12-26 · 26.12. aprobācijas saraksts · Vadītājs iziet no kameru skata: dalībnieks redz, ka savienojuma ar mērķi nav (26.12. saraksta 28. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-130 · 12-26 · 26.12. aprobācijas saraksts · Tas pats aktīvas sērijas laikā (26.12. saraksta 29. punkts) · izdarīts · 0.45.0, publicēts ar 0.49.2; tava aprobācija nav pierakstīta
- PZ-131 · 12-27 · Sākuma ekrāns, dizains un saskarne · Codex dizaina audits; pēc tā Codex dizainu saglabāt · izdarīts · Audits pabeigts, dizains publicēts
- PZ-132 · 12-27 · Vadītāja nodarbība · Jāvar mainīt sērijas un piegājienus pie pozīcijas · izdarīts · 0.47.0–0.49.0, poga „Turpināt”, publicēts
- PZ-133 · 12-27 · Vadītāja nodarbība · Kameru logā paziņojumi nedrīkst aizsegt iestatījumus · izdarīts · 0.47.0, publicēts
- PZ-134 · 12-27 · Dalībnieka telefons · QR skenerim jādarbojas · izdarīts · 0.47.0, tu apstiprināji ar īstām ierīcēm
- PZ-135 · 12-27 · Apmācība un kļūdu analīze · Mēlītes slīdnis: vilkt lēni un vienmērīgi, šāviena posmā neatlaist līdz galam; elpošanā interaktivitāte · izdarīts · 0.47.0, publicēts 0.49.2
- PZ-136 · 12-27 · Trāpījumu uztveršana un mērķi · Diviem dalībniekiem nedrīkst uzlikt vienu mērķi; pārbaudīt automātiski, kurš paņemts · izdarīts · 0.47.0, publicēts
- PZ-137 · 12-28 · Darba kārtība un projekta noteikumi · Gaidošos lēmumus jautāt man sarunā, ne tikai parādīt lapā · nav zināms · Ierakstīts; vai ievērots, vērtē tu
- PZ-138 · 12-28 · Darba kārtība un projekta noteikumi · Pēc katra notikuma atjaunot dokumentāciju un progresa lapu (obligāti) · izdarīts · Ierakstīts AGENTS.md (PR 36)
- PZ-139 · 12-28 · Darba kārtība un projekta noteikumi · Dokumentāciju sakārtot un prasības pierakstīt, lai nekas nepazūd · izdarīts · Prasību reģistrs dokumentos; PR 31, 35, 36, 37 apvienoti
- PZ-140 · 12-28 · Darba kārtība un projekta noteikumi · Lietotāja instrukcijas atbilstoši jaunajām funkcijām · vēl nav izdarīts · Abas instrukcijas salīdzinātas un atjaunotas zarā n9j6ui; testa vidē nonāk kopā ar 0.92.0
- PZ-141 · 12-28 · Publicēšana, testi un infrastruktūra · Pilnos testus tikai nopietnām izmaiņām un publiskajai videi, sīkumus likt ātri · izdarīts · Ātrais ceļš [sikums] ieviests; 0.49.2 testa vidē ap 2 minūtēm
- PZ-142 · 12-28 · Publicēšana, testi un infrastruktūra · Publicēt stabilo versiju un tad zarus likt testa vidē pa vienam · izdarīts · 0.49.2 publicēta 28.12.; zari ielikti testa vidē
- PZ-143 · 12-28 · Publicēšana, testi un infrastruktūra · Publisko vidi darbināt pa īstam, ar īstu kameru, ne demonstrāciju · izdarīts · 0.49.3 publiskajā vidē; ar tavu aprīkojumu nav apstiprināts
- PZ-144 · 12-28 · Publicēšana, testi un infrastruktūra · Visu gaidošo ielikt testa vidē un progresa lapā rādīt, kas gaida uz testa vidi · izdarīts · 0.61.0 testa vidē; bloks lapā ir
- PZ-145 · 12-28 · Sākuma ekrāns, dizains un saskarne · Ilgi atvērtā paziņojumu un brīdinājumu tekstus padarīt pamanāmus · izdarīts · 0.49.2: dzeltens brīdinājums pie pogām, publicēts
- PZ-146 · 12-28 · Vadītāja nodarbība · Vadītājam jātiek treniņā bez dalībniekiem, lai sagatavotos un kalibrētu · izdarīts · 0.49.1–0.49.2 publicēts; tu pārbaudīji
- PZ-147 · 12-28 · Vadītāja nodarbība · Poga „Turpināt”: vadītājs atļauj turpināt pozīcijā ar norādītu sēriju un piegājienu skaitu · izdarīts · 0.49.0, publicēts
- PZ-148 · 12-28 · Vadītāja nodarbība · Vadītājam jābūt tām pašām funkcijām, kas individuālajā režīmā (kameras, iestatījumi) · izdarīts · 0.62.1 un 0.64.0 testa vidē; gaida tavu aprobāciju
- PZ-149 · 12-28 · Vadītāja nodarbība · Vadītāja logos pogas var likt nākamajā rindā, lai vārds nav nogriezts · izdarīts · 0.62.1 testa vidē
- PZ-150 · 12-28 · Dalībnieka telefons · Vairākus telefonus pievienojot šaurākā ekrānā, saturs nedrīkst iziet no rāmja · izdarīts · 0.49.2 publicēts
- PZ-151 · 12-28 · Rezultāti · Kļūdainu trāpījumu vadītājs var neieskaitīt; dalībnieka atskaņošana tāda pati kā vadītājam (B06, B09) · izdarīts · 0.48.0, publicēts 0.49.2
- PZ-152 · 12-28 · Rezultāti · Atskaņošana un „Analizēt” vienā rindā; analīzē arī milimetri · izdarīts · 0.49.0, publicēts
- PZ-153 · 12-28 · Trāpījumu uztveršana un mērķi · Tveršanas slēdzis arī katra dalībnieka logā, kopējais paliek iestatījumos; arī individuāli · izdarīts · 0.51.0 testa vidē
- PZ-154 · 12-28 · Trāpījumu uztveršana un mērķi · Tveršanas zonas stūrus velk ar rokturiem brīvā formā · izdarīts · 0.51.0 testa vidē
- PZ-155 · 12-28 · Trāpījumu uztveršana un mērķi · Vairāki netveršanas laukumi (piemēram, atspīdumiem), sarkani svītroti, maināmi · izdarīts · 0.51.0 testa vidē; tu pārbaudīji
- PZ-156 · 12-28 · Trāpījumu uztveršana un mērķi · Skata poga „tuvināt mērķi / pilns skats” ar skaidrojumu un iespēju turpināt bez funkcijas · izdarīts · 0.51.0 testa vidē
- PZ-157 · 12-28 · Trāpījumu uztveršana un mērķi · Vienai personai vairāki mērķi; sēriju skaitīšanu (kopā vai katrā) izvēlas lietotājs vai vadītājs · izdarīts · 0.52.0 testa vidē
- PZ-158 · 12-28 · Trāpījumu uztveršana un mērķi · Katram dalībniekam sava lāzera krāsa (noklusējums no iestatījumiem) un savs netveršanas laukums · izdarīts · 0.55.0 testa vidē; ar īstu lāzeru nav apstiprināts
- PZ-159 · 12-28 · Trāpījumu uztveršana un mērķi · Lāzeru atšķiršanas pamats arī IR viļņiem un filtriem · vēl nav izdarīts · Krāsu atšķiršana ir; IR variants nav būvēts
- PZ-160 · 12-28 · Trāpījumu uztveršana un mērķi · Telefona kadru skaita brīdinājums · izdarīts · 0.55.0 testa vidē
- PZ-161 · 12-28 · Trāpījumu uztveršana un mērķi · Telefons īsi glabā noķertus trāpījumus, ja uzreiz nevar nodot datoram · vēl nav izdarīts · Plānots, nav būvēts
- PZ-162 · 12-28 · Trāpījumu uztveršana un mērķi · Noskaidrot, vai pazudušam šāvienam ir reāls pamats (arī man tā gadījies) · nav zināms · Cēlonis atrasts: par maz kadru no telefona; gaismas ietekme nav pārbaudīta
- PZ-163 · 12-28 · Trāpījumu uztveršana un mērķi · 10 s atskaite: ja mērķi neredz, laukums paplašinās un atpakaļ; vidū skaidrojums; logā slēdzis un laiks · izdarīts · 0.65.0 testa vidē 29.12.; gaida tavu aprobāciju
- PZ-164 · 12-28 · Trāpījumu uztveršana un mērķi · Zonu un laukumus jāvar mainīt un noņemt arī testa režīmā; rāmim ap mērķi jābūt redzamam · izdarīts · 0.61.0 testa vidē
- PZ-165 · 12-28 · Kameras, tuvināšana un logu izkārtojums · Kameras attēla spoguļošana · izdarīts · 0.55.1, testa vidē kopš 0.61.0
- PZ-166 · 12-28 · Kameras, tuvināšana un logu izkārtojums · Tuvināšana logā: viena poga ar pārvietojamu lodziņu, ritenītis, vilkšana, atcelt · izdarīts · 0.53.0–0.55.0 testa vidē
- PZ-167 · 12-28 · Kameras, tuvināšana un logu izkārtojums · Iespēja palielināt skatu, nemainot loga izmēru, un pārbīdīt ar peli · izdarīts · 0.61.0 testa vidē
- PZ-168 · 12-28 · Kameras, tuvināšana un logu izkārtojums · Tuvināšanas pogu pārcelt no attēla vidus uz normālu vietu · izdarīts · 0.61.1 testa vidē
- PZ-169 · 12-28 · Kameras, tuvināšana un logu izkārtojums · Vairākas kameras vienai personai taktiskiem uzdevumiem (aiz stūra), abos režīmos · izdarīts · 0.56.0 un 0.64.0 testa vidē; gaida tavu aprobāciju
- PZ-170 · 12-28 · Kameras, tuvināšana un logu izkārtojums · Kameras gan telefoni, gan USB · izdarīts · 0.56.0–0.64.0 testa vidē; pārbaudīts ar imitāciju
- PZ-171 · 12-28 · Kameras, tuvināšana un logu izkārtojums · IP kameras ieplānot nākotnē · vēl nav izdarīts · Plānā, nav būvēts
- PZ-172 · 12-28 · Kameras, tuvināšana un logu izkārtojums · Līdz 12 mērķiem katram · izdarīts · 0.62.0 testa vidē; uz papīra 5.–12. komplekts nav pārbaudīts
- PZ-173 · 12-28 · Kameras, tuvināšana un logu izkārtojums · Izlikt citu kameru lielajā logā, sadalīt to pa kamerām, abus mērķus vienā logā · izdarīts · 0.62.0 testa vidē
- PZ-174 · 12-28 · Kameras, tuvināšana un logu izkārtojums · Maināmi paneļu platumi ar rokturi, kā RouteMaster · izdarīts · 0.62.0 testa vidē
- PZ-175 · 12-28 · Kameras, tuvināšana un logu izkārtojums · Lielajā laukumā var pievienot logus, vismaz 10 · izdarīts · 0.62.0 testa vidē
- PZ-176 · 12-28 · Vingrinājumi, projektors un Studio · Studio: izvēlas mērķi un skaitu, sagatavo lapas ar dažādiem stūru kodiem · izdarīts · 0.60.0 testa vidē; uz papīra nav drukāts
- PZ-177 · 12-28 · Vingrinājumi, projektors un Studio · Studio sava redzama ieeja rīkā · izdarīts · 0.60.0 testa vidē
- PZ-178 · 12-28 · Vingrinājumi, projektors un Studio · Poga drukāt visu bibliotēku, ar izvēli, cik mērķus ar atšķirīgiem kodiem · izdarīts · 0.60.0 testa vidē
- PZ-179 · 12-28 · Vingrinājumi, projektors un Studio · Kamera atpazīst arī 5.–48. kodu komplektu un skaita punktus pēc zonām · izdarīts · 07-07, 07-08: testa vidē kopš 0.86.0 (imitācija); gaida AP-180, AP-181
- PZ-180 · 12-28 · Vingrinājumi, projektors un Studio · „?” skaidrojumi pie izvēlēm visā rīkā, kā Dropbox · izdarīts · 0.58.0, testa vidē kopš 0.61.0
- PZ-181 · 12-28 · Vingrinājumi, projektors un Studio · Balss komandas · izdarīts · K-10, 0.81.0 testa vidē; pilnveidojums K-21 (0.82.0)
- PZ-182 · 12-28 · Konts un turpmākie posmi · Google pieslēgšanos izveidošu pēc pašreizējām izmaiņām · izdarīts · 04-03, 04-04: testa vidē kopš 0.84.0; gaida AP-165, AP-166
- PZ-183 · 12-28 · Konts un turpmākie posmi · Cenas, licences un juridiskās lietas vēlāk · vēl nav izdarīts · Atlikts pēc tava vārda
- PZ-184 · 12-28 · Konts un turpmākie posmi · Izglītības sadaļu neturpināt, atstāt arhīvā · izdarīts · Lēmums izpildīts
- PZ-185 · 12-28 · Progresa lapa un DRYRAY CONTROL · Lapa, kur redzams viss plāns, posmi, idejas, progress, izdarītais un darāmais · izdarīts · DRYRAY CONTROL darbojas
- PZ-186 · 12-28 · Progresa lapa un DRYRAY CONTROL · Vienmēr nošķirt uzbūvēts, testēts, publicēts un manis apstiprināts · izdarīts · Lapā rādīts atsevišķi
- PZ-187 · 12-28 · Progresa lapa un DRYRAY CONTROL · Redzams, kas gaida manu lēmumu · izdarīts · Sadaļa „Lēmumi”
- PZ-188 · 12-28 · Progresa lapa un DRYRAY CONTROL · Lapai jābūt lasāmai AI, un dokumentos saite uz to · izdarīts · PR 37 apvienots
- PZ-189 · 12-28 · Progresa lapa un DRYRAY CONTROL · Lapas dizains: īstais logo, viss ekrāns, teksti nepārklājas · izdarīts · Izlabots; CONTROL pārbaudīts datorā un šaurā logā
- PZ-190 · 12-28 · Progresa lapa un DRYRAY CONTROL · Aprobāciju atzīmēt lapā ar komentāriem un attēliem, glabāt privātā GitHub repozitorijā · izdarīts · CONTROL 1.1.0, saglabāšana pārbaudīta ar testa datiem
- PZ-191 · 12-28 · Progresa lapa un DRYRAY CONTROL · Katrai testa versijai aprobācijas punkti; tā dara visi aģenti · izdarīts · Ierakstīts noteikumos; 29.12. lēmums: tikai CONTROL
- PZ-192 · 12-28 · Progresa lapa un DRYRAY CONTROL · Privāts DRYRAY CONTROL ar astoņām sadaļām, atsevišķa izvietošana · izdarīts · Darbojas
- PZ-193 · 12-28 · Progresa lapa un DRYRAY CONTROL · CONTROL atlikušās nepilnības C01–C11 · izdarīts · CONTROL 1.1.0
- PZ-194 · 12-29 · Vadītāja nodarbība · Loga pogas izkārtot pa visu platumu (vispirms makets; izvēlējies B), platā ekrānā atstāt kā bija · izdarīts · 0.66.0 testa vidē
- PZ-195 · 12-29 · Vadītāja nodarbība · Vadītājam iespēja noņemt dalībnieku no pozīcijas priekšlaikus · izdarīts · 0.67.0, testa vidē; gaida tavu pārbaudi
- PZ-196 · 12-29 · Trāpījumu uztveršana un mērķi · Brīvs logs nedrīkst aizņemt mērķi; mērķi meklē, un to var pārlikt uz citu logu · izdarīts · 0.66.0 testa vidē
- PZ-197 · 12-29 · Trāpījumu uztveršana un mērķi · Mērķu pogas 10–12 nedrīkst lūzt; iestatījumu paneli platāku · izdarīts · 0.66.0 testa vidē
- PZ-198 · 12-29 · Kameras, tuvināšana un logu izkārtojums · Kameras veidu (parastā vai global shutter) izvēlēties katrai kamerai · izdarīts · 0.71.0 testa vidē; gaida tavu pārbaudi
- PZ-199 · 12-29 · Kameras, tuvināšana un logu izkārtojums · Telefona kamerai izvēle tikai priekšējā vai aizmugurējā · izdarīts · 0.71.0 testa vidē; gaida tavu pārbaudi
- PZ-200 · 12-29 · Kameras, tuvināšana un logu izkārtojums · Vairākas kameras un katrā vairāki mērķi (papildu iespēja), ar izlabotu skaidrojumu · izdarīts · 0.71.0 testa vidē; gaida tavu pārbaudi
- PZ-201 · 12-29 · Progresa lapa un DRYRAY CONTROL · Tumšā, gaišā un sistēmas tēma, palielināms teksts CONTROL visās sadaļās; testa un publisko rīku neaiztikt · izdarīts · CONTROL 1.2.0; gaida tavu vērtējumu
- PZ-202 · 12-29 · Progresa lapa un DRYRAY CONTROL · Aprobācijā pievienot bildes un uz tām norādīt kļūdas · izdarīts · CONTROL 1.3.0; gaida tavu vērtējumu
- PZ-203 · 12-29 · Progresa lapa un DRYRAY CONTROL · Manus sarunā pateiktos punktus, arī vecos, ielikt aprobācijā ar parakstu „no Claude saziņas” · izdarīts · Šī sadaļa
- PZ-204 · 12-29 · Kameras, tuvināšana un logu izkārtojums · Kad rāda „Mērķis nav redzams”, jāsākas atskaitei un laukam jāpaplašinās; 0.65.0 tā nenotiek (kļūda) · izdarīts · Labots 0.66.1, testa vidē; gaida tavu pārbaudi (B-05)
- PZ-205 · 12-29 · Kameras, tuvināšana un logu izkārtojums · Ja redz vienu stūra kodu un rāda „Mērķis nav redzams”, atskaitei jāsākas · izdarīts · 0.66.1 testa vidē
- PZ-206 · 12-29 · Trāpījumu uztveršana un mērķi · Vajag iespēju iziet no režīma „tver ap mērķi” · izdarīts · 0.66.2, testa vidē; gaida tavu pārbaudi
- PZ-207 · 12-29 · Kameras, tuvināšana un logu izkārtojums · Loga izmēru maiņas rokturus vajag arī vadītāja logos (0.65.0 to nebija) · izdarīts · 0.67.0, testa vidē; gaida tavu pārbaudi
- PZ-208 · 12-29 · Kameras, tuvināšana un logu izkārtojums · Vai var pacelt dalībnieku skaitu virs 4, ja vienam scenārijam ir vairāk mērķu · izdarīts · 0.71.0 testa vidē; gaida tavu pārbaudi
- PZ-209 · 12-29 · Trāpījumu uztveršana un mērķi · Kontroles lapa jātver un jārāda katra dalībnieka logā kā atsevišķs lodziņš, ko var pārvietot (paraugā sarkans kvadrāts) · izdarīts · 0.67.1–0.69.0, testa vidē; gaida tavu pārbaudi
- PZ-210 · 12-29 · Trāpījumu uztveršana un mērķi · Kontroles lapai jādarbojas visos scenārijos; var būt vairākas lapas: universāla vai tikai izvēlētam dalībniekam, ar savu darbības apgabalu · izdarīts · 0.67.1–0.69.0, testa vidē; gaida tavu pārbaudi
- PZ-211 · 12-29 · Trāpījumu uztveršana un mērķi · Trāpījumu tveršana ap mērķi nedrīkst traucēt iedarbināt caur kontroles lapu: apgabals apiet lapu, ja tā parādās · izdarīts · 0.67.1–0.69.0, testa vidē; gaida tavu pārbaudi
- PZ-212 · 12-29 · Vingrinājumi, projektors un Studio · Jāuzlabo Studio, lai tur visu var sakoriģēt; uz Studio daļām tikt uzreiz no logiem, un Studio saprot, kurš logs to atver, un rāda tā loga iestatīšanu; no augšējā paneļa atveras kopējais Studio · vēl nav izdarīts · 07-09, 07-12 testa vidē kopš 0.83.0; atlikušais: saraksts „Nav” docs/uzdevumi/07_studio.md
- PZ-213 · 12-29 · Vingrinājumi, projektors un Studio · Studio vajag vizualizācijas un skaidrojumus, kā tas darbosies · vēl nav izdarīts · Priekšskatījums un skaidrojumi Studio ir kopš 0.71.0–0.83.0; vai ar to pietiek, pasaki, pārbaudot AP-160 līdz AP-163
- PZ-214 · 12-29 · Darba kārtība un projekta noteikumi · Uzdevums F01–F10: režīmu sakārtošana un rezultāti pa mērķiem · izdarīts · 0.71.0 un 0.72.0 testa vidē; gaida tavu pārbaudi
- PZ-215 · 12-29 · Sākuma ekrāns, dizains un saskarne · Ieviest ceļvedi (līdzīgu RouteMaster), lai lietotājs var aptvert visu funkcionalitāti · izdarīts · 0.74.0 testa vidē (interaktīvs); gaida tavu pārbaudi
- PZ-216 · 12-29 · Vingrinājumi, projektors un Studio · Studio papildinājums ST01–ST16: scenāriju un konfigurāciju vide · vēl nav izdarīts · Scenāriji, profili, jauktie vingrinājumi un trases testa vidē (0.71.0–0.86.0); atlikušais: saraksts „Nav” docs/uzdevumi/07_studio.md
- PZ-217 · 12-29 · Darba kārtība un projekta noteikumi · Ielikt 22 nākotnes idejas (NA01–NA22) kā priekšlikumus, izstrādi nesākt · izdarīts · CONTROL plānā, grupa «Nākotnes priekšlikumi», un prasību reģistrā
- PZ-218 · 12-29 · Darba kārtība un projekta noteikumi · NA12 neatcelt, pārcelt uz P4; video joprojām neieraksta un serverī neglabā; izstrādi nesākt · izdarīts · CONTROL (NA12, L15) un dokumenti zarā
- PZ-219 · 12-29 · Darba kārtība un projekta noteikumi · NA23: ārējo sensoru un trigeru (mēlīte, pārlādēšana, magazīnas maiņa) savietojamības izpēte, P3; izstrādi nesākt · izdarīts · CONTROL plānā un dokumenti zarā
- PZ-220 · 12-29 · Darba kārtība un projekta noteikumi · NA24–NA27: ražotāju sadarbība, oficiālās API, partnerības un saderības pārvaldība kā P3 priekšlikumi; izstrādi nesākt, ar ražotājiem nesazināties · izdarīts · CONTROL plānā un dokumenti zarā
- PZ-221 · 12-29 · Darba kārtība un projekta noteikumi · Sakārtot visu dokumentāciju, lai jebkurš AI var turpināt · izdarīts · docs/SAKT_SEIT.md zarā claude/project-thread-bpo023 un main
- PZ-222 · 12-30 · Darba kārtība un projekta noteikumi · Pilnīga projekta saglabāšana, lai to var pārņemt jebkurš īpašnieka autorizēts AI, konts vai cilvēks, arī iepriekšējais pēc atgriešanās (zari, funkciju un prasību reģistri, aprobācijas plāns; viena uzskaite). P16–P25 aprobācijas režīmu vēl nesākt; Outland ir tikai pašlaik paredzētais nākamais izstrādātājs · izdarīts · P14 izdarīts 30.12.; dokumentācija zarā r9jpnf, sākums docs/SAKT_SEIT.md
- PZ-223 · 12-30 · Darba kārtība un projekta noteikumi · Pārņemšanas pārbaude P14, audita nepilnības A01–A09 un pēc tam integrētais aprobācijas režīms P16–P25 testa vidē · izdarīts · P14 un A01–A19 izdarīti; P16–P25 (K-19) testa vidē kopš 31.12.
- PZ-224 · 12-30 · Darba kārtība un projekta noteikumi · Integrētā aprobācija un izstrādes konsolidācija: viena testa vide, slēdzis augšējā joslā, vienota datu uzskaite, zaru apvienošana pēc P16–P25, izstrāde paralēli aprobācijai, pakāpeniska publicēšana · izdarīts · Lēmumi L20–L23; K-19 un K-20 testa vidē; izstrāde paralēli turpinās
- PZ-225 · 12-30 · Darba kārtība un projekta noteikumi · Neatkarīgā audita papildinājums A10–A19 · izdarīts · Izdarīts: docs/nodosana/STATUSS.md
- PZ-226 · 12-31 · Darba kārtība un projekta noteikumi · Izstrādi turpināt paralēli aprobācijai pēc 13 posmu plāna; darbus balstīt uz vienoto testa zaru · izdarīts · Darbs W20; noteikums AGENTS.md
- PZ-227 · 12-31 · Apmācība un kļūdu analīze · Ceļvedī labot drošības soli, dalībnieku iestatījumu skaidrojumu un tukšos robus · izdarīts · 0.74.1 (B-07, B-08, B-09), testa vidē
- PZ-228 · 12-31 · Rezultāti · Pēc katra vingrinājuma visur rādīt grafisko mērķi ar trāpījumiem, atskaņošanu, analīzi un pārējos rezultātus · izdarīts · 0.78.0 (B-10), 0.81.0 testa vidē
- PZ-229 · 12-31 · Vingrinājumi, projektors un Studio · Katram vingrinājumam savi mērķi, nevis jebkurš; „Atmiņā” iekrāsojas konkrētas figūras · izdarīts · 0.79.0 (B-12), 0.81.0 testa vidē
- PZ-230 · 12-31 · Vingrinājumi, projektors un Studio · „Atmiņā” iekrāsot visu lapu kā citiem un atsevišķi figūras · izdarīts · 0.81.0 testa vidē
- PZ-231 · 12-31 · Vingrinājumi, projektors un Studio · Vingrinājumu sarakstā rādīt vajadzīgās lapas attēlu · izdarīts · 0.81.0 testa vidē
- PZ-232 · 12-31 · Vingrinājumi, projektors un Studio · „Ķīlniekā” un „Ķīlnieka duelī” izcelt uzbrucēju · izdarīts · 0.81.0 testa vidē
- PZ-233 · 12-31 · Trāpījumu uztveršana un mērķi · Vadības lapas pogas slikti uztver lāzeru; jāder īsam uzplaiksnījumam un ieslēgtam lāzeram · izdarīts · B-11, 0.81.0 testa vidē; ar īstu lāzeru vēl jāapstiprina
- PZ-234 · 12-31 · Trāpījumu uztveršana un mērķi · Vadības lapas lodziņš lielāks, ar maināmu izmēru, stūru kodiem, krāsotu laukumu un skaidru pogas stāvokli · izdarīts · 06-22, 0.81.0 testa vidē
- PZ-235 · 12-31 · Trāpījumu uztveršana un mērķi · Rādīt, kuru vadības lapu pielieto · izdarīts · 06-24, 0.81.0 testa vidē
- PZ-236 · 12-31 · Trāpījumu uztveršana un mērķi · Vadības lapai sarkanā maska un starta atskaite kā pogai · izdarīts · 06-24, 0.81.0 testa vidē
- PZ-237 · 12-31 · Kameras, tuvināšana un logu izkārtojums · Rokturi starp logiem redzamāki, ar līniju visā augstumā · izdarīts · 06-23: rokturi 0.81.0 testa vidē; līnija visā augstumā 0.82.0 testa vidē
- PZ-238 · 12-31 · Kameras, tuvināšana un logu izkārtojums · Kamera nav atrasta, aizsegta vai mērķis nav redzams: animētas kartītes programmas dizainā · izdarīts · 0.81.0 testa vidē
- PZ-239 · 12-31 · Kameras, tuvināšana un logu izkārtojums · „Nav īstais mērķis”: animēta kartīte un lodziņš ar atrasto lapu; figūras uz nepareizas lapas nezīmē · izdarīts · 0.82.0 testa vidē
- PZ-240 · 12-31 · Kameras, tuvināšana un logu izkārtojums · Krāsojums, kodi un brīdinājumi visiem personas mērķiem; attēla pogas rindā gar augšu · izdarīts · 0.82.0 testa vidē
- PZ-241 · 12-31 · Kameras, tuvināšana un logu izkārtojums · „Netvert” pietuvina katru mērķi savā loga daļā · izdarīts · 06-27, 0.82.0 testa vidē
- PZ-242 · 12-31 · Trāpījumu uztveršana un mērķi · Kad mērķis pazūd, atiet no pietuvinājuma un meklē citu; par brīvu mērķi jautā, jaunu vai iepriekšējo ņem automātiski · izdarīts · 06-27, 0.82.0 testa vidē
- PZ-243 · 12-31 · Trāpījumu uztveršana un mērķi · Mērķa maiņa sērijas laikā, saglabājot iepriekšējos trāpījumus; ar slēdzi · izdarīts · 06-27, 0.82.0 testa vidē
- PZ-244 · 12-31 · Trāpījumu uztveršana un mērķi · Divas lapas ar vienu numuru: ņemt derīgo; drukājot dot nākamo numuru; atšķirt lapas pēc koda · izdarīts · 06-28, 0.82.0 testa vidē. Vecās lapas der tālāk
- PZ-245 · 12-31 · Trāpījumu uztveršana un mērķi · Vadības lapa jāpieņem visos vingrinājumos; lodziņš līdz loga augšai · izdarīts · 06-25, 0.82.0 testa vidē
- PZ-246 · 12-31 · Trāpījumu uztveršana un mērķi · Roka nospiež vadības lapas pogas; aizsardzību atstāt un testēt vairāk · vēl nav izdarīts · B-13: divi trāpījumi pogai 0.82.0 testa vidē; jāpārbauda ar īstu roku un kameru
- PZ-247 · 12-31 · Trāpījumu uztveršana un mērķi · Vadības lapas pogai divi trāpījumi; iestatījumos var izvēlēties vienu · izdarīts · 0.82.0 testa vidē
- PZ-248 · 12-31 · Trāpījumu uztveršana un mērķi · Vadības lapu iekrāsot arī lielajā skatā; kodu cipari un trāpījumu punkti pēc lapas izmēra · izdarīts · 06-26, 0.82.0 testa vidē
- PZ-249 · 12-31 · Vingrinājumi, projektors un Studio · Balss: „Uguni!” sāk un turpina, „Stop!” aptur; pie pogām programma saka to pašu · izdarīts · K-10, 0.81.0 testa vidē
- PZ-250 · 12-31 · Vingrinājumi, projektors un Studio · Balss apmācība: sava balss un savi vārdi, ne tikai angliski; uztvert no attāluma; skaņas stipruma rādītājs · izdarīts · K-21, 0.82.0 testa vidē
- PZ-251 · 12-31 · Vingrinājumi, projektors un Studio · Jaukts vingrinājums Studio: pats izvēlos vingrinājumus un lapas; punkti katrai lapai un kopā · izdarīts · 07-13, 0.82.0 testa vidē; pagaidām tikai individuālajā vidē
- PZ-252 · 12-31 · Trāpījumu uztveršana un mērķi · Sarkanā maska un piesardzība pēc kustības ir ar nolūku pret viltus šāvieniem: saglabāt · izdarīts · Ierakstīts pie 11-08 un K17
- PZ-253 · 12-31 · Publicēšana, testi un infrastruktūra · Viena kopīga versija ar visiem labojumiem, nevis vairākas mazas · izdarīts · 0.81.0; tāpat dara ar 0.82.0
- PZ-254 · 12-31 · Publicēšana, testi un infrastruktūra · Ja pārbaude neiziet, salabot, atkārtot to daļu un likt testa vidē; pēc limita turpināt · izdarīts · Abas ir testa vidē
- PZ-255 · 12-31 · Darba kārtība un projekta noteikumi · Dokumentāciju uzturēt visu laiku: kas izdarīts, kas jādara, kur ko meklēt · izdarīts · docs/HANDOFF.md; sadaļa „turpināt no šejienes”
- PZ-256 · 12-31 · Progresa lapa un DRYRAY CONTROL · CONTROL progresu atjaunot visu laiku un pārskatīt visu sarakstu · izdarīts · 31.12. pārskatīts: piezīmes, zari, darbi, versijas, defekti
- PZ-257 · 01-01 · Trāpījumu uztveršana un mērķi · Balss komandas strādā diezgan labi kopumā · izdarīts · Īpašnieka novērojums testa vidē 0.82.0, ne soļa apstiprinājums; docs/nodosana/STATUSS.md
- PZ-258 · 01-01 · Trāpījumu uztveršana un mērķi · Darbojas sarkanais lāzers · izdarīts · Īpašnieka novērojums testa vidē 0.82.0, ne soļa apstiprinājums; docs/nodosana/STATUSS.md
- PZ-259 · 01-01 · Trāpījumu uztveršana un mērķi · Darbojas netveršanas zona · izdarīts · Īpašnieka novērojums testa vidē 0.82.0, ne soļa apstiprinājums; docs/nodosana/STATUSS.md
- PZ-260 · 01-01 · Sākuma ekrāns, dizains un saskarne · Kamēr programma neielādējas, rāda nepareizu informāciju · izdarīts · B-14 labots 0.84.0; gaida tavu pārbaudi
- PZ-261 · 01-01 · Darba kārtība un projekta noteikumi · Sakārtot dokumentāciju pirms paralēlā darba; izdarīto neuzdot vēlreiz · izdarīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/nodosana/PARALELA_IZSTRADE.md
- PZ-262 · 01-01 · Konts un turpmākie posmi · Reģistrācija tikai ar Google; dati lietotāja Google Drive · izdarīts · L28, L29: 04. posms testa vidē kopš 0.84.0; gaida aprobāciju
- PZ-263 · 01-01 · Konts un turpmākie posmi · Divi izmēģinājumi, dati pēc tiem saglabājas; licences manuāli no īpašnieka paneļa; apliecība 30 dienas · izdarīts · L30–L32: 10-01, 10-03, 10-04 testa vidē no 0.85.0; izmēģinājumu datus groza L50; gaida aprobāciju
- PZ-264 · 01-01 · Konts un turpmākie posmi · Arduino un citi ārējie mērķi pēc 1.0 · vēl nav izdarīts · Lēmums L33; plāns atjaunots
- PZ-265 · 01-01 · Darba kārtība un projekta noteikumi · 1.0 iespējami drīz, ap janvāra vidu, neizlaižot pārbaudes · vēl nav izdarīts · docs/nodosana/PLANS_1_0.md
- PZ-266 · 01-01 · Konts un turpmākie posmi · Katram vadītājam šobrīd sava licence · izdarīts · L35: 0.85.0; kopš 0.89.0 viena pilna licence katram kontam
- PZ-267 · 01-01 · Konts un turpmākie posmi · Visam jāstrādā bez interneta, arī lāzera uztveršanai · vēl nav izdarīts · Lēmums L36; prasības 03-15 un 03-14
- PZ-268 · 01-01 · Konts un turpmākie posmi · Nodarbību dati starp ierīcēm caur Google Drive, kā RouteMaster; 1.0 versijai, vēlāk pārdomās · izdarīts · 04-08 testa vidē kopš 0.84.0; gaida aprobāciju
- PZ-269 · 01-01 · Darba kārtība un projekta noteikumi · Trases Outland kontam pēc Studio, pārējo sadala Jāņa konts; Studio drīkst mainīt sagatavošanas skatu · izdarīts · Lēmumi L38, L39; ierakstīts darba plānā
- PZ-270 · 01-01 · Darba kārtība un projekta noteikumi · Arī Outland konts drīkst likt versijas testa vidē, kā līdz šim · izdarīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/nodosana/PARALELA_IZSTRADE.md 7. sadaļa
- PZ-271 · 01-01 · Darba kārtība un projekta noteikumi · Sagatavot plānu, ko dara Jāņa konts un ko Outland konts · izdarīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/nodosana/PARALELA_IZSTRADE.md 3. sadaļa
- PZ-272 · 01-01 · Google konts un sinhronizācija · Google pieslēgšanās jādarbojas arī publiskajā versijā · vēl nav izdarīts · Klientā ir publiskā adrese; darbosies pēc publicēšanas un „Publish app” Google konsolē
- PZ-273 · 01-02 · Licences · Beta testētāja statuss un terminēta bezmaksas licence; ADMIN: izsniegšana, pagarināšana, atsaukšana, filtrs, statistika; nodalīts no administratora tiesībām un testa vides piekļuves (L43) · izdarīts · 10-03 testa vidē kopš 0.85.0; gaida AP-173
- PZ-274 · 01-02 · Licences · Beta testētāju programma 1.0: obligātās anketas ar ADMIN veidotāju, ierobežo tikai jaunu sesiju, bezsaistes nosūtīšana, statistika un CSV, nosacījumi pirms aktivizēšanas, beta licences apturēšana un pārveidošana (L44) · izdarīts · Testa vidē kopš 0.87.0; gaida AP-183 līdz AP-186
- PZ-275 · 01-02 · Licences · Lietotāju uzskaite pie iekšējā DRYRAY ID, ne Google; vēlāk citi pieteikšanās veidi bez automātiskas apvienošanas pēc e-pasta (L45) · izdarīts · Testa vidē 0.88.0; nav aprobēts
- PZ-276 · 01-02 · Licences · Vienots Google konta, 2 izmēģinājumu, licences un ADMIN ceļš; kontrole ieslēgta pēc pārbaudēm (L46) · izdarīts · Testa vidē 0.88.0; nav aprobēts
- PZ-277 · 01-02 · Licences · Konsolidētais uzdevums pēc CADET.LV Accounts & Licensing Standard V1.0 (S01–S18); 14 dienu licences pēctermiņš atcelts · vēl nav izdarīts · Spēkā V1.2 (L51). Atlikušais pa S01–S18: audits 02.01., https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-huyjps/docs/HANDOFF.md
- PZ-278 · 01-02 · Licences · Vēlāk, kad būs automātiskie maksājumi: maksājumu sniedzēja kartes nospiedums un 3-D Secure pret atkārtotiem izmēģinājumiem. Karte nedod pārbaudītus personas datus; identitātes pārbaude būtu atsevišķs maksas pakalpojums · vēl nav izdarīts · Tikai ideja, nekas nav jābūvē
- PZ-279 · 01-02 · Sākuma ekrāns, dizains un saskarne · Pirms pieslēgšanās sadaļa ar informāciju par rīku, Google poga sākuma lapas dizainā, interaktīvs šūnu fons, abonementu kartītes (individuālā un organizācijas) · vēl nav izdarīts · Tikai makets, gaida tavu lēmumu; nekas nav būvēts; reģistrs zarā claude/project-thread-2t884f

## Kļūdas

- F01 · Sēriju un piegājienu iestatījumi · «nevar mainīt sērijas un piegājienus pie pozīcijas sadalas» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F02 · Kameru mērķu dublēšanās (telefons un dators) · «telefona kamera un datora kamera abas uzvver vienu mērķi un tas jāmaina manuāli jābūt automātiskai pārbaudei kurš mērķis paņemts un to neņem cita kamera» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F08 · Komandas „Pie mērķiem!” trūkstošais skaidrojums · «pie mērķiem komandai vispār nav skaidrojums tur jābūt skaidrojumam (doties pie saviem mērķiem norādītajā kārtībā piemēram gar labo malu pie mērķiem visi dalībnieki iet gar šautuves malu līdz mērķa līnijai, taisni pie mērķiem dalībnieks iet taisni pa šautuvi sava mērķa virzienā)» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F09 · Sagatavošanās / izejas līnijas komandas skaidrojums · «komandai uz sagatavošanās līniju solos marš arī nav skaidrojuma tur jābūt ka dalībnieks no starta līnijas dodas uz sagatavošanās līniju dublējot komandu. sagatavošanās līniju sauc arī par izejas līniju tātad vajag sagatavošanās / izejas līnija.» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F11 · Interaktīvās pamācības kustības problēma · «mēlītes nospiediena interaktīvā dala ir loti slikta tur nav veidots vienota dizaina risinājums bet paņemta skices dizains pie tam viņa darbojas pilnīgi nepareizi jo pēlīte stiepjas nevis kustas normāli un vispār uz otru pusi obligāti pārstrādāt!» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F15 · Pievienošanās nodarbībai · «sākumekrānā jāsakārto man ir kods un valodas pogu izvietojums šobrīd viņi ir vienā rindā bet vajag atdalīt un nolikt man ir kods zem valodas izveles man ir kods jāmaina uz pievienoties nodarbībai un jāiestrādā ne tikai īsā koda lauks bet arī qr skenēšana» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F16 · Vienotais QR skeneris visā rīkā · «qr skenēšanas logu ar animāciju ņemt no routemaster tur ir labs pilnekrāna dizains skenerim ar animētu līniju šim projektam gribu to pašu un lai animētā līnija ir sarkana un ar tādu kā plūstošu sekojošu ēnu kas līnijai iet līdzi ja līnija iet uz augšu tad ēna ir lejā un seko līnijai ja līnija iet uz leju tad ēna ir augšā un seko līnijai šādu skeneri vajag visā rīkā kā rutemaster» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F17 · Savienojuma atjaunošana datorā un telefonā · «poga atjaunot savienojumu nedarbojas un tāda nav telefonam» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F19 · Viena kamera, vairāki dalībnieki · «kad lieto vienu kameru arī nav automātiska mērķa paņemšana katram dalībniekam savs» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F20 · Dublēta mērķa un rezultātu datu problēma · «rodas gadījumi ka katram dalībniekam ir viens un tas pats mērķis vajag ieviest drošības pārbaudes lai tā nenotiktu pie nevienas lietotāja darbības un automātiski to novērstu ja tas parādas kameras skatā» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F21 · Paziņojumu logs · «paziņojuma logs neaizveras ja uzspiež ārpus tā vajag lai aizveras» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F22 · Dalībnieka statuss pirms pozīcijas apstiprināšanas · «dalībnieks nav ieņēmis pozīciju un viņam jau nāk ziņojumi par mrķi viņš vēl nevar būt piesaistīts pozīcijai kamēr neapstiprina ar esmu pozīcijā» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F23 · Manuālās izvēles konflikts · «pieliku arī attēlu kas tieši un nepārprotami parāda ka mērķis viens abiem dalībniekiem ieviest arī manuālas pārslēkšanas drošību ka aizņemts mērķis nav pieejams citam šāvējam» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- F24 · QR skeneris pēc dalības beigām · «kad dalība pabeigta arī jābūt pogai uz qr skeneri nevis tikai īsias kods» (Tavi vārdi) · konstatēta 2026-12-26 0.46.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.47.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- K1 · Nekustīgs gaišs laukums bloķē trāpījumus · «Nekustīgs gaišs laukums bloķē trāpījumus» (Audita formulējums, ne tavs) · konstatēta 2026-12-22 0.12.0 · prioritāte augstākā · Claude · Plānots · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- K2 · IR profils bez manuālas ekspozīcijas neieskaita punktus · «IR profils bez manuālas ekspozīcijas neieskaita punktus» (Audita formulējums, ne tavs) · konstatēta 2026-12-22 0.12.0 · prioritāte augstākā · Claude · Plānots · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- K3 · Punkta vieta nobīdās uz augšu un pa kreisi · «Punkta vieta nobīdās uz augšu un pa kreisi» (Audita formulējums, ne tavs) · konstatēta 2026-12-22 0.12.0 · prioritāte būtiska · Claude · Plānots · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- K4 · Auto kalibrācija lietoja nepareizu fona vērtību · «Auto kalibrācija lietoja nepareizu fona vērtību» (Audita formulējums, ne tavs) · konstatēta 2026-12-22 0.13.0 · prioritāte būtiska · Claude · Gaida Jāņa aprobāciju · labota 0.21.4 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- K5 · Liels gaišs laukums tiek ieskaitīts · «Liels gaišs laukums tiek ieskaitīts» (Audita formulējums, ne tavs) · konstatēta 2026-12-22 0.12.0 · prioritāte būtiska · Claude · Plānots · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- K6 · Krāsu filtrs neietekmē galveno detektoru · «Krāsu filtrs neietekmē galveno detektoru» (Audita formulējums, ne tavs) · konstatēta 2026-12-22 0.12.0 · prioritāte būtiska · Claude · Plānots · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- K17 · Lāzers pauzes laikā tiek iemācīts kā fona troksnis · «Lāzers pauzes laikā tiek iemācīts kā fona troksnis» (Audita formulējums, ne tavs) · konstatēta 2026-12-23 0.19.0 · prioritāte nav noteikta · Claude · Plānots · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- B-01 · Vairāku telefonu logs iziet ārpus rāmja · «Jālabo, ka iet ārā no kastes, kad pievieno vairāk telefonu šaurākā ekrānā» (Tavi vārdi) · konstatēta 2026-12-28 0.47.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.48.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- B-02 · Telefons kā kamera pazaudē šāvienus pie maza kadru skaita · «Tu to redzēji; atkārtots imitācijā: ~2,5 kadri sekundē, 25 no 30 uzliesmojumiem nepienāk» (Pieraksts, ne tavi vārdi) · konstatēta 2026-12-28 0.49.2 · prioritāte augsta · Claude · Izstrādē · aprobācija: Nav pārbaudīts (0.55.0 ir brīdinājums, ne labojums) · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_PLANS.md
- B-03 · Pamācības dizaina defekti · «aprobāciju neturpinu jo jau pamācībā ir dizaina defekti» (Tavi vārdi) · konstatēta 2026-12-26 0.46.1 · prioritāte nav noteikta · Codex · Gaida Jāņa aprobāciju · labota 0.46.3 · aprobācija: Codex apmācības sadaļu apstiprināji 27.12. · https://github.com/cadet-tools/DrayRay/blob/main/docs/DRYRAY_NEATRISINATIE.md
- B-04 · Automātiskā telefona šāvienu skaita pārbaude ir nestabila · «telefons.cjs reizēm saskaita 10 šāvienus citādi» (Izstrādes pieraksts) · konstatēta 2026-12-28 0.52.0 · prioritāte zema · Claude · Plānots · aprobācija: Nav attiecināms · https://github.com/cadet-tools/DrayRay/actions/runs/52302195228
- B-05 · 0.65.0: atskaite un lauka paplašināšanās nesākas, kad mērķis nav redzams · «Tā tam jādarbojas tagat tā nav» (Tavi vārdi) · konstatēta 2026-12-29 0.65.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.66.1 · aprobācija: Nav pārbaudīts · https://dryray-control.cadet-latvia.workers.dev/#defekti
- B-06 · 0.73.0 ceļvedis: slaidu loģika nav interaktīva · «Noraidīta slaidu loģika: nav interaktīvs, vajag kā RouteMaster» (Tavs vērtējums (nodots no ceļveža pavediena)) · konstatēta 2026-12-29 0.73.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.74.0 · aprobācija: Nav pārbaudīts · https://dryray-control.cadet-latvia.workers.dev/#defekti
- B-07 · Ceļvedis: drošības solis pāriet tālāk, pirms atzīmēti visi drošības lauki · «pie drošības parādās popup to celvedis skaidro bet uzreiz piedāvā iet pie da;lībniekiem un izlaiš ka vajag atzīmēt drošības laukus» (Tavi vārdi (aprobācijas panelis, AP-76)) · konstatēta 2026-12-31 0.74.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.74.1 · aprobācija: Nav pārbaudīts · https://dryray-control.cadet-latvia.workers.dev/#defekti
- B-08 · Ceļvedis: solī „Dalībnieki” nav izskaidroti iestatījumi · «pie daslībnieki celvedis nepaskaidro iestatījumus un uzreiz saka nospiest pogu "uz treniņu"» (Tavi vārdi (aprobācijas panelis, AP-76)) · konstatēta 2026-12-31 0.74.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.74.1 · aprobācija: Nav pārbaudīts · https://dryray-control.cadet-latvia.workers.dev/#defekti
- B-09 · Ceļveža sadaļa: starp kartītēm ir tukši robi · «viss celvedis sadala ir ar robiem tukšumiem» (Tavi vārdi (aprobācijas panelis, AP-76)) · konstatēta 2026-12-31 0.74.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.74.1 · aprobācija: Nav pārbaudīts · https://dryray-control.cadet-latvia.workers.dev/#defekti
- B-10 · Pēc vingrinājuma redzami tikai skaitļi, bez mērķa, atskaņošanas un analīzes · «kādēl izaicinājumā nerāda kā vajag visur grafisko mērķi rezultātus un atskaņošanu un analīzi pārbaudi visus vingrinājumus visut tam jābūt pēc izpildes» (Tavi vārdi (projekta saruna, ar attēlu)) · konstatēta 2026-12-31 0.77.0 · prioritāte augsta · Claude · Gaida Jāņa aprobāciju · labota 0.81.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/tree/claude/project-thread-y45ebm
- B-13 · Rokas aizsardzība vadības lapai nedarbojas līdz galam · «tad atstāj bet fiksē ka nedarbojas līdz galam veiksim testus vairāk» (Tavi vārdi (projekta saruna, 31.12.)) · konstatēta 2026-12-31 0.81.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.82.0 · aprobācija: Nav pārbaudīts · https://dryray-control.cadet-latvia.workers.dev/#defekti
- B-12 · Vingrinājums pieņem jebkuru mērķa lapu; „Atmiņa” uz mērķa neko neiekrāso · «izskatās ir problēma arī ar mērķa lasīšanu konkrētam uzdevumam un grafisko mērķa attelojumu; atmiņa es pieņemu jābūt mērķim ar figūrām kur iekrāsojas konkrētās figūras kad spiež start un tās pēc laika pazūd un vajag trāpīt tām kas bija iekrāsotas bet tā vietā uzver nepareizo mērķi vingrinājumam un neko nekrāso; nevajag tikai atmiņas labot vingrinājumu tam jābūt visiem pareizi vingrinājumiem katram der savi mērķi nevis jebkurš» (Tavi vārdi (projekta saruna, ar attēliem)) · konstatēta 2026-12-31 0.77.0 · prioritāte augsta · Claude · Gaida Jāņa aprobāciju · labota 0.81.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/tree/claude/project-thread-phb69s
- B-11 · Vadības lapas pogas slikti uztver lāzeru · «pārbaudīt kapēc vadības lapu loti slikti uztver tieši lazera trapijumu pa lapas pogām man vairākas reizes jāspīdina lai paņemtu start stop» (Tavi vārdi (projekta saruna, 31.12.)) · konstatēta 2026-12-31 0.77.0 · prioritāte nav noteikta · Claude · Gaida Jāņa aprobāciju · labota 0.81.0 · aprobācija: Nav pārbaudīts · https://dryray-control.cadet-latvia.workers.dev/#defekti
- K19 · Viltus trāpījumu filtrs nesalīdzina ar stūra koda vietu · «Viltus trāpījumu filtrs nesalīdzina ar koda vietu» (Koda pārbaudes formulējums, ne tavs) · konstatēta 2026-12-31 0.81.0 · prioritāte nav noteikta · Claude · Plānots · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/DRYRAY_NEATRISINATIE.md
- B-14 · Kamēr lapa ielādējas, redzams nepareizs teksts par START_WINDOWS.bat · «tas notiek kad neielādē un tur ir nepareizs info» (Tavi vārdi un ekrānuzņēmums (projekta saruna, 01.01.)) · konstatēta 2027-01-01 0.82.0 · prioritāte nav noteikta · Claude (Jāņa konts) · Gaida Jāņa aprobāciju · labota 0.84.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/app/index.html
- B-15 · Saglabājot grupu ar jau esošu nosaukumu, cita grupa pazūd bez jautājuma · «Saglabājot grupu ar jau esošu nosaukumu, cita grupa pazūd bez jautājuma» (Atrasts kvalitātes pārbaudē pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Outland konts) · Gaida Jāņa aprobāciju · labota 0.92.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-n9j6ui/docs/HANDOFF.md
- B-16 · Pārdēvējot vai noņemot anketas lauku, dalībnieku ierakstītais pazūd no saraksta un eksporta · «Pārdēvējot vai noņemot anketas lauku, dalībnieku ierakstītais pazūd no saraksta un eksporta» (Atrasts kvalitātes pārbaudē pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Outland konts) · Gaida Jāņa aprobāciju · labota 0.92.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-n9j6ui/docs/HANDOFF.md
- B-17 · Vadītāja iesāktais dalībnieka teksts pazūd, kad tikmēr piesakās cits · «Vadītāja iesāktais dalībnieka teksts pazūd, kad tikmēr piesakās cits» (Atrasts kvalitātes pārbaudē pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Outland konts) · Gaida Jāņa aprobāciju · labota 0.92.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-n9j6ui/docs/HANDOFF.md
- B-18 · Dzēst vēsturi Rezultātos izdzēš arī vadītāja paša treniņus · «Dzēst vēsturi Rezultātos izdzēš arī vadītāja paša treniņus» (Atrasts kvalitātes pārbaudē pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Outland konts) · Gaida Jāņa aprobāciju · labota 0.92.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-n9j6ui/docs/HANDOFF.md
- B-19 · Atvērts logs paliek virsū citai lapai pēc pārlūka „Atpakaļ” · «Atvērts logs paliek virsū citai lapai pēc pārlūka „Atpakaļ”» (Atrasts kvalitātes pārbaudē pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Outland konts) · Gaida Jāņa aprobāciju · labota 0.92.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-n9j6ui/docs/HANDOFF.md
- B-20 · Teksti saka, ka dati ir tikai šajā pārlūkā, lai gan ir sinhronizācija · «Teksti saka, ka dati ir tikai šajā pārlūkā, lai gan ir sinhronizācija» (Atrasts kvalitātes pārbaudē pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Outland konts) · Gaida Jāņa aprobāciju · labota 0.92.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-n9j6ui/docs/HANDOFF.md
- B-21 · Dalībnieki, grupas, profils un kursa progress nav piesaistīti kontam · «Dalībnieki, grupas, profils un kursa progress nav piesaistīti kontam» (Atrasts kvalitātes pārbaudē pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Jāņa konts) · Gaida Jāņa aprobāciju · labota 0.92.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-n9j6ui/docs/HANDOFF.md
- B-22 · Iestatījumos un privātuma iestatījumos teksts „tikai šajā pārlūkā” neatbilst sinhronizācijai · «Iestatījumos un privātuma iestatījumos teksts „tikai šajā pārlūkā” neatbilst sinhronizācijai» (Atrasts kvalitātes pārbaudē pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Jāņa konts) · Gaida Jāņa aprobāciju · labota 0.92.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-n9j6ui/docs/HANDOFF.md
- B-23 · Telefonā vadītāja adreses rāda sākumu, bet lapas nosaukums ir cits · «Telefonā vadītāja adreses rāda sākumu, bet lapas nosaukums ir cits» (Atrasts kvalitātes pārbaudē pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Jāņa konts) · Gaida Jāņa aprobāciju · labota 0.92.0 · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-n9j6ui/docs/HANDOFF.md
- B-24 · Lietotājs nevar izdzēst savu kontu un tā datus no licenču servera · «Lietotājs nevar izdzēst savu kontu un tā datus no licenču servera» (Atrasts gatavības auditā pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Jāņa konts) · Plānots · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-huyjps/docs/HANDOFF.md
- B-25 · Privātuma politikas sākums saka „neglabā tavus datus savā serverī”, bet licenču serveris glabā kontu · «Privātuma politikas sākums saka „neglabā tavus datus savā serverī”, bet licenču serveris glabā kontu» (Atrasts gatavības auditā pēc tava uzdevuma 02.01.; formulējums aģenta, ne tavs) · konstatēta 2027-01-02 0.91.0 · prioritāte nav noteikta · Claude (Jāņa konts) · Plānots · aprobācija: Nav pārbaudīts · https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-huyjps/docs/HANDOFF.md
- B-26 · Bez pieslēgšanās var atvērt sadaļas, piemēram, lasīt materiālus Apmācībā · «CAURUMU KA VAR AIZIET KAUTKUR BEZ LOGIN UN PIEMĒRAM LASĪT MATERIĀLUS APMĀCĪBĀ» (Tu, 02.01.2027. 19:26; uzdots Jāņa kontam) · konstatēta 2027-01-02 0.92.0 · prioritāte nav noteikta · Claude (Jāņa konts) · Gaida Jāņa aprobāciju · labota 0.93.0 · aprobācija: Nav pārbaudīts

## Tagad notiek

- 0.93.0 ir testa vidē un gaida tavu pārbaudi (AP-221–AP-225, arī AP-208–AP-220). Publiskā vide 0.49.3 nav mainīta.

## Nākamais

- 1. Vienota bāze testa vidē
- 2. Uztveršanas pārbaude ar īstu aprīkojumu
- 3. Konts, ADMIN un datu drošība
- 4. Trūkstošās funkcijas
- 5. Pilnā praktiskā aprobācija
- 6. Publiskā vide un juridiskie teksti
- 7. Publicēšana

## 00 · Pārņemšana un pamats

- 00-01 [Apvienots galvenajā zarā] Visu veco versiju inventarizācija, audits un saglabāšana GitHub · Claude · 12-22 · Uzbūvēts: jā; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: neattiecas
- 00-02 [Publicēts] Pamatversija D3 sakārtota (0.13.0); pauze un iestatījumu saglabāšana atjaunota · Claude · 0.13.0 · 12-22 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: neattiecas; Praktiski aprobēts: nē; Publicēts: jā
- 00-03 [Publicēts] Jaunā saskarne ar šūnām, LV un EN (0.14.0) · Claude · 0.14.0 · 12-22 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: neattiecas; Praktiski aprobēts: nē; Publicēts: jā
- 00-04 [Publicēts] Stabilitāte, automātiskie testi, instrukcijas, licenču uzskaite (0.15.0) · Claude · 0.15.0 · 12-23 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: neattiecas; Praktiski aprobēts: nē; Publicēts: jā
- 00-05 [Publicēts] Izglītības režīms un aktivitāšu redaktors (0.16.0–0.17.0) · Claude · 0.16.0 · 12-23 · Vēlāk izņemts no galvenās navigācijas, saglabāts vēsturē. Aprobācija neattiecas: sadaļa ir arhīvā (lēmums L7, 28.12.) · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: jā
- 00-06 [Publicēts] Produkta platforma (0.18.0) · Claude · 0.18.0 · 12-23 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: neattiecas; Praktiski aprobēts: nē; Publicēts: jā
- 00-07 [Gaida Jāņa aprobāciju] Spoguļošana: kameras attēls apgriezts pa kreisi un pa labi · Claude · 0.55.1 · 12-22 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 00-08 [Atlikts] Izglītības režīms netiek turpināts, paliek arhīvā · Claude · 12-28 · Tavs lēmums · Uzbūvēts: nē; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: nē

## 01 · Dzinēja atdalīšana

- 01-01 [Publicēts] Uztveršanas dzinējs atdalīts, uzvedība nemainīta (0.19.0) · Claude · 0.19.0 · 12-23 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: neattiecas; Praktiski aprobēts: nē; Publicēts: jā

## 02 · Lietotāja ceļš, DRYRAY nosaukums, drošība

- 02-01 [Publicēts] Jaunā saskarne, DRYRAY nosaukums, drošības animācijas (0.20.0–0.20.1) · Claude · 0.20.0 · 12-23 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 02-02 [Publicēts] Kameras skats treniņā, izvēle «Kamera / Grafiskais», BOOT, telefona labojumi (0.21.1–0.21.3) · Claude · 0.21.1 · 12-23 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 02-03 [Publicēts] Jauna kājene, informācija par rīku, privātuma politika · Claude · 12-25 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 02-04 [Publicēts] Codex dizaina audits un sakārtošana (0.46.x) · Codex · 0.46.0 · 12-27 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 02-05 [Plānots] Pilna šāviena cikla animācija (ceļš līdz šāvienam) · Claude (Jāņa konts) · 12-23 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 02-06 [Publicēts] Šāvienu animācija un analīze vadītāja grupas skatā · Claude · 0.43.0 · 12-23 · Jau bija izdarīts: atskaņošana 0.21.3, „Analizēt” 0.43.0, publicēts; uzskaitē bija palicis „plānots”. Praktiski nav aprobēts · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā

## CF · Testa un publiskā vide

- CF-01 [Publicēts] Cloudflare testa vide ar frāzi un publiskā vide (0.20.2) · Claude · 0.20.2 · 12-23 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- CF-02 [Apvienots galvenajā zarā] Ātrais ceļš sīkiem labojumiem testa vidē · Claude · 12-28 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: neattiecas
- CF-03 [Publicēts] Publiskā vide darbojas pa īstam, ar īstu kameru (nevis demonstrācija) · Claude · 0.49.3 · 12-28 · Publicēta 0.49.3 ar īstu kameru; praktiski vēl neesi apstiprinājis · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: jā

## T · Uztveršana un tveršana

- T-01 [Publicēts] Auto kalibrācija, mērķa kustības paziņojums, sarkanais lāzers uz gaiša fona (0.21.4–0.21.6) · Claude · 0.21.4 · 12-24 · Jāpārbauda ar īstu aprīkojumu · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- T-02 [Jānis apstiprināja] Viena kamera ņem vairākus mērķus · Claude · 12-25 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: jā; Publicēts: jā
- T-03 [Jānis apstiprināja] Tvert trāpījumus ap mērķi, slēdzis «Tvert / Netvert» (0.50.0) · Claude · 0.50.0 · 12-24 · Tava ziņa 28.12.: darbojas tavā pārbaudē (visticamāk 0.51.0) · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: jā; Publicēts: nē
- T-04 [Gaida Jāņa aprobāciju] Tveršanas slēdzis katra dalībnieka logā, kopējais paliek (0.51.0) · Claude · 0.51.0 · 12-28 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- T-05 [Gaida Jāņa aprobāciju] Zonas stūrus velk brīvā formā (0.51.0) · Claude · 0.51.0 · 12-28 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- T-06 [Jānis apstiprināja] Vairāki izslēgti laukumi, kuros trāpījumus neskaita (0.51.0) · Claude · 0.51.0 · 12-28 · Tava ziņa 28.12.: darbojas tavā pārbaudē (visticamāk 0.51.0) · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: jā; Publicēts: nē
- T-07 [Gaida Jāņa aprobāciju] Poga «pietuvināt mērķi / pilns skats» (0.51.0) · Claude · 0.51.0 · 12-28 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- T-08 [Gaida Jāņa aprobāciju] Tveršanas iespējas arī individuālajā treniņā (0.51.0–0.52.0) · Claude · 0.51.0 · 12-28 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- T-09 [Gaida Jāņa aprobāciju] Vienai personai vairāki mērķi vienas kameras attēlā; sērija kopīga vai katrā mērķī (0.52.0) · Claude · 0.52.0 · 12-28 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- T-10 [Gaida Jāņa aprobāciju] Tuvināšana mērķa logā (0.55.0) · Claude · 0.55.0 · 12-28 · 0.55.0 testa vidē, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- T-11 [Gaida Jāņa aprobāciju] Katram dalībniekam sava lāzera krāsa un savs netveršanas lauks; vēlāk IR filtri un citas kameras · Claude · 0.55.0 · 12-28 · 0.55.0 testa vidē, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- T-12 [Gaida Jāņa aprobāciju] Telefona kadru skaita rādītājs un brīdinājums · Claude · 0.55.0 · 12-28 · 0.55.0 testa vidē, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- T-13 [Plānots] Telefons īsi glabā trāpījumus, līdz dators apstiprina · Claude (Jāņa konts) · 12-28 · Atrasts: ar maz kadriem īsi uzliesmojumi nepienāk (25 no 30 pazuda) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- T-14 [Gaida Jāņa aprobāciju] Tuvināšanas lodziņā izvēle «nemainīt loga izmēru, mainīt skatu» · Claude · 12-28 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- T-15 [Gaida Jāņa aprobāciju] 10 sekunžu atskaite tveršanas laukumam · Claude · 0.65.0 · 12-28 · Testa vidē kopš 0.65.0, labots 0.66.1 (B-05) · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- T-16 [Gaida Jāņa aprobāciju] Tuvināšanas poga loga augšējā pogu rindā, nevis kameras attēla vidū · Claude · 0.61.1 · 12-28 · Testa vidē 0.61.1; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē

## 03 · Savienojums, dalībnieku telefoni un nodarbības gaita

- 03-01 [Jānis apstiprināja] Telefons kā datora kamera, arī mobilajos datos; vairāki telefoni (0.27.0) · Claude · 0.27.0 · 12-24 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: jā; Publicēts: jā
- 03-02 [Jānis apstiprināja] Dalībnieka telefons ar savu mērķi (0.28.0) · Claude · 0.28.0 · 12-24 · Apstiprināji 27.12.: «funkcija arī darbojas» · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: jā; Publicēts: jā
- 03-03 [Jānis apstiprināja] QR skeneris un savienojumi ar īstām ierīcēm (0.47.0) · Claude · 0.47.0 · 12-27 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: jā; Publicēts: jā
- 03-04 [Jānis apstiprināja] Pieteikšanās anketa sūta datus vadītājam · Claude · 12-27 · Apstiprināta tikai anketa · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: jā; Publicēts: jā
- 03-05 [Publicēts] Nodarbības gaita: rinda, izloze, «Esmu pozīcijā», «UGUNI», paziņojumu zvaniņš, vēsture telefonā · Claude · 12-25 · Publicēta; visa gaita ar īstām ierīcēm nav apstiprināta · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 03-06 [Publicēts] 34 aprobācijas punkti (25.12.) un 29 punkti (26.12.) · Claude · 12-26 · Izlaboti un publicēti; atsevišķi katru neesi apstiprinājis · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 03-07 [Jānis apstiprināja] Apmācība pirms pozīcijas un kļūdu analīze · Claude · 12-25 · Apstiprināji Codex apmācības sadaļu; kļūdu analīzi atsevišķi nē · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: jā; Publicēts: jā
- 03-08 [Publicēts] 14 funkcionālie punkti F01–F24 no V0.46.0 (0.47.0) · Claude · 0.46.0 · 12-26 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 03-09 [Publicēts] Kļūdaina trāpījuma neieskaitīšana (B06) un atskaņošana dalībniekam (B09) · Claude · 12-27 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 03-10 [Publicēts] «Turpināt» pozīcijā, pogas vienā rindā, milimetri analīzē (0.49.0) · Claude · 0.49.0 · 12-28 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 03-11 [Publicēts] Iemesls pie neaktīvas pogas «Uz treniņu» (0.49.1–0.49.2) · Claude · 0.49.1 · 12-28 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 03-12 [Publicēts] Rezultātu un rindas ekrāns otram displejam vai projektoram · Claude · 12-25 · Ar projektoru nav pārbaudīts · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 03-13 [Publicēts] Izstrādātāja režīms ar darbību žurnālu · Claude · 12-25 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 03-14 [Plānots] Darbs bez interneta (03.f), QR abos virzienos · Claude (Jāņa konts) · 12-28 · 1.0 obligāts (L36, 01.01.), pēc tiešsaistes funkcijām (L18). Nepabeigts zarā mwjxn4-03f; jāpārnes uz jauno kodu · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 03-15 [Gaida Jāņa aprobāciju] Lapa atveras bez interneta, un tajā strādā mērķa atrašana un lāzera uztveršana · Claude (Jāņa konts) · 2027-01-01 · Testa vidē kopš 0.84.0 (sw.js), pārbaudīts ar imitāciju; ar īstu ierīci nav pārbaudīts · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē

## 04 · Google konts un sinhronizācija

- 04-01 [Publicēts] Konta, datu un privātuma pamati (0.21.0) · Claude · 0.21.0 · 12-23 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 04-02 [Publicēts] Sēriju vēsture ierīcē, grafiki, analīze, grupas, CSV eksports, bez limita (0.22.0–0.24.1) · Claude · 0.22.0 · 12-24 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 04-03 [Gaida Jāņa aprobāciju] Google pieslēgšanās klients tavā kontā · Claude (Jāņa konts) · 12-23 · Klientu tu izveidoji 01.01.; Client ID ielikts programmā (testa vidē kopš 0.84.0). Ar īstu Google kontu vēl nav pārbaudīts. Pirms publicēšanas Google konsolē „Publish app” · Standarts S04 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 04-04 [Gaida Jāņa aprobāciju] Pieslēgšanās ar Google un sinhronizācija ar Drive · Claude (Jāņa konts) · 12-23 · Testa vidē kopš 0.84.0, pārbaudīts tikai ar imitētu Google · Standarts S04 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 04-05 [Gaida Jāņa aprobāciju] Progresa līkne, datu lejupielāde un dzēšana · Claude · 0.75.0 · 12-23 · Līkne ar rekordu un nedēļas pēc kārtas; datu lejupielāde un dzēšana jau bija. Testa vidē kopš 0.77.0 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 04-06 [Izstrādē] Vēsturi saglabāt Google kontā (arī dalībniekam) · Claude (Jāņa konts) · 12-25 · Savi individuālie rezultāti sinhronizējas (testa vidē kopš 0.84.0, imitācija). Dalībnieka „Saglabāt sev” ir 09-04 un vēl nav · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 04-07 [Atlikts] Cita veida kontu reģistrācija, ne tikai Google · 2027-01-01 · Nākamajās versijās (L28, 01.01.) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 04-08 [Gaida Jāņa aprobāciju] Vadītāja nodarbību dati ar dalībnieku vārdiem sinhronizējas starp viņa ierīcēm caur Google Drive · Claude (Jāņa konts) · 2027-01-01 · Testa vidē kopš 0.84.0 ar atsevišķu paroli (L41), pārbaudīts tikai ar imitētu Google · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 04-09 [Gaida izstrādi] Sākuma lapa pirms pieslēgšanās: informācija par rīku, Google poga dizainā, interaktīvs šūnu fons, abonementu kartītes individuāli un organizācijai (makets, gaida lēmumu) · Claude · 2027-01-02 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē

## 05 · Vingrinājumi, dueļi, mērķi, projektors

- 05-01 [Gaida Jāņa aprobāciju] Individuālie veidi un seši dueļi · Claude · 0.57.0 · 12-25 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 05-02 [Gaida Jāņa aprobāciju] Taktiskie vingrinājumi ar laiku un signālu · Claude · 0.57.0 · 12-25 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 05-03 [Gaida Jāņa aprobāciju] Jauni mērķi: silueti, ķīlnieks, galva, figūras ar cipariem, punkti 1–10, sektoru disks, vadības lapa · Claude · 0.57.0 · 12-25 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 05-04 [Gaida Jāņa aprobāciju] Mērķu bibliotēka, komplekti pa 4 ar logo, drukāšana pēc vingrinājuma · Claude · 0.57.0 · 12-25 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 05-05 [Gaida Jāņa aprobāciju] Vingrinājumi arī individuālajā profilā · Claude · 0.57.0 · 12-25 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 05-06 [Gaida Jāņa aprobāciju] Vingrinājumi vadītāja nodarbībā · Claude · 0.72.0 · 12-25 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 05-07 [Jānis apstiprināja] Projektora mērķis (duelējošais koks) jaunā logā, kalibrācija bez stūra kodiem · Claude · 0.59.0 · 12-25 · Provizoriski darbojas (tava pārbaude 28.12.); iespējami vēlāki uzlabojumi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: jā; Publicēts: nē
- 05-08 [Plānots] Citas projektora spēles: krītoši un kustīgi mērķi, ātrums, izsekošana, virtuāla šautuve · Claude · 12-25 · Pēc 1.0 (L18, 30.12.) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē

## 06 · Trases un taktiskie uzdevumi

- 06-01 [Gaida Jāņa aprobāciju] Vairākas kameras: plāns apstiprināts un uzbūvēts · Claude · 0.64.0 · 12-28 · 0.56.0–0.64.0, testa vidē · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-02 [Izstrādē] Vairākas kameras individuālajā un vadītāja režīmā, vingrinājumi pa kamerām · Claude · 12-28 · Uzbūvēts pa daļām un ir testa vidē: 06-01, 06-04, 06-14, 05-06. Atliek pārbaude ar īstām kamerām; trases ir 06-03 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 06-03 [Gaida Jāņa aprobāciju] Trases ar stacijām, laiks starp tām, «šaut / nešaut» un secība · Claude (Outland konts) · 0.86.0 · 12-23 · Testa vidē: 2–8 stacijas ar savu uzdevumu un kameru, pārejas laiks, sods, pārrāvums vidū, individuāli un nodarbībā. Pārbaudīts tikai ar imitāciju. Telefonu pievienot bez interneta vēl nevar (03-14) · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-04 [Gaida Jāņa aprobāciju] Vairākām kamerām der gan telefoni, gan USB kameras · Claude · 0.64.0 · 12-28 · USB kameras un telefoni, testa vidē; ar īstu aprīkojumu vēl jāpārbauda · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-05 [Plānots] IP kameras (ieplānot, vēlāk) · Claude · 12-28 · Pēc 1.0 (L18, 30.12.) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 06-06 [Gaida Jāņa aprobāciju] Līdz 12 mērķiem katrai personai, ar atšķirīgiem stūru kodiem · Claude · 0.62.0 · 12-28 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-07 [Gaida Jāņa aprobāciju] Poga, kas izvēlēto kameru izliek lielajā logā; lielais laukums sadalās pa kamerām un vienā logā var redzēt abus mērķus · Claude · 0.62.0 · 12-28 · Testa vidē kopš 0.62.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-08 [Gaida Jāņa aprobāciju] Maināms paneļu platums ar rokturi (kā RouteMaster) · Claude · 0.62.0 · 12-28 · Testa vidē kopš 0.62.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-09 [Gaida Jāņa aprobāciju] Dalībnieka loga pogas izkārtot pa visu platumu (vispirms makets) · Claude · 0.66.0 · 2026-12-29 · Testa vidē kopš 0.66.0 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-10 [Gaida Jāņa aprobāciju] Panelī „Mērķis un kamera” mērķu pogas 1–12 nav saspiestas vienā rindā un 10–12 nelūzt (vispirms makets) · Claude · 0.66.0 · 2026-12-29 · Testa vidē kopš 0.66.0 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-11 [Gaida Jāņa aprobāciju] Mērķis nav rezervēts un pārliekams uz citu logu · Claude · 0.66.0 · 2026-12-29 · Testa vidē kopš 0.66.0 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-12 [Gaida Jāņa aprobāciju] Kameras veida izvēle katrai kamerai · Claude · 0.71.0 · 2026-12-29 · Testa vidē kopš 0.71.0 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-13 [Gaida Jāņa aprobāciju] Telefona priekšējās vai aizmugurējās kameras izvēle · Claude · 0.71.0 · 2026-12-29 · Testa vidē kopš 0.71.0 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-14 [Gaida Jāņa aprobāciju] Vairākas kameras ar vairākiem mērķiem katrā (papildu iespēja) · Claude · 0.71.0 · 2026-12-29 · Testa vidē kopš 0.71.0 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-15 [Gaida Jāņa aprobāciju] Vadītājs var noņemt dalībnieku no pozīcijas · Claude · 0.67.0 · 2026-12-29 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-16 [Gaida Jāņa aprobāciju] Poga iziešanai no režīma „tver ap mērķi” · Claude · 0.66.2 · 2026-12-29 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-17 [Gaida Jāņa aprobāciju] Loga izmēru rokturi vadītāja logos · Claude · 0.67.0 · 2026-12-29 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-18 [Gaida Jāņa aprobāciju] Līdz 8 vienlaicīgām pozīcijām (F09, Studio ST15; apstiprināts 29.12.) · Claude · 0.71.0 · 2026-12-29 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-19 [Gaida Jāņa aprobāciju] Kontroles lapa dalībnieka logā: pārvietojams lodziņš, visos scenārijos, vairākas lapas (universāla vai vienam dalībniekam), tveršana ap mērķi to apiet · Claude · 0.69.0 · 2026-12-29 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-20 [Gaida Jāņa aprobāciju] F01–F10: režīmu sakārtošana, rezultāti pa mērķiem (plāns: https://claude.ai/artifact/QjLXxy77Y9NJph9yNXBPB9) · Claude · 0.72.0 · 2026-12-29 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-21 [Atcelts] Vingrinājumi arī vadītāja nodarbībā (pēc 0.72.0, atsevišķs solis) · Claude · 0.72.0 · 2026-12-29 · Atkārto 05-06; uzskaita tur · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-22 [Gaida Jāņa aprobāciju] Vadības lapas lodziņš: maināms izmērs, ko atceras, stūru kodi, zils uztveres laukums un pogu krāsas (sākt zaļa, apturēt sarkana, notīrīt dzeltena) · Claude · 0.81.0 · 2026-12-31 · Testa vidē kopš 0.81.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-23 [Gaida Jāņa aprobāciju] Rokturi starp dalībnieku logiem, kameru logiem un pie sānu paneļa: vienmēr redzami, ar līniju caur vidu · Claude · 0.81.0 · 2026-12-31 · Testa vidē kopš 0.81.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-24 [Gaida Jāņa aprobāciju] Vadības lapas uzraksti: lodziņā, kura lapa un ko tā vada, norāde par otru lapu; uz drukātās lapas liels „LAPA 2” vai „VISI”; sarkanā maska lodziņā pēc vadības lapas sliekšņa; starta atskaite 3, 2, 1 vienāda no lapas un ar pogu, arī precizitātes vingrinājumos · Claude · 0.81.0 · 2026-12-31 · Testa vidē kopš 0.81.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-25 [Gaida Jāņa aprobāciju] Vadības lapa der visos vingrinājumos (viens šāvējs vai vingrinājums: ar jebkuru numuru), pasaka iemeslu, ja sākt nevar; lodziņu velk līdz visām loga malām · Claude · 0.81.1 · 2026-12-31 · Testa vidē kopš 0.82.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-26 [Gaida Jāņa aprobāciju] Vadības lapa iekrāsota arī lielajā kameras skatā; kodu cipari, „AUGŠA” un trāpījumu punkti pielāgojas lapas izmēram kadrā · Claude · 0.82.0 · 2026-12-31 · Testa vidē kopš 0.82.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-27 [Gaida Jāņa aprobāciju] Pazudis mērķis: skats atiet un meklē citu lapu, par brīvu lapu jautā „Izmantot”; mērķa maiņa sērijas laikā ar slēdzi; „Netvert” pietuvina katru mērķi · Claude · 0.81.1 · 2026-12-31 · Testa vidē kopš 0.82.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 06-28 [Gaida Jāņa aprobāciju] Lapas veida kods (piektais kods) un nākamais drukas numurs; no divām lapām ar vienu numuru programma ņem derīgo · Claude · 0.81.1 · 2026-12-31 · Testa vidē kopš 0.82.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē

## 07 · DRYRAY Studio

- 07-01 [Gaida Jāņa aprobāciju] Veidot, izmēģināt, saglabāt, eksportēt un importēt savus uzdevumus · Claude (Outland konts) · 0.86.0 · 12-23 · Testa vidē, arī izmēģināšana bez saglabāšanas nodarbībā. Pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-02 [Gaida Jāņa aprobāciju] Studio sāk būvēt jau tagad, paralēli pārējam · Claude · 0.60.0 · 12-28 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju, uz papīra nē · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-03 [Gaida Jāņa aprobāciju] Pirmais Studio rīks: izvēlies mērķi un skaitu, sagatavo drukāšanai ar dažādiem stūru kodiem (nevis vienkārši «drukāt visu») · Claude · 0.60.0 · 12-28 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju, uz papīra nē · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-04 [Gaida Jāņa aprobāciju] Studio ir sava ieeja rīkā · Claude · 0.60.0 · 12-28 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju, uz papīra nē · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-05 [Gaida Jāņa aprobāciju] Poga «drukāt visu bibliotēku» · Claude · 0.60.0 · 12-28 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju, uz papīra nē · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-06 [Gaida Jāņa aprobāciju] Drukājot visu komplektu, var izvēlēties, cik mērķus ar atšķirīgiem kodiem drukāt (ne obligāti 12 no katra) · Claude · 0.60.0 · 12-28 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju, uz papīra nē · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-07 [Gaida Jāņa aprobāciju] Uztveršana 5.–48. stūru kodu komplektam · Claude (Outland konts) · 0.86.0 · 12-28 · Testa vidē: atpazīst lapas 1–48, vienam cilvēkam līdz 12 mērķiem. Ar īstu kameru 13–48 nav pārbaudīts · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-08 [Gaida Jāņa aprobāciju] Punkti pēc mērķa zonām · Claude (Outland konts) · 0.86.0 · 12-28 · Testa vidē: arī brīvajā treniņā punkti pa zonām. Pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-09 [Gaida Jāņa aprobāciju] Studio no loga atver tā loga iestatīšanu, no augšējā paneļa kopējo; vizualizācijas un skaidrojumi · Claude (Outland konts) · 0.83.0 · 2026-12-29 · Testa vidē: No loga tikai šī loga iestatījumi, citur kopīgie. Pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-10 [Gaida Jāņa aprobāciju] Ceļvedis lietotājam, līdzīgs RouteMaster. Apstiprināts: divos soļos pēc lielo izmaiņu apvienošanas; vispirms sākuma ekrāns un «Pirmā iepazīšanās», pēc tavas pārbaudes pārējais. Ikona izvēlnē, sadaļas ceļvedis no sadaļas, kopējais progress, ritināšana telefonā, jaunumu atzīme · Claude · 0.74.0 · 2026-12-29 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-11 [Gaida Jāņa aprobāciju] Studio ST01–ST16, 1. solis: scenāriju bibliotēka, priekšskatījums, imports un eksports (zars claude/project-thread-pm6k14, docs/uzdevumi/07_studio.md) · Claude · 0.71.0 · 2026-12-29 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-12 [Gaida Jāņa aprobāciju] Studio ST01–ST16 pārējie soļi: atvēršana nodarbībā, rezultātu sasaiste, profili, aprīkojums, Drive · Claude (Outland konts) · 0.83.0 · 2026-12-29 · Testa vidē: Atvēršana, rezultātu sasaiste, profili, aprīkojuma pārskats, dzēšanas atzīmes. Drive pieslēdz Jāņa konts (J2). Pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 07-13 [Gaida Jāņa aprobāciju] Jaukts vingrinājums Studio: pats izvēlies, kurus vingrinājumus un mērķus likt kopā (piemēram, figūras un gredzenus); punkti katrai lapai un kopā · Claude · 0.82.0 · 2026-12-31 · Testa vidē: Individuāli kopš 0.82.0, vadītāja nodarbībā kopš 0.83.0. Pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē

## 08 · Izaicinājumi un pamatkurss

- 08-01 [Gaida Jāņa aprobāciju] Dienas izaicinājums · Claude · 0.76.0 · 12-23 · Uzdevumu nosaka datums, sešu vingrinājumu saraksts; ieskaita dienas pirmo pilno sēriju. Testa vidē kopš 0.77.0 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 08-02 [Gaida Jāņa aprobāciju] Pamatkurss: drošība, stāja, satvēriens, tēmēšana, elpošana, mēlīte, sērija, ieskaite · Claude · 0.76.0 · 12-23 · Astoņas nodarbības ar skaidrojumu, paškontroli un vingrinājumu; teksti ir melnraksts, sliekšņi izslēgti līdz 11. posmam. Testa vidē kopš 0.77.0 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē

## 09 · Vadītāja vide

- 09-01 [Publicēts] Dalībnieku grupas un salīdzinājums (daļa izdarīta agrāk) · Claude · 12-24 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 09-02 [Plānots] Nodarbība ar visiem uzdevumu veidiem, dueļiem un trasēm · Claude (Jāņa konts) · 12-23 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 09-03 [Gaida Jāņa aprobāciju] Rezultātu tabula PDF un CSV · Claude · 0.77.0 · 12-23 · Poga „Saglabāt PDF” sadaļās „Rezultāti” un „Mans progress”; CSV jau bija · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 09-04 [Plānots] Dalībnieka QR uz savu pārskatu ar «Saglabāt sev» · Claude (Jāņa konts) · 12-23 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē

## 10 · Licences un maksa

- 10-01 [Gaida Jāņa aprobāciju] Licenču serveris: divi izmēģinājumi kontam, licenču kodi, pārbaude serverī; izmēģinājumu dati saglabājas · Claude (Jāņa konts) · 12-23 · Agrāk trīs izmēģinājumi un organizāciju vietas; tagad divi (L30). Organizāciju vietas ir atsevišķi: 10-06 · Standarts S02 · Izmēģinājumu dati: jaunākais lēmums L50 (bez licences vēsturi neglabā) groza L30 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 10-02 [Atlikts] Cenas un licences veids (tavs lēmums) · Claude · 12-23 · Vajag līdz 1.0 (L16, 30.12.); lēmums pagaidām atlikts (L1) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 10-03 [Gaida Jāņa aprobāciju] Īpašnieka panelis: licenču kodi, atlaides un bezmaksas licences; licences izsniedz manuāli · Claude (Jāņa konts) · 2027-01-01 · L31, 01.01.; pēc 10-01. Termiņš, pagarināšana, atsaukšana un maksājuma atzīme pēc 01.01. uzdevuma · Standarts S05, S06, S08, S12 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 10-04 [Gaida Jāņa aprobāciju] Licences apliecība darbam bez interneta uz 30 dienām · Claude (Jāņa konts) · 2027-01-01 · L32, 01.01.; kopā ar 10-01 · Standarts S15 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 10-05 [Gaida Jāņa aprobāciju] Programmas tekstos un noteikumos divi izmēģinājumi, nevis trīs (LV un EN) · Claude (Jāņa konts) · 2027-01-01 · Divi izmēģinājumi kodā un tekstos (testa vidē kopš 0.84.0) · Standarts S11 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 10-06 [Atlikts] Organizāciju vietas: viena licence vairākiem vadītājiem · 2027-01-01 · Pēc 1.0: šobrīd katram vadītājam sava licence (L35, 01.01.) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 10-07 [Atlikts] Automatizēta licenču pārdošana · 2027-01-01 · Nākamajās versijās (L31, 01.01.) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 10-08 [Gaida Jāņa aprobāciju] Licences, izmēģinājumi, beta un lietotāji pie iekšējā DRYRAY ID; vēlāk vairāki pieteikšanās veidi bez apvienošanas pēc e-pasta · Claude (Jāņa konts) · 2027-01-02 · L45, 02.01. 0.88.0 testa vidē (migrācija 0003); pārbaudīts tikai imitēti · Standarts S03 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 10-09 [Gaida Jāņa aprobāciju] Vienots konta ceļš sākuma ekrānā, ieslēgta licences kontrole testa vidē un DRYRAY ADMIN četrās sadaļās · Claude (Jāņa konts) · 2027-01-02 · L46, 02.01. 0.88.0 testa vidē; pārbaudīts tikai imitēti; gaida tavu pārbaudi · Standarts S01, S04, S05, S13, S17, S18 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 10-10 [Gaida Jāņa aprobāciju] Viena pilna licence; piešķiršana arī pēc e-pasta pirms reģistrācijas; fiksēts, no aktivizācijas skaitīts un beztermiņa termiņš; brīdinājumi 30, 7 un 1 dienu iepriekš; pēctermiņa nav · Claude (Jāņa konts) · 0.89.0 · 2027-01-02 · 0.89.0 testa vidē; pārbaudīts tikai imitēti · Standarts S08, S09, S10, S14 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 10-11 [Gaida Jāņa aprobāciju] Izmēģinājumu skaits un termiņš regulējams ADMIN, papildu izmēģinājumi lietotājam · Claude (Jāņa konts) · 0.89.0 · 2027-01-02 · 0.89.0 testa vidē; pārbaudīts tikai imitēti · Standarts S11 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 10-12 [Gaida Jāņa aprobāciju] ADMIN savā adresē ar Cloudflare Access un divpakāpju apstiprinājumu; darbību žurnāls, sesijas · Claude (Jāņa konts) · 0.93.0 · 2027-01-02 · Testa vidē 0.93.0: jaunais panelis, darbību žurnāls, sesijas (AP-204–AP-207, AP-224, AP-225). Nav: pieprasījumu limits, īpašnieks pēc pastāvīgā ID, rezerves kopijas · Standarts S06, S07 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- 10-13 [Plānots] D1 ikdienas rezerves kopijas atsevišķi, atjaunošanas pārbaude un statuss ADMIN · Claude (Jāņa konts) · 2027-01-02 · Audits: docs/uzdevumi/10_licences.md (zars i44km8) · Standarts S16 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 10-14 [Plānots] Demonstrācija bez konta ar izdomātiem datiem · Claude (Jāņa konts) · 2027-01-02 · Audits: docs/uzdevumi/10_licences.md (zars i44km8) · Standarts S11 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 10-15 [Plānots] Beta testētāji testa vidē pieslēdzas ar Google, ne kopīgo frāzi · Claude (Jāņa konts) · 2027-01-02 · Audits: docs/uzdevumi/10_licences.md (zars i44km8) · Standarts S12 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē

## 11 · Testēšana ar īstu aprīkojumu un dzinēja kļūdas

- 11-01 [Izstrādē] Praktiskā sistēmas un drošības pārbaude ar īstu aprīkojumu · Claude (Jāņa konts) · 12-22 · 28.12. ar īstu lāzeri un mērķi trāpījumi tiek tverti; pārējais vēl nav apstiprināts, arī global shutter kamera un IR lāzers · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 11-02 [Publicēts] K4: auto kalibrācijas fona vērtība izlabota, jāpārbauda ar aprīkojumu · Claude · 0.21.4 · 12-23 · Labojums be3d204 ir publiskajā 0.49.3 un testa 0.74.0; automātiski pārbaudīts ar imitāciju. Ar īstu aprīkojumu vēl jāpārbauda · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: jā
- 11-03 [Plānots] K1: nekustīgs gaišs laukums bloķē trāpījumus · Claude (Jāņa konts) · 12-22 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 11-04 [Plānots] K2: IR profils bez manuālas ekspozīcijas neieskaita · Claude (Jāņa konts) · 12-22 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 11-05 [Plānots] K3: trāpījuma vieta nobīdīta · Claude (Jāņa konts) · 12-22 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 11-06 [Plānots] K5: liels gaišs laukums tiek ieskaitīts · Claude (Jāņa konts) · 12-22 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 11-07 [Plānots] K6: krāsu filtrs neietekmē galveno detektoru · Claude (Jāņa konts) · 12-22 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 11-08 [Plānots] K17: lāzers pauzes laikā tiek iemācīts kā troksnis · Claude (Jāņa konts) · 12-23 · Piesardzība pēc kustības un sarkanā maska ir ar nolūku pret viltus šāvieniem (īpašnieks 31.12.): saglabāt. Vērtē tikai to, ka par troksni iemācās pašu lāzeru · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē

## 12 · Publicēšana un pārdošana

- 12-01 [Plānots] Privāts repozitorijs un domēns dryray.lv (pieejamība jāpārbauda) · Claude (Jāņa konts) · 12-23 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 12-02 [Atlikts] Juridiskā persona, rekvizīti un juridiskā pārbaude · Claude · 12-23 · Vajag līdz 1.0 (L16, 30.12.); lēmums pagaidām atlikts (L1) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- 12-03 [Plānots] Sākumlapa, privātuma politika, pārdošanas noteikumi · Claude (Jāņa konts) · 12-23 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē

## 13 · Sensoru mērķi

- 13-01 [Atlikts] Arduino mērķis caur USB, skice un shēma · Claude · 12-23 · Pēc 1.0 (L33, 01.01.2027.) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē

## K · Caurviju prasības

- K-01 [Gaida Jāņa aprobāciju] Īsi «?» skaidrojumi pie izvēlēm visā rīkā (kā Dropbox) · Claude · 0.58.0 · 12-28 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- K-02 [Apvienots galvenajā zarā] Vienots dizains, pārbaude telefonā un datorā pirms nodošanas tev · Claude · 12-26 · Spēkā katrai versijai · Uzbūvēts: jā; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: neattiecas
- K-03 [Gaida Jāņa aprobāciju] Šī progresa un plāna lapa, atjaunota ar katru ideju · Claude · 12-28 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- K-04 [Apvienots galvenajā zarā] Dokumentācijas sakārtošana: posmu tabula, zari un nodošana atbilst šodienas stāvoklim · Claude · 12-28 · PR 31, galvenajā versijā · Uzbūvēts: jā; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: neattiecas
- K-05 [Apvienots galvenajā zarā] Ja beidzas lietojuma limits, darbu saglabā un turpina, kad limits atjaunojas · Claude · 12-25 · Noteikums aģentiem, galvenajā versijā · Uzbūvēts: jā; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: neattiecas
- K-06 [Apvienots galvenajā zarā] Jaunās prasības (kameras, 12 mērķi, Studio) prasību reģistrā · Claude · 12-28 · PR 35, galvenajā versijā · Uzbūvēts: jā; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: neattiecas
- K-07 [Apvienots galvenajā zarā] Progresa lapu atjaunot pēc katra notikuma: obligāta prasība dokumentos · Claude · 12-28 · PR 36, galvenajā versijā · Uzbūvēts: jā; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: neattiecas
- K-08 [Izstrādē] Ziņot, kad gatava jaunākā dokumentācija un kad gatava jauna versija, ar to, kas tajā ir · Claude · 12-28 · Uzbūvēts: nē; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: nē
- K-09 [Apvienots galvenajā zarā] Progress lasāms arī AI (PROGRESS.md un data.json), saite dokumentos · Claude · 12-28 · PR 37, galvenajā versijā · Uzbūvēts: jā; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: neattiecas
- K-10 [Gaida Jāņa aprobāciju] Balss komandas: tu saki „Uguni!” vai „Stop!”, un programma izpilda; pie pogām programma tās pati izsauc · Claude · 0.81.0 · 12-28 · Testa vidē kopš 0.81.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- K-11 [Gaida Jāņa aprobāciju] Progresa lapas dizains: īstais logo, visa ekrāna platums, teksts nepārklājas · Claude · 12-28 · Testa vidē 0.61.0; pārbaudīts tikai ar imitāciju · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- K-12 [Gaida Jāņa aprobāciju] Aprobāciju atzīmēt lapā ar komentāriem un attēliem, glabāt GitHub · Claude · 12-28 · Pieslēgts privātajam repozitorijam; gaida tavu apstiprinājumu · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- K-13 [Uzbūvēts] Katrai jaunai testa versijai aprobācijas tabula un saite uz to progresa lapā (dara visi aģenti) · Claude · 12-28 · Sākot ar 0.61.0; ierakstīts norādēs aģentiem · Uzbūvēts: jā; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: nē
- K-14 [Gaida Jāņa aprobāciju] DRYRAY CONTROL: privāts vadības sākuma ekrāns ar astoņām sadaļām, atsevišķa izvietošana · Claude · 12-28 · Izvietots; vēl neesi apstiprinājis · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- K-15 [Gaida Jāņa aprobāciju] DRYRAY CONTROL nepilnību novēršana C01–C11: privātā glabātuve, sinhronizācija, uzskaite katrai versijai, punktu identifikatori, datu aizsardzība, paneļa versija, vecās adreses, testu uzskaite, publicēšanas statuss · Claude · CONTROL 1.1.0 · 2026-12-28 · Izvietots DRYRAY CONTROL 1.1.0; pilns aprobācijas cikls īstajā panelī ar testa datiem izturēts. Gaida tavu praktisko pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: neattiecas; Praktiski aprobēts: nē; Publicēts: neattiecas
- K-16 [Gaida Jāņa aprobāciju] DRYRAY CONTROL: tumšā, gaišā un sistēmas tēma, palielināms teksts un pieejamības iestatījumi visās sadaļās · Claude · CONTROL 1.2.0 · 2026-12-29 · Tavs uzdevums 29.12. naktī. Publisko un testa rīku neaiztikt · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: neattiecas; Praktiski aprobēts: nē; Publicēts: neattiecas
- K-17 [Gaida Jāņa aprobāciju] DRYRAY CONTROL aprobācijā pievienot bildes un uz tām norādīt kļūdas · Claude · CONTROL 1.3.0 · 2026-12-29 · Bultiņa, rāmis, aplis, teksts; gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: neattiecas; Praktiski aprobēts: nē; Publicēts: neattiecas
- K-18 [Gaida Jāņa aprobāciju] DRYRAY CONTROL aprobācijā sadaļa «Piezīmes no Claude saziņas»: visas sarunā teiktās piezīmes ar stāvokli un atzīmēšanu · Claude · CONTROL 1.4.0 · 12-29 · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- K-19 [Testa vidē] Integrētais aprobācijas režīms testa vidē (P16–P25): slēdzis, ceļvedis pa soļiem, notikumu un kļūdu fiksēšana, komentāri, progress, sinhronizācija ar CONTROL, vēsture · Claude · 12-30 · 30.12.: testa vidē ar 0.74.0 (būve c578ef9). Panelis atsevišķā pārlūka logā, DRYRAY ekrānā tikai slēdzis. Jāpārbauda īpašniekam: divi monitori, telefons · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- K-20 [Testa vidē] Visu izstrādes zaru konsolidācija vienā testa versijā · Claude · 12-30 · Pabeigta 31.12.: viss gatavais ir vienā zarā un testa vidē; jaunais tur nāk klāt pa versijām. Ārpusē darbs bez interneta (03-14) un divi atcelti vai aizstāti zari. Praktiski aprobē pašas funkcijas, nevis apvienošanu · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: neattiecas; Publicēts: neattiecas
- K-21 [Gaida Jāņa aprobāciju] Balss: savi vārdi jebkurā valodā, mācīšana no treniņa vietas, skaņas stipruma josla, savā balsī ierakstītas komandas; uztver arī klusāk un no tālienes · Claude · 0.82.0 · 2026-12-31 · Testa vidē kopš 0.82.0; pārbaudīts tikai ar imitāciju, gaida tavu pārbaudi · Uzbūvēts: jā; Automātiski pārbaudīts: jā; Testa vidē: jā; Praktiski aprobēts: nē; Publicēts: nē
- K-22 [Uzbūvēts] Divi Claude konti strādā paralēli ar vienu dokumentāciju un vienu CONTROL · Claude · 2027-01-01 · Darba dalījums, jau izdarītais, kopīgie faili un integrācija: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/nodosana/PARALELA_IZSTRADE.md · Uzbūvēts: jā; Automātiski pārbaudīts: neattiecas; Testa vidē: neattiecas; Praktiski aprobēts: neattiecas; Publicēts: neattiecas

## NA · Nākotnes priekšlikumi: izstrāde nav apstiprināta

- NA01 [Atlikts] Automātiska datu rezerves kopēšana un atjaunošana citā ierīcē · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Automātiska kopija un atjaunošana · prioritāte P1 · posms B · konkurenta piemērs: Mantis · saistītās prasības: Papildina: 04-03, 04-04, 04-05; CSV eksports jau ir (04-02) · atkarības: Google pieslēgšanās un Drive (04. posms) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA02 [Atlikts] Profesionāli individuālie, grupu un nodarbību PDF pārskati · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Noformēti pārskati par cilvēku, grupu un nodarbību · prioritāte P1 · posms B · konkurenta piemērs: MILO · saistītās prasības: Papildina: 09-03, 09-04 · atkarības: Rezultāti pa mērķiem (F05–F08) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA03 [Atlikts] Instruktora (vadītāja) piezīmes pie nodarbības un dalībnieka kartītes · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Piezīmes pie nodarbības un dalībnieka · prioritāte P1 · posms B · konkurenta piemērs: MILO · saistītās prasības: Jauna; radniecīga: ST03 (piezīmes pie scenārija) · atkarības: NA04; personas datu noteikumi · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA04 [Atlikts] Dalībnieka ilgtermiņa kartīte, apmeklējums un dalības vēsture · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Kartīte un apmeklējuma uzskaite · prioritāte P1 · posms B · konkurenta piemērs: MILO · saistītās prasības: Papildina: 04-06, 09-01 · atkarības: Personas datu noteikumi (produkts) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA05 [Atlikts] Vadītāju darba un sistēmas izmantošanas statistika · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Izmantošanas statistika · prioritāte P2 · posms C · konkurenta piemērs: MILO · saistītās prasības: Jauna · atkarības: NA15; privātuma noteikumi · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA06 [Atlikts] Privāta saglabāto konfigurāciju kopīgošana ar saitēm · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Kopīgošana ar saiti · prioritāte P2 · posms C · konkurenta piemērs: Dry Fire Online · saistītās prasības: Papildina: ST12 (imports un eksports ar failu) · atkarības: Glabātuve serverī (jauns pakalpojums tikai ar Jāņa piekrišanu) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA07 [Atlikts] Organizācijas koplietojama dokumentu un apstiprināto materiālu bibliotēka · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Kopīga materiālu bibliotēka · prioritāte P2 · posms C · konkurenta piemērs: MILO KnowledgeBase · saistītās prasības: Jauna; radniecīgas: ST06, 10-01 · atkarības: NA15 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA08 [Atlikts] Strukturēti mācību kursi ar apguves uzskaiti · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Vairāki kursi un apguves uzskaite · prioritāte P2 · posms D · konkurenta piemērs: Mantis, VirTra · saistītās prasības: Papildina: 08-02 (pamatkurss); nav ceļvedis (07-10) un neatjauno arhīvu (00-08) · atkarības: 08. posms · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA09 [Atlikts] Zināšanu pārbaudes pirms un pēc kursa, īpaši par drošību · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Pārbaude pirms un pēc, rezultātu salīdzinājums · prioritāte P2 · posms D · konkurenta piemērs: VirTra · saistītās prasības: Papildina: 08-02 (drošības jautājumi), 03-07 (apmācība pirms pozīcijas) · atkarības: NA08 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA10 [Atlikts] Vadītāja prezentāciju un zināšanu aptauju vide · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Prezentācijas un aptaujas grupai · prioritāte P3 · posms D · konkurenta piemērs: MILO Classroom · saistītās prasības: Jauna; neatjauno arhivēto izglītības sadaļu (00-08) · atkarības: NA09 · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA11 [Atlikts] Kursa apguves apliecinājumi · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Apliecinājums par apgūtu kursu · prioritāte P3 · posms D · konkurenta piemērs: VirTra · saistītās prasības: Jauna · atkarības: NA08; juridiskā pārbaude (12-02) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA12 [Atlikts] Nodarbību audio un video dokumentēšana ar privātuma un datu aizsardzību · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Ierakstīšana · prioritāte P4 (tālas nākotnes perspektīva, tavs lēmums 29.12.) · posms D · konkurenta piemērs: VirTra, MILO · saistītās prasības: Jauna; pretrunā ar spēkā esošo „video neieraksta un serverī neglabā”, tāpēc vajag atsevišķu Jāņa lēmumu · atkarības: Privātuma politika, piekrišanas · ietver dalībnieku novērošanu un pēcnodarbības izvērtēšanu · atgriezties tikai, kad to prasa attīstība un lietošana · pirms izstrādes atsevišķi izvērtēt privātumu, datu aizsardzību, dalībnieku informēšanu, piekļuves tiesības un glabāšanu, īpaši ar nepilngadīgajiem · līdz tam video neieraksta un serverī neglabā · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA13 [Atlikts] Gatavi aprīkojuma komplekti un lietotāju atbalsta sistēma · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Komplekti un atbalsts · prioritāte P3 · posms D · konkurenta piemērs: Mantis · saistītās prasības: Jauna; radniecīga: 12. posms · atkarības: 12. posms · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA14 [Atlikts] Specializētas VR un vairāku projekcijas ekrānu sistēmas (tikai izvērtēt) · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Izvērtējums · prioritāte P4 · posms D · konkurenta piemērs: VirTra, MILO · saistītās prasības: Jauna; radniecīgas: 05-07, 05-08 (projektors) · atkarības: Projektora pārbaude ar īstu aprīkojumu · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA15 [Atlikts] Organizāciju pārvaldība: vairāki vadītāji, administrators, grupas, piekļuves tiesības · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Lomas, tiesības, organizācijas pārskati · prioritāte P2 · posms C · konkurenta piemērs: MILO, RouteMaster principi · saistītās prasības: Papildina: 10-01 (organizāciju vietas un licences), 09-01 · atkarības: 04. un 10. posms · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA16 [Atlikts] Papildu valodas un starptautisks lietotāju atbalsts · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Jaunas valodas un atbalsts · prioritāte P3 · posms D · konkurenta piemērs: Starptautiskās platformas · saistītās prasības: Papildina: esošā LV un EN · atkarības: 12. posms · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA17 [Atlikts] Telefons kā specializēta mērķa ierīce: drošuma, iespējamības un saderības izpēte · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Izpēte · prioritāte P2 · posms D* · konkurenta piemērs: iDryfire Clip-N-Shoot · saistītās prasības: Jauna; radniecīgas: 03-01 (telefons kā kamera), 13. posms · atkarības: Ražotāja piederumi un dokumentācija · drošība: neparedzēt tiešu lāzera iedarbību uz neaizsargātu telefona kameras sensoru · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA18 [Atlikts] Trešo pušu elektronisko mērķu savietojamības izvērtējums · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Citu ražotāju ierīces · prioritāte P2 · posms D* · konkurenta piemērs: – · saistītās prasības: Papildina: 13-01 (savs Arduino mērķis) · atkarības: Ražotāju oficiālā dokumentācija un saskarnes · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA19 [Atlikts] Vienots ārējo ierīču un aprīkojuma reģistrs Studio · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Ārējo ierīču reģistrs tajā pašā Studio · prioritāte P2 · posms C* · konkurenta piemērs: – · saistītās prasības: Papildina: ST01 (aprīkojuma pārskats), 07-12 · atkarības: Studio nākamie soļi · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA20 [Atlikts] Atbalstīto ierīču, aprīkojuma un ražotāju saderības katalogs · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Katalogs ar pārbaudes statusu · prioritāte P2 · posms D* · konkurenta piemērs: – · saistītās prasības: Jauna; radniecīga: NA19 · atkarības: Praktiskas pārbaudes (11. posms) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA21 [Atlikts] Ierīču savienojumu statusa un kļūdu pārskats · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Viens pārskats par visām ierīcēm · prioritāte P1 · posms B* · konkurenta piemērs: – · saistītās prasības: Papildina: 03-01–03-03 (savienojumu statusi jau ir savās vietās), ST01 · atkarības: Vispirms inventarizēt esošos statusus (F01) · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA22 [Atlikts] DRYRAY aparatūras un programmatūras ekosistēmas ilgtermiņa koncepcija · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Modulāra ekosistēma, nepiesaistīta vienam ražotājam · prioritāte P3 · posms D* · konkurenta piemērs: – · saistītās prasības: Papildina: produkta aprakstu (atsevišķs dzinējs, sensoru notikumi) · atkarības: – · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA23 [Atlikts] Ārējo sensoru un trigeru integrācijas perspektīva (mēlītes nospiediens, pārlādēšana, magazīnas maiņa, citas fiziskas darbības) · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Sensoru, kas uztver lietotāja darbības, savietojamības izvērtējums; 13. posmā ir tikai sensoru mērķi · prioritāte P3 (Jānis 29.12.) · posms D* · konkurenta piemērs: – · saistītās prasības: Jauna; radniecīgas: 13. posms (13-01), NA19, NA20, NA22 · atkarības: 13. posms; NA19 un NA20 (reģistrs, saderība) · tikai koncepcija: tehnisko realizāciju un vērtēšanas algoritmus neizstrādā · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA24 [Atlikts] Sadarbība ar specializētā aprīkojuma un sensoru ražotājiem (izpētes piemēri: Mantis, iDryfire, Laser Ammo un citi) · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Sadarbības iespēju izpēte; neviens partneris vai savietojamība nav apstiprināta · prioritāte P3 · posms D* · piemēri: – · saistītās prasības: Jauna; radniecīgas: NA18, NA20, NA23 · atkarības un nākotnes lēmumi: Īpašnieka atļauja saziņai · ar ražotājiem bez tavas atļaujas nesazinās · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA25 [Atlikts] Oficiālo API, SDK un datu apmaiņas iespēju izvērtēšana · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Atļautie datu formāti, imports un eksports, integrāciju licences un lietošanas noteikumi · prioritāte P3 · posms D* · piemēri: – · saistītās prasības: Papildina: NA18; ST12 (savs formāts) · atkarības un nākotnes lēmumi: Ražotāju atļaujas un dokumentācija · ar ražotājiem bez tavas atļaujas nesazinās · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA26 [Atlikts] Partnerību, kopīgu produktu un licencēšanas modeļu izpēte · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Sadarbības un komerciālie modeļi · prioritāte P3 · posms D* · piemēri: – · saistītās prasības: Jauna; radniecīga: 10-01 (lietotāju licences, cits mērķis) · atkarības un nākotnes lēmumi: NA24; juridiskā pārbaude (12-02); Jāņa apstiprinājums jebkādām saistībām · ar ražotājiem bez tavas atļaujas nesazinās · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē
- NA27 [Atlikts] Saderības un partnerību pārvaldības koncepcija · 2026-12-29 · Nākotnes priekšlikums — izstrāde nav apstiprināta · apraksts: Partneru un sadarbības statuss, licencēšanas nosacījumi vienā uzskaitē · prioritāte P3 · posms D* · piemēri: – · saistītās prasības: Papildina: NA19, NA20 · atkarības un nākotnes lēmumi: NA19, NA20; dublējošu sistēmu neveido · ar ražotājiem bez tavas atļaujas nesazinās · Uzbūvēts: nē; Automātiski pārbaudīts: nē; Testa vidē: nē; Praktiski aprobēts: nē; Publicēts: nē

## Versiju vēsture

- 0.93.0 · 2027-01-02 · Jaunais DRYRAY ADMIN pēc maketa; bez pieslēgšanās viss slēgts (B-26) · Claude (Jāņa konts) · commit 17bc2c9 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts GitHub izturēts (imitācija) · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.92.0 · 2027-01-02 · BOOT, sākuma ekrāns, „Mans konts”; dati nodalīti pa kontiem; kvalitātes labojumi B-15 līdz B-23 · Claude (Jāņa un Outland konts) · commit 38d605a · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts GitHub izturēts (imitācija) · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.91.0 · 2027-01-02 · DRYRAY ADMIN savā adresē aiz Cloudflare Access · Claude (Jāņa konts) · commit 46ed6c0 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts GitHub izturēts (imitācija) · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.90.0 · 2027-01-02 · Pieslēgšanās pirmā, izmēģinājumi arī ierīcei, vēsture pieder kontam, vides žetons · Claude (Jāņa konts) · commit 17112e1 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts GitHub izturēts (imitācija) · Bija testa vidē; iekļauta 0.91.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.89.0 · 2027-01-02 · Viena pilna licence, trīs termiņa veidi, regulējami izmēģinājumi · Claude (Jāņa konts) · commit 357dfe0 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Sīkāk: CHANGELOG.md un docs/HANDOFF.md zarā r9jpnf · Bija testa vidē; iekļauta 0.91.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.88.0 · 2027-01-02 · Iekšējais lietotāja ID, piekļuves kontrole, ADMIN četras sadaļas · Claude (Jāņa konts) · commit b4065ad · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts GitHub izturēts (imitācija) · Bija testa vidē; iekļauta 0.91.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.87.0 · 2027-01-02 · Beta testētāju programma un anketas · Claude (Jāņa konts) · commit 8aecb49 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts GitHub izturēts (imitācija) · Bija testa vidē; iekļauta 0.91.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.86.0 · 2027-01-02 · Trases ar stacijām; izmēģināšana nodarbībā; zonu punkti brīvajā treniņā; mērķu kodi 13–48 · Claude (Outland konts) · commit a27090c · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts GitHub: 198 no 198 grupām, 3681 pārbaude (imitācija); dzīvajā adresē pārbaudīta · Bija testa vidē; iekļauta 0.91.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.85.0 · 2027-01-02 · Licences uz Cloudflare D1, DRYRAY ADMIN, beta statuss · Claude (Jāņa konts) · commit 65b0b5a · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Sīkāk: CHANGELOG.md un docs/HANDOFF.md zarā r9jpnf · Bija testa vidē; iekļauta 0.91.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.84.0 · 2027-01-02 · Google Drive sinhronizācija, atvēršana bez interneta, divi izmēģinājumi · Claude (Jāņa konts) · commit 8a11446 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Sīkāk: CHANGELOG.md un docs/HANDOFF.md zarā r9jpnf · Bija testa vidē; iekļauta 0.91.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.83.0 · 2027-01-02 · Studio: scenāriji nodarbībā, loga un kopīgie iestatījumi, profili, jauktie vingrinājumi vadītājam · Claude (Outland konts) · commit 0b0e2ba · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts GitHub: 188 no 188 grupām, 3501 pārbaude (imitācija); dzīvajā adresē pārbaudīta · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.82.0 · 2026-12-31 · Labojumi pēc 0.81.0 pārbaudes, balss apmācība, jauktie vingrinājumi Studio, vadības lapas zīmējums · Claude · commit 23d1d23 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts lokāli: 181 no 181 grupām, 3402 pārbaudes (imitācija); pēc tam viltus trāpījuma labojums, atkārtotas tikai skartās grupas; dzīvajā adresē pārbaudīta · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.81.1 · 2026-12-31 · Labojumi pēc 0.81.0 pārbaudes ar īstu kameru · Claude · commit d1271b2 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub 177 no 178 grupām; atrastā kļūda (viltus trāpījums, pagriežot kameru) salabota 0.82.0. Atsevišķi nav izvietota · Testa vidē (kopā ar 0.82.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.81.0 · 2026-12-31 · Visi 31.12. labojumi vienā versijā un balss komandas „Uguni!” un „Stop!” · Claude · commit ca97540 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts GitHub: 167 no 167 grupām, 3113 pārbaudes (imitācija); dzīvajā adresē pārbaudīta · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.80.0 · 2026-12-31 · Balss komandas · Claude · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pārbaudīta kopā ar 0.81.0 · Testa vidē (kopā ar 0.81.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.79.0 · 2026-12-31 · Katram vingrinājumam savs mērķis · Claude · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pārbaudīta kopā ar 0.81.0 · Testa vidē (kopā ar 0.81.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.78.0 · 2026-12-31 · Pilns rezultāts pēc katra vingrinājuma · Claude · commit f574e1b · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pārbaudīta kopā ar 0.81.0 · Testa vidē (kopā ar 0.81.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.77.1 · 2026-12-31 · Vadības lapas pogas un lodziņš, rokturi · Claude · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pārbaudīta kopā ar 0.81.0 · Testa vidē (kopā ar 0.81.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.77.0 · 2026-12-31 · Progresa līkne, dienas izaicinājums, pamatkurss un rezultātu pārskats PDF · Claude · commit b6ce0a1 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pilnais komplekts GitHub un lokāli 31.12.: 153 no 153 grupām izturētas, 2864 pārbaudes (imitācija); dzīvajā adresē pārbaudīts · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.76.0 · 2026-12-31 · Dienas izaicinājums un pamatkurss · Claude · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pārbaudīta kopā ar 0.77.0 · Testa vidē (kopā ar 0.77.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.75.0 · 2026-12-31 · Progresa līkne un Studio scenāriju savietojamība · Claude · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Pārbaudīta kopā ar 0.77.0 · Testa vidē (kopā ar 0.77.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.74.1 · 2026-12-31 · Ceļveža labojumi: drošības lauki, dalībnieku iestatījumi, kartītes bez robiem · Claude · commit 920ee4c · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (2664 pārbaudes, imitācija) · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.74.0 · 2026-12-29 · Ceļvedis pārstrādāts interaktīvs, kā RouteMaster · Claude · commit f9d6d6f · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts otrajā mēģinājumā (imitācija) · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.73.0 · 2026-12-29 · Ceļvedis, 1. solis: sākuma ekrāns un «Pirmā iepazīšanās» · Claude · commit b0039fe · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitācija) · Testa vidē · aprobācija: Ceļveža slaidu loģiku noraidīji (29.12.) · nav publicēta
- 0.72.0 · 2026-12-29 · Vingrinājumi, dueļi un spēles vadītāja nodarbībā · Claude · commit 693b257 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitācija) · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.71.0 · 2026-12-29 · Rezultāti pa mērķiem, 5–8 pozīcijas, dažādas kameras, papildu kamera ar diviem mērķiem, telefona kameras izvēle · Claude · commit 2ed9a12 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitācija) · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.69.0 · 2026-12-29 · Vadības lapas lodziņš dalībnieka logā; vairākas lapas ar darbības apgabalu · Claude · commit 571b378 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitācija) · Testa vidē (kopā ar 0.69.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.67.1 · 2026-12-29 · Trāpījums pa vadības lapu neskaitās; tveršanas lauks to apiet · Claude · commit f987b12 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitācija) · Testa vidē (kopā ar 0.69.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.67.0 · 2026-12-29 · Dalībnieka noņemšana no pozīcijas, logu rokturi vadītājam · Claude · commit ac767e5 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitācija) · Testa vidē (kopā ar 0.69.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.66.2 · 2026-12-29 · Poga „Netvert ap” loga augšā · Claude · commit e325d7c · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitācija) · Testa vidē (kopā ar 0.69.0) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.66.1 · 2026-12-29 · Atskaite sākas, kad rāda „Mērķis nav redzams”; bez mērķiem lauki atgriežas pilni · Claude · commit 9c380a5 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitācija) · Testa vidē (kopā ar 0.66.1) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.66.0 · 2026-12-29 · Loga pogas ar nosaukumiem šaurā logā, mērķu pogas 4 rindā, platāki paneļi, mērķis pārliekams uz citu logu · Claude · commit 6950da0 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitācija) · Testa vidē (kopā ar 0.66.1) · aprobācija: Nav pārbaudīts · nav publicēta
- 0.65.0 · 2026-12-29 · Tveršanas lauks pēc atskaites, kad blakus mērķi neredz · Claude · commit a3db373 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitācija) · Testa vidē · aprobācija: Nav pārbaudīts · nav publicēta
- 0.64.0 · 2026-12-29 · Vairākas kameras vienam dalībniekam vadītāja nodarbībā · Claude · commit afa4751 · https://github.com/cadet-tools/DrayRay/pull/40 · pārbaudes: GitHub pilnais komplekts izturēts (imitētas kameras) · Testa vidē iekļauta 0.65.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.62.1 · 2026-12-29 · Vadītāja logos dalībnieka vārds nav apgriezts · Claude · commit ce565f6 · https://github.com/cadet-tools/DrayRay/pull/40 · pārbaudes: Īsā pārbaude izturēta [sikums] · Testa vidē iekļauta 0.64.0 · aprobācija: Pārbaudāms 0.64.0 aprobācijā (1. punkts) · nav publicēta
- 0.62.0 · 2026-12-28 · Papildu kameras līdz 12, lielā laukuma dalīšana ar rokturiem, „Pievienot kameru”, sānu paneļa platums · Claude · commit dbf9261 · https://github.com/cadet-tools/DrayRay/pull/39 · pārbaudes: GitHub pilnais komplekts izturēts (imitētas kameras) · Testa vidē iekļauta 0.64.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.61.1 · 2026-12-28 · Tuvināšanas poga pārcelta no kameras attēla vidus uz loga augšējo pogu rindu · Claude · commit ef42eec · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Automātiski ar imitāciju · Testa vidē iekļauta 0.62.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.61.0 · 2026-12-28 · Apvienots 0.55.1–0.60.0: tveršana, spoguļošana, „?”, vairākas kameras, vingrinājumi un bibliotēka, Studio, projektora mērķis, progresa lapa · Claude · commit 1330c8a · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: GitHub pilnais komplekts izturēts (imitēta kamera) · Testa vidē iekļauta 0.62.0 · aprobācija: Nav pārbaudīts · nav publicēta
- 0.60.0 · 2026-12-28 · DRYRAY Studio (poga augšējā joslā un izvēlnē): mērķu sagatavošana. Izvēlas mērķi (9 lapas) un daudzumu, vairākus mērķus vienā drukā, sākuma numuru; priekšskatījums un druka. Viena mērķa līdz 12 gabaliem; poga „Drukāt visu bibliotēku” ar izvēli, cik no katra. · Claude · commit f0d7d24 · pārbaudes: Nav pierakstīts atsevišķi · Testa vidē (kā daļa no 0.61.0) · aprobācija: Nav pierakstīta · nav publicēta
- 0.59.0 · 2026-12-28 · Projektora mērķis, apvienots ar 0.55.0 · Claude · commit 65233e7 · pārbaudes: Pilnais komplekts izturēts (imitēta kamera) · Testa vidē (kā daļa no 0.61.0) · aprobācija: Nav pierakstīta · nav publicēta
- 0.58.0 · 2026-12-28 · Pie izvēlēm visā programmā „?” ar īsu skaidrojumu (datorā arī uzvirzot peli). Garās paskaidrojuma rindas, ko tas aizstāj, ekrānā vairs nestāv. Uztveršana un punkti nemainās. Versiju numuri 0.56–0.57 rezervēti paralēliem darbiem. · Claude · commit 427701f · pārbaudes: Nav pierakstīts atsevišķi · Testa vidē (kā daļa no 0.61.0) · aprobācija: Nav pierakstīta · nav publicēta
- 0.57.0 · 2026-12-28 · Vingrinājumi, dueļi, mērķu bibliotēka un vadības lapa (zari 0.32.0–0.37.0, skat. zemāk) pārnesti uz 0.55.0 dizainu un trāpījumu tveršanu. · Claude · commit 102f33a · pārbaudes: Nav pierakstīts atsevišķi · Testa vidē (kā daļa no 0.61.0) · aprobācija: Nav pierakstīta · nav publicēta
- 0.56.0 · 2026-12-28 · Individuālajā treniņā vienam dalībniekam var pievienot vēl kameras (USB vai telefons), katrai savu mērķi, piemēram, aiz stūra. Šāvieni no visām krājas vienā sērijā ar vienu laiku; rezultātā redz, kurā mērķī trāpīts. Vienai personai līdz 12 mērķiem (5.–12. lapa… · Claude · commit a531c81 · pārbaudes: Nav pierakstīts atsevišķi · Testa vidē (kā daļa no 0.61.0) · aprobācija: Nav pierakstīta · nav publicēta
- 0.55.1 · 2026-12-28 · Tuvināšanas lodziņā „Spoguļattēls”: apgriež kameras skatu pa kreisi un pa labi. Trāpījumu uztveršana nemainās. · Claude · commit 1f48e2d · pārbaudes: Nav pierakstīts atsevišķi · Testa vidē (kā daļa no 0.61.0) · aprobācija: Nav pierakstīta · nav publicēta
- 0.55.0 · 2026-12-28 · Telefona kamerai datorā redz saņemto kadru skaitu; ja to ir par maz, parādās brīdinājums, jo īss zibsnis var pazust. · Claude · commit b7452d0 · https://github.com/cadet-tools/DrayRay/pull/34 · pārbaudes: Izturētas pirms izvietošanas · Testa vidē (kā daļa no 0.55.0) · aprobācija: Daļēji: ap mērķi un izslēgtie laukumi darbojas · nav publicēta
- 0.54.0 · 2026-12-28 · Katram dalībniekam loga iestatījumos sava lāzera krāsa; noklusējumā tā, kas iestatījumos. Ar dažādām krāsām katram savi izslēgtie laukumi. IR kamerai izvēles nav. · Claude · commit 7ae6e16 · pārbaudes: Iekļautas 0.52.0 vai 0.55.0 pārbaudē · Testa vidē (kā daļa no 0.55.0) · aprobācija: Daļēji: ap mērķi un izslēgtie laukumi darbojas · nav publicēta
- 0.53.0 · 2026-12-28 · Katrā logā tuvināšanas poga: kameras tuvinājums, attēls pa visu logu un loga lielums pārvietojamā lodziņā; „Atcelt” atjauno iepriekšējo. · Claude · commit d33192b · pārbaudes: Iekļautas 0.52.0 vai 0.55.0 pārbaudē · Testa vidē (kā daļa no 0.55.0) · aprobācija: Daļēji: ap mērķi un izslēgtie laukumi darbojas · nav publicēta
- 0.52.0 · 2026-12-28 · Ķeksis „Vienai personai vairāki mērķi” mērķa loga iestatījumos un individuālā treniņa sānu panelī; atlasa lapas 1–4, ko lietot. Tām jābūt vienas kameras attēlā, noteikšana automātiska. Izvēlas, vai sērija ir viena visiem mērķiem vai katrā mērķī sava (individuā… · Claude · commit 09b35b8 · pārbaudes: Izturētas pirms izvietošanas · Testa vidē (kā daļa no 0.55.0) · aprobācija: Daļēji: ap mērķi un izslēgtie laukumi darbojas · nav publicēta
- 0.51.0 · 2026-12-28 · „Tvert ap mērķi” slēdzis arī katra mērķa loga iestatījumos; kopējais paliek un, pārslēdzot, attiecas uz visiem. · Claude · commit d7915de · pārbaudes: Iekļautas 0.52.0 vai 0.55.0 pārbaudē · Testa vidē (kā daļa no 0.55.0) · aprobācija: Daļēji: ap mērķi un izslēgtie laukumi darbojas · nav publicēta
- 0.50.0 · 2026-12-28 · Zars „trāpījumi ap mērķi” (sākotnēji 0.32.0, skat. zemāk) pievienots 0.49.2: slēdzis „Tvert ap mērķi”, pēc noklusējuma izslēgts. · Claude · commit a375fae · pārbaudes: Iekļautas 0.52.0 vai 0.55.0 pārbaudē · Testa vidē (kā daļa no 0.55.0) · aprobācija: Daļēji: ap mērķi un izslēgtie laukumi darbojas · nav publicēta
- 0.49.3 · 2026-12-28 · Publiskajā adresē imitētās demonstrācijas vietā ir īstā programma. · Claude · commit dc7840d · https://github.com/cadet-tools/DrayRay/pull/38 · pārbaudes: Publiskā pārbaude izturēta (imitēta kamera) · Publiskā vide · aprobācija: Nav pierakstīta · publicēta
- 0.49.2 · 2026-12-28 · Iemesls pie neaktīvas „Uz treniņu” tagad ir dzeltena brīdinājuma poga vienā rindā ar pogām; tā ved uz posmu „Drošība”. 0.49.1 pelēko tekstu nevarēja pamanīt. · Claude · commit 200630f · https://github.com/cadet-tools/DrayRay/pull/33 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.49.1 · 2026-12-28 · Kad poga „Uz treniņu” ir neaktīva, zem tās redzams iemesls: posmā „Drošība” apstiprināto punktu skaits. Bloķēšanas nosacījumi nav mainīti; treniņu var atvērt arī bez dalībniekiem. · Claude · commit b9f945b · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.49.0 · 2026-12-28 · Poga „Turpināt”: kad dalībnieks atstāj pozīciju, vadītājs var atļaut vēl sērijas tajā pašā pozīcijā vai vēl piegājienus rindas galā. · Claude · commit f041689 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.48.0 · 2026-12-27 · Telefona kameru logs: ar vairākiem telefoniem šaurā vai zemā logā saturs vairs neiet ārā no kastes. Ritinās telefonu saraksts. · Claude · commit 94aa056 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.47.0 · 2026-12-27 · QR skeneris nolasa DRYRAY kodus (pievienošanās, telefona kamera, dalībnieka tāfele, savienojuma atjaunošana). · Claude · commit e08e8a1 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: QR skeneris un savienojumi apstiprināti ar īstām ierīcēm · publicēta
- 0.46.3 · 2026-12-26 · Apmācībā palielinājums un panoramēšana notiek attēla logā. Pēc aizvēršanas atjaunojas kursa izkārtojums. Desmit kļūdu attēliem vienāds laukums ar parakstu virs apakšējās malas. · Codex · commit ae790f5 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.46.2 · 2026-12-26 · Apmācībā 30 PNG attēli, 17 soļi, sinhronas acu kartītes, slīdņa posmu gaismas, 10 kļūdu piemēri un animēts ķeksītis. Attēlus var palielināt un aizvērt ar ×. Palielinātas A/B/C kartītes un atbilžu pogas. QR priekšskatījuma galvenē pilnais logo. · Codex · commit 2314b49 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.46.1 · 2026-12-26 · V0.46.0 praktiskās aprobācijas dizaina labojumi. Kameras iestatījumi telefonā atveras dialogā, pozīcijas aizpilda rindu, mērķu priekšskatījums pielāgojas logam. Pārskatīta izvēlne, apmācība, grafika izvēles līnija un manuālā dalībnieka anketa. Sākumā zem valod… · Codex · commit 024e5fc · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.46.0 · 2026-12-26 · Dizaina kandidāts Jāņa pārbaudei darba zarā. Vienādoti vadīklu izmēri, anketas, kartīšu atstarpes un soļu virsraksti. Īsos logos uzlabota rezultātu un izglītības uzdevumu redzamība. Pievienotas vizuālās pārbaudes abās valodās un attēli salīdzināšanai. Programm… · Codex · commit 27f38f2 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.45.0 · 2026-12-26 · Vadītāja sagatavošana sešos soļos ar kopsavilkumu; anketas papildu lauki ar nosaukumiem. · Claude · commit 1c5f561 · https://github.com/cadet-tools/DrayRay/pull/32 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.44.0 · 2026-12-25 · Dalībniekam „Beigt dalību” ar apstiprinājumu, noslēguma ekrāns un privātuma politika. · Claude · commit f67118e · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.43.0 · 2026-12-25 · Dalībnieka telefonā apmācības soļi ietilpst vienā ekrānā bez ritināšanas; pogas vairs neiziet ārpus rāmjiem. · Claude · commit 1d8d753 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.42.0 · 2026-12-25 · Izstrādātāja režīms testēšanai: iestatījumos „Atvērt izstrādātāja logu” (arī Ctrl+Shift+D). Jaunā logā darbību žurnāls (kas spiests, kas atvēries, paziņojumi, stāvokļi, kamera, kļūdas), ierīce, krātuve, rādīšanas palīgi un ekrāna izmēri. LV un EN. · Claude · commit a2ae525 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.41.2 · 2026-12-25 · „Nodarbības iestatījumi” un „Parādīt adresi” izskatās kā pogas ar bultiņu, lai var redzēt, ka tos var atvērt. · Claude · commit ad015b5 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.41.1 · 2026-12-25 · Rezultātu ekrāns testa vidē un demonstrācijā rādīja „404”: lapa `results.html` netika likta būvē. Ja lapa neatveras, logs aizveras ar paziņojumu, nevis atkārtoti rāda „Negaidīta kļūda”. · Claude · commit eb817fd · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.41.0 · 2026-12-25 · Paziņojumu logā „Atvērt visu sarakstu” un „Aizvērt” datorā ir vienā rindā. · Claude · commit 830ce5d · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.40.0 · 2026-12-25 · Vadītāja nodarbības un pozīciju ekrāns pārveidots: viena nodarbības kartīte, vienādas pozīciju kartītes, parasta izmēra pogas; „Izslēgt”, „Beigt nodarbību” un „Izlozēt no jauna” kļūst sarkanas tikai pirms apstiprinājuma. · Claude · commit 67b6323 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.39.0 · 2026-12-25 · Interaktīva apmācība pirms pozīcijas: 4 drošības likumi ar ātru pārbaudi, stabila pozīcija (stāvus, no ceļa, guļus), tēmēšana un dominējošā acs, elpošana, mēlītes nospiediens, komandas un darbības šautuvē, ieroča kļūmes, kļūdu atpazīšana. Dalībniekam tā atvera… · Claude · commit 4c8093e · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.38.0 · 2026-12-25 · Rezultātu ekrāns atsevišķā logā (otram monitoram vai projektoram): vietas pēc punktiem un desmitniekiem, sērijas, pozīcijas, rinda un izsaukums uz pozīciju. LV un EN. · Claude · commit 24b5ab9 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.37.1 · 2026-12-25 · Dalībnieka telefona vēsturē vairs nepazūd sērija, kurai visi šāvienu skaitļi sakrīt ar iepriekšējo. · Claude · commit 2a46f16 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.37.0 · 2026-12-25 · Īsais 6 zīmju kods (`#/kods`), ja telefona kamera nevar noskenēt QR. Kods mainās apmēram ik pēc 9 minūtēm; starpnieka kods (`Code.gs`) nav jāmaina. · Claude · commit 421ea78 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.36.0 · 2026-12-25 · Mērķu bibliotēka (Izvēlne → Mērķu bibliotēka): gredzenu mērķis, pieci silueti (tostarp ķīlnieks), desmit apļi, sektoru mērķis, figūras un cipari un vadības lapa. Visi ar DRYRAY logo, komplektā 1–4 lapas ar saviem stūra kodiem, ar ieteikumu vingrinājumam. · Claude · commit 124cfcc · pārbaudes: Nav pierakstīts atsevišķi · Testa vidē iekļauta 0.74.0; publiskajā nav · aprobācija: Nav pierakstīta · nav publicēta
- 0.35.0 · 2026-12-25 · Taktiskie: nosauktā vieta, atmiņa, laika norma, seši ātri, šāviena pulkstenis. Precizitāte: bez kļūdas. Spēles: pulkstenis, 101 un 101 duelis. Filtrs „Spēles”. · Claude · commit e7888bd · pārbaudes: Nav pierakstīts atsevišķi · Testa vidē iekļauta 0.74.0; publiskajā nav · aprobācija: Nav pierakstīta · nav publicēta
- 0.33.1 · 2026-12-25 · Kājene ir viena tieva josla: pa kreisi izstrādātājs CADET.LV (saite uz e-pastu), pa labi DRYRAY ar versiju, viens paziņojums, ka rīks ir izstrādē, un privātuma politika; telefonā divas rindas. Autora vārda programmā vairs nav. · Claude · commit 84b2fd3 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.33.0 · 2026-12-25 · Nodarbības gaita pārbūvēta pēc Jāņa apraksta: vadītājs uzņem dalībnieku, telefonā drošības noteikumi, pozīciju rinda (nākamais, ej uz pozīciju, esmu pozīcijā, atstāj pozīciju), atļauja pozīcijā (ieslēdzama), piegājieni un sērijas, „Izlaist” un „Izslēgt”, rinda… · Claude · commit d685d49 · https://github.com/cadet-tools/DrayRay/pull/27 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.32.0 · 2026-12-25 · Slēdzis „Tvert ap mērķi” (Tvert / Netvert) treniņa sākumā un iestatījumos (Sērija). Ieslēgts: ieskaita garāmšāvienus visā kameras redzamajā laukumā (0 punktu), kameras skats rāda visu kadru, digitālais mērķis attālinās, lai tālus trāpījumus redzētu. Pēc noklus… · Claude · commit 7326427 · https://github.com/cadet-tools/DrayRay/pull/29 · pārbaudes: Nav pierakstīts atsevišķi · Testa vidē iekļauta 0.74.0; publiskajā nav · aprobācija: Nav pierakstīta · nav publicēta
- 0.31.2 · 2026-12-25 · Reģistrētiem dalībniekiem vadītājs vārdus neraksta: dalībniekus pieņem, un programma izlozē maiņas un pozīcijas. Telefons rāda maiņu, pozīciju, maiņas pirms sevis un „Ej uz pozīciju”; pēc savas maiņas paliek rezultāts. · Claude · commit 451ed6c · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.31.1 · 2026-12-25 · Anketā bez iestatīšanas ir lauks „Klase / kurss”; vadītājs to var mainīt vai izņemt un pierakstīt grupas nosaukumu, ko dalībnieks redz anketā. · Claude · commit 68c0b3b · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.31.0 · 2026-12-25 · Nodarbības gaita dalībnieka telefonā: anketa, gaidīšana, klātbūtnes apstiprinājums, vadītāja apstiprinājums, piešķirtā vieta ar animāciju, sērijas pārskats un noslēgums; nodarbības ilgums un savienojuma statuss. Telefons atceras pieteikumu un savienojas no jau… · Claude · commit 75b4cc4 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.30.0 · 2026-12-25 · Dalībnieka telefons rāda to pašu pārskatu, ko vadītājs: laiku kopš starta, atskaiti un komandu „UGUNI!”, pelēku mērķi pirms starta, statistiku, šāvienu tabulu (pirmais augšā) un pēc sērijas līnijas mērķī. Stāvus un guļus. · Claude · commit 7933a86 · https://github.com/cadet-tools/DrayRay/pull/26 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.29.0 · 2026-12-25 · Posms 03.e: nodarbības solī „Dalībnieki” poga „Parādīt QR anketu”. Dalībnieki no saviem telefoniem piesakās ar vārdu, uzvārdu un vadītāja noteiktiem laukiem (līdz 4); viens kods visai grupai. Vadītājs sarakstu labo, dzēš, lejupielādē (CSV) un ieliek vārdus log… · Claude · commit 76edb9f · https://github.com/cadet-tools/DrayRay/pull/25 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.28.0 · 2026-12-25 · Posms 03.d: dalībnieka telefons. Grupas treniņā katra dalībnieka logā ir telefona poga; tā parāda vienreizēju QR kodu, vadītājs ierīci apstiprina, un telefonā redzams tikai šī dalībnieka mērķis, trāpījumi un punkti. Vairāki telefoni reizē. Ar īstu telefonu nav… · Claude · commit e39d459 · https://github.com/cadet-tools/DrayRay/pull/24 · pārbaudes: Nav pierakstīts atsevišķi · Bija publiska līdz 0.49.2 · aprobācija: Nav pierakstīta · publicēta
- 0.27.0 · 2026-12-25 · Posms 03.c: savienotu telefonu var lietot par treniņa kameru gan individuālajā, gan vadītāja vidē. Attēlu apstrādā dators ar to pašu uztveršanu, ko web kamerai; dzinējs nav mainīts. Ar lāzeru nav pārbaudīts. · Claude · commit 59d02b4 · https://github.com/cadet-tools/DrayRay/pull/23 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.26.0 · 2026-12-24 · Posma 03 trešās daļas pirmā puse (03.c): „Savienot telefonu” datorā un „Savienot ar datoru” telefonā, vienreizējs QR kods, apstiprinājums datorā, telefona kameras tiešraide datorā; pārbaude `tests/audits/telefons.cjs`. Trāpījumus no telefona vēl neskaita, tāpē… · Claude · commit 44ae99a · https://github.com/cadet-tools/DrayRay/pull/22 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.25.0 · 2026-12-24 · Posma 03 otrā daļa (03.b): starpnieka kods Google Apps Script, savienošana ar vienreizēju kodu un šifrētu WebRTC savienojumu; pārbaude `tests/audits/starpnieks.cjs`. Saskarne nav mainīta. Starpnieks izvietots, adrese ierakstīta `config.js`; darbplūsma „Starpni… · Claude · commit 82e9b55 · https://github.com/cadet-tools/DrayRay/pull/20 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.24.1 · 2026-12-24 · Rezultātu vēstures 200 ierakstu ierobežojums noņemts; ja pārlūka krātuve ir pilna, par to brīdina. · Claude · commit b2e7521 · https://github.com/cadet-tools/DrayRay/pull/21 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.24.0 · 2026-12-24 · Posma 03 pirmā daļa (03.a): savienojuma slānis `app/src/connect/` ar ziņu formātu un pārbaudi, rindu, apstiprinājumiem un dubultu atmešanu; pārbaude `tests/audits/savienojums.cjs`. Saskarne un uztveršana nav mainīta, programma slāni vēl nelieto. · Claude · commit cdefadb · https://github.com/cadet-tools/DrayRay/pull/19 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.23.2 · 2026-12-24 · „Instruktors” visur programmā un instrukcijās ir „Vadītājs” (angliski „Leader”). · Claude · commit e52cb99 · https://github.com/cadet-tools/DrayRay/pull/18 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.23.1 · 2026-12-24 · Labots: rezultāta atskaņošanu vairs nepārtrauc kameras stāvokļa maiņa. · Claude · commit 80f2ca5 · https://github.com/cadet-tools/DrayRay/pull/16 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.23.0 · 2026-12-24 · Vēsturē grafiki un rādītāji, filtri, šāvienu atskaņošana un kopā sākto sēriju salīdzinājums. · Claude · commit 3f886f8 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.22.0 · 2026-12-24 · Sēriju vēsture šajā ierīcē: „Mans progress” un „Rezultāti” ar mērķi, šāvienu tabulu, labākajiem rezultātiem un dzēšanu. · Claude · commit 63acf6e · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.21.7 · 2026-12-24 · Telefonā „kopā ar draugiem” visi mērķi ir vienā ekrānā (guļus blakus, stāvus viens zem otra) ar vienu kopēju vadību. · Claude · commit 3273737 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.21.6 · 2026-12-24 · Web kamerai ar sarkano lāzeru šāvienu meklē arī pēc sarkanuma pieauguma, ne tikai spožuma. Izslēdzams: „Iestatījumi” → „Papildu” → „Sarkanais uz gaiša fona”. Uz pilnīgi izbalināta balta tas nepalīdz; iespējami viltus šāvieni no maziem sarkaniem priekšmetiem, k… · Claude · commit ca0f9ab · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.21.5 · 2026-12-24 · Tiklīdz visas kameras redz mērķi, ekrāna vidū piedāvā gaismas kalibrāciju („Kalibrēt” vai „Neveikt kalibrēšanu”). Izvēli atceras, līdz lapu pārlādē; nākamajā treniņā izvēlēto kalibrāciju veic bez jautājuma. „Iestatījumos” var pārkalibrēt. · Claude · commit 0ff3380 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.21.4 · 2026-12-23 · Auto kalibrācija fonu mēra pareizi (K4): `p95` tagad ir 95. procentile, nevis 5. Slieksnis ir virs papīra spilgtuma, un „Pārāk gaišs fons” pēc kalibrācijas vairs nerodas no šīs kļūdas. Dzinēja etalonā mainītas tikai divas auto kalibrācijas virknes (slieksnis 9… · Claude · commit be3d204 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.21.3 · 2026-12-23 · „Atskaņot šāvienus” arī grupas (instruktora) rezultātā, katra šāvēja logā. · Claude · commit a0bcfb9 · https://github.com/cadet-tools/DrayRay/pull/15 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.21.2 · 2026-12-23 · Lāzera pārbaudes punkti vairs nepaliek sērijā. · Claude · commit 29c4fbd · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.21.1 · 2026-12-23 · Izvēle „Kamera / Grafiskais”, noklusējums ir kameras skats. Sērijas laikā atkal redz dzīvu kameras attēlu ar robežu, gredzeniem, kodiem, riska masku, uztvertā punkta apli un kustības līnijām. · Claude · commit 8c14151 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.21.0 · 2026-12-23 · Sadaļā „Profils un konts” neobligāts segvārds. · Claude · commit ce00593 · https://github.com/cadet-tools/DrayRay/pull/14 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.20.2 · 2026-12-23 · Cloudflare Workers vides: privāta testa vide ar piekļuves frāzi un publiskā demonstrācija (apraksts). GitHub Pages pagaidām paliek. · Claude · commit 5ef86b4 · https://github.com/cadet-tools/DrayRay/pull/13 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.20.1 · 2026-12-23 · Publiskajā demonstrācijā pēc jaunas versijas publicēšanas pārlūks varēja sajaukt vecos un jaunos failus: „Demonstrācija neielādējās” un nebija BOOT animācijas. Katra failu adrese tagad satur salikuma versiju, un neizdevusies ielāde vienreiz tiek atkārtota. · Claude · commit 19c4930 · https://github.com/cadet-tools/DrayRay/pull/12 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.20.0 · 2026-12-23 · „Kas trenējas?”: Individuāli vai Instruktors, bez pieteikšanās. · Claude · commit 15b3ca1 · https://github.com/cadet-tools/DrayRay/pull/10 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.19.0 · 2026-12-23 · `app/src/engine/`: dzinējs saņem kadru un atdod trāpījumu, trases punktu vai neko. · Claude · commit 795c7ae · https://github.com/cadet-tools/DrayRay/pull/9 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.18.0 · 2026-12-23 · BOOT animācija ar oriģinālo logotipu (ap 3 s), izlaižama, ar samazinātas kustības režīmu. · Claude · commit 92f6bd9 · https://github.com/cadet-tools/DrayRay/pull/7 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.17.0 · 2026-12-23 · Bibliotēka izglītības režīmā: savas aktivitātes un seši esošie uzdevumi kā demonstrācijas aktivitātes. Meklēšana bez garumzīmēm, kategorijas (arī savas) un grūtības pakāpes. · Claude · commit 93692ff · https://github.com/cadet-tools/DrayRay/pull/6 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.16.0 · 2026-12-22 · Režīmu izvēle Treniņš / Izglītība sākuma ekrānā. Pēdējā izvēle saglabājas. · Claude · commit a7741b1 · https://github.com/cadet-tools/DrayRay/pull/3 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.15.0 · 2026-12-22 · Visas saskarnes pārbaudes ar vienu komandu (`npm test` mapē `tests/audits`) un automātiski GitHub Actions. · Claude · commit 08c47ac · https://github.com/cadet-tools/DrayRay/pull/2 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.14.0 · 2026-12-22 · Vienota dizaina koncepcija no D3 un V5. · Claude · commit 08324dd · https://github.com/cadet-tools/DrayRay/pull/1 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta
- 0.13.0 · 2026-12-22 · Pauze katram šāvējam un visiem, arī ar taustiņu P. Pauzes laiks netiek skaitīts (R8). · Claude · commit 6b9aba0 · pārbaudes: Nav pierakstīts atsevišķi · Iekļauta publiskajā 0.49.3 · aprobācija: Nav pierakstīta · publicēta

## Atjaunošanas punkti

- CONTROL 1.0.0 · 2026-12-28 · atjaunosana-control-v1.0.0 · 1cdba6f · DRYRAY CONTROL pirms C01–C11 · apstiprināts: – · https://github.com/cadet-tools/DrayRay/tree/atjaunosana-control-v1.0.0
- lapa v2 · 2026-12-28 · atjaunosana-progresa-lapa-v2 · 0bc0d00 · Progresa lapa pirms DRYRAY CONTROL · apstiprināts: – · https://github.com/cadet-tools/DrayRay/tree/atjaunosana-progresa-lapa-v2
- 0.49.2 · 2026-12-28 · atjaunosana-v0.49.2 · 200630f · Publicētā versija · apstiprināts: Tu atļāvi publicēt · https://github.com/cadet-tools/DrayRay/tree/atjaunosana-v0.49.2
- lapa v1 · 2026-12-28 · atjaunosana-progresa-lapa-v1 · 45b9f28 · Progresa lapa pirms šīs papildināšanas · apstiprināts: – · https://github.com/cadet-tools/DrayRay/tree/atjaunosana-progresa-lapa-v1
- 0.46.3 · 2026-12-27 · atjaunosana-v0.46.3 · ae790f5 · Codex dizaina gala stāvoklis · apstiprināts: Apmācības sadaļa apstiprināta · https://github.com/cadet-tools/DrayRay/tree/atjaunosana-v0.46.3
- 0.45.0 · 2026-12-26 · atjaunosana-v0.45.0 · 759bc00 · Pirms Codex dizaina audita · apstiprināts: Nē · https://github.com/cadet-tools/DrayRay/tree/atjaunosana-v0.45.0
- 0.46.0 · 2026-12-26 · atjaunosana-v0.46.0 · 27f38f2 · Pirms 0.46.1 labojumiem · apstiprināts: Nē · https://github.com/cadet-tools/DrayRay/tree/atjaunosana-v0.46.0
- 0.28.0 · 2026-12-25 · atjaunosana-v0.28.0 · d6b5bc4 · Publiskā versija pirms 0.49.2 publicēšanas · apstiprināts: Nav atsevišķi aprobēta · https://github.com/cadet-tools/DrayRay/tree/atjaunosana-v0.28.0
- 0.13.0 · 2026-12-22 · atjaunosana-v0.13.0 · 8679b2c · Sākotnējā sakārtotā pamatversija · apstiprināts: Tu apstiprināji kā pamatu · https://github.com/cadet-tools/DrayRay/tree/atjaunosana-v0.13.0
- D3 · 2026-12-22 · audits-sakumstavoklis-2026-12-22 · 06afeb9 · Neskarts sākotnējais stāvoklis · apstiprināts: Pamats apstiprināts · https://github.com/cadet-tools/DrayRay/tree/audits-sakumstavoklis-2026-12-22

## Integrācija: nākamā vienotā testa versija

- Statuss: Visa izvietotā funkcionalitāte ir vienā versijā 0.91.0 (zars r9jpnf, 46ed6c0), un tā ir testa vidē; pārbaudes ar imitāciju. 0.92.0 kods jau ir r9jpnf galā, bet nav izvietots; kvalitātes labojumi (n9j6ui) gaida ielikšanu kopā ar to (L54)
- Secība 1: Izdarīts: dokumentācija, aprobācijas režīms un CONTROL iekļauti testa versijā; pilnās pārbaudes izturētas; izvietots testa vidē
- Secība 2: Tagad: tava praktiskā aprobācija testa vidē ar slēdzi «Aprobācija»
- Secība 3: Katru jaunu darbu sāk no r9jpnf jaunākā stāvokļa un pabeigtu tajā atgriež (tavs vārds 31.12.)
- Secība 4: Paralēlais darbs (01.01.): katrs konts savā zarā no r9jpnf; testa vidē liek abi, pa vienam, katru versiju ar tavu „jā”; pirms tam ieraksta rindu „uz testa vidi”
- Secība 5: Atsevišķi: mwjxn4-03f (darbs bez interneta), pārnesot uz jauno kodu, pēc tiešsaistes daļas aprobācijas (L18)
- Secība 6: Apstiprinātās daļas uz publisko vidi (main) pēc Jāņa vārda un pilnām pārbaudēm; pirms tam atjaunošanas punkts
- Šķērslis: Testa vide ir viena: katrs push zarā r9jpnf vai PR to pārraksta, tāpēc vajag Jāņa piekrišanu
- Šķērslis: 0.50.0–0.91.0 pārbaudīts galvenokārt ar imitāciju; publicēšanai vajag praktisko aprobāciju
- Šķērslis: mwjxn4-03f konfliktē ar testa zaru 14 failos
- PR 28: Tvert ap mērķi (my8vgu). Viss zars jau ir testa versijā; pret main ir konflikti. Neapvienot; paliek atvērts līdz Jāņa lēmumam
- PR 29: Vingrinājumi un dueļi (b66q7r). Viss zars jau ir testa versijā, vēlāk pārveidots; pret main ir konflikti. Neapvienot; paliek atvērts līdz Jāņa lēmumam
- PR 34: Vienotā testa versija 0.91.0 (r9jpnf), melnraksts. Apvieno tikai pēc aprobācijas un Jāņa vārda
- PR 40: Vairākas kameras vadītājam (km70vw uz 7yngji). Kods jau ir testa versijā; atšķiras tikai dokumenti, un tie ir bpo023. Neapvienot; paliek atvērts līdz Jāņa lēmumam

## Zari: Aktīvie izstrādes zari

- claude/project-thread-n9j6ui · 660f926 · 2027-01-02 · Kvalitātes pārbaude pirms 1.0 (W35) · L54: Jāņa konts ielej kopā ar 0.92.0; saplūst ar r9jpnf bez konfliktiem (izmēģināts, nav saglabāts)
- claude/project-thread-v2vjrk · ecc024b · 2027-01-02 · DRYRAY CONTROL kods un data.json · vienīgā CONTROL vieta; izvieto atsevišķi no programmas
- main · 899f9f1 · 2027-01-02 · Publiskā programma 0.49.3 un sākumpunkts · push publicē (izņemot [skip ci]); pēc 0.49.3 tikai dokumenti un viens logotipa attēls
- claude/project-thread-r9jpnf · e98fb75 · 2027-01-02 · Vienotā testa versija: testa vidē 0.91.0 (46ed6c0); zara galā jau 0.92.0 kods, kas nav izvietots · PR 34 atvērts (melnraksts) · jaunu darbu sāk no šejienes un atgriež šeit; push bez [skip ci] izvietotu 0.92.0

## Zari: Gaida integrāciju

- claude/project-thread-huyjps · 9af3377 · 2027-01-02 · Gatavības audits, aprobācijas secība un darbu sadalījums (W36, W37): tikai dokumenti · Ieliets r9jpnf 24f4e17; dokumentus var atgriezt r9jpnf ar parastu ieliešanu. Programmas kods nav mainīts

## Zari: Nepabeigtie darbi

- claude/project-thread-mwjxn4-03f · f7d3bbb · 2026-12-25 · Darbs bez interneta, QR abos virzienos (03-14) · 2 commit, 0.32.0; pret testa zaru konflikti 14 failos, tāpēc jāpārnes uz jauno kodu; pēc tiešsaistes funkcijām (L18)

## Zari: Jau integrētie

- claude/project-thread-u4vne5 · 330cade · 2027-01-02 · Studio O1–O4 (07. posms) · Ieliets r9jpnf, testa vidē ar 0.86.0
- claude/project-thread-p5tgyi · a27090c · 2027-01-02 · Trases ar stacijām (06-03) · Ieliets r9jpnf, testa vidē ar 0.86.0
- claude/project-thread-zsey8e · 0d23329 · 2026-12-31 · Kameras un mērķa brīdinājumu kartītes · kods iekļauts r9jpnf; ārpusē tikai viena nodošanas piezīme
- claude/project-thread-tdnnrq · 5b441fa · 2026-12-31 · Pazudis mērķis un mērķa maiņa (06-27) · iekļauts r9jpnf
- claude/project-thread-phb69s · fdfb006 · 2026-12-31 · Katram vingrinājumam savs mērķis (B-12), lapas veida kods (06-28) · iekļauts r9jpnf
- claude/project-thread-heaw0a · 705cd1a · 2026-12-31 · Jauktie vingrinājumi Studio (07-13) · iekļauts r9jpnf, testa vidē
- claude/project-thread-avn2w8 · adeff2e · 2026-12-31 · Balss apmācība un sava balss (K-21) · iekļauts r9jpnf, testa vidē
- claude/project-thread-umzq6v · a0abbf8 · 2026-12-31 · Vadības lapa: pogas, lodziņš, divi trāpījumi, iekrāsojums · iekļauts r9jpnf, testa vidē
- claude/project-thread-q7vp8g · 394f69d · 2026-12-30 · Aprobācijas paneļa pārbaude tiešsaistē · tikai dokumenti; iekļauti r9jpnf
- claude/project-thread-fyarxz · d21933f · 2026-12-31 · Integrētais aprobācijas režīms P16–P25 · PR 34 · iekļauts r9jpnf
- claude/project-thread-2y0p9r · 50e06ba · 2026-12-30 · P14 un auditu darba zars · saturs iekļauts bpo023; atkārtoti neapvieno
- claude/project-thread-bpo023 · 5529887 · 2027-01-01 · Agrākais dokumentu zars · r9jpnf dokumentu kopija; noteicošie dokumenti ir r9jpnf
- claude/project-thread-b66q7r-taktiskie · a549e22 · 2026-12-30 · Vingrinājumi, dueļi, mērķu bibliotēka · kods ir testa versijā; vēlākās dokumentu piezīmes ir bpo023
- claude/project-thread-pm6k14 · 4253f9b · 2026-12-30 · Studio · kods ir testa versijā; vēlākās dokumentu piezīmes ir bpo023
- claude/project-thread-7yngji · b9b0ee3 · 2026-12-30 · Vairākas kameras (individuāli) · PR 39 apvienots r9jpnf; 40 mērķē šeit · kods ir testa versijā; vēlākās dokumentu piezīmes ir bpo023
- claude/project-thread-9p6pwo · ab9d354 · 2026-12-30 · Ceļvedis · kods ir testa versijā; vēlākās dokumentu piezīmes ir bpo023
- claude/project-thread-km70vw · def0038 · 2026-12-29 · Vairākas kameras vadītājam, F01–F10, 8 pozīcijas · PR 40 atvērts · kods ir testa versijā; vēlākās dokumentu piezīmes ir bpo023
- claude/project-thread-2h2h62 · 91dd159 · 2026-12-29 · Dokumentācija, prasību reģistrs, NA01–NA27 · PR 30, 31, 35–37 apvienoti · kods ir testa versijā; vēlākās dokumentu piezīmes ir bpo023
- claude/project-thread-rw393s · 65233e7 · 2026-12-28 · Projektora mērķis · ir testa versijā, publiskajā vēl nav
- claude/project-thread-x3bogc · 5d1485d · 2026-12-28 · „?” skaidrojumi · ir testa versijā, publiskajā vēl nav
- claude/project-thread-fc50hr · 3a262e4 · 2026-12-28 · Publiskā vide ar īstu kameru · PR 38 apvienots · ir publiskajā versijā un testa versijā
- codex/dizaina-audits · a96acd1 · 2026-12-28 · Codex dizaina audits un apmācība · PR 33 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-ti74ua · 8366762 · 2026-12-26 · Nodošana Codex · ir publiskajā versijā un testa versijā
- claude/project-thread-pu8wpf · 759bc00 · 2026-12-26 · 03. posma aprobācijas labojumi · PR 32 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-cjo14q · 0c768f7 · 2026-12-25 · Stāvokļa audits un inventarizācija · ir publiskajā versijā un testa versijā
- claude/project-thread-b34ioo · 39dbb67 · 2026-12-25 · Apmācība un kļūdu analīze · ir publiskajā versijā un testa versijā
- claude/project-thread-mwjxn4-042 · 1ec8937 · 2026-12-25 · Rezultātu ekrāna apvienošana 0.41.2 · ir publiskajā versijā un testa versijā
- claude/project-thread-t0q3hg · a2ae525 · 2026-12-25 · Izstrādātāja režīms · ir publiskajā versijā un testa versijā
- claude/project-thread-vyezub · eb817fd · 2026-12-25 · Rezultātu un rindas ekrāns · ir publiskajā versijā un testa versijā
- claude/project-thread-mwjxn4-031 · 67b6323 · 2026-12-25 · Nodarbības gaita 0.33.0–0.40.0 · PR 27 aizvērts · ir publiskajā versijā un testa versijā
- claude/project-thread-tgba6a · 79af516 · 2026-12-25 · Kājene un informācijas lapas · ir publiskajā versijā un testa versijā
- claude/project-thread-daaeic · 124cfcc · 2026-12-25 · Drukājamu mērķu bibliotēka · ir testa versijā, publiskajā vēl nav
- claude/project-thread-b66q7r · ebb13b5 · 2026-12-25 · Vingrinājumi (pirmā versija) · PR 29 atvērts (konflikti) · ir testa versijā, publiskajā vēl nav
- claude/project-thread-my8vgu · 0560511 · 2026-12-25 · Trāpījumi ap mērķi (pirmā versija) · PR 28 atvērts · ir testa versijā, publiskajā vēl nav
- claude/project-thread-mwjxn4-030 · 7933a86 · 2026-12-25 · Dalībnieka telefona pārskats 0.30.0 · PR 26 aizvērts · ir publiskajā versijā un testa versijā
- claude/project-thread-mwjxn4-03e · 76edb9f · 2026-12-25 · Dalībnieku QR pieteikšanās 0.29.0 · PR 25 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-mwjxn4-03d · e39d459 · 2026-12-25 · Dalībnieka telefons 0.28.0 · PR 24 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-mwjxn4-03c2 · 9a07382 · 2026-12-24 · Telefons kā kamera 0.27.0 · PR 23 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-mwjxn4-03c · 0e675ea · 2026-12-24 · Telefona pievienošana ar QR 0.26.0 · PR 22 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-mwjxn4-03b · 204aa92 · 2026-12-24 · Starpnieks 0.25.0 · PR 20 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-l6wdwf-vesture · b2e7521 · 2026-12-24 · Vēsture un CSV 0.24.1 · PR 21 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-mwjxn4 · 8e87b83 · 2026-12-24 · Savienojuma slānis 0.24.0 · PR 19 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-l6wdwf · e52cb99 · 2026-12-24 · Kameras skats, „vadītājs” · PR 15, 18 apvienoti · ir publiskajā versijā un testa versijā
- claude/project-thread-l6wdwf-uztversana · 80f2ca5 · 2026-12-24 · Uztveršana un telefons 0.23.1 · PR 16 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-sdfj12 · 40a1797 · 2026-12-23 · Cloudflare vides · PR 13, 17 apvienoti · ir publiskajā versijā un testa versijā
- claude/project-thread-pcblhb · ce00593 · 2026-12-23 · Konta un datu pamati 0.21.0 · PR 14 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-nlpv1m · b5ef5fa · 2026-12-23 · Saskarnes atšķirības · PR 12 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-ojz0ql · 499aa55 · 2026-12-23 · Jaunā saskarne 0.20.x · PR 10, 11 apvienoti · ir publiskajā versijā un testa versijā
- claude/project-thread-s3op4h · 795c7ae · 2026-12-23 · Uztveršanas dzinējs atsevišķi 0.19.0 · PR 9 apvienots · ir publiskajā versijā un testa versijā
- claude/project-thread-3ri9vs · 2bdded8 · 2026-12-23 · Produkta platforma 0.18.0 · PR 7, 8 apvienoti · ir publiskajā versijā un testa versijā
- claude/project-thread-55awcy · 240e7fb · 2026-12-23 · 0.14.0–0.17.0 · PR 1–6 apvienoti · ir publiskajā versijā un testa versijā
- claude/project-thread-wquo68 · 02782fb · 2026-12-31 · 13 posmu plāns un nākamā testa versija 0.82.0 · viss iekļauts r9jpnf; jaunu darbu sāk no r9jpnf
- claude/project-thread-y45ebm · f574e1b · 2026-12-31 · Pilns rezultāts pēc katra vingrinājuma (B-10) · testa vidē kopš 0.81.0
- claude/project-thread-7r5tql · bda17c5 · 2027-01-01 · Dokumentācija diviem Claude kontiem (W31) · tikai dokumenti; saturs ir r9jpnf

## Zari: Vēsturiskie un aizstātie

- codex/v0461-testi · c6a1d46 · 2026-12-26 · Codex izolēta 0.46.1 pārbaužu kopija · aizstāta ar 0.46.3; neņem
- claude/project-thread-mwjxn4-041 · 8515efa · 2026-12-25 · Savs nodarbības laika skaitītājs · Jānis lika noņemt; tests nav izturēts; neņem

## Zari: Atjaunošanas punkti

- atjaunosana-v0.69.0 · 86d4435 · 2026-12-29 · Testa versija ar vadības lapām · nedzēst
- atjaunosana-control-v1.0.0 · 1cdba6f · 2026-12-28 · Pirms CONTROL 1.1.0 · nedzēst
- atjaunosana-progresa-lapa-v2 · 0bc0d00 · 2026-12-28 · Pirms CONTROL · nedzēst
- atjaunosana-progresa-lapa-v1 · 45b9f28 · 2026-12-28 · Pirms projekta vadības centra · nedzēst
- atjaunosana-v0.49.2 · 200630f · 2026-12-28 · Publiskā 0.49.2 (pirms īstās kameras 0.49.3) · nedzēst
- atjaunosana-v0.46.3 · ae790f5 · 2026-12-27 · Codex apstiprinātais dizains · nedzēst
- atjaunosana-v0.46.0 · 27f38f2 · 2026-12-26 · Codex audita versija · nedzēst
- atjaunosana-v0.45.0 · 759bc00 · 2026-12-26 · Pirms Codex audita · nedzēst
- atjaunosana-v0.28.0 · d6b5bc4 · 2026-12-25 · Publiskā pirms 0.49.2 · nedzēst
- atjaunosana-v0.13.0 · 8679b2c · 2026-12-22 · Pirms saskarnes maiņas · nedzēst
- audits-sakumstavoklis-2026-12-22 · 06afeb9 · 2026-12-22 · Neskarta sākotnējā versija D3 · nedzēst

## Rezerves kopija

- Instrukcija: https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/SAKT_SEIT.md#rezerves-kopijas
- Pēdējā pārbaudītā kopija: 30.12.2026. plkst. 23.41, abi repozitoriji (Git mirror un bundle)
- Atjaunošanas pārbaude: Izturēta Windows datorā 30.12.: atjaunošana, Git objektu veselums un atsauču sakritība (pārbaudīja un apstiprināja Jānis). Uz jaunu GitHub repozitoriju nav izmēģināta
- Īpašnieka kopija: Izveidota tavā Windows datorā, tu apstiprināji 30.12.
- Īpašniekam jāizdara: Tagad nekas. Nākamā kopija pēc publicēšanas vai lielākas aprobācijas kārtas, bet vismaz reizi mēnesī

## Kas noticis

- 2027-01-02: L59 un L60: noteikts 02-05 un 09-02 saturs; izstrāde vēl nav apstiprināta. 0.93.0 aprobācijā tagad pārbaudāmi 201 soļi; B-26 labojums dzīvajā lapā pārbaudīts (10 adreses)
- 2027-01-02: Jauna prasība: sākuma lapa pirms pieslēgšanās un abonementu kartītes (makets, gaida lēmumu)
- 2027-01-02: B-26: bez pieslēgšanās var atvērt Apmācību un vēl četras sadaļas; labo Jāņa konts. AP-110 un AP-199 gaida labojumu
- 2027-01-02: Aprobācijas secība pēc 0.92.0: dzīvās lapas pārbaude izturēta (būve 93dae43). Tagad pārbaudāmi 178 soļi; 11 ADMIN soļi gaida 0.93.0
- 2027-01-02: Maketi „šobrīd” un „pēc tam” punktiem 09-02 un 02-05 iesniegti īpašniekam; izstrāde gaida apstiprinājumu
- 2027-01-02: Septiņiem uztveršanas ierakstiem (K1, K2, K3, K5, K6, K17, K19) pierakstīta izcelsme un stāvoklis 0.91.0. Visi atrasti kodā vai imitācijā, neviens ar īstu aprīkojumu; uztveršana nav mainīta.
- 2027-01-02: L56: uztveršanu nelabo bez atsevišķa „jā”; septiņi ieraksti nav praktiski apstiprināti. Lāzera soļus vairs neattur: tagad pārbaudāmi 119 soļi
- 2027-01-02: Aprobācijas secība: 96 soļi pārbaudāmi tagad, 57 pēc 0.92.0, 41 pēc citiem darbiem. Seši kvalitātes labojumi un B-21 līdz B-23 ir vienotajā 0.92.0 (38d605a), pilnais komplekts notiek
- 2027-01-02: Noslēguma darbu secība septiņos soļos pilnam 1.0 apjomam; janvāra vidus vairs nav mērķis, datumu nosaka pēc 3. soļa
- 2027-01-02: L55: 1.0 apjoms paliek pilns; 03-14, T-13, 02-05 un 09-04 jāpabeidz pirms 1.0
- 2027-01-02: Gatavības audits pirms 1.0 (W36): uzbūvēti 130 no 153, praktiski apstiprināti 9 no 141; plāns P0–P3, prioritātes aprobācijai, jauni defekti B-24 un B-25; programmas kods un vides nav mainītas
- 2027-01-02: 0.86.0 ir testa vidē: trases ar stacijām, izmēģināšana nodarbībā, zonu punkti brīvajā treniņā, mērķu kodi 13–48; pārbaudīts ar imitāciju un tiešsaistē
- 2027-01-02: 0.85.0 testa vidē: licences (D1), DRYRAY ADMIN, beta testētāji. Beta anketas uzbūvētas zarā, nav testa vidē.
- 2027-01-02: Atļauta nākamā testa versija 0.86.0 (trases un Studio jauninājumi); liek pēc Jāņa konta 0.85.0
- 2027-01-02: Trases ar stacijām uzbūvētas zarā p5tgyi, pilnais komplekts izturēts (imitācija); testa vide nav mainīta
- 2027-01-02: Zonu punkti brīvajā treniņā un mērķu kodi 13.–48. uzbūvēti zarā u4vne5; testa vide nav mainīta
- 2027-01-02: Studio: izmēģināšana bez saglabāšanas nodarbībā uzbūvēta zarā u4vne5; testa vide nav mainīta
- 2027-01-02: 0.83.0 ir testa vidē: Studio scenāriji nodarbībā, iestatījumu profili, jauktie vadītājam; pārbaudīts ar imitāciju un tiešsaistē
- 2027-01-02: Atļauta 0.83.0 (Studio) testa vidē; centrālā datubāze būs Cloudflare D1 (L40)
- 2027-01-01: Studio O1–O4: Pilnais komplekts lokāli: 187 no 188 grupām, 3497 pārbaudes (imitācija); tekstu atslēgu kļūda izlabota, skartās grupas atkārtotas un izturētas. Testa vide nav mainīta
- 2027-01-01: Studio: scenārija atvēršana, loga un kopīgie iestatījumi, profili, dzēšanas atzīmes, jauktie nodarbībā uzbūvēti zarā u4vne5; testa vide nav mainīta
- 2027-01-01: Tavas atbildes L35–L39 ierakstītas; darba plāns abiem Claude kontiem gatavs. Programma nav mainīta
- 2027-01-01: Tavi lēmumi par 1.0: Google konts un Drive, divi izmēģinājumi, manuālas licences, Arduino pēc 1.0; darbs sadalīts diviem Claude kontiem
- 2027-01-01: Dokumentācija pārbaudīta pret faktisko kodu un vidēm; programma un vides nav mainītas
- 2026-12-31: 0.82.0 ir testa vidē: balss apmācība, jauktie vingrinājumi, vadības lapas zīmējums; pārbaudīts ar imitāciju un tiešsaistē
- 2026-12-31: Pārbaudē atrasts viltus trāpījums, pagriežot kameru sērijas laikā; cēlonis noskaidrots un salabots 0.82.0
- 2026-12-31: CONTROL pārskatīts pilnībā: pievienotas 31.12. piezīmes, zari, paralēlie darbi, starpversijas, lēmumi un viens uztveršanas defekts
- 2026-12-31: 0.82.0 apvienota zarā wquo68: 0.81.1, balss apmācība, jauktie vingrinājumi, vadības lapas iekrāsojums; notiek pilnā pārbaude
- 2026-12-31: 0.81.1: GitHub pārbaudē 177 no 178 grupām; kļūda (ļoti zems mērķa attēls rezultātā) salabota, pārbaude atkārtojas
- 2026-12-31: Jauktie vingrinājumi Studio uzbūvēti zarā heaw0a (0.82.0), nav testa vidē
- 2026-12-31: 0.81.1 pabeigta zarā wquo68: visi 0.81.0 pārbaudē atrastie labojumi; pārbaudīts ar imitāciju, gaida tavu atļauju testa videi
- 2026-12-31: 0.81.1 daļēji apvienota zarā wquo68 (nepabeigta, nav izvietota); viss saglabāts, turpināt no docs/HANDOFF.md
- 2026-12-31: 0.81.0 ir testa vidē: visi šodienas labojumi vienā versijā un balss komandas; pārbaudīts ar imitāciju un tiešsaistē
- 2026-12-31: 0.80.0 gatava zarā wquo68: visi šodienas labojumi un balss komandas „Uguni!” un „Stop!”; gaida tavu atļauju testa videi
- 2026-12-31: Vadības lapa: lāzera pogu labojums (B-11) un jaunais lodziņš ir gatavi zarā un pārbaudīti ar imitāciju; gaida testa vidi
- 2026-12-31: 0.80.0 balss komandas (K-10) uzbūvētas zarā un pārbaudītas ar imitāciju; gaida atļauju testa videi
- 2026-12-31: B-12: katram vingrinājumam der tikai sava mērķa lapa, „Atmiņa” ar iekrāsotām figūrām; uzbūvēts zarā (0.79.0), gaida tavu vārdu testa videi
- 2026-12-31: B-10: pēc katra vingrinājuma mērķis ar trāpījumiem, atskaņošana un analīze; uzbūvēts zarā (0.78.0), gaida tavu vārdu testa videi
- 2026-12-31: 0.77.0 ir testa vidē (tavs vārds „liekam 77”): progresa līkne, dienas izaicinājums, pamatkurss, PDF pārskats un 0.74.1 ceļveža labojumi; pārbaudīts ar imitāciju un tiešsaistē
- 2026-12-31: 0.74.1: ceļveža labojumi pēc taviem komentāriem (B-07, B-08, B-09) testa vidē
- 2026-12-31: 0.76.0 dienas izaicinājums (08-01) un pamatkurss (08-02) uzbūvēti zarā un pārbaudīti ar imitāciju; gaida atļauju testa videi, nodarbību teksti gaida apstiprinājumu
- 2026-12-31: Studio: gatavie vingrinājumu un dueļu scenāriji der arī vadītāja nodarbībai (0.75.0 zarā, gaida atļauju testa videi)
- 2026-12-31: 0.75.0 progresa līkne (04-05) uzbūvēta zarā un pārbaudīta ar imitāciju; gaida atļauju testa videi
- 2026-12-31: Zaru konsolidācija (K-20) pabeigta: visa gatavā funkcionalitāte ir vienā versijā 0.74.0 testa vidē; pārbaudīts, ka apvienojot kods nav pazudis
- 2026-12-31: Aprobācijas panelis: komentārs saglabājas arī bez vērtējuma; testa vidē, CONTROL 1.6.1 izvietots
- 2026-12-31: Aprobācijas režīms (P16–P25) ir testa vidē; rezultātu saglabāšana pārbaudīta tiešsaistē ar pārbaudes versiju 0.0.0
- 2026-12-30: P16–P25 precizējums: aprobācijas panelis atsevišķā logā un darbs ar diviem monitoriem; CONTROL 1.6.0 izvietots
- 2026-12-30: Izveidota atsevišķa mākoņvide «DRYRAY» visiem jaunajiem darba pavedieniem (docs/SAKT_SEIT.md, 7. sadaļa); pārbaude tajā vēl jāveic
- 2026-12-30: P14 pabeigts: testa vide 0.74.0 un CONTROL 1.5.0 pārbaudīti tiešsaistē datora un telefona platumā. Turpmāk katru izvietojumu pārbauda arī dzīvajā adresē
- 2026-12-30: Neatkarīgās rezerves kopijas abiem repozitorijiem izveidotas un atjaunošana pārbaudīta Jāņa Windows datorā (A19, P13, L19)
- 2026-12-30: P16–P25 un A14–A17: aprobācijas režīms uzbūvēts (slēdzis bez pārlādes, panelis, 126 soļi LV/EN, defekti, bezsaiste, vienots progresa aprēķins); nav izvietots
- 2026-12-30: Audits A10–A13, A18, A19: lēmumi L20–L23, zaru karte un integrācijas secība panelī, rezerves kopijas stāvoklis; atrasts 0.35.0 commit; 0.32.0, 0.35.0 un 0.36.0 izlabotas uz «nav publicēta»
- 2026-12-30: P16–P25: aprobācijas režīma makets un 23 jauni aprobācijas soļi AP-84–AP-106 defektiem, kuriem to nebija
- 2026-12-30: Jānis atbildēja uz L16–L19 (1.0 apjoms, rezerves kopija); dokumentu zars bpo023 atjaunots
- 2026-12-30: Pārņemšanas pārbaude P14 un audits A01–A09: AP-12 dubultais ID atdalīts kā AP-83, 0.73.0 punkti slēgti kā neattiecināmi, 27 defektiem pievienotas saites, 15 versijām izlabots commit, pievienoti lēmumi L16–L19 un prasība K-19
- 2026-12-30: Saskaņoti statusi ar nodošanas inventarizāciju; pievienoti darbi W14–W16 un saite uz zaru karti un reģistriem (grupā «Caurviju prasības»)
- 2026-12-30: CONTROL nodošanas apraksts: docs/HANDOFF_CONTROL.md; projekts tiek gatavots pārņemšanai jebkuram autorizētam izstrādātājam
- 2026-12-29: Dokumentācija apkopota zarā claude/project-thread-bpo023 (sākumpunkts docs/SAKT_SEIT.md); programma nav mainīta, zars jāapvieno pirms nākamā PR 34 push
- 2026-12-29: Testa vidē 0.74.0 (interaktīvs ceļvedis)
- 2026-12-29: Ceļveža 0.73.0 slaidu loģika noraidīta; 0.74.0 uzbūvēta, gaida atļauju testa videi
- 2026-12-29: Testa vidē 0.73.0 (ceļvedis, 1. solis)
- 2026-12-29: Testa vidē 0.72.0
- 2026-12-29: Ceļveža 1. solis (0.73.0) uzbūvēts zarā, gaida atļauju likt testa vidē
- 2026-12-29: 0.72.0 uzbūvēta zarā (imitācija), nav testa vidē
- 2026-12-29: Testa vidē 0.71.0
- 2026-12-29: Pierakstīti NA23–NA27 nākotnes priekšlikumi (izstrāde nav apstiprināta)
- 2026-12-29: Pierakstīti 22 nākotnes priekšlikumi NA01–NA22 (izstrāde nav apstiprināta)
- 2026-12-29: Testa vidē 0.69.0 (ar 0.66.2–0.67.1)
- 2026-12-29: 0.71.0 uzbūvēta zarā (imitācija), nav testa vidē
- 2026-12-29: Jauns uzdevums F01–F10; apstiprinātas 1–8 pozīcijas; 0.66.2–0.69.0 zarā, gaida testa vidi
- 2026-12-29: Testa vidē 0.66.0 un 0.66.1; aprobācijas punkti AP-39 līdz AP-47
- 2026-12-29: DRYRAY CONTROL 1.4.0: aprobācijā sadaļa «Piezīmes no Claude saziņas» ar visām sarunā teiktajām piezīmēm
- 2026-12-29: DRYRAY CONTROL 1.3.0: kļūdas var atzīmēt tieši uz pievienotā attēla
- 2026-12-29: Tavs lēmums: aprobācijai pietiek ar CONTROL; atsevišķus dokumentus vairs neveido
- 2026-12-29: 0.66.0 zarā (CI notiek); 0.67.0 pierakstītas jaunas prasības par kamerām un dalībnieka noņemšanu
- 2026-12-29: Testa vidē 0.65.0 (tveršanas lauka atskaite, iekļauta 0.64.0)
- 2026-12-29: 0.64.0 piezīmes: loga pogas pa visu platumu un mērķu pogu izkārtojums panelī; maketi gaida tavu atbildi
- 2026-12-29: Testa vidē 0.62.1 un 0.64.0 (vairākas kameras vadītāja nodarbībā); 0.64.0 aprobācijas uzskaite ar 8 punktiem
- 2026-12-29: DRYRAY CONTROL 1.2.0: „Skats un lasāmība” (tēmas, teksta izmērs, kontrasts, atstarpes)
- 2026-12-29: Vecās progresa lapas adreses no nākamās testa versijas vedīs uz DRYRAY CONTROL (kods zarā v2vjrk, vēl nav izvietots)
- 2026-12-28: 0.62.0 (vairākas kameras) ielikta testa vidē; pievienota tās aprobācijas uzskaite ar 9 punktiem
- 2026-12-28: DRYRAY CONTROL 1.1.0 izvietots; aprobācijas glabātuve pieslēgta un pārbaudīta ar testa datiem
- 12-28: Tu praktiski pārbaudīji projektora mērķi: logs, kalibrācija un trāpījumi provizoriski darbojas; iespējami uzlabojumi.
- 12-28: Tu praktiski pārbaudīji ar īstu lāzeri un mērķi: trāpījumi tiek tverti. Tas neattiecas uz citām funkcijām.
- 12-28: Uzbūvēts DRYRAY CONTROL sākuma ekrāns un atsevišķa paneļa izvietošana. Aprobācijas glabāšana gaida privāto repozitoriju.
- 12-28: 0.61.1 testa vidē: tuvināšanas poga loga augšējā pogu rindā. Vēl neesi apstiprinājis, nav publicēts.
- 12-28: 0.62.0 uzbūvēts zarā: kameras lielajā logā un maināms paneļu platums. Testa vidē vēl nav.
- 12-28: 0.61.0 testa vidē: apvienots viss gaidošais (0.55.1–0.60.0) un jaunā progresa lapa. Pārbaudīts tikai ar imitāciju, vēl neesi apstiprinājis, nav publicēts.
- 12-28: Progresa lapa papildināta par projekta vadības centru; visas 103 agrākās prasības saglabātas. Testa vidē nonāks ar 0.61.0.
- 12-28: Publicēta 0.49.3: publiskajā vidē darbojas īstā programma ar kameru (pārbaudīta ar imitētu kameru, vēl neesi apstiprinājis).
- 12-28: 0.50.0–0.52.0 testa vidē: trāpījumi ap mērķi, zonas, vairāki mērķi. Apstiprināts vairāku kameru plāns; Studio sāk būvēt paralēli. Darbi sākti paralēli. Izlemts: publiskajai videi jādarbojas ar īstu kameru. Izglītības sadaļu neturpina; licences un juridiskā puse vēlāk. 0.55.0 un šī lapa testa vidē. Tu atļāvi likt testa vidē visas gatavās versijas (0.55.1–0.60.0).
- 12-28: 0.49.2 publicēta publiskajā vidē. Zarus sāk likt testa vidē pa vienam.
- 12-28: 0.49.0–0.49.2: «Turpināt», milimetri, brīdinājuma poga. Ātrais ceļš sīkiem labojumiem.
- 12-27: Codex dizains pabeigts; 0.47.0–0.48.0: QR skeneris (tu apstiprināji ar īstām ierīcēm), interaktīvā apmācība.
- 12-26: 0.45.0 aprobācijas labojumi; pilns darbu audits; saskarne nodota Codex dizaina auditam.
- 12-25: Nodarbības gaita ar telefoniem, apmācība, rezultātu ekrāns; zaros vingrinājumi, mērķu bibliotēka, projektors.
- 12-24: Savienojums starp ierīcēm, telefons kā kamera, vēsture un analīze (0.22.0–0.28.0).
- 12-23: 0.18.0–0.21.x: platforma, atsevišķs dzinējs, jaunā DRYRAY saskarne, Cloudflare vides, posmu plāns 01–13.
- 12-22: Projekts pārņemts: audits, versija 0.13.0–0.17.0.
- 2027-01-02: 0.87.0 testa vidē: beta testētāju anketas, ADMIN sadaļa „Beta testētāji”, licenču serveris ar īpašnieka Secret.
- 2027-01-02: 0.88.0 sagatavota zarā i44km8: iekšējais lietotāja ID, licences kontrole testa būvē, konta ceļš sākuma ekrānā, DRYRAY ADMIN sadaļas (imitācija); gaida apstiprinājumu.
- 2027-01-02: Saņemts konsolidētais kontu un licenču uzdevums; 14 dienu pēctermiņš atcelts; sākts audits.
- 2027-01-02: Saglabāts CADET.LV Accounts & Licensing Standard V1.0 (L47) ar atbilstību S01–S18.
- 2027-01-02: Jānis: gaidīt CADET.LV standarta 1.1 redakciju; no standarta atkarīgā izstrāde apturēta.
- 2027-01-02: 0.88.0 testa vidē (konts, licences, DRYRAY ADMIN); saglabāts CADET.LV standarts V1.1 (L49).
- 2027-01-02: Uzbūvēta viena pilna licence un trīs termiņa veidi (zarā, nav testa vidē).
- 2027-01-02: L48: pārejas perioda nav; testa servera dati tiks dzēsti ar 0.89.0.
- 2027-01-02: 0.89.0 testa vidē: viena pilna licence, izmēģinājumi ADMIN, testa dati dzēsti.
- 2027-01-02: CADET.LV standarts V1.2 (L51) aizstāj V1.1; saglabāts DrayRay zarā i44km8, SHA-256 82634c1ea8a8915377e8628102191b80d0f05b829202b9d9c10cee2edc4cf85a; DRYRAY uzvedība nemainās
- 2027-01-02: 0.90.0 testa vidē (pārbaudīts ar imitāciju): pieslēgšanās sākumā, izmēģinājumi arī pārlūkam, vēsture kontam, vides žetons; publiskā vide 0.49.3 nemainīta
- 2027-01-02: 0.91.0 testa vidē: DRYRAY ADMIN savā adresē aiz Cloudflare Access (jāpiesaista politika CADET ADMIN MFA un ACCESS_AUD). Saņemti apstiprinātie sākuma un „Mans konts” maketi; saskarnes darbs (0.92.0) iesākts.
- 2027-01-02: 0.92.0 uzbūvēta zarā (commit 882fa88): BOOT, sākuma ekrāns un „Mans konts” pēc maketiem; 20 konstatēto defektu stāvoklis docs/uzdevumi/10_licences.md. Nav testa vidē.
- 2027-01-02: Jānis piesaistīja DRYRAY ADMIN Cloudflare Access un MFA un praktiski pieslēdzās. Uzdevums ADMIN pabeigšanai (drošība, septiņas sadaļas, jauns dizains) pieņemts; makets nosūtīts apstiprināšanai, būve pēc apstiprinājuma.
- 2027-01-02: Kvalitātes pārbaude pirms 1.0 pabeigta: dalībnieku dati, ekrāni, dokumentācija. Seši defekti salaboti zarā n9j6ui, trīs nodoti Jāņa kontam; testa vide nav mainīta.
- 2027-01-02: 0.93.0 uzbūvēta atsevišķā zarā: jaunais DRYRAY ADMIN pēc maketa. Pārbaudīta tikai imitēti, testa vidē nav.
- 2027-01-02: 0.92.0 ielikta testa vidē (38d605a); pilnās pārbaudes GitHub izturētas ar imitāciju.
- 2027-01-02: 0.93.0 ielikta testa vidē (17bc2c9): jaunais DRYRAY ADMIN un B-26 labojums; pilnās pārbaudes GitHub izturētas ar imitāciju.
