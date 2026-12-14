// Lista de alunos no TABLET/PC (visual novo). O celular continua usando a tela antiga em src/pages/Alunos.tsx.
import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search, BellRing, RefreshCcw, Archive, ChevronRight, MessageCircle } from 'lucide-react';
import { Pagina, CabecalhoPagina, Filtros, Botao, Avatar, Pilula, Vazio } from '../crm/ui';
import { apiFetch } from '../../services/apiClient';
import '../crm/alunos-telas.css';

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

type FiltroStatus = 'ativos' | 'arquivados' | 'devendo';

interface Divida { qtd: number; total: number }

function hojeCuiaba(): string {
  try {
    return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Cuiaba' });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function soDigitos(v: unknown): string {
  return String(v || '').replace(/\D/g, '');
}

function linkWhats(tel: unknown): string | null {
  const d = soDigitos(tel);
  if (d.length < 10) return null;
  return `https://wa.me/${d.length >= 12 && d.startsWith('55') ? d : `55${d}`}`;
}

function moeda(v: number): string {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function AlunosTabela({
  alunos, loading, erro, statusFilter, onStatusFilter, busca, onBusca, onNovo, onAbrir, onRecarregar,
}: {
  alunos: any[];
  loading: boolean;
  erro: string | null;
  statusFilter: 'ativos' | 'arquivados';
  onStatusFilter: (v: 'ativos' | 'arquivados') => void;
  busca: string;
  onBusca: (v: string) => void;
  onNovo: () => void;
  onAbrir: (id: number | string) => void;
  onRecarregar: () => void;
}) {
  const [soDevendo, setSoDevendo] = useState(false);
  const [instrumento, setInstrumento] = useState('todos');
  const [professorId, setProfessorId] = useState('todos');
  const [professores, setProfessores] = useState<any[]>([]);
  const [dividas, setDividas] = useState<Record<string, Divida>>({});
  const [dividasCarregadas, setDividasCarregadas] = useState(false);

  // Dados extras (nome do professor e quem está devendo): só no tablet/PC
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia('(min-width: 768px)').matches) return;
    let vivo = true;
    apiFetch('/api/professores?incluir_inativos=1')
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => { if (vivo && Array.isArray(d)) setProfessores(d); })
      .catch(() => {});
    apiFetch('/api/pagamentos')
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        if (!vivo || !Array.isArray(d)) return;
        const hoje = hojeCuiaba();
        const mapa: Record<string, Divida> = {};
        d.forEach((p: any) => {
          if (!p?.aluno_id || !['pendente', 'atrasado'].includes(p.status)) return;
          if (!p.data_vencimento || String(p.data_vencimento) >= hoje) return;
          const k = String(p.aluno_id);
          if (!mapa[k]) mapa[k] = { qtd: 0, total: 0 };
          mapa[k].qtd += 1;
          mapa[k].total += Number(p.valor) || 0;
        });
        setDividas(mapa);
        setDividasCarregadas(true);
      })
      .catch(() => {});
    return () => { vivo = false; };
  }, []);

  const nomeProfessor = (pid: unknown): string => {
    if (pid === null || pid === undefined || pid === '') return '';
    const p = professores.find((x: any) => String(x.id) === String(pid));
    return p?.nome ? String(p.nome).split(' ').slice(0, 2).join(' ') : '';
  };

  const instrumentos = useMemo(() => {
    const s = new Set<string>();
    alunos.forEach((a) => { const n = a?.matriculas?.[0]?.cursos?.nome; if (n) s.add(String(n)); });
    return Array.from(s).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [alunos]);

  const professoresDaLista = useMemo(() => {
    const ids = new Set<string>();
    alunos.forEach((a) => { const pid = a?.matriculas?.[0]?.professor_id; if (pid) ids.add(String(pid)); });
    return Array.from(ids)
      .map((pid) => ({ id: pid, nome: nomeProfessor(pid) || `Professor ${pid}` }))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alunos, professores]);

  const termo = busca.trim().toLowerCase();
  const termoNum = soDigitos(busca);
  const lista = alunos.filter((a) => {
    const m = a?.matriculas?.[0];
    if (termo) {
      const ok = (a.nome || '').toLowerCase().includes(termo)
        || (a.email || '').toLowerCase().includes(termo)
        || (termoNum.length >= 3 && (soDigitos(a.telefone).includes(termoNum) || soDigitos(a.responsavel_telefone).includes(termoNum)));
      if (!ok) return false;
    }
    if (instrumento !== 'todos' && (m?.cursos?.nome || '') !== instrumento) return false;
    if (professorId !== 'todos' && String(m?.professor_id ?? '') !== professorId) return false;
    if (soDevendo && statusFilter === 'ativos' && !dividas[String(a.id)]) return false;
    return true;
  });

  const qtdDevendo = statusFilter === 'ativos' ? alunos.filter((a) => dividas[String(a.id)]).length : undefined;
  const filtroAtual: FiltroStatus = soDevendo && statusFilter === 'ativos' ? 'devendo' : statusFilter;

  const mudarFiltro = (v: FiltroStatus) => {
    if (v === 'devendo') { setSoDevendo(true); onStatusFilter('ativos'); return; }
    setSoDevendo(false);
    onStatusFilter(v);
  };

  const arquivar = (aluno: any) => {
    if (!confirm(`Deseja realmente arquivar o aluno ${aluno.nome}?`)) return;
    const token = localStorage.getItem('acorde_token');
    fetch(`/api/alunos/${aluno.id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } }).then(() => onRecarregar());
  };

  const reativar = (aluno: any) => {
    const token = localStorage.getItem('acorde_token');
    fetch(`/api/alunos/${aluno.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ status: 'ativo' }),
    }).then(() => onRecarregar());
  };

  const filtrosAtivos = instrumento !== 'todos' || professorId !== 'todos' || termo !== '';

  return (
    <div className="hidden md:block flex-1 overflow-auto crm-ap">
      <Pagina>
        <CabecalhoPagina
          kicker="Escola"
          titulo="Alunos"
          subtitulo={statusFilter === 'ativos' ? `${alunos.length} alunos ativos` : `${alunos.length} alunos arquivados`}
          acoes={<Botao onClick={onNovo}><Plus size={18} /> Novo aluno</Botao>}
        />

        {/* Busca grande em destaque */}
        <label className="crm-search" style={{ flex: 'none' }}>
          <Search size={20} />
          <input
            className="crm-input"
            style={{ minHeight: 58, fontSize: '1.08rem', paddingLeft: 46 }}
            value={busca}
            onChange={(e) => onBusca(e.target.value)}
            placeholder="Buscar aluno por nome, e-mail ou telefone..."
            autoComplete="off"
          />
        </label>

        {/* Filtros em pílulas */}
        <div className="flex flex-col gap-3">
          <Filtros<FiltroStatus>
            valor={filtroAtual}
            onChange={mudarFiltro}
            opcoes={[
              { valor: 'ativos', rotulo: 'Ativos' },
              { valor: 'arquivados', rotulo: 'Arquivados' },
              { valor: 'devendo', rotulo: dividasCarregadas ? 'Devendo' : 'Devendo…', qtd: qtdDevendo },
            ]}
          />
          {instrumentos.length > 0 && (
            <div className="flex items-center gap-3 min-w-0">
              <span className="crm-label" style={{ margin: 0, minWidth: 92 }}>Instrumento</span>
              <Filtros<string>
                valor={instrumento}
                onChange={setInstrumento}
                opcoes={[{ valor: 'todos', rotulo: 'Todos' }, ...instrumentos.map((i) => ({ valor: i, rotulo: i }))]}
              />
            </div>
          )}
          {professoresDaLista.length > 0 && (
            <div className="flex items-center gap-3 min-w-0">
              <span className="crm-label" style={{ margin: 0, minWidth: 92 }}>Professor</span>
              <Filtros<string>
                valor={professorId}
                onChange={setProfessorId}
                opcoes={[{ valor: 'todos', rotulo: 'Todos' }, ...professoresDaLista.map((p) => ({ valor: p.id, rotulo: p.nome }))]}
              />
            </div>
          )}
        </div>

        {/* Tabela */}
        <div className="crm-table-wrap">
          {erro ? (
            <Vazio titulo="Erro ao carregar os alunos" texto="Tente de novo em instantes." />
          ) : loading && alunos.length === 0 ? (
            <Vazio titulo="Carregando alunos..." />
          ) : lista.length === 0 ? (
            <Vazio
              titulo="Nenhum aluno encontrado"
              texto={filtrosAtivos || soDevendo ? 'Mude a busca ou os filtros.' : undefined}
              acao={filtrosAtivos ? <Botao variante="ghost" onClick={() => { onBusca(''); setInstrumento('todos'); setProfessorId('todos'); }}>Limpar filtros</Botao> : undefined}
            />
          ) : (
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Aluno</th>
                  <th>Instrumento</th>
                  <th>Professor</th>
                  <th>Dia e horário</th>
                  <th>Financeiro</th>
                  <th style={{ textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((aluno) => {
                  const m = aluno?.matriculas?.[0];
                  const dia = m?.dia_semana !== null && m?.dia_semana !== undefined && m?.dia_semana !== '' ? DIAS[Number(m.dia_semana)] : '';
                  const hora = m?.horario ? String(m.horario).slice(0, 5) : '';
                  const divida = dividas[String(aluno.id)];
                  const whats = linkWhats(aluno.telefone || aluno.responsavel_telefone);
                  const arquivado = aluno.status === 'arquivado';
                  return (
                    <tr key={aluno.id} className="cursor-pointer" onClick={() => onAbrir(aluno.id)}>
                      <td>
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar nome={aluno.nome} foto={aluno.foto_url} />
                          <div className="min-w-0">
                            <div className="font-bold flex items-center gap-2" style={{ color: 'var(--crm-ink)' }}>
                              <span className="truncate">{aluno.nome || 'Sem nome'}</span>
                              {aluno.push_ativo && (
                                <span title="Notificações ativadas no app" style={{ color: 'var(--crm-green)' }}><BellRing size={14} /></span>
                              )}
                            </div>
                            <div className="text-sm truncate" style={{ color: 'var(--crm-muted)', maxWidth: 260 }}>
                              {aluno.telefone || aluno.email || '—'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{m?.cursos?.nome || <span style={{ color: 'var(--crm-muted)' }}>Sem curso</span>}</td>
                      <td>{nomeProfessor(m?.professor_id) || <span style={{ color: 'var(--crm-muted)' }}>—</span>}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {dia || hora ? `${dia}${dia && hora ? ' · ' : ''}${hora}` : <span style={{ color: 'var(--crm-muted)' }}>—</span>}
                        <div className="text-sm" style={{ color: 'var(--crm-muted)' }}>
                          {Number(aluno.aulas_restantes) > 0 ? `${aluno.aulas_restantes} aulas pela frente` : 'Sem aulas marcadas'}
                        </div>
                      </td>
                      <td>
                        {arquivado ? (
                          <Pilula>Arquivado</Pilula>
                        ) : divida ? (
                          <Pilula cor="red" title={`${divida.qtd} cobrança(s) vencida(s)`}>Devendo {moeda(divida.total)}</Pilula>
                        ) : dividasCarregadas ? (
                          <Pilula cor="green">Em dia</Pilula>
                        ) : (
                          <span style={{ color: 'var(--crm-muted)' }}>…</span>
                        )}
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2">
                          {whats && (
                            <a href={whats} target="_blank" rel="noopener noreferrer" className="crm-btn crm-btn-whatsapp crm-btn-icon" title="Abrir conversa no WhatsApp" aria-label="WhatsApp">
                              <MessageCircle size={20} />
                            </a>
                          )}
                          {arquivado ? (
                            <Botao variante="ghost" className="crm-btn-icon" title="Reativar aluno" aria-label="Reativar" onClick={() => reativar(aluno)}>
                              <RefreshCcw size={18} />
                            </Botao>
                          ) : (
                            <Botao variante="ghost" className="crm-btn-icon" title="Arquivar" aria-label="Arquivar" onClick={() => arquivar(aluno)}>
                              <Archive size={18} />
                            </Botao>
                          )}
                          <Botao variante="soft" className="crm-btn-icon" title="Abrir perfil" aria-label="Abrir perfil" onClick={() => onAbrir(aluno.id)}>
                            <ChevronRight size={20} />
                          </Botao>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Pagina>
    </div>
  );
}
