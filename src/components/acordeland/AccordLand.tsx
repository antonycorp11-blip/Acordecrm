import { useEffect, useRef, useState } from 'react';

// ACCORD LAND (MVP) — vila 2D vista de cima, feita só com canvas e retângulos
// para rodar até em celular Android fraco: mapa desenhado uma vez, resolução baixa, sem imagens.

type Visual = { pele: string; cabelo: number; corCabelo: string; camisa: string; calca: string; olhos: number };
type Salvo = { nome: string; visual: Visual; nivel: number; xp: number; coins: number };
type Predio = { id: string; nome: string; x: number; y: number; w: number; h: number; cor: string; telhado: string; destino: string };
type Monstro = { x: number; y: number; hp: number; max: number; vx: number; vy: number; t: number; cor: string; hit: number; morto: number };
type Tiro = { x: number; y: number; vx: number; vy: number; vida: number };
type Texto = { x: number; y: number; txt: string; cor: string; vida: number };

const T = 16; // tamanho do bloco do mapa
const MW = 60, MH = 44; // mapa em blocos
const CHAVE = 'accordland_v1';

const PELES = ['#f9d7b5', '#e8b48a', '#c68642', '#8d5524', '#5c3a1e'];
const CORES_CABELO = ['#1a1a1a', '#6b3e1e', '#d4a017', '#c0392b', '#7d3cff', '#1e88e5'];
const CORES_ROUPA = ['#ff6b00', '#1e88e5', '#2ecc71', '#e91e63', '#ffcc22', '#261812', '#ffffff', '#8e44ad'];
const NOMES_CABELO = ['Curto', 'Topete', 'Longo', 'Moicano', 'Careca'];

const PREDIOS: Predio[] = [
  { id: 'ritmo', nome: 'Casa do Ritmo', x: 8, y: 6, w: 7, h: 5, cor: '#ffe0c2', telhado: '#ff6b00', destino: 'jogos' },
  { id: 'acordes', nome: 'Torre dos Acordes', x: 24, y: 4, w: 6, h: 7, cor: '#e3e7ff', telhado: '#3949ab', destino: 'jogos' },
  { id: 'palco', nome: 'Palco', x: 40, y: 6, w: 8, h: 5, cor: '#ffe3ef', telhado: '#e91e63', destino: 'jogos' },
  { id: 'escola', nome: 'Escola (vídeo-aulas)', x: 8, y: 26, w: 8, h: 6, cor: '#fff6cc', telhado: '#c79100', destino: 'aulas' },
  { id: 'loja', nome: 'Loja', x: 25, y: 28, w: 6, h: 5, cor: '#d9f7e5', telhado: '#1b8a4a', destino: 'loja' },
  { id: 'casa', nome: 'Sua Casa', x: 42, y: 28, w: 6, h: 5, cor: '#f3e1d6', telhado: '#6d3b1f', destino: 'casa' },
];

