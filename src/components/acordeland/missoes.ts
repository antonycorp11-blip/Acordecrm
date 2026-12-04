// Sistema de missões musicais (Tutorial em sequência + Diárias + leitura de accordland_historico).

export type PassoTutorialId = 'tut_praca' | 'tut_professor' | 'tut_monstro' | 'tut_ritmo' | 'tut_notas';
export type MissaoDiariaId = 'dia_jogos' | 'dia_npc' | 'dia_notas' | 'dia_monstros' | 'dia_quiz';

export type DefMissao<Id extends string = string> = {
  id: Id;
  titulo: string;
  curto: string;
  descricao: string;
  icone: string;
  meta: number;
  xp: number;
  coins: number;
};

export type ProgressoItem = {
  prog: number;
  resgatada: boolean;
};

export type RegistroHistorico = {
  jogo: string;
  pontos: number;
  em: string;
};

export type EstadoMissoes = {
  tutorial: Record<PassoTutorialId, ProgressoItem>;
  entrouRitmo: boolean;
  passoRitmoDesde: string | null;
  passoRitmoBaseJogos: number;
  dataDiarias: string;
  diarias: Record<MissaoDiariaId, ProgressoItem>;
  bonusDiarioResgatado: boolean;
};

export type EventoMissao =
  | { tipo: 'chegou_praca' }
  | { tipo: 'entrou_sala'; salaId: string }
  | { tipo: 'falou_npc'; nome: string; salaId: string }
  | { tipo: 'matou_monstro' }
  | { tipo: 'coletou_nota' }
  | { tipo: 'respondeu_quiz' };

export const CHAVE_MISSOES = 'accordland_missoes';
export const CHAVE_HISTORICO = 'accordland_historico';

export const MISSOES_TUTORIAL: DefMissao<PassoTutorialId>[] = [
  {
    id: 'tut_praca',
    titulo: 'Chegar à Praça',
    curto: 'Vá até a Praça',
    descricao: 'Use o joystick para caminhar até a fonte na Praça.',
    icone: 'gota',
    meta: 1,
    xp: 10,
    coins: 50,
  },
  {
    id: 'tut_professor',
    titulo: 'Falar com o Professor',
    curto: 'Fale com o Professor na Escola',
    descricao: 'Entre na Escola e converse com o Professor.',
    icone: 'livro',
    meta: 1,
    xp: 14,
    coins: 75,
  },
  {
    id: 'tut_monstro',
    titulo: 'Derrotar 1 Desafinado',
    curto: 'Derrote 1 Desafinado no Pântano',
    descricao: 'Siga pela estrada ao Norte até o Pântano Dissonante e derrote 1 monstro Desafinado.',
    icone: 'espada',
    meta: 1,
    xp: 18,
    coins: 100,
  },
  {
    id: 'tut_ritmo',
    titulo: 'Jogar na Casa do Ritmo',
    curto: 'Jogue 1 jogo na Casa do Ritmo',
    descricao: 'Entre na Casa do Ritmo e complete 1 partida de um jogo.',
    icone: 'tambor',
    meta: 1,
    xp: 22,
    coins: 120,
  },
  {
    id: 'tut_notas',
    titulo: 'Coletar 3 notas musicais',
    curto: 'Colete 3 notas douradas',
    descricao: 'Explore a vila e colete 3 notas musicais douradas.',
    icone: 'nota',
    meta: 3,
    xp: 26,
    coins: 150,
  },
];

export const MISSOES_DIARIAS: DefMissao<MissaoDiariaId>[] = [
  {
    id: 'dia_jogos',
    titulo: 'Jogar 2 jogos',
    curto: 'Jogue 2 jogos',
    descricao: 'Complete 2 partidas nos minigames musicais hoje.',
    icone: 'controle',
    meta: 2,
    xp: 18,
    coins: 120,
  },
  {
    id: 'dia_npc',
    titulo: 'Falar com 1 personagem',
    curto: 'Fale com 1 personagem',
    descricao: 'Converse com qualquer personagem nas salas ou na praça.',
    icone: 'balao',
    meta: 1,
    xp: 8,
    coins: 60,
  },
  {
    id: 'dia_notas',
    titulo: 'Coletar 5 notas douradas',
    curto: 'Colete 5 notas douradas',
    descricao: 'Encontre 5 notas musicais douradas espalhadas pela vila.',
    icone: 'brilho',
    meta: 5,
    xp: 14,
    coins: 90,
  },
  {
    id: 'dia_monstros',
    titulo: 'Derrotar 5 Desafinados',
    curto: 'Derrote 5 Desafinados',
    descricao: 'Vença 5 monstros Desafinados nas Lands de combate (Pântano, Deserto ou Picos).',
    icone: 'espada',
    meta: 5,
    xp: 22,
    coins: 140,
  },
  {
    id: 'dia_quiz',
    titulo: 'Responder 3 perguntas de música',
    curto: 'Responda 3 perguntas',
    descricao: 'Fale com o Maestro Quiz na praça e responda 3 perguntas.',
    icone: 'nota',
    meta: 3,
    xp: 16,
    coins: 100,
  },
];

