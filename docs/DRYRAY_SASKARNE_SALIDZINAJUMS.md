# Sākotnējās un 0.20.1 saskarnes salīdzinājums

2026-12-23. Tikai dokumentācija; programmas kods nav mainīts.

**Sākotnējā versija:** D3, kāda tā bija pirms labojumiem (zars `audits-sakumstavoklis-2026-12-22`, mape `app/`).
**Salīdzinātā versija:** 0.20.1 (`main`, commit `f8a9aee`).
**Kā salīdzināts:** abu versiju pirmkods, un abas palaistas pārlūkā (1366×768) ar imitētu kameru. Ar īstu kameru, mērķi un lāzeru nekas nav pārbaudīts.

Apzīmējumi: **paslēpta** (kodā ir, bet lietotājs attiecīgajā brīdī neredz), **izņemta** (tajā vidē vairs nav), **mainīta**, **pārcelta**. „Ind.” ir individuālā vide, „Instr.” ir instruktora vide.

## 1. Svarīgākās atšķirības

| Nr. | Funkcija sākotnēji | 0.20.1 | Statuss | Vide |
|---|---|---|---|---|
| S1 | Sērijas laikā dzīvs kameras attēls ar trāpījumiem uz mērķa | Kameras attēla vietā zīmēts mērķis. Attēls redzams tikai pirms sērijas un testā. Izvēles nav | paslēpta | Abas |
| S2 | Sērijas laikā uz attēla: mērķa robeža un gredzeni, atrastie kodi, sarkanā riska maska, sarkans aplis pie uztvertā punkta, kustības līnijas | Nav redzami. Zīmētajā mērķī ir tikai numurēti punkti | paslēpta | Abas |
| S3 | Gaismas rādītājs „Pīķis / Fons / stāvoklis” vienmēr redzams | Pirms sērijas tikai brīdinājumi vai atvērtas cilnes „Kamera” un „Papildu” laikā. Sērijā nav | paslēpta | Abas |
| S4 | „UGUNI!” uz ekrāna pēc atskaites | Uzraksts neparādās (ind. to nerāda, instr. to aizsedz zīmētais mērķis). Skaņas signāls ir | paslēpta | Abas |
| S5 | Rezultātā kustības līnijas un līnija starp trāpījumiem | Nav | izņemta | Ind. |
| S6 | Rezultātā grupas izmērs mm | Nav | izņemta | Ind. |
| S7 | Rezultātā, uzvedot uz šāviena sarakstā vai mērķī, tas izceļas | Nav | izņemta | Ind. |
| S8 | Rezultātā skaidrojums „trāpījums / garām” un garām šāvienu skaits; visa mērķa lapa | Rāda tikai mērķa kvadrātu; šāviens ārpus tā tiek pielikts pie malas | mainīta | Ind. |
| S9 | Punktu panelī „Šāvieni, Pēdējais, Kopā, Labākais” sērijas laikā | Ir punkti un pēdējais; „Labākā” nav | mainīta | Ind. |
| S10 | Sagatavošanās šaušana („Ieroči”) ar punktiem un sarakstu panelī | „Pārbaudīt lāzeru”: punkti redzami tikai uz attēla, skaitļi un saraksts ir paslēpti | mainīta | Ind. |
| S11 | 1–4 šāvēji, izvēle pirmajā ekrānā (noklusējums 2) | Individuāli vienmēr 1; vairāki tikai instruktora vidē | mainīta | Ind. |
| S12 | 1–4 kameras | Individuālajā treniņā lieto tikai pirmo | mainīta | Ind. |
| S13 | „Restartēt” jebkurā brīdī | Sērijas laikā nav; jāpārtrauc vai pēc tam „Vēlreiz” | mainīta | Ind. |
| S14 | Treniņa laikā pieejami iestatījumi, „Mērķi”, skaņas poga | Sērijā paslēpti visi; rezultātā paslēpti iestatījumi un „Mērķi” | paslēpta | Ind. |

Instruktora vidē rezultāts pēc sērijas saglabā S5–S8 funkcijas.

## 2. Sākuma ekrāns un sagatavošana

