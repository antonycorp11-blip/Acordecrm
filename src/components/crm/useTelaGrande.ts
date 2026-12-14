import { useEffect, useState } from 'react';

const CONSULTA = '(min-width: 768px)';

/** true no tablet/PC (>= 768px). Usado para mostrar o visual novo só fora do celular. */
export function useTelaGrande(): boolean {
  const [grande, setGrande] = useState<boolean>(() => typeof window !== 'undefined' && window.matchMedia(CONSULTA).matches);
  useEffect(() => {
    const m = window.matchMedia(CONSULTA);
    const atualizar = () => setGrande(m.matches);
    atualizar();
    m.addEventListener('change', atualizar);
    return () => m.removeEventListener('change', atualizar);
  }, []);
  return grande;
}
