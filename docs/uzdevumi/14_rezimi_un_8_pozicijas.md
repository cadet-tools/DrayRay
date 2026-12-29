# Režīmu sakārtošana (F01–F10) un 8 pozīcijas

Jāņa uzdevumi, saņemti 29.12.2026. Teksts saglabāts Jāņa vārdiem; saraksti salikti rindās, lai aizņem mazāk vietas. **Vēlākais lēmums (tajā pašā dienā): F09 vairs nav tikai izvērtējums, 8 pozīcijas jāievieš** (skat. beigās). Statusi: [prasību reģistrā](../DRYRAY_PLANS.md#jāņa-prasību-reģistrs).

## 1. Uzdevuma mērķis

Sakārtot DRYRAY individuālā un vadītāja režīma savstarpējo funkcionālo savietojamību, esošo kameru un mērķu pārvaldību, vingrinājumu moduļa integrāciju un rezultātu uzskaiti pa atsevišķiem mērķiem. Neviena esošā funkcija, lietotāja prasība, apstiprinātais dizains vai iepriekš sasniegtais rezultāts nedrīkst pazust.

## 2. Projekta sākuma stāvoklis

ChatGPT veiktajā GitHub pirmkoda pārskatā analizēta V0.65.0 un V0.66.0 izstrādes zara dokumentācija. Pirms darba uzsākšanas pārbaudīt jaunāko faktisko projekta stāvokli, aktīvos zarus, versijas un paralēlos darbus. Izmantot: GitHub repozitoriju `cadet-tools/DrayRay`; DRYRAY CONTROL; `AGENTS.md`; `docs/HANDOFF.md`; `docs/DRYRAY_PLANS.md`; `docs/DRYRAY_NEATRISINATIE.md`; `CHANGELOG.md`; aktuālos progresa un aprobācijas datus; PR #34 un PR #40, kā arī jaunākos saistītos PR. Neatkārtot jau paveiktus darbus.

## F01. Esošās funkcionalitātes inventarizācija

Pirms pirmkoda izmaiņām sagatavot abu režīmu funkcionalitātes salīdzinājumu. Par katru funkciju norādīt: vai tā ir ieviesta individuālajā režīmā; vai vadītāja režīmā; vai pieejama vingrinājumu modulī; vai pieejama dalībnieka telefonā; vai rezultāti tiek saglabāti; vai funkcija pārbaudīta simulācijā; vai praktiski aprobēta; kādi ierobežojumi pastāv. Šo inventarizāciju izmantot kā pamatu, lai izmaiņu laikā nezaudētu esošās iespējas.

## F02. Individuālā un vadītāja režīma savietojamība

Pārskatīt abu režīmu arhitektūru un kopīgo komponentu izmantošanu. Sakārtot esošo moduļu savstarpējo savietojamību, novēršot nevajadzīgas atšķirības lietotāja saskarnē, sesiju pārvaldībā un rezultātu datu apstrādē. Saglabāt katra režīma specifiskās funkcijas.

- Vadītāja režīmā saglabāt: nodarbību izveidi; dalībnieku reģistrāciju; QR pievienošanos; dalībnieku rindas; pozīciju pārvaldību; sēriju un piegājienu uzskaiti; dalībnieku individuālos rezultātus; nodarbības vadības funkcijas; drošības apstiprinājumus.
- Individuālajā režīmā saglabāt: individuālo lietotāja ceļu; treniņu kopā ar citiem dalībniekiem; esošo vingrinājumu katalogu; dueļus un spēles; iestatījumu saglabāšanu; rezultātu vēsturi un analīzi.

Neveidot vienu režīmu identisku otram, ja funkciju atšķirībai ir pamatots iemesls.

## F03. Esošo kameru un mērķu pārvaldības sakārtošana

Pārskatīt jau ieviestās vairāku kameru un vairāku mērķu funkcijas abos režīmos. Pārbaudīt esošās programmas datu saites starp: dalībnieku; pozīciju; kameru; mērķi; sesiju; rezultātu. Novērst administratīvās un saskarnes nesakritības, datu sajaukšanos, novecojušu ierakstu palikšanu un nekorektu iestatījumu atjaunošanu. Saglabāt esošos kameru skatus, logu pārvaldību un apstiprinātās iespējas. Dokumentēt faktiskos ierobežojumus, tostarp atšķirības starp pamata kameru un papildu kameru funkcijām. Neizmainīt uztveršanas algoritmus, kalibrācijas matemātiku vai esošo vērtēšanas metodiku šī uzdevuma ietvaros.

## F04. Vingrinājumu moduļa integrācijas pārskatīšana

ChatGPT konstatēja, ka `startDrill()` izmanto atsevišķu sesijas izveides ceļu, kas atšķiras no vadītāja nodarbību sesiju pārvaldības. Pārskatīt: vingrinājumu kataloga datu modeli; vingrinājumu izvēlnes pieejamību abos režīmos; esošās konfigurācijas savietojamību; sesiju un dalībnieku identificēšanu; rezultātu nodošanu kopīgajai uzskaites sistēmai; vingrinājumu rezultātu vēsturi; esošās piekļuves un drošības prasības. Sakārtot kopīgās administratīvās un datu apstrādes funkcijas. Neveidot jaunus taktiskos vingrinājumus, nemainīt esošo vingrinājumu saturu un nepaplašināt to operacionālo darbības loģiku bez atsevišķa uzdevuma. Nevienu esošo vingrinājumu nedzēst vai neaizvietot.

## F05. Rezultātu uzskaite pa mērķiem

Šis ir viens no galvenajiem uzdevuma punktiem. ChatGPT pirmkoda pārskatā konstatēts: `app/src/shooter.js` vairāku mērķu režīmā piešķir rezultāta ierakstam mērķa identifikatoru; `app/src/results.js` funkcijas `addResult()` un `replaceResult()` šo identifikatoru nesaglabā. Atkārtoti pārbaudīt, vai nepilnība pastāv jaunākajā versijā. Ja pastāv, novērst to visā rezultātu datu dzīves ciklā. Jānodrošina, ka jau identificēts mērķis nepazūd: saglabājot rezultātus; labojot; pārlādējot programmu; atverot vēsturiskos rezultātus; pārsūtot autorizētam dalībniekam viņa rezultātus; eksportējot datus. Saglabāt gan dalībnieka kopējo rezultātu, gan atsevišķo mērķu identificējamos rezultātus. Ja vecajos datos mērķa identifikators nav saglabāts, neizdomāt to un nepiesaistīt rezultātus patvaļīgi. Saglabāt vēsturiskos datus, norādot, ka dalījums pa mērķiem nav pieejams.

## F06. Rezultātu vēsture un analīze

Papildināt esošo rezultātu pārskatu ar iespēju aplūkot uzskaitītos datus kopā un dalījumā pa mērķiem. Saglabāt visas pašreizējās rezultātu pārskata iespējas. Paredzēt: dalībnieka kopējo rezultātu; rezultātus pa identificētajiem mērķiem; esošo ierakstu skaitu un punktu summas; mērķa identifikatoru individuālajos ierakstos; dalījumu pa nodarbībām un sesijām; atbilstošus filtrus vēsturē. Nemainīt pašreizējo analīzes metodiku un nesamazināt esošās analīzes funkcijas. Skaitliskajiem kopsavilkumiem jāsakrīt ar saglabātajiem pirmdatiem.

## F07. Dalībnieka telefona rezultātu pārskats

Pārbaudīt un sakārtot, lai dalībnieka telefonā būtu pieejama viņa paša rezultātu informācija un dalījums pa identificētajiem mērķiem, ja šādi dati ir saglabāti. Saglabāt: esošo QR pievienošanos; savienojuma atjaunošanu; rezultātu pārskatus; pogas un to apstiprināto izkārtojumu; dalībnieka nodarbību vēsturi; esošo rezultātu atskaņošanas un analīzes funkcionalitāti. Dalībnieks nedrīkst iegūt cita dalībnieka privātos rezultātus. Pārbaudīt saskarni šaurā telefona ekrānā.

## F08. Datu saglabāšana un eksports

Sakārtot rezultātu datu struktūru tā, lai mērķa identifikācija netiktu zaudēta nevienā esošajā datu nodošanas ceļā. Pārbaudīt: lokālo vēsturi; vadītāja nodarbības rezultātus; dalībnieka telefona rezultātus; esošo eksportu; rezultātu labošanu; vēsturisko datu savietojamību; datu dublēšanās novēršanu. Nemainīt datu glabāšanas vietu, kontu sistēmu vai privātuma nosacījumus bez atsevišķas saskaņošanas.

## F09. Izvērtējums paplašināšanai līdz astoņām pozīcijām

Projekta īpašnieks vēlas izvērtēt iespēju nodrošināt astoņas vienlaicīgas dalībnieku pozīcijas, tostarp izmantojot koplietotas kameras. Tehniskais izvērtējums: kur pirmkodā noteikts četru pozīciju limits; kādas izmaiņas skartu dalībnieku pārvaldību un saskarni; esošie mērķu identifikatoru ierobežojumi; ietekme uz pārlūka un datora noslodzi; izmaiņas rezultātu uzskaitē; datu savstarpējas izolācijas riski; vajadzīgās papildu pārbaudes. Atsevišķi nodalīt: 1) reģistrēto dalībnieku kopskaitu nodarbībā, 2) vienlaicīgi aktīvo pozīciju skaitu, 3) kameru skaitu, 4) mērķu identifikatoru skaitu. Sagatavot secinājumus un apjoma novērtējumu. (Sākotnēji: neieviest bez Jāņa lēmuma. Lēmums dots, skat. beigās.)

