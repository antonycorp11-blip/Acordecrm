import { useEffect, useRef, useState } from 'react';
import { desenharBoneco, type Visual } from './desenho';
import {
  ARMADURAS, CHANCES_SINTESE, CUSTOS_SINTESE, CUSTO_FORJAR_ESPECIAIS, CUSTO_FORJAR_ESPECIAL_MOEDAS,
  CUSTO_FORJAR_FRAGMENTOS, CUSTO_FORJAR_MOEDAS, bonusConjunto, custoAprimoramento, defesaArmadura, defesaTotal,
  equiparArmadura, forjarArmaduraAleatoria, nivelArmadura, obterArmaduraPorId, removerArmadura,
  sintetizarArmaduras, aprimorarArmadura, custoPecaBoss, lerFragmentosBoss, sintetizarPecaBoss,
  type Armadura, type ArmadurasEquipadas, type PecaArmadura, type RaridadeArmadura,
} from './armaduras';
import { BOSSES_LISTA } from './boss';
import { ITENS_RAID_MAPA, type InventarioRaid } from './classes';

import { Icone } from './Icone';
import { emitirAcaoTutorial } from './tutoriais';
// ARMARIA — tela em estilo de jogo: personagem no pedestal da forja à esquerda e abas à direita
// (Mochila · Forja · Síntese · Catálogo). Toda a lógica vem de armaduras.ts.

type Estado = { ids: string[]; equipadas: ArmadurasEquipadas; coins: number; fragmentos: number; especiais: number; itensRaid: Partial<InventarioRaid>; visual: Visual };
type Aba = 'mochila' | 'forja' | 'bosses' | 'sintese' | 'catalogo';
const VISUAL_PADRAO: Visual = { pele: '#d79b70', cabelo: 1, corCabelo: '#362a29', camisa: '#516272', calca: '#35313b', olhos: 0 };
const SLOTS: PecaArmadura[] = ['capacete', 'peito', 'botas'];
const NOME_SLOT: Record<PecaArmadura, string> = { capacete: 'Capacete', peito: 'Peito', botas: 'Botas' };
const ICONE_SLOT: Record<PecaArmadura, string> = { capacete: 'capacete', peito: 'camisa', botas: 'botas' };
const RARIDADES: RaridadeArmadura[] = ['comum', 'rara', 'epica', 'lendaria', 'suprema'];
const NOME_RAR: Record<RaridadeArmadura, string> = { comum: 'Comum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária', suprema: 'Suprema' };
const RAR: Record<RaridadeArmadura, { a: string; b: string; borda: string; brilho: string }> = {
  comum: { a: '#6b7280', b: '#1f2430', borda: '#9ca3af', brilho: 'rgba(156,163,175,.25)' },
  rara: { a: '#2563eb', b: '#0b1636', borda: '#60a5fa', brilho: 'rgba(96,165,250,.45)' },
  epica: { a: '#9333ea', b: '#1c0a33', borda: '#c084fc', brilho: 'rgba(192,132,252,.55)' },
  lendaria: { a: '#f59e0b', b: '#3a1d02', borda: '#fcd34d', brilho: 'rgba(252,211,77,.75)' },
  suprema: { a: '#0891b2', b: '#071a2c', borda: '#7df9e4', brilho: 'rgba(125,249,228,.9)' },
};

function lerEstado(): Estado {
  try {
    const s = JSON.parse(localStorage.getItem('accordland_v1') || '{}');
    return {
      ids: Array.isArray(s.armadurasDesbloqueadas) ? s.armadurasDesbloqueadas.filter((id: string) => Boolean(obterArmaduraPorId(id))) : [],
      equipadas: s.armadurasEquipadas || {}, coins: Math.max(0, Number(s.coins) || 0),
      fragmentos: Math.max(0, Number(s.fragmentosArmadura) || 0), especiais: Math.max(0, Number(s.fragmentosArmaduraEspeciais) || 0),
      itensRaid: s.itensRaid || {}, visual: s.visual || VISUAL_PADRAO,
    };
  } catch { return { ids: [], equipadas: {}, coins: 0, fragmentos: 0, especiais: 0, itensRaid: {}, visual: VISUAL_PADRAO }; }
}
const fmt = (n: number) => n.toLocaleString('pt-BR');

