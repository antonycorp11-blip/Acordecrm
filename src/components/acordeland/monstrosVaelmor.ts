import type { Monstro, TipoMonstroId } from './monstros';

type Sprite = { arquivo: string; w: number; h: number; colunas: number; linhas: number };
type Entrada = { img: HTMLImageElement; estado: 'carregando' | 'pronta' | 'falhou'; uso: number };

const BASE = '/accordland/vaelmor/';
const SPRITES: Record<TipoMonstroId, Sprite> = {
  slime_nota: { arquivo: 'slime', w: 16, h: 16, colunas: 5, linhas: 1 },
  morcego_nota: { arquivo: 'fox', w: 16, h: 16, colunas: 4, linhas: 1 },
  lobo_corda: { arquivo: 'wolf', w: 16, h: 16, colunas: 5, linhas: 1 },
  cogumelo_tambor: { arquivo: 'slime', w: 16, h: 16, colunas: 5, linhas: 1 },
  sapo_sopro: { arquivo: 'lizard', w: 16, h: 16, colunas: 4, linhas: 1 },
  escorpiao_metronomo: { arquivo: 'scorpion', w: 16, h: 16, colunas: 5, linhas: 1 },
  espectro_areia: { arquivo: 'wraith', w: 34, h: 64, colunas: 24, linhas: 4 },
  yeti_baixo: { arquivo: 'bear', w: 24, h: 24, colunas: 5, linhas: 1 },
  cristal_eco: { arquivo: 'spider', w: 16, h: 16, colunas: 5, linhas: 1 },
  cofre_maestro: { arquivo: 'golem', w: 24, h: 24, colunas: 5, linhas: 1 },
  triangulo_baiao: { arquivo: 'boar', w: 16, h: 16, colunas: 5, linhas: 1 },
  sanfona_baiao: { arquivo: 'fox', w: 16, h: 16, colunas: 4, linhas: 1 },
  sintetizador_pop: { arquivo: 'spider', w: 16, h: 16, colunas: 5, linhas: 1 },
  refrain_pop: { arquivo: 'fox', w: 16, h: 16, colunas: 4, linhas: 1 },
  amplificador_rock: { arquivo: 'bandit', w: 48, h: 48, colunas: 16, linhas: 4 },
  pentatonica_rock: { arquivo: 'wolf', w: 16, h: 16, colunas: 5, linhas: 1 },
  blue_note: { arquivo: 'wraith', w: 34, h: 64, colunas: 24, linhas: 4 },
  shuffle_blues: { arquivo: 'bear', w: 24, h: 24, colunas: 5, linhas: 1 },
  contratempo_reggae: { arquivo: 'boar', w: 16, h: 16, colunas: 5, linhas: 1 },
  baixo_reggae: { arquivo: 'golem', w: 24, h: 24, colunas: 5, linhas: 1 },
  setima_bossa: { arquivo: 'lizard', w: 16, h: 16, colunas: 4, linhas: 1 },
  sincopa_bossa: { arquivo: 'spider', w: 16, h: 16, colunas: 5, linhas: 1 },
  bandolim_choro: { arquivo: 'fox', w: 16, h: 16, colunas: 4, linhas: 1 },
  contracanto_choro: { arquivo: 'wolf', w: 16, h: 16, colunas: 5, linhas: 1 },
};

const cache = new Map<string, Entrada>();
function imagem(arquivo: string): HTMLImageElement | null {
  let e = cache.get(arquivo);
  if (!e) {
    const img = new Image();
    e = { img, estado: 'carregando', uso: performance.now() };
    cache.set(arquivo, e);
    const entrada = e;
    img.onload = () => { entrada.estado = 'pronta'; window.dispatchEvent(new Event('accordland_lpc_carregado')); };
    img.onerror = () => { entrada.estado = 'falhou'; };
    img.src = `${BASE}${arquivo}.png`;
  }
  e.uso = performance.now();
  if (cache.size > 20) {
    const velho = [...cache].sort((a, b) => a[1].uso - b[1].uso)[0];
    if (velho && velho[0] !== arquivo) cache.delete(velho[0]);
  }
  return e.estado === 'pronta' ? e.img : null;
}

const BOSS_SPRITES: Record<string, string> = {
  dragao_eco: 'dragon', golem_silencio: 'colossus', rainha_desafinada: 'hydra',
  rei_zabumba: 'mammoth', diva_refrao: 'hydra', colosso_riff: 'colossus',
  lamento_blue_note: 'dragon', guardiao_contratempo: 'scorpion', aurora_setima: 'hydra',
  mestre_contracanto: 'mammoth', maestro_caos: 'dragon', sinfonia_fantasma: 'hydra',
  tita_percussao: 'mammoth', maestro_sincopa_raid: 'colossus',
};

/** Arte Vaelmor animada dos chefes; devolve falso enquanto a folha carrega. */
export function desenharBossVaelmor(
  c: CanvasRenderingContext2D, bossId: string, x: number, y: number, agora: number,
  hit: boolean, furia: boolean, tamanho: number, inverter: boolean,
): boolean {
  const arquivo = BOSS_SPRITES[bossId] || 'dragon';
  const img = imagem(`bosses/${arquivo}`);
  if (!img) return false;
  const frame = Math.floor(agora / (furia ? 95 : 145)) % 16;
  const w = tamanho * (4 / 3);
  const h = tamanho;
  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(Math.round(x), Math.round(y));
  if (inverter) c.scale(-1, 1);
  if (hit) c.filter = 'brightness(0) invert(1)';
  else if (furia) c.filter = 'saturate(1.35) brightness(1.08)';
  c.drawImage(img, (frame % 4) * 160, Math.floor(frame / 4) * 120, 160, 120, -w / 2, -h, w, h);
  c.restore();
  return true;
}

/** Desenha a arte Vaelmor; retorna falso até a imagem estar pronta para usar o desenho reserva. */
export function desenharMonstroVaelmor(c: CanvasRenderingContext2D, m: Monstro, agora: number): boolean {
  const spec = SPRITES[m.tipo];
  const img = imagem(spec.arquivo);
  if (!img) return false;
  const frame = Math.floor((agora / (m.lento > 0 ? 240 : 145) + m.fase * 1.7) % spec.colunas);
  const linha = spec.linhas === 4 ? (m.vy < -0.2 ? 3 : Math.abs(m.vx) > Math.abs(m.vy) ? 1 : m.vx > 0 ? 2 : 0) : 0;
  const altura = (m.elite ? 41 : m.escala > 1.15 ? 38 : 34) * Math.min(1.12, Math.max(0.9, m.escala));
  const largura = altura * spec.w / spec.h;
  const escala = altura / spec.h;
  const x = Math.round(m.x), y = Math.round(m.y);
  const anterior = c.imageSmoothingEnabled;
  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(x, Math.round(y - 1));
  if (m.vx < -0.2) c.scale(-1, 1);
  if (m.hit > 0) c.filter = 'brightness(0) invert(1)';
  else if (m.dourado) c.filter = 'sepia(1) saturate(5) hue-rotate(2deg) brightness(1.08)';
  else if (m.lento > 0) c.filter = 'hue-rotate(245deg) saturate(1.5)';
  c.drawImage(img, frame * spec.w, linha * spec.h, spec.w, spec.h, -largura / 2, -altura, largura, altura);
  c.restore();
  c.imageSmoothingEnabled = anterior;
  return true;
}

