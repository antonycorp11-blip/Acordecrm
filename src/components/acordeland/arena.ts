import type { ItemRanking } from './ranking';
import { MONTARIAS, type MontariaId } from './montarias';

export type EstiloArena = 'pulso' | 'sincopa' | 'contratempo';
export type JogadorArena = { id: string; nome: string; nivel: number; poder: number; classe: string; arma: string; armaduras: Record<string, string>; pontos: number };
export type PremioArena = { semana: string; aberto: boolean; montaria: MontariaId | null };
export type DadosArena = { meuId: string; jogadores: JogadorArena[]; duelosHoje: string[]; premio: PremioArena | null; semana: string; local: boolean; montarias: MontariaId[] };
export type ResultadoArena = { venceu: boolean; pontos: number; turnos: { seu: EstiloArena; sombra: EstiloArena; dano: number }[] };
const CHAVE = 'accordland_arena_local';
const estilos: EstiloArena[] = ['pulso', 'sincopa', 'contratempo'];
const token = () => localStorage.getItem('acorde_token') || '';
const diaCuiaba = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Cuiaba', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export function semanaArena(dia = diaCuiaba()) {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
type LocalArena = { duelos: { dia: string; semana: string; eu: string; alvo: string; pontos: number }[]; perfis: Record<string, Pick<JogadorArena, 'classe' | 'arma' | 'armaduras'>>; baus: Record<string, MontariaId | ''> };
function lerLocal(): LocalArena {
  try { const x = JSON.parse(localStorage.getItem(CHAVE) || '{}'); return { duelos: x.duelos || [], perfis: x.perfis || {}, baus: x.baus || {} }; }
  catch { return { duelos: [], perfis: {}, baus: {} }; }
}
function gravarLocal(x: LocalArena) { localStorage.setItem(CHAVE, JSON.stringify(x)); }
async function requisitar<T>(rota: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/accordland/arena${rota}`, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${token()}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Arena indisponível');
  return data as T;
}
export async function registrarPerfilArena(perfil: Pick<JogadorArena, 'classe' | 'arma' | 'armaduras'>, meuId: string) {
  const local = lerLocal(); local.perfis[meuId] = perfil; gravarLocal(local);
  try { await requisitar('/perfil', perfil); } catch { /* migração ainda não aplicada */ }
}
export async function buscarArena(rankings: ItemRanking[], meuId: string): Promise<DadosArena> {
  try { const d = await requisitar<Omit<DadosArena, 'local'>>(''); return { ...d, local: false }; }
  catch {
    const l = lerLocal(), dia = diaCuiaba(), semana = semanaArena(dia);
    const pontos = new Map<string, number>();
    l.duelos.filter(d => d.semana === semana).forEach(d => pontos.set(d.eu, (pontos.get(d.eu) || 0) + d.pontos));
    const jogadores = rankings.map(r => ({ id: String(r.id), nome: r.nome, nivel: r.nivel, poder: r.poder, classe: l.perfis[String(r.id)]?.classe || 'espada', arma: l.perfis[String(r.id)]?.arma || '', armaduras: l.perfis[String(r.id)]?.armaduras || {}, pontos: pontos.get(String(r.id)) || 0 })).sort((a, b) => b.pontos - a.pontos || a.id.localeCompare(b.id));
    const domingo = new Date(`${dia}T12:00:00Z`).getUTCDay() === 0;
    const lider = [...pontos].filter(([, valor]) => valor > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    const premio = domingo && lider?.[0] === meuId ? { semana, aberto: `${semana}:${meuId}` in l.baus, montaria: (l.baus[`${semana}:${meuId}`] || null) as MontariaId | null } : null;
    return { meuId, jogadores, duelosHoje: l.duelos.filter(d => d.dia === dia && d.eu === meuId).map(d => d.alvo), premio, semana, local: true, montarias: Object.entries(l.baus).filter(([k, v]) => k.endsWith(`:${meuId}`) && v).map(([, v]) => v as MontariaId) };
  }
}
export async function duelarArena(alvo: JogadorArena, jogadas: EstiloArena[], eu: JogadorArena, local: boolean): Promise<ResultadoArena> {
  if (!local) return requisitar('/duelo', { alvo: alvo.id, jogadas });
  const l = lerLocal(), dia = diaCuiaba();
  if (new Date(`${dia}T12:00:00Z`).getUTCDay() === 0) throw new Error('Domingo é dia de abrir os Baús da Arena; novos duelos na segunda');
  if (l.duelos.some(d => d.dia === dia && d.eu === eu.id && d.alvo === alvo.id)) throw new Error('Você já enfrentou esta sombra hoje');
  let vidaEu = 100, vidaSombra = 100;
  const turnos = jogadas.map(seu => {
    const sombra = estilos[Math.floor(Math.random() * 3)];
    const vantagem = (estilos.indexOf(seu) + 1) % 3 === estilos.indexOf(sombra) ? 1.35 : seu === sombra ? 1 : .72;
    const forca = Math.max(.55, Math.min(1.55, Math.sqrt((eu.poder + 100) / (alvo.poder + 100))));
    const dano = Math.round(27 * vantagem * forca);
    vidaSombra -= dano; vidaEu -= Math.round(27 * (2 - vantagem) / forca);
    return { seu, sombra, dano };
  });
  const venceu = vidaSombra <= vidaEu, pontos = venceu ? 25 : 0;
  l.duelos.push({ dia, semana: semanaArena(dia), eu: eu.id, alvo: alvo.id, pontos }); gravarLocal(l);
  return { venceu, pontos, turnos };
}
export async function abrirBauArena(premio: PremioArena, meuId: string, local: boolean): Promise<{ montaria: MontariaId | null; moedas: number; mensagem: string }> {
  if (!local) return requisitar('/bau', {});
  const l = lerLocal(), chave = `${premio.semana}:${meuId}`;
  if (chave in l.baus) throw new Error('Baú já aberto');
  const ids = Object.keys(MONTARIAS) as MontariaId[];
  const montaria = Math.random() < .16 ? ids[Math.floor(Math.random() * ids.length)] : null;
  l.baus[chave] = montaria || ''; gravarLocal(l);
  return { montaria, moedas: montaria ? 0 : 1800, mensagem: montaria ? 'Uma montaria rara respondeu ao seu compasso!' : 'O baú trouxe 1.800 moedas de arena.' };
}
