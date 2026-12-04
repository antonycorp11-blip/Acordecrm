// Sistema de Lotes Residenciais no Bosque das Cordas (24 lotes, índices 0–23).
// Grade 6x4 com ruas, calçadas e postes. Comunicação com o servidor via /api/accordland/lotes.

import { T } from './desenho';
import { normalizarNome } from './ranking';

export const TOTAL_LOTES = 24;
export const LOTE_MAX_BLOCOS = 12;
export const TAMANHO_MAX_LOTE = 4;

// Dimensões do Bosque das Cordas em blocos (98 x 68 = 1568 x 1088 px, leve no Android)
export const BOSQUE_W = 98;
export const BOSQUE_H = 68;

// Colunas (6) e Linhas (4) dos 24 lotes (cada lote reserva 12x12 blocos + ruas de 3-4 blocos entre eles)
export const COLS_LOTE_X = [4, 19, 34, 50, 65, 80] as const;
export const ROWS_LOTE_Y = [4, 19, 35, 50] as const;

export const PRECO_COMPRA_LOTE = 10_000;
export const PRECOS_EXPANSAO: Record<number, number> = {
  1: 50_000,
  2: 150_000,
  3: 400_000,
};

// Postes de luz nas esquinas das calçadas do Bosque (brilham à noite)
export const POSTES_BOSQUE: [number, number][] = [
  [16, 16], [31, 16], [46, 16], [62, 16], [77, 16], [92, 16],
  [16, 31], [31, 31], [46, 31], [62, 31], [77, 31], [92, 31],
  [16, 34], [31, 34], [46, 34], [62, 34], [77, 34], [92, 34],
  [16, 47], [31, 47], [46, 47], [62, 47], [77, 47], [92, 47],
  [16, 62], [46, 62], [77, 62], [92, 62],
];

export type LoteGeo = {
  idx: number;
  col: number;
  row: number;
  tx: number;
  ty: number;
  w: number;
  h: number;
  centroX: number;
  centroY: number;
  placaX: number;
  placaY: number;
};

export type LoteServidor = {
  lote_idx: number;
  dono: string | null;
  dono_nome: string | null;
  tamanho: number;
  construcoes: unknown[];
};

export type AreaConstruivel = {
  tx0: number;
  ty0: number;
  lado: number;
  off: number;
};

export const LOTES_GEO: LoteGeo[] = Array.from({ length: TOTAL_LOTES }, (_, idx) => {
  const row = Math.floor(idx / 6);
  const col = idx % 6;
  const tx = COLS_LOTE_X[col];
  const ty = ROWS_LOTE_Y[row];
  return {
    idx,
    col,
    row,
    tx,
    ty,
    w: LOTE_MAX_BLOCOS,
    h: LOTE_MAX_BLOCOS,
    centroX: (tx + LOTE_MAX_BLOCOS / 2) * T,
    centroY: (ty + LOTE_MAX_BLOCOS / 2) * T,
    // Placa posicionada na frente esquerda do lote, de cara para a rua
    placaX: (tx + 2.6) * T,
    placaY: (ty + LOTE_MAX_BLOCOS) * T + 3,
  };
});

export function tamanhoParaLado(tamanho: number): number {
  const t = Math.max(1, Math.min(TAMANHO_MAX_LOTE, Math.floor(Number(tamanho) || 1)));
  return 4 + t * 2; // 1->6, 2->8, 3->10, 4->12
}

export function obterAreaConstruivel(loteIdx: number, tamanho: number): AreaConstruivel {
  const geo = LOTES_GEO[loteIdx] || LOTES_GEO[0];
  const lado = tamanhoParaLado(tamanho);
  const off = Math.floor((LOTE_MAX_BLOCOS - lado) / 2); // 3, 2, 1, 0
  return {
    tx0: geo.tx + off,
    ty0: geo.ty + off,
    lado,
    off,
  };
}

export function precoProximaExpansao(tamanhoAtual: number): number | null {
  if (tamanhoAtual >= TAMANHO_MAX_LOTE) return null;
  return PRECOS_EXPANSAO[tamanhoAtual] ?? null;
}

// Retorna o lote em que o ponto (xPx, yPx) está dentro (área de 12x12)
export function encontrarLoteDentro(xPx: number, yPx: number): LoteGeo | null {
  const tx = xPx / T;
  const ty = yPx / T;
  for (const g of LOTES_GEO) {
    if (tx >= g.tx && tx <= g.tx + g.w && ty >= g.ty && ty <= g.ty + g.h) {
      return g;
    }
  }
  return null;
}

// Retorna o lote mais próximo se o jogador estiver dentro dele ou perto da placa/frente na rua
export function encontrarLotePerto(xPx: number, yPx: number): LoteGeo | null {
  const dentro = encontrarLoteDentro(xPx, yPx);
  if (dentro) return dentro;
  let melhor: LoteGeo | null = null;
  let menor = Infinity;
  for (const g of LOTES_GEO) {
    const distPlaca = Math.hypot(xPx - g.placaX, yPx - g.placaY);
    const dentroFrente =
      xPx >= g.tx * T - 6 &&
      xPx <= (g.tx + g.w) * T + 6 &&
      yPx >= (g.ty + g.h) * T - 4 &&
      yPx <= (g.ty + g.h) * T + 26;
    if (distPlaca < 34 || dentroFrente) {
      const score = Math.min(distPlaca, Math.hypot(xPx - g.centroX, yPx - (g.ty + g.h) * T));
      if (score < menor) {
        menor = score;
        melhor = g;
      }
    }
  }
  return melhor;
}

