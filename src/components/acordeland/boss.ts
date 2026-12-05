import { xpParaNivel } from './atributos';
// Sistema de Bosses musicais por Land (Pântano, Deserto e Picos do Eco) + desenho leve e imponente em canvas.
// Suporta Runs infinitas (renasce em 30s mais forte, reset após 5 min sem ataques), escala pelo poder somado
// do grupo na arena, Baú Especial de Fragmentos de Armadura e Estrelas de Boss.

import { armasDaClasse, type ArmaDef, type ClasseId, type Raridade } from './classes';
import { bolha } from './desenho';
import { obterArenaBoss, type LandId } from './lands';
import { desenharIcone } from './icones';
import { desenharBossVaelmor } from './monstrosVaelmor';

export type BossAtaque =
  | 'idle'
  | 'circulo'
  | 'ondas'
  | 'invocar'
  | 'pocas'
  | 'silencio'
  | 'cone'
  | 'espiral'
  | 'chuva'
  | 'cruz';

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
  poderRef: number;
  danoBase: number;
  velocidade: number;
  ataques: BossAtaque[];
  repeteEco?: boolean;
  conceitoMusical: string;
};

export const LANDS_COM_BOSS: LandId[] = ['land_pantano', 'land_deserto', 'land_picos', 'land_baiao', 'land_pop', 'land_rock', 'land_blues', 'land_reggae', 'land_bossa', 'land_choro'];

export function ehLandComBoss(id: string): id is LandId {
  return LANDS_COM_BOSS.includes(id as LandId);
}

const BOSS_RAINHA_DESAFINADA: BossDef = {
  id: 'rainha_desafinada',
  landId: 'land_pantano',
  nome: 'Rainha Desafinada',
  titulo: 'Soberana do Pântano',
  icone: 'flor',
  cor: '#7e22ce',
  corClaro: '#a3e635',
  corEscura: '#3b0764',
  corDetalhe: '#d9f99d',
  nivel: 9,
  hpBase: 1350,
  hpPorJogador: 620,
  poderRef: 1300,
  danoBase: 19,
  velocidade: 36,
  ataques: ['pocas', 'ondas', 'invocar'],
  conceitoMusical: 'Dissonância & Trítono: tensão harmônica (como no acorde G7) que exige resolução na tônica.',
};

const BOSS_GOLEM_SILENCIO: BossDef = {
  id: 'golem_silencio',
  landId: 'land_deserto',
  nome: 'Golem do Silêncio',
  titulo: 'Colosso da Pausa Eterna',
  icone: 'pedra',
  cor: '#d97706',
  corClaro: '#fcd34d',
  corEscura: '#78350f',
  corDetalhe: '#ef4444',
  nivel: 14,
  hpBase: 2050,
  hpPorJogador: 940,
  poderRef: 2300,
  danoBase: 26,
  velocidade: 30,
  ataques: ['silencio', 'circulo', 'ondas', 'invocar'],
  conceitoMusical: 'Pausa Musical: silêncio medido no compasso que dá respiro e destaque ao groove.',
};

const BOSS_DRAGAO_ECO: BossDef = {
  id: 'dragao_eco',
  landId: 'land_picos',
  nome: 'Dragão do Eco',
  titulo: 'Guardião dos Picos',
  icone: 'monstro',
  cor: '#0284c7',
  corClaro: '#7dd3fc',
  corEscura: '#0c4a6e',
  corDetalhe: '#facc15',
  nivel: 19,
  hpBase: 2750,
  hpPorJogador: 1180,
  poderRef: 3400,
  danoBase: 32,
  velocidade: 38,
  ataques: ['cone', 'circulo', 'ondas', 'invocar'],
  repeteEco: true,
  conceitoMusical: 'Ostinato e Delay: motivo repetido em camadas que amplia a textura da música.',
};

const BOSS_MAESTRO_CAOS: BossDef = {
  id: 'maestro_caos',
  landId: 'land_picos',
  nome: 'Maestro do Caos',
  titulo: 'Regente da Dissonância',
  icone: 'coroa',
  cor: '#9333ea',
  corClaro: '#f472b6',
  corEscura: '#4c1d95',
  corDetalhe: '#facc15',
  nivel: 18,
  hpBase: 2350,
  hpPorJogador: 1020,
  poderRef: 3200,
  danoBase: 29,
  velocidade: 37,
  ataques: ['circulo', 'ondas', 'invocar'],
  conceitoMusical: 'Modulação: trocar de tonalidade no meio da música para surpreender e elevar a energia.',
};

const BOSS_SINFONIA_FANTASMA: BossDef = {
  id: 'sinfonia_fantasma',
  landId: 'land_picos',
  nome: 'Sinfonia Fantasma',
  titulo: 'Espectro das Ruínas',
  icone: 'monstro',
  cor: '#0891b2',
  corClaro: '#a5f3fc',
  corEscura: '#164e63',
  corDetalhe: '#38bdf8',
  nivel: 18,
  hpBase: 2200,
  hpPorJogador: 960,
  poderRef: 3200,
  danoBase: 28,
  velocidade: 42,
  ataques: ['circulo', 'ondas', 'invocar'],
  conceitoMusical: 'Acorde Diminuto (º): empilha terças menores (1-3b-5b) criando clima misterioso e suspenso.',
};

const BOSS_TITA_PERCUSSAO: BossDef = {
  id: 'tita_percussao',
  landId: 'land_picos',
  nome: 'Titã da Percussão',
  titulo: 'Colosso do Ritmo',
  icone: 'tambor',
  cor: '#ea580c',
  corClaro: '#fdba74',
  corEscura: '#7c2d12',
  corDetalhe: '#fde047',
  nivel: 19,
  hpBase: 2600,
  hpPorJogador: 1080,
  poderRef: 3400,
  danoBase: 33,
  velocidade: 31,
  ataques: ['circulo', 'ondas', 'invocar'],
  conceitoMusical: 'Polirritmia e Backbeat: sobreposição de divisões rítmicas e acento forte nos tempos 2 e 4.',
};

export const BOSS_RAID_SINCOPA: BossDef = {
  id: 'maestro_sincopa_raid', landId: 'land_picos', nome: 'Maestro da Síncope',
  titulo: 'Raid coletiva do contratempo', icone: 'musica',
  cor: '#b45309', corClaro: '#fef08a', corEscura: '#78350f', corDetalhe: '#7df9e4',
  nivel: 30, hpBase: 18000, hpPorJogador: 6000, poderRef: 5000,
  danoBase: 55, velocidade: 34,
  ataques: ['cruz', 'ondas', 'silencio', 'espiral', 'invocar'],
  conceitoMusical: 'Síncope desloca o acento do tempo forte para o tempo fraco ou contratempo.',
};