| Nr. | Sākotnēji | 0.20.1 | Statuss |
|---|---|---|---|
| M1 | Viens šūnu ekrāns ar visām izvēlēm un to vērtībām | „Kas trenējas?”, divas sākumlapas, atsevišķas lapas; instruktoram 4 soļi | mainīta |
| M2 | „Sākt treniņu” uzreiz | Pirms uzdevuma drošības animācija un apstiprinājums | mainīta |
| M3 | Šāvienu skaits 3, 5, 10, cits | Vingrinājumi „Precizitāte 3, 5, 10”, savs skaits 1–100, brīvais treniņš | mainīta |
| M4 | Mērķa noteikšana, kameru skaits, kameru izvēle, kameras tips pirmajā ekrānā | Lapa „Aprīkojums” (individuāli tikai caur izvēlni) | pārcelta |
| M5 | „Mērķi drukāšanai” pirmajā ekrānā | „Aprīkojums” un treniņa augšējā josla | pārcelta |
| M6 | „Sadalījums”: šāvēju numuri | „Dalībnieki”: vārds, mērķis, kamera | mainīta |
| M7 | LV/EN | Ir | saglabāta |

## 3. Treniņa logs un vadība

| Nr. | Sākotnēji | 0.20.1 | Statuss |
|---|---|---|---|
| T1 | Loga galvā kodu numuri un kameras nosaukums | Sadaļā „Mērķis un kamera” loga stūrī | pārcelta |
| T2 | Mērķa izvēle un „Auto / Man.” loga galvā | Turpat; sērijas laikā mainīt nevar | pārcelta, mainīta |
| T3 | Poga „Novirzes” | Turpat kā „Kustība” | pārcelta |
| T4 | Fāzes teksts uz attēla un zīme „PABEIGTS” | Teksts loga galvā; zīmes nav. Ind. startā teksta vietā statusa rinda | mainīta |
| T5 | Pilnekrāna poga logā | Ir pirms sērijas (ind.) un vienmēr (instr.) | mainīta ind. |
| T6 | Punktu panelis un šāvienu rinda | Instr. papildus „Vidēji”; rindā tukšas vietas atlikušajiem | mainīta |
| T7 | „Sākt / Stop”, „Sākt / Pārtraukt / Restartēt visiem” | Instr. ir, plus „Pauze” un apstiprinājums pirms restarta | saglabāta, papildināta |
| T8 | Manuālā kalibrācija ar 4 klikšķiem | Ir, pirms sērijas | saglabāta |
| T9 | Atstarpe / Enter sāk, R restartē | Ir, plus P pauzei; restarts sērijā jāapstiprina | saglabāta, papildināta |
| T10 | „Izvēlne” aiziet uzreiz | „Uz sākumu” / „Visi vingrinājumi”; sērijā pārjautā | mainīta |

## 4. Iestatījumi

| Nr. | Sākotnēji | 0.20.1 | Statuss |
|---|---|---|---|
| I1 | Viens panelis | Cilnes „Sērija”, „Kamera”, „Skaņa”, „Papildu” | mainīta |
| I2 | Lāzera krāsa, „Gaišā zona”, „Max. punkta izmērs” | „Papildu”, sadaļā „Rezerves” ar piezīmi (kļūdas K5, K6) | pārcelta |
| I3 | IR kanāls un krāsa vienmēr redzami, nederīgie pelēki | Rāda tikai šim kameras tipam derīgo | mainīta |
| I4 | Slieksnis, aizture, kontrasts, ekspozīcija, auto kalibrācija, kodi, skaļums, ArUco statuss | Ir, sadalīti pa cilnēm | saglabāta |
| I5 | Panelis aizveras, klikšķinot ārpus tā | Aizver ar krustiņu, pogu vai Esc | mainīta |

Saglabāšana pēc pārlādes, atjaunošana uz noklusējumu, kameras kļūdu paziņojumi un „Atjaunot kameru” ir nākuši klāt. Krāsas, fonti un šūnu forma ir mainīti apstiprinātajā dizainā (0.14.0 un vēlāk); tās šeit nav uzskaitītas pa vienai.

## 5. Trīs kategorijas

Kategorijas piešķīris aģents pēc apstiprinātā 02. posma uzdevuma, maketiem un Jāņa 2026-12-23 prasībām. Jānis tās var mainīt. **Neviena atšķirība netiek izņemta no plāna bez Jāņa apstiprinājuma.**

### A. Apzināti mainītas funkcijas

Izriet no apstiprinātā dizaina, navigācijas vai maketiem.

M1, M2, M3, M4, M5, M6, T1, T2, T3, T4, T6, T10, I1, I2, I3, S9 (makets 11), S11, S12 (vairāki šāvēji ir instruktora vidē), S14 (makets 11 sērijā rāda tikai treniņa vadību).

### B. Nepamatoti pazudušas funkcijas

Neviens apstiprināts dokuments neprasīja no tām atteikties, vai arī Jānis to tagad prasa atpakaļ.

