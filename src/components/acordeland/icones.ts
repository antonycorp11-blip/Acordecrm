// Ícones pixel art da Accord Land, desenhados em código (grade 8x8). Sem emoji em lugar nenhum.
// Uso: <Icone n="espada" /> no React (Icone.tsx) ou desenharIcone(ctx, 'espada', x, y, tam) no canvas.

const PAL: Record<string, string> = {
  k: '#1b1310', w: '#ffffff', s: '#cbd5e1', d: '#64748b', y: '#facc15', l: '#fef08a', o: '#f97316',
  r: '#ef4444', R: '#991b1b', g: '#22c55e', G: '#15803d', b: '#3b82f6', B: '#1e40af', c: '#67e8f9',
  p: '#a855f7', P: '#6b21a8', m: '#f472b6', n: '#a16207', N: '#713f12', e: '#f5c49b',
};

const G: Record<string, string[]> = {
  espada: ['.....kkk', '....kwsk', '...kwsk.', 'y.kwsk..', 'yykwk...', '.yyk....', 'kny.y...', 'kk......'],
  escudo: ['.kkkkkk.', 'kbbwbbbk', 'kbbwbbbk', 'kwwwwwwk', 'kbbwbbbk', '.kbwbbk.', '..kwbk..', '...kk...'],
  raio: ['....kkk.', '...kyyk.', '..kyyk..', '.kyyykk.', '.kkyyyk.', '...kyk..', '..kyk...', '..kk....'],
  brilho: ['...kk...', '...yy...', '..kyyk..', 'kyylwyyk', 'kyywlyyk', '..kyyk..', '...yy...', '...kk...'],
  moeda: ['..kkkk..', '.kyyyyk.', 'kyylyyok', 'kyylyyok', 'kyylyyok', 'kyyyyyok', '.kooook.', '..kkkk..'],
  estrela: ['...kk...', '..kyyk..', 'kkyylykk', 'kyyyyyyk', '.kyyyyk.', '.kyyyyk.', '.kykkyk.', '.kk..kk.'],
  coroa: ['k..kk..k', 'yk.yy.ky', 'yykyykyy', 'yyyyyyyy', 'yryybyry', 'yyyyyyyy', 'kkkkkkkk', '........'],
  pessoas: ['..kk....', '.keek.kk', '.keekkee', '..kkkkee', '.kbbk.kk', 'kbbbbkgg', 'kbbbbkgg', 'kkkkkkkk'],
  trofeu: ['kkkkkkkk', 'kyylyyyk', 'kyylyyyk', '.kyyyyk.', '..kyyk..', '...kk...', '..kyyk..', '.kkkkkk.'],
  forca: ['........', '.kkkk...', 'keeeek..', 'keeeeekk', 'keeeeeek', '.keeeeek', '..keeeek', '...kkkk.'],
  ok: ['kkkkkkkk', 'kggggggk', 'kggggwgk', 'kgggwggk', 'kwgwgggk', 'kgwggggk', 'kggggggk', 'kkkkkkkk'],
  erro: ['kkkkkkkk', 'krrrrrrk', 'krwrrwrk', 'krrwwrrk', 'krrwwrrk', 'krwrrwrk', 'krrrrrrk', 'kkkkkkkk'],
  casa: ['...kk...', '..krrk..', '.krrrrk.', 'krrrrrrk', '.kssssk.', '.kbsnsk.', '.kssnsk.', '.kkkkkk.'],
  martelo: ['.kkkkk..', 'kssssdk.', 'kssssdk.', '.kkknkk.', '...knk..', '...knk..', '...knk..', '...kkk..'],
  orbe: ['..kkkk..', '.kppcpk.', 'kppcwppk', 'kppppppk', 'kpppppPk', '.kppPPk.', '.kkkkkk.', 'knnnnnnk'],
  peca: ['...kk...', '..kggk..', 'kkkggkkk', 'kggggggk', 'kgggggk.', 'kggggggk', 'kggggggk', 'kkkkkkkk'],
  tambor: ['k......k', '.k....k.', '.kwwwwk.', 'kwwwwwwk', 'krrrrrrk', 'krwrrwrk', 'krrwwrrk', '.kkkkkk.'],
  nota: ['...kkkk.', '...kpppk', '...kpkkk', '...kp...', '...kp...', '.kkkp...', 'kpppp...', '.kkkk...'],
  chave: ['.kkk....', 'kyyyk...', 'ky.yk...', 'kyyykkkk', '.kkyyyyk', '....kyky', '....k.k.', '........'],
  balao: ['.kkkkkk.', 'kwwwwwwk', 'kwdwdwdk', 'kwwwwwwk', '.kkwkkk.', '..kwk...', '..kk....', '........'],
  presente: ['.rk..kr.', '..rkkr..', 'kkkyykkk', 'krryyrrk', 'kkkyykkk', 'krryyrrk', 'krryyrrk', 'kkkkkkkk'],
  sacola: ['..kkkk..', '.k....k.', 'kkkkkkkk', 'kmmmmmmk', 'kmmwwmmk', 'kmmmmmmk', 'kmmmmmmk', 'kkkkkkkk'],
  ampulheta: ['kkkkkkkk', '.kllllk.', '..klk...', '...kk...', '..kyyk..', '.kyyyyk.', 'kkkkkkkk', '........'],
  teclado: ['........', 'kkkkkkkk', 'kwkwkkwk', 'kwkwkkwk', 'kwwwwwwk', 'kwwwwwwk', 'kkkkkkkk', '........'],
  mochila: ['..kkkk..', '.knnnnk.', 'knnnnnnk', 'kNkkkkNk', 'kNnyynNk', 'kNnnnnNk', 'kNnnnnNk', 'kkkkkkkk'],
  guitarra: ['......kk', '.....ksk', '....ksk.', '.kkkkk..', 'kooook..', 'kokkok..', 'koooook.', '.kkkkk..'],
  microfone: ['...kkk..', '..ksssk.', '..ksdsk.', '..ksssk.', '...kkk..', '...kdk..', '...kdk..', '..kkkkk.'],
  livro: ['kkkkkkk.', 'kbbbbbbk', 'kbwwwwbk', 'kbbbbbbk', 'kbwwwwbk', 'kbbbbbbk', 'kwwwwwwk', 'kkkkkkkk'],
  pergaminho: ['.kkkkkk.', 'knllllnk', '.klkklk.', '.kllllk.', '.klkklk.', '.kllllk.', 'knllllnk', '.kkkkkk.'],
  gema: ['........', '.kkkkkk.', 'kcwccbck', 'kkkkkkkk', '.kccwbk.', '..kcbk..', '...kk...', '........'],
  envelope: ['........', 'kkkkkkkk', 'kkwwwwkk', 'kwkwwkwk', 'kwwkkwwk', 'kwwwwwwk', 'kkkkkkkk', '........'],
  grafico: ['......kk', '.....kgk', '..kk.kgk', '.kbk.kgk', '.kbkkkgk', '.kbkrkgk', '.kbkrkgk', 'kkkkkkkk'],
  gota: ['...kk...', '..kbbk..', '.kbbbbk.', '.kbwbbk.', 'kbwbbbbk', 'kbbbbbBk', '.kbbbBk.', '..kkkk..'],
  fogo: ['...k....', '..kok...', '..kook.k', '.koyokok', 'koyyyook', 'koylyyok', '.koyyok.', '..kkkk..'],
  explosao: ['k..k..k.', '.kyok.k.', '.kyyyok.', 'kolwlyok', '.kyyyok.', '.koyoyk.', '.k..k.k.', 'k.....k.'],
  vento: ['........', 'sssss...', '.....s..', 'wwwwws..', '........', '.ssssss.', '.......s', '.sssss..'],
  mao: ['.k.k.k..', 'kekekek.', 'kekekek.', 'kekekekk', 'keeeeeek', 'keeeeeek', '.keeeek.', '..kkkk..'],
  monstro: ['.k....k.', 'kgk..kgk', 'kggkkggk', 'kgwggwgk', 'kgkggkgk', 'kggggggk', '.kgrrgk.', '..kkkk..'],
  sol: ['...y....', '.y.kk.y.', '..kyyk..', 'ykyllyky', '.kyyyyk.', '..kyyk..', '.y.kk.y.', '...y....'],
  lua: ['..kkk...', '.kyyk...', 'kyyk....', 'kyk.....', 'kyk.....', 'kyyk..k.', '.kyyyyk.', '..kkkk..'],
  alvo: ['..kkkk..', '.krrrrk.', 'krwwwwrk', 'krwrrwrk', 'krwrrwrk', 'krwwwwrk', '.krrrrk.', '..kkkk..'],
  controle: ['........', '.kkkkkk.', 'kddddddk', 'kdwddrdk', 'kwwwdddk', 'kdwdgddk', 'kddkkddk', '.kk..kk.'],
  camisa: ['.kk..kk.', 'kbbkkbbk', 'kbbbbbbk', '.kbbbbk.', '.kbbbbk.', '.kbbbbk.', '.kbbbbk.', '.kkkkkk.'],
  capacete: ['........', '..kkkk..', '.kssssk.', 'ksswssdk', 'kssssssk', 'kkkkkkkk', 'k.kddk.k', '........'],
  botas: ['........', '.kkk....', '.knk....', '.knk....', '.knnkk..', '.knnnnk.', '.kNNNNk.', '.kkkkkk.'],
  medalha: ['.kr..bk.', '..krbk..', '...kk...', '..kyyk..', '.kyllyk.', '.kylyyk.', '..kyyk..', '...kk...'],
  coracao: ['.kk..kk.', 'krrkkrrk', 'krwrrrrk', 'krrrrrrk', '.krrrrk.', '..krrk..', '...kk...', '........'],
  cadeado: ['..dddd..', '.dk..kd.', '.d....d.', 'kkkkkkkk', 'kyyyyyyk', 'kyykkyyk', 'kyyyyyyk', 'kkkkkkkk'],
  aberto: ['..dddd..', '.dk..kd.', '.d......', 'kkkkkkkk', 'kyyyyyyk', 'kyykkyyk', 'kyyyyyyk', 'kkkkkkkk'],
  porta: ['.kkkkkk.', 'knnnnnnk', 'knNnnNnk', 'knnnnnnk', 'knnnnnyk', 'knNnnNnk', 'knnnnnnk', 'kkkkkkkk'],
  pino: ['..kkkk..', '.krrrrk.', 'krrwwrrk', 'krrwwrrk', '.krrrrk.', '..krrk..', '...kk...', '...kk...'],
  paleta: ['..kkkkk.', '.knnnnnk', 'knrnynnk', 'knnnnbnk', 'kngnnnk.', 'knnnnk..', '.knnnk..', '..kkk...'],
  flor: ['..k.k...', '.kmkmk..', 'kmmymmk.', '.kmkmk..', '..kgk...', '.kgkgk..', '..kgk...', '..kkk...'],
  arvore: ['...kk...', '..kggk..', '.kgggGk.', 'kgggggGk', 'kggGggGk', '.kkGGkk.', '...nk...', '..kNNk..'],
  tronco: ['........', '.kkkkkk.', 'knnnnnlk', 'kNNNNnlk', 'knnnnnlk', '.kkkkkk.', '........', '........'],
  pedra: ['........', '...kkk..', '..kssdk.', '.kssssdk', 'kssssddk', 'ksdsdddk', '.kkkkkk.', '........'],
  templo: ['...kk...', '..kssk..', '.kssssk.', 'kkkkkkkk', '.ks..sk.', '.ks..sk.', 'kkkkkkkk', 'kssssssk'],
  som: ['....k...', '...kk...', 'kkksk.k.', 'ksssk..k', 'ksssk..k', 'kkksk.k.', '...kk...', '....k...'],
  mudo: ['....k...', '...kk...', 'kkkskr.r', 'ksssk.r.', 'ksssk.r.', 'kkkskr.r', '...kk...', '....k...'],
  pergunta: ['..kkkk..', '.kyyyyk.', '.k..kyk.', '....kyk.', '...kyk..', '...kk...', '........', '...kk...'],
  alerta: ['...kk...', '..kyyk..', '..kyyk..', '..kyyk..', '...kk...', '........', '...kk...', '..kyyk..'],
  celular: ['.kkkkkk.', 'kkddddkk', 'kcccccck', 'kcwccbck', 'kccccbck', 'kcccccck', 'kkdkkdkk', '.kkkkkk.'],
  pocao: ['...kk...', '...kk...', '..kssk..', '.kmmmmk.', 'kmmwmmmk', 'kmmmmmmk', 'kmmmmmmk', '.kkkkkk.'],
  gelo: ['...cc...', '.c.cc.c.', '..cwwc..', 'ccwwwwcc', 'ccwwwwcc', '..cwwc..', '.c.cc.c.', '...cc...'],
  formatura: ['........', '...kk...', '.kkddkk.', 'kddddddk', '.kkddkk.', '..kddky.', '..kkkky.', '......y.'],
  rosto: ['.kkkkkk.', 'knnnnnnk', 'keeeeeek', 'kekeekek', 'keeeeeek', 'keerreek', '.keeeek.', '..kkkk..'],
  ciclo: ['..kkkk..', '.kg..gk.', 'kg....gk', 'kg...ggg', 'ggg...gk', 'kg....gk', '.kg..gk.', '..kkkk..'],
  espiral: ['.kkkkk..', 'kpppppk.', 'kpkkkpk.', 'kpkppkpk', 'kpkpkkpk', 'kpkpppk.', 'kpkkkk..', '.kppppk.'],
  regua: ['........', 'kkkkkkkk', 'kykykyyk', 'kykyyyyk', 'kyyyyyyk', 'kkkkkkkk', '........', '........'],
  bau: ['........', '.kkkkkk.', 'knnnnnnk', 'kkkyykkk', 'knnyynnk', 'knnnnnnk', 'knnnnnnk', 'kkkkkkkk'],
  menu: ['........', 'ssssssss', '........', 'ssssssss', '........', 'ssssssss', '........', '........'],
  play: ['.kk.....', '.kwkk...', '.kwwwkk.', '.kwwwwwk', '.kwwwwwk', '.kwwwkk.', '.kwkk...', '.kk.....'],
  online: ['........', '..kkkk..', '.kggggk.', '.kgwggk.', '.kggggk.', '.kggggk.', '..kkkk..', '........'],
  movel: ['........', '........', 'kkkkkkkk', 'knnnnnnk', 'kNkkkkNk', 'kNnnnnNk', 'kkkkkkkk', '.k....k.'],
  onda: ['........', '.kk..kk.', 'kcckkcck', 'kckkkckk', '.kk..kk.', '..kcck..', 'kck..kck', '.k....k.'],
  bussola: ['..kkkk..', '.kllllk.', 'klkrrklk', 'klkrwklk', 'klkbbklk', 'klkbbklk', '.kllllk.', '..kkkk..'],
  clave: ['...kkk..', '..kyryk.', '..ky.yk.', '...kyk..', '..kyyk..', '.kyykyk.', '..kkkk..', '...kk...'],
  pandeiro: ['..kkkk..', '.knnnnk.', 'knllllnk', 'knllllnk', 'knllllnk', 'knllllnk', '.knnnnk.', '..kkkk..'],
  sanfona: ['........', 'kkkkkkkk', 'krrkdkrk', 'krwkdkrk', 'krrkdkrk', 'krwkdkrk', 'kkkkkkkk', '........'],
  montaria: ['...kk...', '..knnk..', 'kknnnnkk', 'knnyynyk', 'knnnnnnk', '.knnnnk.', '.k..k.k.', 'kk..k.kk'],
};

