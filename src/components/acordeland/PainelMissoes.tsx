import { useState } from 'react';
import { obterArmaduraPorId } from './armaduras';
import { BOSSES_LISTA } from './boss';
import { RARIDADE_INFO } from './classes';
import { DICAS_MUSICAIS } from './dicasMusicais';
import {
  CAPITULOS_HISTORIA,
  MISSOES_HISTORIA,
  carregarHistoria,
  missoesDoCapitulo,
  obterMissaoHistoriaAtiva,
  obterNpcHistoriaPorId,
  type EstadoHistoria,
} from './historia';
import { Icone } from './Icone';
import {
  BONUS_DIARIO,
  MISSOES_DIARIAS,
  MISSOES_TUTORIAL,
  passoTutorialAtual,
  todasDiariasCompletas,
  tutorialConcluidoEResgatado,
  type EstadoMissoes,
} from './missoes';
import { TIPOS_MONSTRO } from './monstros';
import type { PerguntaQuiz } from './quiz';

type AbaPainel = 'historia' | 'tutorial' | 'diarias' | 'guia';

const NOME_ARMA_RAR: Record<string, string> = {
  incomum: 'Arma Incomum',
  rara: 'Arma Rara',
  epica: 'Arma Épica',
  lendaria: 'Arma Lendária',
};

