# DRYRAY darba nodošana

**Jauns aģents vai izstrādātājs sāk šeit: [SAKT_SEIT.md](SAKT_SEIT.md).** Šis fails rāda tikai pašreizējo stāvokli.

**Viss, kas notiek ar DRYRAY: [PROGRESS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/PROGRESS.md)** (teksta versija).

**Kas šobrīd notiek ar DRYRAY** (plāns pa posmiem, progress, idejas, gaidāmie lēmumi), mašīnlasāmi: [progress/data.json](https://raw.githubusercontent.com/cadet-tools/DrayRay/claude/project-thread-v2vjrk/progress/data.json). Lasīšanas un atjaunošanas kārtība: [progress/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/README.md). Cilvēkam to rāda testa vides lapa `#/izstrades-progress-un-plans`. Kamēr lapa nav `main`, abi faili ir zarā `claude/project-thread-v2vjrk`.

Lapa ir projekta vadības centrs: paralēlie darbi, rinda uz testa vidi, aprobācija, kļūdu reģistrs, versiju vēsture, atjaunošanas punkti un gaidāmie lēmumi. Pirms darba pārņemšanas tur redzams, kurš aģents ko dara un kurā zarā; apstājoties (arī limita dēļ) pieraksta, no kuras vietas turpināt.

**DRYRAY CONTROL 1.6.1** ([control/README.md](../control/README.md)): izvietots 31.12., aprobācijas glabātuve `cadet-tools/dryray-aprobacija` pieslēgta. Jāņa atzīmes pirms darba nolasa no turienes (`aprobacija/<versija>.json`; `checks` un komentāri bez vērtējuma `notes`) un izvērtēto atzīmē ar `seen`.

**Stāvoklis 31.12.2026.** Pārņemšanas pārbaude un audits: [STATUSS](nodosana/STATUSS.md).

| Kas | Vērtība |
|---|---|
| `main` un publiskā vide | 0.49.3: 0.49.2 funkcijas ar īstu kameru (Jānis 28.12.) |
| Testa vide | **0.81.0**, zars `claude/project-thread-r9jpnf` commit `ca97540`, izvietota 31.12. 06:48 un pārbaudīta dzīvajā adresē (būve `5633b9e`), [PR 34](https://github.com/cadet-tools/DrayRay/pull/34) (melnraksts), gaida Jāņa aprobāciju. Kopīgā versija ar Jāņa vārdu „es gaidu ar visiem labojkumiem versiju” (31.12.): pilns rezultāts pēc katra vingrinājuma (B-10), vadības lapas pogas, lodziņš, uzraksti un atskaite (B-11), katram vingrinājumam savs mērķis (B-12), kameras un mērķa brīdinājumu kartītes, redzami rokturi (06-23), balss komandas un klausīšanās (K-10). Pilnais komplekts uz `ca97540`: 167 no 167 grupām, 3113 pārbaudes ar imitāciju ([darbs](https://github.com/cadet-tools/DrayRay/actions/runs/52899544208)); izvietošana aktīvas 0.77.0 aprobācijas laikā ar Jāņa vārdu „maini versiju”. Iepriekšējā: 0.77.0, commit `b6ce0a1` |
| Aprobācijas soļi par jauno | AP-134 līdz AP-149; jāatkārto AP-54, AP-125, AP-128 un AP-139. Pamatkursa teksti ir melnraksts (CONTROL L24) |
| Ceļā uz testa vidi | 0.81.1, `80873aa`, Jāņa vārds saņemts: [izvietošanas stāvoklis](#0811-turpināt-no-šejienes-3112-1150) |
| Jauktie vingrinājumi Studio | 0.82.0, zars `claude/project-thread-heaw0a`; uzbūvēts, nav testa vidē: [stāvoklis un nākamais solis](uzdevumi/15_jauktie_vingrinajumi.md) |
| Nākamie plāna darbi | zars `claude/project-thread-wquo68`: [secība](DRYRAY_PLANS.md#paralēlā-izstrāde-kopš-31122026) |
| Studio | scenāriju bibliotēka (ST 1. solis) ir testa vidē kopš 0.71.0 |
| Aprobācijas režīms | P16–P25 integrētais aprobācijas režīms (CONTROL K-19), zars `claude/project-thread-fyarxz`; [makets](makets/aprobacijas-rezims/README.md); **testa vidē kopš 31.12.**; gaida īpašnieka praktisko pārbaudi (AP-133). Zaru konsolidācija (K-20) pabeigta 31.12.: [rezultāts](nodosana/ZARI.md#konsolidācija-k-20-rezultāts-31122026) |
| Citi darbi | F01–F10 ([uzdevums](uzdevumi/14_rezimi_un_8_pozicijas.md)) nodošana un aprobācija; [Studio ST01–ST16](uzdevumi/07_studio.md); ceļveža 2. solis (pārējās tēmas) pēc Jāņa pārbaudes |
| Vēlāk | trāpījumu īsa saglabāšana telefonā; darbs bez interneta (`mwjxn4-03f`) |
| Aprobācija | tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev); atsevišķus dokumentus neveido |
| Pārbaudes | viss jaunais pārbaudīts tikai ar imitāciju |
| Atjaunošanas punkti | [SAKT_SEIT 8.](SAKT_SEIT.md#8-iepriekšējas-versijas-atjaunošana) |

Versijas testa vidē nonāk secīgi vienā zarā; pirms push uz PR 34 saskaņo ar citiem aktīvajiem darbiem (CONTROL „Paralēlie darbi”). Visi zari un PR: [plāns](DRYRAY_PLANS.md#zari-un-pr). Noteikumi: [AGENTS.md](../AGENTS.md).

## 0.81.1: turpināt no šejienes (31.12. 11:50)

Testa vidē ir **0.81.0** (`ca97540`), publiski 0.49.3. **0.81.1 ir pabeigta; Jāņa vārds testa videi saņemts 31.12. 14:46 („kad ieliec slēdzi tad liec iekšā 81 testa vidē”), izvietošana notiek.**

Visi zari ir apvienoti: `zsey8e` (brīdinājumi, „Nav īstais mērķis”), `umzq6v` (vadības lapa visos vingrinājumos, divi trāpījumi), `tdnnrq` (pazuduša mērķa meklēšana), `phb69s` (lapas veida kods, nākamais drukas numurs).

**Pārbaudes (tikai imitācija):** pilnais komplekts uz `fdfb006`: 176 no 178 grupām; `bridinajumi atskirt` un `apkart` gaidīja agrāko uzvedību (Jānis lūdza brīvu lapu ņemt pašam un „Netvert” pietuvināt katru mērķi), pārbaudes pielāgotas un izturētas. Pēc tam salabots tikai pazudušā papildu mērķa paraksts (`camGrid.js`), skartās grupas izturētas. Ekrāni apskatīti datorā un telefona izmērā.

**Izvietošana (31.12. 15:12):** `80873aa` ir iesūtīts `claude/project-thread-r9jpnf` 15:01; GitHub darbs [Saskarnes testi 52969242469](https://github.com/cadet-tools/DrayRay/actions/runs/52969242469) laiž pilno komplektu (ap 35 min) un pēc tam pats izvieto testa vidi. Tas turpinās neatkarīgi no aģenta limita. Kamēr darbs iet, `r9jpnf` neko nesūta.

**Kā pārbaudīt:** (a) darbs ir zaļš; (b) testa vides kājenē ir v0.81.1; (c) mapē `tests/audits`: `TEST_PHRASE="$DRYRAY_TEST_PHRASE" node ../../cloudflare/smoke.cjs https://dryray-tests.cadet-latvia.workers.dev $(gh api repos/cadet-tools/drayray/pulls/34 -q .merge_commit_sha)`.

**Ja neiztur:** testa vidē paliek 0.81.0, nekas nav bojāts. Ja apturēja aprobācijas aizsardzība (panelī saglabāts pēdējās 30 min), to neapiet, bet pēc 30 min palaid neizdevušos daļu vēlreiz (`gh api -X POST repos/cadet-tools/drayray/actions/runs/52969242469/rerun-failed-jobs`). Ja krita pārbaude, atrod grupu žurnālā, atkārto to lokāli, salabo zarā `wquo68` un iesūti `r9jpnf` no jauna (Jāņa vārds par 0.81.1 ir spēkā).

**Pēc izvietošanas:** CONTROL soļi AP-150 līdz AP-155 (teksti zemāk šajā failā), atkārtot AP-143, AP-145, AP-148 un AP-149; 06-25 un B-13 uz „gaida aprobāciju”; `registri.py`; šī faila tabula; PR 34 apraksts; ziņa Jānim. Jaunas mērķu lapas tad var drukāt no testa vides, vecās der.

**Pēc 0.81.1:** 0.81.2 ir gatava zarā `claude/project-thread-umzq6v` `84e1e62` (vadības lapa iekrāsota arī lielajā skatā; uzraksti un līnijas pielāgojas lapas izmēram; 06-26). Apvienot `wquo68` tikai pēc 0.81.1 izvietošanas; vajag pilno komplektu un jaunu Jāņa vārdu testa videi.

Tāpat pēc 0.81.1: jauktie vingrinājumi Studio (0.82.0, 07-13), zars `claude/project-thread-heaw0a` `705cd1a`; ekrāni vēl jāapskata, pilnais komplekts nav laists ([apraksts](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-heaw0a/docs/uzdevumi/15_jauktie_vingrinajumi.md)).

**0.81.2 (zars `claude/project-thread-umzq6v`, virs 0.81.1 `30766c2`; nav testa vidē):** vadības lapa iekrāsota arī lielajā kameras skatā (`shooter.js` `_drawControlSheets`), kodu cipari, „AUGŠA”, trāpījumu punkti (`_shotDot`), kustības līnija un līniju biezums pielāgojas lapas izmēram kadrā (`_fitWidth`, `drawDetectedMarkers`). Kustības līnijas punktus papildu mērķim agrāk zīmēja pie pirmā mērķa; salabots (`digitalTarget.js`). Kods gatavs; `lapas.cjs vadiba` izturēta, skats apskatīts platā, 1366 un 390 px logā (imitācija). Izturētas arī mekle (mekle, dala, divi), bridinajumi (nepareizs, atskirt), drilli (lapas, atmina), kameras, studio, saskarne ekrani, valodas, versija; pilnais komplekts un vizuālās atsauces nav laistas. Nākamais solis: apvienot `wquo68`, pilnais komplekts, Jāņa vārds testa videi. Uztveršana nav mainīta.

**B-13 (roka nospiež vadības lapas pogas):** pēc Jāņa lēmuma poga nostrādā ar diviem trāpījumiem 3 s laikā (`controlSheet.js`, `AGAIN_MS`). Imitācijā viena rokas kustība pogu vairs nenospiež (0 no 288 tuvu kamerai, agrāk 11; pirksts 0 no 324); roku māj četras reizes pēc kārtas: 4 no 144; pirkstu uz pogas uzliek divreiz pēc kārtas: 34 no 324. Ar īstu kameru un lāzeru vēl jāpārbauda. Skaitu maina Iestatījumos, „Vadības lapas poga”: 2 (sākumā) vai 1 (`ui.controlHits`); mērījumi attiecas uz 2.

## Balss apmācība un uztveršana (nākamā versija pēc 0.81.1, zars `claude/project-thread-avn2w8`)

**Īpašnieka prasības 31.12. (15:03–15:10):** „bals apmācība jāuzlabo un jābūt iespējai ierakstīt savu balsi uz komandu lai nav tikai anglu”; „bals komandas mēdz neķert to jāpārbauda”; „mēdz neuztvert abas”; „pēc apmācības uztver bet pēctam paeeju nedaudz tālāk un netver un tur vajag ielikt indikātoru skaņas stiprumam kā tiešsaistes konferences sistēmām kad testē mikrofonu”.

**Atrasts:** kļūda atkārtota ar īstu cilvēku ierakstiem (`tests/merijumi/balss.mjs`, Google Speech Commands). 0.81.0 iemācītos vārdus uztver 55 % („go”) un 75 % („stop”) tuvu, 24 % un 32 % trīsreiz klusākus. Vārdu dzird vienmēr, bet salīdzināšana to noraida: fons no tālienes nosedz klusās skaņas, un slieksnis ir par stingru.

**Uzbūvēts (0.82.0):** kā strādā un mērījumi: [arhitektūra](DRYRAY_ARCHITECTURE.md), saturs: [CHANGELOG](../CHANGELOG.md). Vecie paraugi neder, vārdi jāiemāca no jauna.

**Nākamie soļi:** (1) īpašnieka vārds testa videi; (2) pilnais komplekts, zaru apvieno `claude/project-thread-r9jpnf`; (3) CONTROL dati: 0.82.0, prasība un aprobācijas solis (vēl NAV ierakstīts).

**Aprobācijas solis (LV):** Iestatījumi, „Balss komandas”. 1) „Pārbaudīt mikrofonu” vai „Izmēģināt”: runā no treniņa vietas, josla pārsniedz svītru. 2) „Iemācīt savus vārdus”: pasaki tos pie mikrofona un pēc atskaites no treniņa vietas. 3) Izmēģini no turienes katru vārdu desmit reizes; pieraksti, cik reižu nesaprata. 4) Treniņā ar vārdiem sāc, apturi un turpini. 5) Ieslēdz „Balss”, ieraksti „Uguni” un „Stop” savā balsī un sāc sēriju: skan tavs ieraksts, un pati programmas balss sēriju nesāk.
**EN:** Settings, Voice commands. 1) Test the microphone (or Try it): speak from the training place, the bar goes past the line. 2) Teach your words at the microphone and, after the countdown, from the training place. 3) Try each word ten times from there and note the misses. 4) In training start, stop and continue with the words. 5) Turn the voice on, record “Fire” and “Stop” in your voice and start a series: your recording is heard and it does not start a series by itself.

