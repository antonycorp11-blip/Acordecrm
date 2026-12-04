// Rankings próprios da Accord Land, cálculo de Nível de Poder e envio em lotes de progresso.

import { defesaTotal } from './armaduras';
import { xpParaNivel, type Atributos } from './atributos';
import type { ArmaDef } from './classes';

export type AbaRanking = 'xp' | 'kills' | 'pvp' | 'poder';

export type EquipArmaduras = {
  capacete?: string;
  peito?: string;
  botas?: string;
};

export type ItemRanking = {
  id: number | string;
  nome: string;
  tipo: 'aluno' | 'professor';
  xp: number;
  kills: number;
  pvp: number;
  poder: number;
  nivel: number;
  visual?: unknown; // só vem no 1º de cada lista (para a imagem do ranking)
};

export type AlunoRanking = ItemRanking;

export type RankingsAccordLand = {
  xp: ItemRanking[];
  kills: ItemRanking[];
  pvp: ItemRanking[];
  poder: ItemRanking[];
};

export const RANKINGS_VAZIO: RankingsAccordLand = {
  xp: [],
  kills: [],
  pvp: [],
  poder: [],
};

export type ProgressoPendente = {
  xp: number;
  kills: number;
  pvpWins: number;
};

export const CHAVE_PENDENTE = 'accordland_pendente';
const MAX_LOTE_XP = 3000;
const MAX_LOTE_KILLS = 300;
const MAX_LOTE_PVP_WINS = 30;

const BONUS_RARIDADE_ARMA: Record<string, number> = {
  comum: 2,
  incomum: 5,
  rara: 10,
  epica: 18,
  lendaria: 30,
};

export function calcularPoder(params: {
  nivel: number;
  atributos: Atributos;
  arma?: ArmaDef | null;
  armadurasEquipadas?: EquipArmaduras;
}): number {
  const nivel = Math.max(1, Math.floor(Number(params.nivel) || 1));
  const a = params.atributos;
  const forca = Math.max(1, Math.floor(Number(a?.forca) || 1));
  const agilidade = Math.max(1, Math.floor(Number(a?.agilidade) || 1));
  const vida = Math.max(1, Math.floor(Number(a?.vida) || 1));
  const ritmo = Math.max(1, Math.floor(Number(a?.ritmo) || 1));

  const pontosNivel = nivel * 4;
  const pontosAtributos = forca * 3 + vida * 2.5 + agilidade * 2.5 + ritmo * 2.5;

  let pontosArma = 0;
  if (params.arma) {
    const b = params.arma.bonus;
    pontosArma =
      Math.max(0, Number(params.arma.dano) || 0) * 2.2 +
      (b?.critPct || 0) * 0.6 +
      (b?.vidaMax || 0) * 0.15 +
      (b?.recargaPct || 0) * 0.6 +
      (b?.empurrao || 0) * 0.2 +
      (BONUS_RARIDADE_ARMA[params.arma.raridade] || 0);
  }

  const defesa = defesaTotal(params.armadurasEquipadas);
  const pontosArmadura = defesa * 2.5;

  return Math.max(0, Math.round((pontosNivel + pontosAtributos + pontosArma + pontosArmadura) * 10));
}

const PREPOSICOES = new Set(['de', 'da', 'do', 'dos', 'das', 'e']);

function capitalizar(palavra: string): string {
  if (!palavra) return '';
  return palavra.charAt(0).toUpperCase() + palavra.slice(1).toLowerCase();
}

