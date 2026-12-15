import React from 'react';
import { Check, RefreshCcw, X } from 'lucide-react';
import { ehExperimental, estiloBlocoAula, statusAula } from './agendaStatus';
import './quadro-agenda.css';

// Agenda HORIZONTAL do tablet/PC: horários no topo, professores (dia) ou dias (semana) nas linhas.
// Tudo se ajusta para caber em uma tela só; horário sem aula fica estreito para dar espaço aos outros.

export interface LinhaAgenda {
  chave: string;
  cabecalho: React.ReactNode;
  destaque?: boolean;
  aulas: any[];
  livre?: (hora: string) => boolean;
}

const horaDe = (a: any) => String(a?.horario || '').substring(0, 5);

/** Nome em duas linhas: primeiro nome e um sobrenome (pula "de", "da"...). */
const nomeEmLinhas = (a: any): string[] => {
  const nome = a.aluno_nome && a.aluno_nome !== 'Aula Experimental' ? String(a.aluno_nome).trim() : (ehExperimental(a) ? 'Experim.' : 'Aluno');
  const [primeiro, ...resto] = nome.split(/\s+/);
  const segundo = resto.find(p => p.length > 2);
  return segundo ? [primeiro, segundo] : [primeiro];
};

export function QuadroAgenda({ horas, linhas, titulo, compacto, remarcando, corProfessor, nomeProfessor, whatsEnviado, onAbrir, onArrastar, onSoltar, onTocarHorario }: {
  horas: string[];
  linhas: LinhaAgenda[];
  titulo: string;
  /** Semana: blocos menores, com o professor no lugar do curso. */
  compacto?: boolean;
  remarcando: boolean;
  corProfessor: (aula: any) => string;
  nomeProfessor: (aula: any) => string;
  whatsEnviado: (aula: any) => boolean;
  onAbrir: (aula: any) => void;
  onArrastar: (e: React.DragEvent, aula: any) => void;
  onSoltar: (e: React.DragEvent, linha: string, hora: string) => void;
  onTocarHorario: (linha: string, hora: string) => void;
}) {
  const naHora = (aulas: any[], h: string) => aulas
    .filter(a => horaDe(a).substring(0, 2) === h.substring(0, 2))
    .sort((a, b) => horaDe(a).localeCompare(horaDe(b)));

  // Corta as pontas do dia sem nada marcado nem disponível (na remarcação mostra todos os horários)
  const temAula = (h: string) => linhas.some(l => naHora(l.aulas, h).length > 0);
  const usada = horas.map(h => temAula(h) || linhas.some(l => l.livre?.(h)));
  const visiveis = remarcando || !usada.includes(true) ? horas : horas.slice(usada.indexOf(true), usada.lastIndexOf(true) + 1);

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
        style={{ ...estiloBlocoAula(a), opacity: remarcando ? 0.55 : undefined }}
        draggable={!remarcando && st.cor !== 'red'}
        onDragStart={e => onArrastar(e, a)}
        onClick={e => { if (remarcando) return; e.stopPropagation(); onAbrir(a); }}
        title={dica}
        aria-label={dica}
      >
        {nomeEmLinhas(a).map((parte, i) => <span key={i} className={i === 0 ? 'qa-nome' : 'qa-nome qa-sobrenome'}>{parte}</span>)}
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
    <div className="qa" data-compacto={compacto || undefined}>
      <table>
        <colgroup>
          <col className="qa-col-linha" />
          {visiveis.map(h => <col key={h} className={!remarcando && !temAula(h) ? 'qa-col-vazia' : undefined} />)}
        </colgroup>
        <thead>
          <tr>
            <th scope="col">{titulo}</th>
            {visiveis.map(h => <th key={h} scope="col" aria-label={h}>{h.substring(0, 2)}h</th>)}
          </tr>
        </thead>
        <tbody>
          {linhas.map(l => (
            <tr key={l.chave} data-destaque={l.destaque || undefined}>
              <th scope="row">{l.cabecalho}</th>
              {visiveis.map(h => {
                const aulas = naHora(l.aulas, h);
                const livre = aulas.length === 0 && !!l.livre?.(h);
                return (
                  <td
                    key={h}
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
                        {remarcando && aulas.length === 0 && <button type="button" className="qa-por" aria-label={`Pôr às ${h}`}>Pôr</button>}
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
