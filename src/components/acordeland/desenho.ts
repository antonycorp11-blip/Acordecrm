// Desenho da Accord Land: tudo feito com retângulos em canvas (sem imagens).
// O cenário é desenhado UMA vez num canvas fora da tela; no jogo só se copia o pedaço visível.

import { obterArma, type ClasseId } from './classes';

export type Visual = { pele: string; cabelo: number; corCabelo: string; camisa: string; calca: string; olhos: number };
export type Predio = { id: string; nome: string; icone: string; x: number; y: number; w: number; h: number; parede: string; telhado: string };
export type Npc = { nome: string; fala: string; acao: string; rotulo: string; visual: Visual; x: number; y: number };
export type Sala = { id: string; nome: string; w: number; h: number; piso: string; parede: string; npcs: Npc[] };

export const T = 16;
export const MW = 90, MH = 60;
const CONT = '#1d120d';

export const escurecer = (hex: string, f = .72) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
};

export const PREDIOS: Predio[] = [
  { id: 'ritmo', nome: 'Casa do Ritmo', icone: '🥁', x: 8, y: 12, w: 9, h: 6, parede: '#f6dcc0', telhado: '#e8590c' },
  { id: 'acordes', nome: 'Torre dos Acordes', icone: '🎸', x: 24, y: 8, w: 8, h: 10, parede: '#dfe4ff', telhado: '#3f51b5' },
  { id: 'observatorio', nome: 'Observatório', icone: '🔭', x: 56, y: 10, w: 8, h: 8, parede: '#e4dcff', telhado: '#5e35b1' },
  { id: 'palco', nome: 'Palco', icone: '🎤', x: 71, y: 11, w: 11, h: 7, parede: '#ffe1ee', telhado: '#d81b60' },
  { id: 'escola', nome: 'Escola', icone: '📚', x: 10, y: 38, w: 10, h: 7, parede: '#fff2c4', telhado: '#b7860b' },
  { id: 'loja', nome: 'Loja', icone: '🛍️', x: 28, y: 39, w: 8, h: 6, parede: '#d6f5e2', telhado: '#1b8a4a' },
  { id: 'magias', nome: 'Sala das Magias', icone: '🔮', x: 48, y: 39, w: 7, h: 6, parede: '#ede7ff', telhado: '#6d28d9' },
  { id: 'casa', nome: 'Sua Casa', icone: '🏠', x: 57, y: 39, w: 8, h: 6, parede: '#f1dfd3', telhado: '#7a3e1d' },
];
export const portaDe = (p: Predio) => ({ x: (p.x + p.w / 2) * T, y: (p.y + p.h) * T + 6 });
export const POSTES: [number, number][] = [[37, 24], [52, 24], [37, 35], [53, 36], [20, 27], [70, 27], [20, 32], [70, 32]];
export function janelasDe(p: Predio): { x: number; y: number }[] {
  const X = p.x * T, Y = p.y * T, W = p.w * T, tel = T * 2 + (p.h > 8 ? T : 0);
  const jy = Y + tel + 8;
  const lista = [{ x: X + 8, y: jy }, { x: X + W - 20, y: jy }];
  if (p.w >= 10) lista.push({ x: X + 28, y: jy }, { x: X + W - 40, y: jy });
  return lista;
}

