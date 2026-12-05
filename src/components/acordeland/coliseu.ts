// Sala de duelo. A arquibancada e a areia ficam em cache; só o público e o fogo se movem.
export const COLISEU_W = 480;
export const COLISEU_H = 270;
export const COLISEU_SOLIDO = new Uint8Array(30 * 17);

let fundo: HTMLCanvasElement | null = null;

export function montarColiseu(): HTMLCanvasElement {
  if (fundo) return fundo;
  const cv = document.createElement('canvas');
  cv.width = COLISEU_W;
  cv.height = COLISEU_H;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#211b25'; c.fillRect(0, 0, 480, 270);
  c.fillStyle = '#403643'; c.fillRect(0, 0, 480, 93);
  // Degraus da arquibancada, com corredores de pedra.
  for (let fila = 0; fila < 4; fila++) {
    const y = 8 + fila * 20;
    c.fillStyle = fila % 2 ? '#66515a' : '#755e63'; c.fillRect(0, y, 480, 18);
    c.fillStyle = '#a18378'; c.fillRect(0, y + 17, 480, 3);
    for (let x = (fila % 2) * 13; x < 480; x += 26) {
      c.fillStyle = '#3a303b'; c.fillRect(x, y + 2, 2, 14);
    }
  }
  const cores = ['#80b7b5', '#dc8f88', '#e5bd74', '#a48aca', '#80a76c'];
  for (let fila = 0; fila < 4; fila++) for (let i = 0; i < 32; i++) {
    const x = 9 + i * 15 + (fila % 2) * 6, y = 10 + fila * 20;
    c.fillStyle = '#302631'; c.fillRect(x - 3, y + 5, 7, 9);
    c.fillStyle = cores[(i + fila * 2) % cores.length]; c.fillRect(x - 2, y + 7, 5, 6);
    c.fillStyle = '#d8ac89'; c.fillRect(x - 2, y + 2, 5, 5);
    c.fillStyle = '#33262a'; c.fillRect(x - 2, y + 1, 5, 2);
  }
  // Muralha, colunas e dois portões.
  c.fillStyle = '#433943'; c.fillRect(0, 82, 480, 59);
  c.fillStyle = '#b69b80'; c.fillRect(0, 83, 480, 7);
  for (let x = 4; x < 480; x += 52) {
    c.fillStyle = '#d3b998'; c.fillRect(x, 83, 12, 56);
    c.fillStyle = '#f1d4a4'; c.fillRect(x + 2, 88, 3, 46);
    c.fillStyle = '#8c766b'; c.fillRect(x + 9, 88, 3, 46);
    c.fillStyle = '#dfc5a2'; c.fillRect(x - 3, 79, 18, 7); c.fillRect(x - 2, 135, 17, 6);
  }
  for (const x of [75, 373]) {
    c.fillStyle = '#251d25'; c.fillRect(x, 105, 33, 36);
    c.fillStyle = '#745748'; c.fillRect(x + 3, 111, 27, 30);
    for (let y = 116; y < 140; y += 7) { c.fillStyle = '#4d382e'; c.fillRect(x + 3, y, 27, 2); }
    c.fillStyle = '#e2bd77'; c.fillRect(x + 15, 119, 2, 15);
  }
  // Borda da pista e areia marcada pelo ritmo de quatro tempos.
  c.fillStyle = '#5c4540'; c.fillRect(0, 139, 480, 131);
  c.fillStyle = '#a78261'; c.fillRect(12, 146, 456, 124);
  c.fillStyle = '#d7b887'; c.fillRect(19, 153, 442, 117);
  for (let y = 163; y < 270; y += 19) {
    c.fillStyle = y % 2 ? '#c9a978' : '#cfb180'; c.fillRect(22, y, 436, 2);
  }
  for (let x = 53; x < 450; x += 94) {
    c.fillStyle = '#e7c997'; c.fillRect(x, 201, 21, 2);
    c.fillStyle = '#ad8965'; c.fillRect(x + 7, 205, 7, 1);
  }
  c.fillStyle = '#a77c5b'; c.fillRect(237, 158, 6, 108);
  c.fillStyle = '#ead3a1'; c.fillRect(239, 158, 2, 108);
  fundo = cv;
  return cv;
}

export function desenharPublicoColiseu(c: CanvasRenderingContext2D, tempo: number): void {
  const fase = Math.floor(tempo * 3);
  for (let i = 0; i < 12; i++) {
    const x = 18 + i * 39, y = 23 + (i % 3) * 20;
    if ((fase + i * 3) % 5 < 2) {
      c.fillStyle = '#d8ac89'; c.fillRect(x + 3, y - 6, 2, 8);
    }
  }
  for (const x of [34, 444]) {
    c.fillStyle = '#573c35'; c.fillRect(x - 3, 115, 7, 22);
    c.fillStyle = '#e77733'; c.fillRect(x - 6, 108, 13, 9);
    c.fillStyle = '#ffd578'; c.fillRect(x - 3, 105 + (fase % 2), 6, 9);
    c.fillStyle = '#fff0ad'; c.fillRect(x - 1, 107, 2, 5);
  }
}
