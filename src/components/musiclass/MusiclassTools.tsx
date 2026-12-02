import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  X,
  Mic,
  MicOff,
  RotateCcw,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  ArrowUp,
  ArrowDown,
  Check,
  Gauge,
  Timer,
  Hand,
  Bell,
  Settings,
  ChevronDown,
} from 'lucide-react';

export type MusiclassTab = 'metronome' | 'tuner' | 'stopwatch';

type MetronomeSound = 'madeira' | 'clique' | 'bip' | 'cowbell';
type TimeSignatureOption = '2/4' | '3/4' | '4/4' | '6/8';
type SubdivisionOption = 1 | 2 | 3 | 4;
type InstrumentPreset = 'chromatic' | 'guitar' | 'bass' | 'ukulele';

interface InstrumentString {
  id: string;
  stringNum: number;
  cifra: string;
  nomePt: string;
  octave: number;
  freq: number;
}

interface TunerReading {
  midi: number;
  cifra: string;
  nomePt: string;
  octave: number;
  freq: number;
  cents: number;
  holding: boolean;
}

interface ScheduledBeat {
  beat: number;
  subStep: number;
  time: number;
}

export interface MusiclassToolsProps {
  onClose?: () => void;
  initialTab?: MusiclassTab;
}

const NOTE_TABLE = [
  { cifra: 'C', nome: 'Dó' },
  { cifra: 'C#', nome: 'Dó#' },
  { cifra: 'D', nome: 'Ré' },
  { cifra: 'D#', nome: 'Ré#' },
  { cifra: 'E', nome: 'Mi' },
  { cifra: 'F', nome: 'Fá' },
  { cifra: 'F#', nome: 'Fá#' },
  { cifra: 'G', nome: 'Sol' },
  { cifra: 'G#', nome: 'Sol#' },
  { cifra: 'A', nome: 'Lá' },
  { cifra: 'A#', nome: 'Lá#' },
  { cifra: 'B', nome: 'Si' },
] as const;

const INSTRUMENT_STRINGS: Record<Exclude<InstrumentPreset, 'chromatic'>, InstrumentString[]> = {
  guitar: [
    { id: 'E2', stringNum: 6, cifra: 'E', nomePt: 'Mi', octave: 2, freq: 82.41 },
    { id: 'A2', stringNum: 5, cifra: 'A', nomePt: 'Lá', octave: 2, freq: 110.0 },
    { id: 'D3', stringNum: 4, cifra: 'D', nomePt: 'Ré', octave: 3, freq: 146.83 },
    { id: 'G3', stringNum: 3, cifra: 'G', nomePt: 'Sol', octave: 3, freq: 196.0 },
    { id: 'B3', stringNum: 2, cifra: 'B', nomePt: 'Si', octave: 3, freq: 246.94 },
    { id: 'E4', stringNum: 1, cifra: 'E', nomePt: 'Mi', octave: 4, freq: 329.63 },
  ],
  bass: [
    { id: 'E1', stringNum: 4, cifra: 'E', nomePt: 'Mi', octave: 1, freq: 41.2 },
    { id: 'A1', stringNum: 3, cifra: 'A', nomePt: 'Lá', octave: 1, freq: 55.0 },
    { id: 'D2', stringNum: 2, cifra: 'D', nomePt: 'Ré', octave: 2, freq: 73.42 },
    { id: 'G2', stringNum: 1, cifra: 'G', nomePt: 'Sol', octave: 2, freq: 98.0 },
  ],
  ukulele: [
    { id: 'G4', stringNum: 4, cifra: 'G', nomePt: 'Sol', octave: 4, freq: 392.0 },
    { id: 'C4', stringNum: 3, cifra: 'C', nomePt: 'Dó', octave: 4, freq: 261.63 },
    { id: 'E4', stringNum: 2, cifra: 'E', nomePt: 'Mi', octave: 4, freq: 329.63 },
    { id: 'A4', stringNum: 1, cifra: 'A', nomePt: 'Lá', octave: 4, freq: 440.0 },
  ],
};

const PRESET_OPTIONS: { id: InstrumentPreset; label: string }[] = [
  { id: 'chromatic', label: 'Cromático' },
  { id: 'guitar', label: 'Violão' },
  { id: 'bass', label: 'Baixo' },
  { id: 'ukulele', label: 'Ukulele' },
];

const SOUND_OPTIONS: { id: MetronomeSound; label: string }[] = [
  { id: 'madeira', label: 'Madeira' },
  { id: 'clique', label: 'Clique' },
  { id: 'bip', label: 'Bip' },
  { id: 'cowbell', label: 'Cowbell' },
];

const TIME_SIGNATURES: { id: TimeSignatureOption; beats: number }[] = [
  { id: '2/4', beats: 2 },
  { id: '3/4', beats: 3 },
  { id: '4/4', beats: 4 },
  { id: '6/8', beats: 6 },
];

const SUBDIVISIONS: { value: SubdivisionOption; label: string; short: string }[] = [
  { value: 1, label: 'Semínima', short: '1×' },
  { value: 2, label: 'Colcheia', short: '2×' },
  { value: 3, label: 'Tercina', short: '3×' },
  { value: 4, label: 'Semicolcheia', short: '4×' },
];

const TIMER_PRESETS = [
  { seconds: 0, label: 'Livre' },
  { seconds: 60, label: '1 min' },
  { seconds: 120, label: '2 min' },
  { seconds: 300, label: '5 min' },
  { seconds: 600, label: '10 min' },
];

function getBeatsForSignature(sig: TimeSignatureOption): number {
  switch (sig) {
    case '2/4':
      return 2;
    case '3/4':
      return 3;
    case '6/8':
      return 6;
    case '4/4':
    default:
      return 4;
  }
}

function getMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function freqToNoteInfo(frequency: number) {
  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  const midi = Math.round(midiFloat);
  const cents = (midiFloat - midi) * 100;
  const noteIdx = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  const entry = NOTE_TABLE[noteIdx];
  return {
    midi,
    cifra: entry.cifra,
    nomePt: entry.nome,
    octave,
    cents,
  };
}

/**
 * Algoritmo YIN (Cheveigné & Kawahara) com remoção de DC offset,
 * gate de volume RMS, diferença acumulada normalizada (CMNDF)
 * e interpolação parabólica para precisão em cents.
 */
function detectPitchYIN(
  buffer: Float32Array,
  sampleRate: number,
  minFreq: number,
  maxFreq: number,
  threshold: number,
  centeredScratch: Float32Array,
  yinScratch: Float32Array
): { freq: number; rms: number } | null {
  const size = buffer.length;
  const halfSize = size >> 1;

  let mean = 0;
  for (let i = 0; i < size; i++) {
    mean += buffer[i];
  }
  mean /= size;

  let sumSq = 0;
  for (let i = 0; i < size; i++) {
    const v = buffer[i] - mean;
    centeredScratch[i] = v;
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / size);

  if (rms < 0.008) {
    return null;
  }

  const tauMin = Math.max(2, Math.floor(sampleRate / maxFreq));
  const tauMax = Math.min(halfSize - 2, Math.ceil(sampleRate / minFreq));
  if (tauMax <= tauMin) return null;

  yinScratch[0] = 1;
  let runningSum = 0;

  for (let tau = 1; tau <= tauMax; tau++) {
    let diffSum = 0;
    for (let i = 0; i < halfSize; i++) {
      const delta = centeredScratch[i] - centeredScratch[i + tau];
      diffSum += delta * delta;
    }
    runningSum += diffSum;
    yinScratch[tau] = runningSum > 0 ? (diffSum * tau) / runningSum : 1;
  }

  let tauEstimate = -1;
  for (let tau = tauMin; tau <= tauMax; tau++) {
    if (yinScratch[tau] < threshold) {
      while (tau + 1 <= tauMax && yinScratch[tau + 1] < yinScratch[tau]) {
        tau++;
      }
      tauEstimate = tau;
      break;
    }
  }

  if (tauEstimate === -1) {
    return null;
  }

  let betterTau = tauEstimate;
  if (tauEstimate > 1 && tauEstimate < tauMax) {
    const s0 = yinScratch[tauEstimate - 1];
    const s1 = yinScratch[tauEstimate];
    const s2 = yinScratch[tauEstimate + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-12) {
      const shift = (s2 - s0) / denom;
      if (Math.abs(shift) < 1) {
        betterTau = tauEstimate + shift;
      }
    }
  }

  const freq = sampleRate / betterTau;
  if (!Number.isFinite(freq) || freq < minFreq || freq > maxFreq) {
    return null;
  }

  return { freq, rms };
}

function getTempoLabel(bpm: number): string {
  if (bpm < 76) return 'Lento';
  if (bpm <= 120) return 'Moderado';
  return 'Rápido';
}

