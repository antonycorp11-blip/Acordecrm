import { useEffect, useRef, useState, type RefObject } from 'react';
import { Icone } from './Icone';
import { abrirBauArena, buscarArena, duelarArena, registrarPerfilArena, type DadosArena, type FotoArena, type JogadorArena, type ResultadoArena } from './arena';
import { LutaColiseu, type EstadoHudColiseu } from './LutaColiseu';
import { desenharArmaNaMao, desenharBoneco } from './desenho';
import type { ClasseId } from './classes';
import type { ItemRanking } from './ranking';
import { MONTARIAS, type MontariaId } from './montarias';

function Retrato({ jogador }: { jogador: JogadorArena }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d'); if (!c) return;
    c.fillStyle = '#3c3148'; c.fillRect(0, 0, 72, 88);
    c.fillStyle = '#756581'; c.fillRect(5, 70, 62, 6);
    desenharBoneco(c, { ...jogador.visual, armadura: jogador.armaduras }, 36, 65, 0, 0, 2.4);
    desenharArmaNaMao(c, jogador.classe as ClasseId, jogador.arma, 36, 65, 0, 0, false, 2.4);
  }, [jogador]);
  return <canvas ref={ref} width={72} height={88} className="w-16 h-20 shrink-0 rounded-lg border border-amber-300/30" style={{ imageRendering: 'pixelated' }} />;
}
export function ModalArena({ ranking, meuId, perfil, canvas, joy, botoes, teclas, onEstadoLuta, onIniciarLuta, onFimLuta, onMoedas, onMontaria, onRanking, onFechar }: {
  ranking: ItemRanking[]; meuId: string; perfil: FotoArena;
  canvas: RefObject<HTMLCanvasElement | null>;
  joy: RefObject<{ dx: number; dy: number }>;
  botoes: RefObject<{ atacar: boolean; skill1: boolean; skill2: boolean; dash: boolean }>;
  teclas: RefObject<Record<string, boolean>>;
  onEstadoLuta: (estado: EstadoHudColiseu) => void;
  onIniciarLuta: () => void; onFimLuta: () => void;
  onMoedas: (qtd: number) => void; onMontaria: (id: MontariaId) => void;
  onRanking: () => void; onFechar: () => void;
}) {
  const [dados, setDados] = useState<DadosArena | null>(null);
  const [alvo, setAlvo] = useState<JogadorArena | null>(null);
  const [resultado, setResultado] = useState<ResultadoArena | null>(null);
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const recarregar = async () => { const d = await buscarArena(ranking, meuId); setDados(d); };
  useEffect(() => { let ativo = true; void registrarPerfilArena(perfil, meuId).then(() => buscarArena(ranking, meuId)).then(d => { if (ativo) { setDados(d); d.montarias.forEach(onMontaria); } }); return () => { ativo = false; }; }, []);
  const eu = dados?.jogadores.find(j => j.id === dados.meuId) || { id: meuId, nome: 'Você', ...perfil, pontos: 0 };
  const terminar = async (venceu: boolean) => {
    if (!alvo || !dados) return;
    const sombra = alvo, estado = dados;
    onFimLuta();
    setAlvo(null);
    setOcupado(true);
    try { const r = await duelarArena(sombra, venceu, eu, estado.local); setResultado(r); await recarregar(); }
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
  return <><div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2" style={{ display: alvo ? 'none' : undefined }} onClick={onFechar}>
    <div className="w-full max-w-4xl max-h-[94vh] overflow-y-auto rounded-2xl border-2 border-amber-600 bg-[#211c29] text-white p-3" onClick={e => e.stopPropagation()} style={{ touchAction: 'pan-y' }}>
      <div className="flex justify-between items-center gap-2"><h2 className="font-black text-lg"><Icone n="trofeu" /> Coliseu dos Compassos</h2><button className="px-3 py-1 bg-white/10 rounded-lg" onClick={onFechar}>Fechar</button></div>
      <p className="text-xs text-amber-100 mt-1">Mestre do Compasso: no 4/4, o pulso marca quatro tempos. Ataque no momento certo e use suas duas técnicas para vencer a sombra.</p>
      <div className="flex items-center justify-between gap-2 mt-2 p-2 rounded-xl border border-amber-500/50 bg-amber-900/20"><b className="text-lg text-amber-200">Desafios hoje: {dados?.desafiosHoje ?? 0}/5</b><button onClick={onRanking} className="px-3 py-2 rounded-lg bg-white/10 text-xs font-bold"><Icone n="trofeu" /> Ranking semanal</button></div>
      <p className="text-[11px] text-amber-100 mt-1">Vitória vale 15 a 30 pontos conforme o poder da sombra. Derrota vale 0. A semana vai de segunda a domingo.</p>
      {dados?.local && <p className="text-[11px] text-amber-200 mt-1">Progresso salvo neste aparelho até a tabela do Coliseu estar disponível.</p>}
      {dados?.premio && <div className="mt-2 p-2 rounded-xl bg-amber-900/40 border border-amber-400/50 flex items-center justify-between gap-2 text-xs"><span><Icone n="bau" /> Campeão da semana anterior: Baú da Arena {dados.premio.aberto ? 'aberto' : 'pronto para abrir'}.</span><button disabled={dados.premio.aberto || ocupado} onClick={abrirBau} className="px-3 py-2 bg-amber-400 text-black rounded-lg font-black disabled:opacity-40">Abrir baú</button></div>}
      {resultado && <p className="mt-2 p-2 rounded-xl bg-white/10 text-sm font-black">{resultado.venceu ? `Vitória! +${resultado.pontos} pontos de arena.` : 'A sombra venceu esta rodada. Respire, conte o pulso e tente de novo.'}</p>}
      {aviso && <p className="mt-2 text-xs text-amber-200">{aviso}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 max-h-[47vh] overflow-y-auto">
        {dados?.jogadores.filter(j => j.id !== dados.meuId).map(j => <div key={j.id} className="flex gap-2 rounded-xl border border-amber-300/25 bg-[#342b3d] p-2">
          <Retrato jogador={j} />
          <div className="min-w-0 flex-1"><b className="block truncate text-sm">{j.nome}</b><p className="text-[11px] text-amber-100">Nível {j.nivel} · {j.classe} · poder {j.poder.toLocaleString('pt-BR')}</p><p className="text-[11px]">{j.pontos} pontos nesta semana</p><button disabled={ocupado || (dados?.desafiosHoje || 0) >= 5} onClick={() => { setResultado(null); setAviso(''); onIniciarLuta(); setAlvo(j); }} className="mt-2 px-3 py-1.5 rounded-lg bg-amber-400 text-[#211c29] text-xs font-black disabled:opacity-40">Desafiar</button></div>
        </div>)}
      </div>
      {dados && dados.jogadores.length <= 1 && <p className="text-sm mt-3">Outros músicos aparecerão aqui quando entrarem no jogo.</p>}
    </div>
  </div>
    {alvo && <LutaColiseu eu={eu} sombra={alvo} canvas={canvas} joy={joy} botoes={botoes} teclas={teclas} onEstado={onEstadoLuta} onTerminar={terminar} />}
  </>;
}
