// Banco de perguntas musicais do Maestro Quiz.

export type PerguntaQuiz = {
  id: number;
  pergunta: string;
  opcoes: string[];
  correta: number;
  dica: string;
};

export const PERGUNTAS_QUIZ: PerguntaQuiz[] = [
  {
    id: 1,
    pergunta: 'Quantos tempos tem o compasso 3/4 (como na valsa)?',
    opcoes: ['2 tempos', '3 tempos', '4 tempos', '6 tempos'],
    correta: 1,
    dica: 'O número de cima (3) indica 3 tempos por compasso.',
  },
  {
    id: 2,
    pergunta: 'Qual nota musical vem logo depois de Mi?',
    opcoes: ['Ré', 'Sol', 'Fá', 'Lá'],
    correta: 2,
    dica: 'A sequência é: Dó, Ré, Mi, Fá, Sol, Lá, Si.',
  },
  {
    id: 3,
    pergunta: 'O que caracteriza um acorde menor?',
    opcoes: [
      'Tem menos cordas no violão',
      'Tem terça menor e som mais triste ou melancólico',
      'Só pode ser tocado bem baixinho',
      'Tem apenas uma nota',
    ],
    correta: 1,
    dica: 'A terça menor dá ao acorde menor aquela sensação mais emotiva.',
  },
  {
    id: 4,
    pergunta: 'Quantas linhas tem a pauta musical (pentagrama)?',
    opcoes: ['4 linhas', '5 linhas', '6 linhas', '7 linhas'],
    correta: 1,
    dica: '"Penta" significa cinco: são 5 linhas e 4 espaços.',
  },
  {
    id: 5,
    pergunta: 'O que significa a sigla BPM na música?',
    opcoes: [
      'Baixo, Piano e Melodia',
      'Batidas Por Minuto',
      'Banda Popular Moderna',
      'Bloco de Partitura Musical',
    ],
    correta: 1,
    dica: 'BPM mede a velocidade (andamento) do pulso da música.',
  },
  {
    id: 6,
    pergunta: 'Na cifra musical, qual letra representa a nota Dó?',
    opcoes: ['A', 'B', 'C', 'D'],
    correta: 2,
    dica: 'Nas cifras: C = Dó, D = Ré, E = Mi, F = Fá, G = Sol, A = Lá, B = Si.',
  },
  {
    id: 7,
    pergunta: 'Na cifra musical, qual letra representa a nota Lá?',
    opcoes: ['A', 'E', 'F', 'G'],
    correta: 0,
    dica: 'A letra A representa a nota Lá (e Am é Lá menor).',
  },
  {
    id: 8,
    pergunta: 'Na cifra musical, qual letra representa a nota Sol?',
    opcoes: ['D', 'F', 'G', 'B'],
    correta: 2,
    dica: 'G é a cifra da nota e do acorde de Sol.',
  },
  {
    id: 9,
    pergunta: 'Na cifra musical, qual letra representa a nota Ré?',
    opcoes: ['C', 'D', 'E', 'F'],
    correta: 1,
    dica: 'D = Ré, logo depois de C = Dó.',
  },
  {
    id: 10,
    pergunta: 'Na cifra musical, qual letra representa a nota Mi?',
    opcoes: ['A', 'C', 'E', 'G'],
    correta: 2,
    dica: 'E representa Mi (e Em representa Mi menor).',
  },
  {
    id: 11,
    pergunta: 'Na cifra musical, qual letra representa a nota Fá?',
    opcoes: ['B', 'D', 'F', 'G'],
    correta: 2,
    dica: 'F é fácil de lembrar: F de Fá!',
  },
  {
    id: 12,
    pergunta: 'Na cifra musical, qual letra representa a nota Si?',
    opcoes: ['A', 'B', 'C', 'E'],
    correta: 1,
    dica: 'B representa a nota Si.',
  },
  {
    id: 13,
    pergunta: 'Quantas notas naturais existem na escala de Dó a Si?',
    opcoes: ['5 notas', '6 notas', '7 notas', '8 notas'],
    correta: 2,
    dica: 'São 7 notas: Dó, Ré, Mi, Fá, Sol, Lá e Si.',
  },
  {
    id: 14,
    pergunta: 'Qual nota vem imediatamente antes de Dó na escala?',
    opcoes: ['Si', 'Lá', 'Ré', 'Sol'],
    correta: 0,
    dica: 'Depois do Si a escala recomeça no Dó mais agudo.',
  },
  {
    id: 15,
    pergunta: 'O que o símbolo sustenido (#) faz com uma nota?',
    opcoes: [
      'Abaixa a nota em meio tom',
      'Eleva a nota em meio tom',
      'Repete a nota duas vezes',
      'Transforma a nota em silêncio',
    ],
    correta: 1,
    dica: 'O sustenido (#) sobe a altura da nota em 1 semitom.',
  },
  {
    id: 16,
    pergunta: 'O que o símbolo bemol (b) faz com uma nota?',
    opcoes: [
      'Eleva a nota em um tom',
      'Abaixa a nota em meio tom',
      'Aumenta o volume do som',
      'Acelera o ritmo',
    ],
    correta: 1,
    dica: 'O bemol (b) desce a altura da nota em 1 semitom.',
  },
  {
    id: 17,
    pergunta: 'Qual aparelho ajuda o músico a manter o tempo constante?',
    opcoes: ['Afinador', 'Metrônomo', 'Capotraste', 'Amplificador'],
    correta: 1,
    dica: 'O metrônomo marca cada batida no BPM escolhido.',
  },
  {
    id: 18,
    pergunta: 'Quantos tempos tem o compasso 4/4 (o mais usado no pop/rock)?',
    opcoes: ['2 tempos', '3 tempos', '4 tempos', '8 tempos'],
    correta: 2,
    dica: 'No 4/4 contamos "1, 2, 3, 4" a cada compasso.',
  },
  {
    id: 19,
    pergunta: 'Quantos espaços existem entre as 5 linhas da pauta?',
    opcoes: ['3 espaços', '4 espaços', '5 espaços', '6 espaços'],
    correta: 1,
    dica: 'A pauta tem 5 linhas e 4 espaços entre elas.',
  },
  {
    id: 20,
    pergunta: 'Quais três notas formam o acorde de Dó maior (C)?',
    opcoes: ['Dó, Ré e Mi', 'Dó, Mi e Sol', 'Dó, Fá e Lá', 'Dó, Sol e Si'],
    correta: 1,
    dica: 'A tríade de C usa a 1ª (Dó), 3ª (Mi) e 5ª (Sol).',
  },
  {
    id: 21,
    pergunta: 'Qual clave é mais usada para escrever notas agudas na partitura?',
    opcoes: ['Clave de Sol', 'Clave de Dó', 'Clave de Fá', 'Clave de Ritmo'],
    correta: 0,
    dica: 'A Clave de Sol indica que a 2ª linha da pauta é a nota Sol.',
  },
  {
    id: 22,
    pergunta: 'Na partitura, o que significa a indicação "p" (piano)?',
    opcoes: [
      'Tocar somente no piano',
      'Parar de tocar',
      'Tocar com volume suave/baixo',
      'Tocar bem rápido',
    ],
    correta: 2,
    dica: 'Em italiano, "piano" significa suave/baixo.',
  },
  {
    id: 23,
    pergunta: 'Na partitura, o que significa a indicação "f" (forte)?',
    opcoes: [
      'Tocar com volume alto/intenso',
      'Tocar bem devagar',
      'Finalizar a música',
      'Tocar a nota Fá',
    ],
    correta: 0,
    dica: '"Forte" (f) indica intensidade sonora mais alta.',
  },
  {
    id: 24,
    pergunta: 'Quantas cordas tem um violão tradicional?',
    opcoes: ['4 cordas', '5 cordas', '6 cordas', '8 cordas'],
    correta: 2,
    dica: 'O violão tradicional tem 6 cordas (Mi, Lá, Ré, Sol, Si, Mi).',
  },
  {
    id: 25,
    pergunta: 'Quantas cordas tem um ukulele tradicional?',
    opcoes: ['3 cordas', '4 cordas', '6 cordas', '12 cordas'],
    correta: 1,
    dica: 'O ukulele tradicional tem 4 cordas (Sol, Dó, Mi, Lá).',
  },
  {
    id: 26,
    pergunta: 'O que é uma tríade na música?',
    opcoes: [
      'Uma música com 3 minutos',
      'Um acorde formado por 3 notas',
      'Três instrumentos iguais',
      'Uma pausa de 3 tempos',
    ],
    correta: 1,
    dica: 'Tríade é o acorde básico de 3 notas: fundamental, terça e quinta.',
  },
  {
    id: 27,
    pergunta: 'O que é melodia?',
    opcoes: [
      'Notas tocadas uma após a outra formando o "canto" da música',
      'Somente a batida da bateria',
      'O volume dos alto-falantes',
      'O nome do afinador',
    ],
    correta: 0,
    dica: 'Melodia é a linha principal que costumamos cantarolar.',
  },
  {
    id: 28,
    pergunta: 'O que é harmonia?',
    opcoes: [
      'A velocidade da música',
      'Notas tocadas juntas formando acordes que acompanham a melodia',
      'A letra escrita no papel',
      'Apenas notas agudas',
    ],
    correta: 1,
    dica: 'A harmonia dá base e cor à melodia por meio dos acordes.',
  },
  {
    id: 29,
    pergunta: 'O que a letra "m" minúscula indica na cifra "Am"?',
    opcoes: ['Acorde maior', 'Acorde menor', 'Tocar com a mão direita', 'Música moderada'],
    correta: 1,
    dica: '"Am" significa Lá menor ("m" minúsculo = menor).',
  },
  {
    id: 30,
    pergunta: 'O que uma pausa representa na partitura?',
    opcoes: [
      'Tocar mais forte',
      'Um momento de silêncio com duração medida',
      'Trocar de instrumento',
      'Acelerar o compasso',
    ],
    correta: 1,
    dica: 'Na música, o silêncio também tem tempo e faz parte do ritmo!',
  },
  {
    id: 31,
    pergunta: 'Qual instrumento é usado para deixar as cordas na afinação certa?',
    opcoes: ['Afinador', 'Palheta', 'Baqueta', 'Estante'],
    correta: 0,
    dica: 'O afinador mostra se a nota está mais grave ou mais aguda que o ideal.',
  },
  {
    id: 32,
    pergunta: 'O que significa "andamento" de uma música?',
    opcoes: [
      'A cor do instrumento',
      'A velocidade com que a música é tocada',
      'O número de músicos no palco',
      'A altura do microfone',
    ],
    correta: 1,
    dica: 'Andamento pode ser lento, moderado ou rápido (medido em BPM).',
  },
];

export function sortearPergunta(evitarIds: number[]): PerguntaQuiz {
  const disponiveis = PERGUNTAS_QUIZ.filter(q => !evitarIds.includes(q.id));
  const pool = disponiveis.length > 0 ? disponiveis : PERGUNTAS_QUIZ;
  return pool[Math.floor(Math.random() * pool.length)];
}
