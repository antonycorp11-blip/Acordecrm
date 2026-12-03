// Ciclo de dia e noite da Accord Land (~8 minutos reais por dia completo no jogo).

export type FaseDia = 'amanhecer' | 'dia' | 'entardecer' | 'noite';

export type EstadoCiclo = {
  hora: number; // 0..24
  horaTxt: string; // HH:MM
  ehNoite: boolean;
  fase: FaseDia;
  corOverlay: string;
  alphaOverlay: number;
  forcaLuz: number; // 0..1 (acende postes e janelas)
};

const DURACAO_DIA_MS = 480_000; // 8 minutos reais = 24h no jogo
const HORA_INICIAL = 8; // começa de manhã (08:00)
const CHAVE_REF = 'accordland_ciclo_ref';

let refMemoria: number | null = null;

function obterRefInicio(): number {
  if (refMemoria !== null) return refMemoria;
  try {
    const salvo = sessionStorage.getItem(CHAVE_REF);
    if (salvo) {
      const n = Number(salvo);
      if (Number.isFinite(n) && n > 0) {
        refMemoria = n;
        return n;
      }
    }
    const agora = Date.now();
    sessionStorage.setItem(CHAVE_REF, String(agora));
    refMemoria = agora;
    return agora;
  } catch {
    refMemoria = Date.now();
    return refMemoria;
  }
}

type RGBA = [number, number, number, number];

const NOITE: RGBA = [12, 18, 48, 0.56];
const AMANHECER: RGBA = [255, 165, 95, 0.22];
const DIA_MANHA: RGBA = [255, 220, 170, 0];
const DIA_TARDE: RGBA = [255, 140, 60, 0];
const ENTARDECER: RGBA = [230, 98, 42, 0.30];

function misturar(a: RGBA, b: RGBA, t: number): RGBA {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
    a[3] + (b[3] - a[3]) * k,
  ];
}

export function obterCicloDiaNoite(agoraMs = Date.now()): EstadoCiclo {
  const ref = obterRefInicio();
  const decorrido = Math.max(0, agoraMs - ref);
  const hora = (HORA_INICIAL + (decorrido / DURACAO_DIA_MS) * 24) % 24;
  const hInt = Math.floor(hora);
  const mInt = Math.floor((hora - hInt) * 60);
  const horaTxt = `${String(hInt).padStart(2, '0')}:${String(mInt).padStart(2, '0')}`;

  let cor: RGBA = [0, 0, 0, 0];
  let fase: FaseDia = 'dia';

  if (hora >= 20 || hora < 5) {
    cor = NOITE;
    fase = 'noite';
  } else if (hora < 6.25) {
    cor = misturar(NOITE, AMANHECER, (hora - 5) / 1.25);
    fase = 'amanhecer';
  } else if (hora < 7.5) {
    cor = misturar(AMANHECER, DIA_MANHA, (hora - 6.25) / 1.25);
    fase = 'amanhecer';
  } else if (hora < 17) {
    cor = [0, 0, 0, 0];
    fase = 'dia';
  } else if (hora < 18.5) {
    cor = misturar(DIA_TARDE, ENTARDECER, (hora - 17) / 1.5);
    fase = 'entardecer';
  } else {
    cor = misturar(ENTARDECER, NOITE, (hora - 18.5) / 1.5);
    fase = 'entardecer';
  }

  let forcaLuz = 0;
  if (hora >= 19.5 || hora < 5.5) forcaLuz = 1;
  else if (hora >= 17.5 && hora < 19.5) forcaLuz = (hora - 17.5) / 2;
  else if (hora >= 5.5 && hora < 7) forcaLuz = 1 - (hora - 5.5) / 1.5;

  const ehNoite = hora >= 18 || hora < 6;
  return {
    hora,
    horaTxt,
    ehNoite,
    fase,
    corOverlay: `rgba(${cor[0]},${cor[1]},${cor[2]},${cor[3].toFixed(3)})`,
    alphaOverlay: cor[3],
    forcaLuz,
  };
}
