import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react';
import { AssistenteIA } from '../AssistenteIA';
import { useAppTheme } from '../../utils/useAppTheme';
import { Sidebar, tituloDaRota } from './Sidebar';
import '../../styles/area-app.css';
import './crm.css';
import '../../styles/crm.css';
import { Sidebar as SidebarNovo } from './SidebarNovo';
import { useTelaMinima } from '../crm/useTelaMinima';

const CrmThemeContext = createContext<ReturnType<typeof useAppTheme> | null>(null);

export function useCrmTheme() {
  const tema = useContext(CrmThemeContext);
  if (!tema) throw new Error('Tema do CRM indisponível');
  return tema;
}

export function MainLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const tema = useAppTheme();
  const { theme, setTheme } = tema;
  const [aberto, setAberto] = useState(false);
  const [recolhido, setRecolhido] = useState(() => window.innerWidth < 1100);
  const botaoMenu = useRef<HTMLButtonElement>(null);
  const conteudo = useRef<HTMLElement>(null);

  const fechar = () => {
    setAberto(false);
    if (aberto) botaoMenu.current?.focus();
  };

  useEffect(() => {
    setAberto(false);
    conteudo.current?.scrollTo(0, 0);
  }, [pathname]);

  // Tablet/PC (>=768px): layout novo no estilo do site; celular: layout atual
  const grande = useTelaMinima(768);

  const acaoTema = theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro';

  return (
    <CrmThemeContext.Provider value={tema}>
      {grande ? (
        <div className="crm flex h-screen overflow-hidden">
          <SidebarNovo />
          <main ref={conteudo} className="flex-1 overflow-auto relative flex flex-col min-w-0">{children}</main>
          <AssistenteIA />
        </div>
      ) : (
      <div className="crm-shell" data-theme={theme} onKeyDown={event => {
        if (aberto && event.key === 'Escape') fechar();
      }}>
        <Sidebar recolhido={recolhido} aberto={aberto} fechar={fechar} />
        <div className="crm-workspace">
          <header className="crm-topbar">
            <button ref={botaoMenu} type="button" className="crm-tool crm-menu-mobile" onClick={() => setAberto(true)}
              aria-label="Abrir menu" aria-controls="crm-menu" aria-expanded={aberto}>
              <Menu size={22} aria-hidden="true" />
            </button>
            <button type="button" className="crm-tool crm-menu-desktop" onClick={() => setRecolhido(!recolhido)}
              aria-label={recolhido ? 'Expandir menu' : 'Recolher menu'} aria-controls="crm-menu" aria-expanded={!recolhido}>
              {recolhido ? <PanelLeftOpen size={22} aria-hidden="true" /> : <PanelLeftClose size={22} aria-hidden="true" />}
            </button>
            <span className="crm-route-title">{tituloDaRota(pathname)}</span>
            <button type="button" className="crm-tool crm-theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={acaoTema} title={acaoTema}>
              {theme === 'dark' ? <Sun size={21} aria-hidden="true" /> : <Moon size={21} aria-hidden="true" />}
            </button>
          </header>
          <main ref={conteudo} className="crm-main">{children}</main>
        </div>
        <AssistenteIA />
      </div>
      )}
    </CrmThemeContext.Provider>
  );
}
