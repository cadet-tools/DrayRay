# CADET.LV Accounts & Licensing Standard V1.0

Datums: 02.01.2027. Apstiprina tikai produktu īpašnieks. Attiecas uz RouteMaster, DRYRAY un nākamajiem CADET.LV digitālajiem produktiem.

Īpašnieka konts ir tas, kas norādīts produkta servera iestatījumā (piemēram, `OWNER_EMAIL`). Publiskos repozitorijos īpašnieka vārdu un e-pastu šajā dokumentā neraksta.

**Redakcijā iestrādātie īpašnieka lēmumi (02.01.2027.):**

- DRYRAY, tāpat kā RouteMaster, ir viena pilna licence (S08).
- Licences pēctermiņa perioda nav nevienā produktā: licence beidzas administratora noteiktajā datumā, un bezsaistes apliecība to nepagarina (S10, S14, S15).
- Apstiprinātais esošo lietotāju pārejas periods un beta testētāju datu eksporta periods nemainās (S14). Tie nav licences pēctermiņš.

## S01. Standarta mērķis un spēkā esošās prasības

Visiem CADET.LV produktiem ir vienoti kontu, licenču, administratoru, beta testēšanas, piekļuves kontroles un datu aizsardzības principi. Šis standarts papildina visus iepriekš apstiprinātos abu produktu uzdevumus un lēmumus, nevis tos aizstāj.

Nedrīkst:

- dzēst vai aizmirst iepriekš apstiprinātas prasības;
- atkārtoti izstrādāt jau realizētu funkcionalitāti;
- patstāvīgi mainīt komerciālos nosacījumus;
- veidot paralēlas lietotāju, licenču vai projektu pārvaldības sistēmas.

Ja konstatē pretrunu starp iepriekš apstiprinātu lēmumu un standartu, to fiksē CONTROL un nodod izlemšanai īpašniekam.

## S02. Produktu tehniskā neatkarība

RouteMaster un DRYRAY saglabā pilnīgu tehnisko neatkarību. Katram produktam ir:

- savs GitHub repozitorijs un pirmkods;
- savs Cloudflare Worker;
- sava D1 datubāze;
- savs API;
- sava lietotāju identitātes sistēma;
- sava licenču sistēma;
- savs ADMIN panelis;
- sava testa un publiskā vide;
- savas parakstīšanas atslēgas un noslēpumi;
- savs izvietošanas un atjaunošanas process;
- sava darba datu krātuve.

Produkti izmanto kopīgo CADET Cloudflare kontu, taču viena produkta darbības traucējumi nedrīkst ietekmēt otru. Nākotnē paredz iespēju izveidot vienotu CADET.LV administrēšanas paneli virs neatkarīgiem produktu API. Šajā posmā to neizstrādā un datubāzes neapvieno.

## S03. Lietotāju identitāte

Katram lietotājam ir pastāvīgs produkta lietotāja ID, kas nav atkarīgs no Google identifikatora vai e-pasta. Google identitāti piesaista šim ID kā autentifikācijas metodi. Serveris pārbauda Google identitātes marķiera parakstu, izdevēju, auditoriju, termiņu un nepieciešamo e-pasta verifikāciju. Ārējo identitāti atpazīst pēc autentifikācijas sniedzēja un tā nemainīgā identifikatora, nevis tikai pēc e-pasta adreses.

Identitāšu piesaistīšanai jābūt aizsargātai pret kontu neatļautu pārņemšanu:

- e-pasta adreses sakritība viena pati nedod tiesības apvienot divus pastāvošus kontus;
- vienu Google identitāti nevar nepamatoti piesaistīt vairākiem produkta kontiem;
- ja vēlāk pievieno citu autentifikācijas metodi, lietotājam droši jāpierāda tiesības uz attiecīgo kontu;
- konfliktējošus kontu ierakstus nedrīkst automātiski apvienot.

Licences, izmēģinājumus, beta statusu, anketas un citus lietotāja ierakstus sasaista ar pastāvīgo produkta lietotāja ID. Sākotnēji reģistrāciju nodrošina ar Google. Citas autentifikācijas metodes paredz arhitektūrā, bet šobrīd neizstrādā.

## S04. Vienota pieslēgšanās un Google Drive

Lietotājam produkta ietvaros ir viena skaidri saprotama konta identitāte. Programma parāda:

- pieslēgšanās iespēju;
- aktīvo kontu;
- licences stāvokli un termiņu;
- pieejamos izmēģinājumus;
- konta maiņu;
- izrakstīšanos.