| Nr. | Kas | Kur atjaunot (priekšlikums) |
|---|---|---|
| S1 | Kameras skats sērijas laikā, izvēle «Kamera / Grafiskais». Makets 11 un 17 rādīja tikai grafiku, bet jaunā prasība ir pārāka | 02. posma labojumi |
| S2 | Robeža, gredzeni, kodi, riska maska, sarkanais aplis, kustības līnijas; klāt zilgans pildījums ar orientāciju un kodu slēdzis | 02. posma labojumi |
| S3 | Gaismas rādītājs | 02. posma labojumi |
| S4 | „UGUNI!” uz ekrāna | 02. posma labojumi |
| S5, S6, S7 | Individuālā rezultāta kustības līnijas, grupas izmērs, šāviena izcelšana | 02. posma labojumi |
| S8 | Garām šāvienu uzrādīšana individuālajā rezultātā (kvadrātveida mērķis no maketa 12 paliek) | 02. posma labojumi |
| S10 | Punktu skaitļi un saraksts lāzera pārbaudē | 02. posma labojumi |
| S13 | Restarts sērijas laikā | 02. posma labojumi |
| T5 | Pilnekrāns individuālajā sērijā un rezultātā | 02. posma labojumi |
| I5 | Paneļa aizvēršana, klikšķinot ārpus tā | 02. posma labojumi |

„02. posma labojumi” ir atsevišķs PR pēc 0.20.1 parauga. Plānā tāda posma nebija, tāpēc tas tur ierakstīts kā priekšlikums ([plāns](DRYRAY_PLANS.md)).

### C. Funkcijas, kuru gatavība vēl jāpārbauda

| Nr. | Kas | Kur pārbaudīt |
|---|---|---|
| T7 | Pauze (zināma kļūda K17) un restarta apstiprinājums | 11. posms |
| T9 | Jaunie un mainītie tastatūras taustiņi ar īstu ierīci | 11. posms |
| N1 | Iestatījumu saglabāšana un atjaunošana uz noklusējumu (jauna) | 11. posms |
| N2 | Kameras kļūdu paziņojumi un „Atjaunot kameru” (jauna) | 11. posms |

Turklāt **neviena uztveršanas funkcija šajā versijā nav pārbaudīta ar īstu kameru, mērķi un lāzeru**, arī tās A un B kategorijā un nemainītās. Tas pats attieksies uz atjaunoto kameras skatu. Fiziskās darbības un drošības pārbaudes ir obligātas pirms nodošanas reālai lietošanai.

## 6. Kas jāņem vērā

- Sākotnējā versijā pēc sērijas arī bija tikai zīmētais mērķis. Kameras attēls rezultātā nekad nav bijis.
- S1 un S2 radās 0.20.0, sekojot maketiem 11 un 17 (`docs/makets/`). Jaunā prasība ([produkta 3. sadaļa](DRYRAY_PRODUKTS.md), „Treniņa attēls”) ir jaunāka un ir pārāka par šiem maketiem.
- Imitētā pārbaudē divi mērķi vienā kamerā ar mērķa platumu 370–400 pikseļi no 1280 neieskaitīja nevienu šāvienu **abās versijās**. Tas nav saskarnes maiņas radīts; iespējams, tā ir zināmā kļūda K1, bet cēlonis atsevišķi nav pārbaudīts.

## 7. 02. posma nepilnības pēc Jāņa praktiskās pārbaudes (0.21.0, testa vide)

2026-12-23. Jānis pārbaudīja Cloudflare testa vidi ar savu datoru un kameru. **Fiziskā pārbaude nav izturēta.**

| Nr. | Jāņa konstatējums | Automātiskie testi tai pašā versijā | Ko dara 0.21.1 | Vēl jāpārbauda ar īstu kameru |
|---|---|---|---|---|
| J1 | Pirms BOOT animācijas uz brīdi parādās cits logs vai fragments | Izturēti: pārbaudīja tikai BOOT, ne brīdi pirms tā | Kamēr skripts nav gatavs, lapu nerāda; jauns tests ar aizkavētu skriptu | Vai testa vidē vairs nemirgo |
| J2 | Kamera atpazīta pēc nosaukuma, bet video melns | Izturēti: imitētā kamera vienmēr dod attēlu | Melnu attēlu atpazīst, parāda iemeslus un web kamerai atgriež automātisko ekspozīciju; ļauj izvēlēties citu kameru | **Cēlonis nav zināms.** Iespējas: fiksētā ekspozīcija (tā bija jau sākotnējā versijā), kameru lieto cita programma, objektīva aizsegs, izvēlēta cita (piemēram, IR) kamera |
| J3 | Nevar izvēlēties, kuru pieslēgto kameru lietot | Izturēti: izvēle bija tikai „Aprīkojums” lapā pēc „Atrast kameras”, un individuālajā ceļā to nemeklēja | Kameras saraksts starta lapā un „Iestatījumi” → „Kamera” | Vai sarakstā ir visas pieslēgtās kameras un pārslēgšana strādā |

