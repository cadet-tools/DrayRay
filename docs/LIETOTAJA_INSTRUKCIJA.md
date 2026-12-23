# DrayRay lietotāja instrukcija

Versijai 0.18.0. [In English](USER_GUIDE.md)

> Sākuma ekrānā redzamas tikai šūnas, un augšā ir kopēja josla ar izvēlni. Īsa instrukcija ir arī programmā: **Izvēlne → Lietotāja instrukcija**.

DrayRay galvenā daļa ir treniņš. Izglītības sadaļa ir saglabāta, bet izvēlnē tās nav:

- **Treniņš:** kamera atrod izdrukātu mērķi un lāzera punktu uz tā, programma skaita punktus. Vienlaikus var trenēties 1–4 dalībnieki.
- **Izglītība:** seši mācību uzdevumi tāfelei, planšetei vai datoram. Vajag tikai programmu un pārlūku. Skat. [Izglītības režīms](#izglītības-režīms).

> Treniņa režīms ir pārbaudīts ar imitētu kameru, bet vēl nav pārbaudīts ar īstu aprīkojumu. Punktus pagaidām neizmanto sacensībām.

## Drošība

- Lieto tikai treniņa lāzeru ar zināmu, acīm drošu klasi.
- Nekad nevērs lāzeru pret cilvēkiem, dzīvniekiem, spoguļiem vai citām spīdīgām virsmām.
- IR lāzera stars nav redzams, tāpēc rīkojies ar to īpaši uzmanīgi.
- Telpā nedrīkst būt īsta munīcija.

## Kas vajadzīgs treniņam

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

Sākuma ekrānā spied jebkuru šūnu vai izvēlnē **Iestatījumi**.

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

## Izglītības režīms

![Izglītības izvēlne](ekranuznemumi/0.17_izglitiba_izvelne.jpg)

1. Atver `http://localhost:8000/#/izglitiba`.
2. Šūnās izvēlies uzdevumu, grupu skaitu (1–4), uzdevumu skaitu, līmeni un laiku.
3. Spied **Sākt**. Uz tāfeles ieslēdz **Pilnekrānu**.
4. Augšā redzams, kura grupa atbild. Pieskaries laukumam, tad spied **Pārbaudīt**. **Atsaukt** noņem pēdējo pieskārienu, **Padoms** palīdz, bet dod mazāk punktu.
5. Pēc skaidrojuma spied **Tālāk**. Beigās ir kopsavilkums ar to, ko atkārtot.

![Uzdevums](ekranuznemumi/0.16_izrekini_un_trapi.jpg)

| Uzdevums | Ko dara |
|---|---|
| Izrēķini un trāpi | Savāc uzdoto summu ar mērķa gredzeniem |
| Koordinātas | Atrod punktu koordinātu tīklā |
| Vidējais un izkliede | Atzīmē vidējo vai salīdzina divas punktu grupas |
| Reakcijas laiks | Pieskaras, tiklīdz parādās zaļais aplis |
| Atbilžu lauki | Izvēlas pareizo atbildi |
| Secība | Atkārto redzēto simbolu secību |

### Savas aktivitātes

![Redaktors](ekranuznemumi/0.17_redaktors.jpg)

1. Atver pelēko šūnu **Bibliotēka** un spied **Jauna aktivitāte**. Vari arī dublēt demonstrācijas aktivitāti.
2. Ieraksti nosaukumu, izvēlies kategoriju, grūtību un laiku.
3. Ieraksti jautājumus, katram 2–4 atbildes, un atzīmē pareizo. Vairākus uzreiz: **Pievienot vairākus uzreiz**, katrā rindā `jautājums; pareizā atbilde; nepareizā; nepareizā`.
4. Spied **Saglabāt**, tad kartītē **Izmantot** un sākuma ekrānā **Sākt**.

Aktivitātes glabājas tikai šajā pārlūkā. **Eksportēt** saglabā failu, ko citā datorā atver ar **Importēt**. Importēt var arī `.csv` vai `.txt` ar jautājumu rindām.


**Tastatūra:** bultiņas pārvieto krustiņu, Enter atzīmē, Backspace atsauc, Tab ved uz pogām.

Rezultāti netiek saglabāti. Ja tos vajag, uzņem kopsavilkuma ekrānattēlu. Gatavos jautājumus pirms stundas pārskati. Sīkāk: [izglītības režīma apraksts](DRAYRAY_IZGLITIBA.md).

## Telefons un planšete

Izglītības režīmu var atvērt citā ierīcē tajā pašā Wi-Fi:

1. Datorā mapē `app` palaid `npm run tikls`. Ja Windows jautā, atļauj piekļuvi privātajā tīklā.
2. Planšetē, telefonā vai tāfeles pārlūkā atver adresi, ko parāda logs, piemēram, `http://192.168.1.20:8000`.
3. Lieto tikai uzticamā tīklā. Kad beidz, aizver servera logu.

Tāfelei, kas pieslēgta datoram kā ekrāns, tas nav vajadzīgs: pietiek ar parasto palaišanu.

Treniņa saskarne der arī mazam ekrānam, taču pārlūks kameru atļauj tikai adresē `localhost` vai ar HTTPS, tāpēc telefonā nepietiek ar datora IP adresi. Pagaidām treniņam lieto datoru.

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

Kameras attēls tiek apstrādāts tikai pārlūkā. Tas netiek ierakstīts vai nosūtīts. Vārdi, iestatījumi un skolotāja jautājumi glabājas tikai šajā pārlūkā; tos izdzēš, notīrot vietnes datus. Izglītības rezultāti netiek saglabāti.

## Autortiesības

Autors: Jānis Eglis. © 2025–2026 Jānis Eglis. Visas tiesības aizsargātas. Ārējās bibliotēkas un resursi saglabā to attiecīgās licences.
