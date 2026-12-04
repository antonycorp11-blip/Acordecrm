import { useEffect, useState } from 'react';
import { semEmoji } from './icones';

// Feed discreto de recompensas no canto esquerdo (abaixo do perfil):
// +XP, moedas, itens, estrelas, fragmentos, boss despertou/derrotado...
// Qualquer parte do jogo publica com: window.dispatchEvent(new CustomEvent('accordland_feed', { detail: { texto, cor } }))

type Item = { id: number; texto: string; cor: string; em: number };
let seq = 0;

export function publicarFeed(texto: string, cor = '#ffffff') {
  try { window.dispatchEvent(new CustomEvent('accordland_feed', { detail: { texto, cor } })); } catch { /* */ }
}

export default function FeedRecompensas() {
  const [itens, setItens] = useState<Item[]>([]);
  useEffect(() => {
    const ouvir = (e: Event) => {
      const d = (e as CustomEvent<{ texto: string; cor?: string }>).detail;
      if (!d?.texto) return;
      const texto = semEmoji(String(d.texto)).slice(0, 80);
      if (!texto) return;
      setItens(prev => {
        // junta repetidos seguidos (ex.: vários "+1 Madeira")
        const ultimo = prev[prev.length - 1];
        if (ultimo && ultimo.texto === texto && Date.now() - ultimo.em < 1500) {
          return [...prev.slice(0, -1), { ...ultimo, em: Date.now() }];
        }
        return [...prev, { id: ++seq, texto, cor: d.cor || '#ffffff', em: Date.now() }].slice(-5);
      });
    };
    window.addEventListener('accordland_feed', ouvir);
    const limpar = window.setInterval(() => setItens(prev => prev.filter(i => Date.now() - i.em < 4200)), 500);
    return () => { window.removeEventListener('accordland_feed', ouvir); window.clearInterval(limpar); };
  }, []);
  if (!itens.length) return null;
  return (
    <div className="absolute z-[25] pointer-events-none flex flex-col gap-1" style={{ left: 'max(12px, env(safe-area-inset-left))', top: 'calc(max(10px, env(safe-area-inset-top)) + 160px)', maxWidth: '42vw' }}>
      {itens.map(i => {
        const idade = Date.now() - i.em;
        return (
          <div key={i.id} className="px-2 py-0.5 rounded-md bg-black/55 text-[11px] font-bold leading-tight truncate transition-opacity duration-500"
            style={{ color: i.cor, opacity: idade > 3400 ? 0 : 1, textShadow: '0 1px 2px #000' }}>
            {i.texto}
          </div>
        );
      })}
    </div>
  );
}
