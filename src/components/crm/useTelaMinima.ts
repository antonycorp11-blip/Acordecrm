// Diz se a tela tem pelo menos `px` de largura (ex.: 768 = tablet/PC usa o visual novo do CRM).
import { useEffect, useState } from 'react';

export function useTelaMinima(px: number): boolean {
  const consulta = `(min-width: ${px}px)`;
  const [ok, setOk] = useState<boolean>(() => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(consulta).matches);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(consulta);
    const atualizar = () => setOk(mq.matches);
    atualizar();
    mq.addEventListener?.('change', atualizar);
    return () => mq.removeEventListener?.('change', atualizar);
  }, [consulta]);
  return ok;
}
