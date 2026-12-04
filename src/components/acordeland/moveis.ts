// Móveis da Accord Land: comprados na loja "Móveis & Decoração" e colocados dentro da própria casa.
// Todos desenhados em código (retângulos), sem imagens nem emoji.

export type Movel = { id: string; nome: string; preco: number; desenhar: (c: CanvasRenderingContext2D, x: number, y: number, s: number) => void };
export type MovelColocado = { id: string; x: number; y: number }; // x,y em blocos dentro do interior

const C = '#1d120d';
const box = (c: CanvasRenderingContext2D, x: number, y: number, s: number) => (rx: number, ry: number, w: number, h: number, cor: string) => {
  c.fillStyle = cor; c.fillRect(Math.round(x + rx * s), Math.round(y + ry * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)));
};

// (x, y) = canto superior esquerdo de um bloco de 16x16 (s = 1 no jogo)
export const MOVEIS: Movel[] = [
  { id: 'cama', nome: 'Cama', preco: 6000, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(1, 0, 14, 16, C); R(2, 1, 12, 14, '#f8fafc'); R(2, 1, 12, 4, '#93c5fd'); R(2, 7, 12, 8, '#3b82f6'); R(2, 7, 12, 1, '#bfdbfe'); } },
  { id: 'sofa', nome: 'Sofá', preco: 5000, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(0, 4, 16, 11, C); R(1, 5, 14, 4, '#b45309'); R(1, 9, 14, 5, '#d97706'); R(0, 6, 3, 8, '#92400e'); R(13, 6, 3, 8, '#92400e'); R(4, 9, 3, 1, '#fbbf24'); R(9, 9, 3, 1, '#fbbf24'); } },
  { id: 'mesa', nome: 'Mesa', preco: 3500, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(1, 4, 14, 7, C); R(2, 5, 12, 5, '#a16207'); R(2, 5, 12, 1, '#ca8a04'); R(3, 10, 2, 5, '#78350f'); R(11, 10, 2, 5, '#78350f'); } },
  { id: 'cadeira', nome: 'Cadeira', preco: 1500, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(4, 2, 8, 13, C); R(5, 3, 6, 5, '#92400e'); R(5, 9, 6, 2, '#b45309'); R(5, 11, 1, 4, '#78350f'); R(10, 11, 1, 4, '#78350f'); } },
  { id: 'estante', nome: 'Estante de Livros', preco: 7000, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(1, 0, 14, 16, C); R(2, 1, 12, 14, '#78350f'); for (let i = 0; i < 3; i++) { R(3, 2 + i * 4.5, 10, 3, '#1f2937'); for (let k = 0; k < 5; k++) R(3 + k * 2, 2 + i * 4.5, 1.5, 3, ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7'][k]); } } },
  { id: 'tapete', nome: 'Tapete', preco: 2500, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(0, 3, 16, 10, '#7f1d1d'); R(1, 4, 14, 8, '#b91c1c'); R(3, 6, 10, 4, '#fbbf24'); R(5, 7, 6, 2, '#b91c1c'); } },
  { id: 'planta', nome: 'Planta', preco: 1200, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(4, 10, 8, 6, C); R(5, 11, 6, 4, '#9a3412'); R(3, 2, 10, 9, '#14532d'); R(4, 3, 8, 7, '#16a34a'); R(6, 1, 4, 3, '#22c55e'); } },
  { id: 'luminaria', nome: 'Luminária', preco: 2000, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(7, 5, 2, 9, '#374151'); R(4, 14, 8, 2, '#374151'); R(3, 0, 10, 6, C); R(4, 1, 8, 4, '#fde68a'); R(2, 6, 12, 1, 'rgba(253,230,138,.5)'); } },
  { id: 'quadro', nome: 'Quadro', preco: 2200, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(1, 2, 14, 10, '#a16207'); R(2, 3, 12, 8, '#7dd3fc'); R(2, 8, 12, 3, '#16a34a'); R(9, 4, 3, 3, '#fde047'); } },
  { id: 'piano', nome: 'Piano', preco: 25000, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(0, 1, 16, 14, C); R(1, 2, 14, 7, '#111827'); R(1, 9, 14, 4, '#f8fafc'); for (let k = 0; k < 6; k++) R(2 + k * 2.3, 9, 1.2, 2.5, '#111827'); R(2, 13, 2, 2, '#111827'); R(12, 13, 2, 2, '#111827'); } },
  { id: 'bateria', nome: 'Bateria', preco: 22000, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(4, 7, 8, 8, C); R(5, 8, 6, 6, '#dc2626'); R(6, 9, 4, 4, '#fef3c7'); R(0, 5, 5, 3, '#b91c1c'); R(11, 5, 5, 3, '#b91c1c'); R(0, 1, 5, 1, '#fbbf24'); R(11, 1, 5, 1, '#fbbf24'); R(2, 2, 1, 4, '#9ca3af'); R(13, 2, 1, 4, '#9ca3af'); } },
  { id: 'guitarra_parede', nome: 'Guitarra na Parede', preco: 12000, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(7, 0, 2, 8, '#78350f'); R(6, -1, 4, 2, '#374151'); R(3, 7, 10, 8, C); R(4, 8, 8, 6, '#7c3aed'); R(7, 10, 2, 2, '#111827'); } },
  { id: 'trofeu', nome: 'Troféu', preco: 15000, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(4, 12, 8, 3, '#78350f'); R(6, 9, 4, 3, '#ca8a04'); R(3, 1, 10, 8, C); R(4, 2, 8, 6, '#facc15'); R(1, 3, 3, 3, '#facc15'); R(12, 3, 3, 3, '#facc15'); R(6, 3, 2, 3, '#fef9c3'); } },
  { id: 'bau', nome: 'Baú', preco: 4000, desenhar: (c, x, y, s) => { const R = box(c, x, y, s); R(1, 5, 14, 10, C); R(2, 6, 12, 8, '#92400e'); R(2, 6, 12, 3, '#b45309'); R(7, 8, 2, 3, '#fbbf24'); R(2, 9, 12, 1, '#78350f'); } },
];
export const MOVEIS_MAPA: Record<string, Movel> = Object.fromEntries(MOVEIS.map(m => [m.id, m]));

const CHAVE = 'accordland_v1';
export function lerMoveisComprados(): string[] {
  try { const s = JSON.parse(localStorage.getItem(CHAVE) || '{}'); return Array.isArray(s.moveisComprados) ? s.moveisComprados.filter((id: string) => MOVEIS_MAPA[id]) : []; } catch { return []; }
}
// compra: desconta moedas do save e soma o móvel (pode ter vários do mesmo)
export function comprarMovel(id: string): { ok: boolean; motivo: string } {
  const m = MOVEIS_MAPA[id]; if (!m) return { ok: false, motivo: 'Móvel inválido' };
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE) || '{}');
    const coins = Math.max(0, Math.floor(Number(s.coins) || 0));
    if (coins < m.preco) return { ok: false, motivo: 'Moedas insuficientes' };
    s.coins = coins - m.preco;
    s.moveisComprados = [...(Array.isArray(s.moveisComprados) ? s.moveisComprados : []), id];
    localStorage.setItem(CHAVE, JSON.stringify(s));
    window.dispatchEvent(new Event('accordland_equip')); // o jogo recarrega moedas
    return { ok: true, motivo: `${m.nome} comprado!` };
  } catch { return { ok: false, motivo: 'Erro ao comprar' }; }
}
