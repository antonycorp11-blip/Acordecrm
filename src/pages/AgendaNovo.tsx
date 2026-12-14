import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, HelpCircle, Search, ChevronLeft, ChevronRight, Zap, Users, AlertTriangle, Trash2, RefreshCcw, LogOut, Check, X, MessageCircle, CalendarClock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Pagina, CabecalhoPagina, Cartao, Pilula, Filtros, Botao, Vazio, Janela } from '../components/crm/ui';
import { statusAula, estiloBlocoAula, ehExperimental, ehAulaEncerrada, LEGENDA_STATUS } from '../components/crm/agendaStatus';

const DIAS_DB = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const DIA_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const HOURS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00'];

export default function Agenda() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.rescheduleAula) {
      setReschedulingAula(location.state.rescheduleAula);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const [professores, setProfessores] = useState<any[]>([]);
  const [aulas, setAulas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [diaOffset, setDiaOffset] = useState(0);
  const [navType, setNavType] = useState<'dia' | 'semana'>('dia');
  const [selectedProfessor, setSelectedProfessor] = useState<string>('todos');
  const [confirmedMsgIds, setConfirmedMsgIds] = useState<Set<number>>(new Set());
  const [selectedAula, setSelectedAula] = useState<any>(null);
  const [cancelModalAula, setCancelModalAula] = useState<any>(null);

  const [motivoCancelamento, setMotivoCancelamento] = useState('');
  const [menuPos, setMenuPos] = useState<{x: number, y: number} | null>(null);
  const [reschedulingAula, setReschedulingAula] = useState<any>(null);
  const [mousePos, setMousePos] = useState({x: 0, y: 0});
  const [isDragging, setIsDragging] = useState(false);
  // Tablet/PC (visual novo): semana inteira, aula aberta na janela e salvamento de status
  const [aulasSemana, setAulasSemana] = useState<any[]>([]);
  const [carregandoSemana, setCarregandoSemana] = useState(false);
  const [aulaAberta, setAulaAberta] = useState<any>(null);
  const [salvandoStatus, setSalvandoStatus] = useState(false);

  const currentBaseDate = new Date();
  currentBaseDate.setDate(currentBaseDate.getDate() + diaOffset);
  
  const getDisplayDate = (offset: number) => {
    const d = new Date(currentBaseDate);
    d.setDate(d.getDate() + offset);
    return d;
  };

  const mesAno = currentBaseDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).toUpperCase().replace(' DE ', ' ');

  const fetchAulas = () => {
    const token = localStorage.getItem('acorde_token');
    const headers = { Authorization: `Bearer ${token}` };
    const start = format(getDisplayDate(0), 'yyyy-MM-dd');
    
    setLoading(true);
    Promise.all([
      fetch(`/api/professores?_t=${Date.now()}`, { headers: { ...headers, 'Cache-Control': 'no-cache, no-store, must-revalidate' } }).then(r => r.ok ? r.json() : []),
      fetch(`/api/agenda?date=${start}&_t=${Date.now()}`, { headers: { ...headers, 'Cache-Control': 'no-cache, no-store, must-revalidate' } }).then(r => r.ok ? r.json() : []),
    ]).then(([profs, ag]) => {
      setProfessores(Array.isArray(profs) ? profs : []);
      setAulas(Array.isArray(ag) ? ag : []);
    }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAulas();
  }, [diaOffset]);

  // Map aula to grid position - suporta horários exatos e fracionados (ex: 18:30 no slot de 18:00)
  const getAulaForProfHour = (profId: number, hour: string) => {
    const targetDate = format(currentBaseDate, 'yyyy-MM-dd');
    const hourPrefix = hour.substring(0, 2);
    return aulas.filter(a => {
      const h = (a.horario || '').substring(0, 5);
      const d = a.data ? a.data.split('T')[0] : '';
      const aHourPrefix = h.substring(0, 2);
      return Number(a.professor_id) === Number(profId) && (h === hour || aHourPrefix === hourPrefix) && d === targetDate;
    });
  };

  // Color based on tipo/status
  const getAulaColor = (aula: any) => {
    if (aula.status === 'cancelada' || aula.status === 'falta' || aula.status === 'falta_aluno') {
      return { bg: '#ef4444', border: '#7f1d1d', text: '#ffffff' }; // Vermelho para canceladas/faltas
    }
    if (aula.status === 'realizada' || aula.status === 'presente') return { bg: '#22c55e', border: '#14532d', text: '#ffffff' }; // Verde
    if (aula.status === 'a_repor' || aula.status === 'reposicao') return { bg: '#f59e0b', border: '#78350f', text: '#000000' }; // Âmbar Reposição
    if (aula.status === 'confirmada') return { bg: '#3b82f6', border: '#1e3a8a', text: '#ffffff' }; // Azul
    if (aula.type === 'experimental' || aula.tipo === 'experimental') return { bg: '#fef08a', border: '#a16207', text: '#713f12' }; // Amarelo
    return { bg: '#ff6b00', border: '#261812', text: '#fff' };
  };


  const handleDragStart = (e: React.DragEvent, aula: any) => {
    e.dataTransfer.setData('aulaId', aula.id);
    setIsDragging(true);
  };

  const handleDrop = async (e: React.DragEvent, profId: string, horario: string) => {
    e.preventDefault();
    setIsDragging(false);
    const aulaId = e.dataTransfer.getData('aulaId');
    if (!aulaId) return;

    try {
      const res = await fetch(`/api/agenda/${aulaId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('acorde_token')}`
        },
        body: JSON.stringify({ 
          professor_id: profId, 
          horario,
          data: format(currentBaseDate, 'yyyy-MM-dd')
        })
      });

      if (res.ok) {
        toast.success('Aula remarcada!');
        fetchAulas();
      }
    } catch (err) {
      toast.error('Erro ao remarcar aula');
    }
  };

  const handleAulaClick = (e: React.MouseEvent, aula: any) => {
    e.stopPropagation();
    const x = e.clientX;
    let y = e.clientY;
    if (y > window.innerHeight - 250) {
      y = window.innerHeight - 250;
    }
    setMenuPos({ x, y });
    setSelectedAula(aula);
  };

  const handleSlotClick = async (e: React.MouseEvent, profId: string, horario: string) => {
    if (!reschedulingAula) return;
    e.stopPropagation();
    
    try {
      const res = await fetch(`/api/agenda/${reschedulingAula.id}`, { 
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('acorde_token')}`
        },
        body: JSON.stringify({ 
          professor_id: profId, 
          horario,
          data: format(currentBaseDate, 'yyyy-MM-dd')
        })
      });

      if (res.ok) {
        toast.success('Aula reagendada com sucesso!');
        fetchAulas();
      } else {
        toast.error('Erro ao reagendar aula');
      }
    } catch (err) {
      toast.error('Erro ao remarcar aula');
    } finally {
      setReschedulingAula(null);
    }
  };

  useEffect(() => {
    const handleClickOutside = () => setSelectedAula(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!reschedulingAula) return;
    const handleMouseMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [reschedulingAula]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReschedulingAula(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ============================================================
  // TABLET / PC (>= 768px): visual novo. O celular continua com o bloco antigo acima (md:hidden).
  // ============================================================
  const authJson = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` });
  const hojeMeiaNoite = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const offsetDe = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return Math.round((x.getTime() - hojeMeiaNoite().getTime()) / 86400000); };
  const dataDaAula = (a: any) => String(a.data || '').split('T')[0];
  const horaDaAula = (a: any) => String(a.horario || '').substring(0, 5);
  const idOriginal = (a: any) => a.originalId ?? String(a.id).replace(/^[a-z]+-/, '');

  const inicioSemana = (() => {
    const d = new Date(currentBaseDate);
    const dow = d.getDay();
    d.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1));
    return d;
  })();
  const chaveSemana = format(inicioSemana, 'yyyy-MM-dd');
  const diasDaSemana = Array.from({ length: 7 }, (_, i) => { const d = new Date(inicioSemana); d.setDate(d.getDate() + i); return d; });

  const fetchSemana = () => {
    const fim = new Date(inicioSemana);
    fim.setDate(fim.getDate() + 6);
    setCarregandoSemana(true);
    fetch(`/api/agenda?start=${chaveSemana}&end=${format(fim, 'yyyy-MM-dd')}&_t=${Date.now()}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}`, 'Cache-Control': 'no-cache, no-store, must-revalidate' }
    })
      .then(r => r.ok ? r.json() : [])
      .then(d => setAulasSemana(Array.isArray(d) ? d : []))
      .catch(console.error)
      .finally(() => setCarregandoSemana(false));
  };

  useEffect(() => {
    if (navType === 'semana') fetchSemana();
  }, [chaveSemana, navType]);

  const recarregar = () => {
    fetchAulas();
    if (navType === 'semana') fetchSemana();
  };

  const montarMensagemWhats = (aula: any) => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = format(tomorrow, 'yyyy-MM-dd');
    const datePart = aula.data || '';
    const parts = datePart.split('-');
    let dateText = 'hoje';
    const isToday = datePart === todayStr;
    const isTomorrow = datePart === tomorrowStr;
    if (isToday) dateText = 'hoje';
    else if (isTomorrow) dateText = 'amanhã';
    else if (parts.length === 3) {
      const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      const weekday = dateObj.toLocaleDateString('pt-BR', { weekday: 'long' });
      const dayMonth = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      dateText = `no dia ${dayMonth} (${weekday})`;
    }
    const hour = parseInt((aula.horario || '00:00:00').substring(0, 2), 10);
    const isMorning = hour < 12;
    const timeText = `${dateText} às ${(aula.horario || '').substring(0, 5)}${!isToday && !isTomorrow ? '' : (isMorning ? ' da manhã' : '')}`;
    const name = (aula.aluno_nome || 'Aluno(a)').split(' ')[0];
    return `Olá ${name}, tudo bem? Passando para confirmar a sua aula ${timeText}. Podemos aguardar sua presença?`;
  };

  const confirmarNoWhats = (aula: any) => {
    const msg = montarMensagemWhats(aula);
    navigator.clipboard?.writeText(msg).catch(() => {});
    toast.success('Mensagem de confirmação copiada!');
    const phoneClean = (aula.telefone || '').replace(/\D/g, '');
    if (phoneClean) {
      setConfirmedMsgIds(prev => new Set(prev).add(aula.id));
      window.open(`https://api.whatsapp.com/send?phone=55${phoneClean}&text=${encodeURIComponent(msg)}`, '_blank');
    } else {
      toast.error('Telefone do aluno não cadastrado.');
    }
  };

  const confirmarAula = (aula: any) => {
    if (aula.status === 'confirmada') { toast.info('Esta aula já está confirmada.'); return; }
    if (!window.confirm('Confirmar esta aula para o professor? Ele recebe um aviso no aplicativo.')) return;
    fetch(`/api/agenda/${aula.id}/confirmar`, { method: 'POST', headers: { 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` } })
      .then(res => {
        if (res.ok) { toast.success('Aula confirmada!'); setAulaAberta(null); recarregar(); }
        else toast.error('Erro ao confirmar aula.');
      });
  };

  const pedirConfirmacao = (aula: any) => {
    fetch(`/api/agenda/${aula.id}/solicitar-confirmacao`, { method: 'POST', headers: { 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` } })
      .then(res => {
        if (res.ok) { toast.success('Pedido de confirmação enviado ao aluno.'); setAulaAberta(null); recarregar(); }
        else toast.error('Erro ao pedir confirmação.');
      });
  };

  const abrirPerfil = (aula: any) => {
    if (ehExperimental(aula)) {
      navigate('/atendimento');
      toast.info('Edite o lead na tela de Atendimento.');
    } else {
      navigate(`/alunos/${aula.aluno_id}`);
    }
  };

  // Ações rápidas: realizada / aluno faltou (com "Desfazer" que volta o status anterior)
  const marcarStatus = async (aula: any, status: 'realizada' | 'falta_aluno') => {
    const anterior = aula.status || 'pendente';
    setSalvandoStatus(true);
    try {
      const res = await fetch(`/api/aulas/${idOriginal(aula)}/status`, {
        method: 'PATCH', headers: authJson(), body: JSON.stringify({ status, type: aula.type })
      });
      if (!res.ok) throw new Error();
      setAulaAberta(null);
      recarregar();
      toast.success(status === 'realizada' ? `Aula de ${(aula.aluno_nome || 'aluno').split(' ')[0]} marcada como realizada.` : `Falta de ${(aula.aluno_nome || 'aluno').split(' ')[0]} registrada.`, {
        duration: 8000,
        action: {
          label: 'Desfazer',
          onClick: () => {
            fetch(`/api/aulas/${idOriginal(aula)}/status`, { method: 'PATCH', headers: authJson(), body: JSON.stringify({ status: anterior, type: aula.type }) })
              .then(r => { if (r.ok) { toast.success('Desfeito.'); recarregar(); } else toast.error('Não foi possível desfazer.'); });
          }
        }
      });
    } catch {
      toast.error('Não foi possível salvar. Tente de novo.');
    } finally {
      setSalvandoStatus(false);
    }
  };

  const moverAula = async (aulaId: string, body: { data: string; horario: string; professor_id?: any }) => {
    try {
      const res = await fetch(`/api/agenda/${aulaId}`, { method: 'PATCH', headers: authJson(), body: JSON.stringify(body) });
      if (res.ok) { toast.success('Aula remarcada!'); recarregar(); }
      else toast.error('Erro ao remarcar aula');
    } catch {
      toast.error('Erro ao remarcar aula');
    }
  };

  const soltarNoQuadro = (e: React.DragEvent, dataStr: string, horario: string, profId?: any) => {
    e.preventDefault();
    setIsDragging(false);
    const aulaId = e.dataTransfer.getData('aulaId');
    if (!aulaId) return;
    moverAula(aulaId, profId !== undefined ? { professor_id: profId, horario, data: dataStr } : { horario, data: dataStr });
  };

  const tocarHorario = (dataStr: string, horario: string, profId?: any) => {
    if (!reschedulingAula) return;
    const id = reschedulingAula.id;
    setReschedulingAula(null);
    moverAula(id, profId !== undefined ? { professor_id: profId, horario, data: dataStr } : { horario, data: dataStr });
  };

  const estaDisponivel = (prof: any, dia: Date, h: string) => {
    const disp = prof?.disponibilidade;
    if (!disp) return false;
    const nomeDia = DIAS_DB[dia.getDay()];
    if (Array.isArray(disp) || typeof disp === 'string') return disp.includes(`${nomeDia}-${h}`);
    const lista = disp[nomeDia];
    return Array.isArray(lista) && lista.includes(h);
  };

  const porProfessor = (a: any) => selectedProfessor === 'todos' || String(a.professor_id) === selectedProfessor;
  const dataBaseStr = format(currentBaseDate, 'yyyy-MM-dd');
  const aulasDia = aulas.filter(a => dataDaAula(a) === dataBaseStr);
  const fonteVisao = navType === 'semana' ? aulasSemana : aulasDia;
  const aulasVisao = fonteVisao.filter(porProfessor);
  const carregandoVisao = navType === 'semana' ? carregandoSemana : loading;

  const profsComAula = professores.filter(p => fonteVisao.some(a => String(a.professor_id) === String(p.id)));
  const colunasProf = professores.filter(p =>
    (selectedProfessor === 'todos' || String(p.id) === selectedProfessor) &&
    (aulasDia.some(a => String(a.professor_id) === String(p.id)) || HOURS.some(h => estaDisponivel(p, currentBaseDate, h)))
  );
  const temDomingo = aulasSemana.some(a => new Date(dataDaAula(a) + 'T12:00:00').getDay() === 0);
  const diasVisiveis = temDomingo ? diasDaSemana : diasDaSemana.slice(0, 6);

  const contagem = {
    total: aulasVisao.length,
    pendentes: aulasVisao.filter(a => statusAula(a).cor === 'orange').length,
    ok: aulasVisao.filter(a => statusAula(a).cor === 'green').length,
    faltas: aulasVisao.filter(a => statusAula(a).cor === 'red').length,
    repor: aulasVisao.filter(a => statusAula(a).cor === 'blue').length,
  };

  const ehHoje = diaOffset === 0;
  const tituloVisao = navType === 'semana'
    ? `Semana de ${format(diasVisiveis[0], 'dd/MM')} a ${format(diasVisiveis[diasVisiveis.length - 1], 'dd/MM')}`
    : (ehHoje ? 'Aulas de hoje' : currentBaseDate.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }));
  const subtituloVisao = navType === 'semana'
    ? 'Toque no dia para ver o quadro por professor. Toque na aula para marcar presença, falta ou reposição.'
    : `${currentBaseDate.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })} · toque na aula para ver todas as ações`;

  const aulasNaHora = (lista: any[], h: string) => lista
    .filter(a => horaDaAula(a).substring(0, 2) === h.substring(0, 2))
    .sort((a, b) => horaDaAula(a).localeCompare(horaDaAula(b)));

  const nomeCurto = (a: any) => {
    const nome = a.aluno_nome && a.aluno_nome !== 'Aula Experimental' ? a.aluno_nome : (ehExperimental(a) ? 'Experimental' : 'Aluno');
    return nome.split(' ').slice(0, 2).join(' ');
  };

  const renderBloco = (aula: any, compacto?: boolean) => {
    const st = statusAula(aula);
    const riscada = st.cor === 'red';
    const prof = professores.find(p => String(p.id) === String(aula.professor_id));
    const podeMarcar = !compacto && !ehAulaEncerrada(aula);
    return (
      <div
        key={aula.id}
        role="button"
        tabIndex={0}
        draggable={!reschedulingAula && !riscada}
        onDragStart={(e) => handleDragStart(e, aula)}
        onDragEnd={() => setIsDragging(false)}
        onClick={(e) => { e.stopPropagation(); setAulaAberta(aula); }}
        onKeyDown={(e) => { if (e.key === 'Enter') setAulaAberta(aula); }}
        className="w-full text-left rounded-xl px-2.5 py-2 cursor-pointer transition-[filter] hover:brightness-95"
        style={{ ...estiloBlocoAula(aula), opacity: reschedulingAula ? 0.55 : 1, minHeight: 44 }}
        title={`${horaDaAula(aula)} · ${aula.aluno_nome || 'Aula'} · ${st.rotulo}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-bold tabular-nums" style={{ color: 'var(--crm-muted)' }}>{horaDaAula(aula)}</span>
          <span className="text-[11px] font-bold truncate" style={{ color: `var(--crm-${st.cor})` }}>{st.rotulo}</span>
        </div>
        <div className={`font-bold leading-tight truncate ${compacto ? 'text-[13px]' : 'text-[14px]'} ${riscada ? 'line-through opacity-70' : ''}`}>{nomeCurto(aula)}</div>
        {(compacto && prof) || ehExperimental(aula) || confirmedMsgIds.has(aula.id) ? (
          <div className="flex flex-wrap items-center gap-1 mt-1">
            {compacto && prof && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: 'var(--crm-muted)' }}>
                <span className="w-2 h-2 rounded-full" style={{ background: prof.cor_agenda || 'var(--crm-orange)' }} />
                {String(prof.nome || '').split(' ')[0]}
              </span>
            )}
            {ehExperimental(aula) && <Pilula cor="yellow" style={{ padding: '1px 8px', fontSize: '.7rem' }}>Experimental</Pilula>}
            {confirmedMsgIds.has(aula.id) && <Pilula cor="green" style={{ padding: '1px 8px', fontSize: '.7rem' }}>WhatsApp enviado</Pilula>}
          </div>
        ) : null}
        {podeMarcar && (
          <div className="flex gap-1.5 mt-2">
            <button type="button" disabled={salvandoStatus} onClick={(e) => { e.stopPropagation(); marcarStatus(aula, 'realizada'); }}
              className="flex-1 h-11 rounded-full grid place-items-center text-white disabled:opacity-50" style={{ background: 'var(--crm-green)' }}
              title="Aula realizada" aria-label="Marcar aula realizada"><Check className="w-5 h-5" /></button>
            <button type="button" disabled={salvandoStatus} onClick={(e) => { e.stopPropagation(); marcarStatus(aula, 'falta_aluno'); }}
              className="flex-1 h-11 rounded-full grid place-items-center text-white disabled:opacity-50" style={{ background: 'var(--crm-red)' }}
              title="Aluno faltou" aria-label="Marcar falta do aluno"><X className="w-5 h-5" /></button>
            {!ehExperimental(aula) && (
              <button type="button" onClick={(e) => { e.stopPropagation(); setCancelModalAula(aula); }}
                className="flex-1 h-11 rounded-full grid place-items-center text-white" style={{ background: 'var(--crm-blue)' }}
                title="Mandar para reposição" aria-label="Mandar para reposição"><RefreshCcw className="w-4 h-4" /></button>
            )}
          </div>
        )}
      </div>
    );
  };

  const celulaVazia = (livre: boolean) => (
    reschedulingAula
      ? <div className="h-11 rounded-xl grid place-items-center text-[12px] font-bold" style={{ border: '2px dashed var(--crm-orange)', color: 'var(--crm-ember)' }}>Pôr aqui</div>
      : livre
        ? <div className="h-11 rounded-xl grid place-items-center text-[12px] font-semibold" style={{ background: 'var(--crm-surface-2)', color: 'var(--crm-muted)' }}>Livre</div>
        : null
  );

  const thSticky: React.CSSProperties = { position: 'sticky', top: 0, zIndex: 3, padding: '10px 12px' };
  const colHora: React.CSSProperties = { position: 'sticky', left: 0, zIndex: 2, background: 'var(--crm-surface-2)', padding: '10px 8px', width: 64, verticalAlign: 'top' };

  const visaoTablet = (
    <div className="hidden md:block">
      <Pagina>
        <CabecalhoPagina
          kicker="Aulas"
          titulo={<span className="capitalize">{tituloVisao}</span>}
          subtitulo={subtituloVisao}
          acoes={
            <>
              <Botao variante="ghost" className="crm-btn-icon" aria-label={navType === 'semana' ? 'Semana anterior' : 'Dia anterior'} onClick={() => setDiaOffset(o => o - (navType === 'semana' ? 7 : 1))}><ChevronLeft className="w-5 h-5" /></Botao>
              <Botao variante={ehHoje ? 'principal' : 'ghost'} onClick={() => setDiaOffset(0)}>Hoje</Botao>
              <Botao variante="ghost" className="crm-btn-icon" aria-label={navType === 'semana' ? 'Próxima semana' : 'Próximo dia'} onClick={() => setDiaOffset(o => o + (navType === 'semana' ? 7 : 1))}><ChevronRight className="w-5 h-5" /></Botao>
              <input
                type="date"
                className="crm-input"
                style={{ width: 170 }}
                aria-label="Ir para a data"
                value={dataBaseStr}
                onChange={(e) => { if (e.target.value) setDiaOffset(offsetDe(new Date(e.target.value + 'T12:00:00'))); }}
              />
            </>
          }
        />

        {reschedulingAula && (
          <div className="crm-card flex flex-wrap items-center gap-3" style={{ background: 'var(--crm-blue-soft)', borderColor: 'transparent' }}>
            <CalendarClock className="w-6 h-6" style={{ color: 'var(--crm-blue)' }} />
            <div className="flex-1 min-w-[220px]">
              <strong>Remarcando a aula de {reschedulingAula.aluno_nome || 'aluno'}</strong>
              <p className="text-sm" style={{ color: 'var(--crm-muted)' }}>Escolha o dia acima e toque em “Pôr aqui” no horário desejado.</p>
            </div>
            <Botao variante="ghost" onClick={() => setReschedulingAula(null)}>Cancelar remarcação</Botao>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Filtros<'dia' | 'semana'>
            opcoes={[{ valor: 'dia', rotulo: 'Dia' }, { valor: 'semana', rotulo: 'Semana' }]}
            valor={navType}
            onChange={setNavType}
          />
          <span className="w-px h-8" style={{ background: 'var(--crm-line)' }} />
          <div className="flex-1 min-w-0">
            <Filtros<string>
              opcoes={[{ valor: 'todos', rotulo: 'Todos os professores' }, ...profsComAula.map(p => ({
                valor: String(p.id),
                rotulo: String(p.nome || '').split(' ')[0],
                qtd: fonteVisao.filter(a => String(a.professor_id) === String(p.id)).length,
              }))]}
              valor={selectedProfessor}
              onChange={setSelectedProfessor}
            />
          </div>
        </div>

        <div className="crm-card flex flex-wrap items-center gap-x-8 gap-y-3" style={{ paddingBlock: 14 }}>
          <div><span className="crm-stat-label">Aulas</span><div className="text-2xl font-extrabold" style={{ fontFamily: 'var(--crm-display)' }}>{contagem.total}</div></div>
          <div><span className="crm-stat-label">Pendentes</span><div className="text-2xl font-extrabold" style={{ fontFamily: 'var(--crm-display)', color: 'var(--crm-orange)' }}>{contagem.pendentes}</div></div>
          <div><span className="crm-stat-label">Confirmadas / realizadas</span><div className="text-2xl font-extrabold" style={{ fontFamily: 'var(--crm-display)', color: 'var(--crm-green)' }}>{contagem.ok}</div></div>
          <div><span className="crm-stat-label">Faltas / canceladas</span><div className="text-2xl font-extrabold" style={{ fontFamily: 'var(--crm-display)', color: 'var(--crm-red)' }}>{contagem.faltas}</div></div>
          <div><span className="crm-stat-label">Reposições</span><div className="text-2xl font-extrabold" style={{ fontFamily: 'var(--crm-display)', color: 'var(--crm-blue)' }}>{contagem.repor}</div></div>
          <div className="ml-auto flex flex-wrap gap-2">
            {LEGENDA_STATUS.map(l => <Pilula key={l.cor} cor={l.cor}>{l.rotulo}</Pilula>)}
          </div>
        </div>

        {carregandoVisao ? (
          <Cartao><Vazio titulo="Carregando aulas..." /></Cartao>
        ) : navType === 'dia' ? (
          colunasProf.length === 0 ? (
            <Cartao><Vazio titulo="Nenhuma aula neste dia" texto="Use as setas ou a data acima para ver outro dia." /></Cartao>
          ) : (
            <div className="crm-table-wrap" style={{ maxHeight: 'calc(100dvh - 250px)', minHeight: 360, overflow: 'auto' }}>
              <table className="crm-table" style={{ tableLayout: 'fixed', minWidth: 64 + colunasProf.length * 190 }}>
                <colgroup>
                  <col style={{ width: 64 }} />
                  {colunasProf.map(p => <col key={p.id} />)}
                </colgroup>
                <thead>
                  <tr>
                    <th style={{ ...thSticky, left: 0, zIndex: 4 }}>Hora</th>
                    {colunasProf.map(p => (
                      <th key={p.id} style={thSticky}>
                        <span className="inline-flex items-center gap-2" style={{ textTransform: 'none', letterSpacing: 0, fontSize: '.9rem', color: 'var(--crm-ink)' }}>
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ background: p.cor_agenda || 'var(--crm-orange)' }} />
                          <span className="truncate">{String(p.nome || '').split(' ')[0]}</span>
                          <span style={{ color: 'var(--crm-muted)', fontWeight: 600 }}>{aulasDia.filter(a => String(a.professor_id) === String(p.id)).length}</span>
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {HOURS.map(h => (
                    <tr key={h}>
                      <td style={colHora}><span className="font-bold tabular-nums text-sm">{h}</span></td>
                      {colunasProf.map(p => {
                        const lista = aulasNaHora(aulasDia.filter(a => String(a.professor_id) === String(p.id)), h);
                        return (
                          <td
                            key={p.id}
                            style={{ padding: 6, verticalAlign: 'top', cursor: reschedulingAula ? 'pointer' : undefined, background: isDragging ? 'var(--crm-orange-soft)' : undefined }}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => soltarNoQuadro(e, dataBaseStr, h, p.id)}
                            onClick={() => tocarHorario(dataBaseStr, h, p.id)}
                          >
                            <div className="flex flex-col gap-1.5">
                              {lista.map(a => renderBloco(a))}
                              {lista.length === 0 && celulaVazia(estaDisponivel(p, currentBaseDate, h))}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="crm-table-wrap" style={{ maxHeight: 'calc(100dvh - 250px)', minHeight: 360, overflow: 'auto' }}>
            <table className="crm-table" style={{ tableLayout: 'fixed', minWidth: 64 + diasVisiveis.length * 150 }}>
              <colgroup>
                <col style={{ width: 64 }} />
                {diasVisiveis.map(d => <col key={d.toISOString()} />)}
              </colgroup>
              <thead>
                <tr>
                  <th style={{ ...thSticky, left: 0, zIndex: 4 }}>Hora</th>
                  {diasVisiveis.map(d => {
                    const dStr = format(d, 'yyyy-MM-dd');
                    const qtd = aulasVisao.filter(a => dataDaAula(a) === dStr).length;
                    const hoje = dStr === format(new Date(), 'yyyy-MM-dd');
                    return (
                      <th key={dStr} style={{ ...thSticky, padding: 6 }}>
                        <button
                          type="button"
                          onClick={() => { setDiaOffset(offsetDe(d)); setNavType('dia'); }}
                          className="w-full rounded-xl px-2 py-1.5 text-left"
                          style={{ minHeight: 44, background: hoje ? 'var(--crm-ink)' : 'transparent', color: hoje ? '#f9f2e6' : 'var(--crm-ink)', textTransform: 'none', letterSpacing: 0 }}
                          title="Ver este dia por professor"
                        >
                          <span className="block text-[12px] font-bold opacity-75">{DIA_CURTO[d.getDay()]}</span>
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="text-lg font-extrabold" style={{ fontFamily: 'var(--crm-display)' }}>{format(d, 'dd/MM')}</span>
                            <span className="text-[12px] font-semibold opacity-75">{qtd} {qtd === 1 ? 'aula' : 'aulas'}</span>
                          </span>
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {HOURS.map(h => (
                  <tr key={h}>
                    <td style={colHora}><span className="font-bold tabular-nums text-sm">{h}</span></td>
                    {diasVisiveis.map(d => {
                      const dStr = format(d, 'yyyy-MM-dd');
                      const lista = aulasNaHora(aulasVisao.filter(a => dataDaAula(a) === dStr), h);
                      return (
                        <td
                          key={dStr}
                          style={{ padding: 6, verticalAlign: 'top', cursor: reschedulingAula ? 'pointer' : undefined, background: isDragging ? 'var(--crm-orange-soft)' : undefined }}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => soltarNoQuadro(e, dStr, h)}
                          onClick={() => tocarHorario(dStr, h)}
                        >
                          <div className="flex flex-col gap-1.5">
                            {lista.map(a => renderBloco(a, true))}
                            {lista.length === 0 && celulaVazia(false)}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Pagina>

      {/* Janela da aula: ações rápidas e demais ações */}
      <Janela
        aberta={!!aulaAberta}
        titulo={aulaAberta ? (aulaAberta.aluno_nome || (ehExperimental(aulaAberta) ? 'Aula experimental' : 'Aula')) : ''}
        onFechar={() => setAulaAberta(null)}
        largura={560}
      >
        {aulaAberta && (() => {
          const a = aulaAberta;
          const st = statusAula(a);
          const prof = professores.find(p => String(p.id) === String(a.professor_id));
          const dataTxt = dataDaAula(a) ? new Date(dataDaAula(a) + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }) : '';
          return (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Pilula cor={st.cor}>{st.rotulo}</Pilula>
                {ehExperimental(a) && <Pilula cor="yellow">Experimental</Pilula>}
                {confirmedMsgIds.has(a.id) && <Pilula cor="green">WhatsApp enviado</Pilula>}
              </div>
              <p style={{ color: 'var(--crm-muted)' }}>
                <span className="capitalize">{dataTxt}</span> às <strong style={{ color: 'var(--crm-ink)' }}>{horaDaAula(a)}</strong>
                {' · '}Prof. {prof ? String(prof.nome || '').split(' ')[0] : (a.professor_nome || '?')}
                {a.curso_nome ? ` · ${a.curso_nome}` : ''}
              </p>

              <div>
                <span className="crm-label">Como foi a aula?</span>
                <div className="grid grid-cols-3 gap-2">
                  <Botao disabled={salvandoStatus} onClick={() => marcarStatus(a, 'realizada')} style={{ background: 'var(--crm-green)' }}><Check className="w-5 h-5" /> Realizada</Botao>
                  <Botao variante="danger" disabled={salvandoStatus} onClick={() => marcarStatus(a, 'falta_aluno')}><X className="w-5 h-5" /> Aluno faltou</Botao>
                  {!ehExperimental(a) ? (
                    <Botao onClick={() => { setAulaAberta(null); setCancelModalAula(a); }} style={{ background: 'var(--crm-blue-soft)', color: 'var(--crm-blue)' }}><RefreshCcw className="w-4 h-4" /> Reposição</Botao>
                  ) : <span />}
                </div>
              </div>

              <div>
                <span className="crm-label">Confirmar com o aluno</span>
                <div className="flex flex-wrap gap-2">
                  <Botao variante="whatsapp" onClick={() => { confirmarNoWhats(a); setAulaAberta(null); }}><MessageCircle className="w-5 h-5" /> Confirmar no WhatsApp</Botao>
                  <Botao variante="soft" onClick={() => confirmarAula(a)}><Zap className="w-4 h-4" /> Confirmar aula</Botao>
                  {a.type === 'regular' && <Botao variante="ghost" onClick={() => pedirConfirmacao(a)}><Bell className="w-4 h-4" /> Pedir confirmação no app</Botao>}
                </div>
              </div>

              <div>
                <span className="crm-label">Mais</span>
                <div className="flex flex-wrap gap-2">
                  <Botao variante="ghost" onClick={() => abrirPerfil(a)}><Users className="w-4 h-4" /> {ehExperimental(a) ? 'Editar lead' : 'Perfil do aluno'}</Botao>
                  <Botao variante="ghost" onClick={() => { setReschedulingAula(a); setAulaAberta(null); }}><CalendarClock className="w-4 h-4" /> Remarcar</Botao>
                  <Botao variante="danger" onClick={() => { setCancelModalAula(a); setAulaAberta(null); }}><Trash2 className="w-4 h-4" /> Cancelar aula</Botao>
                </div>
              </div>
            </>
          );
        })()}
      </Janela>

      {/* Janela de cancelar / mandar para reposição */}
      <Janela
        aberta={!!cancelModalAula}
        titulo={cancelModalAula ? `Cancelar aula de ${(cancelModalAula.aluno_nome || 'aluno').split(' ')[0]}?` : ''}
        onFechar={() => { setCancelModalAula(null); setMotivoCancelamento(''); }}
        largura={520}
        rodape={cancelModalAula ? (
          <>
            <Botao variante="ghost" onClick={() => { setCancelModalAula(null); setMotivoCancelamento(''); }}>Voltar</Botao>
            <Botao
              variante="danger"
              onClick={() => {
                fetch(`/api/agenda/${cancelModalAula.id}/cancelar`, {
                  method: 'PATCH', headers: authJson(), body: JSON.stringify({ reposicao: false })
                }).then(() => {
                  toast.success('Aula cancelada (registrada como falta).');
                  recarregar();
                  setCancelModalAula(null); setMotivoCancelamento('');
                });
              }}
            >Registrar como falta</Botao>
            <Botao
              onClick={() => {
                if (!motivoCancelamento.trim()) { toast.error('Escreva o motivo para mandar para reposição.'); return; }
                fetch(`/api/agenda/${cancelModalAula.id}/cancelar`, {
                  method: 'PATCH', headers: authJson(), body: JSON.stringify({ reposicao: true, motivo_cancelamento: motivoCancelamento })
                }).then(() => {
                  toast.success('Aula enviada para a fila de reposição.');
                  recarregar();
                  setCancelModalAula(null); setMotivoCancelamento('');
                });
              }}
              style={{ background: 'var(--crm-blue)' }}
            ><RefreshCcw className="w-4 h-4" /> Mandar para reposição</Botao>
          </>
        ) : undefined}
      >
        <p style={{ color: 'var(--crm-muted)' }}>
          {cancelModalAula && ehExperimental(cancelModalAula)
            ? 'Esta é uma aula experimental: ao cancelar, ela sai da agenda.'
            : 'Mande a aula para a fila de reposições (o aluno repõe depois) ou registre como falta.'}
        </p>
        <label>
          <span className="crm-label">Motivo (obrigatório para reposição)</span>
          <textarea
            className="crm-textarea"
            rows={3}
            value={motivoCancelamento}
            onChange={(e) => setMotivoCancelamento(e.target.value)}
            placeholder="Ex.: professor faltou, atestado médico..."
          />
        </label>
      </Janela>
    </div>
  );

  return (
    <>
    {/* CELULAR (< 768px): visual antigo, sem mudanças */}
    <div className="flex flex-col flex-1 h-screen overflow-hidden md:hidden" style={{ background: '#1a0f0a', fontFamily: "'Space Mono', monospace" }}>

      {/* TOP BAR */}
      <header className="flex items-center gap-4 px-6 pt-12 pb-4 md:pt-4 border-b-4 border-[#3d2d26] shrink-0" style={{ background: '#1a0f0a' }}>
        <div className="flex items-center gap-3 flex-1">
          <h1 className="text-white font-black text-lg tracking-widest uppercase truncate max-w-[120px] md:max-w-none">STUDIO CRM</h1>
          <span className="text-[#ff6b00] font-black text-lg tracking-widest uppercase ml-2 hidden md:inline">| AGENDA</span>
        </div>
        <div className="hidden md:flex items-center gap-2 bg-[#261812] border-2 border-[#5a4136] rounded px-3 py-2 flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#8e7164]" />
          <input placeholder="Buscar aluno ou professor..." className="bg-transparent text-sm text-[#fff8f6] placeholder:text-[#8e7164] outline-none flex-1" style={{ fontFamily: "'Space Mono', monospace" }} />
        </div>
        <div className="flex items-center gap-3">
          <button className="hidden md:block text-[#8e7164] hover:text-white"><Bell className="w-5 h-5" /></button>
          <button className="hidden md:block text-[#8e7164] hover:text-white"><HelpCircle className="w-5 h-5" /></button>
          <button 
            onClick={() => { logout(); navigate('/login'); }}
            className="md:hidden flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded border-2 border-red-800 text-[10px] font-black uppercase tracking-wider hover:bg-red-700 active:translate-y-0.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Sair
          </button>
          <div className="hidden md:flex w-9 h-9 rounded-full border-2 border-[#ff6b00] bg-[#ff6b00] items-center justify-center text-white font-black text-sm">
            {(user?.nome || 'A').charAt(0).toUpperCase()}
          </div>
        </div>
      </header>

      {/* CALENDAR CONTAINER */}
      <div className="flex-1 overflow-hidden p-4">
        <div className="h-full rounded-lg overflow-hidden flex flex-col" style={{ border: '4px solid #261812', boxShadow: '6px 6px 0 #000' }}>

          {/* Calendar Header */}
          <div className="flex items-center justify-between px-5 py-3 shrink-0" style={{ background: '#ff6b00', borderBottom: '3px solid #261812' }}>
            <div className="flex items-center gap-2">
              <span className="text-white text-[10px] font-black">📅</span>
              <span className="text-white font-black text-sm uppercase tracking-widest">QUADRO DE HORÁRIOS - {diaOffset === 0 ? 'HOJE' : getDisplayDate(0).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded-sm"></div>
              <div className="w-4 h-4 bg-yellow-500 rounded-sm"></div>
              <div className="w-4 h-4 bg-green-500 rounded-sm"></div>
            </div>
          </div>

          {/* Nav + Legend */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 px-5 py-3 shrink-0" style={{ background: '#fff8f6', borderBottom: '3px solid #261812' }}>
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* DIA / SEMANA TOGGLE */}
              <div className="flex bg-[#261812] border-2 border-black p-0.5 rounded shadow-[3px_3px_0_#000] mr-4">
                <button 
                  onClick={() => setNavType('dia')}
                  className={`px-3 py-1 rounded text-[9px] font-black uppercase transition-all ${navType === 'dia' ? 'bg-[#ff6b00] text-white shadow-[1px_1px_0_#000]' : 'text-[#8e7164] hover:text-white'}`}
                >
                  Dia
                </button>
                <button 
                  onClick={() => setNavType('semana')}
                  className={`px-3 py-1 rounded text-[9px] font-black uppercase transition-all ${navType === 'semana' ? 'bg-[#ff6b00] text-white shadow-[1px_1px_0_#000]' : 'text-[#8e7164] hover:text-white'}`}
                >
                  Semana
                </button>
              </div>

              <button
                onClick={() => setDiaOffset(o => o - (navType === 'semana' ? 7 : 1))}
                className="px-4 py-2 rounded font-black text-xs uppercase text-[#261812] border-2 border-[#7b5647] hover:bg-[#feccba] transition-all"
              >
                Anterior
              </button>
              <button
                onClick={() => setDiaOffset(0)}
                className="px-5 py-2 rounded font-black text-xs uppercase text-white"
                style={{ background: '#261812', border: '2px solid #261812' }}
              >
                Hoje
              </button>
              <button
                onClick={() => setDiaOffset(o => o + (navType === 'semana' ? 7 : 1))}
                className="px-4 py-2 rounded font-black text-xs uppercase text-[#261812] border-2 border-[#7b5647] hover:bg-[#feccba] transition-all"
              >
                Próximo
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
              <span className="border-2 border-[#261812] rounded px-3 py-1 font-black text-xs text-[#261812] uppercase">{mesAno}</span>
              <div className="flex items-center gap-4 ml-4 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                <button
                  onClick={() => setSelectedProfessor('todos')}
                  className="flex items-center gap-2 text-xs font-black uppercase tracking-wider whitespace-nowrap"
                >
                  <div className={`w-4 h-4 rounded-full border-2 ${selectedProfessor === 'todos' ? 'bg-[#ff6b00] border-[#ff6b00]' : 'border-[#7b5647]'}`}></div>
                  <span className="text-[#261812]">TODOS</span>
                </button>
                {professores.map(p => {
                  const hasClassesToday = aulas.some(a => a.professor_id === p.id);
                  if (!hasClassesToday) return null;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setSelectedProfessor(p.id.toString())}
                      className="flex items-center gap-2 text-xs font-black uppercase tracking-wider whitespace-nowrap"
                    >
                      <div className={`w-4 h-4 rounded-full border-2 ${selectedProfessor === p.id.toString() ? 'bg-[#ff6b00] border-[#ff6b00]' : 'border-[#7b5647]'}`}></div>
                      <span className="text-[#261812]">{p.nome.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Grid */}
          <div className="flex-1 overflow-auto" style={{ background: '#ffeae1' }}>
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <span className="text-[#7b5647] font-black uppercase text-sm animate-pulse">Carregando agenda...</span>
              </div>
            ) : (
              <>
              {/* VISÃO MOBILE (Cards) */}
              <div className="md:hidden flex flex-col gap-4 p-4 min-h-full">
                {aulas.length > 0 ? (
                  [...aulas]
                    .filter(a => selectedProfessor === 'todos' || a.professor_id.toString() === selectedProfessor)
                    .sort((a, b) => (a.horario || '').localeCompare(b.horario || ''))
                    .map(aula => {
                    const c = getAulaColor(aula);
                    const prof = professores.find(p => p.id === aula.professor_id);
                    const isMsgSent = confirmedMsgIds.has(aula.id);
                    const isCancelada = aula.status === 'cancelada' || aula.status === 'falta' || aula.status === 'falta_aluno';
                    return (
                      <div 
                        key={aula.id} 
                        className={`p-5 border-4 border-black shadow-[6px_6px_0_#000] cursor-pointer hover:bg-[#ffeae1] active:translate-y-1 active:shadow-[2px_2px_0_#000] transition-all ${isCancelada ? 'bg-red-50 border-red-900' : isMsgSent ? 'bg-yellow-300' : 'bg-white'}`}
                        onClick={(e) => {
                           e.stopPropagation();
                           if (selectedAula?.id === aula.id) {
                               setSelectedAula(null);
                           } else {
                               setSelectedAula(aula);
                           }
                        }}
                      >
                        <div className="flex justify-between items-center mb-3">
                           <span className={`font-black text-2xl uppercase ${isCancelada ? 'text-red-700 line-through' : 'text-black'}`}>{aula.horario ? aula.horario.substring(0, 5) : '--:--'}</span>
                           <span 
                             className={`text-[10px] uppercase font-black px-2 py-1 border-2 border-black shadow-[2px_2px_0_#000] ${aula.status !== 'confirmada' && !isCancelada ? 'cursor-pointer hover:scale-105 active:scale-95 transition-transform' : ''}`}
                             style={{ background: c.bg, color: c.text }}
                             onClick={(e) => {
                               e.stopPropagation();
                               if (aula.status !== 'confirmada' && !isCancelada) {
                                 if (window.confirm('Tem certeza que deseja confirmar esta aula para o professor? (Isso enviará uma notificação a ele)')) {
                                   fetch(`/api/agenda/${aula.id}/confirmar`, { 
                                     method: 'POST',
                                     headers: { 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` }
                                   }).then(res => {
                                     if(res.ok) {
                                       toast.success('Aula confirmada com sucesso!');
                                       fetchAulas();
                                     } else {
                                       toast.error('Erro ao confirmar aula.');
                                     }
                                   });
                                 }
                               }
                             }}
                             title={isCancelada ? 'Aula Cancelada / Falta' : aula.status !== 'confirmada' ? 'Clique para confirmar aula' : 'Aula confirmada'}
                           >
                             {isCancelada ? (aula.status === 'cancelada' ? 'CANCELADA' : 'FALTA') : (aula.status || 'PENDENTE')}
                           </span>
                        </div>
                        <h3 className={`font-black text-xl uppercase mb-1 truncate ${isCancelada ? 'text-red-800 line-through' : 'text-black'}`}>{aula.aluno_nome || 'ALUNO SEM NOME'}</h3>
                        <p className="text-[#ff6b00] font-black uppercase text-xs">PROF. {prof ? prof.nome.split(' ')[0] : 'DESCONHECIDO'}</p>

                        {/* ACÕES EXPOSTAS DO CARD */}
                        {selectedAula?.id === aula.id && (
                           <div className="mt-4 pt-4 border-t-4 border-dashed border-[#ff6b00] flex flex-col gap-2">
                               <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (aula.type === 'experimental') {
                                      navigate('/atendimento');
                                      toast.info('Edite o lead na tela de Atendimento & CRM.');
                                    } else {
                                      navigate(`/alunos/${aula.aluno_id}`);
                                    }
                                  }}
                                  className="w-full px-4 py-3 bg-[#feccba] border-4 border-black font-black text-xs uppercase text-left hover:bg-[#ff6b00] hover:text-white transition-colors flex items-center gap-2 text-black shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none"
                                >
                                  <Users className="w-4 h-4 shrink-0" /> {aula.type === 'experimental' ? 'Editar Lead (Atendimento)' : 'Perfil do Aluno'}
                                </button>
                               <button 
                                 onClick={(e) => {
                                    e.stopPropagation();
                                    
                                    const today = new Date();
                                    const todayStr = format(today, 'yyyy-MM-dd');
                                    const tomorrow = new Date();
                                    tomorrow.setDate(tomorrow.getDate() + 1);
                                    const tomorrowStr = format(tomorrow, 'yyyy-MM-dd');

                                    const datePart = aula.data || '';
                                    const parts = datePart.split('-');
                                    let dateText = 'hoje';
                                    const isToday = datePart === todayStr;
                                    const isTomorrow = datePart === tomorrowStr;
                                    
                                    if (isToday) {
                                      dateText = 'hoje';
                                    } else if (isTomorrow) {
                                      dateText = 'amanhã';
                                    } else if (parts.length === 3) {
                                      const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
                                      const weekday = dateObj.toLocaleDateString('pt-BR', { weekday: 'long' });
                                      const dayMonth = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
                                      dateText = `no dia ${dayMonth} (${weekday})`;
                                    }

                                    const hour = parseInt((aula.horario || '00:00:00').substring(0, 2), 10);
                                    const isMorning = hour < 12;
                                    const timeText = `${dateText} às ${(aula.horario || '').substring(0, 5)}${!isToday && !isTomorrow ? '' : (isMorning ? ' da manhã' : '')}`;
                                    
                                    const name = (aula.aluno_nome || 'Aluno(a)').split(' ')[0];
                                    const msg = `Olá ${name}, tudo bem? Passando para confirmar a sua aula ${timeText}. Podemos aguardar sua presença?`;

                                    // 1. Copy message
                                    navigator.clipboard.writeText(msg);
                                    toast.success('Mensagem de WhatsApp copiada!');
                                    
                                    // 2. Open WhatsApp link directly (synchronously to bypass mobile popup blockers)
                                    const phoneClean = (aula.telefone || '').replace(/\D/g, '');
                                    if (phoneClean) {
                                        setConfirmedMsgIds(prev => new Set(prev).add(aula.id));
                                        window.open(`https://api.whatsapp.com/send?phone=55${phoneClean}&text=${encodeURIComponent(msg)}`, '_blank');
                                    } else {
                                        toast.error('Telefone do aluno não cadastrado.');
                                    }
                                    setSelectedAula(null);
                                  }}
                                 className="w-full px-4 py-3 bg-green-500 text-white border-4 border-black font-black text-xs uppercase text-left hover:bg-green-600 transition-colors flex items-center gap-2 shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none mt-2"
                               >
                                 <span className="text-xl -mt-1 flex items-center justify-center shrink-0">💬</span> Confirmar no WhatsApp (Direto)
                               </button>
                               
                               {aula.type === 'regular' && (
                                 <button 
                                   onClick={(e) => {
                                     e.stopPropagation();
                                     fetch(`/api/agenda/${aula.id}/solicitar-confirmacao`, { 
                                       method: 'POST',
                                       headers: { 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` }
                                     }).then(res => {
                                       if (res.ok) {
                                         toast.success('Notificação de confirmação enviada!');
                                         fetchAulas();
                                         setSelectedAula(null);
                                       } else {
                                         toast.error('Erro ao solicitar confirmação.');
                                       }
                                     });
                                   }}
                                   className="w-full px-4 py-3 bg-[#1a0f0a] text-white border-4 border-black font-black text-xs uppercase text-left hover:bg-black transition-colors flex items-center gap-2 shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none mt-2"
                                 >
                                   <Bell className="w-4 h-4 shrink-0" /> Notificar App (Push)
                                 </button>
                               )}

                               <button 
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   setReschedulingAula(aula);
                                   setSelectedAula(null);
                                 }}
                                 className="w-full px-4 py-3 bg-[#e0f2fe] text-black border-4 border-black font-black text-xs uppercase text-left hover:bg-[#bae6fd] transition-colors flex items-center gap-2 shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none mt-2"
                               >
                                 <RefreshCcw className="w-4 h-4 shrink-0" /> Reagendar
                               </button>

                               <button 
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   setCancelModalAula(aula);
                                   setSelectedAula(null);
                                 }}
                                 className="w-full px-4 py-3 bg-red-500 text-white border-4 border-black font-black text-xs uppercase text-left hover:bg-red-600 transition-colors flex items-center gap-2 shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none mt-2"
                               >
                                 <Trash2 className="w-4 h-4 shrink-0" /> Cancelar Aula
                               </button>
                           </div>
                        )}
                      </div>
                    )
                  })
                ) : (
                  <p className="text-center font-black uppercase text-xs opacity-50 mt-10 text-[#261812]">Nenhuma aula programada</p>
                )}
              </div>

              </>
            )}
          </div>

          {/* Status Bar */}
          <div className="flex items-center gap-8 px-5 py-3 shrink-0" style={{ background: '#261812', borderTop: '3px solid #000' }}>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#ff6b00]" />
              <span className="text-white font-black text-[10px] uppercase tracking-widest">{aulas.length} AULAS HOJE</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#8e7164]" />
              <span className="text-white font-black text-[10px] uppercase tracking-widest">{professores.length} PROFESSORES ATIVOS</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#ff6b00]" />
              <span className="text-white font-black text-[10px] uppercase tracking-widest">SISTEMA SINCRONIZADO</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[#8e7164] font-black text-[10px] uppercase tracking-widest">QUADRO_HORARIO_V1.0</span>
            </div>
          </div>
        </div>
      </div>
      {/* FLOATING PROXY PARA REAGENDAMENTO */}
      {reschedulingAula && (
        <div 
          className="fixed z-[9999] pointer-events-none opacity-90 transition-transform duration-75"
          style={{ top: mousePos.y + 15, left: mousePos.x + 15 }}
        >
          <div className="bg-[#feccba] border-4 border-black p-3 shadow-[6px_6px_0_#000]">
             <p className="text-[10px] font-black uppercase tracking-wider text-[#ff6b00]">Movendo aula:</p>
             <p className="text-sm font-black uppercase text-black">{reschedulingAula.aluno_nome?.split(' ')[0]}</p>
             <p className="text-[9px] font-black mt-2 text-black/60 italic">Navegue pelas datas se desejar e clique num horário vazio para soltar</p>
             <p className="text-[9px] text-red-600 font-black mt-1">Aperte ESC para cancelar</p>
          </div>
        </div>
      )}


      {/* CANCEL MODAL */}
      {cancelModalAula && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-white border-4 border-black p-6 w-full max-w-sm font-['Space_Mono'] shadow-[8px_8px_0_#000]">
            
            <h3 className="text-xl font-black uppercase text-black mb-4">Cancelar Aula?</h3>
            <p className="text-xs font-bold text-black mb-4 uppercase">
              Deseja apenas cancelar esta aula ou enviá-la para a fila de reposições do aluno?
            </p>
            <div className="mb-6">
              <label className="block text-[10px] font-black text-black uppercase mb-2">Motivo / Observação (Opcional se for Falta):</label>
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
                    toast.error('Informe o motivo para enviar para reposição!');
                    return;
                  }

                  fetch(`/api/agenda/${cancelModalAula.id}/cancelar`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` },
                    body: JSON.stringify({ reposicao: true, motivo_cancelamento: motivoCancelamento })
                  }).then(() => {
                    toast.success('Aula enviada para a fila de reposição.');
                    fetchAulas();
                    setCancelModalAula(null); setMotivoCancelamento('');;
                  });
                }}
                className="w-full px-4 py-3 bg-green-500 text-black border-4 border-black font-black uppercase shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none hover:bg-green-400"
              >
                SIM (Mover para Reposição)
              </button>
              <button 
                onClick={() => {
                  fetch(`/api/agenda/${cancelModalAula.id}/cancelar`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` },
                    body: JSON.stringify({ reposicao: false })
                  }).then(() => {
                    toast.success('Aula cancelada (Registrada como Falta).');
                    fetchAulas();
                    setCancelModalAula(null); setMotivoCancelamento('');;
                  });
                }}
                className="w-full px-4 py-3 bg-red-500 text-white border-4 border-black font-black uppercase shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none hover:bg-red-400"
              >
                NÃO (Registrar como Falta)
              </button>
              <button 
                onClick={() => { setCancelModalAula(null); setMotivoCancelamento(''); }}
                className="w-full mt-4 text-[#8e7164] font-bold text-sm uppercase hover:text-white"
              >
                Voltar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>

    {/* TABLET / PC (>= 768px): visual novo */}
    {visaoTablet}
    </>
  );
}
