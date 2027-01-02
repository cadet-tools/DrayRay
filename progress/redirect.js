// Testa vidē vecā adrese #/izstrades-progress-un-plans atver DRYRAY CONTROL (Jāņa lēmums 28.12.2026.).
const go = () => { if (location.hash === '#/izstrades-progress-un-plans') top.location.replace('https://dryray-control.cadet-latvia.workers.dev/#progress'); };
addEventListener('hashchange', go);
go();
