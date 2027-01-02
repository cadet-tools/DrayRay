// Vingrinājuma vērtība ekrānam pēc tā mēra (flow/progress.js): punkti, milimetri vai sekundes.
import { num, t } from '../i18n.js';

const KEY = { points: 'prog.points', mm: 'prog.mm', seconds: 'prog.seconds' };
export const valueText = (measure, v) => t(KEY[measure], { n: num(v, measure === 'seconds' ? 2 : 0) });
