import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, HelpCircle, Search, AlertTriangle, Megaphone, Clock, ChevronRight, HardDrive,
  CalendarCheck, UserPlus, Wallet, RefreshCcw, Package, Users, Smartphone, Banknote, Activity, GraduationCap
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { GoogleDriveModal } from '../components/GoogleDriveModal';
import { PainelMetaEquipe } from '../components/dashboard/PainelMetaEquipeNovo';
import { InicioDivulgacao } from '../components/crm/InicioDivulgacao';
import { Pagina, Pilula, Avatar, Botao, Janela, Vazio, type CorPilula } from '../components/crm/ui';
import { getStoredCache, setStoredCache, APP_RESUMED_EVENT, apiFetch } from '../services/apiClient';

// Início do CRM. Só aparece no tablet/PC: no celular (< 768px) o RoleRedirect (App.tsx) e o efeito abaixo
// mandam direto para a Agenda, então o celular continua igual.

const brl = (v: any) => `R$ ${Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const brlInteiro = (v: any) => `R$ ${Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const STATUS_AULA: Record<string, { rotulo: string; cor: CorPilula }> = {
  realizada: { rotulo: 'Realizada', cor: 'green' },
  confirmada: { rotulo: 'Confirmada', cor: 'green' },
  compareceu: { rotulo: 'Compareceu', cor: 'green' },
  pendente: { rotulo: 'Pendente', cor: 'orange' },
  agendada: { rotulo: 'Agendada', cor: 'blue' },
  aguardando_confirmacao: { rotulo: 'Aguardando', cor: 'orange' },
  falta: { rotulo: 'Falta', cor: 'red' },
  falta_aluno: { rotulo: 'Falta do aluno', cor: 'red' },
  cancelada: { rotulo: 'Cancelada', cor: 'red' },
  reposicao: { rotulo: 'Reposição', cor: 'blue' },
  a_repor: { rotulo: 'A repor', cor: 'blue' }
};
const statusAula = (s?: string) => STATUS_AULA[s || ''] || { rotulo: (s || 'Sem status').replace(/_/g, ' '), cor: 'neutra' as CorPilula };

const STATUS_LEAD: Record<string, { rotulo: string; cor: CorPilula }> = {
  em_atendimento: { rotulo: 'Em atendimento', cor: 'orange' },
  iniciado: { rotulo: 'Em atendimento', cor: 'orange' },
  aula_marcada: { rotulo: 'Aula marcada', cor: 'orange' },
  matriculado: { rotulo: 'Matriculado', cor: 'green' },
  sem_interesse: { rotulo: 'Sem interesse', cor: 'red' },
  finalizado: { rotulo: 'Encerrado', cor: 'dark' }
};
const statusLead = (s?: string) => STATUS_LEAD[s || 'em_atendimento'] || { rotulo: (s || '').replace(/_/g, ' '), cor: 'neutra' as CorPilula };
const leadEsperando = (l: any) => !l.status || l.status === 'em_atendimento' || l.status === 'iniciado';

/** Número do topo (toque abre a área). */
function Bloco({ rotulo, valor, dica, icone, cor, onClick }: {
  rotulo: string; valor: React.ReactNode; dica?: React.ReactNode; icone: React.ReactNode;
  cor?: 'orange' | 'green' | 'red' | 'blue'; onClick: () => void;
}) {
  const corTexto = cor ? `var(--crm-${cor})` : 'var(--crm-ink)';
  return (
    <button type="button" onClick={onClick} className="crm-card text-left flex flex-col min-w-0 hover:-translate-y-0.5 transition-transform" style={{ padding: '14px 16px' }}>
      <span className="flex items-center justify-between gap-2">
        <span className="crm-stat-label truncate" style={{ fontSize: '.7rem' }}>{rotulo}</span>
        <span className="shrink-0" style={{ color: cor ? corTexto : 'var(--crm-orange)' }}>{icone}</span>
      </span>
      <span className="crm-stat-value truncate" style={{ color: corTexto, fontSize: 'clamp(1.5rem, 2.3vw, 2.1rem)' }}>{valor}</span>
      {dica && <span className="crm-stat-hint truncate">{dica}</span>}
    </button>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(() => getStoredCache('dashboard_stats', null));
  const [showDriveModal, setShowDriveModal] = useState(false);

  const [aulasSemStatus, setAulasSemStatus] = useState<any[]>(() => getStoredCache('dashboard_aulas_sem_status', []));
  const [leadsDoMes, setLeadsDoMes] = useState<any[]>(() => getStoredCache('dashboard_leads_mes', []));
  const [faturasPendentes, setFaturasPendentes] = useState<any[]>(() => getStoredCache('dashboard_faturas_pendentes', []));
  const [temporada, setTemporada] = useState<{nome: string}>(() => getStoredCache('dashboard_temporada', { nome: 'Temporada 3' }));
  const [feed, setFeed] = useState<any[]>(() => getStoredCache('dashboard_feed', []));
  const [alunosEmAtraso, setAlunosEmAtraso] = useState<any[]>(() => getStoredCache('dashboard_alunos_em_atraso', []));
  const [aulasSemMensalidade, setAulasSemMensalidade] = useState<any[]>(() => getStoredCache('dashboard_aulas_sem_mensalidade', []));
  const [driveStatus, setDriveStatus] = useState<any>(null);
  const [busca, setBusca] = useState('');

  // Sensor do Google Drive + retorno da conexão OAuth (?drive=ok)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const retorno = params.get('drive');
    if (retorno) {
      if (retorno === 'ok') toast.success('Google Drive conectado! Vídeos de treino liberados.');
      else toast.error(retorno === 'cancelado' ? 'Conexão com o Google cancelada.' : 'Não foi possível conectar o Google Drive. Tente novamente.');
      window.history.replaceState({}, '', window.location.pathname);
      setShowDriveModal(true);
    }
    apiFetch('/api/drive/status').then(r => r.ok ? r.json() : null).then(setDriveStatus).catch(() => {});
  }, []);
  const [loadingFeed] = useState(false);
  const [showModalAulas, setShowModalAulas] = useState(false);
  const [showModalFaturas, setShowModalFaturas] = useState(false);
  const [cancelModalAula, setCancelModalAula] = useState<any>(null);
  const [motivoCancelamento, setMotivoCancelamento] = useState('');

  const getQuintoDiaUtil = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = d.getMonth();
    let count = 0;
    let day = 1;
    while (count < 5) {
      const temp = new Date(year, month, day);
      const w = temp.getDay();
      if (w !== 0 && w !== 6) count++;
      if (count < 5) day++;
    }
    return new Date(year, month, day);
  };

  const loadAlerts = () => {
    Promise.all([
      apiFetch('/api/agenda/pendentes-passado').then(r => r.ok ? r.json() : null).catch(() => null),
      apiFetch('/api/dashboard/faturas-pendentes').then(r => r.ok ? r.json() : null).catch(() => null),
      apiFetch('/api/feed').then(r => r.ok ? r.json() : null).catch(() => null),
      apiFetch('/api/temporada-atual').then(r => r.ok ? r.json() : null).catch(() => null),
      apiFetch('/api/leads').then(r => r.ok ? r.json() : null).catch(() => null),
      apiFetch('/api/dashboard/alunos-em-atraso').then(r => r.ok ? r.json() : null).catch(() => null),
      apiFetch('/api/dashboard/aulas-sem-mensalidade').then(r => r.ok ? r.json() : null).catch(() => null)
    ]).then(([aulas, faturas, feedData, temp, leadsList, emAtraso, semMensalidade]) => {
      if (emAtraso && Array.isArray(emAtraso)) {
        setAlunosEmAtraso(emAtraso);
        setStoredCache('dashboard_alunos_em_atraso', emAtraso);
      }
      if (semMensalidade && Array.isArray(semMensalidade)) {
        setAulasSemMensalidade(semMensalidade);
        setStoredCache('dashboard_aulas_sem_mensalidade', semMensalidade);
      }
      if (aulas && Array.isArray(aulas)) {
        setAulasSemStatus(aulas);
        setStoredCache('dashboard_aulas_sem_status', aulas);
      }
      if (faturas && Array.isArray(faturas)) {
        setFaturasPendentes(faturas);
        setStoredCache('dashboard_faturas_pendentes', faturas);
      }
      if (feedData && Array.isArray(feedData)) {
        setFeed(feedData);
        setStoredCache('dashboard_feed', feedData);
      }
      if (temp) {
        setTemporada(temp);
        setStoredCache('dashboard_temporada', temp);
      }

      if (leadsList && Array.isArray(leadsList)) {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        const doMes = leadsList.filter((lead: any) => {
          const dateStr = lead.created_at || lead.data_criacao || lead.data_atualizacao;
          if (!dateStr) return false;
          const leadDate = new Date(dateStr);
          return leadDate.getFullYear() === currentYear && leadDate.getMonth() === currentMonth;
        });
        setLeadsDoMes(doMes);
        setStoredCache('dashboard_leads_mes', doMes);
      }

      const quintoDia = getQuintoDiaUtil();
      const hoje = new Date();
      hoje.setHours(0,0,0,0);
      quintoDia.setHours(0,0,0,0);

      // Regra dos modais: Apenas se for maior que zero
      // Os avisos aparecem no máximo uma vez por dia (antes reabriam a cada foco da janela)
      const chaveAviso = `acorde_aviso_dashboard_${new Date().toDateString()}`;
      let jaAvisado = false;
      try { jaAvisado = sessionStorage.getItem(chaveAviso) === '1' || localStorage.getItem(chaveAviso) === '1'; } catch {}
      if (!jaAvisado) {
        if (aulas && aulas.length > 0) {
          setShowModalAulas(true);
          try { localStorage.setItem(chaveAviso, '1'); } catch {}
        } else if (faturas && faturas.length > 0 && hoje.getTime() > quintoDia.getTime()) {
          setShowModalFaturas(true);
          try { localStorage.setItem(chaveAviso, '1'); } catch {}
        }
      }
    }).catch(err => console.warn('[Dashboard] Erro ao carregar alertas:', err));
  };

  const loadStats = () => {
    apiFetch('/api/dashboard/stats')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data) {
          setStats(data);
          setStoredCache('dashboard_stats', data);
        }
      })
      .catch(err => console.warn('[Dashboard] Erro ao carregar stats:', err));
  };

  useEffect(() => {
    loadAlerts();
    loadStats();

    if (window.innerWidth < 768) {
      navigate('/agenda', { replace: true });
      return;
    }

    const handleResume = () => {
      loadAlerts();
      loadStats();
    };

    window.addEventListener(APP_RESUMED_EVENT, handleResume);
    return () => {
      window.removeEventListener(APP_RESUMED_EVENT, handleResume);
    };
  }, []);

  const faturamento = stats?.receitaMensal ?? 0;
  const proximasAulas: any[] = stats?.proximasAulas ?? [];
  const alunosApp: any[] = stats?.alunosAppStatus ?? [];
  const matriculasPorCurso: any[] = stats?.matriculasPorCurso ?? [];
  const maxQtd = matriculasPorCurso.length > 0 ? Math.max(...matriculasPorCurso.map((m: any) => m.qtd)) : 10;

  const totalEmAtraso = alunosEmAtraso.reduce((acc: number, a: any) => acc + Number(a.total || 0), 0);
  const leadsEsperando = leadsDoMes.filter(leadEsperando).length;
  const leadsOrdenados = [...leadsDoMes].sort((a: any, b: any) => Number(leadEsperando(b)) - Number(leadEsperando(a)));
  const semApp = alunosApp.filter((a: any) => !a.ativo).length;

  const termo = semAcento(busca.trim());
  const resultadosBusca = termo.length >= 2
    ? alunosApp.filter((a: any) => semAcento(String(a.nome || '')).includes(termo)).slice(0, 8)
    : [];

  const agoraCuiaba = new Date();
  const hora = Number(new Intl.DateTimeFormat('pt-BR', { hour: 'numeric', hour12: false, timeZone: 'America/Cuiaba' }).format(agoraCuiaba));
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  const dataHoje = agoraCuiaba.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Cuiaba' });
  const primeiroNome = String(user?.nome || '').trim().split(/\s+/)[0] || '';

  const avisoBell = () => {
    if (aulasSemStatus.length > 0) setShowModalAulas(true);
    else if (faturasPendentes.length > 0) setShowModalFaturas(true);
    else toast.success('Nenhum aviso agora.');
  };

  return (
    <Pagina>
      {/* CABEÇALHO */}
      <header className="crm-header" style={{ alignItems: 'center' }}>
        <div className="min-w-0">
          <div className="crm-kicker">Início · {temporada.nome || 'Temporada'}</div>
          <h1 className="crm-title">{saudacao}{primeiroNome ? `, ${primeiroNome}` : ''}</h1>
          <p className="crm-subtitle first-letter:uppercase">{dataHoje}</p>
        </div>
        <div className="crm-actions flex-nowrap">
          {/* Busca de aluno (por nome, entre os alunos ativos) */}
          <div className="relative w-[260px] xl:w-[320px]">
            <label className="crm-search" style={{ minWidth: 0 }}>
              <Search size={18} />
              <input
                className="crm-input"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && resultadosBusca[0]) navigate(`/alunos/${resultadosBusca[0].id}`);
                  if (e.key === 'Escape') setBusca('');
                }}
                placeholder="Buscar aluno..."
              />
            </label>
            {termo.length >= 2 && (
              <div className="absolute right-0 left-0 top-[calc(100%+6px)] z-40 crm-card" style={{ padding: 6 }}>
                {resultadosBusca.length > 0 ? resultadosBusca.map((a: any) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => navigate(`/alunos/${a.id}`)}
                    className="w-full flex items-center gap-3 px-3 rounded-[12px] text-left hover:bg-[var(--crm-surface-2)]"
                    style={{ minHeight: 48 }}
                  >
                    <Avatar nome={a.nome} tamanho={32} />
                    <span className="truncate font-semibold">{a.nome}</span>
                  </button>
                )) : (
                  <p className="px-3 py-3 text-sm" style={{ color: 'var(--crm-muted)' }}>Nenhum aluno ativo com esse nome.</p>
                )}
                <button type="button" onClick={() => navigate('/alunos')} className="w-full px-3 text-left text-sm font-bold" style={{ minHeight: 44, color: 'var(--crm-ember)' }}>
                  Ver todos os alunos →
                </button>
              </div>
            )}
          </div>
          <Botao variante="ghost" onClick={() => setShowDriveModal(true)} title="Configurar Armazenamento no Google Drive">
            <HardDrive size={18} /> Google Drive
          </Botao>
          <Botao variante="ghost" className="crm-btn-icon relative" onClick={avisoBell} title="Avisos" aria-label="Avisos">
            <Bell size={19} />
            {(aulasSemStatus.length > 0 || faturasPendentes.length > 0) && (
              <span className="absolute top-2.5 right-3 w-2.5 h-2.5 rounded-full" style={{ background: 'var(--crm-orange)' }} />
            )}
          </Botao>
          <Botao
            variante="ghost"
            className="crm-btn-icon"
            onClick={() => toast('Dica: toque em qualquer número ou cartão para abrir a área dele.')}
            title="Ajuda"
            aria-label="Ajuda"
          >
            <HelpCircle size={19} />
          </Botao>
          <Avatar nome={user?.nome || 'A'} />
        </div>
      </header>

      {driveStatus && driveStatus.conectado && driveStatus.alerta && (
        <button
          type="button"
          onClick={() => setShowDriveModal(true)}
          className="crm-card w-full text-left flex items-center gap-4"
          style={{ background: 'var(--crm-red-soft)', borderColor: 'transparent', color: 'var(--crm-red)', paddingBlock: 14 }}
        >
          <HardDrive size={22} className="shrink-0" />
          <span className="flex-1">
            <span className="block font-bold">
              {driveStatus.alerta
                ? `Google Drive com ${driveStatus.usoPct}% de uso: apague vídeos antigos`
                : 'Google Drive não conectado: alunos não conseguem enviar vídeos de treino'}
            </span>
            <span className="block text-sm opacity-80">Toque para abrir o painel do Google Drive</span>
          </span>
          <ChevronRight size={20} />
        </button>
      )}

      {/* ATALHOS DO DIA */}
      <div className="flex flex-wrap gap-2.5">
        <Botao onClick={() => navigate('/agenda')}><CalendarCheck size={18} /> Marcar presença</Botao>
        <Botao variante="soft" onClick={() => navigate('/atendimento')}><UserPlus size={18} /> Novo lead</Botao>
        <Botao variante="soft" onClick={() => navigate('/remarketing')}><Megaphone size={18} /> Missão do dia</Botao>
        <Botao variante="soft" onClick={() => navigate('/financeiro')}><Wallet size={18} /> Registrar pagamento</Botao>
        <Botao variante="ghost" onClick={() => navigate('/reposicoes')}><RefreshCcw size={18} /> Reposições</Botao>
        <Botao variante="ghost" disabled title="Em breve"><Megaphone size={18} /> Enviar comunicado (em breve)</Botao>
        <Botao variante="ghost" disabled title="Em breve"><Package size={18} /> Estoque de instrumentos (em breve)</Botao>
      </div>

      {/* NÚMEROS DO DIA (uma fileira; toque abre a área) */}
      <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Bloco rotulo="Aulas hoje" valor={stats?.aulasHoje || 0} dica="Abrir agenda" icone={<Clock size={18} />} onClick={() => navigate('/agenda')} />
        <Bloco
          rotulo="Sem presença"
          valor={aulasSemStatus.length}
          dica={aulasSemStatus.length > 0 ? 'aulas passadas para marcar' : 'tudo marcado'}
          icone={<AlertTriangle size={18} />}
          cor={aulasSemStatus.length > 0 ? 'orange' : 'green'}
          onClick={() => navigate('/agenda')}
        />
        <Bloco
          rotulo="Leads do mês"
          valor={leadsDoMes.length}
          dica={`${leadsEsperando} em atendimento`}
          icone={<UserPlus size={18} />}
          onClick={() => navigate('/atendimento')}
        />
        <Bloco
          rotulo="Devendo"
          valor={alunosEmAtraso.length}
          dica={brlInteiro(totalEmAtraso)}
          icone={<AlertTriangle size={18} />}
          cor={alunosEmAtraso.length > 0 ? 'red' : 'green'}
          onClick={() => navigate('/financeiro')}
        />
        <Bloco rotulo="Alunos ativos" valor={stats?.totalAlunos || 0} dica={`${semApp} sem o app`} icone={<Users size={18} />} onClick={() => navigate('/alunos')} />
        <Bloco rotulo="Recebido no mês" valor={brlInteiro(faturamento)} dica="mensalidades pagas" icone={<Banknote size={18} />} cor="green" onClick={() => navigate('/financeiro')} />
      </div>

      {/* DIVULGAÇÃO DO DIA (marcar com um toque) */}
      <InicioDivulgacao />

      {/* AULAS DE HOJE + LEADS */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-start">
        <section className="crm-card flex flex-col" style={{ padding: 0 }}>
          <div className="crm-card-head" style={{ padding: '18px 20px 0' }}>
            <h2 className="crm-card-title"><Clock size={18} style={{ color: 'var(--crm-orange)' }} /> Aulas de hoje ({proximasAulas.length})</h2>
            <Botao variante="ghost" pequeno style={{ minHeight: 44 }} onClick={() => navigate('/agenda')}>Ver agenda completa <ChevronRight size={16} /></Botao>
          </div>
          {aulasSemStatus.length > 0 && (
            <button
              type="button"
              onClick={() => navigate('/agenda')}
              className="mx-5 mb-3 flex items-center gap-3 rounded-[12px] px-4 text-left text-sm font-bold"
              style={{ background: 'var(--crm-orange-soft)', color: 'var(--crm-ember)', minHeight: 48 }}
            >
              <AlertTriangle size={18} className="shrink-0" />
              <span className="flex-1">{aulasSemStatus.length} aula(s) passada(s) sem presença ou falta marcada</span>
              <ChevronRight size={18} />
            </button>
          )}
          {proximasAulas.length > 0 ? (
            <div className="overflow-y-auto max-h-[440px]">
              <table className="crm-table">
                <thead className="sticky top-0 z-[1]">
                  <tr><th>Hora</th><th>Aluno</th><th>Professor</th><th>Situação</th></tr>
                </thead>
                <tbody>
                  {proximasAulas.map((aula: any) => {
                    const nomeBruto = String(aula.nome || aula.aluno_nome || '?');
                    const experimental = aula.type === 'experimental' || nomeBruto.startsWith('[EXP]');
                    const nome = nomeBruto.replace(/^\[EXP\]\s*/, '');
                    const st = statusAula(aula.status);
                    return (
                      <tr key={`${aula.type || 'aula'}-${aula.id}`} className="cursor-pointer" onClick={() => navigate('/agenda')}>
                        <td className="font-extrabold whitespace-nowrap" style={{ fontFamily: 'var(--crm-display)', color: 'var(--crm-ember)' }}>{aula.horario}</td>
                        <td>
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="font-semibold truncate">{nome}</span>
                            {experimental && <Pilula cor="yellow">Experimental</Pilula>}
                          </span>
                          {(aula.instrumento || aula.curso_nome) && <span className="block text-xs" style={{ color: 'var(--crm-muted)' }}>{aula.instrumento || aula.curso_nome}</span>}
                        </td>
                        <td style={{ color: 'var(--crm-muted)' }}>{aula.professor_nome || '—'}</td>
                        <td><Pilula cor={st.cor}>{st.rotulo}</Pilula></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <Vazio titulo="Sem aulas agendadas hoje" texto="Aproveite para chamar leads e ex-alunos." />
          )}
        </section>

        <section className="crm-card flex flex-col" style={{ padding: 0 }}>
          <div className="crm-card-head" style={{ padding: '18px 20px 0' }}>
            <h2 className="crm-card-title"><UserPlus size={18} style={{ color: 'var(--crm-orange)' }} /> Leads deste mês ({leadsDoMes.length})</h2>
            <Botao variante="ghost" pequeno style={{ minHeight: 44 }} onClick={() => navigate('/atendimento')}>Atendimento <ChevronRight size={16} /></Botao>
          </div>
          {leadsEsperando > 0 && (
            <p className="px-5 mb-2 text-sm font-semibold" style={{ color: 'var(--crm-ember)' }}>
              {leadsEsperando} ainda em atendimento: responda primeiro estes.
            </p>
          )}
          {leadsDoMes.length > 0 ? (
            <div className="overflow-y-auto max-h-[440px] px-5 pb-2">
              <div className="crm-list">
                {leadsOrdenados.map((lead: any) => {
                  const d = lead.created_at || lead.data_criacao;
                  const dateStr = d ? new Date(d).toLocaleDateString('pt-BR') : '';
                  const st = statusLead(lead.status);
                  return (
                    <button key={lead.id} type="button" onClick={() => navigate('/atendimento')} className="crm-row w-full text-left">
                      <Avatar nome={lead.nome || 'Sem Nome'} tamanho={38} />
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold truncate">{lead.nome || 'Sem Nome'}</span>
                        <span className="block text-xs" style={{ color: 'var(--crm-muted)' }}>{dateStr}{lead.telefone ? ` · ${lead.telefone}` : ''}</span>
                      </span>
                      <Pilula cor={st.cor}>{st.rotulo}</Pilula>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <Vazio titulo="Nenhum lead recebido este mês" />
          )}
        </section>
      </div>

      {/* META DE MATRÍCULAS + EQUIPE (tempo real) */}
      <PainelMetaEquipe />

      {/* DINHEIRO: QUEM ESTÁ DEVENDO, PARCELAS E PLANOS ACABANDO */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 items-start">
        <section className="crm-card flex flex-col" style={{ padding: 0 }}>
          <div className="crm-card-head" style={{ padding: '18px 20px 0', marginBottom: 8 }}>
            <h2 className="crm-card-title"><AlertTriangle size={18} style={{ color: 'var(--crm-red)' }} /> Alunos em atraso ({alunosEmAtraso.length})</h2>
            <span className="font-extrabold shrink-0" style={{ fontFamily: 'var(--crm-display)', color: 'var(--crm-red)' }}>{brl(totalEmAtraso)}</span>
          </div>
          {alunosEmAtraso.length > 0 ? (
            <div className="overflow-y-auto max-h-[380px] px-5 pb-2">
              <div className="crm-list">
                {alunosEmAtraso.map((a: any) => (
                  <button key={a.aluno_id} type="button" onClick={() => navigate(`/alunos/${a.aluno_id}`)} className="crm-row w-full text-left">
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold truncate">{a.nome}</span>
                      <span className="block text-xs" style={{ color: 'var(--crm-muted)' }}>
                        {(a.parcelas || []).map((p: any) => `${p.referencia} ${brl(p.valor)}`).join(' • ')}
                      </span>
                    </span>
                    <span className="shrink-0 text-right flex flex-col items-end gap-1">
                      <span className="font-extrabold" style={{ color: 'var(--crm-red)' }}>{brl(a.total)}</span>
                      <Pilula cor="red" style={a.dias_atraso > 30 ? { background: 'var(--crm-red)', color: '#fff' } : undefined}>{a.dias_atraso} dias</Pilula>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Vazio titulo="Nenhum aluno em atraso 🎉" />
          )}
        </section>

        <section className="crm-card flex flex-col" style={{ padding: 0 }}>
          <div className="crm-card-head" style={{ padding: '18px 20px 0', marginBottom: 8 }}>
            <h2 className="crm-card-title"><Wallet size={18} style={{ color: 'var(--crm-orange)' }} /> Parcelas em atraso ({faturasPendentes.length})</h2>
          </div>
          {faturasPendentes.length > 0 ? (
            <div className="overflow-y-auto max-h-[380px] px-5 pb-2">
              <div className="crm-list">
                {faturasPendentes.map((fat: any) => (
                  <button
                    key={fat.id}
                    type="button"
                    onClick={() => { if (fat.aluno_id) navigate(`/alunos/${fat.aluno_id}`); }}
                    className="crm-row w-full text-left"
                  >
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold truncate">{fat.alunos?.nome}</span>
                      <span className="block text-xs" style={{ color: 'var(--crm-muted)' }}>
                        Vence: {String(fat.data_vencimento || '').split('-').reverse().join('/')}{fat.referencia ? ` · ${fat.referencia}` : ''}
                      </span>
                    </span>
                    <span className="shrink-0 text-right flex flex-col items-end gap-1">
                      <span className="font-extrabold" style={{ color: 'var(--crm-red)' }}>{brl(fat.valor)}</span>
                      <Pilula cor="red">{fat.status}</Pilula>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Vazio titulo="Nenhuma cobrança pendente." />
          )}
        </section>

        <section className="crm-card flex flex-col md:col-span-2 xl:col-span-1" style={{ padding: 0 }}>
          <div className="crm-card-head" style={{ padding: '18px 20px 0', marginBottom: 4 }}>
            <h2 className="crm-card-title"><Clock size={18} style={{ color: 'var(--crm-blue)' }} /> Sem mensalidade no mês que vem ({aulasSemMensalidade.length})</h2>
          </div>
          <p className="px-5 text-xs mb-1" style={{ color: 'var(--crm-muted)' }}>
            Têm aula este mês{aulasSemMensalidade[0]?.mes_atual ? ` (${aulasSemMensalidade[0].mes_atual})` : ''} e nenhuma mensalidade em {aulasSemMensalidade[0]?.proximo_mes || 'o mês que vem'}. Renove o plano ou gere as parcelas.
          </p>
          {aulasSemMensalidade.length > 0 ? (
            <div className="overflow-y-auto max-h-[380px] px-5 pb-2">
              <div className="crm-list">
                {aulasSemMensalidade.map((a: any) => (
                  <button key={a.aluno_id} type="button" onClick={() => navigate(`/alunos/${a.aluno_id}`)} className="crm-row w-full text-left">
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold truncate">{a.nome}</span>
                      <span className="block text-xs" style={{ color: 'var(--crm-muted)' }}>
                        {a.ultima_mensalidade ? `Última mensalidade: ${a.ultima_mensalidade}` : 'Nenhuma mensalidade gerada'}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-extrabold" style={{ color: 'var(--crm-blue)' }}>{a.aulas_neste_mes} {a.aulas_neste_mes === 1 ? 'aula' : 'aulas'}</span>
                      <span className="block text-xs" style={{ color: 'var(--crm-muted)' }}>neste mês</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Vazio titulo="Tudo certo ✅" texto="Todos os alunos com aula têm mensalidade no mês que vem." />
          )}
        </section>
      </div>

      {/* FEED + APP DOS ALUNOS */}
      <div className="grid gap-5 lg:grid-cols-2 items-start">
        <section className="crm-card flex flex-col" style={{ padding: 0 }}>
          <div className="crm-card-head" style={{ padding: '18px 20px 0', marginBottom: 8 }}>
            <h2 className="crm-card-title"><Activity size={18} style={{ color: 'var(--crm-orange)' }} /> Feed do CRM</h2>
          </div>
          <div className="overflow-y-auto max-h-[400px] px-5 pb-2">
            {loadingFeed ? (
              <p className="py-6 text-sm" style={{ color: 'var(--crm-muted)' }}>Carregando...</p>
            ) : feed.length === 0 ? (
              <Vazio titulo="Nenhuma atividade registrada ainda." />
            ) : (
              <div className="crm-list">
                {feed.map((at: any) => (
                  <div key={at.id} className="crm-row" style={{ alignItems: 'flex-start' }}>
                    <span className="text-xl leading-none pt-1 shrink-0">{at.icone || '🔔'}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm">{at.mensagem}</span>
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-xs" style={{ color: 'var(--crm-muted)' }}>
                        {at.tipo && <Pilula>{String(at.tipo).replace(/_/g, ' ')}</Pilula>}
                        {at.aluno_nome && <span className="font-semibold" style={{ color: 'var(--crm-ember)' }}>{at.aluno_nome}</span>}
                        <span>{new Date(at.created_at).toLocaleString('pt-BR')}</span>
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="crm-card flex flex-col" style={{ padding: 0 }}>
          <div className="crm-card-head" style={{ padding: '18px 20px 0', marginBottom: 8 }}>
            <h2 className="crm-card-title"><Smartphone size={18} style={{ color: 'var(--crm-orange)' }} /> App dos alunos</h2>
            <span className="text-sm font-semibold shrink-0" style={{ color: semApp > 0 ? 'var(--crm-red)' : 'var(--crm-green)' }}>
              {semApp > 0 ? `${semApp} sem o app` : 'todos com o app'}
            </span>
          </div>
          {alunosApp.length > 0 ? (
            <div className="overflow-y-auto max-h-[400px] px-5 pb-2">
              <div className="grid xl:grid-cols-2 gap-x-6">
                {alunosApp.map((aluno: any, idx: number) => (
                  <button
                    key={aluno.id ?? idx}
                    type="button"
                    onClick={() => { if (aluno.id) navigate(`/alunos/${aluno.id}`); }}
                    className="flex items-center justify-between gap-2 py-2 text-left"
                    style={{ borderBottom: '1px solid var(--crm-line)', minHeight: 48 }}
                  >
                    <span className="truncate text-sm font-semibold" title={aluno.nome}>{aluno.nome}</span>
                    <Pilula cor={aluno.ativo ? 'green' : 'red'}>{aluno.ativo ? 'Ativo' : 'Cobrar'}</Pilula>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Vazio titulo="Sem alunos cadastrados" />
          )}
        </section>
      </div>

      {/* MATRÍCULAS POR CURSO (só aparece quando houver dados) */}
      {matriculasPorCurso.length > 0 && (
        <section className="crm-card">
          <div className="crm-card-head">
            <h2 className="crm-card-title"><GraduationCap size={18} style={{ color: 'var(--crm-orange)' }} /> Matrículas por curso / instrumento</h2>
          </div>
          <div className="flex items-end gap-4 h-40 mb-2 pb-1" style={{ borderBottom: '1px solid var(--crm-line)' }}>
            {matriculasPorCurso.map((m: any, i: number) => {
              const heightPct = Math.max(5, (m.qtd / maxQtd) * 100);
              return (
                <div key={i} className="flex-1 h-full flex flex-col items-center justify-end gap-1" title={`${m.qtd} aluno${m.qtd !== 1 ? 's' : ''}`}>
                  <span className="text-xs font-bold">{m.qtd}</span>
                  <div className="w-full rounded-t-[10px]" style={{ height: `${heightPct}%`, background: 'var(--crm-orange)' }} />
                </div>
              );
            })}
          </div>
          <div className="flex gap-4">
            {matriculasPorCurso.map((m: any, i: number) => (
              <span key={i} className="flex-1 text-center text-xs truncate" style={{ color: 'var(--crm-muted)' }}>{m.curso}</span>
            ))}
          </div>
        </section>
      )}

      {/* POPUPS DE AVISO (STARTUP) */}
      <Janela
        aberta={showModalAulas}
        titulo={<><AlertTriangle size={20} style={{ color: 'var(--crm-orange)' }} /> Atenção</>}
        onFechar={() => setShowModalAulas(false)}
        largura={460}
        rodape={<>
          <Botao variante="ghost" onClick={() => setShowModalAulas(false)}>Ciente</Botao>
          <Botao onClick={() => { setShowModalAulas(false); navigate('/agenda'); }}>Abrir agenda</Botao>
        </>}
      >
        <p>
          Existem <b>{aulasSemStatus.length}</b> aulas no passado que não tiveram presença ou falta registradas. Marque na agenda para o salário dos professores ficar certo.
        </p>
      </Janela>

      <Janela
        aberta={!showModalAulas && showModalFaturas}
        titulo={<><Megaphone size={20} style={{ color: 'var(--crm-orange)' }} /> Cobranças pendentes</>}
        onFechar={() => setShowModalFaturas(false)}
        largura={460}
        rodape={<>
          <Botao variante="ghost" onClick={() => setShowModalFaturas(false)}>Ciente</Botao>
          <Botao onClick={() => { setShowModalFaturas(false); navigate('/financeiro'); }}>Abrir financeiro</Botao>
        </>}
      >
        <p>
          Lembrete: hoje já é do quinto dia útil em diante! Existem <b>{faturasPendentes.length}</b> parcelas de mensalidade em atraso. Não se esqueça de cobrar!
        </p>
      </Janela>

      {/* CANCEL/REPOSICAO MODAL (REUSED FROM AGENDA) */}
      <Janela
        aberta={!!cancelModalAula}
        titulo="Reposição?"
        onFechar={() => { setCancelModalAula(null); setMotivoCancelamento(''); }}
        largura={460}
        rodape={<>
          <Botao variante="ghost" onClick={() => { setCancelModalAula(null); setMotivoCancelamento(''); }}>Cancelar</Botao>
          <Botao
            onClick={() => {
              if (!motivoCancelamento.trim()) {
                toast.error('Informe o motivo!');
                return;
              }
              fetch(`/api/agenda/${cancelModalAula.id}/cancelar`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` },
                body: JSON.stringify({ reposicao: true, motivo_cancelamento: motivoCancelamento })
              }).then(() => {
                toast.success('Enviada para reposição!');
                loadAlerts();
                setCancelModalAula(null);
                setMotivoCancelamento('');
              });
            }}
          >
            Sim, enviar para reposição
          </Botao>
        </>}
      >
        <p>Deseja enviar esta aula para a fila de reposições do aluno?</p>
        <div>
          <label className="crm-label">Motivo / observação</label>
          <textarea
            value={motivoCancelamento}
            onChange={(e) => setMotivoCancelamento(e.target.value)}
            placeholder="Ex: Professor faltou, Atestado Médico..."
            className="crm-textarea"
            rows={2}
          />
        </div>
      </Janela>

      {/* MODAL CONFIGURAÇÃO GOOGLE DRIVE */}
      <GoogleDriveModal isOpen={showDriveModal} onClose={() => setShowDriveModal(false)} />
    </Pagina>
  );
}
