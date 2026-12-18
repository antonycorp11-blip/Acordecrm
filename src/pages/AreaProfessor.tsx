import React, { useState, useEffect, useRef } from 'react';
import MelodiaBimanual from '../components/musiclass/MelodiaBimanual';
import FichaAula from '../components/musiclass/FichaAula';
import { baixarFichaPdf, nomeArquivoFicha, gerarArquivoFicha, enviarArquivoWhatsApp } from '../utils/fichaPdf';
import { lerCifra, normalizarNota, vozComOitava, lerNotacao, salvarNotacao, mostrarNota, type Notacao } from '../lib/acordes';
import EscritaMao from '../components/musiclass/EscritaMao';
import { useReactToPrint } from 'react-to-print';
import { getMediaStreamUrl, getGoogleDrivePreviewUrl } from '../utils/mediaUtils';
import { 
  Bell, 
  Home, 
  Users, 
  Calendar, 
  User, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  ChevronLeft,
  Save,
  Plus,
  Star, 
  Clock, 
  BookOpen, 
  Trophy, 
  PlusCircle, 
  Trash2, 
  Sparkles, 
  FileText, 
  Link2,
  LogOut,
  Music,
  Settings2,
  Mic,
  Volume2,
  Square,
  PenTool,
  CheckCircle,
  Flame,
  Video,
  Gamepad2,
  X,
  Eye,
  Search,
  Undo2,
  RotateCcw,
  Play,
  FolderOpen,
  Guitar,
  Drum,
  ListMusic,
  Library,
  Pencil,
  Copy,
  Upload,
  Scissors
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { OneSignalService } from '../services/OneSignalService';
import { toast } from 'sonner';
import { format, addMonths, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MusicEngine, ROOTS, CHORD_TYPES, EXTENSIONS, SCALES } from '../lib/musicEngine';
import { ChordVisualizer, DrumsVisualizer } from '../components/musiclass/ChordVisualizers';
import { MusiclassTools } from '../components/musiclass/MusiclassTools';
import { ChordRush } from '../components/jogos/ChordRush';
import { TriadeNinja } from '../components/jogos/TriadeNinja';
import MetronomeBird from '../components/jogos/metronome-flappy-bird/App';
import { RitmoPro } from '../components/jogos/ritmo-pro/App';
import { VoiceRush } from '../components/jogos/voice-rush/App';
import CifrasMusicais from '../components/jogos/cifras-musicais/App';
import { AvatarStore } from '../components/AvatarStore';
import { getPedagogicalSuggestion } from '../lib/pedagogicalAI';
import PerfilEstudanteModal, { resolveTrophyImage } from '../components/PerfilEstudanteModal';
import { AvatarPixel } from '../components/AvatarPixel';
import { FONTS, TILES } from '../utils/avatarAssets';

class MelodySynth {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  playNote(frequency: number, duration = 0.4) {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playNoteByName(noteName: string) {
    if (!/^[A-G]/.test(String(noteName || ''))) return; // pausa ("-") não toca
    const note = noteName.slice(0, -1);
    const octave = parseInt(noteName.slice(-1), 10) || 4;
    
    const baseFreqs: Record<string, number> = {
      'C': 261.63, 'C#': 277.18, 'Db': 277.18, 'D': 293.66, 'D#': 311.13, 'Eb': 311.13, 
      'E': 329.63, 'F': 349.23, 'F#': 369.99, 'Gb': 369.99, 'G': 392.00, 'G#': 415.30, 
      'Ab': 415.30, 'A': 440.00, 'A#': 466.16, 'Bb': 466.16, 'B': 493.88
    };
    
    const baseFreq = baseFreqs[note.toUpperCase()];
    if (!baseFreq) return;
    
    const factor = Math.pow(2, octave - 4);
    this.playNote(baseFreq * factor, 0.4);
  }
}

const melodySynth = new MelodySynth();

class DrumSynth {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  playKick(time: number) {
    this.init();
    if (!this.ctx) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.3);
    
    gain.gain.setValueAtTime(1, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
    
    osc.start(time);
    osc.stop(time + 0.3);
  }

  playSnare(time: number) {
    this.init();
    if (!this.ctx) return;
    
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.value = 1000;
    
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.7, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
    
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    
    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, time);
    
    oscGain.gain.setValueAtTime(0.5, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
    
    noise.start(time);
    noise.stop(time + 0.2);
    osc.start(time);
    osc.stop(time + 0.1);
  }

  playHihat(time: number) {
    this.init();
    if (!this.ctx) return;
    
    const bufferSize = this.ctx.sampleRate * 0.05;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    noise.start(time);
    noise.stop(time + 0.05);
  }

  playRimshot(time: number) {
    this.init();
    if (!this.ctx) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, time);
    osc.frequency.exponentialRampToValueAtTime(500, time + 0.08);
    
    gain.gain.setValueAtTime(0.5, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.08);
    
    osc.start(time);
    osc.stop(time + 0.08);
  }
}

const synth = new DrumSynth();

const translateNote = (note: string): string => {
  return note.replace(/[\d*]+$/, '');
};

// Helper para pegar os dias da semana atual (Segunda a Domingo)
const getWeekDays = (weekOffset = 0) => {
  const today = new Date();
  today.setDate(today.getDate() + (weekOffset * 7));
  const currentDay = today.getDay(); // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
  // Ajusta para que Segunda-feira seja o primeiro dia da semana (índice 0)
  const distance = currentDay === 0 ? -6 : 1 - currentDay;
  const monday = new Date(today);
  monday.setDate(today.getDate() + distance);

  const days = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    days.push(day);
  }
  return days;
};

// Helper para obter a data local de uma aula no formato yyyy-MM-dd de forma robusta
const getAulaLocalDateStr = (aula: any) => {
  if (!aula || !aula.data) return '';
  if (typeof aula.data === 'string') {
    return aula.data.substring(0, 10);
  }
  try {
    const d = new Date(aula.data);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  } catch (e) {
    return '';
  }
};

import { getStoredCache, setStoredCache, APP_RESUMED_EVENT, apiFetch } from '../services/apiClient';
import { useAppTheme } from '../utils/useAppTheme';
import '../styles/area-app.css';
const VisorAfinacaoApp = React.lazy(() => import('../components/visorAfinacao/VisorAfinacaoApp'));
import AccordLand from '../components/acordeland/AccordLand';
import JogoDaVila, { type RecompensaVila } from '../components/jogos/JogoDaVila';
import ArenaVila from '../components/jogos/ArenaVila';
import { registrarJogo } from '../lib/accordRecompensa';

