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
  { nome: 'Fundação e chão', custo: { madeira: 40, pedra: 30 }, minutos: 10 },
  { nome: 'Paredes', custo: { madeira: 80, pedra: 60 }, minutos: 30 },
  { nome: 'Telhado', custo: { madeira: 60, ferro: 20 }, minutos: 30 },
  { nome: 'Porta e janelas', custo: { madeira: 20, cristal: 10 }, minutos: 15 },
];

export function lerCasa(lote?: LoteServidor | null): CasaEstado {
  const raw = lote?.construcoes?.[0];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || (raw as CasaEstado).tipo !== 'casa') {
    return { tipo: 'casa', etapa: 0, cor: CORES_CASA[0].parede };
  }
  const r = raw as Partial<CasaEstado>;
  const etapa = Math.max(0, Math.min(4, Math.floor(Number(r.etapa) || 0)));
  const andamento = Math.floor(Number(r.etapaEmAndamento));
  const inicio = typeof r.inicio === 'string' && Number.isFinite(Date.parse(r.inicio)) ? r.inicio : undefined;
  const fim = typeof r.fim === 'string' && Number.isFinite(Date.parse(r.fim)) ? r.fim : undefined;
  return {
    tipo: 'casa', etapa,
    ...(andamento === etapa + 1 && andamento <= 4 && inicio && fim && Date.parse(fim) > Date.parse(inicio)
      ? { etapaEmAndamento: andamento, inicio, fim } : {}),
    cor: CORES_CASA.some(c => c.parede === r.cor) ? r.cor! : CORES_CASA[0].parede,
  };
}

export function casaAtual(casa: CasaEstado, agora = Date.now()): CasaEstado {
  if (!casa.fim || !casa.etapaEmAndamento || agora < Date.parse(casa.fim)) return casa;
  return { tipo: 'casa', etapa: casa.etapaEmAndamento, cor: casa.cor };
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
  const etapa = casaAtual(casa).etapa;
  if (!etapa) return;
  const area = obterAreaConstruivel(loteIdx, tamanho);
  const x = area.off * T + T / 2, y = padTop + area.off * T + T / 2;
  const w = (area.lado - 1) * T, h = (area.lado - 1) * T;
  const cor = CORES_CASA.find(item => item.parede === casa.cor) || CORES_CASA[0];
  c.fillStyle = '#4b5563'; c.fillRect(x - 2, y + 3, w + 4, h - 1);
  c.fillStyle = '#cbd5e1'; c.fillRect(x, y, w, h - 4);
  if (etapa >= 2) {
    c.fillStyle = '#4b352e'; c.fillRect(x - 3, y - 6, w + 6, h + 8);
    c.fillStyle = cor.parede; c.fillRect(x, y - 3, w, h + 2);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 3, y, w - 6, 3);
  }
  if (etapa >= 3) {
    c.fillStyle = '#3f2b25'; c.fillRect(x - 5, y - 11, w + 10, Math.max(15, h * .36));
    c.fillStyle = cor.telhado; c.fillRect(x - 4, y - 10, w + 8, Math.max(12, h * .34));
    c.fillStyle = 'rgba(255,255,255,.18)';
    for (let yy = y - 8; yy < y - 8 + h * .28; yy += 8) c.fillRect(x - 2, yy, w + 4, 2);
  }
  if (etapa >= 4) {
    const dx = x + w / 2;
    c.fillStyle = '#33231d'; c.fillRect(dx - 8, y + h - 22, 16, 24);
    c.fillStyle = '#854d0e'; c.fillRect(dx - 6, y + h - 20, 12, 20);
    c.fillStyle = '#fde68a'; c.fillRect(dx + 2, y + h - 10, 2, 2);
    for (const wx of [x + w * .2, x + w * .8]) {
      c.fillStyle = '#3b2b2b'; c.fillRect(wx - 7, y + h * .55 - 8, 14, 16);
      c.fillStyle = '#7dd3fc'; c.fillRect(wx - 5, y + h * .55 - 6, 10, 12);
      c.fillStyle = '#f8fafc'; c.fillRect(wx - 1, y + h * .55 - 6, 2, 12);
    }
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
