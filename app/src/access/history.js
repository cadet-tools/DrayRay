// Kam pieder vēsture šajā pārlūkā un vai to drīkst glabāt. Noteikumus ieliek gate.js; bez tiem (izstrādē un
// publiskajā vidē bez licences kontroles) viss ir kā agrāk: viena kopīga vēsture.
let rule = { owner: () => undefined, keep: () => true };
export const setHistoryRule = (next) => { rule = next; };
// undefined: konti netiek šķirti; null: neviens nav zināms (rāda tikai dalībnieka nodarbību ierakstus).
export const historyOwner = () => rule.owner();
export const historyKept = () => rule.keep();
// Dalībnieka telefona ierakstam (self) konta nav un licenci neprasa.
export const ownRecord = (r, owner = historyOwner()) => owner === undefined || (r.owner ? r.owner === owner : !!r.self || owner !== null);
