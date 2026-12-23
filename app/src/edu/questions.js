// Sagatavotie jautājumi uzdevumam „Atbilžu lauki”: trīs līmeņi, katrs teksts [latviski, angliski].
// Pirmā atbilde ir pareizā; ekrānā atbildes sajauc. Skaitļus, kas abās valodās vienādi, raksta vienreiz.
const q = (ask, answers, why) => ({ ask, answers, why });

export const QUESTIONS = {
  1: [
    q(['Cik ir 7 × 8?', 'What is 7 × 8?'], ['56', '54', '63', '48'], ['7 × 8 = 56', '7 × 8 = 56']),
    q(['Cik minūšu ir 2 stundās?', 'How many minutes are in 2 hours?'], ['120', '100', '60', '200'], ['Vienā stundā ir 60 minūtes, 2 × 60 = 120.', 'One hour has 60 minutes, 2 × 60 = 120.']),
    q(['Kura ir Latvijas galvaspilsēta?', 'What is the capital of Latvia?'], [['Rīga', 'Riga'], 'Daugavpils', ['Liepāja', 'Liepaja'], 'Jelgava'], ['Latvijas galvaspilsēta ir Rīga.', 'The capital of Latvia is Riga.']),
    q(['Cik malu ir sešstūrim?', 'How many sides does a hexagon have?'], ['6', '5', '7', '8'], ['Sešstūrim ir 6 stūri un 6 malas.', 'A hexagon has 6 corners and 6 sides.']),
    q(['Kurš skaitlis ir pāra skaitlis?', 'Which number is even?'], ['48', '37', '51', '99'], ['48 dalās ar 2 bez atlikuma.', '48 can be divided by 2 without a remainder.']),
    q(['Kas augam vajadzīgs fotosintēzei?', 'What does a plant need for photosynthesis?'], [['Gaisma', 'Light'], ['Tumsa', 'Darkness'], ['Sāls', 'Salt'], ['Troksnis', 'Noise']], ['Augs gaismā no ūdens un ogļskābās gāzes veido sev barību.', 'In light, a plant makes its food from water and carbon dioxide.']),
    q(['Cik ir puse no 90?', 'What is half of 90?'], ['45', '40', '50', '35'], ['90 : 2 = 45', '90 ÷ 2 = 45']),
    q(['Cik centimetru ir 3 metros?', 'How many centimetres are in 3 metres?'], ['300', '30', '3000', '13'], ['Vienā metrā ir 100 cm, 3 × 100 = 300.', 'One metre has 100 cm, 3 × 100 = 300.']),
    q(['Kura planēta ir vistuvāk Saulei?', 'Which planet is closest to the Sun?'], [['Merkurs', 'Mercury'], ['Venera', 'Venus'], ['Zeme', 'Earth'], ['Marss', 'Mars']], ['Secība no Saules: Merkurs, Venera, Zeme, Marss.', 'The order from the Sun: Mercury, Venus, Earth, Mars.']),
    q(['Kādā temperatūrā parasti sasalst tīrs ūdens?', 'At what temperature does pure water normally freeze?'], ['0 °C', '10 °C', '100 °C', '−10 °C'], ['Ūdens sasalst 0 °C un vārās 100 °C temperatūrā.', 'Water freezes at 0 °C and boils at 100 °C.']),
    q(['Cik ir 100 − 36?', 'What is 100 − 36?'], ['64', '74', '66', '54'], ['100 − 36 = 64', '100 − 36 = 64']),
    q(['Kurš no šiem ir upes nosaukums?', 'Which of these is the name of a river?'], ['Gauja', ['Burtnieks', 'Burtnieks'], ['Gaiziņkalns', 'Gaizinkalns'], 'Kolka'], ['Gauja ir upe, Burtnieks ir ezers, Gaiziņkalns ir kalns.', 'Gauja is a river, Burtnieks is a lake, Gaizinkalns is a hill.'])
  ],
  2: [
    q(['Cik ir 3/4 no 20?', 'What is 3/4 of 20?'], ['15', '12', '5', '16'], ['20 : 4 = 5 un 5 × 3 = 15', '20 ÷ 4 = 5 and 5 × 3 = 15']),
    q(['Cik ir −3 + 8?', 'What is −3 + 8?'], ['5', '−5', '11', '−11'], ['No −3 pa skaitļu asi 8 soļi pa labi ir 5.', 'From −3, 8 steps to the right on the number line is 5.']),
    q(['Cik ir 25% no 80?', 'What is 25% of 80?'], ['20', '25', '40', '16'], ['25% ir ceturtdaļa, 80 : 4 = 20.', '25% is one quarter, 80 ÷ 4 = 20.']),
    q(['Taisnstūra malas ir 6 cm un 4 cm. Kāds ir laukums?', 'The sides of a rectangle are 6 cm and 4 cm. What is its area?'], ['24 cm²', '20 cm²', '10 cm²', '12 cm²'], ['Laukums ir 6 × 4 = 24 cm²; 20 cm ir perimetrs.', 'The area is 6 × 4 = 24 cm²; 20 cm is the perimeter.']),
    q(['Cik liela ir trijstūra leņķu summa?', 'What is the sum of the angles of a triangle?'], ['180°', '90°', '270°', '360°'], ['Jebkura trijstūra leņķu summa ir 180°.', 'The angles of any triangle add up to 180°.']),
    q(['Kuru gāzi augi uzņem fotosintēzei?', 'Which gas do plants take in for photosynthesis?'], [['Ogļskābo gāzi', 'Carbon dioxide'], ['Slāpekli', 'Nitrogen'], ['Hēliju', 'Helium'], ['Ūdeņradi', 'Hydrogen']], ['Augi uzņem ogļskābo gāzi un izdala skābekli.', 'Plants take in carbon dioxide and release oxygen.']),
    q(['Kāds ir skaitļu 4, 6 un 11 vidējais?', 'What is the mean of 4, 6 and 11?'], ['7', '6', '8', '21'], ['(4 + 6 + 11) : 3 = 7', '(4 + 6 + 11) ÷ 3 = 7']),
    q(['Kurš no šiem ir pirmskaitlis?', 'Which of these is a prime number?'], ['29', '21', '27', '33'], ['29 dalās tikai ar 1 un 29. Pārējie dalās ar 3.', '29 can be divided only by 1 and 29. The others can be divided by 3.']),
    q(['Auto 2 stundās nobrauc 150 km. Kāds ir vidējais ātrums?', 'A car travels 150 km in 2 hours. What is its average speed?'], ['75 km/h', '300 km/h', '150 km/h', '50 km/h'], ['150 : 2 = 75 km/h', '150 ÷ 2 = 75 km/h']),
    q(['Kurš orgāns sūknē asinis?', 'Which organ pumps blood?'], [['Sirds', 'Heart'], ['Plaušas', 'Lungs'], ['Aknas', 'Liver'], ['Nieres', 'Kidneys']], ['Sirds sūknē asinis pa visu ķermeni.', 'The heart pumps blood around the whole body.']),
    q(['Kurš ir lielākais okeāns?', 'Which is the largest ocean?'], [['Klusais', 'Pacific'], ['Atlantijas', 'Atlantic'], ['Indijas', 'Indian'], ['Ziemeļu Ledus', 'Arctic']], ['Klusais okeāns ir lielākais un dziļākais.', 'The Pacific is the largest and deepest ocean.']),
    q(['Cik ir 2⁵?', 'What is 2⁵?'], ['32', '10', '25', '16'], ['2 × 2 × 2 × 2 × 2 = 32', '2 × 2 × 2 × 2 × 2 = 32'])
  ],
  3: [
    q(['Atrisini: 3x − 5 = 16', 'Solve: 3x − 5 = 16'], ['x = 7', 'x = 5', 'x = 21', 'x = 8'], ['3x = 21, tātad x = 7.', '3x = 21, so x = 7.']),
    q(['Taisnleņķa trijstūra katetes ir 6 un 8. Cik gara ir hipotenūza?', 'The legs of a right triangle are 6 and 8. How long is the hypotenuse?'], ['10', '14', '12', '48'], ['6² + 8² = 100, un √100 = 10.', '6² + 8² = 100, and √100 = 10.']),
    q(['Kurā y vērtībā taisne y = 2x + 3 krusto y asi?', 'At which y value does the line y = 2x + 3 cross the y-axis?'], ['3', '2', '−3', '0'], ['Uz y ass x = 0, tāpēc y = 3.', 'On the y-axis x = 0, so y = 3.']),
    q(['Met spēļu kauliņu. Kāda ir varbūtība iegūt pāra skaitli?', 'You roll a die. What is the probability of an even number?'], ['1/2', '1/3', '1/6', '2/3'], ['Der 2, 4 un 6: trīs no sešiem.', '2, 4 and 6 fit: three out of six.']),
    q(['Kura elementa simbols ir Na?', 'Which element has the symbol Na?'], [['Nātrijs', 'Sodium'], ['Slāpeklis', 'Nitrogen'], ['Neons', 'Neon'], ['Niķelis', 'Nickel']], ['Na ir nātrijs, N ir slāpeklis, Ne ir neons, Ni ir niķelis.', 'Na is sodium, N is nitrogen, Ne is neon, Ni is nickel.']),
    q(['Strāva ir 2 A, pretestība 6 Ω. Cik liels ir spriegums?', 'The current is 2 A and the resistance 6 Ω. What is the voltage?'], ['12 V', '3 V', '8 V', '4 V'], ['U = I × R = 2 × 6 = 12 V', 'V = I × R = 2 × 6 = 12 V']),
    q(['Prece maksā 50 €. Cena samazināta par 20%. Kāda ir jaunā cena?', 'An item costs €50. The price is cut by 20%. What is the new price?'], [['40 €', '€40'], ['30 €', '€30'], ['45 €', '€45'], ['48 €', '€48']], ['20% no 50 ir 10, un 50 − 10 = 40.', '20% of 50 is 10, and 50 − 10 = 40.']),
    q(['Kur dzīvnieka šūnā ir lielākā daļa DNS?', 'Where is most of the DNA in an animal cell?'], [['Kodolā', 'In the nucleus'], ['Šūnas membrānā', 'In the cell membrane'], ['Citoplazmā', 'In the cytoplasm'], ['Ribosomās', 'In the ribosomes']], ['Lielākā daļa DNS ir kodolā, neliela daļa mitohondrijos.', 'Most DNA is in the nucleus, a small part is in the mitochondria.']),
    q(['Cik ir √144?', 'What is √144?'], ['12', '14', '72', '11'], ['12 × 12 = 144', '12 × 12 = 144']),
    q(['Ķermeņa masa ir 200 g, tilpums 100 cm³. Kāds ir blīvums?', 'A body has a mass of 200 g and a volume of 100 cm³. What is its density?'], ['2 g/cm³', ['0,5 g/cm³', '0.5 g/cm³'], '100 g/cm³', '300 g/cm³'], ['Blīvums ir masa dalīta ar tilpumu: 200 : 100 = 2 g/cm³.', 'Density is mass divided by volume: 200 ÷ 100 = 2 g/cm³.']),
    q(['Ar kuru formulu aprēķina riņķa līnijas garumu?', 'Which formula gives the circumference of a circle?'], ['2πr', 'πr²', 'πr', '4πr²'], ['Riņķa līnijas garums ir 2πr, riņķa laukums ir πr².', 'The circumference is 2πr, the area of the circle is πr².']),
    q(['Cik ir 10⁻²?', 'What is 10⁻²?'], [['0,01', '0.01'], '−100', ['0,1', '0.1'], '−20'], ['10⁻² = 1/10² = 1/100', '10⁻² = 1/10² = 1/100'])
  ]
};

export const OWN_MAX = 20000;

// Skolotāja jautājumi: katrā rindā „jautājums; pareizā; nepareizā; [nepareizā; nepareizā]”.
// Atdala ar semikolu vai tabulatoru, tāpēc var iekopēt arī no Excel.
export function parseOwn(text, max = OWN_MAX) {
  const items = [], badLines = [];
  String(text || '').slice(0, max).split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const parts = line.split(line.includes('\t') ? '\t' : ';').map((s) => s.trim());
    while (parts.length && !parts.at(-1)) parts.pop();
    const [ask, ...answers] = parts;
    const valid = ask && answers.length >= 2 && answers.length <= 4 && answers.every(Boolean) && new Set(answers).size === answers.length;
    if (valid) items.push({ ask, answers, why: '' }); else badLines.push(i + 1);
  });
  return { items, badLines };
}
