# Nodošana: vingrinājumi, dueļi, mērķu bibliotēka (30.12.2026.)

Zars `claude/project-thread-b66q7r-taktiskie`, koda commit `d27424a` (0.57.0). Šis fails ir vienīgā izmaiņa pēc tā.
Jaunāko kodu **neņem no šī zara**: `d27424a` jau ir iekļauts `claude/project-thread-r9jpnf` (testa vide, 0.74.0). Kopējā nodošana: [SAKT_SEIT.md](https://github.com/cadet-tools/DrayRay/blob/main/docs/SAKT_SEIT.md).

## Izdarīts

- 05. posms: individuālie vingrinājumi (precizitāte, ātrums, taktiskie, spēles), 10 dueļi, mērķu zonas kā dati, drukājama mērķu bibliotēka, vadības lapa.
- Kods: `app/src/drills/` (katalogs `catalog/`, noteikumi `rules/`, gaita `run.js`) un `app/src/targets/`.
- Jaunu vingrinājumu pievieno attiecīgā `drills/catalog/*.js` saraksta beigās; jaunu noteikumu `drills/rules/` un reģistrē `rules/index.js`.
- Vadītāja nodarbībā vingrinājumus 0.72.0 pievienoja cits darba pavediens (zarā `r9jpnf`).

## Nepabeigts un nākamais solis

- Šajā zarā nepabeigtu izmaiņu nav. Jaunu darbu te nesākt.
- Nākamais: Jāņa aprobācija testa vidē (DRYRAY CONTROL); atrasto labo zarā, kurā tobrīd ir testa versija.
- PR 29 ir atvērts un ziņo par konfliktiem. Tā saturs jau ir `r9jpnf`: neapvieno un konfliktus nerisini.

## Pārbaudīts un nepārbaudīts

- 0.57.0: pilnajā `npm test` 2119 pārbaudes izturētas, 4 grupas krita; tās izlaboja un palaida atsevišķi, pilno komplektu pēc tam šajā zarā neatkārtoja. Vēlāko versiju pārbaudes veica citi pavedieni.
- Tikai imitēta kamera. Ar īstu kameru, lāzeru un izdrukātām lapām šis pavediens nav pārbaudījis neko.
- Zināma iespējama nepilnība (konstatēta 0.37.0, vēlākās versijās nav pārbaudīta): savienota telefona rezultāta spogulis mērķu lapu sērijai var zīmēt gredzenus, nevis lapas zonas.
- `run.js`: funkcijas `end()` un `ready()` jāsaglabā. Kopš 0.53.0 `stopEarly()` sēriju tikai aptur.

## Lēmumi, ko īpašnieks nav apstiprinājis

Šīs vērtības izvēlējās izstrādātājs; īpašnieks tās var mainīt:

- dueļos otrs priekšlaicīgs šāviens zaudē kārtu;
- secības duelis lieto 4 zonas savā mērķī;
- ieskaite ir ieskaitīta no 70 punktiem (kvalifikācija siluetā no 35);
- sērija ar laiku: 5 šāvieni 15 sekundēs.