const NOVOS_BOSSES: BossDef[] = [
  { id: 'rei_zabumba', landId: 'land_baiao', nome: 'Rei da Zabumba', titulo: 'Pulso do Sertão', icone: 'tambor', cor: '#b45309', corClaro: '#fbbf24', corEscura: '#713f12', corDetalhe: '#fef08a', nivel: 12, hpBase: 1800, hpPorJogador: 760, poderRef: 1900, danoBase: 22, velocidade: 35, ataques: ['circulo', 'cruz', 'ondas'], conceitoMusical: 'No baião, zabumba marca o pulso grave e triângulo subdivide o tempo.' },
  { id: 'diva_refrao', landId: 'land_pop', nome: 'Diva do Refrão', titulo: 'Voz da Cidade Neon', icone: 'microfone', cor: '#db2777', corClaro: '#f9a8d4', corEscura: '#831843', corDetalhe: '#67e8f9', nivel: 16, hpBase: 2150, hpPorJogador: 880, poderRef: 2600, danoBase: 26, velocidade: 43, ataques: ['cone', 'chuva', 'ondas'], conceitoMusical: 'O refrão repete o gancho melódico para fixar a canção na memória.' },
  { id: 'colosso_riff', landId: 'land_rock', nome: 'Colosso do Riff', titulo: 'Guardião da Montanha', icone: 'guitarra', cor: '#be123c', corClaro: '#fda4af', corEscura: '#4c0519', corDetalhe: '#fbbf24', nivel: 20, hpBase: 2850, hpPorJogador: 1120, poderRef: 3700, danoBase: 34, velocidade: 32, ataques: ['cruz', 'espiral', 'circulo'], conceitoMusical: 'Riff é um motivo curto e repetido; no rock, o backbeat acentua 2 e 4.' },
  { id: 'lamento_blue_note', landId: 'land_blues', nome: 'Lamento da Blue Note', titulo: 'Voz do Pântano Azul', icone: 'musica', cor: '#1d4ed8', corClaro: '#93c5fd', corEscura: '#172554', corDetalhe: '#38bdf8', nivel: 23, hpBase: 3200, hpPorJogador: 1300, poderRef: 4300, danoBase: 38, velocidade: 40, ataques: ['pocas', 'cone', 'espiral'], conceitoMusical: 'Blue note é a quinta diminuta expressiva sobre a pentatônica menor.' },
  { id: 'guardiao_contratempo', landId: 'land_reggae', nome: 'Guardião do Contratempo', titulo: 'Pulso da Ilha', icone: 'tambor', cor: '#15803d', corClaro: '#86efac', corEscura: '#14532d', corDetalhe: '#fde047', nivel: 26, hpBase: 3600, hpPorJogador: 1450, poderRef: 5100, danoBase: 42, velocidade: 39, ataques: ['ondas', 'invocar', 'cruz'], conceitoMusical: 'No reggae, a guitarra destaca o contratempo entre os pulsos do compasso.' },
  { id: 'aurora_setima', landId: 'land_bossa', nome: 'Aurora da Sétima Maior', titulo: 'Voz das Nuvens', icone: 'brilho', cor: '#0891b2', corClaro: '#cffafe', corEscura: '#155e75', corDetalhe: '#f9a8d4', nivel: 29, hpBase: 4000, hpPorJogador: 1600, poderRef: 5900, danoBase: 46, velocidade: 44, ataques: ['silencio', 'chuva', 'cone'], conceitoMusical: 'A bossa nova combina batida sincopada e acordes com sétima maior e nona.' },
  { id: 'mestre_contracanto', landId: 'land_choro', nome: 'Mestre do Contracanto', titulo: 'Voz da Mata', icone: 'musica', cor: '#4d7c0f', corClaro: '#d9f99d', corEscura: '#365314', corDetalhe: '#fbbf24', nivel: 32, hpBase: 4500, hpPorJogador: 1800, poderRef: 6800, danoBase: 50, velocidade: 47, ataques: ['espiral', 'invocar', 'chuva'], conceitoMusical: 'No choro, contracanto é a segunda melodia que dialoga com a principal.' },
];

export const BOSSES_POR_LAND: Record<LandId, BossDef[]> = {
  land_gold: [],
  land_bosque: [],
  land_pantano: [BOSS_RAINHA_DESAFINADA],
  land_deserto: [BOSS_GOLEM_SILENCIO],
  land_picos: [BOSS_DRAGAO_ECO, BOSS_MAESTRO_CAOS, BOSS_SINFONIA_FANTASMA, BOSS_TITA_PERCUSSAO, BOSS_RAID_SINCOPA],
  ...Object.fromEntries(NOVOS_BOSSES.map(b => [b.landId, [b]])) as Record<typeof NOVOS_BOSSES[number]['landId'], BossDef[]>,
};

export const BOSSES_LISTA: BossDef[] = [
  BOSS_DRAGAO_ECO,
  BOSS_TITA_PERCUSSAO,
  BOSS_MAESTRO_CAOS,
  BOSS_SINFONIA_FANTASMA,
  BOSS_GOLEM_SILENCIO,
  BOSS_RAINHA_DESAFINADA,
  ...NOVOS_BOSSES,
  BOSS_RAID_SINCOPA,
];

const BOSSES_POR_ID = new Map(BOSSES_LISTA.map(b => [b.id, b]));

export const BOSS_RESPAWN_SEG = 30; // renasce em 30s com +run
export const BOSS_RESET_INATIVIDADE_MS = 5 * 60 * 1000; // 5 minutos sem ataques -> run volta a 1
export const RAIO_AREA_BOSS = 295; // cobre a arena ampliada (240px) + margem de entrada
export const BOSS_RAIO_HIT = 38;

// ===== ESCALA DE RUN E PODER DO GRUPO =====
export function multHpRun(run: number): number {
  const r = Math.max(1, Math.floor(run || 1));
  return Math.pow(1.25, r - 1);
}

export function multDanoRun(run: number): number {
  const r = Math.max(1, Math.floor(run || 1));
  return Math.pow(1.15, r - 1);
}

export function fatorCdRun(run: number): number {
  const r = Math.max(1, Math.floor(run || 1));
  return Math.max(0.32, Math.pow(0.92, r - 1));
}

export function multVelMovRun(run: number): number {
  const r = Math.max(1, Math.floor(run || 1));
  return Math.min(1.85, 1 + (r - 1) * 0.05);
}

export function obterAtaquesDisponiveisBoss(def: BossDef, run: number): BossAtaque[] {
  const lista: BossAtaque[] = [...def.ataques];
  if (run >= 4) lista.push('espiral');
  if (run >= 7) lista.push('chuva');
  if (run >= 10) lista.push('cruz');
  return lista;
}

// ===== ESTRELAS DE BOSS =====
export type EstrelasBoss = Record<string, number>;

export type DestaqueEstrelaBoss = {
  bossId: string;
  total: number;
  icone: string;
  nome: string;
  nivel: number;
};

export function normalizarEstrelasBoss(raw: unknown): EstrelasBoss {
  const out: EstrelasBoss = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const n = Math.floor(Number(v) || 0);
    if (k && Number.isFinite(n) && n > 0) {
      out[String(k).slice(0, 40)] = Math.min(100000, n);
    }
  }
  return out;
}

export function totalEstrelasBoss(estrelas?: EstrelasBoss | null): number {
  if (!estrelas) return 0;
  let soma = 0;
  for (const v of Object.values(estrelas)) {
    const n = Math.floor(Number(v) || 0);
    if (n > 0) soma += n;
  }
  return soma;
}

// Retorna o boss de maior nível em que o jogador já tem estrela (desempate por maior total de estrelas)
export function obterDestaqueEstrelasBoss(estrelas?: EstrelasBoss | null): DestaqueEstrelaBoss | null {
  if (!estrelas) return null;
  let melhor: DestaqueEstrelaBoss | null = null;
  for (const [bossId, val] of Object.entries(estrelas)) {
    const total = Math.floor(Number(val) || 0);
    if (total <= 0) continue;
    const def = BOSSES_POR_ID.get(bossId);
    const nivel = def?.nivel || 1;
    const icone = def?.icone || 'coroa';
    const nome = def?.nome || bossId;
    if (
      !melhor ||
      nivel > melhor.nivel ||
      (nivel === melhor.nivel && total > melhor.total)
    ) {
      melhor = { bossId, total, icone, nome, nivel };
    }
  }
  return melhor;
}

// ===== BAÚ ESPECIAL DO BOSS =====
export type BauBossEspecial = {
  id: string;
  landId: LandId;
  x: number;
  y: number;
  run: number;
  bossNome: string;
  cor: string;
  corClaro: string;
  vida: number;
  fase: number;
};

