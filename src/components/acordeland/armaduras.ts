export type PecaArmadura = 'capacete' | 'peito' | 'botas';
export type RaridadeArmadura = 'comum' | 'rara' | 'epica' | 'lendaria';
export type Armadura = { id: string; nome: string; peca: PecaArmadura; raridade: RaridadeArmadura; defesa: number; descricao: string };
export type ArmadurasEquipadas = { capacete?: string; peito?: string; botas?: string };

export type EstadoFragmentosArmadura = {
  fragmentos: number;
  especiais: number;
  melhorRun: number;
};

export type ResultadoForjaArmadura =
  | {
      ok: true;
      armadura: Armadura;
      jaTinha: boolean;
      reembolsoMoedas: number;
      reembolsoFragmentos: number;
      estado: EstadoFragmentosArmadura;
    }
  | { ok: false; motivo: string; estado: EstadoFragmentosArmadura };

export const CUSTO_FORJAR_FRAGMENTOS = 20;
export const CUSTO_FORJAR_ESPECIAIS = 5;
export const CUSTO_FORJAR_MOEDAS = 15_000;
export const CUSTO_FORJAR_ESPECIAL_MOEDAS = 60_000;
export const CUSTOS_SINTESE: Partial<Record<RaridadeArmadura, number>> = { comum: 10_000, rara: 30_000, epica: 100_000 };
export const CHANCES_SINTESE: Partial<Record<RaridadeArmadura, number>> = { comum: 0.7, rara: 0.5, epica: 0.3 };

const temas = [
  { id: 'fone', nome: ['Elmo de Fone', 'Peitoral de Caixa Acústica', 'Botas de Pedal'] },
  { id: 'maestro', nome: ['Capacete de Maestro', 'Casaca de Maestro', 'Sapatos de Regência'] },
  { id: 'clave', nome: ['Coroa de Clave', 'Colete de Partitura', 'Botas de Metrônomo'] },
  { id: 'rock', nome: ['Tiara de Palco', 'Jaqueta de Roqueiro', 'Tênis de Palco'] },
  { id: 'opera', nome: ['Diadema de Ópera', 'Manto de Ópera', 'Botas de Coral'] },
] as const;
const raridades: RaridadeArmadura[] = ['comum', 'rara', 'epica', 'lendaria'];
const pecas: PecaArmadura[] = ['capacete', 'peito', 'botas'];
const titulo: Record<RaridadeArmadura, string> = { comum: 'de Ensaio', rara: 'Afinado', epica: 'Virtuoso', lendaria: 'Celestial' };
const defesa: Record<RaridadeArmadura, number> = { comum: 3, rara: 8, epica: 15, lendaria: 25 };
const reembolsoRepetida: Record<RaridadeArmadura, number> = { comum: 1_500, rara: 4_000, epica: 12_000, lendaria: 30_000 };

export const ARMADURAS: Armadura[] = raridades.flatMap((raridade, ri) =>
  temas.flatMap((tema, ti) => pecas.map((peca, pi) => ({
    id: `${raridade}_${tema.id}_${peca}`,
    nome: `${tema.nome[pi]} ${titulo[raridade]}`,
    peca,
    raridade,
    defesa: defesa[raridade] + (ri === 0 ? 0 : (ti + pi) % 3),
    descricao: `${tema.nome[pi]} com proteção musical ${titulo[raridade].toLowerCase()}.`,
  }))),
);

const mapa = new Map(ARMADURAS.map(a => [a.id, a]));
const CHAVE = 'accordland_v1';
type SalvoArmadura = {
  armadurasDesbloqueadas?: string[];
  armadurasEquipadas?: ArmadurasEquipadas;
  visual?: { armadura?: ArmadurasEquipadas };
  fragmentosArmadura?: number;
  fragmentosArmaduraEspeciais?: number;
  melhorRunBoss?: number;
  coins?: number;
  [chave: string]: unknown;
};

function inteiroPositivo(v: unknown, min = 0): number {
  const n = Math.floor(Number(v) || 0);
  return Number.isFinite(n) && n >= min ? n : min;
}

function ler(): SalvoArmadura {
  try { return JSON.parse(localStorage.getItem(CHAVE) || '{}') as SalvoArmadura; }
  catch { return {}; }
}
function gravar(salvo: SalvoArmadura) {
  localStorage.setItem(CHAVE, JSON.stringify(salvo));
  window.dispatchEvent(new Event('accordland_equip'));
}

// Drop direto de armadura inteira em monstros comuns ficou bem raro:
// o caminho principal para armaduras agora é o Baú Especial do Boss (fragmentos + forja aleatória).
export function sortearArmadura(nivel: number): string | null {
  if (Math.random() > 0.012) return null;
  const rolagem = Math.random();
  const raridade: RaridadeArmadura = nivel >= 25 && rolagem < 0.015 ? 'lendaria'
    : nivel >= 15 && rolagem < 0.09 ? 'epica'
      : nivel >= 7 && rolagem < 0.34 ? 'rara' : 'comum';
  const opcoes = ARMADURAS.filter(a => a.raridade === raridade);
  return opcoes[Math.floor(Math.random() * opcoes.length)].id;
}

