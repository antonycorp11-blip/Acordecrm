// História em 7 Capítulos de Teoria Musical Popular Brasileira e Mundial para a Accord Land.
// Cada capítulo tem um mentor andando pela cidade em rota simples, 3 missões com aulas curtas,
// perguntas tipo quiz para avançar e prêmios de XP, moedas, armaduras e armas da classe.

import type { Raridade } from './classes';
import type { Visual } from './desenho';

export type PerguntaHistoria = {
  enunciado: string;
  opcoes: string[];
  correta: number;
  explicacao: string;
};

export type RecompensaHistoria = {
  xp: number;
  coins: number;
  armaduraId?: string;
  armaRaridade?: Exclude<Raridade, 'comum'>;
  fragmentos?: number;
};

export type MissaoHistoria = {
  id: string;
  capitulo: number;
  ordem: number;
  titulo: string;
  subtitulo: string;
  icone: string;
  npcId: string;
  localDica: string;
  falas: string[];
  quadroResumo: {
    titulo: string;
    itens: string[];
  };
  perguntas: PerguntaHistoria[];
  falaVitoria: string;
  recompensa: RecompensaHistoria;
};

export type CapituloHistoria = {
  numero: number;
  titulo: string;
  subtitulo: string;
  icone: string;
  cor: string;
  npcId: string;
  tema: string;
};

export type NpcHistoriaDef = {
  id: string;
  nome: string;
  titulo: string;
  icone: string;
  cor: string;
  capitulo: number;
  localNome: string;
  visual: Visual;
  /** Pontos da rota em blocos da Vila (ex.: [[36, 26], [53, 26]]). */
  rota: [number, number][];
  velocidade: number; // px/s
  pausaSeg: number;
  falaCurta: string;
  dicasExtras: string[];
};

export type EstadoHistoria = {
  concluidas: string[];
  atualizadoEm: string;
};

export const CHAVE_HISTORIA = 'accordland_historia_v1';

const npcVisual = (
  pele: string,
  cabelo: number,
  corCabelo: string,
  camisa: string,
  calca: string,
  extras?: Partial<Visual>,
): Visual => ({
  pele,
  cabelo,
  corCabelo,
  camisa,
  calca,
  olhos: 0,
  ...extras,
});

export const NPCS_HISTORIA: NpcHistoriaDef[] = [
  {
    id: 'mestre_tom',
    nome: 'Mestre Tom',
    titulo: 'Guardião das Sete Notas',
    icone: 'nota',
    cor: '#facc15',
    capitulo: 1,
    localNome: 'Norte da Praça Central',
    visual: npcVisual('#e8b48a', 1, '#f5f5f5', '#b45309', '#292524', { barba: 4, costas: 'capa_maestro' }),
    rota: [
      [36, 26],
      [53, 26],
    ],
    velocidade: 22,
    pausaSeg: 2.8,
    falaCurta: 'Entre Mi-Fá e Si-Dó há apenas 1 semitom — é o alicerce de toda música!',
    dicasExtras: [
      'A escala cromática junta as 7 notas naturais e os 5 acidentes: 12 sons ao todo.',
      'No violão, cada casa que você avança equivale a 1 semitom; duas casas formam 1 tom.',
      'Sustenido (#) sobe meio tom; bemol (b) desce meio tom.',
    ],
  },
  {
    id: 'clara_terca',
    nome: 'Clara Terça',
    titulo: 'Mestra dos Intervalos',
    icone: 'guitarra',
    cor: '#38bdf8',
    capitulo: 2,
    localNome: 'Estrada Oeste (Torre dos Acordes)',
    visual: npcVisual('#c68642', 2, '#2b2118', '#0284c7', '#1e293b', { costas: 'violao' }),
    rota: [
      [16, 29.5],
      [32, 29.5],
    ],
    velocidade: 24,
    pausaSeg: 2.5,
    falaCurta: 'Um único semitom na terça transforma alegria em melancolia!',
    dicasExtras: [
      'Terça maior tem 2 tons (ex.: Dó até Mi). Terça menor tem 1,5 tom (ex.: Dó até Mib).',
      'Quinta justa (3,5 tons) dá força aos power chords do rock e estabilidade aos acordes.',
      'Uma oitava é a mesma nota tocada mais aguda ou mais grave, com o dobro ou metade da frequência.',
    ],
  },
  {
    id: 'bardo_penta',
    nome: 'Bardo Penta',
    titulo: 'Andarilho das Escalas',
    icone: 'bussola',
    cor: '#4ade80',
    capitulo: 3,
    localNome: 'Avenida Sul (Escola e Loja)',
    visual: npcVisual('#8d5524', 5, '#1c1917', '#15803d', '#3b2a22', { costas: 'mochila' }),
    rota: [
      [14, 53],
      [36, 53],
    ],
    velocidade: 25,
    pausaSeg: 2.4,
    falaCurta: 'Com a pentatônica de 5 notas você improvisa solos em qualquer estilo!',
    dicasExtras: [
      'A fórmula da escala maior nunca muda: Tom - Tom - Semitom - Tom - Tom - Tom - Semitom.',
      'Toda escala maior compartilha as mesmas notas com sua relativa menor no 6º grau (C e Am).',
      'A pentatônica menor de Lá usa só Lá, Dó, Ré, Mi e Sol — sem notas chocantes!',
    ],
  },
  {
    id: 'lucia_cifra',
    nome: 'Lúcia Cifra',
    titulo: 'Astrônoma das Cifras',
    icone: 'teclado',
    cor: '#a855f7',
    capitulo: 4,
    localNome: 'Estrada Leste (Observatório e Palco)',
    visual: npcVisual('#f9d7b5', 6, '#7d3cff', '#6d28d9', '#1e1b4b', { costas: 'teclado' }),
    rota: [
      [58, 29.5],
      [76, 29.5],
    ],
    velocidade: 24,
    pausaSeg: 2.6,
    falaCurta: 'Cifras são o idioma universal: C é Dó, A é Lá e o "m" marca acorde menor!',
    dicasExtras: [
      'Tríade maior = 1ª + 3ª maior + 5ª justa. Em C: Dó, Mi e Sol.',
      'Acorde com 7M (sétima maior) traz o brilho suave da bossa nova e da MPB.',
      'Quando há barra na cifra (ex.: C/E), a letra depois da barra é a nota mais grave (baixo).',
    ],
  },
  {
    id: 'regente_grau',
    nome: 'Regente Grau',
    titulo: 'Arquiteto do Campo Harmônico',
    icone: 'clave',
    cor: '#fb923c',
    capitulo: 5,
    localNome: 'Avenida Central Sul',
    visual: npcVisual('#5c3a1e', 1, '#e5e7eb', '#c2410c', '#1c1917', { olhos: 2, costas: 'capa_maestro' }),
    rota: [
      [44.5, 37],
      [44.5, 51],
    ],
    velocidade: 22,
    pausaSeg: 2.8,
    falaCurta: 'I descansa, IV caminha, V cria tensão e pede volta para casa!',
    dicasExtras: [
      'No campo harmônico maior: I, IV e V são maiores; ii, iii e vi são menores; vii é meio-diminuto.',
      'A progressão I - V - vi - IV (C - G - Am - F) está em centenas de hits pop e sertanejos.',
      'Na bossa nova e na MPB, a cadência ii - V - I (Dm7 - G7 - C7M) cria um caminho irresistível.',
    ],
  },
  {
    id: 'dona_sincope',
    nome: 'Dona Síncope',
    titulo: 'Mestra dos Ritmos do Brasil',
    icone: 'pandeiro',
    cor: '#f472b6',
    capitulo: 6,
    localNome: 'Avenida Sul Leste (Magias e Móveis)',
    visual: npcVisual('#8d5524', 7, '#2b2118', '#db2777', '#3b2a22', { costas: 'aura_notas' }),
    rota: [
      [48, 53],
      [65, 53],
    ],
    velocidade: 25,
    pausaSeg: 2.3,
    falaCurta: 'No samba o surdo abraça o tempo 2; no baião, zabumba e triângulo fazem o sertão dançar!',
    dicasExtras: [
      'Síncope é deslocar o acento para fora do tempo forte — é a alma do samba e da bossa nova.',
      'O baião usa o trio clássico zabumba, triângulo e sanfona, muitas vezes com modo Mixolídio.',
      'João Gilberto condensou a percussão do samba no violão e criou a batida da Bossa Nova.',
    ],
  },
  {
    id: 'maestro_groovinho',
    nome: 'Maestro Groovinho',
    titulo: 'Regente do Grande Concerto',
    icone: 'coroa',
    cor: '#fde047',
    capitulo: 7,
    localNome: 'Avenida Norte da Praça',
    visual: npcVisual('#e8b48a', 13, '#facc15', '#1e293b', '#0f172a', { costas: 'guitarra' }),
    rota: [
      [44.5, 12],
      [44.5, 20],
    ],
    velocidade: 24,
    pausaSeg: 2.5,
    falaCurta: 'Do backbeat do rock à forma do pop: vamos restaurar a Grande Partitura da Accord Land!',
    dicasExtras: [
      'No rock em 4/4, o backbeat acentua os tempos 2 e 4 na caixa da bateria.',
      'A forma pop clássica combina Verso, Pré-Refrão, Refrão e Ponte para prender quem ouve.',
      'Unir ritmo firme, harmonia consciente e boa melodia faz qualquer músico brilhar no palco!',
    ],
  },
];

