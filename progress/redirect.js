// Testa vidē adrese #/izstrades-progress-un-plans atver atsevišķo progresa lapu (progress/).
const go = () => { if (location.hash === '#/izstrades-progress-un-plans') location.replace('progress/'); };
addEventListener('hashchange', go);
go();
