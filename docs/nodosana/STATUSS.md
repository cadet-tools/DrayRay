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
| P12 | Privātie dati un piekļuves | **izdarīts** apraksts ([SAKT_SEIT 7.](../SAKT_SEIT.md)); piekļuves jāpiešķir Jānim; rezerves kopija nav automātiska |
| P13 | Izvietošana un pārbaudes | **izdarīts**: AGENTS.md, SAKT_SEIT 6. un 8., [Cloudflare](../DRYRAY_CLOUDFLARE.md) |
| P14 | Neatkarīga pārņemšanas pārbaude | **daļēji izpildīta** 30.12. no Outland konta; atlikusi testa vides un CONTROL apskate aiz frāzes ([zemāk](#p14-neatkarīgā-pārņemšanas-pārbaude-30122026)) |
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

Veica Outland Claude konts bez iepriekšējām sarunām, tikai no abiem repozitorijiem, GitHub Actions un publiskās vides. **Rezultāts: darbu var pārņemt un turpināt. P14 nav pilnībā slēgts**, jo testa vide un CONTROL aiz piekļuves frāzes nav apskatīti.

| Resurss | Piekļuve | Pārbaudīts |
|---|---|---|
| `cadet-tools/DrayRay` | lasa un raksta | push savā zarā un CONTROL datos |
| `cadet-tools/dryray-aprobacija` | lasa un raksta | push savā zarā; `main` nav mainīts |
| GitHub Actions | lasa rezultātus | darbs [52599954528](https://github.com/cadet-tools/DrayRay/actions/runs/52599954528): testi un testa vides izvietošana izturēti |
| Publiskā vide | ir | dzīvajā lapā 0.49.3; pārbaudītie faili (`version.js`, `app.js`, `app.css`) sakrīt ar `main` |
| Testa vide | nav: atbild 401, vajag frāzi | versija 0.74.0 zināma no CI (`f9d6d6f`), ne no lapas |
| DRYRAY CONTROL | nav: atbild 401, vajag frāzi | dati un kods izlasīti repozitorijā; versija 1.4.0 no `control/version.json` un CI |
| GitHub Secrets, Cloudflare, Google konts | nav un ikdienas darbam nevajag | Secrets saraksts no sesijas nav nolasāms |

**Pilnīgi saprotams no dokumentiem (15 jautājumi):** mērķis, uzbūve, trīs versijas, zari, noteicošie avoti, nepabeigtie darbi, prasības, idejas, lēmumi, aprobācijas stāvoklis, defekti, izvietošana, atjaunošana un nākamie darbi. Atbildes: [SAKT_SEIT](../SAKT_SEIT.md#īsās-atbildes).

**Pretrunas, kas izlabotas:** CONTROL versija HANDOFF failā (1.1.0, īstenībā 1.4.0); „?” un Studio bibliotēka rakstīti kā neesoši testa vidē; `…030` un `…03e` rakstīti kā neapvienoti; 15 versijām CONTROL rādīja citas versijas commit; CONTROL lūdza atzīmēt vecas atsevišķas versijas un atbildēt par maketiem, kas jau uzbūvēti 0.66.0; noteikums, ka datus maina tikai viens (iepriekšējā konta) pavediens.

**Jāzina:** `F01–F10` ir divas dažādas lietas: V0.46.0 defekti (F01–F24, CONTROL `bugs`) un 29.12. uzdevums (CONTROL 06-20). `L1–L5` 03. posmā un CONTROL `L1–L19` ir dažādi lēmumi. Rakstot vienmēr pievieno avotu. `main` zara AGENTS.md un dokumenti ir vecāki; `main` šajā darbā nav mainīts.

**Nebija atrodams vai pieejams:** skat. A01.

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
| A08 | viena rindkopa | [kārtība](../SAKT_SEIT.md#rezerves-kopijas) | abu repozitoriju kopija un atjaunošana izmēģināta lokāli | **izdarīts**: vieta ir Jāņa dators vai ārējs disks (L19); pirmā kopija vēl jāizveido |
| A09 | AGENTS.md satur visus sešus punktus | salabotas 2 pretrunas (kas maina datus; „tikai kārtējo posmu”) | pa punktam | **izdarīts** |

### A01: kas nav pieejams

- Astoņi `claude.ai/artifact/…` dokumenti iepriekšējā kontā, tostarp [F01 plāns](https://claude.ai/artifact/QjLXxy77Y9NJph9yNXBPB9), 27.12. darbu tabula un trīs aprobācijas tabulas (0.61.0 un 0.61.1, 0.62.0, 0.64.0). Mēģināti visi astoņi: neviens neatveras. Saturs nav zināms; spēkā esošais ir reģistros. Ja vajag oriģinālus, tos var eksportēt tikai iepriekšējais konts.
- 25.12. izstrādātāja žurnāli `dryray-log-2026-12-25-17-50.json`, `…18-12.json` un `dryray-rezultati-2026-12-25.csv`: arhīvā nav.
- Codex lokālās, GitHub neiesniegtās izmaiņas: nav pārbaudāms, vai tādas ir.
- Versijas 0.35.0 commit Git vēsturē nav atrasts.

## Atlikušais un nākamais solis

1. **Jānis:** izveido pirmo [rezerves kopiju](../SAKT_SEIT.md#rezerves-kopijas); atver testa vidi un CONTROL ar savu frāzi un pārliecinās, ka dati redzami (vai izlemj, kā izstrādātājam droši dot piekļuvi, frāzi nerakstot sarunā).
2. **Izstrādātājs:** P16–P25 (K-19), zars `claude/project-thread-fyarxz`. Izdarīts 30.12.: [makets un esošā inventārs](../makets/aprobacijas-rezims/README.md). Nav izdarīts: panelis, notikumu uzskaite, sinhronizācija, CONTROL papildinājumi (koda vēl nav). Nākamais: īpašnieka vārds par maketu, tad slēdzis un panelis.
3. Izdarīts 30.12.: 23 defektiem ir soļi AP-84–AP-106 (6 no tiem gaida labojumu 11. posmā); B-04 ir testa kļūda, solis neattiecas. Kopā 106 soļi, no tiem 7 vēsturiski. Īpašnieks tos vēl nav pārbaudījis.

**Zari:** dokumenti `claude/project-thread-bpo023` (atjaunots no `2y0p9r` ar Jāņa atļauju 30.12.); CONTROL dati `claude/project-thread-v2vjrk`; privātais repo `claude/project-thread-2y0p9r`. **Versijas:** publiskā 0.49.3, testa 0.74.0, CONTROL 1.4.0; nav mainītas. **Testi:** programmas testi nav laisti (mainīti tikai dokumenti un dati); `progress/check.cjs`, `progress/test.cjs` un `control/test.mjs` izturēti.
