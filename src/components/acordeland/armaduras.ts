import type { InventarioRaid, ItemRaidId } from './classes';

export type PecaArmadura = 'capacete' | 'peito' | 'botas';
export type RaridadeArmadura = 'comum' | 'rara' | 'epica' | 'lendaria' | 'suprema';
export type Armadura = { id: string; nome: string; conjunto: string; tema: string; peca: PecaArmadura; raridade: RaridadeArmadura; defesa: number; descricao: string; bossId?: string };
export type ArmadurasEquipadas = Partial<Record<PecaArmadura, string>>;
export type EstadoFragmentosArmadura = { fragmentos: number; especiais: number; melhorRun: number };
export type ResultadoForjaArmadura =
  | { ok: true; armadura: Armadura; jaTinha: boolean; reembolsoMoedas: number; reembolsoFragmentos: number; estado: EstadoFragmentosArmadura }
  | { ok: false; motivo: string; estado: EstadoFragmentosArmadura };

export const CUSTO_FORJAR_FRAGMENTOS = 18;
export const CUSTO_FORJAR_ESPECIAIS = 4;
export const CUSTO_FORJAR_MOEDAS = 8_000;
export const CUSTO_FORJAR_ESPECIAL_MOEDAS = 25_000;
export const CUSTOS_SINTESE: Partial<Record<RaridadeArmadura, number>> = { comum: 6_000, rara: 18_000, epica: 50_000 };
export const CHANCES_SINTESE: Partial<Record<RaridadeArmadura, number>> = { comum: .6, rara: .4, epica: .22 };
export const COR_RARIDADE: Record<RaridadeArmadura, string> = { comum: '#b9c7d6', rara: '#60a5fa', epica: '#c084fc', lendaria: '#facc15', suprema: '#7df9e4' };
const PECAS: PecaArmadura[] = ['capacete', 'peito', 'botas'];
const DEFESA: Record<RaridadeArmadura, number> = { comum: 3, rara: 8, epica: 15, lendaria: 25, suprema: 38 };
const TEMAS = [
  { id: 'ensaio', conjunto: 'Ensaio', raridade: 'comum', nomes: ['Boina do Ensaio', 'Colete do Ensaio', 'Sapatos do Ensaio'], conceito: 'Praticar lento com metrônomo fixa o pulso antes de acelerar o BPM.' },
  { id: 'samba', conjunto: 'Samba', raridade: 'comum', nomes: ['Chapéu do Samba', 'Colete do Samba', 'Passos do Samba'], conceito: 'Compasso 2/4 com surdo grave no tempo 2 e síncope que dá gingado à roda.' },
  { id: 'folk', conjunto: 'Folk', raridade: 'comum', nomes: ['Chapéu Folk', 'Jaqueta Folk', 'Botas Folk'], conceito: 'Tríades abertas no violão e melodias cantáveis sobre I - IV - V.' },
  { id: 'estudio', conjunto: 'Estúdio', raridade: 'comum', nomes: ['Fones de Estúdio', 'Peitoral de Estúdio', 'Botas de Estúdio'], conceito: 'Escuta ativa: equilibrar volume (dinâmica), afinação e espaço de cada instrumento.' },
  { id: 'jazz', conjunto: 'Jazz', raridade: 'rara', nomes: ['Fedora Jazz', 'Paletó Jazz', 'Sapatos Jazz'], conceito: 'Cadência ii-V-I, acordes com 7ª e 9ª e improviso com swing.' },
  { id: 'rock', conjunto: 'Roqueiro', raridade: 'rara', nomes: ['Coroa Roqueira', 'Jaqueta Roqueira', 'Coturnos Roqueiros'], conceito: 'Backbeat forte nos tempos 2 e 4, riffs pentatônicos e power chords (1ª + 5ª).' },
  { id: 'bossa', conjunto: 'Bossa Nova', raridade: 'rara', nomes: ['Boina Bossa Nova', 'Casaco Bossa Nova', 'Sapatos Bossa Nova'], conceito: 'Batida de violão sincopada + acordes com 7M, 9ª e 13ª em volume suave.' },
  { id: 'blues', conjunto: 'Blues', raridade: 'rara', nomes: ['Chapéu Blues', 'Colete Blues', 'Botas Blues'], conceito: 'Forma de 12 compassos (I7-IV7-V7) e escala pentatônica menor com blue note.' },
  { id: 'opera', conjunto: 'Ópera', raridade: 'epica', nomes: ['Diadema da Ópera', 'Manto da Ópera', 'Botas da Ópera'], conceito: 'Projeção vocal, respiração diafragmática e grandes contrastes de dinâmica.' },
  { id: 'maestro', conjunto: 'Maestro', raridade: 'epica', nomes: ['Cartola do Maestro', 'Casaca do Maestro', 'Sapatos do Maestro'], conceito: 'Regência unifica andamento, entradas e campo harmônico de toda a banda.' },
  { id: 'clave', conjunto: 'Clave Arcana', raridade: 'epica', nomes: ['Coroa da Clave', 'Armadura da Clave', 'Botas da Clave'], conceito: 'A Clave de Sol fixa o Sol na 2ª linha da pauta e guia a leitura melódica.' },
  { id: 'ritual', conjunto: 'Ritual Rítmico', raridade: 'epica', nomes: ['Máscara do Ritual', 'Peitoral do Ritual', 'Botas do Ritual'], conceito: 'Grooves brasileiros como baião, ijexá e maracatu nascem da percussão coletiva.' },
  { id: 'orquestra', conjunto: 'Orquestra Real', raridade: 'lendaria', nomes: ['Coroa da Orquestra', 'Peitoral da Orquestra', 'Botas da Orquestra'], conceito: 'Arranjo completo: cordas, sopros, teclas e percussão em perfeita harmonia.' },
  { id: 'celestial', conjunto: 'Sinfonia Celestial', raridade: 'lendaria', nomes: ['Aurora Celestial', 'Manto Celestial', 'Passos Celestiais'], conceito: 'Série harmônica: sobretons naturais que dão brilho único a cada timbre.' },
  { id: 'trovao', conjunto: 'Trovão Sonoro', raridade: 'lendaria', nomes: ['Elmo do Trovão', 'Armadura do Trovão', 'Botas do Trovão'], conceito: 'Fortíssimo (ff) com precisão rítmica: potência máxima sem perder a afinação.' },
  { id: 'tempo', conjunto: 'Tempo Eterno', raridade: 'lendaria', nomes: ['Coroa do Tempo', 'Peitoral do Tempo', 'Passos do Tempo'], conceito: 'Subdivisão interna (semínima, colcheia, semicolcheia) mantém o tempo inabalável.' },
  { id: 'baiao', conjunto: 'Pulso do Baião', raridade: 'rara', nomes: ['Elmo da Zabumba', 'Colete do Triângulo', 'Botas da Sanfona'], conceito: 'Zabumba marca o grave; triângulo subdivide o pulso e sanfona canta a melodia.' },
  { id: 'pop', conjunto: 'Refrão Neon', raridade: 'epica', nomes: ['Viseira do Gancho', 'Peito do Refrão', 'Botas do Sintetizador'], conceito: 'Gancho é um trecho melódico curto que torna o refrão reconhecível.' },
  { id: 'montanha', conjunto: 'Riff da Montanha', raridade: 'lendaria', nomes: ['Elmo do Riff', 'Jaqueta do Backbeat', 'Botas Pentatônicas'], conceito: 'Riff repete uma frase curta; o backbeat põe a caixa nos tempos 2 e 4.' },
  { id: 'pantano_blues', conjunto: 'Blue Note', raridade: 'lendaria', nomes: ['Chapéu da Blue Note', 'Manto do Shuffle', 'Botas dos Doze Compassos'], conceito: 'O blues usa forma de 12 compassos e a blue note como tensão expressiva.' },
  { id: 'ilha', conjunto: 'Contratempo da Ilha', raridade: 'lendaria', nomes: ['Coroa do Contratempo', 'Peitoral do Dub', 'Passos do Reggae'], conceito: 'No reggae, guitarra marca contratempos e baixo sustenta o groove.' },
  { id: 'nuvem', conjunto: 'Sétima das Nuvens', raridade: 'suprema', nomes: ['Aurora da Sétima', 'Manto da Nona', 'Passos da Síncope'], conceito: 'Na bossa nova, sétima maior e nona dão cor à harmonia sincopada.' },
  { id: 'mata', conjunto: 'Contracanto da Mata', raridade: 'suprema', nomes: ['Coroa do Bandolim', 'Peitoral do Contracanto', 'Botas do Choro'], conceito: 'Contracanto é uma segunda melodia que responde à melodia principal.' },
] as const;

