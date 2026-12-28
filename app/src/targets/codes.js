// Mērķu stūru kodu komplekti (DICT_4X4_250), vienīgais saraksts drukai un uztveršanai.
// 1.–4. komplekts ir TARGET_CONFIG.targets (jau izdrukātās lapas nemainās). 5.–48. ņem brīvos ID
// pēc kārtas, izlaižot 0 un 10, 20, …, 200 (pirmie četri komplekti un vadības lapa), secībā TL, TR, BR, BL.
import { TARGET_CONFIG } from '../config.js';

export const MAX_SETS = 48;
export const CONTROL_IDS = { topLeft: 170, topRight: 180, bottomRight: 190, bottomLeft: 200 };

const SETS = TARGET_CONFIG.targets.map((x) => x.ids);
for (let id = 1; SETS.length < MAX_SETS;) {
  const four = [];
  for (; four.length < 4; id++) if (id % 10 || id > 200) four.push(id);
  SETS.push({ topLeft: four[0], topRight: four[1], bottomRight: four[2], bottomLeft: four[3] });
}

// n: komplekta numurs 1–MAX_SETS.
export const targetSet = (n) => SETS[n - 1];
