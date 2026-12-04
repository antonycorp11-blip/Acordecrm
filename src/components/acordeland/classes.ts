// Sistema de Classes, Armas, Itens de Raid e Skills de Classe da Accord Land.

import {
  KITS_INSTRUMENTOS,
  obterSkillInstrumentoPorId,
  type KitInstrumento,
  type SkillDef,
} from './instrumentos';

export type ClasseId = 'espada' | 'arco' | 'cajado' | 'martelo';
export type Raridade = 'comum' | 'incomum' | 'rara' | 'epica' | 'lendaria';
export type FormatoArma =
  // Teclas (espada)
  | 'teclado_2oit'
  | 'teclado_compacto'
  | 'keytar'
  | 'sintetizador'
  | 'piano_cauda'
  // Cordas (arco)
  | 'violao'
  | 'baixo'
  | 'guitarra'
  | 'flying_v'
  | 'harpa'
  // Voz (cajado)
  | 'mic_pedestal'
  | 'mic_vintage'
  | 'megafone'
  | 'batuta'
  | 'mic_divino'
  // Batera (martelo)
  | 'baqueta'
  | 'tom'
  | 'tambor_caixa'
  | 'bumbo'
  | 'gongo';

export type ItemRaidId =
  | 'fragmento_clave'
  | 'corda_encantada'
  | 'pele_tambor'
  | 'cristal_ressonancia';

export type InventarioRaid = Record<ItemRaidId, number>;
export type CustoRaid = Partial<Record<ItemRaidId, number>>;

export type ItemRaidInfo = {
  id: ItemRaidId;
  nome: string;
  nomeCurto: string;
  icone: string;
  cor: string;
  descricao: string;
};

export type ClasseInfo = {
  id: ClasseId;
  nome: string;
  armaNome: string;
  icone: string;
  cor: string;
  corEscura: string;
  resumo: string;
  ataqueDesc: string;
  instrumentosTexto: string;
};

export type ArmaBonus = {
  critPct?: number;
  empurrao?: number;
  vidaMax?: number;
  recargaPct?: number;
  descricao: string;
};

export type ArmaDef = {
  id: string;
  classe: ClasseId;
  formato: FormatoArma;
  nome: string;
  raridade: Raridade;
  dano: number; // bônus de dano direto no ataque e skills
  velocidade: number; // multiplicador de velocidade do ataque básico (1.0 = padrão)
  alcance: number; // alcance em pixels do ataque básico
  bonus: ArmaBonus;
  cor: string;
  corDetalhe: string;
  brilho?: string;
  nivelMin: number;
  moedas: number;
  itensRaid: CustoRaid;
  notaMusical?: string;
};

export type SkillClasseId =
  | SkillDef['id']
  // Espada (Guerreiro / Teclas)
  | 'corte_staccato'
  | 'laminas_oitava'
  | 'escudo_fermata'
  | 'golpe_fortissimo'
  | 'tempestade_clave'
  // Arco (Arqueiro / Cordas)
  | 'flecha_harmonica'
  | 'chuva_notas'
  | 'armadilha_acorde'
  | 'disparo_crescendo'
  // Cajado (Mago / Voz)
  | 'orbe_melodia'
  | 'canto_curativo'
  | 'eco_arcano'
  | 'falsete_astral'
  | 'coro_celestial'
  // Martelo (Tanque / Batera)
  | 'impacto_bumbo'
  | 'batida_sismica'
  | 'ritmo_ferro'
  | 'solo_trovao'
  | 'terremoto_compasso';

export type SkillCatalogo = Omit<SkillDef, 'id'> & {
  id: SkillClasseId;
  nivelMin: number;
  moedas: number;
  itensRaid: CustoRaid;
  doInstrumento?: boolean;
};

export type ProgressoCombate = {
  classe?: ClasseId;
  armaEquipada?: string;
  armasDesbloqueadas: string[];
  skillsDesbloqueadas: string[];
  skillsEquipadas?: [string, string];
  itensRaid: InventarioRaid;
};

export const ITENS_RAID_LISTA: ItemRaidInfo[] = [
  {
    id: 'fragmento_clave',
    nome: 'Fragmento de Clave',
    nomeCurto: 'Clave',
    icone: 'nota',
    cor: '#38bdf8',
    descricao: 'Clave de Sol marca a 2ª linha como Sol; usada para forjar armas e magias.',
  },
  {
    id: 'corda_encantada',
    nome: 'Corda Encantada',
    nomeCurto: 'Corda',
    icone: 'camisa',
    cor: '#f59e0b',
    descricao: 'Cordas afinadas em quartas justas (Mi-Lá-Ré-Sol); fortalece armas de cordas.',
  },
  {
    id: 'pele_tambor',
    nome: 'Pele de Tambor Antiga',
    nomeCurto: 'Pele',
    icone: 'tambor',
    cor: '#f97316',
    descricao: 'Sustenta a marcação do surdo no 2/4 e do backbeat no 4/4; forja martelos.',
  },
  {
    id: 'cristal_ressonancia',
    nome: 'Cristal de Ressonância',
    nomeCurto: 'Cristal',
    icone: 'gema',
    cor: '#c084fc',
    descricao: 'Ressonância amplifica harmônicos naturais da voz e das magias raras.',
  },
];

export const ITENS_RAID_MAPA: Record<ItemRaidId, ItemRaidInfo> = {
  fragmento_clave: ITENS_RAID_LISTA[0],
  corda_encantada: ITENS_RAID_LISTA[1],
  pele_tambor: ITENS_RAID_LISTA[2],
  cristal_ressonancia: ITENS_RAID_LISTA[3],
};

