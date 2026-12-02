import { useEffect, useRef, useState } from 'react';

// ACCORD LAND (MVP) — vila 2D vista de cima, desenhada só com código (canvas)
// Leve para celular Android fraco: cenário desenhado UMA vez num canvas fora da tela,
// resolução baixa escalada pelo CSS, sem imagens para baixar. Joga só na horizontal.

type Visual = { pele: string; cabelo: number; corCabelo: string; camisa: string; calca: string; olhos: number };
type Salvo = { nome: string; visual: Visual; nivel: number; xp: number; coins: number };
type Predio = { id: string; nome: string; icone: string; x: number; y: number; w: number; h: number; parede: string; telhado: string; destino: string };
type Monstro = { x: number; y: number; hp: number; max: number; vx: number; vy: number; t: number; cor: string; hit: number; morto: number; fase: number };
type Tiro = { x: number; y: number; vx: number; vy: number; vida: number };
type Texto = { x: number; y: number; txt: string; cor: string; vida: number };
type Particula = { x: number; y: number; vx: number; vy: number; vida: number; cor: string; tam: number };

const T = 16;
const MW = 60, MH = 44;
const CHAVE = 'accordland_v1';
const VISTA = 220; // altura do mundo visível em px (deitado)

const PELES = ['#f9d7b5', '#e8b48a', '#c68642', '#8d5524', '#5c3a1e'];
const CORES_CABELO = ['#2b2118', '#6b3e1e', '#e0b13a', '#c0392b', '#7d3cff', '#1e88e5', '#f5f5f5'];
const CORES_ROUPA = ['#ff6b00', '#1e88e5', '#2ecc71', '#e91e63', '#ffcc22', '#3b2a22', '#f2f2f2', '#8e44ad'];
const NOMES_CABELO = ['Curto', 'Topete', 'Longo', 'Moicano', 'Careca'];
const MONSTROS = [
  { cor: '#a259ff', claro: '#cfa8ff', escuro: '#6a2fc0' },
  { cor: '#ff5a5f', claro: '#ffa3a6', escuro: '#b8282d' },
  { cor: '#21c2a5', claro: '#8ef0dd', escuro: '#0e8170' },
];

const PREDIOS: Predio[] = [
  { id: 'ritmo', nome: 'Casa do Ritmo', icone: '🥁', x: 8, y: 6, w: 7, h: 5, parede: '#f6dcc0', telhado: '#e8590c', destino: 'jogos' },
  { id: 'acordes', nome: 'Torre dos Acordes', icone: '🎸', x: 24, y: 4, w: 6, h: 7, parede: '#dfe4ff', telhado: '#3f51b5', destino: 'jogos' },
  { id: 'palco', nome: 'Palco', icone: '🎤', x: 40, y: 6, w: 8, h: 5, parede: '#ffe1ee', telhado: '#d81b60', destino: 'jogos' },
  { id: 'escola', nome: 'Escola', icone: '📚', x: 8, y: 26, w: 8, h: 6, parede: '#fff2c4', telhado: '#b7860b', destino: 'aulas' },
  { id: 'loja', nome: 'Loja', icone: '🛍️', x: 25, y: 28, w: 6, h: 5, parede: '#d6f5e2', telhado: '#1b8a4a', destino: 'loja' },
  { id: 'casa', nome: 'Sua Casa', icone: '🏠', x: 42, y: 28, w: 6, h: 5, parede: '#f1dfd3', telhado: '#7a3e1d', destino: 'casa' },
];

const xpParaNivel = (n: number) => 40 + n * 30;
const lerSalvo = (): Salvo | null => { try { return JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch { return null; } };
const visualPadrao = (): Visual => ({ pele: PELES[1], cabelo: 0, corCabelo: CORES_CABELO[0], camisa: CORES_ROUPA[0], calca: CORES_ROUPA[5], olhos: 0 });
const escurecer = (hex: string, f = .72) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
};

// Bonequinho quadradinho com contorno escuro e sombreado (x,y = pés)
function desenharBoneco(c: CanvasRenderingContext2D, v: Visual, x: number, y: number, dir: number, passo: number, s = 1) {
  const bob = Math.abs(Math.sin(passo)) * 1.2 * s;
  const px = Math.round(x - 6 * s), py = Math.round(y - 23 * s - bob);
  const R = (cx: number, cy: number, w: number, h: number, cor: string) => { c.fillStyle = cor; c.fillRect(px + cx * s, py + cy * s, w * s, h * s); };
  const CONT = '#1d120d';
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x - 6 * s, y - 1.5 * s, 12 * s, 3 * s);
  const perna = Math.sin(passo) * 1.8;
  // pernas + sapatos
  R(1.5, 18, 4, 4 + perna, CONT); R(6.5, 18, 4, 4 - perna, CONT);
  R(2, 18, 3, 3 + perna, v.calca); R(7, 18, 3, 3 - perna, v.calca);
  R(1.5, 21 + perna, 4, 1.5, '#2a2a2a'); R(6.5, 21 - perna, 4, 1.5, '#2a2a2a');
  // corpo
  R(0.5, 10.5, 11, 9, CONT);
  R(1, 11, 10, 8, v.camisa); R(1, 17, 10, 2, escurecer(v.camisa));
  R(1, 11, 10, 1, 'rgba(255,255,255,.25)');
  // braços
  const braco = Math.sin(passo) * 1.2;
  R(-1.5, 11.5 - braco, 3, 6.5, CONT); R(10.5, 11.5 + braco, 3, 6.5, CONT);
  R(-1, 12 - braco, 2, 5.5, v.pele); R(11, 12 + braco, 2, 5.5, v.pele);
  // cabeça
  R(-0.5, -0.5, 13, 12, CONT);
  R(0, 0, 12, 11, v.pele); R(0, 9, 12, 2, escurecer(v.pele, .88));
  if (dir !== 2) {
    const ox = dir === 1 ? -1.5 : dir === 3 ? 1.5 : 0;
    if (v.olhos === 1) { R(2.5 + ox, 5, 2.5, 1, '#1a0f0a'); R(7 + ox, 5, 2.5, 1, '#1a0f0a'); }
    else { R(2.5 + ox, 4, 2.5, 3, '#1a0f0a'); R(7 + ox, 4, 2.5, 3, '#1a0f0a'); R(2.5 + ox, 4, 1, 1, '#fff'); R(7 + ox, 4, 1, 1, '#fff'); }
    R(1.5 + ox, 7.5, 1.5, 1, 'rgba(255,120,120,.55)'); R(9 + ox, 7.5, 1.5, 1, 'rgba(255,120,120,.55)');
    R(5 + ox, 8, 2, 1, '#7a3b2e');
  }
  // cabelo
  const cc = v.corCabelo, ce = escurecer(cc);
  if (v.cabelo === 0) { R(-0.5, -1.5, 13, 4.5, CONT); R(0, -1, 12, 3.5, cc); R(0, 1.5, 12, 1, ce); }
  else if (v.cabelo === 1) { R(-0.5, -1.5, 13, 4, CONT); R(1.5, -4.5, 9, 3.5, CONT); R(0, -1, 12, 3, cc); R(2, -4, 8, 3, cc); R(2, -4, 8, 1, 'rgba(255,255,255,.25)'); }
  else if (v.cabelo === 2) { R(-1.5, -1.5, 15, 4.5, CONT); R(-1.5, 2, 3, 11, CONT); R(10.5, 2, 3, 11, CONT); R(-1, -1, 14, 3.5, cc); R(-1, 2, 2, 10.5, cc); R(11, 2, 2, 10.5, cc); }
  else if (v.cabelo === 3) { R(3.5, -5.5, 5, 7.5, CONT); R(4, -5, 4, 7, cc); R(4, -5, 4, 1, 'rgba(255,255,255,.3)'); }
  if (dir === 2 && v.cabelo !== 4) { R(0, 0, 12, 8, cc); R(0, 6, 12, 2, ce); }
}

