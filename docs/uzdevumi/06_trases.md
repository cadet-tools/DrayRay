# 06. Trases un taktiskie uzdevumi

**Atbild:** Outland Claude konts, pēc Studio (L38, [plāns](../nodosana/PARALELA_IZSTRADE.md#3-plāns-pa-soļiem)).

## Darbi
1. Trase: stacijas, katrai uzdevums un secība. Dators arī ir stacija.
2. Ceļš: datorā izvēlas trasi → telefons noskenē QR → aiznes telefonu → dators tver savus mērķus, telefons savus → kopējs rezultāts.
3. Laiku starp stacijām mēra galvenā ierīce, sērijas laiku pati stacija. Stacijas maiņu rāda un atskaņo.
4. Šaut / nešaut un secība; kļūdas sods (noklusējums 5 s, maināms).
5. Katra ierīce lieto savu kameras profilu. Vienā datorā profils šobrīd ir viens visai sesijai; to nemaina.

## Gatavs, kad
Trīs staciju trase (imitētas ierīces) strādā tiešsaistē, bez interneta un ar pārrāvumu vidū.

## Stāvoklis 02.01.2027.

**Uzbūvēts** zarā `claude/project-thread-p5tgyi`, pārbaudīts tikai ar imitāciju. **Testa vidē nav**: versijai vajag īpašnieka „jā”.

| Darbs | Stāvoklis |
|---|---|
| 1. Stacijas | Studio „Jauna trase”: 2–8 stacijas, katrai vingrinājums, šāvieni un, ja vajag, laiks kopā ar pāreju. Katrai savs mērķa numurs, arī ja lapas vienādas |
| 2. Ceļš | treniņa skatā katrai stacijai izvēlas kameru: datora, USB vai telefonu („Pievienot telefonu” rāda QR). Attēlu no telefona apstrādā dators. Izvēli atceras šajā ierīcē |
| 3. Laiks un signāls | pulkstenis iet no starta līdz pēdējās stacijas beigām; pāreja ir laiks līdz pirmajam šāvienam stacijā. Stacijas maiņu rāda un atskaņo |
| 4. Kļūdas un sods | nepareizs mērķis vai secība, garām raidīts šāviens noteikta skaita uzdevumā, šāviens citā stacijā, stacijas laikā nepaspētais. Sods 0–60 s, parasti 5 s |
| 5. Kameras profils | nemainīts |
| Vadītāja nodarbība | katram dalībniekam savas stacijas vienā logā (kopā līdz 12 mērķiem); vietas pēc laika ar sodu |
| Pārrāvums vidū | citas stacijas kamera pazūd: trase turpinās. Tās stacijas kamera, kurā šauj: pulkstenis stāv, pēc atjaunošanas „Turpināt” |
| Bez interneta | lapa atveras bez interneta (03-15). Telefonu pievienot bez interneta vēl nevar: gaida J5 (03-14). **Šī „Gatavs, kad” daļa nav izpildīta** |

**Aģenta tehniskie lēmumi** (īpašnieks var mainīt): trase ir jauktā vingrinājuma trešā kārtība, tāpēc glabāšana, eksports, nodarbība un vēsture ir kopīgas; otra dzinēja nav. Labākais rezultāts ir īsākais laiks ar sodu. Apturētu trasi vēsturē neraksta.

**Nav:** stacijas, kurām vajag vairākas lapas (izvēle un secība ar trim mērķiem), dueļi un vingrinājumi kārtās; atsevišķs „šaut / nešaut” treniņš (trasē to dod ķīlnieks, „atrodi” un atmiņa); pasākumi.

**Kods:** `app/src/drills/trase.js` (aprēķins), `traseView.js` (ekrāni un ieraksts), `stationPicks.js` (kameru izvēle), `run.js` (pauze `hold`), `app/src/studio/mix.js`. Dati: [kopīgie dati](../nodosana/PARALELA_IZSTRADE.md#6-kopīgie-dati). `shooter.js` mainīts tikai loga virsraksts un gaidīšanas teksts; uztveršana nav aiztikta.

**Pilnais komplekts** uz `93f7ca9` (0.84.0 un trases): 194 no 194 grupām, 3604 pārbaudes, imitācija (02.01.2027.).

**Testi:** `tests/audits/trase.cjs` (`redaktors`, `stacijas`, `parravums`, `vaditajs`) un aprēķins `drilli-logika.mjs`.

**Aprobācijas soļi** (CONTROL ieraksta, kad versija ir testa vidē):
1. Studio izveido trasi ar trim stacijām, saglabā un izdrukā lapas.
2. Individuāli: katrai stacijai sava kamera, vismaz viena no tām telefons uz statīva; izšauj un salīdzina laiku ar hronometru.
3. Tīši kļūdies (cits mērķis, cita stacija): sods pieskaitīts.
4. Trases vidū atvieno stacijas kameru: pulkstenis stāv, pēc atjaunošanas „Turpināt”.
5. Vadītāja nodarbība ar diviem dalībniekiem: vietas pēc laika ar sodu.
