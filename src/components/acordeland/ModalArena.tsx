import { useEffect, useState } from 'react';
import { Icone } from './Icone';
import { abrirBauArena, buscarArena, duelarArena, registrarPerfilArena, type DadosArena, type EstiloArena, type JogadorArena, type ResultadoArena } from './arena';
import type { ItemRanking } from './ranking';
import { MONTARIAS, type MontariaId } from './montarias';

const ESTILOS: { id: EstiloArena; nome: string; explicacao: string }[] = [
  { id: 'pulso', nome: 'Pulso', explicacao: 'Batida regular que sustenta o compasso.' },
  { id: 'sincopa', nome: 'Síncope', explicacao: 'Acento deslocado para a parte fraca.' },
  { id: 'contratempo', nome: 'Contratempo', explicacao: 'Nota entre os tempos fortes.' },
];
export function ModalArena({ ranking, meuId, perfil, onMoedas, onMontaria, onRanking, onFechar }: {
  ranking: ItemRanking[];
  meuId: string;
  perfil: Pick<JogadorArena, 'classe' | 'arma' | 'armaduras'>;
  onMoedas: (qtd: number) => void;
  onMontaria: (id: MontariaId) => void;
  onRanking: () => void;
  onFechar: () => void;
}) {
  const [dados, setDados] = useState<DadosArena | null>(null);
  const [alvoId, setAlvoId] = useState('');
  const [jogadas, setJogadas] = useState<EstiloArena[]>(['pulso', 'sincopa', 'contratempo']);
  const [resultado, setResultado] = useState<ResultadoArena | null>(null);
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const domingo = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cuiaba', weekday: 'short' }).format(new Date()) === 'Sun';
  const recarregar = async () => { const d = await buscarArena(ranking, meuId); setDados(d); setAlvoId(atual => atual || d.jogadores.find(j => j.id !== d.meuId && !d.duelosHoje.includes(j.id))?.id || ''); };
  useEffect(() => { let ativo = true; void registrarPerfilArena(perfil, meuId).then(() => buscarArena(ranking, meuId)).then(d => { if (ativo) { setDados(d); d.montarias.forEach(onMontaria); setAlvoId(d.jogadores.find(j => j.id !== d.meuId && !d.duelosHoje.includes(j.id))?.id || ''); } }); return () => { ativo = false; }; }, []); // perfil no momento de abrir
  const alvo = dados?.jogadores.find(j => j.id === alvoId);
  const eu = dados?.jogadores.find(j => j.id === dados.meuId) || { id: dados?.meuId || meuId, nome: 'Você', nivel: 1, poder: ranking.find(r => String(r.id) === meuId)?.poder || 100, ...perfil, pontos: 0 };
  const desafiar = async () => {
    if (!alvo || !dados || ocupado) return;
    setOcupado(true); setAviso('');
    try { const r = await duelarArena(alvo, jogadas, eu, dados.local); setResultado(r); await recarregar(); }
    catch (e) { setAviso(e instanceof Error ? e.message : 'Duelo indisponível'); }
    finally { setOcupado(false); }
  };
  const abrirBau = async () => {
    if (!dados?.premio || ocupado) return;
    setOcupado(true); setAviso('');
    try {
      const r = await abrirBauArena(dados.premio, dados.meuId, dados.local);
      if (r.montaria && r.montaria in MONTARIAS) onMontaria(r.montaria);
      if (r.moedas) onMoedas(r.moedas);
      setAviso(r.mensagem); await recarregar();
    } catch (e) { setAviso(e instanceof Error ? e.message : 'Baú indisponível'); }
    finally { setOcupado(false); }
  };
  return <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2" onClick={onFechar}>
    <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border-2 border-violet-400 bg-[#20152c] text-white p-3" onClick={e => e.stopPropagation()} style={{ touchAction: 'pan-y' }}>
      <div className="flex justify-between items-center gap-2"><h2 className="font-black text-base"><Icone n="trofeu" /> Arena do Contratempo</h2><button className="px-3 py-1 bg-white/10 rounded-lg" onClick={onFechar}>Fechar</button></div>
      <p className="text-xs text-violet-100 mt-1">A sombra copia classe, nível, poder e equipamento de um músico real. Pulso vence Síncope; Síncope vence Contratempo; Contratempo vence Pulso. Cada vitória vale 25 pontos, de segunda a sábado. O líder abre o baú no domingo.</p>
      {dados?.local && <p className="text-[11px] text-amber-200 mt-1">Progresso salvo neste aparelho até a tabela da Arena estar disponível.</p>}
      {dados?.premio && <div className="mt-2 p-2 rounded-xl bg-amber-900/40 border border-amber-400/50 flex items-center justify-between gap-2 text-xs"><span><Icone n="bau" /> Líder da semana: Baú da Arena {dados.premio.aberto ? 'aberto' : 'pronto para abrir'}.</span><button disabled={dados.premio.aberto || ocupado} onClick={abrirBau} className="px-3 py-2 bg-amber-400 text-black rounded-lg font-black disabled:opacity-40">Abrir baú</button></div>}
      <div className="grid grid-cols-2 gap-3 mt-3">
        <div><h3 className="font-bold text-xs mb-1">Escolha uma sombra</h3><div className="max-h-32 overflow-y-auto space-y-1">{dados?.jogadores.filter(j => j.id !== dados.meuId).map(j => <button key={j.id} disabled={dados.duelosHoje.includes(j.id)} onClick={() => { setAlvoId(j.id); setResultado(null); }} className={`w-full text-left rounded-lg p-1.5 text-xs border ${alvoId === j.id ? 'border-violet-300 bg-violet-800/60' : 'border-white/10 bg-white/5'} disabled:opacity-40`}>{j.nome} · nível {j.nivel} · poder {j.poder.toLocaleString('pt-BR')} {dados.duelosHoje.includes(j.id) ? '· enfrentada hoje' : ''}</button>)}</div></div>
        <div className="text-xs bg-black/20 rounded-xl p-2"><p className="font-black text-violet-200">Sombra selecionada</p>{alvo ? <><p>{alvo.nome} · {alvo.classe} · nível {alvo.nivel}</p><p>Poder {alvo.poder.toLocaleString('pt-BR')} · arma {alvo.arma || 'inicial'}</p><p>Armaduras: {Object.values(alvo.armaduras).filter(Boolean).join(', ') || 'nenhuma'}</p></> : <p>Escolha outro músico no ranking.</p>}</div>
      </div>
      <h3 className="text-xs font-bold mt-3">Escolha três ataques, um por tempo</h3>
      <div className="grid grid-cols-3 gap-1.5 mt-1">{jogadas.map((j, i) => <div key={i}><label className="text-[10px] text-violet-200">Tempo {i + 1}</label><select value={j} onChange={e => setJogadas(a => a.map((v, k) => k === i ? e.target.value as EstiloArena : v))} className="w-full bg-[#3b2650] text-white rounded-lg p-2 text-xs border border-white/20">{ESTILOS.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}</select></div>)}</div>
      <p className="text-[10px] text-violet-200 mt-1">{ESTILOS.map(s => s.explicacao).join(' ')}</p>
      <div className="flex gap-2 mt-3"><button disabled={!alvo || ocupado || domingo} onClick={desafiar} className="px-4 py-2 rounded-xl bg-violet-400 text-[#20152c] font-black text-xs disabled:opacity-40">{domingo ? 'Duelos voltam na segunda' : 'Desafiar sombra'}</button><button onClick={onRanking} className="px-3 py-2 rounded-xl bg-white/10 font-bold text-xs"><Icone n="trofeu" /> Ranking da Arena</button></div>
      {resultado && <div className="mt-2 p-2 rounded-xl bg-white/10 text-xs"><p className="font-black">{resultado.venceu ? `Vitória! +${resultado.pontos} pontos de Arena.` : 'A sombra venceu. Estude o compasso e tente outra sombra amanhã.'}</p>{resultado.turnos.map((t, i) => <p key={i}>Tempo {i + 1}: {t.seu} contra {t.sombra} · {t.dano} de dano</p>)}</div>}
      {aviso && <p className="mt-2 text-xs text-amber-200">{aviso}</p>}
    </div>
  </div>;
}
