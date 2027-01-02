# DRYRAY norādes aģentiem (Claude, Codex un citiem)

Šis ir vienīgais projekta noteikumu fails. `CLAUDE.md` tikai atsaucas uz to, lai visi aģenti ievēro vienas prasības.

**Ja pārņem darbu vai esi šeit pirmo reizi: [docs/SAKT_SEIT.md](docs/SAKT_SEIT.md).**

Pašreizējais stāvoklis, zari un kurš drīkst ko darīt: **[docs/HANDOFF.md](docs/HANDOFF.md)**. Izlasi to pirms jebkuras izmaiņas.

**Projekta vadības panelis DRYRAY CONTROL:** [control/README.md](control/README.md) (atsevišķa izvietošana, viens datu avots `progress/data.json`).

**Viss, kas notiek ar DRYRAY: [PROGRESS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/PROGRESS.md)** (teksta versija).

**Kas šobrīd notiek ar DRYRAY** (plāns pa posmiem, progress, idejas, gaidāmie lēmumi), mašīnlasāmi: [progress/data.json](https://raw.githubusercontent.com/cadet-tools/DrayRay/claude/project-thread-v2vjrk/progress/data.json). Lasīšanas un atjaunošanas kārtība: [progress/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/README.md). Cilvēkam to rāda testa vides lapa `#/izstrades-progress-un-plans`. Kamēr lapa nav `main`, abi faili ir zarā `claude/project-thread-v2vjrk`.

## Pašreizējā fāze (02.01.2027.): publiski 0.49.3, testa vidē 0.90.0

- **Paralēli strādā divi Claude konti** (Jānis 01.01.2027.): Jāņa konts ir galvenais un koordinē; tam ir 04. un 10. posms un pārējie 1.0 darbi. Outland kontam ir 07. posms (Studio), pēc tam trases. Pirms darba izlasi [dalījumu, plānu, jau izdarīto un kopīgos failus](docs/nodosana/PARALELA_IZSTRADE.md). Versijas testa vidē drīkst likt abi, pa vienam, [šādā kārtībā](docs/nodosana/PARALELA_IZSTRADE.md#7-zari-integrācija-un-testa-vide) un ar Jāņa „jā” katrai; cita konta uzdevumu un failus neaiztiek.
- 1.0 mērķis: ap 2027. gada janvāra vidu, neizlaižot pārbaudes ([apjoms](docs/nodosana/PLANS_1_0.md)).
- Codex dizaina audits ir pabeigts; Codex veikto dizainu nesabojā. Pamats: [dizaina dokuments](docs/DRYRAY_DIZAINS.md) un [ekrānu saraksts](docs/DRYRAY_EKRANI.md).
- Testa vidē ir apvienotais zars (PR 34); jaunas versijas tajā liek secīgi, saskaņojot starp darbiem. Kas kurā zarā: [nodošana](docs/HANDOFF.md).
- Aprobāciju atzīmē tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev); kopš 31.12. arī integrētā aprobācijas režīma (K-19) panelī esošajā testa vidē, ar to pašu datu uzskaiti. Jaunas testa vai aprobācijas vides neveido (Jānis 30.12.).
- Visa gatavā funkcionalitāte ir vienā testa versijā, zarā `claude/project-thread-r9jpnf` (K-20, [karte](docs/nodosana/ZARI.md)). Tur ir arī spēkā esošā dokumentācija. Katru jaunu darbu sāk no tā jaunākā stāvokļa (`git fetch`) un pabeigtu tajā atgriež (Jānis 31.12.). Jaunu zaru veido tikai ar skaidru mērķi un integrācijas plānu.
- Publiskajā vidē neko neliek bez Jāņa vārda. Zarus, vēsturiskās versijas, prasības un funkcijas nedzēš.
- Jaunam skatam izmanto kopīgos komponentus un dizaina mainīgos. Bez Jāņa atļaujas nemaina apstiprināto izskatu, zīmola elementus vai atsauces.
- Pirms izvietošanas izpilda [vizuālās pārbaudes](docs/DRYRAY_TEST_PLAN.md#vizuālā-regresija). Atsauces automātiski nepārraksta.
- PR atvēršana vai papildināšana pārraksta testa vidi: pirms tam vajag Jāņa piekrišanu.

## Dokumenti

Konti, licences, ADMIN un beta: [CADET.LV standarts V1.1](docs/CADET-ACCOUNTS-LICENSING-STANDARD.md) (S01–S18). To nemaina bez īpašnieka apstiprinājuma; kopijai jābūt identiskai RouteMaster repozitorijā.

Lasi šādā secībā: [pārņemšana](docs/SAKT_SEIT.md), [produkts](docs/DRYRAY_PRODUKTS.md), [plāns](docs/DRYRAY_PLANS.md), kārtējā posma uzdevums mapē `docs/uzdevumi/`.

Ja dokumenti ir pretrunā: jaunākais Jāņa lēmums, tad `DRYRAY_PRODUKTS.md`, tad posma uzdevums. Mapē `docs/arhivs/` esošais nav spēkā.

## Nedrīkst sabojāt

- Automātiskā mērķa atrašana, manuālā noteikšana, auto kalibrācija, trāpījumu uztveršana, punktu skaitīšana.
- Abi kameru profili (web kamera un IR / global shutter). Web kameras uzvedība paliek nemainīta.
- Apstiprinātais dizains (krāsas, fonti, šūnas) un logotipi.
- Uztveršanas kodu nepārraksta un tās uzvedību nemaina, ja uzdevums to skaidri neprasa. Zināmās kļūdas K1–K6 labo tikai posmā 11.

## Noteikumi

- Izstrāde notiek `app/`. `legacy/` nemaina.
- Dara tikai uzdoto vai apstiprināto darbu; paralēli zari apstiprināta plāna ietvaros ir atļauti (24.–25.12. lēmums).
- Nepabeigtas funkcijas rāda ar žetonu „Izstrādē” un nekad ar izdomātiem datiem.
- Katrs teksts latviski un angliski.
- Nosaukums **DRYRAY**, saīsinājums **DR**, produkts CADET.LV, saziņa cadet.latvia@gmail.com.
- Speciāla kamera ir ieteikums, nevis prasība.
- Neraksta, ka fiziskais simulators ir pārbaudīts.
- Jāņa prasības pieraksta [prasību reģistrā](docs/DRYRAY_PLANS.md#jāņa-prasību-reģistrs) tajā pašā darbā, kurā tās saņemtas.
- Par katru jaunu ideju, statusa maiņu, jaunu versiju testa vai publiskajā vidē un jautājumu Jānim atjauno arī [progresa lapu](progress/README.md).
- Vadības lomu sauc „vadītājs” („Leader”), ne „instruktors”.
- Katrs jauns ekrāns uzreiz ir sakārtots, vienots ar pārējiem un pārbaudīts telefonā un datorā.
- Testa vide ir viena un atjaunojas ar katru PR: pirms PR atvēršanas vai papildināšanas saskaņo, vai tur netiek pārbaudīta cita versija.
- Ārējus kontus un maksas pakalpojumus neizveido. Slepenas atslēgas repozitorijā neliek.
- Lietojuma limits nedrīkst pazaudēt darbu: darbu bieži saglabā (commit un push savā zarā; `[skip ci]`, ja testa vidi nedrīkst atjaunot) un pieraksta, kas izdarīts un kas vēl jādara. Ja limits beidzas, saglabā visu nepabeigto un turpina no šī pieraksta, līdzko limits atjaunojas.

## Jāņa pastāvīgie darba noteikumi

- Jānim raksta latviski, īsi un skaidri; projekta dokumenti latviski.
- Jānim uzreiz pasaka (sarunā, ne tikai dokumentā vai panelī): pabeigts darbs, jauna testa vai publiskā versija, apturēts darbs un iemesls, tehnisks šķērslis, vajadzīgs lēmums, beidzies lietojuma limits. Ziņas nekrāj.
- Vienmēr atsevišķi nosauc: uzbūvēts, automātiski pārbaudīts (imitācija), testa vidē, publicēts, Jāņa praktiski apstiprināts. Imitētu pārbaudi nekad nesauc par fizisku.
- Ikdienas tehniskos lēmumus pieņem aģents. Jānim jautā par koncepcijas maiņu, izmaksām, ārēja pakalpojuma iestatīšanu, fizisku pārbaudi un neatgriezeniskiem soļiem. Pieņemtu lēmumu otrreiz nejautā ([lēmumi](docs/DRYRAY_DECISIONS.md)).
- Testa vidi atjauno, `main` apvieno un publicē tikai pēc Jāņa vārda par konkrēto darbu.
- Pārņem esošo, praktiski pārbaudīto darbu; no nulles nepārraksta. Lietotāja datus un vēsturi klusi nepazaudē; mākslīgus lietotāja ierobežojumus un maksas pakalpojumus nepievieno bez Jāņa. Force push tikai ar atļauju.
- Pirms versiju nodod Jānim, vizuāli apskata visus ekrānus telefonā un datorā.
- Viss, uz ko var spiest, izskatās pēc pogas.
- Jāņa atsūtītās skices un citu rīku attēli ir tikai paraugs: tos, to nosaukumus un logotipus programmā neliek; zīmē savu.
- Jāņa paša punktu saraksts ir noteicošais; cita AI pārstrādāts teksts to tikai papildina.

## Pēc katra notikuma (obligāti, Jāņa prasība 28.12.2026.)

Viss, kas notiek ar DRYRAY: [PROGRESS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/PROGRESS.md).

Notikums ir jauna prasība vai ideja, statusa maiņa, jauna versija testa vai publiskajā vidē, apvienošana, apturēts darbs vai jautājums Jānim.

1. Atjauno dokumentāciju: [plāns un prasību reģistrs](docs/DRYRAY_PLANS.md), [nodošana](docs/HANDOFF.md) un citi dokumenti, kurus notikums skar.
2. Uzturi progresa un plāna lapu. Līdz lapa ir `main`, tās dati un kārtība ir zarā `claude/project-thread-v2vjrk` (`progress/README.md`); datus atjauno pats darba darītājs (jebkurš konts) tajā pašā darbā, citu starpnieku negaida (30.12.2026.: iepriekšējā konta pavediens citam kontam nav sasniedzams). Ierakstā: ko, posms, versija, statuss, izstrādātājs (Claude, Codex vai cits), zars, PR; atsevišķi, kas uzbūvēts, automātiski pārbaudīts, testa vidē, Jāņa aprobēts un publicēts. `data.json` pirms labošanas paņem jaunāko un saglabā tikai caur `node progress/check.cjs`; cita aģenta ierakstus nedzēš.
3. Kad jaunākā dokumentācija ir gatava, uzreiz ziņo Jānim.
4. Par katru jaunu versiju uzreiz ziņo Jānim: versija, kur tā ir un kas tajā ir.
5. Katrai jaunai testa versijai ieraksti aprobācijas punktus DRYRAY CONTROL uzskaitē (`approvals[]`); atsevišķu dokumentu neveido (Jāņa lēmums 29.12.2026.). Obligāti visiem aģentiem; kārtība: [progress/README.md](progress/README.md#aprobācijas-uzskaite).

## Universāla pārņemšana (Jāņa precizējums 30.12.2026.)

- Projektu jāspēj pārņemt jebkuram īpašnieka autorizētam AI aģentam, Claude kontam, Codex vai cilvēkam. Dokumentāciju neraksta vienam kontam; konkrētu nosaukumu lieto tikai kā pašlaik paredzēto izstrādātāju.
- Darbs iet abos virzienos: arī iepriekšējais izstrādātājs, atgriežoties (piemēram, pēc limita atjaunošanās), turpina cita paveikto. Vispirms `git fetch`, [nodošanas stāvoklis](docs/nodosana/STATUSS.md), [HANDOFF](docs/HANDOFF.md) un CONTROL dati; repozitorijs ir noteicošais, nevis konta atmiņa vai vecā saruna.
- Prasību, lēmumu, zaru, aprobācijas un defektu uzskaite ir viena, neatkarīgi no AI konta. Paralēlu sistēmu neveido.

## Katra uzdevuma beigās vai pārtraukumā (Jāņa prasība 30.12.2026.)

Obligāti visiem aģentiem, lai darbu var turpināt bez sarunu vēstures. Atjauno repozitorijā (commit un push) visus, kas mainījušies:

1. prasību reģistru;
2. kas paveikts;
3. kas nav paveikts;
4. pašreizējo zaru;
5. pēdējo commit;
6. versijas (publiskā, testa, CONTROL);
7. testu rezultātus;
8. kas jāaprobē;
9. defektus;
10. CONTROL statusu;
11. nākamos soļus;
12. atkarības;
13. īpašnieka lēmumus;
14. ziņu nākamajam izstrādātājam.

Vietas: [docs/HANDOFF.md](docs/HANDOFF.md), [prasību reģistrs](docs/DRYRAY_PLANS.md#jāņa-prasību-reģistrs), [CONTROL dati](progress/README.md). Nepārbaudīto sauc par nepārbaudītu. Privātus materiālus un atslēgas publiskajā repozitorijā neliek.

## Vides

- Katru izvietojumu (testa, publisko, CONTROL) pēc darbplūsmas pārbauda arī dzīvajā adresē un rezultātu ziņo Jānim ([kā](docs/SAKT_SEIT.md#pārbaude-tiešsaistē); Jānis 30.12.2026.). Frāze ir vides mainīgajā `DRYRAY_TEST_PHRASE`; tās vērtību nekur neraksta.
- Jaunāko versiju pārbauda testa vidē, publiskajā nonāk tikai apvienotas, apstiprinātas versijas ([Cloudflare vides](docs/DRYRAY_CLOUDFLARE.md)). Citu CADET projektu Cloudflare iestatījumus nemaina.
- Pēc katra posma papildina esošos dokumentus: plānu, lēmumus, arhitektūru, neatrisināto sarakstu, izmaiņu žurnālu. Jaunus dublējošus dokumentus, ZIP un atsevišķus HTML izmēģinājumus neveido.

## Pārbaužu apjoms (Jāņa lēmums 28.12.2026.)

Pilno komplektu dara nopietnām izmaiņām. Sīks labojums testa vidē nonāk bez tā gaidīšanas.

- **Nopietna izmaiņa** (pilnais komplekts): uztveršana, mērķi, kalibrācija, punkti; kamera, telefona savienojums, starpnieks; nodarbības gaita, rinda, drošības nosacījumi; dati (kas glabājas vai tiek nosūtīts) un piekļuve; jauna funkcija; būve, izvietošana, darbplūsmas, atkarības. **Ja šaubies, tā ir nopietna.**
- **Sīks labojums**: teksts, krāsa, izmērs, novietojums, dokumentācija un cits, kas uzvedību globāli nemaina.
- Sīkam labojumam PR pēdējā commit ziņā ieraksta `[sikums]`: CI dara tikai īso pārbaudi (kods nolasāms, abas valodas) un izvieto testa vidi. Pašam jāapskata mainītais ekrāns platā un šaurā logā. Lieto tikai tad, ja arī viss pārējais kopš iepriekšējās testa versijas ir sīks vai jau pārbaudīts.
- **Publiskajai videi vienmēr pilnais komplekts**: push uz `main` `[sikums]` neņem vērā. Testus neizdzēš un neatvieglo.

## Pirms PR

1. Pirms izmaiņām palaid `npm test` mapē `tests/audits` un pieraksti sākuma stāvokli.
2. Pēc nopietnām izmaiņām visi testi izturēti (sīkiem: sadaļa „Pārbaužu apjoms”); `suite.cjs app 8111 score` dod 10, 9, 8, 5 un 0. Testus maina tikai tur, kur uzdevums maina uzvedību.
3. Izej uzdevuma ceļus kā lietotājs: 1366×768 un 390×844, abās valodās. Atrasto salabo.
4. PR aprakstā: kas mainīts, kas pārbaudīts, kas pārbaudīts tikai ar imitāciju, kas jāizdara Jānim, ekrānuzņēmumi.
5. Atjauno versiju, `CHANGELOG.md`, instrukcijas un posma statusu plānā.
6. Ja mainās uzvedība, dati (kas glabājas vai tiek nosūtīts), ārējie pakalpojumi, piekļuve, īpašnieks vai saziņa, tajā pašā PR atjauno informāciju programmā `app/src/content/`: „Par DRYRAY”, palīdzību, privātuma politiku, noteikumus, piekļuvi. Īpašnieks, gadi un e-pasts: tikai `content/info.js`. PR aprakstā raksta, kas atjaunots vai ka nekas nav jāmaina. Kājenē ir tikai CADET.LV logotips, DRYRAY, versija un privātuma politika vienā rindā (Jāņa lēmums 26.12.2026.).

PR neapvieno pats. `[skip ci]` ieraksta ziņā aptur arī vides atjaunošanu.