const CHAVE_MEU_DONO = 'accordland_meu_dono';

export function lerMeuDonoSalvo(): string | null {
  try {
    return localStorage.getItem(CHAVE_MEU_DONO) || null;
  } catch {
    return null;
  }
}

export function salvarMeuDono(dono: string): void {
  try {
    if (dono) localStorage.setItem(CHAVE_MEU_DONO, dono);
  } catch {
    /* modo privado */
  }
}

function lerNomeUsuarioLogado(): string | null {
  try {
    const raw = localStorage.getItem('acorde_user');
    if (!raw) return null;
    const obj = JSON.parse(raw) as { nome?: unknown } | null;
    return typeof obj?.nome === 'string' && obj.nome.trim() ? obj.nome.trim() : null;
  } catch {
    return null;
  }
}

export function ehLoteDoJogador(
  lote: LoteServidor | null | undefined,
  meuDonoConhecido: string | null,
  nomeJogador?: string,
  nomeSalvo?: string,
): boolean {
  if (!lote || !lote.dono) return false;
  if (meuDonoConhecido && lote.dono === meuDonoConhecido) return true;
  const donoSalvo = lerMeuDonoSalvo();
  if (donoSalvo && lote.dono === donoSalvo) return true;
  if (!lote.dono_nome) return false;
  const alvo = normalizarNome(lote.dono_nome);
  if (!alvo) return false;
  const candidatos = [lerNomeUsuarioLogado(), nomeJogador, nomeSalvo]
    .map(n => normalizarNome(n))
    .filter(Boolean);
  return candidatos.includes(alvo);
}

// ===== Comunicação com a API de lotes =====

function obterHeadersAuth(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    const token = localStorage.getItem('acorde_token');
    if (token) headers.Authorization = `Bearer ${token}`;
  } catch {
    /* sem localStorage */
  }
  return headers;
}

function normalizarLoteServidor(raw: unknown): LoteServidor | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const idx = Math.floor(Number(r.lote_idx));
  if (!Number.isInteger(idx) || idx < 0 || idx >= TOTAL_LOTES) return null;
  const tam = Math.max(1, Math.min(TAMANHO_MAX_LOTE, Math.floor(Number(r.tamanho) || 1)));
  return {
    lote_idx: idx,
    dono: typeof r.dono === 'string' && r.dono.trim() ? r.dono.trim() : null,
    dono_nome: typeof r.dono_nome === 'string' && r.dono_nome.trim() ? r.dono_nome.trim() : null,
    tamanho: tam,
    construcoes: Array.isArray(r.construcoes) ? r.construcoes : [],
  };
}

export async function buscarLotesServidor(): Promise<Map<number, LoteServidor> | null> {
  try {
    const res = await fetch('/api/accordland/lotes', {
      headers: obterHeadersAuth(),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { lotes?: unknown[] } | null;
    const mapa = new Map<number, LoteServidor>();
    if (Array.isArray(data?.lotes)) {
      for (const item of data.lotes) {
        const l = normalizarLoteServidor(item);
        if (l && l.dono) mapa.set(l.lote_idx, l);
      }
    }
    return mapa;
  } catch {
    return null;
  }
}

export async function comprarLoteServidor(
  loteIdx: number,
): Promise<
  | { ok: true; lote: LoteServidor }
  | { ok: false; status: number; erro: string; loteExistente?: number }
> {
  try {
    const res = await fetch('/api/accordland/lotes/comprar', {
      method: 'POST',
      headers: obterHeadersAuth(),
      body: JSON.stringify({ lote: loteIdx }),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        erro:
          typeof data.error === 'string' && data.error
            ? data.error
            : res.status === 401
              ? 'Faça login para comprar um lote.'
              : res.status === 409
                ? 'Este lote não está mais disponível ou você já tem um lote.'
                : 'Não foi possível comprar o lote agora.',
        loteExistente: typeof data.lote === 'number' ? data.lote : undefined,
      };
    }
    const lote = normalizarLoteServidor(data.lote);
    if (!lote) {
      return { ok: false, status: 500, erro: 'Resposta inválida do servidor.' };
    }
    if (lote.dono) salvarMeuDono(lote.dono);
    return { ok: true, lote };
  } catch {
    return { ok: false, status: 0, erro: 'Sem conexão com o servidor.' };
  }
}

export async function expandirLoteServidor(): Promise<
  { ok: true; tamanho: number } | { ok: false; status: number; erro: string }
> {
  try {
    const res = await fetch('/api/accordland/lotes/expandir', {
      method: 'POST',
      headers: obterHeadersAuth(),
      body: JSON.stringify({}),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        erro: typeof data.error === 'string' && data.error ? data.error : 'Não foi possível expandir o lote.',
      };
    }
    const tamanho = Math.max(1, Math.min(TAMANHO_MAX_LOTE, Math.floor(Number(data.tamanho) || 1)));
    return { ok: true, tamanho };
  } catch {
    return { ok: false, status: 0, erro: 'Sem conexão com o servidor.' };
  }
}

export async function salvarConstrucoesServidor(
  construcoes: unknown[],
): Promise<{ ok: true } | { ok: false; erro: string }> {
  try {
    const res = await fetch('/api/accordland/lotes/construir', {
      method: 'POST',
      headers: obterHeadersAuth(),
      body: JSON.stringify({ construcoes }),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        erro: typeof data.error === 'string' && data.error ? data.error : 'Erro ao salvar construções.',
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, erro: 'Sem conexão com o servidor.' };
  }
}
