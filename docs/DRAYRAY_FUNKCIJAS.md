# Zudušo funkciju izvērtējums

Funkcijas, kas bija vecākās versijās, bet nebija D3. Izvērtēts 2026-12-22.

| Funkcija | Kur bija | Lēmums | Iemesls |
|---|---|---|---|
| Pauze | P0 | **Ieviesta 0.13.0** | Vajadzīga arī, ja kamera atvienojas sērijas vidū |
| Iestatījumu saglabāšana | P0 | **Ieviesta 0.13.0** | Citādi katrā palaišanā viss jāiestata no jauna |
| Kalibrācijas saglabāšana | P0 | Neieviest tagad | Ja kamera pakustas, vecā kalibrācija dod nepareizus punktus. Auto kalibrācija ir ātra, un K4 dēļ saglabātos nepareizs slieksnis |
| Spoguļošana | P0, P1 | Atlikt | Skat. zemāk |
| Balss komandas | P3 | Atlikt līdz fiziskajai pārbaudei | Skat. zemāk |
| Vidējais rezultāts | P3 | Pievienot kopā ar jaunajiem šāvēju logiem | Vienkārši aprēķināms, bet logā jāatrod vieta |
| Loga krāsa katram šāvējam | V5 | Kopā ar jaunajiem šāvēju logiem | Skat. zemāk |
| Kustīgi digitālie mērķi | P0 | Atsevišķs posms pēc 1.0.0 | Tas ir cits režīms ar projektoru, nevis pazudusi poga |

## Spoguļošana

Kamerai, kas skatās uz mērķi, spoguļattēls nav vajadzīgs. Tas noderētu tikai tad, ja kamera pavērsta pret šāvēju vai draiveris attēlu jau apgriež. Spoguļotus ArUco marķierus programma nevar nolasīt, tāpēc drīkst spoguļot tikai rādīto attēlu, un jāpārrēķina arī manuālās kalibrācijas klikšķi.

**Ieteikums:** ieviest tikai tad, ja fiziskajā pārbaudē kāda kamera dod apgrieztu attēlu.

## Balss komandas

P3 teksta runai izmanto pārlūka `speechSynthesis`. Latviešu balss ir atkarīga no Windows un pārlūka, un bieži tās nav. Balss arī kavējas, tāpēc ar to nedrīkst mērīt laiku. Pašreizējie signāli ir precīzi un strādā bez interneta.

**Ieteikums:** ja balss vajadzīga, pievienot iepriekš ierakstītus LV un EN failus kā izvēles iespēju. Starta signāls paliek pīkstiens.

## V5 šāvēju logi kā paraugs

![V5](ekranuznemumi/V5_4_saveji_1366.jpg)

Ko pārņemt nākotnes saskarnē:

- Katram dalībniekam sava krāsa loga malai, ne tikai mērķa līnijām.
- Punktu panelim rezervēta vieta; mazā ekrānā saraujas kameras attēls. **Jau ieviests 0.13.0.**
- Statuss un „Pabeigts” brīvi redzams, nevis zem pogām. **Jau ieviests 0.13.0.**
- Sarkanais tikai brīdinājumiem un apturēšanai.

Nemainās D3 šūnu sākuma ekrāns, DRY RAY logotips un LV/EN. Krāsu un logu pārbūve ir būtiska dizaina izmaiņa, tāpēc pirms tās Jānim jāparāda makets.
