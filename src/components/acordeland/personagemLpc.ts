import type { Visual } from './desenho';
import type { ClasseId } from './classes';
import { obterArmaduraPorId } from './armaduras';

// Folhas compactas: quatro linhas (baixo, esquerda, direita, cima), quinze colunas.
// Coluna 0 = parado, 1–8 = andar, 9–14 = golpe.
const BASE = '/accordland/lpc/';
const TRAJES = new Set([
  'squire', 'leather', 'hunter', 'plate', 'legion', 'arcane',
  'g_vestes-do-aprendiz', 'g_vestes-runicas', 'g_placas-runicas',
  'g_legionaria-do-sol', 'g_couraca-do-falcao',
  'g_manto-do-andarilho-eterno', 'g_armadura-do-dragao-negro',
]);
const COM_CAPA = new Set(['leather', 'arcane', 'g_vestes-runicas', 'g_placas-runicas', 'g_legionaria-do-sol', 'g_couraca-do-falcao', 'g_manto-do-andarilho-eterno', 'g_armadura-do-dragao-negro']);

const TRAJE_TEMA: Record<string, string> = {
  ensaio: 'g_vestes-do-aprendiz', samba: 'g_legionaria-do-sol', folk: 'leather',
  estudio: 'g_vestes-do-aprendiz', jazz: 'hunter', rock: 'plate', bossa: 'arcane',
  blues: 'g_manto-do-andarilho-eterno', opera: 'g_vestes-runicas', maestro: 'legion',
  clave: 'g_placas-runicas', ritual: 'arcane', orquestra: 'g_legionaria-do-sol',
  celestial: 'g_vestes-runicas', trovao: 'g_armadura-do-dragao-negro',
  tempo: 'g_placas-runicas', baiao: 'g_legionaria-do-sol', pop: 'g_vestes-runicas',
  montanha: 'g_placas-runicas', pantano_blues: 'g_manto-do-andarilho-eterno',
  ilha: 'g_couraca-do-falcao', nuvem: 'arcane', mata: 'g_couraca-do-falcao',
};
type Entrada = { imagem: HTMLImageElement; estado: 'carregando' | 'pronta' | 'falhou'; ultimoUso: number };
const cache = new Map<string, Entrada>();
const MAX_CACHE = 36;
const recoloridos = new Map<string, HTMLCanvasElement>();
const MAX_RECOLORIDOS = 12;

function rgb(cor: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{6})$/i.exec(cor);
  if (!m) return null;
  return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)];
}

const PELE = new Set(['249,213,186', '228,164,124', '204,134,101']);
const CABELO = new Set(['121,40,6', '95,31,4', '66,22,3', '41,14,2', '22,7,1', '5,1,0']);

function corpoColorido(nome: string, original: HTMLImageElement, v: Visual): CanvasImageSource {
  const pele = rgb(v.pele), cabelo = rgb(v.corCabelo);
  if (!pele && !cabelo) return original;
  const chave = `${nome}|${v.pele}|${v.corCabelo}`;
  const pronto = recoloridos.get(chave);
  if (pronto) return pronto;
  const cv = document.createElement('canvas');
  cv.width = original.naturalWidth; cv.height = original.naturalHeight;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx) return original;
  ctx.drawImage(original, 0, 0);
  const dados = ctx.getImageData(0, 0, cv.width, cv.height);
  const px = dados.data;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 128) continue;
    const cor = `${px[i]},${px[i + 1]},${px[i + 2]}`;
    const p = pele && PELE.has(cor) ? pele : null;
    const h = cabelo && (Math.floor(i / 4 / cv.width) % 64) < 27 && CABELO.has(cor) ? cabelo : null;
    const alvo = p || h;
    if (!alvo) continue;
    const claro = p ? (px[i] + px[i + 1] + px[i + 2]) / 648 : (px[i] + px[i + 1] + px[i + 2]) / 167;
    for (let k = 0; k < 3; k++) px[i + k] = Math.min(255, Math.round(alvo[k] * claro));
  }
  ctx.putImageData(dados, 0, 0);
  if (recoloridos.size >= MAX_RECOLORIDOS) recoloridos.delete(recoloridos.keys().next().value!);
  recoloridos.set(chave, cv);
  return cv;
}

