# DRYRAY

Pārlūkā darbināms lāzera šaušanas treniņu simulators: kamera atrod mērķi un lāzera punktu, programma skaita punktus. Vienlaikus 1–4 dalībnieki (testa versijā 1–8).

**[Atvērt DRYRAY](https://dryray.cadet-latvia.workers.dev/)** pārlūkā vai telefonā. Publiskā izstrādes versija strādā ar īstu kameru; treniņam vajag treniņu lāzeru un drukātu mērķi.

Autors: Jānis Eglis. © 2025–2026 Jānis Eglis. Visas tiesības aizsargātas. Atvērtā pirmkoda licences nav ([autortiesības](AUTORTIESIBAS.md)); ārējās bibliotēkas un resursi saglabā to attiecīgās licences ([saraksts](docs/DRYRAY_LICENCES.md)).

**Aktīvā versija: 0.91.0 (ADMIN atsevišķā adresē aiz Cloudflare Access)**, mape [`app/`](app/). Tā balstās uz D3, ko Jānis 2026-12-22 apstiprināja par pamatversiju. Izstrāde notiek tikai šajā mapē; `legacy/` ir nemainīts atsauces materiāls.

**Pārņem darbu (cilvēks vai AI): sāc ar [docs/SAKT_SEIT.md](docs/SAKT_SEIT.md).** Stāvoklis: [docs/HANDOFF.md](docs/HANDOFF.md). Noteikumi aģentiem: [AGENTS.md](AGENTS.md). Divu kontu darba dalījums: [PARALELA_IZSTRADE](docs/nodosana/PARALELA_IZSTRADE.md).

**Stāvoklis (2027-01-02):** publiskajā vidē ir 0.49.3 (īsta kamera); testa vidē aprobāciju gaida 0.91.0 (ar 0.90.0 pieslēgšanos un izmēģinājumu aizsardzību, 0.89.0 vienu licenci, 0.88.0 kontiem un ADMIN, 0.87.0 beta anketām, 0.86.0 trasēm, 0.85.0 licencēm, 0.84.0 Google sinhronizāciju un 0.83.0 Studio). Kur ir katrs modulis, rāda [plāns](docs/DRYRAY_PLANS.md#zari-un-pr). Lāzera treniņā trāpījumu reģistrācijas kļūdas K1, K2, K3, K5, K6, K17 un K19 vēl nav labotas, un **fiziskā simulatora gatavība nav apstiprināta**: testi notiek ar imitētu kameru un pārlūka emulāciju. Viss atliktais ir [neatrisināto jautājumu sarakstā](docs/DRYRAY_NEATRISINATIE.md).

![Individuālā sākumlapa](docs/ekranuznemumi/0.20_sakums_individuali.jpg)

![Četri dalībnieki](docs/ekranuznemumi/0.14_4_dalibnieki.jpg)

## Palaišana

1. Instalē [Node.js](https://nodejs.org/) un Chrome vai Edge.
2. Lejupielādē projektu:
   ```bash
   git clone https://github.com/cadet-tools/DrayRay.git
   cd DrayRay/app
   npm start
   ```
   Windows datorā var arī divreiz uzklikšķināt uz `app/START_WINDOWS.bat`.
3. Atver `http://localhost:8000`, atbildi, kas trenējas, spied „Trenēties” vai „Sākt nodarbību” un atļauj kameru.

Pilna **lietotāja instrukcija**: [latviski](docs/LIETOTAJA_INSTRUKCIJA.md), [in English](docs/USER_GUIDE.md).

Automātiskajai mērķa noteikšanai vajag internetu, jo OpenCV.js tiek ielādēts no `docs.opencv.org`; [bez interneta](docs/DRYRAY_BEZSAISTE.md) strādā manuālā. `index.html` nevar atvērt ar dubultklikšķi. Tehniskais apraksts ir [`app/README.md`](app/README.md).

## Mapes

| Mape | Saturs |
|---|---|
| `app/` | Aktīvā izstrādes versija |
| `demo/` | Imitētās kameras salikums pārbaudēm |
| `legacy/` | Vēsturiskās versijas P0–D2, nemainītas |
| `design/` | Logotipi un dizaina maketi |
| `tests/audits/` | Testi ar imitētu kameru |
| `docs/` | Dokumentācija un ekrānuzņēmumi |
| `MANIFEST.sha256` | Kontrolsummas sākotnējiem failiem, ieskaitot nemainīto D3 |

## Dokumentācija

- **[Produkts](docs/DRYRAY_PRODUKTS.md)** un **[plāns](docs/DRYRAY_PLANS.md)** ar posmu [uzdevumiem](docs/uzdevumi/) un [maketiem](docs/makets/README.md)
- [Uztveršanas dzinējs](app/src/engine/README.md)
- [Savienojums starp ierīcēm](app/src/connect/README.md)
- [Autortiesības](AUTORTIESIBAS.md) un [licences](docs/DRYRAY_LICENCES.md)
- [Versija 0.18.0: kopsavilkums, testi un atlikušie darbi](docs/DRYRAY_0.18.0.md)
- [Platforma 0.18.0](docs/DRYRAY_PLATFORMA.md), [juridiskie materiāli](docs/DRYRAY_JURIDISKIE.md)
- [Izglītības režīms (arhīva sadaļa)](docs/DRYRAY_IZGLITIBA.md)
- [Versiju vēsture un numerācija](docs/DRYRAY_VERSIJAS.md)
- [Dizaina koncepcija](docs/DRYRAY_DIZAINS.md) un [ekrānu saraksts](docs/DRYRAY_EKRANI.md)
- [Neatrisinātie jautājumi](docs/DRYRAY_NEATRISINATIE.md)
- [Zudušo funkciju izvērtējums](docs/DRYRAY_FUNKCIJAS.md)
- [Audits](docs/DRYRAY_AUDIT.md)
- [Arhitektūra](docs/DRYRAY_ARCHITECTURE.md)
- [Testu plāns](docs/DRYRAY_TEST_PLAN.md)
- [Lēmumi un atklātie jautājumi](docs/DRYRAY_DECISIONS.md)
- [Izmaiņu vēsture](CHANGELOG.md)
- [Arhīvs: agrākie plāni, nav spēkā](docs/arhivs/)

### Precizējumi auditam

- Manuālā kalibrācija P0, P4, V2–V5, D1 un D2 versijās, punktu skaitīšana P4, atkārtotu detekciju kontrole P0 un P4, kā arī vairākas kameras P3 šajā auditā **nav pārbaudītas**. Matricā tās vietām apzīmētas ar „A” vai „–”.
- P2 un P3 pārbaudīti ar sarkanu punktu un tumšāku attēlu, jo to fiksētais slieksnis reaģē arī uz baltu papīru.

## Atgriešanās pie iepriekšējām versijām

Apstiprinātās versijas ir `main` ierakstos: 0.15.0 ir `e71e888`, 0.14.0 ir `6a39011`.

Versija pirms saskarnes maiņas ir zarā `atjaunosana-v0.13.0`:

```bash
git fetch origin atjaunosana-v0.13.0
git worktree add ../DRYRAY-0.13.0 origin/atjaunosana-v0.13.0
```

## Atjaunošana citā datorā

Klonē repozitoriju un pārbaudi vēsturiskos failus (Git Bash vai Linux):

```bash
grep -v ' [ *]\?app/' MANIFEST.sha256 | sha256sum -c --quiet
```

Ja nekas netiek izdrukāts, faili ir neskarti. `app/` tagad mainās, tāpēc tās sākotnējās summas atbilst tikai zaram `audits-sakumstavoklis-2026-12-22`. Tur glabājas neskarta D3:

```bash
git fetch origin audits-sakumstavoklis-2026-12-22
git worktree add ../DRYRAY-D3 origin/audits-sakumstavoklis-2026-12-22
```
