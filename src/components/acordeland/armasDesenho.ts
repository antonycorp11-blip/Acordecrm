// Desenho pixel-art leve (puros retângulos) de armas musicais e aura do Top 5.
// Pensado para Android fraco: zero shadowBlur, zero alocação por frame.

import type { ArmaDef, Raridade } from './classes';

const CONT = '#1d120d';

const PALETA_RARIDADE: Record<
  Raridade,
  { principal: string; claro: string; escuro: string; brilho?: string }
> = {
  comum: { principal: '#cbd5e1', claro: '#f1f5f9', escuro: '#64748b' },
  incomum: { principal: '#4ade80', claro: '#bbf7d0', escuro: '#15803d' },
  rara: { principal: '#38bdf8', claro: '#bae6fd', escuro: '#0369a1', brilho: '#7dd3fc' },
  epica: { principal: '#c084fc', claro: '#f3e8ff', escuro: '#6b21a8', brilho: '#d8b4fe' },
  lendaria: { principal: '#facc15', claro: '#fef9c3', escuro: '#b45309', brilho: '#fde047' },
};

function brilhoRaridade(
  c: CanvasRenderingContext2D,
  raridade: Raridade,
  mx: number,
  my: number,
  s: number,
  agora: number,
  cxOff: number,
  cyOff: number,
  larg: number,
  alt: number,
) {
  const pal = PALETA_RARIDADE[raridade];
  if (!pal.brilho) return;
  const pulso = raridade === 'lendaria' ? 0.24 + Math.sin(agora / 190) * 0.1 : 0.2;
  c.save();
  c.globalAlpha = Math.max(0.08, pulso);
  c.fillStyle = pal.brilho;
  c.fillRect(
    Math.round(mx + cxOff * s),
    Math.round(my + cyOff * s),
    Math.max(2, Math.round(larg * s)),
    Math.max(2, Math.round(alt * s)),
  );
  c.restore();

  // Faíscas discretas em armas raras ou melhores; ouro pulsa mais forte.
  if (raridade === 'rara' || raridade === 'epica' || raridade === 'lendaria') {
    const t = agora / 240;
    const tam = Math.max(1, Math.round(1.4 * s));
    const qtd = raridade === 'lendaria' ? 3 : raridade === 'epica' ? 2 : 1;
    for (let i = 0; i < qtd; i++) {
      const a = t + i * 2.1;
      const px = mx + (cxOff + larg * 0.5 + Math.cos(a) * (larg * 0.55)) * s;
      const py = my + (cyOff + alt * 0.5 + Math.sin(a * 1.3) * (alt * 0.55)) * s;
      c.fillStyle = i % 2 === 0 ? pal.claro : pal.principal;
      c.fillRect(Math.round(px), Math.round(py), tam, tam);
    }
  }
}

