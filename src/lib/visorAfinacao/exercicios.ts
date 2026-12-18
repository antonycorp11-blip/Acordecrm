// Exercícios do Visor de afinação: tipos, nomes das notas, modelos prontos,
// faixas de voz, gravação cantando (voz -> notas) e nota final do treino.

export type NotaExercicio = { m: number; d: number }; // m = nota MIDI, d = duração em tempos

export type Exercicio = {
  id?: number;
  nome: string;
  notas: NotaExercicio[];
  bpm: number;
  tolerancia: number; // cents para contar como afinado
  link_token?: string;
  professor_id?: number | null;
  professor_nome?: string | null;
};

const NOMES = ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si'];

export const nomeNota = (m: number, comOitava = true) => {
  const r = Math.round(m);
  const nome = NOMES[((r % 12) + 12) % 12];
  return comOitava ? `${nome}${Math.floor(r / 12) - 1}` : nome;
};

export const ehTeclaPreta = (m: number) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);

export type FaixaVoz = 'soprano' | 'contralto' | 'tenor' | 'baixo';

export const FAIXAS: { id: FaixaVoz; nome: string; base: number }[] = [
  { id: 'soprano', nome: 'Soprano', base: 60 }, // Dó4
  { id: 'contralto', nome: 'Contralto', base: 55 }, // Sol3
  { id: 'tenor', nome: 'Tenor', base: 48 }, // Dó3
  { id: 'baixo', nome: 'Baixo', base: 43 }, // Sol2
];

export type Modelo = { id: string; nome: string; descricao: string; intervalos: number[]; duracoes?: number[] };

export const MODELOS: Modelo[] = [
  { id: 'nota-fixa', nome: 'Nota fixa', descricao: 'Segurar a mesma nota', intervalos: [0, 0, 0], duracoes: [4, 4, 4] },
  { id: 'escala', nome: 'Escala maior', descricao: 'Sobe e desce 5 notas', intervalos: [0, 2, 4, 5, 7, 5, 4, 2, 0], duracoes: [1, 1, 1, 1, 2, 1, 1, 1, 2] },
  { id: 'escala-oitava', nome: 'Escala completa', descricao: 'Sobe e desce a oitava', intervalos: [0, 2, 4, 5, 7, 9, 11, 12, 11, 9, 7, 5, 4, 2, 0] },
  { id: 'arpejo', nome: 'Arpejo', descricao: 'Saltos de 3ª e 5ª', intervalos: [0, 4, 7, 12, 7, 4, 0], duracoes: [1, 1, 1, 2, 1, 1, 2] },
  { id: 'terças', nome: 'Terças', descricao: 'Dó Mi, Ré Fá, Mi Sol...', intervalos: [0, 4, 2, 5, 4, 7, 5, 9, 7] },
  { id: 'sirene', nome: 'Sirene', descricao: 'Grave, agudo e volta', intervalos: [0, 7, 12, 7, 0], duracoes: [2, 2, 3, 2, 3] },
];

export function exercicioDeModelo(modelo: Modelo, base: number): Exercicio {
  return {
    nome: modelo.nome,
    notas: modelo.intervalos.map((i, k) => ({ m: base + i, d: modelo.duracoes?.[k] ?? 1 })),
    bpm: 70,
    tolerancia: 25,
  };
}

export const transpor = (ex: Exercicio, semitons: number): Exercicio => ({
  ...ex,
  notas: ex.notas.map((n) => ({ ...n, m: n.m + semitons })),
});

export function faixaDoExercicio(notas: NotaExercicio[]) {
  if (!notas.length) return { min: 60, max: 72 };
  const ms = notas.map((n) => n.m);
  return { min: Math.min(...ms), max: Math.max(...ms) };
}

/** Linha do tempo: início e fim de cada nota em segundos (com 1 tempo de pausa no começo). */
export function linhaDoTempo(ex: Exercicio) {
  const seg = 60 / Math.max(30, ex.bpm);
  let t = 0;
  return ex.notas.map((n) => {
    const ini = t;
    t += n.d * seg;
    return { ...n, ini, fim: t };
  });
}

export const duracaoTotal = (ex: Exercicio) => ex.notas.reduce((s, n) => s + n.d, 0) * (60 / Math.max(30, ex.bpm));

/**
 * Transforma uma gravação cantada em notas.
 * amostras: leituras a cada ~33 ms ({t em segundos, midi ou null}).
 */
