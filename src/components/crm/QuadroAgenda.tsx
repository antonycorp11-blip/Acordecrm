import React, { useEffect, useRef, useState } from 'react';
import { Check, RefreshCcw, X } from 'lucide-react';
import { ehExperimental, estiloBlocoAula, statusAula } from './agendaStatus';
import './quadro-agenda.css';

// Agenda HORIZONTAL do tablet/PC: horários no topo, professores (dia) ou dias (semana) nas linhas.
// TODOS os horários ficam sempre visíveis e com a mesma largura (é neles que se marca/remarca aula).
// A altura da linha acompanha só o conteúdo: nada de linha esticada com espaço sobrando.

export interface LinhaAgenda {
  chave: string;
  cabecalho: React.ReactNode;
  destaque?: boolean;
  /** Dia de recesso: fica acinzentado. */
  fechado?: boolean;
  aulas: any[];
  livre?: (hora: string) => boolean;
}

const horaDe = (a: any) => String(a?.horario || '').substring(0, 5);

/** "Gabriela Souza" se couber na largura do bloco; senão "Gabriela S.". Nunca quebra a linha. */
const tela = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
const larguraTexto = (t: string): number => {
  if (!tela) return t.length * 7;
  tela.font = "700 12.8px 'DM Sans', system-ui, sans-serif";
  return tela.measureText(t).width - t.length * 0.32; // mesmo tamanho e espaçamento do .qa-nome
};

const nomeNoQuadro = (a: any, largura: number): string => {
  const nome = a.aluno_nome && a.aluno_nome !== 'Aula Experimental' ? String(a.aluno_nome).trim() : (ehExperimental(a) ? 'Experimental' : 'Aluno');
  const [primeiro, ...resto] = nome.split(/\s+/);
  const segundo = resto.find(p => p.length > 2);
  if (!segundo) return primeiro;
  return [`${primeiro} ${segundo}`, `${primeiro} ${segundo[0]}.`].find(t => larguraTexto(t) <= largura) || primeiro;
};