export const CAPITULOS_HISTORIA: CapituloHistoria[] = [
  {
    numero: 1,
    titulo: 'As Sete Notas e o Semitom',
    subtitulo: 'Restaure a 1ª Página da Partitura com Mestre Tom',
    icone: 'nota',
    cor: '#facc15',
    npcId: 'mestre_tom',
    tema: 'Notas, semitom, tom, sustenido (#) e bemol (b)',
  },
  {
    numero: 2,
    titulo: 'A Ponte dos Intervalos',
    subtitulo: 'Domine terças, quintas e oitavas com Clara Terça',
    icone: 'guitarra',
    cor: '#38bdf8',
    npcId: 'clara_terca',
    tema: 'Terça maior/menor, quinta justa e oitava',
  },
  {
    numero: 3,
    titulo: 'Os Caminhos das Escalas',
    subtitulo: 'Desvende Maior, Relativa Menor e Pentatônica com Bardo Penta',
    icone: 'bussola',
    cor: '#4ade80',
    npcId: 'bardo_penta',
    tema: 'Escala maior, menor natural e pentatônica',
  },
  {
    numero: 4,
    titulo: 'Arquitetura dos Acordes e Cifras',
    subtitulo: 'Leia cifras, tríades e tétrades com Lúcia Cifra',
    icone: 'teclado',
    cor: '#a855f7',
    npcId: 'lucia_cifra',
    tema: 'Cifras, tríades, inversões e acordes com sétima',
  },
  {
    numero: 5,
    titulo: 'O Mapa do Campo Harmônico',
    subtitulo: 'Entenda graus, funções e progressões com Regente Grau',
    icone: 'clave',
    cor: '#fb923c',
    npcId: 'regente_grau',
    tema: 'Campo harmônico maior, funções e I-V-vi-IV / ii-V-I',
  },
  {
    numero: 6,
    titulo: 'O Pulso do Brasil',
    subtitulo: 'Samba, Baião, Forró, Bossa Nova e MPB com Dona Síncope',
    icone: 'pandeiro',
    cor: '#f472b6',
    npcId: 'dona_sincope',
    tema: 'Ritmos brasileiros e síncope',
  },
  {
    numero: 7,
    titulo: 'Rock, Pop e o Grande Concerto',
    subtitulo: 'Complete a Grande Partitura com Maestro Groovinho',
    icone: 'coroa',
    cor: '#fde047',
    npcId: 'maestro_groovinho',
    tema: 'Rock, pop, forma musical e prova final',
  },
];

