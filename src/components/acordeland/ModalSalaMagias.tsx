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
import {
  ARMADURAS,
  CUSTO_FORJAR_ESPECIAIS,
  CUSTO_FORJAR_ESPECIAL_MOEDAS,
  CUSTO_FORJAR_FRAGMENTOS,
  CUSTO_FORJAR_MOEDAS,
  defesaTotal,
  equiparArmadura,
  forjarArmaduraAleatoria,
  lerFragmentosArmadura,
  type ArmadurasEquipadas,
  type EstadoFragmentosArmadura,
  type RaridadeArmadura,
  type ResultadoForjaArmadura,
} from './armaduras';

export type AbaSalaMagias = 'magias' | 'forja' | 'armaduras';

const ARMADURA_RARIDADE: Record<RaridadeArmadura, { nome: string; cor: string; fundo: string }> = {
  comum: { nome: 'Comum', cor: '#cbd5e1', fundo: '#334155' },
  rara: { nome: 'Rara', cor: '#93c5fd', fundo: '#1e3a8a' },
  epica: { nome: 'Épica', cor: '#e9d5ff', fundo: '#6b21a8' },
  lendaria: { nome: 'Lendária', cor: '#fef08a', fundo: '#a16207' },
};

function lerArmaduras(): {
  ids: string[];
  equipadas: ArmadurasEquipadas;
  coins?: number;
  frag: EstadoFragmentosArmadura;
} {
  try {
    const salvo = JSON.parse(localStorage.getItem('accordland_v1') || '{}') as {
      armadurasDesbloqueadas?: string[];
      armadurasEquipadas?: ArmadurasEquipadas;
      coins?: number;
    };
    return {
      ids: salvo.armadurasDesbloqueadas || [],
      equipadas: salvo.armadurasEquipadas || {},
      coins: salvo.coins,
      frag: lerFragmentosArmadura(),
    };
  } catch {
    return {
      ids: [],
      equipadas: {},
      coins: undefined,
      frag: { fragmentos: 0, especiais: 0, melhorRun: 1 },
    };
  }
}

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
          🪙 {custoMoedas.toLocaleString('pt-BR')}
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
            {info.icone} {tenho}/{qtd} {info.nomeCurto}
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
  const [inventarioArmaduras, setInventarioArmaduras] = useState(lerArmaduras);
  const [ultimaForja, setUltimaForja] = useState<ResultadoForjaArmadura | null>(null);
  useEffect(() => {
    const atualizar = () => setInventarioArmaduras(lerArmaduras());
    window.addEventListener('accordland_equip', atualizar);
    return () => window.removeEventListener('accordland_equip', atualizar);
  }, []);
  const handleForjarArmadura = (usarEspeciais: boolean) => {
    const res = forjarArmaduraAleatoria(usarEspeciais);
    setUltimaForja(res);
    setInventarioArmaduras(lerArmaduras());
  };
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
            <span className="text-lg">{aba === 'magias' ? '🔮' : aba === 'forja' ? '⚒️' : '🛡️'}</span>
            <div className="min-w-0">
              <h2 className="font-black text-sm sm:text-base leading-tight truncate">
                {aba === 'magias' ? 'Arquimaga Clave · Magias' : aba === 'forja' ? 'Ferreiro Bemol · Forja' : 'Ferreiro Bemol · Armaduras'}
              </h2>
              <p className="text-[10px] text-white/75 truncate">
                {classeInfo.icone} {classeInfo.nome} ({classeInfo.armaNome}) · Nível {nivel}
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
                🔮 Magias
              </button>
              <button
                type="button"
                onClick={() => setAba('forja')}
                className={`px-2.5 h-7 rounded-lg text-xs font-black ${
                  aba === 'forja' ? 'bg-[#ea580c] text-white' : 'text-white/70'
                }`}
              >
                ⚒️ Forja
              </button>
              <button
                type="button"
                onClick={() => setAba('armaduras')}
                className={`px-2.5 h-7 rounded-lg text-xs font-black ${aba === 'armaduras' ? 'bg-[#2563eb] text-white' : 'text-white/70'}`}
              >
                🛡️ Armaduras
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
              🪙 {(aba === 'armaduras' ? (inventarioArmaduras.coins ?? moedas) : moedas).toLocaleString('pt-BR')}
            </span>
            {ITENS_RAID_LISTA.map(it => (
              <span
                key={it.id}
                className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 font-bold flex items-center gap-1"
                title={`${it.nome}: ${it.descricao}`}
              >
                <span>{it.icone}</span>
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
                <span className="font-black text-[#e9d5ff]">✨ Magias equipadas nos botões:</span>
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
                        <span>{sk?.icone || '🎵'}</span>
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
                          {sk.icone}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-black text-xs sm:text-sm leading-tight truncate">
                              {sk.nome}
                            </p>
                            <span className="text-[10px] font-bold text-white/65 shrink-0">
                              ⏱️ {sk.recarga.toFixed(1)}s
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
                              {noSlot1 ? '✅ No Botão 1' : noSlot2 ? '✅ No Botão 2' : '🔓 Desbloqueada'}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={noSlot1}
                                onClick={() => onEquiparSkill(sk.id, 0)}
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
                          <span>⚔️ +{arma.dano} dano</span>
                          <span>⚡ {arma.velocidade.toFixed(2)}x vel</span>
                          <span>📏 {arma.alcance} alc</span>
                        </div>
                        <p className="text-[10px] text-[#ffe066] font-bold mt-0.5 leading-tight">
                          ✨ {arma.bonus.descricao}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                      {desbloqueada ? (
                        <>
                          <span className="text-[10px] font-black text-emerald-300">
                            {equipada ? '✅ Equipada' : '🔓 Na mochila'}
                          </span>
                          <button
                            type="button"
                            disabled={equipada}
                            onClick={() => onEquiparArma(arma.id)}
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
          ) : (
            <div className="space-y-2.5">
              {/* Painel de Forja Aleatória por Fragmentos de Boss */}
              <div className="rounded-2xl bg-gradient-to-br from-[#231942] via-[#1d1533] to-[#172554]/80 border border-amber-400/45 p-3 space-y-2.5 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-black text-xs sm:text-sm text-amber-200 flex items-center gap-1.5">
                      <span>⚒️</span>
                      <span>Forjar Peça Aleatória (Baús de Boss)</span>
                    </p>
                    <p className="text-[10.5px] text-white/75 mt-0.5">
                      O resultado é aleatório (capacete, peito ou botas) e pode vir repetido. Runs altas aumentam a chance de raridade melhor!
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
                    <span className="px-2 py-0.5 rounded-lg bg-black/45 border border-sky-400/40 text-sky-200 tabular-nums">
                      🧩 {inventarioArmaduras.frag.fragmentos} / {CUSTO_FORJAR_FRAGMENTOS}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-black/45 border border-fuchsia-400/40 text-fuchsia-200 tabular-nums">
                      ✨ {inventarioArmaduras.frag.especiais} / {CUSTO_FORJAR_ESPECIAIS}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-black/45 border border-amber-400/35 text-amber-200 tabular-nums">
                      🔥 Run máx. {inventarioArmaduras.frag.melhorRun}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={
                      inventarioArmaduras.frag.fragmentos < CUSTO_FORJAR_FRAGMENTOS ||
                      (inventarioArmaduras.coins ?? moedas) < CUSTO_FORJAR_MOEDAS
                    }
                    onClick={() => handleForjarArmadura(false)}
                    className={`px-3.5 h-9 rounded-xl text-xs font-black transition active:scale-95 ${
                      inventarioArmaduras.frag.fragmentos >= CUSTO_FORJAR_FRAGMENTOS &&
                      (inventarioArmaduras.coins ?? moedas) >= CUSTO_FORJAR_MOEDAS
                        ? 'bg-gradient-to-b from-[#ffe066] to-[#f59e0b] text-[#2b1a00] shadow'
                        : 'bg-white/10 text-white/40'
                    }`}
                  >
                    ⚒️ Forjar peça ({CUSTO_FORJAR_FRAGMENTOS} 🧩 + {CUSTO_FORJAR_MOEDAS.toLocaleString('pt-BR')} 🪙)
                  </button>
                  <button
                    type="button"
                    disabled={
                      inventarioArmaduras.frag.fragmentos < CUSTO_FORJAR_FRAGMENTOS ||
                      inventarioArmaduras.frag.especiais < CUSTO_FORJAR_ESPECIAIS ||
                      (inventarioArmaduras.coins ?? moedas) < CUSTO_FORJAR_ESPECIAL_MOEDAS
                    }
                    onClick={() => handleForjarArmadura(true)}
                    className={`px-3.5 h-9 rounded-xl text-xs font-black transition active:scale-95 ${
                      inventarioArmaduras.frag.fragmentos >= CUSTO_FORJAR_FRAGMENTOS &&
                      inventarioArmaduras.frag.especiais >= CUSTO_FORJAR_ESPECIAIS &&
                      (inventarioArmaduras.coins ?? moedas) >= CUSTO_FORJAR_ESPECIAL_MOEDAS
                        ? 'bg-gradient-to-b from-[#e879f9] to-[#9333ea] text-white shadow'
                        : 'bg-white/10 text-white/40'
                    }`}
                    title="Usa fragmentos especiais de Run 3+ e garante Rara, Épica ou Lendária"
                  >
                    ✨ Forjar especial ({CUSTO_FORJAR_FRAGMENTOS} 🧩 + {CUSTO_FORJAR_ESPECIAIS} ✨ + {CUSTO_FORJAR_ESPECIAL_MOEDAS.toLocaleString('pt-BR')} 🪙)
                  </button>
                </div>

                {ultimaForja && (
                  ultimaForja.ok ? (
                    <div
                      className="rounded-xl p-2.5 border flex flex-wrap items-center justify-between gap-2"
                      style={{
                        borderColor: ARMADURA_RARIDADE[ultimaForja.armadura.raridade].cor,
                        background: `${ARMADURA_RARIDADE[ultimaForja.armadura.raridade].fundo}88`,
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xl">
                          {ultimaForja.armadura.peca === 'capacete' ? '🪖' : ultimaForja.armadura.peca === 'peito' ? '🦺' : '🥾'}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-black text-white truncate">
                            {ultimaForja.jaTinha ? '♻️ Peça repetida: ' : '🎉 Nova peça forjada: '}
                            {ultimaForja.armadura.nome}
                          </p>
                          <p className="text-[10.5px] font-bold" style={{ color: ARMADURA_RARIDADE[ultimaForja.armadura.raridade].cor }}>
                            {ARMADURA_RARIDADE[ultimaForja.armadura.raridade].nome} · 🛡️ +{ultimaForja.armadura.defesa} defesa
                            {ultimaForja.jaTinha
                              ? ` · Convertida em +${ultimaForja.reembolsoMoedas.toLocaleString('pt-BR')} 🪙 e +${ultimaForja.reembolsoFragmentos} 🧩`
                              : ''}
                          </p>
                        </div>
                      </div>
                      {!ultimaForja.jaTinha && (
                        <button
                          type="button"
                          onClick={() => {
                            equiparArmadura(ultimaForja.armadura.id);
                            setInventarioArmaduras(lerArmaduras());
                          }}
                          className="px-3 h-7 rounded-lg bg-[#facc15] text-[#2b1a00] text-[11px] font-black shrink-0 active:scale-95"
                        >
                          Equipar agora
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] font-bold text-rose-300">{(ultimaForja as { motivo?: string }).motivo}</p>
                  )
                )}
              </div>

              <div className="rounded-xl bg-blue-950/60 border border-blue-400/30 px-3 py-2 text-xs font-bold flex flex-wrap justify-between gap-1">
                <span>🛡️ Defesa equipada: {defesaTotal(inventarioArmaduras.equipadas)}</span>
                <span className="text-white/70">Desbloqueadas: {inventarioArmaduras.ids.length}/{ARMADURAS.length}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[...ARMADURAS]
                  .sort((a, b) => {
                    const ta = inventarioArmaduras.ids.includes(a.id) ? 1 : 0;
                    const tb = inventarioArmaduras.ids.includes(b.id) ? 1 : 0;
                    return tb - ta;
                  })
                  .map(a => {
                    const rar = ARMADURA_RARIDADE[a.raridade];
                    const tenho = inventarioArmaduras.ids.includes(a.id);
                    const equipada = inventarioArmaduras.equipadas[a.peca] === a.id;
                    const tema = a.id.split('_')[1];
                    const icone = a.peca === 'capacete' ? '🪖' : a.peca === 'peito' ? '🦺' : '🥾';
                    return (
                      <div
                        key={a.id}
                        className={`rounded-2xl border p-2.5 flex flex-col gap-2 ${tenho ? '' : 'opacity-70'}`}
                        style={{
                          borderColor: equipada ? '#facc15' : rar.cor,
                          background: `linear-gradient(135deg, ${rar.fundo}88, #1b1224)`,
                        }}
                      >
                        <div className="flex gap-2.5 items-start">
                          <div className="w-11 h-11 rounded-xl border-2 border-white/30 bg-black/35 flex items-center justify-center text-2xl shrink-0" style={{ color: rar.cor }} title={tema}>{icone}</div>
                          <div className="min-w-0 flex-1">
                            <div className="flex justify-between items-start gap-1">
                              <strong className="text-xs leading-tight">{a.nome}</strong>
                              <span className="text-[9px] font-black uppercase shrink-0" style={{ color: rar.cor }}>{rar.nome}</span>
                            </div>
                            <p className="text-[10px] text-white/75 mt-1">{a.descricao}</p>
                            <p className="text-[11px] font-black mt-1" style={{ color: rar.cor }}>
                              🛡️ +{a.defesa} defesa · {a.peca === 'capacete' ? 'Cabeça' : a.peca === 'peito' ? 'Peito' : 'Pés'}
                            </p>
                          </div>
                        </div>
                        <div className="border-t border-white/15 pt-1.5 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-white/75 font-bold">
                            {tenho ? (equipada ? '✅ Equipada' : '🎒 No inventário') : '🎁 Forje com fragmentos de Boss'}
                          </span>
                          {tenho && (
                            <button
                              type="button"
                              disabled={equipada}
                              onClick={() => { equiparArmadura(a.id); setInventarioArmaduras(lerArmaduras()); }}
                              className={`px-3 h-8 rounded-lg text-xs font-black ${equipada ? 'bg-[#facc15] text-[#2b1a00]' : 'bg-blue-600 text-white'}`}
                            >
                              {equipada ? 'Equipada' : 'Equipar'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
