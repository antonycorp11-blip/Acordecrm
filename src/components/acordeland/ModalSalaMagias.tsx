import { useEffect, useRef, useState } from 'react';
import { desenharIconeArma } from './armasDesenho';
import {
  CLASSES_INFO,
  ITENS_RAID_LISTA,
  ITENS_RAID_MAPA,
  RARIDADE_INFO,
  armasDaClasse,
  obterSkillsDaClasse,
  verificarRequisitos,
  type ArmaDef,
  type ClasseId,
  type CustoRaid,
  type InventarioRaid,
  type ItemRaidId,
  type SkillCatalogo,
} from './classes';
import type { KitInstrumento } from './instrumentos';
import { Icone } from './Icone';
export type AbaSalaMagias = 'magias' | 'forja';

function IconeArmaForja({ arma }: { arma: ArmaDef }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    desenharIconeArma(ctx, arma, cv.width, cv.height, 1200);
  }, [arma]);

  return (
    <canvas
      ref={ref}
      width={44}
      height={44}
      className="w-full h-full block"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

function ChipsCusto({
  nivel,
  moedas,
  itensRaid,
  nivelMin,
  custoMoedas,
  custoItens,
}: {
  nivel: number;
  moedas: number;
  itensRaid: InventarioRaid;
  nivelMin: number;
  custoMoedas: number;
  custoItens: CustoRaid;
}) {
  const entradas = Object.entries(custoItens).filter(([, q]) => (q || 0) > 0) as [ItemRaidId, number][];
  return (
    <div className="flex flex-wrap items-center gap-1 text-[10px] font-bold">
      <span
        className={`px-1.5 py-0.5 rounded-md ${
          nivel >= nivelMin ? 'bg-white/10 text-white/85' : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
        }`}
      >
        Nv {nivelMin}
      </span>
      {custoMoedas > 0 && (
        <span
          className={`px-1.5 py-0.5 rounded-md ${
            moedas >= custoMoedas ? 'bg-amber-950/70 text-[#ffe066]' : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
          }`}
        >
          <Icone n="moeda" /> {custoMoedas.toLocaleString('pt-BR')}
        </span>
      )}
      {entradas.map(([id, qtd]) => {
        const info = ITENS_RAID_MAPA[id];
        const tenho = itensRaid[id] || 0;
        const ok = tenho >= qtd;
        return (
          <span
            key={id}
            className={`px-1.5 py-0.5 rounded-md ${
              ok ? 'bg-purple-950/80 text-purple-200' : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
            }`}
            title={info.nome}
          >
            <Icone n={info.icone} /> {tenho}/{qtd} {info.nomeCurto}
          </span>
        );
      })}
    </div>
  );
}

export function ModalSalaMagias({
  abaInicial,
  classe,
  kit,
  nivel,
  moedas,
  itensRaid,
  armasDesbloqueadas,
  armaEquipada,
  skillsDesbloqueadas,
  skillsEquipadas,
  onDesbloquearSkill,
  onEquiparSkill,
  onDesbloquearArma,
  onEquiparArma,
  onFechar,
}: {
  abaInicial: AbaSalaMagias;
  classe: ClasseId;
  kit: KitInstrumento;
  nivel: number;
  moedas: number;
  itensRaid: InventarioRaid;
  armasDesbloqueadas: string[];
  armaEquipada: string;
  skillsDesbloqueadas: string[];
  skillsEquipadas: [string, string];
  onDesbloquearSkill: (sk: SkillCatalogo) => void;
  onEquiparSkill: (skillId: string, slot: 0 | 1) => void;
  onDesbloquearArma: (arma: ArmaDef) => void;
  onEquiparArma: (armaId: string) => void;
  onFechar: () => void;
}) {
  const [aba, setAba] = useState<AbaSalaMagias>(abaInicial);
  const classeInfo = CLASSES_INFO[classe];
  const skills = obterSkillsDaClasse(classe, kit);
  const armas = armasDaClasse(classe);
  const setSkillsDesb = new Set(skillsDesbloqueadas);
  const setArmasDesb = new Set(armasDesbloqueadas);

  return (
    <div
      className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-2"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] bg-[#1b1224] text-white rounded-3xl border-2 border-[#a855f7]/60 shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-3.5 py-2 bg-[#281838] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Icone n={aba === 'magias' ? 'orbe' : 'martelo'} tam={18} />
            <div className="min-w-0">
              <h2 className="font-black text-sm sm:text-base leading-tight truncate">
                {aba === 'magias' ? 'Arquimaga Clave · Magias' : 'Ferreiro Bemol · Forja'}
              </h2>
              <p className="text-[10px] text-white/75 truncate">
                <Icone n={classeInfo.icone} /> {classeInfo.nome} ({classeInfo.armaNome}) · Nível {nivel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex rounded-xl bg-black/35 p-0.5 border border-white/10">
              <button
                type="button"
                onClick={() => setAba('magias')}
                className={`px-2.5 h-7 rounded-lg text-xs font-black ${
                  aba === 'magias' ? 'bg-[#7c3aed] text-white' : 'text-white/70'
                }`}
              >
                <Icone n="orbe" /> Magias
              </button>
              <button
                type="button"
                onClick={() => setAba('forja')}
                className={`px-2.5 h-7 rounded-lg text-xs font-black ${
                  aba === 'forja' ? 'bg-[#ea580c] text-white' : 'text-white/70'
                }`}
              >
                <Icone n="martelo" /> Forja
              </button>
            </div>
            <button
              type="button"
              onClick={onFechar}
              className="w-8 h-8 rounded-xl bg-white/10 text-white font-bold text-sm"
              aria-label="Fechar Sala das Magias"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Barra de recursos (Moedas + Itens de Raid) */}
        <div className="px-3.5 py-1.5 bg-black/30 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-lg bg-amber-950/80 border border-amber-400/40 text-[#ffe066] font-black">
              <Icone n="moeda" /> {moedas.toLocaleString('pt-BR')}
            </span>
            {ITENS_RAID_LISTA.map(it => (
              <span
                key={it.id}
                className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 font-bold flex items-center gap-1"
                title={`${it.nome}: ${it.descricao}`}
              >
                <span><Icone n={it.icone} /></span>
                <span className="text-white/75 hidden sm:inline">{it.nomeCurto}:</span>
                <span className="font-black" style={{ color: it.cor }}>
                  {itensRaid[it.id] || 0}
                </span>
              </span>
            ))}
          </div>
          <span className="text-[10px] text-white/60">
            Itens caem de baús e monstros raros
          </span>
        </div>

        {/* Conteúdo com rolagem */}
        <div
          className="flex-1 overflow-y-auto overscroll-contain p-3"
          style={{ touchAction: 'pan-y' }}
        >
          {aba === 'magias' ? (
            <div className="space-y-2.5">
              {/* Resumo das 2 skills ativas */}
              <div className="rounded-2xl px-3 py-2 bg-[#2c1c42] border border-[#c084fc]/35 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-black text-[#e9d5ff]"><Icone n="brilho" /> Magias equipadas nos botões:</span>
                <div className="flex items-center gap-2">
                  {[0, 1].map(idx => {
                    const id = skillsEquipadas[idx];
                    const sk = skills.find(s => s.id === id);
                    return (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-xl bg-black/35 border border-white/15 font-black text-[11px] flex items-center gap-1"
                      >
                        <span className="text-[#ffe066]">Botão {idx + 1}:</span>
                        <Icone n={sk?.icone || 'nota'} />
                        <span>{sk?.nomeCurto || id}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {skills.map(sk => {
                  const desbloqueada = setSkillsDesb.has(sk.id);
                  const noSlot1 = skillsEquipadas[0] === sk.id;
                  const noSlot2 = skillsEquipadas[1] === sk.id;
                  const equipada = noSlot1 || noSlot2;
                  const req = verificarRequisitos(nivel, moedas, itensRaid, sk.nivelMin, sk.moedas, sk.itensRaid);

                  return (
                    <div
                      key={sk.id}
                      className={`rounded-2xl p-2.5 border flex flex-col justify-between gap-2 ${
                        equipada
                          ? 'bg-[#2e1e45] border-[#ffcc22]/80'
                          : desbloqueada
                            ? 'bg-white/5 border-white/15'
                            : 'bg-black/25 border-white/10'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border-2 border-white/25 shadow"
                          style={{
                            background: `linear-gradient(to bottom, ${sk.corClaro}, ${sk.cor})`,
                          }}
                        >
                          <Icone n={sk.icone} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-black text-xs sm:text-sm leading-tight truncate">
                              {sk.nome}
                            </p>
                            <span className="text-[10px] font-bold text-white/65 shrink-0">
                              <Icone n="ampulheta" /> {sk.recarga.toFixed(1)}s
                            </span>
                          </div>
                          <p className="text-[11px] text-white/75 leading-snug mt-0.5">
                            {sk.descricao}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                        {desbloqueada ? (
                          <>
                            <span className="text-[10px] font-black text-emerald-300">
                              {noSlot1 ? 'No Botão 1' : noSlot2 ? 'No Botão 2' : 'Desbloqueada'}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={noSlot1}
                                onClick={() => onEquiparSkill(sk.id, 0)}
                                data-tutorial="equipar_magia"
                                className={`px-2.5 h-7 rounded-lg text-[11px] font-black ${
                                  noSlot1
                                    ? 'bg-[#ffcc22] text-[#2b1a00]'
                                    : 'bg-white/15 text-white active:scale-95'
                                }`}
                              >
                                {noSlot1 ? 'Slot 1' : 'Equipar 1'}
                              </button>
                              <button
                                type="button"
                                disabled={noSlot2}
                                onClick={() => onEquiparSkill(sk.id, 1)}
                                data-tutorial="equipar_magia"
                                className={`px-2.5 h-7 rounded-lg text-[11px] font-black ${
                                  noSlot2
                                    ? 'bg-[#ffcc22] text-[#2b1a00]'
                                    : 'bg-white/15 text-white active:scale-95'
                                }`}
                              >
                                {noSlot2 ? 'Slot 2' : 'Equipar 2'}
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <ChipsCusto
                              nivel={nivel}
                              moedas={moedas}
                              itensRaid={itensRaid}
                              nivelMin={sk.nivelMin}
                              custoMoedas={sk.moedas}
                              custoItens={sk.itensRaid}
                            />
                            <button
                              type="button"
                              disabled={!req.ok}
                              onClick={() => onDesbloquearSkill(sk)}
                              data-tutorial="desbloquear_magia"
                              className={`px-3 h-7 rounded-lg text-[11px] font-black shrink-0 ${
                                req.ok
                                  ? 'bg-gradient-to-b from-[#ffe066] to-[#f9a825] text-[#2b1a00] shadow'
                                  : 'bg-white/10 text-white/40'
                              }`}
                            >
                              Desbloquear
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : aba === 'forja' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {armas.map(arma => {
                const desbloqueada = setArmasDesb.has(arma.id);
                const equipada = armaEquipada === arma.id;
                const rar = RARIDADE_INFO[arma.raridade];
                const req = verificarRequisitos(
                  nivel,
                  moedas,
                  itensRaid,
                  arma.nivelMin,
                  arma.moedas,
                  arma.itensRaid,
                );

                return (
                  <div
                    key={arma.id}
                    className="rounded-2xl p-2.5 border flex flex-col justify-between gap-2"
                    style={{
                      background: equipada ? 'rgba(250,204,21,0.12)' : rar.fundo,
                      borderColor: equipada ? '#facc15' : rar.borda,
                    }}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border-2 shadow relative overflow-hidden p-0.5"
                        style={{
                          background:
                            arma.raridade === 'lendaria'
                              ? 'radial-gradient(circle at 50% 40%, rgba(250,204,21,0.38), rgba(30,20,10,0.92))'
                              : arma.raridade === 'epica'
                                ? 'radial-gradient(circle at 50% 40%, rgba(192,132,252,0.34), rgba(24,14,38,0.92))'
                                : arma.raridade === 'rara'
                                  ? 'radial-gradient(circle at 50% 40%, rgba(56,189,248,0.32), rgba(12,24,42,0.92))'
                                  : arma.raridade === 'incomum'
                                    ? 'radial-gradient(circle at 50% 40%, rgba(74,222,128,0.28), rgba(12,30,20,0.92))'
                                    : 'radial-gradient(circle at 50% 40%, rgba(148,163,184,0.25), rgba(20,22,28,0.92))',
                          borderColor: arma.brilho || rar.cor,
                        }}
                      >
                        <IconeArmaForja arma={arma} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="font-black text-xs sm:text-sm leading-tight truncate">
                            {arma.nome}
                          </p>
                          <span
                            className="px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase shrink-0 bg-black/40"
                            style={{ color: rar.cor }}
                          >
                            {rar.nome}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] font-bold text-white/85 mt-1">
                          <span><Icone n="espada" /> +{arma.dano} dano</span>
                          <span><Icone n="raio" /> {arma.velocidade.toFixed(2)}x vel</span>
                          <span><Icone n="regua" /> {arma.alcance} alc</span>
                        </div>
                        <p className="text-[10px] text-[#ffe066] font-bold mt-0.5 leading-tight">
                          <Icone n="brilho" /> {arma.bonus.descricao}
                        </p>
                        {arma.notaMusical && (
                          <p className="text-[9.5px] text-white/70 mt-0.5 leading-snug">
                            <Icone n="nota" /> {arma.notaMusical}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                      {desbloqueada ? (
                        <>
                          <span className="text-[10px] font-black text-emerald-300">
                            {equipada ? 'Equipada' : 'Na mochila'}
                          </span>
                          <button
                            type="button"
                            disabled={equipada}
                            onClick={() => onEquiparArma(arma.id)}
                            data-tutorial="equipar_arma"
                            className={`px-3.5 h-7 rounded-lg text-[11px] font-black ${
                              equipada
                                ? 'bg-[#ffcc22] text-[#2b1a00]'
                                : 'bg-[#ff6b00] text-white active:scale-95'
                            }`}
                          >
                            {equipada ? 'Equipada' : 'Equipar'}
                          </button>
                        </>
                      ) : (
                        <>
                          <ChipsCusto
                            nivel={nivel}
                            moedas={moedas}
                            itensRaid={itensRaid}
                            nivelMin={arma.nivelMin}
                            custoMoedas={arma.moedas}
                            custoItens={arma.itensRaid}
                          />
                          <button
                            type="button"
                            disabled={!req.ok}
                            onClick={() => onDesbloquearArma(arma)}
                            data-tutorial="forjar_arma"
                            className={`px-3 h-7 rounded-lg text-[11px] font-black shrink-0 ${
                              req.ok
                                ? 'bg-gradient-to-b from-[#ffe066] to-[#f9a825] text-[#2b1a00] shadow'
                                : 'bg-white/10 text-white/40'
                            }`}
                          >
                            Forjar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
