import { useEffect, useRef, useState } from 'react';
import { obterArmaduraPorId } from './armaduras';
import { RARIDADE_INFO, type ClasseId } from './classes';
import { desenharBoneco, type Visual } from './desenho';
import {
  CAPITULOS_HISTORIA,
  MISSOES_HISTORIA,
  obterMissaoHistoriaAtiva,
  obterNpcHistoriaPorId,
  type EstadoHistoria,
  type MissaoHistoria,
  type NpcHistoriaDef,
} from './historia';
import { Icone } from './Icone';

function RetratoNpc({ visual }: { visual: Visual }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const c = cv.getContext('2d');
    if (!c) return;
    c.imageSmoothingEnabled = false;
    let raf = 0;
    const tick = (t: number) => {
      c.clearRect(0, 0, cv.width, cv.height);
      desenharBoneco(c, visual, 28, 56, 0, Math.sin(t / 650) * 0.25, 2.0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visual]);

  return (
    <canvas
      ref={ref}
      width={56}
      height={56}
      className="w-14 h-14 block shrink-0"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

const NOME_RARIDADE_ARMA: Record<string, string> = {
  incomum: 'Arma Incomum',
  rara: 'Arma Rara',
  epica: 'Arma Épica',
  lendaria: 'Arma Lendária',
};

export function ModalHistoriaNpc({
  npc,
  historia,
  classeJogador,
  onConcluirMissao,
  onFechar,
}: {
  npc: NpcHistoriaDef;
  historia: EstadoHistoria;
  classeJogador?: ClasseId;
  onConcluirMissao: (missao: MissaoHistoria) => void;
  onFechar: () => void;
}) {
  const ativa = obterMissaoHistoriaAtiva(historia);
  const missaoDoNpc = ativa && ativa.npcId === npc.id ? ativa : null;
  const concluidasDesseNpc = MISSOES_HISTORIA.filter(
    m => m.npcId === npc.id && historia.concluidas.includes(m.id),
  );

  const [missaoEmFoco, setMissaoEmFoco] = useState<MissaoHistoria | null>(missaoDoNpc);
  const [ehRevisao, setEhRevisao] = useState<boolean>(false);
  const [etapa, setEtapa] = useState<'aula' | 'quiz' | 'vitoria'>('aula');
  const [falaIdx, setFalaIdx] = useState<number>(0);
  const [pergIdx, setPergIdx] = useState<number>(0);
  const [escolha, setEscolha] = useState<number | null>(null);
  const [dicaIdx, setDicaIdx] = useState<number>(0);

  const capInfo = CAPITULOS_HISTORIA.find(c => c.numero === npc.capitulo);
  const npcAtivo = ativa ? obterNpcHistoriaPorId(ativa.npcId) : null;

  const iniciarRevisao = (m: MissaoHistoria) => {
    setMissaoEmFoco(m);
    setEhRevisao(true);
    setEtapa('aula');
    setFalaIdx(0);
    setPergIdx(0);
    setEscolha(null);
  };

  // Modo conversa/dica quando não há missão ativa neste NPC (e não está revisando)
  if (!missaoEmFoco) {
    const dicaAtual = npc.dicasExtras[dicaIdx % npc.dicasExtras.length] || npc.falaCurta;
    return (
      <div
        className="fixed inset-0 z-40 bg-black/72 flex items-center justify-center p-2.5"
        onClick={onFechar}
      >
        <div
          className="w-full max-w-xl max-h-[90vh] bg-[#1e140e] text-white rounded-3xl border-2 shadow-2xl flex flex-col overflow-hidden"
          style={{ borderColor: `${npc.cor}88` }}
          onClick={e => e.stopPropagation()}
        >
          <div className="px-4 py-2.5 bg-[#2a1b12] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-12 h-12 rounded-2xl border border-white/20 bg-black/35 flex items-center justify-center overflow-hidden shrink-0"
                style={{ borderColor: `${npc.cor}88` }}
              >
                <RetratoNpc visual={npc.visual} />
              </div>
              <div className="min-w-0">
                <p className="font-black text-sm sm:text-base leading-tight truncate" style={{ color: npc.cor }}>
                  {npc.nome}
                </p>
                <p className="text-[11px] text-white/75 truncate">
                  <Icone n={npc.icone} /> {npc.titulo} · Cap. {npc.capitulo}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onFechar}
              aria-label="Fechar diálogo"
              className="w-8 h-8 rounded-xl bg-white/10 text-white font-bold text-sm shrink-0"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 space-y-3" style={{ touchAction: 'pan-y' }}>
            <div className="rounded-2xl p-3 bg-white/[0.06] border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#ffe066]">
                  <Icone n="livro" /> Dica Musical · {capInfo?.titulo || 'Teoria Popular'}
                </span>
                {npc.dicasExtras.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDicaIdx(i => (i + 1) % npc.dicasExtras.length)}
                    className="px-2 py-0.5 rounded-lg bg-white/10 text-[10px] font-black text-white/90 active:scale-95"
                  >
                    <Icone n="ciclo" /> Outra dica
                  </button>
                )}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[#fff8e1] leading-relaxed">
                "{dicaAtual}"
              </p>
            </div>

            {ativa && npcAtivo && (
              <div className="rounded-2xl p-2.5 bg-[#2d1e12] border border-[#ffcc22]/40 flex items-center gap-2.5 text-xs">
                <span className="w-8 h-8 rounded-xl bg-[#ffcc22]/20 flex items-center justify-center shrink-0">
                  <Icone n="bussola" />
                </span>
                <div className="min-w-0">
                  <p className="font-black text-[#ffe066]">
                    Sua missão atual: Cap. {ativa.capitulo} · {ativa.titulo}
                  </p>
                  <p className="text-[11px] text-white/80 leading-snug">
                    Procure <b>{npcAtivo.nome}</b> ({npcAtivo.localNome}). Siga a seta dourada na cidade!
                  </p>
                </div>
              </div>
            )}

            {concluidasDesseNpc.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10.5px] font-black uppercase tracking-wider text-white/65">
                  <Icone n="ok" /> Aulas já concluídas com {npc.nome} (toque para revisar)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  {concluidasDesseNpc.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => iniciarRevisao(m)}
                      className="text-left rounded-xl p-2 bg-white/5 hover:bg-white/10 border border-white/10 active:scale-[0.98] transition"
                    >
                      <p className="font-black text-[11px] text-emerald-300 truncate">
                        <Icone n={m.icone} /> {m.titulo}
                      </p>
                      <p className="text-[10px] text-white/65 truncate mt-0.5">{m.subtitulo}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="px-4 py-2 bg-[#2a1b12] border-t border-white/10 flex justify-end shrink-0">
            <button
              type="button"
              onClick={onFechar}
              className="px-4 h-9 rounded-xl bg-[#ff6b00] text-white font-black text-xs active:scale-95"
            >
              Continuar explorando
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Modo Missão (Aula -> Quiz -> Vitória)
  const perguntaAtual = missaoEmFoco.perguntas[pergIdx];
  const respondeu = escolha !== null;
  const acertou = respondeu && escolha === perguntaAtual.correta;
  const armaduraPremio = missaoEmFoco.recompensa.armaduraId
    ? obterArmaduraPorId(missaoEmFoco.recompensa.armaduraId)
    : undefined;
  const rarArma = missaoEmFoco.recompensa.armaRaridade;

  const avancarQuiz = () => {
    if (pergIdx + 1 < missaoEmFoco.perguntas.length) {
      setPergIdx(p => p + 1);
      setEscolha(null);
    } else {
      setEtapa('vitoria');
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-2.5"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] bg-[#1e140e] text-white rounded-3xl border-2 shadow-2xl flex flex-col overflow-hidden"
        style={{ borderColor: `${npc.cor}aa` }}
        onClick={e => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-4 py-2 bg-[#2a1b12] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-11 h-11 rounded-2xl border bg-black/35 flex items-center justify-center overflow-hidden shrink-0"
              style={{ borderColor: `${npc.cor}88` }}
            >
              <RetratoNpc visual={npc.visual} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className="px-1.5 py-0.5 rounded-md text-[9.5px] font-black text-[#1e140e]"
                  style={{ background: npc.cor }}
                >
                  CAP. {missaoEmFoco.capitulo} · MISSÃO {missaoEmFoco.ordem}/{MISSOES_HISTORIA.length}
                </span>
                {ehRevisao && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-600/35 text-emerald-200 text-[9.5px] font-black">
                    REVISÃO
                  </span>
                )}
              </div>
              <h2 className="font-black text-sm sm:text-base leading-tight truncate mt-0.5">
                <Icone n={missaoEmFoco.icone} /> {missaoEmFoco.titulo}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar missão"
            className="w-8 h-8 rounded-xl bg-white/10 text-white font-bold text-sm shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Corpo rolável */}
        <div
          className="flex-1 overflow-y-auto overscroll-contain p-3.5 space-y-3"
          style={{ touchAction: 'pan-y' }}
        >
          {etapa === 'aula' && (
            <>
              <div className="rounded-2xl p-3 bg-white/[0.06] border border-white/12 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-xs" style={{ color: npc.cor }}>
                    {npc.nome} · {npc.titulo}
                  </span>
                  <span className="text-[10px] font-bold text-white/60 tabular-nums">
                    Fala {falaIdx + 1}/{missaoEmFoco.falas.length}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-[#fff8e1] leading-relaxed">
                  "{missaoEmFoco.falas[falaIdx]}"
                </p>
              </div>

              {/* Quadro resumo do conceito musical */}
              <div className="rounded-2xl p-3 bg-[#150e0a] border border-[#ffcc22]/35 space-y-1.5">
                <p className="text-[11px] font-black text-[#ffe066] flex items-center gap-1.5">
                  <Icone n="livro" /> {missaoEmFoco.quadroResumo.titulo}
                </p>
                <ul className="space-y-1">
                  {missaoEmFoco.quadroResumo.itens.map((item, i) => (
                    <li key={i} className="text-[11px] sm:text-xs text-white/85 leading-snug flex items-start gap-1.5">
                      <span className="text-[#ffcc22] font-black shrink-0">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {etapa === 'quiz' && perguntaAtual && (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-black uppercase tracking-wider text-[#ffe066]">
                  <Icone n="pergunta" /> Desafio Musical ({pergIdx + 1}/{missaoEmFoco.perguntas.length})
                </span>
                <span className="text-[10.5px] text-white/65 font-bold">
                  Acerte para avançar na história!
                </span>
              </div>

              <p className="text-sm sm:text-base font-black text-[#fff8e1] leading-snug">
                {perguntaAtual.enunciado}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {perguntaAtual.opcoes.map((op, i) => {
                  let estilo = 'bg-white/10 border-white/15 text-white hover:bg-white/15';
                  if (respondeu) {
                    if (i === perguntaAtual.correta && acertou) {
                      estilo = 'bg-emerald-600 border-emerald-300 text-white';
                    } else if (i === escolha && !acertou) {
                      estilo = 'bg-rose-600 border-rose-300 text-white';
                    } else {
                      estilo = 'bg-white/5 border-white/10 text-white/50';
                    }
                  }
                  return (
                    <button
                      key={op}
                      type="button"
                      disabled={respondeu}
                      onClick={() => setEscolha(i)}
                      className={`text-left px-3 py-2.5 rounded-2xl border-2 font-bold text-xs sm:text-sm transition-colors ${estilo}`}
                    >
                      <span className="inline-block w-5 font-black text-[#ffe066]">
                        {String.fromCharCode(65 + i)})
                      </span>{' '}
                      {op}
                    </button>
                  );
                })}
              </div>

              {respondeu && (
                <div
                  className={`rounded-2xl p-3 border text-xs leading-snug space-y-1 ${
                    acertou
                      ? 'bg-emerald-950/60 border-emerald-400/50'
                      : 'bg-rose-950/60 border-rose-400/50'
                  }`}
                >
                  <p className={`font-black ${acertou ? 'text-emerald-300' : 'text-rose-300'}`}>
                    <Icone n={acertou ? 'ok' : 'alerta'} />{' '}
                    {acertou ? 'Acertou em cheio!' : 'Quase lá! Releia a dica e tente de novo:'}
                  </p>
                  <p className="text-white/90">
                    {acertou
                      ? perguntaAtual.explicacao
                      : `Dica de ${npc.nome}: ${missaoEmFoco.quadroResumo.itens[0]}`}
                  </p>
                </div>
              )}
            </>
          )}

          {etapa === 'vitoria' && (
            <div className="space-y-3">
              <div className="rounded-2xl p-3.5 bg-gradient-to-br from-[#362411] to-[#1e140e] border border-[#ffcc22]/60 space-y-1.5">
                <p className="font-black text-sm text-[#ffe066] flex items-center gap-1.5">
                  <Icone n="trofeu" /> {ehRevisao ? 'Revisão concluída!' : 'Missão de História Concluída!'}
                </p>
                <p className="text-xs sm:text-sm text-[#fff8e1] leading-relaxed">
                  "{missaoEmFoco.falaVitoria}"
                </p>
              </div>

              {!ehRevisao && (
                <div className="rounded-2xl p-3 bg-black/35 border border-white/12 space-y-2">
                  <p className="text-[10.5px] font-black uppercase tracking-wider text-white/70">
                    <Icone n="presente" /> Prêmios conquistados
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-1.5 rounded-xl bg-sky-500/20 border border-sky-400/45 text-sky-200 font-black text-xs">
                      <Icone n="estrela" /> +{missaoEmFoco.recompensa.xp.toLocaleString('pt-BR')} XP
                    </span>
                    <span className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/45 text-[#ffe066] font-black text-xs">
                      <Icone n="moeda" /> +{missaoEmFoco.recompensa.coins.toLocaleString('pt-BR')} moedas
                    </span>
                    {missaoEmFoco.recompensa.fragmentos && (
                      <span className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 font-black text-xs">
                        <Icone n="peca" /> +{missaoEmFoco.recompensa.fragmentos} fragmentos
                      </span>
                    )}
                    {armaduraPremio && (
                      <span className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 font-black text-xs">
                        <Icone n="escudo" /> Armadura: {armaduraPremio.nome}
                      </span>
                    )}
                    {rarArma && (
                      <span
                        className="px-2.5 py-1.5 rounded-xl border font-black text-xs"
                        style={{
                          background: RARIDADE_INFO[rarArma].fundo,
                          borderColor: RARIDADE_INFO[rarArma].borda,
                          color: RARIDADE_INFO[rarArma].cor,
                        }}
                      >
                        <Icone n="espada" /> {NOME_RARIDADE_ARMA[rarArma] || 'Arma Especial'}
                        {classeJogador ? ' da sua classe' : ''}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Rodapé com ações */}
        <div className="px-4 py-2.5 bg-[#2a1b12] border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
          {etapa === 'aula' ? (
            <>
              <button
                type="button"
                disabled={falaIdx === 0}
                onClick={() => setFalaIdx(i => Math.max(0, i - 1))}
                className="px-3 h-9 rounded-xl bg-white/10 text-white font-bold text-xs disabled:opacity-35"
              >
                ← Voltar
              </button>
              {falaIdx + 1 < missaoEmFoco.falas.length ? (
                <button
                  type="button"
                  onClick={() => setFalaIdx(i => i + 1)}
                  className="px-4 h-9 rounded-xl bg-[#ff6b00] border border-[#ffcc22]/80 text-white font-black text-xs active:scale-95"
                >
                  Próximo <Icone n="play" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEtapa('quiz');
                    setPergIdx(0);
                    setEscolha(null);
                  }}
                  className="px-4 h-9 rounded-xl bg-gradient-to-b from-[#ffe066] to-[#f59e0b] text-[#2b1a00] font-black text-xs shadow active:scale-95"
                >
                  <Icone n="pergunta" /> Responder Quiz
                </button>
              )}
            </>
          ) : etapa === 'quiz' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setEtapa('aula');
                  setEscolha(null);
                }}
                className="px-3 h-9 rounded-xl bg-white/10 text-white font-bold text-xs"
              >
                <Icone n="livro" /> Reler aula
              </button>
              {respondeu ? (
                acertou ? (
                  <button
                    type="button"
                    onClick={avancarQuiz}
                    className="px-4 h-9 rounded-xl bg-emerald-500 text-[#052e16] font-black text-xs shadow active:scale-95"
                  >
                    {pergIdx + 1 < missaoEmFoco.perguntas.length ? 'Próxima pergunta' : 'Ver prêmios!'}{' '}
                    <Icone n="play" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEscolha(null)}
                    className="px-4 h-9 rounded-xl bg-[#ff6b00] text-white font-black text-xs active:scale-95"
                  >
                    <Icone n="ciclo" /> Tentar de novo
                  </button>
                )
              ) : (
                <span className="text-[11px] text-white/65 font-bold">Escolha uma alternativa</span>
              )}
            </>
          ) : (
            <>
              <span className="text-[11px] text-white/70 font-bold">
                {ehRevisao ? 'Sempre bom revisar teoria musical!' : 'Prêmios entram direto na sua conta!'}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!ehRevisao) onConcluirMissao(missaoEmFoco);
                  onFechar();
                }}
                className="px-5 h-10 rounded-2xl bg-gradient-to-b from-[#ffe066] to-[#f59e0b] text-[#2b1a00] font-black text-xs shadow active:scale-95"
              >
                <Icone n="ok" /> {ehRevisao ? 'Fechar' : 'Receber prêmios!'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
