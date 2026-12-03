// Sistema de Bosses musicais por Land (Pântano, Deserto e Picos do Eco) + desenho leve em canvas.
// Mesma lógica online por Land: jogador com menor ID na arena controla e sincroniza; outros enviam dano.

import { armasDaClasse, type ArmaDef, type ClasseId, type Raridade } from './classes';
import { bolha } from './desenho';
import { ARENA_BOSS_LAND, type LandId } from './lands';

export type BossAtaque = 'idle' | 'circulo' | 'ondas' | 'invocar' | 'pocas' | 'silencio' | 'cone';
export type TipoAvisoBoss = 'dano' | 'poca' | 'silencio' | 'eco';

export type BossDef = {
  id: string;
  landId: LandId;
  nome: string;
  titulo: string;
  icone: string;
  cor: string;
  corClaro: string;
  corEscura: string;
  corDetalhe: string;
  nivel: number;
  hpBase: number;
  hpPorJogador: number;
  danoBase: number;
  velocidade: number;
  ataques: BossAtaque[];
  repeteEco?: boolean;
};

export const LANDS_COM_BOSS: LandId[] = ['land_pantano', 'land_deserto', 'land_picos'];

export function ehLandComBoss(id: string): id is LandId {
  return id === 'land_pantano' || id === 'land_deserto' || id === 'land_picos';
}

const BOSS_RAINHA_DESAFINADA: BossDef = {
  id: 'rainha_desafinada',
  landId: 'land_pantano',
  nome: 'Rainha Desafinada',
  titulo: 'Soberana do Pântano',
  icone: '🥀',
  cor: '#7e22ce',
  corClaro: '#a3e635',
  corEscura: '#3b0764',
  corDetalhe: '#d9f99d',
  nivel: 9,
  hpBase: 1200,
  hpPorJogador: 580,
  danoBase: 19,
  velocidade: 34,
  ataques: ['pocas', 'ondas', 'invocar'],
};

const BOSS_GOLEM_SILENCIO: BossDef = {
  id: 'golem_silencio',
  landId: 'land_deserto',
  nome: 'Golem do Silêncio',
  titulo: 'Colosso da Pausa Eterna',
  icone: '🗿',
  cor: '#d97706',
  corClaro: '#fcd34d',
  corEscura: '#78350f',
  corDetalhe: '#ef4444',
  nivel: 14,
  hpBase: 1850,
  hpPorJogador: 880,
  danoBase: 26,
  velocidade: 28,
  ataques: ['silencio', 'circulo', 'ondas', 'invocar'],
};

const BOSS_DRAGAO_ECO: BossDef = {
  id: 'dragao_eco',
  landId: 'land_picos',
  nome: 'Dragão do Eco',
  titulo: 'Guardião dos Picos',
  icone: '🐉',
  cor: '#0284c7',
  corClaro: '#7dd3fc',
  corEscura: '#0c4a6e',
  corDetalhe: '#facc15',
  nivel: 19,
  hpBase: 2500,
  hpPorJogador: 1100,
  danoBase: 32,
  velocidade: 36,
  ataques: ['cone', 'circulo', 'ondas', 'invocar'],
  repeteEco: true,
};

const BOSS_MAESTRO_CAOS: BossDef = {
  id: 'maestro_caos',
  landId: 'land_picos',
  nome: 'Maestro do Caos',
  titulo: 'Regente da Dissonância',
  icone: '👑',
  cor: '#9333ea',
  corClaro: '#f472b6',
  corEscura: '#4c1d95',
  corDetalhe: '#facc15',
  nivel: 18,
  hpBase: 2100,
  hpPorJogador: 950,
  danoBase: 29,
  velocidade: 35,
  ataques: ['circulo', 'ondas', 'invocar'],
};

const BOSS_SINFONIA_FANTASMA: BossDef = {
  id: 'sinfonia_fantasma',
  landId: 'land_picos',
  nome: 'Sinfonia Fantasma',
  titulo: 'Espectro das Ruínas',
  icone: '👻',
  cor: '#0891b2',
  corClaro: '#a5f3fc',
  corEscura: '#164e63',
  corDetalhe: '#38bdf8',
  nivel: 18,
  hpBase: 1950,
  hpPorJogador: 900,
  danoBase: 28,
  velocidade: 40,
  ataques: ['circulo', 'ondas', 'invocar'],
};

