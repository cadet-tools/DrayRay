# 09. Vadītāja vide

**Atbild:** Jāņa Claude konts (L38); 09-02 pēc Outland trasēm ([plāns](../nodosana/PARALELA_IZSTRADE.md#3-plāns-pa-soļiem)).

## Darbi
1. Saglabātas grupas un dalībnieki ar vārdu un uzvārdu (obligāti; [produkts](../DRYRAY_PRODUKTS.md), „Dalībnieku personas dati”), bez dalībnieku kontiem; datu labošana, dzēšana un kontrolēta piekļuve. Grupas un rezultātu salīdzinājums daļēji ir kopš 0.23.0.
2. Nodarbība: uzdevums → dalībnieki → aprīkojums → drošība → izpilde. Visi veidi, dueļi, trases un Studio saturs.
3. Vairākas ierīces un dalībnieku rinda; dalībnieki pa vienam vai vienlaikus stacijās.
4. Rezultātu tabula, PDF un CSV (maketi 17, 18).
5. Dalībnieka QR: atver viņa pārskatu; tajā tikai viņa dati, serverī neglabā. Ar kontu „Saglabāt sev”, bez dubultiem. Bērna kontam: [produkts](../DRYRAY_PRODUKTS.md) 6. sadaļa.
6. Grupu dati ir ierīcē ar eksportu un sinhronizējas starp vadītāja ierīcēm caur viņa Google Drive ([04-08](04_google_progress.md); L37, 01.01.2027., aizstāj agrāko „Drive neglabā”).

## Izdarīts: 0.77.0 (31.12.2026., testa vidē)
4. darbs: poga „Saglabāt PDF” sadaļās „Rezultāti” un „Mans progress” (`app/src/flow/report.js`, tests `parskats.cjs`). PDF veido pārlūka drukas logs, bez bibliotēkas. Maketa 18 kolonna „Vieta” nav pārņemta: dalībnieki var būt šāvuši dažādus vingrinājumus, tāpēc tabulu kārto pēc vidējā rezultāta procentos un vietas nepiešķir. Īsts drukas logs telefonā un printeris nav pārbaudīts.

## Uzbūvēts zarā `claude/project-thread-q9c6ho` (02.01.2027., nav testa vidē)
2. darbs (09-02): uzdevums no vairākiem vingrinājumiem. Kods `app/src/plan/`: `model.js` dati, `prep.js` sagatavošana, `run.js` norise, `points.js` vietas; tests `uzdevums.cjs`.

- Dalībnieks pozīcijā paliek uz visu uzdevumu, ja vadītājs nav izvēlējies vairākus piegājienus; izpildīto atceras `dryray_plan_run_v1` arī pēc lapas pārlādes.
- Duelis gaida pretinieku, kas brīvs un iepriekšējo izšāvis; ja tāda vairs nebūs, to var izlaist.
- Vietas: katrā vingrinājumā 1. vieta dod tik punktu, cik dalībnieku, pēdējā 1; vienādiem desmitnieki, tad laiks. Atkārtotam vingrinājumam ieskaita pēdējo.
- Nav pārbaudīts ar īstu kameru, lāzeru un telefonu. Trases stacijas uz atsevišķām kamerām uzdevumā nav: visi mērķi ir viena loga kamerā.

## Gatavs, kad
Nodarbība ar trim ierīcēm iziet līdz tabulai; dalībnieks atver pārskatu un saglabā kontā.
