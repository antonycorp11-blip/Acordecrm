// Sistema de Lands (zonas separadas com PVP ligado, estilo Albion),
// estradas a pé para Lands próximas e Portais apenas para Lands distantes.
// Cada Land é gerada UMA vez em canvas fora da tela e guardada em cache.

import { T, bolha } from './desenho';
import { BOSQUE_H, BOSQUE_W, LOTES_GEO, POSTES_BOSQUE } from './lotes';

export type LandId = 'land_bosque' | 'land_pantano' | 'land_deserto' | 'land_picos' | 'land_baiao' | 'land_pop' | 'land_rock' | 'land_blues' | 'land_reggae' | 'land_bossa' | 'land_choro' | 'land_gold';
export type TipoAcessoLand = 'estrada' | 'portal';
export type BordaEstrada = 'oeste' | 'leste' | 'norte' | 'sul';

export type PaletaMonstroLand = {
  cor: string;
  claro: string;
  escuro: string;
  detalhe: string;
};

export type ArenaBossGeo = {
  cx: number;
  cy: number;
  x: number;
  y: number;
  raioBlocos: number;
  raioPx: number;
  pilares: [number, number][];
  tochas: [number, number][];
  runas: { x: number; y: number; fase: number }[];
};

export type LandDef = {
  id: LandId;
  nome: string;
  nivelTexto: string;
  nivelMin: number;
  nivelMax: number;
  nivelRef: number;
  icone: string;
  cor: string;
  corPortal: string;
  corPortalClaro: string;
  acesso: TipoAcessoLand;
  bordaSaida?: BordaEstrada;
  zonaSegura?: boolean;
  w: number;
  h: number;
  temBoss: boolean;
  bossNome?: string;
  arena?: ArenaBossGeo;
  multHp: number;
  multDano: number;
  multXp: number;
  multCoins: number;
  chanceRaid: number;
  maxMonstros: number;
  maxBaus: number;
  moedasBauMin: number;
  moedasBauMax: number;
  chanceRaidBau: number;
  portalVolta: { tx: number; ty: number };
  spawnEntrada: { x: number; y: number; dir: number };
  coresMonstro: PaletaMonstroLand[];
  bioma?: { chao: string; variacao: string; trilha: string; detalhe: string; obstaculo: string; brilho: string; forma: 'mandacaru' | 'neon' | 'rocha' | 'junco' | 'palmeira' | 'nuvem' | 'arvore' };
};

export type PortalCidade = {
  id: string;
  destino: LandId;
  tx: number;
  ty: number;
  voltaX: number;
  voltaY: number;
  voltaDir: number;
};
export type PortalEntreLands = { id: string; origem: LandId; destino: LandId; tx: number; ty: number };

export const PORTAIS_LANDS: PortalEntreLands[] = [
  { id: 'pantano_baiao', origem: 'land_pantano', destino: 'land_baiao', tx: 23, ty: 45 },
  { id: 'pantano_blues', origem: 'land_pantano', destino: 'land_blues', tx: 49, ty: 45 },
  { id: 'deserto_pop', origem: 'land_deserto', destino: 'land_pop', tx: 23, ty: 45 },
  { id: 'deserto_reggae', origem: 'land_deserto', destino: 'land_reggae', tx: 49, ty: 45 },
  { id: 'picos_rock', origem: 'land_picos', destino: 'land_rock', tx: 18, ty: 45 },
  { id: 'picos_bossa', origem: 'land_picos', destino: 'land_bossa', tx: 36, ty: 45 },
  { id: 'picos_choro', origem: 'land_picos', destino: 'land_choro', tx: 54, ty: 45 },
];

export type PassagemEstrada = {
  id: string;
  destino: LandId;
  borda: BordaEstrada;
  // Caixa de ativação (em blocos) na borda da cidade
  txMin: number;
  txMax: number;
  tyMin: number;
  tyMax: number;
  // Posição da placa indicativa na cidade (em blocos)
  placaTx: number;
  placaTy: number;
  placaTitulo: string;
  placaSubtitulo: string;
  // Posição segura onde o jogador volta ao sair da Land pela estrada
  voltaX: number;
  voltaY: number;
  voltaDir: number;
};

export const CENA_BOSS: LandId = 'land_picos';

// Dimensões ampliadas das Lands de combate (preparado para futuras Lands ainda maiores)
const LAND_W = 72;
const LAND_H = 58;
const CONT = '#1d120d';

function criarArenaBossGeo(cx: number, cy: number, raioBlocos: number): ArenaBossGeo {
  const pilares: [number, number][] = [];
  const tochas: [number, number][] = [];
  const runas: { x: number; y: number; fase: number }[] = [];
  // 8 pilares monumentais em octógono na borda (deixando entradas N/S/L/O bem livres!)
  const angsPilar = [
    Math.PI * 0.16,
    Math.PI * 0.34,
    Math.PI * 0.66,
    Math.PI * 0.84,
    Math.PI * 1.16,
    Math.PI * 1.34,
    Math.PI * 1.66,
    Math.PI * 1.84,
  ];
  const rPilar = raioBlocos - 0.6;
  const rTocha = raioBlocos - 2.3;
  const rRuna = (raioBlocos - 4.5) * T;
  angsPilar.forEach((a, i) => {
    const px = Math.round(cx + Math.cos(a) * rPilar);
    const py = Math.round(cy + Math.sin(a) * rPilar);
    pilares.push([px, py]);
    const tx = Math.round(cx + Math.cos(a) * rTocha);
    const ty = Math.round(cy + Math.sin(a) * rTocha);
    tochas.push([tx, ty]);
    runas.push({
      x: cx * T + Math.cos(a) * rRuna,
      y: cy * T + Math.sin(a) * rRuna,
      fase: i * 0.85,
    });
  });
  return {
    cx,
    cy,
    x: cx * T,
    y: cy * T,
    raioBlocos,
    raioPx: raioBlocos * T,
    pilares,
    tochas,
    runas,
  };
}

export const ARENA_BOSS_LAND: ArenaBossGeo = criarArenaBossGeo(36, 20, 15);

export function obterArenaBoss(landId: LandId): ArenaBossGeo {
  return LANDS[landId]?.arena || ARENA_BOSS_LAND;
}

const NOVAS_LANDS = [
  { id: 'land_baiao', nome: 'Sertão do Baião', bossNome: 'Rei da Zabumba', nivel: 8, cor: '#f59e0b', forma: 'mandacaru', chao: '#a9713e', variacao: '#c38a4a', trilha: '#ddad69', detalhe: '#f6d68b', obstaculo: '#39764b', brilho: '#fef08a', monstro: ['#b45309', '#fbbf24', '#713f12', '#f97316'] },
  { id: 'land_pop', nome: 'Cidade Neon do Pop', bossNome: 'Diva do Refrão', nivel: 12, cor: '#f472b6', forma: 'neon', chao: '#241939', variacao: '#38234f', trilha: '#5b3a69', detalhe: '#ec4899', obstaculo: '#3730a3', brilho: '#67e8f9', monstro: ['#a21caf', '#f0abfc', '#581c87', '#22d3ee'] },
  { id: 'land_rock', nome: 'Montanha do Rock', bossNome: 'Colosso do Riff', nivel: 16, cor: '#fb7185', forma: 'rocha', chao: '#37333c', variacao: '#514852', trilha: '#746873', detalhe: '#f43f5e', obstaculo: '#292531', brilho: '#fbbf24', monstro: ['#be123c', '#fda4af', '#4c0519', '#fbbf24'] },
  { id: 'land_blues', nome: 'Pântano do Blues', bossNome: 'Lamento da Blue Note', nivel: 19, cor: '#60a5fa', forma: 'junco', chao: '#193d46', variacao: '#27545b', trilha: '#42646a', detalhe: '#3b82f6', obstaculo: '#173641', brilho: '#93c5fd', monstro: ['#1d4ed8', '#93c5fd', '#172554', '#38bdf8'] },
  { id: 'land_reggae', nome: 'Ilha do Reggae', bossNome: 'Guardião do Contratempo', nivel: 22, cor: '#4ade80', forma: 'palmeira', chao: '#d6b96e', variacao: '#e3ca87', trilha: '#a7c47a', detalhe: '#16a34a', obstaculo: '#166534', brilho: '#fde047', monstro: ['#15803d', '#86efac', '#14532d', '#facc15'] },
  { id: 'land_bossa', nome: 'Nuvens da Bossa Nova', bossNome: 'Aurora da Sétima Maior', nivel: 25, cor: '#a5f3fc', forma: 'nuvem', chao: '#b9dce8', variacao: '#e1eff2', trilha: '#8abcc7', detalhe: '#38bdf8', obstaculo: '#a1cbd9', brilho: '#ffffff', monstro: ['#0891b2', '#cffafe', '#155e75', '#f9a8d4'] },
  { id: 'land_choro', nome: 'Mata do Choro', bossNome: 'Mestre do Contracanto', nivel: 28, cor: '#a3e635', forma: 'arvore', chao: '#295438', variacao: '#346d43', trilha: '#827852', detalhe: '#a3e635', obstaculo: '#14532d', brilho: '#fef08a', monstro: ['#4d7c0f', '#d9f99d', '#365314', '#fbbf24'] },
] as const;

