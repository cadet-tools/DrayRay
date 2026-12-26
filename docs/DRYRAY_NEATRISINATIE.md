# Neatrisinātie jautājumi

## V0.46.0 praktiskā aprobācija

- D11. Pievienotajos 15. un 16. attēlos mēlītes forma izstiepjas, pārvietojas pretēji zīmētajām kontūrām un šķērso skavu. `course.js` pašreiz lieto `skewX`. Slīdņa virziens un kustības attēlojums jāsalīdzina ar apstiprināto mācību saturu. 0.46.1 ir mainīts zīmējums un izkārtojums. Kustības loģiku, virzienu un reakcijas nosacījumus pārņem Claude tikai pēc Jāņa atļaujas.
- D15, D16, D24. QR priekšskatījums nedekodē kodus, neprasa kameru un nepievieno dalībnieku. Integrāciju veic atsevišķi.
- Atsevišķi funkcionālie novērojumi no piemēriem jāizvērtē ārpus dizaina darba. Vienāda mērķa piešķiršana vairākām kamerām, savienojuma atjaunošana, dalībnieka statuss pirms vietas apstiprināšanas, izlozes ierobežojumi un paziņojuma aizvēršana nav pārveidoti. B06 un B09 statuss saglabāts.

Viens saraksts visam, kas atlikts vai gaida Jāni. Posmos 0.14.0–0.17.0 K1–K6 un aprīkojuma jautājumi nav risināti.

**Fiziskā simulatora gatavība nav apstiprināta**, kamēr nav veikta aprobācija ar īstu kameru, mērķi un lāzeru. Izglītības režīms no tā nav atkarīgs, bet arī tas vēl nav izmēģināts ar īstu tāfeli vai skolēniem.

