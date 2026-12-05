import React, { useEffect, useState } from 'react';
import { 
  Search, 
  Plus, 
  MessageCircle, 
  Phone, 
  Calendar, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  Music, 
  Users, 
  ChevronRight, 
  X, 
  Check,
  Save,
  XCircle,
  AlertTriangle,
  ChevronDown, GripVertical, Link2, Megaphone, Pencil, UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { WeeklyCalendar } from '../components/calendar/WeeklyCalendar';
import { DndContext, useSensor, useSensors, PointerSensor, DragOverlay } from '@dnd-kit/core';
import { useDroppable } from '@dnd-kit/core';
import { useDraggable } from '@dnd-kit/core';
import { AlunoModal } from '../components/alunos/AlunoModal';
import '../styles/crm-pages.css';
import './Atendimento.css';

const STATUS = [
  { id: 'em_atendimento', title: 'Em atendimento' },
  { id: 'nao_responde', title: 'Não respondeu' },
  { id: 'aula_marcada', title: 'Aula marcada' },
  { id: 'sem_interesse', title: 'Sem interesse' },
  { id: 'finalizado', title: 'Encerrado' },
  { id: 'matriculado', title: 'Matriculado' },
];

const ORIGENS = {
  trafego_pago: 'Tráfego pago',
  instagram: 'Instagram',
  google: 'Google',
  indicacao: 'Indicação',
  outros: 'Outros',
} as Record<string, string>;

const statusDoLead = (status?: string) => !status || status === 'iniciado' ? 'em_atendimento' : status;

function DroppableColumn({ id, title, total, children }: { id: string; title: string; total: number; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <section ref={setNodeRef} className="crm-card lead-column" data-over={isOver}>
      <h2><span className="crm-badge lead-status" data-status={id}>{title}</span><span>{total}</span></h2>
      {children}
      {total === 0 && <p className="crm-muted">Arraste um lead para cá</p>}
    </section>
  );
}

function CardVisual({ lead, cursos, onEdit, onMove, onAgendarExp, onMatricular, dragHandle, isOverlay }: any) {
  const [expanded, setExpanded] = useState(false);
  if (!lead) return null;

  const phone = (lead.telefone || '').replace(/\D/g, '');
  const phoneWithCountry = phone.startsWith('55') && phone.length > 11 ? phone : `55${phone}`;
  const curso = cursos.find((c: any) => String(c.id) === String(lead.interesse_curso_id));
  const status = statusDoLead(lead.status);

  return (
    <article className="crm-card lead-card" data-overlay={isOverlay}>
      <div className="lead-card-top">
        <div>
          <h3>{lead.nome || 'Sem nome'}</h3>
          <p className="crm-muted"><Phone size={15} aria-hidden="true" /> {lead.telefone || 'Sem telefone'}</p>
        </div>
        {dragHandle}
      </div>
      <div className="lead-badges">
        <span className="crm-badge lead-status" data-status={status}>{STATUS.find(s => s.id === status)?.title || status}</span>
        <span className="crm-badge lead-detail"><Music size={14} aria-hidden="true" />{curso?.nome || 'Sem instrumento'}</span>
        <span className="crm-badge lead-detail">{ORIGENS[lead.origem] || lead.origem || 'Sem origem'}</span>
      </div>

      <div className="crm-actions lead-actions">
        {phone && (
          <a className="crm-button lead-whatsapp" target="_blank" rel="noopener noreferrer"
            href={`https://api.whatsapp.com/send?phone=${phoneWithCountry}&text=${encodeURIComponent(`Olá ${lead.nome || ''}! Tudo bem? Falo do Studio Acorde. 😊`)}`}>
            <MessageCircle size={17} /> WhatsApp
          </a>
        )}
        {status !== 'matriculado' && (
          <>
            <button type="button" className="crm-button" onClick={() => onAgendarExp(lead)} title="Agendar experimental">
              <Calendar size={17} /> Marcar aula
            </button>
            <button type="button" className="crm-button crm-button-primary" onClick={() => onMatricular(lead)}>
              <UserPlus size={17} /> Matricular
            </button>
          </>
        )}
        <button type="button" className="crm-button" onClick={() => onEdit(lead)} aria-label="Editar lead" title="Editar lead">
          <Pencil size={17} />
        </button>
        <button type="button" className="crm-button" aria-label={expanded ? 'Ocultar detalhes' : 'Ver detalhes e status'} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          <ChevronDown size={18} className={expanded ? 'rotate-180' : ''} />
        </button>
      </div>

      {expanded && (
        <div className="lead-expanded">
          {lead.observacoes && <p>{lead.observacoes}</p>}
          <label>
            Alterar status
            <select className="crm-field" value={status} onChange={e => onMove(lead.id, e.target.value)}>
              {!STATUS.some(s => s.id === status) && <option value={status}>{status}</option>}
              {STATUS.filter(s => s.id !== 'matriculado' || status === 'matriculado').map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          </label>
        </div>
      )}
    </article>
  );
}

function DraggableCard({ lead, ...props }: any) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } = useDraggable({ id: String(lead.id) });
  return (
    <div ref={setNodeRef} style={{
      transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
      opacity: isDragging ? 0.2 : 1,
    }}>
      <CardVisual {...props} lead={lead} dragHandle={
        <button ref={setActivatorNodeRef} type="button" className="crm-button lead-drag"
          {...listeners} {...attributes} aria-label="Mover lead" title="Mover lead">
          <GripVertical size={18} />
        </button>
      } />
    </div>
  );
}