export const LANDS: Record<LandId, LandDef> = {
  land_bosque: {
    id: 'land_bosque',
    nome: 'Bosque das Cordas',
    nivelTexto: 'Residencial',
    nivelMin: 1,
    nivelMax: 1,
    nivelRef: 1,
    icone: 'casa',
    cor: '#4ade80',
    corPortal: '#22c55e',
    corPortalClaro: '#bbf7d0',
    acesso: 'estrada',
    bordaSaida: 'leste',
    zonaSegura: true,
    w: BOSQUE_W,
    h: BOSQUE_H,
    temBoss: false,
    multHp: 1,
    multDano: 1,
    multXp: 1,
    multCoins: 1,
    chanceRaid: 0,
    maxMonstros: 0,
    maxBaus: 0,
    moedasBauMin: 0,
    moedasBauMax: 0,
    chanceRaidBau: 0,
    portalVolta: { tx: BOSQUE_W - 1.2, ty: 33 },
    spawnEntrada: { x: (BOSQUE_W - 4.4) * T, y: 33 * T, dir: 1 },
    coresMonstro: [],
  },
  land_pantano: {
    id: 'land_pantano',
    nome: 'Pântano Dissonante',
    nivelTexto: 'Nv 1–10',
    nivelMin: 1,
    nivelMax: 10,
    nivelRef: 6,
    icone: 'monstro',
    cor: '#2dd4bf',
    corPortal: '#14b8a6',
    corPortalClaro: '#99f6e4',
    acesso: 'estrada',
    bordaSaida: 'sul',
    w: LAND_W,
    h: LAND_H,
    temBoss: true,
    bossNome: 'Rainha Desafinada',
    arena: ARENA_BOSS_LAND,
    multHp: 1.25,
    multDano: 1.12,
    multXp: 1.28,
    multCoins: 1.55,
    chanceRaid: 0.3,
    maxMonstros: 18,
    maxBaus: 7,
    moedasBauMin: 24,
    moedasBauMax: 40,
    chanceRaidBau: 0.58,
    portalVolta: { tx: 36, ty: LAND_H - 1.2 },
    spawnEntrada: { x: 36 * T, y: (LAND_H - 4.4) * T, dir: 2 },
    coresMonstro: [
      { cor: '#7e22ce', claro: '#d8b4fe', escuro: '#4c1d95', detalhe: '#a3e635' },
      { cor: '#0f766e', claro: '#5eead4', escuro: '#134e4a', detalhe: '#fde047' },
      { cor: '#4d7c0f', claro: '#a3e635', escuro: '#365314', detalhe: '#c084fc' },
    ],
  },
  land_deserto: {
    id: 'land_deserto',
    nome: 'Deserto do Silêncio',
    nivelTexto: 'Nv 10–15',
    nivelMin: 10,
    nivelMax: 15,
    nivelRef: 13,
    icone: 'sol',
    cor: '#fbbf24',
    corPortal: '#f59e0b',
    corPortalClaro: '#fef08a',
    acesso: 'portal',
    w: LAND_W,
    h: LAND_H,
    temBoss: true,
    bossNome: 'Golem do Silêncio',
    arena: ARENA_BOSS_LAND,
    multHp: 1.45,
    multDano: 1.25,
    multXp: 1.42,
    multCoins: 1.85,
    chanceRaid: 0.38,
    maxMonstros: 18,
    maxBaus: 7,
    moedasBauMin: 38,
    moedasBauMax: 56,
    chanceRaidBau: 0.68,
    portalVolta: { tx: 36, ty: LAND_H - 4 },
    spawnEntrada: { x: 36 * T, y: (LAND_H - 7.5) * T, dir: 2 },
    coresMonstro: [
      { cor: '#d97706', claro: '#fcd34d', escuro: '#92400e', detalhe: '#ef4444' },
      { cor: '#dc2626', claro: '#fca5a5', escuro: '#7f1d1d', detalhe: '#fde047' },
      { cor: '#b45309', claro: '#fdba74', escuro: '#78350f', detalhe: '#38bdf8' },
    ],
  },
  land_picos: {
    id: 'land_picos',
    nome: 'Picos do Eco',
    nivelTexto: 'Nv 15+',
    nivelMin: 15,
    nivelMax: 20,
    nivelRef: 18,
    icone: 'pedra',
    cor: '#7dd3fc',
    corPortal: '#38bdf8',
    corPortalClaro: '#e0f2fe',
    acesso: 'portal',
    w: LAND_W,
    h: LAND_H,
    temBoss: true,
    bossNome: 'Dragão do Eco',
    arena: ARENA_BOSS_LAND,
    multHp: 1.6,
    multDano: 1.38,
    multXp: 1.6,
    multCoins: 2.2,
    chanceRaid: 0.46,
    maxMonstros: 18,
    maxBaus: 7,
    moedasBauMin: 52,
    moedasBauMax: 78,
    chanceRaidBau: 0.78,
    portalVolta: { tx: 36, ty: LAND_H - 4 },
    spawnEntrada: { x: 36 * T, y: (LAND_H - 7.5) * T, dir: 2 },
    coresMonstro: [
      { cor: '#0284c7', claro: '#7dd3fc', escuro: '#0c4a6e', detalhe: '#ffffff' },
      { cor: '#6366f1', claro: '#c7d2fe', escuro: '#312e81', detalhe: '#38bdf8' },
      { cor: '#0891b2', claro: '#a5f3fc', escuro: '#164e63', detalhe: '#fde047' },
    ],
  },
  ...Object.fromEntries(NOVAS_LANDS.map((b, i) => [b.id, {
    id: b.id, nome: b.nome, nivelTexto: `Nv ${b.nivel}–${b.nivel + 4}`,
    nivelMin: b.nivel, nivelMax: b.nivel + 4, nivelRef: b.nivel + 2,
    icone: b.forma === 'neon' ? 'brilho' : b.forma === 'rocha' ? 'pedra' : b.forma === 'palmeira' ? 'sol' : 'musica',
    cor: b.cor, corPortal: b.cor, corPortalClaro: b.brilho, acesso: 'portal',
    w: LAND_W, h: LAND_H, temBoss: true, bossNome: b.bossNome, arena: ARENA_BOSS_LAND,
    multHp: 1.35 + i * .12, multDano: 1.15 + i * .08, multXp: 1.35 + i * .12,
    multCoins: 1.7 + i * .2, chanceRaid: .34 + i * .04, maxMonstros: 18,
    maxBaus: 7, moedasBauMin: 30 + i * 8, moedasBauMax: 48 + i * 10,
    chanceRaidBau: .62 + i * .04, portalVolta: { tx: 36, ty: LAND_H - 4 },
    spawnEntrada: { x: 36 * T, y: (LAND_H - 7.5) * T, dir: 2 },
    coresMonstro: [{ cor: b.monstro[0], claro: b.monstro[1], escuro: b.monstro[2], detalhe: b.monstro[3] }],
    bioma: { chao: b.chao, variacao: b.variacao, trilha: b.trilha, detalhe: b.detalhe, obstaculo: b.obstaculo, brilho: b.brilho, forma: b.forma },
  }])) as Record<typeof NOVAS_LANDS[number]['id'], LandDef>,
  // Gold Land (evento): zona fechada, sem PVP, sem boss; os monstros dourados nascem sem parar (lógica em AccordLand.tsx)
  land_gold: {
    id: 'land_gold', nome: 'Gold Land', nivelTexto: 'Evento', nivelMin: 1, nivelMax: 1, nivelRef: 1,
    icone: 'moeda', cor: '#facc15', corPortal: '#f59e0b', corPortalClaro: '#fef08a', acesso: 'portal',
    w: 44, h: 30, temBoss: false, multHp: 1, multDano: 1, multXp: 0, multCoins: 1, chanceRaid: 0,
    maxMonstros: 0, maxBaus: 0, moedasBauMin: 0, moedasBauMax: 0, chanceRaidBau: 0,
    portalVolta: { tx: 22, ty: 27 }, spawnEntrada: { x: 22 * T, y: 22 * T, dir: 2 },
    coresMonstro: [{ cor: '#f59e0b', claro: '#fde68a', escuro: '#92400e', detalhe: '#fff7cc' }],
    bioma: { chao: '#b7791f', variacao: '#c98a2a', trilha: '#e0a83a', detalhe: '#fde68a', obstaculo: '#92400e', brilho: '#fef08a', forma: 'rocha' },
  },
};

// Passagens A PÉ na borda da cidade para as Lands próximas (Bosque e Pântano)
export const PASSAGENS_CIDADE: PassagemEstrada[] = [
  {
    id: 'estrada_bosque',
    destino: 'land_bosque',
    borda: 'oeste',
    txMin: 0,
    txMax: 1.45,
    tyMin: 27.4,
    tyMax: 32.6,
    placaTx: 3.5,
    placaTy: 27.3,
    placaTitulo: '← Bosque das Cordas (Casas)',
    placaSubtitulo: 'Zona Segura · 24 lotes',
    voltaX: 4.5 * T,
    voltaY: 30 * T,
    voltaDir: 3,
  },
  {
    id: 'estrada_pantano',
    destino: 'land_pantano',
    borda: 'norte',
    txMin: 42.4,
    txMax: 47.6,
    tyMin: 0,
    tyMax: 1.45,
    placaTx: 45,
    placaTy: 3.3,
    placaTitulo: '↑ Pântano Dissonante (nv 1–10)',
    placaSubtitulo: 'PVP · Boss · A pé',
    voltaX: 45 * T,
    voltaY: 4.5 * T,
    voltaDir: 0,
  },
];