export function desenharArmaInstrumento(
  c: CanvasRenderingContext2D,
  arma: ArmaDef,
  mx: number,
  my: number,
  lado: number,
  dir: number,
  atacando: boolean,
  agora: number,
  s = 1,
): void {
  const pal = PALETA_RARIDADE[arma.raridade];
  const cor = pal.principal;
  const claro = pal.claro;
  const escuro = pal.escuro;

  const R = (rx: number, ry: number, rw: number, rh: number, corFill: string) => {
    c.fillStyle = corFill;
    c.fillRect(
      Math.round(mx + rx * s),
      Math.round(my + ry * s),
      Math.max(1, Math.round(rw * s)),
      Math.max(1, Math.round(rh * s)),
    );
  };

  // Brilho de raridade atrás da arma
  brilhoRaridade(c, arma.raridade, mx, my, s, agora, lado > 0 ? -3 : -8, -13, 11, 16);

  const fmt = arma.formato;
  // armas maiores (e maiores ainda nas raridades altas) para ficarem visíveis na mão
  if (arma.classe !== 'espada') s *= ({ comum: 1.25, incomum: 1.3, rara: 1.4, epica: 1.55, lendaria: 1.7 } as Record<string, number>)[arma.raridade] || 1.3;

  // =========================================================================
  // 1) TECLAS (espada) — Teclado / Keytar / Sintetizador / Piano de Cauda
  // =========================================================================
  if (arma.classe === 'espada') {
    // Espadas-teclado GRANDES: cada formato tem comprimento, largura e silhueta próprios
    const dims: Record<string, { L: number; W: number }> = {
      teclado_compacto: { L: 16, W: 5 }, teclado_2oit: { L: 20, W: 6 }, keytar: { L: 21, W: 6 },
      sintetizador: { L: 23, W: 7 }, piano_cauda: { L: 27, W: 8 },
    };
    const { L, W } = dims[fmt] || dims.teclado_2oit;
    const horiz = atacando && (dir === 1 || dir === 3);
    // desenha a lâmina num sistema local (u = ao longo da lâmina, v = largura), depois gira
    const P = (u: number, v: number, du: number, dv: number, corFill: string) => {
      if (horiz) R(lado > 0 ? u : -u - du, v - W / 2 - 1, du, dv, corFill);
      else R(v - W / 2 + 0.5, -u - du, dv, du, corFill);
    };
    // cabo e pomo
    P(-4, W / 2 - 1, 4, 2, '#5d3519'); P(-5, W / 2 - 1.5, 1.5, 3, escuro);
    // guarda (cruzeta) — maior nas raridades altas
    const gw = W + (arma.raridade === 'lendaria' ? 6 : arma.raridade === 'epica' ? 4 : 2);
    P(-0.5, W / 2 - gw / 2 - 0.5, 2.5, gw + 1, CONT); P(0, W / 2 - gw / 2, 1.5, gw, cor);
    // corpo da lâmina
    P(1.5, -0.5, L + 1, W + 1, CONT);
    const corCorpo = fmt === 'piano_cauda' ? '#111827' : fmt === 'sintetizador' ? '#334155' : fmt === 'keytar' ? cor : escuro;
    P(2, 0, L, W, corCorpo);
    // teclas brancas com divisórias + pretas no padrão 2-3
    const tw = fmt === 'piano_cauda' ? W - 3 : W - 2;
    P(3, 1, L - 3, tw, '#f8fafc');
    for (let k = 0; k < Math.floor((L - 3) / 2); k++) P(3.8 + k * 2, 1, 0.4, tw, '#cbd5e1');
    const padrao = [1, 1, 0, 1, 1, 1, 0];
    for (let k = 0; k < Math.floor((L - 4) / 2); k++) if (padrao[k % 7]) P(4.6 + k * 2, 1, 1, tw * 0.6, '#0f172a');
    if (fmt === 'keytar') {
      // cabeça angular com botões e alça
      P(L + 1, -1.5, 4, W + 3, CONT); P(L + 1.5, -1, 3, W + 2, claro);
      P(L + 2.3, 0.5, 1, 1, '#ef4444'); P(L + 2.3, 2.5, 1, 1, '#22c55e');
      P(4, W, L - 6, 1, escuro);
    } else if (fmt === 'sintetizador') {
      // fileira de botões e cabos pendurados
      for (let k = 0; k < 4; k++) P(L - 6 + k * 1.6, W - 1.6, 1, 1, ['#f43f5e', '#facc15', '#22d3ee', '#a3e635'][k]);
      P(6, W + 0.5, 1, 3, '#f97316'); P(10, W + 0.5, 1, 4, '#22d3ee'); P(14, W + 0.5, 1, 2.5, '#a855f7');
    } else if (fmt === 'piano_cauda') {
      // tampa de piano curva na ponta, frisos dourados
      P(L + 1, -0.5, 3, W + 1, CONT); P(L + 1.5, 0, 2.5, W - 2, '#111827'); P(L + 4, 0.5, 1.5, W - 4, '#111827');
      P(2, 0, L, 0.8, claro); P(2, W - 0.8, L, 0.8, claro);
    } else {
      P(2, 0, L, 0.8, claro);
    }
    // ponta
    P(L + 1.5, 0.5, 1, W - 1, claro);
    return;
  }

  // =========================================================================
  // 2) CORDAS (arco) — Violão / Baixo / Guitarra / Flying-V / Harpa
  // =========================================================================
  if (arma.classe === 'arco') {
    const ox = lado > 0 ? -1 : -4;
    const f = lado; // 1 = aponta dir, -1 = aponta esq

    if (fmt === 'flying_v') {
      // Guitarra Flying-V roxa com pontas em V + corda luminosa
      R(ox + (f > 0 ? 1 : -1), -9.5, 3.5, 17, CONT);
      R(ox + (f > 0 ? 1.5 : -0.5), -9, 2.5, 16, cor);
      // Asas em V nas pontas
      R(ox + (f > 0 ? -1.5 : 2), -10.5, 4.5, 3.5, CONT);
      R(ox + (f > 0 ? -1 : 2.5), -10, 3.5, 2.5, claro);
      R(ox + (f > 0 ? -1.5 : 2), 5, 4.5, 3.5, CONT);
      R(ox + (f > 0 ? -1 : 2.5), 5.5, 3.5, 2.5, claro);
      // Captador central + corda brilhante
      R(ox + (f > 0 ? 2 : 0), -2.5, 2, 4, escuro);
      R(ox + (f > 0 ? -0.5 : 3.5), -8.5, 1, 15, '#f5d0fe');
    } else if (fmt === 'harpa') {
      // Harpa dourada curva com 4 cordas verticais brilhantes
      R(ox + (f > 0 ? 1.5 : -1.5), -10, 3, 18, CONT);
      R(ox + (f > 0 ? 2 : -1), -9.5, 2, 17, cor);
      // Arco superior e base da harpa
      R(ox - 2.5, -10.5, 7, 3, CONT);
      R(ox - 2, -10, 6, 2, claro);
      R(ox - 2, 6, 6, 2.5, CONT);
      R(ox - 1.5, 6.5, 5, 1.5, escuro);
      // Cordas douradas da harpa
      R(ox - 1.2, -8, 0.8, 14, '#fef9c3');
      R(ox + 0.1, -8, 0.8, 14, '#fef08a');
      R(ox + 1.3, -8, 0.8, 14, '#ffffff');
    } else if (fmt === 'guitarra') {
      // Braço de guitarra elétrica azul + captadores + cordas de aço
      R(ox + (f > 0 ? 1 : -1), -8.5, 3.5, 15, CONT);
      R(ox + (f > 0 ? 1.5 : -0.5), -8, 2.5, 14, cor);
      // Cutaways da guitarra no meio
      R(ox + (f > 0 ? 2.5 : -2), -4, 3, 6.5, CONT);
      R(ox + (f > 0 ? 3 : -1.5), -3.5, 2, 5.5, claro);
      R(ox + (f > 0 ? 1.8 : -0.2), -2, 1.5, 2.5, '#0f172a');
      // Cordas de aço
      R(ox + (f > 0 ? 0 : 3), -7.5, 1, 13, '#e0f2fe');
    } else if (fmt === 'baixo') {
      // Braço longo de baixo com headstock (4 tarraxas) e cordas grossas
      R(ox + (f > 0 ? 1 : -1), -10, 3, 18, CONT);
      R(ox + (f > 0 ? 1.5 : -0.5), -9.5, 2, 17, cor);
      // Headstock com tarraxas
      R(ox + (f > 0 ? -0.5 : 1), -11.5, 4, 3, CONT);
      R(ox + (f > 0 ? 0 : 1.5), -11, 3, 2, claro);
      R(ox + (f > 0 ? -1 : 4), -11, 1, 1, '#ffffff');
      R(ox + (f > 0 ? -1 : 4), -9.5, 1, 1, '#ffffff');
      // Base
      R(ox + (f > 0 ? -0.5 : 1), 6, 3.5, 2.5, escuro);
      // Corda grossa
      R(ox + (f > 0 ? 0 : 2.8), -9, 1.2, 15, '#dcfce7');
    } else {
      // violao (comum): arco feito de braço de violão com boca acústica e cordas
      R(ox + (f > 0 ? 1 : -1), -8, 3.5, 14, CONT);
      R(ox + (f > 0 ? 1.5 : -0.5), -7.5, 2.5, 13, cor);
      // Bojo + boca redonda de violão no centro
      R(ox + (f > 0 ? 1.5 : -1.5), -3.5, 4, 5.5, CONT);
      R(ox + (f > 0 ? 2 : -1), -3, 3, 4.5, '#b45309');
      R(ox + (f > 0 ? 2.5 : -0.5), -2, 2, 2.5, CONT);
      // Pontas do braço
      R(ox + (f > 0 ? -0.5 : 1.5), -8.5, 3, 2, escuro);
      R(ox + (f > 0 ? -0.5 : 1.5), 5, 3, 2, escuro);
      // Cordas tensas
      R(ox + (f > 0 ? 0 : 3), -7, 1, 12.5, '#fef3c7');
    }

    // Flecha-nota pronta ao atacar
    if (atacando) {
      const fx = f > 0 ? 1.5 : -8;
      R(fx, -1.5, 6.5, 1.5, claro);
      R(f > 0 ? fx + 5 : fx - 1, -2.5, 2.5, 2.5, '#fef08a');
    }
    return;
  }

  // =========================================================================
  // 3) VOZ (cajado) — Pedestal Microfone / Vintage / Megafone / Batuta / Divino
  // =========================================================================
  if (arma.classe === 'cajado') {
    const dx = atacando ? lado * 1.5 : 0;

    if (fmt === 'megafone') {
      // Haste + Megafone sônico azul apontado
      R(dx - 1, -8, 3, 13, CONT);
      R(dx - 0.5, -7.5, 2, 12, '#475569');
      // Cone do megafone
      const cx = lado > 0 ? dx - 1 : dx - 6;
      R(cx - 0.5, -13.5, 8.5, 7, CONT);
      R(cx, -13, 7.5, 6, cor);
      R(lado > 0 ? cx + 5 : cx, -14, 3, 8, CONT);
      R(lado > 0 ? cx + 5.5 : cx + 0.5, -13.5, 2, 7, claro);
      // Onda sonora saindo
      if (atacando) {
        const ox = lado > 0 ? cx + 9 : cx - 3;
        R(ox, -12, 1.5, 4, '#7dd3fc');
      }
    } else if (fmt === 'batuta') {
      // Batuta de regente arcano (haste fina elegante + ponta roxa + clave)
      R(dx - 0.5, -12, 2.5, 16, CONT);
      R(dx, -11.5, 1.5, 15, '#f8fafc');
      R(dx - 1, 0, 3.5, 3, escuro);
      // Ponta mágica brilhante com anel
      R(dx - 2.5, -15.5, 6, 5, CONT);
      R(dx - 2, -15, 5, 4, cor);
      R(dx - 1, -14, 3, 2, claro);
      R(dx + 1, -17, 2.5, 2, '#facc15');
    } else if (fmt === 'mic_vintage') {
      // Microfone vintage anos 50 (oval cromado com listras horizontais)
      R(dx - 1, -9, 3, 14, CONT);
      R(dx - 0.5, -8.5, 2, 13, '#64748b');
      R(dx - 2.5, -16, 6, 8, CONT);
      R(dx - 2, -15.5, 5, 7, cor);
      R(dx - 1.5, -14.5, 4, 1, claro);
      R(dx - 1.5, -12.5, 4, 1, escuro);
      R(dx - 1.5, -10.5, 4, 1, claro);
    } else if (fmt === 'mic_divino') {
      // Microfone coroado lendário dourado em pedestal ornamentado
      R(dx - 1, -9.5, 3, 14.5, CONT);
      R(dx - 0.5, -9, 2, 13.5, escuro);
      R(dx - 2.5, -9.5, 6, 2, cor);
      // Cápsula cristalina dourada
      R(dx - 3, -15.5, 7, 6.5, CONT);
      R(dx - 2.5, -15, 6, 5.5, cor);
      R(dx - 1.5, -14, 4, 3.5, claro);
      R(dx - 0.5, -13.5, 2, 2, '#ffffff');
      // Mini coroa no topo do microfone
      R(dx - 2.5, -18, 2, 2.5, '#facc15');
      R(dx - 0.5, -19, 2, 3.5, '#fef08a');
      R(dx + 1.5, -18, 2, 2.5, '#facc15');
    } else {
      // mic_pedestal (comum): pedestal + cabeça redonda de microfone com grade
      R(dx - 1, -9.5, 3, 14.5, CONT);
      R(dx - 0.5, -9, 2, 13.5, '#475569');
      // Cabeça redonda do microfone
      R(dx - 2.5, -15, 6, 6, CONT);
      R(dx - 2, -14.5, 5, 5, cor);
      R(dx - 2, -12.5, 5, 1, escuro); // anel da grade
      R(dx - 1, -14, 2, 1.5, claro);
    }
    return;
  }

  // =========================================================================
  // 4) BATERA (martelo) — Baqueta / Tom / Tambor de Caixa / Bumbo / Gongo
  // =========================================================================
  const dx = atacando ? lado * 2.5 : 0;

  // Cabo de baqueta/haste
  R(dx - 1, -8.5, 3, 13, CONT);
  R(dx - 0.5, -8, 2, 12, '#a16207');
  R(dx - 0.5, 0, 2, 3, '#1e293b'); // fita de grip na empunhadura

  if (fmt === 'baqueta') {
    // Baqueta gigante pesada com ponta reforçada
    R(dx - 2.5, -13.5, 6, 6, CONT);
    R(dx - 2, -13, 5, 5, cor);
    R(dx - 1.5, -12.5, 3, 2, claro);
    R(dx - 2, -9.5, 5, 1.5, escuro);
  } else if (fmt === 'tom') {
    // Cabeça de Tom-Tom com aro e pele branca
    R(dx - 4.5, -13.5, 10, 6.5, CONT);
    R(dx - 4, -13, 9, 5.5, cor);
    // Pele do tambor nas laterais
    R(dx - 4, -12, 2, 3.5, '#f8fafc');
    R(dx + 3, -12, 2, 3.5, '#f8fafc');
    // Aros metálicos
    R(dx - 2.5, -13, 1, 5.5, claro);
    R(dx + 2.5, -13, 1, 5.5, claro);
  } else if (fmt === 'tambor_caixa') {
    // Tambor de caixa azul com aros cromados e afinadores
    R(dx - 5, -14, 11, 7, CONT);
    R(dx - 4.5, -13.5, 10, 6, cor);
    // Aros superior e inferior brilhantes
    R(dx - 4.5, -13.5, 10, 1.5, claro);
    R(dx - 4.5, -9, 10, 1.5, escuro);
    // Pele lateral + afinadores
    R(dx - 4.5, -12, 2, 3, '#ffffff');
    R(dx + 3.5, -12, 2, 3, '#ffffff');
    R(dx - 1, -12, 1, 3, claro);
    R(dx + 1, -12, 1, 3, claro);
  } else if (fmt === 'bumbo') {
    // Bumbo pesado roxo gigante com aros duplos e raio
    R(dx - 5.5, -15, 12, 8.5, CONT);
    R(dx - 5, -14.5, 11, 7.5, cor);
    R(dx - 5, -14.5, 11, 1.5, claro);
    R(dx - 5, -8.5, 11, 1.5, escuro);
    // Pele central do bumbo com detalhe de trovão
    R(dx - 2.5, -12.5, 6, 4, '#f8fafc');
    R(dx - 0.5, -12, 2, 3, '#facc15');
  } else {
    // gongo (lendária): disco dourado circular com centro rubro
    R(dx - 5.5, -16.5, 12, 10.5, CONT);
    R(dx - 4.5, -17.5, 10, 12.5, CONT);
    R(dx - 5, -16, 11, 9.5, cor);
    R(dx - 4, -17, 9, 11.5, cor);
    // Brilho anelar + boss central
    R(dx - 3.5, -15.5, 8, 2, claro);
    R(dx - 2, -13, 5, 4, escuro);
    R(dx - 1, -12, 3, 2, '#ef4444');
  }
}

