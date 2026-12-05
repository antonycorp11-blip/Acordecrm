import { xpParaNivel } from './atributos';
// Monstros variados por Land e Região: níveis, comportamentos, elites dourados e desenho leve.
// Zero shadowBlur e baixo custo para rodar liso em Android fraco.

import type { RegiaoId } from './desenho';
import { LANDS, type LandId, type PaletaMonstroLand } from './lands';
import { desenharMonstroVaelmor } from './monstrosVaelmor';

export type TipoMonstroId =
  | 'slime_nota'
  | 'morcego_nota'
  | 'lobo_corda'
  | 'cogumelo_tambor'
  | 'sapo_sopro'
  | 'escorpiao_metronomo'
  | 'espectro_areia'
  | 'yeti_baixo'
  | 'cristal_eco'
  | 'cofre_maestro'
  | 'triangulo_baiao' | 'sanfona_baiao' | 'sintetizador_pop' | 'refrain_pop'
  | 'amplificador_rock' | 'pentatonica_rock' | 'blue_note' | 'shuffle_blues'
  | 'contratempo_reggae' | 'baixo_reggae' | 'setima_bossa' | 'sincopa_bossa'
  | 'bandolim_choro' | 'contracanto_choro';

export type ComportamentoMonstro = 'perseguir' | 'atirar' | 'investida' | 'explodir';

export type TipoMonstroDef = {
  id: TipoMonstroId;
  nome: string;
  comportamento: ComportamentoMonstro;
  hpMult: number;
  danoMult: number;
  velMult: number;
  xpMult: number;
  escala: number;
  corBase: string;
  corClaro: string;
  corEscuro: string;
  corDetalhe: string;
  corTiro?: string;
  tiroLento?: boolean;
  conceitoMusical: string;
};

export type Monstro = {
  x: number;
  y: number;
  hp: number;
  max: number;
  vx: number;
  vy: number;
  t: number;
  cor: number;
  hit: number;
  barraVidaT: number; // segundos que a barra de vida fica visível após tomar dano
  morto: number;
  fase: number;
  lento: number;
  atordoado: number;
  regiao: RegiaoId;
  landId?: LandId;
  paletaLand?: PaletaMonstroLand;
  tipo: TipoMonstroId;
  comportamento: ComportamentoMonstro;
  nivel: number;
  elite: boolean;
  danoBase: number;
  xpBase: number;
  coinsBase: number;
  velMult: number;
  escala: number;
  chanceRaid: number;
  invocadoBoss?: boolean;
  guardaBoss?: boolean;
  runBoss?: number;
  cofreMaestro?: boolean;
  dourado?: boolean; // Gold Land: mesma forma, cores de ouro
  alertaBossT?: number;
  // Estados de comportamento (tiro, investida, explosão)
  cdAcao: number;
  cargaT: number;
  investidaT: number;
  investidaVx: number;
  investidaVy: number;
  armadoExplodir: boolean;
  explodiu: boolean;
};

export type TiroMonstro = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  dano: number;
  cor: string;
  aplicaLento?: boolean;
};

const CONT = '#1d120d';