// Portais na cidade SOMENTE para as Lands distantes / nível alto
export const PORTAIS_CIDADE: PortalCidade[] = [
  {
    id: 'portal_deserto',
    destino: 'land_deserto',
    tx: 39.5,
    ty: 56,
    voltaX: 39.5 * T,
    voltaY: 53.2 * T,
    voltaDir: 2,
  },
  {
    id: 'portal_picos',
    destino: 'land_picos',
    tx: 83,
    ty: 25,
    voltaX: 83 * T,
    voltaY: 29.5 * T,
    voltaDir: 0,
  },
  ...NOVAS_LANDS.map((b, i): PortalCidade => ({
    id: `portal_${b.id}`, destino: b.id,
    tx: 29 + (i % 4) * 16, ty: 64 + Math.floor(i / 4) * 9,
    voltaX: (29 + (i % 4) * 16) * T, voltaY: (67 + Math.floor(i / 4) * 9) * T, voltaDir: 2,
  })),
];

export function ehLand(id: string): id is LandId {
  return Object.prototype.hasOwnProperty.call(LANDS, id);
}

export function obterLand(id: string): LandDef | null {
  return ehLand(id) ? LANDS[id] : null;
}

export function obterPortalCidadePara(destino: LandId): PortalCidade {
  return PORTAIS_CIDADE.find(p => p.destino === destino) || PORTAIS_CIDADE[0];
}

export function obterVoltaCidadePara(destino: LandId): { voltaX: number; voltaY: number; voltaDir: number } {
  const pas = PASSAGENS_CIDADE.find(p => p.destino === destino);
  if (pas) return { voltaX: pas.voltaX, voltaY: pas.voltaY, voltaDir: pas.voltaDir };
  const pt = PORTAIS_CIDADE.find(p => p.destino === destino);
  if (pt) return { voltaX: pt.voltaX, voltaY: pt.voltaY, voltaDir: pt.voltaDir };
  return { voltaX: 44.5 * T, voltaY: 34 * T, voltaDir: 0 };
}

export function detectarPassagemCidade(xPx: number, yPx: number): PassagemEstrada | null {
  const tx = xPx / T;
  const ty = yPx / T;
  for (const pas of PASSAGENS_CIDADE) {
    if (tx >= pas.txMin && tx <= pas.txMax && ty >= pas.tyMin && ty <= pas.tyMax) {
      return pas;
    }
  }
  return null;
}

export function detectarSaidaEstradaLand(landId: LandId, xPx: number, yPx: number): boolean {
  const land = LANDS[landId];
  if (land.acesso !== 'estrada') return false;
  const tx = xPx / T;
  const ty = yPx / T;
  if (land.bordaSaida === 'leste') {
    return tx >= land.w - 1.45 && Math.abs(ty - land.portalVolta.ty) <= 2.8;
  }
  if (land.bordaSaida === 'sul') {
    return ty >= land.h - 1.45 && Math.abs(tx - land.portalVolta.tx) <= 2.8;
  }
  return false;
}

export function estaNaArenaBossLand(xPx: number, yPx: number, margemPx = 0, landId?: LandId): boolean {
  const arena = landId ? obterArenaBoss(landId) : ARENA_BOSS_LAND;
  return Math.hypot(xPx - arena.x, yPx - arena.y) <= arena.raioPx + margemPx;
}

// Cache LRU de mapas das Lands: cada Land é construída UMA vez e mantida em memória,
// pronto para futuras expansões com mais Lands/mapas grandes sem estourar RAM em Android fraco.
const MAX_CACHE_LANDS = 4;
const cacheLands = new Map<LandId, { canvas: HTMLCanvasElement; solido: Uint8Array }>();

export function montarLandCached(id: LandId): { canvas: HTMLCanvasElement; solido: Uint8Array } {
  const pronto = cacheLands.get(id);
  if (pronto) {
    // Atualiza ordem LRU
    cacheLands.delete(id);
    cacheLands.set(id, pronto);
    return pronto;
  }
  const gerado = montarLand(LANDS[id]);
  if (cacheLands.size >= MAX_CACHE_LANDS) {
    const maisAntigo = cacheLands.keys().next().value;
    if (maisAntigo) cacheLands.delete(maisAntigo);
  }
  cacheLands.set(id, gerado);
  return gerado;
}

// Copia apenas o recorte visível do mapa para o canvas da tela (suporta mapas grandes em Android fraco)
export function desenharRecorteMapaVisivel(
  c: CanvasRenderingContext2D,
  mapa: HTMLCanvasElement,
  camX: number,
  camY: number,
  vw: number,
  vh: number,
): void {
  const sx = Math.max(0, Math.round(camX));
  const sy = Math.max(0, Math.round(camY));
  const sw = Math.max(0, Math.min(vw, mapa.width - sx));
  const sh = Math.max(0, Math.min(vh, mapa.height - sy));
  if (sw <= 0 || sh <= 0) return;
  c.drawImage(mapa, sx, sy, sw, sh, Math.round(sx - camX), Math.round(sy - camY), sw, sh);
}

function montarBosqueResidencial(land: LandDef): { canvas: HTMLCanvasElement; solido: Uint8Array } {
  const W = land.w;
  const H = land.h;
  const cv = document.createElement('canvas');
  cv.width = W * T;
  cv.height = H * T;
  const c = cv.getContext('2d')!;
  const solido = new Uint8Array(W * H);

  let semente = 517;
  const rnd = () => {
    semente = (semente * 9301 + 49297) % 233280;
    return semente / 233280;
  };

  // 0 grama livre, 1 rua principal/calçada, 4 área de lote (gramado aparado)
  const tipo = new Uint8Array(W * H);
  const marca = (x0: number, y0: number, w: number, h: number, t: number) => {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (x >= 0 && y >= 0 && x < W && y < H) tipo[y * W + x] = t;
      }
    }
  };

  // Ruas horizontais entre as 4 fileiras de lotes (e rua em frente à fileira 3)
  marca(3, 16, W - 7, 3, 1);
  marca(3, 31, W - 3, 4, 1); // avenida central que sai a leste para a Cidade!
  marca(3, 47, W - 7, 3, 1);
  marca(3, 62, W - 7, 3, 1);

  // Ruas verticais entre as 6 colunas de lotes + avenida leste
  marca(16, 4, 3, H - 7, 1);
  marca(31, 4, 3, H - 7, 1);
  marca(46, 4, 4, H - 7, 1); // avenida norte-sul central
  marca(62, 4, 3, H - 7, 1);
  marca(77, 4, 3, H - 7, 1);
  marca(92, 4, 4, H - 7, 1); // avenida leste de chegada

  // Marca os 24 lotes (12x12 cada) + pequena entrada de pedra para a rua
  for (const g of LOTES_GEO) {
    marca(g.tx, g.ty, g.w, g.h, 4);
  }

  // 1) Grama base acolhedora e flores
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const X = x * T;
      const Y = y * T;
      const t = tipo[y * W + x];
      const r = rnd();

      if (t === 4) {
        // Gramado bem cuidado dentro dos lotes
        c.fillStyle = (x + y) % 2 === 0 ? '#4ca846' : '#459e40';
        c.fillRect(X, Y, T, T);
        if (r > 0.72) {
          c.fillStyle = '#5ec256';
          c.fillRect(X + Math.floor(rnd() * 12) + 2, Y + Math.floor(rnd() * 12) + 2, 2, 1);
        }
      } else if (t === 1) {
        // Rua pavimentada clara de paralelepípedos quentes
        const ehBorda =
          (y > 0 && tipo[(y - 1) * W + x] !== 1) ||
          (y < H - 1 && tipo[(y + 1) * W + x] !== 1) ||
          (x > 0 && tipo[y * W + (x - 1)] !== 1) ||
          (x < W - 1 && tipo[y * W + (x + 1)] !== 1);
        c.fillStyle = ehBorda ? '#d6c7ae' : (x + y) % 2 === 0 ? '#cbb89d' : '#c2ae92';
        c.fillRect(X, Y, T, T);
        c.fillStyle = ehBorda ? '#b8a58b' : '#b29d80';
        c.fillRect(X, Y, T, 1);
        c.fillRect(X, Y, 1, T);
        if (r > 0.65) {
          c.fillStyle = '#e5dac7';
          c.fillRect(X + 3, Y + 4, 4, 2);
        }
      } else {
        // Margens arborizadas com flores coloridas
        c.fillStyle = r > 0.66 ? '#3d8b37' : r > 0.33 ? '#357a30' : '#44993d';
        c.fillRect(X, Y, T, T);
        for (let i = 0; i < 2; i++) {
          c.fillStyle = rnd() > 0.5 ? '#286124' : '#58b350';
          c.fillRect(X + Math.floor(rnd() * 13), Y + Math.floor(rnd() * 13), 2, 2);
        }
        if (rnd() > 0.78) {
          const coresFlor = ['#fde047', '#f472b6', '#ffffff', '#93c5fd', '#fb923c'];
          c.fillStyle = coresFlor[Math.floor(rnd() * coresFlor.length)];
          c.fillRect(X + 4 + Math.floor(rnd() * 8), Y + 4 + Math.floor(rnd() * 8), 2, 2);
          c.fillStyle = '#fef9c3';
          c.fillRect(X + 5 + Math.floor(rnd() * 6), Y + 5 + Math.floor(rnd() * 6), 1, 1);
        }
      }
    }
  }

  // Pequena entradinha de pedra na frente de cada lote
  for (const g of LOTES_GEO) {
    const ex = (g.tx + 5) * T;
    const ey = (g.ty + g.h - 1) * T;
    c.fillStyle = '#c8b496';
    c.fillRect(ex + 2, ey + 10, 2 * T - 4, 6);
    c.fillStyle = '#a89274';
    c.fillRect(ex + 2, ey + 10, 2 * T - 4, 1);
  }

  // Árvores e flores na moldura externa (deixando a entrada leste aberta em y = 31..34)
  const desenharArvore = (x: number, y: number, pinheiro: boolean) => {
    const cx = x * T + 8;
    const base = y * T + 15;
    c.fillStyle = 'rgba(0,0,0,.22)';
    c.fillRect(cx - 7, base - 2, 14, 3);
    c.fillStyle = CONT;
    c.fillRect(cx - 3, base - 10, 6, 10);
    c.fillStyle = '#6d4325';
    c.fillRect(cx - 2, base - 10, 4, 9);
    if (pinheiro) {
      c.fillStyle = CONT;
      c.fillRect(cx - 8, base - 15, 16, 7);
      c.fillRect(cx - 6, base - 21, 12, 7);
      c.fillRect(cx - 3, base - 26, 6, 6);
      c.fillStyle = '#1b5e20';
      c.fillRect(cx - 7, base - 14, 14, 5);
      c.fillStyle = '#2e7d32';
      c.fillRect(cx - 5, base - 20, 10, 6);
      c.fillStyle = '#43a047';
      c.fillRect(cx - 2, base - 25, 4, 5);
    } else {
      bolha(c, cx, base - 17, 9, '#123818');
      bolha(c, cx, base - 17, 8, '#1f6428');
      bolha(c, cx - 2, base - 19, 5, '#43a047');
      if ((x + y) % 3 === 0) {
        c.fillStyle = '#f472b6';
        c.fillRect(cx - 4, base - 19, 2, 2);
        c.fillRect(cx + 2, base - 16, 2, 2);
      }
    }
    solido[y * W + x] = 1;
  };

  const ehSaidaLeste = (y: number) => y >= 31 && y <= 34;

  // Moldura sólida externa
  for (let x = 0; x < W; x++) {
    desenharArvore(x, 0, x % 2 === 0);
    desenharArvore(x, 1, x % 3 === 0);
    desenharArvore(x, H - 1, x % 2 === 1);
    if (x % 2 === 0) desenharArvore(x, H - 2, x % 4 === 0);
  }
  for (let y = 2; y < H - 2; y++) {
    desenharArvore(0, y, y % 2 === 0);
    if (y % 2 === 0) desenharArvore(1, y, y % 3 === 0);
    if (!ehSaidaLeste(y)) {
      desenharArvore(W - 1, y, y % 2 === 1);
      if (y % 2 === 1 && y !== 30 && y !== 35) desenharArvore(W - 2, y, y % 3 === 1);
    }
  }

  // Canteiros de flores nos cantos internos do bosque (sem bloquear ruas ou lotes)
  for (let x = 2; x < W - 2; x++) {
    if (tipo[2 * W + x] === 0 && !solido[2 * W + x] && x % 3 === 0) {
      const fx = x * T + 4;
      const fy = 2 * T + 6;
      c.fillStyle = '#15803d';
      c.fillRect(fx, fy, 8, 5);
      c.fillStyle = x % 6 === 0 ? '#fde047' : '#f472b6';
      c.fillRect(fx + 1, fy + 1, 2, 2);
      c.fillRect(fx + 5, fy + 2, 2, 2);
    }
  }

  // Postes de iluminação aconchegantes nas esquinas das calçadas
  for (const [px, py] of POSTES_BOSQUE) {
    const lx = px * T + 8;
    const base = py * T + 13;
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.fillRect(lx - 4, base - 1, 8, 2);
    c.fillStyle = CONT;
    c.fillRect(lx - 2, base - 15, 4, 15);
    c.fillStyle = '#5c4033';
    c.fillRect(lx - 1, base - 14, 2, 13);
    c.fillStyle = CONT;
    c.fillRect(lx - 4, base - 19, 8, 6);
    c.fillStyle = '#fef08a';
    c.fillRect(lx - 3, base - 18, 6, 4);
    c.fillStyle = '#ffffff';
    c.fillRect(lx - 1, base - 17, 2, 2);
  }

  return { canvas: cv, solido };
}