export const MISSOES_HISTORIA: MissaoHistoria[] = [
  // ==================== CAPÍTULO 1 ====================
  {
    id: 'hist_c1_m1',
    capitulo: 1,
    ordem: 1,
    titulo: 'O Despertar das Sete Notas',
    subtitulo: 'Notas naturais e semitons naturais (Mi-Fá, Si-Dó)',
    icone: 'nota',
    npcId: 'mestre_tom',
    localDica: 'Mestre Tom caminha no Norte da Praça Central',
    falas: [
      'Bem-vindo à Accord Land! O Silêncio Dissonante espalhou as 7 páginas da Grande Partitura Popular. Vamos restaurar a primeira juntos!',
      'Toda música começa com 7 notas naturais em ordem: Dó, Ré, Mi, Fá, Sol, Lá e Si. Depois do Si, o ciclo recomeça num Dó mais agudo!',
      'A menor distância entre duas notas é o SEMITOM (meio tom). Entre quase todas as notas vizinhas há 1 TOM inteiro, exceto entre MI-FÁ e SI-DÓ, que já estão coladinhas por 1 semitom!',
    ],
    quadroResumo: {
      titulo: 'Mapa das Notas Naturais',
      itens: [
        'Sequência: Dó · Ré · Mi · Fá · Sol · Lá · Si · (Dó)',
        'Semitom natural (meio tom): Mi -> Fá e Si -> Dó',
        'No teclado, são os únicos pares sem tecla preta no meio!',
      ],
    },
    perguntas: [
      {
        enunciado: 'Quais dois pares de notas naturais têm apenas 1 semitom (meio tom) de distância entre si?',
        opcoes: ['Dó-Ré e Sol-Lá', 'Mi-Fá e Si-Dó', 'Ré-Mi e Fá-Sol', 'Lá-Si e Dó-Ré'],
        correta: 1,
        explicacao: 'Exato! Mi-Fá e Si-Dó são separados por apenas meio tom (1 semitom) — por isso não existe tecla preta entre eles.',
      },
    ],
    falaVitoria: 'Excelente ouvido! Você restaurou o alicerce da 1ª página. Leve esta Boina do Ensaio para começar sua jornada!',
    recompensa: {
      xp: 120,
      coins: 800,
      armaduraId: 'comum_ensaio_capacete',
    },
  },
  {
    id: 'hist_c1_m2',
    capitulo: 1,
    ordem: 2,
    titulo: 'Sustenido e Bemol',
    subtitulo: 'As 12 notas da escala cromática e enarmonia',
    icone: 'teclado',
    npcId: 'mestre_tom',
    localDica: 'Mestre Tom caminha no Norte da Praça Central',
    falas: [
      'Se entre Dó e Ré há 1 tom inteiro, o que existe exatamente no meio deles? Um acidente musical!',
      'O SUSTENIDO (#) sobe a nota em meio tom: Dó vira Dó#. Já o BEMOL (b) desce a nota em meio tom: Ré vira Réb.',
      'No violão e no teclado, Dó# e Réb produzem o MESMO som! Chamamos isso de enarmonia. Somando 7 naturais + 5 acidentes, temos os 12 sons da escala cromática!',
    ],
    quadroResumo: {
      titulo: 'Acidentes e Escala Cromática',
      itens: [
        '# (Sustenido) = sobe 1 semitom (+1 casa no violão)',
        'b (Bemol) = desce 1 semitom (-1 casa no violão)',
        'Enarmonia: C# = Db · D# = Eb · F# = Gb · G# = Ab · A# = Bb',
      ],
    },
    perguntas: [
      {
        enunciado: 'Se você tocar a nota Fá e subir meio tom (1 semitom), qual nota você encontra?',
        opcoes: ['Mi', 'Fá# (ou Solb)', 'Sol', 'Láb'],
        correta: 1,
        explicacao: 'Subir 1 semitom a partir de Fá leva a Fá#, que tem o mesmo som de Solb (enarmonia).',
      },
    ],
    falaVitoria: 'Brilhante! Agora você enxerga todas as 12 notas no braço e nas teclas.',
    recompensa: {
      xp: 160,
      coins: 1200,
    },
  },
  {
    id: 'hist_c1_m3',
    capitulo: 1,
    ordem: 3,
    titulo: 'Prova da Praça Cromática',
    subtitulo: 'Contando tons e semitons na prática',
    icone: 'regua',
    npcId: 'mestre_tom',
    localDica: 'Mestre Tom caminha no Norte da Praça Central',
    falas: [
      'Para fechar a 1ª página da Grande Partitura, vamos praticar distância real entre notas.',
      'Lembre-se: 1 TOM = 2 semitons. Do Ré para o Mi temos 1 tom (passando por Ré#). Já do Mi para o Fá temos só meio tom!',
      'Portanto, se você está no Mi e quer subir 1 TOM inteiro, precisa passar pelo Fá e chegar no Fá#!',
    ],
    quadroResumo: {
      titulo: 'Contando 1 Tom a partir de Mi e Si',
      itens: [
        'Mi + meio tom = Fá · Mi + 1 tom inteiro = Fá#',
        'Si + meio tom = Dó · Si + 1 tom inteiro = Dó#',
        'Dó + 1 tom = Ré · Ré + 1 tom = Mi',
      ],
    },
    perguntas: [
      {
        enunciado: 'Qual nota fica exatamente 1 TOM acima da nota Si?',
        opcoes: ['Dó', 'Dó#', 'Lá', 'Ré'],
        correta: 1,
        explicacao: 'De Si para Dó há apenas meio tom. Somando mais meio tom, chegamos ao Dó# (1 tom acima de Si)!',
      },
    ],
    falaVitoria: '1ª Página restaurada! Vista o Colete do Ensaio e procure Clara Terça na Estrada Oeste para o Capítulo 2!',
    recompensa: {
      xp: 220,
      coins: 1800,
      armaduraId: 'comum_ensaio_peito',
      fragmentos: 4,
    },
  },

  // ==================== CAPÍTULO 2 ====================
  {
    id: 'hist_c2_m1',
    capitulo: 2,
    ordem: 4,
    titulo: 'A Terça que Muda a Emoção',
    subtitulo: 'Terça maior (2 tons) vs Terça menor (1,5 tom)',
    icone: 'coracao',
    npcId: 'clara_terca',
    localDica: 'Clara Terça passeia na Estrada Oeste, perto da Torre dos Acordes',
    falas: [
      'Olá! Eu sou Clara Terça. Mestre Tom me avisou que você já domina tons e semitons — agora vamos medir INTERVALOS!',
      'Intervalo é a distância entre duas notas. O mais expressivo da música popular é a TERÇA: ela decide se um acorde soa aberto/alegre ou melancólico/emotivo.',
      'Uma TERÇA MAIOR tem 2 tons (ex.: Dó até Mi). Uma TERÇA MENOR tem 1,5 tom (ex.: Dó até Mib). Basta baixar a terça em meio tom para mudar todo o clima da música!',
    ],
    quadroResumo: {
      titulo: 'O Poder da Terça',
      itens: [
        'Terça Maior = 2 tons (4 semitons) -> som brilhante/alegre (C: Dó-Mi)',
        'Terça Menor = 1,5 tom (3 semitons) -> som emotivo/triste (Cm: Dó-Mib)',
        'Diferença entre maior e menor = apenas 1 semitom na 3ª!',
      ],
    },
    perguntas: [
      {
        enunciado: 'Qual é a distância de uma Terça Maior, como de Dó até Mi?',
        opcoes: ['1 tom (2 semitons)', '1,5 tom (3 semitons)', '2 tons (4 semitons)', '3,5 tons (7 semitons)'],
        correta: 2,
        explicacao: 'A terça maior mede 2 tons (4 semitons): Dó -> Ré (1 tom) -> Mi (2 tons).',
      },
    ],
    falaVitoria: 'Isso aí! Quando ouvir uma canção, preste atenção na terça — ela conta o sentimento na hora.',
    recompensa: {
      xp: 280,
      coins: 2400,
    },
  },
  {
    id: 'hist_c2_m2',
    capitulo: 2,
    ordem: 5,
    titulo: 'A Força da Quinta Justa',
    subtitulo: 'Estabilidade harmônica e power chords do rock',
    icone: 'raio',
    npcId: 'clara_terca',
    localDica: 'Clara Terça passeia na Estrada Oeste, perto da Torre dos Acordes',
    falas: [
      'Se a terça traz a emoção, a QUINTA JUSTA traz o peso e a estabilidade!',
      'A quinta justa mede 3,5 tons (7 semitons): por exemplo, de Dó até Sol, ou de Lá até Mi.',
      'No rock e no pop pesado, guitarristas tocam só a fundamental + a quinta justa (chamado Power Chord, como C5 ou A5). Como não tem terça, ele soa gigante com distorção!',
    ],
    quadroResumo: {
      titulo: 'Quinta Justa e Power Chord',
      itens: [
        'Quinta Justa = 3,5 tons (7 semitons) -> Dó até Sol, Ré até Lá',
        'Power Chord (ex.: G5) = apenas 1ª + 5ª justa (sem terça)',
        'Presente na maioria das tríades maiores e menores!',
      ],
    },
    perguntas: [
      {
        enunciado: 'Quais duas notas formam um power chord de Dó (C5), baseado na quinta justa?',
        opcoes: ['Dó e Mi', 'Dó e Fá', 'Dó e Sol', 'Dó e Si'],
        correta: 2,
        explicacao: 'Sol é a quinta justa de Dó (3,5 tons acima). Dó + Sol forma o poderoso C5!',
      },
    ],
    falaVitoria: 'Sentiu a firmeza? Tome estas Botas Folk para pisar firme no compasso!',
    recompensa: {
      xp: 350,
      coins: 3000,
      armaduraId: 'comum_folk_botas',
    },
  },
  {
    id: 'hist_c2_m3',
    capitulo: 2,
    ordem: 6,
    titulo: 'O Salto da Oitava',
    subtitulo: 'Intervalos na melodia e fechamento do Capítulo 2',
    icone: 'espiral',
    npcId: 'clara_terca',
    localDica: 'Clara Terça passeia na Estrada Oeste, perto da Torre dos Acordes',
    falas: [
      'Último segredo da 2ª página: a OITAVA! Ela mede 6 tons (12 semitons) e nos leva de volta à mesma nota, só que mais aguda.',
      'Quando um cantor dobra o refrão uma oitava acima, a frequência do som exatamente DOBRA — por isso soa tão natural e vibrante.',
      'Dominar intervalos permite tirar músicas de ouvido: basta reconhecer a distância entre uma nota e outra!',
    ],
    quadroResumo: {
      titulo: 'Principais Intervalos Populares',
      itens: [
        '3ª menor = 1,5 tom · 3ª maior = 2 tons',
        '5ª justa = 3,5 tons (base estável do acorde)',
        '8ª justa (Oitava) = 6 tons / 12 semitons (mesma nota mais aguda)',
      ],
    },
    perguntas: [
      {
        enunciado: 'Quantos semitons existem em uma oitava completa (de um Dó até o próximo Dó)?',
        opcoes: ['7 semitons', '8 semitons', '10 semitons', '12 semitons'],
        correta: 3,
        explicacao: 'Uma oitava percorre todos os 12 semitons (6 tons) até encontrar a mesma nota mais aguda!',
      },
    ],
    falaVitoria: '2ª Página restaurada! Você merece uma ARMA INCOMUM para sua classe! Agora procure Bardo Penta na Avenida Sul!',
    recompensa: {
      xp: 440,
      coins: 4000,
      armaRaridade: 'incomum',
      fragmentos: 6,
    },
  },

  // ==================== CAPÍTULO 3 ====================
  {
    id: 'hist_c3_m1',
    capitulo: 3,
    ordem: 7,
    titulo: 'A Fórmula da Escala Maior',
    subtitulo: 'Tom - Tom - Semitom - Tom - Tom - Tom - Semitom',
    icone: 'bussola',
    npcId: 'bardo_penta',
    localDica: 'Bardo Penta caminha na Avenida Sul, perto da Escola e da Loja',
    falas: [
      'Salve, viajante! Sou o Bardo Penta. Escalas são os caminhos de notas que combinam perfeitamente dentro de uma música.',
      'Toda ESCALA MAIOR do planeta segue a mesma receita de distâncias: T - T - S - T - T - T - S (Tom, Tom, Semitom, Tom, Tom, Tom, Semitom).',
      'Em Dó maior não precisa de nenhum sustenido: Dó-Ré-Mi-Fá-Sol-Lá-Si-Dó. Já em Sol maior, para manter a fórmula no final, o Fá precisa subir meio tom e virar Fá#!',
    ],
    quadroResumo: {
      titulo: 'Receita da Escala Maior',
      itens: [
        'Fórmula: T - T - S - T - T - T - S',
        'Dó maior: Dó · Ré · Mi · Fá · Sol · Lá · Si (0 acidentes)',
        'Sol maior: Sol · Lá · Si · Dó · Ré · Mi · Fá# (1 sustenido)',
      ],
    },
    perguntas: [
      {
        enunciado: 'Qual é a fórmula de tons (T) e semitons (S) de qualquer Escala Maior?',
        opcoes: [
          'T - S - T - T - S - T - T',
          'T - T - S - T - T - T - S',
          'S - T - T - S - T - T - T',
          'T - T - T - S - T - T - S',
        ],
        correta: 1,
        explicacao: 'T - T - S - T - T - T - S! Os semitons ficam entre o 3º-4º grau e o 7º-8º grau.',
      },
    ],
    falaVitoria: 'Acertou na mosca! Vista este Colete do Samba para celebrar o primeiro mapa de escala.',
    recompensa: {
      xp: 520,
      coins: 5000,
      armaduraId: 'comum_samba_peito',
    },
  },
  {
    id: 'hist_c3_m2',
    capitulo: 3,
    ordem: 8,
    titulo: 'A Relativa Menor',
    subtitulo: 'Como encontrar a irmã menor no 6º grau',
    icone: 'pessoas',
    npcId: 'bardo_penta',
    localDica: 'Bardo Penta caminha na Avenida Sul, perto da Escola e da Loja',
    falas: [
      'Você sabia que toda escala maior tem uma irmã gêmea chamada RELATIVA MENOR?',
      'Ela usa EXATAMENTE as mesmas notas, mas começa pelo 6º grau (1,5 tom abaixo da nota principal).',
      'Conte 6 notas em Dó maior: Dó(1), Ré(2), Mi(3), Fá(4), Sol(5), LÁ(6). Por isso Lá menor natural (Am) tem as mesmas notas de Dó maior (C), só muda o centro de gravidade!',
    ],
    quadroResumo: {
      titulo: 'Pares de Relativas Mais Usados',
      itens: [
        'C maior <-> Am (6º grau de Dó é Lá)',
        'G maior <-> Em (6º grau de Sol é Mi)',
        'D maior <-> Bm · F maior <-> Dm',
      ],
    },
    perguntas: [
      {
        enunciado: 'Qual é a escala relativa menor de Sol maior (G), formada a partir do seu 6º grau?',
        opcoes: ['Ré menor (Dm)', 'Mi menor (Em)', 'Lá menor (Am)', 'Si menor (Bm)'],
        correta: 1,
        explicacao: 'Contando na escala de Sol maior: Sol(1), Lá(2), Si(3), Dó(4), Ré(5), Mi(6). A relativa menor de G é Em!',
      },
    ],
    falaVitoria: 'Genial! Isso economiza metade do estudo: aprendeu uma escala maior, já sabe a relativa menor!',
    recompensa: {
      xp: 620,
      coins: 6000,
    },
  },
  {
    id: 'hist_c3_m3',
    capitulo: 3,
    ordem: 9,
    titulo: 'A Magia da Pentatônica',
    subtitulo: '5 notas perfeitas para solos e improvisação',
    icone: 'estrela',
    npcId: 'bardo_penta',
    localDica: 'Bardo Penta caminha na Avenida Sul, perto da Escola e da Loja',
    falas: [
      'Quer improvisar um solo no rock, pop, blues, sertanejo ou MPB sem medo de "bater nota errada"? Use a ESCALA PENTATÔNICA!',
      '"Penta" significa cinco: tiramos os dois semitons mais tensos da escala de 7 notas e ficamos com 5 notas super abertas.',
      'A pentatônica maior de Dó usa: Dó, Ré, Mi, Sol, Lá (graus 1, 2, 3, 5, 6). E a pentatônica menor de Lá usa as mesmas 5 notas começando no Lá: Lá, Dó, Ré, Mi, Sol!',
    ],
    quadroResumo: {
      titulo: 'Pentatônica Maior e Menor',
      itens: [
        'Pentatônica = escala de 5 notas (sem semitons tensos)',
        'Penta Maior (C): Dó · Ré · Mi · Sol · Lá (1 - 2 - 3 - 5 - 6)',
        'Penta Menor (Am): Lá · Dó · Ré · Mi · Sol (1 - 3b - 4 - 5 - 7b)',
      ],
    },
    perguntas: [
      {
        enunciado: 'Quantas notas diferentes formam uma escala pentatônica?',
        opcoes: ['3 notas', '5 notas', '7 notas', '12 notas'],
        correta: 1,
        explicacao: 'A pentatônica tem exatamente 5 notas ("penta" = cinco), sendo a favorita para solos e improvisos!',
      },
    ],
    falaVitoria: '3ª Página restaurada! Fique com este Chapéu Blues raro e siga para Lúcia Cifra na Estrada Leste!',
    recompensa: {
      xp: 720,
      coins: 7500,
      armaduraId: 'rara_blues_capacete',
      fragmentos: 8,
    },
  },

  // ==================== CAPÍTULO 4 ====================
  {
    id: 'hist_c4_m1',
    capitulo: 4,
    ordem: 10,
    titulo: 'Lendo as Cifras do Mundo',
    subtitulo: 'Letras A-G, símbolos m, sus4 e baixo invertido',
    icone: 'pergaminho',
    npcId: 'lucia_cifra',
    localDica: 'Lúcia Cifra passeia na Estrada Leste, perto do Observatório e do Palco',
    falas: [
      'Bem-vindo ao lado das estrelas! Eu sou Lúcia Cifra. Com cifras, qualquer músico do mundo lê uma música em segundos.',
      'As 7 letras começam no Lá: A = Lá, B = Si, C = Dó, D = Ré, E = Mi, F = Fá, G = Sol. Uma letra sozinha (ex.: G) indica acorde MAIOR.',
      'Um "m" minúsculo indica MENOR (Em = Mi menor). Já uma barra como C/E significa acorde de Dó com o Mi no baixo (inversão)!',
    ],
    quadroResumo: {
      titulo: 'Dicionário Rápido de Cifras',
      itens: [
        'A=Lá · B=Si · C=Dó · D=Ré · E=Mi · F=Fá · G=Sol',
        'Letra pura = Maior · "m" = menor · "sus4" = 4ª no lugar da 3ª',
        'Barra "/": D/F# = acorde de Ré maior com Fá# na nota mais grave',
      ],
    },
    perguntas: [
      {
        enunciado: 'O que significa a cifra "G/B" numa música popular?',
        opcoes: [
          'Tocar Sol maior e depois Si maior',
          'Acorde de Sol maior com a nota Si no baixo (nota mais grave)',
          'Acorde de Sol menor com sétima',
          'Tocar apenas a nota Si',
        ],
        correta: 1,
        explicacao: 'A barra indica o baixo invertido: G/B é o acorde de Sol maior tocado com o Si na ponta mais grave!',
      },
    ],
    falaVitoria: 'Leitura impecável! Cifras nunca mais serão mistério para você.',
    recompensa: {
      xp: 820,
      coins: 9000,
    },
  },
  {
    id: 'hist_c4_m2',
    capitulo: 4,
    ordem: 11,
    titulo: 'Tríades: Maior, Menor e Diminuta',
    subtitulo: 'Construindo acordes de 3 notas do zero',
    icone: 'teclado',
    npcId: 'lucia_cifra',
    localDica: 'Lúcia Cifra passeia na Estrada Leste, perto do Observatório e do Palco',
    falas: [
      'Todo acorde básico é uma TRÍADE: juntamos a 1ª (fundamental), a 3ª e a 5ª da escala.',
      'Tríade MAIOR = 1ª + 3ª maior + 5ª justa (ex.: C = Dó, Mi, Sol). Tríade MENOR = 1ª + 3ª menor + 5ª justa (ex.: Cm = Dó, Mib, Sol).',
      'E se baixarmos também a 5ª em meio tom? Temos a TRÍADE DIMINUTA (1ª + 3ª menor + 5ª diminuta, ex.: Bº = Si, Ré, Fá), cheia de suspense!',
    ],
    quadroResumo: {
      titulo: 'Receita das 3 Tríades',
      itens: [
        'Maior (C): Dó · Mi · Sol (3ª maior + 5ª justa)',
        'Menor (Cm): Dó · Mib · Sol (3ª menor + 5ª justa)',
        'Diminuta (Bº): Si · Ré · Fá (3ª menor + 5ª diminuta)',
      ],
    },
    perguntas: [
      {
        enunciado: 'Quais três notas formam a tríade de Lá menor (Am)?',
        opcoes: ['Lá, Dó# e Mi', 'Lá, Dó e Mi', 'Lá, Ré e Fá', 'Lá, Si e Sol'],
        correta: 1,
        explicacao: 'Am usa fundamental Lá, terça menor Dó (1,5 tom acima) e quinta justa Mi (3,5 tons acima)!',
      },
    ],
    falaVitoria: 'Maravilha! Tome este Casaco Bossa Nova raro para entrar no clima das harmonias elegantes.',
    recompensa: {
      xp: 940,
      coins: 11000,
      armaduraId: 'rara_bossa_peito',
    },
  },
  {
    id: 'hist_c4_m3',
    capitulo: 4,
    ordem: 12,
    titulo: 'Tétrades e o Sabor da Sétima',
    subtitulo: '7M (suave), 7 (dominante) e m7 (aconchegante)',
    icone: 'brilho',
    npcId: 'lucia_cifra',
    localDica: 'Lúcia Cifra passeia na Estrada Leste, perto do Observatório e do Palco',
    falas: [
      'Quando colocamos uma 4ª nota (a SÉTIMA) em cima da tríade, criamos uma TÉTRADE — o segredo da Bossa Nova, MPB, Samba e Jazz!',
      'C7M (sétima maior) soma o Si ao acorde de Dó (Dó-Mi-Sol-Si): som suave, ensolarado e chique.',
      'Já G7 (sétima menor, chamado DOMINANTE) soma o Fá ao acorde de Sol (Sol-Si-Ré-Fá): cria tensão deliciosa que implora para resolver em C!',
    ],
    quadroResumo: {
      titulo: 'As 3 Sétimas Essenciais',
      itens: [
        '7M (ou maj7): acorde maior + 7ª maior -> som aberto de Bossa/MPB',
        '7 (dominante): acorde maior + 7ª menor -> tensão que pede resolução',
        'm7: acorde menor + 7ª menor -> som macio muito usado no pop e samba',
      ],
    },
    perguntas: [
      {
        enunciado: 'Qual acorde tem som tenso de "preparação" (dominante) que puxa o ouvido para resolver em Dó maior (C)?',
        opcoes: ['C7M', 'G7', 'Am7', 'F7M'],
        correta: 1,
        explicacao: 'G7 (Sol com sétima menor: Sol-Si-Ré-Fá) contém o trítono Si-Fá, criando forte atração para resolver em C!',
      },
    ],
    falaVitoria: '4ª Página restaurada! Receba uma ARMA RARA para sua classe e procure Regente Grau na Avenida Central Sul!',
    recompensa: {
      xp: 1080,
      coins: 13500,
      armaRaridade: 'rara',
      fragmentos: 10,
    },
  },

  // ==================== CAPÍTULO 5 ====================
  {
    id: 'hist_c5_m1',
    capitulo: 5,
    ordem: 13,
    titulo: 'Os Sete Graus da Tonalidade',
    subtitulo: 'Montando o Campo Harmônico Maior',
    icone: 'clave',
    npcId: 'regente_grau',
    localDica: 'Regente Grau caminha na Avenida Central Sul, abaixo da Praça',
    falas: [
      'Saudações! Eu sou Regente Grau. Você já sabe montar acordes — agora vai descobrir quais acordes MORAM JUNTOS na mesma música!',
      'Se montarmos uma tríade sobre cada uma das 7 notas da escala maior, nasce o CAMPO HARMÔNICO MAIOR.',
      'A ordem das qualidades NUNCA muda em nenhum tom: I maior, ii menor, iii menor, IV maior, V maior, vi menor e vii meio-diminuto! Em Dó: C - Dm - Em - F - G - Am - Bº.',
    ],
    quadroResumo: {
      titulo: 'Campo Harmônico de Dó Maior (C)',
      itens: [
        'Maiores: I (C) · IV (F) · V (G)',
        'Menores: ii (Dm) · iii (Em) · vi (Am)',
        'Diminuto: viiº (Bº ou Bm7b5)',
      ],
    },
    perguntas: [
      {
        enunciado: 'No Campo Harmônico Maior, quais graus formam acordes MAIORES?',
        opcoes: ['ii, iii e vi', 'I, IV e V', 'I, ii e iii', 'IV, V e viiº'],
        correta: 1,
        explicacao: 'Os graus I, IV e V são sempre MAIORES (em Dó: C, F e G). Os graus ii, iii e vi são menores!',
      },
    ],
    falaVitoria: 'Perfeito! Calce estes Sapatos Jazz raros para caminhar com elegância pelos graus harmônicos.',
    recompensa: {
      xp: 1220,
      coins: 16000,
      armaduraId: 'rara_jazz_botas',
    },
  },
  {
    id: 'hist_c5_m2',
    capitulo: 5,
    ordem: 14,
    titulo: 'Tônica, Subdominante e Dominante',
    subtitulo: 'As três funções que contam uma história nos acordes',
    icone: 'casa',
    npcId: 'regente_grau',
    localDica: 'Regente Grau caminha na Avenida Central Sul, abaixo da Praça',
    falas: [
      'Cada acorde do campo harmônico tem um papel emocional, como numa viagem:',
      'TÔNICA (I, e parentes vi / iii) é a sensação de CASA e repouso. SUBDOMINANTE (IV e ii) é sair para passear e ganhar movimento.',
      'DOMINANTE (V ou V7) é o ponto máximo de tensão que faz o ouvido querer voltar para casa (I)!',
    ],
    quadroResumo: {
      titulo: 'As 3 Funções Harmônicas',
      itens: [
        'Tônica (Repouso): I (principal), vi e iii',
        'Subdominante (Movimento): IV (principal) e ii',
        'Dominante (Tensão -> volta pro I): V / V7 e viiº',
      ],
    },
    perguntas: [
      {
        enunciado: 'Na tonalidade de Sol maior (G), qual acorde cumpre a função de DOMINANTE (grau V)?',
        opcoes: ['C (Dó maior)', 'D ou D7 (Ré maior / com sétima)', 'Em (Mi menor)', 'Am (Lá menor)'],
        correta: 1,
        explicacao: 'Contando a partir de Sol: Sol(I), Lá(ii), Si(iii), Dó(IV), Ré(V)! D7 é a dominante que resolve em G.',
      },
    ],
    falaVitoria: 'Excelente! Quando você sente tônica, subdominante e dominante, tira músicas de ouvido muito mais rápido!',
    recompensa: {
      xp: 1380,
      coins: 18500,
    },
  },
  {
    id: 'hist_c5_m3',
    capitulo: 5,
    ordem: 15,
    titulo: 'As Progressões que Conquistaram o Mundo',
    subtitulo: 'I-V-vi-IV no pop/rock e ii-V-I na MPB/bossa',
    icone: 'trofeu',
    npcId: 'regente_grau',
    localDica: 'Regente Grau caminha na Avenida Central Sul, abaixo da Praça',
    falas: [
      'Com o campo harmônico na mão, você reconhece na hora as sequências (progressões) mais famosas da música popular!',
      'A rainha do Pop, Rock e Sertanejo é I - V - vi - IV. Em Dó maior: C - G - Am - F. Em Sol maior: G - D - Em - C!',
      'Já na Bossa Nova, Samba, MPB e Jazz, a queridinha é o ii - V - I: Dm7 - G7 - C7M! Trocar de tom mantendo os mesmos graus chama-se TRANSPOSIÇÃO.',
    ],
    quadroResumo: {
      titulo: 'Progressões Populares Clássicas',
      itens: [
        'Pop / Rock: I - V - vi - IV (C - G - Am - F)',
        'MPB / Bossa / Jazz: ii - V - I (Dm7 - G7 - C7M)',
        'Transpor = mover todos os graus para outro tom mantendo as relações',
      ],
    },
    perguntas: [
      {
        enunciado: 'Se você transpor a progressão pop "C - G - Am - F" (I - V - vi - IV) para o tom de Sol maior (G), quais acordes ela vira?',
        opcoes: [
          'G - C - Dm - F',
          'G - D - Em - C',
          'G - Am - Bm - C',
          'G - E - Am - D',
        ],
        correta: 1,
        explicacao: 'Em Sol maior: I = G, V = D, vi = Em e IV = C. A progressão vira G - D - Em - C!',
      },
    ],
    falaVitoria: '5ª Página restaurada! Receba a Cartola do Maestro épica e procure Dona Síncope na Avenida Sul Leste!',
    recompensa: {
      xp: 1550,
      coins: 22000,
      armaduraId: 'epica_maestro_capacete',
      fragmentos: 12,
    },
  },

  // ==================== CAPÍTULO 6 ====================
  {
    id: 'hist_c6_m1',
    capitulo: 6,
    ordem: 16,
    titulo: 'Samba e a Arte da Síncope',
    subtitulo: 'Compasso 2/4, surdo no tempo 2 e balanço brasileiro',
    icone: 'pandeiro',
    npcId: 'dona_sincope',
    localDica: 'Dona Síncope caminha na Avenida Sul Leste, perto da Sala das Magias',
    falas: [
      'Chega mais, meu bem! Eu sou Dona Síncope! Teoria sem ritmo é mapa sem estrada — e o Brasil é potência mundial em ritmo!',
      'O SAMBA tradicional pulsa em compasso 2/4 (dois tempos: 1, 2). Enquanto marchas marcam forte no 1, no samba o SURDO GRAVE responde firme no tempo 2!',
      'E o segredo do gingado é a SÍNCOPE: atacar uma nota na parte fraca do tempo e segurá-la atravessando o tempo forte!',
    ],
    quadroResumo: {
      titulo: 'DNA do Samba',
      itens: [
        'Compasso: 2/4 (dois tempos por compasso)',
        'Surdo de marcação: acento grave característico no tempo 2',
        'Síncope: nota que começa no tempo fraco e prolonga sobre o forte',
      ],
    },
    perguntas: [
      {
        enunciado: 'Qual é o compasso tradicional do samba e qual tempo o surdo grave acentua para dar o balanço típico?',
        opcoes: [
          'Compasso 3/4, acento no tempo 1',
          'Compasso 2/4, surdo grave respondendo no tempo 2',
          'Compasso 6/8, sem acento',
          'Compasso 5/4, acento no tempo 5',
        ],
        correta: 1,
        explicacao: 'O samba é em 2/4 e o surdo grave no tempo 2 cria aquela resposta balançada que faz todo mundo sambar!',
      },
    ],
    falaVitoria: 'Isso tem swing! Leve o Peitoral do Ritual épico para carregar o pulso brasileiro!',
    recompensa: {
      xp: 1750,
      coins: 26000,
      armaduraId: 'epica_ritual_peito',
    },
  },
  {
    id: 'hist_c6_m2',
    capitulo: 6,
    ordem: 17,
    titulo: 'Baião, Forró e o Modo Nordestino',
    subtitulo: 'Zabumba, triângulo, sanfona e o sabor Mixolídio',
    icone: 'sanfona',
    npcId: 'dona_sincope',
    localDica: 'Dona Síncope caminha na Avenida Sul Leste, perto da Sala das Magias',
    falas: [
      'Subindo para o Nordeste, Luiz Gonzaga eternizou o BAIÃO e o FORRÓ pé-de-serra com um trio perfeito: zabumba, triângulo e sanfona!',
      'A zabumba faz a célula rítmica sincopada nos graves (e o bacalhau estala na pele de baixo), enquanto o triângulo desenha um pulso agudo brilhante.',
      'Na melodia, muitos baiões usam o MODO MIXOLÍDIO — uma escala maior com a 7ª menor (em Dó: Sib em vez de Si). Dá aquele tempero nordestino inconfundível!',
    ],
    quadroResumo: {
      titulo: 'Baião & Forró Pé-de-Serra',
      itens: [
        'Trio clássico: Zabumba (grave) + Triângulo (agudo) + Sanfona',
        'Forró engloba ritmos como Baião, Xote e Arrasta-pé',
        'Modo Mixolídio: escala maior com 7ª menor (ex.: Dó a Dó com Sib)',
      ],
    },
    perguntas: [
      {
        enunciado: 'Qual formação instrumental é o trio clássico do baião e do forró pé-de-serra?',
        opcoes: [
          'Piano, violino e flauta',
          'Zabumba, triângulo e sanfona',
          'Guitarra, baixo e sintetizador',
          'Trompete, saxofone e bateria',
        ],
        correta: 1,
        explicacao: 'Zabumba, triângulo e sanfona formam o trio clássico consagrado por Luiz Gonzaga no baião e forró!',
      },
    ],
    falaVitoria: 'Aí sim! Já dá para ouvir o triângulo tilintando pela praça inteira!',
    recompensa: {
      xp: 1950,
      coins: 30000,
    },
  },
  {
    id: 'hist_c6_m3',
    capitulo: 6,
    ordem: 18,
    titulo: 'Bossa Nova e MPB',
    subtitulo: 'Violão sincopado e harmonias ricas com extensões',
    icone: 'guitarra',
    npcId: 'dona_sincope',
    localDica: 'Dona Síncope caminha na Avenida Sul Leste, perto da Sala das Magias',
    falas: [
      'No fim dos anos 1950, a BOSSA NOVA revolucionou o mundo: João Gilberto levou a batida do tamborim do samba para os dedos do violão, com o polegar fazendo o papel do surdo!',
      'Tom Jobim e Vinícius uniram essa batida suave a harmonias sofisticadas: acordes com 7M, 9ª, 6ª e 13ª, além de cadências ii - V - I.',
      'Desse encontro nasceu a rica MPB, misturando ritmos brasileiros com liberdade harmônica e letras marcantes!',
    ],
    quadroResumo: {
      titulo: 'Bossa Nova & MPB',
      itens: [
        'Batida de violão: polegar marca o baixo, dedos fazem a síncope',
        'Harmonia: acordes com 7M, 6, 9 e 13 + cadência ii - V - I',
        'MPB: mistura criativa dos ritmos do Brasil com harmonia rica',
      ],
    },
    perguntas: [
      {
        enunciado: 'Qual combinação define melhor a sonoridade clássica da Bossa Nova?',
        opcoes: [
          'Power chords pesados com distorção e compasso 3/4',
          'Batida sincopada derivada do samba + acordes com 7M e extensões (9ª, 13ª)',
          'Apenas notas sem acordes em volume fortíssimo',
          'Somente percussão sem melodia',
        ],
        correta: 1,
        explicacao: 'A Bossa Nova combina a síncope leve herdada do samba com harmonias ricas (7M, 9ª, 13ª) e canto íntimo!',
      },
    ],
    falaVitoria: '6ª Página restaurada! Receba uma ARMA ÉPICA para sua classe e vá encontrar o Maestro Groovinho ao Norte da Praça!',
    recompensa: {
      xp: 2200,
      coins: 36000,
      armaRaridade: 'epica',
      fragmentos: 16,
    },
  },

  // ==================== CAPÍTULO 7 ====================
  {
    id: 'hist_c7_m1',
    capitulo: 7,
    ordem: 19,
    titulo: 'Rock e o Peso do Backbeat',
    subtitulo: '4/4, caixa nos tempos 2 e 4, riffs e energia',
    icone: 'raio',
    npcId: 'maestro_groovinho',
    localDica: 'Maestro Groovinho caminha na Avenida Norte da Praça Central',
    falas: [
      'Chegou o último capítulo! Eu sou o Maestro Groovinho. Vamos fechar a 7ª página com Rock, Pop e o Grande Concerto da Accord Land!',
      'O ROCK nasceu do blues e do rhythm & blues. Sua marca registrada no compasso 4/4 é o BACKBEAT: bumbo firme nos tempos 1 e 3, e caixa estalando forte nos tempos 2 e 4!',
      'Junte isso a riffs marcantes na pentatônica menor e power chords (1ª + 5ª) e você tem a receita que faz estádios pularem!',
    ],
    quadroResumo: {
      titulo: 'Fundamentos do Rock',
      itens: [
        'Compasso predominante: 4/4',
        'Backbeat: acento forte da caixa nos tempos 2 e 4',
        'Riffs na pentatônica menor + Power Chords (ex.: E5, A5, D5)',
      ],
    },
    perguntas: [
      {
        enunciado: 'No rock em compasso 4/4, em quais tempos a caixa da bateria normalmente bate forte criando o "backbeat"?',
        opcoes: ['Tempos 1 e 2', 'Tempos 1 e 3', 'Tempos 2 e 4', 'Apenas no tempo 1'],
        correta: 2,
        explicacao: 'O backbeat acentua os tempos 2 e 4 na caixa — é o que faz a cabeça balançar no rock e no pop!',
      },
    ],
    falaVitoria: 'Pura energia! Vista os Sapatos do Maestro épicos para entrar no palco principal!',
    recompensa: {
      xp: 2450,
      coins: 42000,
      armaduraId: 'epica_maestro_botas',
    },
  },
  {
    id: 'hist_c7_m2',
    capitulo: 7,
    ordem: 20,
    titulo: 'Pop: Forma, Refrão e Dinâmica',
    subtitulo: 'Como uma canção prende a atenção do começo ao fim',
    icone: 'microfone',
    npcId: 'maestro_groovinho',
    localDica: 'Maestro Groovinho caminha na Avenida Norte da Praça Central',
    falas: [
      'O POP conversa com todo mundo porque organiza muito bem a FORMA e a DINÂMICA da música!',
      'A estrutura clássica tem: VERSO (conta a história mais suave), PRÉ-REFRÃO (sobe a expectativa), REFRÃO (o clímax grudento e mais cheio) e PONTE (um respiro com acordes novos antes do refrão final).',
      'Controlar a DINÂMICA (tocar suave no verso e abrir tudo no refrão) vale mais do que tocar mil notas rápidas!',
    ],
    quadroResumo: {
      titulo: 'Arquitetura de uma Canção Pop',
      itens: [
        'Verso -> Pré-Refrão -> Refrão -> Ponte -> Refrão Final',
        'Dinâmica: contraste entre suave (p) e forte (f) cria emoção',
        'Gancho (Hook): melodia ou ritmo curto fácil de lembrar',
      ],
    },
    perguntas: [
      {
        enunciado: 'Qual seção da música pop serve para trazer um contraste novo antes de voltar com tudo ao refrão final?',
        opcoes: ['A introdução', 'A ponte (bridge)', 'A afinação', 'O metrônomo'],
        correta: 1,
        explicacao: 'A ponte (bridge) muda harmonia ou melodia perto do final para renovar o ouvido antes do último refrão!',
      },
    ],
    falaVitoria: 'Você pensa como um verdadeiro arranjador! Receba a Armadura da Clave épica — falta só o Grande Concerto!',
    recompensa: {
      xp: 2750,
      coins: 48000,
      armaduraId: 'epica_clave_peito',
    },
  },
  {
    id: 'hist_c7_m3',
    capitulo: 7,
    ordem: 21,
    titulo: 'O Grande Concerto da Accord Land',
    subtitulo: 'Desafio final unindo escalas, acordes, harmonia e ritmos',
    icone: 'coroa',
    npcId: 'maestro_groovinho',
    localDica: 'Maestro Groovinho caminha na Avenida Norte da Praça Central',
    falas: [
      'Chegou o momento histórico! Todas as 7 páginas da Grande Partitura Popular estão diante de nós.',
      'Para acender a harmonia eterna da Accord Land, supere o Desafio do Grande Concerto com 3 perguntas misturando tudo que você aprendeu!',
      'Respire fundo, confie no seu ouvido e vamos tocar juntos!',
    ],
    quadroResumo: {
      titulo: 'Revisão do Grande Concerto',
      itens: [
        'Escalas: T-T-S-T-T-T-S (maior), relativa menor no 6º grau, pentatônica (5 notas)',
        'Harmonia: tríades 1-3-5, tétrades com 7M/7, graus I-IV-V maiores e ii-iii-vi menores',
        'Ritmos: samba 2/4 com síncope, baião (zabumba/triângulo/sanfona), bossa (7M), rock (2 e 4)',
      ],
    },
    perguntas: [
      {
        enunciado: '1/3 · Qual é a relativa menor de Dó maior (C) e quais notas formam sua tríade?',
        opcoes: [
          'Em (Mi, Sol, Si)',
          'Am (Lá, Dó, Mi)',
          'Dm (Ré, Fá, Lá)',
          'Gm (Sol, Sib, Ré)',
        ],
        correta: 1,
        explicacao: 'O 6º grau de Dó maior é Lá: a relativa menor é Am, formada por Lá, Dó e Mi!',
      },
      {
        enunciado: '2/3 · Na progressão ii - V - I em Dó maior (clássica da Bossa Nova e MPB), quais são os três acordes?',
        opcoes: [
          'C7M - F7M - G7',
          'Dm7 - G7 - C7M',
          'Em7 - Am7 - F7M',
          'Am7 - G7 - F7M',
        ],
        correta: 1,
        explicacao: 'Em Dó maior: ii = Dm7 (subdominante), V = G7 (dominante) e I = C7M (tônica)!',
      },
      {
        enunciado: '3/3 · Qual recurso rítmico faz uma nota começar no tempo fraco e se estender pelo tempo forte, dando o swing do samba e da bossa nova?',
        opcoes: ['Oitava', 'Síncope', 'Afinação', 'Tríade'],
        correta: 1,
        explicacao: 'A síncope desloca o acento para o contratempo e dá vida ao swing da música brasileira!',
      },
    ],
    falaVitoria: 'A GRANDE PARTITURA FOI RESTAURADA! Você é oficialmente Mestre da Teoria Popular de Accord Land! Receba a Coroa da Orquestra LENDÁRIA e sua ARMA LENDÁRIA!',
    recompensa: {
      xp: 3500,
      coins: 65000,
      armaduraId: 'lendaria_orquestra_capacete',
      armaRaridade: 'lendaria',
      fragmentos: 24,
    },
  },
];

