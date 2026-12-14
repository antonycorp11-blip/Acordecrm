import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Users, Plus, Pencil, Trash2, Shield, User as UserIcon, Loader2, Save, X, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { Pagina, CabecalhoPagina, Pilula, Filtros, Botao, Busca, Avatar, Vazio, Janela, type CorPilula } from '@/src/components/crm/ui';

// Tablet/PC: nome e cor de cada permissão
const PAPEIS: Record<string, { rotulo: string; cor: CorPilula }> = {
  admin: { rotulo: 'Administrador', cor: 'dark' },
  professor: { rotulo: 'Professor', cor: 'orange' },
  secretaria: { rotulo: 'Secretaria', cor: 'blue' },
  aluno: { rotulo: 'Aluno', cor: 'green' },
};
type FiltroPapel = 'todos' | 'admin' | 'professor' | 'secretaria' | 'aluno';

interface Usuario {
  id: number;
  nome: string;
  email: string;
  role: string;
  senha_plana?: string;
}

export default function Usuarios() {
  const { user: currentUser } = useAuth();
  const isAdminView = currentUser?.email === 'aquilles1213@gmail.com';
  
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [showPasswords, setShowPasswords] = useState(false);

  // Form State
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');

  // Tablet/PC: filtro por permissão e busca
  const [filtroPapel, setFiltroPapel] = useState<FiltroPapel>('todos');
  const [busca, setBusca] = useState('');

  const fetchUsuarios = async () => {
    const token = localStorage.getItem('acorde_token');
    try {
      const res = await fetch('/api/usuarios', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Erro ao buscar usuários');
      const data = await res.json();
      setUsuarios(data);
    } catch (error) {
      toast.error('Erro ao carregar a lista de usuários.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const openModal = (user?: Usuario) => {
    if (user) {
      setEditingUser(user);
      setNome(user.nome);
      setEmail(user.email);
      setRole(user.role);
      setPassword(''); // Password only updated if typed
    } else {
      setEditingUser(null);
      setNome('');
      setEmail('');
      setRole('professor');
      setPassword('');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const url = editingUser ? `/api/usuarios/${editingUser.id}` : '/api/usuarios';
      const method = editingUser ? 'PUT' : 'POST';
      
      const payload: any = { nome, email, role };
      if (password) payload.password = password; // Send password if typed

      if (!editingUser && !password) {
        throw new Error('A senha é obrigatória para novos usuários.');
      }

      const token = localStorage.getItem('acorde_token');
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar usuário');

      toast.success(editingUser ? 'Usuário atualizado!' : 'Usuário criado com sucesso!');
      fetchUsuarios();
      closeModal();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Tem certeza que deseja deletar este usuário? Esta ação não pode ser desfeita.')) return;
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/usuarios/${id}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Erro ao deletar usuário');
      toast.success('Usuário removido.');
      fetchUsuarios();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <span className="px-3 py-1 bg-red-500 text-white border-2 border-black text-[9px] font-black uppercase tracking-widest shadow-[2px_2px_0_#000] flex items-center gap-1 w-fit"><Shield className="w-3 h-3" /> MESTRE_ADM</span>;
      case 'professor':
        return <span className="px-3 py-1 bg-[#ff6b00] text-white border-2 border-black text-[9px] font-black uppercase tracking-widest shadow-[2px_2px_0_#000] flex items-center gap-1 w-fit"><UserIcon className="w-3 h-3" /> PROFESSOR</span>;
      case 'secretaria':
        return <span className="px-3 py-1 bg-[#feccba] text-black border-2 border-black text-[9px] font-black uppercase tracking-widest shadow-[2px_2px_0_#000] flex items-center gap-1 w-fit"><Users className="w-3 h-3" /> SECRETARIA</span>;
      case 'aluno':
        return <span className="px-3 py-1 bg-[#25d366] text-white border-2 border-black text-[9px] font-black uppercase tracking-widest shadow-[2px_2px_0_#000] flex items-center gap-1 w-fit"><UserIcon className="w-3 h-3" /> APRENDIZ</span>;
      default:
        return <span className="px-3 py-1 bg-white text-black border-2 border-black text-[9px] font-black uppercase tracking-widest shadow-[2px_2px_0_#000] w-fit">{role}</span>;
    }
  };

  const qtdPapel = (r: string) => usuarios.filter(u => u.role === r).length;
  const termo = busca.trim().toLowerCase();
  const usuariosFiltrados = usuarios.filter(u =>
    (filtroPapel === 'todos' || u.role === filtroPapel) &&
    (!termo || String(u.nome || '').toLowerCase().includes(termo) || String(u.email || '').toLowerCase().includes(termo))
  );

  if (isLoading) {
    return <div className="p-8 flex justify-center bg-[#1a0f0a] h-screen items-center md:bg-transparent md:h-auto md:py-24"><Loader2 className="w-8 h-8 animate-spin text-[#ff6b00] md:text-[var(--crm-orange)]" /></div>;
  }

  return (
    <div className="flex flex-col flex-1 animate-in fade-in duration-500 bg-[#1a0f0a] h-screen overflow-hidden md:bg-transparent md:h-auto md:overflow-visible">
      {/* ===== Celular: visual antigo (não mexer) ===== */}
      <div className="contents md:hidden">
      <header className="h-24 px-8 bg-[#feccba] border-b-4 border-black flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-black text-black uppercase italic italic tracking-tighter flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#ff6b00]" />
            Acessos & Usuários
          </h1>
          <p className="text-[10px] font-black text-[#8e7164] uppercase tracking-widest">Gerencie permissões e acessos ao sistema.</p>
        </div>
        <div className="flex items-center gap-4">
          {isAdminView && (
            <button
              onClick={() => setShowPasswords(!showPasswords)}
              className="bg-black text-white px-4 py-3 border-4 border-black font-black uppercase text-[10px] shadow-[4px_4px_0_#ff6b00] active:translate-y-1 active:shadow-none flex items-center gap-2 transition-all"
            >
              {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {showPasswords ? 'OCULTAR_SENHAS' : 'VER_SENHAS'}
            </button>
          )}
          <button
            onClick={() => openModal()}
            className="bg-[#ff6b00] text-white px-6 py-3 border-4 border-black font-black uppercase text-xs shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none flex items-center gap-2 transition-all"
          >
            <Plus className="w-5 h-5" /> NOVO_USUÁRIO
          </button>
        </div>
      </header>

      <div className="p-8 flex-1 overflow-auto">
        <div className="bg-[#fff8f6] border-4 border-black shadow-[8px_8px_0_#000] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#feccba] border-b-4 border-black">
                  <th className="p-4 font-black text-xs text-black uppercase italic italic">NOME</th>
                  <th className="p-4 font-black text-xs text-black uppercase italic italic">E-MAIL_LOGIN</th>
                  <th className="p-4 font-black text-xs text-black uppercase italic italic">PERMISSÃO</th>
                  {isAdminView && showPasswords && <th className="p-4 font-black text-xs text-black uppercase italic italic text-center">SENHA</th>}
                  <th className="p-4 font-black text-xs text-black uppercase italic italic text-right">AÇÕES</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/5">
                {usuarios.map(usuario => (
                  <tr key={usuario.id} className="hover:bg-black/5 transition-colors">
                    <td className="p-4 font-black text-black uppercase text-sm">{usuario.nome}</td>
                    <td className="p-4 font-black text-[#8e7164] text-xs uppercase">{usuario.email}</td>
                    <td className="p-4">{getRoleBadge(usuario.role)}</td>
                    {isAdminView && showPasswords && (
                      <td className="p-4 text-center">
                        <span className="bg-black text-[#25d366] px-2 py-1 font-mono text-[10px] border border-white">
                          {usuario.senha_plana || '********'}
                        </span>
                      </td>
                    )}
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openModal(usuario)}
                        className="p-2 border-2 border-black bg-white text-black shadow-[2px_2px_0_#000] hover:translate-y-[-1px] active:translate-y-0 active:shadow-none transition-all"
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(usuario.id)}
                        className="p-2 border-2 border-black bg-white text-red-500 shadow-[2px_2px_0_#000] hover:translate-y-[-1px] active:translate-y-0 active:shadow-none transition-all"
                        title="Deletar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {usuarios.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-12 text-center text-[#8e7164] font-black uppercase italic italic">
                      NENHUM_USUÁRIO_CADASTRADO
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      </div>

      {/* ===== Tablet/PC: visual novo ===== */}
      <div className="hidden md:block">
        <Pagina>
          <CabecalhoPagina
            kicker="Ajustes"
            titulo="Usuários e acessos"
            subtitulo="Quem entra no sistema e o que cada um pode ver."
            acoes={<>
              {isAdminView && (
                <Botao variante="ghost" onClick={() => setShowPasswords(!showPasswords)}>
                  {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                  {showPasswords ? 'Ocultar senhas' : 'Ver senhas'}
                </Botao>
              )}
              <Botao onClick={() => openModal()}><Plus size={18} /> Novo usuário</Botao>
            </>}
          />

          <div className="flex flex-wrap items-center gap-3">
            <Busca valor={busca} onChange={setBusca} placeholder="Buscar por nome ou e-mail..." />
            <Filtros
              valor={filtroPapel}
              onChange={setFiltroPapel}
              opcoes={[
                { valor: 'todos', rotulo: 'Todos', qtd: usuarios.length },
                { valor: 'admin', rotulo: 'Administradores', qtd: qtdPapel('admin') },
                { valor: 'professor', rotulo: 'Professores', qtd: qtdPapel('professor') },
                { valor: 'secretaria', rotulo: 'Secretaria', qtd: qtdPapel('secretaria') },
                { valor: 'aluno', rotulo: 'Alunos', qtd: qtdPapel('aluno') },
              ]}
            />
          </div>

          {usuariosFiltrados.length === 0 ? (
            <div className="crm-card">
              <Vazio
                titulo={usuarios.length === 0 ? 'Nenhum usuário cadastrado' : 'Nenhum usuário encontrado'}
                texto={usuarios.length === 0 ? 'Crie o primeiro acesso ao sistema.' : 'Mude a busca ou o filtro.'}
                acao={usuarios.length === 0 ? <Botao onClick={() => openModal()}><Plus size={18} /> Novo usuário</Botao> : undefined}
              />
            </div>
          ) : (
            <div className="crm-table-wrap">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>E-mail de login</th>
                    <th>Permissão</th>
                    {isAdminView && showPasswords && <th>Senha</th>}
                    <th className="!text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {usuariosFiltrados.map(usuario => {
                    const papel = PAPEIS[usuario.role] || { rotulo: usuario.role, cor: 'neutra' as CorPilula };
                    return (
                      <tr key={usuario.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <Avatar nome={usuario.nome} />
                            <span className="font-bold">{usuario.nome}</span>
                          </div>
                        </td>
                        <td style={{ color: 'var(--crm-muted)' }}>{usuario.email}</td>
                        <td>
                          <Pilula cor={papel.cor}>
                            {usuario.role === 'admin' ? <Shield size={13} /> : usuario.role === 'secretaria' ? <Users size={13} /> : <UserIcon size={13} />}
                            {papel.rotulo}
                          </Pilula>
                        </td>
                        {isAdminView && showPasswords && (
                          <td>
                            <code className="crm-pill" style={{ fontFamily: 'ui-monospace, monospace' }}>{usuario.senha_plana || '********'}</code>
                          </td>
                        )}
                        <td>
                          <div className="flex justify-end gap-2">
                            <Botao variante="ghost" pequeno className="!min-h-[44px]" onClick={() => openModal(usuario)}>
                              <Pencil size={16} /> Editar
                            </Botao>
                            <Botao variante="danger" pequeno className="!w-11 !min-h-[44px] !p-0" onClick={() => handleDelete(usuario.id)} aria-label="Excluir usuário" title="Excluir">
                              <Trash2 size={16} />
                            </Botao>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Pagina>
      </div>

      <div className="md:hidden">
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#fff8f6] border-8 border-black shadow-[12px_12px_0_#000] w-full max-w-md overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 p-4">
                 <button onClick={closeModal} className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all">
                    <X className="w-4 h-4" />
                 </button>
              </div>

              <div className="p-8 border-b-4 border-black bg-[#feccba]">
                <h2 className="text-xl font-black text-black uppercase italic italic flex items-center gap-2">
                  <Shield className="w-6 h-6 text-[#ff6b00]" />
                  {editingUser ? 'EDITAR_ACESSO' : 'NOVO_USUÁRIO'}
                </h2>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-1">NOME_COMPLETO</label>
                  <input
                    type="text"
                    required
                    value={nome}
                    onChange={e => setNome(e.target.value)}
                    className="w-full px-4 py-3 bg-white border-4 border-black font-black uppercase italic italic text-sm focus:ring-0 outline-none"
                    placeholder="JOÃO PROFESSOR"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-1">E-MAIL_DE_LOGIN</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-white border-4 border-black font-black uppercase italic italic text-sm focus:ring-0 outline-none"
                    placeholder="JOAO@ESCOLA.COM.BR"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-1">NÍVEL_DE_PERMISSÃO</label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    className="w-full px-4 py-3 bg-white border-4 border-black font-black uppercase italic italic text-sm focus:ring-0 outline-none"
                  >
                    <option value="admin">ADMINISTRADOR (ACESSO TOTAL)</option>
                    <option value="professor">PROFESSOR (PORTAL DO MESTRE)</option>
                    <option value="secretaria">SECRETARIA (GESTÃO)</option>
                    <option value="aluno">ALUNO (ÁREA DO ALUNO)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-1">
                    SENHA {editingUser && '(DEIXE EM BRANCO PARA NÃO ALTERAR)'}
                  </label>
                  <input
                    type="text"
                    required={!editingUser}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white border-4 border-black font-black uppercase italic italic text-sm focus:ring-0 outline-none"
                    placeholder="DIGITE A SENHA..."
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#ff6b00] text-white py-4 border-4 border-black font-black uppercase shadow-[6px_6px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    {editingUser ? 'ATUALIZAR_DADOS' : 'CRIAR_ACESSO'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>

      {/* Tablet/PC: janela de novo usuário / edição */}
      <div className="hidden md:block">
        <Janela
          aberta={isModalOpen}
          titulo={<><Shield size={20} style={{ color: 'var(--crm-orange)' }} /> {editingUser ? 'Editar acesso' : 'Novo usuário'}</>}
          onFechar={closeModal}
          largura={560}
          rodape={<>
            <Botao variante="ghost" onClick={closeModal}>Cancelar</Botao>
            <Botao type="submit" form="form-usuario-novo" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              {editingUser ? 'Salvar alterações' : 'Criar acesso'}
            </Botao>
          </>}
        >
          <form id="form-usuario-novo" onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="crm-label">Nome completo</label>
              <input type="text" required value={nome} onChange={e => setNome(e.target.value)} className="crm-input" placeholder="Ex.: João Silva" />
            </div>
            <div>
              <label className="crm-label">E-mail de login</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="crm-input" placeholder="joao@escola.com.br" />
            </div>
            <div>
              <label className="crm-label">Permissão</label>
              <select value={role} onChange={e => setRole(e.target.value)} className="crm-select">
                <option value="admin">Administrador (acesso total)</option>
                <option value="professor">Professor (portal do professor)</option>
                <option value="secretaria">Secretaria (gestão)</option>
                <option value="aluno">Aluno (área do aluno)</option>
              </select>
            </div>
            <div>
              <label className="crm-label">Senha {editingUser && '(deixe em branco para não alterar)'}</label>
              <input type="text" required={!editingUser} value={password} onChange={e => setPassword(e.target.value)} className="crm-input" placeholder="Digite a senha..." />
            </div>
          </form>
        </Janela>
      </div>
    </div>
  );
}