export function obterArmaduraPorId(id?: string): Armadura | undefined {
  return id ? mapa.get(id) : undefined;
}

export function adicionarArmadura(id: string): void {
  if (!mapa.has(id)) return;
  const salvo = ler();
  salvo.armadurasDesbloqueadas = [...(salvo.armadurasDesbloqueadas || []), id];
  gravar(salvo);
}

export function equiparArmadura(id: string): void {
  const armadura = mapa.get(id);
  if (!armadura) return;
  const salvo = ler();
  if (!salvo.armadurasDesbloqueadas?.includes(id)) return;
  salvo.armadurasEquipadas = { ...salvo.armadurasEquipadas, [armadura.peca]: id };
  salvo.visual = { ...salvo.visual, armadura: { ...salvo.armadurasEquipadas } };
  gravar(salvo);
}

export function removerArmadura(peca: PecaArmadura): void {
  const salvo = ler();
  const equipadas = { ...salvo.armadurasEquipadas };
  delete equipadas[peca];
  salvo.armadurasEquipadas = equipadas;
  salvo.visual = { ...salvo.visual, armadura: equipadas };
  gravar(salvo);
}

export type ResultadoSintese =
  | { ok: true; sucesso: true; armadura: Armadura; custo: number }
  | { ok: true; sucesso: false; devolvida: Armadura; custo: number }
  | { ok: false; motivo: string };

export function sintetizarArmaduras(indices: number[]): ResultadoSintese {
  const salvo = ler();
  const inventario = Array.isArray(salvo.armadurasDesbloqueadas) ? [...salvo.armadurasDesbloqueadas] : [];
  if (indices.length !== 3 || new Set(indices).size !== 3 || indices.some(i => !Number.isInteger(i) || i < 0 || i >= inventario.length)) {
    return { ok: false, motivo: 'Escolha três peças do inventário.' };
  }
  const escolhidas = indices.map(i => mapa.get(inventario[i]));
  const raridade = escolhidas[0]?.raridade;
  if (!raridade || raridade === 'lendaria' || escolhidas.some(a => !a || a.raridade !== raridade)) {
    return { ok: false, motivo: 'As três peças precisam ter a mesma raridade, abaixo de lendária.' };
  }
  const equipadas = salvo.armadurasEquipadas || {};
  if (indices.some(i => Object.values(equipadas).some(id => id === inventario[i] && inventario.indexOf(id) === i))) {
    return { ok: false, motivo: 'Remova a peça equipada antes de usá-la na síntese.' };
  }
  const custo = CUSTOS_SINTESE[raridade] || 0;
  if (inteiroPositivo(salvo.coins) < custo) return { ok: false, motivo: `Precisa de ${custo.toLocaleString('pt-BR')} moedas.` };
  const proxima: Record<Exclude<RaridadeArmadura, 'lendaria'>, RaridadeArmadura> = { comum: 'rara', rara: 'epica', epica: 'lendaria' };
  const sucesso = Math.random() < (CHANCES_SINTESE[raridade] || 0);
  const novas = inventario.filter((_, i) => !indices.includes(i));
  salvo.coins = inteiroPositivo(salvo.coins) - custo;
  if (sucesso) {
    const opcoes = ARMADURAS.filter(a => a.raridade === proxima[raridade]);
    const armadura = opcoes[Math.floor(Math.random() * opcoes.length)];
    salvo.armadurasDesbloqueadas = novas;
    localStorage.setItem(CHAVE, JSON.stringify(salvo));
    adicionarArmadura(armadura.id);
    return { ok: true, sucesso: true, armadura, custo };
  }
  const devolvida = escolhidas[Math.floor(Math.random() * 3)]!;
  salvo.armadurasDesbloqueadas = [...novas, devolvida.id];
  gravar(salvo);
  return { ok: true, sucesso: false, devolvida, custo };
}

export function lerFragmentosArmadura(): EstadoFragmentosArmadura {
  const salvo = ler();
  return {
    fragmentos: inteiroPositivo(salvo.fragmentosArmadura, 0),
    especiais: inteiroPositivo(salvo.fragmentosArmaduraEspeciais, 0),
    melhorRun: inteiroPositivo(salvo.melhorRunBoss, 1),
  };
}