export default function AreaProfessor() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const pdfRef = useRef<HTMLDivElement>(null);
  const [professorData, setProfessorData] = useState<any>(() => getStoredCache('professor_data', null));
  const [disponibilidade, setDisponibilidade] = useState<string[]>([]);
  const [salvandoDisponibilidade, setSalvandoDisponibilidade] = useState(false);
  const [diaOffset, setDiaOffset] = useState(0);
  const [aulasHoje, setAulasHoje] = useState<any[]>([]);
  const [alunosList, setAlunosList] = useState<any[]>(() => getStoredCache('professor_alunos', []));
  const [loading, setLoading] = useState(() => !professorData);
  const [showTools, setShowTools] = useState(false);
  
  // Modal de registro de aula existente (Musiclass)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAula, setSelectedAula] = useState<any>(null);
  
  // Estados do formulário de aula existente
  const [statusAula, setStatusAula] = useState('realizada');
  const [conteudo, setConteudo] = useState('');
  const [tarefaCasa, setTarefaCasa] = useState('');
  const [xpGanho, setXpGanho] = useState(10000);
  const [midias, setMidias] = useState<{ titulo: string; url: string }[]>([]);
  const [linkTitulo, setLinkTitulo] = useState('');
  const [linkUrl, setLinkUrl] = useState('');

  // Modal de criação de aula avulsa (Musiclass)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newAulaAlunoId, setNewAulaAlunoId] = useState('');
  const [newAulaData, setNewAulaData] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [newAulaHorario, setNewAulaHorario] = useState(format(new Date(), 'HH:mm'));
  const [newAulaCurso, setNewAulaCurso] = useState('Piano');
  const [newAulaStatus, setNewAulaStatus] = useState('realizada');
  const [newAulaConteudo, setNewAulaConteudo] = useState('');
  const [newAulaTarefa, setNewAulaTarefa] = useState('');
  const [newAulaXp, setNewAulaXp] = useState(10000);
  const [newAulaMidias, setNewAulaMidias] = useState<{ titulo: string; url: string }[]>([]);
  const [newLinkTitulo, setNewLinkTitulo] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  // Estados de navegação e Modo Apresentação do Professor
  const [showAccordLand, setShowAccordLand] = useState(false);
  const [visorAberto, setVisorAberto] = useState(false);
  const [activeProfessorTab, setActiveProfessorTab] = useState<'home' | 'jogos' | 'agenda' | 'perfil' | 'playground' | 'ranking' | 'alunos'>('home');
  const [studentSection, setStudentSection] = useState<'fichas' | 'treinos'>('fichas');
  const { theme, choice, setTheme } = useAppTheme();
  const [isPresentationOpen, setIsPresentationOpen] = useState(false);

  const [doublePointsGame, setDoublePointsGame] = useState<string | null>(null);

  // Estados dos Jogos
  const [showAvatarStore, setShowAvatarStore] = useState(false);
  const [isPlayingAcordeGenius, setIsPlayingAcordeGenius] = useState(false);
  const [isPlayingChordRush, setIsPlayingChordRush] = useState(false);
  const [isPlayingTriadeNinja, setIsPlayingTriadeNinja] = useState(false);
  const [isPlayingMetronomeBird, setIsPlayingMetronomeBird] = useState(false);
  const [isPlayingRitmoPro, setIsPlayingRitmoPro] = useState(false);
  const [isPlayingVoiceRush, setIsPlayingVoiceRush] = useState(false);
  const [isPlayingCifrasMusicais, setIsPlayingCifrasMusicais] = useState(false);

  // Accord Land: os personagens abrem cada jogo direto; ao sair do jogo, volta para a vila
  const [voltarVila, setVoltarVila] = useState(false);
  const [jogoDaVila, setJogoDaVila] = useState<string | null>(null);
  const [recompensaVila, setRecompensaVila] = useState<RecompensaVila | null>(null);
  const recompensaRegistrada = useRef(false);
  const registrarSeVila = (jogo: string, pontos: number) => {
    if (jogoDaVila !== jogo || recompensaRegistrada.current) return;
    recompensaRegistrada.current = true;
    setRecompensaVila(registrarJogo(jogo, pontos));
  };
  const fecharJogoDaVila = (fechar: (aberto: boolean) => void) => {
    fechar(false);
    setJogoDaVila(null);
    setRecompensaVila(null);
  };
  const abrirDaVila = (acao: string) => {
    setShowAccordLand(false);
    const jogos: Record<string, (v: boolean) => void> = {
      metrobird: setIsPlayingMetronomeBird, ritmopro: setIsPlayingRitmoPro, chordrush: setIsPlayingChordRush,
      triadeninja: setIsPlayingTriadeNinja, acordegenius: setIsPlayingAcordeGenius, cifras: setIsPlayingCifrasMusicais, voicerush: setIsPlayingVoiceRush,
    };
    if (jogos[acao]) { setJogoDaVila(acao); setRecompensaVila(null); recompensaRegistrada.current = false; if (acao === 'acordegenius') startGeniusGame(); setActiveProfessorTab('jogos'); jogos[acao](true); setVoltarVila(true); }
    else { setActiveProfessorTab('jogos'); }
  };
  const algumJogoAberto = isPlayingAcordeGenius || isPlayingChordRush || isPlayingTriadeNinja || isPlayingRitmoPro || isPlayingVoiceRush || isPlayingMetronomeBird || isPlayingCifrasMusicais;
  useEffect(() => {
    if (voltarVila && !algumJogoAberto) { setVoltarVila(false); setShowAccordLand(true); }
  }, [voltarVila, algumJogoAberto]);
  const [geniusState, setGeniusState] = useState<'idle' | 'playback' | 'playing' | 'gameover'>('idle');
  const [geniusSequence, setGeniusSequence] = useState<number[]>([]);
  const [geniusUserSequence, setGeniusUserSequence] = useState<number[]>([]);
  const [geniusScore, setGeniusScore] = useState(0);
  const [geniusActivePad, setGeniusActivePad] = useState<number | null>(null);

  const acordeCoins = Number(professorData?.acorde_coins) || Number(professorData?.xp) || 0;
  const avatarInventory = Array.isArray(professorData?.avatar_inventory) ? professorData.avatar_inventory : [];

  const handleAddXp = async (pontosGanhos: number, jogo: string) => {
    try {
      const response = await fetch('/api/gamificacao/add-xp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('acorde_token')}`
        },
        body: JSON.stringify({ pontos: pontosGanhos, jogo })
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error);

      setProfessorData((prev: any) => ({ ...prev, xp: data.novoXp, acorde_coins: data.novasMoedas }));
      toast.success(`✨ +${data.finalPontos || pontosGanhos} Acorde Coins (${jogo})!`);
    } catch (err: any) {
      console.error(err);
      toast.error('Erro ao salvar pontos!');
    }
  };

  const handleSpendXp = async (preco: number, itemId: string) => {
    try {
      const response = await fetch('/api/gamificacao/spend-xp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('acorde_token')}`
        },
        body: JSON.stringify({ preco, item_id: itemId })
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error);

      setProfessorData((prev: any) => ({ 
        ...prev, 
        acorde_coins: data.novasMoedas, 
        avatar_inventory: data.inventory || [...(prev?.avatar_inventory || []), itemId] 
      }));
      toast.success('Item comprado com sucesso! Ele já está no seu Armário.');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Erro ao comprar item!');
    }
  };

  // Histórico Financeiro
  const [isFinanceiroModalOpen, setIsFinanceiroModalOpen] = useState(false);

  // Estados do God Mode (Antony)
  const [godModeActive, setGodModeActive] = useState(false);
  const [godModeJogosXp, setGodModeJogosXp] = useState(false);
  const [godModeSelectedAluno, setGodModeSelectedAluno] = useState('');
  const [godModeAmount, setGodModeAmount] = useState('');
  const [godModeLoading, setGodModeLoading] = useState(false);

  // Estados do Ranking e Conquistas
  const [rankingData, setRankingData] = useState<any[]>([]);
  const [conquistasList, setConquistasList] = useState<any[]>([]);
  const [solicitacoesList, setSolicitacoesList] = useState<any[]>([]);
  const [loadingRanking, setLoadingRanking] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assignData, setAssignData] = useState({ aluno_id: '', conquista_id: '' });
  const [agendaCompleta, setAgendaCompleta] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAgendaStatus, setFilterAgendaStatus] = useState<'todas' | 'pendente' | 'realizada' | 'falta_aluno'>('todas');
  const [selectedWeekDay, setSelectedWeekDay] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [agendaWeekOffset, setAgendaWeekOffset] = useState<number>(0);

  const handleMudarSemana = (offsetDiff: number) => {
    setAgendaWeekOffset(prevOffset => {
      const newOffset = prevOffset + offsetDiff;
      const newDays = getWeekDays(newOffset);
      try {
        const oldDays = getWeekDays(prevOffset);
        const oldIndex = oldDays.findIndex(d => format(d, 'yyyy-MM-dd') === selectedWeekDay);
        if (oldIndex >= 0 && oldIndex < 7) {
          setSelectedWeekDay(format(newDays[oldIndex], 'yyyy-MM-dd'));
        } else {
          setSelectedWeekDay(format(newDays[0], 'yyyy-MM-dd'));
        }
      } catch (e) {
        setSelectedWeekDay(format(newDays[0], 'yyyy-MM-dd'));
      }
      return newOffset;
    });
  };

  // NOVOS ESTADOS ADICIONADOS PARA NOTIFICAÇÕES E TREINOS E HISTÓRICO
  const [selectedAlunoHistorico, setSelectedAlunoHistorico] = useState<{ id: string; nome: string } | null>(null);
  const [abaHistoricoAluno, setAbaHistoricoAluno] = useState<'fichas' | 'treinos'>('fichas');
  const [instrumentoTreino, setInstrumentoTreino] = useState('');
  const [historicoAulas, setHistoricoAulas] = useState<any[]>([]);
  const [isHistoricoModalOpen, setIsHistoricoModalOpen] = useState(false);
  const [loadingHistorico, setLoadingHistorico] = useState(false);

  // Perfil Estudante Modal
  const [isAlunoModalOpen, setIsAlunoModalOpen] = useState(false);
  const [selectedAluno, setSelectedAluno] = useState<any | null>(null);

  const [notificacoes, setNotificacoes] = useState<any[]>([]);
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);

  const [treinosAlunos, setTreinosAlunos] = useState<any[]>([]);
  const [loadingTreinos, setLoadingTreinos] = useState(false);
  const [selectedTreinoVideo, setSelectedTreinoVideo] = useState<string | null>(null);
  const [isTreinoVideoModalOpen, setIsTreinoVideoModalOpen] = useState(false);
  const [searchTreino, setSearchTreino] = useState('');
  const [buscaFichas, setBuscaFichas] = useState('');
  const [isCheckinConfirmModalOpen, setIsCheckinConfirmModalOpen] = useState(false);
  const [checkinConfirmData, setCheckinConfirmData] = useState<any>(null);
  // Estados Ricos do Musiclass compartilhados
  const [mcChords, setMcChords] = useState<any[]>([]);
  const [mcScales, setMcScales] = useState<any[]>([]);
  const [mcExercises, setMcExercises] = useState<any[]>([]);
  const [mcRecordings, setMcRecordings] = useState<any[]>([]);
  const [mcTablatures, setMcTablatures] = useState<any[]>([]);
  const [mcDrums, setMcDrums] = useState<any[]>([]);
  const [mcMelody, setMcMelody] = useState<any[]>([]);
  const [mcImages, setMcImages] = useState<string[]>([]);
  const [mcChecklist, setMcChecklist] = useState<string[]>([]);
  const [mcChecklistInput, setMcChecklistInput] = useState('');
  const [melodyPhrases, setMelodyPhrases] = useState<string[][]>([]); // frases da melodia atual
  const [showMelodyPhrases, setShowMelodyPhrases] = useState<boolean>(false);
  const [mcActiveTab, setMcActiveTab] = useState<'geral' | 'acordes' | 'escalas' | 'tablatura' | 'bateria' | 'exercicios' | 'studio' | 'melodia'>('geral');
  const [showFichaChoice, setShowFichaChoice] = useState(false);
  const [loadingUltimaAula, setLoadingUltimaAula] = useState(false);

  // Novos estados do Musiclass v2
  const [currentGroupName, setCurrentGroupName] = useState('INTRO');
  const [newMelodyName, setNewMelodyName] = useState('SOLO PRINCIPAL');
  const [newMelodyNotes, setNewMelodyNotes] = useState<string[]>([]);
  // Mão esquerda: para cada nota da direita, as notas da esquerda tocadas junto (ficam em cima)
  const [newMelodyLeft, setNewMelodyLeft] = useState<string[][]>([]);
  const [melodyPhrasesLeft, setMelodyPhrasesLeft] = useState<string[][][]>([]);
  const [melodyHand, setMelodyHand] = useState<'direita' | 'esquerda'>('direita');
  const [leftTarget, setLeftTarget] = useState<number | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedBeatTablatura, setSelectedBeatTablatura] = useState<{ strIdx: number, beat: number } | null>(null);

  // Estados para montadores de acordes personalizados v2
  const [isKeyboardCustomModalOpen, setIsKeyboardCustomModalOpen] = useState(false);
  const [customTecladoName, setCustomTecladoName] = useState('C');
  const [customTecladoActiveKeys, setCustomTecladoActiveKeys] = useState<number[]>([]);

  // Biblioteca de Materiais Salvos
  const [materiaisSalvos, setMateriaisSalvos] = useState<any[]>([]);
  const [showBibliotecaModal, setShowBibliotecaModal] = useState<'tablatura' | 'melodia' | null>(null);

  const fetchMateriaisSalvos = async (tipo: string) => {
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/materiais-salvos?tipo=${tipo}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setMateriaisSalvos(await res.json());
    } catch(e) { console.error(e); }
  };

  const deleteMaterialSalvo = async (id: number) => {
    if (!confirm('Deseja realmente deletar este material salvo da sua biblioteca?')) return;
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/materiais-salvos/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        setMateriaisSalvos(prev => prev.filter(m => m.id !== id));
        toast.success('Deletado da biblioteca.');
      }
    } catch(e) {}
  };

  const [isGuitarCustomModalOpen, setIsGuitarCustomModalOpen] = useState(false);
  const [customGuitarName, setCustomGuitarName] = useState('C');
  const [customGuitarStrings, setCustomGuitarStrings] = useState<{ fret: number | null, finger: number | null }[]>(
    Array(6).fill(null).map(() => ({ fret: 0, finger: null }))
  );
  
  // Estados para seleção de acorde
  const [selRoot, setSelRoot] = useState('C');
  const [selType, setSelType] = useState('maj');
  const [selExt, setSelExt] = useState('none');
  const [selBass, setSelBass] = useState('none');
  const [cifraDigitada, setCifraDigitada] = useState('');
  const [mcPlaygroundInstrument, setMcPlaygroundInstrument] = useState<string>('Teclado');
  
  // Estados para seleção de escala
  const [selScaleRoot, setSelScaleRoot] = useState('C');
  const [selScaleId, setSelScaleId] = useState('major');
  const [buscaEscala, setBuscaEscala] = useState('');

  // Estados de Tablatura Interativa
  const [newTabName, setNewTabName] = useState('RIFF PRINCIPAL');
  const [newTabMatrix, setNewTabMatrix] = useState<string[][]>(Array(6).fill(null).map(() => Array(32).fill('')));

  // Estados de Bateria Sequenciador
  const [newDrumName, setNewDrumName] = useState('BATIDA ANOS 80');
  const [newDrumBpm, setNewDrumBpm] = useState(120);
  const [newDrumMatrix, setNewDrumMatrix] = useState<boolean[][]>(Array(4).fill(null).map(() => Array(16).fill(false)));
  const [isPlayingDrum, setIsPlayingDrum] = useState(false);
  const [drumIntervalId, setDrumIntervalId] = useState<any>(null);
  const [drumCurrentStep, setDrumCurrentStep] = useState(0);
  // Cursor de passo ativo no sequenciador (0-15) — ao clicar num pad MPC, grava no cursor e avança
  const [selectedBeatStep, setSelectedBeatStep] = useState(0);

  // Estados para adicionar exercícios
  const [exTitle, setExTitle] = useState('');
  const [exDesc, setExDesc] = useState('');
  const [exPoints, setExPoints] = useState(50);

  // Estados de gravação de áudio e IA
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [studioLoading, setStudioLoading] = useState(false);
  const [isAILoading, setIsAILoading] = useState(false);


  const xp = Number(professorData?.xp) || 8450;
  const xpMax = 10000;
  const nivel = Math.floor(xp / 1000) + 1;
  const xpPct = Math.min(100, (xp / xpMax) * 100);
  const hoje = format(new Date(), "d 'de' MMM", { locale: ptBR }).toUpperCase();
  const todayDay = format(new Date(), 'dd');
  const todayMonth = format(new Date(), 'MMM', { locale: ptBR }).toUpperCase();

  const loadData = () => {
    Promise.all([
      apiFetch('/api/professores/me').then(r => r.ok ? r.json() : null).catch(() => null),
      // 12 meses para trás (fichas) e 12 para frente (agenda); antes pedia 2020-2030 e estourava o limite
      apiFetch(`/api/agenda?start=${format(subMonths(new Date(), 12), 'yyyy-MM-dd')}&end=${format(addMonths(new Date(), 12), 'yyyy-MM-dd')}`).then(r => r.ok ? r.json() : []).catch(() => []),
      apiFetch('/api/alunos').then(r => r.ok ? r.json() : []).catch(() => []),
      apiFetch('/api/gamificacao/config-dobro').then(r => r.ok ? r.json() : { success: false }).catch(() => ({ success: false }))
    ]).then(([me, agenda, alunos, configDobro]) => {
      if (me) {
        setProfessorData(me);
        setStoredCache('professor_data', me);
        if (me.disponibilidade && typeof me.disponibilidade === 'object' && !Array.isArray(me.disponibilidade)) {
          const dispArray: string[] = [];
          Object.entries(me.disponibilidade).forEach(([dia, horas]: [string, any]) => {
             if (Array.isArray(horas)) {
                horas.forEach((h: string) => dispArray.push(`${dia}-${h}`));
             }
          });
          setDisponibilidade(dispArray);
        } else if (Array.isArray(me.disponibilidade)) {
          setDisponibilidade(me.disponibilidade);
        }
      }
      if (alunos && Array.isArray(alunos)) {
        // Filtra alunos arquivados ou ativos, e verifica se o aluno tem vínculo com o professor logado
        const profId = me ? me.id : (professorData ? professorData.id : null);
        const sortedAlunos = alunos.filter((a: any) => {
          if (a.status === 'arquivado') return false;
          if (user?.role === 'admin') return true;
          if (!profId) return false;
          
          const ehMeuAluno = a.matriculas?.some((m: any) => Number(m.professor_id) === Number(profId));
          const naAgenda = agenda ? (Array.isArray(agenda) ? agenda : []).some((ag: any) => Number(ag.aluno_id) === Number(a.id) && Number(ag.professor_id) === Number(profId)) : false;
          
          return ehMeuAluno || naAgenda;
        }).sort((a: any, b: any) => (a.nome || '').localeCompare(b.nome || ''));
        setAlunosList(sortedAlunos);
        setStoredCache('professor_alunos', sortedAlunos);
      }
      
      if (agenda && Array.isArray(agenda)) {
        const profIdParaFiltro = me ? me.id : (professorData ? professorData.id : null);
        const sortedAgenda = agenda
          .filter((ag: any) => !profIdParaFiltro || Number(ag.professor_id) === Number(profIdParaFiltro))
          .sort((a: any, b: any) => {
            const dateCompare = (a.data || '').localeCompare(b.data || '');
            if (dateCompare !== 0) return dateCompare;
            return (a.horario || '').localeCompare(b.horario || '');
          });
        setAgendaCompleta(sortedAgenda);
        setStoredCache('professor_agenda', sortedAgenda);
      }
    })
    .catch(err => console.warn('[AreaProfessor] Erro ao carregar dados:', err))
    .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (agendaCompleta) {
      const baseDate = new Date();
      baseDate.setDate(baseDate.getDate() + diaOffset);
      const todayStr = format(baseDate, 'yyyy-MM-dd');
      
      const hojeAulas = agendaCompleta
        .filter((a: any) => getAulaLocalDateStr(a) === todayStr)
        .sort((a: any, b: any) => (a.horario || '').localeCompare(b.horario || ''));
        
      setAulasHoje(hojeAulas);
    }
  }, [agendaCompleta, diaOffset]);

  useEffect(() => {
    loadData();
    fetchSolicitacoes();
    fetchNotificacoes();
    fetchTreinos();

    // Fetch config dobro
    const token = localStorage.getItem('acorde_token');
    if (token) {
      fetch('/api/gamificacao/config-dobro', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => {
          if (data.success) setDoublePointsGame(data.doublePointsGame);
        }).catch(console.error);

      // Fetch God Mode status (Antony apenas)
      fetch('/api/godmode/status', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => {
          if (data && data.active) {
            setGodModeActive(true);
            setGodModeJogosXp(!!data.jogosXp);
          }
        }).catch(() => console.log('God Mode inativo para este perfil (esperado).'));
    }

    const handleResume = () => {
      loadData();
      fetchNotificacoes();
      fetchTreinos();
    };

    // Atualização em background de notificações de 30 em 30 segundos
    const timer = setInterval(() => {
      fetchNotificacoes();
    }, 30000);

    window.addEventListener(APP_RESUMED_EVENT, handleResume);
    return () => {
      clearInterval(timer);
      window.removeEventListener(APP_RESUMED_EVENT, handleResume);
    };
  }, []);

  const fetchNotificacoes = async () => {
    try {
      const token = localStorage.getItem('acorde_token');
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch('/api/notificacoes', { headers });
      if (res.ok) {
        const data = await res.json();
        setNotificacoes(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
    }
  };

  const marcarNotificacaoLida = async (notifId: number) => {
    try {
      const token = localStorage.getItem('acorde_token');
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch(`/api/notificacoes/${notifId}/lida`, {
        method: 'POST',
        headers
      });
      if (res.ok) {
        setNotificacoes(prev => prev.map(n => n.id === notifId ? { ...n, lida: true } : n));
        playRetroSound(880, 'triangle', 0.05); // som retrô de marcar como lido
      }
    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error);
    }
  };

  const limparNotificacoes = async () => {
    try {
      const token = localStorage.getItem('acorde_token');
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch('/api/notificacoes/limpar', {
        method: 'POST',
        headers
      });
      if (res.ok) {
        setNotificacoes([]);
        toast.success('Notificações limpas!');
        playSuccessSound();
      }
    } catch (error) {
      console.error('Erro ao limpar notificações:', error);
      toast.error('Erro ao limpar notificações.');
    }
  };

  const fetchTreinos = async () => {
    setLoadingTreinos(true);
    try {
      const token = localStorage.getItem('acorde_token');
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch('/api/treinos/prof', { headers });
      if (res.ok) {
        const data = await res.json();
        setTreinosAlunos(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Erro ao buscar treinos dos alunos:', error);
    } finally {
      setLoadingTreinos(false);
    }
  };

  const handleAbrirHistoricoAluno = async (alunoId: string | number, nomeAluno: string) => {
    setAbaHistoricoAluno('fichas');
    setInstrumentoTreino('');
    setSelectedAlunoHistorico({ id: String(alunoId), nome: nomeAluno });
    setIsHistoricoModalOpen(true);
    setLoadingHistorico(true);
    playRetroSound(523.25, 'triangle', 0.1); // som chiptune de clique de abertura
    try {
      const token = localStorage.getItem('acorde_token');
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch(`/api/alunos/${alunoId}/historico-aulas`, { headers });
      if (res.ok) {
        const data = await res.json();
        setHistoricoAulas(Array.isArray(data) ? data : []);
      } else {
        setHistoricoAulas([]);
      }
    } catch (error) {
      console.error('Erro ao buscar histórico de aulas:', error);
      setHistoricoAulas([]);
    } finally {
      setLoadingHistorico(false);
    }
  };

  useEffect(() => {
    const alunoId = searchParams.get('alunoTreino');
    if (!alunoId || !alunosList.length || isHistoricoModalOpen) return;
    const aluno = alunosList.find((a: any) => String(a.id) === alunoId);
    if (aluno) {
      setActiveProfessorTab('alunos'); setStudentSection('fichas');
      handleAbrirHistoricoAluno(aluno.id, aluno.nome);
      setAbaHistoricoAluno('treinos');
    }
    const next = new URLSearchParams(searchParams);
    next.delete('alunoTreino');
    setSearchParams(next, { replace: true });
  }, [alunosList, searchParams, isHistoricoModalOpen]);

  const fetchRanking = async () => {
    setLoadingRanking(true);
    try {
      const token = localStorage.getItem('acorde_token');
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch('/api/gamificacao/ranking', { headers });
      if (res.ok) {
        const data = await res.json();
        setRankingData(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error('Erro ao buscar ranking:', e);
    } finally {
      setLoadingRanking(false);
    }
  };

  const fetchConquistas = async () => {
    try {
      const token = localStorage.getItem('acorde_token');
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch('/api/gamificacao/conquistas', { headers });
      if (res.ok) {
        const data = await res.json();
        setConquistasList(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error('Erro ao buscar conquistas:', e);
    }
  };

  const playRetroSound = (frequency: number, type: 'sine' | 'triangle' | 'square' | 'sawtooth' = 'triangle', duration: number = 0.25) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
      
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.log('Audio not supported or disabled');
    }
  };

  const handleGeniusPadClick = (index: number) => {
    if (geniusState !== 'playing') return;
    
    // Play sound and light up
    const freqs = [329.63, 261.63, 220.00, 164.81]; // E4, C4, A3, E3
    playRetroSound(freqs[index], 'square', 0.2);
    setGeniusActivePad(index);
    setTimeout(() => setGeniusActivePad(null), 200);

    const newUserSeq = [...geniusUserSequence, index];
    setGeniusUserSequence(newUserSeq);

    // Check if wrong
    if (newUserSeq[newUserSeq.length - 1] !== geniusSequence[newUserSeq.length - 1]) {
      setGeniusState('gameover');
      registrarSeVila('acordegenius', geniusScore * 20);
      if (jogoDaVila) window.dispatchEvent(new CustomEvent('accordland_reacao', { detail: 'erro' }));
      playRetroSound(100, 'sawtooth', 0.5); // erro
      return;
    }

    // Check if sequence completed
    if (newUserSeq.length === geniusSequence.length) {
      setGeniusScore(s => s + 1);
      if (jogoDaVila) window.dispatchEvent(new CustomEvent('accordland_reacao', { detail: 'acerto' }));
      setGeniusState('playback');
      setTimeout(() => {
        const nextSeq = [...geniusSequence, Math.floor(Math.random() * 4)];
        setGeniusSequence(nextSeq);
        setGeniusUserSequence([]);
        playGeniusSequence(nextSeq);
      }, 1000);
    }
  };

  const playGeniusSequence = async (seq: number[]) => {
    setGeniusState('playback');
    const freqs = [329.63, 261.63, 220.00, 164.81];
    for (let i = 0; i < seq.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 400));
      const padIndex = seq[i];
      setGeniusActivePad(padIndex);
      playRetroSound(freqs[padIndex], 'square', 0.25);
      await new Promise(resolve => setTimeout(resolve, 300));
      setGeniusActivePad(null);
    }
    setGeniusState('playing');
  };

  const startGeniusGame = () => {
    setGeniusScore(0);
    setGeniusUserSequence([]);
    const firstSeq = [Math.floor(Math.random() * 4)];
    setGeniusSequence(firstSeq);
    playGeniusSequence(firstSeq);
  };

  const playSuccessSound = () => {
    playRetroSound(523.25, 'square', 0.15); // C5
    setTimeout(() => {
      playRetroSound(659.25, 'square', 0.25); // E5
    }, 120);
  };

  const playFailSound = () => {
    playRetroSound(220, 'sawtooth', 0.15); // A3
    setTimeout(() => {
      playRetroSound(146.83, 'sawtooth', 0.3); // D3
    }, 120);
  };

  const fetchSolicitacoes = async () => {
    try {
      const token = localStorage.getItem('acorde_token');
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch('/api/gamificacao/solicitacoes', { headers });
      if (res.ok) {
        const data = await res.json();
        setSolicitacoesList(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error('Erro ao buscar solicitações:', e);
    }
  };

  const handleRevisarSolicitacao = async (id: number, status: 'aprovada' | 'rejeitada') => {
    try {
      const token = localStorage.getItem('acorde_token');
      const headers = { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      
      const res = await fetch(`/api/gamificacao/solicitacoes/${id}/revisar`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ status })
      });
      
      if (res.ok) {
        if (status === 'aprovada') {
          playSuccessSound();
          toast.success('🏆 SOLICITAÇÃO APROVADA COM SUCESSO!');
        } else {
          playFailSound();
          toast.success('❌ Solicitação rejeitada.');
        }
        fetchSolicitacoes();
        fetchRanking(); // Atualiza o ranking, caso mude o XP
      } else {
        const errData = await res.json().catch(() => ({}));
        toast.error(errData.error || 'Erro ao processar solicitação');
      }
    } catch (err) {
      console.error(err);
      toast.error('Erro de conexão');
    }
  };

  const handleAssignConquista = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignData.aluno_id || !assignData.conquista_id) {
      toast.error('Preencha todos os campos!');
      return;
    }
    
    try {
      const token = localStorage.getItem('acorde_token');
      const headers = { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      
      const res = await fetch('/api/gamificacao/atribuir', {
        method: 'POST',
        headers,
        body: JSON.stringify(assignData)
      });
      
      if (res.ok) {
        toast.success('CONQUISTA ATRIBUÍDA COM SUCESSO! 🏆');
        setIsAssignModalOpen(false);
        setAssignData({ aluno_id: '', conquista_id: '' });
        fetchRanking(); // recarrega o ranking
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Erro ao atribuir conquista ❌');
      }
    } catch (err) {
      console.error(err);
      toast.error('Erro de conexão com o servidor ❌');
    }
  };

  const copiarUltimaAula = async (alunoId: string) => {
    if (!alunoId) return;
    setLoadingUltimaAula(true);
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch(`/api/alunos/${alunoId}/ultima-aula`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const ultimaAula = await res.json();
        if (ultimaAula) {
          let conteudoText = ultimaAula.conteudo || '';
          let tarefaCasaText = ultimaAula.tarefa_casa || '';
          let chords: any[] = [];
          let scales: any[] = [];
          let exercises: any[] = [];
          let recordings: any[] = [];
          let tablatures: any[] = [];
          let drums: any[] = [];
          let melody: any[] = [];
          let images: any[] = [];

          try {
            if (ultimaAula.conteudo && ultimaAula.conteudo.trim().startsWith('{') && ultimaAula.conteudo.trim().endsWith('}')) {
              const richData = JSON.parse(ultimaAula.conteudo);
              if (richData.isRich) {
                conteudoText = richData.conteudoText || '';
                tarefaCasaText = richData.tarefaCasaText || '';
                chords = richData.chords || [];
                scales = richData.scales || [];
                exercises = richData.exercises || [];
                recordings = richData.recordings || [];
                tablatures = richData.tablatures || [];
                drums = richData.drums || [];
                melody = richData.melody || [];
                images = richData.images || [];
              }
            }
          } catch (e) {
            console.error('Erro ao ler JSON rico da aula anterior:', e);
          }

          setConteudo(conteudoText);
          setTarefaCasa(tarefaCasaText);
          setMcChords(chords);
          setMcScales(scales);
          setMcExercises(exercises);
          setMcRecordings(recordings);
          setMcTablatures(tablatures);
          setMcDrums(drums);
          setMcMelody(melody);
          setMcImages(images);

          try {
            if (typeof ultimaAula.midias === 'string') {
              setMidias(JSON.parse(ultimaAula.midias));
            } else if (Array.isArray(ultimaAula.midias)) {
              setMidias(ultimaAula.midias);
            } else {
              setMidias([]);
            }
          } catch {
            setMidias([]);
          }

          toast.success('DADOS DA AULA ANTERIOR COPIADOS COM SUCESSO! 🔄');
        } else {
          toast.info('ESTE ALUNO NÃO POSSUI NENHUMA AULA ANTERIOR REALIZADA.');
        }
      } else {
        toast.error('ERRO AO BUSCAR AULA ANTERIOR.');
      }
    } catch (err) {
      console.error(err);
      toast.error('ERRO DE CONEXÃO.');
    } finally {
      setLoadingUltimaAula(false);
      setShowFichaChoice(false);
    }
  };

  // Lê a ficha guardada (JSON) e devolve um resumo legível
  const lerFicha = (conteudoBruto: string | null | undefined): any => {
    const txt = String(conteudoBruto || '').trim();
    if (txt.startsWith('{') && txt.endsWith('}')) {
      try { const r = JSON.parse(txt); if (r && r.isRich) return r; } catch { /* texto comum */ }
    }
    return { isRich: false, conteudoText: txt };
  };
  const resumoFicha = (aula: any) => {
    const r = lerFicha(aula.conteudo);
    const itens: string[] = [];
    if (r.chords?.length) itens.push(`🎸 Acordes: ${r.chords.map((c: any) => c.name || (c.isCustom ? (c.root || '') : (c.root || '') + (c.typeId === 'min' ? 'm' : c.typeId && !['maj', 'custom', 'cifra'].includes(c.typeId) ? c.typeId : '') + (c.bass && c.bass !== 'none' ? '/' + c.bass : ''))).slice(0, 10).join(', ')}`);
    if (r.melody?.length) itens.push(`🎹 Melodia: ${r.melody.length} trecho(s)`);
    if (r.scales?.length) itens.push(`🎼 Escalas: ${r.scales.map((x: any) => x.name || x.nome || [x.root, x.type].filter(Boolean).join(' ')).filter(Boolean).slice(0, 6).join(', ') || r.scales.length}`);
    if (r.tablatures?.length) itens.push(`🎶 Tablatura: ${r.tablatures.length} trecho(s)`);
    if (r.drums?.length) itens.push(`🥁 Ritmos: ${r.drums.length}`);
    if (r.exercises?.length) itens.push(`🏆 Desafios: ${r.exercises.map((x: any) => x.title || x.titulo).filter(Boolean).slice(0, 4).join(', ') || r.exercises.length}`);
    if (r.recordings?.length) itens.push(`🎙️ Áudios: ${r.recordings.length}`);
    return { texto: String(r.conteudoText || '').trim(), tarefa: String(r.tarefaCasaText || aula.tarefa_casa || '').trim(), itens };
  };

  // Coloca uma ficha antiga na aula que está sendo registrada (para repetir ou ajustar)
  const usarFichaAntiga = (aulaAntiga: any) => {
    const r = lerFicha(aulaAntiga.conteudo);
    setConteudo(r.conteudoText || '');
    setTarefaCasa(r.tarefaCasaText || aulaAntiga.tarefa_casa || '');
    setMcChords(r.chords || []);
    setMcScales(r.scales || []);
    setMcExercises(r.exercises || []);
    setMcRecordings(r.recordings || []);
    setMcTablatures(r.tablatures || []);
    setMcDrums(r.drums || []);
    setMcMelody(r.melody || []);
    setMcImages(r.images || []);
    setMcChecklist(r.checklist || []);
    try {
      const m = typeof aulaAntiga.midias === 'string' ? JSON.parse(aulaAntiga.midias) : aulaAntiga.midias;
      setMidias(Array.isArray(m) ? m : []);
    } catch { setMidias([]); }
    setShowFichaChoice(false);
    setMcActiveTab('geral');
    setIsHistoricoModalOpen(false);
    toast.success('Ficha copiada! Mude o que precisar e toque em Salvar ficha.');
  };

  const openRegistroModal = (aula: any) => {
    setSelectedAula(aula);
    setStatusAula(['realizada', 'pendente', 'confirmada', 'aguardando_confirmacao'].includes(aula.status) ? 'realizada' : aula.status);
    setXpGanho(Number(aula.xp_ganho) || 10000);

    // Se ficou um rascunho sem salvar (tela fechou sem querer), recupera
    let conteudoOrigem = aula.conteudo || '';
    let rascunhoRecuperado = false;
    try {
      const rasc = JSON.parse(localStorage.getItem(`acorde_rascunho_ficha_${aula.id}`) || 'null');
      if (rasc?.conteudo && rasc.conteudo !== aula.conteudo) { conteudoOrigem = rasc.conteudo; rascunhoRecuperado = true; }
    } catch { /* ignora */ }
    if (rascunhoRecuperado) toast.info('Recuperamos a ficha que você estava preenchendo. Confira e toque em Salvar ficha.');
    
    // Tenta decodificar dados ricos do Musiclass de dentro de conteudo
    let conteudoText = conteudoOrigem;
    let tarefaCasaText = aula.tarefa_casa || '';
    let chords: any[] = [];
    let scales: any[] = [];
    let exercises: any[] = [];
    let recordings: any[] = [];
    let tablatures: any[] = [];
    let drums: any[] = [];
    let melody: any[] = [];
    let images: any[] = [];
    let checklist: string[] = [];

    try {
      if (conteudoOrigem && conteudoOrigem.trim().startsWith('{') && conteudoOrigem.trim().endsWith('}')) {
        const richData = JSON.parse(conteudoOrigem);
        if (richData.isRich) {
          conteudoText = richData.conteudoText || '';
          tarefaCasaText = richData.tarefaCasaText || '';
          chords = richData.chords || [];
          scales = richData.scales || [];
          exercises = richData.exercises || [];
          recordings = richData.recordings || [];
          tablatures = richData.tablatures || [];
          drums = richData.drums || [];
          melody = richData.melody || [];
          images = richData.images || [];
          checklist = richData.checklist || [];
        }
      }
    } catch (e) {
      console.error('Erro ao ler JSON rico:', e);
    }

    setConteudo(conteudoText);
    setTarefaCasa(tarefaCasaText);
    setMcChords(chords);
    setMcScales(scales);
    setMcExercises(exercises);
    setMcRecordings(recordings);
    setMcTablatures(tablatures);
    setMcDrums(drums);
    setMcMelody(melody);
    setMcImages(images);
    setMcChecklist(checklist);
    setMcActiveTab('geral');
    
    try {
      if (typeof aula.midias === 'string') {
        setMidias(JSON.parse(aula.midias));
      } else if (Array.isArray(aula.midias)) {
        setMidias(aula.midias);
      } else {
        setMidias([]);
      }
    } catch {
      setMidias([]);
    }
    
    // Se a aula for pendente e não tiver conteúdo, oferece a escolha de cópia
    if (aula.status !== 'realizada' && !conteudoText && !rascunhoRecuperado) {
      setShowFichaChoice(true);
    } else {
      setShowFichaChoice(false);
    }
    
    setIsModalOpen(true);
  };

  const openPreviewModal = (aula: any) => {
    setSelectedAula(aula);
    
    let conteudoText = aula.conteudo || '';
    let tarefaCasaText = aula.tarefa_casa || '';
    let chords: any[] = [];
    let scales: any[] = [];
    let exercises: any[] = [];
    let recordings: any[] = [];
    let tablatures: any[] = [];
    let drums: any[] = [];
    let melody: any[] = [];
    let images: any[] = [];
    let checklist: string[] = [];

    try {
      if (aula.conteudo && aula.conteudo.trim().startsWith('{') && aula.conteudo.trim().endsWith('}')) {
        const richData = JSON.parse(aula.conteudo);
        if (richData.isRich) {
          conteudoText = richData.conteudoText || '';
          tarefaCasaText = richData.tarefaCasaText || '';
          chords = richData.chords || [];
          scales = richData.scales || [];
          exercises = richData.exercises || [];
          recordings = richData.recordings || [];
          tablatures = richData.tablatures || [];
          drums = richData.drums || [];
          melody = richData.melody || [];
          images = richData.images || [];
          checklist = richData.checklist || [];
        }
      }
    } catch (e) {
      console.error('Erro ao ler JSON rico:', e);
    }

    setConteudo(conteudoText);
    setTarefaCasa(tarefaCasaText);
    setMcChords(chords);
    setMcScales(scales);
    setMcExercises(exercises);
    setMcRecordings(recordings);
    setMcTablatures(tablatures);
    setMcDrums(drums);
    setMcMelody(melody);
    setMcImages(images);
    setMcChecklist(checklist);

    setIsPreviewOpen(true);
  };

  const handleAddLink = () => {
    if (!linkTitulo || !linkUrl) return;
    setMidias(prev => [...prev, { titulo: linkTitulo, url: linkUrl }]);
    setLinkTitulo('');
    setLinkUrl('');
  };

  const handleRemoveLink = (idx: number) => {
    setMidias(prev => prev.filter((_, i) => i !== idx));
  };

  // Funções de Música e Estúdio do Musiclass
  const handleSetDoublePoints = async (jogo: string | null) => {
    const token = localStorage.getItem('acorde_token');
    try {
      const res = await fetch('/api/gamificacao/config-dobro', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ jogo })
      });
      const data = await res.json();
      if (data.success) {
        setDoublePointsGame(data.doublePointsGame);
        toast.success(jogo ? `Pontos em dobro ativados para ${jogo}!` : 'Pontos em dobro desativados.');
      } else {
        toast.error(data.error || 'Erro ao configurar pontos em dobro.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Erro de conexão ao configurar pontos em dobro.');
    }
  };

  const handleAddChord = () => {
    const chordData = MusicEngine.generateChord(selRoot, selType, selExt);
    if (chordData) {
      const notes = chordData.notes;
      const notesWithBass = selBass !== 'none' ? [selBass, ...notes.filter(n => n !== selBass)] : notes;
      setMcChords(prev => [...prev, {
        root: selRoot,
        typeId: selType,
        extId: selExt,
        bass: selBass,
        notes: notesWithBass,
        isCustom: false,
        // Salva o instrumento de criação para renderizar o diagrama correto no preview/PDF
        instrument: mcPlaygroundInstrument,
        group: currentGroupName
      }]);
    }
  };

  const handleAddScale = () => {
    const scaleNotes = MusicEngine.generateScale(selScaleRoot, selScaleId);
    const scaleName = SCALES.find(s => s.id === selScaleId)?.name || 'Escala';
    if (scaleNotes) {
      setMcScales(prev => [...prev, {
        root: selScaleRoot,
        scaleId: selScaleId,
        scaleName,
        notes: scaleNotes
      }]);
    }
  };

  const handleAddExercise = () => {
    if (!exTitle.trim()) return;
    setMcExercises(prev => [...prev, {
      title: exTitle.toUpperCase(),
      description: exDesc.toUpperCase(),
      points: exPoints
    }]);
    setExTitle('');
    setExDesc('');
  };

  // Funções da Bateria Eletrônica Musiclass
  const togglePlayDrum = () => {
    if (isPlayingDrum) {
      if (drumIntervalId) {
        clearInterval(drumIntervalId);
      }
      setIsPlayingDrum(false);
      setDrumIntervalId(null);
      setDrumCurrentStep(0);
    } else {
      setIsPlayingDrum(true);
      let step = drumCurrentStep;
      
      const intervalTime = (60 / newDrumBpm) / 4 * 1000;
      
      const id = setInterval(() => {
        // Toca as peças
        // newDrumMatrix[0] -> Kick
        // newDrumMatrix[1] -> Snare
        // newDrumMatrix[2] -> Hihat
        // newDrumMatrix[3] -> Rimshot
        // Nota: as matrizes reativas usam cópias atuais, logo lemos o estado atualizado
        setNewDrumMatrix(current => {
          if (current[0][step]) synth.playKick(0);
          if (current[1][step]) synth.playSnare(0);
          if (current[2][step]) synth.playHihat(0);
          if (current[3][step]) synth.playRimshot(0);
          return current;
        });
        
        setDrumCurrentStep(step);
        step = (step + 1) % 16;
      }, intervalTime);
      
      setDrumIntervalId(id);
    }
  };

  useEffect(() => {
    return () => {
      if (drumIntervalId) clearInterval(drumIntervalId);
    };
  }, [drumIntervalId]);

  const handleAddDrum = () => {
    if (!newDrumName.trim()) return;
    setMcDrums(prev => [...prev, {
      name: newDrumName.toUpperCase(),
      bpm: newDrumBpm,
      matrix: JSON.parse(JSON.stringify(newDrumMatrix))
    }]);
    setNewDrumMatrix(Array(4).fill(null).map(() => Array(16).fill(false)));
    setNewDrumName('BATIDA DO RITMO');
    alert('Bateria gravada com sucesso na aula!');
  };

  // Funções de Tablatura Musiclass
  const handleAddTablature = () => {
    if (!newTabName.trim()) return;
    setMcTablatures(prev => [...prev, {
      name: newTabName.toUpperCase(),
      matrix: JSON.parse(JSON.stringify(newTabMatrix))
    }]);
    setNewTabMatrix(Array(6).fill(null).map(() => Array(16).fill('')));
    setNewTabName('NOVO SOLO/RIFF');
    alert('Tablatura registrada com sucesso na aula!');
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      let options = {};
      const safeIsTypeSupported = (mime: string) => {
        try {
          return typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(mime);
        } catch (e) {
          return false;
        }
      };

      // mp4 toca no iPhone e no Android; qualidade 48 kbps para caber ~12 min no limite de envio (4,5 MB)
      if (safeIsTypeSupported('audio/mp4')) {
        options = { mimeType: 'audio/mp4', audioBitsPerSecond: 48000 };
      } else if (safeIsTypeSupported('audio/webm;codecs=opus')) {
        options = { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 48000 };
      } else if (safeIsTypeSupported('audio/webm')) {
        options = { mimeType: 'audio/webm', audioBitsPerSecond: 48000 };
      }

      const recorder = new MediaRecorder(stream, options);
      const chunks: Blob[] = [];
      
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      
      recorder.onstop = async () => {
        const mime = recorder.mimeType || 'audio/webm';
        const ext = mime.includes('mp4') ? 'm4a' : 'webm';
        const audioBlob = new Blob(chunks, { type: mime });
        const file = new File([audioBlob], `gravacao_${Date.now()}.${ext}`, { type: mime });
        await uploadStudioFile(file);
      };
      
      setMediaRecorder(recorder);
      // start(1000): chunks são emitidos a cada 1s para garantir integridade do Blob no macOS/Safari
      recorder.start(1000);
      setIsRecording(true);
    } catch (err) {
      console.error('Erro ao acessar microfone:', err);
      alert('Não foi possível acessar o microfone. Verifique se concedeu permissões de áudio no seu navegador.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      mediaRecorder.stream.getTracks().forEach(t => t.stop());
    }
  };

  const uploadStudioFile = async (file: File) => {
    if (file.size > 4.4 * 1024 * 1024) {
      toast.error(`O áudio tem ${(file.size / 1024 / 1024).toFixed(1)} MB e o limite é 4,4 MB. Grave em partes menores (até uns 10 minutos cada).`);
      return;
    }
    setStudioLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const token = localStorage.getItem('acorde_token');
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      
      if (res.ok) {
        const data = await res.json();
        setMcRecordings(prev => [...prev, {
          name: file.name.toUpperCase(),
          url: data.url
        }]);
        toast.success('Áudio adicionado à ficha. Lembre de tocar em Salvar ficha no final.');
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(`Não foi possível enviar o áudio: ${err.error || (res.status === 413 ? 'arquivo grande demais' : 'erro no servidor')}.`);
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão ao enviar arquivo.');
    } finally {
      setStudioLoading(false);
    }
  };

  const handleGenerateAISuggestion = async (isAvulsa: boolean) => {
    const currentObjective = isAvulsa ? newAulaConteudo : conteudo;
    if (!currentObjective.trim()) {
      alert('Por favor, descreva um breve tema/objetivo no conteúdo trabalhado antes de usar a IA.');
      return;
    }
    
    setIsAILoading(true);
    try {
      const selectedStudentObj = alunosList.find(a => a.id === (isAvulsa ? newAulaAlunoId : selectedAula?.aluno_id));
      const instrument = selectedStudentObj?.curso_ativo || selectedAula?.curso_nome || 'Instrumento';
      const level = selectedStudentObj?.nivel || 'Iniciante';
      
      const suggestion = await getPedagogicalSuggestion(instrument, level, currentObjective);
      if (isAvulsa) {
        setNewAulaConteudo(prev => prev + '\n\n' + suggestion);
      } else {
        setConteudo(prev => prev + '\n\n' + suggestion);
      }
    } catch (e) {
      console.error(e);
      alert('Erro ao gerar sugestão com IA.');
    } finally {
      setIsAILoading(false);
    }
  };

  const [gerandoPdfFicha, setGerandoPdfFicha] = useState(false);
  const [enviandoWhats, setEnviandoWhats] = useState(false);

  const [salvandoFicha, setSalvandoFicha] = useState(false);

  const montarFichaRica = () => JSON.stringify({
    isRich: true,
    conteudoText: conteudo,
    tarefaCasaText: tarefaCasa,
    chords: mcChords,
    scales: mcScales,
    exercises: mcExercises,
    recordings: mcRecordings,
    tablatures: mcTablatures,
    drums: mcDrums,
    melody: mcMelody,
    images: mcImages,
    checklist: mcChecklist
  });

  // Rascunho automático: se a tela fechar sem querer, nada se perde
  const chaveRascunho = (aula: any) => aula ? `acorde_rascunho_ficha_${aula.id}` : '';
  useEffect(() => {
    if (!isModalOpen || !selectedAula) return;
    const t = setTimeout(() => {
      try {
        if (conteudo || tarefaCasa || mcChords.length || mcMelody.length || mcScales.length || mcTablatures.length || mcDrums.length || mcExercises.length) {
          localStorage.setItem(chaveRascunho(selectedAula), JSON.stringify({ conteudo: montarFichaRica(), salvoEm: Date.now() }));
        }
      } catch { /* armazenamento cheio ou bloqueado */ }
    }, 600);
    return () => clearTimeout(t);
  }, [isModalOpen, selectedAula, conteudo, tarefaCasa, mcChords, mcScales, mcExercises, mcRecordings, mcTablatures, mcDrums, mcMelody, mcImages, mcChecklist]);

  const normalizarLink = (u: string) => {
    const t = String(u || '').trim();
    if (!t) return '';
    return /^https?:\/\//i.test(t) ? t : `https://${t}`;
  };

  const salvarDiarioAula = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAula || salvandoFicha) return;
    // Só salva quando o professor toca no botão "Salvar ficha" (ou aperta Enter fora de um campo de texto)
    const submitter = (e.nativeEvent as any)?.submitter as HTMLElement | null | undefined;
    if (submitter && submitter.getAttribute('data-salvar-ficha') !== 'sim') return;

    if (statusAula === 'realizada' && !conteudo.trim() && !tarefaCasa.trim() && mcChords.length === 0 && mcMelody.length === 0 && mcScales.length === 0 && mcTablatures.length === 0 && mcDrums.length === 0) {
      toast.error('Escreva o que foi visto na aula ou adicione algum conteúdo antes de salvar.');
      setMcActiveTab('geral');
      return;
    }

    const richContent = montarFichaRica();
    const isExperimental = selectedAula.type === 'experimental';
    // Link digitado mas não adicionado: entra junto ao salvar
    const linkPendente = normalizarLink(linkUrl);
    const midiasFinal = linkPendente ? [...midias, { titulo: linkTitulo.trim() || 'Link da aula', url: linkPendente }] : midias;
    if (linkPendente) { setMidias(midiasFinal); setLinkUrl(''); setLinkTitulo(''); }
    const body: any = isExperimental
      ? { status: statusAula, type: 'experimental' }
      : { status: statusAula, conteudo: richContent, tarefa_casa: tarefaCasa, midias: midiasFinal, xp_ganho: xpGanho };

    setSalvandoFicha(true);
    try {
      const res = await apiFetch(`/api/aulas/${selectedAula.originalId || selectedAula.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        // Atualiza a agenda na hora, para a ficha aparecer certa ao reabrir
        setAgendaCompleta((prev: any[]) => prev.map((a: any) => a.id === selectedAula.id
          ? { ...a, status: statusAula, ...(isExperimental ? {} : { conteudo: richContent, tarefa_casa: tarefaCasa, midias: midiasFinal, xp_ganho: xpGanho }) }
          : a));
        try { localStorage.removeItem(chaveRascunho(selectedAula)); } catch { /* ignora */ }
        toast.success(statusAula === 'realizada' ? 'Aula registrada e ficha salva ✓' : 'Presença salva ✓');
        setIsModalOpen(false);
        loadData();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(`Não foi possível salvar a ficha: ${err.error || 'erro no servidor'}. Seus dados continuam na tela.`);
      }
    } catch (err) {
      console.error(err);
      toast.error('Sem internet no momento. Seus dados continuam na tela; tente salvar de novo.');
    } finally {
      setSalvandoFicha(false);
    }
  };


  // Funções para criar nova aula avulsa do zero
  const handleAddNewLink = () => {
    if (!newLinkTitulo || !newLinkUrl) return;
    setNewAulaMidias(prev => [...prev, { titulo: newLinkTitulo, url: newLinkUrl }]);
    setNewLinkTitulo('');
    setNewLinkUrl('');
  };

  const handleRemoveNewLink = (idx: number) => {
    setNewAulaMidias(prev => prev.filter((_, i) => i !== idx));
  };

  const openCreateModal = () => {
    setNewAulaAlunoId('');
    setNewAulaConteudo('');
    setNewAulaTarefa('');
    setNewAulaMidias([]);
    setNewAulaXp(50);
    setNewAulaStatus('realizada');
    
    // Limpar estados ricos
    setMcChords([]);
    setMcScales([]);
    setMcExercises([]);
    setMcRecordings([]);
    setMcTablatures([]);
    setMcDrums([]);
    setMcMelody([]);
    setMcImages([]);
    setMcChecklist([]);
    setMcActiveTab('geral');
    
    setIsCreateModalOpen(true);
  };

  const criarNovaAulaAvulsa = async (e: React.FormEvent) => {
    e.preventDefault();
    const submitterAvulsa = (e.nativeEvent as any)?.submitter as HTMLElement | null | undefined;
    if (submitterAvulsa && submitterAvulsa.getAttribute('data-salvar-ficha') !== 'sim') return;
    if (!newAulaAlunoId) {
      alert('Por favor, selecione um aluno.');
      return;
    }
    
    const richContent = JSON.stringify({
      isRich: true,
      conteudoText: newAulaConteudo,
      tarefaCasaText: newAulaTarefa,
      chords: mcChords,
      scales: mcScales,
      exercises: mcExercises,
      recordings: mcRecordings,
      tablatures: mcTablatures,
      drums: mcDrums,
      melody: mcMelody,
      images: mcImages,
      checklist: mcChecklist
    });

    const token = localStorage.getItem('acorde_token');
    try {
      const res = await fetch('/api/aulas', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`, 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({
          aluno_id: newAulaAlunoId,
          data: newAulaData,
          horario: newAulaHorario,
          curso_nome: newAulaCurso,
          status: newAulaStatus,
          conteudo: richContent,
          tarefa_casa: newAulaTarefa,
          midias: newAulaMidias,
          xp_ganho: newAulaXp
        })
      });
      
      if (res.ok) {
        setIsCreateModalOpen(false);
        // Limpar os campos do formulário
        setNewAulaAlunoId('');
        setNewAulaConteudo('');
        setNewAulaTarefa('');
        setNewAulaMidias([]);
        loadData();
      } else {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData.error || errData.message || 'Erro desconhecido no servidor.';
        alert(`❌ Erro ao registrar aula:\n${errMsg}`);
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão ao criar aula.');
    }
  };

  const oitavaAbaixo = (n: string) => n.replace(/(\d+)$/, (_m, d) => String(Math.max(1, Number(d) - 1)));
  const tocarTeclaMelodia = (note: string) => {
    if (melodyHand === 'direita') {
      melodySynth.playNoteByName(note);
      setNewMelodyNotes(prev => [...prev, note]);
      setNewMelodyLeft(prev => [...prev, []]);
      setLeftTarget(null);
      return;
    }
    const nota = oitavaAbaixo(note);
    melodySynth.playNoteByName(nota);
    // Sem nota da direita ainda: cria uma pausa na direita para a esquerda tocar sozinha
    if (newMelodyNotes.length === 0) {
      setNewMelodyNotes(['-']);
      setNewMelodyLeft([[nota]]);
      setLeftTarget(0);
      return;
    }
    const idx = leftTarget ?? newMelodyNotes.length - 1;
    setNewMelodyLeft(prev => {
      const base = newMelodyNotes.map((_, i) => prev[i] || []);
      base[idx] = [...base[idx], nota];
      return base;
    });
  };
  // Novo tempo só com a mão esquerda (a direita fica em pausa)
  // Escrita à mão (caneta/dedo): acordes na aba Acordes e acordes/notas da mão esquerda na melodia
  const [escrita, setEscrita] = useState<null | 'acorde' | 'esqAcordes' | 'esqNotas'>(null);
  const [notacao, setNotacao] = useState<Notacao>(lerNotacao);
  useEffect(() => {
    const atualizar = () => setNotacao(lerNotacao());
    window.addEventListener('acorde-notacao', atualizar);
    return () => window.removeEventListener('acorde-notacao', atualizar);
  }, []);
  const notaTela = (n: string) => (/^[A-G]/.test(String(n || '')) ? mostrarNota(n, notacao) : translateNote(n));
  const confirmarEscrita = (texto: string) => {
    const itens = texto.split(/[\s,;]+/).filter(Boolean);
    if (escrita === 'acorde') {
      const novos = itens.map(t => lerCifra(t)).filter(l => l.root && l.notes.length > 0).map(l => ({
        name: l.nome, root: l.root, typeId: 'cifra', extId: 'none', bass: l.bass || 'none', notes: l.notes,
        isCustom: false, instrument: mcPlaygroundInstrument, group: currentGroupName || 'GERAL'
      }));
      setMcChords(prev => [...prev, ...novos]);
      toast.success(`${novos.length} acorde(s) adicionado(s).`);
    } else if (escrita === 'esqAcordes' || escrita === 'esqNotas') {
      // cada acorde escrito vai para um tempo seguido da melodia (a partir do tempo escolhido)
      const grupos: string[][] = escrita === 'esqAcordes'
        ? itens.map(t => { const l = lerCifra(t); return l.root ? vozComOitava(l.notes, 3) : []; }).filter(g => g.length > 0)
        : [vozComOitava(itens.map(n => normalizarNota(n)).filter(Boolean), 3)];
      const inicio = newMelodyNotes.length === 0 ? 0 : (leftTarget ?? newMelodyNotes.length - 1);
      const total = Math.max(newMelodyNotes.length, inicio + grupos.length);
      const notas = Array.from({ length: total }, (_, k) => newMelodyNotes[k] ?? '-');
      const esquerda = notas.map((_, k) => newMelodyLeft[k] || []);
      grupos.forEach((g, k) => { esquerda[inicio + k] = g; });
      setNewMelodyNotes(notas); setNewMelodyLeft(esquerda);
      setMelodyHand('esquerda'); setLeftTarget(Math.min(total - 1, inicio + grupos.length));
      toast.success('Mão esquerda adicionada.');
    }
    setEscrita(null);
  };

  const novoTempoSoEsquerda = () => {
    setMelodyHand('esquerda');
    setNewMelodyNotes(prev => [...prev, '-']);
    setNewMelodyLeft(prev => [...newMelodyNotes.map((_, i) => prev[i] || []), []]);
    setLeftTarget(newMelodyNotes.length);
  };
  const tocarMelodiaComEsquerda = (notas: string[], esquerda: string[][]) => {
    let time = 0;
    notas.forEach((note, i) => {
      setTimeout(() => {
        melodySynth.playNoteByName(note);
        (esquerda[i] || []).forEach(l => melodySynth.playNoteByName(l));
      }, time);
      time += 400;
    });
  };

  const renderMusiclassTabs = (isAvulsa: boolean) => {
    const valConteudo = isAvulsa ? newAulaConteudo : conteudo;
    const setValConteudo = isAvulsa ? setNewAulaConteudo : setConteudo;
    const valTarefa = isAvulsa ? newAulaTarefa : tarefaCasa;
    const setValTarefa = isAvulsa ? setNewAulaTarefa : setTarefaCasa;
    const valXp = isAvulsa ? newAulaXp : xpGanho;
    const setValXp = isAvulsa ? setNewAulaXp : setXpGanho;
    const valMidias = isAvulsa ? newAulaMidias : midias;
    const setValMidias = isAvulsa ? setNewAulaMidias : setMidias;
    const valLinkTitulo = isAvulsa ? newLinkTitulo : linkTitulo;
    const setValLinkTitulo = isAvulsa ? setNewLinkTitulo : setLinkTitulo;
    const valLinkUrl = isAvulsa ? newLinkUrl : linkUrl;
    const setValLinkUrl = isAvulsa ? setNewLinkUrl : setLinkUrl;
    
    const handleAddLinkLocal = () => {
      const url = normalizarLink(valLinkUrl);
      if (!url) { toast.error('Cole o endereço do link (ex.: youtube.com/...).'); return; }
      setValMidias(prev => [...prev, { titulo: valLinkTitulo.trim() || 'Link da aula', url }]);
      setValLinkTitulo('');
      setValLinkUrl('');
      toast.success('Link adicionado à ficha.');
    };

    const handleRemoveLinkLocal = (idx: number) => {
      setValMidias(prev => prev.filter((_, i) => i !== idx));
    };

    const selectedStudentObj = alunosList.find(a => a.id === (isAvulsa ? newAulaAlunoId : selectedAula?.aluno_id));
    const currentInstrument = selectedStudentObj?.curso_ativo || selectedAula?.curso_nome || newAulaCurso || 'Piano';

    const isTeclado = /teclado|piano/i.test(currentInstrument);
    const isBateria = /bateria|percuss/i.test(currentInstrument);
    const isCanto = /canto|voz/i.test(currentInstrument);

    const nomeAcordeChip = (c: any) => {
      if (c?.name) return c.name;
      if (c?.isCustom) return c.root || '';
      const tipo = c?.typeId === 'min' ? 'm' : c?.typeId && !['maj', 'custom', 'cifra'].includes(c.typeId) ? c.typeId : '';
      const ext = c?.extId && c.extId !== 'none' ? c.extId : '';
      const baixo = c?.bass && c.bass !== 'none' ? `/${c.bass}` : '';
      return `${c?.root || ''}${tipo}${ext}${baixo}`;
    };

    const ferramentasOrdenadas = [
      { tab: 'acordes' as const, nome: 'Acorde', icon: Guitar, sugerido: !isBateria && !isCanto, count: mcChords.length },
      { tab: 'escalas' as const, nome: 'Escala', icon: ListMusic, sugerido: isTeclado, count: mcScales.length },
      { tab: 'melodia' as const, nome: 'Melodia', icon: Music, sugerido: isTeclado || isCanto, count: mcMelody.length },
      { tab: 'tablatura' as const, nome: 'Tablatura', icon: PenTool, sugerido: !isTeclado && !isBateria && !isCanto, count: mcTablatures.length },
      { tab: 'bateria' as const, nome: 'Ritmo/Bateria', icon: Drum, sugerido: isBateria, count: mcDrums.length },
      { tab: 'exercicios' as const, nome: 'Exercício', icon: Trophy, sugerido: false, count: mcExercises.length },
      { tab: 'studio' as const, nome: 'Studio', icon: Mic, sugerido: isCanto, count: mcRecordings.length },
    ].sort((a, b) => (b.sugerido ? 1 : 0) - (a.sugerido ? 1 : 0));

    const totalMateriais =
      mcChords.length +
      mcScales.length +
      mcMelody.length +
      mcTablatures.length +
      mcDrums.length +
      mcExercises.length +
      mcRecordings.length +
      valMidias.length;

    const sheetMeta: Record<string, { titulo: string; subtitulo: string }> = {
      acordes: { titulo: 'Acordes', subtitulo: `Para ${currentInstrument} · ${mcChords.length} na aula` },
      escalas: { titulo: 'Escalas', subtitulo: `Campos harmônicos e digitações · ${mcScales.length} na aula` },
      melodia: { titulo: 'Melodia', subtitulo: `Mão direita e esquerda · ${mcMelody.length} na aula` },
      tablatura: { titulo: 'Tablatura', subtitulo: `Grade interativa de 6 cordas · ${mcTablatures.length} na aula` },
      bateria: { titulo: 'Ritmo / Bateria', subtitulo: `Sequenciador de 16 passos · ${mcDrums.length} na aula` },
      exercicios: { titulo: 'Exercício / Desafio', subtitulo: `Missão com XP bônus · ${mcExercises.length} na aula` },
      studio: { titulo: 'Studio (Áudio)', subtitulo: `Gravação ou envio de áudio · ${mcRecordings.length} na aula` },
    };

    return (
      <div className="space-y-5 text-[#261812]">
        {/* PASSO 2: HOJE APRENDEMOS + TAREFA DE CASA */}
        <section className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-full bg-[#ff6b00] text-white text-sm font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <h3 className="text-base font-extrabold text-[#261812] leading-tight">
                Hoje aprendemos
              </h3>
            </div>
            <button
              type="button"
              onClick={() => handleGenerateAISuggestion(isAvulsa)}
              disabled={isAILoading}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#261812] text-[#fff8f6] hover:bg-[#3a251c] text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 shrink-0"
            >
              <Sparkles className="w-4 h-4 text-[#ff6b00]" />
              {isAILoading ? 'Gerando…' : 'Sugerir com IA'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#6b5449] block">
              Resumo do que foi visto na aula
            </label>
            <textarea
              placeholder="Ex.: Revisamos os acordes C, G e Am, batida pop e treino da mão esquerda..."
              rows={3}
              className="w-full p-3.5 bg-[#fff8f6]/70 focus:bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] focus:ring-2 focus:ring-[#ff6b00]/15 rounded-xl text-base leading-relaxed placeholder:text-[#261812]/40 focus:outline-none transition-all"
              value={valConteudo}
              onChange={(e) => setValConteudo(e.target.value)}
            />
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#261812]/10">
            <label className="text-sm font-extrabold text-[#261812] block">
              Tarefa de casa
            </label>
            <textarea
              placeholder="Exercícios, músicas ou escalas para o aluno treinar em casa..."
              rows={3}
              className="w-full p-3.5 bg-[#fff8f6]/70 focus:bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] focus:ring-2 focus:ring-[#ff6b00]/15 rounded-xl text-base leading-relaxed placeholder:text-[#261812]/40 focus:outline-none transition-all"
              value={valTarefa}
              onChange={(e) => setValTarefa(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-[#261812]/10">
            <span className="text-xs font-bold text-[#6b5449]">XP bônus da aula</span>
            <div className="flex items-center gap-1.5">
              {[10000, 20000, 30000].map(xpVal => (
                <button
                  key={xpVal}
                  type="button"
                  onClick={() => setValXp(xpVal)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    valXp === xpVal
                      ? 'bg-[#ff6b00] text-white shadow-sm'
                      : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/15 hover:border-[#ff6b00]/50'
                  }`}
                >
                  +{xpVal / 1000}k XP
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* PASSO 3: ADICIONAR MATERIAL */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap px-0.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-full bg-[#ff6b00] text-white text-sm font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <h3 className="text-base font-extrabold text-[#261812] leading-tight">
                Adicionar material
              </h3>
            </div>
            <span className="text-xs font-bold text-[#6b5449] bg-[#fff0e6] px-2.5 py-1 rounded-full">
              {currentInstrument}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ferramentasOrdenadas.map(f => {
              const IconComp = f.icon;
              return (
                <button
                  key={f.tab}
                  type="button"
                  onClick={() => setMcActiveTab(f.tab)}
                  className={`relative min-h-[76px] p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-center transition-all active:scale-[0.98] shadow-sm ${
                    f.sugerido
                      ? 'bg-[#fff0e6] border-[#ff6b00]/35 text-[#261812] hover:border-[#ff6b00]'
                      : 'bg-white border-[#261812]/10 text-[#261812] hover:border-[#ff6b00]/50'
                  }`}
                >
                  {f.count > 0 && (
                    <span className="absolute top-2 right-2 min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#ff6b00] text-white text-xs font-extrabold flex items-center justify-center">
                      {f.count}
                    </span>
                  )}
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      f.sugerido ? 'bg-[#ff6b00] text-white' : 'bg-[#fff8f6] text-[#ff6b00]'
                    }`}
                  >
                    <IconComp className="w-5 h-5" />
                  </span>
                  <span className="text-sm font-bold leading-tight text-[#261812]">{f.nome}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={async () => {
                await fetchMateriaisSalvos('tablatura');
                setShowBibliotecaModal('tablatura');
              }}
              className="relative min-h-[76px] p-3 rounded-2xl border border-[#261812]/10 bg-white text-[#261812] hover:border-[#ff6b00]/50 flex flex-col items-center justify-center gap-1.5 text-center transition-all active:scale-[0.98] shadow-sm"
            >
              <span className="w-10 h-10 rounded-xl bg-[#261812] text-[#fff8f6] flex items-center justify-center">
                <Library className="w-5 h-5" />
              </span>
              <span className="text-sm font-bold leading-tight text-[#261812]">Biblioteca</span>
            </button>
          </div>

          {/* Links e Anexos Externos */}
          <details className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm overflow-hidden">
            <summary className="min-h-[48px] px-4 py-3 flex items-center justify-between gap-2 text-sm font-bold text-[#261812] cursor-pointer list-none">
              <span className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[#ff6b00]" />
                Links externos (YouTube, partitura, cifra)
              </span>
              <span className="text-xs font-bold text-[#6b5449] bg-[#fff8f6] px-2.5 py-1 rounded-full">
                {valMidias.length}
              </span>
            </summary>
            <div className="px-4 pb-4 pt-2 border-t border-[#261812]/10 space-y-3">
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Nome do link (ex.: Vídeo da música)"
                  className="w-full min-h-[46px] px-3.5 py-2.5 bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base placeholder:text-[#261812]/40 focus:outline-none"
                  value={valLinkTitulo}
                  onChange={(e) => setValLinkTitulo(e.target.value)}
                />
                <input
                  type="text"
                  inputMode="url"
                  placeholder="Endereço (https://...)"
                  className="w-full min-h-[46px] px-3.5 py-2.5 bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base placeholder:text-[#261812]/40 focus:outline-none"
                  value={valLinkUrl}
                  onChange={(e) => setValLinkUrl(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleAddLinkLocal}
                  className="w-full min-h-[46px] rounded-xl bg-[#261812] hover:bg-[#3a251c] text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Adicionar link
                </button>
              </div>
            </div>
          </details>
        </section>

        {/* PASSO 4: MATERIAIS ADICIONADOS NESTA AULA */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-full bg-[#ff6b00] text-white text-sm font-bold flex items-center justify-center shrink-0">
                4
              </span>
              <h3 className="text-base font-extrabold text-[#261812] leading-tight">
                Materiais da aula ({totalMateriais})
              </h3>
            </div>
          </div>

          {totalMateriais === 0 ? (
            <div className="bg-white/70 rounded-2xl border border-dashed border-[#261812]/20 p-4 text-center">
              <p className="text-sm text-[#6b5449]">
                Nenhum material anexado ainda. Toque num botão acima para adicionar.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {/* Acordes adicionados */}
              {mcChords.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-[#fff0e6] text-[#ff6b00] flex items-center justify-center shrink-0">
                        <Guitar className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#261812]">Acordes ({mcChords.length})</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMcActiveTab('acordes')}
                      className="min-h-[44px] px-3 rounded-xl bg-[#fff8f6] border border-[#261812]/15 text-xs font-bold text-[#261812] hover:border-[#ff6b00] flex items-center gap-1.5 shrink-0"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#ff6b00]" /> Editar
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {mcChords.map((ch, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 bg-[#fff8f6] border border-[#261812]/15 rounded-xl pl-3 pr-1.5 py-1 text-sm font-bold text-[#261812]"
                      >
                        {ch.group && ch.group !== 'GERAL' && (
                          <span className="text-xs font-semibold text-[#ff6b00]">{ch.group}</span>
                        )}
                        <span>{nomeAcordeChip(ch)}</span>
                        <button
                          type="button"
                          onClick={() => setMcChords(prev => prev.filter((_, i) => i !== idx))}
                          aria-label={`Remover acorde ${nomeAcordeChip(ch)}`}
                          className="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-[#6b5449] hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Escalas adicionadas */}
              {mcScales.map((sc, idx) => (
                <div key={`sc-${idx}`} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="w-9 h-9 rounded-xl bg-[#fff0e6] text-[#ff6b00] flex items-center justify-center shrink-0">
                      <ListMusic className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#261812] truncate">
                        Escala {sc.root} {sc.scaleName}
                      </p>
                      <p className="text-xs text-[#6b5449] truncate">
                        {(sc.notes || []).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelScaleRoot(sc.root || 'C');
                        if (sc.scaleId) setSelScaleId(sc.scaleId);
                        setMcActiveTab('escalas');
                      }}
                      aria-label="Editar escala"
                      className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-[#fff8f6] border border-[#261812]/15 text-[#261812] flex items-center justify-center"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMcScales(prev => prev.filter((_, i) => i !== idx))}
                      aria-label="Remover escala"
                      className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Melodias adicionadas */}
              {mcMelody.map((mel, idx) => (
                <div key={`mel-${idx}`} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="w-9 h-9 rounded-xl bg-[#fff0e6] text-[#ff6b00] flex items-center justify-center shrink-0">
                        <Music className="w-4 h-4" />
                      </span>
                      <p className="text-sm font-extrabold text-[#261812] truncate">{mel.name || 'Melodia'}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => tocarMelodiaComEsquerda(mel.notes || [], mel.left || [])}
                        aria-label="Ouvir melodia"
                        className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center"
                      >
                        <Play className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMcActiveTab('melodia')}
                        aria-label="Editar melodia"
                        className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-[#fff8f6] border border-[#261812]/15 text-[#261812] flex items-center justify-center"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMcMelody(prev => prev.filter((_, i) => i !== idx))}
                        aria-label="Remover melodia"
                        className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <MelodiaBimanual mel={{ ...mel, name: undefined }} tamanho="pequeno" />
                  </div>
                </div>
              ))}

              {/* Tablaturas adicionadas */}
              {mcTablatures.map((tab, idx) => (
                <div key={`tab-${idx}`} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="w-9 h-9 rounded-xl bg-[#fff0e6] text-[#ff6b00] flex items-center justify-center shrink-0">
                      <PenTool className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#261812] truncate">{tab.name || 'Tablatura'}</p>
                      <p className="text-xs text-[#6b5449]">Tablatura de 6 cordas</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setNewTabName(tab.name || 'RIFF PRINCIPAL');
                        if (Array.isArray(tab.matrix)) {
                          const padded = tab.matrix.map((row: string[]) => {
                            const r = Array.isArray(row) ? [...row] : [];
                            while (r.length < 32) r.push('');
                            return r.slice(0, 32);
                          });
                          setNewTabMatrix(padded);
                        }
                        setMcActiveTab('tablatura');
                      }}
                      aria-label="Editar tablatura"
                      className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-[#fff8f6] border border-[#261812]/15 text-[#261812] flex items-center justify-center"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMcTablatures(prev => prev.filter((_, i) => i !== idx))}
                      aria-label="Remover tablatura"
                      className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Ritmos / Bateria adicionados */}
              {mcDrums.map((drum, idx) => (
                <div key={`drum-${idx}`} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="w-9 h-9 rounded-xl bg-[#fff0e6] text-[#ff6b00] flex items-center justify-center shrink-0">
                      <Drum className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#261812] truncate">{drum.name || 'Ritmo'}</p>
                      <p className="text-xs font-bold text-[#ff6b00]">{drum.bpm || 120} BPM</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setNewDrumName(drum.name || 'BATIDA');
                        setNewDrumBpm(drum.bpm || 120);
                        if (Array.isArray(drum.matrix)) {
                          setNewDrumMatrix(JSON.parse(JSON.stringify(drum.matrix)));
                        }
                        setMcActiveTab('bateria');
                      }}
                      aria-label="Editar ritmo"
                      className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-[#fff8f6] border border-[#261812]/15 text-[#261812] flex items-center justify-center"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMcDrums(prev => prev.filter((_, i) => i !== idx))}
                      aria-label="Remover ritmo"
                      className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Exercícios / Desafios adicionados */}
              {mcExercises.map((ex, idx) => (
                <div key={`ex-${idx}`} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="w-9 h-9 rounded-xl bg-[#fff0e6] text-[#ff6b00] flex items-center justify-center shrink-0">
                      <Trophy className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#261812] truncate">{ex.title}</p>
                      {ex.description && <p className="text-xs text-[#6b5449] truncate">{ex.description}</p>}
                      <span className="text-xs font-bold text-[#ff6b00]">+{ex.points} XP</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setMcActiveTab('exercicios')}
                      aria-label="Editar exercício"
                      className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-[#fff8f6] border border-[#261812]/15 text-[#261812] flex items-center justify-center"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMcExercises(prev => prev.filter((_, i) => i !== idx))}
                      aria-label="Remover exercício"
                      className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Áudios / Studio adicionados */}
              {mcRecordings.map((rec, idx) => (
                <div key={`rec-${idx}`} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="w-9 h-9 rounded-xl bg-[#fff0e6] text-[#ff6b00] flex items-center justify-center shrink-0">
                        <Volume2 className="w-4 h-4" />
                      </span>
                      <p className="text-sm font-bold text-[#261812] truncate">{rec.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMcRecordings(prev => prev.filter((_, i) => i !== idx))}
                      aria-label="Remover áudio"
                      className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <audio src={getMediaStreamUrl(rec.url)} controls className="w-full h-10" />
                </div>
              ))}

              {/* Links externos adicionados */}
              {valMidias.map((mid, idx) => (
                <div key={`mid-${idx}`} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="w-9 h-9 rounded-xl bg-[#fff0e6] text-[#ff6b00] flex items-center justify-center shrink-0">
                      <Link2 className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#261812] truncate">{mid.titulo}</p>
                      <p className="text-xs text-[#6b5449] truncate">{mid.url}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveLinkLocal(idx)}
                    aria-label="Remover link"
                    className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* BOTTOM SHEET DOS EDITORES DE MATERIAL */}
        {mcActiveTab !== 'geral' && (
          <div
            className="fixed inset-0 z-[70] bg-[#261812]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
            onClick={() => setMcActiveTab('geral')}
          >
            <div
              className="w-full sm:max-w-2xl bg-[#fff8f6] text-[#261812] rounded-t-3xl sm:rounded-3xl max-h-[92dvh] flex flex-col shadow-2xl overflow-hidden"
              style={{ colorScheme: 'light' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Alça superior mobile */}
              <div className="pt-2.5 pb-1 flex justify-center sm:hidden shrink-0">
                <div className="w-11 h-1.5 rounded-full bg-[#261812]/20" />
              </div>

              {/* Cabeçalho fixo do bottom sheet */}
              <div className="px-4 py-3 border-b border-[#261812]/10 bg-white flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h4 className="text-lg font-extrabold text-[#261812] leading-tight truncate">
                    {sheetMeta[mcActiveTab]?.titulo || 'Editar material'}
                  </h4>
                  <p className="text-xs font-medium text-[#6b5449] truncate">
                    {sheetMeta[mcActiveTab]?.subtitulo || ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMcActiveTab('geral')}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#261812] text-white text-sm font-bold flex items-center gap-1.5 shrink-0"
                >
                  <span>Concluir</span>
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Corpo rolável do editor */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-4">

        {/* Conteúdo da Aba Acordes */}
        {mcActiveTab === 'acordes' && (
          <div className="space-y-4 text-sm">
            {/* Busca / Digitação rápida de acorde */}
            {(() => {
              const lida = cifraDigitada.trim() ? lerCifra(cifraDigitada) : null;
              const adicionar = () => {
                if (!lida || !lida.root || lida.notes.length === 0) { toast.error('Digite um acorde, por exemplo E/G# ou Am7.'); return; }
                setMcChords(prev => [...prev, {
                  name: lida.nome,
                  root: lida.root,
                  typeId: 'cifra',
                  extId: 'none',
                  bass: lida.bass || 'none',
                  notes: lida.notes,
                  isCustom: false,
                  instrument: mcPlaygroundInstrument,
                  group: currentGroupName || 'GERAL'
                }]);
                toast.success(`Acorde ${lida.nome} adicionado.`);
                setCifraDigitada('');
              };
              const adicionarRapidoPorCifra = (cifra: string) => {
                const parsed = lerCifra(cifra);
                if (!parsed || !parsed.root || parsed.notes.length === 0) return;
                setMcChords(prev => [...prev, {
                  name: parsed.nome,
                  root: parsed.root,
                  typeId: 'cifra',
                  extId: 'none',
                  bass: parsed.bass || 'none',
                  notes: parsed.notes,
                  isCustom: false,
                  instrument: mcPlaygroundInstrument,
                  group: currentGroupName || 'GERAL'
                }]);
                toast.success(`Acorde ${parsed.nome} adicionado.`);
              };
              const recentesUnicos = Array.from(
                new Map<string, any>(mcChords.map((c): [string, any] => [nomeAcordeChip(c), c])).values()
              ).slice(-8);

              return (
                <>
                  <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-2.5">
                    <label className="text-sm font-extrabold text-[#261812] block">
                      Buscar ou digitar acorde
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1 min-w-0">
                        <Search className="w-4 h-4 text-[#6b5449] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={cifraDigitada}
                          onChange={(e) => setCifraDigitada(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); adicionar(); } }}
                          placeholder="Ex.: Am7, E/G#, C7M(9)"
                          autoCapitalize="characters"
                          className="w-full min-h-[48px] pl-10 pr-3 py-2.5 bg-[#fff8f6]/70 focus:bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold placeholder:text-[#261812]/40 focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={adicionar}
                        className="min-h-[48px] px-4 rounded-xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-bold text-sm shrink-0 shadow-sm active:scale-[0.98] transition-all"
                      >
                        + Adicionar
                      </button>
                    </div>
                    <button type="button" onClick={() => setEscrita('acorde')} className="w-full min-h-[48px] rounded-xl bg-[#261812] text-white font-bold text-sm flex items-center justify-center gap-2">
                      ✍️ Escrever o acorde com a caneta
                    </button>
                    {lida ? (
                      <p className={`text-xs font-bold ${lida.erro ? 'text-red-600' : 'text-emerald-700'}`}>
                        {lida.root ? `Notas: ${lida.notes.join(' · ')}${lida.bass ? ` (baixo: ${lida.bass})` : ''}` : ''}{lida.erro ? ` ${lida.erro}` : ''}
                      </p>
                    ) : (
                      <p className="text-xs text-[#6b5449]">
                        Digite a cifra (ex.: Bb/D, Dsus4, F#m7) e toque em Adicionar.
                      </p>
                    )}
                  </div>

                  {/* Favoritos / Mais usados (1 toque) */}
                  <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide">
                        Toque rápido · Favoritos
                      </span>
                      <span className="text-xs font-bold text-[#ff6b00]">
                        Seção: {currentGroupName || 'GERAL'}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {['C', 'G', 'D', 'A', 'E', 'F', 'Am', 'Em', 'Dm', 'Bm', 'G7', 'C7M'].map(cifra => (
                        <button
                          key={cifra}
                          type="button"
                          onClick={() => adicionarRapidoPorCifra(cifra)}
                          className="min-h-[44px] rounded-xl bg-[#fff8f6] hover:bg-[#fff0e6] border border-[#261812]/12 hover:border-[#ff6b00] text-[#261812] font-extrabold text-sm active:scale-95 transition-all"
                        >
                          + {cifra}
                        </button>
                      ))}
                    </div>

                    {recentesUnicos.length > 0 && (
                      <div className="pt-2.5 border-t border-[#261812]/10 space-y-2">
                        <span className="text-xs font-bold text-[#6b5449] block">
                          Recentes nesta aula (repetir na seção atual)
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {recentesUnicos.map((ch, idx) => (
                            <button
                              key={`rec-ch-${idx}`}
                              type="button"
                              onClick={() => {
                                setMcChords(prev => [...prev, { ...ch, group: currentGroupName || 'GERAL' }]);
                                toast.success(`Acorde ${nomeAcordeChip(ch)} repetido em ${currentGroupName || 'GERAL'}.`);
                              }}
                              className="min-h-[44px] px-3 rounded-xl bg-[#fff0e6] text-[#261812] border border-[#ff6b00]/30 font-bold text-sm active:scale-95 transition-all"
                            >
                              + {nomeAcordeChip(ch)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              );
            })()}

            {/* Seletor de Seção da Música */}
            <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-2.5">
              <span className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block">
                Seção da música (ativa: {currentGroupName || 'GERAL'})
              </span>
              <div className="flex flex-wrap gap-2">
                {['INTRO', 'VERSO', 'PRÉ-REFRÃO', 'REFRÃO', 'PONTE', 'SOLO', 'OUTRO'].map(grp => {
                  const isActive = currentGroupName === grp;
                  return (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setCurrentGroupName(grp)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl font-bold text-xs transition-all ${
                        isActive
                          ? 'bg-[#ff6b00] text-white shadow-sm'
                          : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/12 hover:border-[#ff6b00]/50'
                      }`}
                    >
                      {grp}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    const g = prompt("Digite o nome da nova seção/grupo (ex: REFRÃO 2, PONTE B):");
                    if (g) setCurrentGroupName(g.toUpperCase());
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#261812] text-white font-bold text-xs hover:bg-[#3a251c] transition-colors"
                >
                  + Outra seção
                </button>
              </div>
            </div>

            {/* Instrumento de Visualização */}
            <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3 space-y-2">
              <span className="text-xs font-bold text-[#6b5449] block px-1">Diagrama do instrumento</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMcPlaygroundInstrument('Violão')}
                  className={`min-h-[46px] rounded-xl font-bold text-sm transition-all ${
                    mcPlaygroundInstrument === 'Violão' || mcPlaygroundInstrument === 'Guitarra'
                      ? 'bg-[#ff6b00] text-white shadow-sm'
                      : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/12'
                  }`}
                >
                  🎸 Violão / Guitarra
                </button>
                <button
                  type="button"
                  onClick={() => setMcPlaygroundInstrument('Teclado')}
                  className={`min-h-[46px] rounded-xl font-bold text-sm transition-all ${
                    mcPlaygroundInstrument === 'Teclado' || mcPlaygroundInstrument === 'Piano'
                      ? 'bg-[#ff6b00] text-white shadow-sm'
                      : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/12'
                  }`}
                >
                  🎹 Teclado / Piano
                </button>
              </div>
            </div>

            {/* Montador de Acorde */}
            <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-4">
              <div>
                <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-2">
                  1. Tônica
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {[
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
                    { cifra: 'B', nome: 'Si' }
                  ].map(t => {
                    const isActive = selRoot === t.cifra;
                    return (
                      <button
                        key={t.cifra}
                        type="button"
                        onClick={() => setSelRoot(t.cifra)}
                        className={`min-h-[52px] p-2 rounded-xl flex flex-col items-center justify-center transition-all ${
                          isActive
                            ? 'bg-[#ff6b00] text-white shadow-sm'
                            : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/12 hover:border-[#ff6b00]/50'
                        }`}
                      >
                        <span className="text-base font-extrabold leading-none">{t.cifra}</span>
                        <span className={`text-xs mt-0.5 ${isActive ? 'text-white/90' : 'text-[#6b5449]'}`}>{t.nome}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-2">
                  2. Qualidade
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'maj', name: 'Maior' },
                    { id: 'min', name: 'Menor' },
                    { id: 'dim', name: 'Diminuto' },
                    { id: 'aug', name: 'Aumentado' },
                    { id: 'sus2', name: 'Sus2' },
                    { id: 'sus4', name: 'Sus4' },
                    { id: 'm7b5', name: 'm7(b5)' }
                  ].map(t => {
                    const isActive = selType === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelType(t.id)}
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl font-bold text-xs transition-all ${
                          isActive
                            ? 'bg-[#ff6b00] text-white shadow-sm'
                            : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/12'
                        }`}
                      >
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-2">
                  3. Extensão
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'none', name: 'Nenhuma' },
                    { id: '7', name: '7ª' },
                    { id: 'maj7', name: 'maj7 (7M)' },
                    { id: '9', name: '9ª' },
                    { id: 'add9', name: 'add9' },
                    { id: '6', name: '6ª' }
                  ].map(e => {
                    const isActive = selExt === e.id;
                    return (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => setSelExt(e.id)}
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl font-bold text-xs transition-all ${
                          isActive
                            ? 'bg-[#ff6b00] text-white shadow-sm'
                            : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/12'
                        }`}
                      >
                        {e.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Baixo opcional */}
              <div className="pt-2 border-t border-[#261812]/10">
                <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-2">
                  4. Baixo (opcional) — ex.: {selRoot}/{selBass !== 'none' ? selBass : '…'}
                </label>
                <div className="grid grid-cols-5 sm:grid-cols-7 gap-1.5">
                  {['none', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].map(b => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setSelBass(b)}
                      className={`min-h-[44px] rounded-xl font-bold text-xs transition-all ${
                        selBass === b
                          ? 'bg-[#1e40af] text-white shadow-sm'
                          : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/12'
                      }`}
                    >
                      {b === 'none' ? 'Sem' : b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ações: Adicionar Acorde Regular & Abrir Montadores Customizados */}
              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const chordData = MusicEngine.generateChord(selRoot, selType, selExt);
                    if (chordData) {
                      const notes = chordData.notes;
                      const notesWithBass = selBass !== 'none' ? [selBass, ...notes.filter(n => n !== selBass)] : notes;
                      setMcChords(prev => [...prev, {
                        root: selRoot,
                        typeId: selType,
                        extId: selExt,
                        bass: selBass,
                        notes: notesWithBass,
                        group: currentGroupName || 'GERAL',
                        isCustom: false
                      }]);
                      toast.success('Acorde adicionado à aula.');
                    }
                  }}
                  className="w-full min-h-[52px] rounded-2xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-base shadow-md shadow-[#ff6b00]/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                >
                  <PlusCircle className="w-5 h-5" />
                  Adicionar {nomeAcordeChip({ root: selRoot, typeId: selType, extId: selExt, bass: selBass })}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsKeyboardCustomModalOpen(true)}
                    className="min-h-[48px] px-3 rounded-xl bg-[#261812] text-[#fff8f6] hover:bg-[#3a251c] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    🎹 Montar no teclado
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsGuitarCustomModalOpen(true)}
                    className="min-h-[48px] px-3 rounded-xl bg-[#261812] text-[#fff8f6] hover:bg-[#3a251c] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    🎸 Montar no violão
                  </button>
                </div>
              </div>
            </div>

            {/* Listagem de acordes da aula agrupados por seção */}
            {mcChords.length > 0 && (
              <div className="space-y-3 pt-1">
                <span className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block">
                  Acordes na aula ({mcChords.length})
                </span>
                {Object.entries(
                  mcChords.reduce((groups: Record<string, any[]>, chord) => {
                    const groupName = chord.group || 'GERAL';
                    if (!groups[groupName]) groups[groupName] = [];
                    groups[groupName].push(chord);
                    return groups;
                  }, {})
                ).map(([groupName, chords]) => (
                  <div key={groupName} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 space-y-2.5">
                    <span className="inline-block bg-[#fff0e6] text-[#ff6b00] px-3 py-1 rounded-full text-xs font-extrabold">
                      {groupName}
                    </span>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {(chords as any[]).map((ch, idx) => {
                        const globalIdx = mcChords.findIndex(c => c === ch);
                        const isTecladoChord = (ch.instrument || mcPlaygroundInstrument)?.toLowerCase().includes('teclado') || (ch.instrument || mcPlaygroundInstrument)?.toLowerCase().includes('piano');
                        return (
                          <div key={idx} className={`relative shrink-0 ${isTecladoChord ? 'w-[300px]' : 'w-[160px]'}`}>
                            <ChordVisualizer
                              instrument={ch.instrument || mcPlaygroundInstrument}
                              chordNotes={ch.notes || []}
                              root={ch.root}
                              type={ch.typeId}
                              ext={ch.extId}
                              bass={ch.bass}
                              notesWithIndices={ch.notesWithIndices}
                              isCustom={ch.isCustom}
                              name={ch.name}
                            />
                            <button
                              type="button"
                              onClick={() => setMcChords(prev => prev.filter((_, i) => i !== globalIdx))}
                              aria-label="Remover acorde"
                              className="absolute top-1.5 right-1.5 min-w-[44px] min-h-[44px] rounded-xl bg-red-600 text-white hover:bg-red-700 flex items-center justify-center shadow z-20"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Modal do Teclado Customizado */}
            {isKeyboardCustomModalOpen && (
              <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-[#261812]/70 backdrop-blur-sm">
                <div className="bg-[#fff8f6] text-[#261812] rounded-t-3xl sm:rounded-3xl p-5 relative shadow-2xl w-full max-w-xl max-h-[90dvh] overflow-y-auto space-y-4" style={{ colorScheme: 'light' }}>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#261812]/10">
                    <h3 className="text-base font-extrabold text-[#261812] flex items-center gap-2">
                      <span>🎹</span> Montar acorde no teclado
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsKeyboardCustomModalOpen(false)}
                      aria-label="Fechar"
                      className="min-w-[44px] min-h-[44px] rounded-xl bg-[#261812]/10 text-[#261812] flex items-center justify-center"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-[#6b5449] block mb-1.5">Nome do acorde</label>
                      <input
                        type="text"
                        placeholder="Ex.: C7M(9), G7M(sus4)"
                        className="w-full min-h-[48px] px-3.5 py-2.5 bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold placeholder:text-[#261812]/40 focus:outline-none"
                        value={customTecladoName}
                        onChange={(e) => setCustomTecladoName(e.target.value)}
                      />
                    </div>

                    <p className="text-xs font-medium text-[#6b5449] text-center">
                      Toque nas teclas abaixo para marcar as notas. Deslize para ver mais oitavas →
                    </p>

                    <div className="overflow-x-auto w-full pb-2 rounded-2xl">
                      <div className="relative flex h-44 rounded-2xl border border-[#261812]/20 bg-[#261812] p-1.5 select-none shadow-inner" style={{ minWidth: '1100px', width: 'max-content' }}>
                        <div className="relative flex h-full">
                          {(() => {
                            const OCTAVES = 3;
                            const START_OCTAVE = 3;
                            const wKeys = [];
                            const bKeys = [];
                            let absIdx = 0;
                            let wIndex = 0;
                            const KEY_WIDTH = 50; // px

                            for (let octave = 0; octave < OCTAVES; octave++) {
                              const curr = START_OCTAVE + octave;
                              wKeys.push({ absIdx: absIdx++, label: 'Dó', note: `C${curr}`, wIndex: wIndex++ });
                              bKeys.push({ absIdx: absIdx++, label: 'Dó#', note: `C#${curr}`, wIndex: wIndex - 1 });
                              wKeys.push({ absIdx: absIdx++, label: 'Ré', note: `D${curr}`, wIndex: wIndex++ });
                              bKeys.push({ absIdx: absIdx++, label: 'Ré#', note: `D#${curr}`, wIndex: wIndex - 1 });
                              wKeys.push({ absIdx: absIdx++, label: 'Mi', note: `E${curr}`, wIndex: wIndex++ });
                              wKeys.push({ absIdx: absIdx++, label: 'Fá', note: `F${curr}`, wIndex: wIndex++ });
                              bKeys.push({ absIdx: absIdx++, label: 'Fá#', note: `F#${curr}`, wIndex: wIndex - 1 });
                              wKeys.push({ absIdx: absIdx++, label: 'Sol', note: `G${curr}`, wIndex: wIndex++ });
                              bKeys.push({ absIdx: absIdx++, label: 'Sol#', note: `G#${curr}`, wIndex: wIndex - 1 });
                              wKeys.push({ absIdx: absIdx++, label: 'Lá', note: `A${curr}`, wIndex: wIndex++ });
                              bKeys.push({ absIdx: absIdx++, label: 'Lá#', note: `A#${curr}`, wIndex: wIndex - 1 });
                              wKeys.push({ absIdx: absIdx++, label: 'Si', note: `B${curr}`, wIndex: wIndex++ });
                            }

                            wKeys.push({ absIdx: absIdx++, label: 'Dó', note: `C${START_OCTAVE + OCTAVES}`, wIndex: wIndex++ });

                            return (
                              <div className="relative flex" style={{ width: `${wKeys.length * KEY_WIDTH}px` }}>
                                {/* Teclas Brancas */}
                                {wKeys.map((k) => {
                                  const isActive = customTecladoActiveKeys.includes(k.absIdx);
                                  return (
                                    <button
                                      key={k.absIdx}
                                      type="button"
                                      onClick={() => {
                                        melodySynth.playNoteByName(k.note);
                                        setCustomTecladoActiveKeys(prev =>
                                          isActive ? prev.filter(x => x !== k.absIdx) : [...prev, k.absIdx]
                                        );
                                      }}
                                      style={{ left: `${k.wIndex * KEY_WIDTH}px`, width: `${KEY_WIDTH}px` }}
                                      className={`absolute bottom-0 h-full border border-[#261812]/25 rounded-b-xl flex flex-col justify-end pb-3 items-center font-extrabold text-xs transition-all ${
                                        isActive
                                          ? 'bg-[#ff6b00] text-white shadow-inner'
                                          : 'bg-white text-[#261812] hover:bg-[#fff8f6]'
                                      }`}
                                    >
                                      {k.label}
                                    </button>
                                  );
                                })}

                                {/* Teclas Pretas */}
                                {bKeys.map((k) => {
                                  const isActive = customTecladoActiveKeys.includes(k.absIdx);
                                  const leftPos = ((k.wIndex + 1) * KEY_WIDTH) - 17;
                                  return (
                                    <button
                                      key={k.absIdx}
                                      type="button"
                                      onClick={() => {
                                        melodySynth.playNoteByName(k.note);
                                        setCustomTecladoActiveKeys(prev =>
                                          isActive ? prev.filter(x => x !== k.absIdx) : [...prev, k.absIdx]
                                        );
                                      }}
                                      style={{ left: `${leftPos}px`, width: '34px' }}
                                      className={`absolute top-0 h-[62%] rounded-b-lg border border-[#261812] flex flex-col justify-end pb-2 items-center font-bold text-xs text-white z-10 transition-all shadow ${
                                        isActive
                                          ? 'bg-[#ff6b00]'
                                          : 'bg-[#261812] hover:bg-[#3a251c]'
                                      }`}
                                    >
                                      {k.label.replace('#', '♯')}
                                    </button>
                                  );
                                })}
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setCustomTecladoActiveKeys([])}
                        className="min-h-[48px] px-4 rounded-xl bg-red-50 text-red-700 font-bold text-sm hover:bg-red-100 transition-colors"
                      >
                        Limpar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!customTecladoName.trim()) {
                            alert('Por favor, dê um nome para o acorde.');
                            return;
                          }
                          if (customTecladoActiveKeys.length === 0) {
                            alert('Por favor, selecione ao menos uma nota no teclado.');
                            return;
                          }

                          const chromaticScale = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
                          const teclasOrdenadas = [...customTecladoActiveKeys].sort((a, b) => a - b);
                          const chordNotes = teclasOrdenadas.map(idx => chromaticScale[((idx % 12) + 12) % 12]);
                          const nomeDigitado = customTecladoName.trim();
                          const baixoNome = nomeDigitado.includes('/') ? normalizarNota(nomeDigitado.split('/').pop() || '') : '';

                          setMcChords(prev => [...prev, {
                            name: nomeDigitado,
                            root: nomeDigitado.toUpperCase(),
                            typeId: 'custom',
                            extId: 'none',
                            bass: baixoNome || 'none',
                            notes: chordNotes,
                            notesWithIndices: teclasOrdenadas,
                            group: currentGroupName || 'GERAL',
                            isCustom: true,
                            instrument: 'Teclado'
                          }]);

                          setIsKeyboardCustomModalOpen(false);
                          setCustomTecladoActiveKeys([]);
                          setCustomTecladoName('C');
                        }}
                        className="flex-1 min-h-[48px] rounded-xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-sm shadow-sm flex items-center justify-center gap-1.5"
                      >
                        <Save className="w-4 h-4" /> Salvar acorde
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Modal do Violão Customizado */}
            {isGuitarCustomModalOpen && (
              <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-[#261812]/70 backdrop-blur-sm">
                <div className="bg-[#fff8f6] text-[#261812] rounded-t-3xl sm:rounded-3xl p-5 relative shadow-2xl w-full max-w-xl max-h-[90dvh] overflow-y-auto space-y-4" style={{ colorScheme: 'light' }}>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#261812]/10">
                    <h3 className="text-base font-extrabold text-[#261812] flex items-center gap-2">
                      <span>🎸</span> Montar acorde no violão
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsGuitarCustomModalOpen(false)}
                      aria-label="Fechar"
                      className="min-w-[44px] min-h-[44px] rounded-xl bg-[#261812]/10 text-[#261812] flex items-center justify-center"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-[#6b5449] block mb-1.5">Nome do acorde</label>
                      <input
                        type="text"
                        placeholder="Ex.: D/F#, G7(9), C9"
                        className="w-full min-h-[48px] px-3.5 py-2.5 bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold placeholder:text-[#261812]/40 focus:outline-none"
                        value={customGuitarName}
                        onChange={(e) => setCustomGuitarName(e.target.value)}
                      />
                    </div>

                    <p className="text-xs font-medium text-[#6b5449] text-center">
                      Toque no traste para marcar o dedo (toque de novo para trocar 1–4). X = abafada, O = solta.
                    </p>

                    <div className="flex overflow-x-auto pb-3">
                      <div className="bg-[#fff0e6] rounded-2xl border border-[#261812]/15 p-4 pt-8 inline-flex items-start shadow-sm">
                        {/* Controles de Corda Solta/Abafada */}
                        <div className="flex flex-col justify-between mr-3 py-2 space-y-3">
                          {[5,4,3,2,1,0].map(sIdx => {
                             const state = customGuitarStrings[sIdx] || { fret: 0, finger: null };
                             const stringNames = ['E', 'A', 'D', 'G', 'B', 'e'];
                             return (
                               <div key={`ctrl-${sIdx}`} className="flex items-center gap-1.5 h-8">
                                 <span className="w-4 font-extrabold text-xs text-[#261812]">{stringNames[sIdx]}</span>
                                 <button
                                   type="button"
                                   style={{ minHeight: '32px' }}
                                   onClick={() => {
                                      const updated = [...customGuitarStrings];
                                      updated[sIdx] = { fret: null, finger: null };
                                      setCustomGuitarStrings(updated);
                                   }}
                                   className={`w-8 h-8 rounded-lg border font-bold text-xs transition-all ${state.fret === null ? 'bg-red-500 text-white border-red-600' : 'bg-white text-[#261812] border-[#261812]/20'}`}
                                 >X</button>
                                 <button
                                   type="button"
                                   style={{ minHeight: '32px' }}
                                   onClick={() => {
                                      const updated = [...customGuitarStrings];
                                      updated[sIdx] = { fret: 0, finger: null };
                                      setCustomGuitarStrings(updated);
                                   }}
                                   className={`w-8 h-8 rounded-lg border font-bold text-xs transition-all ${state.fret === 0 ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white text-[#261812] border-[#261812]/20'}`}
                                 >O</button>
                               </div>
                             );
                          })}
                        </div>

                        {/* Braço do Violão Gráfico */}
                        <div className="relative bg-[#3e2723] rounded-xl border-2 border-[#261812] flex shadow-inner">
                          <div className="w-3 bg-stone-200 border-r-2 border-[#261812] z-10 rounded-l-lg"></div>

                          {[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(fret => (
                            <div key={`fret-${fret}`} className="relative w-16 sm:w-20 border-r-2 border-zinc-400 flex flex-col justify-between py-2 space-y-3 shrink-0">
                              <span className="absolute -top-6 w-full text-center text-xs font-extrabold text-[#261812]">{fret}ª</span>

                              {([3, 5, 7, 9, 12, 15].includes(fret)) && (
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-stone-300 opacity-60 z-0"></div>
                              )}

                              {[5,4,3,2,1,0].map(sIdx => {
                                const state = customGuitarStrings[sIdx] || { fret: 0, finger: null };
                                const isSelected = state.fret === fret;
                                const stringThickness = ((6 - sIdx) / 2) + 0.5;

                                return (
                                  <div key={`pos-${sIdx}-${fret}`} className="relative h-8 flex items-center justify-center">
                                    <div className="absolute w-full bg-[#fce0b0] z-0" style={{ height: `${stringThickness}px` }}></div>

                                    <button
                                      type="button"
                                      style={{ minHeight: '32px' }}
                                      onClick={() => {
                                        const updated = [...customGuitarStrings];
                                        if (isSelected) {
                                          const curFinger = state.finger || 1;
                                          if (curFinger < 4) {
                                            updated[sIdx] = { fret, finger: curFinger + 1 };
                                          } else {
                                            updated[sIdx] = { fret: null, finger: null };
                                          }
                                        } else {
                                          updated[sIdx] = { fret, finger: 1 };
                                        }
                                        setCustomGuitarStrings(updated);
                                      }}
                                      className={`relative z-10 w-8 h-8 rounded-full border-2 text-xs font-extrabold transition-all ${
                                        isSelected
                                          ? 'bg-[#ff6b00] text-white border-white shadow'
                                          : 'bg-transparent border-transparent hover:bg-white/20'
                                      }`}
                                    >
                                      {isSelected ? state.finger || 1 : ''}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setCustomGuitarStrings(Array(6).fill(null).map(() => ({ fret: 0, finger: null })))}
                        className="min-h-[48px] px-4 rounded-xl bg-red-50 text-red-700 font-bold text-sm hover:bg-red-100 transition-colors"
                      >
                        Limpar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!customGuitarName.trim()) {
                            alert('Por favor, dê um nome para o acorde.');
                            return;
                          }

                          const tripletos: number[] = [];
                          for (let s = 0; s < 6; s++) {
                            const state = customGuitarStrings[s];
                            if (state && state.fret !== null) {
                              tripletos.push(s + 1, state.fret, state.finger || 0);
                            }
                          }

                          setMcChords(prev => [...prev, {
                            root: customGuitarName.toUpperCase(),
                            typeId: 'custom',
                            extId: 'none',
                            bass: 'none',
                            notes: [],
                            notesWithIndices: tripletos,
                            group: currentGroupName || 'GERAL',
                            isCustom: true,
                            instrument: 'Violão'
                          }]);

                          setIsGuitarCustomModalOpen(false);
                          setCustomGuitarStrings(Array(6).fill(null).map(() => ({ fret: 0, finger: null })));
                          setCustomGuitarName('C');
                        }}
                        className="flex-1 min-h-[48px] rounded-xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-sm shadow-sm flex items-center justify-center gap-1.5"
                      >
                        <Save className="w-4 h-4" /> Salvar acorde
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Conteúdo da Aba Escalas */}
        {mcActiveTab === 'escalas' && (() => {
          const termo = buscaEscala.trim().toLowerCase();
          const escalasFiltradas = SCALES.filter(s =>
            !termo || s.name.toLowerCase().includes(termo) || `${selScaleRoot} ${s.name}`.toLowerCase().includes(termo)
          );
          const favoritasEscalas = [
            { root: 'C', id: 'major', label: 'C Maior' },
            { root: 'G', id: 'major', label: 'G Maior' },
            { root: 'D', id: 'major', label: 'D Maior' },
            { root: 'A', id: 'minor', label: 'Am Natural' },
            { root: 'E', id: 'penta_min', label: 'Em Penta' },
            { root: 'A', id: 'penta_min', label: 'Am Penta' },
          ];
          const adicionarEscalaRapida = (root: string, scaleId: string) => {
            const scaleNotes = MusicEngine.generateScale(root, scaleId);
            const scaleName = SCALES.find(s => s.id === scaleId)?.name || 'Escala';
            if (scaleNotes) {
              setMcScales(prev => [...prev, { root, scaleId, scaleName, notes: scaleNotes }]);
              toast.success(`Escala ${root} ${scaleName} adicionada.`);
            }
          };
          const previewNotas = MusicEngine.generateScale(selScaleRoot, selScaleId) || [];

          return (
            <div className="space-y-4 text-sm">
              {/* Busca rápida */}
              <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6b5449] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={buscaEscala}
                    onChange={(e) => setBuscaEscala(e.target.value)}
                    placeholder="Buscar escala (ex.: Pentatônica, Menor, Maior)"
                    className="w-full min-h-[46px] pl-10 pr-3 py-2 bg-[#fff8f6]/70 focus:bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base placeholder:text-[#261812]/40 focus:outline-none"
                  />
                </div>
              </div>

              {/* Favoritas de 1 toque */}
              <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-2.5">
                <span className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block">
                  Mais usadas · 1 toque
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {favoritasEscalas.map(fav => (
                    <button
                      key={`${fav.root}-${fav.id}`}
                      type="button"
                      onClick={() => adicionarEscalaRapida(fav.root, fav.id)}
                      className="min-h-[44px] px-3 rounded-xl bg-[#fff8f6] hover:bg-[#fff0e6] border border-[#261812]/12 hover:border-[#ff6b00] text-[#261812] font-bold text-xs active:scale-95 transition-all"
                    >
                      + {fav.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Montar escala personalizada */}
              <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-4">
                <div>
                  <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-2">
                    1. Escolha o tom
                  </label>
                  <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
                    {ROOTS.map(r => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSelScaleRoot(r)}
                        className={`min-h-[44px] rounded-xl font-extrabold text-sm transition-all ${
                          selScaleRoot === r
                            ? 'bg-[#ff6b00] text-white shadow-sm'
                            : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/12'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-2">
                    2. Tipo de escala
                  </label>
                  <div className="space-y-2">
                    {escalasFiltradas.map(s => {
                      const notas = MusicEngine.generateScale(selScaleRoot, s.id) || [];
                      const isActive = selScaleId === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSelScaleId(s.id)}
                          className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                            isActive
                              ? 'bg-[#fff0e6] border-[#ff6b00] text-[#261812]'
                              : 'bg-[#fff8f6]/60 border-[#261812]/12 text-[#261812] hover:border-[#ff6b00]/40'
                          }`}
                        >
                          <p className="text-sm font-extrabold">{selScaleRoot} {s.name}</p>
                          <p className="text-xs text-[#6b5449] mt-0.5">{notas.join(' · ')}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {previewNotas.length > 0 && (
                  <div className="bg-[#fff8f6] rounded-xl p-3 border border-[#261812]/10">
                    <p className="text-xs font-bold text-[#6b5449]">Notas selecionadas:</p>
                    <p className="text-sm font-extrabold text-[#261812] mt-0.5">{previewNotas.join(' – ')}</p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    handleAddScale();
                    toast.success('Escala adicionada à aula.');
                  }}
                  className="w-full min-h-[52px] rounded-2xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-base shadow-md shadow-[#ff6b00]/20 flex items-center justify-center gap-2"
                >
                  <PlusCircle className="w-5 h-5" /> Adicionar escala à aula
                </button>
              </div>

              {mcScales.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block">
                    Escalas na aula ({mcScales.length})
                  </span>
                  {mcScales.map((sc, idx) => (
                    <div key={idx} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 flex justify-between items-center gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#261812] truncate">{sc.root} {sc.scaleName}</p>
                        <p className="text-xs text-[#6b5449] truncate">{(sc.notes || []).join(' · ')}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMcScales(prev => prev.filter((_, i) => i !== idx))}
                        aria-label="Remover escala"
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* Conteúdo da Aba Tablatura */}
        {mcActiveTab === 'tablatura' && (
          <div className="space-y-4 text-sm">
            <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-4">
              <div>
                <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">
                  Nome do riff ou música
                </label>
                <input
                  type="text"
                  placeholder="Ex.: Riff principal"
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#fff8f6]/70 focus:bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold placeholder:text-[#261812]/40 focus:outline-none"
                  value={newTabName}
                  onChange={(e) => setNewTabName(e.target.value)}
                />
              </div>

              {/* GRADE INTERATIVA DE TABLATURA */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#6b5449] block">
                  Toque numa casa abaixo e escolha o número (deslize para o lado →)
                </span>
                <div className="overflow-x-auto pb-2 rounded-xl border border-[#261812]/10 bg-[#fff8f6] p-2">
                  <div className="grid gap-1" style={{ gridTemplateColumns: 'auto repeat(32, 1fr)', minWidth: '1040px' }}>
                    {['e', 'B', 'G', 'D', 'A', 'E'].map((str, strIdx) => (
                      <React.Fragment key={strIdx}>
                        <div className="flex items-center justify-center bg-[#261812] text-[#ff6b00] font-extrabold text-xs rounded-md px-2 min-w-[26px]">{str}</div>
                        {Array.from({ length: 32 }).map((_, beat) => {
                          const isSelected = selectedBeatTablatura?.strIdx === strIdx && selectedBeatTablatura?.beat === beat;
                          const cellVal = newTabMatrix[strIdx]?.[beat] || '';
                          return (
                            <div
                              key={beat}
                              onClick={() => setSelectedBeatTablatura({ strIdx, beat })}
                              className={`h-9 w-full flex items-center justify-center cursor-pointer font-extrabold text-xs rounded-md border transition-all ${
                                isSelected
                                  ? 'bg-[#ff6b00] text-white border-[#ff6b00] shadow-sm scale-105'
                                  : cellVal
                                    ? 'bg-[#fff0e6] text-[#261812] border-[#ff6b00]/40'
                                    : 'bg-white text-[#6b5449] border-[#261812]/15 hover:border-[#ff6b00]/50'
                              }`}
                            >
                              {cellVal || '–'}
                            </div>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              {/* PAINEL DE DIGITAÇÃO RÁPIDA */}
              <div className="bg-[#fff8f6] rounded-2xl border border-[#261812]/10 p-3.5 space-y-3">
                <span className="text-xs font-bold text-[#261812] block text-center">
                  {selectedBeatTablatura
                    ? `Corda ${['e agudo', 'B', 'G', 'D', 'A', 'E grave'][selectedBeatTablatura.strIdx]} · Tempo ${selectedBeatTablatura.beat + 1}`
                    : 'Toque numa célula da grade acima para digitar'}
                </span>

                <div className="grid grid-cols-5 sm:grid-cols-7 gap-1.5">
                  {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'X', '-'].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        if (!selectedBeatTablatura) {
                          alert('Selecione uma célula na grade clicando nela primeiro.');
                          return;
                        }
                        const { strIdx, beat } = selectedBeatTablatura;
                        const updated = newTabMatrix.map(row => [...row]);
                        updated[strIdx][beat] = val === '-' ? '' : val;
                        setNewTabMatrix(updated);

                        setSelectedBeatTablatura({
                          strIdx,
                          beat: (beat + 1) % 16
                        });
                      }}
                      className="min-h-[44px] rounded-xl bg-[#261812] text-white font-extrabold text-sm hover:bg-[#ff6b00] active:scale-95 transition-all"
                    >
                      {val}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedBeatTablatura) return;
                      const { strIdx, beat } = selectedBeatTablatura;
                      setSelectedBeatTablatura({
                        strIdx,
                        beat: (beat - 1 + 32) % 32
                      });
                    }}
                    className="min-h-[44px] px-2 rounded-xl bg-white border border-[#261812]/15 text-[#261812] font-bold text-xs flex items-center justify-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" /> Voltar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedBeatTablatura) return;
                      const { strIdx, beat } = selectedBeatTablatura;
                      setSelectedBeatTablatura({
                        strIdx,
                        beat: (beat + 1) % 32
                      });
                    }}
                    className="min-h-[44px] px-2 rounded-xl bg-white border border-[#261812]/15 text-[#261812] font-bold text-xs flex items-center justify-center gap-1"
                  >
                    Avançar <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewTabMatrix(Array(6).fill(null).map(() => Array(32).fill('')));
                    }}
                    className="min-h-[44px] px-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 font-bold text-xs flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="w-4 h-4" /> Limpar
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleAddTablature}
                  className="w-full min-h-[52px] rounded-2xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-base shadow-md shadow-[#ff6b00]/20 flex items-center justify-center gap-2"
                >
                  <PlusCircle className="w-5 h-5" /> Adicionar tablatura à aula
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newTabName.trim()) { alert('Digite um nome para a tablatura antes de salvar na biblioteca.'); return; }
                      try {
                        const token = localStorage.getItem('acorde_token');
                        const res = await fetch('/api/materiais-salvos', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                          body: JSON.stringify({ tipo: 'tablatura', titulo: newTabName, conteudo: { matrix: newTabMatrix } })
                        });
                        if (res.ok) { toast.success('Tablatura salva na biblioteca! 📚'); }
                        else { toast.error('Erro ao salvar na biblioteca.'); }
                      } catch(e) { toast.error('Erro ao salvar na biblioteca.'); }
                    }}
                    className="min-h-[46px] px-3 rounded-xl bg-[#261812] text-white font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-4 h-4 text-[#ff6b00]" /> Salvar na biblioteca
                  </button>
                  <button
                    type="button"
                    onClick={async () => { await fetchMateriaisSalvos('tablatura'); setShowBibliotecaModal('tablatura'); }}
                    className="min-h-[46px] px-3 rounded-xl bg-[#fff0e6] text-[#261812] border border-[#ff6b00]/30 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <FolderOpen className="w-4 h-4 text-[#ff6b00]" /> Abrir biblioteca
                  </button>
                </div>
              </div>
            </div>

            {mcTablatures.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block">
                  Tablaturas na aula ({mcTablatures.length})
                </span>
                {mcTablatures.map((tab, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 space-y-2">
                    <div className="flex justify-between items-center gap-2">
                      <p className="text-sm font-extrabold text-[#261812] truncate">{tab.name}</p>
                      <button
                        type="button"
                        onClick={() => setMcTablatures(prev => prev.filter((_, i) => i !== idx))}
                        aria-label="Remover tablatura"
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <div className="grid gap-0.5" style={{ gridTemplateColumns: 'auto repeat(16, 1fr)', minWidth: '340px' }}>
                        {['e','B','G','D','A','E'].map((str, strIdx) => (
                          <React.Fragment key={strIdx}>
                            <div className="flex items-center justify-center bg-[#261812] text-[#ff6b00] font-bold text-xs rounded px-1 min-w-[20px]">{str}</div>
                            {Array.from({ length: 16 }).map((_, beat) => (
                              <div key={beat} className="h-6 flex items-center justify-center bg-[#fff8f6] border border-[#261812]/10 rounded text-xs font-bold text-[#261812]">
                                {tab.matrix?.[strIdx]?.[beat] || '–'}
                              </div>
                            ))}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Conteúdo da Aba Bateria */}
        {mcActiveTab === 'bateria' && (
          <div className="space-y-4 text-sm">
            {/* PADS DE BATERIA */}
            <div className="bg-[#261812] text-white rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-extrabold text-[#feccba]">
                  Toque os pads para gravar no passo atual
                </span>
                <span className="text-xs font-bold bg-white/10 text-[#ffcc22] px-2.5 py-1 rounded-full">
                  Passo {selectedBeatStep + 1} / 16
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Bumbo', emoji: '🔊', color: 'bg-red-600 hover:bg-red-500', action: () => synth.playKick(0), row: 0 },
                  { label: 'Caixa', emoji: '🥁', color: 'bg-blue-600 hover:bg-blue-500', action: () => synth.playSnare(0), row: 1 },
                  { label: 'Chimbal', emoji: '🔔', color: 'bg-amber-500 hover:bg-amber-400 text-[#261812]', action: () => synth.playHihat(0), row: 2 },
                  { label: 'Aro', emoji: '🔈', color: 'bg-emerald-600 hover:bg-emerald-500', action: () => synth.playRimshot(0), row: 3 }
                ].map((pad) => {
                  const activeStepsCount = newDrumMatrix[pad.row]?.filter(Boolean).length || 0;
                  return (
                    <button
                      key={pad.label}
                      type="button"
                      onClick={() => {
                        pad.action();
                        const updated = newDrumMatrix.map(r => [...r]);
                        updated[pad.row][selectedBeatStep] = true;
                        setNewDrumMatrix(updated);
                        setSelectedBeatStep(prev => (prev + 1) % 16);
                      }}
                      className={`min-h-[76px] p-3 rounded-2xl font-extrabold transition-all active:scale-95 flex flex-col items-center justify-center gap-1 shadow-sm ${pad.color}`}
                    >
                      <span className="text-2xl leading-none">{pad.emoji}</span>
                      <span className="text-sm leading-tight">{pad.label}</span>
                      <span className="text-xs opacity-90 bg-black/20 px-2 py-0.5 rounded-full">
                        {activeStepsCount} ativos
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">
                    Nome do ritmo
                  </label>
                  <input
                    type="text"
                    placeholder="Ex.: Baião, Pop, Rock"
                    className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#fff8f6]/70 focus:bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold placeholder:text-[#261812]/40 focus:outline-none"
                    value={newDrumName}
                    onChange={(e) => setNewDrumName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">
                    Velocidade (BPM)
                  </label>
                  <input
                    type="number"
                    min={40} max={240}
                    className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#fff8f6]/70 focus:bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold focus:outline-none"
                    value={newDrumBpm}
                    onChange={(e) => setNewDrumBpm(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#6b5449]">Grade de 16 passos (deslize →)</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedBeatStep(0)}
                      className="min-h-[44px] px-3 rounded-xl bg-[#fff0e6] text-[#ff6b00] font-bold text-xs"
                    >
                      Início (1)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewDrumMatrix(Array(4).fill(null).map(() => Array(16).fill(false)));
                        setSelectedBeatStep(0);
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-red-50 text-red-700 font-bold text-xs"
                    >
                      Limpar
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto pb-1">
                  <div className="grid gap-1" style={{ gridTemplateColumns: 'auto repeat(16, 1fr)', minWidth: '520px' }}>
                    {[
                      { label: '🔊 Bumbo', row: 0 },
                      { label: '🥁 Caixa', row: 1 },
                      { label: '🔔 Chimbal', row: 2 },
                      { label: '🔈 Aro', row: 3 }
                    ].map(({ label, row }) => (
                      <React.Fragment key={row}>
                        <div className="flex items-center bg-[#261812] text-white font-bold text-xs rounded-lg px-2.5 whitespace-nowrap min-w-[88px]">
                          {label}
                        </div>
                        {Array.from({ length: 16 }).map((_, beat) => {
                          const isActiveStep = drumCurrentStep === beat && isPlayingDrum;
                          const isCursorStep = selectedBeatStep === beat && !isPlayingDrum;
                          const isOn = !!newDrumMatrix[row]?.[beat];
                          return (
                            <button
                              key={beat}
                              type="button"
                              style={{ minHeight: '38px' }}
                              onClick={() => {
                                setSelectedBeatStep(beat);
                                const updated = newDrumMatrix.map(r => [...r]);
                                updated[row][beat] = !updated[row][beat];
                                setNewDrumMatrix(updated);
                              }}
                              className={`h-9 rounded-lg border transition-all active:scale-95 flex items-center justify-center ${
                                isOn
                                  ? 'bg-[#ff6b00] border-[#ff6b00] text-white'
                                  : 'bg-[#fff8f6] hover:bg-[#fff0e6] border-[#261812]/15 text-[#261812]'
                              } ${beat % 4 === 0 ? 'border-l-2 border-l-[#261812]/40' : ''} ${
                                isActiveStep ? 'ring-2 ring-[#261812]' : ''
                              } ${
                                isCursorStep ? 'ring-2 ring-amber-400' : ''
                              }`}
                            >
                              {isOn && <span className="font-extrabold text-xs">●</span>}
                            </button>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const intervalTime = (60 / newDrumBpm) / 4 * 1000;
                    if (isPlayingDrum) {
                      if (drumIntervalId) clearInterval(drumIntervalId);
                      setIsPlayingDrum(false);
                      setDrumIntervalId(null);
                      setDrumCurrentStep(0);
                    } else {
                      setIsPlayingDrum(true);
                      let step = 0;
                      const id = setInterval(() => {
                        setNewDrumMatrix(current => {
                          if (current[0][step]) synth.playKick(0);
                          if (current[1][step]) synth.playSnare(0);
                          if (current[2][step]) synth.playHihat(0);
                          if (current[3][step]) synth.playRimshot(0);
                          return current;
                        });
                        setDrumCurrentStep(step);
                        step = (step + 1) % 16;
                      }, intervalTime);
                      setDrumIntervalId(id);
                    }
                  }}
                  className={`min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                    isPlayingDrum ? 'bg-red-600 text-white' : 'bg-[#261812] text-white hover:bg-[#3a251c]'
                  }`}
                >
                  {isPlayingDrum ? <><Square className="w-4 h-4" /> Parar</> : <><Play className="w-4 h-4 text-[#ff6b00]" /> Ouvir</>}
                </button>
                <button
                  type="button"
                  onClick={handleAddDrum}
                  className="min-h-[50px] rounded-2xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-sm shadow-md shadow-[#ff6b00]/20 flex items-center justify-center gap-2"
                >
                  <PlusCircle className="w-5 h-5" /> Salvar batida
                </button>
              </div>
            </div>

            {mcDrums.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block">
                  Ritmos na aula ({mcDrums.length})
                </span>
                {mcDrums.map((drum, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 space-y-2">
                    <div className="flex justify-between items-center gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#261812] truncate">{drum.name}</p>
                        <span className="text-xs font-bold text-[#ff6b00]">{drum.bpm} BPM</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMcDrums(prev => prev.filter((_, i) => i !== idx))}
                        aria-label="Remover ritmo"
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <DrumsVisualizer rhythmName={drum.name} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Conteúdo da Aba Melodia */}
        {mcActiveTab === 'melodia' && (
          <div className="space-y-4 text-sm">
            <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-4">
              <div>
                <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">
                  Nome da melodia
                </label>
                <input
                  type="text"
                  placeholder="Ex.: Solo principal, Refrão"
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#fff8f6]/70 focus:bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold placeholder:text-[#261812]/40 focus:outline-none"
                  value={newMelodyName}
                  onChange={(e) => setNewMelodyName(e.target.value)}
                />
              </div>

              {/* Alternância clara Mão Direita / Mão Esquerda */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => { setMelodyHand('direita'); setLeftTarget(null); }}
                    className={`min-h-[54px] px-3 py-2.5 rounded-2xl font-extrabold text-sm transition-all flex flex-col items-center justify-center leading-tight ${
                      melodyHand === 'direita'
                        ? 'bg-[#1e40af] text-white shadow-md shadow-[#1e40af]/25'
                        : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/15'
                    }`}
                  >
                    <span>✋ Mão direita</span>
                    <span className={`text-xs font-semibold ${melodyHand === 'direita' ? 'text-blue-100' : 'text-[#6b5449]'}`}>
                      Melodia
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMelodyHand('esquerda')}
                    className={`min-h-[54px] px-3 py-2.5 rounded-2xl font-extrabold text-sm transition-all flex flex-col items-center justify-center leading-tight ${
                      melodyHand === 'esquerda'
                        ? 'bg-[#047857] text-white shadow-md shadow-[#047857]/25'
                        : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/15'
                    }`}
                  >
                    <span>🤚 Mão esquerda</span>
                    <span className={`text-xs font-semibold ${melodyHand === 'esquerda' ? 'text-emerald-100' : 'text-[#6b5449]'}`}>
                      Acompanhamento
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setEscrita('esqAcordes')} className="min-h-[48px] px-3 rounded-xl bg-[#261812] text-white font-bold text-xs sm:text-sm">✍️ Escrever acordes (mão esq.)</button>
                  <button type="button" onClick={() => setEscrita('esqNotas')} className="min-h-[48px] px-3 rounded-xl bg-white border border-[#261812]/15 text-[#261812] font-bold text-xs sm:text-sm">✍️ Escrever notas (mão esq.)</button>
                </div>
                <button type="button" onClick={() => salvarNotacao(notacao === 'cifra' ? 'nome' : 'cifra')} className="w-full min-h-[40px] rounded-xl bg-white border border-[#261812]/15 text-[#261812] font-bold text-xs">
                  Mostrar notas como: <b>{notacao === 'cifra' ? 'C D E' : 'Dó Ré Mi'}</b> (toque para trocar)
                </button>
                {/* Botão sempre visível para novo tempo só com a mão esquerda */}
                <button
                  type="button"
                  onClick={novoTempoSoEsquerda}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-600/35 text-emerald-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Novo tempo só com a mão esquerda (pausa na direita)</span>
                </button>

                <p className="text-xs font-medium text-[#6b5449] text-center leading-snug">
                  {melodyHand === 'direita'
                    ? 'Toque nas teclas abaixo para adicionar notas na mão direita.'
                    : `Adicionando mão esquerda em cima do tempo ${leftTarget !== null ? leftTarget + 1 : newMelodyNotes.length || 1}. Toque numa nota abaixo para trocar o tempo.`}
                </p>

                {/* TECLADO DE PIANO GRANDE (2 OITAVAS) */}
                <div className="space-y-1">
                  <div className="overflow-x-auto pb-2 rounded-2xl">
                    <div className="relative flex h-44 rounded-2xl border border-[#261812]/20 bg-[#261812] p-1.5 select-none shadow-inner" style={{ width: '712px' }}>
                      <div className="relative flex w-full h-full" style={{ width: '700px' }}>
                        {/* Teclas Brancas (50px x 164px) */}
                        {['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5'].map((note) => {
                          const isActive = newMelodyNotes[newMelodyNotes.length - 1] === note;
                          const activeColor = melodyHand === 'esquerda' ? 'bg-[#047857] text-white' : 'bg-[#ff6b00] text-white';
                          return (
                            <button
                              key={note}
                              type="button"
                              onClick={() => tocarTeclaMelodia(note)}
                              style={{ width: '50px' }}
                              className={`h-full border border-[#261812]/25 rounded-b-xl flex-shrink-0 flex flex-col justify-end pb-3 items-center font-extrabold text-sm transition-all active:scale-[0.98] ${
                                isActive
                                  ? `${activeColor} shadow-inner`
                                  : 'bg-white text-[#261812] hover:bg-[#fff8f6]'
                              }`}
                            >
                              {notaTela(note)}
                            </button>
                          );
                        })}

                        {/* Teclas Pretas (34px x 104px) */}
                        {[
                          { note: 'C#4', left: 33 },
                          { note: 'D#4', left: 83 },
                          { note: 'F#4', left: 183 },
                          { note: 'G#4', left: 233 },
                          { note: 'A#4', left: 283 },
                          { note: 'C#5', left: 383 },
                          { note: 'D#5', left: 433 },
                          { note: 'F#5', left: 533 },
                          { note: 'G#5', left: 583 },
                          { note: 'A#5', left: 633 }
                        ].map(({ note, left }) => {
                          const isActive = newMelodyNotes[newMelodyNotes.length - 1] === note;
                          return (
                            <button
                              key={note}
                              type="button"
                              onClick={() => tocarTeclaMelodia(note)}
                              style={{ left: `${left}px`, width: '34px', height: '104px' }}
                              className={`absolute top-0 rounded-b-lg border border-[#261812] flex-shrink-0 flex flex-col justify-end pb-2 items-center font-bold text-xs text-white z-10 shadow transition-all active:scale-[0.97] ${
                                isActive
                                  ? 'bg-[#ff6b00]'
                                  : 'bg-[#261812] hover:bg-[#3a251c]'
                              }`}
                            >
                              {notaTela(note)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#6b5449] text-right">Deslize o teclado para ver a 2ª oitava →</p>
                </div>
              </div>

              {/* Notas sequenciadas + ações rápidas */}
              <div className="bg-[#261812] text-white rounded-2xl p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#feccba]">
                    Melodia atual ({newMelodyNotes.length} {newMelodyNotes.length === 1 ? 'tempo' : 'tempos'})
                  </span>
                  <div className="flex items-center gap-2 text-xs text-white/80">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#047857] inline-block" /> Esq</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#1e40af] inline-block" /> Dir</span>
                  </div>
                </div>

                <div className="bg-black/30 rounded-xl p-3 min-h-[60px] flex flex-wrap gap-2 items-end">
                  {newMelodyNotes.length > 0 ? (
                    newMelodyNotes.map((note, i) => {
                      const alvo = melodyHand === 'esquerda' && (leftTarget ?? newMelodyNotes.length - 1) === i;
                      const ehPausa = !/^[A-G]/.test(String(note || ''));
                      return (
                        <button
                          type="button"
                          key={i}
                          onClick={() => { setMelodyHand('esquerda'); setLeftTarget(i); }}
                          style={{ minHeight: '44px' }}
                          className={`flex flex-col items-center justify-end gap-1 p-1 rounded-xl transition-all ${
                            alvo ? 'ring-2 ring-emerald-400 bg-white/10' : 'hover:bg-white/5'
                          }`}
                          title="Toque para pôr notas da mão esquerda em cima deste tempo"
                        >
                          {(newMelodyLeft[i] || []).map((l, li) => (
                            <span key={li} className="bg-[#047857] text-white px-2 py-0.5 rounded-md text-xs font-extrabold min-w-[32px] text-center">
                              {notaTela(l)}
                            </span>
                          ))}
                          {ehPausa ? (
                            <span className="border-2 border-dashed border-white/40 text-white/70 px-2.5 py-1 rounded-lg text-sm font-extrabold min-w-[36px] text-center">
                              –
                            </span>
                          ) : (
                            <span className="bg-[#1e40af] text-white px-2.5 py-1 rounded-lg text-sm font-extrabold min-w-[36px] text-center">
                              {notaTela(note)}
                            </span>
                          )}
                        </button>
                      );
                    })
                  ) : (
                    <span className="text-white/60 text-xs self-center">
                      Nenhuma nota ainda. Toque nas teclas do piano acima para começar.
                    </span>
                  )}
                </div>

                {/* Botões Ouvir, Desfazer última nota e Limpar */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={newMelodyNotes.length === 0}
                    onClick={() => tocarMelodiaComEsquerda(newMelodyNotes, newMelodyLeft)}
                    className="min-h-[46px] px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm disabled:opacity-40 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Play className="w-4 h-4 shrink-0" /> Ouvir
                  </button>
                  <button
                    type="button"
                    disabled={newMelodyNotes.length === 0}
                    onClick={() => {
                      const idx = leftTarget ?? newMelodyNotes.length - 1;
                      if (melodyHand === 'esquerda' && (newMelodyLeft[idx] || []).length > 0) {
                        setNewMelodyLeft(prev => prev.map((l, i) => i === idx ? l.slice(0, -1) : l));
                        return;
                      }
                      setNewMelodyNotes(prev => prev.slice(0, -1));
                      setNewMelodyLeft(prev => prev.slice(0, newMelodyNotes.length - 1));
                      setLeftTarget(null);
                    }}
                    className="min-h-[46px] px-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm disabled:opacity-40 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Undo2 className="w-4 h-4 shrink-0" /> Desfazer
                  </button>
                  <button
                    type="button"
                    disabled={newMelodyNotes.length === 0}
                    onClick={() => { setNewMelodyNotes([]); setNewMelodyLeft([]); setLeftTarget(null); }}
                    className="min-h-[46px] px-2 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-bold text-xs sm:text-sm disabled:opacity-40 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" /> Limpar
                  </button>
                </div>

                {/* Separar frases */}
                <button
                  type="button"
                  disabled={newMelodyNotes.length === 0}
                  onClick={() => {
                    if (newMelodyNotes.length === 0) return;
                    setMelodyPhrases(prev => [...prev, [...newMelodyNotes]]);
                    setMelodyPhrasesLeft(prev => [...prev, newMelodyNotes.map((_, i) => newMelodyLeft[i] || [])]);
                    setNewMelodyNotes([]);
                    setNewMelodyLeft([]);
                    setLeftTarget(null);
                  }}
                  className="w-full min-h-[46px] px-3 rounded-xl bg-[#ff6b00]/20 hover:bg-[#ff6b00]/30 border border-[#ff6b00]/60 text-[#feccba] font-bold text-xs sm:text-sm disabled:opacity-40 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Scissors className="w-4 h-4 shrink-0" /> Nova frase / pausa (guardar bloco atual)
                </button>

                {/* Preview das frases separadas */}
                {melodyPhrases.length > 0 && (
                  <div className="bg-black/25 rounded-xl p-3 space-y-2 border border-white/10">
                    <p className="text-xs font-bold text-[#ff6b00]">Frases guardadas ({melodyPhrases.length}):</p>
                    {melodyPhrases.map((phrase, pi) => (
                      <div key={pi} className="flex items-center justify-between gap-2 bg-white/5 rounded-lg px-2.5 py-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="bg-[#ff6b00] text-white font-bold text-xs px-2 py-0.5 rounded shrink-0">P{pi+1}</span>
                          <p className="text-xs text-[#feccba] truncate">{phrase.map(translateNote).join(' · ')}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setMelodyPhrases(prev => prev.filter((_, i) => i !== pi)); setMelodyPhrasesLeft(prev => prev.filter((_, i) => i !== pi)); }}
                          aria-label="Remover frase"
                          className="min-w-[44px] min-h-[44px] rounded-lg text-red-400 hover:bg-red-500/20 flex items-center justify-center shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  const allPhrases = [...melodyPhrases, ...(newMelodyNotes.length > 0 ? [newMelodyNotes] : [])];
                  if (!newMelodyName.trim() || allPhrases.length === 0) {
                    alert('Por favor, dê um nome e adicione pelo menos uma nota ou frase.');
                    return;
                  }
                  const allNotes = allPhrases.flat();
                  const allPhrasesLeft = [
                    ...melodyPhrases.map((ph, i) => ph.map((_, j) => melodyPhrasesLeft[i]?.[j] || [])),
                    ...(newMelodyNotes.length > 0 ? [newMelodyNotes.map((_, i) => newMelodyLeft[i] || [])] : [])
                  ];
                  const allLeft = allPhrasesLeft.flat();
                  const temEsquerda = allLeft.some(l => l.length > 0);
                  setMcMelody(prev => [...prev, {
                    name: newMelodyName.toUpperCase(),
                    notes: allNotes,
                    phrases: allPhrases.length > 1 ? allPhrases : undefined,
                    ...(temEsquerda ? { left: allLeft, phrasesLeft: allPhrases.length > 1 ? allPhrasesLeft : undefined } : {})
                  }]);
                  setNewMelodyNotes([]);
                  setNewMelodyLeft([]);
                  setMelodyPhrases([]);
                  setMelodyPhrasesLeft([]);
                  setLeftTarget(null);
                  setMelodyHand('direita');
                  setNewMelodyName('NOVA MELODIA / GUIA');
                  toast.success('Melodia adicionada à ficha. Lembre de tocar em Salvar ficha no final.');
                }}
                className="w-full min-h-[52px] rounded-2xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-base shadow-md shadow-[#ff6b00]/20 flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-5 h-5" /> Adicionar melodia à aula
              </button>
            </div>

            {/* Listagem de Melodias Salvas */}
            {mcMelody.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block">
                  Melodias na aula ({mcMelody.length})
                </span>
                {mcMelody.map((mel, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 space-y-2">
                    <div className="flex justify-between items-center gap-2">
                      <p className="text-sm font-extrabold text-[#261812] truncate">{mel.name}</p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => tocarMelodiaComEsquerda(mel.notes || [], mel.left || [])}
                          className="min-h-[44px] px-3 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1"
                        >
                          <Play className="w-4 h-4" /> Ouvir
                        </button>
                        <button
                          type="button"
                          onClick={() => setMcMelody(prev => prev.filter((_, i) => i !== idx))}
                          aria-label="Remover melodia"
                          className="min-w-[44px] min-h-[44px] rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <MelodiaBimanual mel={{ ...mel, name: undefined }} tamanho="pequeno" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Conteúdo da Aba Exercícios / Desafios */}
        {mcActiveTab === 'exercicios' && (
          <div className="space-y-4 text-sm">
            <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-3.5">
              <div>
                <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">
                  Título do desafio
                </label>
                <input
                  type="text"
                  placeholder="Ex.: Ligados em Sol menor"
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#fff8f6]/70 focus:bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold placeholder:text-[#261812]/40 focus:outline-none"
                  value={exTitle}
                  onChange={(e) => setExTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">
                  Instruções para o aluno
                </label>
                <textarea
                  placeholder="O que o aluno precisa fazer para concluir..."
                  rows={3}
                  className="w-full p-3.5 bg-[#fff8f6]/70 focus:bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base placeholder:text-[#261812]/40 focus:outline-none"
                  value={exDesc}
                  onChange={(e) => setExDesc(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">
                  Recompensa em XP
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { pts: 50, label: '+50 XP', sub: 'Fácil' },
                    { pts: 100, label: '+100 XP', sub: 'Médio' },
                    { pts: 200, label: '+200 XP', sub: 'Difícil' }
                  ].map(opt => (
                    <button
                      key={opt.pts}
                      type="button"
                      onClick={() => setExPoints(opt.pts)}
                      className={`min-h-[50px] p-2 rounded-xl flex flex-col items-center justify-center transition-all ${
                        exPoints === opt.pts
                          ? 'bg-[#ff6b00] text-white shadow-sm'
                          : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/15'
                      }`}
                    >
                      <span className="text-sm font-extrabold">{opt.label}</span>
                      <span className={`text-xs ${exPoints === opt.pts ? 'text-white/90' : 'text-[#6b5449]'}`}>{opt.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddExercise}
                className="w-full min-h-[52px] rounded-2xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-base shadow-md shadow-[#ff6b00]/20 flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-5 h-5" /> Adicionar desafio à aula
              </button>
            </div>

            {mcExercises.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block">
                  Desafios na aula ({mcExercises.length})
                </span>
                {mcExercises.map((ex, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 flex justify-between items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-[#261812] truncate">{ex.title}</p>
                      {ex.description && <p className="text-xs text-[#6b5449] mt-0.5 line-clamp-2">{ex.description}</p>}
                      <span className="inline-block mt-1 text-xs font-bold text-[#ff6b00] bg-[#fff0e6] px-2.5 py-0.5 rounded-full">
                        +{ex.points} XP
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMcExercises(prev => prev.filter((_, i) => i !== idx))}
                      aria-label="Remover desafio"
                      className="min-w-[44px] min-h-[44px] rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Conteúdo da Aba Studio */}
        {mcActiveTab === 'studio' && (
          <div className="space-y-4 text-sm">
            <div className="bg-[#261812] text-white rounded-2xl p-5 shadow-sm space-y-4 text-center">
              <span className="text-xs font-extrabold text-[#feccba] uppercase tracking-wide block">
                Gravar áudio guia na hora
              </span>

              <div className="flex justify-center items-center py-1">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 shadow-lg shadow-red-600/35 active:scale-95 flex items-center justify-center text-white transition-all"
                    aria-label="Iniciar gravação"
                  >
                    <Mic className="w-7 h-7" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="w-16 h-16 rounded-full bg-[#ff6b00] shadow-lg shadow-[#ff6b00]/40 active:scale-95 flex items-center justify-center text-white animate-pulse transition-all"
                    aria-label="Parar gravação"
                  >
                    <Square className="w-7 h-7 fill-current" />
                  </button>
                )}
              </div>

              <p className="text-xs text-[#feccba]/90 font-medium">
                {!isRecording
                  ? 'Toque no botão vermelho para gravar um áudio de apoio para o aluno.'
                  : 'Gravando áudio… toque no botão laranja para parar e anexar.'}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-2.5">
              <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block">
                Ou enviar arquivo do celular (.mp3, .wav, foto)
              </label>
              <label className="min-h-[50px] px-4 py-3 rounded-xl bg-[#fff8f6] border border-dashed border-[#ff6b00]/50 text-[#261812] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer hover:bg-[#fff0e6] transition-colors">
                <Upload className="w-4 h-4 text-[#ff6b00]" />
                <span>{studioLoading ? 'Enviando arquivo…' : 'Escolher áudio ou imagem'}</span>
                <input
                  type="file"
                  accept="audio/*,image/*"
                  disabled={studioLoading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      await uploadStudioFile(file);
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>

            {mcRecordings.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block">
                  Áudios na aula ({mcRecordings.length})
                </span>
                {mcRecordings.map((rec, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <Volume2 className="w-4 h-4 text-[#ff6b00] shrink-0" />
                        <p className="text-sm font-bold text-[#261812] truncate">{rec.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMcRecordings(prev => prev.filter((_, i) => i !== idx))}
                        aria-label="Remover áudio"
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <audio src={getMediaStreamUrl(rec.url)} controls className="h-10 w-full" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
              </div>

              {/* Rodapé fixo do bottom sheet */}
              <div
                className="shrink-0 bg-white border-t border-[#261812]/10 px-4 pt-3"
                style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
              >
                <button
                  type="button"
                  onClick={() => setMcActiveTab('geral')}
                  className="w-full min-h-[48px] rounded-2xl bg-[#261812] hover:bg-[#3a251c] text-white text-sm font-bold transition-colors"
                >
                  Concluir e voltar à aula
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const filteredSolicitacoes = user?.role === 'admin' ? solicitacoesList : solicitacoesList.filter(s => alunosList.some((a: any) => a.id === s.aluno_id));
  const filteredTreinos = user?.role === 'admin' ? treinosAlunos : treinosAlunos.filter(t => alunosList.some((a: any) => a.id === t.aluno_id));

  if (loading) return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#1a0a05] text-[#ff6b00] font-['Space_Mono'] select-none">
      <style>{`
        @keyframes splashLoading {
          0% { width: 0%; }
          50% { width: 65%; }
          100% { width: 100%; }
        }
      `}</style>
      <div className="flex flex-col items-center gap-6 max-w-[280px] w-full text-center">
        <img 
          src="/assets/Logo Laranja.png" 
          alt="Studio Acorde" 
          className="w-48 object-contain animate-pulse" 
        />
        <div className="w-full h-5 bg-[#261812] border-4 border-black p-0.5 overflow-hidden shadow-[2px_2px_0_#000]">
          <div 
            className="h-full bg-[#ff6b00]"
            style={{ animation: 'splashLoading 2s infinite ease-in-out' }}
          />
        </div>
        <span className="text-[9px] font-black tracking-widest uppercase text-[#8e7164] animate-pulse">
          Carregando...
        </span>
      </div>
    </div>
  );

  return (
    <div className="area-app min-h-screen flex items-center justify-center p-0 md:p-8 overflow-hidden" data-theme={theme}>
      
      {/* MOBILE SIMULATOR WRAPPER */}
      <div className="app-shell w-full h-screen relative overflow-hidden flex flex-col">
        
        {/* Notch simulation */}
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-black rounded-b-2xl z-50"></div>

        <header className="app-header flex items-center justify-between shrink-0">
          <img className="app-logo" src="/logo-studio-acorde.png" alt="Studio Acorde" />
          <button type="button" onClick={() => setActiveProfessorTab('perfil')} aria-label="Abrir perfil" className="w-11 h-11 border-2 border-black bg-[#ffcc22] text-black font-bold">{String(professorData?.nome || 'P').charAt(0).toUpperCase()}</button>
        </header>

        {/* SCROLL CONTENT */}
        <div className="app-scroll flex-1 overflow-auto pb-24 scrollbar-hide">
          <div className="px-4 py-5 space-y-5">
            {activeProfessorTab === 'home' && (() => {
              const todayDateStr = format(new Date(), 'yyyy-MM-dd');
              const presencasPendentes = agendaCompleta.filter((a: any) => {
                const d = a.data ? String(a.data).split('T')[0] : '';
                return d <= todayDateStr && ['pendente', 'aguardando_confirmacao'].includes(a.status);
              });
              const fichasPendentes = agendaCompleta.filter((a: any) => {
                return a.status === 'realizada' && (!a.conteudo || a.conteudo.trim() === '' || a.conteudo === '{}');
              });
              const trofeusCount = filteredSolicitacoes.length;

              return (
                <div className="space-y-4">
                  {/* Saudação do Professor */}
                  <div>
                    <p className="app-subtle text-xs font-bold uppercase tracking-wide">
                      {format(new Date(), `EEEE, d 'de' MMMM`, { locale: ptBR })}
                    </p>
                    <h1 className="app-section-title">
                      Olá, {String(professorData?.nome || 'professor').split(' ')[0]}.
                    </h1>
                  </div>

                  <button type="button" className="compact-row w-full text-left" onClick={() => setVisorAberto(true)}><span className="icon-box">🎤</span><span className="flex-1"><strong>Visor de afinação</strong><small>Monte exercícios de canto e veja os treinos dos alunos</small></span><b>→</b></button>
                  {visorAberto && <React.Suspense fallback={null}><VisorAfinacaoApp modo="professor" onFechar={() => setVisorAberto(false)} /></React.Suspense>}

                  {/* 1. Pendências em 3 blocos com número */}
                  <div>
                    <div className="section-row" style={{ margin: '0 0 8px' }}>
                      <h4>Pendências</h4>
                      <button 
                        type="button" 
                        className="link bg-transparent border-0 p-0 text-xs font-bold" 
                        onClick={() => setActiveProfessorTab('agenda')}
                      >
                        Ver agenda →
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div 
                        onClick={() => setActiveProfessorTab('agenda')}
                        className="pending-card flex-col items-center justify-center text-center p-2.5 cursor-pointer hover:border-[#ff6b00] transition-colors"
                      >
                        <span className="count">{String(presencasPendentes.length).padStart(2, '0')}</span>
                        <strong className="mt-2 text-xs">Presenças</strong>
                        <p className="text-[10px]">A marcar</p>
                      </div>
                      <div 
                        onClick={() => setActiveProfessorTab('agenda')}
                        className="pending-card flex-col items-center justify-center text-center p-2.5 cursor-pointer hover:border-[#ff6b00] transition-colors"
                      >
                        <span className="count">{String(fichasPendentes.length).padStart(2, '0')}</span>
                        <strong className="mt-2 text-xs">Fichas</strong>
                        <p className="text-[10px]">Para concluir</p>
                      </div>
                      <div 
                        onClick={() => { setActiveProfessorTab('jogos'); fetchSolicitacoes(); }}
                        className="pending-card flex-col items-center justify-center text-center p-2.5 cursor-pointer hover:border-[#ff6b00] transition-colors"
                      >
                        <span className="count">{String(trofeusCount).padStart(2, '0')}</span>
                        <strong className="mt-2 text-xs">Troféus</strong>
                        <p className="text-[10px]">Pedidos</p>
                      </div>
                    </div>
                  </div>

                  {/* 2. Aulas do dia em cartões com horário grande (sem sala e sem instrumento) e Registrar aula */}
                  <div>
                    <div className="section-row">
                      <h4>Aulas de hoje</h4>
                      <span className="pill">{aulasHoje.length} {aulasHoje.length === 1 ? 'aula' : 'aulas'}</span>
                    </div>

                    {aulasHoje.length > 0 ? (
                      <div className="space-y-3">
                        {aulasHoje.map((aula: any, idx: number) => {
                          const isDone = aula.status === 'realizada';
                          const isFalta = aula.status === 'falta' || aula.status === 'falta_aluno';
                          const isPrimeira = idx === 0;

                          return (
                            <div key={aula.id || idx} className={`today-card ${isDone ? 'feita' : isFalta ? 'faltou' : ''}`}>
                              <span className="tiny">{isPrimeira ? 'Hoje · Próxima aula' : 'Hoje'}</span>
                              <div className="time-huge">{String(aula.horario || '').slice(0, 5)}</div>
                              <div>
                                <h4>{aula.nome || aula.aluno_nome || 'Aluno'}</h4>
                                <p>
                                  {isDone ? 'Aula realizada ✓' : isFalta ? 'Falta registrada' : 'Aguardando registro'}
                                </p>
                                <button 
                                  type="button"
                                  className="btn w-full mt-1" 
                                  onClick={() => openRegistroModal(aula)}
                                >
                                  {isDone ? 'Ver / Editar ficha →' : 'Registrar aula →'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="app-panel text-center py-6">
                        <p className="font-bold text-sm">Nenhuma aula pendente na agenda hoje.</p>
                        <button 
                          type="button" 
                          className="btn mt-3" 
                          onClick={() => setActiveProfessorTab('agenda')}
                        >
                          Ver agenda da semana →
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 3. Atalhos (Professor Virtual, Ferramentas, Jogos) */}
                  <div>
                    <div className="section-row">
                      <h4>Atalhos rápidos</h4>
                    </div>
                    <div className="tools-row">
                      <button type="button" onClick={() => { window.location.href = '/professor-virtual'; }}>
                        <span>🤖</span> Professor Virtual
                      </button>
                      <button type="button" onClick={() => setShowTools(true)}>
                        <span>🎸</span> Ferramentas
                      </button>
                      <button type="button" onClick={() => setActiveProfessorTab('jogos')}>
                        <span>🕹️</span> Jogos
                      </button>
                    </div>
                  </div>

                  {/* Detalhes / Estatísticas do instrutor recolhíveis */}
                  <details className="app-details app-legacy-section mt-4">
                    <summary className="cursor-pointer font-bold text-xs uppercase">
                      Ver estatísticas e recursos extras
                    </summary>
                    <div className="space-y-4 pt-3">
                      {/* Resumo do Dia Card */}
                      <div className="bg-[#fff8f6] border-4 border-black p-4 relative overflow-hidden shadow-[6px_6px_0_#000]">
                        <h2 className="text-black font-black text-lg uppercase italic leading-none mb-3 truncate">
                          {professorData?.nome || 'INSTRUTOR'}
                        </h2>
                        
                        <div className="space-y-2 mb-3">
                          <div className="flex justify-between items-center text-[10px] font-black text-black">
                            <span>LEVEL {nivel}</span>
                            <span>XP: {xp.toLocaleString()} / {xpMax.toLocaleString()}</span>
                          </div>
                          <div className="h-4 bg-black p-0.5 border-2 border-black overflow-hidden">
                            <div className="h-full bg-[#ff6b00]" style={{ width: `${xpPct}%` }}></div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-[#feccba] border-2 border-black p-2.5">
                            <p className="text-[7px] font-black text-[#8e7164] uppercase mb-1">AULAS HOJE</p>
                            <span className="text-black font-black text-xl italic leading-none">
                              {String(aulasHoje.length).padStart(2, '0')}
                            </span>
                          </div>
                          <div className="bg-[#feccba] border-2 border-black p-2.5">
                            <p className="text-[7px] font-black text-[#8e7164] uppercase mb-1">XP ACUMULADO</p>
                            <p className="text-[#ff6b00] font-black text-lg italic leading-none">+{xp} XP</p>
                          </div>
                        </div>
                      </div>

                      {/* Criar Aula Avulsa - Musiclass */}
                      {localStorage.getItem('acorde_role') === 'admin' && (
                        <button type="button"
                          onClick={openCreateModal}
                          className="w-full bg-[#ff6b00] text-white py-3 border-2 border-black font-black uppercase text-xs shadow-[4px_4px_0_#000] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2"
                        >
                          ⚔️ REGISTRAR NOVA AULA MUSICLASS
                        </button>
                      )}
                    </div>
                  </details>
                </div>
              );
            })()}

            {activeProfessorTab === 'jogos' && (
              <div className="px-4 py-5 space-y-6">
                <div><h1 className="text-2xl font-black">Jogos</h1><p className="app-subtle text-sm">Professores também entram na brincadeira.</p></div>
                <button type="button" onClick={() => setShowAccordLand(true)} className="w-full text-left rounded-3xl p-4 flex items-center gap-4 text-white shadow-lg" style={{ background: 'linear-gradient(135deg,#2e7d32,#6fbf4a 55%,#ffcc22)' }}>
                  <span className="text-5xl" aria-hidden="true">🏰</span>
                  <span className="flex-1 min-w-0"><span className="block text-xs font-bold uppercase tracking-wider opacity-90">Novo · jogo da escola</span><span className="block text-2xl font-black leading-tight">Accord Land</span><span className="block text-sm opacity-95">Jogue como os alunos: crie seu personagem e explore a vila.</span></span>
                  <span className="shrink-0 h-11 px-4 rounded-2xl bg-[#ff6b00] font-black flex items-center">Jogar ▶</span>
                </button>
                {showAvatarStore ? (
                  <AvatarStore 
                    xp={acordeCoins}
                    pontos={acordeCoins}
                    unlockedItems={avatarInventory}
                    onClose={() => setShowAvatarStore(false)}
                    onBuy={(itemId, price) => handleSpendXp(price, itemId)}
                    onConvertXp={(amountXp, points) => {
                      toast.error('A conversão de XP não é mais necessária!');
                    }}
                  />
                ) : !isPlayingAcordeGenius && !isPlayingChordRush && !isPlayingTriadeNinja && !isPlayingRitmoPro && !isPlayingVoiceRush && !isPlayingMetronomeBird && !isPlayingCifrasMusicais ? (
                  <>
                    {/* Painel de Controle de Evento do Professor */}
                    <div className="bg-[#261812] border-4 border-black p-4 text-center relative overflow-hidden shadow-[4px_4px_0_#000]">
                      <p className="text-[#feccba] font-black text-[9px] uppercase tracking-widest mb-3">
                        🎁 EVENTO DE PONTOS EM DOBRO (PAINEL DO PROFESSOR)
                      </p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        <button type="button" 
                          onClick={() => handleSetDoublePoints(null)}
                          className={`px-3 py-1 border-2 border-black font-black text-[8px] uppercase ${doublePointsGame === null ? 'bg-[#ff6b00] text-white shadow-[2px_2px_0_#000]' : 'bg-white text-black'}`}
                        >
                          DESATIVAR
                        </button>
                        {['Acorde Genius', 'Chord Rush', 'Tríade Ninja', 'Ritmo Pro', 'Voice Rush', 'Metrônomo Bird'].map(jogo => (
                          <button type="button"
                            key={jogo}
                            onClick={() => handleSetDoublePoints(jogo)}
                            className={`px-3 py-1 border-2 border-black font-black text-[8px] uppercase ${doublePointsGame === jogo ? 'bg-[#ff6b00] text-white shadow-[2px_2px_0_#000]' : 'bg-white text-black hover:bg-gray-200'}`}
                          >
                            {jogo}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Jogos disponíveis */}
                    <div className="space-y-3">
                      <div className="feature gold-bg split-feature">
                        <div><span className="tiny">Jogar agora</span><h4>Desafio do ritmo</h4><p>Ouça a batida e marque o compasso certo.</p><button type="button" className="btn dark" onClick={() => { setIsPlayingRitmoPro(true); playRetroSound(880, 'square', 0.1); }}>Começar →</button></div>
                        <div className="feature-art" aria-hidden="true">🥁</div>
                      </div>
                      <div className="section-row"><h4>Escolha um jogo</h4></div>
                      <div className="tile-grid">
                        <button type="button" className="tile" onClick={() => { setIsPlayingChordRush(true); playRetroSound(880, 'square', 0.1); }}><span className="glyph">🎸</span><strong>Chord Rush</strong><small>Acerte os acordes</small></button>
                        <button type="button" className="tile tint" onClick={() => { setIsPlayingAcordeGenius(true); playRetroSound(880, 'square', 0.1); }}><span className="glyph">🎹</span><strong>Acorde Genius</strong><small>Repita a sequência</small></button>
                        <button type="button" className="tile tint" onClick={() => { setIsPlayingTriadeNinja(true); playRetroSound(880, 'square', 0.1); }}><span className="glyph">⚔️</span><strong>Tríade Ninja</strong><small>Encontre as notas</small></button>
                        <button type="button" className="tile" onClick={() => { setIsPlayingMetronomeBird(true); playRetroSound(880, 'square', 0.1); }}><span className="glyph">🐦</span><strong>MetroBird</strong><small>Siga o ritmo</small></button>
                        <button type="button" className="tile" onClick={() => { setIsPlayingCifrasMusicais(true); playRetroSound(880, 'square', 0.1); }}><span className="glyph">🚀</span><strong>Cifras Estelares</strong><small>Explore as cifras</small></button>
                        <button type="button" className="tile tint" onClick={() => { setIsPlayingVoiceRush(true); playRetroSound(880, 'square', 0.1); }}><span className="glyph">🎤</span><strong>Voice Rush</strong><small>Treine o ouvido</small></button>
                      </div>
                      <div className="section-row"><h4>Comunidade</h4></div>
                      <button type="button" className="compact-row w-full text-left" onClick={() => { setActiveProfessorTab('ranking'); fetchRanking(); fetchConquistas(); fetchSolicitacoes(); }}><span className="icon-box">🏆</span><span className="flex-1"><strong>Ranking da semana</strong><small>Veja todos os jogadores</small></span><b>→</b></button>
                      <button type="button" className="compact-row w-full text-left" onClick={() => setShowAvatarStore(true)}><span className="icon-box">🪙</span><span className="flex-1"><strong>Loja de moedas</strong><small>{acordeCoins} moedas · itens para o avatar</small></span><b>→</b></button>
                    </div>
                  </>
                ) : isPlayingChordRush ? (
                <JogoDaVila ativo={jogoDaVila === 'chordrush'} jogo="chordrush" recompensa={recompensaVila} onSair={() => fecharJogoDaVila(setIsPlayingChordRush)}>
                  <ChordRush daVila={jogoDaVila === 'chordrush'} 
                    onClose={() => fecharJogoDaVila(setIsPlayingChordRush)}
                    onGameOver={(score) => {
                      registrarSeVila('chordrush', score);
                      if (score > 0) handleAddXp(score, 'Chord Rush');
                    }}
                    playRetroSound={playRetroSound}
                  />
                </JogoDaVila>
              ) : isPlayingTriadeNinja ? (
                <JogoDaVila ativo={jogoDaVila === 'triadeninja'} jogo="triadeninja" recompensa={recompensaVila} onSair={() => fecharJogoDaVila(setIsPlayingTriadeNinja)}>
                  <TriadeNinja daVila={jogoDaVila === 'triadeninja'}
                    onClose={() => fecharJogoDaVila(setIsPlayingTriadeNinja)}
                    onGameOver={(score) => {
                      registrarSeVila('triadeninja', score);
                      if (score > 0) handleAddXp(score, 'Tríade Ninja');
                    }}
                    playRetroSound={playRetroSound}
                  />
                </JogoDaVila>
              ) : isPlayingRitmoPro ? (
                <JogoDaVila ativo={jogoDaVila === 'ritmopro'} jogo="ritmopro" recompensa={recompensaVila} onSair={() => fecharJogoDaVila(setIsPlayingRitmoPro)}>
                  <div className="bg-black border-8 border-[#3d2d26] shadow-[8px_8px_0_#000] w-full min-h-[500px]">
                    <RitmoPro daVila={jogoDaVila === 'ritmopro'} 
                      onClose={() => fecharJogoDaVila(setIsPlayingRitmoPro)} 
                      onGameOver={(score) => {
                      registrarSeVila('ritmopro', score);
                        if (score > 0) handleAddXp(score, 'Ritmo Pro');
                      }} 
                    />
                  </div>
                </JogoDaVila>
              ) : isPlayingVoiceRush ? (
                <JogoDaVila ativo={jogoDaVila === 'voicerush'} jogo="voicerush" recompensa={recompensaVila} onSair={() => fecharJogoDaVila(setIsPlayingVoiceRush)}>
                  <div className="bg-black border-8 border-[#3d2d26] shadow-[8px_8px_0_#000] w-full min-h-[500px]">
                    <VoiceRush daVila={jogoDaVila === 'voicerush'} 
                      onClose={() => fecharJogoDaVila(setIsPlayingVoiceRush)} 
                      onGameOver={(score) => {
                      registrarSeVila('voicerush', score);
                        if (score > 0) handleAddXp(score, 'Voice Rush');
                      }} 
                    />
                  </div>
                </JogoDaVila>
              ) : isPlayingMetronomeBird ? (
                <JogoDaVila ativo={jogoDaVila === 'metrobird'} jogo="metrobird" recompensa={recompensaVila} onSair={() => fecharJogoDaVila(setIsPlayingMetronomeBird)}>
                  <div className="bg-black border-8 border-[#3d2d26] shadow-[8px_8px_0_#000] w-full min-h-[500px]">
                    <MetronomeBird daVila={jogoDaVila === 'metrobird'} 
                      onClose={() => fecharJogoDaVila(setIsPlayingMetronomeBird)} 
                      onGameOver={(score) => {
                      registrarSeVila('metrobird', score);
                        const safeScore = Math.max(Number(score) || 0, 0);
                        const pontosGanhos = (safeScore * 50) + 100;
                        handleAddXp(pontosGanhos, 'Metrônomo Bird');
                      }} 
                    />
                  </div>
                </JogoDaVila>
              ) : isPlayingCifrasMusicais ? (
                <JogoDaVila ativo={jogoDaVila === 'cifras'} jogo="cifras" recompensa={recompensaVila} onSair={() => fecharJogoDaVila(setIsPlayingCifrasMusicais)}>
                  <div className="bg-[#020208] border-4 sm:border-8 border-[#3d2d26] shadow-[8px_8px_0_#000] w-full max-w-[500px] mx-auto overflow-hidden">
                    <CifrasMusicais daVila={jogoDaVila === 'cifras'} 
                      onClose={() => fecharJogoDaVila(setIsPlayingCifrasMusicais)} 
                      onGameOverProp={(score) => {
                      registrarSeVila('cifras', score);
                        const safeScore = Math.max(Number(score) || 0, 0);
                        const pontosGanhos = Math.max(safeScore, 100);
                        handleAddXp(pontosGanhos, 'Cifras Musicais');
                      }} 
                    />
                  </div>
                </JogoDaVila>
              ) : (
                  <JogoDaVila ativo={jogoDaVila === 'acordegenius'} jogo="acordegenius" recompensa={recompensaVila} onSair={() => fecharJogoDaVila(setIsPlayingAcordeGenius)}>
                    {jogoDaVila === 'acordegenius' ? (
                      <div
                        className="h-[100dvh] max-h-full w-full overflow-hidden flex flex-col bg-gradient-to-br from-[#0e1428] via-[#171f3f] to-[#0b1020] text-white select-none"
                        style={{ padding: '6px 10px 8px 10px' }}
                      >
                        {/* Topo fino (máx. 40px) */}
                        <div className="h-9 shrink-0 flex items-center justify-between gap-2 pl-[68px] pr-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-base leading-none" aria-hidden="true">🎹</span>
                            <span className="font-extrabold text-xs sm:text-sm tracking-tight text-white/95 truncate">
                              Acorde Genius
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/25 border border-indigo-300/30 text-indigo-100 font-extrabold text-xs">
                              Nível {geniusScore + 1}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 font-extrabold text-xs">
                              ⭐ {geniusScore * 20} pts
                            </span>
                          </div>
                        </div>

                        {/* Corpo horizontal em duas colunas */}
                        <div className="flex-1 min-h-0 flex flex-row gap-2.5 pt-1.5 overflow-hidden">
                          {/* Esquerda: Arena da vila com personagem + barra de turno */}
                          <div className="w-[48%] shrink-0 min-h-0 flex flex-col gap-2">
                            <div className="flex-1 min-h-0 rounded-2xl bg-white/[0.06] border border-white/10 p-1.5 flex items-center justify-center overflow-hidden shadow-lg">
                              <ArenaVila cenario="vila" className="rounded-xl shadow-md" />
                            </div>
                            <div
                              className={`shrink-0 rounded-xl px-3 py-1.5 border flex items-center justify-between gap-2 text-xs font-extrabold transition-colors ${
                                geniusState === 'playback'
                                  ? 'bg-sky-500/20 border-sky-400/35 text-sky-100'
                                  : geniusState === 'playing'
                                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-100'
                                    : geniusState === 'gameover'
                                      ? 'bg-rose-500/25 border-rose-400/40 text-rose-100'
                                      : 'bg-amber-500/20 border-amber-400/35 text-amber-100'
                              }`}
                            >
                              <span className="truncate">
                                {geniusState === 'playback' && '🔊 Ouça a sequência...'}
                                {geniusState === 'playing' && '👆 Sua vez! Repita!'}
                                {geniusState === 'gameover' && '💥 Sequência errada!'}
                                {geniusState === 'idle' && '🎹 Pronto para jogar'}
                              </span>
                              {(geniusState === 'idle' || geniusState === 'gameover') ? (
                                <button
                                  type="button"
                                  onClick={startGeniusGame}
                                  className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 font-black text-[11px] active:scale-95 transition-transform"
                                >
                                  {geniusState === 'gameover' ? 'Recomeçar' : 'Iniciar'}
                                </button>
                              ) : (
                                <span className="shrink-0 px-2 py-0.5 rounded-full bg-black/30 text-white/90 text-[11px] font-black">
                                  {geniusUserSequence.length}/{geniusSequence.length}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Direita: Tabuleiro Genius com 4 teclas grandes (mín. 64px) */}
                          <div className="flex-1 min-w-0 min-h-0 rounded-2xl bg-white/[0.05] border border-white/10 p-2 grid grid-cols-2 grid-rows-2 gap-2.5">
                            {[
                              {
                                idx: 0,
                                cifra: 'E',
                                nota: 'Mi',
                                base: 'bg-gradient-to-br from-emerald-500 to-green-700 border border-emerald-300/35',
                                aceso: 'bg-gradient-to-br from-emerald-200 via-green-400 to-emerald-500 border-2 border-white ring-2 ring-white/80 scale-[1.03] shadow-[0_0_26px_rgba(52,211,153,0.95)] brightness-110 z-10',
                              },
                              {
                                idx: 1,
                                cifra: 'C',
                                nota: 'Dó',
                                base: 'bg-gradient-to-br from-amber-500 to-orange-700 border border-amber-300/35',
                                aceso: 'bg-gradient-to-br from-yellow-200 via-amber-400 to-orange-400 border-2 border-white ring-2 ring-white/80 scale-[1.03] shadow-[0_0_26px_rgba(251,191,36,0.95)] brightness-110 z-10',
                              },
                              {
                                idx: 2,
                                cifra: 'A',
                                nota: 'Lá',
                                base: 'bg-gradient-to-br from-rose-500 to-red-700 border border-rose-300/35',
                                aceso: 'bg-gradient-to-br from-rose-200 via-red-400 to-rose-500 border-2 border-white ring-2 ring-white/80 scale-[1.03] shadow-[0_0_26px_rgba(251,113,133,0.95)] brightness-110 z-10',
                              },
                              {
                                idx: 3,
                                cifra: 'E3',
                                nota: 'Mi grave',
                                base: 'bg-gradient-to-br from-sky-500 to-blue-700 border border-sky-300/35',
                                aceso: 'bg-gradient-to-br from-cyan-200 via-sky-400 to-blue-400 border-2 border-white ring-2 ring-white/80 scale-[1.03] shadow-[0_0_26px_rgba(56,189,248,0.95)] brightness-110 z-10',
                              },
                            ].map((pad) => {
                              const ativo = geniusActivePad === pad.idx;
                              return (
                                <button
                                  key={pad.idx}
                                  type="button"
                                  onClick={() => handleGeniusPadClick(pad.idx)}
                                  disabled={geniusState !== 'playing'}
                                  className={`w-full h-full min-h-[64px] rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all duration-150 touch-manipulation active:scale-95 shadow-lg ${
                                    ativo ? pad.aceso : pad.base
                                  } ${geniusState !== 'playing' && !ativo ? 'opacity-80 cursor-default' : 'cursor-pointer'}`}
                                >
                                  <span className="text-2xl sm:text-3xl font-black text-white drop-shadow leading-none">
                                    {pad.cifra}
                                  </span>
                                  <span className="text-[11px] font-bold text-white/85 uppercase tracking-wider">
                                    {pad.nota}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                    <div className="bg-black border-8 border-[#3d2d26] p-4 shadow-[8px_8px_0_#000] flex flex-col gap-4 relative">
                    <div className="flex justify-between items-center">
                      <button type="button"
                        onClick={() => {
                          fecharJogoDaVila(setIsPlayingAcordeGenius);
                          setGeniusState('idle');
                          setGeniusSequence([]);
                          setGeniusUserSequence([]);
                          setGeniusScore(0);
                          setGeniusActivePad(null);
                        }}
                        className="bg-[#261812] text-[#feccba] border-2 border-[#feccba] font-black text-[7px] uppercase px-2.5 py-1 hover:bg-black active:translate-y-[1px] transition-all cursor-pointer"
                      >
                        ← SAIR DO FLIPERAMA
                      </button>
                      <span className="text-[#ff6b00] font-black text-[8px] uppercase tracking-widest animate-pulse">
                        GENIUS_GABINETE_v1.0
                      </span>
                    </div>

                    <div className="bg-[#1a0a05] border-4 border-[#3d2d26] p-3 font-mono text-center space-y-1">
                      <div className="flex justify-between text-[7px] text-[#feccba] font-black uppercase">
                        <span>NÍVEL: {geniusScore + 1}</span>
                        <span>SCORE: {geniusScore}</span>
                      </div>
                      <div className="h-6 flex items-center justify-center">
                        {geniusState === 'idle' && <p className="text-amber-500 font-black text-[8px] uppercase tracking-widest animate-pulse">🎮 PRESS START TO PLAY! 🎮</p>}
                        {geniusState === 'playback' && <p className="text-cyan-400 font-black text-[8px] uppercase tracking-widest animate-bounce">🔊 PRESTE ATENÇÃO NA SEQUÊNCIA...</p>}
                        {geniusState === 'playing' && <p className="text-green-400 font-black text-[8px] uppercase tracking-widest animate-pulse">👉 REPRODUZA A SEQUÊNCIA DE NOTAS!</p>}
                        {geniusState === 'gameover' && <p className="text-red-500 font-black text-[8px] uppercase tracking-widest animate-pulse">🚨 GAME OVER! 🚨</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 max-w-[200px] mx-auto w-full mt-2">
                      <button type="button" onClick={() => handleGeniusPadClick(0)} disabled={geniusState !== 'playing'} className={`h-20 border-4 border-black rounded-lg ${geniusActivePad === 0 ? 'bg-[#00ff66]' : 'bg-[#006622]'}`} />
                      <button type="button" onClick={() => handleGeniusPadClick(1)} disabled={geniusState !== 'playing'} className={`h-20 border-4 border-black rounded-lg ${geniusActivePad === 1 ? 'bg-[#ff9900]' : 'bg-[#995c00]'}`} />
                      <button type="button" onClick={() => handleGeniusPadClick(2)} disabled={geniusState !== 'playing'} className={`h-20 border-4 border-black rounded-lg ${geniusActivePad === 2 ? 'bg-[#ff0000]' : 'bg-[#990000]'}`} />
                      <button type="button" onClick={() => handleGeniusPadClick(3)} disabled={geniusState !== 'playing'} className={`h-20 border-4 border-black rounded-lg ${geniusActivePad === 3 ? 'bg-[#00ccff]' : 'bg-[#007a99]'}`} />
                    </div>

                    <div className="mt-4 flex justify-center gap-4">
                      <button type="button" onClick={startGeniusGame} disabled={geniusState === 'playback' || geniusState === 'playing'} className="bg-[#ff6b00] text-black border-4 border-black px-6 py-3 font-black text-[10px] uppercase shadow-[4px_4px_0_#000] active:translate-y-1 hover:bg-white transition-all disabled:opacity-50">🕹️ INICIAR</button>
                    </div>
                  </div>
                    )}
                  </JogoDaVila>
                )}
              </div>
            )}

            {activeProfessorTab === 'agenda' && (
              <div className="space-y-4 animate-fade-in">
                <div><h1 className="text-2xl font-black">Agenda da semana</h1><p className="app-subtle text-sm">Escolha o dia e veja suas aulas.</p></div>
                {/* Calendário Semanal 8-Bit */}
                <div className="app-panel">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="app-section-title">
                      {format(getWeekDays(agendaWeekOffset)[0], "d 'a'", { locale: ptBR })} {format(getWeekDays(agendaWeekOffset)[6], "d 'de' MMMM", { locale: ptBR })}
                    </h4>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => handleMudarSemana(-1)} className="app-action app-action--light" aria-label="Semana anterior">‹</button>
                      
                      <span className="text-[#ff6b00] font-black text-[8px] uppercase px-1 hidden sm:inline">
                        {agendaWeekOffset === 0 ? 'Semana Atual' : agendaWeekOffset < 0 ? `${Math.abs(agendaWeekOffset)} Sem. Atrás` : `${agendaWeekOffset} Sem. Frente`}
                      </span>
                      
                      <button type="button" onClick={() => handleMudarSemana(1)} className="app-action app-action--light" aria-label="Próxima semana">›</button>
                      
                      {agendaWeekOffset !== 0 && (
                         <button type="button" onClick={() => { setAgendaWeekOffset(0); setSelectedWeekDay(format(new Date(), 'yyyy-MM-dd')); }} className="app-action text-xs">Hoje</button>
                      )}
                    </div>
                  </div>
                  
                  {/* Grid de 7 dias */}
                  <div className="week-strip mt-3 mb-0">
                    {getWeekDays(agendaWeekOffset).map((day) => {
                      const dayStr = format(day, 'yyyy-MM-dd');
                      const isSelected = selectedWeekDay === dayStr;
                      const isToday = format(new Date(), 'yyyy-MM-dd') === dayStr;
                      
                      const labelDia = format(day, 'EEE', { locale: ptBR }).toUpperCase().substring(0, 3);
                      const numDia = format(day, 'dd');
                      
                      // Contagem de aulas para este dia específico
                      const aulasDia = agendaCompleta.filter(
                        (aula: any) => getAulaLocalDateStr(aula) === dayStr && aula.status !== 'cancelada'
                      );
                      const numAulas = aulasDia.length;
                      const diaTodoFeito = numAulas > 0 && aulasDia.every((a: any) => ['realizada', 'falta_aluno', 'falta', 'reposicao', 'a_repor'].includes(a.status));
                      
                      return (
                        <button
                          key={dayStr}
                          type="button"
                          onClick={() => setSelectedWeekDay(dayStr)}
                          className={`relative ${isSelected ? 'chosen' : ''} ${isToday && !isSelected ? 'outline outline-2 outline-[#ff6b00]' : ''}`}
                          aria-pressed={isSelected}
                        >
                          {/* Badge de quantidade de aulas */}
                          {numAulas > 0 && (
                            <span className={`absolute -top-1.5 -right-1 px-1 min-w-[12px] h-3 text-[7px] font-black rounded-full border border-black flex items-center justify-center leading-none ${
                              diaTodoFeito ? 'bg-[#22c55e] text-white' : isSelected ? 'bg-white text-black' : 'bg-[#ff6b00] text-black'
                            }`}>
                              {diaTodoFeito ? '✓' : numAulas}
                            </span>
                          )}
                          
                          <span className="text-[10px] font-black uppercase">
                            {labelDia}
                          </span>
                          <b>
                            {numDia}
                          </b>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filtros de Status */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {([
                    { id: 'todas', label: '🗂️ TODAS' },
                    { id: 'pendente', label: '⏳ PENDENTES' },
                    { id: 'realizada', label: '✅ REALIZADAS' },
                    { id: 'falta_aluno', label: '❌ FALTAS' }
                  ] as const).map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setFilterAgendaStatus(filter.id)}
                      className={`min-h-11 border-2 border-black px-3 font-black text-xs text-center shrink-0 ${
                        filterAgendaStatus === filter.id
                          ? 'bg-[#ffcc22] text-black'
                          : 'bg-[var(--app-card)] text-[var(--app-text)]'
                      }`}
                      aria-pressed={filterAgendaStatus === filter.id}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                {/* Lista de Aulas do Dia Selecionado */}
                <div className="space-y-3">
                  {(() => {
                    const aulasDoDia = agendaCompleta.filter((aula: any) => {
                      const bateDia = getAulaLocalDateStr(aula) === selectedWeekDay;
                      if (!bateDia) return false;
                      
                      if (filterAgendaStatus === 'todas') return true;
                      if (filterAgendaStatus === 'pendente') return aula.status !== 'realizada' && aula.status !== 'falta_aluno' && aula.status !== 'ausente';
                      if (filterAgendaStatus === 'realizada') return aula.status === 'realizada';
                      if (filterAgendaStatus === 'falta_aluno') return aula.status === 'falta_aluno' || aula.status === 'ausente';
                      return true;
                    });

                    if (aulasDoDia.length === 0) {
                      return (
                        <div className="app-panel text-center app-subtle text-sm">Nenhuma aula para este dia ou filtro.</div>
                      );
                    }

                    return aulasDoDia.map((aula: any) => {
                      const isConcluida = aula.status === 'realizada';
                      const isFalta = aula.status === 'falta_aluno' || aula.status === 'ausente';
                      const isConfirmada = aula.status === 'confirmada';
                      const isPendente = !isConcluida && !isFalta && !isConfirmada;
                      
                      // Formatar data bonitinha
                      let formattedDate = aula.data;
                      try {
                        const dateParts = aula.data.split('-');
                        const d = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]));
                        formattedDate = format(d, "dd/MM (EEE)", { locale: ptBR }).toUpperCase();
                      } catch (e) {}

                      return (
                        <div
                          key={aula.id}
                          className="agenda-slot"
                        >
                          <time>{aula.horario?.substring(0, 5) || '—'}</time>
                          <div className={`agenda-card ${isConcluida ? 'feita' : isFalta ? 'faltou' : ''}`}>
                          <span className={`status-chip ${isConcluida ? 'done' : ''}`}>
                            {isConcluida ? 'Realizada' : isFalta ? 'Falta' : isConfirmada ? 'Confirmada' : isPendente ? 'Aguardando' : aula.status}
                          </span>

                          <div className="flex items-center gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="app-subtle text-xs font-bold">{formattedDate}</p>
                               <h4 
                                onClick={() => {
                                  if (aula.aluno_id) {
                                    handleAbrirHistoricoAluno(aula.aluno_id, aula.nome || aula.aluno_nome);
                                  } else {
                                    toast.error('Aluno não vinculado a esta aula.');
                                  }
                                }}
                                className="font-black text-sm my-1 truncate cursor-pointer underline"
                                title="Clique para ver o histórico do aluno"
                              >
                                {aula.nome || aula.aluno_nome || 'ALUNO'}
                              </h4>
                              <p className="app-subtle text-xs font-bold">
                                {aula.curso_nome || 'INSTRUMENTO'}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 pt-3 border-t border-[var(--outline)] flex justify-between items-center gap-2">
                            <span className="app-subtle text-xs font-bold">
                              XP: +{aula.xp_ganho || 50} XP
                            </span>
                            
                            <button type="button"
                              onClick={() => openRegistroModal(aula)}
                              className="app-action text-xs"
                            >
                              <BookOpen className="w-3 h-3" /> 
                              {isConcluida ? 'Ver diário' : 'Registrar aula'}
                            </button>
                          </div>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {activeProfessorTab === 'perfil' && (
              <div className="space-y-5 animate-fade-in">
                {(() => { const month = format(new Date(), 'yyyy-MM'); const aulas = agendaCompleta.filter((a: any) => String(a.data || '').startsWith(month) && a.status === 'realizada').length; const bruto = aulas * 30; const teto = [2,17].includes(Number(professorData?.id)) ? 500 : null; const premio = Number(professorData?.valor_premios || 0); const total = (teto === null ? bruto : Math.min(bruto,teto)) + premio; return <div className="app-panel app-panel--brown"><p className="text-xs font-bold text-[#ffcc22]">Saldo a receber · {format(new Date(), 'MMMM', { locale: ptBR })}</p><strong className="block text-3xl mt-2">{total.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</strong><p className="text-xs mt-2">Pago no mês seguinte</p><div className="text-xs mt-4 border-t border-white/30 pt-3 space-y-1"><p>{aulas} aulas realizadas × R$ 30 = {bruto.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</p>{teto !== null && <p>Teto mensal: R$ 500,00</p>}<p>Prêmios de matrícula: {premio.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} fora do teto</p></div></div>; })()}
                <div className="app-panel"><h2 className="app-section-title">Aparência</h2><div className="app-theme-control mt-3"><button type="button" aria-pressed={choice === null} onClick={() => setTheme(null)}>Celular</button><button type="button" aria-pressed={choice === 'light'} onClick={() => setTheme('light')}>Claro</button><button type="button" aria-pressed={choice === 'dark'} onClick={() => setTheme('dark')}>Escuro</button></div></div>
                <details className="app-details app-legacy-section"><summary>Meus dados e disponibilidade</summary><div className="space-y-5">
                {/* Card Principal de Cadastro */}
                <div className="bg-[#fff8f6] border-8 border-black p-6 relative shadow-[12px_12px_0_#000]">
                  <div className="absolute top-0 right-0 px-3 py-1 bg-[#ff6b00] text-white font-black text-[8px] uppercase border-l-4 border-b-4 border-black">
                    PERFIL DO MEBRO
                  </div>
                  
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-none border-4 border-black overflow-hidden bg-[#ff6b00] shadow-[4px_4px_0_#000] flex-shrink-0">
                      <div className="w-full h-full flex items-center justify-center text-white font-black text-2xl">
                        {String(professorData?.nome || 'P').charAt(0).toUpperCase()}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-black font-black text-xl uppercase italic leading-none truncate">
                        {professorData?.nome || 'INSTRUTOR'}
                      </h2>
                      <p className="text-[#8e7164] font-mono text-[8px] mt-1 truncate">
                        {professorData?.email}
                      </p>
                    </div>
                  </div>

                  {/* Estatísticas e XP do Professor */}
                  <div className="space-y-3 border-t-4 border-black pt-4">
                    <div className="flex justify-between items-center text-[10px] font-black text-black">
                      <span>MEU PROGRESSO - LEVEL {nivel}</span>
                      <span>{xp.toLocaleString()} / {xpMax.toLocaleString()} XP</span>
                    </div>
                    <div className="h-5 bg-black p-1 border-4 border-black overflow-hidden">
                      <div className="h-full bg-[#ff6b00] transition-all duration-1000 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]" style={{ width: `${xpPct}%` }}></div>
                    </div>
                  </div>
                </div>

                {/* Bloco de Informações Financeiras */}
                <div className="p-6 bg-[#261812] border-8 border-black shadow-[8px_8px_0_#000] text-white">
                  <h3 className="font-black text-[9px] uppercase tracking-widest text-[#ff6b00] mb-4 flex items-center justify-between">
                    <span className="flex items-center gap-2"><span>⚡</span> MINHAS INFORMAÇÕES FINANCEIRAS</span>
                    <button type="button" onClick={() => setIsFinanceiroModalOpen(true)} className="bg-[#ff6b00] text-white font-black text-[7px] px-2 py-1 border-2 border-black active:translate-y-1 active:shadow-none shadow-[2px_2px_0_#000] cursor-pointer">HISTÓRICO COMPLETO</button>
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <span className="text-white/60 font-black text-[7px] uppercase tracking-widest block">VALOR POR AULA MINISTRADA</span>
                      <p className="font-black text-xl text-white">
                        R$ {Number(professorData?.valor_aula || 0).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <span className="text-white/60 font-black text-[7px] uppercase tracking-widest block">SALDO ACUMULADO DISPONÍVEL</span>
                      <p className="font-black text-3xl text-[#ff6b00] italic">
                        R$ {Number(professorData?.saldo || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* DISPONIBILIDADE */}
                <div className="bg-[#fff8f6] border-8 border-black p-6 relative shadow-[12px_12px_0_#000] mt-5">
                  <div className="flex items-center justify-between border-b-4 border-black pb-3 mb-4">
                    <h3 className="text-black font-black text-xs uppercase tracking-widest flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#ff6b00]" /> MINHA DISPONIBILIDADE
                    </h3>
                  </div>
                  <p className="text-[10px] uppercase font-bold text-slate-500 mb-4 leading-relaxed">
                    Marque os horários que você tem disponibilidade para dar aulas. <br/>Seus horários já ocupados por alunos fixos estão bloqueados em cinza.
                  </p>
                  
                  <div className="overflow-x-auto pb-2">
                    <table className="w-full text-center border-collapse">
                      <thead>
                        <tr>
                          <th className="p-2 border-4 border-black bg-[#ff6b00] text-white text-[9px] font-black uppercase min-w-[60px]">HORA</th>
                          {['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'].map(dia => (
                            <th key={dia} className="p-2 border-4 border-black bg-[#ff6b00] text-white text-[9px] font-black uppercase min-w-[70px]">{dia.substring(0,3)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00'].map(h => (
                          <tr key={h}>
                            <td className="p-1 border-4 border-black bg-[#261812] text-white text-[9px] font-black uppercase">{h}</td>
                            {['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'].map(dia => {
                               const key = `${dia}-${h}`;
                               // Determine if occupied
                               let occupied = false;
                               alunosList.forEach(a => {
                                  a.matriculas?.forEach((m: any) => {
                                     if (m.status === 'ativa' && Number(m.professor_id) === Number(professorData?.id)) {
                                        if (m.dia_semana && m.horario) {
                                           const nDay = String(m.dia_semana || '').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace('ç', 'c');
                                           if (nDay === dia && String(m.horario || '').substring(0,5) === h) occupied = true;
                                        }
                                     }
                                  });
                               });
                               
                               const isSelected = disponibilidade.includes(key);

                               return (
                                  <td 
                                    key={dia} 
                                    className={`p-0 border-4 border-black cursor-pointer transition-colors ${occupied ? 'bg-slate-300' : isSelected ? 'bg-[#00FF41]' : 'bg-white hover:bg-slate-100'}`}
                                    onClick={() => {
                                      if (occupied) return;
                                      setDisponibilidade(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
                                    }}
                                  >
                                    <div className="w-full h-8 flex items-center justify-center">
                                      {occupied ? (
                                        <XCircle className="w-3 h-3 text-slate-500 opacity-50" />
                                      ) : isSelected ? (
                                        <CheckCircle2 className="w-4 h-4 text-black" />
                                      ) : null}
                                    </div>
                                  </td>
                               );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button type="button" 
                      disabled={salvandoDisponibilidade}
                      onClick={async () => {
                         setSalvandoDisponibilidade(true);
                         const token = localStorage.getItem('acorde_token');
                         const dbFormat: Record<string, string[]> = { segunda: [], terca: [], quarta: [], quinta: [], sexta: [], sabado: [] };
                         disponibilidade.forEach(item => {
                            const [d, h] = item.split('-');
                            if (dbFormat[d]) dbFormat[d].push(h);
                         });
                         const res = await fetch(`/api/professores/${professorData?.id}/disponibilidade`, {
                           method: 'PATCH',
                           headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                           body: JSON.stringify({ disponibilidade: dbFormat })
                         });
                         if(res.ok) toast.success('Disponibilidade salva!');
                         else toast.error('Erro ao salvar');
                         setSalvandoDisponibilidade(false);
                      }}
                      className="bg-[#00FF41] text-black px-4 py-2 font-black uppercase text-[10px] border-4 border-black shadow-[4px_4px_0_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all active:scale-95 flex items-center gap-2"
                    >
                      <Save className="w-3 h-3" /> {salvandoDisponibilidade ? 'SALVANDO...' : 'SALVAR GRADE'}
                    </button>
                  </div>
                </div>



                {/* ADMIN GOD MODE PANEL (EXCLUSIVO ANTONY) */}
                {godModeActive && (
                  <div className="bg-black border-8 border-yellow-500 p-6 shadow-[12px_12px_0_#ff6b00] text-white space-y-6 mt-5">
                    <div className="flex items-center justify-between border-b-4 border-yellow-500 pb-3">
                      <h3 className="text-yellow-500 font-black text-lg uppercase tracking-widest flex items-center gap-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                        ⚡ ADMIN GOD MODE
                      </h3>
                      <span className="bg-yellow-500 text-black font-black text-[8px] px-2 py-0.5 uppercase">SYSTEM OVERLORD</span>
                    </div>

                    {/* Ligar/Desligar XP nos Jogos */}
                    <div className="flex items-center justify-between bg-[#111] p-4 border-2 border-yellow-500/30">
                      <div className="space-y-1">
                        <span className="font-black text-[10px] text-yellow-500 block uppercase">JOGOS GANHAM XP NO RANKING</span>
                        <p className="text-[8px] text-slate-400 font-mono">
                          {godModeJogosXp 
                            ? 'Ativado: Jogar dá moedas e pontua no ranking geral.' 
                            : 'Desativado: Jogos acumulam apenas moedas (coins).'}
                        </p>
                      </div>
                      <button type="button"
                        onClick={async () => {
                          const token = localStorage.getItem('acorde_token');
                          const newVal = !godModeJogosXp;
                          try {
                            const res = await fetch('/api/godmode/config-xp', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                              body: JSON.stringify({ enabled: newVal })
                            });
                            if (res.ok) {
                              setGodModeJogosXp(newVal);
                              toast.success(newVal ? 'XP nos jogos ativado!' : 'XP nos jogos desativado! Apenas moedas.');
                            } else {
                              toast.error('Erro ao alterar config de XP.');
                            }
                          } catch (e) {
                            toast.error('Falha de rede.');
                          }
                        }}
                        className={`px-4 py-2 border-2 border-black font-black text-[9px] uppercase shadow-[2px_2px_0_#000] active:translate-y-0.5 active:shadow-none transition-all ${
                          godModeJogosXp ? 'bg-[#00FF41] text-black' : 'bg-red-600 text-white'
                        }`}
                      >
                        {godModeJogosXp ? 'LIGADO' : 'DESLIGADO'}
                      </button>
                    </div>

                    {/* Creditar Moedas ou XP para Aluno */}
                    <div className="bg-[#111] p-4 border-2 border-yellow-500/30 space-y-4">
                      <span className="font-black text-[10px] text-yellow-500 block uppercase">⚡ INJETAR RECURSOS EM ALUNO</span>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[7px] text-slate-400 font-mono uppercase">SELECIONE O ALUNO</label>
                          <select
                            value={godModeSelectedAluno}
                            onChange={(e) => setGodModeSelectedAluno(e.target.value)}
                            className="w-full bg-black border-2 border-yellow-500/30 p-2 text-[10px] font-black uppercase text-white outline-none focus:border-yellow-500"
                          >
                            <option value="">-- SELECIONE --</option>
                            {alunosList.map(aluno => (
                              <option key={aluno.id} value={aluno.id}>{aluno.nome}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[7px] text-slate-400 font-mono uppercase">QUANTIDADE</label>
                          <input
                            type="number"
                            placeholder="EX: 1000"
                            value={godModeAmount}
                            onChange={(e) => setGodModeAmount(e.target.value)}
                            className="w-full bg-black border-2 border-yellow-500/30 p-2 text-[10px] font-black uppercase text-white outline-none focus:border-yellow-500"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button type="button"
                          disabled={godModeLoading}
                          onClick={async () => {
                            if (!godModeSelectedAluno || !godModeAmount) return toast.error('Selecione o aluno e o valor!');
                            setGodModeLoading(true);
                            const token = localStorage.getItem('acorde_token');
                            try {
                              const res = await fetch('/api/godmode/creditar', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                body: JSON.stringify({ aluno_id: godModeSelectedAluno, tipo: 'moedas', valor: godModeAmount })
                              });
                              if (res.ok) {
                                toast.success(`Creditado +${godModeAmount} Moedas com sucesso!`);
                                setGodModeAmount('');
                              } else {
                                const err = await res.json();
                                toast.error(err.error || 'Erro ao creditar moedas.');
                              }
                            } catch (e) { toast.error('Erro de rede.'); }
                            setGodModeLoading(false);
                          }}
                          className="flex-1 bg-yellow-500 text-black font-black text-[9px] py-3 border-2 border-black shadow-[3px_3px_0_#ff6b00] active:translate-y-0.5 active:shadow-none hover:bg-yellow-400 transition-all uppercase"
                        >
                          💰 CREDITAR MOEDAS
                        </button>
                        <button type="button"
                          disabled={godModeLoading}
                          onClick={async () => {
                            if (!godModeSelectedAluno || !godModeAmount) return toast.error('Selecione o aluno e o valor!');
                            setGodModeLoading(true);
                            const token = localStorage.getItem('acorde_token');
                            try {
                              const res = await fetch('/api/godmode/creditar', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                body: JSON.stringify({ aluno_id: godModeSelectedAluno, tipo: 'xp', valor: godModeAmount })
                              });
                              if (res.ok) {
                                toast.success(`Creditado +${godModeAmount} XP com sucesso!`);
                                setGodModeAmount('');
                              } else {
                                const err = await res.json();
                                toast.error(err.error || 'Erro ao creditar XP.');
                              }
                            } catch (e) { toast.error('Erro de rede.'); }
                            setGodModeLoading(false);
                          }}
                          className="flex-1 bg-[#00FF41] text-black font-black text-[9px] py-3 border-2 border-black shadow-[3px_3px_0_#000] active:translate-y-0.5 active:shadow-none hover:bg-[#39ff68] transition-all uppercase"
                        >
                          ✨ CREDITAR XP
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Botão Logout Vermelho Gigante */}
                <button type="button"
                  onClick={logout}
                  className="w-full bg-[#ff3333] hover:bg-red-700 text-white py-4 border-8 border-black font-black uppercase text-sm shadow-[8px_8px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-3 mt-5"
                >
                  <LogOut className="w-5 h-5" /> SAIR DA MINHA CONTA
                </button>
                </div></details>
                <button type="button" className="app-action w-full" onClick={logout}>Sair da conta</button>
              </div>
            )}

            {activeProfessorTab === 'alunos' && <div className="space-y-4">
              <div><h1 className="text-2xl font-black">Meus alunos</h1><p className="app-subtle text-sm">Veja fichas, vídeos de treino e pedidos de troféu.</p></div>
              <input type="search" aria-label="Buscar aluno pelo nome" placeholder="Buscar aluno pelo nome" className="w-full min-h-11 border-2 border-black bg-[var(--app-card)] text-[var(--app-text)] px-3 text-sm" value={buscaFichas} onChange={e => setBuscaFichas(e.target.value)} />
              <div className="feature gold-bg">
                <span className="tiny">Para acompanhar</span>
                <h4>{filteredTreinos.filter((t: any) => t.video_url && (!t.video_expira_em || new Date(t.video_expira_em).getTime() > Date.now())).length} vídeos de treino</h4>
                <p>Ouça e assista aos trechos enviados pelos seus alunos.</p>
                <button type="button" className="btn" onClick={() => { setStudentSection('treinos'); fetchTreinos(); }}>Ver treinos →</button>
              </div>
              <div className="section-row"><h4>Pedidos de troféu</h4><span className="pill">{filteredSolicitacoes.filter((s: any) => s.status === 'pendente').length} pendentes</span></div>
              {filteredSolicitacoes.filter((s: any) => s.status === 'pendente').map((sol: any) => <div className="student-card" key={sol.id}>
                <strong>🏅 {sol.aluno?.nome || 'Aluno'}</strong>
                <small>{sol.conquista?.nome || 'Troféu'} · avaliar pedido</small>
                <div className="mini-links"><button type="button" onClick={() => handleRevisarSolicitacao(sol.id, 'aprovada')}>Conceder</button><button type="button" onClick={() => handleRevisarSolicitacao(sol.id, 'rejeitada')}>Negar</button></div>
              </div>)}
              <div className="section-row"><h4>Alunos</h4><span className="app-subtle text-xs">{alunosList.length} no total</span></div>
              <div className="grid grid-cols-2 gap-2"><button type="button" className="app-action" aria-pressed={studentSection === 'fichas'} onClick={() => setStudentSection('fichas')}>Fichas</button><button type="button" className="app-action" aria-pressed={studentSection === 'treinos'} onClick={() => {setStudentSection('treinos'); fetchTreinos();}}>Treinos</button></div>
            </div>}
            {activeProfessorTab === 'alunos' && studentSection === 'fichas' && (() => {
              // Resumo das aulas realizadas de cada aluno, a partir da agenda do professor
              const resumoPorAluno: Record<string, { total: number; ultima: string | null }> = {};
              agendaCompleta.forEach((a: any) => {
                if (a.status !== 'realizada' || !a.aluno_id) return;
                const r = resumoPorAluno[a.aluno_id] ||= { total: 0, ultima: null };
                r.total++;
                if (!r.ultima || a.data > r.ultima) r.ultima = a.data;
              });
              const termo = buscaFichas.trim().toLowerCase();
              const alunosFiltrados = alunosList
                .filter((a: any) => !termo || (a.nome || '').toLowerCase().includes(termo))
                .map((a: any) => ({ ...a, resumo: resumoPorAluno[a.id] || { total: 0, ultima: null } }))
                .sort((a: any, b: any) => (b.resumo.ultima || '').localeCompare(a.resumo.ultima || ''));

              return (
                <div className="space-y-4 animate-fade-in pb-24">
                  <div className="space-y-2">
                    {alunosFiltrados.map((aluno: any) => {
                      const ultimaFicha = agendaCompleta.filter((a: any) => Number(a.aluno_id) === Number(aluno.id) && a.status === 'realizada').at(-1);
                      const videos = filteredTreinos.filter((t: any) => Number(t.aluno_id) === Number(aluno.id) && t.video_url && (!t.video_expira_em || new Date(t.video_expira_em).getTime() > Date.now())).length;
                      return <div className="student-card" key={aluno.id}>
                        <div className="name-line"><strong>{aluno.nome}</strong><span className="app-subtle text-xs">{ultimaFicha?.curso_nome || aluno.curso || 'Música'}</span></div>
                        <small>{ultimaFicha ? `Última ficha · ${format(new Date(ultimaFicha.data + 'T12:00:00'), 'dd/MM/yyyy')}` : 'Ainda sem ficha de aula'}</small>
                        <div className="mini-links flex-wrap">
                          {ultimaFicha && <button type="button" onClick={() => openPreviewModal(ultimaFicha)}>Ver última ficha →</button>}
                          <button type="button" onClick={() => handleAbrirHistoricoAluno(aluno.id, aluno.nome)}>Todas as fichas</button>
                          {videos > 0 && <button type="button" onClick={() => { setStudentSection('treinos'); fetchTreinos(); }}>{videos} vídeo{videos > 1 ? 's' : ''} recente{videos > 1 ? 's' : ''}</button>}
                        </div>
                      </div>;
                    })}
                    {alunosFiltrados.length === 0 && (
                      <div className="app-panel app-subtle text-center text-sm">Nenhum aluno encontrado.</div>
                    )}
                  </div>
                </div>
              );
            })()}

            {activeProfessorTab === 'alunos' && studentSection === 'treinos' && (
              <div className="space-y-4 animate-fade-in pb-10">
                {/* Cabeçalho da aba Treinos */}
                <div className="app-panel">
                  <h3 className="app-section-title flex items-center gap-2"><Flame className="w-5 h-5 text-[#ff6b00]" /> Treinos dos alunos</h3>
                  <p className="app-subtle text-sm">Acompanhe os treinos e assista aos vídeos recentes.</p>
                </div>

                {/* Pesquisa e Fichas de Aulas Passadas */}
                <div className="app-panel">
                  <h4 className="font-black text-sm mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-600" /> FICHAS DE AULAS ANTERIORES
                  </h4>
                  <div className="flex gap-2 mb-4">
                    <input 
                      type="text" 
                      placeholder="PESQUISAR POR NOME DO ALUNO..." 
                      className="flex-1 min-w-0 bg-[var(--app-card)] text-[var(--app-text)] border-2 border-black p-2 font-bold text-sm"
                      value={searchTreino}
                      onChange={(e) => setSearchTreino(e.target.value)}
                    />
                  </div>
                  {searchTreino.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-2">
                      {agendaCompleta.filter(a => a.status === 'realizada' && a.aluno_nome?.toLowerCase().includes(searchTreino.toLowerCase())).map(aula => (
                        <div key={aula.id} className="app-details flex justify-between items-center gap-2">
                          <div className="min-w-0 flex-1 pr-2">
                            <h5 className="font-black text-sm truncate">{aula.aluno_nome}</h5>
                            <p className="app-subtle text-xs">{format(new Date((aula.data || '2099-12-31') + 'T12:00:00'), 'dd/MM/yyyy')} - {aula.curso_nome || 'Música'}</p>
                          </div>
                          <button type="button"
                            onClick={() => openPreviewModal(aula)}
                            className="bg-black text-white px-3 py-1.5 border-2 border-black font-black text-[9px] uppercase shadow-[2px_2px_0_#000] active:translate-y-[1px] active:shadow-none flex items-center gap-1 shrink-0"
                          >
                            <FileText className="w-3 h-3" /> ABRIR FICHA
                          </button>
                        </div>
                      ))}
                      {agendaCompleta.filter(a => a.status === 'realizada' && a.aluno_nome?.toLowerCase().includes(searchTreino.toLowerCase())).length === 0 && (
                        <div className="col-span-full py-4 text-center opacity-50 font-black text-[10px] uppercase">
                          NENHUMA FICHA ENCONTRADA.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Lista de Treinos */}
                <div className="space-y-3">
                  {loadingTreinos ? (
                    <div className="p-8 text-center bg-[#261812]/50 border-4 border-dashed border-[#3d2d26] rounded-none">
                      <p className="text-[#8e7164] font-black text-[9px] uppercase tracking-widest animate-pulse">
                        &gt;&gt; CARREGANDO TREINOS DIÁRIOS...
                      </p>
                    </div>
                  ) : filteredTreinos.length === 0 ? (
                    <div className="p-8 text-center bg-[#261812]/50 border-4 border-dashed border-[#3d2d26] rounded-none">
                      <p className="text-[#8e7164] font-black text-[9px] uppercase italic">
                        &gt;&gt; NENHUM TREINO REGISTRADO ATÉ O MOMENTO
                      </p>
                    </div>
                  ) : (
                    filteredTreinos.map((treino: any) => {
                      const dataFormatada = new Date(treino.created_at).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      });

                      // Calcula horas restantes para expirar o vídeo
                      let tempoRestanteStr = '';
                      let isExpirado = true;
                      if (treino.video_url && treino.video_created_at) {
                        // O prazo vem do servidor (retenção configurada no painel do Google Drive)
                        const expiraMs = treino.video_expira_em
                          ? new Date(treino.video_expira_em).getTime()
                          : new Date(treino.video_created_at).getTime() + 24 * 60 * 60 * 1000;
                        const diffMs = expiraMs - Date.now();
                        if (diffMs > 0) {
                          isExpirado = false;
                          const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                          const diffHrs = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                          const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                          tempoRestanteStr = diffDias > 0 ? `${diffDias}d ${diffHrs}h restantes` : `${diffHrs}h ${diffMins}m restantes`;
                        }
                      }

                      return (
                        <div
                          key={treino.id}
                          className="app-panel relative overflow-hidden"
                        >
                          <div className="flex items-center gap-3">
                            {/* Foto ou Inicial */}
                            <div className="w-12 h-12 bg-[#feccba] border-4 border-black text-black overflow-hidden flex items-center justify-center shrink-0 shadow-[2px_2px_0_#000]">
                              {(treino.alunos || treino.aluno)?.foto_url ? (
                                <img src={(treino.alunos || treino.aluno).foto_url} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <span className="font-black text-lg text-black">
                                  {((treino.alunos || treino.aluno)?.nome || 'A').charAt(0).toUpperCase()}
                                </span>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-[#ff6b00] font-black text-[8px] uppercase tracking-wider leading-none">
                                {dataFormatada}
                              </p>
                              <h4 
                                onClick={() => {
                                  if (treino.aluno_id) {
                                    handleAbrirHistoricoAluno(treino.aluno_id, (treino.alunos || treino.aluno)?.nome || 'ALUNO');
                                  }
                                }}
                                className="font-black text-sm leading-none my-1.5 truncate cursor-pointer underline"
                              >
                                {(treino.alunos || treino.aluno)?.nome || 'ALUNO DESCONHECIDO'}
                              </h4>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="bg-[#402a20] text-[#feccba] border border-black px-1 font-black text-[6.5px] uppercase leading-none">
                                  🔥 STREAK: {treino.streak_count || 1} DIAS
                                </span>
                                <span className="bg-emerald-500 text-white border border-black px-1 font-black text-[6.5px] uppercase leading-none">
                                  {treino.xp_adicionado || 10} XP
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Seção do Vídeo demonstrativo curto */}
                          {treino.video_url && !isExpirado ? (
                            <div className="mt-3 pt-3 flex justify-between items-center gap-2 bg-[var(--app-alt)] p-2.5 border-2 border-black">
                              <div className="min-w-0">
                                <span className="text-[7.5px] font-black text-[#ff6b00] uppercase tracking-widest block leading-none">
                                  📹 VÍDEO DO TREINO
                                </span>
                                <span className="app-subtle text-xs block mt-1">
                                  ⏳ {tempoRestanteStr}
                                </span>
                              </div>
                              <button type="button"
                                onClick={() => {
                                  setSelectedTreinoVideo(treino.video_url);
                                  setIsTreinoVideoModalOpen(true);
                                  playRetroSound(880, 'triangle', 0.08);
                                }}
                                className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 border-2 border-black font-black uppercase text-[7.5px] shadow-[2px_2px_0_#000] active:translate-y-[1px] active:shadow-none transition-all flex items-center gap-1 cursor-pointer animate-pulse"
                              >
                                <Video className="w-3 h-3 text-white" /> ASSISTIR GRAVAÇÃO
                              </button>
                            </div>
                          ) : (
                            <div className="mt-3 border-t-2 border-black/10 pt-3 flex items-center justify-between">
                              <span className="app-subtle text-xs font-bold">
                                check-in simples de treino
                              </span>
                              <span className="app-subtle text-xs font-bold">
                                sem vídeo enviado
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {activeProfessorTab === 'ranking' && (
              <div className="space-y-5 animate-fade-in pb-10">
                {/* PENDÊNCIAS DE GAMIFICAÇÃO */}
                {filteredSolicitacoes.filter((s: any) => s.status === 'pendente').length > 0 && (
                  <div className="border-8 border-black bg-[#261812] text-white p-4 shadow-[8px_8px_0_#000] space-y-4">
                    <div className="flex items-center gap-2 border-b-4 border-black pb-2">
                      <div className="w-3.5 h-3.5 bg-yellow-400 border-2 border-black animate-pulse rounded-full shrink-0" />
                      <h4 className="font-black text-[10px] tracking-widest uppercase text-yellow-400">
                        🔔 SOLICITAÇÕES PENDENTES DE TROFÉUS ({filteredSolicitacoes.filter((s: any) => s.status === 'pendente').length})
                      </h4>
                    </div>

                    <div className="space-y-3">
                      {filteredSolicitacoes
                        .filter((s: any) => s.status === 'pendente')
                        .map((sol: any) => {
                          const alunoCompleto = alunosList.find((a: any) => a.id === sol.aluno_id);
                          const fotoUrl = alunoCompleto?.foto_url;
                          const curso = alunoCompleto?.curso || 'MÚSICA';
                          
                          return (
                            <div key={sol.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border-4 border-black bg-white text-black shadow-[4px_4px_0_#000] hover:translate-x-1 transition-all">
                              <div className="flex items-center gap-3">
                                {/* Avatar do Aluno */}
                                <div className="w-10 h-10 border-2 border-black overflow-hidden bg-[#261812] shrink-0">
                                  {fotoUrl ? (
                                    <img src={fotoUrl} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center font-black text-sm text-[#ff6b00]">
                                      {(sol.aluno?.nome || 'A').charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                </div>

                                {/* Info do Aluno */}
                                <div className="min-w-0">
                                  <p className="font-black text-[10px] uppercase truncate text-black mb-0">
                                    {sol.aluno?.nome}
                                  </p>
                                  <p className="text-[7px] font-black uppercase text-[#8e7164] truncate mt-0.5 mb-0">
                                    {curso}
                                  </p>
                                </div>
                              </div>

                              {/* Troféu Solicitado */}
                              <div className="flex items-center gap-2 border-2 border-black bg-[#fff8f6] p-2 flex-1 sm:max-w-xs">
                                <div className="w-8 h-8 border-2 border-black bg-white flex items-center justify-center shrink-0 shadow-[2px_2px_0_#000]">
                                  {sol.conquista?.icone_url ? (
                                    <img src={sol.conquista?.icone_url} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    <span className="text-xs">🏆</span>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="font-black text-[8px] uppercase truncate text-[#ff6b00] mb-0 leading-none">
                                    {sol.conquista?.nome}
                                  </p>
                                  <p className="text-[6px] text-black font-semibold mt-0.5 mb-0 leading-tight line-clamp-1">
                                    {sol.conquista?.descricao}
                                  </p>
                                </div>
                                <div className="shrink-0 text-right">
                                  <span className="bg-[#ff6b00] text-white border-2 border-black px-1 py-0.5 font-black text-[7px] uppercase tracking-tighter shadow-[1px_1px_0_#000]">
                                    +{sol.conquista?.pontos} XP
                                  </span>
                                </div>
                              </div>

                              {/* Ações de Decisão */}
                              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                                <button type="button"
                                  onClick={() => handleRevisarSolicitacao(sol.id, 'aprovada')}
                                  className="bg-[#2ecc71] hover:bg-[#27ae60] text-white px-2 py-1.5 border-2 border-black font-black uppercase text-[8px] shadow-[2px_2px_0_#000] active:translate-y-0.5 active:shadow-none transition-all flex items-center gap-1"
                                >
                                  CONCEDER ✅
                                </button>
                                <button type="button"
                                  onClick={() => handleRevisarSolicitacao(sol.id, 'rejeitada')}
                                  className="bg-[#ff3333] hover:bg-red-700 text-white px-2 py-1.5 border-2 border-black font-black uppercase text-[8px] shadow-[2px_2px_0_#000] active:translate-y-0.5 active:shadow-none transition-all flex items-center gap-1"
                                >
                                  NEGAR ❌
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="bg-[#ff6b00] border-4 border-black px-3 py-1.5 shadow-[4px_4px_0_#000]">
                    <h3 className="text-white font-black text-xs uppercase tracking-widest flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-white" /> HALL DA FAMA
                    </h3>
                  </div>
                  <button type="button"
                    onClick={() => {
                      setAssignData({ aluno_id: '', conquista_id: '' });
                      setIsAssignModalOpen(true);
                      fetchConquistas();
                    }}
                    className="bg-[#261812] hover:bg-black text-white px-3 py-1.5 border-4 border-black font-black uppercase text-[9px] shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> ATRIBUIR TROFÉU
                  </button>
                </div>

                {loadingRanking ? (
                  <div className="text-center py-12 text-[#8e7164] font-black text-[10px] uppercase animate-pulse">
                    Carregando ranking geral...
                  </div>
                ) : (
                  <div className="space-y-3">
                    {rankingData.length === 0 ? (
                      <div className="text-center py-12 text-[#8e7164] font-black text-[9px] uppercase border-4 border-dashed border-black bg-[#fff8f6] p-6">
                        Nenhum aluno cadastrado ou com pontuação.
                      </div>
                    ) : (
                      <>
                        {/* TOP 3 PODIUM (mobile-optimized) */}
                        {rankingData.length > 0 && (
                          <div className="flex items-end justify-center gap-2 mb-6 mt-12 h-56 px-2">
                            {/* 2ND */}
                            {rankingData[1] && (
                              <div
                                onClick={() => { setSelectedAluno(rankingData[1]); setIsAlunoModalOpen(true); }}
                                className="w-[28%] h-[80%] flex flex-col items-center justify-end cursor-pointer hover:-translate-y-1 transition-transform"
                              >
                                <div className="w-full h-24 relative z-10 flex items-end justify-center pb-0 border-x-2 border-t-2 border-[#261812] bg-[#1a0a05]">
                                  <AvatarPixel
                                    config={rankingData[1]?.avatar_config?.skinId ? rankingData[1].avatar_config : { skinId: 'skin_m_1', instrumentId: '', backgroundId: 'bg_1' }}
                                    isSilhouette={!rankingData[1]?.avatar_config?.skinId}
                                    hideBackground={true}
                                  />
                                </div>
                                <div className={`w-full bg-[#5a6b7d] border-2 border-[#3d4b5c] shadow-[2px_2px_0_#000] z-20 flex flex-col items-center justify-center p-1.5 relative ${
                                  TILES.find(t => t.id === rankingData[1]?.avatar_config?.tileId)?.className || ''
                                }`}>
                                  <div className="font-black text-white text-base uppercase drop-shadow-[1px_1px_0_#000]">2ND</div>
                                  <div
                                    className="font-black text-[8px] uppercase text-white truncate w-full text-center mt-0.5"
                                    style={FONTS.find(f => f.id === rankingData[1]?.avatar_config?.fontId) ? { fontFamily: FONTS.find(f => f.id === rankingData[1]?.avatar_config?.fontId)?.fontFamily } : {}}
                                  >{rankingData[1].nome}</div>
                                  <div className="text-white/80 text-[7px] font-black uppercase">{rankingData[1].xp} PTS</div>
                                </div>
                              </div>
                            )}
                            {/* 1ST */}
                            {rankingData[0] && (
                              <div
                                onClick={() => { setSelectedAluno(rankingData[0]); setIsAlunoModalOpen(true); }}
                                className="w-[36%] h-full flex flex-col items-center justify-end cursor-pointer hover:-translate-y-1 transition-transform z-30"
                              >
                                <div className="absolute inset-0 bg-[#ffeb3b] blur-2xl opacity-10 rounded-full pointer-events-none" />
                                <div className="w-full h-36 relative z-10 flex items-end justify-center pb-0 border-x-2 border-t-2 border-[#261812] bg-[#1a0a05]">
                                  <AvatarPixel
                                    config={rankingData[0]?.avatar_config?.skinId ? rankingData[0].avatar_config : { skinId: 'skin_m_1', instrumentId: '', backgroundId: 'bg_1' }}
                                    isSilhouette={!rankingData[0]?.avatar_config?.skinId}
                                    hideBackground={true}
                                  />
                                </div>
                                <div className={`w-full bg-[#ffb300] border-2 border-[#ff8f00] shadow-[4px_4px_0_#000] z-20 flex flex-col items-center justify-center p-2 relative ${
                                  TILES.find(t => t.id === rankingData[0]?.avatar_config?.tileId)?.className || ''
                                }`}>
                                  <div className="font-black text-black text-2xl uppercase">1ST</div>
                                  <div
                                    className="font-black text-[9px] uppercase text-black truncate w-full text-center mt-0.5"
                                    style={FONTS.find(f => f.id === rankingData[0]?.avatar_config?.fontId) ? { fontFamily: FONTS.find(f => f.id === rankingData[0]?.avatar_config?.fontId)?.fontFamily } : {}}
                                  >{rankingData[0].nome}</div>
                                  <div className="text-black/80 text-[7px] font-black uppercase mt-0.5">{rankingData[0].xp} PTS</div>
                                </div>
                              </div>
                            )}
                            {/* 3RD */}
                            {rankingData[2] && (
                              <div
                                onClick={() => { setSelectedAluno(rankingData[2]); setIsAlunoModalOpen(true); }}
                                className="w-[28%] h-[70%] flex flex-col items-center justify-end cursor-pointer hover:-translate-y-1 transition-transform"
                              >
                                <div className="w-full h-20 relative z-10 flex items-end justify-center pb-0 border-x-2 border-t-2 border-[#261812] bg-[#1a0a05]">
                                  <AvatarPixel
                                    config={rankingData[2]?.avatar_config?.skinId ? rankingData[2].avatar_config : { skinId: 'skin_m_1', instrumentId: '', backgroundId: 'bg_1' }}
                                    isSilhouette={!rankingData[2]?.avatar_config?.skinId}
                                    hideBackground={true}
                                  />
                                </div>
                                <div className={`w-full bg-[#8d6e63] border-2 border-[#5d4037] shadow-[2px_2px_0_#000] z-20 flex flex-col items-center justify-center p-1.5 relative ${
                                  TILES.find(t => t.id === rankingData[2]?.avatar_config?.tileId)?.className || ''
                                }`}>
                                  <div className="font-black text-white text-sm uppercase">3RD</div>
                                  <div
                                    className="font-black text-[8px] uppercase text-white truncate w-full text-center"
                                    style={FONTS.find(f => f.id === rankingData[2]?.avatar_config?.fontId) ? { fontFamily: FONTS.find(f => f.id === rankingData[2]?.avatar_config?.fontId)?.fontFamily } : {}}
                                  >{rankingData[2].nome}</div>
                                  <div className="text-white/70 text-[6px] font-black uppercase">{rankingData[2].xp} PTS</div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* LISTA: posições 4+ */}
                        {rankingData.slice(rankingData.length > 3 ? 3 : 0).map((player: any, idx: number) => {
                          const rank = (rankingData.length > 3 ? idx + 4 : idx + 1);
                          const playerFont = FONTS.find(f => f.id === player?.avatar_config?.fontId)?.fontFamily;
                          const playerTileClass = TILES.find(t => t.id === player?.avatar_config?.tileId)?.className || 'border-[#3d2d26]';
                          return (
                            <div
                              key={player.id}
                              onClick={() => { setSelectedAluno(player); setIsAlunoModalOpen(true); }}
                              className={`flex items-center gap-3 p-2 border-2 cursor-pointer bg-[#261812] transition-colors hover:bg-[#3d2d26] ${playerTileClass}`}
                            >
                              <div className="font-black text-sm shrink-0 w-6 text-center text-white">{rank}.</div>
                              <div className="w-12 h-12 rounded bg-[#1a0a05] shrink-0 flex items-end justify-center pb-0 relative overflow-hidden border border-[#3d2d26]">
                                <AvatarPixel
                                  config={player?.avatar_config?.skinId ? player.avatar_config : { skinId: 'skin_m_1', instrumentId: '', backgroundId: 'bg_1' }}
                                  isSilhouette={!player?.avatar_config?.skinId}
                                  hideBackground={true}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-black text-[10px] uppercase text-white truncate mb-0" style={playerFont ? { fontFamily: playerFont } : {}}>{player.nome}</p>
                                <div className="flex flex-wrap gap-1 mt-0.5">
                                  {(player.conquistas || []).slice(0, 3).map((c: any, cIdx: number) => (
                                    <div key={cIdx} className="w-4 h-4 border border-black bg-white flex items-center justify-center" title={c.nome}>
                                      {c.icone_url || resolveTrophyImage(c.instrumento, c.classe) ? (
                                        <img src={c.icone_url || resolveTrophyImage(c.instrumento, c.classe)} alt={c.nome} className="w-full h-full object-contain" />
                                      ) : <span className="text-[6px]">🏆</span>}
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div className="text-right shrink-0 flex flex-col items-end gap-1">
                                <p className="font-black text-xs italic text-[#ff6b00] leading-none">{player.xp} XP</p>
                                <button type="button"
                                  onClick={(e) => { e.stopPropagation(); setAssignData({ aluno_id: String(player.id), conquista_id: '' }); setIsAssignModalOpen(true); fetchConquistas(); }}
                                  className="bg-[#ff6b00] text-white px-2 py-0.5 border-2 border-black font-black text-[7px] shadow-[2px_2px_0_#000] active:translate-y-0.5 active:shadow-none transition-all flex items-center gap-0.5"
                                >
                                  <Plus className="w-2.5 h-2.5" /> CREDITAR
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        <nav className="app-bottom-nav shrink-0" aria-label="Menu do professor">
          {[
            { id: 'home', icon: Home, label: 'Hoje' },
            { id: 'agenda', icon: Calendar, label: 'Agenda' },
            { id: 'alunos', icon: Users, label: 'Alunos' },
            { id: 'jogos', icon: Gamepad2, label: 'Jogos' },
            { id: 'perfil', icon: User, label: 'Perfil' },
          ].map((item) => <button type="button" key={item.id} aria-current={activeProfessorTab === item.id ? 'page' : undefined} onClick={() => setActiveProfessorTab(item.id as typeof activeProfessorTab)}><item.icon aria-hidden="true" />{item.label}</button>)}
        </nav>
      </div>

      {/* MUSICLASS: MODAL DE CRIAÇÃO DE NOVA AULA AVULSA */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#fff8f6] text-[#261812] flex flex-col overflow-x-hidden" style={{ height: '100dvh', colorScheme: 'light' }}>
          {/* Cabeçalho fixo */}
          <div
            className="bg-[#261812] text-[#fff8f6] px-4 pb-3.5 flex items-center justify-between gap-3 shrink-0 shadow-sm"
            style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 transition-colors"
                aria-label="Voltar"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold leading-tight truncate">Nova aula avulsa</h2>
                <p className="text-xs text-[#feccba] truncate">Preencha os dados e salve a ficha</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 transition-colors"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form
            noValidate
            onSubmit={criarNovaAulaAvulsa}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') e.preventDefault(); }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <div className="flex-1 overflow-y-auto overflow-x-hidden">
              <div className="w-full max-w-2xl mx-auto px-4 py-4 space-y-5">
                {/* Dados básicos da aula avulsa */}
                <section className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-3.5">
                  <div>
                    <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">Aluno</label>
                    <select
                      required
                      className="w-full min-h-[48px] px-3.5 py-2.5 bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold focus:outline-none"
                      value={newAulaAlunoId}
                      onChange={(e) => {
                        const aid = e.target.value;
                        setNewAulaAlunoId(aid);
                        const sel = alunosList.find(a => a.id === aid);
                        if (sel && sel.curso_ativo) {
                          setNewAulaCurso(sel.curso_ativo);
                        }
                      }}
                    >
                      <option value="">Selecione o aluno</option>
                      {alunosList.map((al: any) => (
                        <option key={al.id} value={al.id}>
                          {al.nome} {al.curso_ativo ? `(${al.curso_ativo})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">Data</label>
                      <input
                        type="date"
                        required
                        className="w-full min-h-[48px] px-3 py-2 bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold focus:outline-none"
                        value={newAulaData}
                        onChange={(e) => setNewAulaData(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">Horário</label>
                      <input
                        type="time"
                        required
                        className="w-full min-h-[48px] px-3 py-2 bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold focus:outline-none"
                        value={newAulaHorario}
                        onChange={(e) => setNewAulaHorario(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-[#6b5449] uppercase tracking-wide block mb-1.5">Curso / Instrumento</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex.: Piano, Teclado, Violão"
                      className="w-full min-h-[48px] px-3.5 py-2.5 bg-white text-[#261812] border border-[#261812]/15 focus:border-[#ff6b00] rounded-xl text-base font-bold placeholder:text-[#261812]/40 focus:outline-none"
                      value={newAulaCurso}
                      onChange={(e) => setNewAulaCurso(e.target.value)}
                    />
                  </div>
                </section>

                {/* Passo 1: Presença */}
                <section className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#ff6b00] text-white text-sm font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <h3 className="text-base font-extrabold text-[#261812]">Presença</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setNewAulaStatus('realizada')}
                      className={`min-h-[56px] px-3 py-3 rounded-2xl font-extrabold text-sm transition-all flex items-center justify-center gap-2 ${
                        newAulaStatus === 'realizada'
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                          : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/15'
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5 shrink-0" /> Realizada
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewAulaStatus('falta_aluno')}
                      className={`min-h-[56px] px-3 py-3 rounded-2xl font-extrabold text-sm transition-all flex items-center justify-center gap-2 ${
                        newAulaStatus === 'falta_aluno'
                          ? 'bg-red-600 text-white shadow-md shadow-red-600/25'
                          : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/15'
                      }`}
                    >
                      <XCircle className="w-5 h-5 shrink-0" /> Falta do aluno
                    </button>
                  </div>
                </section>

                {newAulaStatus === 'realizada' && renderMusiclassTabs(true)}
              </div>
            </div>

            {/* Barra inferior fixa */}
            <div
              className="shrink-0 bg-white/95 backdrop-blur border-t border-[#261812]/10 px-4 pt-3 shadow-[0_-4px_20px_rgba(38,24,18,0.06)]"
              style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}
            >
              <div className="w-full max-w-2xl mx-auto">
                <button
                  type="submit"
                  data-salvar-ficha="sim"
                  className="w-full min-h-[54px] rounded-2xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-base shadow-md shadow-[#ff6b00]/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-5 h-5" /> Salvar aula
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MUSICLASS: MODAL DE REGISTRO DE AULA EXISTENTE */}
      {isModalOpen && selectedAula && (
        <div className="registro-aula fixed inset-0 z-50 bg-[#fff8f6] text-[#261812] flex flex-col overflow-x-hidden" style={{ height: '100dvh', colorScheme: 'light' }}>
          {/* Cabeçalho fixo */}
          <div
            className="bg-[#261812] text-[#fff8f6] px-4 pb-3.5 flex items-center justify-between gap-3 shrink-0 shadow-sm"
            style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 transition-colors"
                aria-label="Voltar"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="min-w-0">
                <strong className="block text-lg font-extrabold leading-tight truncate text-white">
                  {selectedAula.nome || selectedAula.aluno_nome || 'Registrar aula'}
                </strong>
                <small className="block text-xs font-medium text-[#feccba] truncate">
                  {selectedAula.curso_nome || 'Música'} · {String(selectedAula.horario || '').slice(0, 5)}
                </small>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 transition-colors"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form
            id="form-registro-aula"
            noValidate
            onSubmit={salvarDiarioAula}
            className="flex-1 min-h-0 flex flex-col"
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') e.preventDefault(); }}
          >
            <div className="flex-1 overflow-y-auto overflow-x-hidden">
              <div className="w-full max-w-2xl mx-auto px-4 py-4 space-y-5">

                {/* Reaproveitar ficha anterior em destaque */}
                {showFichaChoice && (
                  <div className="rounded-2xl bg-[#fff0e6] border border-[#ff6b00]/35 p-4 shadow-sm space-y-3">
                    <div className="flex items-start gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-[#ff6b00] text-white flex items-center justify-center shrink-0">
                        <Copy className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#261812]">Reaproveitar a última aula?</p>
                        <p className="text-xs text-[#6b5449] mt-0.5 leading-relaxed">
                          Copie acordes, melodias e tarefas da aula anterior para editar mais rápido.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={loadingUltimaAula}
                        onClick={() => copiarUltimaAula(selectedAula.aluno_id)}
                        className="min-h-[48px] px-3 rounded-xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-sm shadow-sm disabled:opacity-50 transition-colors"
                      >
                        {loadingUltimaAula ? 'Copiando…' : 'Copiar última aula'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowFichaChoice(false)}
                        className="min-h-[48px] px-3 rounded-xl bg-white border border-[#261812]/15 text-[#261812] font-bold text-sm hover:bg-[#fff8f6] transition-colors"
                      >
                        Começar do zero
                      </button>
                    </div>
                  </div>
                )}

                {selectedAula.type !== 'experimental' && selectedAula.aluno_id && (
                  <div className={`grid gap-2 ${showFichaChoice ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {!showFichaChoice && (
                      <button
                        type="button"
                        disabled={loadingUltimaAula}
                        onClick={() => copiarUltimaAula(selectedAula.aluno_id)}
                        className="min-h-[48px] px-3 rounded-2xl bg-[#fff0e6] border border-[#ff6b00]/30 text-[#261812] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm hover:border-[#ff6b00] disabled:opacity-50 transition-all"
                      >
                        <Copy className="w-4 h-4 text-[#ff6b00] shrink-0" />
                        <span className="truncate">{loadingUltimaAula ? 'Copiando…' : 'Copiar última aula'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleAbrirHistoricoAluno(selectedAula.aluno_id, selectedAula.nome || selectedAula.aluno_nome || 'Aluno')}
                      className="min-h-[48px] px-3 rounded-2xl bg-white border border-[#261812]/12 text-[#261812] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm hover:border-[#ff6b00] transition-all"
                    >
                      <FolderOpen className="w-4 h-4 text-[#ff6b00] shrink-0" />
                      <span className="truncate">Fichas anteriores</span>
                    </button>
                  </div>
                )}

                {/* PASSO 1: PRESENÇA EM BOTÕES GRANDES NO TOPO */}
                <section className="bg-white rounded-2xl border border-[#261812]/10 shadow-sm p-4 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#ff6b00] text-white text-sm font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <h3 className="text-base font-extrabold text-[#261812]">Presença</h3>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setStatusAula('realizada')}
                      className={`min-h-[56px] px-2 py-2.5 rounded-2xl font-extrabold text-sm transition-all flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
                        statusAula === 'realizada'
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                          : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/15'
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>Realizada</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatusAula('falta_aluno')}
                      className={`min-h-[56px] px-2 py-2.5 rounded-2xl font-extrabold text-sm transition-all flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
                        statusAula === 'falta_aluno'
                          ? 'bg-red-600 text-white shadow-md shadow-red-600/25'
                          : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/15'
                      }`}
                    >
                      <XCircle className="w-5 h-5 shrink-0" />
                      <span>Falta</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatusAula('reposicao')}
                      className={`min-h-[56px] px-2 py-2.5 rounded-2xl font-extrabold text-sm transition-all flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
                        statusAula === 'reposicao' || statusAula === 'a_repor'
                          ? 'bg-amber-500 text-[#261812] shadow-md shadow-amber-500/25'
                          : 'bg-[#fff8f6] text-[#261812] border border-[#261812]/15'
                      }`}
                    >
                      <RotateCcw className="w-5 h-5 shrink-0" />
                      <span>Repor</span>
                    </button>
                  </div>
                </section>

                {/* PASSOS 2, 3, 4 + EDITORES EM BOTTOM SHEET */}
                {renderMusiclassTabs(false)}

              </div>
            </div>

            {/* PASSO 5: BARRA INFERIOR FIXA */}
            <div
              className="shrink-0 bg-white/95 backdrop-blur border-t border-[#261812]/10 px-4 pt-3 shadow-[0_-4px_20px_rgba(38,24,18,0.06)]"
              style={{
                paddingBottom: 'max(14px, env(safe-area-inset-bottom))',
                paddingLeft: 'max(16px, env(safe-area-inset-left))',
                paddingRight: 'max(16px, env(safe-area-inset-right))'
              }}
            >
              <div className="w-full max-w-2xl mx-auto flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="min-h-[54px] px-4 rounded-2xl bg-[#fff0e6] hover:bg-[#ffe3d1] text-[#261812] font-extrabold text-sm flex items-center justify-center gap-1.5 shrink-0 transition-colors"
                >
                  <Eye className="w-5 h-5 text-[#ff6b00]" />
                  <span>Ver ficha</span>
                </button>
                <button
                  type="submit"
                  data-salvar-ficha="sim"
                  disabled={salvandoFicha}
                  className="flex-1 min-h-[54px] px-5 rounded-2xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-extrabold text-base shadow-md shadow-[#ff6b00]/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Save className="w-5 h-5" />
                  <span>{salvandoFicha ? 'Salvando…' : 'Salvar ficha'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL DE PRE-VISUALIZACAO E IMPRESSÃO (PDF) */}
      {isPreviewOpen && (() => {
        const fichaAula = {
          ...(selectedAula || {}),
          data: isCreateModalOpen ? newAulaData : selectedAula?.data,
          midias: isCreateModalOpen ? newAulaMidias : midias,
          conteudo: JSON.stringify({
            isRich: true,
            conteudoText: isCreateModalOpen ? newAulaConteudo : conteudo,
            tarefaCasaText: isCreateModalOpen ? newAulaTarefa : tarefaCasa,
            chords: mcChords, scales: mcScales, exercises: mcExercises, recordings: mcRecordings,
            tablatures: mcTablatures, drums: mcDrums, melody: mcMelody, images: mcImages, checklist: mcChecklist
          })
        };
        const alunoNomeFicha = isCreateModalOpen
          ? (alunosList.find(a => a.id === newAulaAlunoId)?.nome || 'Aluno')
          : (selectedAula?.nome || selectedAula?.aluno_nome || 'Aluno');
        const profNomeFicha = selectedAula?.professor_nome || professorData?.nome;
        const instFicha = isCreateModalOpen ? newAulaCurso : selectedAula?.curso_nome;
        const alunoObjFicha = alunosList.find(a => String(a.id) === String(isCreateModalOpen ? newAulaAlunoId : selectedAula?.aluno_id));
        const telefoneFicha = selectedAula?.telefone || alunoObjFicha?.telefone || alunoObjFicha?.responsavel_telefone || '';
        const dadosFicha = { aula: fichaAula, alunoNome: alunoNomeFicha, professorNome: profNomeFicha, instrumento: instFicha };
        const enviarWhats = async () => {
          if (enviandoWhats) return;
          const texto = `Olá, ${String(alunoNomeFicha).split(' ')[0]}! Segue a ficha da nossa aula de ${instFicha || 'música'} 🎵 Bons estudos! — Studio Acorde`;
          try {
            // gerado na hora (sem esperar), para o celular aceitar abrir o Compartilhar
            const arq = gerarArquivoFicha(dadosFicha, nomeArquivoFicha(alunoNomeFicha, fichaAula.data));
            setEnviandoWhats(true);
            const r = await enviarArquivoWhatsApp(arq, telefoneFicha, texto);
            if (r === 'baixado') toast.success('PDF baixado e WhatsApp do aluno aberto: é só anexar o PDF na conversa.');
          } catch (err) {
            console.error(err);
            toast.error('Não foi possível enviar agora. Tente de novo.');
          } finally {
            setEnviandoWhats(false);
          }
        };
        return (
          <div className="fixed inset-0 z-[60] bg-black/70 flex items-stretch md:items-center justify-center md:p-4">
            <div className="bg-[#fafaf9] w-full md:max-w-[640px] h-full md:h-auto md:max-h-[92vh] md:rounded-2xl flex flex-col overflow-hidden" style={{ colorScheme: 'light' }}>
              <div className="flex items-center justify-between gap-2 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3 bg-white border-b border-gray-200">
                <button type="button" onClick={() => setIsPreviewOpen(false)} className="text-gray-900 font-bold text-base px-2 py-1">‹ Voltar</button>
                <button
                  type="button"
                  onClick={enviarWhats}
                  disabled={enviandoWhats}
                  className="bg-[#25D366] text-white font-extrabold text-sm px-4 py-2.5 rounded-lg disabled:opacity-60 shadow"
                >
                  {enviandoWhats ? 'Abrindo…' : '📲 Enviar no WhatsApp'}
                </button>
                <button
                  type="button"
                  disabled={gerandoPdfFicha}
                  onClick={async () => {
                    setGerandoPdfFicha(true);
                    const id = toast.loading('Gerando o PDF da ficha...');
                    try {
                      baixarFichaPdf(dadosFicha, nomeArquivoFicha(alunoNomeFicha, fichaAula.data));
                      toast.success('PDF baixado!', { id });
                    } catch (err) {
                      console.error(err);
                      toast.error('Não foi possível gerar o PDF agora.', { id });
                    } finally {
                      setGerandoPdfFicha(false);
                    }
                  }}
                  className="bg-white text-gray-800 border border-gray-300 font-bold text-xs px-3 py-2 rounded-lg disabled:opacity-60"
                  title="Baixar PDF"
                >
                  {gerandoPdfFicha ? '…' : '⬇ PDF'}
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 md:p-4">
                <FichaAula aula={fichaAula} alunoNome={alunoNomeFicha} professorNome={profNomeFicha} instrumento={instFicha} />
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal de Ferramentas */}
      {showAccordLand && (
        <AccordLand nomeJogador={String(user?.nome || '').split(' ')[0]} onSair={() => setShowAccordLand(false)} onAbrir={abrirDaVila} />
      )}
      {showTools && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-[100] animate-in fade-in duration-200">
          <div className="w-full max-w-[500px] md:max-w-[560px]">
            <MusiclassTools onClose={() => setShowTools(false)} />
          </div>
        </div>
      )}

      {/* ===== MODAL: BIBLIOTECA DE MATERIAIS SALVOS ===== */}
      {escrita && (
        <EscritaMao
          modo={escrita === 'esqNotas' ? 'notas' : 'acordes'}
          instrumento={escrita === 'acorde' ? mcPlaygroundInstrument : 'teclado'}
          titulo={escrita === 'acorde' ? 'Escreva o acorde' : escrita === 'esqAcordes' ? 'Acordes da mão esquerda (um por tempo)' : 'Notas da mão esquerda'}
          onConfirmar={confirmarEscrita}
          onFechar={() => setEscrita(null)}
        />
      )}
      {showBibliotecaModal && (
        <div
          className="fixed inset-0 z-[110] bg-[#261812]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setShowBibliotecaModal(null)}
        >
          <div
            className="bg-[#fff8f6] text-[#261812] rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg shadow-2xl flex flex-col max-h-[88dvh] overflow-hidden"
            style={{ colorScheme: 'light' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Alça mobile */}
            <div className="pt-2.5 pb-1 flex justify-center sm:hidden shrink-0">
              <div className="w-11 h-1.5 rounded-full bg-[#261812]/20" />
            </div>

            <header className="px-4 py-3 border-b border-[#261812]/10 bg-white flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold text-[#261812] leading-tight truncate">
                  Biblioteca de materiais
                </h2>
                <p className="text-xs text-[#6b5449] truncate">
                  Toque em Carregar para usar nesta aula
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBibliotecaModal(null)}
                aria-label="Fechar biblioteca"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#261812]/10 text-[#261812] flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            {/* Seletor Tablaturas / Melodias */}
            <div className="px-4 pt-3 pb-1 grid grid-cols-2 gap-2 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  setShowBibliotecaModal('tablatura');
                  await fetchMateriaisSalvos('tablatura');
                }}
                className={`min-h-[44px] rounded-xl text-sm font-bold transition-all ${
                  showBibliotecaModal === 'tablatura'
                    ? 'bg-[#ff6b00] text-white shadow-sm'
                    : 'bg-white text-[#261812] border border-[#261812]/15'
                }`}
              >
                Tablaturas
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowBibliotecaModal('melodia');
                  await fetchMateriaisSalvos('melodia');
                }}
                className={`min-h-[44px] rounded-xl text-sm font-bold transition-all ${
                  showBibliotecaModal === 'melodia'
                    ? 'bg-[#ff6b00] text-white shadow-sm'
                    : 'bg-white text-[#261812] border border-[#261812]/15'
                }`}
              >
                Melodias
              </button>
            </div>

            <div className="p-4 overflow-y-auto overflow-x-hidden flex-1 space-y-3" style={{ paddingBottom: 'max(18px, env(safe-area-inset-bottom))' }}>
              {materiaisSalvos.length === 0 ? (
                <div className="text-center py-10 px-4 text-[#6b5449] text-sm font-medium rounded-2xl border border-dashed border-[#261812]/20 bg-white/70">
                  Nenhum material salvo nesta categoria ainda.
                </div>
              ) : (
                materiaisSalvos.map((mat: any) => (
                  <div key={mat.id} className="rounded-2xl border border-[#261812]/10 bg-white p-3.5 space-y-2.5 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-extrabold text-sm text-[#261812] truncate">{mat.titulo}</p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (showBibliotecaModal === 'tablatura') {
                              setNewTabName(mat.titulo);
                              setNewTabMatrix(mat.conteudo?.matrix || Array(6).fill(null).map(() => Array(32).fill('')));
                              setMcActiveTab('tablatura');
                              toast.success(`Tablatura "${mat.titulo}" carregada!`);
                            } else if (showBibliotecaModal === 'melodia') {
                              setNewMelodyName(mat.titulo || 'NOVA MELODIA');
                              setNewMelodyNotes(Array.isArray(mat.conteudo?.notes) ? mat.conteudo.notes : []);
                              setNewMelodyLeft(Array.isArray(mat.conteudo?.left) ? mat.conteudo.left : []);
                              setMcActiveTab('melodia');
                              toast.success(`Melodia "${mat.titulo}" carregada!`);
                            }
                            setShowBibliotecaModal(null);
                          }}
                          className="min-h-[44px] px-3.5 rounded-xl bg-[#ff6b00] hover:bg-[#e55f00] text-white font-bold text-xs shadow-sm transition-colors"
                        >
                          Carregar
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMaterialSalvo(mat.id)}
                          aria-label="Excluir da biblioteca"
                          className="min-w-[44px] min-h-[44px] rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {showBibliotecaModal === 'tablatura' && mat.conteudo?.matrix && (
                      <div className="overflow-x-auto">
                        <div className="grid gap-0.5" style={{ gridTemplateColumns: 'auto repeat(16, 1fr)', minWidth: '280px' }}>
                          {['e','B','G','D','A','E'].map((str, strIdx) => (
                            <React.Fragment key={strIdx}>
                              <div className="flex items-center justify-center bg-[#261812] text-[#ff6b00] font-bold text-xs rounded px-1 min-w-[18px]">{str}</div>
                              {Array.from({ length: 16 }).map((_, beat) => (
                                <div key={beat} className="h-5 flex items-center justify-center bg-[#fff8f6] border border-[#261812]/10 rounded text-xs font-bold text-[#261812]">
                                  {mat.conteudo.matrix?.[strIdx]?.[beat] || '–'}
                                </div>
                              ))}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Atribuição de Conquista para Aluno */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto font-['Space_Mono']">
          <div className="bg-[#fff8f6] border-8 border-black p-6 relative shadow-[12px_12px_0_#000] w-full max-w-md">
            
            {/* Fechar botão */}
            <div className="absolute top-4 right-4">
              <button type="button" 
                onClick={() => setIsAssignModalOpen(false)} 
                className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-6">
              <span className="font-black bg-[#ff6b00] text-white text-[8px] px-2 py-1 uppercase tracking-widest border-2 border-black shadow-[2px_2px_0_#000]">
                GAMIFICATION SYSTEM
              </span>
              <h2 className="text-xl font-black text-black uppercase italic tracking-tighter mt-3">
                CREDITAR TROFÉU
              </h2>
              <p className="text-[8px] font-black text-[#8e7164] uppercase tracking-wider">
                Atribua uma conquista e adicione XP à ficha do aluno
              </p>
            </div>

            <form onSubmit={handleAssignConquista} className="space-y-4">
              
              {/* Seleção de Aluno */}
              <div>
                <label className="text-[10px] font-black text-black uppercase tracking-widest block mb-1">ALUNO</label>
                <select
                  required
                  className="w-full p-3 bg-white border-4 border-black text-xs font-black uppercase focus:outline-none text-black"
                  value={assignData.aluno_id}
                  onChange={(e) => setAssignData(prev => ({ ...prev, aluno_id: e.target.value }))}
                >
                  <option value="">-- SELECIONE O ALUNO --</option>
                  {alunosList.map((al: any) => (
                    <option key={al.id} value={al.id}>
                      {al.nome}
                    </option>
                  ))}
                </select>
              </div>

              {/* Seleção de Conquista */}
              <div>
                <label className="text-[10px] font-black text-black uppercase tracking-widest block mb-1">CONQUISTA / MEDALHA</label>
                <select
                  required
                  className="w-full p-3 bg-white border-4 border-black text-xs font-black uppercase focus:outline-none text-black"
                  value={assignData.conquista_id}
                  onChange={(e) => setAssignData(prev => ({ ...prev, conquista_id: e.target.value }))}
                >
                  <option value="">-- SELECIONE A MEDALHA --</option>
                  {conquistasList.map((co: any) => (
                    <option key={co.id} value={co.id}>
                      🏆 {co.nome} (+{co.pontos} XP)
                    </option>
                  ))}
                </select>
              </div>

              {/* Ações */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-[#ff6b00] hover:bg-[#e05e00] text-white py-3 border-4 border-black font-black uppercase text-xs shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  🏆 CREDITAR AGORA
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: HISTÓRICO DE AULAS CONCLUÍDAS DO ALUNO */}
      {isHistoricoModalOpen && selectedAlunoHistorico && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto font-['Space_Mono']">
          <div className="bg-[#fff8f6] border-8 border-black p-6 relative shadow-[12px_12px_0_#000] w-full max-w-lg max-h-[85vh] overflow-y-auto">
            
            {/* Fechar botão */}
            <div className="absolute top-4 right-4">
              <button type="button" 
                onClick={() => {
                  setIsHistoricoModalOpen(false);
                  playRetroSound(146.83, 'sawtooth', 0.15); // som retrô de fechar
                }} 
                className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-6">
              <span className="font-black bg-[#ff6b00] text-white text-[8px] px-2 py-1 uppercase tracking-widest border-2 border-black shadow-[2px_2px_0_#000]">
                STUDENT HISTORY
              </span>
              <h2 className="text-xl font-black text-black uppercase italic tracking-tighter mt-3">
                {selectedAlunoHistorico.nome}
              </h2>
              <p className="text-[8px] font-black text-[#8e7164] uppercase tracking-wider">
                Evolução cronológica de aulas concluídas e tarefas passadas
              </p>
            </div>

            <div className="flex gap-2 mb-5">
              {(['fichas', 'treinos'] as const).map(aba => (
                <button key={aba} type="button" onClick={() => setAbaHistoricoAluno(aba)}
                  className={`border-2 border-black px-3 py-2 text-xs font-black uppercase ${abaHistoricoAluno === aba ? 'bg-[#ff6b00] text-black' : 'bg-white text-black'}`}>
                  {aba === 'fichas' ? 'Fichas' : 'Treinos em Aula'}
                </button>
              ))}
            </div>

            {abaHistoricoAluno === 'treinos' ? (() => {
              const aluno = alunosList.find((a: any) => String(a.id) === selectedAlunoHistorico.id);
              const valores = [aluno?.curso, aluno?.curso_ativo, aluno?.instrumento, aluno?.curso_nome,
                ...(aluno?.matriculas || []).map((m: any) => m.curso?.nome || m.cursos?.nome || m.curso_nome || m.instrumento)];
              const instrumentos = [...new Set(valores.flatMap((v: any) => Array.isArray(v) ? v : typeof v === 'string' ? v.split(/[,;/]/) : [])
                .map((v: string) => v.trim()).filter(Boolean))];
              const normalizar = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
              const destino = (v: string) => /teclado|piano/.test(normalizar(v)) ? 'teclado' : /violao|guitarra/.test(normalizar(v)) ? 'violao' : '';
              const escolhido = instrumentoTreino || (instrumentos.length === 1 ? instrumentos[0] : '');
              const abrir = (tipo: string) => navigate(`/professor-virtual?instrumento=${tipo}&aluno=${encodeURIComponent(selectedAlunoHistorico.nome)}&alunoId=${encodeURIComponent(selectedAlunoHistorico.id)}`);
              return <div className="border-4 border-black bg-white p-4 text-black space-y-4">
                <h3 className="font-black text-lg">{selectedAlunoHistorico.nome}</h3>
                <p className="text-sm font-bold">Instrumento: {instrumentos.join(', ') || 'Não informado'}</p>
                {instrumentos.length > 1 && <label className="block text-sm font-bold">Escolha o instrumento
                  <select value={instrumentoTreino} onChange={e => setInstrumentoTreino(e.target.value)} className="block mt-2 w-full border-2 border-black bg-white text-black p-2">
                    <option value="">Selecione</option>{instrumentos.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </label>}
                {escolhido && !destino(escolhido) && <p className="font-bold">Módulo ainda não disponível para este instrumento</p>}
                {escolhido && destino(escolhido) && <button type="button" onClick={() => abrir(destino(escolhido))} className="border-2 border-black bg-[#ff6b00] px-4 py-2 font-black text-black">Abrir treino de {escolhido}</button>}
                {(!escolhido || !destino(escolhido)) && <div className="flex gap-2 flex-wrap">
                  <button type="button" onClick={() => abrir('teclado')} className="border-2 border-black bg-[#ff6b00] px-4 py-2 font-black text-black">Escolher teclado</button>
                  <button type="button" onClick={() => abrir('violao')} className="border-2 border-black bg-[#ff6b00] px-4 py-2 font-black text-black">Escolher violão</button>
                </div>}
              </div>;
            })() : <>

            {loadingHistorico ? (
              <div className="py-12 text-center">
                <p className="text-black font-black text-xs uppercase tracking-widest animate-pulse">
                  &gt;&gt; REQUISITANDO DADOS HISTÓRICOS...
                </p>
              </div>
            ) : historicoAulas.length === 0 ? (
              <div className="py-8 text-center border-4 border-dashed border-black/20 bg-white">
                <p className="text-[#8e7164] font-black text-[9px] uppercase italic">
                  &gt;&gt; NENHUMA AULA ANTERIOR ENCONTRADA PARA ESTE ALUNO
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
                {historicoAulas.map((aula: any) => {
                  let dataFormatada = aula.data;
                  try {
                    const dateParts = aula.data.split('-');
                    const d = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]));
                    dataFormatada = format(d, "dd/MM/yyyy (EEEE)", { locale: ptBR }).toUpperCase();
                  } catch (e) {}

                  return (
                    <div key={aula.id} className="border-4 border-black p-4 bg-white shadow-[4px_4px_0_#000] space-y-3 relative overflow-hidden">
                      <div className="flex justify-between items-start border-b-2 border-black/10 pb-2">
                        <div>
                          <span className="text-[#ff6b00] font-black text-[9px] uppercase tracking-wider block">
                            📅 {dataFormatada} @ {aula.horario?.substring(0, 5)}
                          </span>
                          <span className="bg-[#402a20] text-[#feccba] border border-black px-1 font-black text-[7px] uppercase tracking-tighter mt-1 inline-block">
                            {aula.cursos?.nome || 'CURSO'}
                          </span>
                        </div>
                        <span className="bg-emerald-100 text-emerald-800 border border-emerald-500 px-1.5 py-0.5 font-black text-[7px] uppercase tracking-widest">
                          +{aula.xp_ganho || 50} XP
                        </span>
                      </div>

                      {/* Conteúdo Pedagógico */}
                      <div>
                        <span className="text-[7.5px] font-black text-black/55 uppercase tracking-widest block mb-0.5">
                          💡 CONTEÚDO PRATICADO:
                        </span>
                        {(() => { const rf = resumoFicha(aula); return (
                          <div className="text-sm text-black bg-stone-50 p-2.5 border-2 border-black leading-relaxed space-y-1">
                            <p className="whitespace-pre-line font-semibold">{rf.texto || (rf.itens.length ? 'Ficha com conteúdo musical:' : 'Nenhum diário registrado.')}</p>
                            {rf.itens.map((it, i) => <p key={i} className="text-xs font-bold">{it}</p>)}
                          </div>
                        ); })()}
                      </div>

                      {/* Tarefa de Casa */}
                      {resumoFicha(aula).tarefa && (
                        <div>
                          <span className="text-[7.5px] font-black text-[#ff6b00] uppercase tracking-widest block mb-0.5">
                            📝 TAREFA DE CASA / MISSÃO:
                          </span>
                          <p className="text-sm text-black font-semibold bg-[#fff8f6] p-2.5 border-2 border-[#ff6b00] whitespace-pre-line leading-relaxed">
                            {resumoFicha(aula).tarefa}
                          </p>
                        </div>
                      )}

                      {isModalOpen && selectedAula && String(selectedAula.originalId) !== String(aula.id) && (
                        <button type="button"
                          onClick={() => usarFichaAntiga(aula)}
                          className="w-full bg-[#ff6b00] text-white py-3 border-2 border-black font-black text-xs uppercase shadow-[3px_3px_0_#000] active:translate-y-[1px] active:shadow-none"
                        >
                          🔁 Usar esta ficha na aula de hoje
                        </button>
                      )}

                      {/* Professor + ficha completa */}
                      <div className="flex items-center justify-between gap-2">
                        {!isModalOpen && <button type="button"
                          onClick={() => {
                            setIsHistoricoModalOpen(false);
                            openPreviewModal({
                              ...aula,
                              originalId: aula.id,
                              type: 'regular',
                              nome: selectedAlunoHistorico.nome,
                              aluno_nome: selectedAlunoHistorico.nome,
                              curso_nome: aula.cursos?.nome,
                              professor_nome: aula.professores?.nome
                            });
                          }}
                          className="bg-black text-white px-3 py-1.5 border-2 border-black font-black text-[8px] uppercase shadow-[2px_2px_0_#ff6b00] active:translate-y-[1px] active:shadow-none flex items-center gap-1"
                        >
                          <FileText className="w-3 h-3" /> ABRIR FICHA COMPLETA
                        </button>}
                        <span className="text-[7px] font-black text-black/30 uppercase">
                          Instrutor: {aula.professores?.nome || 'HUB'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            </>}
          </div>
        </div>
      )}

      {/* MODAL 2: GAVETA DE NOTIFICAÇÕES (DRAWER RETRO) */}
      {isNotifDrawerOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center md:items-center p-0 md:p-4 bg-black/85 backdrop-blur-sm font-['Space_Mono']">
          <div className="bg-[#fff8f6] border-t-8 md:border-8 border-black p-6 relative shadow-[0_-8px_0_#000,12px_12px_0_#000] w-full max-w-md h-[80vh] md:h-[600px] flex flex-col justify-between overflow-hidden">
            
            {/* Fechar botão */}
            <div className="absolute top-4 right-4 z-10">
              <button type="button" 
                onClick={() => {
                  setIsNotifDrawerOpen(false);
                  playRetroSound(146.83, 'sawtooth', 0.15); // som retrô de fechar
                }} 
                className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-4 shrink-0">
              <span className="font-black bg-[#ff6b00] text-white text-[8px] px-2 py-1 uppercase tracking-widest border-2 border-black shadow-[2px_2px_0_#000]">
                NOTIFICATIONS ENGINE
              </span>
              <div className="flex justify-between items-center mt-3">
                <h2 className="text-xl font-black text-black uppercase italic tracking-tighter">
                  🔔 NOTIFICAÇÕES
                </h2>
                {notificacoes.length > 0 && (
                  <button type="button"
                    onClick={limparNotificacoes}
                    className="bg-[#ff3333] hover:bg-red-700 text-white border-2 border-black font-black uppercase text-[7.5px] px-2 py-1.5 shadow-[2px_2px_0_#000] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
                  >
                    LIMPAR TODAS
                  </button>
                )}
              </div>
              <p className="text-[8px] font-black text-[#8e7164] uppercase tracking-wider mt-1">
                Feed de atividades recentes enviadas pelos alunos em tempo real
              </p>
            </div>

            {/* Lista das Notificações */}
            <div className="flex-1 overflow-auto space-y-3 pr-1 pb-4">
              {notificacoes.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center border-4 border-dashed border-black/25 bg-white p-8">
                  <span className="text-3xl animate-bounce">🔈</span>
                  <p className="text-[#8e7164] font-black text-[9px] uppercase italic text-center mt-4">
                    &gt;&gt; NADA DE NOVO POR AQUI. SILÊNCIO TOTAL DE 8 BITS...
                  </p>
                </div>
              ) : (
                notificacoes.map((notif: any) => {
                  let NotifIcon = Bell;
                  let iconBg = 'bg-[#feccba]';
                  if (notif.tipo === 'treino') {
                    NotifIcon = Flame;
                    iconBg = 'bg-orange-500 text-white';
                  } else if (notif.tipo === 'trofeu' || notif.tipo === 'conquista') {
                    NotifIcon = Trophy;
                    iconBg = 'bg-yellow-400 text-black';
                  } else if (notif.tipo === 'confirmacao') {
                    NotifIcon = CheckCircle;
                    iconBg = 'bg-emerald-500 text-white';
                  }

                  const formatTime = (timeStr: string) => {
                    try {
                      return new Date(timeStr).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      });
                    } catch (e) {
                      return '';
                    }
                  };

                  return (
                    <div 
                      key={notif.id}
                      onClick={() => !notif.lida && marcarNotificacaoLida(notif.id)}
                      className={`border-4 border-black p-3 bg-white shadow-[4px_4px_0_#000] relative overflow-hidden transition-all flex gap-3 ${
                        !notif.lida ? 'border-l-[12px] border-l-[#ff6b00] cursor-pointer hover:bg-stone-50' : 'opacity-70'
                      }`}
                    >
                      {/* Ícone */}
                      <div className={`w-8 h-8 border-2 border-black flex items-center justify-center shrink-0 shadow-[2px_2px_0_#000] ${iconBg}`}>
                        <NotifIcon className="w-4 h-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between items-center gap-1.5">
                          <h4 className="font-black text-[9.5px] uppercase truncate text-black mb-0 leading-tight">
                            {notif.titulo}
                          </h4>
                          <span className="text-[6.5px] font-black text-black/30 shrink-0">
                            {formatTime(notif.created_at)}
                          </span>
                        </div>
                        <p className="text-[8.5px] font-semibold text-black mt-1 leading-normal">
                          {notif.mensagem}
                        </p>
                      </div>

                      {/* Dot pixelado indicando não lida */}
                      {!notif.lida && (
                        <div className="absolute top-1 right-1 w-2 h-2 bg-[#ff6b00] border border-black animate-pulse" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: PLAYER DE VÍDEO RETRO (TREINOS CURTOS 24H) */}
      {isTreinoVideoModalOpen && selectedTreinoVideo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm overflow-y-auto font-['Space_Mono']">
          <div className="bg-[#fff8f6] border-[8px] border-black p-5 relative shadow-[12px_12px_0_#000] w-full max-w-md">
            
            {/* Fechar botão */}
            <div className="absolute top-4 right-4 z-10">
              <button type="button" 
                onClick={() => {
                  setIsTreinoVideoModalOpen(false);
                  setSelectedTreinoVideo(null);
                  playRetroSound(146.83, 'sawtooth', 0.15); // som retrô de fechar
                }} 
                className="bg-black text-white p-2 border-2 border-white shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-4">
              <span className="font-black bg-[#ff6b00] text-white text-[8px] px-2 py-1 uppercase tracking-widest border-2 border-black shadow-[2px_2px_0_#000]">
                VIDEO MONITOR
              </span>
              <h2 className="text-base font-black text-black uppercase italic tracking-tighter mt-2">
                📺 PERFORMANCE DO TREINO
              </h2>
            </div>

            {/* Container do Player Brutalista com visual pixel art */}
            <div className="border-4 border-black bg-black shadow-[6px_6px_0_#000] overflow-hidden relative group aspect-video">
              {selectedTreinoVideo.includes('drive.google.com') ? (
                // Vídeos do Google Drive tocam pelo player do próprio Drive
                <iframe
                  src={getGoogleDrivePreviewUrl(selectedTreinoVideo)}
                  className="w-full h-full"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  title="Vídeo de treino"
                />
              ) : (
                <video 
                  src={selectedTreinoVideo} 
                  controls 
                  autoPlay 
                  className="w-full h-full object-contain"
                  playsInline
                />
              )}
            </div>
            
            <div className="mt-4 bg-[#261812] text-white p-3 border-4 border-black text-[7.5px] font-black uppercase text-center tracking-widest">
              ⏳ ESTE VÍDEO É EXCLUÍDO AUTOMATICAMENTE DO GOOGLE DRIVE APÓS O PRAZO DE RETENÇÃO
            </div>
          </div>
        </div>
      )}

      {/* Aluno Profile Modal */}
      {isAlunoModalOpen && selectedAluno && (
        <PerfilEstudanteModal 
          selectedAluno={selectedAluno} 
          user={user} 
          onClose={() => setIsAlunoModalOpen(false)} 
          onConquistaRemoved={() => fetchRanking()} 
        />
      )}

      {/* MODAL HISTÓRICO FINANCEIRO */}
      {isFinanceiroModalOpen && (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 font-['Space_Mono']">
          <div className="bg-[#261812] border-8 border-black p-6 w-full max-w-sm relative shadow-[8px_8px_0_#000]">
            <button type="button" 
              onClick={() => setIsFinanceiroModalOpen(false)}
              className="absolute -top-4 -right-4 bg-[#ff6b00] text-black w-8 h-8 rounded-full border-4 border-black font-black flex items-center justify-center active:translate-y-1 shadow-[2px_2px_0_#000]"
            >
              X
            </button>
            
            <h2 className="text-[#ff6b00] font-black text-xl uppercase italic mb-4 border-b-4 border-black pb-2 flex items-center gap-2">
              <span>💰</span> HISTÓRICO DE SALÁRIO
            </h2>
            
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {professorData?.historico_financeiro?.length > 0 ? (
                professorData.historico_financeiro.map((mesData: any, idx: number) => (
                  <div key={idx} className="bg-[#1a0a05] border-4 border-black p-4 flex items-center justify-between">
                    <div>
                      <p className="text-[#8e7164] font-black text-[10px] uppercase mb-1">{mesData.mes_ano}</p>
                      <p className="text-[#feccba] text-[8px] uppercase font-bold tracking-widest">
                        {mesData.aulas} aulas registradas
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-black text-xl italic">
                        R$ {Number(mesData.valor).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-[#1a0a05] border-4 border-black p-4 text-center">
                  <p className="text-[#8e7164] font-black text-[10px] uppercase mb-1">MÊS ANTERIOR</p>
                  <p className="text-white font-black text-2xl italic">
                    R$ {Number(professorData?.saldo_mes_passado || 0).toFixed(2)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
