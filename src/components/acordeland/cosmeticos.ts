// Catálogo da Loja de Visual (Seu Zé) e opções básicas gratuitas da Accord Land.

import type { Visual } from './desenho';

export type CategoriaCosmetico = 'pele' | 'cabelo' | 'olhos' | 'barba' | 'costas';

export type ItemCosmetico = {
  id: string;
  categoria: CategoriaCosmetico;
  nome: string;
  icone: string;
  preco: number;
  valor: string | number;
  especial?: boolean;
  previewCor?: string;
  descricao?: string;
};

export const PELES_BASICAS: string[] = ['#f9d7b5', '#e8b48a', '#c68642', '#8d5524', '#5c3a1e'];

export const NOMES_CABELO_BASICOS: { id: number; nome: string }[] = [
  { id: 0, nome: 'Curto' },
  { id: 1, nome: 'Topete' },
  { id: 2, nome: 'Longo' },
  { id: 3, nome: 'Moicano' },
  { id: 4, nome: 'Careca' },
];

export const NOMES_OLHOS_BASICOS: { id: number; nome: string }[] = [
  { id: 0, nome: 'Abertos' },
  { id: 1, nome: 'Fechadinhos' },
];

export const ABAS_LOJA_VISUAL: { id: CategoriaCosmetico; nome: string; icone: string }[] = [
  { id: 'pele', nome: 'Peles', icone: 'paleta' },
  { id: 'cabelo', nome: 'Cabelos', icone: 'rosto' },
  { id: 'olhos', nome: 'Olhos', icone: 'rosto' },
  { id: 'barba', nome: 'Barbas', icone: 'rosto' },
  { id: 'costas', nome: 'Costas', icone: 'vento' },
];

