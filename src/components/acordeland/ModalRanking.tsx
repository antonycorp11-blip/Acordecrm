import { useEffect, useState } from 'react';
import { Icone } from './Icone';
import { emitirAcaoTutorial } from './tutoriais';
import { buscarArena } from './arena';
import { compartilharOuBaixar, gerarImagemRanking } from './imagemRanking';
import {
  encontrarIndiceJogador,
  type AbaRanking,
  type ItemRanking,
  type RankingsAccordLand,
} from './ranking';

const MEDALHAS_TOP = ['medalha', 'medalha_prata', 'medalha_bronze'];

type AbaModal = AbaRanking | 'arena';
type ItemArenaRanking = ItemRanking & { pontosArena?: number };
const ABAS: { id: AbaModal; icone: string; rotulo: string; titulo: string }[] = [
  { id: 'xp', icone: 'estrela', rotulo: 'XP', titulo: 'XP da Accord Land' },
  { id: 'kills', icone: 'espada', rotulo: 'Monstros', titulo: 'Monstros abatidos' },
  { id: 'pvp', icone: 'trofeu', rotulo: 'PVP', titulo: 'Vitórias PVP' },
  { id: 'poder', icone: 'forca', rotulo: 'Poder', titulo: 'Nível de poder' },
  { id: 'arena', icone: 'trofeu', rotulo: 'Arena', titulo: 'Pontos da Arena nesta semana' },
];

function formatarMetrica(aba: AbaModal, item: ItemArenaRanking): string {
  if (aba === 'xp') return `${item.xp.toLocaleString('pt-BR')} XP`;
  if (aba === 'kills') return `${item.kills.toLocaleString('pt-BR')}`;
  if (aba === 'pvp') return `${item.pvp.toLocaleString('pt-BR')}`;
  if (aba === 'arena') return `${(item.pontosArena || 0).toLocaleString('pt-BR')} pts`;
  return `${item.poder.toLocaleString('pt-BR')}`;
}

