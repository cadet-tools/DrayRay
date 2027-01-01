# Licenču serveris: kā to izvietot (10-01)

Dara īpašnieks vienreiz. Bez maksas. Paroles un privāto atslēgu nesūta un repozitorijā neliek.

1. Ar to pašu Google kontu, kuram serveris piederēs, atver [sheets.new](https://sheets.new) un nosauc tabulu `DRYRAY licences`. Tabulu ne ar vienu nekopīgo.
2. Tabulā: **Extensions → Apps Script**. Izdzēs `Code.gs` saturu, iekopē [Code.gs](Code.gs), saglabā.
3. Augšā izvēlies funkciju `setup`, spied **Run** un apstiprini atļaujas. Tabulā parādās lapas `licences`, `trials`, `log`.
4. Atver [atslega.html](atslega.html) savā datorā (lejupielādē failu un atver ar dubultklikšķi), spied „Izveidot atslēgu”.
5. Apps Script: **Project Settings → Script properties → Add**:
   - `OWNER_EMAIL` — tava Google konta e-pasts (tikai tas varēs izsniegt licences);
   - `PRIVATE_KEY` — pirmā lauka saturs viss.
6. **Deploy → New deployment → Web app**. „Execute as”: **Me**. „Who has access”: **Anyone**. **Deploy**, nokopē adresi (beidzas ar `/exec`).
7. Aģentam nosūti adresi un **publisko** atslēgu (otrais lauks). Abas nav noslēpums.

Kad `Code.gs` mainās: iekopē, saglabā, **Deploy → Manage deployments → Edit → New version**.

## Kā tas strādā

- Pieprasījumu autorizē Google pieteikšanās; serveris pats pārbauda marķieri (Google `tokeninfo`, `aud`, `iss`, termiņu).
- Kods ir vienreizējs un piesaistās kontam. Vadītāja licence der arī individuāliem treniņiem. Termiņš dienās; 0 = bez termiņa.
- Izmēģinājumi: 2 kontam, skaitīti pēc notikuma ID.
- Apliecība darbam bez interneta: līdz 30 dienām un ne ilgāk par licenci. Atsaukta licence ierīcē bez interneta darbojas līdz apliecības beigām.
- Tabulā glabājas licences turētāja e-pasts, Google konta numurs, datumi un īpašnieka piezīme.
