// Starpnieka klients. Saturs ir teksts/plain JSON, lai pārlūkam nevajag CORS priekšpieprasījumu (Apps Script to neatbalsta).
export class RelayError extends Error {
  constructor(code) { super(`relay: ${code}`); this.code = code; }
}

export function createRelay(url, { fetchImpl = (...a) => fetch(...a), timeoutMs = 15000 } = {}) {
  if (!url) throw new RelayError('not-configured');
  async function call(body) {
    let reply;
    try {
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs)
      });
      reply = await res.json();
    } catch (_) { throw new RelayError('network'); }
    if (!reply?.ok) throw new RelayError(String(reply?.error || 'bad'));
    return reply;
  }
  return {
    create: (room) => call({ a: 'create', room }),
    join: (room) => call({ a: 'join', room }),
    put: (room, to, msg) => call({ a: 'put', room, to, msg }),
    take: async (room, to) => (await call({ a: 'take', room, to })).messages,
    close: (room) => call({ a: 'close', room })
  };
}
