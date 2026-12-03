import { encontrarIndiceJogador, type AlunoRanking } from './ranking';

const MEDALHAS_TOP = ['🥇', '🥈', '🥉'];

export function ModalRanking({
  ranking,
  carregando,
  nomeJogador,
  onAtualizar,
  onFechar,
}: {
  ranking: AlunoRanking[];
  carregando: boolean;
  nomeJogador?: string;
  onAtualizar: () => void;
  onFechar: () => void;
}) {
  const meuIndice = encontrarIndiceJogador(ranking, nomeJogador);
  const meuItem = meuIndice >= 0 ? ranking[meuIndice] : null;

  return (
    <div
      className="fixed inset-0 z-40 bg-black/65 flex items-center justify-center p-2.5"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-lg max-h-[88vh] bg-[#1e140e] text-white rounded-3xl border-2 border-[#ffcc22]/55 shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#2a1b12] border-b border-white/10 shrink-0 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg">🏆</span>
            <h2 className="font-black text-sm sm:text-base truncate">Ranking da Escola</h2>
            {ranking.length > 0 && (
              <span className="px-2 py-0.5 rounded-lg bg-white/10 text-[10px] font-bold text-white/80 shrink-0">
                {ranking.length} {ranking.length === 1 ? 'aluno' : 'alunos'}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onAtualizar}
              disabled={carregando}
              className="px-2.5 h-8 rounded-xl bg-white/10 text-white font-bold text-xs disabled:opacity-50"
              aria-label="Atualizar ranking"
            >
              {carregando ? '⏳' : '🔄'}
            </button>
            <button
              type="button"
              onClick={onFechar}
              className="w-8 h-8 rounded-xl bg-white/10 text-white font-bold text-sm"
              aria-label="Fechar ranking"
            >
              ✕
            </button>
          </div>
        </div>

        {meuItem && (
          <div className="px-4 py-2 bg-[#3b2310] border-b border-[#ffcc22]/35 flex items-center justify-between gap-2 text-xs shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-lg bg-[#ffcc22] text-[#2b1a00] font-black text-[11px] shrink-0">
                {meuIndice + 1}º lugar
              </span>
              <span className="font-black text-[#ffe066] truncate">Você · {meuItem.nome}</span>
            </div>
            <span className="font-black text-white tabular-nums shrink-0">
              {meuItem.xp.toLocaleString('pt-BR')} XP
            </span>
          </div>
        )}

        <div
          className="flex-1 overflow-y-auto overscroll-contain p-3 space-y-1.5"
          style={{ touchAction: 'pan-y' }}
        >
          {carregando && ranking.length === 0 ? (
            <div className="py-10 text-center text-white/70 text-sm font-bold">
              Carregando ranking...
            </div>
          ) : ranking.length === 0 ? (
            <div className="py-10 text-center text-white/70 text-sm font-bold">
              Nenhum aluno encontrado no ranking ainda.
            </div>
          ) : (
            ranking.map((aluno, idx) => {
              const ehVoce = idx === meuIndice;
              const posTxt = idx < 3 ? MEDALHAS_TOP[idx] : `${idx + 1}º`;
              const estiloLinha = ehVoce
                ? 'bg-[#42260f] border-[#ffcc22] shadow'
                : idx === 0
                  ? 'bg-[#362611] border-[#ffcc22]/50'
                  : idx === 1
                    ? 'bg-white/10 border-slate-300/35'
                    : idx === 2
                      ? 'bg-[#2f1d14] border-amber-500/40'
                      : 'bg-white/5 border-white/10';

              return (
                <div
                  key={`${aluno.id}-${idx}`}
                  className={`rounded-2xl px-3 py-2 border flex items-center justify-between gap-2.5 ${estiloLinha}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-black ${
                        idx < 3 ? 'text-base bg-black/30' : 'text-xs bg-black/35 text-white/85'
                      }`}
                    >
                      {posTxt}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <p
                          className={`text-xs sm:text-sm truncate ${
                            ehVoce || idx === 0 ? 'font-black text-[#ffe066]' : 'font-bold text-white'
                          }`}
                        >
                          {aluno.nome}
                        </p>
                        {ehVoce && (
                          <span className="px-1.5 py-0.5 rounded-md bg-[#ff6b00] text-white text-[9px] font-black uppercase shrink-0">
                            Você
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-xs sm:text-sm font-black tabular-nums shrink-0 ${
                      idx === 0 || ehVoce ? 'text-[#ffe066]' : 'text-[#80d8ff]'
                    }`}
                  >
                    {aluno.xp.toLocaleString('pt-BR')} XP
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
