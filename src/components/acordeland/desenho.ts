// Desenho da Accord Land: tudo feito com retângulos em canvas (sem imagens).
// O cenário é desenhado UMA vez num canvas fora da tela; no jogo só se copia o pedaço visível.

import { obterArma, type ClasseId } from './classes';
import { desenharArmaInstrumento } from './armasDesenho';
import { ARMADURAS } from './armaduras';
const ARMADURAS_POR_ID = new Map(ARMADURAS.map(a => [a.id, a]));

export type Visual = {
  pele: string;
  cabelo: number;
  corCabelo: string;
  camisa: string;
  calca: string;
  olhos: number;
  barba?: number;
  costas?: string;
  armadura?: { capacete?: string; peito?: string; botas?: string };
};
export type Predio = { id: string; nome: string; icone: string; x: number; y: number; w: number; h: number; parede: string; telhado: string };
export type Npc = { nome: string; fala: string; acao: string; rotulo: string; visual: Visual; x: number; y: number };
export type Sala = { id: string; nome: string; w: number; h: number; piso: string; parede: string; npcs: Npc[] };

export const T = 16;
export const MW = 140, MH = 90;
const CONT = '#1d120d';

export type RegiaoId = 'vila' | 'floresta' | 'lago' | 'ruinas';
export type RegiaoInfo = {
  id: RegiaoId;
  nome: string;
  icone: string;
  cor: string;
  multHp: number;
  multDano: number;
  multXp: number;
  multCoins: number;
  chanceRaid: number;
};
export type PlacaRegiao = {
  x: number;
  y: number;
  titulo: string;
  subtitulo?: string;
  cor: string;
};

export const REGIOES_INFO: Record<RegiaoId, RegiaoInfo> = {
  vila: {
    id: 'vila',
    nome: 'Vila Central',
    icone: '🏘️',
    cor: '#fde047',
    multHp: 1,
    multDano: 1,
    multXp: 1,
    multCoins: 1,
    chanceRaid: 0.14,
  },
  floresta: {
    id: 'floresta',
    nome: 'Floresta dos Acordes',
    icone: '🌲',
    cor: '#4ade80',
    multHp: 1.5,
    multDano: 1.32,
    multXp: 1.5,
    multCoins: 1.45,
    chanceRaid: 0.22,
  },
  lago: {
    id: 'lago',
    nome: 'Lago Harmônico',
    icone: '🌊',
    cor: '#38bdf8',
    multHp: 1.38,
    multDano: 1.25,
    multXp: 1.4,
    multCoins: 1.35,
    chanceRaid: 0.2,
  },
  ruinas: {
    id: 'ruinas',
    nome: 'Ruínas do Silêncio',
    icone: '🏛️',
    cor: '#c084fc',
    multHp: 1.9,
    multDano: 1.55,
    multXp: 1.95,
    multCoins: 1.85,
    chanceRaid: 0.3,
  },
};

export const ARENA_BOSS = {
  cx: 116,
  cy: 28,
  x: 116 * T,
  y: 28 * T,
  raioBlocos: 11,
  raioPx: 11 * T,
};

export const PLACAS_REGIOES: PlacaRegiao[] = [
  { x: 42, y: 58, titulo: '🌲 Floresta dos Acordes', subtitulo: 'Cidade Segura 🛡️', cor: '#4ade80' },
  { x: 48, y: 57, titulo: '🏘️ Vila Central', subtitulo: 'Cidade Segura 🛡️', cor: '#fde047' },
  { x: 61, y: 70, titulo: '🌊 Lago Harmônico', subtitulo: 'Cidade Segura 🛡️', cor: '#38bdf8' },
  { x: 92, y: 26, titulo: '🏛️ Ruínas Antigas', subtitulo: 'Sem PVP 🛡️', cor: '#c084fc' },
  { x: 88, y: 33, titulo: '🏘️ Vila Central', subtitulo: 'Cidade Segura 🛡️', cor: '#fde047' },
  { x: 103, y: 26, titulo: '👑 Bosses nas Lands', subtitulo: 'Pântano · Deserto · Picos', cor: '#facc15' },
];

export function obterRegiaoPorBloco(tx: number, ty: number): RegiaoId {
  if (tx >= 90 && ty < 58) return 'ruinas';
  if (ty >= 58 && tx < 57) return 'floresta';
  if (ty >= 58 && tx >= 57) return 'lago';
  return 'vila';
}

export function obterRegiao(xPx: number, yPx: number): RegiaoInfo {
  return REGIOES_INFO[obterRegiaoPorBloco(xPx / T, yPx / T)];
}

export function estaNaArenaBoss(xPx: number, yPx: number, margemPx = 0): boolean {
  return Math.hypot(xPx - ARENA_BOSS.x, yPx - ARENA_BOSS.y) <= ARENA_BOSS.raioPx + margemPx;
}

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
export const POSTES: [number, number][] = [
  [34, 26], [55, 26], [42, 36], [54, 36], [20, 27], [70, 27], [20, 32], [70, 32],
  [86, 27], [96, 27], [42, 64], [47, 70], [64, 71], [100, 71], [113, 56], [118, 44],
  [105, 22], [105, 34], [127, 22], [127, 34], [116, 15], [112, 41], [119, 41],
];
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
    { nome: 'Seu Zé', fala: 'Bem-vindo à Loja de Visual! Peles, cabelos, barbas e asas!', acao: 'loja_visual', rotulo: 'Abrir Loja', visual: { ...npcV('#f9d7b5', 12, '#f5f5f5', '#1b8a4a'), olhos: 2, barba: 5 }, x: 7, y: 4 },
  ] },
  magias: { id: 'magias', nome: 'Sala das Magias', w: 16, h: 11, piso: '#4b326d', parede: '#ede7ff', npcs: [
    { nome: 'Arquimaga Clave', fala: 'Quer aprender novas magias e equipar seu grimório?', acao: 'magias', rotulo: 'Abrir Magias', visual: npcV('#f9d7b5', 2, '#d8b4fe', '#6d28d9', '#312e81'), x: 5, y: 5 },
    { nome: 'Ferreiro Bemol', fala: 'Trago armas lendárias forjadas no som! Quer ver?', acao: 'forja', rotulo: 'Abrir Forja', visual: npcV('#c68642', 1, '#2b2118', '#c2410c', '#292524'), x: 11, y: 5 },
  ] },
  casa: { id: 'casa', nome: 'Sua Casa', w: 14, h: 10, piso: '#b98a62', parede: '#f1dfd3', npcs: [] },
};

