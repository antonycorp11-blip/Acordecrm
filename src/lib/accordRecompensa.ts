import type { Visual } from '../components/acordeland/desenho';
import { acumularProgresso } from '../components/acordeland/ranking';

export const VISUAL_PADRAO: Visual = {
  pele: '#c68642', cabelo: 1, corCabelo: '#2b2118',
  camisa: '#ff6b00', calca: '#3b2a22', olhos: 0,
};

export function visualDaVila(): Visual {
  try {
    const visual = JSON.parse(localStorage.getItem('accordland_v1') || '{}').visual;
    return visual && typeof visual.pele === 'string' ? { ...VISUAL_PADRAO, ...visual } : VISUAL_PADRAO;
  } catch { return VISUAL_PADRAO; }
}

export function registrarJogo(jogo: string, pontos: number): { xp: number; coins: number } {
  const valor = Math.max(0, Number.isFinite(pontos) ? pontos : 0);
  const xp = Math.min(60, 5 + Math.floor(valor / 10));
  const coins = Math.min(25, 2 + Math.floor(valor / 25));
  try {
    const salvo = JSON.parse(localStorage.getItem('accordland_v1') || '{}');
    const jogador = salvo && typeof salvo === 'object' && !Array.isArray(salvo) ? salvo : {};
    jogador.xp = Math.max(0, Number(jogador.xp) || 0) + xp;
    jogador.coins = Math.max(0, Number(jogador.coins) || 0) + coins;
    localStorage.setItem('accordland_v1', JSON.stringify(jogador));
    acumularProgresso({ xp });
    const antigo = JSON.parse(localStorage.getItem('accordland_historico') || '[]');
    const historico = Array.isArray(antigo) ? antigo : [];
    historico.push({ jogo, pontos: valor, em: new Date().toISOString() });
    localStorage.setItem('accordland_historico', JSON.stringify(historico.slice(-200)));
  } catch (erro) {
    console.warn('Não foi possível salvar a recompensa da vila.', erro);
  }
  return { xp, coins };
}
