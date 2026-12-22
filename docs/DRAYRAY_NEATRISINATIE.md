# Neatrisinātie jautājumi

Viens saraksts visam, kas atlikts vai gaida Jāni. Posmos 0.14.0 un 0.15.0 nekas no šī nav labots.

## Fiziskais aprīkojums

Uz šiem jautājumiem var atbildēt tikai Jānis vai pārbaude ar īstu aprīkojumu.

| Nr. | Jautājums | Kāpēc vajag |
|---|---|---|
| A1 | Kāds ir precīzs ELP kameras modelis? | Kodā minēts OV9281, bet tas nav apstiprināts |
| A2 | Kāds lāzers (krāsa, viļņa garums, klase) lietots ar katru kameru? | IR profils veidots 780 nm, un drošībai jāzina klase |
| A3 | Kāds bija attālums un apgaismojums? | Testiem F5–F8 vajag salīdzināmus apstākļus |
| A4 | Vai kamera ļauj iestatīt ekspozīciju? | Bez tās IR profils tagad neieskaita punktus (K2) |
| A5 | Vai kāda kamera dod spoguļattēlu? | No tā atkarīgs, vai vajag spoguļošanu |

Zināms pēc Jāņa vārdiem: ELP global shutter kamera trāpījumus reģistrēja, bet parasta web kamera reģistrēja tikai sarkano lāzeru.

Fiziskie testi F1–F14 ([testu plāns](DRAYRAY_TEST_PLAN.md)) **vēl nav veikti**. Arī skārienvadība un ekrāna lasītājs vēl nav pārbaudīti ar īstu telefonu, tāfeli vai lietotāju.

## Trāpījumu reģistrācija (K1–K6)

Atrastas ar imitētu kameru. Sīkāk [auditā](DRAYRAY_AUDIT.md), labošanas secība [uzdevumā](DRAYRAY_NAKAMAIS_UZDEVUMS.md).

| Nr. | Problēma | Kā tas izskatās lietotājam |
|---|---|---|
| K1 | Nekustīgs gaišs laukums bloķē trāpījumus | Logs rāda „Lāzers noķerts”, bet šāvieni netiek ieskaitīti |
| K2 | IR profils bez manuālas ekspozīcijas neieskaita punktus | Brīdinājums par ekspozīciju un 0 šāvienu |
| K3 | Punkta vieta nobīdās uz augšu un pa kreisi | Līdz 6 mm nobīde lielam punktam |
| K4 | Auto kalibrācija lieto nepareizu fona vērtību | Slieksnis kļūst par zemu, iespējami viltus šāvieni |
| K5 | Liels gaišs laukums tiek ieskaitīts | Viltus šāviens; „Gaišā zona” un „Lielākais punkts” to nenovērš |
| K6 | Krāsu filtrs neietekmē galveno detektoru | Ar izvēli „Sarkans” ieskaita arī zaļu punktu |

K1 atkārtojās arī 0.15.0 ekrānuzņēmumu gatavošanā: divi mērķi, katrs ap 30% no kadra platuma, un neviens no pieciem imitētajiem šāvieniem netika ieskaitīts. Tas pats skats ar nedaudz mazākiem mērķiem strādā.

Lai saskarne nemaldinātu, K5 un K6 izvēles ir cilnē „Papildu” ar piezīmi, ka tās neietekmē galveno detektoru. Kad kļūdas izlabos, piezīme (`set.backupHint`) jānoņem.

## Lēmumi

| Nr. | Jautājums |
|---|---|
| L1 | Vai Jāņa datora mapē ir kaut kas, kā nav arhīvā? |
| L2 | Kāda licence? |
| L3 | Nosaukums: projekts ir „DrayRay”, bet logotipā un programmā „DRY RAY” |
| L4 | Vai vajag balss komandas, spoguļošanu un kustīgos mērķus? ([izvērtējums](DRAYRAY_FUNKCIJAS.md)) |
| L5 | Vai OpenCV.js iekļaut projektā, lai automātiskā noteikšana strādā bez interneta? Ieteikums: jā, pēc salīdzinājuma ar īstu kameru ([izvērtējums](DRAYRAY_BEZSAISTE.md)) |
| L6 | Kas ir logotipa autors, un vai ir tiesības to lietot komerciāli? ([licences](DRAYRAY_LICENCES.md)) |
| L7 | Izglītības režīms: vecums, ierīces, rezultātu glabāšana, zīmols ([jautājumi I-1 līdz I-4](DRAYRAY_IZGLITIBA.md)) |
