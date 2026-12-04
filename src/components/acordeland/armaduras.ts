import type { InventarioRaid, ItemRaidId } from './classes';

export type PecaArmadura = 'capacete' | 'peito' | 'botas';
export type RaridadeArmadura = 'comum' | 'rara' | 'epica' | 'lendaria';
export type Armadura = { id: string; nome: string; conjunto: string; tema: string; peca: PecaArmadura; raridade: RaridadeArmadura; defesa: number; descricao: string };
export type ArmadurasEquipadas = Partial<Record<PecaArmadura, string>>;
export type EstadoFragmentosArmadura = { fragmentos: number; especiais: number; melhorRun: number };
export type ResultadoForjaArmadura =
  | { ok: true; armadura: Armadura; jaTinha: boolean; reembolsoMoedas: number; reembolsoFragmentos: number; estado: EstadoFragmentosArmadura }
  | { ok: false; motivo: string; estado: EstadoFragmentosArmadura };

export const CUSTO_FORJAR_FRAGMENTOS = 28;
export const CUSTO_FORJAR_ESPECIAIS = 7;
export const CUSTO_FORJAR_MOEDAS = 22_000;
export const CUSTO_FORJAR_ESPECIAL_MOEDAS = 75_000;
export const CUSTOS_SINTESE: Partial<Record<RaridadeArmadura, number>> = { comum: 16_000, rara: 45_000, epica: 130_000 };
export const CHANCES_SINTESE: Partial<Record<RaridadeArmadura, number>> = { comum: .6, rara: .4, epica: .22 };
export const COR_RARIDADE: Record<RaridadeArmadura, string> = { comum: '#b9c7d6', rara: '#60a5fa', epica: '#c084fc', lendaria: '#facc15' };
const PECAS: PecaArmadura[] = ['capacete', 'peito', 'botas'];
const DEFESA: Record<RaridadeArmadura, number> = { comum: 3, rara: 8, epica: 15, lendaria: 25 };
const TEMAS = [
  { id: 'ensaio', conjunto: 'Ensaio', raridade: 'comum', nomes: ['Boina do Ensaio', 'Colete do Ensaio', 'Sapatos do Ensaio'] },
  { id: 'samba', conjunto: 'Samba', raridade: 'comum', nomes: ['Chapéu do Samba', 'Colete do Samba', 'Passos do Samba'] },
  { id: 'folk', conjunto: 'Folk', raridade: 'comum', nomes: ['Chapéu Folk', 'Jaqueta Folk', 'Botas Folk'] },
  { id: 'estudio', conjunto: 'Estúdio', raridade: 'comum', nomes: ['Fones de Estúdio', 'Peitoral de Estúdio', 'Botas de Estúdio'] },
  { id: 'jazz', conjunto: 'Jazz', raridade: 'rara', nomes: ['Fedora Jazz', 'Paletó Jazz', 'Sapatos Jazz'] },
  { id: 'rock', conjunto: 'Roqueiro', raridade: 'rara', nomes: ['Coroa Roqueira', 'Jaqueta Roqueira', 'Coturnos Roqueiros'] },
  { id: 'bossa', conjunto: 'Bossa Nova', raridade: 'rara', nomes: ['Boina Bossa Nova', 'Casaco Bossa Nova', 'Sapatos Bossa Nova'] },
  { id: 'blues', conjunto: 'Blues', raridade: 'rara', nomes: ['Chapéu Blues', 'Colete Blues', 'Botas Blues'] },
  { id: 'opera', conjunto: 'Ópera', raridade: 'epica', nomes: ['Diadema da Ópera', 'Manto da Ópera', 'Botas da Ópera'] },
  { id: 'maestro', conjunto: 'Maestro', raridade: 'epica', nomes: ['Cartola do Maestro', 'Casaca do Maestro', 'Sapatos do Maestro'] },
  { id: 'clave', conjunto: 'Clave Arcana', raridade: 'epica', nomes: ['Coroa da Clave', 'Armadura da Clave', 'Botas da Clave'] },
  { id: 'ritual', conjunto: 'Ritual Rítmico', raridade: 'epica', nomes: ['Máscara do Ritual', 'Peitoral do Ritual', 'Botas do Ritual'] },
  { id: 'orquestra', conjunto: 'Orquestra Real', raridade: 'lendaria', nomes: ['Coroa da Orquestra', 'Peitoral da Orquestra', 'Botas da Orquestra'] },
  { id: 'celestial', conjunto: 'Sinfonia Celestial', raridade: 'lendaria', nomes: ['Aurora Celestial', 'Manto Celestial', 'Passos Celestiais'] },
  { id: 'trovao', conjunto: 'Trovão Sonoro', raridade: 'lendaria', nomes: ['Elmo do Trovão', 'Armadura do Trovão', 'Botas do Trovão'] },
  { id: 'tempo', conjunto: 'Tempo Eterno', raridade: 'lendaria', nomes: ['Coroa do Tempo', 'Peitoral do Tempo', 'Passos do Tempo'] },
] as const;