export function calcularConteudoBauBoss(run: number): {
  fragmentos: number;
  especiais: number;
  moedas: number;
  chanceItemRaid: number;
} {
  const r = Math.max(1, Math.floor(run || 1));
  const fragmentos = 3 + Math.floor((r - 1) * 1.4) + Math.floor(Math.random() * 2);
  const especiais = r >= 3 ? Math.floor((r - 1) / 3) + (Math.random() < 0.25 ? 1 : 0) : 0;
  const moedas = 90 + (r - 1) * 65;
  const chanceItemRaid = Math.min(0.95, 0.4 + (r - 1) * 0.1);
  return { fragmentos, especiais, moedas, chanceItemRaid };
}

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
  abertura: number;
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
  raidId?: string;
  bossIdx: number;
  run: number;
  poderGrupo: number;
  ultimoAtaqueEm: number;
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
  espiralRest: number;
  espiralTick: number;
  espiralAng: number;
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
  raidId?: string;
  vivo: boolean;
  nome: string;
  titulo?: string;
  conjunto?: string;
  conceitoMusical?: string;
  nivel?: number;
  run: number;
  poderGrupo: number;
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
  raidId?: string;
  hp: number;
  hpMax: number;
  x: number;
  y: number;
  ataque: BossAtaque;
  fase: 1 | 2;
  bossIdx: number;
  run: number;
  poderGrupo: number;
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

// HP proporcional ao poder somado de quem luta na arena e crescente com a run
export function calcularHpMaxBoss(
  bossIdx: number,
  poderGrupo: number,
  landId: LandId = 'land_picos',
  run = 1,
): number {
  const def = obterBossDefPorLand(landId, bossIdx);
  const poderEfetivo = Math.max(def.poderRef * 0.65, Number(poderGrupo) || def.poderRef);
  const fatorPoder = Math.min(45, poderEfetivo / Math.max(100, def.poderRef));
  return Math.max(300, Math.round(def.hpBase * multHpRun(run) * fatorPoder));
}

// Dano proporcional ao poder do grupo (suavizado para não virar hit-kill instantâneo em PT) + run + fase
export function calcularDanoBoss(b: BossEstado, multBase = 1): number {
  const def = obterBossDefPorLand(b.landId, b.bossIdx);
  const poderEfetivo = Math.max(def.poderRef * 0.65, Number(b.poderGrupo) || def.poderRef);
  const fatorPoder = Math.max(0.75, Math.min(6.5, Math.pow(poderEfetivo / Math.max(100, def.poderRef), 0.45)));
  const fatorFase = b.fase === 2 ? 1.22 : 1;
  return Math.max(5, Math.round(def.danoBase * multBase * fatorPoder * multDanoRun(b.run) * fatorFase));
}

