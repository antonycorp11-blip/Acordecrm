// Servidor online da Accord Land (Cloudflare Worker + Durable Object com WebSocket Hibernation).
// Só repassa mensagens entre os jogadores: não guarda dados de aluno.
// Eventos de posição/combate vão apenas para quem está na mesma cena (cidade, sala ou land);
// os demais (convite de grupo, sair, derrota...) vão para todos.

const POR_CENA = new Set(['pos', 'fx', 'hit', 'boss', 'bossHit', 'bossMorto', 'chat']);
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
    if (m.event === 'presenca?') { this.ultimaPresenca = 0; this.enviarPresenca(); return; }
    const p = m.payload || {};
    const at = ws.deserializeAttachment() || {};
    let mudou = false;
    if (p.id && typeof p.id === 'string' && at.id !== p.id && (m.event === 'pos' || m.event === 'ola')) { at.id = p.id; mudou = true; }
    let mudouCena = false;
    if (m.event === 'pos' && typeof p.cena === 'string' && at.cena !== p.cena) { at.cena = p.cena; mudou = true; mudouCena = true; }
    if (m.event === 'pos' && typeof p.nome === 'string' && at.nome !== p.nome) { at.nome = p.nome.slice(0, 40); mudou = true; mudouCena = true; }
    if (m.event === 'pos') { at.x = Math.round(Number(p.x) || 0); at.y = Math.round(Number(p.y) || 0); mudou = true; }
    if (mudou) ws.serializeAttachment(at);
    if (mudouCena) this.enviarPresenca();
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

  // Lista de todos os jogadores online (nome, cena e posição aproximada) para o minimapa e o menu.
  // Enviada quando alguém entra/sai/troca de cena e a cada ~2s (no máximo).
  enviarPresenca(excluir) {
    const agora = Date.now();
    if (this.ultimaPresenca && agora - this.ultimaPresenca < 400) { this.presencaPendente = true; return; }
    this.ultimaPresenca = agora;
    const lista = [];
    for (const s of this.state.getWebSockets()) {
      if (s === excluir) continue;
      const a = s.deserializeAttachment();
      if (a && a.id) lista.push({ id: a.id, nome: a.nome || 'Músico', cena: a.cena || 'vila', x: a.x || 0, y: a.y || 0 });
    }
    const msg = JSON.stringify({ event: 'presenca', payload: { lista } });
    for (const s of this.state.getWebSockets()) { if (s !== excluir) { try { s.send(msg); } catch { /* */ } } }
  }

  avisarSaida(ws) {
    const at = ws.deserializeAttachment();
    if (!at || !at.id) return;
    const msg = JSON.stringify({ event: 'sai', payload: { id: at.id } });
    for (const outro of this.state.getWebSockets()) {
      if (outro === ws) continue;
      try { outro.send(msg); } catch { /* */ }
    }
    this.ultimaPresenca = 0;
    this.enviarPresenca(ws);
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
