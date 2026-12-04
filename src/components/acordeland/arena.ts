import type { ItemRanking } from './ranking';
import type { Visual } from './desenho';
import type { Atributos } from './atributos';
import { MONTARIAS, type MontariaId } from './montarias';

export type FotoArena = {
  visual: Visual; classe: string; nivel: number; poder: number; atributos: Atributos;
  arma: string; armaduras: Record<string, string>; niveisArmaduras: Record<string, number>; skills: [string, string];
};
export type JogadorArena = FotoArena & { id: string; nome: string; pontos: number };
export type PremioArena = { semana: string; aberto: boolean; montaria: MontariaId | null };
export type DadosArena = { meuId: string; jogadores: JogadorArena[]; desafiosHoje: number; premio: PremioArena | null; semana: string; local: boolean; montarias: MontariaId[] };
export type ResultadoArena = { venceu: boolean; pontos: number };
const CHAVE = 'accordland_arena_local';
const token = () => localStorage.getItem('acorde_token') || '';
export const diaCuiaba = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Cuiaba', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export function semanaArena(dia = diaCuiaba()) {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
function semanaAnterior(dia: string) { const d = new Date(`${semanaArena(dia)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 7); return d.toISOString().slice(0, 10); }
type LocalArena = { duelos: { dia: string; semana: string; eu: string; alvo: string; pontos: number }[]; perfis: Record<string, FotoArena>; baus: Record<string, MontariaId | ''> };
function lerLocal(): LocalArena {
  try { const x = JSON.parse(localStorage.getItem(CHAVE) || '{}'); return { duelos: x.duelos || [], perfis: x.perfis || {}, baus: x.baus || {} }; }
  catch { return { duelos: [], perfis: {}, baus: {} }; }
}
function gravarLocal(x: LocalArena) { localStorage.setItem(CHAVE, JSON.stringify(x)); }
async function requisitar<T>(rota: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/accordland/arena${rota}`, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${token()}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Coliseu indisponível');
  return data as T;
}
export async function registrarPerfilArena(perfil: FotoArena, meuId: string) {
  const l = lerLocal(); l.perfis[meuId] = perfil; gravarLocal(l);
  try { await requisitar('/perfil', perfil); } catch { /* migração ainda não aplicada */ }
}
const visualPadrao: Visual = { pele: '#c68642', cabelo: 1, corCabelo: '#33251b', camisa: '#7c3aed', calca: '#352649', olhos: 0 };
function fotoPadrao(nivel: number, poder: number): FotoArena {
  return { visual: visualPadrao, classe: 'espada', nivel, poder, atributos: { forca: 1, agilidade: 1, vida: 1, ritmo: 1 }, arma: '', armaduras: {}, niveisArmaduras: {}, skills: ['', ''] };
}
export async function buscarArena(rankings: ItemRanking[], meuId: string): Promise<DadosArena> {
  try {
    const d = await requisitar<Omit<DadosArena, 'local'>>('');
    const l = lerLocal(), dia = diaCuiaba(), semana = semanaArena(dia);
    const extras = l.duelos.filter(x => x.dia === dia && x.eu === d.meuId).length;
    const jogadores = d.jogadores.map(j => ({ ...j, ...(l.perfis[j.id] && j.id === d.meuId ? l.perfis[j.id] : {}), pontos: j.pontos + l.duelos.filter(x => x.eu === j.id && x.semana === semana).reduce((n, x) => n + x.pontos, 0) }));
    const anterior = semanaAnterior(dia), pontosAnteriores = new Map<string, number>();
    l.duelos.filter(x => x.semana === anterior).forEach(x => pontosAnteriores.set(x.eu, (pontosAnteriores.get(x.eu) || 0) + x.pontos));
    const lider = [...pontosAnteriores].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    const premio = d.premio || (lider?.[0] === d.meuId ? { semana: anterior, aberto: `${anterior}:${d.meuId}` in l.baus, montaria: (l.baus[`${anterior}:${d.meuId}`] || null) as MontariaId | null } : null);
    return { ...d, jogadores, desafiosHoje: Math.min(5, d.desafiosHoje + extras), premio, local: l.duelos.some(x => x.eu === d.meuId && (x.semana === semana || x.semana === anterior)) };
  }
  catch {
    const l = lerLocal(), dia = diaCuiaba(), semana = semanaArena(dia), anterior = semanaAnterior(dia);
    const pontos = new Map<string, number>();
    l.duelos.filter(d => d.semana === semana).forEach(d => pontos.set(d.eu, (pontos.get(d.eu) || 0) + d.pontos));
    const jogadores = rankings.map(r => ({ id: String(r.id), nome: r.nome, ...fotoPadrao(r.nivel, r.poder), ...l.perfis[String(r.id)], pontos: pontos.get(String(r.id)) || 0 })).sort((a, b) => b.pontos - a.pontos || a.id.localeCompare(b.id));
    if (!jogadores.some(j => j.id === meuId) && l.perfis[meuId]) jogadores.push({ id: meuId, nome: 'Você', ...l.perfis[meuId], pontos: pontos.get(meuId) || 0 });
    const anteriores = new Map<string, number>();
    l.duelos.filter(d => d.semana === anterior).forEach(d => anteriores.set(d.eu, (anteriores.get(d.eu) || 0) + d.pontos));
    const lider = [...anteriores].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    const premio = lider?.[0] === meuId ? { semana: anterior, aberto: `${anterior}:${meuId}` in l.baus, montaria: (l.baus[`${anterior}:${meuId}`] || null) as MontariaId | null } : null;
    return { meuId, jogadores, desafiosHoje: l.duelos.filter(d => d.dia === dia && d.eu === meuId).length, premio, semana, local: true, montarias: Object.entries(l.baus).filter(([k, v]) => k.endsWith(`:${meuId}`) && v).map(([, v]) => v as MontariaId) };
  }
}
export async function duelarArena(alvo: JogadorArena, venceu: boolean, eu: JogadorArena, local: boolean): Promise<ResultadoArena> {
  if (!local) {
    try { return await requisitar('/duelo', { alvo: alvo.id, venceu }); }
    catch (e) { if (!(e instanceof Error) || !e.message.includes('indisponível')) throw e; }
  }
  const l = lerLocal(), dia = diaCuiaba();
  if (l.duelos.filter(d => d.dia === dia && d.eu === eu.id).length >= 5) throw new Error('Os cinco desafios de hoje terminaram');
  const pontos = venceu ? Math.max(15, Math.min(30, Math.round(20 + 10 * (alvo.poder - eu.poder) / Math.max(100, eu.poder)))) : 0;
  l.duelos.push({ dia, semana: semanaArena(dia), eu: eu.id, alvo: alvo.id, pontos }); gravarLocal(l);
  return { venceu, pontos };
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