const BOSS_TITA_PERCUSSAO: BossDef = {
  id: 'tita_percussao',
  landId: 'land_picos',
  nome: 'Titã da Percussão',
  titulo: 'Colosso do Ritmo',
  icone: '🥁',
  cor: '#ea580c',
  corClaro: '#fdba74',
  corEscura: '#7c2d12',
  corDetalhe: '#fde047',
  nivel: 19,
  hpBase: 2350,
  hpPorJogador: 1000,
  danoBase: 33,
  velocidade: 29,
  ataques: ['circulo', 'ondas', 'invocar'],
};

export const BOSSES_POR_LAND: Record<LandId, BossDef[]> = {
  land_bosque: [],
  land_pantano: [BOSS_RAINHA_DESAFINADA],
  land_deserto: [BOSS_GOLEM_SILENCIO],
  land_picos: [BOSS_DRAGAO_ECO, BOSS_MAESTRO_CAOS, BOSS_SINFONIA_FANTASMA, BOSS_TITA_PERCUSSAO],
};

export const BOSSES_LISTA: BossDef[] = [
  BOSS_DRAGAO_ECO,
  BOSS_MAESTRO_CAOS,
  BOSS_SINFONIA_FANTASMA,
  BOSS_TITA_PERCUSSAO,
  BOSS_RAINHA_DESAFINADA,
  BOSS_GOLEM_SILENCIO,
];

export const BOSS_RESPAWN_SEG = 150; // 2m30s
export const RAIO_AREA_BOSS = 215;
export const BOSS_RAIO_HIT = 29;

export type AvisoCirculoBoss = {
  x: number;
  y: number;
  raio: number;
  t: number;
  duracao: number;
  dano: number;
  explodiu: boolean;
  cor: string;
  tipo: TipoAvisoBoss;
  ehEco?: boolean;
};

export type PocaBoss = {
  x: number;
  y: number;
  raio: number;
  vida: number;
  vidaMax: number;
  tick: number;
  danoTick: number;
  cor: string;
};

export type AvisoConeBoss = {
  ox: number;
  oy: number;
  ang: number;
  alcance: number;
  abertura: number; // metade do ângulo em radianos
  t: number;
  duracao: number;
  dano: number;
  disparou: boolean;
  ehEco?: boolean;
  cor: string;
};

export type EcoPendenteBoss = {
  espera: number;
  tipo: 'cone' | 'circulo' | 'ondas';
  ox: number;
  oy: number;
  ang?: number;
  pontos?: [number, number][];
};

export type NotaBoss = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  dano: number;
  cor: string;
  aplicaLento?: boolean;
};

export type BossEstado = {
  landId: LandId;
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
  pocas: PocaBoss[];
  cones: AvisoConeBoss[];
  ecosPendentes: EcoPendenteBoss[];
  notas: NotaBoss[];
};

export type BossHudEstado = {
  visivel: boolean;
  vivo: boolean;
  nome: string;
  titulo?: string;
  nivel?: number;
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
  landId?: LandId;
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
  angCone?: number;
  dono: string;
};

export function obterBossDef(idx: number): BossDef {
  const n = BOSSES_LISTA.length;
  return BOSSES_LISTA[((idx % n) + n) % n];
}

export function obterBossDefPorLand(landId: LandId, idx: number): BossDef {
  const lista = BOSSES_POR_LAND[landId];
  if (!lista || lista.length === 0) return obterBossDef(idx);
  const n = lista.length;
  return lista[((idx % n) + n) % n];
}

export function calcularHpMaxBoss(bossIdx: number, jogadoresPerto: number, landId: LandId = 'land_picos'): number {
  const def = obterBossDefPorLand(landId, bossIdx);
  const extras = Math.max(0, Math.min(12, Math.floor(jogadoresPerto) - 1));
  return def.hpBase + extras * def.hpPorJogador;
}

export function criarEstadoBoss(bossIdx = 0, landId: LandId = 'land_picos'): BossEstado {
  const hpMax = calcularHpMaxBoss(bossIdx, 1, landId);
  return {
    landId,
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
    pocas: [],
    cones: [],
    ecosPendentes: [],
    notas: [],
  };
}

export function renascerBoss(b: BossEstado, proximoIdx: number, jogadoresPerto = 1): void {
  const lista = BOSSES_POR_LAND[b.landId];
  const tam = Math.max(1, lista.length);
  const idxValido = ((proximoIdx % tam) + tam) % tam;
  const escala = Math.max(1, jogadoresPerto);
  const hpMax = calcularHpMaxBoss(idxValido, escala, b.landId);
  b.bossIdx = idxValido;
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
  b.pocas.length = 0;
  b.cones.length = 0;
  b.ecosPendentes.length = 0;
  b.notas.length = 0;
}