Automātiskie testi lieto imitētu kameru un pierāda tikai programmas gaitu. Tie neapliecina, ka īsta kamera dod attēlu vai ka trāpījumus uztver.

B kategorijas funkcijas (S1–S8, S10, S13, T5, I5) un izvēle «Kamera / Grafiskais» ir atjaunotas 0.21.1, pārbaudītas tikai ar imitētu kameru.

## 8. Jāņa praktiskā pārbaude ar web kameru (0.21.1, testa vide)

2026-12-23. Web kamera Logi C270, sarkans lāzers, seši ekrānuzņēmumi. Fiziskā pārbaude **vēl nav izturēta**. ELP global shutter (IR) kamera vēl nav pārbaudīta.

### Kas strādāja

| Konstatējums | Piezīme |
|---|---|
| Kamera darbojas | J2 (melns video) neatkārtojās; 0.21.0 cēlonis nav noskaidrots |
| Sarkano lāzeru uztver | |
| „Kamera / Grafiskais” pārslēdzas | |
| Kalibrācija „pagaidām ok” | |

### Kas nestrādāja

| Nr. | Jāņa konstatējums | Cēlonis (pēc koda un ekrānuzņēmumiem) | 0.21.2 |
|---|---|---|---|
| P1 | Pēc lāzera pārbaudes sērijā paliek testa punkti | Sagatavošanās punktus nenotīrīja | Labots |
| P2 | Viena šāvēja skats nesakārtots | Platā ekrānā sānu kolonna bez platuma ierobežojuma | Labots |
| P3 | Navigācija uzreiz met uz sākumu | Augšējā poga veda uz sākumlapu | Labots |
| P4 | Šķiet, ka automātika un kameras iestatījumi (fons u.c.) nedarbojas | Ekspozīcijas slīdnis web kamerai ar fiksētu ekspozīciju neko nedara; „Rezerves” sliekšņi neietekmē galveno detektoru (K5, K6) | Slīdnis izslēgts un paskaidrots. Vai to padarīt strādājošu, jālemj |
| P5 | Pēc auto kalibrācijas „Pārāk gaišs fons” | K4: aprēķinā `p95` ir 5. procentile, tāpēc slieksnis un ekspozīcijas mērķis ir nepareizi | Nav labots (maina uztveršanu) |
| P6 | Individuāli nevar trenēties ar draugu | Vairāki šāvēji bija tikai instruktora vidē (S11) | Pievienots |
| P7 | Kamerai pieslēdzoties nav ielādes joslas | | Pievienots |
| P8 | Dzīvajā skatā nav trāpījumu numuru | | Pievienoti |
| P9 | Pazūdot mērķim, to nerāda un paliek viltus forma | Tiek paturēta pēdējā homogrāfija | Brīdinājums un atzīmēta vecā robeža |
| P10 | Pēc mērķa kustības jaunu kalibrāciju neaprēķina | Atskaites un sērijas laikā kalibrācija ir iesaldēta | Tikai brīdinājums; pārrēķins maina uztveršanu |
| P11 | Nav pilna šāviena cikla animācijas, ir tikai līnija | Ieraksta tikai trāpījumu un līdz 1,2 s pēc tā | „Atskaņot šāvienus” rezultātā; ceļš pirms šāviena prasa izmaiņas dzinējā |

„Viena kamera ņem vairākus mērķus” ir **uzslava**: tas strādā kā sākotnējā versijā, un tā jāsaglabā (Jānis, 2026-12-23).

Versijā 0.21.4 labots P4, P5 un P10 (maina uztveršanu; Jāņa lēmums). Ar īstu kameru nav pārbaudīts.

Ekrānuzņēmumā redzams arī 0 punktu šāviens kadra stūrī; vai tas ir viltus šāviens, nav apstiprināts.

## 9. Jāņa telefona pārbaude (0.21.2, testa vide)

2026-12-23. Jāņa telefons (iPhone, pārlūka ekrānuzņēmums). Vēl jāpārbauda ar īstu telefonu.

