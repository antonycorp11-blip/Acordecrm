// Sistema de recursos coletáveis (Madeira, Pedra, Ferro, Cristal) para construção nos lotes.
// Leve para Android fraco: desenho em retângulos, sem shadowBlur.

import { T, bolha, obterRegiaoPorBloco, type RegiaoId } from './desenho';
import type { LandId } from './lands';

export type RecursoId = 'madeira' | 'pedra' | 'ferro' | 'cristal';

export type InventarioRecursos = Record<RecursoId, number>;

export type CustoRecursos = Partial<Record<RecursoId, number>>;

export type RecursoDef = {
  id: RecursoId;
  nome: string;
  icone: string;
  cor: string;
  corClara: string;
  corEscura: string;
};

export type NoRecurso = {
  id: number;
  tipo: RecursoId;
  x: number;
  y: number;
  hp: number;
  hpMax: number;
  hit: number;
  respawn: number;
  fase: number;
  /** árvore do cenário (já desenhada no mapa): só coleta, sem desenho próprio */
  decorativo?: boolean;
};

export const RECURSOS_VAZIO: InventarioRecursos = {
  madeira: 0,
  pedra: 0,
  ferro: 0,
  cristal: 0,
};

export const RECURSOS_LISTA: RecursoDef[] = [
  { id: 'madeira', nome: 'Madeira', icone: 'tronco', cor: '#d97706', corClara: '#fde68a', corEscura: '#78350f' },
  { id: 'pedra', nome: 'Pedra', icone: 'pedra', cor: '#94a3b8', corClara: '#e2e8f0', corEscura: '#475569' },
  { id: 'ferro', nome: 'Ferro', icone: 'cadeado', cor: '#cbd5e1', corClara: '#f8fafc', corEscura: '#64748b' },
  { id: 'cristal', nome: 'Cristal', icone: 'gema', cor: '#38bdf8', corClara: '#bae6fd', corEscura: '#0369a1' },
];

export const RECURSOS_MAPA: Record<RecursoId, RecursoDef> = {
  madeira: RECURSOS_LISTA[0],
  pedra: RECURSOS_LISTA[1],
  ferro: RECURSOS_LISTA[2],
  cristal: RECURSOS_LISTA[3],
};

