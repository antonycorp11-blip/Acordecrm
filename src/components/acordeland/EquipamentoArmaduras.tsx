import { useEffect, useRef, useState } from 'react';
import { desenharBoneco, type Visual } from './desenho';
import {
  ARMADURAS, CHANCES_SINTESE, COR_RARIDADE, CUSTOS_SINTESE, bonusConjunto, custoAprimoramento,
  defesaArmadura, defesaTotal, equiparArmadura, nivelArmadura, obterArmaduraPorId, removerArmadura,
  sintetizarArmaduras, aprimorarArmadura, type Armadura, type ArmadurasEquipadas,
  type PecaArmadura, type RaridadeArmadura,
} from './armaduras';
import { ITENS_RAID_MAPA, type InventarioRaid } from './classes';

import { Icone } from './Icone';
type Estado = { ids: string[]; equipadas: ArmadurasEquipadas; coins: number; fragmentos: number; especiais: number; itensRaid: Partial<InventarioRaid>; visual: Visual };
const VISUAL_PADRAO: Visual = { pele: '#d79b70', cabelo: 1, corCabelo: '#362a29', camisa: '#516272', calca: '#35313b', olhos: 0 };
const SLOTS: PecaArmadura[] = ['capacete', 'peito', 'botas'];
const NOMES_SLOT: Record<PecaArmadura, string> = { capacete: 'Capacete', peito: 'Peito', botas: 'Botas' };
const RARIDADES: RaridadeArmadura[] = ['comum', 'rara', 'epica', 'lendaria'];
function lerEstado(): Estado {
  try {
    const s = JSON.parse(localStorage.getItem('accordland_v1') || '{}') as {
      armadurasDesbloqueadas?: string[]; armadurasEquipadas?: ArmadurasEquipadas; coins?: number;
      fragmentosArmadura?: number; fragmentosArmaduraEspeciais?: number; itensRaid?: Partial<InventarioRaid>; visual?: Visual;
    };
    return { ids: Array.isArray(s.armadurasDesbloqueadas) ? s.armadurasDesbloqueadas.filter(id => Boolean(obterArmaduraPorId(id))) : [],
      equipadas: s.armadurasEquipadas || {}, coins: Math.max(0, Number(s.coins) || 0),
      fragmentos: Math.max(0, Number(s.fragmentosArmadura) || 0), especiais: Math.max(0, Number(s.fragmentosArmaduraEspeciais) || 0),
      itensRaid: s.itensRaid || {}, visual: s.visual || VISUAL_PADRAO };
  } catch { return { ids: [], equipadas: {}, coins: 0, fragmentos: 0, especiais: 0, itensRaid: {}, visual: VISUAL_PADRAO }; }
}

function Miniatura({ armadura, visual, grande = false }: { armadura: Armadura; visual: Visual; grande?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    c.fillStyle = '#171522'; c.fillRect(0, 0, grande ? 90 : 54, grande ? 106 : 66);
    const v = { ...visual, costas: undefined, armadura: { [armadura.peca]: armadura.id } };
    desenharBoneco(c, v, grande ? 45 : 27, grande ? 77 : 48, 0, 0, grande ? 2.7 : 1.75);
  }, [armadura, visual, grande]);
  return <canvas ref={ref} width={grande ? 90 : 54} height={grande ? 106 : 66}
    className={grande ? 'w-[90px] h-[106px] shrink-0 rounded-lg' : 'w-[54px] h-[66px] shrink-0 rounded-lg'}
    style={{ imageRendering: 'pixelated', border: `2px solid ${COR_RARIDADE[armadura.raridade]}` }}
    aria-label={`Visual da peça ${armadura.nome}`} />;
}

function Preview({ visual, equipadas, titulo }: { visual: Visual; equipadas: ArmadurasEquipadas; titulo: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d'); if (!c) return;
    c.fillStyle = '#171522'; c.fillRect(0, 0, 105, 128);
    c.fillStyle = '#2d283b'; c.fillRect(12, 108, 81, 4);
    desenharBoneco(c, { ...visual, armadura: equipadas }, 52, 92, 0, 0, 3.1);
  }, [visual, equipadas]);
  return <div className="flex flex-col items-center gap-1 min-w-[105px]"><span className="text-[11px] font-black text-white/80">{titulo}</span>
    <canvas ref={ref} width={105} height={128} className="rounded-xl border border-white/20" style={{ imageRendering: 'pixelated' }} />
    <span className="text-[10px] font-bold text-sky-200">Defesa {defesaTotal(equipadas)}</span></div>;
}

