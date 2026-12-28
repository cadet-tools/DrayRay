# DRYRAY dizaina koncepcija

## V0.46.3 aprobācija

Kļūdu galerijas paraksta vietu nosaka garākais teksts. Paraksts pārklāj tikai attēla apakšējo fonu. Attēlu proporcijas saglabātas.

## V0.46.2 · Apmācība

Attēls atver pilnekrāna skatu ar × un 2× palielinājumu. Atbildes poga ir atdalīta no attēla. Portreta režīmā A un B ir blakus un C zem tām centrā, pirksta kartītēm poga ir pilnā attēla augstumā. Attēli saglabā proporcijas un pilnu kadru. Numuri un divu posmu gaismas piesaistītas attēla laukumam. Acu attēlu oriģinālie angļu uzraksti saglabāti ar lokalizētu parakstu. Samazinātas kustības režīmā ķeksītis ir statisks.

**Spēkā esošais dokuments** saskarnes darbam, arī Codex auditam. Atjaunots 2026-12-26. 0.46.1 ir 0.46.0 praktiskās aprobācijas kandidāts. Apstiprinājums vēl jāsaņem. Skatu saraksts: [DRYRAY_EKRANI.md](DRYRAY_EKRANI.md). Zemāk „0. Pašreizējais stāvoklis” ir noteicošais; 1.–8. sadaļa ir pamatkoncepcija no 0.14.0.

## 0. Pašreizējais stāvoklis (0.45.0–0.46.1)

### 0.1. Apstiprinātā koncepcija

Tumša, mierīga vadības vide: sākuma ekrānā sešu šūnu gredzens ap DR zīmi, nošķelti stūri, Oswald virsraksti, Inter teksts, sarkans zīmolam un bīstamām darbībām, zaļš tikai „sākt” un „gatavs”. Jānis apstiprināja 0.14.0 dizainu kā pamatu (2026-12-22), 0.20.0 virzienu (2026-12-23), un vēlāk QR un rezultātu prezentācijas ekrānu dizainu.

### 0.2. Saglabājamie elementi (nemaina bez Jāņa piekrišanas)

- Logotipi un zīmes: DRYRAY, DR, CADET.LV; proporcijas un rakstība.
- Krāsas (3. sadaļa, mainīgie `app/css/app.css`), fonti Oswald un Inter.
- Sākuma ekrāna šūnu dizains.
- BOOT animācija un drošības logs ar ikonām un animāciju.
- Drošības informācija un STOP paziņojumu redzamība.
- QR prezentācijas un rezultātu prezentācijas ekrāni; atsevišķs logs otram monitoram.
- Apmācības sadaļu struktūra; vadītāja slēdzis apmācībai.
- Visi iestatījumi un funkcijas: pārkārtot drīkst, noņemt nedrīkst.
- Nodarbības kopējā laika skaitītāju neatjaunot.

### 0.3. Saskarnes struktūra

- **Divas vides:** individuālā un vadītāja. Telefonā tikai individuālā un dalībnieka vide; „Kas trenējas?” telefonā nerāda.
- **Galvene:** sākumlapā logotips, vide un izvēlne; iekšlapā DR zīme, nosaukums un „Uz sākumu”.
- **Kājene:** CADET.LV logo, DRYRAY, versija, privātuma politika. Viena rinda, nekā cita. Treniņa un uzdevuma pilnekrāna skatos kājenes nav.
- **Dalībnieka telefons:** savienojuma statuss augšā pa labi; dalības beigšana ir ikona augšējā joslā ar apstiprinājumu; „Sērija X no X” augšā pie laika; galvenais redzams bez ritināšanas; mērķis pēc iespējas liels.
- **Vadītāja sagatavošana:** seši īsi posmi (Vingrinājums, Pozīcijas, Aprīkojums, Anketa, Drošība, Dalībnieki).
- **Pogas:** viss, ko var spiest, izskatās kā poga; numurētā pogā numurs pa kreisi, teksts centrēts atlikušajā vietā.
- **Testa vides zīme:** maza, augšā centrā.
- **Nosaukumi:** „vadītājs” / „Leader”, nevis „instruktors”.

### 0.4. Zināmās dizaina problēmas un riski

Visi 0.45.0 labojumi pārbaudīti tikai ar imitāciju un **Jānis tos vēl nav aprobējis**.

