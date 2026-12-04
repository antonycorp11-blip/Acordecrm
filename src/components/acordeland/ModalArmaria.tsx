import { useState } from 'react';
import { EquipamentoArmaduras } from './EquipamentoArmaduras';
import {
  CUSTO_FORJAR_ESPECIAIS, CUSTO_FORJAR_ESPECIAL_MOEDAS, CUSTO_FORJAR_FRAGMENTOS,
  CUSTO_FORJAR_MOEDAS, COR_RARIDADE, forjarArmaduraAleatoria, lerFragmentosArmadura,
  type ResultadoForjaArmadura,
} from './armaduras';

export function ModalArmaria({ onFechar }: { onFechar: () => void }) {
  const [resultado, setResultado] = useState<ResultadoForjaArmadura | null>(null);
  const [versao, setVersao] = useState(0);
  const frag = lerFragmentosArmadura();
  const moedas = (() => { try { return Number(JSON.parse(localStorage.getItem('accordland_v1') || '{}').coins) || 0; } catch { return 0; } })();
  const forjar = (especial: boolean) => { setResultado(forjarArmaduraAleatoria(especial)); setVersao(v => v + 1); };
  return <div className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-2" onClick={onFechar}>
    <div className="w-full max-w-4xl max-h-[94vh] rounded-2xl border-2 border-amber-400/60 bg-[#1b1723] text-white shadow-2xl flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
      <header className="flex justify-between items-center gap-2 px-3 py-2 border-b border-white/15 bg-[#31251f]">
        <div><h2 className="font-black text-base">⚒️ Armaria · Mestre Bigorna</h2><p className="text-[11px] text-white/70">Forje, equipe, sintetize e aprimore suas armaduras.</p></div>
        <button type="button" onClick={onFechar} className="w-9 h-9 rounded-lg bg-white/15 font-black" aria-label="Fechar Armaria">✕</button>
      </header>
      <div className="overflow-y-auto overscroll-contain p-2.5 space-y-2.5" style={{ touchAction: 'pan-y' }}>
        <section className="rounded-xl border border-amber-400/30 bg-amber-950/20 p-2 text-xs">
          <p className="font-black mb-1">Forja aleatória · Melhor Run {frag.melhorRun}</p>
          <p className="text-white/70 mb-2">Cada tentativa dá uma peça aleatória. Peça repetida vira 6 fragmentos.</p>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" disabled={frag.fragmentos < CUSTO_FORJAR_FRAGMENTOS || moedas < CUSTO_FORJAR_MOEDAS}
              onClick={() => forjar(false)} className="rounded-lg bg-amber-400 px-3 py-2 text-amber-950 font-black disabled:opacity-35">
              Forjar · {CUSTO_FORJAR_FRAGMENTOS} 🧩 + {CUSTO_FORJAR_MOEDAS.toLocaleString('pt-BR')} 🪙
            </button>
            <button type="button" disabled={frag.fragmentos < CUSTO_FORJAR_FRAGMENTOS || frag.especiais < CUSTO_FORJAR_ESPECIAIS || moedas < CUSTO_FORJAR_ESPECIAL_MOEDAS}
              onClick={() => forjar(true)} className="rounded-lg bg-fuchsia-500 px-3 py-2 font-black disabled:opacity-35">
              Forjar especial · {CUSTO_FORJAR_FRAGMENTOS} 🧩 + {CUSTO_FORJAR_ESPECIAIS} ✨ + {CUSTO_FORJAR_ESPECIAL_MOEDAS.toLocaleString('pt-BR')} 🪙
            </button>
          </div>
          {resultado && <p role="status" className="mt-2 font-black" style={{ color: resultado.ok ? COR_RARIDADE[resultado.armadura.raridade] : '#fda4af' }}>
            {resultado.ok ? `${resultado.jaTinha ? 'Repetida (+6 fragmentos)' : 'Nova peça'}: ${resultado.armadura.nome}. Veja no catálogo abaixo.` : (resultado as { motivo?: string }).motivo}
          </p>}
        </section>
        <EquipamentoArmaduras key={versao} />
      </div>
    </div>
  </div>;
}
