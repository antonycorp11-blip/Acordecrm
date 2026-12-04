import { useEffect, useRef, useState } from 'react';
import { desenharBoneco, type Visual } from './desenho';
import { ARMADURAS, CHANCES_SINTESE, CUSTOS_SINTESE, defesaTotal, equiparArmadura, obterArmaduraPorId, removerArmadura, sintetizarArmaduras, type ArmadurasEquipadas, type PecaArmadura } from './armaduras';

const PECAS: { id: PecaArmadura; nome: string; icone: string }[] = [
  { id: 'capacete', nome: 'Capacete', icone: '🪖' },
  { id: 'peito', nome: 'Peito', icone: '🦺' },
  { id: 'botas', nome: 'Botas', icone: '🥾' },
];

type Estado = { ids: string[]; equipadas: ArmadurasEquipadas; coins: number; visual: Visual | null };
function lerEstado(): Estado {
  try {
    const s = JSON.parse(localStorage.getItem('accordland_v1') || '{}') as { armadurasDesbloqueadas?: string[]; armadurasEquipadas?: ArmadurasEquipadas; coins?: number; visual?: Visual };
    return { ids: Array.isArray(s.armadurasDesbloqueadas) ? s.armadurasDesbloqueadas.filter(id => ARMADURAS.some(a => a.id === id)) : [], equipadas: s.armadurasEquipadas || {}, coins: Math.max(0, Number(s.coins) || 0), visual: s.visual || null };
  } catch { return { ids: [], equipadas: {}, coins: 0, visual: null }; }
}

