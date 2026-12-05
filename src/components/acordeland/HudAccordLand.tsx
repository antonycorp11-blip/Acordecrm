import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { calcularStatus, type Atributos } from './atributos';
import {
  BOSSES_LISTA,
  formatarTempoRespawn,
  obterDestaqueEstrelasBoss,
  totalEstrelasBoss,
  type BossHudEstado,
  type EstrelasBoss,
} from './boss';
import type { ArmaDef, ClasseInfo, SkillCatalogo } from './classes';
import { SALAS, desenharBoneco, type Npc, type Predio, type Visual } from './desenho';
import type { KitInstrumento } from './instrumentos';
import { LANDS, obterLand } from './lands';
import { MISSOES_DIARIAS, passoTutorialAtual, type EstadoMissoes } from './missoes';
import { obterMissaoHistoriaAtiva, obterNpcHistoriaPorId, type EstadoHistoria } from './historia';
import { MAX_MEMBROS_GRUPO, type ConviteGrupo } from './ModalGrupo';
import { formatarXpCompacto, type AbaRanking } from './ranking';
import { RECURSOS_LISTA, type InventarioRecursos } from './recursos';
import type { TelaoDef } from './telao';
import type { AgendaMusical } from './eventos';

import { Icone } from './Icone';
import { emitirAcaoTutorial } from './tutoriais';
export type QualidadeGrafica = 'leve' | 'bonito';

export type BannerRegiao = {
  chave: number;
  nome: string;
  icone: string;
  cor: string;
  dica?: string;
};

export type PortalPertoHud = {
  id: string;
  titulo: string;
  subtitulo: string;
  icone: string;
  cor: string;
  ehVolta?: boolean;
};

export type LotePertoHud = {
  idx: number;
  temDono: boolean;
  ehMeu: boolean;
  donoNome?: string | null;
  tamanho: number;
  precoCompra: number;
  precoExpandir: number | null;
  jaTenhoOutroLote: boolean;
  ocupadoAcao?: boolean;
  portaPronta?: boolean;
};

export type SegurarAcaoFn = (k: 'atacar' | 'skill1' | 'skill2' | 'dash') => {
  onPointerDown: (e: PointerEvent) => void;
  onPointerUp: () => void;
  onPointerLeave: () => void;
  onPointerCancel: () => void;
};

export type HudAccordLandProps = {
  /** recurso coletável perto (madeira/pedra/ferro/cristal): o botão Atacar vira "Coletar" */
  recursoPerto?: { icone: string; nome: string } | null;
  nomeJogador: string;
  visual: Visual;
  nivel: number;
  poder: number;
  xp: number;
  xpMax: number;
  coins: number;
  clavesDouradas?: number;
  hp: number;
  hpMax: number;
  cd1: number;
  cd2: number;
  cdDash: number;
  cena: string;
  horaTxt: string;
  ehNoite: boolean;
  zonaSegura: boolean;
  atributos: Atributos;
  pontosLivres: number;
  buffVel: number;
  silenciado?: number;
  lentoJogador?: number;
  online: number;
  qualidade: QualidadeGrafica;
  kit: KitInstrumento;
  classeInfo: ClasseInfo | null;
  armaEquipada: ArmaDef | null;
  skillsEquipadas: [SkillCatalogo, SkillCatalogo];
  missoes: EstadoMissoes;
  historia?: EstadoHistoria;
  pendentesMissoes: number;
  membrosGrupo: string[];
  conviteGrupo: ConviteGrupo | null;
  bossHud: BossHudEstado | null;
  agenda: AgendaMusical;
  estrelasBoss?: EstrelasBoss;
  fragmentosArmadura?: number;
  porta: Predio | null;
  portalPerto?: PortalPertoHud | null;
  lotePerto?: LotePertoHud | null;
  recursos?: InventarioRecursos;
  modoConstruir?: boolean;
  npc: Npc | null;
  telaoPerto: TelaoDef | null;
  bannerRegiao: BannerRegiao | null;
  toastMissao: string;
  aviso: string;
  modalAberto: boolean;
  abrirMenu: boolean;
  segurar: SegurarAcaoFn;
  onToggleMenu: () => void;
  onFecharMenu: () => void;
  onAbrirMissoes: () => void;
  onAbrirTutoriais: () => void;
  onAbrirGrupo: () => void;
  onAbrirAtributos: () => void;
  onAbrirForjaArmaduras?: () => void;
  onAbrirVisual: () => void;
  onAlternarQualidade: () => void;
  onAbrirRanking: (aba?: AbaRanking) => void;
  onTrocarNome?: () => void;
  onEventos?: () => void;
  onSair: () => void;
  onEntrarPorta: (p: Predio) => void;
  onUsarPortal?: () => void;
  onComprarLote?: (idx: number) => void;
  onExpandirLote?: () => void;
  onAbrirConstruir?: () => void;
  onEntrarCasa?: (idx: number) => void;
  onComprarClave?: () => void;
  onFalarNpc: (n: Npc) => void;
  onAceitarConvite: () => void;
  onRecusarConvite: () => void;
};

