# DRYRAY testu plāns

## V0.46.3 aprobācija

M11. Atver mēlītes attēlu. Pieskaries vēlreiz, izplet divus pirkstus un pārbīdi attēlu. Aizver ar ×. Pārbaudi, ka ir redzamas abas galvenes malas un slīdnis, pogas paliek savā vietā. Atkārto pēc telefona pagriešanas.

M12. Pāršķir visus desmit kļūdu piemērus, īpaši 1., 3., 5. un 6. kartīti. Attēla laukumam jāpaliek vienādam, parakstam jābūt salasāmam zem ārējā riņķa. Pārbaudi abās valodās.

M11. Open the trigger image. Tap to zoom, pinch out and pan. Close with ×. Both edges of the header and the slider must be visible and the navigation must stay in place. Repeat after rotating the phone.

M12. Browse all ten examples, especially 1, 3, 5 and 6. Check that the image area stays the same size and the caption remains readable below the outer ring. Repeat in both languages.

[Turpini M01–M10 un iepriekšējās pārbaudes](#v0462-aprobācija).

Trīs pārbaudes, kuras nedrīkst jaukt:

- **P daļa:** programmatūras testi ar imitētu kameru un punktu.
- **E daļa:** izglītības režīms ar īstu tāfeli, planšeti un telefonu.
- **F daļa:** fiziskie testi ar īstu kameru, mērķi un treniņa lāzeru.

P daļas rezultāts nekad nav pierādījums, ka fiziskā uztveršana strādā.

## P. Programmatūras testi

No 0.18.0 grupa `platforma.cjs` pārbauda BOOT, navigāciju, LV/EN, kontu saskarni, formas, kājeni, tastatūru, pieejamību, resursus un astoņus ekrāna izmērus.

Vajag Node.js 22 un Google Chrome. Ja Chrome nav noklusējuma vietā, ceļu norāda mainīgajā `CHROME`.

**Visas automātiskās pārbaudes ar vienu komandu:**

```bash
cd tests/audits
npm ci
npm test                      # viss
node visi.cjs stabilitate     # tikai viena daļa
```

To pašu GitHub Actions („Saskarnes testi”) palaiž katram izmaiņu pieprasījumam un katrai izmaiņai `main`. Ja `main` apvienojuma kods ir tieši tas pats, kas PR jau izturēja (vienāds git koks), pārbaudes neatkārto; publisko adresi pārbauda vienmēr. Ja kaut kas neizdodas, ekrānuzņēmumi ir pie palaišanas rezultāta. Tur pārbauda arī to, ka `legacy/` faili nav mainīti.

Atsevišķi skripti:

```bash
cd tests/audits
npm install
mkdir -p shots
node srv.cjs            # atstāj darboties
node gen.cjs            # otrā logā: sagatavo mērķu attēlus
node suite.cjs D3 8111 score
```

| Fails | Ko pārbauda | Stāvoklis 2026-12-22 |
|---|---|---|
| `dzinejs.cjs 8111` | Uztveršanas notikumi pret [etalonu](../app/src/engine/README.md) | Izpildās |
| `suite.cjs … score` | Kalibrācija, punkti, katalogs | Izpildās |
| `suite.cjs … bias` | Punkta vietas precizitāte | Atrod K3 |
| `suite.cjs … noise` | Liels laukums, krāsu filtrs | Atrod K5, K6 |
| `suite.cjs … cams` | Kameras un to kļūdas | Atrod K7–K9 |
| `suite.cjs … control` | Vadība un saglabāšana | Atrod K10–K12 |
| `suite.cjs … ir`, `ir.cjs` | IR profils, procentile | Atrod K2, K4 |
| `block.cjs D3 8111` | Bloķēšana gaiša laukuma dēļ | Atrod K1 |
| `overlap.cjs`, `resp.cjs`, `vis.cjs` | Izkārtojums dažādos ekrānos | Atrod R1–R3 |
| `man.cjs`, `proto.cjs` | Manuālā kalibrācija, vecie prototipi | Izpildās |
| `marker_bits.py` | Marķieru raksti pret OpenCV | Sakrīt |

Šie skripti izdrukā rezultātus, un stāvokļa kolonna attiecas uz D3 pirms labojumiem. Versijā 0.13.0 `cams`, `control` un `overlap` vairs neatrod K7–K12 un R1–R2.

`resp.cjs` un `vis.cjs` ir rakstīti D3 izvēlnei; jaunajai saskarnei to vietā ir `saskarne.cjs ekrani`.

Automātiski „OK/KĻŪDA” testi:

| Fails | Ko pārbauda | 0.17.0 |
|---|---|---|
| `saskarne.cjs 8111 sakums` | Šūnas, soļi, vērtības, nederīga ievade, tastatūra | Izturēts |
| `saskarne.cjs 8111 dalibnieki` | 1 un 4 dalībnieki, vārdi, atsevišķs starts, tests, pilnekrāns | Izturēts |
| `saskarne.cjs 8111 iestatijumi` | Cilnes, visu vērtību saglabāšana, noklusējums, IR, 0.13.0 dati | Izturēts |
| `saskarne.cjs 8111 dialogi` | Iziešana un restarts sērijas laikā, taustiņi, kameru izslēgšana | Izturēts |
| `saskarne.cjs 8111 statusi` | Daļēja gatavība, nav mērķa, pogu pieejamība | Izturēts |
| `saskarne.cjs 8111 valoda` | LV/EN maiņa arī sērijas laikā, padomi, decimālzīme | Izturēts |
| `saskarne.cjs 8111 ekrani` | 11 ekrānu izmēri abās valodās: pārklāšanās, nogriezti teksti, pogu izmērs | Izturēts |
| `saskarne.cjs 8111 druka` | Mērķu lapas | Izturēts |
| `faze2.cjs 8111 pauze`, `kamera`, `saglabat`, `valoda`, `izkartojums` | 0.13.0 funkcijas | Izturēts |
| `izglitiba.cjs 8111 logika` | Tūkstošiem ģenerētu uzdevumu: ir risinājums, vērtējums un padoms pareizs; jautājumu dati | Izturēts |
| `izglitiba.cjs 8111 rezims` | Režīmu izvēle, saglabāšana, „Atpakaļ”; nekas netiek prasīts no interneta un kameras; serveris tīklā tikai ar `tikls` | Izturēts |
| `izglitiba.cjs 8111 pieskariens` | Visi 6 uzdevumi 3 līmeņos ar emulētu pieskārienu: pareizi, nepareizi, otrs mēģinājums; plauksta | Izturēts |
| `izglitiba.cjs 8111 tastatura` | Visi uzdevumi tikai ar tastatūru | Izturēts |
| `izglitiba.cjs 8111 stunda` | 3 grupas, punkti, laiks, kopsavilkums, reakcijas mērījumi | Izturēts |
| `izglitiba.cjs 8111 jautajumi` | Skolotāja jautājumi no teksta un faila, bojātas rindas, HTML drošība | Izturēts |
| `izglitiba.cjs 8111 pieejamiba` | axe visiem uzdevumiem un kopsavilkumam, šaušanas valodas aizliegums | Izturēts |
| `izglitiba.cjs 8111 ekrani` | 12 izmēri no 320×640 līdz 3840×2160, abās valodās | Izturēts |
| `biblioteka.cjs 8111 logika` | Aktivitāšu pārbaude, meklēšana, demonstrāciju kopijas, svešu failu atpazīšana | Izturēts |
| `biblioteka.cjs 8111 redaktors` | Izveide, kļūdu paziņojumi, labošana, nesaglabāts darbs, stunda ar savu aktivitāti | Izturēts |
| `biblioteka.cjs 8111 biblioteka` | Meklēšana, filtri, dublēšana, dzēšana, divas cilnes, 0.16.0 jautājumu pārnešana | Izturēts |
| `biblioteka.cjs 8111 fails` | Eksports, imports, bojāti faili, CSV, Windows-1257 | Izturēts |
| `biblioteka.cjs 8111 drosiba` | HTML aktivitātēs, pilna krātuve, bojāti dati | Izturēts |
| `biblioteka.cjs 8111 pieejamiba` | axe abās valodās, darbs tikai ar tastatūru | Izturēts |
| `biblioteka.cjs 8111 ekrani` | 12 izmēri no 320×568 līdz 3840×2160, abās valodās | Izturēts |
| `demo.cjs` | [Publiskā demonstrācija](DRYRAY_DEMONSTRACIJA.md): 6 izmēri, Chromium un WebKit; palaiž GitHub Actions | Izturēts |
| `stabilitate.cjs 8111 bezsaiste` | Darbs bez interneta, manuālā noteikšana, atkārtota ielāde | Izturēts |
| `stabilitate.cjs 8111 navigacija` | Pārlūka „Atpakaļ”, pārlādēšana, atcelta palaišana, fokuss | Izturēts |
| `stabilitate.cjs 8111 kludas` | Paslēpts logs, pilna krātuve, nedroša adrese, neparedzēta kļūda | Izturēts |
| `stabilitate.cjs 8111 pieejamiba` | axe pārbaude visiem ekrāniem, treniņš tikai ar tastatūru, augsts kontrasts | Izturēts |
| `stabilitate.cjs 8111 mobilais` | Skārienvadība, pogu izmērs, aizmugurējā kamera, pagriešana | Izturēts |
| `stabilitate.cjs 8111 ilgums` | 12 treniņi pēc kārtas: nekas neuzkrājas, kameras izslēdzas | Izturēts |
| `licences.cjs` | Katrs resurss un bibliotēka ir licenču sarakstā | Izturēts |
| `valodas.cjs` | Katram tekstam ir abas valodas, nav tekstu ārpus vārdnīcas | Izturēts |
| `versija.cjs` | Versijas numurs sakrīt visos failos | Izturēts |

`suite.cjs` grupas `score`, `bias`, `noise` un `ir` palaistas gan ar 0.13.0, gan 0.14.0. Punkti un nobīdes sakrīt, tātad saskarnes maiņa uztveršanu neietekmē. Kļūdas K1–K6 paliek.

**Trāpījumi ap mērķi (0.32.0), jāpārbauda ar īstu aprīkojumu:** ar „Tvert” 20 šāvieni uz lapas un 20 garām (pa visām pusēm, arī uz tumšas un gaišas sienas); 2 minūtes bez šaušanas, kamēr istabā pārvietojas cilvēki (viltus šāvienu nedrīkst būt); divi mērķi vienā kamerā; ar „Netvert” viss kā iepriekš. Līdz šim tikai imitēta kamera (`apkart.cjs`).
### Zonu lapu vingrinājumi (0.37.0), jāpārbauda praksē

1. Izdrukā lapu, ko nosauc izvēles logs, A4 100% mērogā.
2. Šauj katrā zonā un salīdzini punktus ar lapu (silueta A/C/D, ķīlnieks, sektoru dubultā un trīskāršā josla).
3. Pārbaudi, vai uz tumšajām figūrām lāzera punktu uztver tikpat labi kā uz gaišā fona, ar abām kamerām.

### Vingrinājumi un dueļi (0.32.0)

`drilli-logika.mjs` pārbauda shēmu, rezultātus un neizšķirtus; `drilli.cjs` iziet visus 14 jaunos veidus no starta līdz rezultātam ar imitētu kameru, arī telefona izmēros un abās valodās. Ar īstu aprīkojumu jāpārbauda: signāla skaļums, priekšlaicīga šāviena pamanīšana, 2–4 lapas vienas kameras skatā, reakcijas laika ticamība.

### Mērķu bibliotēka (0.36.0)

`lapas.cjs` (imitēta kamera): zonas rāmī, komplekti ar kodiem, lapās nav sarkana, bibliotēka 1366 un 390 px abās valodās, vadības lapa sāk, aptur un notīra. `vadibas-lapa.mjs`: aprēķināti kadri vadības lapas pogām (nenolasīts kods, ieslīdošs un turēts lāzers, gaismas laukums, vājš punkts, roka, noņemta un pārvietota lapa, IR). Jāpārbauda praksē: izdrukātas lapas 100% mērogā, vadības lapa ar lāzeru.

### Projektora mērķis (0.34.0)

`projektors.cjs`: imitētā kamera filmē pašu projektora logu; kalibrēšana ar apļiem un ar roku, atskaite, viens un divi šāvēji, zaļš punkts, LV/EN, 390 px. Jāpārbauda ar īstu aprīkojumu: (1) logu ievelc projektorā, pilns ekrāns; (2) „Kalibrēt” izdodas gaišā un tumšā telpā; (3) 10 šāvieni pa plāksnēm no 5 m, saskaita ieskaitītos; (4) 2 minūtes bez šaušanas, neviena viltus šāviena; (5) tas pats matētā un glancētā monitorā, staru nevirzot pret cilvēkiem.

## E. Izglītības režīms ar īstām ierīcēm

Vēl nav veikts. Lāzers nav vajadzīgs.

| Nr. | Pārbaude | Sagaidāmais |
|---|---|---|
| E1 | Interaktīvā tāfele: visi 6 uzdevumi ar pirkstu un pildspalvu | Atzīme parādās tur, kur pieskaras |
| E2 | Tāfele: plauksta vai otrs skolēns pieskaras vienlaikus | Lieka atzīme neparādās |
| E3 | Teksts un laukums no klases aizmugures | Uzdevumu var izlasīt |
| E4 | Zemāko pogu aizsniedzamība jaunākiem skolēniem | Visas pogas aizsniedzamas |
| E5 | Planšete un telefons, stāvus un guļus | Nekas nav nogriezts, lapa neritinās, velkot krustiņu |
| E6 | Reakcijas laiks vienā ierīcē, 10 mērījumi | Vērtības ticamas un savstarpēji salīdzināmas |
| E7 | Viena stunda ar skolotāju | Skolotājs pats palaiž uzdevumu un sagatavo savus jautājumus |
| E8 | Skolotājs planšetē izveido aktivitāti, eksportē un importē to citā datorā | Aktivitāte strādā bez papildu soļiem |

## F. Fiziskie testi

**Fizisko testu saraksts kopumā vēl nav izturēts**; tabulā ir līdzšinējās praktiskās pārbaudes.

| Datums | Versija | Kas pārbaudīja | Rezultāts |
|---|---|---|---|
| 2026-12-23 | 0.21.0, Cloudflare testa vide | Jānis, īsta kamera | Nav izturēts: mirgošana pirms BOOT, melns video, nav kameras izvēles. Trāpījumus nevarēja pārbaudīt ([J1–J3](DRYRAY_SASKARNE_SALIDZINAJUMS.md)) |
| 2026-12-23 | 0.21.1, Cloudflare testa vide | Jānis, web kamera Logi C270, sarkans lāzers | Daļēji: kamera, sarkanā lāzera uztveršana, „Kamera / Grafiskais” un kalibrācija strādāja; atrasti P1–P11 ([saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 8. sadaļa). Kopumā vēl nav izturēts |
| 2026-12-25 | 0.27.0, testa vide, telefons kā datora kamera | Jānis, īsts telefons un lāzers | Izturēts: savienojums arī mobilajos datos, kameras attēls, lāzera uztveršana, vairāki mērķi, aptumšotā ekrāna režīms; iepriekšējo funkciju bojājumus nekonstatēja. Telefona modelis un lāzera krāsa nav pierakstīti |

Jāpārbauda ar 0.28.0: dalībnieka telefons (QR no dalībnieka loga, punkti sakrīt ar datoru, divi telefoni reizē, savienojums pēc telefona ekrāna nobloķēšanas).

Jāpārbauda ar 0.29.0: pieteikšanās ar QR no vairākiem īstiem telefoniem reizē, arī mobilajos datos; saraksta lejupielāde un atvēršana Excel.

Jāpārbauda ar 0.30.0: dalībnieka telefonā atskaite, „UGUNI!”, laiks, pilnekrāns, ekrāns neaizmieg, telefons guļus.

Jāpārbauda ar 0.31.0 ar 2 un vairāk īstiem telefoniem: pieteikšanās, klātbūtne un apstiprinājums, vieta, sērija, nodarbības beigas; telefona pārlāde un bloķēšana; mobilie dati; vadītāja lapas pārlāde.

Jāatkārto ar 0.21.4: P1–P11; īpaši auto kalibrācija, ekspozīcijas slīdnis, mērķa pakustināšana sērijā un šāvienu uztveršana ar sarkano lāzeru pēc kalibrācijas. Ar ELP global shutter kameru vēl nav pārbaudīts; auto kalibrācijas labojums maina arī IR profila slieksni.

Jāpārbauda ar 0.21.5 telefonā un datorā: kalibrēšanas logs un „Neveikt kalibrēšanu”; kalibrācija, telefonu noliekot nekustīgi; šāvieni ar sarkano lāzeru pēc kalibrācijas; mērķa pakustināšana treniņā (paziņojums, neieskaitīti šāvieni, atjaunošanās); rezultāta pieskāriens; saglabātās izvēles pēc lapas pārlādes.

Jāpārbauda ar 0.21.6: pa 5 šāvieniem melnajā, pelēkajā un baltajā ar ieslēgtu un izslēgtu „Sarkanais uz gaiša fona” (telefonā un datorā); vai roka vai sarkans priekšmets kadrā nerada šāvienu.

### Agrākā pieredze pēc Jāņa vārdiem

Šo 2026-12-22 pastāstīja Jānis. Tie nav šeit izmērīti rezultāti, un nav zināms, ar kuru versiju tie iegūti.

- Ar ELP global shutter kameru trāpījumi reģistrējās.
- Ar parastu web kameru reģistrējās tikai sarkanais lāzers.

Kods min ELP OV9281 un 780 nm IR lāzeru, bet precīzs modelis un lāzers vēl jāapstiprina. Šīs divas kombinācijas ir pirmās, ar ko atkārtot F3, F5, F6 un F7.

### Drošība

- Lietot tikai treniņa lāzeru ar zināmu, acīm drošu klasi. Nekad nevērst to pret cilvēkiem vai spoguļojošām virsmām.
- IR stars nav redzams, tāpēc ar to rīkoties īpaši uzmanīgi un ievērot ražotāja norādes.
- Pārliecinies, ka ierocis neizmanto īstu munīciju.

### Pieraksts katram testam

Datums, versija (commit), kamera, pārlūks, attālums, apgaismojums, lāzera tips, iestatījumi, rezultāts, ekrānuzņēmums.

| Nr. | Tests | Darbības | Sagaidāmais |
|---|---|---|---|
| F1 | Kameras saraksts | Pievieno 1, 2 un vairāk kameru | Visas redzamas ar pareizo attēlu |
| F2 | Kameras atvienošana | Atvieno darba laikā | Skaidrs paziņojums, darbu var atjaunot |
| F3 | Kalibrācija | Mērķis 2, 3 un 5 m attālumā, taisni un leņķī | Kodi 4/4, robeža sakrīt ar lapu |
| F4 | Drukas mērogs | Izmēri ārējo rāmi | 186 × 273 mm |
| F5 | Precizitāte | 10 punkti zināmās vietās | Pierakstīt nobīdi milimetros |
| F6 | Reģistrācija | 50 impulsi vienā mērķī | Pierakstīt neieskaitītos |
| F7 | Viltus trāpījumi | 5 minūtes bez lāzera | 0 trāpījumu |
| F8 | Apgaismojums | F6 un F7 tumšā, parastā un saulainā telpā | Pierakstīt atšķirības |
| F9 | Bloķēšana (K1) | Balta drukas mala, dažādi attālumi | Logs bez lāzera nerāda „Lāzers noķerts” |
| F10 | IR profils | IR kamera ar un bez manuālas ekspozīcijas | Trāpījumi tiek ieskaitīti |
| F11 | Vairāki šāvēji | 2 un 4 mērķi vienā kamerā | Trāpījumi nonāk pareizajā logā |
| F12 | Vairākas kameras | 2–4 kameras 15 minūtes | Attēls nesastingst |
| F13 | Ilgstoša darbība | 60 minūtes | Nav palēnināšanās |
| F14 | Projektors un planšete | Atver uz abiem | Punkti salasāmi |

F5–F7 robežvērtības jānosaka pēc pirmajiem mērījumiem kopā ar projekta īpašnieku.

**0.33.0, nodarbība (nav pārbaudīts ar īstiem telefoniem):** 1 pozīcija, 2 telefoni, 2 sērijas: uzņemšana no zvaniņa, drošības noteikumi, izloze, „Tu esi nākamais”, „Esmu pozīcijā”, atļauja, „Sākt visiem”, „Atstāj pozīciju”, nākamais, „Izlaist”, „Izslēgt”, vēsture telefonā.

## V0.46.2 aprobācija

[34 ekrānuzņēmumi](ekranuznemumi/audits/v0.46.2/) · [30 mācību attēli](../app/assets/course/) · [14 atvērtie funkcionālie uzdevumi](DRYRAY_NEATRISINATIE.md#v0460-aprobācija--14-claude-funkcionālie-uzdevumi)

Atver [testa vidi](https://dryray-tests.cadet-latvia.workers.dev) un pārbaudi atzīmi „TESTA VIDE · 0.46.3”. Izvēlnē atver „Apmācība”. Atkārto LV un EN datorā un telefonā, arī horizontāli. Visur pārbaudi pilnas attēlu malas, DR zīmogus un pogu pieejamību. Pieskaries attēlam, lai atvērtu to pa visu ekrānu. Pieskaries vēlreiz, lai divkāršotu mērogu. Pārbīdi attēlu un aizver ar ×. Atbildi izvēlies ar burtu vai nosaukumu. Telefonā portretā A un B ir augšā, C centrā zem tiem.

- [ ] M01. Pāršķir visus četrus drošības likumus. Salīdzini numuru, virsrakstu un atbilstošo attēlu.
- [ ] M02. Katrā no trim pozīcijām pārbaudi 7 mazos numurus un atbilstošās saraksta pogas. Pagriežot telefonu, numuriem jāpaliek savās vietās.
- [ ] M03. Pārbaudi sadaļas nosaukumu „Precīzas šaušanas pamatprincipi”. Izvēlies A, C un B. A un C jāparāda atšķirīgi kļūdu skaidrojumi, B jāatzīmē kā pareizā atbilde. Pirms izvēles atbilde nav redzama.
- [ ] M04. Pāršķir acu kartītes turp un atpakaļ. Secība ir abas acis, labā, kreisā. Apakšējai shēmai un parakstam jāmainās reizē ar kartīti.
- [ ] M05. Pēc elpošanas soļiem izvēlies visas trīs pirksta kartītes. Pārbaudi attēlu, nosaukumu un atbildes atzīmi. Telefonā pogai jāaizņem viss attēla augstums.
- [ ] M06. Pārbaudi jauno nosaukumu un tekstu. Velc slīdni cauri abiem posmiem. Pirmajā jāizceļas zilajam 1, otrajā oranžajam 2. Attēls nedrīkst deformēties.
- [ ] M07. Pāršķir 14 komandas. Skaitītājs ir augšā pa kreisi, komandas centrā.
- [ ] M08. Atver kļūdu galeriju. Pāršķir visus 10 attēlus, īpaši pārbaudi 3. un 6. paraksta beigas. Atgriezies iepriekšējā kartītē. Atbilžu pogu nav.
- [ ] M09. Pēdējā solī pārbaudi lielā ķeksīša parādīšanos. Ar samazinātu kustību tas ir statisks. Dalībnieka režīmā pārbaudi arī kursa pabeigšanu pēc visu kartīšu apskates.
- [ ] M10. No sākuma un pēc dalības beigām atver QR priekšskatījumu. Galvenē jābūt pilnam DRYRAY logo un aizvēršanas pogai. Skenera pieslēgšana vēl ir izstrādē.

Turpini ar [iepriekšējiem 15 punktiem](#v0461-aprobācija). D06 ilustrācijas pārbaudi pēc M01 un M05, D11 aizstāj M06, D16 un D24 papildina M10. Pie katras neatbilstības norādi numuru, ierīci, valodu un ekrānuzņēmumu.

### English verification

Open [the test site](https://dryray-tests.cadet-latvia.workers.dev), check version 0.46.3 and select Training. Repeat in English and Latvian on desktop and phone, including landscape. Check image edges, DR marks and control visibility. Tap an image for full screen, tap again for 2× zoom, pan and close with ×. Select answers using the letter or label. On portrait phones, C is centred below A and B.

- [ ] M01. Compare all four safety rules with their numbers, headings and images.
- [ ] M02. Try all seven markers and matching list buttons in each of the three positions. Rotate the phone and check alignment.
- [ ] M03. Check the principles heading and select A, C and B. A and C give distinct explanations. Only B is correct. No answer is shown initially.
- [ ] M04. Browse both ways through both eyes, right eye and left eye. The caption and lower diagram must match each card.
- [ ] M05. After breathing, select each of the three finger cards and check the image, label and feedback. On portrait phones the answer button must match the image height.
- [ ] M06. Check the new heading and text. Move the slider and verify that blue 1 and orange 2 light up in sequence without distorting the image.
- [ ] M07. Browse all 14 commands. Check the top-left counter and centred command.
- [ ] M08. Browse all ten examples, check captions 3 and 6 in full and go back one card. There are no quiz answers here.
- [ ] M09. Check the large animated tick and its static reduced-motion state. Complete the participant course after viewing all cards.
- [ ] M10. From Home and after participation ends, open the QR preview. Verify the full logo, close button and absence of a heading. Scanning is pending.

Repeat the previous checks. D03 notifications must clear settings, D04 the menu close icon stays visible, D05 rule numbers sit beside titles, D06 see M01/M05, D07 see M07, D10 each step starts at the top, D11 see M06, D12 phone camera settings are reachable, D13 check full print previews and A4 at 100%, D14 check chart markers, D15 join below language selection, D16 preview animation and M10, D18 layouts for 1–4 positions, D24 QR after completion and M10, D25 manual entry with keyboard open. Report the ID, device, language and screenshot.

## V0.46.1 aprobācija

[Testa vide](https://dryray-tests.cadet-latvia.workers.dev) · [Prasību reģistrs](DRYRAY_PLANS.md#jāņa-prasību-reģistrs)

V0.46.2 pārbaudē izmanto aktuālo versijas atzīmi un M01–M10 precizējumus. Atkārto LV un EN, datorā un telefonā. Ja kas traucē, pieraksti D numuru, ierīci un darbību, pievieno ekrānuzņēmumu.

- [ ] **D03 · Vadītājs → kameras skats.** Brīvā un aizņemtā pozīcijā atver iestatījumus. Paziņojumam jāatstāj redzams pirmais lauks un pogas arī pilnekrānā.
- [ ] **D04 · Sākums → izvēlne.** Telefonā nospied aizvēršanas pogu. Krustiņam jāpaliek redzamam uz tumša fona, nospiežot jāparādās sarkanai malai.
- [ ] **D05 · Apmācība → drošība.** Pāršķir visus četrus likumus. Numuram jābūt blakus virsrakstam, arī garais ceturtais teksts jāredz pilnībā.
- [ ] **D06 · Apmācība → ilustrācijas.** Apskati roku, skavu un pirksta attēlus. Pārbaudi proporcijas un to, vai atzīmes neaizsedz detaļas.
- [ ] **D07 · Apmācība → komandas.** Pāršķir visas 14 komandas abos virzienos. Salīdzini pirmo ar 13. un 14. Bez paskaidrojuma pogām joprojām jābūt ērti sasniedzamām.
- [ ] **D10 · Apmācība → garš solis.** Ritini līdz apakšai, spied „Tālāk”, tad „Atpakaļ”. Katram solim jāsākas ar redzamu virsrakstu. Izmēģini arī horizontāli.
- [ ] **D11 · Apmācība → interaktīvā pamācība.** Pārvieto slīdni. Pārbaudi rāmi, leģendu un statusa tekstu abās fāzēs. Kustības virziena kļūda paliek atvērta.
- [ ] **D12 · Telefonā → Trenēties → kameras iestatījumi.** Atver dialogu, ritini līdz pēdējai izvēlei un aizver. Visiem laukiem jābūt sasniedzamiem, izvēlēm jāsaglabājas.
- [ ] **D13 · Mērķi drukāšanai.** Telefonā bez tālummaiņas apskati visas četras lapas un to stūrus. Datorā pārbaudi A4 drukas priekšskatījumu un izdruku 100% mērogā.
- [ ] **D14 · Mans progress.** Ar esošiem datiem izvēlies dažādus līnijas punktus un stabiņus. Vertikālajai līnijai jāpārvietojas līdzi izvēlētajai vērtībai.
- [ ] **D15 · Sākums.** Zem LV/EN atrodi „Pievienoties nodarbībai”. Atver to un pārliecinies, ka īso kodu joprojām var ievadīt.
- [ ] **D16 · Pievienošanās → QR.** Atver un aizver pilnekrāna maketu. Skaties, vai ēna seko sarkanajai līnijai abos virzienos. „Izstrādē” makets kameru neieslēdz.
- [ ] **D18 · Vadītājs → Dalībnieki → Pozīcijas.** Apskati 1–4 pozīcijas, maini loga platumu. Kartītēm jāaizpilda rinda, četrām vidējā platumā jāveido 2 × 2 režģis.
- [ ] **D24 · Dalībnieks → dalības beigas.** Pārbaudi, ka līdzās īsā koda iespējai ir QR poga. Atver to un salīdzini ar D16.
- [ ] **D25 · Vadītājs → Pievienot dalībnieku → Dalībnieks bez telefona.** Fokusē uzvārdu, pārbaudi kļūdas tekstu un abas pogas arī ar atvērtu ekrāntastatūru. Lauki un pogas nedrīkst pārklāties.

## Aprobācijas režīms (automātiski, ar imitāciju)

`cd tests/audits && node visi.cjs aprobacijas-`: slēdzis, divu logu sinhronizācija, soļi, bezsaiste, konflikti, kļūdas, skati trīs platumos, publiskā būve bez paneļa. Nenosedz: īsts telefons, īsts GitHub.

## Vizuālā regresija

### Praktiskās aprobācijas pārbaude 0.46.1

Pēc sagatavošanas mapē `tests/audits` papildus palaid `node dizaina-aprobacija.cjs`. Darbojas lokāli portā 8137. LV un EN logi 390×844, 1366×768, 320×568 un 844×390. Ja jāatkārto viena kombinācija, `DESIGN_CASE` filtrē pēc platuma un valodas, piemēram, `^390-lv$`. Pilnajai izpildei filtru noņem.

Pārbaude saglabā attēlus jaunā `shots/aprobacija-*` mapē. Apskati komandas, pirksta attēlus, skenera abas kustības fāzes, kameras dialogu, grafiku, izvēlni, īso kodu, dalības noslēgumu, pozīcijas un manuālo anketu. Pozīcijām, dialogam, grafikiem un noslēgumam lieto izolētus programmas komponentus ar imitācijas datiem. Testa pārlūks pievieno tikai lokālus eksportus. Pārbaudi arī reālo plūsmu ar `npm test`. Drukas emulācijā pārbauda četras A4 lapas. Lietotāja ekrānuzņēmumus repozitorijā nepievieno.

### Pilnā matrica

No tests/audits pēc npm ci un CHROME iestatīšanas palaid šīs komandas secīgi.

```sh
npm test
node demo.cjs
node vizualais.cjs
```

Ja datoram nepietiek atmiņas trim pārlūkiem, iestati AUDIT_SERIAL=1. Tas maina tikai paralēlo grupu skaitu.
AUDIT_CPU=1 ir diagnostikas režīms ar izslēgtu GPU testa pārlūkā (lib.cjs).
Termiņi un pārbaudes paliek spēkā. Windows valodas pārbaude ceļam pirms salīdzinājuma lieto slīpsvītras arī apakšmapēs.

Vizuālais tests palaiž vietējo serveri portā 8127 un izveido jaunu shots/visual-* mapi.
Pārbauda LV un EN 320, 360, 375, 390, 430, 768, 1024, 1366 un 1920 px, arī 844×390 un 390×340.
Pēdējais atdarina mazāku redzamo laukumu. VISUAL_DETAIL=1 pārbauda tikai 390×844 un 1366×768.
Šajos izmēros papildus iziet 17 apmācības skatus, datorā arī nederīgu anketu un garu izdomātu vārdu.
Pārbauda obligātos elementus, tukšus skatus, JS kļūdas, horizontālās robežas un viena vecāka vadīklu krustojumus pa teksta rindām.
Šūnu nošķelto stūru tukšās zonas neuzskata par pārklāšanos. Fiksētās joslas, izvēlnes, animācijas, daudzrindu tabulas un dažādu konteineru pārklāšanos papildus vērtē vizuāli.

Salīdzinājumam norādi atsauču mapi kā pirmo argumentu, piemēram, `node vizualais.cjs ../../docs/ekranuznemumi/audits/v0.46.1` (99 kandidāta attēli, vēl gaida aprobāciju).
Mapē kandidats glabājas starpposma attēli pirms versijas maiņas. Abas kopas gaida apstiprinājumu.
Papildus vizuāli pārbaudi drukas priekšskatījumu, lokāli ģenerētās testa vides zīmi un koda ievadi samazinātā logā.
Attēlu salīdzināšana ir precīza PNG baitu pārbaude atlasītajiem LV datora un telefona, EN planšetes un mazā telefona skatiem.
Dinamiskos BOOT, apmācības soļus un izstrādātāja cilnes pārskata manuāli. Izmanto to pašu Chrome versiju, OS un fontus.
Izmeklē katru atšķirību, salīdzinot jauno attēlu ar atsauci blakus. Pievērs uzmanību valodai, versijas tekstam, izvietojumam un vadīklu skaitam.
0.46.0 pārbaudē konstatēti divi Chrome malu nogludināšanas varianti failā `1366-768-lv-dalibnieki.png`. Abus saglabā salīdzināšanai mapēs `v0.46.0` un `kandidats`. Atšķīrās tieši 10 pikseļi divu numuru zīmju malās (x 261–262 un 715–716, y 450–453). Ja tests ziņo par atšķirību, pārbaudi visu failu pret abiem variantiem. Citas atšķirības izmeklē atsevišķi. Tests vienmēr salīdzina ar norādīto mapi, bez pielaides.
Ja trūkst atsauces, tests ziņo par kļūdu. Attēlus nepārraksta. Apstiprināto mapi nosaka tikai pēc Jāņa lēmuma.

Dzīvas nodarbības attēlus ģenerē arī aprobacija.cjs, pieteiksanas.cjs, dalibnieks.cjs, savienojums.cjs un ekrans.cjs.
Tie jāapskata atsevišķi, jo laiki, QR un sesijas dati mainās. Īstu ierīču, fiziskas kameras un tastatūras pārbaudes reģistrē atsevišķi.