const xpParaNivel = (n: number) => 40 + n * 30;
const lerSalvo = (): Salvo | null => { try { return JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch { return null; } };
const visualPadrao = (): Visual => ({ pele: PELES[1], cabelo: 0, corCabelo: CORES_CABELO[0], camisa: CORES_ROUPA[0], calca: CORES_ROUPA[5], olhos: 0 });

// Bonequinho quadradinho desenhado com retângulos (x,y = pés no centro)
function desenharBoneco(c: CanvasRenderingContext2D, v: Visual, x: number, y: number, dir: number, passo: number, escala = 1) {
  const s = escala;
  const bob = Math.sin(passo) * 1.2 * s;
  const px = Math.round(x - 6 * s), py = Math.round(y - 22 * s + bob);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - 6 * s, y - 2 * s, 12 * s, 3 * s);
  // pernas
  const perna = Math.sin(passo) * 2 * s;
  c.fillStyle = v.calca; c.fillRect(px + 2 * s, py + 18 * s, 3 * s, 4 * s + perna); c.fillRect(px + 7 * s, py + 18 * s, 3 * s, 4 * s - perna);
  // corpo
  c.fillStyle = v.camisa; c.fillRect(px + 1 * s, py + 11 * s, 10 * s, 8 * s);
  c.fillStyle = v.pele; c.fillRect(px - 1 * s, py + 12 * s, 2 * s, 5 * s); c.fillRect(px + 11 * s, py + 12 * s, 2 * s, 5 * s);
  // cabeça
  c.fillStyle = v.pele; c.fillRect(px, py, 12 * s, 11 * s);
  // olhos
  if (dir !== 2) {
    c.fillStyle = '#1a0f0a';
    const ox = dir === 1 ? -1 : dir === 3 ? 1 : 0;
    if (v.olhos === 1) { c.fillRect(px + (3 + ox) * s, py + 5 * s, 2 * s, 1 * s); c.fillRect(px + (7 + ox) * s, py + 5 * s, 2 * s, 1 * s); }
    else { c.fillRect(px + (3 + ox) * s, py + 4 * s, 2 * s, 3 * s); c.fillRect(px + (7 + ox) * s, py + 4 * s, 2 * s, 3 * s); }
  }
  // cabelo
  c.fillStyle = v.corCabelo;
  if (v.cabelo === 0) { c.fillRect(px, py - 1 * s, 12 * s, 4 * s); }
  else if (v.cabelo === 1) { c.fillRect(px, py - 1 * s, 12 * s, 3 * s); c.fillRect(px + 2 * s, py - 4 * s, 8 * s, 3 * s); }
  else if (v.cabelo === 2) { c.fillRect(px - 1 * s, py - 1 * s, 14 * s, 4 * s); c.fillRect(px - 1 * s, py + 2 * s, 2 * s, 10 * s); c.fillRect(px + 11 * s, py + 2 * s, 2 * s, 10 * s); }
  else if (v.cabelo === 3) { c.fillRect(px + 4 * s, py - 5 * s, 4 * s, 7 * s); }
  if (dir === 2 && v.cabelo !== 4) { c.fillRect(px, py, 12 * s, 8 * s); }
}

// Mapa desenhado uma única vez num canvas fora da tela
function montarMapa(): { canvas: HTMLCanvasElement; solido: Uint8Array } {
  const cv = document.createElement('canvas');
  cv.width = MW * T; cv.height = MH * T;
  const c = cv.getContext('2d')!;
  const solido = new Uint8Array(MW * MH);
  let semente = 7;
  const rnd = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    c.fillStyle = rnd() > .5 ? '#6fbf4a' : '#67b544'; c.fillRect(x * T, y * T, T, T);
    if (rnd() > .93) { c.fillStyle = '#88d65f'; c.fillRect(x * T + 4, y * T + 6, 2, 3); c.fillRect(x * T + 9, y * T + 4, 2, 3); }
  }
  // caminhos
  c.fillStyle = '#e2c48f';
  c.fillRect(0, 18 * T, MW * T, 4 * T); c.fillRect(28 * T, 0, 4 * T, MH * T);
  c.fillRect(10 * T, 11 * T, 3 * T, 7 * T); c.fillRect(42 * T, 11 * T, 3 * T, 7 * T); c.fillRect(11 * T, 22 * T, 3 * T, 4 * T); c.fillRect(44 * T, 22 * T, 3 * T, 6 * T);
  // praça
  c.fillStyle = '#d8b67c'; c.fillRect(25 * T, 15 * T, 10 * T, 10 * T);
  c.fillStyle = '#4fc3f7'; c.fillRect(28 * T, 18 * T, 4 * T, 4 * T); c.fillStyle = '#b3e5fc'; c.fillRect(29 * T, 19 * T, 2 * T, 2 * T);
  for (let y = 18; y < 22; y++) for (let x = 28; x < 32; x++) solido[y * MW + x] = 1;
  // lago
  c.fillStyle = '#3aa0e0'; c.fillRect(50 * T, 34 * T, 8 * T, 7 * T);
  for (let y = 34; y < 41; y++) for (let x = 50; x < 58; x++) solido[y * MW + x] = 1;
  // árvores nas bordas e algumas soltas
  const arvore = (x: number, y: number) => {
    c.fillStyle = '#6d4c2f'; c.fillRect(x * T + 6, y * T + 9, 4, 7);
    c.fillStyle = '#2e7d32'; c.fillRect(x * T + 1, y * T - 2, 14, 12); c.fillStyle = '#43a047'; c.fillRect(x * T + 3, y * T, 7, 5);
    solido[y * MW + x] = 1;
  };
  for (let x = 0; x < MW; x++) { arvore(x, 0); arvore(x, MH - 1); }
  for (let y = 1; y < MH - 1; y++) { arvore(0, y); arvore(MW - 1, y); }
  [[18, 13], [20, 30], [36, 13], [36, 36], [52, 14], [5, 38], [17, 39], [53, 24], [4, 15]].forEach(([x, y]) => arvore(x, y));
  // prédios
  PREDIOS.forEach(p => {
    const X = p.x * T, Y = p.y * T, W = p.w * T, H = p.h * T;
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(X + 3, Y + 3, W, H);
    c.fillStyle = p.cor; c.fillRect(X, Y + T * 1.5, W, H - T * 1.5);
    c.fillStyle = p.telhado; c.fillRect(X - 4, Y, W + 8, T * 2);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(X - 4, Y, W + 8, 4);
    c.fillStyle = '#5d3a1a'; c.fillRect(X + W / 2 - 8, Y + H - 20, 16, 20); // porta
    c.fillStyle = '#90caf9'; c.fillRect(X + 10, Y + T * 2 + 6, 14, 12); c.fillRect(X + W - 24, Y + T * 2 + 6, 14, 12);
    for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) solido[y * MW + x] = 1;
  });
  return { canvas: cv, solido };
}

