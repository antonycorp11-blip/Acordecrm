// Áudio do Visor de afinação: escuta o microfone (detecção de altura YIN)
// e toca notas de referência. Funciona no Safari do iPhone e no Android.

export type LeituraVoz = { midi: number; rms: number } | null;

let ctxCompartilhado: AudioContext | null = null;

function setSessaoIos(modo: 'playback' | 'play-and-record') {
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = modo;
  } catch {
    // navegador sem audioSession
  }
}

export function obterAudioContext(modo: 'playback' | 'play-and-record' = 'playback'): AudioContext | null {
  setSessaoIos(modo);
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!ctxCompartilhado || ctxCompartilhado.state === 'closed') ctxCompartilhado = new Ctx();
  if (ctxCompartilhado.state === 'suspended') ctxCompartilhado.resume().catch(() => {});
  return ctxCompartilhado;
}

export const freqParaMidi = (f: number) => 69 + 12 * Math.log2(f / 440);
export const midiParaFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function mediana(v: number[]) {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** YIN com remoção de DC, gate de volume e interpolação parabólica. */
function detectarYIN(
  buf: Float32Array,
  sampleRate: number,
  minF: number,
  maxF: number,
  limiar: number,
  centrado: Float32Array,
  yin: Float32Array
): { freq: number; rms: number } | null {
  const n = buf.length;
  const metade = n >> 1;
  let media = 0;
  for (let i = 0; i < n; i++) media += buf[i];
  media /= n;
  let soma = 0;
  for (let i = 0; i < n; i++) {
    const v = buf[i] - media;
    centrado[i] = v;
    soma += v * v;
  }
  const rms = Math.sqrt(soma / n);
  if (rms < 0.01) return null;

  const tauMin = Math.max(2, Math.floor(sampleRate / maxF));
  const tauMax = Math.min(metade - 2, Math.ceil(sampleRate / minF));
  if (tauMax <= tauMin) return null;

  yin[0] = 1;
  let acumulado = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    let d = 0;
    for (let i = 0; i < metade; i++) {
      const x = centrado[i] - centrado[i + tau];
      d += x * x;
    }
    acumulado += d;
    yin[tau] = acumulado > 0 ? (d * tau) / acumulado : 1;
  }

  let est = -1;
  for (let tau = tauMin; tau <= tauMax; tau++) {
    if (yin[tau] < limiar) {
      while (tau + 1 <= tauMax && yin[tau + 1] < yin[tau]) tau++;
      est = tau;
      break;
    }
  }
  if (est === -1) return null;

  let melhor = est;
  if (est > 1 && est < tauMax) {
    const s0 = yin[est - 1], s1 = yin[est], s2 = yin[est + 1];
    const den = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(den) > 1e-12) {
      const desl = (s2 - s0) / den;
      if (Math.abs(desl) < 1) melhor = est + desl;
    }
  }
  const freq = sampleRate / melhor;
  if (!Number.isFinite(freq) || freq < minF || freq > maxF) return null;
  return { freq, rms };
}

/** Escuta a voz e chama onLeitura ~30 vezes por segundo. */
export class OuvinteVoz {
  private stream: MediaStream | null = null;
  private fonte: MediaStreamAudioSourceNode | null = null;
  private analisador: AnalyserNode | null = null;
  private rodando = false;
  private historico: number[] = [];
  private raf = 0;

  constructor(private onLeitura: (l: LeituraVoz) => void) {}

  get ativo() {
    return this.rodando;
  }

  /** Precisa ser chamado dentro de um toque do usuário (exigência do iPhone). */
  async iniciar(): Promise<void> {
    if (this.rodando) return;
    const ctx = obterAudioContext('play-and-record');
    if (!ctx) throw new Error('Seu navegador não suporta áudio.');
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Microfone indisponível neste navegador.');
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch (e: any) {
      if (e?.name === 'NotAllowedError') throw new Error('Libere o microfone para o visor ouvir sua voz.');
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    }
    if (ctx.state === 'suspended') await ctx.resume();

    const fonte = ctx.createMediaStreamSource(stream);
    const analisador = ctx.createAnalyser();
    analisador.fftSize = ctx.sampleRate > 50000 ? 4096 : 2048;
    analisador.smoothingTimeConstant = 0;
    fonte.connect(analisador);

    this.stream = stream;
    this.fonte = fonte;
    this.analisador = analisador;
    this.rodando = true;
    this.historico = [];

    const buf = new Float32Array(analisador.fftSize);
    const centrado = new Float32Array(analisador.fftSize);
    const yin = new Float32Array(analisador.fftSize >> 1);
    let ultimo = 0;

    const loop = (agora: number) => {
      if (!this.rodando || !this.analisador) return;
      if (agora - ultimo >= 33) {
        ultimo = agora;
        this.analisador.getFloatTimeDomainData(buf);
        const r = detectarYIN(buf, ctx.sampleRate, 70, 1300, 0.15, centrado, yin);
        if (r) {
          this.historico.push(r.freq);
          if (this.historico.length > 3) this.historico.shift();
          this.onLeitura({ midi: freqParaMidi(mediana(this.historico)), rms: r.rms });
        } else {
          this.historico = [];
          this.onLeitura(null);
        }
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  parar() {
    this.rodando = false;
    cancelAnimationFrame(this.raf);
    try { this.fonte?.disconnect(); } catch { /* já desconectado */ }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.fonte = null;
    this.analisador = null;
    setSessaoIos('playback');
  }
}

/** Toca uma nota de referência com timbre de piano elétrico simples. */
export function tocarNota(midi: number, segundos = 0.9, quando = 0, volume = 0.35) {
  const ctx = obterAudioContext('playback');
  if (!ctx) return;
  const t0 = ctx.currentTime + Math.max(0, quando);
  const f = midiParaFreq(midi);
  const ganho = ctx.createGain();
  ganho.gain.setValueAtTime(0.0001, t0);
  ganho.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
  ganho.gain.exponentialRampToValueAtTime(volume * 0.45, t0 + 0.25);
  ganho.gain.setValueAtTime(volume * 0.45, t0 + Math.max(0.3, segundos - 0.12));
  ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + segundos);
  ganho.connect(ctx.destination);

  const parciais: [OscillatorType, number, number][] = [
    ['triangle', 1, 1],
    ['sine', 2, 0.35],
    ['sine', 3, 0.12],
  ];
  for (const [tipo, mult, amp] of parciais) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(f * mult, t0);
    g.gain.setValueAtTime(amp, t0);
    osc.connect(g);
    g.connect(ganho);
    osc.start(t0);
    osc.stop(t0 + segundos + 0.05);
  }
}

/** Clique curto do metrônomo da contagem. */
export function tocarClique(quando = 0, forte = false) {
  const ctx = obterAudioContext('playback');
  if (!ctx) return;
  const t0 = ctx.currentTime + Math.max(0, quando);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.frequency.setValueAtTime(forte ? 1600 : 1100, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.3, t0 + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + 0.08);
}