// Desenho real da peça (personagem padrão vestindo só aquela peça), recortado no pedaço do corpo da peça
function MiniPeca({ armadura, tam = 56, apagada = false }: { armadura: Armadura; tam?: number; apagada?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, c = cv?.getContext('2d'); if (!cv || !c) return;
    c.clearRect(0, 0, cv.width, cv.height);
    const esc = tam / 14;
    // centraliza a parte do corpo: capacete = cabeça, peito = tronco, botas = pés
    const focoY = armadura.peca === 'capacete' ? 4 : armadura.peca === 'peito' ? 14 : 21;
    const pesY = tam / 2 + (23 - focoY) * esc * 0.55;
    desenharBoneco(c, { ...VISUAL_PADRAO, armadura: { [armadura.peca]: armadura.id } }, tam / 2, pesY, 0, 0, esc * 0.55);
  }, [armadura, tam]);
  return <canvas ref={ref} width={tam} height={tam} className="block" style={{ width: tam, height: tam, imageRendering: 'pixelated', filter: apagada ? 'grayscale(1) brightness(.35)' : 'none' }} />;
}

function Bloco({ armadura, nivel, equipada, selecionada, apagada, onClick, tam = 64 }: {
  armadura: Armadura; nivel?: number; equipada?: boolean; selecionada?: boolean; apagada?: boolean; onClick?: () => void; tam?: number;
}) {
  const r = RAR[armadura.raridade];
  return (
    <button type="button" onClick={onClick} title={armadura.nome}
      className={`relative shrink-0 rounded-xl overflow-hidden transition-transform active:scale-95 ${selecionada ? 'scale-[1.06]' : ''} ${armadura.raridade === 'lendaria' && !apagada ? 'arm-lend' : ''} ${armadura.raridade === 'suprema' && !apagada ? 'arm-suprema' : ''}`}
      style={{ width: tam, height: tam, background: `radial-gradient(circle at 50% 35%, ${r.a}, ${r.b} 75%)`, border: `2px solid ${selecionada ? '#fff' : r.borda}`, boxShadow: `0 0 ${selecionada ? 16 : 8}px ${r.brilho}, inset 0 -6px 12px rgba(0,0,0,.45)` }}>
      <div className="absolute inset-0 flex items-center justify-center"><MiniPeca armadura={armadura} tam={tam - 6} apagada={apagada} /></div>
      {apagada && <span className="absolute inset-0 flex items-center justify-center text-lg"><Icone n="cadeado" /></span>}
      {!!nivel && nivel > 0 && <span className="absolute top-0.5 right-0.5 px-1 rounded bg-black/75 text-[10px] font-black text-amber-300 leading-tight">+{nivel}</span>}
      {equipada && <span className="absolute bottom-0.5 left-0.5 w-4 h-4 rounded-full bg-emerald-500 text-[9px] font-black flex items-center justify-center border border-white/70">✓</span>}
    </button>
  );
}

function Pedestal({ visual, equipadas }: { visual: Visual; equipadas: ArmadurasEquipadas }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, c = cv?.getContext('2d'); if (!cv || !c) return;
    let raf = 0;
    const tick = (t: number) => {
      c.clearRect(0, 0, cv.width, cv.height);
      desenharBoneco(c, { ...visual, armadura: equipadas }, cv.width / 2, cv.height - 18, 0, Math.sin(t / 700) * 0.15, 4.2);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visual, equipadas]);
  return <canvas ref={ref} width={120} height={140} style={{ width: 120, height: 140, imageRendering: 'pixelated' }} />;
}

