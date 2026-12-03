
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { NOTES, MAX_SINGING_TIME } from './constants';
import { GameState, NoteInfo, FeedbackData, VoiceType } from './types';
import { audioEngine } from './services/audioEngine';
import PitchDial from './components/PitchDial';
import UserRegistration from './components/UserRegistration';
import Ranking from './components/Ranking';
import { supabaseService } from './services/supabase';
import ArenaVila from '../ArenaVila';

// Logo
import logoImg from './Logo Laranja.png';

export const VoiceRush: React.FC<{ onClose: () => void, onGameOver: (score: number) => void, daVila?: boolean }> = ({ onClose, onGameOver, daVila = false }) => {
  // --- STATES ---
  const [gameState, setGameState] = useState<GameState>(daVila ? 'VOICE_SELECTION' : 'START');
  const [voiceType, setVoiceType] = useState<VoiceType | null>(null);
  const [targetNote, setTargetNote] = useState<NoteInfo | null>(null);
  const [userPitch, setUserPitch] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<FeedbackData | null>(null);
  const [sessionScore, setSessionScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(5000);
  const [playerName, setPlayerName] = useState<string | null>(localStorage.getItem('repita_playerName') || (daVila ? 'Jogador' : null));
  const [playerPin, setPlayerPin] = useState<string | null>(localStorage.getItem('repita_playerPin'));
  const [isPlayingPhase, setIsPlayingPhase] = useState(false);
  const [showRanking, setShowRanking] = useState(false);
  const [realTimeAccuracy, setRealTimeAccuracy] = useState<number>(0);
  const [showModal, setShowModal] = useState(false);
  const [scorePop, setScorePop] = useState(false);
  const [showInstructions, setShowInstructions] = useState(!daVila && !localStorage.getItem('repita_tutorial_seen'));

  // --- VILA STATES ---
  const [streak, setStreak] = useState(0);
  const [hitsCount, setHitsCount] = useState(0);
  const [roundsCount, setRoundsCount] = useState(0);
  const [micLoading, setMicLoading] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  // --- AUTH STATES ---
  const [isLocked, setIsLocked] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(!daVila);

  // --- REFS ---
  const lastNoteRef = useRef<string | null>(null);
  const pitchHistory = useRef<number[]>([]);
  const requestRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const isListeningRef = useRef(false);
  const playTimerRef = useRef<number | null>(null);
  const secondSampleTimerRef = useRef<number | null>(null);
  const playProgressTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const voiceTypeRef = useRef<VoiceType | null>(null);
  const gameStateRef = useRef<GameState>(daVila ? 'VOICE_SELECTION' : 'START');
  const targetNoteRef = useRef<NoteInfo | null>(null);

  const clearRoundTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (playTimerRef.current) {
      clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
    if (secondSampleTimerRef.current) {
      clearTimeout(secondSampleTimerRef.current);
      secondSampleTimerRef.current = null;
    }
    if (playProgressTimerRef.current) {
      clearInterval(playProgressTimerRef.current);
      playProgressTimerRef.current = null;
    }
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => { audioEngine.stopMic(); clearRoundTimers(); }, [clearRoundTimers]);

  // Sync refs
  useEffect(() => { voiceTypeRef.current = voiceType; }, [voiceType]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { targetNoteRef.current = targetNote; }, [targetNote]);

  // Mobile Height Fix
  useEffect(() => {
    const handleResize = () => {
      document.documentElement.style.setProperty('--app-height', `${window.innerHeight}px`);
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- AUTH CHECK ---
  useEffect(() => {
    const checkAuth = async () => {
      const params = new URLSearchParams(window.location.search);
      const urlPin = params.get('pin');

      if (urlPin) {
        setIsCheckingAuth(true);
        const player = await supabaseService.getPlayerByPin(urlPin);

        if (player && player.name) {
          setPlayerName(player.name);
          setPlayerPin(urlPin);
          localStorage.setItem('repita_playerName', player.name);
          localStorage.setItem('repita_playerPin', urlPin);
          setIsLocked(false);
        } else {
          setIsLocked(true);
        }
        setIsCheckingAuth(false);
      } else {
        const savedName = localStorage.getItem('repita_playerName');
        if (savedName) {
          setIsLocked(false);
        } else {
          setIsLocked(true);
        }
        setIsCheckingAuth(false);
      }
    };
    if (daVila) { setIsLocked(false); setIsCheckingAuth(false); }
    else checkAuth();
  }, [daVila]);

  // Sync PIN & authoritative score
  useEffect(() => {
    if (playerName && (!daVila || (playerPin && localStorage.getItem('repita_playerName')))) {
      supabaseService.getUser(playerName).then(user => {
        if (user) {
          if (user.pin && user.pin !== playerPin) {
            // Legacy sync removed: URL/Session PIN is now authoritative.
            // Check performed on mount ensures validity.
          }
          if (user.total_xp !== undefined) {
            const raw = localStorage.getItem('repita_local_scores') || '{}';
            try {
              const localScores = JSON.parse(raw);
              localScores[playerName] = user.total_xp;
              localStorage.setItem('repita_local_scores', JSON.stringify(localScores));
            } catch (e) { }
          }
        }
      });
    }
  }, [playerName]);

  // --- PITCH ENGINE ---
  const updatePitchLoop = useCallback(() => {
    if (isListeningRef.current) {
      const result = audioEngine.getPitch();
      if (result.pitch) {
        setUserPitch(result.pitch);
        pitchHistory.current.push(result.pitch);

        if (targetNoteRef.current) {
          const diff = Math.abs(result.pitch - targetNoteRef.current.frequency);
          const acc = Math.max(0, 100 - (diff * 1.5));
          setRealTimeAccuracy(acc);
        }
      }
      requestRef.current = requestAnimationFrame(updatePitchLoop);
    }
  }, []);

  useEffect(() => {
    if (gameState === 'LISTENING') {
      isListeningRef.current = true;
      requestRef.current = requestAnimationFrame(updatePitchLoop);
    } else {
      isListeningRef.current = false;
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      isListeningRef.current = false;
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, updatePitchLoop]);

  // --- ACTIONS ---
  const handleRegistrationComplete = (name: string, pin: string) => {
    setPlayerName(name);
    setPlayerPin(pin);
    localStorage.setItem('repita_playerName', name);
    localStorage.setItem('repita_playerPin', pin);
    setGameState('START');
    requestMicrophone(); // Check mic after registration
  };

  const requestMicrophone = async () => {
    // Check for Secure Context (Microphone requirement)
    if (!window.isSecureContext && !window.location.hostname.includes('localhost')) {
      alert("⚠️ ATENÇÃO: O microfone só funciona em conexões seguras (HTTPS). Para testar no celular, você precisará de uma URL HTTPS (ex: Vercel) ou usar o computador.");
      return;
    }

    try {
      await audioEngine.init();
      // Explicitly trigger the browser prompt
      const success = await audioEngine.startMic();

      if (success) {
        audioEngine.stopMic(); // Just checking permission
        setShowInstructions(false);
        localStorage.setItem('repita_tutorial_seen', 'true');
      } else {
        alert("Não conseguimos acessar o microfone. No celular, você deve clicar em 'Permitir' quando o navegador perguntar.");
      }
    } catch (e) {
      alert("Erro ao pedir permissão de microfone. Verifique as configurações do seu aparelho.");
    }
  };

  const startVoiceSelection = async () => {
    if (!playerName) {
      setGameState('REGISTRATION');
      return;
    }

    try {
      await audioEngine.init();
      const success = await audioEngine.startMic();

      if (success) {
        audioEngine.stopMic(); // Release for the selection screen
        setGameState('VOICE_SELECTION');
      } else {
        // Broad check for Secure Context + Permission blocking
        if (!window.isSecureContext && !window.location.hostname.includes('localhost')) {
          alert("⚠️ O microfone só funciona em conexões seguras (HTTPS). Acesse pelo link seguro para jogar.");
        } else {
          alert("⚠️ Microfone não autorizado. Clique no ícone de cadeado/ajustes ao lado da URL do site e permita o acesso ao Microfone.");
        }
      }
    } catch (err) {
      alert("Erro ao ativar microfone. Verifique se outro app está usando ele.");
    }
  };

  const selectVoice = (type: VoiceType) => {
    setVoiceType(type);
    voiceTypeRef.current = type;
    setSessionScore(0);
    setStreak(0);
    setHitsCount(0);
    setRoundsCount(0);
    startRound(type);
  };

  const startFromVila = async (type: VoiceType) => {
    if (micLoading) return;
    if (!window.isSecureContext && !window.location.hostname.includes('localhost')) {
      setMicError('O microfone precisa de conexão segura (HTTPS) para funcionar.');
      return;
    }
    setMicLoading(true);
    setMicError(null);
    try {
      await audioEngine.init();
      const liberado = await audioEngine.startMic();
      if (!liberado) {
        setMicError('Permita o uso do microfone no navegador para cantar.');
        setMicLoading(false);
        return;
      }
      audioEngine.stopMic();
      setMicLoading(false);
      selectVoice(type);
    } catch {
      setMicError('Não foi possível ativar o microfone. Verifique a permissão.');
      setMicLoading(false);
    }
  };

  const playTargetNotePhase = async (note: NoteInfo) => {
    clearRoundTimers();
    audioEngine.stopMic();

    setTargetNote(note);
    targetNoteRef.current = note;
    setFeedback(null);
    setUserPitch(null);
    setRealTimeAccuracy(0);
    setShowModal(false);
    pitchHistory.current = [];

    setGameState('PLAYING_TARGET');
    gameStateRef.current = 'PLAYING_TARGET';
    setIsPlayingPhase(true);
    setTimeLeft(5000);

    const playStart = Date.now();
    playProgressTimerRef.current = window.setInterval(() => {
      const remaining = Math.max(0, 5000 - (Date.now() - playStart));
      setTimeLeft(remaining);
      if (remaining <= 0 && playProgressTimerRef.current) {
        clearInterval(playProgressTimerRef.current);
        playProgressTimerRef.current = null;
      }
    }, 100);

    await audioEngine.playSample(note.fileUrl || '', 2.5);
    if (gameStateRef.current !== 'PLAYING_TARGET') return;

    secondSampleTimerRef.current = window.setTimeout(() => {
      if (gameStateRef.current === 'PLAYING_TARGET') {
        audioEngine.playSample(note.fileUrl || '', 2.5);
      }
    }, 2500);

    playTimerRef.current = window.setTimeout(async () => {
      if (gameStateRef.current !== 'PLAYING_TARGET') return;
      if (playProgressTimerRef.current) {
        clearInterval(playProgressTimerRef.current);
        playProgressTimerRef.current = null;
      }
      setIsPlayingPhase(false);
      await startListening();
    }, 5000);
  };

  const startRound = async (type: VoiceType | null = voiceTypeRef.current) => {
    const effectiveType = type || voiceTypeRef.current;
    if (!effectiveType) return;

    const filteredNotes = NOTES.filter(note => {
      if (effectiveType === 'MALE') return note.register === 'LOW' || note.register === 'MID';
      return note.register === 'MID' || note.register === 'HIGH';
    });
    let availableNotes = filteredNotes.filter(n => n.name !== lastNoteRef.current);
    if (availableNotes.length === 0) availableNotes = filteredNotes;
    const randomNote = availableNotes[Math.floor(Math.random() * availableNotes.length)];

    lastNoteRef.current = randomNote.name;
    await playTargetNotePhase(randomNote);
  };

  const replayCurrentNote = () => {
    if (!targetNoteRef.current) return;
    playTargetNotePhase(targetNoteRef.current);
  };

  const skipToListening = () => {
    if (gameStateRef.current !== 'PLAYING_TARGET') return;
    clearRoundTimers();
    setIsPlayingPhase(false);
    startListening();
  };

  const advanceNextRound = () => {
    clearRoundTimers();
    setShowModal(false);
    startRound();
  };

  const toggleVoiceInVila = () => {
    const nextType: VoiceType = voiceTypeRef.current === 'MALE' ? 'FEMALE' : 'MALE';
    setVoiceType(nextType);
    voiceTypeRef.current = nextType;
    clearRoundTimers();
    audioEngine.stopMic();
    startRound(nextType);
  };

  const startListening = async () => {
    if (gameStateRef.current === 'RANKING') return;

    clearRoundTimers();
    setGameState('LISTENING');
    gameStateRef.current = 'LISTENING';
    setTimeLeft(5000);
    const success = await audioEngine.startMic();
    if (!success) {
      setFeedback({ diff: 0, message: "ERRO MICROFONE", color: "text-red-500", score: 0 });
      feedbackTimerRef.current = window.setTimeout(() => evaluateRound(), 2500);
      return;
    }

    const startTime = Date.now();
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 5000 - elapsed);
      setTimeLeft(remaining);

      if (remaining <= 0) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        evaluateRound();
      }
    }, 50);
  };

  const evaluateRound = async () => {
    if (gameStateRef.current !== 'LISTENING') return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    audioEngine.stopMic();
    setGameState('ANALYZING');
    gameStateRef.current = 'ANALYZING';
    await new Promise(r => setTimeout(r, 800));

    if (gameStateRef.current !== 'ANALYZING') return;

    setRoundsCount(prev => prev + 1);

    if (pitchHistory.current.length > 15) {
      const sorted = [...pitchHistory.current].sort((a, b) => a - b);
      const medianPitch = sorted[Math.floor(sorted.length / 2)];

      if (targetNoteRef.current) {
        const diff = medianPitch - targetNoteRef.current.frequency;
        const absDiff = Math.abs(diff);
        let roundXP = 0;
        let result: FeedbackData;

        if (absDiff <= 15) {
          roundXP = 150;
          result = { diff, message: "PERFEIÇÃO TOTAL!", color: "text-[#39FF14]", score: 150 };
        } else if (absDiff <= 30) {
          roundXP = 100;
          result = { diff, message: "AFINADO!", color: "text-[#39FF14]", score: 100 };
        } else if (absDiff <= 55) {
          roundXP = 60;
          result = { diff, message: "MUITO BOM!", color: "text-[#FF6B00]", score: 60 };
        } else if (absDiff <= 85) {
          roundXP = 30;
          result = { diff, message: "BOM!", color: "text-orange-400", score: 30 };
        } else if (absDiff <= 110) {
          roundXP = 10;
          result = { diff, message: "QUASE LÁ", color: "text-zinc-500", score: 10 };
        } else {
          roundXP = 0;
          result = { diff, message: "FORA DE TOM", color: "text-red-500", score: 0 };
        }

        const accuracyPerc = Math.max(0, 100 - (absDiff * 0.8)).toFixed(0);
        result.message += ` (${accuracyPerc}%)`;

        setUserPitch(medianPitch);
        setFeedback(result);
        setSessionScore(prev => prev + roundXP);
        if (daVila) {
          if (roundXP > 0) {
            setStreak(prev => prev + 1);
            setHitsCount(prev => prev + 1);
          } else {
            setStreak(0);
          }
          window.dispatchEvent(new CustomEvent('accordland_reacao', { detail: roundXP > 0 ? 'acerto' : 'erro' }));
        }
        setScorePop(true);
        setTimeout(() => setScorePop(false), 600);

        if (playerName && roundXP > 0 && (!daVila || (playerPin && localStorage.getItem('repita_playerName')))) {
          supabaseService.updateScore(playerName, roundXP, playerPin || undefined).then(newTotal => {
            if (newTotal !== null) {
              const raw = localStorage.getItem('repita_local_scores') || '{}';
              try {
                const localScores = JSON.parse(raw);
                localScores[playerName] = newTotal;
                localStorage.setItem('repita_local_scores', JSON.stringify(localScores));
              } catch (e) { }
            }
          });
        }
      }
    } else {
      setFeedback({ diff: 0, message: "SILÊNCIO?", color: "text-zinc-500", score: 0 });
      if (daVila) {
        setStreak(0);
        window.dispatchEvent(new CustomEvent('accordland_reacao', { detail: 'erro' }));
      }
    }

    setShowModal(true);
    setGameState('FEEDBACK');
    gameStateRef.current = 'FEEDBACK';
    setRealTimeAccuracy(0);

    feedbackTimerRef.current = window.setTimeout(() => {
      if (gameStateRef.current === 'FEEDBACK') {
        setShowModal(false);
        startRound();
      }
    }, 4000);
  };

  const endSession = async () => {
    clearRoundTimers();
    audioEngine.stopMic();
    setGameState('RANKING');
    gameStateRef.current = 'RANKING';
    setShowRanking(true);
    if (daVila) onGameOver(sessionScore);
  };

  // --- RENDER HELPERS ---
  const currentDiffHz = (userPitch && targetNote) ? (userPitch - targetNote.frequency) : 0;
  const timerProgress = 1 - (timeLeft / 5000);
  const secondsLeft = Math.ceil(timeLeft / 1000);

  // --- RENDER ---
  if (isCheckingAuth) {
    return (
      <div className="min-h-full bg-[#050505] flex items-center justify-center p-4 text-[#FF6B00]" style={{ minHeight: 'var(--app-height)' }}>
        <div className="animate-spin w-8 h-8 boundary-t-2 border-current rounded-full border-t-transparent border-2"></div>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="min-h-full bg-[#050505] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden" style={{ minHeight: 'var(--app-height)' }}>
        <div className="absolute inset-0 bg-[#FF6B00] blur-[100px] opacity-10"></div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-24 h-24 mb-6 rounded-3xl bg-[#0A0A0A] border border-[#1A120D] flex items-center justify-center shadow-2xl">
            <i className="fas fa-lock text-4xl text-[#FF6B00]"></i>
          </div>

          <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase mb-2">Acesso Restrito</h1>
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-8 max-w-[200px] leading-relaxed">
            Este jogo é exclusivo para alunos da Acorde Gallery.
          </p>

          <a
            href="https://acordegallery.com"
            className="px-8 py-4 bg-[#FF6B00] text-[#121212] rounded-xl font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_10px_20px_rgba(255,107,0,0.2)]"
          >
            Acesse via Gallery
          </a>
        </div>
      </div>
    );
  }

  // --- RENDER MODO VILA (ACCORD LAND) ---
  if (daVila) {
    const hasPitch = userPitch !== null;
    const absDiffLive = Math.abs(currentDiffHz);
    const clampedDiff = Math.max(-50, Math.min(50, currentDiffHz));
    const markerPct = 50 + (clampedDiff / 50) * 44;

    const liveTuneStatus = !hasPitch
      ? { label: 'Cante firme no microfone!', color: 'text-purple-200', dot: 'bg-purple-300' }
      : absDiffLive <= 15
        ? { label: 'Na mosca! Segure a nota!', color: 'text-[#39FF14]', dot: 'bg-[#39FF14]' }
        : currentDiffHz < -15
          ? { label: 'Suba um pouco o tom', color: 'text-amber-300', dot: 'bg-amber-400' }
          : { label: 'Desça um pouco o tom', color: 'text-rose-300', dot: 'bg-rose-400' };

    const feedbackTitle = feedback ? feedback.message.split(' (')[0] : '';
    const feedbackPercMatch = feedback ? feedback.message.match(/\(([^)]+)\)/) : null;
    const feedbackPerc = feedbackPercMatch ? feedbackPercMatch[1] : null;
    const feedbackAcertou = Boolean(feedback && feedback.score > 0);
    const podeConfirmar = hasPitch || pitchHistory.current.length > 15;

    return (
      <div
        className="h-[100dvh] w-full overflow-hidden flex flex-col select-none text-white bg-gradient-to-br from-[#140726] via-[#240d3d] to-[#341142]"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          paddingBottom: 'env(safe-area-inset-bottom)',
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        {/* Topo fino (max 40px) */}
        <header className="h-10 max-h-[40px] shrink-0 px-3 flex items-center justify-between gap-2 bg-black/35 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs sm:text-sm font-black tracking-tight text-amber-300 truncate">
              Palco VoiceRush
            </span>
            {voiceType && gameState !== 'VOICE_SELECTION' && gameState !== 'RANKING' && (
              <button
                type="button"
                onClick={toggleVoiceInVila}
                className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold text-purple-100 whitespace-nowrap active:scale-95 transition-transform"
                title="Trocar registro vocal"
              >
                {voiceType === 'MALE' ? 'Grave ⇄' : 'Aguda ⇄'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className={`px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/30 text-xs font-black text-amber-300 transition-transform ${scorePop ? 'scale-110' : ''}`}>
              {sessionScore} XP
            </div>
            {streak >= 2 && (
              <div className="px-2 py-0.5 rounded-full bg-orange-500/25 border border-orange-400/40 text-xs font-black text-orange-200">
                {streak}x
              </div>
            )}
            {(gameState === 'PLAYING_TARGET' || gameState === 'LISTENING') && (
              <div className={`px-2 py-0.5 rounded-full border text-xs font-black tabular-nums ${
                gameState === 'LISTENING' && secondsLeft <= 2
                  ? 'bg-rose-500/30 border-rose-400/50 text-rose-200 animate-pulse'
                  : 'bg-white/10 border-white/15 text-white'
              }`}>
                {secondsLeft}s
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (gameState === 'VOICE_SELECTION' || gameState === 'RANKING') {
                clearRoundTimers();
                audioEngine.stopMic();
                onClose();
              } else {
                endSession();
              }
            }}
            className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-extrabold text-white/90 active:scale-95 transition-transform shrink-0"
          >
            {gameState === 'VOICE_SELECTION' || gameState === 'RANKING' ? 'Sair' : 'Finalizar'}
          </button>
        </header>

        {/* Corpo horizontal em 2 colunas sem rolagem */}
        <main className="flex-1 min-h-0 flex flex-row gap-2.5 p-2.5 overflow-hidden">
          {/* Coluna Esquerda (~48%): ArenaVila no palco + status da nota */}
          <section className="w-[48%] shrink-0 min-h-0 flex flex-col gap-2">
            <div className="flex-1 min-h-0 relative rounded-2xl bg-[#18092b] border border-white/15 p-1.5 flex items-center justify-center overflow-hidden shadow-lg">
              <ArenaVila cenario="palco" className="w-full max-h-full" />

              {gameState === 'LISTENING' && (
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-rose-600/90 text-[10px] font-black tracking-wider uppercase flex items-center gap-1 shadow">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  No ar
                </span>
              )}
              {gameState === 'PLAYING_TARGET' && (
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-sky-500/85 text-[10px] font-black tracking-wider uppercase shadow">
                  Ouça a nota
                </span>
              )}
              {gameState === 'FEEDBACK' && feedback && (
                <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase shadow ${
                  feedbackAcertou ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'
                }`}>
                  {feedbackAcertou ? 'Acertou!' : 'Desafinou'}
                </span>
              )}
            </div>

            <div className="shrink-0 rounded-2xl bg-white/[0.08] border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
              {gameState === 'VOICE_SELECTION' ? (
                <p className="text-xs font-semibold text-purple-100 leading-snug">
                  Cante afinado no palco para derrotar o Desafinado!
                </p>
              ) : gameState === 'RANKING' || showRanking ? (
                <p className="text-xs font-semibold text-purple-100 leading-snug">
                  Show concluído: {hitsCount} acertos em {roundsCount} notas.
                </p>
              ) : targetNote ? (
                <>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-purple-200/75 leading-none mb-0.5">
                      Nota alvo
                    </p>
                    <p className="text-lg font-black text-amber-300 leading-tight truncate">
                      {targetNote.name}
                      <span className="text-xs font-bold text-purple-200/80 ml-1.5">
                        {Math.round(targetNote.frequency)} Hz
                      </span>
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center gap-1.5">
                    {(gameState === 'PLAYING_TARGET' || gameState === 'LISTENING') && (
                      <div className="flex items-end gap-0.5 h-5" aria-hidden="true">
                        <span className={`w-1 rounded-full ${gameState === 'LISTENING' ? 'bg-[#39FF14]' : 'bg-sky-400'} h-2.5 animate-pulse`} />
                        <span className={`w-1 rounded-full ${gameState === 'LISTENING' ? 'bg-[#39FF14]' : 'bg-sky-400'} h-5 animate-pulse`} />
                        <span className={`w-1 rounded-full ${gameState === 'LISTENING' ? 'bg-[#39FF14]' : 'bg-sky-400'} h-3.5 animate-pulse`} />
                      </div>
                    )}
                    <span className={`px-2 py-1 rounded-xl text-[11px] font-black ${
                      gameState === 'LISTENING'
                        ? 'bg-emerald-400/20 text-emerald-300'
                        : gameState === 'PLAYING_TARGET'
                          ? 'bg-sky-400/20 text-sky-200'
                          : gameState === 'FEEDBACK' && feedbackAcertou
                            ? 'bg-amber-400/20 text-amber-300'
                            : 'bg-white/10 text-purple-100'
                    }`}>
                      {gameState === 'PLAYING_TARGET' && 'Ouça'}
                      {gameState === 'LISTENING' && 'Cante!'}
                      {gameState === 'ANALYZING' && 'Vendo...'}
                      {gameState === 'FEEDBACK' && feedback && (feedbackAcertou ? `+${feedback.score} XP` : 'Tente +1')}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
          </section>

          {/* Coluna Direita (~52%): Desafio + botões grandes (min 56px) */}
          <section className="flex-1 min-w-0 min-h-0 flex flex-col gap-2">
            {gameState === 'VOICE_SELECTION' && (
              <div className="flex-1 min-h-0 rounded-2xl bg-white/[0.07] border border-white/15 p-3 flex flex-col justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-white leading-tight">
                    Escolha sua voz para começar
                  </h2>
                  <p className="text-xs text-purple-200/80 mt-0.5">
                    Toque para liberar o microfone e já subir no palco.
                  </p>
                </div>

                {micError && (
                  <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-2.5 py-1.5 text-xs font-semibold text-rose-100">
                    {micError}
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={micLoading}
                    onClick={() => startFromVila('MALE')}
                    className="w-full min-h-[56px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 text-slate-950 font-black flex items-center justify-between active:scale-95 transition-transform shadow-lg disabled:opacity-60"
                  >
                    <div className="text-left">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider opacity-75 leading-none">
                        Registro grave
                      </div>
                      <div className="text-base sm:text-lg leading-tight">
                        {micLoading ? 'Ativando microfone...' : 'Voz Grave'}
                      </div>
                    </div>
                    <span className="text-lg font-black">▶</span>
                  </button>

                  <button
                    type="button"
                    disabled={micLoading}
                    onClick={() => startFromVila('FEMALE')}
                    className="w-full min-h-[56px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white font-black flex items-center justify-between active:scale-95 transition-transform shadow-lg disabled:opacity-60"
                  >
                    <div className="text-left">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-white/80 leading-none">
                        Registro agudo
                      </div>
                      <div className="text-base sm:text-lg leading-tight">
                        {micLoading ? 'Ativando microfone...' : 'Voz Aguda'}
                      </div>
                    </div>
                    <span className="text-lg font-black">▶</span>
                  </button>
                </div>
              </div>
            )}

            {gameState === 'PLAYING_TARGET' && (
              <>
                <div className="flex-1 min-h-0 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/15 to-fuchsia-500/15 border border-white/15 p-3 flex flex-col items-center justify-center text-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-400/20 text-sky-200 text-[11px] font-black uppercase tracking-wider">
                    Ouça a nota
                  </span>
                  <div className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-none">
                    {targetNote?.name}
                  </div>
                  <p className="text-xs font-semibold text-purple-200/80">
                    Memorize o tom ({targetNote ? Math.round(targetNote.frequency) : 0} Hz) para repetir
                  </p>
                  <div className="w-full max-w-[240px] h-2 bg-black/40 rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 to-amber-400 rounded-full transition-all duration-100 ease-linear"
                      style={{ width: `${Math.min(100, Math.max(0, timerProgress * 100))}%` }}
                    />
                  </div>
                </div>

                <div className="shrink-0 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={replayCurrentNote}
                    className="min-h-[56px] px-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-extrabold text-sm active:scale-95 transition-transform"
                  >
                    Ouvir de novo
                  </button>
                  <button
                    type="button"
                    onClick={skipToListening}
                    className="min-h-[56px] px-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 text-slate-950 font-black text-sm active:scale-95 transition-transform shadow-lg"
                  >
                    Cantar agora →
                  </button>
                </div>
              </>
            )}

            {gameState === 'LISTENING' && (
              <>
                <div className="flex-1 min-h-0 rounded-2xl bg-white/[0.08] border border-white/15 p-3 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-purple-200/75">
                        Microfone ligado
                      </p>
                      <p className={`text-sm sm:text-base font-black leading-tight truncate ${liveTuneStatus.color}`}>
                        {liveTuneStatus.label}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xl sm:text-2xl font-black tabular-nums leading-none text-white">
                        {hasPitch && userPitch ? Math.round(userPitch) : '---'}
                      </p>
                      <p className="text-[10px] font-bold text-purple-200/70 uppercase">Hz</p>
                    </div>
                  </div>

                  {/* Afinador horizontal leve */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-purple-200/70 px-0.5">
                      <span>♭ Grave</span>
                      <span className="text-[#39FF14]">Afinado</span>
                      <span>Agudo ♯</span>
                    </div>
                    <div className="relative h-7 rounded-full bg-black/50 border border-white/15 overflow-hidden">
                      <div className="absolute inset-y-0 left-[37%] right-[37%] bg-emerald-400/20 border-x border-emerald-400/40" />
                      <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-[#39FF14]" />
                      <div
                        className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-white shadow transition-all duration-75 ${liveTuneStatus.dot}`}
                        style={{ left: `${hasPitch ? markerPct : 50}%` }}
                      />
                    </div>
                  </div>

                  {/* Afinação % + barra de tempo */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-purple-100">Afinação: {realTimeAccuracy.toFixed(0)}%</span>
                      <span className="text-amber-300 tabular-nums">{secondsLeft}s</span>
                    </div>
                    <div className="h-2 bg-black/45 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-[#39FF14] rounded-full transition-all duration-150"
                        style={{ width: `${Math.min(100, Math.max(0, realTimeAccuracy))}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="shrink-0 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={replayCurrentNote}
                    className="min-h-[56px] px-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-extrabold text-sm active:scale-95 transition-transform"
                  >
                    Ouvir de novo
                  </button>
                  <button
                    type="button"
                    onClick={evaluateRound}
                    className={`min-h-[56px] px-3 rounded-2xl font-black text-sm active:scale-95 transition-transform ${
                      podeConfirmar
                        ? 'bg-gradient-to-r from-emerald-400 to-[#39FF14] text-slate-950 shadow-lg'
                        : 'bg-white/10 border border-white/15 text-purple-200'
                    }`}
                  >
                    {podeConfirmar ? 'Confirmar ✓' : 'Cante firme...'}
                  </button>
                </div>
              </>
            )}

            {gameState === 'ANALYZING' && (
              <div className="flex-1 min-h-0 rounded-2xl bg-white/[0.08] border border-white/15 p-4 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-base font-black text-white">Analisando sua voz...</p>
                <p className="text-xs text-purple-200/80">Conferindo afinação no palco</p>
              </div>
            )}

            {gameState === 'FEEDBACK' && feedback && (
              <>
                <div className={`flex-1 min-h-0 rounded-2xl p-3 flex flex-col items-center justify-center text-center gap-1.5 border ${
                  feedbackAcertou
                    ? 'bg-gradient-to-br from-emerald-500/20 to-amber-500/15 border-emerald-400/40'
                    : 'bg-gradient-to-br from-rose-500/20 to-orange-500/15 border-rose-400/40'
                }`}>
                  <p className={`text-2xl sm:text-3xl font-black italic tracking-tight leading-none ${
                    feedbackAcertou ? 'text-[#39FF14]' : 'text-rose-300'
                  }`}>
                    {feedbackTitle}
                  </p>
                  {feedbackPerc && (
                    <span className="px-2.5 py-0.5 rounded-full bg-black/30 text-xs font-extrabold text-white">
                      Precisão: {feedbackPerc}
                    </span>
                  )}
                  <p className="text-3xl font-black text-amber-300 leading-none mt-1">
                    +{feedback.score} XP
                  </p>
                  <p className="text-xs text-purple-100/85 leading-snug max-w-[260px]">
                    {feedbackAcertou
                      ? 'Golpe certeiro no Desafinado!'
                      : feedbackTitle.startsWith('SILÊNCIO')
                        ? 'Chegue mais perto do microfone e cante firme.'
                        : feedback.diff < 0
                          ? 'Ficou um pouco grave — tente subir o tom.'
                          : 'Ficou um pouco agudo — tente descer o tom.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={advanceNextRound}
                  className="shrink-0 w-full min-h-[56px] px-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 text-slate-950 font-black text-base active:scale-95 transition-transform shadow-lg"
                >
                  Próxima Nota →
                </button>
              </>
            )}

            {(gameState === 'RANKING' || showRanking) && (
              <>
                <div className="flex-1 min-h-0 rounded-2xl bg-white/[0.08] border border-white/15 p-3 flex flex-col items-center justify-center text-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-black uppercase tracking-wider">
                    Fim da apresentação
                  </span>
                  <p className="text-4xl font-black text-amber-300 leading-none">
                    {sessionScore} XP
                  </p>
                  <p className="text-xs font-semibold text-purple-100/85">
                    {hitsCount} de {roundsCount} notas afinadas no palco
                  </p>
                </div>

                <div className="shrink-0 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRanking(false);
                      if (voiceTypeRef.current) {
                        selectVoice(voiceTypeRef.current);
                      } else {
                        setGameState('VOICE_SELECTION');
                        gameStateRef.current = 'VOICE_SELECTION';
                      }
                    }}
                    className="min-h-[56px] px-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 text-slate-950 font-black text-sm active:scale-95 transition-transform shadow-lg"
                  >
                    Cantar de novo
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[56px] px-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-extrabold text-sm active:scale-95 transition-transform"
                  >
                    Voltar à Vila
                  </button>
                </div>
              </>
            )}
          </section>
        </main>
      </div>
    );
  }

  if (gameState === 'REGISTRATION') return <UserRegistration onComplete={handleRegistrationComplete} />;

  if (gameState === 'RANKING' || showRanking) {
    return <Ranking
      onBack={() => { setShowRanking(false); setGameState('START'); }}
      currentPlayerName={playerName || ''}
      currentSessionScore={sessionScore}
    />;
  }

  if (gameState === 'START') {
    return (
      <div className="min-h-full bg-[#050505] flex flex-col items-center justify-center p-4 relative" style={{ minHeight: 'var(--app-height)' }}>
        <button onClick={() => setShowRanking(true)} className="absolute top-6 right-6 text-zinc-600 hover:text-[#FF6B00] active:scale-90 z-20">
          <i className="fas fa-trophy text-2xl"></i>
        </button>

        <div className="bg-[#0A0A0A] p-6 py-10 rounded-[3rem] shadow-2xl border border-[#1A120D] max-w-sm w-full text-center relative overflow-hidden my-auto">

          {/* Logo - Shrunk for mobile */}
          <div className="mx-auto mb-6 w-32 h-32 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-[#FF6B00] blur-3xl opacity-20"></div>
            <img src={logoImg} alt="Logo" className="w-full h-full object-contain relative z-10 drop-shadow-2xl" />
          </div>

          <h1 className="text-3xl font-black text-white mb-1 tracking-tighter uppercase italic">VoiceRush</h1>
          <p className="text-zinc-600 mb-8 text-[8px] font-black uppercase tracking-[0.4em]">Treino Auditivo Pro</p>

          <button
            onPointerDown={startVoiceSelection}
            className="w-full py-5 bg-[#FF6B00] text-[#121212] rounded-2xl font-black text-base active:scale-95 shadow-orange-500/20 shadow-lg uppercase italic mb-6 leading-none"
          >
            {playerName ? `JOGAR COMO ${playerName.split(' ')[0]}` : 'COMEÇAR AGORA'}
          </button>

          {playerName && (
            <div className="mb-6 flex flex-col items-center justify-center space-y-1.5">
              <span className="text-zinc-600 text-[8px] uppercase font-black tracking-widest">Seu PIN de Acesso</span>
              {playerPin ? (
                <div className="bg-[#0F0F0F] border border-zinc-900 px-4 py-2.5 rounded-xl shadow-inner relative overflow-hidden group w-full">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
                  <span className="text-[#FF6B00] font-mono text-2xl tracking-[0.4em] font-black">{playerPin}</span>
                </div>
              ) : (
                <div className="bg-[#0F0F0F] border border-zinc-900 px-4 py-2.5 rounded-xl shadow-inner animate-pulse w-full">
                  <span className="text-zinc-800 font-mono text-[10px] tracking-widest uppercase">Puxando PIN...</span>
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => setShowRanking(true)}
            className="w-full py-4 bg-[#141414] text-zinc-500 rounded-xl font-bold text-[10px] uppercase tracking-widest border border-zinc-900 transition-colors"
          >
            <i className="fas fa-trophy mr-2 text-[9px]"></i> Ranking Global
          </button>

          {/* Secure Context Warning (Mobile Help) */}
          {!window.isSecureContext && !window.location.hostname.includes('localhost') && (
            <div className="mt-6 p-3 bg-red-950/20 border border-red-900/40 rounded-xl">
              <p className="text-red-500 text-[8px] font-black uppercase tracking-wider leading-relaxed">
                ⚠️ Microfone bloqueado (Site não é HTTPS).<br />Use no PC ou acesse via link seguro.
              </p>
            </div>
          )}

          {playerName && (
            <button
              onClick={() => {
                if (sessionScore > 0) onGameOver(sessionScore);
                onClose();
              }}
              className="mt-6 text-zinc-800 hover:text-[#FF6B00] text-[10px] uppercase tracking-widest font-black transition-colors"
            >
              ← Sair do Jogo
            </button>
          )}
        </div>
      </div>
    );
  }

  if (gameState === 'VOICE_SELECTION') {
    return (
      <div className="h-full bg-[#050505] flex flex-col items-center justify-center p-8 text-center" style={{ height: 'var(--app-height)' }}>
        <h2 className="text-2xl font-black text-[#FF6B00] mb-12 uppercase italic tracking-[0.3em]">Tipo de Voz</h2>
        <div className="grid grid-cols-1 gap-4 w-full max-w-sm">
          <button onPointerDown={() => selectVoice('MALE')} className="p-6 bg-[#0A0A0A] border-2 border-[#1A120D] active:border-[#FF6B00] rounded-[2.5rem] flex items-center justify-between shadow-xl active:scale-95">
            <div className="text-left">
              <p className="text-[#FF6B00] text-[9px] font-black uppercase tracking-widest mb-1">Grave</p>
              <p className="text-white text-xl font-black uppercase italic">Masculino</p>
            </div>
            <i className="fas fa-mars text-2xl text-zinc-800"></i>
          </button>
          <button onPointerDown={() => selectVoice('FEMALE')} className="p-6 bg-[#0A0A0A] border-2 border-[#1A120D] active:border-[#FF6B00] rounded-[2.5rem] flex items-center justify-between shadow-xl active:scale-95">
            <div className="text-left">
              <p className="text-[#FF6B00] text-[9px] font-black uppercase tracking-widest mb-1">Agudo</p>
              <p className="text-white text-xl font-black uppercase italic">Feminino</p>
            </div>
            <i className="fas fa-venus text-2xl text-zinc-800"></i>
          </button>
        </div>
        <button onClick={() => setGameState('START')} className="mt-12 text-zinc-600 font-bold uppercase text-[10px] tracking-widest">Voltar</button>
      </div>
    );
  }

  return (
    <div className={`h-full bg-[#050505] flex flex-col items-center overflow-hidden p-6 relative select-none ${daVila ? 'vila-voice' : ''}`} style={{ height: 'var(--app-height)' }}>
      {/* HUD */}
      <div className="w-full max-w-sm flex justify-between items-center mb-6 z-20">
        <div className="flex flex-col">
          <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest">Sessão</p>
          <p className={`text-[#FF6B00] text-3xl font-black tracking-tighter italic transition-all ${scorePop ? 'scale-110 shadow-orange-500' : ''}`}>
            {sessionScore} XP
          </p>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center relative">
            <span className={`text-base font-black italic ${secondsLeft <= 2 ? 'text-red-500 animate-pulse' : 'text-zinc-500'}`}>
              {secondsLeft}s
            </span>
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle cx="20" cy="20" r="19" fill="none" stroke="#FF6B00" strokeWidth="2" strokeDasharray="120" strokeDashoffset={120 * (1 - timerProgress)} />
            </svg>
          </div>
        </div>
        <button 
          onPointerDown={() => {
            if (!daVila && sessionScore > 0) onGameOver(sessionScore);
            endSession();
          }} 
          className="bg-[#121212]/50 border border-zinc-900 px-4 py-2 rounded-xl text-zinc-500 font-black text-[9px] uppercase tracking-widest"
        >
          Finalizar
        </button>
      </div>

      {/* Main Game Area */}
      <div className="flex-1 w-full max-w-sm flex flex-col items-center justify-center space-y-8 z-10">
        {isPlayingPhase ? (
          <div className="flex flex-col items-center animate-in fade-in zoom-in-95 duration-500">
            <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.4em] mb-4">Ouça a nota</p>
            {targetNote && (
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-[#FF6B00] blur-3xl opacity-20"></div>
                <div className="relative bg-[#0A0A0A] border border-white/5 px-10 py-5 rounded-[2.5rem] shadow-2xl">
                  <p className="text-[#FF6B00] text-6xl font-black italic tracking-tighter uppercase tabular-nums">
                    {targetNote.name}
                  </p>
                </div>
              </div>
            )}
            <div className="w-24 h-24 bg-[#FF6B00]/5 rounded-full flex items-center justify-center border border-[#FF6B00]/20 mb-6 animate-pulse">
              <i className="fas fa-volume-up text-2xl text-[#FF6B00]"></i>
            </div>
            <div className="h-1 w-32 bg-zinc-900 rounded-full overflow-hidden">
              <div className="h-full bg-[#FF6B00] transition-all duration-100 ease-linear" style={{ width: `${(timerProgress * 100)}%` }}></div>
            </div>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center">
            <div className="relative mb-4 scale-90">
              <PitchDial
                diff={currentDiffHz}
                isActive={gameState === 'LISTENING'}
                currentFreq={userPitch}
                timerProgress={timerProgress}
              />
              {targetNote && gameState === 'LISTENING' && (
                <div className="absolute -top-2 -right-2 z-30 animate-in zoom-in-50 duration-300">
                  <div className="bg-gradient-to-br from-[#FF6B00] to-[#FF8C33] p-0.5 rounded-[1.2rem] shadow-xl">
                    <div className="bg-[#0A0A0A] px-4 py-2 rounded-[1.1rem] border border-white/10 flex flex-col items-center justify-center">
                      <span className="text-[18px] font-black text-white italic tracking-tighter leading-none">{targetNote.name}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="w-full px-4 text-center min-h-[80px]">
              {gameState === 'LISTENING' && (
                <div className="space-y-4">
                  <p className="text-[#FF6B00] font-black uppercase italic tracking-[0.3em] text-[11px] animate-pulse">Cante Agora!</p>
                  <div className="w-full h-2.5 bg-zinc-900 rounded-full border border-zinc-800 p-0.5 overflow-hidden shadow-inner relative">
                    <div
                      className="h-full bg-gradient-to-r from-[#FF6B00] to-[#39FF14] rounded-full transition-all duration-300"
                      style={{ width: `${realTimeAccuracy}%` }}
                    />
                    <div className="absolute top-0 left-1/2 w-[1px] h-full bg-white/10"></div>
                  </div>
                  <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Afinação: {realTimeAccuracy.toFixed(0)}%</p>
                </div>
              )}
              {gameState === 'ANALYZING' && (
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-4 h-4 border-2 border-[#FF6B00] border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-white/60 font-black uppercase italic tracking-[0.2em] text-[10px]">Analisando...</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quote Footer */}
      <div className="mt-auto w-full max-w-sm text-center pb-4 opacity-20">
        <p className="text-[8px] text-zinc-500 font-black tracking-[0.4em] uppercase max-w-[200px] mx-auto leading-relaxed">
          Prática leva à perfeição
        </p>
      </div>

      {/* Round Result Modal */}
      {showModal && feedback && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-[#050505]/95 backdrop-blur-md animate-in fade-in duration-300">
          <div className="w-full max-w-[300px] bg-[#0A0A0A] border-2 border-[#1A120D] rounded-[3rem] p-8 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#FF6B00] to-transparent"></div>

            <p className={`text-3xl font-black italic tracking-tighter mb-4 ${feedback.color}`}>
              {feedback.message.split(' (')[0]}
            </p>

            <div className="bg-[#0F0F0F] rounded-[2rem] py-6 mb-6 border border-zinc-900/50 shadow-inner">
              <p className="text-zinc-600 text-[9px] uppercase font-black tracking-widest mb-1">Score</p>
              <p className={`text-5xl font-black tracking-tighter italic ${feedback.score > 0 ? 'text-white' : 'text-zinc-800'}`}>
                +{feedback.score}<span className="text-[#FF6B00] text-xl ml-1">XP</span>
              </p>
            </div>

            <p className="text-zinc-700 text-[8px] uppercase font-black tracking-[0.3em] animate-pulse">Próximo round...</p>
          </div>
        </div>
      )}

      {/* Instruction Modal Overlay */}
      {showInstructions && (
        <div className="absolute inset-0 z-[100] bg-[#050505] flex items-center justify-center p-6 animate-in fade-in duration-500">
          <div className="w-full max-w-sm bg-[#0A0A0A] border-2 border-[#1A120D] rounded-[3rem] p-8 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#FF6B00] via-[#FF8C33] to-[#FF6B00]"></div>

            <div className="w-16 h-16 bg-[#FF6B00]/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-[#FF6B00]/30">
              <i className="fas fa-microphone-alt text-2xl text-[#FF6B00]"></i>
            </div>

            <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-1">Treino Auditivo</h2>
            <p className="text-zinc-600 text-[9px] font-black uppercase tracking-[0.2em] mb-8">Permita o uso do microfone</p>

            <div className="space-y-4 text-left mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 rounded-full bg-[#111] border border-zinc-800 flex items-center justify-center shrink-0">
                  <span className="text-[9px] font-black text-[#FF6B00]">1</span>
                </div>
                <p className="text-zinc-300 text-xs font-bold font-black tabular-nums">OUÇA A NOTA</p>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 rounded-full bg-[#111] border border-zinc-800 flex items-center justify-center shrink-0">
                  <span className="text-[9px] font-black text-[#FF6B00]">2</span>
                </div>
                <p className="text-zinc-300 text-xs font-bold font-black tabular-nums">CANTE COM CLAREZA</p>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 rounded-full bg-[#111] border border-zinc-800 flex items-center justify-center shrink-0">
                  <span className="text-[9px] font-black text-[#FF6B00]">3</span>
                </div>
                <p className="text-zinc-300 text-xs font-bold font-black tabular-nums">GANHE XP NO RANKING</p>
              </div>
            </div>

            <button
              onClick={requestMicrophone}
              className="w-full py-4 bg-[#FF6B00] text-[#121212] rounded-xl font-black text-base uppercase italic tracking-wider active:scale-95 shadow-[0_10px_20px_rgba(255,107,0,0.2)]"
            >
              Autorizar e Começar
            </button>
          </div>
        </div>
      )}

      {/* App Structure Global Styles */}
      <style>{`
        .mobile-container {
          width: 100%;
          max-width: 480px;
          margin: 0 auto;
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  );
};


