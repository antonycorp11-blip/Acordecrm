import { useState } from 'react';
import { Icone } from './Icone';

// Pergaminho do Novo Nome: todo jogador ganha 1. Troca o nome mostrado no jogo (só uma vez).
export const CHAVE_APELIDO = 'accordland_apelido';

export function lerApelidoLocal(): string | null {
  try { const v = localStorage.getItem(CHAVE_APELIDO); return v && v.trim() ? v.trim() : null; } catch { return null; }
}

export async function buscarApelidoServidor(): Promise<{ apelido: string | null } | null> {
  try {
    const token = localStorage.getItem('acorde_token');
    if (!token) return null;
    const r = await fetch('/api/accordland/apelido', { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}

export function ModalNovoNome({ nomeAtual, onTrocado, onFechar }: { nomeAtual: string; onTrocado: (apelido: string) => void; onFechar: () => void }) {
  const [nome, setNome] = useState('');
  const [confirmar, setConfirmar] = useState(false);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const limpo = nome.replace(/\s+/g, ' ').trim();
  const valido = limpo.length >= 3 && limpo.length <= 16 && /^[\p{L}\p{N} _.-]+$/u.test(limpo);

  const enviar = async () => {
    if (!valido || enviando) return;
    setEnviando(true); setErro('');
    try {
      const token = localStorage.getItem('acorde_token') || '';
      const r = await fetch('/api/accordland/apelido', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ apelido: limpo }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErro(d.error || 'Não deu para trocar agora. Tente de novo.'); setConfirmar(false); return; }
      try { localStorage.setItem(CHAVE_APELIDO, d.apelido || limpo); } catch { /* */ }
      onTrocado(d.apelido || limpo);
    } catch { setErro('Sem conexão. Tente de novo.'); setConfirmar(false); }
    finally { setEnviando(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3" onClick={onFechar}>
      <div className="w-full max-w-sm rounded-3xl border-2 border-amber-400/70 text-white p-4 shadow-2xl" style={{ background: 'linear-gradient(180deg,#3b2410,#1b120b)' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-2 mb-2">
          <Icone n="pergaminho" tam={30} />
          <div className="leading-tight">
            <p className="font-black text-amber-200">Pergaminho do Novo Nome</p>
            <p className="text-[11px] text-amber-100/70">Escolha como os outros músicos vão te ver. Só pode usar 1 vez.</p>
          </div>
        </div>
        <p className="text-[11px] text-white/70 mb-1">Nome atual: <b className="text-white">{nomeAtual}</b></p>
        <input
          value={nome}
          onChange={e => { setNome(e.target.value.slice(0, 16)); setConfirmar(false); setErro(''); }}
          placeholder="Novo nome (3 a 16 letras)"
          className="w-full h-11 rounded-xl px-3 bg-white text-[#1b120b] font-bold outline-none border-2 border-amber-300"
          style={{ color: '#1b120b', backgroundColor: '#ffffff' }}
          maxLength={16}
          autoFocus
        />
        {erro && <p className="text-xs text-rose-300 mt-1.5 font-bold">{erro}</p>}
        {!confirmar ? (
          <div className="flex gap-2 mt-3">
            <button type="button" disabled={!valido} onClick={() => setConfirmar(true)} className="flex-1 h-11 rounded-xl font-black text-[#2a1606] disabled:opacity-40" style={{ background: 'linear-gradient(180deg,#fde68a,#f59e0b)', boxShadow: '0 3px 0 #92400e' }}>Usar pergaminho</button>
            <button type="button" onClick={onFechar} className="px-4 h-11 rounded-xl bg-white/10 font-bold">Fechar</button>
          </div>
        ) : (
          <div className="mt-3 rounded-xl bg-black/35 border border-amber-400/40 p-2.5">
            <p className="text-xs">Seu nome no jogo vai virar <b className="text-amber-200">{limpo}</b>. Não dá para trocar de novo. Confirma?</p>
            <div className="flex gap-2 mt-2">
              <button type="button" disabled={enviando} onClick={() => { void enviar(); }} className="flex-1 h-10 rounded-xl bg-emerald-500 font-black disabled:opacity-50">{enviando ? 'Trocando...' : 'Sim, trocar'}</button>
              <button type="button" onClick={() => setConfirmar(false)} className="px-4 h-10 rounded-xl bg-white/10 font-bold">Voltar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
