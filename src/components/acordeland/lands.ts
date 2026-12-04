// Sistema de Lands (zonas separadas com PVP ligado, estilo Albion),
// estradas a pé para Lands próximas e Portais apenas para Lands distantes.
// Cada Land é gerada UMA vez em canvas fora da tela e guardada em cache.

import { T, bolha } from './desenho';
import { BOSQUE_H, BOSQUE_W, LOTES_GEO, POSTES_BOSQUE } from './lotes';

export type LandId = 'land_bosque' | 'land_pantano' | 'land_deserto' | 'land_picos';
export type TipoAcessoLand = 'estrada' | 'portal';
export type BordaEstrada = 'oeste' | 'leste' | 'norte' | 'sul';

export type PaletaMonstroLand = {
  cor: string;
  claro: string;
  escuro: string;
  detalhe: string;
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

export const ARENA_BOSS_LAND = {
  cx: 28,
  cy: 14,
  x: 28 * T,
  y: 14 * T,
  raioBlocos: 9,
  raioPx: 9 * T,
};

const LAND_W = 56;
const LAND_H = 42;
const CONT = '#1d120d';

export const LANDS: Record<LandId, LandDef> = {
  land_bosque: {
    id: 'land_bosque',
    nome: 'Bosque das Cordas',
    nivelTexto: 'Residencial',
    nivelMin: 1,
    nivelMax: 1,
    nivelRef: 1,
    icone: '🏡',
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
    icone: '🐸',
    cor: '#2dd4bf',
    corPortal: '#14b8a6',
    corPortalClaro: '#99f6e4',
    acesso: 'estrada',
    bordaSaida: 'sul',
    w: LAND_W,
    h: LAND_H,
    temBoss: true,
    bossNome: 'Rainha Desafinada',
    multHp: 1.25,
    multDano: 1.12,
    multXp: 1.28,
    multCoins: 1.55,
    chanceRaid: 0.3,
    maxMonstros: 16,
    maxBaus: 6,
    moedasBauMin: 24,
    moedasBauMax: 40,
    chanceRaidBau: 0.58,
    portalVolta: { tx: 28, ty: LAND_H - 1.2 },
    spawnEntrada: { x: 28 * T, y: (LAND_H - 4.4) * T, dir: 2 },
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
    icone: '🏜️',
    cor: '#fbbf24',
    corPortal: '#f59e0b',
    corPortalClaro: '#fef08a',
    acesso: 'portal',
    w: LAND_W,
    h: LAND_H,
    temBoss: true,
    bossNome: 'Golem do Silêncio',
    multHp: 1.45,
    multDano: 1.25,
    multXp: 1.42,
    multCoins: 1.85,
    chanceRaid: 0.38,
    maxMonstros: 15,
    maxBaus: 6,
    moedasBauMin: 38,
    moedasBauMax: 56,
    chanceRaidBau: 0.68,
    portalVolta: { tx: 28, ty: 38 },
    spawnEntrada: { x: 28 * T, y: 34.5 * T, dir: 2 },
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
    icone: '🏔️',
    cor: '#7dd3fc',
    corPortal: '#38bdf8',
    corPortalClaro: '#e0f2fe',
    acesso: 'portal',
    w: LAND_W,
    h: LAND_H,
    temBoss: true,
    bossNome: 'Dragão do Eco',
    multHp: 1.6,
    multDano: 1.38,
    multXp: 1.6,
    multCoins: 2.2,
    chanceRaid: 0.46,
    maxMonstros: 15,
    maxBaus: 6,
    moedasBauMin: 52,
    moedasBauMax: 78,
    chanceRaidBau: 0.78,
    portalVolta: { tx: 28, ty: 38 },
    spawnEntrada: { x: 28 * T, y: 34.5 * T, dir: 2 },
    coresMonstro: [
      { cor: '#0284c7', claro: '#7dd3fc', escuro: '#0c4a6e', detalhe: '#ffffff' },
      { cor: '#6366f1', claro: '#c7d2fe', escuro: '#312e81', detalhe: '#38bdf8' },
      { cor: '#0891b2', claro: '#a5f3fc', escuro: '#164e63', detalhe: '#fde047' },
    ],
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
    placaSubtitulo: '🏡 Zona Segura · 24 lotes',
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
    placaSubtitulo: '⚔️ PVP · 🥀 Boss · A pé',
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
];

export function ehLand(id: string): id is LandId {
  return (
    id === 'land_bosque' ||
    id === 'land_pantano' ||
    id === 'land_deserto' ||
    id === 'land_picos'
  );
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

export function estaNaArenaBossLand(xPx: number, yPx: number, margemPx = 0): boolean {
  return Math.hypot(xPx - ARENA_BOSS_LAND.x, yPx - ARENA_BOSS_LAND.y) <= ARENA_BOSS_LAND.raioPx + margemPx;
}

// Cache de mapas das Lands: cada Land é construída UMA vez por sessão.
const cacheLands: Partial<Record<LandId, { canvas: HTMLCanvasElement; solido: Uint8Array }>> = {};

export function montarLandCached(id: LandId): { canvas: HTMLCanvasElement; solido: Uint8Array } {
  const pronto = cacheLands[id];
  if (pronto) return pronto;
  const gerado = montarLand(LANDS[id]);
  cacheLands[id] = gerado;
  return gerado;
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
  let semente = (land.id as string) === 'land_bosque' ? 37 : land.id === 'land_pantano' ? 73 : land.id === 'land_deserto' ? 113 : 197;
  const rnd = () => {
    semente = (semente * 9301 + 49297) % 233280;
    return semente / 233280;
  };

  // 0 base, 1 caminho/trilha, 2 agua/lama funda (solida), 3 ponte/tábua, 4 clareira livre, 5 arena boss
  const tipo = new Uint8Array(W * H);
  const marca = (x0: number, y0: number, w: number, h: number, t: number) => {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (x >= 0 && y >= 0 && x < W && y < H) tipo[y * W + x] = t;
      }
    }
  };

  // Estradas/trilhas principais ligando entradas e áreas de caça
  marca(26, 22, 4, 18, 1); // eixo central sul -> centro
  marca(8, 22, 40, 3, 1);  // eixo horizontal central
  marca(12, 10, 3, 24, 1); // trilha oeste
  marca(41, 10, 3, 24, 1); // trilha leste
  marca(12, 10, 32, 3, 1); // trilha norte

  // Abertura de estrada na borda para Lands de acesso a pé
  if (land.acesso === 'estrada' && land.bordaSaida === 'leste') {
    marca(41, 22, W - 41, 4, 1); // estrada leste saindo até a borda direita -> volta à Cidade
    marca(W - 6, 21, 6, 6, 1);   // chegada limpa
  } else if (land.acesso === 'estrada' && land.bordaSaida === 'sul') {
    marca(26, 22, 4, H - 22, 1); // estrada sul saindo até a borda inferior -> volta à Cidade
    marca(25, H - 5, 6, 5, 1);   // chegada limpa
  } else {
    // Clareira segura ao redor do portal de volta
    marca(Math.floor(land.portalVolta.tx) - 4, Math.floor(land.portalVolta.ty) - 5, 9, 7, 4);
  }

  if (land.id === 'land_pantano') {
    // Poças grandes de água turva no pântano (fora da Arena do Boss)
    const pocas: [number, number, number, number][] = [
      [8, 15, 5.5, 4],
      [12, 30, 5.5, 4],
      [44, 15, 5.5, 4],
      [18, 30, 5.5, 3.8],
      [39, 30, 6, 4.2],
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
    // Pequeno oásis no quadrante nordeste + ruínas
    const ox = 46, oy = 15;
    for (let y = oy - 4; y <= oy + 4; y++) {
      for (let x = ox - 4; x <= ox + 4; x++) {
        if (((x - ox) / 4) ** 2 + ((y - oy) / 3.5) ** 2 <= 1 && tipo[y * W + x] === 0) {
          tipo[y * W + x] = 2;
        }
      }
    }
  } else if ((land.id as string) === 'land_bosque') {
    // Bosque das Cordas: duas clareiras acolhedoras
    marca(16, 14, 9, 7, 4);
    marca(31, 14, 9, 7, 4);
  }

  // Arena do Boss em TODAS as Lands com boss (Pântano, Deserto e Picos)
  if (land.temBoss) {
    for (let y = ARENA_BOSS_LAND.cy - 11; y <= ARENA_BOSS_LAND.cy + 11; y++) {
      for (let x = ARENA_BOSS_LAND.cx - 11; x <= ARENA_BOSS_LAND.cx + 11; x++) {
        if (x <= 1 || y <= 1 || x >= W - 2 || y >= H - 2) continue;
        const d = Math.hypot(x - ARENA_BOSS_LAND.cx, y - ARENA_BOSS_LAND.cy);
        if (d <= ARENA_BOSS_LAND.raioBlocos) tipo[y * W + x] = 5;
        else if (d <= ARENA_BOSS_LAND.raioBlocos + 1.8 && tipo[y * W + x] !== 1) tipo[y * W + x] = 4;
      }
    }
    marca(26, 21, 4, 6, 1); // entrada sul limpa para a Arena do Boss
  }

  // 1) Fundo base temático
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const X = x * T;
      const Y = y * T;
      const r = rnd();

      if ((land.id as string) === 'land_bosque') {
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
        if ((land.id as string) === 'land_bosque') {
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
      } else if (t === 5) {
        // Piso temático da Arena do Boss por Land
        const dist = Math.hypot(x - ARENA_BOSS_LAND.cx, y - ARENA_BOSS_LAND.cy);
        if (land.id === 'land_pantano') {
          c.fillStyle = (x + y) % 2 ? '#343d32' : '#2a3329';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#1f261e';
          c.fillRect(X, Y, T, 1);
          c.fillRect(X, Y, 1, T);
          if (dist > ARENA_BOSS_LAND.raioBlocos - 1.2) {
            c.fillStyle = 'rgba(163,230,53,0.32)';
            c.fillRect(X + 2, Y + 2, T - 4, T - 4);
          } else if (Math.abs(dist - 4.8) < 0.65) {
            c.fillStyle = 'rgba(168,85,247,0.28)';
            c.fillRect(X + 3, Y + 3, T - 6, T - 6);
          }
        } else if (land.id === 'land_deserto') {
          c.fillStyle = (x + y) % 2 ? '#8f6b3e' : '#805d34';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#5c4020';
          c.fillRect(X, Y, T, 1);
          c.fillRect(X, Y, 1, T);
          if (dist > ARENA_BOSS_LAND.raioBlocos - 1.2) {
            c.fillStyle = 'rgba(251,191,36,0.36)';
            c.fillRect(X + 2, Y + 2, T - 4, T - 4);
          } else if (Math.abs(dist - 4.8) < 0.65) {
            c.fillStyle = 'rgba(239,68,68,0.26)';
            c.fillRect(X + 3, Y + 3, T - 6, T - 6);
          }
        } else {
          c.fillStyle = (x + y) % 2 ? '#334155' : '#293548';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#1e293b';
          c.fillRect(X, Y, T, 1);
          c.fillRect(X, Y, 1, T);
          if (dist > ARENA_BOSS_LAND.raioBlocos - 1.2) {
            c.fillStyle = 'rgba(56,189,248,0.34)';
            c.fillRect(X + 2, Y + 2, T - 4, T - 4);
          } else if (Math.abs(dist - 4.8) < 0.65) {
            c.fillStyle = 'rgba(250,204,21,0.24)';
            c.fillRect(X + 3, Y + 3, T - 6, T - 6);
          }
        }
      }
    }
  }

  // Símbolo central da Arena do Boss nas Lands com Boss
  if (land.temBoss) {
    const acx = ARENA_BOSS_LAND.x;
    const acy = ARENA_BOSS_LAND.y;
    const corAro1 =
      land.id === 'land_pantano'
        ? 'rgba(163,230,53,0.45)'
        : land.id === 'land_deserto'
          ? 'rgba(251,191,36,0.48)'
          : 'rgba(125,211,252,0.45)';
    const corAro2 =
      land.id === 'land_pantano'
        ? 'rgba(192,132,252,0.38)'
        : land.id === 'land_deserto'
          ? 'rgba(248,113,113,0.36)'
          : 'rgba(250,204,21,0.35)';
    c.strokeStyle = corAro1;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(acx, acy, 38, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = corAro2;
    c.beginPath();
    c.arc(acx, acy, 78, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = corAro1;
    c.fillRect(acx - 2, acy - 16, 4, 30);
    c.fillRect(acx - 9, acy + 7, 11, 7);
    c.fillRect(acx, acy - 16, 10, 4);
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
    if (land.id === 'land_bosque') arvoreVerde(x, y, (x + y) % 2 === 0);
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
  const ehAberturaSul = (x: number) => land.acesso === 'estrada' && land.bordaSaida === 'sul' && x >= 26 && x <= 29;
  const ehAberturaLeste = (y: number) => land.acesso === 'estrada' && land.bordaSaida === 'leste' && y >= 22 && y <= 25;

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

  // Vegetação/cenário temático interno
  const qtd = (land.id as string) === 'land_bosque' ? 140 : land.id === 'land_pantano' ? 95 : land.id === 'land_deserto' ? 85 : 100;
  for (let i = 0; i < qtd; i++) {
    const x = 2 + Math.floor(rnd() * (W - 4));
    const y = 2 + Math.floor(rnd() * (H - 4));
    if (!livreEnfeite(x, y)) continue;
    if ((land.id as string) === 'land_bosque') {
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
