# DRYRAY: produkts

2026-12-23. Maksas lāzera treniņu sistēma pārlūkā (CADET.LV), latviski un angliski. Cilvēks trenējas pats vai vadītājs vada grupu, un no vairākām ierīcēm var salikt trasi.

## 1. Aprīkojums

| Līmenis | Saturs |
|---|---|
| Pamats | Dators, web kamera, sarkanais lāzers, drukāti mērķi |
| Ieteicams | Speciāla kamera (global shutter) un IR lāzers |
| Trasei | Telefoni kā papildu stacijas ar sarkano lāzeru |
| Pēc 1.0 (Jāņa lēmums 01.01.2027.) | Arduino un citi sensoru mērķi |

Sākumā pārdod programmu; aprīkojumu izvērtēs vēlāk.

## 2. Uzbūve

```text
kamera → DZINĒJS → notikums „trāpījums: kur un kad” → treniņi, dueļi, trases → rezultāti → progress, pārskati
```

Dzinējs ir atsevišķa daļa, ko var uzlabot vai nomainīt, nepārbūvējot pārējo. Tagad lieto esošo. Telefona stacija un sensora mērķis sūta tāda paša veida notikumus.

## 3. Divas vides

Viesa režīma nav. Vidi izvēlas ekrānā „Kas trenējas?”.

### Individuālā

| Veids | Ko vērtē |
|---|---|
| Precizitāte | Punktus |
| Ātrums | Laiku līdz trāpījumiem |
| Precizitāte un ātrums | Abus |
| Uz signālu | Reakcijas laiku |
| Brīvais | Tikai rāda trāpījumus |
| Taktiskie: šaut / nešaut, secība | Pareizos mērķus, kļūdas, laiku |
| Trase | Visu pa vairākām vietām |

Individuāli var trenēties arī ar draugu (2–4, katram savs mērķis, viena kamera).

**Dueļi (2–4, katram savs mērķis)**

| Duelis | Uzvar | Ja vienādi |
|---|---|---|
| Precizitātes | Vairāk punktu | Īsāks laiks, tad neizšķirts |
| Ātruma | Pirmais, kas trāpa noteikto reižu skaitu | Vairāk punktu |
| Jauktais | Vairāk punktu uz sekundi | Vairāk punktu |
| Reakcijas | Vairāk uzvarētu kārtu (pirmais trāpījums pēc signāla) | Mazāks vidējais laiks |
| Secības | Pirmais, kas izpilda secībā | Mazāk kļūdu |
| Izslēgšanas | Pēdējais palicis; katrā kārtā izkrīt vājākais | Papildu kārta |

Dueli var rīkot pie vienas kameras ar vairākiem mērķiem, ar vairākām kamerām vai ar telefonu.

Vēl: **DRYRAY Studio** (savi treniņi, trases un pasākumi, arī ar draugiem), dienas izaicinājums, pamatkurss, progress un rekordi.

### Vadītāja

Vienlaicīgās pozīcijas: 1–8 (Jāņa lēmums 29.12.2026.; testa vidē kopš 0.71.0).

Viss tas pats grupai, un: dalībnieki un grupas, nodarbības, trases, rezultātu tabula, PDF un CSV. Dalībniekam kontu neprasa. Pēc nodarbības viņš noskenē savu QR, redz pārskatu un, ja viņam ir konts, saglabā sev.

### Vēsture un analīze (kopš 0.23.0)

Abās vidēs pabeigtās sērijas ar punktiem glabā ierīcē: grafiki, filtri, šāvienu atskaņošana un kopā sākto sēriju salīdzinājums. Vadītājam arī dalībnieku grupas un salīdzinājums. Sinhronizācija starp ierīcēm ir 04. posmā.

### Treniņa attēls: kamera vai grafika

Jāņa prasības, 2026-12-23, abām vidēm. Realizētas 0.21.1; ar īstu kameru vēl nav apstiprinātas.