Licencēšanai un Google Drive nedrīkst rasties divi savstarpēji nesaistīti lietotāja konti. Google Drive atļauja ir atsevišķa autorizācija, ko prasa tikai sinhronizācijai. Drive piekļuves atļauja nav obligāta, lai pieslēgtos vai saņemtu licenci. Konta maiņas gadījumā nepieļauj cita lietotāja licences vai darba datu nepamatotu izmantošanu.

## S05. Produkta īpašnieka tiesības

Īpašnieka tiesības piesaista droši verificētai, pastāvīgai identitātei serverī. Īpašniekam pēc autorizētas pieslēgšanās ir pilna piekļuve produkta funkcionalitātei neatkarīgi no parasto lietotāju licenču un izmēģinājumu ierobežojumiem. Īpašniekam nav pašam sev jāiegādājas licence. Īpašnieka piekļuve nenozīmē administratora autentifikācijas, MFA vai citu drošības pārbaužu apiešanu.

Īpašnieka privātais konts var būt parasts lietotājs, maksas licences īpašnieks vai beta testētājs, ja tam nav atsevišķi piešķirtas administratora tiesības.

## S06. ADMIN panelis

Katram produktam ir pilnvērtīgs ADMIN panelis savā adresē un savā apstiprinātajā produkta dizainā. ADMIN paneli izvieto neatkarīgi no regulāras produkta moduļu izvietošanas, ciktāl to pieļauj esošā arhitektūra. ADMIN ir paredzētas šādas pārvaldības iespējas:

- pārskats;
- lietotāji;
- licences;
- izmēģinājumi;
- beta testētāji;
- atsauksmes un anketas atbilstoši produktam;
- lietojuma statistika;
- administratora darbību žurnāls;
- drošība un sesijas;
- rezerves kopijas un atjaunošanas statuss.

Sadaļas drīkst loģiski apvienot, nedublējot navigāciju. Administratora konta izvēlnē jābūt aktīvajam kontam un izrakstīšanās iespējai. Serverī nodrošina:

- administratora tiesību pārbaudi katrā aizsargātā pieprasījumā;
- ierobežota termiņa sesijas;
- sesiju anulēšanu izrakstoties;
- iespēju anulēt citas aktīvās administratora sesijas;
- aizsardzību pret neatļautiem un pārmērīgiem pieprasījumiem;
- drošu, nelabojamu administratora darbību uzskaiti.

Paneļi ir lietojami datorā un telefonā, latviešu un angļu valodā.

## S07. Cloudflare Access un administratora papildu drošība

ADMIN adresi papildus aizsargā ar Cloudflare Access un obligātu divpakāpju autentifikāciju. Aizsardzība attiecas tikai uz administratora vidi un administratora API darbībām. Tā nedrīkst ierobežot:

- parasto lietotāju Google pieslēgšanos;
- demonstrācijas;
- licenču saņemšanu;
- beta testētāju individuālo piekļuvi;
- dalībnieku pieslēgšanos;
- jau izdoto uzdevumu apstrādi;
- publiski nepieciešamās produkta funkcijas.

Serverim jāpārbauda arī Access autorizācija un produkta administratora tiesības. Viena pārbaude neaizstāj otru. Pēc Access ieslēgšanas nedrīkst palikt alternatīva ADMIN adrese vai API ceļš, kas ļauj apiet šo aizsardzību. Pirms ieslēgšanas pārbauda īpašnieka piekļuvi un dokumentē atjaunošanas kārtību, ja īpašnieks nevar pieslēgties. Cloudflare konfigurācijas izmaiņas, kurām nepieciešama īpašnieka darbība, sagatavo kā konkrētu instrukciju. Neveido jaunus maksas pakalpojumus bez īpašnieka apstiprinājuma.

## S08. Licenču piešķiršana un veidi

Primārais licences piešķiršanas veids ir tieši lietotāja kontam. ADMIN jāvar:

- piešķirt licenci jau reģistrētam lietotājam;
- piešķirt licenci pēc e-pasta pirms pirmās reģistrācijas;
- izsniegt maksas, bezmaksas un atlaides licences;
- atzīmēt apmaksas faktu;
- mainīt licences termiņu;
- apturēt licenci un atjaunot tās darbību;
- atsaukt licenci ar iemeslu.

Pirms reģistrācijas piešķirta licence ir gaidošs licences ieraksts. To droši piesaista lietotāja ID pēc verificētas identitātes pārbaudes. Jau citam lietotājam piesaistītu licenci nedrīkst pārņemt tikai ar e-pasta adreses sakritību.

