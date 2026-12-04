// Catálogo de peças de construção, colisão e cache em canvas por lote (redesenha só quando mudar).
// Leve para Android fraco: retângulos simples, sem shadowBlur.

import { T } from './desenho';
import { casaAtual, desenharCasa, lerCasa } from './casa';
import {
  BOSQUE_H,
  BOSQUE_W,
  LOTES_GEO,
  LOTE_MAX_BLOCOS,
  obterAreaConstruivel,
  type LoteServidor,
} from './lotes';
import { formatarNomeCurto } from './ranking';
import type { CustoRecursos } from './recursos';

export type TipoPecaId =
  | 'parede_madeira'
  | 'parede_pedra'
  | 'porta'
  | 'janela'
  | 'chao'
  | 'telhado'
  | 'cerca'
  | 'cama'
  | 'mesa'
  | 'estante'
  | 'planta'
  | 'piano';

export type CamadaPeca = 'piso' | 'meio' | 'teto';

export type PecaCatalogo = {
  id: TipoPecaId;
  nome: string;
  nomeCurto: string;
  icone: string;
  camada: CamadaPeca;
  solida: boolean;
  custo: CustoRecursos;
};

export type PecaConstruida = {
  x: number; // 0..11 dentro do slot do lote
  y: number; // 0..11 dentro do slot do lote
  t: TipoPecaId;
};

export const MAX_PECAS_LOTE = 400;

export const PECAS_CONSTRUCAO: PecaCatalogo[] = [
  { id: 'chao', nome: 'Chão de Madeira', nomeCurto: 'Chão', icone: 'tronco', camada: 'piso', solida: false, custo: { madeira: 2 } },
  { id: 'parede_madeira', nome: 'Parede Madeira', nomeCurto: 'P. Madeira', icone: 'tronco', camada: 'meio', solida: true, custo: { madeira: 3 } },
  { id: 'parede_pedra', nome: 'Parede Pedra', nomeCurto: 'P. Pedra', icone: 'pedra', camada: 'meio', solida: true, custo: { pedra: 3 } },
  { id: 'porta', nome: 'Porta', nomeCurto: 'Porta', icone: 'porta', camada: 'meio', solida: false, custo: { madeira: 3, ferro: 1 } },
  { id: 'janela', nome: 'Janela', nomeCurto: 'Janela', icone: 'casa', camada: 'meio', solida: true, custo: { madeira: 2, cristal: 1 } },
  { id: 'telhado', nome: 'Telhado', nomeCurto: 'Telhado', icone: 'casa', camada: 'teto', solida: false, custo: { madeira: 2, pedra: 2 } },
  { id: 'cerca', nome: 'Cerca', nomeCurto: 'Cerca', icone: 'martelo', camada: 'meio', solida: true, custo: { madeira: 2 } },
  { id: 'cama', nome: 'Cama', nomeCurto: 'Cama', icone: 'movel', camada: 'meio', solida: false, custo: { madeira: 4 } },
  { id: 'mesa', nome: 'Mesa', nomeCurto: 'Mesa', icone: 'movel', camada: 'meio', solida: true, custo: { madeira: 3 } },
  { id: 'estante', nome: 'Estante', nomeCurto: 'Estante', icone: 'livro', camada: 'meio', solida: true, custo: { madeira: 4, pedra: 2 } },
  { id: 'planta', nome: 'Planta', nomeCurto: 'Planta', icone: 'flor', camada: 'meio', solida: false, custo: { madeira: 2 } },
  { id: 'piano', nome: 'Piano', nomeCurto: 'Piano', icone: 'teclado', camada: 'meio', solida: true, custo: { madeira: 6, ferro: 2, cristal: 2 } },
];

export const PECAS_MAPA: Record<TipoPecaId, PecaCatalogo> = PECAS_CONSTRUCAO.reduce(
  (acc, p) => {
    acc[p.id] = p;
    return acc;
  },
  {} as Record<TipoPecaId, PecaCatalogo>,
);

