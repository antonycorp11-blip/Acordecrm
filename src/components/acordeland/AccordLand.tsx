import { useEffect, useRef, useState } from 'react';
import {
  T,
  MW,
  MH,
  PREDIOS,
  SALAS,
  POSTES,
  MAESTRO_QUIZ,
  ARENA_BOSS,
  PLACAS_REGIOES,
  portaDe,
  janelasDe,
  desenharBoneco,
  desenharArmaNaMao,
  montarVila,
  montarSala,
  obterRegiao,
  estaNaArenaBoss,
  type Visual,
  type Predio,
  type Npc,
  type RegiaoId,
} from './desenho';
import {
  BOSSES_LISTA,
  BOSS_RAIO_HIT,
  BOSS_RESPAWN_SEG,
  RAIO_AREA_BOSS,
  adicionarAvisosCirculoBoss,
  calcularHpMaxBoss,
  criarEstadoBoss,
  desenharAvisosBoss,
  desenharBoss,
  desenharNotasBoss,
  desenharPedestalRespawnBoss,
  dispararOndaNotasBoss,
  formatarTempoRespawn,
  obterBossDef,
  renascerBoss,
  type BossAtaque,
  type BossHudEstado,
  type PayloadBossSync,
} from './boss';
import {
  MAX_MEMBROS_GRUPO,
  ModalGrupo,
  type ConviteGrupo,
  type JogadorOnlineItem,
} from './ModalGrupo';
import { obterCicloDiaNoite } from './ciclo';
import { supabase as supaOnline } from '../jogos/ritmo-pro/services/supabaseClient';
import { sortearPergunta, type PerguntaQuiz } from './quiz';
import {
  carregarMissoes,
  contarResgatesPendentes,
  passoTutorialAtual,
  registrarEventoMissao,
  resgatarRecompensa,
  sincronizarHistorico,
  type EstadoMissoes,
  type EventoMissao,
} from './missoes';
import { ModalQuiz, PainelMissoes } from './PainelMissoes';
import {
  ATRIBUTOS_BASE,
  PONTOS_POR_NIVEL,
  calcularStatus,
  normalizarAtributos,
  type Atributos,
} from './atributos';
import { PainelAtributos } from './PainelAtributos';
import { obterKitInstrumento, type KitInstrumento } from './instrumentos';
import {
  CLASSES_INFO,
  INVENTARIO_RAID_VAZIO,
  ITENS_RAID_MAPA,
  descontarItensRaid,
  ehClasseValida,
  normalizarProgressoCombate,
  obterArma,
  obterSkillsEquipadasDef,
  sortearItemRaid,
  verificarRequisitos,
  type ArmaDef,
  type ClasseId,
  type InventarioRaid,
  type SkillCatalogo,
} from './classes';
import { ModalEscolhaClasse } from './ModalEscolhaClasse';
import { ModalSalaMagias, type AbaSalaMagias } from './ModalSalaMagias';
import { DIR_VETOR, criarEfeitoVisual, desenharEfeitoVisual, type EfeitoVisual } from './efeitos';
import {
  acumularXpVila,
  buscarRanking,
  enviarLoteXp,
  lerXpPendente,
  type AlunoRanking,
} from './ranking';
import {
  TELAO_H,
  TELAO_PE_Y,
  TELAO_W,
  TELAO_X,
  TELAO_Y,
  atualizarCanvasTelao,
  criarCanvasTelao,
  desenharBrilhoTelaoNoite,
  desenharTelaoNoMapa,
  estaPertoDoTelao,
} from './telao';
import { ModalRanking } from './ModalRanking';

// ACCORD LAND (MVP) — vila 2D vista de cima. Só na horizontal.
// Modo "Leve" para celular fraco (resolução baixa, poucos efeitos) e "Bonito" para celular bom
// (dobro de resolução, nuvens, borboletas, mais partículas).

type Salvo = {
  nome: string;
  visual: Visual;
  nivel: number;
  xp: number;
  coins: number;
  atributos?: Atributos;
  pontosLivres?: number;
  classe?: ClasseId;
  armaEquipada?: string;
  armasDesbloqueadas?: string[];
  skillsDesbloqueadas?: string[];
  skillsEquipadas?: [string, string];
  itensRaid?: InventarioRaid;
};

type Monstro = {
  x: number;
  y: number;
  hp: number;
  max: number;
  vx: number;
  vy: number;
  t: number;
  cor: number;
  hit: number;
  morto: number;
  fase: number;
  lento: number;
  atordoado: number;
  regiao: RegiaoId;
  danoMult: number;
  xpMult: number;
  coinsMult: number;
  chanceRaid: number;
  invocadoBoss?: boolean;
};

type Tiro = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  dano: number;
  crit: boolean;
  cor: string;
  atravessa?: boolean;
  empurrao?: number;
  acertados?: Set<object | string>;
  estilo: 'nota' | 'raio' | 'bolinha' | 'tecla' | 'flecha' | 'energia';
  explodeRaio?: number;
};

type ZonaDano = {
  x: number;
  y: number;
  raio: number;
  vida: number;
  vidaMax: number;
  tick: number;
  intervalo: number;
  multDano: number;
  cor: string;
  tipo: 'distorcao' | 'vibrato' | 'armadilha_acorde' | 'eco_arcano' | 'solo_trovao';
  segueJogador?: boolean;
};

type BauTesouro = { x: number; y: number; respawn: number; fase: number };

type Rajada = {
  tipo: 'rufo' | 'dedilhado';
  restantes: number;
  timer: number;
  intervalo: number;
  dirX: number;
  dirY: number;
};

type RastroDash = { x: number; y: number; vida: number; vidaMax: number };
type Texto = { x: number; y: number; txt: string; cor: string; vida: number };
type Particula = { x: number; y: number; vx: number; vy: number; vida: number; cor: string; tam: number };
type NotaColetavel = { x: number; y: number; respawn: number; fase: number };
type Qualidade = 'leve' | 'bonito';
type Pos = { cena: string; x: number; y: number };

type HudEstado = {
  nivel: number;
  xp: number;
  coins: number;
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
  classe?: ClasseId;
  armaEquipada?: string;
  armasDesbloqueadas: string[];
  skillsDesbloqueadas: string[];
  skillsEquipadas?: [string, string];
  itensRaid: InventarioRaid;
  regiaoNome: string;
  regiaoIcone: string;
  regiaoCor: string;
};

const CHAVE = 'accordland_v1';
const CHAVE_POS = 'accordland_pos';
const CHAVE_QUAL = 'accordland_qualidade';
const VISTA = 220;
const RAIO_ZONA_SEGURA = 120;

const PELES = ['#f9d7b5', '#e8b48a', '#c68642', '#8d5524', '#5c3a1e'];
const CORES_CABELO = ['#2b2118', '#6b3e1e', '#e0b13a', '#c0392b', '#7d3cff', '#1e88e5', '#f5f5f5'];
const CORES_ROUPA = ['#ff6b00', '#1e88e5', '#2ecc71', '#e91e63', '#ffcc22', '#3b2a22', '#f2f2f2', '#8e44ad'];
const NOMES_CABELO = ['Curto', 'Topete', 'Longo', 'Moicano', 'Careca'];
const MONSTROS = [
  { cor: '#a259ff', claro: '#cfa8ff', escuro: '#6a2fc0' },
  { cor: '#ff5a5f', claro: '#ffa3a6', escuro: '#b8282d' },
  { cor: '#21c2a5', claro: '#8ef0dd', escuro: '#0e8170' },
];
const PRACA = { x: 44.5 * T, y: 34 * T };
const POS_INICIO_TUTORIAL = { x: 44.5 * T, y: 43 * T };
const JANELAS_VILA = PREDIOS.flatMap(janelasDe);

const xpParaNivel = (n: number) => 40 + n * 30;
const lerJSON = <X,>(k: string): X | null => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const visualPadrao = (): Visual => ({ pele: PELES[1], cabelo: 0, corCabelo: CORES_CABELO[0], camisa: CORES_ROUPA[0], calca: CORES_ROUPA[5], olhos: 0 });
const qualidadeInicial = (): Qualidade => {
  const salvo = localStorage.getItem(CHAVE_QUAL);
  if (salvo === 'leve' || salvo === 'bonito') return salvo;
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.hardwareConcurrency || 2) >= 6 && (nav.deviceMemory || 4) >= 4 ? 'bonito' : 'leve';
};
const normalizarTecla = (k: string) => (k.length === 1 ? k.toLowerCase() : k);
const estaNaZonaSegura = (cenaId: string, x: number, y: number) =>
  cenaId !== 'vila' || Math.hypot(x - PRACA.x, y - PRACA.y) < RAIO_ZONA_SEGURA;

function normalizarSalvo(raw: Salvo | null, instrumento?: string, kit?: KitInstrumento): Salvo | null {
  if (!raw) return null;
  const nivel = Math.max(1, Math.floor(raw.nivel || 1));
  const { atributos, pontosLivres } = normalizarAtributos(nivel, raw.atributos, raw.pontosLivres);
  const kitUso = kit || obterKitInstrumento(instrumento);
  const prog = normalizarProgressoCombate(raw, instrumento, kitUso);
  return {
    ...raw,
    nivel,
    xp: Math.max(0, raw.xp || 0),
    coins: Math.max(0, raw.coins || 0),
    atributos,
    pontosLivres,
    classe: prog.classe,
    armaEquipada: prog.armaEquipada,
    armasDesbloqueadas: prog.armasDesbloqueadas,
    skillsDesbloqueadas: prog.skillsDesbloqueadas,
    skillsEquipadas: prog.skillsEquipadas,
    itensRaid: prog.itensRaid,
  };
}

function montarVinheta(w: number, h: number) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,30,.35)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  return cv;
}

