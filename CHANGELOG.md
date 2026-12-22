# Izmaiņu žurnāls

Numerācijas kārtība un vēsturisko versiju numuri: [docs/DRAYRAY_VERSIJAS.md](docs/DRAYRAY_VERSIJAS.md). Iekavās ir [audita](docs/DRAYRAY_AUDIT.md) punkti.

## [0.13.0] – 2026-12-22

Pārbaudīts tikai programmatūrā ar imitētu kameru. Trāpījumu detekcija nav mainīta.

### Pievienots

- Pauze katram šāvējam un visiem, arī ar taustiņu P. Pauzes laiks netiek skaitīts (R8).
- Iestatījumu saglabāšana pārlūkā un poga „Atjaunot noklusējumu” (R6).
- Poga „Atjaunot kameru”; atvienota kamera sēriju nopauzē, nevis pazaudē.
- Versijas numurs programmā un vienota numerācija.

### Labots

- Bez kameras vairs netiek rādīts „Gatavs”; paziņojums pasaka iemeslu un nākamo soli (K7).
- 4 šāvēji ar 3 kamerām lieto visas trīs; vairākas kameras atver katra savu ierīci (K8, K9).
- Pēc atskaites atcelšanas vairs neskan signāli (K10).
- Atstarpe uz fokusētas pogas nospiež pogu, nevis sāk treniņu; Ctrl+R vairs neaiztiek programmu (K11).
- Ātri atgriežoties izvēlnē, kamera izslēdzas (K12).
- Skaitītājs „0 / 0”, liekā rezultātu tabulas pārbūve, servera apstāšanās uz nederīgas adreses (K13–K15).
- EN režīmā nav latviešu tekstu (K16).
- Tukšs vai nederīgs šāvienu skaits tiek noraidīts; atļauts 1–100.
- Punkti redzami ar 4 šāvējiem 1920 × 1080, 1366 × 768, 820 × 1180 un telefonā; garumzīmes netiek nogrieztas; „Pabeigts” nav zem pilnekrāna pogas (R1–R4).

### Zināms, nav labots

- Trāpījumu reģistrācijas kļūdas K1–K6. Skat. [nākamo uzdevumu](docs/DRAYRAY_NAKAMAIS_UZDEVUMS.md).

## Audits – 2026-12-22

- Saglabātas visas arhīvā atrastās versijas, logotipi un dizaina maketi.
- Pievienota dokumentācija, ekrānuzņēmumi un testi ar imitētu kameru.

## 0.1.0–0.12.0 – 2025-11-02 līdz 2026-06-15

Versijas pirms Git vēstures (P0–D3). Saraksts ir [versiju vēsturē](docs/DRAYRAY_VERSIJAS.md).
