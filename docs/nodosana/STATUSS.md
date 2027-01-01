# Pārņemšanas uzdevuma P01–P15 stāvoklis (30.12.2026.)

Uzdevums: saglabāt visu tā, lai darbu var turpināt jebkurš īpašnieka autorizēts AI aģents, konts vai cilvēks, arī iepriekšējais, kas atgriežas (skat. [AGENTS.md](../../AGENTS.md), „Universāla pārņemšana”). Pilnais uzdevuma teksts: privātajā repozitorijā `cadet-tools/dryray-aprobacija`, zarā `claude/project-thread-bpo023`, mapē `claude-nodosana-2026-12-30/`.

Pārņēmējam: **nesāc no sākuma**; turpini nepabeigto no tabulas.

| ID | Uzdevums | Stāvoklis |
|---|---|---|
| P01 | Zaru inventarizācija | **izdarīts**: [ZARI.md](ZARI.md) |
| P02 | Visu AI darbu saglabāšana | **izdarīts** pieejamajā apjomā: pavedienu nodošanas, lēmumi, kopīgās mapes materiāli; Claude Docs F01 plāns nebija atverams; citu aģentu (Codex) lokālās izmaiņas nav pārbaudāmas |
| P03 | Pārņemšanas punkts | **izdarīts**: [SAKT_SEIT](../SAKT_SEIT.md) (īsās atbildes, noteicošie avoti) |
| P04 | Funkcionalitātes reģistrs | **izdarīts**: [FUNKCIJU_REGISTRS.md](FUNKCIJU_REGISTRS.md) |
| P05 | 13 posmi un 1.0 | **izdarīts**, gaida Jāņa lēmumus: [PLANS_1_0.md](PLANS_1_0.md) |
| P06 | Aprobācijas plāns | **izdarīts**: [APROBACIJAS_PLANS.md](APROBACIJAS_PLANS.md) |
| P07–P10 | CONTROL, vēsture, defekti, progress | **izdarīts** (analīze): [CONTROL_UN_APROBACIJA.md](CONTROL_UN_APROBACIJA.md); `data.json` saskaņots (`5f4337b`) |
| P11 | Paralēlie darbi | **izdarīts**: CONTROL W1–W16 (`5f4337b`); 30.12. vakarā pievienoti W17 un W18 |
| P12 | Privātie dati un piekļuves | **izdarīts** apraksts ([SAKT_SEIT 7.](../SAKT_SEIT.md)); piekļuves jāpiešķir Jānim; rezerves kopiju veido ar roku ([kārtība](../SAKT_SEIT.md#rezerves-kopijas)) |
| P13 | Izvietošana un pārbaudes | **izdarīts**: AGENTS.md, SAKT_SEIT 6. un 8., [Cloudflare](../DRYRAY_CLOUDFLARE.md); neatkarīgā kopija un tās atjaunošana Jāņa Windows datorā pārbaudīta 30.12.2026. plkst. 23.41 |
| P14 | Neatkarīga pārņemšanas pārbaude | **izdarīts** 30.12. no Outland konta, arī testa vide un CONTROL tiešsaistē ([zemāk](#p14-neatkarīgā-pārņemšanas-pārbaude-30122026)) |
| P15 | Pastāvīgā kārtība | **izdarīts**: [AGENTS.md](../../AGENTS.md) „Katra uzdevuma beigās vai pārtraukumā” |

## Pavedienu nodošanas

| Tēma | Kur (šajā zarā) |
|---|---|
| CONTROL un progress | [HANDOFF_CONTROL.md](../HANDOFF_CONTROL.md) |
| Vairākas kameras | [NODOSANA_VAIRAKAS_KAMERAS.md](../NODOSANA_VAIRAKAS_KAMERAS.md) |
| Vingrinājumi, dueļi, mērķi | [vingrinajumi-duelji.md](vingrinajumi-duelji.md) |
| Tveršana un ceļvedis | [HANDOFF.md](../HANDOFF.md), divas beigu sadaļas |
| Studio | [07_studio.md](../uzdevumi/07_studio.md), beigās |

**Pēdējais pabeigtais:** dokumentācija P01–P15 (commit `eb1daf3`); `main` norāde atjaunota (`bb6330f`, tikai dokumenti, `[skip ci]`, CI netika palaists). **Vēl jāizdara:** skat. [atlikušo](#atlikušais-un-nākamais-solis). Saites dokumentos pārbaudītas (lokālie faili). **Pārbaudes:** programmas testi šajā uzdevumā nav laisti (maina tikai dokumentus).

[Īpašnieka lēmumi no Claude atmiņas](IPASNIEKA_LEMUMI.md)

## P14. Neatkarīgā pārņemšanas pārbaude (30.12.2026.)

Veica Outland Claude konts bez iepriekšējām sarunām, tikai no abiem repozitorijiem, GitHub Actions un publiskās vides. **Rezultāts: darbu var pārņemt un turpināt. P14 ir pabeigts** 30.12. plkst. 23.55, kad tiešsaistē apskatīta arī testa vide un CONTROL.

| Resurss | Piekļuve | Pārbaudīts |
|---|---|---|
| `cadet-tools/DrayRay` | lasa un raksta | push savā zarā un CONTROL datos |
| `cadet-tools/dryray-aprobacija` | lasa un raksta | push savā zarā; `main` nav mainīts |
| GitHub Actions | lasa rezultātus | darbs [52599954528](https://github.com/cadet-tools/DrayRay/actions/runs/52599954528): testi un testa vides izvietošana izturēti |
| Publiskā vide | ir | dzīvajā lapā 0.49.3; pārbaudītie faili (`version.js`, `app.js`, `app.css`) sakrīt ar `main` |
| Testa vide | ir, ar frāzi | dzīvajā lapā 0.74.0, būve `f939806` (GitHub apvienojums no `f9d6d6f` un `main`) |
| DRYRAY CONTROL | ir, ar frāzi | dzīvajā panelī 1.5.0, būve `8a257ab`; visas astoņas sadaļas; aprobācijas dati nolasāmi |
| GitHub Secrets, Cloudflare, Google konts | nav un ikdienas darbam nevajag | Secrets saraksts no sesijas nav nolasāms |

**Pilnīgi saprotams no dokumentiem (15 jautājumi):** mērķis, uzbūve, trīs versijas, zari, noteicošie avoti, nepabeigtie darbi, prasības, idejas, lēmumi, aprobācijas stāvoklis, defekti, izvietošana, atjaunošana un nākamie darbi. Atbildes: [SAKT_SEIT](../SAKT_SEIT.md#īsās-atbildes).

**Pretrunas, kas izlabotas:** CONTROL versija HANDOFF failā (1.1.0, īstenībā 1.4.0); „?” un Studio bibliotēka rakstīti kā neesoši testa vidē; `…030` un `…03e` rakstīti kā neapvienoti; 15 versijām CONTROL rādīja citas versijas commit; CONTROL lūdza atzīmēt vecas atsevišķas versijas un atbildēt par maketiem, kas jau uzbūvēti 0.66.0; noteikums, ka datus maina tikai viens (iepriekšējā konta) pavediens.

**Jāzina:** `F01–F10` ir divas dažādas lietas: V0.46.0 defekti (F01–F24, CONTROL `bugs`) un 29.12. uzdevums (CONTROL 06-20). `L1–L5` 03. posmā un CONTROL `L1–L19` ir dažādi lēmumi. Rakstot vienmēr pievieno avotu. `main` zara AGENTS.md un dokumenti ir vecāki; `main` šajā darbā nav mainīts.

**Nebija atrodams vai pieejams:** skat. A01.

### A12: P14 dzīvo vides pārbaude

Jānis 30.12. pievienoja mākoņa videi mainīgo `DRYRAY_TEST_PHRASE`; tas ir pieejams, vērtība nekur nav izrakstīta. Pārbaudīts plkst. 23.50–23.55 tiešsaistē, 1366 un 390 px platumā:

- **Testa vide:** bez frāzes 401, ar frāzi atveras; versija 0.74.0; sākums, ceļvedis, instrukcija, savienojums, konts, privātums un palīdzība atveras bez kļūdām un nav platākas par ekrānu. `cloudflare/smoke.cjs`: 10 no 10.
- **CONTROL:** bez frāzes 401, ar frāzi atveras; versija 1.5.0; visas sadaļas ar datiem, bez kļūdām. Saglabāšanas ciklu ar testa versiju 0.0.0 izturēja GitHub Actions [darbs 52843535617](https://github.com/cadet-tools/DrayRay/actions/runs/52843535617).

Tā nav treniņa pārbaude ar īstu kameru vai lāzeru un nav Jāņa praktiskā aprobācija.

## A01–A09. Audita nepilnības (30.12.2026.)

| ID | Bija | Papildināts | Pārbaudīts | Stāvoklis |
|---|---|---|---|---|
| A01 | privātais arhīvs `claude-nodosana-2026-12-30` | trūkumu saraksts zemāk | 301 fails; ZIP un sākotnējais 7z atveras; Git bundle saturs ir repozitorijā | **izdarīts**, trūkumi reģistrēti |
| A02 | 57 zari kartē | [ZARI](ZARI.md): 4 rindas, jauns zars, privātā repo zari | pret GitHub, pilnā klonā; PR 28, 29, 34, 40 joprojām atvērti; nekas nav dzēsts vai apvienots | **izdarīts** |
| A03 | 119 / 118 / 82 | [skaidrojums](CONTROL_UN_APROBACIJA.md#kāpēc-bija-119-118-un-82-a03-3012) | abas uzskaites tagad dod 119 un 83 | **izdarīts** |
| A04 | 9 prasības un 4 soļi tikai `data.json` | avoti, datumi, versijas un citāti privātajā repo, zarā `claude/project-thread-2y0p9r` | katrs ieraksts pret dokumentiem; pierādījumu failu nav nevienam | **izdarīts**; panelis šo failu nelasa |
| A05 | 27 defekti bez saitēm | prasība 26, commit 20, solis `AP` 3 defektiem; pārējam ierakstīts, kas trūkst ([tabula](APROBACIJAS_PLANS.md#d-defekti)) | commit ziņas un saturs | **daļēji**: 23 defektiem nav konkrēta aprobācijas soļa (P17) |
| A06 | W1–W16 | W16, W17, W18, K-19, 11-02, T-15, L16–L19, „Gaida Jāņa pārbaudi” | rinda „Gaida testa vidi” pareizi tukša; paneļa datu pārbaudes izturētas | **izdarīts** datos; panelis pārlūkā nav apskatīts |
| A07 | 3 jautājumi tikai dokumentā | CONTROL L16–L18 ar ieteikumiem; [PLANS_1_0](PLANS_1_0.md) | Jānis atbildēja 30.12.; prasības nav mainītas | **izdarīts** |
| A08 | viena rindkopa | [kārtība](../SAKT_SEIT.md#rezerves-kopijas) | abu repozitoriju kopija un atjaunošana izmēģināta lokāli | **izdarīts**: vieta ir Jāņa dators vai ārējs disks (L19); pirmā kopija izveidota 30.12. |
| A09 | AGENTS.md satur visus sešus punktus | salabotas 2 pretrunas (kas maina datus; „tikai kārtējo posmu”) | pa punktam | **izdarīts** |

### A01: kas nav pieejams

Trūkstošo materiālu reģistrs (papildināts A13). **Neviens no tiem neaptur turpmāko darbu.** Saturu ar minējumiem neatjauno.

| Materiāls | Avots | Nozīme | Vai saturs ir citur | Vajag Jāni |
|---|---|---|---|---|
| [F01 plāns](https://claude.ai/artifact/QjLXxy77Y9NJph9yNXBPB9) (29.12.) | Jāņa Claude konts | abu režīmu funkciju salīdzinājums | daļēji: uzdevums un izpilde ir [14_rezimi](../uzdevumi/14_rezimi_un_8_pozicijas.md) un 0.70.0–0.72.0; pašas tabulas nav | jā, vēlams |
| [27.12. darbu tabula](https://claude.ai/artifact/8D3Vu9kaVmHsVWoQUGjbKd) | turpat | izdarītais un palaistais garām, no tās izvēlēti darbi | daļēji: [prasību reģistrs](../DRYRAY_PLANS.md#jāņa-prasību-reģistrs) | jā, vēlams |
| [0.61.0 un 0.61.1](https://claude.ai/artifact/KJtmr57whX532Jo83xP3J7), [0.62.0](https://claude.ai/artifact/Le3824nbNCdSjh5PQDkwrB), [0.64.0](https://claude.ai/artifact/UioJXpUr17FzyBPzt2UPjE) aprobācijas tabulas | turpat | varētu saturēt Jāņa atzīmes | punkti ir CONTROL; vai tabulās ir atzīmes, nav zināms | jā, **ja tajās kaut ko atzīmēji** |
| [0.45.0 atskaite](https://claude.ai/artifact/PDoEAthTVD27smxHN2hbE6), [stāvokļa audits](https://claude.ai/artifact/1XFAWFZ2BCfnqZEgXrBUcL), [inventarizācija](https://claude.ai/artifact/UKGR287Nb3p3vFCK5z5N6g) (26.12.) | turpat | vēsture | jā: iepriekšējais izstrādātājs pierakstīja, ka būtiskais ir repozitorijā ([arhīvs](../arhivs/HANDOFF_vesture_lidz_0.49.md)) | nē |
| `dryray-log-2026-12-25-17-50.json`, `dryray-log-2026-12-25-18-12.json` | Jāņa dators | 03. posma kļūdu pierādījumi | novērojumi un ierakstu skaits ir [aprobācijas reģistrā](../uzdevumi/03_aprobacija_2026-12-25.md); faili darbam netika pievienoti jau toreiz | jā, ja viegli atrast |
| `dryray-rezultati-2026-12-25.csv` | Jāņa dators | eksporta paraugs (34 rindas) | tāpat | jā, ja viegli atrast |
| Codex lokālās izmaiņas ārpus GitHub | dators, kurā strādāja Codex | nav zināms, vai tādas ir | Codex gala darbs (0.46.3) ir `main` | jā: paskatīties, vai projekta mapē ir neiesniegtas izmaiņas |
| Versijas 0.35.0 commit | Git vēsture | versiju vēsture | **atrasts 30.12.:** `e7888bd` (versijas fails 0.35.0); ir testa zarā, `main` nav | nē |

Visas astoņas saites mēģinātas 30.12. no Outland konta: neviena neatveras.

**Saraksts Jānim:** Claude kontā F01 plāns, 27.12. darbu tabula un trīs aprobācijas tabulas; datorā divi `dryray-log` faili, `dryray-rezultati` fails un Codex projekta mape.

## A10–A19. Neatkarīgā audita papildinājums (30.12.2026.)

A14–A17 izpildīti P16–P25 darbā (zars `claude/project-thread-fyarxz`).

| ID | Kas jau bija izdarīts | Kas papildināts | Pierādījums | Statuss | Kas vēl nepieciešams |
|---|---|---|---|---|---|
| A10 | 13 posmu apjoms (L16–L18), P16–P25 (K-19) | lēmumi L20–L23, prasība K-20, darbs W19, piezīmes PZ-224 un PZ-225, [prasību reģistrs](../DRYRAY_PLANS.md#30122026--integrētā-aprobācija-un-konsolidācija), AGENTS.md | CONTROL „Lēmumi” | izdarīts | – |
| A11 | abu repozitoriju piekļuve pārbaudīta | identitāte un tiesību nošķīrums | [SAKT_SEIT 7.](../SAKT_SEIT.md#github-identitāte-a11) | izdarīts | – |
| A12 | P14 tabula | precīzs atlikums, CONTROL tiešsaistes pārbaude | [A12](#a12-p14-dzīvo-vides-pārbaude) | **izdarīts** | – |
| A13 | trūkumu saraksts (A01) | reģistrs ar nozīmi un ietekmi; atrasts 0.35.0 commit | [reģistrs](#a01-kas-nav-pieejams) | izdarīts | Jānis, ja var, atrod sarakstā minēto |
| A14 | arhīva fails privātajā zarā (9 prasības, 4 soļi) | serveris to lasa, CONTROL rāda datumu, versiju, avotu un piezīmi, „bez pierādījumu faila” atsevišķi; skaitļus nedubulto; oriģināls nav mainīts | [apraksts](CONTROL_UN_APROBACIJA.md#agrākie-apstiprinājumi-a14), `control/aprobacija.mjs`, `control/test.mjs` | izvietots CONTROL 1.6.0 | – |
| A15 | CONTROL skaitīja rindas pa versijām | viens aprēķins CONTROL un panelim: unikāli soļi, prasības, vēsturiski ieraksti, atkārtoti, bloķēti, neattiecas, defekti | [definīcijas](CONTROL_UN_APROBACIJA.md#kā-skaita-progresu-a15), `progress/soli.js`, `progress/test.cjs` | izvietots CONTROL 1.6.0 un testa vidē | – |
| A16 | 23 defektiem izveidoti soļi AP-84–AP-106 | visas saites pārskatītas; B-02 solim papildinātas prasības; B-04 pamatots, kāpēc soļa nav; „novērsts” un „slēgts” nošķirti | [apraksts](CONTROL_UN_APROBACIJA.md#defektu-sasaiste-a16), `progress/data.json` | izdarīts | 6 soļi gaida labojumus 11. posmā |
| A17 | makets ar apakšējo joslu telefonā un pārlādi | slēdzis augšējā joslā visās ierīcēs; panelis atsevišķā pārlūka logā (otram monitoram, telefonā otra cilne), DRYRAY izkārtojums nemainīts; logu sinhronizācija; vecais makets atzīmēts kā vēsturisks | [režīms](../makets/aprobacijas-rezims/README.md), `tests/audits/aprobacijas-rezims.cjs` | testa vidē | īpašnieks pārbauda telefonu un divus monitorus (AP-133) |
| A18 | zaru karte (58) | 59 zari pēc veida, PR 28, 29, 34, 40, secība un šķēršļi panelī | [ZARI](ZARI.md), CONTROL 1.5.0 | **izdarīts**; konsolidācija (K-20) pabeigta 31.12.: [rezultāts](ZARI.md#konsolidācija-k-20-rezultāts-31122026) | – |
| A19 | kārtība un L19 | stāvoklis CONTROL panelī | [kārtība](../SAKT_SEIT.md#rezerves-kopijas) | **izdarīts**: Jānis 30.12.2026. plkst. 23.41 izveidoja abu repozitoriju kopijas Windows datorā un apstiprināja atjaunošanas pārbaudi | nākamā kopija pēc kārtības |

Labots pa ceļam: CONTROL versijas 0.32.0, 0.35.0 un 0.36.0 bija atzīmētas kā publicētas, bet to koda `main` zarā nav; tagad „testa vidē”.

## P16–P25 gala tabula (31.12.2026.)

Statuss visiem: testa vidē, automātiski pārbaudīts ar imitāciju; īpašnieks vēl nav aprobējis (AP-133). Apraksts: [aprobācijas režīms](../makets/aprobacijas-rezims/README.md). Pārbaudes: `tests/audits/aprobacijas-rezims.cjs`, [GitHub darbs](https://github.com/cadet-tools/DrayRay/actions/runs/52861114603), 145 no 145 grupām.

| ID | Uzdevums | Kas jau bija | Kas papildināts | Pārbaudīts | GitHub |
|---|---|---|---|---|---|
| P16 | Slēdzis | testa vide aiz frāzes | slēdzis augšējā joslā; panelis atsevišķā logā; publiskajā būvē nav | DRYRAY izkārtojums ar slēdzi un bez tā trijos platumos | `aprobacija/riks.js` |
| P17 | Ceļvedis pa soļiem | 106 soļi CONTROL | 126 soļi 12 moduļos, ko darīt un kam jānotiek, LV un EN | soļu gaita, moduļi, valodas | `progress/data.json` |
| P18 | Notikumu žurnāls | – | notikumi un tehniskie kritēriji atsevišķi no īpašnieka vērtējuma | notikums soli neapstiprina | `aprobacija/watch.js` |
| P19 | Automātiski defekti | defektu reģistrs | kļūdas, neielādēti faili, sastingšana; privātais izņemts; atkārtojums tikai skaitās | tīrīšana, dublēšanās, atkārtota parādīšanās | `control/aprobacija.mjs` |
| P20 | Ziņot par problēmu | CONTROL komentārs ar attēlu | poga panelī ar attēlu, soli, versiju un ierīci | attēls un bloķēts solis | `aprobacija/panel.js` |
| P21 | Progress | CONTROL skaitļi | kopā, pa moduļiem, posmiem un defektiem; viens aprēķins | `progress/test.cjs` | `progress/soli.js` |
| P22 | Viena datu uzskaite | privātais repozitorijs | tas pats serveris abām vietām, rinda bez interneta, konflikta izvēle, saglabāšanas statuss | bezsaiste, konflikts; tiešsaistē cikls ar 0.0.0 | `aprobacija/store.js` |
| P23 | Vēsture pa versijām | rezultāti pa versijām | jāatkārto tikai skartie soļi, paziņojums par jaunu versiju, brīdinājums pirms izvietošanas | versijas maiņa sesijā | `progress/atkartot.cjs`, `cloudflare/sesija.cjs` |
| P24 | Drošība | testa vides frāze | atsevišķa īpašnieka frāze, atslēgas tikai serverī | testa frāze rakstīt neļauj (arī tiešsaistē) | `control/aprobacija.mjs` |
| P25 | Pieņemšanas pārbaude | – | divi logi, pārtraukšana un turpināšana citā ierīcē | 6 grupas ar imitāciju; īsts telefons un divi monitori **nav** pārbaudīti | `tests/audits/aprobacijas-rezims.cjs` |

Kopā: 119 aprobējamas prasības (9 apstiprinātas), 134 soļi (4 apstiprināti, 6 bloķēti līdz 11. posmam, 123 nepārbaudīti, 1 jāpārbauda vēlreiz: AP-76), 30 defekti (8 atvērti, 22 izlaboti un gaida pārbaudi). Versijas: publiskā 0.49.3, testa 0.83.0, CONTROL 1.6.1.

## Atlikušais un nākamais solis

1. **Jānis:** ja var, atrod [vecos materiālus](#a01-kas-nav-pieejams).
2. **Izstrādātājs:** P16–P25 (K-19), zars `claude/project-thread-fyarxz`: aprobācijas režīms ir testa vidē (`920ee4c`, versija 0.74.1, 31.12.; īpašnieka ieeja aktīva; komentārs saglabājas arī bez vērtējuma), CONTROL 1.6.1 izvietots; GitHub 2664 pārbaudes izturētas; saglabāšana pārbaudīta tiešsaistē ar versiju 0.0.0; īpašnieks vēl nav aprobējis. Kas gatavs un kas vēl jādara: [aprobācijas režīms](../makets/aprobacijas-rezims/README.md).
3. Defektu saites (A16): visiem, izņemot B-04 (testa kļūda), ir aprobācijas solis; 6 soļi gaida labojumu 11. posmā.

**Zari:** kods un dokumenti `claude/project-thread-r9jpnf` (kopš 31.12.; `bpo023` ir kopija); CONTROL dati `claude/project-thread-v2vjrk`; privātais repo `claude/project-thread-2y0p9r`. **Versijas:** publiskā 0.49.3, testa 0.83.0, CONTROL 1.6.1 (31.12.). **Testi:** programmas testi nav laisti (mainīti tikai dokumenti un dati); `progress/check.cjs`, `progress/test.cjs` un `control/test.mjs` izturēti.

## Īpašnieka praktiskie novērojumi — 01.01.2027., testa versija 0.82.0

Avots: Jāņa Egļa ziņa ChatGPT sarunā; pēc viņa tieša lūguma saglabāts dokumentācijā. Īpašnieka formulējumi:

- „notestēju balss komandas un tās strādā diezgan labi kopumā”;
- „darbojas arī lazers sarkanais”;
- „darbojas netveršanas zona”.

Statuss: pozitīvi praktiskie novērojumi. Nav norādīts pilns pārbaudes scenārijs, ierīču komplekts, mērījumi vai konkrētu AP soļu gala apstiprinājumi. Neatzīmēt visus saistītos soļus kā izturētus un nemainīt defektu slēgšanas statusus tikai no šīs ziņas. Saglabāt arī iepriekšējos aprobācijas ierakstus. Outland: pārnest šo piezīmi uz aktuālo vienoto dokumentāciju un CONTROL kā īpašnieka novērojumu, nedublējot ierakstu un nezaudējot versijas piesaisti.

Pārnests 01.01.2027.: vienotajā dokumentācijā (šeit) un CONTROL piezīmēs PZ-257 līdz PZ-259 ar versiju 0.82.0. Neviens AP solis un neviens defekts nav mainīts.

## Pārņemšanas pārbaude 01.01.2027.

Pēc dokumentācijas sakārtošanas diviem Claude kontiem. Darīts no jauna, atsevišķa klona, tikai ar repozitorijā esošo:

| Pārbaude | Rezultāts |
|---|---|
| Iekšējās saites un enkuri visos dokumentos | kārtībā, izņemot 13 saites arhīva failā `DRYRAY_PLANS_sakotnejais.md` (vēsture, nemaina) |
| SAKT_SEIT 15 īsās atbildes pret kodu, vidēm un CONTROL datiem | sakrīt |
| Abu kontu sākumpunkts, jau izdarītais, kopīgie faili | ir vienā [failā](PARALELA_IZSTRADE.md); tajā minētie faili un mapes kodā eksistē |
| Atjaunošanas commit no SAKT_SEIT 8. sadaļas | sešas pārbaudītās versijas ir klonā |
| Programma startējas no klona | vietējais serveris atbild, versija 0.82.0 |
| Testa vide un CONTROL ar frāzi, publiskā bez | atveras; 0.82.0, 1.6.1, 0.49.3; `cloudflare/smoke.cjs` 15 no 15 |

**Secinājums:** dokumentos ir viss, lai otrs konts turpinātu bez sarunu vēstures. **Robeža:** pārbaudi veica tas pats Outland konts, kas dokumentus sakārtoja, tātad tā nav neatkarīga. Neatkarīgi to apstiprinās Jāņa konta pirmā sesija.

**Jāņa kontam pirms darba vajag** (no šejienes pārbaudīt nevar): rakstīšanu abos repozitorijos ar Claude GitHub lietotni, mākoņvidi ar trim domēniem un mainīgo `DRYRAY_TEST_PHRASE` ([kā](../SAKT_SEIT.md#mākoņvide)), 04. posma īstajai pārbaudei Google OAuth klientu.

Programmas testi šajā darbā nav laisti, jo programmas kods nav mainīts.
