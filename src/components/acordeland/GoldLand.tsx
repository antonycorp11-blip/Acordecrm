import { useState } from 'react';
import { Icone } from './Icone';
import { diaCuiaba } from './arena';

// Tela de Eventos. A Gold Land em si é uma zona do jogo (land_gold, lógica em AccordLand.tsx).
// Entradas: 10 "claves do evento" por dia (não acumulam; separadas das claves douradas da casa).

const CHAVE_CLAVES = 'accordland_eventos_claves';
const CHAVE_RECORDE = 'accordland_goldland_recorde';
export const CLAVES_EVENTO_DIA = 10;
export type ResumoGold = { seg: number; moedas: number; abates: number; recorde: number; novo: boolean };

function lerUsadas(): number {
  try { const x = JSON.parse(localStorage.getItem(CHAVE_CLAVES) || '{}'); return x.dia === diaCuiaba() ? Number(x.usadas) || 0 : 0; } catch { return 0; }
}
function gastarClave(): boolean {
  const usadas = lerUsadas();
  if (usadas >= CLAVES_EVENTO_DIA) return false;
  try { localStorage.setItem(CHAVE_CLAVES, JSON.stringify({ dia: diaCuiaba(), usadas: usadas + 1 })); } catch { /* */ }
  return true;
}
const lerRecorde = () => { try { return Number(localStorage.getItem(CHAVE_RECORDE)) || 0; } catch { return 0; } };

/** Guarda o recorde e devolve o resumo da corrida. */
export function registrarFimGold(r: { seg: number; moedas: number; abates: number }): ResumoGold {
  const antigo = lerRecorde(), novo = r.seg > antigo;
  if (novo) { try { localStorage.setItem(CHAVE_RECORDE, String(r.seg)); } catch { /* */ } }
  return { ...r, recorde: Math.max(r.seg, antigo), novo };
}

const botaoOuro = { background: 'linear-gradient(180deg,#fde68a,#f59e0b)', boxShadow: '0 3px 0 #92400e' };

export function ModalEventos({ resumo, onEntrar, onFechar }: { resumo: ResumoGold | null; onEntrar: () => void; onFechar: () => void }) {
  const [usadas, setUsadas] = useState(lerUsadas);
  const restantes = Math.max(0, CLAVES_EVENTO_DIA - usadas);
  const entrar = () => { if (!gastarClave()) return; setUsadas(lerUsadas()); onEntrar(); };
  return (
    <div className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-3" onClick={onFechar}>
      <div className="w-full max-w-md rounded-3xl border-2 border-amber-400/70 text-white p-4 shadow-2xl" style={{ background: 'linear-gradient(180deg,#3b2410,#1b120b)' }} onClick={e => e.stopPropagation()}>
        {resumo ? (
          <div className="text-center">
            <p className="font-black text-amber-200 text-lg flex items-center justify-center gap-2"><Icone n="moeda" tam={22} /> Fim da Gold Land</p>
            <div className="grid grid-cols-3 gap-2 my-3">
              <div className="rounded-xl bg-black/35 p-2"><p className="text-[10px] text-white/60">Sobreviveu</p><p className="font-black text-xl">{resumo.seg}s</p></div>
              <div className="rounded-xl bg-black/35 p-2"><p className="text-[10px] text-white/60">Ouro</p><p className="font-black text-xl text-yellow-300">{resumo.moedas.toLocaleString('pt-BR')}</p></div>
              <div className="rounded-xl bg-black/35 p-2"><p className="text-[10px] text-white/60">Derrotados</p><p className="font-black text-xl">{resumo.abates}</p></div>
            </div>
            <p className="text-xs text-amber-100/80 mb-3">{resumo.novo ? 'Novo recorde!' : `Seu recorde: ${resumo.recorde}s`}</p>
            <div className="flex gap-2">
              <button type="button" disabled={restantes <= 0} onClick={entrar} className="flex-1 h-11 rounded-xl font-black text-[#2a1606] disabled:opacity-40" style={botaoOuro}>Jogar de novo ({restantes})</button>
              <button type="button" onClick={onFechar} className="px-4 h-11 rounded-xl bg-white/10 font-bold">Fechar</button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-2">
              <p className="font-black text-amber-200 text-lg flex items-center gap-2"><Icone n="trofeu" tam={22} /> Eventos</p>
              <span className="text-xs font-black rounded-lg bg-black/40 px-2 py-1 flex items-center gap-1"><Icone n="clave" tam={13} /> {restantes}/{CLAVES_EVENTO_DIA} hoje</span>
            </div>
            <div className="rounded-2xl border border-yellow-400/50 p-3" style={{ background: 'linear-gradient(135deg,#7c4a03,#2b1a05)' }}>
              <p className="font-black text-yellow-300 flex items-center gap-2"><Icone n="moeda" tam={18} /> Gold Land</p>
              <p className="text-xs text-white/85 mt-1">Monstros dourados sem parar, cada vez mais fortes. Eles só dão moedas. Quanto mais tempo sobreviver, mais ouro!</p>
              <p className="text-[11px] text-amber-100/70 mt-1">Acelerando: na música é quando o andamento vai ficando mais rápido, igual aqui.</p>
              <p className="text-[11px] text-amber-100/70">Recorde: {lerRecorde()}s · Ao cair você volta à cidade sem perder nada.</p>
              <button type="button" disabled={restantes <= 0} onClick={entrar} className="mt-2 w-full h-11 rounded-xl font-black text-[#2a1606] disabled:opacity-40" style={botaoOuro}>
                {restantes > 0 ? 'Entrar (gasta 1 clave do evento)' : 'Claves acabaram. Volte amanhã!'}
              </button>
            </div>
            <p className="text-[10px] text-white/50 mt-2">Você ganha 10 claves do evento por dia. Elas não acumulam e não são as claves douradas da casa.</p>
            <button type="button" onClick={onFechar} className="mt-2 w-full h-10 rounded-xl bg-white/10 font-bold">Fechar</button>
          </>
        )}
      </div>
    </div>
  );
}
