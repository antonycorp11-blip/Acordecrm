// Efeitos visuais leves em canvas para ataques, dash, skills de instrumento e eventos online 'fx'.

export type EfeitoVisual = {
  tipo: string;
  x: number;
  y: number;
  dir: number;
  dx: number;
  dy: number;
  cor: string;
  vida: number;
  vidaMax: number;
};

export const DIR_VETOR: readonly [number, number][] = [
  [0, 1],
  [-1, 0],
  [0, -1],
  [1, 0],
];

const DURACAO_EFEITO: Record<string, number> = {
  ataque: 0.18,
  dash: 0.24,
  arpejo: 0.28,
  batida_forte: 0.34,
  solo_rasgado: 0.28,
  distorcao: 0.65,
  slap: 0.26,
  grave_profundo: 0.5,
  escala_ascendente: 0.3,
  acorde_maior: 0.5,
  agudo: 0.32,
  vibrato: 0.65,
  rufo: 0.2,
  prato: 0.45,
  dedilhado: 0.26,
  luau: 0.55,
  nota: 0.26,
  onda: 0.45,
};

const COR_EFEITO: Record<string, string> = {
  ataque: '#ffffff',
  dash: '#7dd3fc',
  arpejo: '#fbbf24',
  batida_forte: '#f97316',
  solo_rasgado: '#f43f5e',
  distorcao: '#ef4444',
  slap: '#818cf8',
  grave_profundo: '#4f46e5',
  escala_ascendente: '#38bdf8',
  acorde_maior: '#22c55e',
  agudo: '#f472b6',
  vibrato: '#a855f7',
  rufo: '#fb923c',
  prato: '#facc15',
  dedilhado: '#2dd4bf',
  luau: '#10b981',
  nota: '#ffcc22',
  onda: '#ff6b00',
};

export function criarEfeitoVisual(
  tipo: string,
  x: number,
  y: number,
  dir: number,
  cor?: string,
  dx?: number,
  dy?: number,
): EfeitoVisual {
  const v = DIR_VETOR[dir] || DIR_VETOR[0];
  const vidaMax = DURACAO_EFEITO[tipo] || 0.35;
  return {
    tipo,
    x,
    y,
    dir,
    dx: typeof dx === 'number' && Number.isFinite(dx) ? dx : v[0],
    dy: typeof dy === 'number' && Number.isFinite(dy) ? dy : v[1],
    cor: cor || COR_EFEITO[tipo] || '#ffcc22',
    vida: vidaMax,
    vidaMax,
  };
}

