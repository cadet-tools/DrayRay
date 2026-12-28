# DRYRAY progress un plāns

Veidots no data.json ar `node progress/check.cjs`; nelabot ar roku. Atjaunots 2026-12-28T14:26:49Z.

Publiskā vide: 0.49.2 (demonstrācija ar imitētu kameru). Testa vide: 0.55.0 (īsta kamera, gaida tavu pārbaudi).

«Testēts» nozīmē automātiski ar imitētu kameru. Praktiski apstiprināts ir tikai tas, kur tā rakstīts.

## Gaida Jāņa lēmumu

- Vēlāk (10. un 12. posms): cenas, licences veids, juridiskā persona un rekvizīti (tu izlēmi atlikt).

## Gaida uz testa vidi

- 0.55.1 · Spoguļattēls kameras skatā
- 0.56.0 · Līdz 12 mērķiem vienai personai
- 0.57.0 · Vingrinājumi, dueļi un mērķu bibliotēka jaunajā dizainā
- 0.58.0 · «?» skaidrojumi pie izvēlēm
- 0.59.0 · Projektora mērķis
- 0.60.0 · Studio mērķu sagatavošanas rīks

## Gaida Jāņa pārbaudi

- Pārbaudi 0.55.0 testa vidē (trāpījumi ap mērķi, zonas, vairāki mērķi, tuvināšana, lāzera krāsa, telefona kadru rādītājs) un pasaki, vai der.
- Fiziskie testi: notiek; vēl jāpārbauda ar global shutter kameru un IR lāzeru (arī projektors).

## Tagad notiek

- Visas sešas gaidošās versijas apvieno vienā un liek testa vidē (tu atļāvi).
- Publiskā vide ar īstu kameru (0.49.3) tiek publicēta.

## Nākamais

- Tava pārbaude testa vidē
- Trāpījumu glabāšana telefonā, līdz dators apstiprina
- Vairākas kameras vienai personai
- Darbs bez interneta

## 00 · Pārņemšana un pamats

- [publicēts, nav praktiski apstiprināts] Visu veco versiju inventarizācija, audits un saglabāšana GitHub (12-22)
- [publicēts, nav praktiski apstiprināts] Pamatversija D3 sakārtota (0.13.0); pauze un iestatījumu saglabāšana atjaunota (12-22)
- [publicēts, nav praktiski apstiprināts] Jaunā saskarne ar šūnām, LV un EN (0.14.0) (12-22)
- [publicēts, nav praktiski apstiprināts] Stabilitāte, automātiskie testi, instrukcijas, licenču uzskaite (0.15.0) (12-23)
- [publicēts, nav praktiski apstiprināts] Izglītības režīms un aktivitāšu redaktors (0.16.0–0.17.0) (12-23) · Vēlāk izņemts no galvenās navigācijas, saglabāts vēsturē
- [publicēts, nav praktiski apstiprināts] Produkta platforma (0.18.0) (12-23)
- [uzbūvēts, nav testa vidē] Spoguļošana: kameras attēls apgriezts pa kreisi un pa labi (12-22) · Gaida uz testa vidi (tu atļāvi)
- [atlikts] Izglītības režīms netiek turpināts, paliek arhīvā (12-28) · Tavs lēmums

## 01 · Dzinēja atdalīšana

- [publicēts, nav praktiski apstiprināts] Uztveršanas dzinējs atdalīts, uzvedība nemainīta (0.19.0) (12-23)

## 02 · Lietotāja ceļš, DRYRAY nosaukums, drošība

- [publicēts, nav praktiski apstiprināts] Jaunā saskarne, DRYRAY nosaukums, drošības animācijas (0.20.0–0.20.1) (12-23)
- [publicēts, nav praktiski apstiprināts] Kameras skats treniņā, izvēle «Kamera / Grafiskais», BOOT, telefona labojumi (0.21.1–0.21.3) (12-23)
- [publicēts, nav praktiski apstiprināts] Jauna kājene, informācija par rīku, privātuma politika (12-25)
- [publicēts, nav praktiski apstiprināts] Codex dizaina audits un sakārtošana (0.46.x) (12-27)
- [vēl jādara] Pilna šāviena cikla animācija (ceļš līdz šāvienam) (12-23)
- [vēl jādara] Šāvienu animācija un analīze vadītāja grupas skatā (12-23)