## Tveršanas un vadības lapu pavediens: nodošana 30.12.2026.

**Izdarīts** (viss ir `claude/project-thread-r9jpnf` un testa vidē; neiesniegtu izmaiņu nav): tveršana ap mērķi ar slēdzi katrā logā, maināmu lauku un netveramajām zonām; atskaite, kad blakus mērķi neredz, un atpakaļ; poga „Netvert ap”; lāzera krāsa dalībniekam ar savām zonām; loga tālummaiņa; vairāki mērķi vienai personai; vadības lapas (0.69.0): tveršana tās apiet, pārbīdāms lodziņš logā, universālā un atsevišķas lapas.

**Nepabeigts:** dalībnieka telefonā īslaicīgi saglabāt noķertos trāpījumus, līdz dators tos apstiprina (Jānis to prasīja; nav sākts). Iemesls: ja telefons sūta ļoti maz kadru (ap 2,5 kadri sekundē), īsi uzplaiksnījumi līdz datoram nenonāk. Bez video un bez glabāšanas serverī.

**Nākamais solis:** sagaidīt Jāņa aprobāciju DRYRAY CONTROL un labot atrasto. Pirms telefona saglabāšanas vispirms viņam īsi izskaidrot risinājumu, pēc tam mērīt pret aprakstīto gadījumu.