export const MusiclassTools: React.FC<MusiclassToolsProps> = ({ onClose, initialTab = 'metronome' }) => {
  const [activeTab, setActiveTab] = useState<MusiclassTab>(initialTab);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // ==========================================
  // AUDIO CONTEXT COMPARTILHADO (iOS + Android)
  // ==========================================
  const audioContextRef = useRef<AudioContext | null>(null);
  const metronomeBusRef = useRef<GainNode | null>(null);
  const metronomeVolumeGainRef = useRef<GainNode | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);

  const setIosAudioSession = useCallback((mode: 'playback' | 'play-and-record') => {
    try {
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession) {
        nav.audioSession.type = mode;
      }
    } catch {
      // Navegador sem suporte a audioSession
    }
  }, []);

  const ensureAudioContext = useCallback(
    (sessionMode: 'playback' | 'play-and-record' = 'playback'): AudioContext | null => {
      setIosAudioSession(sessionMode);
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new AudioCtx();
        metronomeBusRef.current = null;
        metronomeVolumeGainRef.current = null;
        noiseBufferRef.current = null;
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    },
    [setIosAudioSession]
  );

  const getMetronomeOutput = useCallback((ctx: AudioContext): AudioNode => {
    if (!metronomeBusRef.current) {
      // Ganho forte (3.2x) -> compressor/limitador rápido -> makeup -> soft clip -> volume master
      const preGain = ctx.createGain();
      preGain.gain.setValueAtTime(3.2, ctx.currentTime);

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-6, ctx.currentTime);
      comp.knee.setValueAtTime(3, ctx.currentTime);
      comp.ratio.setValueAtTime(16, ctx.currentTime);
      comp.attack.setValueAtTime(0.001, ctx.currentTime);
      comp.release.setValueAtTime(0.045, ctx.currentTime);

      const makeupGain = ctx.createGain();
      makeupGain.gain.setValueAtTime(1.55, ctx.currentTime);

      const softClip = ctx.createWaveShaper();
      const samples = 1024;
      const curve = new Float32Array(samples);
      const drive = 1.2;
      const norm = Math.tanh(drive);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / (samples - 1) - 1;
        curve[i] = Math.tanh(x * drive) / norm;
      }
      softClip.curve = curve;
      softClip.oversample = 'none';

      const volumeGain = ctx.createGain();
      volumeGain.gain.setValueAtTime(volumeRef.current, ctx.currentTime);

      preGain
        .connect(comp)
        .connect(makeupGain)
        .connect(softClip)
        .connect(volumeGain)
        .connect(ctx.destination);

      metronomeBusRef.current = preGain;
      metronomeVolumeGainRef.current = volumeGain;
    }
    return metronomeBusRef.current;
  }, []);

  const getNoiseBuffer = useCallback((ctx: AudioContext): AudioBuffer => {
    if (!noiseBufferRef.current || noiseBufferRef.current.sampleRate !== ctx.sampleRate) {
      const length = Math.ceil(ctx.sampleRate * 0.03);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBufferRef.current = buffer;
    }
    return noiseBufferRef.current;
  }, []);

  // ==========================================
  // METRÔNOMO
  // ==========================================
  const [bpm, setBpm] = useState<number>(100);
  const [isPlayingMetronome, setIsPlayingMetronome] = useState<boolean>(false);
  const [timeSignature, setTimeSignature] = useState<TimeSignatureOption>('4/4');
  const [subdivision, setSubdivision] = useState<SubdivisionOption>(1);
  const [soundType, setSoundType] = useState<MetronomeSound>('madeira');
  const [volume, setVolume] = useState<number>(1);
  const [accentEnabled, setAccentEnabled] = useState<boolean>(true);
  const [showMetronomeSettings, setShowMetronomeSettings] = useState<boolean>(false);
  const [currentBeat, setCurrentBeat] = useState<number>(-1);
  const [currentSubStep, setCurrentSubStep] = useState<number>(0);
  const [tapPulse, setTapPulse] = useState<boolean>(false);

  // Timer de prática do metrônomo
  const [metronomeTimerLimit, setMetronomeTimerLimit] = useState<number>(0);
  const [metronomeTimer, setMetronomeTimer] = useState<number>(0);

  // Refs para o scheduler ler em tempo real sem closure desatualizada
  const bpmRef = useRef<number>(bpm);
  const timeSignatureRef = useRef<TimeSignatureOption>(timeSignature);
  const subdivisionRef = useRef<SubdivisionOption>(subdivision);
  const soundTypeRef = useRef<MetronomeSound>(soundType);
  const volumeRef = useRef<number>(volume);
  const accentEnabledRef = useRef<boolean>(accentEnabled);
  const isPlayingRef = useRef<boolean>(false);

  const schedulerIntervalRef = useRef<number | null>(null);
  const visualRafRef = useRef<number | null>(null);
  const nextNoteTimeRef = useRef<number>(0);
  const stepIndexRef = useRef<number>(0);
  const scheduledBeatsRef = useRef<ScheduledBeat[]>([]);
  const tapTimesRef = useRef<number[]>([]);
  const tapTimeoutRef = useRef<number | null>(null);
  const metronomeTimerIntervalRef = useRef<number | null>(null);
  const bpmHoldDelayRef = useRef<number | null>(null);
  const bpmHoldStepRef = useRef<number | null>(null);
  const bpmHoldActiveRef = useRef<boolean>(false);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    timeSignatureRef.current = timeSignature;
  }, [timeSignature]);

  useEffect(() => {
    subdivisionRef.current = subdivision;
  }, [subdivision]);

  useEffect(() => {
    soundTypeRef.current = soundType;
  }, [soundType]);

  useEffect(() => {
    volumeRef.current = volume;
    const ctx = audioContextRef.current;
    const volNode = metronomeVolumeGainRef.current;
    if (ctx && volNode && ctx.state !== 'closed') {
      volNode.gain.setTargetAtTime(volume, ctx.currentTime, 0.01);
    }
  }, [volume]);

  useEffect(() => {
    accentEnabledRef.current = accentEnabled;
  }, [accentEnabled]);

  const updateBpm = useCallback((next: number) => {
    const clamped = Math.max(30, Math.min(300, Math.round(next)));
    bpmRef.current = clamped;
    setBpm(clamped);
  }, []);

  const stopBpmHold = useCallback(() => {
    bpmHoldActiveRef.current = false;
    if (bpmHoldDelayRef.current !== null) {
      window.clearTimeout(bpmHoldDelayRef.current);
      bpmHoldDelayRef.current = null;
    }
    if (bpmHoldStepRef.current !== null) {
      window.clearTimeout(bpmHoldStepRef.current);
      bpmHoldStepRef.current = null;
    }
  }, []);

  const startBpmHold = useCallback(
    (direction: -1 | 1) => {
      stopBpmHold();
      bpmHoldActiveRef.current = true;
      updateBpm(bpmRef.current + direction);

      let ticks = 0;
      const scheduleNext = () => {
        if (!bpmHoldActiveRef.current) return;
        ticks += 1;
        const step = ticks >= 20 ? 5 : ticks >= 8 ? 2 : 1;
        const delay = ticks >= 20 ? 55 : ticks >= 8 ? 65 : 110;
        updateBpm(bpmRef.current + direction * step);
        bpmHoldStepRef.current = window.setTimeout(scheduleNext, delay);
      };

      bpmHoldDelayRef.current = window.setTimeout(scheduleNext, 380);
    },
    [stopBpmHold, updateBpm]
  );

  useEffect(() => {
    window.addEventListener('pointerup', stopBpmHold);
    window.addEventListener('pointercancel', stopBpmHold);
    window.addEventListener('blur', stopBpmHold);
    return () => {
      window.removeEventListener('pointerup', stopBpmHold);
      window.removeEventListener('pointercancel', stopBpmHold);
      window.removeEventListener('blur', stopBpmHold);
      stopBpmHold();
    };
  }, [stopBpmHold]);

  const scheduleMetronomeSound = useCallback(
    (
      ctx: AudioContext,
      time: number,
      isAccent: boolean,
      isSubdivision: boolean,
      isSecondary: boolean
    ) => {
      if (volumeRef.current <= 0.005) return;

      const output = getMetronomeOutput(ctx);
      const sound = soundTypeRef.current;
      // Níveis relativos: pico em 1.0 no acento; volume final controlado no bus pós-limitador
      const voiceLevel = isAccent
        ? 1.0
        : isSubdivision
          ? 0.14
          : isSecondary
            ? 0.78
            : 0.62;

      if (sound === 'madeira') {
        // 1) Transiente seco em 2.4–3.6 kHz (corta bem no alto-falante do celular)
        const noise = ctx.createBufferSource();
        noise.buffer = getNoiseBuffer(ctx);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(
          isAccent ? 3500 : isSubdivision ? 2400 : isSecondary ? 3100 : 2800,
          time
        );
        filter.Q.setValueAtTime(1.6, time);
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.0001, time);
        noiseGain.gain.linearRampToValueAtTime(voiceLevel * 1.0, time + 0.0008);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.011);
        noise.connect(filter).connect(noiseGain).connect(output);
        noise.start(time);
        noise.stop(time + 0.014);

        // 2) Corpo principal de madeira com foco em 1.5–2.2 kHz + parcial de presença em 2.5–3.5 kHz
        const baseFreq = isAccent ? 2050 : isSubdivision ? 1220 : isSecondary ? 1750 : 1550;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        const overtoneGain = ctx.createGain();

        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(baseFreq * 1.12, time);
        osc1.frequency.exponentialRampToValueAtTime(baseFreq, time + 0.009);

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(Math.min(3900, baseFreq * 1.62), time);

        const decay = isSubdivision ? 0.02 : 0.032;
        bodyGain.gain.setValueAtTime(0.0001, time);
        bodyGain.gain.linearRampToValueAtTime(voiceLevel * 1.0, time + 0.001);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, time + decay);

        overtoneGain.gain.setValueAtTime(0.0001, time);
        overtoneGain.gain.linearRampToValueAtTime(voiceLevel * 0.55, time + 0.0008);
        overtoneGain.gain.exponentialRampToValueAtTime(0.0001, time + decay * 0.55);

        osc1.connect(bodyGain).connect(output);
        osc2.connect(overtoneGain).connect(output);
        osc1.start(time);
        osc2.start(time);
        osc1.stop(time + decay + 0.006);
        osc2.stop(time + decay + 0.006);
      } else if (sound === 'clique') {
        const noise = ctx.createBufferSource();
        noise.buffer = getNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(isAccent ? 3600 : 2900, time);
        bp.Q.setValueAtTime(1.4, time);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, time);
        nGain.gain.linearRampToValueAtTime(voiceLevel * 1.0, time + 0.0006);
        nGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.008);
        noise.connect(bp).connect(nGain).connect(output);
        noise.start(time);
        noise.stop(time + 0.011);

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const freq = isAccent ? 2600 : isSubdivision ? 1450 : isSecondary ? 2200 : 1950;
        osc.frequency.setValueAtTime(freq * 1.1, time);
        osc.frequency.exponentialRampToValueAtTime(freq, time + 0.007);
        const decay = isSubdivision ? 0.016 : 0.022;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(voiceLevel * 1.0, time + 0.0008);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
        osc.connect(gain).connect(output);
        osc.start(time);
        osc.stop(time + decay + 0.006);
      } else if (sound === 'bip') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const freq = isAccent ? 2200 : isSubdivision ? 1200 : isSecondary ? 1850 : 1600;
        osc.frequency.setValueAtTime(freq, time);
        const decay = isSubdivision ? 0.022 : 0.036;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(voiceLevel * 1.0, time + 0.0012);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
        osc.connect(gain).connect(output);
        osc.start(time);
        osc.stop(time + decay + 0.006);
      } else {
        // Cowbell metálico com presença forte em 1.8–2.6 kHz
        const f1 = isAccent ? 880 : isSubdivision ? 620 : isSecondary ? 800 : 740;
        const f2 = f1 * 1.48;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'square';
        osc2.type = 'square';
        osc1.frequency.setValueAtTime(f1, time);
        osc2.frequency.setValueAtTime(f2, time);

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(isAccent ? 2400 : 1850, time);
        bp.Q.setValueAtTime(1.5, time);

        const gain = ctx.createGain();
        const decay = isSubdivision ? 0.028 : 0.048;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(voiceLevel * 1.0, time + 0.001);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);

        osc1.connect(bp);
        osc2.connect(bp);
        bp.connect(gain).connect(output);
        osc1.start(time);
        osc2.start(time);
        osc1.stop(time + decay + 0.008);
        osc2.stop(time + decay + 0.008);
      }
    },
    [getMetronomeOutput, getNoiseBuffer]
  );

  const playEndChime = useCallback(() => {
    const ctx = ensureAudioContext('playback');
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [1046.5, 1318.5, 1568.0];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.linearRampToValueAtTime(0.45, now + idx * 0.14 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.25);
    });
  }, [ensureAudioContext]);

  const stopMetronome = useCallback(() => {
    isPlayingRef.current = false;
    if (schedulerIntervalRef.current !== null) {
      window.clearInterval(schedulerIntervalRef.current);
      schedulerIntervalRef.current = null;
    }
    if (visualRafRef.current !== null) {
      cancelAnimationFrame(visualRafRef.current);
      visualRafRef.current = null;
    }
    scheduledBeatsRef.current = [];
    setIsPlayingMetronome(false);
    setCurrentBeat(-1);
    setCurrentSubStep(0);
  }, []);

  const runScheduler = useCallback(() => {
    const ctx = audioContextRef.current;
    if (!ctx || !isPlayingRef.current) return;

    // Se a aba ficou suspensa, evita rajada de cliques atrasados
    if (nextNoteTimeRef.current < ctx.currentTime - 0.2) {
      nextNoteTimeRef.current = ctx.currentTime + 0.03;
    }

    const scheduleAheadTime = 0.1;
    while (nextNoteTimeRef.current < ctx.currentTime + scheduleAheadTime) {
      const beats = getBeatsForSignature(timeSignatureRef.current);
      const sub = subdivisionRef.current;
      const totalSteps = beats * sub;
      const step = stepIndexRef.current % totalSteps;
      const beat = Math.floor(step / sub);
      const subStep = step % sub;

      const isSub = subStep > 0;
      const isAccent = !isSub && beat === 0 && accentEnabledRef.current;
      const isSecondary =
        !isSub && timeSignatureRef.current === '6/8' && beat === 3 && accentEnabledRef.current;

      scheduleMetronomeSound(ctx, nextNoteTimeRef.current, isAccent, isSub, isSecondary);

      scheduledBeatsRef.current.push({
        beat,
        subStep,
        time: nextNoteTimeRef.current,
      });

      const secondsPerStep = 60.0 / bpmRef.current / sub;
      nextNoteTimeRef.current += secondsPerStep;
      stepIndexRef.current = (step + 1) % totalSteps;
    }
  }, [scheduleMetronomeSound]);

  const toggleMetronome = () => {
    if (isPlayingRef.current) {
      stopMetronome();
      return;
    }

    const ctx = ensureAudioContext('playback');
    if (!ctx) return;

    // Garante cadeia de áudio do metrônomo pronta dentro do gesto do usuário (iOS)
    getMetronomeOutput(ctx);

    isPlayingRef.current = true;
    stepIndexRef.current = 0;
    scheduledBeatsRef.current = [];
    nextNoteTimeRef.current = ctx.currentTime + 0.05;
    setIsPlayingMetronome(true);

    runScheduler();
    schedulerIntervalRef.current = window.setInterval(runScheduler, 25);

    const syncVisual = () => {
      const currentCtx = audioContextRef.current;
      if (!currentCtx || !isPlayingRef.current) return;
      const now = currentCtx.currentTime;
      const queue = scheduledBeatsRef.current;
      let latest: ScheduledBeat | null = null;

      while (queue.length > 0 && queue[0].time <= now + 0.015) {
        latest = queue.shift() || null;
      }

      if (latest) {
        setCurrentBeat(latest.beat);
        setCurrentSubStep(latest.subStep);
      }

      visualRafRef.current = requestAnimationFrame(syncVisual);
    };

    visualRafRef.current = requestAnimationFrame(syncVisual);
  };

  const handleTapTempo = () => {
    const now = performance.now();
    const history = tapTimesRef.current;
    if (history.length > 0 && now - history[history.length - 1] > 2500) {
      history.length = 0;
    }
    history.push(now);
    if (history.length > 6) {
      history.shift();
    }

    setTapPulse(true);
    if (tapTimeoutRef.current !== null) window.clearTimeout(tapTimeoutRef.current);
    tapTimeoutRef.current = window.setTimeout(() => setTapPulse(false), 140);

    if (history.length >= 2) {
      let totalInterval = 0;
      for (let i = 1; i < history.length; i++) {
        totalInterval += history[i] - history[i - 1];
      }
      const avgInterval = totalInterval / (history.length - 1);
      if (avgInterval > 0) {
        updateBpm(60000 / avgInterval);
      }
    }
  };

  // Timer de prática integrado ao metrônomo
  useEffect(() => {
    if (isPlayingMetronome && metronomeTimerLimit > 0) {
      setMetronomeTimer(metronomeTimerLimit);
      metronomeTimerIntervalRef.current = window.setInterval(() => {
        setMetronomeTimer((prev) => {
          if (prev <= 1) {
            if (metronomeTimerIntervalRef.current !== null) {
              window.clearInterval(metronomeTimerIntervalRef.current);
              metronomeTimerIntervalRef.current = null;
            }
            stopMetronome();
            playEndChime();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (metronomeTimerIntervalRef.current !== null) {
        window.clearInterval(metronomeTimerIntervalRef.current);
        metronomeTimerIntervalRef.current = null;
      }
      setMetronomeTimer(metronomeTimerLimit);
    }

    return () => {
      if (metronomeTimerIntervalRef.current !== null) {
        window.clearInterval(metronomeTimerIntervalRef.current);
        metronomeTimerIntervalRef.current = null;
      }
    };
  }, [isPlayingMetronome, metronomeTimerLimit, stopMetronome, playEndChime]);

  // ==========================================
  // AFINADOR (YIN + Presets + Tom de Referência)
  // ==========================================
  const [tunerPreset, setTunerPreset] = useState<InstrumentPreset>('guitar');
  const [micActive, setMicActive] = useState<boolean>(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [tunerReading, setTunerReading] = useState<TunerReading | null>(null);
  const [activeReferenceNote, setActiveReferenceNote] = useState<string | null>(null);

  const tunerPresetRef = useRef<InstrumentPreset>(tunerPreset);
  useEffect(() => {
    tunerPresetRef.current = tunerPreset;
  }, [tunerPreset]);

  const micStreamRef = useRef<MediaStream | null>(null);
  const micSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const micRafRef = useRef<number | null>(null);
  const micRunningRef = useRef<boolean>(false);

  // Refs de suavização do afinador
  const freqHistoryRef = useRef<number[]>([]);
  const stableMidiRef = useRef<number | null>(null);
  const candidateMidiRef = useRef<number | null>(null);
  const candidateCountRef = useRef<number>(0);
  const smoothedCentsRef = useRef<number>(0);
  const lastValidTimeRef = useRef<number>(0);
  const lastReadingRef = useRef<TunerReading | null>(null);

  // Refs do tom de referência
  const refOscsRef = useRef<OscillatorNode[]>([]);
  const refGainRef = useRef<GainNode | null>(null);

  const stopReferenceTone = useCallback(() => {
    if (refGainRef.current && audioContextRef.current) {
      try {
        const now = audioContextRef.current.currentTime;
        refGainRef.current.gain.cancelScheduledValues(now);
        refGainRef.current.gain.setTargetAtTime(0.0001, now, 0.015);
      } catch {
        // ignora
      }
    }
    const oscs = refOscsRef.current;
    refOscsRef.current = [];
    window.setTimeout(() => {
      oscs.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignora
        }
      });
    }, 60);
    refGainRef.current = null;
    setActiveReferenceNote(null);
  }, []);

  const stopMicTuner = useCallback(() => {
    micRunningRef.current = false;
    if (micRafRef.current !== null) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micSourceRef.current) {
      try {
        micSourceRef.current.disconnect();
      } catch {
        // ignora
      }
      micSourceRef.current = null;
    }
    if (micAnalyserRef.current) {
      try {
        micAnalyserRef.current.disconnect();
      } catch {
        // ignora
      }
      micAnalyserRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    freqHistoryRef.current = [];
    stableMidiRef.current = null;
    candidateMidiRef.current = null;
    candidateCountRef.current = 0;
    smoothedCentsRef.current = 0;
    lastValidTimeRef.current = 0;
    lastReadingRef.current = null;
    setMicActive(false);
    setMicLevel(0);
    setTunerReading(null);
  }, []);

  const playReferenceTone = useCallback(
    (noteId: string, frequency: number) => {
      const wasSame = activeReferenceNote === noteId;
      stopReferenceTone();
      if (wasSame) return;

      // Para o microfone para não captar o próprio som do celular
      if (micRunningRef.current) {
        stopMicTuner();
      }

      const ctx = ensureAudioContext('playback');
      if (!ctx) return;

      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(3200, frequency * 5), now);

      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.exponentialRampToValueAtTime(0.32, now + 0.05);

      filter.connect(masterGain).connect(ctx.destination);

      // Mistura fundamental + 2º e 3º harmônicos leves para ficar bem audível
      // até nas cordas graves em alto-falantes de celular
      const harmonics: { mult: number; amp: number; type: OscillatorType }[] = [
        { mult: 1, amp: 0.72, type: 'sine' },
        { mult: 2, amp: 0.32, type: 'triangle' },
        { mult: 3, amp: 0.12, type: 'sine' },
      ];

      const oscs: OscillatorNode[] = [];
      harmonics.forEach((h) => {
        const osc = ctx.createOscillator();
        const hGain = ctx.createGain();
        osc.type = h.type;
        osc.frequency.setValueAtTime(frequency * h.mult, now);
        hGain.gain.setValueAtTime(h.amp, now);
        osc.connect(hGain).connect(filter);
        osc.start(now);
        oscs.push(osc);
      });

      refOscsRef.current = oscs;
      refGainRef.current = masterGain;
      setActiveReferenceNote(noteId);
    },
    [activeReferenceNote, ensureAudioContext, stopMicTuner, stopReferenceTone]
  );

  const toggleMicTuner = async () => {
    if (micRunningRef.current) {
      stopMicTuner();
      return;
    }

    setMicError(null);
    stopReferenceTone();
    stopMetronome();

    // Garante resume() DENTRO do gesto de clique (essencial no Safari iOS)
    const ctx = ensureAudioContext('play-and-record');
    if (!ctx) {
      setMicError('Seu navegador não suporta áudio para o afinador.');
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microfone indisponível neste navegador (verifique HTTPS e permissões).');
      return;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });
      } catch {
        // Fallback caso o aparelho rejeite constraints específicas
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      // Garante que o AudioContext continue ativo após o diálogo de permissão no iOS
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = ctx.sampleRate > 50000 ? 8192 : 4096;
      analyser.smoothingTimeConstant = 0;

      source.connect(analyser);

      micStreamRef.current = stream;
      micSourceRef.current = source;
      micAnalyserRef.current = analyser;
      micRunningRef.current = true;

      freqHistoryRef.current = [];
      stableMidiRef.current = null;
      candidateMidiRef.current = null;
      candidateCountRef.current = 0;
      smoothedCentsRef.current = 0;
      lastValidTimeRef.current = 0;
      lastReadingRef.current = null;

      setMicActive(true);

      const timeBuffer = new Float32Array(analyser.fftSize);
      const centeredScratch = new Float32Array(analyser.fftSize);
      const yinScratch = new Float32Array(analyser.fftSize >> 1);
      let lastAnalyzeAt = 0;

      const analyzeLoop = (now: number) => {
        if (!micRunningRef.current || !micAnalyserRef.current || !audioContextRef.current) return;

        // Analisa a ~25 Hz para manter ótima resposta e economizar bateria no celular
        if (now - lastAnalyzeAt >= 38) {
          lastAnalyzeAt = now;
          micAnalyserRef.current.getFloatTimeDomainData(timeBuffer);

          const isBass = tunerPresetRef.current === 'bass';
          const minFreq = isBass ? 36 : 60;
          const maxFreq = isBass ? 600 : 1500;

          const detection = detectPitchYIN(
            timeBuffer,
            audioContextRef.current.sampleRate,
            minFreq,
            maxFreq,
            0.15,
            centeredScratch,
            yinScratch
          );

          if (detection) {
            const levelPct = Math.min(100, Math.round(detection.rms * 420));
            setMicLevel(levelPct);

            const history = freqHistoryRef.current;
            history.push(detection.freq);
            if (history.length > 5) {
              history.shift();
            }

            const medianFreq = getMedian(history);
            const info = freqToNoteInfo(medianFreq);

            let acceptedMidi = stableMidiRef.current;

            if (acceptedMidi === null) {
              if (candidateMidiRef.current === info.midi) {
                candidateCountRef.current += 1;
              } else {
                candidateMidiRef.current = info.midi;
                candidateCountRef.current = 1;
              }
              if (candidateCountRef.current >= 2) {
                acceptedMidi = info.midi;
                stableMidiRef.current = info.midi;
                smoothedCentsRef.current = info.cents;
                candidateCountRef.current = 0;
              }
            } else if (info.midi !== acceptedMidi) {
              // Só troca de nota quando a nova leitura ficar estável
              if (candidateMidiRef.current === info.midi) {
                candidateCountRef.current += 1;
              } else {
                candidateMidiRef.current = info.midi;
                candidateCountRef.current = 1;
              }
              if (candidateCountRef.current >= 3) {
                acceptedMidi = info.midi;
                stableMidiRef.current = info.midi;
                smoothedCentsRef.current = info.cents;
                candidateCountRef.current = 0;
              }
            } else {
              candidateMidiRef.current = null;
              candidateCountRef.current = 0;
              smoothedCentsRef.current = smoothedCentsRef.current * 0.65 + info.cents * 0.35;
            }

            if (acceptedMidi !== null) {
              lastValidTimeRef.current = now;
              const noteIdx = ((acceptedMidi % 12) + 12) % 12;
              const octave = Math.floor(acceptedMidi / 12) - 1;
              const noteEntry = NOTE_TABLE[noteIdx];
              const clampedCents = Math.max(-50, Math.min(50, Math.round(smoothedCentsRef.current)));

              const reading: TunerReading = {
                midi: acceptedMidi,
                cifra: noteEntry.cifra,
                nomePt: noteEntry.nome,
                octave,
                freq: Math.round(medianFreq * 10) / 10,
                cents: clampedCents,
                holding: false,
              };
              lastReadingRef.current = reading;
              setTunerReading(reading);
            }
          } else {
            // Calcula nível discreto mesmo abaixo do gate
            let quickSum = 0;
            for (let i = 0; i < timeBuffer.length; i += 8) {
              quickSum += timeBuffer[i] * timeBuffer[i];
            }
            const quickRms = Math.sqrt(quickSum / (timeBuffer.length / 8));
            setMicLevel(Math.min(100, Math.round(quickRms * 420)));

            // Mantém a última nota por ~1s quando o som some
            if (lastValidTimeRef.current > 0 && lastReadingRef.current) {
              const elapsed = now - lastValidTimeRef.current;
              if (elapsed <= 1050) {
                if (!lastReadingRef.current.holding) {
                  const held = { ...lastReadingRef.current, holding: true };
                  lastReadingRef.current = held;
                  setTunerReading(held);
                }
              } else {
                freqHistoryRef.current = [];
                stableMidiRef.current = null;
                candidateMidiRef.current = null;
                candidateCountRef.current = 0;
                lastValidTimeRef.current = 0;
                lastReadingRef.current = null;
                setTunerReading(null);
              }
            }
          }
        }

        micRafRef.current = requestAnimationFrame(analyzeLoop);
      };

      micRafRef.current = requestAnimationFrame(analyzeLoop);
    } catch (err) {
      console.error('Erro ao acessar microfone:', err);
      setMicError('Permissão do microfone negada ou indisponível. Libere o microfone nas configurações do navegador.');
      stopMicTuner();
    }
  };

  // ==========================================
  // CRONÔMETRO E TIMER REGRESSIVO
  // ==========================================
  const [stopwatchMode, setStopwatchMode] = useState<'stopwatch' | 'timer'>('stopwatch');
  const [stopwatchTime, setStopwatchTime] = useState<number>(0);
  const [timerLimit, setTimerLimit] = useState<number>(60);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState<boolean>(false);
  const [preparatoryTimer, setPreparatoryTimer] = useState<number>(-1);

  const stopwatchIntervalRef = useRef<number | null>(null);
  const prepIntervalRef = useRef<number | null>(null);

  const playPrepBip = useCallback(
    (freq: number) => {
      const ctx = ensureAudioContext('playback');
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.55, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    },
    [ensureAudioContext]
  );

  const stopAllStopwatchTimers = useCallback(() => {
    if (stopwatchIntervalRef.current !== null) {
      window.clearInterval(stopwatchIntervalRef.current);
      stopwatchIntervalRef.current = null;
    }
    if (prepIntervalRef.current !== null) {
      window.clearInterval(prepIntervalRef.current);
      prepIntervalRef.current = null;
    }
    setIsStopwatchRunning(false);
    setPreparatoryTimer(-1);
  }, []);

  const startRealTimeCounter = useCallback(
    (mode: 'stopwatch' | 'timer', initialMs: number) => {
      setIsStopwatchRunning(true);
      if (mode === 'stopwatch') {
        const startTime = Date.now() - initialMs;
        stopwatchIntervalRef.current = window.setInterval(() => {
          setStopwatchTime(Date.now() - startTime);
        }, 20);
      } else {
        const endTime = Date.now() + initialMs;
        stopwatchIntervalRef.current = window.setInterval(() => {
          const remaining = endTime - Date.now();
          if (remaining <= 0) {
            setStopwatchTime(0);
            stopAllStopwatchTimers();
            playEndChime();
          } else {
            setStopwatchTime(remaining);
          }
        }, 20);
      }
    },
    [playEndChime, stopAllStopwatchTimers]
  );

  const startPreparatoryCountdown = useCallback(() => {
    setIsStopwatchRunning(true);
    setPreparatoryTimer(5);
    playPrepBip(980);

    prepIntervalRef.current = window.setInterval(() => {
      setPreparatoryTimer((prev) => {
        if (prev <= 1) {
          if (prepIntervalRef.current !== null) {
            window.clearInterval(prepIntervalRef.current);
            prepIntervalRef.current = null;
          }
          playPrepBip(1560);
          const fullMs = timerLimit * 1000;
          setStopwatchTime(fullMs);
          startRealTimeCounter('timer', fullMs);
          return -1;
        }
        playPrepBip(980);
        return prev - 1;
      });
    }, 1000);
  }, [playPrepBip, startRealTimeCounter, timerLimit]);

  const toggleStopwatch = () => {
    ensureAudioContext('playback');
    if (isStopwatchRunning) {
      stopAllStopwatchTimers();
      return;
    }

    if (stopwatchMode === 'timer') {
      const fullMs = timerLimit * 1000;
      if (stopwatchTime === 0 || stopwatchTime === fullMs) {
        startPreparatoryCountdown();
      } else {
        startRealTimeCounter('timer', stopwatchTime);
      }
    } else {
      startRealTimeCounter('stopwatch', stopwatchTime);
    }
  };

  const resetStopwatch = () => {
    stopAllStopwatchTimers();
    setStopwatchTime(stopwatchMode === 'stopwatch' ? 0 : timerLimit * 1000);
  };

  useEffect(() => {
    if (stopwatchMode === 'timer' && !isStopwatchRunning) {
      setStopwatchTime(timerLimit * 1000);
    }
  }, [timerLimit, stopwatchMode, isStopwatchRunning]);

  const formatStopwatch = (timeMs: number) => {
    const safeMs = Math.max(0, timeMs);
    const min = Math.floor(safeMs / 60000);
    const sec = Math.floor((safeMs % 60000) / 1000);
    const cent = Math.floor((safeMs % 1000) / 10);
    const displayMin = min.toString().padStart(2, '0');
    const displaySec = sec.toString().padStart(2, '0');
    const displayCent = cent.toString().padStart(2, '0');
    if (stopwatchMode === 'timer') {
      return `${displayMin}:${displaySec}`;
    }
    return `${displayMin}:${displaySec}.${displayCent}`;
  };

  const formatPracticeTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // ==========================================
  // LIMPEZA AO TROCAR ABA, OCULTAR OU FECHAR
  // ==========================================
  const handleTabChange = (tab: MusiclassTab) => {
    if (tab === activeTab) return;
    stopBpmHold();
    stopReferenceTone();
    stopMicTuner();
    if (tab !== 'metronome') {
      stopMetronome();
    }
    if (tab !== 'stopwatch') {
      stopAllStopwatchTimers();
    }
    setActiveTab(tab);
  };

  const handleClose = () => {
    stopBpmHold();
    stopMetronome();
    stopReferenceTone();
    stopMicTuner();
    stopAllStopwatchTimers();
    onClose?.();
  };

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && micRunningRef.current) {
        stopMicTuner();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      stopMetronome();
      stopReferenceTone();
      stopMicTuner();
      stopAllStopwatchTimers();
      if (tapTimeoutRef.current !== null) window.clearTimeout(tapTimeoutRef.current);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
      metronomeBusRef.current = null;
      metronomeVolumeGainRef.current = null;
      noiseBufferRef.current = null;
    };
  }, [stopMetronome, stopReferenceTone, stopMicTuner, stopAllStopwatchTimers]);

  // ==========================================
  // DADOS DERIVADOS DA UI
  // ==========================================
  const totalBeats = getBeatsForSignature(timeSignature);

  const activeStrings = tunerPreset === 'chromatic' ? [] : INSTRUMENT_STRINGS[tunerPreset];

  const closestString: InstrumentString | null = (() => {
    if (tunerPreset === 'chromatic' || !tunerReading) return null;
    let best: InstrumentString | null = null;
    let minDist = Infinity;
    for (const s of activeStrings) {
      const dist = Math.abs(12 * Math.log2(tunerReading.freq / s.freq));
      if (dist < minDist) {
        minDist = dist;
        best = s;
      }
    }
    return best;
  })();

  const isInTune = Boolean(tunerReading && Math.abs(tunerReading.cents) <= 5);
  const needleAngle = tunerReading ? Math.max(-50, Math.min(50, tunerReading.cents)) * 1.5 : 0;
  const tunerAccentColor = !tunerReading
    ? '#c9b3a8'
    : isInTune
      ? '#22c55e'
      : Math.abs(tunerReading.cents) <= 18
        ? '#ffcc22'
        : '#ff6b00';

  return (
    <div className="w-full max-w-[460px] mx-auto rounded-3xl bg-[var(--app-bg,#fff8f6)] text-[var(--app-text,#1a0f0a)] border border-[var(--app-border,rgba(87,51,35,0.12))] shadow-[var(--app-shadow,0_18px_48px_rgba(38,24,18,0.22))] overflow-hidden flex flex-col max-h-[90dvh] font-sans select-none">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-3 px-4 pt-3.5 pb-2.5 bg-[var(--app-card,#ffffff)] border-b border-[var(--app-border,rgba(87,51,35,0.1))] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[#ff6b00]/15 text-[#ff6b00] flex items-center justify-center shrink-0">
            {activeTab === 'metronome' ? (
              <Gauge size={19} />
            ) : activeTab === 'tuner' ? (
              <Mic size={19} />
            ) : (
              <Timer size={19} />
            )}
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-extrabold tracking-tight leading-tight truncate">
              Ferramentas Musicais
            </h2>
            <p className="text-[11px] font-semibold text-[var(--app-muted,#694d40)] truncate">
              Studio Acorde
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar ferramentas"
            className="w-11 h-11 rounded-xl bg-[var(--app-soft,#fff0e9)] text-[var(--app-text,#1a0f0a)] hover:bg-[var(--app-alt,#ffe6d8)] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Abas no topo */}
      <div className="px-3.5 py-2.5 bg-[var(--app-card,#ffffff)] border-b border-[var(--app-border,rgba(87,51,35,0.1))] shrink-0">
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[var(--app-soft,#fff0e9)]">
          {(
            [
              { id: 'metronome', label: 'Metrônomo', icon: Gauge },
              { id: 'tuner', label: 'Afinador', icon: Mic },
              { id: 'stopwatch', label: 'Cronômetro', icon: Timer },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#ff6b00] text-white shadow-sm'
                    : 'text-[var(--app-muted,#694d40)] hover:text-[var(--app-text,#1a0f0a)]'
                }`}
              >
                <Icon size={15} className="shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Corpo com rolagem vertical suave */}
      <div className="p-3.5 sm:p-4 overflow-y-auto overflow-x-hidden flex-1 space-y-3.5">
        {/* ================= METRÔNOMO ================= */}
        {activeTab === 'metronome' && (
          <div className="space-y-3">
            {/* Cartão principal compacto: andamento, - BPM + e bolinhas dos tempos */}
            <div className="rounded-2xl bg-[#261812] text-[#fff8f6] px-4 py-4 shadow-md space-y-3.5">
              <div className="text-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#feccba]/80">
                  {getTempoLabel(bpm)}
                </span>
              </div>

              {/* Botões − e + nas laterais com BPM grande no centro */}
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-label="Diminuir BPM"
                  onPointerDown={(e) => {
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    startBpmHold(-1);
                  }}
                  onPointerUp={stopBpmHold}
                  onPointerCancel={stopBpmHold}
                  onPointerLeave={stopBpmHold}
                  onBlur={stopBpmHold}
                  onContextMenu={(e) => e.preventDefault()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      updateBpm(bpmRef.current - 1);
                    }
                  }}
                  className="w-14 h-14 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-[#fff8f6] flex items-center justify-center transition-all cursor-pointer shrink-0 touch-none select-none"
                >
                  <Minus size={24} strokeWidth={2.75} />
                </button>

                <div className="flex flex-col items-center justify-center min-w-0">
                  <span className="text-6xl font-extrabold tracking-tight tabular-nums text-[#ffcc22] leading-none">
                    {bpm}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#fff8f6]/60 mt-1">
                    BPM
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="Aumentar BPM"
                  onPointerDown={(e) => {
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    startBpmHold(1);
                  }}
                  onPointerUp={stopBpmHold}
                  onPointerCancel={stopBpmHold}
                  onPointerLeave={stopBpmHold}
                  onBlur={stopBpmHold}
                  onContextMenu={(e) => e.preventDefault()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      updateBpm(bpmRef.current + 1);
                    }
                  }}
                  className="w-14 h-14 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-[#fff8f6] flex items-center justify-center transition-all cursor-pointer shrink-0 touch-none select-none"
                >
                  <Plus size={24} strokeWidth={2.75} />
                </button>
              </div>

              {/* Bolinhas sincronizadas com o AudioContext */}
              <div className="flex items-center justify-center gap-2.5 pt-1">
                {Array.from({ length: totalBeats }, (_, i) => {
                  const isActive = isPlayingMetronome && currentBeat === i;
                  const isMainAccent = i === 0 && accentEnabled;
                  const isSubBeat = isActive && currentSubStep > 0;
                  return (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div
                        className={`rounded-full transition-all duration-75 flex items-center justify-center font-extrabold text-xs ${
                          totalBeats >= 6 ? 'w-9 h-9' : 'w-10 h-10'
                        } ${
                          isActive && !isSubBeat
                            ? isMainAccent
                              ? 'bg-[#ffcc22] text-[#261812] scale-110 shadow-[0_0_18px_rgba(255,204,34,0.75)]'
                              : 'bg-[#ff6b00] text-white scale-110 shadow-[0_0_16px_rgba(255,107,0,0.75)]'
                            : isActive && isSubBeat
                              ? 'bg-[#ff6b00]/65 text-white scale-105'
                              : 'bg-white/10 text-white/50'
                        }`}
                      >
                        {i + 1}
                      </div>
                      {subdivision > 1 && (
                        <div className="flex gap-1">
                          {Array.from({ length: subdivision }, (__, subIdx) => (
                            <span
                              key={subIdx}
                              className={`w-1.5 h-1.5 rounded-full transition-all ${
                                isActive && currentSubStep === subIdx
                                  ? 'bg-[#ffcc22] scale-125'
                                  : 'bg-white/15'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Aviso discreto quando o timer de prática está ativo */}
              {metronomeTimerLimit > 0 && (
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold bg-white/8 rounded-xl px-3 py-1.5 text-[#feccba]">
                  <Bell size={13} className="text-[#ffcc22]" />
                  <span className="tabular-nums text-[#ffcc22]">
                    {formatPracticeTimer(metronomeTimer)}
                  </span>
                </div>
              )}
            </div>

            {/* Botões principais: Play/Parar e Tap */}
            <div className="grid grid-cols-[1.5fr_1fr] gap-2.5">
              <button
                type="button"
                onClick={toggleMetronome}
                className={`min-h-[54px] rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-sm ${
                  isPlayingMetronome
                    ? 'bg-[#261812] text-[#fff8f6] hover:bg-[#3a251c]'
                    : 'bg-[#ff6b00] text-white hover:bg-[#e55f00] shadow-[0_8px_20px_rgba(255,107,0,0.28)]'
                }`}
              >
                {isPlayingMetronome ? (
                  <>
                    <Square size={17} fill="currentColor" />
                    Parar
                  </>
                ) : (
                  <>
                    <Play size={18} fill="currentColor" />
                    Play
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleTapTempo}
                className={`min-h-[54px] rounded-2xl font-extrabold text-base flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer border ${
                  tapPulse
                    ? 'bg-[#ffcc22] text-[#261812] border-[#ffcc22] scale-[0.98]'
                    : 'bg-[var(--app-card,#ffffff)] text-[var(--app-text,#1a0f0a)] border-[var(--app-border,rgba(87,51,35,0.12))] hover:bg-[var(--app-soft,#fff0e9)]'
                }`}
              >
                <Hand size={17} />
                Tap
              </button>
            </div>

            {/* Painel recolhível de Ajustes (fechado por padrão) */}
            <div className="rounded-2xl bg-[var(--app-card,#ffffff)] border border-[var(--app-border,rgba(87,51,35,0.1))] shadow-sm overflow-hidden">
              <button
                type="button"
                aria-expanded={showMetronomeSettings}
                onClick={() => setShowMetronomeSettings((prev) => !prev)}
                className="w-full min-h-[46px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-extrabold text-[var(--app-text,#1a0f0a)] hover:bg-[var(--app-soft,#fff0e9)] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Settings size={15} className="text-[#ff6b00]" />
                  Ajustes
                </span>
                <ChevronDown
                  size={16}
                  className={`text-[var(--app-muted,#694d40)] transition-transform duration-200 ${
                    showMetronomeSettings ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showMetronomeSettings && (
                <div className="px-3.5 pb-3.5 pt-2.5 space-y-3.5 border-t border-[var(--app-border,rgba(87,51,35,0.08))]">
                  {/* Slider de BPM */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-extrabold text-[var(--app-muted,#694d40)]">
                      <span>Velocidade</span>
                      <span className="tabular-nums text-[var(--app-text,#1a0f0a)]">{bpm} BPM</span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={300}
                      value={bpm}
                      onChange={(e) => updateBpm(Number(e.target.value))}
                      aria-label="Velocidade em BPM"
                      className="w-full h-2.5 rounded-full accent-[#ff6b00] cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-bold text-[var(--app-muted,#694d40)] tabular-nums">
                      <span>30</span>
                      <span>120</span>
                      <span>300</span>
                    </div>
                  </div>

                  {/* Compasso */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-extrabold text-[var(--app-muted,#694d40)]">
                      Compasso
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {TIME_SIGNATURES.map((sig) => {
                        const selected = timeSignature === sig.id;
                        return (
                          <button
                            key={sig.id}
                            type="button"
                            onClick={() => setTimeSignature(sig.id)}
                            className={`min-h-[42px] rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                              selected
                                ? 'bg-[#261812] text-[#ffcc22] shadow-sm'
                                : 'bg-[var(--app-soft,#fff0e9)] text-[var(--app-text,#1a0f0a)] hover:bg-[var(--app-alt,#ffe6d8)]'
                            }`}
                          >
                            {sig.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Subdivisão */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-extrabold text-[var(--app-muted,#694d40)]">
                      Subdivisão
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {SUBDIVISIONS.map((sub) => {
                        const selected = subdivision === sub.value;
                        return (
                          <button
                            key={sub.value}
                            type="button"
                            onClick={() => setSubdivision(sub.value)}
                            className={`min-h-[42px] px-2 py-1.5 rounded-xl text-xs font-extrabold flex flex-col items-center justify-center leading-tight transition-all cursor-pointer ${
                              selected
                                ? 'bg-[#ff6b00] text-white shadow-sm'
                                : 'bg-[var(--app-soft,#fff0e9)] text-[var(--app-text,#1a0f0a)] hover:bg-[var(--app-alt,#ffe6d8)]'
                            }`}
                          >
                            <span className="text-[11px] opacity-80">{sub.short}</span>
                            <span>{sub.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Som */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-extrabold text-[var(--app-muted,#694d40)]">
                      Som
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {SOUND_OPTIONS.map((opt) => {
                        const selected = soundType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSoundType(opt.id)}
                            className={`min-h-[42px] px-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                              selected
                                ? 'bg-[#ffcc22] text-[#261812] shadow-sm'
                                : 'bg-[var(--app-soft,#fff0e9)] text-[var(--app-text,#1a0f0a)] hover:bg-[var(--app-alt,#ffe6d8)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Volume */}
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setVolume((v) => (v > 0 ? 0 : 1))}
                      aria-label={volume === 0 ? 'Ativar som' : 'Silenciar'}
                      className="w-11 h-11 rounded-xl bg-[var(--app-soft,#fff0e9)] text-[var(--app-text,#1a0f0a)] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-[11px] font-bold text-[var(--app-muted,#694d40)] mb-0.5">
                        <span>Volume</span>
                        <span className="tabular-nums">{Math.round(volume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(volume * 100)}
                        onChange={(e) => setVolume(Number(e.target.value) / 100)}
                        aria-label="Volume do metrônomo"
                        className="w-full h-2 accent-[#ff6b00] cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Acento no tempo 1 */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={accentEnabled}
                    onClick={() => setAccentEnabled((prev) => !prev)}
                    className={`w-full min-h-[44px] px-3.5 rounded-xl text-xs font-extrabold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                      accentEnabled
                        ? 'bg-[#ff6b00]/15 text-[#ff6b00]'
                        : 'bg-[var(--app-soft,#fff0e9)] text-[var(--app-muted,#694d40)]'
                    }`}
                  >
                    <span>Acento no tempo 1</span>
                    <span
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                        accentEnabled
                          ? 'bg-[#ff6b00] justify-end'
                          : 'bg-[var(--app-muted,#694d40)]/30 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white shadow-sm block" />
                    </span>
                  </button>

                  {/* Timer de prática */}
                  <div className="space-y-1.5 pt-1 border-t border-[var(--app-border,rgba(87,51,35,0.08))]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[var(--app-muted,#694d40)]">
                        Timer de prática
                      </span>
                      {metronomeTimerLimit > 0 && (
                        <span className="text-xs font-extrabold text-[#ff6b00] tabular-nums">
                          {isPlayingMetronome
                            ? `Restam ${formatPracticeTimer(metronomeTimer)}`
                            : `${metronomeTimerLimit / 60} min`}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {TIMER_PRESETS.map((opt) => {
                        const selected = metronomeTimerLimit === opt.seconds;
                        return (
                          <button
                            key={opt.seconds}
                            type="button"
                            onClick={() => setMetronomeTimerLimit(opt.seconds)}
                            className={`min-h-[42px] px-1 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer ${
                              selected
                                ? 'bg-[#261812] text-[#fff8f6]'
                                : 'bg-[var(--app-soft,#fff0e9)] text-[var(--app-text,#1a0f0a)] hover:bg-[var(--app-alt,#ffe6d8)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Modo foco (tela cheia) */}
                  <button
                    type="button"
                    onClick={() => setIsFullScreen(true)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#261812] text-[#fff8f6] hover:bg-[#3a251c] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Maximize2 size={15} />
                    Abrir modo foco (tela cheia)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= AFINADOR ================= */}
        {activeTab === 'tuner' && (
          <div className="space-y-3.5">
            {/* Presets de instrumento */}
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-[var(--app-card,#ffffff)] border border-[var(--app-border,rgba(87,51,35,0.1))] shadow-sm">
              {PRESET_OPTIONS.map((preset) => {
                const selected = tunerPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      stopReferenceTone();
                      setTunerPreset(preset.id);
                    }}
                    className={`min-h-[44px] px-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#261812] text-[#ffcc22] shadow-sm'
                        : 'text-[var(--app-muted,#694d40)] hover:bg-[var(--app-soft,#fff0e9)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Visor do Afinador com arco -50 a +50 cents */}
            <div className="rounded-2xl bg-[#261812] text-[#fff8f6] p-4 shadow-md flex flex-col items-center">
              {/* Arco SVG (-50 a +50 cents mapeado exatamente em -75° a +75°) */}
              <div className="w-full max-w-[260px] mx-auto relative">
                <svg viewBox="0 0 260 130" className="w-full h-auto overflow-visible" aria-hidden="true">
                  {/* Arco de fundo (-75° a +75°, raio 100, centro 130,118) */}
                  <path
                    d="M 33.4 92.1 A 100 100 0 0 1 226.6 92.1"
                    fill="none"
                    stroke="rgba(255,248,246,0.14)"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  {/* Faixa verde central (-5 a +5 cents = -7.5° a +7.5°) */}
                  <path
                    d="M 116.95 18.86 A 100 100 0 0 1 143.05 18.86"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  {/* Marcações -50, -25, 0, +25, +50 */}
                  {[-75, -37.5, 0, 37.5, 75].map((deg) => {
                    const rad = ((deg - 90) * Math.PI) / 180;
                    const x1 = 130 + Math.cos(rad) * 84;
                    const y1 = 118 + Math.sin(rad) * 84;
                    const x2 = 130 + Math.cos(rad) * 93;
                    const y2 = 118 + Math.sin(rad) * 93;
                    return (
                      <line
                        key={deg}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={deg === 0 ? '#22c55e' : 'rgba(255,248,246,0.38)'}
                        strokeWidth={deg === 0 ? 3 : 2}
                        strokeLinecap="round"
                      />
                    );
                  })}

                  {/* Rótulos das pontas */}
                  <text x="20" y="109" fill="rgba(255,248,246,0.55)" fontSize="10" fontWeight="700" textAnchor="middle">
                    -50
                  </text>
                  <text x="130" y="10" fill="#22c55e" fontSize="10" fontWeight="800" textAnchor="middle">
                    0
                  </text>
                  <text x="240" y="109" fill="rgba(255,248,246,0.55)" fontSize="10" fontWeight="700" textAnchor="middle">
                    +50
                  </text>

                  {/* Agulha animada suavemente */}
                  <g
                    style={{
                      transform: `rotate(${needleAngle}deg)`,
                      transformOrigin: '130px 118px',
                      transition: 'transform 110ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <line
                      x1="130"
                      y1="118"
                      x2="130"
                      y2="24"
                      stroke={tunerAccentColor}
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <circle cx="130" cy="24" r="5" fill={tunerAccentColor} />
                  </g>
                  <circle cx="130" cy="118" r="8" fill="#fff8f6" />
                  <circle cx="130" cy="118" r="4" fill="#261812" />
                </svg>
              </div>

              {/* Nota grande (PT + cifra + oitava + Hz) */}
              <div className="text-center -mt-1 space-y-1">
                {tunerReading ? (
                  <>
                    <div
                      className={`flex items-baseline justify-center gap-2 transition-opacity ${
                        tunerReading.holding ? 'opacity-80' : 'opacity-100'
                      }`}
                    >
                      <span
                        className="text-5xl font-extrabold tracking-tight leading-none"
                        style={{ color: tunerAccentColor }}
                      >
                        {tunerReading.nomePt}
                      </span>
                      <span className="text-2xl font-extrabold text-[#fff8f6]/90">
                        {tunerReading.cifra}
                        <span className="text-base text-[#feccba]/75 ml-0.5">
                          {tunerReading.octave}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-center gap-3 text-xs font-bold text-[#feccba]/80 tabular-nums">
                      <span>{tunerReading.freq.toFixed(1)} Hz</span>
                      <span>•</span>
                      <span>
                        {tunerReading.cents > 0 ? `+${tunerReading.cents}` : tunerReading.cents} cents
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="py-2 space-y-1">
                    <div className="text-4xl font-extrabold text-white/30 leading-none">--</div>
                    <p className="text-xs font-semibold text-[#feccba]/70">
                      {micActive ? 'Toque uma corda ou cante uma nota...' : 'Ligue o microfone para afinar'}
                    </p>
                  </div>
                )}
              </div>

              {/* Indicação clara: Aperte / Afinado / Afrouxe */}
              <div className="mt-3 min-h-[36px] flex items-center justify-center">
                {tunerReading ? (
                  isInTune ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-extrabold">
                      <Check size={15} strokeWidth={3} />
                      Afinado!
                    </span>
                  ) : tunerReading.cents < 0 ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#ff6b00]/20 text-[#ffcc22] text-xs font-extrabold">
                      <ArrowUp size={15} strokeWidth={3} />
                      Grave — aperte a tarraxa
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#ff6b00]/20 text-[#ff8b3d] text-xs font-extrabold">
                      <ArrowDown size={15} strokeWidth={3} />
                      Agudo — afrouxe a tarraxa
                    </span>
                  )
                ) : closestString === null && micActive ? (
                  <span className="text-[11px] font-semibold text-white/50">
                    Ouvindo pelo microfone...
                  </span>
                ) : null}
              </div>

              {/* Indicador discreto de nível do microfone */}
              {micActive && (
                <div className="w-full max-w-[220px] mt-2 space-y-1">
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-75"
                      style={{
                        width: `${Math.max(4, micLevel)}%`,
                        backgroundColor: isInTune ? '#22c55e' : '#ff6b00',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Corda mais próxima no modo instrumento */}
              {closestString && (
                <div className="mt-2.5 text-[11px] font-bold text-[#feccba] bg-white/8 px-3 py-1 rounded-full">
                  Corda mais próxima: {closestString.stringNum}ª {closestString.cifra} ({closestString.nomePt}
                  {closestString.octave})
                </div>
              )}
            </div>

            {micError && (
              <div className="rounded-2xl bg-red-500/15 border border-red-500/30 px-3.5 py-2.5 text-xs font-bold text-[#ef4444]">
                {micError}
              </div>
            )}

            {/* Botão Ligar / Desligar microfone */}
            <button
              type="button"
              onClick={toggleMicTuner}
              className={`w-full min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-sm ${
                micActive
                  ? 'bg-[#261812] text-[#fff8f6] hover:bg-[#3a251c]'
                  : 'bg-[#ff6b00] text-white hover:bg-[#e55f00] shadow-[0_8px_20px_rgba(255,107,0,0.28)]'
              }`}
            >
              {micActive ? (
                <>
                  <MicOff size={18} />
                  Desligar microfone
                </>
              ) : (
                <>
                  <Mic size={18} />
                  Ligar microfone
                </>
              )}
            </button>

            {/* Cordas do instrumento (destaque automático + tom de referência ao tocar) */}
            {tunerPreset !== 'chromatic' ? (
              <div className="rounded-2xl bg-[var(--app-card,#ffffff)] border border-[var(--app-border,rgba(87,51,35,0.1))] p-3.5 space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold block">Cordas e tom de referência</span>
                    <span className="text-[11px] font-semibold text-[var(--app-muted,#694d40)]">
                      Toque em uma corda para ouvir a nota
                    </span>
                  </div>
                  {activeReferenceNote && (
                    <button
                      type="button"
                      onClick={stopReferenceTone}
                      className="min-h-[44px] px-3 rounded-xl bg-red-500/15 text-red-600 text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Square size={12} fill="currentColor" />
                      Parar
                    </button>
                  )}
                </div>

                <div
                  className={`grid gap-2 ${
                    activeStrings.length === 6 ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-4'
                  }`}
                >
                  {activeStrings.map((str) => {
                    const isClosest = closestString?.id === str.id;
                    const isStringTuned =
                      isClosest &&
                      isInTune &&
                      tunerReading?.cifra === str.cifra &&
                      tunerReading?.octave === str.octave;
                    const isPlayingRef = activeReferenceNote === str.id;

                    return (
                      <button
                        key={str.id}
                        type="button"
                        onClick={() => playReferenceTone(str.id, str.freq)}
                        className={`min-h-[66px] px-1.5 py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer border ${
                          isPlayingRef
                            ? 'bg-[#ff6b00] text-white border-[#ff6b00] shadow-md scale-[1.02]'
                            : isStringTuned
                              ? 'bg-emerald-500 text-white border-emerald-500 shadow-md scale-[1.03]'
                              : isClosest
                                ? 'bg-[#ffcc22] text-[#261812] border-[#ffcc22] shadow-md scale-[1.02]'
                                : 'bg-[var(--app-soft,#fff0e9)] text-[var(--app-text,#1a0f0a)] border-transparent hover:bg-[var(--app-alt,#ffe6d8)]'
                        }`}
                      >
                        <span className="text-[10px] font-bold opacity-75">
                          {str.stringNum}ª
                        </span>
                        <span className="text-lg font-extrabold leading-none">{str.cifra}</span>
                        <span className="text-[10px] font-bold opacity-85 flex items-center gap-0.5">
                          {isPlayingRef && <Volume2 size={10} />}
                          {str.nomePt}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-[var(--app-card,#ffffff)] border border-[var(--app-border,rgba(87,51,35,0.1))] p-3.5 flex items-center justify-between gap-2 shadow-sm">
                <div className="min-w-0">
                  <span className="text-xs font-extrabold block">Tom de referência</span>
                  <span className="text-[11px] font-semibold text-[var(--app-muted,#694d40)]">
                    Lá padrão (A4 • 440 Hz)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => playReferenceTone('A4_REF', 440)}
                  className={`min-h-[44px] px-3.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                    activeReferenceNote === 'A4_REF'
                      ? 'bg-[#261812] text-[#ffcc22]'
                      : 'bg-[var(--app-soft,#fff0e9)] text-[var(--app-text,#1a0f0a)] hover:bg-[var(--app-alt,#ffe6d8)]'
                  }`}
                >
                  {activeReferenceNote === 'A4_REF' ? (
                    <>
                      <Square size={12} fill="currentColor" />
                      Parar Lá
                    </>
                  ) : (
                    <>
                      <Volume2 size={15} />
                      Tocar Lá
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================= CRONÔMETRO ================= */}
        {activeTab === 'stopwatch' && (
          <div className="space-y-3.5">
            {/* Seletor Cronômetro / Timer */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[var(--app-card,#ffffff)] border border-[var(--app-border,rgba(87,51,35,0.1))] shadow-sm">
              <button
                type="button"
                onClick={() => {
                  stopAllStopwatchTimers();
                  setStopwatchMode('stopwatch');
                  setStopwatchTime(0);
                }}
                className={`min-h-[44px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  stopwatchMode === 'stopwatch'
                    ? 'bg-[#261812] text-[#ffcc22] shadow-sm'
                    : 'text-[var(--app-muted,#694d40)] hover:bg-[var(--app-soft,#fff0e9)]'
                }`}
              >
                Cronômetro
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAllStopwatchTimers();
                  setStopwatchMode('timer');
                  setStopwatchTime(timerLimit * 1000);
                }}
                className={`min-h-[44px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  stopwatchMode === 'timer'
                    ? 'bg-[#261812] text-[#ffcc22] shadow-sm'
                    : 'text-[var(--app-muted,#694d40)] hover:bg-[var(--app-soft,#fff0e9)]'
                }`}
              >
                Timer regressivo
              </button>
            </div>

            {/* Presets de tempo quando Timer estiver parado */}
            {stopwatchMode === 'timer' && !isStopwatchRunning && (
              <div className="grid grid-cols-4 gap-2">
                {[60, 120, 300, 600].map((secs) => {
                  const selected = timerLimit === secs;
                  return (
                    <button
                      key={secs}
                      type="button"
                      onClick={() => setTimerLimit(secs)}
                      className={`min-h-[44px] rounded-xl text-xs font-extrabold transition-all cursor-pointer border ${
                        selected
                          ? 'bg-[#ff6b00] text-white border-[#ff6b00] shadow-sm'
                          : 'bg-[var(--app-card,#ffffff)] text-[var(--app-text,#1a0f0a)] border-[var(--app-border,rgba(87,51,35,0.1))] hover:bg-[var(--app-soft,#fff0e9)]'
                      }`}
                    >
                      {secs / 60} min
                    </button>
                  );
                })}
              </div>
            )}

            {/* Visor de Tempo */}
            <div className="rounded-2xl bg-[#261812] text-[#fff8f6] p-5 shadow-md">
              {preparatoryTimer > 0 ? (
                <div className="flex flex-col items-center justify-center py-3 gap-1 animate-pulse">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#ffcc22]">
                    Prepare-se...
                  </span>
                  <span className="text-6xl font-extrabold tabular-nums text-white leading-none">
                    {preparatoryTimer}
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#feccba]/75 block mb-1">
                      {stopwatchMode === 'stopwatch' ? 'Tempo de estudo' : 'Contagem regressiva'}
                    </span>
                    <div className="text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-[#ffcc22] leading-none">
                      {formatStopwatch(stopwatchTime)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsFullScreen(true)}
                    aria-label="Modo foco em tela cheia"
                    className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-[#fff8f6] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <Maximize2 size={15} />
                    <span className="hidden sm:inline">Foco</span>
                  </button>
                </div>
              )}
            </div>

            {/* Controles Iniciar/Pausar e Zerar */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={toggleStopwatch}
                className={`min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-sm ${
                  isStopwatchRunning
                    ? 'bg-[#ffcc22] text-[#261812] hover:bg-[#f2bf16]'
                    : 'bg-[#ff6b00] text-white hover:bg-[#e55f00] shadow-[0_8px_20px_rgba(255,107,0,0.28)]'
                }`}
              >
                {isStopwatchRunning ? (
                  <>
                    <Pause size={17} fill="currentColor" />
                    Pausar
                  </>
                ) : (
                  <>
                    <Play size={17} fill="currentColor" />
                    Iniciar
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetStopwatch}
                className="min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 bg-[var(--app-card,#ffffff)] text-[var(--app-text,#1a0f0a)] border border-[var(--app-border,rgba(87,51,35,0.12))] hover:bg-[var(--app-soft,#fff0e9)] transition-all active:scale-[0.98] cursor-pointer"
              >
                <RotateCcw size={16} />
                Zerar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================= MODO FOCO (TELA CHEIA) ================= */}
      {isFullScreen && (
        <div className="fixed inset-0 bg-[#1a0f0a] z-[250] flex flex-col items-center justify-between p-6 text-[#fff8f6] select-none">
          <div className="w-full max-w-md flex justify-between items-center pb-4 border-b border-white/10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#feccba]/75">
              Modo Foco • Studio Acorde
            </span>
            <button
              type="button"
              onClick={() => setIsFullScreen(false)}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Minimize2 size={15} />
              Sair
            </button>
          </div>

          <div className="flex-1 w-full max-w-md flex flex-col items-center justify-center gap-8">
            {activeTab === 'metronome' && (
              <>
                <div className="text-center">
                  <div className="text-8xl font-extrabold tabular-nums text-[#ffcc22] leading-none">
                    {bpm}
                  </div>
                  <div className="text-sm font-bold text-[#feccba]/70 mt-2">
                    BPM • {timeSignature} • {getTempoLabel(bpm)}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-4">
                  {Array.from({ length: totalBeats }, (_, i) => {
                    const isActive = isPlayingMetronome && currentBeat === i;
                    const isMainAccent = i === 0 && accentEnabled;
                    return (
                      <div
                        key={i}
                        className={`w-12 h-12 rounded-full flex items-center justify-center font-extrabold text-base transition-all duration-75 ${
                          isActive
                            ? isMainAccent
                              ? 'bg-[#ffcc22] text-[#261812] scale-125 shadow-[0_0_24px_rgba(255,204,34,0.8)]'
                              : 'bg-[#ff6b00] text-white scale-115 shadow-[0_0_22px_rgba(255,107,0,0.8)]'
                            : 'bg-white/10 text-white/40'
                        }`}
                      >
                        {i + 1}
                      </div>
                    );
                  })}
                </div>

                {metronomeTimerLimit > 0 && (
                  <div className="text-lg font-extrabold text-[#feccba] tabular-nums">
                    Restante: {formatPracticeTimer(metronomeTimer)}
                  </div>
                )}

                <button
                  type="button"
                  onClick={toggleMetronome}
                  className={`min-h-[54px] px-10 rounded-2xl font-extrabold text-base flex items-center gap-2 cursor-pointer ${
                    isPlayingMetronome ? 'bg-white/15 text-white' : 'bg-[#ff6b00] text-white'
                  }`}
                >
                  {isPlayingMetronome ? (
                    <>
                      <Square size={18} fill="currentColor" />
                      Parar
                    </>
                  ) : (
                    <>
                      <Play size={18} fill="currentColor" />
                      Iniciar
                    </>
                  )}
                </button>
              </>
            )}

            {activeTab === 'stopwatch' && (
              <>
                <span className="text-sm font-bold uppercase tracking-widest text-[#feccba]/70">
                  {stopwatchMode === 'stopwatch' ? 'Tempo de estudo' : 'Tempo restante'}
                </span>

                {preparatoryTimer > 0 ? (
                  <div className="flex flex-col items-center gap-3 animate-pulse">
                    <span className="text-xl font-extrabold text-[#ffcc22] uppercase">
                      Prepare-se...
                    </span>
                    <span className="text-9xl font-extrabold tabular-nums text-white leading-none">
                      {preparatoryTimer}
                    </span>
                  </div>
                ) : (
                  <span className="text-7xl sm:text-8xl font-extrabold tabular-nums text-[#ffcc22] tracking-tight">
                    {formatStopwatch(stopwatchTime)}
                  </span>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={toggleStopwatch}
                    className={`min-h-[52px] px-8 rounded-2xl font-extrabold text-base flex items-center gap-2 cursor-pointer ${
                      isStopwatchRunning ? 'bg-[#ffcc22] text-[#261812]' : 'bg-[#ff6b00] text-white'
                    }`}
                  >
                    {isStopwatchRunning ? (
                      <>
                        <Pause size={18} fill="currentColor" />
                        Pausar
                      </>
                    ) : (
                      <>
                        <Play size={18} fill="currentColor" />
                        Iniciar
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={resetStopwatch}
                    className="min-h-[52px] px-6 rounded-2xl font-extrabold text-base bg-white/10 text-white flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw size={17} />
                    Zerar
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="text-xs font-semibold text-white/40">
            Studio Acorde • Pratique com foco
          </div>
        </div>
      )}
    </div>
  );
};
