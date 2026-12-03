// Sistema de Lands (zonas separadas com PVP ligado, estilo Albion) e Portais da cidade.
// Cada Land é gerada UMA vez em canvas fora da tela e guardada em cache.

import { T, bolha } from './desenho';

export type LandId = 'land_bosque' | 'land_pantano' | 'land_deserto' | 'land_picos';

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
  nivelRef: number;
  icone: string;
  cor: string;
  corPortal: string;
  corPortalClaro: string;
  w: number;
  h: number;
  temBoss: boolean;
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
    nivelTexto: 'Nv 1–5',
    nivelRef: 3,
    icone: '🌲',
    cor: '#4ade80',
    corPortal: '#22c55e',
    corPortalClaro: '#bbf7d0',
    w: LAND_W,
    h: LAND_H,
    temBoss: false,
    multHp: 1.35,
    multDano: 1.15,
    multXp: 1.55,
    multCoins: 1.5,
    chanceRaid: 0.2,
    maxMonstros: 12,
    maxBaus: 5,
    moedasBauMin: 14,
    moedasBauMax: 22,
    chanceRaidBau: 0.45,
    portalVolta: { tx: 28, ty: 38 },
    spawnEntrada: { x: 28 * T, y: 34.5 * T, dir: 2 },
    coresMonstro: [
      { cor: '#22c55e', claro: '#86efac', escuro: '#15803d', detalhe: '#fde047' },
      { cor: '#14b8a6', claro: '#99f6e4', escuro: '#0f766e', detalhe: '#fef08a' },
      { cor: '#65a30d', claro: '#bef264', escuro: '#3f6212', detalhe: '#f97316' },
    ],
  },
  land_pantano: {
    id: 'land_pantano',
    nome: 'Pântano Dissonante',
    nivelTexto: 'Nv 5–10',
    nivelRef: 8,
    icone: '🐸',
    cor: '#2dd4bf',
    corPortal: '#14b8a6',
    corPortalClaro: '#99f6e4',
    w: LAND_W,
    h: LAND_H,
    temBoss: false,
    multHp: 2.1,
    multDano: 1.55,
    multXp: 2.25,
    multCoins: 2.15,
    chanceRaid: 0.28,
    maxMonstros: 14,
    maxBaus: 5,
    moedasBauMin: 22,
    moedasBauMax: 34,
    chanceRaidBau: 0.55,
    portalVolta: { tx: 28, ty: 38 },
    spawnEntrada: { x: 28 * T, y: 34.5 * T, dir: 2 },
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
    nivelRef: 13,
    icone: '🏜️',
    cor: '#fbbf24',
    corPortal: '#f59e0b',
    corPortalClaro: '#fef08a',
    w: LAND_W,
    h: LAND_H,
    temBoss: false,
    multHp: 3.1,
    multDano: 2.05,
    multXp: 3.1,
    multCoins: 2.95,
    chanceRaid: 0.36,
    maxMonstros: 15,
    maxBaus: 6,
    moedasBauMin: 32,
    moedasBauMax: 48,
    chanceRaidBau: 0.65,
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
    nivelRef: 18,
    icone: '🏔️',
    cor: '#7dd3fc',
    corPortal: '#38bdf8',
    corPortalClaro: '#e0f2fe',
    w: LAND_W,
    h: LAND_H,
    temBoss: true,
    multHp: 4.2,
    multDano: 2.6,
    multXp: 4.1,
    multCoins: 3.9,
    chanceRaid: 0.45,
    maxMonstros: 14,
    maxBaus: 6,
    moedasBauMin: 45,
    moedasBauMax: 65,
    chanceRaidBau: 0.75,
    portalVolta: { tx: 28, ty: 38 },
    spawnEntrada: { x: 28 * T, y: 34.5 * T, dir: 2 },
    coresMonstro: [
      { cor: '#0284c7', claro: '#7dd3fc', escuro: '#0c4a6e', detalhe: '#ffffff' },
      { cor: '#6366f1', claro: '#c7d2fe', escuro: '#312e81', detalhe: '#38bdf8' },
      { cor: '#0891b2', claro: '#a5f3fc', escuro: '#164e63', detalhe: '#fde047' },
    ],
  },
};