function imagem(nome: string): HTMLImageElement | null {
  const url = `${BASE}${nome}.png`;
  let e = cache.get(url);
  if (!e) {
    if (cache.size >= MAX_CACHE) {
      // Mantém as peças recentemente vistas; as outras podem ser recarregadas sob demanda.
      const antigo = [...cache].sort((a, b) => a[1].ultimoUso - b[1].ultimoUso)[0];
      if (antigo) cache.delete(antigo[0]);
    }
    const img = new Image();
    e = { imagem: img, estado: 'carregando', ultimoUso: performance.now() };
    cache.set(url, e);
    const entrada = e;
    img.onload = () => { entrada.estado = 'pronta'; window.dispatchEvent(new Event('accordland_lpc_carregado')); };
    img.onerror = () => { entrada.estado = 'falhou'; };
    img.src = url;
  }
  e.ultimoUso = performance.now();
  return e.estado === 'pronta' ? e.imagem : null;
}

export function trajeDoVisual(v: Visual): string {
  // O traje LPC é inteiro; o peitoral decide o conjunto, seguido do capacete e das botas.
  const id = v.armadura?.peito || v.armadura?.capacete || v.armadura?.botas;
  const tema = obterArmaduraPorId(id)?.tema;
  const traje = tema ? TRAJE_TEMA[tema] : 'squire';
  return TRAJES.has(traje) ? traje : 'squire';
}

export async function aguardarPersonagensLpc(visuais: Visual[]): Promise<void> {
  const nomes = [...new Set(visuais.map(trajeDoVisual))];
  const tarefas = nomes.map(nome => {
    imagem(`outfit-${nome}`);
    const e = cache.get(`${BASE}outfit-${nome}.png`);
    return e?.imagem.decode().catch(() => undefined) || Promise.resolve();
  });
  await Promise.race([
    Promise.all(tarefas),
    new Promise<void>(resolve => window.setTimeout(resolve, 2000)),
  ]);
}

function quadro(c: CanvasRenderingContext2D, img: CanvasImageSource | null, col: number, dir: number, x: number, y: number, s: number) {
  if (!img) return;
  const escala = s * 0.6; // maior que o boneco antigo (pedido do dono)
  const tamanho = 64 * escala;
  c.drawImage(img, col * 64, dir * 64, 64, 64, Math.round(x - tamanho / 2), Math.round(y - 61 * escala), tamanho, tamanho);
}

/** Retorna falso enquanto o corpo carrega para o boneco antigo servir de reserva. */
export function desenharPersonagemLpc(
  c: CanvasRenderingContext2D, v: Visual, classe: ClasseId | undefined,
  x: number, y: number, dir: number, passo: number, atacando = false, s = 1,
): boolean {
  const traje = trajeDoVisual(v);
  const corpo = imagem(`outfit-${traje}`);
  if (!corpo) return false;
  const arma = classe === 'espada' ? 'sword' : classe === 'arco' ? 'bow' : classe === 'cajado' ? 'staff' : classe === 'martelo' ? 'greatsword' : null;
  const col = atacando ? 9 + Math.min(5, Math.floor(performance.now() / 55) % 6) : passo ? 1 + Math.floor(Math.abs(passo) * 1.3) % 8 : 0;
  const direcao = Math.max(0, Math.min(3, dir | 0));
  const anterior = c.imageSmoothingEnabled;
  c.imageSmoothingEnabled = false;
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x - 6 * s, y - 1.5 * s, 12 * s, 3 * s);
  if (COM_CAPA.has(traje)) quadro(c, imagem(`outfit-${traje}-back`), col, direcao, x, y, s);
  // A arma LPC acompanha a pose do golpe. O instrumento musical desenhado em código
  // é colocado por cima pelo chamador para manter a identidade de cada classe.
  if (arma) {
    c.globalAlpha *= 0.42;
    quadro(c, imagem(`wpn-${arma}-bg`), col, direcao, x, y, s);
    c.globalAlpha /= 0.42;
  }
  quadro(c, corpoColorido(traje, corpo, v), col, direcao, x, y, s);
  if (arma) {
    c.globalAlpha *= 0.42;
    quadro(c, imagem(`wpn-${arma}-fg`), col, direcao, x, y, s);
    c.globalAlpha /= 0.42;
  }
  c.imageSmoothingEnabled = anterior;
  return true;
}