export function ehTipoPecaValido(v: unknown): v is TipoPecaId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(PECAS_MAPA, v);
}

export function normalizarConstrucoes(raw: unknown): PecaConstruida[] {
  if (!Array.isArray(raw)) return [];
  const vistas = new Set<string>();
  const out: PecaConstruida[] = [];
  for (const item of raw) {
    if (out.length >= MAX_PECAS_LOTE) break;
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const x = Math.floor(Number(obj.x));
    const y = Math.floor(Number(obj.y));
    const t = obj.t ?? obj.tipo;
    if (!Number.isInteger(x) || x < 0 || x >= LOTE_MAX_BLOCOS) continue;
    if (!Number.isInteger(y) || y < 0 || y >= LOTE_MAX_BLOCOS) continue;
    if (!ehTipoPecaValido(t)) continue;
    const camada = PECAS_MAPA[t].camada;
    const chave = `${x},${y},${camada}`;
    if (vistas.has(chave)) continue;
    vistas.add(chave);
    out.push({ x, y, t });
  }
  return out;
}

// Preenche o mapa de colisão das construções de todos os lotes no Bosque
export function preencherSolidoConstrucoes(
  destino: Uint8Array,
  lotes: Map<number, LoteServidor>,
): void {
  destino.fill(0);
  lotes.forEach((lote, idx) => {
    if (!lote.dono) return;
    const geo = LOTES_GEO[idx];
    if (!geo) return;
    const area = obterAreaConstruivel(idx, lote.tamanho);
    if (lote.dono) {
      if (casaAtual(lerCasa(lote)).etapa >= 2) {
        for (let y = 0; y < area.lado - 1; y++) for (let x = 0; x < area.lado - 1; x++) {
          const wx = area.tx0 + x, wy = area.ty0 + y;
          if (wx >= 0 && wy >= 0 && wx < BOSQUE_W && wy < BOSQUE_H) destino[wy * BOSQUE_W + wx] = 1;
        }
      }
      return;
    }
    const pecas = normalizarConstrucoes(lote.construcoes);
    for (const pc of pecas) {
      if (pc.x < area.off || pc.x >= area.off + area.lado || pc.y < area.off || pc.y >= area.off + area.lado) {
        continue;
      }
      const def = PECAS_MAPA[pc.t];
      if (!def.solida) continue;
      const wx = geo.tx + pc.x;
      const wy = geo.ty + pc.y;
      if (wx >= 0 && wy >= 0 && wx < BOSQUE_W && wy < BOSQUE_H) {
        destino[wy * BOSQUE_W + wx] = 1;
      }
    }
  });
}

// ===== Desenho em pixel art de cada peça (bloco 16x16, com leve altura para cima) =====

const CONT = '#1d120d';

