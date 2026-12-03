// Ranking da escola + sincronização em lotes do XP ganho na Accord Land.

export type AlunoRanking = {
  id: number | string;
  nome: string;
  xp: number;
  foto_url?: string | null;
};

export const CHAVE_XP_PENDENTE = 'accordland_xp_pendente';
const MAX_LOTE_XP = 300;

const PREPOSICOES = new Set(['de', 'da', 'do', 'dos', 'das', 'e']);

function capitalizar(palavra: string): string {
  if (!palavra) return '';
  return palavra.charAt(0).toUpperCase() + palavra.slice(1).toLowerCase();
}

export function formatarNomeCurto(nome?: string | null): string {
  const limpo = (nome || '').trim().replace(/\s+/g, ' ');
  if (!limpo) return 'Aluno';
  const partes = limpo.split(' ');
  const primeiro = capitalizar(partes[0]);
  if (partes.length === 1) return primeiro;

  let sobrenome = '';
  for (let i = 1; i < partes.length; i++) {
    if (!PREPOSICOES.has(partes[i].toLowerCase())) {
      sobrenome = partes[i];
      break;
    }
  }
  if (!sobrenome) sobrenome = partes[1];
  const inicial = sobrenome.charAt(0).toUpperCase();
  return inicial ? `${primeiro} ${inicial}.` : primeiro;
}

export function formatarXpCompacto(xp: number): string {
  const n = Math.max(0, Math.round(Number(xp) || 0));
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1).replace('.', ',').replace(/,0$/, '')}M`;
  }
  if (n >= 100_000) {
    return `${Math.floor(n / 1000)}k`;
  }
  if (n >= 10_000) {
    return `${(n / 1000).toFixed(1).replace('.', ',').replace(/,0$/, '')}k`;
  }
  return n.toLocaleString('pt-BR');
}

export function normalizarNome(nome?: string | null): string {
  if (!nome) return '';
  return nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

export function encontrarIndiceJogador(lista: AlunoRanking[], nomeJogador?: string): number {
  const alvo = normalizarNome(nomeJogador);
  if (!alvo || lista.length === 0) return -1;

  const exato = lista.findIndex(a => normalizarNome(a.nome) === alvo);
  if (exato !== -1) return exato;

  const partesAlvo = alvo.split(' ');
  if (partesAlvo.length >= 2) {
    const prefixos = lista
      .map((a, idx) => ({ idx, n: normalizarNome(a.nome) }))
      .filter(it => it.n.startsWith(`${alvo} `) || alvo.startsWith(`${it.n} `));
    if (prefixos.length === 1) return prefixos[0].idx;
  } else {
    const primeiroIgual = lista
      .map((a, idx) => ({ idx, p: normalizarNome(a.nome).split(' ')[0] }))
      .filter(it => it.p === alvo);
    if (primeiroIgual.length === 1) return primeiroIgual[0].idx;
  }

  return -1;
}

export function calcularPosicaoTop5(
  lista: AlunoRanking[],
  nomeJogador?: string,
  nomeAlternativo?: string,
): number {
  if (!lista || lista.length === 0) return 0;
  const top5 = lista.slice(0, 5);
  const candidatos = [nomeJogador, nomeAlternativo]
    .map(n => (n || '').trim())
    .filter(Boolean);
  if (candidatos.length === 0) return 0;

  for (const cand of candidatos) {
    const idxGeral = encontrarIndiceJogador(lista, cand);
    if (idxGeral >= 0 && idxGeral < 5) return idxGeral + 1;

    const curtoCand = normalizarNome(formatarNomeCurto(cand));
    if (!curtoCand) continue;
    const idxCurto = top5.findIndex(a => {
      const curtoRank = normalizarNome(formatarNomeCurto(a.nome));
      return curtoRank === curtoCand;
    });
    if (idxCurto >= 0) return idxCurto + 1;
  }

  return 0;
}

function obterToken(): string | null {
  try {
    return localStorage.getItem('acorde_token');
  } catch {
    return null;
  }
}

export async function buscarRanking(): Promise<AlunoRanking[] | null> {
  try {
    const token = obterToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch('/api/gamificacao/ranking', { headers });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (!Array.isArray(data)) return null;

    return data.map((item, idx) => {
      const reg = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      return {
        id: typeof reg.id === 'number' || typeof reg.id === 'string' ? reg.id : idx,
        nome: typeof reg.nome === 'string' ? reg.nome : 'Aluno',
        xp: Math.max(0, Number(reg.xp) || 0),
        foto_url: typeof reg.foto_url === 'string' ? reg.foto_url : null,
      };
    });
  } catch {
    return null;
  }
}

// ===== Sincronização de XP da vila =====
let enviandoXp = false;

export function lerXpPendente(): number {
  try {
    const raw = localStorage.getItem(CHAVE_XP_PENDENTE);
    if (!raw) return 0;
    const n = Math.floor(Number(raw));
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function salvarXpPendente(valor: number): void {
  const limpo = Math.max(0, Math.floor(Number.isFinite(valor) ? valor : 0));
  try {
    if (limpo > 0) localStorage.setItem(CHAVE_XP_PENDENTE, String(limpo));
    else localStorage.removeItem(CHAVE_XP_PENDENTE);
  } catch {
    /* sem espaço ou modo privado */
  }
}

export function acumularXpVila(xp: number): void {
  const ganho = Math.floor(Number(xp) || 0);
  if (!Number.isFinite(ganho) || ganho <= 0) return;
  salvarXpPendente(lerXpPendente() + ganho);
}

export async function enviarLoteXp(opcoes?: { keepalive?: boolean }): Promise<boolean> {
  if (enviandoXp) return false;
  const total = lerXpPendente();
  if (total <= 0) return false;

  const token = obterToken();
  if (!token) return false;

  const lote = Math.min(MAX_LOTE_XP, total);
  enviandoXp = true;
  // Subtrai o lote antes do fetch para não perder XP ganho durante a requisição
  salvarXpPendente(total - lote);

  try {
    const res = await fetch('/api/gamificacao/add-xp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ pontos: lote, jogo: 'accord-land' }),
      keepalive: Boolean(opcoes?.keepalive),
    });
    if (!res.ok) {
      salvarXpPendente(lerXpPendente() + lote);
      return false;
    }
    return true;
  } catch {
    salvarXpPendente(lerXpPendente() + lote);
    return false;
  } finally {
    enviandoXp = false;
  }
}