export function criarEstadoBoss(bossIdx = 0, landId: LandId = 'land_picos'): BossEstado {
  const def = obterBossDefPorLand(landId, bossIdx);
  const arena = obterArenaBoss(landId);
  const hpMax = calcularHpMaxBoss(bossIdx, def.poderRef, landId, 1);
  return {
    landId,
    bossIdx,
    run: 1,
    poderGrupo: def.poderRef,
    ultimoAtaqueEm: 0,
    x: arena.x,
    y: arena.y,
    tx: arena.x,
    ty: arena.y,
    hp: hpMax,
    hpMax,
    escalaJogadores: 1,
    fase: 1,
    ataque: 'idle',
    ataqueSeq: 0,
    ataqueTimer: 0,
    cdAtaque: 2.2,
    ondaExtraFeita: false,
    espiralRest: 0,
    espiralTick: 0,
    espiralAng: 0,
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

export function renascerBoss(
  b: BossEstado,
  proximoIdx: number,
  jogadoresPerto = 1,
  poderGrupo?: number,
  runDestino?: number,
): void {
  const lista = BOSSES_POR_LAND[b.landId];
  const tam = Math.max(1, lista.length);
  const idxValido = ((proximoIdx % tam) + tam) % tam;
  const def = obterBossDefPorLand(b.landId, idxValido);
  const arena = obterArenaBoss(b.landId);
  const escala = Math.max(1, jogadoresPerto);
  const novaRun = Math.max(1, Math.floor(runDestino ?? b.run));
  const poderUso = Math.max(def.poderRef * 0.65, Number(poderGrupo) || def.poderRef);
  const hpMax = calcularHpMaxBoss(idxValido, poderUso, b.landId, novaRun);
  b.bossIdx = idxValido;
  b.run = novaRun;
  b.poderGrupo = poderUso;
  b.ultimoAtaqueEm = performance.now();
  b.x = arena.x;
  b.y = arena.y;
  b.tx = arena.x;
  b.ty = arena.y;
  b.hp = hpMax;
  b.hpMax = hpMax;
  b.escalaJogadores = escala;
  b.fase = 1;
  b.ataque = 'idle';
  b.ataqueTimer = 0;
  b.cdAtaque = Math.max(0.9, 2.0 * fatorCdRun(novaRun));
  b.ondaExtraFeita = false;
  b.espiralRest = 0;
  b.espiralTick = 0;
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
  b.espiralRest = 0;
}

export function adicionarAvisosCirculoBoss(
  b: BossEstado,
  pontos: [number, number][],
  tipo: TipoAvisoBoss = 'dano',
  ehEco = false,
): void {
  const def = obterBossDefPorLand(b.landId, b.bossIdx);
  const multTipo = tipo === 'silencio' ? 0.9 : tipo === 'poca' ? 0.78 : ehEco ? 0.85 : 1;
  const dano = calcularDanoBoss(b, multTipo);
  const bonusRaioRun = Math.min(10, Math.floor((b.run - 1) / 3) * 3);
  const raio =
    (tipo === 'silencio'
      ? (b.fase === 2 ? 48 : 42)
      : tipo === 'poca'
        ? (b.fase === 2 ? 38 : 33)
        : (b.fase === 2 ? 38 : 33)) + bonusRaioRun;
  const fatorDur = Math.max(0.62, Math.pow(0.96, b.run - 1));
  const duracao = (ehEco ? 0.88 : b.fase === 2 ? 0.98 : 1.16) * fatorDur;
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

  if (def.repeteEco && !ehEco && tipo === 'dano') {
    b.ecosPendentes.push({
      espera: duracao + 0.42,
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
  const dano = calcularDanoBoss(b, (b.fase === 2 ? 1.18 : 1.05) * (ehEco ? 0.85 : 1));
  const fatorDur = Math.max(0.64, Math.pow(0.96, b.run - 1));
  const duracao = (ehEco ? 0.86 : b.fase === 2 ? 0.96 : 1.14) * fatorDur;
  b.cones.push({
    ox,
    oy,
    ang,
    alcance: (b.fase === 2 ? 148 : 132) + Math.min(36, (b.run - 1) * 4),
    abertura: b.fase === 2 ? 0.62 : 0.54,
    t: 0,
    duracao,
    dano,
    disparou: false,
    ehEco,
    cor: ehEco ? '#facc15' : '#38bdf8',
  });

  if (def.repeteEco && !ehEco) {
    b.ecosPendentes.push({
      espera: duracao + 0.46,
      tipo: 'cone',
      ox,
      oy,
      ang,
    });
  }
}

export function adicionarCruzConesBoss(b: BossEstado, ox: number, oy: number, angBase: number): void {
  const dano = calcularDanoBoss(b, 1.12);
  const duracao = Math.max(0.65, 1.02 * Math.pow(0.96, b.run - 1));
  for (let i = 0; i < 4; i++) {
    b.cones.push({
      ox,
      oy,
      ang: angBase + (i * Math.PI) / 2,
      alcance: 175 + Math.min(45, (b.run - 1) * 4),
      abertura: 0.28,
      t: 0,
      duracao,
      dano,
      disparou: false,
      ehEco: i % 2 === 1,
      cor: i % 2 === 0 ? '#f43f5e' : '#facc15',
    });
  }
}

export function adicionarPocaBoss(b: BossEstado, x: number, y: number, raio: number, danoTick: number): void {
  const limite = Math.min(12, 8 + Math.floor((b.run - 1) / 3));
  if (b.pocas.length >= limite) b.pocas.shift();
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
  const bonusQtd = Math.min(14, (b.run - 1) * 2);
  const qtd = (b.fase === 2 ? 12 : 8) + bonusQtd;
  const velRun = Math.min(1.65, 1 + (b.run - 1) * 0.06);
  const vel = (b.fase === 2 ? 132 : 112) * velRun * (ehEco ? 1.08 : 1);
  const dano = calcularDanoBoss(b, (b.fase === 2 ? 0.85 : 0.78) * (ehEco ? 0.85 : 1));
  const aplicaLento = def.id === 'rainha_desafinada';
  for (let i = 0; i < qtd; i++) {
    const a = angOffset + (i * Math.PI * 2) / qtd;
    b.notas.push({
      x: b.x,
      y: b.y - 16,
      vx: Math.cos(a) * vel,
      vy: Math.sin(a) * vel,
      vida: 2.7,
      dano,
      cor: ehEco ? '#bae6fd' : i % 2 === 0 ? def.corClaro : def.corDetalhe,
      aplicaLento,
    });
  }
  if (def.repeteEco && !ehEco) {
    b.ecosPendentes.push({
      espera: 0.68,
      tipo: 'ondas',
      ox: b.x,
      oy: b.y,
      ang: angOffset + 0.28,
    });
  }
}

export function dispararPassoEspiralBoss(b: BossEstado): void {
  const def = obterBossDefPorLand(b.landId, b.bossIdx);
  const bracos = b.run >= 7 ? 4 : 3;
  const vel = (128 + Math.min(70, (b.run - 1) * 8)) * (b.fase === 2 ? 1.12 : 1);
  const dano = calcularDanoBoss(b, 0.76);
  for (let i = 0; i < bracos; i++) {
    const a = b.espiralAng + (i * Math.PI * 2) / bracos;
    b.notas.push({
      x: b.x,
      y: b.y - 16,
      vx: Math.cos(a) * vel,
      vy: Math.sin(a) * vel,
      vida: 2.8,
      dano,
      cor: i % 2 === 0 ? def.corClaro : '#f43f5e',
      aplicaLento: def.id === 'rainha_desafinada',
    });
  }
  b.espiralAng += 0.34;
}

// Sorteio de drop de arma rara / épica / lendária ao derrotar um Boss (cresce com a run)
export function sortearDropArmaBoss(landId: LandId, classe?: ClasseId, run = 1): ArmaDef | null {
  if (!classe) return null;
  const bonus = Math.min(0.28, Math.max(0, run - 1) * 0.035);
  const r = Math.random();
  let raridade: Raridade | null = null;
  if (landId === 'land_pantano') {
    if (run >= 4 && r < 0.04 + bonus * 0.3) raridade = 'lendaria';
    else if (r < 0.1 + bonus * 0.7) raridade = 'epica';
    else if (r < 0.32 + bonus) raridade = 'rara';
  } else if (landId === 'land_deserto') {
    if (r < 0.06 + bonus * 0.45) raridade = 'lendaria';
    else if (r < 0.24 + bonus * 0.85) raridade = 'epica';
    else if (r < 0.44 + bonus) raridade = 'rara';
  } else if (landId === 'land_picos') {
    if (r < 0.12 + bonus * 0.6) raridade = 'lendaria';
    else if (r < 0.38 + bonus * 0.9) raridade = 'epica';
    else if (r < 0.54 + bonus) raridade = 'rara';
  }
  if (!raridade) return null;
  const candidatas = armasDaClasse(classe).filter(a => a.raridade === raridade);
  if (candidatas.length === 0) return null;
  return candidatas[Math.floor(Math.random() * candidatas.length)];
}

function calcularRecompensaBaseBossInterno(landId: LandId, nivelJogador: number, run = 1): {
  xp: number;
  coins: number;
  qtdItensRaid: number;
} {
  const r = Math.max(1, Math.floor(run || 1));
  const multXp = 1 + (r - 1) * 0.22;
  const multCoins = 1 + (r - 1) * 0.28;
  const extraRaid = Math.min(5, Math.floor((r - 1) / 2));

  if (landId === 'land_pantano') {
    return {
      xp: Math.round((55 + Math.min(35, nivelJogador * 1.1)) * multXp),
      coins: Math.round((160 + nivelJogador * 12) * multCoins),
      qtdItensRaid: (Math.random() < 0.45 ? 3 : 2) + extraRaid,
    };
  }
  if (landId === 'land_deserto') {
    return {
      xp: Math.round((95 + Math.min(50, nivelJogador * 1.4)) * multXp),
      coins: Math.round((260 + nivelJogador * 16) * multCoins),
      qtdItensRaid: (Math.random() < 0.5 ? 4 : 3) + extraRaid,
    };
  }
  return {
    xp: Math.round((150 + Math.min(70, nivelJogador * 1.8)) * multXp),
    coins: Math.round((390 + nivelJogador * 22) * multCoins),
    qtdItensRaid: (Math.random() < 0.55 ? 5 : 4) + extraRaid,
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

    c.globalAlpha = 0.75 * fade;
    c.strokeStyle = '#d9f99d';
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(pc.x, pc.y, pc.raio, 0, Math.PI * 2);
    c.stroke();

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

    c.fillStyle = cn.disparou
      ? (cn.ehEco ? 'rgba(250,204,21,0.55)' : 'rgba(125,211,252,0.6)')
      : (cn.ehEco ? 'rgba(250,204,21,0.18)' : 'rgba(56,189,248,0.2)');
    c.beginPath();
    c.moveTo(cn.ox, cn.oy);
    c.arc(cn.ox, cn.oy, cn.alcance, a1, a2);
    c.closePath();
    c.fill();

    if (!cn.disparou) {
      c.fillStyle = cn.ehEco
        ? `rgba(250,204,21,${(0.2 + p * 0.4).toFixed(2)})`
        : `rgba(14,165,233,${(0.2 + p * 0.42).toFixed(2)})`;
      c.beginPath();
      c.moveTo(cn.ox, cn.oy);
      c.arc(cn.ox, cn.oy, cn.alcance * p, a1, a2);
      c.closePath();
      c.fill();
    }

    const pulso = Math.sin(agora / 60) > 0;
    c.strokeStyle = cn.disparou ? '#ffffff' : cn.ehEco ? (pulso ? '#facc15' : '#fef08a') : (pulso ? '#38bdf8' : '#e0f2fe');
    c.lineWidth = cn.disparou ? 3.5 : 2.2;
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
        ? 'rgba(56,189,248,0.22)'
        : av.tipo === 'poca'
          ? 'rgba(132,204,22,0.24)'
          : av.tipo === 'silencio'
            ? 'rgba(245,158,11,0.24)'
            : 'rgba(239,68,68,0.2)';
    const corCresce =
      av.ehEco
        ? `rgba(56,189,248,${(0.2 + p * 0.4).toFixed(2)})`
        : av.tipo === 'poca'
          ? `rgba(163,230,53,${(0.22 + p * 0.38).toFixed(2)})`
          : av.tipo === 'silencio'
            ? `rgba(251,191,36,${(0.22 + p * 0.4).toFixed(2)})`
            : `rgba(244,63,94,${(0.22 + p * 0.42).toFixed(2)})`;

    c.fillStyle = av.explodiu ? 'rgba(255,255,255,0.52)' : corFundo;
    c.beginPath();
    c.arc(av.x, av.y, av.raio, 0, Math.PI * 2);
    c.fill();

    if (!av.explodiu) {
      c.fillStyle = corCresce;
      c.beginPath();
      c.arc(av.x, av.y, av.raio * p, 0, Math.PI * 2);
      c.fill();
    }

    const pulso = Math.sin(agora / 65) > 0;
    const corBorda = av.explodiu
      ? '#fef08a'
      : av.ehEco
        ? (pulso ? '#38bdf8' : '#e0f2fe')
        : av.tipo === 'poca'
          ? (pulso ? '#a3e635' : '#d9f99d')
          : av.tipo === 'silencio'
            ? (pulso ? '#f59e0b' : '#fef08a')
            : (pulso ? '#ef4444' : '#fca5a5');
    c.strokeStyle = corBorda;
    c.lineWidth = av.explodiu ? 3.2 : 2.2;
    c.beginPath();
    c.arc(av.x, av.y, av.raio, 0, Math.PI * 2);
    c.stroke();

    // Telegrafia clara no centro do círculo
    if (!av.explodiu) {
      if (av.tipo === 'silencio') {
        c.font = 'bold 9px sans-serif';
        c.textAlign = 'center';
        c.fillStyle = '#fef08a';
        desenharIcone(c, 'mudo', av.x - 5, av.y - 6, 10);
      } else {
        c.strokeStyle = corBorda;
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(av.x - 4, av.y - 4);
        c.lineTo(av.x + 4, av.y + 4);
        c.moveTo(av.x + 4, av.y - 4);
        c.lineTo(av.x - 4, av.y + 4);
        c.stroke();
      }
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

export function desenharBauBossEspecial(
  c: CanvasRenderingContext2D,
  bau: BauBossEspecial,
  agora: number,
): void {
  const bx = Math.round(bau.x);
  const by = Math.round(bau.y);
  const pulso = 0.72 + Math.sin(agora / 180 + bau.fase) * 0.28;
  const fl = Math.sin(agora / 220 + bau.fase) * 1.5;

  // Aura radiante no chão
  c.save();
  c.globalAlpha = 0.25 * pulso;
  c.fillStyle = bau.run >= 3 ? '#f472b6' : '#facc15';
  c.beginPath();
  c.ellipse(bx, by - 2, 22, 10, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 0.7 * pulso;
  c.strokeStyle = '#fef08a';
  c.lineWidth = 1.6;
  c.beginPath();
  c.ellipse(bx, by - 2, 16 + Math.sin(agora / 160) * 2, 7, 0, 0, Math.PI * 2);
  c.stroke();

  // Raio vertical de luz chamativo
  c.globalAlpha = 0.16 * pulso;
  c.fillStyle = '#fef08a';
  c.fillRect(bx - 6, by - 46, 12, 42);
  c.globalAlpha = 0.26 * pulso;
  c.fillStyle = '#ffffff';
  c.fillRect(bx - 2, by - 44, 4, 40);
  c.restore();

  // Sombra
  c.fillStyle = 'rgba(0,0,0,0.4)';
  c.fillRect(bx - 11, by - 1, 22, 4);

  // Corpo do baú épico (bem maior e mais rico que baú comum)
  const cy = Math.round(by + fl);
  c.fillStyle = '#1d120d';
  c.fillRect(bx - 11, cy - 16, 22, 16);
  c.fillStyle = bau.run >= 3 ? '#6d28d9' : '#92400e';
  c.fillRect(bx - 10, cy - 15, 20, 14);
  c.fillStyle = bau.run >= 3 ? '#9333ea' : '#b45309';
  c.fillRect(bx - 10, cy - 15, 20, 6);
  // Ferragens douradas brilhantes
  c.fillStyle = '#facc15';
  c.fillRect(bx - 10, cy - 9, 20, 2);
  c.fillRect(bx - 9, cy - 15, 2, 14);
  c.fillRect(bx + 7, cy - 15, 2, 14);
  // Fechadura com gema brilhante
  c.fillStyle = '#1d120d';
  c.fillRect(bx - 3, cy - 11, 6, 7);
  c.fillStyle = '#fef08a';
  c.fillRect(bx - 2, cy - 10, 4, 5);
  c.fillStyle = bau.run >= 3 ? '#38bdf8' : '#f43f5e';
  c.fillRect(bx - 1, cy - 9, 2, 3);

  // Faíscas subindo
  for (let i = 0; i < 3; i++) {
    const t = ((agora / 500 + i * 0.33) % 1);
    const fx = bx + Math.sin(agora / 210 + i * 2.1) * 10;
    const fy = cy - 12 - t * 22;
    c.fillStyle = i === 0 ? '#ffffff' : '#fde047';
    c.fillRect(Math.round(fx), Math.round(fy), 2, 2);
  }

  // Etiqueta flutuante
  c.font = 'bold 6.5px sans-serif';
  c.textAlign = 'center';
  const txt = `Baú do Boss (Run ${bau.run})`;
  const tw = c.measureText(txt).width + 10;
  c.fillStyle = 'rgba(20,12,32,0.92)';
  c.fillRect(bx - tw / 2, cy - 30, tw, 10);
  c.fillStyle = '#facc15';
  c.fillRect(bx - tw / 2, cy - 20, tw, 1.5);
  c.fillStyle = '#fef08a';
  c.fillText(txt, bx, cy - 22.5);
}

export function desenharPedestalRespawnBoss(c: CanvasRenderingContext2D, b: BossEstado, agora: number): void {
  if (!b.morto) return;
  const arena = obterArenaBoss(b.landId);
  const cx = Math.round(arena.x);
  const cy = Math.round(arena.y);
  const pulso = 0.3 + Math.sin(agora / 300) * 0.14;
  c.save();
  c.strokeStyle = `rgba(192,132,252,${pulso.toFixed(2)})`;
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(cx, cy, 30, 0, Math.PI * 2);
  c.stroke();
  c.font = 'bold 7.5px sans-serif';
  c.textAlign = 'center';
  const def = obterBossDefPorLand(b.landId, b.bossIdx);
  const txt = `${def.nome} · Run ${b.run} em ${formatarTempoRespawn(b.respawn)}`;
  const tw = c.measureText(txt).width + 12;
  c.fillStyle = 'rgba(20,14,32,0.92)';
  c.fillRect(cx - tw / 2, cy - 13, tw, 13);
  c.fillStyle = '#facc15';
  c.fillRect(cx - tw / 2, cy, tw, 1.5);
  c.fillStyle = '#e9d5ff';
  c.fillText(txt, cx, cy - 4);
  c.restore();
}

export function desenharBoss(c: CanvasRenderingContext2D, b: BossEstado, agora: number): void {
  if (b.morto) return;
  const def = obterBossDefPorLand(b.landId, b.bossIdx);
  const flutua = Math.sin(agora / 210) * 3.5;
  const x = Math.round(b.x);
  const y = Math.round(b.y);
  const flash = b.hit > 0;
  const furia = b.fase === 2;
  const atacando = b.ataque !== 'idle';
  const corCorpo = flash ? '#ffffff' : def.cor;
  const corEsc = flash ? '#f8fafc' : def.corEscura;
  const corCl = flash ? '#ffffff' : def.corClaro;
  const corDet = flash ? '#ffffff' : def.corDetalhe;
  const CONT = '#140c18';

  // Sombra monumental no chão
  c.fillStyle = 'rgba(0,0,0,0.44)';
  c.beginPath();
  c.ellipse(x, y, 28, 9, 0, 0, Math.PI * 2);
  c.fill();

  // Aura animada multicamada (cresce com fase 2, cast e Run alta!)
  const pulsoAura = Math.sin(agora / 120) * 3.5;
  const raioAura = 30 + pulsoAura + (furia ? 4 : 0) + Math.min(8, (b.run - 1) * 1.2);
  c.save();
  c.globalAlpha = furia ? 0.28 : atacando ? 0.24 : 0.16;
  c.fillStyle = furia ? '#ef4444' : b.run >= 5 ? '#f59e0b' : def.corClaro;
  c.beginPath();
  c.ellipse(x, y - 3, raioAura, raioAura * 0.42, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = furia || atacando ? 0.85 : 0.45;
  c.strokeStyle = atacando ? '#facc15' : furia ? '#ef4444' : def.corClaro;
  c.lineWidth = atacando ? 2.5 : 1.8;
  c.beginPath();
  c.ellipse(x, y - 3, raioAura, raioAura * 0.42, 0, 0, Math.PI * 2);
  c.stroke();

  // Orbes / runas orbitando o boss a partir da Run 2+ ou em Fase 2
  const qtdOrbes = Math.min(6, (furia ? 2 : 0) + Math.floor((b.run - 1) / 2) + (atacando ? 2 : 0));
  for (let i = 0; i < qtdOrbes; i++) {
    const ang = agora / (furia ? 280 : 420) + (i * Math.PI * 2) / Math.max(1, qtdOrbes);
    const ox = Math.round(x + Math.cos(ang) * (raioAura - 2));
    const oy = Math.round(y - 26 + Math.sin(ang) * 11);
    c.fillStyle = i % 2 === 0 ? '#fef08a' : furia ? '#f87171' : def.corClaro;
    c.fillRect(ox - 2, oy - 2, 4, 4);
  }
  c.restore();

  // Folhas animadas Vaelmor em escala grande; o desenho atual fica como reserva.
  const imagemBoss = desenharBossVaelmor(c, def.id, x, y - 4 + flutua, agora, flash, furia, 132, b.tx < b.x);
  if (!imagemBoss) {
  // Corpo desenhado em escala 1.38x (maior, mais imponente e detalhado!)
  c.save();
  c.translate(x, Math.round(y - 3 + flutua));
  c.scale(1.38, 1.38);
  const bx = 0;
  const by = -24;
  const castTremor = atacando ? Math.sin(agora / 42) * 1.4 : 0;

  if (def.id === 'rainha_desafinada') {
    const ond = Math.sin(agora / 160) * 2;
    // Capa esvoaçante atrás
    c.fillStyle = CONT; c.fillRect(bx - 19, by - 2, 38, 28);
    c.fillStyle = corEsc; c.fillRect(bx - 18, by - 1, 36, 26);
    c.fillStyle = corCorpo; c.fillRect(bx - 12, by - 2, 24, 24);
    // Barras ondulantes no manto
    for (let i = -2; i <= 2; i++) {
      const dy = Math.round(Math.sin(agora / 140 + i) * 2);
      c.fillStyle = corEsc;
      c.fillRect(bx + i * 6 - 3, by + 23 + dy, 6, 4);
    }
    // Detalhes neon ácidos no vestido
    c.fillStyle = corCl;
    c.fillRect(bx - 3, by, 6, 21);
    c.fillRect(bx - 13, by + 17, 26, 3);
    // Gola alta real pontuda
    c.fillStyle = CONT; c.fillRect(bx - 16, by - 13, 32, 11);
    c.fillStyle = corEsc; c.fillRect(bx - 15, by - 12, 30, 9);
    c.fillStyle = corCl; c.fillRect(bx - 14, by - 12, 3, 7); c.fillRect(bx + 11, by - 12, 3, 7);
    // Rosto
    c.fillStyle = CONT; c.fillRect(bx - 9, by - 19, 18, 14);
    c.fillStyle = flash ? '#ffffff' : '#d8f3dc'; c.fillRect(bx - 8, by - 18, 16, 12);
    // Olhos brilhantes
    c.fillStyle = '#140c18'; c.fillRect(bx - 6, by - 14, 5, 4); c.fillRect(bx + 1, by - 14, 5, 4);
    c.fillStyle = atacando || furia ? '#ef4444' : '#a3e635'; c.fillRect(bx - 5, by - 13, 3, 2); c.fillRect(bx + 2, by - 13, 3, 2);
    // Coroa de espinhos pulsando
    c.fillStyle = CONT; c.fillRect(bx - 12, by - 28, 24, 10);
    c.fillStyle = corCl;
    c.fillRect(bx - 11, by - 22, 22, 4);
    c.fillRect(bx - 11, by - 27, 3, 6);
    c.fillRect(bx - 2, by - 29, 4, 8);
    c.fillRect(bx + 8, by - 27, 3, 6);
    c.fillStyle = '#c084fc'; c.fillRect(bx - 1, by - 27, 2, 4);
    // Cetro tóxico animado + orbe esquerdo
    const cy = Math.sin(agora / 130) * 3.5 + (atacando ? -4 : 0);
    c.fillStyle = CONT; c.fillRect(bx + 16, by - 16 + cy, 4, 28);
    c.fillStyle = '#4c1d95'; c.fillRect(bx + 17, by - 15 + cy, 2, 26);
    bolha(c, bx + 18, by - 18 + cy, 6, CONT);
    bolha(c, bx + 18, by - 18 + cy, 5, atacando ? '#fef08a' : corCl);
    c.fillStyle = '#ffffff'; c.fillRect(bx + 17, by - 20 + cy, 2, 2);
    bolha(c, bx - 17, by - 6 - ond, 4, CONT);
    bolha(c, bx - 17, by - 6 - ond, 3, '#c084fc');
  } else if (def.id === 'golem_silencio') {
    const resp = Math.sin(agora / 220) * 1.5;
    // Pernas maciças
    c.fillStyle = CONT; c.fillRect(bx - 16, by + 12, 13, 13); c.fillRect(bx + 3, by + 12, 13, 13);
    c.fillStyle = corEsc; c.fillRect(bx - 15, by + 13, 11, 11); c.fillRect(bx + 4, by + 13, 11, 11);
    // Torso monolítico + ombreiras que respiram
    c.fillStyle = CONT; c.fillRect(bx - 20, by - 13 + resp, 40, 27);
    c.fillStyle = corCorpo; c.fillRect(bx - 19, by - 12 + resp, 38, 25);
    c.fillStyle = corCl; c.fillRect(bx - 18, by - 12 + resp, 36, 4);
    c.fillStyle = corEsc; c.fillRect(bx - 18, by + 8 + resp, 36, 4);
    // Runas de silêncio pulsantes no peito (barra dupla de pausa)
    const brRuna = atacando ? '#ffffff' : Math.sin(agora / 120) > 0 ? '#fef08a' : corDet;
    c.fillStyle = CONT; c.fillRect(bx - 8, by - 5 + resp, 16, 13);
    c.fillStyle = brRuna;
    c.fillRect(bx - 5, by - 3 + resp, 3, 9);
    c.fillRect(bx + 2, by - 3 + resp, 3, 9);
    // Cabeça esculpida
    c.fillStyle = CONT; c.fillRect(bx - 12, by - 25 + resp, 24, 14);
    c.fillStyle = corCorpo; c.fillRect(bx - 11, by - 24 + resp, 22, 12);
    c.fillStyle = corCl; c.fillRect(bx - 10, by - 24 + resp, 20, 2);
    c.fillStyle = CONT; c.fillRect(bx - 9, by - 19 + resp, 18, 4);
    c.fillStyle = atacando || furia ? '#ef4444' : '#38bdf8'; c.fillRect(bx - 8, by - 18 + resp, 16, 2);
    // Punhos gigantes flutuantes (erguem durante ataque!)
    const pMov = Math.sin(agora / 150) * 3.5;
    const erg = atacando ? -8 : 0;
    c.fillStyle = CONT;
    c.fillRect(bx - 30 + castTremor, by - 5 + pMov + erg, 11, 16);
    c.fillRect(bx + 19 - castTremor, by - 5 - pMov + erg, 11, 16);
    c.fillStyle = corCl;
    c.fillRect(bx - 29 + castTremor, by - 4 + pMov + erg, 9, 14);
    c.fillRect(bx + 20 - castTremor, by - 4 - pMov + erg, 9, 14);
    c.fillStyle = atacando ? '#fef08a' : corDet;
    c.fillRect(bx - 27 + castTremor, by + 1 + pMov + erg, 5, 4);
    c.fillRect(bx + 22 - castTremor, by + 1 - pMov + erg, 5, 4);
  } else if (def.id === 'dragao_eco') {
    const asa = Math.sin(agora / (atacando ? 85 : 135)) * 6.5;
    const asaPonta = Math.sin(agora / (atacando ? 85 : 135) - 0.5) * 4;
    // Asas articuladas largas (2 segmentos!)
    c.fillStyle = CONT;
    c.fillRect(bx - 36, by - 16 + asa, 22, 17);
    c.fillRect(bx + 14, by - 16 + asa, 22, 17);
    c.fillRect(bx - 42, by - 12 + asa + asaPonta, 10, 12);
    c.fillRect(bx + 32, by - 12 + asa + asaPonta, 10, 12);
    c.fillStyle = corEsc;
    c.fillRect(bx - 35, by - 15 + asa, 20, 15);
    c.fillRect(bx + 15, by - 15 + asa, 20, 15);
    c.fillRect(bx - 41, by - 11 + asa + asaPonta, 8, 10);
    c.fillRect(bx + 33, by - 11 + asa + asaPonta, 8, 10);
    c.fillStyle = corCl;
    c.fillRect(bx - 33, by - 13 + asa, 16, 4);
    c.fillRect(bx + 17, by - 13 + asa, 16, 4);
    // Cauda segmentada ondulando
    const c1 = Math.sin(agora / 170) * 4;
    const c2 = Math.sin(agora / 170 - 0.9) * 6;
    c.fillStyle = CONT; c.fillRect(bx - 5 + c1, by + 16, 10, 8); c.fillRect(bx - 3 + c2, by + 22, 6, 6);
    c.fillStyle = corEsc; c.fillRect(bx - 4 + c1, by + 17, 8, 6); c.fillStyle = corCl; c.fillRect(bx - 2 + c2, by + 23, 4, 4);
    // Corpo principal escamado
    c.fillStyle = CONT; c.fillRect(bx - 16, by - 9, 32, 27);
    c.fillStyle = corCorpo; c.fillRect(bx - 15, by - 8, 30, 25);
    // Núcleo cristalino do Eco no peito (brilha forte no cast!)
    c.fillStyle = atacando ? '#fef08a' : corCl; c.fillRect(bx - 8, by - 2, 16, 15);
    c.fillStyle = furia || atacando ? '#facc15' : '#ffffff'; c.fillRect(bx - 4, by + 1, 8, 8);
    // Cabeça dracônica + chifres diapasão dourados
    c.fillStyle = CONT; c.fillRect(bx - 13, by - 24, 26, 17);
    c.fillStyle = corCorpo; c.fillRect(bx - 12, by - 23, 24, 15);
    c.fillStyle = corCl; c.fillRect(bx - 10, by - 23, 20, 3);
    c.fillStyle = CONT; c.fillRect(bx - 15, by - 33, 6, 11); c.fillRect(bx + 9, by - 33, 6, 11);
    c.fillStyle = corDet; c.fillRect(bx - 14, by - 32, 4, 9); c.fillRect(bx + 10, by - 32, 4, 9);
    // Olhos ferozes
    c.fillStyle = '#0f172a'; c.fillRect(bx - 9, by - 17, 6, 4); c.fillRect(bx + 3, by - 17, 6, 4);
    c.fillStyle = atacando || furia ? '#ef4444' : '#facc15'; c.fillRect(bx - 8, by - 16, 4, 2); c.fillRect(bx + 4, by - 16, 4, 2);
  } else if (def.id === 'tita_percussao') {
    const bat = Math.sin(agora / (atacando ? 70 : 140)) * 5;
    // Corpo tambor colossal
    c.fillStyle = CONT; c.fillRect(bx - 18, by - 12, 36, 30);
    c.fillStyle = corCorpo; c.fillRect(bx - 17, by - 11, 34, 28);
    c.fillStyle = corEsc; c.fillRect(bx - 17, by + 10, 34, 7);
    c.fillStyle = corDet; c.fillRect(bx - 18, by - 9, 36, 3); c.fillRect(bx - 18, by + 14, 36, 3);
    // Baquetas gigantes batendo no ritmo
    c.fillStyle = CONT;
    c.fillRect(bx - 26, by - 10 + bat, 8, 18);
    c.fillRect(bx + 18, by - 10 - bat, 8, 18);
    c.fillStyle = corCl;
    c.fillRect(bx - 25, by - 9 + bat, 6, 16);
    c.fillRect(bx + 19, by - 9 - bat, 6, 16);
    bolha(c, bx - 22, by - 11 + bat, 4, corDet);
    bolha(c, bx + 22, by - 11 - bat, 4, corDet);
    // Olhos acesos
    c.fillStyle = CONT; c.fillRect(bx - 11, by - 2, 8, 6); c.fillRect(bx + 3, by - 2, 8, 6);
    c.fillStyle = atacando || furia ? '#ef4444' : '#fef08a';
    c.fillRect(bx - 10, by - 1, 6, 4); c.fillRect(bx + 4, by - 1, 6, 4);
  } else if (def.id === 'sinfonia_fantasma') {
    bolha(c, bx, by + 1, 18, CONT);
    bolha(c, bx, by + 1, 16, corCorpo);
    c.fillStyle = corEsc; c.fillRect(bx - 14, by + 10, 28, 10);
    for (let i = -3; i <= 3; i++) {
      const oy = Math.sin(agora / 140 + i) * 3;
      c.fillStyle = i % 2 === 0 ? corCl : corDet;
      c.fillRect(bx + i * 4 - 2, by + 18 + oy, 4, 6);
    }
    c.fillStyle = '#ffffff'; c.fillRect(bx - 9, by - 3, 6, 7); c.fillRect(bx + 3, by - 3, 6, 7);
    c.fillStyle = atacando || furia ? '#f43f5e' : '#0f172a';
    c.fillRect(bx - 7, by - 1, 3, 4); c.fillRect(bx + 5, by - 1, 3, 4);
    const clY = Math.sin(agora / 180) * 2.5;
    c.fillStyle = corDet;
    c.fillRect(bx - 1, by - 26 + clY, 3, 12);
    c.fillRect(bx - 5, by - 16 + clY, 6, 4);
    c.fillRect(bx + 1, by - 26 + clY, 5, 3);
  } else if (def.id === 'maestro_sincopa_raid') {
    // Regente da síncope: quatro tempos, com acento luminoso no contratempo.
    c.fillStyle = CONT; c.fillRect(-21, by - 10, 42, 38);
    c.fillStyle = corEsc; c.fillRect(-20, by - 9, 40, 36);
    c.fillStyle = corCorpo; c.fillRect(-13, by - 7, 26, 31);
    c.fillStyle = corCl; c.fillRect(-2, by - 6, 4, 27);
    c.fillStyle = CONT; c.fillRect(-11, by - 26, 22, 19);
    c.fillStyle = corCl; c.fillRect(-10, by - 25, 20, 17);
    c.fillStyle = corEsc; c.fillRect(-7, by - 17, 5, 3); c.fillRect(2, by - 17, 5, 3);
    c.fillStyle = corDet;
    for (let tempo = 0; tempo < 4; tempo++) c.fillRect(-15 + tempo * 9, by + 20, 5, tempo === 1 || tempo === 3 ? 7 : 3);
    const batuta = atacando ? Math.sin(agora / 45) * 7 : Math.sin(agora / 200) * 2;
    c.fillStyle = corCl; c.fillRect(19, by - 27 + batuta, 2, 29);
    c.fillRect(17, by - 29 + batuta, 6, 4);
  } else if (NOVOS_BOSSES.some(n => n.id === def.id)) {
    const forma = NOVOS_BOSSES.findIndex(n => n.id === def.id);
    const pulso = Math.sin(agora / (130 + forma * 18)) * 2;
    // Cada guardião tem silhueta e emblema próprios, feitos só com pixels.
    c.fillStyle = CONT; c.fillRect(-20, by - 8, 40, 35);
    c.fillStyle = corEsc; c.fillRect(-19, by - 7, 38, 33);
    c.fillStyle = corCorpo; c.fillRect(-13, by - 8, 26, 31);
    c.fillStyle = corCl; c.fillRect(-12, by - 7, 5, 25);
    c.fillStyle = corDet; c.fillRect(-3, by + 1, 6, 11);
    c.fillStyle = CONT; c.fillRect(-11, by - 24, 22, 18);
    c.fillStyle = corCorpo; c.fillRect(-10, by - 23, 20, 16);
    c.fillStyle = corDet; c.fillRect(-7, by - 16, 5, 3); c.fillRect(2, by - 16, 5, 3);
    if (forma === 0) { // zabumba e triângulo
      c.fillStyle = corCl; c.fillRect(-18, by + 2, 36, 13); c.fillStyle = corEsc; c.fillRect(-16, by + 5, 32, 6);
      c.fillStyle = corDet; c.fillRect(-23, by - 15 + pulso, 3, 21); c.fillRect(20, by - 15 - pulso, 3, 21);
    } else if (forma === 1) { // holofotes do pop
      c.fillStyle = corDet; c.fillRect(-20, by - 31, 9, 8); c.fillRect(11, by - 31, 9, 8);
      c.fillStyle = corCl; c.fillRect(-16, by + 18, 32, 4); c.fillRect(19, by - 11 + pulso, 4, 24);
    } else if (forma === 2) { // ombreiras de amplificador
      c.fillStyle = corEsc; c.fillRect(-27, by - 9, 13, 25); c.fillRect(14, by - 9, 13, 25);
      c.fillStyle = corDet; c.fillRect(-25, by - 6, 9, 4); c.fillRect(16, by - 6, 9, 4);
      c.fillRect(-5, by - 31, 10, 6);
    } else if (forma === 3) { // bend azul
      c.fillStyle = corCl; c.fillRect(-21, by + 13 + pulso, 9, 4); c.fillRect(12, by + 7 - pulso, 9, 4);
      c.fillStyle = corDet; c.fillRect(-8, by - 29, 16, 3); c.fillRect(15, by - 27, 3, 22);
    } else if (forma === 4) { // palmeira e contratempo
      c.fillStyle = corCl; c.fillRect(-24, by - 25, 10, 5); c.fillRect(14, by - 25, 10, 5);
      c.fillStyle = corDet; c.fillRect(-17, by + 3 + pulso, 5, 14); c.fillRect(12, by + 3 - pulso, 5, 14);
    } else if (forma === 5) { // sétima maior nas nuvens
      c.fillStyle = corCl; c.fillRect(-23, by - 30, 46, 5); c.fillRect(-17, by - 34, 34, 5);
      c.fillStyle = corDet; c.fillRect(-5, by - 34, 10, 3); c.fillRect(-18, by + 18 + pulso, 36, 3);
    } else { // duas melodias do choro
      c.fillStyle = corCl; c.fillRect(-23, by - 20, 5, 34); c.fillRect(18, by - 20, 5, 34);
      c.fillStyle = corDet; c.fillRect(-24, by - 24 + pulso, 12, 4); c.fillRect(12, by - 24 - pulso, 12, 4);
    }
  } else {
    // Maestro do Caos
    const capaOnd = Math.sin(agora / 150) * 2;
    c.fillStyle = CONT; c.fillRect(bx - 18, by - 3, 36, 26);
    c.fillStyle = corEsc; c.fillRect(bx - 17, by - 2, 34, 24);
    c.fillStyle = corCorpo; c.fillRect(bx - 11, by - 2, 22, 22);
    c.fillStyle = corCl; c.fillRect(bx - 2, by, 4, 19);
    c.fillStyle = corDet; c.fillRect(bx - 17, by - 3, 7, 4); c.fillRect(bx + 10, by - 3, 7, 4);
    // Pontas da capa ondulando
    c.fillStyle = corEsc;
    c.fillRect(bx - 16, by + 21 + capaOnd, 6, 4);
    c.fillRect(bx + 10, by + 21 - capaOnd, 6, 4);
    // Cabeça e olhos
    c.fillStyle = CONT; c.fillRect(bx - 10, by - 16, 20, 15);
    c.fillStyle = '#1e132b'; c.fillRect(bx - 9, by - 15, 18, 13);
    c.fillStyle = atacando || furia ? '#ef4444' : '#facc15';
    c.fillRect(bx - 7, by - 10, 5, 3); c.fillRect(bx + 2, by - 10, 5, 3);
    c.fillStyle = '#ffffff';
    c.fillRect(bx - 6, by - 10, 2, 1); c.fillRect(bx + 3, by - 10, 2, 1);
    // Coroa real
    c.fillStyle = CONT; c.fillRect(bx - 10, by - 24, 20, 9);
    c.fillStyle = corDet;
    c.fillRect(bx - 9, by - 19, 18, 4);
    c.fillRect(bx - 9, by - 23, 3, 5);
    c.fillRect(bx - 2, by - 25, 4, 7);
    c.fillRect(bx + 6, by - 23, 3, 5);
    // Batuta regendo rápido no cast
    const angBat = atacando ? Math.sin(agora / 48) * 8 : Math.sin(agora / 200) * 2.5;
    c.fillStyle = '#ffffff';
    c.fillRect(bx + 15, by - 14 + angBat, 2.5, 16);
    c.fillStyle = atacando || furia ? '#ef4444' : '#facc15';
    c.fillRect(bx + 14, by - 17 + angBat, 5, 5);
  }
  c.restore();
  }

  // Etiqueta com nome, Run X e alerta claro de ataque
  c.font = 'bold 7.5px sans-serif';
  c.textAlign = 'center';
  const rotulo = b.ataque === 'circulo'
    ? 'DESVIE!'
    : b.ataque === 'pocas'
      ? 'POÇAS TÓXICAS!'
      : b.ataque === 'silencio'
        ? 'SILÊNCIO!'
        : b.ataque === 'cone'
          ? 'SOPRO DO ECO!'
          : b.ataque === 'ondas'
            ? 'ONDAS!'
            : b.ataque === 'espiral'
              ? 'ESPIRAL!'
              : b.ataque === 'chuva'
                ? 'CHUVA RÚNICA!'
                : b.ataque === 'cruz'
                  ? '✚ CRUZ DO CAOS!'
                  : b.ataque === 'invocar'
                    ? 'GUARDAS!'
                    : b.raidId ? `${def.nome} · RAID` : `${def.nome} · Run ${b.run}`;
  const tw = c.measureText(rotulo).width + 12;
  const labelY = Math.round(y - (imagemBoss ? 143 : 84) + flutua);
  c.fillStyle = atacando ? 'rgba(153,27,27,0.95)' : furia ? 'rgba(127,29,29,0.92)' : 'rgba(26,14,44,0.92)';
  c.fillRect(x - tw / 2, labelY, tw, 11);
  c.fillStyle = atacando ? '#facc15' : furia ? '#f87171' : def.corClaro;
  c.fillRect(x - tw / 2, labelY + 11, tw, 1.5);
  c.fillStyle = atacando ? '#fef08a' : furia ? '#fca5a5' : '#fde047';
  c.fillText(rotulo, x, labelY + 8.5);
}


// XP do boss proporcional ao nível do jogador: cada vitória vale uma boa fatia de um nível
// (run 1: 25–40% de um nível; cresce com a run até 120%).
export function calcularRecompensaBaseBoss(landId: LandId, nivelJogador: number, run = 1): { xp: number; coins: number; qtdItensRaid: number } {
  const base = calcularRecompensaBaseBossInterno(landId, nivelJogador, run);
  const r = Math.max(1, Math.floor(run || 1));
  const pctBase = landId === 'land_pantano' ? 0.25 : landId === 'land_deserto' ? 0.32 : 0.4;
  const pct = Math.min(1.2, pctBase + (r - 1) * 0.06);
  return { ...base, xp: Math.max(base.xp, Math.round(xpParaNivel(nivelJogador) * pct)) };
}
