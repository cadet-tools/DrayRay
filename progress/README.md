# Progresa un plāna lapa

Jāņa prasība (28.12.2026.): viena lapa ārpus rīka, kur redzams viss plāns pa posmiem, progress, visas idejas, kas noticis un kas gaida viņu. Atjaunojama ar katru ideju.

- Adrese: testa vides `#/izstrades-progress-un-plans` (atver `progress/`). Publiskajā vidē lapas nav.
- AI aģentiem: lasi [PROGRESS.md](PROGRESS.md) (teksts) vai `data.json`; testa vides lapu aiz frāzes nevajag atvērt. `node progress/check.cjs` pēc katras datu maiņas pārraksta `PROGRESS.md`, un tas jāsaglabā tajā pašā commit.
- Saturs: tikai `data.json`. Lapa to lasa no GitHub zara `claude/project-thread-v2vjrk`, tāpēc **datu atjaunošanai nevajag ne PR, ne izvietošanu**: pietiek ar push uz šo zaru (kešs līdz 5 min). Repozitorijs ir publisks, tāpēc tur neraksta neko privātu.
- Kas raksta: pavediens „Izveidot izstrādes progresa un plāna lapu”. Citi pavedieni par katru jaunu ideju, statusa maiņu, jaunu versiju testa vai publiskajā vidē un jautājumu Jānim nosūta tam vienu īsu ziņu (ko, kurš posms, statuss).
- Ideju liek sākotnējā plāna posmā (01–13); ja neder nekur, sadaļā „K”. Punktus nedzēš; atceltam liek `later` ar piezīmi.
- Vienmēr nošķir: uzbūvēts, testēts (imitācija), publicēts, Jāņa praktiski apstiprināts (Jāņa prasība). `ok` liek tikai pēc Jāņa praktiska apstiprinājuma, ne par plāna apstiprinājumu; ja `ok` punkts ir arī publicēts, pievieno `"p": 1`.
- `queue` ir „Gaida uz testa vidi”: gatavās versijas, kas vēl nav testa vidē; pēc izvietošanas rindu noņem.
- `decide` ir Jāņa gaidāmie lēmumi, `ask` — kas viņam jāpārbauda.
- Statusi: `ask`, `doing`, `test`, `built`, `ok` (tikai Jāņa apstiprināts), `pub`, `todo`, `later`. Maina arī `updated`, pēc tam `node progress/check.cjs`.
- Būve: `cloudflare/build-test.cjs` kopē mapi `progress/`. Zaram, ko liek testa vidē, šīm rindām jābūt, citādi lapa pazūd.