// emoji antigo (ou nome) -> nome do ícone. Mantém compatibilidade com dados que ainda tragam emoji.
const DE_EMOJI: Record<string, string> = {
  '🛡': 'escudo', '⚔': 'espada', '🏹': 'espada', '🪓': 'espada', '✨': 'brilho', '🌟': 'brilho', '💫': 'brilho', '🌠': 'brilho', '🚀': 'brilho', '🤩': 'brilho',
  '🪙': 'moeda', '⭐': 'estrela', '★': 'estrela', '👑': 'coroa', '⚡': 'raio', '👥': 'pessoas', '🤝': 'mao', '🏆': 'trofeu', '💪': 'forca',
  '✅': 'ok', '✓': 'ok', '❌': 'erro', '🏡': 'casa', '🏠': 'casa', '🏘': 'casa', '🪟': 'casa', '⚒': 'martelo', '🔨': 'martelo', '🚧': 'martelo',
  '🧩': 'peca', '🥁': 'tambor', '🔮': 'orbe', '🎵': 'nota', '🎶': 'nota', '🎼': 'nota', '🔇': 'mudo', '🗝': 'chave', '💬': 'balao',
  '🎹': 'teclado', '⏳': 'ampulheta', '⏱': 'ampulheta', '🎁': 'presente', '🎉': 'presente', '🛍': 'sacola', '📚': 'livro', '📖': 'livro',
  '📜': 'pergaminho', '🎒': 'mochila', '🎸': 'guitarra', '🪕': 'guitarra', '🎤': 'microfone', '🎓': 'formatura', '💎': 'gema', '💥': 'explosao',
  '☄': 'explosao', '🌊': 'gota', '💧': 'gota', '⛲': 'gota', '📩': 'envelope', '📊': 'grafico', '🐌': 'ampulheta', '🥇': 'medalha', '🥈': 'medalha_prata',
  '🥉': 'medalha_bronze', '🔄': 'ciclo', '🎯': 'alvo', '🔭': 'alvo', '🔥': 'fogo', '🌋': 'fogo', '☀': 'sol', '🏜': 'sol', '🐉': 'monstro', '👾': 'monstro',
  '👻': 'monstro', '🦇': 'monstro', '🐸': 'monstro', '💨': 'vento', '🏃': 'vento', '👕': 'camisa', '🦺': 'camisa', '🧵': 'camisa', '🧣': 'camisa',
  '🎮': 'controle', '🕹': 'controle', '👋': 'mao', '✋': 'mao', '🙏': 'mao', '🪵': 'tronco', '🟫': 'tronco', '🚪': 'porta', '🪴': 'flor', '🌺': 'flor',
  '🥀': 'flor', '🍀': 'flor', '🌴': 'arvore', '🌲': 'arvore', '🔒': 'cadeado', '⛓': 'cadeado', '🔓': 'aberto', '🌀': 'espiral', '🔊': 'som',
  '📍': 'pino', '🧭': 'pino', '🌎': 'pino', '📐': 'regua', '📏': 'regua', '🌙': 'lua', '🎨': 'paleta', '🪽': 'vento', '🏛': 'templo', '🗿': 'pedra',
  '🪨': 'pedra', '🏔': 'pedra', '🧱': 'pedra', '🛏': 'movel', '🪑': 'movel', '🛋': 'movel', '🖼': 'movel', '⛑': 'capacete', '🥾': 'botas',
  '⚠': 'alerta', '❗': 'alerta', '🆘': 'alerta', '❓': 'pergunta', '🧪': 'pocao', '❄': 'gelo', '❤': 'coracao', '💖': 'coracao', '💚': 'coracao',
  '🤍': 'coracao', '🖤': 'coracao', '📱': 'celular', '🟢': 'online', '☰': 'menu', '▶': 'play', '➜': 'play', '🎀': 'rosto', '🧔': 'rosto',
  '👨': 'rosto', '😉': 'rosto', '💇': 'rosto', '👀': 'rosto', '🦱': 'rosto', '🪢': 'rosto', '🍡': 'rosto', '💈': 'rosto', '👓': 'rosto', '🕶': 'rosto',
};