function montarLand(land: LandDef): { canvas: HTMLCanvasElement; solido: Uint8Array } {
  if (land.id === 'land_bosque') {
    return montarBosqueResidencial(land);
  }
  const W = land.w;
  const H = land.h;
  const cv = document.createElement('canvas');
  cv.width = W * T;
  cv.height = H * T;
  const c = cv.getContext('2d')!;
  const solido = new Uint8Array(W * H);

  // Semente determinística por Land (todos os jogadores online veem o mesmo mapa)
  let semente = [...land.id].reduce((n, letra) => n * 31 + letra.charCodeAt(0), 37) % 233280;
  const rnd = () => {
    semente = (semente * 9301 + 49297) % 233280;
    return semente / 233280;
  };

  // 0 base, 1 caminho/trilha, 2 agua/lama funda (solida), 3 ponte/tábua, 4 clareira livre, 5 arena boss, 6 borda de pedra da arena
  const tipo = new Uint8Array(W * H);
  const marca = (x0: number, y0: number, w: number, h: number, t: number) => {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (x >= 0 && y >= 0 && x < W && y < H) tipo[y * W + x] = t;
      }
    }
  };

  const arena = obterArenaBoss(land.id);
  const midX = Math.floor(W / 2);
  const midY = Math.floor(H * 0.62);

  // Estradas/trilhas principais proporcionais ao tamanho do mapa (pronto para mapas maiores no futuro)
  marca(midX - 2, midY, 4, H - midY - 2, 1);          // eixo central sul -> avenida
  marca(8, midY, W - 16, 3, 1);                       // eixo horizontal principal abaixo da arena
  marca(10, 12, 3, midY - 10, 1);                     // trilha oeste
  marca(W - 13, 12, 3, midY - 10, 1);                 // trilha leste
  marca(10, 18, 12, 3, 1);                            // ligação oeste -> arena
  marca(W - 22, 18, 12, 3, 1);                        // ligação leste -> arena
  for (const portal of PORTAIS_LANDS) if (portal.origem === land.id) marca(portal.tx - 2, portal.ty - 2, 5, 5, 4);

  // Abertura de estrada na borda para Lands de acesso a pé
  if (land.acesso === 'estrada' && land.bordaSaida === 'leste') {
    marca(W - 13, midY, 13, 4, 1);
    marca(W - 6, midY - 1, 6, 6, 1);
  } else if (land.acesso === 'estrada' && land.bordaSaida === 'sul') {
    marca(midX - 2, midY, 4, H - midY, 1);
    marca(midX - 3, H - 5, 6, 5, 1);
  } else {
    // Clareira segura ao redor do portal de volta
    marca(Math.floor(land.portalVolta.tx) - 5, Math.floor(land.portalVolta.ty) - 5, 10, 8, 4);
  }

  if (land.id === 'land_pantano') {
    // Poças grandes de água turva no pântano (fora da Arena do Boss)
    const pocas: [number, number, number, number][] = [
      [11, 13, 5.2, 3.8],
      [14, 44, 6.2, 4.2],
      [W - 12, 13, 5.2, 3.8],
      [25, 45, 5.5, 3.8],
      [W - 18, 44, 6.4, 4.4],
    ];
    pocas.forEach(([cx, cy, rx, ry]) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          if (x <= 1 || y <= 1 || x >= W - 2 || y >= H - 2) continue;
          const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
          if (d <= 1 && tipo[y * W + x] !== 4) {
            tipo[y * W + x] = tipo[y * W + x] === 1 ? 3 : 2;
          }
        }
      }
    });
  } else if (land.id === 'land_deserto') {
    // Dois pequenos oásis nos quadrantes distantes da arena
    const oasis: [number, number][] = [[W - 13, 43], [14, 43]];
    oasis.forEach(([ox, oy]) => {
      for (let y = oy - 4; y <= oy + 4; y++) {
        for (let x = ox - 4; x <= ox + 4; x++) {
          if (x <= 2 || y <= 2 || x >= W - 3 || y >= H - 3) continue;
          if (((x - ox) / 4) ** 2 + ((y - oy) / 3.4) ** 2 <= 1 && tipo[y * W + x] === 0) {
            tipo[y * W + x] = 2;
          }
        }
      }
    });
  } else if ((land.id as string) === 'land_bosque') {
    marca(16, 14, 9, 7, 4);
    marca(31, 14, 9, 7, 4);
  }

  // Arena do Boss ampla com borda de pedra e 3 entradas limpas (Sul, Oeste, Leste)
  if (land.temBoss) {
    const rArena = arena.raioBlocos;
    const rMax = Math.ceil(rArena + 3);
    for (let y = arena.cy - rMax; y <= arena.cy + rMax; y++) {
      for (let x = arena.cx - rMax; x <= arena.cx + rMax; x++) {
        if (x <= 1 || y <= 1 || x >= W - 2 || y >= H - 2) continue;
        const d = Math.hypot(x - arena.cx, y - arena.cy);
        if (d <= rArena - 0.8) {
          tipo[y * W + x] = 5;
        } else if (d <= rArena + 0.6) {
          // Borda de pedra esculpida, deixando passagens largas Sul, Oeste e Leste abertas!
          const aberturaSul = y > arena.cy && Math.abs(x - arena.cx) <= 2.5;
          const aberturaOeste = x < arena.cx && Math.abs(y - arena.cy) <= 2.2;
          const aberturaLeste = x > arena.cx && Math.abs(y - arena.cy) <= 2.2;
          tipo[y * W + x] = aberturaSul || aberturaOeste || aberturaLeste ? 5 : 6;
        } else if (d <= rArena + 2.4 && tipo[y * W + x] !== 1) {
          tipo[y * W + x] = 4;
        }
      }
    }
    marca(arena.cx - 2, arena.cy + rArena - 1, 4, Math.max(4, midY - (arena.cy + rArena - 1) + 2), 1); // avenida sul -> arena
    marca(11, arena.cy - 1, Math.max(4, arena.cx - rArena - 10), 3, 1); // acesso oeste -> arena
    marca(arena.cx + rArena, arena.cy - 1, Math.max(4, W - 12 - (arena.cx + rArena)), 3, 1); // acesso leste -> arena
  }

  // 1) Fundo base temático
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const X = x * T;
      const Y = y * T;
      const r = rnd();

      if (land.bioma) {
        const b = land.bioma;
        c.fillStyle = r > .48 ? b.chao : b.variacao;
        c.fillRect(X, Y, T, T);
        c.fillStyle = r > .86 ? b.brilho : b.detalhe;
        c.fillRect(X + 3 + (x % 5), Y + 4 + (y % 5), b.forma === 'neon' ? 6 : 3, 1);
        if (b.forma === 'neon' && x % 4 === 0) { c.fillStyle = '#171226'; c.fillRect(X, Y + 12, T, 4); }
        if (b.forma === 'nuvem' && r > .7) { c.fillStyle = '#fff'; c.fillRect(X + 3, Y + 3, 9, 2); }
      } else if ((land.id as string) === 'land_bosque') {
        c.fillStyle = r > 0.66 ? '#3d8b37' : r > 0.33 ? '#357a30' : '#44993d';
        c.fillRect(X, Y, T, T);
        for (let i = 0; i < 3; i++) {
          c.fillStyle = rnd() > 0.5 ? '#286124' : '#58b350';
          c.fillRect(X + Math.floor(rnd() * 14), Y + Math.floor(rnd() * 14), 1, 2);
        }
        if (rnd() > 0.92) {
          c.fillStyle = rnd() > 0.5 ? '#fde047' : '#f472b6';
          c.fillRect(X + 6, Y + 6, 2, 2);
        }
      } else if (land.id === 'land_pantano') {
        c.fillStyle = r > 0.66 ? '#465236' : r > 0.33 ? '#3d482f' : '#4f5c3d';
        c.fillRect(X, Y, T, T);
        for (let i = 0; i < 3; i++) {
          c.fillStyle = rnd() > 0.5 ? '#2e3823' : '#5e6d47';
          c.fillRect(X + Math.floor(rnd() * 13), Y + Math.floor(rnd() * 13), 2, 2);
        }
        if (rnd() > 0.91) {
          c.fillStyle = '#a3e635';
          c.fillRect(X + 6, Y + 7, 3, 2);
          c.fillStyle = '#ecfccb';
          c.fillRect(X + 7, Y + 9, 1, 2);
        }
      } else if (land.id === 'land_deserto') {
        c.fillStyle = r > 0.66 ? '#e5b96f' : r > 0.33 ? '#dca95c' : '#ecc57e';
        c.fillRect(X, Y, T, T);
        if (rnd() > 0.72) {
          c.fillStyle = '#c89245';
          c.fillRect(X + 2, Y + 8, 8, 1);
        }
        if (rnd() > 0.88) {
          c.fillStyle = '#f7dca4';
          c.fillRect(X + 5, Y + 4, 4, 1);
        }
      } else {
        // Picos do Eco: neve e gelo
        c.fillStyle = r > 0.66 ? '#dbeafe' : r > 0.33 ? '#cfe4f9' : '#e5f0ff';
        c.fillRect(X, Y, T, T);
        for (let i = 0; i < 2; i++) {
          c.fillStyle = rnd() > 0.5 ? '#b3d4f5' : '#ffffff';
          c.fillRect(X + Math.floor(rnd() * 13), Y + Math.floor(rnd() * 13), 3, 1);
        }
        if (rnd() > 0.92) {
          c.fillStyle = '#93c5fd';
          c.fillRect(X + 6, Y + 6, 3, 2);
        }
      }
    }
  }

  // 2) Trilhas, água, pontes e Arena do Boss
  const viz = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : tipo[y * W + x]);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = tipo[y * W + x];
      const X = x * T;
      const Y = y * T;

      if (t === 1) {
        if (land.bioma) {
          c.fillStyle = land.bioma.trilha; c.fillRect(X, Y, T, T);
          c.fillStyle = land.bioma.detalhe; c.fillRect(X, Y, T, 1);
          if ((x + y) % 3 === 0) c.fillRect(X + 5, Y + 8, 5, 1);
        } else if ((land.id as string) === 'land_bosque') {
          c.fillStyle = '#c8a16b';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#b48b55';
          c.fillRect(X + 2, Y + 3, 4, 2);
          c.fillRect(X + 10, Y + 11, 3, 2);
        } else if (land.id === 'land_pantano') {
          c.fillStyle = '#5c4b37';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#473929';
          c.fillRect(X + 3, Y + 4, 5, 2);
          c.fillRect(X + 9, Y + 10, 4, 2);
        } else if (land.id === 'land_deserto') {
          c.fillStyle = (x + y) % 2 ? '#c9975b' : '#be8c50';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#9c6e3b';
          c.fillRect(X, Y, T, 1);
          c.fillRect(X, Y, 1, T);
        } else {
          c.fillStyle = (x + y) % 2 ? '#94a3b8' : '#8596ad';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#64748b';
          c.fillRect(X, Y, T, 1);
          c.fillRect(X, Y, 1, T);
          if (rnd() > 0.65) {
            c.fillStyle = '#e0f2fe';
            c.fillRect(X + 2, Y + 2, 5, 2);
          }
        }
      } else if (t === 2) {
        if (land.id === 'land_pantano') {
          c.fillStyle = '#254a42';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#387063';
          if (rnd() > 0.5) c.fillRect(X + 3, Y + 5, 6, 2);
          if (rnd() > 0.84) {
            c.fillStyle = '#a3e635';
            c.fillRect(X + 7, Y + 8, 2, 2);
          }
        } else {
          c.fillStyle = '#0ea5e9';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#7dd3fc';
          if (rnd() > 0.5) c.fillRect(X + 4, Y + 6, 6, 1);
        }
        solido[y * W + x] = 1;
      } else if (t === 3) {
        c.fillStyle = '#7c4e2b';
        c.fillRect(X, Y, T, T);
        c.fillStyle = '#925e36';
        c.fillRect(X + 1, Y + 1, T - 2, T - 2);
        c.fillStyle = '#4e3019';
        c.fillRect(X, Y, 1, T);
        c.fillRect(X + 8, Y, 1, T);
      } else if (t === 5 || t === 6) {
        // Piso temático e borda de pedra esculpida da Arena do Boss
        const dist = Math.hypot(x - arena.cx, y - arena.cy);
        if (land.bioma) {
          c.fillStyle = t === 6 ? land.bioma.obstaculo : land.bioma.chao;
          c.fillRect(X, Y, T, T);
          c.fillStyle = land.bioma.detalhe;
          c.fillRect(X, Y, T, 1); c.fillRect(X, Y, 1, T);
          if (t === 6) { c.fillStyle = land.bioma.brilho; c.fillRect(X + 3, Y + 3, 10, 2); }
          else if (Math.abs(dist - 5.2) < .55 || Math.abs(dist - (arena.raioBlocos - 4.5)) < .6) {
            c.fillStyle = land.bioma.brilho; c.fillRect(X + 5, Y + 5, 6, 6);
          }
        } else if (land.id === 'land_pantano') {
          c.fillStyle = t === 6 ? '#3f4c3c' : (x + y) % 2 ? '#2c352b' : '#242c23';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#181f17';
          c.fillRect(X, Y, T, 1);
          c.fillRect(X, Y, 1, T);
          if (t === 6) {
            c.fillStyle = '#576853';
            c.fillRect(X + 1, Y + 1, T - 2, 3);
            c.fillStyle = '#252e23';
            c.fillRect(X + 1, Y + T - 3, T - 2, 2);
            if ((x + y) % 3 === 0) {
              c.fillStyle = 'rgba(163,230,53,0.45)';
              c.fillRect(X + 4, Y + 5, 4, 2);
            }
          } else if (Math.abs(dist - (arena.raioBlocos - 4.5)) < 0.6) {
            c.fillStyle = 'rgba(168,85,247,0.28)';
            c.fillRect(X + 2, Y + 2, T - 4, T - 4);
          } else if (Math.abs(dist - 5.2) < 0.55) {
            c.fillStyle = 'rgba(163,230,53,0.22)';
            c.fillRect(X + 3, Y + 3, T - 6, T - 6);
          }
        } else if (land.id === 'land_deserto') {
          c.fillStyle = t === 6 ? '#b0844b' : (x + y) % 2 ? '#805e35' : '#73532d';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#4e351a';
          c.fillRect(X, Y, T, 1);
          c.fillRect(X, Y, 1, T);
          if (t === 6) {
            c.fillStyle = '#d9ae72';
            c.fillRect(X + 1, Y + 1, T - 2, 3);
            c.fillStyle = '#694823';
            c.fillRect(X + 1, Y + T - 3, T - 2, 2);
            if ((x + y) % 3 === 0) {
              c.fillStyle = 'rgba(251,191,36,0.52)';
              c.fillRect(X + 4, Y + 5, 5, 2);
            }
          } else if (Math.abs(dist - (arena.raioBlocos - 4.5)) < 0.6) {
            c.fillStyle = 'rgba(251,191,36,0.28)';
            c.fillRect(X + 2, Y + 2, T - 4, T - 4);
          } else if (Math.abs(dist - 5.2) < 0.55) {
            c.fillStyle = 'rgba(239,68,68,0.24)';
            c.fillRect(X + 3, Y + 3, T - 6, T - 6);
          }
        } else {
          c.fillStyle = t === 6 ? '#475569' : (x + y) % 2 ? '#2b374b' : '#232e40';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#172030';
          c.fillRect(X, Y, T, 1);
          c.fillRect(X, Y, 1, T);
          if (t === 6) {
            c.fillStyle = '#94a3b8';
            c.fillRect(X + 1, Y + 1, T - 2, 3);
            c.fillStyle = '#1e293b';
            c.fillRect(X + 1, Y + T - 3, T - 2, 2);
            if ((x + y) % 3 === 0) {
              c.fillStyle = 'rgba(125,211,252,0.55)';
              c.fillRect(X + 4, Y + 5, 5, 2);
            }
          } else if (Math.abs(dist - (arena.raioBlocos - 4.5)) < 0.6) {
            c.fillStyle = 'rgba(56,189,248,0.28)';
            c.fillRect(X + 2, Y + 2, T - 4, T - 4);
          } else if (Math.abs(dist - 5.2) < 0.55) {
            c.fillStyle = 'rgba(250,204,21,0.22)';
            c.fillRect(X + 3, Y + 3, T - 6, T - 6);
          }
        }
      }
    }
  }

  // Símbolo central grandioso + pilares monumentais + bases dos braseiros da Arena do Boss
  if (land.temBoss) {
    const acx = arena.x;
    const acy = arena.y;
    const corAro1 =
      land.bioma ? land.bioma.brilho : land.id === 'land_pantano'
        ? 'rgba(163,230,53,0.48)'
        : land.id === 'land_deserto'
          ? 'rgba(251,191,36,0.52)'
          : 'rgba(125,211,252,0.5)';
    const corAro2 =
      land.bioma ? land.bioma.detalhe : land.id === 'land_pantano'
        ? 'rgba(192,132,252,0.4)'
        : land.id === 'land_deserto'
          ? 'rgba(248,113,113,0.38)'
          : 'rgba(250,204,21,0.38)';
    c.save();
    c.strokeStyle = corAro1;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(acx, acy, 48, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = corAro2;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(acx, acy, 112, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = corAro1;
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(acx, acy, arena.raioPx - 14, 0, Math.PI * 2);
    c.stroke();
    // 8 raios rúnicos ligando o anel interno ao externo
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      c.strokeStyle = i % 2 === 0 ? corAro1 : corAro2;
      c.beginPath();
      c.moveTo(acx + Math.cos(a) * 48, acy + Math.sin(a) * 48);
      c.lineTo(acx + Math.cos(a) * 112, acy + Math.sin(a) * 112);
      c.stroke();
    }
    // Nota/clave monumental no centro da arena
    c.fillStyle = corAro1;
    c.fillRect(acx - 3, acy - 24, 6, 42);
    c.fillRect(acx - 14, acy + 10, 16, 10);
    c.fillRect(acx, acy - 24, 15, 6);
    c.fillRect(acx + 2, acy - 14, 12, 4);
    c.restore();

    // Pilares monumentais temáticos na borda da arena
    const desenharPilarArena = (px: number, py: number) => {
      if (px <= 1 || py <= 1 || px >= W - 2 || py >= H - 2) return;
      const X = px * T;
      const Y = py * T;
      c.fillStyle = 'rgba(0,0,0,0.34)';
      c.fillRect(X - 2, Y + 12, T + 4, 5);
      c.fillStyle = CONT;
      c.fillRect(X, Y - 16, T, 31);
      const corBase = land.id === 'land_pantano' ? '#4a5746' : land.id === 'land_deserto' ? '#c29255' : '#64748b';
      const corLuz = land.id === 'land_pantano' ? '#6d7f67' : land.id === 'land_deserto' ? '#ecc68c' : '#cbd5e1';
      const corSombra = land.id === 'land_pantano' ? '#2c3629' : land.id === 'land_deserto' ? '#7c5328' : '#334155';
      const corGema = land.id === 'land_pantano' ? '#a3e635' : land.id === 'land_deserto' ? '#fbbf24' : '#38bdf8';
      c.fillStyle = corBase;
      c.fillRect(X + 1, Y - 15, T - 2, 29);
      c.fillStyle = corLuz;
      c.fillRect(X + 2, Y - 15, 4, 27);
      c.fillStyle = corSombra;
      c.fillRect(X + T - 5, Y - 15, 4, 27);
      // Capitel e base esculpidos
      c.fillStyle = corLuz;
      c.fillRect(X - 1, Y - 16, T + 2, 4);
      c.fillRect(X - 1, Y + 10, T + 2, 4);
      // Runa brilhante cravada no pilar
      c.fillStyle = CONT;
      c.fillRect(X + 5, Y - 7, 6, 10);
      c.fillStyle = corGema;
      c.fillRect(X + 6, Y - 6, 4, 8);
      c.fillStyle = '#ffffff';
      c.fillRect(X + 7, Y - 5, 2, 3);
      solido[py * W + px] = 1;
    };
    arena.pilares.forEach(([px, py]) => desenharPilarArena(px, py));

    // Bases de pedra dos braseiros/tochas da arena (chamas animadas desenhadas em tempo real)
    arena.tochas.forEach(([tx, ty]) => {
      if (tx <= 1 || ty <= 1 || tx >= W - 2 || ty >= H - 2) return;
      const cx = tx * T + 8;
      const by = ty * T + 12;
      c.fillStyle = 'rgba(0,0,0,0.3)';
      c.fillRect(cx - 6, by, 12, 3);
      c.fillStyle = CONT;
      c.fillRect(cx - 5, by - 9, 10, 10);
      c.fillStyle = '#475569';
      c.fillRect(cx - 4, by - 8, 8, 8);
      c.fillStyle = '#94a3b8';
      c.fillRect(cx - 4, by - 8, 3, 7);
      c.fillStyle = '#1e293b';
      c.fillRect(cx - 3, by - 9, 6, 3);
      solido[ty * W + tx] = 1;
    });
  }

  // Funções de obstáculos temáticos
  const arvoreVerde = (x: number, y: number, pinheiro = false) => {
    const cx = x * T + 8, base = y * T + 15;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cx - 7, base - 2, 14, 3);
    c.fillStyle = CONT; c.fillRect(cx - 3, base - 10, 6, 10);
    c.fillStyle = '#6d4325'; c.fillRect(cx - 2, base - 10, 4, 9);
    if (pinheiro) {
      c.fillStyle = CONT;
      c.fillRect(cx - 8, base - 15, 16, 7);
      c.fillRect(cx - 6, base - 21, 12, 7);
      c.fillRect(cx - 3, base - 26, 6, 6);
      c.fillStyle = '#1b5e20';
      c.fillRect(cx - 7, base - 14, 14, 5);
      c.fillStyle = '#2e7d32';
      c.fillRect(cx - 5, base - 20, 10, 6);
      c.fillStyle = '#43a047';
      c.fillRect(cx - 2, base - 25, 4, 5);
    } else {
      bolha(c, cx, base - 17, 9, '#123818');
      bolha(c, cx, base - 17, 8, '#1f6428');
      bolha(c, cx - 2, base - 19, 5, '#3b9b44');
    }
    solido[y * W + x] = 1;
  };

  const arvoreMorta = (x: number, y: number) => {
    const cx = x * T + 8, base = y * T + 15;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cx - 6, base - 2, 12, 3);
    c.fillStyle = CONT;
    c.fillRect(cx - 3, base - 18, 6, 18);
    c.fillRect(cx - 9, base - 16, 7, 3);
    c.fillRect(cx + 2, base - 20, 7, 3);
    c.fillRect(cx - 8, base - 21, 3, 6);
    c.fillRect(cx + 6, base - 24, 3, 5);
    c.fillStyle = '#4a3d34';
    c.fillRect(cx - 2, base - 17, 4, 16);
    c.fillRect(cx - 8, base - 15, 6, 2);
    c.fillRect(cx + 2, base - 19, 6, 2);
    c.fillStyle = '#6b5b4f';
    c.fillRect(cx - 2, base - 17, 1, 15);
    solido[y * W + x] = 1;
  };

  const cacto = (x: number, y: number) => {
    const cx = x * T + 8, base = y * T + 15;
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(cx - 6, base - 2, 12, 3);
    c.fillStyle = CONT;
    c.fillRect(cx - 3, base - 18, 6, 18);
    c.fillRect(cx - 8, base - 13, 5, 4);
    c.fillRect(cx - 8, base - 17, 4, 6);
    c.fillRect(cx + 3, base - 11, 5, 4);
    c.fillRect(cx + 5, base - 16, 4, 7);
    c.fillStyle = '#15803d';
    c.fillRect(cx - 2, base - 17, 4, 16);
    c.fillRect(cx - 7, base - 12, 5, 2);
    c.fillRect(cx - 7, base - 16, 2, 5);
    c.fillRect(cx + 2, base - 10, 5, 2);
    c.fillRect(cx + 6, base - 15, 2, 6);
    c.fillStyle = '#4ade80';
    c.fillRect(cx - 1, base - 16, 1, 14);
    solido[y * W + x] = 1;
  };

  const ruinaDeserto = (x: number, y: number) => {
    const X = x * T + 2, Y = y * T;
    const h = rnd() > 0.45 ? 16 : 11;
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(X - 1, Y + 13, 14, 3);
    c.fillStyle = CONT; c.fillRect(X, Y + 15 - h, 12, h);
    c.fillStyle = '#c49b66'; c.fillRect(X + 1, Y + 16 - h, 10, h - 2);
    c.fillStyle = '#e2be8a'; c.fillRect(X + 1, Y + 16 - h, 4, h - 2);
    c.fillStyle = '#967042'; c.fillRect(X + 8, Y + 16 - h, 3, h - 2);
    solido[y * W + x] = 1;
  };

  const rochaNeve = (x: number, y: number, cristal = false) => {
    const cx = x * T + 8, cy = y * T + 9;
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(cx - 7, cy + 4, 14, 3);
    if (cristal) {
      c.fillStyle = CONT;
      c.fillRect(cx - 4, cy - 10, 8, 16);
      c.fillRect(cx - 7, cy - 4, 14, 10);
      c.fillStyle = '#38bdf8';
      c.fillRect(cx - 3, cy - 9, 6, 14);
      c.fillRect(cx - 6, cy - 3, 12, 8);
      c.fillStyle = '#e0f2fe';
      c.fillRect(cx - 2, cy - 8, 2, 10);
    } else {
      bolha(c, cx, cy, 7, CONT);
      bolha(c, cx, cy, 6, '#64748b');
      bolha(c, cx - 1, cy - 2, 4, '#cbd5e1');
      c.fillStyle = '#f8fafc';
      c.fillRect(cx - 4, cy - 5, 8, 3);
    }
    solido[y * W + x] = 1;
  };

  const pinheiroNeve = (x: number, y: number) => {
    const cx = x * T + 8, base = y * T + 15;
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(cx - 7, base - 2, 14, 3);
    c.fillStyle = CONT; c.fillRect(cx - 3, base - 8, 6, 8);
    c.fillStyle = '#5c3b22'; c.fillRect(cx - 2, base - 8, 4, 7);
    c.fillStyle = CONT;
    c.fillRect(cx - 8, base - 14, 16, 7);
    c.fillRect(cx - 6, base - 20, 12, 7);
    c.fillRect(cx - 3, base - 25, 6, 6);
    c.fillStyle = '#1e4b5f';
    c.fillRect(cx - 7, base - 13, 14, 5);
    c.fillStyle = '#2d6a7f';
    c.fillRect(cx - 5, base - 19, 10, 5);
    c.fillStyle = '#f0f9ff';
    c.fillRect(cx - 6, base - 14, 12, 2);
    c.fillRect(cx - 4, base - 20, 8, 2);
    c.fillRect(cx - 2, base - 24, 4, 3);
    solido[y * W + x] = 1;
  };

  const bordaObstaculo = (x: number, y: number) => {
    if (land.bioma) {
      const b = land.bioma, X = x * T, Y = y * T;
      c.fillStyle = '#171422'; c.fillRect(X + 2, Y + 2, 12, 13);
      c.fillStyle = b.obstaculo; c.fillRect(X + 3, Y + 3, 10, 11);
      c.fillStyle = b.brilho;
      if (b.forma === 'mandacaru') { c.fillRect(X + 7, Y - 8, 3, 17); c.fillRect(X + 4, Y - 1, 3, 2); c.fillRect(X + 10, Y - 4, 3, 2); }
      else if (b.forma === 'neon') { c.fillRect(X + 4, Y - 6, 8, 10); c.fillRect(X + 6, Y - 9, 4, 2); }
      else if (b.forma === 'rocha') { c.fillRect(X + 5, Y - 3, 6, 3); c.fillRect(X + 7, Y - 6, 2, 3); }
      else if (b.forma === 'junco') { c.fillRect(X + 5, Y - 8, 2, 16); c.fillRect(X + 10, Y - 5, 2, 13); }
      else if (b.forma === 'palmeira') { c.fillRect(X + 7, Y - 9, 3, 16); c.fillRect(X + 2, Y - 10, 12, 3); }
      else if (b.forma === 'nuvem') { c.fillRect(X + 2, Y - 4, 12, 6); c.fillRect(X + 5, Y - 7, 7, 5); }
      else { c.fillRect(X + 7, Y - 8, 3, 17); c.fillRect(X + 2, Y - 9, 12, 7); }
      solido[y * W + x] = 1;
    } else if (land.id === 'land_bosque') arvoreVerde(x, y, (x + y) % 2 === 0);
    else if (land.id === 'land_pantano') arvoreMorta(x, y);
    else if (land.id === 'land_deserto') {
      if ((x + y) % 3 === 0) cacto(x, y);
      else ruinaDeserto(x, y);
    } else {
      if ((x + y) % 3 === 0) pinheiroNeve(x, y);
      else rochaNeve(x, y, (x + y) % 5 === 0);
    }
  };

  // Moldura externa impedindo sair do mapa, MAS deixando aberta a saída de estrada nas Lands a pé
  const ehAberturaSul = (x: number) =>
    land.acesso === 'estrada' && land.bordaSaida === 'sul' && x >= midX - 2 && x <= midX + 1;
  const ehAberturaLeste = (y: number) =>
    land.acesso === 'estrada' && land.bordaSaida === 'leste' && y >= midY && y <= midY + 3;

  for (let x = 0; x < W; x++) {
    bordaObstaculo(x, 0);
    if (!ehAberturaSul(x)) bordaObstaculo(x, H - 1);
  }
  for (let y = 1; y < H - 1; y++) {
    bordaObstaculo(0, y);
    if (!ehAberturaLeste(y)) bordaObstaculo(W - 1, y);
  }

  const livreEnfeite = (x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (viz(x + dx, y + dy) !== 0) return false;
      }
    }
    return !solido[y * W + x];
  };

  // Vegetação/cenário temático interno proporcional à área do mapa
  const fatorArea = Math.max(1, (W * H) / (56 * 42));
  const qtdBase = (land.id as string) === 'land_bosque' ? 140 : land.id === 'land_pantano' ? 95 : land.id === 'land_deserto' ? 85 : 100;
  const qtd = Math.round(qtdBase * fatorArea);
  for (let i = 0; i < qtd; i++) {
    const x = 2 + Math.floor(rnd() * (W - 4));
    const y = 2 + Math.floor(rnd() * (H - 4));
    if (!livreEnfeite(x, y)) continue;
    if (land.bioma) {
      bordaObstaculo(x, y);
    } else if ((land.id as string) === 'land_bosque') {
      arvoreVerde(x, y, rnd() > 0.5);
    } else if (land.id === 'land_pantano') {
      arvoreMorta(x, y);
    } else if (land.id === 'land_deserto') {
      if (rnd() > 0.45) cacto(x, y);
      else ruinaDeserto(x, y);
    } else {
      const r = rnd();
      if (r > 0.55) pinheiroNeve(x, y);
      else if (r > 0.25) rochaNeve(x, y, false);
      else rochaNeve(x, y, true);
    }
  }

  return { canvas: cv, solido };
}

