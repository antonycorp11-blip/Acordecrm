import { T } from './desenho';
import { LOTES_GEO, obterAreaConstruivel, type LoteServidor } from './lotes';
import type { CustoRecursos } from './recursos';

export type CasaEstado = {
  tipo: 'casa';
  etapa: number;
  etapaEmAndamento?: number;
  inicio?: string;
  fim?: string;
  cor: string;
  moveis?: { id: string; x: number; y: number }[];
};

export const CORES_CASA = [
  { nome: 'Terracota', parede: '#d69b73', telhado: '#9a3412' },
  { nome: 'Azul', parede: '#93c5fd', telhado: '#1d4ed8' },
  { nome: 'Verde', parede: '#a7d8a1', telhado: '#166534' },
  { nome: 'Amarelo', parede: '#fde68a', telhado: '#a16207' },
  { nome: 'Rosa', parede: '#f9a8d4', telhado: '#9d174d' },
  { nome: 'Lilás', parede: '#d8b4fe', telhado: '#6b21a8' },
  { nome: 'Branco', parede: '#f5f5f4', telhado: '#57534e' },
  { nome: 'Coral', parede: '#fca5a5', telhado: '#b91c1c' },
  { nome: 'Turquesa', parede: '#99f6e4', telhado: '#0f766e' },
  { nome: 'Cinza', parede: '#cbd5e1', telhado: '#334155' },
] as const;

export const ETAPAS_CASA: { nome: string; custo: CustoRecursos; minutos: number }[] = [
  { nome: 'Fundação e chão', custo: { madeira: 40, pedra: 30 }, minutos: 2 },
  { nome: 'Paredes', custo: { madeira: 80, pedra: 60 }, minutos: 5 },
  { nome: 'Telhado', custo: { madeira: 60, ferro: 20 }, minutos: 5 },
  { nome: 'Porta e janelas', custo: { madeira: 20, cristal: 10 }, minutos: 3 },
];

// Etapas além das 4 iniciais: cada ampliação do lote (tamanho 2..4) pede chão, paredes e telhado da parte nova;
// no tamanho máximo, cada andar novo (2º..4º) também tem 3 etapas. Assim os recursos continuam úteis.
export const MAX_ETAPA_CASA = 4 + 3 * 3 + 3 * 3; // 22
export function etapasCasa(tamanhoLote: number): { nome: string; custo: CustoRecursos; minutos: number }[] {
  const lista = [...ETAPAS_CASA];
  const tam = Math.max(1, Math.min(4, tamanhoLote));
  for (let k = 2; k <= tam; k++) {
    const m = k; // custos crescem com a ampliação
    lista.push(
      { nome: `Ampliação ${k - 1}: chão`, custo: { madeira: 30 * m, pedra: 25 * m }, minutos: 2 + k },
      { nome: `Ampliação ${k - 1}: paredes`, custo: { madeira: 50 * m, pedra: 40 * m }, minutos: 3 + k },
      { nome: `Ampliação ${k - 1}: telhado`, custo: { madeira: 40 * m, ferro: 12 * m }, minutos: 3 + k },
    );
  }
  if (tam >= 4) {
    for (let f = 2; f <= 4; f++) {
      const m = f + 2;
      lista.push(
        { nome: `${f}º andar: piso`, custo: { madeira: 45 * m, pedra: 35 * m }, minutos: 4 + f },
        { nome: `${f}º andar: paredes`, custo: { madeira: 60 * m, pedra: 50 * m, cristal: 4 * m }, minutos: 5 + f },
        { nome: `${f}º andar: telhado`, custo: { madeira: 50 * m, ferro: 18 * m }, minutos: 5 + f },
      );
    }
  }
  return lista;
}
// tamanho da casa já construída (a casa só cresce quando a ampliação é construída)
export function tamanhoCasa(etapa: number, tamanhoLote: number): number {
  if (etapa < 4) return 1;
  return Math.max(1, Math.min(tamanhoLote, 1 + Math.floor((etapa - 4) / 3)));
}
export function andaresCasa(etapa: number): number {
  return etapa < 13 ? 1 : Math.min(4, 1 + Math.floor((etapa - 13) / 3));
}

