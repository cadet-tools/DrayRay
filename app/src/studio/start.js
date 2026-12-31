// Studio pogas „Sākt” savienojums ar treniņu: palaiž app.js, Studio to tikai izsauc.
let run = () => {};
export const onStartMix = (fn) => { run = fn; };
export const startMix = (scenario) => run(scenario);
