// Servidor online da Accord Land (Cloudflare Worker + Durable Object com WebSocket Hibernation).
// Só repassa mensagens entre os jogadores: não guarda dados de aluno.
// Eventos de posição/combate vão apenas para quem está na mesma cena (cidade, sala ou land);
// os demais (convite de grupo, sair, derrota...) vão para todos.

const POR_CENA = new Set(['pos', 'fx', 'hit', 'boss', 'bossHit', 'bossMorto']);
const ORIGENS_OK = /^(https:\/\/acordecrm\.vercel\.app|https:\/\/[a-z0-9-]+\.vercel\.app|http:\/\/localhost(:\d+)?|http:\/\/127\.0\.0\.1(:\d+)?|http:\/\/192\.168\.\d+\.\d+(:\d+)?)$/;

export class SalaJogo {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Accord Land online', { status: 200 });
    const par = new WebSocketPair();
    const [cliente, servidor] = Object.values(par);
    this.state.acceptWebSocket(servidor);
    servidor.serializeAttachment({ id: null, cena: null });
    return new Response(null, { status: 101, webSocket: cliente });
  }

  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 6000) return;
    let m;
    try { m = JSON.parse(msg); } catch { return; }
    if (!m || typeof m.event !== 'string') return;
    if (m.event === 'ping') { try { ws.send('{"event":"pong"}'); } catch { /* */ } return; }
    const p = m.payload || {};
    const at = ws.deserializeAttachment() || {};
    let mudou = false;
    if (p.id && typeof p.id === 'string' && at.id !== p.id && (m.event === 'pos' || m.event === 'ola')) { at.id = p.id; mudou = true; }
    if (m.event === 'pos' && typeof p.cena === 'string' && at.cena !== p.cena) { at.cena = p.cena; mudou = true; }
    if (mudou) ws.serializeAttachment(at);
    if (m.event === 'ola') return;
    const cena = typeof p.cena === 'string' ? p.cena : at.cena;
    const filtrar = POR_CENA.has(m.event) && cena;
    for (const outro of this.state.getWebSockets()) {
      if (outro === ws) continue;
      if (filtrar) {
        const oa = outro.deserializeAttachment();
        if (oa && oa.cena && oa.cena !== cena) continue;
      }
      try { outro.send(msg); } catch { /* conexão caiu */ }
    }
  }

  avisarSaida(ws) {
    const at = ws.deserializeAttachment();
    if (!at || !at.id) return;
    const msg = JSON.stringify({ event: 'sai', payload: { id: at.id } });
    for (const outro of this.state.getWebSockets()) {
      if (outro === ws) continue;
      try { outro.send(msg); } catch { /* */ }
    }
  }

  webSocketClose(ws, code) {
    this.avisarSaida(ws);
    try { ws.close(code === 1005 ? 1000 : code, 'tchau'); } catch { /* */ }
  }

  webSocketError(ws) {
    this.avisarSaida(ws);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/ws') {
      const origem = request.headers.get('Origin') || '';
      if (origem && !ORIGENS_OK.test(origem)) return new Response('origem não permitida', { status: 403 });
      const id = env.SALA.idFromName('accordland');
      return env.SALA.get(id).fetch(request);
    }
    return new Response('Accord Land online ✔', { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  },
};
