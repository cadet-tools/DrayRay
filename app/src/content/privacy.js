// Privātuma politikas PROJEKTS. Apraksta tikai to, ko programma tiešām dara; maini kopā ar programmu (arī starpnieks/Code.gs).
import { EMAIL } from './info.js';

export default {
  lv: [
    ['note', 'Projekts pārskatīšanai: vēl nav juridiski pārbaudīts.'],
    ['p', 'DRYRAY nelieto sīkdatnes, analītiku un reklāmas un neglabā tavus datus savā serverī.'],
    ['h2', 'Kameras attēls'],
    ['p', 'Attēlu apstrādā pārlūkā un neieraksta. Ja telefonu savieno ar datoru kā kameru, attēls pa šifrētu tiešu savienojumu iet no telefona uz datoru.'],
    ['h2', 'Kas glabājas šajā pārlūkā'],
    ['table', [['Kas', 'Kāpēc', 'Cik ilgi'],
      ['Iestatījumi, valoda, kameru identifikatori', 'Lai treniņš sāktos kā iepriekš', 'Līdz izdzēš'],
      ['Treniņu datumi, šāvienu punkti un laiki, ierīces nejaušs identifikators; nodarbībās arī dalībnieka vārds', 'Vēsture un kopsavilkumi', 'Līdz izdzēš'],
      ['Profila segvārds (nav obligāts) un privātuma izvēles', 'Profils; vai glabāt rezultātus', 'Līdz izdzēš'],
      ['Vadītājam: dalībnieku vārdi, uzvārdi, grupas, vadītāja prasītie lauki, rinda un nodarbības iestatījumi', 'Nodarbības vadīšana', 'Līdz vadītājs izdzēš; iestatītā termiņa beigas ierakstu tikai atzīmē'],
      ['Dalībnieka telefonā: vārds, uzvārds, prasītie lauki, nodarbības kods un paša sērijas', 'Lai telefons atjaunotu savienojumu un rādītu rezultātus', 'Līdz beidz sesiju vai izdzēš datus; sērijas līdz izdzēš'],
      ['Vadītājam: rezultātu ekrāna dalībnieku numuri, vārdi un punkti', 'Vietu un rindas rādīšana', 'Līdz nākamajai nodarbībai vai līdz izdzēš; ar izslēgtu rezultātu glabāšanu punktus nesaglabā'],
      ['Skolotāja aktivitātes', 'Lai tās var lietot atkārtoti', 'Līdz izdzēš']]],
    ['p', 'Rezultātu glabāšanu var izslēgt un datus lejupielādēt vai izdzēst sadaļā [Privātuma iestatījumi](#/konts-privatums). To pašu izdara, notīrot vietnes datus pārlūkā.'],
    ['p', 'Rezultātu ekrāns otrā monitorā vai projektorā rāda vārdus, numurus, rezultātus un vietas visiem telpā. Vadītājs var paslēpt vārdus vai rezultātus.'],
    ['h2', 'Kas tiek nosūtīts un kam'],
    ['ul', [
      '**Pieteikšanās ar QR:** vārds, uzvārds un vadītāja prasītie lauki šifrēti caur starpnieku nonāk vadītāja datorā. Atslēga ir tikai QR kodā vai saitē.',
      '**Savienotās ierīces:** pēc savienošanas telefons un dators apmainās tieši. Dalībnieka telefons saņem tikai savu nodarbības gaitu un savus trāpījumus. Ierīces redz viena otras tīkla adresi.',
      '**Starpnieks (Google Apps Script):** redz tikai šifrētas ziņas, neraksta tās diskā vai tabulās un dzēš pēc saņemšanas; neizņemtas ziņas izzūd ne vēlāk kā pēc 6 stundām.',
      '**Citas vietnes:** Cloudflare mitina DRYRAY, Google STUN serveris palīdz ierīcēm savienoties, un, programmu palaižot lokāli, OpenCV.js ielādē no docs.opencv.org. Šīs vietnes redz pieprasījumu un IP adresi.']],
    ['h2', 'Konti'],
    ['p', 'Pieslēgšanās ar Google pašlaik nav ieslēgta. DRYRAY paroles nesaņem.'],
    ['h2', 'Nodarbības dalībnieku dati'],
    ['p', 'Par tiem atbild vadītājs vai viņa organizācija: ko prasīt, informēt dalībniekus (bērniem vecākus), labot un dzēst pēc pieprasījuma.'],
    ['h2', 'Saziņa'],
    ['p', `Jautājumi par datiem: ${EMAIL}`]
  ],
  en: [
    ['note', 'Draft for review: not yet legally checked.'],
    ['p', 'DRYRAY uses no cookies, analytics or advertising and keeps none of your data on a server of its own.'],
    ['h2', 'Camera picture'],
    ['p', 'The picture is processed in the browser and is not recorded. When a phone is connected to a computer as a camera, the picture travels from the phone to the computer over an encrypted direct connection.'],
    ['h2', 'What is stored in this browser'],
    ['table', [['What', 'Why', 'How long'],
      ['Settings, language, camera identifiers', 'So training starts as before', 'Until deleted'],
      ['Session dates, shot points and times, a random device identifier; in lessons also the participant name', 'History and summaries', 'Until deleted'],
      ['Profile nickname (optional) and privacy choices', 'Profile; whether to keep results', 'Until deleted'],
      ['For a leader: participant first and last names, groups, fields the leader asks for, queue and lesson settings', 'Running the lesson', 'Until the leader deletes them; the end of a set period only marks an entry'],
      ['On a participant phone: first and last name, requested fields, lesson code and own series', 'So the phone can reconnect and show results', 'Until the session is ended or the data deleted; series until deleted'],
      ['For a leader: participant numbers, names and points on the results screen', 'Showing places and the queue', 'Until the next lesson or until deleted; with result keeping off, points are not saved'],
      ['Teacher activities', 'So they can be reused', 'Until deleted']]],
    ['p', 'Keeping results can be switched off, and data downloaded or deleted, in [Privacy settings](#/konts-privatums). Clearing the site data in the browser also deletes it.'],
    ['p', 'The results screen on a second monitor or projector shows names, numbers, scores and places to everyone in the room. The leader can hide names or scores.'],
    ['h2', 'What is sent and to whom'],
    ['ul', [
      '**QR sign-up:** first and last name and the fields the leader asks for travel encrypted through a relay to the leader’s computer. The key is only in the QR code or link.',
      '**Connected devices:** once connected, phone and computer exchange data directly. A participant phone receives only its own lesson progress and hits. The devices can see each other’s network address.',
      '**Relay (Google Apps Script):** sees only encrypted messages, writes them to no disk or table and removes them on delivery; undelivered messages expire after 6 hours at most.',
      '**Other sites:** Cloudflare hosts DRYRAY, a Google STUN server helps devices connect, and a locally run app loads OpenCV.js from docs.opencv.org. These sites see the request and the IP address.']],
    ['h2', 'Accounts'],
    ['p', 'Signing in with Google is currently switched off. DRYRAY receives no passwords.'],
    ['h2', 'Lesson participant data'],
    ['p', 'The leader or their organisation is responsible for it: what to ask, informing participants (parents for children), and correcting and deleting on request.'],
    ['h2', 'Contact'],
    ['p', `Questions about data: ${EMAIL}`]
  ]
};