**Nepārbaudīts:** vadības lapas, atskaite un vēlākie labojumi pārbaudīti tikai ar imitētu kameru. Jānis 28.12. praktiski apstiprināja netveramo zonu un trāpījumus ap mērķi agrākā versijā. Vadības lapas, lodziņu un vairākas lapas viņš vēl nav aprobējis.

**Jāņa lēmumi un atvērtie jautājumi no šī pavediena:**
- Mērķa atpazīšanas slieksni un paziņojumu „Mērķis nav redzams” nemaina; atskaite seko tam pašam nosacījumam (vismaz 2 kodi).
- Sarkanajam lāzeram atsevišķas zonas pēc krāsas praktiski neder, tāpēc paliek kopējās; dažādu viļņu garumu lāzeri un kameru filtri ir nākotnei, kodam jābūt tam paplašināmam.
- Neatbildēts piedāvājums: kopīgajos iestatījumos „Ja blakus mērķi neredz” un atskaites sekundes (logā var mainīt atsevišķi). Bez viņa „jā” nebūvēt.

## Ceļveža pavediena nodošana (30.12.2026.)

Zars `claude/project-thread-9p6pwo`. Nesaglabātu darbu nav.

**Padarīts:** 0.74.0 interaktīvais ceļvedis (`app/src/tour/`, `app/css/tour.css`, tests `tests/audits/celvedis.cjs`): 13 scenāriji (telefonā 10), lauks „Ko gribi izdarīt?”, „?” poga. Testa vidē kopš 29.12. ar īpašnieka atļauju (commit `f9d6d6f`, PR 34). Aprobācijas punkti nosūtīti progresa lapas pavedienam. Paraugs: repozitorija `cadet-tools/routemaster` mape `apps/guide/`, zars `claude/project-thread-ahz3y2` (tikai lasīt).

