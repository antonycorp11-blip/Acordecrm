import { useEffect, useRef, useState } from 'react';

import { Icone } from './Icone';
// Minimapa da Accord Land + lista de quem está online (de qualquer lugar).
// Leve: redesenha ~5x por segundo e guarda a miniatura do mapa em cache por cena.

export type JogadorOnline = { id: string; nome: string; cena: string; x: number; y: number };
export type EstadoMiniMapa = {
  cenaId: string;
  mapa: HTMLCanvasElement | null;
  larguraPx: number;
  alturaPx: number;
  eu: { x: number; y: number };
  meuId: string;
  pertos: { id: string; x: number; y: number; grupo: boolean }[]; // posições precisas da mesma cena
  online: JogadorOnline[]; // todos conectados (servidor)
  grupo: string[];
  portais: { x: number; y: number; destino: string }[];
};

const W = 128, H = 84, W_ABERTO = 220, H_ABERTO = 144;

export default function MiniMapa({ obterEstado, nomeCena, onConvidar }: {
  obterEstado: () => EstadoMiniMapa | null;
  nomeCena: (id: string) => string;
  onConvidar?: (id: string, nome: string) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cache = useRef<{ cenaId: string; img: HTMLCanvasElement } | null>(null);
  const [aberto, setAberto] = useState(false);
  const [lista, setLista] = useState<JogadorOnline[]>([]);
  const [meuId, setMeuId] = useState('');

  useEffect(() => {
    const desenhar = () => {
      const cv = ref.current;
      const st = obterEstado();
      if (!cv || !st) return;
      const w = aberto ? W_ABERTO : W, h = aberto ? H_ABERTO : H;
      const c = cv.getContext('2d');
      if (!c) return;
      if (st.mapa && (!cache.current || cache.current.cenaId !== st.cenaId || cache.current.img.width !== w)) {
        const img = document.createElement('canvas');
        img.width = w; img.height = h;
        const ic = img.getContext('2d')!;
        ic.imageSmoothingEnabled = true;
        ic.fillStyle = '#14100d'; ic.fillRect(0, 0, W, H);
        const esc = Math.min(w / st.larguraPx, h / st.alturaPx);
        const dw = st.larguraPx * esc, dh = st.alturaPx * esc;
        ic.drawImage(st.mapa, 0, 0, st.mapa.width, st.mapa.height, (w - dw) / 2, (h - dh) / 2, dw, dh);
        cache.current = { cenaId: st.cenaId, img };
      }
      c.clearRect(0, 0, w, h);
      if (cache.current) c.drawImage(cache.current.img, 0, 0);
      const esc = Math.min(w / st.larguraPx, h / st.alturaPx);
      const ox = (w - st.larguraPx * esc) / 2, oy = (h - st.alturaPx * esc) / 2;
      const ponto = (x: number, y: number, cor: string, r: number) => {
        c.fillStyle = '#000'; c.beginPath(); c.arc(ox + x * esc, oy + y * esc, r + 1, 0, 6.29); c.fill();
        c.fillStyle = cor; c.beginPath(); c.arc(ox + x * esc, oy + y * esc, r, 0, 6.29); c.fill();
      };
      const pulso = 0.5 + 0.5 * Math.sin(Date.now() / 420);
      st.portais.forEach(portal => {
        const x = ox + portal.x * esc, y = oy + portal.y * esc, r = 3 + pulso * 1.2;
        c.globalAlpha = 0.45 + pulso * 0.35;
        c.strokeStyle = '#f0abfc'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r + 1.5, 0, 6.29); c.stroke();
        c.globalAlpha = 1; c.fillStyle = '#a855f7'; c.fillRect(x - 1.5, y - 1.5, 3, 3);
        if (aberto) {
          c.font = 'bold 8px sans-serif'; c.textAlign = 'center'; c.lineWidth = 2.5; c.strokeStyle = '#160d1c';
          c.strokeText(portal.destino, x, y + 11); c.fillStyle = '#f5d0fe'; c.fillText(portal.destino, x, y + 11);
        }
      });
      // outros jogadores da mesma cena: posição precisa (quem está perto) ou a do servidor (longe)
      const desenhados = new Set<string>();
      st.pertos.forEach(o => { desenhados.add(o.id); ponto(o.x, o.y, o.grupo ? '#4ade80' : '#60a5fa', 2.2); });
      st.online.forEach(o => {
        if (o.id === st.meuId || desenhados.has(o.id) || o.cena !== st.cenaId) return;
        ponto(o.x, o.y, st.grupo.includes(o.id) ? '#4ade80' : '#60a5fa', 2.2);
      });
      ponto(st.eu.x, st.eu.y, '#facc15', 2.8);
      setLista(prev => (prev.length === st.online.length && prev.every((p, i) => p.id === st.online[i].id && p.cena === st.online[i].cena) ? prev : st.online));
      setMeuId(st.meuId);
    };
    desenhar();
    const t = window.setInterval(desenhar, 200);
    return () => window.clearInterval(t);
  }, [obterEstado, aberto]);

  const outrosOnline = lista.filter(o => o.id !== meuId);
  const totalOnline = outrosOnline.length + 1;

  return (
    <div className="absolute z-[30] pointer-events-auto select-none" style={{ top: 'max(64px, calc(env(safe-area-inset-top) + 60px))', right: 'max(10px, env(safe-area-inset-right))' }}>
      <button type="button" onClick={() => setAberto(a => !a)} className="block rounded-xl overflow-hidden border-2 border-white/25 bg-black/50 shadow-lg relative" aria-label="Minimapa e jogadores online">
        <canvas ref={ref} width={aberto ? W_ABERTO : W} height={aberto ? H_ABERTO : H} className="block" style={{ width: aberto ? W_ABERTO : W, height: aberto ? H_ABERTO : H }} />
        <span className="absolute left-1 bottom-1 px-1.5 py-0.5 rounded-md bg-black/70 text-[10px] font-black text-[#7CFC9A] flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#7CFC9A]" />{totalOnline} online
        </span>
      </button>
      {aberto && (
        <div className="mt-1.5 w-[220px] max-h-[46vh] overflow-y-auto rounded-xl bg-[#1d120d]/95 border border-white/15 p-2 text-white shadow-xl">
          <p className="text-[11px] font-black text-[#7CFC9A] mb-1.5"><Icone n="online" /> Online agora ({totalOnline})</p>
          {outrosOnline.length === 0 ? (
            <p className="text-[11px] text-white/70">Só você por enquanto.</p>
          ) : outrosOnline.map(o => (
            <div key={o.id} className="flex items-center justify-between gap-2 py-1 border-b border-white/10 last:border-0">
              <div className="min-w-0">
                <p className="text-[12px] font-bold truncate">{o.nome}</p>
                <p className="text-[10px] text-white/60 truncate"><Icone n="pino" /> {nomeCena(o.cena)}</p>
              </div>
              {onConvidar && (
                <button type="button" onClick={() => onConvidar(o.id, o.nome)} className="shrink-0 h-7 px-2 rounded-lg bg-[#ff6b00] text-[10px] font-black">+ Grupo</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
