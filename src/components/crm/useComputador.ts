// true no computador (tela grande com mouse). Tablet, mesmo deitado, fica false.
import { useEffect, useState } from 'react';

const CONSULTA = '(min-width: 1024px) and (hover: hover) and (pointer: fine)';

export function useComputador(): boolean {
  const [pc, setPc] = useState(() => window.matchMedia(CONSULTA).matches);
  useEffect(() => {
    const m = window.matchMedia(CONSULTA);
    const atualizar = () => setPc(m.matches);
    atualizar();
    m.addEventListener('change', atualizar);
    return () => m.removeEventListener('change', atualizar);
  }, []);
  return pc;
}