## CF · Testa un publiskā vide

- [publicēts, nav praktiski apstiprināts] Cloudflare testa vide ar frāzi un publiskā vide (0.20.2) (12-23)
- [publicēts, nav praktiski apstiprināts] Ātrais ceļš sīkiem labojumiem testa vidē (12-28)
- [top tagad] Publiskā vide darbojas pa īstam, ar īstu kameru (nevis demonstrācija) (12-28) · 0.49.3 tiek publicēta

## T · Uztveršana un tveršana

- [publicēts, nav praktiski apstiprināts] Auto kalibrācija, mērķa kustības paziņojums, sarkanais lāzers uz gaiša fona (0.21.4–0.21.6) (12-24) · Jāpārbauda ar īstu aprīkojumu
- [Jānis apstiprināja praktiski] Viena kamera ņem vairākus mērķus (12-25)
- [testa vidē] Tvert trāpījumus ap mērķi, slēdzis «Tvert / Netvert» (0.50.0) (12-24)
- [testa vidē] Tveršanas slēdzis katra dalībnieka logā, kopējais paliek (0.51.0) (12-28)
- [testa vidē] Zonas stūrus velk brīvā formā (0.51.0) (12-28)
- [testa vidē] Vairāki izslēgti laukumi, kuros trāpījumus neskaita (0.51.0) (12-28)
- [testa vidē] Poga «pietuvināt mērķi / pilns skats» (0.51.0) (12-28)
- [testa vidē] Tveršanas iespējas arī individuālajā treniņā (0.51.0–0.52.0) (12-28)
- [testa vidē] Vienai personai vairāki mērķi vienas kameras attēlā; sērija kopīga vai katrā mērķī (0.52.0) (12-28)
- [testa vidē] Tuvināšana mērķa logā (0.55.0) (12-28) · 0.55.0 testa vidē, gaida tavu pārbaudi
- [testa vidē] Katram dalībniekam sava lāzera krāsa un savs netveršanas lauks; vēlāk IR filtri un citas kameras (12-28) · 0.55.0 testa vidē, gaida tavu pārbaudi
- [testa vidē] Telefona kadru skaita rādītājs un brīdinājums (12-28) · 0.55.0 testa vidē, gaida tavu pārbaudi
- [vēl jādara] Telefons īsi glabā trāpījumus, līdz dators apstiprina (12-28) · Atrasts: ar maz kadriem īsi uzliesmojumi nepienāk (25 no 30 pazuda)

## 03 · Savienojums, dalībnieku telefoni un nodarbības gaita

- [Jānis apstiprināja praktiski] Telefons kā datora kamera, arī mobilajos datos; vairāki telefoni (0.27.0) (12-24)
- [publicēts, nav praktiski apstiprināts] Dalībnieka telefons ar savu mērķi (0.28.0) (12-24)
- [Jānis apstiprināja praktiski] QR skeneris un savienojumi ar īstām ierīcēm (0.47.0) (12-27)
- [Jānis apstiprināja praktiski] Pieteikšanās anketa sūta datus vadītājam (12-27) · Apstiprināta tikai anketa
- [publicēts, nav praktiski apstiprināts] Nodarbības gaita: rinda, izloze, «Esmu pozīcijā», «UGUNI», paziņojumu zvaniņš, vēsture telefonā (12-25) · Publicēta; visa gaita ar īstām ierīcēm nav apstiprināta
- [publicēts, nav praktiski apstiprināts] 34 aprobācijas punkti (25.12.) un 29 punkti (26.12.) (12-26) · Izlaboti un publicēti; atsevišķi katru neesi apstiprinājis
- [publicēts, nav praktiski apstiprināts] Apmācība pirms pozīcijas un kļūdu analīze (12-25)
- [publicēts, nav praktiski apstiprināts] 14 funkcionālie punkti F01–F24 no V0.46.0 (0.47.0) (12-26)
- [publicēts, nav praktiski apstiprināts] Kļūdaina trāpījuma neieskaitīšana (B06) un atskaņošana dalībniekam (B09) (12-27)
- [publicēts, nav praktiski apstiprināts] «Turpināt» pozīcijā, pogas vienā rindā, milimetri analīzē (0.49.0) (12-28)
- [publicēts, nav praktiski apstiprināts] Iemesls pie neaktīvas pogas «Uz treniņu» (0.49.1–0.49.2) (12-28)
- [publicēts, nav praktiski apstiprināts] Rezultātu un rindas ekrāns otram displejam vai projektoram (12-25) · Ar projektoru nav pārbaudīts
- [publicēts, nav praktiski apstiprināts] Izstrādātāja režīms ar darbību žurnālu (12-25)
- [atlikts] Darbs bez interneta (03.f), QR abos virzienos (12-28) · Nepabeigts atsevišķā zarā; pēc pārējiem zariem

