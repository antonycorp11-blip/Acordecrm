// Telão de LED estilo estádio na praça principal da Accord Land.
// O conteúdo (moldura, pés, título e TOP 5) é desenhado num canvas fora da tela
// e só é redesenhado quando os dados do ranking mudam, mantendo o jogo leve.

import { formatarNomeCurto, formatarXpCompacto, type AlunoRanking } from './ranking';

// Posição na praça (quadrante sudeste, perto da fonte, fora das ruas e caminhos)
export const TELAO_X = 755;
export const TELAO_Y = 512;
export const TELAO_W = 96;
export const TELAO_H = 69;
export const TELAO_PE_Y = 576;

const ESCALA = 2; // canvas offscreen 192x138 para texto nítido
const CW = TELAO_W * ESCALA;
const CH = TELAO_H * ESCALA;

const MEDALHAS = ['🥇', '🥈', '🥉', '4º', '5º'];

export function estaPertoDoTelao(x: number, y: number): boolean {
  const cx = Math.max(TELAO_X, Math.min(x, TELAO_X + TELAO_W));
  const cy = Math.max(TELAO_Y + 16, Math.min(y, TELAO_PE_Y));
  return Math.hypot(x - cx, y - cy) < 28;
}

export function criarCanvasTelao(): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = CW;
  cv.height = CH;
  return cv;
}

export function atualizarCanvasTelao(
  cv: HTMLCanvasElement,
  ranking: AlunoRanking[],
  carregando: boolean,
): void {
  const c = cv.getContext('2d');
  if (!c) return;

  c.clearRect(0, 0, CW, CH);

  // Sombra no chão sob os pés
  c.fillStyle = 'rgba(0,0,0,0.34)';
  c.fillRect(16, 130, CW - 32, 7);

  // Estrutura metálica inferior (pés + barra transversal)
  // Barra transversal entre os pés
  c.fillStyle = '#0e0f17';
  c.fillRect(38, 121, CW - 76, 7);
  c.fillStyle = '#334155';
  c.fillRect(40, 122, CW - 80, 4);
  c.fillStyle = '#64748b';
  c.fillRect(40, 122, CW - 80, 1);

  // Dois pés estilo estádio
  const desenharPe = (px: number) => {
    c.fillStyle = '#0e0f17';
    c.fillRect(px - 2, 118, 16, 17);
    c.fillRect(px - 7, 131, 26, 6);
    c.fillStyle = '#475569';
    c.fillRect(px, 119, 12, 14);
    c.fillStyle = '#94a3b8';
    c.fillRect(px + 2, 119, 3, 14);
    c.fillStyle = '#334155';
    c.fillRect(px - 5, 132, 22, 4);
    c.fillStyle = '#64748b';
    c.fillRect(px - 5, 132, 22, 1);
  };
  desenharPe(28);
  desenharPe(CW - 40);

  // Barra superior de holofotes do estádio
  c.fillStyle = '#0e0f17';
  c.fillRect(24, 0, CW - 48, 7);
  c.fillStyle = '#334155';
  c.fillRect(26, 1, CW - 52, 5);
  c.fillStyle = '#64748b';
  c.fillRect(26, 1, CW - 52, 1);

  // Moldura externa do telão (gabinete metálico escuro)
  c.fillStyle = '#0b0d14';
  c.fillRect(0, 6, CW, 114);
  c.fillStyle = '#1e2436';
  c.fillRect(2, 8, CW - 4, 110);
  // Chanfro metálico superior e inferior
  c.fillStyle = '#475569';
  c.fillRect(2, 8, CW - 4, 2);
  c.fillStyle = '#0f1320';
  c.fillRect(2, 116, CW - 4, 2);

  // Parafusos nos 4 cantos da moldura
  c.fillStyle = '#94a3b8';
  c.fillRect(4, 10, 2, 2);
  c.fillRect(CW - 6, 10, 2, 2);
  c.fillRect(4, 114, 2, 2);
  c.fillRect(CW - 6, 114, 2, 2);

  // Filete dourado luminoso ao redor da tela LED
  c.fillStyle = '#f59e0b';
  c.fillRect(6, 12, CW - 12, 102);
  c.fillStyle = '#fde047';
  c.fillRect(6, 12, CW - 12, 1);

  // Fundo interno da tela LED
  const sx = 8;
  const sy = 14;
  const sw = CW - 16; // 176
  const sh = 98;
  const gradFundo = c.createLinearGradient(sx, sy, sx, sy + sh);
  gradFundo.addColorStop(0, '#0d152b');
  gradFundo.addColorStop(1, '#070b16');
  c.fillStyle = gradFundo;
  c.fillRect(sx, sy, sw, sh);

  // Cabeçalho do telão
  const gradCab = c.createLinearGradient(sx, sy, sx + sw, sy);
  gradCab.addColorStop(0, '#5c2b06');
  gradCab.addColorStop(0.5, '#92400e');
  gradCab.addColorStop(1, '#5c2b06');
  c.fillStyle = gradCab;
  c.fillRect(sx, sy, sw, 18);
  c.fillStyle = '#fbbf24';
  c.fillRect(sx, sy + 18, sw, 1);

  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '900 10.5px sans-serif';
  c.fillStyle = '#1d120d';
  c.fillText('🏆 RANKING DA ESCOLA', CW / 2 + 1, sy + 10, sw - 8);
  c.fillStyle = '#fef08a';
  c.fillText('🏆 RANKING DA ESCOLA', CW / 2, sy + 9, sw - 8);

  // Corpo: TOP 5
  const top5 = ranking.slice(0, 5);
  if (top5.length === 0) {
    c.font = 'bold 10px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = carregando ? '#93c5fd' : '#cbd5e1';
    c.fillText(carregando ? 'Carregando...' : 'Sem ranking ainda', CW / 2, sy + 58, sw - 12);
  } else {
    const inicioY = sy + 21;
    const altLinha = 15;

    for (let i = 0; i < 5; i++) {
      const ry = inicioY + i * altLinha;
      const item = top5[i];
      if (!item) break;

      if (i === 0) c.fillStyle = 'rgba(250, 204, 21, 0.18)';
      else if (i === 1) c.fillStyle = 'rgba(226, 232, 240, 0.12)';
      else if (i === 2) c.fillStyle = 'rgba(251, 146, 60, 0.14)';
      else c.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.08)' : 'rgba(15, 23, 42, 0.35)';
      c.fillRect(sx + 2, ry, sw - 4, altLinha - 1);

      const cy = ry + altLinha / 2;

      // Posição (🥇🥈🥉 4º 5º)
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (i < 3) {
        c.font = '10.5px sans-serif';
        c.fillStyle = '#ffffff';
      } else {
        c.font = '900 9.5px sans-serif';
        c.fillStyle = '#93c5fd';
      }
      c.fillText(MEDALHAS[i], sx + 12, cy);

      // Nome (primeiro nome + inicial do sobrenome)
      c.textAlign = 'left';
      c.font = i === 0 ? '900 10px sans-serif' : 'bold 10px sans-serif';
      c.fillStyle = i === 0 ? '#fef08a' : i < 3 ? '#ffffff' : '#e2e8f0';
      c.fillText(formatarNomeCurto(item.nome), sx + 24, cy, 94);

      // XP
      c.textAlign = 'right';
      c.font = '900 9.5px sans-serif';
      c.fillStyle = i === 0 ? '#fde047' : '#7dd3fc';
      c.fillText(`${formatarXpCompacto(item.xp)} XP`, sx + sw - 4, cy, 52);
    }
  }

  // Linhas sutis de matriz LED (scanlines)
  c.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let y = sy; y < sy + sh; y += 3) {
    c.fillRect(sx, y, sw, 1);
  }

  // Reflexo discreto no canto superior esquerdo da tela
  c.fillStyle = 'rgba(255, 255, 255, 0.05)';
  c.fillRect(sx + 2, sy + 2, 46, 10);

  // Restaura alinhamento padrão
  c.textAlign = 'start';
  c.textBaseline = 'alphabetic';
}