function AvatarMini({ visual }: { visual: Visual }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const c = cv.getContext('2d');
    if (!c) return;
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, cv.width, cv.height);
    desenharBoneco(c, visual, 18, 46, 0, 0, 1.45);
  }, [visual]);

  return (
    <canvas
      ref={ref}
      width={36}
      height={36}
      className="w-full h-full block"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

function BotaoSkillCircular({
  tamanho,
  icone,
  nomeCurto,
  corClaro,
  cor,
  corEscura,
  textoEscuro,
  cd,
  cdMax,
  arredondarSegundos,
  bloqueadoTexto,
  posicaoStyle,
  handlers,
  tutorialAlvo,
}: {
  tamanho: number;
  icone: string;
  nomeCurto: string;
  corClaro: string;
  cor: string;
  corEscura: string;
  textoEscuro?: boolean;
  cd: number;
  cdMax: number;
  arredondarSegundos?: boolean;
  bloqueadoTexto?: string;
  posicaoStyle: CSSProperties;
  handlers: ReturnType<SegurarAcaoFn>;
  tutorialAlvo?: string;
}) {
  const emRecarga = cd > 0.04;
  const pct = emRecarga ? Math.max(0, Math.min(1, cd / Math.max(0.1, cdMax))) : 0;
  const ang = Math.round(pct * 360);
  const textoCd = arredondarSegundos && cd >= 1 ? String(Math.ceil(cd)) : cd.toFixed(1);

  return (
    <div
      data-tutorial={tutorialAlvo}
      className="absolute pointer-events-auto select-none"
      style={{ ...posicaoStyle, width: tamanho, height: tamanho }}
    >
      <button
        type="button"
        {...handlers}
        aria-label={nomeCurto}
        style={{
          width: tamanho,
          height: tamanho,
          background: `linear-gradient(180deg, ${corClaro} 0%, ${cor} 58%, ${corEscura} 100%)`,
          boxShadow: `0 4px 0 ${corEscura}, 0 8px 16px rgba(0,0,0,0.48)`,
          color: textoEscuro ? '#2b1a00' : '#ffffff',
        }}
        className="relative w-full h-full rounded-full border-2 border-white/60 active:translate-y-0.5 active:brightness-95 transition-transform flex items-center justify-center overflow-hidden"
      >
        <span
          className="pointer-events-none absolute inset-x-2 top-1 h-2.5 rounded-full bg-white/30"
          aria-hidden="true"
        />
        <span
          className="leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
          style={{ fontSize: tamanho >= 58 ? 22 : 19 }}
        >
          <Icone n={icone} tam={tamanho >= 58 ? 24 : 20} />
        </span>

        {bloqueadoTexto ? (
          <span className="absolute inset-0 rounded-full bg-amber-950/85 flex flex-col items-center justify-center leading-none">
            <span className="text-sm"><Icone n="mudo" /></span>
            <span className="text-[9px] font-black text-amber-200 tabular-nums">{bloqueadoTexto}</span>
          </span>
        ) : emRecarga && (
          <span
            className="absolute inset-0 rounded-full flex items-center justify-center"
            style={{
              background: `conic-gradient(rgba(10,7,5,0.78) ${ang}deg, rgba(10,7,5,0.28) ${ang}deg)`,
            }}
          >
            <span className="text-white font-black text-xs tabular-nums drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
              {textoCd}
            </span>
          </span>
        )}
      </button>

      <span className="pointer-events-none absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full bg-[#120c09]/90 border border-white/15 text-[8.5px] font-extrabold text-white/95 leading-tight whitespace-nowrap max-w-[68px] truncate shadow">
        {nomeCurto}
      </span>
    </div>
  );
}

export function HudAccordLand({
  recursoPerto,
  nomeJogador,
  visual,
  nivel,
  poder,
  xp,
  xpMax,
  coins,
  clavesDouradas = 0,
  hp,
  hpMax,
  cd1,
  cd2,
  cdDash,
  cena,
  horaTxt,
  ehNoite,
  zonaSegura,
  atributos,
  pontosLivres,
  buffVel,
  silenciado = 0,
  lentoJogador = 0,
  online,
  qualidade,
  kit,
  classeInfo,
  armaEquipada,
  skillsEquipadas,
  missoes,
  historia,
  pendentesMissoes,
  membrosGrupo,
  conviteGrupo,
  bossHud,
  agenda,
  estrelasBoss,
  fragmentosArmadura = 0,
  porta,
  portalPerto,
  lotePerto,
  recursos,
  modoConstruir = false,
  npc,
  telaoPerto,
  bannerRegiao,
  toastMissao,
  aviso,
  modalAberto,
  abrirMenu,
  segurar,
  onToggleMenu,
  onFecharMenu,
  onAbrirMissoes,
  onAbrirTutoriais,
  onAbrirGrupo,
  onAbrirAtributos,
  onAbrirForjaArmaduras,
  onAbrirVisual,
  onAlternarQualidade,
  onAbrirRanking,
  onTrocarNome,
  onEventos,
  onSair,
  onEntrarPorta,
  onUsarPortal,
  onComprarLote,
  onExpandirLote,
  onAbrirConstruir,
  onEntrarCasa,
  onComprarClave,
  onFalarNpc,
  onAceitarConvite,
  onRecusarConvite,
}: HudAccordLandProps) {
  const [mostrarAjuda, setMostrarAjuda] = useState(false);
  const [mostrarBosses, setMostrarBosses] = useState(false);
  const [mostrarCreditos, setMostrarCreditos] = useState(false);
  const [objetivoVisivel, setObjetivoVisivel] = useState(true);
  const objetivoTimerRef = useRef<number | null>(null);
  const totalEstrelas = totalEstrelasBoss(estrelasBoss);
  const destaqueBoss = obterDestaqueEstrelasBoss(estrelasBoss);

  const naVila = cena === 'vila';
  const landAtual = obterLand(cena);
  const naSala = !naVila && !landAtual;
  const emCombate = naVila || Boolean(landAtual) || cena === 'coliseu';
  const hpPct = Math.max(0, Math.min(100, (hp / Math.max(1, hpMax)) * 100));
  const xpPct = Math.max(0, Math.min(100, (xp / Math.max(1, xpMax)) * 100));

  const statusAtual = calcularStatus(nivel, atributos);
  const fatorRecarga = Math.max(
    0.4,
    statusAtual.fatorRecarga * (1 - (armaEquipada?.bonus.recargaPct || 0) / 100),
  );
  const cd1Max = Math.max(0.45, skillsEquipadas[0].recarga * fatorRecarga);
  const cd2Max = Math.max(0.8, skillsEquipadas[1].recarga * fatorRecarga);
  const cdDashMax = statusAtual.cdDash;

  const passoAtivo = passoTutorialAtual(missoes);
  const histAtiva = !passoAtivo && historia ? obterMissaoHistoriaAtiva(historia) : null;
  const npcHistAtiva = histAtiva ? obterNpcHistoriaPorId(histAtiva.npcId) : null;
  const diariaAtiva = !passoAtivo && !histAtiva
    ? MISSOES_DIARIAS.find(d => missoes.diarias[d.id].prog < d.meta) || null
    : null;

  const objetivo = passoAtivo
    ? {
        chave: `tut:${passoAtivo.id}:${missoes.tutorial[passoAtivo.id].prog}`,
        texto: passoAtivo.curto,
        prog: missoes.tutorial[passoAtivo.id].prog,
        meta: passoAtivo.meta,
        icone: 'alvo',
      }
    : histAtiva
      ? {
          chave: `hist:${histAtiva.id}`,
          texto: `Cap.${histAtiva.capitulo}: ${histAtiva.titulo}${npcHistAtiva ? ` (${npcHistAtiva.nome.split(' ')[0]})` : ''}`,
          prog: 0,
          meta: 1,
          icone: 'livro',
        }
      : diariaAtiva
        ? {
            chave: `dia:${diariaAtiva.id}:${missoes.diarias[diariaAtiva.id].prog}`,
            texto: diariaAtiva.curto,
            prog: missoes.diarias[diariaAtiva.id].prog,
            meta: diariaAtiva.meta,
            icone: 'alvo',
          }
        : null;

  const objetivoChave = objetivo?.chave || '';

  const revelarObjetivo = () => {
    if (!objetivoChave) return;
    setObjetivoVisivel(true);
    if (objetivoTimerRef.current) window.clearTimeout(objetivoTimerRef.current);
    objetivoTimerRef.current = window.setTimeout(() => {
      setObjetivoVisivel(false);
    }, 5500);
  };

  useEffect(() => {
    if (!objetivoChave) {
      setObjetivoVisivel(false);
      return;
    }
    setObjetivoVisivel(true);
    if (objetivoTimerRef.current) window.clearTimeout(objetivoTimerRef.current);
    objetivoTimerRef.current = window.setTimeout(() => {
      setObjetivoVisivel(false);
    }, 5500);
    return () => {
      if (objetivoTimerRef.current) window.clearTimeout(objetivoTimerRef.current);
    };
  }, [objetivoChave]);

  useEffect(() => {
    if (!abrirMenu) {
      setMostrarAjuda(false);
      setMostrarBosses(false);
      setMostrarCreditos(false);
    }
  }, [abrirMenu]);

  const corAtaque = classeInfo?.cor || '#ff7a1a';
  const corAtaqueEscura = classeInfo?.corEscura || '#8a3000';
  const temAlertaMenu = pontosLivres > 0 || conviteGrupo !== null;
  const mostrarBossBar = Boolean(bossHud?.visivel) && !modalAberto;

  return (
    <>
      <style>{`@keyframes acordeRegiaoBanner{0%{opacity:0;transform:translate(-50%,-6px) scale(.94)}14%{opacity:1;transform:translate(-50%,0) scale(1)}80%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-4px) scale(.98)}}`}</style>

      {/* HUD Superior: esquerda compacta + direita com apenas 2 botões redondos */}
      {!modoConstruir && (
      <div
        className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 pointer-events-none"
        style={{
          paddingTop: 'max(8px, env(safe-area-inset-top))',
          paddingLeft: 'max(10px, env(safe-area-inset-left))',
          paddingRight: 'max(10px, env(safe-area-inset-right))',
        }}
      >
        {/* Canto superior esquerdo: bloco único + linha do objetivo abaixo */}
        <div className="flex flex-col items-start gap-1 min-w-0">
          <div
            onClick={revelarObjetivo}
            className="pointer-events-auto inline-flex items-center gap-2 bg-[#140e0b]/78 backdrop-blur-md border border-white/15 rounded-2xl py-1 pl-1 pr-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
          >
            {/* Avatar + Nível num círculo dourado */}
            <div className="relative w-10 h-10 shrink-0">
              <div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-b from-[#fff099] via-[#f59e0b] to-[#92400e] shadow-[0_0_10px_rgba(250,204,21,0.35)]">
                <div className="w-full h-full rounded-full overflow-hidden bg-gradient-to-b from-[#33221a] to-[#170f0b]">
                  <AvatarMini visual={visual} />
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 min-w-[18px] h-[16px] px-1 rounded-full bg-gradient-to-b from-[#ffe066] to-[#f59e0b] border border-[#2b1a00] text-[#2b1a00] font-black text-[9px] leading-none flex items-center justify-center shadow tabular-nums">
                {nivel}
              </span>
            </div>

            {/* Barras finas de Vida e XP + Moedas pequenas embaixo */}
            <div className="flex flex-col justify-center gap-[3px] w-[104px] sm:w-[116px]">
              <div className="h-[9px] rounded-full bg-black/55 border border-white/10 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#ef4444] via-[#f87171] to-[#fb7185] transition-all duration-150"
                  style={{ width: `${hpPct}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-[7.5px] font-black text-white tabular-nums drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)]">
                  {hp}/{hpMax}
                </span>
              </div>

              <div className="h-[5px] rounded-full bg-black/55 border border-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#38bdf8] to-[#7dd3fc] transition-all duration-150"
                  style={{ width: `${xpPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-1 pt-[1px] leading-none">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#fde047] tabular-nums"
                    title={`${Number(coins || 0).toLocaleString('pt-BR')} moedas`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-b from-[#fef08a] to-[#d97706] border border-[#78350f] shrink-0" />
                    <span>{formatarXpCompacto(coins)}</span>
                  </span>
                  <span className="text-[10px] font-extrabold text-amber-300 tabular-nums" title="Claves douradas"><Icone n="chave" /> {clavesDouradas}</span>
                  <span
                    className="inline-flex items-center gap-0.5 text-[9.5px] font-extrabold text-sky-300 tabular-nums"
                    title={`Nível de Poder: ${Number(poder || 0).toLocaleString('pt-BR')}`}
                  >
                    <span><Icone n="forca" /></span>
                    <span>{formatarXpCompacto(poder)}</span>
                  </span>
                </span>
                {buffVel > 0 && (
                  <span className="text-[9px] font-black text-teal-300 tabular-nums">
                    <Icone n="raio" />{buffVel.toFixed(0)}s
                  </span>
                )}
                {silenciado > 0 && (
                  <span className="text-[9px] font-black text-amber-300 tabular-nums">
                    <Icone n="mudo" />{silenciado.toFixed(1)}s
                  </span>
                )}
                {lentoJogador > 0 && (
                  <span className="text-[9px] font-black text-lime-300 tabular-nums">
                    <Icone n="ampulheta" />{lentoJogador.toFixed(0)}s
                  </span>
                )}
              </div>
            </div>

            {/* Divisória sutil + Zona e Hora na mesma linha */}
            <div className="w-px h-7 bg-white/15 shrink-0" />

            <div className="flex items-center gap-1.5 shrink-0 leading-none">
              <span
                className={`text-xs ${zonaSegura ? 'text-emerald-300' : 'text-rose-400'}`}
                title={zonaSegura ? 'Zona segura' : 'Zona PVP'}
              >
                <Icone n={zonaSegura ? 'escudo' : 'espada'} tam={12} />
              </span>
              <span className="inline-flex items-center gap-0.5 text-[10.5px] font-extrabold text-white/90 tabular-nums">
                <span className="text-xs"><Icone n={ehNoite ? 'lua' : 'sol'} tam={12} /></span>
                <span>{horaTxt}</span>
              </span>
            </div>
          </div>

          <div className="pointer-events-none rounded-lg bg-[#140e0b]/85 border border-amber-300/30 px-2 py-0.5 text-[9px] leading-tight text-amber-100 max-w-[230px]">
            <span className="font-bold"><Icone n="musica" tam={10} /> {agenda.xpDobrado ? `XP dobrado agora · próximo: ${agenda.proximoXp}` : `Próximo XP dobrado: ${agenda.proximoXp}`}</span>
            <span className="block">{agenda.raidId ? `Raid nos Picos do Eco até ${agenda.hora}:30` : `${agenda.avisoRaid ? 'Raid em breve' : 'Próxima raid'}: ${agenda.proximaRaid}`} · 12h, 19h, 21h</span>
          </div>

          {/* Objetivo atual: linha única pequena e semitransparente que some sozinha */}
          {objetivo && !modalAberto && (
            objetivoVisivel ? (
              <button
                type="button"
                onClick={onAbrirMissoes}
                className="pointer-events-auto max-w-[260px] flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#140e0b]/55 backdrop-blur-sm border border-[#ffcc22]/25 text-[10.5px] font-semibold text-[#ffe899]/95 shadow transition-opacity duration-300"
              >
                <span className="shrink-0 text-[10px]"><Icone n={objetivo.icone} /></span>
                <span className="truncate">{objetivo.texto}</span>
                {objetivo.meta > 1 && (
                  <span className="shrink-0 text-white/75 tabular-nums font-bold">
                    {objetivo.prog}/{objetivo.meta}
                  </span>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={revelarObjetivo}
                aria-label="Mostrar objetivo atual"
                className="pointer-events-auto w-6 h-6 rounded-full bg-[#140e0b]/45 backdrop-blur-sm border border-white/15 text-[11px] flex items-center justify-center opacity-65 active:scale-95 transition"
              >
                <Icone n="alvo" />
              </button>
            )
          )}
        </div>

        {/* Título discreto da Land ou da sala: chip pequeno à esquerda, abaixo do perfil (o topo central fica para a vida do boss) */}
        {!naVila && !modalAberto && (
          <div className="absolute pointer-events-none scale-90 origin-left" style={{ left: 'max(12px, env(safe-area-inset-left))', top: 'calc(max(10px, env(safe-area-inset-top)) + 122px)' }}>
          {landAtual ? (
            <div
              className="bg-[#140e0b]/82 backdrop-blur-md border rounded-full px-3 h-8 flex items-center gap-1.5 text-[11px] font-extrabold text-white/95 shadow max-w-[240px]"
              style={{ borderColor: `${landAtual.cor}80` }}
            >
              <Icone n={landAtual.icone} />
              <span className="truncate">{landAtual.nome}</span>
              {landAtual.id === 'land_gold' ? (
                <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-yellow-500/90 text-[#2a1606] shrink-0">
                  <Icone n="moeda" /> Evento
                </span>
              ) : landAtual.zonaSegura ? (
                <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-emerald-600/85 text-white shrink-0">
                  <Icone n="escudo" /> Segura
                </span>
              ) : (
                <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-rose-600/85 text-white shrink-0">
                  <Icone n="espada" /> PVP
                </span>
              )}
            </div>
          ) : (
            <div className="bg-[#140e0b]/75 backdrop-blur-md border border-white/15 rounded-full px-3 h-8 flex items-center gap-1.5 text-xs font-extrabold text-white/95 shadow max-w-[180px]">
              <span className="truncate">{cena === 'coliseu' ? 'Coliseu dos Compassos' : SALAS[cena]?.nome || 'Sala'}</span>
            </div>
          )}
          </div>
        )}

        {/* Canto superior direito: só 2 botões redondos (Missões e Menu) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onAbrirMissoes}
            data-tutorial="missoes"
            aria-label="Missões"
            className="pointer-events-auto relative w-11 h-11 rounded-full bg-[#140e0b]/78 backdrop-blur-md border border-[#ffcc22]/40 shadow-[0_6px_16px_rgba(0,0,0,0.45)] flex items-center justify-center text-lg active:scale-95 transition-transform"
          >
            <span><Icone n="pergaminho" /></span>
            {pendentesMissoes > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff6b00] border-[1.5px] border-[#ffe066] text-white text-[10px] font-black flex items-center justify-center shadow tabular-nums">
                {pendentesMissoes}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMenu}
            data-tutorial="menu"
            aria-label="Abrir menu"
            className="pointer-events-auto relative w-11 h-11 rounded-full bg-[#140e0b]/78 backdrop-blur-md border border-white/20 shadow-[0_6px_16px_rgba(0,0,0,0.45)] flex items-center justify-center text-lg font-bold text-white active:scale-95 transition-transform"
          >
            <span><Icone n="menu" /></span>
            {/* Bolinha verde pequena com nº de jogadores online */}
            <span
              className="absolute -bottom-1 -left-1 min-w-[18px] h-[17px] px-1 rounded-full bg-emerald-400 border-[1.5px] border-[#0b1f14] text-[#052e16] text-[9.5px] font-black flex items-center justify-center shadow tabular-nums"
              title={`${online} online`}
            >
              {online}
            </span>
            {temAlertaMenu && (
              <span
                className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#ff6b00] border border-[#ffe066] shadow"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>
      )}

      {/* Barra de vida do Boss (logo abaixo da linha do topo quando perto da arena) */}
      {mostrarBossBar && bossHud && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-20 w-[min(300px,46vw)] pointer-events-none opacity-90"
          style={{ top: 'max(10px, env(safe-area-inset-top))' }}
        >
          {bossHud.vivo ? (
            <div className="bg-[#180d22]/60 border border-purple-400/40 rounded-xl px-2 py-1 shadow">
              <div className="flex items-center justify-between gap-2 text-[9.5px] font-black mb-0.5 leading-none">
                <div className="flex items-center gap-1.5 truncate">
                  <Icone n={bossHud.icone} />
                  <span className="text-amber-200 truncate">{bossHud.nome}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[8.5px] font-black shrink-0 tabular-nums ${
                      bossHud.run >= 7
                        ? 'bg-rose-600 text-white'
                        : bossHud.run >= 4
                          ? 'bg-orange-500 text-white'
                          : 'bg-amber-400/25 border border-amber-300/60 text-amber-200'
                    }`}
                  >
                    {bossHud.raidId ? 'RAID' : `Run ${bossHud.run}`}
                  </span>
                  {bossHud.fase === 2 && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-600 text-[8.5px] text-white font-black shrink-0">
                      FASE 2
                    </span>
                  )}
                </div>
                <span className="text-[9.5px] text-purple-200 shrink-0 tabular-nums">
                  <Icone n="espada" /> {bossHud.jogadoresPerto}
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/65 border border-white/15 overflow-hidden relative">
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${Math.max(0, Math.min(100, (bossHud.hp / Math.max(1, bossHud.hpMax)) * 100))}%`,
                    background:
                      bossHud.fase === 2
                        ? 'linear-gradient(to right, #dc2626, #f97316)'
                        : `linear-gradient(to right, ${bossHud.cor}, #ec4899)`,
                  }}
                />

              </div>
              {bossHud.conjunto && <p className="text-[8px] text-cyan-100 leading-tight mt-0.5">Fragmentos: {bossHud.conjunto}. {bossHud.conceitoMusical}</p>}
            </div>
          ) : (
            <div className="mx-auto w-fit px-3.5 py-1 rounded-full bg-[#180d22]/88 backdrop-blur-md border border-purple-400/45 text-[11px] font-black text-purple-200 shadow-lg text-center">
              <Icone n="ampulheta" /> {bossHud.raidId ? `${bossHud.nome} vencido nesta raid` : `${bossHud.nome} (Run ${bossHud.run}) em ${formatarTempoRespawn(bossHud.respawn)}`}
            </div>
          )}
        </div>
      )}

      {/* Aviso central grande de nova região (2s) */}
      {bannerRegiao && !modalAberto && (
        <div
          key={bannerRegiao.chave}
          className="absolute left-1/2 top-[26%] z-30 pointer-events-none flex flex-col items-center"
          style={{ animation: 'acordeRegiaoBanner 2s ease-out forwards' }}
        >
          <div
            className="w-52 h-[2px] mb-1.5 opacity-90"
            style={{ background: `linear-gradient(90deg, transparent, ${bannerRegiao.cor}, transparent)` }}
          />
          <div className="px-6 py-2 rounded-2xl bg-[#140e0b]/82 backdrop-blur-md border border-white/10 shadow-[0_8px_28px_rgba(0,0,0,0.6)] flex flex-col items-center gap-0.5 max-w-[82vw]">
            <div className="flex items-center gap-2.5">
              <Icone n={bannerRegiao.icone} tam={24} />
              <span
                className="text-lg sm:text-2xl font-black tracking-wide whitespace-nowrap drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                style={{ color: bannerRegiao.cor }}
              >
                {bannerRegiao.nome}
              </span>
            </div>
            {bannerRegiao.dica && (
              <p className="text-[10.5px] sm:text-xs font-semibold text-[#fff3c4]/90 text-center leading-tight line-clamp-2">
                <Icone n="nota" tam={11} /> {bannerRegiao.dica}
              </p>
            )}
          </div>
          <div
            className="w-52 h-[2px] mt-1.5 opacity-90"
            style={{ background: `linear-gradient(90deg, transparent, ${bannerRegiao.cor}, transparent)` }}
          />
        </div>
      )}

      {/* Banner rápido de convite de Grupo (no topo-centro, sem encostar nos botões de baixo) */}
      {conviteGrupo && !modalAberto && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 rounded-2xl bg-[#0b2919]/92 backdrop-blur-md border border-emerald-400/70 shadow-2xl flex items-center gap-2"
          style={{
            top: mostrarBossBar
              ? 'max(114px, calc(env(safe-area-inset-top) + 108px))'
              : 'max(58px, calc(env(safe-area-inset-top) + 52px))',
          }}
        >
          <span className="text-[11px] font-bold text-emerald-100 whitespace-nowrap">
            <Icone n="envelope" /> <b className="text-emerald-300">{conviteGrupo.deNome}</b> convidou
          </span>
          <button
            type="button"
            onClick={onAceitarConvite}
            className="px-2.5 h-7 rounded-xl bg-emerald-400 text-[#052e16] font-black text-[11px] active:scale-95"
          >
            Aceitar
          </button>
          <button
            type="button"
            onClick={onRecusarConvite}
            className="px-2 h-7 rounded-xl bg-white/15 text-white font-bold text-[11px] active:scale-95"
          >
            Recusar
          </button>
        </div>
      )}

      {/* Toast de missão concluída */}
      {toastMissao && !modalAberto && (
        <button
          type="button"
          onClick={onAbrirMissoes}
          className="absolute left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-[#24170f]/92 backdrop-blur-md border border-[#ffcc22]/80 text-[#ffe066] font-black text-[11px] sm:text-xs shadow-xl text-center max-w-[76%] truncate"
          style={{
            top:
              mostrarBossBar || conviteGrupo
                ? 'max(112px, calc(env(safe-area-inset-top) + 106px))'
                : 'max(58px, calc(env(safe-area-inset-top) + 52px))',
          }}
        >
          {toastMissao} <span className="text-white/80 font-bold ml-1">(toque)</span>
        </button>
      )}

      {/* Aviso curto geral */}
      {aviso && !modalAberto && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-[#140e0b]/85 backdrop-blur-md border border-white/15 font-bold text-xs text-white text-center max-w-[70%] pointer-events-none shadow-lg"
          style={{
            top:
              mostrarBossBar || toastMissao || conviteGrupo
                ? 'max(106px, calc(env(safe-area-inset-top) + 100px))'
                : 'max(62px, calc(env(safe-area-inset-top) + 56px))',
          }}
        >
          {aviso}
        </div>
      )}

      {/* Botões de contexto no centro-baixo (estritamente um por vez) */}
      {!modalAberto && !modoConstruir && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 pointer-events-none max-w-[min(320px,46vw)]"
          style={{ bottom: 'max(14px, env(safe-area-inset-bottom))' }}
        >
          {npc ? (
            <>
              <div className="px-3.5 py-1.5 rounded-2xl bg-[#140e0b]/88 backdrop-blur-md border border-white/15 text-white text-xs font-semibold shadow-lg text-center leading-snug">
                <b className="text-[#ffe066]">{npc.nome}:</b> {npc.fala}
              </div>
              <button
                type="button"
                onClick={() => onFalarNpc(npc)}
                data-tutorial={npc.acao === 'magias' ? 'npc_magias' : npc.acao === 'armaria' ? 'npc_armaria' : undefined}
                className="pointer-events-auto px-4 h-10 rounded-full bg-gradient-to-b from-[#ff8a3d] to-[#ea580c] border-2 border-[#ffe066]/80 text-white font-black text-xs shadow-[0_4px_14px_rgba(0,0,0,0.5)] active:scale-95 transition-transform flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>
                  <Icone n={npc.acao === 'quiz'
                    ? 'nota'
                    : npc.acao.startsWith('historia:')
                      ? 'livro'
                      : npc.acao === 'magias'
                        ? 'orbe'
                        : npc.acao === 'forja'
                          ? 'martelo'
                          : npc.acao === 'loja_visual'
                            ? 'sacola'
                            : 'controle'} />
                </span>
                <span>{npc.rotulo}</span>
              </button>
            </>
          ) : portalPerto && onUsarPortal ? (
            <button
              type="button"
              onClick={onUsarPortal}
              data-tutorial="portal"
              style={{
                borderColor: portalPerto.cor,
                background: portalPerto.ehVolta
                  ? 'linear-gradient(180deg, #10b981 0%, #047857 100%)'
                  : 'linear-gradient(180deg, #7c3aed 0%, #4c1d95 100%)',
              }}
              className="pointer-events-auto px-4 h-10 rounded-full border-2 text-white font-black text-xs shadow-[0_4px_16px_rgba(0,0,0,0.55)] active:scale-95 transition-transform flex items-center gap-1.5 whitespace-nowrap"
            >
              <Icone n={portalPerto.icone} />
              <span>{portalPerto.ehVolta ? 'Voltar à Cidade' : `Portal: ${portalPerto.titulo}`}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-black/35 text-[9.5px] font-black text-[#fef08a]">
                {portalPerto.subtitulo}
              </span>
            </button>
          ) : porta && naVila ? (
            <button
              type="button"
              onClick={() => onEntrarPorta(porta)}
              className="pointer-events-auto px-4 h-10 rounded-full bg-gradient-to-b from-[#ff8a3d] to-[#ea580c] border-2 border-[#ffe066]/80 text-white font-black text-xs shadow-[0_4px_14px_rgba(0,0,0,0.5)] active:scale-95 transition-transform flex items-center gap-1.5 whitespace-nowrap"
            >
              <Icone n={porta.icone} />
              <span>Entrar: {porta.nome}</span>
            </button>
          ) : telaoPerto && naVila ? (
            <button
              type="button"
              onClick={() => onAbrirRanking(telaoPerto.id)}
              data-tutorial="telao"
              className="pointer-events-auto px-4 h-10 rounded-full bg-gradient-to-b from-[#f59e0b] to-[#d97706] border-2 border-[#fef08a]/80 text-[#2b1a00] font-black text-xs shadow-[0_4px_14px_rgba(0,0,0,0.5)] active:scale-95 transition-transform flex items-center gap-1.5 whitespace-nowrap"
            >
              <Icone n={telaoPerto.icone} />
              <span>Ver ranking completo</span>
              <span className="px-1.5 py-0.5 rounded-full bg-black/20 text-[9.5px] font-black">
                {telaoPerto.tituloCurto}
              </span>
            </button>
          ) : lotePerto ? (
            !lotePerto.temDono ? (
              <div className="flex flex-col items-center gap-1">
                <div className="px-3 py-1 rounded-full bg-[#140e0b]/88 backdrop-blur-md border border-[#facc15]/50 text-[#fef08a] text-[11px] font-extrabold shadow whitespace-nowrap">
                  <Icone n="casa" /> Lote #{lotePerto.idx + 1} · À venda — {Number(lotePerto.precoCompra || 0).toLocaleString('pt-BR')} moedas
                </div>
                {lotePerto.jaTenhoOutroLote ? (
                  <div className="px-3 py-1 rounded-full bg-[#140e0b]/75 border border-white/15 text-white/80 text-[10.5px] font-bold whitespace-nowrap">
                    Você já possui um lote (máx. 1 por jogador)
                  </div>
                ) : onComprarLote ? (
                  <button
                    type="button"
                    disabled={lotePerto.ocupadoAcao}
                    onClick={() => onComprarLote(lotePerto.idx)}
                    data-tutorial="comprar_lote"
                    className="pointer-events-auto px-4 h-10 rounded-full bg-gradient-to-b from-[#ffe066] to-[#f59e0b] border-2 border-white/75 text-[#2b1a00] font-black text-xs shadow-[0_4px_14px_rgba(0,0,0,0.55)] active:scale-95 transition-transform flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                  >
                    <span><Icone n="casa" /></span>
                    <span>{lotePerto.ocupadoAcao ? 'Comprando...' : 'Comprar lote'}</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-black/20 text-[9.5px] font-black tabular-nums">
                      <Icone n="moeda" /> {Number(lotePerto.precoCompra || 0).toLocaleString('pt-BR')}
                    </span>
                  </button>
                ) : null}
              </div>
            ) : lotePerto.ehMeu ? (
              <div className="flex items-center gap-2">
                {onAbrirConstruir && (
                  <button
                    type="button"
                    onClick={onAbrirConstruir}
                    data-tutorial="construir"
                    className="pointer-events-auto px-4 h-10 rounded-full bg-gradient-to-b from-[#34d399] to-[#059669] border-2 border-[#d1fae5]/80 text-[#052e16] font-black text-xs shadow-[0_4px_14px_rgba(0,0,0,0.55)] active:scale-95 transition-transform flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span><Icone n="martelo" /></span>
                    <span>Construir</span>
                  </button>
                )}
                {lotePerto.precoExpandir !== null && onExpandirLote && (
                  <button
                    type="button"
                    disabled={lotePerto.ocupadoAcao}
                    onClick={onExpandirLote}
                    data-tutorial="expandir_lote"
                    className="pointer-events-auto px-3.5 h-10 rounded-full bg-gradient-to-b from-[#ffe066] to-[#d97706] border-2 border-[#fef08a]/80 text-[#2b1a00] font-black text-xs shadow-[0_4px_14px_rgba(0,0,0,0.55)] active:scale-95 transition-transform flex items-center gap-1 whitespace-nowrap disabled:opacity-60"
                  >
                    <span><Icone n="regua" /></span>
                    <span>
                      {lotePerto.ocupadoAcao
                        ? 'Expandindo...'
                        : `Expandir (${Number(lotePerto.precoExpandir || 0).toLocaleString('pt-BR')} )`}
                    </span>
                  </button>
                )}
                {lotePerto.portaPronta && onEntrarCasa && <button type="button" onClick={() => onEntrarCasa(lotePerto.idx)} className="pointer-events-auto px-3 h-10 rounded-full bg-sky-500 text-white font-black text-xs shadow">Entrar na casa</button>}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="px-3.5 py-1.5 rounded-full bg-[#140e0b]/82 backdrop-blur-md border border-sky-400/45 text-white text-[11px] font-bold shadow whitespace-nowrap"><Icone n="casa" /> Casa de <b className="text-sky-300">{lotePerto.donoNome || 'Morador'}</b></div>
                {lotePerto.portaPronta && onEntrarCasa && <button type="button" onClick={() => onEntrarCasa(lotePerto.idx)} className="pointer-events-auto px-3 h-10 rounded-full bg-sky-500 text-white font-black text-xs shadow">Entrar na casa de {lotePerto.donoNome || 'Morador'}</button>}
              </div>
            )
          ) : naSala && cena !== 'coliseu' ? (
            <div className="px-3 py-1 rounded-full bg-[#140e0b]/65 backdrop-blur-sm border border-white/10 text-[11px] font-semibold text-white/85 whitespace-nowrap">
              {cena.startsWith('casa_') ? 'Casa no Bosque das Cordas · saia pela porta de baixo' : 'Fale com os personagens · saia pela porta de baixo'}
            </div>
          ) : null}
        </div>
      )}

      {/* Canto inferior direito: botões de ação em leque organizado (sem sobreposição) */}
      {emCombate && !modoConstruir && (
        <div
          className="absolute z-20 pointer-events-none"
          style={{
            right: 'max(14px, env(safe-area-inset-right))',
            bottom: 'max(12px, env(safe-area-inset-bottom))',
            width: 176,
            height: 168,
          }}
        >
          {/* Atacar (~84px) — âncora do leque, cor da classe */}
          <button
            type="button"
            {...segurar('atacar')}
            data-tutorial="atacar"
            aria-label="Atacar"
            style={{
              right: 4,
              bottom: 4,
              width: 84,
              height: 84,
              background: `linear-gradient(180deg, ${corAtaque} 0%, ${corAtaqueEscura} 100%)`,
              boxShadow: `0 5px 0 ${corAtaqueEscura}, 0 10px 22px rgba(0,0,0,0.55)`,
            }}
            className="pointer-events-auto absolute rounded-full border-[3px] border-white/70 text-white active:translate-y-0.5 active:brightness-95 transition-transform flex flex-col items-center justify-center gap-0.5 overflow-hidden"
          >
            <span
              className="pointer-events-none absolute inset-x-3 top-1.5 h-3.5 rounded-full bg-white/25"
              aria-hidden="true"
            />
            <span className="text-[28px] leading-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.5)]">
              <Icone n={recursoPerto ? recursoPerto.icone : (classeInfo?.icone || 'espada')} tam={26} />
            </span>
            <span className="text-[10px] font-black uppercase tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
              {recursoPerto ? 'Coletar' : 'Atacar'}
            </span>
          </button>

          {/* Skill 1 (~60px) — esquerda do botão Atacar */}
          <BotaoSkillCircular
            tamanho={60}
            icone={skillsEquipadas[0].icone}
            nomeCurto={skillsEquipadas[0].nomeCurto}
            corClaro={skillsEquipadas[0].corClaro}
            cor={skillsEquipadas[0].cor}
            corEscura={skillsEquipadas[0].corEscura}
            textoEscuro={skillsEquipadas[0].textoEscuro}
            cd={cd1}
            cdMax={cd1Max}
            bloqueadoTexto={silenciado > 0 ? `${silenciado.toFixed(1)}s` : undefined}
            posicaoStyle={{ right: 104, bottom: 14 }}
            handlers={segurar('skill1')}
            tutorialAlvo="skill1"
          />

          {/* Skill 2 (~60px) — diagonal superior esquerda */}
          <BotaoSkillCircular
            tamanho={60}
            icone={skillsEquipadas[1].icone}
            nomeCurto={skillsEquipadas[1].nomeCurto}
            corClaro={skillsEquipadas[1].corClaro}
            cor={skillsEquipadas[1].cor}
            corEscura={skillsEquipadas[1].corEscura}
            textoEscuro={skillsEquipadas[1].textoEscuro}
            cd={cd2}
            cdMax={cd2Max}
            arredondarSegundos
            bloqueadoTexto={silenciado > 0 ? `${silenciado.toFixed(1)}s` : undefined}
            posicaoStyle={{ right: 84, bottom: 90 }}
            handlers={segurar('skill2')}
            tutorialAlvo="skill2"
          />

          {/* Dash (~52px) — acima do botão Atacar */}
          <BotaoSkillCircular
            tamanho={52}
            icone='vento'
            nomeCurto="Dash"
            corClaro="#7dd3fc"
            cor="#0284c7"
            corEscura="#075985"
            cd={cdDash}
            cdMax={cdDashMax}
            posicaoStyle={{ right: 12, bottom: 108 }}
            handlers={segurar('dash')}
            tutorialAlvo="dash"
          />
        </div>
      )}

      {/* Gaveta lateral direita (Menu) */}
      <div
        className={`fixed inset-0 z-[35] transition-opacity duration-200 ${
          abrirMenu ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Fundo escuro: tocar fora fecha a gaveta */}
        <div
          onClick={onFecharMenu}
          className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          aria-hidden="true"
        />

        {/* Painel deslizante da direita */}
        <aside
          aria-label="Menu do jogo"
          className={`absolute top-0 right-0 bottom-0 w-[min(286px,76vw)] bg-[#16100d]/95 backdrop-blur-xl border-l border-white/15 shadow-2xl flex flex-col transition-transform duration-200 ease-out ${
            abrirMenu ? 'translate-x-0' : 'translate-x-full'
          }`}
          style={{
            paddingTop: 'max(10px, env(safe-area-inset-top))',
            paddingBottom: 'max(10px, env(safe-area-inset-bottom))',
            paddingRight: 'max(12px, env(safe-area-inset-right))',
            paddingLeft: '12px',
          }}
        >
          {/* Cabeçalho da gaveta com nome, classe e arma */}
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-white/10 shrink-0">
            <div className="min-w-0">
              <p className="font-black text-sm text-white truncate leading-tight flex items-center gap-1.5">
                <span className="truncate">{nomeJogador}</span>
                <span className="text-[#ffe066] text-xs shrink-0">Nv.{nivel}</span>
                <span className="px-1.5 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[10px] font-black shrink-0 tabular-nums">
                  <Icone n="forca" /> {Number(poder || 0).toLocaleString('pt-BR')}
                </span>
              </p>
              <p className="text-[11px] text-white/70 truncate mt-0.5">
                <Icone n={classeInfo ? classeInfo.icone : kit.icone} /> {classeInfo ? classeInfo.nome : kit.nome}
                {armaEquipada ? ` · ${armaEquipada.nome}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={onFecharMenu}
              aria-label="Fechar menu"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 text-white font-bold text-sm flex items-center justify-center shrink-0 active:scale-95"
            >
              ✕
            </button>
          </div>

          {/* Lista de opções (rolável para caber com folga em 360px de altura) */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
            {mostrarCreditos ? (
              <div className="space-y-2 text-xs text-white/85">
                <button type="button" onClick={() => setMostrarCreditos(false)} className="w-full px-3 py-2 rounded-xl bg-white/10 text-left font-bold text-white">Voltar ao menu</button>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-2 leading-relaxed">
                  <p className="font-black text-[#ffe066]">Créditos LPC</p>
                  <p>Os personagens usam peças do Universal LPC Spritesheet Character Generator, com licenças CC-BY-SA 3.0, GPL 3.0, OGA-BY 3.0 e outras indicadas no arquivo completo.</p>
                  <p><b>Autores e colaboradores:</b> bluecarrot16, JaidynReiman, ElizaWy, Benjamin K. Smith, Matthew Krohn, Johannes Sjölund, Michael Whitlock, Stephen Challener, Nila122, Evert, TheraHedwig, Durrani, MuffinElZangano, Manuel Riecke, Radomir Dopieralski, Pierre Vigier, Sander Frenken e demais autores listados no arquivo.</p>
                  <a href="/accordland/lpc/CREDITS-LPC.md" target="_blank" rel="noopener noreferrer" className="block text-sky-300 underline">Ver autores, peças, fontes e licenças completas</a>
                  <p className="font-black text-[#ffe066]">Monstros Vaelmor</p>
                  <p>Arte criada em código para o projeto Vaelmor. Consulte o arquivo de créditos para ver a fonte e a informação de licença disponível.</p>
                </div>
              </div>
            ) : mostrarAjuda ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setMostrarAjuda(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 text-xs font-bold text-white active:scale-[0.99]"
                >
                  <span>←</span>
                  <span>Voltar ao menu</span>
                </button>

                <div className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2 text-[11px] text-white/85">
                  <p className="font-black text-[#ffe066] text-xs">Controles rápidos</p>
                  <div className="space-y-1.5 leading-snug">
                    <p><b className="text-white"><Icone n="controle" /> Esquerda:</b> arraste para andar</p>
                    <p><b className="text-white"><Icone n={classeInfo?.icone || 'espada'} /> Atacar:</b> golpe principal (Espaço)</p>
                    <p><b className="text-white"><Icone n="brilho" /> 2 Magias:</b> skills equipadas (Q e E)</p>
                    <p><b className="text-white"><Icone n="vento" /> Dash:</b> esquiva rápida (Shift)</p>
                    <p><b className="text-white"><Icone n="balao" /> Centro-baixo:</b> entrar em prédios, falar com NPCs ou ver o ranking</p>
                    <p><b className="text-white"><Icone n="escudo" /> / <Icone n="espada" />:</b> a cidade e o Bosque das Cordas são seguros e sem monstros; siga ao Norte para o Pântano ou use os portais para Deserto e Picos (PVP, monstros e Bosses)</p>
                    <p><b className="text-white"><Icone n="livro" /> História Musical:</b> 7 mentores caminham pela cidade ensinando teoria musical popular! Complete os quizzes para subir de nível e ganhar moedas, armaduras e armas.</p>
                    <p><b className="text-white"><Icone n="coroa" /> Bosses & Baús:</b> bosses ficam mais fortes a cada Run (renascem em 30s) e soltam Baú Especial com Fragmentos de Armadura</p>
                  </div>
                </div>
              </div>
            ) : mostrarBosses ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setMostrarBosses(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 text-xs font-bold text-white active:scale-[0.99]"
                >
                  <span>←</span>
                  <span>Voltar ao menu</span>
                </button>

                <div className="rounded-2xl bg-gradient-to-br from-[#2a1842] to-[#1a1126] border border-amber-400/35 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-black text-xs text-amber-200"><Icone n="coroa" /> Registro de Bosses</p>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-black tabular-nums">
                      <Icone n="estrela" /> {totalEstrelas}
                    </span>
                  </div>
                  {destaqueBoss ? (
                    <p className="text-[10.5px] text-white/80">
                      Selo na cabeça: <b className="text-amber-300"><Icone n={destaqueBoss.icone} /> <Icone n="estrela" /> x{destaqueBoss.total}</b> ({destaqueBoss.nome})
                    </p>
                  ) : (
                    <p className="text-[10.5px] text-white/65">
                      Ajude a derrotar um boss nas Lands para ganhar estrelas!
                    </p>
                  )}

                  <div className="space-y-1.5 pt-1">
                    {BOSSES_LISTA.map(b => {
                      const qtd = estrelasBoss?.[b.id] || 0;
                      const landInfo = LANDS[b.landId];
                      return (
                        <div
                          key={b.id}
                          className={`rounded-xl px-2.5 py-2 border flex items-center justify-between gap-2 ${
                            qtd > 0
                              ? 'bg-white/[0.07] border-amber-300/30'
                              : 'bg-black/25 border-white/10 opacity-70'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-black text-[11.5px] text-white truncate">
                              <Icone n={b.icone} /> {b.nome}
                            </p>
                            <p className="text-[9.5px] text-white/60 truncate">
                              {landInfo?.nome || 'Land'} · Nv {b.nivel}
                            </p>
                            <p className="text-[9.5px] text-amber-100/75 leading-tight mt-0.5">
                              {b.conceitoMusical}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[11px] font-black shrink-0 tabular-nums ${
                              qtd > 0 ? 'bg-amber-400/20 text-[#fde047]' : 'bg-white/5 text-white/45'
                            }`}
                          >
                            {qtd} <Icone n="estrela" />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {recursos && (
                  <div className="rounded-xl bg-white/[0.05] border border-white/10 p-2 mb-1">
                    <p className="text-[10px] font-black uppercase tracking-wider text-white/65 mb-1.5 flex items-center justify-between">
                      <span><Icone n="mochila" /> Recursos</span>
                      <span className="text-[9px] font-bold normal-case text-emerald-300/85">Construção</span>
                    </p>
                    <div className="grid grid-cols-4 gap-1">
                      {RECURSOS_LISTA.map(r => (
                        <div
                          key={r.id}
                          title={r.nome}
                          className="rounded-lg bg-black/35 border border-white/10 py-1 px-1 flex flex-col items-center leading-tight"
                        >
                          <Icone n={r.icone} tam={12} />
                          <span className="text-[10px] font-black tabular-nums mt-0.5" style={{ color: r.corClara }}>
                            {recursos[r.id] || 0}
                          </span>
                          <span className="text-[8px] text-white/55 truncate max-w-full">{r.nome}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onFecharMenu();
                    onAbrirGrupo();
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-left active:scale-[0.99] transition"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base"><Icone n="pessoas" /></span>
                    <span className="font-bold text-xs text-white truncate">Grupo</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {membrosGrupo.length > 1 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-black tabular-nums">
                        {membrosGrupo.length}/{MAX_MEMBROS_GRUPO}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black tabular-nums">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      {online}
                    </span>
                    {conviteGrupo && (
                      <span className="w-4 h-4 rounded-full bg-emerald-400 text-[#052e16] text-[10px] font-black flex items-center justify-center">
                        !
                      </span>
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onFecharMenu();
                    onAbrirAtributos();
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-left active:scale-[0.99] transition"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base"><Icone n="grafico" /></span>
                    <span className="min-w-0">
                      <span className="block font-bold text-xs text-white leading-tight">Atributos</span>
                      <span className="block text-[10px] text-white/55 truncate">
                        <Icone n="forca" /> Poder {Number(poder || 0).toLocaleString('pt-BR')}
                        {armaEquipada ? ` · ${armaEquipada.nome}` : ''}
                      </span>
                    </span>
                  </span>
                  {pontosLivres > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#ff6b00] border border-[#ffe066] text-white text-[10px] font-black flex items-center justify-center shrink-0 tabular-nums">
                      +{pontosLivres}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => { setMostrarBosses(true); emitirAcaoTutorial('abrir_registro'); }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-left active:scale-[0.99] transition"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base"><Icone n="coroa" /></span>
                    <span className="font-bold text-xs text-white truncate">Registro de Bosses</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-black tabular-nums">
                      <Icone n="estrela" /> {totalEstrelas}
                    </span>
                    <span className="text-white/45 text-xs">›</span>
                  </span>
                </button>

                <button type="button" onClick={() => { onFecharMenu(); onAbrirTutoriais(); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#ffe066]/10 border border-[#ffe066]/35 text-left text-xs font-bold text-[#ffe066]">
                  <Icone n="livro" /> Tutoriais
                </button>

                {classeInfo && onAbrirForjaArmaduras && (
                  <button
                    type="button"
                    onClick={() => {
                      onFecharMenu();
                      onAbrirForjaArmaduras();
                    }}
                    data-tutorial="armaria_menu"
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-left active:scale-[0.99] transition"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base"><Icone n="escudo" /></span>
                      <span className="font-bold text-xs text-white truncate">Armaduras e Forja</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-sky-400/20 border border-sky-300/40 text-sky-200 text-[10px] font-black tabular-nums shrink-0">
                      <Icone n="peca" /> {fragmentosArmadura}
                    </span>
                  </button>
                )}

                {onComprarClave && <button type="button" disabled={coins < 50_000} onClick={onComprarClave} className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-100 text-xs font-bold disabled:opacity-45"><span><Icone n="chave" /> Claves douradas: {clavesDouradas}</span><span>Comprar · 50.000 <Icone n="moeda" /></span></button>}

                <button
                  type="button"
                  onClick={() => {
                    onFecharMenu();
                    onAbrirVisual();
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-left active:scale-[0.99] transition"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="text-base"><Icone n="camisa" /></span>
                    <span className="font-bold text-xs text-white">Visual do personagem</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onAlternarQualidade}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-left active:scale-[0.99] transition"
                >
                  <span className="flex items-center gap-2.5">
                    <Icone n={qualidade === 'bonito' ? 'brilho' : 'raio'} tam={16} />
                    <span className="font-bold text-xs text-white">Gráficos</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                      qualidade === 'bonito'
                        ? 'bg-amber-400/20 border-amber-300/50 text-amber-200'
                        : 'bg-sky-400/20 border-sky-300/50 text-sky-200'
                    }`}
                  >
                    {qualidade === 'bonito' ? 'Bonito' : 'Leve'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onFecharMenu();
                    onAbrirRanking('xp');
                  }}
                  data-tutorial="ranking"
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-left active:scale-[0.99] transition"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="text-base"><Icone n="trofeu" /></span>
                    <span className="font-bold text-xs text-white">Ranking completo</span>
                  </span>
                </button>

                {onEventos && (
                  <button
                    type="button"
                    onClick={() => { onFecharMenu(); onEventos(); }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-yellow-500/15 hover:bg-yellow-500/25 border border-yellow-400/40 text-left active:scale-[0.99] transition"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-base"><Icone n="moeda" /></span>
                      <span className="font-bold text-xs text-yellow-100">Eventos · Gold Land</span>
                    </span>
                    <span className="text-[10px] font-black text-yellow-300">10 por dia</span>
                  </button>
                )}

                {onTrocarNome && (
                  <button
                    type="button"
                    onClick={() => { onFecharMenu(); onTrocarNome(); }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-left active:scale-[0.99] transition"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-base"><Icone n="pergaminho" /></span>
                      <span className="font-bold text-xs text-amber-100">Pergaminho do Novo Nome</span>
                    </span>
                    <span className="text-[10px] font-black text-amber-300">1 uso</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setMostrarAjuda(true)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-left active:scale-[0.99] transition"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="text-base"><Icone n="controle" /></span>
                    <span className="font-bold text-xs text-white">Ajuda rápida dos controles</span>
                  </span>
                  <span className="text-white/45 text-xs">›</span>
                </button>

                <button type="button" onClick={() => setMostrarCreditos(true)} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-left text-xs font-bold text-white">
                  <Icone n="livro" tam={16} /> Créditos dos personagens
                </button>

                <div className="pt-1.5 mt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      onFecharMenu();
                      onSair();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 font-bold text-xs active:scale-[0.99] transition"
                  >
                    <span className="text-base"><Icone n="porta" /></span>
                    <span>Sair da Accord Land</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
