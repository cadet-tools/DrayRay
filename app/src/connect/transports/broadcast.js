// Transports starp viena pārlūka logiem (BroadcastChannel): otrs logs tajā pašā datorā un testi.
// Katram transportam ir tās pašas četras metodes: send(text), onMessage(fn), onOpen(fn), close().
export function broadcastTransport(name) {
  const channel = new BroadcastChannel(`dryray:${name}`);
  return {
    send: (text) => channel.postMessage(text),
    onMessage: (fn) => { channel.onmessage = (e) => fn(e.data); },
    onOpen: () => {}, // vienmēr atvērts
    close: () => channel.close()
  };
}