// ===== DESENHO DE PASSAGEM DE ESTRADA (A PÉ) NA BORDA DO MAPA =====
export function desenharPassagemEstrada(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  borda: BordaEstrada,
  cor: string,
  titulo: string,
  subtitulo: string,
  agora: number,
): void {
  const px = Math.round(x);
  const py = Math.round(y);
  const pulso = 0.5 + Math.sin(agora / 220) * 0.35;
  const desloc = Math.sin(agora / 220) * 2;

  // Faixa suave pulsante no chão marcando a travessia
  c.save();
  c.globalAlpha = 0.22 + pulso * 0.2;
  c.fillStyle = cor;
  if (borda === 'oeste' || borda === 'leste') {
    c.fillRect(px - 7, py - 24, 14, 48);
  } else {
    c.fillRect(px - 24, py - 7, 48, 14);
  }
  c.restore();

  // Seta direcional animada no meio da estrada
  const sx = px + (borda === 'oeste' ? -desloc : borda === 'leste' ? desloc : 0);
  const sy = py + (borda === 'norte' ? -desloc : borda === 'sul' ? desloc : 0);
  const ang = borda === 'oeste' ? Math.PI : borda === 'leste' ? 0 : borda === 'norte' ? -Math.PI / 2 : Math.PI / 2;
  c.save();
  c.translate(sx, sy);
  c.rotate(ang);
  c.fillStyle = CONT;
  c.beginPath();
  c.moveTo(9, 0);
  c.lineTo(-4, -6.5);
  c.lineTo(-1, 0);
  c.lineTo(-4, 6.5);
  c.closePath();
  c.fill();
  c.fillStyle = cor;
  c.beginPath();
  c.moveTo(7, 0);
  c.lineTo(-3, -4.5);
  c.lineTo(-0.5, 0);
  c.lineTo(-3, 4.5);
  c.closePath();
  c.fill();
  c.restore();

  // Placa de madeira lateral + texto bem legível
  const placaX = borda === 'oeste' ? px + 34 : borda === 'leste' ? px - 34 : px;
  const placaY = borda === 'norte' ? py + 26 : borda === 'sul' ? py - 24 : py - 30;

  c.font = 'bold 6.5px sans-serif';
  c.textAlign = 'center';
  const tw1 = c.measureText(titulo).width;
  c.font = 'bold 5.5px sans-serif';
  const tw2 = c.measureText(subtitulo).width;
  const tw = Math.max(54, Math.max(tw1, tw2) + 12);

  // Haste pequena de madeira
  c.fillStyle = CONT;
  c.fillRect(placaX - 2, placaY + 1, 4, 8);
  c.fillStyle = '#8d5b34';
  c.fillRect(placaX - 1, placaY + 1, 2, 7);

  // Quadro da placa
  c.fillStyle = 'rgba(20,14,12,0.92)';
  c.fillRect(placaX - tw / 2, placaY - 16, tw, 17);
  c.fillStyle = cor;
  c.fillRect(placaX - tw / 2, placaY, tw, 1.5);
  c.font = 'bold 6.5px sans-serif';
  c.fillStyle = '#ffffff';
  c.fillText(titulo, placaX, placaY - 8);
  c.font = 'bold 5.5px sans-serif';
  c.fillStyle = cor;
  c.fillText(subtitulo, placaX, placaY - 2);
}

