import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  LayoutDashboard, Users, Music, CreditCard, Settings, LogOut, Trophy,
  Briefcase, BookOpen, FileText, MessageCircle, UserCheck, RefreshCcw, Video, Megaphone, UserPlus, X
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const navItems = [
  { icon: LayoutDashboard, label: 'Início', path: '/' },
  { icon: Users, label: 'Alunos', path: '/alunos' },
  { icon: Music, label: 'Aulas', path: '/agenda' },
  { icon: RefreshCcw, label: 'Reposições', path: '/reposicoes' },
  { icon: CreditCard, label: 'Financeiro', path: '/financeiro' },
  { icon: BarChart3, label: 'Relatórios', path: '/relatorios' },
  { icon: Megaphone, label: 'Remarketing', path: '/remarketing' },
  { icon: Settings, label: 'Ajustes', path: '/usuarios' },
];

const adminItems = [
  { icon: MessageCircle, label: 'Atendimento', path: '/atendimento' },
  { icon: Briefcase, label: 'Professores', path: '/professores' },
  { icon: BookOpen, label: 'Cursos', path: '/cursos' },
  { icon: Video, label: 'Trilha EAD', path: '/trilha-ead' },
  { icon: FileText, label: 'Contratos', path: '/contratos' },
  { icon: RefreshCcw, label: 'Migração', path: '/migracao' },
  { icon: Trophy, label: 'Conquistas', path: '/conquistas' },
  { icon: Trophy, label: 'Ranking', path: '/ranking' },
  { icon: UserCheck, label: 'Portal Prof', path: '/area-professor', hideFor: ['admin'] },
];


export function tituloDaRota(path: string) {
  if (path.startsWith('/alunos/')) return 'Perfil do aluno';
  return [...navItems, ...adminItems].find(item => item.path === path)?.label ?? 'Studio Acorde';
}

type SidebarProps = {
  recolhido: boolean;
  aberto: boolean;
  fechar: () => void;
};

export function Sidebar({ recolhido, aberto, fechar }: SidebarProps) {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const sair = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {aberto && <button type="button" className="crm-menu-backdrop" aria-label="Fechar menu" onClick={fechar} />}
      <aside id="crm-menu" className="crm-sidebar" data-collapsed={recolhido} data-open={aberto}>
        <div className="crm-sidebar-brand">
          <img src="/logo-studio-acorde.png" alt="Studio Acorde" />
          <button type="button" className="crm-tool crm-sidebar-close" aria-label="Fechar menu" onClick={fechar}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <nav className="crm-nav" aria-label="Menu principal">
          {[navItems, adminItems.filter(item => !item.hideFor?.includes(user?.role || ''))].map((items, index) => (
            <div key={index} className="crm-nav-group">
              {items.map(({ icon: Icon, label, path }) => (
                <NavLink key={path} to={path} end={path === '/'} onClick={fechar} aria-label={label} title={label}>
                  <Icon size={20} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="crm-sidebar-footer">
          <NavLink className="crm-enroll" to="/atendimento" onClick={fechar} aria-label="Nova matrícula" title="Nova matrícula">
            <UserPlus size={20} aria-hidden="true" /><span>Nova matrícula</span>
          </NavLink>
          <button type="button" onClick={sair} aria-label="Sair" title="Sair">
            <LogOut size={20} aria-hidden="true" /><span>Sair</span>
          </button>
        </div>
      </aside>
    </>
  );
}