// Renderiza a arma centralizada dentro de um canvas pequeno para o Modal da Forja
export function desenharIconeArma(
  c: CanvasRenderingContext2D,
  arma: ArmaDef,
  w: number,
  h: number,
  agora = 0,
): void {
  c.clearRect(0, 0, w, h);
  c.imageSmoothingEnabled = false;
  const s = Math.min(w, h) / 24;
  // Ponto central ajustado por classe para caber inteiro no quadro
  let cx = w * 0.48;
  let cy = h * 0.72;
  if (arma.classe === 'arco') {
    cx = w * 0.52;
    cy = h * 0.56;
  } else if (arma.classe === 'cajado') {
    cx = w * 0.48;
    cy = h * 0.76;
  } else if (arma.classe === 'martelo') {
    cx = w * 0.48;
    cy = h * 0.78;
  }
  desenharArmaInstrumento(c, arma, cx, cy, 1, 0, false, agora, s);
}

// ===== AURA DO TOP 5 DO RANKING =====
type EstiloAura = {
  anel: string;
  part1: string;
  part2: string;
  coroa?: boolean;
};

function estiloAuraTop5(pos: number): EstiloAura | null {
  if (pos === 1) return { anel: '#facc15', part1: '#fef08a', part2: '#f59e0b', coroa: true };
  if (pos === 2) return { anel: '#e2e8f0', part1: '#ffffff', part2: '#94a3b8' };
  if (pos === 3) return { anel: '#d97706', part1: '#fed7aa', part2: '#b45309' };
  if (pos === 4 || pos === 5) return { anel: '#c084fc', part1: '#f5d0fe', part2: '#9333ea' };
  return null;
}

