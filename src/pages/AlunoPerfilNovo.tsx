// @ts-nocheck
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import html2pdf from 'html2pdf.js';
import { getMediaStreamUrl } from '../utils/mediaUtils';
import { 
  User, 
  Calendar, 
  FileText, 
  CreditCard, 
  BookOpen, 
  ArrowLeft, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Clock,
  MoreVertical,
  Edit,
  AlertCircle,
  DollarSign,
  Edit3,
  X,
  Check,
  Plus,
  Trash2,
  ExternalLink,
  Download,
  ShieldAlert,
  MessageCircle,
  Copy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import GeradorContrato from '../components/GeradorContrato';
import { toast } from 'sonner';
import { ChordVisualizer } from '../components/musiclass/ChordVisualizers';
import { Avatar as CrmAvatar, Pilula, Botao, Progresso, Cartao, Filtros } from '../components/crm/ui';
import '../components/crm/alunos-telas.css';

// Texto antigo no celular (m) e texto em português simples no tablet/PC (d).
const ROTULOS_NOVOS: Record<string, string> = {
  PROG_CONTRATO: 'Progresso do contrato',
  STATUS_FINANCEIRO: 'Parcelas do contrato',
  ADD_MATERIAL: 'Adicionar material',
  EDITAR_PERFIL: 'Editar aluno',
  FORMA_PAGAMENTO: 'Forma de pagamento',
  'PARCELAS_CARTÃO': 'Parcelas no cartão',
  'VIGÊNCIA_MESES': 'Vigência (meses)',
  CURSO_MATRICULADO: 'Curso / instrumento',
  DIA_AULA_FIXO: 'Dia fixo da aula',
  'HORÁRIO_FIXO': 'Horário fixo',
  REMARCAR_AULA: 'Remarcar aula',
  DATA_AULA: 'Data da aula',
  'HORÁRIO_AULA': 'Horário',
  'URL / LINK': 'Link (URL)',
  CPF: 'CPF',
  'E-MAIL': 'E-mail',
  'NOME_RESPONSÁVEL': 'Nome do responsável',
  'CPF_RESPONSÁVEL': 'CPF do responsável',
  'TEL_RESPONSÁVEL': 'Telefone do responsável',
  VALOR_MENSALIDADE: 'Valor da mensalidade',
  VALOR_PONTUALIDADE: 'Valor com desconto (pontualidade)',
  DIA_VENCIMENTO: 'Dia do vencimento',
  QTD_PARCELAS_CONTRATO: 'Quantidade de parcelas',
  PIX: 'PIX',
};
const bonito = (s: string) => {
  if (ROTULOS_NOVOS[s]) return ROTULOS_NOVOS[s];
  const t = s.replace(/_/g, ' ').toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const R = ({ m, d }: { m: string; d?: React.ReactNode }) => (
  <><span className="md:hidden">{m}</span><span className="hidden md:inline">{d ?? bonito(m)}</span></>
);

// --- STITCH COMPONENTS ---

const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string } & React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`bg-[#fff8f6] text-black border-4 border-black shadow-[4px_4px_0_#000] p-6 crm-ap-card ${className}`} {...props}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className = "", disabled = false }: any) => {
  const variants: any = {
    primary: "bg-[#ff6b00] text-white",
    secondary: "bg-white text-black",
    dark: "bg-black text-white",
    outline: "bg-transparent border-2 border-black text-black shadow-none hover:bg-black hover:text-white"
  };
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`${variants[variant]} font-black uppercase text-[10px] tracking-widest px-4 py-2 border-2 border-black shadow-[2px_2px_0_#000] active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50 crm-ap-btn crm-ap-btn-${variant} ${className}`}
    >
      {children}
    </button>
  );
};

const Badge = ({ children, color = "orange" }: any) => {
  const colors: any = {
    orange: "bg-[#ff6b00] text-white",
    bege: "bg-[#feccba] text-[#261812]",
    black: "bg-black text-white",
    green: "bg-emerald-500 text-white",
    red: "bg-red-500 text-white"
  };
  return (
    <span className={`${colors[color]} px-2 py-0.5 border border-black font-black text-[8px] uppercase tracking-tighter crm-ap-badge crm-ap-badge-${color}`}>
      {children}
    </span>
  );
};

// --- TRACKERS ---

