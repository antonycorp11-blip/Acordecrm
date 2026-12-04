import { useState } from 'react';
import {
  BONUS_DIARIO,
  MISSOES_DIARIAS,
  MISSOES_TUTORIAL,
  passoTutorialAtual,
  todasDiariasCompletas,
  tutorialConcluidoEResgatado,
  type EstadoMissoes,
} from './missoes';
import type { PerguntaQuiz } from './quiz';

import { Icone } from './Icone';
export function PainelMissoes({
  missoes,
  onResgatar,
  onFechar,
}: {
  missoes: EstadoMissoes;
  onResgatar: (tipo: 'tutorial' | 'diaria' | 'bonus', id?: string) => void;
  onFechar: () => void;
}) {
  const tutResgate = MISSOES_TUTORIAL.some(d => missoes.tutorial[d.id].prog >= d.meta && !missoes.tutorial[d.id].resgatada);
  const tutTerminado = tutorialConcluidoEResgatado(missoes);
  const [aba, setAba] = useState<'tutorial' | 'diarias'>(() => (!tutTerminado || tutResgate ? 'tutorial' : 'diarias'));

  const passoAtivo = passoTutorialAtual(missoes);
  const completasDiarias = MISSOES_DIARIAS.filter(d => missoes.diarias[d.id].prog >= d.meta).length;
  const todasDiariasOk = todasDiariasCompletas(missoes);

  return (
    <div
      className="fixed inset-0 z-40 bg-black/65 flex items-center justify-center p-3"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-lg max-h-[86vh] bg-[#1e140e] text-white rounded-3xl border-2 border-[#ffcc22]/40 shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#2a1b12] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-lg"><Icone n="pergaminho" /></span>
            <h2 className="font-black text-base">Missões Musicais</h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAba('tutorial')}
              className={`px-3 h-8 rounded-xl text-xs font-black transition-colors ${
                aba === 'tutorial' ? 'bg-[#ff6b00] text-white' : 'bg-white/10 text-white/80'
              }`}
            >
              <Icone n="pino" /> Tutorial {tutTerminado ? 'ok' : ''}
            </button>
            <button
              type="button"
              onClick={() => setAba('diarias')}
              className={`px-3 h-8 rounded-xl text-xs font-black transition-colors ${
                aba === 'diarias' ? 'bg-[#ff6b00] text-white' : 'bg-white/10 text-white/80'
              }`}
            >
              <Icone n="sol" /> Diárias ({completasDiarias}/{MISSOES_DIARIAS.length})
            </button>
            <button
              type="button"
              onClick={onFechar}
              className="w-8 h-8 rounded-xl bg-white/10 text-white font-bold text-sm ml-1"
              aria-label="Fechar missões"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {aba === 'tutorial' ? (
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
          ) : (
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
                      Complete todas as {MISSOES_DIARIAS.length} diárias de hoje ({completasDiarias}/{MISSOES_DIARIAS.length}) · <Icone n="estrela" />+{BONUS_DIARIO.xp} · <Icone n="moeda" />+{BONUS_DIARIO.coins}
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
            <span className="text-lg"><Icone n="nota" /></span>
            <h2 className="font-black text-sm">Maestro Quiz · Pergunta Musical</h2>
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

        <div className="p-3.5 overflow-y-auto space-y-3">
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
                  {acertou ? 'Acertou! +4 XP · +15 moedas' : 'Quase lá!'}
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
