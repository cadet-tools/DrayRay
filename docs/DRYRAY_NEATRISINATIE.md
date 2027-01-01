# Neatrisinātie jautājumi

## Jautājumi īpašniekam (01.01.2027.)

Uz šiem jautājumiem dokumentos atbildes nav. Atbildes ieraksta CONTROL lēmumos ar to pašu numuru.

| Nr. | Jautājums | Ieteikums | Ko tas aptur |
|---|---|---|---|
| L1 | Cenas, licenču veidi un termiņi, juridiskā persona | kodu un atlaižu sistēmu var būvēt bez cenām; veidi un termiņi vajadzīgi pirms paneļa pabeigšanas | 10. un 12. posma pabeigšanu |
| L24 | Vai pamatkursa astoņu nodarbību teksti der? | apskatīt testa vidē | tikai norādi „Melnraksts” |
| L35 | Vai organizāciju vietas (viena licence vairākiem vadītājiem) vajag 1.0? 01.01. lēmumos tās nav minētas; agrāk tās bija plānā ar oficiālo e-pastu, bet tagad reģistrācija ir tikai ar Google | pēc 1.0; 1.0 pietiek ar personīgo un vadītāja licenci | 10. posma apjomu |
| L36 | Vai automātiskajai mērķa atrašanai jāstrādā arī bez interneta jau 1.0? | jā, pievienojot OpenCV failu projektā (ap 10 MB); pirms tam salīdzināt ar īstu kameru | bezsaistes apjomu |
| L37 | Kur glabāt vadītāja nodarbību datus ar dalībnieku vārdiem? Tagad tie paliek vadītāja ierīcē; lēmums „dati lietotāja Google Drive” to neprecizē | atstāt ierīcē; Drive glabā paša lietotāja rezultātus | 04. posma apjomu |
| L38 | Kurš konts dara nesadalītos 1.0 darbus: trases, trāpījumi telefonā, darbs bez interneta, trāpījumu reģistrācijas kļūdas, publicēšanas sagatavošana, B-14 | pēc Studio trases Outland kontam; pārējo sadala Jāņa konts kā koordinators | šo darbu sākšanu |
| L39 | Vai Studio drīkst mainīt sagatavošanas skatu, kamēr to aprobē (scenārija atvēršana, ST10)? | jā; pēc tam atkārtot tikai skartos soļus | pirmo Studio darbu |