export function adicionarFragmentosArmadura(
  qtd: number,
  qtdEspeciais = 0,
  runAtual = 1,
): EstadoFragmentosArmadura {
  const salvo = ler();
  const fragAtual = inteiroPositivo(salvo.fragmentosArmadura, 0) + Math.max(0, Math.floor(qtd));
  const espAtual = inteiroPositivo(salvo.fragmentosArmaduraEspeciais, 0) + Math.max(0, Math.floor(qtdEspeciais));
  const melhorRun = Math.max(inteiroPositivo(salvo.melhorRunBoss, 1), Math.max(1, Math.floor(runAtual)));
  salvo.fragmentosArmadura = fragAtual;
  salvo.fragmentosArmaduraEspeciais = espAtual;
  salvo.melhorRunBoss = melhorRun;
  gravar(salvo);
  return { fragmentos: fragAtual, especiais: espAtual, melhorRun };
}

export function forjarArmaduraAleatoria(usarEspeciais = false): ResultadoForjaArmadura {
  const salvo = ler();
  const fragAtual = inteiroPositivo(salvo.fragmentosArmadura, 0);
  const espAtual = inteiroPositivo(salvo.fragmentosArmaduraEspeciais, 0);
  const melhorRun = inteiroPositivo(salvo.melhorRunBoss, 1);
  const moedasAtuais = inteiroPositivo(salvo.coins, 0);
  const custoMoedas = usarEspeciais ? CUSTO_FORJAR_ESPECIAL_MOEDAS : CUSTO_FORJAR_MOEDAS;

  if (fragAtual < CUSTO_FORJAR_FRAGMENTOS) {
    return {
      ok: false,
      motivo: `Precisa de ${CUSTO_FORJAR_FRAGMENTOS} fragmentos de armadura.`,
      estado: { fragmentos: fragAtual, especiais: espAtual, melhorRun },
    };
  }
  if (usarEspeciais && espAtual < CUSTO_FORJAR_ESPECIAIS) {
    return {
      ok: false,
      motivo: `Precisa de ${CUSTO_FORJAR_ESPECIAIS} fragmentos especiais (Run 3+).`,
      estado: { fragmentos: fragAtual, especiais: espAtual, melhorRun },
    };
  }
  if (moedasAtuais < custoMoedas) {
    return {
      ok: false,
      motivo: `Precisa de ${custoMoedas.toLocaleString('pt-BR')} moedas para forjar.`,
      estado: { fragmentos: fragAtual, especiais: espAtual, melhorRun },
    };
  }

  // Sorteio de raridade: melhora conforme a melhor run alcançada e muito mais usando fragmentos especiais
  const bonusRun = Math.min(0.22, Math.max(0, melhorRun - 1) * 0.025);
  const r = Math.random();
  let raridade: RaridadeArmadura;
  if (usarEspeciais) {
    const chLend = Math.min(0.32, 0.14 + bonusRun * 0.75);
    const chEpica = Math.min(0.46, 0.38 + bonusRun * 0.35);
    if (r < chLend) raridade = 'lendaria';
    else if (r < chLend + chEpica) raridade = 'epica';
    else raridade = 'rara';
  } else {
    const chLend = Math.min(0.10, 0.02 + bonusRun * 0.32);
    const chEpica = Math.min(0.26, 0.12 + bonusRun * 0.6);
    const chRara = Math.min(0.42, 0.34 + bonusRun * 0.35);
    if (r < chLend) raridade = 'lendaria';
    else if (r < chLend + chEpica) raridade = 'epica';
    else if (r < chLend + chEpica + chRara) raridade = 'rara';
    else raridade = 'comum';
  }

  // Peça (capacete, peito ou botas) e tema são totalmente aleatórios
  const candidatas = ARMADURAS.filter(a => a.raridade === raridade);
  const escolhida = candidatas[Math.floor(Math.random() * candidatas.length)];
  const desbloqueadas = Array.isArray(salvo.armadurasDesbloqueadas) ? [...salvo.armadurasDesbloqueadas] : [];
  const jaTinha = desbloqueadas.includes(escolhida.id);

  let novoFrag = fragAtual - CUSTO_FORJAR_FRAGMENTOS;
  const novoEsp = usarEspeciais ? espAtual - CUSTO_FORJAR_ESPECIAIS : espAtual;
  let novasMoedas = Math.max(0, moedasAtuais - custoMoedas);
  let reembolsoMoedas = 0;
  let reembolsoFragmentos = 0;

  // Repetidas ficam no inventário e podem ser usadas na síntese.

  salvo.coins = novasMoedas;
  salvo.fragmentosArmadura = novoFrag;
  salvo.fragmentosArmaduraEspeciais = novoEsp;
  localStorage.setItem(CHAVE, JSON.stringify(salvo));
  adicionarArmadura(escolhida.id);

  return {
    ok: true,
    armadura: escolhida,
    jaTinha,
    reembolsoMoedas,
    reembolsoFragmentos,
    estado: { fragmentos: novoFrag, especiais: novoEsp, melhorRun },
  };
}

export function defesaTotal(equipadas?: ArmadurasEquipadas): number {
  if (!equipadas) return 0;
  return pecas.reduce((total, peca) => {
    const armadura = mapa.get(equipadas[peca] || '');
    return total + (armadura?.peca === peca ? armadura.defesa : 0);
  }, 0);
}