- Saglabā abus attēlojumus: reālās kameras skatu ar trāpījumiem un grafisko mērķi.
- Lietotāja izvēle **«Kamera / Grafiskais»** (angliski «Camera / Graphic»).
- Noklusējums ir kameras skats. Tā faktisko gatavību apstiprina fiziskajās pārbaudēs.
- Kameras skatā kalibrētajam taisnstūrim rāda robežu un diezgan caurspīdīgu zilganu pildījumu, lai skaidri saprotams mērķa novietojums un orientācija. Augšu rāda tumšāka josla, bulta un uzraksts „AUGŠA”.
- Iestatījumos slēdzis kodu marķējumu ieslēgšanai un izslēgšanai. Tāds jau ir („Iestatījumi” → „Sērija” → „Mērķa kodu norādes”); tas jāsaglabā un jāpārbauda kopā ar jauno kameras skatu.
- Saskarnes pārbūve neatsakās no sākotnējās funkcionalitātes. Apstiprināto jauno dizainu, navigāciju, drošības paziņojumu un oriģinālo logotipu saglabā.
- Atšķirības no sākotnējās versijas un to kategorijas ir [salīdzinājumā](DRYRAY_SASKARNE_SALIDZINAJUMS.md). Nevienu no tām neizņem no izstrādes plāna bez Jāņa apstiprinājuma.

#### Vizuālās atsauces

| Kameras skats | Grafiskais skats |
|---|---|
| ![Kameras skats ar atrastiem kodiem un kalibrēto taisnstūri](atsauces/kameras_skats.png) | ![Grafiskais mērķis](atsauces/grafiskais_skats.png) |

Abus attēlus Jānis pievienoja kā dizaina koncepcijas paraugus. Pēc krāsām un zīmējuma tie atbilst 0.20.x ekrāniem. Sākotnējā D3 versija sērijas laikā izskatījās [šādi](atsauces/sakotneja_D3_serijas_laika.png) (imitēta kamera).

### Mērķi, spēles un projektors (Jānis, 2026-12-25)

- Vingrinājumi trīs grupās: taktiskie (laiks, signāls), precizitāte un spēles; individuālajā un vadītāja vidē.
- Mērķu bibliotēka: drukājami DRYRAY mērķu komplekti pa 4 ar logo, arī kontroles lapas.
- Projektora mērķi ar animāciju jaunā logā; ja iespējams, arī monitora ekrānā. Ar īstu lāzeru nav pārbaudīts.

