// Ceļveža saturs. Ceļvedis tikai atver sadaļas un izceļ elementus: tas neko nenospiež un neko neieraksta
// rezultātos vai nodarbībās.

// Soļi tēmā „Pirmā iepazīšanās”: [id, adrese, izceļamais elements]. `id` ir progresa atslēga, to nemaina.
// Teksti ir i18n.js: tour.s.<id> (nosaukums) un tour.s.<id>Text; vadītājam var būt <id>Lead variants.
export const firstSteps = (lead) => [
  ['home', '', lead ? '#homeInstr' : '#homeSolo'],
  ['start', '', lead ? '#homeInstr .hex--go' : '#trainBtn'],
  ['exercises', 'vingrinajumi', '#exFilter'],
  ['results', lead ? 'rezultati' : 'progress', '#infoBody'],
  ['menu', '', '#menuBtn']
].map(([id, route, target]) => ({ id, route, target, key: lead && (id === 'start' || id === 'results') ? `${id}Lead` : id }));

// Pārējās tēmas: [id, adrese individuāli, adrese vadītājam]. Soļi tām vēl tiks uzbūvēti; null adresi nerāda.
export const LATER_TOPICS = [
  ['solo', 'vingrinajumi', 'vingrinajumi'],
  ['leader', 'nodarbiba', 'nodarbiba'],
  ['studio', 'studio', 'studio'],
  ['equipment', 'aprikojums', 'aprikojums'],
  ['results', 'progress', 'rezultati'],
  ['problems', 'atbalsts', 'atbalsts']
];