export function ModalArmaria({ onFechar }: { onFechar: () => void }) {
  const [estado, setEstado] = useState(lerEstado);
  const [aba, setAba] = useState<Aba>('mochila');
  const [foco, setFoco] = useState<string | null>(null);
  const [selSintese, setSelSintese] = useState<string[]>([]);
  const [filtro, setFiltro] = useState<RaridadeArmadura | 'todas'>('todas');
  const [mensagem, setMensagem] = useState<{ txt: string; cor: string } | null>(null);
  const [revelada, setRevelada] = useState<Armadura | null>(null);
  const [bossSelecionado, setBossSelecionado] = useState(BOSSES_LISTA[0]?.id || '');
  const [fragmentosBoss, setFragmentosBoss] = useState(lerFragmentosBoss);

  useEffect(() => {
    const atualizar = () => { setEstado(lerEstado()); setFragmentosBoss(lerFragmentosBoss()); };
    window.addEventListener('accordland_equip', atualizar);
    return () => window.removeEventListener('accordland_equip', atualizar);
  }, []);
  const avisar = (txt: string, cor = '#fde68a') => { setMensagem({ txt, cor }); setEstado(lerEstado()); setFragmentosBoss(lerFragmentosBoss()); window.setTimeout(() => setMensagem(null), 3200); };

  const focada = obterArmaduraPorId(foco || undefined);
  const possuida = Boolean(focada && estado.ids.includes(focada.id));
  const equipadaFoco = Boolean(focada && estado.equipadas[focada.peca] === focada.id);
  const atual = focada ? obterArmaduraPorId(estado.equipadas[focada.peca]) : undefined;
  const deltaDef = focada ? defesaArmadura(focada.id) - (atual ? defesaArmadura(atual.id) : 0) : 0;
  const custoUp = focada && possuida ? custoAprimoramento(focada.id) : null;
  const podeUpar = Boolean(custoUp && estado.coins >= custoUp.moedas && estado.fragmentos >= custoUp.fragmentos &&
    estado.especiais >= custoUp.especiais && (!custoUp.item || (estado.itensRaid[custoUp.item] || 0) >= custoUp.quantidade));
  const equipadasIds = Object.values(estado.equipadas).filter(Boolean) as string[];
  const elegiveisSintese = estado.ids.filter(id => !equipadasIds.includes(id) && nivelArmadura(id) === 0);
  const trio = selSintese.map(id => obterArmaduraPorId(id)!).filter(Boolean);
  const rarTrio = trio[0]?.raridade;
  const sinteseOk = trio.length === 3 && rarTrio !== 'lendaria' && rarTrio !== 'suprema' && trio.every(a => a.raridade === rarTrio);
  const custoSint = rarTrio ? CUSTOS_SINTESE[rarTrio] || 0 : 0;
  const podeForjar = estado.fragmentos >= CUSTO_FORJAR_FRAGMENTOS && estado.coins >= CUSTO_FORJAR_MOEDAS;
  const podeForjarEsp = podeForjar && estado.especiais >= CUSTO_FORJAR_ESPECIAIS && estado.coins >= CUSTO_FORJAR_ESPECIAL_MOEDAS;

  const forjar = (esp: boolean) => {
    const r = forjarArmaduraAleatoria(esp) as any;
    if (!r.ok) { avisar(r.motivo || 'Não foi possível forjar.', '#fca5a5'); return; }
    setRevelada(r.armadura);
    emitirAcaoTutorial('forjar_armadura');
    avisar(r.jaTinha ? `Repetida: ${r.armadura.nome} virou fragmentos` : `Nova peça: ${r.armadura.nome}!`, RAR[r.armadura.raridade as RaridadeArmadura].borda);
  };

  const ABAS: { id: Aba; icone: string; nome: string }[] = [
    { id: 'mochila', icone: 'mochila', nome: 'Mochila' }, { id: 'forja', icone: 'martelo', nome: 'Forja' },
    { id: 'bosses', icone: 'coroa', nome: 'Bosses' }, { id: 'sintese', icone: 'brilho', nome: 'Síntese' }, { id: 'catalogo', icone: 'livro', nome: 'Catálogo' },
  ];

  return (
    <div className="fixed inset-0 z-40 text-white select-none" style={{ background: 'radial-gradient(ellipse at 30% 110%, #7c2d12 0%, #2a120a 38%, #0b0705 80%)' }}>
      <style>{`
        @keyframes armBrasa{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(-110vh);opacity:0}}
        @keyframes armLend{0%,100%{box-shadow:0 0 10px rgba(252,211,77,.6)}50%{box-shadow:0 0 22px rgba(252,211,77,1)}}
        .arm-lend{animation:armLend 1.6s ease-in-out infinite}
        @keyframes armSuprema{0%,100%{box-shadow:0 0 12px #7df9e4,inset 0 0 8px #fef9c355}50%{box-shadow:0 0 24px #f9a8d4,inset 0 0 12px #7df9e488}}
        .arm-suprema{animation:armSuprema 1.4s ease-in-out infinite}
        @keyframes armRevela{0%{transform:scale(.3) rotate(-12deg);opacity:0}60%{transform:scale(1.15) rotate(3deg);opacity:1}100%{transform:scale(1)}}
      `}</style>
      {Array.from({ length: 14 }).map((_, i) => (
        <span key={i} className="absolute bottom-0 w-1 h-1 rounded-full bg-orange-400 pointer-events-none"
          style={{ left: `${(i * 37) % 100}%`, animation: `armBrasa ${6 + (i % 5)}s linear ${i * 0.7}s infinite`, boxShadow: '0 0 6px #fb923c' }} />
      ))}

      <div className="relative h-full flex flex-col" style={{ padding: 'max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left))' }}>
        {/* Topo */}
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center gap-2 mr-auto">
            <span className="text-2xl drop-shadow-[0_0_8px_rgba(251,146,60,.8)]"><Icone n="martelo" /></span>
            <div className="leading-none">
              <p className="text-lg font-black tracking-wider" style={{ color: '#fcd34d', textShadow: '0 2px 0 #7c2d12, 0 0 12px rgba(251,146,60,.6)' }}>ARMARIA</p>
              <p className="text-[10px] text-orange-200/80 font-bold">Mestre Bigorna</p>
            </div>
          </div>
          {[{ i: 'moeda', v: fmt(estado.coins), c: '#fde047' }, { i: 'peca', v: String(estado.fragmentos), c: '#7dd3fc' }, { i: 'brilho', v: String(estado.especiais), c: '#f0abfc' }].map(x => (
            <span key={x.i} className="h-8 px-2.5 rounded-full bg-black/55 border border-white/15 flex items-center gap-1 text-xs font-black" style={{ color: x.c }}><Icone n={x.i} /> {x.v}</span>
          ))}
          <button type="button" onClick={onFechar} className="w-9 h-9 rounded-full bg-black/60 border border-white/20 font-black" aria-label="Fechar">✕</button>
        </div>

        <div className="flex-1 min-h-0 flex gap-2.5">
          {/* Pedestal */}
          <div className="w-[36%] max-w-[300px] rounded-2xl border border-orange-400/25 bg-black/35 flex flex-col items-center justify-between py-2 px-2">
            <div className="flex items-center gap-3 flex-1 min-h-0">
              <div className="flex flex-col gap-2">
                {SLOTS.map(s => {
                  const a = obterArmaduraPorId(estado.equipadas[s]);
                  return a
                    ? <Bloco key={s} armadura={a} nivel={nivelArmadura(a.id)} tam={52} selecionada={foco === a.id} onClick={() => { setFoco(a.id); setAba('mochila'); }} />
                    : <div key={s} className="w-[52px] h-[52px] rounded-xl border-2 border-dashed border-white/20 bg-black/40 flex flex-col items-center justify-center text-[9px] text-white/50 font-bold"><Icone n={ICONE_SLOT[s]} tam={16} className="opacity-60" />{NOME_SLOT[s]}</div>;
                })}
              </div>
              <div className="relative flex flex-col items-center">
                <div className="absolute bottom-1 w-24 h-5 rounded-[50%] bg-orange-500/30 blur-md" />
                <Pedestal visual={estado.visual} equipadas={estado.equipadas} />
                <div className="w-28 h-3 rounded-[50%] bg-gradient-to-b from-stone-500 to-stone-800 border border-stone-400/40 -mt-2" />
              </div>
            </div>
            <div className="w-full rounded-xl bg-black/50 border border-white/10 py-1.5 flex items-center justify-center gap-2">
              <span className="text-2xl"><Icone n="escudo" /></span>
              <div className="leading-none"><p className="text-[10px] text-white/60 font-bold">DEFESA</p><p className="text-xl font-black text-sky-300">{defesaTotal(estado.equipadas)}</p></div>
              {bonusConjunto(estado.equipadas) > 0 && <span className="ml-1 px-1.5 py-0.5 rounded-md bg-emerald-600/80 text-[10px] font-black">+{bonusConjunto(estado.equipadas)} conjunto</span>}
            </div>
          </div>

          {/* Abas e conteúdo */}
          <div className="flex-1 min-w-0 flex flex-col rounded-2xl border border-orange-400/25 bg-black/35 overflow-hidden">
            <div className="flex gap-1 p-1.5 bg-black/30">
              {ABAS.map(a => (
                <button key={a.id} type="button" data-tutorial={a.id === 'bosses' ? 'armaria_bosses' : undefined} onClick={() => { setAba(a.id); if (a.id === 'bosses') emitirAcaoTutorial('ver_fragmentos'); }}
                  className={`flex-1 h-10 rounded-xl flex items-center justify-center gap-1.5 text-xs font-black transition ${aba === a.id ? 'text-[#2a120a]' : 'text-orange-100/70 bg-white/5'}`}
                  style={aba === a.id ? { background: 'linear-gradient(180deg,#fde68a,#f59e0b)', boxShadow: '0 3px 0 #92400e' } : undefined}>
                  <Icone n={a.icone} tam={16} /><span className="hidden sm:inline">{a.nome}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2" style={{ touchAction: 'pan-y' }}>
              {aba === 'mochila' && (estado.ids.length === 0
                ? <div className="h-full flex flex-col items-center justify-center text-center text-white/70 gap-1"><span className="text-4xl"><Icone n="mochila" /></span><p className="font-black">Mochila vazia</p><p className="text-xs">Derrote bosses para juntar fragmentos e forje sua primeira peça.</p></div>
                : <div className="flex flex-wrap gap-2">
                  {estado.ids.map(id => { const a = obterArmaduraPorId(id)!; return <Bloco key={id} armadura={a} nivel={nivelArmadura(id)} equipada={equipadasIds.includes(id)} selecionada={foco === id} onClick={() => setFoco(id)} />; })}
                </div>)}

              {aba === 'forja' && (
                <div className="h-full flex flex-col items-center justify-center gap-3">
                  {revelada
                    ? <div style={{ animation: 'armRevela .7s ease-out' }} className="flex flex-col items-center gap-1"><Bloco armadura={revelada} tam={92} /><p className="font-black text-sm" style={{ color: RAR[revelada.raridade].borda }}>{revelada.nome}</p><p className="text-[10px] text-white/60">{NOME_RAR[revelada.raridade]} · {NOME_SLOT[revelada.peca]}</p></div>
                    : <div className="text-6xl drop-shadow-[0_0_18px_rgba(251,146,60,.9)]"><Icone n="martelo" /></div>}
                  <p className="text-xs text-orange-100/80 text-center max-w-xs">A bigorna sorteia uma peça. Pode não ser a que você quer! Peça repetida vira fragmentos.</p>
                  <div className="flex gap-2 flex-wrap justify-center">
                    <button type="button" data-tutorial="forjar_armadura" disabled={!podeForjar} onClick={() => forjar(false)} className="rounded-2xl px-4 py-2.5 font-black text-[#2a120a] disabled:opacity-35" style={{ background: 'linear-gradient(180deg,#fde68a,#f59e0b)', boxShadow: '0 4px 0 #92400e' }}>
                      <Icone n="martelo" /> FORJAR<span className="block text-[10px] font-bold"><Icone n="peca" /> {CUSTO_FORJAR_FRAGMENTOS} · <Icone n="moeda" /> {fmt(CUSTO_FORJAR_MOEDAS)}</span>
                    </button>
                    <button type="button" disabled={!podeForjarEsp} onClick={() => forjar(true)} className="rounded-2xl px-4 py-2.5 font-black disabled:opacity-35" style={{ background: 'linear-gradient(180deg,#e879f9,#7e22ce)', boxShadow: '0 4px 0 #4a044e' }}>
                      <Icone n="brilho" /> FORJA ESPECIAL<span className="block text-[10px] font-bold"><Icone n="peca" /> {CUSTO_FORJAR_FRAGMENTOS} · <Icone n="brilho" /> {CUSTO_FORJAR_ESPECIAIS} · <Icone n="moeda" /> {fmt(CUSTO_FORJAR_ESPECIAL_MOEDAS)}</span>
                    </button>
                  </div>
                </div>
              )}

              {aba === 'bosses' && (
                <div className="flex flex-col gap-2 text-xs">
                  <p className="text-cyan-100/80">Derrote o boss para ganhar fragmentos dele. Escolha cada peça do conjunto para sintetizar.</p>
                  <div className="flex gap-1.5 overflow-x-auto pb-1 shrink-0" style={{ touchAction: 'pan-x' }}>
                    {BOSSES_LISTA.map(b => <button key={b.id} type="button" onClick={() => setBossSelecionado(b.id)}
                      className="shrink-0 rounded-lg border px-2 py-1.5 font-bold"
                      style={{ borderColor: b.id === bossSelecionado ? '#fff' : b.cor, background: b.id === bossSelecionado ? b.corEscura : '#0008' }}>
                      <Icone n={b.icone} tam={13} /> {b.nome}
                    </button>)}
                  </div>
                  {BOSSES_LISTA.filter(b => b.id === bossSelecionado).map(b => {
                    const saldo = fragmentosBoss[b.id] || { comuns: 0, supremos: 0 };
                    const conjuntos = [...new Set(ARMADURAS.filter(a => a.bossId === b.id).map(a => a.conjunto))];
                    return <div key={b.id} className="space-y-2">
                      <div className="rounded-lg border p-2" style={{ borderColor: b.cor, background: '#0008' }}>
                        <p className="font-black" style={{ color: b.corClaro }}>{b.nome} · {b.titulo}</p>
                        <p className="text-[10px] text-white/80">{b.conceitoMusical}</p>
                        <p className="text-[10px] text-cyan-200 font-bold mt-1">Fragmentos: {saldo.comuns} · Supremos: {saldo.supremos}{['aurora_setima', 'mestre_contracanto'].includes(b.id) ? ' · Supremos a partir da Run 5' : ''}</p>
                      </div>
                      {conjuntos.map(conjunto => <div key={conjunto} className="rounded-lg bg-white/5 border border-white/10 p-2">
                        <p className="font-black text-amber-200 mb-1">{conjunto}</p>
                        {ARMADURAS.filter(a => a.bossId === b.id && a.conjunto === conjunto).map(a => {
                          const custo = custoPecaBoss(a), tem = estado.ids.includes(a.id);
                          const pode = !tem && saldo.comuns >= custo.fragmentos && saldo.supremos >= custo.supremos && estado.coins >= custo.moedas;
                          return <div key={a.id} className="flex items-center gap-2 py-1 border-t border-white/10">
                            <Bloco armadura={a} tam={44} apagada={!tem} onClick={() => setFoco(a.id)} />
                            <div className="flex-1 min-w-0"><p className="font-bold truncate" style={{ color: RAR[a.raridade].borda }}>{a.nome} · {NOME_RAR[a.raridade]}</p>
                              <p className="text-[10px] text-white/60">{custo.fragmentos} fragmentos{custo.supremos ? ` + ${custo.supremos} supremos` : ''} · {fmt(custo.moedas)} moedas</p>
                            </div>
                            <button type="button" disabled={!pode} onClick={() => { const r = sintetizarPecaBoss(a.id); avisar(r.motivo, r.ok ? '#86efac' : '#fca5a5'); }}
                              className="rounded-lg bg-cyan-700 px-2 py-1.5 font-black disabled:opacity-35">{tem ? 'FEITA' : 'SINTETIZAR'}</button>
                          </div>;
                        })}
                      </div>)}
                    </div>;
                  })}
                </div>
              )}

              {aba === 'sintese' && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-center gap-2 py-1">
                    {[0, 1, 2].map(i => trio[i]
                      ? <Bloco key={i} armadura={trio[i]} tam={56} onClick={() => setSelSintese(p => p.filter((_, j) => j !== i))} />
                      : <div key={i} className="w-14 h-14 rounded-xl border-2 border-dashed border-violet-300/40 bg-black/40 flex items-center justify-center text-violet-200/60 font-black">{i + 1}</div>)}
                    <span className="text-2xl text-violet-200">→</span>
                    <div className="w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-black border-2" style={{ borderColor: rarTrio ? RAR[RARIDADES[Math.min(3, RARIDADES.indexOf(rarTrio) + 1)]].borda : '#a78bfa55', background: '#1c0a33' }}>?</div>
                  </div>
                  <p className="text-center text-[11px] text-violet-100/80">3 peças da mesma raridade → chance de 1 peça acima {rarTrio && CHANCES_SINTESE[rarTrio] ? `(${Math.round((CHANCES_SINTESE[rarTrio] || 0) * 100)}%)` : ''}. Se falhar, 1 peça volta.</p>
                  <button type="button" disabled={!sinteseOk || estado.coins < custoSint}
                    onClick={() => { const r = sintetizarArmaduras(selSintese.map(id => estado.ids.indexOf(id))) as any; setSelSintese([]);
                      if (!r.ok) avisar(r.motivo, '#fca5a5'); else if (r.sucesso) { setRevelada(r.armadura); avisar(`Síntese! Nova peça: ${r.armadura.nome}`, RAR[r.armadura.raridade as RaridadeArmadura].borda); } else avisar(`Falhou... ${r.devolvida.nome} voltou.`, '#fca5a5'); }}
                    className="self-center rounded-2xl px-6 py-2 font-black disabled:opacity-35" style={{ background: 'linear-gradient(180deg,#c4b5fd,#7c3aed)', boxShadow: '0 4px 0 #3b0764' }}>
                    <Icone n="brilho" /> SINTETIZAR {custoSint ? `· ${fmt(custoSint)}` : ''}
                  </button>
                  <div className="flex flex-wrap gap-2 justify-center pt-1">
                    {elegiveisSintese.length === 0 && <p className="text-xs text-white/60">Sem peças livres (não equipadas e +0) para sintetizar.</p>}
                    {elegiveisSintese.map(id => { const a = obterArmaduraPorId(id)!; return (
                      <Bloco key={id} armadura={a} tam={56} selecionada={selSintese.includes(id)}
                        onClick={() => setSelSintese(p => p.includes(id) ? p.filter(v => v !== id) : p.length < 3 ? [...p, id] : p)} />); })}
                  </div>
                </div>
              )}

              {aba === 'catalogo' && (
                <div className="flex flex-col gap-2">
                  <div className="flex gap-1 flex-wrap">
                    {(['todas', ...RARIDADES] as const).map(r => (
                      <button key={r} type="button" onClick={() => setFiltro(r)} className="h-7 px-2.5 rounded-full text-[11px] font-black border"
                        style={filtro === r ? { background: r === 'todas' ? '#f59e0b' : RAR[r].a, borderColor: '#fff' } : { background: 'rgba(255,255,255,.05)', borderColor: r === 'todas' ? '#ffffff33' : RAR[r].borda + '88' }}>
                        {r === 'todas' ? 'Todas' : NOME_RAR[r]}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(filtro === 'todas' ? ARMADURAS : ARMADURAS.filter(a => a.raridade === filtro)).map(a => (
                      <Bloco key={a.id} armadura={a} apagada={!estado.ids.includes(a.id)} selecionada={foco === a.id} onClick={() => setFoco(a.id)} />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Cartão da peça selecionada */}
            {focada && aba !== 'forja' && aba !== 'sintese' && (
              <div className="border-t border-orange-400/25 bg-black/55 p-2 flex items-center gap-2.5">
                <Bloco armadura={focada} nivel={possuida ? nivelArmadura(focada.id) : 0} tam={56} apagada={!possuida} />
                <div className="flex-1 min-w-0 leading-tight">
                  <p className="font-black text-sm truncate" style={{ color: RAR[focada.raridade].borda }}>{focada.nome}{possuida && nivelArmadura(focada.id) > 0 ? ` +${nivelArmadura(focada.id)}` : ''}</p>
                  <p className="text-[10px] text-white/60">{NOME_RAR[focada.raridade]} · {NOME_SLOT[focada.peca]} · {focada.conjunto}</p>
                  <p className="text-[10px] text-amber-100/80 leading-snug mt-0.5 line-clamp-2">{focada.descricao}</p>
                  <p className="text-xs font-black text-sky-300 mt-0.5"><Icone n="escudo" /> {defesaArmadura(focada.id)} {!equipadaFoco && deltaDef !== 0 && <span className={deltaDef > 0 ? 'text-emerald-400' : 'text-rose-400'}>({deltaDef > 0 ? '+' : ''}{deltaDef})</span>}</p>
                  {!possuida && <p className="text-[10px] text-white/50">Ainda não forjada (ou ganhe na História Musical!)</p>}
                </div>
                {possuida && (
                  <div className="flex gap-1.5 shrink-0">
                    <button type="button" data-tutorial="equipar_armadura" onClick={() => { if (equipadaFoco) removerArmadura(focada.peca); else { equiparArmadura(focada.id); emitirAcaoTutorial('equipar_armadura'); } avisar(equipadaFoco ? 'Peça removida' : 'Peça equipada!', '#86efac'); }}
                      className="rounded-xl px-3 py-2 text-xs font-black text-[#052e16]" style={{ background: equipadaFoco ? 'linear-gradient(180deg,#e5e7eb,#9ca3af)' : 'linear-gradient(180deg,#86efac,#16a34a)', boxShadow: '0 3px 0 #14532d' }}>
                      {equipadaFoco ? 'REMOVER' : 'EQUIPAR'}
                    </button>
                    {custoUp ? (
                      <button type="button" data-tutorial="aprimorar_armadura" disabled={!podeUpar} onClick={() => { const r = aprimorarArmadura(focada.id); avisar(r.motivo, r.sucesso ? '#fde68a' : '#fca5a5'); if (r.sucesso) emitirAcaoTutorial('aprimorar_armadura'); }}
                        className="rounded-xl px-3 py-1 text-xs font-black text-[#2a120a] disabled:opacity-40 leading-tight" style={{ background: 'linear-gradient(180deg,#fde68a,#f59e0b)', boxShadow: '0 3px 0 #92400e' }}>
                        ↑ +{nivelArmadura(focada.id) + 1} · {Math.round(custoUp.chance * 100)}%
                        <span className="block text-[9px] font-bold"><Icone n="moeda" /> {fmt(custoUp.moedas)} · <Icone n="peca" /> {custoUp.fragmentos}{custoUp.especiais ? ` · ${custoUp.especiais}` : ''}{custoUp.item ? ` · ${custoUp.quantidade} ${ITENS_RAID_MAPA[custoUp.item].nome}` : ''}</span>
                      </button>
                    ) : <span className="self-center text-[10px] font-black text-amber-300">MÁX +10</span>}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {mensagem && (
          <div className="absolute left-1/2 -translate-x-1/2 bottom-4 px-4 py-2 rounded-full bg-black/85 border border-white/20 text-sm font-black" style={{ color: mensagem.cor }}>{mensagem.txt}</div>
        )}
      </div>
    </div>
  );
}
