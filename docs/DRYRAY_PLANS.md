# Plāns

## V0.46.3 aprobācija

M11 un M12. Novērst lapas nobīdi pēc palielinājuma aizvēršanas un saglabāt vienāda izmēra kļūdu attēlus, neaizsedzot riņķus. [Pārbaudes](DRYRAY_TEST_PLAN.md#v0463-aprobācija).

## V0.46.2 · Apmācība

Jāņa prasības M01–M10 un iepriekšējie 15 punkti ir [praktiskās pārbaudes sarakstā](DRYRAY_TEST_PLAN.md#v0462-aprobācija). 30 attēli, 17 soļi, LV un EN. Tikai testa vide. Gaida praktisko aprobāciju.

Viens posms ir viens PR. Katrs beidzas ar versiju, ko Jānis var izmēģināt. Versijas numuru aģents palielina pēc kārtas, sākot ar 0.19.0.

## Secība un statuss

**Stāvoklis 02.01.2027.** Publiskajā vidē un `main` ir **0.49.3** (īsta kamera). Testa vidē ir **0.91.0** (kopš 02.01.; PR 34, nav apvienots; gaida Jāņa aprobāciju). Tālāk paralēli strādā divi Claude konti: Jāņa konts 04. un 10. posmu un pārējos 1.0 darbus, Outland konts 07. posmu un pēc tam trases ([plāns, dalījums un jau izdarītais](nodosana/PARALELA_IZSTRADE.md)). 1.0 apjoms paliek pilns, janvāra vidus vairs nav mērķis (L55) ([apjoms](nodosana/PLANS_1_0.md)).

Rindas ir izpildes secībā, ne numuru secībā; posmu numurus un uzdevumu failus nepārdēvē.

| Kārta | Darbs | Statuss |
|---|---|---|
| 1 | 01 [Dzinēja atdalīšana](uzdevumi/01_dzinejs.md) | 0.19.0, apvienots |
| 2 | 02 [Lietotāja ceļš, DRYRAY nosaukums, drošības animācijas](uzdevumi/02_lietotaja_cels.md) | 0.20.0 un 0.20.1, apvienots |
| 3 | Cloudflare testa un publiskā vide ([apraksts](DRYRAY_CLOUDFLARE.md)) | 0.20.2, apvienots |
| 4 | 04 pamati: konts, dati, privātums | 0.21.0, apvienots |
| 5 | 02 posma labojumi: kameras skats, saskarne, BOOT, kameras izvēle | 0.21.1–0.21.3, apvienots; posma saskarnes labojumi noslēgti (Jānis, 2026-12-24) |
| 6 | Uztveršana un telefons: auto kalibrācija, mērķa kustība, sarkanais lāzers uz gaiša fona, telefona skati | 0.21.4–0.21.7, apvienots; fiziskās pārbaudes nav pabeigtas |
| 7 | 04.a Sēriju vēsture ierīcē un šāvienu tabula (dalībnieku uzvarētājs, distance, „Pielāgojas…”) | 0.22.0–0.23.1, apvienots (arī grafiki, analīze, atskaņošana, vadītāja grupas, obligāts vārds un uzvārds) |
| 8 | Trāpījumi ap mērķi (skat. zemāk) | Testa vidē (0.69.0, ar vadības lapu apiešanu); gaida Jāņa aprobāciju; nav publicēts |
| 9 | 03 [Savienojums starp ierīcēm](uzdevumi/03_savienojums.md), arī „Savienot ar datoru”, dalībnieka telefons un QR dalībnieku anketa | 03.a–03.e, [dalībnieka vide](uzdevumi/03_dalibnieka_vide.md), [nodarbības gaita](uzdevumi/03_nodarbibas_gaita.md), rezultātu ekrāns, apmācība un aprobāciju labojumi ir publicēti (0.49.2); 03.f (darbs bez interneta) nepabeigts atsevišķā zarā, nav steidzams |
| 10 | 04 [Google konts un sinhronizācija](uzdevumi/04_google_progress.md) | Progresa līkne (04-05) 0.75.0 testa vidē (ar 0.77.0); pieslēgšanās un sinhronizācija uzbūvēta zarā `claude/project-thread-i44km8` (01.01.), Jāņa klienta ID ielikts; nav testa vidē, ar īstu Google nav pārbaudīta. **Jāņa konts** |
| 11 | 05 [Vingrinājumi un dueļi](uzdevumi/05_vingrinajumi_duelji.md) | Testa vidē (0.57.0), gaida aprobāciju; vadītāja nodarbībā 0.72.0 |
| 12 | 06 [Trases un taktiskie uzdevumi](uzdevumi/06_trases.md) | Testa vidē ar 0.86.0, pārbaudīts ar imitāciju. Savienojums bez interneta gaida 03-14. **Outland konts** |
| 13 | 07 [DRYRAY Studio](uzdevumi/07_studio.md) | Testa vidē: mērķu druka (0.60.0), vadības lapas (0.69.0), scenāriju bibliotēka (0.71.0), jauktie vingrinājumi individuāli (0.82.0), scenāriji nodarbībā, profili un jauktie vadītājam (0.83.0), izmēģināšana nodarbībā, zonu punkti un kodi 13.–48. (0.86.0); [atlikušais](uzdevumi/07_studio.md). **Outland konts** |
| 14 | 08 [Izaicinājumi un pamatkurss](uzdevumi/08_izaicinajumi_kurss.md) | 0.76.0 testa vidē (ar 0.77.0), gaida aprobāciju; nodarbību teksti ir melnraksts, sliekšņi izslēgti līdz 11. posmam |
| 15 | 09 [Vadītāja vide](uzdevumi/09_vaditajs.md) | [F01–F10](uzdevumi/14_rezimi_un_8_pozicijas.md), 1–8 pozīcijas un vingrinājumi nodarbībā testa vidē (0.70.0–0.72.0); rezultātu tabula PDF un CSV (09-03) 0.77.0 testa vidē, gaida aprobāciju; pārējais nav sākts |
| 16 | 10 [Licences un maksa](uzdevumi/10_licences.md) | Nav sākts; 2 izmēģinājumi, manuālas licences, īpašnieka panelis (01.01.2027.). **Jāņa konts** |
| 17 | 11 [Testēšana un dzinēja uzlabojumi](uzdevumi/11_testesana.md) | Nav sākts |
| 18 | 12 [Publicēšana un pārdošana](uzdevumi/12_publicesana.md) | Nav sākts |
| 19 | 13 [Sensoru mērķi](uzdevumi/13_sensori.md) | **Pēc 1.0** (Jāņa lēmums 01.01.2027.) |

**31.12.2026. · Mērķa meklēšana un maiņa.** „vajag tā kad mērķis pazūd atiet no zoom un meklē citu ja atrod un to neviens neizmanto parāda popup rīka stilā ka atrasts mērķis vai izmantot opcijas ir izmantot vai neizmantot un ja parādas jauns kas nav bijis kamerā tad to pieņem automātiski vai arī pieņem veco kas bija uztverts ja tas atkal redzams”; „varētu saglabāt iepriekšējos trāpījumus tad kāds ar motoru pagriež kameru un tad atkal jauns mērķis un to skaita ka trapijumus otrā mērķī”; „bet to ir jāieslēdz nevis tas ir automātiski vajag iestatījumos pogu ar skaidrojumu”; „kad izslēdz tvert ap mērķi vajag lai pietuvina katru mērķi”; „uzliku jaunu mērķi un to neņem kas atbilst vingrinājumam bet sēž uz vecā”. **Testa vidē** ar 0.82.0, zars `claude/project-thread-tdnnrq` (0.81.1), pārbaudīts tikai ar imitētu kameru (`tests/audits/mekle.cjs`), Jānis nav aprobējis. Aģenta izvēlētie noklusējumi (Jānis var mainīt): maiņa sērijā tikai ar ieslēgtu slēdzi un tikai tad, ja kamera tiešām pagriezta (roka mērķa priekšā to nemaina); pēc pagriešanas ap 1 s trāpījumus neskaita; sērijas laikā nejautā; noraidītu lapu otrreiz nepiedāvā; jaunu, bet vingrinājumam nederīgu lapu rāda kā „Nav īstais mērķis” un sākt neļauj; ja izvēlēti vairāki mērķi, lapas pati nemaina.

**Vēlāk · taktiskie vingrinājumi ar grozāmu kameru** (tā paša Jāņa ierosinājuma lielākā daļa, nav sākta): vingrinājumi, kas veidoti kameras pagriešanai starp mērķiem; atsevišķs rezultātu attēls un grupas izmērs katram mērķim (tagad visi trāpījumi ir vienā attēlā un grupas izmērs ir kopīgs); mērķa maiņa vadītāja nodarbībā un vingrinājumos (tagad tikai brīvajā treniņā un precizitātes sērijās). Motora vadība no programmas nav prasīta.

## Paralēlā izstrāde (kopš 31.12.2026.)

**No 01.01.2027. darbu dala divi Claude konti: [kārtība](nodosana/PARALELA_IZSTRADE.md).** Zemāk ir 31.12. izvērtējums, kurus darbus var darīt aprobācijas laikā.

Jāņa lēmums L22: plānu turpina daļās, kas nav atkarīgas no neatrisinātiem aprobācijas rezultātiem. Pārskatīts plāna secībā; izvēli veica aģents, Jānis to var mainīt.

| Punkts | Vai var darīt tagad |
|---|---|
| 02-05 šāviena ceļš līdz trāpījumam | nē: maina uztveršanas dzinēju, un ar impulsa lāzeru ceļa nav; vajag pārbaudi ar īstu aprīkojumu |
| 02-06 animācija un analīze vadītāja skatā | jau ir: atskaņošana kopš 0.21.3, „Analizēt” kopš 0.43.0, publicēts 0.49.3; uzskaitē bija palicis „plānots” |
| T-13 trāpījumu glabāšana telefonā | nē: atkarīgs no B-02 un tā soļa AP-08 ar īstu telefonu; risinājumu vispirms izskaidro Jānim |
| 03-14 darbs bez interneta | vēlāk: pēc tiešsaistes daļas (L18); 1.0 obligāts (L36) |
| 04-03, 04-04, 04-06 Google | klients ir; uzbūvēts zarā, gaida testa versiju |
| **04-05 progresa līkne** | **jā: tikai lasa saglabātās sērijas; uzbūvēts 0.75.0** |
| 06-02, 06-03 kameras un trases | 06-02 gaida aprobāciju; trases (06-03) balstās uz to pašu vairāku ierīču darbu |
| 07-01, 07-12 Studio | savietojamība ar vadītāja nodarbību izlabota 0.75.0; pārējie soļi testa vidē kopš 0.83.0, gaida aprobāciju ([Studio](uzdevumi/07_studio.md)) |
| **08-01, 08-02 izaicinājums un pamatkurss** | **jā; uzbūvēts 0.76.0**. Jānim jāapstiprina nodarbību teksti ([posms](uzdevumi/08_izaicinajumi_kurss.md)) |
| **K-10 balss komandas** | **jā: lēmums L5 ir pieņemts, uztveršanu neskar; uzbūvēts 0.80.0**, testa vidē ar 0.81.0 ([apraksts](DRYRAY_FUNKCIJAS.md#balss-komandas)) |
| **09-03 rezultātu tabula PDF un CSV** | **jā: tikai lasa saglabātās sērijas; uzbūvēts 0.77.0** ([posms](uzdevumi/09_vaditajs.md)). CSV bija jau kopš 0.24.1 |

## Piezīmes par paveikto

- **Projektora mērķis, 0.34.0 (2026-12-25, Jāņa uzdevums ārpus posmu secības):** duelis ar pagriežamām plāksnēm projektoram vai monitoram. Pārbaudīts tikai ar imitētu kameru; gaida apvienošanu un pārbaudi ar īstu projektoru.

**02. posma labojumi (versija 0.21.1; arī [Jāņa praktiskās pārbaudes atradumi](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 7. sadaļa):** atjauno [salīdzinājuma](DRYRAY_SASKARNE_SALIDZINAJUMS.md) B kategorijas funkcijas (S1–S8, S10, S13, T5, I5) un izvēli «Kamera / Grafiskais» ([produkts](DRYRAY_PRODUKTS.md) 3. sadaļa). Ieteikums: pirms 03. un 04. posma, lai fiziskos izmēģinājumus var sākt ar kameras skatu. Nevienu atšķirību neizņem no plāna bez Jāņa apstiprinājuma.

Versijā 0.21.2 tajā pašā PR salaboti saskarnes atradumi no pārbaudes ar web kameru. Uztveršanas atradumus P4, P5 (K4) un P10 pēc Jāņa lēmuma dara jau pirms 03. posma, atsevišķā PR (0.21.4). Pārējais 11. posma saturs nemainās ([neatrisinātie](DRYRAY_NEATRISINATIE.md)).

**Telefona loma (Jāņa 2026-12-23 ierosinājums):** vadītāja vadība notiek datorā, telefons ir kamera vai stacija, kas sinhronizēta ar datoru. To dara [03. posmā](uzdevumi/03_savienojums.md); tagad atsevišķu telefona vidi nebūvē. Ieteikums: telefonā atstāt individuālo treniņu un pēc 03. posma stacijas ekrānu, bet vadītāja vidi ar vairākiem šāvējiem telefonā nepiedāvāt.

**0.21.5 (2026-12-24):** Jāņa telefona pārbaudes labojumi ([saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 10. sadaļa). Jāņa lēmums: vadītāja vidi telefonā nerāda. 03. posma sarakstā iekļauta **„Savienot ar datoru”** (telefons kā kamera). Gaida pārbaudi ar īstu telefonu un datoru.

**0.21.6 (2026-12-24):** sarkanā lāzera uztveršana uz pelēkā un baltā; gaida Jāņa pārbaudi.

**0.21.7 un 0.22.0 (2026-12-24):** telefonā vairāki dalībnieki vienā skatā, ekrāni guļus, iekrāsoti trāpītie gredzeni; dalībnieku šāvienu tabula ar uzvarētāju un ātrāko trāpījumu, numurēti garāmšāvieni, „Pielāgojas…”, distances izvēle, sēriju vēsture ierīcē („Mans progress” un „Rezultāti”). Gaida Jāņa pārbaudi ar īstu aprīkojumu.

**0.23.0 (2026-12-24):** Jāņa izmēģinājuma labojumi ([saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 12. sadaļa). No 09. posma agrāk izdarītas dalībnieku grupas un rezultātu analīze vadītājam.

**Trāpījumi ap mērķi (Jāņa prasība, 2026-12-24 un 2026-12-25; 0.32.0):** jāredz, kur dalībnieks šauj, arī ārpus lapas; slēdzis „tvert / netvert”, un tverot rāda visu kameras redzamo laukumu. Izdarīts ([uzbūve](DRYRAY_ARCHITECTURE.md), pēdējā sadaļa). Pārbaudīts tikai ar imitētu kameru; vairāk fona nozīmē vairāk viltus šāvienu risku.

**Obligāts nosacījums:** pirms produktu nodod reālai lietošanai, jābūt veiktām fiziskās darbības un drošības pārbaudēm ar īstu aprīkojumu.

Posmi 01–09 ir pirmās pārdodamās versijas saturs; 10–12 to padara pārdodamu; 13 ir pēc 1.0.

**Pieņemtais risks:** īstā aprīkojuma pārbaude ir posmā 11. Ja telefons vai kamera uztvers slikti, trasēm un ātruma dueļiem var vajadzēt papildu darbu.

## Jāņa prasību reģistrs

### 01.01.2027. · 1.0 apjoms un divi Claude konti

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Sakārtot visu dokumentāciju pēc faktiskā koda; Outland izdarīto neuzdot Jāņa kontam vēlreiz; saglabāt prasības, lēmumus, aprobāciju un vēsturi | izdarīts 01.01. ([jau izdarītais](nodosana/PARALELA_IZSTRADE.md#2-jau-izdarīts-neuzdot-un-nebūvēt-vēlreiz), [pārņemšanas pārbaude](nodosana/STATUSS.md#pārņemšanas-pārbaude-01012027)) |
| Divi konti paralēli: Jāņa konts 04. un 10. posms, koordinēšana, integrācija; Outland konts 07. posms un Studio konfigurācijas abos režīmos; viena dokumentācija un viens CONTROL | spēkā ([kārtība](nodosana/PARALELA_IZSTRADE.md), L34) |
| Reģistrācija un autentifikācija tikai ar Google kontu | 04-04, testa vidē kopš 0.84.0, gaida aprobāciju (L28) |
| Studio: scenāriji atveras pareizajā sadaļā, rezultāti saistīti ar tiem, profili, aprīkojuma pārskats, iestatījumi no loga un kopīgie („sāc”, 01.01. 21:57) | testa vidē kopš 0.83.0 ([07. posms](uzdevumi/07_studio.md)) |
| Lietotāja dati glabājas viņa Google Drive | 04-04, testa vidē kopš 0.84.0, gaida aprobāciju (L29) |
| Divi bezmaksas izmēģinājumi; to dati saglabājas arī pēc beigām | 10-01 testa vidē kopš 0.85.0 (L30, L40), tekstos divi (10-05); datu saglabāšanu groza L50: bez licences vēsturi neglabā |
| Licences izsniedz manuāli; īpašnieka panelī kodi, atlaides, bezmaksas licences | 10-03 testa vidē kopš 0.85.0, savā adresē kopš 0.91.0 (L31) |
| Bezsaistes licences apliecība uz 30 dienām | 10-04 testa vidē kopš 0.85.0 (L32); trūkst atslēgu maiņas (S15) |
| Arduino un citu ārējo mērķu integrācija pēc 1.0 | 13-01 atlikts (L33) |
| Cita veida reģistrācija un automatizēta licenču pārdošana nākamajās versijās | 04-07, 10-07 atlikti (L28, L31) |
| 1.0 iespējami drīz, ap janvāra vidu, neizlaižot vajadzīgās pārbaudes | termiņš pārskatāms, apjoms ne (L55, 02.01.) |
| „Saglabāt visu iepriekš apstiprināto DRYRAY 1.0 apjomu. Prasības nesamazināt. Ja nepieciešams, pārskatīt publicēšanas termiņu, nevis produkta funkcionalitāti.” (02.01. 18:46) | spēkā (L55); [darbu secība](nodosana/PLANS_1_0.md#darbu-secība) |
| „tas notiek kad neielādē un tur ir nepareizs info” (ekrānuzņēmums: START_WINDOWS.bat teksts tiešsaistē) | B-14, labots, testa vidē ar 0.84.0, gaida aprobāciju (AP-168) |
| Neatrisinātos jautājumus uzrādīt atsevišķi | [L1, L24](DRYRAY_NEATRISINATIE.md#jautājumi-īpašniekam-01012027); L35–L39 [atbildēti](DRYRAY_DECISIONS.md#01012027-vakarā-atbildes-l35l39) |
| Katram vadītājam šobrīd sava licence | 10-01, testa vidē kopš 0.85.0 (L35); 10-06 pēc 1.0 |
| Visam jāstrādā bez interneta, arī lāzera uztveršanai | 03-15 testa vidē ar 0.84.0; 03-14 nesākts (L36) |
| Nodarbību dati sinhronizējas starp ierīcēm caur Google Drive, kā RouteMaster; veidu pēc 1.0 pārskatīs | 04-08 testa vidē ar 0.84.0, šifrēts ar atsevišķu paroli (L37, L41) |
| „vajag lai google pēctam darbojas arī uz publisko versiju” (01.01.) | 04-03: tas pats klients ar publisko adresi; darbosies ar nākamo publicēšanu, pirms tās Google konsolē „Publish app” |
| Trases Outland kontam pēc Studio, pārējo sadala Jāņa konts; Studio drīkst mainīt sagatavošanas skatu | spēkā (L38, L39) |
| Centrālā produkta datubāze ir Cloudflare D1, atbild Jāņa konts | spēkā (L40, 02.01.2027.); [D1](CLOUDFLARE_D1.md), testa vidē kopš 0.85.0 |
| Dalībnieku personas datu sinhronizācija šifrēta ar atsevišķu paroli; lietotājam paskaidrot atjaunošanas ierobežojumus (01.01. 22:31) | 04-08, testa vidē ar 0.84.0 (L41) |
| Licenču serveris, lietotāju reģistrs un produkta statistika: Cloudflare Workers + D1 esošajā 5 USD plānā, ne Google tabula vai Supabase; īpašnieka ADMIN panelis, licences, aktivizācijas kodi, lietotāju uzskaite, funkciju lietojums | [D1](CLOUDFLARE_D1.md) (L40, L42); testa vidē ar 0.85.0 |
| Beta testētāja statuss un terminēta bezmaksas licence; ADMIN izsniegšana, pagarināšana, atsaukšana, filtrs, statistika; nodalīts no administratora tiesībām un testa vides piekļuves (02.01.) | [L43](CLOUDFLARE_D1.md#beta-testētāji-l43), testa vidē ar 0.85.0 |
| Beta testētāju pārvaldība un obligātās anketas ar veidotāju, statistiku un CSV; 1.0 apjomā (02.01.) | [L44](BETA_PROGRAMMA.md), testa vidē ar 0.87.0; pārbaudīts imitēti |
| Punkti pa zonām brīvajā treniņā un mērķu kodi 13.–48. (02.01. 01:38, abi) | 07-08, 07-07, testa vidē ar 0.86.0 (L43); kodi jāpārbauda ar īstu kameru |
| „DRYRAY — pilns gatavības audits pirms 1.0 publicēšanas […] Mērķis ir pabeigt esošo produktu, nevis nepārtraukti paplašināt tā apjomu.” (02.01. 18:25) | izdarīts ([rezultāts](HANDOFF.md#gatavības-audits-pirms-10-w36-02012027-vakarā), [plāns P0–P3](nodosana/PLANS_1_0.md#noslēguma-plāns-p0p3)); 1.0 apjoms paliek pilns (L55) |
| „Prioritāte ir praktiskā aprobācija un jau konstatēto defektu novēršana, kamēr abiem izstrādes kontiem ir pieejams limits. […] Neveido jaunu aprobācijas sistēmu. Izmanto esošo CONTROL un nedublē prasības.” (02.01. 18:51) | [secība](nodosana/APROBACIJAS_PLANS.md#aprobācijas-secība) sagatavota; [sadalījums](nodosana/PARALELA_IZSTRADE.md#sadalījums-pēc-0920-priekšlikums-02012027) ir priekšlikums |
| „Bez mana atsevišķa apstiprinājuma uztveršanas sistēmu nemaini. Neatzīmē teorētiski identificētu problēmu kā praktiski apstiprinātu defektu.” (02.01. 18:54) | spēkā (L56) |
| „Jāpaliek iespējai paņemt vienkārši vingrinājumu kā tagad, nevis veidot uzdevumu ar vienu vingrinājumu, un tas skaidri jānorāda lietotājam”; uzdevums ir vairāki vingrinājumi, katrs dalībnieks savā tempā; rezultātu sadaļas tikai papildināt; vietas arī dueļos (02.01. 19:57 un 20:14) | 09-02, L60; [maketi](https://claude.ai/artifact/Rgs1z7Afd1tB8qTDMiQcSY); izstrāde vēl nav apstiprināta |
| Atskaņošana „Šāviena brīdis” un „Šāviena laika josla”, telefonā pogas lejā un zema kājene; ceļš līdz šāvienam nākotnē ar atsevišķu sensoru, „līdz 1.0 tas netiek ieviests” (02.01. 20:42) | 02-05, L59; izstrāde vēl nav apstiprināta |
| Arī Outland konts drīkst likt versijas testa vidē | spēkā ([kārtība](nodosana/PARALELA_IZSTRADE.md#7-zari-integrācija-un-testa-vide)) |
| „sagatavo man plānu ko darīs jāņa konts un ko tu tagad” | izdarīts 01.01. ([plāns pa soļiem](nodosana/PARALELA_IZSTRADE.md#3-plāns-pa-soļiem)) |

### 30.12.2026. · pārņemšana

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Dokumentāciju un nodošanu neveidot tikai vienam (Outland) kontam: projektu jāspēj pārņemt jebkuram autorizētam AI, kontam, Codex vai cilvēkam, arī Jāņa kontam atpakaļ pēc limita; viena prasību, lēmumu, zaru, aprobācijas un defektu uzskaite | ierakstīts [AGENTS.md](../AGENTS.md) un [SAKT_SEIT](SAKT_SEIT.md) |
| P14 neatkarīgo pārņemšanas pārbaudi var veikt jebkurš autorizēts jauns izstrādātājs | izdarīts 30.12. no Outland konta, arī dzīvā testa vide un CONTROL ([STATUSS](nodosana/STATUSS.md)) |
| Turpmākajos darba pavedienos lietot atsevišķo mākoņvidi „DRYRAY”; pārbaudīt mainīgo, neatklājot vērtību (30.12.) | [pierakstīts](SAKT_SEIT.md#mākoņvide); pārbaude jaunajā vidē vēl nav veikta |
| Izvietojumus turpmāk pārbaudīt arī tiešsaistē (30.12.) | spēkā ([AGENTS.md](../AGENTS.md#vides), [kā](SAKT_SEIT.md#pārbaude-tiešsaistē)) |
| Novērst audita nepilnības A01–A09, neveidojot paralēlu reģistru; aprobācijas skaitļus nemainīt bez pamatojuma; 9 prasības un 4 soļus nesummēt | [STATUSS](nodosana/STATUSS.md) |
| P16–P25: integrētais aprobācijas režīms testa vidē (slēdzis īpašniekam, ceļvedis pa soļiem, notikumu un kļūdu fiksēšana, komentāri un defekti, progress, sinhronizācija ar CONTROL, vēsture pa versijām). Vispirms makets datoram un telefonam. Publisko versiju nemainīt; jaunu glabāšanu vai pakalpojumu vispirms saskaņot | Testa vidē kopš 31.12.; CONTROL K-19 |
| Pamatprogrammu nemainīt, P16–P25 nesākt (P01–P15 laikā) | ievērots |
| Dokumentu zaru `bpo023` atjaunot ar pārņemšanas un audita rezultātiem, saglabājot visu; programmu neizvietot | izdarīts 30.12. |
| 1.0 apjoms: viss 13 posmu plāns ar praktiskajām pārbaudēm; NA17–NA23, citas projektora spēles un IP kameras pēc 1.0; precizēt bezsaistes vietu | [1.0 plāns](nodosana/PLANS_1_0.md) |
| Neatkarīgas rezerves kopijas kārtība savam datoram vai ārējam diskam, bez maksas pakalpojumiem | [kārtība](SAKT_SEIT.md#rezerves-kopijas) izpildīta: Jānis 30.12.2026. plkst. 23.41 izveidoja un pārbaudīja abu repozitoriju kopijas savā Windows datorā |
| 23 defektus bez aprobācijas soļa saglabāt uzskaitē un sasaistīt P16–P25 ietvaros; nesaistītus programmas labojumus neveikt | izdarīts: soļi AP-84–AP-106 (CONTROL dati) |

### 30.12.2026. · integrētā aprobācija un konsolidācija

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Viena esošā testa vide un esošās adreses; slēdzis „Aprobācija” augšējā joslā visās galvenajās sadaļās un ierīcēs; panelis nosaka sadaļu, rāda pārbaudes un instrukciju, fiksē notikumus un kļūdas, pieņem vērtējumu, komentārus, attēlus un defektus; stāvoklis saglabājas; publiskajā saskarnē nav | testa vidē (CONTROL K-19, L20) |
| Pārskats: progress kopā, pa moduļiem un posmiem; defekti, novērstie un atkārtoti pārbaudāmie; vēsture pa versijām; viena datu uzskaite ar CONTROL | testa vidē un CONTROL 1.6.0 (K-19) |
| Aprobācijas panelis atsevišķā pārlūka logā: nesamazina DRYRAY laukumu, neko nepārklāj, nemaina dizainu; abi logi sinhroni; atkārtoti atverams, nezaudējot iesākto; ērta pārslēgšanās arī telefonā; bez jaunas vides vai paralēlas uzskaites | testa vidē, pārbaudīts ar imitāciju ([režīms](makets/aprobacijas-rezims/README.md)); K-19 |
| Pilnvērtīgs darbs ar diviem monitoriem: panelis reāllaikā saņem notikumus, atjauno soļu statusu un progresu; tehniskos rezultātus un kļūdas fiksē pats, praktisko vērtējumu prasa; reģistrēta darbība nav sekmīga pārbaude; sesiju var pārtraukt un turpināt | testa vidē, pārbaudīts ar imitāciju; divi īsti monitori jāpārbauda Jānim; K-19 |
| Visu zaru konsolidācija vienā testa versijā pēc P16–P25, neko nezaudējot un nedublējot | izdarīts 31.12.: viss gatavais ir 0.74.0 testa vidē; ārpusē tikai nepabeigtais bezsaistes darbs ([rezultāts](nodosana/ZARI.md#konsolidācija-k-20-rezultāts-31122026), K-20, L21) |
| 0.77.0 nodošana (31.12.): CONTROL versija un dati saskaņoti ar testa zaru, PR 34 teksts, integrācijas pārbaude, zaru karte un pārņemšanas dokumenti; jaunus darbus balsta uz vienoto testa zaru; vēsturiskos zarus un atjaunošanas punktus saglabā | izdarīts 31.12. ([pārbaude](nodosana/ZARI.md#0770-integrācija-31122026)) |
| Katram vingrinājumam der savi mērķi, nevis jebkurš; „Atmiņa”: pēc „Sākt” iekrāsojas konkrētas figūras, pēc laika pazūd, un jātrāpa tieši tajās (Jānis 31.12.: „tam jābūt visiem pareizi vingrinājumiem katram der savi mērķi nevis jebkurš”) | 0.79.0, zars `claude/project-thread-phb69s`, pārbaudīts ar imitāciju (B-12); testa vidē ar 0.81.0, gaida aprobāciju |
| Pēc katra vingrinājuma, visur, redzams grafiskais mērķis ar trāpījumiem, atskaņošana, analīze un pārējie rezultāti (Jānis 31.12.: „visus vingrinājumus visur tam jābūt pēc izpildes”) | uzbūvēts 0.78.0 zarā `claude/project-thread-y45ebm`, pārbaudīts ar imitāciju; testa vidē ar 0.81.0, gaida aprobāciju (B-10) |
| Studio pats saliek jauktu vingrinājumu: kurus vingrinājumus un lapas (piemēram, figūras un gredzenus) likt kopā, regulējams, punkti katrai lapai un kopā (Jānis 31.12.: „jātaisa jaukto ko var regulēt kādus salikt kopā vingrinājumus utt un tas jau uz studio”) | uzbūvēts 0.82.0 zarā `claude/project-thread-heaw0a`, pārbaudīts ar imitāciju, individuālajā vidē; testa vidē ar 0.82.0, gaida aprobāciju ([uzdevums](uzdevumi/15_jauktie_vingrinajumi.md)) |
| Izstrāde paralēli aprobācijai; atkārto tikai izmaiņu skartās pārbaudes | spēkā (L22); sākts 31.12. ar 04-05, [secība](#paralēlā-izstrāde-kopš-31122026) |
| Pakāpeniska publicēšana esošajā adresē pēc apstiprinājuma | spēkā (L23) |
| Pārbaudes: sīkiem labojumiem mērķētas, būtiskām izmaiņām, integrācijai un publicēšanai pilnās | spēkā ([AGENTS.md](../AGENTS.md)) |
| Audita papildinājums A10–A19 | [STATUSS](nodosana/STATUSS.md) |

### 28.12.2026. · publicēšana un zari

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| „Pietuvināt kameras skatu logos”: tuvinājums un loga lielums vienā pārvietojamā lodziņā, ar „Atcelt”, ritenīti un vilkšanu | 0.53.0 |
| „Vajag skaidrojumus tādus kā Dropbox, lai var saprast, kas ko dara” | 0.58.0: „?” pie izvēlēm visā rīkā; testa vidē kopš 0.61.0 |
| Vienai personai vairākas kameras taktiskiem manevriem, vadītāja un individuālajā režīmā, ar dažādiem mērķiem no bibliotēkas un vingrinājumiem | Individuāli 0.62.0, vadītājam 0.64.0 (pārbaudīts ar imitāciju); vingrinājumi pār vairākām kamerām vēl nav |
| Kameras attēla spoguļošana („ieviest”) | 0.55.1; pārbaudīts ar imitāciju |
| Tuvināšanā „nemainīt loga izmēru, mainīt skatu”, pārvietošana ar peli | 0.61.0; pārbaudīts ar imitāciju |
| Kad blakus mērķi vairs neredz, tveršanas lauks pēc 10 s atskaites paņem visu, un tāpat atpakaļ; atskaite un skaidrojums lauka vidū tikai šajā situācijā; logā slēdzis un laiks | 0.65.0 testa vidē; pārbaudīts ar imitāciju, gaida Jāņa aprobāciju |
| Kad rāda „Mērķis nav redzams”, jāsākas atskaitei un laukam jāpaplašinās (slieksnis paliek 2 stūru kodi) | 0.66.1; pārbaudīts ar imitāciju |
| Vajag iespēju iziet no tveršanas ap mērķi | 0.66.2: poga loga augšā |
| Tveršana ap mērķi apiet kontroles lapu | 0.67.1; pārbaudīts ar imitāciju |
| Kontroles lapa kā pārbīdāms lodziņš katra dalībnieka logā, visos scenārijos | 0.69.0; pārbaudīts ar imitāciju |
| Vairākas kontroles lapas: universālā un katra dalībnieka | 0.69.0; pārbaudīts ar imitāciju |
| Dalībnieka loga pogas pa visu platumu ar nosaukumiem (variants B); mērķu pogas 1–12 nelūst; platāks iestatījumu panelis un loga panelis | 0.66.0, pārbaudīts ar imitāciju |
| Mērķis nav rezervēts: neatrastu var paņemt cits logs, mērķi var pārlikt uz citu logu | 0.66.0, pārbaudīts ar imitāciju |
| Kameras veids (parastā vai global shutter) izvēlams katrai kamerai atsevišķi, abos režīmos, var kombinēt; telefona kamerai veida izvēles nav, tikai telefona piedāvātās kameras (priekšējā vai aizmugurējā; pievienotam telefonam tagad vienmēr aizmugurējā) | 0.71.0, pārbaudīts ar imitāciju; telefona kameru pārslēgšana ar īstu telefonu nav izmēģināta |
| Vadītājs var priekšlaikus noņemt dalībnieku no pozīcijas, ja viņš tālāk nepiedalās | 0.67.0, pārbaudīts ar imitāciju |
| Vienai personai var būt vairākas kameras un katrā kamerā vairāki mērķi (iespēja, ne prasība; viena kamera ar vienu mērķi paliek derīga), abos režīmos, ar atbilstošu skaidrojumu | 0.71.0, pārbaudīts ar imitāciju |
| Vadītāja skatā logu izmēra maiņas rokturi | 0.67.0, pārbaudīts ar imitāciju |
| F01–F10: individuālā un vadītāja režīma sakārtošana (29.12.); F05–F08 rezultāti pa mērķiem | F01 un plāns [dokumentā](https://claude.ai/artifact/QjLXxy77Y9NJph9yNXBPB9); F05–F08 0.70.0, pārbaudīts ar imitāciju |
| Līdz 8 vienlaicīgām dalībnieku pozīcijām (izvēle 1–8), arī Studio konfigurācijās; esošo 1–4 funkcionalitāti saglabā | Jāņa apstiprināts 29.12.; 0.71.0, pārbaudīts ar imitāciju; īsta aprīkojuma noslodze nav mērīta |
| Esošie vingrinājumi pieejami arī vadītāja nodarbībā | Jāņa lēmums 29.12.: 0.72.0; testa vidē, pārbaudīts ar imitāciju |
| Nākotnē: atšķirīgu viļņu lāzeri, lai atšķirtu šāvējus; tad arī savs netveršanas lauks katram | Nākotnē, tagad netiek darīts |
| Katram dalībniekam sava lāzera krāsa (noklusējums no iestatījumiem) un tad savs netveršanas lauks; pamats tā, lai var pievienot IR filtrus un citas kameras | 0.54.0 krāsu kamerai; monohromā IR kamera krāsu neredz; jāpārbauda ar īstiem lāzeriem |
| „Publicējam un sāksim zarus likt iekšā” | 0.49.2 publicēta; zarus liek testa vidē pa vienam, katrs gaida aprobāciju |

### 28.12.2026. · pārbaužu apjoms

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Pilnus testus veikt nopietnām lietām, ne sīkiem dizaina labojumiem un lietām, kas globāli neko nemaina | Ieviests: `[sikums]` ātrais ceļš testa vidē (`testi.yml`); publiskajai videi pilnais komplekts |

### 28.12.2026. · „Uz treniņu” bez dalībniekiem (0.49.1)

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Vadītājam jātiek treniņā bez dalībniekiem, lai noliktu vietas un kalibrētu | Darbojas jau 0.49.0: bloķēja neatzīmētie drošības punkti. Jānis pārbaudīja: „izskatās darbojas” |
| Zem neaktīvas pogas parādīt iemeslu („pieliec”) | Publicēts (0.49.2) |
| „Sakārto dizainu, to tekstu pat nevar pamanīt” | Publicēts (0.49.2): dzeltena brīdinājuma poga |

### 28.12.2026. · piezīmes pēc 0.48.0 pārbaudes (0.49.0)

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Poga „Turpināt”: vadītājs atļauj dalībniekam turpināt pozīcijā un norāda, cik vēl sērijas un piegājienus | Publicēts (0.49.2) |
| „Atskaņošanas poga un analizēt” vienā rindā; citas (piemēram, atjaunot savienojumu) pilnā platumā zem tām | Publicēts (0.49.2). Claude saprata: dalībnieka telefonā; vadītāja logs nav mainīts |
| Analīzē bez gredzeniem arī milimetri | Publicēts (0.49.2) |
| Paziņojums „Nav savienojuma ar mērķi” uz pabeigtas sērijas | Jānis: „ar to viss labi”, nemaina |

### 27.12.2026. (naktī) · tālākā secība pēc 0.48.0

Jāņa plāns. 1. solis **izpildīts** 28.12. (0.49.2); 2. solis notiek, pirmais zars ir testa vidē (PR 34):

1. Pēc veiksmīgas 0.48.0 aprobācijas to publicēt publiskajā vidē un stabilizēt kā jaunāko versiju. Pirms tam izveidot atjaunošanas punktu no `main` (tagad `d6b5bc4`, publiski 0.28.0).
2. Pēc tam atsevišķos zarus pārnest uz testa vidi pa vienam:

| Zars (bez `claude/project-thread-`) | Ko satur no Jāņa saraksta | Piezīme |
|---|---|---|
| `my8vgu` (PR 28) | trāpījumi ap mērķi | |
| `b66q7r-taktiskie` | vingrinājumi, dueļi, mērķu bibliotēka | jau satur `b66q7r` (PR 29) un `daaeic`; tos atsevišķi neapvieno |
| `rw393s` | projektora režīms (pirmā versija) | |

Secība (28.12.): `my8vgu`, tad `b66q7r-taktiskie`, tad `rw393s`. `mwjxn4-03f` (darbs bez interneta, nepabeigts) sarakstā nav. Visi trīs zari ir vecāki par Codex dizainu, tāpēc pārnešanā tas jāsaglabā.

Jānis 28.12. apstiprināja, ka mērķu bibliotēka pārnesama kopā ar pārējiem. Tā ir `b66q7r-taktiskie` (`daaeic` tur ietverts pilnībā). Ārpus 0.48.0 un Jāņa saraksta vēl ir:

| Zars | Saturs | Vai ņemt (Claude vērtējums) |
|---|---|---|
| `mwjxn4-03f` | darbs bez interneta, savienošana ar QR abos virzienos; nepabeigts | vēlāk, ja vajag darbu bez interneta; jāpabeidz |
| `mwjxn4-041` | savs nodarbības laika skaitītājs, nepabeigts | nē: laika skaitītāju Jānis lika noņemt |
| `codex/v0461-testi` | Codex 0.46.1 izolēta pārbaužu kopija | nē: aizstāta ar 0.46.3 |
| `2h2h62` (PR 31) | tikai dokumenti: limita noteikums un 25.12. prasības | pārskatīt un pārņemt tekstu, ja trūkst |

### 27.12.2026. (vakarā) · piezīmes pēc 0.47.0 pārbaudes (0.48.0)

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| QR skeneris un savienojumi | Jānis apstiprināja ar īstām ierīcēm testa vidē (0.47.0) |
| „Jālabo, ka iet ārā no kastes, kad pievieno vairāk telefonu šaurākā ekrānā” | Publicēts (0.49.2) |
| B06, kļūdaini reģistrēta trāpījuma pārvaldība | Publicēts (0.49.2). Claude izvēlējās: vadītājs neieskaita un var atjaunot; sērijas laikā var šaut vēlreiz |
| B09, atskaņošanas atšķirības dalībniekam un vadītājam | Publicēts (0.49.2). Claude saprata: šāvienu kustības atskaņošana (ne skaņa) |

### 27.12.2026. · Claude darbs pēc Codex (0.47.0)

Zars `claude/project-thread-r9jpnf`; Jānis 27.12. atļāva izvietot testa vidē ar PR #33. Jāņa lēmumi un apstiprinājumi:

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Iedarbināt QR lasītāju | Publicēts (0.49.2) |
| Mēlītes slīdnis: lēni un vienmērīgi, šāviena posmā neatlaižot līdz galam, ar paziņojumu; dizains nemainās | Publicēts (0.49.2) |
| Elpošanas „Šaut”: nepareizā vietā sarkans ar paziņojumu, viens spiediens ciklā | Publicēts (0.49.2) |
| F01–F24 funkcionālie punkti | Publicēts (0.49.2) |
| Codex apmācības sadaļa | Jānis apstiprināja |
| 03.d dalībnieka telefons: „Codex sakārtoja dizainu un funkcija arī darbojas” | Jānis apstiprināja šo daļu |
| 03.e: „anketa ir aizpildāma un sūta vadītājam” | Jānis apstiprināja tikai anketu, ne visu 03.e |
| Tabula ar visu izdarīto un palaisto garām; plāns tikai zināšanai; neko jaunu no tā nesākt bez Jāņa lēmuma | [Tabula](https://claude.ai/artifact/8D3Vu9kaVmHsVWoQUGjbKd) |
| Ceļveža sadaļu sakļaušanas poga | Jānis atsauca („to neņem vērā”) |


### V0.46.0 aprobācija — atvērtā funkcionālā daļa (14 F punkti)

Pilns saraksts ar Jāņa sākotnējiem formulējumiem un atvērtajiem statusiem: [14 Claude funkcionālie uzdevumi](DRYRAY_NEATRISINATIE.md#v0460-aprobācija--14-claude-funkcionālie-uzdevumi). F01, F02, F08, F09, F11, F15, F16, F17, F19, F20, F21, F22, F23, F24. Četri punkti (F11, F15, F16, F24) pārklājas ar D punktiem, bet funkcionālā daļa nav pabeigta. 15 D + 14 F − 4 kopīgie = 25 sākotnējie punkti.

**V0.46.1 praktiskā aprobācija pārtraukta (Jāņa ziņa 26.12.2026.)** — pamācībā ir dizaina defekti. Konkrētie jaunie novērojumi vēl jāsaņem. Codex dizains nav apstiprināts; Claude izstrāde nav atsākta. Jānis pats nosaka nākamo aģentu un darba uzdevumus.

### V0.46.0 praktiskā aprobācija · V0.46.1 labojumi

Vietējais kandidāts. D numuri pieder šai aprobācijai. Atsevišķi saglabāti [25.12. 34 punkti](uzdevumi/03_aprobacija_2026-12-25.md) un [26.12. 29 punkti](uzdevumi/03_aprobacija_2026-12-26.md). B06 un B09 paliek atvērti. Pieņemšanu veic Jānis pēc praktiskas apskates.

| Punkts | Prasība un vietējais rezultāts | Atlikušais |
|---|---|---|
| D03 | Pozīcijas paziņojumu iestatījumu atvēršanas laikā rāda virs laukiem atsevišķā rindā. Viena loga skatā tam atvēlēta vieta zem pogām. | Pārbaudīt ar dzīvu nodarbību. |
| D04 | Izvēlnē aizvēršanas krustiņš ir gaišs uz tumšas pogas, nospiežot redzama sarkanā mala. | Apskatīt arī iPhone. |
| D05 | Četru drošības likumu numurs un virsraksts ir blakus. | Aprobācija. |
| D06 | Pārzīmēta roka un precizētas ilustrāciju proporcijas, skavas un atzīmju atstarpes. | Apstiprināt ilustrāciju. |
| D07 | Visām 14 komandām kopīgs elastīgs laukums, lielāks teksts, grupēta navigācija. Secība un teksti saglabāti. | 13. un 14. komandas saturu šajā darbā nepapildina. |
| D10 | Mainot soli, atgriežas satura sākumā. Īsiem logiem pielāgots augstums. | Pārbaudīt Safari ar mainīgu joslas augstumu. |
| D11 | Saskaņots zīmējuma rāmis, leģenda, slīdnis un statusa novietojums. | Kustības loģika paliek Claude. |
| D12 | Telefonā kameras vadīklas ir modālā logā ar aizvēršanas pogu un iepriekšējām izvēlēm. | Īstas kameras pārbaude. |
| D13 | Drukas galvene un priekšskatījums pielāgojas logam. Ekrāna mērogs neietekmē A4 druku. | Papīra izdrukas pārbaude. |
| D14 | Izvēlētās vērtības vietu iezīmē vertikāla līnija abos grafiku tipos. | Datu apstrāde saglabāta. |
| D15 | Zem valodas izvēles ir „Pievienoties nodarbībai” un angļu ekvivalents. Koda skatam pievienots QR priekšskatījums. | Koda ievade paliek funkcionāla. |
| D16 | Vienots pilnekrāna skenera makets ar sarkanu kustīgu līniju un ēnu aiz tās. RouteMaster izmantots tikai atsaucei. | „Izstrādē”. Nav skenēšanas, kameras vai savienojuma integrācijas. |
| D18 | Vadītāja pozīciju režģī kartītes aizņem pieejamo platumu. Četrām pozīcijām vidējā platumā divas rindas pa divām. | Izkārtojums pārbaudīts ar 1–4 pozīcijām imitācijā. |
| D24 | Pēc dalības beigām blakus īsā koda iespējai pieejama tā pati QR priekšskatījuma poga. | Integrācija paliek Claude. |
| D25 | Dialogam „Dalībnieks bez telefona” atdalīti lauki, kļūdas teksts un pogas. | Pārbaudīt ar ekrāntastatūru. |

Darbu sadalījums ir spēkā tikai šai aprobācijai. Jānis turpmāk izvēlas aģentu katram uzdevumam. PR #33 papildināšana un testa vides nomaiņa gaida jaunu atļauju. Claude izstrāde apturēta līdz Jāņa apstiprinājumam.

### Iepriekšējais audits

**26.12.2026 · Codex dizaina audits, 0.46.0 sagatavota vietējai apskatei.** [Nodošana un pārbaudes](arhivs/HANDOFF_vesture_lidz_0.49.md#7-codex-rezultāts). No V0.45.0 nodošanas zara pārskatīt visus [skatus](DRYRAY_EKRANI.md), sakārtot tikai izkārtojumu, nostiprināt [kopīgo stilu lietošanu](DRYRAY_DIZAINS.md) un pirms izvietošanas veikt [vizuālās un funkcionālās pārbaudes](DRYRAY_TEST_PLAN.md). Saglabāt 25.12. un 26.12. reģistru numerāciju, tekstus un statusus. B06, B09 un praktiskā aprobācija paliek atvērti. Atļauts publicēt darba zarā `codex/dizaina-audits`. PR un vienīgās testa vides atjaunošanu Jānis apstiprina atsevišķi. Atjaunošanas punktu veidot tikai pēc dizaina apstiprināšanas.

Jāņa prasības vienuviet, lai nekas nepazūd. Agrākās pamatprasības (zīmols, konti, licences, trases, Studio, drošība) ir [produktā](DRYRAY_PRODUKTS.md), [lēmumos](DRYRAY_DECISIONS.md) un posmu uzdevumos. Stāvokļi pārbaudīti **2026-12-28**. PR 32 un 33 saturs ir publicēts (0.49.2); publicēšana nav fiziska pārbaude. Jaunu prasību pieraksta šeit, un stāvokli maina, kad mainās.

| Apzīmējums | Nozīme |
|---|---|
| Prasīts | pierakstīts, nav būvēts |
| Būvē | darbs sākts, vēl nav PR |
| PR n | uzbūvēts, nav apvienots; pārbaudīts tikai ar imitētu kameru |
| Testa vidē | ir testa vidē, nav apvienots; publiskajā nav |
| Publicēts | ir publiskajā vidē un `main`; pārbaudīts tikai ar imitāciju, ja nav teikts citādi |
| Uzbūvēts zarā | ir GitHub zarā bez PR; nav testa vidē |
| Apvienots | ir `main`; ja nav teikts citādi, ar īstu aprīkojumu nav pārbaudīts |
| Jānis pārbaudīja | praktiska pārbaude ar īstu ierīci; imitācija par tādu neskaitās |

**28.12.2026. · Studio sākts paralēli.** Mērķus nevis vienkārši drukā visus, bet sagatavo pēc vajadzības: izvēlas mērķi un daudzumu, katrai lapai savi stūru kodi; katru mērķi līdz 12 gabaliem. Jābūt arī pogai, kas drukā visu bibliotēku ar izvēlētu daudzumu. Studio pieeja no rīka ir atsevišķa un redzama. **Būve** (0.60.0: drukas rīks; 5.–48. komplekta uztveršana vēl nav).

**28.12.2026. · Kameras.** Vajag gan telefonus, gan USB kameras, un jāplāno IP kameras nākotnē. **Prasīts.**

**31.12.2026. · Brīdinājumi dalībnieka logā.** „jāuzlabo kad mērķi neredz to slikto uzraksta un robežas dizainu un ja neatrod kameru arī jābūt animācijai logā par neatrastu kameru un ja kamera ir aizsekta tad arī jārāda animāciju par neejošu kameru vai aizsegtu”; „animācijas pielāgo dizainam krāsas ja vajag” (ar četru kartīšu paraugu). **Testa vidē** ar 0.81.0: kartītes „Kamera nav atrasta”, „Kamera ir aizsegta”, „Mērķis nav atrasts”, „Mērķi ir vienādi” un papildus „Kamera nesūta attēlu” (`app/src/flow/viewAlert.js`). Pārbaudīts ar imitētu kameru, ne ar īstu; Jānis vēl nav aprobējis. Precizējums: „tam jābūt logos kur ir kameras atēls parasti pie attiecīgas situācijas tapēc rīkam jāspēj tās atšķirt nevis random jārāda”: **zarā** 0.81.1 (secība: kameras nav, attēls apstājies, melns, aizsegta vai tumšs, vienādi mērķi, mērķis kustas vai nav redzams). Pārbaudīts ar imitētu kameru. Droši neatšķir: tumšu telpu no vāciņa, tumšsarkanu sienu no rokas, gaišu priekšmetu objektīva priekšā no sienas. Pēc 0.81.0 izmēģinājuma ar Logi C270: „pirmais gredzenu mērķi nolasa un rāda laigan pasaka ka nav īstais tur vajadzēs animāciju kā citas un atsevišķo logu ar mērķi ko atrada”; „kad aizsedz 2 stūrus vēl rāda figūras lai gan pat mērķis nav īstais” (ar paraugu ERR_TGT_05): **zarā** 0.81.1, kartīte „Nav īstais mērķis”, lodziņš „Atrasts” un „Vajag”, figūras uz nepareizas lapas nezīmē, ar diviem aizsegtiem stūriem sākt nevar. Pārbaudīts ar imitētu kameru.

**31.12.2026. · Visi personas mērķi un attēla pogas.** „kapēc neiekrāso un neliek kodus uz mērķis 1?”; „jā” (pilns zīmējums un brīdinājumi visiem personas mērķiem); „tām pogām vispār jākārtojas gar augšu būtu kā citur vadītāju panelī”. **Testa vidē** ar 0.82.0; pārbaudīts ar imitētu kameru (`bridinajumi.cjs` grupa vairaki), Jānis vēl nav aprobējis.

**31.12.2026. · Vadības lapas pogas (B-11).** „pārbaudīt kapēc vadības lapu loti slikti uztver tieši lazera trapijumu pa lapas pogām man vairākas reizes jāspīdina lai paņemtu start stop” (0.77.0, īsts lāzers). **Testa vidē** ar 0.81.0 (0.77.1, `umzq6v`): cēloņi atkārtoti imitācijā un novērsti; ar īstu lāzeru nav pārbaudīts. Jāder gan īsam uzplaiksnījumam, gan lāzeram, kas deg, kamēr tur.

**31.12.2026. · Balss apmācība un uztveršana.** „bals apmācība jāuzlabo un jābūt iespējai ierakstīt savu balsi uz komandu lai nav tikai anglu”; „bals komandas mēdz neķert”; „mēdz neuztvert abas”; „paeeju nedaudz tālāk un netver un tur vajag ielikt indikātoru skaņas stiprumam kā tiešsaistes konferences sistēmām kad testē mikrofonu”. **Testa vidē** ar 0.82.0, pārbaudīts tikai ar imitāciju, nav testa vidē, zars `claude/project-thread-avn2w8` ([stāvoklis](HANDOFF.md)).

**31.12.2026. · Balss komandas (K-10).** „Uguni! tad nostrādā start / Stop! tad nostrādā stop / kad saka atkal uguni! pēc nepabeigtas sērijas tad nostrādā turpināt / sobrīdējo loģiku nemaini kā pogas jau darbojas”; „atstāj runāšanu kad spiež pogas ar šo pašu loģiku”. **Testa vidē** ar 0.81.0 (0.80.0, `wquo68`): programma klausās un arī pati saka „Uguni!” un „Stop!”; atpazīšana ierīcē, pārbaudīta tikai ar mākslīgu balsi.

**31.12.2026. · Vadības lapas uzraksti.** „vai vadības lapa tiek definēta arī lietotājam piemēram kautkur rāda kuru vadības lapu pielieto?”; uz priekšlikumu: „to taisīt”. **Testa vidē** ar 0.81.0 (0.80.1, `umzq6v`): lodziņā lapa un ko tā vada, norāde par otru redzamu lapu, uz drukātās lapas liels „LAPA 2” vai „VISI” (dalībnieku nedrukā, jo to var nomainīt).

**31.12.2026. · Mērķi vingrinājumos.** „Vingrinājumu sarakstā rādīt vajadzīgās lapas attēlu. jā”; „„Ķīlniekā” un „Ķīlnieka duelī” izcelt uzbrucēju. jā”; „atmiņas vingrinājumam jāiekrāso visa lapa kā visiem to dara un atsevišķi tās figūras”. **Testa vidē** ar 0.81.0; pārbaudīts ar imitētu kameru.

**31.12.2026. · Lapu kodi pa veidiem (pārbaudīts imitācijā; testa vidē ar 0.82.0).** Uz priekšlikumu „1. no divām lapām ar vienu numuru paņem derīgo; 2. drukājot piedāvā nākamo numuru”: „ievies bet vai zīmējumu lasīšana nebūs sarežģīta un neuzticama? varbūt kodus vajag pārlikt izprintēšu citas lapas”. Izvēlētais: piektais kods uz jaunām lapām, vecās der tālāk. Apraksts: [nodošana](arhivs/HANDOFF_vesture_lidz_0.82.md#lapu-kodi-pa-veidiem-31122026).

**31.12.2026. · Divas lapas ar vienu numuru.** Vispirms: „jāskatās dokumentācijā kā tas ietekmēs taktiskos uzdevumus”, pēc skaidrojuma: „ja”. Pārbaudīts: nevienam esošam vai plānotam uzdevumam (arī trasēm, 06) nevajag divas lapas ar vienu numuru vienā kamerā; vienu numuru jau tagad var turēt tikai viens dalībnieks. Katru kameru vērtē atsevišķi, tāpēc vairākas kameras var redzēt vienu lapu. **Testa vidē** ar 0.81.0.

**31.12.2026. · Sarkanā maska vadības lapai.** „viņai arī vajag to masku lai saprastu kas notiek”. **Testa vidē** ar 0.81.0 (0.80.1, `umzq6v`): maska lodziņā pēc vadības lapas sliekšņa.

**31.12.2026. · Vadības lapa visos vingrinājumos; lodziņš līdz augšai.** „man vajadzēja lai viņu visos uzdevumos pieņem”; „kontrollapas logs arī neiet līdz loga pašai augšai”. **Testa vidē** ar 0.82.0, `claude/project-thread-umzq6v`: visi 39 vingrinājumi ar trim vadības lapām pārbaudīti ar imitāciju. „Atmiņa” redzamu universālo lapu pieņēma jau 0.81.0; Jānis pieļauj, ka lapa bija aizsegta. Izņēmumu starp vingrinājumiem nav; vajag automātisko mērķa atrašanu.

**31.12.2026. · Vadības lapa lielajā skatā.** „vienkārķi viņu neiekrāso to vajag salabot … arī lielaja logā to vajag iekrāsot un vēl tie kodu cipari ir milzīgi laikam nenotiek pielāgošanās”. Arī trāpījumu punkti pēc lapas izmēra: „jā”. **Testa vidē** ar 0.82.0, `umzq6v` (0.81.2), pārbaudīts ar imitāciju.

**31.12.2026. · Rokas aizsardzība vadības lapai (B-13).** „rokas aizsardzība nedarbojas tapēc nav jēga lai darbojas ka mērķim viss uztvērējs”, pēc tam: „tad atstāj bet fiksē ka nedarbojas līdz galam veiksim testus vairāk”. Spēkā ir pēdējais: uztveršana paliek kā 0.81.0, defekts atvērts, gaida testus. Precizējums: „roka nospiež pogas”. Lēmums: „vienkārši lai 2x dabon lazeri un to arī norādam”: divi trāpījumi vienā pogā. Papildinājums: „to var mainīt iestatījumos arī uz 1 trāpījumu”, un slēdzis jāiekļauj 0.81.1, pirms to liek testa vidē („kad ieliec slēdzi tad liec iekšā 81 testa vidē”). **Testa vidē** ar 0.82.0, `umzq6v` (0.81.1), pārbaudīts ar imitāciju; sākumā 2.

**31.12.2026. · Starta atskaite no vadības lapas.** „kontroles lapai arī jābūt ar starta atskaiti ka spiežot pogu”. **Testa vidē** ar 0.81.0 (0.80.1, `umzq6v`). Izmērīts 0.77.0: sērijās lapa un poga deva vienādu atskaiti, bet pieci precizitātes vingrinājumi sākās uzreiz abos gadījumos; tagad arī tiem ir 3, 2, 1. Nejaušā signāla vingrinājumi nemainīti.

**31.12.2026. · Rokturi starp logiem.** „uzlabo rokturi tam jābūt redzmākam un ar līniju vertikāli caur roktura vidu tagad viņu vispār nevar saskatīt”. Precizējums pēc 0.81.0: „līniju visā augstumā vajag nevis tikai rokturī” (testa vidē ar 0.82.0). **Testa vidē** ar 0.81.0 (0.77.1, `umzq6v`): visi izmēra rokturi vienādi un vienmēr redzami.

**31.12.2026. · Vadības lapas lodziņš.** Lodziņš sākumā divreiz lielāks, ar rokturiem izmēra maiņai, izmēru atceras; stūru kodi (pēc kopējā slēdža) un zils laukums kā mērķiem; poga zaļa, kad var sākt, sarkana, kad var apturēt, notīrīt dzeltens: „vajag lai viss ir skaidrs nevis rāda pliku lapu bez zonām”. **Testa vidē** ar 0.81.0 (0.77.1, `umzq6v`).

**29.12.2026. · Vadības lapas un Studio.** Vadības lapa jātver un jārāda katra dalībnieka logā atsevišķā pārbīdāmā lodziņā, jādarbojas visos scenārijos; vajag universālo un vairākas lapas ar norādītu darbības apgabalu (visi vai viens dalībnieks); tveršanas laukam ap mērķi vadības lapa jāapiet. Studio visu var koriģēt, uz to tiek no dalībnieka loga (rāda tā loga iestatījumus) vai no augšējās joslas (kopīgie), ar vizualizācijām un skaidrojumiem. **PR 34** (0.69.0: lodziņš, universālā un 4 lapas ar apgabalu, Studio sadaļa „Vadības lapas”; citus loga iestatījumus Studio vēl nerāda; ar īstu aprīkojumu nav pārbaudīts).

### A. Nodarbības gaita ar dalībnieku telefoniem (2026-12-25)

Šī ir noteicošā versija, ja agrāks apraksts atšķiras. Pamatprasības un maketi: [03. uzdevums](uzdevumi/03_savienojums.md), dalībnieka vides apraksts (`docs/uzdevumi/03_dalibnieka_vide.md`) un nodarbības gaitas apraksts (`docs/uzdevumi/03_nodarbibas_gaita.md`) ir publicēti kopā ar 0.49.2. Versiju numuri reģistrā ir zaru numuri.

**Vadītāja priekšdarbi:** izveido grupu; nosaka pozīciju skaitu, piegājienus, sērijas un šāvienus sērijā (lai programma zina, kā skaitīt), citus iestatījumus pēc vajadzības. Sagatavo vietu un parāda QR anketu.

**Gaita:**

1. Dalībnieks noskenē QR, aizpilda anketu un tiek reģistrēts; vadītājam veidojas saraksts.
2. Dalībnieks iepazīstas ar drošības noteikumiem un spiež „Sapratu”.
3. Telefons rāda, ka jāgaida sava kārta, un kurš pēc kārtas viņš ir.
4. Kad kārta tuvojas, paziņo („Tu esi nākamais”); kad pienāk, parāda pozīciju, uz kuru iet.
5. Pozīcijā dalībnieks spiež „Esmu pozīcijā”; telefonā atveras šīs pozīcijas mērķis bez atkārtotas QR skenēšanas.
6. Vadītājs atļauj koplietot. Šo apstiprinājumu var ieslēgt un izslēgt.
7. Vadītājs sāk treniņu; telefonā taimeris līdz sākumam un komanda „UGUNI”. „UGUNI” ir vienlaikus visām pozīcijām; paliek arī manuāls starts katrā logā atsevišķi.
8. Dalībnieks telefonā redz savus rezultātus un trāpījumus tāpat kā vadītājs.
9. Kad vadītāja noteiktā sesija beigusies, telefons rāda „Atstāj pozīciju”; pēc „Sapratu” šajā pozīcijā sākas nākamā izlozētā dalībnieka cikls.
10. Kad dalībnieks pabeidz visu vingrinājumu kopumu, telefonā redz savu vēsturi ar animācijām, rezultātiem un grafikiem kā individuālajā vidē, un var saglabāt ierīcē vai Google kontā. Vēsture sakrājas no visām apmeklētajām nodarbībām.

**Rinda un vadītāja vadība:**

- Vietas izlozē programma; vadītājam dalībnieki nav jāsauc un vārdi nav jāraksta.
- Piegājienus uzreiz vai ar atgriešanos rindā: izvēlas vadītājs.
- Neieradušos vadītājs var pārcelt uz rindas beigām („novirzīts uz rindas beigām”) vai izslēgt („nav dalības nodarbībā”); dalībnieks redz skaidrojumu.
- Vēlāk atnākušo vai izslēgto var pievienot kā jaunu dalībnieku rindas beigās.
- Vadītājs jebkurā brīdī redz rindas secību un var to pārkārtot.
- Dalībnieku bez telefona vadītājs jebkurā brīdī pievieno ar roku.
- Vadītāja logos dalībnieki mainās atbilstoši reālajai situācijai.
- Vadītājs uzņem dalībnieku (nevis dalībnieks gaida vadītāju).

**Paziņojumi:** labajā pusē zvaniņa ikona; atverot redz ziņojumu ar pogām apstiprināt, noraidīt, atvērt visu sarakstu. Sarakstā var atzīmēt atsevišķus vai visus un apstiprināt vai noraidīt. Vadītājam jāuzzina arī tad, ja atvērts kameras skats.

**Stāvoklis:**

| Kas | Stāvoklis |
|---|---|
| Telefons kā datora kamera, arī mobilajos datos; vairāki mērķi; melnais taupīšanas ekrāns | Apvienots (0.27.0); **Jānis pārbaudīja** 2026-12-25 |
| Dalībnieka telefons ar savu mērķi (03.d) | Apvienots (0.28.0), arī publiskajā vidē; visa 03.d pārbaude nav pierakstīta |
| QR anketa un dalībnieku saraksts (03.e) | Publicēts (0.49.2); Jānis apstiprināja, ka anketa aizpildās un sūta vadītājam |
| Dalībnieka pārskats, sērijas laiks, pelēks mērķis pirms starta, „UGUNI”, pirmais šāviens tabulā augšā, pilnekrāns, ekrāns neaizmieg (arī telefonam-kamerai) | Publicēts (0.49.2) |
| Nodarbības stāvokļi, vadītāja iestatījumi un profili, izloze | Publicēts (0.49.2). Jānis izmēģināja 0.31.1: gaita **neatbilda** prasītajam; pārbūvēts |
| Gaita pēc augstāk aprakstītā (rinda, „Esmu pozīcijā”, zvaniņš, vēsture telefonā) | Publicēts (0.49.2); atsevišķa aprobācija nav pierakstīta |
| Jāņa pārbaude ar īstu telefonu (0.33.0): apaļi apļi, cita pogas animācija, izvietojums, drošības logs ar ikonām, mazāk atļauju, vēsture pa nodarbībām un atsevišķā skatā, skaņas, rezultāts pēc sērijas, atkārtota dalība un jauns QR jaunai grupai, STOP | Publicēts (0.49.2); atsevišķa aprobācija nav pierakstīta |
| Īsais kods, ja telefona kamera nestrādā | Publicēts (0.49.2) |
| Anketas QR jaunā logā ar logotipu otram ekrānam | Publicēts (0.49.2); maketu Jānis apstiprināja 2026-12-25 |
| Šaušanas kļūdu analīze rezultātā pēc sērijas dalībniekam un vadītājam, arī apmācībā | Publicēts (0.49.2) |
| Vadītāja pozīciju ekrāna dizains (Jānis: „dizains atkal nav kārtībā”) | Publicēts (0.49.2); atsevišķa aprobācija nav pierakstīta |
| Nodarbības laika skaitītāju izņemt | Publicēts (0.49.2); agrākais „savs laiks” mēģinājums saglabāts zarā `mwjxn4-041` un netiek turpināts |
| Paziņojumu loga pogas datorā vienā rindā | Publicēts (0.49.2) |
| Izvēršamas sadaļas izskatās kā pogas | Publicēts (0.49.2) |
| Vēstures saglabāšana Google kontā | Prasīts; vēlāk (04. posms, vajag Jāņa Google klientu) |
| Darbs bez interneta (03.f) | Nepabeigts, apturēts (zars `mwjxn4-03f`) |
| Trāpījumi ap mērķi: slēdzis „Tvert / Netvert”, tverot redz visu kameras laukumu | 0.50.0 testa vidē; ar īstu aprīkojumu nav pārbaudīts |
| 28.12.: tveršanas slēdzis arī katra dalībnieka loga iestatījumos; kopējais paliek | 0.51.0; pārbaudīts ar imitāciju |
| 28.12.: zonas robežas velk aiz stūru rokturīšiem, brīvā formā | 0.51.0; pārbaudīts ar imitāciju |
| 28.12.: vairāki izslēgti laukumi, pārveidojami, sarkani ar diagonālām svītrām; slēdzis katrā logā un kopējais | 0.51.0; pārbaudīts ar imitāciju |
| 28.12.: katrā logā poga „pietuvināt mērķi / pilns skats”; sākumā pelēka, ar jautājumu „ieslēgt / turpināt bez / atcelt”; izslēgtie laukumi spēkā abos skatos | 0.51.0; pārbaudīts ar imitāciju |
| 28.12.: tveršana (slēdži, zona, izslēgtie laukumi, skats) arī individuālajā treniņā | 0.51.0–0.52.0; pārbaudīts ar imitāciju |
| 28.12.: abās platformās ķeksis „vienai personai vairāki mērķi” un izmantojamo mērķu atlase | 0.52.0; pārbaudīts ar imitāciju. Sēriju izvēlas: viena visiem vai katrā mērķī |
| 28.12.: telefona kadru skaita rādītājs un īsa trāpījumu glabāšana telefonā | rādītājs 0.55.0, pārbaudīts ar imitāciju; glabāšana vēl nav sākta |

### B. Dalībnieka telefona dizains (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| Visur pilns logo un BOOT sākumā; logo vietā virsrakstus neliec | Publicēts (0.49.2) |
| Animācijas un ikonas (savienošanās, sinhronizēšana, gaidīšana u. c.), interaktīvs un moderns, bet rīka kopējo dizainu nemaina | Publicēts (0.49.2) |
| Galvenais redzams bez ritināšanas, stāvus un guļus | Publicēts (0.49.2); ne visi ekrāni pārskatīti |

### C. Mērķi un mērķu bibliotēka (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| Jauni mērķi dažādiem vingrinājumiem: silueti un citi, pēc Jāņa parauga idejas (savs zīmējums, ne kopija) | Uzbūvēts zarā (0.37.0), nav testa vidē |
| Katrs mērķis komplektā pa 4, ar DRYRAY logo | Uzbūvēts zarā (0.37.0); logo pelēks, jo sarkano kamera uztver kā lāzeru |
| Bibliotēka ar iespēju izdrukāt konkrēta vingrinājuma mērķu komplektu | Uzbūvēts zarā (0.37.0) |
| Kontroles lapas drukāšanai | Uzbūvēts zarā (0.37.0) |
| Pirms tam parādīt maketu (vispirms precizitātes mērķi) | Izpildīts |

### D. Vingrinājumi, dueļi un spēles

Sīkāk [05. uzdevumā](uzdevumi/05_vingrinajumi_duelji.md).

| Prasība | Stāvoklis |
|---|---|
| Individuālie veidi un seši dueļi | PR 29, saturs arī zarā `b66q7r-taktiskie` |
| Taktiskie vingrinājumi ar laiku un signālu (piemēram, pēc signāla trāpīt norādītajā vietā) | Uzbūvēts zarā (0.37.0) |
| Precizitātes vingrinājumi obligāti paliek | PR 29 un zars `b66q7r-taktiskie` |
| Visi ieteiktie (silueti, ķīlnieks, galva, figūras ar cipariem, punkti 1–10, sektoru disks, vadības lapa) un vēl varianti taktikai, precizitātei un spēlēm | Uzbūvēts zarā (0.37.0); vēl varianti nav apkopoti |
| Šie uzdevumi arī individuālajā profilā | Uzbūvēts zarā (0.37.0) |
| Vingrinājumi vadītāja nodarbībā | 0.72.0, pārbaudīts ar imitāciju |

| Arhitektūrā var pievienot jaunus mērķus un vingrinājumus, lai jaunas Jāņa idejas var ielikt bez konfliktiem ([prasība](DRYRAY_ARCHITECTURE.md#mērķu-un-vingrinājumu-paplašināmība)) | Izpildīts zarā `b66q7r-taktiskie` (katalogs un noteikumi atsevišķos failos) |

### E. Projektors un monitors (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| Mērķi un vingrinājumi ar digitālu animāciju uz projektora | Pirmais (duelējošais koks) uzbūvēts zarā `rw393s` un pārnests uz jaunāko dizainu (0.59.0), bez PR |
| Mērķis atveras jaunā logā; rezultātus rāda dalībniekiem | Uzbūvēts zarā `rw393s`; vēsturē un telefonā rezultātus nesaglabā |
| Ja iespējams, arī uz glancēta monitora ekrāna | Zars `rw393s`; jāpārbauda ar īstu lāzeru (atspīdumi) |
| Kalibrācija bez stūra kodiem ar sākuma ekrānu, automātiska jutība un kontrasts | Uzbūvēta zarā `rw393s`; nav pārbaudīta ar projektoru |
| Lāzera pārbaude stūros un centrā: redz nobīdi, var turpināt vai atkārtot | Uzbūvēta zarā `rw393s` |
| Logotips uz projektora (kalibrējot centrā, aktivitātē stūrī) un BOOT | Uzbūvēts zarā `rw393s` |
| Vēlāk citi projektora veidi (idejas: spēles ar krītošiem un kustīgiem mērķiem, ātruma, izsekošanas un pārejas vingrinājumi, virtuāla šautuve ar posmu tabulu) | Prasīts |

Jānim ir projektors un aizsargbrilles; pārbaude uz projektora vēl nav notikusi.

### F. Uztveršana un kameras

| Prasība | Stāvoklis |
|---|---|
| Viena kamera ņem vairākus mērķus (saglabāt) | Apvienots; Jānis pārbaudīja |
| „Kamera / Grafiskais”, noklusējums kamera | Apvienots; Jānis pārbaudīja ar web kameru (0.21.1) |
| Zilgans caurspīdīgs kalibrētā taisnstūra pildījums ar orientāciju; slēdzis kodu marķējumiem | Apvienots |
| Kalibrāciju piedāvāt uzreiz, ar iespēju neveikt; sarkanais lāzers web kamerai pēc noklusējuma | Apvienots |
| Pēc mērķa kustības paziņot un pārkalibrēt | Apvienots; ar īstu telefonu nav apstiprināts |
| Sarkanais lāzers uz pelēkā un baltā, izslēdzams | Apvienots; Jānis atzina par noderīgu |
| Šaut garām mērķim: slēdzis „Tvert / Netvert”, un tverot rāda visu kameras laukumu | PR 28; nav testa vidē |
| Pilna šāviena cikla animācija (ceļš līdz šāvienam) | Prasīts (P11); ir tikai šāvienu atskaņošana |
| Šāvienu animācija un analīze arī vadītāja grupas skatā | Prasīts (P13); vēsturē atskaņošana ir |
| ELP global shutter kamera ar IR lāzeru | Ar pašreizējo programmu nav pārbaudīta |

### G. Rezultāti, vēsture, telefons individuālajā vidē

| Prasība | Stāvoklis |
|---|---|
| Vēsture ar grafikiem, datumiem, labākajiem rezultātiem, atskaņošanu un analīzi; tāpat vadītājam; dalībnieku grupas | Apvienots |
| Bez skaita ierobežojuma un bez klusas dzēšanas; eksports | Apvienots |
| Iekrāsots trāpītais gredzens; tabula pēc dueļa; telefonā visi dalībnieki vienā skatā; rezultāti augstāk par pogām | Apvienots |
| Iestatījumus atceras pārlūkā, vēlāk kontā | Pārlūkā apvienots; kontā prasīts (04) |
| Telefonā vadītāja vidi nerāda | Apvienots |

### Rezultātu ekrāns (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| Prezentācijas ekrāns (otram displejam vai projektoram): dalībnieku rezultāti un vieta grupā; lietojams sacensībās un citur, tāpēc ekrānā neraksta „Sacensības” | Publicēts (0.49.2); ar projektoru nav pārbaudīts |
| Tajā pašā ekrānā organizācija: kurš pēc kārtas, kur jāiet, kurā vietā dalībnieks ir | Publicēts (0.49.2); ar projektoru nav pārbaudīts |

### H. Produkts un darba kārtība

- „Vadītājs” (angliski „Leader”), nevis „instruktors”; bez fokusa uz vienu nozari (skolotāji, instruktori, karavīri u. c.).
- Katru jaunu ekrānu uzreiz sakārto: vienots ar pārējo saskarni, bez nejaušiem tekstiem, pārbaudīts telefonā (mērķis pēc iespējas liels) un datorā.
- Apstiprinātos logotipus, krāsas, fontus un formas nemaina. Saglabā visu, kas strādā, un vēsturiskās versijas. Pazudušas funkcijas neizņem no plāna bez Jāņa apstiprinājuma.
- Darbs pēc apstiprinātā plāna; neatkarīgus darbus dara paralēli atsevišķos zaros; testa vidē versijas liek pa vienai. 03. posms šobrīd ir pirmais.
- Atbildi vai pārbaudi gaidot, neatkarīgos darbus neaptur.
- Jāni iesaista tikai par būtisku koncepta maiņu, papildu izmaksām, ārēja pakalpojuma konfigurēšanu vai fizisku pārbaudi.
- Jaunus maksas pakalpojumus neslēdz bez piekrišanas. Cloudflare kontam ir maksas plāns. Citu CADET projektu iestatījumus nemaina.
- Repozitorijs pagaidām paliek publisks; privatizēšana vēlāk.
- Testu apjomu nesamazina un mākslīgus lietotāju ierobežojumus neievieš.
- Dokumentāciju atjauno pēc katra posma, lai darbu var pārņemt cits; dublējošus dokumentus neveido.
- Apvieno tikai pēc Jāņa vārda un zaļām pārbaudēm.
- Imitētu testu nedrīkst saukt par fiziskas lāzera uztveršanas pārbaudi.
- Ja beidzas lietojuma limits, viss tiek saglabāts, un darbs turpinās, līdzko limits atjaunojas. Kā to dara: [norādes aģentam](../AGENTS.md#noteikumi).

### Apmācība pirms pozīcijas un kļūdu analīze (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| Pirms pozīcijas dalībniekam interaktīvs saturs (ne dokumenti): 4 drošības likumi, precīzas šaušanas pamatprincipi, komandas un darbības šautuvē; tas pats individuālajā profilā | Publicēts (0.49.2) |
| Kļūdu analīzes algoritms pēc trāpījumu grupas, sākot no 3 trāpījumiem, ar skaidrojumu un ieteikumu | Uzbūvēts (turpat); pārbaudīts ar imitētu kameru |
| Analīze pašā rezultātā uzreiz pēc sērijas, dalībniekam un vadītājam | Uzbūvēts (turpat) |
| Analīze arī apmācībā | Uzbūvēts (kļūdu atpazīšanas solis) |
| Zīmējumi saprotami, moderni, atbilstoši materiāliem; katra pozīcija savā ekrānā; elpošanas pauzes skaidrojums | Uzbūvēts pēc apstiprinātajiem maketiem |
| Telefonā nekas neiet ārpus rāmjiem; viss vienā ekrānā bez ritināšanas, arī kļūdu atpazīšana (Jānis 14:32) | 0.43.0; pārbaudīts 390×844 un 360×640 ar imitāciju |
| Jautājums „Turēt pirkstu uz mēlītes, kamēr nešauj” (nedrīkst); poga „Šaut” zem elpošanas skaidrojumiem | 0.43.0 |
| Vadītājs var ieslēgt un izslēgt apmācību pirms nodarbības | 0.43.0 (nodarbības iestatījumi) |
| Savienojuma statuss dalībniekam augšā pa labi | 0.43.0 |
| „Analizēt” poga zem rezultātu tabulas dalībniekam un vadītājam; analīze neatveras pati | 0.43.0 |
| Sērijas laikā dalībniekam liels mērķis pa visu ekrānu (Jānis 14:51) | 0.43.0 |

### Izstrādātāja režīms (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| Jaunā logā atverams izstrādātāja režīms funkcionalitātes testiem ar darbību sarakstu (kas spiests, kas atvēries u. c.), pēc RouteMaster parauga (RouteMaster tikai lasīts) | Publicēts (0.49.2); pārbaudīts ar imitētu kameru |

### Nodošana Codex (2026-12-26)

| Prasība | Stāvoklis |
|---|---|
| Codex veic pilnu saskarnes un dizaina auditu un sakārtošanu; jaunu funkcionalitāti neizstrādā | [Nodošana](HANDOFF.md) izpildīta; Codex audits pabeigts, apmācības sadaļu Jānis apstiprināja |
| Pēc nodošanas Claude programmu nemaina, līdz Jānis apstiprina Codex rezultātu; tad turpina no apstiprinātā commit, saglabājot Codex dizaina labojumus | Beidzies 27.12.; Codex dizains jāsaglabā |
| PR 32 neapvienot, publisko vidi nemainīt, neko nedzēst | Aizstāts 28.12.: publicēts ar Jāņa vārdu; neko nedzēst joprojām spēkā |
| `AGENTS.md` ar vienādām prasībām Claude un Codex; [ekrānu saraksts](DRYRAY_EKRANI.md); [dizaina dokuments](DRYRAY_DIZAINS.md) | Izpildīts |

### 03. posma aprobācija (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| 34 aprobācijas punkti (A01–A22, B01–B12), dizaina un navigācijas papildinājumi | 0.44.0 testa vidē; [reģistrs ar stāvokļiem](uzdevumi/03_aprobacija_2026-12-25.md); gaida atkārtotu aprobāciju |
| Statusa un aprobācijas audits (Jānis 26.12. naktī): faktiskā situācija, visi punkti ar pierādījumiem, apstāšanās iemesli, atkārtotās aprobācijas saraksts; jaunu izstrādi nesāk, neapvieno, publisko vidi nemaina | [Audita atskaite](https://claude.ai/artifact/1XFAWFZ2BCfnqZEgXrBUcL); gaida Jāņa aprobāciju |
| Pilna inventarizācija (Jānis 26.12.): visi zari, PR, moduļi, vides, atkarības un versiju konflikti; dokumentāciju sakārtot; neko nedzēst, neapvienot, jaunus moduļus nebūvēt | [Projekta pārskats](https://claude.ai/artifact/UKGR287Nb3p3vFCK5z5N6g) un [Zari un PR](#zari-un-pr) |
| Turpmāk uzreiz ziņot: darbs pabeigts, jauna versija testa vidē, darbs apturēts, tehnisks šķērslis, vajadzīgs Jāņa lēmums, sasniegts limits (tad saglabāt stāvokli un turpināšanas punktu) | Spēkā no 26.12. |
| Papildinājums: savienojuma statuss augšā pa labi; iestatījumi izskatās kā poga; mazāk ritināšanas un izmantots viss ekrāns; vienots pogu, kartīšu, virsrakstu un paziņojumu dizains; neaktīvas un pabeigtas dalības ekrāni ar animāciju | Statuss un iestatījumu poga izpildīti; ritināšana un vienotais dizains daļēji (ne visi ekrāni pārskatīti); noslēguma ekrāni 0.44.0 |
| Papildinājums: laika skaitītāju neatjaunot; saglabāt apmācības slēdzi, QR un rezultātu prezentācijas ekrānus, otra monitora logu, apmācības struktūru, šūnas, logotipus, fontus, krāsas, drošības informāciju un STOP | Saglabāts 0.44.0; ar maketiem punktu pa punktam nav salīdzināts |
| Papildinājums: kopējie punkti statistikas grupā, vienoti rādītāji, nepārprotami starpstāvokļi; pārlūka „Atpakaļ” un „Uz priekšu” dalībnieka vidē | Punkti izpildīti; ekrānā „Nodarbība pabeigta” vēl redzams „Dalība: Pieteikta”; „Atpakaļ” un „Uz priekšu” pārbaudīti ar imitāciju 26.12. |
| Saglabāt aprobācijas sākotnējos novērojumus, ekrānuzņēmumus, žurnālus un CSV | Daļēji: novērojumi reģistrā saīsināti; faili nav saņemti |

### 03. posma atkārtotā aprobācija (2026-12-26): 0.44.0 nav izturēta

| Prasība | Stāvoklis |
|---|---|
| 29 punktu saraksts (galvenais) un GPT papildinājums (tikai papildina; salīdzināt abus, atgriezt izlaisto) | Publicēts (0.49.2); [reģistrs ar stāvokļiem](uzdevumi/03_aprobacija_2026-12-26.md); atsevišķa aprobācija nav pierakstīta |
| Vadītāja un dalībnieka mijiedarbības loģiku izskatīt kā vienu plūsmu | 0.45.0 |
| Vadītāja panelis līdz nodarbībai viegli saprotams, sadalīts posmos bez gariem sarakstiem; iestatījumus saglabā, neko nenoņem | 0.45.0, seši soļi |
| Skices (mēlīte, dominējošā acs) ir tikai paraugi, programmā kā attēlus neiekļauj; vienots, interaktīvs dizains | 0.45.0 |
| Pirms nodošanas testā veikt pilnu visu ekrānu vizuālo pārbaudi (spēkā arī turpmāk) | 0.45.0 |

## Zari un PR

**Aktuālā karte (01.01.2027.): [ZARI](nodosana/ZARI.md) un CONTROL „Paralēlie darbi”.** Zemāk ir vēsture, stāvoklis 29.12.2026.; visi šie zari, izņemot `mwjxn4-03f` un `mwjxn4-041`, jau ir `r9jpnf`. Zaru nosaukumi sākas ar `claude/project-thread-`. Zarus nedzēš.

**Vēl nav `main`:**

| Zars | Versija | PR | Saturs | Stāvoklis |
|---|---|---|---|---|
| `r9jpnf` | 0.81.0 | 34 (melnraksts) | apvienotā testa versija: tveršana, kameras, vingrinājumi, Studio, projektors, „?” | testa vidē 0.81.0 |
| `km70vw` | 0.71.0 | 40 | vairākas kameras vadītājam, F01–F10, 8 pozīcijas | testa vidē (0.71.0) |
| `pm6k14` | – | – | Studio scenāriju bibliotēka | testa vidē vēl nav |
| `9p6pwo` | 0.74.0 | – | DRYRAY ceļvedis, interaktīvs | testa vidē (0.74.0), gaida aprobāciju |
| `v2vjrk` | – | – | DRYRAY CONTROL un progresa dati | CONTROL izvietots atsevišķi |
| `mwjxn4-03f` | 0.32.0 | – | 03.f darbs bez interneta, nepabeigts | vēlāk |
| `mwjxn4-041` | 0.41.0 | – | savs nodarbības laiks | atcelts, neņem |

Zaru `my8vgu` (PR 28), `b66q7r` (PR 29), `daaeic`, `b66q7r-taktiskie`, `rw393s`, `7yngji` (PR 39) un `x3bogc` saturs ir apvienotajā testa zarā; atsevišķi tos neapvieno.

**Jau `main` (0.49.2):** `pu8wpf` (PR 32), `codex/dizaina-audits` (PR 33) un tajos ietvertie `mwjxn4-03e`, `-030`, `-031`, `tgba6a`, `vyezub`, `mwjxn4-042`, `t0q3hg`, `b34ioo`, `cjo14q`, `ti74ua`. PR 26 un 27 ir aizvērti, to saturs ir iekšā.

Atjaunošanas punkti: `atjaunosana-v0.28.0`, `atjaunosana-v0.49.2` un agrākie `atjaunosana-*` zari.

Katrs zars, ko pārnes, saņem nākamo brīvo versijas numuru: veco zaru numuri atkārtojas. PR apvienošana ar `main` publicē arī publisko vidi, ja apvienošanas ierakstā nav `[skip ci]`.

### I. 25.12. jaunākās prasības

Stāvoklis **2026-12-28**. „Zarā” nozīmē: kods ir GitHub zarā, publiskajā un testa vidē tā nav. Kameras un lāzera daļas pārbaudītas tikai ar imitāciju.

| Prasība | Stāvoklis |
|---|---|
| Kājene bez Jāņa vārda un ar visu, kas praksē pieņemts; „Par DRYRAY” blokos un ar saturam atbilstošiem tekstiem | Publicēts (0.49.2) |
| Liekās izstrādes informācijas vietā apraksts, kā tas reāli būs, un viens paziņojums, ka rīks ir izstrādē un vēl nav lietojams | Publicēts (0.49.2) |
| Saziņas e-pasts cadet.latvia@gmail.com; sakārtota privātuma politika un pārējās informācijas vietas; tās periodiski atjauno atbilstoši faktiem | Publicēts (0.49.2); juridiskais datu pārzinis un autortiesību īpašnieks vēl nav nosaukts |
| Projektora mērķis jaunā logā; kalibrācija bez stūru kodiem ar sākuma ekrānu; ekrāna nolasīšana un kontrasta pielāgošana automātiski | Zarā (0.34.0), tikai sarkanais lāzers |
| Lāzera šāvienu pārbaude stūros un centrā, kas parāda nobīdi un ļauj turpināt vai atkārtot | Zarā (0.34.0) |
| Logotips uz projektora (kalibrējot centrā, aktivitātes laikā stūrī) un BOOT | Zarā (0.34.0) |
| Rezultātu ekrāns prezentēšanai: rezultāti, vieta grupā, kurš iet nākamais un kur; nosaukums „Rezultātu ekrāns”, ne „Sacensības” | Publicēts (0.49.2) |
| Pirms pozīcijas interaktīvs atkārtojums (ne dokumenti): precīzas šaušanas pamati, komandas un darbības, 4 drošības likumi | Publicēts (0.49.2) |
| Šaušanas kļūdu analīze: nosaka ticamāko kļūdu, sīki izskaidro un iesaka; sērijas analīze dalībniekam un vadītājam | Publicēts (0.49.2) |
| Apskates komandas tieši avota formulējumā un secībā, bez interpretācijas | Publicēts (0.49.2) |
| Telefona dalībnieka pārbaudes labojumi (0.33.0 tests), īsais kods blakus QR, anketas QR jaunā logā | Publicēts (0.49.2) |
| Drukājamu mērķu bibliotēka (9 komplekti un kontroles lapa; logo pelēks, jo sarkano kamera uztver kā lāzeru) | Zarā (0.36.0); druka un īsts lāzers nav pārbaudīti |
| Jauni vingrinājumi uz mērķu zonām | Zarā (0.37.0) |

### 28.12.2026. · dokumentācija un progresa lapa

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| „Sakārto dokumentāciju” | Plāns, zari, nodošana un noteikumi atjaunoti 28.12.; lietotāja instrukcijas vēl nav pārrakstītas |
| Progresa un plāna lapa testa vidē: visi posmi, progress, izdarītais un darāmais; katru jaunu ideju ieliek pareizajā posmā | Būvē; oficiālais avots ir šis plāns, lapa to pārskata |

### 28.12.2026. · vairākas kameras un Studio

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Vairākas kameras vienai personai, gan vadītāja, gan individuālajā režīmā (piemēram, mērķis aiz stūra) | Plāns sagatavots, Jānis atbildēja uz tā jautājumiem; nav būvēts |
| Mērķu skaitu papildināt līdz 12 katram | Prasīts; tagad ir 4 atšķirīgi lapu kodi |
| Kameras: gan telefoni, gan USB kameras; nākotnē plānot IP kameras | Prasīts |
| Studio mērķu sagatavošanas rīks: izvēlas mērķi un skaitu, un sagatavo lapas ar dažādiem stūru kodiem, nevis drukā visu | Prasīts |
| Studio: poga drukāt visu bibliotēku; arī visam komplektam var izvēlēties, cik mērķus ar atšķirīgiem kodiem drukāt (ne obligāti 12 no katra) | Prasīts |
| Studio sākt būvēt paralēli | Darbs uzdots atsevišķi; vēl nav zarā |
| Atjaunot dokumentāciju un sagatavot progresa un plāna lapu; jaunajām prasībām jābūt arī lapā | Dokumentācija atjaunota 28.12.; lapa būvē |

### 28.12.2026. · dokumentācija un ziņošana pēc katra notikuma

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Pēc katra notikuma uzturēt dokumentāciju un progresa lapu (obligāti) | Ierakstīts [norādēs aģentiem](../AGENTS.md); spēkā |
| Ziņot, kad jaunākā dokumentācija ir gatava, un kad gatava jauna versija, ar to, kas tajā ir | Ierakstīts norādēs; spēkā |
| Progresa lapai jābūt lasāmai AI, un dokumentos jābūt norādei, lai visi aģenti zina, kas notiek ar DRYRAY | Norāde uz datiem ierakstīta [norādēs aģentiem](../AGENTS.md) un [nodošanā](HANDOFF.md) |

### 28.12.2026. · publiskā vide ar īstu kameru

| Jāņa prasība vai atbilde (saīsināti) | Stāvoklis |
|---|---|
| Publisko vidi darbināt pa īstam, ne demonstrācijas režīmā | 0.49.3: publiskajā vidē īstā programma ar kameru; pārbaudīta ar viltus kameru pārlūkā, ne ar aprīkojumu |
| Praktiskā sistēmas un drošības pārbaude ar reālu aprīkojumu jau notiek, izņemot global shutter kameru un IR lāzeru | Notiek (Jānis); global shutter kamera ar IR lāzeru vēl nav pārbaudīta |

### 28.12.2026. · progresa lapa kā projekta vadības centrs

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Viens vadības centrs Jānim un aģentiem: kopsavilkums, rinda uz testa vidi, paralēlie darbi, statusi, aprobācija, kļūdas, versiju vēsture, atjaunošanas punkti, lēmumi, datu svaigums, filtri | Uzbūvēts (`progress/`), pārbaudīts ar `progress/test.cjs` un pārlūkā; Jānis vēl nav apstiprinājis |
| Uzbūvēts, automātiski pārbaudīts, testa vidē, aprobēts un publicēts ir neatkarīgi fakti; progresu rēķina pēc prasību skaita, neskaitot atliktās un atceltās | Uzbūvēts |
| Neko nezaudēt: esošās prasības, idejas un vēsture; pirms izmaiņām atjaunošanas punkts | Zars `atjaunosana-progresa-lapa-v1`; `check.cjs` neļauj dzēst ierakstus |
| Aprobācijas atzīmēšana lapā tikai ar drošu glabāšanu, bez GitHub atslēgām klienta kodā | Uzbūvēta (saglabāšana caur testa vides serveri GitHub), pārbaudīta ar GitHub imitāciju; pēc tam pieslēgta privātajā repozitorijā (CONTROL 1.1.0) |
| Progresa lapai īstais logo, izkārtojums pa visu ekrānu, teksti nepārklājas | Uzbūvēts, pārbaudīts pārlūkā 320–2560 px; Jānis vēl nav apstiprinājis |
| Katrai testa versijai aprobācijas tabula un saite progresa lapā; tā dara visi aģenti | Ieviesta ar 0.61.0; ierakstīta AGENTS.md un progress/README.md |

### 28.12.2026. · DRYRAY CONTROL

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Privāts vadības sākuma ekrāns pēc maketa: astoņas sadaļas, atgriešanās, saites uz testa un publisko vidi | Uzbūvēts (`progress/`, `control/`), pārbaudīts pārlūkā; Jānis vēl nav apstiprinājis |
| Viens datu avots, visa lapas funkcionalitāte un vēsture saglabāta; pamatprogramma nemainīta | Ievērots |
| Aprobācijas materiāli atsevišķā privātā repozitorijā | Pieslēgts: `cadet-tools/dryray-aprobacija` (CONTROL 1.1.0) |
| Paneļa izvietošana atsevišķi no programmas; tikai paneļa pārbaudes, pilno regresiju nelaist | `.github/workflows/control.yml` |

- 28.12. 20:30 un 20:38: novērst atlikušās nepilnības C01–C11 un pieslēgt privāto aprobācijas glabātuvi. Izpildīts versijā CONTROL 1.1.0 (būve ff2413b): glabātuve pārbaudīta īstajā panelī ar testa versiju 0.0.0; punktu id `AP-nn`; atzīmes redzamas kopsavilkumos; nesaglabātā ievade un paralēlie ieraksti aizsargāti; paneļa versija; testu saraksts; „apvienots main” atdalīts no „publicēts”. Gaida: tava praktiskā pārbaude, lēmums par vecās adreses pāradresēšanu, Codex piekļuve privātajam repozitorijam.
- 29.12.: CONTROL visās sadaļās tumšā, gaišā un sistēmas tēma, palielināms teksts un pieejamības iestatījumi; testa un publisko rīku neaiztikt. Izpildīts versijā CONTROL 1.2.0; gaida tavu praktisko pārbaudi.

### 28.12.2026. · vairāku kameru skats

| Prasība | Statuss |
|---|---|
| Uz lielā laukuma var izlikt citu kameru; laukums sadalās tik daļās, cik kameru; viens logs var rādīt abus izvēlētos mērķus | Uzbūvēts 0.62.0 (individuālais režīms), pārbaudīts ar imitētām kamerām; tiek likts testa vidē, Jānis vēl nav aprobējis |
| Rokturis paneļa platuma maiņai, kā RouteMaster | Uzbūvēts 0.62.0 (individuālais treniņš datorā); tiek likts testa vidē |
| Mainīt izmērus logiem arī starp tiem | Uzbūvēts 0.62.0 (rokturi starp kameru logiem datorā), pārbaudīts ar imitāciju |
| „Pievienot kameru” arī uz lielā laukuma | Uzbūvēts 0.62.0, pārbaudīts ar imitāciju |
| Vismaz 10 logus var salikt | Uzbūvēts 0.62.0 (līdz 12 logiem, katram sava kamera); daudzas īstas kameras reizē nav pārbaudītas |
| Laist 0.62.0 testa vidē | Jāņa apstiprināts 28.12.2026. |

### 29.12.2026. · Studio kā scenāriju un konfigurāciju vide (ST01–ST16)

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Studio abos režīmos: saglabāti scenāriji un konfigurācijas, gatavie un savi, priekšskatījums, imports un eksports; neko nezaudēt un nedublēt | Klasificēts un sakārtots pa soļiem [Studio uzdevumā](uzdevumi/07_studio.md); 1. solis uzbūvēts zarā `pm6k14`; [pilnais uzdevuma teksts](uzdevumi/07_studio_ST_uzdevums.md) |


### 29.12.2026. · DRYRAY ceļvedis

| Jāņa prasība (saīsināti) | Stāvoklis |
|---|---|
| Ceļvedis, kas māca lietot programmu: 7 tēmas, programma pati atver sadaļu un izceļ elementu, progress saglabājas, var turpināt un atkārtot, demonstrācijas dati nošķirti no īstajiem; atsevišķi no Apmācības, „?”, Studio un CONTROL | Apstiprināts otrais makets (29.12.2026.). 0.73.0 zarā: sākuma ekrāns un „Pirmā iepazīšanās”; pārējo 6 tēmu soļi nav uzbūvēti |
| Ikona galvenajā izvēlnē, sadaļas ceļvedis no pašas sadaļas, kopējais progress, ritināšana telefonā, „Jaunums” pēc atjauninājuma | 0.73.0 zarā: izvēlnes ikona, kopējais progress, ritināšana; sadaļas ceļvedis un „Jaunums” nāk ar otro soli |
| Būvēt divos soļos pēc lielo izmaiņu apvienošanas: vispirms sākuma ekrāns un „Pirmā iepazīšanās”, pēc Jāņa pārbaudes pārējais | 1. solis uzbūvēts 0.73.0 (zars claude/project-thread-9p6pwo), pārbaudīts ar imitāciju; 29.12. likts testa vidē (PR 34, Jāņa „JAP”) |
| Ceļvedis 0.74.0 (AP-76, „Nedarbojas”, 31.12.): drošības solī izlaiž drošības lauku atzīmēšanu; solī „Dalībnieki” nepaskaidro iestatījumus; ceļveža sadaļā starp kartītēm ir tukši robi | izlabots 0.74.1 (B-07, B-08, B-09), testa vidē kopš 31.12.; gaida aprobāciju (AP-134, AP-135, AP-136, atkārtoti AP-76) |
| „Man nepatīk ceļveža loģika, tas nav interaktīvs; apskati, ko dara RouteMaster ceļvedis, un ievies tādu interaktivitāti” (29.12. vakarā) | 0.74.0, 29.12. likts testa vidē (PR 34, Jāņa kartīte „Jā, liec testa vidē”): pēc RouteMaster parauga lietotājs pats spiež īstās pogas; scenāriji visās 7 tēmās, „Ko gribi izdarīt?”, „?” poga. Pārbaudīts ar imitāciju. „Jaunums” atzīme nav uzbūvēta |

### 29.12.2026. · aprobācija, CONTROL un dokumentu kārtība

| Jāņa prasība vai lēmums (saīsināti) | Stāvoklis |
|---|---|
| Aprobāciju atzīmē tikai DRYRAY CONTROL; atsevišķu tabulu pa versijām vairs nevajag (aizstāj 28.12. prasību) | Spēkā |
| Sarunā pateiktos punktus, arī vecos, ielikt CONTROL aprobācijā ar parakstu „No Claude saziņas” | CONTROL 1.4.0; turpina pēc katra ziņojuma |
| Aprobācijā pievienot attēlus un uz tiem atzīmēt kļūdas | CONTROL 1.3.0 |
| CONTROL: gaiša, tumša un sistēmas tēma, teksta lielums, kontrasts, rindstarpas; testa un publisko rīku tāpēc neaiztikt | CONTROL 1.2.0 |
| „Sakārto dokumentus, galvenais” | Reģistrs, plāns, nodošana, neatrisinātie un uzdevumu teksti atjaunoti 29.12. |

## Nākotnes attīstības priekšlikumi (NA01–NA27)

Jāņa uzdevums 29.12.2026. pēc konkurentu izpētes (LASR, Dry Fire Online, Mantis Laser Academy, iDryfire Pro, Laser Ammo Smokeless Range, ShootOFF, MILO Range, VirTra). **Tikai dokumentēšana un plānošana: izstrādi nesākt.**

**Visu ideju statuss: „Nākotnes priekšlikums — izstrāde nav apstiprināta”.** Ierosinātas 29.12.2026. Apstiprinātu prasību nozīmi, prioritātes un secību šis saraksts nemaina. Aktīvo darbu progresā tās neskaita.

Prioritātes: P1 augsta, pēc pašreizējo apstiprināto darbu pabeigšanas; P2 nākamais attīstības posms; P3 ilgtermiņā; P4 zema, tikai izvērtējama. Attīstības posmi B–D: skat. zemāk; ar * atzīmēto posmu ierosina Claude, jo Jānis to nenorādīja.

| ID | Ideja | Konkurenta piemērs | Prioritāte | Posms | Sasaiste ar esošo | Kas ir jauns | Atkarības |
|---|---|---|---|---|---|---|---|
| NA01 | Automātiska datu rezerves kopēšana un atjaunošana citā ierīcē | Mantis | P1 | B | Papildina: 04-03, 04-04, 04-05; CSV eksports jau ir (04-02) | Automātiska kopija un atjaunošana | Google pieslēgšanās un Drive (04. posms) |
| NA02 | Profesionāli individuālie, grupu un nodarbību PDF pārskati | MILO | P1 | B | Papildina: 09-03, 09-04 | Noformēti pārskati par cilvēku, grupu un nodarbību | Rezultāti pa mērķiem (F05–F08) |
| NA03 | Instruktora (vadītāja) piezīmes pie nodarbības un dalībnieka kartītes | MILO | P1 | B | Jauna; radniecīga: ST03 (piezīmes pie scenārija) | Piezīmes pie nodarbības un dalībnieka | NA04; personas datu noteikumi |
| NA04 | Dalībnieka ilgtermiņa kartīte, apmeklējums un dalības vēsture | MILO | P1 | B | Papildina: 04-06, 09-01 | Kartīte un apmeklējuma uzskaite | Personas datu noteikumi (produkts) |
| NA05 | Vadītāju darba un sistēmas izmantošanas statistika | MILO | P2 | C | Jauna | Izmantošanas statistika | NA15; privātuma noteikumi |
| NA06 | Privāta saglabāto konfigurāciju kopīgošana ar saitēm | Dry Fire Online | P2 | C | Papildina: ST12 (imports un eksports ar failu) | Kopīgošana ar saiti | Glabātuve serverī (jauns pakalpojums tikai ar Jāņa piekrišanu) |
| NA07 | Organizācijas koplietojama dokumentu un apstiprināto materiālu bibliotēka | MILO KnowledgeBase | P2 | C | Jauna; radniecīgas: ST06, 10-01 | Kopīga materiālu bibliotēka | NA15 |
| NA08 | Strukturēti mācību kursi ar apguves uzskaiti | Mantis, VirTra | P2 | D | Papildina: 08-02 (pamatkurss); nav ceļvedis (07-10) un neatjauno arhīvu (00-08) | Vairāki kursi un apguves uzskaite | 08. posms |
| NA09 | Zināšanu pārbaudes pirms un pēc kursa, īpaši par drošību | VirTra | P2 | D | Papildina: 08-02 (drošības jautājumi), 03-07 (apmācība pirms pozīcijas) | Pārbaude pirms un pēc, rezultātu salīdzinājums | NA08 |
| NA10 | Vadītāja prezentāciju un zināšanu aptauju vide | MILO Classroom | P3 | D | Jauna; neatjauno arhivēto izglītības sadaļu (00-08) | Prezentācijas un aptaujas grupai | NA09 |
| NA11 | Kursa apguves apliecinājumi | VirTra | P3 | D | Jauna | Apliecinājums par apgūtu kursu | NA08; juridiskā pārbaude (12-02) |
| NA12 | Nodarbību audio un video dokumentēšana, dalībnieku novērošana un pēcnodarbības izvērtēšana | VirTra, MILO | P4 (Jānis 29.12.) | D | Jauna; spēkā paliek „video netiek ierakstīts un glabāts serverī” | Ierakstīšana, novērošana, izvērtēšana pēc nodarbības | Vajadzība praksē; privātuma izvērtējums (skat. zemāk) |
| NA13 | Gatavi aprīkojuma komplekti un lietotāju atbalsta sistēma | Mantis | P3 | D | Jauna; radniecīga: 12. posms | Komplekti un atbalsts | 12. posms |
| NA14 | Specializētas VR un vairāku projekcijas ekrānu sistēmas (tikai izvērtēt) | VirTra, MILO | P4 | D | Jauna; radniecīgas: 05-07, 05-08 (projektors) | Izvērtējums | Projektora pārbaude ar īstu aprīkojumu |
| NA15 | Organizāciju pārvaldība: vairāki vadītāji, administrators, grupas, piekļuves tiesības | MILO, RouteMaster principi | P2 | C | Papildina: 10-01 (organizāciju vietas un licences), 09-01 | Lomas, tiesības, organizācijas pārskati | 04. un 10. posms |
| NA16 | Papildu valodas un starptautisks lietotāju atbalsts | Starptautiskās platformas | P3 | D | Papildina: esošā LV un EN | Jaunas valodas un atbalsts | 12. posms |
| NA17 | Telefons kā specializēta mērķa ierīce: drošuma, iespējamības un saderības izpēte | iDryfire Clip-N-Shoot | P2 | D* | Jauna; radniecīgas: 03-01 (telefons kā kamera), 13. posms | Izpēte | Ražotāja piederumi un dokumentācija |
| NA18 | Trešo pušu elektronisko mērķu savietojamības izvērtējums | – | P2 | D* | Papildina: 13-01 (savs Arduino mērķis) | Citu ražotāju ierīces | Ražotāju oficiālā dokumentācija un saskarnes |
| NA19 | Vienots ārējo ierīču un aprīkojuma reģistrs Studio | – | P2 | C* | Papildina: ST01 (aprīkojuma pārskats), 07-12 | Ārējo ierīču reģistrs tajā pašā Studio | Studio nākamie soļi |
| NA20 | Atbalstīto ierīču, aprīkojuma un ražotāju saderības katalogs | – | P2 | D* | Jauna; radniecīga: NA19 | Katalogs ar pārbaudes statusu | Praktiskas pārbaudes (11. posms) |
| NA21 | Ierīču savienojumu statusa un kļūdu pārskats | – | P1 | B* | Papildina: 03-01–03-03 (savienojumu statusi jau ir savās vietās), ST01 | Viens pārskats par visām ierīcēm | Vispirms inventarizēt esošos statusus (F01) |
| NA22 | DRYRAY aparatūras un programmatūras ekosistēmas ilgtermiņa koncepcija | – | P3 | D* | Papildina: produkta aprakstu (atsevišķs dzinējs, sensoru notikumi) | Modulāra ekosistēma, nepiesaistīta vienam ražotājam | – |
| NA23 | Ārējo sensoru un trigeru integrācijas perspektīva (mēlītes nospiediens, pārlādēšana, magazīnas maiņa, citas fiziskas darbības) | – | P3 (Jānis 29.12.) | D* | Jauna; radniecīgas: 13. posms (13-01), NA19, NA20, NA22 | Sensoru, kas uztver lietotāja darbības, savietojamības izvērtējums; 13. posmā ir tikai sensoru mērķi | 13. posms; NA19 un NA20 (reģistrs, saderība) |
| NA24 | Sadarbība ar specializētā aprīkojuma un sensoru ražotājiem (izpētes piemēri: Mantis, iDryfire, Laser Ammo un citi) | – | P3 | D* | Jauna; radniecīgas: NA18, NA20, NA23 | Sadarbības iespēju izpēte; neviens partneris vai savietojamība nav apstiprināta | Īpašnieka atļauja saziņai |
| NA25 | Oficiālo API, SDK un datu apmaiņas iespēju izvērtēšana | – | P3 | D* | Papildina: NA18; ST12 (savs formāts) | Atļautie datu formāti, imports un eksports, integrāciju licences un lietošanas noteikumi | Ražotāju atļaujas un dokumentācija |
| NA26 | Partnerību, kopīgu produktu un licencēšanas modeļu izpēte | – | P3 | D* | Jauna; radniecīga: 10-01 (lietotāju licences, cits mērķis) | Sadarbības un komerciālie modeļi | NA24; juridiskā pārbaude (12-02); Jāņa apstiprinājums jebkādām saistībām |
| NA27 | Saderības un partnerību pārvaldības koncepcija | – | P3 | D* | Papildina: NA19, NA20 | Partneru un sadarbības statuss, licencēšanas nosacījumi vienā uzskaitē | NA19, NA20; dublējošu sistēmu neveido |

Skaits: 13 pilnīgi jaunas (NA03, NA05, NA07, NA10–NA14, NA17, NA20, NA23, NA24, NA26), 14 papildina esošas prasības, neviena nav jau pilnībā iekļauta. Sasaistes identifikatori (04-03 u. c.) ir DRYRAY CONTROL prasību numuri; pārbaudīti 29.12. Astoņas pozīcijas (F09, ST15, 06-18) un ceļvedis (07-10) ir apstiprināti darbi, ne šī saraksta idejas.

### NA12: tālas nākotnes ideja (Jāņa lēmums 29.12.2026.)

Ideju neatceļ, bet pārceļ uz P4. Pie tās atgriežas tikai tad, ja DRYRAY attīstība un praktiskās lietošanas vajadzības to pamato. Pirms iespējamās izstrādes atsevišķi izvērtē privātumu, datu aizsardzību, dalībnieku informēšanu, piekļuves tiesības un ierakstu glabāšanas kārtību, īpaši nodarbībās ar nepilngadīgajiem. Līdz tam spēkā: **video netiek ierakstīts un glabāts serverī.**

### Piezīmes pie NA17–NA22

- **NA17:** ne tikai kamera, vadība vai dalībnieka ekrāns, bet mērķa ierīces sastāvdaļa. [Konkurenta piemērs](https://idryfire.com/products/clip-n-shoot-idryfire-laser-target). Ņemt vērā ražotāja piederumus, savietojamību un cilvēku un aprīkojuma drošību. **Neparedzēt tiešu lāzera iedarbību uz neaizsargātu telefona kameras sensoru.**
- **NA18:** vērtēt pēc ražotāju oficiālās dokumentācijas un saskarnēm; neapgalvot, ka ierīce ir savietojama, ja tas nav pārbaudīts.
- **NA19:** otru aprīkojuma pārvaldības sistēmu neveidot, ja funkcija jau paredzēta ST01–ST16.
- **NA20:** ierīču veidi, ražotāji, modeļi, pārbaudītā savietojamība, ierobežojumi, pārbaudes statuss, ražotāja dokumentācija. Nodalīt praktiski pārbaudītu, teorētiski savietojamu un neizpētītu.
- **NA21:** pievienotās ierīces, pieejamība un savienojuma problēmas. Vispirms pārbaudīt, kas jau ir un kas paredzēts aktuālajos uzdevumos.
- **NA22:** modulāra programmatūras un savietojamu ierīču ekosistēma, nepiesaistīta vienam aparatūras ražotājam.

### NA23: sensori un trigeri (Jāņa koncepcija, 29.12.2026.)

Specializētu ārējo sensoru un trigeru savietojamības izvērtēšana. Pašlaik dokumentē tikai koncepciju: tehnisko realizāciju un darbību vērtēšanas algoritmus neizstrādā. Ierīču reģistru (NA19), saderības katalogu (NA20) un ekosistēmas koncepciju (NA22) neatkārto; NA23 papildina tos ar sensoriem, kas uztver lietotāja darbības.

### NA24–NA27: partnerības un trešo pušu savietojamība (Jāņa uzdevums, 29.12.2026.)

- **NA24:** uzņēmumi ir tikai potenciāli partneri. Sadarbību un savietojamību neuzskata par apstiprinātu, kamēr tā nav saskaņota un pārbaudīta.
- **NA25:** oficiālās API, SDK, atļautie datu formāti, imports un eksports, integrāciju licences, lietošanas nosacījumi. Mērķis: noskaidrot, kādas ierīces un datu avotus var likumīgi un ar ražotāja atļauju izmantot. Tehniskas integrācijas neveido.
- **NA26:** oficiāla ierīču savietojamība, kopīgi komerciāli komplekti, programmatūras licencēšana, tehnoloģiju partnerības, kopīga izstrāde un citi abpusēji izdevīgi modeļi. **Ar ražotājiem nesazinās un saistības neuzņemas bez īpašnieka apstiprinājuma.**
- **NA27:** ražotājs, ierīces kategorija, savietojamības statuss, pārbaudes rezultāti, ražotāja dokumentācija, licencēšanas nosacījumi, ierobežojumi, sadarbības statuss. Sasaista ar Studio aprīkojuma funkcijām (NA19) un saderības katalogu (NA20), otru sistēmu neveido.

### Darbu secība

- **A (pašreizējie apstiprinātie darbi, secība nemainās):** F01–F10, Studio, astoņas pozīcijas, apstiprinātie papildinājumi, ceļvedis pēc lielo izmaiņu apvienošanas, praktiskā aprobācija, stabilizācija un publicēšana pēc Jāņa apstiprinājuma.
- **B (dati un pārvaldība):** Google konts, sinhronizācija, rezerves kopijas, profesionāli pārskati, dalībnieku ilgtermiņa kartītes, vadītāja komentāri.
- **C (organizācijas):** organizāciju konti, vairāki vadītāji, piekļuves tiesības, organizāciju pārskati, koplietojamas materiālu bibliotēkas, licenču pārvaldība.
- **D (ilgtermiņš):** papildu valodas, lietotāju atbalsts, kursu apguve un apliecinājumi, papildu dokumentēšana, starptautiska attīstība.

B, C un D ir tikai priekšlikumi; tie neaizstāj un nepārkārto apstiprinātos izstrādes posmus (piemēram, 04. posms paliek plānā, kā ir).

### DRYRAY CONTROL un robežas

CONTROL paliek neatkarīga, privāta izstrādes, aprobācijas un kvalitātes vide. Idejām tur vajag: identifikatoru, nosaukumu, aprakstu, prioritāti, datumu, konkurenta piemēru, statusu, saistītās prasības, posmu, atkarības un apstiprinājumu; ko sistēma neprot parādīt, paliek šajā tabulā. Jaunu CONTROL funkciju un progresa aprēķinu pārbūvi nedara bez Jāņa. Neveido jaunus programmas moduļus, nemaina dizainu, testa un publisko versiju, paralēlos darbus un citu aģentu progresa datus; arhivēto izglītības sadaļu neatjauno; šī uzdevuma dēļ pilno testu komplektu nepalaiž.

### 02.01.2027. · neatkarīga kvalitātes pārbaude pirms 1.0

| Prasība | Stāvoklis |
|---|---|
| Pārbaudīt dalībnieku reģistrāciju, grupas, papildlaukus, labošanu, dzēšanu, eksportu, personas datus un nodalīšanu starp lietotājiem | izdarīts; B-15 līdz B-18 un B-20 salaboti zarā `n9j6ui`, nav testa vidē; nodalīšana pa kontiem nodota Jāņa kontam (B-21) |
| Administratīvo ekrānu audits: izkārtojums, LV un EN, dialogi, paziņojumi, navigācija, tukšie stāvokļi, pieejamība; dizainu nemaina | izdarīts ar imitāciju; B-19 salabots; B-22, B-23 nodoti Jāņa kontam |
| Dokumentācija, palīdzība un lietotāja instrukcijas pēc faktiskās saskarnes; prasību saites ar CONTROL | izdarīts |
| Pārskatāms atlikušās 1.0 aprobācijas saraksts, automātiski pārbaudīto nošķirot no īpašnieka praktiskās pārbaudes | [īsais saraksts](nodosana/APROBACIJAS_PLANS.md#īsais-saraksts-atlikusī-10-aprobācija), ģenerē no CONTROL datiem |
| BOOT, sākuma, konta, licences un ADMIN ekrānus un licenču kodu neaiztikt; testa vidē neliek bez saskaņošanas; jaunu standartu vai otru CONTROL neveidot | ievērots |

### 02.01.2027. · konts, licences un ADMIN

| Prasība | Stāvoklis |
|---|---|
| L45: licences, izmēģinājumi, beta un lietotāju uzskaite pie iekšējā DRYRAY ID; vēlāk vairāki pieteikšanās veidi bez apvienošanas pēc e-pasta | 0.88.0 zarā (migrācija 0003), pārbaudīts imitēti |
| L46: sākuma ekrāns ar izmēģinājumiem, Google pieslēgšanos un skaidrojumu; konta lapa ar licenci un Drive; ieslēgta piekļuves kontrole; DRYRAY ADMIN četras sadaļas un licence tieši no lietotāju saraksta | 0.88.0 zarā, pārbaudīts imitēti; testa vidē gaida īpašnieka apstiprinājumu |
| Citi pieteikšanās veidi un to piesaistīšana | pēc 1.0, nav sākts |
| L49: CADET.LV Accounts & Licensing Standard V1.1 (aizstāj L47 V1.0), S01–S18, viena pilna licence, bez pēctermiņa | dokuments saglabāts; [atbilstība](uzdevumi/10_licences.md#cadetlv-standarts-atbilstība) |
| L51: standarts V1.2 aizstāj V1.1, viena redakcija abiem produktiem | dokuments saglabāts; DRYRAY uzvedība nemainās |
| L52: ADMIN atsevišķā Worker `dryray-admin-test` aiz Cloudflare Access (CADET ADMIN MFA) | 0.91.0 testa vidē; pārbaudīts tikai imitēti; gaida Access piesaisti un Jāņa pārbaudi |
| L53: vienota BOOT, sākuma, konta un licenču saskarne pēc apstiprinātajiem maketiem (10-09) | 0.92.0 uzbūvēta, pārbaudīta tikai imitēti; nav testa vidē; vēl nav demonstrācija (10-14) un atsevišķa vides beta piekļuve (S12) |
| L54: bez žetoniem pie logotipa; testa vides zīme augšā centrā; žetoni tikai lietotāja licences statusam | 0.92.0 |
| L57: jaunais ADMIN pēc maketa, sesijas, darbību žurnāls | 0.93.0 testa vidē; pārbaudīta tikai imitēti, gaida aprobāciju (AP-224, 225) |
| L58: bez pieslēgšanās viss slēgts (B-26) | 0.93.0 testa vidē; pārbaudīts imitēti, gaida aprobāciju (AP-221–223) |