function ProgressTracker({ aulas, total }: { aulas: any[], total: number }) {
  const totalSquares = total || 24;
  const getStatusColor = (status: string) => {
    const s = status?.toLowerCase();
    if (s === 'realizada' || s === 'presente') return 'bg-emerald-500';
    if (s === 'falta_aluno' || s === 'ausente' || s === 'falta') return 'bg-red-500';
    if (s === 'a_repor' || s === 'reposição') return 'bg-amber-500';
    if (s === 'pendente') return 'bg-[#feccba]';
    return 'bg-[#e2bfb0]';
  };

  const sortedAulas = [...aulas].sort((a, b) => (a.data || '2099-12-31').localeCompare(b.data || '2099-12-31'));

  return (
    <Card className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-[10px] font-black text-[#8e7164] uppercase tracking-[0.2em] mb-1"><R m="PROG_CONTRATO" /></h3>
          <p className="text-xl font-black text-black uppercase italic italic">
            {aulas.filter(a => a.status?.toLowerCase() === 'realizada' || a.status?.toLowerCase() === 'presente').length}/{totalSquares} AULAS OK
          </p>
        </div>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-12 lg:grid-cols-24 gap-2">
        {Array.from({ length: totalSquares }).map((_, idx) => {
          const aula = sortedAulas[idx];
          const status = aula?.status;
          return (
            <div key={idx} className="group relative">
              <div className={`aspect-square border-2 border-black shadow-[1px_1px_0_#000] flex items-center justify-center transition-transform hover:scale-110 cursor-help ${getStatusColor(status)}`}>
                {aula && (status === 'realizada' || status === 'presente') && <Check className="w-3 h-3 text-white" />}
                {aula && (status === 'falta_aluno' || status === 'ausente') && <X className="w-3 h-3 text-white" />}
                {aula && status === 'a_repor' && <Clock className="w-3 h-3 text-white" />}
              </div>
              {aula && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-[8px] font-black uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 z-50 pointer-events-none">
                  {format(new Date((aula.data || '2099-12-31') + 'T12:00:00'), 'dd/MM/yyyy')} - {status}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t-2 border-[#e2bfb0] text-[8px] font-black uppercase tracking-widest">
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 border border-black bg-emerald-500"></div> <R m="REALIZADA" /></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 border border-black bg-red-500"></div> <R m="FALTA" /></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 border border-black bg-amber-500"></div> <R m="A REPOR" /></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 border border-black bg-[#feccba]"></div> <R m="PENDENTE" /></div>
      </div>
    </Card>
  );
}function FinanceiroTracker({ financeiro, total }: { financeiro: any[], total: number }) {
  const totalSquares = total || 12;
  const getStatusColor = (status: string) => {
    const s = status?.toLowerCase();
    if (s === 'pago') return 'bg-emerald-500';
    if (s === 'atrasado') return 'bg-red-500';
    if (s === 'pendente') return 'bg-[#feccba]';
    return 'bg-[#e2bfb0]';
  };

  // Se o número de faturas reais no banco for menor do que o total contratado,
  // significa que a diferença foi paga no sistema antigo (legado Emusys)
  const legacyPaidCount = Math.max(0, totalSquares - financeiro.length);
  
  const displayFaturas: any[] = [];
  
  // 1. Adiciona as parcelas legadas como PAGAS
  for (let i = 0; i < legacyPaidCount; i++) {
    displayFaturas.push({
      id: `legacy-${i}`,
      status: 'pago',
      tipo_receita: 'mensalidade',
      referencia_mes_ano: 'Histórico Emusys',
      data_vencimento: null
    });
  }
  
  // 2. Ordena as faturas reais do banco e adiciona na lista
  const sortedReal = [...financeiro].sort((a, b) => new Date((a.data_vencimento || '2099-12-31') + 'T12:00:00').getTime() - new Date((b.data_vencimento || '2099-12-31') + 'T12:00:00').getTime());
  displayFaturas.push(...sortedReal);

  // Garante que o array tenha exatamente totalSquares elementos para renderizar todos os quadradinhos
  while (displayFaturas.length < totalSquares) {
    displayFaturas.push({
      id: `dummy-${displayFaturas.length}`,
      status: 'pendente',
      tipo_receita: 'mensalidade',
      referencia_mes_ano: 'Não Gerada',
      data_vencimento: null
    });
  }

  const pagasCount = displayFaturas.filter(f => f.status === 'pago').length;

  return (
    <Card className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-[10px] font-black text-[#8e7164] uppercase tracking-[0.2em] mb-1"><R m="STATUS_FINANCEIRO" /></h3>
          <p className="text-xl font-black text-black uppercase italic">
            {pagasCount}/{totalSquares} PARCELAS PAGAS
          </p>
        </div>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-12 gap-2">
        {displayFaturas.slice(0, totalSquares).map((fatura, idx) => {
          const status = fatura?.status;
          return (
            <div key={idx} className="group relative">
              <div className={`aspect-square border-2 border-black shadow-[1px_1px_0_#000] flex items-center justify-center transition-transform hover:scale-110 cursor-help ${getStatusColor(status)}`}>
                {status === 'pago' && <Check className="w-3 h-3 text-white" />}
                {status === 'atrasado' && <XCircle className="w-3 h-3 text-white" />}
              </div>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-[8px] font-black uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 z-50 pointer-events-none">
                {fatura.referencia_mes_ano || (fatura.data_vencimento ? format(new Date(fatura.data_vencimento + 'T12:00:00'), 'MM/yyyy') : '')} - {status}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// --- CALENDAR COMPONENTS ---
function MonthlyCalendar({ monthStr, aulas, onUpdateAttendance }: { monthStr: string, aulas: any[], onUpdateAttendance: (id: string, status: string) => Promise<void> | void, key?: string | number }) {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  
  const [yearStr, mStr] = monthStr.split('-');
  const year = parseInt(yearStr);
  const month = parseInt(mStr) - 1;
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay(); 
  
  const monthName = format(firstDay, 'MMMM yyyy', { locale: ptBR });
  
  const days = [];
  for (let i = 0; i < startingDayOfWeek; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const reposicoesPendentes = aulas.filter(a => a.status === 'a_repor' || a.status === 'reposicao' || a.tipo === 'reposicao');

  const getDayClasses = (d: number) => {
    const dateStr = `${yearStr}-${mStr}-${d.toString().padStart(2, '0')}`;
    return aulas.filter(a => a.data === dateStr);
  };

  return (
    <Card className="p-4 flex flex-col gap-4">
      <h3 className="font-black text-black uppercase text-sm border-b-2 border-black pb-2">{monthName}</h3>
      <div className="grid grid-cols-7 gap-1 text-[8px] font-black text-center text-[#8e7164]">
        <div>D</div><div>S</div><div>T</div><div>Q</div><div>Q</div><div>S</div><div>S</div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          if (!d) return <div key={i} className="aspect-square" />;
          
          const dayAulas = getDayClasses(d);
          const hasAula = dayAulas.length > 0;
          
          let bgClass = "bg-[#fff8f6] border border-[#e2bfb0] text-black";
          if (hasAula) {
            const a = dayAulas[0];
            if (a.status === 'realizada' || a.status === 'presente') bgClass = "bg-emerald-500 text-white border-black";
            else if (a.status === 'falta_aluno' || a.status === 'ausente') bgClass = "bg-red-500 text-white border-black";
            else if (a.status === 'a_repor' || a.tipo === 'reposicao') bgClass = "bg-amber-500 text-white border-black";
            else bgClass = "bg-[#ff6b00] text-white border-black";
          }
          
          return (
            <div key={i} className="relative group">
              <div 
                className={`aspect-square flex items-center justify-center font-black text-[10px] cursor-pointer hover:scale-110 transition-transform ${bgClass}`}
                onClick={() => hasAula && setSelectedDay(selectedDay === d ? null : d)}
              >
                {d}
              </div>
              {hasAula && selectedDay !== d && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-32 p-2 bg-black text-white text-[8px] text-left opacity-0 group-hover:opacity-100 z-10 pointer-events-none transition-opacity shadow-[2px_2px_0_#ff6b00]">
                  {dayAulas.map((da: any, idx: number) => (
                    <div key={idx} className="mb-1 border-b border-white/20 pb-1 last:border-0 last:mb-0 last:pb-0">
                      <p className="text-[#ff6b00]">{da.horario?.substring(0,5)} • {da.professor_nome?.split(' ')[0]}</p>
                      <p>{da.tipo === 'reposicao' ? 'Reposição' : 'Regular'} - {da.status?.replace('_', ' ')}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {selectedDay && getDayClasses(selectedDay).length > 0 && (
        <div className="mt-2 p-2 bg-[#ffeae1] border-2 border-black flex flex-col gap-2 animate-in fade-in zoom-in duration-200">
          <p className="text-[10px] font-black uppercase text-black border-b-2 border-[#e2bfb0] pb-1 flex justify-between items-center">
            DIA {selectedDay.toString().padStart(2, '0')}
            <button onClick={() => setSelectedDay(null)}><X className="w-3 h-3" /></button>
          </p>
          {getDayClasses(selectedDay).map((da: any, idx: number) => (
             <div key={idx} className="flex flex-col gap-2 border-b border-[#e2bfb0] pb-2 last:border-0 last:pb-0">
               <div className="flex justify-between items-center text-[9px] font-black">
                 <span className="text-[#ff6b00]">{da.horario?.substring(0,5)} • {da.professor_nome?.split(' ')[0]}</span>
                 <span>{da.tipo === 'reposicao' ? 'REPOSIÇÃO' : 'REGULAR'}</span>
               </div>
               <div className="flex gap-2">
                 <Button variant="dark" className="flex-1 py-1 px-1 text-[7px]" onClick={(e: any) => { e.stopPropagation(); onUpdateAttendance(da.id, 'realizada'); setSelectedDay(null); }}><R m="PRESENÇA" /></Button>
                 <Button variant="outline" className="flex-1 py-1 px-1 text-[7px]" onClick={(e: any) => { e.stopPropagation(); onUpdateAttendance(da.id, 'falta_aluno'); setSelectedDay(null); }}><R m="FALTA" /></Button>
                 {(da.status === 'falta_aluno' || da.status === 'ausente' || da.status === 'falta') && (
                   <Button variant="primary" className="flex-1 py-1 px-1 text-[7px]" onClick={(e: any) => { e.stopPropagation(); onUpdateAttendance(da.id, 'reposicao'); setSelectedDay(null); }}><R m="LIBERAR REPOSIÇÃO" /></Button>
                 )}
               </div>
             </div>
          ))}
        </div>
      )}
      
      {reposicoesPendentes.length > 0 && (
        <div className="mt-2 pt-2 border-t-2 border-dashed border-[#e2bfb0]">
          <p className="text-[9px] font-black text-black uppercase mb-1 flex items-center gap-1">
             <Clock className="w-3 h-3 text-amber-500" /> REPOSIÇÕES DO MÊS
          </p>
          <div className="flex flex-col gap-1 text-[8px] font-black uppercase text-[#8e7164]">
            {reposicoesPendentes.map((r, i) => (
              <div key={i} className="flex justify-between items-center bg-[#fff8f6] p-1.5 border border-[#e2bfb0]">
                <span>{r.data ? format(new Date(r.data + 'T12:00:00Z'), 'dd/MM') : 'S/ DATA'} • {r.horario?.substring(0,5)}</span>
                <span className="text-amber-600">{r.status?.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

// --- TABS ---

function FinanceiroTab({ financeiro, alunoId, aluno, onRefresh, total_parcelas, onOpenRemanejar, muralPedido = 0, onMuralPedidoAtendido }: { financeiro: any[], alunoId: string, aluno: any, onRefresh: () => void, total_parcelas?: number, onOpenRemanejar: () => void, muralPedido?: number, onMuralPedidoAtendido?: () => void }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDate, setEditDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [baixaModal, setBaixaModal] = useState<{ id: number | null, open: boolean, valor: number, valor_desconto?: number, vencimento: string }>({ id: null, open: false, valor: 0, vencimento: '' });
  const [baixaMetodo, setBaixaMetodo] = useState('pix');
  const [valorFinal, setValorFinal] = useState(0);

  // Pagamento à vista: cancela as mensalidades não pagas e registra uma única cobrança
  const [vistaModal, setVistaModal] = useState(false);
  const [vistaForm, setVistaForm] = useState({ forma_pagamento: 'cartao_credito', valor_total: '', parcelas_cartao: '12', data_pagamento: format(new Date(), 'yyyy-MM-dd'), registrar_pagamento: true });

  const handlePagoAVista = async () => {
    if (vistaForm.registrar_pagamento && !(Number(vistaForm.valor_total) > 0)) return toast.error('Informe o valor total pago.');
    setSaving(true);
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/alunos/${alunoId}/pagamento-a-vista`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...vistaForm, valor_total: Number(vistaForm.valor_total), parcelas_cartao: Number(vistaForm.parcelas_cartao) })
      });
      const resp = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resp.error || 'Erro ao registrar pagamento à vista');
      setVistaModal(false);
      onRefresh();
      toast.success(`Pago à vista registrado. ${resp.mensalidades_canceladas || 0} mensalidade(s) pendente(s) cancelada(s).`);
    } catch (e: any) {
      toast.error(e?.message || 'Erro ao registrar pagamento à vista');
    } finally {
      setSaving(false);
    }
  };

  // Adicionar mensalidade(s) (ex.: contrato avulso mês a mês)
  const [mensModal, setMensModal] = useState(false);
  const [mensForm, setMensForm] = useState({ quantidade: '1', primeira_data: '', valor: '' });

  const abrirAdicionarMensalidade = () => {
    const m = aluno?.matriculas?.[0];
    const ultimas = financeiro.filter(f => f.status !== 'cancelado' && f.data_vencimento).map(f => f.data_vencimento as string).sort();
    const base = ultimas.length ? new Date(ultimas[ultimas.length - 1] + 'T12:00:00') : new Date();
    const dia = Number(m?.dia_vencimento) || base.getDate();
    const prox = new Date(base.getFullYear(), base.getMonth() + 1, 1, 12);
    prox.setDate(Math.min(dia, new Date(prox.getFullYear(), prox.getMonth() + 1, 0).getDate()));
    setMensForm({ quantidade: '1', primeira_data: format(prox, 'yyyy-MM-dd'), valor: String(m?.valor_parcela || '') });
    setMensModal(true);
  };

  const handleAdicionarMensalidade = async () => {
    if (!mensForm.primeira_data) return toast.error('Informe o vencimento.');
    setSaving(true);
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/alunos/${alunoId}/adicionar-mensalidades`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ quantidade: Number(mensForm.quantidade), primeira_data: mensForm.primeira_data, valor: Number(mensForm.valor) })
      });
      const resp = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resp.error || 'Erro ao adicionar mensalidade');
      setMensModal(false);
      onRefresh();
      toast.success(`${resp.criadas} mensalidade(s) criada(s): ${(resp.referencias || []).join(', ')}.`);
    } catch (e: any) {
      toast.error(e?.message || 'Erro ao adicionar mensalidade');
    } finally {
      setSaving(false);
    }
  };

  // Mural da Vergonha
  const [muralModalOpen, setMuralModalOpen] = useState(false);
  // Pedido vindo do cabeçalho do perfil ("Enviar p/ mural") abre a janela aqui
  useEffect(() => {
    if (muralPedido > 0) {
      setMuralModalOpen(true);
      onMuralPedidoAtendido?.();
    }
  }, [muralPedido]);
  const [muralInput, setMuralInput] = useState({ valor_divida: '', tipo_divida: '' });

  const handleEnviarMural = async () => {
    if (!muralInput.valor_divida || !muralInput.tipo_divida) return toast.error('Preencha o valor e o tipo!');
    try {
      await fetch('/api/mural', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          aluno_id: alunoId, 
          nome_cliente: aluno?.nome, 
          valor_divida: Number(muralInput.valor_divida), 
          tipo_divida: muralInput.tipo_divida 
        })
      });
      setMuralModalOpen(false);
      setMuralInput({ valor_divida: '', tipo_divida: '' });
      toast.success('Aluno enviado para o Mural da Vergonha!');
    } catch (e) {
      console.error(e);
      toast.error('Erro ao enviar.');
    }
  };

  const isEligibleForDiscount = (vencimento: string) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const venc = new Date(vencimento + 'T12:00:00');
    venc.setHours(0,0,0,0);
    return today <= venc;
  };

  const handleBaixa = async () => {
    if (!baixaModal.id) return;
    setSaving(true);
    const token = localStorage.getItem('acorde_token');
    await fetch(`/api/pagamentos/${baixaModal.id}/baixa`, { 
      method: 'PATCH', 
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }, 
      body: JSON.stringify({ metodo_pagamento: baixaMetodo, valor_pago: valorFinal }) 
    });
    setSaving(false);
    setBaixaModal({ id: null, open: false, valor: 0, vencimento: '' });
    onRefresh();
    toast.success('Baixa realizada com sucesso!');
  };

  const handleEditDate = async (id: number) => {
    if (!editDate) return;
    setSaving(true);
    const token = localStorage.getItem('acorde_token');
    await fetch(`/api/pagamentos/${id}`, { 
      method: 'PATCH', 
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }, 
      body: JSON.stringify({ data_vencimento: editDate }) 
    });
    setSaving(false);
    setEditingId(null);
    onRefresh();
    toast.success('Data de vencimento atualizada!');
  };

  const pendentes = financeiro.filter(f => f.status !== 'pago' && f.status !== 'cancelado').sort((a, b) => new Date((a.data_vencimento || '2099-12-31') + 'T12:00:00').getTime() - new Date((b.data_vencimento || '2099-12-31') + 'T12:00:00').getTime());
  const pagos = financeiro.filter(f => f.status === 'pago').sort((a, b) => new Date((b.data_vencimento || '2099-12-31') + 'T12:00:00').getTime() - new Date((a.data_vencimento || '2099-12-31') + 'T12:00:00').getTime());
  const sorted = [...pendentes, ...pagos];

  return (
    <div className="space-y-6">
      {mensModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h2 className="text-lg font-black text-black uppercase italic"><R m="ADICIONAR MENSALIDADE" /></h2>
              <button onClick={() => setMensModal(false)}><X className="w-6 h-6" /></button>
            </div>
            <p className="text-[11px] font-bold text-[#8e7164] uppercase">Cria a cobrança no financeiro (previsibilidade). Se informar mais de uma, as seguintes vencem nos meses seguintes, sem pular mês.</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-black text-black uppercase block mb-1">Vencimento da 1ª</label>
                <input type="date" value={mensForm.primeira_data} onChange={e => setMensForm({ ...mensForm, primeira_data: e.target.value })} className="w-full bg-white border-4 border-black p-3 text-sm outline-none" />
              </div>
              <div>
                <label className="text-[10px] font-black text-black uppercase block mb-1">Valor (R$)</label>
                <input type="number" value={mensForm.valor} onChange={e => setMensForm({ ...mensForm, valor: e.target.value })} className="w-full bg-white border-4 border-black p-3 text-sm outline-none" />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-black text-black uppercase block mb-1">Quantidade de mensalidades</label>
              <input type="number" min={1} max={24} value={mensForm.quantidade} onChange={e => setMensForm({ ...mensForm, quantidade: e.target.value })} className="w-full bg-white border-4 border-black p-3 text-sm outline-none" />
            </div>
            <Button onClick={handleAdicionarMensalidade} disabled={saving} className="w-full">
              {saving ? 'SALVANDO...' : <R m="CRIAR MENSALIDADE" />}
            </Button>
          </Card>
        </div>
      )}
      {vistaModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h2 className="text-lg font-black text-black uppercase italic"><R m="PAGO À VISTA" /></h2>
              <button onClick={() => setVistaModal(false)}><X className="w-6 h-6" /></button>
            </div>
            <p className="text-[11px] font-bold text-[#8e7164] uppercase">As mensalidades ainda não pagas serão canceladas e este aluno passa a ter uma única cobrança (o valor total). As já pagas continuam como estão.</p>
            <div>
              <label className="text-[10px] font-black text-black uppercase block mb-1">Forma de pagamento</label>
              <select value={vistaForm.forma_pagamento} onChange={e => setVistaForm({ ...vistaForm, forma_pagamento: e.target.value })} className="w-full bg-white border-4 border-black p-3 text-sm outline-none">
                <option value="cartao_credito">Cartão de crédito (parcelado na fatura)</option>
                <option value="pix">PIX</option>
                <option value="dinheiro">Dinheiro</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-[11px] font-black uppercase text-black">
              <input type="checkbox" checked={vistaForm.registrar_pagamento} onChange={e => setVistaForm({ ...vistaForm, registrar_pagamento: e.target.checked })} className="w-4 h-4" />
              Registrar também o pagamento total (como pago)
            </label>
            {vistaForm.registrar_pagamento && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-black uppercase block mb-1">Valor total (R$)</label>
                  <input type="number" value={vistaForm.valor_total} onChange={e => setVistaForm({ ...vistaForm, valor_total: e.target.value })} className="w-full bg-white border-4 border-black p-3 text-sm outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-black uppercase block mb-1">Data do pagamento</label>
                  <input type="date" value={vistaForm.data_pagamento} onChange={e => setVistaForm({ ...vistaForm, data_pagamento: e.target.value })} className="w-full bg-white border-4 border-black p-3 text-sm outline-none" />
                </div>
              </div>
            )}
            {vistaForm.forma_pagamento === 'cartao_credito' && (
              <div>
                <label className="text-[10px] font-black text-black uppercase block mb-1">Parcelas no cartão</label>
                <input type="number" min={1} max={24} value={vistaForm.parcelas_cartao} onChange={e => setVistaForm({ ...vistaForm, parcelas_cartao: e.target.value })} className="w-full bg-white border-4 border-black p-3 text-sm outline-none" />
              </div>
            )}
            <Button onClick={handlePagoAVista} disabled={saving} className="w-full">
              {saving ? 'SALVANDO...' : <R m="CONFIRMAR PAGAMENTO À VISTA" />}
            </Button>
          </Card>
        </div>
      )}
      <FinanceiroTracker financeiro={financeiro.filter(f => f.status !== 'cancelado')} total={total_parcelas || financeiro.filter(f => f.status !== 'cancelado').length} />
      
      <Card className="overflow-hidden p-0">
        <div className="p-4 border-b-4 border-black bg-black flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h3 className="font-black text-white uppercase text-[10px] tracking-widest">Extrato de Faturas</h3>
            <Badge color="bege">{pendentes.length} PENDENTES</Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={abrirAdicionarMensalidade}
              className="bg-white text-black px-4 py-2 text-[10px] font-black uppercase border-2 border-white shadow-[2px_2px_0_#fff] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
            >
              + Adicionar mensalidade
            </button>
            <button
              onClick={() => { setVistaForm(f => ({ ...f, valor_total: String(aluno?.matriculas?.[0]?.valor_parcela || '') })); setVistaModal(true); }}
              className="bg-[#22c55e] text-white px-4 py-2 text-[10px] font-black uppercase border-2 border-white shadow-[2px_2px_0_#fff] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
            >
              Pago à vista (sem mensalidades)
            </button>
            <button 
              onClick={() => onOpenRemanejar()}
              className="bg-[#ff6b00] text-white px-4 py-2 text-[10px] font-black uppercase border-2 border-white shadow-[2px_2px_0_#fff] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
            >
              Remanejar Pagamentos Pendentes
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#feccba] border-b-2 border-black">
              <tr>
                <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-left tracking-widest"><R m="DESCRIÇÃO" /></th>
                <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-left tracking-widest"><R m="VENCIMENTO" /></th>
                <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-left tracking-widest"><R m="VALOR" /></th>
                <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-left tracking-widest"><R m="STATUS" /></th>
                <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-right tracking-widest"><R m="AÇÕES" /></th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-[#e2bfb0]">
              {sorted.map(fat => (
                <tr key={fat.id} className="hover:bg-[#ffeae1] transition-all">
                  <td className="px-6 py-4">
                    <p className="font-black text-black text-sm uppercase">{fat.tipo_receita === 'mensalidade' ? 'Mensalidade' : (fat.descricao || fat.tipo_receita)}</p>
                    <p className="text-[9px] text-[#8e7164] font-black uppercase tracking-tighter">{fat.referencia_mes_ano}</p>
                  </td>
                  <td className="px-6 py-4">
                    {editingId === fat.id ? (
                      <div className="flex items-center gap-2">
                        <input type="date" value={editDate} onChange={e => setEditDate(e.target.value)} className="bg-white border-2 border-black p-1 text-[10px] font-black outline-none" />
                        <button onClick={() => handleEditDate(fat.id)} className="bg-black text-white p-1 border border-black"><Check className="w-3 h-3" /></button>
                        <button onClick={() => setEditingId(null)} className="bg-white text-black p-1 border border-black"><X className="w-3 h-3" /></button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="font-black text-[#261812] text-sm">{format(new Date(fat.data_vencimento + 'T12:00:00'), 'dd/MM/yyyy')}</span>
                        {fat.status !== 'pago' && (
                          <button onClick={() => { setEditingId(fat.id); setEditDate(fat.data_vencimento); }} className="text-[#8e7164] hover:text-black"><Edit3 className="w-3 h-3" /></button>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 font-black text-black text-lg italic">R$ {Number(fat.status === 'pago' ? (fat.valor_pago != null ? fat.valor_pago : fat.valor) : fat.valor).toFixed(2).replace('.', ',')}</td>
                  <td className="px-6 py-4">
                    <Badge color={fat.status === 'pago' ? 'green' : 'red'}>{fat.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {fat.status !== 'pago' ? (
                      <Button onClick={() => {
                        const eligible = isEligibleForDiscount(fat.data_vencimento);
                        const suggested = (eligible && fat.valor_com_desconto) ? Number(fat.valor_com_desconto) : Number(fat.valor);
                        setBaixaModal({ id: fat.id, open: true, valor: Number(fat.valor), valor_desconto: fat.valor_com_desconto, vencimento: fat.data_vencimento });
                        setValorFinal(suggested);
                      }}><R m="DAR BAIXA" /></Button>
                    ) : (
                      <Badge color="bege"><R m="QUITADO" /></Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      
      {/* Modal Baixa */}
      <AnimatePresence>
        {baixaModal.open && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <Card className="w-full max-w-sm p-8 space-y-6">
              <div className="flex items-center justify-between border-b-2 border-black pb-4">
                <h2 className="text-xl font-black text-black uppercase italic"><R m="DAR BAIXA" /></h2>
                <button onClick={() => setBaixaModal({ id: null, open: false, valor: 0, vencimento: '' })}><X className="w-6 h-6" /></button>
              </div>
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 border-2 border-black">
                   <p className="text-[8px] font-black uppercase text-[#8e7164]">Valor Original: R$ {baixaModal.valor.toFixed(2)}</p>
                   {baixaModal.valor_desconto && (
                       <p className={`text-[8px] font-black uppercase ${isEligibleForDiscount(baixaModal.vencimento) ? 'text-green-600' : 'text-red-600'}`}>
                           Valor c/ Desconto: R$ {Number(baixaModal.valor_desconto).toFixed(2)}
                           {isEligibleForDiscount(baixaModal.vencimento) ? ' (DISPONÍVEL)' : ' (VENCIDO)'}
                       </p>
                   )}
                </div>

                <div className="space-y-1">
                    <label className="text-[9px] font-black text-black uppercase block tracking-widest">Valor Recebido (R$)</label>
                    <input 
                        type="number"
                        className="w-full bg-white border-4 border-black p-3 font-black text-lg text-black outline-none"
                        value={valorFinal}
                        onChange={e => setValorFinal(Number(e.target.value))}
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-[9px] font-black text-black uppercase block tracking-widest">Método de Pagamento</label>
                    <select 
                    value={baixaMetodo} 
                    onChange={e => setBaixaMetodo(e.target.value)} 
                    className="w-full bg-white border-4 border-black p-3 font-black text-sm text-black outline-none"
                    >
                    <option value="pix">PIX</option>
                    <option value="dinheiro">Dinheiro</option>
                    <option value="cartao_credito">Cartão de Crédito</option>
                    <option value="cartao_debito">Cartão de Débito</option>
                    <option value="transferencia">Transferência</option>
                    </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <Button variant="secondary" className="flex-1" onClick={() => setBaixaModal({ ...baixaModal, open: false })}><R m="CANCELAR" /></Button>
                <Button className="flex-1" onClick={handleBaixa} disabled={saving}><R m="CONFIRMAR" /></Button>
              </div>
            </Card>
          </div>
        )}
      </AnimatePresence>

      {/* MURAL DA VERGONHA MODAL NO PERFIL */}
      <AnimatePresence>
        {muralModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#1A1A1A] border-4 border-[#8B0000] w-full max-w-md p-6 relative shadow-[16px_16px_0_#8B0000]">
              <button onClick={() => setMuralModalOpen(false)} className="absolute top-4 right-4 text-white hover:scale-110 transition-transform"><X className="w-6 h-6" /></button>
              
              <div className="flex items-center gap-3 mb-6">
                <ShieldAlert className="w-6 h-6 text-white" />
                <h3 className="text-xl font-black uppercase text-white tracking-tighter">Mural da Vergonha</h3>
              </div>

              <div className="space-y-4">
                <div>
                   <label className="text-[10px] font-bold text-white/50 block mb-1 uppercase">Aluno</label>
                   <input type="text" disabled value={aluno.nome} className="w-full bg-white/10 border border-white/20 p-3 text-xs text-white uppercase outline-none" />
                </div>
                <div>
                   <label className="text-[10px] font-bold text-white/50 block mb-1 uppercase">Valor da Dívida (R$)</label>
                   <input type="number" value={muralInput.valor_divida} onChange={e => setMuralInput({...muralInput, valor_divida: e.target.value})} placeholder="Ex: 250.00" className="w-full bg-black border border-white/20 p-3 text-xs text-white uppercase outline-none focus:border-[#FF8A00]" />
                </div>
                <div>
                   <label className="text-[10px] font-bold text-white/50 block mb-1 uppercase">Tipo da Dívida</label>
                   <input type="text" value={muralInput.tipo_divida} onChange={e => setMuralInput({...muralInput, tipo_divida: e.target.value})} placeholder="Ex: Mensalidade, Taxa de Matrícula..." className="w-full bg-black border border-white/20 p-3 text-xs text-white uppercase outline-none focus:border-[#FF8A00]" />
                </div>
              </div>

              <div className="mt-8">
                 <button onClick={handleEnviarMural} className="w-full bg-[#8B0000] text-white font-black uppercase py-4 text-sm hover:bg-white hover:text-[#8B0000] transition-colors border-2 border-[#8B0000]">
                   Enviar para o Mural
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}


export default function AlunoPerfil() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [aluno, setAluno] = useState<any>(null);
  const [agenda, setAgenda] = useState<any[]>([]);
  const [financeiro, setFinanceiro] = useState<any[]>([]);
  const [frequencia, setFrequencia] = useState<any[]>([]);
  const [materiais, setMateriais] = useState<any[]>([]);
  const [professores, setProfessores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('geral');
  const [muralPedido, setMuralPedido] = useState(0);
  // O mural fica na aba Financeiro: abre a aba e a janela do mural
  const setMuralModalOpen = (abrir: boolean) => {
    if (!abrir) return;
    setActiveTab('financeiro');
    setMuralPedido((n) => n + 1);
  };
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [contratoModal, setContratoModal] = useState(false);
  const [verContratoAssinadoModal, setVerContratoAssinadoModal] = useState(false);
  const [contratoAssinadoAtivo, setContratoAssinadoAtivo] = useState<any>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  const [savingEdit, setSavingEdit] = useState(false);
  const [cursos, setCursos] = useState<any[]>([]);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showAgendaList, setShowAgendaList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [remanejarModal, setRemanejarModal] = useState(false);
  const [novaDataInicio, setNovaDataInicio] = useState('');
  
  const handleRemanejarPagamentos = async () => {
    if (!novaDataInicio) return;
    setSaving(true);
    try {
        const token = localStorage.getItem('acorde_token');
        const res = await fetch(`/api/alunos/${id}/remanejar-pagamentos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ nova_data_inicio: novaDataInicio })
        });
        const resp = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(resp.error || 'Erro ao remanejar pagamentos');
        setRemanejarModal(false);
        await fetchData();
        toast.success(resp.atualizados ? `${resp.atualizados} parcela(s) remanejada(s): de ${resp.primeira.split('-').reverse().join('/')} até ${resp.ultima.split('-').reverse().join('/')}` : (resp.message || 'Nada para remanejar.'));
    } catch (e: any) {
        toast.error(e?.message || 'Erro ao remanejar');
    } finally {
        setSaving(false);
    }
  };
  const [remanejarAulasModal, setRemanejarAulasModal] = useState(false);
  const [novaDataAulas, setNovaDataAulas] = useState('');
  
  const [adicionarAulasModal, setAdicionarAulasModal] = useState(false);
  const [addAulasForm, setAddAulasForm] = useState({
    quantidade: 4,
    data_primeira_aula: format(new Date(), 'yyyy-MM-dd'),
    horario: '',
    professor_id: '',
    curso_id: '',
    atualizar_matricula: true
  });

  // Abre o modal já preenchido com a ÚLTIMA aula real do aluno (a matrícula pode estar desatualizada)
  const abrirAdicionarAulas = () => {
    const reais = agenda
      .filter((a: any) => a.status !== 'cancelada' && (a.data || '2099-12-31') < '2099-01-01')
      .sort((a: any, b: any) => String(a.data).localeCompare(String(b.data)));
    const ultima: any = reais[reais.length - 1];
    const m = aluno?.matriculas?.[0];
    let inicio = new Date();
    inicio.setHours(12, 0, 0, 0);
    if (ultima?.data) {
      const d = new Date(ultima.data + 'T12:00:00');
      d.setDate(d.getDate() + 7);
      const hojeMeioDia = new Date(); hojeMeioDia.setHours(12, 0, 0, 0);
      while (d < hojeMeioDia) d.setDate(d.getDate() + 7);
      inicio = d;
    }
    setAddAulasForm({
      quantidade: 4,
      data_primeira_aula: format(inicio, 'yyyy-MM-dd'),
      horario: String(ultima?.horario || m?.horario || '').slice(0, 5),
      professor_id: String(ultima?.professor_id || m?.professor_id || professores[0]?.id || ''),
      curso_id: String(ultima?.curso_id || m?.curso_id || cursos[0]?.id || ''),
      atualizar_matricula: true
    });
    setAdicionarAulasModal(true);
  };

  const handleAdicionarAulas = async () => {
    if (!addAulasForm.data_primeira_aula) {
      return toast.error('Informe a data da primeira aula');
    }
    const qtd = Number(addAulasForm.quantidade);
    if (!qtd || qtd <= 0) {
      return toast.error('Informe uma quantidade válida de aulas');
    }
    if (!addAulasForm.horario) return toast.error('Informe o horário da aula');
    if (!addAulasForm.professor_id) return toast.error('Escolha o professor');
    setSaving(true);
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/alunos/${id}/adicionar-aulas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...addAulasForm, quantidade: qtd })
      });
      if (res.ok) {
        const data = await res.json();
        toast.success(`🎉 ${data.count} aulas adicionadas${data.matricula_atualizada ? ' e horário fixo do aluno atualizado' : ''}!`);
        (data.avisos || []).forEach((a: string) => toast.warning(`Conflito de horário: ${a}`, { duration: 12000 }));
        setAdicionarAulasModal(false);
        await fetchData();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || 'Erro ao adicionar aulas');
      }
    } catch (e: any) {
      toast.error(e.message || 'Erro ao adicionar aulas');
    } finally {
      setSaving(false);
    }
  };
  
  const handleRemanejarAulas = async () => {
    if (!novaDataAulas) return;
    setSaving(true);
    try {
        const token = localStorage.getItem('acorde_token');
        const res = await fetch(`/api/alunos/${id}/remanejar-aulas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ nova_data_inicio: novaDataAulas })
        });
        const resp = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(resp.error || 'Erro ao remanejar aulas');
        setRemanejarAulasModal(false);
        await fetchData();
        toast.success(resp.atualizadas ? `${resp.atualizadas} aula(s) remanejada(s).` : (resp.message || 'Nada para remanejar.'));
    } catch (e: any) {
        toast.error(e?.message || 'Erro ao remanejar');
    } finally {
        setSaving(false);
    }
  };

  // Reagendamento
  const [rescheduleModal, setRescheduleModal] = useState<{ open: boolean, aulaId: string | null, type: 'emergencial' | 'permanente', data: string, horario: string }>({ open: false, aulaId: null, type: 'emergencial', data: '', horario: '' });
  const [rescheduling, setRescheduling] = useState(false);

  // Materiais
  const [materialModal, setMaterialModal] = useState(false);
  const [novoMaterial, setNovoMaterial] = useState({ titulo: '', url: '', tipo: 'link' });
  const [savingMaterial, setSavingMaterial] = useState(false);

  // Impressão de Fichas
  const [printAula, setPrintAula] = useState<any>(null);



  const fetchAgenda = async () => {
    const token = localStorage.getItem('acorde_token');
    const res = await fetch(`/api/alunos/${id}/agenda?start=2020-01-01&end=2030-01-01`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());
    setAgenda(res);
    setFrequencia(res.filter((a: any) => (a.data || '2099-12-31') < new Date().toISOString().substring(0, 10) || a.status !== 'pendente'));
  };

  const fetchData = async () => {
    const token = localStorage.getItem('acorde_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    setLoading(true);
    try {
      const [alunoData, aData, fData, mData, cData, pData] = await Promise.all([
        fetch(`/api/alunos/${id}`, { headers }).then(res => res.ok ? res.json() : null),
        fetch(`/api/alunos/${id}/agenda?start=2020-01-01&end=2030-01-01`, { headers }).then(res => res.ok ? res.json() : []),
        fetch(`/api/alunos/${id}/financeiro`, { headers }).then(res => res.ok ? res.json() : []),
        fetch(`/api/alunos/${id}/materiais`, { headers }).then(res => res.ok ? res.json() : []),
        fetch(`/api/cursos`, { headers }).then(res => res.ok ? res.json() : []),
        fetch(`/api/professores`, { headers }).then(res => res.ok ? res.json() : [])
      ]);
      
      setAluno(alunoData);
      setAgenda(Array.isArray(aData) ? aData : []);
      setFinanceiro(Array.isArray(fData) ? fData : []);
      setMateriais(Array.isArray(mData) ? mData : []);
      setCursos(Array.isArray(cData) ? cData : []);
      setProfessores(Array.isArray(pData) ? pData : []);
      setFrequencia((Array.isArray(aData) ? aData : []).filter((a: any) => (a.data || '2099-12-31') < new Date().toISOString().substring(0, 10) || a.status !== 'pendente'));
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const data = new FormData();
    data.append('icon', file);
    const token = localStorage.getItem('acorde_token');

    setUploadingAvatar(true);
    try {
      const res = await fetch('/api/gamificacao/upload', { 
        method: 'POST', 
        headers: { 'Authorization': `Bearer ${token}` },
        body: data 
      });
      if (res.ok) {
        const json = await res.json();
        const updateRes = await fetch(`/api/alunos/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ foto_url: json.url })
        });
        if (updateRes.ok) {
          setAluno({ ...aluno, foto_url: json.url });
          toast.success('Foto atualizada!');
        }
      }
    } catch (err) { console.error(err); } 
    finally { setUploadingAvatar(false); }
  };

  const handleSaveEdit = async () => {
    const token = localStorage.getItem('acorde_token');
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/alunos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(editFormData)
      });

      if (res.ok) {
        const resp = await res.json().catch(() => ({}));
        setIsEditModalOpen(false);
        toast.success('Perfil e agenda atualizados com sucesso!');
        (resp.avisos || []).forEach((a: string) => toast.warning(a, { duration: 10000 }));
        await fetchData();
      } else {
        const errData = await res.json().catch(() => ({}));
        toast.error(`Erro ao salvar: ${errData.error || 'Tente novamente.'}`);
      }
    } catch (err) { 
      console.error(err);
      toast.error('Erro de conexão ao salvar alterações.');
    } finally {
      setSavingEdit(false);
    }
  };

  const DIAS_SEMANA = ['DOMINGO', 'SEGUNDA', 'TERÇA', 'QUARTA', 'QUINTA', 'SEXTA', 'SÁBADO'];

  // Compara a matrícula com a próxima aula em aberto; se não bater, o sistema avisa (e deixa corrigir)
  const divergenciaAgenda = (() => {
    const m = aluno?.matriculas?.[0];
    if (!m || m.status !== 'ativa') return null;
    const hoje = format(new Date(), 'yyyy-MM-dd');
    const futuras = agenda
      .filter((a: any) => ['pendente', 'confirmada', 'aguardando_confirmacao'].includes(a.status) && a.data >= hoje && a.data < '2099-01-01' && !a.data_original)
      .sort((a: any, b: any) => String(a.data).localeCompare(String(b.data)));
    const prox: any = futuras[0];
    if (!prox) return null;
    const dow = new Date(prox.data + 'T12:00:00').getDay();
    const mesmoDia = dow === Number(m.dia_semana);
    const mesmaHora = String(prox.horario).slice(0, 5) === String(m.horario).slice(0, 5);
    const mesmoProf = !m.professor_id || Number(prox.professor_id) === Number(m.professor_id);
    if (mesmoDia && mesmaHora && mesmoProf) return null;
    const nomeProf = (pid: any) => (professores.find((p: any) => Number(p.id) === Number(pid))?.nome || `professor ${pid}`).split(' ')[0];
    return {
      matricula: `${DIAS_SEMANA[Number(m.dia_semana)] ?? '?'} ${String(m.horario).slice(0, 5)}${mesmoProf ? '' : ` com ${nomeProf(m.professor_id)}`}`,
      aulas: `${DIAS_SEMANA[dow]} ${String(prox.horario).slice(0, 5)}${mesmoProf ? '' : ` com ${nomeProf(prox.professor_id)}`}`
    };
  })();

  const sincronizarAgenda = async (modo: 'aulas_para_matricula' | 'matricula_para_aulas') => {
    if (modo === 'matricula_para_aulas' && !window.confirm('Mover TODAS as aulas futuras em aberto para o dia/horário/professor da matrícula?')) return;
    setSaving(true);
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/alunos/${id}/sincronizar-agenda`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ modo })
      });
      const resp = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resp.error || 'Erro ao sincronizar');
      toast.success(modo === 'aulas_para_matricula' ? 'Matrícula atualizada para o horário real das aulas.' : `${resp.atualizadas || 0} aula(s) movida(s) para o horário da matrícula.`);
      if (resp.divergentes?.length) toast.warning(`${resp.divergentes.length} aula(s) não puderam ser ajustadas.`);
      await fetchData();
    } catch (e: any) {
      toast.error(e?.message || 'Erro ao sincronizar a agenda');
    } finally {
      setSaving(false);
    }
  };

  const handleReschedule = async () => {
    setRescheduling(true);
    const token = localStorage.getItem('acorde_token');
    try {
      if (rescheduleModal.aulaId) {
        const res = await fetch(`/api/agenda/${rescheduleModal.aulaId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ data: rescheduleModal.data, horario: rescheduleModal.horario })
        });
        if (res.ok) {
          toast.success('Aula remarcada com sucesso!');
        } else {
          toast.error('Erro ao remarcar aula.');
        }
      }
      fetchAgenda();
      setRescheduleModal({ ...rescheduleModal, open: false });
    } catch (err) {
      console.error(err);
      toast.error('Erro ao remarcar aula.');
    }
    setRescheduling(false);
  };

  const handleAddMaterial = async () => {
    if (!novoMaterial.titulo || !novoMaterial.url) return;
    setSavingMaterial(true);
    const token = localStorage.getItem('acorde_token');
    const res = await fetch(`/api/alunos/${id}/materiais`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(novoMaterial)
    });
    if (res.ok) {
      const data = await res.json();
      setMateriais([data, ...materiais]);
      setMaterialModal(false);
      setNovoMaterial({ titulo: '', url: '', tipo: 'link' });
      toast.success('Material adicionado!');
    }
    setSavingMaterial(false);
  };

  const handleDeleteMaterial = async (matId: number) => {
    if (!confirm('Deseja remover este material?')) return;
    const token = localStorage.getItem('acorde_token');
    await fetch(`/api/materiais/${matId}`, { 
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setMateriais(materiais.filter(m => m.id !== matId));
    toast.success('Material removido!');
  };

  const updateAttendance = async (aulaId: string, status: string) => {
    const token = localStorage.getItem('acorde_token');
    await fetch(`/api/agenda/${aulaId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
    fetchAgenda();
    toast.success('Status atualizado!');
  };

  if (loading) return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#1a0a05] text-[#ff6b00] font-['Space_Mono'] select-none">
      <style>{`
        @keyframes splashLoading {
          0% { width: 0%; }
          50% { width: 65%; }
          100% { width: 100%; }
        }
      `}</style>
      <div className="flex flex-col items-center gap-6 max-w-[280px] w-full text-center">
        <img 
          src="/assets/Logo Laranja.png" 
          alt="Studio Acorde" 
          className="w-48 object-contain animate-pulse" 
        />
        <div className="w-full h-5 bg-[#261812] border-4 border-black p-0.5 overflow-hidden shadow-[2px_2px_0_#000]">
          <div 
            className="h-full bg-[#ff6b00]"
            style={{ animation: 'splashLoading 2s infinite ease-in-out' }}
          />
        </div>
        <span className="text-[9px] font-black tracking-widest uppercase text-[#8e7164] animate-pulse">
          Carregando...
        </span>
      </div>
    </div>
  );

  if (!aluno) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#1a0a05] text-[#ff6b00] font-['Space_Mono'] p-6 text-center">
        <AlertCircle className="w-12 h-12 mb-4 text-[#ff6b00]" />
        <h2 className="text-xl font-black uppercase text-white mb-2">Aluno não encontrado</h2>
        <p className="text-xs text-[#8e7164] mb-6">O perfil solicitado não foi carregado ou não existe.</p>
        <button 
          onClick={() => navigate('/alunos')}
          className="bg-[#ff6b00] text-white font-black uppercase px-6 py-3 border-2 border-black shadow-[3px_3px_0_#000] text-xs"
        >
          Voltar para Lista de Alunos
        </button>
      </div>
    );
  }

  const isMinor = () => {
    if (aluno?.responsavel_nome && aluno.responsavel_nome.trim() !== '') return true;
    if (aluno?.responsavel_cpf && aluno.responsavel_cpf.trim() !== '') return true;
    if (!aluno?.data_nascimento) return false;
    const age = new Date().getFullYear() - new Date(aluno.data_nascimento).getFullYear();
    return age < 18;
  };

  // ---------- Tablet/PC: cabeçalho e aba "Dados e contrato" no visual novo ----------
  const abrirEditar = () => {
    const m = aluno.matriculas?.[0];
    setEditFormData({ 
      ...aluno, 
      curso_id: m?.curso_id || '',
      professor_id: m?.professor_id ? m.professor_id.toString() : '',
      valor_parcela: m?.valor_parcela || '',
      valor_com_desconto: m?.valor_com_desconto || '',
      dia_vencimento: m?.dia_vencimento || '',
      total_parcelas: m?.total_parcelas || 6,
      forma_pagamento: m?.forma_pagamento || 'mensal',
      parcelas_cartao: m?.parcelas_cartao ?? '',
      vigencia_meses: m?.vigencia_meses ?? '',
      dia_semana: m?.dia_semana !== undefined && m?.dia_semana !== null ? m.dia_semana : '',
      horario: m?.horario ? m.horario.substring(0, 5) : ''
    });
    setIsEditModalOpen(true);
  };

  const DIAS_NOVOS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const FORMAS_PAGAMENTO: Record<string, string> = { mensal: 'Mensalidades', cartao_credito: 'À vista no cartão de crédito', pix: 'À vista no PIX', dinheiro: 'À vista em dinheiro' };
  const reais = (v: any) => (v === null || v === undefined || v === '' || isNaN(Number(v))) ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const dataBR = (d: any) => d ? format(new Date(String(d).slice(0, 10) + 'T12:00:00'), 'dd/MM/yyyy') : '—';
  const matAtual = aluno.matriculas?.[0];
  const profAtual = professores.find((p: any) => String(p.id) === String(matAtual?.professor_id ?? ''));
  const diaHoraAtual = matAtual && matAtual.dia_semana !== null && matAtual.dia_semana !== undefined && matAtual.dia_semana !== ''
    ? `${DIAS_NOVOS[Number(matAtual.dia_semana)] ?? ''}${matAtual.horario ? ` às ${String(matAtual.horario).slice(0, 5)}` : ''}`
    : (matAtual?.horario ? String(matAtual.horario).slice(0, 5) : '');
  const hojeStr = format(new Date(), 'yyyy-MM-dd');
  const saldoAulas = agenda.filter((a: any) => a.status?.toLowerCase() === 'pendente').length;
  const vencidas = financeiro.filter((f: any) => ['pendente', 'atrasado'].includes(f.status) && f.data_vencimento && String(f.data_vencimento) < hojeStr);
  const totalDevido = vencidas.reduce((t: number, f: any) => t + (Number(f.valor) || 0), 0);
  const proxAula: any = agenda
    .filter((a: any) => (a.data || '') >= hojeStr && !a.data?.includes('2099'))
    .sort((a: any, b: any) => `${a.data} ${a.horario || ''}`.localeCompare(`${b.data} ${b.horario || ''}`))[0];
  const contratoAssinadoAtual = aluno?.contratos?.find((c: any) => c.status === 'assinado');
  const telWhats = String(aluno?.telefone || aluno?.responsavel_telefone || '').replace(/\D/g, '');
  const linkWhatsAluno = telWhats.length >= 10 ? `https://wa.me/${telWhats.length >= 12 && telWhats.startsWith('55') ? telWhats : `55${telWhats}`}` : '';
  const contratoMsg = (() => {
    const link = `${window.location.origin}/login?abrir=contrato`;
    const tel = String(aluno?.responsavel_telefone || aluno?.telefone || '').replace(/\D/g, '');
    const numero = tel.length >= 12 && tel.startsWith('55') ? tel : tel ? `55${tel}` : '';
    const nome = String(aluno?.responsavel_nome || aluno?.nome || '').trim().split(/\s+/)[0] || '';
    const mensagem = `Olá${nome ? `, ${nome}` : ''}! Aqui é do Studio Acorde 🎶 Seu contrato está pronto para assinar pelo celular. Toque no link, entre com o e-mail ${aluno?.email || 'cadastrado na escola'} e crie sua senha (no primeiro acesso). O contrato já abre para você assinar: ${link}`;
    return { numero, mensagem };
  })();
  const aulasFeitas = frequencia.filter((a: any) => ['realizada', 'presente'].includes(a.status?.toLowerCase())).length;
  const faltas = frequencia.filter((a: any) => ['falta_aluno', 'ausente', 'falta'].includes(a.status?.toLowerCase())).length;
  const aRepor = agenda.filter((a: any) => a.status === 'a_repor' || (a.data || '').includes('2099')).length;
  const finAtivos = financeiro.filter((f: any) => f.status !== 'cancelado');
  const parcelasPagas = finAtivos.filter((f: any) => f.status === 'pago').length;
  const parcelasTotal = Number(matAtual?.total_parcelas) || finAtivos.length;
  const statusRotulo = aluno.status ? String(aluno.status).charAt(0).toUpperCase() + String(aluno.status).slice(1) : '—';

  const Campo = ({ rotulo, valor }: { rotulo: string; valor: React.ReactNode }) => (
    <div><dt>{rotulo}</dt><dd>{valor === null || valor === undefined || valor === '' ? <span style={{ color: 'var(--crm-muted)' }}>Não informado</span> : valor}</dd></div>
  );

  const cabecalhoNovo = (
    <section className="hidden md:block shrink-0 relative z-10" style={{ background: 'var(--crm-surface)', borderBottom: '1px solid var(--crm-line)' }}>
      <div className="max-w-[1440px] mx-auto w-full px-[clamp(16px,2.6vw,36px)] pt-4 pb-3 flex flex-col gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <Botao variante="ghost" className="crm-btn-icon" onClick={() => navigate('/alunos')} aria-label="Voltar para a lista de alunos" title="Voltar para a lista">
            <ArrowLeft size={20} />
          </Botao>
          <label className="relative cursor-pointer group shrink-0" title="Trocar foto">
            <CrmAvatar nome={aluno.nome} foto={aluno.foto_url} tamanho={72} />
            <span className="absolute inset-0 rounded-full bg-black/55 text-white text-xs font-bold hidden group-hover:flex items-center justify-center">{uploadingAvatar ? '...' : 'Trocar foto'}</span>
            {uploadingAvatar && <span className="absolute inset-0 rounded-full bg-black/55 text-white text-xs font-bold flex items-center justify-center">...</span>}
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </label>
          <div className="flex-1 min-w-[240px]">
            <h1 className="crm-title truncate" style={{ fontSize: 'clamp(1.5rem, 2.4vw, 2.1rem)' }}>{aluno.nome}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <Pilula cor={aluno.status === 'ativo' ? 'green' : 'neutra'}>{statusRotulo}</Pilula>
              {matAtual?.cursos?.nome && <Pilula cor="orange">{matAtual.cursos.nome}</Pilula>}
              {profAtual?.nome && <Pilula>Prof. {String(profAtual.nome).split(' ').slice(0, 2).join(' ')}</Pilula>}
              {diaHoraAtual && <Pilula cor="blue">{diaHoraAtual}</Pilula>}
              {vencidas.length > 0
                ? <Pilula cor="red">Devendo {reais(totalDevido)}</Pilula>
                : <Pilula cor="green">Financeiro em dia</Pilula>}
              <span className="text-sm" style={{ color: 'var(--crm-muted)' }}>{saldoAulas} aulas pela frente</span>
            </div>
          </div>
          <div className="crm-actions">
            {linkWhatsAluno ? (
              <a href={linkWhatsAluno} target="_blank" rel="noopener noreferrer" className="crm-btn crm-btn-whatsapp"><MessageCircle size={18} /> WhatsApp</a>
            ) : (
              <Botao variante="whatsapp" disabled title="Aluno sem telefone"><MessageCircle size={18} /> WhatsApp</Botao>
            )}
            <Botao onClick={abrirEditar}><Edit size={18} /> Editar</Botao>
            <Botao variante="ghost" onClick={() => setContratoModal(true)}><FileText size={18} /> Contrato</Botao>
            <Botao variante="danger" onClick={() => setMuralModalOpen(true)} title="Enviar para o Mural da Vergonha"><ShieldAlert size={18} /> Mural</Botao>
          </div>
        </div>
        <Filtros<string>
          valor={activeTab}
          onChange={setActiveTab}
          opcoes={[
            { valor: 'geral', rotulo: 'Dados e contrato' },
            { valor: 'agenda', rotulo: 'Aulas e progresso', qtd: saldoAulas },
            { valor: 'financeiro', rotulo: vencidas.length > 0 ? `Financeiro · ${vencidas.length} vencida${vencidas.length > 1 ? 's' : ''}` : 'Financeiro' },
            { valor: 'materiais', rotulo: 'Materiais e fichas', qtd: materiais.length },
          ]}
        />
      </div>
    </section>
  );

  const geralNovo = (
    <div className="hidden md:grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
      <div className="lg:col-span-2 flex flex-col gap-5">
        <Cartao titulo="Dados do aluno" icone={<User size={18} />} extra={<Botao variante="ghost" pequeno onClick={abrirEditar}><Edit size={16} /> Editar</Botao>}>
          <dl className="crm-ap-dl">
            <Campo rotulo="Telefone" valor={aluno.telefone} />
            <Campo rotulo="E-mail" valor={aluno.email} />
            <Campo rotulo="CPF" valor={aluno.cpf} />
            <Campo rotulo="Nascimento" valor={aluno.data_nascimento ? dataBR(aluno.data_nascimento) : ''} />
            <div style={{ gridColumn: '1 / -1' }}><dt>Endereço</dt><dd className="flex items-center gap-2"><MapPin size={16} style={{ color: 'var(--crm-orange)' }} />{aluno.endereco || <span style={{ color: 'var(--crm-muted)' }}>Não informado</span>}</dd></div>
          </dl>
        </Cartao>

        {isMinor() && (
          <Cartao titulo="Responsável" icone={<AlertCircle size={18} style={{ color: 'var(--crm-orange)' }} />}>
            <dl className="crm-ap-dl">
              <Campo rotulo="Nome" valor={aluno.responsavel_nome} />
              <Campo rotulo="CPF" valor={aluno.responsavel_cpf} />
              <Campo rotulo="Telefone" valor={aluno.responsavel_telefone} />
            </dl>
          </Cartao>
        )}

        <Cartao titulo="Matrícula e plano" icone={<BookOpen size={18} />}>
          <dl className="crm-ap-dl">
            <Campo rotulo="Instrumento / curso" valor={matAtual?.cursos?.nome} />
            <Campo rotulo="Professor" valor={profAtual?.nome} />
            <Campo rotulo="Dia e horário fixo" valor={diaHoraAtual} />
            <Campo rotulo="Mensalidade" valor={reais(matAtual?.valor_parcela)} />
            <Campo rotulo="Com desconto (pontualidade)" valor={reais(matAtual?.valor_com_desconto)} />
            <Campo rotulo="Dia do vencimento" valor={matAtual?.dia_vencimento ? `Dia ${matAtual.dia_vencimento}` : ''} />
            <Campo rotulo="Forma de pagamento" valor={FORMAS_PAGAMENTO[matAtual?.forma_pagamento || 'mensal'] || matAtual?.forma_pagamento} />
            <Campo rotulo="Parcelas do contrato" valor={matAtual?.total_parcelas} />
            <Campo rotulo="Tipo de contrato" valor={matAtual?.tipo_contrato === 'avulso' ? 'Avulso' : (matAtual ? 'Padrão' : '')} />
            {matAtual?.vigencia_meses ? <Campo rotulo="Vigência" valor={`${matAtual.vigencia_meses} meses`} /> : null}
          </dl>
        </Cartao>
      </div>

      <div className="flex flex-col gap-5">
        <Cartao variante="dark">
          <div className="crm-stat-label" style={{ color: 'var(--crm-peach)' }}>Próxima aula</div>
          {proxAula ? (
            <>
              <div className="crm-stat-value" style={{ color: '#fff' }}>{format(new Date(proxAula.data + 'T12:00:00'), 'dd/MM')}</div>
              <div className="mt-1 flex items-center gap-2" style={{ color: '#f9f2e6cc' }}>
                <Clock size={16} /> {format(new Date(proxAula.data + 'T12:00:00'), 'EEEE', { locale: ptBR })} às {proxAula.horario?.substring(0, 5)}
                {proxAula.professor_nome ? ` · ${String(proxAula.professor_nome).split(' ')[0]}` : ''}
              </div>
            </>
          ) : (
            <p className="mt-2" style={{ color: '#f9f2e6aa' }}>Nenhuma aula marcada.</p>
          )}
        </Cartao>

        <Cartao titulo="Contrato" icone={<FileText size={18} />}>
          {contratoAssinadoAtual ? (
            <div className="flex flex-col gap-3">
              <Pilula cor="green" className="self-start">Assinado em {new Date(contratoAssinadoAtual.data_assinatura).toLocaleDateString('pt-BR')}</Pilula>
              <p className="text-sm" style={{ color: 'var(--crm-muted)' }}>O aluno assinou o contrato pelo portal.</p>
              <Botao variante="soft" onClick={() => { setContratoAssinadoAtivo(contratoAssinadoAtual); setVerContratoAssinadoModal(true); }}>Ver contrato assinado</Botao>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Pilula cor="yellow" className="self-start">Ainda não assinado</Pilula>
              <p className="text-sm" style={{ color: 'var(--crm-muted)' }}>Mande o link para o aluno assinar pelo celular.</p>
              {!aluno?.email && <p className="text-sm font-bold" style={{ color: 'var(--crm-red)' }}>Cadastre o e-mail do aluno: é com ele que o cliente entra para assinar.</p>}
              <div className="grid grid-cols-2 gap-2">
                <Botao variante="ghost" onClick={() => { navigator.clipboard?.writeText(contratoMsg.mensagem).then(() => toast.success('Link e instruções copiados.')).catch(() => toast.error('Não consegui copiar.')); }}>
                  <Copy size={16} /> Copiar link
                </Botao>
                <a href={contratoMsg.numero ? `https://wa.me/${contratoMsg.numero}?text=${encodeURIComponent(contratoMsg.mensagem)}` : undefined} target="_blank" rel="noopener noreferrer"
                  onClick={e => { if (!contratoMsg.numero) { e.preventDefault(); toast.error('Aluno sem telefone cadastrado.'); } }}
                  className="crm-btn crm-btn-whatsapp"><MessageCircle size={16} /> Enviar</a>
              </div>
            </div>
          )}
          <Botao variante="ghost" className="w-full mt-3" onClick={() => setContratoModal(true)}><FileText size={16} /> Gerar contrato</Botao>
        </Cartao>

        <Cartao titulo="Progresso" icone={<CheckCircle2 size={18} />}>
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex justify-between text-sm mb-1"><span>Aulas realizadas</span><strong>{aulasFeitas} de {agenda.length}</strong></div>
              <Progresso pct={agenda.length ? (aulasFeitas / agenda.length) * 100 : 0} cor="var(--crm-green)" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1"><span>Parcelas pagas</span><strong>{parcelasPagas} de {parcelasTotal}</strong></div>
              <Progresso pct={parcelasTotal ? (parcelasPagas / parcelasTotal) * 100 : 0} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Pilula cor={faltas > 0 ? 'red' : 'neutra'}>{faltas} falta{faltas === 1 ? '' : 's'}</Pilula>
              <Pilula cor={aRepor > 0 ? 'blue' : 'neutra'}>{aRepor} a repor</Pilula>
              <Pilula>{materiais.length} materiais</Pilula>
            </div>
            <Botao variante="ghost" pequeno onClick={() => setActiveTab('agenda')}>Ver aulas e calendário</Botao>
          </div>
        </Cartao>
      </div>
    </div>
  );

  const tabs = [
    { id: 'geral', label: 'INFO', icon: User },
    { id: 'agenda', label: 'AGENDA', icon: Calendar },
    { id: 'financeiro', label: 'MONEY', icon: CreditCard },
    { id: 'materiais', label: 'FILES', icon: BookOpen },
  ];

  return (
    <div className="crm-ap flex flex-col flex-1 h-screen overflow-hidden bg-[#1a0f0a] md:!bg-transparent" style={{ fontFamily: "'Space Mono', monospace" }}>
      
      {/* HEADER SECTION */}
      <header className="bg-[#fff8f6] border-b-4 border-black p-4 sm:p-6 shadow-[0_4px_0_rgba(0,0,0,0.1)] relative z-10 shrink-0 md:hidden">
        <button 
          onClick={() => navigate('/alunos')}
          className="flex items-center gap-2 text-[#8e7164] hover:text-black transition-all font-black text-[10px] uppercase tracking-widest mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> VOLTAR_LISTA
        </button>

        <div className="flex flex-col lg:flex-row lg:items-center gap-4 sm:gap-6">
          <label className="w-20 h-20 sm:w-24 sm:h-24 bg-[#feccba] border-4 border-black shadow-[4px_4px_0_#000] flex items-center justify-center text-black text-3xl sm:text-4xl font-black relative overflow-hidden group cursor-pointer shrink-0">
            {uploadingAvatar && <div className="absolute inset-0 bg-black/50 z-20 flex items-center justify-center text-white text-[10px] font-bold">...</div>}
            {aluno.foto_url ? (
               <img src={aluno.foto_url} alt="Avatar" className="w-full h-full object-cover z-10" />
            ) : (
               (aluno.nome || '?').charAt(0).toUpperCase()
            )}
            <div className="absolute inset-0 bg-black/60 hidden group-hover:flex items-center justify-center text-white text-[8px] font-black z-20 text-center px-2 uppercase">
              UPLOAD
            </div>
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </label>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-black tracking-tighter uppercase italic truncate">{aluno.nome}</h1>
              <Badge color={aluno.status === 'ativo' ? 'green' : 'black'}>{aluno.status}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[#8e7164] text-[9px] sm:text-[10px] font-black uppercase tracking-widest">
               <span className="flex items-center gap-1.5 whitespace-nowrap"><Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-black" /> <span className="truncate max-w-[150px] sm:max-w-none">{aluno.email || 'NO_MAIL'}</span></span>
               <span className="flex items-center gap-1.5 whitespace-nowrap"><Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-black" /> {aluno.telefone || 'NO_PHONE'}</span>
               <span className="flex items-center gap-1.5 whitespace-nowrap"><BookOpen className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-black" /> {aluno.matriculas?.[0]?.cursos?.nome || 'SEM_CURSO'}</span>
               <div className="bg-black text-white px-2 py-1 border border-black flex items-center gap-2 whitespace-nowrap">
                  SALDO: {agenda.filter(a => a.status?.toLowerCase() === 'pendente').length} AULAS
               </div>
            </div>
          </div>

          <div className="flex flex-row lg:flex-col gap-2 shrink-0 overflow-x-auto pb-1 no-scrollbar">
            <Button variant="dark" onClick={() => setContratoModal(true)} className="whitespace-nowrap flex-1">
              <FileText className="w-4 h-4 mr-2" /> CONTRATO
            </Button>
            <Button variant="secondary" onClick={abrirEditar} className="whitespace-nowrap flex-1">
              <Edit className="w-4 h-4 mr-2" /> EDITAR
            </Button>
            <button onClick={() => setMuralModalOpen(true)} className="bg-[#8B0000] text-white px-4 py-2 font-black uppercase text-[10px] tracking-widest border-2 border-[#8B0000] shadow-[2px_2px_0_#000] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 flex-1 whitespace-nowrap">
              <ShieldAlert className="w-4 h-4" /> ENVIAR P/ MURAL
            </button>
          </div>
        </div>
      </header>

      {/* TABLET/PC: cabeçalho novo do aluno + abas */}
      {cabecalhoNovo}

      {/* TABS NAVIGATION (celular) */}
      <div className="bg-[#feccba] border-b-4 border-black flex overflow-x-auto no-scrollbar md:hidden">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-4 px-8 flex items-center gap-3 text-[11px] font-black transition-all relative whitespace-nowrap border-r-2 border-black/20 ${
              activeTab === tab.id ? 'bg-[#ff6b00] text-white shadow-[inset_0_-4px_0_rgba(0,0,0,0.2)]' : 'text-[#8e7164] hover:bg-white/50'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}
      <main className="flex-1 overflow-auto p-8 custom-scrollbar md:!p-0">
        <div className="md:max-w-[1440px] md:mx-auto md:w-full md:px-[clamp(16px,2.6vw,36px)] md:py-6">
        {activeTab === 'geral' && geralNovo}
        <AnimatePresence mode="wait">
          {activeTab === 'geral' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:!hidden">
              <div className="lg:col-span-2 space-y-8">
                <Card>
                   <h3 className="text-xs font-black text-[#8e7164] uppercase tracking-widest border-b-2 border-[#e2bfb0] pb-4 mb-6">DADOS_CADASTRAIS</h3>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-[#8e7164] uppercase tracking-widest">ALUNO_CPF</p>
                        <p className="font-black text-black text-sm">{aluno.cpf || 'NÃO_INF'}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-[#8e7164] uppercase tracking-widest">NASCIMENTO</p>
                        <p className="font-black text-black text-sm">{aluno.data_nascimento ? format(new Date(aluno.data_nascimento + 'T12:00:00'), 'dd/MM/yyyy') : 'NÃO_INF'}</p>
                      </div>
                      <div className="sm:col-span-2 space-y-1">
                        <p className="text-[9px] font-black text-[#8e7164] uppercase tracking-widest">ENDEREÇO_COMPLETO</p>
                        <p className="font-black text-black text-sm flex items-center gap-2"><MapPin className="w-4 h-4 text-[#ff6b00]" /> {aluno.endereco || 'NÃO_INF'}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-[#8e7164] uppercase tracking-widest">VALOR_MENSALIDADE</p>
                        <p className="font-black text-black text-sm italic">R$ {aluno.matriculas?.[0]?.valor_parcela || '0,00'}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-[#ff6b00] uppercase tracking-widest">VALOR_PONTUALIDADE (C/ DESCONTO)</p>
                        <p className="font-black text-black text-sm italic">R$ {aluno.matriculas?.[0]?.valor_com_desconto || '---'}</p>
                      </div>
                   </div>
                </Card>

                {isMinor() && (
                  <Card className="bg-[#feccba]/30">
                     <h3 className="text-xs font-black text-[#8e7164] uppercase tracking-widest border-b-2 border-[#e2bfb0] pb-4 mb-6 flex items-center gap-2">
                       <AlertCircle className="w-5 h-5 text-[#ff6b00]" /> RESPONSÁVEL_LEGAL
                     </h3>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-[#8e7164] uppercase tracking-widest">NOME_RESP</p>
                          <p className="font-black text-black text-sm">{aluno.responsavel_nome || '---'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-[#8e7164] uppercase tracking-widest">CPF_RESP</p>
                          <p className="font-black text-black text-sm">{aluno.responsavel_cpf || '---'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-[#8e7164] uppercase tracking-widest">TEL_RESP</p>
                          <p className="font-black text-black text-sm flex items-center gap-2"><Phone className="w-4 h-4 text-[#ff6b00]" /> {aluno.responsavel_telefone || '---'}</p>
                        </div>
                     </div>
                  </Card>
                )}
              </div>

              <div className="space-y-8">
                 <Card className="bg-black text-white border-white">
                    <h3 className="text-[9px] font-black uppercase tracking-widest text-[#ff6b00] mb-4">PRÓXIMA_AULA</h3>
                    {(() => {
                      const todayStr = format(new Date(), 'yyyy-MM-dd');
                      const futuras = agenda.filter(a => (a.data || '') >= todayStr && !a.data?.includes('2099'));
                      if (futuras.length > 0) {
                        const prox = futuras[0];
                        return (
                          <div>
                            <p className="text-3xl font-black italic tracking-tighter uppercase">
                              {format(new Date(prox.data + 'T12:00:00Z'), "dd/MM")}
                            </p>
                            <p className="font-black text-[#feccba] mt-1 flex items-center gap-2">
                              <Clock className="w-4 h-4" /> {prox.horario?.substring(0, 5)}
                            </p>
                          </div>
                        );
                      }
                      return <p className="font-black text-white/40 uppercase text-xs">SEM_AGENDAMENTO</p>;
                    })()}
                 </Card>

                  {/* CARD DE STATUS CONTRATUAL */}
                  {(() => {
                    const contratoAssinado = aluno?.contratos?.find((c: any) => c.status === 'assinado');
                    return contratoAssinado ? (
                      <div className="bg-[#4ade80]/10 border-4 border-[#4ade80] p-4 text-left shadow-[4px_4px_0_#000] space-y-2">
                        <div className="flex justify-between items-center border-b border-[#4ade80]/20 pb-2">
                          <span className="text-[10px] font-black text-[#4ade80] uppercase tracking-widest">📝 CONTRATO_ASSINADO</span>
                          <span className="text-[8px] font-bold text-black uppercase">EM {new Date(contratoAssinado.data_assinatura).toLocaleDateString('pt-BR')}</span>
                        </div>
                        <p className="text-[10px] font-bold text-black uppercase leading-tight">O aluno assinou eletronicamente o contrato de prestação de serviços.</p>
                        <button 
                          onClick={() => {
                            setContratoAssinadoAtivo(contratoAssinado);
                            setVerContratoAssinadoModal(true);
                          }} 
                          className="w-full text-[9px] py-2 px-3 mt-2 bg-black text-white hover:bg-stone-800 uppercase font-black border-2 border-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-[2px_2px_0_#000] active:translate-y-0.5 active:shadow-none"
                        >
                          👁️ VISUALIZAR CONTRATO
                        </button>
                      </div>
                    ) : (
                      <div className="bg-[#ffeb3b]/10 border-4 border-[#ffeb3b] p-4 text-left shadow-[4px_4px_0_#000] space-y-2">
                        <span className="text-[10px] font-black text-[#b49e00] uppercase tracking-widest block border-b border-[#ffeb3b]/30 pb-2">⚠️ CONTRATO_PENDENTE</span>
                        <p className="text-[10px] font-bold text-white uppercase leading-tight">O aluno ainda não assinou o contrato eletrônico pelo portal.</p>
                        {(() => {
                          const link = `${window.location.origin}/login?abrir=contrato`;
                          const tel = String(aluno?.responsavel_telefone || aluno?.telefone || '').replace(/\D/g, '');
                          const numero = tel.length >= 12 && tel.startsWith('55') ? tel : tel ? `55${tel}` : '';
                          const nome = String(aluno?.responsavel_nome || aluno?.nome || '').trim().split(/\s+/)[0] || '';
                          const mensagem = `Olá${nome ? `, ${nome}` : ''}! Aqui é do Studio Acorde 🎶 Seu contrato está pronto para assinar pelo celular. Toque no link, entre com o e-mail ${aluno?.email || 'cadastrado na escola'} e crie sua senha (no primeiro acesso). O contrato já abre para você assinar: ${link}`;
                          return <div className="space-y-2 pt-1">
                            {!aluno?.email && <p className="text-[10px] font-black text-[#ff8a8a] uppercase">Cadastre o e-mail do aluno: é com ele que o cliente entra para assinar.</p>}
                            <div className="grid grid-cols-2 gap-2">
                              <button type="button" onClick={() => { navigator.clipboard?.writeText(mensagem).then(() => toast.success('Link e instruções copiados.')).catch(() => toast.error('Não consegui copiar.')); }}
                                className="bg-white text-black border-2 border-black py-2 font-black text-[10px] uppercase shadow-[3px_3px_0_#000]">🔗 Copiar link</button>
                              <a href={numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}` : undefined} target="_blank" rel="noopener noreferrer"
                                onClick={e => { if (!numero) { e.preventDefault(); toast.error('Aluno sem telefone cadastrado.'); } }}
                                className="bg-[#25D366] text-black border-2 border-black py-2 font-black text-[10px] uppercase text-center shadow-[3px_3px_0_#000]">📲 Enviar no WhatsApp</a>
                            </div>
                          </div>;
                        })()}
                      </div>
                    );
                  })()}
              </div>
            </motion.div>
          )}

          {activeTab === 'agenda' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {divergenciaAgenda && (
                <div className="bg-amber-100 border-4 border-black p-4 shadow-[4px_4px_0_#000] space-y-3">
                  <p className="text-sm font-black text-black uppercase">⚠ Horário da matrícula diferente das aulas</p>
                  <p className="text-xs font-bold text-black">
                    A matrícula diz <span className="underline">{divergenciaAgenda.matricula}</span>, mas a próxima aula está em <span className="underline">{divergenciaAgenda.aulas}</span>.
                    Escolha qual está certo:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button disabled={saving} onClick={() => sincronizarAgenda('aulas_para_matricula')}
                      className="bg-[#22c55e] text-white px-3 py-2 text-[10px] font-black uppercase border-2 border-black shadow-[2px_2px_0_#000] disabled:opacity-50">
                      As aulas estão certas: atualizar a matrícula
                    </button>
                    <button disabled={saving} onClick={() => sincronizarAgenda('matricula_para_aulas')}
                      className="bg-[#ff6b00] text-white px-3 py-2 text-[10px] font-black uppercase border-2 border-black shadow-[2px_2px_0_#000] disabled:opacity-50">
                      A matrícula está certa: mover as aulas
                    </button>
                  </div>
                </div>
              )}
              <div className="flex justify-between items-center border-b-4 border-black pb-4 mb-4 md:flex-wrap md:gap-3">
                <h2 className="text-xl font-black text-white uppercase italic md:!text-[var(--crm-ink)]"><R m="Aulas do Aluno" d="Aulas do aluno" /></h2>
                <div className="flex flex-wrap items-center gap-2">
                  <button 
                    onClick={abrirAdicionarAulas}
                    className="bg-[#22c55e] text-white px-4 py-2 text-[10px] font-black uppercase border-2 border-black shadow-[2px_2px_0_#000] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> + Adicionar Aulas
                  </button>
                  <button 
                    onClick={() => setRemanejarAulasModal(true)}
                    className="bg-[#ff6b00] text-white px-4 py-2 text-[10px] font-black uppercase border-2 border-black shadow-[2px_2px_0_#000] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer"
                  >
                    Remanejar Aulas
                  </button>
                  <Button onClick={() => setShowAgendaList(!showAgendaList)} variant="dark">
                    {showAgendaList ? <R m="VER CALENDÁRIOS" d="Ver calendários" /> : <R m="VER LISTA TRADICIONAL" d="Ver em lista" />}
                  </Button>
                </div>
              </div>

              {!showAgendaList ? (
                <div className="space-y-6 animate-in fade-in duration-300">
                   <ProgressTracker aulas={frequencia} total={agenda.length} />
                   
                   {(() => {
                     const aulasPorMes = agenda.reduce((acc: any, aula) => {
                       if (!aula.data || aula.data.includes('2099')) return acc;
                       const monthStr = aula.data.substring(0, 7); // yyyy-MM
                       if (!acc[monthStr]) acc[monthStr] = [];
                       acc[monthStr].push(aula);
                       return acc;
                     }, {});
                     const sortedMonths = Object.keys(aulasPorMes).sort();
                     
                     if (sortedMonths.length === 0) {
                       return (
                         <div className="text-center py-10 opacity-50">
                           <p className="font-black text-white uppercase italic md:!text-[var(--crm-ink)]">Nenhuma aula registrada</p>
                         </div>
                       );
                     }
                     
                     return (
                       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                         {sortedMonths.map(monthStr => (
                           <MonthlyCalendar 
                             key={monthStr} 
                             monthStr={monthStr} 
                             aulas={aulasPorMes[monthStr]} 
                             onUpdateAttendance={updateAttendance} 
                           />
                         ))}
                       </div>
                     );
                   })()}
                </div>
              ) : (
                <div className="animate-in fade-in duration-300">
                  <Card className="p-0 overflow-hidden">
                    <div className="p-4 bg-black flex flex-wrap items-center justify-between gap-4">
                       <h3 className="font-black text-white text-[10px] uppercase tracking-widest">Cronograma de Aulas</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-[#feccba] border-b-2 border-black">
                          <tr>
                            <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-left tracking-widest"><R m="DATA" /></th>
                            <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-left tracking-widest"><R m="TIPO" /></th>
                            <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-left tracking-widest"><R m="HORA" /></th>
                            <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-left tracking-widest"><R m="PROFESSOR" /></th>
                            <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-left tracking-widest"><R m="STATUS" /></th>
                            <th className="px-6 py-4 text-[9px] font-black text-black uppercase text-right tracking-widest"><R m="AÇÕES" /></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-[#e2bfb0]">
                          {agenda.map(aula => (
                            <tr key={aula.id} className={`hover:bg-[#ffeae1] ${aula.tipo === 'reposicao' ? 'bg-orange-50/50' : ''}`}>
                              <td className="px-6 py-4 font-black text-black uppercase text-sm">
                                {(!aula.data || aula.data.includes('2099')) ? 'A DEFINIR' : format(new Date(aula.data + 'T12:00:00Z'), 'dd/MM/yyyy')}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`text-[8px] font-black uppercase px-2 py-1 border-2 ${aula.tipo === 'reposicao' ? 'bg-orange-500 text-white border-black' : 'bg-black text-white border-black'}`}>
                                  {aula.tipo || 'regular'}
                                </span>
                              </td>
                              <td className="px-6 py-4 font-black text-[#8e7164]">{aula.horario?.includes('00:00') && aula.data?.includes('2099') ? '--:--' : aula.horario?.substring(0, 5)}</td>
                              <td className="px-6 py-4 font-black text-black uppercase text-[10px]">{aula.professor_nome}</td>
                              <td className="px-6 py-4">
                                 <Badge color={
                                   (aula.status === 'realizada' || aula.status === 'presente') ? 'green' : 
                                   (aula.status === 'falta_aluno' || aula.status === 'ausente' || aula.status === 'falta') ? 'red' : 
                                   aula.status === 'a_repor' ? 'orange' : 'bege'
                                 }>{aula.status?.replace('_', ' ')}</Badge>
                              </td>
                              <td className="px-6 py-4 text-right">
                                 <Button variant="outline" onClick={() => setRescheduleModal({ open: true, aulaId: aula.id, type: 'emergencial', data: aula.data, horario: aula.horario })}>
                                   REMARCAR
                                 </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'financeiro' && <FinanceiroTab financeiro={financeiro} alunoId={id!} aluno={aluno} total_parcelas={aluno?.matriculas?.[0]?.total_parcelas} muralPedido={muralPedido} onMuralPedidoAtendido={() => setMuralPedido(0)} onOpenRemanejar={() => setRemanejarModal(true)} onRefresh={() => {
              fetch(`/api/alunos/${id}/financeiro`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` } })
                .then(r => r.json()).then(setFinanceiro);
          }} />}

          {activeTab === 'materiais' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="flex justify-between items-center bg-black p-4 border-4 border-black shadow-[4px_4px_0_#000]">
                 <h2 className="text-white font-black uppercase text-[10px] tracking-widest italic">Materiais de Estudo</h2>
                 <Button onClick={() => setMaterialModal(true)}><R m="ADD_MATERIAL" /></Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {materiais.map(mat => (
                   <Card key={mat.id} className="flex flex-col h-full">
                     <div className="flex-1">
                        <div className="w-12 h-12 bg-[#feccba] border-2 border-black flex items-center justify-center mb-4 shadow-[2px_2px_0_#000]">
                          {mat.tipo === 'pdf' ? <FileText className="w-6 h-6" /> : <ExternalLink className="w-6 h-6" />}
                        </div>
                        <h4 className="font-black text-black uppercase text-sm mb-1 leading-tight">{mat.titulo}</h4>
                        <p className="text-[8px] font-black text-[#8e7164] uppercase mb-4 italic italic">{format(new Date(mat.created_at), 'dd/MM/yyyy')}</p>
                     </div>
                     <div className="flex gap-2">
                        <a href={mat.url} target="_blank" rel="noreferrer" className="flex-1 bg-black text-white font-black text-[9px] uppercase py-2 border-2 border-black text-center active:translate-y-0.5"><R m="ABRIR" /></a>
                        <button onClick={() => handleDeleteMaterial(mat.id)} className="bg-white border-2 border-black p-2 hover:bg-red-500 hover:text-white transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                     </div>
                   </Card>
                 ))}
                 {materiais.length === 0 && (
                   <div className="col-span-full py-20 text-center opacity-20 flex flex-col items-center">
                      <BookOpen className="w-16 h-16 mb-4" />
                      <p className="font-black uppercase italic italic">Nenhum material compartilhado</p>
                   </div>
                 )}
              </div>
              <div className="flex justify-between items-center bg-black p-4 border-4 border-black shadow-[4px_4px_0_#000] mt-8">
                 <h2 className="text-white font-black uppercase text-[10px] tracking-widest italic">Fichas de Treino (Aulas)</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {frequencia.filter((a: any) => a.status === 'realizada').length > 0 ? frequencia.filter((a: any) => a.status === 'realizada').map((aula: any) => (
                   <Card key={aula.id} className="flex flex-col h-full bg-orange-50/50">
                     <div className="flex-1">
                        <div className="w-12 h-12 bg-[#ff6b00] text-white border-2 border-black flex items-center justify-center mb-4 shadow-[2px_2px_0_#000]">
                          <FileText className="w-6 h-6" />
                        </div>
                        <h4 className="font-black text-black uppercase text-sm mb-1 leading-tight">Ficha de {aula.curso_nome || 'Música'}</h4>
                        <p className="text-[8px] font-black text-[#8e7164] uppercase mb-4 italic italic">{format(new Date((aula.data || '2099-12-31') + 'T12:00:00'), 'dd/MM/yyyy')} • Prof. {aula.professor_nome}</p>
                     </div>
                     <div className="flex gap-2">
                        <button onClick={() => setPrintAula(aula)} className="flex-1 bg-emerald-500 text-white font-black text-[9px] uppercase py-2 border-2 border-black text-center active:translate-y-0.5 flex justify-center items-center gap-2 hover:bg-emerald-600 transition-colors">
                          <FileText className="w-3.5 h-3.5" /> IMPRIMIR FICHA
                        </button>
                     </div>
                   </Card>
                 )) : (
                   <div className="col-span-full py-20 text-center opacity-20 flex flex-col items-center">
                      <BookOpen className="w-16 h-16 mb-4" />
                      <p className="font-black uppercase italic italic">Nenhuma ficha de aula encontrada</p>
                   </div>
                 )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </main>

      {/* MODALS */}
      
      {/* Editar Perfil */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
             <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto">
                <div className="flex items-center justify-between border-b-4 border-black pb-4 mb-6">
                   <h2 className="text-xl font-black text-black uppercase italic italic"><R m="EDITAR_PERFIL" /></h2>
                   <button onClick={() => setIsEditModalOpen(false)}><X className="w-6 h-6" /></button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {[
                     { label: 'NOME_COMPLETO', key: 'nome' },
                     { label: 'E-MAIL', key: 'email' },
                     { label: 'TELEFONE', key: 'telefone' },
                     { label: 'CPF', key: 'cpf' },
                     { label: 'ENDEREÇO', key: 'endereco', colSpan: true },
                     { label: 'NOME_RESPONSÁVEL', key: 'responsavel_nome' },
                     { label: 'CPF_RESPONSÁVEL', key: 'responsavel_cpf' },
                     { label: 'TEL_RESPONSÁVEL', key: 'responsavel_telefone' },
                     { label: 'VALOR_MENSALIDADE', key: 'valor_parcela' },
                     { label: 'VALOR_PONTUALIDADE', key: 'valor_com_desconto' },
                     { label: 'DIA_VENCIMENTO', key: 'dia_vencimento' },
                     { label: 'QTD_PARCELAS_CONTRATO', key: 'total_parcelas' },
                   ].map(field => (
                     <div key={field.key} className={field.colSpan ? 'md:col-span-2' : ''}>
                        <label className="text-[9px] font-black text-black uppercase block mb-1 tracking-widest"><R m={field.label} /></label>
                        <input 
                          className="w-full bg-white border-4 border-black p-3 font-black text-sm text-black focus:bg-[#ffeae1] outline-none" 
                          value={editFormData[field.key] || ''}
                          onChange={e => setEditFormData({ ...editFormData, [field.key]: e.target.value })}
                        />
                     </div>
                   ))}

                   <div>
                      <label className="text-[9px] font-black text-black uppercase block mb-1 tracking-widest"><R m="FORMA_PAGAMENTO" /></label>
                      <select
                        className="w-full bg-white border-4 border-black p-3 font-black text-sm text-black focus:bg-[#ffeae1] outline-none"
                        value={editFormData.forma_pagamento || 'mensal'}
                        onChange={e => setEditFormData({ ...editFormData, forma_pagamento: e.target.value })}
                      >
                        <option value="mensal">MENSALIDADES</option>
                        <option value="cartao_credito">À VISTA – CARTÃO DE CRÉDITO</option>
                        <option value="pix">À VISTA – PIX</option>
                        <option value="dinheiro">À VISTA – DINHEIRO</option>
                      </select>
                      {editFormData.forma_pagamento && editFormData.forma_pagamento !== 'mensal' && (
                        <p className="text-[9px] font-bold text-[#8e7164] uppercase mt-1">À vista: VALOR_MENSALIDADE = valor total do contrato.</p>
                      )}
                   </div>
                   {editFormData.forma_pagamento && editFormData.forma_pagamento !== 'mensal' && (
                     <div className="grid grid-cols-2 gap-2">
                       {editFormData.forma_pagamento === 'cartao_credito' && (
                         <div>
                           <label className="text-[9px] font-black text-black uppercase block mb-1 tracking-widest"><R m="PARCELAS_CARTÃO" /></label>
                           <input type="number" min={1} max={24}
                             className="w-full bg-white border-4 border-black p-3 font-black text-sm text-black focus:bg-[#ffeae1] outline-none"
                             value={editFormData.parcelas_cartao ?? ''}
                             onChange={e => setEditFormData({ ...editFormData, parcelas_cartao: e.target.value })}
                           />
                         </div>
                       )}
                       <div>
                         <label className="text-[9px] font-black text-black uppercase block mb-1 tracking-widest"><R m="VIGÊNCIA_MESES" /></label>
                         <input type="number" min={1}
                           className="w-full bg-white border-4 border-black p-3 font-black text-sm text-black focus:bg-[#ffeae1] outline-none"
                           value={editFormData.vigencia_meses ?? ''}
                           onChange={e => setEditFormData({ ...editFormData, vigencia_meses: e.target.value })}
                         />
                       </div>
                     </div>
                   )}
                   
                   <div className="md:col-span-2">
                      <label className="text-[9px] font-black text-black uppercase block mb-1 tracking-widest"><R m="PROFESSOR" /></label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {professores.map(prof => (
                          <button
                            key={prof.id}
                            type="button"
                            onClick={() => setEditFormData({ ...editFormData, professor_id: prof.id.toString() })}
                            className={`p-3 border-4 font-black uppercase text-[10px] text-center transition-all ${
                              editFormData.professor_id?.toString() === prof.id.toString()
                                ? 'border-[#ff6b00] bg-[#ff6b00] text-white shadow-[2px_2px_0_#000] scale-105 z-10' 
                                : 'border-black bg-white text-black hover:bg-[#ffeae1] shadow-[2px_2px_0_#000]'
                            }`}
                          >
                            {prof.nome.split(' ')[0]}
                          </button>
                        ))}
                      </div>
                   </div>
                   
                   <div className="md:col-span-2">
                      <label className="text-[9px] font-black text-black uppercase block mb-1 tracking-widest"><R m="CURSO_MATRICULADO" /></label>
                      <select 
                        className="w-full bg-white border-4 border-black p-3 font-black text-sm text-black focus:bg-[#ffeae1] outline-none"
                        value={editFormData.curso_id || ''}
                        onChange={e => setEditFormData({ ...editFormData, curso_id: e.target.value })}
                      >
                        <option value="">SELECIONE UM CURSO</option>
                        {cursos.map(curso => (
                          <option key={curso.id} value={curso.id}>{curso.nome.toUpperCase()}</option>
                        ))}
                      </select>
                   </div>

                    <div>
                       <label className="text-[9px] font-black text-black uppercase block mb-1 tracking-widest"><R m="DIA_AULA_FIXO" /></label>
                       <select 
                         className="w-full bg-white border-4 border-black p-3 font-black text-sm text-black focus:bg-[#ffeae1] outline-none"
                         value={editFormData.dia_semana !== undefined && editFormData.dia_semana !== null ? editFormData.dia_semana : ''}
                         onChange={e => setEditFormData({ ...editFormData, dia_semana: e.target.value !== '' ? parseInt(e.target.value, 10) : '' })}
                       >
                         <option value="">SELECIONE UM DIA</option>
                         <option value="0">DOMINGO</option>
                         <option value="1">SEGUNDA-FEIRA</option>
                         <option value="2">TERÇA-FEIRA</option>
                         <option value="3">QUARTA-FEIRA</option>
                         <option value="4">QUINTA-FEIRA</option>
                         <option value="5">SEXTA-FEIRA</option>
                         <option value="6">SÁBADO</option>
                       </select>
                    </div>

                    <div>
                       <label className="text-[9px] font-black text-black uppercase block mb-1 tracking-widest"><R m="HORÁRIO_FIXO" /></label>
                       <input 
                         type="time"
                         className="w-full bg-white border-4 border-black p-3 font-black text-sm text-black focus:bg-[#ffeae1] outline-none" 
                         value={editFormData.horario || ''}
                         onChange={e => setEditFormData({ ...editFormData, horario: e.target.value })}
                       />
                    </div>
                </div>

                <div className="mt-8 p-4 border-4 border-black bg-[#ff6b00]">
                   <h3 className="text-white font-black uppercase text-lg italic mb-2 tracking-widest"><R m="REMANEJAMENTO DE DATAS" /></h3>
                   <p className="text-white text-[10px] font-bold uppercase mb-4">Use os botões abaixo se precisar alterar o dia de início das cobranças ou aulas pendentes.</p>
                   <div className="flex flex-col sm:flex-row gap-4">
                     <button 
                       onClick={(e) => { e.preventDefault(); setIsEditModalOpen(false); setActiveTab('financeiro'); setRemanejarModal(true); }}
                       className="flex-1 bg-black text-white p-3 font-black uppercase text-xs border-2 border-white shadow-[4px_4px_0_#fff] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                     >
                       REMANEJAR PAGAMENTOS PENDENTES
                     </button>
                     <button 
                       onClick={(e) => { e.preventDefault(); setIsEditModalOpen(false); setActiveTab('agenda'); setRemanejarAulasModal(true); }}
                       className="flex-1 bg-white text-black p-3 font-black uppercase text-xs border-2 border-black shadow-[4px_4px_0_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                     >
                       REMANEJAR AULAS PENDENTES
                     </button>
                   </div>
                </div>
                <div className="flex gap-4 mt-8">
                   <Button variant="secondary" className="flex-1" onClick={() => setIsEditModalOpen(false)}><R m="CANCELAR" /></Button>
                   <Button className="flex-1" onClick={handleSaveEdit} disabled={savingEdit}>
                     {savingEdit ? 'SALVANDO...' : <R m="SALVAR_ALTERAÇÕES" d="Salvar alterações" />}
                   </Button>
                </div>
             </Card>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Remanejar Pagamentos */}
      <AnimatePresence>
        {remanejarModal && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <Card className="w-full max-w-sm p-8 space-y-6">
              <div className="flex items-center justify-between border-b-2 border-black pb-4">
                <h2 className="text-xl font-black text-black uppercase italic"><R m="REMANEJAR PAGAMENTOS" /></h2>
                <button onClick={() => setRemanejarModal(false)}><X className="w-6 h-6" /></button>
              </div>
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-[#8e7164] uppercase">Esta ação excluirá as faturas pendentes e recriará todas a partir da nova data.</p>
                <div>
                  <label className="text-[9px] font-black text-black uppercase block mb-1">Nova Data de Início</label>
                  <input type="date" value={novaDataInicio} onChange={e => setNovaDataInicio(e.target.value)} className="w-full bg-white border-4 border-black p-3 font-black text-sm outline-none" />
                </div>
              </div>
              <Button onClick={handleRemanejarPagamentos} disabled={saving} className="w-full">
                {saving ? 'REMANEJANDO...' : <R m="CONFIRMAR E REGERAR" />}
              </Button>
            </Card>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Remanejar Aulas */}
      <AnimatePresence>
        {remanejarAulasModal && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <Card className="w-full max-w-sm p-8 space-y-6">
              <div className="flex items-center justify-between border-b-2 border-black pb-4">
                <h2 className="text-xl font-black text-black uppercase italic"><R m="REMANEJAR AULAS" /></h2>
                <button onClick={() => setRemanejarAulasModal(false)}><X className="w-6 h-6" /></button>
              </div>
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-[#8e7164] uppercase">Esta ação excluirá as aulas pendentes atuais e recriará todas a partir da nova data escolhida, respeitando os intervalos de 7 dias e mudando o dia da semana atual se necessário.</p>
                <div>
                  <label className="text-[9px] font-black text-black uppercase block mb-1">Nova Data de Início</label>
                  <input type="date" value={novaDataAulas} onChange={e => setNovaDataAulas(e.target.value)} className="w-full bg-white border-4 border-black p-3 font-black text-sm outline-none" />
                </div>
              </div>
              <Button onClick={handleRemanejarAulas} disabled={saving} className="w-full">
                {saving ? 'REMANEJANDO...' : <R m="CONFIRMAR E REGERAR" />}
              </Button>
            </Card>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Reagendamento */}
      <AnimatePresence>
        {rescheduleModal.open && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
              <div className="flex items-center justify-between border-b-4 border-black pb-4 mb-6">
                <h2 className="text-xl font-black text-black uppercase italic italic"><R m="REMARCAR_AULA" /></h2>
                <button onClick={() => setRescheduleModal({ ...rescheduleModal, open: false })}><X className="w-6 h-6" /></button>
              </div>
              <div className="space-y-6">
                <div>
                   <label className="text-[9px] font-black text-black uppercase block mb-1"><R m="DATA_AULA" /></label>
                   <input type="date" className="w-full bg-white border-4 border-black p-3 font-black text-sm outline-none" value={rescheduleModal.data} onChange={e => setRescheduleModal({ ...rescheduleModal, data: e.target.value })} />
                </div>
                <div>
                   <label className="text-[9px] font-black text-black uppercase block mb-1"><R m="HORÁRIO_AULA" /></label>
                   <select className="w-full bg-white border-4 border-black p-3 font-black text-sm outline-none" value={rescheduleModal.horario} onChange={e => setRescheduleModal({ ...rescheduleModal, horario: e.target.value })}>
                     {['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00'].map(h => (
                       <option key={h} value={h}>{h}</option>
                     ))}
                   </select>
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                <Button variant="secondary" className="flex-1" onClick={() => setRescheduleModal({ ...rescheduleModal, open: false })}><R m="CANCELAR" /></Button>
                <Button className="flex-1" onClick={handleReschedule} disabled={rescheduling}><R m="REMARCAR" /></Button>
              </div>
            </Card>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Adicionar Material */}
      <AnimatePresence>
        {materialModal && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
               <div className="flex items-center justify-between border-b-4 border-black pb-4 mb-6">
                 <h2 className="text-xl font-black text-black uppercase italic italic"><R m="ADD_MATERIAL" /></h2>
                 <button onClick={() => setMaterialModal(false)}><X className="w-6 h-6" /></button>
               </div>
               <div className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black text-black uppercase block mb-1"><R m="TÍTULO" /></label>
                    <input className="w-full bg-white border-4 border-black p-3 font-black text-sm outline-none" value={novoMaterial.titulo} onChange={e => setNovoMaterial({ ...novoMaterial, titulo: e.target.value })} placeholder="EX: PARTITURA_PIANO" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-black uppercase block mb-1"><R m="URL / LINK" /></label>
                    <input className="w-full bg-white border-4 border-black p-3 font-black text-sm outline-none" value={novoMaterial.url} onChange={e => setNovoMaterial({ ...novoMaterial, url: e.target.value })} placeholder="HTTPS://..." />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-black uppercase block mb-1"><R m="TIPO" /></label>
                    <select className="w-full bg-white border-4 border-black p-3 font-black text-sm outline-none" value={novoMaterial.tipo} onChange={e => setNovoMaterial({ ...novoMaterial, tipo: e.target.value })}>
                      <option value="link">LINK_EXTERNO</option>
                      <option value="pdf">PDF_DOCUMENTO</option>
                      <option value="video">VÍDEO_AULA</option>
                    </select>
                  </div>
               </div>
               <div className="flex gap-4 mt-8">
                 <Button variant="secondary" className="flex-1" onClick={() => setMaterialModal(false)}><R m="CANCELAR" /></Button>
                 <Button className="flex-1" onClick={handleAddMaterial} disabled={savingMaterial}><R m="ADICIONAR" /></Button>
               </div>
            </Card>
          </div>
        )}
      </AnimatePresence>

      {/* Gerador de Contrato */}
      <div className="crm-ap-keep"><GeradorContrato isOpen={contratoModal} onClose={() => setContratoModal(false)} aluno={aluno} /></div>

      {/* Visualizador de Contrato Assinado */}
      <AnimatePresence>
        {verContratoAssinadoModal && contratoAssinadoAtivo && (
          <div className="fixed inset-0 z-[150] bg-black/80 flex items-center justify-center p-4">
            <Card className="w-full max-w-3xl h-[85vh] flex flex-col p-6 bg-[#fff8f6] border-8 border-black shadow-[12px_12px_0_#000] relative rounded-none">
              <div className="flex items-center justify-between border-b-4 border-black pb-4 shrink-0">
                <div>
                  <h2 className="text-xl font-black text-black uppercase italic">Contrato Assinado</h2>
                  <p className="text-[#8e7164] font-black text-[9px] uppercase tracking-widest">Visualização do documento com assinatura manuscrita</p>
                </div>
                <button 
                  onClick={() => {
                    setVerContratoAssinadoModal(false);
                    setContratoAssinadoAtivo(null);
                  }}
                  className="bg-black text-white p-2 border-2 border-black hover:bg-red-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Corpo do Contrato com Scroll */}
              <div className="flex-1 overflow-y-auto border-4 border-black bg-white p-6 my-4 font-serif text-sm text-stone-850 leading-relaxed custom-scrollbar uppercase crm-ap-keep">
                <div 
                  className="space-y-4 whitespace-pre-wrap"
                  dangerouslySetInnerHTML={{ __html: contratoAssinadoAtivo.conteudo_html || contratoAssinadoAtivo.texto_contrato }}
                />
                
                {/* Rodapé do contrato com a assinatura manuscrita */}
                <div className="mt-12 pt-6 border-t-4 border-black flex flex-col md:flex-row justify-between items-center gap-6 bg-stone-50 p-4 border-dashed">
                  <div className="space-y-1 text-center md:text-left">
                    <p className="font-sans font-black text-[10px] text-[#8e7164] uppercase tracking-wider">ASSINATURA DO ALUNO / RESPONSÁVEL</p>
                    <p className="font-sans font-black text-sm text-black">{aluno?.nome}</p>
                    <p className="font-sans font-medium text-[9px] text-stone-500">
                      ASSINADO EM: {new Date(contratoAssinadoAtivo.data_assinatura).toLocaleDateString('pt-BR')} ÀS {new Date(contratoAssinadoAtivo.data_assinatura).toLocaleTimeString('pt-BR')}
                    </p>
                    <p className="font-sans font-medium text-[8px] text-stone-400 font-mono tracking-tighter">HASH: {contratoAssinadoAtivo.id?.substring(0, 18).toUpperCase()}</p>
                  </div>
                  <div className="bg-white border-4 border-black p-2 shadow-[4px_4px_0_#000] shrink-0">
                    <img 
                      src={contratoAssinadoAtivo.assinatura_base64} 
                      alt="Assinatura Digital Manuscrita" 
                      className="max-h-24 object-contain max-w-[200px] bg-white filter contrast-125" 
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2 shrink-0">
                <Button 
                  onClick={() => {
                    const printWindow = window.open('', '_blank');
                    if (printWindow) {
                      printWindow.document.write(`
                        <html>
                          <head>
                            <title>Contrato - ${aluno?.nome}</title>
                            <style>
                              body { font-family: Georgia, serif; padding: 40px; color: #111; line-height: 1.6; }
                              h1, h2, h3 { font-family: Arial, sans-serif; text-transform: uppercase; text-align: center; }
                              .contract-text { font-size: 13px; text-transform: uppercase; white-space: pre-wrap; }
                              .footer { margin-top: 50px; border-top: 2px solid #000; padding-top: 20px; display: flex; justify-between: space-between; align-items: center; }
                              .footer-left { font-family: Arial, sans-serif; font-size: 11px; }
                              .signature-box { border: 1px solid #000; padding: 10px; background: #fff; }
                              .signature-img { max-height: 90px; }
                            </style>
                          </head>
                          <body>
                            <h2>CONTRATO DE MATRÍCULA E PRESTAÇÃO DE SERVIÇOS</h2>
                            <div class="contract-text">${contratoAssinadoAtivo.conteudo_html || contratoAssinadoAtivo.texto_contrato}</div>
                            <div class="footer" style="display: flex; justify-content: space-between; margin-top: 60px; border-top: 2px solid #000; padding-top: 20px;">
                              <div class="footer-left">
                                <p><strong>CONTRATANTE:</strong> ${aluno?.nome}</p>
                                <p>DATA DA ASSINATURA: ${new Date(contratoAssinadoAtivo.data_assinatura).toLocaleDateString('pt-BR')}</p>
                                <p style="font-size: 8px; color: #777;">ID: ${contratoAssinadoAtivo.id}</p>
                              </div>
                              <div class="signature-box">
                                <img src="${contratoAssinadoAtivo.assinatura_base64}" class="signature-img" />
                              </div>
                            </div>
                            <script>
                              window.onload = function() {
                                window.print();
                              }
                            </script>
                          </body>
                        </html>
                      `);
                      printWindow.document.close();
                    }
                  }}
                  className="bg-black text-[#feccba] uppercase font-black px-6 py-2 shadow-[4px_4px_0_#000] border-2 border-black hover:bg-stone-800 transition-colors"
                >
                  🖨️ IMPRIMIR / SALVAR PDF
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Modal Adicionar Mais Aulas */}
        {adicionarAulasModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <Card className="w-full max-w-lg bg-[#fff8f6] border-4 border-black p-6 shadow-[8px_8px_0_#000] space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b-2 border-black pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">📅</span>
                  <h3 className="font-black text-black text-sm uppercase tracking-wider">Adicionar Aulas Semanais</h3>
                </div>
                <button onClick={() => setAdicionarAulasModal(false)} className="p-1 border-2 border-black bg-black text-white hover:bg-red-600 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Quantidade de Aulas */}
                <div>
                  <label className="text-[10px] font-black uppercase text-black block mb-1">Quantidade de Aulas</label>
                  <div className="flex gap-2 mb-2">
                    {[4, 8, 12, 16, 24, 48].map(num => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setAddAulasForm({ ...addAulasForm, quantidade: num })}
                        className={`px-2.5 py-1 text-[9px] font-black uppercase border-2 border-black transition-all ${addAulasForm.quantidade === num ? 'bg-[#ff6b00] text-white shadow-[2px_2px_0_#000]' : 'bg-white text-black hover:bg-stone-100'}`}
                      >
                        {num}x
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={addAulasForm.quantidade}
                    onChange={e => setAddAulasForm({ ...addAulasForm, quantidade: parseInt(e.target.value) || 1 })}
                    className="w-full bg-white border-2 border-black p-2 font-black text-sm text-black uppercase focus:outline-none focus:ring-2 focus:ring-[#ff6b00]"
                  />
                </div>

                {/* Data da Primeira Aula */}
                <div>
                  <label className="text-[10px] font-black uppercase text-black block mb-1">Data da 1ª Aula (Início)</label>
                  <input
                    type="date"
                    value={addAulasForm.data_primeira_aula}
                    onChange={e => setAddAulasForm({ ...addAulasForm, data_primeira_aula: e.target.value })}
                    className="w-full bg-white border-2 border-black p-2 font-black text-sm text-black uppercase focus:outline-none"
                  />
                  <span className="text-[9px] text-[#8e7164] font-black uppercase block mt-1">
                    * As aulas seguintes serão geradas a cada 7 dias (semanalmente).
                  </span>
                </div>

                {/* Horário */}
                <div>
                  <label className="text-[10px] font-black uppercase text-black block mb-1">Horário da Aula</label>
                  <input
                    type="time"
                    value={addAulasForm.horario}
                    onChange={e => setAddAulasForm({ ...addAulasForm, horario: e.target.value })}
                    className="w-full bg-white border-2 border-black p-2 font-black text-sm text-black uppercase focus:outline-none"
                  />
                </div>

                {/* Professor */}
                <div>
                  <label className="text-[10px] font-black uppercase text-black block mb-1">Professor Responsável</label>
                  <select
                    value={addAulasForm.professor_id}
                    onChange={e => setAddAulasForm({ ...addAulasForm, professor_id: e.target.value })}
                    className="w-full bg-white border-2 border-black p-2 font-black text-xs text-black uppercase focus:outline-none"
                  >
                    {professores.map(p => (
                      <option key={p.id} value={p.id}>{p.nome}</option>
                    ))}
                  </select>
                </div>

                <label className="flex items-start gap-2 bg-white border-2 border-black p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addAulasForm.atualizar_matricula}
                    onChange={e => setAddAulasForm({ ...addAulasForm, atualizar_matricula: e.target.checked })}
                    className="mt-1 w-4 h-4"
                  />
                  <span className="text-[10px] font-black uppercase text-black leading-snug">
                    Este é o horário fixo do aluno: atualizar dia, horário e professor na matrícula
                    <span className="block text-[9px] text-[#8e7164] normal-case font-bold mt-1">Desmarque só se for uma aula avulsa em outro dia (a matrícula continua como está).</span>
                  </span>
                </label>

                {/* Preview das Datas Geradas */}
                {addAulasForm.data_primeira_aula && Number(addAulasForm.quantidade) > 0 && (
                  <div className="bg-[#feccba]/40 border-2 border-black p-3 space-y-1">
                    <p className="text-[9px] font-black uppercase text-black">📋 Preview das Primeiras Datas:</p>
                    <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                      {Array.from({ length: Math.min(12, Number(addAulasForm.quantidade)) }).map((_, i) => {
                        const [y, m, d] = addAulasForm.data_primeira_aula.split('-').map(Number);
                        const dt = new Date(Date.UTC(y, m - 1, d + (i * 7)));
                        return (
                          <span key={i} className="text-[8px] font-black bg-white px-2 py-0.5 border border-black uppercase">
                            #{i + 1}: {dt.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                          </span>
                        );
                      })}
                      {Number(addAulasForm.quantidade) > 12 && (
                        <span className="text-[8px] font-black text-[#8e7164] self-center">
                          + {Number(addAulasForm.quantidade) - 12} aulas seguintes
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-3 border-t-2 border-black">
                <Button 
                  onClick={handleAdicionarAulas} 
                  disabled={saving} 
                  className="flex-1 bg-[#22c55e] text-white hover:bg-green-600"
                >
                  {saving ? 'GERANDO AULAS...' : `CONFIRMAR E GERAR ${addAulasForm.quantidade || 0} AULAS`}
                </Button>
                <Button onClick={() => setAdicionarAulasModal(false)} variant="outline">
                  CANCELAR
                </Button>
              </div>
            </Card>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Impressão de Ficha */}
      {printAula && (
        <PrintModal 
          aula={printAula} 
          alunoNome={aluno?.nome || ''} 
          onClose={() => setPrintAula(null)} 
        />
      )}

    </div>
  );
}
// Modal de visualização de diário pedagógico / Impressão PDF
function PrintModal({ aula, alunoNome, onClose }: { aula: any, alunoNome: string, onClose: () => void }) {
  const pdfRef = useRef<HTMLDivElement>(null);
  let richData: any = null;
  try {
    if (aula.conteudo && (aula.conteudo.startsWith('{') || aula.conteudo.startsWith('['))) {
      richData = JSON.parse(aula.conteudo);
    }
  } catch {}

  const handleDownloadPdf = async () => {
    if (!pdfRef.current) return;
    try {
      const toastId = toast.loading('Gerando PDF do Diário...');
      const opt = {
        margin: [0.1, 0, 0.1, 0] as [number, number, number, number], // reduzido margens
        filename: `Diario_Aula_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#fff8f6' },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
      };
      await html2pdf().set(opt).from(pdfRef.current).save();
      toast.success('PDF baixado com sucesso!', { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error('Erro ao gerar o PDF.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 overflow-y-auto font-['Space_Mono']">
      
      <div className="bg-[#fff8f6] border-8 border-black p-6 w-full max-w-2xl relative shadow-[12px_12px_0_#000] max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6" data-html2canvas-ignore>
          <h3 className="text-black font-black text-sm uppercase italic tracking-widest">
            📄 VISUALIZAR DIÁRIO PEDAGÓGICO
          </h3>
          <div className="flex gap-2">
            <button
              onClick={handleDownloadPdf}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 border-2 border-black font-black text-xs uppercase shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center gap-1.5"
            >
              <span>⬇️</span> BAIXAR PDF
            </button>
            <button 
              onClick={onClose} 
              className="bg-black text-[#feccba] border-2 border-black font-black text-xs px-3 py-1.5 shadow-[4px_4px_0_#000] hover:bg-red-500 hover:text-white transition-all active:translate-y-1 active:shadow-none"
            >
              X
            </button>
          </div>
        </div>

        {/* ÁREA DE IMPRESSÃO */}
        <div ref={pdfRef} id="print-section" className="bg-white border-4 border-black p-8 text-black space-y-6 crm-ap-keep font-['Space_Mono']">
          {/* Header Pedagógico */}
          <div className="border-b-4 border-black pb-4 flex justify-between items-start">
            <div>
              <h1 className="font-black text-2xl uppercase tracking-tighter">STUDIO MASTER</h1>
              <p className="text-[9px] font-bold uppercase tracking-wider text-black/60">DIÁRIO DE EVOLUÇÃO PEDAGÓGICA</p>
            </div>
            <div className="text-right">
              <p className="font-black text-sm uppercase italic">AULA DE {aula.curso_nome || 'MÚSICA'}</p>
              <p className="text-[10px] font-black">{format(new Date((aula.data || '2099-12-31') + 'T12:00:00'), 'dd/MM/yyyy')}</p>
            </div>
          </div>

          {/* Dados do Aluno */}
          <div className="grid grid-cols-2 gap-4 border-b-2 border-black/10 pb-4 text-[10px] uppercase font-black tracking-wider">
            <div>
              <span className="text-black/50 block text-[8px]">ALUNO(A)</span>
              {alunoNome}
            </div>
            <div className="text-right">
              <span className="text-black/50 block text-[8px]">PROFESSOR(A)</span>
              {aula.professor_nome}
            </div>
          </div>

          {/* Conteúdo Rico ou Texto Simples */}
          {richData && richData.isRich ? (
            <div className="space-y-6">
              {/* Resumo */}
              <div>
                <h4 className="text-[10px] font-black uppercase text-black/50 tracking-widest mb-2 flex items-center gap-2">
                  <span className="w-4 h-4 bg-[#ff6b00] rounded-full inline-block border border-black"></span>
                  Conteúdo Trabalhado
                </h4>
                <div className="text-sm leading-relaxed whitespace-pre-wrap">{richData.conteudoText || 'Nenhum resumo adicionado.'}</div>
              </div>
              
              {/* Repertório/Harmonia */}
              {(richData.chords?.length > 0 || richData.scales?.length > 0) && (
                <div className="p-4 bg-[#fff8f6] border-2 border-black shadow-[2px_2px_0_#000] space-y-4">
                   <h4 className="font-black text-[10px] uppercase tracking-widest mb-3 flex items-center gap-2">
                     <span className="text-lg">🎸</span> Estudo de Harmonia / Acordes
                   </h4>
                   
                   {richData.chords?.length > 0 && (
                     <div className="grid grid-cols-2 gap-4 items-start">
                       {richData.chords.map((c: any, i: number) => (
                         <div key={i} className="border-2 border-black p-1 bg-white w-full break-inside-avoid">
                           <ChordVisualizer
                             instrument={c.instrument || aula.curso_nome || 'Violão'}
                             chordNotes={c.notes || []}
                             root={c.root}
                             type={c.typeId || c.type}
                             ext={c.extId || c.extension}
                             bass={c.bass}
                             notesWithIndices={c.notesWithIndices}
                             isCustom={c.isCustom}
                             name={c.name}
                           />
                         </div>
                       ))}
                     </div>
                   )}

                   {richData.scales?.length > 0 && (
                     <div className="flex flex-wrap gap-2 pt-2 border-t border-black/10">
                       {richData.scales.map((s: any, i: number) => (
                         <span key={i} className="px-2 py-1 bg-black text-white border border-black text-xs font-bold">{s.root} {s.type}</span>
                       ))}
                     </div>
                   )}
                </div>
              )}

              {/* Melodia */}
              {richData.melody?.length > 0 && (() => {
                const translateNote = (n: string) => n ? String(n).replace(/\d+$/, '') : '';
                return (
                  <div className="bg-[#f8f9fa] border-4 border-black p-4 space-y-4 shadow-[4px_4px_0_#000] rounded-xl font-['Inter']">
                    <h4 className="text-xs sm:text-sm font-black text-black uppercase tracking-widest border-b-2 border-black/10 pb-2 flex items-center gap-2">
                      🎹 SOLOS E MELODIAS (BIMANUAL)
                    </h4>
                    {richData.melody.map((mel: any, idx: number) => (
                      <div key={idx} className="space-y-3">
                        {(mel.name || mel.title || mel.titulo) && (mel.name !== 'NOVA MELODIA / GUIA' && mel.title !== 'NOVA MELODIA / GUIA') && (
                          <p className="text-xs font-black uppercase text-gray-700">{mel.name || mel.title || mel.titulo}</p>
                        )}
                        {Array.isArray(mel.phrases) && mel.phrases.length > 1 ? (
                          <div className="space-y-4">
                            {mel.phrases.map((phrase: string[], pIdx: number) => (
                              <div key={pIdx} className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-[#ff6b00] font-black text-xs sm:text-sm uppercase tracking-wider">PARTE {pIdx + 1}</span>
                                  <div className="flex-1 border-t-2 border-dashed border-gray-300"></div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {phrase.map((note: string, nIdx: number) => (
                                    <div key={nIdx} className="bg-[#1e40af] text-white shadow-[0_4px_0_#1e3a8a] active:shadow-[0_0_0_#1e3a8a] active:translate-y-1 transition-all rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base font-black uppercase flex items-center justify-center min-w-[38px] sm:min-w-[44px]">
                                      {translateNote(note)}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[#ff6b00] font-black text-xs sm:text-sm uppercase tracking-wider">MELODIA</span>
                              <div className="flex-1 border-t-2 border-dashed border-gray-300"></div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {((Array.isArray(mel.phrases) && mel.phrases[0]) || (Array.isArray(mel.notes) && mel.notes) || []).map((note: string, nIdx: number) => (
                                <div key={nIdx} className="bg-[#1e40af] text-white shadow-[0_4px_0_#1e3a8a] active:shadow-[0_0_0_#1e3a8a] active:translate-y-1 transition-all rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base font-black uppercase flex items-center justify-center min-w-[38px] sm:min-w-[44px]">
                                  {translateNote(note)}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Tablatura */}
              {richData.tablatures?.length > 0 && (
                <div className="p-4 bg-white border-2 border-black shadow-[2px_2px_0_#000] space-y-3">
                   <h4 className="font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
                     <span className="text-lg">📝</span> Tablaturas
                   </h4>
                   <div className="flex flex-col gap-4">
                     {richData.tablatures.map((tab: any, idx: number) => (
                       <div key={idx} className="border-2 border-black p-3 bg-[#fff8f6]">
                         <p className="text-[10px] font-black uppercase text-[#ff6b00] mb-2">{tab.name}</p>
                         <div className="overflow-x-auto">
                           <div className="grid gap-px" style={{ gridTemplateColumns: 'auto repeat(16, 1fr)', minWidth: '340px' }}>
                             {['e','B','G','D','A','E'].map((str, strIdx) => (
                               <React.Fragment key={strIdx}>
                                 <div className="flex items-center justify-center bg-[#261812] text-[#ff6b00] font-black text-[7px] border border-black px-1 min-w-[16px]">{str}</div>
                                 {Array.from({ length: 16 }).map((_, beat) => (
                                   <div key={beat} className="h-6 flex items-center justify-center bg-white border border-black/20 text-[10px] font-black">
                                     {tab.matrix?.[strIdx]?.[beat] || '-'}
                                   </div>
                                 ))}
                               </React.Fragment>
                             ))}
                           </div>
                         </div>
                       </div>
                     ))}
                   </div>
                </div>
              )}

              {/* Bateria/Ritmo */}
              {richData.drums?.length > 0 && (
                <div className="p-4 bg-stone-100 border-2 border-black shadow-[2px_2px_0_#000]">
                   <h4 className="font-black text-[10px] uppercase tracking-widest mb-3 flex items-center gap-2">
                     <span className="text-lg">🥁</span> Grooves e Rudimentos
                   </h4>
                   <ul className="list-disc pl-4 text-xs space-y-1">
                      {richData.drums.map((d: any, i: number) => (
                        <li key={i}><strong>{d.pattern}</strong> a {d.bpm} BPM</li>
                      ))}
                   </ul>
                </div>
              )}

              {/* Estúdio / Mídia */}
              {richData.recordings?.length > 0 && (
                <div className="p-4 bg-[#ffeae1] border-2 border-black shadow-[2px_2px_0_#000] space-y-3">
                   <h4 className="font-black text-[10px] uppercase tracking-widest flex items-center gap-2 text-[#ff6b00]">
                     <span className="text-lg">🎙️</span> Gravações e Áudios da Aula ({richData.recordings.length})
                   </h4>
                   <div className="space-y-2">
                      {richData.recordings.map((r: any, i: number) => (
                        <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-white border border-black/20 shadow-[1px_1px_0_#000]">
                          <span className="text-xs font-black uppercase text-black truncate flex-1">{r.name || `Gravação ${i + 1}`}</span>
                          <div className="flex items-center gap-2">
                            <audio src={getMediaStreamUrl(r.url)} controls className="h-6 max-w-[200px]" />
                            <a
                              href={getMediaStreamUrl(r.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              download
                              className="bg-black text-white p-1 border border-black hover:bg-[#ff6b00] hover:text-black transition-colors shrink-0 text-[10px] font-black"
                              title="Baixar áudio"
                            >
                              ⬇️
                            </a>
                          </div>
                        </div>
                      ))}
                   </div>
                </div>
              )}

              {/* Tarefa de Casa */}
              <div>
                <h4 className="text-[10px] font-black uppercase text-black/50 tracking-widest mb-2 flex items-center gap-2">
                  <span className="w-4 h-4 bg-[#4ade80] rounded-full inline-block border border-black"></span>
                  Missão para Casa
                </h4>
                <div className="text-sm leading-relaxed p-4 bg-black text-white whitespace-pre-wrap shadow-[4px_4px_0_#4ade80]">
                  {richData.tarefaCasaText || 'Nenhuma tarefa de casa atribuída.'}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h4 className="text-[10px] font-black uppercase text-black/50 tracking-widest mb-2">Conteúdo Trabalhado</h4>
                <div className="text-sm leading-relaxed whitespace-pre-wrap">{aula.conteudo || 'Nenhum conteúdo registrado.'}</div>
              </div>
              <div>
                <h4 className="text-[10px] font-black uppercase text-black/50 tracking-widest mb-2">Tarefa de Casa</h4>
                <div className="text-sm leading-relaxed whitespace-pre-wrap p-4 bg-black text-white shadow-[4px_4px_0_#4ade80]">
                  {aula.tarefa_casa || 'Sem tarefas para casa.'}
                </div>
              </div>
            </div>
          )}

          {/* Footer Assinatura */}
          <div className="pt-12 pb-4 flex justify-between items-end border-t-2 border-black/10 mt-8">
            <div className="w-48 border-t-2 border-black text-center pt-2">
              <span className="text-[8px] font-black uppercase block">Assinatura Professor</span>
              <span className="text-xs uppercase italic">{aula.professor_nome}</span>
            </div>
            <div className="w-48 border-t-2 border-black text-center pt-2">
              <span className="text-[8px] font-black uppercase block">Visto Responsável/Aluno</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