// Acessório de costas: fica atrás quando de frente (dir=0) e bem visível de costas (dir=2) ou de lado (dir=1/3).
function desenharCostasBoneco(
  R: (cx: number, cy: number, w: number, h: number, cor: string) => void,
  costas: string | undefined,
  dir: number,
  passo: number,
) {
  if (!costas) return;
  const t = performance.now();
  const flap = Math.sin(t / 280 + passo) * 1.1;
  // Quando de lado: desloca para o lado das costas do personagem (dir=1 olha esq -> costas na dir; dir=3 olha dir -> costas na esq)
  const side = dir === 1 ? 4.5 : dir === 3 ? -4.5 : 0;

  if (costas === 'asas_anjo') {
    if (dir === 1 || dir === 3) {
      const sx = dir === 1 ? 9 : -5;
      R(sx - 0.5, 6.5 + flap, 8.5, 9, CONT);
      R(sx, 7 + flap, 7.5, 7.5, '#ffffff');
      R(sx + 1, 9 + flap, 5.5, 5, '#e0f2fe');
      R(sx + 2, 13 + flap, 4, 3, '#bae6fd');
      return;
    }
    R(-8.5, 5.5 + flap, 9, 9.5, CONT);
    R(11.5, 5.5 + flap, 9, 9.5, CONT);
    R(-8, 6 + flap, 8, 8, '#ffffff');
    R(12, 6 + flap, 8, 8, '#ffffff');
    R(-7, 8.5 + flap, 6.5, 5, '#e0f2fe');
    R(12.5, 8.5 + flap, 6.5, 5, '#e0f2fe');
    R(-5, 13 + flap, 4.5, 3, '#bae6fd');
    R(12.5, 13 + flap, 4.5, 3, '#bae6fd');
    return;
  }

  if (costas === 'asas_demonio') {
    if (dir === 1 || dir === 3) {
      const sx = dir === 1 ? 9 : -5.5;
      R(sx - 0.5, 5.5 + flap, 9, 9.5, CONT);
      R(sx, 6.5 + flap, 8, 7, '#7f1d1d');
      R(sx + 1, 8 + flap, 6, 4.5, '#dc2626');
      R(sx + (dir === 1 ? 6.5 : 0), 4.5 + flap, 2, 3, '#1d120d');
      return;
    }
    R(-9.5, 5 + flap, 10, 9.5, CONT);
    R(11.5, 5 + flap, 10, 9.5, CONT);
    R(-9, 6 + flap, 9, 7.5, '#7f1d1d');
    R(12, 6 + flap, 9, 7.5, '#7f1d1d');
    R(-7.5, 7.5 + flap, 6.5, 4.5, '#dc2626');
    R(13, 7.5 + flap, 6.5, 4.5, '#dc2626');
    R(-9.5, 4 + flap, 2.5, 2.5, CONT);
    R(19, 4 + flap, 2.5, 2.5, CONT);
    return;
  }

  if (costas === 'asas_dragao') {
    if (dir === 1 || dir === 3) {
      const sx = dir === 1 ? 8.5 : -6.5;
      R(sx - 0.5, 4.5 + flap, 10.5, 11, CONT);
      R(sx, 5.5 + flap, 9.5, 9, '#0f766e');
      R(sx + 1, 7.5 + flap, 7, 5.5, '#2dd4bf');
      R(sx, 5.5 + flap, 9.5, 1.5, '#facc15');
      return;
    }
    R(-10.5, 4 + flap, 11, 11.5, CONT);
    R(11.5, 4 + flap, 11, 11.5, CONT);
    R(-10, 5 + flap, 10, 9.5, '#0f766e');
    R(12, 5 + flap, 10, 9.5, '#0f766e');
    R(-8.5, 7 + flap, 7.5, 6, '#2dd4bf');
    R(13, 7 + flap, 7.5, 6, '#2dd4bf');
    R(-10, 4.5 + flap, 9.5, 1.8, '#facc15');
    R(12.5, 4.5 + flap, 9.5, 1.8, '#facc15');
    return;
  }

  if (costas === 'capa_maestro') {
    const sway = Math.sin(passo) * 0.9;
    if (dir === 1 || dir === 3) {
      const sx = dir === 1 ? 8.5 : -2.5;
      R(sx - 0.5, 10.5, 6, 10.5, CONT);
      R(sx, 11, 5, 9.5, '#b91c1c');
      R(sx, 19, 5, 1.5, '#facc15');
      return;
    }
    R(-1 + sway, 10.5, 14, 11, CONT);
    R(-0.5 + sway, 11, 13, 10, '#b91c1c');
    R(0.5 + sway, 11, 11, 8, '#dc2626');
    R(-0.5 + sway, 19.5, 13, 1.5, '#facc15');
    R(1, 10.5, 2, 1.5, '#fde047');
    R(9, 10.5, 2, 1.5, '#fde047');
    return;
  }

  if (costas === 'mochila') {
    const ox = dir === 1 ? 7.5 : dir === 3 ? -3.5 : 1.5;
    const w = dir === 1 || dir === 3 ? 6 : 9;
    R(ox - 0.5, 10.5, w + 1, 8.5, CONT);
    R(ox, 11, w, 7.5, '#b45309');
    R(ox, 11, w, 2.5, '#d97706');
    R(ox + 1, 14.5, Math.max(2, w - 2), 3, '#92400e');
    R(ox + Math.floor(w / 2) - 0.5, 13.5, 2, 1.5, '#fde047');
    return;
  }

  if (costas === 'violao') {
    const ox = side;
    // Braço do violão aparecendo acima do ombro direito
    R(8.5 + ox, 3, 3.5, 9, CONT);
    R(9 + ox, 3.5, 2.5, 8, '#78350f');
    R(8.5 + ox, 2, 4, 2, '#451a03');
    R(9.2 + ox, 2.4, 1, 1, '#fde047');
    R(11 + ox, 2.4, 1, 1, '#fde047');
    // Corpo acústico diagonal nas costas
    R(0.5 + ox, 11, 9, 8.5, CONT);
    R(1 + ox, 11.5, 8, 7.5, '#d97706');
    R(2 + ox, 12.5, 6, 5.5, '#f59e0b');
    R(3.5 + ox, 13.5, 3, 3, '#451a03');
    R(3.5 + ox, 17, 3, 1, '#78350f');
    return;
  }

  if (costas === 'guitarra') {
    const ox = side;
    R(9 + ox, 2, 3, 10, CONT);
    R(9.5 + ox, 2.5, 2, 9, '#334155');
    R(9 + ox, 1, 3.5, 2, '#ef4444');
    // Corpo elétrico estiloso
    R(-0.5 + ox, 11.5, 10, 8, CONT);
    R(0 + ox, 12, 9, 7, '#dc2626');
    R(1 + ox, 12.5, 6, 4.5, '#ef4444');
    R(3 + ox, 13.5, 3.5, 4, '#f8fafc');
    R(4 + ox, 14.5, 1.5, 2, '#1e293b');
    return;
  }

  if (costas === 'teclado') {
    const ox = side;
    R(-1.5 + ox, 10.5, 15, 6.5, CONT);
    R(-1 + ox, 11, 14, 5.5, '#1e293b');
    R(0 + ox, 12.5, 12, 3.2, '#f8fafc');
    R(1.5 + ox, 12.5, 1.3, 2, '#0f172a');
    R(4 + ox, 12.5, 1.3, 2, '#0f172a');
    R(7 + ox, 12.5, 1.3, 2, '#0f172a');
    R(9.5 + ox, 12.5, 1.3, 2, '#0f172a');
    R(1 + ox, 11.4, 2, 0.8, '#38bdf8');
    R(4 + ox, 11.4, 2, 0.8, '#f43f5e');
    return;
  }

  if (costas === 'jetpack') {
    const ox = dir === 1 ? 8 : dir === 3 ? -4 : 0;
    const chama = (Math.floor(t / 90) % 2) ? 3.2 : 2.1;
    if (dir === 1 || dir === 3) {
      R(ox - 0.5, 10, 6.5, 8.5, CONT);
      R(ox, 10.5, 5.5, 7.5, '#94a3b8');
      R(ox + 1, 11.5, 3.5, 4.5, '#e2e8f0');
      R(ox + 1.5, 12.5, 2.5, 2, '#38bdf8');
      R(ox + 1, 18.5, 3.5, chama, '#f97316');
      R(ox + 1.8, 18.5, 1.8, chama * 0.65, '#fef08a');
      return;
    }
    R(-0.5, 10, 5, 8.5, CONT);
    R(7.5, 10, 5, 8.5, CONT);
    R(0, 10.5, 4, 7.5, '#94a3b8');
    R(8, 10.5, 4, 7.5, '#94a3b8');
    R(1, 11.5, 2, 5, '#e2e8f0');
    R(9, 11.5, 2, 5, '#e2e8f0');
    R(4, 12, 4, 3.5, '#38bdf8');
    R(0.5, 18.5, 3, chama, '#f97316');
    R(8.5, 18.5, 3, chama, '#f97316');
    R(1.2, 18.5, 1.6, chama * 0.65, '#fef08a');
    R(9.2, 18.5, 1.6, chama * 0.65, '#fef08a');
    return;
  }

  if (costas === 'aura_notas') {
    const a = t / 520;
    const cores = ['#fde047', '#38bdf8', '#f472b6'];
    for (let i = 0; i < 3; i++) {
      const ang = a + (i * Math.PI * 2) / 3;
      const nx = 6 + Math.cos(ang) * 10.5;
      const ny = 10 + Math.sin(ang) * 5.5;
      R(nx - 1.5, ny - 1, 3, 2.5, CONT);
      R(nx + 0.5, ny - 4.5, 1.5, 4.5, CONT);
      R(nx - 1, ny - 0.5, 2, 1.6, cores[i]);
      R(nx + 0.8, ny - 4, 1, 4, cores[i]);
      R(nx + 1.2, ny - 4.2, 2.2, 1.2, cores[i]);
    }
  }
}

