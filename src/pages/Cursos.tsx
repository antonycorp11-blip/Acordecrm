import React, { useEffect, useState } from 'react';
import { 
  BookOpen, 
  Search, 
  Plus, 
  Music, 
  DollarSign,
  Clock,
  MoreVertical,
  X,
  Save,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Pagina, CabecalhoPagina, Botao, Busca, Vazio, Janela } from '@/src/components/crm/ui';

export default function Cursos() {
  const [cursos, setCursos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ nome: '', descricao: '', valor_base: '' });
  const [busca, setBusca] = useState('');

  const fetchCursos = () => {
    const token = localStorage.getItem('acorde_token');
    setLoading(true);
    fetch('/api/cursos', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        setCursos(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setCursos([]);
        setLoading(false);
      });
  };

  const handleDelete = async (id: number, nome: string) => {
    const token = localStorage.getItem('acorde_token');
    if (confirm(`Deseja realmente excluir o curso ${nome}? Isso pode afetar alunos matriculados.`)) {
      const res = await fetch(`/api/cursos/${id}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchCursos();
    }
  };

  useEffect(() => {
    fetchCursos();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    const token = localStorage.getItem('acorde_token');
    e.preventDefault();
    const res = await fetch('/api/cursos', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formData),
    });
    if (res.ok) {
      setIsModalOpen(false);
      fetchCursos();
      setFormData({ nome: '', descricao: '', valor_base: '' });
    }
  };

  // Tablet/PC: busca por nome ou descrição
  const termo = busca.trim().toLowerCase();
  const cursosFiltrados = termo
    ? cursos.filter(c => String(c.nome || '').toLowerCase().includes(termo) || String(c.descricao || '').toLowerCase().includes(termo))
    : cursos;
  const brl = (v: any) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="flex flex-col flex-1 animate-in fade-in duration-500 bg-[#1a0f0a] h-screen overflow-hidden md:bg-transparent md:h-auto md:overflow-visible">
      {/* ===== Celular: visual antigo (não mexer) ===== */}
      <div className="contents md:hidden">
      <header className="h-24 px-8 bg-[#feccba] border-b-4 border-black flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-black text-black uppercase italic italic tracking-tighter">Cursos & Modalidades</h1>
          <p className="text-[10px] font-black text-[#8e7164] uppercase tracking-widest">Configure as modalidades e valores da escola.</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#ff6b00] text-white px-6 py-3 border-4 border-black font-black uppercase text-xs shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" /> NOVO_CURSO
          </button>
        </div>
      </header>

      <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 flex-1 overflow-auto">
        {loading ? (
          <div className="col-span-full text-center p-20 text-white font-black uppercase italic italic">CARREGANDO_CURSOS...</div>
        ) : cursos.map((curso) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            key={curso.id} 
            className="bg-[#fff8f6] border-4 border-black p-6 flex flex-col group shadow-[6px_6px_0_#000]"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="bg-[#ff6b00] p-4 border-4 border-black text-white shadow-[4px_4px_0_#000]">
                <Music className="w-6 h-6" />
              </div>
              <button 
                onClick={() => handleDelete(curso.id, curso.nome)}
                className="text-black/20 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            <h3 className="text-xl font-black text-black uppercase italic italic mb-2">{curso.nome}</h3>
            <p className="text-[10px] font-black text-[#8e7164] uppercase tracking-widest flex-1 line-clamp-3">{curso.descricao}</p>
            
            <div className="mt-8 pt-6 border-t-4 border-black/5 flex items-center justify-between">
               <div className="flex flex-col">
                  <span className="text-[8px] font-black text-[#8e7164] uppercase tracking-widest">VALOR_BASE</span>
                  <span className="text-xl font-black text-[#ff6b00] italic italic">R$ {curso.valor_base?.toFixed(2).replace('.', ',')}</span>
               </div>
               <div className="bg-black text-white px-3 py-1.5 border-2 border-white text-[8px] font-black uppercase flex items-center gap-2 shadow-[2px_2px_0_#ff6b00]">
                  <Clock className="w-3 h-3 text-[#ff6b00]" /> 50 MIN
               </div>
            </div>
          </motion.div>
        ))}

        {cursos.length === 0 && !loading && (
          <div className="col-span-full border-4 border-dashed border-white/10 p-20 text-center flex flex-col items-center justify-center gap-4">
             <Music className="w-12 h-12 text-white/10" />
             <p className="text-white/20 font-black uppercase">NENHUM_CURSO_CADASTRADO</p>
          </div>
        )}
      </div>
      </div>

      {/* ===== Tablet/PC: visual novo ===== */}
      <div className="hidden md:block">
        <Pagina>
          <CabecalhoPagina
            kicker="Ajustes"
            titulo="Cursos"
            subtitulo={`${cursos.length} ${cursos.length === 1 ? 'curso cadastrado' : 'cursos cadastrados'} · instrumentos e valores base da escola.`}
            acoes={<Botao onClick={() => setIsModalOpen(true)}><Plus size={18} /> Novo curso</Botao>}
          />

          {cursos.length > 6 && <Busca valor={busca} onChange={setBusca} placeholder="Buscar curso..." />}

          {loading ? (
            <div className="crm-card"><Vazio titulo="Carregando cursos..." /></div>
          ) : cursosFiltrados.length === 0 ? (
            <div className="crm-card">
              <Vazio
                titulo={cursos.length === 0 ? 'Nenhum curso cadastrado' : 'Nenhum curso encontrado'}
                texto={cursos.length === 0 ? 'Cadastre o primeiro curso da escola.' : 'Tente outra busca.'}
                acao={cursos.length === 0 ? <Botao onClick={() => setIsModalOpen(true)}><Plus size={18} /> Novo curso</Botao> : undefined}
              />
            </div>
          ) : (
            <div className="crm-table-wrap">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Curso</th>
                    <th>Descrição</th>
                    <th className="!text-right">Valor base</th>
                    <th>Aula</th>
                    <th className="!text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {cursosFiltrados.map((curso) => (
                    <tr key={curso.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="crm-avatar" style={{ borderRadius: 14 }}><Music size={20} /></span>
                          <span className="font-bold">{curso.nome}</span>
                        </div>
                      </td>
                      <td className="max-w-[420px]">
                        <span className="line-clamp-2 text-sm" style={{ color: 'var(--crm-muted)' }}>{curso.descricao || '—'}</span>
                      </td>
                      <td className="text-right whitespace-nowrap font-bold" style={{ color: 'var(--crm-ember)' }}>{brl(curso.valor_base)}</td>
                      <td className="whitespace-nowrap">
                        <span className="crm-pill"><Clock size={13} /> 50 min</span>
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <Botao variante="danger" pequeno className="!min-h-[44px]" onClick={() => handleDelete(curso.id, curso.nome)}>
                            <Trash2 size={16} /> Excluir
                          </Botao>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Pagina>
      </div>

      <div className="md:hidden">
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#fff8f6] border-8 border-black p-8 relative overflow-hidden shadow-[12px_12px_0_#000] w-full max-w-md"
            >
              <div className="absolute top-0 right-0 p-4">
                 <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all">
                    <X className="w-4 h-4" />
                 </button>
              </div>

              <div className="mb-8">
                <h2 className="text-xl font-black text-black uppercase italic italic flex items-center gap-2">
                   <Music className="w-6 h-6 text-[#ff6b00]" /> NOVO_CURSO_MUSICAL
                </h2>
                <div className="h-2 w-20 bg-[#ff6b00] mt-2 border-2 border-black"></div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                 <div>
                   <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">NOME_DA_MODALIDADE</label>
                   <input 
                     required
                     className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black uppercase italic italic focus:ring-0 focus:outline-none placeholder:text-black/10"
                     placeholder="EX: PIANO CLÁSSICO, GUITARRA ROCK"
                     value={formData.nome}
                     onChange={(e) => setFormData({...formData, nome: e.target.value})}
                   />
                 </div>
                 <div>
                   <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">DESCRIÇÃO_TÉCNICA</label>
                   <textarea 
                     className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black uppercase italic italic focus:ring-0 focus:outline-none min-h-[100px] placeholder:text-black/10"
                     placeholder="SOBRE O QUE É O CURSO..."
                     value={formData.descricao}
                     onChange={(e) => setFormData({...formData, descricao: e.target.value})}
                   />
                 </div>
                 <div>
                   <label className="text-[10px] font-black text-black uppercase tracking-widest mb-1 block">VALOR_BASE_MENSAL_(R$)</label>
                   <div className="relative">
                     <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black" />
                     <input 
                       required
                       type="number"
                       className="w-full pl-12 pr-4 py-3 bg-white border-4 border-black text-sm font-black focus:ring-0 focus:outline-none"
                       placeholder="0,00"
                       value={formData.valor_base}
                       onChange={(e) => setFormData({...formData, valor_base: e.target.value})}
                     />
                   </div>
                 </div>
                 <button 
                   type="submit"
                   className="w-full bg-[#ff6b00] text-white py-4 border-4 border-black font-black uppercase shadow-[6px_6px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2"
                 >
                   <Save className="w-5 h-5" /> SALVAR_CURSO
                 </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>

      {/* Tablet/PC: janela de novo curso */}
      <div className="hidden md:block">
        <Janela
          aberta={isModalOpen}
          titulo={<><Music size={20} style={{ color: 'var(--crm-orange)' }} /> Novo curso</>}
          onFechar={() => setIsModalOpen(false)}
          largura={560}
          rodape={<>
            <Botao variante="ghost" onClick={() => setIsModalOpen(false)}>Cancelar</Botao>
            <Botao type="submit" form="form-curso-novo"><Save size={18} /> Salvar curso</Botao>
          </>}
        >
          <form id="form-curso-novo" onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="crm-label">Nome do curso</label>
              <input
                required
                className="crm-input"
                placeholder="Ex.: Piano, Guitarra"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              />
            </div>
            <div>
              <label className="crm-label">Descrição</label>
              <textarea
                className="crm-textarea !min-h-[100px]"
                placeholder="Sobre o que é o curso..."
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              />
            </div>
            <div>
              <label className="crm-label">Valor base mensal (R$)</label>
              <input
                required
                type="number"
                className="crm-input"
                placeholder="0,00"
                value={formData.valor_base}
                onChange={(e) => setFormData({ ...formData, valor_base: e.target.value })}
              />
            </div>
          </form>
        </Janela>
      </div>
    </div>
  );
}
