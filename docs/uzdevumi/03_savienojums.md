# 03. Savienojums starp ierīcēm

## Mērķis
Dators un telefons apmainās ar notikumiem caur internetu, Wi-Fi bez interneta un pēc pārrāvuma.

## Darbi
1. `app/src/connect/`: viens slānis, caur kuru programma runā ar citām ierīcēm; zem tā maināmi transporti.
2. Ziņa: `{"v":1,"type":"hit","eventId":"tel-3:000127","sessionId":"…","deviceId":"tel-3","targetId":"m2","t":0,"u":0.5,"vPos":0.7}`. Ierīce saglabā, sūta, gaida apstiprinājumu; dubultu neieskaita.
3. **Internets:** QR ar īslaicīgu vienreizēju kodu; Apps Script kā starpnieks WebRTC savienojumam; ja tiešs neizdodas, retus notikumus sūta caur Apps Script (tīmekļa lietotnei ir 30 vienlaicīgu izpildījumu limits, tāpēc nepārtraukti neaptaujā).
4. **Wi-Fi bez interneta:** dators rāda QR, telefons noskenē un rāda atbildes QR, datora kamera to nolasa. Ja tīkls bloķē, pasaka to skaidri.
5. **Bez savienojuma:** rinda ierīcē un rezultāta QR.
6. Lapa pēc pirmās ielādes atveras bez interneta.
7. Telefona stacijas ekrāns: mērķa statuss, „Gatavs”, rezultāts, „Pārtraukt”. Telefonā poga **„Savienot ar datoru”**: telefons kļūst par datora kameru (Jānis, 2026-12-24). Līdz tam vadītāja vidi telefonā nerāda un nestrādājošu pogu nepievieno.
8. Apps Script kods un soli pa solim instrukcija repozitorijā; HTTPS adreses iespēja izstrādes testiem.
9. **Dalībnieka telefons** (Jānis, 2026-12-24): dalībnieks noskenē vadītāja datorā rādītu QR kodu, telefonā atveras DRYRAY lapa ar viņa mērķi, un tajā no vadītāja datora sinhronizē šī mērķa trāpījumus. Dalībniekam nav jāiet pie datora. Kods ir īslaicīgs un dod piekļuvi tikai savam mērķim, bez citu dalībnieku datiem.

Paplašinātās prasības (Jānis, 2026-12-25): [dalībnieka vide](03_dalibnieka_vide.md).

## Gatavs, kad
Testi ar divām pārlūka lapām aptver visus trīs veidus, pārrāvumu un dubultus; dalībnieka telefons redz tikai sava mērķa trāpījumus. PR uzraksta, ko Jānim izmēģināt ar īstu telefonu.

## Dalībnieku reģistrācija ar QR (Jāņa prasība, 2026-12-24)

Vadītājs parāda QR kodu; dalībnieks to noskenē savā telefonā, aizpilda anketu un pievienojas nodarbībai, lai vadītājam nav ilgi jāraksta.

1. Vārds un uzvārds obligāti.
2. Papildu laukus (grupa, klase, kurss, organizācija) ieslēdz un nosauc vadītājs.
3. Bez Google konta un bez reģistrācijas sistēmā.
4. Reģistrētie dalībnieki parādās vadītāja panelī; var izmantot arī iepriekš sagatavotas grupas (ierīcē glabātās grupas ir kopš 0.23.0).
5. Vadītājs datus var labot un dzēst; piekļuve kontrolēta: QR kods īslaicīgs, dalībnieks neredz citu datus.
6. Dati nav publiski pieejami un netiek sūtīti trešām pusēm; starpniekā (piemēram, Apps Script) tos neglabā.
7. Glabāšanas nosacījumus dokumentē; papildina privātuma politiku.

**Dati (L3, L4):** glabāšanas termiņu konfigurē vadītājs vai organizācija; datus var pārskatīt, labot, eksportēt un dzēst; patvaļīgas automātiskas dzēšanas nav. Lieku personas datu neprasa. Lietošanas noteikumos skaidri pasaka, kurš par datiem atbild. Juridiski procesi izstrādi neaptur.

**Gatavs, kad:** testā telefona lapa nosūta anketu, dalībnieks parādās panelī, bez vārda un uzvārda anketu nepieņem, datus var labot un dzēst.

## Tehniskā koncepcija (L1–L5 apstiprināti 2026-12-24)

Balstīta uz [produktu](../DRYRAY_PRODUKTS.md) 5. sadaļu un [arhitektūru](../DRYRAY_ARCHITECTURE.md) 3.–5. sadaļu. Realizāciju veic atsevišķs darba pavediens „Savienot telefonu ar datoru”.

### Darbu secība

