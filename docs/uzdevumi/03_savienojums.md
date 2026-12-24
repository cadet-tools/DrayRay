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
