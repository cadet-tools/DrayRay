# DrayRay

Pārlūkā darbināma lāzera treniņu simulācijas platforma: kamera atrod mērķi un gaismas punktu, programma skaita punktus. Paredzēta izglītībai un izklaidei.

**Stāvoklis (2026-12-22):** audits pabeigts, izstrāde vēl nav atsākta. `app/` ir jaunākā saglabātā versija bez izmaiņām, un tai ir zināmas kļūdas.

## Palaišana

1. Instalē [Node.js](https://nodejs.org/) un Chrome vai Edge.
2. Lejupielādē projektu:
   ```bash
   git clone https://github.com/cadet-tools/DrayRay.git
   cd DrayRay/app
   npm start
   ```
   Windows datorā var arī divreiz uzklikšķināt uz `app/START_WINDOWS.bat`.
3. Atver `http://localhost:8000` un atļauj kameru.

Vajag internetu, jo OpenCV.js tiek ielādēts no `docs.opencv.org`. `index.html` nevar atvērt ar dubultklikšķi. Lietošana aprakstīta [`app/README.md`](app/README.md).

## Mapes

| Mape | Saturs |
|---|---|
| `app/` | Jaunākā versija (D3) un ieteicamā pamatversija |
| `legacy/` | Visas vecākās versijas, nemainītas |
| `design/` | Logotipi un dizaina maketi |
| `tests/audits/` | Testi ar imitētu kameru |
| `docs/` | Dokumentācija un ekrānuzņēmumi |
| `MANIFEST.sha256` | Kontrolsummas `app/`, `legacy/` un `design/` failiem |

## Dokumentācija

- [Audits](docs/DRAYRAY_AUDIT.md)
- [Arhitektūra un dizaina koncepcija](docs/DRAYRAY_ARCHITECTURE.md)
- [Izstrādes plāns](docs/DRAYRAY_ROADMAP.md)
- [Testu plāns](docs/DRAYRAY_TEST_PLAN.md)
- [Lēmumi un atklātie jautājumi](docs/DRAYRAY_DECISIONS.md)
- [Izmaiņu vēsture](CHANGELOG.md)

### Precizējumi auditam

- Atšķirīgo versiju ir **12** (P0–P4, V2–V5, D1–D3), nevis 11.
- Manuālā kalibrācija P0, P4, V2–V5, D1 un D2 versijās, punktu skaitīšana P4, atkārtotu detekciju kontrole P0 un P4, kā arī vairākas kameras P3 šajā auditā **nav pārbaudītas**. Matricā tās vietām apzīmētas ar „A” vai „–”.
- P2 un P3 pārbaudīti ar sarkanu punktu un tumšāku attēlu, jo to fiksētais slieksnis reaģē arī uz baltu papīru.

## Atjaunošana citā datorā

Klonē repozitoriju un pārbaudi failus (Git Bash vai Linux):

```bash
sha256sum -c MANIFEST.sha256 --quiet
```

Ja nekas netiek izdrukāts, visi faili ir neskarti. Sākotnējais stāvoklis atrodas zarā `audits-sakumstavoklis-2026-12-22`.