## 04 · Google konts un sinhronizācija

- [publicēts, nav praktiski apstiprināts] Konta, datu un privātuma pamati (0.21.0) (12-23)
- [publicēts, nav praktiski apstiprināts] Sēriju vēsture ierīcē, grafiki, analīze, grupas, CSV eksports, bez limita (0.22.0–0.24.1) (12-24)
- [vēl jādara] Google pieslēgšanās klients tavā kontā (12-23) · Tu izveidosi pēc visām pašreizējām izmaiņām, kad būs gatavs
- [vēl jādara] Pieslēgšanās ar Google un sinhronizācija ar Drive (12-23)
- [vēl jādara] Progresa līkne, datu lejupielāde un dzēšana (12-23)
- [vēl jādara] Vēsturi saglabāt Google kontā (arī dalībniekam) (12-25)

## 05 · Vingrinājumi, dueļi, mērķi, projektors

- [uzbūvēts, nav testa vidē] Individuālie veidi un seši dueļi (12-25) · 0.57.0; gaida uz testa vidi (tu atļāvi)
- [uzbūvēts, nav testa vidē] Taktiskie vingrinājumi ar laiku un signālu (12-25) · 0.57.0; gaida uz testa vidi (tu atļāvi)
- [uzbūvēts, nav testa vidē] Jauni mērķi: silueti, ķīlnieks, galva, figūras ar cipariem, punkti 1–10, sektoru disks, vadības lapa (12-25) · 0.57.0; gaida uz testa vidi (tu atļāvi)
- [uzbūvēts, nav testa vidē] Mērķu bibliotēka, komplekti pa 4 ar logo, drukāšana pēc vingrinājuma (12-25) · 0.57.0; gaida uz testa vidi (tu atļāvi)
- [uzbūvēts, nav testa vidē] Vingrinājumi arī individuālajā profilā (12-25) · 0.57.0; gaida uz testa vidi (tu atļāvi)
- [vēl jādara] Vingrinājumi vadītāja nodarbībā (12-25)
- [uzbūvēts, nav testa vidē] Projektora mērķis (duelējošais koks) jaunā logā, kalibrācija bez stūra kodiem (12-25) · 0.59.0; gaida uz testa vidi (tu atļāvi); ar īstu projektoru nav pārbaudīts
- [vēl jādara] Citas projektora spēles: krītoši un kustīgi mērķi, ātrums, izsekošana, virtuāla šautuve (12-25)

## 06 · Trases un taktiskie uzdevumi

- [vēl jādara] Vairākas kameras: plāns apstiprināts, vēl nav uzbūvēts (12-28) · 28.12.
- [top tagad] Vairākas kameras individuālajā un vadītāja režīmā, vingrinājumi pa kamerām (12-28) · Telefoni un USB kameras; paralēli
- [vēl jādara] Trases ar stacijām, laiks starp tām, «šaut / nešaut» un secība (12-23)
- [vēl jādara] Vairākām kamerām der gan telefoni, gan USB kameras (12-28)
- [vēl jādara] IP kameras (ieplānot, vēlāk) (12-28)
- [uzbūvēts, nav testa vidē] Līdz 12 mērķiem katrai personai, ar atšķirīgiem stūru kodiem (12-28) · 0.56.0; gaida uz testa vidi (tu atļāvi)

