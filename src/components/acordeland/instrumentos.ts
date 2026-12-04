// Skills exclusivas por instrumento na Accord Land.
// Detecção flexível por texto (minúsculo e sem acento).

export type InstrumentoId =
  | 'violao'
  | 'guitarra'
  | 'baixo'
  | 'teclado'
  | 'canto'
  | 'bateria'
  | 'ukulele'
  | 'padrao';

export type SkillId =
  | 'arpejo'
  | 'batida_forte'
  | 'solo_rasgado'
  | 'distorcao'
  | 'slap'
  | 'grave_profundo'
  | 'escala_ascendente'
  | 'acorde_maior'
  | 'agudo'
  | 'vibrato'
  | 'rufo'
  | 'prato'
  | 'dedilhado'
  | 'luau'
  | 'nota'
  | 'onda';

export type SkillDef = {
  id: SkillId;
  nome: string;
  nomeCurto: string;
  icone: string;
  cor: string;
  corClaro: string;
  corEscura: string;
  textoEscuro?: boolean;
  recarga: number; // segundos base (reduzido por Ritmo)
  descricao: string;
};

export type KitInstrumento = {
  id: InstrumentoId;
  nome: string;
  icone: string;
  cor: string;
  skill1: SkillDef;
  skill2: SkillDef;
};

const KITS: Record<InstrumentoId, KitInstrumento> = {
  violao: {
    id: 'violao',
    nome: 'Violão',
    icone: 'guitarra',
    cor: '#f59e0b',
    skill1: {
      id: 'arpejo',
      nome: 'Arpejo',
      nomeCurto: 'Arpejo',
      icone: 'nota',
      cor: '#f59e0b',
      corClaro: '#fde68a',
      corEscura: '#92400e',
      textoEscuro: true,
      recarga: 1.4,
      descricao: 'Arpejo toca as notas do acorde uma a uma: dispara 3 notas em leque.',
    },
    skill2: {
      id: 'batida_forte',
      nome: 'Batida Forte',
      nomeCurto: 'Batida',
      icone: 'explosao',
      cor: '#ea580c',
      corClaro: '#fdba74',
      corEscura: '#7c2d12',
      recarga: 3.8,
      descricao: 'Acento forte no ritmo (backbeat): cone sonoro que empurra inimigos.',
    },
  },
  guitarra: {
    id: 'guitarra',
    nome: 'Guitarra',
    icone: 'raio',
    cor: '#ef4444',
    skill1: {
      id: 'solo_rasgado',
      nome: 'Solo Rasgado',
      nomeCurto: 'Solo',
      icone: 'raio',
      cor: '#f43f5e',
      corClaro: '#fda4af',
      corEscura: '#881337',
      recarga: 1.5,
      descricao: 'Frase rápida na escala pentatônica: projétil elétrico que atravessa inimigos.',
    },
    skill2: {
      id: 'distorcao',
      nome: 'Distorção',
      nomeCurto: 'Distorção',
      icone: 'fogo',
      cor: '#dc2626',
      corClaro: '#f87171',
      corEscura: '#7f1d1d',
      recarga: 4.8,
      descricao: 'Cria área elétrica que causa dano contínuo',
    },
  },
  baixo: {
    id: 'baixo',
    nome: 'Contrabaixo',
    icone: 'som',
    cor: '#6366f1',
    skill1: {
      id: 'slap',
      nome: 'Slap',
      nomeCurto: 'Slap',
      icone: 'mao',
      cor: '#6366f1',
      corClaro: '#a5b4fc',
      corEscura: '#312e81',
      recarga: 2.0,
      descricao: 'Slap percussivo no polegar do baixo: golpe curto que atordoa inimigos.',
    },
    skill2: {
      id: 'grave_profundo',
      nome: 'Grave Profundo',
      nomeCurto: 'Grave',
      icone: 'gota',
      cor: '#4338ca',
      corClaro: '#818cf8',
      corEscura: '#1e1b4b',
      recarga: 4.5,
      descricao: 'Grande onda de choque que empurra todos ao redor',
    },
  },
  teclado: {
    id: 'teclado',
    nome: 'Teclado',
    icone: 'teclado',
    cor: '#38bdf8',
    skill1: {
      id: 'escala_ascendente',
      nome: 'Escala Ascendente',
      nomeCurto: 'Escala',
      icone: 'teclado',
      cor: '#0284c7',
      corClaro: '#7dd3fc',
      corEscura: '#0c4a6e',
      recarga: 1.8,
      descricao: 'Escala subindo grau a grau (T-T-S-T-T-T-S): 4 notas em linha reta.',
    },
    skill2: {
      id: 'acorde_maior',
      nome: 'Acorde Maior',
      nomeCurto: 'Acorde',
      icone: 'brilho',
      cor: '#16a34a',
      corClaro: '#86efac',
      corEscura: '#14532d',
      recarga: 5.0,
      descricao: 'Tríade maior (1ª-3ªM-5ª) brilhante: área que causa dano e cura você.',
    },
  },
  canto: {
    id: 'canto',
    nome: 'Canto',
    icone: 'microfone',
    cor: '#ec4899',
    skill1: {
      id: 'agudo',
      nome: 'Agudo',
      nomeCurto: 'Agudo',
      icone: 'microfone',
      cor: '#db2777',
      corClaro: '#f9a8d4',
      corEscura: '#831843',
      recarga: 1.9,
      descricao: 'Raio vocal longo que atravessa inimigos',
    },
    skill2: {
      id: 'vibrato',
      nome: 'Vibrato',
      nomeCurto: 'Vibrato',
      icone: 'onda',
      cor: '#9333ea',
      corClaro: '#d8b4fe',
      corEscura: '#581c87',
      recarga: 4.5,
      descricao: 'Vibrato oscila suavemente a afinação: aura vibrante que desacelera inimigos.',
    },
  },
  bateria: {
    id: 'bateria',
    nome: 'Bateria',
    icone: 'tambor',
    cor: '#f97316',
    skill1: {
      id: 'rufo',
      nome: 'Rufo',
      nomeCurto: 'Rufo',
      icone: 'tambor',
      cor: '#ea580c',
      corClaro: '#fdba74',
      corEscura: '#7c2d12',
      recarga: 2.2,
      descricao: 'Rufo de semicolcheias na caixa: 4 golpes rápidos à frente.',
    },
    skill2: {
      id: 'prato',
      nome: 'Prato!',
      nomeCurto: 'Prato!',
      icone: 'brilho',
      cor: '#ca8a04',
      corClaro: '#fef08a',
      corEscura: '#713f12',
      textoEscuro: true,
      recarga: 4.6,
      descricao: 'Explosão em área que atordoa inimigos',
    },
  },
  ukulele: {
    id: 'ukulele',
    nome: 'Ukulele',
    icone: 'arvore',
    cor: '#14b8a6',
    skill1: {
      id: 'dedilhado',
      nome: 'Dedilhado',
      nomeCurto: 'Dedilhado',
      icone: 'nota',
      cor: '#0d9488',
      corClaro: '#5eead4',
      corEscura: '#134e4a',
      recarga: 1.5,
      descricao: 'Rajada rápida de 3 notas velozes',
    },
    skill2: {
      id: 'luau',
      nome: 'Luau',
      nomeCurto: 'Luau',
      icone: 'flor',
      cor: '#10b981',
      corClaro: '#6ee7b7',
      corEscura: '#065f46',
      recarga: 5.5,
      descricao: 'Cura você e aumenta sua velocidade',
    },
  },
  padrao: {
    id: 'padrao',
    nome: 'Musicalização',
    icone: 'nota',
    cor: '#ffcc22',
    skill1: {
      id: 'nota',
      nome: 'Nota',
      nomeCurto: 'Nota',
      icone: 'nota',
      cor: '#f9a825',
      corClaro: '#ffe066',
      corEscura: '#9a6b00',
      textoEscuro: true,
      recarga: 1.2,
      descricao: 'Dispara uma nota musical à frente',
    },
    skill2: {
      id: 'onda',
      nome: 'Onda',
      nomeCurto: 'Onda',
      icone: 'som',
      cor: '#6a2fe0',
      corClaro: '#a375ff',
      corEscura: '#3d1690',
      recarga: 4.0,
      descricao: 'Onda sonora ao redor do personagem',
    },
  },
};

