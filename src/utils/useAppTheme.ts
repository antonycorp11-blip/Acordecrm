import { useEffect, useState } from 'react';

export type AppTheme = 'light' | 'dark';

const STORAGE_KEY = 'acorde_app_theme';

function savedTheme(): AppTheme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function useAppTheme() {
  const [choice, setChoice] = useState<AppTheme | null>(savedTheme);
  const [systemTheme, setSystemTheme] = useState<AppTheme>(() =>
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystemTheme(media.matches ? 'dark' : 'light');
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const setTheme = (theme: AppTheme | null) => {
    setChoice(theme);
    try {
      if (theme) localStorage.setItem(STORAGE_KEY, theme);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // O tema continua funcionando enquanto a tela estiver aberta.
    }
  };

  const theme = choice || systemTheme;

  // Pinta o fundo da página e a barra do navegador com a cor do app
  // (evita faixas brancas em cima e embaixo no iPhone/Android)
  useEffect(() => {
    const cor = theme === 'dark' ? '#1a0f0a' : '#fff8f6';
    const html = document.documentElement, body = document.body;
    const antes = { html: html.style.background, body: body.style.background };
    html.style.background = cor; body.style.background = cor;
    const meta = document.querySelector('meta[name="theme-color"]');
    const metaAntes = meta?.getAttribute('content') || '';
    meta?.setAttribute('content', cor);
    return () => {
      html.style.background = antes.html; body.style.background = antes.body;
      if (meta && metaAntes) meta.setAttribute('content', metaAntes);
    };
  }, [theme]);

  return { theme, choice, setTheme };
}
