import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  MoreVertical,
  Mail,
  Phone,
  Trash2,
  RefreshCcw,
  Music2,
  BellRing
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AlunoModal } from '../components/alunos/AlunoModal';
import '../styles/crm-pages.css';
import './Alunos.css';
import { getStoredCache, setStoredCache, APP_RESUMED_EVENT, apiFetch } from '../services/apiClient';

export default function Alunos() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<'ativos' | 'arquivados'>('ativos');
  const [alunos, setAlunos] = useState<any[]>(() => getStoredCache(`alunos_${statusFilter}`, []));
  const [loading, setLoading] = useState(() => alunos.length === 0);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchAlunos = async () => {
    try {
      const endpoint = statusFilter === 'ativos' ? '/api/alunos' : '/api/alunos?status=arquivado';
      const res = await apiFetch(endpoint);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setAlunos(data);
          setStoredCache(`alunos_${statusFilter}`, data);
        }
      }
    } catch (err: any) {
      console.warn('[Alunos] Erro ao carregar dados:', err);
      // Mantém os dados cacheados na tela sem apagar
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Ao trocar filtro, carrega do cache correspondente
    const cached = getStoredCache(`alunos_${statusFilter}`, []);
    if (cached.length > 0) {
      setAlunos(cached);
    }
    fetchAlunos();

    const handleResume = () => {
      fetchAlunos();
    };

    window.addEventListener(APP_RESUMED_EVENT, handleResume);
    return () => {
      window.removeEventListener(APP_RESUMED_EVENT, handleResume);
    };
  }, [statusFilter]);

  const filteredAlunos = alunos.filter(aluno => 
    (aluno.nome || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (aluno.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="crm-page alunos-page">
      <header className="crm-page-header">
        <h1 className="crm-page-title">Alunos</h1>
        <button className="crm-button crm-button-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> Novo aluno
        </button>
      </header>

      <div className="crm-page-body alunos-body">
        <div className="alunos-toolbar">
          <div className="crm-search">
            <Search size={20} aria-hidden="true" />
            <input type="search" placeholder="Buscar por nome ou e-mail" aria-label="Buscar por nome ou e-mail"
              value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <div className="crm-actions" aria-label="Filtros de alunos">
            <button className="crm-filter" aria-pressed={statusFilter === 'ativos'} onClick={() => setStatusFilter('ativos')}>Ativos</button>
            <button className="crm-filter" aria-pressed={statusFilter === 'arquivados'} onClick={() => setStatusFilter('arquivados')}>Arquivados</button>
            <button className="crm-button">Filtros</button>
          </div>
        </div>

        {error ? (
          <p className="crm-card alunos-empty crm-danger" role="alert">Erro ao carregar alunos</p>
        ) : loading ? (
          <p className="crm-card alunos-empty crm-muted" role="status">Carregando alunos…</p>
        ) : filteredAlunos.length === 0 ? (
          <div className="crm-card alunos-empty crm-muted">
            <Users size={28} aria-hidden="true" /><p>Nenhum aluno encontrado</p>
          </div>
        ) : (
          <ul className="alunos-list">
            {filteredAlunos.map((aluno) => (
              <li key={aluno.id} className="crm-card aluno-row">
                <div className="aluno-identidade">
                  <Link to={`/alunos/${aluno.id}`} className="aluno-avatar crm-target" aria-label={`Abrir perfil de ${aluno.nome || 'aluno sem nome'}`}>
                    {aluno.foto_url ? (
                      <img src={aluno.foto_url} loading="lazy" alt="" />
                    ) : (
                      (aluno.nome || '?').charAt(0).toUpperCase()
                    )}
                  </Link>
                  <div className="min-w-0">
                    <Link to={`/alunos/${aluno.id}`} className="aluno-nome crm-target">
                      {aluno.nome || 'Sem nome'}
                      {aluno.push_ativo && <span title="Notificações ativadas no app"><BellRing size={16} aria-label="Notificações ativadas" /></span>}
                    </Link>
                    {aluno.data_cadastro && <p className="crm-muted">Cadastro em {new Date(aluno.data_cadastro).getFullYear()}</p>}
                  </div>
                </div>
                <div className="aluno-contato">
                  <p><Mail size={16} aria-hidden="true" />{aluno.email || 'Sem e-mail'}</p>
                  <p><Phone size={16} aria-hidden="true" />{aluno.telefone || 'Sem telefone'}</p>
                </div>
                <div className="aluno-curso">
                  <span className="crm-badge aluno-status" data-status={aluno.status}>{aluno.status}</span>
                  <span><Music2 size={16} aria-hidden="true" />{aluno.matriculas?.[0]?.cursos?.nome || 'Sem curso'}</span>
                  <span className="crm-muted">{aluno.aulas_restantes > 0 ? `${aluno.aulas_restantes} aulas` : 'Sem aulas no saldo'}</span>
                </div>
                <div className="crm-actions aluno-acoes">
                {aluno.status === 'arquivado' ? (
                  <button
                    onClick={() => {
                      const token = localStorage.getItem('acorde_token');
                      fetch(`/api/alunos/${aluno.id}`, {
                        method: 'PATCH',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({ status: 'ativo' })
                      }).then(() => fetchAlunos());
                    }}
                    className="crm-button" title="Reativar aluno" aria-label="Reativar aluno"
                  >
                    <RefreshCcw className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (confirm(`Deseja realmente arquivar o aluno ${aluno.nome}?`)) {
                        const token = localStorage.getItem('acorde_token');
                        fetch(`/api/alunos/${aluno.id}`, {
                          method: 'DELETE',
                          headers: { 'Authorization': `Bearer ${token}` }
                        }).then(() => fetchAlunos());
                      }
                    }}
                    className="crm-button crm-danger" aria-label="Arquivar aluno"
                    title="Arquivar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => navigate(`/alunos/${aluno.id}`)}
                  className="crm-button" title="Ver perfil" aria-label="Ver perfil"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AlunoModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchAlunos} 
      />
    </div>
  );
}