| Nr. | Kas | Avots |
|---|---|---|
| D1 | Atkārtojas tās pašas problēmas: nevienādas pogas, atkāpes, pārklāšanās; labots pa vienam ekrānam, nevis sistēmiski | Jānis 25.12. un 26.12.; A01, A11, 26.12. 14. punkts |
| D2 | Ne visi ekrāni pārskatīti ritināšanai un ekrāna platības izmantojumam, īpaši telefonā un guļus | 25.12. papildinājums |
| D3 | Vienots pogu, kartīšu, virsrakstu un paziņojumu dizains tikai daļējs (CSS sadalīts `app.css`, `shell.css`, `flow.css`, ar versiju papildinājumiem faila beigās) | plāna reģistrs; kods |
| D4 | Maketi ne visur atbilst rezultātam; punktu pa punktam nav salīdzināti | Jānis 25.12. |
| D5 | Ekrānā „Nodarbība pabeigta” 0.44.0 bija redzams „Dalība: Pieteikta”; jāpārbauda 0.45.0 | 26.12. audits |
| D6 | Mācību animācijas (dominējošā acs, mēlīte, elpošana) Jānis vēl nav novērtējis | 26.12. 6.–8. punkts |
| D7 | Šis dokuments un `docs/ekranuznemumi/` līdz 0.18.0 rāda vecāku izskatu; jaunāki maketi ir `docs/makets/` un Jāņa apstiprinātie (skat. zemāk) | |

Jāņa apstiprinātie vēlāko ekrānu maketi un jaunākie ekrānuzņēmumi nav repozitorijā; tie ir Claude projekta mapē (`maketi/`, `dryray-0.45.0/`). Ja Codex tos vajag, Jānim tie jāpievieno.

Skices (mēlīte, dominējošā acs) ir tikai paraugi: programmā un repozitorijā tās neliek.

### 0.5. Kopīgo stilu lietošana · audita kandidāts, gaida aprobāciju

Pirms jauna skata atrodi analogu [ekrānu reģistrā](DRYRAY_EKRANI.md).
Skatam ar standarta galveni izmanto esošo `.appbar` un `.appbar-title`.
Galvenes minimālo augstumu nosaka `--bar-h`, garš virsraksts drīkst aplūzt.
Kājeni veido esošais `#foot.foot`, tās saturu sk. 0.3. Jaunā skatā to nekopē.

| Vajadzība | Esošais risinājums |
|---|---|
| Virsma | `app/css/app.css` nosaka 3. sadaļas paleti. Lapas fons `--bg`, kartītei `--surface`, izceltai grupai `--surface-2`, atdalīšanai `--line`. Tekstam `--ink` un `--muted`. |
| Ritms | 4 px `--space-1` etiķetei un laukam, 8 px `--space-2` saistītiem elementiem, 12 px `--gap` grupām, 16 px `--space-4` sadaļām, 24 px `--space-6` kolonnām. Ārējās malas `--pad` vai `--pads` drošajam laukumam, kartītēs `--panel-pad` (12–16 px). |
| Teksts | Virsrakstiem h1/h2 un `--display`, sagatavošanas h2 izmanto `--title-size` (22–26 px). Pamattekstam `--text`, paskaidrojumam `.hint`. Skaitļu kolonnās lieto tabulārus ciparus. |
| Darbības | Izmanto button vai navigācijai `.btn-link`. Abi lieto kopīgo stūru formu, `--control-pad` un `--btn-h` (40 px, skārienam 44 px). Galvenajai darbību rindai `--action-h` (48 px). Ikona `svg.ic` paliek 20×20 px. Sākšanai `.go`, bīstamai darbībai `.danger`, izvēlētai `.on`. Esošo disabled, aria un fokusa loģiku saglabā. |
| Kartītes un lauki | Vispārīgai kartītei `.card`, informācijas grupai `.info-cards > section`, anketā `.reg-group`. Etiķete `label.field` aptver nosaukumu un ievadi. Kļūdai izmanto esošo aria-invalid un `.field-error`. Ļauj laukam sarukt, garu vārdu aplauz ar overflow-wrap. |
| Numurēti soļi | `.prep-steps button` satur `.step-no`, b un small. Numurs pa kreisi, nosaukums centrā otrajā kolonnā. Līdz 860 px trīs kolonnas, līdz 680 px divas. Apmācības pogai atbilst `.course-item`. |
| Tabulas | Informācijas tabula ir `#infoBody`, rezultātiem `.result-table`, plašākai vēsturei `.hist-scroll`. Saglabā th, mērvienības, secību un mobilās etiķetes. Rezultātu otrā ekrāna proporcijas ir `scoreboard.css`. |
| Dialogi un statuss | Izmanto `dialog.dialog` ar virsrakstu un `.dialog-actions`. Garu saturu ritina logā. Īslaicīgiem ziņojumiem `#toasts .toast`, savienojumam `.conn-status`, dalībniekam `.reg-chip` ar tekstu. Krāsu nozīmes sk. 3. sadaļā. |

