// Sistema de Bosses musicais nos Picos do Eco (Land Nv 15+) + desenho leve em canvas.

import { bolha } from './desenho';
import { ARENA_BOSS_LAND } from './lands';

export type BossAtaque = 'idle' | 'circulo' | 'ondas' | 'invocar';

export type BossDef = {
  id: string;
  nome: string;
  titulo: string;
  icone: string;
  cor: string;
  corClaro: string;
  corEscura: string;
  corDetalhe: string;
  hpBase: number;
  hpPorJogador: number;
  danoBase: number;
  velocidade: number;
};

export const BOSSES_LISTA: BossDef[] = [
  {
    id: 'maestro_caos',
    nome: 'Maestro do Caos',
    titulo: 'Regente da Dissonância',
    icone: '👑',
    cor: '#9333ea',
    corClaro: '#f472b6',
    corEscura: '#4c1d95',
    corDetalhe: '#facc15',
    hpBase: 1800,
    hpPorJogador: 900,
    danoBase: 28,
    velocidade: 34,
  },
  {
    id: 'sinfonia_fantasma',
    nome: 'Sinfonia Fantasma',
    titulo: 'Espectro das Ruínas',
    icone: '👻',
    cor: '#0891b2',
    corClaro: '#a5f3fc',
    corEscura: '#164e63',
    corDetalhe: '#38bdf8',
    hpBase: 1650,
    hpPorJogador: 850,
    danoBase: 26,
    velocidade: 40,
  },
  {
    id: 'tita_percussao',
    nome: 'Titã da Percussão',
    titulo: 'Colosso do Ritmo',
    icone: '🥁',
    cor: '#ea580c',
    corClaro: '#fdba74',
    corEscura: '#7c2d12',
    corDetalhe: '#fde047',
    hpBase: 2100,
    hpPorJogador: 950,
    danoBase: 32,
    velocidade: 28,
  },
];

export const BOSS_RESPAWN_SEG = 180; // 3 minutos
export const RAIO_AREA_BOSS = 210;
export const BOSS_RAIO_HIT = 26;

export type AvisoCirculoBoss = {
  x: number;
  y: number;
  raio: number;
  t: number;
  duracao: number;
  dano: number;
  explodiu: boolean;
  cor: string;
};

export type NotaBoss = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  dano: number;
  cor: string;
};

export type BossEstado = {
  bossIdx: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  hp: number;
  hpMax: number;
  escalaJogadores: number;
  fase: 1 | 2;
  ataque: BossAtaque;
  ataqueSeq: number;
  ataqueTimer: number;
  cdAtaque: number;
  ondaExtraFeita: boolean;
  hit: number;
  morto: boolean;
  respawn: number;
  anim: number;
  participantes: Set<string>;
  ultimoSync: number;
  ultimoSeqExecutado: number;
  avisos: AvisoCirculoBoss[];
  notas: NotaBoss[];
};

export type BossHudEstado = {
  visivel: boolean;
  vivo: boolean;
  nome: string;
  icone: string;
  cor: string;
  hp: number;
  hpMax: number;
  fase: 1 | 2;
  ataque: BossAtaque;
  jogadoresPerto: number;
  respawn: number;
  souDono: boolean;
};

export type PayloadBossSync = {
  hp: number;
  hpMax: number;
  x: number;
  y: number;
  ataque: BossAtaque;
  fase: 1 | 2;
  bossIdx: number;
  morto: boolean;
  respawn: number;
  escalaJogadores: number;
  ataqueSeq: number;
  alvos?: [number, number][];
  dono: string;
};

export function obterBossDef(idx: number): BossDef {
  const n = BOSSES_LISTA.length;
  return BOSSES_LISTA[((idx % n) + n) % n];
}

export function calcularHpMaxBoss(bossIdx: number, jogadoresPerto: number): number {
  const def = obterBossDef(bossIdx);
  const extras = Math.max(0, Math.min(12, Math.floor(jogadoresPerto) - 1));
  return def.hpBase + extras * def.hpPorJogador;
}

