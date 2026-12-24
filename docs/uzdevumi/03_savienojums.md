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
7. Telefona stacijas ekrāns: mērķa statuss, „Gatavs”, rezultāts, „Pārtraukt”. Telefonā poga **„Savienot ar datoru”**: telefons kļūst par datora kameru (Jānis, 2026-12-24). Līdz tam instruktora vidi telefonā nerāda un nestrādājošu pogu nepievieno.
8. Apps Script kods un soli pa solim instrukcija repozitorijā; HTTPS adreses iespēja izstrādes testiem.
9. **Dalībnieka telefons** (Jānis, 2026-12-24): dalībnieks noskenē vadītāja datorā rādītu QR kodu, telefonā atveras DRYRAY lapa ar viņa mērķi, un tajā no vadītāja datora sinhronizē šī mērķa trāpījumus. Dalībniekam nav jāiet pie datora. Kods ir īslaicīgs un dod piekļuvi tikai savam mērķim, bez citu dalībnieku datiem.

## Gatavs, kad
Testi ar divām pārlūka lapām aptver visus trīs veidus, pārrāvumu un dubultus; dalībnieka telefons redz tikai sava mērķa trāpījumus. PR uzraksta, ko Jānim izmēģināt ar īstu telefonu.

## Dalībnieku reģistrācija ar QR (Jāņa prasība, 2026-12-24)

Instruktors parāda QR kodu; dalībnieks to noskenē savā telefonā, aizpilda anketu un pievienojas nodarbībai, lai instruktoram nav ilgi jāraksta.

1. Vārds un uzvārds obligāti.
2. Papildu laukus (grupa, klase, kurss, organizācija) ieslēdz un nosauc instruktors.
3. Bez Google konta un bez reģistrācijas sistēmā.
4. Reģistrētie dalībnieki parādās instruktora panelī; var izmantot arī iepriekš sagatavotas grupas (ierīcē glabātās grupas ir kopš 0.23.0).
5. Instruktors datus var labot un dzēst; piekļuve kontrolēta: QR kods īslaicīgs, dalībnieks neredz citu datus.
6. Dati nav publiski pieejami un netiek sūtīti trešām pusēm; starpniekā (piemēram, Apps Script) tos neglabā.
7. Glabāšanas nosacījumus dokumentē; papildina privātuma politiku.

**Pirms būvē jāprecizē** (Jānis, vajadzības gadījumā jurists): glabāšanas termiņš, tiesiskais pamats, privātuma nosacījumi un vecāku piekrišana nepilngadīgajiem ([produkts](../DRYRAY_PRODUKTS.md)).

**Gatavs, kad:** testā telefona lapa nosūta anketu, dalībnieks parādās panelī, bez vārda un uzvārda anketu nepieņem, datus var labot un dzēst.

## Tehniskā koncepcija (saskaņošanai; realizācija nav sākta)

Balstīta uz [produktu](../DRYRAY_PRODUKTS.md) 5. sadaļu un [arhitektūru](../DRYRAY_ARCHITECTURE.md) 3.–5. sadaļu. Kamēr Jānis to nav saskaņojis, 03. posmu nebūvē.

### Darbu secība

| Solis | Saturs | Jānim jādara |
|---|---|---|
| 03.a | `app/src/connect/`: ziņu formāts, pārbaude, rinda, apstiprinājumi, dubultu atmešana; tests ar divām pārlūka lapām | – |
| 03.b | Savienošana caur internetu: QR ar vienreizēju kodu, WebRTC, starpnieka kods | Jāizvieto starpnieks (instrukcija repozitorijā) |
| 03.c | „Savienot ar datoru”: telefons ar savu kameru uztver un sūta trāpījumus; stacijas ekrāns | Pārbaude ar īstu telefonu |
| 03.d | Dalībnieka telefons redz tikai sava mērķa trāpījumus | Pārbaude |
| 03.e | Dalībnieku reģistrācija ar QR (augstāk) | Vispirms lēmumi par datiem |
| 03.f | Wi-Fi bez interneta (QR abos virzienos), lapa atveras bez interneta, rezultāta QR | Pārbaude tīklā bez interneta |

Katrs solis ir atsevišķs PR ar testa vides versiju.

### Datu aizsardzība

- Video neiziet no ierīces; sūta tikai trāpījumus, stāvokli un anketu.
- QR kods ir īslaicīgs un vienreizējs; vadītājs ierīci apstiprina. Ierīce redz tikai savu mērķi.
- Saņemtās ziņas pārbauda kā nedrošus datus (tips, garums, vērtības).
- WebRTC savienojums ir šifrēts. Ja jāsūta caur starpnieku, saturu šifrē ar atslēgu, kas ir tikai QR kodā (adreses daļā aiz `#`), un starpnieks neko neglabā ilgāk par piegādi.
- Personas datus glabā tikai instruktora ierīcē; labošana, dzēšana un visas grupas dzēšana.

### Riski

- Daži tīkli neļauj tiešu savienojumu. Bezmaksas TURN servera nav; tad paliek lēnāka piegāde caur starpnieku.
- Apps Script limits: 30 vienlaicīgi izpildījumi, tāpēc nepārtraukti neaptaujā.
- QR ģenerēšanai un lasīšanai vajag atvērtā koda bibliotēku repozitorijā; licenci ieraksta [licencēs](../DRYRAY_LICENCES.md).
- Uztveršana ar telefonu rokā nav droša; stacijai vajag statīvu.

### Nepieciešamie lēmumi

Neviens nav apstiprināts (Jānis, 2026-12-24); ieteikumi ir tikai priekšlikumi.

| Nr. | Jautājums | Ieteikums |
|---|---|---|
| L1 | Starpnieks: Google Apps Script (kā produkta aprakstā) vai Cloudflare Worker tajā pašā kontā | Apps Script, kā apstiprināts; abi ir bez maksas |
| L2 | „Telefons kā kamera”: telefons pats uztver un sūta tikai trāpījumus, vai sūta video datoram | Tikai trāpījumus: ātrāk, un video neiziet no ierīces |
| L3 | Dalībnieku datu glabāšanas termiņš instruktora ierīcē | Līdz dzēš; pēc 12 mēnešiem atgādinājums dzēst |
| L4 | Tiesiskais pamats un nepilngadīgie (vecāku piekrišana) | Pirms 03.e saskaņo organizācija ar juristu |
| L5 | Vai Wi-Fi bez interneta (03.f) vajag jau pirmajā versijā | Nē, pēc 03.a–03.e |

