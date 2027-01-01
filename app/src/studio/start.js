// Studio pogu savienojums ar treniņu un sagatavošanu: darbu dara app.js, Studio to tikai izsauc.
// open(scenārijs, { mode: 'solo' | 'leader', trial }): trial — izmēģināšana, rezultātu nesaglabā.
let run = () => {}, session = () => null, role = () => 'solo';
export const onOpenScenario = (fn) => { run = fn; };
export const openScenario = (scenario, options) => run(scenario, options);
// Ko Studio drīkst uzzināt par programmu: notiekošā treniņa sesija (vai null) un izvēlētā vide.
export const onStudioContext = (c) => { ({ session, role } = c); };
export const currentSession = () => session();
export const currentRole = () => role();