// Bonequinho quadradinho com contorno escuro e sombreado (x,y = pés)
export function desenharBoneco(c: CanvasRenderingContext2D, v: Visual, x: number, y: number, dir: number, passo: number, s = 1) {
  const bob = Math.abs(Math.sin(passo)) * 1.2 * s;
  const px = Math.round(x - 6 * s), py = Math.round(y - 23 * s - bob);
  const R = (cx: number, cy: number, w: number, h: number, cor: string) => { c.fillStyle = cor; c.fillRect(px + cx * s, py + cy * s, w * s, h * s); };
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x - 6 * s, y - 1.5 * s, 12 * s, 3 * s);
  // Acessório de costas ATRÁS do corpo quando olhando de frente (dir=0)
  if (v.costas && dir === 0 && v.costas !== 'aura_notas') {
    desenharCostasBoneco(R, v.costas, dir, passo);
  }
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
  const cc = v.corCabelo, ce = escurecer(cc);
  if (dir !== 2) {
    const ox = dir === 1 ? -1.5 : dir === 3 ? 1.5 : 0;
    if (v.olhos === 1) {
      // Fechadinhos
      R(2.5 + ox, 5, 2.5, 1, '#1a0f0a'); R(7 + ox, 5, 2.5, 1, '#1a0f0a');
    } else if (v.olhos === 2) {
      // Óculos
      R(2.5 + ox, 4.2, 2.2, 2.5, '#1a0f0a'); R(7.2 + ox, 4.2, 2.2, 2.5, '#1a0f0a');
      R(2.5 + ox, 4.2, 1, 1, '#fff'); R(7.2 + ox, 4.2, 1, 1, '#fff');
      R(1.5 + ox, 3.2, 4.2, 0.8, '#334155'); R(6.3 + ox, 3.2, 4.2, 0.8, '#334155');
      R(1.5 + ox, 6.7, 4.2, 0.8, '#334155'); R(6.3 + ox, 6.7, 4.2, 0.8, '#334155');
      R(1.5 + ox, 3.2, 0.8, 4.3, '#334155'); R(4.9 + ox, 3.2, 0.8, 4.3, '#334155');
      R(6.3 + ox, 3.2, 0.8, 4.3, '#334155'); R(9.7 + ox, 3.2, 0.8, 4.3, '#334155');
      R(5.5 + ox, 4.5, 1, 0.8, '#334155');
      R(2.2 + ox, 4, 3, 2.4, 'rgba(125,211,252,0.22)'); R(7 + ox, 4, 3, 2.4, 'rgba(125,211,252,0.22)');
    } else if (v.olhos === 3) {
      // Óculos escuros
      R(1.2 + ox, 3.4, 4.5, 3.6, '#0f172a'); R(6.3 + ox, 3.4, 4.5, 3.6, '#0f172a');
      R(5.5 + ox, 4.4, 1.2, 1, '#0f172a');
      R(2 + ox, 4, 1.5, 1, 'rgba(255,255,255,0.65)'); R(7.1 + ox, 4, 1.5, 1, 'rgba(255,255,255,0.65)');
    } else if (v.olhos === 4) {
      // Olhos brilhantes
      R(2.2 + ox, 3.5, 3, 3.6, '#0c4a6e'); R(6.8 + ox, 3.5, 3, 3.6, '#0c4a6e');
      R(2.6 + ox, 4.5, 2.2, 2.2, '#38bdf8'); R(7.2 + ox, 4.5, 2.2, 2.2, '#38bdf8');
      R(2.4 + ox, 3.8, 1.4, 1.4, '#ffffff'); R(7 + ox, 3.8, 1.4, 1.4, '#ffffff');
      R(4 + ox, 5.8, 0.9, 0.9, '#e0f2fe'); R(8.6 + ox, 5.8, 0.9, 0.9, '#e0f2fe');
    } else if (v.olhos === 5) {
      // Piscando
      R(2.5 + ox, 4, 2.5, 3, '#1a0f0a'); R(2.5 + ox, 4, 1, 1, '#fff');
      R(6.8 + ox, 5, 2.8, 1, '#1a0f0a'); R(7.2 + ox, 4.2, 2, 0.9, '#1a0f0a');
    } else if (v.olhos === 6) {
      // Estrelinhas
      R(2 + ox, 4.5, 3.4, 1.4, '#f59e0b'); R(3 + ox, 3.5, 1.4, 3.4, '#f59e0b');
      R(3 + ox, 4.5, 1.4, 1.4, '#fef08a');
      R(6.6 + ox, 4.5, 3.4, 1.4, '#f59e0b'); R(7.6 + ox, 3.5, 1.4, 3.4, '#f59e0b');
      R(7.6 + ox, 4.5, 1.4, 1.4, '#fef08a');
    } else {
      R(2.5 + ox, 4, 2.5, 3, '#1a0f0a'); R(7 + ox, 4, 2.5, 3, '#1a0f0a'); R(2.5 + ox, 4, 1, 1, '#fff'); R(7 + ox, 4, 1, 1, '#fff');
    }
    R(1.5 + ox, 7.5, 1.5, 1, 'rgba(255,120,120,.55)'); R(9 + ox, 7.5, 1.5, 1, 'rgba(255,120,120,.55)');
    R(5 + ox, 8, 2, 1, '#7a3b2e');

    // Barbas (1=bigode, 2=cavanhaque, 3=barba cheia, 4=barba lenhador, 5=bigode maestro)
    const barba = v.barba || 0;
    if (barba === 1) {
      R(2.8 + ox, 7.1, 6.4, 1.3, ce);
      R(3.3 + ox, 6.9, 5.4, 1, cc);
    } else if (barba === 2) {
      R(3.2 + ox, 7.1, 5.6, 1.2, cc);
      R(3.8 + ox, 9, 4.4, 2.3, ce);
      R(4.2 + ox, 9.2, 3.6, 1.6, cc);
    } else if (barba === 3) {
      R(0.5 + ox * 0.6, 7.5, 11, 4, CONT);
      R(1 + ox * 0.6, 7.8, 10, 3.4, cc);
      R(1 + ox * 0.6, 10, 10, 1.2, ce);
      R(4.5 + ox, 8.2, 3, 0.9, v.pele);
    } else if (barba === 4) {
      R(0.2 + ox * 0.6, 7.3, 11.6, 6.8, CONT);
      R(0.8 + ox * 0.6, 7.8, 10.4, 5.8, cc);
      R(1.8 + ox * 0.6, 11.5, 8.4, 2.2, ce);
      R(4.5 + ox, 8.2, 3, 0.9, v.pele);
    } else if (barba === 5) {
      R(1.5 + ox, 7, 9, 1.4, CONT);
      R(2 + ox, 7.1, 8, 1.1, cc);
      R(1 + ox, 6.2, 1.6, 1.6, cc);
      R(9.4 + ox, 6.2, 1.6, 1.6, cc);
    }
  }
  if (v.cabelo === 0) { R(-0.5, -1.5, 13, 4.5, CONT); R(0, -1, 12, 3.5, cc); R(0, 1.5, 12, 1, ce); }
  else if (v.cabelo === 1) { R(-0.5, -1.5, 13, 4, CONT); R(1.5, -4.5, 9, 3.5, CONT); R(0, -1, 12, 3, cc); R(2, -4, 8, 3, cc); R(2, -4, 8, 1, 'rgba(255,255,255,.25)'); }
  else if (v.cabelo === 2) { R(-1.5, -1.5, 15, 4.5, CONT); R(-1.5, 2, 3, 11, CONT); R(10.5, 2, 3, 11, CONT); R(-1, -1, 14, 3.5, cc); R(-1, 2, 2, 10.5, cc); R(11, 2, 2, 10.5, cc); }
  else if (v.cabelo === 3) { R(3.5, -5.5, 5, 7.5, CONT); R(4, -5, 4, 7, cc); R(4, -5, 4, 1, 'rgba(255,255,255,.3)'); }
  else if (v.cabelo === 5) {
    // Black Power
    R(-3, -4.5, 18, 9.5, CONT); R(-1.5, -6, 15, 2.5, CONT);
    R(-2.5, -4, 17, 8.5, cc); R(-1, -5.5, 14, 2, cc);
    R(-2.5, 2, 17, 2.5, ce); R(0, -4.5, 8, 1.5, 'rgba(255,255,255,.18)');
  } else if (v.cabelo === 6) {
    // Rabo de Cavalo
    R(-0.5, -1.5, 13, 4.5, CONT); R(0, -1, 12, 3.5, cc); R(0, 1.5, 12, 1, ce);
    const rx = dir === 3 ? -3.5 : 11.5;
    if (dir === 2) { R(3.5, 4, 5, 9, CONT); R(4, 4.5, 4, 8, cc); R(4, 4, 4, 1.4, '#f43f5e'); }
    else { R(rx, 0, 3.5, 9.5, CONT); R(rx + 0.5, 0.5, 2.5, 8.5, cc); R(rx + 0.5, 0.8, 2.5, 1.2, '#f43f5e'); }
  } else if (v.cabelo === 7) {
    // Tranças
    R(-1, -1.5, 14, 4.5, CONT); R(-0.5, -1, 13, 3.5, cc);
    R(-2, 2, 3, 10, CONT); R(11, 2, 3, 10, CONT);
    R(-1.5, 2.5, 2, 9, cc); R(11.5, 2.5, 2, 9, cc);
    R(-1.5, 4.5, 2, 1.2, ce); R(-1.5, 7.5, 2, 1.2, ce);
    R(11.5, 4.5, 2, 1.2, ce); R(11.5, 7.5, 2, 1.2, ce);
    R(-1.5, 10.5, 2, 1.3, '#facc15'); R(11.5, 10.5, 2, 1.3, '#facc15');
  } else if (v.cabelo === 8) {
    // Coque
    R(-0.5, -1.5, 13, 4.2, CONT); R(0, -1, 12, 3.2, cc);
    R(3, -5.5, 6, 4.5, CONT); R(3.5, -5, 5, 3.5, cc); R(3.5, -2.5, 5, 1, '#f472b6');
  } else if (v.cabelo === 9) {
    // Franja Emo
    R(-1, -2, 14, 5, CONT); R(-0.5, -1.5, 13, 4, cc);
    if (dir !== 2) {
      R(0, 1.5, 7.5, 3, cc); R(0, 3.5, 5, 2.2, ce); R(10, 1.5, 2.5, 5, cc);
    }
  } else if (v.cabelo === 10) {
    // Espetado
    R(-0.5, -1.5, 13, 4, CONT);
    R(0, -5, 3, 4, CONT); R(4.5, -6, 3.5, 5, CONT); R(9, -5, 3, 4, CONT);
    R(0, -1, 12, 3, cc);
    R(0.5, -4.5, 2, 3.8, cc); R(5, -5.5, 2.5, 4.8, cc); R(9.5, -4.5, 2, 3.8, cc);
    R(5, -5.5, 2.5, 1, 'rgba(255,255,255,.3)');
  } else if (v.cabelo === 11) {
    // Longo Ondulado
    R(-2, -1.8, 16, 5, CONT);
    R(-2.5, 2.5, 3.5, 12.5, CONT); R(11, 2.5, 3.5, 12.5, CONT);
    R(-1.5, -1.2, 15, 4, cc);
    R(-2, 2.5, 2.5, 11.8, cc); R(11.5, 2.5, 2.5, 11.8, cc);
    R(-2.5, 6, 2, 3, ce); R(12.5, 6, 2, 3, ce);
    R(-2.5, 11, 2, 3, cc); R(12.5, 11, 2, 3, cc);
  } else if (v.cabelo === 12) {
    // Raspado Lateral
    R(1.5, -3.5, 9, 5.5, CONT);
    R(2, -3, 8, 4.5, cc);
    R(2, -3, 8, 1, 'rgba(255,255,255,.25)');
    R(0, 0, 1.5, 3, ce); R(10.5, 0, 1.5, 3, ce);
  } else if (v.cabelo === 13) {
    // Cabelo Rockstar / Chama
    R(-1.5, -2.5, 15, 5, CONT);
    R(-1, -6.5, 4, 4.5, CONT); R(3.5, -7.5, 5, 5.5, CONT); R(9, -6.5, 4, 4.5, CONT);
    R(-1, -2, 14, 4, cc);
    R(-0.5, -6, 3, 4.2, cc); R(4, -7, 4, 5.2, cc); R(9.5, -6, 3, 4.2, cc);
    R(4.5, -6.5, 3, 1.6, '#fde047'); R(0, -5.5, 2, 1.2, '#fde047'); R(10, -5.5, 2, 1.2, '#fde047');
  }
  if (dir === 2 && v.cabelo !== 4) {
    if (v.cabelo === 11) { R(-1.5, 0, 15, 14, cc); R(-1.5, 11, 15, 3, ce); }
    else if (v.cabelo === 2 || v.cabelo === 7) { R(-1, 0, 14, 11, cc); R(-1, 8.5, 14, 2.5, ce); }
    else { R(0, 0, 12, 8, cc); R(0, 6, 12, 2, ce); }
    if (v.cabelo === 6) { R(3.5, 4, 5, 9, CONT); R(4, 4.5, 4, 8, cc); R(4, 4, 4, 1.4, '#f43f5e'); }
  }
  // Peças de armadura: silhuetas próprias que continuam legíveis na escala 1.
  const equip = v.armadura;
  if (equip) {
    const paletas = {
      comum: ['#64748b', '#cbd5e1', '#334155'],
      rara: ['#2563eb', '#93c5fd', '#172554'],
      epica: ['#9333ea', '#e9d5ff', '#4c1d95'],
      lendaria: ['#eab308', '#fef08a', '#78350f'],
    } as const;
    const desenhoPeca = (id: string | undefined, peca: 'capacete' | 'peito' | 'botas') => {
      const a = ARMADURAS_POR_ID.get(id || '');
      if (!a || a.peca !== peca) return;
      const [cor, luz, sombra] = paletas[a.raridade];
      const tema = a.id.split('_')[1];
      if (peca === 'capacete') {
        R(-1, -3, 14, 5, CONT); R(0, -2.5, 12, 3.5, cor);
        if (tema === 'fone') { R(-2, 0, 3, 7, sombra); R(11, 0, 3, 7, sombra); R(-1.5, 1, 2, 4, luz); R(11.5, 1, 2, 4, luz); }
        else if (tema === 'maestro') { R(1, -5, 10, 3, sombra); R(2, -4.5, 8, 2, cor); R(5, -4, 2, 2, luz); }
        else if (tema === 'clave') { R(1, -5, 2, 3, luz); R(5, -6, 2, 4, luz); R(9, -5, 2, 3, luz); }
        else if (tema === 'rock') { R(0, -4, 12, 2, sombra); R(3, -4, 2, 2, luz); R(8, -4, 2, 2, luz); }
        else { R(2, -5, 8, 3, cor); R(5, -6, 2, 4, luz); }
        R(3, -2, 6, 1, luz);
      } else if (peca === 'peito') {
        R(0, 10, 12, 9, CONT); R(1, 10.5, 10, 8, cor);
        R(1, 10.5, 2, 7, sombra); R(9, 10.5, 2, 7, sombra);
        R(2, 11, 8, 1, luz);
        if (tema === 'fone') { R(3, 12.5, 6, 5, sombra); R(4, 13.5, 4, 3, luz); R(5, 14, 2, 2, CONT); }
        else if (tema === 'maestro') { R(5, 12, 2, 6, sombra); R(3, 13, 1, 1, luz); R(8, 15, 1, 1, luz); }
        else if (tema === 'clave') { R(4.5, 12, 1, 5, luz); R(5, 16, 3, 2, luz); R(7, 13, 1, 3, luz); }
        else if (tema === 'rock') { R(3, 12, 2, 5, sombra); R(7, 12, 2, 5, sombra); R(4, 13, 4, 1, luz); }
        else { R(-1, 11, 2, 8, sombra); R(11, 11, 2, 8, sombra); R(4, 12, 4, 5, luz); }
      } else {
        R(1, 19, 4, 4, CONT); R(7, 19, 4, 4, CONT);
        R(1.5, 19, 3, 3, cor); R(7.5, 19, 3, 3, cor);
        R(1, 22, 4.5, 1.5, sombra); R(6.5, 22, 4.5, 1.5, sombra);
        if (tema === 'fone' || tema === 'clave') { R(2, 20, 2, 1, luz); R(8, 20, 2, 1, luz); }
        else if (tema === 'rock') { R(1, 21, 4, 1, luz); R(7, 21, 4, 1, luz); }
        else { R(2, 19, 1, 3, luz); R(8, 19, 1, 3, luz); }
      }
      if (a.raridade === 'lendaria') {
        c.save();
        c.globalAlpha = 0.55 + Math.sin(performance.now() / 220) * 0.25;
        R(5, peca === 'capacete' ? -5 : peca === 'peito' ? 12 : 20, 2, 2, '#ffffff');
        c.restore();
      }
    };
    desenhoPeca(equip.peito, 'peito');
    desenhoPeca(equip.botas, 'botas');
    desenhoPeca(equip.capacete, 'capacete');
  }
  // Acessório de costas VISÍVEL quando de costas (dir=2), de lado (dir=1/3) ou aura de notas
  if (v.costas && (dir !== 0 || v.costas === 'aura_notas')) {
    desenharCostasBoneco(R, v.costas, dir, passo);
  }
}