function desenharPecaNoBloco(c: CanvasRenderingContext2D, X: number, Y: number, t: TipoPecaId): void {
  switch (t) {
    case 'chao': {
      c.fillStyle = '#a47148';
      c.fillRect(X, Y, T, T);
      c.fillStyle = '#bc8a5f';
      c.fillRect(X, Y + 1, T, 3);
      c.fillRect(X, Y + 9, T, 3);
      c.fillStyle = '#7f4f24';
      c.fillRect(X, Y + 4, T, 1);
      c.fillRect(X, Y + 8, T, 1);
      c.fillRect(X, Y + 12, T, 1);
      c.fillRect(X + 7, Y, 1, 4);
      c.fillRect(X + 12, Y + 5, 1, 3);
      c.fillRect(X + 4, Y + 9, 1, 3);
      break;
    }
    case 'parede_madeira': {
      // Parede de tábuas com topo em relevo
      c.fillStyle = 'rgba(0,0,0,0.2)';
      c.fillRect(X, Y + T - 1, T, 2);
      c.fillStyle = CONT;
      c.fillRect(X, Y - 5, T, T + 5);
      c.fillStyle = '#9c6644';
      c.fillRect(X + 1, Y - 4, T - 2, T + 3);
      c.fillStyle = '#b08968';
      c.fillRect(X + 1, Y - 4, T - 2, 4);
      c.fillStyle = '#7f5539';
      c.fillRect(X + 1, Y + 2, T - 2, 1);
      c.fillRect(X + 1, Y + 7, T - 2, 1);
      c.fillRect(X + 1, Y + 12, T - 2, 1);
      c.fillRect(X + 5, Y, 1, T - 1);
      c.fillRect(X + 11, Y, 1, T - 1);
      break;
    }
    case 'parede_pedra': {
      c.fillStyle = 'rgba(0,0,0,0.22)';
      c.fillRect(X, Y + T - 1, T, 2);
      c.fillStyle = CONT;
      c.fillRect(X, Y - 5, T, T + 5);
      c.fillStyle = '#64748b';
      c.fillRect(X + 1, Y - 4, T - 2, T + 3);
      c.fillStyle = '#94a3b8';
      c.fillRect(X + 1, Y - 4, T - 2, 4);
      // Tijolos de pedra
      c.fillStyle = '#475569';
      c.fillRect(X + 1, Y + 2, T - 2, 1);
      c.fillRect(X + 1, Y + 8, T - 2, 1);
      c.fillRect(X + 1, Y + 13, T - 2, 1);
      c.fillRect(X + 8, Y + 2, 1, 6);
      c.fillRect(X + 4, Y + 8, 1, 5);
      c.fillRect(X + 12, Y + 8, 1, 5);
      c.fillStyle = '#cbd5e1';
      c.fillRect(X + 2, Y + 3, 4, 2);
      c.fillRect(X + 6, Y + 9, 4, 2);
      break;
    }
    case 'porta': {
      // Soleira + arco de porta aberta/passável
      c.fillStyle = '#8d5b34';
      c.fillRect(X + 1, Y + 1, T - 2, T - 2);
      c.fillStyle = CONT;
      c.fillRect(X, Y - 5, 3, T + 5);
      c.fillRect(X + T - 3, Y - 5, 3, T + 5);
      c.fillRect(X, Y - 5, T, 5);
      c.fillStyle = '#78350f';
      c.fillRect(X + 1, Y - 4, 2, T + 3);
      c.fillRect(X + T - 3, Y - 4, 2, T + 3);
      c.fillRect(X + 1, Y - 4, T - 2, 3);
      // Tapete de boas-vindas
      c.fillStyle = '#b45309';
      c.fillRect(X + 3, Y + 5, T - 6, 8);
      c.fillStyle = '#fbbf24';
      c.fillRect(X + 4, Y + 6, T - 8, 1);
      c.fillRect(X + 4, Y + 11, T - 8, 1);
      break;
    }
    case 'janela': {
      c.fillStyle = CONT;
      c.fillRect(X, Y - 5, T, T + 5);
      c.fillStyle = '#9c6644';
      c.fillRect(X + 1, Y - 4, T - 2, T + 3);
      c.fillStyle = '#b08968';
      c.fillRect(X + 1, Y - 4, T - 2, 3);
      // Vidro azulado com reflexo
      c.fillStyle = CONT;
      c.fillRect(X + 2, Y, T - 4, 11);
      c.fillStyle = '#38bdf8';
      c.fillRect(X + 3, Y + 1, T - 6, 9);
      c.fillStyle = '#bae6fd';
      c.fillRect(X + 4, Y + 2, 3, 4);
      c.fillStyle = '#78350f';
      c.fillRect(X + 7, Y + 1, 2, 9);
      c.fillRect(X + 3, Y + 5, T - 6, 1);
      break;
    }
    case 'cerca': {
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.fillRect(X, Y + 13, T, 2);
      c.fillStyle = CONT;
      c.fillRect(X, Y + 5, T, 3);
      c.fillRect(X, Y + 10, T, 3);
      c.fillRect(X + 2, Y + 2, 4, 13);
      c.fillRect(X + 10, Y + 2, 4, 13);
      c.fillStyle = '#b07a4a';
      c.fillRect(X, Y + 6, T, 1);
      c.fillRect(X, Y + 11, T, 1);
      c.fillStyle = '#c8915c';
      c.fillRect(X + 3, Y + 3, 2, 11);
      c.fillRect(X + 11, Y + 3, 2, 11);
      break;
    }
    case 'cama': {
      c.fillStyle = CONT;
      c.fillRect(X + 1, Y + 1, T - 2, T - 2);
      c.fillStyle = '#78350f';
      c.fillRect(X + 2, Y + 2, T - 4, 3);
      // Travesseiro branco
      c.fillStyle = '#f8fafc';
      c.fillRect(X + 3, Y + 4, T - 6, 3);
      // Cobertor vermelho aconchegante
      c.fillStyle = '#dc2626';
      c.fillRect(X + 2, Y + 7, T - 4, 7);
      c.fillStyle = '#f87171';
      c.fillRect(X + 2, Y + 7, T - 4, 2);
      break;
    }
    case 'mesa': {
      c.fillStyle = 'rgba(0,0,0,0.22)';
      c.fillRect(X + 2, Y + 13, T - 4, 2);
      c.fillStyle = CONT;
      c.fillRect(X + 1, Y + 3, T - 2, 10);
      c.fillRect(X + 2, Y + 12, 3, 3);
      c.fillRect(X + T - 5, Y + 12, 3, 3);
      c.fillStyle = '#b45309';
      c.fillRect(X + 2, Y + 4, T - 4, 8);
      c.fillStyle = '#d97706';
      c.fillRect(X + 2, Y + 4, T - 4, 4);
      c.fillStyle = '#78350f';
      c.fillRect(X + 3, Y + 12, 1, 2);
      c.fillRect(X + T - 4, Y + 12, 1, 2);
      break;
    }
    case 'estante': {
      c.fillStyle = CONT;
      c.fillRect(X + 1, Y - 3, T - 2, T + 2);
      c.fillStyle = '#78350f';
      c.fillRect(X + 2, Y - 2, T - 4, T);
      // Prateleiras com livrinhos coloridos
      const coresLivros = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7'];
      for (let row = 0; row < 3; row++) {
        const ly = Y - 1 + row * 5;
        c.fillStyle = '#451a03';
        c.fillRect(X + 3, ly, T - 6, 4);
        for (let b = 0; b < 4; b++) {
          c.fillStyle = coresLivros[(row * 3 + b) % coresLivros.length];
          c.fillRect(X + 3 + b * 2.5, ly + 1, 2, 3);
        }
      }
      break;
    }
    case 'planta': {
      c.fillStyle = 'rgba(0,0,0,0.2)';
      c.fillRect(X + 4, Y + 13, 8, 2);
      // Vaso de barro
      c.fillStyle = CONT;
      c.fillRect(X + 4, Y + 8, 8, 6);
      c.fillStyle = '#c2410c';
      c.fillRect(X + 5, Y + 9, 6, 4);
      c.fillStyle = '#ea580c';
      c.fillRect(X + 4, Y + 8, 8, 2);
      // Folhagem verde + florzinha
      c.fillStyle = CONT;
      c.fillRect(X + 3, Y + 1, 10, 8);
      c.fillStyle = '#16a34a';
      c.fillRect(X + 4, Y + 2, 8, 6);
      c.fillStyle = '#4ade80';
      c.fillRect(X + 5, Y + 2, 4, 3);
      c.fillStyle = '#f472b6';
      c.fillRect(X + 9, Y + 3, 2, 2);
      break;
    }
    case 'piano': {
      // Piano vertical musical!
      c.fillStyle = 'rgba(0,0,0,0.25)';
      c.fillRect(X + 1, Y + 14, T - 2, 2);
      c.fillStyle = CONT;
      c.fillRect(X, Y - 3, T, T + 2);
      // Corpo preto brilhante
      c.fillStyle = '#1e293b';
      c.fillRect(X + 1, Y - 2, T - 2, T);
      c.fillStyle = '#334155';
      c.fillRect(X + 2, Y - 1, T - 4, 4);
      // Partitura dourada em cima
      c.fillStyle = '#fef3c7';
      c.fillRect(X + 5, Y + 1, 6, 3);
      // Teclado branco e preto!
      c.fillStyle = '#f8fafc';
      c.fillRect(X + 2, Y + 6, T - 4, 4);
      c.fillStyle = '#0f172a';
      c.fillRect(X + 4, Y + 6, 1, 2);
      c.fillRect(X + 6, Y + 6, 1, 2);
      c.fillRect(X + 9, Y + 6, 1, 2);
      c.fillRect(X + 11, Y + 6, 1, 2);
      // Pedais dourados
      c.fillStyle = '#facc15';
      c.fillRect(X + 6, Y + 12, 1, 2);
      c.fillRect(X + 9, Y + 12, 1, 2);
      break;
    }
    case 'telhado': {
      // Telha colonial simples (translúcida leve para não esconder totalmente o interior)
      c.save();
      c.globalAlpha = 0.88;
      c.fillStyle = '#9a3412';
      c.fillRect(X, Y - 4, T, T + 4);
      c.fillStyle = '#c2410c';
      c.fillRect(X + 1, Y - 3, T - 2, 5);
      c.fillRect(X + 1, Y + 4, T - 2, 5);
      c.fillRect(X + 1, Y + 11, T - 2, 4);
      c.fillStyle = '#ea580c';
      c.fillRect(X + 1, Y - 3, T - 2, 2);
      c.fillRect(X + 1, Y + 4, T - 2, 2);
      c.fillStyle = '#7c2d12';
      c.fillRect(X, Y + 2, T, 1);
      c.fillRect(X, Y + 9, T, 1);
      c.restore();
      break;
    }
  }
}