export const TIPOS_MONSTRO: Record<TipoMonstroId, TipoMonstroDef> = {
  cofre_maestro: {
    id: 'cofre_maestro', nome: 'Cofre do Maestro', comportamento: 'perseguir',
    hpMult: 1, danoMult: 1, velMult: 0.7, xpMult: 0.1, escala: 1.4,
    corBase: '#b45309', corClaro: '#fde68a', corEscuro: '#78350f', corDetalhe: '#fef9c3',
    conceitoMusical: 'Na regência, o maestro indica o pulso e as entradas para manter a banda em conjunto.',
  },
  ...Object.fromEntries(([
    ['triangulo_baiao', 'Triângulo do Pulso', 'atirar', 'Triângulo subdivide o pulso do baião com notas agudas.', '#ca8a04'],
    ['sanfona_baiao', 'Sanfona Mixolídia', 'perseguir', 'Modo mixolídio tem sétima menor e aparece muito no baião.', '#b45309'],
    ['sintetizador_pop', 'Sintetizador de Camadas', 'atirar', 'Sintetizador soma timbres em camadas para criar textura.', '#a21caf'],
    ['refrain_pop', 'Eco do Refrão', 'investida', 'Refrão repete o gancho melódico de uma canção.', '#db2777'],
    ['amplificador_rock', 'Amplificador do Backbeat', 'explodir', 'Backbeat destaca os tempos 2 e 4 no rock.', '#be123c'],
    ['pentatonica_rock', 'Riff Pentatônico', 'investida', 'Escala pentatônica tem cinco notas e rende riffs memoráveis.', '#9f1239'],
    ['blue_note', 'Blue Note Errante', 'atirar', 'Blue note adiciona tensão expressiva à pentatônica do blues.', '#1d4ed8'],
    ['shuffle_blues', 'Passo Shuffle', 'perseguir', 'Shuffle divide o tempo em partes longa e curta.', '#1e40af'],
    ['contratempo_reggae', 'Contratempo da Ilha', 'investida', 'Contratempo acentua o espaço entre batidas fortes.', '#15803d'],
    ['baixo_reggae', 'Linha de Baixo Dub', 'atirar', 'Baixo do reggae conduz o groove com frases espaçosas.', '#166534'],
    ['setima_bossa', 'Sétima Maior', 'atirar', 'A sétima maior fica um semitom abaixo da tônica.', '#0891b2'],
    ['sincopa_bossa', 'Síncope Suave', 'perseguir', 'Síncope desloca o acento para fora do tempo forte.', '#0e7490'],
    ['bandolim_choro', 'Bandolim Saltitante', 'investida', 'No choro, o bandolim costuma cantar a melodia ágil.', '#4d7c0f'],
    ['contracanto_choro', 'Contracanto da Mata', 'atirar', 'Contracanto é uma segunda melodia em diálogo com a primeira.', '#65a30d'],
  ] as const).map(([id, nome, comportamento, conceitoMusical, corBase]) => [id, {
    id, nome, comportamento, conceitoMusical, corBase, corClaro: '#fef9c3', corEscuro: '#1f2937', corDetalhe: '#ffffff', corTiro: corBase,
    hpMult: 1.12, danoMult: 1.12, velMult: 1.08, xpMult: 1.18, escala: 1.05,
  }])) as Record<TipoMonstroId, TipoMonstroDef>,
  slime_nota: {
    id: 'slime_nota',
    nome: 'Slime Nota',
    comportamento: 'perseguir',
    hpMult: 1.0,
    danoMult: 1.0,
    velMult: 1.0,
    xpMult: 1.0,
    escala: 1.0,
    corBase: '#22c55e',
    corClaro: '#86efac',
    corEscuro: '#15803d',
    corDetalhe: '#fde047',
    conceitoMusical: 'Semitom: a menor distância entre duas notas (ex.: Mi-Fá e Si-Dó).',
  },
  morcego_nota: {
    id: 'morcego_nota',
    nome: 'Morcego-Nota',
    comportamento: 'perseguir',
    hpMult: 0.78,
    danoMult: 0.95,
    velMult: 1.55,
    xpMult: 1.08,
    escala: 0.96,
    corBase: '#7c3aed',
    corClaro: '#c4b5fd',
    corEscuro: '#4c1d95',
    corDetalhe: '#fde047',
    conceitoMusical: 'Colcheia: figura rítmica veloz que divide cada tempo em duas batidas iguais.',
  },
  lobo_corda: {
    id: 'lobo_corda',
    nome: 'Lobo das Cordas',
    comportamento: 'investida',
    hpMult: 1.12,
    danoMult: 1.15,
    velMult: 1.18,
    xpMult: 1.2,
    escala: 1.08,
    corBase: '#15803d',
    corClaro: '#86efac',
    corEscuro: '#14532d',
    corDetalhe: '#fbbf24',
    conceitoMusical: 'Pentatônica: escala de 5 notas sem semitons tensos, ágil para improvisar solos.',
  },
  cogumelo_tambor: {
    id: 'cogumelo_tambor',
    nome: 'Cogumelo-Tambor',
    comportamento: 'explodir',
    hpMult: 0.95,
    danoMult: 1.45,
    velMult: 0.92,
    xpMult: 1.22,
    escala: 1.04,
    corBase: '#84cc16',
    corClaro: '#d9f99d',
    corEscuro: '#3f6212',
    corDetalhe: '#c084fc',
    conceitoMusical: 'Síncope: ataque no tempo fraco que se prolonga pelo tempo forte, alma do samba.',
  },
  sapo_sopro: {
    id: 'sapo_sopro',
    nome: 'Sapo-Trompete',
    comportamento: 'atirar',
    hpMult: 1.05,
    danoMult: 1.0,
    velMult: 0.9,
    xpMult: 1.15,
    escala: 1.05,
    corBase: '#0d9488',
    corClaro: '#5eead4',
    corEscuro: '#134e4a',
    corDetalhe: '#a3e635',
    corTiro: '#a3e635',
    tiroLento: true,
    conceitoMusical: 'Dinâmica (p / f): variar entre piano (suave) e forte (intenso) dá vida à frase.',
  },
  escorpiao_metronomo: {
    id: 'escorpiao_metronomo',
    nome: 'Escorpião-Metrônomo',
    comportamento: 'investida',
    hpMult: 1.15,
    danoMult: 1.22,
    velMult: 1.18,
    xpMult: 1.25,
    escala: 1.08,
    corBase: '#d97706',
    corClaro: '#fcd34d',
    corEscuro: '#78350f',
    corDetalhe: '#ef4444',
    conceitoMusical: 'BPM (Batidas Por Minuto): mede a velocidade exata do pulso no metrônomo.',
  },
  espectro_areia: {
    id: 'espectro_areia',
    nome: 'Flautista da Duna',
    comportamento: 'atirar',
    hpMult: 0.92,
    danoMult: 1.1,
    velMult: 1.02,
    xpMult: 1.18,
    escala: 1.02,
    corBase: '#dc2626',
    corClaro: '#fca5a5',
    corEscuro: '#7f1d1d',
    corDetalhe: '#fde047',
    corTiro: '#fbbf24',
    conceitoMusical: 'Modo Mixolídio: escala maior com 7ª menor, muito usada no baião e no rock.',
  },
  yeti_baixo: {
    id: 'yeti_baixo',
    nome: 'Yeti-Baixo',
    comportamento: 'investida',
    hpMult: 1.48,
    danoMult: 1.32,
    velMult: 0.95,
    xpMult: 1.38,
    escala: 1.24,
    corBase: '#e0f2fe',
    corClaro: '#ffffff',
    corEscuro: '#0369a1',
    corDetalhe: '#38bdf8',
    conceitoMusical: 'Baixo invertido (ex.: C/E): nota mais grave que sustenta e liga os acordes.',
  },
  cristal_eco: {
    id: 'cristal_eco',
    nome: 'Cristal do Eco',
    comportamento: 'atirar',
    hpMult: 1.08,
    danoMult: 1.18,
    velMult: 1.08,
    xpMult: 1.28,
    escala: 1.04,
    corBase: '#0284c7',
    corClaro: '#7dd3fc',
    corEscuro: '#1e3a8a',
    corDetalhe: '#facc15',
    corTiro: '#7dd3fc',
    conceitoMusical: 'Oitava: mesma nota repetida com o dobro da frequência (12 semitons acima).',
  },
};