## F10. Pārbaudes un dokumentācija

Uzdevums skar pamatfunkcionalitāti un rezultātu datus, tāpēc pirms gala nodošanas jāveic pilnā regresijas pārbaude. Pilnais komplekts nav jāpalaiž pēc katra sīka starplabojuma: sīkiem dizaina, teksta un novietojuma labojumiem ātrās pārbaudes; būtiskām funkcionālām izmaiņām pilnās; publiskajai videi vienmēr pilnās. Papildus ar sintētiskiem datiem pārbaudīt: rezultātu piederību pareizajam dalībniekam; mērķa identifikatora saglabāšanu; kopsummu atbilstību; vēstures atvēršanu pēc pārlādes; rezultātu labošanu; veco datu savietojamību; eksporta pilnīgumu; dalībnieku datu izolāciju; abu valodu saskarni; datora, planšetes un telefona skatus. Neuzdot simulācijas pārbaudes par fizisku aprobāciju.

## 3. Obligātās aizsardzības prasības

Nezaudēt nevienu esošo funkciju; nemainīt apstiprināto Codex dizainu; nedzēst iepriekšējos izstrādes zarus; nemainīt citu aģentu paralēlo darbu; nepārrakstīt citu aģentu progresa datus; nesamazināt testu skaitu nepamatoti; nemainīt publisko vidi bez Jāņa apstiprinājuma; nesabojāt DRYRAY CONTROL neatkarīgo darbību; saglabāt privātā aprobācijas repozitorija darbību; nepazaudēt nevienu reģistrētu prasību vai neatrisinātu uzdevumu.