// ===== Cache em canvas por lote (redesenha só quando dono/tamanho/construções mudarem) =====

export const LOTE_CANVAS_PAD_TOP = 16;

type CacheEntradaLote = {
  assinatura: string;
  canvas: HTMLCanvasElement;
};

const cacheCanvasesLote = new Map<number, CacheEntradaLote>();

export function limparCacheLotes(): void {
  cacheCanvasesLote.clear();
}

export function obterCanvasLoteCached(
  loteIdx: number,
  lote: LoteServidor,
  ehMeu: boolean,
): HTMLCanvasElement {
  const assinatura = `${lote.dono || ''}|${lote.tamanho}|${ehMeu ? 1 : 0}|${JSON.stringify(lote.construcoes || [])}|${casaAtual(lerCasa(lote)).etapa}`;
  const existente = cacheCanvasesLote.get(loteIdx);
  if (existente && existente.assinatura === assinatura) {
    return existente.canvas;
  }

  const cv = existente?.canvas || document.createElement('canvas');
  const cw = LOTE_MAX_BLOCOS * T;
  const ch = LOTE_MAX_BLOCOS * T + LOTE_CANVAS_PAD_TOP;
  if (cv.width !== cw || cv.height !== ch) {
    cv.width = cw;
    cv.height = ch;
  }
  const c = cv.getContext('2d')!;
  c.clearRect(0, 0, cw, ch);

  const area = obterAreaConstruivel(loteIdx, lote.tamanho);
  const ax = area.off * T;
  const ay = LOTE_CANVAS_PAD_TOP + area.off * T;
  const aw = area.lado * T;
  const ah = area.lado * T;

  // 1) Marcação suave do terreno do dono
  c.fillStyle = ehMeu ? 'rgba(74, 222, 128, 0.14)' : 'rgba(255, 255, 255, 0.08)';
  c.fillRect(ax, ay, aw, ah);

  // 2) Cerca decorativa ao redor da área construível (com abertura na frente para entrar)
  const corBorda = ehMeu ? '#4ade80' : '#d6a46c';
  const corPoste = ehMeu ? '#15803d' : '#78350f';
  const gateLeft = ax + Math.floor(area.lado / 2 - 1) * T;
  const gateRight = gateLeft + 2 * T;

  c.fillStyle = corBorda;
  // Topo
  c.fillRect(ax, ay, aw, 2);
  // Esquerda e direita
  c.fillRect(ax, ay, 2, ah);
  c.fillRect(ax + aw - 2, ay, 2, ah);
  // Base com entrada central de 2 blocos
  if (gateLeft > ax) c.fillRect(ax, ay + ah - 2, gateLeft - ax, 2);
  if (ax + aw > gateRight) c.fillRect(gateRight, ay + ah - 2, ax + aw - gateRight, 2);

  // Estacas nos cantos e junto ao portão
  c.fillStyle = CONT;
  const estacas: [number, number][] = [
    [ax - 1, ay - 2],
    [ax + aw - 3, ay - 2],
    [ax - 1, ay + ah - 3],
    [ax + aw - 3, ay + ah - 3],
    [gateLeft - 2, ay + ah - 3],
    [gateRight - 1, ay + ah - 3],
  ];
  for (const [ex, ey] of estacas) {
    c.fillStyle = CONT;
    c.fillRect(ex, ey, 4, 5);
    c.fillStyle = corPoste;
    c.fillRect(ex + 1, ey + 1, 2, 3);
  }

  // 3) Construções ordenadas: pisos primeiro, depois estruturas/móveis por Y, depois telhados
  if (lote.dono) {
    desenharCasa(c, loteIdx, lote.tamanho, lerCasa(lote), LOTE_CANVAS_PAD_TOP);
    cacheCanvasesLote.set(loteIdx, { assinatura, canvas: cv });
    return cv;
  }
  const pecas = normalizarConstrucoes(lote.construcoes).filter(
    pc => pc.x >= area.off && pc.x < area.off + area.lado && pc.y >= area.off && pc.y < area.off + area.lado,
  );
  const pisos = pecas.filter(pc => PECAS_MAPA[pc.t].camada === 'piso');
  const meios = pecas
    .filter(pc => PECAS_MAPA[pc.t].camada === 'meio')
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const tetos = pecas.filter(pc => PECAS_MAPA[pc.t].camada === 'teto');

  for (const pc of pisos) {
    desenharPecaNoBloco(c, pc.x * T, LOTE_CANVAS_PAD_TOP + pc.y * T, pc.t);
  }
  for (const pc of meios) {
    desenharPecaNoBloco(c, pc.x * T, LOTE_CANVAS_PAD_TOP + pc.y * T, pc.t);
  }
  for (const pc of tetos) {
    desenharPecaNoBloco(c, pc.x * T, LOTE_CANVAS_PAD_TOP + pc.y * T, pc.t);
  }

  cacheCanvasesLote.set(loteIdx, { assinatura, canvas: cv });
  return cv;
}