export const INVENTARIO_RAID_VAZIO: InventarioRaid = {
  fragmento_clave: 0,
  corda_encantada: 0,
  pele_tambor: 0,
  cristal_ressonancia: 0,
};

export const RARIDADE_INFO: Record<
  Raridade,
  { nome: string; cor: string; borda: string; fundo: string }
> = {
  comum: { nome: 'Comum', cor: '#cbd5e1', borda: 'rgba(203,213,225,0.35)', fundo: 'rgba(148,163,184,0.12)' },
  incomum: { nome: 'Incomum', cor: '#4ade80', borda: 'rgba(74,222,128,0.45)', fundo: 'rgba(34,197,94,0.12)' },
  rara: { nome: 'Rara', cor: '#38bdf8', borda: 'rgba(56,189,248,0.5)', fundo: 'rgba(14,165,233,0.14)' },
  epica: { nome: 'Épica', cor: '#c084fc', borda: 'rgba(192,132,252,0.55)', fundo: 'rgba(168,85,247,0.16)' },
  lendaria: { nome: 'Lendária', cor: '#facc15', borda: 'rgba(250,204,21,0.7)', fundo: 'rgba(234,179,8,0.18)' },
};

export const CLASSES_INFO: Record<ClasseId, ClasseInfo> = {
  espada: {
    id: 'espada',
    nome: 'Guerreiro',
    armaNome: 'Teclado-Lâmina',
    icone: 'teclado',
    cor: '#38bdf8',
    corEscura: '#0c4a6e',
    resumo: 'Golpe corpo a corpo com teclado/keytar em forma de lâmina.',
    ataqueDesc: 'Corte em arco na frente do personagem',
    instrumentosTexto: 'Teclado, Piano, Órgão, Acordeon',
  },
  arco: {
    id: 'arco',
    nome: 'Arqueiro',
    armaNome: 'Arco de Cordas',
    icone: 'guitarra',
    cor: '#f59e0b',
    corEscura: '#78350f',
    resumo: 'Arco de braço de violão/guitarra que dispara notas musicais.',
    ataqueDesc: 'Dispara flecha-nota musical à distância',
    instrumentosTexto: 'Violão, Guitarra, Baixo, Ukulele, Violino',
  },
  cajado: {
    id: 'cajado',
    nome: 'Mago',
    armaNome: 'Cajado Microfone',
    icone: 'microfone',
    cor: '#c084fc',
    corEscura: '#581c87',
    resumo: 'Pedestal/microfone mágico que lança bolas de energia sonora.',
    ataqueDesc: 'Dispara bola de energia do microfone',
    instrumentosTexto: 'Canto, Voz, Coral',
  },
  martelo: {
    id: 'martelo',
    nome: 'Tanque',
    armaNome: 'Martelo Tambor',
    icone: 'tambor',
    cor: '#f97316',
    corEscura: '#7c2d12',
    resumo: 'Martelo de baqueta e tambor com pancada pesada em área.',
    ataqueDesc: 'Pancada forte em área que empurra inimigos',
    instrumentosTexto: 'Bateria, Percussão',
  },
};

export const LISTA_CLASSES: ClasseInfo[] = [
  CLASSES_INFO.espada,
  CLASSES_INFO.arco,
  CLASSES_INFO.cajado,
  CLASSES_INFO.martelo,
];

