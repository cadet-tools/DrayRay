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
| Gaida Jāņa vārdu testa videi | 0.81.1, zars `claude/project-thread-zsey8e` jaunākais commit: brīdinājumu kartīšu precizējumi un kartīte „Nav īstais mērķis”; pilnais komplekts nav laists |
| Mērķa meklēšana un maiņa (0.81.1 daļa) | zars `claude/project-thread-tdnnrq`, pamatā wquo68 `6f7615d`. **Uzbūvēts:** pazuduša mērķa meklēšana, logs „Izmantot”/„Neizmantot”, slēdzis mērķa maiņai sērijā (sākumā izslēgts), „Netvert” rūtis, derīgās lapas paņemšana ([prasības un noklusējumi](DRYRAY_PLANS.md#jāņa-prasību-reģistrs)). **Imitācijā izturēts pēc apvienošanas:** `mekle.cjs` visas 6 grupas, `valodas.cjs`, `versija`, `suite score`. **Nav izdarīts:** pilnais komplekts; ekrānuzņēmumu apskate pēc pēdējās apvienošanas; lietotāja instrukcija, `USER_GUIDE.md`, `content/guide.js`; CONTROL soļi (no AP-150); īsta kamera. **Nākamais solis:** iesaukt šo zaru wquo68, tad phb69s (lapas veida kods, dvīņu izšķiršana; tur maina `sheetWatch.js`, `camera.js`, `retarget.js` izsaukumus), laist `visi.cjs` un vienreiz jautāt Jānim par testa vidi. Atrasts defekts K18 ([neatrisinātie](DRYRAY_NEATRISINATIE.md)) |

| Gaida Jāņa vārdu testa videi | 0.81.1, kopējais zars `claude/project-thread-wquo68`; NAV izvietota. Saturs un nākamais solis: [turpināt no šejienes](#0811-turpināt-no-šejienes-3112-0747) |
| Nākamie plāna darbi | zars `claude/project-thread-wquo68`: [secība](DRYRAY_PLANS.md#paralēlā-izstrāde-kopš-31122026) |
| Studio | scenāriju bibliotēka (ST 1. solis) ir testa vidē kopš 0.71.0 |
| Aprobācijas režīms | P16–P25 integrētais aprobācijas režīms (CONTROL K-19), zars `claude/project-thread-fyarxz`; [makets](makets/aprobacijas-rezims/README.md); **testa vidē kopš 31.12.**; gaida īpašnieka praktisko pārbaudi (AP-133). Zaru konsolidācija (K-20) pabeigta 31.12.: [rezultāts](nodosana/ZARI.md#konsolidācija-k-20-rezultāts-31122026) |
| Citi darbi | F01–F10 ([uzdevums](uzdevumi/14_rezimi_un_8_pozicijas.md)) nodošana un aprobācija; [Studio ST01–ST16](uzdevumi/07_studio.md); ceļveža 2. solis (pārējās tēmas) pēc Jāņa pārbaudes |
| Vēlāk | trāpījumu īsa saglabāšana telefonā; darbs bez interneta (`mwjxn4-03f`) |
| Aprobācija | tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev); atsevišķus dokumentus neveido |
| Pārbaudes | viss jaunais pārbaudīts tikai ar imitāciju |
| Atjaunošanas punkti | [SAKT_SEIT 8.](SAKT_SEIT.md#8-iepriekšējas-versijas-atjaunošana) |

Versijas testa vidē nonāk secīgi vienā zarā; pirms push uz PR 34 saskaņo ar citiem aktīvajiem darbiem (CONTROL „Paralēlie darbi”). Visi zari un PR: [plāns](DRYRAY_PLANS.md#zari-un-pr). Noteikumi: [AGENTS.md](../AGENTS.md).

## 0.81.1: turpināt no šejienes (31.12. 07:47)

Testa vidē ir **0.81.0** (`ca97540`), publiski 0.49.3. Nākamā versija **0.81.1 nav izvietota un nav pabeigta**.

| Daļa | Zars, commit | Stāvoklis |
|---|---|---|
| Robežas līnija visā augstumā (06-23), precīzākas brīdinājumu kartītes | `claude/project-thread-wquo68` `941c017` | apvienots; pilnais komplekts 169/169 grupas (imitācija) |
| „Nav īstais mērķis” ar lodziņu „Atrasts/Vajag”; pilns zīmējums visiem personas mērķiem; attēla pogas virs attēla | `claude/project-thread-zsey8e` `04e3f88` | apvienots wquo68 `6f7615d`; izturētas skartās grupas, pilnais komplekts nav laists |
| Vadības lapa visos vingrinājumos, lodziņš līdz malai (06-25) | `claude/project-thread-umzq6v` `88689ef` | apvienots wquo68; tāpat |
| Pazudis mērķis: rāda visu attēlu un meklē citu; mērķa maiņa sērijas laikā | `claude/project-thread-tdnnrq` `e7d125b` | **nav apvienots un nav pabeigts**; konflikts `app/src/shooter.js` ar zsey8e `04e3f88` |

**Atvērts:** B-13, rokas aizsardzība vadības lapai ar īstu kameru nedarbojas līdz galam; Jānis lēma atstāt un testēt vēl. Risinājums (poga ar diviem trāpījumiem) ir sākts zarā `claude/project-thread-umzq6v`, commiti `ec30d48` un `ffcfeab`: **nepabeigts, vēl neapvienot**; derīgais stāvoklis ir `88689ef`.

**Nākamie soļi:** (1) sagaidīt vai pabeigt `tdnnrq` un apvienot to `wquo68`; (2) pilnais komplekts (`cd tests/audits && node visi.cjs`, ap 30 min) un ekrānu apskate datorā un telefona izmērā; vizuālajām atsaucēm viena dalībnieka skats mainās ar Jāņa vārdu; (3) CONTROL uzskaitē AP soļi no AP-150; (4) **vienreiz** prasīt Jāņa vārdu testa videi; (5) `wquo68` iesūtīt `claude/project-thread-r9jpnf` bez `[skip ci]` (PR 34) un pārbaudīt dzīvajā adresē. Aktīvas aprobācijas aizsardzību neapiet: Jāņa atļauja bija tikai 0.81.0.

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

- **Ko darīt:** noliec vadības lapu kamerai redzamā vietā. 1) Iespīdini „SĀKT” ar īsu uzplaiksnījumu piecas reizes, starp reizēm gaidot 3 s. 2) Piecas reizes iededz lāzeru blakus lapai, uzved uz tās pašas pogas un brīdi paturi. 3) Pāriet lapai priekšā un pamāj ar roku, lāzeru nespiežot. 4) Vienu reizi nospied „NOTĪRĪT”, kad sērija nenotiek. 5) Atver vingrinājumu „Grupēšana” un sāc to vienreiz ar pogu ekrānā, vienreiz no vadības lapas.
- **Kam jānotiek:** pirmajos divos punktos katrs spiediens nostrādā vienu reizi (sākt un apturēt pamīšus), trešajā nekas netiek nospiests, ceturtajā rezultāts notīrās, piektajā abas reizes ir atskaite 3, 2, 1. Ja kāds spiediens pazūd, komentārā raksti, vai lodziņā tobrīd bija sarkana maska.
- **EN do:** put the control sheet in camera view. 1) Flash the START panel five times, 3 s apart. 2) Five times switch the laser on next to the sheet, move it onto the same panel and hold briefly. 3) Walk past the sheet and wave a hand without the laser. 4) Press CLEAR once while no series is running. 5) Open Grouping and start it once with the on-screen button and once from the control sheet.
- **EN expect:** in 1 and 2 every press works once (start and stop in turn), in 3 nothing is pressed, in 4 the result clears, in 5 both starts count down 3, 2, 1. If a press is lost, note whether the box showed the red mask.