export const BOSS_CONJUNTOS: Record<string, string[]> = {
  rainha_desafinada: ['blues', 'ritual'], golem_silencio: ['ensaio', 'folk', 'estudio'],
  dragao_eco: ['celestial', 'clave'], maestro_caos: ['maestro', 'orquestra'],
  sinfonia_fantasma: ['opera', 'jazz', 'bossa'], tita_percussao: ['samba', 'rock', 'trovao', 'tempo'],
  rei_zabumba: ['baiao'], diva_refrao: ['pop'], colosso_riff: ['montanha'],
  lamento_blue_note: ['pantano_blues'], guardiao_contratempo: ['ilha'],
  aurora_setima: ['nuvem'], mestre_contracanto: ['mata'],
};
const BOSS_POR_TEMA = Object.fromEntries(Object.entries(BOSS_CONJUNTOS).flatMap(([boss, temas]) => temas.map(tema => [tema, boss])));
const TEMAS_DE_BOSS = new Set(['baiao', 'pop', 'montanha', 'pantano_blues', 'ilha', 'nuvem', 'mata']);

export const ARMADURAS: Armadura[] = TEMAS.flatMap((tema, ti) => PECAS.map((peca, pi) => ({
  id: `${tema.raridade}_${tema.id}_${peca}`, nome: tema.nomes[pi], conjunto: tema.conjunto, tema: tema.id,
  peca, raridade: tema.raridade, defesa: DEFESA[tema.raridade] + ti % 3, descricao: `Conjunto ${tema.conjunto} · ${tema.conceito}`, bossId: BOSS_POR_TEMA[tema.id],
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
  if (!raridade || raridade === 'lendaria' || raridade === 'suprema' || trio.some(a => !a || a.raridade !== raridade)) return { ok: false, motivo: 'Escolha três peças da mesma raridade.' };
  if (trio.some(a => Object.values(s.armadurasEquipadas || {}).includes(a!.id))) return { ok: false, motivo: 'Remova as peças equipadas antes da síntese.' };
  if (trio.some(a => nivelArmadura(a!.id) > 0)) return { ok: false, motivo: 'Peças aprimoradas não podem ser sintetizadas.' };
  const custo = CUSTOS_SINTESE[raridade] || 0;
  if (inteiro(s.coins) < custo) return { ok: false, motivo: 'Moedas insuficientes.' };
  const proxima: Record<Exclude<RaridadeArmadura, 'lendaria' | 'suprema'>, RaridadeArmadura> = { comum: 'rara', rara: 'epica', epica: 'lendaria' };
  const candidatas = ARMADURAS.filter(a => a.raridade === proxima[raridade] && !TEMAS_DE_BOSS.has(a.tema));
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
  const candidatas = ARMADURAS.filter(a => a.raridade === raridade && !TEMAS_DE_BOSS.has(a.tema));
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
  const fator = { comum: 1, rara: 1.8, epica: 3, lendaria: 5, suprema: 8 }[a.raridade];
  const item: ItemRaidId | undefined = nivel >= 8 ? 'cristal_ressonancia' : nivel >= 6 ? 'fragmento_clave' : undefined;
  return { moedas: Math.round((1200 + 900 * nivel + 350 * nivel * nivel) * fator), fragmentos: 3 + nivel * 2, especiais: nivel >= 7 ? Math.ceil((nivel - 5) / 2) : 0, item, quantidade: item ? nivel >= 8 ? 2 : 1 : 0, chance: nivel < 4 ? 1 : Math.max(.35, 1 - (nivel - 3) * .1) };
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

// Fragmentos dos guardiões ficam isolados do salvamento antigo do personagem.
const CHAVE_BOSS = 'accordland_fragmentos_boss_v1';
export type FragmentosBoss = Record<string, { comuns: number; supremos: number }>;
export function lerFragmentosBoss(): FragmentosBoss {
  try { return JSON.parse(localStorage.getItem(CHAVE_BOSS) || '{}') as FragmentosBoss; } catch { return {}; }
}
export function concederFragmentosBoss(bossId: string, run: number): { comuns: number; supremos: number } {
  if (!BOSS_CONJUNTOS[bossId]) return { comuns: 0, supremos: 0 };
  const todos = lerFragmentosBoss(), atual = todos[bossId] || { comuns: 0, supremos: 0 };
  const comuns = 3 + Math.min(6, Math.floor(Math.max(1, run) / 2));
  const supremos = run >= 5 && ['aurora_setima', 'mestre_contracanto'].includes(bossId) ? 1 + Math.floor((run - 5) / 5) : 0;
  todos[bossId] = { comuns: atual.comuns + comuns, supremos: atual.supremos + supremos };
  localStorage.setItem(CHAVE_BOSS, JSON.stringify(todos));
  window.dispatchEvent(new Event('accordland_equip'));
  return { comuns, supremos };
}
export function sintetizarPecaBoss(id: string): { ok: boolean; motivo: string } {
  const a = obterArmaduraPorId(id), s = ler();
  if (!a?.bossId) return { ok: false, motivo: 'Esta peça não pertence a um guardião.' };
  if (s.armadurasDesbloqueadas?.includes(id)) return { ok: false, motivo: 'Você já possui esta peça.' };
  const custo = custoPecaBoss(a);
  const todos = lerFragmentosBoss(), saldo = todos[a.bossId] || { comuns: 0, supremos: 0 };
  if (saldo.comuns < custo.fragmentos || saldo.supremos < custo.supremos || inteiro(s.coins) < custo.moedas)
    return { ok: false, motivo: 'Faltam fragmentos desse boss ou moedas.' };
  todos[a.bossId] = { comuns: saldo.comuns - custo.fragmentos, supremos: saldo.supremos - custo.supremos };
  s.coins = inteiro(s.coins) - custo.moedas;
  s.armadurasDesbloqueadas = [...(s.armadurasDesbloqueadas || []), id];
  localStorage.setItem(CHAVE_BOSS, JSON.stringify(todos));
  gravar(s);
  return { ok: true, motivo: `${a.nome} sintetizada!` };
}
export function custoPecaBoss(a: Armadura): { fragmentos: number; supremos: number; moedas: number } {
  const pos = PECAS.indexOf(a.peca);
  return { fragmentos: 8 + pos * 4 + (a.raridade === 'suprema' ? 8 : 0), supremos: a.raridade === 'suprema' ? 3 + pos : 0, moedas: 4000 + pos * 3000 + (a.raridade === 'suprema' ? 18000 : 0) };
}