// Desenha estacas leves de lote à venda (sem precisar alocar canvas por lote vazio)
export function desenharLoteAVendaChao(c: CanvasRenderingContext2D, loteIdx: number): void {
  const area = obterAreaConstruivel(loteIdx, 1);
  const x = area.tx0 * T;
  const y = area.ty0 * T;
  const w = area.lado * T;
  const h = area.lado * T;
  c.fillStyle = 'rgba(254, 240, 138, 0.08)';
  c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(250, 204, 21, 0.45)';
  c.lineWidth = 1;
  c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  const cantos: [number, number][] = [
    [x, y],
    [x + w - 3, y],
    [x, y + h - 3],
    [x + w - 3, y + h - 3],
  ];
  for (const [cx, cy] of cantos) {
    c.fillStyle = CONT;
    c.fillRect(cx, cy, 3, 4);
    c.fillStyle = '#facc15';
    c.fillRect(cx + 1, cy + 1, 1, 2);
  }
}

// Placa na frente de cada lote (à venda ou com nome do dono)
export function desenharPlacaLote(
  c: CanvasRenderingContext2D,
  loteIdx: number,
  lote: LoteServidor | undefined,
  ehMeu: boolean,
  perto: boolean,
): void {
  const geo = LOTES_GEO[loteIdx];
  if (!geo) return;
  const px = Math.round(geo.placaX);
  const py = Math.round(geo.placaY);

  // Haste de madeira
  c.fillStyle = CONT;
  c.fillRect(px - 2, py - 5, 4, 8);
  c.fillStyle = '#8d5b34';
  c.fillRect(px - 1, py - 4, 2, 6);

  const temDono = Boolean(lote?.dono);
  const titulo = temDono
    ? `${ehMeu ? '' : ''}${formatarNomeCurto(lote?.dono_nome || 'Morador')}`
    : `Lote #${loteIdx + 1} · À venda`;
  const subtitulo = temDono
    ? `Lote #${loteIdx + 1} · Tam ${lote?.tamanho || 1}/4`
    : '10.000 moedas';
  const corBorda = temDono ? (ehMeu ? '#4ade80' : '#38bdf8') : '#facc15';

  c.font = 'bold 5.5px sans-serif';
  c.textAlign = 'center';
  const tw1 = c.measureText(titulo).width;
  c.font = 'bold 5px sans-serif';
  const tw2 = c.measureText(subtitulo).width;
  const tw = Math.max(46, Math.max(tw1, tw2) + 8);
  const bx = Math.round(px - tw / 2);
  const by = py - 19;

  c.fillStyle = perto ? 'rgba(20,14,12,0.96)' : 'rgba(20,14,12,0.84)';
  c.fillRect(bx, by, tw, 15);
  c.fillStyle = corBorda;
  c.fillRect(bx, by + 14, tw, 1.5);
  if (perto) {
    c.strokeStyle = corBorda;
    c.lineWidth = 1;
    c.strokeRect(bx + 0.5, by + 0.5, tw - 1, 14);
  }

  c.font = 'bold 5.5px sans-serif';
  c.fillStyle = '#ffffff';
  c.fillText(titulo, px, by + 6.5);
  c.font = 'bold 5px sans-serif';
  c.fillStyle = corBorda;
  c.fillText(subtitulo, px, by + 12.5);
}