## Aprobācijas solis mērķiem (0.81.0, zars `phb69s`)

Ieraksta CONTROL, kad versija ir testa vidē (vajag drukātas lapas un kameru).

- **Ko darīt:** 1) atver vingrinājumu sarakstu un salīdzini lapu attēlus. 2) „Atmiņa” ar lapu „Figūras un cipari”, skatos „Kamera” un „Grafiskais”. 3) „Ķīlnieks” ar savu lapu. 4) Noliec kamerai priekšā divas dažādas lapas, abas ar numuru 1, tad vienu noņem.
- **Kam jānotiek:** 1) katram vingrinājumam redzama tā lapa. 2) Visa lapa zilgani iekrāsota, trīs figūras dzeltenas līdz signālam. 3) Pēc signāla dzeltens ir tikai uzbrucējs. 4) Paziņojums par vienādo numuru, „Sākt” nav pieejams; pēc noņemšanas ir.

## Lapu kodi pa veidiem (nepabeigts, 31.12.2026.)

Zars `claude/project-thread-phb69s`, pamats `wquo68` `6f7615d`. **Programmas kods vēl nav mainīts.** Gala versiju nodod pavedienam „Turpināt 13 posmu attīstības plānu”.

**Atrasts (0.81.0, īpašnieka attēls):** jaunā lapa „Figūras un cipari” un vecā gredzenu lapa abas ir mērķis 1 (nolasīti kodi 10, 20, 30, 40). Stūru kodi pasaka tikai numuru, ne lapas veidu; veidu nosaka pēc zīmējuma (`sheetCheck.js`). Drukājot pa vienai (`generator.html?t=…`), numurs vienmēr sākas no 1, tāpēc sakrīt. Numuriem 1–48 un vadības lapām savā starpā kodi nesakrīt. Numuru 1–4 kodi kopš agrākajām versijām nav mainīti: vecās lapas der.