Jaunā režģī lieto `minmax(0,1fr)`, elastīgam bērnam `min-width:0`.
Ja loga augstums samazinās, saglabā ritināšanu un pārbaudi pēdējo pogu ar Tab.
Izmaiņu ievieto komponenta pamatnoteikumā, izņēmumu pie attiecīgā izmēra.
Skata ārējo izkārtojumu definē `shell.css`, plūsmu grupas `flow.css`, izstrādātāja logu `dev.css`.
Pievieno jaunajam skatam ceļu un obligātos elementus vizuālajā testā.

### 0.6. Aprobācijas papildinājumi · 0.46.1

- Pozīcijas paziņojumu un kameras iestatījumus rāda secīgi. Vienus un tos pašus vadības elementus telefonā ietver modāls dialogs ar redzamu aizvēršanu. Manuālajai anketai lieto vienas kolonnas režģi ar 16 px atstarpi starp grupām un 6 px starp nosaukumu un lauku.
- Vadītāja pozīcijām izmanto `.rot-card` un `.rot-lanes`. Brīvas režģa kolonnas neaiztur vietu. Ja ir četras pozīcijas un pieejami 488–983 px, lieto 2 × 2 režģi.
- Apmācības likuma numurs un virsraksts ir vienā `.course-law` rindā. Komandu saturs aizpilda pieejamo laukumu. Īsā horizontālā logā skaidrojums un navigācija sadalīti divās kolonnās. Pāreja uz nākamo soli atjauno sākuma pozīciju.
- `scannerPreviewButton()` izmanto īsā koda un pabeigtas dalības skatos. Pamats ir RouteMaster pilnekrāna ietvars, galvene, centrālais laukums un līnijas 2,2 sekunžu gājiens. DRYRAY līnija ir sarkana, ēna izdziest pagriezienos. Samazinātas kustības režīmā līnija nekustas. Līdz skenēšanas integrācijai saglabā „Izstrādē” abās valodās.
- Grafikā vienlaikus ir tikai viena izvēles līnija. Tā neuztver klikšķus un norāda to pašu punktu vai stabiņu, kuram atjauno paskaidrojumu.
- Drukāšanas lapas mērogošana notiek tikai ekrānam. A4 izmērus, marķierus un drukas ģeometriju saglabā.

## 1. Kas ņemts no kurienes

| No D3 un Jāņa maketa `design/DIZAINS.pptx` | No V5 | Kas mainīts |
|---|---|---|
| Sešas šūnas ap DR zīmi | Katram dalībniekam sava krāsa | Šūnas ir vienādas, tukšo vairs nav |
| Nošķelti stūri, Oswald virsraksti, tumšs fons | Zaļš „Sākt” | Sarkanais vairs nav uz visām malām |
| Kopējās pogas apakšā | Punkti un statuss nekad nav aizklāti | Statuss ir loga galvenē, nevis virs attēla |

## 2. Principi

1. **Viens ekrāns, viens nākamais solis.** Zaļa ir tikai poga, kas sāk.
2. **Statuss ir teikums ar risinājumu.** „Mērķis nav atrasts. Parādi kamerai drukāto mērķi.”
3. **Krāsai vienmēr blakus zīme vai teksts.** Statusu var saprast arī bez krāsām.
4. **Tehniskais ir pieejams, bet nav priekšā.** Marķieru numuri, kameras nosaukums un sliekšņi ir paneļos.
5. **Nerāda to, kas nestrādā.** Nākotnes funkcijām nav pogu.

## 3. Krāsas un burti

| Loma | Vērtība | Kur |
|---|---|---|
| Fons, virsma | `#0a0d0e`, `#111617` | Ekrāns, logi un paneļi |
| Sarkans | `#e10600` | Zīmols, izvēlētā šūna, apturēšana un neatgriezeniskas darbības |
| Zaļš | `#35c486` | Sākt, gatavs, sērija notiek |
| Dzeltens, gaiši sarkans | `#ffb020`, `#ff6257` | Brīdinājums, kļūda |
| Dalībnieki 1–4 | `#35c6e8`, `#a78bfa`, `#f472b6`, `#c6e34f` | Loga mala, numurs, mērķa līnijas |

V5 dalībnieku krāsas bija zaļa, zila, dzeltena un sarkana. Trīs no tām nozīmē arī statusu, tāpēc tās nomainītas.

Virsraksti un skaitļi ir Oswald, pārējais ir Inter. Abi fonti ir projektā (`app/assets/fonts`, OFL licence), tāpēc izskats nemainās bez interneta. Teksts ir vismaz 13 px, pogas vismaz 40 px, skārienekrānā 44 px.