function normalizarTexto(txt?: string): string {
  return (txt || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const KITS_INSTRUMENTOS: Record<InstrumentoId, KitInstrumento> = KITS;

export function obterSkillInstrumentoPorId(id: string): SkillDef | null {
  for (const kit of Object.values(KITS)) {
    if (kit.skill1.id === id) return kit.skill1;
    if (kit.skill2.id === id) return kit.skill2;
  }
  return null;
}

export function obterKitInstrumento(instrumento?: string): KitInstrumento {
  const limpo = normalizarTexto(instrumento);
  if (!limpo) return { ...KITS.padrao, nome: 'Músico' };

  if (limpo.includes('violao')) return KITS.violao;
  if (limpo.includes('guitarra')) return KITS.guitarra;
  if (limpo.includes('baixo')) return KITS.baixo;
  if (limpo.includes('piano')) return { ...KITS.teclado, nome: 'Piano' };
  if (limpo.includes('teclado')) return KITS.teclado;
  if (limpo.includes('canto') || limpo.includes('voz') || limpo.includes('vocal')) return KITS.canto;
  if (limpo.includes('bateria') || limpo.includes('percussao')) return KITS.bateria;
  if (limpo.includes('ukulele') || limpo.includes('ukelele')) return KITS.ukulele;

  const nomeBonito = instrumento?.trim() || 'Músico';
  return { ...KITS.padrao, nome: nomeBonito };
}