export function PainelMissoes({
  missoes,
  historia: historiaProp,
  onResgatar,
  onFechar,
}: {
  missoes: EstadoMissoes;
  historia?: EstadoHistoria;
  onResgatar: (tipo: 'tutorial' | 'diaria' | 'bonus', id?: string) => void;
  onFechar: () => void;
}) {
  const historia = historiaProp || carregarHistoria();
  const tutResgate = MISSOES_TUTORIAL.some(
    d => missoes.tutorial[d.id].prog >= d.meta && !missoes.tutorial[d.id].resgatada,
  );
  const tutTerminado = tutorialConcluidoEResgatado(missoes);
  const missaoHistAtiva = obterMissaoHistoriaAtiva(historia);
  const [aba, setAba] = useState<AbaPainel>(() => (tutResgate ? 'tutorial' : 'historia'));
  const [capSel, setCapSel] = useState<number>(() => missaoHistAtiva?.capitulo || 1);
  const [dicaIdx, setDicaIdx] = useState<number>(() => Math.floor(Math.random() * DICAS_MUSICAIS.length));

  const passoAtivo = passoTutorialAtual(missoes);
  const completasDiarias = MISSOES_DIARIAS.filter(d => missoes.diarias[d.id].prog >= d.meta).length;
  const todasDiariasOk = todasDiariasCompletas(missoes);
  const feitasHist = new Set(historia.concluidas);
  const totalHist = MISSOES_HISTORIA.length;
  const qtdFeitasHist = historia.concluidas.length;
  const capAtualDef = CAPITULOS_HISTORIA.find(c => c.numero === capSel) || CAPITULOS_HISTORIA[0];
  const npcCap = obterNpcHistoriaPorId(capAtualDef.npcId);
  const missoesCap = missoesDoCapitulo(capAtualDef.numero);
  const dicaAtual = DICAS_MUSICAIS[dicaIdx % DICAS_MUSICAIS.length];
  const monstrosLista = Object.values(TIPOS_MONSTRO);

  return (
    <div
      className="fixed inset-0 z-40 bg-black/65 flex items-center justify-center p-2.5"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-[#1e140e] text-white rounded-3xl border-2 border-[#ffcc22]/45 shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-[#2a1b12] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg">
              <Icone n="pergaminho" />
            </span>
            <h2 className="font-black text-sm sm:text-base truncate">Missões & História Musical</h2>
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            <button
              type="button"
              onClick={() => setAba('historia')}
              className={`px-2.5 h-8 rounded-xl text-[11px] font-black transition-colors ${
                aba === 'historia' ? 'bg-[#ff6b00] text-white' : 'bg-white/10 text-white/80'
              }`}
            >
              <Icone n="livro" /> História ({qtdFeitasHist}/{totalHist})
            </button>
            <button
              type="button"
              onClick={() => setAba('tutorial')}
              className={`px-2.5 h-8 rounded-xl text-[11px] font-black transition-colors ${
                aba === 'tutorial' ? 'bg-[#ff6b00] text-white' : 'bg-white/10 text-white/80'
              }`}
            >
              <Icone n="pino" /> Tutorial {tutTerminado ? 'ok' : ''}
            </button>
            <button
              type="button"
              onClick={() => setAba('diarias')}
              className={`px-2.5 h-8 rounded-xl text-[11px] font-black transition-colors ${
                aba === 'diarias' ? 'bg-[#ff6b00] text-white' : 'bg-white/10 text-white/80'
              }`}
            >
              <Icone n="sol" /> Diárias ({completasDiarias}/{MISSOES_DIARIAS.length})
            </button>
            <button
              type="button"
              onClick={() => setAba('guia')}
              className={`px-2.5 h-8 rounded-xl text-[11px] font-black transition-colors ${
                aba === 'guia' ? 'bg-[#ff6b00] text-white' : 'bg-white/10 text-white/80'
              }`}
            >
              <Icone n="nota" /> Guia
            </button>
            <button
              type="button"
              onClick={onFechar}
              className="w-8 h-8 rounded-xl bg-white/10 text-white font-bold text-sm ml-0.5"
              aria-label="Fechar missões"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-3 space-y-2.5" style={{ touchAction: 'pan-y' }}>
          {aba === 'historia' && (
            <>
              {/* Barra geral da campanha */}
              <div className="rounded-2xl p-2.5 bg-gradient-to-r from-[#2c1c11] to-[#1e140e] border border-[#ffcc22]/35 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-black text-xs text-[#ffe066]">
                      <Icone n="coroa" /> A Partitura Perdida de Accord Land
                    </p>
                    <p className="text-[11px] text-white/75 leading-tight">
                      {missaoHistAtiva
                        ? `Próxima: Cap. ${missaoHistAtiva.capitulo} · ${missaoHistAtiva.titulo} (${missaoHistAtiva.localDica})`
                        : 'Parabéns! Você restaurou todas as 7 páginas da Grande Partitura Popular!'}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-[#ffcc22]/20 border border-[#ffcc22]/45 text-[#ffe066] text-[10.5px] font-black tabular-nums shrink-0">
                    {qtdFeitasHist}/{totalHist}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-black/50 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#ff6b00] to-[#ffe066] transition-all"
                    style={{ width: `${Math.round((qtdFeitasHist / Math.max(1, totalHist)) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Seletor dos 7 capítulos */}
              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {CAPITULOS_HISTORIA.map(cap => {
                  const list = missoesDoCapitulo(cap.numero);
                  const okCount = list.filter(m => feitasHist.has(m.id)).length;
                  const completo = okCount === list.length;
                  const ativo = capSel === cap.numero;
                  const temAtiva = missaoHistAtiva?.capitulo === cap.numero;
                  return (
                    <button
                      key={cap.numero}
                      type="button"
                      onClick={() => setCapSel(cap.numero)}
                      className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-black flex items-center gap-1 shrink-0 transition ${
                        ativo
                          ? 'bg-[#3b2412] border-[#ffcc22] text-[#ffe066]'
                          : completo
                            ? 'bg-emerald-950/45 border-emerald-500/40 text-emerald-200'
                            : temAtiva
                              ? 'bg-[#2a1c13] border-[#ff6b00]/65 text-white'
                              : 'bg-white/5 border-white/10 text-white/70'
                      }`}
                    >
                      <Icone n={completo ? 'ok' : cap.icone} tam={13} />
                      <span>Cap.{cap.numero}</span>
                    </button>
                  );
                })}
              </div>

              {/* Cabeçalho do capítulo selecionado */}
              <div
                className="rounded-2xl p-2.5 border bg-black/25 flex flex-wrap items-center justify-between gap-2"
                style={{ borderColor: `${capAtualDef.cor}55` }}
              >
                <div className="min-w-0">
                  <p className="font-black text-xs sm:text-sm" style={{ color: capAtualDef.cor }}>
                    <Icone n={capAtualDef.icone} /> Capítulo {capAtualDef.numero}: {capAtualDef.titulo}
                  </p>
                  <p className="text-[11px] text-white/80 leading-snug">{capAtualDef.tema}</p>
                </div>
                {npcCap && (
                  <span className="px-2.5 py-1 rounded-xl bg-white/8 border border-white/10 text-[10.5px] font-bold text-white/90 shrink-0">
                    <Icone n="pino" /> {npcCap.nome} · {npcCap.localNome}
                  </span>
                )}
              </div>

              {/* Lista das 3 missões do capítulo */}
              <div className="space-y-2">
                {missoesCap.map(m => {
                  const feita = feitasHist.has(m.id);
                  const atual = missaoHistAtiva?.id === m.id;
                  const bloqueada = !feita && !atual;
                  const armPremio = m.recompensa.armaduraId ? obterArmaduraPorId(m.recompensa.armaduraId) : undefined;
                  const rarArma = m.recompensa.armaRaridade;
                  return (
                    <div
                      key={m.id}
                      className={`rounded-2xl p-2.5 border flex items-start justify-between gap-2.5 ${
                        atual
                          ? 'bg-[#2e1e12] border-[#ffcc22]'
                          : feita
                            ? 'bg-emerald-950/25 border-emerald-500/35'
                            : 'bg-white/5 border-white/10 opacity-60'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-xl bg-black/35 flex items-center justify-center shrink-0 mt-0.5">
                          <Icone n={bloqueada ? 'cadeado' : feita ? 'ok' : m.icone} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-black text-[#ffcc22]">MISSÃO {m.ordem}</span>
                            <p className="font-black text-xs truncate">{m.titulo}</p>
                          </div>
                          <p className="text-[11px] text-white/75 leading-tight">{m.subtitulo}</p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                            <span className="px-1.5 py-0.5 rounded-md bg-sky-500/20 text-sky-200">
                              <Icone n="estrela" /> +{m.recompensa.xp.toLocaleString('pt-BR')} XP
                            </span>
                            <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-[#ffe066]">
                              <Icone n="moeda" /> +{m.recompensa.coins.toLocaleString('pt-BR')}
                            </span>
                            {armPremio && (
                              <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200">
                                <Icone n="escudo" /> {armPremio.nome}
                              </span>
                            )}
                            {rarArma && (
                              <span
                                className="px-1.5 py-0.5 rounded-md"
                                style={{
                                  background: RARIDADE_INFO[rarArma].fundo,
                                  color: RARIDADE_INFO[rarArma].cor,
                                }}
                              >
                                <Icone n="espada" /> {NOME_ARMA_RAR[rarArma] || 'Arma'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {feita ? (
                          <span className="px-2.5 py-1 rounded-xl bg-emerald-600/30 text-emerald-300 text-[10.5px] font-black">
                            <Icone n="ok" /> Feita
                          </span>
                        ) : atual ? (
                          <span className="px-2.5 py-1 rounded-xl bg-[#ff6b00] text-white text-[10.5px] font-black">
                            Fale com {npcCap?.nome.split(' ')[0]}
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded-xl bg-white/10 text-white/60 text-[10px] font-bold">
                            Em breve
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {aba === 'tutorial' && (
            <>
              {MISSOES_TUTORIAL.map((def, idx) => {
                const it = missoes.tutorial[def.id];
                const completa = it.prog >= def.meta;
                const atual = passoAtivo?.id === def.id;
                const bloqueada = !completa && !atual;
                const pct = Math.min(100, Math.round((it.prog / def.meta) * 100));

                return (
                  <div
                    key={def.id}
                    className={`rounded-2xl p-2.5 border flex items-center justify-between gap-3 ${
                      completa && !it.resgatada
                        ? 'bg-[#362611] border-[#ffcc22]'
                        : atual
                          ? 'bg-[#2a1c13] border-[#ff6b00]/70'
                          : 'bg-white/5 border-white/10'
                    } ${bloqueada ? 'opacity-55' : ''}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-black/30 flex items-center justify-center text-lg shrink-0">
                        <Icone n={bloqueada ? 'cadeado' : def.icone} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-black text-[#ffcc22]">PASSO {idx + 1}</span>
                          <p className="font-black text-xs truncate">{def.titulo}</p>
                        </div>
                        <p className="text-[11px] text-white/75 leading-tight">{def.descricao}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-black/45 overflow-hidden max-w-[140px]">
                            <div
                              className="h-full bg-gradient-to-r from-[#ff6b00] to-[#ffcc22]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-white/80">
                            {it.prog}/{def.meta}
                          </span>
                          <span className="text-[10px] font-bold text-[#ffe066]">
                            <Icone n="estrela" />+{def.xp} · <Icone n="moeda" />+{def.coins}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0">
                      {it.resgatada ? (
                        <span className="px-2.5 py-1.5 rounded-xl bg-emerald-600/30 text-emerald-300 text-[11px] font-black">
                          <Icone n="ok" /> Feito
                        </span>
                      ) : completa ? (
                        <button
                          type="button"
                          onClick={() => onResgatar('tutorial', def.id)}
                          className="px-3 h-9 rounded-xl bg-gradient-to-b from-[#ffe066] to-[#f9a825] text-[#2b1a00] font-black text-xs shadow"
                        >
                          Resgatar
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded-xl bg-white/10 text-white/70 text-[10px] font-bold">
                          {atual ? 'Ativa' : 'Em breve'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {aba === 'diarias' && (
            <>
              <div
                className={`rounded-2xl p-2.5 border flex items-center justify-between gap-3 ${
                  todasDiariasOk && !missoes.bonusDiarioResgatado
                    ? 'bg-[#362611] border-[#ffcc22]'
                    : 'bg-white/5 border-[#ffcc22]/25'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#ffcc22]/20 flex items-center justify-center text-lg shrink-0">
                    <Icone n="presente" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-black text-xs text-[#ffe066]">{BONUS_DIARIO.titulo}</p>
                    <p className="text-[11px] text-white/75">
                      Complete todas as {MISSOES_DIARIAS.length} diárias de hoje ({completasDiarias}/{MISSOES_DIARIAS.length}) ·{' '}
                      <Icone n="estrela" />+{BONUS_DIARIO.xp} · <Icone n="moeda" />+{BONUS_DIARIO.coins}
                    </p>
                  </div>
                </div>
                <div className="shrink-0">
                  {missoes.bonusDiarioResgatado ? (
                    <span className="px-2.5 py-1.5 rounded-xl bg-emerald-600/30 text-emerald-300 text-[11px] font-black">
                      <Icone n="ok" /> Resgatado
                    </span>
                  ) : todasDiariasOk ? (
                    <button
                      type="button"
                      onClick={() => onResgatar('bonus')}
                      className="px-3 h-9 rounded-xl bg-gradient-to-b from-[#ffe066] to-[#f9a825] text-[#2b1a00] font-black text-xs shadow"
                    >
                      Resgatar!
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 rounded-xl bg-white/10 text-white/70 text-[10px] font-bold">
                      {completasDiarias}/{MISSOES_DIARIAS.length}
                    </span>
                  )}
                </div>
              </div>

              {MISSOES_DIARIAS.map(def => {
                const it = missoes.diarias[def.id];
                const completa = it.prog >= def.meta;
                const pct = Math.min(100, Math.round((it.prog / def.meta) * 100));

                return (
                  <div
                    key={def.id}
                    className={`rounded-2xl p-2.5 border flex items-center justify-between gap-3 ${
                      completa && !it.resgatada
                        ? 'bg-[#362611] border-[#ffcc22]'
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-black/30 flex items-center justify-center text-lg shrink-0">
                        <Icone n={def.icone} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-black text-xs truncate">{def.titulo}</p>
                        <p className="text-[11px] text-white/75 leading-tight">{def.descricao}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-black/45 overflow-hidden max-w-[140px]">
                            <div
                              className="h-full bg-gradient-to-r from-[#42a5f5] to-[#80d8ff]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-white/80">
                            {it.prog}/{def.meta}
                          </span>
                          <span className="text-[10px] font-bold text-[#ffe066]">
                            <Icone n="estrela" />+{def.xp} · <Icone n="moeda" />+{def.coins}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0">
                      {it.resgatada ? (
                        <span className="px-2.5 py-1.5 rounded-xl bg-emerald-600/30 text-emerald-300 text-[11px] font-black">
                          <Icone n="ok" /> Feito
                        </span>
                      ) : completa ? (
                        <button
                          type="button"
                          onClick={() => onResgatar('diaria', def.id)}
                          className="px-3 h-9 rounded-xl bg-gradient-to-b from-[#ffe066] to-[#f9a825] text-[#2b1a00] font-black text-xs shadow"
                        >
                          Resgatar
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded-xl bg-white/10 text-white/70 text-[10px] font-bold">
                          Em andamento
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {aba === 'guia' && (
            <div className="space-y-3">
              {/* Dica musical interativa */}
              <div className="rounded-2xl p-3 bg-gradient-to-br from-[#2b1f3b] to-[#1b1426] border border-purple-400/40 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-black uppercase tracking-wider text-purple-200">
                    <Icone n={dicaAtual.icone} /> Dica de Teoria Popular · {dicaAtual.titulo}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDicaIdx(i => (i + 1) % DICAS_MUSICAIS.length)}
                    className="px-2.5 h-7 rounded-xl bg-white/12 text-white font-black text-[10.5px] active:scale-95 shrink-0"
                  >
                    <Icone n="ciclo" /> Outra dica
                  </button>
                </div>
                <p className="text-xs text-[#fff8e1] leading-relaxed">{dicaAtual.texto}</p>
              </div>

              {/* Bestiário Musical: Monstros */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#ffe066]">
                  <Icone n="monstro" /> Bestiário Musical · Monstros das Lands
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {monstrosLista.map(m => (
                    <div
                      key={m.id}
                      className="rounded-xl p-2 bg-white/[0.05] border border-white/10 space-y-0.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
                          style={{ background: m.corBase }}
                        />
                        <p className="font-black text-xs text-white truncate">{m.nome}</p>
                      </div>
                      <p className="text-[10.5px] text-white/75 leading-snug">{m.conceitoMusical}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bestiário Musical: Bosses */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                  <Icone n="coroa" /> Conceitos dos Bosses Musicais
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {BOSSES_LISTA.map(b => (
                    <div
                      key={b.id}
                      className="rounded-xl p-2 bg-black/30 border border-amber-400/25 space-y-0.5"
                    >
                      <p className="font-black text-xs text-amber-200 truncate">
                        <Icone n={b.icone} /> {b.nome} · <span className="text-white/60 font-bold">{b.titulo}</span>
                      </p>
                      <p className="text-[10.5px] text-white/80 leading-snug">{b.conceitoMusical}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ModalQuiz({
  pergunta,
  onResponder,
  onProxima,
  onFechar,
}: {
  pergunta: PerguntaQuiz;
  onResponder: (acertou: boolean) => void;
  onProxima: () => void;
  onFechar: () => void;
}) {
  const [escolhida, setEscolhida] = useState<number | null>(null);
  const respondeu = escolhida !== null;
  const acertou = escolhida === pergunta.correta;

  const clicar = (idx: number) => {
    if (respondeu) return;
    setEscolhida(idx);
    onResponder(idx === pergunta.correta);
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/65 flex items-center justify-center p-3"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-lg max-h-[88vh] bg-[#1e140e] text-white rounded-3xl border-2 border-[#ffcc22]/50 shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#2c2440] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-lg">
              <Icone n="nota" />
            </span>
            <h2 className="font-black text-sm">Maestro Quiz · Teoria Musical Popular</h2>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="w-8 h-8 rounded-xl bg-white/15 text-white font-bold text-sm"
            aria-label="Fechar quiz"
          >
            ✕
          </button>
        </div>

        <div className="p-3.5 overflow-y-auto space-y-3" style={{ touchAction: 'pan-y' }}>
          <p className="text-sm sm:text-base font-black leading-snug text-[#fff8e1]">
            {pergunta.pergunta}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {pergunta.opcoes.map((op, i) => {
              let estilo = 'bg-white/10 border-white/15 text-white hover:bg-white/15';
              if (respondeu) {
                if (i === pergunta.correta) {
                  estilo = 'bg-emerald-600 border-emerald-300 text-white';
                } else if (i === escolhida) {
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
                  onClick={() => clicar(i)}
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
            <div className="rounded-2xl p-2.5 bg-black/35 border border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs leading-snug flex-1 min-w-[180px]">
                <p className={`font-black ${acertou ? 'text-emerald-300' : 'text-rose-300'}`}>
                  {acertou ? 'Acertou! +15 XP · +40 moedas' : 'Quase lá! Aprenda com a dica:'}
                </p>
                <p className="text-white/80 mt-0.5">{pergunta.dica}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onFechar}
                  className="px-3 h-9 rounded-xl bg-white/10 text-white font-bold text-xs"
                >
                  Sair
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEscolhida(null);
                    onProxima();
                  }}
                  className="px-3.5 h-9 rounded-xl bg-[#ff6b00] border border-[#ffcc22] text-white font-black text-xs"
                >
                  Próxima <Icone n="play" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
