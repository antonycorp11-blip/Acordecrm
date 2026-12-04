// Banco de dicas curtas de teoria musical popular brasileira e mundial.
// Usado em telas de transição/carregamento, falas de NPCs, painel de missões e banners.

export type CategoriaDica =
  | 'notas'
  | 'intervalos'
  | 'escalas'
  | 'acordes'
  | 'harmonia'
  | 'cifras'
  | 'ritmos';

export type DicaMusical = {
  id: number;
  categoria: CategoriaDica;
  titulo: string;
  texto: string;
  icone: string;
};

export const DICAS_MUSICAIS: DicaMusical[] = [
  // Notas e acidentes
  {
    id: 1,
    categoria: 'notas',
    titulo: 'Sete notas, doze sons',
    texto: 'Existem 7 notas naturais (Dó a Si), mas com sustenidos e bemóis a música ocidental usa 12 sons por oitava.',
    icone: 'nota',
  },
  {
    id: 2,
    categoria: 'notas',
    titulo: 'Semitom natural',
    texto: 'Entre Mi e Fá e entre Si e Dó já existe apenas meio tom (1 semitom) — por isso não há tecla preta entre elas!',
    icone: 'teclado',
  },
  {
    id: 3,
    categoria: 'notas',
    titulo: 'Sustenido (#) e Bemol (b)',
    texto: 'O sustenido (#) sobe a nota em meio tom (1 casa no violão); o bemol (b) desce meio tom.',
    icone: 'guitarra',
  },
  {
    id: 4,
    categoria: 'notas',
    titulo: 'Enarmonia',
    texto: 'Dó# e Réb soam exatamente iguais no violão e no teclado: notas com nomes diferentes e mesmo som são enarmônicas.',
    icone: 'clave',
  },
  {
    id: 5,
    categoria: 'notas',
    titulo: 'Tom = 2 semitons',
    texto: 'Um tom inteiro equivale a pular 2 casas no braço do violão ou 2 teclas vizinhas (contando pretas e brancas) no piano.',
    icone: 'regua',
  },

  // Intervalos
  {
    id: 6,
    categoria: 'intervalos',
    titulo: 'Terça maior vs menor',
    texto: 'A terça define a emoção do acorde: 2 tons (terça maior) soam abertos e alegres; 1,5 tom (terça menor) soam melancólicos.',
    icone: 'coracao',
  },
  {
    id: 7,
    categoria: 'intervalos',
    titulo: 'Quinta justa',
    texto: 'A quinta justa (3,5 tons) é tão firme que forma o famoso power chord do rock, tocando só a fundamental e a quinta!',
    icone: 'raio',
  },
  {
    id: 8,
    categoria: 'intervalos',
    titulo: 'Oitava',
    texto: 'Subir uma oitava significa tocar a mesma nota com o dobro da frequência: mais aguda, mas com a mesma identidade.',
    icone: 'espiral',
  },
  {
    id: 9,
    categoria: 'intervalos',
    titulo: 'Quarta justa',
    texto: 'As cordas graves do violão e do baixo são afinadas em quartas justas: Mi, Lá, Ré e Sol.',
    icone: 'guitarra',
  },
  {
    id: 10,
    categoria: 'intervalos',
    titulo: 'Trítono: tensão máxima',
    texto: 'O intervalo de 3 tons (como Fá e Si dentro do acorde G7) cria forte tensão que puxa a música para resolver em Dó.',
    icone: 'fogo',
  },

  // Escalas
  {
    id: 11,
    categoria: 'escalas',
    titulo: 'Fórmula da Escala Maior',
    texto: 'Toda escala maior segue o mesmo mapa de distâncias: Tom - Tom - Semitom - Tom - Tom - Tom - Semitom.',
    icone: 'bussola',
  },
  {
    id: 12,
    categoria: 'escalas',
    titulo: 'Relativa Menor',
    texto: 'Toda escala maior tem uma irmã menor no 6º grau com as mesmas notas: Dó maior (C) e Lá menor (Am) são relativas!',
    icone: 'pessoas',
  },
  {
    id: 13,
    categoria: 'escalas',
    titulo: 'Pentatônica: 5 notas mágicas',
    texto: 'A escala pentatônica tira os dois semitons mais tensos e deixa 5 notas super musicais, perfeitas para improvisar solos.',
    icone: 'estrela',
  },
  {
    id: 14,
    categoria: 'escalas',
    titulo: 'Blue Note do Blues e Rock',
    texto: 'Adicionar a 5ª diminuta (blue note) à pentatônica menor cria a famosa Escala de Blues, cheia de expressão!',
    icone: 'brilho',
  },
  {
    id: 15,
    categoria: 'escalas',
    titulo: 'Modo Mixolídio no Baião',
    texto: 'O baião nordestino usa muito o modo Mixolídio: uma escala maior com a 7ª abaixada em meio tom (7ª menor).',
    icone: 'sanfona',
  },

  // Acordes
  {
    id: 16,
    categoria: 'acordes',
    titulo: 'Tríade básica',
    texto: 'Um acorde básico (tríade) junta 3 notas pulando de duas em duas na escala: 1ª (fundamental), 3ª e 5ª.',
    icone: 'teclado',
  },
  {
    id: 17,
    categoria: 'acordes',
    titulo: 'Acorde com Sétima Maior (7M)',
    texto: 'Somar a 7ª maior (meio tom abaixo da oitava) dá aquele som sofisticado e suave da Bossa Nova e da MPB.',
    icone: 'sol',
  },
  {
    id: 18,
    categoria: 'acordes',
    titulo: 'Acorde Dominante (7)',
    texto: 'Um acorde maior com 7ª menor (ex: G7) gera movimento e prepara o ouvido para descansar no acorde principal (C).',
    icone: 'alvo',
  },
  {
    id: 19,
    categoria: 'acordes',
    titulo: 'Acorde Sus4',
    texto: 'No acorde sus4 (como Dsus4), a 3ª é trocada pela 4ª, criando um suspense gostoso antes de voltar para a 3ª.',
    icone: 'onda',
  },
  {
    id: 20,
    categoria: 'acordes',
    titulo: 'Inversão de Acorde',
    texto: 'Quando o baixo toca outra nota do acorde que não a fundamental (ex: C/E = Dó com baixo em Mi), temos uma inversão.',
    icone: 'ciclo',
  },

  // Campo harmônico e harmonia
  {
    id: 21,
    categoria: 'harmonia',
    titulo: 'Campo Harmônico Maior',
    texto: 'Os 7 acordes naturais de um tom maior seguem sempre a ordem: I maior, ii menor, iii menor, IV maior, V maior, vi menor e vii meio-diminuto.',
    icone: 'livro',
  },
  {
    id: 22,
    categoria: 'harmonia',
    titulo: 'Tônica, Subdominante e Dominante',
    texto: 'Na harmonia popular, o grau I é casa (repouso), o IV é passeio (subdominante) e o V7 é vontade de voltar (dominante).',
    icone: 'casa',
  },
  {
    id: 23,
    categoria: 'harmonia',
    titulo: 'Progressão Pop I - V - vi - IV',
    texto: 'Centenas de sucessos do pop, rock e sertanejo usam I - V - vi - IV. Em Dó maior isso vira: C - G - Am - F!',
    icone: 'trofeu',
  },
  {
    id: 24,
    categoria: 'harmonia',
    titulo: 'Cadência ii - V - I',
    texto: 'A sequência ii - V - I (como Dm7 - G7 - C7M) é a estrada favorita da Bossa Nova, do Samba, do Jazz e da MPB.',
    icone: 'pergaminho',
  },
  {
    id: 25,
    categoria: 'harmonia',
    titulo: 'Transpor de tom',
    texto: 'Se uma música fica aguda demais para cantar, você pode mover todos os acordes na mesma distância de semitons: isso é transpor!',
    icone: 'microfone',
  },

  // Cifras
  {
    id: 26,
    categoria: 'cifras',
    titulo: 'As 7 letras da cifra',
    texto: 'Nas cifras, as notas usam letras do alfabeto começando no Lá: A=Lá, B=Si, C=Dó, D=Ré, E=Mi, F=Fá, G=Sol.',
    icone: 'pergaminho',
  },
  {
    id: 27,
    categoria: 'cifras',
    titulo: 'Símbolos na cifra',
    texto: '"m" indica menor (Am), "7" indica sétima menor (G7), "7M" ou "maj7" indica sétima maior (C7M) e "º" indica diminuto.',
    icone: 'livro',
  },
  {
    id: 28,
    categoria: 'cifras',
    titulo: 'Barra na cifra (C/G)',
    texto: 'A barra "/" mostra qual nota vai no baixo (nota mais grave). Em C/G você toca o acorde de Dó com o Sol no baixo.',
    icone: 'guitarra',
  },
  {
    id: 29,
    categoria: 'cifras',
    titulo: 'Acorde com Nona (add9)',
    texto: 'A 9ª é a 2ª nota da escala uma oitava acima. Em Cadd9, basta adicionar o Ré ao acorde de Dó para deixá-lo mais brilhante.',
    icone: 'brilho',
  },

  // Ritmos brasileiros e mundiais
  {
    id: 30,
    categoria: 'ritmos',
    titulo: 'Samba: o coração no tempo 2',
    texto: 'O samba é escrito em compasso 2/4 e o surdo grave responde forte no tempo 2, dando o balanço inconfundível da roda.',
    icone: 'pandeiro',
  },
  {
    id: 31,
    categoria: 'ritmos',
    titulo: 'Síncope brasileira',
    texto: 'Síncope é quando uma nota começa no tempo fraco e se prolonga pelo tempo forte — é o segredo do swing do samba e da bossa!',
    icone: 'tambor',
  },
  {
    id: 32,
    categoria: 'ritmos',
    titulo: 'Baião: trio nordestino',
    texto: 'O baião de Luiz Gonzaga brilha com três timbres juntos: zabumba no grave, triângulo no agudo e sanfona na harmonia e melodia.',
    icone: 'sanfona',
  },
  {
    id: 33,
    categoria: 'ritmos',
    titulo: 'Forró e Xote',
    texto: 'O xote tem andamento mais cadenciado e leve que o baião, com zabumba marcando "tum-tá-tum" bem dançante.',
    icone: 'sol',
  },
  {
    id: 34,
    categoria: 'ritmos',
    titulo: 'Bossa Nova',
    texto: 'A batida da Bossa Nova adaptou o tamborim do samba para o polegar e os dedos do violão, somando acordes com 7M e 9.',
    icone: 'guitarra',
  },
  {
    id: 35,
    categoria: 'ritmos',
    titulo: 'MPB: encontro de estilos',
    texto: 'A MPB mistura ritmos brasileiros (samba, baião, bossa, ijexá) com harmonia rica e letras poéticas de forte expressão.',
    icone: 'microfone',
  },
  {
    id: 36,
    categoria: 'ritmos',
    titulo: 'Rock e o Backbeat',
    texto: 'No rock em 4/4, o bumbo segura os tempos 1 e 3 enquanto a caixa estala forte nos tempos 2 e 4 (o famoso backbeat).',
    icone: 'raio',
  },
  {
    id: 37,
    categoria: 'ritmos',
    titulo: 'Pop e a Forma da Canção',
    texto: 'A maioria das músicas pop organiza a emoção em Verso, Pré-Refrão, Refrão (o ponto mais marcante) e Ponte.',
    icone: 'estrela',
  },
  {
    id: 38,
    categoria: 'ritmos',
    titulo: 'O Silêncio é Música',
    texto: 'Pausas não são erros: o espaço de silêncio entre as notas dá respiro, groove e faz o próximo ataque soar muito mais forte!',
    icone: 'ampulheta',
  },
];

export function sortearDicaMusical(categoria?: CategoriaDica, evitarId?: number): DicaMusical {
  const filtradas = categoria ? DICAS_MUSICAIS.filter(d => d.categoria === categoria) : DICAS_MUSICAIS;
  const semRepetir = evitarId !== undefined ? filtradas.filter(d => d.id !== evitarId) : filtradas;
  const pool = semRepetir.length > 0 ? semRepetir : DICAS_MUSICAIS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function obterDicaPorIndice(idx: number): DicaMusical {
  const n = Math.abs(Math.floor(idx)) % DICAS_MUSICAIS.length;
  return DICAS_MUSICAIS[n];
}
