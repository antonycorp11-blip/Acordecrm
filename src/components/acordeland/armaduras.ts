export type PecaArmadura = 'capacete' | 'peito' | 'botas';
export type RaridadeArmadura = 'comum' | 'rara' | 'epica' | 'lendaria';
export type Armadura = { id: string; nome: string; peca: PecaArmadura; raridade: RaridadeArmadura; defesa: number; descricao: string };
export type ArmadurasEquipadas = { capacete?: string; peito?: string; botas?: string };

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
type SalvoArmadura = { armadurasDesbloqueadas?: string[]; armadurasEquipadas?: ArmadurasEquipadas; visual?: { armadura?: ArmadurasEquipadas }; [chave: string]: unknown };

function ler(): SalvoArmadura {
  try { return JSON.parse(localStorage.getItem(CHAVE) || '{}') as SalvoArmadura; }
  catch { return {}; }
}
function gravar(salvo: SalvoArmadura) {
  localStorage.setItem(CHAVE, JSON.stringify(salvo));
  window.dispatchEvent(new Event('accordland_equip'));
}

export function sortearArmadura(nivel: number): string | null {
  if (Math.random() > 0.13) return null;
  const rolagem = Math.random();
  const raridade: RaridadeArmadura = nivel >= 25 && rolagem < 0.025 ? 'lendaria'
    : nivel >= 14 && rolagem < 0.16 ? 'epica'
      : nivel >= 5 && rolagem < 0.45 ? 'rara' : 'comum';
  const opcoes = ARMADURAS.filter(a => a.raridade === raridade);
  return opcoes[Math.floor(Math.random() * opcoes.length)].id;
}

export function adicionarArmadura(id: string): void {
  if (!mapa.has(id)) return;
  const salvo = ler();
  salvo.armadurasDesbloqueadas = [...new Set([...(salvo.armadurasDesbloqueadas || []), id])];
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

export function defesaTotal(equipadas?: ArmadurasEquipadas): number {
  if (!equipadas) return 0;
  return pecas.reduce((total, peca) => {
    const armadura = mapa.get(equipadas[peca] || '');
    return total + (armadura?.peca === peca ? armadura.defesa : 0);
  }, 0);
}
