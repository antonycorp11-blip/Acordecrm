import { useEffect, useRef, useState } from 'react';
import { MOVEIS, MOVEIS_MAPA, comprarMovel, lerMoveisComprados, type MovelColocado } from './moveis';

// Loja "Móveis & Decoração" (comprar) e painel Decorar (colocar/remover dentro da própria casa)

function Mini({ id, tam = 56 }: { id: string; tam?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, c = cv?.getContext('2d'); if (!cv || !c) return;
    c.clearRect(0, 0, cv.width, cv.height);
    const s = (tam - 10) / 16;
    MOVEIS_MAPA[id]?.desenhar(c, 5, 6, s);
  }, [id, tam]);
  return <canvas ref={ref} width={tam} height={tam} style={{ width: tam, height: tam, imageRendering: 'pixelated' }} />;
}
const lerMoedas = () => { try { return Math.max(0, Math.floor(Number(JSON.parse(localStorage.getItem('accordland_v1') || '{}').coins) || 0)); } catch { return 0; } };

export function ModalMoveis({ modo, onFechar, colocados = [], onColocar, onRemover }: {
  modo: 'loja' | 'decorar';
  onFechar: () => void;
  colocados?: MovelColocado[];
  onColocar?: (id: string) => void;
  onRemover?: (indice: number) => void;
}) {
  const [moedas, setMoedas] = useState(lerMoedas);
  const [comprados, setComprados] = useState(lerMoveisComprados);
  const [msg, setMsg] = useState('');
  const contar = (lista: string[]) => lista.reduce<Record<string, number>>((acc, id) => { acc[id] = (acc[id] || 0) + 1; return acc; }, {});
  const tenho = contar(comprados);
  const usados = contar(colocados.map(m => m.id));
  const avisar = (t: string) => { setMsg(t); window.setTimeout(() => setMsg(''), 2500); };

  return (
    <div className="fixed inset-0 z-40 text-white select-none" style={{ background: 'radial-gradient(ellipse at 70% 110%, #78350f 0%, #2a1a0e 40%, #0c0805 80%)' }}>
      <div className="h-full flex flex-col" style={{ padding: 'max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left))' }}>
        <div className="flex items-center gap-2 mb-2">
          <div className="mr-auto leading-none">
            <p className="text-lg font-black tracking-wider" style={{ color: '#fcd34d', textShadow: '0 2px 0 #78350f' }}>{modo === 'loja' ? 'MÓVEIS & DECORAÇÃO' : 'DECORAR CASA'}</p>
            <p className="text-[10px] text-amber-200/80 font-bold">{modo === 'loja' ? 'Dona Mobília' : 'Coloque o móvel onde você está parado'}</p>
          </div>
          <span className="h-8 px-2.5 rounded-full bg-black/55 border border-white/15 flex items-center gap-1.5 text-xs font-black text-yellow-300">
            <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-b from-yellow-200 to-amber-500 border border-amber-800" />{moedas.toLocaleString('pt-BR')}
          </span>
          <button type="button" onClick={onFechar} className="w-9 h-9 rounded-full bg-black/60 border border-white/20 font-black" aria-label="Fechar">✕</button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain rounded-2xl border border-amber-400/25 bg-black/35 p-2" style={{ touchAction: 'pan-y' }}>
          {modo === 'loja' ? (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {MOVEIS.map(m => (
                <div key={m.id} className="rounded-xl bg-gradient-to-b from-amber-900/50 to-black/40 border border-amber-400/30 p-1.5 flex flex-col items-center gap-1">
                  <div className="rounded-lg bg-black/40 w-full flex justify-center"><Mini id={m.id} /></div>
                  <p className="text-[11px] font-black text-center leading-tight">{m.nome}</p>
                  <p className="text-[10px] text-amber-200/80">Você tem: {tenho[m.id] || 0}</p>
                  <button type="button" disabled={moedas < m.preco}
                    onClick={() => { const r = comprarMovel(m.id); avisar(r.motivo); setMoedas(lerMoedas()); setComprados(lerMoveisComprados()); }}
                    className="w-full rounded-lg py-1 text-[11px] font-black text-[#2a120a] disabled:opacity-40" style={{ background: 'linear-gradient(180deg,#fde68a,#f59e0b)', boxShadow: '0 3px 0 #92400e' }}>
                    {m.preco.toLocaleString('pt-BR')}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-xs font-black text-amber-200 mb-1">Seus móveis</p>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(tenho).length === 0 && <p className="text-xs text-white/60">Compre móveis na loja Móveis & Decoração, na cidade.</p>}
                  {Object.entries(tenho).map(([id, qtd]) => {
                    const livres = qtd - (usados[id] || 0);
                    return (
                      <button key={id} type="button" data-tutorial="colocar_movel" disabled={livres <= 0} onClick={() => onColocar?.(id)}
                        className="rounded-xl bg-black/40 border border-amber-400/30 p-1 flex flex-col items-center disabled:opacity-40">
                        <Mini id={id} tam={48} /><span className="text-[10px] font-black">{MOVEIS_MAPA[id]?.nome}</span><span className="text-[9px] text-amber-200">Colocar · {livres}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="text-xs font-black text-amber-200 mb-1">Na sua casa ({colocados.length})</p>
                <div className="flex flex-wrap gap-2">
                  {colocados.map((m, i) => (
                    <button key={`${m.id}-${i}`} type="button" onClick={() => onRemover?.(i)} className="rounded-xl bg-black/40 border border-rose-400/40 p-1 flex flex-col items-center">
                      <Mini id={m.id} tam={40} /><span className="text-[9px] font-black text-rose-200">Remover</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        {msg && <div className="absolute left-1/2 -translate-x-1/2 bottom-4 px-4 py-2 rounded-full bg-black/85 border border-white/20 text-sm font-black text-amber-200">{msg}</div>}
      </div>
    </div>
  );
}