const TROCAS: Record<string, Record<string, string>> = {
  medalha_prata: { y: '#cbd5e1', l: '#f8fafc' },
  medalha_bronze: { y: '#c2410c', l: '#fdba74' },
};

/** Normaliza: aceita nome ('espada') ou emoji antigo ('⚔️'). */
export function nomeIcone(v: string | undefined | null): string {
  if (!v) return 'brilho';
  if (G[v] || TROCAS[v]) return v;
  const limpo = v.replace(/[️‍]/g, '');
  for (const ch of Array.from(limpo)) { if (DE_EMOJI[ch]) return DE_EMOJI[ch]; }
  return 'brilho';
}

function grade(nome: string): { linhas: string[]; troca?: Record<string, string> } {
  if (TROCAS[nome]) return { linhas: G.medalha, troca: TROCAS[nome] };
  return { linhas: G[nome] || G.brilho };
}

/** Retângulos do ícone (para SVG). */
export function pixelsIcone(v: string): { x: number; y: number; cor: string }[] {
  const { linhas, troca } = grade(nomeIcone(v));
  const out: { x: number; y: number; cor: string }[] = [];
  linhas.forEach((ln, y) => Array.from(ln).forEach((ch, x) => { if (ch !== '.') out.push({ x, y, cor: troca?.[ch] || PAL[ch] || '#fff' }); }));
  return out;
}

/** Desenha no canvas com o canto superior esquerdo em (x, y), lado = tam. */
export function desenharIcone(c: CanvasRenderingContext2D, v: string, x: number, y: number, tam = 10) {
  const s = tam / 8;
  for (const p of pixelsIcone(v)) { c.fillStyle = p.cor; c.fillRect(x + p.x * s, y + p.y * s, Math.ceil(s), Math.ceil(s)); }
}

/** Remove qualquer emoji de um texto (rede de segurança para mensagens e textos flutuantes). */
const RE_EMOJI = /(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{25A0}-\u{25FF}]️?(?:‍[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]️?)*)|️/gu;
export function semEmoji(t: string): string {
  return String(t ?? '').replace(RE_EMOJI, (m) => (m === '✕' || m === '✓' || m === '★' || m === '✚' ? m : '')).replace(/\s{2,}/g, ' ').trim();
}