Aktivizācijas kodi ir papildu licences saņemšanas metode, nevis atsevišķa licenču sistēma. Saglabā DRYRAY esošos aktivizācijas kodus. RouteMaster kodu izstrādi pagaidām neatjauno.

Katram produktam ir viena pilna licence:

- RouteMaster: viena pilna licence visai saimei;
- DRYRAY: viena pilna licence. Individuālais un vadītāja režīms ir produkta funkcionalitāte, nevis atsevišķi licences plāni. Agrāk izsniegto individuālo un vadītāja licenču ierakstus un vēsturi saglabā.

Cenas, jaunus abonementu plānus, organizāciju licences un automātiskos maksājumus šajā posmā neizstrādā.

## S09. Licences termiņa sākums

Administratoram jāvar izvēlēties vienu no trim licences termiņa modeļiem.

**A. Fiksēts derīguma periods.** Administrators nosaka licences sākuma un beigu datumu. Licence beidzas noteiktajā datumā neatkarīgi no tā, kad lietotājs pirmo reizi pieslēdzies. Pirms sākuma datuma licence nav aktīva.

**B. Termiņš no pirmās aktivizācijas.** Administrators nosaka licences ilgumu. Termiņš sākas, kad lietotājs pirmo reizi sekmīgi aktivizē vai saņem attiecīgo licenci saskaņā ar produkta noteikumiem. Termiņu nesāk automātiski licences izveidošanas brīdī. Aktivizācijas datumu serveris reģistrē vienreiz. Atkārtota pieslēgšanās, cita ierīce un atkārtots pieprasījums termiņu nesāk no jauna. Gaidošu termiņa licenci nesāk, kamēr lietotājam vēl ir cita piemērota aktīva licence.

**C. Beztermiņa licence.** Licence darbojas līdz tās apturēšanai vai atsaukšanai. Beztermiņa statuss jāizvēlas nepārprotami. Tukšs vai kļūdains datuma lauks nedrīkst nejauši izveidot beztermiņa licenci.

Katrā licences ierakstā skaidri nošķir izsniegšanas, plānotā sākuma, faktiskās aktivizācijas un beigu datumu. Apturēšana automātiski nepagarina un nepārstartē termiņu, ja īpašnieks to nav apstiprinājis.

## S10. Lietotāja piekļuves stāvokļi

Vienādo lietotājam redzamos stāvokļus un to nozīmi:

- demonstrācija;
- izmēģinājums;
- licence gaida sākumu vai aktivizāciju;
- aktīva licence;
- licence beigusies;
- licence apturēta;
- licence atsaukta;
- nepieciešama licences pārbaude.

Licences stāvokli aprēķina no servera datiem, nevis no patvaļīgi iestatīta klienta statusa. Ja der vairākas licences, izmanto attiecīgajai darbībai piemērotu aktīvu licenci. Saglabā visu licenču vēsturi. Beta statuss un beta piekļuves atļauja nav komerciālās licences stāvokļi.

## S11. Demonstrācija un izmēģinājumi

Katram produktam paredz demonstrāciju bez obligātas reģistrācijas. Demonstrācijas dati ir nodalīti no lietotāja īstajiem datiem. Paraugu izmainīšana vai demonstrācijas aizvēršana nedrīkst pārrakstīt īstos darba datus. Demonstrācijas saturs ir produkta specifisks.

Izmēģinājumus uzskaita serverī un piesaista lietotāja ID. Administratoram ir iespēja piešķirt papildu izmēģinājumu vai pagarinājumu. Atkārtots pieprasījums par vienu notikumu nedrīkst atkārtoti samazināt izmēģinājumu skaitu.

Saglabā apstiprinātos nosacījumus:

- RouteMaster: 30 dienu pilns izmēģinājums;
- DRYRAY: divas bezmaksas lietošanas reizes.

Izmēģinājumu nosacījumus organizē tā, lai tos varētu mainīt bez visas sistēmas pārbūves. Jaunus komerciālos ierobežojumus bez īpašnieka lēmuma neievieš.

## S12. Beta programma

Savstarpēji neatkarīgi pārvalda:

1. lietotāja identitāti;
2. produkta licenci;
3. beta testētāja statusu;
4. testa vides piekļuvi;
5. anketu izpildes prasības;
6. administratora tiesības.