**Nepadarīts:** „Jaunums” atzīme pēc atjauninājuma. Īpašnieks 0.74.0 ceļvedi pārbaudīja 31.12. (AP-76 „Nedarbojas”, trīs piezīmes); tās izlabotas 0.74.1 un gaida pārbaudi (AP-134, AP-135, AP-136); 0.73.0 slaidu loģiku noraidīja.

**Nākamais solis:** sagaidīt īpašnieka vērtējumu (DRYRAY CONTROL) un salabot piezīmes. Publiskajā vidē neliek bez īpašnieka vārda.

**Nav pārbaudīts:** ar īstu kameru, īstu telefonu un ekrāna lasītāju (pārbaudīts ar imitētu kameru Chrome).

**Jāzina:** pirmajā CI reizē krita `saskarne.cjs` pārbaude „dialogi | apstiprināta iziešana”, atkārtojot izgāja. Tā visticamāk nepagaida ekrāna maiņu pēc apstiprinājuma; ja krīt atkal, testā jāpievieno gaidīšana, pašu pārbaudi neatvieglojot.

## Vēsture

Agrākā nodošana (Codex audits, 0.45.0–0.49.2) ir [arhīvā](arhivs/HANDOFF_vesture_lidz_0.49.md). Versijas: [CHANGELOG](../CHANGELOG.md).

