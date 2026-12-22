# Izglītības režīma koncepcija

Koncepcija, 2026-12-22. **Programmā no šī vēl nekas nav izstrādāts un nekas nav redzams.** Jautājumi Jānim ir pēdējā sadaļā.

![Makets](ekranuznemumi/izglitiba_makets.jpg)

*Makets, nevis programmas ekrānuzņēmums.*

## Doma

Skolēns risina uzdevumu, pieskaroties mērķa laukumam uz tāfeles, planšetes vai datora ekrāna. Vieta, kurai viņš pieskaras, ir atbilde. **Nevajag ne lāzeru, ne kameru, ne drukātus mērķus.**

Pieskāriens programmai ir tas pats „trāpījums” ar vietu laukumā, ko vēlāk var dot arī lāzers. Tāpēc uzdevumus veido vienreiz, un tie der abiem.

## Principi

1. **Mācību mērķis vispirms.** Katram uzdevumam ir viena prasme, ko tas trenē.
2. **Kļūda dod skaidrojumu.** Pēc atbildes redzams pareizais risinājums, nevis tikai „nepareizi”.
3. **Precizitāte ir svarīgāka par ātrumu.** Laiku var izslēgt.
4. **Bez šaušanas valodas.** Nav „Šauj!” un „Uguni!”; ir „Pieskaries” un „Sākam”.
5. **Bez skolēnu datiem.** Vajag tikai grupas numuru vai segvārdu, un rezultāti paliek ierīcē.

## Uzdevumi

| Nr. | Uzdevums | Ko dara skolēns | Ko trenē | Kā vērtē |
|---|---|---|---|---|
| U1 | **Izrēķini un trāpi** | Redz „Savāc 24 ar 3 pieskārieniem” un izvēlas gredzenus, kuru summa der | Galvas rēķini, saskaitāmie | Summa sakrīt; redzami arī citi risinājumi |
| U2 | **Koordinātas** | Atrod punktu (−3; 4) koordinātu tīklā | Koordinātu plakne, vektori | Attālums līdz pareizajam punktam |
| U3 | **Vidējais un izkliede** | Redz 5 punktus un atzīmē, kur ir to vidējais; salīdzina divas grupas | Vidējais, precizitāte pret pareizību, mērījumu kļūdas | Attālums līdz aprēķinātajam vidējam |
| U4 | **Reakcijas laiks** | Pieskaras, tiklīdz parādās zīme; atkārto 5 reizes | Mērījumu sērija, vidējais, bioloģija | Laiks un vidējais; pārāk agrs pieskāriens neskaitās |
| U5 | **Atbilžu lauki** | Izvēlas vienu no 4 laukiem ar atbildēm | Jebkurš priekšmets, skolotāja jautājumi | Pareizi vai nepareizi, ar paskaidrojumu |
| U6 | **Secība** | Atkārto redzētu simbolu secību | Atmiņa, uzmanība | Garākā pareizā secība |

### Piemērs: U1 „Izrēķini un trāpi”

1. Ekrānā ir mērķis ar gredzeniem 1–10 un uzdevums: **Savāc 24 ar 3 pieskārieniem.**
2. Skolēns pieskaras 9. Redzams: „9, atlicis 15 un 2 pieskārieni”.
3. Pieskaras 8, tad 7. Summa ir 24, uzdevums izpildīts.
4. Programma parāda citus risinājumus: 10 + 10 + 4, 8 + 8 + 8.
5. Ja summa nesanāk, redzams, par cik kļūdījies, un var mēģināt vēlreiz.

Līmeņi: 1) summa līdz 20; 2) summa līdz 30; 3) reizināšana, piemēram, dubultie gredzeni; 4) aizliegts viens gredzens.

## Kā norit stunda

1. Skolotājs sākuma ekrānā izvēlas **Izglītība**.
2. Četras šūnas, tas pats gredzens, ko lieto treniņš: **1 Uzdevums, 2 Grupas, 3 Līmenis, 4 Laiks**.
3. Grupas (1–4) atbild pēc kārtas vienā ekrānā. Krāsas ir tās pašas, kas dalībniekiem.
4. Pēc katras atbildes ir īss skaidrojums, beigās kopsavilkums: kas izdevās un ko atkārtot.

Vienlaicīga atbildēšana atkarīga no tāfeles: ne visas atšķir vairākus pieskārienus. Tāpēc pirmajā versijā ir kārtas.

## Pieejamība

- Visu var izdarīt ar pieskārienu, peli vai tastatūru (bultiņas pārvieto krustiņu, Enter apstiprina).
- Atbilžu lauki ir vismaz 64 px, un zīmes atšķiras ne tikai ar krāsu.
- Uz lielas tāfeles vadības pogas ir apakšā, lai tās aizsniedz arī mazāki skolēni.

## Tehniskais risinājums

| Daļa | Risinājums |
|---|---|
| Ievade | `pointerdown` laukumā dod `{ u, v, t }`, tāds pats notikums kā [arhitektūrā](DRAYRAY_ARCHITECTURE.md), 3. sadaļā |
| Punkti | Esošais `scoring.js` gredzeniem; koordinātām un vidējam jauns, neliels modulis |
| Zīmēšana | Esošais `digitalTarget.js` mērķis kā pamats |
| Uzdevumi | Katrs savā failā ar vienādu saskarni: sagatavot, pieņemt pieskārienu, novērtēt, paskaidrot |
| Valoda | Tā pati LV/EN vārdnīca |
| Internets | Nevajag; OpenCV.js un kamera šajā režīmā netiek ielādēta |

Lāzeru kā ievadi pievieno tikai pēc K1–K6 labošanas un fiziskajiem testiem.

## Posmi

| Posms | Saturs | Gatavs, kad |
|---|---|---|
| I1 | U1 un U2, 1–4 grupas pēc kārtas, LV/EN | Uzdevumu var izpildīt ar pieskārienu un tastatūru; testi pārbauda vērtēšanu un ekrānus; tikai tad parādās režīmu izvēle |
| I2 | U3 un U4, līmeņi, kopsavilkums | Izmēģināts vienā stundā ar skolotāju |
| I3 | U5 ar skolotāja jautājumiem no faila | Skolotājs pats sagatavo 10 jautājumus bez palīdzības |
| I4 | U6, prezentācijas logs, lāzers kā ievade | Pēc fiziskajiem testiem |

Ieteicams sākt ar U1 un U2: tie vislabāk izmanto mērķi, neprasa satura gatavošanu, un vērtējums ir viennozīmīgs.

## Kas jāizlemj Jānim

| Nr. | Jautājums | Ieteikums |
|---|---|---|
| I-1 | Kādam vecumam vai klasēm? | 4.–9. klase |
| I-2 | Kurās ierīcēs vispirms? | Interaktīvā tāfele un dators |
| I-3 | Vai rezultātus vajag saglabāt? | Pirmajā versijā ne |
| I-4 | Vai izglītības režīmā paliek DRY RAY zīmols ar tēmekli? | Zīme bez tēmekļa skolām |

Klašu un ierīču ieteikumi ir pieņēmumi, kas jāpārbauda ar skolotāju.