ADMIN jāvar beta testētāju pievienot pēc konta vai e-pasta, noteikt termiņu, pagarināt, apturēt un anulēt piekļuvi un apskatīt aktivitāti. Ja produktā paredzētas moduļu un funkciju atļaujas, tās saglabā. Beta testētājs testa vidē pieslēdzas individuāli ar savu Google kontu. Kopīgā testa frāze paliek īpašniekam un esošajiem automatizētajiem testiem, taču nedod administratora tiesības. Beta piekļuves atsaukšana neanulē komerciālo licenci. Komerciālās licences saņemšana nedzēš beta statusu. Beta testētājam var piešķirt pilnu bezmaksas vai maksas licenci, saglabājot kontu, datus un vēsturi.

Saglabā DRYRAY anketu veidotāju, obligātās anketas, atbrīvojumus, anketu versijas, atbildes, glabāšanas nosacījumus un statistiku. Saglabā RouteMaster atsauksmju un beta moduļu kontroles sistēmu. DRYRAY anketu veidotāju RouteMaster šajā posmā nekopē.

## S13. Dalībnieku piekļuve

Dalībniekam nav vajadzīga sava licence vai Google konts, lai autorizētā veidā pieslēgtos vadītāja izveidotai aktivitātei. Saglabā jau apstiprinātos QR, saišu un citus dalībnieku pieslēgšanās ceļus. Licenču, administratoru un beta aizsardzība nedrīkst nepamatoti traucēt dalībnieku darbu, rezultātu nodošanu vai jau izdotu uzdevumu pabeigšanu.

## S14. Licences beigas un lietotāja dati

Termiņa licence beidzas administratora noteiktajā datumā. Pēc tās beigām nav papildu bezmaksas lietošanas perioda. Beztermiņa licences iespēju saglabā.

Licences beigas, apturēšana vai atsaukšana nedrīkst dzēst lietotāja darba datus. Atbilstoši produkta apstiprinātajiem noteikumiem saglabā iespēju:

- apskatīt savus datus un rezultātus;
- eksportēt datus;
- sinhronizēt savus datus;
- pabeigt jau sāktus darbus;
- saņemt un apstrādāt jau izdotu uzdevumu rezultātus.

Jaunu licencējamu darbību sākšanu ierobežo tikai atbilstoši apstiprinātajai produkta politikai. Lietotāju par licences beigām brīdina 30, 7 un 1 dienu iepriekš, ja termiņš to pieļauj.

Saglabā RouteMaster apstiprināto 90 dienu pārejas periodu līdz 03.04.2027. un beta piekļuves datu eksporta periodu. DRYRAY pārejas nosacījumus saglabā, ja tie apstiprināti. Ja nav apstiprināti, fiksē jautājumu CONTROL un saņem īpašnieka lēmumu.

## S15. Bezsaistes apliecības, apturēšana un atsaukšana

Katrs produkts izmanto savas servera parakstītas licences apliecības. Pārbauda parakstu, produkta un vides identifikatoru, lietotāja ID, izsniegšanas laiku, termiņu un piešķirtās tiesības. Apliecība der līdz 30 dienām un nekad ilgāk par licences beigu datumu. Klients nedrīkst patstāvīgi pagarināt apliecību. Tiešsaistē apliecību automātiski atjauno. Servera īslaicīgas nepieejamības gadījumā turpina izmantot pēdējo derīgo un pārbaudīto apliecību.

Apturētas vai atsauktas licences gadījumā:

- serveris pārtrauc izsniegt jaunas tiesības, apliecības un to atjaunojumus;
- tiešsaistes lietotājam ierobežojums stājas spēkā pie nākamās sekmīgās licences pārbaudes;
- pēc apstiprinātas atsaukšanas klients saglabā saņemto stāvokli un nedrīkst atgriezties pie vecām tiesībām;
- ierīce bez interneta nevar nekavējoties uzzināt par serverī veiktu atsaukšanu; jau izsniegtā apliecība var palikt izmantojama līdz tās parakstītajai derīguma robežai;
- pēc savienojuma atjaunošanas piemēro aktuālo servera lēmumu;
- jau izsniegtiem papildu servera atļauju marķieriem dokumentē atsevišķu derīguma un atsaukšanas robežu.

Nedrīkst solīt tūlītēju atsaukšanu ierīcē, kas nav sasniedzama. Nodrošina drošu parakstīšanas atslēgu nomaiņu ar atslēgas identifikatoru, uzticamu atslēgu avotu, pārejas periodu un iepriekš izsniegto apliecību korektu apstrādi. Privātās atslēgas nekad neglabā repozitorijā.

## S16. D1 datu aizsardzība un atjaunošana

D1 glabā tikai kontu, licenču, piekļuves, apstiprināto anketu, statistikas un pārvaldības datus. Produkta darba dati saglabājas lietotāja ierīcē vai Google Drive atbilstoši produkta arhitektūrai. Nodrošina:

- automātiskas ikdienas rezerves kopijas;
- kopiju glabāšanu nodalīti no avota datubāzes;
- kopijas izveides datuma un rezultāta uzskaiti;
- brīdinājumu par neveiksmīgu kopēšanu;
- praktisku atjaunošanas pārbaudi izolētā datubāzē;
- atjaunoto ierakstu un savstarpējo saišu pārbaudi;
- dokumentētu manuālas atjaunošanas kārtību;
- īpašniekam pieejamu rezerves kopiju statusu.

Atjaunošanas izmēģinājums nedrīkst pārrakstīt dzīvo datubāzi. Kopiju glabāšanas termiņus saskaņo ar jau apstiprināto datu glabāšanas politiku. RouteMaster esošo kopiju politiku saglabā. Datubāzes struktūru maina ar secīgām migrācijām, saglabājot esošos ierakstus. Pirms datu migrācijas izveido pārbaudāmu atjaunošanas punktu. Kopijās nedrīkst nepamatoti saglabāt jau dzēstus personas datus vai padarīt tos pieejamus neautorizētām personām.

## S17. Izstrāde, testēšana un izvietošana

Pirms izstrādes pārbauda jaunākos commit, aktīvos zarus, CONTROL, prasību reģistru, HANDOFF un citu aģentu darbu. Realizētus punktus pārbauda un saglabā; atkārtoti tos neizstrādā. Pārbaudes ietver:

- reālu un imitētu Google pieslēgšanos, tos skaidri nošķirot;
- licences piešķiršanu un aktivizāciju;
- fiksētu, no aktivizācijas atkarīgu un beztermiņa licenci;
- apturēšanu, atsākšanu, atsaukšanu un termiņu beigas;
- konta maiņu un izrakstīšanos;
- administratora sesijas un Access/MFA aizsardzību;
- beta piekļuvi un dalībnieku piekļuvi;
- bezsaistes apliecības un atslēgu nomaiņu;
- demonstrācijas datu nodalīšanu;
- D1 migrācijas, kopijas un atjaunošanu;
- Google Drive sinhronizāciju;
- esošās funkcionalitātes regresiju;
- datora un telefona saskarni LV un EN.

Saglabā katra produkta esošos testus, apstiprināto dizainu, versiju vēsturi un izstrādes kārtību. Testa un publiskās vides datus, atslēgas un piekļuves nodala. Publiskajā vidē licenču ierobežojumus neieslēdz un PR neapvieno bez īpašnieka atsevišķa apstiprinājuma. Ja izmaiņas skar datus, piekļuvi vai ārējos pakalpojumus, atjauno privātuma politiku, noteikumus un palīdzību.

## S18. Standarta versēšana un CONTROL

Abu produktu GitHub repozitorijos glabā identisku dokumentu `docs/CADET-ACCOUNTS-LICENSING-STANDARD.md`. Dokumenta versija: V1.0. Standarta kopijas abos repozitorijos ir identiskas, ieskaitot prasību identifikatorus S01–S18. Atbilstību pārbauda ar kontrolsummu. Uz dokumentu atsaucas `AGENTS.md`, HANDOFF vai līdzvērtīga pārņemšanas dokumentācija. Standarta saturu nemaina atsevišķi katram produktam. Turpmākās standarta versijas apstiprina tikai produktu īpašnieks. Jauns standarts neaizstāj spēkā esošo, pirms tas nav apstiprināts.

Katra produkta specifiskos nosacījumus glabā tā esošajā produkta dokumentācijā, nevis pārveido kopīgo standartu. Visas prasības sasaista ar jau esošajiem CONTROL vai prasību reģistra ierakstiem. Katram punktam norāda:

- standarta prasības identifikatoru;
- atbilstošo esošā projekta prasības numuru;
- atbildīgo aģentu;
- faktisko realizācijas stāvokli;
- zaru, commit un versiju;
- veiktās pārbaudes un pierādījumus;
- neatrisinātos riskus;
- aprobācijas statusu;
- izvietošanas statusu.

Ja punkts jau reģistrēts, papildina esošo ierakstu, nevis veido dublikātu. Nošķir statusus: plānots, izstrādē, realizēts, automātiski pārbaudīts, pārbaudīts ar imitāciju, gaida testa vidi, gaida aprobāciju, apstiprināts un publicēts. Šī standarta ieviešanai neveido jaunu CONTROL paneli vai paralēlu izstrādes plānu.