## Aprobācijas solis brīdinājumu kartītēm (0.81.1, zars `zsey8e`)

LV: Treniņā pa vienam: (1) atvieno kameru, (2) aizsedz objektīvu ar roku, (3) pavērs kameru pret tukšu, gaišu sienu, (4) izslēdz gaismu, (5) noliec cita numura lapu, (6) noliec divas lapas ar vienu numuru, (7) atver „Atmiņu” un noliec gredzenu lapu, tad aizsedz tai divus stūrus, (8) noliec pareizo lapu un pirms sākuma aizsedz divus stūrus, (9) „Precizitātē 5” izvēlies vienai personai mērķus 1 un 2, sāc sēriju un pēc kārtas noņem katru lapu. Dažu sekunžu laikā kameras attēla vietā vai uz tā parādās tieši šīs situācijas kartīte un pēc novēršanas pazūd. 7. punktā abas reizes ir „Nav īstais mērķis” ar atrasto un vajadzīgo lapu, figūru uz lapas nav un sākt nevar; 8. punktā „Mērķis ir aizsegts”; 9. punktā abiem mērķiem ir krāsojums, „AUGŠA” un kodi, un kartīte nosauc noņemtā mērķa numuru. Ar divām kamerām kartīte ir tikai tās kameras attēlā, kurai ir traucējums.
EN: In training, one at a time: (1) unplug the camera, (2) cover the lens with your hand, (3) point the camera at an empty light wall, (4) turn off the light, (5) put up a sheet with another number, (6) put up two sheets with the same number, (7) open Memory and put up the ring sheet, then cover two of its corners, (8) put up the right sheet and cover two corners before starting, (9) in Precision 5 choose targets 1 and 2 for one person, start and take each sheet away in turn. Within a few seconds the card for exactly that situation appears in or over the camera picture and disappears once fixed. In 7 both times it says “Wrong target” with the found and needed sheet, no shapes are drawn and you cannot start; in 8 it says “Target is covered”; in 9 both targets have the tint, “TOP” and the codes, and the card names the number of the removed target. With two cameras, the card is only in the picture of the camera that has the problem.

Automātiski pārbaudīts tikai ar imitētu kameru: `bridinajumi.cjs` grupas kartites, nepareizs, vairaki, atskirt, kameras.

## Aprobācijas solis vadības lapai (0.81.0)

Ieraksta `steps[]` un versijas `approvals[].checks`, kad versija ir testa vidē (modulis `studio`, prasība 06-19, vajag drukāto lapu un lāzeru: `need` P, L).

- **Ko darīt:** noliec vadības lapu kamerai redzamā vietā. 1) Iespīdini „SĀKT” ar diviem īsiem uzplaiksnījumiem; atkārto piecas reizes, starp reizēm gaidot 3 s. 2) Piecas reizes iededz lāzeru blakus lapai, uzved uz tās pašas pogas, brīdi paturi, aizved prom un atgriez. 3) Desmit reizes pavelc roku lapai priekšā, arī tuvu kamerai, lāzeru nespiežot. 4) Divas reizes trāpi „NOTĪRĪT”, kad sērija nenotiek. 5) Atver vingrinājumu „Grupēšana” un sāc to vienreiz ar pogu ekrānā, vienreiz no vadības lapas. 6) Iestatījumos pie „Vadības lapas poga” izvēlies „1 trāpījums”, trāpi „SĀKT” vienreiz un pēc tam izvēlies atpakaļ „2 trāpījumi”.
- **Kam jānotiek:** pirmajos divos punktos pēc pirmā trāpījuma lodziņā ir „VĒL 1×”, pēc otrā poga nostrādā vienu reizi (sākt un apturēt pamīšus), trešajā nekas netiek nospiests, ceturtajā rezultāts notīrās, piektajā abas reizes ir atskaite 3, 2, 1, sestajā poga nostrādā ar pirmo trāpījumu. Ja kāds spiediens pazūd, komentārā raksti, vai lodziņā tobrīd bija sarkana maska.
- **EN do:** put the control sheet in camera view. 1) Flash the START panel twice; repeat five times, 3 s apart. 2) Five times switch the laser on next to the sheet, move it onto the same panel, hold briefly, move it away and back. 3) Ten times wave a hand in front of the sheet, also close to the camera, without the laser. 4) Hit CLEAR twice while no series is running. 5) Open Grouping and start it once with the on-screen button and once from the control sheet. 6) In Settings, Control sheet panel, choose 1 hit, hit START once, then choose 2 hits again.
- **EN expect:** in 1 and 2 the box shows “1 MORE” after the first hit and the panel works once after the second (start and stop in turn), in 3 nothing is pressed, in 4 the result clears, in 5 both starts count down 3, 2, 1, in 6 the panel works on the first hit. If a press is lost, note whether the box showed the red mask.