Vēlāko darbu atvērtie punkti (2026-12-26): [aprobācijas reģistrs](uzdevumi/03_aprobacija_2026-12-25.md) un [plāna sadaļa „Zari un PR”](DRYRAY_PLANS.md#zari-un-pr). Atsevišķos zaros ir arī savi šī saraksta papildinājumi (trāpījumi ap mērķi, vingrinājumi, mērķi, projektors), kas šeit nonāks ar apvienošanu.

## Atvērtais pēc 0.45.0 (2026-12-26)

- **B06** kļūdaina trāpījuma pārvaldība: nav labots, vajag Jāņa aprakstu.
- **B09** atskaņošana dalībniekam un vadītājam atšķiras: nav labots, vajag piemēru.
- 29 un pārējie 34 punkti gaida Jāņa aprobāciju ar īstām ierīcēm ([reģistrs](uzdevumi/03_aprobacija_2026-12-26.md)).
- Zināmās dizaina problēmas D1–D7: [dizaina dokuments](DRYRAY_DIZAINS.md).

## Stāvoklis pēc 0.23.1 (2026-12-24)

Jānis datorā un telefonā saskarni atzina par pieņemamu. Tā **nav** fiziskā simulatora apstiprināšana.

**Vēl neapstiprinātās fiziskās pārbaudes**

- Viltus šāvienu aizsargs (0.23.0) ar telefonu rokā un uz statīva; vai nepazūd īsti šāvieni.
- Sarkanais lāzers uz pelēkā un baltā (0.21.6).
- Auto kalibrācija un mērķa pārkalibrēšana (0.21.4–0.21.5) ar abām kamerām.
- ELP global shutter kamera ar IR profilu; vairāki mērķi vienā kamerā īstā telpā.
- Testi F1–F14 ([testu plāns](DRYRAY_TEST_PLAN.md)) un izglītības režīms ar īstām ierīcēm.

**Atlikušās nepilnības**

- 2026-12-24 (bezmaksas plānā) testa vide sasniedza dienas limitu; patēriņa avots nav noskaidrots. Ar maksas plānu tas vairs neaptur, bet vērts apskatīt panelī ([Cloudflare vides](DRYRAY_CLOUDFLARE.md)).

- K1, K2, K3, K5, K6 (11. posms).
- Trāpījumi tālu no mērķa netiek uztverti.
- Vēsture ir tikai vienā ierīcē (CSV eksports ir; importa un sinhronizācijas nav). Ietilpību ierobežo pārlūka krātuve (parasti tūkstošiem sēriju). Brīvā trenēšanās netiek saglabāta.
- Dalībnieku vārdi pārlūkā nav šifrēti; termiņa iestatījums, eksports un atbildības teksts lietošanas noteikumos vēl jāizveido (L3, L4).

## Fiziskais aprīkojums

Uz šiem jautājumiem var atbildēt tikai Jānis vai pārbaude ar īstu aprīkojumu.

| Nr. | Jautājums | Kāpēc vajag |
|---|---|---|
| A1 | Kāds ir precīzs ELP kameras modelis? | Kodā minēts OV9281, bet tas nav apstiprināts |
| A2 | Kāds lāzers (krāsa, viļņa garums, klase) lietots ar katru kameru? | IR profils veidots 780 nm, un drošībai jāzina klase |
| A3 | Kāds bija attālums un apgaismojums? | Testiem F5–F8 vajag salīdzināmus apstākļus |
| A4 | Vai kamera ļauj iestatīt ekspozīciju? | Bez tās IR profils tagad neieskaita punktus (K2) |
| A5 | Vai kāda kamera dod spoguļattēlu? | No tā atkarīgs, vai vajag spoguļošanu |

Zināms pēc Jāņa vārdiem: ELP global shutter kamera trāpījumus reģistrēja, bet parasta web kamera reģistrēja tikai sarkano lāzeru.

Fiziskie testi F1–F14 ([testu plāns](DRYRAY_TEST_PLAN.md)) **vēl nav veikti**. Arī skārienvadība un ekrāna lasītājs vēl nav pārbaudīti ar īstu telefonu, tāfeli vai lietotāju.

**Jāņa praktiskā pārbaude testa vidē (0.21.0, 2026-12-23) nav izturēta:** mirgoja pirms BOOT, kameras video bija melns, nevarēja izvēlēties kameru. Labojumi ir 0.21.1 un jāpārbauda atkārtoti ([saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 7. sadaļa). Melnā video cēlonis nav zināms: vajag kameras modeli, vai tā rāda attēlu Windows „Kamera” programmā, un vai melns attēls paliek pēc 0.21.1.

**Pēc pārbaudes ar web kameru (0.21.1, 2026-12-23; [saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 8. sadaļa).** P4, P5 (K4) un P10 labots 0.21.4 un jāpārbauda ar īstu kameru. Atvērts:

**Pēc telefona pārbaudes (0.21.4, 2026-12-24; [saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 10. sadaļa).** Ar īstu telefonu jāpārbauda 0.21.5. Atklāts: telefonu turot rokā, uztveršana nav droša (vajag statīvu vai atbalstu); iPhone neļauj fiksēt ekspozīciju; sarkanais filtrs neietekmē galveno (starpības) detektoru (K6).

**Uztveršana uz gaiša fona (0.21.6, izmēģinājums).** Cēlonis (no koda, ar telefonu nav apstiprināts): spilgtumam uz papīra maz rezerves, un iPhone neļauj fiksēt ekspozīciju; programmatūras ekspozīcijas slīdnis telefonā rezervi vēl samazina. Jāpārbauda ar īstu lāzeru: vai pelēkajā un baltajā uztver, un vai nerodas viltus šāvieni. Atcelšana: slēdzis vai `redBoost: false`.

**Trāpījumi ap mērķi (2026-12-24, gaida Jāņa lēmumu par kārtu):** [plāns](DRYRAY_PLANS.md). Atklāts: blakus mērķiem lāzeri nav atšķirami, tāpēc tālu garāmšāvienu nevar droši piešķirt šāvējam.

| Nr. | Kas | Piezīme |
|---|---|---|
| V5 | Brīvā trenēšanās bez punktiem vēsturē netiek saglabāta | Ja vajag arī to, jāpasaka |
| P11 | Lāzera ceļš pirms šāviena | Dzinējā jāglabā īsa punktu vēsture; ar impulsa lāzeru ceļa nav |
| P12 | Mērķa kustība sērijā var tikt ieskaitīta kā šāviens | Novērots imitācijā gan ar lēcienu, gan ar lēnu kustību. Apiet: pirms pārvietošanas „Pauze” |
| P13 | Šāvienu animācijas nav grupas (vadītāja) skatā | Plānā nav ierakstīta; dabiska vieta ir [09. posms](uzdevumi/09_vaditajs.md). Gaida Jāni |

**Telefona loma:** vai telefonā vadītāja vidi slēpt, kamēr nav [03. posma](uzdevumi/03_savienojums.md) savienojuma? Ieteikums: jā. Gaida Jāni.

## Trāpījumu reģistrācija (K1–K6)

Atrastas ar imitētu kameru. Sīkāk [auditā](DRYRAY_AUDIT.md), labo [posmā 11](uzdevumi/11_testesana.md).

| Nr. | Problēma | Kā tas izskatās lietotājam |
|---|---|---|
| K1 | Nekustīgs gaišs laukums bloķē trāpījumus | Logs rāda „Lāzers noķerts”, bet šāvieni netiek ieskaitīti |
| K2 | IR profils bez manuālas ekspozīcijas neieskaita punktus | Brīdinājums par ekspozīciju un 0 šāvienu |
| K3 | Punkta vieta nobīdās uz augšu un pa kreisi | Līdz 6 mm nobīde lielam punktam |
| ~~K4~~ | Auto kalibrācija lietoja nepareizu fona vērtību. **Labots 0.21.4**, jāpārbauda ar īstu kameru | – |
| K5 | Liels gaišs laukums tiek ieskaitīts | Viltus šāviens; „Gaišā zona” un „Lielākais punkts” to nenovērš |
| K6 | Krāsu filtrs neietekmē galveno detektoru | Ar izvēli „Sarkans” ieskaita arī zaļu punktu |
| K17 | Lāzers mērķī pauzes laikā vai pirms sērijas tiek iemācīts kā fona troksnis (atrasts 0.19.0 pārbaudē, bija arī 0.18.0) | Pēc „Turpināt” dažas sekundes var neieskaitīt šāvienus uz gaišā papīra |

K1 atkārtojās arī 0.15.0 ekrānuzņēmumu gatavošanā: divi mērķi, katrs ap 30% no kadra platuma, un neviens no pieciem imitētajiem šāvieniem netika ieskaitīts. Tas pats skats ar nedaudz mazākiem mērķiem strādā. Publiskajā demonstrācijā K1 un K2 apiet ar maigāku imitēto attēlu un imitētu ekspozīcijas vadību; programmā tie nav laboti.

Lai saskarne nemaldinātu, K5 un K6 izvēles ir cilnē „Papildu” ar piezīmi, ka tās neietekmē galveno detektoru. Kad kļūdas izlabos, piezīme (`set.backupHint`) jānoņem.

## Lēmumi

| Nr. | Jautājums |
|---|---|
| L1 | Vai Jāņa datora mapē ir kaut kas, kā nav arhīvā? |
| L2 | Atbildēts: atvērtā licence pagaidām nav, visas tiesības aizsargātas. Pirms pārdošanas vajag komerciālos lietošanas noteikumus ([licences](DRYRAY_LICENCES.md)) |
| L3 | Atbildēts: tekstā nosaukums ir DRYRAY (DR), logotipu rakstība paliek nemainīta |
| L4 | Vai vajag balss komandas, spoguļošanu un kustīgos mērķus? ([izvērtējums](DRYRAY_FUNKCIJAS.md)) |
| L5 | Vai OpenCV.js iekļaut projektā, lai automātiskā noteikšana strādā bez interneta? Ieteikums: jā, pēc salīdzinājuma ar īstu kameru ([izvērtējums](DRYRAY_BEZSAISTE.md)) |
| L6 | Logotipu autors apstiprināts: Jānis Eglis. Atlicis: SVG Repo bultiņas un Doppio One fonta licence; programmā tos nelieto ([licences](DRYRAY_LICENCES.md)) |
| L7 | Izglītības režīms: vecums, ierīces, rezultātu glabāšana ([jautājumi I-1 līdz I-3](DRYRAY_IZGLITIBA.md)). Zīmols atbildēts |
| L9 | Atbildēts: pieslēgšanās ar Google. Vajag Jāņa izveidotu OAuth klientu ([soļi](DRYRAY_ARCHITECTURE.md), 9. sadaļa); pēc tam jāpārbauda īsta pieslēgšanās, arī iPhone Safari |
| L10 | [Piekļuves līmeņi](arhivs/DRYRAY_PIEKLUVE.md), cenas un licences veids |
| L11 | Saziņa: cadet.latvia@gmail.com. Vēl vajag: juridiskā persona (datu pārzinis un autortiesību īpašnieks), rekvizīti, juridiskā pārbaude |
| L12 | Vai izglītības sadaļu (`#/izglitiba`) vēlāk izņemt pavisam? |
| L13 | Nozares izpētes materiāli un RouteMaster, RouteCheck, E-VAM dokumentācija repozitorijā nav. Vai tos pievienot? |
| L8 | Kura interaktīvā tāfele un pārlūks būs pirmajā izmēģinājumā? No tā atkarīgs, ko pārbaudīt vispirms |
| L14 | Testa vidē ar īstu kameru pirmā pārbaude nav izturēta (skat. augstāk); lāzeru tajā vēl nevarēja pārbaudīt. Repozitoriju pagaidām neprivatizē (Jānis, 2026-12-23) |
| L15 | Repozitorija privatizēšana: Jānis, pēc [pārbaužu saraksta](DRYRAY_CLOUDFLARE.md) |
| L16 | Grupas analīzes sliekšņi un iemeslu secība (0.39.0) izvēlēti bez īstiem šaušanas datiem; jāpārbauda praksē ar vadītāju |

## 26.12.2026 · V0.45.0 dizaina audits

- D5 atkārtoti redzams. P10 pēc nodarbības pabeigšanas līdzās “Nodarbība pabeigta” paliek “Dalība — Pieteikta”. [Imitētas nodarbības attēli](ekranuznemumi/audits/kandidats/dalibnieks.jpg). Jāpārbauda statusa nozīme, to nedrīkst maskēt ar CSS. Loģika un teksts nav mainīti.
- Sākuma komplektā ar Windows Chrome imitētā kamera atsevišķos scenārijos atrada trīs no četriem kodiem. Ar AUDIT_CPU=1 punktu tests izturēts. Tas neapstiprina fiziskās kameras darbību.
- B06 un B09 paliek atlikti. Neviena 25.12. vai 26.12. prasība ar vizuālu labojumu nav apstiprināta.
