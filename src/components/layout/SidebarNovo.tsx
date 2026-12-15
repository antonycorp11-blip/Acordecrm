import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  BarChart3, LayoutDashboard, Users, Music, CreditCard, Settings, LogOut, Trophy, Megaphone,
  Briefcase, BookOpen, FileText, MessageCircle, UserCheck, PanelLeftClose, PanelLeftOpen, RefreshCcw, Video, Plus, Medal,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '@/src/lib/utils';

export type ItemMenu = { icon: React.ElementType; label: string; path: string; hideFor?: string[] };

// Menu único do CRM (usado no menu lateral e na gaveta do celular)
export const menuPrincipal: ItemMenu[] = [
  { icon: LayoutDashboard, label: 'Início', path: '/' },
  { icon: MessageCircle, label: 'Atendimento', path: '/atendimento' },
  { icon: Megaphone, label: 'Remarketing', path: '/remarketing' },
  { icon: Users, label: 'Alunos', path: '/alunos' },
  { icon: Music, label: 'Aulas', path: '/agenda' },
  { icon: RefreshCcw, label: 'Reposições', path: '/reposicoes' },
  { icon: CreditCard, label: 'Financeiro', path: '/financeiro' },
  { icon: BarChart3, label: 'Relatórios', path: '/relatorios' },
];

export const menuGestao: ItemMenu[] = [
  { icon: Briefcase, label: 'Professores', path: '/professores' },
  { icon: FileText, label: 'Contratos', path: '/contratos' },
  { icon: BookOpen, label: 'Cursos', path: '/cursos' },
  { icon: Video, label: 'Trilha EAD', path: '/trilha-ead' },
  { icon: Trophy, label: 'Conquistas', path: '/conquistas' },
  { icon: Medal, label: 'Ranking', path: '/ranking' },
  { icon: RefreshCcw, label: 'Migração', path: '/migracao' },
  { icon: Settings, label: 'Ajustes', path: '/usuarios' },
  { icon: UserCheck, label: 'Portal do professor', path: '/area-professor', hideFor: ['admin'] },
];

export function ConteudoMenu({ recolhido = false, onNavegar }: { recolhido?: boolean; onNavegar?: () => void }) {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const ir = (p: string) => { onNavegar?.(); navigate(p); };

  const link = (item: ItemMenu) => (
    <NavLink
      key={item.path}
      to={item.path}
      end={item.path === '/'}
      title={recolhido ? item.label : undefined}
      onClick={onNavegar}
      className={({ isActive }) => cn('crm-nav-link', isActive && 'active', recolhido && 'justify-center px-0')}
    >
      <item.icon />
      {!recolhido && <span className="truncate">{item.label}</span>}
    </NavLink>
  );

  return (
    <>
      <div className={cn('crm-sidebar-brand', recolhido && 'px-3 flex justify-center')}>
        {recolhido
          ? <span className="crm-avatar" style={{ background: 'var(--crm-ember)', color: '#fff' }}>SA</span>
          : <img src="/site/marca-branca.webp" alt="Studio Acorde" width={1000} height={155} />}
      </div>
      <nav className="flex-1 overflow-y-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="crm-nav">{menuPrincipal.map(link)}</div>
        {!recolhido ? <div className="crm-sidebar-section">Gestão</div> : <div className="h-4" />}
        <div className="crm-nav">{menuGestao.filter((i) => !i.hideFor?.includes(user?.role || '')).map(link)}</div>
      </nav>
      <div className="crm-sidebar-foot">
        <button className={cn('crm-btn w-full', recolhido && 'crm-btn-icon')} onClick={() => ir('/atendimento')} title="Nova matrícula">
          <Plus size={18} />{!recolhido && 'Nova matrícula'}
        </button>
        <button
          className={cn('crm-nav-link w-full', recolhido && 'justify-center px-0')}
          onClick={() => { onNavegar?.(); logout(); navigate('/login'); }}
          title="Sair"
        >
          <LogOut />{!recolhido && <span>Sair</span>}
        </button>
      </div>
    </>
  );
}

export function Sidebar() {
  const location = useLocation();
  const [recolhidoGeral, setRecolhido] = React.useState(() => localStorage.getItem('crm_menu_recolhido') === '1');

  // Em telas médias (tablet em pé) começa recolhido
  React.useEffect(() => {
    if (window.innerWidth < 1100 && localStorage.getItem('crm_menu_recolhido') === null) setRecolhido(true);
  }, [location.pathname]);

  // A agenda precisa da largura toda: o menu começa recolhido nela (dá para abrir no botão)
  const agendaApertada = location.pathname.startsWith('/agenda') && window.innerWidth < 1700;
  const [abertoNaAgenda, setAbertoNaAgenda] = React.useState(false);
  const recolhido = agendaApertada ? !abertoNaAgenda : recolhidoGeral;

  const alternar = () => {
    if (agendaApertada) { setAbertoNaAgenda((a) => !a); return; }
    setRecolhido((r) => { localStorage.setItem('crm_menu_recolhido', r ? '0' : '1'); return !r; });
  };

  return (
    <aside className={cn('hidden md:flex crm-sidebar h-screen sticky top-0 shrink-0 relative transition-[width] duration-200', recolhido ? 'w-[76px]' : 'w-[248px]')}>
      <button
        onClick={alternar}
        className="absolute right-3 top-4 z-10 w-9 h-9 rounded-full grid place-items-center text-[#f9f2e6aa] hover:text-white hover:bg-[#f9f2e614]"
        style={recolhido ? { position: 'static', margin: '12px auto 0' } : undefined}
        title={recolhido ? 'Abrir menu' : 'Recolher menu'}
      >
        {recolhido ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
      </button>
      <ConteudoMenu recolhido={recolhido} />
    </aside>
  );
}
