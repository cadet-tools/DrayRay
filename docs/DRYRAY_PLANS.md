# Plāns

Viens posms ir viens PR. Katrs beidzas ar versiju, ko Jānis var izmēģināt. Versijas numuru aģents palielina pēc kārtas, sākot ar 0.19.0.

## Secība un statuss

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
| 8 | Trāpījumi ap mērķi (skat. zemāk) | Nav sākts; kārtu nosaka Jānis |
| 9 | 03 [Savienojums starp ierīcēm](uzdevumi/03_savienojums.md), arī „Savienot ar datoru”, dalībnieka telefons un QR dalībnieku anketa | **Sākts**: 03.a–03.c apvienoti (0.24.0–0.27.0), telefonu kā kameru Jānis pārbaudīja praksē 2026-12-25; 03.d dalībnieka telefons (0.28.0) gaida apvienošanu un pārbaudi; 03.e pieteikšanās ar QR (0.29.0) gaida apvienošanu un pārbaudi; 03.f nav sākts; [dalībnieka vide](uzdevumi/03_dalibnieka_vide.md) (Jānis 2026-12-25): 1.–3. solis 0.30.0–0.31.0, praktiskā pārbaude gaida; [nodarbības gaita](uzdevumi/03_nodarbibas_gaita.md) 0.33.0, pārbaude gaida; L1–L5 apstiprināti 2026-12-24 ([koncepcija](uzdevumi/03_savienojums.md)) |
| 10 | 04 [Google konts un sinhronizācija](uzdevumi/04_google_progress.md) | Nav sākts (vajag Jāņa Google OAuth klientu) |
| 11 | 05 [Vingrinājumi un dueļi](uzdevumi/05_vingrinajumi_duelji.md) | Nav sākts; uzvarētāja atzīme tabulā jau ir |
| 12 | 06 [Trases un taktiskie uzdevumi](uzdevumi/06_trases.md) | Nav sākts |
| 13 | 07 [DRYRAY Studio](uzdevumi/07_studio.md) | Nav sākts |
| 14 | 08 [Izaicinājumi un pamatkurss](uzdevumi/08_izaicinajumi_kurss.md) | Nav sākts |
| 15 | 09 [Vadītāja vide](uzdevumi/09_vaditajs.md) | Nav sākts |
| 16 | 10 [Licences un maksa](uzdevumi/10_licences.md) | Nav sākts |
| 17 | 11 [Testēšana un dzinēja uzlabojumi](uzdevumi/11_testesana.md) | Nav sākts |
| 18 | 12 [Publicēšana un pārdošana](uzdevumi/12_publicesana.md) | Nav sākts |
| 19 | 13 [Sensoru mērķi](uzdevumi/13_sensori.md) | Nav sākts |

## Piezīmes par paveikto