export function formatarNomeCurto(nome?: string | null): string {
  const limpo = (nome || '').trim().replace(/\s+/g, ' ');
  if (!limpo) return 'Jogador';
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

export function formatarXpCompacto(valor: number): string {
  const n = Math.max(0, Math.round(Number(valor) || 0));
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

export function encontrarIndiceJogador(
  lista: ItemRanking[],
  nomeJogador?: string,
  nomeAlternativo?: string,
): number {
  if (!lista || lista.length === 0) return -1;
  const candidatos = [nomeJogador, nomeAlternativo]
    .map(n => normalizarNome(n))
    .filter(Boolean);
  if (candidatos.length === 0) return -1;

  for (const alvo of candidatos) {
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
  }

  return -1;
}

export function calcularPosicaoTop5(
  lista: ItemRanking[],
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

function normalizarListaRanking(raw: unknown): ItemRanking[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, idx) => {
    const reg = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    return {
      id: typeof reg.id === 'number' || typeof reg.id === 'string' ? reg.id : idx,
      nome: typeof reg.nome === 'string' && reg.nome.trim() ? reg.nome : 'Jogador',
      tipo: reg.tipo === 'professor' ? 'professor' : 'aluno',
      xp: Math.max(0, Math.round(Number(reg.xp) || 0)),
      kills: Math.max(0, Math.round(Number(reg.kills) || 0)),
      pvp: Math.max(0, Math.round(Number(reg.pvp) || 0)),
      poder: Math.max(0, Math.round(Number(reg.poder) || 0)),
      nivel: Math.max(1, Math.round(Number(reg.nivel) || 1)),
    };
  });
}

export async function buscarRankings(): Promise<RankingsAccordLand | null> {
  try {
    const token = obterToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch('/api/accordland/rankings', { headers });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    const obj = data as Record<string, unknown>;

    return {
      xp: normalizarListaRanking(obj.xp),
      kills: normalizarListaRanking(obj.kills),
      pvp: normalizarListaRanking(obj.pvp),
      poder: normalizarListaRanking(obj.poder),
    };
  } catch {
    return null;
  }
}

// ===== Sincronização em lotes do progresso da Accord Land =====
let enviandoProgresso = false;

function inteiroNaoNegativo(v: unknown): number {
  const n = Math.floor(Number(v) || 0);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function lerProgressoPendente(): ProgressoPendente {
  try {
    const raw = localStorage.getItem(CHAVE_PENDENTE);
    if (!raw) return { xp: 0, kills: 0, pvpWins: 0 };
    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { xp: 0, kills: 0, pvpWins: 0 };
    }
    return {
      xp: inteiroNaoNegativo(parsed.xp),
      kills: inteiroNaoNegativo(parsed.kills),
      pvpWins: inteiroNaoNegativo(parsed.pvpWins),
    };
  } catch {
    return { xp: 0, kills: 0, pvpWins: 0 };
  }
}

function salvarProgressoPendente(p: ProgressoPendente): void {
  const limpo: ProgressoPendente = {
    xp: inteiroNaoNegativo(p.xp),
    kills: inteiroNaoNegativo(p.kills),
    pvpWins: inteiroNaoNegativo(p.pvpWins),
  };
  try {
    if (limpo.xp > 0 || limpo.kills > 0 || limpo.pvpWins > 0) {
      localStorage.setItem(CHAVE_PENDENTE, JSON.stringify(limpo));
    } else {
      localStorage.removeItem(CHAVE_PENDENTE);
    }
  } catch {
    /* sem espaço ou modo privado */
  }
}

export function temProgressoPendente(): boolean {
  const p = lerProgressoPendente();
  return p.xp > 0 || p.kills > 0 || p.pvpWins > 0;
}

export function acumularProgresso(delta: Partial<ProgressoPendente>): void {
  const dXp = inteiroNaoNegativo(delta.xp);
  const dKills = inteiroNaoNegativo(delta.kills);
  const dPvp = inteiroNaoNegativo(delta.pvpWins);
  if (dXp <= 0 && dKills <= 0 && dPvp <= 0) return;
  // totais de abates e vitórias guardados no save (o servidor guarda sempre o maior)
  try {
    const sv = JSON.parse(localStorage.getItem('accordland_v1') || '{}');
    if (dKills > 0) sv.abatesTotal = inteiroNaoNegativo(sv.abatesTotal) + dKills;
    if (dPvp > 0) sv.pvpTotal = inteiroNaoNegativo(sv.pvpTotal) + dPvp;
    if (dKills > 0 || dPvp > 0) localStorage.setItem('accordland_v1', JSON.stringify(sv));
  } catch { /* */ }
  const atual = lerProgressoPendente();
  salvarProgressoPendente({
    xp: atual.xp + dXp,
    kills: atual.kills + dKills,
    pvpWins: atual.pvpWins + dPvp,
  });
}

export async function enviarProgresso(opcoes: {
  poder: number;
  nivel: number;
  keepalive?: boolean;
  forcar?: boolean;
}): Promise<boolean> {
  if (enviandoProgresso) return false;
  const pend = lerProgressoPendente();
  const temIncremento = pend.xp > 0 || pend.kills > 0 || pend.pvpWins > 0;
  if (!temIncremento && !opcoes.forcar) return false;
  // Totais atuais do jogador (XP de todos os níveis, abates, vitórias PVP, estrelas de boss)
  let xpTotal = 0, killsTotal = 0, pvpTotal = 0;
  const estrelasBoss: Record<string, number> = {};
  let visual: Record<string, unknown> | undefined;
  try {
    const sv = JSON.parse(localStorage.getItem('accordland_v1') || '{}');
    if (sv.visual && typeof sv.visual === 'object') {
      visual = { ...sv.visual, armadura: sv.armadurasEquipadas || sv.visual.armadura || undefined };
      if (JSON.stringify(visual).length > 1500) visual = undefined;
    }
    const niv = Math.max(1, Math.floor(Number(sv.nivel) || 1));
    for (let n = 1; n < niv; n++) xpTotal += xpParaNivel(n);
    xpTotal += inteiroNaoNegativo(sv.xp);
    killsTotal = inteiroNaoNegativo(sv.abatesTotal);
    pvpTotal = inteiroNaoNegativo(sv.pvpTotal);
    if (sv.estrelasBoss && typeof sv.estrelasBoss === 'object' && !Array.isArray(sv.estrelasBoss)) {
      for (const [k, v] of Object.entries(sv.estrelasBoss as Record<string, unknown>)) {
        const val = inteiroNaoNegativo(v);
        if (k && val > 0) estrelasBoss[String(k).slice(0, 40)] = val;
      }
    }
  } catch { /* */ }

  const token = obterToken();
  if (!token) return false;

  const loteXp = Math.min(MAX_LOTE_XP, pend.xp);
  const loteKills = Math.min(MAX_LOTE_KILLS, pend.kills);
  const lotePvpWins = Math.min(MAX_LOTE_PVP_WINS, pend.pvpWins);

  enviandoProgresso = true;
  // Subtrai o lote antes do fetch para não perder nada ganho durante a requisição
  if (temIncremento) {
    salvarProgressoPendente({
      xp: pend.xp - loteXp,
      kills: pend.kills - loteKills,
      pvpWins: pend.pvpWins - lotePvpWins,
    });
  }

  try {
    const res = await fetch('/api/accordland/progresso', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        xp: loteXp,
        kills: loteKills,
        pvpWins: lotePvpWins,
        poder: Math.max(0, Math.round(Number(opcoes.poder) || 0)),
        nivel: Math.max(1, Math.round(Number(opcoes.nivel) || 1)),
        xpTotal,
        killsTotal,
        pvpTotal,
        estrelasBoss,
        visual,
      }),
      keepalive: Boolean(opcoes.keepalive),
    });
    if (!res.ok) {
      if (loteXp > 0 || loteKills > 0 || lotePvpWins > 0) {
        acumularProgresso({ xp: loteXp, kills: loteKills, pvpWins: lotePvpWins });
      }
      return false;
    }
    return true;
  } catch {
    if (loteXp > 0 || loteKills > 0 || lotePvpWins > 0) {
      acumularProgresso({ xp: loteXp, kills: loteKills, pvpWins: lotePvpWins });
    }
    return false;
  } finally {
    enviandoProgresso = false;
  }
}