## Aprobācijas solis mērķiem (0.81.0, zars `phb69s`)

Ieraksta CONTROL, kad versija ir testa vidē (vajag drukātas lapas un kameru).

- **Ko darīt:** 1) atver vingrinājumu sarakstu un salīdzini lapu attēlus. 2) „Atmiņa” ar lapu „Figūras un cipari”, skatos „Kamera” un „Grafiskais”. 3) „Ķīlnieks” ar savu lapu. 4) Noliec kamerai priekšā divas dažādas lapas, abas ar numuru 1, tad vienu noņem.
- **Kam jānotiek:** 1) katram vingrinājumam redzama tā lapa. 2) Visa lapa zilgani iekrāsota, trīs figūras dzeltenas līdz signālam. 3) Pēc signāla dzeltens ir tikai uzbrucējs. 4) Paziņojums par vienādo numuru, „Sākt” nav pieejams; pēc noņemšanas ir.

## Lapu kodi pa veidiem (31.12.2026.)

Zars `claude/project-thread-phb69s`, apvienots ar `wquo68`, tajā ir arī vadības lapas divi trāpījumi (B-13). Uzbūvēts; pārbaudīts tikai ar imitētu kameru; nav testa vidē un nav Jāņa apstiprināts. Kā strādā: [arhitektūra](DRYRAY_ARCHITECTURE.md).

- **Atrasts:** īpašnieka divas lapas (vecā gredzenu un jaunā figūru) abas ir mērķis 1. Numuriem 1–48 un vadības lapām savā starpā kodi nesakrīt; numuru 1–4 kodi nav mainīti kopš agrākajām versijām.
- **Kāpēc piektais kods, nevis citi stūru kodi:** 9 veidi × 8 numuri × 4 stūri = 288, bet vārdnīcā ir 250 kodi.
- **Mērījums (imitēti attēli, 36 lapas, pareizi kods / zīmējums):** labos apstākļos līdz 100 px platai lapai 36/36; roka pār 70 % zīmējuma 36/22; atspīdums 36/12; ļoti tumšs 35/25; ļoti tālu (65 px) 4/11. Nepareizu veidu nenosauca neviens. Ar īstu kameru nav mērīts.
- **Druka:** vecās lapas der, obligāti nekas nav jādrukā. Ieteicams no jauna izdrukāt lietotās mērķu lapas, bet tikai no versijas, kas ir testa vidē. Vadības lapas nav jādrukā.
- **Aprobācijas solis (LV):** Noliec blakus veco gredzenu lapu un figūru lapu, abas ar numuru 1. Atver „Precizitāti 5”: mērķis ir uz gredzeniem. Atver „Atmiņu”: mērķis ir uz figūrām. Aizsedz figūru lapu: programma nepāriet uz gredzeniem. Studio izdrukā divas lapas pa vienai: numuri ir pēc kārtas un apakšā ir piektais kods.
- **Approval step (EN):** Put the old ring sheet and the shapes sheet side by side, both number 1. Open Precision 5: the target is on the rings. Open Memory: the target is on the shapes. Cover the shapes sheet: the app does not move to the rings. In Studio print two sheets one at a time: the numbers follow each other and there is a fifth code at the bottom.
- **Pārbaude:** `node drilli.cjs <ports> viensNumurs`, `drukasNumurs`; `node mekle.cjs <ports> numurs`.
