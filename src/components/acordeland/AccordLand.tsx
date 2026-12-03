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

// ACCORD LAND (MVP) — vila 2D vista de cima. Só na horizontal.
// Modo "Leve" para celular fraco (resolução baixa, poucos efeitos) e "Bonito" para celular bom
// (dobro de resolução, nuvens, borboletas, mais partículas).

type Salvo = { nome: string; visual: Visual; nivel: number; xp: number; coins: number };
type Monstro = { x: number; y: number; hp: number; max: number; vx: number; vy: number; t: number; cor: number; hit: number; morto: number; fase: number };
type Tiro = { x: number; y: number; vx: number; vy: number; vida: number };
type Texto = { x: number; y: number; txt: string; cor: string; vida: number };
type Particula = { x: number; y: number; vx: number; vy: number; vida: number; cor: string; tam: number };
type NotaColetavel = { x: number; y: number; respawn: number; fase: number };
type Qualidade = 'leve' | 'bonito';
type Pos = { cena: string; x: number; y: number };

const CHAVE = 'accordland_v1';
const CHAVE_POS = 'accordland_pos';
const CHAVE_QUAL = 'accordland_qualidade';
const VISTA = 220;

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

function montarVinheta(w: number, h: number) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,30,.35)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  return cv;
}

export default function AccordLand({ nomeJogador, onSair, onAbrir }: {
  nomeJogador?: string;
  onSair: () => void;
  onAbrir?: (acao: string) => void;
}) {
  const [salvo, setSalvo] = useState<Salvo | null>(() => lerJSON<Salvo>(CHAVE));
  const [criando, setCriando] = useState<boolean>(!lerJSON<Salvo>(CHAVE));
  const [visual, setVisual] = useState<Visual>(() => lerJSON<Salvo>(CHAVE)?.visual || visualPadrao());
  const [qualidade, setQualidade] = useState<Qualidade>(qualidadeInicial);
  const [online, setOnline] = useState(1);
  const [hud, setHud] = useState({ nivel: 1, xp: 0, coins: 0, hp: 100, cd1: 0, cd2: 0, cena: 'vila', horaTxt: '08:00', ehNoite: false });
  const [porta, setPorta] = useState<Predio | null>(null);
  const [npc, setNpc] = useState<Npc | null>(null);
  const [aviso, setAviso] = useState('');
  const [toastMissao, setToastMissao] = useState('');
  const [missoes, setMissoes] = useState<EstadoMissoes>(carregarMissoes);
  const [abrirMissoes, setAbrirMissoes] = useState(false);
  const [perguntaQuiz, setPerguntaQuiz] = useState<PerguntaQuiz | null>(null);
  const [retrato, setRetrato] = useState(() => window.innerHeight > window.innerWidth);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const botoes = useRef({ atacar: false, skill1: false, skill2: false });
  const joy = useRef({ id: -1, ox: 0, oy: 0, dx: 0, dy: 0 });
  const [joyVis, setJoyVis] = useState<{ ox: number; oy: number; dx: number; dy: number } | null>(null);
  const teclas = useRef<Record<string, boolean>>({});
  const comandos = useRef<{ entrar: (p: Predio) => void; salvarPos: () => void; ganhar: (xp: number, coins: number) => void } | null>(null);
  const missoesRef = useRef<EstadoMissoes>(missoes);
  missoesRef.current = missoes;
  const modalAbertoRef = useRef(false);
  modalAbertoRef.current = abrirMissoes || perguntaQuiz !== null;
  const quizRecentes = useRef<number[]>([]);
  const avisoTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);

  const mostrarAviso = (t: string) => {
    setAviso(t);
    if (avisoTimer.current) window.clearTimeout(avisoTimer.current);
    avisoTimer.current = window.setTimeout(() => setAviso(''), 2400);
  };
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
    const tutorialNoInicio = missoesRef.current.tutorial.tut_praca.prog < 1;
    const p = {
      x: tutorialNoInicio && !posSalva ? POS_INICIO_TUTORIAL.x : PRACA.x,
      y: tutorialNoInicio && !posSalva ? POS_INICIO_TUTORIAL.y : PRACA.y,
      dir: tutorialNoInicio && !posSalva ? 2 : 0,
      passo: 0, hp: 100, inv: 0, ataque: 0, cd1: 0, cd2: 0, onda: 0,
    };
    if (posSalva && (posSalva.cena === 'vila' || SALAS[posSalva.cena])) { irPara(posSalva.cena); p.x = posSalva.x; p.y = posSalva.y; }
    const salvoAtual = lerJSON<Salvo>(CHAVE) || salvo;
    const est = { nivel: salvoAtual.nivel, xp: salvoAtual.xp, coins: salvoAtual.coins };
    const livre = (x: number, y: number) => {
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      return tx >= 0 && ty >= 0 && tx < cena.w && ty < cena.h && !cena.solido[ty * cena.w + tx];
    };
    const novoMonstro = (ehNoite = false): Monstro => {
      let x = 0, y = 0, tent = 0;
      do { x = (2 + Math.random() * (MW - 4)) * T; y = (2 + Math.random() * (MH - 4)) * T; tent++; }
      while (tent < 50 && (vila.solido[Math.floor(y / T) * MW + Math.floor(x / T)] || Math.hypot(x - p.x, y - p.y) < 140 || Math.hypot(x - PRACA.x, y - PRACA.y) < 150));
      const baseMax = 20 + est.nivel * 6;
      const max = ehNoite ? Math.round(baseMax * 1.25) : baseMax;
      return { x, y, hp: max, max, vx: 0, vy: 0, t: 0, cor: Math.floor(Math.random() * MONSTROS.length), hit: 0, morto: 0, fase: Math.random() * 6 };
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
    const tiros: Tiro[] = [], textos: Texto[] = [], parts: Particula[] = [], ambiente: Particula[] = [];
    const nuvens = bonito ? Array.from({ length: 4 }, () => ({ x: Math.random() * MW * T, y: Math.random() * MH * T, r: 40 + Math.random() * 40 })) : [];
    const borboletas = bonito ? Array.from({ length: 8 }, () => ({ x: Math.random() * MW * T, y: Math.random() * MH * T, f: Math.random() * 6, cor: ['#fff176', '#f8bbd0', '#b3e5fc', '#ffffff'][Math.floor(Math.random() * 4)] })) : [];
    const MAX_PARTS = bonito ? 140 : 50;

    const salvar = () => localStorage.setItem(CHAVE, JSON.stringify({ ...salvo, nivel: est.nivel, xp: est.xp, coins: est.coins }));
    const salvarPos = () => localStorage.setItem(CHAVE_POS, JSON.stringify({ cena: cena.id, x: p.x, y: p.y }));
    const estourar = (x: number, y: number, cor: string, n: number) => {
      for (let i = 0; i < n * E && parts.length < MAX_PARTS; i++) { const a = Math.random() * 6.28, v = 30 + Math.random() * 60; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, vida: .5 + Math.random() * .3, cor, tam: bonito ? 1.5 : 2 }); }
    };
    const ganhar = (xp: number, coins: number, x: number, y: number) => {
      est.xp += xp; est.coins += coins;
      textos.push({ x, y: y - 20, txt: `+${xp} XP  +${coins}`, cor: '#ffe066', vida: 1 });
      while (est.xp >= xpParaNivel(est.nivel)) {
        est.xp -= xpParaNivel(est.nivel); est.nivel++; p.hp = 100;
        textos.push({ x: p.x, y: p.y - 36, txt: `NÍVEL ${est.nivel}!`, cor: '#fff', vida: 1.8 });
        estourar(p.x, p.y - 12, '#ffcc22', 20);
      }
      salvar();
    };
    let noiteAtual = cicloInit.ehNoite;
    const danoEm = (m: Monstro, dano: number) => {
      if (m.morto) return;
      m.hp -= dano; m.hit = .15;
      const pal = MONSTROS[m.cor];
      estourar(m.x, m.y - 8, pal.claro, 5);
      textos.push({ x: m.x, y: m.y - 18, txt: String(dano), cor: '#fff', vida: .6 });
      if (m.hp <= 0) {
        m.morto = 1;
        estourar(m.x, m.y - 8, pal.cor, 14);
        ganhar(8 + est.nivel * 2 + (noiteAtual ? 2 : 0), 3 + Math.floor(Math.random() * 3) + (noiteAtual ? 1 : 0), m.x, m.y);
        dispararMissaoRef.current({ tipo: 'matou_monstro' });
      }
    };
    const forca = () => 8 + est.nivel * 2;
    comandos.current = {
      entrar: (pr: Predio) => {
        irPara(pr.id);
        const s = SALAS[pr.id];
        p.x = s.w * T / 2; p.y = (s.h - 2) * T + 8; p.dir = 2;
        tiros.length = 0; parts.length = 0;
        dispararMissaoRef.current({ tipo: 'entrou_sala', salaId: pr.id });
      },
      salvarPos,
      ganhar: (xp: number, coins: number) => {
        ganhar(xp, coins, p.x, p.y);
        const ci = obterCicloDiaNoite();
        setHud({ nivel: est.nivel, xp: est.xp, coins: est.coins, hp: Math.round(p.hp), cd1: p.cd1, cd2: p.cd2, cena: cena.id, horaTxt: ci.horaTxt, ehNoite: ci.ehNoite });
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
    let portaAtual: Predio | null = null, npcAtual: Npc | null = null;
    const loop = (agora: number) => {
      const dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
      const ciclo = obterCicloDiaNoite();
      noiteAtual = ciclo.ehNoite;
      const naVila = cena.id === 'vila';
      const pausado = modalAbertoRef.current;
      let mx = pausado ? 0 : joy.current.dx, my = pausado ? 0 : joy.current.dy;
      const k = teclas.current;
      if (!pausado) {
        if (k.ArrowLeft || k.a) mx = -1; if (k.ArrowRight || k.d) mx = 1;
        if (k.ArrowUp || k.w) my = -1; if (k.ArrowDown || k.s) my = 1;
      }
      const len = Math.hypot(mx, my);
      if (len > .15) {
        const antX = p.x, antY = p.y;
        const vel = 88 * Math.min(1, len) / Math.max(1, len);
        const nx = p.x + mx * vel * dt, ny = p.y + my * vel * dt;
        if (livre(nx - 5, p.y) && livre(nx + 5, p.y)) p.x = nx;
        if (livre(p.x - 5, ny) && livre(p.x + 5, ny)) p.y = ny;
        distAndada += Math.hypot(p.x - antX, p.y - antY);
        p.passo += dt * 12;
        p.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 1 : 3) : (my < 0 ? 2 : 0);
      }
      // passo 1 do tutorial: chegar na praça andando
      if (naVila && missoesRef.current.tutorial.tut_praca.prog < 1 && distAndada >= 20 && Math.hypot(p.x - PRACA.x, p.y - PRACA.y) < 58) {
        dispararMissaoRef.current({ tipo: 'chegou_praca' });
      }
      // saiu pela porta da sala: volta para a vila em frente ao prédio
      if (!naVila && p.y > (cena.h - 1) * T + 4) {
        const pr = PREDIOS.find(q => q.id === cena.id)!;
        const pt = portaDe(pr);
        irPara('vila'); p.x = pt.x; p.y = pt.y + 10; p.dir = 0;
      }
      const frente = [[0, 1], [-1, 0], [0, -1], [1, 0]][p.dir];
      p.cd1 = Math.max(0, p.cd1 - dt); p.cd2 = Math.max(0, p.cd2 - dt); p.ataque = Math.max(0, p.ataque - dt);
      if (naVila && !pausado) {
        if ((botoes.current.atacar || k[' ']) && p.ataque <= 0) {
          p.ataque = .35;
          const ax = p.x + frente[0] * 14, ay = p.y - 8 + frente[1] * 14;
          monstros.forEach(m => { if (Math.hypot(m.x - ax, m.y - 8 - ay) < 20) danoEm(m, forca()); });
        }
        if ((botoes.current.skill1 || k.q) && p.cd1 <= 0) { p.cd1 = 1.2; tiros.push({ x: p.x, y: p.y - 10, vx: frente[0] * 210, vy: frente[1] * 210, vida: .9 }); }
        if ((botoes.current.skill2 || k.e) && p.cd2 <= 0) {
          p.cd2 = 4; p.onda = .45;
          monstros.forEach(m => { if (Math.hypot(m.x - p.x, m.y - p.y) < 58) danoEm(m, Math.round(forca() * 1.5)); });
        }
      }
      p.onda = Math.max(0, p.onda - dt);
      tiros.forEach(t => {
        t.x += t.vx * dt; t.y += t.vy * dt; t.vida -= dt;
        if (!livre(t.x, t.y + 8)) { t.vida = 0; estourar(t.x, t.y, '#ffcc22', 4); }
        monstros.forEach(m => { if (t.vida > 0 && !m.morto && Math.hypot(m.x - t.x, m.y - 8 - t.y) < 12) { danoEm(m, forca()); t.vida = 0; } });
      });
      for (let i = tiros.length - 1; i >= 0; i--) if (tiros[i].vida <= 0) tiros.splice(i, 1);
      p.inv = Math.max(0, p.inv - dt);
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
        m.hit = Math.max(0, m.hit - dt); m.t -= dt; m.fase += dt * (ciclo.ehNoite ? 7.5 : 6);
        const d = Math.hypot(p.x - m.x, p.y - m.y);
        const naPraca = Math.hypot(p.x - PRACA.x, p.y - PRACA.y) < 120; // praça é zona segura
        if (d < visaoMonstro && !naPraca) { m.vx = (p.x - m.x) / Math.max(1, d) * velPerseguir; m.vy = (p.y - m.y) / Math.max(1, d) * velPerseguir; }
        else if (m.t <= 0) { m.t = 1 + Math.random() * 2; const a = Math.random() * 6.28; m.vx = Math.cos(a) * velPatrulha; m.vy = Math.sin(a) * velPatrulha; }
        const nx = m.x + m.vx * dt, ny = m.y + m.vy * dt;
        const okV = (x: number, y: number) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return tx > 0 && ty > 0 && tx < MW - 1 && ty < MH - 1 && !vila.solido[ty * MW + tx]; };
        if (okV(nx, m.y)) m.x = nx; if (okV(m.x, ny)) m.y = ny;
        if (d < 12 && p.inv <= 0) { p.hp -= danoMonstro; p.inv = .8; textos.push({ x: p.x, y: p.y - 30, txt: 'ai!', cor: '#ff6b6b', vida: .6 }); }
      });
      if (p.hp <= 0) { irPara('vila'); p.hp = 100; p.x = PRACA.x; p.y = PRACA.y; textos.push({ x: p.x, y: p.y - 30, txt: 'De volta à praça', cor: '#fff', vida: 1.5 }); }
      p.hp = Math.min(100, p.hp + dt * 2);
      textos.forEach(t => { t.vida -= dt; t.y -= dt * 18; });
      for (let i = textos.length - 1; i >= 0; i--) if (textos[i].vida <= 0) textos.splice(i, 1);
      parts.forEach(q => { q.vida -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; });
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].vida <= 0) parts.splice(i, 1);
      // porta / NPC por perto
      portaAtual = null; npcAtual = null;
      if (naVila) {
        PREDIOS.forEach(pr => { const pt = portaDe(pr); if (Math.hypot(p.x - pt.x, p.y - pt.y) < 20) portaAtual = pr; });
        if (Math.hypot(p.x - mqX, p.y - mqY) < 26) npcAtual = MAESTRO_QUIZ;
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
      const ents: { y: number; d: () => void }[] = [];
      if (naVila) monstros.forEach(m => {
        if (m.morto || m.x < camX - 20 || m.x > camX + VW + 20 || m.y < camY - 20 || m.y > camY + VH + 20) return;
        ents.push({ y: m.y, d: () => {
          const pal = MONSTROS[m.cor];
          const sq = Math.sin(m.fase), mw = 14 + sq * 1.5, mh = 11 - sq * 1.5, pulo = Math.max(0, sq) * 3;
          const X = Math.round(m.x - mw / 2), Y = Math.round(m.y - mh - pulo);
          c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(m.x - 7, m.y - 1, 14, 3);
          c.fillStyle = '#1d120d'; c.fillRect(X - 1, Y + 1, mw + 2, mh); c.fillRect(X + 1, Y - 1, mw - 2, 3);
          c.fillStyle = m.hit > 0 ? '#ffffff' : pal.cor; c.fillRect(X, Y + 1, mw, mh - 1); c.fillRect(X + 2, Y, mw - 4, 2);
          if (m.hit <= 0) { c.fillStyle = pal.escuro; c.fillRect(X, Y + mh - 3, mw, 2); c.fillStyle = pal.claro; c.fillRect(X + 2, Y + 2, 3, 2); }
          const oy = Y + Math.round(mh / 2) - 1;
          c.fillStyle = ciclo.ehNoite ? '#ffe082' : '#fff'; c.fillRect(m.x - 5, oy, 4, 4); c.fillRect(m.x + 1, oy, 4, 4);
          c.fillStyle = ciclo.ehNoite ? '#d50000' : '#1d120d'; c.fillRect(m.x - 3, oy + 1, 2, 3); c.fillRect(m.x + 3, oy + 1, 2, 3);
          c.fillStyle = '#1d120d'; c.fillRect(m.x + 3, Y - 7, 1, 6); c.fillRect(m.x + 1, Y - 3, 3, 2);
          if (m.hp < m.max) { c.fillRect(m.x - 8, Y - 10, 16, 3); c.fillStyle = '#ff5252'; c.fillRect(m.x - 7, Y - 9, 14 * Math.max(0, m.hp) / m.max, 1); }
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
        if (p.inv > 0 && Math.floor(agora / 80) % 2) return;
        desenharBoneco(c, salvo.visual, p.x, p.y, p.dir, len > .15 ? p.passo : 0);
        c.font = 'bold 6px sans-serif'; c.textAlign = 'center';
        const nm = salvo.nome || 'Músico', tw = c.measureText(nm).width + 6;
        c.fillStyle = 'rgba(29,18,13,.75)'; c.fillRect(p.x - tw / 2, p.y - 36, tw, 8);
        c.fillStyle = '#fff'; c.fillText(nm, p.x, p.y - 30);
        if (p.ataque > .18) {
          const pr = (p.ataque - .18) / .17, base = Math.atan2(frente[1], frente[0]);
          c.strokeStyle = `rgba(255,255,255,${pr})`; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y - 10, 13, base - 1, base + 1); c.stroke();
        }
      } });
      desenharOutros(ents, agora, dt);
      enviar(agora);
      ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
      if (p.onda > 0) {
        const r = 58 * (1 - p.onda / .45) + 8;
        c.strokeStyle = `rgba(255,107,0,${p.onda * 2})`; c.lineWidth = 4; c.beginPath(); c.arc(p.x, p.y - 8, r, 0, 6.28); c.stroke();
        c.strokeStyle = `rgba(255,224,102,${p.onda * 2})`; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y - 8, r * .7, 0, 6.28); c.stroke();
      }
      tiros.forEach(t => {
        c.fillStyle = 'rgba(255,204,34,.35)'; c.fillRect(t.x - t.vx * .02 - 3, t.y - t.vy * .02 - 3, 6, 6);
        c.fillStyle = '#1d120d'; c.fillRect(t.x - 4, t.y - 1, 6, 5); c.fillRect(t.x + 1, t.y - 9, 2, 9);
        c.fillStyle = '#ffcc22'; c.fillRect(t.x - 3, t.y, 4, 3); c.fillRect(t.x + 2, t.y - 8, 1, 8); c.fillRect(t.x + 2, t.y - 9, 4, 2);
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
      if (acHud > .2) {
        acHud = 0;
        setHud({ nivel: est.nivel, xp: est.xp, coins: est.coins, hp: Math.round(p.hp), cd1: p.cd1, cd2: p.cd2, cena: cena.id, horaTxt: ciclo.horaTxt, ehNoite: ciclo.ehNoite });
        setPorta(portaAtual); setNpc(npcAtual); setOnline(1 + outros.size);
      }
      raf = requestAnimationFrame(loop);
    };
    // ===== ONLINE: vê os outros jogadores se mexendo em tempo real (Supabase Realtime, sem tabela) =====
    const meuId = Math.random().toString(36).slice(2, 10);
    type Outro = { nome: string; visual: Visual; cena: string; x: number; y: number; tx: number; ty: number; dir: number; mov: boolean; passo: number; visto: number };
    const outros = new Map<string, Outro>();
    const canal = supaOnline.channel('accordland-vila', { config: { broadcast: { self: false } } });
    canal.on('broadcast', { event: 'pos' }, ({ payload }: { payload: any }) => {
      if (!payload?.id || payload.id === meuId) return;
      const o = outros.get(payload.id);
      if (o) Object.assign(o, { nome: payload.nome, visual: payload.visual, cena: payload.cena, tx: payload.x, ty: payload.y, dir: payload.dir, mov: payload.mov, visto: performance.now() });
      else outros.set(payload.id, { nome: payload.nome, visual: payload.visual, cena: payload.cena, x: payload.x, y: payload.y, tx: payload.x, ty: payload.y, dir: payload.dir, mov: payload.mov, passo: 0, visto: performance.now() });
    }).on('broadcast', { event: 'sai' }, ({ payload }: { payload: any }) => { outros.delete(payload?.id); }).subscribe();
    let ultimoEnvio = 0, ultimaPos = '';
    const enviar = (agora: number, forcar = false) => {
      const chave = `${cena.id}|${Math.round(p.x)}|${Math.round(p.y)}|${p.dir}`;
      if (!forcar && (agora - ultimoEnvio < 110 || (chave === ultimaPos && agora - ultimoEnvio < 2000))) return;
      ultimoEnvio = agora; const mudou = chave !== ultimaPos; ultimaPos = chave;
      canal.send({ type: 'broadcast', event: 'pos', payload: { id: meuId, nome: salvo.nome || 'Músico', visual: salvo.visual, cena: cena.id, x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, mov: mudou } });
    };
    const desenharOutros = (ents: { y: number; d: () => void }[], agora: number, dt: number) => {
      outros.forEach((o, id) => {
        if (agora - o.visto > 6000) { outros.delete(id); return; }
        o.x += (o.tx - o.x) * Math.min(1, dt * 10); o.y += (o.ty - o.y) * Math.min(1, dt * 10);
        const andando = Math.hypot(o.tx - o.x, o.ty - o.y) > .5;
        if (andando) o.passo += dt * 12;
        if (o.cena !== cena.id) return;
        ents.push({ y: o.y, d: () => {
          desenharBoneco(c, o.visual, o.x, o.y, o.dir, andando ? o.passo : 0);
          c.font = 'bold 6px sans-serif'; c.textAlign = 'center';
          const tw = c.measureText(o.nome).width + 10;
          c.fillStyle = 'rgba(21,101,192,.85)'; c.fillRect(o.x - tw / 2, o.y - 36, tw, 8);
          c.fillStyle = '#7CFC9A'; c.fillRect(o.x - tw / 2 + 2, o.y - 33, 2, 2);
          c.fillStyle = '#fff'; c.fillText(o.nome, o.x + 2, o.y - 30);
        } });
      });
    };
    raf = requestAnimationFrame(loop);
    const kd = (e: KeyboardEvent) => { teclas.current[e.key] = true; };
    const ku = (e: KeyboardEvent) => { teclas.current[e.key] = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    return () => { try { canal.send({ type: 'broadcast', event: 'sai', payload: { id: meuId } }); } catch { /* */ } supaOnline.removeChannel(canal); cancelAnimationFrame(raf); window.removeEventListener('resize', ajustar); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); salvar(); salvarPos(); comandos.current = null; };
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
  const segurar = (k: 'atacar' | 'skill1' | 'skill2') => ({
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
              const atual = lerJSON<Salvo>(CHAVE) || salvo;
              const novo: Salvo = { nome: nomeJogador || atual?.nome || 'Músico', visual, nivel: atual?.nivel || 1, xp: atual?.xp || 0, coins: atual?.coins || 0 };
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
  const naVila = hud.cena === 'vila';
  const pendentesMissoes = contarResgatesPendentes(missoes);
  const passoAtivo = passoTutorialAtual(missoes);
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
      <div className="absolute left-0 right-0 top-0 flex items-start justify-between gap-2 pt-3 pointer-events-none" style={seguro}>
        <div className="flex flex-col items-start gap-1.5">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-2 bg-[#1d120d]/80 rounded-2xl p-1.5 pr-3 border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#ffe066] to-[#ffb300] text-[#3b2400] font-black flex flex-col items-center justify-center leading-none shadow-inner"><span className="text-[8px]">NÍVEL</span><span className="text-base">{hud.nivel}</span></div>
              <div className="w-28 sm:w-32 space-y-1">
                <div className="flex items-center gap-1"><span className="text-[9px] w-4">❤️</span><div className="flex-1 h-2.5 rounded-full bg-black/40 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#ff5252] to-[#ff8a80]" style={{ width: `${hud.hp}%` }} /></div></div>
                <div className="flex items-center gap-1"><span className="text-[9px] w-4">⭐</span><div className="flex-1 h-2.5 rounded-full bg-black/40 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#42a5f5] to-[#80d8ff]" style={{ width: `${Math.min(100, (hud.xp / xpMax) * 100)}%` }} /></div></div>
              </div>
            </div>
            <div className="bg-[#1d120d]/80 border border-white/10 rounded-2xl px-2.5 h-10 flex items-center gap-1 text-xs font-black">
              <span>{hud.ehNoite ? '🌙' : '☀️'}</span>
              <span className="tabular-nums">{hud.horaTxt}</span>
            </div>
          </div>
          {passoAtivo && (
            <button
              type="button"
              onClick={() => setAbrirMissoes(true)}
              className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#1d120d]/85 border border-[#ffcc22]/60 text-[11px] font-bold text-[#ffe066] shadow"
            >
              <span>🎯</span>
              <span>{passoAtivo.curto}</span>
              {passoAtivo.meta > 1 && <span className="text-white/80">({missoes.tutorial[passoAtivo.id].prog}/{passoAtivo.meta})</span>}
            </button>
          )}
        </div>
        {!naVila && <div className="bg-[#1d120d]/80 border border-white/10 rounded-2xl px-3 h-10 flex items-center font-black text-sm">{SALAS[hud.cena]?.nome}</div>}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="h-10 px-2.5 rounded-2xl bg-[#1d120d]/85 border border-[#7CFC9A]/40 text-xs font-black flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#7CFC9A]" />{online} online</div>
          <button
            type="button"
            onClick={() => setAbrirMissoes(true)}
            className="pointer-events-auto relative h-10 px-2.5 sm:px-3 rounded-2xl bg-[#1d120d]/85 border border-[#ffcc22]/50 text-xs font-black flex items-center gap-1"
          >
            <span>📜</span>
            <span className="hidden sm:inline">Missões</span>
            {pendentesMissoes > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff6b00] border border-[#ffcc22] text-[10px] font-black flex items-center justify-center">
                {pendentesMissoes}
              </span>
            )}
          </button>
          <button type="button" onClick={() => { const q: Qualidade = qualidade === 'leve' ? 'bonito' : 'leve'; localStorage.setItem(CHAVE_QUAL, q); setQualidade(q); mostrarAviso(q === 'bonito' ? 'Gráficos: Bonito ✨' : 'Gráficos: Leve ⚡'); }} className="pointer-events-auto h-10 px-2.5 sm:px-3 rounded-2xl bg-[#1d120d]/80 border border-white/10 text-xs font-bold">{qualidade === 'bonito' ? '✨ Bonito' : '⚡ Leve'}</button>
          <button type="button" onClick={() => setCriando(true)} className="pointer-events-auto h-10 px-2.5 sm:px-3 rounded-2xl bg-[#1d120d]/80 border border-white/10 text-xs font-bold">👕</button>
          <div className="bg-[#1d120d]/80 border border-white/10 rounded-2xl px-2.5 sm:px-3 h-10 flex items-center gap-1.5 font-black text-sm"><span className="w-4 h-4 rounded-full bg-gradient-to-b from-[#ffe066] to-[#ffa000] border border-[#7a5200]" />{hud.coins}</div>
          <button type="button" onClick={onSair} className="pointer-events-auto w-10 h-10 rounded-2xl bg-[#1d120d]/80 border border-white/10 text-lg" aria-label="Sair">✕</button>
        </div>
      </div>
      {porta && naVila && !abrirMissoes && !perguntaQuiz && (
        <button type="button" onClick={() => comandos.current?.entrar(porta)} className="absolute left-1/2 -translate-x-1/2 top-16 px-5 h-11 rounded-2xl bg-[#ff6b00] border-2 border-[#ffcc22] font-black shadow-lg flex items-center gap-2">
          <span>{porta.icone}</span> Entrar: {porta.nome}
        </button>
      )}
      {npc && !abrirMissoes && !perguntaQuiz && (
        <div className="absolute left-1/2 -translate-x-1/2 top-16 flex flex-col items-center gap-2 max-w-[70%]">
          <div className="px-4 py-2 rounded-2xl bg-white text-[#1d120d] font-bold text-sm shadow-lg text-center"><b>{npc.nome}:</b> {npc.fala}</div>
          <button type="button" onClick={() => falarCom(npc)} className="px-5 h-11 rounded-2xl bg-[#ff6b00] border-2 border-[#ffcc22] font-black shadow-lg">{npc.acao === 'quiz' ? '🎼' : '🎮'} {npc.rotulo}</button>
        </div>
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
      {aviso && <div className="absolute left-1/2 -translate-x-1/2 top-36 z-30 px-4 py-3 rounded-2xl bg-black/80 font-bold text-center max-w-[70%] pointer-events-none">{aviso}</div>}
      {naVila && (
        <div className="absolute bottom-4" style={{ right: 'max(16px, env(safe-area-inset-right))' }}>
          <div className="relative w-[180px] h-[150px]">
            <button type="button" {...segurar('atacar')} className="absolute right-0 bottom-0 w-[86px] h-[86px] rounded-full bg-gradient-to-b from-[#ff8a3d] to-[#e65100] border-4 border-white/50 font-black text-xs shadow-[0_5px_0_#8a3000] active:translate-y-1 active:shadow-none flex flex-col items-center justify-center gap-0.5"><span className="text-2xl">⚔️</span>Atacar</button>
            <button type="button" {...segurar('skill1')} className="absolute left-2 bottom-1 w-[62px] h-[62px] rounded-full bg-gradient-to-b from-[#ffe066] to-[#f9a825] text-[#3b2400] border-4 border-white/50 font-black text-[10px] shadow-[0_4px_0_#9a6b00] active:translate-y-1 active:shadow-none overflow-hidden flex flex-col items-center justify-center">
              <span className="text-lg leading-none">🎵</span>Nota{hud.cd1 > 0 && <span className="absolute inset-0 bg-black/55 text-white flex items-center justify-center text-sm">{hud.cd1.toFixed(1)}</span>}
            </button>
            <button type="button" {...segurar('skill2')} className="absolute right-[92px] top-0 w-[62px] h-[62px] rounded-full bg-gradient-to-b from-[#a375ff] to-[#6a2fe0] border-4 border-white/50 font-black text-[10px] shadow-[0_4px_0_#3d1690] active:translate-y-1 active:shadow-none overflow-hidden flex flex-col items-center justify-center">
              <span className="text-lg leading-none">🔊</span>Onda{hud.cd2 > 0 && <span className="absolute inset-0 bg-black/55 text-white flex items-center justify-center text-sm">{Math.ceil(hud.cd2)}</span>}
            </button>
          </div>
        </div>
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