function normalizarTxt(txt?: string): string {
  return (txt || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function ehClasseValida(v: unknown): v is ClasseId {
  return v === 'espada' || v === 'arco' || v === 'cajado' || v === 'martelo';
}

export function detectarClassePorInstrumento(instrumento?: string): ClasseId | null {
  const s = normalizarTxt(instrumento);
  if (!s) return null;

  // Teclas -> Espada
  if (
    s.includes('teclado') ||
    s.includes('piano') ||
    s.includes('orgao') ||
    s.includes('acordeon') ||
    s.includes('sanfona') ||
    s.includes('sintetizador')
  ) {
    return 'espada';
  }

  // Cordas -> Arco
  if (
    s.includes('violao') ||
    s.includes('guitarra') ||
    s.includes('contrabaixo') ||
    s.includes('baixo') ||
    s.includes('ukulele') ||
    s.includes('ukelele') ||
    s.includes('violino') ||
    s.includes('cavaquinho') ||
    s.includes('viola')
  ) {
    return 'arco';
  }

  // Voz -> Cajado
  if (s.includes('canto') || s.includes('voz') || s.includes('vocal') || s.includes('coral')) {
    return 'cajado';
  }

  // Bateria / Percussão -> Martelo
  if (s.includes('bateria') || s.includes('percussao') || s.includes('batera') || s.includes('cajon')) {
    return 'martelo';
  }

  return null;
}

export const ARMAS: ArmaDef[] = [
  // ===== ESPADA / TECLAS (Teclado-Lâmina) =====
  {
    id: 'espada_clave',
    classe: 'espada',
    formato: 'teclado_2oit',
    nome: 'Teclado 2 Oitavas',
    raridade: 'comum',
    dano: 2,
    velocidade: 1.0,
    alcance: 24,
    bonus: { descricao: 'Lâmina de teclas equilibrada' },
    cor: '#cbd5e1',
    corDetalhe: '#94a3b8',
    nivelMin: 1,
    moedas: 0,
    itensRaid: {},
    notaMusical: 'Oitava: 12 semitons até repetir a mesma nota com o dobro da frequência.',
  },
  {
    id: 'espada_sustenido',
    classe: 'espada',
    formato: 'teclado_compacto',
    nome: 'Escaleta Sustenido',
    raridade: 'incomum',
    dano: 5,
    velocidade: 1.08,
    alcance: 26,
    bonus: { critPct: 4, descricao: '+4% chance de crítico' },
    cor: '#4ade80',
    corDetalhe: '#bbf7d0',
    nivelMin: 3,
    moedas: 12_000,
    itensRaid: { fragmento_clave: 1 },
    notaMusical: 'Sustenido (#): eleva qualquer nota em 1 semitom (meio tom).',
  },
  {
    id: 'espada_harmonia',
    classe: 'espada',
    formato: 'keytar',
    nome: 'Keytar da Harmonia',
    raridade: 'rara',
    dano: 9,
    velocidade: 1.14,
    alcance: 28,
    bonus: { critPct: 6, recargaPct: 5, descricao: '+6% crítico · -5% recarga' },
    cor: '#38bdf8',
    corDetalhe: '#bae6fd',
    brilho: '#7dd3fc',
    nivelMin: 5,
    moedas: 50_000,
    itensRaid: { fragmento_clave: 2, cristal_ressonancia: 1 },
    notaMusical: 'Harmonia: combinação de acordes (tríades e tétrades) que sustentam a melodia.',
  },
  {
    id: 'espada_crescendo',
    classe: 'espada',
    formato: 'sintetizador',
    nome: 'Sintetizador Crescendo',
    raridade: 'epica',
    dano: 14,
    velocidade: 1.2,
    alcance: 30,
    bonus: { critPct: 9, empurrao: 6, descricao: '+9% crítico · golpe mais firme' },
    cor: '#c084fc',
    corDetalhe: '#e879f9',
    brilho: '#d8b4fe',
    nivelMin: 8,
    moedas: 200_000,
    itensRaid: { fragmento_clave: 3, cristal_ressonancia: 2 },
    notaMusical: 'Crescendo: aumentar gradualmente a intensidade sonora até o clímax.',
  },
  {
    id: 'espada_sinfonia',
    classe: 'espada',
    formato: 'piano_cauda',
    nome: 'Piano de Cauda Sinfônico',
    raridade: 'lendaria',
    dano: 20,
    velocidade: 1.28,
    alcance: 34,
    bonus: { critPct: 12, vidaMax: 25, recargaPct: 8, descricao: '+12% crít · +25 HP · -8% recarga' },
    cor: '#facc15',
    corDetalhe: '#fef08a',
    brilho: '#fde047',
    nivelMin: 12,
    moedas: 500_000,
    itensRaid: { fragmento_clave: 5, cristal_ressonancia: 3, corda_encantada: 2 },
    notaMusical: '88 teclas cobrindo mais de 7 oitavas: harmonia e melodia juntas nas duas mãos.',
  },

  // ===== ARCO / CORDAS (Arco de Braço de Violão/Guitarra) =====
  {
    id: 'arco_acustico',
    classe: 'arco',
    formato: 'violao',
    nome: 'Arco de Violão',
    raridade: 'comum',
    dano: 2,
    velocidade: 1.0,
    alcance: 115,
    bonus: { descricao: 'Dispara notas acústicas leves' },
    cor: '#cbd5e1',
    corDetalhe: '#94a3b8',
    nivelMin: 1,
    moedas: 0,
    itensRaid: {},
    notaMusical: '6 cordas afinadas em E-A-D-G-B-E; cada casa no braço vale 1 semitom.',
  },
  {
    id: 'arco_arpejo',
    classe: 'arco',
    formato: 'baixo',
    nome: 'Arco do Baixo',
    raridade: 'incomum',
    dano: 5,
    velocidade: 1.1,
    alcance: 130,
    bonus: { critPct: 4, descricao: '+4% crítico · nota mais rápida' },
    cor: '#4ade80',
    corDetalhe: '#bbf7d0',
    nivelMin: 3,
    moedas: 12_000,
    itensRaid: { corda_encantada: 1 },
    notaMusical: 'Contrabaixo conecta ritmo e harmonia tocando a fundamental e a 5ª dos acordes.',
  },
  {
    id: 'arco_steel',
    classe: 'arco',
    formato: 'guitarra',
    nome: 'Arco Guitarra de Aço',
    raridade: 'rara',
    dano: 9,
    velocidade: 1.16,
    alcance: 145,
    bonus: { critPct: 7, empurrao: 5, descricao: '+7% crítico · nota pesada' },
    cor: '#38bdf8',
    corDetalhe: '#bae6fd',
    brilho: '#7dd3fc',
    nivelMin: 5,
    moedas: 50_000,
    itensRaid: { corda_encantada: 2, fragmento_clave: 1 },
    notaMusical: 'Power chord (1ª + 5ª justa): base pesada dos riffs de rock.',
  },
  {
    id: 'arco_overdrive',
    classe: 'arco',
    formato: 'flying_v',
    nome: 'Arco Flying-V Overdrive',
    raridade: 'epica',
    dano: 14,
    velocidade: 1.24,
    alcance: 160,
    bonus: { critPct: 10, recargaPct: 6, descricao: '+10% crítico · -6% recarga' },
    cor: '#c084fc',
    corDetalhe: '#e879f9',
    brilho: '#d8b4fe',
    nivelMin: 8,
    moedas: 200_000,
    itensRaid: { corda_encantada: 3, cristal_ressonancia: 2 },
    notaMusical: 'Pentatônica menor + bends: a linguagem clássica dos solos de rock e blues.',
  },
  {
    id: 'arco_virtuoso',
    classe: 'arco',
    formato: 'harpa',
    nome: 'Harpa do Virtuoso',
    raridade: 'lendaria',
    dano: 19,
    velocidade: 1.32,
    alcance: 178,
    bonus: { critPct: 14, recargaPct: 10, descricao: '+14% crít · -10% recarga' },
    cor: '#facc15',
    corDetalhe: '#fef08a',
    brilho: '#fde047',
    nivelMin: 12,
    moedas: 500_000,
    itensRaid: { corda_encantada: 5, cristal_ressonancia: 3, fragmento_clave: 2 },
    notaMusical: 'Arpejo completo em tétrades (7M, 9ª): cada corda soa em cascata cristalina.',
  },

  // ===== CAJADO / VOZ (Pedestal / Microfone) =====
  {
    id: 'cajado_eco',
    classe: 'cajado',
    formato: 'mic_pedestal',
    nome: 'Microfone do Eco',
    raridade: 'comum',
    dano: 2,
    velocidade: 1.0,
    alcance: 100,
    bonus: { descricao: 'Dispara bolas de energia vocal' },
    cor: '#cbd5e1',
    corDetalhe: '#94a3b8',
    nivelMin: 1,
    moedas: 0,
    itensRaid: {},
    notaMusical: 'Melodia: linha principal cantada que une altura das notas e ritmo das sílabas.',
  },
  {
    id: 'cajado_falsete',
    classe: 'cajado',
    formato: 'mic_vintage',
    nome: 'Microfone Vintage',
    raridade: 'incomum',
    dano: 5,
    velocidade: 1.08,
    alcance: 112,
    bonus: { recargaPct: 5, descricao: '-5% recarga das magias' },
    cor: '#4ade80',
    corDetalhe: '#bbf7d0',
    nivelMin: 3,
    moedas: 12_000,
    itensRaid: { cristal_ressonancia: 1 },
    notaMusical: 'Registro vocal leve e doce, marca de grandes intérpretes da Bossa Nova e MPB.',
  },
  {
    id: 'cajado_soprano',
    classe: 'cajado',
    formato: 'megafone',
    nome: 'Megafone Soprano',
    raridade: 'rara',
    dano: 9,
    velocidade: 1.14,
    alcance: 125,
    bonus: { recargaPct: 8, critPct: 5, descricao: '-8% recarga · +5% crítico' },
    cor: '#38bdf8',
    corDetalhe: '#bae6fd',
    brilho: '#7dd3fc',
    nivelMin: 5,
    moedas: 50_000,
    itensRaid: { cristal_ressonancia: 2, fragmento_clave: 1 },
    notaMusical: 'Soprano é a classificação da voz feminina mais aguda na música vocal.',
  },
  {
    id: 'cajado_opera',
    classe: 'cajado',
    formato: 'batuta',
    nome: 'Batuta de Regente',
    raridade: 'epica',
    dano: 14,
    velocidade: 1.2,
    alcance: 138,
    bonus: { recargaPct: 12, critPct: 8, descricao: '-12% recarga · +8% crítico' },
    cor: '#c084fc',
    corDetalhe: '#e879f9',
    brilho: '#d8b4fe',
    nivelMin: 8,
    moedas: 200_000,
    itensRaid: { cristal_ressonancia: 3, corda_encantada: 2 },
    notaMusical: 'A batuta marca o compasso (2/4, 3/4, 4/4) e guia a dinâmica de toda a equipe.',
  },
  {
    id: 'cajado_diva',
    classe: 'cajado',
    formato: 'mic_divino',
    nome: 'Microfone Ressonância Suprema',
    raridade: 'lendaria',
    dano: 20,
    velocidade: 1.28,
    alcance: 152,
    bonus: { recargaPct: 15, critPct: 11, vidaMax: 20, descricao: '-15% recarga · +11% crít · +20 HP' },
    cor: '#facc15',
    corDetalhe: '#fef08a',
    brilho: '#fde047',
    nivelMin: 12,
    moedas: 500_000,
    itensRaid: { cristal_ressonancia: 5, fragmento_clave: 3, pele_tambor: 2 },
    notaMusical: 'Afinação justa e apoio respiratório fazem a voz preencher o palco inteiro.',
  },

  // ===== MARTELO / BATERA (Baqueta / Tambor) =====
  {
    id: 'martelo_baqueta',
    classe: 'martelo',
    formato: 'baqueta',
    nome: 'Baqueta Pesada',
    raridade: 'comum',
    dano: 4,
    velocidade: 1.0,
    alcance: 24,
    bonus: { vidaMax: 10, descricao: '+10 HP · pancada pesada' },
    cor: '#cbd5e1',
    corDetalhe: '#94a3b8',
    nivelMin: 1,
    moedas: 0,
    itensRaid: {},
    notaMusical: 'Pulso constante é o chão da banda: sem ritmo firme, a harmonia escorrega.',
  },
  {
    id: 'martelo_bumbo',
    classe: 'martelo',
    formato: 'tom',
    nome: 'Malho de Tom-Tom',
    raridade: 'incomum',
    dano: 7,
    velocidade: 1.06,
    alcance: 26,
    bonus: { vidaMax: 20, empurrao: 6, descricao: '+20 HP · empurrão extra' },
    cor: '#4ade80',
    corDetalhe: '#bbf7d0',
    nivelMin: 3,
    moedas: 12_000,
    itensRaid: { pele_tambor: 1 },
    notaMusical: 'Viradas nos tons anunciam a chegada do refrão e renovam a energia da canção.',
  },
  {
    id: 'martelo_metronomo',
    classe: 'martelo',
    formato: 'tambor_caixa',
    nome: 'Martelo Tambor de Caixa',
    raridade: 'rara',
    dano: 12,
    velocidade: 1.12,
    alcance: 28,
    bonus: { vidaMax: 35, empurrao: 8, descricao: '+35 HP · impacto firme' },
    cor: '#38bdf8',
    corDetalhe: '#bae6fd',
    brilho: '#7dd3fc',
    nivelMin: 5,
    moedas: 50_000,
    itensRaid: { pele_tambor: 2, fragmento_clave: 1 },
    notaMusical: 'A caixa acentua os tempos 2 e 4 (backbeat) no rock, pop, funk e soul.',
  },
  {
    id: 'martelo_trovao',
    classe: 'martelo',
    formato: 'bumbo',
    nome: 'Martelo do Bumbo Trovão',
    raridade: 'epica',
    dano: 17,
    velocidade: 1.18,
    alcance: 30,
    bonus: { vidaMax: 50, empurrao: 12, critPct: 6, descricao: '+50 HP · +6% crít · tremor forte' },
    cor: '#c084fc',
    corDetalhe: '#e879f9',
    brilho: '#d8b4fe',
    nivelMin: 8,
    moedas: 200_000,
    itensRaid: { pele_tambor: 3, cristal_ressonancia: 2 },
    notaMusical: 'Bumbo e zabumba desenham o grave da síncope no baião, samba e rock.',
  },
  {
    id: 'martelo_titanico',
    classe: 'martelo',
    formato: 'gongo',
    nome: 'Gongo Compasso Titânico',
    raridade: 'lendaria',
    dano: 24,
    velocidade: 1.24,
    alcance: 34,
    bonus: { vidaMax: 75, empurrao: 16, critPct: 10, descricao: '+75 HP · +10% crít · impacto titânico' },
    cor: '#facc15',
    corDetalhe: '#fef08a',
    brilho: '#fde047',
    nivelMin: 12,
    moedas: 500_000,
    itensRaid: { pele_tambor: 5, cristal_ressonancia: 3, corda_encantada: 2 },
    notaMusical: 'Compasso organiza tempos fortes e fracos (2/4 samba, 3/4 valsa, 4/4 pop/rock).',
  },
];

const ARMAS_POR_ID: Record<string, ArmaDef> = Object.fromEntries(ARMAS.map(a => [a.id, a]));

export function armasDaClasse(classe: ClasseId): ArmaDef[] {
  return ARMAS.filter(a => a.classe === classe);
}

export function armaInicialDaClasse(classe: ClasseId): ArmaDef {
  return armasDaClasse(classe)[0];
}

export function obterArma(armaId?: string, classeFallback?: ClasseId): ArmaDef | null {
  if (armaId && ARMAS_POR_ID[armaId]) return ARMAS_POR_ID[armaId];
  if (classeFallback) return armaInicialDaClasse(classeFallback);
  return null;
}

// ===== SKILLS EXTRAS POR CLASSE =====
const SKILLS_EXTRAS: Record<string, SkillCatalogo> = {
  // --- ESPADA (Teclas) ---
  corte_staccato: {
    id: 'corte_staccato',
    nome: 'Corte Staccato',
    nomeCurto: 'Staccato',
    icone: 'espada',
    cor: '#0ea5e9',
    corClaro: '#7dd3fc',
    corEscura: '#075985',
    recarga: 2.1,
    descricao: 'Corte veloz em cone largo que empurra inimigos à frente.',
    nivelMin: 2,
    moedas: 8_000,
    itensRaid: {},
  },
  laminas_oitava: {
    id: 'laminas_oitava',
    nome: 'Lâminas de Oitava',
    nomeCurto: 'Oitava',
    icone: 'espiral',
    cor: '#2563eb',
    corClaro: '#93c5fd',
    corEscura: '#1e3a8a',
    recarga: 3.6,
    descricao: 'Giro cortante de 360° que acerta todos ao redor.',
    nivelMin: 4,
    moedas: 25_000,
    itensRaid: { fragmento_clave: 1 },
  },
  escudo_fermata: {
    id: 'escudo_fermata',
    nome: 'Escudo Fermata',
    nomeCurto: 'Fermata',
    icone: 'escudo',
    cor: '#10b981',
    corClaro: '#6ee7b7',
    corEscura: '#065f46',
    recarga: 6.0,
    descricao: 'Cura 32% da vida e afasta inimigos com pulso defensivo.',
    nivelMin: 6,
    moedas: 60_000,
    itensRaid: { fragmento_clave: 2 },
  },
  golpe_fortissimo: {
    id: 'golpe_fortissimo',
    nome: 'Golpe Fortíssimo',
    nomeCurto: 'Fortíssimo',
    icone: 'explosao',
    cor: '#7c3aed',
    corClaro: '#c4b5fd',
    corEscura: '#4c1d95',
    recarga: 4.8,
    descricao: 'Espadada poderosa que causa alto dano e atordoa.',
    nivelMin: 8,
    moedas: 120_000,
    itensRaid: { fragmento_clave: 2, cristal_ressonancia: 2 },
  },
  tempestade_clave: {
    id: 'tempestade_clave',
    nome: 'Tempestade de Clave',
    nomeCurto: 'Tempestade',
    icone: 'raio',
    cor: '#eab308',
    corClaro: '#fef08a',
    corEscura: '#854d0e',
    textoEscuro: true,
    recarga: 6.2,
    descricao: 'Dispara 8 notas cortantes em círculo ao seu redor.',
    nivelMin: 11,
    moedas: 250_000,
    itensRaid: { fragmento_clave: 4, cristal_ressonancia: 3 },
  },

  // --- ARCO (Cordas) ---
  flecha_harmonica: {
    id: 'flecha_harmonica',
    nome: 'Flecha Harmônica',
    nomeCurto: 'Harmônica',
    icone: 'espada',
    cor: '#f59e0b',
    corClaro: '#fde68a',
    corEscura: '#92400e',
    textoEscuro: true,
    recarga: 2.0,
    descricao: 'Flecha veloz que perfura todos os inimigos na linha.',
    nivelMin: 2,
    moedas: 8_000,
    itensRaid: {},
  },
  chuva_notas: {
    id: 'chuva_notas',
    nome: 'Chuva de Flechas',
    nomeCurto: 'Chuva',
    icone: 'brilho',
    cor: '#ea580c',
    corClaro: '#fdba74',
    corEscura: '#7c2d12',
    recarga: 3.8,
    descricao: 'Dispara 5 flechas musicais em leque amplo.',
    nivelMin: 5,
    moedas: 40_000,
    itensRaid: { corda_encantada: 2 },
  },
  armadilha_acorde: {
    id: 'armadilha_acorde',
    nome: 'Campo Acústico',
    nomeCurto: 'Acústico',
    icone: 'alvo',
    cor: '#0d9488',
    corClaro: '#5eead4',
    corEscura: '#115e59',
    recarga: 5.2,
    descricao: 'Cria campo musical que dá dano contínuo e desacelera inimigos.',
    nivelMin: 7,
    moedas: 90_000,
    itensRaid: { corda_encantada: 2, cristal_ressonancia: 1 },
  },
  disparo_crescendo: {
    id: 'disparo_crescendo',
    nome: 'Tiro Crescendo',
    nomeCurto: 'Crescendo',
    icone: 'brilho',
    cor: '#e11d48',
    corClaro: '#fda4af',
    corEscura: '#881337',
    recarga: 5.6,
    descricao: 'Raio perfurante de longo alcance com dano devastador.',
    nivelMin: 10,
    moedas: 220_000,
    itensRaid: { corda_encantada: 4, cristal_ressonancia: 3 },
  },

  // --- CAJADO (Voz) ---
  orbe_melodia: {
    id: 'orbe_melodia',
    nome: 'Orbe Melódico',
    nomeCurto: 'Orbes',
    icone: 'orbe',
    cor: '#a855f7',
    corClaro: '#d8b4fe',
    corEscura: '#581c87',
    recarga: 2.2,
    descricao: 'Lança 3 bolas de energia arcana em leque à frente.',
    nivelMin: 2,
    moedas: 8_000,
    itensRaid: {},
  },
  canto_curativo: {
    id: 'canto_curativo',
    nome: 'Canto Curativo',
    nomeCurto: 'Cura',
    icone: 'coracao',
    cor: '#10b981',
    corClaro: '#6ee7b7',
    corEscura: '#065f46',
    recarga: 6.0,
    descricao: 'Cura 30% da vida e aumenta sua velocidade por 4s.',
    nivelMin: 4,
    moedas: 25_000,
    itensRaid: { cristal_ressonancia: 1 },
  },
  eco_arcano: {
    id: 'eco_arcano',
    nome: 'Eco Arcano',
    nomeCurto: 'Eco',
    icone: 'brilho',
    cor: '#7c3aed',
    corClaro: '#c4b5fd',
    corEscura: '#4c1d95',
    recarga: 5.0,
    descricao: 'Zona mágica no chão que pulsa causando dano contínuo.',
    nivelMin: 6,
    moedas: 60_000,
    itensRaid: { cristal_ressonancia: 2 },
  },
  falsete_astral: {
    id: 'falsete_astral',
    nome: 'Falsete Astral',
    nomeCurto: 'Astral',
    icone: 'brilho',
    cor: '#ec4899',
    corClaro: '#f9a8d4',
    corEscura: '#831843',
    recarga: 4.8,
    descricao: 'Onda vocal poderosa que atordoa e afasta inimigos.',
    nivelMin: 8,
    moedas: 120_000,
    itensRaid: { cristal_ressonancia: 2, fragmento_clave: 2 },
  },
  coro_celestial: {
    id: 'coro_celestial',
    nome: 'Coro Celestial',
    nomeCurto: 'Coro',
    icone: 'coroa',
    cor: '#eab308',
    corClaro: '#fef08a',
    corEscura: '#854d0e',
    textoEscuro: true,
    recarga: 6.5,
    descricao: '8 esferas celestiais em todas as direções + cura leve.',
    nivelMin: 11,
    moedas: 250_000,
    itensRaid: { cristal_ressonancia: 4, fragmento_clave: 3 },
  },

  // --- MARTELO (Batera) ---
  impacto_bumbo: {
    id: 'impacto_bumbo',
    nome: 'Impacto do Bumbo',
    nomeCurto: 'Bumbo',
    icone: 'martelo',
    cor: '#ea580c',
    corClaro: '#fdba74',
    corEscura: '#7c2d12',
    recarga: 2.5,
    descricao: 'Martelada no chão que arremessa inimigos para longe.',
    nivelMin: 2,
    moedas: 8_000,
    itensRaid: {},
  },
  batida_sismica: {
    id: 'batida_sismica',
    nome: 'Batida Sísmica',
    nomeCurto: 'Sísmica',
    icone: 'fogo',
    cor: '#dc2626',
    corClaro: '#fca5a5',
    corEscura: '#7f1d1d',
    recarga: 3.9,
    descricao: 'Onda sísmica em cone à frente que atordoa e empurra.',
    nivelMin: 4,
    moedas: 25_000,
    itensRaid: { pele_tambor: 1 },
  },
  ritmo_ferro: {
    id: 'ritmo_ferro',
    nome: 'Ritmo de Ferro',
    nomeCurto: 'Ferro',
    icone: 'escudo',
    cor: '#16a34a',
    corClaro: '#86efac',
    corEscura: '#14532d',
    recarga: 6.0,
    descricao: 'Recupera 35% da vida e dá impulso de velocidade.',
    nivelMin: 6,
    moedas: 60_000,
    itensRaid: { pele_tambor: 2 },
  },
  solo_trovao: {
    id: 'solo_trovao',
    nome: 'Solo Trovão',
    nomeCurto: 'Trovão',
    icone: 'raio',
    cor: '#b91c1c',
    corClaro: '#f87171',
    corEscura: '#450a0a',
    recarga: 5.2,
    descricao: 'Aura de trovões ao redor que causa dano contínuo.',
    nivelMin: 8,
    moedas: 120_000,
    itensRaid: { pele_tambor: 2, cristal_ressonancia: 2 },
  },
  terremoto_compasso: {
    id: 'terremoto_compasso',
    nome: 'Compasso Titânico',
    nomeCurto: 'Titânico',
    icone: 'explosao',
    cor: '#eab308',
    corClaro: '#fef08a',
    corEscura: '#854d0e',
    textoEscuro: true,
    recarga: 6.5,
    descricao: 'Explosão colossal ao redor com dano altíssimo e atordoamento.',
    nivelMin: 11,
    moedas: 250_000,
    itensRaid: { pele_tambor: 4, cristal_ressonancia: 3 },
  },
};

function converterSkillInstrumento(
  sk: SkillDef,
  nivelMin = 1,
  moedas = 0,
  itensRaid: CustoRaid = {},
  doInstrumento = false,
): SkillCatalogo {
  return {
    ...sk,
    id: sk.id,
    nivelMin,
    moedas,
    itensRaid,
    doInstrumento,
  };
}

// Skills iniciais padrão quando o jogador não tem instrumento específico daquela classe
export function skillsIniciaisDaClasse(classe: ClasseId, kit: KitInstrumento): [string, string] {
  const classeDoKit = detectarClassePorInstrumento(kit.nome);
  if (classeDoKit === classe && kit.id !== 'padrao') {
    return [kit.skill1.id, kit.skill2.id];
  }
  switch (classe) {
    case 'espada':
      return [KITS_INSTRUMENTOS.teclado.skill1.id, KITS_INSTRUMENTOS.teclado.skill2.id];
    case 'arco':
      return [KITS_INSTRUMENTOS.violao.skill1.id, KITS_INSTRUMENTOS.violao.skill2.id];
    case 'cajado':
      return [KITS_INSTRUMENTOS.canto.skill1.id, KITS_INSTRUMENTOS.canto.skill2.id];
    case 'martelo':
      return [KITS_INSTRUMENTOS.bateria.skill1.id, KITS_INSTRUMENTOS.bateria.skill2.id];
  }
}

// Retorna todas as skills (6 a 8) visíveis na Sala das Magias para a classe atual,
// sempre incluindo as 2 skills iniciais do instrumento do jogador.
export function obterSkillsDaClasse(classe: ClasseId, kit: KitInstrumento): SkillCatalogo[] {
  const mapa = new Map<string, SkillCatalogo>();
  const add = (sk: SkillCatalogo) => {
    if (!mapa.has(sk.id)) mapa.set(sk.id, sk);
  };

  // Garante as 2 skills iniciais do instrumento (se compatível) ou da classe no topo
  const [ini1, ini2] = skillsIniciaisDaClasse(classe, kit);
  const skIni1 = obterSkillPorId(ini1, kit);
  const skIni2 = obterSkillPorId(ini2, kit);
  if (skIni1) add({ ...skIni1, nivelMin: 1, moedas: 0, itensRaid: {}, doInstrumento: true });
  if (skIni2) add({ ...skIni2, nivelMin: 1, moedas: 0, itensRaid: {}, doInstrumento: true });

  if (classe === 'espada') {
    add(converterSkillInstrumento(KITS_INSTRUMENTOS.teclado.skill1, 1, 0, {}, true));
    add(converterSkillInstrumento(KITS_INSTRUMENTOS.teclado.skill2, 1, 0, {}, true));
    add(SKILLS_EXTRAS.corte_staccato);
    add(SKILLS_EXTRAS.laminas_oitava);
    add(SKILLS_EXTRAS.escudo_fermata);
    add(SKILLS_EXTRAS.golpe_fortissimo);
    add(SKILLS_EXTRAS.tempestade_clave);
  } else if (classe === 'arco') {
    add(converterSkillInstrumento(KITS_INSTRUMENTOS.violao.skill1, 1, 5_000, {}));
    add(converterSkillInstrumento(KITS_INSTRUMENTOS.violao.skill2, 2, 10_000, {}));
    add(converterSkillInstrumento(KITS_INSTRUMENTOS.guitarra.skill1, 3, 18_000, { corda_encantada: 1 }));
    add(SKILLS_EXTRAS.flecha_harmonica);
    add(SKILLS_EXTRAS.chuva_notas);
    add(SKILLS_EXTRAS.armadilha_acorde);
    add(SKILLS_EXTRAS.disparo_crescendo);
  } else if (classe === 'cajado') {
    add(converterSkillInstrumento(KITS_INSTRUMENTOS.canto.skill1, 1, 0, {}, true));
    add(converterSkillInstrumento(KITS_INSTRUMENTOS.canto.skill2, 1, 0, {}, true));
    add(SKILLS_EXTRAS.orbe_melodia);
    add(SKILLS_EXTRAS.canto_curativo);
    add(SKILLS_EXTRAS.eco_arcano);
    add(SKILLS_EXTRAS.falsete_astral);
    add(SKILLS_EXTRAS.coro_celestial);
  } else {
    add(converterSkillInstrumento(KITS_INSTRUMENTOS.bateria.skill1, 1, 0, {}, true));
    add(converterSkillInstrumento(KITS_INSTRUMENTOS.bateria.skill2, 1, 0, {}, true));
    add(SKILLS_EXTRAS.impacto_bumbo);
    add(SKILLS_EXTRAS.batida_sismica);
    add(SKILLS_EXTRAS.ritmo_ferro);
    add(SKILLS_EXTRAS.solo_trovao);
    add(SKILLS_EXTRAS.terremoto_compasso);
  }

  return Array.from(mapa.values());
}

export function obterSkillPorId(id: string, kit: KitInstrumento): SkillCatalogo | null {
  if (SKILLS_EXTRAS[id]) return SKILLS_EXTRAS[id];
  if (kit.skill1.id === id) return converterSkillInstrumento(kit.skill1, 1, 0, {}, true);
  if (kit.skill2.id === id) return converterSkillInstrumento(kit.skill2, 1, 0, {}, true);
  const inst = obterSkillInstrumentoPorId(id);
  if (inst) return converterSkillInstrumento(inst, 1, 0, {});
  return null;
}

export function normalizarInventarioRaid(raw?: Partial<InventarioRaid> | null): InventarioRaid {
  const safe = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  return {
    fragmento_clave: safe(raw?.fragmento_clave),
    corda_encantada: safe(raw?.corda_encantada),
    pele_tambor: safe(raw?.pele_tambor),
    cristal_ressonancia: safe(raw?.cristal_ressonancia),
  };
}

export function normalizarProgressoCombate(
  raw: Partial<ProgressoCombate> | null | undefined,
  instrumento: string | undefined,
  kit: KitInstrumento,
): ProgressoCombate {
  const classeDetectada = detectarClassePorInstrumento(instrumento);
  const classeSalva = ehClasseValida(raw?.classe) ? raw.classe : undefined;
  const classe = classeDetectada || classeSalva;

  const itensRaid = normalizarInventarioRaid(raw?.itensRaid);
  const armasSet = new Set<string>(Array.isArray(raw?.armasDesbloqueadas) ? raw.armasDesbloqueadas.filter(x => typeof x === 'string') : []);
  const skillsSet = new Set<string>(Array.isArray(raw?.skillsDesbloqueadas) ? raw.skillsDesbloqueadas.filter(x => typeof x === 'string') : []);

  if (!classe) {
    return {
      classe: undefined,
      armaEquipada: undefined,
      armasDesbloqueadas: Array.from(armasSet),
      skillsDesbloqueadas: Array.from(skillsSet),
      skillsEquipadas: undefined,
      itensRaid,
    };
  }

  const armaIni = armaInicialDaClasse(classe);
  armasSet.add(armaIni.id);

  let armaEquipada = raw?.armaEquipada;
  const armaAtual = armaEquipada ? ARMAS_POR_ID[armaEquipada] : undefined;
  if (!armaAtual || armaAtual.classe !== classe || !armasSet.has(armaAtual.id)) {
    armaEquipada = armaIni.id;
  }

  const [ini1, ini2] = skillsIniciaisDaClasse(classe, kit);
  skillsSet.add(ini1);
  skillsSet.add(ini2);

  const validasDaClasse = new Set(obterSkillsDaClasse(classe, kit).map(s => s.id));
  const rawEq = Array.isArray(raw?.skillsEquipadas) ? raw.skillsEquipadas : [];
  let eq1 = typeof rawEq[0] === 'string' && validasDaClasse.has(rawEq[0] as SkillClasseId) && skillsSet.has(rawEq[0]) ? rawEq[0] : ini1;
  let eq2 = typeof rawEq[1] === 'string' && validasDaClasse.has(rawEq[1] as SkillClasseId) && skillsSet.has(rawEq[1]) && rawEq[1] !== eq1 ? rawEq[1] : ini2;
  if (eq2 === eq1) eq2 = eq1 === ini1 ? ini2 : ini1;

  return {
    classe,
    armaEquipada,
    armasDesbloqueadas: Array.from(armasSet),
    skillsDesbloqueadas: Array.from(skillsSet),
    skillsEquipadas: [eq1, eq2],
    itensRaid,
  };
}

export function obterSkillsEquipadasDef(
  classe: ClasseId | undefined,
  skillsEquipadas: [string, string] | undefined,
  kit: KitInstrumento,
): [SkillCatalogo, SkillCatalogo] {
  const fallback1 = converterSkillInstrumento(kit.skill1, 1, 0, {}, true);
  const fallback2 = converterSkillInstrumento(kit.skill2, 1, 0, {}, true);
  if (!classe || !skillsEquipadas) return [fallback1, fallback2];
  const s1 = obterSkillPorId(skillsEquipadas[0], kit) || fallback1;
  const s2 = obterSkillPorId(skillsEquipadas[1], kit) || fallback2;
  return [s1, s2];
}

export function verificarRequisitos(
  nivel: number,
  moedas: number,
  itensRaid: InventarioRaid,
  nivelMin: number,
  custoMoedas: number,
  custoItens: CustoRaid,
): { ok: boolean; faltaNivel: boolean; faltaMoedas: boolean; faltaItens: boolean } {
  const faltaNivel = nivel < nivelMin;
  const faltaMoedas = moedas < custoMoedas;
  let faltaItens = false;
  for (const [k, qtd] of Object.entries(custoItens)) {
    const id = k as ItemRaidId;
    if ((qtd || 0) > (itensRaid[id] || 0)) {
      faltaItens = true;
      break;
    }
  }
  return { ok: !faltaNivel && !faltaMoedas && !faltaItens, faltaNivel, faltaMoedas, faltaItens };
}

export function descontarItensRaid(itensRaid: InventarioRaid, custo: CustoRaid): InventarioRaid {
  const novo: InventarioRaid = { ...itensRaid };
  for (const [k, qtd] of Object.entries(custo)) {
    const id = k as ItemRaidId;
    novo[id] = Math.max(0, (novo[id] || 0) - (qtd || 0));
  }
  return novo;
}

export function sortearItemRaid(): ItemRaidId {
  const idx = Math.floor(Math.random() * ITENS_RAID_LISTA.length);
  return ITENS_RAID_LISTA[idx].id;
}