export const BONUS_DIARIO = {
  titulo: 'Bônus de todas as diárias',
  xp: 40,
  coins: 350,
};

export function hojeLocal(ref = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Cuiaba',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(ref);
  } catch {
    const y = ref.getFullYear();
    const m = String(ref.getMonth() + 1).padStart(2, '0');
    const d = String(ref.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

export function ehHojeLocal(iso: string): boolean {
  if (!iso || typeof iso !== 'string') return false;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  return hojeLocal(d) === hojeLocal(new Date());
}

export function lerHistoricoHoje(): RegistroHistorico[] {
  try {
    const raw = localStorage.getItem(CHAVE_HISTORICO);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (x): x is RegistroHistorico =>
        !!x && typeof x === 'object' && typeof x.em === 'string' && ehHojeLocal(x.em),
    );
  } catch {
    return [];
  }
}

function criarTutorialVazio(): Record<PassoTutorialId, ProgressoItem> {
  return {
    tut_praca: { prog: 0, resgatada: false },
    tut_professor: { prog: 0, resgatada: false },
    tut_monstro: { prog: 0, resgatada: false },
    tut_ritmo: { prog: 0, resgatada: false },
    tut_notas: { prog: 0, resgatada: false },
  };
}

function criarDiariasVazias(): Record<MissaoDiariaId, ProgressoItem> {
  return {
    dia_jogos: { prog: 0, resgatada: false },
    dia_npc: { prog: 0, resgatada: false },
    dia_notas: { prog: 0, resgatada: false },
    dia_monstros: { prog: 0, resgatada: false },
    dia_quiz: { prog: 0, resgatada: false },
  };
}

function clonarEstado(e: EstadoMissoes): EstadoMissoes {
  return {
    ...e,
    tutorial: {
      tut_praca: { ...e.tutorial.tut_praca },
      tut_professor: { ...e.tutorial.tut_professor },
      tut_monstro: { ...e.tutorial.tut_monstro },
      tut_ritmo: { ...e.tutorial.tut_ritmo },
      tut_notas: { ...e.tutorial.tut_notas },
    },
    diarias: {
      dia_jogos: { ...e.diarias.dia_jogos },
      dia_npc: { ...e.diarias.dia_npc },
      dia_notas: { ...e.diarias.dia_notas },
      dia_monstros: { ...e.diarias.dia_monstros },
      dia_quiz: { ...e.diarias.dia_quiz },
    },
  };
}

export function garantirDiaAtual(e: EstadoMissoes): EstadoMissoes {
  const hoje = hojeLocal();
  if (e.dataDiarias === hoje) return e;
  const novo = clonarEstado(e);
  novo.dataDiarias = hoje;
  novo.diarias = criarDiariasVazias();
  novo.bonusDiarioResgatado = false;
  return novo;
}

export function salvarMissoes(e: EstadoMissoes): void {
  try {
    localStorage.setItem(CHAVE_MISSOES, JSON.stringify(e));
  } catch {
    /* sem espaço ou modo privado */
  }
}

export function carregarMissoes(): EstadoMissoes {
  const hoje = hojeLocal();
  const base: EstadoMissoes = {
    tutorial: criarTutorialVazio(),
    entrouRitmo: false,
    passoRitmoDesde: null,
    passoRitmoBaseJogos: 0,
    dataDiarias: hoje,
    diarias: criarDiariasVazias(),
    bonusDiarioResgatado: false,
  };
  try {
    const raw = localStorage.getItem(CHAVE_MISSOES);
    if (!raw) return base;
    const salvo = JSON.parse(raw) as Partial<EstadoMissoes> | null;
    if (!salvo || typeof salvo !== 'object') return base;
    const tut = criarTutorialVazio();
    (Object.keys(tut) as PassoTutorialId[]).forEach(k => {
      const item = salvo.tutorial?.[k];
      if (item && typeof item.prog === 'number') {
        tut[k] = { prog: Math.max(0, item.prog), resgatada: Boolean(item.resgatada) };
      }
    });
    const mesmoDia = salvo.dataDiarias === hoje;
    const dias = criarDiariasVazias();
    if (mesmoDia) {
      (Object.keys(dias) as MissaoDiariaId[]).forEach(k => {
        const item = salvo.diarias?.[k];
        if (item && typeof item.prog === 'number') {
          dias[k] = { prog: Math.max(0, item.prog), resgatada: Boolean(item.resgatada) };
        }
      });
    }
    return {
      tutorial: tut,
      entrouRitmo: Boolean(salvo.entrouRitmo),
      passoRitmoDesde: typeof salvo.passoRitmoDesde === 'string' ? salvo.passoRitmoDesde : null,
      passoRitmoBaseJogos: typeof salvo.passoRitmoBaseJogos === 'number' ? salvo.passoRitmoBaseJogos : 0,
      dataDiarias: hoje,
      diarias: dias,
      bonusDiarioResgatado: mesmoDia ? Boolean(salvo.bonusDiarioResgatado) : false,
    };
  } catch {
    return base;
  }
}

export function passoTutorialAtual(e: EstadoMissoes): DefMissao<PassoTutorialId> | null {
  for (const def of MISSOES_TUTORIAL) {
    if (e.tutorial[def.id].prog < def.meta) return def;
  }
  return null;
}

export function tutorialConcluidoEResgatado(e: EstadoMissoes): boolean {
  return MISSOES_TUTORIAL.every(def => e.tutorial[def.id].prog >= def.meta && e.tutorial[def.id].resgatada);
}

export function todasDiariasCompletas(e: EstadoMissoes): boolean {
  return MISSOES_DIARIAS.every(def => e.diarias[def.id].prog >= def.meta);
}

export function contarResgatesPendentes(e: EstadoMissoes): number {
  let total = 0;
  for (const def of MISSOES_TUTORIAL) {
    const it = e.tutorial[def.id];
    if (it.prog >= def.meta && !it.resgatada) total++;
  }
  for (const def of MISSOES_DIARIAS) {
    const it = e.diarias[def.id];
    if (it.prog >= def.meta && !it.resgatada) total++;
  }
  if (todasDiariasCompletas(e) && !e.bonusDiarioResgatado) total++;
  return total;
}

export function sincronizarHistorico(
  estadoAtual: EstadoMissoes,
  naSalaRitmo = false,
): { estado: EstadoMissoes; concluidas: string[]; mudou: boolean } {
  const base = garantirDiaAtual(estadoAtual);
  const proximo = clonarEstado(base);
  const concluidas: string[] = [];
  let mudou = base !== estadoAtual;

  const jogosHoje = lerHistoricoHoje();
  const defDiaJogos = MISSOES_DIARIAS[0]; // dia_jogos
  const antesDia = proximo.diarias.dia_jogos.prog;
  const novoDia = Math.min(defDiaJogos.meta, Math.max(antesDia, jogosHoje.length));
  if (novoDia !== antesDia) {
    proximo.diarias.dia_jogos.prog = novoDia;
    mudou = true;
    if (antesDia < defDiaJogos.meta && novoDia >= defDiaJogos.meta) {
      concluidas.push(defDiaJogos.titulo);
    }
  }

  const ativo = passoTutorialAtual(proximo);
  if (ativo?.id === 'tut_ritmo') {
    if (naSalaRitmo && !proximo.entrouRitmo) {
      proximo.entrouRitmo = true;
      mudou = true;
    }
    if (proximo.passoRitmoDesde === null) {
      proximo.passoRitmoDesde = new Date().toISOString();
      proximo.passoRitmoBaseJogos = jogosHoje.length;
      mudou = true;
    }
    const jogouNovo =
      jogosHoje.length > proximo.passoRitmoBaseJogos ||
      jogosHoje.some(r => proximo.passoRitmoDesde !== null && r.em >= proximo.passoRitmoDesde);
    if (proximo.entrouRitmo && jogouNovo) {
      proximo.tutorial.tut_ritmo.prog = 1;
      concluidas.push(ativo.titulo);
      mudou = true;
    }
  }

  if (mudou) salvarMissoes(proximo);
  return { estado: mudou ? proximo : estadoAtual, concluidas, mudou };
}

export function registrarEventoMissao(
  estadoAtual: EstadoMissoes,
  evento: EventoMissao,
): { estado: EstadoMissoes; concluidas: string[]; mudou: boolean } {
  const base = garantirDiaAtual(estadoAtual);
  const proximo = clonarEstado(base);
  const concluidas: string[] = [];
  let mudou = base !== estadoAtual;

  const ativo = passoTutorialAtual(proximo);

  const avancarDiaria = (id: MissaoDiariaId, qtd = 1) => {
    const def = MISSOES_DIARIAS.find(d => d.id === id);
    if (!def) return;
    const it = proximo.diarias[id];
    if (it.prog >= def.meta) return;
    const antes = it.prog;
    it.prog = Math.min(def.meta, it.prog + qtd);
    if (it.prog !== antes) {
      mudou = true;
      if (antes < def.meta && it.prog >= def.meta) concluidas.push(def.titulo);
    }
  };

  const avancarTutorial = (id: PassoTutorialId, qtd = 1) => {
    if (ativo?.id !== id) return;
    const it = proximo.tutorial[id];
    if (it.prog >= ativo.meta) return;
    const antes = it.prog;
    it.prog = Math.min(ativo.meta, it.prog + qtd);
    if (it.prog !== antes) {
      mudou = true;
      if (antes < ativo.meta && it.prog >= ativo.meta) {
        concluidas.push(ativo.titulo);
        // Ao concluir o passo anterior ao da Casa do Ritmo, marca a linha de base de jogos de hoje
        if (id === 'tut_monstro') {
          proximo.passoRitmoDesde = new Date().toISOString();
          proximo.passoRitmoBaseJogos = lerHistoricoHoje().length;
        }
      }
    }
  };

  switch (evento.tipo) {
    case 'chegou_praca':
      avancarTutorial('tut_praca', 1);
      break;
    case 'entrou_sala':
      if (evento.salaId === 'ritmo' && !proximo.entrouRitmo) {
        if (ativo?.id === 'tut_ritmo') {
          proximo.entrouRitmo = true;
          if (proximo.passoRitmoDesde === null) {
            proximo.passoRitmoDesde = new Date().toISOString();
            proximo.passoRitmoBaseJogos = lerHistoricoHoje().length;
          }
          mudou = true;
        }
      }
      break;
    case 'falou_npc':
      avancarDiaria('dia_npc', 1);
      if (evento.salaId === 'escola' || evento.nome.toLowerCase().includes('professor')) {
        avancarTutorial('tut_professor', 1);
      }
      break;
    case 'matou_monstro':
      avancarDiaria('dia_monstros', 1);
      avancarTutorial('tut_monstro', 1);
      break;
    case 'coletou_nota':
      avancarDiaria('dia_notas', 1);
      avancarTutorial('tut_notas', 1);
      break;
    case 'respondeu_quiz':
      avancarDiaria('dia_quiz', 1);
      break;
  }

  if (mudou) salvarMissoes(proximo);
  return { estado: mudou ? proximo : estadoAtual, concluidas, mudou };
}

export function resgatarRecompensa(
  estadoAtual: EstadoMissoes,
  tipo: 'tutorial' | 'diaria' | 'bonus',
  id?: string,
): { estado: EstadoMissoes; xp: number; coins: number } | null {
  const proximo = clonarEstado(garantirDiaAtual(estadoAtual));

  if (tipo === 'tutorial' && id) {
    const def = MISSOES_TUTORIAL.find(d => d.id === id);
    if (!def) return null;
    const it = proximo.tutorial[def.id];
    if (it.prog < def.meta || it.resgatada) return null;
    it.resgatada = true;
    salvarMissoes(proximo);
    return { estado: proximo, xp: def.xp, coins: def.coins };
  }

  if (tipo === 'diaria' && id) {
    const def = MISSOES_DIARIAS.find(d => d.id === id);
    if (!def) return null;
    const it = proximo.diarias[def.id];
    if (it.prog < def.meta || it.resgatada) return null;
    it.resgatada = true;
    salvarMissoes(proximo);
    return { estado: proximo, xp: def.xp, coins: def.coins };
  }

  if (tipo === 'bonus') {
    if (!todasDiariasCompletas(proximo) || proximo.bonusDiarioResgatado) return null;
    proximo.bonusDiarioResgatado = true;
    salvarMissoes(proximo);
    return { estado: proximo, xp: BONUS_DIARIO.xp, coins: BONUS_DIARIO.coins };
  }

  return null;
}
