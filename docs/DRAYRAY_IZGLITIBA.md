# Izglītības režīms

Iebūvēts versijā 0.16.0, aktivitāšu bibliotēka un redaktors pievienoti versijā 0.17.0. **Darbojas bez lāzera, kameras, drukātiem mērķiem un interneta.** Līdz šim pārbaudīts pārlūkā ar skārienekrāna emulāciju, bet vēl ne ar īstu tāfeli, planšeti vai skolēniem.

![Izrēķini un trāpi](ekranuznemumi/0.16_izrekini_un_trapi.jpg)

## Doma

Skolēns risina uzdevumu, pieskaroties laukumam uz tāfeles, planšetes vai datora ekrāna. Vieta, kurai viņš pieskaras, ir atbilde.

## Principi

1. **Mācību mērķis vispirms.** Katram uzdevumam ir viena prasme, ko tas trenē.
2. **Kļūda dod skaidrojumu.** Pēc pirmās kļūdas redzams, kas nesakrīt, un var mēģināt vēlreiz. Pēc otrās redzams pareizais risinājums.
3. **Precizitāte ir svarīgāka par ātrumu.** Laiks sākumā ir izslēgts.
4. **Bez šaušanas valodas.** Ir „Pieskaries” un „Sākam”. To pārbauda tests.
5. **Bez skolēnu datiem.** Vajag tikai grupas numuru. Rezultātus nesaglabā un nekur nesūta.

## Uzdevumi

| Nr. | Uzdevums | Ko dara skolēns | Ko trenē | 1. līmenis | 2. līmenis | 3. līmenis |
|---|---|---|---|---|---|---|
| U1 | **Izrēķini un trāpi** | Izvēlas gredzenus, kuru summa ir uzdotais skaitlis | Galvas rēķini | Summa līdz 20 | Summa līdz 30, viens gredzens aizliegts | 4 pieskārieni, gredzeni 7–10 dubulti |
| U2 | **Koordinātas** | Atrod punktu tīklā | Koordinātu plakne | No 0 līdz 10 | No −5 līdz 5 | Pārvietojums no dotā punkta |
| U3 | **Vidējais un izkliede** | Atzīmē vidējo vai izvēlas grupu | Vidējais, mērījumu izkliede | 3 skaitļi uz ass | 4 punkti plaknē | Divu grupu salīdzinājums |
| U4 | **Reakcijas laiks** | Pieskaras, kad parādās zaļš aplis | Mērījumu sērija, vidējais | Viena zīme | Ar maldinošu dzeltenu trijstūri | Viens no 9 laukiem |
| U5 | **Atbilžu lauki** | Izvēlas vienu no 4 atbildēm | Jebkurš priekšmets | 12 pamata jautājumi | 12 vidēji | 12 grūti |
| U6 | **Secība** | Noskatās un atkārto simbolus | Atmiņa, uzmanība | 4 simboli, sāk ar 3 | 6 simboli, sāk ar 4 | 9 simboli, sāk ar 5, ātrāk |

| Koordinātas | Atbilžu lauki |
|---|---|
| ![Koordinātas](ekranuznemumi/0.16_koordinatas.jpg) | ![Atbilžu lauki](ekranuznemumi/0.16_atbilzu_lauki.jpg) |

## Kā norit stunda

![Izvēlne](ekranuznemumi/0.17_izglitiba_izvelne.jpg)

1. Sākuma ekrānā augšā izvēlas **Izglītība**.
2. Izvēlas **1 Uzdevums, 2 Grupas, 3 Līmenis, 4 Laiks** un spied **Sākt**.
3. Grupas (1–4) atbild pēc kārtas vienā ekrānā. Vienam skolēnam izvēlas vienu grupu.
4. Beigās ir kopsavilkums: katras grupas rezultāts un uzdevumi, ko atkārtot, ar risinājumu.

![Kopsavilkums](ekranuznemumi/0.16_kopsavilkums.jpg)

### Punkti

| Atbilde | Punkti |
|---|---|
| Pareizi ar pirmo reizi | 2 |
| Pareizi ar padomu vai otrajā mēģinājumā | 1 |
| Nepareizi vai beidzies laiks | 0 |

Ja jautājumam ir tikai divas atbildes, otra mēģinājuma nav. Reakcijas laikam rāda vidējo un ātrāko mērījumu, secībai garāko pareizi atkārtoto. Reakcijas laikā ietilpst arī ekrāna aizkave, tāpēc salīdzināt var tikai rezultātus no vienas ierīces.

## Aktivitāšu bibliotēka

No 0.17.0. To atver pelēkā šūna **Bibliotēka**.

![Bibliotēka](ekranuznemumi/0.17_biblioteka.jpg)

- **Manas aktivitātes** var izmantot, rediģēt, dublēt, eksportēt un dzēst.
- **Demonstrācijas aktivitātes** ir seši iepriekš aprakstītie uzdevumi. Tos nevar mainīt, bet var dublēt un labot kopiju. „Atbilžu lauki” kopijā ir 12 gatavie jautājumi sākuma ekrānā izvēlētajā līmenī un pašreizējā valodā.
- **Meklēšana** skatās nosaukumā, aprakstā, kategorijā, jautājumos un atbildēs. Garumzīmes nav jāraksta.
- **Izmantot** atgriež sākuma ekrānā ar aktivitātes grūtību, laiku un uzdevumu skaitu. Tos vēl var mainīt šai stundai.