export function limparProjeteisBoss(b: BossEstado): void {
  b.avisos.length = 0;
  b.pocas.length = 0;
  b.cones.length = 0;
  b.ecosPendentes.length = 0;
  b.notas.length = 0;
}

export function adicionarAvisosCirculoBoss(
  b: BossEstado,
  pontos: [number, number][],
  tipo: TipoAvisoBoss = 'dano',
  ehEco = false,
): void {
  const def = obterBossDefPorLand(b.landId, b.bossIdx);
  const multFase = b.fase === 2 ? 1.22 : 1;
  const multTipo = tipo === 'silencio' ? 0.9 : tipo === 'poca' ? 0.78 : ehEco ? 0.85 : 1;
  const dano = Math.round(def.danoBase * multFase * multTipo);
  const raio =
    tipo === 'silencio'
      ? (b.fase === 2 ? 46 : 40)
      : tipo === 'poca'
        ? (b.fase === 2 ? 36 : 31)
        : (b.fase === 2 ? 36 : 31);
  const duracao = ehEco ? 0.9 : b.fase === 2 ? 1.0 : 1.18;
  const cor =
    ehEco
      ? '#38bdf8'
      : tipo === 'poca'
        ? '#a3e635'
        : tipo === 'silencio'
          ? '#fbbf24'
          : def.corClaro;
  pontos.forEach(([px, py]) => {
    b.avisos.push({
      x: px,
      y: py,
      raio,
      t: 0,
      duracao,
      dano,
      explodiu: false,
      cor,
      tipo,
      ehEco,
    });
  });

  // Dragão do Eco repete os círculos em forma de eco fantasma!
  if (def.repeteEco && !ehEco && tipo === 'dano') {
    b.ecosPendentes.push({
      espera: duracao + 0.45,
      tipo: 'circulo',
      ox: b.x,
      oy: b.y,
      pontos: pontos.map(([px, py]) => [px, py] as [number, number]),
    });
  }
}

export function adicionarConeBoss(
  b: BossEstado,
  ox: number,
  oy: number,
  ang: number,
  ehEco = false,
): void {
  const def = obterBossDefPorLand(b.landId, b.bossIdx);
  const dano = Math.round(def.danoBase * (b.fase === 2 ? 1.35 : 1.15) * (ehEco ? 0.85 : 1));
  const duracao = ehEco ? 0.88 : b.fase === 2 ? 0.98 : 1.15;
  b.cones.push({
    ox,
    oy,
    ang,
    alcance: b.fase === 2 ? 128 : 114,
    abertura: b.fase === 2 ? 0.62 : 0.54,
    t: 0,
    duracao,
    dano,
    disparou: false,
    ehEco,
    cor: ehEco ? '#facc15' : '#38bdf8',
  });

  // Dragão do Eco sempre agenda um ECO que repete o sopro em cone logo depois!
  if (def.repeteEco && !ehEco) {
    b.ecosPendentes.push({
      espera: duracao + 0.5,
      tipo: 'cone',
      ox,
      oy,
      ang,
    });
  }
}

export function adicionarPocaBoss(b: BossEstado, x: number, y: number, raio: number, danoTick: number): void {
  if (b.pocas.length >= 8) b.pocas.shift();
  b.pocas.push({
    x,
    y,
    raio,
    vida: 5.5,
    vidaMax: 5.5,
    tick: 0.25,
    danoTick,
    cor: '#84cc16',
  });
}

export function dispararOndaNotasBoss(b: BossEstado, angOffset = 0, ehEco = false): void {
  const def = obterBossDefPorLand(b.landId, b.bossIdx);
  const qtd = b.fase === 2 ? 12 : 8;
  const vel = (b.fase === 2 ? 128 : 108) * (ehEco ? 1.08 : 1);
  const dano = Math.round(def.danoBase * (b.fase === 2 ? 0.95 : 0.8) * (ehEco ? 0.85 : 1));
  const aplicaLento = def.id === 'rainha_desafinada';
  for (let i = 0; i < qtd; i++) {
    const a = angOffset + (i * Math.PI * 2) / qtd;
    b.notas.push({
      x: b.x,
      y: b.y - 12,
      vx: Math.cos(a) * vel,
      vy: Math.sin(a) * vel,
      vida: 2.35,
      dano,
      cor: ehEco ? '#bae6fd' : i % 2 === 0 ? def.corClaro : def.corDetalhe,
      aplicaLento,
    });
  }
  if (def.repeteEco && !ehEco) {
    b.ecosPendentes.push({
      espera: 0.72,
      tipo: 'ondas',
      ox: b.x,
      oy: b.y,
      ang: angOffset + 0.28,
    });
  }
}