// ===== DESENHO DE PORTAL DE PEDRA COM BRILHO ANIMADO =====
export function desenharPortal(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  cor: string,
  corClaro: string,
  titulo: string,
  subtitulo: string,
  agora: number,
  perto: boolean,
): void {
  const px = Math.round(x);
  const py = Math.round(y);
  const pulso = 0.72 + Math.sin(agora / 220) * 0.24;

  // Sombra + halo luminoso no chão
  c.fillStyle = 'rgba(0,0,0,0.34)';
  c.fillRect(px - 15, py - 2, 30, 5);
  c.save();
  c.globalAlpha = 0.22 * pulso;
  c.fillStyle = cor;
  c.beginPath();
  c.ellipse(px, py - 1, 18, 6, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // Arco de pedra (base, colunas esquerda/direita e lintel curvo)
  c.fillStyle = CONT;
  c.fillRect(px - 15, py - 27, 30, 27);
  c.fillRect(px - 12, py - 31, 24, 5);

  // Energia brilhante interna do portal
  c.fillStyle = cor;
  c.fillRect(px - 9, py - 22, 18, 21);
  c.save();
  c.globalAlpha = pulso;
  c.fillStyle = corClaro;
  c.fillRect(px - 6, py - 20, 12, 17);
  const faixaY = py - 4 - ((Math.floor(agora / 60)) % 15);
  c.fillStyle = '#ffffff';
  c.fillRect(px - 4, faixaY, 8, 2);
  c.restore();

  // Pilares de pedra cinza com relevo
  c.fillStyle = '#64748b';
  c.fillRect(px - 14, py - 26, 5, 25);
  c.fillRect(px + 9, py - 26, 5, 25);
  c.fillStyle = '#94a3b8';
  c.fillRect(px - 13, py - 25, 2, 23);
  c.fillRect(px + 10, py - 25, 2, 23);
  c.fillStyle = '#334155';
  c.fillRect(px - 14, py - 17, 5, 1);
  c.fillRect(px - 14, py - 9, 5, 1);
  c.fillRect(px + 9, py - 17, 5, 1);
  c.fillRect(px + 9, py - 9, 5, 1);

  // Arco superior + pedra-chave brilhante
  c.fillStyle = '#64748b';
  c.fillRect(px - 13, py - 27, 26, 5);
  c.fillRect(px - 11, py - 30, 22, 4);
  c.fillStyle = '#cbd5e1';
  c.fillRect(px - 10, py - 29, 20, 1);
  c.fillStyle = CONT;
  c.fillRect(px - 3, py - 30, 6, 6);
  c.fillStyle = corClaro;
  c.fillRect(px - 2, py - 29, 4, 4);
  c.fillStyle = '#ffffff';
  c.fillRect(px - 1, py - 29, 2, 2);

  // Placa flutuante com nome e nível recomendado
  const fl = perto ? Math.sin(agora / 160) * 1.5 : 0;
  const ly = py - 35 + fl;
  c.font = 'bold 6.5px sans-serif';
  c.textAlign = 'center';
  const tw1 = c.measureText(titulo).width;
  c.font = 'bold 5.5px sans-serif';
  const tw2 = c.measureText(subtitulo).width;
  const tw = Math.max(46, Math.max(tw1, tw2) + 12);

  c.fillStyle = perto ? 'rgba(20,14,12,0.96)' : 'rgba(20,14,12,0.86)';
  c.fillRect(px - tw / 2, ly - 15, tw, 17);
  c.fillStyle = cor;
  c.fillRect(px - tw / 2, ly + 1, tw, 1.5);
  c.font = 'bold 6.5px sans-serif';
  c.fillStyle = '#ffffff';
  c.fillText(titulo, px, ly - 7);
  c.font = 'bold 5.5px sans-serif';
  c.fillStyle = corClaro;
  c.fillText(subtitulo, px, ly - 1);
}


// ===== RUNAS BRILHANTES E TOCHAS ANIMADAS DA ARENA DO BOSS (desenha só o que está na tela) =====
export function desenharDetalhesArenaBossAnimados(
  c: CanvasRenderingContext2D,
  landId: LandId,
  camX: number,
  camY: number,
  vw: number,
  vh: number,
  agora: number,
  runBoss = 1,
): void {
  const land = LANDS[landId];
  if (!land?.temBoss) return;
  const arena = obterArenaBoss(landId);
  // Descarta tudo de uma vez se a arena inteira está fora da tela
  if (
    arena.x + arena.raioPx + 24 < camX ||
    arena.x - arena.raioPx - 24 > camX + vw ||
    arena.y + arena.raioPx + 24 < camY ||
    arena.y - arena.raioPx - 24 > camY + vh
  ) {
    return;
  }

  const corRuna =
    runBoss >= 5
      ? '#f43f5e'
      : land.bioma ? land.bioma.brilho
      : landId === 'land_pantano'
        ? '#a3e635'
        : landId === 'land_deserto'
          ? '#fbbf24'
          : '#38bdf8';
  const corChama =
    land.bioma ? land.bioma.detalhe : landId === 'land_pantano'
      ? '#a3e635'
      : landId === 'land_deserto'
        ? '#f97316'
        : '#38bdf8';
  const corChamaCentro =
    land.bioma ? land.bioma.brilho : landId === 'land_pantano'
      ? '#ecfccb'
      : landId === 'land_deserto'
        ? '#fef08a'
        : '#e0f2fe';

  // Runas pulsantes no chão (somente as visíveis)
  c.save();
  for (const r of arena.runas) {
    if (r.x < camX - 18 || r.x > camX + vw + 18 || r.y < camY - 18 || r.y > camY + vh + 18) continue;
    const pulso = 0.25 + (0.5 + 0.5 * Math.sin(agora / 340 + r.fase)) * 0.45;
    c.globalAlpha = pulso;
    c.strokeStyle = corRuna;
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(r.x, r.y, 8, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = corRuna;
    c.fillRect(Math.round(r.x) - 1, Math.round(r.y) - 4, 2, 8);
    c.fillRect(Math.round(r.x) - 4, Math.round(r.y) - 1, 8, 2);
  }
  c.restore();

  // Chamas animadas nos braseiros/tochas (somente os visíveis)
  for (let i = 0; i < arena.tochas.length; i++) {
    const [tx, ty] = arena.tochas[i];
    const cx = tx * T + 8;
    const fy = ty * T + 3;
    if (cx < camX - 20 || cx > camX + vw + 20 || fy < camY - 24 || fy > camY + vh + 24) continue;
    const osc = Math.sin(agora / 110 + i * 1.3);
    const alt = 5 + Math.round(Math.abs(osc) * 3);
    const dx = Math.round(osc * 1.2);
    c.fillStyle = corChama;
    c.fillRect(cx - 3 + dx, fy - alt, 6, alt);
    c.fillRect(cx - 2 + dx, fy - alt - 2, 4, 2);
    c.fillStyle = corChamaCentro;
    c.fillRect(cx - 1 + dx, fy - Math.max(2, alt - 2), 3, Math.max(2, alt - 2));
  }
}

export function desenharLuzesArenaBossNoite(
  c: CanvasRenderingContext2D,
  landId: LandId,
  camX: number,
  camY: number,
  vw: number,
  vh: number,
  forcaLuz: number,
  bonito: boolean,
): void {
  const land = LANDS[landId];
  if (!land?.temBoss) return;
  const arena = obterArenaBoss(landId);
  if (
    arena.x + arena.raioPx + 40 < camX ||
    arena.x - arena.raioPx - 40 > camX + vw ||
    arena.y + arena.raioPx + 40 < camY ||
    arena.y - arena.raioPx - 40 > camY + vh
  ) {
    return;
  }
  const fl = Math.max(0.22, forcaLuz);
  const rgb =
    landId === 'land_pantano'
      ? '163,230,53'
      : landId === 'land_deserto'
        ? '251,191,36'
        : '56,189,248';
  c.save();
  if (bonito) c.globalCompositeOperation = 'lighter';
  for (const [tx, ty] of arena.tochas) {
    const lx = tx * T + 8;
    const ly = ty * T + 1;
    if (lx < camX - 36 || lx > camX + vw + 36 || ly < camY - 36 || ly > camY + vh + 36) continue;
    if (bonito) {
      c.fillStyle = `rgba(${rgb},${(0.16 * fl).toFixed(3)})`;
      c.beginPath();
      c.arc(lx, ly, 30, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = `rgba(255,255,255,${(0.24 * fl).toFixed(3)})`;
      c.beginPath();
      c.arc(lx, ly, 8, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = `rgba(${rgb},${(0.18 * fl).toFixed(3)})`;
      c.fillRect(lx - 14, ly - 14, 28, 28);
    }
  }
  c.restore();
}