export function carregarHistoria(): EstadoHistoria {
  try {
    const raw = localStorage.getItem(CHAVE_HISTORIA);
    if (!raw) return { concluidas: [], atualizadoEm: '' };
    const parsed = JSON.parse(raw) as Partial<EstadoHistoria> | null;
    if (!parsed || !Array.isArray(parsed.concluidas)) return { concluidas: [], atualizadoEm: '' };
    const validas = new Set(MISSOES_HISTORIA.map(m => m.id));
    const limpas = Array.from(new Set(parsed.concluidas.filter(id => typeof id === 'string' && validas.has(id))));
    return {
      concluidas: limpas,
      atualizadoEm: typeof parsed.atualizadoEm === 'string' ? parsed.atualizadoEm : '',
    };
  } catch {
    return { concluidas: [], atualizadoEm: '' };
  }
}

export function salvarHistoria(estado: EstadoHistoria): void {
  try {
    localStorage.setItem(CHAVE_HISTORIA, JSON.stringify(estado));
  } catch {
    /* sem espaço ou modo privado */
  }
}

export function obterMissaoHistoriaAtiva(estado: EstadoHistoria): MissaoHistoria | null {
  const feitas = new Set(estado.concluidas);
  for (const m of MISSOES_HISTORIA) {
    if (!feitas.has(m.id)) return m;
  }
  return null;
}

export function concluirMissaoHistoria(
  estado: EstadoHistoria,
  missaoId: string,
): { estado: EstadoHistoria; jaConcluida: boolean } {
  if (estado.concluidas.includes(missaoId)) {
    return { estado, jaConcluida: true };
  }
  const novo: EstadoHistoria = {
    concluidas: [...estado.concluidas, missaoId],
    atualizadoEm: new Date().toISOString(),
  };
  salvarHistoria(novo);
  return { estado: novo, jaConcluida: false };
}

export function contarHistoriaConcluidas(estado: EstadoHistoria): number {
  return estado.concluidas.length;
}

export function obterNpcHistoriaPorId(id: string): NpcHistoriaDef | undefined {
  return NPCS_HISTORIA.find(n => n.id === id);
}

export function missoesDoCapitulo(numero: number): MissaoHistoria[] {
  return MISSOES_HISTORIA.filter(m => m.capitulo === numero);
}

export function historiaConcluida(estado: EstadoHistoria): boolean {
  return estado.concluidas.length >= MISSOES_HISTORIA.length;
}
