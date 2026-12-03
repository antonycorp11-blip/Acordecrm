import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Heart,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { desenharBoneco } from "../../acordeland/desenho";
import { visualDaVila } from "../../../lib/accordRecompensa";
import { NoteMapping } from "./types";
import { modulesData } from "./data/modules";
import { scenariosData } from "./data/scenarios";
import { audio } from "./audio";

export interface VilaModeProps {
  onClose?: () => void;
  onGameOverProp?: (score: number) => void;
}

interface SpaceLaser {
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  progress: number;
  fromEnemy?: boolean;
}

interface SpaceParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  alpha: number;
  decay: number;
}

interface FloatingLabel {
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
}

interface BgStar {
  x: number;
  y: number;
  size: number;
  speed: number;
  alpha: number;
}

const OPTION_PALETTE = [
  {
    hex: "#22d3ee",
    glow: "rgba(34,211,238,0.22)",
    btn: "from-cyan-500/25 via-sky-600/20 to-slate-900/80 border-cyan-400/50 text-cyan-100 hover:border-cyan-300",
    dot: "bg-cyan-400",
  },
  {
    hex: "#a855f7",
    glow: "rgba(168,85,247,0.22)",
    btn: "from-purple-500/25 via-fuchsia-600/20 to-slate-900/80 border-purple-400/50 text-purple-100 hover:border-purple-300",
    dot: "bg-purple-400",
  },
  {
    hex: "#f59e0b",
    glow: "rgba(245,158,11,0.22)",
    btn: "from-amber-500/25 via-orange-600/20 to-slate-900/80 border-amber-400/50 text-amber-100 hover:border-amber-300",
    dot: "bg-amber-400",
  },
  {
    hex: "#ec4899",
    glow: "rgba(236,72,153,0.22)",
    btn: "from-pink-500/25 via-rose-600/20 to-slate-900/80 border-pink-400/50 text-pink-100 hover:border-pink-300",
    dot: "bg-pink-400",
  },
];

