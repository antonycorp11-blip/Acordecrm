import React from 'react';
import './index.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { OneSignalService } from './services/OneSignalService';
import { MainLayout } from './components/layout/MainLayout';
import { useTelaMinima } from './components/crm/useTelaMinima';
import DashboardAtual from './pages/Dashboard';
import DashboardNovo from './pages/DashboardNovo';
import AlunosAtual from './pages/Alunos';
import AlunosNovo from './pages/AlunosNovo';
import ProfessoresAtual from './pages/Professores';
import ProfessoresNovo from './pages/ProfessoresNovo';
import AgendaAtual from './pages/Agenda';
import AgendaNovo from './pages/AgendaNovo';
import FinanceiroAtual from './pages/Financeiro';
import FinanceiroNovo from './pages/FinanceiroNovo';
import AtendimentoAtual from './pages/Atendimento';
import AtendimentoNovo from './pages/AtendimentoNovo';
import Cursos from './pages/Cursos';
import ContratosAtual from './pages/Contratos';
import ContratosNovo from './pages/ContratosNovo';
import AlunoPerfilAtual from './pages/AlunoPerfil';
import AlunoPerfilNovo from './pages/AlunoPerfilNovo';
import AreaProfessor from './pages/AreaProfessor';
import AreaAluno from './pages/AreaAluno';
import ProfessorVirtual from './pages/ProfessorVirtual';
import Conquistas from './pages/Conquistas';
import Ranking from './pages/Ranking';
import Login from './pages/Login';
import Register from './pages/Register';
import Usuarios from './pages/Usuarios';
import Migracao from './pages/Migracao';
import { Reposicoes } from './pages/Reposicoes';
import Assinatura from './pages/Assinatura';
import { GlobalUpdater } from './components/GlobalUpdater';
import EadTrilhaAdmin from './pages/EadTrilhaAdmin';
import Relatorios from './pages/Relatorios';
import Privacidade from './pages/Privacidade';
import CadastroLead from './pages/CadastroLead';
import EntrarTeste from './pages/EntrarTeste';
import AccordLand from './components/acordeland/AccordLand';
import EscritaMao from './components/musiclass/EscritaMao';
import Remarketing from './pages/Remarketing';
import { ehDominioDoSite } from './pages/siteConfig';

const SiteEscola = React.lazy(() => import('./pages/SiteEscola'));
const VisorPublico = React.lazy(() => import('./pages/VisorPublico'));

import { Toaster } from 'sonner';

// Componente para proteger rotas que exigem login
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center bg-slate-100">Carregando...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Painel administrativo: aluno e professor são enviados para a própria área
const AdminOnly = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  if (user?.role === 'professor') return <Navigate to="/area-professor" replace />;
  if (user?.role === 'aluno') return <Navigate to="/area-aluno" replace />;
  return <>{children}</>;
};

// Celular (<768px) usa a tela atual; tablet/PC usa a tela nova (estilo do site).
function porTela(Celular: React.ComponentType, Tablet: React.ComponentType) {
  return function PaginaPorTela() {
    const grande = useTelaMinima(768);
    return grande ? <Tablet /> : <Celular />;
  };
}
const Dashboard = porTela(DashboardAtual, DashboardNovo);
const Alunos = porTela(AlunosAtual, AlunosNovo);
const Professores = porTela(ProfessoresAtual, ProfessoresNovo);
const Agenda = porTela(AgendaAtual, AgendaNovo);
const Financeiro = porTela(FinanceiroAtual, FinanceiroNovo);
const Atendimento = porTela(AtendimentoAtual, AtendimentoNovo);
const Contratos = porTela(ContratosAtual, ContratosNovo);
const AlunoPerfil = porTela(AlunoPerfilAtual, AlunoPerfilNovo);

// Em teste: só a equipe entra; aluno volta para a própria área
const StaffOnly = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  if (user?.role !== 'admin' && user?.role !== 'professor') return <Navigate to="/area-aluno" replace />;
  return <>{children}</>;
};

function PaginaInicial() {
  if (ehDominioDoSite()) return <React.Suspense fallback={<div className="min-h-screen bg-[#fff8ef]" />}><SiteEscola /></React.Suspense>;
  return <PrivateRoute><AdminOnly><MainLayout><Dashboard /></MainLayout></AdminOnly></PrivateRoute>;
}

export default function App() {
  React.useEffect(() => {
    OneSignalService.init();
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" richColors />
        <GlobalUpdater />
        <Routes>
          {/* Rotas Públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/assinatura/:id" element={<Assinatura />} />
          <Route path="/privacidade" element={<Privacidade tipo="privacidade" />} />
          <Route path="/termos" element={<Privacidade tipo="termos" />} />
          <Route path="/cadastro" element={<CadastroLead />} />
          <Route path="/visor" element={<React.Suspense fallback={<div className="min-h-screen bg-[#fff8f6]" />}><VisorPublico /></React.Suspense>} />
          <Route path="/site" element={<React.Suspense fallback={<div className="min-h-screen bg-[#fff8ef]" />}><SiteEscola /></React.Suspense>} />
          <Route path="/" element={<PaginaInicial />} />
          <Route path="/entrar-teste/:chave" element={<EntrarTeste />} />
          {import.meta.env.DEV && <Route path="/escrita-dev" element={<EscritaMao onConfirmar={(t) => alert(t)} onFechar={() => {}} />} />}
          {import.meta.env.DEV && <Route path="/accord-dev" element={<AccordLand onSair={() => history.back()} />} />}

          {/* Rotas Privadas */}
          <Route path="/*" element={
            <PrivateRoute>
              <Routes>
                <Route path="/area-professor" element={<AreaProfessor />} />
                <Route path="/area-aluno" element={<AreaAluno />} />
                <Route path="/professor-virtual" element={<StaffOnly><ProfessorVirtual /></StaffOnly>} />
                <Route path="*" element={
                  <AdminOnly>
                  <MainLayout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/atendimento" element={<Atendimento />} />
                      <Route path="/remarketing" element={<Remarketing />} />
                      <Route path="/alunos" element={<Alunos />} />
                      <Route path="/alunos/:id" element={<AlunoPerfil />} />
                      <Route path="/agenda" element={<Agenda />} />
                      <Route path="/professores" element={<Professores />} />
                      <Route path="/cursos" element={<Cursos />} />
                      <Route path="/financeiro" element={<Financeiro />} />
                      <Route path="/relatorios" element={<Relatorios />} />
                      <Route path="/contratos" element={<Contratos />} />
                      <Route path="/conquistas" element={<Conquistas />} />
                      <Route path="/ranking" element={<Ranking />} />
                      <Route path="/usuarios" element={<Usuarios />} />
                      <Route path="/migracao" element={<Migracao />} />
                      <Route path="/trilha-ead" element={<EadTrilhaAdmin />} />
                <Route path="/reposicoes" element={<Reposicoes />} />
                    </Routes>
                  </MainLayout>
                  </AdminOnly>
                } />
              </Routes>
            </PrivateRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