// Grade interativa mostrada dentro do próprio lote durante o modo " Construir"
export function desenharGradeConstrucao(
  c: CanvasRenderingContext2D,
  loteIdx: number,
  tamanho: number,
  celulaFoco: { x: number; y: number } | null,
  agora: number,
): void {
  const area = obterAreaConstruivel(loteIdx, tamanho);
  const x0 = area.tx0 * T;
  const y0 = area.ty0 * T;
  const w = area.lado * T;
  const h = area.lado * T;

  c.save();
  c.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  c.lineWidth = 0.8;
  for (let i = 0; i <= area.lado; i++) {
    const gx = x0 + i * T + 0.5;
    c.beginPath();
    c.moveTo(gx, y0);
    c.lineTo(gx, y0 + h);
    c.stroke();

    const gy = y0 + i * T + 0.5;
    c.beginPath();
    c.moveTo(x0, gy);
    c.lineTo(x0 + w, gy);
    c.stroke();
  }

  // Moldura verde pulsante da área construível
  const pulso = 0.65 + Math.sin(agora / 220) * 0.25;
  c.strokeStyle = `rgba(74, 222, 128, ${pulso.toFixed(2)})`;
  c.lineWidth = 1.6;
  c.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1);

  // Destaque do último bloco tocado/selecionado
  if (
    celulaFoco &&
    celulaFoco.x >= area.off &&
    celulaFoco.x < area.off + area.lado &&
    celulaFoco.y >= area.off &&
    celulaFoco.y < area.off + area.lado
  ) {
    const geo = LOTES_GEO[loteIdx];
    if (geo) {
      const fx = (geo.tx + celulaFoco.x) * T;
      const fy = (geo.ty + celulaFoco.y) * T;
      c.fillStyle = 'rgba(250, 204, 21, 0.28)';
      c.fillRect(fx, fy, T, T);
      c.strokeStyle = '#fde047';
      c.lineWidth = 1.4;
      c.strokeRect(fx + 0.5, fy + 0.5, T - 1, T - 1);
    }
  }
  c.restore();
}
