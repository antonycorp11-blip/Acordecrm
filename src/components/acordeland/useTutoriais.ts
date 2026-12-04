import { useEffect, useRef, useState } from 'react';
import { CHAVE_TUTORIAIS, TUTORIAIS, type TutorialId } from './tutoriais';

type Ativo = { id: TutorialId; passo: number };

function lerVistos(): Record<string, boolean> {
  try {
    const raw = JSON.parse(localStorage.getItem(CHAVE_TUTORIAIS) || '{}');
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch { return {}; }
}

export function useTutoriais() {
  const [vistos, setVistos] = useState<Record<string, boolean>>(lerVistos);
  const [ativo, setAtivo] = useState<Ativo | null>(null);
  const ativoRef = useRef(ativo);
  ativoRef.current = ativo;
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(CHAVE_TUTORIAIS, JSON.stringify(vistos)); } catch { /* navegação privada */ }
  }, [vistos]);

  useEffect(() => {
    const aoAgir = (e: Event) => {
      const acao = (e as CustomEvent<string>).detail;
      const atual = ativoRef.current;
      if (!atual) return;
      const def = TUTORIAIS.find(t => t.id === atual.id);
      if (!def || def.passos[atual.passo]?.acao !== acao) return;
      if (atual.id === 'classe' && atual.passo === 0) {
        // A Sala das Magias fica distante; retomar lá libera o guia de combate na praça.
        setVistos(v => ({ ...v, classe_sala_pendente: true }));
        ativoRef.current = null;
        setAtivo(null);
        return;
      }
      const proximo = atual.passo + 1 >= def.passos.length ? null : { ...atual, passo: atual.passo + 1 };
      ativoRef.current = proximo;
      setAtivo(proximo);
    };
    window.addEventListener('accordland_tutorial_acao', aoAgir);
    return () => window.removeEventListener('accordland_tutorial_acao', aoAgir);
  }, []);

  const iniciar = (id: TutorialId, passo = 0, repetir = false) => {
    if (!repetir && (ativo || vistos[id])) return;
    setVistos(v => ({ ...v, [id]: true }));
    if (id === 'classe' && passo > 0) setVistos(v => ({ ...v, classe_sala_pendente: false }));
    setMenuAberto(false);
    ativoRef.current = { id, passo };
    setAtivo(ativoRef.current);
  };
  const pular = () => { ativoRef.current = null; setAtivo(null); };
  const tutorial = TUTORIAIS.find(t => t.id === ativo?.id) || null;
  return { ativo, tutorial, vistos, menuAberto, setMenuAberto, iniciar, pular };
}
