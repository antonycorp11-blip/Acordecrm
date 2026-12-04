// Sistema de atributos do personagem da Accord Land.
// Cada nível ganho (a partir do nível 2) concede 3 pontos livres para distribuir.

export type Atributos = {
  forca: number;
  agilidade: number;
  vida: number;
  ritmo: number;
};

export type ChaveAtributo = keyof Atributos;

export type StatusCalculados = {
  danoBase: number;
  velocidade: number;
  cdDash: number;
  hpMax: number;
  regenHp: number;
  fatorRecarga: number; // multiplicador de recarga das skills (ex.: 0.85 = -15%)
  reducaoRecargaPct: number; // 0..50
  chanceCrit: number; // 0.05..0.55
  chanceCritPct: number; // 5..55
};

export type InfoAtributo = {
  chave: ChaveAtributo;
  nome: string;
  icone: string;
  cor: string;
  resumo: string;
};

export const ATRIBUTOS_BASE: Atributos = {
  forca: 1,
  agilidade: 1,
  vida: 1,
  ritmo: 1,
};

export const PONTOS_POR_NIVEL = 3;

// Curva única de XP por nível (usada no jogo e no cálculo de xpTotal do ranking).
export function xpParaNivel(nivel: number): number {
  const n = Math.max(1, Math.floor(Number(nivel) || 1));
  return Math.round(120 * Math.pow(n, 1.55));
}

// ===== Conversão única para a curva nova (03/12/2026) =====
// Quem subiu na curva antiga (40 + 30·n por nível) tem o XP TOTAL ganho convertido em nível + XP
// na curva nova; os pontos de atributo voltam para distribuir de acordo com o novo nível.
export function migrarCurvaXp() {
  try {
    const CHAVE = 'accordland_v1';
    // já converteu uma vez: NUNCA repete (sem esta checagem, chegar ao nível 60 de novo convertia outra vez)
    if (localStorage.getItem('accordland_curva2')) return;
    const sv = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (!sv) return;
    // só o dono (Aquilles) e o Gustavo (subiu muito na curva antiga); os demais ficam como estão
    const usuario = JSON.parse(localStorage.getItem('acorde_user') || '{}');
    const nomeUsuario = String(usuario?.nome || '').toLowerCase();
    if (!nomeUsuario.includes('aquilles') && !nomeUsuario.includes('gustavo arruda')) return;
    const nivelAntigo = Math.max(1, Math.floor(Number(sv.nivel) || 1));
    // nível alto da curva antiga (chegar a 60 na curva nova levaria muito tempo): converte
    if (nivelAntigo < 60) return;
    let total = Math.max(0, Math.floor(Number(sv.xp) || 0));
    for (let n = 1; n < nivelAntigo; n++) total += 40 + n * 30;
    let nivel = 1;
    while (total >= xpParaNivel(nivel) && nivel < 999) { total -= xpParaNivel(nivel); nivel++; }
    sv.nivel = nivel;
    sv.xp = total;
    sv.atributos = { forca: 1, agilidade: 1, vida: 1, ritmo: 1 };
    sv.pontosLivres = (nivel - 1) * 3;
    localStorage.setItem(CHAVE, JSON.stringify(sv));
    localStorage.setItem('accordland_curva2', new Date().toISOString());
  } catch { /* sem localStorage */ }
}
migrarCurvaXp();

// Conserto 04/12/2026: a conversão acima rodou de novo e baixou o dono do nível 60 para 18.
// Devolve o nível 60 uma única vez (os pontos de atributo do nível 60 voltam para distribuir).
function restaurarNivelDono() {
  try {
    if (localStorage.getItem('accordland_restaura_0412')) return;
    const usuario = JSON.parse(localStorage.getItem('acorde_user') || '{}');
    if (!String(usuario?.nome || '').toLowerCase().includes('aquilles')) return;
    const CHAVE = 'accordland_v1';
    const sv = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (!sv) return;
    if (Math.floor(Number(sv.nivel) || 1) < 60) {
      sv.nivel = 60;
      sv.xp = 0;
      localStorage.setItem(CHAVE, JSON.stringify(sv));
    }
    localStorage.setItem('accordland_restaura_0412', new Date().toISOString());
  } catch { /* sem localStorage */ }
}
restaurarNivelDono();