export const ITENS_LOJA_VISUAL: ItemCosmetico[] = [
  // ===== CORES DE PELE =====
  {
    id: 'pele_porcelana',
    categoria: 'pele',
    nome: 'Porcelana',
    icone: 'coracao',
    preco: 6_000,
    valor: '#fff0e1',
    previewCor: '#fff0e1',
  },
  {
    id: 'pele_bronze',
    categoria: 'pele',
    nome: 'Bronzeado',
    icone: 'sol',
    preco: 8_000,
    valor: '#d69454',
    previewCor: '#d69454',
  },
  {
    id: 'pele_azul',
    categoria: 'pele',
    nome: 'Pele Azul',
    icone: 'gota',
    preco: 35_000,
    valor: '#38bdf8',
    previewCor: '#38bdf8',
    especial: true,
    descricao: 'Tom azul celeste brilhante',
  },
  {
    id: 'pele_verde',
    categoria: 'pele',
    nome: 'Pele Verde',
    icone: 'flor',
    preco: 35_000,
    valor: '#4ade80',
    previewCor: '#4ade80',
    especial: true,
    descricao: 'Tom verde esmeralda mágico',
  },
  {
    id: 'pele_roxa',
    categoria: 'pele',
    nome: 'Pele Roxa',
    icone: 'orbe',
    preco: 45_000,
    valor: '#a855f7',
    previewCor: '#a855f7',
    especial: true,
    descricao: 'Tom roxo arcano',
  },
  {
    id: 'pele_prateada',
    categoria: 'pele',
    nome: 'Pele Prateada',
    icone: 'moeda',
    preco: 120_000,
    valor: '#cbd5e1',
    previewCor: '#cbd5e1',
    especial: true,
    descricao: 'Acabamento metálico prateado',
  },
  {
    id: 'pele_dourada',
    categoria: 'pele',
    nome: 'Pele Dourada',
    icone: 'brilho',
    preco: 220_000,
    valor: '#facc15',
    previewCor: '#facc15',
    especial: true,
    descricao: 'Brilho de ouro puro',
  },

  // ===== CABELOS NOVOS (indices 5..13) =====
  {
    id: 'cabelo_5',
    categoria: 'cabelo',
    nome: 'Black Power',
    icone: 'rosto',
    preco: 12_000,
    valor: 5,
  },
  {
    id: 'cabelo_6',
    categoria: 'cabelo',
    nome: 'Rabo de Cavalo',
    icone: 'rosto',
    preco: 10_000,
    valor: 6,
  },
  {
    id: 'cabelo_7',
    categoria: 'cabelo',
    nome: 'Tranças',
    icone: 'rosto',
    preco: 15_000,
    valor: 7,
  },
  {
    id: 'cabelo_8',
    categoria: 'cabelo',
    nome: 'Coque',
    icone: 'rosto',
    preco: 10_000,
    valor: 8,
  },
  {
    id: 'cabelo_9',
    categoria: 'cabelo',
    nome: 'Franja Emo',
    icone: 'coracao',
    preco: 18_000,
    valor: 9,
  },
  {
    id: 'cabelo_10',
    categoria: 'cabelo',
    nome: 'Espetado',
    icone: 'raio',
    preco: 22_000,
    valor: 10,
  },
  {
    id: 'cabelo_11',
    categoria: 'cabelo',
    nome: 'Longo Ondulado',
    icone: 'gota',
    preco: 28_000,
    valor: 11,
  },
  {
    id: 'cabelo_12',
    categoria: 'cabelo',
    nome: 'Raspado Lateral',
    icone: 'rosto',
    preco: 16_000,
    valor: 12,
  },
  {
    id: 'cabelo_13',
    categoria: 'cabelo',
    nome: 'Cabelo Rockstar',
    icone: 'fogo',
    preco: 65_000,
    valor: 13,
    especial: true,
    descricao: 'Pontas arrepiadas com brilho de palco',
  },

  // ===== OLHOS NOVOS (indices 2..6) =====
  {
    id: 'olhos_2',
    categoria: 'olhos',
    nome: 'Óculos',
    icone: 'rosto',
    preco: 8_000,
    valor: 2,
  },
  {
    id: 'olhos_3',
    categoria: 'olhos',
    nome: 'Óculos Escuros',
    icone: 'rosto',
    preco: 25_000,
    valor: 3,
  },
  {
    id: 'olhos_4',
    categoria: 'olhos',
    nome: 'Olhos Brilhantes',
    icone: 'gema',
    preco: 35_000,
    valor: 4,
    especial: true,
  },
  {
    id: 'olhos_5',
    categoria: 'olhos',
    nome: 'Piscando',
    icone: 'rosto',
    preco: 12_000,
    valor: 5,
  },
  {
    id: 'olhos_6',
    categoria: 'olhos',
    nome: 'Estrelinhas',
    icone: 'brilho',
    preco: 55_000,
    valor: 6,
    especial: true,
  },

  // ===== BARBAS (indices 1..5) =====
  {
    id: 'barba_1',
    categoria: 'barba',
    nome: 'Bigode',
    icone: 'rosto',
    preco: 5_000,
    valor: 1,
  },
  {
    id: 'barba_2',
    categoria: 'barba',
    nome: 'Cavanhaque',
    icone: 'rosto',
    preco: 9_000,
    valor: 2,
  },
  {
    id: 'barba_3',
    categoria: 'barba',
    nome: 'Barba Cheia',
    icone: 'rosto',
    preco: 18_000,
    valor: 3,
  },
  {
    id: 'barba_4',
    categoria: 'barba',
    nome: 'Barba Lenhador',
    icone: 'espada',
    preco: 32_000,
    valor: 4,
  },
  {
    id: 'barba_5',
    categoria: 'barba',
    nome: 'Bigode de Maestro',
    icone: 'nota',
    preco: 50_000,
    valor: 5,
    especial: true,
    descricao: 'Pontas enroladas de maestro clássico',
  },

  // ===== ACESSÓRIOS DE COSTAS =====
  {
    id: 'costas_mochila',
    categoria: 'costas',
    nome: 'Mochila',
    icone: 'mochila',
    preco: 15_000,
    valor: 'mochila',
  },
  {
    id: 'costas_violao',
    categoria: 'costas',
    nome: 'Violão nas Costas',
    icone: 'guitarra',
    preco: 45_000,
    valor: 'violao',
  },
  {
    id: 'costas_guitarra',
    categoria: 'costas',
    nome: 'Guitarra nas Costas',
    icone: 'guitarra',
    preco: 65_000,
    valor: 'guitarra',
  },
  {
    id: 'costas_teclado',
    categoria: 'costas',
    nome: 'Teclado nas Costas',
    icone: 'teclado',
    preco: 65_000,
    valor: 'teclado',
  },
  {
    id: 'costas_capa_maestro',
    categoria: 'costas',
    nome: 'Capa de Maestro',
    icone: 'camisa',
    preco: 95_000,
    valor: 'capa_maestro',
    especial: true,
  },
  {
    id: 'costas_aura_notas',
    categoria: 'costas',
    nome: 'Aura de Notas',
    icone: 'nota',
    preco: 140_000,
    valor: 'aura_notas',
    especial: true,
    descricao: 'Notas musicais orbitando o personagem',
  },
  {
    id: 'costas_jetpack',
    categoria: 'costas',
    nome: 'Jetpack',
    icone: 'brilho',
    preco: 180_000,
    valor: 'jetpack',
    especial: true,
    descricao: 'Propulsor com chamas animadas',
  },
  {
    id: 'costas_asas_anjo',
    categoria: 'costas',
    nome: 'Asas de Anjo',
    icone: 'vento',
    preco: 220_000,
    valor: 'asas_anjo',
    especial: true,
    descricao: 'Asas brancas celestiais',
  },
  {
    id: 'costas_asas_demonio',
    categoria: 'costas',
    nome: 'Asas de Demônio',
    icone: 'monstro',
    preco: 250_000,
    valor: 'asas_demonio',
    especial: true,
    descricao: 'Asas sombrias de morcego',
  },
  {
    id: 'costas_asas_dragao',
    categoria: 'costas',
    nome: 'Asas de Dragão',
    icone: 'monstro',
    preco: 300_000,
    valor: 'asas_dragao',
    especial: true,
    descricao: 'Asas lendárias de dragão musical',
  },
];