// Desenha um "círculo" pixelado (copas de árvore, arbustos)
function bolha(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, cor: string) {
  c.fillStyle = cor;
  for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); c.fillRect(cx - w, cy + dy, w * 2, 1); }
}

function montarMapa(): { canvas: HTMLCanvasElement; solido: Uint8Array } {
  const cv = document.createElement('canvas');
  cv.width = MW * T; cv.height = MH * T;
  const c = cv.getContext('2d')!;
  const solido = new Uint8Array(MW * MH);
  let semente = 11;
  const rnd = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; };
  const tipo = new Uint8Array(MW * MH); // 0 grama, 1 caminho, 2 praça, 3 água
  const marca = (x0: number, y0: number, w: number, h: number, t: number) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x >= 0 && y >= 0 && x < MW && y < MH) tipo[y * MW + x] = t; };
  marca(0, 18, MW, 4, 1); marca(28, 0, 4, MH, 1);
  marca(10, 11, 3, 7, 1); marca(42, 11, 3, 7, 1); marca(26, 11, 2, 7, 1); marca(11, 22, 3, 4, 1); marca(44, 22, 3, 6, 1); marca(27, 22, 2, 6, 1);
  marca(24, 14, 12, 12, 2);
  marca(49, 33, 9, 8, 3); marca(3, 34, 5, 4, 3);

  // grama com variação de tons, tufos e flores
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const X = x * T, Y = y * T, r = rnd();
    c.fillStyle = r > .66 ? '#6cc04a' : r > .33 ? '#66b845' : '#71c74f'; c.fillRect(X, Y, T, T);
    for (let i = 0; i < 3; i++) { c.fillStyle = rnd() > .5 ? '#5aa83c' : '#80d35c'; c.fillRect(X + Math.floor(rnd() * 15), Y + Math.floor(rnd() * 15), 1, 2); }
    if (rnd() > .9) { c.fillStyle = '#4e9a35'; c.fillRect(X + 5, Y + 7, 1, 3); c.fillRect(X + 7, Y + 6, 1, 4); c.fillRect(X + 9, Y + 7, 1, 3); }
    if (rnd() > .95) { const fl = ['#fff', '#ffd54f', '#ff8a80', '#b39ddb'][Math.floor(rnd() * 4)]; c.fillStyle = fl; c.fillRect(X + 6, Y + 6, 2, 2); c.fillStyle = '#ffeb3b'; c.fillRect(X + 6, Y + 6, 1, 1); }
  }
  // caminhos de terra batida com borda e pedrinhas
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const t = tipo[y * MW + x], X = x * T, Y = y * T;
    if (t === 1) {
      c.fillStyle = '#e6c88f'; c.fillRect(X, Y, T, T);
      for (let i = 0; i < 4; i++) { c.fillStyle = rnd() > .5 ? '#d9b779' : '#f0d7a4'; c.fillRect(X + Math.floor(rnd() * 14), Y + Math.floor(rnd() * 14), 2, 2); }
      const viz = (dx: number, dy: number) => { const nx = x + dx, ny = y + dy; return nx < 0 || ny < 0 || nx >= MW || ny >= MH ? 1 : tipo[ny * MW + nx]; };
      c.fillStyle = '#c9a466';
      if (viz(0, -1) === 0) c.fillRect(X, Y, T, 2);
      if (viz(0, 1) === 0) c.fillRect(X, Y + T - 2, T, 2);
      if (viz(-1, 0) === 0) c.fillRect(X, Y, 2, T);
      if (viz(1, 0) === 0) c.fillRect(X + T - 2, Y, 2, T);
    } else if (t === 2) {
      // praça de pedras
      c.fillStyle = (x + y) % 2 ? '#d7c6a8' : '#cdbb9b'; c.fillRect(X, Y, T, T);
      c.fillStyle = '#b8a582'; c.fillRect(X, Y, T, 1); c.fillRect(X, Y, 1, T); c.fillRect(X + 8, Y + 8, T - 8, 1); c.fillRect(X + 8, Y, 1, 8);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(X + 1, Y + 1, 6, 1);
    } else if (t === 3) {
      c.fillStyle = '#3d9be0'; c.fillRect(X, Y, T, T);
      c.fillStyle = '#5bb4f0'; if (rnd() > .5) c.fillRect(X + 3, Y + 5, 6, 1); if (rnd() > .6) c.fillRect(X + 8, Y + 11, 5, 1);
      solido[y * MW + x] = 1;
      const viz = (dx: number, dy: number) => { const nx = x + dx, ny = y + dy; return nx < 0 || ny < 0 || nx >= MW || ny >= MH ? 3 : tipo[ny * MW + nx]; };
      c.fillStyle = '#e8d8a8';
      if (viz(0, -1) !== 3) { c.fillRect(X, Y, T, 3); c.fillStyle = '#2f84c4'; c.fillRect(X, Y + 3, T, 2); c.fillStyle = '#e8d8a8'; }
      if (viz(0, 1) !== 3) c.fillRect(X, Y + T - 2, T, 2);
      if (viz(-1, 0) !== 3) c.fillRect(X, Y, 2, T);
      if (viz(1, 0) !== 3) c.fillRect(X + T - 2, Y, 2, T);
    }
  }
  // fonte da praça com estátua de nota musical
  const fx = 28 * T, fy = 18 * T;
  c.fillStyle = '#8d7b62'; c.fillRect(fx - 2, fy - 2, 4 * T + 4, 4 * T + 4);
  c.fillStyle = '#a8977c'; c.fillRect(fx, fy, 4 * T, 4 * T);
  c.fillStyle = '#3d9be0'; c.fillRect(fx + 4, fy + 4, 4 * T - 8, 4 * T - 8);
  c.fillStyle = '#6cc3f5'; c.fillRect(fx + 6, fy + 6, 10, 2); c.fillRect(fx + 40, fy + 44, 12, 2);
  c.fillStyle = '#8d7b62'; c.fillRect(fx + 26, fy + 26, 12, 12);
  // nota musical dourada
  c.fillStyle = '#1d120d'; c.fillRect(fx + 33, fy + 6, 4, 24); c.fillRect(fx + 26, fy + 24, 10, 8); c.fillRect(fx + 35, fy + 6, 8, 5);
  c.fillStyle = '#ffcc22'; c.fillRect(fx + 34, fy + 7, 2, 22); c.fillRect(fx + 27, fy + 25, 8, 6); c.fillRect(fx + 36, fy + 7, 6, 3);
  c.fillStyle = '#fff3b0'; c.fillRect(fx + 28, fy + 26, 2, 2);
  for (let y = 18; y < 22; y++) for (let x = 28; x < 32; x++) solido[y * MW + x] = 1;

  // prédios
  PREDIOS.forEach(p => {
    const X = p.x * T, Y = p.y * T, W = p.w * T, H = p.h * T, alturaTelhado = T * 2;
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(X + 4, Y + 6, W + 2, H);
    // parede de tábuas
    c.fillStyle = '#1d120d'; c.fillRect(X - 1, Y + alturaTelhado - 1, W + 2, H - alturaTelhado + 2);
    c.fillStyle = p.parede; c.fillRect(X, Y + alturaTelhado, W, H - alturaTelhado);
    c.fillStyle = escurecer(p.parede, .9);
    for (let yy = Y + alturaTelhado + 5; yy < Y + H; yy += 6) c.fillRect(X, yy, W, 1);
    c.fillStyle = escurecer(p.parede, .8); c.fillRect(X, Y + H - 3, W, 3);
    // telhado com fileiras de telhas
    c.fillStyle = '#1d120d'; c.fillRect(X - 5, Y - 1, W + 10, alturaTelhado + 3);
    c.fillStyle = p.telhado; c.fillRect(X - 4, Y, W + 8, alturaTelhado + 1);
    c.fillStyle = escurecer(p.telhado, .82);
    for (let yy = Y + 5; yy < Y + alturaTelhado; yy += 5) c.fillRect(X - 4, yy, W + 8, 1);
    for (let yy = Y; yy < Y + alturaTelhado; yy += 5) for (let xx = X - 4 + ((yy / 5) % 2) * 4; xx < X + W + 4; xx += 8) c.fillRect(xx, yy, 1, 5);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(X - 4, Y, W + 8, 2);
    c.fillStyle = escurecer(p.telhado, .6); c.fillRect(X - 4, Y + alturaTelhado, W + 8, 2);
    // chaminé
    c.fillStyle = '#1d120d'; c.fillRect(X + W - 15, Y - 7, 8, 9); c.fillStyle = '#9e6b4a'; c.fillRect(X + W - 14, Y - 6, 6, 7);
    // janelas com moldura e brilho
    const janela = (jx: number, jy: number) => {
      c.fillStyle = '#1d120d'; c.fillRect(jx - 1, jy - 1, 14, 12);
      c.fillStyle = '#fff5d6'; c.fillRect(jx, jy, 12, 10);
      c.fillStyle = '#ffd36b'; c.fillRect(jx + 1, jy + 1, 10, 8);
      c.fillStyle = '#1d120d'; c.fillRect(jx + 5, jy, 2, 10); c.fillRect(jx, jy + 4, 12, 1);
      c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(jx + 1, jy + 1, 3, 2);
      c.fillStyle = escurecer(p.telhado); c.fillRect(jx - 2, jy + 10, 16, 2);
    };
    janela(X + 8, Y + alturaTelhado + 8); janela(X + W - 20, Y + alturaTelhado + 8);
    // porta com degrau
    const dx = X + W / 2 - 8;
    c.fillStyle = '#1d120d'; c.fillRect(dx - 1, Y + H - 22, 18, 22);
    c.fillStyle = '#7a4a26'; c.fillRect(dx, Y + H - 21, 16, 21);
    c.fillStyle = '#5d3519'; c.fillRect(dx + 7, Y + H - 21, 2, 21);
    c.fillStyle = '#ffcc22'; c.fillRect(dx + 11, Y + H - 11, 2, 2);
    c.fillStyle = '#b9a789'; c.fillRect(dx - 3, Y + H, 22, 3);
    // placa com ícone
    c.font = '9px sans-serif'; c.textAlign = 'center';
    c.fillStyle = '#1d120d'; c.fillRect(X + W / 2 - 9, Y + alturaTelhado - 12, 18, 13);
    c.fillStyle = '#fff8f0'; c.fillRect(X + W / 2 - 8, Y + alturaTelhado - 11, 16, 11);
    c.fillText(p.icone, X + W / 2, Y + alturaTelhado - 2);
    for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) solido[y * MW + x] = 1;
  });

  // árvores, arbustos, pedras, postes e bancos
  const arvore = (x: number, y: number, grande = rnd() > .5) => {
    const cx = x * T + 8, base = y * T + 15;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cx - 7, base - 2, 14, 3);
    c.fillStyle = '#1d120d'; c.fillRect(cx - 3, base - 10, 6, 10);
    c.fillStyle = '#7a4e2d'; c.fillRect(cx - 2, base - 10, 4, 9); c.fillStyle = '#5e3a20'; c.fillRect(cx + 1, base - 10, 1, 9);
    const r = grande ? 9 : 7, cy = base - 13 - r / 2;
    bolha(c, cx, cy, r + 1, '#1d4d1f');
    bolha(c, cx, cy, r, '#2f7d32');
    bolha(c, cx - 2, cy - 2, r - 3, '#43a047');
    bolha(c, cx - 3, cy - 4, Math.max(2, r - 6), '#66bb6a');
    solido[y * MW + x] = 1;
  };
  for (let x = 0; x < MW; x += 1) { arvore(x, 0, x % 2 === 0); arvore(x, MH - 1, x % 2 === 1); }
  for (let y = 1; y < MH - 1; y++) { arvore(0, y, y % 2 === 0); arvore(MW - 1, y, y % 2 === 1); }
  [[18, 13], [20, 31], [36, 13], [37, 37], [53, 14], [6, 40], [17, 39], [54, 24], [4, 15], [20, 8], [35, 8], [50, 9], [3, 24], [56, 28], [22, 36], [33, 41], [15, 15], [47, 39]].forEach(([x, y]) => { if (!solido[y * MW + x]) arvore(x, y); });
  const arbusto = (x: number, y: number) => {
    const cx = x * T + 8, cy = y * T + 10;
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(cx - 6, cy + 4, 12, 2);
    bolha(c, cx, cy, 6, '#1d4d1f'); bolha(c, cx, cy, 5, '#3d8b37'); bolha(c, cx - 1, cy - 1, 3, '#5cb85c');
    if (rnd() > .5) { c.fillStyle = '#ff6f91'; c.fillRect(cx - 2, cy - 2, 2, 2); c.fillRect(cx + 2, cy + 1, 2, 2); }
    solido[y * MW + x] = 1;
  };
  [[7, 12], [15, 12], [23, 12], [31, 12], [39, 12], [48, 12], [7, 24], [17, 24], [24, 33], [32, 33], [41, 33], [49, 33]].forEach(([x, y]) => { if (!solido[y * MW + x] && tipo[y * MW + x] === 0) arbusto(x, y); });
  const pedra = (x: number, y: number) => { const X = x * T + 4, Y = y * T + 8; c.fillStyle = '#1d120d'; c.fillRect(X - 1, Y - 1, 10, 7); c.fillStyle = '#9e9e9e'; c.fillRect(X, Y, 8, 5); c.fillStyle = '#c4c4c4'; c.fillRect(X + 1, Y, 4, 2); };
  [[13, 36], [38, 24], [52, 20], [20, 16], [45, 41]].forEach(([x, y]) => { if (!solido[y * MW + x]) pedra(x, y); });
  const poste = (x: number, y: number) => {
    const X = x * T + 7, Y = y * T;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X - 2, Y + 14, 6, 2);
    c.fillStyle = '#1d120d'; c.fillRect(X - 1, Y - 6, 4, 21); c.fillStyle = '#4a4a4a'; c.fillRect(X, Y - 5, 2, 19);
    c.fillStyle = '#1d120d'; c.fillRect(X - 3, Y - 11, 8, 7); c.fillStyle = '#ffe082'; c.fillRect(X - 2, Y - 10, 6, 5);
    solido[y * MW + x] = 1;
  };
  [[24, 14], [35, 14], [24, 25], [35, 25], [10, 17], [50, 17], [10, 22], [50, 22]].forEach(([x, y]) => poste(x, y));
  const banco = (x: number, y: number) => { const X = x * T + 1, Y = y * T + 6; c.fillStyle = '#1d120d'; c.fillRect(X - 1, Y - 1, 16, 8); c.fillStyle = '#a0683a'; c.fillRect(X, Y, 14, 3); c.fillRect(X, Y + 4, 14, 2); c.fillStyle = '#3b3b3b'; c.fillRect(X + 1, Y + 6, 2, 3); c.fillRect(X + 11, Y + 6, 2, 3); };
  [[26, 16], [33, 16], [26, 23], [33, 23]].forEach(([x, y]) => banco(x, y));
  return { canvas: cv, solido };
}

