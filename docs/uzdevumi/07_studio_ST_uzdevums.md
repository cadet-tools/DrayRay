# Studio papildinājuma uzdevums ST01–ST16 (pilnais teksts)

Jāņa uzdevums, saņemts 29.12.2026. Teksts Jāņa vārdiem; saraksti salikti rindās. Stāvoklis pa punktiem un izpildes secība: [07_studio.md](07_studio.md). **Vēlāks lēmums tajā pašā dienā maina ST15:** pozīciju limits ir 8, ne tikai izvērtējums ([uzdevums](14_rezimi_un_8_pozicijas.md)).

## 1.–2. Mērķis un sākums

Attīstīt esošo DRYRAY STUDIO no mērķu sagatavošanas rīka par centralizētu scenāriju un nodarbību konfigurāciju sagatavošanas, pārvaldības un saglabāšanas vidi, pieejamu gan individuālajā, gan vadītāja režīmā. Tas ir papildinājums notiekošajam darbam, ne otrs Studio. Neko no esošā nedrīkst zaudēt. Pirms darba: `AGENTS.md`, `docs/HANDOFF.md`, `07_studio.md`, `DRYRAY_PLANS.md`, `DRYRAY_PRODUKTS.md`, `app/src/studio/`, zars `claude/project-thread-pm6k14`, apvienotās testa versijas zars un PR, CONTROL, F01–F10. ChatGPT pārskats: Studio jau ir `studioView({ participant = 0 })` un atsevišķs vadības panelis; turpināt, ne dublēt. Katru punktu pirms realizācijas klasificēt: jau izdarīts; tiek izstrādāts; daļēji; jāizdara; atkarīgs no cita uzdevuma.

## ST01. Galvenā struktūra

Loģiski nodalītas sadaļas: Scenāriji; Mani scenāriji; Gatavās konfigurācijas; Mērķu bibliotēka un sagatavošana; Drukāšana; Aprīkojuma pārskats; Iestatījumu profili; Priekšskatījums; Imports un eksports; Palīdzība un skaidrojumi. Esošai sadaļai ar citu apstiprinātu nosaukumu dublikātu neveido. Saglabā apstiprināto dizainu.

## ST02. Atvēršana no dažādām vietām

Studio nosaka: no kura režīma atvērts; no augšējā paneļa vai no dalībnieka loga; uz kuru pozīciju attiecas; kura sadaļa jāatver. No augšējā paneļa rāda kopējo konfigurāciju; no dalībnieka loga tā loga konfigurāciju ar skaidru pozīcijas norādi. Pārējo dalībnieku iestatījumus nemanāmi nemaina. Atgriešanās iepriekšējā skatā saglabāta.

## ST03. Scenārija izveide

Scenārijs ir atkārtoti izmantojama saglabāta nodarbības vai lietotāja konfigurācija: nosaukums; apraksts; kategorija; atbalstītais režīms; atsauces uz esošajām konfigurācijām, vingrinājumiem un materiāliem; administratīvā nodarbības informācija; izvēlētais rezultātu pārskats; piezīmes; priekšskatījums. Sākt var: no jauna; no gatavās konfigurācijas kopijas; no sava scenārija; no pašreizējās savietojamās konfigurācijas. Izmanto esošos datu modeļus; jaunu vingrinājumu izpildes dzinēju neveido un noteikumus nemaina.

## ST04. Abi režīmi

Vienota scenāriju bibliotēka un kopīgs datu modelis. Katram scenārijam savietojamība: individuālais, vadītāja vai abi. Nesavietojamībai parāda konkrētu iemeslu; nesavietojamās daļas neizdzēš. Režīmam specifiskās funkcijas atsevišķi; izmanto esošo sesiju un rezultātu pārvaldību.

## ST05. Saglabāšana

Izveidot, saglabāt, atvērt, rediģēt, dublēt, pārdēvēt, dzēst ar apstiprinājumu, saglabāt kā jaunu versiju vai kopiju. Katram: unikāls id, izveides un labojuma datums, formāta versija, režīma savietojamība. Brīdina par nesaglabātām izmaiņām. Pieejams pēc pārlādes un pārlūka atkārtotas atvēršanas.

## ST06. Gatavie un savie

Nodala: DRYRAY gatavās konfigurācijas; personīgos; importētos; melnrakstus. Oriģinālus nevar nejauši pārrakstīt; mainot gatavo, saglabā savu kopiju. Meklēšana, filtri pēc režīma un kategorijas, kārtošana pēc nosaukuma vai pēdējām izmaiņām.

## ST07. Priekšskatījums

Saprotams arī bez tehniskām zināšanām: nosaukums un režīms; sastāvdaļas; atsauces uz programmas funkcijām; administratīvais kopsavilkums; savietojamības indikatori; trūkstošās informācijas brīdinājumi; paredzētā rezultātu pārskata attēlojums. Kartītes, ikonas, shēmas, īsi skaidrojumi. Priekšskatījums nesāk sesiju un nemaina notiekošu nodarbību; demonstrācijas dati nenonāk reālajā vēsturē.

