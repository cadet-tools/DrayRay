# DrayRay dizaina koncepcija

Ieviesta versijā 0.14.0. Šis dokuments ir pamats visiem nākamajiem ekrāniem.

![Sākuma ekrāns](ekranuznemumi/0.14_sakums.jpg)
![Četri dalībnieki](ekranuznemumi/0.14_4_dalibnieki.jpg)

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

> No 0.18.0 režīmu izvēles augšējā joslā nav; pašreizējā navigācija aprakstīta [platformas dokumentā](DRAYRAY_PLATFORMA.md). Zemāk ir 0.14.0–0.17.0 koncepcija.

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

- Parastā tekstā raksta **DrayRay**, saīsinājums ir **DR**.
- Esošos logotipus, to stilizēto rakstību, proporcijas un grafiskos elementus nemaina, arī izglītības režīmā.

## 8. Valodas

Visi teksti ir `app/src/i18n.js`, katrs uzreiz latviski un angliski. Valodu var mainīt arī sērijas laikā. Jaunu tekstu bez abām valodām noraida `tests/audits/valodas.cjs`.
