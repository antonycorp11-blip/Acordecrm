import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Music2 } from 'lucide-react';
import '../styles/area-app.css';
import './login-site.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [step, setStep] = useState<'email' | 'password' | 'setup'>('email');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Link de assinatura enviado pela escola: depois de entrar, abre direto o contrato.
  const abrirContrato = params.get('abrir') === 'contrato';

  const handleNextStep = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Insira um e-mail válido');
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await fetch(`/api/auth/check-student?email=${encodeURIComponent(email.trim())}`);
      const data = await res.json();
      
      if (data.exists) {
        if (data.needsSetup) {
          setStep('setup');
          toast.info(`Olá ${data.nome.split(' ')[0]}! Crie sua senha de acesso.`);
        } else {
          setStep('password');
        }
      } else {
        // Se não é aluno, talvez seja admin/professor
        setStep('password');
      }
    } catch (error) {
      console.error('Error checking email:', error);
      setStep('password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (step === 'setup') {
        if (!senha || senha.length < 6) {
          toast.error('A senha deve ter pelo menos 6 caracteres');
          setIsLoading(false);
          return;
        }
        if (senha !== confirmarSenha) {
          toast.error('As senhas não coincidem!');
          setIsLoading(false);
          return;
        }
        
        const setupRes = await fetch('/api/auth/setup-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), senha })
        });
        
        if (setupRes.status === 409) {
          const err = await setupRes.json();
          setStep('password');
          setConfirmarSenha('');
          toast.info(err.error);
          return;
        }

        if (!setupRes.ok) {
          const err = await setupRes.json();
          throw new Error(err.error || 'Erro ao criar senha');
        }
        
        toast.success('Senha criada com sucesso!');
      }

      await login(email.trim(), senha);
      
      // Redirect based on role
      const storedUser = localStorage.getItem('acorde_user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      
      if (user?.role === 'aluno') {
        navigate(abrirContrato ? '/area-aluno?abrir=contrato' : '/area-aluno');
      } else {
        navigate('/');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao entrar. Verifique seus dados.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="login-page login-site">
      <div className="login-decor login-decor-one" aria-hidden="true"><Music2 /></div>
      <div className="login-decor login-decor-two" aria-hidden="true"><Music2 /></div>
      <div className="login-layout">
        <div className="login-brand"><img className="md:hidden" src="/logo-studio-acorde.png" alt="Studio Acorde" /><img className="hidden md:block" src="/site/marca-branca.webp" alt="Studio Acorde" /><p>Seu espaço para aprender e viver música.</p></div>
        <section className="login-card" aria-labelledby="login-title">
          <div className="login-card-heading"><span>Studio Acorde</span><h1 id="login-title">{step === 'setup' ? 'Crie sua senha' : step === 'password' ? 'Que bom ter você de volta!' : 'Entre no seu espaço'}</h1><p>{step === 'setup' ? 'Escolha uma senha para o seu primeiro acesso.' : step === 'password' ? 'Digite sua senha para continuar.' : 'Use seu e-mail para acessar suas aulas e atividades.'}</p></div>
          {abrirContrato && <div className="login-notice"><strong>Assinatura do contrato</strong><p>Entre com seu e-mail. No primeiro acesso, você cria uma senha e o contrato abre para assinatura.</p></div>}
          <form onSubmit={step === 'email' ? handleNextStep : handleLogin} className="login-form">
            <label htmlFor="login-email">E-mail</label>
            <div className="login-input"><Mail size={20} aria-hidden="true" /><input id="login-email" type="email" autoComplete="email" inputMode="email" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} disabled={step !== 'email' || isLoading} required /></div>
            {(step === 'password' || step === 'setup') && <>
              {step === 'setup' && <div className="login-hint">Primeiro acesso: crie uma senha com pelo menos 6 caracteres.</div>}
              <label htmlFor="login-senha">{step === 'setup' ? 'Crie uma senha' : 'Senha'}</label>
              <div className="login-input"><LockKeyhole size={20} aria-hidden="true" /><input id="login-senha" type={mostrarSenha ? 'text' : 'password'} autoComplete={step === 'setup' ? 'new-password' : 'current-password'} placeholder="Digite sua senha" value={senha} onChange={e => setSenha(e.target.value)} autoFocus required /><button type="button" onClick={() => setMostrarSenha(!mostrarSenha)} aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}>{mostrarSenha ? <EyeOff size={20} /> : <Eye size={20} />}</button></div>
              {step === 'setup' && <><label htmlFor="login-confirmar">Confirme a senha</label><div className="login-input"><LockKeyhole size={20} aria-hidden="true" /><input id="login-confirmar" type={mostrarSenha ? 'text' : 'password'} autoComplete="new-password" placeholder="Repita sua senha" value={confirmarSenha} onChange={e => setConfirmarSenha(e.target.value)} required /></div></>}
            </>}
            <button className="login-submit" type="submit" disabled={isLoading}>{isLoading ? 'Aguarde...' : step === 'email' ? 'Continuar' : step === 'setup' ? 'Criar senha e entrar' : 'Entrar'}{!isLoading && <ArrowRight size={20} />}</button>
            {step !== 'email' && <button type="button" className="login-back" onClick={() => setStep('email')}><ArrowLeft size={16} /> Alterar e-mail</button>}
          </form>
          <div className="login-help"><span>Precisa de ajuda para acessar?</span><Link to="/atendimento">Falar com suporte <ArrowRight size={15} /></Link></div>
        </section>
        <p className="login-footer">© 2026 Studio Acorde</p>
      </div>
    </main>
  );
}
