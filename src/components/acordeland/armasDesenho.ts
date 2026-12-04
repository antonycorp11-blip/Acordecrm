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

  // =========================================================================
  // 1) TECLAS (espada) — Teclado / Keytar / Sintetizador / Piano de Cauda
  // =========================================================================
  if (arma.classe === 'espada') {
    const dx = atacando ? lado * 2 : 0;
    const horiz = atacando && (dir === 1 || dir === 3);

    if (horiz) {
      // Golpe horizontal mostrando teclas brancas e pretas na lâmina!
      const lx = lado > 0 ? 0 : -13;
      R(lx - 1, -3.5, 14, 6, CONT);
      R(lx, -3, 13, 5, cor);
      // Teclas brancas
      R(lx + 1, -2, 11, 3, '#ffffff');
      // Divisórias e teclas pretas
      for (let i = 0; i < 4; i++) {
        R(lx + 2 + i * 2.5, -2, 1.2, 1.8, '#111827');
      }
      R(lado > 0 ? -2 : 0, -2, 2.5, 3, escuro);
      return;
    }

    // Cabo / empunhadura
    R(dx - 1, -0.5, 3, 3.5, '#5d3519');

    if (fmt === 'keytar') {
      // Keytar angular com braço inclinado + teclas brancas e pretas
      R(dx - 2, -2, 6, 3, CONT);
      R(dx - 1.5, -1.5, 5, 2, escuro);
      // Corpo angular
      R(dx - 2.5, -11, 6.5, 10, CONT);
      R(dx - 2, -10.5, 5.5, 9, cor);
      R(dx + (lado > 0 ? 2 : -4.5), -13, 3, 5, CONT);
      R(dx + (lado > 0 ? 2.5 : -4), -12.5, 2, 4, claro);
      // Teclas brancas + pretas visíveis
      R(dx - 1.5, -9.5, 3.8, 7.5, '#ffffff');
      R(dx - 1.5, -9, 2, 1, '#111827');
      R(dx - 1.5, -7, 2, 1, '#111827');
      R(dx - 1.5, -5, 2, 1, '#111827');
      R(dx - 1.5, -3, 2, 1, '#111827');
    } else if (fmt === 'sintetizador') {
      // Sintetizador largo com knobs luminosos + 2 fileiras de teclas
      R(dx - 3.5, -12.5, 8, 12, CONT);
      R(dx - 3, -12, 7, 11, cor);
      R(dx - 3, -12, 7, 2.5, escuro);
      // Knobs/botões brilhantes no topo
      R(dx - 2, -11.5, 1.2, 1.2, '#38bdf8');
      R(dx, -11.5, 1.2, 1.2, '#facc15');
      R(dx + 2, -11.5, 1.2, 1.2, '#f472b6');
      // Teclas brancas e pretas
      R(dx - 2, -9, 5, 7.5, '#ffffff');
      for (let ky = -8.5; ky <= -2.5; ky += 2) {
        R(dx - 2, ky, 2.4, 1, '#111827');
      }
    } else if (fmt === 'piano_cauda') {
      // Piano de cauda em miniatura com tampa dourada erguida + teclas
      R(dx - 3, -2, 7, 2.5, CONT);
      R(dx - 2.5, -1.5, 6, 1.5, escuro);
      // Corpo curvo da cauda
      R(dx - 3.5, -13.5, 8.5, 12, CONT);
      R(dx - 3, -13, 7.5, 11, cor);
      // Tampa aberta (asa)
      R(dx + (lado > 0 ? 2.5 : -5.5), -14, 3.5, 9, CONT);
      R(dx + (lado > 0 ? 3 : -5), -13.5, 2.5, 8, claro);
      // Teclas brancas + pretas
      R(dx - 2, -11.5, 4.5, 8.5, '#ffffff');
      R(dx - 2, -11, 2.3, 1.1, '#111827');
      R(dx - 2, -9, 2.3, 1.1, '#111827');
      R(dx - 2, -6.5, 2.3, 1.1, '#111827');
      R(dx - 2, -4.5, 2.3, 1.1, '#111827');
    } else if (fmt === 'teclado_compacto') {
      // Escaleta / teclado fino com bocal lateral
      R(dx - 2, -11.5, 5, 11, CONT);
      R(dx - 1.5, -11, 4, 10, cor);
      R(dx + (lado > 0 ? 2 : -3.5), -2.5, 2, 1.5, claro);
      R(dx - 1, -10, 3, 8, '#ffffff');
      R(dx - 1, -9.5, 1.5, 1, '#111827');
      R(dx - 1, -7.5, 1.5, 1, '#111827');
      R(dx - 1, -5.5, 1.5, 1, '#111827');
      R(dx - 1, -3.5, 1.5, 1, '#111827');
    } else {
      // teclado_2oit (comum): lâmina reta de 2 oitavas
      R(dx - 2.5, -12, 5.5, 11.5, CONT);
      R(dx - 2, -11.5, 4.5, 10.5, cor);
      R(dx - 1.5, -10.5, 3.5, 8.5, '#ffffff');
      R(dx - 1.5, -10, 1.8, 1, '#111827');
      R(dx - 1.5, -8, 1.8, 1, '#111827');
      R(dx - 1.5, -5.5, 1.8, 1, '#111827');
      R(dx - 1.5, -3.5, 1.8, 1, '#111827');
    }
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

// Anel luminoso leve no chão sob os pés do personagem (desenhar ANTES do boneco)
export function desenharAuraBaseTop5(
  c: CanvasRenderingContext2D,
  pos: number,
  x: number,
  y: number,
  agora: number,
): void {
  const est = estiloAuraTop5(pos);
  if (!est) return;
  const pulso = Math.sin(agora / 220) * 1.3;
  const rx = 9.5 + pulso;
  const ry = 4.2 + pulso * 0.45;

  c.save();
  c.globalAlpha = 0.24;
  c.fillStyle = est.anel;
  c.beginPath();
  c.ellipse(x, y - 0.5, rx, ry, 0, 0, Math.PI * 2);
  c.fill();

  c.globalAlpha = 0.82;
  c.strokeStyle = est.anel;
  c.lineWidth = pos === 1 ? 1.8 : 1.3;
  c.beginPath();
  c.ellipse(x, y - 0.5, rx, ry, 0, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

// Partículas sutis + coroa dourada para 1º lugar (desenhar APÓS o boneco)
export function desenharAuraTopoTop5(
  c: CanvasRenderingContext2D,
  pos: number,
  x: number,
  y: number,
  agora: number,
): void {
  const est = estiloAuraTop5(pos);
  if (!est) return;

  // 3 partículas leves subindo/orbitando ao redor do personagem
  const t = agora / 340;
  const qtd = pos === 1 ? 4 : 3;
  for (let i = 0; i < qtd; i++) {
    const fase = (t + i * (6.28 / qtd)) % 6.28;
    const cicloY = ((agora / 900 + i * 0.33) % 1);
    const px = Math.round(x + Math.cos(fase) * 8.5);
    const py = Math.round(y - 2 - cicloY * 22);
    c.fillStyle = i % 2 === 0 ? est.part1 : est.part2;
    c.fillRect(px, py, 1.5, 1.5);
  }

  // Coroa dourada flutuante para o 1º lugar
  if (est.coroa) {
    const fl = Math.sin(agora / 260) * 1.1;
    const cx = Math.round(x);
    const cy = Math.round(y - 29 + fl);
    c.fillStyle = CONT;
    c.fillRect(cx - 5, cy - 4, 10, 5);
    c.fillRect(cx - 5, cy - 6, 3, 2);
    c.fillRect(cx - 1.5, cy - 7, 3, 3);
    c.fillRect(cx + 2, cy - 6, 3, 2);

    c.fillStyle = '#facc15';
    c.fillRect(cx - 4, cy - 3, 8, 3);
    c.fillRect(cx - 4, cy - 5, 2, 2);
    c.fillRect(cx - 1, cy - 6, 2, 3);
    c.fillRect(cx + 2, cy - 5, 2, 2);

    c.fillStyle = '#fef9c3';
    c.fillRect(cx - 1, cy - 5, 1, 2);
    c.fillStyle = '#ef4444';
    c.fillRect(cx - 0.5, cy - 2, 1.5, 1.5);
  }
}
