# 15. Jauktie vingrinājumi Studio

Zars `claude/project-thread-heaw0a`, sākts no `r9jpnf` `80873aa` (0.81.1). Integrācija: pēc 0.81.1 izvietošanas un īpašnieka „jā” ieliet `claude/project-thread-r9jpnf`. PR neatver un r9jpnf neraksta, kamēr notiek izvietošana.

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

## Stāvoklis

- [x] Izpēte un risinājums
- [ ] Noteikums `mix` un norise (`drills/mix.js`, `drills/run.js`)
- [ ] Lapa katram logam (`session.setup.windowSheets`, `sheetWatch.js`, `retarget.js`)
- [ ] Studio redaktors un poga „Sākt”
- [ ] Rezultāts un vēsture pa daļām
- [ ] Pārbaudes, ekrāni LV/EN datorā un telefonā, dokumentācija, CONTROL

Nākamais solis: pirmais neatzīmētais punkts.