const npcV = (pele: string, cabelo: number, corCabelo: string, camisa: string, calca = '#3b2a22'): Visual => ({ pele, cabelo, corCabelo, camisa, calca, olhos: 0 });
export const MAESTRO_QUIZ: Npc = {
  nome: 'Maestro Quiz',
  fala: 'Quer testar seus conhecimentos de música e ganhar XP?',
  acao: 'quiz',
  rotulo: 'Responder Quiz',
  visual: npcV('#e8b48a', 1, '#f5f5f5', '#2c2440', '#1e1b2e'),
  x: 41,
  y: 33,
};
export const SALAS: Record<string, Sala> = {
  ritmo: { id: 'ritmo', nome: 'Casa do Ritmo', w: 16, h: 11, piso: '#c98b55', parede: '#f6dcc0', npcs: [
    { nome: 'Mestre Batuque', fala: 'Bora seguir o metrônomo?', acao: 'metrobird', rotulo: 'Jogar MetroBird', visual: npcV('#c68642', 1, '#2b2118', '#e8590c'), x: 5, y: 5 },
    { nome: 'DJ Compasso', fala: 'Sente a batida e marca o tempo!', acao: 'ritmopro', rotulo: 'Desafio do Ritmo', visual: npcV('#f9d7b5', 3, '#7d3cff', '#1e88e5'), x: 11, y: 5 },
  ] },
  acordes: { id: 'acordes', nome: 'Torre dos Acordes', w: 16, h: 11, piso: '#9fa8da', parede: '#dfe4ff', npcs: [
    { nome: 'Lia Cordas', fala: 'Acerta os acordes no tempo!', acao: 'chordrush', rotulo: 'Jogar Chord Rush', visual: npcV('#e8b48a', 2, '#c0392b', '#3f51b5'), x: 4, y: 5 },
    { nome: 'Sensei Tríade', fala: 'Encontre as três notas, ninja.', acao: 'triadeninja', rotulo: 'Jogar Tríade Ninja', visual: npcV('#8d5524', 4, '#2b2118', '#2b2118', '#2b2118'), x: 8, y: 4 },
    { nome: 'Gênio', fala: 'Repete a sequência se for capaz!', acao: 'acordegenius', rotulo: 'Jogar Acorde Genius', visual: npcV('#f9d7b5', 0, '#e0b13a', '#8e44ad'), x: 12, y: 5 },
  ] },
  observatorio: { id: 'observatorio', nome: 'Observatório', w: 16, h: 11, piso: '#4a3f7a', parede: '#e4dcff', npcs: [
    { nome: 'Astra', fala: 'As cifras estão nas estrelas!', acao: 'cifras', rotulo: 'Jogar Cifras Estelares', visual: npcV('#5c3a1e', 2, '#f5f5f5', '#5e35b1'), x: 8, y: 5 },
  ] },
  palco: { id: 'palco', nome: 'Palco', w: 18, h: 11, piso: '#7a3e5c', parede: '#ffe1ee', npcs: [
    { nome: 'Diva Voz', fala: 'Solta a voz e afina comigo!', acao: 'voicerush', rotulo: 'Jogar Voice Rush', visual: npcV('#e8b48a', 2, '#d81b60', '#ffcc22'), x: 9, y: 5 },
  ] },
  escola: { id: 'escola', nome: 'Escola', w: 16, h: 11, piso: '#d9b779', parede: '#fff2c4', npcs: [
    { nome: 'Professor', fala: 'Assista às aulas e libere prêmios!', acao: 'aulas', rotulo: 'Ver vídeo-aulas', visual: npcV('#c68642', 0, '#2b2118', '#ff6b00'), x: 8, y: 4 },
  ] },
  loja: { id: 'loja', nome: 'Loja', w: 14, h: 10, piso: '#a5d6a7', parede: '#d6f5e2', npcs: [
    { nome: 'Seu Zé', fala: 'Estou arrumando as prateleiras. Volta logo!', acao: 'embreve', rotulo: 'Loja em breve', visual: npcV('#f9d7b5', 4, '#2b2118', '#1b8a4a'), x: 7, y: 4 },
  ] },
  magias: { id: 'magias', nome: 'Sala das Magias', w: 16, h: 11, piso: '#4b326d', parede: '#ede7ff', npcs: [
    { nome: 'Arquimaga Clave', fala: 'Quer aprender novas magias e equipar seu grimório?', acao: 'magias', rotulo: 'Abrir Magias', visual: npcV('#f9d7b5', 2, '#d8b4fe', '#6d28d9', '#312e81'), x: 5, y: 5 },
    { nome: 'Ferreiro Bemol', fala: 'Trago armas lendárias forjadas no som! Quer ver?', acao: 'forja', rotulo: 'Abrir Forja', visual: npcV('#c68642', 1, '#2b2118', '#c2410c', '#292524'), x: 11, y: 5 },
  ] },
  casa: { id: 'casa', nome: 'Sua Casa', w: 14, h: 10, piso: '#b98a62', parede: '#f1dfd3', npcs: [] },
};

