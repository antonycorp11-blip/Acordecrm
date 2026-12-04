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
  ataque_espada: 0.2,
  ataque_arco: 0.24,
  ataque_cajado: 0.28,
  ataque_martelo: 0.3,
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
  // novas skills de classe
  corte_staccato: 0.3,
  laminas_oitava: 0.42,
  escudo_fermata: 0.52,
  golpe_fortissimo: 0.38,
  tempestade_clave: 0.48,
  flecha_harmonica: 0.3,
  chuva_notas: 0.32,
  armadilha_acorde: 0.6,
  disparo_crescendo: 0.36,
  orbe_melodia: 0.32,
  canto_curativo: 0.55,
  eco_arcano: 0.6,
  falsete_astral: 0.45,
  coro_celestial: 0.52,
  impacto_bumbo: 0.36,
  batida_sismica: 0.38,
  ritmo_ferro: 0.52,
  solo_trovao: 0.6,
  terremoto_compasso: 0.58,
};

const COR_EFEITO: Record<string, string> = {
  ataque: '#ffffff',
  ataque_espada: '#7dd3fc',
  ataque_arco: '#fde68a',
  ataque_cajado: '#d8b4fe',
  ataque_martelo: '#fb923c',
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
  corte_staccato: '#38bdf8',
  laminas_oitava: '#60a5fa',
  escudo_fermata: '#34d399',
  golpe_fortissimo: '#a855f7',
  tempestade_clave: '#facc15',
  flecha_harmonica: '#fbbf24',
  chuva_notas: '#fb923c',
  armadilha_acorde: '#2dd4bf',
  disparo_crescendo: '#f43f5e',
  orbe_melodia: '#c084fc',
  canto_curativo: '#34d399',
  eco_arcano: '#a855f7',
  falsete_astral: '#f472b6',
  coro_celestial: '#fde047',
  impacto_bumbo: '#f97316',
  batida_sismica: '#ef4444',
  ritmo_ferro: '#4ade80',
  solo_trovao: '#ef4444',
  terremoto_compasso: '#facc15',
};

let ultimaLeituraModo = 0;
let modoBonito = false;
function quantidadeParticulas(): number {
  const agora = performance.now();
  if (agora - ultimaLeituraModo > 1800) {
    ultimaLeituraModo = agora;
    try { modoBonito = localStorage.getItem('accordland_qualidade') === 'bonito'; }
    catch { modoBonito = false; }
  }
  return modoBonito ? 5 : 2;
}