## ST08. Iestatījumu līmeņi

Skaidri nodala: programmas vispārīgos; režīma; scenārija konfigurāciju; konkrētās nodarbības informāciju; dalībnieka loga iestatījumus. Redzams, kuru līmeni rediģē. Loga izmaiņas nepārraksta scenārija oriģinālu; scenārija labojumi nemaina pabeigtas nodarbības un vēsturi. Ātrie iestatījumi logos paliek.

## ST09. Mērķu bibliotēka un druka

Pilnībā saglabā: bibliotēku, mērķu un daudzuma izvēli, numerāciju, kodu sistēmu, drukas priekšskatījumu, atsevišķu mērķu un visas bibliotēkas druku, skaidrojumus un brīdinājumus. Scenāriji atsaucas uz esošo bibliotēku. Par faktiskajiem ierobežojumiem informē.

## ST10. Izmantošana nodarbībā

Ceļš no saglabātās konfigurācijas līdz sagatavošanas skatam: izvēlēties, pārskatīt, pārbaudīt savietojamību, atvērt sagatavošanu, atgriezties Studio. Drošības apstiprinājumus un piekļuves nosacījumus neapiet. Sagatavoto scenāriju nodala no konkrētās nodarbības datiem.

## ST11. Rezultāti un scenāriji

Saskaņo ar F01–F10. Atsevišķu rezultātu datubāzi neveido; kopīgajā modelī var identificēt scenāriju, tā versiju, nodarbību, dalībnieku, rezultātu ierakstus un mērķu id. Scenārija vēlākas izmaiņas vēsturi nepārrēķina. F05–F08 labojumus atkārtoti neizstrādā.

## ST12. Imports un eksports

Turpina `.dryray.json` formātu, bez konkurējoša: eksports; imports citā pārlūkā; faila pārbaude; versiju savietojamība; dublikātu atpazīšana; brīdinājums par nesavietojamību. Imports neko nepārraksta. Eksportā nav piekļuves atslēgu, savienojumu noslēpumu un reālu dalībnieku personas datu.

## ST13. Glabāšana un Google

Sākotnējā Drive prasība paliek. Vispirms stabila lokālā saglabāšana un drošs imports/eksports. Sinhronizāciju sasaista ar kopējo DRYRAY kontu, kad modulis pieejams; atsevišķu Google kontu sistēmu neveido. Jaunus ārējos vai maksas pakalpojumus bez Jāņa neveido.

## ST14. Dizains un palīdzība

Codex dizains. Darbojas datorā, planšetē, telefonā, latviski un angliski. Sarežģītākām sadaļām esošajai palīdzības sistēmai atbilstoši īsi, atveramie skaidrojumi ar vizualizācijām un piemēriem; bez gariem tekstiem un liekiem virsrakstiem.

## ST15. Robežas ar citiem darbiem

Kameru dzinējs: kameru uzdevums. Rezultāti pa mērķiem: F01–F10. Vingrinājumu izpilde: vingrinājumu modulis. Dalībnieku reģistrācija: vadītāja modulis. Pārvaldība un aprobācija: CONTROL. Konfigurāciju rediģēšana un bibliotēka: Studio. Izmaiņas citā modulī vispirms saskaņo; otru risinājumu neveido. (8 pozīcijas: sākotnēji F09 izvērtējums; vēlāk apstiprināta ieviešana. Studio pats limitus neizdomā.)

## ST16. Pieņemšanas kritēriji (ar sintētiskiem datiem)

1. Var izveidot individuālā režīma scenāriju. 2. Vadītāja režīma scenāriju. 3. Saglabāt un atvērt. 4. Dublēšana nemaina oriģinālu. 5. Nesaglabātas izmaiņas klusi nezūd. 6. Kopējais un loga Studio nošķirti. 7. Loga izmaiņas neskar citas pozīcijas. 8. Imports nepārraksta. 9. Eksportēto var importēt. 10. Nesavietojamo atpazīst. 11. Demonstrācijas dati nenonāk vēsturē. 12. Mērķu bibliotēka un druka pieejama. 13. Saglabātie rezultāti nemainās. 14. Funkcijas nav zaudētas. 15. Darbojas datorā un telefonā.

## 3.–5. Kārtība, dokumentācija, gala mērķis

Sīkiem labojumiem bez pilnā komplekta; būtiskām izmaiņām un publiskajai videi pilnais; testa vidi koordinē; PR neapvieno un publisko vidi nemaina. `07_studio.md` papildina, neaizvieto. Atjauno prasību reģistru, plānu, nodošanu, izmaiņu žurnālu, CONTROL un aprobācijas sarakstu; ST01–ST16 sasaista ar esošajiem uzdevumiem un faktiskajiem statusiem, izpildīto neatkārto. Citu aģentu progresa datus nedzēš. Gala mērķis: vienota sagatavošanas vide abiem režīmiem; sarežģītā konfigurāciju pārvaldība Studio, ātrie iestatījumi logos; esošie dzinēji un moduļi paliek.
