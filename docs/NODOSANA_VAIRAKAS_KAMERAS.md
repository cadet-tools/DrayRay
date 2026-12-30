# Nodošana: vairākas kameras vienai personai

Sastādīts 30.12.2026. Vispārējais sākumpunkts: `docs/SAKT_SEIT.md` (arī `main`). Šis fails ir tikai par pavedienu „vairākas kameras”.

**Jaunākais kods nav šajā zarā.** Tas ir `claude/project-thread-r9jpnf` (PR 34, testa vidē 0.74.0). `claude/project-thread-7yngji` beidzas ar 0.62.0 un šo pierakstu; jaunu darbu no tā nesāk.

## Izdarīts

- 0.56.0–0.62.0, individuālais režīms: papildu kameras (USB vai telefons), katrai savs mērķis, līdz 12; lielais laukums sadalās pa kamerām, jebkuru var parādīt pa visu; „+ Pievienot kameru”; rokturi starp logiem un sānu paneļa platumam. PR 39 apvienots `r9jpnf` 29.12.
- Vadītāja režīma vairākas kameras uzbūvēja cits pavediens (0.64.0, zars `claude/project-thread-km70vw`, PR 40). PR 40 vēl ir atvērts, bet, pēc 29.12. sākumpunkta, saturs jau ir `r9jpnf`; neapvieno.
- Testi: `tests/audits/kameras.cjs`, imitētās kameras `tests/audits/simcam.js`. 0.62.0 pilnais komplekts CI izturēts.

## Nav pabeigts

- Papildu kamerām nav tveršanas ap mērķi, izslēgto laukumu un automātiskās kalibrācijas. 0.64.0 nav arī rokturu loga iekšpusē (vai tas mainīts vēlāk, nav pārbaudīts).
- IP kameras (Jānis: plānot nākotnē).

## Nav pārbaudīts

Viss pārbaudīts tikai ar imitētām kamerām. Nav pārbaudītas vairākas īstas kameras vai telefoni reizē, to veiktspēja un 5.–12. mērķu drukātās lapas. 0.62.0 aprobācijas tabula: https://claude.ai/artifact/Le3824nbNCdSjh5PQDkwrB ; aizpildījums šajā pavedienā nav saņemts.

## Jāņa lēmumi

- Vairākas kameras vienai personai ir ļoti svarīgas taktiskiem uzdevumiem (mērķis aiz stūra); gan individuālajā, gan vadītāja režīmā; mērķi no bibliotēkas un vingrinājumi.
- Līdz 12 mērķiem katram; mērķus sagatavo pēc vajadzības (Studio). Vajag telefonus un USB kameras, vēlāk IP.
- Citu kameru var izlikt uz lielā laukuma; laukums dalās pa kamerām; viens logs var rādīt abus izvēlētos mērķus.
- Paneļa platumu un logu izmērus var mainīt ar rokturiem; pievienošanas poga arī uz lielā laukuma; vismaz 10 logi.

## Nākamais solis

Neko jaunu nesākt bez Jāņa vārda. Kad ir īstas kameras: izmēģināt 2–4 kameras testa vidē, pierakstīt aprobācijas rezultātu CONTROL, tad labot atrasto.
