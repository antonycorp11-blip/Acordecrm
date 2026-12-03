import React, { useState, useEffect, useCallback, useRef } from 'react';
import ArenaVila from './ArenaVila';

interface ChordRushProps {
  onClose: () => void;
  onGameOver: (score: number) => void;
  playRetroSound: (frequency: number, type: OscillatorType, duration: number) => void;
  daVila?: boolean;
}

const CHORDS = [
  // Maiores
  { name: 'Dó Maior', notes: 'C', fakeNotes: ['Cm', 'C7', 'G', 'C9'] },
  { name: 'Ré Maior', notes: 'D', fakeNotes: ['Dm', 'D7', 'A', 'D9'] },
  { name: 'Mi Maior', notes: 'E', fakeNotes: ['Em', 'E7', 'B', 'E9'] },
  { name: 'Fá Maior', notes: 'F', fakeNotes: ['Fm', 'F7', 'C', 'F9'] },
  { name: 'Sol Maior', notes: 'G', fakeNotes: ['Gm', 'G7', 'D', 'G9'] },
  { name: 'Lá Maior', notes: 'A', fakeNotes: ['Am', 'A7', 'E', 'A9'] },
  { name: 'Si Maior', notes: 'B', fakeNotes: ['Bm', 'B7', 'F#', 'B9'] },
  // Menores
  { name: 'Dó Menor', notes: 'Cm', fakeNotes: ['C', 'Cm7', 'Gm', 'Cdim'] },
  { name: 'Ré Menor', notes: 'Dm', fakeNotes: ['D', 'Dm7', 'Am', 'Ddim'] },
  { name: 'Mi Menor', notes: 'Em', fakeNotes: ['E', 'Em7', 'Bm', 'Edim'] },
  { name: 'Fá Menor', notes: 'Fm', fakeNotes: ['F', 'Fm7', 'Cm', 'Fdim'] },
  { name: 'Sol Menor', notes: 'Gm', fakeNotes: ['G', 'Gm7', 'Dm', 'Gdim'] },
  { name: 'Lá Menor', notes: 'Am', fakeNotes: ['A', 'Am7', 'Em', 'Adim'] },
  { name: 'Si Menor', notes: 'Bm', fakeNotes: ['B', 'Bm7', 'F#m', 'Bdim'] },
  // Com Sétima
  { name: 'Dó com Sétima', notes: 'C7', fakeNotes: ['C', 'Cmaj7', 'Cm7', 'G7'] },
  { name: 'Ré com Sétima', notes: 'D7', fakeNotes: ['D', 'Dmaj7', 'Dm7', 'A7'] },
  { name: 'Mi com Sétima', notes: 'E7', fakeNotes: ['E', 'Emaj7', 'Em7', 'B7'] },
  { name: 'Fá com Sétima', notes: 'F7', fakeNotes: ['F', 'Fmaj7', 'Fm7', 'C7'] },
  { name: 'Sol com Sétima', notes: 'G7', fakeNotes: ['G', 'Gmaj7', 'Gm7', 'D7'] },
  { name: 'Lá com Sétima', notes: 'A7', fakeNotes: ['A', 'Amaj7', 'Am7', 'E7'] },
  { name: 'Si com Sétima', notes: 'B7', fakeNotes: ['B', 'Bmaj7', 'Bm7', 'F#7'] },
];

