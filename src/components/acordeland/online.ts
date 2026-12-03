// Canal online da Accord Land.
// Usa o servidor próprio na Cloudflare (WebSocket, sem limite de mensagens) e, se ele não
// conectar, cai automaticamente para o Supabase Realtime (broadcast). A interface imita a do
// canal do Supabase: on('broadcast', { event }, cb), subscribe(), send({ type, event, payload }).

import { supabase as supaOnline } from '../jogos/ritmo-pro/services/supabaseClient';

export const URL_SERVIDOR_ONLINE = 'wss://accordland-online.antonycorp11.workers.dev/ws';
const NOME_CANAL_SUPABASE = 'accordland-vila';

type Cb = (msg: { payload: any }) => void;

export type CanalOnline = {
  on: (tipo: 'broadcast', filtro: { event: string }, cb: Cb) => CanalOnline;
  subscribe: () => CanalOnline;
  send: (m: { type: 'broadcast'; event: string; payload: any }) => void;
  fechar: () => void;
  modo: () => 'cloudflare' | 'supabase' | 'conectando';
};

export function criarCanalOnline(): CanalOnline {
  const handlers = new Map<string, Cb[]>();
  let ws: WebSocket | null = null;
  let supa: ReturnType<typeof supaOnline.channel> | null = null;
  let modo: 'cloudflare' | 'supabase' | 'conectando' = 'conectando';
  let fechado = false;
  let pingTimer: number | null = null;
  let tentativas = 0;
  const fila: string[] = [];

  const entregar = (event: string, payload: any) => {
    (handlers.get(event) || []).forEach(cb => { try { cb({ payload }); } catch (e) { console.warn('[online]', e); } });
  };

  const usarSupabase = () => {
    if (fechado || supa) return;
    modo = 'supabase';
    supa = supaOnline.channel(NOME_CANAL_SUPABASE, { config: { broadcast: { self: false } } });
    handlers.forEach((_cbs, event) => {
      supa!.on('broadcast', { event }, ({ payload }: { payload: any }) => entregar(event, payload));
    });
    supa.subscribe();
  };

  const conectar = () => {
    if (fechado) return;
    let abriu = false;
    try { ws = new WebSocket(URL_SERVIDOR_ONLINE); } catch { usarSupabase(); return; }
    const desistir = window.setTimeout(() => { if (!abriu) { try { ws?.close(); } catch { /* */ } usarSupabase(); } }, 4000);
    ws.onopen = () => {
      abriu = true; window.clearTimeout(desistir);
      modo = 'cloudflare'; tentativas = 0;
      console.info('[Accord Land] online pela Cloudflare');
      // se tinha caído para o Supabase, volta para a Cloudflare
      if (supa) { try { supaOnline.removeChannel(supa); } catch { /* */ } supa = null; }
      while (fila.length) ws!.send(fila.shift()!);
      if (pingTimer) window.clearInterval(pingTimer);
      pingTimer = window.setInterval(() => { try { ws?.readyState === 1 && ws.send('{"event":"ping"}'); } catch { /* */ } }, 25000);
    };
    ws.onmessage = (e) => {
      try {
        const m = JSON.parse(String(e.data));
        if (m && typeof m.event === 'string' && m.event !== 'pong') entregar(m.event, m.payload);
      } catch { /* ignora */ }
    };
    ws.onclose = () => {
      window.clearTimeout(desistir);
      if (pingTimer) { window.clearInterval(pingTimer); pingTimer = null; }
      if (fechado) return;
      if (!abriu) { usarSupabase(); return; }
      // caiu no meio do jogo: usa o Supabase enquanto tenta reconectar na Cloudflare
      usarSupabase();
      tentativas++;
      window.setTimeout(conectar, Math.min(15000, 1500 * tentativas));
    };
    ws.onerror = () => { /* onclose cuida */ };
  };

  const canal: CanalOnline = {
    on: (_tipo, filtro, cb) => {
      const lista = handlers.get(filtro.event) || [];
      lista.push(cb);
      handlers.set(filtro.event, lista);
      return canal;
    },
    subscribe: () => { conectar(); return canal; },
    send: (m) => {
      const texto = JSON.stringify({ event: m.event, payload: m.payload });
      if (modo === 'cloudflare' && ws && ws.readyState === 1) { ws.send(texto); return; }
      if (supa) { supa.send({ type: 'broadcast', event: m.event, payload: m.payload }); return; }
      if (fila.length < 50) fila.push(texto);
    },
    fechar: () => {
      fechado = true;
      if (pingTimer) window.clearInterval(pingTimer);
      try { ws?.close(1000, 'saiu'); } catch { /* */ }
      if (supa) { try { supaOnline.removeChannel(supa); } catch { /* */ } }
    },
    modo: () => modo,
  };
  return canal;
}
