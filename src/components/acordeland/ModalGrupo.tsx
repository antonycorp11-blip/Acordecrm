import { CLASSES_INFO, type ClasseId } from './classes';

import { Icone } from './Icone';
export type JogadorOnlineItem = {
  id: string;
  nome: string;
  cena: string;
  localNome: string;
  hp: number;
  hpMax: number;
  classe?: ClasseId;
  noMeuGrupo: boolean;
};

export type ConviteGrupo = {
  de: string;
  deNome: string;
  grupoId: string;
  membros: string[];
  em: number;
};

export const MAX_MEMBROS_GRUPO = 4;

export function ModalGrupo({
  meuId,
  meuNome,
  minhaClasse,
  meuLocal,
  meuHp,
  meuHpMax,
  membrosGrupo,
  jogadoresOnline,
  conviteRecebido,
  convidadosRecentes,
  onConvidar,
  onAceitarConvite,
  onRecusarConvite,
  onSairGrupo,
  onFechar,
}: {
  meuId: string;
  meuNome: string;
  minhaClasse?: ClasseId;
  meuLocal: string;
  meuHp: number;
  meuHpMax: number;
  membrosGrupo: string[];
  jogadoresOnline: JogadorOnlineItem[];
  conviteRecebido: ConviteGrupo | null;
  convidadosRecentes: string[];
  onConvidar: (alvoId: string) => void;
  onAceitarConvite: () => void;
  onRecusarConvite: () => void;
  onSairGrupo: () => void;
  onFechar: () => void;
}) {
  const emGrupo = membrosGrupo.length > 1;
  const grupoCheio = membrosGrupo.length >= MAX_MEMBROS_GRUPO;
  const mapaOnline = new Map(jogadoresOnline.map(j => [j.id, j]));

  return (
    <div
      className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-2"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-[660px] max-h-[90vh] bg-[#1e1512] border-2 border-emerald-400/50 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-white"
        onClick={e => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#291d17] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-lg"><Icone n="pessoas" /></span>
            <h2 className="font-black text-sm sm:text-base">Grupo (PT)</h2>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                emGrupo
                  ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-300'
                  : 'bg-white/10 border-white/15 text-white/75'
              }`}
            >
              {emGrupo ? `${membrosGrupo.length}/${MAX_MEMBROS_GRUPO} membros` : 'Sem grupo'}
            </span>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-sm font-black flex items-center justify-center"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>

        {/* Convite pendente */}
        {conviteRecebido && (
          <div className="mx-3 mt-2.5 px-3 py-2 rounded-2xl bg-emerald-950/80 border border-emerald-400/60 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="text-xs font-bold">
              <span className="text-emerald-300 font-black"><Icone n="envelope" /> {conviteRecebido.deNome}</span> convidou você para o grupo!
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onAceitarConvite}
                className="px-3 h-7 rounded-xl bg-emerald-500 text-[#052e16] font-black text-xs"
              >
                Aceitar
              </button>
              <button
                type="button"
                onClick={onRecusarConvite}
                className="px-3 h-7 rounded-xl bg-white/15 text-white font-bold text-xs"
              >
                Recusar
              </button>
            </div>
          </div>
        )}

        {/* Benefícios rápidos */}
        <div className="px-4 pt-2 pb-1 text-[10px] text-emerald-200/90 font-bold flex flex-wrap gap-x-3 gap-y-0.5 shrink-0">
          <span><Icone n="escudo" /> Sem dano PVP entre membros</span>
          <span><Icone n="estrela" /> XP compartilhado por perto</span>
          <span><Icone n="pino" /> Marcador verde no mapa</span>
          <span><Icone n="coroa" /> Ideal para o Boss</span>
        </div>

        {/* Corpo em duas colunas */}
        <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 overflow-y-auto">
          {/* Coluna 1: Meu Grupo */}
          <div className="bg-black/25 border border-white/10 rounded-2xl p-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-emerald-300">Seu Grupo</span>
              {emGrupo && (
                <button
                  type="button"
                  onClick={onSairGrupo}
                  className="px-2.5 h-6 rounded-lg bg-rose-600/85 hover:bg-rose-600 text-[10px] font-black text-white"
                >
                  Sair do grupo
                </button>
              )}
            </div>

            {!emGrupo ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-4 px-2 text-xs text-white/65 gap-1">
                <span className="text-2xl"><Icone n="mao" /></span>
                <p className="font-bold text-white/85">Você está jogando sozinho</p>
                <p className="text-[11px]">Convide até 3 músicos online ao lado para formar um grupo.</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {membrosGrupo.map((id, idx) => {
                  const souEu = id === meuId;
                  const info = souEu ? null : mapaOnline.get(id);
                  const nome = souEu ? `${meuNome} (Você)` : (info?.nome || 'Músico');
                  const hp = souEu ? meuHp : (info?.hp ?? 100);
                  const hpMax = Math.max(1, souEu ? meuHpMax : (info?.hpMax ?? 100));
                  const pct = Math.max(0, Math.min(100, (hp / hpMax) * 100));
                  const cl = souEu ? minhaClasse : info?.classe;
                  const local = souEu ? meuLocal : (info?.localNome || 'Online');
                  return (
                    <div
                      key={id}
                      className="px-2.5 py-2 rounded-xl bg-emerald-950/45 border border-emerald-400/30 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-1 text-xs">
                        <span className="font-black text-emerald-200 truncate">
                          {idx === 0 ? '' : ''}{cl ? `` : ''}{nome}
                        </span>
                        <span className="text-[10px] text-white/65 shrink-0">{local}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex-1 h-2 rounded-full bg-black/50 overflow-hidden">
                          <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[9px] font-bold text-white/75 tabular-nums">
                          {Math.round(hp)}/{Math.round(hpMax)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Coluna 2: Jogadores Online */}
          <div className="bg-black/25 border border-white/10 rounded-2xl p-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-sky-300">
                Jogadores Online ({jogadoresOnline.length})
              </span>
            </div>

            {jogadoresOnline.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-4 px-2 text-xs text-white/65 gap-1">
                <span className="text-2xl"><Icone n="pino" /></span>
                <p className="font-bold text-white/85">Nenhum outro músico online</p>
                <p className="text-[11px]">Assim que alguém entrar na Accord Land, aparece aqui.</p>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[210px] overflow-y-auto pr-0.5">
                {jogadoresOnline.map(j => {
                  const jaConvidado = convidadosRecentes.includes(j.id);
                  return (
                    <div
                      key={j.id}
                      className="px-2.5 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-black text-white truncate">
                          {j.classe ? `` : ''}{j.nome}
                        </div>
                        <div className="text-[10px] text-white/65 truncate">{j.localNome}</div>
                      </div>
                      {j.noMeuGrupo ? (
                        <span className="px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black shrink-0">
                          No grupo
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={grupoCheio || jaConvidado}
                          onClick={() => onConvidar(j.id)}
                          className={`px-2.5 h-7 rounded-xl text-[11px] font-black shrink-0 ${
                            grupoCheio || jaConvidado
                              ? 'bg-white/10 text-white/45 cursor-not-allowed'
                              : 'bg-emerald-500 hover:bg-emerald-400 text-[#052e16]'
                          }`}
                        >
                          {jaConvidado ? 'Enviado' : 'Convidar'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