export function criarEstadoBoss(bossIdx = 0): BossEstado {
  const hpMax = calcularHpMaxBoss(bossIdx, 1);
  return {
    bossIdx,
    x: ARENA_BOSS_LAND.x,
    y: ARENA_BOSS_LAND.y,
    tx: ARENA_BOSS_LAND.x,
    ty: ARENA_BOSS_LAND.y,
    hp: hpMax,
    hpMax,
    escalaJogadores: 1,
    fase: 1,
    ataque: 'idle',
    ataqueSeq: 0,
    ataqueTimer: 0,
    cdAtaque: 2.2,
    ondaExtraFeita: false,
    hit: 0,
    morto: false,
    respawn: 0,
    anim: 0,
    participantes: new Set<string>(),
    ultimoSync: 0,
    ultimoSeqExecutado: 0,
    avisos: [],
    notas: [],
  };
}

export function renascerBoss(b: BossEstado, proximoIdx: number, jogadoresPerto = 1): void {
  const escala = Math.max(1, jogadoresPerto);
  const hpMax = calcularHpMaxBoss(proximoIdx, escala);
  b.bossIdx = proximoIdx % BOSSES_LISTA.length;
  b.x = ARENA_BOSS_LAND.x;
  b.y = ARENA_BOSS_LAND.y;
  b.tx = ARENA_BOSS_LAND.x;
  b.ty = ARENA_BOSS_LAND.y;
  b.hp = hpMax;
  b.hpMax = hpMax;
  b.escalaJogadores = escala;
  b.fase = 1;
  b.ataque = 'idle';
  b.ataqueTimer = 0;
  b.cdAtaque = 2.0;
  b.ondaExtraFeita = false;
  b.hit = 0;
  b.morto = false;
  b.respawn = 0;
  b.participantes.clear();
  b.avisos.length = 0;
  b.notas.length = 0;
}

export function adicionarAvisosCirculoBoss(b: BossEstado, pontos: [number, number][]): void {
  const def = obterBossDef(b.bossIdx);
  const dano = Math.round(def.danoBase * (b.fase === 2 ? 1.25 : 1));
  const raio = b.fase === 2 ? 36 : 31;
  const duracao = b.fase === 2 ? 1.05 : 1.2;
  pontos.forEach(([px, py]) => {
    b.avisos.push({
      x: px,
      y: py,
      raio,
      t: 0,
      duracao,
      dano,
      explodiu: false,
      cor: def.corClaro,
    });
  });
}

export function dispararOndaNotasBoss(b: BossEstado, angOffset = 0): void {
  const def = obterBossDef(b.bossIdx);
  const qtd = b.fase === 2 ? 12 : 8;
  const vel = b.fase === 2 ? 128 : 108;
  const dano = Math.round(def.danoBase * (b.fase === 2 ? 0.95 : 0.8));
  for (let i = 0; i < qtd; i++) {
    const a = angOffset + (i * Math.PI * 2) / qtd;
    b.notas.push({
      x: b.x,
      y: b.y - 12,
      vx: Math.cos(a) * vel,
      vy: Math.sin(a) * vel,
      vida: 2.3,
      dano,
      cor: i % 2 === 0 ? def.corClaro : def.corDetalhe,
    });
  }
}

