import React, { useState, useEffect, useCallback, useRef } from 'react';
import ArenaVila from './ArenaVila';

interface TriadeNinjaProps {
  onClose: () => void;
  onGameOver: (score: number) => void;
  playRetroSound: (frequency: number, type: OscillatorType, duration: number) => void;
  daVila?: boolean;
}

// Tríades Básicas para o jogo
const TRIADES = [
  { notes: 'C - E - G', answer: 'Dó Maior', type: 'maior' },
  { notes: 'C - Eb - G', answer: 'Dó Menor', type: 'menor' },
  { notes: 'D - F# - A', answer: 'Ré Maior', type: 'maior' },
  { notes: 'D - F - A', answer: 'Ré Menor', type: 'menor' },
  { notes: 'E - G# - B', answer: 'Mi Maior', type: 'maior' },
  { notes: 'E - G - B', answer: 'Mi Menor', type: 'menor' },
  { notes: 'F - A - C', answer: 'Fá Maior', type: 'maior' },
  { notes: 'F - Ab - C', answer: 'Fá Menor', type: 'menor' },
  { notes: 'G - B - D', answer: 'Sol Maior', type: 'maior' },
  { notes: 'G - Bb - D', answer: 'Sol Menor', type: 'menor' },
  { notes: 'A - C# - E', answer: 'Lá Maior', type: 'maior' },
  { notes: 'A - C - E', answer: 'Lá Menor', type: 'menor' },
  { notes: 'B - D# - F#', answer: 'Si Maior', type: 'maior' },
  { notes: 'B - D - F#', answer: 'Si Menor', type: 'menor' },
  // Algumas diminutas e aumentadas para desafio
  { notes: 'B - D - F', answer: 'Si Diminuta', type: 'diminuta' },
  { notes: 'C - E - G#', answer: 'Dó Aumentada', type: 'aumentada' },
];