export default function Atendimento() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'leads' | 'experimentais' | 'vagas'>('leads');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isExpModalOpen, setIsExpModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  
  const [cursos, setCursos] = useState<any[]>([]);
  const [professores, setProfessores] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [origemFiltro, setOrigemFiltro] = useState('');
  const [statusFiltro, setStatusFiltro] = useState('');
  const [visualizacao, setVisualizacao] = useState<'lista' | 'quadro'>('lista');
  const [leadMatricula, setLeadMatricula] = useState<{ id: string | number; nome?: string; telefone?: string; interesse_curso_id?: string | number } | null>(null);

  // Estados para Edição de Leads
  const [editingLead, setEditingLead] = useState<any>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    nome: '',
    telefone: '',
    interesse_curso_id: '',
    status: '',
    observacoes: '',
    origem: ''
  });

  // Sensores para Drag & Drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Estado para Busca de Vagas
  const [searchInstrumento, setSearchInstrumento] = useState('');
  const [searchDia, setSearchDia] = useState('');
  const [vagasResult, setVagasResult] = useState<any[]>([]);
  const [searchingVagas, setSearchingVagas] = useState(false);
  const [experimentaisPendentes, setExperimentaisPendentes] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    interesse_curso_id: '',
    status: 'em_atendimento',
    observacoes: '',
    origem: ''
  });

  const [expData, setExpData] = useState({
    lead_id: '',
    professor_id: '',
    curso_id: '',
    data: '',
    horario: '',
    sala_id: undefined as number | undefined
  });

  // Helper de Trava de Duplicidade de Telefone
  const isDuplicatePhone = (phone: string, currentLeadId?: any) => {
    const cleanNew = (phone || '').replace(/\D/g, '');
    if (!cleanNew || cleanNew.length < 8) return false;
    return leads.some(l => {
      if (currentLeadId && (l.id === currentLeadId || String(l.id) === String(currentLeadId))) {
        return false;
      }
      const cleanExisting = (l.telefone || '').replace(/\D/g, '');
      return cleanExisting === cleanNew;
    });
  };

  const fetchLeads = () => {
    const token = localStorage.getItem('acorde_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    setLoading(true);
    fetch('/api/leads', { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        setLeads(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setLeads([]);
        setLoading(false);
      });

    fetch('/api/leads/experimentais-pendentes', { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => setExperimentaisPendentes(Array.isArray(data) ? data : []))
      .catch(() => setExperimentaisPendentes([]));
  };

  useEffect(() => {
    const token = localStorage.getItem('acorde_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    fetchLeads();
    fetch('/api/cursos', { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => setCursos(Array.isArray(data) ? data : []))
      .catch(() => setCursos([]));
      
    fetch('/api/professores', { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => setProfessores(Array.isArray(data) ? data : []))
      .catch(() => setProfessores([]));

    fetch('/api/leads/verificar-followup', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => { if (res.ok) return res.json(); })
      .then(data => {
        if (data && data.count > 0) {
          toast.info(`Follow-up por e-mail disparado para ${data.count} leads pendentes!`);
        }
      })
      .catch(err => console.error("Erro ao verificar follow-up:", err));
  }, []);

  const sendReminder = (exp: any) => {
    const horario = exp.horario ? exp.horario.substring(0, 5) : '--:--';
    const msg = `Olá ${exp.leads?.nome}! 🎸 Passando para confirmar nossa aula experimental de ${exp.cursos?.nome || 'música'} hoje às ${horario} com o Prof. ${exp.professores?.nome}? Estamos te esperando na Acorde! 😊`;
    const phone = exp.leads?.telefone?.replace(/\D/g, '');
    window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleSearchVagas = async (inst: string, dia: string) => {
    if (!inst || !dia) return;
    setSearchingVagas(true);
    
    const searchTerms: { [key: string]: string } = {
      'Canto': 'Vocal',
      'Guitarra': 'Guitarra',
      'Bateria': 'Bateria',
      'Piano': 'Piano',
      'Violão': 'Violão',
      'Teclado': 'Teclado'
    };

    const term = searchTerms[inst] || inst;

    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/vagas?instrumento=${term}&dia_semana=${dia}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setVagasResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setSearchingVagas(false);
    }
  };

  const generateText = () => {
    const dia = searchDia.charAt(0).toUpperCase() + searchDia.slice(1);
    const inst = searchInstrumento.charAt(0).toUpperCase() + searchInstrumento.slice(1);
    
    let text = `*ACORDE - Escola de Música* 🎸\n\n`;
    text += `Olá! Tudo bem? Conforme conversamos, seguem os horários disponíveis para aula de *${inst}* nesta *${dia}*:\n\n`;

    if (vagasResult.length === 0) {
      text += "Infelizmente não temos vagas disponíveis para este critério no momento. 😔";
    } else {
      vagasResult.forEach(item => {
        text += `*Prof. ${item.professor}* (${dia})\n`;
        text += `🕒 ${item.vagas.join(' | ')}\n\n`;
      });

      text += `Qual desses horários melhor se encaixa para você? Se quiser garantir a vaga, é só me avisar por aqui! 😊`;
    }
    
    return text;
  };

  const copyToWhatsApp = () => {
    const text = generateText();
    navigator.clipboard.writeText(text);
    toast.success('Texto formatado copiado com sucesso!');
  };

  // Criar Lead com Trava de Duplicidade por Telefone
  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = (formData.telefone || '').replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 8) {
      toast.error("⚠️ Digite um número de WhatsApp/telefone válido (mínimo 8 dígitos).");
      return;
    }

    if (isDuplicatePhone(formData.telefone)) {
      toast.error("⛔ TRAVA DE DUPLICIDADE: Já existe um lead cadastrado com este telefone! Não é permitido criar leads duplicados.", { duration: 6000 });
      return;
    }

    const token = localStorage.getItem('acorde_token');
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      toast.success("✨ Lead cadastrado com sucesso!");
      setIsModalOpen(false);
      fetchLeads();
      setFormData({ nome: '', telefone: '', interesse_curso_id: '', status: 'em_atendimento', observacoes: '', origem: '' });
    } else {
      toast.error("Erro ao cadastrar lead.");
    }
  };

  const handleScheduleExp = async (e: React.FormEvent) => {
    const token = localStorage.getItem('acorde_token');
    e.preventDefault();
    const res = await fetch('/api/leads/experimental', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(expData),
    });
    if (res.ok) {
      toast.success("Aula experimental agendada!");
      setIsExpModalOpen(false);
      fetchLeads();
    }
  };

  const updateLeadStatus = async (leadId: any, newStatus: string) => {
    const token = localStorage.getItem('acorde_token');
    try {
      const res = await fetch(`/api/leads/${leadId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        const updated = await res.json();
        setLeads(prev => prev.map(l => l.id === Number(leadId) || l.id === leadId ? { ...l, ...updated } : l));
        toast.success("Status do lead atualizado!");
      } else {
        toast.error("Erro ao atualizar status");
      }
    } catch (err) {
      console.error(err);
      toast.error("Erro na comunicação com o servidor");
    }
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (over) {
      const leadId = active.id;
      const newStatus = over.id;
      updateLeadStatus(leadId, newStatus);
    }
  };

  // Editar Lead com Trava de Duplicidade por Telefone
  const handleUpdateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = (editFormData.telefone || '').replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 8) {
      toast.error("⚠️ Digite um número de WhatsApp/telefone válido.");
      return;
    }

    if (isDuplicatePhone(editFormData.telefone, editingLead?.id)) {
      toast.error("⛔ TRAVA DE DUPLICIDADE: Já existe outro lead cadastrado com este telefone!", { duration: 6000 });
      return;
    }

    const token = localStorage.getItem('acorde_token');
    try {
      const res = await fetch(`/api/leads/${editingLead.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editFormData)
      });
      if (res.ok) {
        setIsEditModalOpen(false);
        fetchLeads();
        toast.success("Anotações e dados do lead salvos!");
      } else {
        toast.error("Erro ao atualizar lead");
      }
    } catch (err) {
      console.error(err);
      toast.error("Erro de conexão");
    }
  };

  const openEditModal = (lead: any) => {
    setEditingLead(lead);
    setEditFormData({
      nome: lead.nome || '',
      telefone: lead.telefone || '',
      interesse_curso_id: lead.interesse_curso_id || '',
      status: lead.status || 'em_atendimento',
      observacoes: lead.observacoes || '',
      origem: lead.origem || ''
    });
    setIsEditModalOpen(true);
  };

  // ALGORITMO DE BUSCA POR NOME OU TELEFONE (PRIORIDADE ABSOLUTA AOS ÚLTIMOS 4 DÍGITOS)
  const filterAndSortLeads = (leadsList: any[]) => {
    const rawTerm = searchTerm.trim();
    if (!rawTerm) return leadsList;

    const termLower = rawTerm.toLowerCase();
    const searchDigits = rawTerm.replace(/\D/g, '');

    const scored = leadsList
      .map((lead) => {
        const name = (lead.nome || '').toLowerCase();
        const phoneClean = (lead.telefone || '').replace(/\D/g, '');
        const phoneRaw = (lead.telefone || '').toLowerCase();

        let score = 0;

        // Regra de Ouro: Se a busca é por dígitos de telefone (especialmente últimos 4 dígitos)
        if (searchDigits.length >= 4) {
          if (phoneClean.endsWith(searchDigits)) {
            // PRIORIDADE MÁXIMA: Termina exatamente com os últimos dígitos pesquisados
            score = 2000 + (phoneClean.length === searchDigits.length ? 1000 : 0);
          } else if (phoneClean.includes(searchDigits)) {
            score = 500;
          }
        } else if (searchDigits.length > 0 && phoneClean.includes(searchDigits)) {
          score = 300;
        }

        // Match por nome ou texto
        if (name.includes(termLower)) {
          score = Math.max(score, 200);
        } else if (phoneRaw.includes(termLower)) {
          score = Math.max(score, 150);
        }

        return { lead, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.map((item) => item.lead);
  };

  const processedLeads = filterAndSortLeads(leads.filter(lead =>
    (!statusFiltro || statusDoLead(lead.status) === statusFiltro) &&
    (!origemFiltro || (lead.origem || 'sem_origem') === origemFiltro)
  ));
  const origens = [...new Set([...Object.keys(ORIGENS), ...leads.map(l => l.origem || 'sem_origem')])];
  const cardActions = {
    cursos,
    onEdit: openEditModal,
    onMove: updateLeadStatus,
    onMatricular: setLeadMatricula,
    onAgendarExp: (lead: any) => {
      setSelectedLead(lead);
      setExpData({ ...expData, lead_id: lead.id, curso_id: lead.interesse_curso_id });
      setIsExpModalOpen(true);
    },
  };

  // Cálculos de KPI Fiem ao Stitch
  const totalLeads = leads.length;
  const emAtendimentoCount = leads.filter(l => l.status === 'em_atendimento' || l.status === 'iniciado' || !l.status).length;
  const aulaMarcadaCount = leads.filter(l => l.status === 'aula_marcada').length;
  const conversaoRate = totalLeads > 0 ? Math.round((leads.filter(l => l.status === 'finalizado' || l.status === 'matriculado').length / totalLeads) * 100) : 0;

  return (
    <div className="crm-page atendimento-page">
      <header className="crm-page-header">
        <h1 className="crm-page-title">Atendimento</h1>
        <div className="crm-actions">
          <button className="crm-button" onClick={() => setIsLinkModalOpen(true)}><Link2 size={18} /> Link de cadastro</button>
          <a className="crm-button" href="/remarketing"><Megaphone size={18} /> Remarketing</a>
          <button className="crm-button crm-button-primary" onClick={() => setIsModalOpen(true)}><Plus size={18} /> Novo lead</button>
        </div>
      </header>

      {isLinkModalOpen && (
        <div className="fixed inset-0 z-[300] bg-black/80 flex items-center justify-center p-4" onClick={() => setIsLinkModalOpen(false)}>
          <div className="crm-card lead-dialog p-5 w-full max-w-lg space-y-3" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-black uppercase text-base">Link de cadastro do lead</h2>
              <button onClick={() => setIsLinkModalOpen(false)} className="crm-button" aria-label="Fechar">×</button>
            </div>
            <p className="text-xs font-bold crm-muted">Mande o link para quem chamar no WhatsApp. A pessoa coloca nome, WhatsApp, instrumento e de onde veio, e o lead aparece aqui em "Novos leads". Cada link já marca a origem.</p>
            {[
              { rotulo: 'Geral (pergunta de onde veio)', q: '' },
              { rotulo: 'Bio do Instagram', q: '?origem=instagram' },
              { rotulo: 'Google / site', q: '?origem=google' },
              { rotulo: 'Anúncios (tráfego pago)', q: '?origem=anuncio' },
              { rotulo: 'Indicação', q: '?origem=indicacao' }
            ].map(l => {
              const url = `${window.location.origin}/cadastro${l.q}`;
              return (
                <div key={l.rotulo} className="crm-card-fill crm-line border rounded-lg p-2 flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-black uppercase">{l.rotulo}</p>
                    <p className="text-xs font-bold crm-muted truncate">{url}</p>
                  </div>
                  <button
                    onClick={() => { navigator.clipboard?.writeText(url).then(() => toast.success('Link copiado!')).catch(() => toast.error('Não consegui copiar. Segure o texto para copiar.')); }}
                    className="bg-[#ff6b00] text-white border-2 border-black px-3 py-2 text-[11px] font-black uppercase shrink-0"
                  >Copiar</button>
                </div>
              );
            })}
            <p className="text-[11px] font-bold crm-muted">Mensagem pronta: "Oi! Que bom ter você aqui 😊 Para eu já te passar os horários, preenche rapidinho: {window.location.origin}/cadastro"</p>
          </div>
        </div>
      )}

      <div className="crm-page-body lead-workspace">
        <div className="lead-kpis" aria-label="Resumo de leads">
          <div className="crm-card"><strong>{emAtendimentoCount}</strong><span>Em atendimento</span></div>
          <div className="crm-card"><strong>{aulaMarcadaCount}</strong><span>Aulas marcadas</span></div>
          <div className="crm-card"><strong>{conversaoRate}%</strong><span>Conversão</span></div>
          <div className="crm-card"><strong>{totalLeads}</strong><span>Total de leads</span></div>
        </div>
        <div className="crm-actions" aria-label="Seções do atendimento">
          <button className="crm-filter" aria-pressed={activeTab === 'leads'} onClick={() => setActiveTab('leads')}>Leads</button>
          <button className="crm-filter" aria-pressed={activeTab === 'vagas'} onClick={() => setActiveTab('vagas')}>Busca de vagas</button>
          <button className="crm-filter" aria-pressed={activeTab === 'experimentais'} onClick={() => setActiveTab('experimentais')}>Aulas experimentais</button>
        </div>

        {activeTab === 'leads' && (
          <div className="space-y-4 min-w-0">
            {/* Lembretes de Confirmação de Aula Experimental */}
            {experimentaisPendentes.length > 0 && (
              <div className="space-y-3 shrink-0 max-w-md mb-2">
                <h3 className="crm-section-title flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#ff6b00]" /> Confirmar hoje ({experimentaisPendentes.length})
                </h3>
                <div className="space-y-3 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                  {experimentaisPendentes.map((exp) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={exp.id}
                      className="crm-card p-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 border-2 border-black bg-white flex items-center justify-center font-black text-[#ff6b00] text-xs shadow-[2px_2px_0_#000]">
                          {exp.horario ? exp.horario.substring(0, 5) : '--:--'}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{exp.leads?.nome || 'Sem Nome'}</p>
                          <p className="text-sm crm-muted">{exp.cursos?.nome} • PROF. {exp.professores?.nome?.split(' ')[0]}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => sendReminder(exp)} aria-label="Confirmar pelo WhatsApp"
                        className="bg-[#25d366] text-black p-2 border-2 border-black shadow-[2px_2px_0_#000] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer hover:bg-[#20bd5a]"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            <div className="lead-filters">
              <div className="crm-search">
                <Search size={18} aria-hidden="true" />
                <input type="search" aria-label="Buscar lead por nome ou telefone" placeholder="Nome ou telefone"
                  value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                {searchTerm && <button className="crm-button" onClick={() => setSearchTerm('')} aria-label="Limpar busca"><X size={17} /></button>}
              </div>
              <select className="crm-field crm-filter" aria-label="Filtrar por origem" value={origemFiltro} onChange={e => setOrigemFiltro(e.target.value)}>
                <option value="">Todas as origens</option>
                {origens.map(origem => <option key={origem} value={origem}>{ORIGENS[origem] || (origem === 'sem_origem' ? 'Sem origem' : origem)}</option>)}
              </select>
              <select className="crm-field crm-filter" aria-label="Filtrar por status" value={statusFiltro} onChange={e => setStatusFiltro(e.target.value)}>
                <option value="">Todos os status</option>
                {STATUS.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
            <div className="lead-view">
              <p className="crm-muted" aria-live="polite">{loading ? 'Carregando leads…' : `${processedLeads.length} ${processedLeads.length === 1 ? 'lead encontrado' : 'leads encontrados'}`}</p>
              <div className="crm-actions">
                {searchTerm && <button className="crm-button" onClick={() => setSearchTerm('')}>Limpar busca</button>}
                <button className="crm-filter" aria-pressed={visualizacao === 'lista'} onClick={() => setVisualizacao('lista')}>Lista</button>
                <button className="crm-filter" aria-pressed={visualizacao === 'quadro'} onClick={() => setVisualizacao('quadro')}>Quadro</button>
              </div>
            </div>

            {visualizacao === 'lista' ? (
              <div className="lead-list">
                {processedLeads.map(lead => <CardVisual key={lead.id} lead={lead} {...cardActions} />)}
                {!loading && processedLeads.length === 0 && <p className="crm-muted">Nenhum lead com esses filtros.</p>}
              </div>
            ) : (
              <DndContext sensors={sensors}
                onDragStart={event => setActiveId(String(event.active.id))}
                onDragCancel={() => setActiveId(null)}
                onDragEnd={event => { handleDragEnd(event); setActiveId(null); }}>
                <div className="lead-board">
                  {STATUS.filter(s => s.id !== 'matriculado').map(col => {
                    const colLeads = processedLeads.filter(lead => {
                      const status = statusDoLead(lead.status);
                      return status === col.id || (col.id === 'finalizado' && status === 'matriculado');
                    });
                    return (
                      <DroppableColumn key={col.id} id={col.id} title={col.id === 'finalizado' ? 'Matriculado ou encerrado' : col.title} total={colLeads.length}>
                        {colLeads.map(lead => <DraggableCard key={lead.id} lead={lead} {...cardActions} />)}
                      </DroppableColumn>
                    );
                  })}
                </div>
                <DragOverlay>
                  {activeId && <CardVisual lead={leads.find(l => String(l.id) === activeId)} {...cardActions} isOverlay />}
                </DragOverlay>
              </DndContext>
            )}
          </div>
        )}

        {/* Tab Busca de Vagas */}
        {activeTab === 'vagas' && (
          <div className="space-y-4">
            <h3 className="crm-section-title flex items-center gap-2">
               <Music className="w-3.5 h-3.5 text-[#ff6b00]" /> 1. Escolha o Instrumento
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
               {cursos
                 .filter(c => !c.nome.includes('Black') && !c.nome.includes('Laranja') && !c.nome.includes('White'))
                 .map(c => c.nome)
                 .filter((v, i, a) => a.indexOf(v) === i)
                 .map(inst => (
                 <button
                   key={inst}
                   onClick={() => { setSearchInstrumento(inst); if(searchDia) handleSearchVagas(inst, searchDia); }}
                   className={`p-4 border-3 transition-all flex flex-col items-center gap-2 cursor-pointer ${
                     searchInstrumento === inst 
                       ? 'bg-[#ff6b00] border-black text-white shadow-[4px_4px_0_#000] -translate-y-1' 
                       : 'bg-[#f8ddd2] border-black text-black shadow-[4px_4px_0_#000] hover:-translate-y-1'
                   }`}
                 >
                   <div className={`w-10 h-10 border-2 border-black flex items-center justify-center ${searchInstrumento === inst ? 'bg-white/20' : 'bg-white shadow-[2px_2px_0_#000]'}`}>
                     <Music className={`w-5 h-5 ${searchInstrumento === inst ? 'text-white' : 'text-black'}`} />
                   </div>
                   <span className="text-[10px] font-black text-center uppercase italic font-['Space_Grotesk']" title={inst}>{inst}</span>
                 </button>
               ))}
            </div>

            <div className="space-y-4 pt-4">
              <h3 className="crm-section-title flex items-center gap-2">
                 <Calendar className="w-3.5 h-3.5 text-[#ff6b00]" /> 2. Escolha o dia da semana
              </h3>
              <div className="flex flex-wrap gap-3">
                 {['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'].map(dia => (
                   <button
                     key={dia}
                     onClick={() => { setSearchDia(dia); if(searchInstrumento) handleSearchVagas(searchInstrumento, dia); }}
                     className={`px-6 py-3 border-3 font-black text-[10px] uppercase transition-all shadow-[4px_4px_0_#000] cursor-pointer ${
                       searchDia === dia 
                         ? 'bg-[#ff6b00] border-black text-white' 
                         : 'bg-white border-black text-black hover:bg-[#ffeae1]'
                     }`}
                   >
                     {dia}
                   </button>
                 ))}
              </div>
            </div>

            {searchInstrumento && searchDia && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#f8ddd2] border-4 border-black p-8 relative overflow-hidden shadow-[8px_8px_0_#000] text-black"
              >
                 <div className="absolute top-0 right-0 p-4">
                    <div className="bg-[#ff6b00] text-white px-3 py-1 border-2 border-black text-[8px] font-black uppercase tracking-widest animate-pulse">
                       SINC_EMUSYS
                    </div>
                 </div>

                 <h4 className="text-lg font-black text-black uppercase italic mb-6 flex items-center gap-2 font-['Space_Grotesk']">
                   <CheckCircle2 className="text-[#ff6b00]" /> Vagas encontradas
                 </h4>

                 {searchingVagas ? (
                   <div className="py-12 text-center text-[#7a5446] font-black uppercase text-xs">Buscando horários…</div>
                 ) : vagasResult.length === 0 ? (
                   <div className="py-12 text-center text-[#7a5446] font-black uppercase text-xs">Nenhuma vaga disponível</div>
                 ) : (
                   <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                         {vagasResult.map((item, idx) => (
                           <div key={idx} className="bg-white border-3 border-black p-4 shadow-[4px_4px_0_#000]">
                              <p className="text-[9px] font-black text-[#7a5446] uppercase tracking-widest mb-2 border-b-2 border-black/10 pb-1 font-['Space_Mono']">PROF. {item.professor?.split(' ')[0]}</p>
                              <div className="flex flex-wrap gap-2">
                                 {item.vagas.map((h: string) => (
                                   <span key={h} className="bg-[#ffdbcc] text-black px-2 py-1 border-2 border-black text-[9px] font-black flex items-center gap-1 shadow-[2px_2px_0_#000]">
                                     <Clock className="w-3 h-3 text-[#ff6b00]" /> {h}
                                   </span>
                                 ))}
                              </div>
                           </div>
                         ))}
                      </div>

                      <div className="mt-8 bg-white border-3 border-black p-4 shadow-[4px_4px_0_#000]">
                         <p className="text-[9px] font-black text-[#7a5446] uppercase tracking-widest mb-2">Mensagem para o WhatsApp</p>
                         <textarea 
                           readOnly 
                           className="w-full h-32 text-xs text-black font-black bg-[#fff8f6] p-4 border-2 border-black resize-none focus:outline-none uppercase font-['Space_Mono']"
                           value={generateText()}
                         />
                      </div>

                      <div className="mt-4 p-6 bg-black flex flex-col md:flex-row items-center justify-between gap-4 shadow-[4px_4px_0_rgba(255,107,0,0.3)]">
                         <div className="flex items-center gap-4 text-white">
                            <div className="bg-[#ff6b00] p-3 border-2 border-white shadow-[4px_4px_0_#ff6b00]/20">
                               <MessageCircle className="w-6 h-6" />
                            </div>
                            <div>
                               <p className="text-[10px] font-black text-[#e2bfb0] uppercase font-['Space_Mono']">PRONTO PARA ENVIAR!</p>
                               <p className="text-sm font-black uppercase italic font-['Space_Grotesk']">COPIE O TEXTO FORMATADO</p>
                            </div>
                         </div>
                         <button 
                           onClick={copyToWhatsApp}
                           className="bg-[#ff6b00] text-white px-8 py-3 border-2 border-white font-black uppercase text-xs hover:bg-[#ff8c33] active:translate-y-1 transition-all flex items-center gap-2 cursor-pointer font-['Space_Mono']"
                         >
                           <Plus className="w-4 h-4" /> Copiar texto
                         </button>
                      </div>
                   </div>
                 )}
              </motion.div>
            )}
          </div>
        )}

        {/* Tab Calendário */}
        {activeTab === 'experimentais' && (
          <div className="h-[600px]">
            <WeeklyCalendar />
          </div>
        )}
      </div>

      {/* Modal de Novo Lead (com Trava de Duplicidade por Telefone) */}
      <AnimatePresence>
         {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="crm-card lead-dialog w-full max-w-3xl p-4 sm:p-8 relative"
            >
              <div className="absolute top-0 right-0 p-4">
                 <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer">
                    <X className="w-4 h-4" />
                 </button>
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-black text-black uppercase italic flex items-center gap-2 font-['Space_Grotesk']">
                   <Plus className="w-6 h-6 text-[#ff6b00]" /> Novo lead
                </h2>
                <div className="h-2 w-20 bg-[#ff6b00] mt-2 border-2 border-black"></div>
              </div>

              <form onSubmit={handleCreateLead} className="space-y-6 md:space-y-0 md:grid md:grid-cols-2 md:gap-6">
                 {/* Coluna da Esquerda */}
                 <div className="space-y-6">
                   <div>
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">NOME_COMPLETO (OPCIONAL)</label>
                     <input 
                       className="w-full px-4 py-3 bg-white text-black border-4 border-black text-sm font-black uppercase italic focus:ring-0 focus:outline-none" 
                       value={formData.nome} 
                       onChange={(e) => setFormData({...formData, nome: e.target.value})} 
                     />
                   </div>

                   <div>
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 flex items-center justify-between">
                       <span>WHATSAPP_CONTATO *</span>
                       {isDuplicatePhone(formData.telefone) && (
                         <span className="text-red-600 font-bold text-[9px] flex items-center gap-1 animate-pulse">
                           <AlertTriangle className="w-3 h-3" /> DUPLICADO!
                         </span>
                       )}
                     </label>
                     <input 
                       required 
                       placeholder="(00) 00000-0000"
                       className={`w-full px-4 py-3 bg-white text-black border-4 text-sm font-black uppercase italic focus:ring-0 focus:outline-none ${
                         isDuplicatePhone(formData.telefone) ? 'border-red-600 bg-red-50 text-red-900' : 'border-black'
                       }`}
                       value={formData.telefone} 
                       onChange={(e) => setFormData({...formData, telefone: e.target.value})} 
                     />
                     {isDuplicatePhone(formData.telefone) && (
                       <p className="text-[9px] font-black text-red-600 uppercase mt-1">
                         ⛔ Já existe um lead cadastrado com este telefone. Duplicidade bloqueada.
                       </p>
                     )}
                   </div>

                   <div>
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1.5 block">Origem do lead</label>
                     <div className="grid grid-cols-3 gap-2">
                       {[
                         { id: 'trafego_pago', label: 'Tráfego Pago' },
                         { id: 'instagram', label: 'Instagram' },
                         { id: 'google', label: 'Google' },
                         { id: 'indicacao', label: 'Indicação' },
                         { id: 'outros', label: 'Outros' }
                       ].map((opt) => {
                         const isSelected = formData.origem === opt.id;
                         return (
                           <button
                             key={opt.id}
                             type="button"
                             onClick={() => setFormData({...formData, origem: opt.id})}
                             className={`p-2 border-2 text-[8px] font-black uppercase text-center transition-all cursor-pointer ${
                               isSelected
                                 ? 'bg-[#ff6b00] text-white border-black shadow-[2px_2px_0_#000] translate-x-[-1px] translate-y-[-1px]'
                                 : 'bg-white text-black border-black shadow-[2px_2px_0_#000] hover:bg-black/5'
                             }`}
                           >
                             {opt.label}
                           </button>
                         );
                       })}
                     </div>
                   </div>
                 </div>

                 {/* Coluna da Direita */}
                 <div className="space-y-6 flex flex-col justify-between">
                   <div>
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1.5 block">CURSO_DE_INTERESSE</label>
                     <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto custom-scrollbar border-4 border-black p-2 bg-white">
                       {cursos
                         .filter(c => !c.nome.includes('Black') && !c.nome.includes('Laranja') && !c.nome.includes('White'))
                         .map(c => {
                           const isSelected = formData.interesse_curso_id === String(c.id) || formData.interesse_curso_id === c.id;
                           return (
                             <button
                               key={c.id}
                               type="button"
                               onClick={() => setFormData({...formData, interesse_curso_id: String(c.id)})}
                               className={`p-2 border-2 text-[8px] font-black uppercase text-center transition-all cursor-pointer ${
                                 isSelected
                                   ? 'bg-[#ff6b00] text-white border-black shadow-[2px_2px_0_#000] translate-x-[-1px] translate-y-[-1px]'
                                   : 'bg-[#fff8f6] text-black border-black shadow-[2px_2px_0_#000] hover:bg-black/5'
                               }`}
                             >
                               {c.nome}
                             </button>
                           );
                         })}
                     </div>
                   </div>

                   <div className="flex-1 flex flex-col mt-2">
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">ANOTAÇÃO_INICIAL</label>
                     <textarea 
                       rows={4}
                       className="w-full flex-1 px-4 py-3 bg-white text-black border-4 border-black text-sm font-black uppercase italic focus:ring-0 focus:outline-none resize-none min-h-[100px]" 
                       value={formData.observacoes} 
                       onChange={(e) => setFormData({...formData, observacoes: e.target.value})} 
                     />
                   </div>
                 </div>

                 {/* Botão de Envio (Bloqueado se duplicado) */}
                 <div className="md:col-span-2 pt-4">
                   <button 
                     type="submit" 
                     disabled={isDuplicatePhone(formData.telefone)}
                     className="w-full bg-[#ff6b00] text-white py-4 border-4 border-black font-black uppercase shadow-[6px_6px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                     {isDuplicatePhone(formData.telefone) ? '⛔ TELEFONE DUPLICADO (BLOQUEADO)' : 'SALVAR_LEAD'}
                   </button>
                 </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Edição de Lead (com Trava de Duplicidade) */}
      <AnimatePresence>
         {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="crm-card lead-dialog w-full max-w-3xl p-4 sm:p-8 relative"
            >
              <div className="absolute top-0 right-0 p-4">
                 <button onClick={() => setIsEditModalOpen(false)} className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer">
                    <X className="w-4 h-4" />
                 </button>
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-black text-black uppercase italic flex items-center gap-2 font-['Space_Grotesk']">
                   <Plus className="w-6 h-6 text-[#ff6b00]" /> ANOTAÇÕES_&_DADOS
                </h2>
                <div className="h-2 w-20 bg-[#ff6b00] mt-2 border-2 border-black"></div>
              </div>

              <form onSubmit={handleUpdateLead} className="space-y-6 md:space-y-0 md:grid md:grid-cols-2 md:gap-6">
                 {/* Coluna da Esquerda */}
                 <div className="space-y-6">
                   <div>
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">NOME_COMPLETO (OPCIONAL)</label>
                     <input 
                       className="w-full px-4 py-3 bg-white text-black border-4 border-black text-sm font-black uppercase italic focus:ring-0 focus:outline-none" 
                       value={editFormData.nome} 
                       onChange={(e) => setEditFormData({...editFormData, nome: e.target.value})} 
                     />
                   </div>

                   <div>
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 flex items-center justify-between">
                       <span>WHATSAPP_CONTATO *</span>
                       {isDuplicatePhone(editFormData.telefone, editingLead?.id) && (
                         <span className="text-red-600 font-bold text-[9px] flex items-center gap-1 animate-pulse">
                           <AlertTriangle className="w-3 h-3" /> DUPLICADO!
                         </span>
                       )}
                     </label>
                     <input 
                       required 
                       className={`w-full px-4 py-3 bg-white text-black border-4 text-sm font-black uppercase italic focus:ring-0 focus:outline-none ${
                         isDuplicatePhone(editFormData.telefone, editingLead?.id) ? 'border-red-600 bg-red-50 text-red-900' : 'border-black'
                       }`}
                       value={editFormData.telefone} 
                       onChange={(e) => setEditFormData({...editFormData, telefone: e.target.value})} 
                     />
                   </div>

                   <div>
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">Status</label>
                     <select 
                       required
                       className="w-full px-4 py-3 bg-white text-black border-4 border-black text-sm font-black uppercase italic focus:ring-0 focus:outline-none cursor-pointer" 
                       value={statusDoLead(editFormData.status)}
                       onChange={(e) => setEditFormData({...editFormData, status: e.target.value})}
                     >
                       <option value="em_atendimento">Em Atendimento</option>
                       <option value="nao_responde">Não Responde</option>
                       <option value="sem_interesse">Sem Interesse</option>
                       <option value="aula_marcada">Aula Marcada</option>
                       <option value="finalizado">Encerrado</option>
                       {editFormData.status === 'matriculado' && <option value="matriculado">Matriculado</option>}
                     </select>
                   </div>

                   <div>
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1.5 block">Origem do lead</label>
                     <div className="grid grid-cols-3 gap-2">
                       {[
                         { id: 'trafego_pago', label: 'Tráfego Pago' },
                         { id: 'instagram', label: 'Instagram' },
                         { id: 'google', label: 'Google' },
                         { id: 'indicacao', label: 'Indicação' },
                         { id: 'outros', label: 'Outros' }
                       ].map((opt) => {
                         const isSelected = editFormData.origem === opt.id;
                         return (
                           <button
                             key={opt.id}
                             type="button"
                             onClick={() => setEditFormData({...editFormData, origem: opt.id})}
                             className={`p-2 border-2 text-[8px] font-black uppercase text-center transition-all cursor-pointer ${
                               isSelected
                                 ? 'bg-[#ff6b00] text-white border-black shadow-[2px_2px_0_#000] translate-x-[-1px] translate-y-[-1px]'
                                 : 'bg-white text-black border-black shadow-[2px_2px_0_#000] hover:bg-black/5'
                             }`}
                           >
                             {opt.label}
                           </button>
                         );
                       })}
                     </div>
                   </div>
                 </div>

                 {/* Coluna da Direita */}
                 <div className="space-y-6 flex flex-col justify-between">
                   <div>
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1.5 block">CURSO_DE_INTERESSE</label>
                     <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto custom-scrollbar border-4 border-black p-2 bg-white">
                       {cursos
                         .filter(c => !c.nome.includes('Black') && !c.nome.includes('Laranja') && !c.nome.includes('White'))
                         .map(c => {
                           const isSelected = editFormData.interesse_curso_id === String(c.id) || editFormData.interesse_curso_id === c.id;
                           return (
                             <button
                               key={c.id}
                               type="button"
                               onClick={() => setEditFormData({...editFormData, interesse_curso_id: String(c.id)})}
                               className={`p-2 border-2 text-[8px] font-black uppercase text-center transition-all cursor-pointer ${
                                 isSelected
                                   ? 'bg-[#ff6b00] text-white border-black shadow-[2px_2px_0_#000] translate-x-[-1px] translate-y-[-1px]'
                                   : 'bg-[#fff8f6] text-black border-black shadow-[2px_2px_0_#000] hover:bg-black/5'
                               }`}
                             >
                               {c.nome}
                             </button>
                           );
                         })}
                     </div>
                   </div>

                   <div className="flex-1 flex flex-col mt-2">
                     <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">ANOTAÇÕES_GERAIS</label>
                     <textarea 
                       rows={4}
                       className="w-full flex-1 px-4 py-3 bg-white text-black border-4 border-black text-sm font-black uppercase italic focus:ring-0 focus:outline-none resize-none min-h-[100px]" 
                       value={editFormData.observacoes} 
                       onChange={(e) => setEditFormData({...editFormData, observacoes: e.target.value})} 
                     />
                   </div>
                 </div>

                 {/* Botão de Envio (Bloqueado se duplicado) */}
                 <div className="md:col-span-2 pt-4">
                   <button 
                     type="submit" 
                     disabled={isDuplicatePhone(editFormData.telefone, editingLead?.id)}
                     className="w-full bg-[#ff6b00] text-white py-4 border-4 border-black font-black uppercase shadow-[6px_6px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                     {isDuplicatePhone(editFormData.telefone, editingLead?.id) ? '⛔ TELEFONE DUPLICADO (BLOQUEADO)' : 'SALVAR_ALTERAÇÕES'}
                   </button>
                 </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Aula Experimental (Calendário) */}
      <AnimatePresence>
        {isExpModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#f8ddd2] border-8 border-black w-full max-w-[95vw] h-[95vh] relative overflow-hidden flex flex-col shadow-[12px_12px_0_#000] font-['Space_Mono']"
            >
              <header className="p-6 border-b-8 border-black flex items-center justify-between bg-[#feccba] shrink-0">
                <div className="flex items-center gap-3">
                  <div className="bg-[#ff6b00] p-3 border-4 border-black text-white shadow-[4px_4px_0_#000]"><Calendar className="w-6 h-6" /></div>
                  <div>
                    <h2 className="text-xl font-black text-black uppercase italic tracking-tighter font-['Space_Grotesk']">Marcar aula experimental</h2>
                    <p className="text-[10px] font-black text-[#7a5446] uppercase tracking-widest">LEAD: {selectedLead?.nome}</p>
                  </div>
                </div>
                <button onClick={() => setIsExpModalOpen(false)} className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none cursor-pointer"><X className="w-6 h-6" /></button>
              </header>

              <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
                <div className="w-full lg:w-[380px] border-r-8 border-black p-8 overflow-y-auto space-y-8 bg-[#f8ddd2]">
                   <div className="space-y-6">
                     <div>
                       <label className="text-[10px] font-black text-black uppercase tracking-widest mb-2 block">SELECIONE_O_PROFESSOR</label>
                       <select 
                         required 
                         className="w-full px-4 py-3 bg-white text-black border-4 border-black text-sm font-black uppercase italic focus:ring-0 outline-none cursor-pointer font-['Space_Mono']" 
                         value={expData.professor_id} 
                         onChange={(e) => setExpData({...expData, professor_id: e.target.value})}
                       >
                         <option value="">BUSCAR_PROFESSOR...</option>
                         {professores.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                       </select>
                     </div>
                     
                     <AnimatePresence>
                       {expData.horario && (
                         <motion.div 
                           initial={{ opacity: 0, x: -20 }}
                           animate={{ opacity: 1, x: 0 }}
                           className="bg-[#ff6b00] border-4 border-black p-6 shadow-[6px_6px_0_#000] text-white"
                         >
                           <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-80">HORÁRIO_SELECIONADO</p>
                           <p className="text-lg font-black uppercase italic font-['Space_Grotesk']">{expData.data} @ {expData.horario.substring(0, 5)}</p>
                         </motion.div>
                       )}
                     </AnimatePresence>

                     <div className="p-4 bg-black/5 border-4 border-dashed border-black/20 rounded-none">
                        <p className="text-[9px] font-black text-[#7a5446] uppercase leading-relaxed">
                          DICA: CLIQUE EM UM ESPAÇO VAZIO NO CALENDÁRIO À DIREITA PARA DEFINIR O HORÁRIO DA AULA.
                        </p>
                     </div>
                   </div>
                </div>
                <div className="flex-1 p-4 bg-[#1a0f0a]/5 flex flex-col overflow-hidden">
                   <div className="bg-white border-4 border-black h-full shadow-[8px_8px_0_#000] overflow-hidden">
                     <WeeklyCalendar 
                       mode="select" 
                       selectedSlot={{ data: expData.data, horario: expData.horario }}
                       onSelectSlot={(data, horario, sala_id) => setExpData({...expData, data, horario, sala_id})} 
                     />
                   </div>
                </div>
              </div>
              
              <footer className="p-6 border-t-8 border-black bg-[#feccba] flex items-center justify-end gap-6 shrink-0">
                <button onClick={() => setIsExpModalOpen(false)} className="text-xs font-black uppercase text-black hover:underline tracking-widest cursor-pointer">CANCELAR_OPERAÇÃO</button>
                <button 
                  disabled={!expData.horario || !expData.professor_id}
                  onClick={handleScheduleExp}
                  className="bg-[#ff6b00] text-white px-10 py-4 border-4 border-black font-black uppercase text-xs shadow-[6px_6px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-5 h-5" /> CONFIRMAR_AGENDAMENTO
                </button>
              </footer>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {leadMatricula && (
        <AlunoModal
          key={leadMatricula.id}
          isOpen
          dadosIniciais={{ nome: leadMatricula.nome, telefone: leadMatricula.telefone, curso_id: leadMatricula.interesse_curso_id }}
          onClose={() => setLeadMatricula(null)}
          onSuccess={fetchLeads}
        />
      )}
    </div>
  );
}