export function desenharTelaoNoMapa(
  c: CanvasRenderingContext2D,
  cv: HTMLCanvasElement,
  agora: number,
  perto: boolean,
): void {
  // Brilho suave ao redor do painel (sem shadowBlur para ficar leve em Android fraco)
  const pulso = 0.08 + Math.sin(agora / 500) * 0.03;
  c.fillStyle = `rgba(255, 204, 34, ${pulso.toFixed(3)})`;
  c.fillRect(TELAO_X - 2, TELAO_Y + 1, TELAO_W + 4, 61);

  // Copia o canvas pré-renderizado com suavização apenas para o texto ficar legível
  c.save();
  c.imageSmoothingEnabled = true;
  c.drawImage(cv, TELAO_X, TELAO_Y, TELAO_W, TELAO_H);
  c.restore();

  // Luzinhas de estádio piscando no topo do telão
  const fase = Math.floor(agora / 450);
  for (let i = 0; i < 5; i++) {
    const acesa = (fase + i) % 2 === 0;
    c.fillStyle = acesa ? '#fef08a' : '#f59e0b';
    c.fillRect(TELAO_X + 18 + i * 14, TELAO_Y + 1, 3, 2);
  }

  // Indicador flutuante quando o jogador se aproxima
  if (perto) {
    const fl = Math.sin(agora / 180) * 2;
    const cx = TELAO_X + TELAO_W / 2;
    const ay = TELAO_Y - 6 + fl;
    c.fillStyle = '#1d120d';
    c.fillRect(cx - 8, ay - 9, 16, 11);
    c.fillStyle = '#ffcc22';
    c.fillRect(cx - 7, ay - 8, 14, 9);
    c.font = 'bold 7px sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#1d120d';
    c.fillText('🏆', cx, ay - 1);
  }
}

export function desenharBrilhoTelaoNoite(
  c: CanvasRenderingContext2D,
  cv: HTMLCanvasElement,
  forcaLuz: number,
  bonito: boolean,
): void {
  const fl = Math.max(0, Math.min(1, forcaLuz));
  if (fl <= 0.05) return;

  // Halo luminoso do telão à noite
  if (bonito) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = `rgba(255, 200, 80, ${(0.14 * fl).toFixed(3)})`;
    c.fillRect(TELAO_X - 8, TELAO_Y - 2, TELAO_W + 16, 68);
    c.restore();
  } else {
    c.fillStyle = `rgba(255, 210, 95, ${(0.12 * fl).toFixed(3)})`;
    c.fillRect(TELAO_X - 4, TELAO_Y, TELAO_W + 8, 63);
  }

  // Mantém a tela LED acesa e legível mesmo durante a noite
  c.save();
  c.globalAlpha = 0.72 * fl;
  c.imageSmoothingEnabled = true;
  c.drawImage(cv, 8, 14, CW - 16, 98, TELAO_X + 4, TELAO_Y + 7, TELAO_W - 8, 49);
  c.restore();
}