| Solis | Saturs | Jānim jādara |
|---|---|---|
| 03.a | `app/src/connect/`: ziņu formāts, pārbaude, rinda, apstiprinājumi, dubultu atmešana; tests ar divām pārlūka lapām | – |
| 03.b | Savienošana caur internetu: QR ar vienreizēju kodu, WebRTC, starpnieka kods | Jāizvieto starpnieks (instrukcija repozitorijā) |
| 03.c | „Savienot ar datoru”: telefons ar savu kameru uztver, sūta trāpījumus un tiešraidi uz datoru; stacijas ekrāns | Pārbaude ar īstu telefonu |
| 03.d | Dalībnieka telefons redz tikai sava mērķa trāpījumus | Pārbaude |
| 03.e | Dalībnieku reģistrācija ar QR (augstāk) | Pārbaude |
| 03.f | Wi-Fi bez interneta (QR abos virzienos), lapa atveras bez interneta, rezultāta QR | Pārbaude tīklā bez interneta |

Stāvoklis (2026-12-25): 03.a: [`app/src/connect/`](../../app/src/connect/README.md) (0.24.0). 03.b: savienošana ar vienreizēju kodu (0.25.0), starpnieks [izvietots](../../starpnieks/README.md). 03.c: telefons ir kamera datora treniņā (0.26.0–0.27.0); uztveršana notiek datorā no tiešraides, nevis telefonā, kā bija plānots. Jānis to 0.27.0 pārbaudīja praksē ([rezultāti](../DRYRAY_TEST_PLAN.md)). 03.d: dalībnieka telefons (0.28.0), poga dalībnieka logā; dators telefonam sūta tikai šī dalībnieka datus (`board` ziņa); īsta telefona pārbaude gaida. 03.e: pieteikšanās ar QR (0.29.0): viens kods visai grupai, šifrēta anketa caur starpnieku (`connect/register.js`), saraksts vadītāja pārlūkā (`data/people.js`); īstu telefonu pārbaude gaida. Vēl nav: telefona stacijas poga „Gatavs”, piegāde caur starpnieku, ja tiešs savienojums neizdodas, atkārtota savienošana bez jauna koda, 03.f ierīču savienošana bez interneta un rezultāta QR. Lapa bez interneta atveras kopš 0.32.0.

Katrs solis ir atsevišķs PR ar testa vides versiju.

### Datu aizsardzība

- Tiešraide iet tieši starp ierīcēm (WebRTC); video neieraksta un serverī neglabā. Starpnieks video nepārsūta: ja tieša savienojuma nav, paliek tikai trāpījumi.
- QR kods ir īslaicīgs un vienreizējs; vadītājs ierīci apstiprina. Ierīce redz tikai savu mērķi.
- Saņemtās ziņas pārbauda kā nedrošus datus (tips, garums, vērtības).
- WebRTC savienojums ir šifrēts. Ja jāsūta caur starpnieku, saturu šifrē ar atslēgu, kas ir tikai QR kodā (adreses daļā aiz `#`), un starpnieks neko neglabā ilgāk par piegādi.
- Personas datus glabā tikai vadītāja ierīcē; pārskatīšana, labošana, eksports, dzēšana; termiņu konfigurē.

### Riski

- Daži tīkli neļauj tiešu savienojumu. Bezmaksas TURN servera nav; tad paliek lēnāka piegāde caur starpnieku.
- Apps Script limits: 30 vienlaicīgi izpildījumi, tāpēc nepārtraukti neaptaujā.
- QR ģenerēšanai un lasīšanai vajag atvērtā koda bibliotēku repozitorijā; licenci ieraksta [licencēs](../DRYRAY_LICENCES.md).
- Uztveršana ar telefonu rokā nav droša; stacijai vajag statīvu.

### Apstiprinātie lēmumi (Jānis, 2026-12-24)

| Nr. | Lēmums |
|---|---|
| L1 | Starpnieks ir Google Apps Script; citus pakalpojumu sniedzējus neplāno |
| L2 | Telefons kā kamera un tiešraide starp ierīcēm; video neieraksta un serverī pastāvīgi neglabā |
| L3 | Dalībnieku datu glabāšanas termiņš konfigurējams; pārskatīšana, labošana, eksports, dzēšana; bez patvaļīgas automātiskas dzēšanas |
| L4 | Vārds un uzvārds obligāti; pārējos laukus nosaka vadītājs; bez Google konta; lieku datus neprasa; samērīga aizsardzība un skaidra atbildība lietošanas noteikumos; izstrādi juridiski procesi neaptur |
| L5 | Darbs bez interneta paliek konceptā; realizē pēc tiešsaistes funkcijām |

Atkārtoti nesaskaņo, ja nav būtiski mainījušies apstākļi.