export function lerCasa(lote?: LoteServidor | null): CasaEstado {
  const raw = lote?.construcoes?.[0];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || (raw as CasaEstado).tipo !== 'casa') {
    return { tipo: 'casa', etapa: 0, cor: CORES_CASA[0].parede };
  }
  const r = raw as Partial<CasaEstado>;
  const etapa = Math.max(0, Math.min(MAX_ETAPA_CASA, Math.floor(Number(r.etapa) || 0)));
  const andamento = Math.floor(Number(r.etapaEmAndamento));
  const inicio = typeof r.inicio === 'string' && Number.isFinite(Date.parse(r.inicio)) ? r.inicio : undefined;
  const fim = typeof r.fim === 'string' && Number.isFinite(Date.parse(r.fim)) ? r.fim : undefined;
  return {
    tipo: 'casa', etapa,
    ...(andamento === etapa + 1 && andamento <= MAX_ETAPA_CASA && inicio && fim && Date.parse(fim) > Date.parse(inicio)
      ? { etapaEmAndamento: andamento, inicio, fim } : {}),
    cor: CORES_CASA.some(c => c.parede === r.cor) ? r.cor! : CORES_CASA[0].parede,
    moveis: Array.isArray(r.moveis) ? r.moveis.filter(m => m && typeof m.id === 'string' && Number.isFinite(m.x) && Number.isFinite(m.y)).slice(0, 80) : [],
  };
}

export function casaAtual(casa: CasaEstado, agora = Date.now()): CasaEstado {
  if (!casa.fim || !casa.etapaEmAndamento || agora < Date.parse(casa.fim)) return casa;
  return { tipo: 'casa', etapa: casa.etapaEmAndamento, cor: casa.cor, moveis: casa.moveis };
}

export function progressoCasa(casa: CasaEstado, agora = Date.now()): number {
  if (!casa.inicio || !casa.fim || !casa.etapaEmAndamento) return 0;
  const inicio = Date.parse(casa.inicio), fim = Date.parse(casa.fim);
  return Math.max(0, Math.min(1, (agora - inicio) / Math.max(1, fim - inicio)));
}

export function portaCasa(loteIdx: number, tamanho: number): { x: number; y: number } {
  const area = obterAreaConstruivel(loteIdx, tamanho);
  return { x: (area.tx0 + area.lado / 2) * T, y: (area.ty0 + area.lado) * T + 5 };
}