// Bonequinho quadradinho com contorno escuro e sombreado (x,y = pés)
export function desenharBoneco(c: CanvasRenderingContext2D, v: Visual, x: number, y: number, dir: number, passo: number, s = 1) {
  const bob = Math.abs(Math.sin(passo)) * 1.2 * s;
  const px = Math.round(x - 6 * s), py = Math.round(y - 23 * s - bob);
  const R = (cx: number, cy: number, w: number, h: number, cor: string) => { c.fillStyle = cor; c.fillRect(px + cx * s, py + cy * s, w * s, h * s); };
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x - 6 * s, y - 1.5 * s, 12 * s, 3 * s);
  const perna = Math.sin(passo) * 1.8;
  R(1.5, 18, 4, 4 + perna, CONT); R(6.5, 18, 4, 4 - perna, CONT);
  R(2, 18, 3, 3 + perna, v.calca); R(7, 18, 3, 3 - perna, v.calca);
  R(1.5, 21 + perna, 4, 1.5, '#2a2a2a'); R(6.5, 21 - perna, 4, 1.5, '#2a2a2a');
  R(0.5, 10.5, 11, 9, CONT);
  R(1, 11, 10, 8, v.camisa); R(1, 17, 10, 2, escurecer(v.camisa));
  R(1, 11, 10, 1, 'rgba(255,255,255,.25)');
  const braco = Math.sin(passo) * 1.2;
  R(-1.5, 11.5 - braco, 3, 6.5, CONT); R(10.5, 11.5 + braco, 3, 6.5, CONT);
  R(-1, 12 - braco, 2, 5.5, v.pele); R(11, 12 + braco, 2, 5.5, v.pele);
  R(-0.5, -0.5, 13, 12, CONT);
  R(0, 0, 12, 11, v.pele); R(0, 9, 12, 2, escurecer(v.pele, .88));
  if (dir !== 2) {
    const ox = dir === 1 ? -1.5 : dir === 3 ? 1.5 : 0;
    if (v.olhos === 1) { R(2.5 + ox, 5, 2.5, 1, '#1a0f0a'); R(7 + ox, 5, 2.5, 1, '#1a0f0a'); }
    else { R(2.5 + ox, 4, 2.5, 3, '#1a0f0a'); R(7 + ox, 4, 2.5, 3, '#1a0f0a'); R(2.5 + ox, 4, 1, 1, '#fff'); R(7 + ox, 4, 1, 1, '#fff'); }
    R(1.5 + ox, 7.5, 1.5, 1, 'rgba(255,120,120,.55)'); R(9 + ox, 7.5, 1.5, 1, 'rgba(255,120,120,.55)');
    R(5 + ox, 8, 2, 1, '#7a3b2e');
  }
  const cc = v.corCabelo, ce = escurecer(cc);
  if (v.cabelo === 0) { R(-0.5, -1.5, 13, 4.5, CONT); R(0, -1, 12, 3.5, cc); R(0, 1.5, 12, 1, ce); }
  else if (v.cabelo === 1) { R(-0.5, -1.5, 13, 4, CONT); R(1.5, -4.5, 9, 3.5, CONT); R(0, -1, 12, 3, cc); R(2, -4, 8, 3, cc); R(2, -4, 8, 1, 'rgba(255,255,255,.25)'); }
  else if (v.cabelo === 2) { R(-1.5, -1.5, 15, 4.5, CONT); R(-1.5, 2, 3, 11, CONT); R(10.5, 2, 3, 11, CONT); R(-1, -1, 14, 3.5, cc); R(-1, 2, 2, 10.5, cc); R(11, 2, 2, 10.5, cc); }
  else if (v.cabelo === 3) { R(3.5, -5.5, 5, 7.5, CONT); R(4, -5, 4, 7, cc); R(4, -5, 4, 1, 'rgba(255,255,255,.3)'); }
  if (dir === 2 && v.cabelo !== 4) { R(0, 0, 12, 8, cc); R(0, 6, 12, 2, ce); }
}

// Arma simples em retângulos na mão do personagem (leve para Android fraco)
export function desenharArmaNaMao(
  c: CanvasRenderingContext2D,
  classe: ClasseId | undefined,
  armaId: string | undefined,
  x: number,
  y: number,
  dir: number,
  passo: number,
  atacando = false,
  s = 1,
) {
  if (!classe) return;
  const arma = obterArma(armaId, classe);
  if (!arma) return;

  const bob = Math.abs(Math.sin(passo)) * 1.2 * s;
  const braco = Math.sin(passo) * 1.2 * s;
  const emp = atacando ? 3.5 * s : 0;

  // Posição da mão de acordo com a direção (0=baixo, 1=esq, 2=cima, 3=dir)
  let mx = x + 6 * s;
  let my = y - 8 * s - bob + braco;
  let lado = 1; // 1 = direita, -1 = esquerda
  if (dir === 1) {
    mx = x - 6.5 * s - emp;
    my = y - 8.5 * s - bob;
    lado = -1;
  } else if (dir === 3) {
    mx = x + 6.5 * s + emp;
    my = y - 8.5 * s - bob;
    lado = 1;
  } else if (dir === 2) {
    mx = x + 6 * s;
    my = y - 10 * s - bob - emp;
    lado = 1;
  } else {
    mx = x + 6 * s;
    my = y - 8 * s - bob + emp;
    lado = 1;
  }

  const R = (rx: number, ry: number, rw: number, rh: number, cor: string) => {
    c.fillStyle = cor;
    c.fillRect(Math.round(mx + rx * s), Math.round(my + ry * s), Math.max(1, Math.round(rw * s)), Math.max(1, Math.round(rh * s)));
  };

  // Brilho sutil para armas raras/épicas/lendárias
  if (arma.brilho) {
    c.save();
    c.globalAlpha = 0.28;
    R(lado > 0 ? -2 : -7, -10, 9, 13, arma.brilho);
    c.restore();
  }

  if (classe === 'espada') {
    const dx = atacando ? lado * 2 : 0;
    // Cabo e guarda
    R(dx - 1, 0, 3, 3, '#5d3519');
    R(dx - 2.5, -1.5, 6, 2, CONT);
    R(dx - 2, -1, 5, 1.5, arma.corDetalhe);
    // Lâmina vertical (ou inclinada ao atacar)
    if (atacando && (dir === 1 || dir === 3)) {
      const lx = lado > 0 ? 1 : -11;
      R(lx - 0.5, -2.5, 11, 4, CONT);
      R(lx, -2, 10, 3, arma.cor);
      R(lx + (lado > 0 ? 2 : 1), -2, 6, 1, '#ffffff');
    } else {
      R(dx - 1.5, -11.5, 4, 10.5, CONT);
      R(dx - 1, -11, 3, 9.5, arma.cor);
      R(dx, -10, 1, 8, '#ffffff');
    }
  } else if (classe === 'arco') {
    const ox = lado > 0 ? 0 : -4;
    // Corpo curvado do arco feito com 3 retângulos
    R(ox + (lado > 0 ? 1 : -1), -7, 3, 13, CONT);
    R(ox + (lado > 0 ? 1.5 : -0.5), -6.5, 2, 12, arma.cor);
    R(ox + (lado > 0 ? -0.5 : 1.5), -7.5, 3, 2.5, arma.corDetalhe);
    R(ox + (lado > 0 ? -0.5 : 1.5), 4.5, 3, 2.5, arma.corDetalhe);
    // Corda do arco
    R(ox + (lado > 0 ? 0 : 2.5), -6, 1, 11, '#fff8e1');
    // Flecha pronta se atacando
    if (atacando) {
      const fx = lado > 0 ? 1 : -7;
      R(fx, -1, 7, 1.5, arma.corDetalhe);
    }
  } else if (classe === 'cajado') {
    // Haste do cajado
    R(-1, -11, 3, 16, CONT);
    R(-0.5, -10.5, 2, 15, '#6b4423');
    // Orbe mágico no topo
    R(-2.5, -14.5, 6, 5.5, CONT);
    R(-2, -14, 5, 4.5, arma.cor);
    R(-1, -13, 3, 2.5, arma.corDetalhe);
    R(-1, -13.5, 1.5, 1.5, '#ffffff');
  } else {
    // Martelo (Tanque)
    const dx = atacando ? lado * 2 : 0;
    // Cabo resistente
    R(dx - 1, -9, 3, 13, CONT);
    R(dx - 0.5, -8.5, 2, 12, '#6b4423');
    // Cabeça pesada do martelo
    R(dx - 4.5, -13, 10, 6.5, CONT);
    R(dx - 4, -12.5, 9, 5.5, arma.cor);
    R(dx - 4, -12.5, 9, 1.5, arma.corDetalhe);
    R(dx - 3.5, -8.5, 8, 1.5, escurecer(arma.cor, 0.7));
  }
}