const POOL_LAND: Record<LandId, TipoMonstroId[]> = {
  land_gold: ['slime_nota', 'morcego_nota', 'lobo_corda', 'cogumelo_tambor', 'sapo_sopro', 'escorpiao_metronomo', 'espectro_areia', 'yeti_baixo', 'cristal_eco', 'triangulo_baiao', 'sanfona_baiao', 'refrain_pop', 'amplificador_rock', 'pentatonica_rock', 'shuffle_blues', 'contratempo_reggae', 'sincopa_bossa', 'bandolim_choro'],
  land_bosque: ['slime_nota'],
  land_pantano: ['slime_nota', 'cogumelo_tambor', 'sapo_sopro', 'morcego_nota', 'lobo_corda'],
  land_deserto: ['escorpiao_metronomo', 'escorpiao_metronomo', 'espectro_areia', 'morcego_nota'],
  land_picos: ['yeti_baixo', 'yeti_baixo', 'cristal_eco', 'morcego_nota'],
  land_baiao: ['triangulo_baiao', 'sanfona_baiao'],
  land_pop: ['sintetizador_pop', 'refrain_pop'],
  land_rock: ['amplificador_rock', 'pentatonica_rock'],
  land_blues: ['blue_note', 'shuffle_blues'],
  land_reggae: ['contratempo_reggae', 'baixo_reggae'],
  land_bossa: ['setima_bossa', 'sincopa_bossa'],
  land_choro: ['bandolim_choro', 'contracanto_choro'],
};

const POOL_VILA: Record<RegiaoId, TipoMonstroId[]> = {
  vila: ['slime_nota', 'slime_nota', 'morcego_nota'],
  floresta: ['slime_nota', 'morcego_nota', 'lobo_corda'],
  lago: ['slime_nota', 'sapo_sopro'],
  ruinas: ['morcego_nota', 'espectro_areia', 'slime_nota'],
};

const FAIXA_NIVEL_VILA: Record<RegiaoId, [number, number]> = {
  vila: [1, 2],
  floresta: [2, 4],
  lago: [2, 4],
  ruinas: [4, 6],
};

function sortearInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function calcularStatusPorNivel(
  nivel: number,
  def: TipoMonstroDef,
  ehLandMapa: boolean,
  multLandXp: number,
  multLandCoins: number,
  ehNoite: boolean,
  elite: boolean,
  invocadoBoss: boolean,
): { hpMax: number; danoBase: number; xpBase: number; coinsBase: number } {
  const n = Math.max(1, nivel);
  // HP cresce bem com o nível (monstros deixam de ser papel!)
  let hp = (34 + n * 24 + n * n * 1.25) * def.hpMult;
  let dano = (7 + n * 2.1) * def.danoMult;
  // XP reduzido para progressão mais longa (horas/dias); moedas continuam generosas
  // XP proporcional ao que o nível do monstro exige (~35 monstros comuns por nível nas lands)
  let xp = ehLandMapa ? xpParaNivel(n) * 0.028 * multLandXp * def.xpMult : xpParaNivel(n) * 0.01 * def.xpMult;
  let coins = ehLandMapa ? (14 + n * 5.5) * multLandCoins : 8 + n * 3;

  if (!ehLandMapa) {
    // Na cidade segura, monstros são um pouco mais tranquilos (treino)
    hp *= 0.68;
    dano *= 0.72;
  }
  if (ehNoite) {
    hp *= 1.15;
    dano *= 1.18;
    xp *= 1.15;
    coins *= 1.18;
  }
  if (elite) {
    hp *= 2.2;
    dano *= 1.35;
    xp *= 2.6;
    coins *= 2.8;
  }
  if (invocadoBoss) {
    hp *= 0.55;
    dano *= 0.85;
    xp *= 0.35;
    coins *= 0.5;
  }

  return {
    hpMax: Math.max(20, Math.round(hp)),
    danoBase: Math.max(4, Math.round(dano)),
    xpBase: Math.max(2, Math.round(xp)),
    coinsBase: Math.max(4, Math.round(coins)),
  };
}

export function criarMonstroVila(
  pos: { x: number; y: number },
  regiao: RegiaoId,
  ehNoite: boolean,
): Monstro {
  const [nMin, nMax] = FAIXA_NIVEL_VILA[regiao];
  const nivel = sortearInt(nMin, nMax);
  const pool = POOL_VILA[regiao];
  const tipo = pool[Math.floor(Math.random() * pool.length)];
  const def = TIPOS_MONSTRO[tipo];
  const elite = regiao !== 'vila' && Math.random() < 0.08;
  const st = calcularStatusPorNivel(nivel, def, false, 1, 1, ehNoite, elite, false);

  return {
    x: pos.x,
    y: pos.y,
    hp: st.hpMax,
    max: st.hpMax,
    vx: 0,
    vy: 0,
    t: 0,
    cor: Math.floor(Math.random() * 3),
    hit: 0,
    barraVidaT: 0,
    morto: 0,
    fase: Math.random() * 6,
    lento: 0,
    atordoado: 0,
    regiao,
    tipo,
    comportamento: def.comportamento,
    nivel,
    elite,
    danoBase: st.danoBase,
    xpBase: st.xpBase,
    coinsBase: st.coinsBase,
    velMult: def.velMult * (elite ? 1.08 : 1),
    escala: def.escala * (elite ? 1.18 : 1),
    chanceRaid: elite ? 0.6 : 0.12,
    cdAcao: 1.2 + Math.random() * 1.4,
    cargaT: 0,
    investidaT: 0,
    investidaVx: 0,
    investidaVy: 0,
    armadoExplodir: false,
    explodiu: false,
  };
}