// Aura no chão (desenhar ANTES do boneco): disco de luz, dois anéis girando com runas e colunas de luz
export function desenharAuraBaseTop5(
  c: CanvasRenderingContext2D,
  pos: number,
  x: number,
  y: number,
  agora: number,
): void {
  const est = estiloAuraTop5(pos);
  if (!est) return;
  const forte = pos === 1 ? 1 : pos <= 3 ? 0.8 : 0.6;
  const pulso = Math.sin(agora / 240);
  const rx = 13 + pulso * 1.2, ry = 5.5 + pulso * 0.5;
  c.save();
  // disco de luz
  const g = c.createRadialGradient(x, y, 1, x, y, rx + 4);
  g.addColorStop(0, est.part1); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.globalAlpha = 0.45 * forte; c.fillStyle = g;
  c.beginPath(); c.ellipse(x, y, rx + 4, ry + 2, 0, 0, Math.PI * 2); c.fill();
  // anéis com tracejado girando em sentidos opostos (efeito de runas)
  c.globalAlpha = 0.95 * forte; c.strokeStyle = est.anel; c.lineWidth = pos === 1 ? 1.6 : 1.2;
  c.setLineDash([3, 2]); c.lineDashOffset = -agora / 60;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = est.part2; c.lineDashOffset = agora / 45;
  c.beginPath(); c.ellipse(x, y, rx - 4, ry - 1.8, 0, 0, Math.PI * 2); c.stroke();
  c.setLineDash([]);
  // colunas de luz subindo do anel
  const qtd = pos === 1 ? 6 : 4;
  for (let i = 0; i < qtd; i++) {
    const ang = agora / 900 + i * (Math.PI * 2 / qtd);
    const px = x + Math.cos(ang) * rx, py = y + Math.sin(ang) * ry;
    const h = 10 + ((agora / 18 + i * 37) % 14);
    const lg = c.createLinearGradient(px, py, px, py - h);
    lg.addColorStop(0, est.anel); lg.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalAlpha = 0.55 * forte; c.fillStyle = lg;
    c.fillRect(Math.round(px - 1), Math.round(py - h), 2, h);
  }
  c.restore();
}

