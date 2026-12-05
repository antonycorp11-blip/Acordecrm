import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Download, 
  Printer, 
  Settings, 
  ChevronRight, 
  CheckCircle2, 
  Package,
  DollarSign,
  Clock,
  Calendar,
  Save,
  Trash2,
  Edit3,
  Music,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const CLAUSULAS_PADRAO = [
  "O CONTRATANTE compromete-se a efetuar o pagamento das mensalidades até o dia 10 de cada mês.",
  "Em caso de falta do aluno, não haverá reposição da aula, salvo em casos de doença comprovada por atestado médico.",
  "O cancelamento do contrato deve ser solicitado com 30 dias de antecedência.",
  "A escola reserva-se o direito de substituir o professor em caso de necessidade extrema.",
  "O material didático não está incluso no valor da mensalidade e deve ser adquirido separadamente."
];

import '../styles/crm-pages.css';
import './Contratos.css';

export default function Contratos() {
  const [activeTab, setActiveTab] = useState<'planos' | 'gerar'>('planos');
  const [pacotes, setPacotes] = useState<any[]>([]);
  const [cursos, setCursos] = useState<any[]>([]);
  const [alunos, setAlunos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Novo Pacote Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPacote, setNewPacote] = useState({
    nome: '',
    curso_ids: [] as number[],
    aulas_por_semana: 1,
    duracao_aula_minutos: 45,
    valor_mensal: 0,
    desconto_automatico: 0,
    total_aulas: 12
  });

  // Gerar Contrato State
  const [selectedAluno, setSelectedAluno] = useState<any>(null);
  const [clauses, setClauses] = useState(CLAUSULAS_PADRAO);
  const [editingClause, setEditingClause] = useState<number | null>(null);

  const fetchData = async () => {
    const token = localStorage.getItem('acorde_token');
    const headers = { Authorization: `Bearer ${token}` };
    
    try {
      const [pRes, cRes, aRes] = await Promise.all([
        fetch('/api/pacotes', { headers }).then(r => r.ok ? r.json() : []),
        fetch('/api/cursos', { headers }).then(r => r.ok ? r.json() : []),
        fetch('/api/alunos', { headers }).then(r => r.ok ? r.json() : [])
      ]);
      setPacotes(Array.isArray(pRes) ? pRes : []);
      setCursos(Array.isArray(cRes) ? cRes : []);
      setAlunos(Array.isArray(aRes) ? aRes : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreatePacote = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('acorde_token');
    const res = await fetch('/api/pacotes', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        ...newPacote,
        curso_ids: newPacote.curso_ids.join(',')
      }),
    });
    if (res.ok) {
      setIsModalOpen(false);
      fetchData();
      setNewPacote({ 
        nome: '', 
        curso_ids: [], 
        aulas_por_semana: 1, 
        duracao_aula_minutos: 45, 
        valor_mensal: 0, 
        desconto_automatico: 0,
        total_aulas: 12
      });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="crm-page contratos-page">
      <header className="crm-page-header">
        <h1 className="crm-page-title">Contratos e planos</h1>
        <div className="crm-actions" aria-label="Seções de contratos">
          <button className="crm-filter" aria-pressed={activeTab === 'planos'} onClick={() => setActiveTab('planos')}>
            <Package size={18} /> Planos
          </button>
          <button className="crm-filter" aria-pressed={activeTab === 'gerar'} onClick={() => setActiveTab('gerar')}>
            <FileText size={18} /> Gerar contrato
          </button>
        </div>
      </header>

      <div className="crm-page-body">
        {activeTab === 'planos' ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="crm-section-title">Pacotes de aulas</h2>
              </div>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="crm-button crm-button-primary"
              >
                <Plus className="w-4 h-4" /> Novo plano
              </button>
            </div>

            <div className="contratos-cards">
              {pacotes.map(pacote => (
                <div key={pacote.id} className="crm-card contrato-card">
                  <div className="flex justify-between items-start mb-6">
                    <div className="crm-badge">
                      <Package className="w-6 h-6" />
                    </div>
                    <span className="crm-badge contrato-preco">
                      R$ {pacote.valor_mensal} / mês
                    </span>
                  </div>
                  <h3 className="crm-section-title mb-2">{pacote.nome}</h3>
                  <div className="flex flex-wrap gap-1 mb-6">
                    {(pacote.curso_ids || '').split(',').map((id: string) => {
                      const curso = cursos.find(c => String(c.id) === id);
                      return curso ? (
                        <span key={id} className="crm-badge">
                          {curso.nome}
                        </span>
                      ) : null;
                    })}
                  </div>
                  
                  <div className="contrato-detalhes">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 crm-accent" />
                      <span className="text-sm font-bold">{pacote.total_aulas} aulas no total</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 crm-accent" />
                      <span className="text-sm font-bold">{pacote.aulas_por_semana} aula(s) por semana</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 crm-accent" />
                      <span className="text-sm font-bold">{pacote.duracao_aula_minutos} minutos por aula</span>
                    </div>
                    {pacote.desconto_automatico > 0 && (
                      <div className="flex items-center gap-3 crm-accent">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-sm font-bold">Desconto de R$ {pacote.desconto_automatico}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="contrato-editor">
            {/* Seletor de Aluno e Configuração */}
            {/* Seletor de Aluno e Configuração */}
            <div className="space-y-4 min-w-0">
              <div className="crm-card contrato-card">
                <h3 className="crm-section-title mb-4 flex items-center gap-2">
                   <CheckCircle2 className="w-4 h-4 crm-accent" /> 1. Selecione o aluno
                </h3>
                <select 
                  className="crm-field w-full" aria-label="Aluno do contrato"
                  onChange={(e) => setSelectedAluno(alunos.find(a => a.id === Number(e.target.value)))}
                >
                  <option value="">Escolha um aluno</option>
                  {alunos.map(aluno => <option key={aluno.id} value={aluno.id}>{aluno.nome}</option>)}
                </select>
              </div>

              <div className="crm-card contrato-card">
                <div className="flex items-center justify-between mb-4">
                   <h3 className="crm-section-title flex items-center gap-2">
                      <Settings className="w-4 h-4 crm-accent" /> 2. Cláusulas do contrato
                   </h3>
                   <button 
                     onClick={() => setClauses([...clauses, 'NOVA CLÁUSULA PERSONALIZADA...'])} 
                     className="crm-button"
                   >
                     Adicionar cláusula
                   </button>
                </div>
                <div className="space-y-3">
                  {clauses.map((clause, index) => (
                    <div key={index} className="contrato-clausula">
                      {editingClause === index ? (
                        <textarea 
                          autoFocus
                          className="crm-field w-full p-2 text-sm min-h-[80px]"
                          value={clause}
                          onChange={(e) => {
                            const newClauses = [...clauses];
                            newClauses[index] = e.target.value;
                            setClauses(newClauses);
                          }}
                          onBlur={() => setEditingClause(null)}
                        />
                      ) : (
                        <div className="flex items-start gap-3">
                          <span className="bg-black text-white w-5 h-5 border-2 border-white flex items-center justify-center text-[9px] font-black shrink-0 shadow-[2px_2px_0_#000]">{index + 1}</span>
                          <p className="text-sm leading-relaxed flex-1 min-w-0 break-words">{clause}</p>
                          <div className="flex flex-col gap-1">
                            <button onClick={() => setEditingClause(index)} className="crm-button" aria-label="Editar cláusula"><Edit3 className="w-3 h-3" /></button>
                            <button onClick={() => setClauses(clauses.filter((_, i) => i !== index))} className="crm-button crm-danger" aria-label="Remover cláusula"><Trash2 className="w-3 h-3" /></button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button 
                onClick={handlePrint}
                disabled={!selectedAluno}
                className="crm-button crm-button-primary w-full disabled:opacity-50"
              >
                <Printer className="w-5 h-5" /> Visualizar e imprimir PDF
              </button>
            </div>

            {/* Preview do Contrato */}
            <div className="bg-white text-slate-800 border-2 border-slate-200 rounded-xl p-4 sm:p-8 shadow-inner overflow-auto print:hidden">
               <div id="contract-preview" className="font-serif text-slate-800 space-y-8">
                  <div className="text-center border-b-2 border-slate-900 pb-8">
                    <h1 className="text-2xl font-bold uppercase tracking-widest">Contrato de Prestação de Serviços Musicais</h1>
                    <p className="text-sm font-bold text-slate-500 mt-2">STUDIO ACORDE - CRM & ENSINO MUSICAL</p>
                  </div>

                  <section className="space-y-4">
                    <h4 className="font-bold border-b border-slate-200 pb-1">1. DAS PARTES</h4>
                    <p className="text-sm leading-relaxed">
                      De um lado, <strong>STUDIO ACORDE ESCOLA DE MUSICA LTDA</strong>, pessoa jurídica de direito privado, inscrita no CNPJ/MF sob nº 55.273.720/0001-12, com sede à AV NEWTON RABELLO, nº 26, Pedra 90, Cuiabá - MT. 
                      E de outro lado, o(a) contratante <strong>{selectedAluno?.responsavel_nome || selectedAluno?.nome || '_________________________________'}</strong>
                      {selectedAluno?.responsavel_nome && selectedAluno?.responsavel_nome !== selectedAluno?.nome ? ` (representante legal do aluno(a) ${selectedAluno.nome})` : ''}, 
                      portador(a) do CPF nº <strong>{selectedAluno?.responsavel_cpf || selectedAluno?.cpf || '_________________'}</strong>, residente e domiciliado à <strong>{selectedAluno?.endereco || '_____________________________________'}</strong>, doravante denominado(a) CONTRATANTE.
                    </p>
                  </section>

                  <section className="space-y-4">
                    <h4 className="font-bold border-b border-slate-200 pb-1">2. DO OBJETO E VALORES</h4>
                    <p className="text-sm leading-relaxed">
                      O presente contrato tem como objeto a prestação de serviços de ensino musical no curso <strong>{selectedAluno?.matriculas?.[0]?.cursos?.nome || 'Música'}</strong>.
                      O valor da mensalidade acordado é de <strong>R$ {selectedAluno?.matriculas?.[0]?.valor_parcela || (selectedAluno?.matriculas?.[0]?.pacote_id ? pacotes.find(p => p.id === selectedAluno.matriculas[0].pacote_id)?.valor_mensal : '370')}</strong>, com vencimento todo dia <strong>{selectedAluno?.matriculas?.[0]?.dia_vencimento || '10'}</strong> de cada mês.
                    </p>
                  </section>

                  <section className="space-y-4">
                    <h4 className="font-bold border-b border-slate-200 pb-1">3. DAS CLÁUSULAS ESPECÍFICAS</h4>
                    <div className="space-y-3">
                      {clauses.map((c, i) => (
                        <div key={i} className="flex gap-2">
                          <span className="font-bold">{i+1}.</span>
                          <p className="text-sm leading-relaxed">{c}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="pt-20 grid grid-cols-2 gap-12">
                     <div className="text-center">
                        <div className="border-t border-slate-900 pt-2">
                          <p className="text-xs font-bold uppercase">Assinatura do Contratante</p>
                          <p className="text-[10px] text-slate-500">{selectedAluno?.responsavel_nome || selectedAluno?.nome || 'Contratante'}</p>
                        </div>
                     </div>
                     <div className="text-center">
                        <div className="border-t border-slate-900 pt-2">
                          <p className="text-xs font-bold uppercase">Assinatura da Escola</p>
                          <p className="text-[10px] text-slate-500">Studio Acorde Direção</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Novo Plano */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="crm-card contrato-form p-4 sm:p-6 relative w-full max-w-xl"
            >
              <div className="absolute top-0 right-0 p-4">
                 <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all">
                    <X className="w-4 h-4" />
                 </button>
              </div>

              <div className="mb-8 border-b-4 border-black pb-4">
                <h2 className="crm-section-title flex items-center gap-2 pr-12">
                   <Package className="w-6 h-6 text-[#ff6b00]" /> Novo plano de ensino
                </h2>
              </div>

              <form onSubmit={handleCreatePacote} className="space-y-6">
                  <div>
                    <label className="text-sm font-bold crm-ink mb-1 block">Nome do plano</label>
                    <input 
                      required
                      placeholder="EX: PIANO INDIVIDUAL GOLD"
                      className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black uppercase italic italic focus:ring-0 outline-none placeholder:text-black/10"
                      value={newPacote.nome}
                      onChange={(e) => setNewPacote({...newPacote, nome: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-3">
                    <label className="text-sm font-bold crm-ink block">Cursos inclusos</label>
                    <div className="grid grid-cols-2 gap-2 max-h-[120px] overflow-y-auto pr-2 custom-scrollbar p-2 bg-black/5 border-2 border-black">
                      {cursos.map(curso => {
                        const isSelected = newPacote.curso_ids.includes(curso.id);
                        return (
                          <button
                            key={curso.id}
                            type="button"
                            onClick={() => {
                              const ids = isSelected 
                                ? newPacote.curso_ids.filter(id => id !== curso.id)
                                : [...newPacote.curso_ids, curso.id];
                              setNewPacote({ ...newPacote, curso_ids: ids });
                            }}
                            className={`p-2 border-2 text-left transition-all flex items-center gap-2 ${
                              isSelected ? 'bg-[#ff6b00] border-black text-white shadow-[2px_2px_0_#000]' : 'bg-white border-black/10 text-black/40 hover:border-black'
                            }`}
                          >
                            <Music className={`w-3 h-3 ${isSelected ? 'text-white' : 'text-black/10'}`} />
                            <span className="text-[9px] font-black uppercase truncate">{curso.nome}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-bold crm-ink mb-1 block">TOTAL_DE_AULAS</label>
                        <input 
                          type="number"
                          className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black focus:ring-0 outline-none"
                          value={newPacote.total_aulas}
                          onChange={(e) => setNewPacote({...newPacote, total_aulas: Number(e.target.value)})}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-bold crm-ink mb-1 block">AULAS_/_SEMANA</label>
                        <input 
                          type="number"
                          className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black focus:ring-0 outline-none"
                          value={newPacote.aulas_por_semana}
                          onChange={(e) => setNewPacote({...newPacote, aulas_por_semana: Number(e.target.value)})}
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-bold crm-ink mb-1 block">DURAÇÃO_(MIN)</label>
                        <input 
                          type="number"
                          className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black focus:ring-0 outline-none"
                          value={newPacote.duracao_aula_minutos}
                          onChange={(e) => setNewPacote({...newPacote, duracao_aula_minutos: Number(e.target.value)})}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-bold crm-ink mb-1 block">VALOR_MENSAL_(R$)</label>
                        <input 
                          type="number"
                          className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black focus:ring-0 outline-none"
                          value={newPacote.valor_mensal}
                          onChange={(e) => setNewPacote({...newPacote, valor_mensal: Number(e.target.value)})}
                        />
                      </div>
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-[#ff6b00] text-white py-4 border-4 border-black font-black uppercase shadow-[6px_6px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" /> SALVAR_PLANO
                  </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRINT STYLES */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #contract-preview, #contract-preview * { visibility: visible; }
          #contract-preview {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 2cm;
            background: white;
            color: black;
          }
          .glass-card, header, .custom-scrollbar { display: none !important; }
        }
      `}</style>
    </div>
  );
}
