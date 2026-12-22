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

## 7. Vieta nākotnes režīmiem

Programmā par šiem režīmiem nekas nav redzams. Dizainā tiem ir paredzēta vieta:

```text
Sākuma ekrāns
┌ DRY RAY ───── [ Treniņš | Izglītība | Prezentācija ] ───── LV EN ┐
│   šūnu gredzens            soļa panelis                          │
└ Sadalījums ──────────────────────────────────────────────────────┘
```

- **Režīmu izvēle** aizstās virsrakstu „Treniņa iestatīšana” augšējās joslas vidū. To pievieno tikai tad, kad strādā vismaz divi režīmi.
- **Izglītība** ([koncepcija](DRAYRAY_IZGLITIBA.md)) lieto to pašu gredzenu ar četriem saviem soļiem, piemēram, uzdevums, grupas, laiks un ierīces. Tāpēc programmā jau tagad ir „dalībnieks”, nevis „šāvējs”.
- **Prezentācija** ir atsevišķs logs projektoram bez vadības pogām. Tā pamatā ir viena dalībnieka izkārtojums: mērķis, numurs, vārds un lieli punkti. Punktu izmērs jau tagad aug līdzi loga augstumam.
- **Vairāk nekā četri dalībnieki** prasīs sarakstu, nevis mazākus logus.

## 8. Valodas

Visi teksti ir `app/src/i18n.js`, katrs uzreiz latviski un angliski. Valodu var mainīt arī sērijas laikā. Jaunu tekstu bez abām valodām noraida `tests/audits/valodas.cjs`.