export function vozParaNotas(amostras: { t: number; midi: number | null }[], bpm: number): NotaExercicio[] {
  const seg = 60 / Math.max(30, bpm);
  const blocos: { m: number; ini: number; fim: number }[] = [];
  let atual: { m: number; ini: number; fim: number; leituras: number[] } | null = null;

  for (const a of amostras) {
    if (a.midi == null) {
      if (atual && a.t - atual.fim > 0.15) {
        blocos.push({ m: Math.round(mediana(atual.leituras)), ini: atual.ini, fim: atual.fim });
        atual = null;
      }
      continue;
    }
    const r = Math.round(a.midi);
    if (atual && Math.abs(a.midi - mediana(atual.leituras.slice(-6))) < 0.7) {
      atual.leituras.push(a.midi);
      atual.fim = a.t;
    } else {
      if (atual) blocos.push({ m: Math.round(mediana(atual.leituras)), ini: atual.ini, fim: atual.fim });
      atual = { m: r, ini: a.t, fim: a.t, leituras: [a.midi] };
    }
  }
  if (atual) blocos.push({ m: Math.round(mediana(atual.leituras)), ini: atual.ini, fim: atual.fim });

  // Descarta trechos muito curtos (escorregões da voz) e junta notas iguais seguidas.
  const bons = blocos.filter((b) => b.fim - b.ini >= 0.18);
  const juntas: typeof bons = [];
  for (const b of bons) {
    const ult = juntas[juntas.length - 1];
    if (ult && ult.m === b.m && b.ini - ult.fim < 0.35) ult.fim = b.fim;
    else juntas.push({ ...b });
  }
  return juntas.map((b) => ({ m: b.m, d: Math.max(0.5, Math.round(((b.fim - b.ini) / seg) * 2) / 2) }));
}

function mediana(v: number[]) {
  const s = [...v].sort((a, b) => a - b);
  const k = s.length >> 1;
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
}

export type ResultadoNota = { m: number; acerto: number; tendencia: 'certo' | 'alto' | 'baixo' | 'sem_voz' };
export type ResultadoTreino = { nota: number; porNota: ResultadoNota[] };

/**
 * Calcula a nota do treino. leituras[i] guarda as diferenças em cents
 * medidas durante a nota i (null = não cantou naquele instante).
 */
export function calcularResultado(ex: Exercicio, leituras: (number | null)[][]): ResultadoTreino {
  const porNota: ResultadoNota[] = ex.notas.map((n, i) => {
    const l = leituras[i] || [];
    // Ignora o primeiro quarto da nota: tempo natural para a voz chegar.
    const uteis = l.slice(Math.floor(l.length * 0.25));
    const cantadas = uteis.filter((c): c is number => c != null);
    if (!uteis.length || cantadas.length < uteis.length * 0.2) return { m: n.m, acerto: 0, tendencia: 'sem_voz' };
    const certas = cantadas.filter((c) => Math.abs(c) <= ex.tolerancia).length;
    const acerto = Math.round((certas / uteis.length) * 100);
    const media = cantadas.reduce((s, c) => s + c, 0) / cantadas.length;
    const tendencia = acerto >= 80 || Math.abs(media) <= ex.tolerancia ? 'certo' : media > 0 ? 'alto' : 'baixo';
    return { m: n.m, acerto, tendencia };
  });
  const pesoTotal = ex.notas.reduce((s, n) => s + n.d, 0) || 1;
  const nota = Math.round(porNota.reduce((s, r, i) => s + r.acerto * ex.notas[i].d, 0) / pesoTotal);
  return { nota, porNota };
}

export function dicaDoResultado(r: ResultadoTreino): string {
  const altas = r.porNota.filter((p) => p.tendencia === 'alto').map((p) => nomeNota(p.m, false));
  const baixas = r.porNota.filter((p) => p.tendencia === 'baixo').map((p) => nomeNota(p.m, false));
  const semVoz = r.porNota.filter((p) => p.tendencia === 'sem_voz').length;
  if (semVoz > r.porNota.length / 2) return 'Quase não ouvi sua voz. Cante mais perto do celular, num lugar sem barulho.';
  if (r.nota >= 90) return 'Afinação excelente! Tente subir o tom ou deixar a exigência mais alta.';
  const uniq = (a: string[]) => [...new Set(a)].join(', ');
  if (altas.length && altas.length >= baixas.length)
    return `No ${uniq(altas)} a voz passou um pouco do ponto. Chegue na nota com calma, sem empurrar o ar.`;
  if (baixas.length)
    return `No ${uniq(baixas)} a voz ficou um pouco baixa. Pense a nota mais em cima e mantenha o apoio até o fim.`;
  return 'Bom treino! Repita mais uma vez para firmar as notas.';
}