export function desenharEfeitoVisual(c: CanvasRenderingContext2D, ef: EfeitoVisual) {
  const p = Math.max(0, Math.min(1, ef.vida / Math.max(0.01, ef.vidaMax)));
  const inv = 1 - p;
  const ang = Math.atan2(ef.dy, ef.dx);

  c.save();
  switch (ef.tipo) {
    case 'ataque': {
      c.strokeStyle = `rgba(255,255,255,${p.toFixed(2)})`;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(ef.x, ef.y - 10, 14, ang - 1.05, ang + 1.05);
      c.stroke();
      break;
    }

    case 'dash': {
      c.globalAlpha = p * 0.65;
      for (let i = 0; i < 3; i++) {
        const dist = 6 + i * 10 + inv * 6;
        const rx = ef.x - ef.dx * dist;
        const ry = ef.y - ef.dy * dist - 12;
        c.fillStyle = i === 0 ? '#e0f2fe' : '#38bdf8';
        c.fillRect(rx - 5 + i, ry, 10 - i * 2, 12 - i * 2);
      }
      break;
    }

    case 'batida_forte': {
      const r = 14 + inv * 44;
      c.globalAlpha = p * 0.45;
      c.fillStyle = '#fb923c';
      c.beginPath();
      c.moveTo(ef.x, ef.y - 8);
      c.arc(ef.x, ef.y - 8, r, ang - 0.9, ang + 0.9);
      c.closePath();
      c.fill();
      c.globalAlpha = p * 0.95;
      c.strokeStyle = '#ffedd5';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, ang - 0.9, ang + 0.9);
      c.stroke();
      break;
    }

    case 'grave_profundo': {
      const r = 12 + inv * 64;
      c.globalAlpha = p * 0.9;
      c.strokeStyle = '#6366f1';
      c.lineWidth = 5;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.stroke();
      c.strokeStyle = '#c7d2fe';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r * 0.72, 0, 6.28);
      c.stroke();
      break;
    }

    case 'slap': {
      const cx = ef.x + ef.dx * 18;
      const cy = ef.y - 8 + ef.dy * 18;
      const r = 8 + inv * 18;
      c.globalAlpha = p;
      c.fillStyle = 'rgba(129,140,248,0.35)';
      c.beginPath();
      c.arc(cx, cy, r, 0, 6.28);
      c.fill();
      c.strokeStyle = '#e0e7ff';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(cx, cy, r, 0, 6.28);
      c.stroke();
      break;
    }

    case 'acorde_maior': {
      const r = 10 + inv * 48;
      c.globalAlpha = p * 0.3;
      c.fillStyle = '#4ade80';
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.fill();
      c.globalAlpha = p * 0.95;
      c.strokeStyle = '#bbf7d0';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.stroke();
      break;
    }

    case 'agudo': {
      const len = 112;
      const x1 = ef.x + ef.dx * 8;
      const y1 = ef.y - 10 + ef.dy * 8;
      const x2 = x1 + ef.dx * len;
      const y2 = y1 + ef.dy * len;
      c.globalAlpha = p * 0.85;
      c.strokeStyle = '#ec4899';
      c.lineWidth = 8 * p + 2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      c.strokeStyle = '#fdf2f8';
      c.lineWidth = 3 * p + 1;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      break;
    }

    case 'distorcao': {
      const r = 34 + Math.sin(inv * 18) * 6;
      c.globalAlpha = p * 0.35;
      c.fillStyle = '#ef4444';
      c.beginPath();
      c.arc(ef.x, ef.y - 6, r, 0, 6.28);
      c.fill();
      c.globalAlpha = p * 0.9;
      c.strokeStyle = '#fca5a5';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(ef.x, ef.y - 6, r, 0, 6.28);
      c.stroke();
      break;
    }

    case 'vibrato': {
      const r = 24 + inv * 38;
      c.globalAlpha = p * 0.8;
      c.strokeStyle = '#c084fc';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.stroke();
      c.strokeStyle = '#e9d5ff';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r * 0.65, 0, 6.28);
      c.stroke();
      break;
    }

    case 'rufo': {
      const cx = ef.x + ef.dx * 16;
      const cy = ef.y - 8 + ef.dy * 16;
      c.globalAlpha = p;
      c.strokeStyle = '#fb923c';
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(cx, cy, 12 + inv * 8, ang - 1.2, ang + 1.2);
      c.stroke();
      c.strokeStyle = '#ffedd5';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(cx, cy, 8 + inv * 6, ang - 0.8, ang + 0.8);
      c.stroke();
      break;
    }

    case 'prato': {
      const r = 12 + inv * 50;
      c.globalAlpha = p * 0.32;
      c.fillStyle = '#fde047';
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.fill();
      c.globalAlpha = p;
      c.strokeStyle = '#fef08a';
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.stroke();
      break;
    }

    case 'luau': {
      const r = 10 + inv * 28;
      c.globalAlpha = p * 0.85;
      c.strokeStyle = '#34d399';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.stroke();
      c.fillStyle = '#f472b6';
      for (let i = 0; i < 4; i++) {
        const a = inv * 5 + i * 1.57;
        c.fillRect(ef.x + Math.cos(a) * r - 1.5, ef.y - 8 + Math.sin(a) * r - 1.5, 3, 3);
      }
      break;
    }

    case 'arpejo':
    case 'solo_rasgado':
    case 'escala_ascendente':
    case 'dedilhado':
    case 'nota': {
      const dist = 10 + inv * 52;
      const spreads = ef.tipo === 'arpejo' ? [-0.24, 0, 0.24] : [0];
      c.globalAlpha = p;
      c.fillStyle = ef.cor;
      spreads.forEach(sp => {
        const a = ang + sp;
        const px = ef.x + Math.cos(a) * dist;
        const py = ef.y - 10 + Math.sin(a) * dist;
        c.fillRect(px - 3, py - 3, 6, 6);
      });
      break;
    }

    default: {
      // onda ou fallback
      const r = 8 + inv * 50;
      c.globalAlpha = p * 0.9;
      c.strokeStyle = ef.cor;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.stroke();
      c.strokeStyle = '#ffe066';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r * 0.7, 0, 6.28);
      c.stroke();
      break;
    }
  }
  c.restore();
}
