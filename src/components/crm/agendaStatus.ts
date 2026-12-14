// Cores e nomes dos status das aulas (Agenda, Reposições, calendário). Guia: docs/crm-design.md
// Verde: realizada/confirmada · Laranja: pendente/aguardando · Vermelho: falta/cancelada · Azul: reposição
import type { CSSProperties } from 'react';
import type { CorPilula } from './ui';

export type CorStatusAula = 'green' | 'orange' | 'red' | 'blue';

export const ehExperimental = (aula: any): boolean => aula?.type === 'experimental' || aula?.tipo === 'experimental';

export function statusAula(aula: any): { cor: CorStatusAula; rotulo: string } {
  const s = String(aula?.status || 'pendente');
  switch (s) {
    case 'realizada':
    case 'presente':
      return { cor: 'green', rotulo: 'Realizada' };
    case 'confirmada':
      return { cor: 'green', rotulo: 'Confirmada' };
    case 'aguardando_confirmacao':
      return { cor: 'orange', rotulo: 'Aguardando' };
    case 'falta_aluno':
      return { cor: 'red', rotulo: 'Aluno faltou' };
    case 'falta':
      return { cor: 'red', rotulo: 'Falta' };
    case 'cancelada':
      return { cor: 'red', rotulo: 'Cancelada' };
    case 'reposicao':
      return { cor: 'blue', rotulo: 'Reposição' };
    case 'a_repor':
      return { cor: 'blue', rotulo: 'A repor' };
    default:
      return { cor: 'orange', rotulo: 'Pendente' };
  }
}

export const corPilulaAula = (aula: any): CorPilula => statusAula(aula).cor;

/** Estilo do "bloquinho" da aula no quadro: fundo claro + faixa colorida à esquerda. */
export function estiloBlocoAula(aula: any): CSSProperties {
  const { cor } = statusAula(aula);
  return {
    background: `var(--crm-${cor}-soft)`,
    borderLeft: `4px solid var(--crm-${cor})`,
    color: 'var(--crm-ink)',
  };
}

export const ehAulaEncerrada = (aula: any): boolean =>
  ['realizada', 'presente', 'falta', 'falta_aluno', 'cancelada'].includes(String(aula?.status || ''));

export const LEGENDA_STATUS: { cor: CorStatusAula; rotulo: string }[] = [
  { cor: 'orange', rotulo: 'Pendente / aguardando' },
  { cor: 'green', rotulo: 'Confirmada / realizada' },
  { cor: 'red', rotulo: 'Falta / cancelada' },
  { cor: 'blue', rotulo: 'Reposição' },
];
