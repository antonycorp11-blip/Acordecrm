import { useEffect, useState } from 'react';
import { Icone } from './Icone';
import { TUTORIAIS, type TutorialDef } from './tutoriais';

type Caixa = { left: number; top: number; width: number; height: number };

export function TutorialGuiado({ tutorial, passo, onPular }: {
  tutorial: TutorialDef | null;
  passo: number;
  onPular: () => void;
}) {
  const alvo = tutorial?.passos[passo]?.alvo;
  const [caixa, setCaixa] = useState<Caixa | null>(null);

  useEffect(() => {
    if (!alvo) { setCaixa(null); return; }
    const atualizar = () => {
      const el = document.querySelector(`[data-tutorial="${alvo}"]`);
      if (!el) { setCaixa(null); return; }
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) { setCaixa(null); return; }
      setCaixa(prev => prev && prev.left === r.left && prev.top === r.top && prev.width === r.width && prev.height === r.height
        ? prev : { left: r.left, top: r.top, width: r.width, height: r.height });
    };
    atualizar();
    const timer = window.setInterval(atualizar, 250);
    window.addEventListener('resize', atualizar);
    return () => { window.clearInterval(timer); window.removeEventListener('resize', atualizar); };
  }, [alvo, tutorial?.id, passo]);

  if (!tutorial) return null;
  const atual = tutorial.passos[passo];
  if (!atual) return null;
  const balAoTopo = !caixa || caixa.top > innerHeight * 0.48;
  return (
    <div className="fixed inset-0 z-[80] pointer-events-none" aria-live="polite">
      <style>{`@keyframes acordeGuiaPulso { 0%,100% { opacity: .45; transform: scale(1) } 50% { opacity: 1; transform: scale(1.04) } }`}</style>
      {caixa && <div aria-hidden="true" className="fixed rounded-xl border-[3px] border-[#ffe066] shadow-[0_0_0_5px_rgba(0,0,0,.35),0_0_20px_#facc15]" style={{ left: caixa.left - 4, top: caixa.top - 4, width: caixa.width + 8, height: caixa.height + 8, animation: 'acordeGuiaPulso 1.15s ease-in-out infinite' }}>
        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[#ffe066] text-xl font-black">↓</span>
      </div>}
      <div className={`fixed left-1/2 -translate-x-1/2 w-[min(440px,calc(100vw-24px))] max-h-[46vh] overflow-y-auto rounded-2xl border-2 border-[#ffe066] bg-[#1d1422]/95 shadow-2xl px-3 py-2.5 text-white pointer-events-auto ${balAoTopo ? 'top-2' : 'bottom-2'}`} style={{ marginBottom: balAoTopo ? undefined : 'env(safe-area-inset-bottom)' }}>
        <div className="flex items-center gap-2 text-[11px] font-black text-[#ffe066]">
          <Icone n={tutorial.icone} tam={15} /> <span className="truncate flex-1">{tutorial.titulo}</span>
          <span className="text-white/65">{passo + 1}/{tutorial.passos.length}</span>
          <button type="button" onClick={onPular} className="px-2 py-1 rounded-lg bg-white/15 text-white">Pular</button>
        </div>
        <p className="mt-1 text-xs leading-snug font-semibold">{atual.texto}</p>
      </div>
    </div>
  );
}

export function MenuTutoriais({ vistos, onAbrir, onFechar }: {
  vistos: Record<string, boolean>;
  onAbrir: (id: TutorialDef['id']) => void;
  onFechar: () => void;
}) {
  return <div className="fixed inset-0 z-[75] bg-black/80 flex items-center justify-center p-2" onClick={onFechar}>
    <section aria-label="Tutoriais" className="w-[min(520px,96vw)] max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-[#ffe066]/70 bg-[#21172b] text-white p-3" onClick={e => e.stopPropagation()}>
      <div className="flex items-center justify-between gap-2 mb-2"><h2 className="font-black text-sm"><Icone n="livro" /> Tutoriais</h2><button type="button" onClick={onFechar} className="rounded-lg bg-white/15 px-3 py-1 text-xs font-bold">Fechar</button></div>
      <p className="text-[11px] text-white/75 mb-2">Escolha um guia para praticar de novo. Cada passo espera sua ação.</p>
      <div className="grid grid-cols-2 gap-1.5">{TUTORIAIS.map(t => <button key={t.id} type="button" onClick={() => onAbrir(t.id)} className="rounded-xl border border-white/15 bg-white/[0.07] p-2 text-left text-xs font-bold min-h-12"><Icone n={t.icone} tam={16} /> {t.titulo}<span className="block text-[10px] font-normal text-[#ffe066]">{vistos[t.id] ? 'Rever' : 'Começar'}</span></button>)}</div>
    </section>
  </div>;
}