### Redaktors

![Redaktors](ekranuznemumi/0.17_redaktors.jpg)

| Lauks | Ko var iestatīt |
|---|---|
| Uzdevuma veids | „Atbilžu lauki” ar saviem jautājumiem vai jebkurš no pārējiem pieciem uzdevumiem ar savu grūtību un laiku |
| Kategorija | Septiņas gatavas vai sava |
| Grūtības pakāpe | 1–3. Jautājumu aktivitātei tā palīdz tikai meklēt; citiem uzdevumiem nosaka saturu |
| Laiks vienai atbildei | 5–600 s vai bez ierobežojuma |
| Uzdevumi katrai grupai | 1–20. Ja jautājumu ir mazāk, tie atkārtojas |
| Jautājumi | Līdz 200, katram 2–4 atbildes un neobligāts paskaidrojums |

Vairākus jautājumus uzreiz ielīmē kā tekstu vai no Excel. Katrā rindā pareizā atbilde ir pirmā:

```text
Kurā gadā dibināta Latvijas valsts?; 1918; 1920; 1991; 1905
Vai ūdens ir savienojums?; Jā; Nē
```

### Imports un eksports

Aktivitātes glabājas **tikai šajā pārlūkā**. Notīrot vietnes datus, tās pazūd, tāpēc svarīgās eksportē.

- Eksportētais `.drayray.json` fails der citā datorā ar DrayRay.
- `.csv` vai `.txt` fails ar jautājumu rindām kļūst par vienu aktivitāti ar faila nosaukumu. Šūnas atdala ar semikolu vai tabulatoru.
- Tādu pašu aktivitāti importējot izlaiž, mainītu pievieno blakus. Pēc importa redzams, cik pievienots un cik izlaists.

Skolēnu vārdus aktivitātēs neraksta.

## Vadība un pieejamība

Planšetē, telefonā vai tāfeles pārlūkā programmu atver no datora ar `npm run tikls` ([instrukcija](LIETOTAJA_INSTRUKCIJA.md#telefons-un-planšete)).

| Ierīce | Kā strādā |
|---|---|
| Tāfele, planšete, telefons | Pieskaries, vari pavilkt, lai precizētu, un atlaid. Otru pirkstu vai plaukstu ignorē |
| Pele | Klikšķis |
| Tastatūra | Bultiņas pārvieto krustiņu, Enter atzīmē, Backspace atsauc, Tab ved uz pogām. Reakcijas 3. līmenī spied lauka ciparu |

- Vadības pogas ir ekrāna apakšā; atbilžu lauki ir vismaz 64 px.
- Pareizo un nepareizo rāda arī ar ✓ un ✕, ne tikai ar krāsu.
- **Pilnekrāns** noder tāfelei. Darba laikā ekrāns nenodziest, ja pārlūks to atļauj.

## Kas šajā versijā nav

- Vienlaicīga vairāku grupu atbildēšana: ne visas tāfeles atšķir vairākus pieskārienus.
- Rezultātu saglabāšana vai eksports.
- Prezentācijas logs otram ekrānam.
- Attēli jautājumos, vairākas pareizās atbildes un kopīga bibliotēka vairākiem skolotājiem.
- Lāzers kā ievade. To pievieno tikai pēc K1–K6 labošanas un fiziskajiem testiem.

## Tehniskais risinājums

| Fails (`app/src/edu/`) | Atbildība |
|---|---|
| `tasks.js` | Katrs uzdevums ar vienādu saskarni: sagatavot, pārbaudīt, padoms, paskaidrot. Ekrānu nepazīst |
| `boards.js` | Laukumi: mērķis, koordinātu tīkls, pogas, simboli |
| `education.js` | Izvēlne, kārtas, laiks, punkti, kopsavilkums |
| `questions.js` | Gatavie jautājumi LV/EN un jautājumu rindu nolasīšana |
| `library.js` | Aktivitāšu pārbaude, glabāšana, meklēšana, imports un eksports |
| `libraryView.js`, `editor.js` | Bibliotēkas un redaktora ekrāni |

Pārbaudes ir `tests/audits/izglitiba.cjs` un `biblioteka.cjs`, skat. [testu plānu](DRAYRAY_TEST_PLAN.md).

## Kas jāizlemj Jānim

| Nr. | Jautājums | Kā ir tagad |
|---|---|---|
| I-1 | Kādam vecumam vai klasēm? | Saturs veidots aptuveni 4.–9. klasei; tas ir pieņēmums, kas jāpārbauda ar skolotāju |
| I-2 | Kurās ierīcēs vispirms izmēģināt? | Der visām; ieteikums ir interaktīvā tāfele un dators |
| I-3 | Vai rezultātus vajag saglabāt? | Nesaglabā |
| I-4 | Zīmols skolām | **Atbildēts 2026-12-22:** esošie logotipi paliek nemainīti |

Pirms lietošanas skolā gatavos jautājumus un paskaidrojumus jāpārskata skolotājam.
