# DRYRAY darba nodošana (2026-12-26)

**Viss, kas notiek ar DRYRAY: [PROGRESS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/PROGRESS.md)** (teksta versija).

**Kas šobrīd notiek ar DRYRAY** (plāns pa posmiem, progress, idejas, gaidāmie lēmumi), mašīnlasāmi: [progress/data.json](https://raw.githubusercontent.com/cadet-tools/DrayRay/claude/project-thread-v2vjrk/progress/data.json). Lasīšanas un atjaunošanas kārtība: [progress/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/README.md). Cilvēkam to rāda testa vides lapa `#/izstrades-progress-un-plans`. Kamēr lapa nav `main`, abi faili ir zarā `claude/project-thread-v2vjrk`.

Lapa ir projekta vadības centrs: paralēlie darbi, rinda uz testa vidi, aprobācija, kļūdu reģistrs, versiju vēsture, atjaunošanas punkti un gaidāmie lēmumi. Pirms darba pārņemšanas tur redzams, kurš aģents ko dara un kurā zarā; apstājoties (arī limita dēļ) pieraksta, no kuras vietas turpināt.

**Stāvoklis 29.12.2026., ap 07:50 UTC** (šī sadaļa ir noteicošā; viss zem tās ir vēsture):

| Kas | Vērtība |
|---|---|
| `main` un publiskā vide | 0.49.3: 0.49.2 funkcijas ar īstu kameru (Jānis 28.12.) |
| Testa vide | **0.74.0** (interaktīvs ceļvedis; izvietota 29.12. vakarā, pilnās pārbaudes zaļas), zars `claude/project-thread-r9jpnf`, [PR 34](https://github.com/cadet-tools/DrayRay/pull/34) (melnraksts), gaida Jāņa aprobāciju. Kas tajā ir: [CHANGELOG](../CHANGELOG.md) |
| Zarā `pm6k14` | Studio scenāriju bibliotēka (ST 1. solis) |
| Nākamie darbi | F01–F10 ([uzdevums](uzdevumi/14_rezimi_un_8_pozicijas.md)) nodošana un aprobācija; [Studio ST01–ST16](uzdevumi/07_studio.md); ceļveža 2. solis (pārējās tēmas) pēc Jāņa pārbaudes |
| Vēlāk | trāpījumu īsa saglabāšana telefonā; darbs bez interneta (`mwjxn4-03f`) |
| Aprobācija | tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev); atsevišķus dokumentus neveido |
| Pārbaudes | viss jaunais pārbaudīts tikai ar imitāciju |
| Atjaunošanas punkti | `atjaunosana-v0.28.0`, `atjaunosana-v0.49.2`, `atjaunosana-v0.69.0` |

Versijas testa vidē nonāk secīgi vienā zarā; pirms push uz PR 34 saskaņo ar tveršanas pavedienu. Visi zari un PR: [plāns](DRYRAY_PLANS.md#zari-un-pr). Noteikumi: [AGENTS.md](../AGENTS.md).

## Tveršanas un vadības lapu pavediens: nodošana 30.12.2026.

**Izdarīts** (viss ir `claude/project-thread-r9jpnf` un testa vidē; neiesniegtu izmaiņu nav): tveršana ap mērķi ar slēdzi katrā logā, maināmu lauku un netveramajām zonām; atskaite, kad blakus mērķi neredz, un atpakaļ; poga „Netvert ap”; lāzera krāsa dalībniekam ar savām zonām; loga tālummaiņa; vairāki mērķi vienai personai; vadības lapas (0.69.0): tveršana tās apiet, pārbīdāms lodziņš logā, universālā un atsevišķas lapas.

**Nepabeigts:** dalībnieka telefonā īslaicīgi saglabāt noķertos trāpījumus, līdz dators tos apstiprina (Jānis to prasīja; nav sākts). Iemesls: ja telefons sūta ļoti maz kadru (ap 2,5 kadri sekundē), īsi uzplaiksnījumi līdz datoram nenonāk. Bez video un bez glabāšanas serverī.

**Nākamais solis:** sagaidīt Jāņa aprobāciju DRYRAY CONTROL un labot atrasto. Pirms telefona saglabāšanas vispirms viņam īsi izskaidrot risinājumu, pēc tam mērīt pret aprakstīto gadījumu.

**Nepārbaudīts:** vadības lapas, atskaite un vēlākie labojumi pārbaudīti tikai ar imitētu kameru. Jānis 28.12. praktiski apstiprināja netveramo zonu un trāpījumus ap mērķi agrākā versijā. Vadības lapas, lodziņu un vairākas lapas viņš vēl nav aprobējis.

**Jāņa lēmumi un atvērtie jautājumi no šī pavediena:**
- Mērķa atpazīšanas slieksni un paziņojumu „Mērķis nav redzams” nemaina; atskaite seko tam pašam nosacījumam (vismaz 2 kodi).
- Sarkanajam lāzeram atsevišķas zonas pēc krāsas praktiski neder, tāpēc paliek kopējās; dažādu viļņu garumu lāzeri un kameru filtri ir nākotnei, kodam jābūt tam paplašināmam.
- Neatbildēts piedāvājums: kopīgajos iestatījumos „Ja blakus mērķi neredz” un atskaites sekundes (logā var mainīt atsevišķi). Bez viņa „jā” nebūvēt.

## V0.46.3 aprobācija

[10 ekrānuzņēmumi](ekranuznemumi/audits/v0.46.3/). Chrome imitācijā pārbaudīti 390×844, 320×568, 844×390 un 1366×768 abās valodās. Attēlu laukums nemainās, oriģinālos riņķu diametri atšķiras.

PR #33 tikai testa vidē. [M11 un M12 pārbaudes](DRYRAY_TEST_PLAN.md#v0463-aprobācija) jāatkārto iPhone. Iepriekšējā versija 74de2f6. Visi 14 funkcionālie uzdevumi paliek atvērti.

## V0.46.2 · Apmācība

[34 ekrānuzņēmumi](ekranuznemumi/audits/v0.46.2/) · [30 mācību attēli](../app/assets/course/) · [14 atvērtie funkcionālie uzdevumi](DRYRAY_NEATRISINATIE.md#v0460-aprobācija--14-claude-funkcionālie-uzdevumi)

PR #33, zars codex/dizaina-audits. V0.46.1 atjaunojama pie 75e996911c74d46914e69b96267463760f233d6f. Tikai testa vide. [Kopīgā aprobācija LV un EN](DRYRAY_TEST_PLAN.md#v0462-aprobācija) aptver M01–M10 un iepriekšējos 15 punktus. D11 vecā animācija aizstāta pēc Jāņa norādes. [Atliktie darbi](DRYRAY_NEATRISINATIE.md) saglabāti. Pēc testa izvietošanas gaidīt Jāņa lēmumu. Aģentu sadalījums ir tikai šim posmam.

Nodošana no Claude uz Codex **pilnam saskarnes un dizaina auditam un sakārtošanai**. Noteikumi visiem: [AGENTS.md](../AGENTS.md).

## Iepriekšējais statuss — V0.46.1

Testa vidē izvietota V0.46.1 (būve `613c416`; darba zara dokumentācijas pamats `75e9969`, PR #33 melnraksts). Jānis 26.12.2026. paziņoja: „aprobāciju neturpinu jo jau pamācībā ir dizaina defekti”. **Aprobācija apturēta; dizains nav apstiprināts.** Konkrētie jaunie defekti vēl jāsaņem. Claude izstrādi neatsāk bez Jāņa lēmuma. Pilns [14 funkcionālo uzdevumu saraksts ar sākotnējiem formulējumiem](DRYRAY_NEATRISINATIE.md#v0460-aprobācija--14-claude-funkcionālie-uzdevumi); saglabāti arī visi 15 D, 34 un 29 iepriekšējie punkti. Sadalījums Codex/Claude ir tikai šim posmam. Turpmāk aģentu un kārtību izvēlas Jānis. Šajā ierakstā mainīta tikai dokumentācija, ne programma, versija, izpildes kārtība vai vide.

## 1. Precīzais stāvoklis pirms audita (rezultāts 7. sadaļā)

| Kas | Vērtība |
|---|---|
| Versija | **0.45.0** |
| Programmas zars | `claude/project-thread-pu8wpf`, commit `759bc007f2ce55b1d74749fb71467926da07967a` |
| PR | [#32](https://github.com/cadet-tools/DrayRay/pull/32) → `main`, atvērts, **nav apvienots** |
| Atjaunošanas punkts 0.45.0 | zars `atjaunosana-v0.45.0` (= `759bc00`) |
| Iepriekšējais atjaunošanas punkts | 0.44.0, commit `f67118e` |
| Nodošanas zars (kods + šī dokumentācija) | `claude/project-thread-ti74ua`; no `759bc00` atšķiras tikai dokumenti |
| `main` | `d6b5bc4` (programma 0.28.0) |
| Testa vide | **0.71.0** (izvietota 29.12. 11:29 pēc Rīgas laika, pilnās pārbaudes zaļas), zars `claude/project-thread-r9jpnf`, [PR 34](https://github.com/cadet-tools/DrayRay/pull/34) (melnraksts), gaida Jāņa aprobāciju. Kas tajā ir: [CHANGELOG](../CHANGELOG.md) |
| Publiskā vide | 0.28.0, https://dryray.cadet-latvia.workers.dev |
| GitHub pārbaudes uz `759bc00` | testi, demonstrācija, testa vide, īstais starpnieks: izturētas |

Vižu stāvoklis noteikts pēc GitHub izvietošanas žurnāliem, lapas neatverot. 0.45.0 **Jānis vēl nav aprobējis**; viss pārbaudīts ar imitētu kameru un starpnieku, ne ar īstiem telefoniem, tīklu un lāzeru.

## 2. Ko dara Codex

1. Sāk no `claude/project-thread-ti74ua` jaunākā commit jaunā zarā, piemēram, `codex/dizaina-audits`.
2. Izlasa [AGENTS.md](../AGENTS.md), [dizaina dokumentu](DRYRAY_DIZAINS.md), [ekrānu sarakstu](DRYRAY_EKRANI.md) un abas aprobācijas: [25.12.](uzdevumi/03_aprobacija_2026-12-25.md), [26.12.](uzdevumi/03_aprobacija_2026-12-26.md).
3. Iziet ekrānu sarakstu, pieraksta atradumus un sakārto **tikai saskarni un dizainu**.
4. Jaunu funkcionalitāti neizstrādā. Nemaina uztveršanu (`app/src/engine`, `laser.js`, `autoCalib.js`, `aruco-opencv.js`), savienojuma protokolu (`app/src/connect`), datu formātus un nodarbības gaitu.
5. Funkcionālu kļūdu pieraksta [neatrisinātajos](DRYRAY_NEATRISINATIE.md), nevis labo.
6. Testus neizdzēš un neatvieglo. Ja dizaina maiņa maina testa atlasītāju, testu pielāgo un to norāda.
7. Beigās atjauno dizaina dokumentu, ekrānu sarakstu, `CHANGELOG.md` un šī faila 7. sadaļu; versiju palielina (nākamā brīvā virs 0.45.0, skat. brīdinājumu 6. sadaļā).
8. Neapvieno PR #32, neko neliek `main`, nemaina publisko vidi. Pirms PR vai testa vides pārrakstīšanas saņem Jāņa piekrišanu.

## 3. Pārbaudes

```bash
cd tests/audits && npm ci          # vajag Node 22 un Chrome/Chromium
CHROME=/ceļš/uz/chrome npm test    # viss komplekts, imitēta kamera, ap 15 min
node visi.cjs saskarne             # viena grupa
node demo.cjs                      # demonstrācijas pārbaude (nav npm test sastāvā; CI darbs „sagatavo”)
cd ../.. && grep -v ' [ *]\?app/' MANIFEST.sha256 | sha256sum -c --quiet   # vēsturiskie faili neskarti
```

Pārbaudes ar ekrānuzņēmumiem raksta `tests/audits/shots/`. Zaļi testi nepierāda, ka dizains ir kārtībā: katrs mainītais ekrāns jāapskata. Vietējā testa vide: [Cloudflare vides](DRYRAY_CLOUDFLARE.md), sadaļa „Lokāli”.

## 4. Testa un publiskā vide

[Cloudflare vides](DRYRAY_CLOUDFLARE.md), sadaļa „Kas un kad publicē”. Īsi: jebkurš PR pārraksta vienīgo testa vidi, ko Jānis testē; jebkas `main` publicē publisko; tehniskas bloķēšanas nav.

## 5. Prasības un to statusi

| Kas | Kur | Kopsavilkums |
|---|---|---|
| 34 punkti (A01–A22, B01–B12), 0.43.0 aprobācija | [25.12. reģistrs](uzdevumi/03_aprobacija_2026-12-25.md), jaunākie statusi [26.12. reģistrā](uzdevumi/03_aprobacija_2026-12-26.md#iepriekšējie-34-punkti-2512) | gaida aprobāciju; **B06 un B09 nav laboti** |
| 29 punkti, 0.44.0 aprobācija (nav izturēta) | [26.12. reģistrs](uzdevumi/03_aprobacija_2026-12-26.md), ar sākotnējiem formulējumiem | visi 29 „gaida aprobāciju” |
| Visas vēlākās un agrākās prasības | [prasību reģistrs](DRYRAY_PLANS.md#jāņa-prasību-reģistrs) | |
| Atliktais un zināmās kļūdas | [neatrisinātie](DRYRAY_NEATRISINATIE.md) | K1–K6, K17 |

## 6. Nepabeigtie darbi

**B06 – kļūdaini reģistrēta trāpījuma pārvaldība.** Nav labots: nav aprakstīts, kā vadītājam jālabo kļūdains trāpījums. Vajag Jāņa aprakstu.

**B09 – dalībnieka atskaņošana atšķiras no vadītāja.** Nav labots: vajag piemēru, kas tieši atšķiras.

**Gaida Jāni:** 0.45.0 aprobācija ar īstām ierīcēm ([8 soļi](uzdevumi/03_aprobacija_2026-12-26.md#kas-jāpārbauda-atkārtotā-aprobācijā-ar-īstām-ierīcēm)); lēmums, vai, apvienojot PR #32, publicēt publisko; fiziskie testi; 25.12. žurnāli un CSV nav saņemti.

**Neapvienotie moduļi** (nav 0.45.0, Codex tos neskar; [zaru tabula](DRYRAY_PLANS.md#zari-un-pr)):

| Darbs | Zars (`claude/project-thread-…`) | PR |
|---|---|---|
| Limita noteikums dokumentos | `2h2h62` | 31 |
| Trāpījumi ap mērķi | `my8vgu` | 28 |
| Vingrinājumi, dueļi, mērķu bibliotēka | `b66q7r-taktiskie` (ietver PR 29 un `daaeic`) | 29 (daļa) |
| Projektora mērķis | `rw393s` | – |
| Darbs bez interneta, nepabeigts | `mwjxn4-03f` | – |

PR 25, 26, 27 saturs jau ir PR 32 zarā. Zarus nedzēš. **Brīdinājums:** šajos zaros atkārtojas versiju numuri, un pēc dizaina maiņām tur būs saskarnes konflikti; dizaina labojumiem konfliktā ir priekšroka.

Vēlāk: 03.f, posmi 04–13 ([plāns](DRYRAY_PLANS.md)).

## 7. Codex rezultāts

### Praktiskās aprobācijas labojumi · 0.46.1

Darba zars `codex/dizaina-audits`. Vietējais programmas un testa ieraksts `4a8ed27ddd5281438bfbec0ad20efb8085d6c3cd`. Pamats ir izvietotās V0.46.0 darba zara ieraksts `27f38f2c5c2ae69ed265c6dedd2553eda4da5076` un atbilstošā PR #33 testa būve `c580cb9`. [PR #33](https://github.com/cadet-tools/DrayRay/pull/33) ir melnraksts pret nodošanas zaru. Jānis atļāvis izvietot 0.46.1 tikai testa vidē ar PR #33. Atjaunošanas zars `atjaunosana-v0.46.0` saglabāts pie `27f38f2`. Izvietojumu pārbauda pēc [PR #33 pārbaudēm](https://github.com/cadet-tools/DrayRay/pull/33/checks) un testa vides versijas. Nākamais solis ir [15 punktu aprobācija](DRYRAY_TEST_PLAN.md#v0461-aprobācija). Šis darba sadalījums ir spēkā tikai šajā posmā. Turpmāk aģentu izvēlas Jānis.

[15 punktu statuss](DRYRAY_PLANS.md#jāņa-prasību-reģistrs) · [ekrāni](DRYRAY_EKRANI.md) · [vizuālās pārbaudes](DRYRAY_TEST_PLAN.md#vizuālā-regresija) · [neatrisinātais](DRYRAY_NEATRISINATIE.md).

Izmaiņas ir failos `app/css/flow.css`, `index.html`, `src/shooter.js`, `src/course/{course,art}.js`, `src/flow/{charts,participant,scanner}.js`, `src/i18n.js`, `targets/generator.html`, versijas failos un `tests/audits/dizaina-aprobacija.cjs`. Kameru izvēle, mērījumi, rezultāti, savienojums, reģistrācija, apmācības teksti un secība saglabāti. QR makets neapstrādā attēlus un datus, privātuma tekstu izmaiņas nav vajadzīgas.

Vietējā V0.46.0 sākuma izpildē 1432 izturētas pārbaudes, 7 no 85 grupām ar kļūdām. V0.46.1 versijas un tulkojumu pārbaudes izturētas. Vizuālajā matricā 382 attēli 11 logu izmēros abās valodās, visas četras drukas lapas precīzi sakrita ar V0.46.0. Windows resursu trūkuma dēļ lokālā pilnā regresija apturēta. Papildu pārbaudei izveidots `codex/v0461-testi` ar tikai šim zaram paredzētu darbplūsmu. To nepārnest darba zarā.

[Mākoņa pārbaudē](https://github.com/cadet-tools/DrayRay/actions/runs/51993604030) ierakstam `c6a1d469212b32410d7632ac81b6e79e1bef677c` izturētas 1578 pārbaudes visās 85 grupās, vizuālā matrica un 8 aprobācijas kombinācijas (390×844, 1366×768, 320×568, 844×390 latviski un angliski). No `4a8ed27` atšķiras tikai pārbaudes darbplūsma. [99 kandidāta attēli](ekranuznemumi/audits/v0.46.1/) gaida Jāņa aprobāciju. Izmantota ierīču imitācija. Fiziskās ierīces un izdruka nav pārbaudītas.

### V0.46.0 sākotnējais audits

**0.46.0 · `codex/dizaina-audits`**. Programmas gala ieraksts [ba4b715106fe8f47c5087d9bed1282b630b7839f](https://github.com/cadet-tools/DrayRay/commit/ba4b715106fe8f47c5087d9bed1282b630b7839f). Nākamie ieraksti pievieno tikai attēlus un dokumentāciju. Pamats ir 0.45.0 nodošanas zars `83667622`. Pēc Jāņa atļaujas V0.46.0 izvietota tikai [testa vidē](https://dryray-tests.cadet-latvia.workers.dev) ar PR #33. GitHub izpildē 1578 pārbaudes izturētas, tiešsaistē pārbaudīts `c580cb9`. PR #32 un publiskā vide nav mainīti.

### Ko apskatīt

- [Skatu saraksts, sākuma atradumi un pārklājums](DRYRAY_EKRANI.md), [kopīgie stili un lietošana](DRYRAY_DIZAINS.md), [atkārtošana](DRYRAY_TEST_PLAN.md#vizuālā-regresija).
- [Pirms](ekranuznemumi/audits/pirms), [starpposma attēli un plūsmu kopsavilkumi](ekranuznemumi/audits/kandidats), [0.46.0 atlase](ekranuznemumi/audits/v0.46.0). Salīdzini vienādus failu nosaukumus. Dinamiskie skati ar imitācijas datiem ir JPG pārskatos. Attēli vēl nav apstiprināti etaloni.
- `app/css/` failos `app.css`, `dev.css`, `flow.css`, `scoreboard.css`, `shell.css` apvienoti vadīklu un atstarpju stili, sakārtoti soļu numuri, anketas, galvenes, kājenes, filtri un īso logu rezultāti. Pēc atbildes izglītības uzdevumā punktus vairs neaizsedz pogu josla. Citi programmas labojumi ir tikai numurs failos `app/src/version.js`, `app/package.json` un `app/package-lock.json`. Dati, savienojums, uztveršana, teksti un nodarbības gaita saglabāti. Satura un privātuma izmaiņas nebija vajadzīgas.
- `tests/audits/` pievienots `vizualais.cjs`, pielāgoti `lib.cjs`, `visi.cjs` un `valodas.cjs` Windows un ierobežotas atmiņas datoram. Atjaunināti AGENTS.md, README, izmaiņu žurnāls, abas instrukcijas, arhitektūra, lēmumi, dizains, ekrāni, plāns, neatrisinātie jautājumi, testu plāns, versijas un šī nodošana. Pilno sarakstu darba zarā dod `git diff --name-only 83667622 HEAD`.

### Vietējie rezultāti

- Windows, Chrome, Node 26.13.1. Pirms izmaiņām paralēlais tests apstājās atmiņas trūkuma dēļ. Secīgi 1160 pārbaudes izturētas, 28 no 85 grupām kļūdas. Daļā imitēto kameras testu atrasti tikai trīs marķieri. Diagnostikai lietots `AUDIT_CPU=1` un `AUDIT_SERIAL=1`. Sākotnējā demonstrācijā 375×553 bija nogriezta rezultātu rinda.
- Pēc galvenajiem CSS labojumiem `npm test` izturētas 1526 pārbaudes, 78 no 85 grupām. Septiņas grupas pārsniedza laiku un visas izturēja atkārtojumu ar tiem pašiem limitiem. Punkti 10, 9, 8, 5, 0. Demonstrācijā 183 pārbaudes izturētas, arī īsā logā. Pēc pēdējā izglītības skata CSS labojuma atkārtotas 13 saistītās grupas, 184 pārbaudes izturētas. Pēc versijas maiņas izpildītas versijas un vizuālās pārbaudes. Pilna funkcionālā kopa vienā reizē bez kļūdām nav apstiprināta.
- 0.46.0 vizuālajā izpildē 382 attēli, 11 logu izmēri katrā valodā. Izkārtojuma automātiskās pārbaudes izturētas. Pārbaudīta arī vietējās testa būves zīme, drukas skats un samazināts redzamais laukums. Ne katra pāreja ir apskatīta visos izmēros.
- [Attēlu ieraksts 6ae57feb89899f23eb620bb9931b8de849871efb](https://github.com/cadet-tools/DrayRay/commit/6ae57feb89899f23eb620bb9931b8de849871efb) saglabā 85 PNG. Precīzi salīdzina 77, atsevišķi apskata divus sākuma pārejas, divus testa zīmes un četrus drukas attēlus. Pirmajā atkārtojumā 76/77. Dalībnieku numuru malās atšķīrās 10 pikseļi. Atkārtoti iegūti abi varianti, elementi nav pārvietoti. Pēdējās pilnās izpildes atlasītie PNG pret pirmo 0.46.0 kopu sakrita 77/77, pret otro 76/77. Precīzais tests šo atšķirību turpina uzrādīt. Skatīt testu plānu.
- [Atlikušais](DRYRAY_NEATRISINATIE.md) ietver B06, B09 un P10 pretrunīgos dalības statusus D5. Saglabāti abu aprobāciju reģistri. Visas 247 vēsturisko failu kontrolsummas ārpus app sakrīt. Reāla kamera, telefona ekrāntastatūra, otrais monitors, pārlūka mērogošana un izdruka uz papīra vēl jāpārbauda. Kameras, dalībnieki un starpnieks imitēti. Jaunākie privātie Claude maketi nebija pieejami.

### Nākamais solis

Tikai ar jaunu Jāņa atļauju papildināt PR #33 un atjaunināt testa vidi un salīdzināt izvietoto versiju un commit ar darba zaru. Pēc praktiskas apskates reģistrēt Jāņa lēmumu, tikai tad fiksēt dizaina etalonu un atjaunošanas punktu. Agrāku zaru konfliktus reģistrēt un risināt, saglabājot apstiprināto izskatu un funkcijas.

 **Jāņa apstiprinātais commit:** _vēl nav_.

## 8. Kur turpina Claude

Šajā aprobācijā Claude izstrāde vēl nav atsākta. D11 tagad pārbauda ar M06. F11 saglabāts izvērtēšanai. D15/D16/D24 integrācija gaida Jāņa lēmumu. Mākoņa pārbaudes zaru izstrādei neizmanto.

**Turpināšanas punkts:** jaunākais commit, ko Jānis apstiprinājis pēc Codex darba (7. sadaļa). Ne `759bc00` un ne vecie zari. Visus Codex dizaina labojumus saglabā un ievēro atjaunoto [dizaina dokumentu](DRYRAY_DIZAINS.md). Līdz apstiprinājumam Claude programmu nemaina.

Pēc tam, secībā:

1. Jāņa 0.45.0 un Codex versijas aprobācijas piezīmes; B06, B09.
2. Ar Jāņa atļauju apvieno PR 32 un Codex darbu (publicēšanu izlemj Jānis).
3. 03.f no `mwjxn4-03f`.
4. Neapvienotos moduļus pa vienam, katram nākamo brīvo versiju: trāpījumi ap mērķi, vingrinājumi un mērķi, projektors.
5. 04. posms (Google konts; vajag Jāņa OAuth klientu) un tālāk pēc [plāna](DRYRAY_PLANS.md).

Claude projekta iekšējie dokumenti (tikai Jāņa claude.ai kontā, Codex tos neredz): [0.45.0 atskaite](https://claude.ai/artifact/PDoEAthTVD27smxHN2hbE6), [stāvokļa audits](https://claude.ai/artifact/1XFAWFZ2BCfnqZEgXrBUcL), [inventarizācija](https://claude.ai/artifact/UKGR287Nb3p3vFCK5z5N6g). Būtiskais no tiem ir šajā repozitorijā.

## 9. Claude turpinājums (27.12.2026., 0.47.0)

Zars `claude/project-thread-r9jpnf` no `ae790f5` (V0.46.3; atjaunošanas zars `atjaunosana-v0.46.3`). Codex dizains saglabāts. Izdarīts: F01, F02, F08, F09, F11, F15–F17, F19–F24, elpošanas poga. Jānis 27.12. atļāva izvietot testa vidē ar PR #33 (zars `codex/dizaina-audits` pārcelts uz priekšu). PR neapvieno. Nākamo darbu izvēlas Jānis no [tabulas](https://claude.ai/artifact/8D3Vu9kaVmHsVWoQUGjbKd).

0.48.0 (telefonu logs, B06, B09) ir tikai zarā `claude/project-thread-r9jpnf`; testa vidē to liek pēc jaunas Jāņa atļaujas.

0.49.0 („Turpināt” pozīcijā, pogas telefonā, milimetri) ir testa vidē (PR #33). Pārbaužu apjoms (28.12.2026.): sīks labojums ar `[sikums]` commit ziņā nonāk testa vidē bez pilnā komplekta; nopietnām izmaiņām un publiskajai videi pilnais komplekts ([AGENTS.md](../AGENTS.md)). 0.49.1 ir testa vidē. 0.49.2 (brīdinājuma poga pie neaktīvas „Uz treniņu”) ir publicēta.

Jāņa tālākais plāns (publicēšana pēc 0.48.0 aprobācijas, tad zari pa vienam): [prasību reģistrs](DRYRAY_PLANS.md#jāņa-prasību-reģistrs).
