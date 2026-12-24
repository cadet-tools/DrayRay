# Starpnieks: kā to izvietot

Starpnieks ir neliels [Google Apps Script](https://script.google.com/) kods, kas palīdz datoram un telefonam atrast vienam otru. Tas ir bez maksas. Kamēr saskarnē nav pogas „Savienot ar datoru”, izvietot to nav steidzami.

1. Atver [script.google.com](https://script.google.com/) ar Google kontu, kuram starpnieks piederēs (piemēram, cadet.latvia@gmail.com), un izvēlies **New project**.
2. Nosauc projektu `DRYRAY starpnieks`. Izdzēs `Code.gs` saturu un iekopē [Code.gs](Code.gs). Saglabā.
3. **Deploy → New deployment**, veids **Web app**.
4. „Execute as”: **Me**. „Who has access”: **Anyone** (dalībniekiem Google kontu neprasa).
5. **Deploy**, apstiprini atļaujas un nokopē **Web app URL** (beidzas ar `/exec`).
6. Iedod šo adresi aģentam; to ieraksta `app/src/connect/config.js`. Adrese nav noslēpums, paroles un atslēgas nevajag.

Kad `Code.gs` mainās: **Deploy → Manage deployments → Edit → New version**, lai adrese paliek tā pati.

**Ko starpnieks redz:** nejaušu istabas numuru un šifrētas savienošanas ziņas. Vārdus, trāpījumus un video tas neredz un neglabā. Google redz pieprasījumu IP adreses, kā jebkurai vietnei.

**Limiti:** Apps Script tīmekļa lietotnei ir 30 vienlaicīgi izpildījumi un dienas kvotas. Starpnieku aptaujā tikai savienošanas brīdī.