**Īpašnieka lēmums:** ieviest abus labojumus; zīmējuma lasīšanai neuzticas, vēlas atšķirīgus kodus un ir gatavs drukāt jaunas lapas. Pirms drukāšanas jāpasaka, kuras.

**Kāpēc ne atsevišķi stūru kodi katram veidam:** 9 veidi × 8 pozīcijas × 4 stūri = 288, bet vārdnīcā DICT_4X4_250 ir 250 kodi, un 228 jau lietoti.

**Izvēlētais plāns (vēl nav pārbaudīts):**
1. Piektais kods lapas apakšā pa vidu, 35 mm (x 87,5–122,5; y 250–285 mm), pasaka veidu. Brīvi 22 kodi: 0, 196–199, 233–249; vajag 9. Stūru kodi nemainās. Lapas nosaukumu pārceļ augšā pie numura, kodu rindu zem jaunā koda.
2. `sheetAt(camera, Hinv)` failā `targets/sheetCheck.js`: vispirms veida kods paredzētajā vietā, zīmējums tikai vecām lapām. Lieto `sheetWatch.js` un `retarget.js`.
3. Dvīņi: kamerā no divām lapām ar vienu numuru `camera.markers` atstāj tikai derīgās kodus (grupē pēc ģeometrijas, atceras abu vietas arī sērijas laikā); `camera.doubled` paliek tikai, ja der abas vai neviena.
4. Druka piedāvā nākamo numuru 1–8 (glabā ierīcē), nevis vienmēr 1.
5. Izmērīt koda un zīmējuma uzticamību: attālums, tumsa, troksnis, slīpums, daļējs aizsegums.

**Nākamais solis:** iesaukt `claude/project-thread-tdnnrq` (`e7d125b` vai jaunāku; konflikts `app/src/shooter.js`), izvēlēties 9 kodus ar lielāko savstarpējo atšķirību, tad 1. punkts. Ar pavedienu „Atrast jaunu mērķi, kad iepriekšējais pazūd” pieteikts sadalījums: `camera.js` un `sheetWatch.js` maina šis darbs, `retarget.js` loģiku tas; apstiprinājums vēl nav saņemts.

**Līdz tam:** divas lapas ar vienu numuru nelikt vienā kadrā; jaunas lapas pagaidām nedrukāt.
