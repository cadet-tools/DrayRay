# DRYRAY: produkts

2026-12-23. Maksas lāzera treniņu sistēma pārlūkā (CADET.LV), latviski un angliski. Cilvēks trenējas pats vai instruktors vada grupu, un no vairākām ierīcēm var salikt trasi.

## 1. Aprīkojums

| Līmenis | Saturs |
|---|---|
| Pamats | Dators, web kamera, sarkanais lāzers, drukāti mērķi |
| Ieteicams | Speciāla kamera (global shutter) un IR lāzers |
| Trasei | Telefoni kā papildu stacijas ar sarkano lāzeru |
| Vēlāk | Arduino un citi sensoru mērķi |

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

### Instruktora

Viss tas pats grupai, un: dalībnieki un grupas, nodarbības, trases, rezultātu tabula, PDF un CSV. Dalībniekam kontu neprasa. Pēc nodarbības viņš noskenē savu QR, redz pārskatu un, ja viņam ir konts, saglabā sev.

### Vēsture un analīze (kopš 0.23.0)

Abās vidēs pabeigtās sērijas ar punktiem glabā ierīcē: grafiki, filtri, šāvienu atskaņošana un kopā sākto sēriju salīdzinājums. Instruktoram arī dalībnieku grupas un salīdzinājums. Sinhronizācija starp ierīcēm ir 04. posmā.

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

- Google Drive (`drive.appdata`): progress visās ierīcēs.
- Apps Script: sākuma serveris (savienošana, licences, izmēģinājumi). Cits serveris, kad ar to nepietiek.
- Video no ierīces nesūta.

## 6. Konti un maksa

- Privātie pieslēdzas ar Google; organizācijas ar oficiālajiem e-pastiem.
- Instruktora vidi atver organizācijas vieta vai paša pirkta instruktora licence.
- Viss ir maksas. **3 bezmaksas izmēģinājumi**: viens pabeigts treniņš individuāli vai viena nodarbība organizācijai. Izmēģinājumam jāpieslēdzas.
- Pēc izmēģinājumiem vecos rezultātus var apskatīt, jaunus treniņus sākt nevar.
- Grupas dalībnieki nemaksā.
- Izstrādes laikā viss ir atvērts bez maksas un bez pieslēgšanās.
- Dalībniekiem vecuma ierobežojuma nav. Bērna kontam līdz 13 gadiem vajag vecāku piekrišanu, ja datus apstrādā uz piekrišanas pamata (Latvijas prasība; pirms pārdošanas pārbauda jurists).

## Dalībnieku personas dati (Jāņa lēmums, 2026-12-24)

- **Instruktora organizētās nodarbībās dalībnieka vārds un uzvārds ir obligāti.** Segvārdu var lietot tikai individuālajā vidē.
- QR reģistrācijā (03. posms) papildu laukus (grupa, klase, kurss, organizācija) konfigurē instruktors. Dalībniekam nevajag Google kontu vai reģistrāciju sistēmā.
- Instruktors redz reģistrētos dalībniekus, var izmantot iepriekš sagatavotas grupas, datus labot un dzēst.
- Dalībnieku dati nedrīkst būt publiski pieejami; piekļuve ir kontrolēta.
- **Pirms ieviešanas jāprecizē** glabāšanas termiņi, tiesiskais pamats un privātuma nosacījumi, īpaši nepilngadīgajiem.

## 7. Publicēšana

Izstrādes laikā repozitorijs ir publisks. Pirms pārdošanas to padara privātu, programmu liek, piemēram, Cloudflare ar domēnu dryray.lv (pieejamība nav pārbaudīta).