export default function AccordLand({ nomeJogador, instrumento, onSair, onAbrir }: {
  nomeJogador?: string;
  instrumento?: string;
  onSair: () => void;
  onAbrir?: (acao: string) => void;
}) {
  const kit = obterKitInstrumento(instrumento);
  const kitRef = useRef<KitInstrumento>(kit);
  kitRef.current = kit;

  const [salvo, setSalvo] = useState<Salvo | null>(() => normalizarSalvo(lerJSON<Salvo>(CHAVE), instrumento, kit));
  const [criando, setCriando] = useState<boolean>(() => !lerJSON<Salvo>(CHAVE));
  const [visual, setVisual] = useState<Visual>(() => lerJSON<Salvo>(CHAVE)?.visual || visualPadrao());
  const [qualidade, setQualidade] = useState<Qualidade>(qualidadeInicial);
  const [online, setOnline] = useState(1);
  const [hud, setHud] = useState<HudEstado>(() => {
    const s = normalizarSalvo(lerJSON<Salvo>(CHAVE), instrumento, kit);
    const nivel = s?.nivel || 1;
    const atributos = s?.atributos || { ...ATRIBUTOS_BASE };
    const armaInit = obterArma(s?.armaEquipada, s?.classe);
    const st = calcularStatus(nivel, atributos);
    const hpMax = st.hpMax + (armaInit?.bonus.vidaMax || 0);
    return {
      nivel,
      xp: s?.xp || 0,
      coins: s?.coins || 0,
      hp: hpMax,
      hpMax,
      cd1: 0,
      cd2: 0,
      cdDash: 0,
      cena: 'vila',
      horaTxt: '08:00',
      ehNoite: false,
      zonaSegura: true,
      atributos,
      pontosLivres: s?.pontosLivres ?? 0,
      buffVel: 0,
      classe: s?.classe,
      armaEquipada: s?.armaEquipada,
      armasDesbloqueadas: s?.armasDesbloqueadas || [],
      skillsDesbloqueadas: s?.skillsDesbloqueadas || [],
      skillsEquipadas: s?.skillsEquipadas,
      itensRaid: s?.itensRaid || { ...INVENTARIO_RAID_VAZIO },
      regiaoNome: 'Vila Central',
      regiaoIcone: '🏘️',
      regiaoCor: '#fde047',
    };
  });
  const [porta, setPorta] = useState<Predio | null>(null);
  const [npc, setNpc] = useState<Npc | null>(null);
  const [pertoTelao, setPertoTelao] = useState(false);
  const [ranking, setRanking] = useState<AlunoRanking[]>([]);
  const [carregandoRanking, setCarregandoRanking] = useState(true);
  const [abrirRanking, setAbrirRanking] = useState(false);
  const [abaSalaMagias, setAbaSalaMagias] = useState<AbaSalaMagias | null>(null);
  const [abrirGrupo, setAbrirGrupo] = useState(false);
  const [meuIdHud, setMeuIdHud] = useState('');
  const [membrosGrupo, setMembrosGrupo] = useState<string[]>([]);
  const [jogadoresOnline, setJogadoresOnline] = useState<JogadorOnlineItem[]>([]);
  const [conviteGrupo, setConviteGrupo] = useState<ConviteGrupo | null>(null);
  const [convidadosRecentes, setConvidadosRecentes] = useState<string[]>([]);
  const [bossHud, setBossHud] = useState<BossHudEstado | null>(null);
  const [aviso, setAviso] = useState('');
  const [toastMissao, setToastMissao] = useState('');
  const [missoes, setMissoes] = useState<EstadoMissoes>(carregarMissoes);
  const [abrirMissoes, setAbrirMissoes] = useState(false);
  const [abrirAtributos, setAbrirAtributos] = useState(false);
  const [perguntaQuiz, setPerguntaQuiz] = useState<PerguntaQuiz | null>(null);
  const [retrato, setRetrato] = useState(() => window.innerHeight > window.innerWidth);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const botoes = useRef({ atacar: false, skill1: false, skill2: false, dash: false });
  const joy = useRef({ id: -1, ox: 0, oy: 0, dx: 0, dy: 0 });
  const [joyVis, setJoyVis] = useState<{ ox: number; oy: number; dx: number; dy: number } | null>(null);
  const teclas = useRef<Record<string, boolean>>({});
  const comandos = useRef<{
    entrar: (p: Predio) => void;
    salvarPos: () => void;
    ganhar: (xp: number, coins: number) => void;
    aplicarAtributos: (a: Atributos, livres: number) => void;
    definirClasse: (cl: ClasseId) => void;
    desbloquearSkill: (sk: SkillCatalogo) => void;
    equiparSkill: (skillId: string, slot: 0 | 1) => void;
    desbloquearArma: (arma: ArmaDef) => void;
    equiparArma: (armaId: string) => void;
    convidarGrupo: (alvoId: string) => void;
    aceitarConvite: () => void;
    recusarConvite: () => void;
    sairGrupo: () => void;
  } | null>(null);
  const missoesRef = useRef<EstadoMissoes>(missoes);
  missoesRef.current = missoes;
  const precisaEscolherClasse = !criando && salvo !== null && !hud.classe;
  const modalAbertoRef = useRef(false);
  modalAbertoRef.current = abrirMissoes || perguntaQuiz !== null || abrirAtributos || abrirRanking || abaSalaMagias !== null || abrirGrupo || precisaEscolherClasse;
  const telaoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ativoMontadoRef = useRef(true);
  const quizRecentes = useRef<number[]>([]);
  const avisoTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);

  const mostrarAviso = (t: string) => {
    setAviso(t);
    if (avisoTimer.current) window.clearTimeout(avisoTimer.current);
    avisoTimer.current = window.setTimeout(() => setAviso(''), 2600);
  };
  const mostrarAvisoRef = useRef(mostrarAviso);
  mostrarAvisoRef.current = mostrarAviso;

  const mostrarToastMissao = (nomes: string[]) => {
    if (nomes.length === 0) return;
    setToastMissao(nomes.length === 1 ? `🏆 Missão concluída: ${nomes[0]}!` : `🏆 ${nomes.length} missões concluídas!`);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMissao(''), 3400);
  };
  const aplicarEventoMissao = (ev: EventoMissao) => {
    const res = registrarEventoMissao(missoesRef.current, ev);
    if (res.mudou) {
      missoesRef.current = res.estado;
      setMissoes(res.estado);
    }
    if (res.concluidas.length > 0) mostrarToastMissao(res.concluidas);
  };
  const dispararMissaoRef = useRef(aplicarEventoMissao);
  dispararMissaoRef.current = aplicarEventoMissao;

  const atualizarRanking = async () => {
    if (!ativoMontadoRef.current) return;
    setCarregandoRanking(true);
    const lista = await buscarRanking();
    if (!ativoMontadoRef.current) return;
    if (lista) setRanking(lista);
    setCarregandoRanking(false);
  };

  useEffect(() => {
    if (!telaoCanvasRef.current) telaoCanvasRef.current = criarCanvasTelao();
    atualizarCanvasTelao(telaoCanvasRef.current, ranking, carregandoRanking);
  }, [ranking, carregandoRanking]);

  useEffect(() => {
    ativoMontadoRef.current = true;
    const carregar = async () => {
      if (!ativoMontadoRef.current) return;
      setCarregandoRanking(true);
      const lista = await buscarRanking();
      if (!ativoMontadoRef.current) return;
      if (lista) setRanking(lista);
      setCarregandoRanking(false);
    };

    void carregar();
    const timerRanking = window.setInterval(() => {
      void carregar();
    }, 60_000);

    const timerXp = window.setInterval(() => {
      if (lerXpPendente() <= 0) return;
      void enviarLoteXp().then(enviou => {
        if (enviou && ativoMontadoRef.current) void carregar();
      });
    }, 30_000);

    const aoSairPagina = () => {
      if (lerXpPendente() > 0) void enviarLoteXp({ keepalive: true });
    };
    window.addEventListener('pagehide', aoSairPagina);

    return () => {
      ativoMontadoRef.current = false;
      window.clearInterval(timerRanking);
      window.clearInterval(timerXp);
      window.removeEventListener('pagehide', aoSairPagina);
      if (lerXpPendente() > 0) void enviarLoteXp({ keepalive: true });
    };
  }, []);

  useEffect(() => {
    const sincronizar = () => {
      const posAtual = lerJSON<Pos>(CHAVE_POS);
      const res = sincronizarHistorico(missoesRef.current, posAtual?.cena === 'ritmo');
      if (res.mudou) {
        missoesRef.current = res.estado;
        setMissoes(res.estado);
      }
      if (res.concluidas.length > 0) mostrarToastMissao(res.concluidas);
    };
    sincronizar();
    const aoVisivel = () => { if (!document.hidden) sincronizar(); };
    window.addEventListener('focus', sincronizar);
    window.addEventListener('storage', sincronizar);
    document.addEventListener('visibilitychange', aoVisivel);
    return () => {
      window.removeEventListener('focus', sincronizar);
      window.removeEventListener('storage', sincronizar);
      document.removeEventListener('visibilitychange', aoVisivel);
      if (avisoTimer.current) window.clearTimeout(avisoTimer.current);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    const travar = async () => {
      try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.(); } catch { /* sem suporte */ }
      try { await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape'); } catch { /* sem suporte */ }
    };
    travar();
    const medir = () => setRetrato(window.innerHeight > window.innerWidth);
    window.addEventListener('resize', medir);
    window.addEventListener('orientationchange', medir);
    return () => {
      window.removeEventListener('resize', medir);
      window.removeEventListener('orientationchange', medir);
      try { screen.orientation?.unlock?.(); } catch { /* */ }
      try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); } catch { /* */ }
    };
  }, []);

  useEffect(() => {
    if (criando || !salvo || retrato) return;
    const bonito = qualidade === 'bonito';
    const E = bonito ? 2 : 1;
    const cv = canvasRef.current!;
    const c = cv.getContext('2d', { alpha: false })!;
    const vila = montarVila();
    const salas: Record<string, ReturnType<typeof montarSala>> = {};
    let VW = 0, VH = 0, vinheta = montarVinheta(1, 1);
    const ajustar = () => {
      const w = window.innerWidth, h = Math.max(1, window.innerHeight);
      VH = VISTA; VW = Math.round(VISTA * Math.max(1, w / h));
      cv.width = VW * E; cv.height = VH * E;
      c.imageSmoothingEnabled = false;
      vinheta = montarVinheta(VW, VH);
    };
    ajustar();
    window.addEventListener('resize', ajustar);

    // cena atual: vila ou sala de um prédio
    const posSalva = lerJSON<Pos>(CHAVE_POS);
    const cena = { id: 'vila', mapa: vila.canvas, solido: vila.solido, w: MW, h: MH };
    const irPara = (id: string) => {
      if (id === 'vila') Object.assign(cena, { id, mapa: vila.canvas, solido: vila.solido, w: MW, h: MH });
      else { const s = SALAS[id]; if (!salas[id]) salas[id] = montarSala(s); Object.assign(cena, { id, mapa: salas[id].canvas, solido: salas[id].solido, w: s.w, h: s.h }); }
    };

    const salvoAtual = normalizarSalvo(lerJSON<Salvo>(CHAVE) || salvo, instrumento, kitRef.current) || salvo;
    const attrInit = normalizarAtributos(salvoAtual.nivel, salvoAtual.atributos, salvoAtual.pontosLivres);
    const progInit = normalizarProgressoCombate(salvoAtual, instrumento, kitRef.current);
    const est = {
      nivel: salvoAtual.nivel,
      xp: salvoAtual.xp,
      coins: salvoAtual.coins,
      atributos: attrInit.atributos,
      pontosLivres: attrInit.pontosLivres,
      classe: progInit.classe,
      armaEquipada: progInit.armaEquipada,
      armasDesbloqueadas: [...progInit.armasDesbloqueadas],
      skillsDesbloqueadas: [...progInit.skillsDesbloqueadas],
      skillsEquipadas: progInit.skillsEquipadas ? ([...progInit.skillsEquipadas] as [string, string]) : undefined,
      itensRaid: { ...progInit.itensRaid },
    };
    const meuNome = salvo.nome || 'Músico';
    const statusComArma = () => {
      const base = calcularStatus(est.nivel, est.atributos);
      const arma = obterArma(est.armaEquipada, est.classe);
      return {
        ...base,
        arma,
        danoBase: base.danoBase + (arma?.dano || 0),
        hpMax: base.hpMax + (arma?.bonus.vidaMax || 0),
        chanceCrit: Math.min(0.75, base.chanceCrit + (arma?.bonus.critPct || 0) / 100),
        fatorRecarga: Math.max(0.4, base.fatorRecarga * (1 - (arma?.bonus.recargaPct || 0) / 100)),
        bonusEmpurrao: arma?.bonus.empurrao || 0,
      };
    };
    const statusInit = statusComArma();
    const tutorialNoInicio = missoesRef.current.tutorial.tut_praca.prog < 1;
    const p = {
      x: tutorialNoInicio && !posSalva ? POS_INICIO_TUTORIAL.x : PRACA.x,
      y: tutorialNoInicio && !posSalva ? POS_INICIO_TUTORIAL.y : PRACA.y,
      dir: tutorialNoInicio && !posSalva ? 2 : 0,
      passo: 0,
      hp: statusInit.hpMax,
      inv: 0,
      ataque: 0,
      cd1: 0,
      cd2: 0,
      cdDash: 0,
      dashT: 0,
      dashVx: 0,
      dashVy: 0,
      dashRastroCd: 0,
      kbVx: 0,
      kbVy: 0,
      buffVel: 0,
    };
    if (posSalva && (posSalva.cena === 'vila' || SALAS[posSalva.cena])) { irPara(posSalva.cena); p.x = posSalva.x; p.y = posSalva.y; }

    const livre = (x: number, y: number) => {
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      return tx >= 0 && ty >= 0 && tx < cena.w && ty < cena.h && !cena.solido[ty * cena.w + tx];
    };
    const okVila = (x: number, y: number) => {
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      return tx > 0 && ty > 0 && tx < MW - 1 && ty < MH - 1 && !vila.solido[ty * MW + tx];
    };
    const sortearPosNaRegiao = (regiao?: RegiaoId): { x: number; y: number } => {
      const caixa = (r?: RegiaoId): [number, number, number, number] => {
        if (r === 'floresta') return [3, 59, 55, 87];
        if (r === 'lago') return [58, 59, 136, 87];
        if (r === 'ruinas') return [91, 3, 136, 55];
        if (r === 'vila') return [3, 3, 87, 56];
        return [3, 3, MW - 4, MH - 4];
      };
      const [x0, y0, x1, y1] = caixa(regiao);
      let x = (x0 + (x1 - x0) * 0.5) * T, y = (y0 + (y1 - y0) * 0.5) * T, tent = 0;
      do {
        x = (x0 + Math.random() * (x1 - x0)) * T;
        y = (y0 + Math.random() * (y1 - y0)) * T;
        tent++;
      } while (
        tent < 70 &&
        (
          vila.solido[Math.floor(y / T) * MW + Math.floor(x / T)] ||
          Math.hypot(x - p.x, y - p.y) < 130 ||
          Math.hypot(x - PRACA.x, y - PRACA.y) < 150 ||
          estaNaArenaBoss(x, y, 28)
        )
      );
      return { x, y };
    };
    const novoMonstro = (
      ehNoite = false,
      regiaoForcada?: RegiaoId,
      posFixa?: { x: number; y: number },
      invocadoBoss = false,
    ): Monstro => {
      const pos = posFixa || sortearPosNaRegiao(regiaoForcada);
      const reg = obterRegiao(pos.x, pos.y);
      const fatorInv = invocadoBoss ? 0.72 : 1;
      const baseMax = Math.round((20 + est.nivel * 6) * reg.multHp * fatorInv);
      const max = ehNoite ? Math.round(baseMax * 1.25) : baseMax;
      const cor = invocadoBoss
        ? 0
        : reg.id === 'ruinas'
          ? (Math.random() > 0.4 ? 1 : 0)
          : reg.id === 'lago'
            ? 2
            : Math.floor(Math.random() * MONSTROS.length);
      return {
        x: pos.x,
        y: pos.y,
        hp: max,
        max,
        vx: 0,
        vy: 0,
        t: 0,
        cor,
        hit: 0,
        morto: 0,
        fase: Math.random() * 6,
        lento: 0,
        atordoado: 0,
        regiao: reg.id,
        danoMult: reg.multDano * (invocadoBoss ? 0.85 : 1),
        xpMult: reg.multXp * (invocadoBoss ? 0.6 : 1),
        coinsMult: reg.multCoins * (invocadoBoss ? 0.5 : 1),
        chanceRaid: invocadoBoss ? 0.08 : reg.chanceRaid,
        invocadoBoss,
      };
    };
    const novaPosNota = (): { x: number; y: number } => {
      let x = PRACA.x, y = PRACA.y + 80, tent = 0;
      do { x = (4 + Math.random() * (MW - 8)) * T; y = (4 + Math.random() * (MH - 8)) * T; tent++; }
      while (tent < 60 && (vila.solido[Math.floor(y / T) * MW + Math.floor(x / T)] || Math.hypot(x - p.x, y - p.y) < 90 || Math.hypot(x - PRACA.x, y - PRACA.y) < 60 || estaNaArenaBoss(x, y, 16)));
      return { x, y };
    };
    const notas: NotaColetavel[] = Array.from({ length: 16 }, (_, i) => {
      if (i === 0) return { x: 33 * T + 8, y: 29.5 * T, respawn: 0, fase: i * 0.7 };
      if (i === 1) return { x: 56 * T + 8, y: 29.5 * T, respawn: 0, fase: i * 0.7 };
      if (i === 2) return { x: 44.5 * T, y: 40 * T, respawn: 0, fase: i * 0.7 };
      const pos = novaPosNota();
      return { x: pos.x, y: pos.y, respawn: 0, fase: i * 0.7 };
    });
    const novaPosBau = (): { x: number; y: number } => {
      let x = 20 * T, y = 20 * T, tent = 0;
      do { x = (4 + Math.random() * (MW - 8)) * T; y = (4 + Math.random() * (MH - 8)) * T; tent++; }
      while (tent < 80 && (vila.solido[Math.floor(y / T) * MW + Math.floor(x / T)] || Math.hypot(x - PRACA.x, y - PRACA.y) < 170 || estaNaArenaBoss(x, y, 20)));
      return { x, y };
    };
    const baus: BauTesouro[] = Array.from({ length: 7 }, (_, i) => {
      const pos = novaPosBau();
      return { x: pos.x, y: pos.y, respawn: 0, fase: i * 1.4 };
    });
    const cicloInit = obterCicloDiaNoite();
    const regioesSpawn: RegiaoId[] = [
      'vila', 'vila', 'vila', 'vila', 'vila', 'vila', 'vila', 'vila',
      'floresta', 'floresta', 'floresta', 'floresta', 'floresta', 'floresta', 'floresta', 'floresta',
      'lago', 'lago', 'lago', 'lago', 'lago', 'lago',
      'ruinas', 'ruinas', 'ruinas', 'ruinas', 'ruinas', 'ruinas',
    ];
    const monstros: Monstro[] = regioesSpawn.map(r => novoMonstro(cicloInit.ehNoite, r));
    const boss = criarEstadoBoss(0);
    const tiros: Tiro[] = [];
    const zonas: ZonaDano[] = [];
    const rajadas: Rajada[] = [];
    const efeitos: EfeitoVisual[] = [];
    const rastros: RastroDash[] = [];
    const textos: Texto[] = [];
    const parts: Particula[] = [];
    const ambiente: Particula[] = [];
    const nuvens = bonito ? Array.from({ length: 6 }, () => ({ x: Math.random() * MW * T, y: Math.random() * MH * T, r: 40 + Math.random() * 40 })) : [];
    const borboletas = bonito ? Array.from({ length: 12 }, () => ({ x: Math.random() * MW * T, y: Math.random() * MH * T, f: Math.random() * 6, cor: ['#fff176', '#f8bbd0', '#b3e5fc', '#ffffff'][Math.floor(Math.random() * 4)] })) : [];
    const MAX_PARTS = bonito ? 140 : 50;
    const MAX_EFEITOS = bonito ? 32 : 20;

    const salvar = () => localStorage.setItem(CHAVE, JSON.stringify({
      ...salvo,
      nivel: est.nivel,
      xp: est.xp,
      coins: est.coins,
      atributos: est.atributos,
      pontosLivres: est.pontosLivres,
      classe: est.classe,
      armaEquipada: est.armaEquipada,
      armasDesbloqueadas: est.armasDesbloqueadas,
      skillsDesbloqueadas: est.skillsDesbloqueadas,
      skillsEquipadas: est.skillsEquipadas,
      itensRaid: est.itensRaid,
    }));
    const salvarPos = () => localStorage.setItem(CHAVE_POS, JSON.stringify({ cena: cena.id, x: p.x, y: p.y }));
    // garante persistência imediata de pontos retroativos e migração para jogadores antigos
    salvar();

    const estourar = (x: number, y: number, cor: string, n: number) => {
      for (let i = 0; i < n * E && parts.length < MAX_PARTS; i++) {
        const a = Math.random() * 6.28, v = 30 + Math.random() * 60;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, vida: .5 + Math.random() * .3, cor, tam: bonito ? 1.5 : 2 });
      }
    };
    const adicionarEfeito = (ef: EfeitoVisual) => {
      if (efeitos.length >= MAX_EFEITOS) efeitos.shift();
      efeitos.push(ef);
    };
    const atualizarHudAgora = () => {
      const ci = obterCicloDiaNoite();
      const st = statusComArma();
      const reg = obterRegiao(p.x, p.y);
      setHud({
        nivel: est.nivel,
        xp: est.xp,
        coins: est.coins,
        hp: Math.round(p.hp),
        hpMax: st.hpMax,
        cd1: p.cd1,
        cd2: p.cd2,
        cdDash: p.cdDash,
        cena: cena.id,
        horaTxt: ci.horaTxt,
        ehNoite: ci.ehNoite,
        zonaSegura: estaNaZonaSegura(cena.id, p.x, p.y),
        atributos: { ...est.atributos },
        pontosLivres: est.pontosLivres,
        buffVel: p.buffVel,
        classe: est.classe,
        armaEquipada: est.armaEquipada,
        armasDesbloqueadas: [...est.armasDesbloqueadas],
        skillsDesbloqueadas: [...est.skillsDesbloqueadas],
        skillsEquipadas: est.skillsEquipadas ? ([...est.skillsEquipadas] as [string, string]) : undefined,
        itensRaid: { ...est.itensRaid },
        regiaoNome: cena.id === 'vila' ? reg.nome : (SALAS[cena.id]?.nome || 'Sala'),
        regiaoIcone: cena.id === 'vila' ? reg.icone : '🏠',
        regiaoCor: cena.id === 'vila' ? reg.cor : '#fde047',
      });
    };

    const ganhar = (xp: number, coins: number, x: number, y: number, sufixo = '') => {
      est.xp += xp; est.coins += coins;
      acumularXpVila(xp);
      const txtCoins = coins > 0 ? `  +${coins}` : '';
      textos.push({ x, y: y - 20, txt: `+${xp} XP${txtCoins}${sufixo}`, cor: sufixo ? '#4ade80' : '#ffe066', vida: 1.05 });
      while (est.xp >= xpParaNivel(est.nivel)) {
        est.xp -= xpParaNivel(est.nivel);
        est.nivel++;
        est.pontosLivres += PONTOS_POR_NIVEL;
        const stNovo = statusComArma();
        p.hp = stNovo.hpMax;
        textos.push({ x: p.x, y: p.y - 36, txt: `NÍVEL ${est.nivel}! +3 PTS`, cor: '#fff', vida: 1.9 });
        estourar(p.x, p.y - 12, '#ffcc22', 20);
      }
      salvar();
    };

    // ===== ONLINE + PVP + GRUPO (PT) + BOSS (Supabase Realtime broadcast, canal 'accordland-vila') =====
    const meuId = Math.random().toString(36).slice(2, 10);
    setMeuIdHud(meuId);
    type Outro = {
      nome: string;
      visual: Visual;
      cena: string;
      x: number;
      y: number;
      tx: number;
      ty: number;
      dir: number;
      mov: boolean;
      passo: number;
      visto: number;
      hp: number;
      hpMax: number;
      classe?: ClasseId;
      arma?: string;
    };
    const outros = new Map<string, Outro>();
    let ultimoAtacante: { id: string; nome: string; em: number } | null = null;
    let grupoId: string | null = null;
    let grupoMembros: string[] = [];
    let conviteAtual: ConviteGrupo | null = null;
    const convidadosMap = new Map<string, number>();

    const ehDoGrupo = (id: string) => grupoMembros.length > 1 && grupoMembros.includes(id);
    const sincronizarGrupoUI = () => {
      setMembrosGrupo([...grupoMembros]);
      setConviteGrupo(conviteAtual ? { ...conviteAtual } : null);
      const agora = performance.now();
      const ativos: string[] = [];
      convidadosMap.forEach((em, id) => {
        if (agora - em < 15000) ativos.push(id);
        else convidadosMap.delete(id);
      });
      setConvidadosRecentes(ativos);
    };
    const removerDoGrupoLocal = (id: string) => {
      if (!grupoMembros.includes(id)) return;
      grupoMembros = grupoMembros.filter(m => m !== id);
      if (grupoMembros.length <= 1) {
        grupoId = null;
        grupoMembros = [];
      }
      sincronizarGrupoUI();
    };

    const canal = supaOnline.channel('accordland-vila', { config: { broadcast: { self: false } } });

    // Envio econômico: máx ~4.5x/s (220ms) quando muda; parado 1x a cada 3s (3000ms)
    let ultimoEnvio = 0, ultimaPos = '';
    const enviar = (agora: number, forcar = false) => {
      const st = statusComArma();
      const hpInt = Math.max(0, Math.round(p.hp));
      const hpMaxInt = Math.round(st.hpMax);
      const rx = Math.round(p.x), ry = Math.round(p.y);
      const chave = `${cena.id}|${rx}|${ry}|${p.dir}|${hpInt}|${hpMaxInt}|${est.classe || ''}|${est.armaEquipada || ''}`;
      const mudou = chave !== ultimaPos;
      if (!forcar) {
        if (mudou && agora - ultimoEnvio < 220) return;
        if (!mudou && agora - ultimoEnvio < 3000) return;
      }
      ultimoEnvio = agora;
      ultimaPos = chave;
      canal.send({
        type: 'broadcast',
        event: 'pos',
        payload: {
          id: meuId,
          nome: meuNome,
          visual: salvo.visual,
          cena: cena.id,
          x: rx,
          y: ry,
          dir: p.dir,
          mov: mudou,
          hp: hpInt,
          hpMax: hpMaxInt,
          classe: est.classe,
          arma: est.armaEquipada,
        },
      });
    };

    const enviarFx = (tipo: string, x: number, y: number, dir: number, cor?: string, dx?: number, dy?: number) => {
      canal.send({
        type: 'broadcast',
        event: 'fx',
        payload: {
          id: meuId,
          cena: cena.id,
          tipo,
          x: Math.round(x),
          y: Math.round(y),
          dir,
          cor,
          dx,
          dy,
        },
      });
    };

    const enviarXpGrupo = (xp: number, coins: number, x: number, y: number) => {
      if (grupoMembros.length <= 1 || cena.id !== 'vila') return;
      const temPerto = grupoMembros.some(id => {
        if (id === meuId) return false;
        const o = outros.get(id);
        return o && o.cena === 'vila' && Math.hypot(o.x - x, o.y - y) <= 340;
      });
      if (!temPerto) return;
      canal.send({
        type: 'broadcast',
        event: 'ptXp',
        payload: {
          de: meuId,
          deNome: meuNome,
          membros: grupoMembros,
          xp: Math.max(1, Math.round(xp)),
          coins: Math.max(0, Math.round(coins)),
          x: Math.round(x),
          y: Math.round(y),
        },
      });
    };

    const enviarHit = (alvoId: string, o: Outro, dano: number, crit: boolean, empurrao = 14, origemX = p.x, origemY = p.y) => {
      if (cena.id !== 'vila' || o.cena !== 'vila') return;
      if (ehDoGrupo(alvoId)) return; // Membros do grupo não causam dano entre si!
      if (estaNaZonaSegura(cena.id, p.x, p.y) || estaNaZonaSegura(o.cena, o.x, o.y)) return;
      const dx = o.x - origemX, dy = o.y - origemY;
      const dist = Math.hypot(dx, dy) || 1;
      const empurraoX = Math.round((dx / dist) * empurrao);
      const empurraoY = Math.round((dy / dist) * empurrao);
      canal.send({
        type: 'broadcast',
        event: 'hit',
        payload: {
          de: meuId,
          deNome: meuNome,
          alvo: alvoId,
          dano,
          empurraoX,
          empurraoY,
        },
      });
      estourar(o.x, o.y - 10, crit ? '#ffe066' : '#ff6b6b', 6);
      textos.push({ x: o.x, y: o.y - 24, txt: crit ? `${dano}!` : String(dano), cor: crit ? '#ffe066' : '#ff8a80', vida: 0.65 });
    };

    // ===== Helpers de Boss (eleição de dono + recompensas + sync) =====
    const obterJogadoresNaAreaBoss = (): { id: string; x: number; y: number }[] => {
      const lista: { id: string; x: number; y: number }[] = [];
      if (cena.id === 'vila' && Math.hypot(p.x - ARENA_BOSS.x, p.y - ARENA_BOSS.y) <= RAIO_AREA_BOSS) {
        lista.push({ id: meuId, x: p.x, y: p.y });
      }
      outros.forEach((o, id) => {
        if (o.cena !== 'vila') return;
        if (Math.hypot(o.x - ARENA_BOSS.x, o.y - ARENA_BOSS.y) <= RAIO_AREA_BOSS) {
          lista.push({ id, x: o.x, y: o.y });
        }
      });
      lista.sort((a, b) => a.id.localeCompare(b.id));
      return lista;
    };

    const limparInvocadosBoss = () => {
      for (let i = monstros.length - 1; i >= 0; i--) {
        if (monstros[i].invocadoBoss) monstros.splice(i, 1);
      }
    };

    const invocarDesafinadosBoss = (qtd: number) => {
      const atuais = monstros.filter(m => m.invocadoBoss && !m.morto).length;
      const espaco = Math.max(0, 5 - atuais);
      const criar = Math.min(qtd, espaco);
      for (let i = 0; i < criar; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 34 + Math.random() * 34;
        const mx = boss.x + Math.cos(ang) * dist;
        const my = boss.y + Math.sin(ang) * dist;
        if (okVila(mx, my)) {
          monstros.push(novoMonstro(noiteAtual, 'ruinas', { x: mx, y: my }, true));
          estourar(mx, my - 8, '#c084fc', 8);
        }
      }
    };

    const enviarEstadoBoss = (agora: number, forcar = false, alvos?: [number, number][]) => {
      const intervalo = boss.morto ? 1500 : 240;
      if (!forcar && agora - boss.ultimoSync < intervalo) return;
      boss.ultimoSync = agora;
      const payload: PayloadBossSync = {
        hp: Math.max(0, Math.round(boss.hp)),
        hpMax: Math.round(boss.hpMax),
        x: Math.round(boss.x),
        y: Math.round(boss.y),
        ataque: boss.ataque,
        fase: boss.fase,
        bossIdx: boss.bossIdx,
        morto: boss.morto,
        respawn: Math.max(0, Math.round(boss.respawn)),
        escalaJogadores: boss.escalaJogadores,
        ataqueSeq: boss.ataqueSeq,
        alvos,
        dono: meuId,
      };
      canal.send({ type: 'broadcast', event: 'boss', payload });
    };

    const concederRecompensaBoss = (bossNome: string) => {
      const xpBoss = 120 + est.nivel * 18;
      const coinsBoss = 65 + est.nivel * 8;
      const qtdItens = Math.random() < 0.45 ? 3 : 2;
      const ganhos: string[] = [];
      for (let i = 0; i < qtdItens; i++) {
        const itemId = sortearItemRaid();
        est.itensRaid[itemId] = (est.itensRaid[itemId] || 0) + 1;
        const info = ITENS_RAID_MAPA[itemId];
        ganhos.push(`${info.icone} ${info.nomeCurto}`);
        textos.push({ x: p.x + (i - 1) * 18, y: p.y - 36 - i * 10, txt: `+1 ${info.icone} ${info.nomeCurto}`, cor: info.cor, vida: 1.9 });
      }
      ganhar(xpBoss, coinsBoss, p.x, p.y);
      enviarXpGrupo(Math.round(xpBoss * 0.25), Math.round(coinsBoss * 0.15), ARENA_BOSS.x, ARENA_BOSS.y);
      estourar(boss.x, boss.y - 16, '#facc15', 22);
      dispararMissaoRef.current({ tipo: 'matou_monstro' });
      mostrarAvisoRef.current(`👑 ${bossNome} derrotado! +${xpBoss} XP, +${coinsBoss} 🪙 e ${ganhos.join(', ')}`);
      salvar();
      atualizarHudAgora();
    };

    const aplicarDanoNoBossComoDono = (deId: string, dano: number) => {
      if (boss.morto) return;
      if (deId) boss.participantes.add(deId);
      boss.hp = Math.max(0, boss.hp - dano);
      boss.hit = 0.14;
      if (boss.fase === 1 && boss.hp > 0 && boss.hp <= boss.hpMax * 0.5) {
        boss.fase = 2;
        textos.push({ x: boss.x, y: boss.y - 46, txt: '🔥 FASE 2!', cor: '#f87171', vida: 1.5 });
        estourar(boss.x, boss.y - 16, '#ef4444', 16);
        enviarEstadoBoss(performance.now(), true);
      }
      if (boss.hp <= 0) {
        const defMorto = obterBossDef(boss.bossIdx);
        const proximoIdx = (boss.bossIdx + 1) % BOSSES_LISTA.length;
        const listaPart = Array.from(boss.participantes);
        boss.morto = true;
        boss.respawn = BOSS_RESPAWN_SEG;
        boss.ataque = 'idle';
        boss.avisos.length = 0;
        boss.notas.length = 0;
        boss.bossIdx = proximoIdx;
        limparInvocadosBoss();
        estourar(boss.x, boss.y - 16, defMorto.corClaro, 24);
        canal.send({
          type: 'broadcast',
          event: 'bossMorto',
          payload: {
            participantes: listaPart,
            bossId: defMorto.id,
            bossNome: defMorto.nome,
            proximoIdx,
          },
        });
        enviarEstadoBoss(performance.now(), true);
        if (listaPart.includes(meuId)) {
          concederRecompensaBoss(defMorto.nome);
        } else {
          mostrarAvisoRef.current(`👑 ${defMorto.nome} foi derrotado!`);
        }
      }
    };

    const acertarBossLocal = (dano: number, crit: boolean) => {
      if (cena.id !== 'vila' || boss.morto) return;
      const def = obterBossDef(boss.bossIdx);
      boss.hit = 0.14;
      estourar(boss.x, boss.y - 16, crit ? '#ffe066' : def.corClaro, crit ? 9 : 5);
      textos.push({ x: boss.x, y: boss.y - 36, txt: crit ? `${dano}!` : String(dano), cor: crit ? '#ffe066' : '#f5d0fe', vida: crit ? 0.85 : 0.65 });
      const jogadoresArena = obterJogadoresNaAreaBoss();
      const donoId = jogadoresArena[0]?.id;
      if (!donoId || donoId === meuId) {
        aplicarDanoNoBossComoDono(meuId, dano);
      } else {
        canal.send({
          type: 'broadcast',
          event: 'bossHit',
          payload: { de: meuId, deNome: meuNome, dano },
        });
      }
    };

    canal
      .on('broadcast', { event: 'pos' }, ({ payload }: { payload: any }) => {
        if (!payload?.id || payload.id === meuId) return;
        const hpVal = typeof payload.hp === 'number' && Number.isFinite(payload.hp) ? payload.hp : 100;
        const hpMaxVal = typeof payload.hpMax === 'number' && Number.isFinite(payload.hpMax) && payload.hpMax > 0 ? payload.hpMax : 100;
        const clVal = ehClasseValida(payload.classe) ? payload.classe : undefined;
        const armaVal = typeof payload.arma === 'string' ? payload.arma : undefined;
        const o = outros.get(payload.id);
        if (o) {
          const trocouCena = o.cena !== payload.cena;
          Object.assign(o, {
            nome: payload.nome,
            visual: payload.visual,
            cena: payload.cena,
            x: trocouCena ? payload.x : o.x,
            y: trocouCena ? payload.y : o.y,
            tx: payload.x,
            ty: payload.y,
            dir: payload.dir,
            mov: payload.mov,
            hp: hpVal,
            hpMax: hpMaxVal,
            classe: clVal,
            arma: armaVal,
            visto: performance.now(),
          });
        } else {
          outros.set(payload.id, {
            nome: payload.nome,
            visual: payload.visual,
            cena: payload.cena,
            x: payload.x,
            y: payload.y,
            tx: payload.x,
            ty: payload.y,
            dir: payload.dir,
            mov: payload.mov,
            passo: 0,
            hp: hpVal,
            hpMax: hpMaxVal,
            classe: clVal,
            arma: armaVal,
            visto: performance.now(),
          });
        }
      })
      .on('broadcast', { event: 'sai' }, ({ payload }: { payload: any }) => {
        if (payload?.id) {
          outros.delete(payload.id);
          removerDoGrupoLocal(String(payload.id));
        }
      })
      .on('broadcast', { event: 'hit' }, ({ payload }: { payload: any }) => {
        if (!payload || payload.alvo !== meuId) return;
        if (ehDoGrupo(String(payload.de || ''))) return; // Sem dano entre membros do grupo
        if (estaNaZonaSegura(cena.id, p.x, p.y)) return;
        if (p.inv > 0 || p.dashT > 0) return;
        const dano = Math.max(1, Math.min(250, Math.round(Number(payload.dano) || 0)));
        const ex = Number(payload.empurraoX) || 0;
        const ey = Number(payload.empurraoY) || 0;
        p.hp -= dano;
        p.inv = 0.45;
        p.kbVx = Math.max(-180, Math.min(180, ex * 6));
        p.kbVy = Math.max(-180, Math.min(180, ey * 6));
        const nomeDe = String(payload.deNome || outros.get(payload.de)?.nome || 'Músico');
        ultimoAtacante = { id: String(payload.de || ''), nome: nomeDe, em: performance.now() };
        estourar(p.x, p.y - 10, '#ff5252', 7);
        textos.push({ x: p.x, y: p.y - 30, txt: `-${dano}`, cor: '#ff5252', vida: 0.7 });
        enviar(performance.now(), true);
      })
      .on('broadcast', { event: 'derrota' }, ({ payload }: { payload: any }) => {
        if (!payload?.de || !payload?.alvo) return;
        const nomeVencedor = payload.de === meuId ? meuNome : String(payload.deNome || outros.get(payload.de)?.nome || 'Músico');
        const nomeDerrotado = payload.alvo === meuId ? meuNome : String(payload.alvoNome || outros.get(payload.alvo)?.nome || 'Músico');
        mostrarAvisoRef.current(`⚔️ ${nomeVencedor} derrotou ${nomeDerrotado}`);
        if (payload.de === meuId) {
          ganhar(25 + est.nivel * 3, 15, p.x, p.y);
          atualizarHudAgora();
        }
      })
      .on('broadcast', { event: 'fx' }, ({ payload }: { payload: any }) => {
        if (!payload?.id || payload.id === meuId) return;
        if (payload.cena && payload.cena !== cena.id) return;
        adicionarEfeito(
          criarEfeitoVisual(
            String(payload.tipo || 'onda'),
            Number(payload.x) || 0,
            Number(payload.y) || 0,
            Number(payload.dir) || 0,
            typeof payload.cor === 'string' ? payload.cor : undefined,
            typeof payload.dx === 'number' ? payload.dx : undefined,
            typeof payload.dy === 'number' ? payload.dy : undefined,
          ),
        );
      })
      .on('broadcast', { event: 'convite' }, ({ payload }: { payload: any }) => {
        if (!payload || payload.alvo !== meuId || !payload.de) return;
        const gId = String(payload.grupoId || payload.de);
        const lista = Array.isArray(payload.membros)
          ? payload.membros.filter((m: unknown): m is string => typeof m === 'string').slice(0, MAX_MEMBROS_GRUPO)
          : [String(payload.de)];
        if (grupoId && grupoId === gId) return;
        if (lista.length >= MAX_MEMBROS_GRUPO) return;
        conviteAtual = {
          de: String(payload.de),
          deNome: String(payload.deNome || outros.get(payload.de)?.nome || 'Músico'),
          grupoId: gId,
          membros: lista,
          em: performance.now(),
        };
        sincronizarGrupoUI();
        mostrarAvisoRef.current(`📩 ${conviteAtual.deNome} convidou você para o grupo!`);
      })
      .on('broadcast', { event: 'pt' }, ({ payload }: { payload: any }) => {
        if (!payload) return;
        const acao = String(payload.acao || '');
        const lista = Array.isArray(payload.membros)
          ? payload.membros.filter((m: unknown): m is string => typeof m === 'string')
          : [];
        const gId = String(payload.grupoId || lista[0] || '');
        if (acao === 'recusar') {
          if (payload.alvo === meuId) {
            mostrarAvisoRef.current(`👥 ${String(payload.deNome || 'Músico')} recusou o convite.`);
          }
          return;
        }
        if (acao === 'aceitar') {
          const pertence = lista.includes(meuId) || (grupoId !== null && grupoId === gId) || gId === meuId;
          if (!pertence) return;
          const uniao = Array.from(new Set([...grupoMembros, ...lista])).slice(0, MAX_MEMBROS_GRUPO);
          if (!uniao.includes(meuId)) uniao.push(meuId);
          grupoId = gId || uniao[0];
          grupoMembros = uniao.slice(0, MAX_MEMBROS_GRUPO);
          if (conviteAtual?.grupoId === grupoId) conviteAtual = null;
          sincronizarGrupoUI();
          mostrarAvisoRef.current(`👥 ${String(payload.deNome || 'Músico')} entrou no grupo!`);
          // Se sou o líder e fiz merge com mais gente, ressincroniza para todos ficarem com a mesma lista
          if (grupoMembros[0] === meuId && uniao.length > lista.length) {
            canal.send({
              type: 'broadcast',
              event: 'pt',
              payload: { acao: 'sync', grupoId, membros: grupoMembros },
            });
          }
          return;
        }
        if (acao === 'sair') {
          const deId = String(payload.de || '');
          if (!deId) return;
          if ((grupoId && grupoId === gId) || grupoMembros.includes(deId)) {
            removerDoGrupoLocal(deId);
            mostrarAvisoRef.current(`👥 ${String(payload.deNome || 'Músico')} saiu do grupo.`);
          }
          return;
        }
        if (acao === 'sync' && lista.includes(meuId)) {
          grupoId = gId || lista[0];
          grupoMembros = lista.slice(0, MAX_MEMBROS_GRUPO);
          sincronizarGrupoUI();
        }
      })
      .on('broadcast', { event: 'ptXp' }, ({ payload }: { payload: any }) => {
        if (!payload || payload.de === meuId || cena.id !== 'vila') return;
        const deId = String(payload.de || '');
        if (!ehDoGrupo(deId)) return;
        const ox = Number(payload.x) || 0, oy = Number(payload.y) || 0;
        if (Math.hypot(p.x - ox, p.y - oy) > 350) return;
        const xp = Math.max(1, Math.min(300, Math.round(Number(payload.xp) || 0)));
        const coins = Math.max(0, Math.min(150, Math.round(Number(payload.coins) || 0)));
        ganhar(xp, coins, p.x, p.y, ' (PT)');
      })
      .on('broadcast', { event: 'boss' }, ({ payload }: { payload: PayloadBossSync }) => {
        if (!payload || payload.dono === meuId) return;
        const arena = obterJogadoresNaAreaBoss();
        // Se eu sou o dono oficial (menor ID na área) e chegou pacote de um ID maior, ignora
        if (arena.length > 0 && arena[0].id === meuId && payload.dono && payload.dono.localeCompare(meuId) > 0) return;
        if (typeof payload.bossIdx === 'number') boss.bossIdx = payload.bossIdx % BOSSES_LISTA.length;
        if (typeof payload.x === 'number' && typeof payload.y === 'number') {
          boss.tx = payload.x;
          boss.ty = payload.y;
          if (Math.hypot(boss.x - payload.x, boss.y - payload.y) > 120) {
            boss.x = payload.x;
            boss.y = payload.y;
          }
        }
        if (typeof payload.hpMax === 'number' && payload.hpMax > 0) boss.hpMax = payload.hpMax;
        if (typeof payload.hp === 'number') boss.hp = Math.max(0, payload.hp);
        if (payload.fase === 1 || payload.fase === 2) boss.fase = payload.fase;
        if (payload.ataque) boss.ataque = payload.ataque as BossAtaque;
        if (typeof payload.escalaJogadores === 'number') boss.escalaJogadores = Math.max(1, payload.escalaJogadores);
        boss.morto = Boolean(payload.morto);
        boss.respawn = typeof payload.respawn === 'number' ? Math.max(0, payload.respawn) : boss.respawn;
        if (boss.morto) {
          boss.avisos.length = 0;
          boss.notas.length = 0;
          limparInvocadosBoss();
        } else if (typeof payload.ataqueSeq === 'number' && payload.ataqueSeq > boss.ultimoSeqExecutado) {
          boss.ultimoSeqExecutado = payload.ataqueSeq;
          boss.ataqueSeq = payload.ataqueSeq;
          if (payload.ataque === 'circulo' && Array.isArray(payload.alvos)) {
            adicionarAvisosCirculoBoss(boss, payload.alvos);
          } else if (payload.ataque === 'ondas') {
            dispararOndaNotasBoss(boss, (payload.ataqueSeq % 4) * 0.2);
          } else if (payload.ataque === 'invocar') {
            invocarDesafinadosBoss(boss.fase === 2 ? 3 : 2);
          }
        }
      })
      .on('broadcast', { event: 'bossHit' }, ({ payload }: { payload: any }) => {
        if (!payload || boss.morto) return;
        const arena = obterJogadoresNaAreaBoss();
        if (arena.length === 0 || arena[0].id !== meuId) return; // Só o dono aplica
        const dano = Math.max(1, Math.min(450, Math.round(Number(payload.dano) || 0)));
        aplicarDanoNoBossComoDono(String(payload.de || ''), dano);
      })
      .on('broadcast', { event: 'bossMorto' }, ({ payload }: { payload: any }) => {
        if (!payload) return;
        boss.morto = true;
        boss.hp = 0;
        boss.respawn = BOSS_RESPAWN_SEG;
        boss.ataque = 'idle';
        boss.avisos.length = 0;
        boss.notas.length = 0;
        if (typeof payload.proximoIdx === 'number') boss.bossIdx = payload.proximoIdx % BOSSES_LISTA.length;
        limparInvocadosBoss();
        estourar(boss.x, boss.y - 16, '#facc15', 20);
        const nomeBoss = String(payload.bossNome || 'Boss');
        const partsLista: string[] = Array.isArray(payload.participantes) ? payload.participantes : [];
        if (partsLista.includes(meuId)) {
          concederRecompensaBoss(nomeBoss);
        } else if (cena.id === 'vila' && Math.hypot(p.x - ARENA_BOSS.x, p.y - ARENA_BOSS.y) < RAIO_AREA_BOSS + 120) {
          mostrarAvisoRef.current(`👑 ${nomeBoss} foi derrotado!`);
        }
      })
      .subscribe();

    const desenharOutros = (ents: { y: number; d: () => void }[], agora: number, dt: number, camX: number, camY: number) => {
      outros.forEach((o, id) => {
        if (agora - o.visto > 9500) {
          outros.delete(id);
          removerDoGrupoLocal(id);
          return;
        }
        // Online econômico: só processa e desenha jogadores da mesma cena
        if (o.cena !== cena.id) return;
        o.x += (o.tx - o.x) * Math.min(1, dt * 10);
        o.y += (o.ty - o.y) * Math.min(1, dt * 10);
        const andando = Math.hypot(o.tx - o.x, o.ty - o.y) > .5;
        if (andando) o.passo += dt * 12;
        if (o.x < camX - 30 || o.x > camX + VW + 30 || o.y < camY - 30 || o.y > camY + VH + 46) return;
        const doGrupo = ehDoGrupo(id);
        ents.push({ y: o.y, d: () => {
          const passoO = andando ? o.passo : 0;
          desenharBoneco(c, o.visual, o.x, o.y, o.dir, passoO);
          desenharArmaNaMao(c, o.classe, o.arma, o.x, o.y, o.dir, passoO, false);
          // barrinha de vida acima do nome
          const pctHp = Math.max(0, Math.min(1, o.hp / Math.max(1, o.hpMax)));
          c.fillStyle = '#1d120d';
          c.fillRect(o.x - 11, o.y - 42, 22, 4);
          c.fillStyle = '#3b1c1c';
          c.fillRect(o.x - 10, o.y - 41, 20, 2);
          c.fillStyle = pctHp > 0.5 ? '#4ade80' : pctHp > 0.25 ? '#facc15' : '#f87171';
          c.fillRect(o.x - 10, o.y - 41, Math.round(20 * pctHp), 2);
          // Marcador verde acima de membros do grupo
          if (doGrupo) {
            c.fillStyle = '#14532d';
            c.fillRect(o.x - 3, o.y - 47, 6, 4);
            c.fillStyle = '#4ade80';
            c.fillRect(o.x - 2, o.y - 46, 4, 2);
          }
          // placa com nome (verde se for do grupo, azul para outros online)
          c.font = 'bold 6px sans-serif'; c.textAlign = 'center';
          const tw = c.measureText(o.nome).width + 10;
          if (doGrupo) {
            c.fillStyle = 'rgba(21,128,61,.92)'; c.fillRect(o.x - tw / 2, o.y - 36, tw, 8);
            c.fillStyle = '#86efac'; c.fillRect(o.x - tw / 2, o.y - 28, tw, 1);
            c.fillStyle = '#bbf7d0'; c.fillRect(o.x - tw / 2 + 2, o.y - 33, 2, 2);
          } else {
            c.fillStyle = 'rgba(21,101,192,.85)'; c.fillRect(o.x - tw / 2, o.y - 36, tw, 8);
            c.fillStyle = '#7CFC9A'; c.fillRect(o.x - tw / 2 + 2, o.y - 33, 2, 2);
          }
          c.fillStyle = '#fff'; c.fillText(o.nome, o.x + 2, o.y - 30);
        } });
      });
    };

    let noiteAtual = cicloInit.ehNoite;
    const rolarDano = (mult = 1) => {
      const st = statusComArma();
      const crit = Math.random() < st.chanceCrit;
      const dano = Math.max(1, Math.round(st.danoBase * mult * (crit ? 1.6 : 1)));
      return { dano, crit };
    };

    const ganharItemRaid = (x: number, y: number, avisoTela = false) => {
      const id = sortearItemRaid();
      est.itensRaid[id] = (est.itensRaid[id] || 0) + 1;
      const info = ITENS_RAID_MAPA[id];
      textos.push({ x, y: y - 34, txt: `+1 ${info.icone} ${info.nomeCurto}!`, cor: info.cor, vida: 1.5 });
      estourar(x, y - 10, info.cor, 10);
      if (avisoTela) mostrarAvisoRef.current(`✨ Você encontrou: ${info.icone} ${info.nome}!`);
      salvar();
    };

    const danoEm = (
      m: Monstro,
      dano: number,
      crit = false,
      opcoes?: { empurrao?: number; origemX?: number; origemY?: number; atordoar?: number; lento?: number },
    ) => {
      if (m.morto) return;
      m.hp -= dano; m.hit = .15;
      if (opcoes?.atordoar) m.atordoado = Math.max(m.atordoado, opcoes.atordoar);
      if (opcoes?.lento) m.lento = Math.max(m.lento, opcoes.lento);
      if (opcoes?.empurrao) {
        const ox = opcoes.origemX ?? p.x;
        const oy = opcoes.origemY ?? p.y;
        const dx = m.x - ox, dy = m.y - oy;
        const d = Math.hypot(dx, dy) || 1;
        const nx = m.x + (dx / d) * opcoes.empurrao;
        const ny = m.y + (dy / d) * opcoes.empurrao;
        if (okVila(nx, m.y)) m.x = nx;
        if (okVila(m.x, ny)) m.y = ny;
      }
      const pal = MONSTROS[m.cor];
      estourar(m.x, m.y - 8, crit ? '#ffe066' : pal.claro, crit ? 8 : 5);
      textos.push({ x: m.x, y: m.y - 18, txt: crit ? `${dano}!` : String(dano), cor: crit ? '#ffe066' : '#fff', vida: crit ? .8 : .6 });
      if (m.hp <= 0) {
        m.morto = 1;
        estourar(m.x, m.y - 8, pal.cor, 14);
        const xpGanho = Math.round((8 + est.nivel * 2 + (noiteAtual ? 2 : 0)) * m.xpMult);
        const coinsGanho = Math.round((3 + Math.floor(Math.random() * 3) + (noiteAtual ? 1 : 0)) * m.coinsMult);
        ganhar(xpGanho, coinsGanho, m.x, m.y);
        enviarXpGrupo(Math.round(xpGanho * 0.7), Math.round(coinsGanho * 0.5), m.x, m.y);
        const chance = m.chanceRaid + (noiteAtual ? 0.08 : 0);
        if (Math.random() < chance) {
          ganharItemRaid(m.x, m.y, false);
        }
        dispararMissaoRef.current({ tipo: 'matou_monstro' });
      }
    };

    const acertarArea = (
      cx: number,
      cy: number,
      raio: number,
      multDano: number,
      opcoes?: { empurrao?: number; atordoar?: number; lento?: number; origemX?: number; origemY?: number },
    ) => {
      monstros.forEach(m => {
        if (!m.morto && Math.hypot(m.x - cx, m.y - 8 - cy) <= raio) {
          const { dano, crit } = rolarDano(multDano);
          danoEm(m, dano, crit, {
            empurrao: opcoes?.empurrao,
            origemX: opcoes?.origemX ?? cx,
            origemY: opcoes?.origemY ?? cy,
            atordoar: opcoes?.atordoar,
            lento: opcoes?.lento,
          });
        }
      });
      if (cena.id === 'vila' && !boss.morto && Math.hypot(boss.x - cx, boss.y - 14 - cy) <= raio + BOSS_RAIO_HIT) {
        const { dano, crit } = rolarDano(multDano);
        acertarBossLocal(dano, crit);
      }
      outros.forEach((o, id) => {
        if (o.cena !== cena.id || ehDoGrupo(id)) return;
        if (Math.hypot(o.x - cx, o.y - 8 - cy) <= raio + 6) {
          const { dano, crit } = rolarDano(multDano);
          enviarHit(id, o, dano, crit, opcoes?.empurrao ?? 16, opcoes?.origemX ?? cx, opcoes?.origemY ?? cy);
        }
      });
    };

    const acertarCone = (
      ox: number,
      oy: number,
      dirX: number,
      dirY: number,
      alcance: number,
      cosMin: number,
      multDano: number,
      empurrao: number,
    ) => {
      monstros.forEach(m => {
        if (m.morto) return;
        const dx = m.x - ox, dy = m.y - 8 - oy;
        const dist = Math.hypot(dx, dy);
        if (dist <= alcance && (dist < 10 || (dx * dirX + dy * dirY) / dist >= cosMin)) {
          const { dano, crit } = rolarDano(multDano);
          danoEm(m, dano, crit, { empurrao, origemX: ox, origemY: oy });
        }
      });
      if (cena.id === 'vila' && !boss.morto) {
        const dx = boss.x - ox, dy = boss.y - 14 - oy;
        const dist = Math.hypot(dx, dy);
        if (dist <= alcance + BOSS_RAIO_HIT && (dist < 16 || (dx * dirX + dy * dirY) / dist >= cosMin)) {
          const { dano, crit } = rolarDano(multDano);
          acertarBossLocal(dano, crit);
        }
      }
      outros.forEach((o, id) => {
        if (o.cena !== cena.id || ehDoGrupo(id)) return;
        const dx = o.x - ox, dy = o.y - 8 - oy;
        const dist = Math.hypot(dx, dy);
        if (dist <= alcance + 6 && (dist < 10 || (dx * dirX + dy * dirY) / dist >= cosMin)) {
          const { dano, crit } = rolarDano(multDano);
          enviarHit(id, o, dano, crit, empurrao, ox, oy);
        }
      });
    };

    const acertarRaio = (
      ox: number,
      oy: number,
      dirX: number,
      dirY: number,
      comp: number,
      larg: number,
      multDano: number,
      empurrao: number,
    ) => {
      const noRaio = (tx: number, ty: number, margem = 0) => {
        const rx = tx - ox, ry = ty - oy;
        const proj = rx * dirX + ry * dirY;
        if (proj < -6 || proj > comp) return false;
        const perp = Math.abs(rx * -dirY + ry * dirX);
        return perp <= larg + margem;
      };
      monstros.forEach(m => {
        if (!m.morto && noRaio(m.x, m.y - 8, 4)) {
          const { dano, crit } = rolarDano(multDano);
          danoEm(m, dano, crit, { empurrao, origemX: ox, origemY: oy });
        }
      });
      if (cena.id === 'vila' && !boss.morto && noRaio(boss.x, boss.y - 14, BOSS_RAIO_HIT)) {
        const { dano, crit } = rolarDano(multDano);
        acertarBossLocal(dano, crit);
      }
      outros.forEach((o, id) => {
        if (o.cena !== cena.id || ehDoGrupo(id)) return;
        if (noRaio(o.x, o.y - 8, 6)) {
          const { dano, crit } = rolarDano(multDano);
          enviarHit(id, o, dano, crit, empurrao, ox, oy);
        }
      });
    };

    const curarJogador = (pct: number, cor = '#4ade80') => {
      const st = statusComArma();
      const cura = Math.max(8, Math.round(st.hpMax * pct));
      p.hp = Math.min(st.hpMax, p.hp + cura);
      textos.push({ x: p.x, y: p.y - 30, txt: `+${cura} HP`, cor, vida: 1 });
      estourar(p.x, p.y - 10, cor, 10);
      enviar(performance.now(), true);
    };

    const usarSkill = (sk: SkillCatalogo, frente: readonly [number, number]) => {
      const fx = frente[0], fy = frente[1];
      const angBase = Math.atan2(fy, fx);
      enviarFx(sk.id, p.x, p.y, p.dir, sk.cor, fx, fy);

      switch (sk.id) {
        case 'arpejo': {
          [-0.25, 0, 0.25].forEach(off => {
            const a = angBase + off;
            const { dano, crit } = rolarDano(0.65);
            tiros.push({
              x: p.x,
              y: p.y - 10,
              vx: Math.cos(a) * 215,
              vy: Math.sin(a) * 215,
              vida: 0.72,
              dano,
              crit,
              cor: sk.corClaro,
              empurrao: 12,
              estilo: 'nota',
            });
          });
          break;
        }
        case 'batida_forte': {
          adicionarEfeito(criarEfeitoVisual('batida_forte', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarCone(p.x, p.y - 8, fx, fy, 58, 0.55, 1.45, 38);
          estourar(p.x + fx * 22, p.y - 8 + fy * 22, sk.corClaro, 10);
          break;
        }
        case 'solo_rasgado': {
          const { dano, crit } = rolarDano(1.15);
          tiros.push({
            x: p.x + fx * 6,
            y: p.y - 10 + fy * 6,
            vx: fx * 275,
            vy: fy * 275,
            vida: 0.72,
            dano,
            crit,
            cor: sk.cor,
            atravessa: true,
            empurrao: 16,
            acertados: new Set<object | string>(),
            estilo: 'raio',
          });
          break;
        }
        case 'distorcao': {
          zonas.push({
            x: p.x,
            y: p.y - 4,
            raio: 46,
            vida: 2.5,
            vidaMax: 2.5,
            tick: 0,
            intervalo: 0.45,
            multDano: 0.48,
            cor: sk.cor,
            tipo: 'distorcao',
          });
          estourar(p.x, p.y - 6, sk.corClaro, 10);
          break;
        }
        case 'slap': {
          adicionarEfeito(criarEfeitoVisual('slap', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x + fx * 18, p.y - 8 + fy * 18, 28, 1.35, { empurrao: 24, atordoar: 1.4, origemX: p.x, origemY: p.y });
          estourar(p.x + fx * 18, p.y - 8 + fy * 18, sk.corClaro, 8);
          break;
        }
        case 'grave_profundo': {
          adicionarEfeito(criarEfeitoVisual('grave_profundo', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 76, 1.4, { empurrao: 36, origemX: p.x, origemY: p.y });
          estourar(p.x, p.y - 8, sk.corClaro, 12);
          break;
        }
        case 'escala_ascendente': {
          for (let i = 0; i < 4; i++) {
            const { dano, crit } = rolarDano(0.55);
            tiros.push({
              x: p.x + fx * (4 + i * 10),
              y: p.y - 10 + fy * (4 + i * 10),
              vx: fx * 225,
              vy: fy * 225,
              vida: 0.65 + i * 0.06,
              dano,
              crit,
              cor: i % 2 === 0 ? '#e0f2fe' : sk.corClaro,
              empurrao: 10,
              estilo: 'tecla',
            });
          }
          break;
        }
        case 'acorde_maior': {
          adicionarEfeito(criarEfeitoVisual('acorde_maior', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 56, 1.2, { empurrao: 18, origemX: p.x, origemY: p.y });
          curarJogador(0.22, '#4ade80');
          break;
        }
        case 'agudo': {
          adicionarEfeito(criarEfeitoVisual('agudo', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarRaio(p.x, p.y - 10, fx, fy, 118, 14, 1.25, 18);
          estourar(p.x + fx * 30, p.y - 10 + fy * 30, sk.corClaro, 8);
          break;
        }
        case 'vibrato': {
          zonas.push({
            x: p.x,
            y: p.y - 6,
            raio: 62,
            vida: 2.4,
            vidaMax: 2.4,
            tick: 0,
            intervalo: 0.6,
            multDano: 0.38,
            cor: sk.cor,
            tipo: 'vibrato',
            segueJogador: true,
          });
          estourar(p.x, p.y - 8, sk.corClaro, 10);
          break;
        }
        case 'rufo': {
          rajadas.push({ tipo: 'rufo', restantes: 4, timer: 0, intervalo: 0.11, dirX: fx, dirY: fy });
          break;
        }
        case 'prato': {
          adicionarEfeito(criarEfeitoVisual('prato', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 62, 1.3, { empurrao: 20, atordoar: 1.7, origemX: p.x, origemY: p.y });
          estourar(p.x, p.y - 8, '#fef08a', 14);
          break;
        }
        case 'dedilhado': {
          rajadas.push({ tipo: 'dedilhado', restantes: 3, timer: 0, intervalo: 0.09, dirX: fx, dirY: fy });
          break;
        }
        case 'luau': {
          adicionarEfeito(criarEfeitoVisual('luau', p.x, p.y, p.dir, sk.cor, fx, fy));
          curarJogador(0.25, '#34d399');
          p.buffVel = 3.5;
          textos.push({ x: p.x, y: p.y - 42, txt: '⚡ VELOCIDADE!', cor: '#5eead4', vida: 1.1 });
          break;
        }
        case 'nota': {
          const { dano, crit } = rolarDano(1);
          tiros.push({
            x: p.x,
            y: p.y - 10,
            vx: fx * 210,
            vy: fy * 210,
            vida: 0.9,
            dano,
            crit,
            cor: '#ffcc22',
            empurrao: 14,
            estilo: 'nota',
          });
          break;
        }
        // ===== NOVAS SKILLS DE ESPADA =====
        case 'corte_staccato': {
          adicionarEfeito(criarEfeitoVisual('corte_staccato', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarCone(p.x, p.y - 8, fx, fy, 52, 0.35, 1.35, 28);
          estourar(p.x + fx * 20, p.y - 8 + fy * 20, sk.corClaro, 9);
          break;
        }
        case 'laminas_oitava': {
          adicionarEfeito(criarEfeitoVisual('laminas_oitava', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 58, 1.45, { empurrao: 26, origemX: p.x, origemY: p.y });
          estourar(p.x, p.y - 8, sk.corClaro, 12);
          break;
        }
        case 'escudo_fermata': {
          adicionarEfeito(criarEfeitoVisual('escudo_fermata', p.x, p.y, p.dir, sk.cor, fx, fy));
          curarJogador(0.32, '#34d399');
          acertarArea(p.x, p.y - 8, 56, 0.85, { empurrao: 40, origemX: p.x, origemY: p.y });
          break;
        }
        case 'golpe_fortissimo': {
          adicionarEfeito(criarEfeitoVisual('golpe_fortissimo', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x + fx * 24, p.y - 8 + fy * 24, 38, 1.85, { empurrao: 30, atordoar: 1.5, origemX: p.x, origemY: p.y });
          estourar(p.x + fx * 24, p.y - 8 + fy * 24, sk.corClaro, 12);
          break;
        }
        case 'tempestade_clave': {
          adicionarEfeito(criarEfeitoVisual('tempestade_clave', p.x, p.y, p.dir, sk.cor, fx, fy));
          for (let i = 0; i < 8; i++) {
            const a = i * (Math.PI / 4);
            const { dano, crit } = rolarDano(0.95);
            tiros.push({
              x: p.x,
              y: p.y - 10,
              vx: Math.cos(a) * 225,
              vy: Math.sin(a) * 225,
              vida: 0.65,
              dano,
              crit,
              cor: sk.corClaro,
              empurrao: 16,
              estilo: 'nota',
            });
          }
          break;
        }
        // ===== NOVAS SKILLS DE ARCO =====
        case 'flecha_harmonica': {
          const { dano, crit } = rolarDano(1.3);
          tiros.push({
            x: p.x + fx * 6,
            y: p.y - 10 + fy * 6,
            vx: fx * 300,
            vy: fy * 300,
            vida: 0.72,
            dano,
            crit,
            cor: sk.corClaro,
            atravessa: true,
            empurrao: 18,
            acertados: new Set<object | string>(),
            estilo: 'flecha',
          });
          break;
        }
        case 'chuva_notas': {
          [-0.36, -0.18, 0, 0.18, 0.36].forEach(off => {
            const a = angBase + off;
            const { dano, crit } = rolarDano(0.68);
            tiros.push({
              x: p.x,
              y: p.y - 10,
              vx: Math.cos(a) * 255,
              vy: Math.sin(a) * 255,
              vida: 0.68,
              dano,
              crit,
              cor: sk.corClaro,
              empurrao: 12,
              estilo: 'flecha',
            });
          });
          break;
        }
        case 'armadilha_acorde': {
          zonas.push({
            x: p.x + fx * 28,
            y: p.y - 4 + fy * 28,
            raio: 50,
            vida: 3.0,
            vidaMax: 3.0,
            tick: 0,
            intervalo: 0.5,
            multDano: 0.52,
            cor: sk.cor,
            tipo: 'armadilha_acorde',
          });
          estourar(p.x + fx * 28, p.y - 6 + fy * 28, sk.corClaro, 10);
          break;
        }
        case 'disparo_crescendo': {
          adicionarEfeito(criarEfeitoVisual('disparo_crescendo', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarRaio(p.x, p.y - 10, fx, fy, 145, 16, 1.9, 26);
          estourar(p.x + fx * 36, p.y - 10 + fy * 36, sk.corClaro, 12);
          break;
        }
        // ===== NOVAS SKILLS DE CAJADO =====
        case 'orbe_melodia': {
          [-0.24, 0, 0.24].forEach(off => {
            const a = angBase + off;
            const { dano, crit } = rolarDano(0.8);
            tiros.push({
              x: p.x,
              y: p.y - 10,
              vx: Math.cos(a) * 210,
              vy: Math.sin(a) * 210,
              vida: 0.78,
              dano,
              crit,
              cor: sk.corClaro,
              empurrao: 12,
              estilo: 'energia',
              explodeRaio: 20,
            });
          });
          break;
        }
        case 'canto_curativo': {
          adicionarEfeito(criarEfeitoVisual('canto_curativo', p.x, p.y, p.dir, sk.cor, fx, fy));
          curarJogador(0.3, '#6ee7b7');
          p.buffVel = Math.max(p.buffVel, 4.0);
          textos.push({ x: p.x, y: p.y - 42, txt: '⚡ CANTO ÁGIL!', cor: '#6ee7b7', vida: 1.1 });
          break;
        }
        case 'eco_arcano': {
          zonas.push({
            x: p.x + fx * 24,
            y: p.y - 4 + fy * 24,
            raio: 52,
            vida: 2.8,
            vidaMax: 2.8,
            tick: 0,
            intervalo: 0.45,
            multDano: 0.56,
            cor: sk.cor,
            tipo: 'eco_arcano',
          });
          estourar(p.x + fx * 24, p.y - 6 + fy * 24, sk.corClaro, 10);
          break;
        }
        case 'falsete_astral': {
          adicionarEfeito(criarEfeitoVisual('falsete_astral', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 66, 1.55, { empurrao: 30, atordoar: 1.5, origemX: p.x, origemY: p.y });
          estourar(p.x, p.y - 8, sk.corClaro, 12);
          break;
        }
        case 'coro_celestial': {
          adicionarEfeito(criarEfeitoVisual('coro_celestial', p.x, p.y, p.dir, sk.cor, fx, fy));
          curarJogador(0.18, '#fde047');
          for (let i = 0; i < 8; i++) {
            const a = i * (Math.PI / 4);
            const { dano, crit } = rolarDano(0.95);
            tiros.push({
              x: p.x,
              y: p.y - 10,
              vx: Math.cos(a) * 200,
              vy: Math.sin(a) * 200,
              vida: 0.72,
              dano,
              crit,
              cor: sk.corClaro,
              empurrao: 16,
              estilo: 'energia',
              explodeRaio: 18,
            });
          }
          break;
        }
        // ===== NOVAS SKILLS DE MARTELO =====
        case 'impacto_bumbo': {
          adicionarEfeito(criarEfeitoVisual('impacto_bumbo', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x + fx * 20, p.y - 8 + fy * 20, 36, 1.5, { empurrao: 38, origemX: p.x, origemY: p.y });
          estourar(p.x + fx * 20, p.y - 8 + fy * 20, sk.corClaro, 10);
          break;
        }
        case 'batida_sismica': {
          adicionarEfeito(criarEfeitoVisual('batida_sismica', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarCone(p.x, p.y - 8, fx, fy, 64, 0.45, 1.55, 34);
          acertarArea(p.x + fx * 24, p.y - 8 + fy * 24, 34, 0.35, { atordoar: 1.3, origemX: p.x, origemY: p.y });
          estourar(p.x + fx * 24, p.y - 8 + fy * 24, sk.corClaro, 12);
          break;
        }
        case 'ritmo_ferro': {
          adicionarEfeito(criarEfeitoVisual('ritmo_ferro', p.x, p.y, p.dir, sk.cor, fx, fy));
          curarJogador(0.35, '#86efac');
          p.buffVel = Math.max(p.buffVel, 3.2);
          textos.push({ x: p.x, y: p.y - 42, txt: '🛡️ RITMO FIRME!', cor: '#86efac', vida: 1.1 });
          break;
        }
        case 'solo_trovao': {
          zonas.push({
            x: p.x,
            y: p.y - 6,
            raio: 58,
            vida: 2.8,
            vidaMax: 2.8,
            tick: 0,
            intervalo: 0.5,
            multDano: 0.58,
            cor: sk.cor,
            tipo: 'solo_trovao',
            segueJogador: true,
          });
          estourar(p.x, p.y - 8, sk.corClaro, 10);
          break;
        }
        case 'terremoto_compasso': {
          adicionarEfeito(criarEfeitoVisual('terremoto_compasso', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 78, 2.05, { empurrao: 38, atordoar: 2.0, origemX: p.x, origemY: p.y });
          estourar(p.x, p.y - 8, '#fef08a', 16);
          break;
        }
        default: {
          // onda
          adicionarEfeito(criarEfeitoVisual('onda', p.x, p.y, p.dir, '#ff6b00', fx, fy));
          acertarArea(p.x, p.y - 8, 58, 1.5, { empurrao: 22, origemX: p.x, origemY: p.y });
          break;
        }
      }
    };

    comandos.current = {
      entrar: (pr: Predio) => {
        irPara(pr.id);
        const s = SALAS[pr.id];
        p.x = s.w * T / 2; p.y = (s.h - 2) * T + 8; p.dir = 2;
        p.dashT = 0; p.kbVx = 0; p.kbVy = 0;
        tiros.length = 0; zonas.length = 0; rajadas.length = 0; efeitos.length = 0; rastros.length = 0; parts.length = 0;
        dispararMissaoRef.current({ tipo: 'entrou_sala', salaId: pr.id });
        enviar(performance.now(), true);
        atualizarHudAgora();
      },
      salvarPos,
      ganhar: (xp: number, coins: number) => {
        ganhar(xp, coins, p.x, p.y);
        atualizarHudAgora();
      },
      aplicarAtributos: (novos: Atributos, novosLivres: number) => {
        const antes = statusComArma();
        est.atributos = { ...novos };
        est.pontosLivres = Math.max(0, novosLivres);
        const depois = statusComArma();
        if (depois.hpMax > antes.hpMax) p.hp += depois.hpMax - antes.hpMax;
        p.hp = Math.min(depois.hpMax, p.hp);
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
      },
      definirClasse: (cl: ClasseId) => {
        const prog = normalizarProgressoCombate(
          {
            classe: cl,
            armaEquipada: est.armaEquipada,
            armasDesbloqueadas: est.armasDesbloqueadas,
            skillsDesbloqueadas: est.skillsDesbloqueadas,
            skillsEquipadas: est.skillsEquipadas,
            itensRaid: est.itensRaid,
          },
          undefined,
          kitRef.current,
        );
        est.classe = prog.classe;
        est.armaEquipada = prog.armaEquipada;
        est.armasDesbloqueadas = [...prog.armasDesbloqueadas];
        est.skillsDesbloqueadas = [...prog.skillsDesbloqueadas];
        est.skillsEquipadas = prog.skillsEquipadas ? ([...prog.skillsEquipadas] as [string, string]) : undefined;
        const stNovo = statusComArma();
        p.hp = stNovo.hpMax;
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
        const info = CLASSES_INFO[cl];
        mostrarAvisoRef.current(`${info.icone} Classe escolhida: ${info.nome} (${info.armaNome})!`);
      },
      desbloquearSkill: (sk: SkillCatalogo) => {
        if (est.skillsDesbloqueadas.includes(sk.id)) return;
        const req = verificarRequisitos(est.nivel, est.coins, est.itensRaid, sk.nivelMin, sk.moedas, sk.itensRaid);
        if (!req.ok) {
          mostrarAvisoRef.current('Faltam requisitos para desbloquear esta magia.');
          return;
        }
        est.coins = Math.max(0, est.coins - sk.moedas);
        est.itensRaid = descontarItensRaid(est.itensRaid, sk.itensRaid);
        est.skillsDesbloqueadas = [...est.skillsDesbloqueadas, sk.id];
        salvar();
        atualizarHudAgora();
        mostrarAvisoRef.current(`🔮 Magia aprendida: ${sk.nome}!`);
      },
      equiparSkill: (skillId: string, slot: 0 | 1) => {
        if (!est.skillsDesbloqueadas.includes(skillId)) return;
        const atuais = obterSkillsEquipadasDef(est.classe, est.skillsEquipadas, kitRef.current);
        const novo: [string, string] = [atuais[0].id, atuais[1].id];
        const outroSlot: 0 | 1 = slot === 0 ? 1 : 0;
        if (novo[outroSlot] === skillId) {
          novo[outroSlot] = novo[slot];
        }
        novo[slot] = skillId;
        est.skillsEquipadas = novo;
        if (slot === 0) p.cd1 = 0;
        else p.cd2 = 0;
        salvar();
        atualizarHudAgora();
        mostrarAvisoRef.current(`✨ Equipada no Botão ${slot + 1}!`);
      },
      desbloquearArma: (arma: ArmaDef) => {
        if (est.armasDesbloqueadas.includes(arma.id)) return;
        const req = verificarRequisitos(est.nivel, est.coins, est.itensRaid, arma.nivelMin, arma.moedas, arma.itensRaid);
        if (!req.ok) {
          mostrarAvisoRef.current('Faltam requisitos para forjar esta arma.');
          return;
        }
        const antes = statusComArma();
        est.coins = Math.max(0, est.coins - arma.moedas);
        est.itensRaid = descontarItensRaid(est.itensRaid, arma.itensRaid);
        est.armasDesbloqueadas = [...est.armasDesbloqueadas, arma.id];
        est.armaEquipada = arma.id;
        const depois = statusComArma();
        if (depois.hpMax > antes.hpMax) p.hp += depois.hpMax - antes.hpMax;
        p.hp = Math.min(depois.hpMax, p.hp);
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
        mostrarAvisoRef.current(`⚒️ Forjada e equipada: ${arma.nome}!`);
      },
      equiparArma: (armaId: string) => {
        if (!est.armasDesbloqueadas.includes(armaId)) return;
        const antes = statusComArma();
        est.armaEquipada = armaId;
        const depois = statusComArma();
        if (depois.hpMax > antes.hpMax) p.hp += depois.hpMax - antes.hpMax;
        p.hp = Math.min(depois.hpMax, p.hp);
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
        const arma = obterArma(armaId, est.classe);
        if (arma) mostrarAvisoRef.current(`⚔️ Arma equipada: ${arma.nome}!`);
      },
      convidarGrupo: (alvoId: string) => {
        if (!alvoId || alvoId === meuId) return;
        if (grupoMembros.length >= MAX_MEMBROS_GRUPO) {
          mostrarAvisoRef.current('👥 Seu grupo já está cheio (máx. 4).');
          return;
        }
        if (grupoMembros.includes(alvoId)) return;
        const gId = grupoId || meuId;
        const lista = grupoMembros.length > 0 ? [...grupoMembros] : [meuId];
        canal.send({
          type: 'broadcast',
          event: 'convite',
          payload: {
            de: meuId,
            deNome: meuNome,
            alvo: alvoId,
            grupoId: gId,
            membros: lista,
          },
        });
        convidadosMap.set(alvoId, performance.now());
        sincronizarGrupoUI();
        const nomeAlvo = outros.get(alvoId)?.nome || 'Músico';
        mostrarAvisoRef.current(`📩 Convite enviado para ${nomeAlvo}!`);
      },
      aceitarConvite: () => {
        if (!conviteAtual) return;
        const conv = conviteAtual;
        conviteAtual = null;
        if (grupoId && grupoId !== conv.grupoId && grupoMembros.length > 1) {
          const rest = grupoMembros.filter(m => m !== meuId);
          canal.send({
            type: 'broadcast',
            event: 'pt',
            payload: { acao: 'sair', grupoId, de: meuId, deNome: meuNome, membros: rest.length > 1 ? rest : [] },
          });
        }
        const novaLista = Array.from(new Set([...conv.membros, meuId])).slice(0, MAX_MEMBROS_GRUPO);
        grupoId = conv.grupoId;
        grupoMembros = novaLista;
        canal.send({
          type: 'broadcast',
          event: 'pt',
          payload: { acao: 'aceitar', grupoId, de: meuId, deNome: meuNome, membros: novaLista },
        });
        sincronizarGrupoUI();
        mostrarAvisoRef.current(`👥 Você entrou no grupo de ${conv.deNome}!`);
      },
      recusarConvite: () => {
        if (!conviteAtual) return;
        const conv = conviteAtual;
        conviteAtual = null;
        canal.send({
          type: 'broadcast',
          event: 'pt',
          payload: { acao: 'recusar', grupoId: conv.grupoId, de: meuId, deNome: meuNome, alvo: conv.de, membros: conv.membros },
        });
        sincronizarGrupoUI();
      },
      sairGrupo: () => {
        if (!grupoId && grupoMembros.length === 0) return;
        const gIdAnt = grupoId;
        const rest = grupoMembros.filter(m => m !== meuId);
        grupoId = null;
        grupoMembros = [];
        canal.send({
          type: 'broadcast',
          event: 'pt',
          payload: { acao: 'sair', grupoId: gIdAnt, de: meuId, deNome: meuNome, membros: rest.length > 1 ? rest : [] },
        });
        sincronizarGrupoUI();
        mostrarAvisoRef.current('👥 Você saiu do grupo.');
      },
    };

    const alvoTutorial = (): { x: number; y: number } | null => {
      const passo = passoTutorialAtual(missoesRef.current);
      if (!passo) return null;
      const naV = cena.id === 'vila';
      const saida = () => ({ x: (cena.w / 2) * T, y: (cena.h - 1) * T });
      if (passo.id === 'tut_praca') return naV ? { x: PRACA.x, y: PRACA.y } : saida();
      if (passo.id === 'tut_professor') {
        if (cena.id === 'escola') {
          const prof = SALAS.escola.npcs[0];
          return prof ? { x: prof.x * T + 8, y: prof.y * T + 14 } : null;
        }
        if (!naV) return saida();
        const pr = PREDIOS.find(q => q.id === 'escola');
        return pr ? portaDe(pr) : null;
      }
      if (passo.id === 'tut_monstro') {
        if (!naV) return saida();
        let melhor: { x: number; y: number } | null = null, menor = Infinity;
        monstros.forEach(m => {
          if (m.morto) return;
          const d = Math.hypot(m.x - p.x, m.y - p.y);
          if (d < menor) { menor = d; melhor = { x: m.x, y: m.y }; }
        });
        return melhor;
      }
      if (passo.id === 'tut_ritmo') {
        if (cena.id === 'ritmo') {
          const n = SALAS.ritmo.npcs[0];
          return n ? { x: n.x * T + 8, y: n.y * T + 14 } : null;
        }
        if (!naV) return saida();
        const pr = PREDIOS.find(q => q.id === 'ritmo');
        return pr ? portaDe(pr) : null;
      }
      if (passo.id === 'tut_notas') {
        if (!naV) return saida();
        let melhor: { x: number; y: number } | null = null, menor = Infinity;
        notas.forEach(nt => {
          if (nt.respawn > 0) return;
          const d = Math.hypot(nt.x - p.x, nt.y - p.y);
          if (d < menor) { menor = d; melhor = { x: nt.x, y: nt.y }; }
        });
        return melhor;
      }
      return null;
    };

    const mqX = MAESTRO_QUIZ.x * T + 8, mqY = MAESTRO_QUIZ.y * T + 14;
    let ultimo = performance.now(), acHud = 0, raf = 0, distAndada = 0;
    let portaAtual: Predio | null = null, npcAtual: Npc | null = null, pertoTelaoAtual = false;
    let ultimaRegiaoId: RegiaoId = obterRegiao(p.x, p.y).id;
    const loop = (agora: number) => {
      const dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
      const ciclo = obterCicloDiaNoite();
      noiteAtual = ciclo.ehNoite;
      const naVila = cena.id === 'vila';
      const pausado = modalAbertoRef.current;
      const st = statusComArma();
      const kitAtual = kitRef.current;
      const skillsEq = obterSkillsEquipadasDef(est.classe, est.skillsEquipadas, kitAtual);

      let mx = pausado ? 0 : joy.current.dx, my = pausado ? 0 : joy.current.dy;
      const k = teclas.current;
      if (!pausado) {
        if (k.ArrowLeft || k.a) mx = -1; if (k.ArrowRight || k.d) mx = 1;
        if (k.ArrowUp || k.w) my = -1; if (k.ArrowDown || k.s) my = 1;
      }
      const len = Math.hypot(mx, my);
      const frente = DIR_VETOR[p.dir] || DIR_VETOR[0];

      p.cd1 = Math.max(0, p.cd1 - dt);
      p.cd2 = Math.max(0, p.cd2 - dt);
      p.cdDash = Math.max(0, p.cdDash - dt);
      p.ataque = Math.max(0, p.ataque - dt);
      p.buffVel = Math.max(0, p.buffVel - dt);
      p.inv = Math.max(0, p.inv - dt);

      // Dash (botão 💨 Dash ou Shift)
      if (naVila && !pausado && (botoes.current.dash || k.Shift) && p.cdDash <= 0 && p.dashT <= 0) {
        const ddx = len > .15 ? mx / len : frente[0];
        const ddy = len > .15 ? my / len : frente[1];
        p.dashT = 0.15;
        p.dashVx = ddx * 400; // ~60px em 0.15s
        p.dashVy = ddy * 400;
        p.dashRastroCd = 0;
        p.cdDash = st.cdDash;
        p.dir = Math.abs(ddx) > Math.abs(ddy) ? (ddx < 0 ? 1 : 3) : (ddy < 0 ? 2 : 0);
        rastros.push({ x: p.x, y: p.y, vida: 0.18, vidaMax: 0.18 });
        estourar(p.x, p.y - 6, '#7dd3fc', 5);
        enviarFx('dash', p.x, p.y, p.dir, '#38bdf8', ddx, ddy);
      }

      // Movimento (dash ou caminhada normal)
      const antX = p.x, antY = p.y;
      if (p.dashT > 0) {
        const passoDt = Math.min(dt, p.dashT);
        p.dashT = Math.max(0, p.dashT - dt);
        const sub = 2;
        for (let s = 0; s < sub; s++) {
          const nx = p.x + (p.dashVx * passoDt) / sub;
          const ny = p.y + (p.dashVy * passoDt) / sub;
          if (livre(nx - 5, p.y) && livre(nx + 5, p.y)) p.x = nx;
          if (livre(p.x - 5, ny) && livre(p.x + 5, ny)) p.y = ny;
        }
        p.dashRastroCd -= dt;
        if (p.dashRastroCd <= 0) {
          p.dashRastroCd = 0.032;
          rastros.push({ x: p.x, y: p.y, vida: 0.18, vidaMax: 0.18 });
        }
      } else if (len > .15) {
        const velBase = st.velocidade * (p.buffVel > 0 ? 1.38 : 1);
        const vel = velBase * Math.min(1, len) / Math.max(1, len);
        const nx = p.x + mx * vel * dt, ny = p.y + my * vel * dt;
        if (livre(nx - 5, p.y) && livre(nx + 5, p.y)) p.x = nx;
        if (livre(p.x - 5, ny) && livre(p.x + 5, ny)) p.y = ny;
        p.passo += dt * (12 * (velBase / 88));
        p.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 1 : 3) : (my < 0 ? 2 : 0);
        if (p.buffVel > 0 && Math.random() < dt * 10 && parts.length < MAX_PARTS) {
          parts.push({ x: p.x, y: p.y - 4, vx: (Math.random() - .5) * 18, vy: -12, vida: 0.25, cor: '#5eead4', tam: 2 });
        }
      }
      // Empurrão recebido em PvP
      if (Math.hypot(p.kbVx, p.kbVy) > 4) {
        const nx = p.x + p.kbVx * dt, ny = p.y + p.kbVy * dt;
        if (livre(nx - 5, p.y) && livre(nx + 5, p.y)) p.x = nx;
        if (livre(p.x - 5, ny) && livre(p.x + 5, ny)) p.y = ny;
        const damp = Math.max(0, 1 - dt * 11);
        p.kbVx *= damp;
        p.kbVy *= damp;
      } else {
        p.kbVx = 0; p.kbVy = 0;
      }
      distAndada += Math.hypot(p.x - antX, p.y - antY);

      // passo 1 do tutorial: chegar na praça andando
      if (naVila && missoesRef.current.tutorial.tut_praca.prog < 1 && distAndada >= 20 && Math.hypot(p.x - PRACA.x, p.y - PRACA.y) < 58) {
        dispararMissaoRef.current({ tipo: 'chegou_praca' });
      }
      // saiu pela porta da sala: volta para a vila em frente ao prédio
      if (!naVila && p.y > (cena.h - 1) * T + 4) {
        const pr = PREDIOS.find(q => q.id === cena.id)!;
        const pt = portaDe(pr);
        irPara('vila'); p.x = pt.x; p.y = pt.y + 10; p.dir = 0;
        tiros.length = 0; zonas.length = 0; rajadas.length = 0; efeitos.length = 0; rastros.length = 0;
        enviar(agora, true);
      }

      const frenteAtual = DIR_VETOR[p.dir] || DIR_VETOR[0];
      if (naVila && !pausado) {
        if ((botoes.current.atacar || k[' ']) && p.ataque <= 0) {
          const armaAtual = st.arma;
          const velArma = armaAtual?.velocidade || 1;
          const empExtra = st.bonusEmpurrao;
          const fx = frenteAtual[0], fy = frenteAtual[1];
          const classeAtual = est.classe || 'espada';

          if (classeAtual === 'arco') {
            p.ataque = Math.max(0.22, 0.4 / velArma);
            const velFlecha = 265 * (0.9 + velArma * 0.1);
            const alcance = armaAtual?.alcance || 115;
            const { dano, crit } = rolarDano(0.95);
            tiros.push({
              x: p.x + fx * 6,
              y: p.y - 10 + fy * 6,
              vx: fx * velFlecha,
              vy: fy * velFlecha,
              vida: Math.max(0.32, alcance / velFlecha),
              dano,
              crit,
              cor: armaAtual?.corDetalhe || '#fde68a',
              empurrao: 10 + empExtra,
              estilo: 'flecha',
            });
            enviarFx('ataque_arco', p.x, p.y, p.dir, armaAtual?.corDetalhe || '#fde68a', fx, fy);
          } else if (classeAtual === 'cajado') {
            p.ataque = Math.max(0.25, 0.44 / velArma);
            const velOrbe = 215 * (0.9 + velArma * 0.1);
            const alcance = armaAtual?.alcance || 100;
            const { dano, crit } = rolarDano(1.05);
            tiros.push({
              x: p.x + fx * 6,
              y: p.y - 10 + fy * 6,
              vx: fx * velOrbe,
              vy: fy * velOrbe,
              vida: Math.max(0.35, alcance / velOrbe),
              dano,
              crit,
              cor: armaAtual?.cor || '#c084fc',
              empurrao: 12 + empExtra,
              estilo: 'energia',
              explodeRaio: 20,
            });
            enviarFx('ataque_cajado', p.x, p.y, p.dir, armaAtual?.cor || '#c084fc', fx, fy);
          } else if (classeAtual === 'martelo') {
            p.ataque = Math.max(0.38, 0.62 / velArma);
            const ax = p.x + fx * 18, ay = p.y - 8 + fy * 18;
            const raio = armaAtual?.alcance || 24;
            acertarArea(ax, ay, raio, 1.45, { empurrao: 26 + empExtra, atordoar: 0.35, origemX: p.x, origemY: p.y });
            adicionarEfeito(criarEfeitoVisual('ataque_martelo', p.x, p.y, p.dir, armaAtual?.cor || '#fb923c', fx, fy));
            estourar(ax, ay, armaAtual?.corDetalhe || '#fed7aa', 6);
            enviarFx('ataque_martelo', p.x, p.y, p.dir, armaAtual?.cor || '#fb923c', fx, fy);
          } else {
            // Espada (Guerreiro): golpe corpo a corpo em arco
            p.ataque = Math.max(0.2, 0.35 / velArma);
            const alcance = armaAtual?.alcance || 24;
            acertarCone(p.x, p.y - 8, fx, fy, alcance + 8, 0.25, 1.05, 16 + empExtra);
            adicionarEfeito(criarEfeitoVisual('ataque_espada', p.x, p.y, p.dir, armaAtual?.cor || '#ffffff', fx, fy));
            enviarFx('ataque_espada', p.x, p.y, p.dir, armaAtual?.cor || '#ffffff', fx, fy);
          }
        }
        if ((botoes.current.skill1 || k.q) && p.cd1 <= 0) {
          p.cd1 = Math.max(0.45, skillsEq[0].recarga * st.fatorRecarga);
          usarSkill(skillsEq[0], frenteAtual);
        }
        if ((botoes.current.skill2 || k.e) && p.cd2 <= 0) {
          p.cd2 = Math.max(0.8, skillsEq[1].recarga * st.fatorRecarga);
          usarSkill(skillsEq[1], frenteAtual);
        }
      }

      // Rajadas multi-golpe (Rufo / Dedilhado)
      for (let i = rajadas.length - 1; i >= 0; i--) {
        const rj = rajadas[i];
        rj.timer -= dt;
        if (rj.timer <= 0) {
          rj.timer = rj.intervalo;
          rj.restantes--;
          if (rj.tipo === 'rufo') {
            acertarArea(p.x + rj.dirX * 16, p.y - 8 + rj.dirY * 16, 26, 0.48, { empurrao: 8, origemX: p.x, origemY: p.y });
            adicionarEfeito(criarEfeitoVisual('rufo', p.x, p.y, p.dir, '#fb923c', rj.dirX, rj.dirY));
          } else {
            const ang = Math.atan2(rj.dirY, rj.dirX) + (Math.random() - 0.5) * 0.12;
            const { dano, crit } = rolarDano(0.58);
            tiros.push({
              x: p.x + rj.dirX * 6,
              y: p.y - 10 + rj.dirY * 6,
              vx: Math.cos(ang) * 265,
              vy: Math.sin(ang) * 265,
              vida: 0.62,
              dano,
              crit,
              cor: '#5eead4',
              empurrao: 10,
              estilo: 'bolinha',
            });
          }
        }
        if (rj.restantes <= 0) rajadas.splice(i, 1);
      }

      // Zonas contínuas (Distorção / Vibrato / Campo Acústico / Eco Arcano / Solo Trovão)
      for (let i = zonas.length - 1; i >= 0; i--) {
        const z = zonas[i];
        if (z.segueJogador) { z.x = p.x; z.y = p.y - 6; }
        z.vida -= dt;
        z.tick -= dt;
        if (z.tick <= 0) {
          z.tick = z.intervalo;
          const aplicaLento = z.tipo === 'vibrato' || z.tipo === 'armadilha_acorde';
          acertarArea(z.x, z.y, z.raio, z.multDano, aplicaLento ? { lento: 2.6 } : undefined);
        }
        if (z.vida <= 0) zonas.splice(i, 1);
      }

      // Projéteis
      tiros.forEach(t => {
        t.x += t.vx * dt; t.y += t.vy * dt; t.vida -= dt;
        if (!livre(t.x, t.y + 8)) { t.vida = 0; estourar(t.x, t.y, t.cor, 4); return; }
        monstros.forEach(m => {
          if (t.vida <= 0 || m.morto) return;
          if (t.acertados?.has(m)) return;
          if (Math.hypot(m.x - t.x, m.y - 8 - t.y) < 13) {
            danoEm(m, t.dano, t.crit, { empurrao: t.empurrao || 12, origemX: t.x - t.vx * 0.05, origemY: t.y - t.vy * 0.05 });
            if (t.explodeRaio) estourar(t.x, t.y, t.cor, 5);
            if (t.atravessa && t.acertados) t.acertados.add(m);
            else t.vida = 0;
          }
        });
        if (t.vida > 0 && naVila && !boss.morto && !t.acertados?.has('__boss__')) {
          if (Math.hypot(boss.x - t.x, boss.y - 14 - t.y) < BOSS_RAIO_HIT) {
            acertarBossLocal(t.dano, t.crit);
            if (t.explodeRaio) estourar(t.x, t.y, t.cor, 5);
            if (t.atravessa && t.acertados) t.acertados.add('__boss__');
            else t.vida = 0;
          }
        }
        if (t.vida > 0 && naVila && !estaNaZonaSegura(cena.id, p.x, p.y)) {
          outros.forEach((o, id) => {
            if (t.vida <= 0 || o.cena !== 'vila') return;
            if (ehDoGrupo(id)) return;
            if (estaNaZonaSegura(o.cena, o.x, o.y)) return;
            if (t.acertados?.has(id)) return;
            if (Math.hypot(o.x - t.x, o.y - 8 - t.y) < 14) {
              enviarHit(id, o, t.dano, t.crit, t.empurrao || 14, t.x - t.vx * 0.05, t.y - t.vy * 0.05);
              if (t.explodeRaio) estourar(t.x, t.y, t.cor, 5);
              if (t.atravessa && t.acertados) t.acertados.add(id);
              else t.vida = 0;
            }
          });
        }
      });
      for (let i = tiros.length - 1; i >= 0; i--) if (tiros[i].vida <= 0) tiros.splice(i, 1);

      for (let i = efeitos.length - 1; i >= 0; i--) {
        efeitos[i].vida -= dt;
        if (efeitos[i].vida <= 0) efeitos.splice(i, 1);
      }
      for (let i = rastros.length - 1; i >= 0; i--) {
        rastros[i].vida -= dt;
        if (rastros[i].vida <= 0) rastros.splice(i, 1);
      }

      // notas musicais douradas coletáveis
      if (naVila) notas.forEach(nt => {
        if (nt.respawn > 0) {
          nt.respawn -= dt;
          if (nt.respawn <= 0) { const pos = novaPosNota(); nt.x = pos.x; nt.y = pos.y; nt.respawn = 0; }
          return;
        }
        nt.fase += dt * 4;
        if (!pausado && Math.hypot(p.x - nt.x, p.y - nt.y) < 16) {
          nt.respawn = 25;
          estourar(nt.x, nt.y - 6, '#ffe066', 8);
          ganhar(3, 2, nt.x, nt.y);
          dispararMissaoRef.current({ tipo: 'coletou_nota' });
        }
      });
      // baús musicais na vila (dão moedas + item de raid garantido)
      if (naVila) baus.forEach(b => {
        if (b.respawn > 0) {
          b.respawn -= dt;
          if (b.respawn <= 0) { const pos = novaPosBau(); b.x = pos.x; b.y = pos.y; b.respawn = 0; }
          return;
        }
        b.fase += dt * 3;
        if (!pausado && Math.hypot(p.x - b.x, p.y - b.y) < 18) {
          b.respawn = 75;
          const moedasBau = 10 + Math.floor(Math.random() * 7);
          estourar(b.x, b.y - 6, '#facc15', 14);
          ganhar(6, moedasBau, b.x, b.y);
          ganharItemRaid(b.x, b.y, true);
        }
      });

      const velPerseguir = ciclo.ehNoite ? 50 : 38;
      const velPatrulha = ciclo.ehNoite ? 24 : 18;
      const visaoMonstro = ciclo.ehNoite ? 115 : 90;
      const danoMonstroBase = (6 + Math.floor(est.nivel / 2)) * (ciclo.ehNoite ? 1.35 : 1);
      if (naVila && !pausado) {
        for (let i = monstros.length - 1; i >= 0; i--) {
          const m = monstros[i];
          if (m.morto) {
            m.morto -= dt;
            if (m.morto <= -4) {
              if (m.invocadoBoss) monstros.splice(i, 1);
              else monstros[i] = novoMonstro(ciclo.ehNoite, m.regiao);
            }
            continue;
          }
          m.hit = Math.max(0, m.hit - dt);
          m.lento = Math.max(0, m.lento - dt);
          m.atordoado = Math.max(0, m.atordoado - dt);
          m.t -= dt;
          m.fase += dt * (m.atordoado > 0 ? 1.5 : (m.lento > 0 ? 3 : (ciclo.ehNoite ? 7.5 : 6)));
          if (m.atordoado > 0) continue;

          const fatorLento = m.lento > 0 ? 0.45 : 1;
          const d = Math.hypot(p.x - m.x, p.y - m.y);
          const naPraca = estaNaZonaSegura(cena.id, p.x, p.y);
          if (d < visaoMonstro && !naPraca) {
            m.vx = (p.x - m.x) / Math.max(1, d) * velPerseguir * fatorLento;
            m.vy = (p.y - m.y) / Math.max(1, d) * velPerseguir * fatorLento;
          } else if (m.t <= 0) {
            m.t = 1 + Math.random() * 2;
            const a = Math.random() * 6.28;
            m.vx = Math.cos(a) * velPatrulha * fatorLento;
            m.vy = Math.sin(a) * velPatrulha * fatorLento;
          }
          const nx = m.x + m.vx * dt, ny = m.y + m.vy * dt;
          if (okVila(nx, m.y) && (m.invocadoBoss || !estaNaArenaBoss(nx, m.y, 6))) m.x = nx;
          if (okVila(m.x, ny) && (m.invocadoBoss || !estaNaArenaBoss(m.x, ny, 6))) m.y = ny;
          if (d < 12 && p.inv <= 0 && p.dashT <= 0) {
            const danoReal = Math.max(1, Math.round(danoMonstroBase * m.danoMult));
            p.hp -= danoReal;
            p.inv = .8;
            textos.push({ x: p.x, y: p.y - 30, txt: `-${danoReal}`, cor: '#ff6b6b', vida: .6 });
          }
        }
      }

      // ===== BOSS MUSICAL NAS RUÍNAS DO SILÊNCIO =====
      const jogadoresArena = naVila ? obterJogadoresNaAreaBoss() : [];
      const souDonoBoss = jogadoresArena.length > 0 && jogadoresArena[0].id === meuId;
      boss.hit = Math.max(0, boss.hit - dt);
      if (naVila) {
        if (boss.morto) {
          if (souDonoBoss || jogadoresArena.length === 0) {
            boss.respawn = Math.max(0, boss.respawn - dt);
            if (boss.respawn <= 0) {
              renascerBoss(boss, boss.bossIdx, Math.max(1, jogadoresArena.length));
              if (souDonoBoss) {
                enviarEstadoBoss(agora, true);
                mostrarAvisoRef.current(`👑 ${obterBossDef(boss.bossIdx).nome} despertou nas Ruínas!`);
              }
            } else if (souDonoBoss) {
              enviarEstadoBoss(agora);
            }
          }
        } else {
          const defBoss = obterBossDef(boss.bossIdx);
          if (souDonoBoss) {
            // Escala HP conforme mais jogadores entram na área do boss
            if (jogadoresArena.length > boss.escalaJogadores) {
              const antigoMax = Math.max(1, boss.hpMax);
              boss.escalaJogadores = jogadoresArena.length;
              const novoMax = calcularHpMaxBoss(boss.bossIdx, boss.escalaJogadores);
              boss.hp = Math.min(novoMax, Math.round(boss.hp * (novoMax / antigoMax)));
              boss.hpMax = novoMax;
            }
            // Persegue suavemente o jogador mais próximo dentro da arena
            let alvoMaisPerto = jogadoresArena[0];
            let menorDist = Infinity;
            jogadoresArena.forEach(j => {
              const dj = Math.hypot(j.x - boss.x, j.y - boss.y);
              if (dj < menorDist) { menorDist = dj; alvoMaisPerto = j; }
            });
            if (alvoMaisPerto && menorDist > 34) {
              const velB = defBoss.velocidade * (boss.fase === 2 ? 1.25 : 1);
              const nbx = boss.x + ((alvoMaisPerto.x - boss.x) / menorDist) * velB * dt;
              const nby = boss.y + ((alvoMaisPerto.y - boss.y) / menorDist) * velB * dt;
              if (Math.hypot(nbx - ARENA_BOSS.x, nby - ARENA_BOSS.y) <= ARENA_BOSS.raioPx - 24) {
                boss.x = nbx;
                boss.y = nby;
              }
            }
            boss.tx = boss.x;
            boss.ty = boss.y;

            if (boss.ataqueTimer > 0) {
              boss.ataqueTimer -= dt;
              if (boss.ataque === 'ondas' && boss.fase === 2 && !boss.ondaExtraFeita && boss.ataqueTimer <= 0.45) {
                boss.ondaExtraFeita = true;
                dispararOndaNotasBoss(boss, 0.26);
              }
              if (boss.ataqueTimer <= 0) boss.ataque = 'idle';
            }
            boss.cdAtaque -= dt;
            if (boss.cdAtaque <= 0 && jogadoresArena.length > 0) {
              const invAtuais = monstros.filter(m => m.invocadoBoss && !m.morto).length;
              const opcoes: BossAtaque[] = invAtuais < 4 ? ['circulo', 'ondas', 'invocar'] : ['circulo', 'ondas'];
              const escolha = opcoes[Math.floor(Math.random() * opcoes.length)];
              boss.ataque = escolha;
              boss.ataqueSeq++;
              boss.ultimoSeqExecutado = boss.ataqueSeq;
              if (escolha === 'circulo') {
                const alvos: [number, number][] = [];
                const limiteAlvos = boss.fase === 2 ? 4 : 3;
                jogadoresArena.slice(0, limiteAlvos - 1).forEach(j => {
                  alvos.push([Math.round(j.x), Math.round(j.y)]);
                });
                while (alvos.length < limiteAlvos) {
                  const a = Math.random() * Math.PI * 2;
                  const r = 35 + Math.random() * (ARENA_BOSS.raioPx - 65);
                  alvos.push([Math.round(ARENA_BOSS.x + Math.cos(a) * r), Math.round(ARENA_BOSS.y + Math.sin(a) * r)]);
                }
                adicionarAvisosCirculoBoss(boss, alvos);
                boss.ataqueTimer = 1.25;
                boss.cdAtaque = boss.fase === 2 ? 2.7 : 3.5;
                enviarEstadoBoss(agora, true, alvos);
              } else if (escolha === 'ondas') {
                boss.ondaExtraFeita = false;
                dispararOndaNotasBoss(boss, (boss.ataqueSeq % 4) * 0.2);
                boss.ataqueTimer = 0.9;
                boss.cdAtaque = boss.fase === 2 ? 2.5 : 3.3;
                enviarEstadoBoss(agora, true);
              } else {
                invocarDesafinadosBoss(boss.fase === 2 ? 3 : 2);
                boss.ataqueTimer = 0.8;
                boss.cdAtaque = boss.fase === 2 ? 4.0 : 5.0;
                enviarEstadoBoss(agora, true);
              }
            }
            enviarEstadoBoss(agora);
          } else if (jogadoresArena.length === 0) {
            // Sem ninguém na arena: volta ao centro e recupera vida devagar
            boss.x += (ARENA_BOSS.x - boss.x) * Math.min(1, dt * 2);
            boss.y += (ARENA_BOSS.y - boss.y) * Math.min(1, dt * 2);
            boss.tx = boss.x; boss.ty = boss.y;
            if (boss.hp < boss.hpMax) {
              boss.hp = Math.min(boss.hpMax, boss.hp + dt * 35);
              if (boss.hp >= boss.hpMax) {
                boss.escalaJogadores = 1;
                boss.hpMax = calcularHpMaxBoss(boss.bossIdx, 1);
                boss.hp = boss.hpMax;
                boss.fase = 1;
                boss.participantes.clear();
              }
            }
          } else {
            // Cliente não-dono interpola posição suavemente
            boss.x += (boss.tx - boss.x) * Math.min(1, dt * 8);
            boss.y += (boss.ty - boss.y) * Math.min(1, dt * 8);
          }

          // Atualiza círculos avisados do boss (para todos os jogadores)
          for (let i = boss.avisos.length - 1; i >= 0; i--) {
            const av = boss.avisos[i];
            av.t += dt;
            if (!av.explodiu && av.t >= av.duracao) {
              av.explodiu = true;
              estourar(av.x, av.y, av.cor, 12);
              if (!pausado && p.inv <= 0 && p.dashT <= 0 && Math.hypot(p.x - av.x, p.y - av.y) <= av.raio) {
                p.hp -= av.dano;
                p.inv = 0.75;
                const d = Math.hypot(p.x - av.x, p.y - av.y) || 1;
                p.kbVx = ((p.x - av.x) / d) * 110;
                p.kbVy = ((p.y - av.y) / d) * 110;
                textos.push({ x: p.x, y: p.y - 30, txt: `-${av.dano}`, cor: '#ef4444', vida: 0.8 });
              }
            }
            if (av.t >= av.duracao + 0.18) boss.avisos.splice(i, 1);
          }

          // Atualiza ondas de notas do boss
          for (let i = boss.notas.length - 1; i >= 0; i--) {
            const nt = boss.notas[i];
            nt.x += nt.vx * dt;
            nt.y += nt.vy * dt;
            nt.vida -= dt;
            if (!okVila(nt.x, nt.y)) { boss.notas.splice(i, 1); continue; }
            if (!pausado && p.inv <= 0 && p.dashT <= 0 && Math.hypot(p.x - nt.x, p.y - 8 - nt.y) < 13) {
              p.hp -= nt.dano;
              p.inv = 0.65;
              nt.vida = 0;
              estourar(p.x, p.y - 8, nt.cor, 6);
              textos.push({ x: p.x, y: p.y - 30, txt: `-${nt.dano}`, cor: '#ef4444', vida: 0.75 });
            }
            if (nt.vida <= 0) boss.notas.splice(i, 1);
          }

          // Contato físico direto com o corpo do boss
          if (!pausado && p.inv <= 0 && p.dashT <= 0 && Math.hypot(p.x - boss.x, p.y - boss.y) < 20) {
            const danoCont = Math.round(defBoss.danoBase * 0.75);
            p.hp -= danoCont;
            p.inv = 0.75;
            const d = Math.hypot(p.x - boss.x, p.y - boss.y) || 1;
            p.kbVx = ((p.x - boss.x) / d) * 120;
            p.kbVy = ((p.y - boss.y) / d) * 120;
            textos.push({ x: p.x, y: p.y - 30, txt: `-${danoCont}`, cor: '#ef4444', vida: 0.75 });
          }
        }
      }

      // Aviso suave ao mudar de região na vila
      if (naVila) {
        const regAtual = obterRegiao(p.x, p.y);
        if (regAtual.id !== ultimaRegiaoId) {
          ultimaRegiaoId = regAtual.id;
          mostrarAvisoRef.current(`${regAtual.icone} ${regAtual.nome}`);
        }
      }

      if (p.hp <= 0) {
        if (ultimoAtacante && performance.now() - ultimoAtacante.em < 6000) {
          canal.send({
            type: 'broadcast',
            event: 'derrota',
            payload: {
              de: ultimoAtacante.id,
              deNome: ultimoAtacante.nome,
              alvo: meuId,
              alvoNome: meuNome,
            },
          });
          mostrarAvisoRef.current(`⚔️ ${ultimoAtacante.nome} derrotou ${meuNome}`);
          ultimoAtacante = null;
        }
        irPara('vila');
        p.hp = st.hpMax;
        p.x = PRACA.x;
        p.y = PRACA.y;
        p.inv = 1.5;
        p.dashT = 0;
        p.kbVx = 0;
        p.kbVy = 0;
        textos.push({ x: p.x, y: p.y - 30, txt: 'De volta à praça', cor: '#fff', vida: 1.5 });
        enviar(agora, true);
      }
      p.hp = Math.min(st.hpMax, p.hp + dt * st.regenHp);
      textos.forEach(t => { t.vida -= dt; t.y -= dt * 18; });
      for (let i = textos.length - 1; i >= 0; i--) if (textos[i].vida <= 0) textos.splice(i, 1);
      parts.forEach(q => { q.vida -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; });
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].vida <= 0) parts.splice(i, 1);
      // porta / NPC / telão por perto
      portaAtual = null; npcAtual = null; pertoTelaoAtual = false;
      if (naVila) {
        PREDIOS.forEach(pr => { const pt = portaDe(pr); if (Math.hypot(p.x - pt.x, p.y - pt.y) < 20) portaAtual = pr; });
        if (Math.hypot(p.x - mqX, p.y - mqY) < 26) npcAtual = MAESTRO_QUIZ;
        pertoTelaoAtual = estaPertoDoTelao(p.x, p.y);
      } else {
        SALAS[cena.id].npcs.forEach(n => { if (Math.hypot(p.x - (n.x * T + 8), p.y - (n.y * T + 14)) < 24) npcAtual = n; });
      }

      const mapaW = cena.w * T, mapaH = cena.h * T;
      const camX = mapaW <= VW ? (mapaW - VW) / 2 : Math.max(0, Math.min(mapaW - VW, p.x - VW / 2));
      const camY = mapaH <= VH ? (mapaH - VH) / 2 : Math.max(0, Math.min(mapaH - VH, p.y - VH / 2));
      // efeitos de ambiente
      const maxAmb = bonito ? 10 : 4;
      if (naVila && ambiente.length < maxAmb && Math.random() < dt * (bonito ? 3 : 1.2)) ambiente.push({ x: camX + Math.random() * VW, y: camY + VH + 4, vx: (Math.random() - .5) * 8, vy: -14 - Math.random() * 8, vida: 6, cor: ['#ffffff', '#ffe066', '#ffd1e8'][Math.floor(Math.random() * 3)], tam: 1 });
      ambiente.forEach(q => { q.vida -= dt; q.x += q.vx * dt + Math.sin(agora / 600 + q.y) * .2; q.y += q.vy * dt; });
      for (let i = ambiente.length - 1; i >= 0; i--) if (ambiente[i].vida <= 0 || !naVila) ambiente.splice(i, 1);

      // ===== desenho =====
      c.setTransform(E, 0, 0, E, 0, 0);
      c.fillStyle = '#14100d'; c.fillRect(0, 0, VW, VH);
      const sx = Math.max(0, camX), sy = Math.max(0, camY);
      const w = Math.min(VW, mapaW - sx), h = Math.min(VH, mapaH - sy);
      c.drawImage(cena.mapa, Math.round(sx), Math.round(sy), w, h, Math.round(sx - camX), Math.round(sy - camY), w, h);
      c.save(); c.translate(-Math.round(camX), -Math.round(camY));
      if (naVila) {
        c.fillStyle = 'rgba(255,255,255,.7)';
        for (let i = 0; i < 4; i++) { const a = agora / 400 + i * 1.6; c.fillRect(43 * T + 32 + Math.cos(a) * 18, 28 * T + 32 + Math.sin(a) * 18, 2, 2); }
        if (bonito) { // brilho dos lagos
          c.fillStyle = 'rgba(255,255,255,.5)';
          for (let i = 0; i < 10; i++) {
            const fx = 71 * T + ((i * 53 + agora / 30) % (13 * T)), fy = 39 * T + ((i * 37) % (9 * T));
            if (fx >= camX - 8 && fx <= camX + VW + 8 && fy >= camY - 8 && fy <= camY + VH + 8 && Math.sin(agora / 300 + i) > .3) c.fillRect(fx, fy, 3, 1);
          }
          // Lago Harmônico
          for (let i = 0; i < 12; i++) {
            const fx = 70 * T + ((i * 61 + agora / 28) % (24 * T)), fy = 65 * T + ((i * 41) % (16 * T));
            if (Math.abs(fy - 73 * T) > 22 && fx >= camX - 8 && fx <= camX + VW + 8 && fy >= camY - 8 && fy <= camY + VH + 8 && Math.sin(agora / 280 + i) > .35) c.fillRect(fx, fy, 3, 1);
          }
        }
        if (portaAtual) {
          const pt = portaDe(portaAtual as Predio), ay = pt.y - 34 + Math.sin(agora / 150) * 2;
          c.fillStyle = '#1d120d'; c.fillRect(pt.x - 4, ay - 1, 8, 6); c.fillStyle = '#ffcc22'; c.fillRect(pt.x - 3, ay, 6, 2); c.fillRect(pt.x - 2, ay + 2, 4, 1); c.fillRect(pt.x - 1, ay + 3, 2, 1);
        }
        c.font = 'bold 7px sans-serif'; c.textAlign = 'center';
        PREDIOS.forEach(pr => {
          const X = (pr.x + pr.w / 2) * T, Y = pr.y * T - 9;
          if (X < camX - 100 || X > camX + VW + 100 || Y < camY - 30 || Y > camY + VH + 120) return;
          const tw = c.measureText(pr.nome).width + 10;
          c.fillStyle = 'rgba(29,18,13,.9)'; c.fillRect(X - tw / 2, Y - 9, tw, 12);
          c.fillStyle = '#ffcc22'; c.fillRect(X - tw / 2, Y + 2, tw, 1);
          c.fillStyle = '#fff'; c.fillText(pr.nome, X, Y);
        });
        // Placas de nome das regiões
        PLACAS_REGIOES.forEach(pl => {
          const X = pl.x * T + 8, Y = pl.y * T - 10;
          if (X < camX - 90 || X > camX + VW + 90 || Y < camY - 30 || Y > camY + VH + 40) return;
          c.font = 'bold 6.5px sans-serif';
          const tw = Math.max(44, c.measureText(pl.titulo).width + 10);
          const alt = pl.subtitulo ? 16 : 11;
          c.fillStyle = 'rgba(20,14,12,.92)'; c.fillRect(X - tw / 2, Y - alt + 2, tw, alt);
          c.fillStyle = pl.cor; c.fillRect(X - tw / 2, Y + 2, tw, 1.5);
          c.fillStyle = '#fff'; c.fillText(pl.titulo, X, Y - (pl.subtitulo ? 6 : 1));
          if (pl.subtitulo) {
            c.font = 'bold 5px sans-serif';
            c.fillStyle = pl.cor;
            c.fillText(pl.subtitulo, X, Y);
          }
        });
        desenharPedestalRespawnBoss(c, boss, agora);
        desenharAvisosBoss(c, boss, agora);
      }

      // Zonas no chão (desenhadas antes dos personagens)
      zonas.forEach(z => {
        const pulse = Math.sin(agora / 90) * 2.5;
        const alpha = Math.min(1, z.vida * 1.4);
        c.save();
        c.globalAlpha = 0.22 * alpha;
        c.fillStyle = z.cor;
        c.beginPath(); c.arc(z.x, z.y, z.raio + pulse, 0, 6.28); c.fill();
        c.globalAlpha = 0.85 * alpha;
        c.strokeStyle = z.tipo === 'vibrato' ? '#e9d5ff' : '#fca5a5';
        c.lineWidth = 2;
        c.beginPath(); c.arc(z.x, z.y, z.raio + pulse, 0, 6.28); c.stroke();
        if (z.tipo === 'vibrato') {
          c.beginPath(); c.arc(z.x, z.y, z.raio * 0.65 - pulse, 0, 6.28); c.stroke();
        }
        c.restore();
      });

      // Rastro simples do Dash
      rastros.forEach(rt => {
        const a = Math.max(0, rt.vida / rt.vidaMax);
        c.fillStyle = `rgba(125,211,252,${(a * 0.48).toFixed(2)})`;
        c.fillRect(rt.x - 5, rt.y - 20, 10, 18);
        c.fillStyle = `rgba(224,242,254,${(a * 0.6).toFixed(2)})`;
        c.fillRect(rt.x - 3, rt.y - 18, 6, 12);
      });

      const ents: { y: number; d: () => void }[] = [];
      if (naVila) monstros.forEach(m => {
        if (m.morto || m.x < camX - 20 || m.x > camX + VW + 20 || m.y < camY - 20 || m.y > camY + VH + 20) return;
        ents.push({ y: m.y, d: () => {
          const pal = MONSTROS[m.cor];
          const sq = Math.sin(m.fase), mw = 14 + sq * 1.5, mh = 11 - sq * 1.5, pulo = Math.max(0, sq) * 3;
          const X = Math.round(m.x - mw / 2), Y = Math.round(m.y - mh - pulo);
          c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(m.x - 7, m.y - 1, 14, 3);
          if (m.lento > 0) {
            c.fillStyle = 'rgba(168,85,247,.5)';
            c.fillRect(m.x - 8, m.y - 2, 16, 4);
          }
          c.fillStyle = '#1d120d'; c.fillRect(X - 1, Y + 1, mw + 2, mh); c.fillRect(X + 1, Y - 1, mw - 2, 3);
          c.fillStyle = m.hit > 0 ? '#ffffff' : (m.lento > 0 ? '#a855f7' : pal.cor); c.fillRect(X, Y + 1, mw, mh - 1); c.fillRect(X + 2, Y, mw - 4, 2);
          if (m.hit <= 0) { c.fillStyle = pal.escuro; c.fillRect(X, Y + mh - 3, mw, 2); c.fillStyle = pal.claro; c.fillRect(X + 2, Y + 2, 3, 2); }
          const oy = Y + Math.round(mh / 2) - 1;
          c.fillStyle = ciclo.ehNoite ? '#ffe082' : '#fff'; c.fillRect(m.x - 5, oy, 4, 4); c.fillRect(m.x + 1, oy, 4, 4);
          c.fillStyle = ciclo.ehNoite ? '#d50000' : '#1d120d'; c.fillRect(m.x - 3, oy + 1, 2, 3); c.fillRect(m.x + 3, oy + 1, 2, 3);
          c.fillStyle = '#1d120d'; c.fillRect(m.x + 3, Y - 7, 1, 6); c.fillRect(m.x + 1, Y - 3, 3, 2);
          if (m.regiao === 'ruinas' || m.invocadoBoss) {
            c.fillStyle = m.invocadoBoss ? '#c084fc' : '#f87171';
            c.fillRect(m.x - 5, Y - 3, 2, 3); c.fillRect(m.x + 3, Y - 3, 2, 3);
          } else if (m.regiao === 'floresta' || m.regiao === 'lago') {
            c.fillStyle = m.regiao === 'floresta' ? '#4ade80' : '#38bdf8';
            c.fillRect(m.x - 2, Y - 3, 4, 2);
          }
          if (m.atordoado > 0) {
            const sa = agora / 120;
            c.fillStyle = '#fde047';
            c.fillRect(m.x + Math.cos(sa) * 6 - 1, Y - 6 + Math.sin(sa) * 2, 2, 2);
            c.fillRect(m.x + Math.cos(sa + 3.14) * 6 - 1, Y - 6 + Math.sin(sa + 3.14) * 2, 2, 2);
          }
          if (m.hp < m.max) { c.fillStyle = '#1d120d'; c.fillRect(m.x - 8, Y - 10, 16, 3); c.fillStyle = '#ff5252'; c.fillRect(m.x - 7, Y - 9, 14 * Math.max(0, m.hp) / m.max, 1); }
        } });
      });
      if (naVila) notas.forEach(nt => {
        if (nt.respawn > 0 || nt.x < camX - 16 || nt.x > camX + VW + 16 || nt.y < camY - 16 || nt.y > camY + VH + 16) return;
        ents.push({ y: nt.y, d: () => {
          const fl = Math.sin(nt.fase) * 2;
          const nx = Math.round(nt.x), ny = Math.round(nt.y - 6 + fl);
          c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(nx - 4, nt.y - 1, 8, 2);
          if (bonito) {
            c.fillStyle = 'rgba(255,224,102,.28)';
            c.beginPath(); c.arc(nx, ny - 2, 7 + Math.sin(nt.fase * 1.5), 0, 6.28); c.fill();
          }
          c.fillStyle = '#1d120d'; c.fillRect(nx - 5, ny - 2, 7, 6); c.fillRect(nx, ny - 11, 3, 11); c.fillRect(nx + 2, ny - 11, 4, 4);
          c.fillStyle = '#ffcc22'; c.fillRect(nx - 4, ny - 1, 5, 4); c.fillRect(nx + 1, ny - 10, 1, 9); c.fillRect(nx + 2, ny - 10, 3, 2);
          c.fillStyle = '#fff9c4'; c.fillRect(nx - 3, ny - 1, 2, 1);
        } });
      });
      if (naVila) baus.forEach(b => {
        if (b.respawn > 0 || b.x < camX - 18 || b.x > camX + VW + 18 || b.y < camY - 18 || b.y > camY + VH + 18) return;
        ents.push({ y: b.y, d: () => {
          const bx = Math.round(b.x), by = Math.round(b.y);
          c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(bx - 7, by - 1, 14, 3);
          if (bonito) {
            c.fillStyle = `rgba(250,204,21,${(0.18 + Math.sin(b.fase) * 0.08).toFixed(2)})`;
            c.beginPath(); c.arc(bx, by - 6, 10, 0, 6.28); c.fill();
          }
          c.fillStyle = '#1d120d'; c.fillRect(bx - 7, by - 11, 14, 11);
          c.fillStyle = '#92400e'; c.fillRect(bx - 6, by - 10, 12, 9);
          c.fillStyle = '#b45309'; c.fillRect(bx - 6, by - 10, 12, 4);
          c.fillStyle = '#facc15'; c.fillRect(bx - 6, by - 6, 12, 2);
          c.fillRect(bx - 1, by - 7, 2, 4);
          c.fillStyle = '#fef08a'; c.fillRect(bx - 5, by - 9, 4, 1);
        } });
      });
      if (naVila && mqX >= camX - 24 && mqX <= camX + VW + 24 && mqY >= camY - 40 && mqY <= camY + VH + 24) {
        ents.push({ y: mqY, d: () => {
          desenharBoneco(c, MAESTRO_QUIZ.visual, mqX, mqY, 0, 0);
          const pulo = Math.sin(agora / 250) * 1.5;
          c.fillStyle = '#ffcc22'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center';
          c.fillText(npcAtual === MAESTRO_QUIZ ? '💬' : '❓', mqX, mqY - 30 + pulo);
          c.font = 'bold 6px sans-serif';
          const tw = c.measureText(MAESTRO_QUIZ.nome).width + 6;
          c.fillStyle = 'rgba(29,18,13,.85)'; c.fillRect(mqX - tw / 2, mqY + 2, tw, 8);
          c.fillStyle = '#ffe066'; c.fillText(MAESTRO_QUIZ.nome, mqX, mqY + 8);
        } });
      }
      const telaoCv = telaoCanvasRef.current;
      const telaoVisivel =
        naVila &&
        telaoCv !== null &&
        TELAO_X + TELAO_W >= camX - 16 &&
        TELAO_X <= camX + VW + 16 &&
        TELAO_Y + TELAO_H >= camY - 16 &&
        TELAO_Y <= camY + VH + 16;
      if (telaoVisivel && telaoCv) {
        const estaPerto = pertoTelaoAtual;
        ents.push({
          y: TELAO_PE_Y,
          d: () => desenharTelaoNoMapa(c, telaoCv, agora, estaPerto),
        });
      }
      if (!naVila) SALAS[cena.id].npcs.forEach(n => {
        const nx = n.x * T + 8, ny = n.y * T + 14;
        ents.push({ y: ny, d: () => {
          desenharBoneco(c, n.visual, nx, ny, 0, 0);
          const pulo = Math.sin(agora / 250 + n.x) * 1.5;
          c.fillStyle = '#ffcc22'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center';
          c.fillText(npcAtual === n ? '💬' : '❗', nx, ny - 30 + pulo);
          c.font = 'bold 6px sans-serif';
          const tw = c.measureText(n.nome).width + 6;
          c.fillStyle = 'rgba(29,18,13,.8)'; c.fillRect(nx - tw / 2, ny + 2, tw, 8);
          c.fillStyle = '#fff'; c.fillText(n.nome, nx, ny + 8);
        } });
      });
      ents.push({ y: p.y, d: () => {
        if (p.inv > 0 && p.dashT <= 0 && Math.floor(agora / 80) % 2) return;
        if (p.buffVel > 0) {
          c.strokeStyle = 'rgba(94,234,212,0.7)';
          c.lineWidth = 1.5;
          c.beginPath(); c.arc(p.x, p.y - 2, 9 + Math.sin(agora / 120), 0, 6.28); c.stroke();
        }
        const passoP = len > .15 ? p.passo : 0;
        desenharBoneco(c, salvo.visual, p.x, p.y, p.dir, passoP);
        desenharArmaNaMao(c, est.classe, est.armaEquipada, p.x, p.y, p.dir, passoP, p.ataque > 0.12);
        c.font = 'bold 6px sans-serif'; c.textAlign = 'center';
        const tw = c.measureText(meuNome).width + 6;
        c.fillStyle = 'rgba(29,18,13,.75)'; c.fillRect(p.x - tw / 2, p.y - 36, tw, 8);
        c.fillStyle = '#fff'; c.fillText(meuNome, p.x, p.y - 30);
      } });
      if (naVila && !boss.morto && boss.x >= camX - 48 && boss.x <= camX + VW + 48 && boss.y >= camY - 48 && boss.y <= camY + VH + 64) {
        ents.push({ y: boss.y, d: () => desenharBoss(c, boss, agora) });
      }
      desenharOutros(ents, agora, dt, camX, camY);
      enviar(agora);
      ents.sort((a, b) => a.y - b.y).forEach(e => e.d());

      efeitos.forEach(ef => desenharEfeitoVisual(c, ef));
      if (naVila) desenharNotasBoss(c, boss);

      tiros.forEach(t => {
        if (t.estilo === 'raio') {
          c.fillStyle = 'rgba(244,63,94,.45)';
          c.fillRect(t.x - t.vx * .025 - 4, t.y - t.vy * .025 - 4, 8, 8);
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 4, t.y - 4, 8, 8);
          c.fillStyle = '#f43f5e'; c.fillRect(t.x - 3, t.y - 3, 6, 6);
          c.fillStyle = '#fef08a'; c.fillRect(t.x - 1, t.y - 1, 3, 3);
        } else if (t.estilo === 'tecla') {
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 4, t.y - 5, 8, 10);
          c.fillStyle = t.cor; c.fillRect(t.x - 3, t.y - 4, 6, 8);
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 1, t.y - 4, 2, 4);
        } else if (t.estilo === 'flecha') {
          const ang = Math.atan2(t.vy, t.vx);
          c.save();
          c.translate(t.x, t.y);
          c.rotate(ang);
          c.fillStyle = '#1d120d'; c.fillRect(-6, -2, 12, 4);
          c.fillStyle = '#fef3c7'; c.fillRect(-5, -1, 8, 2);
          c.fillStyle = t.cor; c.fillRect(2, -1.5, 4, 3);
          c.fillStyle = '#f87171'; c.fillRect(-6, -1.5, 2, 3);
          c.restore();
        } else if (t.estilo === 'energia') {
          c.fillStyle = 'rgba(192,132,252,.35)';
          c.fillRect(t.x - t.vx * .022 - 4, t.y - t.vy * .022 - 4, 8, 8);
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 4, t.y - 4, 8, 8);
          c.fillStyle = t.cor; c.fillRect(t.x - 3, t.y - 3, 6, 6);
          c.fillStyle = '#ffffff'; c.fillRect(t.x - 1, t.y - 1, 2, 2);
        } else if (t.estilo === 'bolinha') {
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 3, t.y - 3, 7, 7);
          c.fillStyle = t.cor; c.fillRect(t.x - 2, t.y - 2, 5, 5);
          c.fillStyle = '#ffffff'; c.fillRect(t.x - 1, t.y - 1, 2, 2);
        } else {
          c.fillStyle = 'rgba(255,204,34,.35)'; c.fillRect(t.x - t.vx * .02 - 3, t.y - t.vy * .02 - 3, 6, 6);
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 4, t.y - 1, 6, 5); c.fillRect(t.x + 1, t.y - 9, 2, 9);
          c.fillStyle = t.cor; c.fillRect(t.x - 3, t.y, 4, 3); c.fillRect(t.x + 2, t.y - 8, 1, 8); c.fillRect(t.x + 2, t.y - 9, 4, 2);
        }
      });
      parts.forEach(q => { c.fillStyle = q.cor; c.globalAlpha = Math.min(1, q.vida * 2.5); c.fillRect(q.x, q.y, q.tam, q.tam); });
      c.globalAlpha = 1;
      if (naVila) {
        borboletas.forEach(b => {
          b.f += dt * 14; b.x += Math.cos(agora / 900 + b.f / 20) * dt * 14; b.y += Math.sin(agora / 700 + b.f / 30) * dt * 10;
          if (b.x < camX - 10 || b.x > camX + VW + 10 || b.y < camY - 10 || b.y > camY + VH + 10) return;
          const a = Math.abs(Math.sin(b.f)) * 2 + .5;
          c.fillStyle = b.cor; c.fillRect(b.x - a - 1, b.y - 1, a, 2); c.fillRect(b.x + 1, b.y - 1, a, 2); c.fillStyle = '#1d120d'; c.fillRect(b.x, b.y - 1, 1, 3);
        });
        ambiente.forEach(q => { c.globalAlpha = Math.min(.8, q.vida / 2); c.fillStyle = q.cor; c.fillRect(q.x, q.y, 2, 2); c.fillRect(q.x + 1, q.y - 4, 1, 4); c.fillRect(q.x + 1, q.y - 4, 2, 1); });
        c.globalAlpha = 1;
        nuvens.forEach(n => {
          n.x += dt * 6; if (n.x > MW * T + n.r) n.x = -n.r;
          c.fillStyle = 'rgba(20,30,60,.10)';
          c.beginPath(); c.ellipse(n.x, n.y, n.r, n.r * .55, 0, 0, 6.28); c.ellipse(n.x + n.r * .6, n.y + 6, n.r * .7, n.r * .4, 0, 0, 6.28); c.fill();
        });
      }
      // Ciclo de dia e noite + luzes à noite (somente na vila; dentro das salas não escurece)
      if (naVila && ciclo.alphaOverlay > 0.005) {
        c.fillStyle = ciclo.corOverlay;
        c.fillRect(Math.round(camX) - 2, Math.round(camY) - 2, VW + 4, VH + 4);
      }
      if (naVila && ciclo.forcaLuz > 0.05) {
        const fl = ciclo.forcaLuz;
        if (bonito) {
          c.save();
          c.globalCompositeOperation = 'lighter';
          POSTES.forEach(([px, py]) => {
            const lx = px * T + 8, ly = py * T - 8;
            if (lx < camX - 32 || lx > camX + VW + 32 || ly < camY - 32 || ly > camY + VH + 32) return;
            c.fillStyle = `rgba(255,205,100,${(0.14 * fl).toFixed(3)})`;
            c.beginPath(); c.arc(lx, ly, 28, 0, 6.28); c.fill();
            c.fillStyle = `rgba(255,228,145,${(0.24 * fl).toFixed(3)})`;
            c.beginPath(); c.arc(lx, ly, 14, 0, 6.28); c.fill();
            c.fillStyle = `rgba(255,248,200,${(0.45 * fl).toFixed(3)})`;
            c.beginPath(); c.arc(lx, ly, 5, 0, 6.28); c.fill();
          });
          JANELAS_VILA.forEach(j => {
            if (j.x < camX - 24 || j.x > camX + VW + 24 || j.y < camY - 24 || j.y > camY + VH + 24) return;
            c.fillStyle = `rgba(255,200,90,${(0.15 * fl).toFixed(3)})`;
            c.beginPath(); c.arc(j.x + 6, j.y + 5, 16, 0, 6.28); c.fill();
            c.fillStyle = `rgba(255,235,140,${(0.42 * fl).toFixed(3)})`;
            c.fillRect(j.x, j.y, 12, 10);
          });
          c.restore();
        } else {
          POSTES.forEach(([px, py]) => {
            const lx = px * T + 8, ly = py * T - 8;
            if (lx < camX - 20 || lx > camX + VW + 20 || ly < camY - 20 || ly > camY + VH + 20) return;
            c.fillStyle = `rgba(255,224,130,${(0.20 * fl).toFixed(3)})`;
            c.fillRect(lx - 13, ly - 10, 26, 24);
            c.fillStyle = `rgba(255,245,190,${(0.42 * fl).toFixed(3)})`;
            c.fillRect(lx - 4, ly - 3, 8, 7);
          });
          c.fillStyle = `rgba(255,230,130,${(0.42 * fl).toFixed(3)})`;
          JANELAS_VILA.forEach(j => {
            if (j.x < camX - 16 || j.x > camX + VW + 16 || j.y < camY - 16 || j.y > camY + VH + 16) return;
            c.fillRect(j.x, j.y, 12, 10);
          });
        }
        if (telaoVisivel && telaoCv) {
          desenharBrilhoTelaoNoite(c, telaoCv, fl, bonito);
        }
      }
      // Seta/indicador do tutorial apontando o destino
      const alvo = alvoTutorial();
      if (alvo) {
        const dx = alvo.x - p.x, dy = alvo.y - p.y;
        const dist = Math.hypot(dx, dy);
        const pulo = Math.sin(agora / 180) * 2.5;
        if (alvo.x >= camX - 10 && alvo.x <= camX + VW + 10 && alvo.y >= camY - 10 && alvo.y <= camY + VH + 10) {
          const ay = alvo.y - 26 + pulo;
          c.fillStyle = '#1d120d';
          c.beginPath(); c.moveTo(alvo.x, ay + 8); c.lineTo(alvo.x - 6, ay - 1); c.lineTo(alvo.x + 6, ay - 1); c.closePath(); c.fill();
          c.fillStyle = '#ffcc22';
          c.beginPath(); c.moveTo(alvo.x, ay + 6); c.lineTo(alvo.x - 4.5, ay); c.lineTo(alvo.x + 4.5, ay); c.closePath(); c.fill();
        }
        if (dist > 30) {
          const ang = Math.atan2(dy, dx);
          const raio = 22 + Math.sin(agora / 220) * 2;
          const sxA = p.x + Math.cos(ang) * raio;
          const syA = p.y - 10 + Math.sin(ang) * raio;
          c.save();
          c.translate(sxA, syA);
          c.rotate(ang);
          c.fillStyle = '#1d120d';
          c.beginPath(); c.moveTo(7, 0); c.lineTo(-4, -5); c.lineTo(-2, 0); c.lineTo(-4, 5); c.closePath(); c.fill();
          c.fillStyle = '#ffcc22';
          c.beginPath(); c.moveTo(5.5, 0); c.lineTo(-3, -3.5); c.lineTo(-1.5, 0); c.lineTo(-3, 3.5); c.closePath(); c.fill();
          c.restore();
        }
      }
      c.font = 'bold 8px sans-serif'; c.textAlign = 'center';
      textos.forEach(t => { c.globalAlpha = Math.min(1, t.vida * 2); c.fillStyle = '#1d120d'; c.fillText(t.txt, t.x + 1, t.y + 1); c.fillStyle = t.cor; c.fillText(t.txt, t.x, t.y); });
      c.globalAlpha = 1;
      c.restore();

      // Marcadores verdes na borda da tela para membros do grupo fora da câmera
      if (naVila && grupoMembros.length > 1) {
        grupoMembros.forEach(id => {
          if (id === meuId) return;
          const o = outros.get(id);
          if (!o || o.cena !== 'vila') return;
          const sxG = o.x - camX;
          const syG = o.y - camY;
          if (sxG >= 10 && sxG <= VW - 10 && syG >= 10 && syG <= VH - 10) return;
          const cxT = VW / 2, cyT = VH / 2;
          const dxG = sxG - cxT, dyG = syG - cyT;
          const ang = Math.atan2(dyG, dxG);
          const limX = VW / 2 - 14, limY = VH / 2 - 22;
          const esc = Math.max(Math.abs(dxG) / Math.max(1, limX), Math.abs(dyG) / Math.max(1, limY), 1);
          const bx = cxT + dxG / esc;
          const by = Math.max(32, Math.min(VH - 16, cyT + dyG / esc));
          c.save();
          c.translate(bx, by);
          c.rotate(ang);
          c.fillStyle = '#052e16';
          c.beginPath(); c.moveTo(7, 0); c.lineTo(-4, -5); c.lineTo(-2, 0); c.lineTo(-4, 5); c.closePath(); c.fill();
          c.fillStyle = '#4ade80';
          c.beginPath(); c.moveTo(5.5, 0); c.lineTo(-3, -3.5); c.lineTo(-1.5, 0); c.lineTo(-3, 3.5); c.closePath(); c.fill();
          c.restore();
          const nomeCurto = o.nome.split(' ')[0].slice(0, 8);
          c.font = 'bold 5.5px sans-serif';
          c.textAlign = 'center';
          const twG = c.measureText(nomeCurto).width + 6;
          const lyG = by > VH - 28 ? by - 11 : by + 11;
          c.fillStyle = 'rgba(5,46,22,0.88)';
          c.fillRect(bx - twG / 2, lyG - 5.5, twG, 7);
          c.fillStyle = '#86efac';
          c.fillText(nomeCurto, bx, lyG);
        });
      }

      c.drawImage(vinheta, 0, 0, VW, VH);

      acHud += dt;
      if (acHud > .15) {
        acHud = 0;
        if (conviteAtual && agora - conviteAtual.em > 25000) {
          conviteAtual = null;
          sincronizarGrupoUI();
        }
        atualizarHudAgora();
        setPorta(portaAtual); setNpc(npcAtual); setPertoTelao(pertoTelaoAtual); setOnline(1 + outros.size);
        const listaOnline: JogadorOnlineItem[] = [];
        outros.forEach((o, id) => {
          const localNome = o.cena === 'vila' ? obterRegiao(o.x, o.y).nome : (SALAS[o.cena]?.nome || 'Sala');
          listaOnline.push({
            id,
            nome: o.nome,
            cena: o.cena,
            localNome,
            hp: o.hp,
            hpMax: o.hpMax,
            classe: o.classe,
            noMeuGrupo: ehDoGrupo(id),
          });
        });
        setJogadoresOnline(listaOnline);
        const distBoss = naVila ? Math.hypot(p.x - ARENA_BOSS.x, p.y - ARENA_BOSS.y) : Infinity;
        if (naVila && distBoss <= RAIO_AREA_BOSS + 40) {
          const defB = obterBossDef(boss.bossIdx);
          setBossHud({
            visivel: true,
            vivo: !boss.morto,
            nome: defB.nome,
            icone: defB.icone,
            cor: defB.cor,
            hp: Math.max(0, Math.round(boss.hp)),
            hpMax: Math.max(1, Math.round(boss.hpMax)),
            fase: boss.fase,
            ataque: boss.ataque,
            jogadoresPerto: Math.max(1, jogadoresArena.length),
            respawn: Math.ceil(boss.respawn),
            souDono: souDonoBoss,
          });
        } else {
          setBossHud(null);
        }
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    const kd = (e: KeyboardEvent) => { teclas.current[normalizarTecla(e.key)] = true; };
    const ku = (e: KeyboardEvent) => { teclas.current[normalizarTecla(e.key)] = false; };
    const limparTeclas = () => { teclas.current = {}; };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', limparTeclas);
    return () => {
      try {
        if (grupoId && grupoMembros.length > 1) {
          const rest = grupoMembros.filter(m => m !== meuId);
          canal.send({ type: 'broadcast', event: 'pt', payload: { acao: 'sair', grupoId, de: meuId, deNome: meuNome, membros: rest.length > 1 ? rest : [] } });
        }
        canal.send({ type: 'broadcast', event: 'sai', payload: { id: meuId } });
      } catch { /* */ }
      supaOnline.removeChannel(canal);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', ajustar);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', limparTeclas);
      salvar();
      salvarPos();
      comandos.current = null;
      setMembrosGrupo([]);
      setConviteGrupo(null);
      setConvidadosRecentes([]);
      setJogadoresOnline([]);
      setBossHud(null);
    };
  }, [criando, salvo, retrato, qualidade]);

  const joyDown = (e: React.PointerEvent) => {
    if (joy.current.id !== -1 || modalAbertoRef.current) return;
    joy.current = { id: e.pointerId, ox: e.clientX, oy: e.clientY, dx: 0, dy: 0 };
    setJoyVis({ ox: e.clientX, oy: e.clientY, dx: 0, dy: 0 });
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const joyMove = (e: React.PointerEvent) => {
    if (e.pointerId !== joy.current.id) return;
    let dx = (e.clientX - joy.current.ox) / 45, dy = (e.clientY - joy.current.oy) / 45;
    const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    joy.current.dx = dx; joy.current.dy = dy;
    setJoyVis({ ox: joy.current.ox, oy: joy.current.oy, dx, dy });
  };
  const joyUp = (e: React.PointerEvent) => {
    if (e.pointerId !== joy.current.id) return;
    joy.current = { id: -1, ox: 0, oy: 0, dx: 0, dy: 0 }; setJoyVis(null);
  };
  const segurar = (k: 'atacar' | 'skill1' | 'skill2' | 'dash') => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); botoes.current[k] = true; },
    onPointerUp: () => { botoes.current[k] = false; },
    onPointerLeave: () => { botoes.current[k] = false; },
    onPointerCancel: () => { botoes.current[k] = false; },
  });
  const abrirQuiz = () => {
    const q = sortearPergunta(quizRecentes.current);
    quizRecentes.current = [...quizRecentes.current.slice(-14), q.id];
    setPerguntaQuiz(q);
    aplicarEventoMissao({ tipo: 'falou_npc', nome: MAESTRO_QUIZ.nome, salaId: 'vila' });
  };
  const responderQuiz = (acertou: boolean) => {
    if (acertou) comandos.current?.ganhar(15, 10);
    aplicarEventoMissao({ tipo: 'respondeu_quiz' });
  };
  const proximaPergunta = () => {
    const q = sortearPergunta(quizRecentes.current);
    quizRecentes.current = [...quizRecentes.current.slice(-14), q.id];
    setPerguntaQuiz(q);
  };
  const handleResgatar = (tipo: 'tutorial' | 'diaria' | 'bonus', id?: string) => {
    const res = resgatarRecompensa(missoesRef.current, tipo, id);
    if (!res) return;
    missoesRef.current = res.estado;
    setMissoes(res.estado);
    comandos.current?.ganhar(res.xp, res.coins);
    mostrarAviso(`🎁 Resgatado! +${res.xp} XP · +${res.coins} moedas`);
  };
  const handleConfirmarAtributos = (novos: Atributos, novosLivres: number) => {
    comandos.current?.aplicarAtributos(novos, novosLivres);
    mostrarAviso('📊 Atributos atualizados!');
  };
  const falarCom = (n: Npc) => {
    if (n.acao === 'quiz') { abrirQuiz(); return; }
    aplicarEventoMissao({ tipo: 'falou_npc', nome: n.nome, salaId: hud.cena });
    if (n.acao === 'magias' || n.acao === 'forja') {
      setAbaSalaMagias(n.acao);
      return;
    }
    if (n.acao === 'embreve' || !onAbrir) { mostrarAviso(n.fala); return; }
    comandos.current?.salvarPos();
    onAbrir(n.acao);
  };

  const raiz = 'fixed inset-0 z-[9999] bg-[#14100d] text-white select-none overflow-hidden';
  const estiloRaiz = { touchAction: 'none' as const, WebkitUserSelect: 'none' as const, fontFamily: "'DM Sans', Arial, sans-serif" };
  const seguro = { paddingLeft: 'max(12px, env(safe-area-inset-left))', paddingRight: 'max(12px, env(safe-area-inset-right))' };

  if (retrato) {
    return (
      <div className={raiz} style={estiloRaiz}>
        <div className="h-full flex flex-col items-center justify-center gap-5 p-8 text-center" style={{ background: 'radial-gradient(circle at 50% 40%, #2e7d32, #14100d 75%)' }}>
          <div className="text-7xl" style={{ animation: 'girarCel 1.8s ease-in-out infinite' }}>📱</div>
          <style>{'@keyframes girarCel{0%,20%{transform:rotate(0)}50%,80%{transform:rotate(-90deg)}100%{transform:rotate(0)}}'}</style>
          <h1 className="text-2xl font-black">Gire o celular</h1>
          <p className="text-white/80 max-w-xs">A Accord Land é jogada com o celular deitado. Se não girar, desative o bloqueio de rotação.</p>
          <button type="button" onClick={onSair} className="mt-2 h-12 px-6 rounded-2xl bg-white/15 font-bold">Voltar</button>
        </div>
      </div>
    );
  }

  if (criando) {
    const opc = (lista: string[], atual: string, set: (v: string) => void) => (
      <div className="flex flex-wrap gap-2">{lista.map(cor => (
        <button key={cor} type="button" onClick={() => set(cor)} className={`w-9 h-9 rounded-xl border-[3px] transition-transform ${atual === cor ? 'border-[#ffcc22] scale-110' : 'border-white/10'}`} style={{ background: cor }} aria-label={cor} />
      ))}</div>
    );
    const chip = (ativo: boolean) => `px-3 h-9 rounded-xl font-bold text-sm ${ativo ? 'bg-[#ff6b00]' : 'bg-white/10'}`;
    return (
      <div className={raiz} style={estiloRaiz}>
        <div className="h-full flex gap-4 py-3" style={{ ...seguro, paddingTop: 'max(12px, env(safe-area-inset-top))', paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          <div className="w-[38%] min-w-[180px] flex flex-col gap-3">
            <div className="flex-1 rounded-3xl flex items-center justify-center relative overflow-hidden" style={{ background: 'radial-gradient(circle at 50% 70%, #8bd36a, #2e7d32)' }}>
              <div className="absolute bottom-0 left-0 right-0 h-1/4 bg-black/10" />
              <BonecoPreview visual={visual} classe={hud.classe} armaId={hud.armaEquipada} />
            </div>
            <button type="button" onClick={() => {
              const atual = normalizarSalvo(lerJSON<Salvo>(CHAVE) || salvo, instrumento, kit);
              const nivel = atual?.nivel || 1;
              const attr = normalizarAtributos(nivel, atual?.atributos, atual?.pontosLivres);
              const prog = normalizarProgressoCombate(atual, instrumento, kit);
              const novo: Salvo = {
                nome: nomeJogador || atual?.nome || 'Músico',
                visual,
                nivel,
                xp: atual?.xp || 0,
                coins: atual?.coins || 0,
                atributos: attr.atributos,
                pontosLivres: attr.pontosLivres,
                classe: prog.classe,
                armaEquipada: prog.armaEquipada,
                armasDesbloqueadas: prog.armasDesbloqueadas,
                skillsDesbloqueadas: prog.skillsDesbloqueadas,
                skillsEquipadas: prog.skillsEquipadas,
                itensRaid: prog.itensRaid,
              };
              localStorage.setItem(CHAVE, JSON.stringify(novo));
              setSalvo(novo);
              setHud(h => ({
                ...h,
                classe: prog.classe,
                armaEquipada: prog.armaEquipada,
                armasDesbloqueadas: prog.armasDesbloqueadas,
                skillsDesbloqueadas: prog.skillsDesbloqueadas,
                skillsEquipadas: prog.skillsEquipadas,
                itensRaid: prog.itensRaid,
              }));
              setCriando(false);
            }} className="h-12 rounded-2xl bg-[#ff6b00] text-base font-black shadow-lg shrink-0">{salvo ? 'Salvar e voltar ▶' : 'Entrar na Accord Land ▶'}</button>
          </div>
          <div className="flex-1 min-w-0 overflow-y-auto pr-1">
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-xl font-black">Crie seu personagem</h1>
              <button type="button" onClick={onSair} className="w-9 h-9 rounded-full bg-white/10 text-lg shrink-0" aria-label="Sair">✕</button>
            </div>
            <div className="space-y-3 text-sm">
              <div><p className="font-bold mb-1.5 text-white/80">Pele</p>{opc(PELES, visual.pele, v => setVisual({ ...visual, pele: v }))}</div>
              <div><p className="font-bold mb-1.5 text-white/80">Cabelo</p>
                <div className="flex flex-wrap gap-2">{NOMES_CABELO.map((n, i) => <button key={n} type="button" onClick={() => setVisual({ ...visual, cabelo: i })} className={chip(visual.cabelo === i)}>{n}</button>)}</div>
              </div>
              <div><p className="font-bold mb-1.5 text-white/80">Cor do cabelo</p>{opc(CORES_CABELO, visual.corCabelo, v => setVisual({ ...visual, corCabelo: v }))}</div>
              <div><p className="font-bold mb-1.5 text-white/80">Olhos</p>
                <div className="flex gap-2">{['Abertos', 'Fechadinhos'].map((n, i) => <button key={n} type="button" onClick={() => setVisual({ ...visual, olhos: i })} className={chip(visual.olhos === i)}>{n}</button>)}</div>
              </div>
              <div><p className="font-bold mb-1.5 text-white/80">Camisa</p>{opc(CORES_ROUPA, visual.camisa, v => setVisual({ ...visual, camisa: v }))}</div>
              <div><p className="font-bold mb-1.5 text-white/80">Calça</p>{opc(CORES_ROUPA, visual.calca, v => setVisual({ ...visual, calca: v }))}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const xpMax = xpParaNivel(hud.nivel);
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.hpMax)) * 100));
  const naVila = hud.cena === 'vila';
  const pendentesMissoes = contarResgatesPendentes(missoes);
  const passoAtivo = passoTutorialAtual(missoes);
  const classeInfo = hud.classe ? CLASSES_INFO[hud.classe] : null;
  const armaEquipadaDef = obterArma(hud.armaEquipada, hud.classe);
  const skillsEquipadasDef = obterSkillsEquipadasDef(hud.classe, hud.skillsEquipadas, kit);
  const modalAberto = abrirMissoes || perguntaQuiz !== null || abrirAtributos || abrirRanking || abaSalaMagias !== null || abrirGrupo || precisaEscolherClasse;

  return (
    <div className={raiz} style={estiloRaiz}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ imageRendering: 'pixelated' }} />
      <div className="absolute left-0 bottom-0 w-1/2 h-3/4" onPointerDown={joyDown} onPointerMove={joyMove} onPointerUp={joyUp} onPointerCancel={joyUp} />
      {joyVis ? (
        <div className="absolute pointer-events-none" style={{ left: joyVis.ox - 55, top: joyVis.oy - 55 }}>
          <div className="w-[110px] h-[110px] rounded-full bg-black/25 border-[3px] border-white/40" />
          <div className="absolute w-12 h-12 rounded-full bg-white/80 border-[3px] border-white shadow" style={{ left: 31 + joyVis.dx * 36, top: 31 + joyVis.dy * 36 }} />
        </div>
      ) : (
        <div className="absolute pointer-events-none bottom-6 w-[110px] h-[110px] rounded-full bg-black/20 border-[3px] border-white/25 flex items-center justify-center" style={{ left: 'max(28px, env(safe-area-inset-left))' }}>
          <div className="w-12 h-12 rounded-full bg-white/45" />
        </div>
      )}

      {/* HUD superior */}
      <div className="absolute left-0 right-0 top-0 flex items-start justify-between gap-1.5 pt-2.5 pointer-events-none" style={seguro}>
        <div className="flex flex-col items-start gap-1">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1.5 bg-[#1d120d]/85 rounded-2xl p-1.5 pr-2.5 border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#ffe066] to-[#ffb300] text-[#3b2400] font-black flex flex-col items-center justify-center leading-none shadow-inner">
                <span className="text-[7px]">NÍVEL</span>
                <span className="text-sm">{hud.nivel}</span>
              </div>
              <div className="w-24 sm:w-28 space-y-1">
                <div className="flex items-center gap-1">
                  <span className="text-[9px] w-3.5">❤️</span>
                  <div className="flex-1 h-2.5 rounded-full bg-black/45 overflow-hidden relative">
                    <div className="h-full bg-gradient-to-r from-[#ff5252] to-[#ff8a80]" style={{ width: `${hpPct}%` }} />
                    <span className="absolute inset-0 text-[7px] font-black flex items-center justify-center text-white drop-shadow">
                      {hud.hp}/{hud.hpMax}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[9px] w-3.5">⭐</span>
                  <div className="flex-1 h-2 rounded-full bg-black/45 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#42a5f5] to-[#80d8ff]" style={{ width: `${Math.min(100, (hud.xp / xpMax) * 100)}%` }} />
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-[#1d120d]/85 border border-white/10 rounded-2xl px-2 h-9 flex items-center gap-1 text-[11px] font-black">
              <span>{hud.ehNoite ? '🌙' : '☀️'}</span>
              <span className="tabular-nums">{hud.horaTxt}</span>
            </div>
            <div
              className={`rounded-2xl px-2 h-9 flex items-center gap-1 text-[11px] font-black border ${
                hud.zonaSegura
                  ? 'bg-[#12261c]/85 border-emerald-400/50 text-emerald-300'
                  : 'bg-[#361114]/90 border-rose-500/70 text-rose-300'
              }`}
            >
              <span>{hud.zonaSegura ? '🛡️ Zona segura' : '⚔️ PVP'}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {naVila && (
              <div
                className="flex items-center gap-1 px-2 py-0.5 rounded-xl bg-[#1d120d]/90 border text-[10px] font-black"
                style={{ borderColor: `${hud.regiaoCor}70`, color: hud.regiaoCor }}
              >
                <span>{hud.regiaoIcone}</span>
                <span>{hud.regiaoNome}</span>
              </div>
            )}
            {classeInfo && (
              <div
                className="flex items-center gap-1 px-2 py-0.5 rounded-xl bg-[#1d120d]/90 border text-[10px] font-black"
                style={{ borderColor: `${classeInfo.cor}80`, color: classeInfo.cor }}
              >
                <span>{classeInfo.icone}</span>
                <span>{classeInfo.nome}</span>
                {armaEquipadaDef && (
                  <>
                    <span className="text-white/35">·</span>
                    <span className="text-white/90 font-bold">{armaEquipadaDef.nome}</span>
                  </>
                )}
              </div>
            )}
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-xl bg-[#1d120d]/85 border border-white/15 text-[10px] font-bold text-white/90">
              <span>{kit.icone}</span>
              <span>{kit.nome}</span>
              <span className="text-white/40">·</span>
              <span className="text-[#ffe066]">{skillsEquipadasDef[0].nomeCurto}</span>
              <span className="text-white/40">/</span>
              <span className="text-[#ffe066]">{skillsEquipadasDef[1].nomeCurto}</span>
            </div>
            {hud.buffVel > 0 && (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-xl bg-teal-950/90 border border-teal-400/60 text-[10px] font-black text-teal-200">
                <span>🌺</span>
                <span>Vel+ {hud.buffVel.toFixed(1)}s</span>
              </div>
            )}
            {passoAtivo && (
              <button
                type="button"
                onClick={() => setAbrirMissoes(true)}
                className="pointer-events-auto flex items-center gap-1 px-2 py-0.5 rounded-xl bg-[#1d120d]/85 border border-[#ffcc22]/60 text-[10px] font-bold text-[#ffe066] shadow"
              >
                <span>🎯</span>
                <span>{passoAtivo.curto}</span>
                {passoAtivo.meta > 1 && <span className="text-white/80">({missoes.tutorial[passoAtivo.id].prog}/{passoAtivo.meta})</span>}
              </button>
            )}
          </div>
        </div>

        {!naVila && <div className="bg-[#1d120d]/85 border border-white/10 rounded-2xl px-3 h-9 flex items-center font-black text-xs sm:text-sm shrink-0">{SALAS[hud.cena]?.nome}</div>}

        <div className="flex items-center gap-1 sm:gap-1.5">
          <div className="h-9 px-2 rounded-2xl bg-[#1d120d]/85 border border-[#7CFC9A]/40 text-[11px] font-black flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#7CFC9A]" />
            <span>{online}</span>
            <span className="hidden md:inline">online</span>
          </div>
          <button
            type="button"
            onClick={() => setAbrirGrupo(true)}
            className={`pointer-events-auto relative h-9 px-2 sm:px-2.5 rounded-2xl bg-[#1d120d]/85 border text-[11px] font-black flex items-center gap-1 ${
              membrosGrupo.length > 1 ? 'border-emerald-400/70 text-emerald-300' : 'border-emerald-400/40 text-white'
            }`}
            aria-label="Grupo"
          >
            <span>👥</span>
            <span className="hidden sm:inline">Grupo</span>
            {membrosGrupo.length > 1 && (
              <span className="text-[10px] text-emerald-300 font-black">
                {membrosGrupo.length}/{MAX_MEMBROS_GRUPO}
              </span>
            )}
            {conviteGrupo && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 border border-white text-[#052e16] text-[10px] font-black flex items-center justify-center">
                !
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setAbrirAtributos(true)}
            className="pointer-events-auto relative h-9 px-2 sm:px-2.5 rounded-2xl bg-[#1d120d]/85 border border-[#38bdf8]/50 text-[11px] font-black flex items-center gap-1"
            aria-label="Atributos"
          >
            <span>📊</span>
            <span className="hidden sm:inline">Atributos</span>
            {hud.pontosLivres > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff6b00] border border-[#ffcc22] text-[10px] font-black flex items-center justify-center">
                {hud.pontosLivres}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setAbrirMissoes(true)}
            className="pointer-events-auto relative h-9 px-2 sm:px-2.5 rounded-2xl bg-[#1d120d]/85 border border-[#ffcc22]/50 text-[11px] font-black flex items-center gap-1"
            aria-label="Missões"
          >
            <span>📜</span>
            <span className="hidden sm:inline">Missões</span>
            {pendentesMissoes > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff6b00] border border-[#ffcc22] text-[10px] font-black flex items-center justify-center">
                {pendentesMissoes}
              </span>
            )}
          </button>
          <button type="button" onClick={() => { const q: Qualidade = qualidade === 'leve' ? 'bonito' : 'leve'; localStorage.setItem(CHAVE_QUAL, q); setQualidade(q); mostrarAviso(q === 'bonito' ? 'Gráficos: Bonito ✨' : 'Gráficos: Leve ⚡'); }} className="pointer-events-auto h-9 px-2 rounded-2xl bg-[#1d120d]/85 border border-white/10 text-[11px] font-bold">{qualidade === 'bonito' ? '✨' : '⚡'}<span className="hidden md:inline ml-1">{qualidade === 'bonito' ? 'Bonito' : 'Leve'}</span></button>
          <button type="button" onClick={() => setCriando(true)} className="pointer-events-auto h-9 px-2 rounded-2xl bg-[#1d120d]/85 border border-white/10 text-xs font-bold" aria-label="Visual">👕</button>
          <div className="bg-[#1d120d]/85 border border-white/10 rounded-2xl px-2 h-9 flex items-center gap-1 font-black text-xs"><span className="w-3.5 h-3.5 rounded-full bg-gradient-to-b from-[#ffe066] to-[#ffa000] border border-[#7a5200]" />{hud.coins}</div>
          <button type="button" onClick={onSair} className="pointer-events-auto w-9 h-9 rounded-2xl bg-[#1d120d]/85 border border-white/10 text-base" aria-label="Sair">✕</button>
        </div>
      </div>

      {/* Barra de vida grande do Boss no topo quando perto da arena */}
      {naVila && bossHud?.visivel && !modalAberto && (
        <div className="absolute left-1/2 -translate-x-1/2 top-12 sm:top-14 z-20 w-[min(420px,78vw)] pointer-events-none">
          {bossHud.vivo ? (
            <div className="bg-[#180d22]/92 border-2 border-purple-400/70 rounded-2xl px-3 py-1.5 shadow-2xl">
              <div className="flex items-center justify-between gap-2 text-[11px] font-black mb-1">
                <div className="flex items-center gap-1.5 truncate">
                  <span>{bossHud.icone}</span>
                  <span className="text-amber-200 truncate">{bossHud.nome}</span>
                  {bossHud.fase === 2 && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-600 text-[9px] text-white font-black">
                      FASE 2
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-purple-200 shrink-0">
                  ⚔️ {bossHud.jogadoresPerto} na arena
                </span>
              </div>
              <div className="h-4 rounded-full bg-black/65 border border-white/15 overflow-hidden relative">
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${Math.max(0, Math.min(100, (bossHud.hp / Math.max(1, bossHud.hpMax)) * 100))}%`,
                    background: bossHud.fase === 2
                      ? 'linear-gradient(to right, #dc2626, #f97316)'
                      : `linear-gradient(to right, ${bossHud.cor}, #ec4899)`,
                  }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white drop-shadow tabular-nums">
                  {bossHud.hp} / {bossHud.hpMax} HP
                </span>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-fit px-3.5 py-1.5 rounded-2xl bg-[#180d22]/90 border border-purple-400/50 text-xs font-black text-purple-200 shadow-lg text-center">
              ⏳ Próximo boss ({bossHud.nome}) em {formatarTempoRespawn(bossHud.respawn)}
            </div>
          )}
        </div>
      )}

      {/* Banner rápido de convite de Grupo */}
      {conviteGrupo && !abrirGrupo && !modalAberto && (
        <div className="absolute left-1/2 -translate-x-1/2 bottom-4 z-30 px-3.5 py-2 rounded-2xl bg-[#0b2919]/95 border-2 border-emerald-400 shadow-2xl flex items-center gap-2.5">
          <span className="text-xs font-bold text-emerald-100">
            📩 <b className="text-emerald-300">{conviteGrupo.deNome}</b> convidou para Grupo
          </span>
          <button
            type="button"
            onClick={() => comandos.current?.aceitarConvite()}
            className="px-2.5 h-7 rounded-xl bg-emerald-400 text-[#052e16] font-black text-xs"
          >
            Aceitar
          </button>
          <button
            type="button"
            onClick={() => comandos.current?.recusarConvite()}
            className="px-2 h-7 rounded-xl bg-white/15 text-white font-bold text-xs"
          >
            Recusar
          </button>
        </div>
      )}

      {porta && naVila && !modalAberto && (
        <button type="button" onClick={() => comandos.current?.entrar(porta)} className="absolute left-1/2 -translate-x-1/2 top-16 px-5 h-11 rounded-2xl bg-[#ff6b00] border-2 border-[#ffcc22] font-black shadow-lg flex items-center gap-2">
          <span>{porta.icone}</span> Entrar: {porta.nome}
        </button>
      )}
      {npc && !modalAberto && (
        <div className="absolute left-1/2 -translate-x-1/2 top-16 flex flex-col items-center gap-2 max-w-[70%]">
          <div className="px-4 py-2 rounded-2xl bg-white text-[#1d120d] font-bold text-sm shadow-lg text-center"><b>{npc.nome}:</b> {npc.fala}</div>
          <button type="button" onClick={() => falarCom(npc)} className="px-5 h-11 rounded-2xl bg-[#ff6b00] border-2 border-[#ffcc22] font-black shadow-lg">
            {npc.acao === 'quiz' ? '🎼' : npc.acao === 'magias' ? '🔮' : npc.acao === 'forja' ? '⚒️' : '🎮'} {npc.rotulo}
          </button>
        </div>
      )}
      {pertoTelao && naVila && !modalAberto && !porta && !npc && (
        <button
          type="button"
          onClick={() => setAbrirRanking(true)}
          className="absolute left-1/2 -translate-x-1/2 top-16 px-5 h-11 rounded-2xl bg-[#ff6b00] border-2 border-[#ffcc22] font-black shadow-lg flex items-center gap-2"
        >
          🏆 Ver ranking completo
        </button>
      )}
      {!naVila && !npc && <div className="absolute left-1/2 -translate-x-1/2 bottom-4 px-3 py-1.5 rounded-xl bg-black/50 text-xs font-bold pointer-events-none">Fale com os personagens · saia pela porta de baixo</div>}
      {toastMissao && (
        <button
          type="button"
          onClick={() => setAbrirMissoes(true)}
          className="absolute left-1/2 -translate-x-1/2 top-14 z-30 px-4 py-2 rounded-2xl bg-[#2a1b12]/95 border-2 border-[#ffcc22] text-[#ffe066] font-black text-xs sm:text-sm shadow-xl text-center max-w-[80%]"
        >
          {toastMissao} <span className="text-white/80 font-bold ml-1">(toque para resgatar)</span>
        </button>
      )}
      {aviso && <div className="absolute left-1/2 -translate-x-1/2 top-32 z-30 px-4 py-2.5 rounded-2xl bg-black/85 border border-white/15 font-bold text-sm text-center max-w-[75%] pointer-events-none">{aviso}</div>}

      {/* Botões de ação (Atacar, Dash e 2 Skills do instrumento) */}
      {naVila && (
        <div className="absolute bottom-3.5" style={{ right: 'max(14px, env(safe-area-inset-right))' }}>
          <div className="relative w-[166px] h-[154px]">
            <button
              type="button"
              {...segurar('atacar')}
              className="absolute right-0 bottom-0 w-[82px] h-[82px] rounded-full bg-gradient-to-b from-[#ff8a3d] to-[#e65100] border-4 border-white/50 font-black text-xs shadow-[0_5px_0_#8a3000] active:translate-y-1 active:shadow-none flex flex-col items-center justify-center gap-0.5"
            >
              <span className="text-2xl leading-none">{classeInfo?.icone || '⚔️'}</span>
              <span>Atacar</span>
            </button>

            <button
              type="button"
              {...segurar('dash')}
              className="absolute right-1 bottom-[92px] w-[56px] h-[56px] rounded-full bg-gradient-to-b from-[#7dd3fc] to-[#0284c7] text-[#082f49] border-[3px] border-white/60 font-black text-[10px] shadow-[0_4px_0_#075985] active:translate-y-1 active:shadow-none overflow-hidden flex flex-col items-center justify-center"
            >
              <span className="text-base leading-none">💨</span>
              <span className="leading-tight">Dash</span>
              {hud.cdDash > 0 && (
                <span className="absolute inset-0 bg-black/60 text-white flex items-center justify-center text-xs font-black">
                  {hud.cdDash.toFixed(1)}
                </span>
              )}
            </button>

            <button
              type="button"
              {...segurar('skill1')}
              style={{
                background: `linear-gradient(to bottom, ${skillsEquipadasDef[0].corClaro}, ${skillsEquipadasDef[0].cor})`,
                boxShadow: `0 4px 0 ${skillsEquipadasDef[0].corEscura}`,
                color: skillsEquipadasDef[0].textoEscuro ? '#2b1a00' : '#ffffff',
              }}
              className="absolute right-[92px] bottom-0.5 w-[64px] h-[64px] rounded-full border-[3px] border-white/55 font-black text-[9px] active:translate-y-1 active:shadow-none overflow-hidden flex flex-col items-center justify-center px-1 text-center leading-tight"
            >
              <span className="text-lg leading-none">{skillsEquipadasDef[0].icone}</span>
              <span className="truncate max-w-[54px]">{skillsEquipadasDef[0].nomeCurto}</span>
              {hud.cd1 > 0 && (
                <span className="absolute inset-0 bg-black/60 text-white flex items-center justify-center text-sm font-black">
                  {hud.cd1.toFixed(1)}
                </span>
              )}
            </button>

            <button
              type="button"
              {...segurar('skill2')}
              style={{
                background: `linear-gradient(to bottom, ${skillsEquipadasDef[1].corClaro}, ${skillsEquipadasDef[1].cor})`,
                boxShadow: `0 4px 0 ${skillsEquipadasDef[1].corEscura}`,
                color: skillsEquipadasDef[1].textoEscuro ? '#2b1a00' : '#ffffff',
              }}
              className="absolute right-[74px] bottom-[76px] w-[64px] h-[64px] rounded-full border-[3px] border-white/55 font-black text-[9px] active:translate-y-1 active:shadow-none overflow-hidden flex flex-col items-center justify-center px-1 text-center leading-tight"
            >
              <span className="text-lg leading-none">{skillsEquipadasDef[1].icone}</span>
              <span className="truncate max-w-[54px]">{skillsEquipadasDef[1].nomeCurto}</span>
              {hud.cd2 > 0 && (
                <span className="absolute inset-0 bg-black/60 text-white flex items-center justify-center text-sm font-black">
                  {Math.ceil(hud.cd2)}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {abrirAtributos && (
        <PainelAtributos
          nivel={hud.nivel}
          atributos={hud.atributos}
          pontosLivres={hud.pontosLivres}
          kit={kit}
          classeInfo={classeInfo}
          arma={armaEquipadaDef}
          skillsEquipadas={skillsEquipadasDef}
          onConfirmar={handleConfirmarAtributos}
          onFechar={() => setAbrirAtributos(false)}
        />
      )}
      {abrirMissoes && (
        <PainelMissoes
          missoes={missoes}
          onResgatar={handleResgatar}
          onFechar={() => setAbrirMissoes(false)}
        />
      )}
      {perguntaQuiz && (
        <ModalQuiz
          key={perguntaQuiz.id}
          pergunta={perguntaQuiz}
          onResponder={responderQuiz}
          onProxima={proximaPergunta}
          onFechar={() => setPerguntaQuiz(null)}
        />
      )}
      {abrirRanking && (
        <ModalRanking
          ranking={ranking}
          carregando={carregandoRanking}
          nomeJogador={nomeJogador}
          onAtualizar={() => { void atualizarRanking(); }}
          onFechar={() => setAbrirRanking(false)}
        />
      )}
      {abaSalaMagias && hud.classe && (
        <ModalSalaMagias
          abaInicial={abaSalaMagias}
          classe={hud.classe}
          kit={kit}
          nivel={hud.nivel}
          moedas={hud.coins}
          itensRaid={hud.itensRaid}
          armasDesbloqueadas={hud.armasDesbloqueadas}
          armaEquipada={hud.armaEquipada || armaEquipadaDef?.id || ''}
          skillsDesbloqueadas={hud.skillsDesbloqueadas}
          skillsEquipadas={[skillsEquipadasDef[0].id, skillsEquipadasDef[1].id]}
          onDesbloquearSkill={sk => comandos.current?.desbloquearSkill(sk)}
          onEquiparSkill={(id, slot) => comandos.current?.equiparSkill(id, slot)}
          onDesbloquearArma={arma => comandos.current?.desbloquearArma(arma)}
          onEquiparArma={id => comandos.current?.equiparArma(id)}
          onFechar={() => setAbaSalaMagias(null)}
        />
      )}
      {abrirGrupo && (
        <ModalGrupo
          meuId={meuIdHud}
          meuNome={salvo?.nome || nomeJogador || 'Músico'}
          minhaClasse={hud.classe}
          meuLocal={hud.regiaoNome}
          meuHp={hud.hp}
          meuHpMax={hud.hpMax}
          membrosGrupo={membrosGrupo}
          jogadoresOnline={jogadoresOnline}
          conviteRecebido={conviteGrupo}
          convidadosRecentes={convidadosRecentes}
          onConvidar={id => comandos.current?.convidarGrupo(id)}
          onAceitarConvite={() => comandos.current?.aceitarConvite()}
          onRecusarConvite={() => comandos.current?.recusarConvite()}
          onSairGrupo={() => comandos.current?.sairGrupo()}
          onFechar={() => setAbrirGrupo(false)}
        />
      )}
      {precisaEscolherClasse && (
        <ModalEscolhaClasse
          onEscolher={cl => comandos.current?.definirClasse(cl)}
        />
      )}
    </div>
  );
}

function BonecoPreview({ visual, classe, armaId }: { visual: Visual; classe?: ClasseId; armaId?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const c = cv.getContext('2d')!; c.imageSmoothingEnabled = false;
    let raf = 0;
    const tick = (t: number) => {
      c.clearRect(0, 0, cv.width, cv.height);
      desenharBoneco(c, visual, 40, 72, 0, t / 170, 2.6);
      desenharArmaNaMao(c, classe, armaId, 40, 72, 0, t / 170, false, 2.6);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visual, classe, armaId]);
  return <canvas ref={ref} width={80} height={84} className="w-36 h-36" style={{ imageRendering: 'pixelated' }} />;
}