| Nr. | Jāņa konstatējums | 0.21.3 |
|---|---|---|
| T1 | Galvenē nav pilnā logo | Labots |
| T2 | Dizains nesakārtots; rezultātu pārskatam jāritina | Rezultāts kompaktāks |
| T3 | Rāda izvēli starp web un global shutter kameru, lai gan telefonam ir savas kameras | Labots |
| T4 | Individuālajā režīmā elementi pārklājas | Labots starta skatā |
| T5 | Instruktora režīms ar vairākiem šāvējiem telefonā nav lietojams; vajag savienojumu ar datoru, telefons kā kamera | Nav darīts; [03. posms](uzdevumi/03_savienojums.md) |

## 10. Jāņa telefona pārbaude (0.21.4, testa vide)

2026-12-24. Ar īstu telefonu 0.21.5 vēl nav pārbaudīts.

| Nr. | Jāņa konstatējums | 0.21.5 |
|---|---|---|
| U1 | Mērķi pakustinot, salāgošana lēna un par kustību neziņo; tiek tverti šāvieni, kad šablons nesakrīt | Paziņo uzreiz, nesakritībā šāvienus neieskaita, salāgo pēc 0,4 s miera |
| U2 | Rezultātā punkts jātur, lai iekrāsotos; iezīmējas teksts | Labots: viens pieskāriens |
| U3 | Auto kalibrācija gaismai nedarbojas telefonā | Kustībā mērītu rezultātu vairs nepielieto (ekrānā troksnis bija 119, slieksnis 140). Cēlonis secināts no ekrānuzņēmuma, ar iPhone nav apstiprināts. iPhone neļauj fiksēt ekspozīciju |
| U4 | Iestatījumi jāatceras | Izvēles glabā pārlūkā; kameru atrod arī pēc nosaukuma. Kalibrācijas vērtības glabā tikai līdz pārlādei, jo tās atkarīgas no gaismas |
| U5 | Web kamerai noklusējumā sarkanais lāzers | Labots |
| U6 | Telefonā rezultāti svarīgāki par pogām | Tabula virs pogām |
| K1 | „Telpā nav īstas munīcijas” nevar apgalvot | „Pārliecinies, ka ierocis neizmanto īstu munīciju” |
| K2 | Kalibrāciju piedāvāt uzreiz, ar iespēju neveikt | Logs ekrāna vidū |

ELP global shutter kamera vēl nav pārbaudīta.

## 11. Jāņa telefona pārbaude (0.21.6, testa vide)

2026-12-24. „Sarkanais uz gaiša fona” Jānis atzina par noderīgu; datora skats ir labs.

| Nr. | Jāņa konstatējums | 0.21.7 |
|---|---|---|
| V1 | Telefonā diviem dalībniekiem katram savs logs un starts; jāritina | Viens kopīgs skats un vadība; guļus blakus |
| V2 | Drošības logs guļus sadalīts un jāritina | Divās kolonnās, bez ritināšanas |
| V3 | Rezultātā iekrāsot trāpīto apli (kā Mantis piemērā) | Iekrāso visus trāpītos gredzenus |
| V4 | Vajag sēriju vēsturi un noderīgo no piemēriem | 0.22.0: vēsture ierīcē, tabula, uzvarētājs, numurēti garāmšāvieni, „Pielāgojas…”, distance |

## 12. Jāņa izmēģinājums (0.22.0, testa vide)

2026-12-24, dators un telefons.

| Nr. | Konstatējums | 0.23.0 |
|---|---|---|
| H1 | Datorā ne visur pilns logo | Datorā pilns logo visās galvenēs |
| H2 | Vēsture telefonā nepārskatāma, pazudušas kolonnas | Tabula paliek tabula |
| H3 | Pēc dueļa nevar atvērt tabulu | Poga palika neaktīva pēc atgriešanās; salabots. Tabulā arī mērķi blakus, uzvarētie raundi, vidējais |
| H4 | Animācijā un pie izvēlēta šāviena visi apļi uzreiz | Gredzeni parādās pa vienam; izvēlētam šāvienam tikai savs |
| H5 | Vēsturē nav atskaņošanas, grafiku un analīzes | Pievienots, arī „Rezultāti” instruktoram ar filtriem |
| H6 | Vajag dalībnieku grupas | Grupas „Dalībnieki” lapā |
| H7 | Telefonā sērija ar 0 punktiem un līnijām lapas malās | Viltus šāvieni uz kodiem, kamerai kustoties; tagad tādus neieskaita. Ar īstu telefonu jāpārbauda |
| H8 | QR anketa dalībniekiem | Ierakstīta [03. posmā](uzdevumi/03_savienojums.md) |

