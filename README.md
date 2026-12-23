# DrayRay

Pārlūkā darbināms lāzera šaušanas treniņu simulators: kamera atrod mērķi un lāzera punktu, programma skaita punktus. Vienlaikus 1–4 dalībnieki.

**[Atvērt izstrādes demonstrāciju](https://cadet-tools.github.io/DrayRay/)** pārlūkā vai telefonā. Kamera un šāvieni tajā ir imitēti ([kā tā darbojas](docs/DRAYRAY_DEMONSTRACIJA.md)).

Autors: Jānis Eglis. © 2025–2026 Jānis Eglis. Visas tiesības aizsargātas. Atvērtā pirmkoda licences nav ([autortiesības](AUTORTIESIBAS.md)); ārējās bibliotēkas un resursi saglabā to attiecīgās licences ([saraksts](docs/DRAYRAY_LICENCES.md)).

**Aktīvā versija: 0.19.0**, mape [`app/`](app/). Tā balstās uz D3, ko Jānis 2026-12-22 apstiprināja par pamatversiju. Izstrāde notiek tikai šajā mapē; `legacy/` ir nemainīts atsauces materiāls.

**Stāvoklis (2026-12-23):** apstiprināts dizains, LV/EN saskarne, kopēja navigācija, kontu saskarne (vēl bez kontu pakalpojuma), juridisko dokumentu projekti un automātiski testi. Lāzera treniņā trāpījumu reģistrācijas kļūdas K1–K6 vēl nav labotas, un **fiziskā simulatora gatavība nav apstiprināta**: testi notiek ar imitētu kameru un pārlūka emulāciju. Viss atliktais ir [neatrisināto jautājumu sarakstā](docs/DRAYRAY_NEATRISINATIE.md).

![Sākuma ekrāns](docs/ekranuznemumi/0.18_dators_sakums.jpg)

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
3. Atver `http://localhost:8000`, izvēlies iestatījumus šūnās un spied „Uz treniņu”. Atļauj kameru.

Pilna **lietotāja instrukcija**: [latviski](docs/LIETOTAJA_INSTRUKCIJA.md), [in English](docs/USER_GUIDE.md).

Automātiskajai mērķa noteikšanai vajag internetu, jo OpenCV.js tiek ielādēts no `docs.opencv.org`; [bez interneta](docs/DRAYRAY_BEZSAISTE.md) strādā manuālā. `index.html` nevar atvērt ar dubultklikšķi. Tehniskais apraksts ir [`app/README.md`](app/README.md).

## Mapes

| Mape | Saturs |
|---|---|
| `app/` | Aktīvā izstrādes versija |
| `demo/` | Publiskās demonstrācijas salikšana un imitētā kamera |
| `legacy/` | Vēsturiskās versijas P0–D2, nemainītas |
| `design/` | Logotipi un dizaina maketi |
| `tests/audits/` | Testi ar imitētu kameru |
| `docs/` | Dokumentācija un ekrānuzņēmumi |
| `MANIFEST.sha256` | Kontrolsummas sākotnējiem failiem, ieskaitot nemainīto D3 |

## Dokumentācija

- **[Produkts](docs/DRYRAY_PRODUKTS.md)** un **[plāns](docs/DRYRAY_PLANS.md)** ar posmu [uzdevumiem](docs/uzdevumi/) un [maketiem](docs/makets/README.md)
- [Uztveršanas dzinējs](app/src/engine/README.md)
- [Autortiesības](AUTORTIESIBAS.md) un [licences](docs/DRAYRAY_LICENCES.md)
- [Versija 0.18.0: kopsavilkums, testi un atlikušie darbi](docs/DRAYRAY_0.18.0.md)
- [Platforma 0.18.0](docs/DRAYRAY_PLATFORMA.md), [juridiskie materiāli](docs/DRAYRAY_JURIDISKIE.md)
- [Izglītības režīms (arhīva sadaļa)](docs/DRAYRAY_IZGLITIBA.md)
- [Versiju vēsture un numerācija](docs/DRAYRAY_VERSIJAS.md)
- [Dizaina koncepcija](docs/DRAYRAY_DIZAINS.md)
- [Neatrisinātie jautājumi](docs/DRAYRAY_NEATRISINATIE.md)
- [Zudušo funkciju izvērtējums](docs/DRAYRAY_FUNKCIJAS.md)
- [Audits](docs/DRAYRAY_AUDIT.md)
- [Arhitektūra](docs/DRAYRAY_ARCHITECTURE.md)
- [Testu plāns](docs/DRAYRAY_TEST_PLAN.md)
- [Lēmumi un atklātie jautājumi](docs/DRAYRAY_DECISIONS.md)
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
git worktree add ../DrayRay-0.13.0 origin/atjaunosana-v0.13.0
```

## Atjaunošana citā datorā

Klonē repozitoriju un pārbaudi vēsturiskos failus (Git Bash vai Linux):

```bash
grep -v ' [ *]\?app/' MANIFEST.sha256 | sha256sum -c --quiet
```

Ja nekas netiek izdrukāts, faili ir neskarti. `app/` tagad mainās, tāpēc tās sākotnējās summas atbilst tikai zaram `audits-sakumstavoklis-2026-12-22`. Tur glabājas neskarta D3:

```bash
git fetch origin audits-sakumstavoklis-2026-12-22
git worktree add ../DrayRay-D3 origin/audits-sakumstavoklis-2026-12-22
```
