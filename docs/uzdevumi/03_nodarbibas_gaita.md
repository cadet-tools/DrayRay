# Nodarbības gaita (Jānis, 2026-12-25)

**Šis apraksts ir noteicošais** nodarbībai ar reģistrētiem dalībniekiem; tas ir jaunāks par [dalībnieka vidi](03_dalibnieka_vide.md) un aizstāj 0.31.2 maiņu modeli.

## Vadītāja priekšdarbi
1. Izveido grupu; nosaka pozīciju skaitu, piegājienu skaitu, sēriju skaitu un šāvienus sērijā; pēc vajadzības citus iestatījumus.
2. Sagatavo nodarbības vietu un parāda QR anketu.

## Gaita
1. Dalībnieki noskenē, aizpilda anketu un tiek reģistrēti; vadītājam veidojas saraksts.
2. Dalībnieks izlasa drošības noteikumus un spiež „Sapratu”.
3. Telefons rāda, ka jāgaida sava kārta.
4. Kad kārta tuvojas, ziņo „Tu esi nākamais”.
5. Kad kārta pienākusi, rāda, uz kuru pozīciju iet.
6. Dalībnieks pozīcijā spiež „Esmu pozīcijā”; atveras pozīcijas mērķis bez jaunas QR skenēšanas.
7. Vadītājs atļauj koplietošanu (ieslēdzams un izslēdzams iestatījums).
8. Vadītājs sāk treniņu; telefonā taimeris līdz sākumam un komanda „UGUNI!”.
9. Dalībnieks telefonā redz trāpījumus un rezultātus tāpat kā vadītājs.
10. Kad vadītāja noteiktais beidzies, telefons rāda „Atstāj pozīciju”; pēc „Sapratu” šajā pozīcijā sākas nākamā izlozētā dalībnieka cikls.
11. Pēc visa vingrinājumu kopuma dalībnieks redz savu vēsturi ar animācijām, rezultātiem un grafikiem (kā individuālajā vidē) un var saglabāt ierīcē vai Google kontā.

Vadītāja logos dalībnieki mainās pēc reālās situācijas. Dalībnieku bez telefona vadītājs jebkurā brīdī pievieno ar roku.

## Paziņojumi vadītājam
Zvaniņa ikona rīka labajā pusē; atverot: ziņojums un pogas apstiprināt, noraidīt, atvērt visu sarakstu. Sarakstā atzīmē atsevišķus vai visus un apstiprina vai noraida.

## Precizējumi un pieņēmumi
- Google kontā saglabāšana: 04. posmā (vajag Jāņa Google klientu). Apstiprināts.
- Pozīciju secība ir nejauša izloze.

## Vēl Jāņa prasības (2026-12-25)
- Vadītājs uzņem dalībnieku (nevis dalībnieks „gaida apstiprinājumu”); gaidīšanā „Gaidi savu kārtu” un numurs rindā.
- Dalībniekam visur pilns logotips un sākuma animācija (BOOT); virsraksti neaizstāj logotipu.
- Dalībnieka ekrānos animācijas un ikonas (savienošana, sinhronizēšana), moderni, nemainot kopējo dizainu.

## Realizācija (0.33.0)
`app/src/flow/queue.js` (rinda), `lesson.js` (soļi), `notify.js` (zvaniņš), `participant.js` (telefons). Tests: `tests/audits/pieteiksanas.cjs`. Ar īstiem telefoniem nav pārbaudīts. Kārtas numurs redzams pēc izlozes.

## Jāņa atbildes (2026-12-25)
- „UGUNI” visām pozīcijām vienlaikus (kopēja nodarbība: „Sākt visiem”); jāpaliek arī manuālam startam katrā logā.
- Vai piegājienus šauj uzreiz vai pēc katra atgriežas rindā, nosaka vadītājs (izvēlne).
- Kas neierodas: „Izlaist” (pārceļ uz rindas beigām, telefonā skaidrojums) vai „Izslēgt” (telefonā „nav dalība nodarbībā”).
- Kas ierodas vēlāk vai izslēgtais, kas ieradies, piesakās kā jauns un nostājas rindas beigās.
- Vadītājs redz dalībnieku secību un jebkurā brīdī var to pārkārtot.
- Atļauja pozīcijā ir ieslēdzama un izslēdzama.
