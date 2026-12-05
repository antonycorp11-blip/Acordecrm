import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, HelpCircle, Search, AlertTriangle, Megaphone, Sparkles, Clock, Plus, ChevronRight, HardDrive, BarChart3, Smartphone, Receipt, Activity } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { FeedAtividades } from '../components/FeedAtividades';
import { GoogleDriveModal } from '../components/GoogleDriveModal';
import { PainelMetaEquipe } from '../components/dashboard/PainelMetaEquipe';
import { DivulgacaoDoDia } from '../components/DivulgacaoDoDia';
import { getStoredCache, setStoredCache, APP_RESUMED_EVENT, apiFetch } from '../services/apiClient';
import '../styles/crm-pages.css';
import './Dashboard.css';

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
  const [loadingFeed, setLoadingFeed] = useState(false);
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
          const dateStr = lead.created_at || lead.data_atualizacao;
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
    
    const handleResume = () => {
      loadAlerts();
      loadStats();
    };

    window.addEventListener(APP_RESUMED_EVENT, handleResume);
    return () => {
      window.removeEventListener(APP_RESUMED_EVENT, handleResume);
    };
  }, []);

  const proximasAulas = stats?.proximasAulas ?? [];
  const alunosApp = stats?.alunosAppStatus ?? [];
  const matriculasPorCurso = stats?.matriculasPorCurso ?? [];
  const maxQtd = matriculasPorCurso.length > 0 ? Math.max(1, ...matriculasPorCurso.map((m: any) => m.qtd)) : 1;

  const dotColors = ['bg-green-500', 'bg-orange-500', 'bg-red-500'];

  return (
    <div className="crm-page dashboard-page">

      {/* TOP BAR */}
      <header className="crm-page-header dashboard-header">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="crm-page-title">
            Painel
          </h1>
          <span className="crm-badge">{temporada.nome}</span>
        </div>
        <div className="crm-search dashboard-search">
          <Search className="w-4 h-4 text-[#8e7164]" />
          <input placeholder="Buscar aluno ou aula..." aria-label="Buscar aluno ou aula" />
        </div>
        <div className="crm-actions">
          <button 
            onClick={() => setShowDriveModal(true)}
            className="crm-button crm-button-primary"
            title="Configurar Armazenamento no Google Drive"
          >
            <HardDrive className="w-3.5 h-3.5" /> Google Drive
          </button>
          <button className="crm-button" aria-label="Notificações"><Bell className="w-5 h-5" /></button>
          <button className="crm-button" aria-label="Ajuda"><HelpCircle className="w-5 h-5" /></button>
          <div className="w-9 h-9 rounded-full border-2 border-[#ff6b00] bg-[#ff6b00] flex items-center justify-center text-white font-black text-sm">
            {(user?.nome || 'A').charAt(0).toUpperCase()}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="crm-page-body dashboard-body">

        {driveStatus && driveStatus.conectado && driveStatus.alerta && (
          <button
            onClick={() => setShowDriveModal(true)}
            className={`w-full text-left flex items-center gap-3 p-4 border-4 border-black shadow-[4px_4px_0_#000] ${driveStatus.alerta ? 'bg-red-600 text-white' : 'bg-yellow-300 text-black'}`}
          >
            <HardDrive className="w-6 h-6 shrink-0" />
            <div className="flex-1">
              <p className="font-black text-xs uppercase">
                {driveStatus.alerta
                  ? `Google Drive com ${driveStatus.usoPct}% de uso: apague vídeos antigos`
                  : 'Google Drive não conectado: alunos não conseguem enviar vídeos de treino'}
              </p>
              <p className="text-[10px] font-bold opacity-80 uppercase">Toque para abrir o painel do Google Drive</p>
            </div>
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        <PainelMetaEquipe />
        <DivulgacaoDoDia compacto />

        <div className="dashboard-grid dashboard-kpis">
          <section className="crm-card dashboard-kpi">
            <h2>Alunos ativos</h2>
            <strong>{stats?.totalAlunos || 0}</strong>
          </section>
          <section className="crm-card dashboard-kpi">
            <h2>Aulas de hoje</h2>
            <strong>{stats?.aulasHoje || 0}</strong>
          </section>

          {/* Alunos PWA Ativos */}
          <div className="crm-card p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <p className="crm-section-title">App dos alunos</p>
              <Smartphone size={20} aria-hidden="true" />
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-2 max-h-48 custom-scrollbar">
              {alunosApp.length > 0 ? alunosApp.map((aluno: any, idx: number) => (
                <div key={idx} className={`crm-card-fill rounded px-3 py-2 flex items-center justify-between gap-2 border-2 ${aluno.ativo ? 'border-emerald-500' : 'border-red-500'}`}>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="crm-ink text-xs font-black truncate" title={aluno.nome}>{aluno.nome}</span>
                  </div>
                  <span className={`text-xs font-black uppercase px-1.5 py-0.5 rounded shrink-0 ${aluno.ativo ? 'bg-emerald-100 text-emerald-800 border border-emerald-400' : 'bg-red-100 text-red-800 border border-red-400'}`}>
                    {aluno.ativo ? 'ATIVO' : 'COBRAR'}
                  </span>
                </div>
              )) : (
                <div className="crm-muted text-sm text-center mt-5">Sem alunos cadastrados</div>
              )}
            </div>
          </div>
        </div>

        {/* DESTAQUES FINANCEIROS: ATRASOS E AULAS SEM MENSALIDADE */}
        <div className="dashboard-grid dashboard-grid-two">
          <div className="crm-card dashboard-widget flex flex-col overflow-hidden" style={{ maxHeight: 360 }}>
            <div className="dashboard-widget-header">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-white" />
                <p className="text-white text-[11px] font-black uppercase tracking-widest">Alunos em atraso ({alunosEmAtraso.length})</p>
              </div>
              <span className="text-white font-black text-sm">
                R$ {alunosEmAtraso.reduce((acc, a) => acc + Number(a.total || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
              {alunosEmAtraso.length > 0 ? alunosEmAtraso.map((a) => (
                <button
                  key={a.aluno_id}
                  onClick={() => navigate(`/alunos/${a.aluno_id}`)}
                  className="w-full text-left flex items-center justify-between crm-card-fill p-3 border crm-line rounded-lg  hover:bg-[var(--app-alt)] transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold crm-ink text-sm truncate">{a.nome}</p>
                    <p className="text-xs font-bold crm-muted uppercase">
                      {(a.parcelas || []).map((p: any) => `${p.referencia} R$ ${Number(p.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`).join(' • ')}
                    </p>
                  </div>
                  <div className="shrink-0 text-right ml-2">
                    <p className="font-black text-red-600 text-sm">R$ {Number(a.total).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    <p className={`text-xs font-black uppercase px-1 rounded border inline-block ${a.dias_atraso > 30 ? 'bg-red-600 text-white border-red-800' : 'bg-red-100 text-red-800 border-red-300'}`}>
                      {a.dias_atraso} dias
                    </p>
                  </div>
                </button>
              )) : (
                <div className="h-full flex items-center justify-center crm-muted text-xs font-black uppercase text-center py-6">Nenhum aluno em atraso.</div>
              )}
            </div>
          </div>

          <div className="crm-card dashboard-widget flex flex-col overflow-hidden" style={{ maxHeight: 360 }}>
            <div className="dashboard-widget-header">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-white" />
                <p className="text-white text-[11px] font-black uppercase tracking-widest">Sem mensalidade no mês que vem ({aulasSemMensalidade.length})</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
              <p className="text-xs font-bold crm-muted uppercase">
                Têm aula este mês{aulasSemMensalidade[0]?.mes_atual ? ` (${aulasSemMensalidade[0].mes_atual})` : ''} e nenhuma mensalidade em {aulasSemMensalidade[0]?.proximo_mes || 'o mês que vem'}. Renove o plano ou gere as parcelas.
              </p>
              {aulasSemMensalidade.length > 0 ? aulasSemMensalidade.map((a) => (
                <button
                  key={a.aluno_id}
                  onClick={() => navigate(`/alunos/${a.aluno_id}`)}
                  className="w-full text-left flex items-center justify-between crm-card-fill p-3 border crm-line rounded-lg  hover:bg-[var(--app-alt)] transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold crm-ink text-sm truncate">{a.nome}</p>
                    <p className="text-xs font-bold crm-muted uppercase">
                      {a.ultima_mensalidade ? `Última mensalidade: ${a.ultima_mensalidade}` : 'Nenhuma mensalidade gerada'}
                    </p>
                  </div>
                  <div className="shrink-0 text-right ml-2">
                    <p className="font-black text-violet-700 text-sm">{a.aulas_neste_mes} {a.aulas_neste_mes === 1 ? 'aula' : 'aulas'}</p>
                    <p className="text-xs font-black uppercase crm-muted">neste mês</p>
                  </div>
                </button>
              )) : (
                <div className="h-full flex items-center justify-center crm-muted text-xs font-black uppercase text-center py-6">Todos os alunos com aula têm mensalidade no mês que vem.</div>
              )}
            </div>
          </div>
        </div>

        {/* MIDDLE ROW: ALERTAS, FATURAS E FEED */}
        <div className="dashboard-grid">
          {/* LEADS RECEBIDOS WIDGET */}
          <div className="crm-card dashboard-widget flex flex-col overflow-hidden" style={{ maxHeight: 350 }}>
            <div className="dashboard-widget-header">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-black" />
                <p className="text-black text-[11px] font-black uppercase tracking-widest">Leads Recebidos (Mês)</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col custom-scrollbar">
              <div className="flex flex-col items-center justify-center border-b-2 border-black/10 pb-4 mb-4 shrink-0">
                <span className="text-xs font-black crm-muted uppercase tracking-widest mb-1">Total do Mês</span>
                <div className="text-5xl font-black crm-accent italic leading-none">{leadsDoMes.length}</div>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {leadsDoMes.slice(0, 15).map((lead) => {
                  const dateStr = lead.created_at ? new Date(lead.created_at).toLocaleDateString('pt-BR') : '';
                  return (
                    <div key={lead.id} className="crm-card-fill p-2.5 border crm-line rounded-lg flex items-center justify-between ">
                      <div className="min-w-0 flex-1">
                        <p className="font-black text-black text-xs uppercase truncate">{lead.nome || 'Sem Nome'}</p>
                        <p className="text-xs crm-muted font-black uppercase">{dateStr} • {lead.telefone}</p>
                      </div>
                      <span className={`text-xs px-1.5 py-0.5 border border-black font-black uppercase rounded shrink-0 ml-2 ${
                        lead.status === 'finalizado' ? 'bg-black text-white' : 'bg-[#feccba] text-black'
                      }`}>
                        {lead.status === 'finalizado' ? 'Encerrado' : 'Ativo'}
                      </span>
                    </div>
                  );
                })}
                {leadsDoMes.length === 0 && (
                  <div className="h-full flex items-center justify-center crm-muted text-xs font-black uppercase text-center mt-6">
                    Nenhum lead recebido este mês
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* FATURAS WIDGET */}
          <div className="crm-card dashboard-widget flex flex-col overflow-hidden" style={{ maxHeight: 350 }}>
            <div className="dashboard-widget-header">
              <div className="flex items-center gap-2">
                <Receipt size={20} aria-hidden="true" />
                <p className="text-white text-[11px] font-black uppercase tracking-widest">Parcelas em atraso ({faturasPendentes.length})</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {faturasPendentes.length > 0 ? faturasPendentes.map(fat => (
                <div key={fat.id} className="flex items-center justify-between crm-card-fill p-3 border crm-line rounded-lg ">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold crm-ink text-sm truncate">{fat.alunos?.nome}</p>
                    <p className="text-xs font-bold crm-muted uppercase">Vence: {fat.data_vencimento.split('-').reverse().join('/')}</p>
                  </div>
                  <div className="shrink-0 text-right ml-2">
                    <p className="font-black text-red-600 text-sm">R$ {fat.valor}</p>
                    <p className="text-xs font-black uppercase bg-red-100 text-red-800 px-1 rounded border border-red-300 inline-block">{fat.status}</p>
                  </div>
                </div>
              )) : (
                <div className="h-full flex items-center justify-center crm-muted text-xs font-black uppercase text-center">Nenhuma cobrança pendente.</div>
              )}
            </div>
          </div>
          
          {/* FEED DE ATIVIDADES WIDGET */}
          <div className="crm-card dashboard-widget flex flex-col overflow-hidden" style={{ maxHeight: 350 }}>
            <div className="dashboard-widget-header">
              <div className="flex items-center gap-2">
                <Activity size={20} aria-hidden="true" />
                <p className="text-white text-[11px] font-black uppercase tracking-widest">Feed do CRM</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              <FeedAtividades atividades={feed} loading={loadingFeed} />
            </div>
          </div>
        </div>

        {/* BOTTOM ROW */}
        <div className="dashboard-grid dashboard-grid-two">

          <section className="crm-card">
            <div className="dashboard-widget-header">
              <BarChart3 size={20} aria-hidden="true" />
              <h2>Matrículas por curso</h2>
            </div>
            <div className="dashboard-chart">
              {matriculasPorCurso.length > 0 ? matriculasPorCurso.map((m: any, i: number) => (
                <div key={i} className="dashboard-chart-row">
                  <span>{m.curso}</span>
                  <div className="crm-track" aria-hidden="true">
                    <div style={{ width: `${(m.qtd / maxQtd) * 100}%` }} />
                  </div>
                  <strong>{m.qtd}</strong>
                </div>
              )) : <p className="crm-muted">Sem dados de cursos</p>}
            </div>
          </section>

          {/* Próximas Aulas */}
          <div className="crm-card dashboard-widget overflow-hidden">
            <div className="dashboard-widget-header">
              <Clock className="w-4 h-4 text-[#7b5647]" />
              <p className="crm-ink text-[11px] font-black uppercase tracking-widest">PRÓXIMAS AULAS</p>
            </div>
            <div className="divide-y-2 divide-[#f8ddd2] min-h-[150px] flex flex-col">
              {proximasAulas.length > 0 ? proximasAulas.slice(0, 3).map((aula: any, i: number) => (
                <div key={aula.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="w-9 h-9 rounded border-2 border-[#7b5647] bg-[#feccba] flex items-center justify-center crm-ink font-black text-xs shrink-0">
                    {(aula.nome || aula.aluno_nome || '?').charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="crm-ink text-xs font-black truncate">{aula.nome || aula.aluno_nome} – {aula.instrumento || aula.curso_nome || 'Aula'}</p>
                    <p className="crm-accent text-xs font-black">{aula.horario} • {aula.sala || 'Sala'}</p>
                  </div>
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotColors[i % 3]}`}></div>
                </div>
              )) : (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center opacity-40">
                  <p className="text-xs font-black crm-ink uppercase tracking-widest">Sem aulas<br />agendadas hoje</p>
                </div>
              )}
            </div>
            <button
              onClick={() => navigate('/agenda')}
              className="w-full py-3 border-t-2 border-[#7b5647] crm-ink text-xs font-black uppercase tracking-widest hover:bg-[#ff6b00] hover:text-white transition-all"
            >
              VER AGENDA COMPLETA
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="dashboard-footer crm-actions">
        <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded border-2 border-[#5a4136] text-[#fff8f6] text-xs font-black uppercase tracking-widest hover:border-[#ff6b00] hover:text-[#ff6b00] transition-all">
          <Plus className="w-4 h-4" /> Registrar Pagamento
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded text-white text-xs font-black uppercase tracking-widest pressable-btn" style={{ background: '#ff6b00', border: '2px solid #261812' }}>
          <Megaphone className="w-4 h-4" /> Enviar Comunicado
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded border-2 border-[#5a4136] text-[#fff8f6] text-xs font-black uppercase tracking-widest hover:border-[#ff6b00] hover:text-[#ff6b00] transition-all">
          Estoque: Instrum...
        </button>
        <button className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-xl shrink-0" style={{ background: '#ff6b00', border: '3px solid #261812', boxShadow: '3px 3px 0 #261812' }}>
          +
        </button>
      </div>
{/* POPUPS DE AVISO (STARTUP) */}
      {showModalAulas && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[9999]">
          <div className="bg-[#ffeb3b] border-4 border-black p-6 w-full max-w-sm font-['Space_Mono'] shadow-[8px_8px_0_#000] relative">
            <div className="w-12 h-12 bg-black text-[#ffeb3b] rounded-full flex items-center justify-center absolute -top-6 -left-6 border-4 border-black shadow-[4px_4px_0_#000]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black uppercase text-black mb-4 mt-2">Atenção!</h3>
            <p className="text-sm font-bold text-black mb-6 uppercase">
              Existem {aulasSemStatus.length} aulas no passado que não tiveram presença ou falta registradas. Por favor, resolva no painel da tela inicial.
            </p>
            <button 
              onClick={() => setShowModalAulas(false)}
              className="w-full px-4 py-3 bg-black text-[#ffeb3b] border-4 border-black font-black uppercase shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none hover:bg-[#333]"
            >
              Ciente
            </button>
          </div>
        </div>
      )}

      {!showModalAulas && showModalFaturas && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[9999]">
          <div className="bg-[#ff6b00] border-4 border-black p-6 w-full max-w-sm font-['Space_Mono'] shadow-[8px_8px_0_#000] relative">
            <div className="w-12 h-12 bg-black text-[#ff6b00] rounded-full flex items-center justify-center absolute -top-6 -left-6 border-4 border-black shadow-[4px_4px_0_#000]">
              <Megaphone className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black uppercase text-white mb-4 mt-2">Cobranças Pendentes</h3>
            <p className="text-sm font-bold text-white mb-6 uppercase">
              Lembrete: Hoje já é do quinto dia útil em diante! Existem {faturasPendentes.length} alunos com mensalidade pendente ou próxima. Não se esqueça de cobrar!
            </p>
            <button 
              onClick={() => setShowModalFaturas(false)}
              className="w-full px-4 py-3 bg-white text-black border-4 border-black font-black uppercase shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none hover:bg-gray-200"
            >
              Ciente
            </button>
          </div>
        </div>
      )}

      {/* CANCEL/REPOSICAO MODAL (REUSED FROM AGENDA) */}
      {cancelModalAula && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-white border-4 border-black p-6 w-full max-w-sm font-['Space_Mono'] shadow-[8px_8px_0_#000]">
            <h3 className="text-xl font-black uppercase text-black mb-4">Reposição?</h3>
            <p className="text-xs font-bold text-black mb-4 uppercase">
              Deseja enviar esta aula para a fila de reposições do aluno?
            </p>
            <div className="mb-6">
              <label className="block text-[10px] font-black text-black uppercase mb-2">Motivo / Observação:</label>
              <textarea 
                value={motivoCancelamento}
                onChange={(e) => setMotivoCancelamento(e.target.value)}
                placeholder="Ex: Professor faltou, Atestado Médico..."
                className="w-full bg-[#f4f4f5] border-2 border-black p-3 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#ff6b00]"
                rows={2}
              />
            </div>
            <div className="flex flex-col gap-3">
              <button 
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
                className="w-full px-4 py-3 bg-green-500 text-black border-4 border-black font-black uppercase shadow-[4px_4px_0_#000] active:translate-y-1 hover:bg-green-400"
              >
                SIM (Reposição)
              </button>
              <button 
                onClick={() => { setCancelModalAula(null); setMotivoCancelamento(''); }}
                className="w-full mt-4 text-[#8e7164] font-bold text-sm uppercase hover:text-black"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIGURAÇÃO Google Drive */}
      <GoogleDriveModal isOpen={showDriveModal} onClose={() => setShowDriveModal(false)} />
    </div>
  );
}