export function criarMonstroLand(
  landId: LandId,
  pos: { x: number; y: number },
  ehNoite: boolean,
  invocadoBoss = false,
  runBoss = 1,
  permitirElite = true,
): Monstro {
  const land = LANDS[landId];
  const nivel = sortearInt(land.nivelMin, land.nivelMax);
  const pool = POOL_LAND[landId];
  const tipo = pool[Math.floor(Math.random() * pool.length)];
  const def = TIPOS_MONSTRO[tipo];
  const elite = permitirElite && !invocadoBoss && Math.random() < 0.13;
  const st = calcularStatusPorNivel(
    nivel,
    def,
    true,
    land.multXp,
    land.multCoins,
    ehNoite,
    elite,
    invocadoBoss,
  );
  const r = Math.max(1, Math.floor(runBoss || 1));
  const multHpRun = invocadoBoss ? Math.pow(1.2, r - 1) : 1;
  const multDanoRun = invocadoBoss ? Math.pow(1.12, r - 1) : 1;
  const hpFinal = Math.max(20, Math.round(st.hpMax * multHpRun));
  const danoFinal = Math.max(4, Math.round(st.danoBase * multDanoRun));
  const idxCor = Math.floor(Math.random() * Math.max(1, land.coresMonstro.length));

  return {
    x: pos.x,
    y: pos.y,
    hp: hpFinal,
    max: hpFinal,
    vx: 0,
    vy: 0,
    t: 0,
    cor: idxCor % 3,
    hit: 0,
    barraVidaT: 0,
    morto: 0,
    fase: Math.random() * 6,
    lento: 0,
    atordoado: 0,
    regiao: 'ruinas',
    landId,
    paletaLand: land.coresMonstro[idxCor],
    tipo,
    comportamento: def.comportamento,
    nivel,
    elite,
    danoBase: danoFinal,
    xpBase: st.xpBase,
    coinsBase: st.coinsBase,
    velMult: def.velMult * (elite ? 1.08 : 1) * (invocadoBoss ? Math.min(1.4, 1 + (r - 1) * 0.04) : 1),
    escala: def.escala * (elite ? 1.18 : 1),
    chanceRaid: invocadoBoss ? 0.08 : elite ? 0.9 : land.chanceRaid,
    invocadoBoss,
    runBoss: invocadoBoss ? r : undefined,
    alertaBossT: invocadoBoss ? 14 : 0,
    cdAcao: 1.0 + Math.random() * 1.4,
    cargaT: 0,
    investidaT: 0,
    investidaVx: 0,
    investidaVy: 0,
    armadoExplodir: false,
    explodiu: false,
  };
}

// Guardas da arena do Boss: vêm todos juntos quando alguém ataca o boss ou um guarda,
// e ficam mais fortes junto com o boss na mesma Run.
export function criarGuardaBossLand(
  landId: LandId,
  pos: { x: number; y: number },
  ehNoite: boolean,
  run = 1,
): Monstro {
  const m = criarMonstroLand(landId, pos, ehNoite, false, 1, false);
  const r = Math.max(1, Math.floor(run || 1));
  const multHp = Math.pow(1.22, r - 1);
  const multDano = Math.pow(1.13, r - 1);
  const multXp = 1 + (r - 1) * 0.14;
  const multCoins = 1 + (r - 1) * 0.2;
  const hpNovo = Math.max(30, Math.round(m.max * multHp));
  m.hp = hpNovo;
  m.max = hpNovo;
  m.danoBase = Math.max(5, Math.round(m.danoBase * multDano));
  m.xpBase = Math.max(3, Math.round(m.xpBase * multXp));
  m.coinsBase = Math.max(5, Math.round(m.coinsBase * multCoins));
  m.velMult = m.velMult * Math.min(1.4, 1 + (r - 1) * 0.04);
  m.escala = m.escala * 1.08;
  m.guardaBoss = true;
  m.runBoss = r;
  m.alertaBossT = 0;
  return m;
}

export function desenharTirosMonstro(c: CanvasRenderingContext2D, tiros: TiroMonstro[]): void {
  tiros.forEach(t => {
    const x = Math.round(t.x);
    const y = Math.round(t.y);
    c.fillStyle = CONT;
    c.fillRect(x - 4, y - 4, 8, 8);
    c.fillStyle = t.cor;
    c.fillRect(x - 3, y - 3, 6, 6);
    c.fillStyle = '#ffffff';
    c.fillRect(x - 1, y - 1, 2, 2);
  });
}