export function EquipamentoArmaduras() {
  const [estado, setEstado] = useState(lerEstado);
  const [selecao, setSelecao] = useState<number[]>([]);
  const [foco, setFoco] = useState<number | null>(null);
  const [aviso, setAviso] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const atualizar = () => setEstado(lerEstado());
    window.addEventListener('accordland_equip', atualizar);
    return () => window.removeEventListener('accordland_equip', atualizar);
  }, []);
  useEffect(() => {
    const c = canvasRef.current?.getContext('2d');
    if (!c) return;
    c.fillStyle = '#29213b'; c.fillRect(0, 0, 92, 112);
    if (estado.visual) desenharBoneco(c, estado.visual, 46, 85, 0, 0, 2);
    else { c.font = '48px sans-serif'; c.textAlign = 'center'; c.fillText('🧍', 46, 72); }
  }, [estado.visual, estado.equipadas]);

  const focada = foco !== null ? obterArmaduraPorId(estado.ids[foco]) : undefined;
  const equipadaNoSlot = focada ? obterArmaduraPorId(estado.equipadas[focada.peca]) : undefined;
  const pecaFocadaEquipada = Boolean(focada && estado.equipadas[focada.peca] === focada.id);
  const escolhidas = selecao.map(i => obterArmaduraPorId(estado.ids[i]));
  const raridade = escolhidas[0]?.raridade;
  const valido = selecao.length === 3 && raridade !== 'lendaria' && escolhidas.every(a => a?.raridade === raridade);
  const custo = raridade ? (CUSTOS_SINTESE[raridade] || 0) : 0;

  const selecionar = (idx: number) => {
    setFoco(idx);
    const armadura = obterArmaduraPorId(estado.ids[idx]);
    if (!armadura) return;
    const reservado = estado.equipadas[armadura.peca] === armadura.id && estado.ids.indexOf(armadura.id) === idx;
    if (reservado) { setAviso('Remova a peça equipada antes de usá-la na síntese.'); return; }
    setSelecao(ant => ant.includes(idx) ? ant.filter(i => i !== idx) : ant.length < 3 ? [...ant, idx] : [idx]);
    setAviso('');
  };

  const sintetizar = () => {
    const resultado = sintetizarArmaduras(selecao);
    if ('motivo' in resultado) setAviso(resultado.motivo);
    else if ('armadura' in resultado) setAviso(`✨ Síntese concluída: ${resultado.armadura.nome}!`);
    else setAviso(`Falhou. Uma peça voltou: ${resultado.devolvida.nome}.`);
    setSelecao([]); setFoco(null); setEstado(lerEstado());
  };

  return <div className="space-y-2">
    <div className="rounded-xl bg-blue-950/60 border border-blue-400/30 p-2 text-xs font-bold flex justify-between"><span>🛡️ Equipamento · Defesa total {defesaTotal(estado.equipadas)}</span><span>🪙 {estado.coins.toLocaleString('pt-BR')}</span></div>
    <div className="flex gap-2 items-stretch">
      <canvas ref={canvasRef} width={92} height={112} className="w-[92px] h-[112px] shrink-0 rounded-xl border border-white/20" style={{ imageRendering: 'pixelated' }} aria-label="Seu personagem" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 flex-1 min-w-0">{PECAS.map(slot => {
        const armadura = obterArmaduraPorId(estado.equipadas[slot.id]);
        return <button type="button" key={slot.id} onClick={() => { if (armadura) setFoco(estado.ids.indexOf(armadura.id)); }} className="rounded-lg bg-white/10 border border-white/15 p-1 text-left min-w-0"><span className="text-xs font-black">{slot.icone} {slot.nome}</span><p className="text-[10px] text-white/80 truncate">{armadura?.nome || 'Vazio'}</p><p className="text-[10px] text-sky-200 font-bold">🛡️ {armadura?.defesa || 0}</p></button>;
      })}</div>
    </div>
    <p className="text-[11px] font-bold text-white/85">Toque numa peça para comparar, equipar ou escolher para síntese.</p>
    {focada && <div className="rounded-xl border border-amber-400/40 bg-amber-900/15 p-2 text-xs flex flex-wrap justify-between gap-2"><div><strong>{focada.nome}</strong><p>🛡️ {focada.defesa} defesa · Equipada: {equipadaNoSlot?.defesa || 0} {focada.defesa > (equipadaNoSlot?.defesa || 0) ? '↑' : focada.defesa < (equipadaNoSlot?.defesa || 0) ? '↓' : '='}</p></div><button type="button" onClick={() => { if (pecaFocadaEquipada) removerArmadura(focada.peca); else equiparArmadura(focada.id); setEstado(lerEstado()); }} className="px-3 h-8 rounded-lg bg-amber-400 text-amber-950 font-black">{pecaFocadaEquipada ? 'Remover' : 'Equipar'}</button></div>}
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto overscroll-contain" style={{ touchAction: 'pan-y' }}>{estado.ids.map((id, idx) => {
      const a = obterArmaduraPorId(id);
      if (!a) return null;
      const reservada = estado.equipadas[a.peca] === a.id && estado.ids.indexOf(a.id) === idx;
      return <button type="button" key={`${id}_${idx}`} onClick={() => selecionar(idx)} className={`rounded-lg border p-1.5 text-left text-[10px] ${selecao.includes(idx) ? 'border-amber-300 bg-amber-500/25' : 'border-white/15 bg-white/5'}`}><strong className="block truncate">{a.peca === 'capacete' ? '🪖' : a.peca === 'peito' ? '🦺' : '🥾'} {a.nome}</strong><span className="capitalize">{a.raridade} · 🛡️ {a.defesa}{reservada ? ' · Equipada' : ''}</span></button>;
    })}</div>
    {estado.ids.length === 0 && <p className="text-xs text-white/65">Sem peças. Abra baús de Boss e use a forja.</p>}
    <div className="rounded-xl bg-violet-950/40 border border-violet-400/30 p-2 text-xs"><p className="font-black">✨ Sintetizar 3 peças da mesma raridade</p><p className="text-white/75">Comum → rara (70%) · rara → épica (50%) · épica → lendária (30%). Se falhar, uma peça volta.</p><p className="text-amber-200 font-bold mt-1">{selecao.length}/3 escolhidas · Custo: {custo.toLocaleString('pt-BR')} 🪙</p><button type="button" disabled={!valido || estado.coins < custo} onClick={sintetizar} className="mt-1 w-full h-9 rounded-lg bg-violet-500 text-white font-black disabled:opacity-40">Sintetizar</button></div>
    {aviso && <p role="status" className="text-xs font-bold text-amber-200">{aviso}</p>}
  </div>;
}
