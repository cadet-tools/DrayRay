// DRYRAY CONTROL: privāts projekta vadības panelis, atsevišķs no programmas (control/README.md).
// Piekļuves frāze ir tā pati un tās pārbaude tā pati, kas testa videi; panelis pats ir mape progress/.
import gate, { LoginGate } from '../cloudflare/worker.mjs';
import { aprobacija } from './aprobacija.mjs';

export { LoginGate };
export default {
    async fetch(request, env) {
        const assets = { fetch: (r) => { const url = new URL(r.url); return url.pathname.startsWith('/aprobacija/') ? aprobacija(r, env, url) : env.ASSETS.fetch(r); } };
        const response = await gate.fetch(request, { TEST_PHRASE: env.TEST_PHRASE, GATE: env.GATE, ASSETS: assets });
        // Frāzes lapa nosauc paneli, ne testa vidi.
        if (response.status !== 401 || !(response.headers.get('content-type') || '').startsWith('text/html')) return response;
        const page = (await response.text()).replaceAll('DRYRAY testa vide', 'DRYRAY CONTROL').replace('DRYRAY test site', 'Project control');
        return new Response(page, { status: 401, headers: response.headers });
    }
};