// Sorteio de drop de arma rara / épica / lendária ao derrotar um Boss
export function sortearDropArmaBoss(landId: LandId, classe?: ClasseId): ArmaDef | null {
  if (!classe) return null;
  const r = Math.random();
  let raridade: Raridade | null = null;
  if (landId === 'land_pantano') {
    if (r < 0.08) raridade = 'epica';
    else if (r < 0.30) raridade = 'rara';
  } else if (landId === 'land_deserto') {
    if (r < 0.05) raridade = 'lendaria';
    else if (r < 0.22) raridade = 'epica';
    else if (r < 0.40) raridade = 'rara';
  } else if (landId === 'land_picos') {
    if (r < 0.12) raridade = 'lendaria';
    else if (r < 0.36) raridade = 'epica';
    else if (r < 0.50) raridade = 'rara';
  }
  if (!raridade) return null;
  const candidatas = armasDaClasse(classe).filter(a => a.raridade === raridade);
  if (candidatas.length === 0) return null;
  return candidatas[Math.floor(Math.random() * candidatas.length)];
}

export function calcularRecompensaBaseBoss(landId: LandId, nivelJogador: number): {
  xp: number;
  coins: number;
  qtdItensRaid: number;
} {
  if (landId === 'land_pantano') {
    return {
      xp: 260 + nivelJogador * 22,
      coins: 95 + nivelJogador * 9,
      qtdItensRaid: Math.random() < 0.45 ? 3 : 2,
    };
  }
  if (landId === 'land_deserto') {
    return {
      xp: 420 + nivelJogador * 28,
      coins: 155 + nivelJogador * 12,
      qtdItensRaid: Math.random() < 0.5 ? 4 : 3,
    };
  }
  return {
    xp: 620 + nivelJogador * 35,
    coins: 230 + nivelJogador * 15,
    qtdItensRaid: Math.random() < 0.55 ? 5 : 4,
  };
}

