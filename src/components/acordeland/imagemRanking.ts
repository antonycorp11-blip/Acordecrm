// Gera uma imagem (PNG) com os 4 painéis de ranking da Accord Land para compartilhar nos grupos da escola.
// Cada painel mostra o top 5 e o boneco do 1º colocado. Tudo desenhado em código.

import { desenharBoneco, type Visual } from './desenho';
import { aguardarPersonagensLpc, desenharPersonagemLpc } from './personagemLpc';
import { desenharIcone } from './icones';
import { TELOES } from './telao';
import type { AbaRanking, ItemRanking, RankingsAccordLand } from './ranking';

const W = 1080, H = 1350;

const valorDe = (aba: AbaRanking, i: ItemRanking) =>
  aba === 'xp' ? `${i.xp.toLocaleString('pt-BR')} XP` : aba === 'kills' ? `${i.kills.toLocaleString('pt-BR')} abates` : aba === 'pvp' ? `${i.pvp.toLocaleString('pt-BR')} vitórias` : `${i.poder.toLocaleString('pt-BR')} de poder`;

const VISUAL_PADRAO: Visual = { pele: '#f1c27d', cabelo: 1, corCabelo: '#3b2a1e', camisa: '#ef4444', calca: '#1f2937', olhos: 0 };

function visualValido(v: unknown): Visual {
  if (!v || typeof v !== 'object') return VISUAL_PADRAO;
  const x = v as Partial<Visual>;
  if (typeof x.pele !== 'string' || typeof x.camisa !== 'string') return VISUAL_PADRAO;
  return { ...VISUAL_PADRAO, ...x } as Visual;
}

function cortar(c: CanvasRenderingContext2D, t: string, max: number) {
  if (c.measureText(t).width <= max) return t;
  let s = t;
  while (s.length > 1 && c.measureText(s + '…').width > max) s = s.slice(0, -1);
  return s + '…';
}

function painel(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, aba: AbaRanking, lista: ItemRanking[]) {
  const def = TELOES.find(t => t.id === aba) || TELOES[0];
  // moldura
  c.fillStyle = '#1d120d'; c.fillRect(x - 6, y - 6, w + 12, h + 12);
  c.fillStyle = def.corBorda; c.fillRect(x - 3, y - 3, w + 6, h + 6);
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, def.corCab1); g.addColorStop(1, '#120c09');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  // cabeçalho
  c.fillStyle = def.corCab2; c.fillRect(x, y, w, 64);
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y, w, 6);
  desenharIcone(c, def.icone, x + 18, y + 14, 36);
  c.fillStyle = def.corTitulo; c.font = '900 30px Arial, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(def.titulo, x + 66, y + 33);

  const top = lista.slice(0, 5);
  // 1º colocado em destaque com o boneco
  const ax = x + 20, ay = y + 82, aw = w - 40, ah = 230;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(ax, ay, aw, ah);
  const luz = c.createRadialGradient(ax + 110, ay + 150, 10, ax + 110, ay + 150, 130);
  luz.addColorStop(0, 'rgba(255,230,120,.55)'); luz.addColorStop(1, 'rgba(255,230,120,0)');
  c.fillStyle = luz; c.fillRect(ax, ay, 230, ah);
  if (top[0]) {
    c.imageSmoothingEnabled = false;
    const v = visualValido((top[0] as ItemRanking & { visual?: unknown }).visual);
    if (!desenharPersonagemLpc(c, v, undefined, ax + 110, ay + 210, 0, 0, false, 6)) desenharBoneco(c, v, ax + 110, ay + 210, 0, 0, 6);
    desenharIcone(c, 'coroa', ax + 85, ay + 12, 50);
    c.textAlign = 'left';
    c.fillStyle = '#fde047'; c.font = '900 26px Arial, sans-serif';
    c.fillText('1º LUGAR', ax + 230, ay + 50);
    c.fillStyle = '#ffffff'; c.font = '900 34px Arial, sans-serif';
    c.fillText(cortar(c, top[0].nome, aw - 250), ax + 230, ay + 100);
    c.fillStyle = def.corValor; c.font = '800 28px Arial, sans-serif';
    c.fillText(valorDe(aba, top[0]), ax + 230, ay + 145);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.font = '700 22px Arial, sans-serif';
    c.fillText(`Nível ${top[0].nivel}`, ax + 230, ay + 185);
  } else {
    c.fillStyle = 'rgba(255,255,255,.6)'; c.font = '700 26px Arial, sans-serif'; c.textAlign = 'center';
    c.fillText('Ninguém ainda. Seja o primeiro!', ax + aw / 2, ay + ah / 2);
  }
  // 2º ao 5º
  const medalhas = ['medalha_prata', 'medalha_bronze'];
  for (let i = 1; i < 5; i++) {
    const ly = ay + ah + 14 + (i - 1) * 50;
    c.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.03)';
    c.fillRect(ax, ly, aw, 44);
    const it = top[i];
    if (i <= 2) desenharIcone(c, medalhas[i - 1], ax + 10, ly + 6, 32);
    else { c.fillStyle = '#93c5fd'; c.font = '900 24px Arial, sans-serif'; c.textAlign = 'center'; c.fillText(`${i + 1}º`, ax + 26, ly + 23); }
    if (!it) continue;
    c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.font = '800 24px Arial, sans-serif';
    c.fillText(cortar(c, it.nome, aw - 260), ax + 56, ly + 23);
    c.textAlign = 'right'; c.fillStyle = def.corValor; c.font = '800 22px Arial, sans-serif';
    c.fillText(valorDe(aba, it), ax + aw - 12, ly + 23);
  }
}