**02. posma labojumi (versija 0.21.1; arī [Jāņa praktiskās pārbaudes atradumi](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 7. sadaļa):** atjauno [salīdzinājuma](DRYRAY_SASKARNE_SALIDZINAJUMS.md) B kategorijas funkcijas (S1–S8, S10, S13, T5, I5) un izvēli «Kamera / Grafiskais» ([produkts](DRYRAY_PRODUKTS.md) 3. sadaļa). Ieteikums: pirms 03. un 04. posma, lai fiziskos izmēģinājumus var sākt ar kameras skatu. Nevienu atšķirību neizņem no plāna bez Jāņa apstiprinājuma.

Versijā 0.21.2 tajā pašā PR salaboti saskarnes atradumi no pārbaudes ar web kameru. Uztveršanas atradumus P4, P5 (K4) un P10 pēc Jāņa lēmuma dara jau pirms 03. posma, atsevišķā PR (0.21.4). Pārējais 11. posma saturs nemainās ([neatrisinātie](DRYRAY_NEATRISINATIE.md)).

**Telefona loma (Jāņa 2026-12-23 ierosinājums):** vadītāja vadība notiek datorā, telefons ir kamera vai stacija, kas sinhronizēta ar datoru. To dara [03. posmā](uzdevumi/03_savienojums.md); tagad atsevišķu telefona vidi nebūvē. Ieteikums: telefonā atstāt individuālo treniņu un pēc 03. posma stacijas ekrānu, bet vadītāja vidi ar vairākiem šāvējiem telefonā nepiedāvāt.

**0.21.5 (2026-12-24):** Jāņa telefona pārbaudes labojumi ([saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 10. sadaļa). Jāņa lēmums: vadītāja vidi telefonā nerāda. 03. posma sarakstā iekļauta **„Savienot ar datoru”** (telefons kā kamera). Gaida pārbaudi ar īstu telefonu un datoru.

**0.21.6 (2026-12-24):** sarkanā lāzera uztveršana uz pelēkā un baltā; gaida Jāņa pārbaudi.

**0.21.7 un 0.22.0 (2026-12-24):** telefonā vairāki dalībnieki vienā skatā, ekrāni guļus, iekrāsoti trāpītie gredzeni; dalībnieku šāvienu tabula ar uzvarētāju un ātrāko trāpījumu, numurēti garāmšāvieni, „Pielāgojas…”, distances izvēle, sēriju vēsture ierīcē („Mans progress” un „Rezultāti”). Gaida Jāņa pārbaudi ar īstu aprīkojumu.

**0.23.0 (2026-12-24):** Jāņa izmēģinājuma labojumi ([saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 12. sadaļa). No 09. posma agrāk izdarītas dalībnieku grupas un rezultātu analīze vadītājam.

**Trāpījumi ap mērķi (Jāņa prasība, 2026-12-24; nav sākts):** jāredz, kur dalībnieks šauj, arī ārpus lapas. Šobrīd uztver tikai šauru joslu ap kalibrēto taisnstūri (dzinēja zona: apraksta taisnstūris ×1,12, t. i., ap 6 % katrā pusē); tālāks šāviens netiek ieskaitīts vispār. Priekšlikums: vietu rēķināt no lapas marķieriem plašākā zonā; blakus mērķiem zonu dalīt pa vidu un robežas gadījumu atzīmēt „neskaidrs”; darīt atsevišķā solī ar pārbaudi ar īstu aprīkojumu (vairāk fona nozīmē vairāk viltus šāvienu risku).

**Obligāts nosacījums:** pirms produktu nodod reālai lietošanai, jābūt veiktām fiziskās darbības un drošības pārbaudēm ar īstu aprīkojumu.

Posmi 01–09 ir pirmās pārdodamās versijas saturs; 10–12 to padara pārdodamu; 13 ir vēlāk.

**Pieņemtais risks:** īstā aprīkojuma pārbaude ir posmā 11. Ja telefons vai kamera uztvers slikti, trasēm un ātruma dueļiem var vajadzēt papildu darbu.

## Jāņa prasību reģistrs

Jāņa prasības vienuviet, lai nekas nepazūd. Agrākās pamatprasības (zīmols, konti, licences, trases, Studio, drošība) ir [produktā](DRYRAY_PRODUKTS.md), [lēmumos](DRYRAY_DECISIONS.md) un posmu uzdevumos. Stāvoklis **2026-12-25, ap 07:50**. Jaunu prasību pieraksta šeit, un stāvokli maina, kad mainās.

| Apzīmējums | Nozīme |
|---|---|
| Prasīts | pierakstīts, nav būvēts |
| Būvē | darbs sākts, vēl nav PR |
| PR n | uzbūvēts, nav apvienots; pārbaudīts tikai ar imitētu kameru |
| Apvienots | ir `main`; ja nav teikts citādi, ar īstu aprīkojumu nav pārbaudīts |
| Jānis pārbaudīja | praktiska pārbaude ar īstu ierīci; imitācija par tādu neskaitās |

### A. Nodarbības gaita ar dalībnieku telefoniem (2026-12-25)

Šī ir noteicošā versija, ja agrāks apraksts atšķiras. Pamatprasības un maketi: [03. uzdevums](uzdevumi/03_savienojums.md), dalībnieka vides apraksts (`docs/uzdevumi/03_dalibnieka_vide.md`) un nodarbības gaitas apraksts (`docs/uzdevumi/03_nodarbibas_gaita.md`) nāk ar PR 26 un 27. Versiju numuri reģistrā ir zaru numuri līdz apvienošanai.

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
| Dalībnieka telefons ar savu mērķi (03.d) | Apvienots (0.28.0); visa 03.d pārbaude nav pierakstīta |
| QR anketa un dalībnieku saraksts (03.e) | PR 25; Jānis: vispirms pārbaudīs |
| Dalībnieka pārskats, sērijas laiks, pelēks mērķis pirms starta, „UGUNI”, pirmais šāviens tabulā augšā, pilnekrāns, ekrāns neaizmieg (arī telefonam-kamerai) | PR 26 |
| Nodarbības stāvokļi, vadītāja iestatījumi un profili, izloze | PR 27. Jānis izmēģināja 0.31.1: gaita **neatbilda** prasītajam |
| Gaita pēc augstāk aprakstītā (rinda, „Esmu pozīcijā”, zvaniņš, vēsture telefonā) | PR 27 (0.33.0); ar īstiem telefoniem nav pārbaudīta |
| Jāņa pārbaude ar īstu telefonu (0.33.0): apaļi apļi, cita pogas animācija, izvietojums, drošības logs ar ikonām, mazāk atļauju, vēsture pa nodarbībām un atsevišķā skatā, skaņas, rezultāts pēc sērijas, atkārtota dalība un jauns QR jaunai grupai, STOP | PR 27 (0.37.0); ar telefonu vēl nav pārbaudīts |
| Īsais kods, ja telefona kamera nestrādā | PR 27 (0.37.0) |
| Anketas QR jaunā logā ar logotipu otram ekrānam | PR 27 (0.37.0); maketu Jānis apstiprināja 2026-12-25 |
| Šaušanas kļūdu analīze rezultātā pēc sērijas dalībniekam un vadītājam, arī apmācībā | Būvē (cits zars) |
| Vadītāja pozīciju ekrāna dizains (Jānis: „dizains atkal nav kārtībā”) | Uzbūvēts (0.40.0), attēli nosūtīti, testa vidē vēl nav |
| Nodarbības laika skaitītāju izņemt | 0.41.0 |
| Paziņojumu loga pogas datorā vienā rindā | 0.41.0 |
| Izvēršamas sadaļas izskatās kā pogas | 0.41.2 |
| Vēstures saglabāšana Google kontā | Prasīts; vēlāk (04. posms, vajag Jāņa Google klientu) |
| Darbs bez interneta (03.f) | Būvē (atsevišķs zars) |

### B. Dalībnieka telefona dizains (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| Visur pilns logo un BOOT sākumā; logo vietā virsrakstus neliek | PR 27 |
| Animācijas un ikonas (savienošanās, sinhronizēšana, gaidīšana u. c.), interaktīvs un moderns, bet rīka kopējo dizainu nemaina | PR 27 |
| Galvenais redzams bez ritināšanas, stāvus un guļus | PR 26 un 27 |

### C. Mērķi un mērķu bibliotēka (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| Jauni mērķi dažādiem vingrinājumiem: silueti un citi, pēc Jāņa parauga idejas (savs zīmējums, ne kopija) | Būvē; makets nosūtīts |
| Katrs mērķis komplektā pa 4, ar DRYRAY logo | Būvē; makets nosūtīts |
| Bibliotēka ar iespēju izdrukāt konkrēta vingrinājuma mērķu komplektu | Būvē |
| Kontroles lapas drukāšanai | Būvē |
| Pirms tam parādīt maketu (vispirms precizitātes mērķi) | Izpildīts, gaida Jāņa atsauksmi |

### D. Vingrinājumi, dueļi un spēles

Sīkāk [05. uzdevumā](uzdevumi/05_vingrinajumi_duelji.md).

| Prasība | Stāvoklis |
|---|---|
| Individuālie veidi un seši dueļi | PR 29 |
| Taktiskie vingrinājumi ar laiku un signālu (piemēram, pēc signāla trāpīt norādītajā vietā) | Būvē |
| Precizitātes vingrinājumi obligāti paliek | PR 29 |
| Visi ieteiktie (silueti, ķīlnieks, galva, figūras ar cipariem, punkti 1–10, sektoru disks, vadības lapa) un vēl varianti taktikai, precizitātei un spēlēm | Būvē |
| Šie uzdevumi arī individuālajā profilā | Būvē |
| Vingrinājumi vadītāja nodarbībā | Prasīts |

| Arhitektūrā var pievienot jaunus mērķus un vingrinājumus, lai jaunas Jāņa idejas var ielikt bez konfliktiem ([prasība](DRYRAY_ARCHITECTURE.md#mērķu-un-vingrinājumu-paplašināmība)) | Prasīts; PR 29 vingrinājumi jau ir aprakstīti kā dati, mērķu katalogs top |

### E. Projektors un monitors (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| Mērķi un vingrinājumi ar digitālu animāciju uz projektora | Būvē pirmo (duelējošais koks) |
| Mērķis atveras jaunā logā; rezultātus rāda dalībniekiem | Būvē |
| Ja iespējams, arī uz glancēta monitora ekrāna | Būvē; jāpārbauda ar īstu lāzeru (atspīdumi) |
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
| Šaut garām mērķim: slēdzis „Tvert / Netvert”, un tverot rāda visu kameras laukumu | PR 28 |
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
| Prezentācijas ekrāns (otram displejam vai projektoram): dalībnieku rezultāti un vieta grupā; lietojams sacensībās un citur, tāpēc ekrānā neraksta „Sacensības” | Maketis apstiprināts; 0.38.0 zarā claude/project-thread-vyezub, testa vidē vēl nav; ar projektoru nav pārbaudīts |
| Tajā pašā ekrānā organizācija: kurš pēc kārtas, kur jāiet, kurā vietā dalībnieks ir | Maketis apstiprināts; 0.38.0 zarā claude/project-thread-vyezub, testa vidē vēl nav; ar projektoru nav pārbaudīts |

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

### Apmācība pirms pozīcijas un kļūdu analīze (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| Pirms pozīcijas dalībniekam interaktīvs saturs (ne dokumenti): 4 drošības likumi, precīzas šaušanas pamatprincipi, komandas un darbības šautuvē; tas pats individuālajā profilā | 0.39.0 zarā `claude/project-thread-b34ioo` (maketi apstiprināti); testa vidē vēl nav |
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
| Jaunā logā atverams izstrādātāja režīms funkcionalitātes testiem ar darbību sarakstu (kas spiests, kas atvēries u. c.), pēc RouteMaster parauga (RouteMaster tikai lasīts) | 0.42.0 zarā `claude/project-thread-t0q3hg`; testa vidē vēl nav; pārbaudīts ar imitētu kameru |

### 03. posma aprobācija (2026-12-25)

| Prasība | Stāvoklis |
|---|---|
| 34 aprobācijas punkti (A01–A22, B01–B12), dizaina un navigācijas papildinājumi | 0.44.0 testa vidē; [reģistrs ar stāvokļiem](uzdevumi/03_aprobacija_2026-12-25.md); gaida atkārtotu aprobāciju |
| Statusa un aprobācijas audits (Jānis 26.12. naktī): faktiskā situācija, visi punkti ar pierādījumiem, apstāšanās iemesli, atkārtotās aprobācijas saraksts; jaunu izstrādi nesāk, neapvieno, publisko vidi nemaina | [Audita atskaite](https://claude.ai/artifact/1XFAWFZ2BCfnqZEgXrBUcL); gaida Jāņa aprobāciju |
| Turpmāk uzreiz ziņot: darbs pabeigts, jauna versija testa vidē, darbs apturēts, tehnisks šķērslis, vajadzīgs Jāņa lēmums, sasniegts limits (tad saglabāt stāvokli un turpināšanas punktu) | Spēkā no 26.12. |
| Papildinājums: savienojuma statuss augšā pa labi; iestatījumi izskatās kā poga; mazāk ritināšanas un izmantots viss ekrāns; vienots pogu, kartīšu, virsrakstu un paziņojumu dizains; neaktīvas un pabeigtas dalības ekrāni ar animāciju | Statuss un iestatījumu poga izpildīti; ritināšana un vienotais dizains daļēji (ne visi ekrāni pārskatīti); noslēguma ekrāni 0.44.0 |
| Papildinājums: laika skaitītāju neatjaunot; saglabāt apmācības slēdzi, QR un rezultātu prezentācijas ekrānus, otra monitora logu, apmācības struktūru, šūnas, logotipus, fontus, krāsas, drošības informāciju un STOP | Saglabāts 0.44.0; ar maketiem punktu pa punktam nav salīdzināts |
| Papildinājums: kopējie punkti statistikas grupā, vienoti rādītāji, nepārprotami starpstāvokļi; pārlūka „Atpakaļ” un „Uz priekšu” dalībnieka vidē | Punkti izpildīti; ekrānā „Nodarbība pabeigta” vēl redzams „Dalība: Pieteikta”; „Atpakaļ” un „Uz priekšu” pārbaudīti ar imitāciju 26.12. |
| Saglabāt aprobācijas sākotnējos novērojumus, ekrānuzņēmumus, žurnālus un CSV | Daļēji: novērojumi reģistrā saīsināti; faili nav saņemti |
