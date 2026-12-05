import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  MoreVertical,
  Mail,
  Phone,
  Briefcase,
  X,
  Save,
  Trash2,
  CalendarDays,
  Music
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DisponibilidadeModal } from './DisponibilidadeModal';

import '../styles/crm-pages.css';
import './Professores.css';

export default function Professores() {
  const [professores, setProfessores] = useState<any[]>([]);
  const [cursos, setCursos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    especialidades: [] as string[],
    instrumentos: '',
    cor_agenda: '#f97316',
    status: 'ativo',
    valor_aula: 0.00
  });
  const [editingId, setEditingId] = useState<number | null>(null);

  const [dispModalOpen, setDispModalOpen] = useState(false);
  const [selectedProfForDisp, setSelectedProfForDisp] = useState<any>(null);

  const fetchData = async () => {
    const token = localStorage.getItem('acorde_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch('/api/professores', { headers }),
        fetch('/api/cursos', { headers })
      ]);
      const pData = pRes.ok ? await pRes.json() : [];
      const cData = cRes.ok ? await cRes.json() : [];
      setProfessores(Array.isArray(pData) ? pData : []);
      setCursos(Array.isArray(cData) ? cData : []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('acorde_token');
    const method = editingId ? 'PATCH' : 'POST';
    const url = editingId ? `/api/professores/${editingId}` : '/api/professores';
    
    // Converte array de especialidades para string antes de enviar
    const payload = {
      ...formData,
      especialidades: formData.especialidades.join(',')
    };
    
    const res = await fetch(url, {
      method,
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setIsModalOpen(false);
      fetchData();
      setFormData({ nome: '', email: '', telefone: '', especialidades: [], instrumentos: '', cor_agenda: '#f97316', status: 'ativo', valor_aula: 0.00 });
      setEditingId(null);
    } else {
      const errData = await res.json().catch(() => ({}));
      const msg = errData.message || errData.error || res.statusText;
      
      if (res.status === 409) {
        alert('ERRO: Este e-mail já está cadastrado para outro professor.');
      } else {
        alert('Erro ao salvar professor: ' + msg);
      }
    }
  };

  const handleEdit = (p: any) => {
    setFormData({
      nome: p.nome || '',
      email: p.email || '',
      telefone: p.telefone || '',
      especialidades: Array.isArray(p.especialidades) ? p.especialidades : (typeof p.especialidades === 'string' ? p.especialidades.split(',').map((e: string) => e.trim()).filter(Boolean) : []),
      instrumentos: p.instrumentos || '',
      cor_agenda: p.cor_agenda || '#f97316',
      status: p.status || 'ativo',
      valor_aula: Number(p.valor_aula) || 0.00
    });
    setEditingId(p.id);
    setIsModalOpen(true);
  };

  const toggleEspecialidade = (nome: string) => {
    setFormData(prev => {
      const exists = prev.especialidades.includes(nome);
      if (exists) {
        return { ...prev, especialidades: prev.especialidades.filter(e => e !== nome) };
      } else {
        return { ...prev, especialidades: [...prev.especialidades, nome] };
      }
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este professor? Essa ação não pode ser desfeita.')) return;
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/professores/${id}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchData();
      else alert('Erro ao excluir professor.');
    } catch (err) {
      alert('Erro ao conectar com o servidor.');
    }
  };

  const handleSaveDisponibilidade = async (id: number, disp: any) => {
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/professores/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ disponibilidade: disp })
      });
      if (res.ok) {
        setDispModalOpen(false);
        fetchData();
      } else {
        alert('Erro ao salvar disponibilidade.');
      }
    } catch (err) {
      alert('Erro de conexão.');
    }
  };

  const filtered = professores.filter(p => 
    p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="crm-page professores-page">
      <header className="crm-page-header">
        <h1 className="crm-page-title">Professores</h1>
        <button className="crm-button crm-button-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> Novo professor
        </button>
      </header>

      <div className="crm-page-body professores-body">
        <div className="crm-search professores-search">
          <Search size={20} aria-hidden="true" />
          <input type="search" placeholder="Buscar professor" aria-label="Buscar professor" value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)} />
        </div>

        <div className="professores-cards">
          {loading ? (
            <div className="crm-card col-span-full text-center p-6 crm-muted" role="status">Carregando professores…</div>
          ) : filtered.length === 0 ? (
            <div className="crm-card col-span-full p-6 text-center flex flex-col items-center justify-center gap-3 crm-muted">
              <Briefcase className="w-7 h-7" />
              <p className="font-bold">Nenhum professor encontrado</p>
            </div>
          ) : filtered.map((p) => (
            <motion.div 
              layout
              key={p.id} 
              className="crm-card professor-card"
            >
              <div className="flex justify-between items-start gap-2 mb-3">
                <div 
                  className="professor-avatar"
                  style={{ backgroundColor: p.cor_agenda || '#ff6b00' }}
                >
                  <span>{p.nome.charAt(0)}</span>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => { setSelectedProfForDisp(p); setDispModalOpen(true); }}
                    className="crm-button" title="Disponibilidade" aria-label="Disponibilidade"
                  >
                    <CalendarDays className="w-4 h-4 text-[#ff6b00]" />
                  </button>
                  <button 
                    onClick={() => handleDelete(p.id)}
                    className="crm-button crm-danger" title="Excluir professor" aria-label="Excluir professor"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="crm-section-title break-words">{p.nome}</h3>
              <p className="crm-muted text-sm mb-3 break-words">{p.email || 'Sem e-mail'}</p>
              
              <div className="flex-1 space-y-4">
                <div>
                   <p className="text-sm crm-muted font-bold mb-1">Especialidades</p>
                   <div className="flex flex-wrap gap-1">
                     {(Array.isArray(p.especialidades) ? p.especialidades : (typeof p.especialidades === 'string' ? p.especialidades.split(',') : [])).filter(Boolean).map((esp: string, i: number) => (
                       <span key={i} className="crm-badge">
                         {esp.trim()}
                       </span>
                     ))}
                   </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 pt-2 border-t crm-line">
                  <div>
                    <p className="text-sm crm-muted">Valor por aula</p>
                    <p className="text-base font-bold">R$ {Number(p.valor_aula || 0).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm crm-muted">Saldo</p>
                    <p className="text-base font-bold crm-accent">R$ {Number(p.saldo || 0).toFixed(2)}</p>
                  </div>
                </div>
              </div>

              <div className="professor-footer">
                 <button 
                   onClick={() => handleEdit(p)}
                   className="crm-button"
                 >
                   Editar perfil
                 </button>
                 <span className="crm-badge professor-status" data-status={p.status}>{p.status || 'Sem status'}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#fff8f6] border-8 border-black p-8 relative overflow-hidden shadow-[12px_12px_0_#000] w-full max-w-xl"
            >
              <div className="absolute top-0 right-0 p-4">
                 <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all">
                    <X className="w-4 h-4" />
                 </button>
              </div>

              <div className="mb-8">
                <h2 className="text-xl font-black text-black uppercase italic italic flex items-center gap-2">
                   <Users className="w-6 h-6 text-[#ff6b00]" /> {editingId ? 'EDITAR_MESTRE' : 'NOVO_PROFESSOR'}
                </h2>
                <div className="h-2 w-20 bg-[#ff6b00] mt-2 border-2 border-black"></div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-4">
                     <div>
                       <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">NOME_COMPLETO</label>
                       <input 
                         required
                         className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black uppercase italic italic focus:ring-0 focus:outline-none"
                         value={formData.nome}
                         onChange={(e) => setFormData({...formData, nome: e.target.value})}
                       />
                     </div>
                     <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">E-MAIL_PROFISSIONAL</label>
                          <input 
                            type="email"
                            placeholder="OPCIONAL"
                            className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black uppercase italic italic focus:ring-0 focus:outline-none placeholder:text-black/10"
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">WHATSAPP_CONTATO</label>
                          <input 
                            className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black uppercase italic italic focus:ring-0 focus:outline-none"
                            value={formData.telefone}
                            onChange={(e) => setFormData({...formData, telefone: e.target.value})}
                          />
                        </div>
                     </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">COR_IDENTIFICAÇÃO</label>
                          <div className="flex items-center gap-3">
                             <input 
                               type="color"
                               className="w-12 h-12 border-4 border-black cursor-pointer shadow-[2px_2px_0_#000]"
                               value={formData.cor_agenda}
                               onChange={(e) => setFormData({...formData, cor_agenda: e.target.value})}
                             />
                             <span className="text-[10px] font-black text-black/40 uppercase font-mono">{formData.cor_agenda}</span>
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">VALOR/AULA (R$)</label>
                          <input 
                            type="number"
                            step="0.01"
                            className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black focus:ring-0 focus:outline-none"
                            value={formData.valor_aula}
                            onChange={(e) => setFormData({...formData, valor_aula: Number(e.target.value) || 0})}
                          />
                        </div>
                      </div>
                   </div>

                   <div className="space-y-4">
                     <div>
                       <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">INSTRUMENTOS_QUE_LECIONA</label>
                       <input 
                         placeholder="Ex: VIOLÃO, TECLADO..."
                         className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black uppercase italic italic focus:ring-0 focus:outline-none placeholder:text-black/10"
                         value={formData.instrumentos}
                         onChange={(e) => setFormData({...formData, instrumentos: e.target.value})}
                       />
                     </div>

                     <div className="space-y-2">
                       <label className="text-[10px] font-black text-black uppercase tracking-widest block">ESPECIALIDADES_CURSOS</label>
                       <div className="grid grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar p-2 bg-[#feccba]/20 border-2 border-black/10">
                         {cursos.map(curso => {
                           const isSelected = formData.especialidades.includes(curso.nome);
                           return (
                             <button
                               key={curso.id}
                               type="button"
                               onClick={() => toggleEspecialidade(curso.nome)}
                               className={`p-2 border-2 text-left transition-all flex items-center gap-2 group ${
                                 isSelected 
                                   ? 'bg-[#ff6b00] border-black text-white shadow-[2px_2px_0_#000] translate-y-[-1px]' 
                                   : 'bg-white border-black/10 text-black/40 hover:border-black'
                               }`}
                             >
                               <Music className={`w-3 h-3 ${isSelected ? 'text-white' : 'text-black/10'}`} />
                               <span className="text-[9px] font-black uppercase tracking-tighter truncate">
                                 {curso.nome}
                               </span>
                             </button>
                           );
                         })}
                       </div>
                       {cursos.length === 0 && (
                         <p className="text-[8px] font-black text-[#8e7164] uppercase animate-pulse italic">Nenhum curso cadastrado...</p>
                       )}
                     </div>
                   </div>
                 </div>
                 
                 <button 
                   type="submit"
                   className="w-full bg-[#ff6b00] text-white py-4 border-4 border-black font-black uppercase shadow-[6px_6px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2"
                 >
                   <Save className="w-5 h-5" /> SALVAR_PROFESSOR
                 </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {dispModalOpen && selectedProfForDisp && (
          <DisponibilidadeModal
            prof={selectedProfForDisp}
            onClose={() => setDispModalOpen(false)}
            onSave={handleSaveDisponibilidade}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