export const ChordRush: React.FC<ChordRushProps> = ({ onClose, onGameOver, playRetroSound, daVila = false }) => {
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>(daVila ? 'playing' : 'start');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(100);
  const [currentChord, setCurrentChord] = useState(CHORDS[0]);
  const [options, setOptions] = useState<string[]>([]);
  const [isCorrectFeedback, setIsCorrectFeedback] = useState<boolean | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [lastPoints, setLastPoints] = useState(0);
  const [availableChords, setAvailableChords] = useState<typeof CHORDS>([]);

  const scoreRef = useRef(0);
  const gameOverCalledRef = useRef(false);
  const nextLevelTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const generateLevel = useCallback(() => {
    setAvailableChords((prevAvailable) => {
      let pool = prevAvailable.length > 0 ? prevAvailable : [...CHORDS];
      
      const randomIndex = Math.floor(Math.random() * pool.length);
      const randomChord = pool[randomIndex];
      const newPool = pool.filter((_, i) => i !== randomIndex);
      
      setCurrentChord(randomChord);
      
      const shuffledFakes = [...randomChord.fakeNotes].sort(() => 0.5 - Math.random());
      const levelOptions = [randomChord.notes, ...shuffledFakes.slice(0, 3)];
      setOptions(levelOptions.sort(() => 0.5 - Math.random()));
      setIsCorrectFeedback(null);
      setSelectedOption(null);
      
      return newPool;
    });
  }, []);

  useEffect(() => {
    if (daVila) {
      gameOverCalledRef.current = false;
      generateLevel();
    }
  }, [daVila, generateLevel]);

  useEffect(() => {
    return () => {
      if (nextLevelTimeoutRef.current) clearTimeout(nextLevelTimeoutRef.current);
    };
  }, []);

  const handleGameOver = useCallback((dispararErro = false) => {
    if (gameOverCalledRef.current) return;
    gameOverCalledRef.current = true;
    if (nextLevelTimeoutRef.current) {
      clearTimeout(nextLevelTimeoutRef.current);
      nextLevelTimeoutRef.current = null;
    }
    if (dispararErro && daVila) {
      window.dispatchEvent(new CustomEvent('accordland_reacao', { detail: 'erro' }));
    }
    setGameState('gameover');
    playRetroSound(150, 'sawtooth', 0.5);
    setTimeout(() => playRetroSound(100, 'sawtooth', 0.8), 300);
    onGameOver(scoreRef.current);
  }, [daVila, onGameOver, playRetroSound]);

  const handleGameOverRef = useRef(handleGameOver);
  handleGameOverRef.current = handleGameOver;

  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimeout(() => handleGameOverRef.current(true), 0);
          return 0;
        }
        return prev - 2; // Decreases every 100ms
      });
    }, 100);
    return () => clearInterval(timer);
  }, [gameState]);

  const startGame = () => {
    if (nextLevelTimeoutRef.current) {
      clearTimeout(nextLevelTimeoutRef.current);
      nextLevelTimeoutRef.current = null;
    }
    gameOverCalledRef.current = false;
    scoreRef.current = 0;
    setGameState('playing');
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setLastPoints(0);
    setTimeLeft(100);
    generateLevel();
    playRetroSound(880, 'square', 0.1);
    setTimeout(() => playRetroSound(1760, 'square', 0.25), 100);
  };

  const handleOptionClick = (option: string) => {
    if (gameState !== 'playing' || isCorrectFeedback !== null) return;
    setSelectedOption(option);

    if (option === currentChord.notes) {
      // Correct!
      setIsCorrectFeedback(true);
      if (daVila) window.dispatchEvent(new CustomEvent('accordland_reacao', { detail: 'acerto' }));
      const newCombo = combo + 1;
      setCombo(newCombo);
      setBestCombo((b) => Math.max(b, newCombo));
      const points = 10 + (Math.min(newCombo, 5) * 2); // 10 base + up to 10 combo bonus
      setLastPoints(points);
      
      playRetroSound(880, 'sine', 0.1);
      setTimeout(() => playRetroSound(1320, 'sine', 0.15), 100);
      setScore((s) => {
        const next = s + points;
        scoreRef.current = next;
        return next;
      });
      setTimeLeft(100); // Reset time for next chord
      nextLevelTimeoutRef.current = setTimeout(() => {
        nextLevelTimeoutRef.current = null;
        generateLevel();
      }, 300);
    } else {
      // Wrong!
      setIsCorrectFeedback(false);
      setCombo(0);
      handleGameOver(true);
    }
  };

  if (daVila) {
    const badgeColors = [
      'bg-cyan-400/20 text-cyan-200 border-cyan-300/30',
      'bg-violet-400/20 text-violet-200 border-violet-300/30',
      'bg-amber-400/20 text-amber-200 border-amber-300/30',
      'bg-fuchsia-400/20 text-fuchsia-200 border-fuchsia-300/30',
    ];

    return (
      <div
        className="w-full h-[100dvh] overflow-hidden flex flex-col bg-gradient-to-br from-[#0b1026] via-[#191645] to-[#2e1044] text-white font-sans select-none"
        style={{
          paddingTop: 'max(6px, env(safe-area-inset-top))',
          paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
          paddingLeft: 'max(10px, env(safe-area-inset-left))',
          paddingRight: 'max(10px, env(safe-area-inset-right))',
        }}
      >
        {/* Topo fino (máx. 40px) com sair, barra de tempo bem visível, combo e pontos */}
        <header className="h-9 max-h-[40px] shrink-0 flex items-center gap-2.5 mb-2">
          <button
            type="button"
            onClick={() => {
              if (gameState !== 'gameover' && score > 0 && !gameOverCalledRef.current) {
                gameOverCalledRef.current = true;
                onGameOver(score);
              }
              onClose();
            }}
            className="h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/15 text-xs font-bold text-white/95 transition cursor-pointer shrink-0 flex items-center gap-1"
          >
            <span>←</span>
            <span>Sair</span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5 shrink-0 px-2.5 h-8 rounded-xl bg-white/5 border border-white/10">
            <span className="text-sm leading-none">⚡</span>
            <span className="text-xs font-extrabold tracking-wide text-amber-300 uppercase">Chord Rush</span>
          </div>

          <div className="flex-1 min-w-[110px] h-6 rounded-full bg-slate-950/75 border border-white/15 p-0.5 relative overflow-hidden shadow-inner">
            <div
              className={`h-full rounded-full transition-all duration-100 bg-gradient-to-r ${
                timeLeft > 50
                  ? 'from-emerald-400 via-teal-400 to-cyan-400'
                  : timeLeft > 25
                    ? 'from-amber-400 to-orange-500'
                    : 'from-rose-500 to-red-600'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, timeLeft))}%` }}
            />
            <div className="absolute inset-0 flex items-center justify-center gap-1 text-[11px] font-black tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
              <span>⏱</span>
              <span>{Math.max(0, timeLeft)}%</span>
            </div>
          </div>

          {combo > 0 && (
            <div className="h-8 px-2.5 rounded-xl bg-gradient-to-r from-amber-500/25 to-orange-500/25 border border-amber-400/40 flex items-center gap-1 shrink-0">
              <span className="text-xs leading-none">🔥</span>
              <span className="text-xs font-black text-amber-300">x{combo}</span>
            </div>
          )}

          <div className="h-8 px-3 rounded-xl bg-gradient-to-r from-indigo-500/30 to-fuchsia-500/30 border border-white/20 flex items-center gap-1.5 shrink-0">
            <span className="text-xs leading-none">⭐</span>
            <span className="text-sm font-black text-white tabular-nums">{score}</span>
            <span className="text-[10px] font-bold text-indigo-200 uppercase">pts</span>
          </div>
        </header>

        {/* Layout horizontal em 2 colunas */}
        <main className="flex-1 min-h-0 flex flex-row gap-3">
          {/* Coluna Esquerda: Arena da Vila com o personagem vs Desafinado */}
          <section
            className={`w-[48%] min-w-0 h-full rounded-2xl bg-slate-950/45 border p-2.5 flex flex-col justify-between gap-2 shadow-xl transition-colors duration-150 ${
              isCorrectFeedback === true
                ? 'border-emerald-400/80 bg-emerald-950/25'
                : isCorrectFeedback === false || gameState === 'gameover'
                  ? 'border-rose-500/75 bg-rose-950/25'
                  : 'border-white/15'
            }`}
          >
            <div className="flex items-center justify-between gap-2 shrink-0 px-0.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300/95 truncate">
                ⚔️ Batalha na Vila
              </span>
              <span className="text-[11px] font-bold text-white/75 shrink-0">
                {bestCombo > 0 ? `Recorde x${bestCombo}` : 'Acerte p/ atacar'}
              </span>
            </div>

            <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
              <ArenaVila
                cenario="vila"
                className="w-full h-auto max-h-full shadow-lg ring-1 ring-white/20"
              />
            </div>

            <div className="shrink-0">
              {isCorrectFeedback === true ? (
                <div className="w-full py-1.5 px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-center text-xs font-extrabold text-emerald-200 truncate">
                  ⚔️ Golpe certeiro! +{lastPoints} pts{combo >= 3 ? ` · Combo x${combo}!` : ''}
                </div>
              ) : gameState === 'gameover' ? (
                <div className="w-full py-1.5 px-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-center text-xs font-extrabold text-rose-200 truncate">
                  💥 O Desafinado contra-atacou!
                </div>
              ) : (
                <div className="w-full py-1.5 px-3 rounded-xl bg-white/5 border border-white/10 text-center text-xs font-semibold text-indigo-100/90 truncate">
                  🎵 Escolha a cifra certa para golpear!
                </div>
              )}
            </div>
          </section>

          {/* Coluna Direita: Desafio / Opções 2x2 ou Game Over */}
          {gameState === 'playing' && (
            <section className="flex-1 min-w-0 h-full flex flex-col gap-2.5">
              <div
                className={`shrink-0 rounded-2xl px-4 py-2.5 border flex flex-col items-center justify-center text-center shadow-lg transition-colors duration-150 ${
                  isCorrectFeedback === true
                    ? 'bg-gradient-to-br from-emerald-600/40 to-teal-700/40 border-emerald-300/70'
                    : 'bg-gradient-to-br from-indigo-600/35 via-purple-600/30 to-fuchsia-600/30 border-white/20'
                }`}
              >
                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-cyan-200/90">
                  Qual é a cifra de
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight mt-0.5 drop-shadow">
                  {currentChord.name}
                </h2>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-2.5">
                {options.map((opt, idx) => {
                  const isSelected = selectedOption === opt;
                  let btnStyle =
                    'bg-gradient-to-b from-slate-800/90 to-slate-900/95 hover:from-indigo-600/90 hover:to-violet-700/90 text-white border-white/20 shadow-lg';

                  if (isSelected && isCorrectFeedback === true) {
                    btnStyle =
                      'bg-gradient-to-b from-emerald-400 to-emerald-600 text-slate-950 border-emerald-200 shadow-lg shadow-emerald-500/30 scale-[1.02]';
                  } else if (isSelected && isCorrectFeedback === false) {
                    btnStyle =
                      'bg-gradient-to-b from-rose-500 to-red-600 text-white border-rose-200 shadow-lg shadow-rose-500/30';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleOptionClick(opt)}
                      className={`min-h-[56px] h-full w-full rounded-2xl border-2 px-3 py-2 font-black text-2xl sm:text-3xl tracking-wide flex items-center justify-center relative active:scale-95 transition-all duration-100 cursor-pointer ${btnStyle}`}
                    >
                      <span
                        className={`absolute top-2 left-2.5 w-5 h-5 rounded-lg border text-[10px] font-black flex items-center justify-center ${
                          isSelected && isCorrectFeedback === true
                            ? 'bg-slate-950/20 text-slate-950 border-slate-950/25'
                            : badgeColors[idx % badgeColors.length]
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="drop-shadow-sm">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {gameState === 'gameover' && (
            <section className="flex-1 min-w-0 h-full rounded-2xl bg-slate-950/55 border border-white/15 p-4 flex flex-col justify-between gap-2.5 shadow-xl">
              <div className="text-center">
                <span className="inline-block px-3 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/35 text-[11px] font-extrabold uppercase tracking-wider text-rose-200">
                  Fim de Jogo
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1 leading-tight">
                  Boa batalha! 🎸
                </h2>
                <p className="text-xs text-indigo-200/90 mt-0.5">
                  {currentChord.name} = <span className="font-black text-emerald-300">{currentChord.notes}</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/15 border border-amber-300/30 px-3 py-2 text-center">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-200/90">
                    Pontuação
                  </span>
                  <span className="block text-2xl font-black text-amber-300 tabular-nums">
                    {score} XP
                  </span>
                </div>
                <div className="rounded-xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 border border-cyan-300/30 px-3 py-2 text-center">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-cyan-200/90">
                    Maior Combo
                  </span>
                  <span className="block text-2xl font-black text-cyan-300 tabular-nums">
                    x{bestCombo}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={startGame}
                  className="min-h-[56px] rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-sm px-3 active:scale-95 transition cursor-pointer shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5"
                >
                  <span>🔄</span>
                  <span>Jogar de novo</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[56px] rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm px-3 active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>🏘️</span>
                  <span>Voltar</span>
                </button>
              </div>
            </section>
          )}

          {gameState === 'start' && (
            <section className="flex-1 min-w-0 h-full rounded-2xl bg-slate-950/55 border border-white/15 p-4 flex flex-col items-center justify-center text-center gap-4 shadow-xl">
              <div>
                <h2 className="text-2xl font-black text-amber-300">Chord Rush</h2>
                <p className="text-xs text-indigo-100/85 mt-1 max-w-xs">
                  Acerte a cifra de cada acorde para golpear o Desafinado antes que o tempo acabe!
                </p>
              </div>
              <button
                type="button"
                onClick={startGame}
                className="min-h-[56px] px-8 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black text-base active:scale-95 transition cursor-pointer shadow-lg"
              >
                ▶ Começar
              </button>
            </section>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="bg-[#1d100a] border-8 border-black p-4 md:p-6 shadow-[8px_8px_0_#000] flex flex-col gap-5 relative text-[#f8ddd2] font-mono select-none w-full max-w-2xl mx-auto overflow-hidden">
      
      {/* Top Header Bar - Stitch 8-Bit Style */}
      <header className="flex justify-between items-center bg-[#2b1c16] border-4 border-black px-4 py-3 shadow-[4px_4px_0_#000]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (gameState !== 'gameover' && score > 0) {
                onGameOver(score);
              }
              onClose();
            }}
            className="bg-[#ff6b00] text-black border-2 border-black px-3 py-1 font-black text-xs uppercase shadow-[2px_2px_0_#000] hover:bg-white active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
          >
            ← SAIR
          </button>
          <h1 className="font-sans font-black text-lg md:text-xl uppercase tracking-tighter text-[#ffb693] drop-shadow-[2px_2px_0_#000]">
            CIFRA_MASTER
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[10px] font-bold text-[#e2bfb0] uppercase block opacity-80">SCORE</span>
            <span className="font-black text-sm text-[#ff6b00] tracking-wider">{score} PONTOS</span>
          </div>
        </div>
      </header>

      {/* Start State */}
      {gameState === 'start' && (
        <div className="py-10 px-4 flex flex-col items-center justify-center text-center gap-6 bg-[#261812] border-4 border-black shadow-[6px_6px_0_#000] my-2">
          <div className="bg-white text-black px-4 py-1.5 font-bold text-xs uppercase -rotate-2 border-2 border-black shadow-[3px_3px_0_#000] inline-block">
            MODO DE TREINO RÍTMICO
          </div>
          <div>
            <h2 className="text-[#ff6b00] font-sans font-black text-3xl md:text-4xl uppercase tracking-tighter drop-shadow-[3px_3px_0_#000]">
              CHORD RUSH
            </h2>
            <p className="text-[#e2bfb0] font-bold text-xs uppercase max-w-xs mx-auto mt-2 leading-relaxed">
              Identifique a cifra correspondente para cada nome de acorde antes que o tempo acabe!
            </p>
          </div>
          <button
            onClick={startGame}
            className="mt-2 bg-[#ff6b00] text-black hover:bg-white font-sans font-black text-sm sm:text-base py-4 px-8 border-4 border-black uppercase tracking-widest shadow-[6px_6px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
          >
            🕹️ INSERT COIN / INICIAR
          </button>
        </div>
      )}

      {/* Playing State */}
      {gameState === 'playing' && (
        <div className={`flex flex-col items-center gap-5 w-full ${daVila ? 'vila-perguntas' : ''}`}>
          
          {/* Level & Combo Header */}
          <div className="w-full max-w-md">
            <div className="flex justify-between items-end mb-2">
              <div className="bg-white text-black px-3 py-1 text-xs font-bold uppercase -rotate-2 border-2 border-black shadow-[3px_3px_0_#000] inline-block">
                CIFRA MASTER: NIVEL 01
              </div>
              <div className="font-sans font-black text-lg text-[#ff6b00] italic drop-shadow-[1px_1px_0_#000]">
                COMBO x{combo}
              </div>
            </div>
            
            {/* Time / Progress Bar */}
            <div className="w-full h-7 bg-[#362720] border-4 border-black relative overflow-hidden shadow-[4px_4px_0_#000]">
              <div 
                className={`h-full transition-all duration-100 shadow-[inset_-4px_0px_0px_0px_rgba(0,0,0,0.3)] ${
                  timeLeft > 35 ? 'bg-[#ff6b00]' : 'bg-red-600'
                }`}
                style={{ width: `${timeLeft}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-white font-bold text-[10px] tracking-widest drop-shadow-[1px_1px_0_#000]">
                TEMPO: {Math.max(0, timeLeft)}%
              </div>
            </div>
          </div>

          {/* Gameplay Sticker Card */}
          <div className="relative my-2">
            <div className={`bg-white w-64 h-64 sm:w-80 sm:h-80 flex flex-col items-center justify-center border-4 border-black shadow-[6px_6px_0_0_#ffb693] relative z-10 -rotate-2 transition-transform duration-200 hover:rotate-0 ${
              isCorrectFeedback === true ? 'scale-105 border-[#00ff66]' : ''
            }`}>
              <span className="text-3xl sm:text-4xl md:text-5xl font-sans font-black text-black select-none text-center px-4 uppercase tracking-tight">
                {currentChord.name}
              </span>
              <div className="absolute -bottom-4 -left-4 bg-[#ffb693] text-[#351000] border-3 border-black px-4 py-2 text-xs font-bold uppercase rotate-3 shadow-[3px_3px_0_#000]">
                IDENTIFIQUE A CIFRA
              </div>
            </div>
            {/* Background sticker decoration */}
            <div className="absolute -top-4 -right-4 w-28 h-28 bg-[#5b443b] opacity-40 border-3 border-black -rotate-12 -z-0"></div>
          </div>

          {/* Input Buttons 2x2 Grid */}
          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            {options.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isRight = opt === currentChord.notes;
              
              let btnStyle = "bg-[#362720] text-[#f8ddd2] hover:bg-[#41312a] border-4 border-black shadow-[5px_5px_0_0_#000]";
              if (isSelected) {
                if (isCorrectFeedback === true) {
                  btnStyle = "bg-[#ff6b00] text-black border-4 border-black shadow-[5px_5px_0_0_#fff] scale-105";
                } else if (isCorrectFeedback === false) {
                  btnStyle = "bg-red-600 text-white border-4 border-black shadow-[5px_5px_0_0_#000]";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionClick(opt)}
                  className={`py-5 text-2xl sm:text-3xl font-sans font-black uppercase hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none active:scale-95 transition-all relative group cursor-pointer flex items-center justify-center ${btnStyle}`}
                >
                  <span className="relative z-10">{opt}</span>
                  <div className="absolute top-1 left-2 text-[9px] font-mono text-[#ffb693] opacity-60">
                    OPÇÃO {idx + 1}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Tip / Instruction Banner */}
          <div className="mt-2 max-w-md text-center opacity-80 px-2">
            <p className="text-xs text-[#e2bfb0] italic">
              "O sistema de cifras usa letras para representar notas e acordes. Mantenha o ritmo para acelerar seu combo!"
            </p>
          </div>

        </div>
      )}

      {/* Game Over State */}
      {gameState === 'gameover' && (
        <div className="py-8 px-4 flex flex-col items-center justify-center text-center gap-5 bg-[#261812] border-4 border-black shadow-[6px_6px_0_#000] my-2">
          <h2 className="text-red-500 font-sans font-black text-3xl sm:text-4xl uppercase tracking-widest animate-bounce drop-shadow-[2px_2px_0_#000]">
            FIM DE JOGO 💀
          </h2>
          <div className="bg-[#170b06] border-4 border-[#ffb693] p-5 w-full max-w-xs shadow-[4px_4px_0_#000]">
            <p className="text-[#e2bfb0] font-bold text-xs uppercase">
              PONTUAÇÃO FINAL
            </p>
            <p className="text-[#ff6b00] font-sans font-black text-4xl mt-1 tracking-tight">
              {score} XP
            </p>
            <p className="text-gray-400 font-bold text-[10px] uppercase mt-2">
              MAIOR COMBO: <span className="text-white">x{combo}</span>
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
            <button
              onClick={startGame}
              className="flex-1 bg-[#ff6b00] text-black hover:bg-white font-sans font-black text-xs py-3.5 px-4 border-4 border-black uppercase tracking-widest shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
            >
              🔄 TENTAR NOVAMENTE
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-white text-black hover:bg-[#ff6b00] hover:text-white font-sans font-black text-xs py-3.5 px-4 border-4 border-black uppercase tracking-widest shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
            >
              🏠 VOLTAR
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