// Arma musical em retângulos na mão do personagem (leve para Android fraco)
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
  agora = 0,
) {
  if (!classe) return;
  const arma = obterArma(armaId, classe);
  if (!arma) return;

  const bob = Math.abs(Math.sin(passo)) * 1.2 * s;
  const braco = Math.sin(passo) * 1.2 * s;

  // Posição da mão de acordo com a direção (0=baixo, 1=esq, 2=cima, 3=dir)
  let mx = x + 8 * s;
  let my = y - 7 * s - bob + braco;
  let lado = 1; // 1 = direita, -1 = esquerda
  if (dir === 1) {
    mx = x - 8 * s;
    my = y - 7 * s - bob;
    lado = -1;
  } else if (dir === 3) {
    mx = x + 8 * s;
    my = y - 7 * s - bob;
    lado = 1;
  } else if (dir === 2) {
    mx = x + 9 * s;
    my = y - 7 * s - bob;
    lado = 1;
  } else {
    mx = x + 8 * s;
    my = y - 7 * s - bob + braco;
    lado = 1;
  }

  // A arma nasce na mão e se projeta para FORA da cabeça. O arco só existe
  // durante o ataque; no quadro seguinte ela volta à inclinação de descanso.
  const repouso = dir === 2 ? 0.32 : lado * 0.96;
  const golpe = atacando ? Math.sin(agora / 44) * 0.34 : 0;
  c.save();
  if (dir === 2) {
    // O desenho do corpo já foi feito: recortá-lo dá a oclusão de arma atrás.
    c.beginPath();
    c.rect(x + 7 * s, y - 31 * s, 30 * s, 36 * s);
    c.clip();
  }
  c.translate(mx, my);
  c.rotate(repouso + lado * golpe);
  desenharArmaInstrumento(c, arma, 0, 0, lado, dir, atacando, agora, s * 0.9);
  c.restore();
}

