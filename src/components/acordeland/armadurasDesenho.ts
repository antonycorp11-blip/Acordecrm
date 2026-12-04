import { COR_RARIDADE, nivelArmadura, obterArmaduraPorId, type PecaArmadura } from './armaduras';

// Desenho das armaduras: cada CONJUNTO tem silhueta e cores próprias em cada peça.
// Coordenadas no "quadro" do personagem (escala 1): cabeça x 0..12 y 0..11, tronco y 10.5..19, pernas y 18..23
// (pernas em x 1.5..5.5 e 6.5..10.5). A mesma rotina desenha no jogo e nas miniaturas da Armaria.

type Retangulo = (x: number, y: number, w: number, h: number, cor: string) => void;
const E = '#171422'; // contorno
const OURO = '#fbbf24', OURO_L = '#fde68a', PRATA = '#cbd5e1', BRANCO = '#ffffff';

export function desenharPecaArmadura(R: Retangulo, id: string | undefined, peca: PecaArmadura, agora = 0): void {
  const a = obterArmaduraPorId(id);
  if (!a || a.peca !== peca) return;
  const O = (x: number, y: number, w: number, h: number, c: string) => { R(x - .5, y - .5, w + 1, h + 1, E); R(x, y, w, h, c); };
  const t = a.tema;
  const pulso = agora ? (Math.sin(agora / 260 + t.length) + 1) / 2 : 1;
  if (DESENHOS_BOSS[t]) desenharConjuntoBoss(t, peca, R, O, pulso);
  else if (peca === 'capacete') capacete(t, R, O, pulso);
  else if (peca === 'peito') peito(t, R, O, pulso);
  else botas(t, R, O, pulso);

  // brilho de raridade e de aprimoramento (+7 em diante)
  const n = nivelArmadura(id);
  const yy = peca === 'capacete' ? -4 : peca === 'peito' ? 12 : 20;
  if (a.raridade === 'lendaria' || a.raridade === 'suprema' || n >= 7) {
    const cor = n >= 7 ? BRANCO : COR_RARIDADE[a.raridade];
    if (pulso > .35) { R(-2.5, yy + 1, 1, 1, cor); R(13.5, yy - 1, 1, 1, cor); }
    if (pulso > .7) { R(5.5, yy - 3, 1, 1, cor); }
    if (a.raridade === 'suprema') {
      R(-4, yy - 2 + pulso * 2, 2, 2, '#7df9e4');
      R(14, yy + 2 - pulso * 2, 2, 2, '#fef9c3');
    }
  } else if (a.raridade === 'epica' && pulso > .6) {
    R(12.5, yy, 1, 1, COR_RARIDADE.epica);
  }
}

const DESENHOS_BOSS: Record<string, { base: string; luz: string; sombra: string; gema: string; motivo: number }> = {
  baiao: { base: '#a16207', luz: '#fde68a', sombra: '#713f12', gema: '#22c55e', motivo: 0 },
  pop: { base: '#9d174d', luz: '#f9a8d4', sombra: '#500724', gema: '#67e8f9', motivo: 1 },
  montanha: { base: '#881337', luz: '#fda4af', sombra: '#4c0519', gema: '#fbbf24', motivo: 2 },
  pantano_blues: { base: '#1e40af', luz: '#93c5fd', sombra: '#172554', gema: '#38bdf8', motivo: 3 },
  ilha: { base: '#166534', luz: '#86efac', sombra: '#14532d', gema: '#fde047', motivo: 4 },
  nuvem: { base: '#0e7490', luz: '#cffafe', sombra: '#155e75', gema: '#f9a8d4', motivo: 5 },
  mata: { base: '#3f6212', luz: '#d9f99d', sombra: '#365314', gema: '#fbbf24', motivo: 6 },
};

