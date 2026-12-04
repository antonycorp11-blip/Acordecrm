import { MAX_PECAS_LOTE, PECAS_CONSTRUCAO, type TipoPecaId } from './construcao';
import {
  RECURSOS_LISTA,
  RECURSOS_MAPA,
  temRecursos,
  type InventarioRecursos,
  type RecursoId,
} from './recursos';

export type FerramentaConstrucao = TipoPecaId | 'remover';
export type StatusSalvoLote = 'salvo' | 'pendente' | 'salvando' | 'erro';

export function PainelConstrucao({
  loteIdx,
  tamanho,
  lado,
  totalPecas,
  recursos,
  ferramenta,
  statusSalvo,
  precoExpandir,
  moedas,
  ocupadoExpandir,
  onSelecionarFerramenta,
  onExpandir,
  onConcluir,
}: {
  loteIdx: number;
  tamanho: number;
  lado: number;
  totalPecas: number;
  recursos: InventarioRecursos;
  ferramenta: FerramentaConstrucao;
  statusSalvo: StatusSalvoLote;
  precoExpandir: number | null;
  moedas: number;
  ocupadoExpandir?: boolean;
  onSelecionarFerramenta: (f: FerramentaConstrucao) => void;
  onExpandir: () => void;
  onConcluir: () => void;
}) {
  const textoStatus =
    statusSalvo === 'salvando'
      ? '💾 Salvando...'
      : statusSalvo === 'pendente'
        ? '✏️ Alterado'
        : statusSalvo === 'erro'
          ? '⚠️ Erro'
          : '✅ Salvo';

  const corStatus =
    statusSalvo === 'erro'
      ? 'text-rose-300'
      : statusSalvo === 'salvando' || statusSalvo === 'pendente'
        ? 'text-amber-300'
        : 'text-emerald-300';

  return (
    <>
      {/* Faixa discreta no topo-esquerdo explicando o toque na grade */}
      <div
        className="fixed left-3 z-30 pointer-events-none flex items-center gap-2"
        style={{
          top: 'max(10px, env(safe-area-inset-top))',
          left: 'max(10px, env(safe-area-inset-left))',
        }}
      >
        <div className="px-3 py-1.5 rounded-2xl bg-[#140e0b]/88 backdrop-blur-md border border-emerald-400/50 shadow-xl flex items-center gap-2 text-[11px] font-bold text-white">
          <span>🔨</span>
          <span>
            Lote #{loteIdx + 1} · {lado}×{lado}
          </span>
          <span className="text-white/50 hidden sm:inline">· Toque na grade para colocar/remover</span>
        </div>
      </div>

      {/* Painel lateral direito compacto (ideal para celular deitado) */}
      <aside
        aria-label="Painel de construção"
        className="fixed top-0 right-0 bottom-0 z-30 w-[min(228px,37vw)] bg-[#16100d]/95 backdrop-blur-md border-l border-white/15 shadow-2xl flex flex-col text-white select-none"
        style={{
          paddingTop: 'max(8px, env(safe-area-inset-top))',
          paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
          paddingRight: 'max(10px, env(safe-area-inset-right))',
          paddingLeft: '10px',
        }}
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-1.5 pb-1.5 border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <p className="font-black text-xs leading-tight truncate flex items-center gap-1">
              <span>🔨</span>
              <span>Construir</span>
            </p>
            <p className="text-[9.5px] font-bold flex items-center gap-1.5 mt-0.5">
              <span className={corStatus}>{textoStatus}</span>
              <span className="text-white/55 tabular-nums">
                {totalPecas}/{MAX_PECAS_LOTE}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onConcluir}
            className="px-2.5 h-7 rounded-xl bg-emerald-500 text-[#052e16] font-black text-[11px] shadow active:scale-95 shrink-0"
          >
            ✓ Pronto
          </button>
        </div>

        {/* Barra de recursos do jogador */}
        <div className="grid grid-cols-4 gap-1 py-1.5 border-b border-white/10 shrink-0">
          {RECURSOS_LISTA.map(r => (
            <div
              key={r.id}
              title={r.nome}
              className="rounded-lg bg-white/[0.06] border border-white/10 px-1 py-0.5 flex flex-col items-center leading-tight"
            >
              <span className="text-[11px]">{r.icone}</span>
              <span className="text-[9.5px] font-black tabular-nums" style={{ color: r.corClara }}>
                {recursos[r.id] || 0}
              </span>
            </div>
          ))}
        </div>

        {/* Grade rolável de ferramentas e peças */}
        <div
          className="flex-1 overflow-y-auto overscroll-contain py-1.5 pr-0.5"
          style={{ touchAction: 'pan-y' }}
        >
          <div className="grid grid-cols-2 gap-1.5">
            {/* Ferramenta Remover */}
            <button
              type="button"
              onClick={() => onSelecionarFerramenta('remover')}
              className={`col-span-2 flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl border text-left transition active:scale-[0.98] ${
                ferramenta === 'remover'
                  ? 'bg-rose-500/25 border-rose-400 text-white shadow'
                  : 'bg-white/[0.05] border-white/10 text-white/85'
              }`}
            >
              <span className="flex items-center gap-1.5 text-[11px] font-black">
                <span>🧹</span>
                <span>Remover peça</span>
              </span>
              <span className="text-[9px] font-bold text-rose-200/85">Devolve parte</span>
            </button>

            {PECAS_CONSTRUCAO.map(pc => {
              const selecionada = ferramenta === pc.id;
              const pode = temRecursos(recursos, pc.custo);
              const custos = Object.entries(pc.custo).filter(([, q]) => (q || 0) > 0) as [RecursoId, number][];
              return (
                <button
                  key={pc.id}
                  type="button"
                  onClick={() => onSelecionarFerramenta(pc.id)}
                  className={`rounded-xl p-1.5 border text-left flex flex-col justify-between gap-1 transition active:scale-[0.97] ${
                    selecionada
                      ? 'bg-amber-500/25 border-[#facc15] shadow'
                      : pode
                        ? 'bg-white/[0.05] border-white/10'
                        : 'bg-black/30 border-white/5 opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="text-sm leading-none shrink-0">{pc.icone}</span>
                    <span className="text-[10px] font-black leading-tight truncate">{pc.nomeCurto}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {custos.map(([rid, q]) => {
                      const rInfo = RECURSOS_MAPA[rid];
                      const ok = (recursos[rid] || 0) >= q;
                      return (
                        <span
                          key={rid}
                          className={`text-[9px] font-extrabold tabular-nums px-1 py-[1px] rounded ${
                            ok ? 'bg-black/40 text-white/90' : 'bg-rose-950/90 text-rose-300'
                          }`}
                        >
                          {rInfo.icone}
                          {q}
                        </span>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Botão de expandir lote (quando ainda não chegou no tamanho 4) */}
        {precoExpandir !== null && (
          <div className="pt-1.5 border-t border-white/10 shrink-0">
            <button
              type="button"
              disabled={ocupadoExpandir || moedas < precoExpandir}
              onClick={onExpandir}
              className={`w-full h-8 px-2 rounded-xl font-black text-[10.5px] flex items-center justify-between gap-1 transition active:scale-[0.98] ${
                moedas >= precoExpandir && !ocupadoExpandir
                  ? 'bg-gradient-to-b from-[#ffe066] to-[#f59e0b] text-[#2b1a00] shadow'
                  : 'bg-white/10 text-white/45'
              }`}
            >
              <span>📐 Expandir ({tamanho}→{tamanho + 1})</span>
              <span className="tabular-nums">🪙 {precoExpandir.toLocaleString('pt-BR')}</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