export const ARMADURAS: Armadura[] = TEMAS.flatMap((tema, ti) => PECAS.map((peca, pi) => ({
  id: `${tema.raridade}_${tema.id}_${peca}`, nome: tema.nomes[pi], conjunto: tema.conjunto, tema: tema.id,
  peca, raridade: tema.raridade, defesa: DEFESA[tema.raridade] + ti % 3, descricao: `Peça do conjunto ${tema.conjunto}.`,
})));
const MAPA = new Map(ARMADURAS.map(a => [a.id, a]));
const CHAVE = 'accordland_v1';
type Salvo = {
  armadurasDesbloqueadas?: string[]; armadurasEquipadas?: ArmadurasEquipadas;
  niveisArmaduras?: Record<string, number>; versaoArmaduras?: number;
  visual?: { armadura?: ArmadurasEquipadas; [key: string]: unknown };
  fragmentosArmadura?: number; fragmentosArmaduraEspeciais?: number;
  melhorRunBoss?: number; coins?: number; itensRaid?: Partial<InventarioRaid>;
  [key: string]: unknown;
};
const inteiro = (v: unknown) => Math.max(0, Math.floor(Number(v) || 0));
const ler = (): Salvo => { try { return JSON.parse(localStorage.getItem(CHAVE) || '{}') as Salvo; } catch { return {}; } };
function gravar(s: Salvo) { localStorage.setItem(CHAVE, JSON.stringify(s)); window.dispatchEvent(new Event('accordland_equip')); }

function mapearAntiga(id: string): string | null {
  if (MAPA.has(id)) return id;
  const [raridade, tema, peca] = id.split('_');
  if (!['comum', 'rara', 'epica', 'lendaria'].includes(raridade) || !PECAS.includes(peca as PecaArmadura)) return null;
  const aproximacao: Record<string, string> = { fone: 'estudio', maestro: raridade === 'lendaria' ? 'orquestra' : 'maestro', clave: raridade === 'lendaria' ? 'celestial' : 'clave', rock: raridade === 'lendaria' ? 'trovao' : 'rock', opera: raridade === 'lendaria' ? 'celestial' : 'opera' };
  const sugestao = `${raridade}_${aproximacao[tema] || tema}_${peca}`;
  if (MAPA.has(sugestao)) return sugestao;
  const alternativo: Record<string, string> = { comum: 'ensaio', rara: 'jazz', epica: 'maestro', lendaria: 'orquestra' };
  return `${raridade}_${alternativo[raridade]}_${peca}`;
}

export function migrarArmadurasSalvas(): void {
  const s = ler();
  if (!s.armadurasDesbloqueadas || s.versaoArmaduras === 2) return;
  const ids: string[] = [], niveis: Record<string, number> = {};
  let excesso = 0;
  for (const antigo of s.armadurasDesbloqueadas) {
    const id = typeof antigo === 'string' ? mapearAntiga(antigo) : null;
    if (!id) continue;
    if (ids.includes(id)) { excesso += MAPA.get(id)?.raridade === 'lendaria' ? 10 : MAPA.get(id)?.raridade === 'epica' ? 6 : 3; continue; }
    ids.push(id);
    niveis[id] = Math.min(10, inteiro(s.niveisArmaduras?.[antigo]));
  }
  const equipadas: ArmadurasEquipadas = {};
  const eq = s.armadurasEquipadas || s.visual?.armadura || {};
  for (const peca of PECAS) {
    const id = eq[peca] ? mapearAntiga(eq[peca]) : null;
    if (id && ids.includes(id) && MAPA.get(id)?.peca === peca) equipadas[peca] = id;
  }
  s.armadurasDesbloqueadas = ids;
  s.armadurasEquipadas = equipadas;
  s.visual = { ...s.visual, armadura: equipadas };
  s.niveisArmaduras = niveis;
  s.fragmentosArmadura = inteiro(s.fragmentosArmadura) + excesso;
  s.versaoArmaduras = 2;
  gravar(s);
}