Sīkāk [05. uzdevumā](uzdevumi/05_vingrinajumi_duelji.md), stāvoklis [prasību reģistrā](DRYRAY_PLANS.md#jāņa-prasību-reģistrs).

## 4. Drošība

- Fiziskās darbības un drošības pārbaudes ar īstu aprīkojumu ir obligāts nosacījums, pirms produktu nodod reālai lietošanai.
- Tikai treniņu lāzera ierīces; lietotājs pārliecinās, ka ierocis neizmanto īstu munīciju (par pašu telpu programma neko neapgalvo); uz cilvēkiem netēmē.
- **Animācija pirms uzdevuma** abās vidēs: brilles, netēmē uz cilvēku, nav munīcijas, ierīci vērš tikai mērķa virzienā; IR lāzeram atsevišķs brīdinājums, jo staru neredz un acs pati neaizveras.
- Īsa, beidzas ar apstiprinājumu. „Vēlreiz” tam pašam uzdevumam to neatkārto.

## 5. Ierīces un dati

| Situācija | Kā strādā |
|---|---|
| Ir internets | QR; savienošana ar Apps Script starpniecību, dati pa WebRTC |
| Wi-Fi bez interneta | QR abos virzienos, tiešs savienojums |
| Savienojums pazudis | Rezultāti gaida ierīcē un aiziet vēlāk vai pāriet ar QR |

- Google Drive (`drive.appdata`): progress visās ierīcēs; vadītājam arī nodarbību dati ar dalībnieku vārdiem, viņa paša Drive (L37, 01.01.2027.).
- Viss treniņš, arī mērķa atrašana un lāzera uztveršana, strādā bez interneta (L36).
- Apps Script: sākuma serveris (savienošana, licences, izmēģinājumi). Cits serveris, kad ar to nepietiek.
- Video neieraksta un serverī neglabā. Telefona kā kameras tiešraide iet tieši starp lietotāja ierīcēm (Jānis, 2026-12-24).

## 6. Konti un maksa

Jāņa lēmumi 01.01.2027. (CONTROL L28–L32) aizstāj agrākos par reģistrāciju un trim izmēģinājumiem.

- Reģistrācija un pieslēgšanās 1.0 versijā tikai ar Google kontu. Cita veida reģistrācija (arī ar organizācijas e-pastu) ir nākamajās versijās.
- Lietotāja dati glabājas viņa paša Google Drive.
- Vadītāja vidi atver vadītāja licence; katram vadītājam ir sava (L35). Viena licence vairākiem vadītājiem ir pēc 1.0.
- Licences izsniedz manuāli. Īpašnieka panelī var izsniegt licenču kodus, atlaides un bezmaksas licences. Automatizēta pārdošana ir nākamajās versijās.
- Darbam bez interneta ir licences apliecība uz 30 dienām.
- Viss ir maksas. **2 bezmaksas izmēģinājumi** kontam: viens izmēģinājums ir pabeigts treniņš vai nodarbība. Izmēģinājumam jāpieslēdzas.
- Izmēģinājumos iegūtie dati saglabājas arī pēc to beigām: rezultātus var apskatīt, jaunus treniņus sākt nevar.
- Grupas dalībnieki nemaksā.
- Izstrādes laikā viss ir atvērts bez maksas un bez pieslēgšanās.
- Dalībniekiem vecuma ierobežojuma nav. Bērna kontam līdz 13 gadiem vajag vecāku piekrišanu, ja datus apstrādā uz piekrišanas pamata (Latvijas prasība; pirms pārdošanas pārbauda jurists).

## Dalībnieku personas dati (Jāņa lēmums, 2026-12-24)

- **Vadītāja organizētās nodarbībās dalībnieka vārds un uzvārds ir obligāti.** Segvārdu var lietot tikai individuālajā vidē.
- QR reģistrācijā (03. posms) papildu laukus (grupa, klase, kurss, organizācija) konfigurē vadītājs. Dalībniekam nevajag Google kontu vai reģistrāciju sistēmā.
- Vadītājs redz reģistrētos dalībniekus, var izmantot iepriekš sagatavotas grupas, datus labot un dzēst.
- Dalībnieku dati nedrīkst būt publiski pieejami; piekļuve ir kontrolēta.
- **Glabāšana (2026-12-24):** termiņu konfigurē vadītājs vai organizācija; datus var pārskatīt, labot, eksportēt un dzēst; patvaļīgas automātiskas dzēšanas nav. Lieku datu neprasa. Lietošanas noteikumos skaidrs atbildības sadalījums; juridiski procesi izstrādi neaptur.

## 7. Publicēšana

Izstrādes laikā repozitorijs ir publisks. Pirms pārdošanas to padara privātu, programmu liek, piemēram, Cloudflare ar domēnu dryray.lv (pieejamība nav pārbaudīta).

## 8. Zīmols un ilgtermiņa virzieni (Jāņa lēmums, 29.12.2026.)

Paliek **DRYRAY** nosaukums, esošais logotips un sauklis **„Taktiskā treniņu sistēma”**. Tas neierobežo attīstību: nākotnē drīkst pievienot moduļus, sadaļas un apakšsistēmas ar saviem nosaukumiem un pilnveidot struktūru.

Virzieni: individuālais režīms; vadītāja režīms; DRYRAY Studio; rezultāti un progress; konts un sinhronizācija; organizāciju pārvaldība; apmācības saturs un apguve; interaktīvais ceļvedis. Ierīces: dažādu veidu, bez nepamatotas piesaistes vienam ražotājam.

DRYRAY var attīstīties kā neatkarīga, modulāra programmatūras platforma, kas nav obligāti piesaistīta viena ražotāja aparatūrai. Partneri var nodrošināt savas ierīces un atļautus datu avotus, bet programmatūras, nodarbību, ierīču un rezultātu pārvaldība paliek DRYRAY. Tas nav apstiprināts tehnisks risinājums.

Tas nav apstiprinājums jauniem moduļiem, pārdēvēšanai vai sākuma ekrāna pārbūvei. Idejas: [plāna priekšlikumi NA01–NA27](DRYRAY_PLANS.md#nākotnes-attīstības-priekšlikumi-na01na27).