export async function gerarImagemRanking(rankings: RankingsAccordLand): Promise<Blob> {
  await aguardarPersonagensLpc((['xp', 'poder', 'kills', 'pvp'] as AbaRanking[]).map(aba => visualValido(rankings[aba]?.[0]?.visual)));
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!;
  // fundo noite estrelada com chão de grama em pixel
  const fundo = c.createLinearGradient(0, 0, 0, H);
  fundo.addColorStop(0, '#1e1035'); fundo.addColorStop(0.6, '#2a1b12'); fundo.addColorStop(1, '#14100d');
  c.fillStyle = fundo; c.fillRect(0, 0, W, H);
  let s = 7;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 90; i++) { c.fillStyle = rnd() > .7 ? '#fde68a' : '#ffffff'; c.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * 170), 3, 3); }
  // título
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#78350f'; c.font = '900 76px Arial, sans-serif'; c.fillText('ACCORD LAND', W / 2 + 4, 74);
  c.fillStyle = '#fcd34d'; c.fillText('ACCORD LAND', W / 2, 70);
  desenharIcone(c, 'trofeu', 110, 38, 64); desenharIcone(c, 'trofeu', W - 174, 38, 64);
  const hoje = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Cuiaba', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
  c.fillStyle = '#fef3c7'; c.font = '800 30px Arial, sans-serif';
  c.fillText(`Ranking geral · ${hoje}`, W / 2, 132);

  const m = 36, gap = 30, pw = (W - m * 2 - gap) / 2, ph = 535, y0 = 178;
  const ordem: AbaRanking[] = ['xp', 'poder', 'kills', 'pvp'];
  ordem.forEach((aba, k) => painel(c, m + (k % 2) * (pw + gap), y0 + Math.floor(k / 2) * (ph + gap), pw, ph, aba, rankings[aba] || []));

  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '800 28px Arial, sans-serif'; c.textAlign = 'center';
  c.fillText('Studio Acorde · Quem vai ser o próximo 1º lugar?', W / 2, H - 26);

  return await new Promise<Blob>((ok, erro) => cv.toBlob(b => (b ? ok(b) : erro(new Error('Falha ao gerar imagem'))), 'image/png'));
}

/** Compartilha (celular) ou baixa a imagem. */
export async function compartilharOuBaixar(blob: Blob) {
  const nome = `ranking-accord-land-${new Date().toISOString().slice(0, 10)}.png`;
  const arquivo = new File([blob], nome, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [arquivo] })) {
    try { await nav.share({ files: [arquivo], title: 'Ranking Accord Land' }); return; } catch { /* cancelou: baixa */ }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