// Topo (desenhar APÓS o boneco): notas e brilhos orbitando + coroa animada no 1º
export function desenharAuraTopoTop5(
  c: CanvasRenderingContext2D,
  pos: number,
  x: number,
  y: number,
  agora: number,
): void {
  const est = estiloAuraTop5(pos);
  if (!est) return;
  const qtd = pos === 1 ? 6 : pos <= 3 ? 4 : 3;
  for (let i = 0; i < qtd; i++) {
    const ang = agora / 520 + i * (Math.PI * 2 / qtd);
    const px = Math.round(x + Math.cos(ang) * 11);
    const py = Math.round(y - 12 + Math.sin(ang) * 5 - ((agora / 700 + i * .2) % 1) * 6);
    const frente = Math.sin(ang) > 0;
    c.globalAlpha = frente ? 1 : 0.55;
    c.fillStyle = i % 2 ? est.part2 : est.part1;
    if (i % 3 === 0) { // notinha
      c.fillRect(px, py, 2, 2); c.fillRect(px + 1.5, py - 4, 1, 4); c.fillRect(px + 1.5, py - 4, 2, 1);
    } else { // brilho em cruz
      c.fillRect(px, py - 1, 1, 3); c.fillRect(px - 1, py, 3, 1);
    }
  }
  c.globalAlpha = 1;
  if (est.coroa) {
    const fl = Math.sin(agora / 260) * 1.2;
    const cx = Math.round(x), cy = Math.round(y - 31 + fl);
    // halo atrás da coroa
    const g = c.createRadialGradient(cx, cy - 3, 1, cx, cy - 3, 10);
    g.addColorStop(0, 'rgba(253,224,71,.65)'); g.addColorStop(1, 'rgba(253,224,71,0)');
    c.fillStyle = g; c.fillRect(cx - 10, cy - 13, 20, 20);
    c.fillStyle = CONT;
    c.fillRect(cx - 6, cy - 4, 12, 5); c.fillRect(cx - 6, cy - 7, 3, 3); c.fillRect(cx - 1.5, cy - 8, 3, 4); c.fillRect(cx + 3, cy - 7, 3, 3);
    c.fillStyle = '#facc15';
    c.fillRect(cx - 5, cy - 3, 10, 3); c.fillRect(cx - 5, cy - 6, 2, 3); c.fillRect(cx - 1, cy - 7, 2, 4); c.fillRect(cx + 3, cy - 6, 2, 3);
    c.fillStyle = '#fef9c3'; c.fillRect(cx - 5, cy - 3, 10, 1);
    c.fillStyle = '#ef4444'; c.fillRect(cx - 0.5, cy - 2, 1.5, 1.5);
    c.fillStyle = '#22d3ee'; c.fillRect(cx - 4, cy - 2, 1.2, 1.2); c.fillRect(cx + 3, cy - 2, 1.2, 1.2);
    if (Math.sin(agora / 150) > 0.6) { c.fillStyle = '#ffffff'; c.fillRect(cx + 4, cy - 8, 1, 1); }
  } else if (pos <= 3) {
    // 2º e 3º: diadema simples flutuante
    const cy = Math.round(y - 29 + Math.sin(agora / 280));
    c.fillStyle = CONT; c.fillRect(x - 5, cy - 1, 10, 3);
    c.fillStyle = est.anel; c.fillRect(x - 4, cy, 8, 1.2); c.fillRect(x - 0.5, cy - 2, 1.2, 2);
  }
}
