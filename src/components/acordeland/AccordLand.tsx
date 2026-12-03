import { useEffect, useRef, useState } from 'react';
import { T, MW, MH, PREDIOS, SALAS, POSTES, MAESTRO_QUIZ, portaDe, janelasDe, desenharBoneco, montarVila, montarSala, type Visual, type Predio, type Npc } from './desenho';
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
import { obterKitInstrumento, type KitInstrumento, type SkillDef } from './instrumentos';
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
  estilo: 'nota' | 'raio' | 'bolinha' | 'tecla';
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
  tipo: 'distorcao' | 'vibrato';
  segueJogador?: boolean;
};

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

function normalizarSalvo(raw: Salvo | null): Salvo | null {
  if (!raw) return null;
  const nivel = Math.max(1, Math.floor(raw.nivel || 1));
  const { atributos, pontosLivres } = normalizarAtributos(nivel, raw.atributos, raw.pontosLivres);
  return {
    ...raw,
    nivel,
    xp: Math.max(0, raw.xp || 0),
    coins: Math.max(0, raw.coins || 0),
    atributos,
    pontosLivres,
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

  const [salvo, setSalvo] = useState<Salvo | null>(() => normalizarSalvo(lerJSON<Salvo>(CHAVE)));
  const [criando, setCriando] = useState<boolean>(() => !lerJSON<Salvo>(CHAVE));
  const [visual, setVisual] = useState<Visual>(() => lerJSON<Salvo>(CHAVE)?.visual || visualPadrao());
  const [qualidade, setQualidade] = useState<Qualidade>(qualidadeInicial);
  const [online, setOnline] = useState(1);
  const [hud, setHud] = useState<HudEstado>(() => {
    const s = normalizarSalvo(lerJSON<Salvo>(CHAVE));
    const nivel = s?.nivel || 1;
    const atributos = s?.atributos || { ...ATRIBUTOS_BASE };
    const st = calcularStatus(nivel, atributos);
    return {
      nivel,
      xp: s?.xp || 0,
      coins: s?.coins || 0,
      hp: st.hpMax,
      hpMax: st.hpMax,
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
    };
  });
  const [porta, setPorta] = useState<Predio | null>(null);
  const [npc, setNpc] = useState<Npc | null>(null);
  const [pertoTelao, setPertoTelao] = useState(false);
  const [ranking, setRanking] = useState<AlunoRanking[]>([]);
  const [carregandoRanking, setCarregandoRanking] = useState(true);
  const [abrirRanking, setAbrirRanking] = useState(false);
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
  } | null>(null);
  const missoesRef = useRef<EstadoMissoes>(missoes);
  missoesRef.current = missoes;
  const modalAbertoRef = useRef(false);
  modalAbertoRef.current = abrirMissoes || perguntaQuiz !== null || abrirAtributos || abrirRanking;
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

    const salvoAtual = normalizarSalvo(lerJSON<Salvo>(CHAVE) || salvo) || salvo;
    const attrInit = normalizarAtributos(salvoAtual.nivel, salvoAtual.atributos, salvoAtual.pontosLivres);
    const est = {
      nivel: salvoAtual.nivel,
      xp: salvoAtual.xp,
      coins: salvoAtual.coins,
      atributos: attrInit.atributos,
      pontosLivres: attrInit.pontosLivres,
    };
    const meuNome = salvo.nome || 'Músico';
    const statusInit = calcularStatus(est.nivel, est.atributos);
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
    const novoMonstro = (ehNoite = false): Monstro => {
      let x = 0, y = 0, tent = 0;
      do { x = (2 + Math.random() * (MW - 4)) * T; y = (2 + Math.random() * (MH - 4)) * T; tent++; }
      while (tent < 50 && (vila.solido[Math.floor(y / T) * MW + Math.floor(x / T)] || Math.hypot(x - p.x, y - p.y) < 140 || Math.hypot(x - PRACA.x, y - PRACA.y) < 150));
      const baseMax = 20 + est.nivel * 6;
      const max = ehNoite ? Math.round(baseMax * 1.25) : baseMax;
      return { x, y, hp: max, max, vx: 0, vy: 0, t: 0, cor: Math.floor(Math.random() * MONSTROS.length), hit: 0, morto: 0, fase: Math.random() * 6, lento: 0, atordoado: 0 };
    };
    const novaPosNota = (): { x: number; y: number } => {
      let x = PRACA.x, y = PRACA.y + 80, tent = 0;
      do { x = (4 + Math.random() * (MW - 8)) * T; y = (4 + Math.random() * (MH - 8)) * T; tent++; }
      while (tent < 60 && (vila.solido[Math.floor(y / T) * MW + Math.floor(x / T)] || Math.hypot(x - p.x, y - p.y) < 90 || Math.hypot(x - PRACA.x, y - PRACA.y) < 60));
      return { x, y };
    };
    const notas: NotaColetavel[] = Array.from({ length: 10 }, (_, i) => {
      if (i === 0) return { x: 33 * T + 8, y: 29.5 * T, respawn: 0, fase: i * 0.7 };
      if (i === 1) return { x: 56 * T + 8, y: 29.5 * T, respawn: 0, fase: i * 0.7 };
      if (i === 2) return { x: 44.5 * T, y: 40 * T, respawn: 0, fase: i * 0.7 };
      const pos = novaPosNota();
      return { x: pos.x, y: pos.y, respawn: 0, fase: i * 0.7 };
    });
    const cicloInit = obterCicloDiaNoite();
    const monstros: Monstro[] = Array.from({ length: 16 }, () => novoMonstro(cicloInit.ehNoite));
    const tiros: Tiro[] = [];
    const zonas: ZonaDano[] = [];
    const rajadas: Rajada[] = [];
    const efeitos: EfeitoVisual[] = [];
    const rastros: RastroDash[] = [];
    const textos: Texto[] = [];
    const parts: Particula[] = [];
    const ambiente: Particula[] = [];
    const nuvens = bonito ? Array.from({ length: 4 }, () => ({ x: Math.random() * MW * T, y: Math.random() * MH * T, r: 40 + Math.random() * 40 })) : [];
    const borboletas = bonito ? Array.from({ length: 8 }, () => ({ x: Math.random() * MW * T, y: Math.random() * MH * T, f: Math.random() * 6, cor: ['#fff176', '#f8bbd0', '#b3e5fc', '#ffffff'][Math.floor(Math.random() * 4)] })) : [];
    const MAX_PARTS = bonito ? 140 : 50;
    const MAX_EFEITOS = bonito ? 32 : 20;

    const salvar = () => localStorage.setItem(CHAVE, JSON.stringify({
      ...salvo,
      nivel: est.nivel,
      xp: est.xp,
      coins: est.coins,
      atributos: est.atributos,
      pontosLivres: est.pontosLivres,
    }));
    const salvarPos = () => localStorage.setItem(CHAVE_POS, JSON.stringify({ cena: cena.id, x: p.x, y: p.y }));
    // garante persistência imediata de pontos retroativos para jogadores antigos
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
      const st = calcularStatus(est.nivel, est.atributos);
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
      });
    };

    const ganhar = (xp: number, coins: number, x: number, y: number) => {
      est.xp += xp; est.coins += coins;
      acumularXpVila(xp);
      textos.push({ x, y: y - 20, txt: `+${xp} XP  +${coins}`, cor: '#ffe066', vida: 1 });
      while (est.xp >= xpParaNivel(est.nivel)) {
        est.xp -= xpParaNivel(est.nivel);
        est.nivel++;
        est.pontosLivres += PONTOS_POR_NIVEL;
        const stNovo = calcularStatus(est.nivel, est.atributos);
        p.hp = stNovo.hpMax;
        textos.push({ x: p.x, y: p.y - 36, txt: `NÍVEL ${est.nivel}! +3 PTS`, cor: '#fff', vida: 1.9 });
        estourar(p.x, p.y - 12, '#ffcc22', 20);
      }
      salvar();
    };

    // ===== ONLINE + PVP (Supabase Realtime broadcast, canal 'accordland-vila') =====
    const meuId = Math.random().toString(36).slice(2, 10);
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
    };
    const outros = new Map<string, Outro>();
    let ultimoAtacante: { id: string; nome: string; em: number } | null = null;
    const canal = supaOnline.channel('accordland-vila', { config: { broadcast: { self: false } } });

    let ultimoEnvio = 0, ultimaPos = '';
    const enviar = (agora: number, forcar = false) => {
      const st = calcularStatus(est.nivel, est.atributos);
      const hpInt = Math.max(0, Math.round(p.hp));
      const hpMaxInt = Math.round(st.hpMax);
      const chave = `${cena.id}|${Math.round(p.x)}|${Math.round(p.y)}|${p.dir}|${hpInt}|${hpMaxInt}`;
      if (!forcar && (agora - ultimoEnvio < 110 || (chave === ultimaPos && agora - ultimoEnvio < 2000))) return;
      ultimoEnvio = agora;
      const mudou = chave !== ultimaPos;
      ultimaPos = chave;
      canal.send({
        type: 'broadcast',
        event: 'pos',
        payload: {
          id: meuId,
          nome: meuNome,
          visual: salvo.visual,
          cena: cena.id,
          x: Math.round(p.x),
          y: Math.round(p.y),
          dir: p.dir,
          mov: mudou,
          hp: hpInt,
          hpMax: hpMaxInt,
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

    const enviarHit = (alvoId: string, o: Outro, dano: number, crit: boolean, empurrao = 14, origemX = p.x, origemY = p.y) => {
      if (cena.id !== 'vila' || o.cena !== 'vila') return;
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

    canal
      .on('broadcast', { event: 'pos' }, ({ payload }: { payload: any }) => {
        if (!payload?.id || payload.id === meuId) return;
        const hpVal = typeof payload.hp === 'number' && Number.isFinite(payload.hp) ? payload.hp : 100;
        const hpMaxVal = typeof payload.hpMax === 'number' && Number.isFinite(payload.hpMax) && payload.hpMax > 0 ? payload.hpMax : 100;
        const o = outros.get(payload.id);
        if (o) {
          Object.assign(o, {
            nome: payload.nome,
            visual: payload.visual,
            cena: payload.cena,
            tx: payload.x,
            ty: payload.y,
            dir: payload.dir,
            mov: payload.mov,
            hp: hpVal,
            hpMax: hpMaxVal,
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
            visto: performance.now(),
          });
        }
      })
      .on('broadcast', { event: 'sai' }, ({ payload }: { payload: any }) => {
        outros.delete(payload?.id);
      })
      .on('broadcast', { event: 'hit' }, ({ payload }: { payload: any }) => {
        if (!payload || payload.alvo !== meuId) return;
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
      .subscribe();

    const desenharOutros = (ents: { y: number; d: () => void }[], agora: number, dt: number) => {
      outros.forEach((o, id) => {
        if (agora - o.visto > 6000) { outros.delete(id); return; }
        o.x += (o.tx - o.x) * Math.min(1, dt * 10); o.y += (o.ty - o.y) * Math.min(1, dt * 10);
        const andando = Math.hypot(o.tx - o.x, o.ty - o.y) > .5;
        if (andando) o.passo += dt * 12;
        if (o.cena !== cena.id) return;
        ents.push({ y: o.y, d: () => {
          desenharBoneco(c, o.visual, o.x, o.y, o.dir, andando ? o.passo : 0);
          // barrinha de vida acima do nome
          const pctHp = Math.max(0, Math.min(1, o.hp / Math.max(1, o.hpMax)));
          c.fillStyle = '#1d120d';
          c.fillRect(o.x - 11, o.y - 42, 22, 4);
          c.fillStyle = '#3b1c1c';
          c.fillRect(o.x - 10, o.y - 41, 20, 2);
          c.fillStyle = pctHp > 0.5 ? '#4ade80' : pctHp > 0.25 ? '#facc15' : '#f87171';
          c.fillRect(o.x - 10, o.y - 41, Math.round(20 * pctHp), 2);
          // placa com nome
          c.font = 'bold 6px sans-serif'; c.textAlign = 'center';
          const tw = c.measureText(o.nome).width + 10;
          c.fillStyle = 'rgba(21,101,192,.85)'; c.fillRect(o.x - tw / 2, o.y - 36, tw, 8);
          c.fillStyle = '#7CFC9A'; c.fillRect(o.x - tw / 2 + 2, o.y - 33, 2, 2);
          c.fillStyle = '#fff'; c.fillText(o.nome, o.x + 2, o.y - 30);
        } });
      });
    };

    let noiteAtual = cicloInit.ehNoite;
    const rolarDano = (mult = 1) => {
      const st = calcularStatus(est.nivel, est.atributos);
      const crit = Math.random() < st.chanceCrit;
      const dano = Math.max(1, Math.round(st.danoBase * mult * (crit ? 1.6 : 1)));
      return { dano, crit };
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
        ganhar(8 + est.nivel * 2 + (noiteAtual ? 2 : 0), 3 + Math.floor(Math.random() * 3) + (noiteAtual ? 1 : 0), m.x, m.y);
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
      outros.forEach((o, id) => {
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
      outros.forEach((o, id) => {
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
      outros.forEach((o, id) => {
        if (noRaio(o.x, o.y - 8, 6)) {
          const { dano, crit } = rolarDano(multDano);
          enviarHit(id, o, dano, crit, empurrao, ox, oy);
        }
      });
    };

    const curarJogador = (pct: number, cor = '#4ade80') => {
      const st = calcularStatus(est.nivel, est.atributos);
      const cura = Math.max(8, Math.round(st.hpMax * pct));
      p.hp = Math.min(st.hpMax, p.hp + cura);
      textos.push({ x: p.x, y: p.y - 30, txt: `+${cura} HP`, cor, vida: 1 });
      estourar(p.x, p.y - 10, cor, 10);
      enviar(performance.now(), true);
    };

    const usarSkill = (sk: SkillDef, frente: readonly [number, number]) => {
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
        const antes = calcularStatus(est.nivel, est.atributos);
        est.atributos = { ...novos };
        est.pontosLivres = Math.max(0, novosLivres);
        const depois = calcularStatus(est.nivel, est.atributos);
        if (depois.hpMax > antes.hpMax) p.hp += depois.hpMax - antes.hpMax;
        p.hp = Math.min(depois.hpMax, p.hp);
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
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
    const loop = (agora: number) => {
      const dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
      const ciclo = obterCicloDiaNoite();
      noiteAtual = ciclo.ehNoite;
      const naVila = cena.id === 'vila';
      const pausado = modalAbertoRef.current;
      const st = calcularStatus(est.nivel, est.atributos);
      const kitAtual = kitRef.current;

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
          p.ataque = .35;
          const ax = p.x + frenteAtual[0] * 14, ay = p.y - 8 + frenteAtual[1] * 14;
          acertarArea(ax, ay, 20, 1, { empurrao: 16, origemX: p.x, origemY: p.y });
          enviarFx('ataque', p.x, p.y, p.dir, '#ffffff', frenteAtual[0], frenteAtual[1]);
        }
        if ((botoes.current.skill1 || k.q) && p.cd1 <= 0) {
          p.cd1 = Math.max(0.45, kitAtual.skill1.recarga * st.fatorRecarga);
          usarSkill(kitAtual.skill1, frenteAtual);
        }
        if ((botoes.current.skill2 || k.e) && p.cd2 <= 0) {
          p.cd2 = Math.max(0.8, kitAtual.skill2.recarga * st.fatorRecarga);
          usarSkill(kitAtual.skill2, frenteAtual);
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

      // Zonas contínuas (Distorção / Vibrato)
      for (let i = zonas.length - 1; i >= 0; i--) {
        const z = zonas[i];
        if (z.segueJogador) { z.x = p.x; z.y = p.y - 6; }
        z.vida -= dt;
        z.tick -= dt;
        if (z.tick <= 0) {
          z.tick = z.intervalo;
          acertarArea(z.x, z.y, z.raio, z.multDano, z.tipo === 'vibrato' ? { lento: 2.8 } : undefined);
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
            if (t.atravessa && t.acertados) t.acertados.add(m);
            else t.vida = 0;
          }
        });
        if (t.vida > 0 && naVila && !estaNaZonaSegura(cena.id, p.x, p.y)) {
          outros.forEach((o, id) => {
            if (t.vida <= 0 || o.cena !== 'vila') return;
            if (estaNaZonaSegura(o.cena, o.x, o.y)) return;
            if (t.acertados?.has(id)) return;
            if (Math.hypot(o.x - t.x, o.y - 8 - t.y) < 14) {
              enviarHit(id, o, t.dano, t.crit, t.empurrao || 14, t.x - t.vx * 0.05, t.y - t.vy * 0.05);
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

      const velPerseguir = ciclo.ehNoite ? 50 : 38;
      const velPatrulha = ciclo.ehNoite ? 24 : 18;
      const visaoMonstro = ciclo.ehNoite ? 115 : 90;
      const danoMonstro = Math.round((6 + Math.floor(est.nivel / 2)) * (ciclo.ehNoite ? 1.35 : 1));
      if (naVila && !pausado) monstros.forEach((m, i) => {
        if (m.morto) { m.morto -= dt; if (m.morto <= -4) monstros[i] = novoMonstro(ciclo.ehNoite); return; }
        m.hit = Math.max(0, m.hit - dt);
        m.lento = Math.max(0, m.lento - dt);
        m.atordoado = Math.max(0, m.atordoado - dt);
        m.t -= dt;
        m.fase += dt * (m.atordoado > 0 ? 1.5 : (m.lento > 0 ? 3 : (ciclo.ehNoite ? 7.5 : 6)));
        if (m.atordoado > 0) return;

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
        if (okVila(nx, m.y)) m.x = nx; if (okVila(m.x, ny)) m.y = ny;
        if (d < 12 && p.inv <= 0 && p.dashT <= 0) {
          p.hp -= danoMonstro;
          p.inv = .8;
          textos.push({ x: p.x, y: p.y - 30, txt: 'ai!', cor: '#ff6b6b', vida: .6 });
        }
      });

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
        if (bonito) { // brilho do lago
          c.fillStyle = 'rgba(255,255,255,.5)';
          for (let i = 0; i < 10; i++) { const fx = 71 * T + ((i * 53 + agora / 30) % (13 * T)), fy = 39 * T + ((i * 37) % (9 * T)); if (Math.sin(agora / 300 + i) > .3) c.fillRect(fx, fy, 3, 1); }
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
        desenharBoneco(c, salvo.visual, p.x, p.y, p.dir, len > .15 ? p.passo : 0);
        c.font = 'bold 6px sans-serif'; c.textAlign = 'center';
        const tw = c.measureText(meuNome).width + 6;
        c.fillStyle = 'rgba(29,18,13,.75)'; c.fillRect(p.x - tw / 2, p.y - 36, tw, 8);
        c.fillStyle = '#fff'; c.fillText(meuNome, p.x, p.y - 30);
        if (p.ataque > .18) {
          const pr = (p.ataque - .18) / .17, base = Math.atan2(frenteAtual[1], frenteAtual[0]);
          c.strokeStyle = `rgba(255,255,255,${pr})`; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y - 10, 13, base - 1, base + 1); c.stroke();
        }
      } });
      desenharOutros(ents, agora, dt);
      enviar(agora);
      ents.sort((a, b) => a.y - b.y).forEach(e => e.d());

      efeitos.forEach(ef => desenharEfeitoVisual(c, ef));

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
      c.drawImage(vinheta, 0, 0, VW, VH);

      acHud += dt;
      if (acHud > .15) {
        acHud = 0;
        atualizarHudAgora();
        setPorta(portaAtual); setNpc(npcAtual); setPertoTelao(pertoTelaoAtual); setOnline(1 + outros.size);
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
      try { canal.send({ type: 'broadcast', event: 'sai', payload: { id: meuId } }); } catch { /* */ }
      supaOnline.removeChannel(canal);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', ajustar);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', limparTeclas);
      salvar();
      salvarPos();
      comandos.current = null;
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
              <BonecoPreview visual={visual} />
            </div>
            <button type="button" onClick={() => {
              const atual = normalizarSalvo(lerJSON<Salvo>(CHAVE) || salvo);
              const nivel = atual?.nivel || 1;
              const attr = normalizarAtributos(nivel, atual?.atributos, atual?.pontosLivres);
              const novo: Salvo = {
                nome: nomeJogador || atual?.nome || 'Músico',
                visual,
                nivel,
                xp: atual?.xp || 0,
                coins: atual?.coins || 0,
                atributos: attr.atributos,
                pontosLivres: attr.pontosLivres,
              };
              localStorage.setItem(CHAVE, JSON.stringify(novo)); setSalvo(novo); setCriando(false);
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
  const modalAberto = abrirMissoes || perguntaQuiz !== null || abrirAtributos || abrirRanking;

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
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-xl bg-[#1d120d]/85 border border-white/15 text-[10px] font-bold text-white/90">
              <span>{kit.icone}</span>
              <span>{kit.nome}</span>
              <span className="text-white/40">·</span>
              <span className="text-[#ffe066]">{kit.skill1.nome}</span>
              <span className="text-white/40">/</span>
              <span className="text-[#ffe066]">{kit.skill2.nome}</span>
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

      {porta && naVila && !modalAberto && (
        <button type="button" onClick={() => comandos.current?.entrar(porta)} className="absolute left-1/2 -translate-x-1/2 top-16 px-5 h-11 rounded-2xl bg-[#ff6b00] border-2 border-[#ffcc22] font-black shadow-lg flex items-center gap-2">
          <span>{porta.icone}</span> Entrar: {porta.nome}
        </button>
      )}
      {npc && !modalAberto && (
        <div className="absolute left-1/2 -translate-x-1/2 top-16 flex flex-col items-center gap-2 max-w-[70%]">
          <div className="px-4 py-2 rounded-2xl bg-white text-[#1d120d] font-bold text-sm shadow-lg text-center"><b>{npc.nome}:</b> {npc.fala}</div>
          <button type="button" onClick={() => falarCom(npc)} className="px-5 h-11 rounded-2xl bg-[#ff6b00] border-2 border-[#ffcc22] font-black shadow-lg">{npc.acao === 'quiz' ? '🎼' : '🎮'} {npc.rotulo}</button>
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
              <span className="text-2xl leading-none">⚔️</span>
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
                background: `linear-gradient(to bottom, ${kit.skill1.corClaro}, ${kit.skill1.cor})`,
                boxShadow: `0 4px 0 ${kit.skill1.corEscura}`,
                color: kit.skill1.textoEscuro ? '#2b1a00' : '#ffffff',
              }}
              className="absolute right-[92px] bottom-0.5 w-[64px] h-[64px] rounded-full border-[3px] border-white/55 font-black text-[9px] active:translate-y-1 active:shadow-none overflow-hidden flex flex-col items-center justify-center px-1 text-center leading-tight"
            >
              <span className="text-lg leading-none">{kit.skill1.icone}</span>
              <span className="truncate max-w-[54px]">{kit.skill1.nomeCurto}</span>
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
                background: `linear-gradient(to bottom, ${kit.skill2.corClaro}, ${kit.skill2.cor})`,
                boxShadow: `0 4px 0 ${kit.skill2.corEscura}`,
                color: kit.skill2.textoEscuro ? '#2b1a00' : '#ffffff',
              }}
              className="absolute right-[74px] bottom-[76px] w-[64px] h-[64px] rounded-full border-[3px] border-white/55 font-black text-[9px] active:translate-y-1 active:shadow-none overflow-hidden flex flex-col items-center justify-center px-1 text-center leading-tight"
            >
              <span className="text-lg leading-none">{kit.skill2.icone}</span>
              <span className="truncate max-w-[54px]">{kit.skill2.nomeCurto}</span>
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
    </div>
  );
}

function BonecoPreview({ visual }: { visual: Visual }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const c = cv.getContext('2d')!; c.imageSmoothingEnabled = false;
    let raf = 0;
    const tick = (t: number) => {
      c.clearRect(0, 0, cv.width, cv.height);
      desenharBoneco(c, visual, 40, 72, 0, t / 170, 2.6);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visual]);
  return <canvas ref={ref} width={80} height={84} className="w-36 h-36" style={{ imageRendering: 'pixelated' }} />;
}