export const TriadeNinja: React.FC<TriadeNinjaProps> = ({ onClose, onGameOver, playRetroSound, daVila = false }) => {
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>(daVila ? 'playing' : 'start');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [currentTriad, setCurrentTriad] = useState(TRIADES[0]);
  const [options, setOptions] = useState<string[]>([]);
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [combo, setCombo] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [lastPoints, setLastPoints] = useState(0);
  const [cuts, setCuts] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [arenaKey, setArenaKey] = useState(0);
  const roundTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearRoundTimer = useCallback(() => {
    if (roundTimerRef.current) {
      clearTimeout(roundTimerRef.current);
      roundTimerRef.current = null;
    }
  }, []);

  const generateRound = useCallback(() => {
    const target = TRIADES[Math.floor(Math.random() * TRIADES.length)];
    setCurrentTriad(target);
    
    // Generates 3 other wrong answers
    const wrongs = TRIADES.filter(t => t.answer !== target.answer).sort(() => 0.5 - Math.random()).slice(0, 3);
    const roundOptions = [target.answer, ...wrongs.map(w => w.answer)].sort(() => 0.5 - Math.random());
    
    setOptions(roundOptions);
    setSelectedOption(null);
    setFeedbackState('idle');
  }, []);

  useEffect(() => { if (daVila) generateRound(); }, [daVila, generateRound]);
  useEffect(() => () => clearRoundTimer(), [clearRoundTimer]);

  const startGame = () => {
    clearRoundTimer();
    setGameState('playing');
    setScore(0);
    setLives(3);
    setCombo(0);
    setCuts(0);
    setMaxCombo(0);
    setLastPoints(0);
    setArenaKey(k => k + 1);
    generateRound();
    playRetroSound(440, 'square', 0.1);
    setTimeout(() => playRetroSound(660, 'square', 0.1), 100);
    setTimeout(() => playRetroSound(880, 'square', 0.2), 200);
  };

  const handleGameOver = (finalScore: number) => {
    setGameState('gameover');
    playRetroSound(200, 'sawtooth', 0.3);
    setTimeout(() => playRetroSound(150, 'sawtooth', 0.3), 300);
    setTimeout(() => playRetroSound(100, 'sawtooth', 0.6), 600);
    onGameOver(finalScore);
  };

  const handleExit = () => {
    clearRoundTimer();
    if (gameState !== 'gameover' && score > 0) {
      onGameOver(score);
    }
    onClose();
  };

  const handleGuess = (guess: string) => {
    if (feedbackState !== 'idle' || gameState !== 'playing') return;
    setSelectedOption(guess);

    if (guess === currentTriad.answer) {
      setFeedbackState('correct');
      if (daVila) window.dispatchEvent(new CustomEvent('accordland_reacao', { detail: 'acerto' }));
      const newCombo = combo + 1;
      setCombo(newCombo);
      setMaxCombo(m => Math.max(m, newCombo));
      setCuts(c => c + 1);
      const points = 10 + (Math.min(newCombo, 5) * 2); // Combo multiplier matches Chord Rush
      setLastPoints(points);
      setScore(s => s + points); 
      
      playRetroSound(880, 'sine', 0.1);
      setTimeout(() => playRetroSound(1320, 'sine', 0.1), 100);
      
      clearRoundTimer();
      roundTimerRef.current = setTimeout(() => {
        generateRound();
      }, 500);
    } else {
      setFeedbackState('wrong');
      if (daVila) window.dispatchEvent(new CustomEvent('accordland_reacao', { detail: 'erro' }));
      setCombo(0);
      const newLives = lives - 1;
      setLives(newLives);
      
      playRetroSound(150, 'square', 0.3);
      
      clearRoundTimer();
      if (newLives <= 0) {
        roundTimerRef.current = setTimeout(() => handleGameOver(score), 500);
      } else {
        roundTimerRef.current = setTimeout(() => {
          generateRound();
        }, 800);
      }
    }
  };

  if (daVila) {
    const noteList = currentTriad.notes.split(' - ');
    const comboLevel = Math.min(combo, 5);

    return (
      <div
        className="w-full h-[100dvh] overflow-hidden bg-gradient-to-br from-[#1b0d14] via-[#26121b] to-[#110a16] text-white font-sans flex flex-col gap-2 select-none"
        style={{
          paddingTop: 'max(0.375rem, env(safe-area-inset-top))',
          paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))',
          paddingLeft: 'max(0.625rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.625rem, env(safe-area-inset-right))',
        }}
      >
        <style>{`
          @keyframes triadeNinjaSlash {
            0% { transform: translate(-60%, 55%) rotate(-28deg) scaleX(0.25); opacity: 0; }
            30% { opacity: 1; }
            100% { transform: translate(60%, -55%) rotate(-28deg) scaleX(1.3); opacity: 0; }
          }
          @keyframes triadeNinjaShake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
          }
          .triade-slash-line {
            position: absolute;
            top: 50%;
            left: 0;
            right: 0;
            height: 4px;
            background: linear-gradient(90deg, transparent, #fef08a, #ffffff, #f59e0b, transparent);
            box-shadow: 0 0 14px #fde047;
            animation: triadeNinjaSlash 0.36s ease-out forwards;
          }
          .triade-shake {
            animation: triadeNinjaShake 0.28s ease-in-out;
          }
        `}</style>

        {/* Topo fino (máx. 40px) */}
        <header className="h-9 max-h-[40px] shrink-0 flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={handleExit}
              className="h-8 px-3 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 border border-white/15 text-amber-100 font-bold text-xs flex items-center gap-1 transition-transform cursor-pointer shrink-0"
            >
              ← Sair
            </button>
            <span className="text-amber-300 font-extrabold text-xs tracking-wide uppercase truncate">
              🥷 Tríade Ninja
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="h-7 px-2.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 font-extrabold text-xs flex items-center gap-1">
              <span>⭐</span>
              <span>{score}</span>
            </div>
            <div
              className={`h-7 px-2.5 rounded-full font-extrabold text-xs flex items-center gap-1 transition-all ${
                combo >= 2
                  ? 'bg-gradient-to-r from-orange-500 to-amber-400 text-stone-950 shadow-sm shadow-orange-500/40'
                  : 'bg-white/10 border border-white/10 text-amber-200/75'
              }`}
            >
              <span>🔥</span>
              <span>x{combo}</span>
            </div>
            <div className="h-7 px-2.5 rounded-full bg-black/35 border border-white/10 flex items-center gap-1">
              {Array.from({ length: 3 }).map((_, i) => (
                <span
                  key={i}
                  className={`text-xs transition-all duration-200 ${
                    i < lives ? 'opacity-100 scale-100' : 'opacity-25 grayscale scale-75'
                  }`}
                >
                  ❤️
                </span>
              ))}
            </div>
          </div>
        </header>

        {/* Corpo horizontal em 2 colunas */}
        <main className="flex-1 min-h-0 flex flex-row gap-3">
          {/* Coluna esquerda: Arena Dojo + barra de status ninja */}
          <section className="w-[48%] shrink-0 min-h-0 flex flex-col gap-2">
            <div className="flex-1 min-h-0 relative rounded-2xl overflow-hidden bg-gradient-to-b from-amber-950/60 to-stone-950/85 border border-amber-400/25 shadow-xl flex items-center justify-center p-1.5">
              <ArenaVila key={arenaKey} cenario="dojo" className="w-full max-h-full rounded-xl" />

              <div className="pointer-events-none absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/55 border border-amber-300/25 text-amber-200 text-[10px] font-bold tracking-wide flex items-center gap-1">
                <span>⛩️</span>
                <span>Dojo</span>
              </div>

              {feedbackState === 'correct' && gameState === 'playing' && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  <div className="triade-slash-line" />
                  <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-emerald-400 text-emerald-950 font-black text-xs tracking-wide shadow-lg whitespace-nowrap">
                    ⚔️ CORTE! +{lastPoints}
                  </div>
                </div>
              )}

              {feedbackState === 'wrong' && gameState === 'playing' && (
                <div className="pointer-events-none absolute inset-0 bg-rose-500/20 flex items-end justify-center pb-2.5">
                  <div className="px-3 py-0.5 rounded-full bg-rose-600 text-white font-black text-xs tracking-wide shadow-lg whitespace-nowrap">
                    💥 Era {currentTriad.answer}
                  </div>
                </div>
              )}

              {gameState === 'gameover' && (
                <div className="pointer-events-none absolute inset-0 bg-black/45 flex items-center justify-center">
                  <div className="px-4 py-1.5 rounded-full bg-amber-500/90 text-stone-950 font-black text-xs uppercase tracking-wider shadow-lg">
                    ⛩️ Treino encerrado
                  </div>
                </div>
              )}
            </div>

            <div
              className={`shrink-0 rounded-xl px-3 py-2 border flex items-center justify-between gap-2 transition-colors ${
                feedbackState === 'correct' && gameState === 'playing'
                  ? 'bg-emerald-500/15 border-emerald-400/40'
                  : feedbackState === 'wrong' && gameState === 'playing'
                  ? 'bg-rose-500/15 border-rose-400/40'
                  : 'bg-white/[0.06] border-white/10'
              }`}
            >
              <span
                className={`text-[11px] font-bold truncate ${
                  feedbackState === 'correct' && gameState === 'playing'
                    ? 'text-emerald-300'
                    : feedbackState === 'wrong' && gameState === 'playing'
                    ? 'text-rose-300'
                    : 'text-amber-100/85'
                }`}
              >
                {gameState === 'gameover'
                  ? `⚔️ ${cuts} cortes • Melhor combo x${maxCombo}`
                  : feedbackState === 'correct'
                  ? '⚔️ Corte certeiro no Desafinado!'
                  : feedbackState === 'wrong'
                  ? `🛡️ Contra-ataque! Era ${currentTriad.answer}`
                  : '⚔️ Acerte a tríade para golpear!'}
              </span>

              <div className="flex items-center gap-1 shrink-0" title="Força do combo">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-2 h-3 rounded-sm transition-all ${
                      i < comboLevel
                        ? 'bg-gradient-to-t from-orange-500 to-amber-300 shadow-sm shadow-amber-400/50'
                        : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Coluna direita: Desafio (notas + botões grandes) ou Fim de Jogo */}
          <section className="flex-1 min-w-0 min-h-0 flex flex-col gap-2">
            {gameState === 'gameover' ? (
              <div className="flex-1 min-h-0 rounded-2xl p-4 bg-white/[0.06] border border-amber-300/25 shadow-xl flex flex-col items-center justify-between text-center gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300/80">
                    Dojo dos Acordes
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    Fim de Jogo
                  </h2>
                </div>

                <div className="w-full grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-amber-500/15 border border-amber-400/30 py-2 px-1">
                    <p className="text-[10px] font-bold uppercase text-amber-200/80">Pontos</p>
                    <p className="text-xl sm:text-2xl font-black text-amber-300">{score}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 py-2 px-1">
                    <p className="text-[10px] font-bold uppercase text-emerald-200/80">Cortes</p>
                    <p className="text-xl sm:text-2xl font-black text-emerald-300">{cuts}</p>
                  </div>
                  <div className="rounded-xl bg-orange-500/15 border border-orange-400/30 py-2 px-1">
                    <p className="text-[10px] font-bold uppercase text-orange-200/80">Combo</p>
                    <p className="text-xl sm:text-2xl font-black text-orange-300">x{maxCombo}</p>
                  </div>
                </div>

                <div className="w-full grid grid-cols-2 gap-2.5">
                  <button
                    onClick={startGame}
                    className="min-h-[56px] rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 font-black text-sm sm:text-base shadow-lg shadow-orange-500/25 active:scale-[0.97] transition-transform cursor-pointer"
                  >
                    🔄 Jogar de Novo
                  </button>
                  <button
                    onClick={onClose}
                    className="min-h-[56px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-sm sm:text-base active:scale-[0.97] transition-transform cursor-pointer"
                  >
                    🏘️ Voltar pra Vila
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Cartão das 3 notas da tríade */}
                <div
                  className={`shrink-0 rounded-2xl px-3 py-2.5 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-rose-500/15 border border-amber-300/25 shadow-lg flex flex-col items-center justify-center gap-1.5 ${
                    feedbackState === 'wrong' ? 'triade-shake border-rose-400/50' : ''
                  } ${feedbackState === 'correct' ? 'border-emerald-400/50' : ''}`}
                >
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-300/90">
                    Qual é este acorde?
                  </span>
                  <div className="flex items-center justify-center gap-2 sm:gap-3">
                    {noteList.map((note, idx) => (
                      <React.Fragment key={`${note}-${idx}`}>
                        <span
                          className={`min-w-[52px] sm:min-w-[64px] px-2.5 py-1 rounded-xl text-center font-black text-xl sm:text-2xl tracking-tight border transition-all duration-200 ${
                            feedbackState === 'correct'
                              ? 'bg-emerald-400/25 border-emerald-300 text-emerald-200 scale-105'
                              : feedbackState === 'wrong'
                              ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                              : 'bg-black/45 border-amber-300/35 text-white'
                          }`}
                        >
                          {note}
                        </span>
                        {idx < noteList.length - 1 && (
                          <span className="text-amber-400/70 font-black text-sm">•</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Grade 2x2 com botões grandes (mín. 56px) */}
                <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-2.5">
                  {options.map((opt, idx) => {
                    let btnClass =
                      'bg-gradient-to-b from-white/[0.12] to-white/[0.05] border border-amber-300/25 text-amber-50 hover:from-amber-500/25 hover:to-orange-500/15 hover:border-amber-300/60 shadow-md';

                    if (feedbackState !== 'idle') {
                      if (opt === currentTriad.answer) {
                        btnClass =
                          'bg-gradient-to-b from-emerald-400 to-emerald-600 border-2 border-emerald-200 text-emerald-950 shadow-lg shadow-emerald-500/30 scale-[1.02]';
                      } else if (opt === selectedOption) {
                        btnClass =
                          'bg-gradient-to-b from-rose-500 to-red-700 border-2 border-rose-300 text-white shadow-lg shadow-rose-500/30';
                      } else {
                        btnClass = 'bg-white/[0.03] border border-white/10 text-white/30';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleGuess(opt)}
                        disabled={feedbackState !== 'idle'}
                        className={`min-h-[56px] h-full w-full rounded-2xl px-2.5 py-2 flex items-center justify-center text-center font-extrabold text-sm sm:text-base leading-snug transition-all duration-150 active:scale-[0.96] cursor-pointer ${btnClass}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-[#110804] border-8 border-purple-900 p-4 shadow-[8px_8px_0_#000] flex flex-col gap-4 relative font-['Space_Mono']">
      {/* HUD */}
      <div className="flex justify-between items-center border-b-4 border-purple-900 pb-2">
        <button
          onClick={handleExit}
          className="bg-purple-900 text-white font-black text-[8px] uppercase px-2 py-1 shadow-[2px_2px_0_#000] active:translate-y-[1px] transition-all cursor-pointer"
        >
          ← RETORNAR
        </button>
        <div className="flex gap-1 text-red-500 text-sm">
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} className={i < lives ? 'opacity-100' : 'opacity-20 grayscale'}>❤️</span>
          ))}
        </div>
      </div>

      <div className="bg-black border-4 border-purple-600 p-2 text-center flex justify-between px-4 items-center">
        <span className="text-purple-400 font-black text-xs uppercase">SCORE: {score}</span>
        <span className={`text-yellow-400 font-black text-xs uppercase ${combo > 1 ? 'animate-pulse' : ''}`}>
          COMBO x{combo}
        </span>
      </div>

      {gameState === 'start' && (
        <div className="py-10 flex flex-col items-center justify-center text-center gap-6">
          <h2 className="text-purple-500 font-black text-3xl uppercase tracking-widest drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]">
            TRÍADE NINJA
          </h2>
          <p className="text-purple-200 font-black text-[10px] uppercase max-w-[200px] leading-relaxed">
            Identifique o acorde correto a partir de suas 3 notas! Erre 3 vezes e é GAME OVER.
          </p>
          <button
            onClick={startGame}
            className="mt-4 bg-purple-600 text-white hover:bg-white hover:text-purple-900 font-black text-sm py-3 px-6 border-4 border-black uppercase tracking-widest shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
          >
            🕹️ INICIAR TREINO
          </button>
        </div>
      )}

      {gameState === 'playing' && (
        <div className={`flex flex-col items-center gap-8 py-6 ${daVila ? 'vila-triade' : ''}`}>
          <div className="relative">
            <div className={`text-4xl md:text-5xl text-center font-black transition-all duration-300 ${
              feedbackState === 'correct' ? 'text-green-400 scale-110 drop-shadow-[0_0_15px_#4ade80]' : 
              feedbackState === 'wrong' ? 'text-red-500 scale-90 translate-x-2' : 'text-purple-300'
            }`}>
              {currentTriad.notes}
            </div>
            {feedbackState === 'wrong' && (
              <div className="absolute -bottom-6 left-0 right-0 text-center text-red-500 font-black text-[10px] uppercase animate-bounce">
                Era: {currentTriad.answer}
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-4 w-full px-2">
            {options.map((opt, idx) => {
              let btnClass = "bg-[#1a0a05] text-purple-200 border-purple-900 hover:bg-purple-900";
              
              if (feedbackState !== 'idle') {
                if (opt === currentTriad.answer) {
                  btnClass = "bg-green-600 text-white border-green-800 scale-105"; // Reveal correct
                } else {
                  btnClass = "bg-black text-gray-600 border-gray-800 opacity-50"; // Dim others
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleGuess(opt)}
                  disabled={feedbackState !== 'idle'}
                  className={`p-4 border-4 font-black text-[10px] uppercase shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer ${btnClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {gameState === 'gameover' && (
        <div className="py-8 flex flex-col items-center text-center gap-6">
          <h2 className="text-red-600 font-black text-4xl uppercase tracking-widest drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]">
            FIM DE JOGO
          </h2>
          <div className="bg-black border-4 border-purple-900 p-6 w-full shadow-[inset_0_0_20px_rgba(88,28,135,0.5)]">
            <p className="text-purple-300 font-black text-xs uppercase mb-2">PONTUAÇÃO TOTAL</p>
            <p className="text-yellow-400 font-black text-4xl animate-pulse">{score}</p>
          </div>
          <button
            onClick={startGame}
            className="mt-2 bg-purple-600 text-white hover:bg-white hover:text-black font-black text-xs py-3 px-6 border-4 border-black uppercase tracking-widest shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
          >
            🔄 TENTAR NOVAMENTE
          </button>
        </div>
      )}
    </div>
  );
};
