import * as React from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, Pause, Play, RotateCcw, Volume2, Minus, Plus, ArrowUp, ArrowDown, ArrowRight } from 'lucide-react';
import { OuvinteVoz, tocarNota, tocarClique, obterAudioContext } from '../../lib/visorAfinacao/audio';
import {
  type Exercicio, type ResultadoTreino, nomeNota, transpor, linhaDoTempo, duracaoTotal,
  faixaDoExercicio, calcularResultado, dicaDoResultado, ehTeclaPreta,
} from '../../lib/visorAfinacao/exercicios';
import { TecladoReferencia } from './TecladoReferencia';

type Props = {
  exercicio: Exercicio;
  subtitulo?: string;
  historico?: number[]; // notas dos últimos treinos (mais antigo primeiro)
  onSair: () => void;
  onResultado?: (r: ResultadoTreino, ex: Exercicio) => void;
  textoSalvo?: string; // ex.: "Resultado guardado no seu perfil"
};

type Fase = 'pronto' | 'cantando' | 'resultado';

const TEMPOS_CONTAGEM = 4;
const VISIVEL_PASSADO = 1.4; // segundos à esquerda do cursor
const VISIVEL_FUTURO = 3.2; // segundos à direita

function intervaloTexto(de: number, para: number) {
  const d = para - de;
  if (d === 0) return 'mesma nota';
  const n = Math.abs(d);
  const nomes: Record<number, string> = { 1: 'meio tom', 2: '1 tom', 3: 'uma 3ª menor', 4: 'uma 3ª maior', 5: 'uma 4ª', 7: 'uma 5ª', 12: 'uma oitava' };
  return `${d > 0 ? 'sobe' : 'desce'} ${nomes[n] || `${n} semitons`}`;
}

/** Aproxima a leitura da nota-alvo por oitavas (a voz às vezes é lida uma oitava acima ou abaixo). */
function dobrarOitava(midi: number, alvo: number) {
  let m = midi;
  while (m - alvo > 6) m -= 12;
  while (alvo - m > 6) m += 12;
  return m;
}