export const PORTAIS_CIDADE: PortalCidade[] = [
  {
    id: 'portal_bosque',
    destino: 'land_bosque',
    tx: 4.5,
    ty: 29.5,
    voltaX: 7.5 * T,
    voltaY: 29.5 * T,
    voltaDir: 3,
  },
  {
    id: 'portal_pantano',
    destino: 'land_pantano',
    tx: 44.5,
    ty: 4.5,
    voltaX: 44.5 * T,
    voltaY: 7.5 * T,
    voltaDir: 0,
  },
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

function montarLand(land: LandDef): { canvas: HTMLCanvasElement; solido: Uint8Array } {
  const W = land.w;
  const H = land.h;
  const cv = document.createElement('canvas');
  cv.width = W * T;
  cv.height = H * T;
  const c = cv.getContext('2d')!;
  const solido = new Uint8Array(W * H);

  // Semente determinística por Land (todos os jogadores online veem o mesmo mapa)
  let semente = land.id === 'land_bosque' ? 37 : land.id === 'land_pantano' ? 73 : land.id === 'land_deserto' ? 113 : 197;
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

  // Estradas/trilhas principais ligando o portal de volta ao resto do mapa
  marca(26, 22, 4, 18, 1); // eixo central sul -> centro
  marca(8, 22, 40, 3, 1);  // eixo horizontal central
  marca(12, 10, 3, 24, 1); // trilha oeste
  marca(41, 10, 3, 24, 1); // trilha leste
  marca(12, 10, 32, 3, 1); // trilha norte

  // Clareira segura ao redor do portal de volta
  marca(land.portalVolta.tx - 4, land.portalVolta.ty - 5, 9, 7, 4);

  if (land.id === 'land_pantano') {
    // Poças grandes de água turva no pântano
    const pocas: [number, number, number, number][] = [
      [8, 15, 6, 4.5],
      [20, 14, 5.5, 4],
      [35, 15, 6, 4.5],
      [18, 29, 6.5, 4],
      [37, 29, 6, 4.5],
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
    // Pequeno oásis no quadrante nordeste + clareiras de ruínas
    const ox = 45, oy = 14;
    for (let y = oy - 4; y <= oy + 4; y++) {
      for (let x = ox - 5; x <= ox + 5; x++) {
        if (((x - ox) / 4.5) ** 2 + ((y - oy) / 3.5) ** 2 <= 1 && tipo[y * W + x] === 0) {
          tipo[y * W + x] = 2;
        }
      }
    }
    marca(21, 14, 14, 8, 4); // praça de ruínas antiga
  } else if (land.id === 'land_picos') {
    // Arena do Boss nos Picos do Eco!
    for (let y = ARENA_BOSS_LAND.cy - 11; y <= ARENA_BOSS_LAND.cy + 11; y++) {
      for (let x = ARENA_BOSS_LAND.cx - 11; x <= ARENA_BOSS_LAND.cx + 11; x++) {
        if (x <= 1 || y <= 1 || x >= W - 2 || y >= H - 2) continue;
        const d = Math.hypot(x - ARENA_BOSS_LAND.cx, y - ARENA_BOSS_LAND.cy);
        if (d <= ARENA_BOSS_LAND.raioBlocos) tipo[y * W + x] = 5;
        else if (d <= ARENA_BOSS_LAND.raioBlocos + 1.8 && tipo[y * W + x] !== 1) tipo[y * W + x] = 4;
      }
    }
    marca(26, 21, 4, 6, 1); // entrada sul limpa para a Arena do Boss
  } else {
    // Bosque das Cordas: duas clareiras acolhedoras
    marca(16, 14, 9, 7, 4);
    marca(31, 14, 9, 7, 4);
  }

  // 1) Fundo base temático
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const X = x * T;
      const Y = y * T;
      const r = rnd();

      if (land.id === 'land_bosque') {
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
          // Cogumelo luminoso do pântano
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
        if (land.id === 'land_bosque') {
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
          // Pedra de montanha nevada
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
            c.fillRect(X + 7, Y + 8, 2, 2); // bolha tóxica
          }
        } else {
          // Oásis no deserto
          c.fillStyle = '#0ea5e9';
          c.fillRect(X, Y, T, T);
          c.fillStyle = '#7dd3fc';
          if (rnd() > 0.5) c.fillRect(X + 4, Y + 6, 6, 1);
        }
        solido[y * W + x] = 1;
      } else if (t === 3) {
        // Passarela de madeira sobre o pântano
        c.fillStyle = '#7c4e2b';
        c.fillRect(X, Y, T, T);
        c.fillStyle = '#925e36';
        c.fillRect(X + 1, Y + 1, T - 2, T - 2);
        c.fillStyle = '#4e3019';
        c.fillRect(X, Y, 1, T);
        c.fillRect(X + 8, Y, 1, T);
      } else if (t === 5) {
        // Piso da Arena do Boss nos Picos do Eco
        const dist = Math.hypot(x - ARENA_BOSS_LAND.cx, y - ARENA_BOSS_LAND.cy);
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

  // Símbolo central da Arena do Boss em Picos do Eco
  if (land.id === 'land_picos') {
    const acx = ARENA_BOSS_LAND.x;
    const acy = ARENA_BOSS_LAND.y;
    c.strokeStyle = 'rgba(125,211,252,0.45)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(acx, acy, 38, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = 'rgba(250,204,21,0.35)';
    c.beginPath();
    c.arc(acx, acy, 78, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = 'rgba(250,204,21,0.3)';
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
      c.fillRect(cx - 4, cy - 5, 8, 3); // topo nevado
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
    // Neve sobre os galhos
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

  // Moldura externa impedindo sair do mapa
  for (let x = 0; x < W; x++) {
    bordaObstaculo(x, 0);
    bordaObstaculo(x, H - 1);
  }
  for (let y = 1; y < H - 1; y++) {
    bordaObstaculo(0, y);
    bordaObstaculo(W - 1, y);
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
  const qtd = land.id === 'land_bosque' ? 140 : land.id === 'land_pantano' ? 95 : land.id === 'land_deserto' ? 85 : 100;
  for (let i = 0; i < qtd; i++) {
    const x = 2 + Math.floor(rnd() * (W - 4));
    const y = 2 + Math.floor(rnd() * (H - 4));
    if (!livreEnfeite(x, y)) continue;
    if (land.id === 'land_bosque') {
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
  // Espiral/faixa animada subindo no portal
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
  // Rachaduras/blocos nos pilares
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
  // Gema central no topo do arco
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