**Vajag īpašnieka darbību, ne lēmumu:** izveidot Google OAuth klientu ([soļi](DRYRAY_ARCHITECTURE.md#google-cloud-projekts-jāņa-soļi)); praktiskā aprobācija CONTROL; pārbaudes ar IR aprīkojumu. Pirms pārdošanas: domēns dryray.lv, repozitorija privātums, juridiskā pārbaude, arī par bērnu kontiem.

## Atvērtais 01.01.2027.

Šī sadaļa ir noteicošā; zemāk esošās atzīmes „zarā” un „testa vidē” par vecākām versijām ir vēsturiskas.

- Testa vidē 0.82.0 gaida Jāņa aprobāciju ([CONTROL](https://dryray-control.cadet-latvia.workers.dev)).
- Vadības lapas pogas slikti uztvēra īstu lāzeru (Jānis 31.12., 0.77.0; B-11): labojums testa vidē ar 0.81.0, pārbaudīts tikai ar imitāciju.
- Rokas aizsardzība vadības lapai nedarbojas līdz galam (Jānis 31.12., 0.81.0, īsta kamera; B-13, labojums testa vidē ar 0.82.0). „Roka nospiež pogas.” Imitācijā viens pirksts, kas gaišāks par pelēko pogu, to nospiež apmēram pusē mēģinājumu; visa roka nenospiež. Iespējamais cēlonis: `DOT_CELLS` (`controlSheet.js`) skatās tikai izmaiņas laukumu, bet pirksta gals (2–6 šūnas) ir tikpat mazs kā lāzera punkts (1–17), tāpēc ar mazāku robežu vien nepietiek. Visa roka tuvu kamerai (Jāņa gadījums) imitācijā nospieda 11 no 288 reizēm, kad vismaz divi kodi palika redzami, un 0 no 288, kad roka šķērsoja visu lapu: lēmumu pieņem pirmajā kadrā, kad redzama tikai rokas mala (9–37 šūnas); vajag citu pazīmi, piemēram, krāsu vai formu. Ar īstu kameru nav apstiprināts. Aizsardzību atstāj, kā ir; testēs vairāk, un uztveršanu maina tikai ar Jāņa vārdu. **Jāņa lēmums 31.12.:** poga nostrādā ar diviem lāzera trāpījumiem, un to parāda lietotājam. Testa vidē ar 0.82.0, pārbaudīts ar imitāciju; atliek pārbaude ar īstu kameru. Mērījumi: [HANDOFF arhīvs](arhivs/HANDOFF_vesture_lidz_0.82.md).
- Brīdinājumu kartītes 0.81.0: vienkrāsainu attēlu bez malām (tukša siena) sauc par aizsegtu kameru; labojums testa vidē ar 0.82.0, gaida aprobāciju.
- Balss klausīšanās (0.82.0) mērīta ar īstu cilvēku angļu vārdu ierakstiem un imitētu attālumu, pārlūkā pārbaudīta ar mākslīgu balsi; vajag pārbaudi ar cilvēku, īstu mikrofonu un šautuves troksni. Skaļā fonā vārdu var nesadzirdēt; ļoti līdzīgu vārdu („Uguns”) var sajaukt.
- Ielādes laikā tiešsaistē redzams nepareizs teksts par START_WINDOWS.bat (Jānis 01.01., B-14): „tas notiek kad neielādē un tur ir nepareizs info”. `app/index.html` `#boot`. Nav labots; priekšlikums: vispirms „Ielādē…”, pēc brīža „Pārlādē lapu”, START_WINDOWS.bat tikai vietējā adresē.
- Programmā vēl rakstīts „3 izmēģinājumi”; pēc 01.01. lēmuma tie ir 2. Labo kopā ar 04. un 10. posmu ([vietas](nodosana/PARALELA_IZSTRADE.md#3-sākumpunkti)).
- Pilnais pārbaužu komplekts GitHub uz precīzā 0.82.0 commit nav izturēts; obligāts pirms publicēšanas ([stāvoklis](HANDOFF.md#pārbaužu-stāvoklis)).
- K19: viltus trāpījumu filtrs nesalīdzina ar stūra koda vietu; labo 11. posmā.
- Ceļvedis: 0.74.1 labojumi testa vidē gaida aprobāciju; „Jaunums” atzīme un 2. soļa pārskatīšana vēl nav.
- 0.72.0 vingrinājumi nodarbībā: dalībnieka telefona vēsturē ir šāvieni bez vingrinājuma noteikumu iznākuma (uzvarētājs, ieskaitīts); rezultātu tablo skaita punktus arī vingrinājumos, kur vērtē laiku; vingrinājuma laikā šāvienus nevar labot.
- Ierobežojumi 0.71.0: kopīgo kameru skaits sagatavošanā ir 1–4 (vēl kameras pievieno dalībnieka logā); iestatījumu slīdņi un auto kalibrācija darbojas tikai uz galvenā veida kamerām; duelīšu vārdus vēsturē nesaglabā; rezultātu tablo ir bez dalījuma pa mērķiem.
- Nepabeigts: [F01–F10](uzdevumi/14_rezimi_un_8_pozicijas.md), [Studio ST01–ST16](uzdevumi/07_studio.md), trāpījumu saglabāšana telefonā, darbs bez interneta (03.f).
- Ar īstu aprīkojumu nav pārbaudīts: global shutter kamera ar IR lāzeru, vairākas īstas kameras, projektors, drukātās lapas un vadības lapas.
- 8 pozīcijām jānoskaidro kameru koplietošanas un datora noslodzes faktiskie ierobežojumi.

**Stāvoklis 28.12.2026.:** 0.47.0–0.49.2 ir publicēts (0.49.2). Zemāk esošās atzīmes „zarā”, „testa vidē” un „gaida aprobāciju” par šīm versijām ir vēsturiskas. Publicēšana nav fiziska pārbaude.

## V0.49.0 · piezīmes pēc 0.48.0 (2026-12-28)

„Turpināt”, pogu rinda telefonā un milimetri ir zarā, pārbaudīti tikai ar imitāciju un gaida Jāņa aprobāciju. Milimetri ir precīzi tikai lapai, kas drukāta 100% mērogā.

## V0.48.0 · B06 un B09 (2026-12-27)

B06 un B09 ir izdarīti zarā, pārbaudīti tikai ar imitāciju un **gaida Jāņa aprobāciju**. Jānis vēl var mainīt, vai sērijas laikā neieskaitīta šāviena vietā drīkst šaut vēlreiz (tagad drīkst). Individuālā treniņa skatā neieskaitīšanas pogas nav. Zemāk esošie vecākie ieraksti par B06 un B09 ir vēsturiski. QR skeneri un savienojumus Jānis ar īstām ierīcēm apstiprināja 0.47.0 testa vidē.

## V0.47.0 · Claude funkcionālie punkti (2026-12-27)

F01, F02, F08, F09, F11, F15, F16, F17, F19–F24 un elpošanas poga „Šaut” ir izdarīti zarā `claude/project-thread-r9jpnf` un pārbaudīti tikai ar imitāciju. **Gaida Jāņa aprobāciju** testa vidē (PR #33). Zemāk F punktu teksti ir sākotnējie. Zināms mazs trūkums jau kopš 0.46.3: pēc mēlītes uzdevuma izpildes rezultāta rinda 320 px platā un 844×390 ekrānā iziet dažus pikseļus ārpus.

## V0.46.3 aprobācija

Pārbaudīt M11 reālā iPhone pārlūkā ar divu pirkstu žestu. M12 pārbaudīt abās valodās.

## V0.46.2 · Apmācība

D11 vecā SVG kustība aizstāta ar divu posmu izgaismojumu. Vecās deformācijas labojums vairs nav vajadzīgs. Pārbaudīt M06. D15/D16/D24 integrācija, B06, B09 un pārējie atliktie darbi saglabāti.

## V0.46.0 aprobācija — 14 Claude funkcionālie uzdevumi

Jāņa 26.12.2026. novērojumi V0.46.0 testa vidē, divās ziņās ar ekrānuzņēmumiem. Šis ir pilnais atsevišķais funkcionālais saraksts, kas papildina 15 dizaina punktus D03–D25 [prasību reģistrā](DRYRAY_PLANS.md#jāņa-prasību-reģistrs). F numuri ir no kopīgā 25 punktu saraksta, nevis jauna numerācija. F11, F15, F16 un F24 ir kopīgi ar dizaina daļu; vizuāls labojums nenoslēdz funkcionālo uzdevumu. Visi 14 punkti paliek **atvērti**, līdz Jānis apstiprina izpildi. Zem katra punkta ir sākotnējā ziņa vārds vārdā, ieskaitot rakstības kļūdas. Saīsinātais virsraksts neaizstāj oriģinālo prasību.

**V0.46.1 aprobācija pārtraukta, nav apstiprināta.** Jāņa jaunākā ziņa: „aprobāciju neturpinu jo jau pamācībā ir dizaina defekti”. Konkrēto jauno defektu saraksts vēl nav saņemts. Iepriekšējo 15 dizaina punktu statusu nemaina uz apstiprinātu. Claude izstrāde vēl nav atsākta. Šis darba sadalījums ir tikai pašreizējam posmam; nākamos uzdevumus un aģentus izvēlas Jānis.

### F01 — Sēriju un piegājienu iestatījumi

> nevar mainīt sērijas un piegājienus pie pozīcijas sadalas

Atvērts. Dokumentētais iepriekšējais izlozes ierobežojums nav uzskatāms par Jāņa apstiprinātu risinājumu. Saistīts ar vadītāja iestatījumu saglabāšanu un V0.44.0 atkārtotajiem novērojumiem.

### F02 — Kameru mērķu dublēšanās (telefons un dators)

> telefona kamera un datora kamera abas uzvver vienu mērķi un tas jāmaina manuāli jābūt automātiskai pārbaudei kurš mērķis paņemts un to neņem cita kamera

Atvērts. Saistīts ar F19, F20 un F23; atsevišķi saglabā novērotos gadījumus, nevis aizvieto tos ar vienu saīsinātu punktu.

### F08 — Komandas „Pie mērķiem!” trūkstošais skaidrojums

> pie mērķiem komandai vispār nav skaidrojums tur jābūt skaidrojumam (doties pie saviem mērķiem norādītajā kārtībā piemēram gar labo malu pie mērķiem visi dalībnieki iet gar šautuves malu līdz mērķa līnijai, taisni pie mērķiem dalībnieks iet taisni pa šautuvi sava mērķa virzienā)

Atvērts. D07 izmainīts tikai izkārtojums, komandai nepieciešamais saturs nav pabeigts.

### F09 — Sagatavošanās / izejas līnijas komandas skaidrojums

> komandai uz sagatavošanās līniju solos marš arī nav skaidrojuma tur jābūt ka dalībnieks no starta līnijas dodas uz sagatavošanās līniju dublējot komandu. sagatavošanās līniju sauc arī par izejas līniju tātad vajag sagatavošanās / izejas līnija.

Atvērts. Saistīts ar D07. Saglabāts arī Jāņa prasītais nosaukums.

### F11 — Interaktīvās pamācības kustības problēma

> mēlītes nospiediena interaktīvā dala ir loti slikta tur nav veidots vienota dizaina risinājums bet paņemta skices dizains pie tam viņa darbojas pilnīgi nepareizi jo pēlīte stiepjas nevis kustas normāli un vispār uz otru pusi obligāti pārstrādāt!

Atvērts. V0.46.1 mainījis vizuālo daļu, ne kustības loģiku. Saistītās sākotnējās prasības: B03 un [V0.44.0 8. punkts (ar oriģinālo formulējumu)](uzdevumi/03_aprobacija_2026-12-26.md#sākotnējie-formulējumi-vārds-vārdā). D06, D10 un D11 dizains vēl nav apstiprināts.

### F15 — Pievienošanās nodarbībai

> sākumekrānā jāsakārto man ir kods un valodas pogu izvietojums šobrīd viņi ir vienā rindā bet vajag atdalīt un nolikt man ir kods zem valodas izveles man ir kods jāmaina uz pievienoties nodarbībai un jāiestrādā ne tikai īsā koda lauks bet arī qr skenēšana 

Atvērts funkcionālajā daļā. Saistīts ar D15 un F16. Īsais kods ir esoša funkcija; V0.46.1 QR priekšskatījums vēl neskenē.

### F16 — Vienotais QR skeneris visā rīkā

> qr skenēšanas logu ar animāciju ņemt no routemaster tur ir labs pilnekrāna dizains skenerim ar animētu līniju šim projektam gribu to pašu un lai animētā līnija ir sarkana un ar tādu kā plūstošu sekojošu ēnu kas līnijai iet līdzi ja līnija iet uz augšu tad ēna ir lejā un seko līnijai ja līnija iet uz leju tad ēna ir augšā un seko līnijai šādu skeneri vajag visā rīkā kā rutemaster

Atvērts funkcionālajā daļā. D16 ir tikai makets; saglabā prasības tvērumu „visā rīkā”, ne tikai sākuma un noslēguma skatā. Vizuālā daļa gaida aprobāciju.

### F17 — Savienojuma atjaunošana datorā un telefonā

> poga atjaunot savienojumu nedarbojas un tāda nav telefonam

Atvērts, atkārtots novērojums (saistīts ar A15). Atsevišķi saglabā abus gadījumus: esošā poga nedarbojas un telefonā tās nav.

### F19 — Viena kamera, vairāki dalībnieki

> kad lieto vienu kameru arī nav automātiska mērķa paņemšana katram dalībniekam savs

Atvērts. Atsevišķs gadījums no F02, neuzskatīt par jau pārbaudītu.

### F20 — Dublēta mērķa un rezultātu datu problēma

>  rodas gadījumi ka katram dalībniekam ir viens un tas pats mērķis vajag ieviest drošības pārbaudes lai tā nenotiktu pie nevienas lietotāja darbības un automātiski to novērstu ja tas parādas kameras skatā 

Atvērts. Jāņa ekrānuzņēmumi parāda vienādus rezultātus diviem dalībniekiem. Tā ir arī rezultātu datu integritātes problēma. Saistīts ar F02, F19, F23 un B12.

### F21 — Paziņojumu logs

> paziņojuma logs neaizveras ja uzspiež ārpus tā vajag lai aizveras

Atvērts. D03 sakārto pārklāšanos, bet neaizstāj šo uzvedības prasību.

### F22 — Dalībnieka statuss pirms pozīcijas apstiprināšanas

> dalībnieks nav ieņēmis pozīciju un viņam jau nāk ziņojumi par mrķi viņš vēl nevar būt piesaistīts pozīcijai kamēr neapstiprina ar esmu pozīcijā

Atvērts. Šī jaunākā prasība precizē V0.44.0 10., 18. un 27. punktu: iepriekšējais apraksts par paziņojumiem ceļā uz pozīciju nav automātiski uzskatāms par apstiprinātu.

### F23 — Manuālās izvēles konflikts

> pieliku arī attēlu kas tieši un nepārprotami parāda ka mērķis viens abiem dalībniekiem ieviest arī manuālas pārslēkšanas drošību ka aizņemts mērķis nav pieejams citam šāvējam

Atvērts. Saglabāts kā atsevišķs manuālās izvēles gadījums, saistīts ar F02, F19 un F20.

### F24 — QR skeneris pēc dalības beigām

> kad dalība pabeigta arī jābūt pogai uz qr skeneri nevis tikai īsias kods

Atvērts funkcionālajā daļā. D24 pievienots priekšskatījums, ne darbojošs skeneris; saistīts ar F15 un F16.

### Nodošanas un aprobācijas nosacījumi

- Oriģinālie 34 un 29 punktu reģistri paliek nemainīti, ieskaitot atkārtotās prasības, B06 un B09, un to sākotnējos statusus.
- F01–F24 augstāk uzskaitītie 14 punkti nav uzskatāmi par realizētiem tikai tāpēc, ka dokumentēti. Saglabā arī Codex D punktus, kuri vēl jāaprobē.
- V0.44.0 1. punkts nenosaka četru papildlauku limitu; esošo dokumentēto limitu neuzskatīt par Jāņa lēmumu. V0.44.0 24. punktā prasīts neierobežots telefonu skaits ar nosaukumiem; praktiskās ierīču iespējas un pakalpojumu robežas nošķirt no mākslīga programmas limita.
- Nekādu jaunu programmas izmaiņu, izvietošanas vai PR apvienošanas šajā dokumentācijas papildinājumā. Nākamo darba posmu nosaka Jānis pēc aprobācijas. Dokumentu ieraksts pats par sevi nav atļauja sākt izstrādi.

## V0.46.0 praktiskā aprobācija

- D11. Pievienotajos 15. un 16. attēlos mēlītes forma izstiepjas, pārvietojas pretēji zīmētajām kontūrām un šķērso skavu. `course.js` pašreiz lieto `skewX`. Slīdņa virziens un kustības attēlojums jāsalīdzina ar apstiprināto mācību saturu. 0.46.1 ir mainīts zīmējums un izkārtojums. Kustības loģiku, virzienu un reakcijas nosacījumus pārņem Claude tikai pēc Jāņa atļaujas.
- D15, D16, D24. QR priekšskatījums nedekodē kodus, neprasa kameru un nepievieno dalībnieku. Integrāciju veic atsevišķi.
- Atsevišķi funkcionālie novērojumi no piemēriem jāizvērtē ārpus dizaina darba. Vienāda mērķa piešķiršana vairākām kamerām, savienojuma atjaunošana, dalībnieka statuss pirms vietas apstiprināšanas, izlozes ierobežojumi un paziņojuma aizvēršana nav pārveidoti. B06 un B09 statuss saglabāts.

Viens saraksts visam, kas atlikts vai gaida Jāni. Posmos 0.14.0–0.17.0 K1–K6 un aprīkojuma jautājumi nav risināti.

**Fiziskā simulatora gatavība nav apstiprināta**, kamēr nav veikta aprobācija ar īstu kameru, mērķi un lāzeru. Izglītības režīms no tā nav atkarīgs, bet arī tas vēl nav izmēģināts ar īstu tāfeli vai skolēniem.

Vēlāko darbu atvērtie punkti (2026-12-26): [aprobācijas reģistrs](uzdevumi/03_aprobacija_2026-12-25.md) un [plāna sadaļa „Zari un PR”](DRYRAY_PLANS.md#zari-un-pr). Atsevišķos zaros ir arī savi šī saraksta papildinājumi (trāpījumi ap mērķi, vingrinājumi, mērķi, projektors), kas šeit nonāks ar apvienošanu.

## Atvērtais pēc 0.45.0 (2026-12-26)

- **B06** kļūdaina trāpījuma pārvaldība: nav labots, vajag Jāņa aprakstu.
- **B09** atskaņošana dalībniekam un vadītājam atšķiras: nav labots, vajag piemēru.
- 29 un pārējie 34 punkti gaida Jāņa aprobāciju ar īstām ierīcēm ([reģistrs](uzdevumi/03_aprobacija_2026-12-26.md)).
- Zināmās dizaina problēmas D1–D7: [dizaina dokuments](DRYRAY_DIZAINS.md).

## Stāvoklis pēc 0.23.1 (2026-12-24)

Jānis datorā un telefonā saskarni atzina par pieņemamu. Tā **nav** fiziskā simulatora apstiprināšana.

**Vēl neapstiprinātās fiziskās pārbaudes**

- Viltus šāvienu aizsargs (0.23.0) ar telefonu rokā un uz statīva; vai nepazūd īsti šāvieni.
- Sarkanais lāzers uz pelēkā un baltā (0.21.6).
- Auto kalibrācija un mērķa pārkalibrēšana (0.21.4–0.21.5) ar abām kamerām.
- ELP global shutter kamera ar IR profilu; vairāki mērķi vienā kamerā īstā telpā.
- Testi F1–F14 ([testu plāns](DRYRAY_TEST_PLAN.md)) un izglītības režīms ar īstām ierīcēm.

**Atlikušās nepilnības**

- 2026-12-24 (bezmaksas plānā) testa vide sasniedza dienas limitu; patēriņa avots nav noskaidrots. Ar maksas plānu tas vairs neaptur, bet vērts apskatīt panelī ([Cloudflare vides](DRYRAY_CLOUDFLARE.md)).

- K1, K2, K3, K5, K6 (11. posms).
- Trāpījumi tālu no mērķa netiek uztverti.
- Vēsture ir tikai vienā ierīcē (CSV eksports ir; importa un sinhronizācijas nav). Ietilpību ierobežo pārlūka krātuve (parasti tūkstošiem sēriju). Brīvā trenēšanās netiek saglabāta.
- Dalībnieku vārdi pārlūkā nav šifrēti; termiņa iestatījums, eksports un atbildības teksts lietošanas noteikumos vēl jāizveido (L3, L4).

## Zonu lapu vingrinājumi (0.37.0)

- Ar izdrukātām lapām un īstu lāzeru nav pārbaudīts (arī mazās zonas: sektoru dubultā un trīskāršā josla).
- Kura lapa ir kameras skatā, programma atpazīst kopš 0.79.0 (B-12); pārbaudīts ar imitāciju un vienu ekrānuzņēmumu, ne ar īstu kameru, IR kameru vai stipri slīpu lapu. Ja attēls ir neskaidrs, sākt ļauj.
- Telefona rezultātu spogulis rāda gredzenu mērķi arī zonu lapas sērijai.

## Vingrinājumi un dueļi (0.32.0)

- Ar īstu lāzeru nav pārbaudīts neviens jaunais veids. Dzinējs pirmās 200 ms pēc sērijas sākuma šāvienu neskaita.
- Vadītāja nodarbībā vingrinājumi ir no 0.72.0 (pārbaudīti ar imitāciju); ar vairākām kamerām vienam dalībniekam tie nav pārbaudīti.
- Ieskaites slieksnis, laika limiti un priekšlaicīga šāviena noteikums ir izstrādes izvēles ([lēmumi](DRYRAY_DECISIONS.md)); gaida Jāņa vērtējumu praksē.
## Projektora mērķis (0.34.0)

Ar īstu aprīkojumu nav pārbaudīts. Jānoskaidro: vai sarkanais punkts ir redzams projicētā un monitora attēlā; vai DLP projektora krāsu mirgošana netraucē; cik lielai jābūt telpas gaismai. Vēl nav: rezultātu saglabāšana vēsturē, rezultāti dalībnieka telefonā, citi mērķu veidi.

## Fiziskais aprīkojums

Uz šiem jautājumiem var atbildēt tikai Jānis vai pārbaude ar īstu aprīkojumu.

| Nr. | Jautājums | Kāpēc vajag |
|---|---|---|
| A1 | Kāds ir precīzs ELP kameras modelis? | Kodā minēts OV9281, bet tas nav apstiprināts |
| A2 | Kāds lāzers (krāsa, viļņa garums, klase) lietots ar katru kameru? | IR profils veidots 780 nm, un drošībai jāzina klase |
| A3 | Kāds bija attālums un apgaismojums? | Testiem F5–F8 vajag salīdzināmus apstākļus |
| A4 | Vai kamera ļauj iestatīt ekspozīciju? | Bez tās IR profils tagad neieskaita punktus (K2) |
| A5 | Vai kāda kamera dod spoguļattēlu? | No tā atkarīgs, vai vajag spoguļošanu |

Zināms pēc Jāņa vārdiem: ELP global shutter kamera trāpījumus reģistrēja, bet parasta web kamera reģistrēja tikai sarkano lāzeru.

Fiziskie testi F1–F14 ([testu plāns](DRYRAY_TEST_PLAN.md)) **vēl nav veikti**. Arī skārienvadība un ekrāna lasītājs vēl nav pārbaudīti ar īstu telefonu, tāfeli vai lietotāju.

**Jāņa praktiskā pārbaude testa vidē (0.21.0, 2026-12-23) nav izturēta:** mirgoja pirms BOOT, kameras video bija melns, nevarēja izvēlēties kameru. Labojumi ir 0.21.1 un jāpārbauda atkārtoti ([saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 7. sadaļa). Melnā video cēlonis nav zināms: vajag kameras modeli, vai tā rāda attēlu Windows „Kamera” programmā, un vai melns attēls paliek pēc 0.21.1.

**Pēc pārbaudes ar web kameru (0.21.1, 2026-12-23; [saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 8. sadaļa).** P4, P5 (K4) un P10 labots 0.21.4 un jāpārbauda ar īstu kameru. Atvērts:

**Pēc telefona pārbaudes (0.21.4, 2026-12-24; [saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 10. sadaļa).** Ar īstu telefonu jāpārbauda 0.21.5. Atklāts: telefonu turot rokā, uztveršana nav droša (vajag statīvu vai atbalstu); iPhone neļauj fiksēt ekspozīciju; sarkanais filtrs neietekmē galveno (starpības) detektoru (K6).

**Uztveršana uz gaiša fona (0.21.6, izmēģinājums).** Cēlonis (no koda, ar telefonu nav apstiprināts): spilgtumam uz papīra maz rezerves, un iPhone neļauj fiksēt ekspozīciju; programmatūras ekspozīcijas slīdnis telefonā rezervi vēl samazina. Jāpārbauda ar īstu lāzeru: vai pelēkajā un baltajā uztver, un vai nerodas viltus šāvieni. Atcelšana: slēdzis vai `redBoost: false`.

**Trāpījumi ap mērķi (0.32.0, [plāns](DRYRAY_PLANS.md)).** Ar īstu lāzeru un kameru nav pārbaudīts. Zināmie ierobežojumi: web kamerai sarkanā režīmā ārpus mērķa jāredz sarkanums (punkts, kas kamerā izskatās tīri balts, tur netiek ieskaitīts); liela kustība vai mirgojošas gaismas var dot viltus šāvienus vai paaugstināt slieksni; neizmantots mērķis vai cita šāvēja mērķis, kas vēl nav noteikts, savu pusi nedala.

| Nr. | Kas | Piezīme |
|---|---|---|
| V5 | Brīvā trenēšanās bez punktiem vēsturē netiek saglabāta | Ja vajag arī to, jāpasaka |
| P11 | Lāzera ceļš pirms šāviena | Dzinējā jāglabā īsa punktu vēsture; ar impulsa lāzeru ceļa nav |
| P12 | Mērķa kustība sērijā var tikt ieskaitīta kā šāviens | Novērots imitācijā gan ar lēcienu, gan ar lēnu kustību. Apiet: pirms pārvietošanas „Pauze” |
| P13 | Šāvienu animācijas nav grupas (vadītāja) skatā | Plānā nav ierakstīta; dabiska vieta ir [09. posms](uzdevumi/09_vaditajs.md). Gaida Jāni |

**Telefona loma:** vai telefonā vadītāja vidi slēpt, kamēr nav [03. posma](uzdevumi/03_savienojums.md) savienojuma? Ieteikums: jā. Gaida Jāni.

## Trāpījumu reģistrācija (K1–K6)

Atrastas ar imitētu kameru. Sīkāk [auditā](DRYRAY_AUDIT.md), labo [posmā 11](uzdevumi/11_testesana.md).

| Nr. | Problēma | Kā tas izskatās lietotājam |
|---|---|---|
| K1 | Nekustīgs gaišs laukums bloķē trāpījumus | Logs rāda „Lāzers noķerts”, bet šāvieni netiek ieskaitīti |
| K2 | IR profils bez manuālas ekspozīcijas neieskaita punktus | Brīdinājums par ekspozīciju un 0 šāvienu |
| K3 | Punkta vieta nobīdās uz augšu un pa kreisi | Līdz 6 mm nobīde lielam punktam |
| ~~K4~~ | Auto kalibrācija lietoja nepareizu fona vērtību. **Labots 0.21.4**, jāpārbauda ar īstu kameru | – |
| K5 | Liels gaišs laukums tiek ieskaitīts | Viltus šāviens; „Gaišā zona” un „Lielākais punkts” to nenovērš |
| K6 | Krāsu filtrs neietekmē galveno detektoru | Ar izvēli „Sarkans” ieskaita arī zaļu punktu |
| K19 | Viltus trāpījumu filtrs nesalīdzina ar koda vietu: `shooter.js` `_falseHit` lasa `.u/.v`, bet `markerModelCorners` dod `{x, y}` (atrasts 31.12.2026., nav labots, jo maina uztveršanu) | Pārbaudes „redzama tikai daļa kodu” un „gaisma uz paša koda” nekad nenostrādā; kameras kustības sākumā iespējams viltus šāviens |
| K17 | Lāzers mērķī pauzes laikā vai pirms sērijas tiek iemācīts kā fona troksnis (atrasts 0.19.0 pārbaudē, bija arī 0.18.0) | Pēc „Turpināt” dažas sekundes var neieskaitīt šāvienus uz gaišā papīra |

**K17: aizsardzību saglabā (īpašnieks 31.12.2026.).** Piesardzība pēc kustības vai gaismas maiņas ir ieviesta ar nolūku, „lai nebūtu viltus šāvienu un maska rāda kur nevar trāpīt”. 11. posmā to nenoņem un sliekšņa griestus bez viņa vārda neliek; vērtē tikai gadījumu, kad par troksni iemācās pašu lāzeru.

K1 atkārtojās arī 0.15.0 ekrānuzņēmumu gatavošanā: divi mērķi, katrs ap 30% no kadra platuma, un neviens no pieciem imitētajiem šāvieniem netika ieskaitīts. Tas pats skats ar nedaudz mazākiem mērķiem strādā. Publiskajā demonstrācijā K1 un K2 apiet ar maigāku imitēto attēlu un imitētu ekspozīcijas vadību; programmā tie nav laboti.

Lai saskarne nemaldinātu, K5 un K6 izvēles ir cilnē „Papildu” ar piezīmi, ka tās neietekmē galveno detektoru. Kad kļūdas izlabos, piezīme (`set.backupHint`) jānoņem.

## Lēmumi

| Nr. | Jautājums |
|---|---|
| L1 | Vai Jāņa datora mapē ir kaut kas, kā nav arhīvā? |
| L2 | Atbildēts: atvērtā licence pagaidām nav, visas tiesības aizsargātas. Pirms pārdošanas vajag komerciālos lietošanas noteikumus ([licences](DRYRAY_LICENCES.md)) |
| L3 | Atbildēts: tekstā nosaukums ir DRYRAY (DR), logotipu rakstība paliek nemainīta |
| L4 | Atbildēts: balss komandas ieviestas 0.80.0, spoguļošana 0.55.1; kustīgie mērķi pēc 1.0 ([izvērtējums](DRYRAY_FUNKCIJAS.md)). Latviešu balss ir atkarīga no ierīces |
| L5 | Vai OpenCV.js iekļaut projektā, lai automātiskā noteikšana strādā bez interneta? Ieteikums: jā, pēc salīdzinājuma ar īstu kameru ([izvērtējums](DRYRAY_BEZSAISTE.md)) |
| L6 | Logotipu autors apstiprināts: Jānis Eglis. Atlicis: SVG Repo bultiņas un Doppio One fonta licence; programmā tos nelieto ([licences](DRYRAY_LICENCES.md)) |
| L7 | Izglītības režīms: vecums, ierīces, rezultātu glabāšana ([jautājumi I-1 līdz I-3](DRYRAY_IZGLITIBA.md)). Zīmols atbildēts |
| L9 | Atbildēts: pieslēgšanās ar Google. Vajag Jāņa izveidotu OAuth klientu ([soļi](DRYRAY_ARCHITECTURE.md), 9. sadaļa); pēc tam jāpārbauda īsta pieslēgšanās, arī iPhone Safari |
| L10 | [Piekļuves līmeņi](arhivs/DRYRAY_PIEKLUVE.md), cenas un licences veids |
| L11 | Saziņa: cadet.latvia@gmail.com. Vēl vajag: juridiskā persona (datu pārzinis un autortiesību īpašnieks), rekvizīti, juridiskā pārbaude |
| L12 | Vai izglītības sadaļu (`#/izglitiba`) vēlāk izņemt pavisam? |
| L13 | Nozares izpētes materiāli un RouteMaster, RouteCheck, E-VAM dokumentācija repozitorijā nav. Vai tos pievienot? |
| L8 | Kura interaktīvā tāfele un pārlūks būs pirmajā izmēģinājumā? No tā atkarīgs, ko pārbaudīt vispirms |
| L14 | Testa vidē ar īstu kameru pirmā pārbaude nav izturēta (skat. augstāk); lāzeru tajā vēl nevarēja pārbaudīt. Repozitoriju pagaidām neprivatizē (Jānis, 2026-12-23) |
| L15 | Repozitorija privatizēšana: Jānis, pēc [pārbaužu saraksta](DRYRAY_CLOUDFLARE.md) |
| L16 | Grupas analīzes sliekšņi un iemeslu secība (0.39.0) izvēlēti bez īstiem šaušanas datiem; jāpārbauda praksē ar vadītāju |

## 26.12.2026 · V0.45.0 dizaina audits

- D5 atkārtoti redzams. P10 pēc nodarbības pabeigšanas līdzās “Nodarbība pabeigta” paliek “Dalība — Pieteikta”. [Imitētas nodarbības attēli](ekranuznemumi/audits/kandidats/dalibnieks.jpg). Jāpārbauda statusa nozīme, to nedrīkst maskēt ar CSS. Loģika un teksts nav mainīti.
- Sākuma komplektā ar Windows Chrome imitētā kamera atsevišķos scenārijos atrada trīs no četriem kodiem. Ar AUDIT_CPU=1 punktu tests izturēts. Tas neapstiprina fiziskās kameras darbību.
- B06 un B09 paliek atlikti. Neviena 25.12. vai 26.12. prasība ar vizuālu labojumu nav apstiprināta.

## Mērķu bibliotēka (0.36.0)

- Siluetu, sektoru, desmit apļu un figūru zonu punktus programma vēl neskaita; dati ir `app/src/targets/catalog.js`.
- Drukātas lapas un vadības lapa ar īstu kameru un lāzeru nav pārbaudītas.
- Imitētā pārbaudē kods 20 (1. mērķa augšējais labais) dažos izmēros nenolasās vienā kadrā; tāpat bija ar līdzšinējo lapu.
- `app/tools/generate_target.py` un `app/targets/*.png` rāda veco lapas izskatu.

