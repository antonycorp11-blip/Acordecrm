import React, { useState, useEffect } from 'react';
import { X, User, Phone, MapPin, Mail, CreditCard, Music, Clock, Save, Zap, Users, AlertTriangle, ChevronLeft, ChevronRight, Search, Cake, Package } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AlunoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const HOURS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00'];

export function AlunoModal({ isOpen, onClose, onSuccess }: AlunoModalProps) {
  const [loading, setLoading] = useState(false);
  const [cursos, setCursos] = useState<any[]>([]);
  const [professores, setProfessores] = useState<any[]>([]);
  const [pacotes, setPacotes] = useState<any[]>([]);
  const [aulas, setAulas] = useState<any[]>([]);
  const [semanaOffset, setSemanaOffset] = useState(0);
  const [agendaLoading, setAgendaLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    cpf: '',
    data_nascimento: '',
    responsavel_nome: '',
    responsavel_telefone: '',
    responsavel_cpf: '',
    endereco: '',
    status: 'ativo',
    curso_id: '',
    professor_id: '',
    dia_semana: '',
    horario: '',
    sala_id: undefined as number | undefined,
    pacote_id: '',
    valor_parcela: '' as string | number,
    valor_com_desconto: '' as string | number,
    data_primeira_parcela: new Date().toLocaleDateString('en-CA'),
    dia_vencimento: '10' as string | number,
    total_parcelas: '6' as string | number,
    forma_pagamento: 'mensal' as 'mensal' | 'cartao_credito' | 'pix' | 'dinheiro',
    parcelas_cartao: '12' as string | number,
    vigencia_meses: '12' as string | number,
    tipo_contrato: 'padrao' as 'padrao' | 'avulso',
    total_aulas: '4' as string | number,
    intervalo_dias: '7' as string | number,
    duracao_aula_minutos: '50' as string | number,
    observacoes_contrato: '',
    is_emusys_legacy: false,
    emusys_original_aulas: 48,
    emusys_aulas_feitas: 0,
    emusys_original_parcelas: 12,
    emusys_parcelas_pagas: 0,
    emusys_data_ultima_aula: '',
    emusys_mes_inicio_parcela: 'atual' as 'atual' | 'proximo'
  });

  const calculateAge = (dateString: string) => {
    if (!dateString) return 0;
    const today = new Date();
    const birthDate = new Date(dateString + 'T12:00:00');
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const isMinor = calculateAge(formData.data_nascimento) < 18 && formData.data_nascimento !== '';

  const currentBaseDate = new Date();
  currentBaseDate.setDate(currentBaseDate.getDate() + semanaOffset);
  
  const getDisplayDate = (offset: number) => {
    const d = new Date(currentBaseDate);
    d.setDate(d.getDate() + offset);
    return d;
  };

  const mesAno = currentBaseDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase();

  useEffect(() => {
    if (isOpen) {
      const token = localStorage.getItem('acorde_token');
      const headers = { 'Authorization': `Bearer ${token}` };
      
      fetch('/api/cursos', { headers })
        .then(res => res.ok ? res.json() : [])
        .then(data => setCursos(Array.isArray(data) ? data : []));
        
      fetch('/api/professores', { headers })
        .then(res => res.ok ? res.json() : [])
        .then(data => setProfessores(Array.isArray(data) ? data : []));
        
      fetch('/api/pacotes', { headers })
        .then(res => res.ok ? res.json() : [])
        .then(data => setPacotes(Array.isArray(data) ? data : []));
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const token = localStorage.getItem('acorde_token');
      const headers = { Authorization: `Bearer ${token}` };
      setAgendaLoading(true);
      const start = getDisplayDate(0).toLocaleDateString('en-CA');
      
      fetch(`/api/agenda?date=${start}`, { headers })
        .then(r => r.ok ? r.json() : [])
        .then(data => setAulas(Array.isArray(data) ? data : []))
        .finally(() => setAgendaLoading(false));
    }
  }, [isOpen, semanaOffset]);

  useEffect(() => {
    if (formData.pacote_id) {
      const selectedPacote = pacotes.find(p => String(p.id) === String(formData.pacote_id));
      if (selectedPacote) {
        const name = selectedPacote.nome.toLowerCase();
        const isLegacy = name.includes('legado') || name.includes('emusys');
        const valorCheio = Number(selectedPacote.valor_mensal || 0);
        const descAuto = Number(selectedPacote.desconto_automatico || 0);
        const valorComDesc = descAuto > 0 ? Math.max(0, valorCheio - descAuto) : valorCheio;

        // Prazo sugerido (à vista): planos de até 26 aulas = 6 meses; maiores = 12 meses (pode ser editado)
        const mesesPlano = Number(selectedPacote.total_aulas) > 0 && Number(selectedPacote.total_aulas) <= 26 ? 6 : 12;
        setFormData(prev => prev.forma_pagamento !== 'mensal' ? { ...prev, is_emusys_legacy: isLegacy, vigencia_meses: prev.tipo_contrato === 'avulso' ? prev.vigencia_meses : mesesPlano } : ({ 
          ...prev, 
          is_emusys_legacy: isLegacy,
          vigencia_meses: prev.tipo_contrato === 'avulso' ? prev.vigencia_meses : mesesPlano,
          valor_parcela: valorCheio,
          valor_com_desconto: (prev.valor_com_desconto !== '' && prev.valor_com_desconto != null && Number(prev.valor_com_desconto) > 100) 
            ? prev.valor_com_desconto 
            : (descAuto > 0 ? valorComDesc : valorCheio),
          total_parcelas: selectedPacote.total_parcelas || prev.total_parcelas || 6
        }));
      }
    }
  }, [formData.pacote_id, pacotes]);

  const getAulaForProfHour = (profId: number, hour: string) => {
    return aulas.filter(a => {
      const h = (a.horario || '').substring(0, 5);
      return a.professor_id === profId && h === hour;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isAdult = !isMinor;
    const missingCpfAdult = isAdult && !formData.cpf;
    const missingResponsavel = isMinor && !formData.responsavel_cpf;

    if (!formData.curso_id || !formData.professor_id || !formData.horario || !formData.pacote_id || missingCpfAdult || missingResponsavel) {
      alert(`Por favor, preencha todos os campos obrigatórios (Curso, Professor, Horário, Plano${isAdult ? ', CPF do Aluno' : ', CPF do Responsável'})`);
      return;
    }
    if (formData.tipo_contrato === 'avulso') {
      if (!(Number(formData.total_aulas) >= 1)) { alert('Informe a quantidade de aulas do contrato avulso.'); return; }
      if (!(Number(formData.valor_parcela) > 0)) { alert('Informe o valor do contrato avulso.'); return; }
    }
    if (formData.forma_pagamento !== 'mensal' && !(Number(formData.valor_parcela) > 0)) {
      alert('Informe o valor total do pagamento à vista.');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('acorde_token');
      const response = await fetch('/api/alunos', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onSuccess();
        onClose();
      } else {
        const errorData = await response.json().catch(() => ({}));
        let errorMessage = 'Erro ao cadastrar aluno';
        if (errorData.details || errorData.error) {
            errorMessage += `\nDetalhes: ${errorData.details || errorData.error}`;
        }
        alert(errorMessage);
      }
    } catch (error) {
      console.error(error);
      alert('Erro de conexão');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="crm-ap fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 bg-black/90 backdrop-blur-md overflow-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap');
        .retro-font { font-family: 'Space Mono', monospace; }
        .shadow-hard { box-shadow: 4px 4px 0px 0px rgba(0, 0, 0, 1); }
        .shadow-hard-white { box-shadow: 4px 4px 0px 0px rgba(255, 255, 255, 0.2); }
        .pixel-border { border: 4px solid white; }
        .sticker-card { border: 2px solid black; box-shadow: 4px 4px 0px 0px rgba(0,0,0,1); }
      `}</style>

      <motion.main 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-[98vw] max-w-[1800px] h-[95vh] bg-[#fff8f6] border-8 border-black rounded-none flex flex-col shadow-[12px_12px_0_#000] relative z-10 retro-font text-black md:max-w-[1440px] md:rounded-[22px] md:overflow-hidden md:!shadow-[0_30px_80px_-20px_rgb(0_0_0/45%)]"
      >
        {/* Header Section */}
        <div className="flex justify-between items-center p-6 border-b-8 border-black shrink-0 bg-[#feccba] md:!bg-[var(--crm-surface)]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#ff6b00] border-4 border-black flex items-center justify-center text-xl shadow-[4px_4px_0_#000]">
              👤
            </div>
            <div>
              <h1 className="text-2xl font-black uppercase italic italic tracking-tighter text-black"><span className="md:hidden">Matrícula_de_Membro</span><span className="hidden md:inline">Nova matrícula</span></h1>
              <p className="text-[#8e7164] text-[10px] font-black uppercase tracking-widest"><span className="md:hidden">&gt;&gt; NOVO_ALUNO_NA_ESCOLA</span><span className="hidden md:inline">Cadastre o aluno, o horário e o plano</span></p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="bg-black text-white p-2 border-4 border-white shadow-[4px_4px_0_#000] hover:bg-red-500 transition-all active:translate-y-1 active:shadow-none"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column */}
            <section className="lg:col-span-4 space-y-4">
              <div className="sticker-card bg-[#FDF9F0] p-4 text-black">
                <h2 className="text-[11px] font-bold uppercase mb-3 border-b border-black pb-1 flex items-center gap-2">
                  <span>📝</span> Dados Pessoais
                </h2>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[8px] font-bold uppercase">Nome Completo</label>
                    <input 
                      required
                      type="text" 
                      className="w-full bg-white border border-black px-2 py-1 text-xs focus:outline-none"
                      value={formData.nome}
                      onChange={(e) => setFormData({...formData, nome: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] font-bold uppercase">Nascimento</label>
                      <input 
                        type="date" 
                        className="w-full bg-white border border-black px-2 py-1 text-xs focus:outline-none"
                        value={formData.data_nascimento}
                        onChange={(e) => setFormData({...formData, data_nascimento: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold uppercase">WhatsApp</label>
                      <input 
                        required
                        type="text" 
                        className="w-full bg-white border border-black px-2 py-1 text-xs focus:outline-none"
                        value={formData.telefone}
                        onChange={(e) => setFormData({...formData, telefone: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <AnimatePresence>
                    {isMinor && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2 overflow-hidden bg-orange-100 p-2 border border-black">
                        <p className="text-[7px] font-bold uppercase text-orange-800">Responsável</p>
                        <input placeholder="NOME" className="w-full bg-white border border-black px-2 py-1 text-[10px]" value={formData.responsavel_nome} onChange={(e) => setFormData({...formData, responsavel_nome: e.target.value})} />
                        <div className="grid grid-cols-2 gap-2">
                          <input placeholder="CPF" className="w-full bg-white border border-black px-2 py-1 text-[10px]" value={formData.responsavel_cpf} onChange={(e) => setFormData({...formData, responsavel_cpf: e.target.value})} />
                          <input placeholder="FONE" className="w-full bg-white border border-black px-2 py-1 text-[10px]" value={formData.responsavel_telefone} onChange={(e) => setFormData({...formData, responsavel_telefone: e.target.value})} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] font-bold uppercase">CPF</label>
                      <input 
                        type="text" 
                        className="w-full bg-white border border-black px-2 py-1 text-xs focus:outline-none"
                        value={formData.cpf}
                        onChange={(e) => setFormData({...formData, cpf: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold uppercase">E-mail</label>
                      <input 
                        type="email" 
                        className="w-full bg-white border border-black px-2 py-1 text-xs focus:outline-none"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold uppercase">Endereço</label>
                    <input 
                      type="text" 
                      className="w-full bg-white border border-black px-2 py-1 text-xs focus:outline-none"
                      value={formData.endereco}
                      onChange={(e) => setFormData({...formData, endereco: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Course Selection */}
              <div className="sticker-card bg-white p-4 text-black">
                <h2 className="text-black text-[11px] font-bold uppercase mb-3 border-b border-black pb-1 flex items-center gap-2">
                  <span>🎸</span> Curso
                </h2>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto pr-1">
                  {cursos.filter(c => !['Black','Laranja','White'].some(x => c.nome.includes(x))).map(curso => (
                    <button
                      key={curso.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, curso_id: curso.id })}
                      className={`font-bold py-1.5 border-2 border-black shadow-hard transition-all text-[10px] ${
                        formData.curso_id === curso.id 
                          ? 'bg-[#FF8A00] text-black translate-x-0.5 translate-y-0.5 shadow-none' 
                          : 'bg-white text-black hover:bg-[#FF8A00]/20'
                      }`}
                    >
                      {curso.nome.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Plan Selection */}
              <div className="sticker-card bg-[#00FF41] p-4 text-black">
                <h2 className="text-[11px] font-bold uppercase mb-3 border-b border-black pb-1 flex items-center gap-2">
                  <span>💰</span> Plano
                </h2>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, tipo_contrato: 'padrao', pacote_id: '', forma_pagamento: 'mensal', total_parcelas: '6', valor_parcela: '', valor_com_desconto: '' })}
                    className={`p-2 border-2 border-black text-[10px] font-black uppercase ${formData.tipo_contrato === 'padrao' ? 'bg-black text-white' : 'bg-white'}`}
                  >
                    Plano padrão
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, tipo_contrato: 'avulso', pacote_id: 'avulso', forma_pagamento: 'mensal', total_parcelas: '1', valor_parcela: '', valor_com_desconto: '', is_emusys_legacy: false })}
                    className={`p-2 border-2 border-black text-[10px] font-black uppercase ${formData.tipo_contrato === 'avulso' ? 'bg-black text-white' : 'bg-white'}`}
                  >
                    Contrato avulso
                  </button>
                </div>
                {formData.tipo_contrato === 'avulso' && (
                  <div className="mb-3 bg-white border-2 border-black p-3 space-y-3">
                    <p className="text-[10px] font-black uppercase">Contrato avulso: você define tudo</p>
                    <div>
                      <label className="block text-[9px] font-bold uppercase mb-1">Quantidade de aulas</label>
                      <div className="flex flex-wrap gap-1 mb-1">
                        {[1, 4, 8, 12, 24, 48].map(n => (
                          <button key={n} type="button" onClick={() => setFormData({ ...formData, total_aulas: n })}
                            className={`px-2 py-1 border-2 border-black text-[10px] font-black ${Number(formData.total_aulas) === n ? 'bg-black text-white' : 'bg-white'}`}>{n}</button>
                        ))}
                      </div>
                      <input type="number" min={1} className="w-full bg-white border-2 border-black px-2 py-2 text-sm" value={formData.total_aulas}
                        onChange={(e) => setFormData({ ...formData, total_aulas: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9px] font-bold uppercase mb-1">Intervalo entre aulas</label>
                        <select className="w-full bg-white border-2 border-black px-2 py-2 text-sm" value={formData.intervalo_dias}
                          onChange={(e) => setFormData({ ...formData, intervalo_dias: e.target.value })}>
                          <option value="7">Semanal</option>
                          <option value="14">Quinzenal</option>
                          <option value="21">A cada 21 dias</option>
                          <option value="28">A cada 28 dias</option>
                          <option value="1">Todo dia</option>
                          <option value="2">A cada 2 dias</option>
                          <option value="3">A cada 3 dias</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase mb-1">Duração da aula (min)</label>
                        <input type="number" min={10} className="w-full bg-white border-2 border-black px-2 py-2 text-sm" value={formData.duracao_aula_minutos}
                          onChange={(e) => setFormData({ ...formData, duracao_aula_minutos: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold uppercase mb-1">Vigência do contrato (meses)</label>
                      <input type="number" min={1} className="w-full bg-white border-2 border-black px-2 py-2 text-sm" value={formData.vigencia_meses}
                        onChange={(e) => setFormData({ ...formData, vigencia_meses: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold uppercase mb-1">Observações do contrato (entram no texto)</label>
                      <textarea rows={3} className="w-full bg-white border-2 border-black px-2 py-2 text-sm" placeholder="Ex.: Aulas combinadas às quintas, 18h. Valor sem desconto de pontualidade."
                        value={formData.observacoes_contrato}
                        onChange={(e) => setFormData({ ...formData, observacoes_contrato: e.target.value })} />
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  {formData.tipo_contrato === 'padrao' && pacotes.filter(p => String(p.nome).trim().toLowerCase() !== 'avulso').map(pacote => (
                    <button
                      key={pacote.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, pacote_id: pacote.id })}
                      className={`w-full p-2 border-2 border-black shadow-hard text-left transition-all ${
                        formData.pacote_id === pacote.id
                          ? 'bg-black text-white translate-x-0.5 translate-y-0.5 shadow-none'
                          : 'bg-white hover:bg-black/5'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold">{pacote.nome.toUpperCase()}</span>
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] font-black">R$ {pacote.valor_mensal}</span>
                            {pacote.valor_pontualidade && (
                                <span className="text-[7px] text-green-700 font-bold">R$ {pacote.valor_pontualidade} (DESC)</span>
                            )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
                {formData.pacote_id && (
                    <div className="mt-4 space-y-2">
                      <div className="bg-white border border-black p-2">
                          <label className="block text-[7px] font-bold uppercase">Forma de Pagamento</label>
                          <select
                              className="w-full bg-transparent border-none text-[10px] font-black outline-none cursor-pointer"
                              value={formData.forma_pagamento}
                              onChange={(e) => {
                                  const forma = e.target.value as typeof formData.forma_pagamento;
                                  if (forma === 'mensal') {
                                      setFormData({ ...formData, forma_pagamento: forma, total_parcelas: formData.tipo_contrato === 'avulso' ? '1' : '6' });
                                  } else {
                                      // À vista: valor total = valor combinado (ex.: 2700); uma única cobrança na escola
                                      setFormData({ ...formData, forma_pagamento: forma, total_parcelas: '1', valor_parcela: '', valor_com_desconto: '' });
                                  }
                              }}
                          >
                              <option value="mensal">Mensalidades (boleto / PIX mensal)</option>
                              <option value="cartao_credito">À vista – Cartão de crédito (parcelado na fatura)</option>
                              <option value="pix">À vista – PIX</option>
                              <option value="dinheiro">À vista – Dinheiro</option>
                          </select>
                      </div>
                      {formData.forma_pagamento !== 'mensal' ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-white border border-black p-2">
                              <label className="block text-[7px] font-bold uppercase">Valor Total (R$)</label>
                              <input
                                  type="number"
                                  className="w-full bg-transparent border-none text-[10px] font-black outline-none"
                                  value={formData.valor_parcela}
                                  onChange={(e) => setFormData({...formData, valor_parcela: e.target.value, valor_com_desconto: e.target.value})}
                                  placeholder="Ex: 2700"
                              />
                          </div>
                          {formData.forma_pagamento === 'cartao_credito' && (
                            <div className="bg-white border border-black p-2">
                                <label className="block text-[7px] font-bold uppercase">Parcelas no Cartão</label>
                                <select
                                    className="w-full bg-transparent border-none text-[10px] font-black outline-none cursor-pointer"
                                    value={formData.parcelas_cartao}
                                    onChange={(e) => setFormData({...formData, parcelas_cartao: e.target.value})}
                                >
                                    {Array.from({ length: 12 }, (_, i) => i + 1).map(n => (
                                        <option key={n} value={n}>{n}x</option>
                                    ))}
                                </select>
                            </div>
                          )}
                        </div>
                        <div className={`bg-white border border-black p-2 ${formData.tipo_contrato === 'avulso' ? 'hidden' : ''}`}>
                            <label className="block text-[7px] font-bold uppercase text-purple-700">Vigência do Contrato (Meses)</label>
                            <input
                                type="number"
                                min={1}
                                className="w-full bg-transparent border-none text-[10px] font-black outline-none"
                                value={formData.vigencia_meses}
                                onChange={(e) => setFormData({...formData, vigencia_meses: e.target.value})}
                            />
                        </div>
                        {formData.forma_pagamento === 'cartao_credito' && Number(formData.valor_parcela) > 0 && (
                          <p className="text-[8px] font-bold uppercase bg-black text-white p-2">
                            Contrato: R$ {Number(formData.valor_parcela).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} à vista no cartão
                            {Number(formData.parcelas_cartao) > 1 && ` em ${formData.parcelas_cartao}x de R$ ${(Number(formData.valor_parcela) / Number(formData.parcelas_cartao)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} na fatura`}
                            {pacotes.find(p => String(p.id) === String(formData.pacote_id))?.total_aulas ? ` · ${pacotes.find(p => String(p.id) === String(formData.pacote_id))?.total_aulas} aulas` : ''}
                            . Gera 1 cobrança (valor total) no financeiro.
                          </p>
                        )}
                      </div>
                      ) : (
                      <>
                      <div className="grid grid-cols-2 gap-2">
                          <div className="bg-white border border-black p-2">
                              <label className="block text-[7px] font-bold uppercase">Valor Cheio (R$)</label>
                              <input 
                                  type="number" 
                                  className="w-full bg-transparent border-none text-[10px] font-black outline-none" 
                                  value={formData.valor_parcela}
                                  onChange={(e) => setFormData({...formData, valor_parcela: e.target.value})}
                              />
                          </div>
                          <div className="bg-white border border-black p-2">
                              <label className="block text-[7px] font-bold uppercase text-green-700">Valor c/ Desconto Pontualidade (R$)</label>
                              <input 
                                  type="number" 
                                  className="w-full bg-transparent border-none text-[10px] font-black outline-none text-green-700" 
                                  value={formData.valor_com_desconto}
                                  onChange={(e) => setFormData({...formData, valor_com_desconto: e.target.value})}
                                  placeholder="Ex: 270 (valor final)"
                              />
                          </div>
                      </div>
                      {formData.tipo_contrato === 'avulso' && (
                      <div className="bg-white border border-black p-2">
                          <label className="block text-[7px] font-bold uppercase text-purple-700">Número de parcelas (mensalidades)</label>
                          <input type="number" min={1} max={60} className="w-full bg-transparent border-none text-[10px] font-black outline-none"
                              value={formData.total_parcelas}
                              onChange={(e) => setFormData({...formData, total_parcelas: e.target.value})} />
                      </div>
                      )}
                      <div className={`bg-white border border-black p-2 ${formData.tipo_contrato === 'avulso' ? 'hidden' : ''}`}>
                          <label className="block text-[7px] font-bold uppercase text-purple-700">Duração do Contrato (Parcelas)</label>
                          <select 
                              className="w-full bg-transparent border-none text-[10px] font-black outline-none cursor-pointer"
                              value={formData.total_parcelas}
                              onChange={(e) => setFormData({...formData, total_parcelas: e.target.value})}
                          >
                              <option value="6">6 Meses (6 Parcelas)</option>
                              <option value="12">12 Meses (12 Parcelas)</option>
                              <option value="1">1 Mês (Avulso / Mensal)</option>
                              <option value="3">3 Meses (Trimestral)</option>
                              <option value="24">24 Meses (24 Parcelas)</option>
                          </select>
                      </div>
                      </>
                      )}
                    </div>
                )}
                <div className="mt-2 bg-white border border-black p-2">
                        <label className="block text-[7px] font-bold uppercase text-blue-700">Primeiro Pagamento</label>
                        <input 
                            type="date" 
                            className="w-full bg-transparent border-none text-[10px] font-black outline-none" 
                            value={formData.data_primeira_parcela}
                            onChange={(e) => {
                                setFormData({...formData, data_primeira_parcela: e.target.value, dia_vencimento: e.target.value.split('-')[2]});
                            }}
                        />
                        <p className="text-[6px] uppercase mt-1">A data selecionada ajustará o vencimento e os próximos pagamentos.</p>
                    </div>
              </div>

              {/* Legacy Migration */}
              {formData.is_emusys_legacy && (
                <div className="sticker-card bg-[#FF8A00] p-4 text-black">
                  <h2 className="text-[11px] font-bold uppercase mb-3 border-b border-black pb-1">💾 Legado</h2>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[7px] font-bold uppercase">Aulas Orig.</label>
                        <select 
                          className="w-full bg-white border border-black px-1 py-1 text-[10px]"
                          value={formData.emusys_original_aulas}
                          onChange={(e) => setFormData({...formData, emusys_original_aulas: Number(e.target.value)})}
                        >
                          <option value={24}>24</option>
                          <option value={48}>48</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[7px] font-bold uppercase">Feitas</label>
                        <input type="number" className="w-full bg-white border border-black px-1 py-1 text-[10px]" value={formData.emusys_aulas_feitas} onChange={(e) => setFormData({...formData, emusys_aulas_feitas: Number(e.target.value)})} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[7px] font-bold uppercase">Parc. Orig.</label>
                        <select 
                          className="w-full bg-white border border-black px-1 py-1 text-[10px]"
                          value={formData.emusys_original_parcelas}
                          onChange={(e) => setFormData({...formData, emusys_original_parcelas: Number(e.target.value)})}
                        >
                          <option value={6}>6</option>
                          <option value={12}>12</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[7px] font-bold uppercase">Pagas</label>
                        <input type="number" className="w-full bg-white border border-black px-1 py-1 text-[10px]" value={formData.emusys_parcelas_pagas} onChange={(e) => setFormData({...formData, emusys_parcelas_pagas: Number(e.target.value)})} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[7px] font-bold uppercase block">Valor Parcela (R$)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          className="w-full bg-white border border-black px-1 py-1 text-[10px]" 
                          value={formData.valor_parcela} 
                          onChange={(e) => setFormData({...formData, valor_parcela: e.target.value})} 
                        />
                      </div>
                      <div>
                        <label className="text-[7px] font-bold uppercase block">Data Última Aula</label>
                        <input 
                          type="date" 
                          className="w-full bg-white border border-black px-1 py-1 text-[10px]" 
                          value={formData.emusys_data_ultima_aula} 
                          onChange={(e) => setFormData({...formData, emusys_data_ultima_aula: e.target.value})} 
                        />
                      </div>
                    </div>
                    <div className="mt-2">
                      <label className="text-[7px] font-bold uppercase block text-center">Início das Parcelas</label>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => setFormData({...formData, emusys_mes_inicio_parcela: 'atual'})}
                          className={`flex-1 py-1 text-[8px] font-bold uppercase border-2 border-black transition-all ${formData.emusys_mes_inicio_parcela === 'atual' ? 'bg-[#ff6b00] text-white shadow-[2px_2px_0_#000]' : 'bg-white text-black hover:bg-gray-100'}`}
                        >
                          Mês Atual
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({...formData, emusys_mes_inicio_parcela: 'proximo'})}
                          className={`flex-1 py-1 text-[8px] font-bold uppercase border-2 border-black transition-all ${formData.emusys_mes_inicio_parcela === 'proximo' ? 'bg-[#ff6b00] text-white shadow-[2px_2px_0_#000]' : 'bg-white text-black hover:bg-gray-100'}`}
                        >
                          Próximo Mês
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Right Column - Agenda */}
            <section className="lg:col-span-8 flex flex-col h-full">
              <div className="sticker-card bg-white p-4 h-full text-black flex flex-col overflow-hidden">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-bold uppercase text-[14px]">Agenda de Aulas</h2>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1"><span className="w-2 h-2 bg-white border border-black"></span> <span className="text-[7px] font-bold">LIVRE</span></div>
                    <div className="flex items-center gap-1"><span className="w-2 h-2 bg-[#FF8A00] border border-black"></span> <span className="text-[7px] font-bold">OCUP.</span></div>
                    <div className="flex items-center gap-1"><span className="w-2 h-2 bg-[#00FF41] border border-black"></span> <span className="text-[7px] font-bold">SEL.</span></div>
                  </div>
                </div>

                {/* Calendar Controls */}
                <div className="flex flex-col gap-2 mb-2 bg-gray-100 border border-black p-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setSemanaOffset(o => o - 1)} className="border-2 border-black px-2 py-0.5 hover:bg-black hover:text-white text-[12px] font-black">&lt;</button>
                      <div className="font-black uppercase text-[12px] px-4 min-w-[280px] text-center border-x border-black bg-white py-0.5">
                        {getDisplayDate(0).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()}
                      </div>
                      <button onClick={() => setSemanaOffset(o => o + 1)} className="border-2 border-black px-2 py-0.5 hover:bg-black hover:text-white text-[12px] font-black">&gt;</button>
                    </div>
                    <button onClick={() => setSemanaOffset(0)} className="bg-[#FF8A00] text-black font-black text-[10px] px-4 py-1 border-2 border-black shadow-hard hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all">HOJE</button>
                  </div>
                  {formData.dia_semana && formData.horario && (
                    <div className="bg-white border-2 border-dashed border-[#00FF41] p-1 text-center">
                      <span className="text-[10px] font-black uppercase text-black">A primeira aula começará dia: <span className="text-[#00FF41] bg-black px-1">{new Date(formData.dia_semana + 'T12:00:00').toLocaleDateString('pt-BR')}</span></span>
                    </div>
                  )}
                </div>

                {/* Seletor Rápido de Dia da Semana */}
                <div className="grid grid-cols-6 gap-1.5 mb-2.5">
                  {['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'].map(d => {
                    const diasMap: { [key: string]: number } = { 'domingo': 0, 'segunda': 1, 'terca': 2, 'quarta': 3, 'quinta': 4, 'sexta': 5, 'sabado': 6 };
                    const targetDay = diasMap[d];
                    const today = new Date();
                    const currentDay = today.getDay();
                    let diff = targetDay - currentDay;
                    if (diff < 0) diff += 7;
                    
                    const isSelected = getDisplayDate(0).getDay() === targetDay;
                    
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSemanaOffset(diff)}
                        className={`py-1.5 border-2 border-black font-black text-[8px] sm:text-[9px] uppercase transition-all shadow-[2px_2px_0_#000] active:translate-y-0.5 active:shadow-none ${
                          isSelected ? 'bg-black text-white shadow-none translate-y-0.5' : 'bg-white text-black hover:bg-gray-100'
                        }`}
                      >
                        {d === 'terca' ? 'TER' : d.substring(0, 3).toUpperCase()}
                      </button>
                    );
                  })}
                </div>

                {/* Schedule Table */}
                <div className="flex-1 overflow-auto border border-black relative bg-gray-50">
                  {agendaLoading && (
                    <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-50 flex items-center justify-center">
                      <span className="font-bold text-[8px] animate-pulse uppercase tracking-widest">Sincronizando...</span>
                    </div>
                  )}
                  <table className="w-full text-[9px] border-collapse">
                    <thead className="sticky top-0 z-40 bg-gray-200 border-b border-black">
                      <tr>
                        <th className="p-2 border-r border-black text-left sticky left-0 bg-gray-200 min-w-[100px]">PROFESSOR</th>
                        {HOURS.map(h => (
                          <th key={h} className="p-1 border-r border-black min-w-[60px] text-center">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {professores.length > 0 ? professores.map((prof) => (
                        <tr key={prof.id} className="border-b border-gray-200">
                          <td className="p-2 font-bold border-r border-black sticky left-0 bg-white z-10 flex items-center gap-1">
                             <div className="w-2 h-2 border border-black shadow-sm shrink-0" style={{ background: prof.cor_agenda || '#FF8A00' }}></div>
                             <span className="truncate text-[8px]">{prof.nome.toUpperCase()}</span>
                          </td>
                          {HOURS.map(h => {
                            const aulasNoHorario = getAulaForProfHour(prof.id, h);
                            const isOccupied = aulasNoHorario.length > 0;
                            const isSelected = formData.professor_id === prof.id && formData.horario === `${h}:00` && formData.dia_semana === getDisplayDate(0).toLocaleDateString('en-CA');
                            
                            return (
                              <td 
                                key={h} 
                                onClick={() => {
                                  if (!isOccupied) {
                                    setFormData({
                                      ...formData,
                                      professor_id: prof.id,
                                      horario: `${h}:00`,
                                      dia_semana: getDisplayDate(0).toLocaleDateString('en-CA')
                                    });
                                  }
                                }}
                                className={`p-1 border-r border-gray-100 transition-all cursor-pointer h-10 ${
                                  isOccupied ? 'bg-[#FF8A00] cursor-not-allowed opacity-40' : 
                                  isSelected ? 'bg-[#00FF41] border-2 border-black' : 
                                  'hover:bg-[#00FF41]/20'
                                }`}
                              >
                                {isOccupied && <div className="text-[7px] font-black text-white leading-tight truncate">{aulasNoHorario[0].aluno_nome?.split(' ')[0]}</div>}
                              </td>
                            );
                          })}
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={HOURS.length + 1} className="py-10 text-center opacity-30 text-[10px] font-bold uppercase tracking-widest">Nenhum professor cadastrado</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Summary Banner */}
                {formData.horario && (
                  <div className="mt-3 p-2 bg-[#00FF41] text-black border-2 border-black font-bold text-center uppercase tracking-widest shadow-hard flex items-center justify-between text-[8px]">
                    <span>SELECIONADO: {getDisplayDate(0).toLocaleDateString('pt-BR')} ÀS {formData.horario.substring(0, 5)}</span>
                    <div className="flex items-center gap-2">
                      <span className="opacity-60">PROF:</span>
                      <span className="text-[9px]">{professores.find(p => p.id === formData.professor_id)?.nome.split(' ')[0].toUpperCase()}</span>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* Footer Actions */}
        <footer className="p-6 border-t-8 border-black flex justify-end items-center gap-6 bg-[#feccba] shrink-0 md:!bg-[var(--crm-surface)]">
          <button 
            onClick={onClose}
            className="text-xs font-black uppercase text-black hover:underline tracking-widest"
          >
            <span className="md:hidden">CANCELAR_OPERAÇÃO</span><span className="hidden md:inline">Cancelar</span>
          </button>
          <button 
            disabled={loading || !formData.horario || !formData.pacote_id}
            onClick={handleSubmit}
            className="px-10 py-4 bg-[#ff6b00] text-white font-black uppercase border-4 border-black shadow-[6px_6px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center gap-2 disabled:opacity-50 text-xs"
          >
            {loading ? 'SINCRONIZANDO...' : <><span>💾</span> <span className="md:hidden">EFETUAR_MATRÍCULA</span><span className="hidden md:inline">Salvar matrícula</span></>}
          </button>
        </footer>
      </motion.main>
    </div>

  );
}
