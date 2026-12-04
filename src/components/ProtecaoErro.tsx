import { Component, type ReactNode } from 'react';

// Evita tela branca: se alguma tela quebrar, mostra o erro e um botão para recarregar.
export class ProtecaoErro extends Component<{ children: ReactNode }, { erro: Error | null }> {
  state = { erro: null as Error | null };
  static getDerivedStateFromError(erro: Error) { return { erro }; }
  componentDidCatch(erro: Error, info: { componentStack?: string | null }) {
    console.error('Tela quebrou:', erro, info?.componentStack);
    // arquivo novo após publicação (versão antiga aberta): recarrega uma vez sozinho
    const msg = String(erro?.message || '');
    if (/dynamically imported module|Failed to fetch|Importing a module script failed|Loading chunk/i.test(msg) && !sessionStorage.getItem('recarregou_erro')) {
      sessionStorage.setItem('recarregou_erro', '1');
      window.location.reload();
    }
  }
  render() {
    const { erro } = this.state;
    if (!erro) return this.props.children;
    return (
      <div style={{ minHeight: '100vh', background: '#14100d', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: 'Arial, sans-serif' }}>
        <div style={{ maxWidth: 420, width: '100%', textAlign: 'center' }}>
          <p style={{ fontSize: 20, fontWeight: 900, color: '#fcd34d' }}>Ops, algo deu errado nesta tela</p>
          <p style={{ fontSize: 13, opacity: .8, marginTop: 8 }}>Tire um print desta mensagem e mande para o Studio Acorde.</p>
          <pre style={{ marginTop: 12, textAlign: 'left', whiteSpace: 'pre-wrap', wordBreak: 'break-word', background: 'rgba(255,255,255,.08)', padding: 10, borderRadius: 10, fontSize: 11, maxHeight: 200, overflow: 'auto' }}>{String(erro.message || erro)}{'\n'}{String(erro.stack || '').split('\n').slice(0, 4).join('\n')}</pre>
          <button onClick={() => { sessionStorage.removeItem('recarregou_erro'); window.location.reload(); }} style={{ marginTop: 14, height: 44, padding: '0 22px', borderRadius: 14, border: 0, background: '#ff6b00', color: '#fff', fontWeight: 900, fontSize: 15 }}>Recarregar</button>
          <button onClick={() => { window.location.href = '/'; }} style={{ marginTop: 14, marginLeft: 8, height: 44, padding: '0 18px', borderRadius: 14, border: 0, background: 'rgba(255,255,255,.15)', color: '#fff', fontWeight: 700, fontSize: 15 }}>Início</button>
        </div>
      </div>
    );
  }
}