export default function AccordLand({ nomeJogador, onSair, onAbrir }: {
  nomeJogador?: string;
  onSair: () => void;
  onAbrir?: (destino: string, predio: string) => void;
}) {
  const [salvo, setSalvo] = useState<Salvo | null>(lerSalvo);
  const [criando, setCriando] = useState<boolean>(!lerSalvo());
  const [visual, setVisual] = useState<Visual>(() => lerSalvo()?.visual || visualPadrao());
  const [hud, setHud] = useState({ nivel: 1, xp: 0, coins: 0, hp: 100, perto: null as Predio | null, cd1: 0, cd2: 0 });
  const [aviso, setAviso] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const botoes = useRef({ atacar: false, skill1: false, skill2: false });
  const joy = useRef({ id: -1, ox: 0, oy: 0, dx: 0, dy: 0 });
  const [joyVis, setJoyVis] = useState<{ ox: number; oy: number; dx: number; dy: number } | null>(null);
  const teclas = useRef<Record<string, boolean>>({});
  const pertoRef = useRef<Predio | null>(null);

  // Tela cheia ao entrar (Android aceita; iPhone ignora sem erro)
  useEffect(() => {
    try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch { /* sem suporte */ }
    return () => { try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); } catch { /* */ } };
  }, []);

  useEffect(() => {
    if (criando || !salvo) return;
    const cv = canvasRef.current!;
    const c = cv.getContext('2d', { alpha: false })!;
    const { canvas: mapa, solido } = montarMapa();
    // resolução baixa: a tela mostra ~ 240 px de altura de mundo, escalada pelo CSS
    let VW = 0, VH = 0;
    const ajustar = () => {
      // o lado menor da tela mostra ~230 px de mundo (funciona em pé ou deitado)
      const w = window.innerWidth, h = Math.max(1, window.innerHeight);
      if (w < h) { VW = 230; VH = Math.round(230 * h / w); } else { VH = 230; VW = Math.round(230 * w / h); }
      cv.width = VW; cv.height = VH;
      c.imageSmoothingEnabled = false;
    };
    ajustar();
    window.addEventListener('resize', ajustar);

    const p = { x: 30 * T, y: 24 * T, dir: 0, passo: 0, hp: 100, inv: 0, ataque: 0, cd1: 0, cd2: 0, onda: 0 };
    const est = { nivel: salvo.nivel, xp: salvo.xp, coins: salvo.coins };
    const cores = ['#9c27b0', '#e53935', '#00897b'];
    const novoMonstro = (): Monstro => {
      let x = 0, y = 0;
      do { x = (2 + Math.random() * (MW - 4)) * T; y = (2 + Math.random() * (MH - 4)) * T; }
      while (solido[Math.floor(y / T) * MW + Math.floor(x / T)] || Math.hypot(x - p.x, y - p.y) < 120);
      const max = 20 + est.nivel * 6;
      return { x, y, hp: max, max, vx: 0, vy: 0, t: 0, cor: cores[Math.floor(Math.random() * 3)], hit: 0, morto: 0 };
    };
    const monstros: Monstro[] = Array.from({ length: 9 }, novoMonstro);
    const tiros: Tiro[] = [];
    const textos: Texto[] = [];
    const livre = (x: number, y: number) => {
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      return tx >= 0 && ty >= 0 && tx < MW && ty < MH && !solido[ty * MW + tx];
    };
    const salvar = () => {
      const novo = { ...salvo, nivel: est.nivel, xp: est.xp, coins: est.coins };
      localStorage.setItem(CHAVE, JSON.stringify(novo));
    };
    const ganhar = (xp: number, coins: number, x: number, y: number) => {
      est.xp += xp; est.coins += coins;
      textos.push({ x, y: y - 20, txt: `+${xp} XP  +${coins}🪙`, cor: '#ffcc22', vida: 1 });
      while (est.xp >= xpParaNivel(est.nivel)) { est.xp -= xpParaNivel(est.nivel); est.nivel++; p.hp = 100; textos.push({ x: p.x, y: p.y - 34, txt: `NÍVEL ${est.nivel}!`, cor: '#fff', vida: 1.6 }); }
      salvar();
    };
    const danoEm = (m: Monstro, dano: number) => {
      if (m.morto) return;
      m.hp -= dano; m.hit = .15;
      textos.push({ x: m.x, y: m.y - 16, txt: String(dano), cor: '#fff', vida: .6 });
      if (m.hp <= 0) { m.morto = 4; ganhar(8 + est.nivel * 2, 3 + Math.floor(Math.random() * 3), m.x, m.y); }
    };
    const forca = () => 8 + est.nivel * 2;

    let ultimo = performance.now(), acHud = 0, raf = 0;
    const loop = (agora: number) => {
      const dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
      // movimento: joystick ou teclado
      let mx = joy.current.dx, my = joy.current.dy;
      const k = teclas.current;
      if (k.ArrowLeft || k.a) mx = -1; if (k.ArrowRight || k.d) mx = 1;
      if (k.ArrowUp || k.w) my = -1; if (k.ArrowDown || k.s) my = 1;
      const len = Math.hypot(mx, my);
      if (len > .15) {
        const vel = 80 * Math.min(1, len) / Math.max(1, len);
        const nx = p.x + mx * vel * dt, ny = p.y + my * vel * dt;
        if (livre(nx - 5, p.y) && livre(nx + 5, p.y)) p.x = nx;
        if (livre(p.x - 5, ny) && livre(p.x + 5, ny)) p.y = ny;
        p.passo += dt * 12;
        p.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 1 : 3) : (my < 0 ? 2 : 0);
      }
      const frente = [[0, 1], [-1, 0], [0, -1], [1, 0]][p.dir];
      // ataque básico (golpe na frente)
      p.cd1 = Math.max(0, p.cd1 - dt); p.cd2 = Math.max(0, p.cd2 - dt); p.ataque = Math.max(0, p.ataque - dt);
      if ((botoes.current.atacar || k[' ']) && p.ataque <= 0) {
        p.ataque = .35;
        const ax = p.x + frente[0] * 14, ay = p.y - 8 + frente[1] * 14;
        monstros.forEach(m => { if (Math.hypot(m.x - ax, m.y - 8 - ay) < 20) danoEm(m, forca()); });
      }
      // skill 1: Nota Flecha (tiro)
      if ((botoes.current.skill1 || k.q) && p.cd1 <= 0) {
        p.cd1 = 1.2; tiros.push({ x: p.x, y: p.y - 10, vx: frente[0] * 200, vy: frente[1] * 200, vida: .9 });
      }
      // skill 2: Onda Sonora (área)
      if ((botoes.current.skill2 || k.e) && p.cd2 <= 0) {
        p.cd2 = 4; p.onda = .4;
        monstros.forEach(m => { if (Math.hypot(m.x - p.x, m.y - p.y) < 56) danoEm(m, Math.round(forca() * 1.5)); });
      }
      p.onda = Math.max(0, p.onda - dt);
      tiros.forEach(t => {
        t.x += t.vx * dt; t.y += t.vy * dt; t.vida -= dt;
        if (!livre(t.x, t.y + 8)) t.vida = 0;
        monstros.forEach(m => { if (t.vida > 0 && !m.morto && Math.hypot(m.x - t.x, m.y - 8 - t.y) < 12) { danoEm(m, forca()); t.vida = 0; } });
      });
      for (let i = tiros.length - 1; i >= 0; i--) if (tiros[i].vida <= 0) tiros.splice(i, 1);
      // monstros: passeiam e perseguem quando perto
      p.inv = Math.max(0, p.inv - dt);
      monstros.forEach((m, i) => {
        if (m.morto) { m.morto -= dt; if (m.morto <= 0) monstros[i] = novoMonstro(); return; }
        m.hit = Math.max(0, m.hit - dt); m.t -= dt;
        const d = Math.hypot(p.x - m.x, p.y - m.y);
        if (d < 90) { m.vx = (p.x - m.x) / d * 38; m.vy = (p.y - m.y) / d * 38; }
        else if (m.t <= 0) { m.t = 1 + Math.random() * 2; const a = Math.random() * 6.28; m.vx = Math.cos(a) * 18; m.vy = Math.sin(a) * 18; }
        const nx = m.x + m.vx * dt, ny = m.y + m.vy * dt;
        if (livre(nx, m.y)) m.x = nx; if (livre(m.x, ny)) m.y = ny;
        if (d < 12 && p.inv <= 0) { p.hp -= 6 + Math.floor(est.nivel / 2); p.inv = .8; textos.push({ x: p.x, y: p.y - 30, txt: 'ai!', cor: '#ff5252', vida: .6 }); }
      });
      if (p.hp <= 0) { p.hp = 100; p.x = 30 * T; p.y = 24 * T; textos.push({ x: p.x, y: p.y - 30, txt: 'Você voltou para a praça', cor: '#fff', vida: 1.5 }); }
      p.hp = Math.min(100, p.hp + dt * 2);
      textos.forEach(t => { t.vida -= dt; t.y -= dt * 18; });
      for (let i = textos.length - 1; i >= 0; i--) if (textos[i].vida <= 0) textos.splice(i, 1);
      // prédio perto da porta
      let perto: Predio | null = null;
      PREDIOS.forEach(pr => { const portaX = (pr.x + pr.w / 2) * T, portaY = (pr.y + pr.h) * T + 6; if (Math.hypot(p.x - portaX, p.y - portaY) < 18) perto = pr; });
      pertoRef.current = perto;

      // desenho
      const camX = Math.max(0, Math.min(MW * T - VW, p.x - VW / 2)), camY = Math.max(0, Math.min(MH * T - VH, p.y - VH / 2));
      c.drawImage(mapa, Math.round(camX), Math.round(camY), VW, VH, 0, 0, VW, VH);
      c.save(); c.translate(-Math.round(camX), -Math.round(camY));
      c.font = 'bold 7px sans-serif'; c.textAlign = 'center';
      PREDIOS.forEach(pr => {
        const X = (pr.x + pr.w / 2) * T, Y = pr.y * T - 4;
        if (X < camX - 80 || X > camX + VW + 80 || Y < camY - 40 || Y > camY + VH + 80) return;
        const w = c.measureText(pr.nome).width + 8;
        c.fillStyle = 'rgba(38,24,18,.85)'; c.fillRect(X - w / 2, Y - 9, w, 11);
        c.fillStyle = '#fff'; c.fillText(pr.nome, X, Y - 1);
      });
      // ordena por y para quem está mais embaixo ficar na frente
      const ents: { y: number; d: () => void }[] = [];
      monstros.forEach(m => {
        if (m.x < camX - 20 || m.x > camX + VW + 20 || m.y < camY - 20 || m.y > camY + VH + 20) return;
        ents.push({ y: m.y, d: () => {
          if (m.morto) { c.fillStyle = `rgba(255,204,34,${Math.min(1, m.morto)})`; c.fillRect(m.x - 2, m.y - 10 - (4 - m.morto) * 6, 4, 4); return; }
          const pulo = Math.abs(Math.sin(agora / 180 + m.x)) * 3;
          c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(m.x - 7, m.y - 2, 14, 3);
          c.fillStyle = m.hit > 0 ? '#fff' : m.cor; c.fillRect(m.x - 7, m.y - 12 - pulo, 14, 11);
          c.fillRect(m.x - 5, m.y - 14 - pulo, 10, 2);
          c.fillStyle = '#fff'; c.fillRect(m.x - 4, m.y - 9 - pulo, 3, 3); c.fillRect(m.x + 1, m.y - 9 - pulo, 3, 3);
          c.fillStyle = '#000'; c.fillRect(m.x - 3, m.y - 8 - pulo, 1, 2); c.fillRect(m.x + 2, m.y - 8 - pulo, 1, 2);
          c.fillStyle = '#000'; c.fillRect(m.x - 7, m.y - 19 - pulo, 14, 2); c.fillStyle = '#ef5350'; c.fillRect(m.x - 7, m.y - 19 - pulo, 14 * m.hp / m.max, 2);
        } });
      });
      ents.push({ y: p.y, d: () => {
        if (p.inv > 0 && Math.floor(agora / 80) % 2) return;
        desenharBoneco(c, salvo.visual, p.x, p.y, p.dir, len > .15 ? p.passo : 0);
        if (p.ataque > .2) { c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(p.x + frente[0] * 14 - 6, p.y - 14 + frente[1] * 14, 12, 12); }
      } });
      ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
      if (p.onda > 0) { c.strokeStyle = `rgba(255,107,0,${p.onda * 2})`; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y - 8, 56 * (1 - p.onda / .4) + 8, 0, 6.28); c.stroke(); }
      c.fillStyle = '#ffcc22'; tiros.forEach(t => { c.fillRect(t.x - 3, t.y - 3, 6, 6); c.fillRect(t.x + 1, t.y - 8, 2, 6); });
      c.font = 'bold 8px sans-serif';
      textos.forEach(t => { c.fillStyle = t.cor; c.globalAlpha = Math.min(1, t.vida * 2); c.fillText(t.txt, t.x, t.y); });
      c.globalAlpha = 1;
      c.restore();

      acHud += dt;
      if (acHud > .2) {
        acHud = 0;
        setHud({ nivel: est.nivel, xp: est.xp, coins: est.coins, hp: Math.round(p.hp), perto: pertoRef.current, cd1: p.cd1, cd2: p.cd2 });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const kd = (e: KeyboardEvent) => { teclas.current[e.key] = true; };
    const ku = (e: KeyboardEvent) => { teclas.current[e.key] = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', ajustar); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); salvar(); };
  }, [criando, salvo]);

  // Joystick: o primeiro dedo na metade esquerda vira o centro do controle
  const joyDown = (e: React.PointerEvent) => {
    if (joy.current.id !== -1) return;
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

  const entrar = (pr: Predio) => {
    if (pr.destino === 'loja' || pr.destino === 'casa') { setAviso(`${pr.nome}: em breve! 🛠️`); setTimeout(() => setAviso(''), 2200); return; }
    if (onAbrir) onAbrir(pr.destino, pr.id);
    else { setAviso(`${pr.nome}: em breve!`); setTimeout(() => setAviso(''), 2200); }
  };

  const raiz = 'fixed inset-0 z-[9999] bg-[#1a0f0a] text-white select-none overflow-hidden';
  const estiloRaiz = { touchAction: 'none' as const, WebkitUserSelect: 'none' as const, fontFamily: "'DM Sans', Arial, sans-serif" };

  if (criando) {
    const opc = (lista: string[], atual: string, set: (v: string) => void) => (
      <div className="flex flex-wrap gap-2">{lista.map(cor => (
        <button key={cor} type="button" onClick={() => set(cor)} className={`w-10 h-10 rounded-xl border-4 ${atual === cor ? 'border-[#ffcc22]' : 'border-white/10'}`} style={{ background: cor }} aria-label={cor} />
      ))}</div>
    );
    return (
      <div className={raiz} style={estiloRaiz}>
        <div className="h-full overflow-y-auto p-5 max-w-md mx-auto" style={{ paddingTop: 'max(20px, env(safe-area-inset-top))', paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}>
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-black">Crie seu personagem</h1>
            <button type="button" onClick={onSair} className="w-10 h-10 rounded-full bg-white/10 text-xl" aria-label="Sair">✕</button>
          </div>
          <div className="rounded-3xl bg-gradient-to-b from-[#6fbf4a] to-[#3f8f2a] h-44 flex items-center justify-center mb-5">
            <BonecoPreview visual={visual} />
          </div>
          <div className="space-y-4">
            <div><p className="font-bold mb-2">Pele</p>{opc(PELES, visual.pele, v => setVisual({ ...visual, pele: v }))}</div>
            <div><p className="font-bold mb-2">Cabelo</p>
              <div className="flex flex-wrap gap-2">{NOMES_CABELO.map((n, i) => (
                <button key={n} type="button" onClick={() => setVisual({ ...visual, cabelo: i })} className={`px-3 h-10 rounded-xl font-bold ${visual.cabelo === i ? 'bg-[#ff6b00]' : 'bg-white/10'}`}>{n}</button>
              ))}</div>
            </div>
            <div><p className="font-bold mb-2">Cor do cabelo</p>{opc(CORES_CABELO, visual.corCabelo, v => setVisual({ ...visual, corCabelo: v }))}</div>
            <div><p className="font-bold mb-2">Olhos</p>
              <div className="flex gap-2">{['Abertos', 'Fechadinhos'].map((n, i) => (
                <button key={n} type="button" onClick={() => setVisual({ ...visual, olhos: i })} className={`px-3 h-10 rounded-xl font-bold ${visual.olhos === i ? 'bg-[#ff6b00]' : 'bg-white/10'}`}>{n}</button>
              ))}</div>
            </div>
            <div><p className="font-bold mb-2">Camisa</p>{opc(CORES_ROUPA, visual.camisa, v => setVisual({ ...visual, camisa: v }))}</div>
            <div><p className="font-bold mb-2">Calça</p>{opc(CORES_ROUPA, visual.calca, v => setVisual({ ...visual, calca: v }))}</div>
          </div>
          <button type="button" onClick={() => {
            const novo: Salvo = { nome: nomeJogador || salvo?.nome || 'Músico', visual, nivel: salvo?.nivel || 1, xp: salvo?.xp || 0, coins: salvo?.coins || 0 };
            localStorage.setItem(CHAVE, JSON.stringify(novo)); setSalvo(novo); setCriando(false);
          }} className="w-full mt-6 h-14 rounded-2xl bg-[#ff6b00] text-lg font-black shadow-lg">Entrar na Accord Land ▶</button>
        </div>
      </div>
    );
  }

  const xpMax = xpParaNivel(hud.nivel);
  return (
    <div className={raiz} style={estiloRaiz}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ imageRendering: 'pixelated' }} />
      {/* área do joystick: metade esquerda da tela */}
      <div className="absolute left-0 bottom-0 w-1/2 h-2/3" onPointerDown={joyDown} onPointerMove={joyMove} onPointerUp={joyUp} onPointerCancel={joyUp} />
      {joyVis ? (
        <div className="absolute pointer-events-none" style={{ left: joyVis.ox - 50, top: joyVis.oy - 50 }}>
          <div className="w-[100px] h-[100px] rounded-full bg-white/15 border-2 border-white/30" />
          <div className="absolute w-11 h-11 rounded-full bg-white/70" style={{ left: 28 + joyVis.dx * 34, top: 28 + joyVis.dy * 34 }} />
        </div>
      ) : (
        <div className="absolute pointer-events-none left-8 bottom-10 w-[100px] h-[100px] rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="w-11 h-11 rounded-full bg-white/40" />
        </div>
      )}
      {/* HUD */}
      <div className="absolute left-0 right-0 top-0 flex items-start justify-between gap-2 p-3 pointer-events-none" style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}>
        <div className="flex items-center gap-2 bg-black/50 rounded-2xl p-2 pr-3">
          <div className="w-10 h-10 rounded-xl bg-[#ffcc22] text-[#261812] font-black flex flex-col items-center justify-center leading-none"><span className="text-[9px]">NÍV</span><span>{hud.nivel}</span></div>
          <div className="w-28">
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden mb-1"><div className="h-full bg-[#ef5350]" style={{ width: `${hud.hp}%` }} /></div>
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden"><div className="h-full bg-[#42a5f5]" style={{ width: `${hud.xp / xpMax * 100}%` }} /></div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-black/50 rounded-2xl px-3 h-10 flex items-center font-black">🪙 {hud.coins}</div>
          <button type="button" onClick={onSair} className="pointer-events-auto w-10 h-10 rounded-2xl bg-black/50 text-lg" aria-label="Sair">✕</button>
        </div>
      </div>
      {hud.perto && (
        <button type="button" onClick={() => entrar(hud.perto!)} className="absolute left-1/2 -translate-x-1/2 top-24 px-5 h-12 rounded-2xl bg-[#ff6b00] font-black shadow-lg animate-pulse">
          Entrar: {hud.perto.nome}
        </button>
      )}
      {aviso && <div className="absolute left-1/2 -translate-x-1/2 top-40 px-4 py-3 rounded-2xl bg-black/80 font-bold">{aviso}</div>}
      {/* botões de ação */}
      <div className="absolute right-4 bottom-6" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="relative w-[170px] h-[150px]">
          <button type="button" {...segurar('atacar')} className="absolute right-0 bottom-0 w-[84px] h-[84px] rounded-full bg-[#ff6b00] border-4 border-white/40 font-black text-sm shadow-lg active:scale-95">⚔️<br />Atacar</button>
          <button type="button" {...segurar('skill1')} className="absolute left-2 bottom-2 w-[60px] h-[60px] rounded-full bg-[#ffcc22] text-[#261812] border-4 border-white/40 font-black text-[10px] leading-tight active:scale-95 overflow-hidden">
            🎵<br />Nota{hud.cd1 > 0 && <span className="absolute inset-0 bg-black/50 text-white flex items-center justify-center text-sm">{hud.cd1.toFixed(1)}</span>}
          </button>
          <button type="button" {...segurar('skill2')} className="absolute right-[90px] top-0 w-[60px] h-[60px] rounded-full bg-[#7d3cff] border-4 border-white/40 font-black text-[10px] leading-tight active:scale-95 overflow-hidden">
            🔊<br />Onda{hud.cd2 > 0 && <span className="absolute inset-0 bg-black/50 text-white flex items-center justify-center text-sm">{Math.ceil(hud.cd2)}</span>}
          </button>
        </div>
      </div>
      <button type="button" onClick={() => setCriando(true)} className="absolute left-3 top-20 h-9 px-3 rounded-xl bg-black/50 text-xs font-bold" style={{ marginTop: 'env(safe-area-inset-top)' }}>👕 Visual</button>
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
      desenharBoneco(c, visual, 40, 66, 0, t / 160, 2.6);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visual]);
  return <canvas ref={ref} width={80} height={80} className="w-40 h-40" style={{ imageRendering: 'pixelated' }} />;
}