function desenharConjuntoBoss(t: string, peca: PecaArmadura, R: Retangulo, O: Retangulo, pulso: number): void {
  const d = DESENHOS_BOSS[t];
  if (peca === 'capacete') {
    O(-1, -1, 14, 4, d.base); R(0, -1, 12, 1, d.luz);
    if (d.motivo === 0) { O(3, -6, 6, 5, d.sombra); R(5, -6, 2, 4, d.gema); }
    else if (d.motivo === 1) { O(0, -4, 12, 3, d.sombra); R(2, -3, 8, 1, d.gema); }
    else if (d.motivo === 2) { O(-2, -6, 4, 5, d.luz); O(10, -6, 4, 5, d.luz); }
    else if (d.motivo === 3) { O(1, -6, 10, 5, d.sombra); R(2, -3, 8, 1, d.gema); }
    else if (d.motivo === 4) { O(2, -5, 8, 4, d.sombra); R(4, -7, 4, 3, d.gema); }
    else if (d.motivo === 5) { R(-2, -5 - pulso, 16, 2, d.luz); R(4, -7 - pulso, 4, 2, d.gema); }
    else { O(0, -6, 12, 5, d.sombra); R(5, -8, 2, 5, d.gema); }
  } else if (peca === 'peito') {
    O(0, 10.5, 12, 8.5, d.base); R(1, 11, 10, 1, d.luz); R(1, 18, 10, 1, d.sombra);
    O(-2, 10, 3, 4, d.sombra); O(11, 10, 3, 4, d.sombra);
    if (d.motivo % 2 === 0) { R(5, 12, 2, 5, d.gema); R(3, 14, 6, 1, d.gema); }
    else { R(3, 12, 6, 5, d.sombra); R(4, 13, 4, 3, d.gema); }
    if (d.motivo === 5 || d.motivo === 6) { R(-3, 13 - pulso, 2, 7, d.luz); R(13, 13 - pulso, 2, 7, d.luz); }
  } else {
    for (const x of [1.5, 6.5]) { O(x, 18.5, 4, 4.5, d.base); R(x, 19, 4, 1, d.luz); R(x, 22.5, 4.5, 1, d.sombra); R(x + 1.5, 20, 1, 2, d.gema); }
    if (d.motivo === 2 || d.motivo === 6) { R(0, 18, 2, 3, d.luz); R(11, 18, 2, 3, d.luz); }
    if (d.motivo === 5) { R(-1, 20 - pulso, 2, 1, d.luz); R(12, 20 - pulso, 2, 1, d.luz); }
  }
}