export function formatarTempoRespawn(seg: number): string {
  const s = Math.max(0, Math.ceil(seg));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export function desenharPocasBoss(c: CanvasRenderingContext2D, b: BossEstado, agora: number): void {
  b.pocas.forEach(pc => {
    const fade = Math.min(1, pc.vida / 1.0);
    const pulso = Math.sin(agora / 190 + pc.x) * 1.5;
    c.save();
    c.globalAlpha = 0.34 * fade;
    c.fillStyle = '#4d7c0f';
    c.beginPath();
    c.arc(pc.x, pc.y, pc.raio + pulso, 0, Math.PI * 2);
    c.fill();

    c.globalAlpha = 0.48 * fade;
    c.fillStyle = '#a3e635';
    c.beginPath();
    c.arc(pc.x, pc.y, Math.max(4, pc.raio * 0.68 - pulso * 0.5), 0, Math.PI * 2);
    c.fill();

    c.globalAlpha = 0.72 * fade;
    c.strokeStyle = '#d9f99d';
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(pc.x, pc.y, pc.raio, 0, Math.PI * 2);
    c.stroke();

    // Bolhas ácidas leves
    const bx1 = pc.x + Math.cos(agora / 300 + pc.x) * (pc.raio * 0.4);
    const by1 = pc.y + Math.sin(agora / 260 + pc.y) * (pc.raio * 0.4);
    c.fillStyle = '#ecfccb';
    c.fillRect(Math.round(bx1) - 1, Math.round(by1) - 1, 3, 3);
    c.restore();
  });
}

export function desenharConesBoss(c: CanvasRenderingContext2D, b: BossEstado, agora: number): void {
  b.cones.forEach(cn => {
    const p = Math.max(0, Math.min(1, cn.t / Math.max(0.05, cn.duracao)));
    c.save();
    const a1 = cn.ang - cn.abertura;
    const a2 = cn.ang + cn.abertura;

    // Área total do sopro em cone
    c.fillStyle = cn.disparou
      ? (cn.ehEco ? 'rgba(250,204,21,0.5)' : 'rgba(125,211,252,0.55)')
      : (cn.ehEco ? 'rgba(250,204,21,0.16)' : 'rgba(56,189,248,0.18)');
    c.beginPath();
    c.moveTo(cn.ox, cn.oy);
    c.arc(cn.ox, cn.oy, cn.alcance, a1, a2);
    c.closePath();
    c.fill();

    // Preenchimento crescente de aviso
    if (!cn.disparou) {
      c.fillStyle = cn.ehEco
        ? `rgba(250,204,21,${(0.18 + p * 0.34).toFixed(2)})`
        : `rgba(14,165,233,${(0.18 + p * 0.38).toFixed(2)})`;
      c.beginPath();
      c.moveTo(cn.ox, cn.oy);
      c.arc(cn.ox, cn.oy, cn.alcance * p, a1, a2);
      c.closePath();
      c.fill();
    }

    const pulso = Math.sin(agora / 65) > 0;
    c.strokeStyle = cn.disparou ? '#ffffff' : cn.ehEco ? (pulso ? '#facc15' : '#fef08a') : (pulso ? '#38bdf8' : '#e0f2fe');
    c.lineWidth = cn.disparou ? 3 : 2;
    c.beginPath();
    c.moveTo(cn.ox, cn.oy);
    c.arc(cn.ox, cn.oy, cn.alcance, a1, a2);
    c.closePath();
    c.stroke();
    c.restore();
  });
}

export function desenharAvisosBoss(c: CanvasRenderingContext2D, b: BossEstado, agora: number): void {
  b.avisos.forEach(av => {
    const p = Math.max(0, Math.min(1, av.t / Math.max(0.05, av.duracao)));
    c.save();
    const corFundo =
      av.ehEco
        ? 'rgba(56,189,248,0.2)'
        : av.tipo === 'poca'
          ? 'rgba(132,204,22,0.22)'
          : av.tipo === 'silencio'
            ? 'rgba(245,158,11,0.22)'
            : 'rgba(239,68,68,0.18)';
    const corCresce =
      av.ehEco
        ? `rgba(56,189,248,${(0.18 + p * 0.34).toFixed(2)})`
        : av.tipo === 'poca'
          ? `rgba(163,230,53,${(0.2 + p * 0.34).toFixed(2)})`
          : av.tipo === 'silencio'
            ? `rgba(251,191,36,${(0.2 + p * 0.36).toFixed(2)})`
            : `rgba(244,63,94,${(0.18 + p * 0.34).toFixed(2)})`;

    c.fillStyle = av.explodiu ? 'rgba(255,255,255,0.48)' : corFundo;
    c.beginPath();
    c.arc(av.x, av.y, av.raio, 0, Math.PI * 2);
    c.fill();

    if (!av.explodiu) {
      c.fillStyle = corCresce;
      c.beginPath();
      c.arc(av.x, av.y, av.raio * p, 0, Math.PI * 2);
      c.fill();
    }

    const pulso = Math.sin(agora / 70) > 0;
    c.strokeStyle = av.explodiu
      ? '#fef08a'
      : av.ehEco
        ? (pulso ? '#38bdf8' : '#e0f2fe')
        : av.tipo === 'poca'
          ? (pulso ? '#a3e635' : '#d9f99d')
          : av.tipo === 'silencio'
            ? (pulso ? '#f59e0b' : '#fef08a')
            : (pulso ? '#ef4444' : '#fca5a5');
    c.lineWidth = av.explodiu ? 3 : 2;
    c.beginPath();
    c.arc(av.x, av.y, av.raio, 0, Math.PI * 2);
    c.stroke();

    if (!av.explodiu && av.tipo === 'silencio') {
      c.font = 'bold 8px sans-serif';
      c.textAlign = 'center';
      c.fillStyle = '#fef08a';
      c.fillText('🔇', av.x, av.y + 3);
    }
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
  const def = obterBossDefPorLand(b.landId, b.bossIdx);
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
  const def = obterBossDefPorLand(b.landId, b.bossIdx);
  const flutua = Math.sin(agora / 220) * 3;
  const x = Math.round(b.x);
  const y = Math.round(b.y);
  const bx = x;
  const by = Math.round(y - 25 + flutua);
  const flash = b.hit > 0;
  const furia = b.fase === 2;

  // Sombra grande no chão
  c.fillStyle = 'rgba(0,0,0,0.4)';
  c.fillRect(x - 19, y - 3, 38, 7);

  // Aura de fase 2 ou de cast de ataque
  if (furia || b.ataque !== 'idle') {
    c.save();
    c.strokeStyle = furia ? 'rgba(239,68,68,0.7)' : 'rgba(250,204,21,0.7)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y - 4, 23 + Math.sin(agora / 110) * 3, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  const corCorpo = flash ? '#ffffff' : def.cor;
  const corEsc = flash ? '#f8fafc' : def.corEscura;
  const corCl = flash ? '#ffffff' : def.corClaro;
  const corDet = flash ? '#ffffff' : def.corDetalhe;
  const CONT = '#140c18';

  if (def.id === 'rainha_desafinada') {
    // ===== RAINHA DESAFINADA (Pântano): manto longo, coroa espinhosa, cetro de clave tóxica =====
    // Manto largo real
    c.fillStyle = CONT; c.fillRect(bx - 16, by - 4, 32, 28);
    c.fillStyle = corEsc; c.fillRect(bx - 15, by - 3, 30, 26);
    c.fillStyle = corCorpo; c.fillRect(bx - 11, by - 3, 22, 24);
    // Detalhes neon ácidos no vestido
    c.fillStyle = corCl;
    c.fillRect(bx - 3, by, 6, 20);
    c.fillRect(bx - 12, by + 16, 24, 3);
    // Gola alta pontuda
    c.fillStyle = CONT; c.fillRect(bx - 14, by - 12, 28, 10);
    c.fillStyle = corEsc; c.fillRect(bx - 13, by - 11, 26, 8);
    // Rosto pálido do pântano
    c.fillStyle = CONT; c.fillRect(bx - 9, by - 18, 18, 14);
    c.fillStyle = flash ? '#ffffff' : '#d8f3dc'; c.fillRect(bx - 8, by - 17, 16, 12);
    // Olhos verde-ácido brilhantes
    c.fillStyle = '#140c18'; c.fillRect(bx - 6, by - 13, 5, 4); c.fillRect(bx + 1, by - 13, 5, 4);
    c.fillStyle = furia ? '#ef4444' : '#a3e635'; c.fillRect(bx - 5, by - 12, 3, 2); c.fillRect(bx + 2, by - 12, 3, 2);
    // Coroa real quebrada de espinhos
    c.fillStyle = CONT; c.fillRect(bx - 11, by - 26, 22, 9);
    c.fillStyle = corCl;
    c.fillRect(bx - 10, by - 21, 20, 4);
    c.fillRect(bx - 10, by - 25, 3, 5);
    c.fillRect(bx - 2, by - 27, 4, 7);
    c.fillRect(bx + 7, by - 25, 3, 5);
    c.fillStyle = '#c084fc'; c.fillRect(bx - 1, by - 25, 2, 3);
    // Cetro desafinado flutuando à direita com orbe tóxico
    const cy = Math.sin(agora / 150) * 3;
    c.fillStyle = CONT; c.fillRect(bx + 15, by - 14 + cy, 4, 24);
    c.fillStyle = '#4c1d95'; c.fillRect(bx + 16, by - 13 + cy, 2, 22);
    bolha(c, bx + 17, by - 16 + cy, 5, CONT);
    bolha(c, bx + 17, by - 16 + cy, 4, corCl);
    c.fillStyle = '#ffffff'; c.fillRect(bx + 16, by - 18 + cy, 2, 2);
  } else if (def.id === 'golem_silencio') {
    // ===== GOLEM DO SILÊNCIO (Deserto): colosso de pedra dourada com símbolo de pausa e punhos flutuantes =====
    // Pernas/base de pedra
    c.fillStyle = CONT; c.fillRect(bx - 15, by + 12, 12, 12); c.fillRect(bx + 3, by + 12, 12, 12);
    c.fillStyle = corEsc; c.fillRect(bx - 14, by + 13, 10, 10); c.fillRect(bx + 4, by + 13, 10, 10);
    // Torso monolítico largo
    c.fillStyle = CONT; c.fillRect(bx - 18, by - 12, 36, 26);
    c.fillStyle = corCorpo; c.fillRect(bx - 17, by - 11, 34, 24);
    c.fillStyle = corCl; c.fillRect(bx - 16, by - 11, 32, 4);
    c.fillStyle = corEsc; c.fillRect(bx - 16, by + 8, 32, 4);
    // Runas de silêncio pulsantes no peito (barra dupla de pausa)
    const brRuna = Math.sin(agora / 140) > 0 ? '#fef08a' : corDet;
    c.fillStyle = CONT; c.fillRect(bx - 7, by - 4, 14, 12);
    c.fillStyle = brRuna;
    c.fillRect(bx - 5, by - 2, 3, 8);
    c.fillRect(bx + 2, by - 2, 3, 8);
    // Cabeça quadrada esculpida em rocha
    c.fillStyle = CONT; c.fillRect(bx - 11, by - 23, 22, 13);
    c.fillStyle = corCorpo; c.fillRect(bx - 10, by - 22, 20, 11);
    c.fillStyle = corCl; c.fillRect(bx - 9, by - 22, 18, 2);
    // Visor brilhante único (olho-fenda de golem)
    c.fillStyle = CONT; c.fillRect(bx - 8, by - 18, 16, 4);
    c.fillStyle = furia ? '#ef4444' : '#38bdf8'; c.fillRect(bx - 7, by - 17, 14, 2);
    // Punhos gigantes de pedra flutuando nos lados
    const pMov = Math.sin(agora / 170) * 3;
    c.fillStyle = CONT;
    c.fillRect(bx - 27, by - 4 + pMov, 10, 14);
    c.fillRect(bx + 17, by - 4 - pMov, 10, 14);
    c.fillStyle = corCl;
    c.fillRect(bx - 26, by - 3 + pMov, 8, 12);
    c.fillRect(bx + 18, by - 3 - pMov, 8, 12);
    c.fillStyle = corDet;
    c.fillRect(bx - 24, by + 1 + pMov, 4, 3);
    c.fillRect(bx + 20, by + 1 - pMov, 4, 3);
  } else if (def.id === 'dragao_eco') {
    // ===== DRAGÃO DO ECO (Picos do Eco): asas largas animadas, corpo dracônico, chifres diapasão =====
    const asa = Math.sin(agora / 140) * 5;
    // Asas abertas atrás do corpo
    c.fillStyle = CONT;
    c.fillRect(bx - 32, by - 14 + asa, 18, 16);
    c.fillRect(bx + 14, by - 14 + asa, 18, 16);
    c.fillStyle = corEsc;
    c.fillRect(bx - 31, by - 13 + asa, 16, 14);
    c.fillRect(bx + 15, by - 13 + asa, 16, 14);
    c.fillStyle = corCl;
    c.fillRect(bx - 29, by - 11 + asa, 12, 4);
    c.fillRect(bx + 17, by - 11 + asa, 12, 4);
    // Cauda ondulando embaixo
    const cauda = Math.sin(agora / 180) * 4;
    c.fillStyle = CONT; c.fillRect(bx - 5 + cauda, by + 16, 10, 10);
    c.fillStyle = corEsc; c.fillRect(bx - 4 + cauda, by + 17, 8, 8);
    // Corpo principal escamado
    c.fillStyle = CONT; c.fillRect(bx - 15, by - 8, 30, 26);
    c.fillStyle = corCorpo; c.fillRect(bx - 14, by - 7, 28, 24);
    // Peito cristalino brilhante (núcleo do Eco)
    c.fillStyle = corCl; c.fillRect(bx - 7, by - 2, 14, 15);
    c.fillStyle = furia ? '#facc15' : '#ffffff'; c.fillRect(bx - 3, by + 2, 6, 7);
    // Cabeça dracônica + focinho + chifres dourados
    c.fillStyle = CONT; c.fillRect(bx - 12, by - 22, 24, 16);
    c.fillStyle = corCorpo; c.fillRect(bx - 11, by - 21, 22, 14);
    c.fillStyle = corCl; c.fillRect(bx - 9, by - 21, 18, 3);
    // Chifres diapasão dourados
    c.fillStyle = CONT; c.fillRect(bx - 13, by - 30, 5, 10); c.fillRect(bx + 8, by - 30, 5, 10);
    c.fillStyle = corDet; c.fillRect(bx - 12, by - 29, 3, 8); c.fillRect(bx + 9, by - 29, 3, 8);
    // Olhos ferozes brilhantes
    c.fillStyle = '#0f172a'; c.fillRect(bx - 8, by - 16, 6, 4); c.fillRect(bx + 2, by - 16, 6, 4);
    c.fillStyle = furia ? '#ef4444' : '#facc15'; c.fillRect(bx - 7, by - 15, 4, 2); c.fillRect(bx + 3, by - 15, 4, 2);
  } else if (def.id === 'tita_percussao') {
    // Corpo tambor gigante
    c.fillStyle = CONT; c.fillRect(bx - 16, by - 10, 32, 28);
    c.fillStyle = corCorpo; c.fillRect(bx - 15, by - 9, 30, 26);
    c.fillStyle = corEsc; c.fillRect(bx - 15, by + 10, 30, 7);
    c.fillStyle = corDet; c.fillRect(bx - 16, by - 8, 32, 3); c.fillRect(bx - 16, by + 14, 32, 3);
    const br = Math.sin(agora / 160) * 3;
    c.fillStyle = CONT; c.fillRect(bx - 22, by - 4 + br, 7, 14); c.fillRect(bx + 15, by - 4 - br, 7, 14);
    c.fillStyle = corCl; c.fillRect(bx - 21, by - 3 + br, 5, 12); c.fillRect(bx + 16, by - 3 - br, 5, 12);
    c.fillStyle = CONT; c.fillRect(bx - 10, by - 1, 7, 6); c.fillRect(bx + 3, by - 1, 7, 6);
    c.fillStyle = furia ? '#ef4444' : '#fef08a';
    c.fillRect(bx - 9, by, 5, 4); c.fillRect(bx + 4, by, 5, 4);
  } else if (def.id === 'sinfonia_fantasma') {
    bolha(c, bx, by + 2, 16, CONT);
    bolha(c, bx, by + 2, 14, corCorpo);
    c.fillStyle = corEsc; c.fillRect(bx - 12, by + 10, 24, 9);
    for (let i = -2; i <= 2; i++) {
      const oy = Math.sin(agora / 180 + i) * 2;
      c.fillStyle = corCl;
      c.fillRect(bx + i * 5 - 2, by + 17 + oy, 4, 5);
    }
    c.fillStyle = '#ffffff'; c.fillRect(bx - 8, by - 2, 5, 6); c.fillRect(bx + 3, by - 2, 5, 6);
    c.fillStyle = furia ? '#f43f5e' : '#0f172a';
    c.fillRect(bx - 6, by, 2, 3); c.fillRect(bx + 5, by, 2, 3);
    c.fillStyle = corDet;
    c.fillRect(bx - 1, by - 22, 3, 10);
    c.fillRect(bx - 4, by - 14, 5, 4);
    c.fillRect(bx + 1, by - 22, 4, 3);
  } else {
    // Maestro do Caos
    c.fillStyle = CONT; c.fillRect(bx - 15, by - 2, 30, 24);
    c.fillStyle = corEsc; c.fillRect(bx - 14, by - 1, 28, 22);
    c.fillStyle = corCorpo; c.fillRect(bx - 10, by - 1, 20, 20);
    c.fillStyle = corCl; c.fillRect(bx - 2, by, 4, 18);
    c.fillStyle = corDet; c.fillRect(bx - 15, by - 2, 6, 4); c.fillRect(bx + 9, by - 2, 6, 4);
    c.fillStyle = CONT; c.fillRect(bx - 9, by - 15, 18, 14);
    c.fillStyle = '#1e132b'; c.fillRect(bx - 8, by - 14, 16, 12);
    c.fillStyle = furia ? '#ef4444' : '#facc15';
    c.fillRect(bx - 6, by - 9, 4, 3); c.fillRect(bx + 2, by - 9, 4, 3);
    c.fillStyle = '#ffffff';
    c.fillRect(bx - 5, by - 9, 1, 1); c.fillRect(bx + 3, by - 9, 1, 1);
    c.fillStyle = CONT; c.fillRect(bx - 9, by - 22, 18, 8);
    c.fillStyle = corDet;
    c.fillRect(bx - 8, by - 18, 16, 4);
    c.fillRect(bx - 8, by - 21, 3, 4);
    c.fillRect(bx - 1.5, by - 23, 3, 6);
    c.fillRect(bx + 5, by - 21, 3, 4);
    const angBat = b.ataque !== 'idle' ? Math.sin(agora / 60) * 6 : Math.sin(agora / 220) * 2;
    c.fillStyle = '#ffffff';
    c.fillRect(bx + 13, by - 12 + angBat, 2, 14);
    c.fillStyle = furia ? '#ef4444' : '#facc15';
    c.fillRect(bx + 12, by - 14 + angBat, 4, 4);
  }

  // Etiqueta com nome, nível e alerta de ataque
  c.font = 'bold 7px sans-serif';
  c.textAlign = 'center';
  const rotulo = b.ataque === 'circulo'
    ? '⚠️ DESVIE!'
    : b.ataque === 'pocas'
      ? '🧪 POÇAS TÓXICAS!'
      : b.ataque === 'silencio'
        ? '🔇 SILÊNCIO!'
        : b.ataque === 'cone'
          ? '❄️ SOPRO DO ECO!'
          : b.ataque === 'ondas'
            ? '🎵 ONDAS!'
            : b.ataque === 'invocar'
              ? '👾 DESAFINADOS!'
              : `${def.icone} ${def.nome} (Nv ${def.nivel})`;
  const tw = c.measureText(rotulo).width + 10;
  const labelY = def.id === 'dragao_eco' ? by - 40 : by - 35;
  c.fillStyle = furia ? 'rgba(127,29,29,0.92)' : 'rgba(30,16,48,0.9)';
  c.fillRect(x - tw / 2, labelY, tw, 10);
  c.fillStyle = furia ? '#fca5a5' : '#fde047';
  c.fillText(rotulo, x, labelY + 8);
}
