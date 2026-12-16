import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, ChevronLeft, ChevronRight, Zap, Users, Trash2, RefreshCcw, Check, X, MessageCircle, CalendarClock } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Pagina, Cartao, Filtros, Botao, Vazio, Janela } from '../components/crm/ui';
import { statusAula, ehExperimental } from '../components/crm/agendaStatus';
import { QuadroAgenda, type LinhaAgenda } from '../components/crm/QuadroAgenda';
import { useComputador } from '../components/crm/useComputador';
import { recessoDe } from '../utils/recesso';

const DIAS_DB = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const DIA_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const HOURS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00'];

const SEM_DATA = '2090-01-01'; // reposição ainda sem data fica em 2099-12-31
const dataDaAula = (a: any) => String(a?.data || '').split('T')[0];
const horaDaAula = (a: any) => String(a?.horario || '').substring(0, 5);
const primeiroNome = (a: any) => String(a?.aluno_nome || 'aluno').trim().split(' ')[0];
const dataCurta = (d: string) => { const x = new Date(d + 'T12:00:00'); return `${DIA_CURTO[x.getDay()]} ${format(x, 'dd/MM')}`; };
/** Aula cancelada ou mandada para reposição sai da agenda. Presença e "aluno faltou" continuam. */
const naAgenda = (a: any) => !['cancelada', 'falta', 'a_repor'].includes(String(a.status || ''));
const segundaDe = (d: Date) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const maisDias = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const chaveDa = (d: Date) => format(segundaDe(d), 'yyyy-MM-dd');

type Semanas = Record<string, any[]>;

