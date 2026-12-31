// Mērķu stūru kodu komplekti (DICT_4X4_250), vienīgais saraksts drukai un uztveršanai.
// 1.–4. komplekts ir TARGET_CONFIG.targets (jau izdrukātās lapas nemainās). 5.–48. ņem brīvos ID
// pēc kārtas, izlaižot 0 un 10, 20, …, 200 (pirmie četri komplekti un vadības lapa), secībā TL, TR, BR, BL.
import { MAX_POSITIONS, TARGET_CONFIG } from '../config.js';

export const MAX_SETS = 48;
export const CONTROL_IDS = { topLeft: 170, topRight: 180, bottomRight: 190, bottomLeft: 200 };

// Vadības lapas: 0 ir universālā (CONTROL_IDS), 1–8 atsevišķas lapas no 201 (201–204, 205–208, …, 229–232).
export const CONTROL_MAX = 8;
export const controlSet = (k) => {
  if (!k) return CONTROL_IDS;
  const id = 201 + 4 * (k - 1);
  return { topLeft: id, topRight: id + 1, bottomRight: id + 2, bottomLeft: id + 3 };
};

const SETS = TARGET_CONFIG.targets.map((x) => x.ids);
for (let id = 1; SETS.length < MAX_SETS;) {
  const four = [];
  for (; four.length < 4; id++) if (id % 10 || id > 200) four.push(id);
  SETS.push({ topLeft: four[0], topRight: four[1], bottomRight: four[2], bottomLeft: four[3] });
}

// n: komplekta numurs 1–MAX_SETS.
export const targetSet = (n) => SETS[n - 1];
// Lapas veida kods (piektais, apakšā pa vidu): pasaka, kas uz lapas uzzīmēts. Brīvie vārdnīcas kodi ar lielāko
// savstarpējo atšķirību (5 biti). Izdrukātām lapām tie ir uz papīra, tāpēc vērtības nemaina.
export const KIND_IDS = { rings: 0, 'silhouette-rings': 197, 'silhouette-zones': 233, 'silhouette-circles': 235, qualification: 238, hostage: 241, dots: 242, sectors: 247, shapes: 248 };
const KIND_OF = new Map(Object.entries(KIND_IDS).map(([kind, id]) => [id, kind]));
export const kindOf = (id) => KIND_OF.get(id) || '';

// Dalībnieku pozīciju pamatmērķi: pirmie MAX_POSITIONS komplekti (1.–4. kā līdz šim).
export const BASE_TARGETS = SETS.slice(0, MAX_POSITIONS).map((ids) => ({ ids }));