## 07 · DRYRAY Studio

- [vēl jādara] Veidot, izmēģināt, saglabāt, eksportēt un importēt savus uzdevumus (12-23)
- [uzbūvēts, nav testa vidē] Studio sāk būvēt jau tagad, paralēli pārējam (12-28) · 0.60.0 zarā; gaida uz testa vidi (tu atļāvi)
- [uzbūvēts, nav testa vidē] Pirmais Studio rīks: izvēlies mērķi un skaitu, sagatavo drukāšanai ar dažādiem stūru kodiem (nevis vienkārši «drukāt visu») (12-28) · 0.60.0 zarā; gaida uz testa vidi (tu atļāvi); izdruka uz papīra nav pārbaudīta
- [uzbūvēts, nav testa vidē] Studio ir sava ieeja rīkā (12-28) · 0.60.0 zarā; gaida uz testa vidi (tu atļāvi)
- [uzbūvēts, nav testa vidē] Poga «drukāt visu bibliotēku» (12-28) · 0.60.0 zarā; gaida uz testa vidi (tu atļāvi)
- [uzbūvēts, nav testa vidē] Drukājot visu komplektu, var izvēlēties, cik mērķus ar atšķirīgiem kodiem drukāt (ne obligāti 12 no katra) (12-28) · 0.60.0 zarā; gaida uz testa vidi (tu atļāvi)
- [vēl jādara] Uztveršana 5.–48. stūru kodu komplektam (12-28)
- [vēl jādara] Punkti pēc mērķa zonām (12-28)

## 08 · Izaicinājumi un pamatkurss

- [vēl jādara] Dienas izaicinājums (12-23)
- [vēl jādara] Pamatkurss: drošība, stāja, satvēriens, tēmēšana, elpošana, mēlīte, sērija, ieskaite (12-23) · Daļa apmācības satura jau ir 03. posmā

## 09 · Vadītāja vide

- [publicēts, nav praktiski apstiprināts] Dalībnieku grupas un salīdzinājums (daļa izdarīta agrāk) (12-24)
- [vēl jādara] Nodarbība ar visiem uzdevumu veidiem, dueļiem un trasēm (12-23)
- [vēl jādara] Rezultātu tabula PDF un CSV (12-23)
- [vēl jādara] Dalībnieka QR uz savu pārskatu ar «Saglabāt sev» (12-23)

## 10 · Licences un maksa

- [vēl jādara] Licenču serveris, izmēģinājumi, organizāciju vietas, kodi (12-23)
- [atlikts] Cenas un licences veids (tavs lēmums) (12-23) · Vēlāk; izstrādē tagad nav būtiski

## 11 · Testēšana ar īstu aprīkojumu un dzinēja kļūdas

- [top tagad] Praktiskā sistēmas un drošības pārbaude ar īstu aprīkojumu (12-22) · Tu jau pārbaudi (28.12.); vēl nav global shutter kameras un IR lāzera
- [uzbūvēts, nav testa vidē] K4: auto kalibrācijas fona vērtība izlabota, jāpārbauda ar aprīkojumu (12-23)
- [vēl jādara] K1: nekustīgs gaišs laukums bloķē trāpījumus (12-22)
- [vēl jādara] K2: IR profils bez manuālas ekspozīcijas neieskaita (12-22)
- [vēl jādara] K3: trāpījuma vieta nobīdīta (12-22)
- [vēl jādara] K5: liels gaišs laukums tiek ieskaitīts (12-22)
- [vēl jādara] K6: krāsu filtrs neietekmē galveno detektoru (12-22)
- [vēl jādara] K17: lāzers pauzes laikā tiek iemācīts kā troksnis (12-23)

