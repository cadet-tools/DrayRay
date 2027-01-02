# Beta testētāju programma un atgriezeniskā saite (10. posms, J4/W30, DRYRAY 1.0)

Īpašnieka prasība 02.01.2027. (L43, L44). Daļa no vienas licenču sistēmas ([Cloudflare D1](CLOUDFLARE_D1.md)): tā pati Google pieteikšanās, D1, API un DRYRAY ADMIN. Otru lietotāju vai licenču sistēmu neveido. Datubāzes papildinājumi tikai ar numurētām migrācijām, saglabājot datus. Publisko vidi nemaina bez īpašnieka atļaujas.

## Prasības un stāvoklis

Viss zemāk ir uzbūvēts un pārbaudīts **tikai imitēti** (`tests/audits/licences-serveris.cjs`: SQLite atmiņā, imitēts Google). Testa vidē vēl nav; ar īstu Cloudflare un Google nav pārbaudīts; īpašnieks nav aprobējis.

1. **Beta licences:** atsevišķs statuss bez administratora tiesībām; pilna funkcionalitāte bez maksas uz noteiktu termiņu; ADMIN izsniedz, pagarina, aptur, atsāk, atsauc un pārveido par maksas, bezmaksas vai atlaides licenci (lietotāja dati paliek).
2. **Obligātās anketas:** pirmā pēc noteiktām lietošanas reizēm, nākamā pēc dienām vai reizēm, termiņš, obligātums, ierobežojums, individuāls atbrīvojums. Maksas lietotājiem brīvprātīgas.
3. **Veidotājs:** vairākas anketas; 5 jautājumu veidi; pievienot, labot, dzēst, pārkārtot; mērķauditorija; ieslēgt, izslēgt, kopēt; atbildētai anketai labojot rodas jauna versija; paraugs LV un EN.
4. **Sadaļa „Beta testētāji”** (`#/beta`, no DRYRAY ADMIN): saraksts ar licences stāvokli, termiņu, pēdējo aktivitāti, aizpildītām un neaizpildītām anketām; vidējie vērtējumi pa mēnešiem; komentāri; filtri pēc datumiem, anketas, licences stāvokļa; CSV; glabāšanas termiņš un dzēšana.
5. **Drošība:** nosacījumi redzami pirms aktivizēšanas; viss pārbaudīts serverī; citu atbildes lietotājs neredz; ADMIN darbības auditā; privātuma politika un noteikumi papildināti.

## Kā strādā

- Lietošanas reize: sākta nodarbība vai pabeigta sērija pēc vismaz 30 minūšu pārtraukuma (`app/src/access/survey.js`).
- Ierobežo tikai jaunas sesijas sākšanu (treniņš, vingrinājums, jauna nodarbība); iesāktu nodarbību un saglabātos datus neaiztiek.
- Servera atbildi atceras ierīcē; vecāka par 30 dienām neko neierobežo. Nekad neapciemojis serveri lietotājs netiek bloķēts.
- Bez interneta vai pieteikšanās atbildes un reizes gaida rindā ierīcē; aizpildīta anketa uzreiz vairs neierobežo.
- Servera daļa: migrācija `server/migrations/0002_beta_surveys.sql`, `server/surveys.mjs`.
- **Klientu un serveri izvieto kopā:** 0.85.0 programma pret jauno serveri beta kodu aktivizēt nevar.

## Turpināšanas punkts

Zars `claude/project-thread-i44km8`. Atlicis: pilnais testu komplekts; testa vidē tikai ar īpašnieka „jā” (versiju saskaņo ar Studio darbu); tad aprobācijas soļi CONTROL un pārbaude ar īstu Cloudflare un Google.