function capacete(t: string, R: Retangulo, O: Retangulo, p: number) {
  switch (t) {
    case 'ensaio': // boina caída de lado
      O(-1, -2, 11, 3, '#64748b'); R(0, -2, 9, 1, '#94a3b8'); O(8, -1, 4, 2, '#475569'); O(4, -3.5, 2, 1.5, '#334155'); break;
    case 'samba': // chapéu de palha com aba larga e fita colorida
      O(-3, -1, 18, 1.6, '#f5d27a'); O(1, -5, 10, 4, '#eab308'); R(1, -2, 10, 1, '#dc2626'); R(1, -2.5, 10, .6, '#16a34a'); R(2, -5, 2, 1, '#fde68a'); break;
    case 'folk': // chapéu de vaqueiro com aba curva
      O(-3, -1.5, 18, 1.6, '#7c4a24'); R(-3, -2.5, 2, 1.2, '#7c4a24'); R(13, -2.5, 2, 1.2, '#7c4a24');
      O(1, -6, 10, 5, '#92582c'); R(5, -6, 2, 2, '#5c3517'); R(1, -2, 10, 1, '#e8b776'); break;
    case 'estudio': // fones grandes com arco
      O(-2.5, 2, 3.5, 6, '#0f172a'); O(11, 2, 3.5, 6, '#0f172a'); R(-2, 3, 2.5, 4, '#22d3ee'); R(11.5, 3, 2.5, 4, '#22d3ee');
      O(-1, -3, 14, 2, '#1e293b'); R(-1.5, -1, 1.5, 3, '#1e293b'); R(12, -1, 1.5, 3, '#1e293b'); R(4, -3, 4, 1, '#38bdf8'); break;
    case 'jazz': // fedora com vinco e fita
      O(-2, -1.5, 16, 1.6, '#3f3a5c'); O(1, -5.5, 10, 4, '#4b4570'); R(5, -5.5, 2, 1, '#2b2747'); R(1, -2.5, 10, 1, '#d8c298'); R(9, -2.6, 1, 1.2, '#f87171'); break;
    case 'rock': // moicano de espinhos + bandana
      O(0, 0, 12, 2.5, '#9b263d'); R(0, .5, 12, .8, '#f87171');
      for (let i = 0; i < 4; i++) { O(1.5 + i * 2.6, -4 - (i % 2) * 1.5, 1.6, 4 + (i % 2) * 1.5, '#e5e7eb'); }
      R(11, 1, 2.5, 2, '#9b263d'); break;
    case 'bossa': // boina com flor
      O(-1, -2.5, 13, 3, '#2f8a83'); R(0, -2.5, 11, 1, '#5eead4'); O(4.5, -4, 2, 1.5, '#1d5d58'); O(9, -3, 2.5, 2.5, '#f472b6'); R(9.8, -2.2, 1, 1, '#fde047'); break;
    case 'blues': // chapéu-coco arredondado
      O(-2, -1, 16, 1.4, '#1e3a8a'); O(1, -4, 10, 3, '#1d4ed8'); O(2, -5.5, 8, 1.8, '#1d4ed8'); R(1, -1.8, 10, .8, '#93c5fd'); R(3, -5, 3, .8, '#60a5fa'); break;
    case 'opera': // diadema com gema e fitas
      O(0, -1, 12, 1.6, '#f5acd7'); O(4.5, -4, 3, 3, '#9b397a'); R(5.2, -3.3, 1.6, 1.6, '#f0abfc');
      O(1, -2.5, 2, 1.5, '#9b397a'); O(9, -2.5, 2, 1.5, '#9b397a'); R(-1, 1, 1, 5, '#f472b6'); R(12, 1, 1, 5, '#f472b6'); break;
    case 'maestro': // cartola alta com faixa dourada
      O(-2, -1.5, 16, 1.6, '#161729'); O(1.5, -9, 9, 7.5, '#25234a'); R(2, -9, 2, 7, '#3b3870'); R(1.5, -3.5, 9, 1.2, OURO); R(9, -3.6, 1, 1.4, OURO_L); break;
    case 'clave': // coroa arcana com a clave de sol no centro
      O(-.5, -1.5, 13, 2, '#5b2a9c'); for (const x of [0, 9.5]) O(x, -3.5, 2.5, 2, '#7645b7');
      O(5, -7, 2, 6, '#d8b4fe'); O(3.5, -6, 2, 1.5, '#d8b4fe'); O(6.5, -4, 2, 1.5, '#d8b4fe'); R(5.5, -1, 1, 1, OURO); break;
    case 'ritual': // máscara tribal com penas
      O(-.5, 2, 13, 5, '#b14d41'); R(1.5, 3.5, 3, 1.5, E); R(7.5, 3.5, 3, 1.5, E); R(0, 6, 12, .8, '#ffbc80');
      for (let i = 0; i < 3; i++) O(2 + i * 3.5, -5 + (i === 1 ? -2 : 0), 1.6, 6 + (i === 1 ? 2 : 0), ['#f97316', '#22c55e', '#facc15'][i]); break;
    case 'orquestra': // coroa real de 5 pontas com veludo e gemas
      O(-.5, -2.5, 13, 3, OURO); O(1, -4.5, 10, 2, '#b91c1c');
      for (let i = 0; i < 5; i++) O(-.5 + i * 3, -6.5 - (i === 2 ? 1.5 : 0), 1.6, 3.5, OURO);
      R(2, -2, 1.2, 1.2, '#22d3ee'); R(5.4, -2, 1.2, 1.2, '#ef4444'); R(8.8, -2, 1.2, 1.2, '#22c55e'); R(0, -2.5, 12, .6, OURO_L); break;
    case 'celestial': // auréola flutuante e diadema de estrelas
      R(1, -6 + p, 10, 1.2, `rgba(255,255,240,${.55 + p * .45})`); R(0, -5.5 + p, 1.5, 1, '#fef9c3'); R(10.5, -5.5 + p, 1.5, 1, '#fef9c3');
      O(.5, -1.2, 11, 1.4, '#e0e7ff'); for (const x of [2, 5.5, 9]) { R(x, -2.6, 1, 1.4, BRANCO); R(x - .5, -2.1, 2, .5, BRANCO); } break;
    case 'trovao': // elmo de cavaleiro com viseira e chifres de raio
      O(-1, -2, 14, 8, '#3b4799'); R(0, 3, 12, 1.4, E); R(1, 3.2, 10, .8, '#facc15'); R(0, -2, 12, 1, '#6c7bd8');
      O(-3, -5, 2, 4, '#facc15'); O(-4, -6, 2, 2, '#facc15'); O(13, -5, 2, 4, '#facc15'); O(14, -6, 2, 2, '#facc15'); break;
    case 'tempo': // coroa de ampulheta com asas
      O(1, -2, 10, 2, '#a36bba'); O(4.5, -7, 3, 5, '#f4d2fb'); R(5, -6, 2, 1, OURO); R(5.5, -4.5, 1, 1.5, OURO); R(5, -3, 2, .8, OURO);
      O(-3, -3, 3.5, 2, '#e9d5ff'); R(-4, -4, 2, 1.5, '#e9d5ff'); O(11.5, -3, 3.5, 2, '#e9d5ff'); R(14, -4, 2, 1.5, '#e9d5ff'); break;
    default:
      O(-1, -3, 14, 5, '#64748b');
  }
}