export function desenharMonstro(
  c: CanvasRenderingContext2D,
  m: Monstro,
  agora: number,
  ehNoite: boolean,
): void {
  const def = TIPOS_MONSTRO[m.tipo] || TIPOS_MONSTRO.slime_nota;
  const s = m.escala;
  let cor = m.hit > 0 ? '#ffffff' : m.lento > 0 ? '#a855f7' : (m.paletaLand && m.tipo === 'slime_nota' ? m.paletaLand.cor : def.corBase);
  let claro = m.hit > 0 ? '#ffffff' : (m.paletaLand && m.tipo === 'slime_nota' ? m.paletaLand.claro : def.corClaro);
  let escuro = m.hit > 0 ? '#e2e8f0' : (m.paletaLand && m.tipo === 'slime_nota' ? m.paletaLand.escuro : def.corEscuro);
  let det = m.hit > 0 ? '#ffffff' : def.corDetalhe;
  if (m.dourado && m.hit <= 0) { cor = '#f59e0b'; claro = '#fde68a'; escuro = '#92400e'; det = '#fff7cc'; }

  const mx = Math.round(m.x);
  const my = Math.round(m.y);

  // Aviso circular de explosão do Cogumelo-Tambor
  if (m.armadoExplodir && m.cargaT > 0) {
    const prog = Math.max(0, Math.min(1, 1 - m.cargaT / 0.72));
    c.save();
    c.fillStyle = 'rgba(239,68,68,0.22)';
    c.beginPath();
    c.arc(mx, my - 4, 30, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = `rgba(250,204,21,${(0.2 + prog * 0.4).toFixed(2)})`;
    c.beginPath();
    c.arc(mx, my - 4, 30 * prog, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = Math.sin(agora / 55) > 0 ? '#ef4444' : '#fef08a';
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(mx, my - 4, 30, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  // Brilho dourado leve no chão para Monstro Elite Raro, ou aro carmim/roxo para Guarda da Arena do Boss
  if (m.elite) {
    const pulso = Math.sin(agora / 180) * 1.4;
    c.save();
    c.globalAlpha = 0.28;
    c.fillStyle = '#facc15';
    c.beginPath();
    c.ellipse(mx, my - 1, (10 + pulso) * s, (4.2 + pulso * 0.4) * s, 0, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 0.85;
    c.strokeStyle = '#fef08a';
    c.lineWidth = 1.3;
    c.beginPath();
    c.ellipse(mx, my - 1, (10 + pulso) * s, (4.2 + pulso * 0.4) * s, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  } else if (m.guardaBoss) {
    const alerta = (m.alertaBossT || 0) > 0;
    const pulso = Math.sin(agora / (alerta ? 110 : 220)) * 1.2;
    c.save();
    c.globalAlpha = alerta ? 0.78 : 0.48;
    c.strokeStyle = alerta ? '#f43f5e' : '#c084fc';
    c.lineWidth = alerta ? 1.5 : 1.1;
    c.beginPath();
    c.ellipse(mx, my - 1, (9.5 + pulso) * s, (4 + pulso * 0.35) * s, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  // Sombra
  c.fillStyle = 'rgba(0,0,0,.26)';
  c.fillRect(Math.round(mx - 7 * s), my - 1, Math.round(14 * s), 3);

  if (m.lento > 0) {
    c.fillStyle = 'rgba(168,85,247,.5)';
    c.fillRect(Math.round(mx - 8 * s), my - 2, Math.round(16 * s), 4);
  }

  let topoY = my - Math.round(14 * s);
  const desenhoVaelmor = desenharMonstroVaelmor(c, m, agora);
  if (desenhoVaelmor) topoY = my - Math.round((m.elite ? 41 : m.escala > 1.15 ? 38 : 34) * Math.min(1.12, Math.max(0.9, m.escala)));

  if (!desenhoVaelmor) {
  if (m.tipo === 'cofre_maestro') {
    topoY = my - Math.round(20 * s);
    c.fillStyle = CONT;
    c.fillRect(mx - 10 * s, my - 17 * s, 20 * s, 16 * s);
    c.fillStyle = escuro;
    c.fillRect(mx - 9 * s, my - 16 * s, 18 * s, 14 * s);
    c.fillStyle = cor;
    c.fillRect(mx - 8 * s, my - 15 * s, 16 * s, 6 * s);
    c.fillStyle = claro;
    c.fillRect(mx - 7 * s, my - 14 * s, 14 * s, 2 * s);
    c.fillRect(mx - 6 * s, my - 8 * s, 12 * s, 5 * s);
    c.fillStyle = CONT;
    c.fillRect(mx - 2 * s, my - 10 * s, 4 * s, 7 * s);
    c.fillStyle = det;
    c.fillRect(mx - s, my - 8 * s, 2 * s, 3 * s);
  } else if (m.tipo === 'morcego_nota') {
    // Morcego-Nota voando rápido com asas batendo
    const voo = Math.sin(m.fase * 1.6) * 2.5;
    const asa = Math.sin(m.fase * 3.2) * 3.5;
    const cy = Math.round(my - 11 * s + voo);
    topoY = cy - Math.round(8 * s);
    // Asas
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 12 * s), Math.round(cy - 3 * s + asa), Math.round(8 * s), Math.round(5 * s));
    c.fillRect(Math.round(mx + 4 * s), Math.round(cy - 3 * s + asa), Math.round(8 * s), Math.round(5 * s));
    c.fillStyle = escuro;
    c.fillRect(Math.round(mx - 11 * s), Math.round(cy - 2 * s + asa), Math.round(7 * s), Math.round(3 * s));
    c.fillRect(Math.round(mx + 4 * s), Math.round(cy - 2 * s + asa), Math.round(7 * s), Math.round(3 * s));
    // Corpo redondo + orelhas
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 5 * s), Math.round(cy - 5 * s), Math.round(10 * s), Math.round(9 * s));
    c.fillStyle = cor;
    c.fillRect(Math.round(mx - 4 * s), Math.round(cy - 4 * s), Math.round(8 * s), Math.round(7 * s));
    c.fillStyle = det; // haste de nota na cabeça
    c.fillRect(Math.round(mx + 2 * s), Math.round(cy - 9 * s), 2, Math.round(5 * s));
    c.fillRect(Math.round(mx + 3 * s), Math.round(cy - 9 * s), 4, 2);
    // Olhos
    c.fillStyle = '#fef08a';
    c.fillRect(Math.round(mx - 3 * s), Math.round(cy - 2 * s), 2, 2);
    c.fillRect(Math.round(mx + 1 * s), Math.round(cy - 2 * s), 2, 2);
  } else if (m.tipo === 'cogumelo_tambor') {
    // Cogumelo-Tambor explosivo do Pântano
    const pulo = Math.abs(Math.sin(m.fase)) * 2;
    const baseY = Math.round(my - pulo);
    const pisca = m.armadoExplodir && Math.sin(agora / 50) > 0;
    topoY = baseY - Math.round(16 * s);
    // Caule
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 4 * s), Math.round(baseY - 7 * s), Math.round(8 * s), Math.round(7 * s));
    c.fillStyle = '#fef3c7';
    c.fillRect(Math.round(mx - 3 * s), Math.round(baseY - 6 * s), Math.round(6 * s), Math.round(5 * s));
    // Chapéu em formato de tambor luminoso
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 9 * s), Math.round(baseY - 15 * s), Math.round(18 * s), Math.round(9 * s));
    c.fillStyle = pisca ? '#ef4444' : cor;
    c.fillRect(Math.round(mx - 8 * s), Math.round(baseY - 14 * s), Math.round(16 * s), Math.round(7 * s));
    c.fillStyle = pisca ? '#fef08a' : claro;
    c.fillRect(Math.round(mx - 7 * s), Math.round(baseY - 14 * s), Math.round(14 * s), 2);
    // Pintas roxas de tambor
    c.fillStyle = det;
    c.fillRect(Math.round(mx - 5 * s), Math.round(baseY - 11 * s), 3, 2);
    c.fillRect(Math.round(mx + 2 * s), Math.round(baseY - 11 * s), 3, 2);
    // Olhos no caule
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 2 * s), Math.round(baseY - 5 * s), 1.5, 2);
    c.fillRect(Math.round(mx + 1 * s), Math.round(baseY - 5 * s), 1.5, 2);
  } else if (m.tipo === 'sapo_sopro') {
    // Sapo-Trompete atirador
    const sq = Math.sin(m.fase);
    const mw = Math.round((15 + sq) * s);
    const mh = Math.round((11 - sq * 0.8) * s);
    const X = Math.round(mx - mw / 2);
    const Y = Math.round(my - mh);
    topoY = Y - 4;
    c.fillStyle = CONT;
    c.fillRect(X - 1, Y, mw + 2, mh);
    c.fillRect(mx - Math.round(6 * s), Y - 3, Math.round(4 * s), 4);
    c.fillRect(mx + Math.round(2 * s), Y - 3, Math.round(4 * s), 4);
    c.fillStyle = cor;
    c.fillRect(X, Y + 1, mw, mh - 2);
    c.fillStyle = claro;
    c.fillRect(X + 2, Y + Math.round(mh * 0.55), mw - 4, Math.round(mh * 0.35));
    // Olhos altos de sapo
    c.fillStyle = '#fef08a';
    c.fillRect(mx - Math.round(5 * s), Y - 2, 3, 3);
    c.fillRect(mx + Math.round(2 * s), Y - 2, 3, 3);
    c.fillStyle = CONT;
    c.fillRect(mx - Math.round(4 * s), Y - 1, 1.5, 2);
    c.fillRect(mx + Math.round(3 * s), Y - 1, 1.5, 2);
  } else if (m.tipo === 'escorpiao_metronomo') {
    // Escorpião-Metrônomo com cauda pendular
    const pend = Math.sin(m.fase * 1.5) * 4;
    const baseY = my;
    topoY = baseY - Math.round(17 * s);
    // Corpo segmentado
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 8 * s), Math.round(baseY - 9 * s), Math.round(16 * s), Math.round(8 * s));
    c.fillStyle = cor;
    c.fillRect(Math.round(mx - 7 * s), Math.round(baseY - 8 * s), Math.round(14 * s), Math.round(6 * s));
    // Pinças
    c.fillStyle = claro;
    c.fillRect(Math.round(mx - 11 * s), Math.round(baseY - 7 * s), Math.round(4 * s), 3);
    c.fillRect(Math.round(mx + 7 * s), Math.round(baseY - 7 * s), Math.round(4 * s), 3);
    // Cauda-metrônomo oscilando acima
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 1.5 + pend), Math.round(baseY - 17 * s), 3, Math.round(9 * s));
    c.fillStyle = det;
    c.fillRect(Math.round(mx - 2.5 + pend), Math.round(baseY - 17 * s), 5, 4);
    // Olhos vermelhos
    c.fillStyle = '#ef4444';
    c.fillRect(mx - 3, Math.round(baseY - 6 * s), 2, 2);
    c.fillRect(mx + 1, Math.round(baseY - 6 * s), 2, 2);
  } else if (m.tipo === 'espectro_areia' || m.tipo === 'cristal_eco') {
    // Espectro / Cristal flutuante atirador
    const fl = Math.sin(m.fase * 1.2) * 2.5;
    const cy = Math.round(my - 11 * s + fl);
    topoY = cy - Math.round(9 * s);
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 6 * s), Math.round(cy - 8 * s), Math.round(12 * s), Math.round(15 * s));
    c.fillStyle = cor;
    c.fillRect(Math.round(mx - 5 * s), Math.round(cy - 7 * s), Math.round(10 * s), Math.round(13 * s));
    c.fillStyle = claro;
    c.fillRect(Math.round(mx - 3 * s), Math.round(cy - 6 * s), Math.round(4 * s), Math.round(9 * s));
    c.fillStyle = det;
    c.fillRect(Math.round(mx - 2 * s), Math.round(cy - 10 * s), Math.round(4 * s), 3);
    // Olhos luminosos
    c.fillStyle = '#ffffff';
    c.fillRect(mx - 3, cy - 2, 2, 3);
    c.fillRect(mx + 1, cy - 2, 2, 3);
  } else if (m.tipo === 'yeti_baixo') {
    // Yeti-Baixo grandalhão peludo dos Picos
    const passo = Math.sin(m.fase) * 1.5;
    const baseY = Math.round(my - Math.abs(passo));
    topoY = baseY - Math.round(21 * s);
    // Corpo enorme peludo
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 10 * s), Math.round(baseY - 19 * s), Math.round(20 * s), Math.round(18 * s));
    c.fillStyle = cor;
    c.fillRect(Math.round(mx - 9 * s), Math.round(baseY - 18 * s), Math.round(18 * s), Math.round(16 * s));
    c.fillStyle = escuro;
    c.fillRect(Math.round(mx - 9 * s), Math.round(baseY - 6 * s), Math.round(18 * s), Math.round(4 * s));
    // Braço de baixo nas costas (detalhe musical)
    c.fillStyle = '#78350f';
    c.fillRect(Math.round(mx + 7 * s), Math.round(baseY - 22 * s), 3, Math.round(14 * s));
    // Rosto azul-gelo + olhos ferozes
    c.fillStyle = '#38bdf8';
    c.fillRect(Math.round(mx - 6 * s), Math.round(baseY - 15 * s), Math.round(12 * s), Math.round(6 * s));
    c.fillStyle = '#0f172a';
    c.fillRect(mx - 4, Math.round(baseY - 13 * s), 2.5, 2.5);
    c.fillRect(mx + 1.5, Math.round(baseY - 13 * s), 2.5, 2.5);
    // Chifres de gelo
    c.fillStyle = det;
    c.fillRect(Math.round(mx - 8 * s), Math.round(baseY - 22 * s), 3, 4);
    c.fillRect(Math.round(mx + 5 * s), Math.round(baseY - 22 * s), 3, 4);
  } else if (m.tipo === 'lobo_corda') {
    // Lobo das Cordas ágil
    const passo = Math.sin(m.fase * 1.4) * 1.5;
    const baseY = Math.round(my - Math.abs(passo));
    topoY = baseY - Math.round(15 * s);
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 8 * s), Math.round(baseY - 12 * s), Math.round(16 * s), Math.round(10 * s));
    c.fillStyle = cor;
    c.fillRect(Math.round(mx - 7 * s), Math.round(baseY - 11 * s), Math.round(14 * s), Math.round(8 * s));
    // Orelhas pontudas
    c.fillStyle = CONT;
    c.fillRect(Math.round(mx - 7 * s), Math.round(baseY - 15 * s), 4, 4);
    c.fillRect(Math.round(mx + 3 * s), Math.round(baseY - 15 * s), 4, 4);
    c.fillStyle = claro;
    c.fillRect(Math.round(mx - 6 * s), Math.round(baseY - 14 * s), 2, 3);
    c.fillRect(Math.round(mx + 4 * s), Math.round(baseY - 14 * s), 2, 3);
    // Olhos amarelos
    c.fillStyle = '#fde047';
    c.fillRect(mx - 4, Math.round(baseY - 9 * s), 2.5, 2.5);
    c.fillRect(mx + 1.5, Math.round(baseY - 9 * s), 2.5, 2.5);
  } else if (m.landId && m.landId !== 'land_pantano' && m.landId !== 'land_deserto' && m.landId !== 'land_picos' && m.landId !== 'land_bosque') {
    // Criaturas dos novos gêneros: silhuetas e sinais musicais de 8 a 16 pixels.
    const voo = Math.sin(m.fase * 2) * 2;
    const X = Math.round(mx - 8 * s), Y = Math.round(my - 14 * s + voo);
    topoY = Y;
    c.fillStyle = CONT; c.fillRect(X, Y, 16 * s, 14 * s);
    c.fillStyle = escuro; c.fillRect(X + s, Y + s, 14 * s, 12 * s);
    c.fillStyle = cor; c.fillRect(X + 2 * s, Y + 2 * s, 12 * s, 9 * s);
    c.fillStyle = claro; c.fillRect(X + 3 * s, Y + 2 * s, 3 * s, 5 * s);
    c.fillStyle = '#fff'; c.fillRect(X + 4 * s, Y + 6 * s, 2 * s, 2 * s); c.fillRect(X + 10 * s, Y + 6 * s, 2 * s, 2 * s);
    c.fillStyle = det;
    if (m.tipo.includes('triangulo') || m.tipo.includes('setima')) {
      c.fillRect(X + 7 * s, Y - 5 * s, 2 * s, 7 * s); c.fillRect(X + 5 * s, Y - 5 * s, 6 * s, 2 * s);
    } else if (m.tipo.includes('baixo') || m.tipo.includes('riff') || m.tipo.includes('bandolim')) {
      c.fillRect(X - 3 * s, Y + 4 * s, 4 * s, 7 * s); c.fillRect(X + 15 * s, Y + 4 * s, 4 * s, 7 * s);
    } else if (m.tipo.includes('contratempo') || m.tipo.includes('shuffle') || m.tipo.includes('sincopa')) {
      c.fillRect(X + 3 * s, Y - 4 * s, 3 * s, 5 * s); c.fillRect(X + 10 * s, Y - 7 * s, 3 * s, 8 * s);
    } else {
      c.fillRect(X + 5 * s, Y - 4 * s, 6 * s, 5 * s);
    }
  } else {
    // Slime-Nota clássico aprimorado
    const sq = Math.sin(m.fase);
    const mw = (14 + sq * 1.5) * s;
    const mh = (11 - sq * 1.5) * s;
    const pulo = Math.max(0, sq) * 3;
    const X = Math.round(mx - mw / 2);
    const Y = Math.round(my - mh - pulo);
    topoY = Y - 6;
    c.fillStyle = CONT;
    c.fillRect(X - 1, Y + 1, mw + 2, mh);
    c.fillRect(X + 1, Y - 1, mw - 2, 3);
    c.fillStyle = cor;
    c.fillRect(X, Y + 1, mw, mh - 1);
    c.fillRect(X + 2, Y, mw - 4, 2);
    if (m.hit <= 0) {
      c.fillStyle = escuro;
      c.fillRect(X, Y + mh - 3, mw, 2);
      c.fillStyle = claro;
      c.fillRect(X + 2, Y + 2, 3, 2);
    }
    const oy = Y + Math.round(mh / 2) - 1;
    c.fillStyle = ehNoite ? '#ffe082' : '#fff';
    c.fillRect(mx - 5, oy, 4, 4);
    c.fillRect(mx + 1, oy, 4, 4);
    c.fillStyle = ehNoite ? '#d50000' : CONT;
    c.fillRect(mx - 3, oy + 1, 2, 3);
    c.fillRect(mx + 3, oy + 1, 2, 3);
    c.fillStyle = CONT;
    c.fillRect(mx + 3, Y - 6, 1, 6);
    c.fillRect(mx + 1, Y - 2, 3, 2);
  }

  }

  // Faíscas douradas leves no Elite
  if (m.elite) {
    const t = agora / 260;
    for (let i = 0; i < 2; i++) {
      const a = t + i * 3.14;
      const fx = Math.round(mx + Math.cos(a) * 9 * s);
      const fy = Math.round(my - 8 * s + Math.sin(a * 1.3) * 6 * s);
      c.fillStyle = i === 0 ? '#fef9c3' : '#facc15';
      c.fillRect(fx, fy, 2, 2);
    }
  }

  // Aviso de investida (!)
  if (!m.armadoExplodir && m.cargaT > 0) {
    c.font = 'bold 8px sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#fef08a';
    c.fillText('!', mx, topoY - 12);
  }

  // Estrelinhas de atordoamento
  if (m.atordoado > 0) {
    const sa = agora / 120;
    c.fillStyle = '#fde047';
    c.fillRect(mx + Math.cos(sa) * 6 - 1, topoY - 2 + Math.sin(sa) * 2, 2, 2);
    c.fillRect(mx + Math.cos(sa + 3.14) * 6 - 1, topoY - 2 + Math.sin(sa + 3.14) * 2, 2, 2);
  }

  // BARRA DE VIDA: aparece apenas quando toma dano e some após alguns segundos sem dano
  const mostrarBarra = m.barraVidaT > 0 && m.hp < m.max;
  if (mostrarBarra) {
    const bw = m.elite ? 22 : 16;
    const bx = Math.round(mx - bw / 2);
    const by = topoY - 4;
    c.fillStyle = CONT;
    c.fillRect(bx - 1, by - 1, bw + 2, 4);
    c.fillStyle = '#3b1c1c';
    c.fillRect(bx, by, bw, 2);
    c.fillStyle = m.elite ? '#facc15' : '#ef4444';
    c.fillRect(bx, by, Math.max(1, Math.round((bw * Math.max(0, m.hp)) / Math.max(1, m.max))), 2);
  }

  // Tag "Nv X" sempre visível acima da cabeça de todo monstro (dourada se Elite, roxa se Guarda de Boss)
  const labelNv = m.cofreMaestro ? 'Cofre do Maestro' : m.guardaBoss
    ? (m.runBoss && m.runBoss > 1 ? `R${m.runBoss} Nv ${m.nivel}` : `Nv ${m.nivel}`)
    : m.elite
      ? `★ Nv ${m.nivel}`
      : `Nv ${m.nivel}`;
  c.font = 'bold 5.5px sans-serif';
  c.textAlign = 'center';
  const tw = c.measureText(labelNv).width + 5;
  const ly = mostrarBarra ? topoY - 12 : topoY - 7;
  c.fillStyle = m.guardaBoss
    ? ((m.alertaBossT || 0) > 0 ? 'rgba(136,19,55,0.9)' : 'rgba(59,7,100,0.85)')
    : m.elite
      ? 'rgba(92,56,4,0.88)'
      : 'rgba(20,14,12,0.72)';
  c.fillRect(Math.round(mx - tw / 2), ly, tw, 7);
  c.fillStyle = m.guardaBoss ? '#f5d0fe' : m.elite ? '#fde047' : '#e2e8f0';
  c.fillText(labelNv, mx, ly + 5.5);
}