export const INFO_ATRIBUTOS: InfoAtributo[] = [
  {
    chave: 'forca',
    nome: 'Força',
    icone: 'forca',
    cor: '#ff7043',
    resumo: 'Aumenta o dano dos ataques e skills',
  },
  {
    chave: 'agilidade',
    nome: 'Agilidade',
    icone: 'raio',
    cor: '#38bdf8',
    resumo: 'Mais velocidade ao andar e menos recarga no Dash',
  },
  {
    chave: 'vida',
    nome: 'Vida',
    icone: 'coracao',
    cor: '#f43f5e',
    resumo: 'Aumenta a vida máxima e a recuperação',
  },
  {
    chave: 'ritmo',
    nome: 'Ritmo',
    icone: 'nota',
    cor: '#facc15',
    resumo: 'Reduz recarga das skills e aumenta chance de crítico',
  },
];

function inteiroSeguro(v: unknown, min: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : min;
  return Math.max(min, n);
}

export function totalPontosPorNivel(nivel: number): number {
  const n = inteiroSeguro(nivel, 1);
  return Math.max(0, (n - 1) * PONTOS_POR_NIVEL);
}

export function pontosGastos(a: Atributos): number {
  return (
    Math.max(0, a.forca - ATRIBUTOS_BASE.forca) +
    Math.max(0, a.agilidade - ATRIBUTOS_BASE.agilidade) +
    Math.max(0, a.vida - ATRIBUTOS_BASE.vida) +
    Math.max(0, a.ritmo - ATRIBUTOS_BASE.ritmo)
  );
}

// Normaliza atributos salvos e calcula pontos retroativos para jogadores que já tinham nível.
export function normalizarAtributos(
  nivel: number,
  atributosSalvos?: Partial<Atributos> | null,
  pontosLivresSalvos?: number,
): { atributos: Atributos; pontosLivres: number } {
  const atributos: Atributos = {
    forca: inteiroSeguro(atributosSalvos?.forca, ATRIBUTOS_BASE.forca),
    agilidade: inteiroSeguro(atributosSalvos?.agilidade, ATRIBUTOS_BASE.agilidade),
    vida: inteiroSeguro(atributosSalvos?.vida, ATRIBUTOS_BASE.vida),
    ritmo: inteiroSeguro(atributosSalvos?.ritmo, ATRIBUTOS_BASE.ritmo),
  };

  const totalEsperado = totalPontosPorNivel(nivel);
  const gastos = pontosGastos(atributos);
  const faltandoRetroativo = Math.max(0, totalEsperado - gastos);

  if (typeof pontosLivresSalvos !== 'number' || !Number.isFinite(pontosLivresSalvos)) {
    return { atributos, pontosLivres: faltandoRetroativo };
  }

  const livres = Math.max(0, Math.floor(pontosLivresSalvos));
  return {
    atributos,
    pontosLivres: Math.max(livres, faltandoRetroativo),
  };
}

export function calcularStatus(nivel: number, a: Atributos): StatusCalculados {
  const n = inteiroSeguro(nivel, 1);
  const ef = Math.max(0, a.forca - ATRIBUTOS_BASE.forca);
  const ea = Math.max(0, a.agilidade - ATRIBUTOS_BASE.agilidade);
  const ev = Math.max(0, a.vida - ATRIBUTOS_BASE.vida);
  const er = Math.max(0, a.ritmo - ATRIBUTOS_BASE.ritmo);

  const danoBase = 8 + n * 2 + ef * 2;
  const velocidade = Math.min(155, Math.round(88 + ea * 3.5));
  const cdDash = Math.max(0.75, Number((2.0 - ea * 0.08).toFixed(2)));
  const hpMax = 100 + ev * 15;
  const regenHp = 2 + ev * 0.25;
  const fatorRecarga = Math.max(0.5, Number((1 - er * 0.03).toFixed(2)));
  const reducaoRecargaPct = Math.round((1 - fatorRecarga) * 100);
  const chanceCrit = Math.min(0.55, Number((0.05 + er * 0.03).toFixed(2)));
  const chanceCritPct = Math.round(chanceCrit * 100);

  return {
    danoBase,
    velocidade,
    cdDash,
    hpMax,
    regenHp,
    fatorRecarga,
    reducaoRecargaPct,
    chanceCrit,
    chanceCritPct,
  };
}

export function textoEfeitoAtributo(chave: ChaveAtributo, st: StatusCalculados): string {
  switch (chave) {
    case 'forca':
      return `Dano base: ${st.danoBase}`;
    case 'agilidade':
      return `Vel: ${st.velocidade} · Dash: ${st.cdDash.toFixed(1)}s`;
    case 'vida':
      return `HP máx: ${st.hpMax}`;
    case 'ritmo':
      return `Recarga: -${st.reducaoRecargaPct}% · Crít: ${st.chanceCritPct}%`;
  }
}