const DESAFINADO_CORES = [
  ["#a855f7", "#d8b4fe", "#6b21a8"],
  ["#f43f5e", "#fda4af", "#9f1239"],
  ["#14b8a6", "#99f6e4", "#115e59"],
  ["#f59e0b", "#fde68a", "#b45309"],
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildOptions(moduleNotes: NoteMapping[], target: NoteMapping): NoteMapping[] {
  const others = shuffleArray(moduleNotes.filter((n) => n.cipher !== target.cipher));
  const picked: NoteMapping[] = [target];
  for (const note of others) {
    if (picked.length >= 4) break;
    if (!picked.some((p) => p.cipher === note.cipher)) {
      picked.push(note);
    }
  }
  if (picked.length < 4) {
    const fallback = shuffleArray(modulesData[0].notes);
    for (const note of fallback) {
      if (picked.length >= 4) break;
      if (!picked.some((p) => p.cipher === note.cipher)) {
        picked.push(note);
      }
    }
  }
  return shuffleArray(picked);
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export default function VilaMode({ onClose, onGameOverProp }: VilaModeProps) {
  // Initial shuffled queue for module 0
  const initialQueueRef = useRef<NoteMapping[]>(shuffleArray(modulesData[0].notes));
  const firstNote = initialQueueRef.current[0];

  // --- GAME STATE ---
  const [moduleIndex, setModuleIndex] = useState(0);
  const [noteQueue, setNoteQueue] = useState<NoteMapping[]>(() => initialQueueRef.current);
  const [notePos, setNotePos] = useState(0);
  const [activeTarget, setActiveTarget] = useState<NoteMapping>(firstNote);
  const [options, setOptions] = useState<NoteMapping[]>(() =>
    buildOptions(modulesData[0].notes, firstNote)
  );
  const [scenarioIndex, setScenarioIndex] = useState(0);

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("cifras_estelares_highscore");
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [feedback, setFeedback] = useState<{
    chosenCipher: string;
    correctCipher: string;
    isCorrect: boolean;
    label: string;
  } | null>(null);
  const [bossActive, setBossActive] = useState(false);

  // --- REFS ---
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const visualVilaRef = useRef(visualDaVila());
  const audioUnlockedRef = useRef(false);
  const fimInformadoRef = useRef(false);
  const lockedRef = useRef(false);
  const nextTimerRef = useRef<number | null>(null);
  const streakRef = useRef(0);
  const totalHitsRef = useRef(0);

  // Live animation refs for the 60fps canvas
  const optionsRef = useRef<NoteMapping[]>(options);
  const scenarioIdxRef = useRef(scenarioIndex);
  const comboRef = useRef(combo);
  const bossActiveRef = useRef(bossActive);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);
  useEffect(() => {
    scenarioIdxRef.current = scenarioIndex;
  }, [scenarioIndex]);
  useEffect(() => {
    comboRef.current = combo;
  }, [combo]);
  useEffect(() => {
    bossActiveRef.current = bossActive;
  }, [bossActive]);

  const animRef = useRef({
    w: 420,
    h: 260,
    shipY: 145,
    shipTargetY: 145,
    shipRecoil: 0,
    shipBoost: 0,
    hitPlayer: 0,
    damageFlash: 0,
    shake: 0,
    enemyHp: 3,
    enemyMaxHp: 3,
    enemyLevel: 1,
    enemyColorIdx: 0,
    enemyHitFlash: 0,
    enemyDeadTimer: 0,
    enemyAttackAnim: 0,
    destroyedIdx: -1,
    lasers: [] as SpaceLaser[],
    particles: [] as SpaceParticle[],
    floats: [] as FloatingLabel[],
    stars: Array.from({ length: 34 }, () => ({
      x: Math.random() * 420,
      y: Math.random() * 260,
      size: Math.random() * 1.8 + 0.7,
      speed: Math.random() * 1.6 + 0.4,
      alpha: Math.random() * 0.55 + 0.35,
    })) as BgStar[],
  });

  // Unlock Web Audio cleanly on first user interaction
  const unlockAudio = useCallback(() => {
    if (!audioUnlockedRef.current) {
      audioUnlockedRef.current = true;
      audio.init();
      audio.resume();
      if (soundEnabled) {
        audio.startBGM();
      }
    } else if (soundEnabled) {
      audio.resume();
    }
  }, [soundEnabled]);

  // Stop BGM & pending timers on unmount
  useEffect(() => {
    return () => {
      if (nextTimerRef.current !== null) {
        window.clearTimeout(nextTimerRef.current);
      }
      audio.stopBGM();
      audio.setBossMode(false);
    };
  }, []);

  // Elapsed timer (1s interval while playing)
  useEffect(() => {
    if (isGameOver || isVictory) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isGameOver, isVictory]);

  // Report game over / victory once to Accord Land
  useEffect(() => {
    if ((isGameOver || isVictory) && !fimInformadoRef.current) {
      fimInformadoRef.current = true;
      onGameOverProp?.(score);
    }
  }, [isGameOver, isVictory, score, onGameOverProp]);

  const calculateMultiplier = useCallback(
    (streak: number, modIdx: number, isBoss: boolean): number => {
      const base = 1.0;
      const streakBonus = Math.min(3.0, Math.floor(streak / 2) * 0.25);
      const moduleBonus = modIdx * 0.5;
      const bossBonus = isBoss ? 1.5 : 0;
      return Math.max(1.0, Number((base + streakBonus + moduleBonus + bossBonus).toFixed(1)));
    },
    []
  );

  const spawnExplosion = (x: number, y: number, color: string, count = 14) => {
    const st = animRef.current;
    for (let i = 0; i < count && st.particles.length < 44; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3.4 + 1.1;
      st.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * 2.8 + 1.2,
        color,
        alpha: 1,
        decay: Math.random() * 0.03 + 0.022,
      });
    }
  };

  const spawnFloat = (x: number, y: number, text: string, color: string) => {
    const st = animRef.current;
    if (st.floats.length > 6) st.floats.shift();
    st.floats.push({ x, y, text, color, alpha: 1 });
  };

  const getLaneCoords = (idx: number, w: number, h: number) => {
    const xFrac = idx % 2 === 0 ? 0.63 : 0.83;
    const laneTop = Math.max(76, h * 0.31);
    const laneBottom = h - 32;
    const step = (laneBottom - laneTop) / 3;
    return {
      x: w * xFrac,
      y: laneTop + idx * step,
    };
  };

  const advanceRound = useCallback(
    (curModIdx: number, curQueue: NoteMapping[], curPos: number) => {
      const nextPos = curPos + 1;
      if (nextPos < curQueue.length) {
        const nextNote = curQueue[nextPos];
        setNotePos(nextPos);
        setActiveTarget(nextNote);
        setOptions(buildOptions(modulesData[curModIdx].notes, nextNote));
        animRef.current.destroyedIdx = -1;
        setFeedback(null);
        lockedRef.current = false;
        return;
      }

      // Finished all notes in current module
      const nextModIdx = curModIdx + 1;
      if (nextModIdx >= modulesData.length) {
        audio.playSuccess();
        audio.stopBGM();
        audio.setBossMode(false);
        setIsVictory(true);
        lockedRef.current = true;
        return;
      }

      // Advance to next module & space scenario
      audio.playSuccess();
      const nextQueue = shuffleArray(modulesData[nextModIdx].notes);
      const nextNote = nextQueue[0];
      const nextScen = (scenarioIdxRef.current + 1) % scenariosData.length;
      setModuleIndex(nextModIdx);
      setNoteQueue(nextQueue);
      setNotePos(0);
      setActiveTarget(nextNote);
      setOptions(buildOptions(modulesData[nextModIdx].notes, nextNote));
      setScenarioIndex(nextScen);
      animRef.current.destroyedIdx = -1;
      spawnFloat(animRef.current.w * 0.5, animRef.current.h * 0.45, `NOVO SETOR: ${scenariosData[nextScen].name.toUpperCase()}!`, "#38bdf8");
      setFeedback(null);
      lockedRef.current = false;
    },
    []
  );

  const handleChooseOption = useCallback(
    (chosen: NoteMapping, optionIdx: number) => {
      if (lockedRef.current || isGameOver || isVictory) return;
      unlockAudio();
      lockedRef.current = true;

      const st = animRef.current;
      const lane = getLaneCoords(optionIdx, st.w, st.h);
      const shipX = 64;
      st.shipTargetY = lane.y;

      const isCorrect = chosen.cipher === activeTarget.cipher;

      if (isCorrect) {
        // Dispatch Accord Land reaction event
        window.dispatchEvent(new CustomEvent("accordland_reacao", { detail: "acerto" }));

        audio.playLaser();
        audio.playExplosion();
        audio.playChord(activeTarget.frequencies, 0.75);

        st.shipBoost = 1;
        st.destroyedIdx = optionIdx;
        st.lasers.push({
          x: shipX + 36,
          y: lane.y,
          tx: lane.x,
          ty: lane.y,
          color: OPTION_PALETTE[optionIdx % 4].hex,
          progress: 0,
        });

        spawnExplosion(lane.x, lane.y, "#22c55e", 16);

        // Damage Space Desafinado / Boss
        const enemyX = st.w * 0.72;
        const enemyY = 36;
        if (st.enemyDeadTimer <= 0) {
          st.enemyHp -= 1;
          st.enemyHitFlash = 0.25;
          st.lasers.push({
            x: lane.x,
            y: lane.y,
            tx: enemyX,
            ty: enemyY,
            color: "#fbbf24",
            progress: 0,
          });
          if (bossActiveRef.current) {
            audio.playBossHit();
          }
        }

        streakRef.current += 1;
        totalHitsRef.current += 1;
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        const mult = calculateMultiplier(streakRef.current, moduleIndex, bossActiveRef.current);
        let gain = Math.round(10 * Math.min(nextCombo, 10) * mult);

        // Enemy / Boss defeated check
        if (st.enemyHp <= 0 && st.enemyDeadTimer <= 0) {
          st.enemyDeadTimer = 0.9;
          st.shake = bossActiveRef.current ? 14 : 7;
          spawnExplosion(enemyX, enemyY, "#fbbf24", 22);
          if (bossActiveRef.current) {
            const bossBonus = Math.round(300 * mult);
            gain += bossBonus;
            spawnFloat(enemyX, enemyY + 14, `CHEFÃO DERROTADO! +${bossBonus}`, "#fbbf24");
            setBossActive(false);
            audio.setBossMode(false);
            audio.playSuccess();
          } else {
            spawnFloat(enemyX, enemyY + 14, "DESAFINADO DERROTADO!", "#fde047");
          }

          // Prepare next enemy (every 3rd enemy is a Boss!)
          const nextLvl = st.enemyLevel + 1;
          st.enemyLevel = nextLvl;
          st.enemyColorIdx = (st.enemyColorIdx + 1) % DESAFINADO_CORES.length;
          const spawnBossNext = nextLvl % 3 === 0;
          st.enemyMaxHp = spawnBossNext ? 4 : 3;
          st.enemyHp = st.enemyMaxHp;
          if (spawnBossNext) {
            setBossActive(true);
            audio.setBossMode(true);
            audio.playBossSiren();
          }
        }

        spawnFloat(lane.x, lane.y - 16, `+${gain} (x${mult.toFixed(1)})`, "#4ade80");

        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        setScore((prev) => {
          const nextScore = prev + gain;
          setHighScore((prevHigh) => {
            if (nextScore > prevHigh) {
              try {
                localStorage.setItem("cifras_estelares_highscore", String(nextScore));
              } catch {}
              return nextScore;
            }
            return prevHigh;
          });
          return nextScore;
        });

        setFeedback({
          chosenCipher: chosen.cipher,
          correctCipher: activeTarget.cipher,
          isCorrect: true,
          label: `ACERTOU! ${activeTarget.name} = ${activeTarget.cipher}`,
        });

        nextTimerRef.current = window.setTimeout(() => {
          advanceRound(moduleIndex, noteQueue, notePos);
        }, 440);
      } else {
        // Wrong answer!
        window.dispatchEvent(new CustomEvent("accordland_reacao", { detail: "erro" }));

        audio.playFailure();
        streakRef.current = 0;
        st.hitPlayer = 0.55;
        st.shipRecoil = 1;
        st.damageFlash = 0.7;
        st.shake = 10;
        st.enemyAttackAnim = 0.35;

        st.lasers.push({
          x: lane.x,
          y: lane.y,
          tx: shipX + 10,
          ty: st.shipY,
          color: "#f43f5e",
          progress: 0,
          fromEnemy: true,
        });
        spawnExplosion(shipX + 12, st.shipY, "#f43f5e", 14);
        spawnFloat(shipX + 30, st.shipY - 22, `ERA ${activeTarget.cipher}!`, "#fb7185");

        setCombo(0);
        setFeedback({
          chosenCipher: chosen.cipher,
          correctCipher: activeTarget.cipher,
          isCorrect: false,
          label: `Ops! ${activeTarget.name} é ${activeTarget.cipher}`,
        });

        const nextLives = lives - 1;
        setLives(nextLives);

        if (nextLives <= 0) {
          audio.stopBGM();
          audio.setBossMode(false);
          nextTimerRef.current = window.setTimeout(() => {
            setIsGameOver(true);
          }, 520);
        } else {
          nextTimerRef.current = window.setTimeout(() => {
            setFeedback(null);
            lockedRef.current = false;
          }, 680);
        }
      }
    },
    [
      activeTarget,
      advanceRound,
      calculateMultiplier,
      combo,
      isGameOver,
      isVictory,
      lives,
      maxCombo,
      moduleIndex,
      notePos,
      noteQueue,
      unlockAudio,
    ]
  );

  // Keyboard shortcuts 1-4 for quick desktop testing/play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isGameOver || isVictory || lockedRef.current) return;
      const idx = ["1", "2", "3", "4"].indexOf(e.key);
      if (idx !== -1 && optionsRef.current[idx]) {
        e.preventDefault();
        handleChooseOption(optionsRef.current[idx], idx);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleChooseOption, isGameOver, isVictory]);

  const handleRestart = () => {
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
    fimInformadoRef.current = false;
    lockedRef.current = false;
    streakRef.current = 0;
    totalHitsRef.current = 0;

    const freshQueue = shuffleArray(modulesData[0].notes);
    const freshFirst = freshQueue[0];

    setModuleIndex(0);
    setNoteQueue(freshQueue);
    setNotePos(0);
    setActiveTarget(freshFirst);
    setOptions(buildOptions(modulesData[0].notes, freshFirst));
    setScenarioIndex(0);
    setScore(0);
    setLives(3);
    setCombo(0);
    setMaxCombo(0);
    setElapsedSec(0);
    setIsGameOver(false);
    setIsVictory(false);
    setFeedback(null);
    setBossActive(false);

    const st = animRef.current;
    st.enemyHp = 3;
    st.enemyMaxHp = 3;
    st.enemyLevel = 1;
    st.enemyColorIdx = 0;
    st.enemyDeadTimer = 0;
    st.destroyedIdx = -1;
    st.lasers = [];
    st.particles = [];
    st.floats = [];
    st.damageFlash = 0;
    st.shake = 0;

    unlockAudio();
    audio.setBossMode(false);
    if (soundEnabled) audio.startBGM();
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    audio.toggleSound(next);
    if (next) {
      audio.init();
      audio.resume();
      audio.startBGM();
    }
  };

  // Tap directly on a meteor in the space canvas
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    unlockAudio();
    if (lockedRef.current || isGameOver || isVictory) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const st = animRef.current;
    const px = ((e.clientX - rect.left) / rect.width) * st.w;
    const py = ((e.clientY - rect.top) / rect.height) * st.h;

    let bestIdx = -1;
    let bestDist = 42;
    optionsRef.current.forEach((_, idx) => {
      const lane = getLaneCoords(idx, st.w, st.h);
      const d = Math.hypot(px - lane.x, py - lane.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });

    if (bestIdx !== -1 && optionsRef.current[bestIdx]) {
      handleChooseOption(optionsRef.current[bestIdx], bestIdx);
    }
  };

  // --- SPACE CANVAS RENDER LOOP (Horizontal, lightweight for Android) ---
  useEffect(() => {
    const canvas = canvasRef.current;
    const box = containerRef.current;
    if (!canvas || !box) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = box.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const logicalH = 260;
      const logicalW = Math.max(290, Math.min(540, Math.round(logicalH * (rect.width / rect.height))));
      // Cap DPR at 1.5 to keep weak Android GPUs smooth at 60fps
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(logicalW * dpr);
      canvas.height = Math.round(logicalH * dpr);
      animRef.current.w = logicalW;
      animRef.current.h = logicalH;
    };

    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(box);

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const st = animRef.current;
      const W = st.w;
      const H = st.h;
      const dpr = canvas.width / W;
      const scen = scenariosData[scenarioIdxRef.current] || scenariosData[0];

      // Update animation timers
      st.shipY += (st.shipTargetY - st.shipY) * Math.min(1, dt * 11);
      st.shipRecoil = Math.max(0, st.shipRecoil - dt * 4);
      st.shipBoost = Math.max(0, st.shipBoost - dt * 3);
      st.hitPlayer = Math.max(0, st.hitPlayer - dt);
      st.damageFlash = Math.max(0, st.damageFlash - dt * 2.2);
      st.enemyHitFlash = Math.max(0, st.enemyHitFlash - dt);
      st.enemyDeadTimer = Math.max(0, st.enemyDeadTimer - dt);
      st.enemyAttackAnim = Math.max(0, st.enemyAttackAnim - dt);
      if (st.shake > 0) {
        st.shake *= 0.86;
        if (st.shake < 0.25) st.shake = 0;
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Screen shake
      if (st.shake > 0) {
        ctx.translate(
          (Math.random() - 0.5) * st.shake,
          (Math.random() - 0.5) * st.shake
        );
      }

      // 1. Deep Space Gradient Background
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      if (scen.type === "planet") {
        bgGrad.addColorStop(0, "#0b061d");
        bgGrad.addColorStop(1, "#221048");
      } else if (scen.type === "solar") {
        bgGrad.addColorStop(0, "#14070c");
        bgGrad.addColorStop(1, "#331411");
      } else if (scen.type === "crystal") {
        bgGrad.addColorStop(0, "#04161a");
        bgGrad.addColorStop(1, "#0b2e33");
      } else if (scen.type === "void") {
        bgGrad.addColorStop(0, "#090517");
        bgGrad.addColorStop(1, "#241236");
      } else {
        bgGrad.addColorStop(0, "#04081d");
        bgGrad.addColorStop(1, "#121a45");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Soft decorative planet / nebula glow in background
      ctx.fillStyle = scen.colorMain + "18";
      ctx.beginPath();
      ctx.arc(W * 0.34, H * 0.26, 68, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = scen.colorMain + "28";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(W * 0.34, H * 0.26, 94, 20, -0.25, 0, Math.PI * 2);
      ctx.stroke();

      // 2. Horizontal Scrolling Starfield
      const warpFactor = comboRef.current >= 3 ? 2.1 : 1.0;
      for (let i = 0; i < st.stars.length; i++) {
        const star = st.stars[i];
        star.x -= star.speed * warpFactor * (dt * 60);
        if (star.x < -6) {
          star.x = W + 4;
          star.y = Math.random() * H;
        }
        ctx.fillStyle = `rgba(255,255,255,${star.alpha})`;
        const stretch = warpFactor > 1.5 ? star.size * 3.5 : star.size;
        ctx.fillRect(star.x, star.y, stretch, star.size);
      }

      // Subtle horizon grid lines at very bottom
      ctx.strokeStyle = scen.colorMain + "14";
      ctx.lineWidth = 1;
      for (let y = H - 36; y < H; y += 12) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // 3. Space Desafinado / Boss Monster (top-right area)
      const isBoss = bossActiveRef.current;
      const enemyBaseX = W * 0.72;
      const enemyBaseY = 36;
      const atkShift = st.enemyAttackAnim > 0 ? Math.sin((1 - st.enemyAttackAnim / 0.35) * Math.PI) * 26 : 0;
      const enemyX = enemyBaseX - atkShift;
      const enemyY = enemyBaseY + Math.sin(now * 0.004) * 3.5;

      if (st.enemyDeadTimer <= 0) {
        const [cMain, cLight, cDark] = DESAFINADO_CORES[st.enemyColorIdx % DESAFINADO_CORES.length];
        ctx.save();
        ctx.translate(enemyX, enemyY);

        // Alien UFO saucer base
        ctx.fillStyle = isBoss ? "#450a0a" : "#1e1b4b";
        ctx.beginPath();
        ctx.ellipse(0, 10, isBoss ? 34 : 24, isBoss ? 10 : 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isBoss ? "#fbbf24" : cLight;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Lights on UFO rim
        const lightOffsets = isBoss ? [-20, -10, 0, 10, 20] : [-12, 0, 12];
        lightOffsets.forEach((lx, lIdx) => {
          ctx.fillStyle = (Math.floor(now / 220) + lIdx) % 2 === 0 ? "#fde047" : "#38bdf8";
          ctx.beginPath();
          ctx.arc(lx, 10, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });

        // Cute/fierce Desafinado body inside UFO dome
        const bodyW = isBoss ? 30 : 22;
        const bodyH = isBoss ? 22 : 17;
        ctx.fillStyle = st.enemyHitFlash > 0 ? "#ffffff" : isBoss ? "#ef4444" : cMain;
        drawRoundedRect(ctx, -bodyW / 2, -bodyH + 8, bodyW, bodyH, 6);
        ctx.fill();

        if (st.enemyHitFlash <= 0) {
          ctx.fillStyle = isBoss ? "#991b1b" : cDark;
          ctx.fillRect(-bodyW / 2 + 2, 3, bodyW - 4, 4);
        }

        // Eyes
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-7, -bodyH + 13, 5, 5);
        ctx.fillRect(2, -bodyH + 13, 5, 5);
        ctx.fillStyle = "#09090b";
        ctx.fillRect(-6, -bodyH + 14.5, 2.5, 3);
        ctx.fillRect(3, -bodyH + 14.5, 2.5, 3);

        // Glass dome over Desafinado
        ctx.fillStyle = "rgba(192,132,252,0.16)";
        ctx.strokeStyle = isBoss ? "rgba(251,191,36,0.7)" : "rgba(216,180,254,0.6)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 6, isBoss ? 22 : 16, Math.PI, 0);
        ctx.fill();
        ctx.stroke();

        // Boss crown or Desafinado music note antenna
        ctx.fillStyle = "#fde047";
        if (isBoss) {
          ctx.beginPath();
          ctx.moveTo(-10, -16);
          ctx.lineTo(-6, -24);
          ctx.lineTo(0, -18);
          ctx.lineTo(6, -24);
          ctx.lineTo(10, -16);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(7, -21, 2, 10);
          ctx.fillRect(3, -14, 6, 3.5);
          ctx.fillRect(7, -21, 5, 2.5);
        }

        ctx.restore();

        // Enemy HP Bar above it
        const barW = 72;
        const barX = enemyBaseX - barW / 2;
        const barY = 4;
        ctx.fillStyle = "rgba(2,6,23,0.75)";
        drawRoundedRect(ctx, barX, barY, barW, 8, 4);
        ctx.fill();
        const segW = (barW - 4) / Math.max(1, st.enemyMaxHp);
        for (let i = 0; i < st.enemyMaxHp; i++) {
          ctx.fillStyle = i < st.enemyHp ? (isBoss ? "#f59e0b" : "#f43f5e") : "#334155";
          ctx.fillRect(barX + 2 + i * segW, barY + 2, Math.max(2, segW - 2), 4);
        }
      }

      // 4. Four Cipher Meteors on the Right Half
      const currentOptions = optionsRef.current;
      for (let i = 0; i < currentOptions.length; i++) {
        if (st.destroyedIdx === i) continue;
        const opt = currentOptions[i];
        const pal = OPTION_PALETTE[i % 4];
        const lane = getLaneCoords(i, W, H);
        const bobY = Math.sin(now * 0.003 + i * 1.55) * 4.5;
        const mx = lane.x;
        const my = lane.y + bobY;
        const r = 22;

        ctx.save();
        ctx.translate(mx, my);

        // Outer soft halo
        ctx.beginPath();
        ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
        ctx.fillStyle = pal.glow;
        ctx.fill();

        // Meteor dark core
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.fill();

        // Vivid neon ring
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = pal.hex;
        ctx.stroke();

        // Subtle inner tech ring
        ctx.beginPath();
        ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.stroke();

        // Cipher text
        const fontSize = opt.cipher.length >= 5 ? 11 : opt.cipher.length >= 3 ? 13 : 16;
        ctx.fillStyle = "#ffffff";
        ctx.font = `900 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(opt.cipher, 0, 1);

        ctx.restore();
      }

      // 5. Lasers
      for (let i = st.lasers.length - 1; i >= 0; i--) {
        const l = st.lasers[i];
        l.progress += dt * 7.5;
        if (l.progress >= 1.15) {
          st.lasers.splice(i, 1);
          continue;
        }
        const headP = Math.min(1, l.progress);
        const tailP = Math.max(0, l.progress - 0.45);
        const x1 = l.x + (l.tx - l.x) * tailP;
        const y1 = l.y + (l.ty - l.y) * tailP;
        const x2 = l.x + (l.tx - l.x) * headP;
        const y2 = l.y + (l.ty - l.y) * headP;

        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = l.color;
        ctx.lineWidth = l.fromEnemy ? 6 : 7;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      }

      // 6. Student's Spaceship with Character Piloting in the Glass Cockpit!
      const drawShip = !(st.hitPlayer > 0 && Math.floor(now / 70) % 2 === 0);
      if (drawShip) {
        const hoverY = Math.sin(now * 0.0038) * 3.5;
        const shipX = 64 + st.shipBoost * 12 - st.shipRecoil * 10;
        const shipY = Math.max(76, Math.min(H - 30, st.shipY + hoverY));

        ctx.save();
        ctx.translate(shipX, shipY);

        // Animated Twin Thruster Flames (shooting left)
        const flameLen = (st.shipBoost > 0 ? 28 : 14) + Math.random() * 8;
        ctx.fillStyle = st.shipBoost > 0 ? "#38bdf8" : "#f97316";
        ctx.beginPath();
        ctx.moveTo(-24, -4);
        ctx.lineTo(-24 - flameLen, -1);
        ctx.lineTo(-24, 3);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-24, 5);
        ctx.lineTo(-24 - flameLen * 0.85, 8);
        ctx.lineTo(-24, 12);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo(-24, -2);
        ctx.lineTo(-24 - flameLen * 0.45, 0);
        ctx.lineTo(-24, 2);
        ctx.closePath();
        ctx.fill();

        // Top / Back Fin Wing
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = scen.colorMain;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-22, -4);
        ctx.lineTo(-32, -20);
        ctx.lineTo(-10, -14);
        ctx.lineTo(-4, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Cockpit Seat Interior (behind pilot)
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.ellipse(0, 2, 17, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // STUDENT CHARACTER PILOTING INSIDE COCKPIT (desenharBoneco facing right dir=3)
        ctx.save();
        ctx.beginPath();
        ctx.rect(-24, -30, 48, 34);
        ctx.clip();
        ctx.imageSmoothingEnabled = false;
        const pilotStep = st.shipBoost > 0 ? now / 55 : Math.sin(now / 450) * 0.25;
        desenharBoneco(ctx, visualVilaRef.current, -1, 17, 3, pilotStep, 1.38);
        ctx.restore();

        // Lower Ship Fuselage & Nose (drawn OVER pilot's lower torso so they sit inside the cockpit!)
        const hullGrad = ctx.createLinearGradient(-26, 2, 38, 18);
        hullGrad.addColorStop(0, "#1e293b");
        hullGrad.addColorStop(0.55, "#334155");
        hullGrad.addColorStop(1, "#0f172a");
        ctx.fillStyle = hullGrad;
        ctx.beginPath();
        ctx.moveTo(-26, 2);
        ctx.lineTo(14, 1);
        ctx.lineTo(38, 9);
        ctx.lineTo(16, 17);
        ctx.lineTo(-22, 16);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = scen.colorMain;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Neon side stripe on hull
        ctx.fillStyle = scen.colorMain;
        ctx.fillRect(-14, 7, 26, 3);

        // Glowing Laser Cannon Tip
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(38, 9, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Lower Front Wing
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.moveTo(-14, 12);
        ctx.lineTo(-26, 24);
        ctx.lineTo(0, 20);
        ctx.lineTo(6, 13);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = scen.colorMain;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Translucent Glass Canopy Dome OVER the pilot
        ctx.beginPath();
        ctx.ellipse(-1, 3, 20, 27, 0, Math.PI, 0);
        ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
        ctx.fill();
        ctx.strokeStyle = "rgba(125, 211, 252, 0.78)";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Curved White Specular Glare on Glass Dome
        ctx.beginPath();
        ctx.arc(-5, -4, 13, Math.PI * 1.12, Math.PI * 1.48);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.restore();
      }

      // 7. Particles
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx * (dt * 60);
        p.y += p.vy * (dt * 60);
        p.alpha -= p.decay * (dt * 60);
        if (p.alpha <= 0) {
          st.particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 8. Floating Score/Feedback Texts
      for (let i = st.floats.length - 1; i >= 0; i--) {
        const f = st.floats[i];
        f.y -= dt * 26;
        f.alpha -= dt * 1.15;
        if (f.alpha <= 0) {
          st.floats.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, Math.min(1, f.alpha));
        ctx.font = "900 12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#020617";
        ctx.fillText(f.text, f.x + 1, f.y + 1);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;

      // 9. Red Damage Vignette Flash
      if (st.damageFlash > 0) {
        ctx.fillStyle = `rgba(239, 68, 68, ${st.damageFlash * 0.32})`;
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, []);

  const activeModule = modulesData[moduleIndex] || modulesData[0];
  const activeScenario = scenariosData[scenarioIndex] || scenariosData[0];
  const currentMultiplier = calculateMultiplier(streakRef.current, moduleIndex, bossActive);
  const progressPct = Math.round(((notePos + (feedback?.isCorrect ? 1 : 0)) / Math.max(1, noteQueue.length)) * 100);

  const nameLen = activeTarget.name.length;
  const targetTitleSize =
    nameLen <= 6
      ? "text-2xl sm:text-3xl"
      : nameLen <= 14
      ? "text-lg sm:text-2xl"
      : "text-sm sm:text-lg";

  return (
    <div
      onPointerDown={unlockAudio}
      className="fixed inset-0 h-[100dvh] w-full overflow-hidden flex flex-col bg-gradient-to-br from-[#060a1e] via-[#0f1338] to-[#1a0d30] text-white font-sans select-none touch-none"
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
        paddingLeft: "env(safe-area-inset-left, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
      }}
    >
      {/* SLIM TOP BAR (max 40px -> h-9 = 36px) */}
      <header className="h-9 max-h-[40px] shrink-0 px-2.5 flex items-center justify-between gap-2 bg-slate-950/70 border-b border-white/10">
        {/* Left: Exit + Module pill */}
        <div className="flex items-center gap-2 min-w-0">
          {onClose && (
            <button
              type="button"
              onClick={() => {
                audio.stopBGM();
                audio.setBossMode(false);
                onClose();
              }}
              className="h-7 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-bold text-slate-100 flex items-center gap-1 cursor-pointer transition-transform shrink-0"
              aria-label="Voltar para a vila"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Vila</span>
            </button>
          )}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-indigo-500/20 border border-indigo-400/30 min-w-0">
            <span className="text-[11px] font-extrabold text-cyan-300 whitespace-nowrap">
              M{activeModule.id}
            </span>
            <span className="text-[11px] font-semibold text-indigo-100 truncate max-w-[120px] sm:max-w-[180px]">
              {activeModule.name.replace(/^Módulo \d+:\s*/, "")}
            </span>
          </div>
        </div>

        {/* Center: Score, Combo & Time */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/35">
            <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="text-xs font-mono font-black text-white tabular-nums">
              {score.toLocaleString("pt-BR")}
            </span>
          </div>

          {combo > 1 && (
            <div className="flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/45 text-amber-200">
              <Zap className="w-3 h-3 text-amber-300" />
              <span className="text-[11px] font-mono font-black">x{combo}</span>
            </div>
          )}

          <div className="hidden sm:flex items-center px-2 py-0.5 rounded-full bg-white/10 text-[11px] font-mono font-bold text-slate-200 tabular-nums">
            ⏱ {formatTime(elapsedSec)}
          </div>
        </div>

        {/* Right: Lives & Sound */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1" aria-label={`${lives} vidas restantes`}>
            {[1, 2, 3].map((idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 transition-transform duration-200 ${
                  idx <= lives
                    ? "fill-rose-500 text-rose-400 scale-100"
                    : "fill-slate-800 text-slate-700 scale-90 opacity-50"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleToggleSound}
            className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
              soundEnabled
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/35"
                : "bg-white/10 text-slate-400 border border-white/10"
            }`}
            aria-label={soundEnabled ? "Silenciar som" : "Ativar som"}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* MAIN HORIZONTAL TWO-COLUMN ARENA */}
      <main className="flex-1 min-h-0 flex flex-row gap-2.5 p-2 overflow-hidden">
        {/* LEFT COLUMN (~52%): SPACE BATTLE CANVAS WITH PILOT */}
        <div
          ref={containerRef}
          className="relative w-[52%] h-full min-h-0 rounded-2xl overflow-hidden bg-[#040718] ring-1 ring-cyan-400/25 shadow-lg"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            className="block w-full h-full cursor-pointer touch-none"
          />

          {/* Compact Sector / Boss Pill on Top-Left of Space Scene */}
          <div className="pointer-events-none absolute top-2 left-2 flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-slate-950/75 text-cyan-200 border border-cyan-400/30">
              {bossActive ? "👾 CHEFÃO!" : `🌌 ${activeScenario.name}`}
            </span>
          </div>

          {/* Compact Multiplier Pill on Bottom-Left of Space Scene */}
          <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-950/75 text-amber-300 border border-amber-400/30">
              ⚡ {currentMultiplier.toFixed(1)}x
            </span>
            <span className="sm:hidden px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-950/75 text-slate-200 border border-white/10 tabular-nums">
              {formatTime(elapsedSec)}
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN (~48%): QUESTION CARD + 4 BIG THUMB BUTTONS */}
        <div className="w-[48%] h-full min-h-0 flex flex-col gap-2">
          {/* CHALLENGE QUESTION CARD */}
          <div className="shrink-0 rounded-2xl bg-gradient-to-br from-indigo-950/90 via-slate-900/90 to-cyan-950/80 border border-cyan-400/30 px-3 py-2 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                Qual é a cifra? ({notePos + 1}/{noteQueue.length})
              </span>

              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  audio.playChord(activeTarget.frequencies, 0.9);
                }}
                className="px-2 py-0.5 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 active:scale-95 border border-cyan-400/40 text-[10px] font-bold text-cyan-200 cursor-pointer transition-transform shrink-0"
              >
                🔊 Ouvir
              </button>
            </div>

            {/* Target Note/Chord Name */}
            <div className="flex items-center justify-between gap-2 min-h-[34px]">
              <h2 className={`${targetTitleSize} font-black tracking-tight text-white leading-tight truncate`}>
                {activeTarget.name}
              </h2>
            </div>

            {/* Feedback line OR thin progress bar */}
            {feedback ? (
              <div
                className={`mt-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold truncate ${
                  feedback.isCorrect
                    ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                    : "bg-rose-500/25 text-rose-200 border border-rose-400/40"
                }`}
              >
                {feedback.isCorrect ? "✓ " : "✕ "}
                {feedback.label}
              </div>
            ) : (
              <div className="mt-1.5 w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 transition-all duration-300"
                  style={{ width: `${Math.max(8, progressPct)}%` }}
                />
              </div>
            )}
          </div>

          {/* 4 LARGE CIPHER OPTION BUTTONS (2x2 GRID, min-h-[56px]) */}
          <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-2">
            {options.map((opt, idx) => {
              const pal = OPTION_PALETTE[idx % 4];
              const isChosen = feedback?.chosenCipher === opt.cipher;
              const isRightReveal = feedback && !feedback.isCorrect && opt.cipher === feedback.correctCipher;

              let stateClasses = `bg-gradient-to-br ${pal.btn}`;
              if (isChosen && feedback?.isCorrect) {
                stateClasses =
                  "bg-gradient-to-br from-emerald-500 to-green-600 border-emerald-300 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)] scale-[1.02]";
              } else if (isChosen && feedback && !feedback.isCorrect) {
                stateClasses =
                  "bg-gradient-to-br from-rose-600 to-red-700 border-rose-300 text-white shadow-[0_0_20px_rgba(244,63,94,0.45)]";
              } else if (isRightReveal) {
                stateClasses =
                  "bg-gradient-to-br from-emerald-600/80 to-green-700/80 border-emerald-300 text-white";
              }

              const cipherFontSize =
                opt.cipher.length >= 5
                  ? "text-xl sm:text-2xl"
                  : opt.cipher.length >= 3
                  ? "text-2xl sm:text-3xl"
                  : "text-3xl sm:text-4xl";

              return (
                <button
                  key={`${opt.cipher}-${idx}`}
                  type="button"
                  onClick={() => handleChooseOption(opt, idx)}
                  className={`relative min-h-[56px] w-full h-full rounded-2xl border-2 flex items-center justify-center cursor-pointer active:scale-95 transition-all duration-100 shadow-md overflow-hidden ${stateClasses}`}
                >
                  {/* Color dot matching meteor on left canvas */}
                  <span
                    className={`absolute top-2 left-2.5 w-2.5 h-2.5 rounded-full ${pal.dot} opacity-90`}
                    aria-hidden="true"
                  />
                  <span className={`${cipherFontSize} font-mono font-black tracking-tight`}>
                    {opt.cipher}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* COMPACT LANDSCAPE GAME OVER / VICTORY OVERLAY */}
      {(isGameOver || isVictory) && (
        <div className="fixed inset-0 z-30 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="w-full max-w-lg rounded-3xl bg-gradient-to-br from-[#0f1738] via-[#131842] to-[#1e1038] border border-cyan-400/35 p-4 sm:p-5 shadow-2xl flex flex-row items-center gap-4">
            {/* Left summary column */}
            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 mb-1.5">
                {isVictory ? "🏆 Missão Completa" : "🚀 Fim de Jogo"}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                {isVictory ? "Mestre das Cifras!" : "Bom treino espacial!"}
              </h3>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-white/5 border border-white/10 p-2 text-center">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Pontos</div>
                  <div className="text-base font-mono font-black text-cyan-300">{score}</div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-2 text-center">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Combo</div>
                  <div className="text-base font-mono font-black text-amber-300">{maxCombo}x</div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-2 text-center">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Recorde</div>
                  <div className="text-base font-mono font-black text-emerald-300">{highScore}</div>
                </div>
              </div>
            </div>

            {/* Right action buttons */}
            <div className="w-40 sm:w-44 shrink-0 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleRestart}
                className="min-h-[56px] w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 active:scale-95 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-transform"
              >
                <RotateCcw className="w-4 h-4" />
                Jogar de Novo
              </button>
              {onClose && (
                <button
                  type="button"
                  onClick={() => {
                    audio.stopBGM();
                    audio.setBossMode(false);
                    onClose();
                  }}
                  className="min-h-[48px] w-full rounded-2xl bg-white/10 hover:bg-white/15 active:scale-95 border border-white/15 text-slate-100 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-transform"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Voltar à Vila
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
