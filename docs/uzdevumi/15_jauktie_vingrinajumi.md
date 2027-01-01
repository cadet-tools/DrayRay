# 15. Jauktie vingrinājumi Studio

**Testa vidē** ar 0.82.0 (31.12. 17:02, `r9jpnf` `23d1d23`); aprobācijas solis AP-158. Zars `claude/project-thread-heaw0a` ir iekļauts. Vadītāja nodarbība uzbūvēta zarā `claude/project-thread-u4vne5` (testa vidē vēl nav).

## Īpašnieka prasība (31.12.2026.)

- 15:07: „kautkas nodrošina iespēju apvienot vingrinājuma mērķus teiksim es paņemu figūras un gredzenu mērķi un tiek katram skaitīti punkti?”
- 15:08: „jātaisa jaukto ko var regulēt kādus salikt kopā vingrinājumus utt un tas jau uz studio”

Saprasts: Studio pats saliek jauktu vingrinājumu no esošajiem vingrinājumiem un to lapām, regulē sastāvu, un redz punktus katrai lapai un kopā.

## Atrasts kodā

- Vingrinājumam ir viens noteikums un viena lapa (`drills/schema.js`, `targets/fits.js`). Loga punkti nāk no `shooter.sheet`; derīgās lapas no `session.setup.sheets`, vienas visiem logiem.
- Individuālajā vidē vairāku mērķu vingrinājumam katrs mērķis jau ir savā logā, tāpēc katrai daļai var dot savu lapu, nemainot uztveršanu.
- Studio scenārijiem jau ir saglabāšana, kopijas, melnraksts, imports un eksports (`scenarios/store.js`); atsevišķu glabātuvi neveido. Rezultāta ierakstā jau ir lauki `scenarioId` un `scenarioRev`.
- Vadītāja nodarbībā visi dalībnieka mērķi ir vienā logā; tur vajag lapu katram papildu mērķim.

## Risinājums (aģenta izvēle, īpašnieks var mainīt)

1. Scenārijā vingrinājums `mix`: 2–4 daļas; katrai vingrinājums, šāvienu skaits vai punkti par pareizu trāpījumu, laika limits.
2. Kārtība ir izvēle: „Visi reizē” vai „Pēc kārtas”. Pēc kārtas daļas ar vienādu lapu lieto vienu mērķi.
3. Katru daļu vērtē tās pašas esošais noteikums (`drills/rules/`), skaitot tikai tās lapas šāvienus. Rezultātā punkti katrai daļai un kopā, un katrai daļai savs mērķis ar trāpījumiem.
4. Neder dueļi, kārtu vingrinājumi un tie, kam pašiem vajag vairākus mērķus.
5. Pirmajā solī tikai individuālajā vidē; nodarbībā godīgi rāda, ka vēl nevar.

## Stāvoklis (31.12.2026., 0.82.0)

Testa vidē kopš 31.12. 17:02, pārbaudīts tikai ar imitētu kameru. Nav publicēts, īpašnieks nav pārbaudījis. Turpina Outland konts ([dalījums](../nodosana/PARALELA_IZSTRADE.md)).

- [x] Daļu vērtēšana `drills/mix.js`, norise `drills/run.js`, ekrāns `drills/mixView.js`
- [x] Lapa katram logam: `session.setup.windowSheets`, `targets/fits.js` `wantedFor`; otrādi noliktas lapas samaina `sheetWatch.js`
- [x] Studio redaktors `studio/mix.js`, dati scenārijā `mix: { order, start, parts }`, poga „Sākt”
- [x] Rezultāts un vēsture pa daļām; līkne tikai tā paša sastāva mēģinājumiem (`scenarioId`, `scenarioRev`)
- [x] Pārbaudes: `drilli-logika.mjs` (jauktais), `drilli.cjs` grupas `jauktais`, `jauktaisKartas`; redaktora izmēri 1366, 768, 390, 320 abās valodās
- [ ] Ekrānus vēl nav apskatījis cilvēks vai aģents: attēlu atvēršana šajā sesijā bija bloķēta, pārbaudīti tikai izmēri un pārklāšanās. Pirms izvietošanas jāapskata (`tests/audits/shots/jauktais-*.png`)
- [x] Pilnais komplekts pēc apvienošanas: 181 no 181 lokāli uz `aae8e22`, pēc tam skartās grupas
- [x] Īpašnieka „jā” testa videi; solis AP-158 CONTROL
- [x] Vadītāja nodarbība (pēc 0.82.0, testa vidē nav): numuri iet pa lapām kā drukā (divām pozīcijām 1. un 2. ir pirmā lapa, 3. un 4. otrā), programma tos iedala pati (`laneTargets`); punktus katrā lapā nosaka `drills/run.js`, uztveršana nav mainīta; visiem kopā līdz 12 mērķiem. Pārbaude: `scenariji.cjs jauktais`

Nākamais solis: īpašnieka pārbaude (AP-158 un nodarbība).

## Aprobācijas solis

- **Ko darīt:** Studio, „Scenāriji”, „Jaukts vingrinājums”: 1. daļa „Precizitāte” ar 5 šāvieniem, 2. daļa „Atrodi un trāpi”. Saglabā, izdrukā mērķus (lapām jābūt ar dažādiem numuriem), noliec abas kamerai priekšā un spied „Sākt”. Izšauj abas daļas. Tad redaktorā izvēlies „Pēc kārtas” un atkārto.
- **Kam jānotiek:** katrā logā ir sava lapa, norisē redzami punkti katrai daļai un kopā, par figūru dod izvēlētos punktus, nepareiza figūra ir kļūda. Rezultātā un „Mans progress” katrai daļai ir savs mērķis. Pēc kārtas programma pasaka, kura daļa ir tagad.
- **EN do:** Studio, Scenarios, Mixed exercise: part 1 Precision with 5 shots, part 2 Find and hit. Save, print the targets (different numbers), put both in front of the camera and press Start. Shoot both parts. Then choose One after another in the editor and repeat.
- **EN expect:** each window has its own sheet, points are shown per part and in total, a shape gives the chosen points, a wrong shape is an error. The result and My progress show a target for each part. One after another: the app says which part is due now.