## 4. Sākuma ekrāns

- Šūnas 1–4 ir soļi. Katra rāda nosaukumu un pašreizējo izvēli.
- Klikšķis atver soli panelī blakus. Agrāk lodziņi atvērās, uzbraucot ar peli, un aizsedza citas šūnas.
- „Tālāk” ved cauri soļiem, bet secība nav obligāta.
- Apakšā vienmēr redzams, kuram dalībniekam ir kura kamera un mērķis.

## 5. Treniņa ekrāns

- **Viens dalībnieks:** liels attēls, lieli punkti blakus un viena vadības rinda.
- **2–4 dalībnieki:** vienādi logi. Kopējās pogas ir apakšā, un katram logam ir savas.
- Platā vai zemā logā punkti ir blakus attēlam, šaurā zem tā.
- Katram sērijas šāvienam ir sava vieta, tāpēc uzreiz redz, cik atlicis. Pēc sērijas tur ir saraksts ar laikiem.
- Iestatījumi atveras blakus logiem, lai izmaiņas uzreiz redzētu kamerā. Cilnes: Sērija, Kamera, Skaņa, Papildu.

## 6. Statusi, paziņojumi, dialogi

| Veids | Kad lieto | Piemērs |
|---|---|---|
| Statuss augšā | Pastāvīgs stāvoklis | „Gatavi 2 no 4. Pārējiem mērķis vēl nav atrasts.” |
| Loga statuss | Viena dalībnieka stāvoklis | „Šauj! 3/5” |
| Paziņojums | Kaut kas tikko notika; pazūd pats | „Sērijā būs 10 šāvienu.” |
| Dialogs | Tikai tad, ja pazustu notiekošas sērijas rezultāti | „Beigt treniņu?” |

## 7. Darbības režīmi

> No 0.18.0 režīmu izvēles augšējā joslā nav; pašreizējā navigācija aprakstīta [platformas dokumentā](DRYRAY_PLATFORMA.md). Zemāk ir 0.14.0–0.17.0 koncepcija.

```text
Sākuma ekrāns
┌ logotips ────────── [ Treniņš | Izglītība ] ─────────────── LV EN ┐
│   šūnu gredzens            soļa panelis                           │
└ Sadalījums vai īss skaidrojums · autortiesības · versija ─────────┘
```

- **Režīmu izvēle** ir augšējās joslas vidū, telefonā otrajā rindā. Izvēle saglabājas. Rāda tikai strādājošus režīmus.
- **Izglītība** (no 0.16.0) lieto to pašu gredzenu: uzdevums, grupas, līmenis, laiks un pelēkā šūna bibliotēkai. Zaļā šūna sāk.
- **Bibliotēka un redaktors** (no 0.17.0) ir atsevišķi ekrāni ar to pašu augšējo joslu. Kartītēm ir viena zaļa poga „Izmantot”; redaktorā „Saglabāt” ir pielipusi apakšā. Atvērts ir viens jautājums, pārējie sakļauti.
- **Uzdevuma ekrāns:** laukums pa kreisi, jautājums, atbilde un grupas pa labi, trīs lielas pogas apakšā, lai uz tāfeles tās aizsniedz. Stāvā ekrānā laukums ir zem jautājuma, un pogas ir pielipušas apakšā.
- **Krāsas nozīmē to pašu:** zaļš ir pareizi vai turpināt, sarkans ir aizliegts vai nepareizi, grupas krāsa ir dalībnieka krāsa. Katrai krāsai blakus ir zīme (✓, ✕, cipars).
- **Izmēri:** atbilžu lauki vismaz 64 px. No 2400 px platuma teksts un pogas aug, lai tos redz no klases aizmugures.
- **Prezentācija** (vēl nav) ir atsevišķs logs projektoram bez vadības pogām, uz viena dalībnieka izkārtojuma pamata.
- **Vairāk nekā četri dalībnieki** prasīs sarakstu, nevis mazākus logus.

## 7.1. Zīmols

Jānis 2026-12-22 apstiprināja zīmola identitāti:

- Parastā tekstā raksta **DRYRAY**, saīsinājums ir **DR**.
- Esošos logotipus, to stilizēto rakstību, proporcijas un grafiskos elementus nemaina, arī izglītības režīmā.

## 8. Valodas

Visi teksti ir `app/src/i18n.js`, katrs uzreiz latviski un angliski. Valodu var mainīt arī sērijas laikā. Jaunu tekstu bez abām valodām noraida `tests/audits/valodas.cjs`.
