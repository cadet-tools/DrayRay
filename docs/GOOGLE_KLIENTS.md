# Google klienta izveide (04-03)

**Izdarīts 01.01.2027.:** Client ID ir `app/src/account/config.js`. Atlicis tikai „Publish app” pirms publicēšanas.

Dara īpašnieks vienreiz. Maksas norēķinus neieslēdz. Client ID nav noslēpums; **Client secret un lejupielādēto JSON nesūta un repozitorijā neliek**. Google ekrānu nosaukumi pārbaudīti Google dokumentācijā 01.01.2027.; konsole mēdz tos mainīt.

1. Atver [Google Cloud konsoli](https://console.cloud.google.com/) ar to Google kontu, kuram projekts piederēs (piemēram, cadet.latvia@gmail.com).
2. Augšā projektu sarakstā izvēlies „New project”, nosaukums `DRYRAY`, „Create”. Pārliecinies, ka tas ir izvēlēts.
3. Meklētājā ieraksti „Google Drive API”, atver un spied „Enable”.
4. Meklētājā atver „Google Auth Platform” un spied „Get started”: App name `DRYRAY`, atbalsta e-pasts cadet.latvia@gmail.com (vai tavs), Audience **External**, kontaktpasts, piekrīti noteikumiem, „Create”.
5. „Branding”: logotipu neliec (tas prasa Google pārbaudi). Ja gribi, ieraksti mājaslapu `https://dryray.cadet-latvia.workers.dev` un privātuma politiku `https://dryray.cadet-latvia.workers.dev/#/privatums`; ja prasa domēnu: `cadet-latvia.workers.dev`.
6. „Data Access” → „Add or remove scopes”: atzīmē `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`, `.../auth/drive.appdata`. Ja pēdējā sarakstā nav, ieraksti `https://www.googleapis.com/auth/drive.appdata` laukā zemāk. „Update”, tad „Save”.
7. „Audience” → „Test users” → „Add users”: pievieno savu Gmail un citus testētājus. Statusu atstāj „Testing”.
8. „Clients” → „Create client”: Application type **Web application**, nosaukums `DRYRAY web`. „Authorized JavaScript origins” → „Add URI”, četras adreses (bez slīpsvītras beigās):
   - `http://localhost`
   - `http://localhost:8000`
   - `https://dryray-tests.cadet-latvia.workers.dev`
   - `https://dryray.cadet-latvia.workers.dev`
9. „Authorized redirect URIs” atstāj tukšu. „Create”.
10. Nokopē **Client ID** (beidzas ar `.apps.googleusercontent.com`) un iedod to aģentam.

Labi zināt:
- Adrešu izmaiņas Google var iedarboties pēc 5 minūtēm līdz dažām stundām.
- „Testing” režīmā ir līdz 100 testētājiem, Google rāda brīdinājumu, un atļauja jāapstiprina no jauna pēc 7 dienām.
- Kad programma būs gatava visiem: „Audience” → „Publish app”. Šīs četras atļaujas nav „sensitive”, tāpēc to pārbaude nav vajadzīga; Google pārbaude vajadzīga tikai, lai piekrišanas logā rādītu logotipu un nosaukumu.
- Klientu, ko 6 mēnešus nelieto, Google dzēš; pirms tam atsūta e-pastu.

Avoti: [klienti](https://support.google.com/cloud/answer/15549257), [auditorija un publicēšana](https://support.google.com/cloud/answer/15549945), [Drive atļaujas](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).
