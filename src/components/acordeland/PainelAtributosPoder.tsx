import { useState } from 'react';
import { defesaTotal } from './armaduras';
import {
  INFO_ATRIBUTOS,
  calcularStatus,
  textoEfeitoAtributo,
  type Atributos,
  type ChaveAtributo,
} from './atributos';
import type { ArmaDef, ClasseInfo, SkillCatalogo } from './classes';
import type { KitInstrumento } from './instrumentos';
import { calcularPoder, type EquipArmaduras } from './ranking';

import { Icone } from './Icone';
export function PainelAtributosPoder({
  nivel,
  atributos,
  pontosLivres,
  kit,
  classeInfo,
  arma,
  armadurasEquipadas,
  skillsEquipadas,
  onConfirmar,
  onFechar,
}: {
  nivel: number;
  atributos: Atributos;
  pontosLivres: number;
  kit: KitInstrumento;
  classeInfo?: ClasseInfo | null;
  arma?: ArmaDef | null;
  armadurasEquipadas?: EquipArmaduras;
  skillsEquipadas?: [SkillCatalogo, SkillCatalogo];
  onConfirmar: (novos: Atributos, novosLivres: number) => void;
  onFechar: () => void;
}) {
  const [rascunho, setRascunho] = useState<Atributos>(() => ({ ...atributos }));
  const [livres, setLivres] = useState<number>(pontosLivres);

  const alterou =
    rascunho.forca !== atributos.forca ||
    rascunho.agilidade !== atributos.agilidade ||
    rascunho.vida !== atributos.vida ||
    rascunho.ritmo !== atributos.ritmo;

  const statusPreview = calcularStatus(nivel, rascunho);
  const poderAtual = calcularPoder({ nivel, atributos, arma, armadurasEquipadas });
  const poderPreview = calcularPoder({ nivel, atributos: rascunho, arma, armadurasEquipadas });
  const ganhoPoder = poderPreview - poderAtual;
  const defesa = defesaTotal(armadurasEquipadas);
  const reducaoPct = Math.round(Math.min(0.6, defesa / 200) * 100);

  const alterar = (chave: ChaveAtributo, delta: 1 | -1) => {
    if (delta === 1) {
      if (livres <= 0) return;
      setRascunho(prev => ({ ...prev, [chave]: prev[chave] + 1 }));
      setLivres(prev => prev - 1);
    } else {
      if (rascunho[chave] <= atributos[chave]) return;
      setRascunho(prev => ({ ...prev, [chave]: prev[chave] - 1 }));
      setLivres(prev => prev + 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/65 flex items-center justify-center p-2.5"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] bg-[#1e140e] text-white rounded-3xl border-2 border-[#ffcc22]/45 shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-2 bg-[#2a1b12] border-b border-white/10 shrink-0 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg"><Icone n="grafico" /></span>
            <h2 className="font-black text-sm sm:text-base truncate">Atributos · Nível {nivel}</h2>
            <span className="px-2 py-0.5 rounded-lg bg-white/10 text-[11px] font-bold text-white/90 shrink-0">
              {classeInfo ? `${classeInfo.nome}` : `${kit.nome}`}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className="px-2.5 py-1 rounded-xl bg-sky-500/20 border border-sky-400/45 text-sky-200 text-xs font-black tabular-nums flex items-center gap-1"
              title="Nível de Poder"
            >
              <span><Icone n="forca" /></span>
              <span>{poderPreview.toLocaleString('pt-BR')}</span>
              {ganhoPoder > 0 && (
                <span className="text-emerald-300 text-[10px]">+{ganhoPoder}</span>
              )}
            </span>
            <span
              className={`px-2.5 py-1 rounded-xl text-xs font-black ${
                livres > 0
                  ? 'bg-[#ffcc22] text-[#2b1a00]'
                  : 'bg-white/10 text-white/75'
              }`}
            >
              {livres} {livres === 1 ? 'ponto' : 'pontos'}
            </span>
            <button
              type="button"
              onClick={onFechar}
              className="w-8 h-8 rounded-xl bg-white/10 text-white font-bold text-sm"
              aria-label="Fechar atributos"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {INFO_ATRIBUTOS.map(info => {
              const valor = rascunho[info.chave];
              const ganho = valor - atributos[info.chave];
              const podeDiminuir = valor > atributos[info.chave];
              const podeAumentar = livres > 0;

              return (
                <div
                  key={info.chave}
                  className="rounded-2xl p-2.5 bg-white/5 border border-white/10 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0 bg-black/35 border border-white/10">
                        <Icone n={info.icone} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-black text-xs sm:text-sm leading-tight flex items-center gap-1.5">
                          <span>{info.nome}</span>
                          {ganho > 0 && (
                            <span className="text-[11px] font-black text-emerald-300">+{ganho}</span>
                          )}
                        </p>
                        <p className="text-[10px] text-white/70 leading-tight">{info.resumo}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={!podeDiminuir}
                        onClick={() => alterar(info.chave, -1)}
                        className={`w-8 h-8 rounded-xl font-black text-base flex items-center justify-center ${
                          podeDiminuir
                            ? 'bg-white/15 text-white active:scale-95'
                            : 'bg-white/5 text-white/25'
                        }`}
                        aria-label={`Diminuir ${info.nome}`}
                      >
                        −
                      </button>
                      <span
                        className="w-7 text-center font-black text-sm tabular-nums"
                        style={{ color: info.cor }}
                      >
                        {valor}
                      </span>
                      <button
                        type="button"
                        disabled={!podeAumentar}
                        onClick={() => alterar(info.chave, 1)}
                        data-tutorial="atributo"
                        className={`w-8 h-8 rounded-xl font-black text-base flex items-center justify-center ${
                          podeAumentar
                            ? 'bg-[#ff6b00] text-white active:scale-95'
                            : 'bg-white/5 text-white/25'
                        }`}
                        aria-label={`Aumentar ${info.nome}`}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="px-2 py-1 rounded-xl bg-black/35 text-[11px] font-bold text-[#ffe066]">
                    {textoEfeitoAtributo(info.chave, statusPreview)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl px-3 py-2 bg-black/30 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-white/85">
              <span>
                <b className="text-sky-300"><Icone n="forca" /> Nível de Poder:</b> {poderPreview.toLocaleString('pt-BR')}
              </span>
              <span>
                <b className="text-emerald-300"><Icone n="escudo" /> Armadura:</b> {defesa} def (-{reducaoPct}% dano)
              </span>
              {arma && (
                <span>
                  <b className="text-[#7dd3fc]"><Icone n="espada" /> {arma.nome}:</b> +{arma.dano} dano ({arma.bonus.descricao})
                </span>
              )}
              <span>
                <b className="text-[#ffe066]">
                  <Icone n={(skillsEquipadas?.[0] || kit.skill1).icone} /> {(skillsEquipadas?.[0] || kit.skill1).nome}:
                </b>{' '}
                {(skillsEquipadas?.[0] || kit.skill1).descricao}
              </span>
              <span>
                <b className="text-[#ffe066]">
                  <Icone n={(skillsEquipadas?.[1] || kit.skill2).icone} /> {(skillsEquipadas?.[1] || kit.skill2).nome}:
                </b>{' '}
                {(skillsEquipadas?.[1] || kit.skill2).descricao}
              </span>
            </div>
          </div>
        </div>

        <div className="px-4 py-2.5 bg-[#2a1b12] border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] text-white/70">Você ganha +3 pontos a cada novo nível.</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onFechar}
              className="px-3.5 h-9 rounded-xl bg-white/10 text-white font-bold text-xs"
            >
              Fechar
            </button>
            <button
              type="button"
              disabled={!alterou}
              onClick={() => {
                onConfirmar(rascunho, livres);
                onFechar();
              }}
              className={`px-4 h-9 rounded-xl font-black text-xs shadow ${
                alterou
                  ? 'bg-gradient-to-b from-[#ffe066] to-[#f9a825] text-[#2b1a00]'
                  : 'bg-white/10 text-white/40'
              }`}
            >
              Confirmar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