function desenharNota(c: CanvasRenderingContext2D, x: number, y: number, tam: number, cor: string) {
  c.fillStyle = cor;
  c.beginPath(); c.ellipse(x, y, tam, tam * 0.7, -0.4, 0, Math.PI * 2); c.fill();
  c.fillRect(x + tam * 0.55, y - tam * 2.7, Math.max(1, tam * 0.38), tam * 2.6);
  c.fillRect(x + tam * 0.7, y - tam * 2.7, tam * 1.1, Math.max(1, tam * 0.4));
}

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
    case 'ataque':
    case 'ataque_espada': {
      c.globalAlpha = p;
      c.strokeStyle = ef.cor || '#ffffff';
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(ef.x, ef.y - 10, 15 + inv * 5, ang - 1.15, ang + 1.15);
      c.stroke();
      c.strokeStyle = '#ffffff';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(ef.x, ef.y - 10, 12 + inv * 4, ang - 0.9, ang + 0.9);
      c.stroke();
      break;
    }

    case 'ataque_arco': {
      const dist = 10 + inv * 68;
      const px = ef.x + ef.dx * dist;
      const py = ef.y - 10 + ef.dy * dist;
      c.globalAlpha = p;
      c.strokeStyle = ef.cor || '#fde68a';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(px - ef.dx * 10, py - ef.dy * 10);
      c.lineTo(px + ef.dx * 4, py + ef.dy * 4);
      c.stroke();
      // Flecha em forma de nota, com duas marcas de rastro.
      c.fillStyle = '#fff7cc';
      for (let i = 1; i <= 2; i++) c.fillRect(px - ef.dx * (7 + i * 7) - 1, py - ef.dy * (7 + i * 7) - 1, 2, 2);
      desenharNota(c, px, py, 3.2, '#fff7cc');
      break;
    }

    case 'ataque_cajado': {
      const dist = 10 + inv * 60;
      const px = ef.x + ef.dx * dist;
      const py = ef.y - 10 + ef.dy * dist;
      c.globalAlpha = p * 0.9;
      c.fillStyle = ef.cor || '#c084fc';
      c.fillRect(px - 4, py - 4, 8, 8);
      c.fillStyle = '#ffffff';
      c.fillRect(px - 2, py - 2, 4, 4);
      c.strokeStyle = ef.cor;
      c.lineWidth = 1.5;
      c.beginPath(); c.arc(px, py, 6 + inv * 3, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#f5d0fe';
      for (let i = 1; i <= 2; i++) c.fillRect(px - ef.dx * i * 8, py - ef.dy * i * 8, 2, 2);
      break;
    }

    case 'ataque_martelo':
    case 'impacto_bumbo': {
      const cx = ef.x + ef.dx * 18;
      const cy = ef.y - 6 + ef.dy * 18;
      const r = 8 + inv * (ef.tipo === 'impacto_bumbo' ? 28 : 18);
      c.globalAlpha = p * 0.35;
      c.fillStyle = ef.cor;
      c.beginPath();
      c.arc(cx, cy, r, 0, 6.28);
      c.fill();
      c.globalAlpha = p;
      c.strokeStyle = '#ffedd5';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(cx, cy, r, 0, 6.28);
      c.stroke();
      c.strokeStyle = ef.cor;
      c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(cx, cy + 4, r * 1.25, r * 0.4, 0, 0, 6.28); c.stroke();
      break;
    }

    case 'corte_staccato':
    case 'golpe_fortissimo':
    case 'batida_sismica': {
      const r = 14 + inv * (ef.tipo === 'corte_staccato' ? 38 : 48);
      c.globalAlpha = p * 0.4;
      c.fillStyle = ef.cor;
      c.beginPath();
      c.moveTo(ef.x, ef.y - 8);
      c.arc(ef.x, ef.y - 8, r, ang - 1.0, ang + 1.0);
      c.closePath();
      c.fill();
      c.globalAlpha = p * 0.95;
      c.strokeStyle = '#ffffff';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, ang - 1.0, ang + 1.0);
      c.stroke();
      break;
    }

    case 'laminas_oitava':
    case 'falsete_astral':
    case 'terremoto_compasso': {
      const r = 14 + inv * (ef.tipo === 'terremoto_compasso' ? 68 : 54);
      c.globalAlpha = p * 0.32;
      c.fillStyle = ef.cor;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.fill();
      c.globalAlpha = p;
      c.strokeStyle = ef.cor;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.stroke();
      c.strokeStyle = '#ffffff';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r * 0.72, 0, 6.28);
      c.stroke();
      break;
    }

    case 'escudo_fermata':
    case 'canto_curativo':
    case 'ritmo_ferro': {
      const r = 12 + inv * 40;
      c.globalAlpha = p * 0.28;
      c.fillStyle = '#4ade80';
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.fill();
      c.globalAlpha = p;
      c.strokeStyle = '#bbf7d0';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(ef.x, ef.y - 8, r, 0, 6.28);
      c.stroke();
      break;
    }

    case 'disparo_crescendo': {
      const len = 135;
      const x1 = ef.x + ef.dx * 8;
      const y1 = ef.y - 10 + ef.dy * 8;
      const x2 = x1 + ef.dx * len;
      const y2 = y1 + ef.dy * len;
      c.globalAlpha = p * 0.9;
      c.strokeStyle = ef.cor;
      c.lineWidth = 9 * p + 2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      c.strokeStyle = '#fef08a';
      c.lineWidth = 3 * p + 1;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      break;
    }

    case 'tempestade_clave':
    case 'coro_celestial': {
      const dist = 10 + inv * 56;
      c.globalAlpha = p;
      c.fillStyle = ef.cor;
      for (let i = 0; i < 8; i++) {
        const a = i * (Math.PI / 4) + inv * 0.6;
        c.fillRect(ef.x + Math.cos(a) * dist - 3, ef.y - 10 + Math.sin(a) * dist - 3, 6, 6);
      }
      break;
    }

    case 'flecha_harmonica':
    case 'chuva_notas':
    case 'orbe_melodia': {
      const dist = 10 + inv * 62;
      const spreads = ef.tipo === 'chuva_notas' ? [-0.36, -0.18, 0, 0.18, 0.36] : ef.tipo === 'orbe_melodia' ? [-0.25, 0, 0.25] : [0];
      c.globalAlpha = p;
      c.fillStyle = ef.cor;
      spreads.forEach(sp => {
        const a = ang + sp;
        c.fillRect(ef.x + Math.cos(a) * dist - 3, ef.y - 10 + Math.sin(a) * dist - 3, 6, 6);
      });
      break;
    }

    case 'armadilha_acorde':
    case 'eco_arcano':
    case 'solo_trovao': {
      const r = 34 + Math.sin(inv * 16) * 5;
      c.globalAlpha = p * 0.32;
      c.fillStyle = ef.cor;
      c.beginPath();
      c.arc(ef.x, ef.y - 6, r, 0, 6.28);
      c.fill();
      c.globalAlpha = p * 0.9;
      c.strokeStyle = '#ffffff';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(ef.x, ef.y - 6, r, 0, 6.28);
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
  // Acabamento compartilhado: pequenas notas e faíscas seguem a direção da
  // skill. A contagem é limitada para preservar celulares Android fracos.
  if (ef.tipo !== 'dash' && p > 0.03) {
    const qtd = quantidadeParticulas();
    const frente = ef.tipo.startsWith('ataque') || ef.tipo === 'nota' || ef.tipo.includes('flecha') || ef.tipo.includes('orbe');
    const centroX = ef.x + (frente ? ef.dx * (12 + inv * 38) : 0);
    const centroY = ef.y - 9 + (frente ? ef.dy * (12 + inv * 38) : 0);
    c.globalAlpha = Math.min(0.9, p * 1.3);
    for (let i = 0; i < qtd; i++) {
      const fase = i * 2.399 + inv * 5;
      const raio = 7 + inv * (8 + (i % 3) * 4);
      const sx = centroX + Math.cos(fase) * raio;
      const sy = centroY + Math.sin(fase) * raio * 0.7 - inv * 5;
      if (i === 0 || (modoBonito && i === 3)) desenharNota(c, sx, sy, 1.7, '#ffffff');
      else { c.fillStyle = i % 2 ? ef.cor : '#fff7cc'; c.fillRect(sx, sy, 2, 2); }
    }
    if (!frente && inv < 0.34) {
      // Anel inicial indica com clareza a área antes do impacto maior.
      c.globalAlpha = (0.34 - inv) * 1.5;
      c.strokeStyle = ef.cor;
      c.lineWidth = 1.4;
      c.beginPath(); c.arc(ef.x, ef.y - 8, 8 + inv * 19, 0, 6.28); c.stroke();
    }
  }
  c.restore();
}
