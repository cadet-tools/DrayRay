# Zudušo funkciju izvērtējums

Funkcijas, kas bija vecākās versijās, bet nebija D3. Izvērtēts 2026-12-22.

| Funkcija | Kur bija | Lēmums | Iemesls |
|---|---|---|---|
| Pauze | P0 | **Ieviesta 0.13.0** | Vajadzīga arī, ja kamera atvienojas sērijas vidū |
| Iestatījumu saglabāšana | P0 | **Ieviesta 0.13.0** | Citādi katrā palaišanā viss jāiestata no jauna |
| Kalibrācijas saglabāšana | P0 | Neieviest tagad | Ja kamera pakustas, vecā kalibrācija dod nepareizus punktus. Auto kalibrācija ir ātra, un K4 dēļ saglabātos nepareizs slieksnis |
| Spoguļošana | P0, P1 | Atlikt | Skat. zemāk |
| Balss komandas | P3 | **Ieviestas 0.80.0** (Jāņa lēmums L5, 28.12.) | Skat. zemāk |
| Vidējais rezultāts | P3 | **Ieviests 0.14.0** | Ir katrā dalībnieka logā |
| Loga krāsa katram šāvējam | V5 | **Ieviesta 0.14.0** | Citi toņi, lai nesajauktu ar statusiem |
| Kustīgi digitālie mērķi | P0 | Atsevišķs posms pēc 1.0.0 | Tas ir cits režīms ar projektoru, nevis pazudusi poga |

## Spoguļošana

Kamerai, kas skatās uz mērķi, spoguļattēls nav vajadzīgs. Tas noderētu tikai tad, ja kamera pavērsta pret šāvēju vai draiveris attēlu jau apgriež. Spoguļotus ArUco marķierus programma nevar nolasīt, tāpēc drīkst spoguļot tikai rādīto attēlu, un jāpārrēķina arī manuālās kalibrācijas klikšķi.

**Ieteikums:** ieviest tikai tad, ja fiziskajā pārbaudē kāda kamera dod apgrieztu attēlu.

## Balss komandas

P3 teksta runai izmanto pārlūka `speechSynthesis`. Latviešu balss ir atkarīga no Windows un pārlūka, un bieži tās nav. Balss arī kavējas, tāpēc ar to nedrīkst mērīt laiku. Pašreizējie signāli ir precīzi un strādā bez interneta.

**0.80.0:** pēc izvēles, ar ierīces balsi (`app/src/voice.js`); starts paliek pīkstiens, un pie tā runa apklust. Ja latviešu balss ierīcē nav, var izvēlēties citu. Klausīšanās (`app/src/listen/`) atpazīst lietotāja „Uguni!” un „Stop!” pēc viņa paša paraugiem, bez ārēja pakalpojuma: pārlūka gatavā atpazīšana skaņu parasti sūta serverim, un ierīces valodu pakās latviešu valoda nav apstiprināta. **0.82.0:** komandas var ierakstīt savā balsī, tāpēc ierīces balss vairs nav vajadzīga; savi vārdi klausīšanās daļai jebkurā valodā.

## V5 šāvēju logi kā paraugs

![V5](ekranuznemumi/V5_4_saveji_1366.jpg)

Pārņemts versijā 0.14.0 ([dizaina koncepcija](DRYRAY_DIZAINS.md)):

- Katram dalībniekam sava krāsa loga malai, ne tikai mērķa līnijām.
- Punktu panelim rezervēta vieta; mazā ekrānā saraujas kameras attēls.
- Statuss un „Pabeigts” brīvi redzams, nevis zem pogām.
- Sarkanais tikai brīdinājumiem un apturēšanai.
