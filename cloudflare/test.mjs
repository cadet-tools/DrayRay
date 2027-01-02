// Testa vides serveris: programma aiz piekļuves frāzes un tā pati aprobācijas glabātuve, ko lieto CONTROL.
// Publiskajā vidē šī faila nav. Aprobācijas datus šeit lasa un raksta tikai īpašnieks (control/aprobacija.mjs).
import gate, { LoginGate } from './worker.mjs';
import { aprobacija } from '../control/aprobacija.mjs';

export { LoginGate };
export default {
    fetch(request, env) {
        const assets = { fetch: (r) => { const url = new URL(r.url); return /^\/aprobacija\/(es|ieeja|iziet|viss|dati|defekti|attels)$/.test(url.pathname) ? aprobacija(r, env, url, { private: true }) : env.ASSETS.fetch(r); } };
        return gate.fetch(request, { TEST_PHRASE: env.TEST_PHRASE, GATE: env.GATE, ASSETS: assets });
    }
};