function peito(t: string, R: Retangulo, O: Retangulo, p: number) {
  const tronco = (c: string, l: string, s: string) => { O(.5, 10.5, 11, 8.5, c); R(1, 11, 10, 1, l); R(1, 17.5, 10, 1, s); };
  const ombros = (c: string, w = 3, h = 3) => { O(-1 - (w - 3), 10, w, h, c); O(10 + .5, 10, w, h, c); };
  switch (t) {
    case 'ensaio': tronco('#516272', '#7b8ea1', '#3a4756'); R(5, 11, 2, 8, '#cbd5e1'); for (const y of [12.5, 14.5, 16.5]) R(6.4, y, .8, .8, '#334155'); break;
    case 'samba': tronco('#facc15', '#fde68a', '#ca8a04'); for (let i = 0; i < 3; i++) R(1, 12 + i * 2, 10, .9, ['#16a34a', '#dc2626', '#2563eb'][i]); O(-1.5, 11, 2.5, 2, '#fb923c'); O(11, 11, 2.5, 2, '#fb923c'); break;
    case 'folk': tronco('#8a5a35', '#b07a4c', '#5b3a22'); R(5.5, 11, 1, 7, '#5b3a22'); for (let i = 0; i < 6; i++) R(1 + i * 1.8, 18.5, .8, 2, '#e8b776'); ombros('#6b4426', 3, 2); break;
    case 'estudio': tronco('#1e293b', '#334155', '#0f172a'); O(3.5, 12, 5, 5, '#0b1220'); R(4.5, 13, 3, 3, '#22d3ee'); R(5.4, 13.9, 1.2, 1.2, '#0b1220'); R(0, 10.5, 12, 1.5, '#334155'); break;
    case 'jazz': tronco('#3f3a5c', '#5b5480', '#25233d'); R(4, 11, 4, 3, '#f1f5f9'); R(5.4, 11, 1.2, 6, '#b91c1c'); R(2.5, 11, 1.5, 5, '#2b2747'); R(8, 11, 1.5, 5, '#2b2747'); ombros('#3f3a5c', 3, 2); break;
    case 'rock': tronco('#111827', '#374151', '#030712'); R(4.5, 11, 3, 7, '#9b263d'); for (const y of [12, 14.5, 17]) { R(2, y, 1, 1, PRATA); R(9, y, 1, 1, PRATA); }
      O(-2, 9.5, 3.5, 3, '#1f2937'); O(10.5, 9.5, 3.5, 3, '#1f2937'); R(-1.5, 8.5, 1, 1.5, PRATA); R(12.5, 8.5, 1, 1.5, PRATA); break;
    case 'bossa': tronco('#e2e8f0', '#f8fafc', '#94a3b8'); for (let i = 0; i < 4; i++) R(1, 11.5 + i * 2, 10, 1, '#2f8a83'); R(4.5, 10.5, 3, 1.5, '#f8fafc'); break;
    case 'blues': tronco('#1e3a8a', '#3b62c4', '#172554'); R(4, 11, 4, 2.5, '#e0f2fe'); R(5.4, 11, 1.2, 5, '#93c5fd'); R(8.5, 14, 2, 1.5, '#172554'); R(8.6, 14.2, 2, .5, OURO); break;
    case 'opera': // manto longo + gola alta
      O(-2.5, 10.5, 2.5, 11, '#6b1f52'); O(12, 10.5, 2.5, 11, '#6b1f52'); tronco('#9b397a', '#f5acd7', '#4c1d54'); O(2, 9.5, 8, 1.8, '#f5acd7'); R(5, 12, 2, 5, '#f0abfc'); break;
    case 'maestro': // fraque com abas longas e gravata-borboleta
      O(.5, 17, 3, 5, '#161729'); O(8.5, 17, 3, 5, '#161729'); tronco('#25234a', '#3b3870', '#161729'); R(4, 11, 4, 6, '#f8fafc');
      R(4, 11.3, 1.6, 1.4, E); R(6.4, 11.3, 1.6, 1.4, E); R(5.4, 11.6, 1.2, .8, OURO); for (const y of [13.5, 15.5]) R(5.6, y, .8, .8, OURO); break;
    case 'clave': // armadura de placas com emblema de clave
      tronco('#5b2a9c', '#8b5cf6', '#34205b'); O(-2, 9.5, 4, 3.5, '#7645b7'); O(10, 9.5, 4, 3.5, '#7645b7');
      O(5, 11.5, 2, 5.5, '#d8b4fe'); R(4, 12.5, 1.5, 1.2, '#d8b4fe'); R(6.5, 14.5, 1.5, 1.2, '#d8b4fe'); R(5.5, 17, 1, .8, OURO); break;
    case 'ritual': // peitoral tribal com tambor e ossos
      tronco('#7c2d12', '#b14d41', '#431407'); O(3.5, 12, 5, 4, '#ffbc80'); R(3.5, 13.2, 5, .7, '#7c2d12'); R(3.5, 14.6, 5, .7, '#7c2d12');
      for (const x of [-1.5, 11]) { O(x, 10.5, 2.5, 1.2, '#fef3c7'); O(x, 12.5, 2.5, 1.2, '#fef3c7'); } break;
    case 'orquestra': // placas douradas + capa vermelha + ombreiras grandes
      O(-2.5, 11, 2, 10, '#991b1b'); O(12.5, 11, 2, 10, '#991b1b'); tronco(OURO, OURO_L, '#a16207');
      O(-2.5, 9, 4.5, 4, OURO); O(10, 9, 4.5, 4, OURO); R(-1.5, 9.5, 2.5, 1, OURO_L); R(11, 9.5, 2.5, 1, OURO_L);
      O(4.5, 12.5, 3, 3, '#b91c1c'); R(5.2, 13.2, 1.6, 1.6, '#fca5a5'); break;
    case 'celestial': // túnica branca com estrela que brilha + asinhas
      R(-4, 11 - p, 3, 4, 'rgba(224,231,255,.85)'); R(13, 11 - p, 3, 4, 'rgba(224,231,255,.85)'); tronco('#e0e7ff', BRANCO, '#a5b4fc');
      R(5, 12, 2, 4, `rgba(253,224,71,${.6 + p * .4})`); R(4, 13, 4, 2, `rgba(253,224,71,${.6 + p * .4})`); R(1, 17.5, 10, 1, OURO); break;
    case 'trovao': // armadura pesada com raio e ombreiras espinhosas
      tronco('#2e3a8c', '#4652b0', '#1e255e'); O(-3, 9, 5, 4.5, '#3b4799'); O(10, 9, 5, 4.5, '#3b4799');
      R(-3, 8, 1, 1.5, '#facc15'); R(14, 8, 1, 1.5, '#facc15'); O(5, 11.5, 2, 3, '#facc15'); O(4, 14, 2, 3, '#facc15'); break;
    case 'tempo': // placas com mostrador de relógio e engrenagens
      tronco('#7e4a96', '#a36bba', '#4c325e'); O(3.5, 12, 5, 5, '#f4d2fb'); R(5.8, 12.6, .6, 2, E); R(5.8, 14.4, 2, .6, E);
      O(-2, 9.5, 3.5, 3.5, OURO); O(10.5, 9.5, 3.5, 3.5, OURO); R(-1, 10.5, 1.5, 1.5, '#a16207'); R(11.5, 10.5, 1.5, 1.5, '#a16207'); break;
    default:
      tronco('#64748b', '#94a3b8', '#334155');
  }
}