export default function Agenda() {
  const navigate = useNavigate();
  const location = useLocation();
  const pc = useComputador();

  const [professores, setProfessores] = useState<any[]>([]);
  const [semanas, setSemanas] = useState<Semanas>({});
  const [erro, setErro] = useState(false);
  const [diaOffset, setDiaOffset] = useState(0);
  const [navType, setNavType] = useState<'dia' | 'semana'>('dia');
  const [selectedProfessor, setSelectedProfessor] = useState<string>('todos');
  const [confirmedMsgIds, setConfirmedMsgIds] = useState<Set<number>>(new Set());
  const [cancelModalAula, setCancelModalAula] = useState<any>(null);
  const [motivoCancelamento, setMotivoCancelamento] = useState('');
  const [menuPos, setMenuPos] = useState<{x: number, y: number} | null>(null);
  const [reschedulingAula, setReschedulingAula] = useState<any>(null);
  const [aulaAberta, setAulaAberta] = useState<any>(null);

  const currentBaseDate = maisDias(new Date(), diaOffset);

  const handleDragStart = (e: React.DragEvent, aula: any) => {
    e.dataTransfer.setData('aulaId', String(aula.id));
  };

  useEffect(() => {
    const fecharMenu = () => setAulaAberta(null);
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { setReschedulingAula(null); setAulaAberta(null); } };
    window.addEventListener('click', fecharMenu);
    window.addEventListener('keydown', tecla);
    return () => { window.removeEventListener('click', fecharMenu); window.removeEventListener('keydown', tecla); };
  }, []);

  // ============================================================
  // Só tablet/PC (>= 768px). O celular usa src/pages/Agenda.tsx.
  // ============================================================
  const authJson = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` });
  const hojeMeiaNoite = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const offsetDe = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return Math.round((x.getTime() - hojeMeiaNoite().getTime()) / 86400000); };
  const idOriginal = (a: any) => a.originalId ?? String(a.id).replace(/^[a-z]+-/, '');

  const inicioSemana = segundaDe(currentBaseDate);
  const chaveSemana = format(inicioSemana, 'yyyy-MM-dd');
  const diasDaSemana = Array.from({ length: 7 }, (_, i) => maisDias(inicioSemana, i));

  // A agenda guarda as semanas já vistas: trocar de dia é instantâneo e salvar não recarrega a tela.
  // `mudancas` descarta uma resposta que saiu do servidor antes da última alteração feita aqui.
  const mudancas = useRef(0);
  const buscarSemana = async (chave: string) => {
    const antes = mudancas.current;
    const fim = format(maisDias(new Date(chave + 'T12:00:00'), 6), 'yyyy-MM-dd');
    try {
      const r = await fetch(`/api/agenda?start=${chave}&end=${fim}&_t=${Date.now()}`, { headers: { ...authJson(), 'Cache-Control': 'no-cache, no-store, must-revalidate' } });
      const d = r.ok ? await r.json() : null;
      if (!Array.isArray(d)) throw new Error();
      if (antes === mudancas.current) setSemanas(s => ({ ...s, [chave]: d }));
      setErro(false);
    } catch {
      setErro(true);
    }
  };

  useEffect(() => {
    fetch('/api/professores', { headers: authJson() })
      .then(r => r.ok ? r.json() : [])
      .then(d => setProfessores(Array.isArray(d) ? d : []))
      .catch(console.error);
  }, []);

  // Busca a semana aberta e deixa as vizinhas prontas
  useEffect(() => {
    buscarSemana(chaveSemana).then(() => {
      [-7, 7].map(n => chaveDa(maisDias(inicioSemana, n))).filter(c => !semanas[c]).forEach(buscarSemana);
    });
  }, [chaveSemana]);

  /** Muda a aula na tela na hora; se o servidor recusar, volta como estava e avisa. */
  const alterar = async (aula: any, depois: any | null, pedido: () => Promise<Response>): Promise<boolean> => {
    const trocar = (tirar: any, por: any | null) => setSemanas(s => {
      const novo: Semanas = {};
      for (const c of Object.keys(s)) novo[c] = s[c].filter(a => String(a.id) !== String(tirar.id));
      const c = por && dataDaAula(por) < SEM_DATA ? chaveDa(new Date(dataDaAula(por) + 'T12:00:00')) : '';
      if (c && novo[c]) novo[c] = [...novo[c], por];
      return novo;
    });
    mudancas.current++;
    trocar(aula, depois);
    let ok = false;
    try {
      const res = await pedido();
      ok = res.ok;
      if (!ok) {
        const d = await res.json().catch(() => null);
        toast.error(d?.error || 'Não foi possível salvar. A aula voltou como estava.');
      }
    } catch {
      toast.error('Sem conexão. A aula voltou como estava.');
    }
    mudancas.current++;
    if (!ok) trocar(aula, aula);
    // Confere com o servidor sem piscar a tela
    const datas = [dataDaAula(aula), dataDaAula(depois)].filter(d => d && d < SEM_DATA);
    new Set(datas.map(d => chaveDa(new Date(d + 'T12:00:00')))).forEach(buscarSemana);
    return ok;
  };

  // Veio da tela de Reposições: abre no dia já marcado (se houver) e entra no modo remarcar
  useEffect(() => {
    const a = location.state?.rescheduleAula;
    if (!a) return;
    setReschedulingAula(a);
    if (dataDaAula(a) && dataDaAula(a) < SEM_DATA) setDiaOffset(Math.max(0, offsetDe(new Date(dataDaAula(a) + 'T12:00:00'))));
    window.history.replaceState({}, document.title);
  }, [location.state]);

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
    alterar(aula, { ...aula, status: 'confirmada' }, () => fetch(`/api/agenda/${aula.id}/confirmar`, { method: 'POST', headers: authJson() }))
      .then(ok => { if (ok) toast.success('Aula confirmada!'); });
  };

  const pedirConfirmacao = (aula: any) => {
    alterar(aula, { ...aula, status: 'aguardando_confirmacao' }, () => fetch(`/api/agenda/${aula.id}/solicitar-confirmacao`, { method: 'POST', headers: authJson() }))
      .then(ok => { if (ok) toast.success('Pedido de confirmação enviado ao aluno.'); });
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
    const gravar = (s: string) => () => fetch(`/api/aulas/${idOriginal(aula)}/status`, {
      method: 'PATCH', headers: authJson(), body: JSON.stringify({ status: s, type: aula.type })
    });
    setAulaAberta(null);
    const nova = { ...aula, status };
    if (!await alterar(aula, nova, gravar(status))) return;
    toast.success(status === 'realizada' ? `Aula de ${primeiroNome(aula)} marcada como realizada.` : `Falta de ${primeiroNome(aula)} registrada.`, {
      duration: 8000,
      action: { label: 'Desfazer', onClick: () => { alterar(nova, aula, gravar(aula.status || 'pendente')).then(ok => { if (ok) toast.success('Desfeito.'); }); } }
    });
  };

  const cancelar = async (reposicao: boolean) => {
    const aula = cancelModalAula;
    const motivo = motivoCancelamento.trim();
    if (reposicao && !motivo) { toast.error('Escreva o motivo para mandar para reposição.'); return; }
    setCancelModalAula(null);
    setMotivoCancelamento('');
    const ok = await alterar(aula, null, () => fetch(`/api/agenda/${aula.id}/cancelar`, {
      method: 'PATCH', headers: authJson(), body: JSON.stringify(reposicao ? { reposicao: true, motivo_cancelamento: motivo } : { reposicao: false })
    }));
    if (ok) toast.success(reposicao ? `${primeiroNome(aula)} foi para a tela de Reposições.` : `Aula de ${primeiroNome(aula)} cancelada.`);
  };

  const moverAula = async (aula: any, body: { data: string; horario: string; professor_id?: any }) => {
    const prof = body.professor_id ?? aula.professor_id;
    if (dataDaAula(aula) === body.data && horaDaAula(aula) === body.horario && String(prof) === String(aula.professor_id)) return;
    const recesso = recessoDe(body.data);
    if (recesso && !window.confirm(`${dataCurta(body.data)} é ${recesso.nome.toLowerCase()}. Marcar mesmo assim?`)) return;
    const ocupada = (semanas[chaveDa(new Date(body.data + 'T12:00:00'))] || []).find(a => naAgenda(a) && String(a.id) !== String(aula.id)
      && dataDaAula(a) === body.data && String(a.professor_id) === String(prof) && horaDaAula(a).substring(0, 2) === body.horario.substring(0, 2));
    if (ocupada && !window.confirm(`${primeiroNome(ocupada)} já tem aula com esse professor às ${horaDaAula(ocupada)}. Colocar ${primeiroNome(aula)} no mesmo horário?`)) return;

    const gravar = (b: any) => () => fetch(`/api/agenda/${aula.id}`, { method: 'PATCH', headers: authJson(), body: JSON.stringify(b) });
    const nova = { ...aula, ...body };
    setReschedulingAula(null);
    if (!await alterar(aula, nova, gravar(body))) return;
    const tinhaData = dataDaAula(aula) && dataDaAula(aula) < SEM_DATA;
    toast.success(`${primeiroNome(aula)}: ${dataCurta(body.data)} às ${body.horario}.`, tinhaData ? {
      duration: 8000,
      action: { label: 'Desfazer', onClick: () => { alterar(nova, aula, gravar({ data: dataDaAula(aula), horario: horaDaAula(aula), professor_id: aula.professor_id })).then(ok => { if (ok) toast.success('Desfeito.'); }); } }
    } : undefined);
  };

  const soltarNoQuadro = (e: React.DragEvent, dataStr: string, horario: string, profId?: any) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('aulaId');
    const aula = Object.values(semanas).flat().find(a => String(a.id) === id);
    if (aula) moverAula(aula, { horario, data: dataStr, ...(profId !== undefined && { professor_id: profId }) });
  };

  const tocarHorario = (dataStr: string, horario: string, profId?: any) => {
    if (reschedulingAula) moverAula(reschedulingAula, { horario, data: dataStr, ...(profId !== undefined && { professor_id: profId }) });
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
  const carregada = semanas[chaveSemana];
  const aulasSemana = (carregada || []).filter(naAgenda);
  const aulasDia = aulasSemana.filter(a => dataDaAula(a) === dataBaseStr);
  const aulasVisao = (navType === 'semana' ? aulasSemana : aulasDia).filter(porProfessor);
  const recessoDoDia = navType === 'dia' ? recessoDe(dataBaseStr) : undefined;

  // Todos os professores aparecem, mesmo sem aula no dia: é na linha deles que se marca um horário novo
  const colunasProf = professores.filter(p => selectedProfessor === 'todos' || String(p.id) === selectedProfessor);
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
    ? `Semana ${format(diasVisiveis[0], 'dd/MM')} a ${format(diasVisiveis[diasVisiveis.length - 1], 'dd/MM')}`
    : (ehHoje ? 'Aulas de hoje' : currentBaseDate.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }));

  // Menu ao lado do aluno: à direita do bloco; se não couber, à esquerda
  const abrirMenuAula = (aula: any, bloco: DOMRect) => {
    if (aulaAberta?.id === aula.id) { setAulaAberta(null); return; }
    const LARGURA = 232, ALTURA = 372;
    const x = bloco.right + 6 + LARGURA <= window.innerWidth ? bloco.right + 6 : Math.max(8, bloco.left - LARGURA - 6);
    setMenuPos({ x, y: Math.max(8, Math.min(bloco.top, window.innerHeight - ALTURA - 8)) });
    setAulaAberta(aula);
  };

  const profPorChave = (chave: string) => professores.find(p => String(p.id) === chave)?.id;
  const profDaAula = (a: any) => professores.find(p => String(p.id) === String(a.professor_id));

  const linhasAgenda: LinhaAgenda[] = navType === 'dia'
    ? colunasProf.map(p => {
        const doProf = aulasDia.filter(a => String(a.professor_id) === String(p.id));
        return {
          chave: String(p.id),
          aulas: doProf,
          fechado: !!recessoDoDia,
          livre: (h: string) => estaDisponivel(p, currentBaseDate, h),
          cabecalho: (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.cor_agenda || 'var(--crm-orange)' }} />
                <span className="truncate">{String(p.nome || '').split(' ')[0]}</span>
              </span>
              <small>{doProf.length} {doProf.length === 1 ? 'aula' : 'aulas'}</small>
            </>
          ),
        };
      })
    : diasVisiveis.map(d => {
        const dStr = format(d, 'yyyy-MM-dd');
        const doDia = aulasVisao.filter(a => dataDaAula(a) === dStr);
        return {
          chave: dStr,
          aulas: doDia,
          destaque: dStr === format(new Date(), 'yyyy-MM-dd'),
          fechado: !!recessoDe(dStr),
          cabecalho: (
            <button type="button" onClick={() => { setDiaOffset(offsetDe(d)); setNavType('dia'); }} title="Ver este dia por professor">
              {DIA_CURTO[d.getDay()]} {format(d, 'dd/MM')}
              <small>{recessoDe(dStr) && doDia.length === 0 ? 'Recesso' : `${doDia.length} ${doDia.length === 1 ? 'aula' : 'aulas'}`}</small>
            </button>
          ),
        };
      });

  const visaoTablet = (
    <div>
      <Pagina className="agenda-tela">
        <div className="agenda-barra">
          <h1>{tituloVisao}</h1>
          <Filtros<'dia' | 'semana'>
            opcoes={[{ valor: 'dia', rotulo: 'Dia' }, { valor: 'semana', rotulo: 'Semana' }]}
            valor={navType}
            onChange={setNavType}
          />
          <Botao variante="ghost" className="crm-btn-icon" aria-label={navType === 'semana' ? 'Semana anterior' : 'Dia anterior'} onClick={() => setDiaOffset(o => o - (navType === 'semana' ? 7 : 1))}><ChevronLeft className="w-5 h-5" /></Botao>
          <Botao variante={ehHoje ? 'principal' : 'ghost'} onClick={() => setDiaOffset(0)}>Hoje</Botao>
          <Botao variante="ghost" className="crm-btn-icon" aria-label={navType === 'semana' ? 'Próxima semana' : 'Próximo dia'} onClick={() => setDiaOffset(o => o + (navType === 'semana' ? 7 : 1))}><ChevronRight className="w-5 h-5" /></Botao>
          <input
            type="date"
            className="crm-input"
            style={{ width: 150 }}
            aria-label="Ir para a data"
            value={dataBaseStr}
            onChange={(e) => { if (e.target.value) setDiaOffset(offsetDe(new Date(e.target.value + 'T12:00:00'))); }}
          />
          <select className="crm-input" style={{ width: 160, paddingInline: 10 }} aria-label="Professor" value={selectedProfessor} onChange={e => setSelectedProfessor(e.target.value)}>
            <option value="todos">Todos professores</option>
            {professores.map(p => <option key={p.id} value={String(p.id)}>{String(p.nome || '').split(' ')[0]}</option>)}
          </select>
        </div>

        {pc && reschedulingAula ? (
          // Computador: o aviso ocupa a linha do resumo, sem empurrar nem cobrir a agenda
          <div className="agenda-movendo">
            <CalendarClock className="w-5 h-5" />
            <span>
              Novo horário de <b>{reschedulingAula.aluno_nome || 'aluno'}</b>
              {dataDaAula(reschedulingAula) && dataDaAula(reschedulingAula) < SEM_DATA ? ` (estava ${dataCurta(dataDaAula(reschedulingAula))} às ${horaDaAula(reschedulingAula)})` : ''}: clique no quadro.
            </span>
            <button type="button" onClick={() => setReschedulingAula(null)}>Desistir (Esc)</button>
          </div>
        ) : (
        <div className="agenda-resumo">
          {recessoDoDia && <span><b>{recessoDoDia.nome}</b> até {dataCurta(recessoDoDia.fim)}</span>}
          <span><b>{contagem.total}</b> {contagem.total === 1 ? 'aula' : 'aulas'}</span>
          <span><i style={{ background: 'var(--crm-orange)' }} /><b>{contagem.pendentes}</b> pendentes</span>
          <span><i style={{ background: 'var(--crm-green)' }} /><b>{contagem.ok}</b> confirmadas ou realizadas</span>
          <span><i style={{ background: 'var(--crm-red)' }} /><b>{contagem.faltas}</b> {contagem.faltas === 1 ? 'falta' : 'faltas'}</span>
          <span><i style={{ background: 'var(--crm-blue)' }} /><b>{contagem.repor}</b> reposições</span>
          {navType === 'semana' && professores.filter(p => aulasVisao.some(a => String(a.professor_id) === String(p.id))).map(p => (
            <span key={p.id}><i style={{ borderRadius: '50%', background: p.cor_agenda || 'var(--crm-orange)' }} />{String(p.nome || '').split(' ')[0]}</span>
          ))}
        </div>
        )}

        {!pc && reschedulingAula && (
          <div className="crm-card flex flex-wrap items-center gap-3" style={{ background: 'var(--crm-blue-soft)', borderColor: 'transparent' }}>
            <CalendarClock className="w-6 h-6" style={{ color: 'var(--crm-blue)' }} />
            <div className="flex-1 min-w-[220px]">
              <strong>Remarcando a aula de {reschedulingAula.aluno_nome || 'aluno'}</strong>
              <p className="text-sm" style={{ color: 'var(--crm-muted)' }}>Escolha o dia acima e toque em “Pôr aqui” no horário desejado.</p>
            </div>
            <Botao variante="ghost" onClick={() => setReschedulingAula(null)}>Cancelar remarcação</Botao>
          </div>
        )}

        {!carregada && erro ? (
          <Cartao><Vazio titulo="Não foi possível carregar a agenda" acao={<Botao onClick={() => buscarSemana(chaveSemana)}>Tentar de novo</Botao>} /></Cartao>
        ) : !carregada || professores.length === 0 ? (
          <Cartao><Vazio titulo="Carregando aulas..." /></Cartao>
        ) : linhasAgenda.length === 0 ? (
          <Cartao><Vazio titulo="Nenhuma aula neste dia" texto="Use as setas ou a data acima para ver outro dia." /></Cartao>
        ) : (
          <QuadroAgenda
            horas={HOURS}
            linhas={linhasAgenda}
            titulo={navType === 'dia' ? 'Professor' : 'Dia'}
            compacto={navType === 'semana'}
            pc={pc}
            movendo={reschedulingAula}
            mostraAgora={navType === 'semana' ? chaveSemana === chaveDa(new Date()) : ehHoje}
            corProfessor={a => profDaAula(a)?.cor_agenda || 'var(--crm-orange)'}
            nomeProfessor={a => String(profDaAula(a)?.nome || a.professor_nome || '').split(' ')[0]}
            whatsEnviado={a => confirmedMsgIds.has(a.id)}
            abertaId={aulaAberta?.id}
            onAbrir={abrirMenuAula}
            onArrastar={handleDragStart}
            onSoltar={(e, linha, h) => navType === 'dia' ? soltarNoQuadro(e, dataBaseStr, h, profPorChave(linha)) : soltarNoQuadro(e, linha, h)}
            onTocarHorario={(linha, h) => navType === 'dia' ? tocarHorario(dataBaseStr, h, profPorChave(linha)) : tocarHorario(linha, h)}
          />
        )}
      </Pagina>

      {/* Menu da aula: abre ao lado do aluno */}
      {aulaAberta && menuPos && (() => {
        const a = aulaAberta;
        const fechar = () => setAulaAberta(null);
        return (
          <div className="agenda-menu" role="menu" style={{ left: menuPos.x, top: menuPos.y }} onClick={e => e.stopPropagation()}>
            <header>
              <b>{a.aluno_nome || 'Aula'}</b>
              {horaDaAula(a)} · Prof. {String(profDaAula(a)?.nome || a.professor_nome || '?').split(' ')[0]}{a.curso_nome ? ` · ${a.curso_nome}` : ''} · {statusAula(a).rotulo}
            </header>
            <div className="agenda-menu-presenca">
              <button type="button" onClick={() => marcarStatus(a, 'realizada')} style={{ background: 'var(--crm-green)', color: '#fff' }}><Check className="w-4 h-4" /> Realizada</button>
              <button type="button" onClick={() => marcarStatus(a, 'falta_aluno')} style={{ background: 'var(--crm-red-soft)', color: 'var(--crm-red)' }}><X className="w-4 h-4" /> Faltou</button>
              {!ehExperimental(a) && <button type="button" onClick={() => { setCancelModalAula(a); fechar(); }} style={{ background: 'var(--crm-blue-soft)', color: 'var(--crm-blue)' }}><RefreshCcw className="w-4 h-4" /> Reposição</button>}
            </div>
            <button type="button" role="menuitem" onClick={() => { confirmarNoWhats(a); fechar(); }}><MessageCircle className="w-4 h-4" style={{ color: '#1f8f4e' }} /> Confirmar no WhatsApp</button>
            <button type="button" role="menuitem" onClick={() => { confirmarAula(a); fechar(); }}><Zap className="w-4 h-4" /> Confirmar aula</button>
            {a.type === 'regular' && <button type="button" role="menuitem" onClick={() => { pedirConfirmacao(a); fechar(); }}><Bell className="w-4 h-4" /> Pedir confirmação no app</button>}
            <button type="button" role="menuitem" onClick={() => { setReschedulingAula(a); fechar(); }}><CalendarClock className="w-4 h-4" /> Remarcar</button>
            <button type="button" role="menuitem" onClick={() => abrirPerfil(a)}><Users className="w-4 h-4" /> {ehExperimental(a) ? 'Editar lead' : 'Ver perfil'}</button>
            <button type="button" role="menuitem" onClick={() => { setCancelModalAula(a); fechar(); }} style={{ color: 'var(--crm-red)' }}><Trash2 className="w-4 h-4" /> Cancelar aula</button>
          </div>
        );
      })()}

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
              onClick={() => cancelar(false)}
            >Só cancelar</Botao>
            <Botao
              onClick={() => cancelar(true)}
              style={{ background: 'var(--crm-blue)' }}
            ><RefreshCcw className="w-4 h-4" /> Mandar para reposição</Botao>
          </>
        ) : undefined}
      >
        <p style={{ color: 'var(--crm-muted)' }}>
          {cancelModalAula && ehExperimental(cancelModalAula)
            ? 'Esta é uma aula experimental: ao cancelar, ela sai da agenda.'
            : 'Mande a aula para a fila de reposições (o aluno repõe depois) ou só cancele, sem direito a repor. Nos dois casos ela sai da agenda na hora.'}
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

  return visaoTablet;
}