export function VisorTreino({ exercicio, subtitulo = 'Treino de afinação', historico = [], onSair, onResultado, textoSalvo }: Props) {
  const [tom, setTom] = React.useState(0);
  const ex = React.useMemo(() => transpor(exercicio, tom), [exercicio, tom]);
  const tempo = React.useMemo(() => linhaDoTempo(ex), [ex]);
  const total = React.useMemo(() => duracaoTotal(ex), [ex]);
  const faixa = React.useMemo(() => faixaDoExercicio(ex.notas), [ex]);

  const [fase, setFase] = React.useState<Fase>('pronto');
  const [erro, setErro] = React.useState<string | null>(null);
  const [idxAtual, setIdxAtual] = React.useState(0);
  const [contagem, setContagem] = React.useState<number | null>(null);
  const [vozAgora, setVozAgora] = React.useState<number | null>(null);
  const [resultado, setResultado] = React.useState<ResultadoTreino | null>(null);

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const caixaRef = React.useRef<HTMLDivElement | null>(null);
  const ouvinteRef = React.useRef<OuvinteVoz | null>(null);
  const vozRef = React.useRef<number | null>(null);
  const rastroRef = React.useRef<{ t: number; m: number | null }[]>([]);
  const leiturasRef = React.useRef<(number | null)[][]>([]);
  const inicioRef = React.useRef(0);
  const faseRef = React.useRef<Fase>('pronto');
  const rafRef = React.useRef(0);

  faseRef.current = fase;
  const seg = 60 / Math.max(30, ex.bpm);
  const atraso = TEMPOS_CONTAGEM * seg;

  // Faixa vertical do gráfico (no mínimo uma 6ª de altura)
  const lo = Math.min(faixa.min - 2, Math.floor((faixa.min + faixa.max) / 2) - 5);
  const hi = Math.max(faixa.max + 2, lo + 10);

  const tecladoIni = (() => { let m = faixa.min - 2; while (((m % 12) + 12) % 12 !== 0 && ((m % 12) + 12) % 12 !== 5) m--; return m; })();
  const tecladoFim = (() => { let m = Math.max(faixa.max + 2, tecladoIni + 11); while (ehTeclaPreta(m)) m++; return Math.min(m, tecladoIni + 24); })();

  const pararTudo = React.useCallback(() => {
    ouvinteRef.current?.parar();
    ouvinteRef.current = null;
    cancelAnimationFrame(rafRef.current);
  }, []);

  React.useEffect(() => () => pararTudo(), [pararTudo]);

  // Desenho do gráfico
  const desenhar = React.useCallback((t: number) => {
    const cv = canvasRef.current;
    const caixa = caixaRef.current;
    if (!cv || !caixa) return;
    const dpr = window.devicePixelRatio || 1;
    const W = caixa.clientWidth;
    const H = caixa.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
    }
    const c = cv.getContext('2d');
    if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#261812';
    c.fillRect(0, 0, W, H);

    const esq = 38;
    const larguraUtil = W - esq;
    const pps = larguraUtil / (VISIVEL_PASSADO + VISIVEL_FUTURO);
    const xCursor = esq + VISIVEL_PASSADO * pps;
    const pad = 12;
    const y = (m: number) => H - pad - ((m - lo) / (hi - lo)) * (H - 2 * pad);
    const alturaFaixa = Math.max(8, Math.min(16, (H - 2 * pad) / (hi - lo) - 3));

    // Linhas e nomes das notas
    c.font = '700 11px "DM Sans", Arial, sans-serif';
    c.textBaseline = 'middle';
    const alvo = tempo[Math.min(tempo.length - 1, Math.max(0, idxDe(t)))]?.m;
    for (let m = Math.ceil(lo); m <= Math.floor(hi); m++) {
      const yy = y(m);
      const preta = ehTeclaPreta(m);
      c.strokeStyle = preta ? '#2f201a' : '#3d2d26';
      c.lineWidth = 1;
      c.beginPath(); c.moveTo(esq, yy); c.lineTo(W, yy); c.stroke();
      if (!preta || (hi - lo) <= 12) {
        c.fillStyle = m === alvo ? '#ffcc22' : preta ? '#8e7164' : '#c9b3a8';
        c.fillText(nomeNota(m, (hi - lo) > 12 || !preta), 2, yy);
      }
    }

    // Notas do exercício
    tempo.forEach((n, i) => {
      const x0 = xCursor + (n.ini - t) * pps;
      const x1 = xCursor + (n.fim - t) * pps - 3;
      if (x1 < esq || x0 > W) return;
      const passada = n.fim <= t;
      const atual = n.ini <= t && t < n.fim;
      c.globalAlpha = passada || atual ? 1 : Math.max(0.35, 1 - (n.ini - t) / (VISIVEL_FUTURO * 1.2));
      c.fillStyle = atual ? '#ffcc22' : passada ? '#ff6b00' : '#fff8f6';
      const xa = Math.max(esq, x0);
      c.fillRect(xa, y(n.m) - alturaFaixa / 2, Math.max(2, x1 - xa), alturaFaixa);
      c.strokeStyle = '#000';
      c.lineWidth = 2;
      c.strokeRect(xa, y(n.m) - alturaFaixa / 2, Math.max(2, x1 - xa), alturaFaixa);
      // seta de direção nas próximas notas
      if (!passada && !atual && i > 0 && x0 > xCursor) {
        const dif = n.m - tempo[i - 1].m;
        if (dif !== 0) {
          c.fillStyle = '#ffcc22';
          c.font = '800 11px "DM Sans", Arial, sans-serif';
          c.fillText(dif > 0 ? '↑' : '↓', x0 + 3, y(n.m) + (dif > 0 ? -alturaFaixa : alturaFaixa));
          c.font = '700 11px "DM Sans", Arial, sans-serif';
        }
      }
      c.globalAlpha = 1;
    });

    // Rastro da voz
    c.strokeStyle = '#00ffcc';
    c.lineWidth = 3.5;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    let aberto = false;
    for (const p of rastroRef.current) {
      const x = xCursor + (p.t - t) * pps;
      if (x < esq) continue;
      if (p.m == null || p.m < lo - 1 || p.m > hi + 1) { aberto = false; continue; }
      if (!aberto) { c.moveTo(x, y(p.m)); aberto = true; } else c.lineTo(x, y(p.m));
    }
    c.stroke();

    // Cursor
    c.strokeStyle = 'rgba(255,248,246,0.55)';
    c.setLineDash([3, 4]);
    c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(xCursor, 0); c.lineTo(xCursor, H); c.stroke();
    c.setLineDash([]);

    const ult = rastroRef.current[rastroRef.current.length - 1];
    if (ult && ult.m != null && t - ult.t < 0.2 && ult.m >= lo - 1 && ult.m <= hi + 1) {
      c.fillStyle = '#ffcc22';
      c.strokeStyle = '#000';
      c.lineWidth = 2.5;
      c.beginPath(); c.arc(xCursor, y(ult.m), 7, 0, Math.PI * 2); c.fill(); c.stroke();
    }
  }, [tempo, lo, hi]);

  function idxDe(t: number) {
    if (t < 0) return 0;
    const i = tempo.findIndex((n) => t >= n.ini && t < n.fim);
    return i === -1 ? (t >= total ? tempo.length - 1 : 0) : i;
  }

  // Quadro parado enquanto não começou
  React.useEffect(() => {
    if (fase !== 'pronto') return;
    rastroRef.current = [];
    const d = () => desenhar(-atraso * 0.4);
    d();
    const ro = new ResizeObserver(d);
    if (caixaRef.current) ro.observe(caixaRef.current);
    return () => ro.disconnect();
  }, [fase, desenhar, atraso]);

  const terminar = React.useCallback(() => {
    pararTudo();
    const r = calcularResultado(ex, leiturasRef.current);
    setResultado(r);
    setFase('resultado');
    setContagem(null);
    onResultado?.(r, ex);
  }, [ex, onResultado, pararTudo]);

  const comecar = async () => {
    setErro(null);
    obterAudioContext('play-and-record');
    const ouvinte = new OuvinteVoz((l) => { vozRef.current = l ? l.midi : null; });
    try {
      await ouvinte.iniciar();
    } catch (e: any) {
      setErro(e?.message || 'Não consegui ligar o microfone.');
      return;
    }
    ouvinteRef.current = ouvinte;
    rastroRef.current = [];
    leiturasRef.current = ex.notas.map(() => []);
    setResultado(null);
    setFase('cantando');

    // contagem com cliques e a primeira nota de referência
    for (let k = 0; k < TEMPOS_CONTAGEM; k++) tocarClique(k * seg, k === 0);
    tocarNota(ex.notas[0].m, Math.min(1.2, atraso * 0.45), 0, 0.22);
    inicioRef.current = performance.now();

    const loop = () => {
      if (faseRef.current !== 'cantando') return;
      const t = (performance.now() - inicioRef.current) / 1000 - atraso;
      const voz = vozRef.current;
      const i = idxDe(t);
      const alvo = tempo[i]?.m ?? ex.notas[0].m;
      const mVisivel = voz == null ? null : dobrarOitava(voz, alvo);
      rastroRef.current.push({ t, m: mVisivel });
      if (rastroRef.current.length > 400) rastroRef.current.splice(0, 100);
      if (t >= 0 && t < total) {
        const n = tempo[i];
        if (n && t >= n.ini && t < n.fim) leiturasRef.current[i].push(mVisivel == null ? null : (mVisivel - n.m) * 100);
      }
      setContagem(t < 0 ? Math.ceil(-t / seg) : null);
      setIdxAtual(i);
      setVozAgora(mVisivel);
      desenhar(t);
      if (t >= total + 0.4) { terminar(); return; }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const pausar = () => {
    pararTudo();
    setFase('pronto');
    setContagem(null);
    setVozAgora(null);
    setIdxAtual(0);
  };

  const ouvirModelo = () => {
    let t = 0;
    for (const n of ex.notas) {
      tocarNota(n.m, n.d * seg * 0.95, t, 0.3);
      t += n.d * seg;
    }
  };

  // ---- textos da tela ----
  const alvoAtual = ex.notas[idxAtual]?.m ?? ex.notas[0]?.m;
  const proxima = fase === 'cantando' && contagem == null ? ex.notas[idxAtual + 1] : ex.notas[fase === 'cantando' ? idxAtual : 0];
  const deOnde = fase === 'cantando' && contagem == null ? alvoAtual : null;
  const cents = vozAgora == null || alvoAtual == null ? null : Math.round((vozAgora - alvoAtual) * 100);
  const situacao =
    cents == null ? { t: fase === 'cantando' ? 'cante a nota amarela' : 'toque em Começar', cor: '#694d40' }
      : Math.abs(cents) <= ex.tolerancia ? { t: 'afinado!', cor: '#047857' }
      : Math.abs(cents) >= 100 ? { t: cents > 0 ? 'desça até a nota' : 'suba até a nota', cor: '#b45309' }
      : cents > 0 ? { t: 'um pouco alto', cor: '#b45309' } : { t: 'um pouco baixo', cor: '#1d4ed8' };

  const SetaProx = proxima && deOnde != null ? (proxima.m > deOnde ? ArrowUp : proxima.m < deOnde ? ArrowDown : ArrowRight) : ArrowRight;

  if (fase === 'resultado' && resultado) {
    const hist = [...historico, resultado.nota].slice(-7);
    return (
      <Tela titulo={ex.nome} subtitulo="Resultado" onSair={onSair}>
        <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-[#ff6b00] text-[#1a0f0a] p-3.5 grid grid-cols-[104px_1fr] gap-3.5 items-center">
          <div className="h-24 border-[3px] border-black bg-[#fff8f6] flex flex-col items-center justify-center">
            <div className="text-4xl font-extrabold tracking-tight leading-none">{resultado.nota}%</div>
            <div className="text-[10px] font-extrabold tracking-widest uppercase">afinado</div>
          </div>
          <div>
            <div className="text-xl font-extrabold tracking-tight">{resultado.nota >= 85 ? 'Excelente!' : resultado.nota >= 65 ? 'Muito bom!' : resultado.nota >= 40 ? 'Bom começo!' : 'Vamos de novo?'}</div>
            <div className="text-xs font-bold leading-snug">
              {historico.length ? `Treino anterior: ${historico[historico.length - 1]}%.` : 'Seu primeiro treino deste exercício.'}
              {textoSalvo ? ` ${textoSalvo}` : ''}
            </div>
          </div>
        </div>

        <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-white p-3.5">
          <div className="text-base font-extrabold tracking-tight mb-2">Nota por nota</div>
          <div className="grid grid-cols-[40px_1fr_92px] gap-x-2.5 gap-y-2 items-center text-[13px] font-extrabold">
            {resultado.porNota.map((p, i) => {
              const cor = p.tendencia === 'certo' ? '#00ffcc' : p.tendencia === 'alto' ? '#ff6b00' : p.tendencia === 'baixo' ? '#60a5fa' : '#c9b3a8';
              const txt = p.tendencia === 'certo' ? 'certo' : p.tendencia === 'alto' ? '↑ alto' : p.tendencia === 'baixo' ? '↓ baixo' : 'sem voz';
              return (
                <React.Fragment key={i}>
                  <span>{nomeNota(p.m, false)}</span>
                  <div className="h-3 border-2 border-black bg-[#fff0e9]"><div className="h-full" style={{ width: `${p.acerto}%`, background: cor }} /></div>
                  <span style={{ color: p.tendencia === 'alto' ? '#b45309' : p.tendencia === 'baixo' ? '#1d4ed8' : '#1a0f0a' }}>{p.acerto}% {txt}</span>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-[#ffcc22] px-3.5 py-3 text-[13px] font-bold leading-snug">
          <b className="font-extrabold">Dica:</b> {dicaDoResultado(resultado)}
        </div>

        {hist.length > 1 && (
          <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-[#261812] text-[#fff8f6] px-3.5 py-3">
            <div className="flex justify-between text-[10px] font-extrabold tracking-widest uppercase mb-2"><span>Seus últimos treinos</span><span className="text-[#ffcc22]">{hist.length}</span></div>
            <svg width="100%" viewBox="0 0 326 60" aria-hidden="true">
              <polyline fill="none" stroke="#00ffcc" strokeWidth="3" strokeLinejoin="round"
                points={hist.map((v, i) => `${6 + (i * 314) / (hist.length - 1)},${54 - v * 0.48}`).join(' ')} />
              {hist.map((v, i) => (
                <rect key={i} x={2 + (i * 314) / (hist.length - 1)} y={50 - v * 0.48} width="8" height="8"
                  fill={i === hist.length - 1 ? '#ffcc22' : '#ff6b00'} stroke="#000" strokeWidth="2" />
              ))}
            </svg>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 mt-auto">
          <button type="button" onClick={() => { setFase('pronto'); setResultado(null); }} className="h-[52px] border-2 border-black shadow-[3px_3px_0_#000] bg-[#fff8f6] font-extrabold text-sm flex items-center justify-center gap-2"><RotateCcw size={16} /> Repetir</button>
          <button type="button" onClick={onSair} className="h-[52px] border-[3px] border-black shadow-[3px_3px_0_#000] bg-[#ff6b00] font-extrabold text-sm">Concluir</button>
        </div>
      </Tela>
    );
  }

  return (
    <Tela titulo={ex.nome} subtitulo={subtitulo} onSair={() => { pararTudo(); onSair(); }} ouvindo={fase === 'cantando'}>
      <div className="grid grid-cols-[1fr_128px] gap-3">
        <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-white px-3 py-2.5 min-w-0">
          <div className="text-[10px] font-extrabold tracking-widest uppercase text-[#694d40]">Você está cantando</div>
          <div className="flex items-baseline gap-2.5 min-w-0">
            <div className="text-[42px] font-extrabold tracking-tight leading-none">
              {vozAgora == null ? '–' : nomeNota(vozAgora).replace(/(\d+)$/, '')}
              <span className="text-xl text-[#694d40]">{vozAgora == null ? '' : Math.floor(Math.round(vozAgora) / 12) - 1}</span>
            </div>
            <div className="text-[15px] font-extrabold min-w-0" style={{ color: situacao.cor }}>
              {cents != null && Math.abs(cents) < 100 ? `${cents > 0 ? '+' : ''}${cents} cents` : ''}
              <div className="text-[11px] font-bold text-[#694d40]">{situacao.t}</div>
            </div>
          </div>
        </div>
        <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-[#ffcc22] px-3 py-2.5 flex flex-col justify-between">
          <div className="text-[10px] font-extrabold tracking-widest uppercase">{deOnde == null ? 'Primeira nota' : 'Próxima nota'}</div>
          {proxima ? (
            <>
              <div className="flex items-center gap-1.5"><SetaProx size={22} strokeWidth={3} /><span className="text-[28px] font-extrabold tracking-tight leading-none">{nomeNota(proxima.m)}</span></div>
              <div className="text-[11px] font-extrabold">{deOnde == null ? `${contagem != null ? `começa em ${contagem}` : 'ouça e prepare'}` : intervaloTexto(deOnde, proxima.m)}</div>
            </>
          ) : (
            <div className="text-[15px] font-extrabold">última nota!</div>
          )}
        </div>
      </div>

      <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-[#261812] text-[#fff8f6] p-2 flex flex-col gap-1.5 flex-1 min-h-[220px]">
        <div className="flex justify-between text-[10px] font-extrabold tracking-widest uppercase px-1">
          <span>Sua voz agora</span>
          <span className="text-[#ffcc22]">{contagem != null ? `Prepare: ${contagem}` : `Nota ${Math.min(idxAtual + 1, ex.notas.length)} de ${ex.notas.length}`}</span>
        </div>
        <div ref={caixaRef} className="relative flex-1 min-h-0">
          <canvas ref={canvasRef} className="absolute inset-0" role="img" aria-label="Gráfico com as notas do exercício e a linha da sua voz" />
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 px-1 text-[10px] font-bold text-[#c9b3a8]">
          <span className="flex items-center gap-1"><i className="w-3 h-1.5 bg-[#ff6b00] border border-black" />já cantadas</span>
          <span className="flex items-center gap-1"><i className="w-3 h-1.5 bg-[#ffcc22] border border-black" />agora</span>
          <span className="flex items-center gap-1"><i className="w-3 h-1.5 bg-[#fff8f6] border border-black" />vêm a seguir</span>
          <span className="flex items-center gap-1"><i className="w-3 h-[3px] bg-[#00ffcc]" />sua voz</span>
        </div>
      </div>

      {erro && <div className="border-2 border-black bg-[#feccba] px-3 py-2 text-[13px] font-bold">{erro}</div>}

      <div>
        <div className="flex justify-between items-baseline mb-1.5">
          <div className="text-base font-extrabold tracking-tight">Notas de referência</div>
          <div className="text-[11px] font-bold text-[#694d40]">toque para ouvir</div>
        </div>
        <TecladoReferencia inicio={tecladoIni} fim={tecladoFim} destaque={fase === 'cantando' ? alvoAtual : ex.notas[0]?.m} altura={84} />
      </div>

      <div className="grid grid-cols-[1fr_64px_1fr] gap-3 items-center pb-1">
        <button type="button" onClick={ouvirModelo} disabled={fase === 'cantando'} className="h-12 border-2 border-black shadow-[3px_3px_0_#000] bg-[#fff8f6] font-extrabold text-[13px] flex items-center justify-center gap-1.5 disabled:opacity-50"><Volume2 size={16} /> Ouvir modelo</button>
        <button type="button" aria-label={fase === 'cantando' ? 'Parar' : 'Começar'} onClick={fase === 'cantando' ? pausar : comecar}
          className="w-16 h-16 border-[3px] border-black shadow-[3px_3px_0_#000] bg-[#ff6b00] flex items-center justify-center">
          {fase === 'cantando' ? <Pause size={26} strokeWidth={3} /> : <Play size={26} strokeWidth={3} />}
        </button>
        <div className="h-12 border-2 border-black shadow-[3px_3px_0_#000] bg-[#261812] text-white font-extrabold text-[13px] flex items-center justify-between px-1">
          <button type="button" aria-label="Baixar o tom" disabled={fase === 'cantando'} onClick={() => setTom((t) => t - 1)} className="w-9 h-10 flex items-center justify-center disabled:opacity-40"><Minus size={16} /></button>
          <span className="text-center leading-tight">Tom<br /><span className="text-[#ffcc22]">{nomeNota(ex.notas[0]?.m ?? 60, false)}</span></span>
          <button type="button" aria-label="Subir o tom" disabled={fase === 'cantando'} onClick={() => setTom((t) => t + 1)} className="w-9 h-10 flex items-center justify-center disabled:opacity-40"><Plus size={16} /></button>
        </div>
      </div>
    </Tela>
  );
}

/** Moldura de tela cheia no estilo do app dos alunos. */
export function Tela({ titulo, subtitulo, onSair, ouvindo, children, acao }: {
  titulo: string; subtitulo: string; onSair: () => void; ouvindo?: boolean; children: React.ReactNode; acao?: React.ReactNode;
}) {
  const tela = (
    <div className="fixed inset-0 z-[200] flex flex-col bg-[#fff8f6] text-[#1a0f0a]" style={{ fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <div className="bg-[#261812] text-[#fff8f6] border-b-4 border-[#ff6b00] px-4 pb-3 flex items-center gap-3" style={{ paddingTop: 'max(14px, env(safe-area-inset-top))' }}>
        <button type="button" aria-label="Voltar" onClick={onSair} className="w-11 h-11 shrink-0 border-2 border-black bg-[#fff8f6] text-[#1a0f0a] shadow-[2px_2px_0_#000] flex items-center justify-center"><ChevronLeft size={20} strokeWidth={3} /></button>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-extrabold tracking-widest uppercase text-[#ffcc22] truncate">{subtitulo}</div>
          <div className="text-lg font-extrabold tracking-tight truncate">{titulo}</div>
        </div>
        {ouvindo && <div className="flex items-center gap-1.5 px-2 py-1.5 border-2 border-black bg-[#00ffcc] text-black text-[11px] font-extrabold"><span className="w-2 h-2 bg-black" />OUVINDO</div>}
        {acao}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-[560px] mx-auto min-h-full flex flex-col gap-3.5 px-4 pt-3.5" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}>
          {children}
        </div>
      </div>
    </div>
  );
  return typeof document !== 'undefined' ? createPortal(tela, document.body) : tela;
}

export default VisorTreino;