function botas(t: string, R: Retangulo, O: Retangulo, p: number) {
  const par = (fn: (x: number) => void) => { fn(1.5); fn(6.5); };
  switch (t) {
    case 'ensaio': par(x => { O(x, 20.5, 4, 2.5, '#475569'); R(x, 22.5, 4.5, .8, '#1f2937'); }); break;
    case 'samba': par(x => { O(x, 21.5, 4, 1.5, '#fde68a'); R(x + .5, 20, .8, 2, '#dc2626'); R(x + 2.5, 20, .8, 2, '#16a34a'); }); break;
    case 'folk': par(x => { O(x, 18.5, 4, 4.5, '#7c4a24'); R(x, 18.5, 4, 1, '#b07a4c'); R(x + 3.5, 22, 1.5, 1.2, '#5b3517'); R(x + 1, 20, 2, .7, '#e8b776'); }); break;
    case 'estudio': par(x => { O(x, 20.5, 4.5, 2.5, '#1e293b'); R(x, 22.4, 4.5, .9, BRANCO); R(x + 1, 21, 2, .6, '#22d3ee'); }); break;
    case 'jazz': par(x => { O(x, 21, 4.5, 2, '#111827'); R(x, 21, 2.2, 1.2, BRANCO); }); break;
    case 'rock': par(x => { O(x, 18, 4, 5, '#111827'); R(x, 19, 4, .8, PRATA); R(x, 21, 4, .8, PRATA); R(x, 22.5, 4.5, .9, '#4b5563'); }); break;
    case 'bossa': par(x => { O(x, 21, 4.5, 2, '#7c4a24'); R(x + 1, 21.2, 2.5, .7, '#2f8a83'); }); break;
    case 'blues': par(x => { O(x, 19, 4, 4, '#78350f'); R(x, 19, 4, .9, '#92400e'); R(x + 1, 20.5, 2, .7, OURO); }); break;
    case 'opera': par(x => { O(x, 19, 4, 4, '#9b397a'); R(x + 3.2, 22, 1, 1.4, '#4c1d54'); R(x - .5, 19.5, 1, 2, '#f472b6'); R(x + 1, 20, 2, .7, '#f5acd7'); }); break;
    case 'maestro': par(x => { O(x, 21, 4.5, 2, '#0b0c18'); R(x + .5, 21.2, 2, .6, '#94a3b8'); R(x, 20.3, 4, .7, BRANCO); }); break;
    case 'clave': par(x => { O(x, 18, 4, 5, '#5b2a9c'); O(x + .5, 18.5, 3, 2, '#d8b4fe'); R(x + 1.4, 18.9, 1.2, 1.2, OURO); R(x, 22.4, 4.5, .9, '#34205b'); }); break;
    case 'ritual': par(x => { O(x, 21, 4, 2, '#7c2d12'); R(x, 19, 4, 1, '#ffbc80'); R(x - .5, 18, 1, 2.5, '#22c55e'); R(x + 3.5, 18, 1, 2.5, '#f97316'); }); break;
    case 'orquestra': par(x => { O(x, 18, 4, 5, OURO); O(x - .3, 18.2, 4.6, 2, OURO_L); R(x + 1.4, 18.6, 1.2, 1.2, '#b91c1c'); R(x, 22.4, 4.5, .9, '#a16207'); }); break;
    case 'celestial': par(x => { O(x, 19.5, 4, 3.5, '#e0e7ff'); R(x - 2, 20 - p, 2, 1.2, BRANCO); R(x - 2.5, 21 - p, 2, 1, '#e0e7ff'); R(x, 22.4, 4.5, .9, OURO); }); break;
    case 'trovao': par(x => { O(x, 18, 4.5, 5, '#3b4799'); R(x, 19, 4.5, .9, '#6c7bd8'); R(x + 1.5, 20.5, 1.5, 1.5, '#facc15'); R(x + 4, 21.5, 1.2, 1.2, '#facc15'); }); break;
    case 'tempo': par(x => { O(x, 18.5, 4, 4.5, '#7e4a96'); O(x + .8, 19, 2.4, 2.4, OURO); R(x + 1.7, 19.9, .6, .6, E); R(x, 22.4, 4.5, .9, '#4c325e'); }); break;
    default: par(x => O(x, 20, 4, 3, '#475569'));
  }
}