export function bolha(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, cor: string) {
  c.fillStyle = cor;
  for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); c.fillRect(cx - w, cy + dy, w * 2, 1); }
}

// ===== VILA =====
export function montarVila(): { canvas: HTMLCanvasElement; solido: Uint8Array } {
  const cv = document.createElement('canvas');
  cv.width = MW * T; cv.height = MH * T;
  const c = cv.getContext('2d')!;
  const solido = new Uint8Array(MW * MH);
  let semente = 11;
  const rnd = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; };
  const tipo = new Uint8Array(MW * MH); // 0 grama, 1 caminho, 2 praça, 3 água, 4 reservado (prédio)
  const marca = (x0: number, y0: number, w: number, h: number, t: number) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x >= 0 && y >= 0 && x < MW && y < MH) tipo[y * MW + x] = t; };
  // ruas principais
  marca(2, 28, MW - 4, 4, 1); marca(43, 2, 4, MH - 4, 1); marca(8, 52, 60, 3, 1);
  // ruazinhas da porta de cada prédio até a rua (sem passar por baixo dos prédios)
  PREDIOS.forEach(p => {
    const px = Math.floor(p.x + p.w / 2) - 1, base = p.y + p.h;
    if (p.y < 28) marca(px, base, 2, 28 - base, 1); else marca(px, base, 2, 52 - base, 1);
  });
  marca(36, 23, 18, 14, 2); // praça
  marca(70, 38, 15, 11, 3); marca(4, 4, 6, 4, 3); // lagos
  PREDIOS.forEach(p => marca(p.x - 1, p.y - 1, p.w + 2, p.h + 1, 4));

  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const X = x * T, Y = y * T, r = rnd();
    c.fillStyle = r > .66 ? '#6cc04a' : r > .33 ? '#66b845' : '#71c74f'; c.fillRect(X, Y, T, T);
    for (let i = 0; i < 3; i++) { c.fillStyle = rnd() > .5 ? '#5aa83c' : '#80d35c'; c.fillRect(X + Math.floor(rnd() * 15), Y + Math.floor(rnd() * 15), 1, 2); }
    if (rnd() > .9) { c.fillStyle = '#4e9a35'; c.fillRect(X + 5, Y + 7, 1, 3); c.fillRect(X + 7, Y + 6, 1, 4); c.fillRect(X + 9, Y + 7, 1, 3); }
    if (rnd() > .95) { const fl = ['#fff', '#ffd54f', '#ff8a80', '#b39ddb'][Math.floor(rnd() * 4)]; c.fillStyle = fl; c.fillRect(X + 6, Y + 6, 2, 2); c.fillStyle = '#ffeb3b'; c.fillRect(X + 6, Y + 6, 1, 1); }
  }
  const viz = (x: number, y: number) => (x < 0 || y < 0 || x >= MW || y >= MH ? -1 : tipo[y * MW + x]);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const t = tipo[y * MW + x], X = x * T, Y = y * T;
    if (t === 1) {
      c.fillStyle = '#e6c88f'; c.fillRect(X, Y, T, T);
      for (let i = 0; i < 4; i++) { c.fillStyle = rnd() > .5 ? '#d9b779' : '#f0d7a4'; c.fillRect(X + Math.floor(rnd() * 14), Y + Math.floor(rnd() * 14), 2, 2); }
      c.fillStyle = '#c9a466';
      const g = (v: number) => v === 0 || v === 4;
      if (g(viz(x, y - 1))) c.fillRect(X, Y, T, 2);
      if (g(viz(x, y + 1))) c.fillRect(X, Y + T - 2, T, 2);
      if (g(viz(x - 1, y))) c.fillRect(X, Y, 2, T);
      if (g(viz(x + 1, y))) c.fillRect(X + T - 2, Y, 2, T);
    } else if (t === 2) {
      c.fillStyle = (x + y) % 2 ? '#d7c6a8' : '#cdbb9b'; c.fillRect(X, Y, T, T);
      c.fillStyle = '#b8a582'; c.fillRect(X, Y, T, 1); c.fillRect(X, Y, 1, T); c.fillRect(X + 8, Y + 8, T - 8, 1); c.fillRect(X + 8, Y, 1, 8);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(X + 1, Y + 1, 6, 1);
    } else if (t === 3) {
      c.fillStyle = '#3d9be0'; c.fillRect(X, Y, T, T);
      c.fillStyle = '#5bb4f0'; if (rnd() > .5) c.fillRect(X + 3, Y + 5, 6, 1); if (rnd() > .6) c.fillRect(X + 8, Y + 11, 5, 1);
      solido[y * MW + x] = 1;
      c.fillStyle = '#e8d8a8';
      if (viz(x, y - 1) !== 3) { c.fillRect(X, Y, T, 3); c.fillStyle = '#2f84c4'; c.fillRect(X, Y + 3, T, 2); c.fillStyle = '#e8d8a8'; }
      if (viz(x, y + 1) !== 3) c.fillRect(X, Y + T - 2, T, 2);
      if (viz(x - 1, y) !== 3) c.fillRect(X, Y, 2, T);
      if (viz(x + 1, y) !== 3) c.fillRect(X + T - 2, Y, 2, T);
    }
  }
  // fonte com estátua de nota musical
  const fx = 43 * T, fy = 28 * T;
  c.fillStyle = '#8d7b62'; c.fillRect(fx - 2, fy - 2, 4 * T + 4, 4 * T + 4);
  c.fillStyle = '#a8977c'; c.fillRect(fx, fy, 4 * T, 4 * T);
  c.fillStyle = '#3d9be0'; c.fillRect(fx + 4, fy + 4, 4 * T - 8, 4 * T - 8);
  c.fillStyle = '#6cc3f5'; c.fillRect(fx + 6, fy + 6, 10, 2); c.fillRect(fx + 40, fy + 44, 12, 2);
  c.fillStyle = '#8d7b62'; c.fillRect(fx + 26, fy + 26, 12, 12);
  c.fillStyle = CONT; c.fillRect(fx + 33, fy + 6, 4, 24); c.fillRect(fx + 26, fy + 24, 10, 8); c.fillRect(fx + 35, fy + 6, 8, 5);
  c.fillStyle = '#ffcc22'; c.fillRect(fx + 34, fy + 7, 2, 22); c.fillRect(fx + 27, fy + 25, 8, 6); c.fillRect(fx + 36, fy + 7, 6, 3);
  c.fillStyle = '#fff3b0'; c.fillRect(fx + 28, fy + 26, 2, 2);
  for (let y = 28; y < 32; y++) for (let x = 43; x < 47; x++) solido[y * MW + x] = 1;

  PREDIOS.forEach(p => desenharPredio(c, p, solido));

  const livreParaEnfeite = (x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = viz(x + dx, y + dy); if (v !== 0) return false; }
    return !solido[y * MW + x];
  };
  const arvore = (x: number, y: number, grande = rnd() > .5) => {
    const cx = x * T + 8, base = y * T + 15;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cx - 7, base - 2, 14, 3);
    c.fillStyle = CONT; c.fillRect(cx - 3, base - 10, 6, 10);
    c.fillStyle = '#7a4e2d'; c.fillRect(cx - 2, base - 10, 4, 9); c.fillStyle = '#5e3a20'; c.fillRect(cx + 1, base - 10, 1, 9);
    const r = grande ? 9 : 7, cy = base - 13 - r / 2;
    bolha(c, cx, cy, r + 1, '#1d4d1f'); bolha(c, cx, cy, r, '#2f7d32');
    bolha(c, cx - 2, cy - 2, r - 3, '#43a047'); bolha(c, cx - 3, cy - 4, Math.max(2, r - 6), '#66bb6a');
    solido[y * MW + x] = 1;
  };
  for (let x = 0; x < MW; x++) { arvore(x, 0, x % 2 === 0); arvore(x, MH - 1, x % 2 === 1); }
  for (let y = 1; y < MH - 1; y++) { arvore(0, y, y % 2 === 0); arvore(MW - 1, y, y % 2 === 1); }
  // bosques espalhados (só na grama, longe de ruas e prédios)
  for (let i = 0; i < 260; i++) {
    const x = 2 + Math.floor(rnd() * (MW - 4)), y = 2 + Math.floor(rnd() * (MH - 4));
    if (livreParaEnfeite(x, y)) arvore(x, y);
  }
  const arbusto = (x: number, y: number) => {
    const cx = x * T + 8, cy = y * T + 10;
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(cx - 6, cy + 4, 12, 2);
    bolha(c, cx, cy, 6, '#1d4d1f'); bolha(c, cx, cy, 5, '#3d8b37'); bolha(c, cx - 1, cy - 1, 3, '#5cb85c');
    if (rnd() > .5) { c.fillStyle = '#ff6f91'; c.fillRect(cx - 2, cy - 2, 2, 2); c.fillRect(cx + 2, cy + 1, 2, 2); }
    solido[y * MW + x] = 1;
  };
  for (let i = 0; i < 90; i++) { const x = 2 + Math.floor(rnd() * (MW - 4)), y = 2 + Math.floor(rnd() * (MH - 4)); if (livreParaEnfeite(x, y)) arbusto(x, y); }
  const poste = (x: number, y: number) => {
    const X = x * T + 7, Y = y * T;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X - 2, Y + 14, 6, 2);
    c.fillStyle = CONT; c.fillRect(X - 1, Y - 6, 4, 21); c.fillStyle = '#4a4a4a'; c.fillRect(X, Y - 5, 2, 19);
    c.fillStyle = CONT; c.fillRect(X - 3, Y - 11, 8, 7); c.fillStyle = '#ffe082'; c.fillRect(X - 2, Y - 10, 6, 5);
    solido[y * MW + x] = 1;
  };
  POSTES.forEach(([x, y]) => poste(x, y));
  const banco = (x: number, y: number) => { const X = x * T + 1, Y = y * T + 6; c.fillStyle = CONT; c.fillRect(X - 1, Y - 1, 16, 8); c.fillStyle = '#a0683a'; c.fillRect(X, Y, 14, 3); c.fillRect(X, Y + 4, 14, 2); c.fillStyle = '#3b3b3b'; c.fillRect(X + 1, Y + 6, 2, 3); c.fillRect(X + 11, Y + 6, 2, 3); };
  [[39, 25], [49, 25], [39, 34]].forEach(([x, y]) => banco(x, y));
  // área ocupada pelo telão do ranking na praça (quadrante sudeste, fora das ruas)
  for (let y = 33; y <= 35; y++) for (let x = 48; x <= 52; x++) solido[y * MW + x] = 1;
  solido[MAESTRO_QUIZ.y * MW + MAESTRO_QUIZ.x] = 1;
  return { canvas: cv, solido };
}