export const obterArmaduraPorId = (id?: string) => id ? MAPA.get(id) : undefined;
export const nivelArmadura = (id?: string) => id ? Math.min(10, inteiro(ler().niveisArmaduras?.[id])) : 0;
export const defesaArmadura = (id?: string) => { const a = obterArmaduraPorId(id); return a ? Math.round(a.defesa * (1 + .08 * nivelArmadura(id))) : 0; };
export function bonusConjunto(equipadas?: ArmadurasEquipadas): number {
  const trio = PECAS.map(p => obterArmaduraPorId(equipadas?.[p]));
  return trio.every(a => a && a.conjunto === trio[0]?.conjunto) ? Math.round(trio.reduce((n, a) => n + (a?.defesa || 0), 0) * .2) : 0;
}
export function defesaTotal(equipadas?: ArmadurasEquipadas): number {
  return PECAS.reduce((n, p) => n + (obterArmaduraPorId(equipadas?.[p])?.peca === p ? defesaArmadura(equipadas?.[p]) : 0), 0) + bonusConjunto(equipadas);
}
export function adicionarArmadura(id: string): void {
  if (!MAPA.has(id)) return;
  const s = ler(), ids = s.armadurasDesbloqueadas || [];
  if (ids.includes(id)) { s.fragmentosArmadura = inteiro(s.fragmentosArmadura) + 4; }
  else s.armadurasDesbloqueadas = [...ids, id];
  gravar(s);
}
export function equiparArmadura(id: string): void {
  const a = MAPA.get(id), s = ler();
  if (!a || !s.armadurasDesbloqueadas?.includes(id)) return;
  s.armadurasEquipadas = { ...s.armadurasEquipadas, [a.peca]: id };
  s.visual = { ...s.visual, armadura: { ...s.armadurasEquipadas } };
  gravar(s);
}
export function removerArmadura(peca: PecaArmadura): void {
  const s = ler(), equipadas = { ...s.armadurasEquipadas };
  delete equipadas[peca]; s.armadurasEquipadas = equipadas;
  s.visual = { ...s.visual, armadura: equipadas }; gravar(s);
}
export type ResultadoSintese = { ok: true; sucesso: true; armadura: Armadura; custo: number } | { ok: true; sucesso: false; devolvida: Armadura; custo: number } | { ok: false; motivo: string };
export function sintetizarArmaduras(indices: number[]): ResultadoSintese {
  const s = ler(), ids = [...(s.armadurasDesbloqueadas || [])];
  if (indices.length !== 3 || new Set(indices).size !== 3 || indices.some(i => !Number.isInteger(i) || i < 0 || i >= ids.length)) return { ok: false, motivo: 'Escolha três peças.' };
  const trio = indices.map(i => MAPA.get(ids[i]));
  const raridade = trio[0]?.raridade;
  if (!raridade || raridade === 'lendaria' || trio.some(a => !a || a.raridade !== raridade)) return { ok: false, motivo: 'Escolha três peças da mesma raridade.' };
  if (trio.some(a => Object.values(s.armadurasEquipadas || {}).includes(a!.id))) return { ok: false, motivo: 'Remova as peças equipadas antes da síntese.' };
  if (trio.some(a => nivelArmadura(a!.id) > 0)) return { ok: false, motivo: 'Peças aprimoradas não podem ser sintetizadas.' };
  const custo = CUSTOS_SINTESE[raridade] || 0;
  if (inteiro(s.coins) < custo) return { ok: false, motivo: 'Moedas insuficientes.' };
  const proxima: Record<Exclude<RaridadeArmadura, 'lendaria'>, RaridadeArmadura> = { comum: 'rara', rara: 'epica', epica: 'lendaria' };
  const candidatas = ARMADURAS.filter(a => a.raridade === proxima[raridade]);
  const sucesso = Math.random() < (CHANCES_SINTESE[raridade] || 0);
  s.coins = inteiro(s.coins) - custo;
  s.armadurasDesbloqueadas = ids.filter((_, i) => !indices.includes(i));
  if (sucesso) {
    const armadura = candidatas[Math.floor(Math.random() * candidatas.length)];
    if (s.armadurasDesbloqueadas.includes(armadura.id)) s.fragmentosArmadura = inteiro(s.fragmentosArmadura) + 8;
    else s.armadurasDesbloqueadas.push(armadura.id);
    gravar(s); return { ok: true, sucesso: true, armadura, custo };
  }
  const devolvida = trio[Math.floor(Math.random() * trio.length)]!;
  s.armadurasDesbloqueadas.push(devolvida.id); gravar(s);
  return { ok: true, sucesso: false, devolvida, custo };
}
export function lerFragmentosArmadura(): EstadoFragmentosArmadura {
  const s = ler(); return { fragmentos: inteiro(s.fragmentosArmadura), especiais: inteiro(s.fragmentosArmaduraEspeciais), melhorRun: Math.max(1, inteiro(s.melhorRunBoss)) };
}
export function adicionarFragmentosArmadura(qtd: number, qtdEspeciais = 0, runAtual = 1): EstadoFragmentosArmadura {
  const s = ler(); s.fragmentosArmadura = inteiro(s.fragmentosArmadura) + inteiro(qtd);
  s.fragmentosArmaduraEspeciais = inteiro(s.fragmentosArmaduraEspeciais) + inteiro(qtdEspeciais);
  s.melhorRunBoss = Math.max(1, inteiro(s.melhorRunBoss), inteiro(runAtual)); gravar(s);
  return lerFragmentosArmadura();
}
export function forjarArmaduraAleatoria(usarEspeciais = false): ResultadoForjaArmadura {
  const s = ler(), estado = lerFragmentosArmadura();
  const moedas = usarEspeciais ? CUSTO_FORJAR_ESPECIAL_MOEDAS : CUSTO_FORJAR_MOEDAS;
  if (estado.fragmentos < CUSTO_FORJAR_FRAGMENTOS || usarEspeciais && estado.especiais < CUSTO_FORJAR_ESPECIAIS || inteiro(s.coins) < moedas)
    return { ok: false, motivo: 'Faltam moedas ou fragmentos para forjar.', estado };
  const bonus = Math.min(.08, (estado.melhorRun - 1) * .008), r = Math.random();
  const raridade: RaridadeArmadura = usarEspeciais
    ? r < .06 + bonus ? 'lendaria' : r < .31 + bonus ? 'epica' : 'rara'
    : r < .005 + bonus / 4 ? 'lendaria' : r < .055 + bonus ? 'epica' : r < .28 + bonus ? 'rara' : 'comum';
  const candidatas = ARMADURAS.filter(a => a.raridade === raridade);
  const armadura = candidatas[Math.floor(Math.random() * candidatas.length)];
  const jaTinha = Boolean(s.armadurasDesbloqueadas?.includes(armadura.id));
  s.coins = inteiro(s.coins) - moedas;
  s.fragmentosArmadura = estado.fragmentos - CUSTO_FORJAR_FRAGMENTOS + (jaTinha ? 6 : 0);
  s.fragmentosArmaduraEspeciais = estado.especiais - (usarEspeciais ? CUSTO_FORJAR_ESPECIAIS : 0);
  if (!jaTinha) s.armadurasDesbloqueadas = [...(s.armadurasDesbloqueadas || []), armadura.id];
  gravar(s);
  return { ok: true, armadura, jaTinha, reembolsoMoedas: 0, reembolsoFragmentos: jaTinha ? 6 : 0, estado: lerFragmentosArmadura() };
}
export function custoAprimoramento(id: string): { moedas: number; fragmentos: number; especiais: number; item?: ItemRaidId; quantidade: number; chance: number } | null {
  const a = MAPA.get(id), nivel = nivelArmadura(id);
  if (!a || nivel >= 10) return null;
  const fator = { comum: 1, rara: 1.8, epica: 3, lendaria: 5 }[a.raridade];
  const item: ItemRaidId | undefined = nivel >= 8 ? 'cristal_ressonancia' : nivel >= 6 ? 'fragmento_clave' : undefined;
  return { moedas: Math.round((3000 + 2200 * nivel + 800 * nivel * nivel) * fator), fragmentos: 3 + nivel * 2, especiais: nivel >= 7 ? Math.ceil((nivel - 5) / 2) : 0, item, quantidade: item ? nivel >= 8 ? 2 : 1 : 0, chance: nivel < 4 ? 1 : Math.max(.35, 1 - (nivel - 3) * .1) };
}
export function aprimorarArmadura(id: string): { ok: boolean; sucesso: boolean; motivo: string } {
  const s = ler(), custo = custoAprimoramento(id);
  if (!s.armadurasDesbloqueadas?.includes(id) || !custo) return { ok: false, sucesso: false, motivo: 'Peça indisponível ou já no +10.' };
  if (inteiro(s.coins) < custo.moedas || inteiro(s.fragmentosArmadura) < custo.fragmentos || inteiro(s.fragmentosArmaduraEspeciais) < custo.especiais || custo.item && inteiro(s.itensRaid?.[custo.item]) < custo.quantidade)
    return { ok: false, sucesso: false, motivo: 'Faltam materiais para aprimorar.' };
  s.coins = inteiro(s.coins) - custo.moedas; s.fragmentosArmadura = inteiro(s.fragmentosArmadura) - custo.fragmentos;
  s.fragmentosArmaduraEspeciais = inteiro(s.fragmentosArmaduraEspeciais) - custo.especiais;
  if (custo.item) s.itensRaid = { ...s.itensRaid, [custo.item]: inteiro(s.itensRaid?.[custo.item]) - custo.quantidade };
  const sucesso = Math.random() < custo.chance;
  if (sucesso) s.niveisArmaduras = { ...s.niveisArmaduras, [id]: nivelArmadura(id) + 1 };
  gravar(s);
  return { ok: true, sucesso, motivo: sucesso ? 'Aprimoramento concluído!' : 'Falhou. A peça continua intacta; os materiais foram usados.' };
}