export function EquipamentoArmaduras() {
  const [estado, setEstado] = useState(lerEstado);
  const [foco, setFoco] = useState<string | null>(null);
  const [selecao, setSelecao] = useState<string[]>([]);
  const [filtro, setFiltro] = useState<RaridadeArmadura | 'todas'>('todas');
  const [aviso, setAviso] = useState('');
  useEffect(() => {
    const atualizar = () => setEstado(lerEstado());
    window.addEventListener('accordland_equip', atualizar);
    return () => window.removeEventListener('accordland_equip', atualizar);
  }, []);
  const focada = obterArmaduraPorId(foco || undefined);
  const possuida = Boolean(focada && estado.ids.includes(focada.id));
  const equipada = Boolean(focada && estado.equipadas[focada.peca] === focada.id);
  const comparacao: ArmadurasEquipadas = focada ? { ...estado.equipadas, [focada.peca]: focada.id } : estado.equipadas;
  const trio = selecao.map(id => obterArmaduraPorId(id));
  const raridade = trio[0]?.raridade;
  const valido = trio.length === 3 && raridade !== 'lendaria' && trio.every(a => a?.raridade === raridade && nivelArmadura(a.id) === 0 && !Object.values(estado.equipadas).includes(a.id));
  const custoSintese = raridade ? CUSTOS_SINTESE[raridade] || 0 : 0;
  const custoUp = foco ? custoAprimoramento(foco) : null;
  const podeUpar = Boolean(custoUp && possuida && estado.coins >= custoUp.moedas && estado.fragmentos >= custoUp.fragmentos &&
    estado.especiais >= custoUp.especiais && (!custoUp.item || (estado.itensRaid[custoUp.item] || 0) >= custoUp.quantidade));
  const resultado = (mensagem: string) => { setAviso(mensagem); setEstado(lerEstado()); };
  const itens = filtro === 'todas' ? ARMADURAS : ARMADURAS.filter(a => a.raridade === filtro);

  return <div className="space-y-3 text-white">
    <div className="grid grid-cols-2 sm:flex gap-1.5 text-[11px] font-black">
      <span className="rounded-lg bg-amber-400/15 border border-amber-400/30 px-2 py-1"><Icone n="moeda" /> {estado.coins.toLocaleString('pt-BR')}</span>
      <span className="rounded-lg bg-sky-400/15 border border-sky-400/30 px-2 py-1"><Icone n="peca" /> {estado.fragmentos} fragmentos</span>
      <span className="rounded-lg bg-fuchsia-400/15 border border-fuchsia-400/30 px-2 py-1"><Icone n="brilho" /> {estado.especiais} especiais</span>
      <span className="rounded-lg bg-emerald-400/15 border border-emerald-400/30 px-2 py-1"><Icone n="escudo" /> {defesaTotal(estado.equipadas)} defesa {bonusConjunto(estado.equipadas) > 0 && `(+${bonusConjunto(estado.equipadas)} conjunto)`}</span>
    </div>
    <div className="flex flex-wrap justify-center gap-2 rounded-xl bg-white/5 border border-white/10 p-2">
      <Preview visual={estado.visual} equipadas={estado.equipadas} titulo="Seu visual" />
      {focada && <Preview visual={estado.visual} equipadas={comparacao} titulo="Com a peça" />}
      {focada && <div className="flex-1 min-w-[170px] text-xs space-y-1.5">
        <p className="font-black text-sm" style={{ color: COR_RARIDADE[focada.raridade] }}>{focada.nome} {possuida ? `+${nivelArmadura(focada.id)}` : ''}</p>
        <p>{focada.conjunto} · {NOMES_SLOT[focada.peca]} · {focada.raridade}</p>
        <p><Icone n="escudo" /> {defesaArmadura(focada.id)} defesa {possuida ? '' : '· Ainda não forjada'}</p>
        {possuida && <button type="button" onClick={() => { if (equipada) removerArmadura(focada.peca); else equiparArmadura(focada.id); resultado(equipada ? 'Peça removida.' : 'Peça equipada.'); }}
          className="rounded-lg bg-amber-400 text-amber-950 px-3 py-1.5 font-black">{equipada ? 'Remover' : 'Equipar'}</button>}
        {possuida && custoUp && <div className="border-t border-white/15 pt-1.5 space-y-1">
          <p className="font-black">Aprimorar para +{nivelArmadura(focada.id)+1} · {Math.round(custoUp.chance*100)}% de chance</p>
          <p className="text-white/75"><Icone n="moeda" /> {custoUp.moedas.toLocaleString('pt-BR')} · <Icone n="peca" /> {custoUp.fragmentos}{custoUp.especiais > 0 ? ` · ${custoUp.especiais}` : ''}{custoUp.item ? ` · ${custoUp.quantidade} ${ITENS_RAID_MAPA[custoUp.item].nome}` : ''}</p>
          <button type="button" disabled={!podeUpar} onClick={() => resultado(aprimorarArmadura(focada.id).motivo)}
            className="rounded-lg bg-sky-500 px-3 py-1.5 font-black disabled:opacity-35">Aprimorar</button>
        </div>}
        {possuida && !custoUp && <p className="text-amber-200 font-black">Nível máximo +10</p>}
      </div>}
      {!focada && <p className="self-center text-xs text-white/70 max-w-[180px]">Escolha uma peça no catálogo para comparar com seu personagem.</p>}
    </div>
    <div>
      <div className="flex gap-1 mb-1.5 overflow-x-auto">{(['todas', ...RARIDADES] as const).map(r => <button key={r} type="button" onClick={() => setFiltro(r)}
        className={`px-2 py-1 rounded-lg text-[11px] font-black capitalize whitespace-nowrap ${filtro === r ? 'bg-amber-400 text-amber-950' : 'bg-white/10 text-white/75'}`}>{r}</button>)}</div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-[31vh] overflow-y-auto overscroll-contain" style={{ touchAction: 'pan-y' }}>
        {itens.map(a => { const tenho = estado.ids.includes(a.id), eq = estado.equipadas[a.peca] === a.id;
          return <button type="button" key={a.id} onClick={() => setFoco(a.id)}
            className={`flex gap-1.5 items-center rounded-xl p-1.5 text-left min-w-0 border ${foco === a.id ? 'bg-white/20' : 'bg-white/5'}`}
            style={{ borderColor: COR_RARIDADE[a.raridade], opacity: tenho ? 1 : .72 }}>
            <Miniatura armadura={a} visual={VISUAL_PADRAO} />
            <span className="min-w-0"><strong className="block text-[10px] leading-tight">{a.nome} {tenho && `+${nivelArmadura(a.id)}`}</strong>
              <small className="block text-[9px] text-white/70 capitalize">{a.raridade} · <Icone n="escudo" /> {defesaArmadura(a.id)}</small>
              <small className="block text-[9px] font-bold" style={{ color: COR_RARIDADE[a.raridade] }}>{eq ? 'Equipada' : tenho ? 'Sua peça' : 'Por forjar'}</small></span>
          </button>; })}
      </div>
    </div>
    <div className="rounded-xl border border-violet-400/30 bg-violet-950/30 p-2 text-[11px]">
      <p className="font-black">Síntese: 3 peças da mesma raridade</p>
      <p className="text-white/70">Comum 60% · rara 40% · épica 22%. Em falha, uma peça volta. Peças aprimoradas ficam protegidas.</p>
      <div className="flex flex-wrap gap-1 my-1">{estado.ids.filter(id => !Object.values(estado.equipadas).includes(id) && nivelArmadura(id) === 0).map(id => {
        const a = obterArmaduraPorId(id)!;
        return <button type="button" key={id} onClick={() => setSelecao(prev => prev.includes(id) ? prev.filter(v => v !== id) : prev.length < 3 ? [...prev, id] : [id])}
          className={`flex items-center gap-1 rounded-lg border p-0.5 pr-1 text-[9px] ${selecao.includes(id) ? 'bg-violet-500/40' : 'bg-white/5'}`}
          style={{ borderColor: COR_RARIDADE[a.raridade] }}><Miniatura armadura={a} visual={VISUAL_PADRAO} />{a.nome}</button>;
      })}</div>
      <button type="button" disabled={!valido || estado.coins < custoSintese} onClick={() => {
        const indices = selecao.map(id => estado.ids.indexOf(id)), res = sintetizarArmaduras(indices);
        setSelecao([]); { const r = res as any; resultado(!r.ok ? r.motivo : r.sucesso ? `Peça obtida: ${r.armadura.nome}` : `Falhou. ${r.devolvida.nome} voltou.`); }
      }} className="w-full rounded-lg bg-violet-500 py-1.5 font-black disabled:opacity-35">Sintetizar {selecao.length}/3 · <Icone n="moeda" /> {custoSintese.toLocaleString('pt-BR')}</button>
    </div>
    {aviso && <p role="status" className="text-xs font-black text-amber-200">{aviso}</p>}
  </div>;
}
