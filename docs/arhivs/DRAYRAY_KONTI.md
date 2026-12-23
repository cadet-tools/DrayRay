# Lietotāju konti: pakalpojumu salīdzinājums un integrācijas koncepcija

> **Arhīvs, nav spēkā.** Spēkā ir [produkts](../DRYRAY_PRODUKTS.md) un [plāns](../DRYRAY_PLANS.md).

Stāvoklis 2026-12-23, versija 0.18.0. **Pakalpojums nav izvēlēts.** Izvēle, ārēja konta izveide un maksas saistības ir Jāņa lēmums. Cenas un noteikumi mainās, tāpēc pirms izvēles tie jāpārbauda vēlreiz.

## Kas jau ir programmā

- Pieteikšanās, reģistrācija, paroles atjaunošana, konta iestatījumi, privātuma iestatījumi, piekļuves statuss un profila izvēlne.
- Atšķirīgi skati viesim un pieteiktam lietotājam.
- Ievades pārbaude. Bez pakalpojuma nekas netiek nosūtīts un nekas netiek saglabāts; paroles lauks tiek notīrīts.
- Imitētas pieteikšanās nav. Pieteikta lietotāja skatu pārbauda tikai testi ar testa sniedzēju.

## Salīdzinājums

| Pakalpojums | Bezmaksas apjoms | Maksas sākums | Datu vieta | Uzturēšana | Piemērotība |
|---|---|---|---|---|---|
| [Supabase Auth](https://supabase.com/pricing) | 50 000 aktīvu lietotāju mēnesī; neaktīvu projektu aptur pēc nedēļas | No 25 USD mēnesī (100 000 lietotāju, tad 0,00325 USD par katru) | [Reģionu izvēlas](https://supabase.com/docs/guides/platform/regions), arī ES; vēlāk nemaina | Maza. Konti un datubāze vienuviet | Tīmeklim ar JavaScript bibliotēku vai REST |
| [Firebase Auth / Google Identity Platform](https://cloud.google.com/identity-platform/pricing) | 50 000 lietotāju mēnesī | 0,0055 USD par nākamajiem; SMS maksā atsevišķi | Autentifikāciju apstrādā [tikai ASV](https://firebase.google.com/support/privacy) | Maza | Laba, bet ES datu glabāšanu nevar izvēlēties |
| [Auth0](https://auth0.com/pricing) | 25 000 lietotāju mēnesī | B2C no 35 USD mēnesī (sākot ar 500 lietotājiem) | ES vide pieejama | Maza | Laba; maksas plāni aug ātri |
| [Clerk](https://clerk.com/pricing) | 50 000 paturētu lietotāju mēnesī | No 25 USD mēnesī | Reģionu nevar izvēlēties (ASV) | Maza | Labākā ar React; šeit tās priekšrocība neder |
| [Keycloak](https://www.keycloak.org/) pašu serverī | Programma ir bez maksas | Servera un uzturēšanas izmaksas | Pašu izvēlēta | Liela: atjauninājumi, rezerves kopijas, drošība | Der, ja vajag pilnu kontroli |

Auth0 un Clerk skaitļi ņemti no [trešās puses apkopojuma (2026-10-15)](https://www.highcircl.com/en/blog/clerk-vs-auth0), pārējie no pakalpojumu lapām.

## Priekšlikums

**Supabase ar ES reģionu** (Frankfurte vai Stokholma). Iemesli: ES datu vieta, konti un vēlākā licenču tabula vienā datubāzē, paroles glabā un pārbauda pakalpojums, pietiekams bezmaksas apjoms izstrādei. Pirms publiskas lietošanas jāpāriet uz maksas plānu, lai projekts netiktu apturēts.

## Integrācija

1. Jauns fails `app/src/account/supabase.js` (vai cits adapteris) izveido objektu un izsauc `setAuthProvider` no `app/src/account/auth.js`:

```js
{ user(), signIn(email, password), signUp(name, email, password), resetPassword(email), signOut() }
```

2. Formas un skati nemainās. Kļūdas gadījumā adaptera darbība tiek noraidīta, un saskarne rāda paziņojumu.
3. Paroles nosūta tikai pakalpojumam pa HTTPS. Programma tās neglabā. Sesijas marķieri pārvalda pakalpojuma bibliotēka; pirms ieviešanas jāizvērtē, kur tā tos glabā.
4. Publiskajā repozitorijā drīkst būt tikai publiskā klienta atslēga. Slepenās atslēgas nekad.
5. Piekļuves tiesības pārbauda serveris (datubāzes noteikumi), nevis pārlūks.
6. Jāpievieno: e-pasta apstiprināšana, jaunas paroles iestatīšanas lapa no e-pasta saites, konta dzēšana un datu eksports, mēģinājumu ierobežošana.
7. Jāatjauno privātuma politika, lietošanas noteikumi un [licenču saraksts](../DRAYRAY_LICENCES.md).

## RouteMaster, RouteCheck un E-VAM

Šo projektu dokumentācija nav ne šajā repozitorijā, ne projekta failos, tāpēc tā nav izmantota un autentifikācijas pirmkods nav kopēts. Saskarne veidota DrayRay esošajā stilā.
