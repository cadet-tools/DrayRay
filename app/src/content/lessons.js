// Pamatkursa nodarbību teksti. MELNRAKSTS, līdz īpašnieks apstiprina (docs/uzdevumi/08_izaicinajumi_kurss.md).
// Pamats ir jau apstiprinātā Apmācība (course.*): tie paši drošības likumi un šaušanas pamati, īsāk.
export const DRAFT = true;

export default {
  safety: {
    lv: [
      ['title', 'Drošība'],
      ['goal', 'Zināsi četrus drošības likumus un ievērosi tos arī ar treniņu lāzeru.'],
      ['points', ['Vienmēr izturies pret ieroci tā, kā tas būtu pielādēts.', 'Nekad nevērs to pret cilvēkiem un dzīvniekiem.', 'Pirkstu uz mēlītes liec tikai tad, kad veic šāvienu.', 'Šauj tikai pa skaidri redzamu mērķi, kad priekšā nav šķēršļu.', 'Lāzeru nevērs acīs un atstarojošās virsmās.']],
      ['checks', ['Pārbaudīju, ka ierocis nav pielādēts un munīcijas telpā nav.', 'Mērķa virzienā nav cilvēku, dzīvnieku, spoguļu un stiklu.', 'Varu nosaukt visus četrus likumus.']]
    ],
    en: [
      ['title', 'Safety'],
      ['goal', 'You will know the four safety laws and follow them with a training laser too.'],
      ['points', ['Always treat a weapon as if it were loaded.', 'Never point it at people or animals.', 'Put your finger on the trigger only when you fire.', 'Fire only at a clearly visible target with nothing in the way.', 'Never point the laser at eyes or reflective surfaces.']],
      ['checks', ['I checked that the weapon is unloaded and there is no ammunition in the room.', 'There are no people, animals, mirrors or glass towards the target.', 'I can name all four laws.']]
    ]
  },
  stance: {
    lv: [
      ['title', 'Stāja'],
      ['goal', 'Atradīsi stabilu stāju, kurā ierocis kustas pēc iespējas mazāk.'],
      ['points', ['Izvēlies stāju: stāvus, no ceļa vai guļus.', 'Balsties uz kauliem, nevis muskuļiem.', 'Ķermenis nav sasprindzināts, un ierocis pats vērsts pret mērķi.', 'Visus piecus šāvienus izdari vienā stājā.']],
      ['checks', ['Stāju varu mierīgi noturēt visu sēriju.', 'Aizveru acis, atveru, un ierocis joprojām ir vērsts pret mērķi.', 'Pleci un kakls ir atslābināti.']]
    ],
    en: [
      ['title', 'Stance'],
      ['goal', 'You will find a stable stance in which the weapon moves as little as possible.'],
      ['points', ['Choose a stance: standing, kneeling or prone.', 'Rest on your bones, not your muscles.', 'The body is not tense and the weapon points at the target by itself.', 'Fire all five shots from the same stance.']],
      ['checks', ['I can hold the stance calmly for the whole series.', 'I close my eyes, open them, and the weapon still points at the target.', 'My shoulders and neck are relaxed.']]
    ]
  },
  grip: {
    lv: [
      ['title', 'Satvēriens'],
      ['goal', 'Turēsi ieroci katru reizi vienādi un bez liekas piepūles.'],
      ['points', ['Šaušanas roka tur rokturi vienmērīgi.', 'Rādītājpirksts kustas atsevišķi no pārējās plaukstas.', 'Atbalsta roka tur mierīgi, bez liekas piepūles.', 'Ja ierocim ir laide, tā ir cieši plecā, katru reizi tajā pašā vietā.']],
      ['checks', ['Paņemu ieroci trīs reizes, un satvēriens katru reizi ir tāds pats.', 'Rokas netrīc no pārāk cieša tvēriena.', 'Kustinu tikai rādītājpirkstu, un ierocis nekustas.']]
    ],
    en: [
      ['title', 'Grip'],
      ['goal', 'You will hold the weapon the same way every time and without extra force.'],
      ['points', ['The firing hand holds the grip evenly.', 'The trigger finger moves separately from the rest of the hand.', 'The support hand holds calmly, without extra force.', 'If the weapon has a stock, it sits firmly in the shoulder, in the same place every time.']],
      ['checks', ['I pick up the weapon three times and the grip is the same each time.', 'My hands do not shake from gripping too hard.', 'I move only the trigger finger and the weapon stays still.']]
    ]
  },
  aim: {
    lv: [
      ['title', 'Tēmēšana'],
      ['goal', 'Skatīsies uz graudu un šausi ciešu trāpījumu grupu.'],
      ['points', ['Redzi fokusē uz graudu; mērķis un mērķeklis ir izplūduši.', 'Grauda augšu novieto mērķa melnā laukuma centrā.', 'Tēmē ar dominējošo aci.', 'Šeit svarīgi, lai trāpījumi ir tuvu cits citam, nevis punkti.']],
      ['checks', ['Zinu, kura ir mana dominējošā acs.', 'Šāviena brīdī skaidri redzu graudu.', 'Visus piecus šāvienus tēmēju vienā un tajā pašā punktā.']]
    ],
    en: [
      ['title', 'Aiming'],
      ['goal', 'You will look at the front sight and fire a tight group.'],
      ['points', ['Focus on the front sight; the target and the rear sight are blurred.', 'Place the top of the front sight at the centre of the black area.', 'Aim with your dominant eye.', 'What matters here is that the hits are close together, not the points.']],
      ['checks', ['I know which is my dominant eye.', 'I see the front sight clearly at the moment of the shot.', 'I aim all five shots at the same point.']]
    ]
  },
  breath: {
    lv: [
      ['title', 'Elpošana'],
      ['goal', 'Šausi dabiskajā elpošanas pauzē.'],
      ['points', ['Izelpo ērti, ne līdz galam.', 'Pēc izelpas ir dabiska pauze, apmēram 1–2 sekundes: šauj tajā.', 'Ja nepagūsti, ieelpo un šauj nākamajā pauzē.', 'Elpu ilgi neaizturi.']],
      ['checks', ['Jūtu, kad sākas elpošanas pauze.', 'Katru šāvienu izdaru pauzē, ne ieelpā.', 'Starp šāvieniem mierīgi ieelpoju un izelpoju.']]
    ],
    en: [
      ['title', 'Breathing'],
      ['goal', 'You will fire in the natural breathing pause.'],
      ['points', ['Breathe out comfortably, not fully.', 'After breathing out there is a natural pause of about 1–2 seconds: fire then.', 'If you run out of time, breathe in and fire in the next pause.', 'Do not hold your breath for long.']],
      ['checks', ['I can feel when the breathing pause starts.', 'I fire every shot in the pause, not while breathing in.', 'I breathe in and out calmly between shots.']]
    ]
  },
  trigger: {
    lv: [
      ['title', 'Mēlīte'],
      ['goal', 'Nospiedīsi mēlīti lēni un vienmērīgi, neizkustinot ieroci.'],
      ['points', ['Mēlīti spied ar pirksta gala vidu, taisni atpakaļ.', 'Vispirms izspied brīvgājienu, tad spied lēni un vienmērīgi.', 'Negaidi šāvienu un nespied strauji.', 'Izšauj divas sērijas pa pieciem šāvieniem un salīdzini tās.']],
      ['checks', ['Pirksts ir uz mēlītes ar gala vidu.', 'Pēc šāviena grauds paliek savā vietā.', 'Mēlīti atlaidu tikai līdz otrā posma sākumam.']]
    ],
    en: [
      ['title', 'Trigger'],
      ['goal', 'You will press the trigger slowly and evenly without moving the weapon.'],
      ['points', ['Press with the middle of the fingertip, straight back.', 'Take up the slack first, then press slowly and evenly.', 'Do not wait for the shot and do not press abruptly.', 'Fire two series of five shots and compare them.']],
      ['checks', ['The middle of my fingertip is on the trigger.', 'The front sight stays in place after the shot.', 'I release the trigger only to the start of the second stage.']]
    ]
  },
  series: {
    lv: [
      ['title', 'Sērija'],
      ['goal', 'Izšausi piecus šāvienus noteiktā laikā, nezaudējot pareizo tehniku.'],
      ['points', ['Laiks ir 15 sekundes pieciem šāvieniem: apmēram trīs sekundes katram.', 'Nākamo šāvienu izdari tikai tad, kad ierocis atgriezies izejas stāvoklī.', 'Saglabā to pašu stāju, satvērienu un tēmēšanas punktu.', 'Pēc sērijas apskati trāpījumus: to izvietojums rāda iespējamos kļūdu iemeslus.']],
      ['checks', ['Šauju vienmērīgā ritmā, ne steigā.', 'Pirms katra šāviena atkal redzu graudu.', 'Zinu, ko mani trāpījumi stāsta par kļūdām.']]
    ],
    en: [
      ['title', 'Series'],
      ['goal', 'You will fire five shots within a set time without losing good technique.'],
      ['points', ['You have 15 seconds for five shots: about three seconds each.', 'Fire the next shot only when the weapon is back in its starting position.', 'Keep the same stance, grip and aiming point.', 'After the series look at the hits: their pattern shows likely causes of errors.']],
      ['checks', ['I shoot at an even rhythm, not in a hurry.', 'I see the front sight again before every shot.', 'I know what my hits say about my errors.']]
    ]
  },
  test: {
    lv: [
      ['title', 'Ieskaite'],
      ['goal', 'Desmit šāvienos parādīsi visu, ko iemācījies.'],
      ['points', ['Desmit šāvieni savā tempā, bez laika ierobežojuma.', 'Atkārto secību: stāja, satvēriens, tēmēšana, elpošana, mēlīte.', 'Neskaties punktus pēc katra šāviena; domā par nākamo.']],
      ['checks', ['Iepriekšējo nodarbību paškontroles punktus varu izpildīt bez atgādinājuma.', 'Mērķis un kamera ir gatavi, un neviens mani netraucēs.']]
    ],
    en: [
      ['title', 'Test'],
      ['goal', 'In ten shots you will show everything you have learned.'],
      ['points', ['Ten shots at your own pace, with no time limit.', 'Repeat the sequence: stance, grip, aiming, breathing, trigger.', 'Do not check the points after every shot; think about the next one.']],
      ['checks', ['I can meet the self-check points of the earlier lessons without a reminder.', 'The target and camera are ready and nobody will disturb me.']]
    ]
  }
};