function desenharPredio(c: CanvasRenderingContext2D, p: Predio, solido: Uint8Array) {
  const X = p.x * T, Y = p.y * T, W = p.w * T, H = p.h * T, tel = T * 2 + (p.h > 8 ? T : 0);
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(X + 4, Y + 6, W + 2, H);
  c.fillStyle = CONT; c.fillRect(X - 1, Y + tel - 1, W + 2, H - tel + 2);
  c.fillStyle = p.parede; c.fillRect(X, Y + tel, W, H - tel);
  c.fillStyle = escurecer(p.parede, .9);
  for (let yy = Y + tel + 5; yy < Y + H; yy += 6) c.fillRect(X, yy, W, 1);
  c.fillStyle = escurecer(p.parede, .8); c.fillRect(X, Y + H - 3, W, 3);
  c.fillStyle = CONT; c.fillRect(X - 5, Y - 1, W + 10, tel + 3);
  c.fillStyle = p.telhado; c.fillRect(X - 4, Y, W + 8, tel + 1);
  c.fillStyle = escurecer(p.telhado, .82);
  for (let yy = Y + 5; yy < Y + tel; yy += 5) c.fillRect(X - 4, yy, W + 8, 1);
  for (let yy = Y; yy < Y + tel; yy += 5) for (let xx = X - 4 + ((yy / 5) % 2) * 4; xx < X + W + 4; xx += 8) c.fillRect(xx, yy, 1, 5);
  c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(X - 4, Y, W + 8, 2);
  c.fillStyle = escurecer(p.telhado, .6); c.fillRect(X - 4, Y + tel, W + 8, 2);
  if (p.id === 'observatorio') { bolha(c, X + W / 2, Y + 4, 14, CONT); bolha(c, X + W / 2, Y + 4, 13, '#b0bec5'); c.fillStyle = '#37474f'; c.fillRect(X + W / 2 - 2, Y - 9, 4, 13); bolha(c, X + W / 2 - 4, Y, 4, '#eceff1'); }
  else if (p.id === 'magias') {
    // Cristal arcano no topo do telhado da Sala das Magias
    const cx = X + W / 2;
    c.fillStyle = CONT;
    c.fillRect(cx - 5, Y - 10, 10, 11);
    c.fillRect(cx - 3, Y - 14, 6, 5);
    c.fillStyle = '#a855f7';
    c.fillRect(cx - 4, Y - 9, 8, 9);
    c.fillRect(cx - 2, Y - 13, 4, 4);
    c.fillStyle = '#fde047';
    c.fillRect(cx - 2, Y - 8, 4, 4);
    c.fillStyle = '#ffffff';
    c.fillRect(cx - 1, Y - 11, 2, 3);
  }
  else { c.fillStyle = CONT; c.fillRect(X + W - 15, Y - 7, 8, 9); c.fillStyle = '#9e6b4a'; c.fillRect(X + W - 14, Y - 6, 6, 7); }
  const janela = (jx: number, jy: number) => {
    c.fillStyle = CONT; c.fillRect(jx - 1, jy - 1, 14, 12);
    c.fillStyle = '#fff5d6'; c.fillRect(jx, jy, 12, 10);
    c.fillStyle = '#ffd36b'; c.fillRect(jx + 1, jy + 1, 10, 8);
    c.fillStyle = CONT; c.fillRect(jx + 5, jy, 2, 10); c.fillRect(jx, jy + 4, 12, 1);
    c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(jx + 1, jy + 1, 3, 2);
    c.fillStyle = escurecer(p.telhado); c.fillRect(jx - 2, jy + 10, 16, 2);
  };
  const jy = Y + tel + 8;
  janela(X + 8, jy); janela(X + W - 20, jy);
  if (p.w >= 10) { janela(X + 28, jy); janela(X + W - 40, jy); }
  const dx = X + W / 2 - 8;
  c.fillStyle = CONT; c.fillRect(dx - 1, Y + H - 22, 18, 22);
  c.fillStyle = '#7a4a26'; c.fillRect(dx, Y + H - 21, 16, 21);
  c.fillStyle = '#5d3519'; c.fillRect(dx + 7, Y + H - 21, 2, 21);
  c.fillStyle = '#ffcc22'; c.fillRect(dx + 11, Y + H - 11, 2, 2);
  c.fillStyle = '#b9a789'; c.fillRect(dx - 3, Y + H, 22, 3);
  c.font = '9px sans-serif'; c.textAlign = 'center';
  c.fillStyle = CONT; c.fillRect(X + W / 2 - 9, Y + tel - 12, 18, 13);
  c.fillStyle = '#fff8f0'; c.fillRect(X + W / 2 - 8, Y + tel - 11, 16, 11);
  c.fillText(p.icone, X + W / 2, Y + tel - 2);
  for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) solido[y * MW + x] = 1;
}