export function normalizarRecursos(raw?: Partial<Record<string, unknown>> | null): InventarioRecursos {
  const num = (v: unknown) => {
    const n = Math.floor(Number(v) || 0);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  return {
    madeira: num(raw?.madeira),
    pedra: num(raw?.pedra),
    ferro: num(raw?.ferro),
    cristal: num(raw?.cristal),
  };
}

export function temRecursos(inv: InventarioRecursos, custo: CustoRecursos): boolean {
  for (const r of RECURSOS_LISTA) {
    const q = custo[r.id] || 0;
    if (q > 0 && (inv[r.id] || 0) < q) return false;
  }
  return true;
}

export function descontarRecursos(inv: InventarioRecursos, custo: CustoRecursos): InventarioRecursos {
  return {
    madeira: Math.max(0, (inv.madeira || 0) - (custo.madeira || 0)),
    pedra: Math.max(0, (inv.pedra || 0) - (custo.pedra || 0)),
    ferro: Math.max(0, (inv.ferro || 0) - (custo.ferro || 0)),
    cristal: Math.max(0, (inv.cristal || 0) - (custo.cristal || 0)),
  };
}

export function somarRecursos(inv: InventarioRecursos, ganho: CustoRecursos): InventarioRecursos {
  return {
    madeira: (inv.madeira || 0) + Math.max(0, Math.floor(ganho.madeira || 0)),
    pedra: (inv.pedra || 0) + Math.max(0, Math.floor(ganho.pedra || 0)),
    ferro: (inv.ferro || 0) + Math.max(0, Math.floor(ganho.ferro || 0)),
    cristal: (inv.cristal || 0) + Math.max(0, Math.floor(ganho.cristal || 0)),
  };
}

// Ao remover uma peça, devolve cerca de metade dos recursos gastos
export function calcularReembolsoRecursos(custo: CustoRecursos): CustoRecursos {
  const reembolso: CustoRecursos = {};
  for (const r of RECURSOS_LISTA) {
    const q = custo[r.id] || 0;
    if (q >= 2) {
      reembolso[r.id] = Math.floor(q / 2);
    }
  }
  return reembolso;
}

export function quantidadeColetaNo(tipo: RecursoId, ehLand: boolean): number {
  const bonus = ehLand ? 1 : 0;
  if (tipo === 'madeira') return 2 + Math.floor(Math.random() * 2) + bonus;
  if (tipo === 'pedra') return 2 + Math.floor(Math.random() * 2) + bonus;
  if (tipo === 'ferro') return 1 + Math.floor(Math.random() * 2) + bonus;
  return 1 + Math.floor(Math.random() * 2);
}

export function tempoRespawnNo(tipo: RecursoId): number {
  if (tipo === 'madeira') return 28;
  if (tipo === 'pedra') return 32;
  if (tipo === 'ferro') return 38;
  return 45;
}

export function sortearDropRecursoMonstro(
  landId: LandId | undefined,
  regiao: RegiaoId,
  elite: boolean,
): { tipo: RecursoId; qtd: number } | null {
  const chance = elite ? 1.0 : landId ? 0.65 : 0.48;
  if (Math.random() > chance) return null;

  let tipo: RecursoId = 'madeira';
  const r = Math.random();
  if (landId === 'land_pantano') {
    tipo = r < 0.5 ? 'madeira' : r < 0.85 ? 'pedra' : 'ferro';
  } else if (landId === 'land_deserto') {
    tipo = r < 0.45 ? 'pedra' : r < 0.85 ? 'ferro' : 'cristal';
  } else if (landId === 'land_picos') {
    tipo = r < 0.45 ? 'cristal' : r < 0.82 ? 'ferro' : 'pedra';
  } else if (regiao === 'floresta') {
    tipo = r < 0.72 ? 'madeira' : 'pedra';
  } else if (regiao === 'lago') {
    tipo = r < 0.5 ? 'madeira' : r < 0.8 ? 'pedra' : 'cristal';
  } else if (regiao === 'ruinas') {
    tipo = r < 0.45 ? 'pedra' : r < 0.85 ? 'ferro' : 'cristal';
  } else {
    tipo = r < 0.65 ? 'madeira' : 'pedra';
  }

  const base = elite ? 3 : landId ? 2 : 1;
  const qtd = base + Math.floor(Math.random() * 2);
  return { tipo, qtd };
}

export function sortearDropRecursoBoss(landId: LandId): CustoRecursos {
  if (landId === 'land_pantano') return { madeira: 8, pedra: 6, ferro: 3, cristal: 1 };
  if (landId === 'land_deserto') return { madeira: 4, pedra: 9, ferro: 7, cristal: 3 };
  return { madeira: 5, pedra: 8, ferro: 8, cristal: 6 };
}

function criarGeradorSeed(sementeInicial: number): () => number {
  let s = sementeInicial;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// Gera árvores, rochas, ferro e cristais coletáveis espalhados na cidade (fora da praça central)
export function gerarNosRecursosVila(
  solido: Uint8Array,
  mw: number,
  mh: number,
  pracaX: number,
  pracaY: number,
): NoRecurso[] {
  const rnd = criarGeradorSeed(409);
  const lista: NoRecurso[] = [];
  const specs: { tipo: RecursoId; x0: number; y0: number; x1: number; y1: number; qtd: number }[] = [
    // Floresta dos Acordes (madeira + pedras)
    { tipo: 'madeira', x0: 5, y0: 61, x1: 53, y1: 85, qtd: 14 },
    { tipo: 'pedra', x0: 6, y0: 62, x1: 52, y1: 84, qtd: 6 },
    // Arredores da Vila (madeira + pedra fáceis para iniciantes)
    { tipo: 'madeira', x0: 4, y0: 5, x1: 84, y1: 54, qtd: 8 },
    { tipo: 'pedra', x0: 4, y0: 5, x1: 84, y1: 54, qtd: 6 },
    // Lago Harmônico (madeira + pedra + cristal)
    { tipo: 'madeira', x0: 60, y0: 60, x1: 134, y1: 85, qtd: 6 },
    { tipo: 'pedra', x0: 60, y0: 60, x1: 134, y1: 85, qtd: 6 },
    { tipo: 'cristal', x0: 64, y0: 61, x1: 132, y1: 85, qtd: 4 },
    // Ruínas do Silêncio (pedra + ferro + cristal)
    { tipo: 'pedra', x0: 93, y0: 6, x1: 135, y1: 54, qtd: 8 },
    { tipo: 'ferro', x0: 93, y0: 6, x1: 135, y1: 54, qtd: 7 },
    { tipo: 'cristal', x0: 95, y0: 8, x1: 134, y1: 52, qtd: 3 },
  ];

  let nextId = 1;
  for (const sp of specs) {
    let colocados = 0;
    let tent = 0;
    while (colocados < sp.qtd && tent < sp.qtd * 28) {
      tent++;
      const tx = sp.x0 + Math.floor(rnd() * (sp.x1 - sp.x0));
      const ty = sp.y0 + Math.floor(rnd() * (sp.y1 - sp.y0));
      if (tx <= 2 || ty <= 2 || tx >= mw - 3 || ty >= mh - 3) continue;
      if (solido[ty * mw + tx]) continue;
      // Garante um espaço ao redor para não bloquear caminhos estreitos
      if (solido[(ty - 1) * mw + tx] && solido[(ty + 1) * mw + tx]) continue;
      if (solido[ty * mw + (tx - 1)] && solido[ty * mw + (tx + 1)]) continue;
      const x = tx * T + 8;
      const y = ty * T + 12;
      if (Math.hypot(x - pracaX, y - pracaY) < 160) continue;
      // Evita ficar em cima de outro nó
      if (lista.some(n => Math.hypot(n.x - x, n.y - y) < 34)) continue;
      // Checa região só para manter coerência visual
      const reg = obterRegiaoPorBloco(tx, ty);
      if (sp.tipo === 'cristal' && reg === 'vila') continue;
      const hpMax = sp.tipo === 'cristal' ? 4 : 3;
      lista.push({
        id: nextId++,
        tipo: sp.tipo,
        x,
        y,
        hp: hpMax,
        hpMax,
        hit: 0,
        respawn: 0,
        fase: rnd() * 6.28,
      });
      colocados++;
    }
  }
  return lista;
}

// Gera nós coletáveis nas Lands de combate (Pântano, Deserto, Picos)
export function gerarNosRecursosLand(
  landId: LandId,
  solido: Uint8Array,
  w: number,
  h: number,
  portalX: number,
  portalY: number,
  arenaX: number,
  arenaY: number,
  arenaRaioPx: number,
  temBoss: boolean,
): NoRecurso[] {
  if (landId === 'land_bosque') return [];
  const seed = landId === 'land_pantano' ? 613 : landId === 'land_deserto' ? 727 : 881;
  const rnd = criarGeradorSeed(seed);
  const lista: NoRecurso[] = [];
  const distribuicao: { tipo: RecursoId; qtd: number }[] =
    landId === 'land_pantano'
      ? [
          { tipo: 'madeira', qtd: 10 },
          { tipo: 'pedra', qtd: 6 },
          { tipo: 'ferro', qtd: 3 },
        ]
      : landId === 'land_deserto'
        ? [
            { tipo: 'pedra', qtd: 9 },
            { tipo: 'ferro', qtd: 7 },
            { tipo: 'cristal', qtd: 3 },
          ]
        : [
            { tipo: 'pedra', qtd: 6 },
            { tipo: 'ferro', qtd: 6 },
            { tipo: 'cristal', qtd: 8 },
          ];

  let nextId = 1000;
  for (const item of distribuicao) {
    let colocados = 0;
    let tent = 0;
    while (colocados < item.qtd && tent < item.qtd * 30) {
      tent++;
      const tx = 3 + Math.floor(rnd() * (w - 6));
      const ty = 3 + Math.floor(rnd() * (h - 6));
      if (solido[ty * w + tx]) continue;
      const x = tx * T + 8;
      const y = ty * T + 12;
      if (Math.hypot(x - portalX, y - portalY) < 88) continue;
      if (temBoss && Math.hypot(x - arenaX, y - arenaY) < arenaRaioPx + 24) continue;
      if (lista.some(n => Math.hypot(n.x - x, n.y - y) < 36)) continue;
      const hpMax = item.tipo === 'cristal' ? 4 : 3;
      lista.push({
        id: nextId++,
        tipo: item.tipo,
        x,
        y,
        hp: hpMax,
        hpMax,
        hit: 0,
        respawn: 0,
        fase: rnd() * 6.28,
      });
      colocados++;
    }
  }
  return lista;
}

const CONT = '#1d120d';

export function desenharNoRecurso(c: CanvasRenderingContext2D, no: NoRecurso, agora: number): void {
  if (no.decorativo) {
    // árvore do cenário: só um brilho de folhas quando apanha
    if (no.hit > 0 && no.respawn <= 0) {
      c.fillStyle = '#86efac';
      for (let i = 0; i < 4; i++) c.fillRect(no.x - 8 + ((i * 7 + Math.floor(agora / 40)) % 16), no.y - 24 + ((i * 5) % 10), 2, 2);
    }
    return;
  }
  const tremor = no.hit > 0 ? Math.sin(agora * 0.08) * 1.8 : 0;
  const x = Math.round(no.x + tremor);
  const y = Math.round(no.y);

  // Quando coletado e renascendo: toco ou cascalho discreto
  if (no.respawn > 0) {
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.fillRect(x - 5, y - 1, 10, 2);
    if (no.tipo === 'madeira') {
      c.fillStyle = CONT;
      c.fillRect(x - 4, y - 4, 8, 5);
      c.fillStyle = '#8d5b34';
      c.fillRect(x - 3, y - 3, 6, 3);
      c.fillStyle = '#d4a373';
      c.fillRect(x - 2, y - 3, 4, 1);
    } else {
      c.fillStyle = CONT;
      c.fillRect(x - 4, y - 3, 8, 4);
      c.fillStyle = no.tipo === 'cristal' ? '#0284c7' : '#64748b';
      c.fillRect(x - 3, y - 2, 6, 2);
    }
    return;
  }

  const flash = no.hit > 0.06;
  const pulso = 0.65 + Math.sin(agora / 320 + no.fase) * 0.35;

  // Sombra
  c.fillStyle = 'rgba(0,0,0,0.28)';
  c.fillRect(x - 7, y - 1, 14, 3);

  if (no.tipo === 'madeira') {
    // Árvore jovem brilhante (fácil de distinguir das árvores de cenário)
    c.fillStyle = CONT;
    c.fillRect(x - 3, y - 9, 6, 9);
    c.fillStyle = flash ? '#ffffff' : '#7c4a21';
    c.fillRect(x - 2, y - 8, 4, 8);
    bolha(c, x, y - 13, 8, CONT);
    bolha(c, x, y - 13, 7, flash ? '#ffffff' : '#16a34a');
    bolha(c, x - 2, y - 15, 4, flash ? '#fef08a' : '#4ade80');
    // Brilhinho dourado indicando coletável
    if (!flash && pulso > 0.72) {
      c.fillStyle = '#fef08a';
      c.fillRect(x + 2, y - 17, 2, 2);
    }
  } else if (no.tipo === 'pedra') {
    // Rocha coletável com contorno nítido
    bolha(c, x, y - 5, 7, CONT);
    bolha(c, x, y - 5, 6, flash ? '#ffffff' : '#64748b');
    bolha(c, x - 2, y - 7, 3.5, flash ? '#ffffff' : '#cbd5e1');
    c.fillStyle = '#334155';
    c.fillRect(x + 1, y - 4, 3, 2);
    if (!flash && pulso > 0.75) {
      c.fillStyle = '#f8fafc';
      c.fillRect(x - 3, y - 9, 2, 1);
    }
  } else if (no.tipo === 'ferro') {
    // Rocha com veios metálicos cintilantes
    bolha(c, x, y - 5, 7, CONT);
    bolha(c, x, y - 5, 6, flash ? '#ffffff' : '#475569');
    c.fillStyle = flash ? '#ffffff' : '#e2e8f0';
    c.fillRect(x - 4, y - 8, 3, 2);
    c.fillRect(x + 1, y - 6, 3, 2);
    c.fillRect(x - 1, y - 3, 3, 2);
    c.fillStyle = '#fbbf24';
    c.fillRect(x - 3, y - 7, 1, 1);
    c.fillRect(x + 2, y - 5, 1, 1);
  } else {
    // Cristal azul reluzente
    c.fillStyle = CONT;
    c.fillRect(x - 5, y - 12, 10, 12);
    c.fillRect(x - 7, y - 7, 14, 7);
    c.fillStyle = flash ? '#ffffff' : '#0284c7';
    c.fillRect(x - 4, y - 11, 8, 10);
    c.fillRect(x - 6, y - 6, 12, 5);
    c.fillStyle = flash ? '#ffffff' : '#7dd3fc';
    c.fillRect(x - 3, y - 10, 3, 8);
    c.fillRect(x + 2, y - 5, 3, 3);
    if (pulso > 0.65) {
      c.fillStyle = '#ffffff';
      c.fillRect(x - 2, y - 11, 2, 2);
    }
  }

  // Barrinha de vida só quando já levou golpe
  if (no.hp < no.hpMax) {
    const bw = 14;
    const bx = x - 7;
    const by = no.tipo === 'madeira' ? y - 24 : y - 17;
    c.fillStyle = CONT;
    c.fillRect(bx - 1, by - 1, bw + 2, 4);
    c.fillStyle = '#261812';
    c.fillRect(bx, by, bw, 2);
    c.fillStyle = RECURSOS_MAPA[no.tipo].corClara;
    c.fillRect(bx, by, Math.max(1, Math.round((bw * no.hp) / Math.max(1, no.hpMax))), 2);
  }
}
