# DrayRay lietotāja instrukcija

Versijai 0.15.0. [In English](USER_GUIDE.md)

DrayRay ar kameru atrod izdrukātu mērķi un lāzera punktu uz tā, skaita punktus un rāda rezultātus. Vienlaikus var trenēties 1–4 dalībnieki.

> Šī versija ir pārbaudīta ar imitētu kameru, bet vēl nav pārbaudīta ar īstu aprīkojumu. Punktus pagaidām neizmanto sacensībām.

## Drošība

- Lieto tikai treniņa lāzeru ar zināmu, acīm drošu klasi.
- Nekad nevērs lāzeru pret cilvēkiem, dzīvniekiem, spoguļiem vai citām spīdīgām virsmām.
- IR lāzera stars nav redzams, tāpēc rīkojies ar to īpaši uzmanīgi.
- Telpā nedrīkst būt īsta munīcija.

## Kas vajadzīgs

- Dators ar Chrome vai Edge un [Node.js](https://nodejs.org/).
- Web kamera un redzams lāzers vai IR kamera un IR lāzers.
- Printeris un A4 papīrs.
- Internets automātiskajai mērķa noteikšanai. Bez tā strādā [manuālā noteikšana](#bez-interneta).

## 1. Palaid programmu

1. Windows datorā atver mapi `app` un divreiz uzklikšķini uz `START_WINDOWS.bat`. Citur šajā mapē palaid `npm start`.
2. Pārlūkā atver `http://localhost:8000`.
3. Valodu maini ar **LV / EN** augšējā labajā stūrī.

## 2. Izdrukā mērķus

1. Spied šūnu **Mērķi drukāšanai** un tad **Drukāt visus**.
2. Izvēlies A4 un **100% mērogu**, bez pielāgošanas lapai.
3. Katram dalībniekam vajag savu lapu: 1. dalībniekam „Mērķis 1”, otrajam „Mērķis 2”.
4. Piestiprini lapu līdzeni. Visiem četriem stūru kodiem jābūt redzamiem.

## 3. Iestati treniņu

![Sākuma ekrāns](ekranuznemumi/0.15_sakums_lv.jpg)

| Šūna | Ko izvēlies |
|---|---|
| 1 Dalībnieki | Skaitu un, ja gribi, vārdus. Vārdi paliek tikai šajā pārlūkā |
| 2 Šāvieni | Cik šāvienu ir sērijā, no 1 līdz 100 |
| 3 Mērķa noteikšana | **Automātiski** pēc stūru kodiem vai **Manuāli** ar klikšķiem |
| 4 Kameras | Kameras tipu un skaitu. **Atļaut un atrast kameras** parāda sarakstu |

Apakšā redzams, kuram dalībniekam ir kurš mērķis un kamera. Kad viss der, spied **Uz treniņu** un atļauj kameru.

## 4. Trenējies

![Treniņa ekrāns](ekranuznemumi/0.15_trenins_lv.jpg)

1. Pavērs kameru tā, lai redzama visa lapa. Kad pie vārda parādās **Gatavs**, mērķis ir atrasts.
2. Ja gribi, spied **Tests** un izmēģini lāzeru. Šie šāvieni punktos netiek skaitīti.
3. Spied **Sākt** vai **Sākt visiem**. Pēc atskaites 3, 2, 1 atskan garāks signāls, un var šaut.
4. Katrs trāpījums aizpilda vienu vietu sērijā. Sērija beidzas pati, kad izšauti visi šāvieni.
5. Pēc sērijas redzami punkti, laiki un šāvienu izkliede.

| Poga | Taustiņš | Ko dara |
|---|---|---|
| Sākt | Atstarpe vai Enter | Sāk sēriju |
| Pauze / Turpināt | P | Aptur un turpina; pauzes laiks netiek skaitīts |
| Pārtraukt | – | Beidz sēriju un rāda rezultātu |
| Restartēt | R | Notīra rezultātu jaunai sērijai |
| Izvēlne | Pārlūka „Atpakaļ” | Atgriežas sākuma ekrānā |

Ja sērija vēl notiek, programma pirms rezultātu dzēšanas pārjautā.

**Labi zināt**

- Kamēr sērija notiek, programmas logam jābūt redzamam. Ja to paslēpj, sērija pati apstājas pauzē.
- Rezultātu vēstures vēl nav. Ja rezultātu vajag saglabāt, uzņem ekrānattēlu pirms nākamās sērijas.

## 5. Iestatījumi treniņa laikā

![Iestatījumi](ekranuznemumi/0.15_iestatijumi_lv.jpg)

- **Sērija:** šāvienu skaits un kodu norādes attēlā.
- **Kamera:** auto kalibrācija un ekspozīcija. Auto kalibrāciju palaid pēc kameras novietošanas; tās laikā nelieto lāzeru un nestāvi priekšā mērķim.
- **Skaņa:** skaļums.
- **Papildu:** uztveršanas sliekšņi. Maini tikai tad, ja šāvieni netiek ieskaitīti vai parādās viltus šāvieni.

Izvēles saglabājas šajā pārlūkā. **Atjaunot kameras noklusējumu** atceļ kameras un papildu izmaiņas.

Poga ar slīdņiem dalībnieka logā ļauj mainīt mērķi un noteikšanas veidu tikai viņam.

## Bez interneta

1. Loga iestatījumos **Mērķis un kamera** pārslēdz **Noteikšana** uz **Manuāli**.
2. Kameras attēlā noklikšķini četru stūra kodu **ārējos stūrus**, tieši melnā kvadrāta malā: augšā pa kreisi, augšā pa labi, apakšā pa labi, apakšā pa kreisi. Jo precīzāk, jo pareizāki punkti.
3. Pēc tam nekustini ne kameru, ne mērķi. Ja tie pakustējušies, atzīmē stūrus no jauna.

## Telefons un planšete

Saskarne der arī mazam ekrānam. Taču pārlūks kameru atļauj tikai adresē `localhost` vai ar HTTPS, tāpēc telefonā nepietiek ar datora IP adresi. Pagaidām treniņam lieto datoru.

## Ja kaut kas nestrādā

| Ko redzi | Ko darīt |
|---|---|
| „Programma neielādējās” | Palaid `START_WINDOWS.bat` un atver `http://localhost:8000`; failu neatver ar dubultklikšķi |
| „Kamerai nav atļaujas” | Atļauj kameru pārlūka adreses joslā, tad spied **Atjaunot kameru** |
| „Kamera ir aizņemta” | Aizver Zoom, Teams vai citu programmu, kas to lieto |
| „Mērķis nav atrasts” | Parādi visu lapu, novērs atspīdumus, pievirzi kameru |
| „Meklē mērķi: kodi 3/4” | Viens stūra kods ir aizsegts vai ārpus kadra |
| „Mērķu atpazīšana neielādējās” | Pārbaudi internetu un spied **Mēģināt vēlreiz** vai lieto manuālo noteikšanu |
| Šāvieni netiek ieskaitīti | Samazini ekspozīciju, palaid auto kalibrāciju, aptumšo telpu |
| Parādās lieki šāvieni | Novērs atspīdumus un kustīgas gaismas, palielini spilgtuma slieksni |

Zināmās nepilnības ir [neatrisināto jautājumu sarakstā](DRAYRAY_NEATRISINATIE.md).

## Privātums

Kameras attēls tiek apstrādāts tikai pārlūkā. Tas netiek ierakstīts vai nosūtīts. Vārdi un iestatījumi glabājas tikai šajā pārlūkā; tos izdzēš, notīrot vietnes datus.