export function bolha(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, cor: string) {
  c.fillStyle = cor;
  for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); c.fillRect(cx - w, cy + dy, w * 2, 1); }
}

// Cache em módulo: a vila e cada sala são montadas UMA única vez por sessão.
let cacheVila: { canvas: HTMLCanvasElement; solido: Uint8Array } | null = null;
const cacheSalas: Record<string, { canvas: HTMLCanvasElement; solido: Uint8Array }> = {};

// ===== VILA =====
// Árvores do cenário da vila (pés, em px): todas podem ser coletadas como madeira
export const ARVORES_VILA: { x: number; y: number }[] = [];

export function montarVila(): { canvas: HTMLCanvasElement; solido: Uint8Array } {
  if (cacheVila) return cacheVila;
  ARVORES_VILA.length = 0;
  const cv = document.createElement('canvas');
  cv.width = MW * T; cv.height = MH * T;
  const c = cv.getContext('2d')!;
  const solido = new Uint8Array(MW * MH);
  let semente = 11;
  const rnd = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; };
  // 0 grama/chão região, 1 caminho/estrada, 2 praça, 3 água, 4 prédio, 5 arena boss, 6 ponte, 7 clareira livre
  const tipo = new Uint8Array(MW * MH);
  const marca = (x0: number, y0: number, w: number, h: number, t: number) => {
    for (let y = y0; y < y0 + h; y++)
      for (let x = x0; x < x0 + w; x++)
        if (x >= 0 && y >= 0 && x < MW && y < MH) tipo[y * MW + x] = t;
  };

  // Ruas originais da Vila + estradas saindo da cidade (Oeste -> Bosque, Norte -> Pântano)
  marca(0, 28, 106, 4, 1);   // estrada horizontal principal (Oeste/Bosque <-> Vila <-> Ruínas)
  marca(43, 0, 4, 75, 1);    // estrada vertical principal (Norte/Pântano <-> Vila <-> Floresta)
  marca(8, 52, 60, 3, 1);    // rua horizontal sul da vila (portas dos prédios de baixo)
  marca(14, 72, 104, 3, 1);  // estrada sul (Floresta dos Acordes -> Lago Harmônico -> Leste)
  marca(114, 39, 4, 36, 1);  // estrada leste subindo do Lago Harmônico até a Arena nas Ruínas

  // Ruazinhas da porta de cada prédio até a rua (sem passar por baixo dos prédios)
  PREDIOS.forEach(p => {
    const px = Math.floor(p.x + p.w / 2) - 1, base = p.y + p.h;
    if (p.y < 28) marca(px, base, 2, 28 - base, 1); else marca(px, base, 2, 52 - base, 1);
  });

  marca(34, 21, 22, 16, 2); // praça central (ampliada para os 4 telões ao redor da fonte, sem bloquear ruas)
  marca(70, 38, 15, 11, 3); marca(4, 4, 6, 4, 3); // lagos originais da vila

  // Clareira de combate na Floresta dos Acordes
  marca(18, 66, 16, 13, 7);

  // Lago Harmônico (formato elíptico orgânico no sul-leste)
  const lagoCx = 82, lagoCy = 73, lagoRx = 14.5, lagoRy = 10;
  for (let y = 62; y <= 84; y++) {
    for (let x = 66; x <= 98; x++) {
      const d = ((x - lagoCx) / lagoRx) ** 2 + ((y - lagoCy) / lagoRy) ** 2;
      if (d <= 1.0) tipo[y * MW + x] = 3;
    }
  }
  // Ponte de madeira cruzando o Lago Harmônico (ligada na estrada y=72..74)
  marca(66, 72, 33, 3, 6);

  // Arena do Boss nas Ruínas do Silêncio
  for (let y = ARENA_BOSS.cy - 13; y <= ARENA_BOSS.cy + 13; y++) {
    for (let x = ARENA_BOSS.cx - 13; x <= ARENA_BOSS.cx + 13; x++) {
      if (x <= 1 || y <= 1 || x >= MW - 2 || y >= MH - 2) continue;
      const dist = Math.hypot(x - ARENA_BOSS.cx, y - ARENA_BOSS.cy);
      if (dist <= ARENA_BOSS.raioBlocos) {
        tipo[y * MW + x] = 5;
      } else if (dist <= ARENA_BOSS.raioBlocos + 1.8 && tipo[y * MW + x] !== 1) {
        tipo[y * MW + x] = 7;
      }
    }
  }
  // Entradas limpas da arena
  marca(101, 28, 7, 4, 1);
  marca(114, 37, 4, 6, 1);

  // Áreas pavimentadas e livres para os portais das Lands distantes (Deserto e Picos)
  marca(37, 54, 6, 4, 1);    // Portal Sul (Deserto do Silêncio)
  marca(81, 23, 5, 6, 1);    // Portal Leste (Picos do Eco)
  // Entradas amplas das estradas a pé nas bordas Oeste e Norte
  marca(0, 27, 6, 6, 1);     // Estrada Oeste -> Bosque das Cordas (a pé)
  marca(42, 0, 6, 6, 1);     // Estrada Norte -> Pântano Dissonante (a pé)

  // Reserva dos prédios (sem enfeites colados)
  PREDIOS.forEach(p => marca(p.x - 1, p.y - 1, p.w + 2, p.h + 1, 4));
  // Reserva suave ao redor das placas de região
  PLACAS_REGIOES.forEach(pl => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = pl.x + dx, yy = pl.y + dy;
      if (xx > 1 && yy > 1 && xx < MW - 2 && yy < MH - 2 && tipo[yy * MW + xx] === 0) tipo[yy * MW + xx] = 7;
    }
  });

  // 1) Fundo base por região
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const X = x * T, Y = y * T, r = rnd();
    const reg = obterRegiaoPorBloco(x, y);
    if (reg === 'floresta') {
      c.fillStyle = r > .66 ? '#46993d' : r > .33 ? '#3f8f36' : '#4da344';
      c.fillRect(X, Y, T, T);
      for (let i = 0; i < 3; i++) { c.fillStyle = rnd() > .5 ? '#31752b' : '#5db852'; c.fillRect(X + Math.floor(rnd() * 15), Y + Math.floor(rnd() * 15), 1, 2); }
      if (rnd() > .93) { c.fillStyle = '#c084fc'; c.fillRect(X + 6, Y + 6, 2, 2); c.fillStyle = '#fef08a'; c.fillRect(X + 6, Y + 6, 1, 1); }
    } else if (reg === 'lago') {
      c.fillStyle = r > .66 ? '#76cb56' : r > .33 ? '#6ec24e' : '#7fd15e';
      c.fillRect(X, Y, T, T);
      for (let i = 0; i < 3; i++) { c.fillStyle = rnd() > .5 ? '#5cb040' : '#92df72'; c.fillRect(X + Math.floor(rnd() * 15), Y + Math.floor(rnd() * 15), 1, 2); }
      if (rnd() > .92) { const fl = ['#e0f2fe', '#7dd3fc', '#fde047', '#fff'][Math.floor(rnd() * 4)]; c.fillStyle = fl; c.fillRect(X + 6, Y + 6, 2, 2); }
    } else if (reg === 'ruinas') {
      c.fillStyle = r > .66 ? '#5e5c6b' : r > .33 ? '#555362' : '#676475';
      c.fillRect(X, Y, T, T);
      for (let i = 0; i < 3; i++) { c.fillStyle = rnd() > .5 ? '#464452' : '#787487'; c.fillRect(X + Math.floor(rnd() * 14), Y + Math.floor(rnd() * 14), 2, 1); }
      if (rnd() > .88) { c.fillStyle = '#4c7349'; c.fillRect(X + 3, Y + 10, 4, 2); } // musgo antigo
      if (rnd() > .94) { c.fillStyle = '#3b3946'; c.fillRect(X + 5, Y + 5, 5, 1); c.fillRect(X + 9, Y + 6, 1, 3); } // rachadura
    } else {
      c.fillStyle = r > .66 ? '#6cc04a' : r > .33 ? '#66b845' : '#71c74f';
      c.fillRect(X, Y, T, T);
      for (let i = 0; i < 3; i++) { c.fillStyle = rnd() > .5 ? '#5aa83c' : '#80d35c'; c.fillRect(X + Math.floor(rnd() * 15), Y + Math.floor(rnd() * 15), 1, 2); }
      if (rnd() > .9) { c.fillStyle = '#4e9a35'; c.fillRect(X + 5, Y + 7, 1, 3); c.fillRect(X + 7, Y + 6, 1, 4); c.fillRect(X + 9, Y + 7, 1, 3); }
      if (rnd() > .95) { const fl = ['#fff', '#ffd54f', '#ff8a80', '#b39ddb'][Math.floor(rnd() * 4)]; c.fillStyle = fl; c.fillRect(X + 6, Y + 6, 2, 2); c.fillStyle = '#ffeb3b'; c.fillRect(X + 6, Y + 6, 1, 1); }
    }
  }

  // 2) Estradas, praça, água, ponte e arena
  const viz = (x: number, y: number) => (x < 0 || y < 0 || x >= MW || y >= MH ? -1 : tipo[y * MW + x]);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const t = tipo[y * MW + x], X = x * T, Y = y * T;
    if (t === 1) {
      const nasRuinas = obterRegiaoPorBloco(x, y) === 'ruinas';
      if (nasRuinas) {
        c.fillStyle = (x + y) % 2 ? '#8b8699' : '#7f7a8e';
        c.fillRect(X, Y, T, T);
        c.fillStyle = '#656075'; c.fillRect(X, Y, T, 1); c.fillRect(X, Y, 1, T);
        if (rnd() > .65) { c.fillStyle = '#a09ab0'; c.fillRect(X + 3, Y + 3, 5, 2); }
      } else {
        c.fillStyle = '#e6c88f'; c.fillRect(X, Y, T, T);
        for (let i = 0; i < 4; i++) { c.fillStyle = rnd() > .5 ? '#d9b779' : '#f0d7a4'; c.fillRect(X + Math.floor(rnd() * 14), Y + Math.floor(rnd() * 14), 2, 2); }
        c.fillStyle = '#c9a466';
        const g = (v: number) => v === 0 || v === 4 || v === 7;
        if (g(viz(x, y - 1))) c.fillRect(X, Y, T, 2);
        if (g(viz(x, y + 1))) c.fillRect(X, Y + T - 2, T, 2);
        if (g(viz(x - 1, y))) c.fillRect(X, Y, 2, T);
        if (g(viz(x + 1, y))) c.fillRect(X + T - 2, Y, 2, T);
      }
    } else if (t === 2) {
      c.fillStyle = (x + y) % 2 ? '#d7c6a8' : '#cdbb9b'; c.fillRect(X, Y, T, T);
      c.fillStyle = '#b8a582'; c.fillRect(X, Y, T, 1); c.fillRect(X, Y, 1, T); c.fillRect(X + 8, Y + 8, T - 8, 1); c.fillRect(X + 8, Y, 1, 8);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(X + 1, Y + 1, 6, 1);
    } else if (t === 3) {
      const noLagoHarm = y >= 58;
      c.fillStyle = noLagoHarm ? '#2993d9' : '#3d9be0'; c.fillRect(X, Y, T, T);
      c.fillStyle = noLagoHarm ? '#5cc4f8' : '#5bb4f0';
      if (rnd() > .5) c.fillRect(X + 3, Y + 5, 6, 1);
      if (rnd() > .6) c.fillRect(X + 8, Y + 11, 5, 1);
      // Vitórias-régias ocasionais no Lago Harmônico
      if (noLagoHarm && rnd() > .93 && viz(x, y - 1) === 3 && viz(x, y + 1) === 3) {
        bolha(c, X + 8, Y + 8, 5, '#2e7d32');
        bolha(c, X + 7, Y + 7, 3, '#66bb6a');
        c.fillStyle = '#f8bbd0'; c.fillRect(X + 7, Y + 6, 2, 2);
      }
      solido[y * MW + x] = 1;
      c.fillStyle = '#e8d8a8';
      const bordaAgua = (v: number) => v !== 3 && v !== 6;
      if (bordaAgua(viz(x, y - 1))) { c.fillRect(X, Y, T, 3); c.fillStyle = '#2473ad'; c.fillRect(X, Y + 3, T, 2); c.fillStyle = '#e8d8a8'; }
      if (bordaAgua(viz(x, y + 1))) c.fillRect(X, Y + T - 2, T, 2);
      if (bordaAgua(viz(x - 1, y))) c.fillRect(X, Y, 2, T);
      if (bordaAgua(viz(x + 1, y))) c.fillRect(X + T - 2, Y, 2, T);
    } else if (t === 5) {
      // Piso da Arena do Boss
      const dist = Math.hypot(x - ARENA_BOSS.cx, y - ARENA_BOSS.cy);
      c.fillStyle = (x + y) % 2 ? '#3d344f' : '#342c44';
      c.fillRect(X, Y, T, T);
      c.fillStyle = '#261f33'; c.fillRect(X, Y, T, 1); c.fillRect(X, Y, 1, T);
      if (dist > ARENA_BOSS.raioBlocos - 1.2) {
        c.fillStyle = 'rgba(192,132,252,0.28)';
        c.fillRect(X + 2, Y + 2, T - 4, T - 4);
      } else if (Math.abs(dist - 5.5) < 0.65) {
        c.fillStyle = 'rgba(250,204,21,0.22)';
        c.fillRect(X + 3, Y + 3, T - 6, T - 6);
      }
    } else if (t === 6) {
      // Ponte de madeira sobre o Lago Harmônico
      c.fillStyle = '#8d5b34'; c.fillRect(X, Y, T, T);
      c.fillStyle = '#a46c3f'; c.fillRect(X + 1, Y + 1, T - 2, T - 2);
      c.fillStyle = '#5c391e';
      c.fillRect(X, Y, 1, T); c.fillRect(X + 8, Y, 1, T);
      if (viz(x, y - 1) === 3) { c.fillStyle = CONT; c.fillRect(X, Y, T, 3); c.fillStyle = '#d4a373'; c.fillRect(X, Y + 1, T, 1); }
      if (viz(x, y + 1) === 3) { c.fillStyle = CONT; c.fillRect(X, Y + T - 3, T, 3); c.fillStyle = '#d4a373'; c.fillRect(X, Y + T - 2, T, 1); }
    }
  }

  // Símbolo central da Arena do Boss (clave/círculo rúnico)
  const acx = ARENA_BOSS.x, acy = ARENA_BOSS.y;
  c.strokeStyle = 'rgba(250,204,21,0.35)';
  c.lineWidth = 2;
  c.beginPath(); c.arc(acx, acy, 44, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(192,132,252,0.35)';
  c.beginPath(); c.arc(acx, acy, 92, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(250,204,21,0.28)';
  c.fillRect(acx - 2, acy - 18, 4, 34);
  c.fillRect(acx - 10, acy + 8, 12, 8);
  c.fillRect(acx, acy - 18, 12, 5);

  // Fonte original com estátua de nota musical na praça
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
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const v = viz(x + dx, y + dy);
      if (v !== 0) return false;
    }
    return !solido[y * MW + x];
  };
  const arvore = (x: number, y: number, grande = rnd() > .5, escura = false) => {
    if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) ARVORES_VILA.push({ x: x * T + 8, y: y * T + 15 });
    const cx = x * T + 8, base = y * T + 15;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cx - 7, base - 2, 14, 3);
    c.fillStyle = CONT; c.fillRect(cx - 3, base - 10, 6, 10);
    c.fillStyle = '#7a4e2d'; c.fillRect(cx - 2, base - 10, 4, 9); c.fillStyle = '#5e3a20'; c.fillRect(cx + 1, base - 10, 1, 9);
    const r = grande ? 9 : 7, cy = base - 13 - r / 2;
    bolha(c, cx, cy, r + 1, escura ? '#10341a' : '#1d4d1f');
    bolha(c, cx, cy, r, escura ? '#1f5e2c' : '#2f7d32');
    bolha(c, cx - 2, cy - 2, r - 3, escura ? '#2e7d3a' : '#43a047');
    bolha(c, cx - 3, cy - 4, Math.max(2, r - 6), escura ? '#4caf50' : '#66bb6a');
    solido[y * MW + x] = 1;
  };
  const pilarRuina = (x: number, y: number, alto = rnd() > .4) => {
    const X = x * T + 2, Y = y * T;
    const h = alto ? 16 : 10;
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(X - 1, Y + 13, 14, 3);
    c.fillStyle = CONT; c.fillRect(X, Y + 15 - h, 12, h);
    c.fillStyle = '#8b8599'; c.fillRect(X + 1, Y + 16 - h, 10, h - 2);
    c.fillStyle = '#aba5ba'; c.fillRect(X + 1, Y + 16 - h, 4, h - 2);
    c.fillStyle = '#686375'; c.fillRect(X + 8, Y + 16 - h, 3, h - 2);
    c.fillStyle = '#4c7349'; c.fillRect(X + 2, Y + 12, 4, 2);
    solido[y * MW + x] = 1;
  };
  const pedra = (x: number, y: number) => {
    const cx = x * T + 8, cy = y * T + 10;
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(cx - 6, cy + 3, 12, 2);
    bolha(c, cx, cy, 6, CONT);
    bolha(c, cx, cy, 5, '#787586');
    bolha(c, cx - 1, cy - 1, 3, '#a09db0');
    solido[y * MW + x] = 1;
  };

  // Moldura de árvores/pedras nas bordas externas do mapa (deixando abertas as estradas Oeste e Norte)
  for (let x = 0; x < MW; x++) {
    if (x >= 90) { pilarRuina(x, 0, x % 2 === 0); }
    else if (x < 43 || x > 46) { arvore(x, 0, x % 2 === 0); }
    arvore(x, MH - 1, x % 2 === 1, x < 58);
  }
  for (let y = 1; y < MH - 1; y++) {
    if (y < 28 || y > 31) arvore(0, y, y % 2 === 0, y >= 58);
    if (y < 58) pilarRuina(MW - 1, y, y % 2 === 0); else arvore(MW - 1, y, y % 2 === 1);
  }

  // Pilares decorativos formando o coliseu das Ruínas ao redor da Arena (sem fechar entradas)
  const pilArena: [number, number][] = [
    [107, 18], [111, 16], [121, 16], [125, 18],
    [104, 24], [128, 24], [128, 32], [104, 33],
    [107, 38], [125, 38], [122, 40], [110, 40],
  ];
  pilArena.forEach(([px, py]) => {
    if (tipo[py * MW + px] !== 1 && tipo[py * MW + px] !== 5) pilarRuina(px, py, true);
  });

  // Bosques na Vila (mesma densidade agradável)
  for (let i = 0; i < 230; i++) {
    const x = 2 + Math.floor(rnd() * 86), y = 2 + Math.floor(rnd() * 54);
    if (livreParaEnfeite(x, y)) arvore(x, y);
  }
  // Floresta dos Acordes: bem mais densa de árvores escuras!
  for (let i = 0; i < 360; i++) {
    const x = 2 + Math.floor(rnd() * 54), y = 59 + Math.floor(rnd() * 28);
    if (livreParaEnfeite(x, y)) arvore(x, y, rnd() > .35, true);
  }
  // Lago Harmônico: árvores esparsas e pedras nas margens
  for (let i = 0; i < 120; i++) {
    const x = 58 + Math.floor(rnd() * 78), y = 59 + Math.floor(rnd() * 28);
    if (livreParaEnfeite(x, y)) {
      if (rnd() > .25) arvore(x, y, rnd() > .5, false);
      else pedra(x, y);
    }
  }
  // Ruínas do Silêncio: pilares quebrados e pedras antigas
  for (let i = 0; i < 180; i++) {
    const x = 91 + Math.floor(rnd() * 46), y = 2 + Math.floor(rnd() * 54);
    if (livreParaEnfeite(x, y)) {
      if (rnd() > .52) pilarRuina(x, y);
      else pedra(x, y);
    }
  }

  const arbusto = (x: number, y: number) => {
    const cx = x * T + 8, cy = y * T + 10;
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(cx - 6, cy + 4, 12, 2);
    bolha(c, cx, cy, 6, '#1d4d1f'); bolha(c, cx, cy, 5, '#3d8b37'); bolha(c, cx - 1, cy - 1, 3, '#5cb85c');
    if (rnd() > .5) { c.fillStyle = '#ff6f91'; c.fillRect(cx - 2, cy - 2, 2, 2); c.fillRect(cx + 2, cy + 1, 2, 2); }
    solido[y * MW + x] = 1;
  };
  for (let i = 0; i < 120; i++) {
    const x = 2 + Math.floor(rnd() * (MW - 4)), y = 2 + Math.floor(rnd() * (MH - 4));
    if (obterRegiaoPorBloco(x, y) !== 'ruinas' && livreParaEnfeite(x, y)) arbusto(x, y);
  }

  // Placas de madeira das regiões (o texto nítido é desenhado em tempo real no canvas do jogo)
  const desenharPlacaPoste = (x: number, y: number) => {
    const cx = x * T + 8, base = y * T + 14;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cx - 5, base - 1, 10, 3);
    c.fillStyle = CONT; c.fillRect(cx - 2, base - 12, 4, 12);
    c.fillStyle = '#7a4e2d'; c.fillRect(cx - 1, base - 11, 2, 10);
    c.fillStyle = CONT; c.fillRect(cx - 8, base - 16, 16, 8);
    c.fillStyle = '#c88b4c'; c.fillRect(cx - 7, base - 15, 14, 6);
    c.fillStyle = '#e6b173'; c.fillRect(cx - 7, base - 15, 14, 2);
    c.fillStyle = '#5e3a20'; c.fillRect(cx - 5, base - 12, 10, 1);
    solido[y * MW + x] = 1;
  };
  PLACAS_REGIOES.forEach(pl => desenharPlacaPoste(pl.x, pl.y));

  const poste = (x: number, y: number) => {
    const X = x * T + 7, Y = y * T;
    const nasRuinas = obterRegiaoPorBloco(x, y) === 'ruinas';
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X - 2, Y + 14, 6, 2);
    c.fillStyle = CONT; c.fillRect(X - 1, Y - 6, 4, 21); c.fillStyle = nasRuinas ? '#5b536b' : '#4a4a4a'; c.fillRect(X, Y - 5, 2, 19);
    c.fillStyle = CONT; c.fillRect(X - 3, Y - 11, 8, 7); c.fillStyle = nasRuinas ? '#f97316' : '#ffe082'; c.fillRect(X - 2, Y - 10, 6, 5);
    solido[y * MW + x] = 1;
  };
  POSTES.forEach(([x, y]) => poste(x, y));

  const banco = (x: number, y: number) => { const X = x * T + 1, Y = y * T + 6; c.fillStyle = CONT; c.fillRect(X - 1, Y - 1, 16, 8); c.fillStyle = '#a0683a'; c.fillRect(X, Y, 14, 3); c.fillRect(X, Y + 4, 14, 2); c.fillStyle = '#3b3b3b'; c.fillRect(X + 1, Y + 6, 2, 3); c.fillRect(X + 11, Y + 6, 2, 3); };
  [[41, 27], [48, 27], [54, 32]].forEach(([x, y]) => banco(x, y));
  // áreas ocupadas pelos 4 telões de ranking ao redor da praça (fora das ruas e caminhos)
  // SE (XP), NE (Monstros), NW (PVP), SW (Poder)
  for (let y = 33; y <= 35; y++) for (let x = 48; x <= 52; x++) solido[y * MW + x] = 1;
  for (let y = 22; y <= 24; y++) for (let x = 48; x <= 52; x++) solido[y * MW + x] = 1;
  for (let y = 22; y <= 24; y++) for (let x = 36; x <= 40; x++) solido[y * MW + x] = 1;
  for (let y = 33; y <= 35; y++) for (let x = 35; x <= 39; x++) solido[y * MW + x] = 1;
  solido[MAESTRO_QUIZ.y * MW + MAESTRO_QUIZ.x] = 1;
  cacheVila = { canvas: cv, solido };
  return cacheVila;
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
  if (cacheSalas[s.id]) return cacheSalas[s.id];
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
  const pronta = { canvas: cv, solido };
  cacheSalas[s.id] = pronta;
  return pronta;
}
