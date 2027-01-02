# Sāc šeit: DRYRAY pārņemšana

Šis ir viens sākumpunkts jebkuram īpašnieka autorizētam AI aģentam (Claude jebkurā kontā, Codex vai citam) vai cilvēkam, neatkarīgi no tā, kurš strādājis iepriekš. Tas der arī iepriekšējam izstrādātājam, kas atgriežas pēc pārtraukuma. No 01.01.2027. paralēli strādā divi Claude konti, Jāņa un Outland: **[kas ko dara un kas jau izdarīts](nodosana/PARALELA_IZSTRADE.md)**. Sarunu vēsture nav vajadzīga. Sastādīts 29.12.2026., pārskatīts 01.01.2027. Neatkarīgi pārbaudīts 30.12.2026. (P14). Vispirms atver [stāvokli](nodosana/STATUSS.md).

**DRYRAY** (CADET.LV) ir pārlūkā darbināms lāzera šaušanas treniņu simulators: kamera atrod drukātu mērķi un lāzera punktu, programma skaita punktus. Autors un īpašnieks: Jānis Eglis. Repozitorijs `cadet-tools/DrayRay` ir **publisks**: tajā neliek atslēgas, frāzes, dalībnieku datus un privātas detaļas.

## Īsās atbildes

| Jautājums | Atbilde (02.01.2027.) |
|---|---|
| 1. Mērķis un uzbūve | lāzera treniņu simulators pārlūkā; `app/` programma, `progress/` un `control/` panelis, `starpnieks/` savienošana, `cloudflare/` izvietošana, `tests/audits/` pārbaudes, `legacy/` vēsture |
| 2. Publiskā versija | 0.49.3 (`main`, commit `dc7840d`) |
| 3. Testa versija | 0.91.0 (zars `r9jpnf` commit `46ed6c0`, PR 34); jaunāko rāda [HANDOFF](HANDOFF.md) |
| 4. CONTROL versija | 1.6.1 (`v2vjrk`, izvietota 31.12. plkst. 02:44) |
| 5. Jaunākais kods | `claude/project-thread-r9jpnf`: visa gatavā funkcionalitāte vienuviet ([konsolidācija](nodosana/ZARI.md#konsolidācija-k-20-rezultāts-31122026)) |
| 6. Spēkā esošā dokumentācija | `claude/project-thread-r9jpnf`, kopā ar kodu (kopš 31.12.); `bpo023` ir tās kopija |
| 7. CONTROL un tā dati | `claude/project-thread-v2vjrk` |
| 8. Nepabeigts darbs zaros | `mwjxn4-03f` (bez interneta); PR 40, 29, 28 atvērti, saturs jau `r9jpnf`; pārējais [zaru kartē](nodosana/ZARI.md) |
| 9. Gaida testa vidi | 0.92.0 (`i44km8`) un kvalitātes labojumi (`n9j6ui`); [HANDOFF](HANDOFF.md) |
| 10. Gaida aprobāciju | skaitu rāda CONTROL (200 soļi, 0.91.0); [īsais saraksts pa grupām](nodosana/APROBACIJAS_PLANS.md#īsais-saraksts-atlikusī-10-aprobācija), [skaitīšana](nodosana/CONTROL_UN_APROBACIJA.md) |
| 11. Defekti, kas gaida labojumu | B-02 (labojumā), B-04, B-21 līdz B-23, K1, K2, K3, K5, K6, K17, K19; pārējie gaida atkārtotu pārbaudi ([saraksts](nodosana/APROBACIJAS_PLANS.md#d-defekti)) |
| 12. Gaida īpašnieka lēmumu | CONTROL L1, L24 ([jautājumi](DRYRAY_NEATRISINATIE.md#jautājumi-īpašniekam-01012027)) |
| 13. Vajadzīgās piekļuves | 7. sadaļa |
| 14. Testi un izvietošana | 6. sadaļa |
| 15. Iepriekšējas versijas atjaunošana | 8. sadaļa |

## Kurš avots ir noteicošais

| Informācija | Avots |
|---|---|
| Darba noteikumi | [AGENTS.md](../AGENTS.md) |
| Īpašnieka lēmumi | jaunākais Jāņa vārds; tad [DRYRAY_DECISIONS](DRYRAY_DECISIONS.md) un [IPASNIEKA_LEMUMI](nodosana/IPASNIEKA_LEMUMI.md) |
| Prasības un to formulējumi | [prasību reģistrs](DRYRAY_PLANS.md#jāņa-prasību-reģistrs) un [uzdevumi/](uzdevumi/) |
| Prasību, darbu, defektu statusi | `progress/data.json` zarā `v2vjrk`; [funkciju reģistrs](nodosana/FUNKCIJU_REGISTRS.md) ir tā izraksts |
| Aprobācijas atzīmes | privātais `cadet-tools/dryray-aprobacija`, `aprobacija/` |
| Kas ir testa vidē | CI izvietošanas darbs un zīme testa vidē, ne commit ziņa |
| Versiju saturs | [CHANGELOG](../CHANGELOG.md) zarā `r9jpnf` |

## 1. Pirmie soļi

1. Izlasi [AGENTS.md](../AGENTS.md) (vienīgais noteikumu fails). Atgriežoties pēc pārtraukuma, nepaļaujies uz savu atmiņu vai veco sarunu: vispirms skaties, ko pa to laiku izdarījuši citi.
2. Ņem jaunāko kodu no zara `claude/project-thread-r9jpnf` (testa vide), **nevis no `main`** (tur ir vecāka, publicētā versija).
3. Pārbaudi dzīvo stāvokli, jo šis fails noveco: `git fetch --unshallow` (ja klons nepilns), `git fetch --all`, [PR 34](https://github.com/cadet-tools/DrayRay/pull/34), [HANDOFF zarā r9jpnf](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/HANDOFF.md), [data.json zarā v2vjrk](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/data.json) (`versions`, `ask`, `decisions`, `work`, `approvals`, `bugs`).
4. Ja atšķiras, pareizs ir repozitorijs un jaunākais Jāņa lēmums.
5. Atrodi savu kontu [darba dalījumā](nodosana/PARALELA_IZSTRADE.md) un tā sākumpunktu. Pirms maini programmu, vajag īpašnieka uzdevumu. Neapstiprinātas idejas (NA01–NA27) nebūvē.

## 2. Kur kas ir

| Zars (`claude/project-thread-…`) | Kas tajā ir | Kas notiek, ja tajā raksta |
|---|---|---|
| `main` | publiskā programma 0.49.3 | push vai apvienošana **publicē publisko vidi** |
| `r9jpnf` (PR 34, melnraksts) | apvienotā testa versija 0.91.0; jaunākais kods **un spēkā esošā dokumentācija**; no tā sāk katru jaunu darbu | push **pārraksta testa vidi** |
| `v2vjrk` | DRYRAY CONTROL un progresa dati | koda push izvieto CONTROL; `data.json` maiņa neko neizvieto |
| `bpo023` | `r9jpnf` dokumentu kopija (līdz 31.12. noteicošais dokumentu zars); atjauno tikai ar fast-forward | neko neizvieto, kamēr nav PR |
| `2y0p9r` | darba zars, kurā P14 un A01–A09 tapa; saturs iekļauts `bpo023` | neko neizvieto, kamēr nav PR |
| `mwjxn4-03f` | darbs bez interneta, nepabeigts | vēlāk |
| `mwjxn4-041`, `codex/v0461-testi` | atcelts un aizstāts darbs | neņem |

Pārējie zari ir jau iekļauti vai vēsture. Zarus un PR nedzēš. PR 28, 29 un 40 ir atvērti, bet to saturs jau ir `r9jpnf`; neapvieno. Atjaunošanas zari sākas ar `atjaunosana-`; neskarta sākuma versija: `audits-sakumstavoklis-2026-12-22`.

| Vide | Adrese | Piekļuve |
|---|---|---|
| Testa | https://dryray-tests.cadet-latvia.workers.dev | frāze, tā ir Jānim |
| Publiskā | https://dryray.cadet-latvia.workers.dev | brīva |
| DRYRAY ADMIN (testa) | https://dryray-admin-test.cadet-latvia.workers.dev | Cloudflare Access, tikai īpašnieks |
| DRYRAY CONTROL (progress, aprobācija, kļūdas, lēmumi) | https://dryray-control.cadet-latvia.workers.dev | tā pati frāze |
| Aprobācijas atzīmes un attēli | privāts repozitorijs `cadet-tools/dryray-aprobacija`, mape `aprobacija/` | GitHub piekļuve |

## 3. Dokumentu karte

| Jautājums | Fails |
|---|---|
| Kāds ir produkts | [DRYRAY_PRODUKTS.md](DRYRAY_PRODUKTS.md) |
| Plāns, posmi, Jāņa prasību reģistrs, NA01–NA27 | [DRYRAY_PLANS.md](DRYRAY_PLANS.md), uzdevumi mapē [uzdevumi/](uzdevumi/) |
| Divu kontu darba dalījums | [PARALELA_IZSTRADE.md](nodosana/PARALELA_IZSTRADE.md) |
| Kas ir tagad | [HANDOFF.md](HANDOFF.md), [CHANGELOG](../CHANGELOG.md) |
| Pieņemtie lēmumi | [DRYRAY_DECISIONS.md](DRYRAY_DECISIONS.md) |
| Atvērtais, kļūdas K1–K6 | [DRYRAY_NEATRISINATIE.md](DRYRAY_NEATRISINATIE.md) |
| Uzbūve | [DRYRAY_ARCHITECTURE.md](DRYRAY_ARCHITECTURE.md), [dzinējs](../app/src/engine/README.md), [savienojums](../app/src/connect/README.md), [starpnieks](../starpnieks/README.md) |
| Dizains un ekrāni | [DRYRAY_DIZAINS.md](DRYRAY_DIZAINS.md), [DRYRAY_EKRANI.md](DRYRAY_EKRANI.md) |
| Testi, vides | [DRYRAY_TEST_PLAN.md](DRYRAY_TEST_PLAN.md), [DRYRAY_CLOUDFLARE.md](DRYRAY_CLOUDFLARE.md) |
| Lietotājam | [LIETOTAJA_INSTRUKCIJA.md](LIETOTAJA_INSTRUKCIJA.md), [USER_GUIDE.md](USER_GUIDE.md) |
| CONTROL un progresa dati | [control/README.md](../control/README.md), [progress/README.md](../progress/README.md), [nodošana](HANDOFF_CONTROL.md), [analīze](nodosana/CONTROL_UN_APROBACIJA.md) |
| Funkcijas, 1.0 apjoms, aprobācija, zari | [reģistrs](nodosana/FUNKCIJU_REGISTRS.md), [1.0](nodosana/PLANS_1_0.md), [aprobācijas plāns](nodosana/APROBACIJAS_PLANS.md), [zari](nodosana/ZARI.md) |

`docs/arhivs/` un vecāko versiju sadaļas dokumentu apakšā ir vēsture.

## 4. Stāvoklis 02.01.2027.

| Kas | Uzbūvēts | Automātiski pārbaudīts | Testa vidē | Publicēts | Jāņa praktiski apstiprināts |
|---|---|---|---|---|---|
| 0.49.3 (pamats ar īstu kameru) | jā | jā | jā | **jā** | daļēji (telefons, QR, savienojumi) |
| 0.50.0–0.91.0 (konti, Google Drive, licences, ADMIN, beta anketas, trases, tveršana ap mērķi, vairākas kameras, 1–8 pozīcijas, vingrinājumi, Studio, projektors, „?”, ceļvedis, progress, kurss, balss, jauktie vingrinājumi) | jā | jā (tikai imitācija) | jā, 0.91.0 | nē | nē, gaida aprobāciju. Jānis 01.01. novēroja, ka balss, sarkanais lāzers un netveršanas zona darbojas ([novērojumi](nodosana/STATUSS.md)) |

Ar īstu aprīkojumu nav pārbaudīts: global shutter kamera ar IR lāzeru, vairākas īstas kameras, projektors, drukātās un vadības lapas. Ar Logi C270 un sarkanu lāzeru pārbaudīts agrīnā versijā (0.21.x).

## 5. Atvērtie darbi

- **Gaida īpašnieku:** testa versijas aprobācija CONTROL panelī; praktiskie testi ar IR aprīkojumu; [atklātie jautājumi](DRYRAY_NEATRISINATIE.md#jautājumi-īpašniekam-01012027).
- **Sadalīts:** Outland kontam 07. posms un trases (06-03; testa vidē ar 0.86.0); Jāņa kontam 04. un 10. posms un viss pārējais ([plāns pa soļiem](nodosana/PARALELA_IZSTRADE.md#3-plāns-pa-soļiem)).
- **Pārējais 1.0 apjomā (sadala Jāņa konts):** trāpījumu glabāšana telefonā (T-13), darbs bez interneta (03-14; 03-15 testa vidē ar 0.84.0), šāviena ceļš (02-05), 09-02, 09-04, 11. posms ar K1, K2, K3, K5, K6, K17 un K19, 12. posms; licencēm demonstrācija, beta piekļuve un rezerves kopijas (10-13 līdz 10-15).
- **Pēc 1.0:** Arduino un citi ārējie mērķi, cita veida reģistrācija, automātiska licenču pārdošana, citas projektora spēles, IP kameras. Pilnais saraksts: [1.0 apjoms](nodosana/PLANS_1_0.md).
- Publicēšana: tikai pēc Jāņa vārda; vispirms atjaunošanas zars no `main`. `main` commit ziņā `[tikai publiska]` publicē, neaiztiekot testa vidi.

## 6. Palaišana un pārbaude

```bash
cd app && npm start                 # http://localhost:8000
cd tests/audits && npm ci           # Node 22 un Chrome vai Chromium
CHROME=/ceļš/uz/chrome npm test     # viss komplekts, imitēta kamera; ilgi (CI limits 40 min)
node visi.cjs saskarne              # viena grupa
```

Kad pārbaudes un izvietošana notiek GitHub: [DRYRAY_CLOUDFLARE.md](DRYRAY_CLOUDFLARE.md). Zināmi slazdi:

- Ja PR 34 konfliktē ar `main`, GitHub pārbaudes uz push nepalaiž un testa vide neatjaunojas.
- Dažas pārbaudes reizēm krīt nejauši (`telefons.cjs` šāvienu skaits, `saskarne` „dialogi”); pirms labo, atkārto tikai kritušo.
- Jauna augšējās joslas poga 1280 un 768 px platumā lauž rindu (`saskarne` „ekrani”).
- Pirms push uz testa vides zaru apvieno visus citus darbus, kas jau ir testa vidē, citādi tie pazūd.

### Pārbaude tiešsaistē

Pēc katra izvietojuma, arī ja GitHub Actions ir zaļš (Jānis 30.12.2026.):

```bash
cd tests/audits && npm ci && cd ../..
TEST_PHRASE="$DRYRAY_TEST_PHRASE" CHROME=/ceļš/uz/chrome node cloudflare/smoke.cjs https://dryray-tests.cadet-latvia.workers.dev <būve>
```

`<būve>` ir commit, ko izvietoja GitHub (PR gadījumā apvienojums ar `main`, ne zara commit). Pēc tam pārlūkā apskati mainītos ekrānus platumā 1366 un 390: versija, būve, kļūdas, vai lapa nav platāka par ekrānu. CONTROL apskati tāpat, tikai lasot; saglabāšanas ciklu ar versiju 0.0.0 dara darbplūsma. Frāzi nekad neizraksti žurnālā, attēlā vai adresē.

## 7. Piekļuves un privātie dati

Īpašniekam jāpiešķir katram jaunam autorizētam izstrādātājam (aģents tās nepiešķir un neprasa ierakstīt sarunā):

| Piekļuve | Kam | Piezīme |
|---|---|---|
| Rakstīšana repozitorijā `cadet-tools/DrayRay` | zari, PR, CI | publisku repozitoriju lasīt var arī bez tās |
| Lasīšana un rakstīšana privātajā `cadet-tools/dryray-aprobacija` | aprobācijas atzīmes, nodošanas materiāli | bez tās nav redzami ne attēli, ne Jāņa augšupielādētie faili |
| AI rīka GitHub lietotne abiem repozitorijiem | ja strādā mākoņa sesijā | [kā pieslēgt](https://claude.ai/connect-github) |
| Testa vides frāze | testa vide un CONTROL | saņem tikai no Jāņa; neraksta repozitorijā vai sarunā. mākoņvidē tā ir mainīgajā `DRYRAY_TEST_PHRASE` ([mākoņvide](#mākoņvide)) |
| Cloudflare konts | tikai secret maiņai vai atritināšanai panelī | ikdienas izvietošana notiek caur GitHub Actions |
| Google konts ar Apps Script starpnieku | tikai, ja maina `starpnieks/Code.gs` | izvieto Jānis ([kā](../starpnieks/README.md)) |
| Google OAuth klients | 04. posms | izveidots; [kā iestatīts](GOOGLE_KLIENTS.md) |

30.12. vakarā pārbaudīts: Outland konts lasa un raksta abos repozitorijos. Testa vide un CONTROL ar frāzi atveras un ir apskatīti tiešsaistē.

### Mākoņvide

Jāņa lēmums 30.12.2026.: DRYRAY darbiem ir sava Claude mākoņvide ar nosaukumu **DRYRAY**, atsevišķi no citiem projektiem. Tā ir projekta noklusējums visiem jaunajiem darba pavedieniem. Iesāktie darbi pabeidz savā vidē; tos nepārtrauc un nepārstartē.

| Iestatījums | Vērtība |
|---|---|
| Atļautie domēni | `dryray-tests`, `dryray` un `dryray-control`, visi `.cadet-latvia.workers.dev` |
| Vides mainīgais | `DRYRAY_TEST_PHRASE` (testa vides un CONTROL piekļuves frāze) |

- Vērtību ievada tikai īpašnieks vides iestatījumos. Dokumentos, sarunā, žurnālos un ekrānuzņēmumos raksta tikai mainīgā nosaukumu.
- Mainīgā pieejamību pārbauda, vērtību nerādot: `[ -n "$DRYRAY_TEST_PHRASE" ] && echo ir || echo nav`. Ja nav, pasaka Jānim un frāzi sarunā neprasa.
- Cits konts vai rīks izveido tādu pašu vidi: trīs domēni un viens mainīgais.
- **Pārbaudīts jaunajā vidē 31.12.2026. ap 01:55:** `DRYRAY_TEST_PHRASE` ir pieejams, visi trīs domēni atbild, un frāze atver testa vidi (0.74.0, būve `fcb54ed`) un CONTROL (1.6.0). `cloudflare/smoke.cjs` pret testa vidi izturēts; no mākoņvides Node vajag `NODE_USE_ENV_PROXY=1`. P14 dzīvā pārbaude 30.12. notika iepriekšējā vidē.
- **Atrasts tajā pašā pārbaudē:** testa vides serveris īpašnieka frāzi vēl nepieņēma (`aprobacija/es` atbild `ready:false`), CONTROL to pieņēma (`ready:true`). Ticamākais iemesls: GitHub repozitorija Secrets nolasa, kad darbplūsmu ieliek rindā; testa vides darbplūsma sākās 01:21, pirms `APROBACIJA_PHRASE` nomaiņas. Pēc Secret maiņas vajag jaunu izvietošanu un `ready:true` pārbaudi abās vietās. **Novērsts 31.12.:** izvietots vēlreiz (`3a976c2`), tiešsaistē īpašnieka ieeja ir aktīva; `cloudflare/smoke.cjs` to tagad pārbauda.

### GitHub identitāte (A11)

Pārbaudīts 30.12.2026.: Outland Claude sesija GitHub strādā ar Claude GitHub lietotni **konta `cadet-tools` (repozitoriju īpašnieka) vārdā**. GitHub uz jautājumu „kas esmu” atbild `cadet-tools`, un abos repozitorijos šim kontam ir īpašnieka tiesības. Commit autors ir `Claude`.

- Lietotāju `outland-admin` sesija neizmanto. Neatkarīgajā auditā minētās tiesības (publiskajā lasīt, privātajā nav) attiecas tikai uz cilvēku, kas pieslēdzas ar šo kontu; no sesijas dalībnieku sarakstu nolasīt nevar.
- Mākoņa sesijai atļauti tikai šie divi repozitoriji. Ierobežojums, kuros zaros drīkst rakstīt, ir darba kārtība, nevis GitHub aizsardzība: `main` nav aizsargāts.
- Piekļuve ir pietiekama, neko nemaina. Cits konts vai cilvēks strādā ar savu īpašnieka piešķirtu piekļuvi: rakstīšana abos repozitorijos, īpašnieka tiesības nevajag.

**Privātais repozitorijs.** `main`: `aprobacija/<versija>.json` un attēli (raksta CONTROL serveris). Zars `claude/project-thread-bpo023`: `claude-nodosana-2026-12-30/` ar uzdevuma tekstu un projekta kopīgās mapes kopiju. Zars `claude/project-thread-2y0p9r`: tas pats un `aprobacija/agrakie-apstiprinajumi.json` (agrākie apstiprinājumi ar avotiem).

**GitHub Secrets** (vērtības tikai tur un pie Jāņa): `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `TEST_PHRASE`, `APROBACIJA_GITHUB_TOKEN`, `APROBACIJA_PHRASE` (īpašnieka frāze rezultātu saglabāšanai). Darbplūsmas: `testi.yml` (pārbaudes un izvietošana), `cloudflare.yml`, `control.yml` (panelis), `starpnieks.yml`, `demonstracija.yml`.

Infrastruktūru nebūvē no jauna: ja kaut kas nav pieejams, pajautā Jānim konkrēto piekļuvi no tabulas.

Vecākie pārskati `claude.ai/artifact/…` ir Jāņa kontā un citam AI var nebūt pieejami; [F01 plāna saite](uzdevumi/14_rezimi_un_8_pozicijas.md) no šīs sesijas neatvērās, tās saturs nav pārbaudīts. Sākotnējie oriģināli ir arī Jāņa datorā; to kopija ir `legacy/` un atjaunošanas zarā.

## 8. Iepriekšējas versijas atjaunošana

| Punkts | Zars |
|---|---|
| Sākotnējais neskartais | `audits-sakumstavoklis-2026-12-22` |
| 0.13.0, 0.28.0, 0.45.0, 0.46.0, 0.46.3, 0.49.2, 0.69.0 | `atjaunosana-v<versija>` |
| CONTROL un progresa lapa | `atjaunosana-control-v1.0.0`, `atjaunosana-progresa-lapa-v1`, `-v2` |
| 0.49.3 (publiskā) | commit `dc7840d` zarā `main`; atsevišķa zara nav, to izveido pirms nākamās publicēšanas |
| 0.91.0 (tagad testa vidē) | commit `46ed6c0` zarā `r9jpnf`; testa D1 atjaunošanas punkts ir [HANDOFF](HANDOFF.md) |
| 0.86.0 | commit `a27090c` zarā `r9jpnf`; atsevišķa zara nav |
| 0.83.0 | commit `0b0e2ba` zarā `r9jpnf`; atsevišķa zara nav |
| 0.82.0 | commit `23d1d23` zarā `r9jpnf`; atsevišķa zara nav |
| 0.81.0 | commit `ca97540` zarā `r9jpnf` |
| 0.77.0 | commit `b6ce0a1` zarā `r9jpnf`; atsevišķa zara nav |
| 0.74.1 | commit `920ee4c` zarā `r9jpnf`; atsevišķa zara nav |
| 0.74.0 | commit `f9d6d6f` zarā `r9jpnf` (lapā redzamā būve `f939806` ir tā apvienojums ar `main`); atsevišķa zara nav |

Kārtība: izveido jaunu zaru no punkta, pārbaudi lokāli, parādi Jānim; publisko vidi maina tikai ar viņa vārdu, ar PR uz `main`, bez force push. Tūlītējai atritināšanai Cloudflare panelī var atgriezt iepriekšējo Worker izvietojumu (dara konta īpašnieks; šajā projektā nav izmēģināts).

### Rezerves kopijas

Jāņa lēmums 30.12.2026. (CONTROL L19): neatkarīgu kopiju glabā savā datorā vai ārējā diskā, bez jauniem maksas pakalpojumiem. **Pirmā kopija ir izveidota 30.12.2026. plkst. 23.41** Jāņa Windows datorā (pilns Git mirror un bundle abiem repozitorijiem). Jānis apstiprināja, ka atjaunošana, Git objektu veselums un atsauču sakritība pārbaudīta sekmīgi. Vēlāk GitHub saglabātais tajā nav; nākamo kopiju veido pēc kārtības zemāk.

**Kad:** pēc katras publicēšanas un lielākas aprobācijas kārtas, bet vismaz reizi mēnesī. Glabā vismaz divas pēdējās kopijas, vienu no tām ārējā diskā.

**Kā izveidot (Windows, ap 10 minūtēm, ap 350 MB):**

1. Vienreiz uzstādi bezmaksas programmu [Git for Windows](https://git-scm.com/download/win); visur var atstāt noklusēto izvēli.
2. Izveido tukšu mapi ar datumu, piemēram, `DRYRAY-2026-12-30`. Atver to, ar peles labo pogu izvēlies „Open Git Bash here”.
3. Ielīmē (Git Bash logā: labā poga, „Paste”) un nospied Enter:

   ```bash
   for r in DrayRay dryray-aprobacija; do
     git clone --mirror https://github.com/cadet-tools/$r &&
     git -C $r.git fsck &&
     git -C $r.git bundle create ../$r.bundle --all &&
     git -C $r.git bundle verify ../$r.bundle &&
     echo "KOPIJA GATAVA: $r"
   done
   curl -o DrayRay-PR.json "https://api.github.com/repos/cadet-tools/DrayRay/pulls?state=all&per_page=100"
   ```
4. Privātajam repozitorijam atveras GitHub pieslēgšanās logs; pieslēdzies ar kontu `cadet-tools`. Paroli vai atslēgu nevienam nesūti.
5. Kopija ir derīga tikai tad, ja redzi abas rindas „KOPIJA GATAVA”. Ja kādas nav, kopiju neizmanto un kļūdas tekstu nosūti izstrādātājam.
6. Pārkopē uz ārējo disku trīs failus: `DrayRay.bundle`, `dryray-aprobacija.bundle`, `DrayRay-PR.json`. Mapes ar galotni `.git` pēc tam var dzēst.

`dryray-aprobacija.bundle` ir privāts: glabā tikai savā vai šifrētā diskā, nesūti e-pastā un neliec koplietotā mapē. Piekļuves frāzi, Cloudflare un citas atslēgas kopijā nav; tās glabā savā paroļu pārvaldniekā.

**Kā pārbaudīt vai atvērt kopiju:** `git clone --mirror DrayRay.bundle parbaude.git` izveido pilnu repozitoriju ar visiem zariem un vēsturi, bez interneta. Atjaunošanu uz GitHub veic izstrādātājs pēc tabulas; esošajā repozitorijā `git push --mirror` nelieto, jo tas pārraksta visus zarus.

| Kas | Kā kopē | Kā atjauno |
|---|---|---|
| Publiskais repozitorijs (kods, dokumenti, CONTROL dati, visi zari) | kārtība iepriekš | `git clone --mirror` no `.bundle`, tad `git push --mirror` uz jaunu tukšu repozitoriju (GitHub noraida `refs/pull/*`; pārējais ierakstās) |
| Privātais repozitorijs (aprobācija, nodošanas arhīvs) | kārtība iepriekš; tikai šifrētā vai privātā diskā | tas pats, uz jaunu **privātu** repozitoriju, tad jauns `APROBACIJA_GITHUB_TOKEN` (tikai šim repozitorijam, Contents read/write) un `APROBACIJA_REPO` failā `control/wrangler.json` |
| Cloudflare | konfigurācija ir repozitorijā (`cloudflare/*.json`, `control/wrangler.json`, darbplūsmas); datubāzes nav | jauni Secrets un darbplūsmas palaišana; tas pārraksta vides, tāpēc tikai ar Jāņa vārdu |
| GitHub Secrets | GitHub vērtības neatdod; Jānis glabā savā paroļu pārvaldniekā | ieraksta no jauna |
| Apps Script starpnieks | kods `starpnieks/Code.gs`; izvietojums Google kontā | [starpnieks/README](../starpnieks/README.md); jauna adrese jāieraksta `app/src/connect/config.js` |
| PR un to sarunas | spoguļklonā ir tikai PR commit (`refs/pull/*`); apraksti ir `DrayRay-PR.json`; komentārus šī kārtība nekopē | tikai lasīšanai |

Izmēģināts 30.12.2026. Linux vidē: abu repozitoriju kopijas failos `.bundle` (88 MB un 73 MB) atjaunotas; visas atsauces (102 un 3) sakrita, `git fsck` bez kļūdām. Windows datorā kopiju un atjaunošanu 30.12.2026. plkst. 23.41 sekmīgi pārbaudīja Jānis. Uz citu GitHub repozitoriju, Cloudflare un Apps Script atjaunošana nav izmēģināta.

## 9. Pārbaudīts un nepārbaudīts

- Dokumentācija apkopota no repozitorija un pavedienu nodošanām; programmas testi nodošanas laikā nav laisti, jo mainīti tikai dokumenti.
- **Neatkarīgā pārņemšanas pārbaude (P14)** bez sarunu vēstures veikta 30.12.2026. no Outland konta; pabeigta, arī tiešsaistē: [STATUSS](nodosana/STATUSS.md#p14-neatkarīgā-pārņemšanas-pārbaude-30122026).

- **Otrā pārņemšanas pārbaude** 01.01.2027.: [rezultāts](nodosana/STATUSS.md#pārņemšanas-pārbaude-01012027).

## 10. Iepriekšējais lielais darbs

P16–P25, integrētais aprobācijas režīms (CONTROL K-19, W18), ir testa vidē kopš 31.12.; gaida īpašnieka pārbaudi ar diviem monitoriem un telefonu. Kā tas strādā: [aprobācijas režīms](makets/aprobacijas-rezims/README.md).
