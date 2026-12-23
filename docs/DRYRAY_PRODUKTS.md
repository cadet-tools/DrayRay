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

### Treniņa attēls: kamera vai grafika

Jāņa prasība, 2026-12-23, abām vidēm. Vēl nav realizēta (0.20.1 sērijas laikā rāda tikai grafiku).

- Saglabā abus attēlojumus: reālās kameras skatu ar trāpījumiem un grafisko mērķi.
- Lietotājs var izvēlēties, kuru redzēt.
- Noklusējums ir kameras skats. Tā faktisko gatavību apstiprina fiziskajās pārbaudēs.
- Saskarnes pārbūve neatsakās no sākotnējās funkcionalitātes. Atšķirības ir [salīdzinājumā](DRYRAY_SASKARNE_SALIDZINAJUMS.md).

## 4. Drošība

- Tikai treniņu lāzera ierīces; telpā nav īstas munīcijas; uz cilvēkiem netēmē.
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

## 7. Publicēšana

Izstrādes laikā repozitorijs ir publisks. Pirms pārdošanas to padara privātu, programmu liek, piemēram, Cloudflare ar domēnu dryray.lv (pieejamība nav pārbaudīta).
