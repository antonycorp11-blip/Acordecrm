import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
const root = createRoot(document.getElementById('root')!);
const isSite = ['studioacorde.com', 'www.studioacorde.com'].includes(location.hostname.toLowerCase()) && location.pathname === '/';
const isSitePreview = location.pathname === '/site' || location.pathname === '/site/';

if (isSite || isSitePreview) {
  import('./pages/SiteEscola').then(({ default: SiteEscola }) => {
    root.render(<StrictMode><SiteEscola /></StrictMode>);
  });
} else {
  const originalFetch = window.fetch;
  window.fetch = async (...args) => {
    const [resource, config] = args;
    const token = localStorage.getItem('acorde_token');
    if (token && typeof resource === 'string' && resource.startsWith('/api/')) {
      const headers = new Headers(config?.headers);
      headers.set('Authorization', `Bearer ${token}`);
      return originalFetch(resource, { ...config, headers });
    }
    return originalFetch(...args);
  };
  import('./utils/campoLegivel').then(({ iniciarGuardaLegibilidade }) => iniciarGuardaLegibilidade());
  window.addEventListener('vite:preloadError', () => {
    if (!sessionStorage.getItem('recarregou_erro')) { sessionStorage.setItem('recarregou_erro', '1'); window.location.reload(); }
  });
  Promise.all([import('./App'), import('./components/ProtecaoErro')]).then(([{ default: App }, { ProtecaoErro }]) => {
    root.render(<StrictMode><ProtecaoErro><App /></ProtecaoErro></StrictMode>);
  });
}