## 4. Darba organizācija

1. Pārbaudīt jaunāko stāvokli. 2. Detalizēts plāns F01–F10. 3. Reģistrēt DRYRAY CONTROL. 4. Saskaņot ar paralēlajiem darbiem. 5. Atjaunošanas punkts. 6. Izmaiņas savā zarā. 7. Automātiskās pārbaudes. 8. Dokumentācija. 9. Nodošanas un aprobācijas saraksts. 10. Pēc saskaņošanas testa vidē. 11. Sagaidīt Jāņa praktisko aprobāciju. Patstāvīgi neapvienot PR un nepublicēt.

## 5. Gala atskaite

Tabula ar visiem F01–F10: sākotnējā situācija; paveiktās izmaiņas; kas saglabāts; pārbaužu rezultāti; atlikušās problēmas; praktiski aprobējamie punkti; versija, zars, commit un PR saites. Atsevišķi visi punkti, kur vajag Jāņa lēmumu. Uzdevums nav pabeigts, ja funkcijas zaudētas, rezultātu dati netiek korekti saglabāti vai ierobežojumi nav dokumentēti.

---

# Paplašināšana līdz 8 pozīcijām (apstiprināts 29.12.2026.)

„Apstiprinu DRYRAY paplašināšanu no 4 līdz 8 vienlaicīgām dalībnieku pozīcijām.” F09 no izvērtējuma kļūst par realizācijas uzdevumu; attiecīgi aktualizē arī Studio ST15.

- Izvēle no 1 līdz 8 pozīcijām.
- Visa esošā 1–4 pozīciju funkcionalitāte paliek.
- Paplašina dalībnieku reģistrācijas, rindu un pozīciju pārvaldības saskarni.
- Atsevišķa dalībnieku datu un rezultātu uzskaite.
- Studio konfigurāciju bibliotēku pielāgo jaunajam limitam.
- Saglabā dizaina sistēmu.
- Automātisks pārskata logu izkārtojums pēc pozīciju skaita un ekrāna platuma.
- Izvērtē kameru koplietošanas savietojamību un dokumentē faktiskos tehniskos ierobežojumus.
- Veiktspēju un datu izolāciju pārbauda ar simulētiem datiem.
- Savietojamība ar agrākiem iestatījumiem un rezultātu vēsturi.

Koordinē ar F01–F10 un ST01–ST16, lai vienu funkciju nebūvē vairākos zaros. Uztveršanas algoritmus un vingrinājumu metodiku nemaina. Atjauno prasību reģistru, dokumentāciju un CONTROL. Pilnās pārbaudes pēc būtisko izmaiņu pabeigšanas. Publisko vidi bez Jāņa apstiprinājuma nemaina.