// Vinheta suave desenhada uma vez e reaplicada (dá profundidade sem custo)
function montarVinheta(w: number, h: number) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,30,.35)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  return cv;
}

export default function AccordLand({ nomeJogador, onSair, onAbrir }: {
  nomeJogador?: string;
  onSair: () => void;
  onAbrir?: (destino: string, predio: string) => void;
}) {
  const [salvo, setSalvo] = useState<Salvo | null>(lerSalvo);
  const [criando, setCriando] = useState<boolean>(!lerSalvo());
  const [visual, setVisual] = useState<Visual>(() => lerSalvo()?.visual || visualPadrao());
  const [hud, setHud] = useState({ nivel: 1, xp: 0, coins: 0, hp: 100, perto: null as Predio | null, cd1: 0, cd2: 0 });
  const [aviso, setAviso] = useState('');
  const [retrato, setRetrato] = useState(() => window.innerHeight > window.innerWidth);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const botoes = useRef({ atacar: false, skill1: false, skill2: false });
  const joy = useRef({ id: -1, ox: 0, oy: 0, dx: 0, dy: 0 });
  const [joyVis, setJoyVis] = useState<{ ox: number; oy: number; dx: number; dy: number } | null>(null);
  const teclas = useRef<Record<string, boolean>>({});
  const pertoRef = useRef<Predio | null>(null);

  // Tela cheia + tenta travar na horizontal (Android). iPhone: pede para girar.
  useEffect(() => {
    const travar = async () => {
      try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.(); } catch { /* sem suporte */ }
      try { await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape'); } catch { /* sem suporte */ }
    };
    travar();
    const medir = () => setRetrato(window.innerHeight > window.innerWidth);
    window.addEventListener('resize', medir);
    window.addEventListener('orientationchange', medir);
    return () => {
      window.removeEventListener('resize', medir);
      window.removeEventListener('orientationchange', medir);
      try { screen.orientation?.unlock?.(); } catch { /* */ }
      try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); } catch { /* */ }
    };
  }, []);

  useEffect(() => {
    if (criando || !salvo || retrato) return;
    const cv = canvasRef.current!;
    const c = cv.getContext('2d', { alpha: false })!;
    const { canvas: mapa, solido } = montarMapa();
    let VW = 0, VH = 0, vinheta = montarVinheta(1, 1);
    const ajustar = () => {
      const w = window.innerWidth, h = Math.max(1, window.innerHeight);
      VH = VISTA; VW = Math.round(VISTA * Math.max(1, w / h));
      cv.width = VW; cv.height = VH;
      c.imageSmoothingEnabled = false;
      vinheta = montarVinheta(VW, VH);
    };
    ajustar();
    window.addEventListener('resize', ajustar);

    const p = { x: 30 * T, y: 24 * T, dir: 0, passo: 0, hp: 100, inv: 0, ataque: 0, cd1: 0, cd2: 0, onda: 0 };
    const est = { nivel: salvo.nivel, xp: salvo.xp, coins: salvo.coins };
    const novoMonstro = (): Monstro => {
      let x = 0, y = 0;
      do { x = (2 + Math.random() * (MW - 4)) * T; y = (2 + Math.random() * (MH - 4)) * T; }
      while (solido[Math.floor(y / T) * MW + Math.floor(x / T)] || Math.hypot(x - p.x, y - p.y) < 120);
      const max = 20 + est.nivel * 6;
      return { x, y, hp: max, max, vx: 0, vy: 0, t: 0, cor: String(Math.floor(Math.random() * MONSTROS.length)), hit: 0, morto: 0, fase: Math.random() * 6 };
    };
    const monstros: Monstro[] = Array.from({ length: 9 }, novoMonstro);
    const tiros: Tiro[] = [];
    const textos: Texto[] = [];
    const parts: Particula[] = [];
    const notasAr: Particula[] = [];
    const livre = (x: number, y: number) => {
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      return tx >= 0 && ty >= 0 && tx < MW && ty < MH && !solido[ty * MW + tx];
    };
    const salvar = () => localStorage.setItem(CHAVE, JSON.stringify({ ...salvo, nivel: est.nivel, xp: est.xp, coins: est.coins }));
    const estourar = (x: number, y: number, cor: string, n: number) => {
      for (let i = 0; i < n && parts.length < 60; i++) { const a = Math.random() * 6.28, v = 30 + Math.random() * 60; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, vida: .5 + Math.random() * .3, cor, tam: 2 }); }
    };
    const ganhar = (xp: number, coins: number, x: number, y: number) => {
      est.xp += xp; est.coins += coins;
      textos.push({ x, y: y - 20, txt: `+${xp} XP  +${coins}`, cor: '#ffe066', vida: 1 });
      while (est.xp >= xpParaNivel(est.nivel)) {
        est.xp -= xpParaNivel(est.nivel); est.nivel++; p.hp = 100;
        textos.push({ x: p.x, y: p.y - 36, txt: `NÍVEL ${est.nivel}!`, cor: '#fff', vida: 1.8 });
        estourar(p.x, p.y - 12, '#ffcc22', 20);
      }
      salvar();
    };
    const danoEm = (m: Monstro, dano: number) => {
      if (m.morto) return;
      m.hp -= dano; m.hit = .15;
      const pal = MONSTROS[Number(m.cor)];
      estourar(m.x, m.y - 8, pal.claro, 5);
      textos.push({ x: m.x, y: m.y - 18, txt: String(dano), cor: '#fff', vida: .6 });
      if (m.hp <= 0) { m.morto = 1.2; estourar(m.x, m.y - 8, pal.cor, 14); ganhar(8 + est.nivel * 2, 3 + Math.floor(Math.random() * 3), m.x, m.y); }
    };
    const forca = () => 8 + est.nivel * 2;

    let ultimo = performance.now(), acHud = 0, raf = 0;
    const loop = (agora: number) => {
      const dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
      let mx = joy.current.dx, my = joy.current.dy;
      const k = teclas.current;
      if (k.ArrowLeft || k.a) mx = -1; if (k.ArrowRight || k.d) mx = 1;
      if (k.ArrowUp || k.w) my = -1; if (k.ArrowDown || k.s) my = 1;
      const len = Math.hypot(mx, my);
      if (len > .15) {
        const vel = 85 * Math.min(1, len) / Math.max(1, len);
        const nx = p.x + mx * vel * dt, ny = p.y + my * vel * dt;
        if (livre(nx - 5, p.y) && livre(nx + 5, p.y)) p.x = nx;
        if (livre(p.x - 5, ny) && livre(p.x + 5, ny)) p.y = ny;
        p.passo += dt * 12;
        p.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 1 : 3) : (my < 0 ? 2 : 0);
      }
      const frente = [[0, 1], [-1, 0], [0, -1], [1, 0]][p.dir];
      p.cd1 = Math.max(0, p.cd1 - dt); p.cd2 = Math.max(0, p.cd2 - dt); p.ataque = Math.max(0, p.ataque - dt);
      if ((botoes.current.atacar || k[' ']) && p.ataque <= 0) {
        p.ataque = .35;
        const ax = p.x + frente[0] * 14, ay = p.y - 8 + frente[1] * 14;
        monstros.forEach(m => { if (Math.hypot(m.x - ax, m.y - 8 - ay) < 20) danoEm(m, forca()); });
      }
      if ((botoes.current.skill1 || k.q) && p.cd1 <= 0) { p.cd1 = 1.2; tiros.push({ x: p.x, y: p.y - 10, vx: frente[0] * 210, vy: frente[1] * 210, vida: .9 }); }
      if ((botoes.current.skill2 || k.e) && p.cd2 <= 0) {
        p.cd2 = 4; p.onda = .45;
        monstros.forEach(m => { if (Math.hypot(m.x - p.x, m.y - p.y) < 58) danoEm(m, Math.round(forca() * 1.5)); });
      }
      p.onda = Math.max(0, p.onda - dt);
      tiros.forEach(t => {
        t.x += t.vx * dt; t.y += t.vy * dt; t.vida -= dt;
        if (!livre(t.x, t.y + 8)) { t.vida = 0; estourar(t.x, t.y, '#ffcc22', 4); }
        monstros.forEach(m => { if (t.vida > 0 && !m.morto && Math.hypot(m.x - t.x, m.y - 8 - t.y) < 12) { danoEm(m, forca()); t.vida = 0; } });
      });
      for (let i = tiros.length - 1; i >= 0; i--) if (tiros[i].vida <= 0) tiros.splice(i, 1);
      p.inv = Math.max(0, p.inv - dt);
      monstros.forEach((m, i) => {
        if (m.morto) { m.morto -= dt; if (m.morto <= -3) monstros[i] = novoMonstro(); return; }
        m.hit = Math.max(0, m.hit - dt); m.t -= dt; m.fase += dt * 6;
        const d = Math.hypot(p.x - m.x, p.y - m.y);
        if (d < 90) { m.vx = (p.x - m.x) / d * 38; m.vy = (p.y - m.y) / d * 38; }
        else if (m.t <= 0) { m.t = 1 + Math.random() * 2; const a = Math.random() * 6.28; m.vx = Math.cos(a) * 18; m.vy = Math.sin(a) * 18; }
        const nx = m.x + m.vx * dt, ny = m.y + m.vy * dt;
        if (livre(nx, m.y)) m.x = nx; if (livre(m.x, ny)) m.y = ny;
        if (d < 12 && p.inv <= 0) { p.hp -= 6 + Math.floor(est.nivel / 2); p.inv = .8; textos.push({ x: p.x, y: p.y - 30, txt: 'ai!', cor: '#ff6b6b', vida: .6 }); }
      });
      if (p.hp <= 0) { p.hp = 100; p.x = 30 * T; p.y = 24 * T; textos.push({ x: p.x, y: p.y - 30, txt: 'De volta à praça', cor: '#fff', vida: 1.5 }); }
      p.hp = Math.min(100, p.hp + dt * 2);
      textos.forEach(t => { t.vida -= dt; t.y -= dt * 18; });
      for (let i = textos.length - 1; i >= 0; i--) if (textos[i].vida <= 0) textos.splice(i, 1);
      parts.forEach(q => { q.vida -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; });
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].vida <= 0) parts.splice(i, 1);
      let perto: Predio | null = null;
      PREDIOS.forEach(pr => { const portaX = (pr.x + pr.w / 2) * T, portaY = (pr.y + pr.h) * T + 6; if (Math.hypot(p.x - portaX, p.y - portaY) < 18) perto = pr; });
      pertoRef.current = perto;

      const camX = Math.max(0, Math.min(MW * T - VW, p.x - VW / 2)), camY = Math.max(0, Math.min(MH * T - VH, p.y - VH / 2));
      // notinhas musicais flutuando (ambiente)
      if (notasAr.length < 6 && Math.random() < dt * 1.5) notasAr.push({ x: camX + Math.random() * VW, y: camY + VH + 4, vx: (Math.random() - .5) * 8, vy: -14 - Math.random() * 8, vida: 6, cor: ['#ffffff', '#ffe066', '#ffd1e8'][Math.floor(Math.random() * 3)], tam: 1 });
      notasAr.forEach(q => { q.vida -= dt; q.x += q.vx * dt + Math.sin(agora / 600 + q.y) * .2; q.y += q.vy * dt; });
      for (let i = notasAr.length - 1; i >= 0; i--) if (notasAr[i].vida <= 0) notasAr.splice(i, 1);

      // ===== desenho =====
      c.drawImage(mapa, Math.round(camX), Math.round(camY), VW, VH, 0, 0, VW, VH);
      c.save(); c.translate(-Math.round(camX), -Math.round(camY));
      // brilho da água da fonte
      c.fillStyle = 'rgba(255,255,255,.7)';
      for (let i = 0; i < 4; i++) { const a = agora / 400 + i * 1.6; c.fillRect(28 * T + 32 + Math.cos(a) * 18, 18 * T + 32 + Math.sin(a) * 18, 2, 2); }
      // portas com seta pulsando quando perto
      if (perto) {
        const pr = perto as Predio;
        const sx = (pr.x + pr.w / 2) * T, sy = (pr.y + pr.h) * T - 30 + Math.sin(agora / 150) * 2;
        c.fillStyle = '#1d120d'; c.fillRect(sx - 4, sy - 1, 8, 6); c.fillStyle = '#ffcc22'; c.fillRect(sx - 3, sy, 6, 2); c.fillRect(sx - 2, sy + 2, 4, 1); c.fillRect(sx - 1, sy + 3, 2, 1);
      }
      // nomes dos prédios
      c.font = 'bold 7px sans-serif'; c.textAlign = 'center';
      PREDIOS.forEach(pr => {
        const X = (pr.x + pr.w / 2) * T, Y = pr.y * T - 9;
        if (X < camX - 80 || X > camX + VW + 80 || Y < camY - 30 || Y > camY + VH + 80) return;
        const w = c.measureText(pr.nome).width + 10;
        c.fillStyle = 'rgba(29,18,13,.9)'; c.fillRect(X - w / 2, Y - 9, w, 12);
        c.fillStyle = '#ffcc22'; c.fillRect(X - w / 2, Y + 2, w, 1);
        c.fillStyle = '#fff'; c.fillText(pr.nome, X, Y);
      });
      const ents: { y: number; d: () => void }[] = [];
      monstros.forEach(m => {
        if (m.x < camX - 20 || m.x > camX + VW + 20 || m.y < camY - 20 || m.y > camY + VH + 20) return;
        ents.push({ y: m.y, d: () => {
          if (m.morto) return;
          const pal = MONSTROS[Number(m.cor)];
          const sq = Math.sin(m.fase), w = 14 + sq * 1.5, h = 11 - sq * 1.5, pulo = Math.max(0, sq) * 3;
          const X = Math.round(m.x - w / 2), Y = Math.round(m.y - h - pulo);
          c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(m.x - 7, m.y - 1, 14, 3);
          c.fillStyle = '#1d120d'; c.fillRect(X - 1, Y + 1, w + 2, h); c.fillRect(X + 1, Y - 1, w - 2, 3);
          c.fillStyle = m.hit > 0 ? '#ffffff' : pal.cor; c.fillRect(X, Y + 1, w, h - 1); c.fillRect(X + 2, Y, w - 4, 2);
          if (m.hit <= 0) { c.fillStyle = pal.escuro; c.fillRect(X, Y + h - 3, w, 2); c.fillStyle = pal.claro; c.fillRect(X + 2, Y + 2, 3, 2); }
          const oy = Y + Math.round(h / 2) - 1;
          c.fillStyle = '#fff'; c.fillRect(m.x - 5, oy, 4, 4); c.fillRect(m.x + 1, oy, 4, 4);
          c.fillStyle = '#1d120d'; c.fillRect(m.x - 3, oy + 1, 2, 3); c.fillRect(m.x + 3, oy + 1, 2, 3);
          // nota desafinada na cabeça
          c.fillStyle = '#1d120d'; c.fillRect(m.x + 3, Y - 7, 1, 6); c.fillRect(m.x + 1, Y - 3, 3, 2);
          if (m.hp < m.max) { c.fillStyle = '#1d120d'; c.fillRect(m.x - 8, Y - 10, 16, 3); c.fillStyle = '#ff5252'; c.fillRect(m.x - 7, Y - 9, 14 * Math.max(0, m.hp) / m.max, 1); }
        } });
      });
      ents.push({ y: p.y, d: () => {
        if (p.inv > 0 && Math.floor(agora / 80) % 2) return;
        desenharBoneco(c, salvo.visual, p.x, p.y, p.dir, len > .15 ? p.passo : 0);
        // nome
        c.font = 'bold 6px sans-serif';
        const nm = salvo.nome || 'Músico', w = c.measureText(nm).width + 6;
        c.fillStyle = 'rgba(29,18,13,.75)'; c.fillRect(p.x - w / 2, p.y - 36, w, 8);
        c.fillStyle = '#fff'; c.fillText(nm, p.x, p.y - 30);
        if (p.ataque > .18) {
          const ax = p.x + frente[0] * 13, ay = p.y - 10 + frente[1] * 13, pr = (p.ataque - .18) / .17;
          c.strokeStyle = `rgba(255,255,255,${pr})`; c.lineWidth = 3; c.beginPath();
          const base = Math.atan2(frente[1], frente[0]);
          c.arc(p.x, p.y - 10, 13, base - 1, base + 1); c.stroke();
          c.fillStyle = `rgba(255,224,102,${pr})`; c.fillRect(ax - 2, ay - 2, 4, 4);
        }
      } });
      ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
      if (p.onda > 0) {
        const r = 58 * (1 - p.onda / .45) + 8;
        c.strokeStyle = `rgba(255,107,0,${p.onda * 2})`; c.lineWidth = 4; c.beginPath(); c.arc(p.x, p.y - 8, r, 0, 6.28); c.stroke();
        c.strokeStyle = `rgba(255,224,102,${p.onda * 2})`; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y - 8, r * .7, 0, 6.28); c.stroke();
      }
      tiros.forEach(t => {
        c.fillStyle = 'rgba(255,204,34,.35)'; c.fillRect(t.x - t.vx * .02 - 3, t.y - t.vy * .02 - 3, 6, 6);
        c.fillStyle = '#1d120d'; c.fillRect(t.x - 4, t.y - 1, 6, 5); c.fillRect(t.x + 1, t.y - 9, 2, 9);
        c.fillStyle = '#ffcc22'; c.fillRect(t.x - 3, t.y, 4, 3); c.fillRect(t.x + 2, t.y - 8, 1, 8); c.fillRect(t.x + 2, t.y - 9, 4, 2);
      });
      parts.forEach(q => { c.fillStyle = q.cor; c.globalAlpha = Math.min(1, q.vida * 2.5); c.fillRect(q.x, q.y, q.tam, q.tam); });
      c.globalAlpha = 1;
      notasAr.forEach(q => { c.globalAlpha = Math.min(.8, q.vida / 2); c.fillStyle = q.cor; c.fillRect(q.x, q.y, 2, 2); c.fillRect(q.x + 1, q.y - 4, 1, 4); c.fillRect(q.x + 1, q.y - 4, 2, 1); });
      c.globalAlpha = 1;
      c.font = 'bold 8px sans-serif';
      textos.forEach(t => {
        c.globalAlpha = Math.min(1, t.vida * 2);
        c.fillStyle = '#1d120d'; c.fillText(t.txt, t.x + 1, t.y + 1);
        c.fillStyle = t.cor; c.fillText(t.txt, t.x, t.y);
      });
      c.globalAlpha = 1;
      c.restore();
      c.drawImage(vinheta, 0, 0);

      acHud += dt;
      if (acHud > .2) { acHud = 0; setHud({ nivel: est.nivel, xp: est.xp, coins: est.coins, hp: Math.round(p.hp), perto: pertoRef.current, cd1: p.cd1, cd2: p.cd2 }); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const kd = (e: KeyboardEvent) => { teclas.current[e.key] = true; };
    const ku = (e: KeyboardEvent) => { teclas.current[e.key] = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', ajustar); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); salvar(); };
  }, [criando, salvo, retrato]);

  const joyDown = (e: React.PointerEvent) => {
    if (joy.current.id !== -1) return;
    joy.current = { id: e.pointerId, ox: e.clientX, oy: e.clientY, dx: 0, dy: 0 };
    setJoyVis({ ox: e.clientX, oy: e.clientY, dx: 0, dy: 0 });
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const joyMove = (e: React.PointerEvent) => {
    if (e.pointerId !== joy.current.id) return;
    let dx = (e.clientX - joy.current.ox) / 45, dy = (e.clientY - joy.current.oy) / 45;
    const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    joy.current.dx = dx; joy.current.dy = dy;
    setJoyVis({ ox: joy.current.ox, oy: joy.current.oy, dx, dy });
  };
  const joyUp = (e: React.PointerEvent) => {
    if (e.pointerId !== joy.current.id) return;
    joy.current = { id: -1, ox: 0, oy: 0, dx: 0, dy: 0 }; setJoyVis(null);
  };
  const segurar = (k: 'atacar' | 'skill1' | 'skill2') => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); botoes.current[k] = true; },
    onPointerUp: () => { botoes.current[k] = false; },
    onPointerLeave: () => { botoes.current[k] = false; },
    onPointerCancel: () => { botoes.current[k] = false; },
  });
  const entrar = (pr: Predio) => {
    if (pr.destino === 'loja' || pr.destino === 'casa' || !onAbrir) { setAviso(`${pr.nome}: em breve! 🛠️`); setTimeout(() => setAviso(''), 2200); return; }
    onAbrir(pr.destino, pr.id);
  };

  const raiz = 'fixed inset-0 z-[9999] bg-[#14100d] text-white select-none overflow-hidden';
  const estiloRaiz = { touchAction: 'none' as const, WebkitUserSelect: 'none' as const, fontFamily: "'DM Sans', Arial, sans-serif" };
  const seguro = { paddingLeft: 'max(12px, env(safe-area-inset-left))', paddingRight: 'max(12px, env(safe-area-inset-right))' };

  // Celular em pé: pede para girar (o jogo só roda deitado)
  if (retrato) {
    return (
      <div className={raiz} style={estiloRaiz}>
        <div className="h-full flex flex-col items-center justify-center gap-5 p-8 text-center" style={{ background: 'radial-gradient(circle at 50% 40%, #2e7d32, #14100d 75%)' }}>
          <div className="text-7xl" style={{ animation: 'girarCel 1.8s ease-in-out infinite' }}>📱</div>
          <style>{'@keyframes girarCel{0%,20%{transform:rotate(0)}50%,80%{transform:rotate(-90deg)}100%{transform:rotate(0)}}'}</style>
          <h1 className="text-2xl font-black">Gire o celular</h1>
          <p className="text-white/80 max-w-xs">A Accord Land é jogada com o celular deitado. Se não girar, desative o bloqueio de rotação.</p>
          <button type="button" onClick={onSair} className="mt-2 h-12 px-6 rounded-2xl bg-white/15 font-bold">Voltar</button>
        </div>
      </div>
    );
  }

  if (criando) {
    const opc = (lista: string[], atual: string, set: (v: string) => void) => (
      <div className="flex flex-wrap gap-2">{lista.map(cor => (
        <button key={cor} type="button" onClick={() => set(cor)} className={`w-9 h-9 rounded-xl border-[3px] transition-transform ${atual === cor ? 'border-[#ffcc22] scale-110' : 'border-white/10'}`} style={{ background: cor }} aria-label={cor} />
      ))}</div>
    );
    const chip = (ativo: boolean) => `px-3 h-9 rounded-xl font-bold text-sm ${ativo ? 'bg-[#ff6b00]' : 'bg-white/10'}`;
    return (
      <div className={raiz} style={estiloRaiz}>
        <div className="h-full flex gap-4 py-3" style={{ ...seguro, paddingTop: 'max(12px, env(safe-area-inset-top))', paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          <div className="w-[38%] min-w-[180px] flex flex-col gap-3">
            <div className="flex-1 rounded-3xl flex items-center justify-center relative overflow-hidden" style={{ background: 'radial-gradient(circle at 50% 70%, #8bd36a, #2e7d32)' }}>
              <div className="absolute bottom-0 left-0 right-0 h-1/4 bg-black/10" />
              <BonecoPreview visual={visual} />
            </div>
            <button type="button" onClick={() => {
              const novo: Salvo = { nome: nomeJogador || salvo?.nome || 'Músico', visual, nivel: salvo?.nivel || 1, xp: salvo?.xp || 0, coins: salvo?.coins || 0 };
              localStorage.setItem(CHAVE, JSON.stringify(novo)); setSalvo(novo); setCriando(false);
            }} className="h-12 rounded-2xl bg-[#ff6b00] text-base font-black shadow-lg shrink-0">{salvo ? 'Salvar e voltar ▶' : 'Entrar na Accord Land ▶'}</button>
          </div>
          <div className="flex-1 min-w-0 overflow-y-auto pr-1">
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-xl font-black">Crie seu personagem</h1>
              <button type="button" onClick={onSair} className="w-9 h-9 rounded-full bg-white/10 text-lg shrink-0" aria-label="Sair">✕</button>
            </div>
            <div className="space-y-3 text-sm">
              <div><p className="font-bold mb-1.5 text-white/80">Pele</p>{opc(PELES, visual.pele, v => setVisual({ ...visual, pele: v }))}</div>
              <div><p className="font-bold mb-1.5 text-white/80">Cabelo</p>
                <div className="flex flex-wrap gap-2">{NOMES_CABELO.map((n, i) => <button key={n} type="button" onClick={() => setVisual({ ...visual, cabelo: i })} className={chip(visual.cabelo === i)}>{n}</button>)}</div>
              </div>
              <div><p className="font-bold mb-1.5 text-white/80">Cor do cabelo</p>{opc(CORES_CABELO, visual.corCabelo, v => setVisual({ ...visual, corCabelo: v }))}</div>
              <div><p className="font-bold mb-1.5 text-white/80">Olhos</p>
                <div className="flex gap-2">{['Abertos', 'Fechadinhos'].map((n, i) => <button key={n} type="button" onClick={() => setVisual({ ...visual, olhos: i })} className={chip(visual.olhos === i)}>{n}</button>)}</div>
              </div>
              <div><p className="font-bold mb-1.5 text-white/80">Camisa</p>{opc(CORES_ROUPA, visual.camisa, v => setVisual({ ...visual, camisa: v }))}</div>
              <div><p className="font-bold mb-1.5 text-white/80">Calça</p>{opc(CORES_ROUPA, visual.calca, v => setVisual({ ...visual, calca: v }))}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const xpMax = xpParaNivel(hud.nivel);
  return (
    <div className={raiz} style={estiloRaiz}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ imageRendering: 'pixelated' }} />
      <div className="absolute left-0 bottom-0 w-1/2 h-3/4" onPointerDown={joyDown} onPointerMove={joyMove} onPointerUp={joyUp} onPointerCancel={joyUp} />
      {joyVis ? (
        <div className="absolute pointer-events-none" style={{ left: joyVis.ox - 55, top: joyVis.oy - 55 }}>
          <div className="w-[110px] h-[110px] rounded-full bg-black/25 border-[3px] border-white/40" />
          <div className="absolute w-12 h-12 rounded-full bg-white/80 border-[3px] border-white shadow" style={{ left: 31 + joyVis.dx * 36, top: 31 + joyVis.dy * 36 }} />
        </div>
      ) : (
        <div className="absolute pointer-events-none bottom-6 w-[110px] h-[110px] rounded-full bg-black/20 border-[3px] border-white/25 flex items-center justify-center" style={{ left: 'max(28px, env(safe-area-inset-left))' }}>
          <div className="w-12 h-12 rounded-full bg-white/45" />
        </div>
      )}
      {/* HUD */}
      <div className="absolute left-0 right-0 top-0 flex items-start justify-between gap-2 pt-3 pointer-events-none" style={seguro}>
        <div className="flex items-center gap-2 bg-[#1d120d]/80 rounded-2xl p-1.5 pr-3 border border-white/10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#ffe066] to-[#ffb300] text-[#3b2400] font-black flex flex-col items-center justify-center leading-none shadow-inner"><span className="text-[8px]">NÍVEL</span><span className="text-base">{hud.nivel}</span></div>
          <div className="w-32 space-y-1">
            <div className="flex items-center gap-1"><span className="text-[9px] w-4">❤️</span><div className="flex-1 h-2.5 rounded-full bg-black/40 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#ff5252] to-[#ff8a80]" style={{ width: `${hud.hp}%` }} /></div></div>
            <div className="flex items-center gap-1"><span className="text-[9px] w-4">⭐</span><div className="flex-1 h-2.5 rounded-full bg-black/40 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#42a5f5] to-[#80d8ff]" style={{ width: `${hud.xp / xpMax * 100}%` }} /></div></div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setCriando(true)} className="pointer-events-auto h-10 px-3 rounded-2xl bg-[#1d120d]/80 border border-white/10 text-xs font-bold">👕 Visual</button>
          <div className="bg-[#1d120d]/80 border border-white/10 rounded-2xl px-3 h-10 flex items-center gap-1.5 font-black"><span className="w-4 h-4 rounded-full bg-gradient-to-b from-[#ffe066] to-[#ffa000] border border-[#7a5200]" />{hud.coins}</div>
          <button type="button" onClick={onSair} className="pointer-events-auto w-10 h-10 rounded-2xl bg-[#1d120d]/80 border border-white/10 text-lg" aria-label="Sair">✕</button>
        </div>
      </div>
      {hud.perto && (
        <button type="button" onClick={() => entrar(hud.perto!)} className="absolute left-1/2 -translate-x-1/2 top-16 px-5 h-11 rounded-2xl bg-[#ff6b00] border-2 border-[#ffcc22] font-black shadow-lg flex items-center gap-2">
          <span>{hud.perto.icone}</span> Entrar: {hud.perto.nome}
        </button>
      )}
      {aviso && <div className="absolute left-1/2 -translate-x-1/2 top-32 px-4 py-3 rounded-2xl bg-black/80 font-bold">{aviso}</div>}
      {/* botões de ação */}
      <div className="absolute bottom-4" style={{ right: 'max(16px, env(safe-area-inset-right))' }}>
        <div className="relative w-[180px] h-[150px]">
          <button type="button" {...segurar('atacar')} className="absolute right-0 bottom-0 w-[86px] h-[86px] rounded-full bg-gradient-to-b from-[#ff8a3d] to-[#e65100] border-4 border-white/50 font-black text-xs shadow-[0_5px_0_#8a3000] active:translate-y-1 active:shadow-none flex flex-col items-center justify-center gap-0.5"><span className="text-2xl">⚔️</span>Atacar</button>
          <button type="button" {...segurar('skill1')} className="absolute left-2 bottom-1 w-[62px] h-[62px] rounded-full bg-gradient-to-b from-[#ffe066] to-[#f9a825] text-[#3b2400] border-4 border-white/50 font-black text-[10px] shadow-[0_4px_0_#9a6b00] active:translate-y-1 active:shadow-none overflow-hidden flex flex-col items-center justify-center">
            <span className="text-lg leading-none">🎵</span>Nota{hud.cd1 > 0 && <span className="absolute inset-0 bg-black/55 text-white flex items-center justify-center text-sm">{hud.cd1.toFixed(1)}</span>}
          </button>
          <button type="button" {...segurar('skill2')} className="absolute right-[92px] top-0 w-[62px] h-[62px] rounded-full bg-gradient-to-b from-[#a375ff] to-[#6a2fe0] border-4 border-white/50 font-black text-[10px] shadow-[0_4px_0_#3d1690] active:translate-y-1 active:shadow-none overflow-hidden flex flex-col items-center justify-center">
            <span className="text-lg leading-none">🔊</span>Onda{hud.cd2 > 0 && <span className="absolute inset-0 bg-black/55 text-white flex items-center justify-center text-sm">{Math.ceil(hud.cd2)}</span>}
          </button>
        </div>
      </div>
    </div>
  );
}

function BonecoPreview({ visual }: { visual: Visual }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const c = cv.getContext('2d')!; c.imageSmoothingEnabled = false;
    let raf = 0;
    const tick = (t: number) => {
      c.clearRect(0, 0, cv.width, cv.height);
      desenharBoneco(c, visual, 40, 72, 0, t / 170, 2.6);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visual]);
  return <canvas ref={ref} width={80} height={84} className="w-36 h-36" style={{ imageRendering: 'pixelated' }} />;
}
