// Servera ieeja Cloudflare: publiskais API un atsevišķs ADMIN ieejas punkts. „AdminEntry” no interneta nav sasniedzams,
// to sauc tikai Worker dryray-admin-test caur servisa saiti (cloudflare/wrangler.admin.json).
import { WorkerEntrypoint } from 'cloudflare:workers';
import { handle } from './worker.mjs';

export default { fetch: (request, env) => handle(request, { ...env, ADMIN_CHANNEL: false }) };

export class AdminEntry extends WorkerEntrypoint {
  fetch(request) { return handle(request, { ...this.env, ADMIN_CHANNEL: true }); }
}