export function formatarTempoRespawn(seg: number): string {
  const s = Math.max(0, Math.ceil(seg));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export function desenharAvisosBoss(c: CanvasRenderingContext2D, b: BossEstado, agora: number): void {
  b.avisos.forEach(av => {
    const p = Math.max(0, Math.min(1, av.t / Math.max(0.05, av.duracao)));
    c.save();
    // Área avisada
    c.fillStyle = av.explodiu ? 'rgba(255,255,255,0.45)' : 'rgba(239,68,68,0.18)';
    c.beginPath();
    c.arc(av.x, av.y, av.raio, 0, Math.PI * 2);
    c.fill();

    // Preenchimento interno crescendo até explodir
    if (!av.explodiu) {
      c.fillStyle = `rgba(244,63,94,${(0.18 + p * 0.34).toFixed(2)})`;
      c.beginPath();
      c.arc(av.x, av.y, av.raio * p, 0, Math.PI * 2);
      c.fill();
    }

    // Borda bem visível
    const pulso = Math.sin(agora / 70) > 0;
    c.strokeStyle = av.explodiu ? '#fef08a' : pulso ? '#ef4444' : '#fca5a5';
    c.lineWidth = av.explodiu ? 3 : 2;
    c.beginPath();
    c.arc(av.x, av.y, av.raio, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  });
}

export function desenharNotasBoss(c: CanvasRenderingContext2D, b: BossEstado): void {
  b.notas.forEach(nt => {
    const x = Math.round(nt.x);
    const y = Math.round(nt.y);
    c.fillStyle = '#1d120d';
    c.fillRect(x - 5, y - 3, 7, 6);
    c.fillRect(x, y - 10, 3, 10);
    c.fillRect(x + 2, y - 10, 4, 4);
    c.fillStyle = nt.cor;
    c.fillRect(x - 4, y - 2, 5, 4);
    c.fillRect(x + 1, y - 9, 1, 8);
    c.fillRect(x + 2, y - 9, 3, 2);
    c.fillStyle = '#ffffff';
    c.fillRect(x - 3, y - 1, 2, 1);
  });
}

export function desenharPedestalRespawnBoss(c: CanvasRenderingContext2D, b: BossEstado, agora: number): void {
  if (!b.morto) return;
  const cx = Math.round(ARENA_BOSS_LAND.x);
  const cy = Math.round(ARENA_BOSS_LAND.y);
  const pulso = 0.25 + Math.sin(agora / 350) * 0.1;
  c.save();
  c.strokeStyle = `rgba(192,132,252,${pulso.toFixed(2)})`;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(cx, cy, 24, 0, Math.PI * 2);
  c.stroke();
  c.font = 'bold 7px sans-serif';
  c.textAlign = 'center';
  const def = obterBossDef(b.bossIdx);
  const txt = `⏳ ${def.nome}: ${formatarTempoRespawn(b.respawn)}`;
  const tw = c.measureText(txt).width + 10;
  c.fillStyle = 'rgba(20,14,32,0.88)';
  c.fillRect(cx - tw / 2, cy - 12, tw, 12);
  c.fillStyle = '#d8b4fe';
  c.fillText(txt, cx, cy - 3);
  c.restore();
}

export function desenharBoss(c: CanvasRenderingContext2D, b: BossEstado, agora: number): void {
  if (b.morto) return;
  const def = obterBossDef(b.bossIdx);
  const flutua = Math.sin(agora / 220) * 3;
  const x = Math.round(b.x);
  const y = Math.round(b.y);
  const bx = x;
  const by = Math.round(y - 24 + flutua);
  const flash = b.hit > 0;
  const furia = b.fase === 2;

  // Sombra grande no chão
  c.fillStyle = 'rgba(0,0,0,0.38)';
  c.fillRect(x - 16, y - 3, 32, 6);

  // Aura de fase 2 ou de cast de ataque
  if (furia || b.ataque !== 'idle') {
    c.save();
    c.strokeStyle = furia ? 'rgba(239,68,68,0.65)' : 'rgba(250,204,21,0.65)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y - 4, 20 + Math.sin(agora / 110) * 3, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  const corCorpo = flash ? '#ffffff' : def.cor;
  const corEsc = flash ? '#f8fafc' : def.corEscura;
  const corCl = flash ? '#ffffff' : def.corClaro;
  const corDet = flash ? '#ffffff' : def.corDetalhe;
  const CONT = '#140c18';

  if (def.id === 'tita_percussao') {
    // Corpo tambor gigante
    c.fillStyle = CONT; c.fillRect(bx - 16, by - 10, 32, 28);
    c.fillStyle = corCorpo; c.fillRect(bx - 15, by - 9, 30, 26);
    c.fillStyle = corEsc; c.fillRect(bx - 15, by + 10, 30, 7);
    // Aros dourados de tambor
    c.fillStyle = corDet; c.fillRect(bx - 16, by - 8, 32, 3); c.fillRect(bx - 16, by + 14, 32, 3);
    // Braços com baquetas
    const br = Math.sin(agora / 160) * 3;
    c.fillStyle = CONT; c.fillRect(bx - 22, by - 4 + br, 7, 14); c.fillRect(bx + 15, by - 4 - br, 7, 14);
    c.fillStyle = corCl; c.fillRect(bx - 21, by - 3 + br, 5, 12); c.fillRect(bx + 16, by - 3 - br, 5, 12);
    // Olhos incandescentes
    c.fillStyle = CONT; c.fillRect(bx - 10, by - 1, 7, 6); c.fillRect(bx + 3, by - 1, 7, 6);
    c.fillStyle = furia ? '#ef4444' : '#fef08a';
    c.fillRect(bx - 9, by, 5, 4); c.fillRect(bx + 4, by, 5, 4);
  } else if (def.id === 'sinfonia_fantasma') {
    // Corpo espectral
    bolha(c, bx, by + 2, 16, CONT);
    bolha(c, bx, by + 2, 14, corCorpo);
    c.fillStyle = corEsc; c.fillRect(bx - 12, by + 10, 24, 9);
    // Cauda fantasma ondulada
    for (let i = -2; i <= 2; i++) {
      const oy = Math.sin(agora / 180 + i) * 2;
      c.fillStyle = corCl;
      c.fillRect(bx + i * 5 - 2, by + 17 + oy, 4, 5);
    }
    // Olhos luminosos
    c.fillStyle = '#ffffff'; c.fillRect(bx - 8, by - 2, 5, 6); c.fillRect(bx + 3, by - 2, 5, 6);
    c.fillStyle = furia ? '#f43f5e' : '#0f172a';
    c.fillRect(bx - 6, by, 2, 3); c.fillRect(bx + 5, by, 2, 3);
    // Clave flutuante no topo
    c.fillStyle = corDet;
    c.fillRect(bx - 1, by - 22, 3, 10);
    c.fillRect(bx - 4, by - 14, 5, 4);
    c.fillRect(bx + 1, by - 22, 4, 3);
  } else {
    // Maestro do Caos (regente sombrio com capa, coroa e batuta)
    // Capa larga
    c.fillStyle = CONT; c.fillRect(bx - 15, by - 2, 30, 24);
    c.fillStyle = corEsc; c.fillRect(bx - 14, by - 1, 28, 22);
    c.fillStyle = corCorpo; c.fillRect(bx - 10, by - 1, 20, 20);
    c.fillStyle = corCl; c.fillRect(bx - 2, by, 4, 18); // faixa central
    // Ombreiras douradas
    c.fillStyle = corDet; c.fillRect(bx - 15, by - 2, 6, 4); c.fillRect(bx + 9, by - 2, 6, 4);
    // Cabeça sombria
    c.fillStyle = CONT; c.fillRect(bx - 9, by - 15, 18, 14);
    c.fillStyle = '#1e132b'; c.fillRect(bx - 8, by - 14, 16, 12);
    // Olhos brilhantes
    c.fillStyle = furia ? '#ef4444' : '#facc15';
    c.fillRect(bx - 6, by - 9, 4, 3); c.fillRect(bx + 2, by - 9, 4, 3);
    c.fillStyle = '#ffffff';
    c.fillRect(bx - 5, by - 9, 1, 1); c.fillRect(bx + 3, by - 9, 1, 1);
    // Coroa de 3 pontas
    c.fillStyle = CONT; c.fillRect(bx - 9, by - 22, 18, 8);
    c.fillStyle = corDet;
    c.fillRect(bx - 8, by - 18, 16, 4);
    c.fillRect(bx - 8, by - 21, 3, 4);
    c.fillRect(bx - 1.5, by - 23, 3, 6);
    c.fillRect(bx + 5, by - 21, 3, 4);
    // Batuta relampejante na mão direita
    const angBat = b.ataque !== 'idle' ? Math.sin(agora / 60) * 6 : Math.sin(agora / 220) * 2;
    c.fillStyle = '#ffffff';
    c.fillRect(bx + 13, by - 12 + angBat, 2, 14);
    c.fillStyle = furia ? '#ef4444' : '#facc15';
    c.fillRect(bx + 12, by - 14 + angBat, 4, 4);
  }

  // Etiqueta com nome e alerta de ataque
  c.font = 'bold 7px sans-serif';
  c.textAlign = 'center';
  const rotulo = b.ataque === 'circulo'
    ? '⚠️ DESVIE!'
    : b.ataque === 'ondas'
      ? '🎵 ONDAS!'
      : b.ataque === 'invocar'
        ? '👾 DESAFINADOS!'
        : `${def.icone} ${def.nome}`;
  const tw = c.measureText(rotulo).width + 10;
  c.fillStyle = furia ? 'rgba(127,29,29,0.92)' : 'rgba(30,16,48,0.9)';
  c.fillRect(x - tw / 2, by - 34, tw, 10);
  c.fillStyle = furia ? '#fca5a5' : '#fde047';
  c.fillText(rotulo, x, by - 26);
}
