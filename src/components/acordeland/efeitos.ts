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
  corte_staccato: 0.39,
  laminas_oitava: 0.55,
  escudo_fermata: 0.68,
  golpe_fortissimo: 0.49,
  tempestade_clave: 0.62,
  flecha_harmonica: 0.39,
  chuva_notas: 0.42,
  armadilha_acorde: 0.78,
  disparo_crescendo: 0.47,
  orbe_melodia: 0.42,
  canto_curativo: 0.72,
  eco_arcano: 0.78,
  falsete_astral: 0.59,
  coro_celestial: 0.68,
  impacto_bumbo: 0.36,
  batida_sismica: 0.49,
  ritmo_ferro: 0.68,
  solo_trovao: 0.78,
  terremoto_compasso: 0.75,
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

// ---------- ajudantes de efeitos (leves: só retângulos, arcos e linhas) ----------
const ease = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
function brilhoChao(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string, a: number) {
  if (a <= 0.01) return;
  c.globalAlpha = Math.min(1, a) * 0.6; c.fillStyle = cor;
  c.beginPath(); c.ellipse(x, y + 2, r, r * 0.38, 0, 0, 6.28); c.fill();
}
function lamina(c: CanvasRenderingContext2D, x: number, y: number, r: number, ang: number, abertura: number, a: number, cor: string, larg: number) {
  c.globalAlpha = Math.min(1, a); c.strokeStyle = cor; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    c.lineWidth = Math.max(1, larg - i * 1.3);
    c.beginPath(); c.arc(x, y, r - i * 2.5, ang - abertura * (1 - i * 0.18), ang + abertura * (1 - i * 0.18)); c.stroke();
  }
}
function poligono(c: CanvasRenderingContext2D, x: number, y: number, r: number, lados: number, rot: number) {
  c.beginPath();
  for (let i = 0; i <= lados; i++) { const a = rot + (i / lados) * 6.283 - 1.5708; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (i) c.lineTo(px, py); else c.moveTo(px, py); }
  c.closePath();
}
function losango(c: CanvasRenderingContext2D, x: number, y: number, comp: number, larg: number, rot: number, cor: string, borda: string, a: number) {
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = Math.min(1, a);
  c.fillStyle = borda; c.beginPath(); c.moveTo(0, -comp - 1); c.lineTo(larg + 1, 0); c.lineTo(0, comp + 1); c.lineTo(-larg - 1, 0); c.closePath(); c.fill();
  c.fillStyle = cor; c.beginPath(); c.moveTo(0, -comp); c.lineTo(larg, 0); c.lineTo(0, comp); c.lineTo(-larg, 0); c.closePath(); c.fill();
  c.restore();
}
function estrela4(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string, halo: string, a: number) {
  c.globalAlpha = Math.min(1, a) * 0.45; c.fillStyle = halo; c.beginPath(); c.arc(x, y, r * 0.9, 0, 6.28); c.fill();
  c.globalAlpha = Math.min(1, a); c.fillStyle = cor;
  c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.22, y - r * 0.22); c.lineTo(x + r, y); c.lineTo(x + r * 0.22, y + r * 0.22);
  c.lineTo(x, y + r); c.lineTo(x - r * 0.22, y + r * 0.22); c.lineTo(x - r, y); c.lineTo(x - r * 0.22, y - r * 0.22); c.closePath(); c.fill();
}
// número pseudo-aleatório estável (sem guardar estado por efeito)
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function relampago(c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, semente: number, cor: string, halo: string, a: number) {
  const pts: [number, number][] = [[x1, y1]];
  const passos = 6;
  for (let i = 1; i < passos; i++) { const t = i / passos; pts.push([x1 + (x2 - x1) * t + (rnd(semente * 7 + i) - 0.5) * 14, y1 + (y2 - y1) * t]); }
  pts.push([x2, y2]);
  c.lineJoin = 'round'; c.lineCap = 'round';
  for (const [larg, cr, al] of [[6, halo, 0.45], [2.2, cor, 1]] as [number, string, number][]) {
    c.globalAlpha = Math.min(1, a) * al; c.strokeStyle = cr; c.lineWidth = larg;
    c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke();
  }
}
function rachaduras(c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string, a: number, semente: number) {
  c.globalAlpha = Math.min(1, a) * 0.85; c.strokeStyle = '#1b1310'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const ang = i * 1.256 + rnd(semente + i) * 0.6;
    c.beginPath(); c.moveTo(x, y);
    c.lineTo(x + Math.cos(ang) * r * 0.5, y + Math.sin(ang) * r * 0.25 + 1);
    c.lineTo(x + Math.cos(ang + 0.25) * r, y + Math.sin(ang + 0.25) * r * 0.45);
    c.stroke();
  }
  c.globalAlpha = Math.min(1, a) * 0.6; c.strokeStyle = cor; c.lineWidth = 1;
  for (let i = 0; i < 5; i++) { const ang = i * 1.256 + rnd(semente + i) * 0.6; c.beginPath(); c.moveTo(x, y - 1); c.lineTo(x + Math.cos(ang) * r * 0.5, y + Math.sin(ang) * r * 0.25); c.stroke(); }
}
function faiscas(c: CanvasRenderingContext2D, ef: EfeitoVisual, a: number, inv: number, n: number, alcance: number, ang: number, abertura: number) {
  const qtd = modoBonito ? n : Math.ceil(n / 2);
  for (let i = 0; i < qtd; i++) {
    const aa = ang + (rnd(ef.x + i * 3.1) - 0.5) * 2 * abertura;
    const d = 8 + ease(inv) * alcance * (0.6 + rnd(ef.y + i) * 0.6);
    const px = ef.x + Math.cos(aa) * d, py = ef.y - 8 + Math.sin(aa) * d;
    c.globalAlpha = Math.min(1, a); c.fillStyle = i % 3 === 0 ? '#ffffff' : ef.cor;
    c.fillRect(px - 1.5, py - 1.5, 3, 3);
  }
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
      // Cortes em leque: 3 lâminas de luz que abrem em sequência + rastro de velocidade
      const forte = ef.tipo !== 'corte_staccato';
      const alcance = forte ? 58 : 46;
      const r = 12 + ease(inv) * alcance;
      brilhoChao(c, ef.x + ef.dx * r * 0.5, ef.y + ef.dy * r * 0.5, r * 0.9, ef.cor, p * 0.35);
      c.globalAlpha = p * 0.32;
      c.fillStyle = ef.cor;
      c.beginPath(); c.moveTo(ef.x, ef.y - 8); c.arc(ef.x, ef.y - 8, r, ang - 1.05, ang + 1.05); c.closePath(); c.fill();
      for (let k = 0; k < 3; k++) {
        const atraso = k * 0.12;
        const q = Math.max(0, Math.min(1, (inv - atraso) / 0.6));
        if (q <= 0) continue;
        const rr = 10 + ease(q) * alcance * (1 - k * 0.12);
        lamina(c, ef.x, ef.y - 8, rr, ang + (k - 1) * 0.18, 0.95 - k * 0.12, p, k === 0 ? '#ffffff' : ef.cor, forte ? 5 - k : 4 - k);
      }
      faiscas(c, ef, p, inv, forte ? 10 : 7, alcance, ang, 1.0);
      if (forte && inv > 0.35) rachaduras(c, ef.x + ef.dx * 26, ef.y + ef.dy * 26, 30 * ease(inv), ef.cor, p, ef.x);
      break;
    }

    case 'laminas_oitava':
    case 'falsete_astral':
    case 'terremoto_compasso': {
      // Anel que expande com lâminas/estrelas girando em volta
      const max = ef.tipo === 'terremoto_compasso' ? 74 : 60;
      const r = 14 + ease(inv) * max;
      brilhoChao(c, ef.x, ef.y, r, ef.cor, p * 0.4);
      c.globalAlpha = p * 0.18; c.fillStyle = ef.cor;
      c.beginPath(); c.arc(ef.x, ef.y - 8, r, 0, 6.28); c.fill();
      c.globalAlpha = p; c.strokeStyle = ef.cor; c.lineWidth = 4;
      c.beginPath(); c.arc(ef.x, ef.y - 8, r, 0, 6.28); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(ef.x, ef.y - 8, r * 0.78, 0, 6.28); c.stroke();
      const n = modoBonito ? 10 : 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.28 + inv * 5;
        const bx = ef.x + Math.cos(a) * r * 0.9, by = ef.y - 8 + Math.sin(a) * r * 0.9;
        if (ef.tipo === 'laminas_oitava') losango(c, bx, by, 7, 3, a + 1.57, '#e0f2fe', ef.cor, p);
        else if (ef.tipo === 'falsete_astral') estrela4(c, bx, by, 5 + Math.sin(inv * 20 + i) * 1.5, '#ffffff', ef.cor, p);
        else { c.globalAlpha = p; c.fillStyle = i % 2 ? '#fde68a' : '#a16207'; c.fillRect(bx - 3, by - 2, 6, 4); }
      }
      if (ef.tipo === 'terremoto_compasso') rachaduras(c, ef.x, ef.y, r * 0.95, ef.cor, p, ef.y);
      break;
    }

    case 'escudo_fermata':
    case 'canto_curativo':
    case 'ritmo_ferro': {
      // Bolha protetora hexagonal pulsando + sinais subindo (cura) ou faixas (escudo)
      const r = 16 + ease(Math.min(1, inv * 2.2)) * 22 + Math.sin(inv * 18) * 1.5;
      const cor = ef.cor;
      brilhoChao(c, ef.x, ef.y, r * 1.2, cor, p * 0.45);
      c.globalAlpha = p * 0.22; c.fillStyle = cor;
      poligono(c, ef.x, ef.y - 10, r, 6, inv * 0.8); c.fill();
      c.globalAlpha = p; c.strokeStyle = '#ffffff'; c.lineWidth = 2.5;
      poligono(c, ef.x, ef.y - 10, r, 6, inv * 0.8); c.stroke();
      c.strokeStyle = cor; c.lineWidth = 1.5;
      poligono(c, ef.x, ef.y - 10, r * 0.72, 6, -inv * 0.8); c.stroke();
      const n = modoBonito ? 7 : 4;
      for (let i = 0; i < n; i++) {
        const fase = (inv * 1.4 + i / n) % 1;
        const sx = ef.x + Math.sin(i * 2.3) * r * 0.7;
        const sy = ef.y - 4 - fase * 34;
        c.globalAlpha = p * (1 - fase);
        if (ef.tipo === 'canto_curativo') { c.fillStyle = '#bbf7d0'; c.fillRect(sx - 1, sy - 4, 2, 8); c.fillRect(sx - 4, sy - 1, 8, 2); }
        else if (ef.tipo === 'escudo_fermata') desenharNota(c, sx, sy, 2, '#ecfeff');
        else { c.fillStyle = '#d9f99d'; c.fillRect(sx - 3, sy - 1, 6, 2); }
      }
      break;
    }

    case 'disparo_crescendo': {
      // Raio de energia: brilho largo + núcleo + anéis correndo + clarão na ponta
      const len = 135;
      const x1 = ef.x + ef.dx * 8, y1 = ef.y - 10 + ef.dy * 8;
      const x2 = x1 + ef.dx * len, y2 = y1 + ef.dy * len;
      c.lineCap = 'round';
      c.globalAlpha = p * 0.35; c.strokeStyle = ef.cor; c.lineWidth = 18 * p + 4;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      c.globalAlpha = p * 0.95; c.lineWidth = 8 * p + 2;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      c.strokeStyle = '#fff7cc'; c.lineWidth = 3 * p + 1;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      const nx = -ef.dy, ny = ef.dx;
      for (let i = 0; i < 4; i++) {
        const t = ((inv * 2.5 + i / 4) % 1);
        const cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t;
        c.globalAlpha = p * (1 - t * 0.5); c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(cx, cy, 3, 9 * p + 3, Math.atan2(ny, nx), 0, 6.28); c.stroke();
      }
      estrela4(c, x2, y2, 9 + Math.sin(inv * 30) * 3, '#ffffff', ef.cor, p);
      estrela4(c, x1, y1, 6, '#ffffff', ef.cor, p);
      break;
    }

    case 'tempestade_clave':
    case 'coro_celestial': {
      // Tempestade: raios caindo em volta. Coro: colunas de luz descendo do céu.
      const dist = 14 + ease(inv) * 52;
      brilhoChao(c, ef.x, ef.y, dist + 10, ef.cor, p * 0.4);
      const n = modoBonito ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const a = i * (6.28 / n) + inv * 0.8;
        const bx = ef.x + Math.cos(a) * dist, by = ef.y - 4 + Math.sin(a) * dist * 0.75;
        const vis = Math.sin((inv * 3 + i * 0.37) * Math.PI);
        if (vis <= 0) continue;
        if (ef.tipo === 'tempestade_clave') relampago(c, bx, by - 70, bx, by, i + Math.floor(inv * 8), '#fef9c3', ef.cor, p * vis);
        else {
          c.globalAlpha = p * vis * 0.5; c.fillStyle = ef.cor; c.fillRect(bx - 4, by - 70, 8, 70);
          c.globalAlpha = p * vis; c.fillStyle = '#ffffff'; c.fillRect(bx - 1.5, by - 70, 3, 70);
        }
        c.globalAlpha = p * vis; c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(bx, by, 7, 3, 0, 0, 6.28); c.stroke();
      }
      break;
    }

    case 'flecha_harmonica':
    case 'chuva_notas':
    case 'orbe_melodia': {
      // Projéteis viram notas brilhantes com rastro
      const dist = 10 + ease(inv) * 66;
      const spreads = ef.tipo === 'chuva_notas' ? [-0.36, -0.18, 0, 0.18, 0.36] : ef.tipo === 'orbe_melodia' ? [-0.25, 0, 0.25] : [0];
      spreads.forEach((sp, k) => {
        const a = ang + sp;
        const px = ef.x + Math.cos(a) * dist, py = ef.y - 10 + Math.sin(a) * dist + Math.sin(inv * 14 + k) * 2;
        for (let t = 1; t <= 4; t++) {
          c.globalAlpha = p * (0.5 - t * 0.1); c.fillStyle = ef.cor;
          c.fillRect(px - Math.cos(a) * t * 6 - 2, py - Math.sin(a) * t * 6 - 2, 4, 4);
        }
        if (ef.tipo === 'orbe_melodia') {
          c.globalAlpha = p * 0.4; c.fillStyle = ef.cor; c.beginPath(); c.arc(px, py, 8, 0, 6.28); c.fill();
          c.globalAlpha = p; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px, py, 3.5, 0, 6.28); c.fill();
        } else if (ef.tipo === 'flecha_harmonica') {
          c.globalAlpha = p; c.strokeStyle = '#fff7cc'; c.lineWidth = 3; c.lineCap = 'round';
          c.beginPath(); c.moveTo(px - Math.cos(a) * 16, py - Math.sin(a) * 16); c.lineTo(px, py); c.stroke();
          estrela4(c, px, py, 6, '#ffffff', ef.cor, p);
        } else {
          c.globalAlpha = p; desenharNota(c, px, py, 3, '#ffffff');
          c.globalAlpha = p * 0.8; desenharNota(c, px + 0.5, py + 0.5, 2.2, ef.cor);
        }
      });
      break;
    }

    case 'armadilha_acorde':
    case 'eco_arcano':
    case 'solo_trovao': {
      // Círculo rúnico girando no chão; trovão cai no centro
      const r = 30 + Math.sin(inv * 16) * 3;
      brilhoChao(c, ef.x, ef.y, r * 1.1, ef.cor, p * 0.5);
      c.save();
      c.translate(ef.x, ef.y - 4); c.scale(1, 0.62);
      c.globalAlpha = p * 0.25; c.fillStyle = ef.cor; c.beginPath(); c.arc(0, 0, r, 0, 6.28); c.fill();
      c.globalAlpha = p; c.strokeStyle = '#ffffff'; c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, r, 0, 6.28); c.stroke();
      c.strokeStyle = ef.cor; c.lineWidth = 1.5;
      c.beginPath(); c.arc(0, 0, r * 0.7, 0, 6.28); c.stroke();
      c.rotate(inv * 4);
      poligono(c, 0, 0, r * 0.7, 3, 0); c.stroke();
      poligono(c, 0, 0, r * 0.7, 3, Math.PI); c.stroke();
      for (let i = 0; i < 8; i++) { const a = i * 0.785; c.fillStyle = '#ffffff'; c.fillRect(Math.cos(a) * r * 0.86 - 1.5, Math.sin(a) * r * 0.86 - 1.5, 3, 3); }
      c.restore();
      if (ef.tipo === 'solo_trovao' && Math.floor(inv * 10) % 3 !== 2) relampago(c, ef.x, ef.y - 90, ef.x, ef.y - 6, Math.floor(inv * 12), '#ffffff', ef.cor, p);
      if (ef.tipo === 'eco_arcano') for (let k = 0; k < 2; k++) { const rr = ((inv * 1.8 + k * 0.5) % 1) * r * 1.4; c.globalAlpha = p * (1 - rr / (r * 1.4)); c.strokeStyle = ef.cor; c.lineWidth = 2; c.beginPath(); c.ellipse(ef.x, ef.y - 4, rr, rr * 0.62, 0, 0, 6.28); c.stroke(); }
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
        c.globalAlpha = p * 0.4; c.fillStyle = ef.cor; c.fillRect(px - ef.dx * 8 - 2, py - ef.dy * 8 - 2, 4, 4);
        c.globalAlpha = p; desenharNota(c, px, py, 2.8, '#ffffff'); desenharNota(c, px + 0.6, py + 0.4, 2, ef.cor);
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
