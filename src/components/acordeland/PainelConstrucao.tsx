import { useEffect, useState } from 'react';
import { CORES_CASA, casaAtual, etapasCasa, progressoCasa, type CasaEstado } from './casa';
import { RECURSOS_LISTA, RECURSOS_MAPA, temRecursos, type InventarioRecursos, type RecursoId } from './recursos';
import type { TipoPecaId } from './construcao';

import { Icone } from './Icone';
export type FerramentaConstrucao = TipoPecaId | 'remover';
export type StatusSalvoLote = 'salvo' | 'pendente' | 'salvando' | 'erro';

export function PainelConstrucao({ loteIdx, tamanho, casa, recursos, claves, statusSalvo, ocupado, onIniciar, onAcelerar, onCor, onConcluir }: {
  loteIdx: number;
  tamanho: number;
  casa: CasaEstado;
  recursos: InventarioRecursos;
  claves: number;
  statusSalvo: StatusSalvoLote;
  ocupado: boolean;
  onIniciar: () => void;
  onAcelerar: () => void;
  onCor: (cor: string) => void;
  onConcluir: () => void;
}) {
  const [agora, setAgora] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const atual = casaAtual(casa, agora);
  const andamento = Boolean(casa.etapaEmAndamento && casa.fim && Date.parse(casa.fim) > agora);
  const lista = etapasCasa(tamanho);
  const proxima = lista[atual.etapa];
  const inicioVista = Math.max(0, Math.min(atual.etapa - 1, lista.length - 4));
  const vistas = lista.slice(inicioVista, inicioVista + 4);
  const restantes = andamento ? Math.max(0, Date.parse(casa.fim!) - agora) : 0;
  const clavesNecessarias = Math.ceil(restantes / 300_000);
  return (
    <aside aria-label="Construção da casa" className="fixed top-0 right-0 bottom-0 z-30 w-[min(290px,62vw)] bg-[#16100d]/95 border-l border-white/15 shadow-2xl flex flex-col text-white select-none" style={{ padding: 'max(8px, env(safe-area-inset-top)) 10px max(8px, env(safe-area-inset-bottom)) 10px' }}>
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/15">
        <div><p className="font-black text-sm"><Icone n="casa" /> Casa · Lote #{loteIdx + 1}</p><p className="text-[10px] text-white/70">Tamanho {tamanho}/4 · Etapa {atual.etapa}/{lista.length}</p></div>
        <button type="button" onClick={onConcluir} className="px-3 h-8 rounded-lg bg-emerald-500 text-emerald-950 font-black text-xs">Fechar</button>
      </div>
      <div className="overflow-y-auto overscroll-contain flex-1 py-2 space-y-2" style={{ touchAction: 'pan-y' }}>
        <div className="grid grid-cols-4 gap-1">{RECURSOS_LISTA.map(r => <div key={r.id} className="rounded-lg bg-white/10 p-1 text-center text-[10px]" title={r.nome}><Icone n={r.icone} /> {recursos[r.id] || 0}</div>)}</div>
        <div className="rounded-lg bg-amber-500/15 border border-amber-400/30 p-2 text-xs font-bold"><Icone n="chave" /> Claves douradas: {claves.toLocaleString('pt-BR')}</div>
        {vistas.map((etapa, j) => { const i = inicioVista + j; return <div key={etapa.nome} className={`rounded-xl border p-2 ${i < atual.etapa ? 'border-emerald-500/50 bg-emerald-900/20' : i === atual.etapa ? 'border-amber-400/60 bg-amber-900/20' : 'border-white/10 bg-white/5'}`}>
          <div className="flex justify-between text-xs font-bold"><span><Icone n={i < atual.etapa ? 'ok' : i === atual.etapa && andamento ? 'ampulheta' : 'martelo'} /> {i + 1}. {etapa.nome}</span><span>{etapa.minutos} min</span></div>
          <div className="flex flex-wrap gap-1 mt-1">{(Object.entries(etapa.custo) as [RecursoId, number][]).map(([rid, qtd]) => <span key={rid} className={`text-[10px] px-1 rounded ${(recursos[rid] || 0) >= qtd ? 'bg-white/10' : 'bg-rose-900/60 text-rose-200'}`}><Icone n={RECURSOS_MAPA[rid].icone} /> {qtd}</span>)}</div>
        </div>; })}
        {andamento && <div className="space-y-1"><div className="h-2 rounded-full bg-white/15 overflow-hidden"><div className="h-full bg-amber-400" style={{ width: `${Math.round(progressoCasa(casa, agora) * 100)}%` }} /></div><p className="text-xs text-amber-200">Faltam {Math.ceil(restantes / 60_000)} min</p><button type="button" disabled={ocupado || statusSalvo === 'salvando' || claves < clavesNecessarias} onClick={onAcelerar} className="w-full h-9 rounded-lg bg-amber-400 text-amber-950 font-black text-xs disabled:opacity-40">Acelerar com {clavesNecessarias} <Icone n="chave" /></button></div>}
        {!andamento && proxima && <button type="button" data-tutorial="iniciar_etapa" disabled={ocupado || statusSalvo === 'salvando' || !temRecursos(recursos, proxima.custo)} onClick={onIniciar} className="w-full h-10 rounded-lg bg-emerald-500 text-emerald-950 font-black text-xs disabled:opacity-40">Iniciar {proxima.nome}</button>}
        {atual.etapa >= 4 && atual.etapa >= lista.length && <p className="text-emerald-300 text-xs font-bold">{tamanho < 4 ? 'Casa pronta! Expanda o lote para ampliar a casa.' : 'Casa completa com todos os andares!'}</p>}
        <div className="border-t border-white/15 pt-2"><p className="font-bold text-xs mb-1"><Icone n="paleta" /> Cor da casa</p><div className="grid grid-cols-5 gap-1">{CORES_CASA.map(cor => <button type="button" key={cor.nome} title={cor.nome} aria-label={`Cor ${cor.nome}`} disabled={ocupado || statusSalvo === 'salvando'} onClick={() => onCor(cor.parede)} className={`h-8 rounded border-2 ${casa.cor === cor.parede ? 'border-white' : 'border-black/40'}`} style={{ background: cor.parede }} />)}</div></div>
        <p className={`text-[10px] ${statusSalvo === 'erro' ? 'text-rose-300' : 'text-white/55'}`}>{statusSalvo === 'salvando' ? 'Salvando no servidor...' : statusSalvo === 'erro' ? 'Erro ao salvar. Tente de novo.' : 'Estado salvo para todos.'}</p>
      </div>
    </aside>
  );
}