export function QuadroAgenda({ horas, linhas, titulo, compacto, pc, movendo, mostraAgora, corProfessor, nomeProfessor, whatsEnviado, abertaId, onAbrir, onArrastar, onSoltar, onTocarHorario }: {
  horas: string[];
  linhas: LinhaAgenda[];
  titulo: string;
  /** Semana: blocos menores, com o professor no lugar do curso. */
  compacto?: boolean;
  /** Computador: letras e linhas maiores, e o horário novo aparece ao passar o mouse. */
  pc?: boolean;
  /** Aula que está sendo remarcada. */
  movendo?: any;
  /** Destaca a coluna da hora atual. */
  mostraAgora?: boolean;
  corProfessor: (aula: any) => string;
  nomeProfessor: (aula: any) => string;
  whatsEnviado: (aula: any) => boolean;
  /** Aula com o menu aberto (fica destacada). */
  abertaId?: string | number | null;
  /** Recebe a posição do bloco na tela, para o menu abrir ao lado dele. */
  onAbrir: (aula: any, bloco: DOMRect) => void;
  onArrastar: (e: React.DragEvent, aula: any) => void;
  onSoltar: (e: React.DragEvent, linha: string, hora: string) => void;
  onTocarHorario: (linha: string, hora: string) => void;
}) {
  const remarcando = !!movendo;
  const horaAgora = mostraAgora ? String(new Date().getHours()).padStart(2, '0') : '';
  const colLinha = pc ? 112 : 88;
  // Espaço para o nome dentro do bloco: largura da coluna menos margens e bordas
  const caixa = useRef<HTMLDivElement>(null);
  const [largura, setLargura] = useState(70);
  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => setLargura(Math.floor((el.clientWidth - colLinha) / horas.length) - (pc ? 20 : 16));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [horas.length, colLinha, pc]);

  const naHora = (aulas: any[], h: string) => aulas
    .filter(a => horaDe(a).substring(0, 2) === h.substring(0, 2))
    .sort((a, b) => horaDe(a).localeCompare(horaDe(b)));

  const renderAula = (a: any) => {
    const st = statusAula(a);
    const exp = ehExperimental(a);
    const status = String(a.status || '');
    const icone = ['realizada', 'presente'].includes(status) ? <Check className="qa-icone" style={{ color: 'var(--crm-green)' }} aria-hidden="true" />
      : st.cor === 'red' ? <X className="qa-icone" style={{ color: 'var(--crm-red)' }} aria-hidden="true" />
      : st.cor === 'blue' ? <RefreshCcw className="qa-icone" style={{ color: 'var(--crm-blue)' }} aria-hidden="true" />
      : null;
    const quebrada = !horaDe(a).endsWith(':00');
    const dica = [horaDe(a), a.aluno_nome || 'Aula', a.curso_nome, `Prof. ${nomeProfessor(a)}`, st.rotulo, whatsEnviado(a) ? 'WhatsApp enviado' : ''].filter(Boolean).join(' · ');
    return (
      <button
        key={a.id}
        type="button"
        className="qa-aula"
        data-riscada={st.cor === 'red' || undefined}
        data-exp={exp || undefined}
        data-aberta={abertaId === a.id || undefined}
        data-movendo={(remarcando && String(movendo.id) === String(a.id)) || undefined}
        style={estiloBlocoAula(a)}
        draggable={!remarcando && st.cor !== 'red'}
        onDragStart={e => onArrastar(e, a)}
        onClick={e => { if (remarcando) return; e.stopPropagation(); onAbrir(a, e.currentTarget.getBoundingClientRect()); }}
        title={dica}
        aria-label={dica}
      >
        <span className="qa-nome">{nomeNoQuadro(a, largura)}</span>
        <span className="qa-detalhe">
          {icone}
          {compacto && <i className="qa-bolinha" style={{ background: corProfessor(a) }} />}
          {quebrada ? `${horaDe(a)} ` : ''}
          {compacto ? nomeProfessor(a) : (exp ? 'Experim.' : (a.curso_nome || ''))}
        </span>
        {!compacto && whatsEnviado(a) && <span className="qa-detalhe">Avisado</span>}
      </button>
    );
  };

  return (
    <div ref={caixa} className="qa" data-compacto={compacto || undefined} data-pc={pc || undefined} data-remarcando={remarcando || undefined}>
      <table>
        <colgroup>
          <col style={{ width: colLinha }} />
          {horas.map(h => <col key={h} />)}
        </colgroup>
        <thead>
          <tr>
            <th scope="col">{titulo}</th>
            {horas.map(h => <th key={h} scope="col" aria-label={h} data-agora={h.startsWith(horaAgora) && !!horaAgora || undefined}>{h.substring(0, 2)}h</th>)}
          </tr>
        </thead>
        <tbody>
          {linhas.map(l => (
            <tr key={l.chave} data-destaque={l.destaque || undefined} data-fechado={l.fechado || undefined}>
              <th scope="row">{l.cabecalho}</th>
              {horas.map(h => {
                const aulas = naHora(l.aulas, h);
                const livre = aulas.length === 0 && !!l.livre?.(h);
                return (
                  <td
                    key={h}
                    data-agora={(!!horaAgora && h.startsWith(horaAgora)) || undefined}
                    data-livre={livre || undefined}
                    title={livre ? `${h} livre` : undefined}
                    data-remarcando={remarcando || undefined}
                    onDragOver={e => { e.preventDefault(); e.currentTarget.dataset.alvo = '1'; }}
                    onDragLeave={e => { delete e.currentTarget.dataset.alvo; }}
                    onDrop={e => { delete e.currentTarget.dataset.alvo; onSoltar(e, l.chave, h); }}
                    onClick={() => onTocarHorario(l.chave, h)}
                  >
                    {(aulas.length > 0 || remarcando) && (
                      <div className="qa-celula">
                        {aulas.map(renderAula)}
                        {remarcando && aulas.length === 0 && <button type="button" className="qa-por" aria-label={`Pôr às ${h}`}>{pc ? nomeNoQuadro(movendo, largura) : 'Pôr'}</button>}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