## 12 · Publicēšana un pārdošana

- [vēl jādara] Privāts repozitorijs un domēns dryray.lv (pieejamība jāpārbauda) (12-23)
- [atlikts] Juridiskā persona, rekvizīti un juridiskā pārbaude (12-23) · Vēlāk
- [vēl jādara] Sākumlapa, privātuma politika, pārdošanas noteikumi (12-23)

## 13 · Sensoru mērķi

- [vēl jādara] Arduino mērķis caur USB, skice un shēma (12-23)

## K · Caurviju prasības

- [uzbūvēts, nav testa vidē] Īsi «?» skaidrojumi pie izvēlēm visā rīkā (kā Dropbox) (12-28) · 0.58.0; gaida uz testa vidi (tu atļāvi)
- [publicēts, nav praktiski apstiprināts] Vienots dizains, pārbaude telefonā un datorā pirms nodošanas tev (12-26) · Spēkā katrai versijai
- [testa vidē] Šī progresa un plāna lapa, atjaunota ar katru ideju (12-28)
- [publicēts, nav praktiski apstiprināts] Dokumentācijas sakārtošana: posmu tabula, zari un nodošana atbilst šodienas stāvoklim (12-28) · PR 31, galvenajā versijā
- [publicēts, nav praktiski apstiprināts] Ja beidzas lietojuma limits, darbu saglabā un turpina, kad limits atjaunojas (12-25) · Noteikums aģentiem, galvenajā versijā
- [publicēts, nav praktiski apstiprināts] Jaunās prasības (kameras, 12 mērķi, Studio) prasību reģistrā (12-28) · PR 35, galvenajā versijā
- [publicēts, nav praktiski apstiprināts] Progresa lapu atjaunot pēc katra notikuma: obligāta prasība dokumentos (12-28) · PR 36, galvenajā versijā
- [top tagad] Ziņot, kad gatava jaunākā dokumentācija un kad gatava jauna versija, ar to, kas tajā ir (12-28)
- [publicēts, nav praktiski apstiprināts] Progress lasāms arī AI (PROGRESS.md un data.json), saite dokumentos (12-28) · PR 37, galvenajā versijā
- [vēl jādara] Balss komandas: programma izsauc komandas balsī (12-28) · Tu izlēmi ieviest

## Kas noticis

- 12-28: 0.50.0–0.52.0 testa vidē: trāpījumi ap mērķi, zonas, vairāki mērķi. Apstiprināts vairāku kameru plāns; Studio sāk būvēt paralēli. Darbi sākti paralēli. Izlemts: publiskajai videi jādarbojas ar īstu kameru. Izglītības sadaļu neturpina; licences un juridiskā puse vēlāk. 0.55.0 un šī lapa testa vidē. Tu atļāvi likt testa vidē visas gatavās versijas (0.55.1–0.60.0).
- 12-28: 0.49.2 publicēta publiskajā vidē. Zarus sāk likt testa vidē pa vienam.
- 12-28: 0.49.0–0.49.2: «Turpināt», milimetri, brīdinājuma poga. Ātrais ceļš sīkiem labojumiem.
- 12-27: Codex dizains pabeigts; 0.47.0–0.48.0: QR skeneris (tu apstiprināji ar īstām ierīcēm), interaktīvā apmācība.
- 12-26: 0.45.0 aprobācijas labojumi; pilns darbu audits; saskarne nodota Codex dizaina auditam.
- 12-25: Nodarbības gaita ar telefoniem, apmācība, rezultātu ekrāns; zaros vingrinājumi, mērķu bibliotēka, projektors.
- 12-24: Savienojums starp ierīcēm, telefons kā kamera, vēsture un analīze (0.22.0–0.28.0).
- 12-23: 0.18.0–0.21.x: platforma, atsevišķs dzinējs, jaunā DRYRAY saskarne, Cloudflare vides, posmu plāns 01–13.
- 12-22: Projekts pārņemts: audits, versija 0.13.0–0.17.0.
