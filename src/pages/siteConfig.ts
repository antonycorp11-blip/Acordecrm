export const ehDominioDoSite = () => typeof window !== 'undefined' && ['studioacorde.com', 'www.studioacorde.com'].includes(window.location.hostname.toLowerCase());

export const WHATSAPP_ESCOLA = '65996091067';
export const INSTAGRAM_ESCOLA = 'https://www.instagram.com/studio.acorde/';
export const MAPA_ESCOLA = 'https://maps.app.goo.gl/CxSPyE3inDZNsJDWA';
export const HORARIOS_OUTROS_DIAS = 'Sábado, das 8h às 12h.';

export function linkAgendar() {
  const numero = WHATSAPP_ESCOLA.replace(/\D/g, '');
  const mensagem = 'Olá! Vim pelo site e quero minha aula gratuita no Studio Acorde.';
  return numero ? `https://wa.me/55${numero}?text=${encodeURIComponent(mensagem)}` : '/cadastro?origem=site';
}