export const COSMETICOS_POR_ID: Record<string, ItemCosmetico> = Object.fromEntries(
  ITENS_LOJA_VISUAL.map(it => [it.id, it]),
);

export function normalizarCosmeticos(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const validos: string[] = [];
  const vistos = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && COSMETICOS_POR_ID[item] && !vistos.has(item)) {
      vistos.add(item);
      validos.push(item);
    }
  }
  return validos;
}

export function itensPorCategoria(cat: CategoriaCosmetico): ItemCosmetico[] {
  return ITENS_LOJA_VISUAL.filter(it => it.categoria === cat);
}

export function aplicarCosmeticoNoVisual<T extends Visual>(v: T, item: ItemCosmetico): T {
  if (item.categoria === 'pele') return { ...v, pele: String(item.valor) };
  if (item.categoria === 'cabelo') return { ...v, cabelo: Number(item.valor) };
  if (item.categoria === 'olhos') return { ...v, olhos: Number(item.valor) };
  if (item.categoria === 'barba') return { ...v, barba: Number(item.valor) };
  return { ...v, costas: String(item.valor) };
}

export function cosmeticoEstaEquipado(v: Visual, item: ItemCosmetico): boolean {
  if (item.categoria === 'pele') return v.pele === String(item.valor);
  if (item.categoria === 'cabelo') return v.cabelo === Number(item.valor);
  if (item.categoria === 'olhos') return v.olhos === Number(item.valor);
  if (item.categoria === 'barba') return (v.barba || 0) === Number(item.valor);
  return (v.costas || '') === String(item.valor);
}
