import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { VisorAfinacaoApp } from '../components/visorAfinacao/VisorAfinacaoApp';

/** Página aberta por link (sem login): /visor ou /visor?e=<link do exercício>. */
export default function VisorPublico() {
  const [params] = useSearchParams();
  const token = params.get('e');
  React.useEffect(() => { document.title = 'Visor de afinação · Estúdio Acorde'; }, []);
  return <VisorAfinacaoApp modo="publico" tokenPublico={token} onFechar={() => { window.location.href = '/'; }} />;
}