export function ModalRanking({
  rankings,
  abaInicial = 'xp',
  carregando,
  nomeJogador,
  nomeAlternativo,
  meuId,
  onAtualizar,
  onFechar,
}: {
  rankings: RankingsAccordLand;
  abaInicial?: AbaModal;
  carregando: boolean;
  nomeJogador?: string;
  nomeAlternativo?: string;
  meuId?: string;
  onAtualizar: () => void;
  onFechar: () => void;
}) {
  const [aba, setAba] = useState<AbaModal>(abaInicial);
  const [arenaLista, setArenaLista] = useState<ItemArenaRanking[]>([]);
  const [imagem, setImagem] = useState<{ blob: Blob; url: string } | null>(null);
  const [gerando, setGerando] = useState(false);
  const gerarImagem = async () => {
    if (gerando) return;
    setGerando(true);
    try { const blob = await gerarImagemRanking(rankings); setImagem({ blob, url: URL.createObjectURL(blob) }); }
    catch { /* */ }
    finally { setGerando(false); }
  };
  const fecharImagem = () => { if (imagem) URL.revokeObjectURL(imagem.url); setImagem(null); };

  useEffect(() => {
    setAba(abaInicial);
  }, [abaInicial]);
  useEffect(() => {
    if (aba !== 'arena') return;
    let ativo = true;
    void buscarArena(rankings.poder, meuId || '').then(d => {
      if (ativo) setArenaLista(d.jogadores.filter(j => j.pontos > 0).map(j => ({ id: j.id, nome: j.nome, tipo: j.id.startsWith('p') ? 'professor' : 'aluno', nivel: j.nivel, poder: j.poder, xp: 0, kills: 0, pvp: 0, pontosArena: j.pontos })));
    });
    return () => { ativo = false; };
  }, [aba, rankings.poder, meuId]);

  const lista = aba === 'arena' ? arenaLista : rankings[aba] || [];
  const meuIndice = encontrarIndiceJogador(lista, nomeJogador, nomeAlternativo);
  const meuItem = meuIndice >= 0 ? lista[meuIndice] : null;
  const infoAba = ABAS.find(a => a.id === aba) || ABAS[0];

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
            <span className="text-lg"><Icone n={infoAba.icone} /></span>
            <h2 className="font-black text-sm sm:text-base truncate">Ranking Accord Land</h2>
            {lista.length > 0 && (
              <span className="px-2 py-0.5 rounded-lg bg-white/10 text-[10px] font-bold text-white/80 shrink-0">
                {lista.length} {lista.length === 1 ? 'jogador' : 'jogadores'}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => { void gerarImagem(); }}
              disabled={gerando}
              className="px-2.5 h-8 rounded-xl bg-[#ffcc22] text-[#2a1606] font-black text-xs disabled:opacity-50 flex items-center gap-1"
              aria-label="Gerar imagem do ranking"
            >
              <Icone n={gerando ? 'ampulheta' : 'paleta'} /> Imagem
            </button>
            <button
              type="button"
              onClick={onAtualizar}
              disabled={carregando}
              className="px-2.5 h-8 rounded-xl bg-white/10 text-white font-bold text-xs disabled:opacity-50"
              aria-label="Atualizar ranking"
            >
              <Icone n={carregando ? 'ampulheta' : 'ciclo'} />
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

        <div className="grid grid-cols-5 gap-1 px-3 py-2 bg-[#23160f] border-b border-white/10 shrink-0">
          {ABAS.map(a => {
            const ativa = aba === a.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => { setAba(a.id); if (a.id === 'arena') emitirAcaoTutorial('ver_arena'); }}
                data-tutorial={a.id === 'arena' ? 'arena' : undefined}
                className={`h-8 rounded-xl px-1.5 text-[11px] font-black flex items-center justify-center gap-1 transition active:scale-95 ${
                  ativa
                    ? 'bg-gradient-to-b from-[#ffe066] to-[#f59e0b] text-[#2b1a00] shadow'
                    : 'bg-white/5 text-white/75 hover:bg-white/10'
                }`}
              >
                <span><Icone n={a.icone} /></span>
                <span className="truncate">{a.rotulo}</span>
              </button>
            );
          })}
        </div>

        {meuItem && (
          <div className="px-4 py-2 bg-[#3b2310] border-b border-[#ffcc22]/35 flex items-center justify-between gap-2 text-xs shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-lg bg-[#ffcc22] text-[#2b1a00] font-black text-[11px] shrink-0">
                {meuIndice + 1}º lugar
              </span>
              <span className="font-black text-[#ffe066] truncate">
                Você · {meuItem.tipo === 'professor' ? '' : ''}{meuItem.nome}
              </span>
            </div>
            <span className="font-black text-white tabular-nums shrink-0">
              {formatarMetrica(aba, meuItem)}
            </span>
          </div>
        )}

        <div
          className="flex-1 overflow-y-auto overscroll-contain p-3 space-y-1.5"
          style={{ touchAction: 'pan-y' }}
        >
          {carregando && lista.length === 0 ? (
            <div className="py-10 text-center text-white/70 text-sm font-bold">
              Carregando ranking...
            </div>
          ) : lista.length === 0 ? (
            <div className="py-10 text-center text-white/70 text-sm font-bold">
              Ninguém em {infoAba.titulo} ainda.
            </div>
          ) : (
            lista.map((item, idx) => {
              const ehVoce = idx === meuIndice;
              const ehProf = item.tipo === 'professor';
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
                  key={`${aba}-${item.tipo}-${item.id}-${idx}`}
                  className={`rounded-2xl px-3 py-2 border flex items-center justify-between gap-2.5 ${estiloLinha}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-black ${
                        idx < 3 ? 'text-base bg-black/30' : 'text-xs bg-black/35 text-white/85'
                      }`}
                    >
                      {idx < 3 ? <Icone n={posTxt} tam={18} /> : posTxt}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {ehProf && (
                          <span title="Professor" className="text-xs shrink-0">
                            <Icone n="formatura" />
                          </span>
                        )}
                        <p
                          className={`text-xs sm:text-sm truncate ${
                            ehVoce || idx === 0 ? 'font-black text-[#ffe066]' : 'font-bold text-white'
                          }`}
                        >
                          {item.nome}
                        </p>
                        <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-white/75 text-[9.5px] font-extrabold shrink-0 tabular-nums">
                          Nv.{item.nivel}
                        </span>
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
                    {formatarMetrica(aba, item)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
      {imagem && (
        <div className="fixed inset-0 z-50 bg-black/85 flex flex-col items-center justify-center gap-3 p-3" onClick={e => { e.stopPropagation(); fecharImagem(); }}>
          <img src={imagem.url} alt="Ranking Accord Land" className="max-h-[72vh] max-w-full rounded-xl border-2 border-[#ffcc22]/60 shadow-2xl" onClick={e => e.stopPropagation()} />
          <div className="flex gap-2" onClick={e => e.stopPropagation()}>
            <button type="button" onClick={() => { void compartilharOuBaixar(imagem.blob); }} className="px-5 h-11 rounded-2xl bg-[#ffcc22] text-[#2a1606] font-black text-sm">Baixar / compartilhar</button>
            <button type="button" onClick={fecharImagem} className="px-4 h-11 rounded-2xl bg-white/15 text-white font-bold text-sm">Fechar</button>
          </div>
          <p className="text-[11px] text-white/70">No celular, você também pode segurar o dedo na imagem para salvar.</p>
        </div>
      )}
    </div>
  );
}