// ===== INTERIOR DOS PRÉDIOS =====
export function montarSala(s: Sala): { canvas: HTMLCanvasElement; solido: Uint8Array } {
  const cv = document.createElement('canvas');
  cv.width = s.w * T; cv.height = s.h * T;
  const c = cv.getContext('2d')!;
  const solido = new Uint8Array(s.w * s.h);
  // piso de tábuas
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    c.fillStyle = (x + Math.floor(y / 1)) % 3 === 0 ? escurecer(s.piso, .94) : s.piso; c.fillRect(x * T, y * T, T, T);
    c.fillStyle = escurecer(s.piso, .8); c.fillRect(x * T, y * T + T - 1, T, 1);
    if ((x + y) % 2 === 0) c.fillRect(x * T + 8, y * T, 1, T - 1);
  }
  // paredes
  c.fillStyle = s.parede; c.fillRect(0, 0, s.w * T, T * 2.5);
  c.fillStyle = escurecer(s.parede, .9); for (let x = 0; x < s.w * T; x += 12) c.fillRect(x, 0, 1, T * 2.5);
  c.fillStyle = escurecer(s.parede, .7); c.fillRect(0, T * 2.5 - 3, s.w * T, 3);
  c.fillStyle = CONT; c.fillRect(0, 0, s.w * T, 2); c.fillRect(0, 0, 3, s.h * T); c.fillRect(s.w * T - 3, 0, 3, s.h * T); c.fillRect(0, s.h * T - 3, s.w * T, 3);
  for (let x = 0; x < s.w; x++) { solido[x] = 1; solido[s.w + x] = 1; solido[2 * s.w + x] = 1; solido[(s.h - 1) * s.w + x] = 1; }
  s.npcs.forEach(n => { solido[n.y * s.w + n.x] = 1; });
  for (let y = 0; y < s.h; y++) { solido[y * s.w] = 1; solido[y * s.w + s.w - 1] = 1; }
  // porta de saída embaixo
  const px = Math.floor(s.w / 2) - 1;
  solido[(s.h - 1) * s.w + px] = 0; solido[(s.h - 1) * s.w + px + 1] = 0;
  c.fillStyle = '#5d3519'; c.fillRect(px * T, (s.h - 1) * T - 2, T * 2, T + 2);
  c.fillStyle = '#ffcc22'; c.fillRect(px * T + 4, (s.h - 1) * T + 4, T * 2 - 8, 3);
  // tapete
  const tw = Math.floor(s.w / 2), th = 4, tx = Math.floor((s.w - tw) / 2) * T, ty = 4 * T;
  c.fillStyle = CONT; c.fillRect(tx - 1, ty - 1, tw * T + 2, th * T + 2);
  c.fillStyle = '#c62828'; c.fillRect(tx, ty, tw * T, th * T);
  c.fillStyle = '#ffcc22'; c.fillRect(tx + 4, ty + 4, tw * T - 8, 2); c.fillRect(tx + 4, ty + th * T - 6, tw * T - 8, 2);
  // quadros e móveis temáticos na parede
  const quadro = (x: number, cor: string, simbolo: string) => {
    c.fillStyle = CONT; c.fillRect(x - 1, 7, 22, 18); c.fillStyle = '#a0683a'; c.fillRect(x, 8, 20, 16);
    c.fillStyle = cor; c.fillRect(x + 2, 10, 16, 12);
    c.font = '9px sans-serif'; c.textAlign = 'center'; c.fillText(simbolo, x + 10, 20);
  };
  const simbolos: Record<string, string[]> = { ritmo: ['🥁', '🎶'], acordes: ['🎸', '🎹'], observatorio: ['⭐', '🌙'], palco: ['🎤', '✨'], escola: ['📚', '🎼'], loja: ['🛍️', '👕'], magias: ['🔮', '⚒️'], casa: ['🖼️', '🪴'] };
  const sb = simbolos[s.id] || ['🎵', '🎵'];
  quadro(T * 2, '#fff3e0', sb[0]); quadro(s.w * T - T * 2 - 20, '#e3f2fd', sb[1]);
  // móveis nos cantos
  const movel = (x: number, y: number, w: number, h: number, cor: string) => {
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x * T + 2, y * T + 3, w * T, h * T);
    c.fillStyle = CONT; c.fillRect(x * T - 1, y * T - 1, w * T + 2, h * T + 2);
    c.fillStyle = cor; c.fillRect(x * T, y * T, w * T, h * T);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x * T, y * T, w * T, 2);
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) solido[yy * s.w + xx] = 1;
  };
  movel(1, 2, 2, 1, '#8d6e63'); movel(s.w - 3, 2, 2, 1, '#8d6e63');
  if (s.id === 'palco') { c.fillStyle = '#4a148c'; c.fillRect(3 * T, 2.5 * T, (s.w - 6) * T, T * 1.2); for (let i = 0; i < 6; i++) bolha(c, (4 + i * 2) * T, 3 * T, 3, '#fff59d'); }
  if (s.id === 'observatorio') { c.fillStyle = '#1a237e'; c.fillRect(T * 5, 2, (s.w - 10) * T, T * 2.3); for (let i = 0; i < 14; i++) { c.fillStyle = '#fff'; c.fillRect(T * 5 + ((i * 37) % ((s.w - 10) * T)), 4 + ((i * 13) % 30), 1, 1); } }
  if (s.id === 'magias') {
    // Mesa rúnica à esquerda (Arquimaga) e bigorna à direita (Ferreiro)
    c.fillStyle = '#6d28d9'; c.fillRect(tx + 2, ty + 2, tw * T - 4, th * T - 4);
    c.fillStyle = '#fde047'; c.fillRect(tx + 6, ty + 6, tw * T - 12, 2); c.fillRect(tx + 6, ty + th * T - 8, tw * T - 12, 2);
    // Bigorna da forja no canto superior direito
    c.fillStyle = CONT; c.fillRect(12 * T, 3 * T + 2, 16, 10);
    c.fillStyle = '#64748b'; c.fillRect(12 * T + 1, 3 * T + 3, 14, 4);
    c.fillStyle = '#334155'; c.fillRect(12 * T + 4, 3 * T + 7, 8, 4);
    // Estante de livros mágicos à esquerda
    c.fillStyle = CONT; c.fillRect(3 * T, 2.5 * T, 16, 12);
    c.fillStyle = '#5b21b6'; c.fillRect(3 * T + 1, 2.5 * T + 1, 14, 10);
    c.fillStyle = '#facc15'; c.fillRect(3 * T + 2, 2.5 * T + 3, 3, 6);
    c.fillStyle = '#38bdf8'; c.fillRect(3 * T + 6, 2.5 * T + 3, 3, 6);
    c.fillStyle = '#f472b6'; c.fillRect(3 * T + 10, 2.5 * T + 3, 3, 6);
  }
  // vasos de planta
  [[1, s.h - 2], [s.w - 2, s.h - 2]].forEach(([x, y]) => { c.fillStyle = '#8d4f2b'; c.fillRect(x * T + 4, y * T + 8, 8, 7); bolha(c, x * T + 8, y * T + 5, 5, '#2e7d32'); bolha(c, x * T + 7, y * T + 4, 2, '#66bb6a'); solido[y * s.w + x] = 1; });
  return { canvas: cv, solido };
}