export function desenharCasa(c: CanvasRenderingContext2D, loteIdx: number, tamanho: number, casa: CasaEstado, padTop: number): void {
  const etapaTotal = casaAtual(casa).etapa;
  if (!etapaTotal) return;
  const tam = tamanhoCasa(etapaTotal, tamanho);
  const andares = andaresCasa(etapaTotal);
  const etapa = Math.min(4, etapaTotal);
  const area = obterAreaConstruivel(loteIdx, tam);
  const C = '#2a1d17';
  const x = area.off * T + T / 2, base = padTop + area.off * T + T / 2;
  const w = (area.lado - 1) * T, hTerreo = (area.lado - 1) * T;
  const extra = (andares - 1) * 16; // cada andar a mais deixa a casa mais alta
  const y = base - extra, h = hTerreo + extra;
  const cor = CORES_CASA.find(item => item.parede === casa.cor) || CORES_CASA[0];
  const esc = (hex: string, f: number) => { const n = parseInt(hex.slice(1), 16); const k = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${k((n >> 16) & 255)},${k((n >> 8) & 255)},${k(n & 255)})`; };
  // jardim e cerca baixa ao redor (quando a casa já tem paredes)
  if (etapa >= 2) {
    c.fillStyle = '#5c9e45'; c.fillRect(x - 8, base + hTerreo - 2, w + 16, 8);
    c.fillStyle = '#7a4a24'; for (let fx = x - 8; fx < x + w + 8; fx += 6) c.fillRect(fx, base + hTerreo + 1, 2, 5);
    c.fillRect(x - 8, base + hTerreo + 2, w + 16, 1);
    for (const bx of [x - 4, x + w + 1]) { c.fillStyle = '#2f6b22'; c.fillRect(bx, base + hTerreo - 8, 6, 6); c.fillStyle = '#e11d48'; c.fillRect(bx + 2, base + hTerreo - 7, 2, 2); }
  }
  // fundação de pedra
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 3, base + 6, w + 2, hTerreo - 2);
  c.fillStyle = '#6b6258'; c.fillRect(x - 2, base + hTerreo - 8, w + 4, 8);
  c.fillStyle = '#8a8075'; for (let fx = x; fx < x + w; fx += 7) c.fillRect(fx, base + hTerreo - 7, 5, 3);
  if (etapa === 1) { // só o chão de tábuas
    c.fillStyle = '#b58a5a'; c.fillRect(x, base, w, hTerreo - 8);
    c.fillStyle = '#8a6440'; for (let fy = base + 4; fy < base + hTerreo - 8; fy += 5) c.fillRect(x, fy, w, 1);
    return;
  }
  // paredes com tábuas na cor escolhida, cantos de madeira escura e rodapé
  c.fillStyle = C; c.fillRect(x - 3, y - 2, w + 6, h - 4);
  c.fillStyle = cor.parede; c.fillRect(x - 1, y, w + 2, h - 8);
  c.fillStyle = esc(cor.parede, .88); for (let fy = y + 4; fy < y + h - 8; fy += 4) c.fillRect(x - 1, fy, w + 2, 1);
  c.fillStyle = '#5b3a22'; c.fillRect(x - 2, y, 3, h - 8); c.fillRect(x + w - 1, y, 3, h - 8);
  for (let a = 1; a < andares; a++) { c.fillStyle = '#5b3a22'; c.fillRect(x - 2, base + hTerreo * .35 - a * 16, w + 4, 2); }
  if (etapa >= 3) {
    // telhado de duas águas com telhas, cumeeira e beiral
    const th = Math.max(18, Math.round(h * .42));
    c.fillStyle = C; c.fillRect(x - 7, y - th, w + 14, th + 4);
    for (let i = 0; i < th; i++) {
      const recuo = Math.max(0, Math.round((th - i) * .35) - 4);
      const g = i / th;
      c.fillStyle = esc(cor.telhado, 1.15 - g * .35);
      c.fillRect(x - 6 + recuo, y - th + i, w + 12 - recuo * 2, 1);
    }
    c.fillStyle = esc(cor.telhado, .62);
    for (let i = 3, l = 0; i < th; i += 4, l++) {
      const recuo = Math.max(0, Math.round((th - i) * .35) - 4);
      c.fillRect(x - 6 + recuo, y - th + i, w + 12 - recuo * 2, 1);
      for (let fx = x - 6 + recuo + (l % 2) * 3; fx < x + w + 6 - recuo; fx += 6) c.fillRect(fx, y - th + i - 3, 1, 3);
    }
    c.fillStyle = esc(cor.telhado, 1.35); c.fillRect(x + 2, y - th + 1, w - 4, 2);
    c.fillStyle = esc(cor.telhado, .45); c.fillRect(x - 7, y + 1, w + 14, 3);
    // chaminé
    c.fillStyle = C; c.fillRect(x + w - 14, y - th - 7, 9, 12); c.fillStyle = '#9e6b4a'; c.fillRect(x + w - 13, y - th - 6, 7, 10); c.fillStyle = '#6b4226'; c.fillRect(x + w - 13, y - th - 6, 7, 2);
  }
  if (etapa >= 4) {
    // janelas com moldura, luz e floreira (uma fileira por andar)
    const janela = (wx: number, wy: number) => {
      c.fillStyle = C; c.fillRect(wx - 7, wy - 7, 14, 13);
      c.fillStyle = '#f8fafc'; c.fillRect(wx - 6, wy - 6, 12, 11);
      c.fillStyle = '#fde68a'; c.fillRect(wx - 5, wy - 5, 10, 9); c.fillStyle = '#fbbf24'; c.fillRect(wx - 5, wy, 10, 4);
      c.fillStyle = C; c.fillRect(wx - .5, wy - 5, 1, 9); c.fillRect(wx - 5, wy - 1, 10, 1);
      c.fillStyle = esc(cor.telhado, .9); c.fillRect(wx - 9, wy - 6, 2, 11); c.fillRect(wx + 7, wy - 6, 2, 11); // venezianas
      c.fillStyle = '#7c4a24'; c.fillRect(wx - 7, wy + 6, 14, 3); c.fillStyle = '#ec4899'; c.fillRect(wx - 5, wy + 5, 2, 2); c.fillStyle = '#facc15'; c.fillRect(wx + 3, wy + 5, 2, 2);
    };
    for (let a = 0; a < andares; a++) {
      const wy = base + hTerreo * .45 - a * 16;
      janela(x + w * .22, wy); janela(x + w * .78, wy);
      if (tam >= 3 && a > 0) janela(x + w * .5, wy);
    }
    // varanda com telhadinho e porta
    const dx = x + w / 2, dy = base + hTerreo - 8;
    c.fillStyle = C; c.fillRect(dx - 13, dy - 26, 26, 4); c.fillStyle = esc(cor.telhado, .95); c.fillRect(dx - 12, dy - 25, 24, 2);
    c.fillStyle = '#5b3a22'; c.fillRect(dx - 12, dy - 22, 2, 22); c.fillRect(dx + 10, dy - 22, 2, 22);
    c.fillStyle = C; c.fillRect(dx - 7, dy - 20, 14, 20);
    c.fillStyle = '#7a4a26'; c.fillRect(dx - 6, dy - 19, 12, 19); c.fillStyle = '#8f5a30'; c.fillRect(dx - 5, dy - 17, 4, 7); c.fillRect(dx + 1, dy - 17, 4, 7);
    c.fillStyle = '#fbbf24'; c.fillRect(dx + 3, dy - 9, 2, 2);
    c.fillStyle = '#a89a86'; c.fillRect(dx - 10, dy, 20, 3); c.fillStyle = '#8f8271'; c.fillRect(dx - 8, dy + 3, 16, 2);
  }
}

const interiores = new Map<string, { canvas: HTMLCanvasElement; solido: Uint8Array; w: number; h: number }>();
export function montarInteriorCasa(tamanho: number, cor: string) {
  const t = Math.max(1, Math.min(4, tamanho));
  const chave = `${t}|${cor}`;
  const pronto = interiores.get(chave);
  if (pronto) return pronto;
  const w = 10 + (t - 1) * 4, h = 8 + (t - 1) * 3;
  const canvas = document.createElement('canvas'); canvas.width = w * T; canvas.height = h * T;
  const c = canvas.getContext('2d')!;
  const solido = new Uint8Array(w * h);
  const corParede = CORES_CASA.find(item => item.parede === cor)?.parede || CORES_CASA[0].parede;
  c.fillStyle = '#a8815d'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = corParede; c.fillRect(0, 0, canvas.width, T);
  c.fillRect(0, 0, T, canvas.height); c.fillRect((w - 1) * T, 0, T, canvas.height);
  c.fillRect(0, (h - 1) * T, canvas.width, T);
  c.fillStyle = '#5b4633';
  for (let yy = 1; yy < h - 1; yy++) c.fillRect(T, yy * T, (w - 2) * T, 1);
  for (let xx = 0; xx < w; xx++) { solido[xx] = 1; solido[(h - 1) * w + xx] = 1; }
  for (let yy = 0; yy < h; yy++) { solido[yy * w] = 1; solido[yy * w + w - 1] = 1; }
  const meio = Math.floor(w / 2);
  solido[(h - 1) * w + meio] = 0;
  c.fillStyle = '#854d0e'; c.fillRect(meio * T, (h - 1) * T, T, T);
  c.fillStyle = '#fde68a'; c.fillRect(meio * T + 11, (h - 1) * T + 8, 2, 2);
  c.fillStyle = '#78350f'; c.fillRect(2 * T, 2 * T, 2 * T, T);
  c.fillStyle = '#fbbf24'; c.fillRect(2 * T + 3, 2 * T + 3, T + 10, 3);
  const sala = { canvas, solido, w, h };
  interiores.set(chave, sala);
  return sala;
}

export function indiceCasa(id: string): number | null {
  if (!/^casa_\d+$/.test(id)) return null;
  const idx = Number(id.slice(5));
  return LOTES_GEO[idx] ? idx : null;
}
