import { useEffect, useRef, useState } from 'react';
import {
  ARVORES_VILA,
  T,
  MW,
  MH,
  PREDIOS,
  SALAS,
  POSTES,
  MAESTRO_QUIZ,
  NPC_EVENTOS,
  PLACAS_REGIOES,
  portaDe,
  janelasDe,
  desenharBoneco,
  desenharArmaNaMao,
  montarVila,
  montarSala,
  obterRegiao,
  type Visual,
  type Predio,
  type Npc,
  type RegiaoId,
} from './desenho';
import { desenharAuraBaseTop5, desenharAuraTopoTop5 } from './armasDesenho';
import {
  CENA_BOSS,
  LANDS,
  PASSAGENS_CIDADE,
  PORTAIS_CIDADE,
  PORTAIS_LANDS,
  desenharDetalhesArenaBossAnimados,
  desenharLuzesArenaBossNoite,
  desenharPassagemEstrada,
  desenharPortal,
  desenharRecorteMapaVisivel,
  detectarPassagemCidade,
  detectarSaidaEstradaLand,
  ehLand,
  estaNaArenaBossLand,
  montarLandCached,
  obterArenaBoss,
  obterLand,
  obterVoltaCidadePara,
  type LandId,
  type PortalCidade,
} from './lands';
import {
  BOSSES_POR_LAND,
  BOSS_RAID_SINCOPA,
  BOSS_RAIO_HIT,
  BOSS_RESET_INATIVIDADE_MS,
  BOSS_RESPAWN_SEG,
  RAIO_AREA_BOSS,
  adicionarAvisosCirculoBoss,
  adicionarConeBoss,
  adicionarCruzConesBoss,
  adicionarPocaBoss,
  calcularConteudoBauBoss,
  calcularDanoBoss,
  calcularHpMaxBoss,
  calcularRecompensaBaseBoss,
  criarEstadoBoss,
  desenharAvisosBoss,
  desenharBauBossEspecial,
  desenharBoss,
  desenharConesBoss,
  desenharNotasBoss,
  desenharPedestalRespawnBoss,
  desenharPocasBoss,
  dispararOndaNotasBoss,
  dispararPassoEspiralBoss,
  ehLandComBoss,
  fatorCdRun,
  limparProjeteisBoss,
  multVelMovRun,
  normalizarEstrelasBoss,
  obterAtaquesDisponiveisBoss,
  obterBossDefPorLand,
  obterDestaqueEstrelasBoss,
  renascerBoss,
  sortearDropArmaBoss,
  type BauBossEspecial,
  type BossAtaque,
  type BossEstado,
  type BossHudEstado,
  type EstrelasBoss,
  type PayloadBossSync,
} from './boss';
import {
  TIPOS_MONSTRO,
  criarGuardaBossLand,
  criarMonstroLand,
  desenharMonstro,
  desenharTirosMonstro,
  type Monstro,
  type TiroMonstro,
} from './monstros';
import {
  MAX_MEMBROS_GRUPO,
  ModalGrupo,
  type ConviteGrupo,
  type JogadorOnlineItem,
} from './ModalGrupo';
import { obterCicloDiaNoite } from './ciclo';
import { criarCanalOnline } from './online';
import { MONTARIAS, concederMontaria, desenharMontaria, ehMontariaId, type MontariaId } from './montarias';
import { obterAgendaMusical } from './eventos';
import FeedRecompensas, { publicarFeed } from './FeedRecompensas';
import { ModalEventos, registrarFimGold, type ResumoGold } from './GoldLand';
import { enviarSaveNuvem, geracaoNuvem, puxarSaveNuvem } from './nuvem';
import MiniMapa, { type EstadoMiniMapa, type JogadorOnline } from './MiniMapa';
import { sortearPergunta, type PerguntaQuiz } from './quiz';
import {
  carregarMissoes,
  contarResgatesPendentes,
  passoTutorialAtual,
  registrarEventoMissao,
  resgatarRecompensa,
  sincronizarHistorico,
  type EstadoMissoes,
  type EventoMissao,
} from './missoes';
import { ModalQuiz, PainelMissoes } from './PainelMissoes';
import {
  ATRIBUTOS_BASE,
  PONTOS_POR_NIVEL,
  calcularStatus,
  normalizarAtributos,
  xpParaNivel,
  type Atributos,
  migrarCurvaXp,
} from './atributos';
import { PainelAtributosPoder } from './PainelAtributosPoder';
import {
  ARMADURAS,
  adicionarArmadura,
  adicionarFragmentosArmadura,
  concederFragmentosBoss,
  defesaTotal,
  lerFragmentosArmadura,
  migrarArmadurasSalvas,
  obterArmaduraPorId,
} from './armaduras';
import { obterKitInstrumento, type KitInstrumento } from './instrumentos';
import {
  CLASSES_INFO,
  INVENTARIO_RAID_VAZIO,
  ITENS_RAID_MAPA,
  RARIDADE_INFO,
  armasDaClasse,
  descontarItensRaid,
  ehClasseValida,
  normalizarProgressoCombate,
  obterArma,
  obterSkillsEquipadasDef,
  sortearItemRaid,
  verificarRequisitos,
  type ArmaDef,
  type ClasseId,
  type InventarioRaid,
  type SkillCatalogo,
} from './classes';
import { sortearDicaMusical, type DicaMusical } from './dicasMusicais';
import {
  NPCS_HISTORIA,
  carregarHistoria,
  concluirMissaoHistoria,
  obterMissaoHistoriaAtiva,
  obterNpcHistoriaPorId,
  type EstadoHistoria,
  type MissaoHistoria,
  type NpcHistoriaDef,
} from './historia';
import { ModalHistoriaNpc } from './ModalHistoriaNpc';
import { ModalEscolhaClasse } from './ModalEscolhaClasse';
import { ModalSalaMagias, type AbaSalaMagias } from './ModalSalaMagias';
import { ModalArmaria } from './ModalArmaria';
import { TutorialGuiado, MenuTutoriais } from './TutorialGuiado';
import { emitirAcaoTutorial } from './tutoriais';
import { useTutoriais } from './useTutoriais';
import { ModalMoveis } from './ModalMoveis';
import { MOVEIS_MAPA, type MovelColocado } from './moveis';
import { DIR_VETOR, criarEfeitoVisual, desenharEfeitoVisual, type EfeitoVisual } from './efeitos';
import {
  RANKINGS_VAZIO,
  acumularProgresso,
  buscarRankings,
  calcularPoder,
  calcularPosicaoTop5,
  encontrarIndiceJogador,
  enviarProgresso,
  temProgressoPendente,
  type AbaRanking,
  type EquipArmaduras,
  type RankingsAccordLand,
} from './ranking';
import {
  TELAO_H,
  TELAO_W,
  TELOES,
  atualizarCanvasTelao,
  criarCanvasTelao,
  desenharBrilhoTelaoNoite,
  desenharTelaoNoMapa,
  encontrarTelaoPerto,
  type TelaoDef,
} from './telao';
import { ModalRanking } from './ModalRanking';
import { ModalArena } from './ModalArena';
import type { EstadoHudColiseu } from './LutaColiseu';
import { COLISEU_SOLIDO, montarColiseu } from './coliseu';
import { CHAVE_APELIDO, ModalNovoNome, buscarApelidoServidor, lerApelidoLocal } from './ModalNovoNome';
import { registrarPerfilArena, type FotoArena } from './arena';
import { HudAccordLand, type BannerRegiao, type LotePertoHud, type PortalPertoHud } from './HudAccordLand';
import { desenharPersonagemLpc } from './personagemLpc';
import {
  RECURSOS_MAPA,
  RECURSOS_VAZIO,
  calcularReembolsoRecursos,
  descontarRecursos,
  desenharNoRecurso,
  gerarNosRecursosLand,
  gerarNosRecursosVila,
  normalizarRecursos,
  quantidadeColetaNo,
  somarRecursos,
  sortearDropRecursoBoss,
  sortearDropRecursoMonstro,
  temRecursos,
  tempoRespawnNo,
  type CustoRecursos,
  type InventarioRecursos,
  type NoRecurso,
  type RecursoId,
} from './recursos';
import {
  BOSQUE_H,
  BOSQUE_W,
  LOTES_GEO,
  POSTES_BOSQUE,
  PRECO_COMPRA_LOTE,
  buscarLotesServidor,
  comprarLoteServidor,
  ehLoteDoJogador,
  encontrarLotePerto,
  expandirLoteServidor,
  lerMeuDonoSalvo,
  obterAreaConstruivel,
  precoProximaExpansao,
  salvarConstrucoesServidor,
  salvarMeuDono,
  tamanhoParaLado,
  type LoteServidor,
} from './lotes';
import {
  LOTE_CANVAS_PAD_TOP,
  MAX_PECAS_LOTE,
  PECAS_MAPA,
  desenharGradeConstrucao,
  desenharLoteAVendaChao,
  desenharPlacaLote,
  normalizarConstrucoes,
  obterCanvasLoteCached,
  preencherSolidoConstrucoes,
  type PecaConstruida,
} from './construcao';
import {
  PainelConstrucao,
  type FerramentaConstrucao,
  type StatusSalvoLote,
} from './PainelConstrucao';
import { casaAtual, etapasCasa, indiceCasa, lerCasa, montarInteriorCasa, portaCasa, progressoCasa, tamanhoCasa, type CasaEstado } from './casa';
const tamCasaDe = (lote: { tamanho: number; construcoes?: unknown } | null | undefined) => (lote ? tamanhoCasa(casaAtual(lerCasa(lote as never)).etapa, lote.tamanho) : 1);
import {
  ITENS_LOJA_VISUAL,
  NOMES_CABELO_BASICOS,
  NOMES_OLHOS_BASICOS,
  PELES_BASICAS,
  aplicarCosmeticoNoVisual,
  normalizarCosmeticos,
  type ItemCosmetico,
} from './cosmeticos';
import { ModalLojaVisual } from './ModalLojaVisual';
import { Icone } from './Icone';
import { desenharIcone, semEmoji } from './icones';
import {
  ChatAccordLand,
  DURACAO_BALAO_MS,
  MAX_HIST_CHAT,
  desenharBalaoChat,
  limparTextoChat,
  type MensagemChat,
} from './ChatAccordLand';

// ACCORD LAND (MVP) — vila 2D vista de cima. Só na horizontal.
// Modo "Leve" para celular fraco (resolução baixa, poucos efeitos) e "Bonito" para celular bom
// (dobro de resolução, nuvens, borboletas, mais partículas).

type VisualComArmadura = Visual & { armadura?: EquipArmaduras };

type Salvo = {
  nome: string;
  visual: VisualComArmadura;
  nivel: number;
  xp: number;
  coins: number;
  clavesDouradas?: number;
  atributos?: Atributos;
  pontosLivres?: number;
  classe?: ClasseId;
  armaEquipada?: string;
  armasDesbloqueadas?: string[];
  skillsDesbloqueadas?: string[];
  skillsEquipadas?: [string, string];
  itensRaid?: InventarioRaid;
  recursos?: InventarioRecursos;
  armadurasDesbloqueadas?: string[];
  armadurasEquipadas?: EquipArmaduras;
  estrelasBoss?: EstrelasBoss;
  fragmentosArmadura?: number;
  fragmentosArmaduraEspeciais?: number;
  melhorRunBoss?: number;
  cosmeticos?: string[];
  montarias?: MontariaId[];
  montariaAtiva?: MontariaId | null;
};

type Tiro = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  dano: number;
  crit: boolean;
  cor: string;
  atravessa?: boolean;
  empurrao?: number;
  acertados?: Set<object | string>;
  estilo: 'nota' | 'raio' | 'bolinha' | 'tecla' | 'flecha' | 'energia';
  explodeRaio?: number;
};

type ZonaDano = {
  x: number;
  y: number;
  raio: number;
  vida: number;
  vidaMax: number;
  tick: number;
  intervalo: number;
  multDano: number;
  cor: string;
  tipo: 'distorcao' | 'vibrato' | 'armadilha_acorde' | 'eco_arcano' | 'solo_trovao';
  segueJogador?: boolean;
};

type BauTesouro = { x: number; y: number; respawn: number; fase: number };

type Rajada = {
  tipo: 'rufo' | 'dedilhado';
  restantes: number;
  timer: number;
  intervalo: number;
  dirX: number;
  dirY: number;
};

type RastroDash = { x: number; y: number; vida: number; vidaMax: number };
type Texto = { x: number; y: number; txt: string; cor: string; vida: number; tam?: number; crit?: boolean; dano?: boolean };
type Particula = { x: number; y: number; vx: number; vy: number; vida: number; cor: string; tam: number };
type NotaColetavel = { x: number; y: number; respawn: number; fase: number };
type Qualidade = 'leve' | 'bonito';
type Pos = { cena: string; x: number; y: number };

type HudEstado = {
  nivel: number;
  xp: number;
  coins: number;
  clavesDouradas: number;
  hp: number;
  hpMax: number;
  cd1: number;
  cd2: number;
  cdDash: number;
  cena: string;
  horaTxt: string;
  ehNoite: boolean;
  zonaSegura: boolean;
  atributos: Atributos;
  pontosLivres: number;
  buffVel: number;
  silenciado: number;
  lentoJogador: number;
  classe?: ClasseId;
  armaEquipada?: string;
  armasDesbloqueadas: string[];
  skillsDesbloqueadas: string[];
  skillsEquipadas?: [string, string];
  itensRaid: InventarioRaid;
  recursos: InventarioRecursos;
  estrelasBoss: EstrelasBoss;
  fragmentosArmadura: number;
  cosmeticos: string[];
  regiaoNome: string;
  regiaoIcone: string;
  regiaoCor: string;
};

const CHAVE = 'accordland_v1';
const CHAVE_POS = 'accordland_pos';
const CHAVE_QUAL = 'accordland_qualidade';
const VISTA = 220;
const RAIO_ZONA_SEGURA = 120;

const PELES = PELES_BASICAS;
const CORES_CABELO = ['#2b2118', '#6b3e1e', '#e0b13a', '#c0392b', '#7d3cff', '#1e88e5', '#f5f5f5'];
const CORES_ROUPA = ['#ff6b00', '#1e88e5', '#2ecc71', '#e91e63', '#ffcc22', '#3b2a22', '#f2f2f2', '#8e44ad'];
const MONSTROS = [
  { cor: '#a259ff', claro: '#cfa8ff', escuro: '#6a2fc0' },
  { cor: '#ff5a5f', claro: '#ffa3a6', escuro: '#b8282d' },
  { cor: '#21c2a5', claro: '#8ef0dd', escuro: '#0e8170' },
];
const CONJUNTO_POR_BOSS = new Map<string, string[]>();
for (const armadura of ARMADURAS) if (armadura.bossId) {
  const conjuntos = CONJUNTO_POR_BOSS.get(armadura.bossId) || [];
  if (!conjuntos.includes(armadura.conjunto)) conjuntos.push(armadura.conjunto);
  CONJUNTO_POR_BOSS.set(armadura.bossId, conjuntos);
}
const PRACA = { x: 44.5 * T, y: 34 * T };
const POS_INICIO_TUTORIAL = { x: 44.5 * T, y: 43 * T };
const JANELAS_VILA = PREDIOS.flatMap(janelasDe);

const lerJSON = <X,>(k: string): X | null => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const visualPadrao = (): Visual => ({ pele: PELES[1], cabelo: 0, corCabelo: CORES_CABELO[0], camisa: CORES_ROUPA[0], calca: CORES_ROUPA[5], olhos: 0 });
const qualidadeInicial = (): Qualidade => {
  const salvo = localStorage.getItem(CHAVE_QUAL);
  if (salvo === 'leve' || salvo === 'bonito') return salvo;
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.hardwareConcurrency || 2) >= 6 && (nav.deviceMemory || 4) >= 4 ? 'bonito' : 'leve';
};
const normalizarTecla = (k: string) => (k.length === 1 ? k.toLowerCase() : k);
// Cidade inteira (vila), salas e Bosque das Cordas são ZONA SEGURA (sem PVP). Lands de combate têm PVP ligado!
const estaNaZonaSegura = (cenaId: string) => !ehLand(cenaId) || Boolean(LANDS[cenaId].zonaSegura) || cenaId === 'land_gold';

// Alcance real aproximado das skills, incluindo o raio dos golpes em área.
const ALCANCE_MIRA_SKILL: Record<string, number> = {
  arpejo: 155, batida_forte: 58, solo_rasgado: 198, distorcao: 46,
  slap: 46, grave_profundo: 76, escala_ascendente: 150, acorde_maior: 56,
  agudo: 118, vibrato: 62, rufo: 42, prato: 62, dedilhado: 164,
  luau: 0, nota: 189, corte_staccato: 52, laminas_oitava: 58,
  escudo_fermata: 56, golpe_fortissimo: 62, tempestade_clave: 146,
  flecha_harmonica: 216, chuva_notas: 173, armadilha_acorde: 78,
  disparo_crescendo: 145, orbe_melodia: 164, canto_curativo: 0,
  eco_arcano: 76, falsete_astral: 66, coro_celestial: 144,
  impacto_bumbo: 56, batida_sismica: 64, ritmo_ferro: 0,
  solo_trovao: 58, terremoto_compasso: 78,
};
const estaNaPracaSegura = (x: number, y: number) => Math.hypot(x - PRACA.x, y - PRACA.y) < RAIO_ZONA_SEGURA;

function normalizarSalvo(raw: Salvo | null, instrumento?: string, kit?: KitInstrumento): Salvo | null {
  if (!raw) return null;
  const nivel = Math.max(1, Math.floor(raw.nivel || 1));
  const { atributos, pontosLivres } = normalizarAtributos(nivel, raw.atributos, raw.pontosLivres);
  const kitUso = kit || obterKitInstrumento(instrumento);
  const prog = normalizarProgressoCombate(raw, instrumento, kitUso);
  return {
    ...raw,
    nivel,
    xp: Math.max(0, raw.xp || 0),
    coins: Math.max(0, raw.coins || 0),
    clavesDouradas: Math.max(0, Math.floor(Number(raw.clavesDouradas) || 0)),
    atributos,
    pontosLivres,
    classe: prog.classe,
    armaEquipada: prog.armaEquipada,
    armasDesbloqueadas: prog.armasDesbloqueadas,
    skillsDesbloqueadas: prog.skillsDesbloqueadas,
    skillsEquipadas: prog.skillsEquipadas,
    itensRaid: prog.itensRaid,
    recursos: normalizarRecursos(raw.recursos),
    armadurasDesbloqueadas: Array.isArray(raw.armadurasDesbloqueadas)
      ? [...raw.armadurasDesbloqueadas]
      : [],
    armadurasEquipadas:
      raw.armadurasEquipadas && typeof raw.armadurasEquipadas === 'object'
        ? { ...raw.armadurasEquipadas }
        : raw.visual?.armadura
          ? { ...raw.visual.armadura }
          : {},
    estrelasBoss: normalizarEstrelasBoss(raw.estrelasBoss),
    fragmentosArmadura: Math.max(0, Math.floor(Number(raw.fragmentosArmadura) || 0)),
    fragmentosArmaduraEspeciais: Math.max(0, Math.floor(Number(raw.fragmentosArmaduraEspeciais) || 0)),
    melhorRunBoss: Math.max(1, Math.floor(Number(raw.melhorRunBoss) || 1)),
    cosmeticos: normalizarCosmeticos(raw.cosmeticos),
  };
}

const cacheVinheta = new Map<string, HTMLCanvasElement>();
function montarVinheta(w: number, h: number) {
  const chave = `${w}x${h}`;
  const pronta = cacheVinheta.get(chave);
  if (pronta) return pronta;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,30,.35)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (cacheVinheta.size > 6) cacheVinheta.clear();
  cacheVinheta.set(chave, cv);
  return cv;
}

export default function AccordLand({ nomeJogador: nomeEscola, instrumento, onSair, onAbrir }: {
  nomeJogador?: string;
  instrumento?: string;
  onSair: () => void;
  onAbrir?: (acao: string) => void;
}) {
  // Apelido do jogo (Pergaminho do Novo Nome): se existir, substitui o nome da escola em todo o jogo
  const [apelido, setApelido] = useState<string | null>(() => lerApelidoLocal());
  const [abrirNovoNome, setAbrirNovoNome] = useState(false);
  const [apelidoConferido, setApelidoConferido] = useState(false);
  const nomeJogador = apelido || nomeEscola;
  useEffect(() => {
    let ativo = true;
    void buscarApelidoServidor().then(r => {
      if (!ativo || !r) return;
      setApelidoConferido(true);
      if (r.apelido) { try { localStorage.setItem(CHAVE_APELIDO, r.apelido); } catch { /* */ } setApelido(r.apelido); }
    });
    return () => { ativo = false; };
  }, []);
  const kit = obterKitInstrumento(instrumento);
  const kitRef = useRef<KitInstrumento>(kit);
  kitRef.current = kit;

  const [salvo, setSalvo] = useState<Salvo | null>(() => { migrarCurvaXp(); migrarArmadurasSalvas(); return normalizarSalvo(lerJSON<Salvo>(CHAVE), instrumento, kit); });
  const [criando, setCriando] = useState<boolean>(() => !lerJSON<Salvo>(CHAVE));
  // Save na nuvem: puxa a conta ao abrir (outro aparelho) e envia as mudanças a cada 20 s / ao sair
  const [nuvemOk, setNuvemOk] = useState<boolean>(() => { try { return !localStorage.getItem('acorde_token'); } catch { return true; } });
  useEffect(() => {
    let vivo = true;
    const limite = window.setTimeout(() => { if (vivo) setNuvemOk(true); }, 7000);
    void puxarSaveNuvem().then(mudou => {
      if (!vivo) return;
      if (mudou) {
        const sv = normalizarSalvo(lerJSON<Salvo>(CHAVE), instrumento, kit);
        if (sv) { setSalvo(sv); setCriando(false); }
      }
      setNuvemOk(true);
    });
    const intervalo = window.setInterval(() => { void enviarSaveNuvem(); }, 20000);
    const aoEsconder = () => { if (document.visibilityState === 'hidden') void enviarSaveNuvem(); };
    document.addEventListener('visibilitychange', aoEsconder);
    return () => { vivo = false; window.clearTimeout(limite); window.clearInterval(intervalo); document.removeEventListener('visibilitychange', aoEsconder); void enviarSaveNuvem(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [visual, setVisual] = useState<VisualComArmadura>(() => lerJSON<Salvo>(CHAVE)?.visual || visualPadrao());
  const [visualEquip, setVisualEquip] = useState<VisualComArmadura>(() => lerJSON<Salvo>(CHAVE)?.visual || visualPadrao());
  const [armadurasEquipadasHud, setArmadurasEquipadasHud] = useState<EquipArmaduras>(() => {
    const s = lerJSON<Salvo>(CHAVE);
    return s?.armadurasEquipadas || s?.visual?.armadura || {};
  });
  const [qualidade, setQualidade] = useState<Qualidade>(qualidadeInicial);
  const [online, setOnline] = useState(1);
  const miniEstadoRef = useRef<() => EstadoMiniMapa | null>(() => null);
  const portaisMiniCache = useRef<{ cenaId: string; portais: { x: number; y: number; destino: string }[] } | null>(null);
  const obterMiniEstado = useRef(() => miniEstadoRef.current()).current;
  const [hud, setHud] = useState<HudEstado>(() => {
    const s = normalizarSalvo(lerJSON<Salvo>(CHAVE), instrumento, kit);
    const nivel = s?.nivel || 1;
    const atributos = s?.atributos || { ...ATRIBUTOS_BASE };
    const armaInit = obterArma(s?.armaEquipada, s?.classe);
    const st = calcularStatus(nivel, atributos);
    const hpMax = st.hpMax + (armaInit?.bonus.vidaMax || 0);
    return {
      nivel,
      xp: s?.xp || 0,
      coins: s?.coins || 0,
      clavesDouradas: s?.clavesDouradas || 0,
      hp: hpMax,
      hpMax,
      cd1: 0,
      cd2: 0,
      cdDash: 0,
      cena: 'vila',
      horaTxt: '08:00',
      ehNoite: false,
      zonaSegura: true,
      atributos,
      pontosLivres: s?.pontosLivres ?? 0,
      buffVel: 0,
      silenciado: 0,
      lentoJogador: 0,
      classe: s?.classe,
      armaEquipada: s?.armaEquipada,
      armasDesbloqueadas: s?.armasDesbloqueadas || [],
      skillsDesbloqueadas: s?.skillsDesbloqueadas || [],
      skillsEquipadas: s?.skillsEquipadas,
      itensRaid: s?.itensRaid || { ...INVENTARIO_RAID_VAZIO },
      recursos: s?.recursos || { ...RECURSOS_VAZIO },
      estrelasBoss: normalizarEstrelasBoss(s?.estrelasBoss),
      fragmentosArmadura: Math.max(0, Math.floor(Number(s?.fragmentosArmadura) || 0)),
      cosmeticos: normalizarCosmeticos(s?.cosmeticos),
      regiaoNome: 'Vila Central',
      regiaoIcone: 'casa',
      regiaoCor: '#fde047',
    };
  });
  const [porta, setPorta] = useState<Predio | null>(null);
  const [recursoPerto, setRecursoPerto] = useState<{ icone: string; nome: string } | null>(null);
  const [portalPerto, setPortalPerto] = useState<PortalPertoHud | null>(null);
  const [lotePerto, setLotePerto] = useState<LotePertoHud | null>(null);
  const [modoConstruir, setModoConstruir] = useState(false);
  const [ferramentaConstrucao, setFerramentaConstrucao] = useState<FerramentaConstrucao>('parede_madeira');
  const [infoConstruir, setInfoConstruir] = useState<{ loteIdx: number; tamanho: number; casa: CasaEstado; totalPecas: number } | null>(null);
  const [statusSalvoLote, setStatusSalvoLote] = useState<StatusSalvoLote>('salvo');
  const [ocupadoLote, setOcupadoLote] = useState(false);
  const [npc, setNpc] = useState<Npc | null>(null);
  const [telaoPerto, setTelaoPerto] = useState<TelaoDef | null>(null);
  const [rankings, setRankings] = useState<RankingsAccordLand>(RANKINGS_VAZIO);
  const minhaAuraRef = useRef<number>(0);
  const meuTituloRef = useRef<string>('');
  const [carregandoRanking, setCarregandoRanking] = useState(true);
  const [abrirRanking, setAbrirRanking] = useState(false);
  const [abrirArena, setAbrirArena] = useState(false);
  const [arenaAtiva, setArenaAtiva] = useState(false);
  const arenaAtivaRef = useRef(false);
  arenaAtivaRef.current = arenaAtiva;
  const [hudArena, setHudArena] = useState<EstadoHudColiseu | null>(null);
  const [abrirEventos, setAbrirEventos] = useState(false);
  const [goldHud, setGoldHud] = useState<{ seg: number; moedas: number } | null>(null);
  const [resumoGold, setResumoGold] = useState<ResumoGold | null>(null);
  const goldHudRef = useRef<(v: { seg: number; moedas: number }) => void>(() => {});
  const finalizarGoldRef = useRef<(r: { seg: number; moedas: number; abates: number }) => void>(() => {});
  goldHudRef.current = v => setGoldHud(v);
  finalizarGoldRef.current = r => {
    setGoldHud(null);
    setResumoGold(registrarFimGold(r));
    setAbrirEventos(true);
  };
  const [montarias, setMontarias] = useState<MontariaId[]>(() => (lerJSON<Salvo>(CHAVE)?.montarias || []).filter(ehMontariaId));
  const [montariaAtiva, setMontariaAtiva] = useState<MontariaId | null>(() => {
    const s = lerJSON<Salvo>(CHAVE);
    return ehMontariaId(s?.montariaAtiva) && s?.montarias?.includes(s.montariaAtiva) ? s.montariaAtiva : null;
  });
  const montariaAtivaRef = useRef<MontariaId | null>(montariaAtiva);
  montariaAtivaRef.current = montariaAtiva;
  useEffect(() => {
    const atualizar = () => {
      const s = lerJSON<Salvo>(CHAVE);
      setMontarias((s?.montarias || []).filter(ehMontariaId));
    };
    window.addEventListener('accordland_montaria', atualizar);
    return () => window.removeEventListener('accordland_montaria', atualizar);
  }, []);
  const [abaRanking, setAbaRanking] = useState<AbaRanking | 'arena'>('xp');
  const [abaSalaMagias, setAbaSalaMagias] = useState<AbaSalaMagias | null>(null);
  const [abrirArmaria, setAbrirArmaria] = useState(false);
  const [abrirMoveis, setAbrirMoveis] = useState<null | 'loja' | 'decorar'>(null);
  const [naMinhaCasa, setNaMinhaCasa] = useState(false);
  const [meusMoveisCasa, setMeusMoveisCasa] = useState<MovelColocado[]>([]);
  const [abrirLojaVisual, setAbrirLojaVisual] = useState(false);
  const [abrirChat, setAbrirChat] = useState(false);
  const [mensagensChat, setMensagensChat] = useState<MensagemChat[]>([]);
  const [dirPreviewCriando, setDirPreviewCriando] = useState(0);
  const [abrirGrupo, setAbrirGrupo] = useState(false);
  const [meuIdHud, setMeuIdHud] = useState('');
  const [membrosGrupo, setMembrosGrupo] = useState<string[]>([]);
  const [jogadoresOnline, setJogadoresOnline] = useState<JogadorOnlineItem[]>([]);
  const [conviteGrupo, setConviteGrupo] = useState<ConviteGrupo | null>(null);
  const [convidadosRecentes, setConvidadosRecentes] = useState<string[]>([]);
  const [bossHud, setBossHud] = useState<BossHudEstado | null>(null);
  const [agenda, setAgenda] = useState(obterAgendaMusical);

  useEffect(() => {
    const timer = window.setInterval(() => setAgenda(obterAgendaMusical()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const [aviso, setAviso] = useState('');
  const [toastMissao, setToastMissao] = useState('');
  const [missoes, setMissoes] = useState<EstadoMissoes>(carregarMissoes);
  const [historia, setHistoria] = useState<EstadoHistoria>(carregarHistoria);
  const [npcHistoriaAberto, setNpcHistoriaAberto] = useState<NpcHistoriaDef | null>(null);
  const [dicaTela, setDicaTela] = useState<DicaMusical>(() => sortearDicaMusical());
  const [transicaoDica, setTransicaoDica] = useState<{ titulo: string; cor: string; dica: DicaMusical } | null>(null);
  const [abrirMissoes, setAbrirMissoes] = useState(false);
  const [abrirAtributos, setAbrirAtributos] = useState(false);
  const [abrirMenu, setAbrirMenu] = useState(false);
  const guias = useTutoriais();
  const [bannerRegiao, setBannerRegiao] = useState<BannerRegiao | null>(null);
  const [perguntaQuiz, setPerguntaQuiz] = useState<PerguntaQuiz | null>(null);
  const [retrato, setRetrato] = useState(() => window.innerHeight > window.innerWidth);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const botoes = useRef({ atacar: false, skill1: false, skill2: false, dash: false });
  const joy = useRef({ id: -1, ox: 0, oy: 0, dx: 0, dy: 0 });
  const [joyVis, setJoyVis] = useState<{ ox: number; oy: number; dx: number; dy: number } | null>(null);
  const teclas = useRef<Record<string, boolean>>({});
  const comandos = useRef<{
    entrar: (p: Predio) => void;
    entrarColiseu: () => void;
    voltarColiseu: () => void;
    usarPortal: () => void;
    salvarPos: () => void;
    ganhar: (xp: number, coins: number) => void;
    recompensaHistoria: (missao: MissaoHistoria) => void;
    aplicarAtributos: (a: Atributos, livres: number) => void;
    definirClasse: (cl: ClasseId) => void;
    desbloquearSkill: (sk: SkillCatalogo) => void;
    equiparSkill: (skillId: string, slot: 0 | 1) => void;
    desbloquearArma: (arma: ArmaDef) => void;
    equiparArma: (armaId: string) => void;
    convidarGrupo: (alvoId: string) => void;
    colocarMovel?: (id: string) => void;
    removerMovel?: (indice: number) => void;
    aceitarConvite: () => void;
    recusarConvite: () => void;
    sairGrupo: () => void;
    comprarLote: (idx: number) => void;
    expandirLote: () => void;
    iniciarEtapaCasa: () => void;
    acelerarCasa: () => void;
    corCasa: (cor: string) => void;
    entrarCasa: (idx: number) => void;
    comprarClave: () => void;
    entrarGoldLand: () => void;
    ganharClaves: (qtd: number) => void;
    entrarModoConstruir: () => void;
    sairModoConstruir: () => void;
    toqueCanvas: (clientX: number, clientY: number) => void;
    comprarCosmetico: (item: ItemCosmetico) => void;
    equiparCosmetico: (item: ItemCosmetico) => void;
    enviarChat: (texto: string, soGrupo: boolean) => boolean;
  } | null>(null);
  useEffect(() => {
    if (retrato && arenaAtiva) {
      comandos.current?.voltarColiseu();
      arenaAtivaRef.current = false;
      setArenaAtiva(false);
      setAbrirArena(false);
      setHudArena(null);
    }
  }, [retrato, arenaAtiva]);
  const modoConstruirRef = useRef(false);
  modoConstruirRef.current = modoConstruir;
  const ferramentaRef = useRef<FerramentaConstrucao>('parede_madeira');
  ferramentaRef.current = ferramentaConstrucao;
  const meuDonoRankingRef = useRef<string | null>(lerMeuDonoSalvo());
  const nomeJogadorRef = useRef(nomeJogador);
  nomeJogadorRef.current = nomeJogador;
  const missoesRef = useRef<EstadoMissoes>(missoes);
  missoesRef.current = missoes;
  const historiaRef = useRef<EstadoHistoria>(historia);
  historiaRef.current = historia;
  const precisaEscolherClasse = !criando && salvo !== null && !hud.classe;
  useEffect(() => {
    if (criando || retrato || !nuvemOk || guias.ativo || guias.menuAberto) return;
    if (precisaEscolherClasse) { guias.iniciar('classe'); return; }
    if (abrirMenu || abrirMissoes || abrirAtributos || abrirRanking || abrirArena || abrirEventos || abaSalaMagias || abrirArmaria || abrirMoveis || abrirLojaVisual || abrirChat || abrirGrupo || npcHistoriaAberto || perguntaQuiz) return;
    if (hud.classe && !guias.vistos.combate && missoes.tutorial.tut_monstro.prog < 1) { guias.iniciar('combate'); return; }
    if (hud.pontosLivres > 0 && !guias.vistos.atributos) { guias.iniciar('atributos'); return; }
    if (npc?.acao === 'magias' && (guias.vistos.classe_sala_pendente || !guias.vistos.classe)) { guias.iniciar('classe', 1, Boolean(guias.vistos.classe_sala_pendente)); return; }
    if (npc?.acao === 'armaria' && !guias.vistos.armaria) { guias.iniciar('armaria'); return; }
    if (lotePerto && (!lotePerto.temDono || lotePerto.ehMeu) && !guias.vistos.casa) { guias.iniciar('casa', lotePerto.ehMeu ? (lotePerto.portaPronta ? 4 : 1) : 0); return; }
    if (portalPerto && !portalPerto.ehVolta && !guias.vistos.bosses) { guias.iniciar('bosses'); return; }
    if (hud.classe && !guias.vistos.magias && hud.cena.startsWith('land_') && !hud.zonaSegura) { guias.iniciar('magias'); return; }
    if (telaoPerto && !guias.vistos.mundo) guias.iniciar('mundo');
  }, [criando, retrato, nuvemOk, precisaEscolherClasse, abrirMenu, abrirMissoes, abrirAtributos, abrirRanking, abrirArena, abrirEventos, abaSalaMagias, abrirArmaria, abrirMoveis, abrirLojaVisual, abrirChat, abrirGrupo, npcHistoriaAberto, perguntaQuiz, hud.classe, hud.pontosLivres, hud.cena, hud.zonaSegura, npc?.acao, lotePerto, portalPerto, telaoPerto, missoes, guias]);
  useEffect(() => {
    // O primeiro abate já é objetivo do capítulo inicial: o guia lê o mesmo progresso.
    if (guias.ativo?.id === 'combate' && guias.ativo.passo === 2 && missoes.tutorial.tut_monstro.prog >= 1) {
      emitirAcaoTutorial('matar_monstro');
    }
  }, [guias.ativo, missoes.tutorial.tut_monstro.prog]);
  const modalAbertoRef = useRef(false);
  modalAbertoRef.current = abrirMenu || abrirMissoes || perguntaQuiz !== null || npcHistoriaAberto !== null || abrirAtributos || abrirRanking || abrirArena || abrirEventos || abaSalaMagias !== null || abrirArmaria || abrirMoveis !== null || abrirLojaVisual || abrirChat || abrirGrupo || precisaEscolherClasse;
  if (guias.menuAberto) modalAbertoRef.current = true;
  const telaoCanvasesRef = useRef<Partial<Record<AbaRanking, HTMLCanvasElement>>>({});
  const ativoMontadoRef = useRef(true);
  const armaEquipadaAtual = obterArma(hud.armaEquipada, hud.classe);
  const poderAtual = calcularPoder({
    nivel: hud.nivel,
    atributos: hud.atributos,
    arma: armaEquipadaAtual,
    armadurasEquipadas: armadurasEquipadasHud,
  });
  const poderNivelRef = useRef<{ poder: number; nivel: number }>({
    poder: poderAtual,
    nivel: hud.nivel,
  });
  poderNivelRef.current = { poder: poderAtual, nivel: hud.nivel };
  const ultimoSyncRef = useRef<{ poder: number; nivel: number }>({ poder: -1, nivel: -1 });
  const quizRecentes = useRef<number[]>([]);
  const avisoTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);
  const bannerRegiaoTimer = useRef<number | null>(null);
  const transicaoTimer = useRef<number | null>(null);

  const mostrarTransicaoComDica = (titulo: string, cor = '#ffcc22') => {
    setTransicaoDica({ titulo, cor, dica: sortearDicaMusical() });
    if (transicaoTimer.current) window.clearTimeout(transicaoTimer.current);
    transicaoTimer.current = window.setTimeout(() => setTransicaoDica(null), 1350);
  };
  const mostrarTransicaoRef = useRef(mostrarTransicaoComDica);
  mostrarTransicaoRef.current = mostrarTransicaoComDica;

  const mostrarAviso = (t0: string) => {
    const t = semEmoji(t0);
    // recompensas e avisos de boss vão para o feed do canto, não para o meio da tela
    if (/encontrou|despertou|derrot|estrela|\+\d|n[ií]vel \d|parab[eé]ns|obtid|fragment|ba[uú]/i.test(t)) { publicarFeed(t, '#fde047'); return; }
    setAviso(t);
    if (avisoTimer.current) window.clearTimeout(avisoTimer.current);
    avisoTimer.current = window.setTimeout(() => setAviso(''), 2600);
  };
  const mostrarAvisoRef = useRef(mostrarAviso);
  mostrarAvisoRef.current = mostrarAviso;

  const mostrarBannerRegiao = (reg: { nome: string; icone: string; cor: string }) => {
    const dica = sortearDicaMusical();
    setBannerRegiao({ chave: Date.now(), ...reg, dica: `${dica.titulo}: ${dica.texto}` });
    if (bannerRegiaoTimer.current) window.clearTimeout(bannerRegiaoTimer.current);
    bannerRegiaoTimer.current = window.setTimeout(() => setBannerRegiao(null), 2200);
  };
  const mostrarBannerRegiaoRef = useRef(mostrarBannerRegiao);
  mostrarBannerRegiaoRef.current = mostrarBannerRegiao;

  const mostrarToastMissao = (nomes: string[]) => {
    if (nomes.length === 0) return;
    setToastMissao(nomes.length === 1 ? `Missão concluída: ${nomes[0]}!` : `${nomes.length} missões concluídas!`);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMissao(''), 3400);
  };
  const aplicarEventoMissao = (ev: EventoMissao) => {
    const res = registrarEventoMissao(missoesRef.current, ev);
    if (res.mudou) {
      missoesRef.current = res.estado;
      setMissoes(res.estado);
    }
    if (res.concluidas.length > 0) mostrarToastMissao(res.concluidas);
  };
  const dispararMissaoRef = useRef(aplicarEventoMissao);
  dispararMissaoRef.current = aplicarEventoMissao;

  const atualizarRanking = async () => {
    if (!ativoMontadoRef.current) return;
    setCarregandoRanking(true);
    const dados = await buscarRankings();
    if (!ativoMontadoRef.current) return;
    if (dados) setRankings(dados);
    setCarregandoRanking(false);
  };

  useEffect(() => {
    for (const telao of TELOES) {
      let cv = telaoCanvasesRef.current[telao.id];
      if (!cv) {
        cv = criarCanvasTelao();
        telaoCanvasesRef.current[telao.id] = cv;
      }
      atualizarCanvasTelao(cv, telao, rankings[telao.id], carregandoRanking);
    }
  }, [rankings, carregandoRanking]);

  useEffect(() => {
    minhaAuraRef.current = calcularPosicaoTop5(rankings.xp, nomeJogador, salvo?.nome);
    {
      // títulos: 1º lugar em cada ranking do jogo; 1º nos quatro = Maestro Supremo
      const primeiro = (lista: unknown) => calcularPosicaoTop5(lista as typeof rankings.xp, nomeJogador, salvo?.nome) === 1;
      const t: string[] = [];
      if (primeiro(rankings.xp)) t.push('Lenda do XP');
      if (primeiro(rankings.poder)) t.push('Titã do Poder');
      if (primeiro(rankings.kills)) t.push('Caçador Supremo');
      if (primeiro(rankings.pvp)) t.push('Rei do PVP');
      meuTituloRef.current = t.length === 4 ? 'Maestro Supremo' : (t[0] || '');
    }
    const idxXp = encontrarIndiceJogador(rankings.xp, nomeJogador, salvo?.nome);
    const idRank =
      idxXp >= 0
        ? String(rankings.xp[idxXp].id)
        : (() => {
            const idxPod = encontrarIndiceJogador(rankings.poder, nomeJogador, salvo?.nome);
            return idxPod >= 0 ? String(rankings.poder[idxPod].id) : null;
          })();
    if (idRank && (idRank.startsWith('a') || idRank.startsWith('p'))) {
      meuDonoRankingRef.current = idRank;
      salvarMeuDono(idRank);
    }
  }, [rankings.xp, rankings.poder, nomeJogador, salvo?.nome]);

  useEffect(() => {
    const recarregarEquip = () => {
      const fresh = lerJSON<Salvo>(CHAVE);
      if (!fresh) return;
      if (fresh.visual && typeof fresh.visual.pele === 'string') {
        setVisualEquip({ ...fresh.visual });
        setVisual(prev => ({ ...prev, ...fresh.visual }));
      }
      const eq = fresh.armadurasEquipadas || fresh.visual?.armadura || {};
      setArmadurasEquipadasHud({ ...eq });
      const novosFrag = Math.max(0, Math.floor(Number(fresh.fragmentosArmadura) || 0));
      setHud(prev => {
        const novasMoedas =
          typeof fresh.coins === 'number' && Number.isFinite(fresh.coins)
            ? Math.max(0, Math.floor(fresh.coins))
            : prev.coins;
        if (prev.coins === novasMoedas && prev.fragmentosArmadura === novosFrag) return prev;
        return { ...prev, coins: novasMoedas, fragmentosArmadura: novosFrag };
      });
    };
    window.addEventListener('accordland_equip', recarregarEquip);
    return () => window.removeEventListener('accordland_equip', recarregarEquip);
  }, []);

  useEffect(() => {
    ativoMontadoRef.current = true;
    const carregar = async () => {
      if (!ativoMontadoRef.current) return;
      setCarregandoRanking(true);
      const dados = await buscarRankings();
      if (!ativoMontadoRef.current) return;
      if (dados) setRankings(dados);
      setCarregandoRanking(false);
    };

    const tentarEnviar = async (keepalive = false): Promise<boolean> => {
      const { poder, nivel } = poderNivelRef.current;
      const mudouEstado =
        poder !== ultimoSyncRef.current.poder || nivel !== ultimoSyncRef.current.nivel;
      if (!poder) return false; // ainda calculando o poder
      void mudouEstado;
      const enviou = await enviarProgresso({
        poder,
        nivel,
        keepalive,
        forcar: true, // sempre manda os totais (XP, abates, vitórias, poder)
      });
      if (enviou) {
        ultimoSyncRef.current = { poder, nivel };
      }
      return enviou;
    };

    void carregar();
    const primeiroEnvio = window.setTimeout(() => {
      void tentarEnviar(false).then(() => { if (ativoMontadoRef.current) void carregar(); });
    }, 3000);

    const timerRanking = window.setInterval(() => {
      void carregar();
    }, 20_000);

    const timerProgresso = window.setInterval(() => {
      void tentarEnviar(false).then(enviou => {
        if (enviou && ativoMontadoRef.current) void carregar();
      });
    }, 15_000);

    const aoSairPagina = () => {
      const { poder, nivel } = poderNivelRef.current;
      const mudou =
        poder !== ultimoSyncRef.current.poder || nivel !== ultimoSyncRef.current.nivel;
      if (temProgressoPendente() || mudou) {
        void enviarProgresso({ poder, nivel, keepalive: true, forcar: mudou });
      }
    };
    window.addEventListener('pagehide', aoSairPagina);

    return () => {
      ativoMontadoRef.current = false;
      window.clearTimeout(primeiroEnvio);
      window.clearInterval(timerRanking);
      window.clearInterval(timerProgresso);
      window.removeEventListener('pagehide', aoSairPagina);
      const { poder, nivel } = poderNivelRef.current;
      const mudou =
        poder !== ultimoSyncRef.current.poder || nivel !== ultimoSyncRef.current.nivel;
      if (temProgressoPendente() || mudou) {
        void enviarProgresso({ poder, nivel, keepalive: true, forcar: mudou });
      }
    };
  }, []);

  useEffect(() => {
    const sincronizar = () => {
      const posAtual = lerJSON<Pos>(CHAVE_POS);
      const res = sincronizarHistorico(missoesRef.current, posAtual?.cena === 'ritmo');
      if (res.mudou) {
        missoesRef.current = res.estado;
        setMissoes(res.estado);
      }
      if (res.concluidas.length > 0) mostrarToastMissao(res.concluidas);
    };
    sincronizar();
    const aoVisivel = () => { if (!document.hidden) sincronizar(); };
    window.addEventListener('focus', sincronizar);
    window.addEventListener('storage', sincronizar);
    document.addEventListener('visibilitychange', aoVisivel);
    return () => {
      window.removeEventListener('focus', sincronizar);
      window.removeEventListener('storage', sincronizar);
      document.removeEventListener('visibilitychange', aoVisivel);
      if (avisoTimer.current) window.clearTimeout(avisoTimer.current);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (bannerRegiaoTimer.current) window.clearTimeout(bannerRegiaoTimer.current);
      if (transicaoTimer.current) window.clearTimeout(transicaoTimer.current);
    };
  }, []);

  useEffect(() => {
    const travar = async () => {
      try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.(); } catch { /* sem suporte */ }
      try { await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape'); } catch { /* sem suporte */ }
    };
    travar();
    const medir = () => setRetrato(window.innerHeight > window.innerWidth);
    window.addEventListener('resize', medir);
    window.addEventListener('orientationchange', medir);
    return () => {
      window.removeEventListener('resize', medir);
      window.removeEventListener('orientationchange', medir);
      try { screen.orientation?.unlock?.(); } catch { /* */ }
      try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); } catch { /* */ }
    };
  }, []);

  useEffect(() => {
    if (criando || !salvo || retrato) return;
    const bonito = qualidade === 'bonito';
    const E = bonito ? 2 : 1;
    const cv = canvasRef.current!;
    const c = cv.getContext('2d', { alpha: false })!;
    const vila = montarVila();
    let VW = 0, VH = 0, vinheta = montarVinheta(1, 1);
    const ajustar = () => {
      const w = window.innerWidth, h = Math.max(1, window.innerHeight);
      const novoVH = VISTA, novoVW = Math.round(VISTA * Math.max(1, w / h));
      if (novoVW === VW && novoVH === VH && cv.width === novoVW * E && cv.height === novoVH * E) return;
      VH = novoVH; VW = novoVW;
      cv.width = VW * E; cv.height = VH * E;
      c.imageSmoothingEnabled = false;
      vinheta = montarVinheta(VW, VH);
    };
    ajustar();
    window.addEventListener('resize', ajustar);

    // cena atual: vila, sala de um prédio ou uma Land (mapas montados UMA vez em cache)
    const posSalva = lerJSON<Pos>(CHAVE_POS);
    const cena = { id: 'vila', mapa: vila.canvas, solido: vila.solido, w: MW, h: MH };
    let trocaCenaCd = 0;
    const irPara = (id: string, loteCasa?: LoteServidor) => {
      if (id === 'vila') {
        Object.assign(cena, { id: 'vila', mapa: vila.canvas, solido: vila.solido, w: MW, h: MH });
      } else if (id === 'coliseu') {
        Object.assign(cena, { id, mapa: montarColiseu(), solido: COLISEU_SOLIDO, w: 30, h: 17 });
      } else if (ehLand(id)) {
        const l = LANDS[id];
        const m = montarLandCached(id);
        Object.assign(cena, { id, mapa: m.canvas, solido: m.solido, w: l.w, h: l.h });
      } else if (indiceCasa(id) !== null) {
        const casa = lerCasa(loteCasa);
        const m = montarInteriorCasa(tamCasaDe(loteCasa), casa.cor);
        Object.assign(cena, { id, mapa: m.canvas, solido: m.solido, w: m.w, h: m.h });
      } else {
        const s = SALAS[id];
        if (!s) {
          Object.assign(cena, { id: 'vila', mapa: vila.canvas, solido: vila.solido, w: MW, h: MH });
          return;
        }
        const m = montarSala(s);
        Object.assign(cena, { id, mapa: m.canvas, solido: m.solido, w: s.w, h: s.h });
      }
    };

    const salvoAtual = normalizarSalvo(lerJSON<Salvo>(CHAVE) || salvo, instrumento, kitRef.current) || salvo;
    const attrInit = normalizarAtributos(salvoAtual.nivel, salvoAtual.atributos, salvoAtual.pontosLivres);
    const progInit = normalizarProgressoCombate(salvoAtual, instrumento, kitRef.current);
    let visualRuntime: VisualComArmadura = { ...salvoAtual.visual };
    const est = {
      nivel: salvoAtual.nivel,
      xp: salvoAtual.xp,
      coins: salvoAtual.coins,
      clavesDouradas: Math.max(0, Math.floor(Number(salvoAtual.clavesDouradas) || 0)),
      atributos: attrInit.atributos,
      pontosLivres: attrInit.pontosLivres,
      classe: progInit.classe,
      armaEquipada: progInit.armaEquipada,
      armasDesbloqueadas: [...progInit.armasDesbloqueadas],
      skillsDesbloqueadas: [...progInit.skillsDesbloqueadas],
      skillsEquipadas: progInit.skillsEquipadas ? ([...progInit.skillsEquipadas] as [string, string]) : undefined,
      itensRaid: { ...progInit.itensRaid },
      recursos: normalizarRecursos(salvoAtual.recursos),
      armadurasDesbloqueadas: Array.isArray(salvoAtual.armadurasDesbloqueadas)
        ? [...salvoAtual.armadurasDesbloqueadas]
        : [],
      armadurasEquipadas: salvoAtual.armadurasEquipadas
        ? { ...salvoAtual.armadurasEquipadas }
        : salvoAtual.visual?.armadura
          ? { ...salvoAtual.visual.armadura }
          : ({} as EquipArmaduras),
      estrelasBoss: normalizarEstrelasBoss(salvoAtual.estrelasBoss),
      fragmentosArmadura: Math.max(0, Math.floor(Number(salvoAtual.fragmentosArmadura) || 0)),
      cosmeticos: normalizarCosmeticos(salvoAtual.cosmeticos),
    };
    const atualizarPoderRef = () => {
      poderNivelRef.current = {
        poder: calcularPoder({
          nivel: est.nivel,
          atributos: est.atributos,
          arma: obterArma(est.armaEquipada, est.classe),
          armadurasEquipadas: est.armadurasEquipadas,
        }),
        nivel: est.nivel,
      };
    };
    atualizarPoderRef();
    const aplicarDefesa = (danoBruto: number): number => {
      const fator = 1 - Math.min(0.6, defesaTotal(est.armadurasEquipadas) / 200);
      return Math.max(1, Math.round(danoBruto * fator));
    };
    const meuNome = salvo.nome || 'Músico';
    const statusComArma = () => {
      const base = calcularStatus(est.nivel, est.atributos);
      const arma = obterArma(est.armaEquipada, est.classe);
      return {
        ...base,
        arma,
        danoBase: base.danoBase + (arma?.dano || 0),
        hpMax: base.hpMax + (arma?.bonus.vidaMax || 0),
        chanceCrit: Math.min(0.75, base.chanceCrit + (arma?.bonus.critPct || 0) / 100),
        fatorRecarga: Math.max(0.4, base.fatorRecarga * (1 - (arma?.bonus.recargaPct || 0) / 100)),
        bonusEmpurrao: arma?.bonus.empurrao || 0,
      };
    };
    const statusInit = statusComArma();
    const tutorialNoInicio = missoesRef.current.tutorial.tut_praca.prog < 1;
    const p = {
      x: tutorialNoInicio && !posSalva ? POS_INICIO_TUTORIAL.x : PRACA.x,
      y: tutorialNoInicio && !posSalva ? POS_INICIO_TUTORIAL.y : PRACA.y,
      dir: tutorialNoInicio && !posSalva ? 2 : 0,
      passo: 0,
      hp: statusInit.hpMax,
      inv: 0,
      ataque: 0,
      cd1: 0,
      cd2: 0,
      cdDash: 0,
      dashT: 0,
      dashVx: 0,
      dashVy: 0,
      dashRastroCd: 0,
      kbVx: 0,
      kbVy: 0,
      buffVel: 0,
      silenciado: 0,
      lento: 0,
      avisoSilencioCd: 0,
    };
    if (posSalva && (posSalva.cena === 'vila' || SALAS[posSalva.cena] || ehLand(posSalva.cena) || indiceCasa(posSalva.cena) !== null)) {
      irPara(posSalva.cena);
      p.x = posSalva.x;
      p.y = posSalva.y;
      trocaCenaCd = 0.65;
    }

    const solidoConstrucoes = new Uint8Array(BOSQUE_W * BOSQUE_H);
    const livre = (x: number, y: number) => {
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      if (tx < 0 || ty < 0 || tx >= cena.w || ty >= cena.h) return false;
      const idx = ty * cena.w + tx;
      if (cena.solido[idx]) return false;
      if (cena.id === 'land_bosque' && solidoConstrucoes[idx]) return false;
      return true;
    };
    if (posSalva && !livre(p.x, p.y)) {
      if (ehLand(cena.id)) {
        p.x = LANDS[cena.id].spawnEntrada.x;
        p.y = LANDS[cena.id].spawnEntrada.y;
      } else if (cena.id === 'vila') {
        p.x = PRACA.x;
        p.y = PRACA.y;
      }
    }
    const okCena = (x: number, y: number) => {
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      return tx > 0 && ty > 0 && tx < cena.w - 1 && ty < cena.h - 1 && !cena.solido[ty * cena.w + tx];
    };
    const okLand = (id: LandId, x: number, y: number) => {
      const land = LANDS[id];
      const m = montarLandCached(id);
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      return tx > 0 && ty > 0 && tx < land.w - 1 && ty < land.h - 1 && !m.solido[ty * land.w + tx];
    };
    const sortearPosNaLand = (landId: LandId, evitarJogador = true): { x: number; y: number } => {
      const land = LANDS[landId];
      const mapa = montarLandCached(landId);
      const pvX = land.portalVolta.tx * T;
      const pvY = land.portalVolta.ty * T;
      let x = (land.w * 0.5) * T;
      let y = (land.h * 0.5) * T;
      let tent = 0;
      do {
        x = (3 + Math.random() * (land.w - 6)) * T;
        y = (3 + Math.random() * (land.h - 6)) * T;
        tent++;
      } while (
        tent < 90 &&
        (
          mapa.solido[Math.floor(y / T) * land.w + Math.floor(x / T)] ||
          Math.hypot(x - pvX, y - pvY) < 96 ||
          (evitarJogador && cena.id === landId && Math.hypot(x - p.x, y - p.y) < 110) ||
          (land.temBoss && estaNaArenaBossLand(x, y, 26, landId))
        )
      );
      return { x, y };
    };
    const novoMonstroLand = (
      landId: LandId,
      ehNoite = false,
      posFixa?: { x: number; y: number },
      invocadoBoss = false,
      runBoss = 1,
    ): Monstro => {
      const pos = posFixa || sortearPosNaLand(landId, true);
      return criarMonstroLand(landId, pos, ehNoite, invocadoBoss, runBoss);
    };
    const criarCofreMaestro = (pos: { x: number; y: number }): Monstro => {
      const m = criarMonstroLand('land_pantano', pos, false, false, 1, false);
      m.tipo = 'cofre_maestro';
      m.comportamento = 'perseguir';
      m.cofreMaestro = true;
      m.elite = false;
      m.hp = m.max = 750;
      m.danoBase = 12;
      m.xpBase = 2;
      m.coinsBase = 180;
      m.chanceRaid = 0;
      m.velMult = 0.7;
      m.escala = 1.4;
      return m;
    };
    const novaPosNota = (): { x: number; y: number } => {
      let x = PRACA.x, y = PRACA.y + 80, tent = 0;
      do { x = (4 + Math.random() * (MW - 8)) * T; y = (4 + Math.random() * (MH - 8)) * T; tent++; }
      while (tent < 60 && (vila.solido[Math.floor(y / T) * MW + Math.floor(x / T)] || Math.hypot(x - p.x, y - p.y) < 90 || Math.hypot(x - PRACA.x, y - PRACA.y) < 60));
      return { x, y };
    };
    const notasVila: NotaColetavel[] = Array.from({ length: 16 }, (_, i) => {
      if (i === 0) return { x: 33 * T + 8, y: 29.5 * T, respawn: 0, fase: i * 0.7 };
      if (i === 1) return { x: 56 * T + 8, y: 29.5 * T, respawn: 0, fase: i * 0.7 };
      if (i === 2) return { x: 44.5 * T, y: 40 * T, respawn: 0, fase: i * 0.7 };
      const pos = novaPosNota();
      return { x: pos.x, y: pos.y, respawn: 0, fase: i * 0.7 };
    });
    const novaPosBau = (): { x: number; y: number } => {
      let x = 20 * T, y = 20 * T, tent = 0;
      do { x = (4 + Math.random() * (MW - 8)) * T; y = (4 + Math.random() * (MH - 8)) * T; tent++; }
      while (tent < 80 && (vila.solido[Math.floor(y / T) * MW + Math.floor(x / T)] || Math.hypot(x - PRACA.x, y - PRACA.y) < 170));
      return { x, y };
    };
    const bausVila: BauTesouro[] = Array.from({ length: 5 }, (_, i) => {
      const pos = novaPosBau();
      return { x: pos.x, y: pos.y, respawn: 0, fase: i * 1.4 };
    });
    const cicloInit = obterCicloDiaNoite();
    let noiteAtual = cicloInit.ehNoite;
    // Vila principal sem monstros: monstros existem somente nas Lands de combate!
    const monstrosVila: Monstro[] = [];
    const nosVila: NoRecurso[] = gerarNosRecursosVila(vila.solido, MW, MH, PRACA.x, PRACA.y);
    // todas as árvores do cenário da vila também dão madeira
    ARVORES_VILA.forEach((a, i) => {
      if (Math.hypot(a.x - PRACA.x, a.y - PRACA.y) < 60) return;
      if (!vila.solido[Math.floor(a.y / T) * MW + Math.floor(a.x / T)]) return; // árvore coberta por outra coisa
      nosVila.push({ id: 900000 + i, tipo: 'madeira', x: a.x, y: a.y, hp: 3, hpMax: 3, hit: 0, respawn: 0, fase: Math.random() * 6, decorativo: true });
    });
    const bossesPorLand = Object.fromEntries(
      Object.values(LANDS).map(land => [land.id, criarEstadoBoss(0, land.id)]),
    ) as Record<LandId, BossEstado>;
    let bossNormalPicos: BossEstado | null = null;
    let raidAtivaId: string | null = null;
    let ultimaChecagemRaid = 0;
    const atualizarRaid = (agora: number) => {
      if (agora - ultimaChecagemRaid < 1000) return;
      ultimaChecagemRaid = agora;
      const id = obterAgendaMusical().raidId;
      if (id === raidAtivaId) return;
      if (id) {
        if (!bossNormalPicos) bossNormalPicos = bossesPorLand.land_picos;
        const idx = BOSSES_POR_LAND.land_picos.length - 1;
        const raid = criarEstadoBoss(idx, 'land_picos');
        raid.raidId = id;
        bossesPorLand.land_picos = raid;
        raidAtivaId = id;
        mostrarAvisoRef.current(`Raid iniciada nos Picos do Eco: ${BOSS_RAID_SINCOPA.nome}! A síncope acentua o contratempo. Reúna seu grupo.`);
      } else {
        bossesPorLand.land_picos = bossNormalPicos || criarEstadoBoss(0, 'land_picos');
        bossNormalPicos = null;
        raidAtivaId = null;
        mostrarAvisoRef.current('A raid terminou. Os guardiões dos Picos do Eco voltaram.');
      }
    };
    const obterBossDaCena = (id: string): BossEstado | null =>
      ehLandComBoss(id) ? bossesPorLand[id] : null;
    const criarGuardasArenaBoss = (landId: LandId, run: number): Monstro[] => {
      const land = LANDS[landId];
      if (!land?.temBoss) return [];
      const arena = obterArenaBoss(landId);
      const angs = [0.78, 2.35, 3.92, 5.5];
      const lista: Monstro[] = [];
      angs.forEach(ang => {
        const dist = Math.min(arena.raioPx - 56, 128);
        let gx = arena.x + Math.cos(ang) * dist;
        let gy = arena.y + Math.sin(ang) * dist;
        if (!okLand(landId, gx, gy)) {
          gx = arena.x + Math.cos(ang) * 76;
          gy = arena.y + Math.sin(ang) * 76;
        }
        if (okLand(landId, gx, gy)) {
          lista.push(criarGuardaBossLand(landId, { x: gx, y: gy }, noiteAtual, run));
        }
      });
      return lista;
    };
    type EstadoLand = { monstros: Monstro[]; baus: BauTesouro[]; notas: NotaColetavel[]; nos: NoRecurso[] };
    const estadosLand: Partial<Record<LandId, EstadoLand>> = {};
    // Gold Land: corrida de sobrevivência; monstros dourados nascem sem parar e só dão moedas
    let gold: { tempo: number; moedas: number; abates: number } | null = null;
    let goldSpawnT = 0, goldNum = 0, goldHudT = 0;
    const criarDourado = (): Monstro | null => {
      if (!gold) return null;
      const st = statusComArma();
      const t = gold.tempo;
      let pos = { x: p.x, y: p.y };
      for (let k = 0; k < 20; k++) {
        const a = Math.random() * Math.PI * 2, r = 130 + Math.random() * 90;
        const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
        if (okLand('land_gold', x, y)) { pos = { x, y }; break; }
        if (k === 19) pos = sortearPosNaLand('land_gold', true);
      }
      const m = criarMonstroLand('land_gold', pos, false, false, 1, false);
      const forte = ++goldNum % 14 === 0;
      m.dourado = true; m.elite = forte;
      m.hp = m.max = Math.round(st.danoBase * (1.6 + t / 22) * (forte ? 4 : 1));
      m.danoBase = Math.max(1, Math.round(st.hpMax * (0.035 + t / 2600) * (forte ? 1.6 : 1)));
      m.xpBase = 0; m.chanceRaid = 0;
      // cresce com o nível do jogador e com o tempo: uma corrida de ~3 min rende bem mais que um Boss
      m.coinsBase = Math.round((15 + est.nivel * 2 + t * 0.7) * (forte ? 6 : 1));
      m.velMult = Math.min(2.3, m.velMult * (1 + t / 140));
      m.escala = Math.min(1.6, m.escala * (forte ? 1.35 : 1));
      m.alertaBossT = 99999; // sempre enxerga o jogador
      return m;
    };
    const obterEstadoLand = (id: LandId): EstadoLand => {
      const pronto = estadosLand[id];
      if (pronto) return pronto;
      const land = LANDS[id];
      if (land.zonaSegura) {
        const vazio: EstadoLand = { monstros: [], baus: [], notas: [], nos: [] };
        estadosLand[id] = vazio;
        return vazio;
      }
      const mapaLand = montarLandCached(id);
      const arena = obterArenaBoss(id);
      const monstrosInit: Monstro[] = Array.from({ length: land.maxMonstros }, () => novoMonstroLand(id, noiteAtual));
      if (land.temBoss) {
        const runAtualBoss = bossesPorLand[id]?.run || 1;
        monstrosInit.push(...criarGuardasArenaBoss(id, runAtualBoss));
      }
      const novo: EstadoLand = {
        monstros: monstrosInit,
        baus: Array.from({ length: land.maxBaus }, (_, i) => {
          const pos = sortearPosNaLand(id, false);
          return { x: pos.x, y: pos.y, respawn: 0, fase: i * 1.3 };
        }),
        notas: Array.from({ length: 6 }, (_, i) => {
          const pos = sortearPosNaLand(id, false);
          return { x: pos.x, y: pos.y, respawn: 0, fase: i * 0.9 };
        }),
        nos: gerarNosRecursosLand(
          id,
          mapaLand.solido,
          land.w,
          land.h,
          land.portalVolta.tx * T,
          land.portalVolta.ty * T,
          arena.x,
          arena.y,
          arena.raioPx,
          land.temBoss,
        ),
      };
      estadosLand[id] = novo;
      return novo;
    };
    const repopularGuardasArenaBoss = (landId: LandId, run: number) => {
      const stLand = estadosLand[landId];
      if (!stLand) return;
      for (let i = stLand.monstros.length - 1; i >= 0; i--) {
        if (stLand.monstros[i].guardaBoss) stLand.monstros.splice(i, 1);
      }
      stLand.monstros.push(...criarGuardasArenaBoss(landId, run));
    };
    const alertarGuardasArena = (landId: LandId, duracao = 14) => {
      const stLand = estadosLand[landId];
      if (!stLand) return;
      for (const m of stLand.monstros) {
        if (m.morto) continue;
        if (m.guardaBoss || m.invocadoBoss || estaNaArenaBossLand(m.x, m.y, 70, landId)) {
          m.alertaBossT = Math.max(m.alertaBossT || 0, duracao);
        }
      }
    };
    const bausBoss: BauBossEspecial[] = [];
    const obterMonstrosAtuais = (): Monstro[] =>
      cena.id === 'vila' ? monstrosVila : ehLand(cena.id) ? obterEstadoLand(cena.id).monstros : [];
    const obterBausAtuais = (): BauTesouro[] =>
      cena.id === 'vila' ? bausVila : ehLand(cena.id) ? obterEstadoLand(cena.id).baus : [];
    const obterNotasAtuais = (): NotaColetavel[] =>
      cena.id === 'vila' ? notasVila : ehLand(cena.id) ? obterEstadoLand(cena.id).notas : [];
    const obterNosAtuais = (): NoRecurso[] =>
      cena.id === 'vila' ? nosVila : ehLand(cena.id) ? obterEstadoLand(cena.id).nos : [];
    const tiros: Tiro[] = [];
    const tirosMonstro: TiroMonstro[] = [];
    const zonas: ZonaDano[] = [];
    const rajadas: Rajada[] = [];
    const efeitos: EfeitoVisual[] = [];
    const rastros: RastroDash[] = [];
    const textos: Texto[] = [];
    // Só números de dano/cura flutuam sobre os personagens; o resto (XP, moedas, itens, estrelas...) vai para o feed do canto
    {
      const pushOriginal = textos.push.bind(textos);
      const ehNumero = (t: Texto) => {
        const x = String(t.txt || '').trim();
        return Boolean(t.dano || t.crit || /^[-+]?\d[\d.,]*!?$/.test(x) || x.startsWith('-') || x === 'ai!' || /^\+\d+ ?HP/.test(x));
      };
      textos.push = (...itens: Texto[]) => {
        for (const t of itens) {
          if (ehNumero(t)) pushOriginal(t);
          else publicarFeed(t.txt, t.cor);
        }
        return textos.length;
      };
    }
    const parts: Particula[] = [];
    const ambiente: Particula[] = [];
    const nuvens = bonito ? Array.from({ length: 6 }, () => ({ x: Math.random() * MW * T, y: Math.random() * MH * T, r: 40 + Math.random() * 40 })) : [];
    const borboletas = bonito ? Array.from({ length: 12 }, () => ({ x: Math.random() * MW * T, y: Math.random() * MH * T, f: Math.random() * 6, cor: ['#fff176', '#f8bbd0', '#b3e5fc', '#ffffff'][Math.floor(Math.random() * 4)] })) : [];
    const MAX_PARTS = bonito ? 140 : 50;
    const MAX_EFEITOS = bonito ? 32 : 20;

    const minhaGeracaoNuvem = geracaoNuvem();
    const salvar = () => {
      if (minhaGeracaoNuvem !== geracaoNuvem()) return; // a nuvem trouxe um save mais novo: este jogo não grava por cima
      const atualLs = lerJSON<Salvo>(CHAVE);
      const armDesb = [...(atualLs?.armadurasDesbloqueadas ?? est.armadurasDesbloqueadas)];
      const armEq = atualLs?.armadurasEquipadas ?? est.armadurasEquipadas;
      const visSalvar: VisualComArmadura = {
        ...visualRuntime,
        ...(atualLs?.visual?.armadura ? { armadura: atualLs.visual.armadura } : {}),
      };
      const fragLs = lerFragmentosArmadura();
      est.fragmentosArmadura = fragLs.fragmentos;
      atualizarPoderRef();
      localStorage.setItem(CHAVE, JSON.stringify({
        ...atualLs,
        ...salvo,
        visual: visSalvar,
        nivel: est.nivel,
        xp: est.xp,
        coins: est.coins,
        clavesDouradas: est.clavesDouradas,
        atributos: est.atributos,
        pontosLivres: est.pontosLivres,
        classe: est.classe,
        armaEquipada: est.armaEquipada,
        armasDesbloqueadas: est.armasDesbloqueadas,
        skillsDesbloqueadas: est.skillsDesbloqueadas,
        skillsEquipadas: est.skillsEquipadas,
        itensRaid: est.itensRaid,
        recursos: { ...est.recursos },
        armadurasDesbloqueadas: armDesb,
        armadurasEquipadas: armEq,
        estrelasBoss: { ...est.estrelasBoss },
        fragmentosArmadura: fragLs.fragmentos,
        fragmentosArmaduraEspeciais: fragLs.especiais,
        melhorRunBoss: fragLs.melhorRun,
        cosmeticos: [...est.cosmeticos],
        montarias: (atualLs?.montarias || []).filter(ehMontariaId),
        montariaAtiva: ehMontariaId(atualLs?.montariaAtiva) ? atualLs?.montariaAtiva : null,
      }));
    };
    const salvarPos = () => localStorage.setItem(CHAVE_POS, JSON.stringify({ cena: cena.id, x: p.x, y: p.y }));
    // garante persistência imediata de pontos retroativos e migração para jogadores antigos
    salvar();

    const estourar = (x: number, y: number, cor: string, n: number) => {
      for (let i = 0; i < n * E && parts.length < MAX_PARTS; i++) {
        const a = Math.random() * 6.28, v = 30 + Math.random() * 60;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, vida: .5 + Math.random() * .3, cor, tam: bonito ? 1.5 : 2 });
      }
    };
    const adicionarEfeito = (ef: EfeitoVisual) => {
      if (efeitos.length >= MAX_EFEITOS) efeitos.shift();
      efeitos.push(ef);
    };
    const atualizarHudAgora = () => {
      const ci = obterCicloDiaNoite();
      const st = statusComArma();
      const reg = obterRegiao(p.x, p.y);
      const landHud = obterLand(cena.id);
      setHud({
        nivel: est.nivel,
        xp: est.xp,
        coins: est.coins,
        clavesDouradas: est.clavesDouradas,
        hp: Math.round(p.hp),
        hpMax: st.hpMax,
        cd1: p.cd1,
        cd2: p.cd2,
        cdDash: p.cdDash,
        cena: cena.id,
        horaTxt: ci.horaTxt,
        ehNoite: ci.ehNoite,
        zonaSegura: estaNaZonaSegura(cena.id),
        atributos: { ...est.atributos },
        pontosLivres: est.pontosLivres,
        buffVel: p.buffVel,
        silenciado: p.silenciado,
        lentoJogador: p.lento,
        classe: est.classe,
        armaEquipada: est.armaEquipada,
        armasDesbloqueadas: [...est.armasDesbloqueadas],
        skillsDesbloqueadas: [...est.skillsDesbloqueadas],
        skillsEquipadas: est.skillsEquipadas ? ([...est.skillsEquipadas] as [string, string]) : undefined,
        itensRaid: { ...est.itensRaid },
        recursos: { ...est.recursos },
        estrelasBoss: { ...est.estrelasBoss },
        fragmentosArmadura: est.fragmentosArmadura,
        cosmeticos: [...est.cosmeticos],
        regiaoNome: cena.id === 'vila' ? reg.nome : landHud ? landHud.nome : (SALAS[cena.id]?.nome || 'Sala'),
        regiaoIcone: cena.id === 'vila' ? reg.icone : landHud ? landHud.icone : 'casa',
        regiaoCor: cena.id === 'vila' ? reg.cor : landHud ? landHud.cor : '#fde047',
      });
    };

    const ganhar = (xp: number, coins: number, x: number, y: number, sufixo = '') => {
      if (xp > 0 && obterAgendaMusical().xpDobrado) xp *= 2;
      est.xp += xp; est.coins += coins;
      acumularProgresso({ xp });
      const txtCoins = coins > 0 ? `  +${coins}` : '';
      textos.push({ x, y: y - 20, txt: xp > 0 ? `+${xp} XP${txtCoins}${sufixo}` : `+${coins} moedas${sufixo}`, cor: sufixo ? '#4ade80' : '#ffe066', vida: 1.05 });
      let subiu = false;
      while (est.xp >= xpParaNivel(est.nivel) && est.nivel < 999) {
        est.xp -= xpParaNivel(est.nivel);
        est.nivel++;
        est.pontosLivres += PONTOS_POR_NIVEL;
        subiu = true;
      }
      if (subiu) {
        const stNovo = statusComArma();
        p.hp = stNovo.hpMax;
        textos.push({ x: p.x, y: p.y - 36, txt: `NÍVEL ${est.nivel}! +3 PTS`, cor: '#fff', vida: 1.9 });
        estourar(p.x, p.y - 12, '#ffcc22', 20);
      }
      salvar();
    };

    const ganharRecursos = (ganho: CustoRecursos, x: number, y: number, mostrarTexto = true) => {
      const entradas = (Object.entries(ganho) as [RecursoId, number | undefined][]).filter(([, q]) => (q || 0) > 0);
      if (entradas.length === 0) return;
      est.recursos = somarRecursos(est.recursos, ganho);
      if (mostrarTexto) {
        const resumo = entradas.map(([id, q]) => `+${q} `).join(' ');
        const prim = RECURSOS_MAPA[entradas[0][0]];
        textos.push({ x, y, txt: resumo, cor: prim.corClara, vida: 1.2, tam: 10 });
      }
      salvar();
    };

    const golpearNoRecurso = (no: NoRecurso) => {
      if (no.respawn > 0) return;
      no.hp -= 1;
      no.hit = 0.22;
      const defR = RECURSOS_MAPA[no.tipo];
      estourar(no.x, no.y - 6, defR.corClara, 5);
      if (no.hp <= 0) {
        const qtd = quantidadeColetaNo(no.tipo, ehLand(cena.id));
        no.respawn = tempoRespawnNo(no.tipo);
        no.hp = no.hpMax;
        ganharRecursos({ [no.tipo]: qtd }, no.x, no.y - 16);
        estourar(no.x, no.y - 8, defR.cor, 12);
        atualizarHudAgora();
      } else {
        textos.push({ x: no.x, y: no.y - 18, txt: '', cor: defR.corClara, vida: 0.45, tam: 10 });
      }
    };

    // ===== LOTES RESIDENCIAIS NO BOSQUE DAS CORDAS =====
    const lotesBosque = new Map<number, LoteServidor>();
    const etapasConcluidasLocal = new Set<string>();
    let ultimoRefreshLotes = 0;
    let carregandoLotes = false;
    let ocupadoLoteLocal = false;
    let loteConstruindoIdx: number | null = null;
    let celulaFocoConstrucao: { x: number; y: number } | null = null;
    let debounceSalvarLoteTimer: number | null = null;
    let pendenteSalvarConstrucoes = false;
    let ultimaCamX = 0;
    let ultimaCamY = 0;

    const ehMeuLoteLocal = (lote: LoteServidor | undefined): boolean =>
      ehLoteDoJogador(lote, meuDonoRankingRef.current, nomeJogadorRef.current, meuNome);

    const obterMeuLoteAtual = (): LoteServidor | null => {
      let achado: LoteServidor | null = null;
      lotesBosque.forEach(l => {
        if (!achado && ehMeuLoteLocal(l)) achado = l;
      });
      if (achado && (achado as LoteServidor).dono) {
        const d = (achado as LoteServidor).dono!;
        meuDonoRankingRef.current = d;
        salvarMeuDono(d);
      }
      return achado;
    };

    const reconstruirColisaoLotes = () => {
      preencherSolidoConstrucoes(solidoConstrucoes, lotesBosque);
    };

    const recarregarLotes = async () => {
      if (carregandoLotes) return;
      carregandoLotes = true;
      ultimoRefreshLotes = performance.now();
      try {
        const mapa = await buscarLotesServidor();
        if (!mapa) return;
        const meuEditando =
          pendenteSalvarConstrucoes && loteConstruindoIdx !== null
            ? lotesBosque.get(loteConstruindoIdx) || null
            : null;
        lotesBosque.clear();
        mapa.forEach((v, k) => lotesBosque.set(k, v));
        if (meuEditando) {
          lotesBosque.set(meuEditando.lote_idx, meuEditando);
        }
        reconstruirColisaoLotes();
        const casaIdxAtual = indiceCasa(cena.id);
        if (casaIdxAtual !== null) {
          const loteInterior = lotesBosque.get(casaIdxAtual);
          if (loteInterior && casaAtual(lerCasa(loteInterior)).etapa >= 4) {
            irPara(cena.id, loteInterior);
            p.x = Math.max(T + 6, Math.min((cena.w - 2) * T, p.x));
            p.y = Math.max(T + 6, Math.min((cena.h - 2) * T, p.y));
          } else {
            irPara('land_bosque');
            const pt = portaCasa(casaIdxAtual, tamCasaDe(loteInterior));
            p.x = pt.x; p.y = pt.y + 22;
            trocaCenaCd = 0.65;
          }
        }
        if (modoConstruirRef.current && loteConstruindoIdx !== null) {
          const lAt = lotesBosque.get(loteConstruindoIdx);
          if (lAt) {
            setInfoConstruir({
              loteIdx: lAt.lote_idx,
              tamanho: lAt.tamanho,
                casa: lerCasa(lAt),
              totalPecas: normalizarConstrucoes(lAt.construcoes).length,
            });
          }
        }
      } finally {
        carregandoLotes = false;
      }
    };

    // ===== ONLINE + PVP + GRUPO (PT) + BOSS (Supabase Realtime broadcast, canal 'accordland-vila') =====
    const meuId = Math.random().toString(36).slice(2, 10);
    setMeuIdHud(meuId);
    type Outro = {
      nome: string;
      visual: Visual;
      cena: string;
      x: number;
      y: number;
      tx: number;
      ty: number;
      dir: number;
      mov: boolean;
      passo: number;
      visto: number;
      hp: number;
      hpMax: number;
      classe?: ClasseId;
      arma?: string;
      montaria?: MontariaId | null;
      aura: number;
      poder: number;
      estrelasTop?: { t: number; i: string } | null;
      titulo?: string;
      balao?: { texto: string; ate: number; soGrupo?: boolean } | null;
      vx?: number; vy?: number; ultimaPosEm?: number; // velocidade estimada (previsão para PVP fluido)
    };
    const outros = new Map<string, Outro>();
    let meuBalao: { texto: string; ate: number; soGrupo?: boolean } | null = null;
    let ultimoChatEm = 0;
    const registrarMensagemChat = (autorId: string, nome: string, texto: string, soGrupo: boolean) => {
      const item: MensagemChat = {
        uid: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        autorId,
        nome,
        texto,
        soGrupo,
        em: Date.now(),
      };
      setMensagensChat(prev => [...prev.slice(-(MAX_HIST_CHAT - 1)), item]);
    };
    let ultimoAtacante: { id: string; nome: string; em: number } | null = null;
    let grupoId: string | null = null;
    let grupoMembros: string[] = [];
    let conviteAtual: ConviteGrupo | null = null;
    const convidadosMap = new Map<string, number>();

    const ehDoGrupo = (id: string) => grupoMembros.length > 1 && grupoMembros.includes(id);
    let ultimaDirecaoMira: [number, number] = [...(DIR_VETOR[p.dir] || DIR_VETOR[0])];
    let alvoMarcado: { x: number; y: number } | null = null;

    const buscarAlvo = (alcance: number): { x: number; y: number } | null => {
      if (alcance <= 0) return null;
      const ox = p.x, oy = p.y - 8;
      let menorDist2 = alcance * alcance;
      let melhor: { x: number; y: number } | null = null;
      const considerar = (x: number, y: number) => {
        const dx = x - ox, dy = y - oy;
        const dist2 = dx * dx + dy * dy;
        if (dist2 > menorDist2) return;
        menorDist2 = dist2;
        melhor = { x, y };
      };
      for (const m of obterMonstrosAtuais()) {
        if (!m.morto) considerar(m.x, m.y - 8);
      }
      const bossCena = obterBossDaCena(cena.id);
      if (bossCena && !bossCena.morto) considerar(bossCena.x, bossCena.y - 14);
      if (!estaNaZonaSegura(cena.id)) {
        const agora = performance.now();
        outros.forEach((o, id) => {
          if (o.cena === cena.id && o.hp > 0 && agora - o.visto < 9500 && !ehDoGrupo(id)) {
            considerar(o.tx, o.ty - 8);
          }
        });
      }
      return melhor;
    };

    const mirar = (alcance: number, movX: number, movY: number): [number, number] => {
      const alvo = buscarAlvo(alcance);
      let dx = alvo ? alvo.x - p.x : movX;
      let dy = alvo ? alvo.y - (p.y - 8) : movY;
      let len = Math.hypot(dx, dy);
      if (len <= 0.15) {
        [dx, dy] = ultimaDirecaoMira;
        len = 1;
      }
      const direcao: [number, number] = [dx / len, dy / len];
      ultimaDirecaoMira = direcao;
      p.dir = Math.abs(direcao[0]) > Math.abs(direcao[1])
        ? (direcao[0] < 0 ? 1 : 3) : (direcao[1] < 0 ? 2 : 0);
      return direcao;
    };
    const sincronizarGrupoUI = () => {
      setMembrosGrupo([...grupoMembros]);
      setConviteGrupo(conviteAtual ? { ...conviteAtual } : null);
      const agora = performance.now();
      const ativos: string[] = [];
      convidadosMap.forEach((em, id) => {
        if (agora - em < 15000) ativos.push(id);
        else convidadosMap.delete(id);
      });
      setConvidadosRecentes(ativos);
    };
    const removerDoGrupoLocal = (id: string) => {
      if (!grupoMembros.includes(id)) return;
      grupoMembros = grupoMembros.filter(m => m !== id);
      if (grupoMembros.length <= 1) {
        grupoId = null;
        grupoMembros = [];
      }
      sincronizarGrupoUI();
    };

    const canal = criarCanalOnline();
    // presença: lista de TODOS os jogadores online (de qualquer cena), enviada pelo servidor
    let presenca: JogadorOnline[] = [];
    canal.on('broadcast', { event: 'presenca' }, ({ payload }: { payload: any }) => {
      presenca = Array.isArray(payload?.lista) ? payload.lista.filter((o: any) => o && typeof o.id === 'string') : [];
    });
    const pedirPresenca = () => { try { canal.send({ type: 'broadcast', event: 'presenca?', payload: {} }); } catch { /* */ } };
    const timerPresencaIni = window.setTimeout(pedirPresenca, 1500);
    const timerPresenca = window.setInterval(pedirPresenca, 5000);

    // Envio econômico: máx ~4.5x/s (220ms) quando muda; parado 1x a cada 3s (3000ms)
    let ultimoEnvio = 0, ultimaPos = '';
    const enviar = (agora: number, forcar = false) => {
      const st = statusComArma();
      const hpInt = Math.max(0, Math.round(p.hp));
      const hpMaxInt = Math.round(st.hpMax);
      const rx = Math.round(p.x), ry = Math.round(p.y);
      const auraAtual = minhaAuraRef.current;
      const poderEnvio = Math.max(100, Math.round(poderNivelRef.current.poder || 250));
      const destEst = obterDestaqueEstrelasBoss(est.estrelasBoss);
      const estrelasTop = null; void destEst;
      const tituloEnvio = meuTituloRef.current;
      const estChave = tituloEnvio;
      const armChave = visualRuntime.armadura
        ? `${visualRuntime.armadura.capacete || ''},${visualRuntime.armadura.peito || ''},${visualRuntime.armadura.botas || ''}`
        : '';
      const visChave = `${visualRuntime.pele},${visualRuntime.cabelo},${visualRuntime.corCabelo},${visualRuntime.camisa},${visualRuntime.calca},${visualRuntime.olhos},${visualRuntime.barba || 0},${visualRuntime.costas || ''}`;
      const chave = `${cena.id}|${rx}|${ry}|${p.dir}|${hpInt}|${hpMaxInt}|${est.classe || ''}|${est.armaEquipada || ''}|${montariaAtivaRef.current || ''}|${auraAtual}|${poderEnvio}|${estChave}|${armChave}|${visChave}`;
      const mudou = chave !== ultimaPos;
      if (!forcar) {
        // servidor próprio (Cloudflare) não tem limite: ~11 envios/s andando; no Supabase (reserva) fica mais econômico
        const intervalo = canal.modo() === 'cloudflare' ? 90 : 220;
        if (mudou && agora - ultimoEnvio < intervalo) return;
        if (!mudou && agora - ultimoEnvio < 3000) return;
      }
      ultimoEnvio = agora;
      ultimaPos = chave;
      canal.send({
        type: 'broadcast',
        event: 'pos',
        payload: {
          id: meuId,
          nome: meuNome,
          visual: visualRuntime,
          cena: cena.id,
          x: rx,
          y: ry,
          dir: p.dir,
          mov: mudou,
          hp: hpInt,
          hpMax: hpMaxInt,
          classe: est.classe,
          arma: est.armaEquipada,
          montaria: montariaAtivaRef.current,
          aura: auraAtual,
          poder: poderEnvio,
          estrelasTop,
          titulo: tituloEnvio || undefined,
        },
      });
    };

    const enviarFx = (tipo: string, x: number, y: number, dir: number, cor?: string, dx?: number, dy?: number) => {
      canal.send({
        type: 'broadcast',
        event: 'fx',
        payload: {
          id: meuId,
          cena: cena.id,
          tipo,
          x: Math.round(x),
          y: Math.round(y),
          dir,
          cor,
          dx,
          dy,
        },
      });
    };

    const enviarXpGrupo = (xp: number, coins: number, x: number, y: number) => {
      if (grupoMembros.length <= 1 || (!ehLand(cena.id) && cena.id !== 'vila')) return;
      const temPerto = grupoMembros.some(id => {
        if (id === meuId) return false;
        const o = outros.get(id);
        return o && o.cena === cena.id && Math.hypot(o.x - x, o.y - y) <= 340;
      });
      if (!temPerto) return;
      canal.send({
        type: 'broadcast',
        event: 'ptXp',
        payload: {
          de: meuId,
          deNome: meuNome,
          cena: cena.id,
          membros: grupoMembros,
          xp: Math.max(1, Math.round(xp)),
          coins: Math.max(0, Math.round(coins)),
          x: Math.round(x),
          y: Math.round(y),
        },
      });
    };

    const enviarHit = (alvoId: string, o: Outro, dano: number, crit: boolean, empurrao = 14, origemX = p.x, origemY = p.y) => {
      if (cena.id !== o.cena) return;
      if (ehDoGrupo(alvoId)) return; // Membros do grupo não causam dano entre si!
      if (estaNaZonaSegura(cena.id) || estaNaZonaSegura(o.cena)) return; // Cidade e salas sem PVP!
      const dx = o.x - origemX, dy = o.y - origemY;
      const dist = Math.hypot(dx, dy) || 1;
      const empurraoX = Math.round((dx / dist) * empurrao);
      const empurraoY = Math.round((dy / dist) * empurrao);
      canal.send({
        type: 'broadcast',
        event: 'hit',
        payload: {
          de: meuId,
          deNome: meuNome,
          alvo: alvoId,
          cena: cena.id,
          dano,
          empurraoX,
          empurraoY,
        },
      });
      estourar(o.x, o.y - 10, crit ? '#ffe066' : '#ff6b6b', 6);
      textos.push({
        x: o.x,
        y: o.y - 26,
        txt: crit ? `${dano}!` : String(dano),
        cor: crit ? '#fde047' : '#ff8a80',
        vida: crit ? 0.92 : 0.72,
        tam: crit ? 14 : 11,
        crit,
        dano: true,
      });
    };

    // ===== Helpers de Boss por Land (Pântano, Deserto e Picos: eleição de dono + poder somado + runs + baú + sync) =====
    const obterJogadoresNaAreaBoss = (landId: LandId): { id: string; x: number; y: number; poder: number }[] => {
      const arena = obterArenaBoss(landId);
      const lista: { id: string; x: number; y: number; poder: number }[] = [];
      const meuPoder = Math.max(100, Math.round(poderNivelRef.current.poder || 250));
      if (cena.id === landId && Math.hypot(p.x - arena.x, p.y - arena.y) <= RAIO_AREA_BOSS) {
        lista.push({ id: meuId, x: p.x, y: p.y, poder: meuPoder });
      }
      outros.forEach((o, id) => {
        if (o.cena !== landId) return;
        const raioPermitido = ehDoGrupo(id) ? RAIO_AREA_BOSS + 70 : RAIO_AREA_BOSS;
        if (Math.hypot(o.x - arena.x, o.y - arena.y) <= raioPermitido) {
          lista.push({ id, x: o.x, y: o.y, poder: Math.max(100, Math.round(o.poder || 250)) });
        }
      });
      lista.sort((a, b) => a.id.localeCompare(b.id));
      return lista;
    };

    const recalcularEscalaPoderBoss = (
      b: BossEstado,
      jogadores: { id: string; x: number; y: number; poder: number }[],
    ) => {
      const def = obterBossDefPorLand(b.landId, b.bossIdx);
      const somaPoder =
        jogadores.length > 0
          ? jogadores.reduce((acc, j) => acc + Math.max(100, j.poder || 250), 0)
          : def.poderRef;
      const novaQtd = Math.max(1, jogadores.length);
      if (Math.abs(somaPoder - b.poderGrupo) < 12 && novaQtd === b.escalaJogadores) return;
      const antigoMax = Math.max(1, b.hpMax);
      b.poderGrupo = somaPoder;
      b.escalaJogadores = novaQtd;
      const novoMax = calcularHpMaxBoss(b.bossIdx, somaPoder, b.landId, b.run);
      b.hpMax = novoMax;
      b.hp = Math.max(1, Math.min(novoMax, Math.round((b.hp / antigoMax) * novoMax)));
    };

    const limparInvocadosBoss = (landId: LandId) => {
      const listaBoss = estadosLand[landId]?.monstros;
      if (!listaBoss) return;
      for (let i = listaBoss.length - 1; i >= 0; i--) {
        if (listaBoss[i].invocadoBoss) listaBoss.splice(i, 1);
      }
    };

    const invocarDesafinadosBoss = (landId: LandId, qtd: number) => {
      const b = bossesPorLand[landId];
      const listaBoss = obterEstadoLand(landId).monstros;
      const atuais = listaBoss.filter(m => m.invocadoBoss && !m.morto).length;
      const espaco = Math.max(0, 6 - atuais);
      const criar = Math.min(qtd, espaco);
      for (let i = 0; i < criar; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 42 + Math.random() * 44;
        const mx = b.x + Math.cos(ang) * dist;
        const my = b.y + Math.sin(ang) * dist;
        if (okLand(landId, mx, my)) {
          listaBoss.push(novoMonstroLand(landId, noiteAtual, { x: mx, y: my }, true, b.run));
          estourar(mx, my - 8, '#c084fc', 8);
        }
      }
    };

    const enviarEstadoBoss = (
      b: BossEstado,
      agora: number,
      forcar = false,
      alvos?: [number, number][],
      angCone?: number,
    ) => {
      const intervalo = b.morto ? 1200 : 240;
      if (!forcar && agora - b.ultimoSync < intervalo) return;
      b.ultimoSync = agora;
      const payload: PayloadBossSync = {
        landId: b.landId,
        raidId: b.raidId,
        hp: Math.max(0, Math.round(b.hp)),
        hpMax: Math.round(b.hpMax),
        x: Math.round(b.x),
        y: Math.round(b.y),
        ataque: b.ataque,
        fase: b.fase,
        bossIdx: b.bossIdx,
        run: b.run,
        poderGrupo: Math.round(b.poderGrupo),
        morto: b.morto,
        respawn: Math.max(0, Math.round(b.respawn)),
        escalaJogadores: b.escalaJogadores,
        ataqueSeq: b.ataqueSeq,
        alvos,
        angCone,
        dono: meuId,
      };
      canal.send({ type: 'broadcast', event: 'boss', payload });
    };

    const concederArmaDropada = (arma: ArmaDef, x: number, y: number): string => {
      const rarInfo = RARIDADE_INFO[arma.raridade];
      if (!est.armasDesbloqueadas.includes(arma.id)) {
        est.armasDesbloqueadas = [...est.armasDesbloqueadas, arma.id];
        textos.push({ x, y: y - 48, txt: `${arma.nome}!`, cor: rarInfo.cor, vida: 2.3 });
        estourar(x, y - 14, rarInfo.cor, 18);
        return `ARMA ${rarInfo.nome.toUpperCase()}: ${arma.nome} (equipe na Forja!)`;
      }
      const bonusCoins =
        arma.raridade === 'lendaria' ? 5000 : arma.raridade === 'epica' ? 2000 : arma.raridade === 'rara' ? 800 : 300;
      est.coins += bonusCoins;
      const itemExtra = sortearItemRaid();
      est.itensRaid[itemExtra] = (est.itensRaid[itemExtra] || 0) + 1;
      const infoItem = ITENS_RAID_MAPA[itemExtra];
      textos.push({ x, y: y - 48, txt: `+${bonusCoins} +1 `, cor: '#fde047', vida: 2.0 });
      return `${arma.nome} repetida → +${bonusCoins} e +1 ${infoItem.nomeCurto}`;
    };

    const criarBauBossNoChao = (
      landId: LandId,
      bossNome: string,
      runMorto: number,
      bx?: number,
      by?: number,
    ) => {
      const arena = obterArenaBoss(landId);
      const landDef = LANDS[landId];
      const rx = typeof bx === 'number' && okLand(landId, bx, by || arena.y) ? bx : arena.x;
      const ry = typeof by === 'number' && okLand(landId, rx, by) ? by : arena.y;
      if (bausBoss.length >= 6) bausBoss.shift();
      bausBoss.push({
        id: `${landId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        landId,
        x: rx,
        y: ry,
        run: Math.max(1, Math.floor(runMorto || 1)),
        bossNome,
        cor: landDef.corPortal,
        corClaro: landDef.corPortalClaro,
        vida: 120,
        fase: Math.random() * 6,
      });
    };

    const concederRecompensaBoss = (
      landId: LandId,
      bossId: string,
      bossNome: string,
      runMorto = 1,
      bx?: number,
      by?: number,
    ) => {
      const arena = obterArenaBoss(landId);
      const b = bossesPorLand[landId];
      const runAtual = Math.max(1, Math.floor(runMorto || 1));
      const rec = calcularRecompensaBaseBoss(landId, est.nivel, runAtual);
      for (let i = 0; i < rec.qtdItensRaid; i++) {
        const itemId = sortearItemRaid();
        est.itensRaid[itemId] = (est.itensRaid[itemId] || 0) + 1;
        const info = ITENS_RAID_MAPA[itemId];
        textos.push({ x: p.x + (i - 1.5) * 14, y: p.y - 36 - i * 9, txt: `+1 ${info.nomeCurto}`, cor: info.cor, vida: 1.9 });
      }
      // +1 Estrela de Boss salva em accordland_v1 e enviada ao servidor!
      if (bossId) {
        est.estrelasBoss[bossId] = (est.estrelasBoss[bossId] || 0) + 1;
        textos.push({ x: p.x, y: p.y - 52, txt: `+1 ${bossNome}!`, cor: '#fde047', vida: 2.2, tam: 11 });
        const fragmentosDoBoss = concederFragmentosBoss(bossId, runAtual);
        if (fragmentosDoBoss.comuns) textos.push({ x: p.x, y: p.y - 66, txt: `+${fragmentosDoBoss.comuns} fragmentos de ${bossNome}`, cor: '#7df9e4', vida: 2.3, tam: 10 });
      }
      // Solta o Baú Especial brilhante no chão (cada participante abre o seu!)
      criarBauBossNoChao(landId, bossNome, runAtual, bx ?? b.x, by ?? b.y);

      const armaDrop = sortearDropArmaBoss(landId, est.classe, runAtual);
      const txtArma = armaDrop ? ` · ${concederArmaDropada(armaDrop, p.x, p.y)}` : '';
      acumularProgresso({ kills: 1 });
      ganhar(rec.xp, rec.coins, p.x, p.y);
      enviarXpGrupo(Math.round(rec.xp * 0.3), Math.round(rec.coins * 0.2), arena.x, arena.y);
      estourar(b.x, b.y - 16, '#facc15', 22);
      const recBoss = sortearDropRecursoBoss(landId);
      ganharRecursos(recBoss, p.x, p.y - 20, false);
      if (runAtual >= 3 && Math.random() < Math.min(0.55, 0.12 + runAtual * 0.025)) {
        est.clavesDouradas += runAtual >= 10 ? 2 : 1;
        textos.push({ x: p.x, y: p.y - 65, txt: 'Clave dourada!', cor: '#facc15', vida: 2 });
      }
      dispararMissaoRef.current({ tipo: 'matou_monstro' });
      salvar();
      enviar(performance.now(), true);
      void enviarProgresso({ poder: poderNivelRef.current.poder, nivel: est.nivel, forcar: true });
      mostrarAvisoRef.current(
        `${bossNome} (Run ${runAtual}) derrotado! +1 · Abra o Baú Especial no chão! +${rec.xp} XP, +${rec.coins} ${txtArma}`,
      );
      atualizarHudAgora();
    };

    const concederRecompensaRaid = (raidId: string) => {
      const chave = `accordland_raid_premio_${raidId}`;
      if (localStorage.getItem(chave)) return;
      localStorage.setItem(chave, '1');
      const claves = 1;
      est.clavesDouradas += claves;
      const frag = adicionarFragmentosArmadura(24, 2, 1);
      est.fragmentosArmadura = frag.fragmentos;
      const suprema = Math.random() < 0.03
        ? ARMADURAS.filter(a => a.raridade === 'suprema' && !est.armadurasDesbloqueadas.includes(a.id))
        : [];
      const peca = suprema.length ? suprema[Math.floor(Math.random() * suprema.length)] : null;
      if (peca) {
        est.armadurasDesbloqueadas.push(peca.id);
        const salvoArm = lerJSON<Salvo>(CHAVE) || {} as Salvo;
        localStorage.setItem(CHAVE, JSON.stringify({ ...salvoArm, armadurasDesbloqueadas: est.armadurasDesbloqueadas }));
        window.dispatchEvent(new Event('accordland_equip'));
      }
      if (Math.random() < 0.001) {
        const raras: MontariaId[] = ['corcel_baiao', 'lobo_sincopa', 'cervo_bossa'];
        const achada = raras[Math.floor(Math.random() * raras.length)];
        if (concederMontaria(achada)) mostrarAvisoRef.current(`Montaria rara de raid: ${MONTARIAS[achada].nome}! ${MONTARIAS[achada].descricao}`);
      }
      acumularProgresso({ kills: 1 });
      ganhar(260, 1200, p.x, p.y);
      salvar();
      mostrarAvisoRef.current(`Raid vencida! +1 clave dourada, +24 fragmentos, +2 especiais${peca ? ` e peça suprema ${peca.nome}` : ''}. Síncope: acento fora do tempo forte.`);
      atualizarHudAgora();
    };

    const aplicarDanoNoBossComoDono = (b: BossEstado, deId: string, dano: number) => {
      if (b.morto) return;
      if (deId) b.participantes.add(deId);
      b.ultimoAtaqueEm = performance.now();
      alertarGuardasArena(b.landId, 16);
      b.hp = Math.max(0, b.hp - dano);
      b.hit = 0.14;
      if (b.fase === 1 && b.hp > 0 && b.hp <= b.hpMax * 0.5) {
        b.fase = 2;
        textos.push({ x: b.x, y: b.y - 54, txt: 'FASE 2!', cor: '#f87171', vida: 1.5 });
        estourar(b.x, b.y - 16, '#ef4444', 16);
        enviarEstadoBoss(b, performance.now(), true);
      }
      if (b.hp <= 0) {
        const defMorto = obterBossDefPorLand(b.landId, b.bossIdx);
        const listaLand = BOSSES_POR_LAND[b.landId];
        const proximoIdx = b.raidId ? b.bossIdx : listaLand.length > 0 ? (b.bossIdx + 1) % (b.landId === 'land_picos' ? listaLand.length - 1 : listaLand.length) : 0;
        const listaPart = Array.from(b.participantes);
        const runMorto = b.run;
        const proximaRun = b.raidId ? 1 : b.run + 1;
        const bxMorto = Math.round(b.x);
        const byMorto = Math.round(b.y);
        b.morto = true;
        b.run = proximaRun;
        b.respawn = b.raidId ? (30 - obterAgendaMusical().minuto) * 60 + 5 : BOSS_RESPAWN_SEG;
        b.ultimoAtaqueEm = performance.now();
        b.ataque = 'idle';
        limparProjeteisBoss(b);
        b.bossIdx = proximoIdx;
        limparInvocadosBoss(b.landId);
        estourar(bxMorto, byMorto - 16, defMorto.corClaro, 24);
        canal.send({
          type: 'broadcast',
          event: 'bossMorto',
          payload: {
            landId: b.landId,
            raidId: b.raidId,
            participantes: listaPart,
            bossId: defMorto.id,
            bossNome: defMorto.nome,
            bossNivel: defMorto.nivel,
            proximoIdx,
            runMorto,
            proximaRun,
            bossX: bxMorto,
            bossY: byMorto,
          },
        });
        enviarEstadoBoss(b, performance.now(), true);
        if (listaPart.includes(meuId)) {
          if (b.raidId) concederRecompensaRaid(b.raidId);
          else concederRecompensaBoss(b.landId, defMorto.id, defMorto.nome, runMorto, bxMorto, byMorto);
        } else {
          mostrarAvisoRef.current(`${defMorto.nome} (Run ${runMorto}) foi derrotado!`);
        }
      }
    };

    const acertarBossLocal = (dano: number, crit: boolean) => {
      const b = obterBossDaCena(cena.id);
      if (!b || b.morto) return;
      const def = obterBossDefPorLand(b.landId, b.bossIdx);
      b.hit = 0.14;
      b.ultimoAtaqueEm = performance.now();
      alertarGuardasArena(b.landId, 16);
      estourar(b.x, b.y - 16, crit ? '#ffe066' : def.corClaro, crit ? 9 : 5);
      textos.push({
        x: b.x,
        y: b.y - 44,
        txt: crit ? `${dano}!` : String(dano),
        cor: crit ? '#fde047' : '#f5d0fe',
        vida: crit ? 0.95 : 0.72,
        tam: crit ? 14 : 11,
        crit,
        dano: true,
      });
      const jogadoresArena = obterJogadoresNaAreaBoss(b.landId);
      const donoId = jogadoresArena[0]?.id;
      if (!donoId || donoId === meuId) {
        aplicarDanoNoBossComoDono(b, meuId, dano);
      } else {
        canal.send({
          type: 'broadcast',
          event: 'bossHit',
          payload: { landId: b.landId, raidId: b.raidId, de: meuId, deNome: meuNome, dano },
        });
      }
    };

    canal
      .on('broadcast', { event: 'pos' }, ({ payload }: { payload: any }) => {
        if (!payload?.id || payload.id === meuId) return;
        const hpVal = typeof payload.hp === 'number' && Number.isFinite(payload.hp) ? payload.hp : 100;
        const hpMaxVal = typeof payload.hpMax === 'number' && Number.isFinite(payload.hpMax) && payload.hpMax > 0 ? payload.hpMax : 100;
        const clVal = ehClasseValida(payload.classe) ? payload.classe : undefined;
        const armaVal = typeof payload.arma === 'string' ? payload.arma : undefined;
        const montariaVal = ehMontariaId(payload.montaria) ? payload.montaria : null;
        const auraVal = typeof payload.aura === 'number' && payload.aura >= 1 && payload.aura <= 5 ? Math.floor(payload.aura) : 0;
        const poderVal = typeof payload.poder === 'number' && Number.isFinite(payload.poder) && payload.poder > 0 ? Math.round(payload.poder) : 250;
        const estrelasVal =
          payload.estrelasTop &&
          typeof payload.estrelasTop === 'object' &&
          typeof payload.estrelasTop.t === 'number' &&
          payload.estrelasTop.t > 0
            ? { t: Math.floor(payload.estrelasTop.t), i: String(payload.estrelasTop.i || 'coroa').slice(0, 4) }
            : null;
        const o = outros.get(payload.id);
        if (o) {
          const trocouCena = o.cena !== payload.cena;
          const agoraPos = performance.now();
          if (!trocouCena && o.ultimaPosEm) {
            const dtp = Math.max(0.03, Math.min(0.5, (agoraPos - o.ultimaPosEm) / 1000));
            const nvx = (payload.x - o.tx) / dtp, nvy = (payload.y - o.ty) / dtp;
            const lim = 260; // dash incluso
            o.vx = Math.max(-lim, Math.min(lim, nvx)); o.vy = Math.max(-lim, Math.min(lim, nvy));
          } else { o.vx = 0; o.vy = 0; }
          o.ultimaPosEm = agoraPos;
          Object.assign(o, {
            nome: payload.nome,
            visual: payload.visual,
            cena: payload.cena,
            x: trocouCena ? payload.x : o.x,
            y: trocouCena ? payload.y : o.y,
            tx: payload.x,
            ty: payload.y,
            dir: payload.dir,
            mov: payload.mov,
            hp: hpVal,
            hpMax: hpMaxVal,
            classe: clVal,
            arma: armaVal,
            montaria: montariaVal,
            aura: auraVal,
            poder: poderVal,
            estrelasTop: estrelasVal,
            titulo: typeof payload.titulo === 'string' ? payload.titulo.slice(0, 24) : undefined,
            visto: performance.now(),
          });
        } else {
          outros.set(payload.id, {
            nome: payload.nome,
            visual: payload.visual,
            cena: payload.cena,
            x: payload.x,
            y: payload.y,
            tx: payload.x,
            ty: payload.y,
            dir: payload.dir,
            mov: payload.mov,
            passo: 0,
            hp: hpVal,
            hpMax: hpMaxVal,
            classe: clVal,
            arma: armaVal,
            montaria: montariaVal,
            aura: auraVal,
            poder: poderVal,
            estrelasTop: estrelasVal,
            titulo: typeof payload.titulo === 'string' ? payload.titulo.slice(0, 24) : undefined,
            visto: performance.now(),
          });
        }
      })
      .on('broadcast', { event: 'sai' }, ({ payload }: { payload: any }) => {
        if (payload?.id) {
          outros.delete(payload.id);
          removerDoGrupoLocal(String(payload.id));
        }
      })
      .on('broadcast', { event: 'hit' }, ({ payload }: { payload: any }) => {
        if (!payload || payload.alvo !== meuId) return;
        if (payload.cena && payload.cena !== cena.id) return;
        if (ehDoGrupo(String(payload.de || ''))) return; // Sem dano entre membros do grupo
        if (estaNaZonaSegura(cena.id)) return;
        if (p.inv > 0 || p.dashT > 0) return;
        const danoBruto = Math.max(1, Math.min(250, Math.round(Number(payload.dano) || 0)));
        const dano = aplicarDefesa(danoBruto);
        const ex = Number(payload.empurraoX) || 0;
        const ey = Number(payload.empurraoY) || 0;
        p.hp -= dano;
        p.inv = 0.45;
        p.kbVx = Math.max(-180, Math.min(180, ex * 6));
        p.kbVy = Math.max(-180, Math.min(180, ey * 6));
        const nomeDe = String(payload.deNome || outros.get(payload.de)?.nome || 'Músico');
        ultimoAtacante = { id: String(payload.de || ''), nome: nomeDe, em: performance.now() };
        estourar(p.x, p.y - 10, '#ff5252', 7);
        textos.push({ x: p.x, y: p.y - 30, txt: `-${dano}`, cor: '#ff5252', vida: 0.78, tam: 11, dano: true });
        enviar(performance.now(), true);
      })
      .on('broadcast', { event: 'derrota' }, ({ payload }: { payload: any }) => {
        if (!payload?.de || !payload?.alvo) return;
        const nomeVencedor = payload.de === meuId ? meuNome : String(payload.deNome || outros.get(payload.de)?.nome || 'Músico');
        const nomeDerrotado = payload.alvo === meuId ? meuNome : String(payload.alvoNome || outros.get(payload.alvo)?.nome || 'Músico');
        mostrarAvisoRef.current(`${nomeVencedor} derrotou ${nomeDerrotado}`);
        if (payload.de === meuId) {
          if (payload.alvo !== meuId) acumularProgresso({ pvpWins: 1 });
          ganhar(8 + Math.min(20, Math.floor(est.nivel * 0.5)), 25, p.x, p.y);
          atualizarHudAgora();
        }
      })
      .on('broadcast', { event: 'fx' }, ({ payload }: { payload: any }) => {
        if (!payload?.id || payload.id === meuId) return;
        if (payload.cena && payload.cena !== cena.id) return;
        adicionarEfeito(
          criarEfeitoVisual(
            String(payload.tipo || 'onda'),
            Number(payload.x) || 0,
            Number(payload.y) || 0,
            Number(payload.dir) || 0,
            typeof payload.cor === 'string' ? payload.cor : undefined,
            typeof payload.dx === 'number' ? payload.dx : undefined,
            typeof payload.dy === 'number' ? payload.dy : undefined,
          ),
        );
      })
      .on('broadcast', { event: 'convite' }, ({ payload }: { payload: any }) => {
        if (!payload || payload.alvo !== meuId || !payload.de) return;
        const gId = String(payload.grupoId || payload.de);
        const lista = Array.isArray(payload.membros)
          ? payload.membros.filter((m: unknown): m is string => typeof m === 'string').slice(0, MAX_MEMBROS_GRUPO)
          : [String(payload.de)];
        if (grupoId && grupoId === gId) return;
        if (lista.length >= MAX_MEMBROS_GRUPO) return;
        conviteAtual = {
          de: String(payload.de),
          deNome: String(payload.deNome || outros.get(payload.de)?.nome || 'Músico'),
          grupoId: gId,
          membros: lista,
          em: performance.now(),
        };
        sincronizarGrupoUI();
        mostrarAvisoRef.current(`${conviteAtual.deNome} convidou você para o grupo!`);
      })
      .on('broadcast', { event: 'pt' }, ({ payload }: { payload: any }) => {
        if (!payload) return;
        const acao = String(payload.acao || '');
        const lista = Array.isArray(payload.membros)
          ? payload.membros.filter((m: unknown): m is string => typeof m === 'string')
          : [];
        const gId = String(payload.grupoId || lista[0] || '');
        if (acao === 'recusar') {
          if (payload.alvo === meuId) {
            mostrarAvisoRef.current(`${String(payload.deNome || 'Músico')} recusou o convite.`);
          }
          return;
        }
        if (acao === 'aceitar') {
          const pertence = lista.includes(meuId) || (grupoId !== null && grupoId === gId) || gId === meuId;
          if (!pertence) return;
          const uniao = Array.from(new Set([...grupoMembros, ...lista])).slice(0, MAX_MEMBROS_GRUPO);
          if (!uniao.includes(meuId)) uniao.push(meuId);
          grupoId = gId || uniao[0];
          grupoMembros = uniao.slice(0, MAX_MEMBROS_GRUPO);
          if (conviteAtual?.grupoId === grupoId) conviteAtual = null;
          sincronizarGrupoUI();
          mostrarAvisoRef.current(`${String(payload.deNome || 'Músico')} entrou no grupo!`);
          // Se sou o líder e fiz merge com mais gente, ressincroniza para todos ficarem com a mesma lista
          if (grupoMembros[0] === meuId && uniao.length > lista.length) {
            canal.send({
              type: 'broadcast',
              event: 'pt',
              payload: { acao: 'sync', grupoId, membros: grupoMembros },
            });
          }
          return;
        }
        if (acao === 'sair') {
          const deId = String(payload.de || '');
          if (!deId) return;
          if ((grupoId && grupoId === gId) || grupoMembros.includes(deId)) {
            removerDoGrupoLocal(deId);
            mostrarAvisoRef.current(`${String(payload.deNome || 'Músico')} saiu do grupo.`);
          }
          return;
        }
        if (acao === 'sync' && lista.includes(meuId)) {
          grupoId = gId || lista[0];
          grupoMembros = lista.slice(0, MAX_MEMBROS_GRUPO);
          sincronizarGrupoUI();
        }
      })
      .on('broadcast', { event: 'ptXp' }, ({ payload }: { payload: any }) => {
        if (!payload || payload.de === meuId) return;
        if (payload.cena && payload.cena !== cena.id) return;
        const deId = String(payload.de || '');
        if (!ehDoGrupo(deId)) return;
        const ox = Number(payload.x) || 0, oy = Number(payload.y) || 0;
        if (Math.hypot(p.x - ox, p.y - oy) > 350) return;
        const xp = Math.max(1, Math.min(300, Math.round(Number(payload.xp) || 0)));
        const coins = Math.max(0, Math.min(150, Math.round(Number(payload.coins) || 0)));
        ganhar(xp, coins, p.x, p.y, ' (PT)');
      })
      .on('broadcast', { event: 'boss' }, ({ payload }: { payload: PayloadBossSync }) => {
        if (!payload || payload.dono === meuId) return;
        const landAlvo: LandId = payload.landId && ehLandComBoss(payload.landId) ? payload.landId : CENA_BOSS;
        if (landAlvo === 'land_picos' && (payload.raidId || null) !== raidAtivaId) return;
        const b = bossesPorLand[landAlvo];
        const listaLand = BOSSES_POR_LAND[landAlvo];
        const arena = obterJogadoresNaAreaBoss(landAlvo);
        // Se eu sou o dono oficial (menor ID na área) e chegou pacote de um ID maior, ignora
        if (arena.length > 0 && arena[0].id === meuId && payload.dono && payload.dono.localeCompare(meuId) > 0) return;
        const estavaMorto = b.morto;
        const runAnterior = b.run;
        if (typeof payload.bossIdx === 'number' && listaLand.length > 0) {
          b.bossIdx = ((payload.bossIdx % listaLand.length) + listaLand.length) % listaLand.length;
        }
        if (typeof payload.run === 'number' && Number.isFinite(payload.run)) {
          b.run = Math.max(1, Math.floor(payload.run));
        }
        if (typeof payload.poderGrupo === 'number' && Number.isFinite(payload.poderGrupo) && payload.poderGrupo > 0) {
          b.poderGrupo = Math.round(payload.poderGrupo);
        }
        if (typeof payload.x === 'number' && typeof payload.y === 'number') {
          b.tx = payload.x;
          b.ty = payload.y;
          if (Math.hypot(b.x - payload.x, b.y - payload.y) > 140) {
            b.x = payload.x;
            b.y = payload.y;
          }
        }
        if (typeof payload.hpMax === 'number' && payload.hpMax > 0) b.hpMax = payload.hpMax;
        if (typeof payload.hp === 'number') b.hp = Math.max(0, payload.hp);
        if (payload.fase === 1 || payload.fase === 2) b.fase = payload.fase;
        if (payload.ataque) b.ataque = payload.ataque as BossAtaque;
        if (typeof payload.escalaJogadores === 'number') b.escalaJogadores = Math.max(1, payload.escalaJogadores);
        b.morto = Boolean(payload.morto);
        b.respawn = typeof payload.respawn === 'number' ? Math.max(0, payload.respawn) : b.respawn;
        if (estavaMorto && !b.morto) {
          b.ultimoAtaqueEm = performance.now();
          repopularGuardasArenaBoss(landAlvo, b.run);
        } else if (runAnterior !== b.run && !b.morto) {
          repopularGuardasArenaBoss(landAlvo, b.run);
        }
        if (b.morto) {
          limparProjeteisBoss(b);
          limparInvocadosBoss(landAlvo);
        } else if (typeof payload.ataqueSeq === 'number' && payload.ataqueSeq > b.ultimoSeqExecutado) {
          b.ultimoSeqExecutado = payload.ataqueSeq;
          b.ataqueSeq = payload.ataqueSeq;
          if ((payload.ataque === 'circulo' || payload.ataque === 'chuva') && Array.isArray(payload.alvos)) {
            adicionarAvisosCirculoBoss(b, payload.alvos, 'dano', false);
          } else if (payload.ataque === 'pocas' && Array.isArray(payload.alvos)) {
            adicionarAvisosCirculoBoss(b, payload.alvos, 'poca', false);
          } else if (payload.ataque === 'silencio' && Array.isArray(payload.alvos)) {
            adicionarAvisosCirculoBoss(b, payload.alvos, 'silencio', false);
          } else if (payload.ataque === 'cone') {
            adicionarConeBoss(b, b.x, b.y - 10, typeof payload.angCone === 'number' ? payload.angCone : 0, false);
          } else if (payload.ataque === 'cruz') {
            adicionarCruzConesBoss(b, b.x, b.y - 10, typeof payload.angCone === 'number' ? payload.angCone : 0);
            if (Array.isArray(payload.alvos) && payload.alvos.length > 0) {
              adicionarAvisosCirculoBoss(b, payload.alvos, 'dano', false);
            }
          } else if (payload.ataque === 'espiral') {
            b.espiralAng = typeof payload.angCone === 'number' ? payload.angCone : 0;
            b.espiralRest = 6 + Math.min(8, Math.floor(b.run / 2));
            b.espiralTick = 0;
          } else if (payload.ataque === 'ondas') {
            dispararOndaNotasBoss(b, (payload.ataqueSeq % 4) * 0.2, false);
          } else if (payload.ataque === 'invocar') {
            invocarDesafinadosBoss(landAlvo, b.fase === 2 ? 3 : 2);
          }
        }
      })
      .on('broadcast', { event: 'bossHit' }, ({ payload }: { payload: any }) => {
        if (!payload) return;
        const landAlvo: LandId = typeof payload.landId === 'string' && ehLandComBoss(payload.landId) ? payload.landId : CENA_BOSS;
        if (landAlvo === 'land_picos' && (payload.raidId || null) !== raidAtivaId) return;
        const b = bossesPorLand[landAlvo];
        if (b.morto) return;
        const arena = obterJogadoresNaAreaBoss(landAlvo);
        if (arena.length === 0 || arena[0].id !== meuId) return; // Só o dono aplica
        const dano = Math.max(1, Math.min(2500, Math.round(Number(payload.dano) || 0)));
        aplicarDanoNoBossComoDono(b, String(payload.de || ''), dano);
      })
      .on('broadcast', { event: 'bossMorto' }, ({ payload }: { payload: any }) => {
        if (!payload) return;
        const landAlvo: LandId = typeof payload.landId === 'string' && ehLandComBoss(payload.landId) ? payload.landId : CENA_BOSS;
        if (landAlvo === 'land_picos' && (payload.raidId || null) !== raidAtivaId) return;
        const b = bossesPorLand[landAlvo];
        const listaLand = BOSSES_POR_LAND[landAlvo];
        const runMorto = typeof payload.runMorto === 'number' && payload.runMorto >= 1 ? Math.floor(payload.runMorto) : b.run;
        const proximaRun = typeof payload.proximaRun === 'number' && payload.proximaRun >= 1 ? Math.floor(payload.proximaRun) : runMorto + 1;
        b.morto = true;
        b.hp = 0;
        b.run = proximaRun;
        b.respawn = b.raidId ? (30 - obterAgendaMusical().minuto) * 60 + 5 : BOSS_RESPAWN_SEG;
        b.ultimoAtaqueEm = performance.now();
        b.ataque = 'idle';
        limparProjeteisBoss(b);
        if (typeof payload.proximoIdx === 'number' && listaLand.length > 0) {
          b.bossIdx = ((payload.proximoIdx % listaLand.length) + listaLand.length) % listaLand.length;
        }
        limparInvocadosBoss(landAlvo);
        const bxMorto = typeof payload.bossX === 'number' ? payload.bossX : b.x;
        const byMorto = typeof payload.bossY === 'number' ? payload.bossY : b.y;
        estourar(bxMorto, byMorto - 16, '#facc15', 20);
        const bossIdMorto = String(payload.bossId || obterBossDefPorLand(landAlvo, b.bossIdx).id);
        const nomeBoss = String(payload.bossNome || 'Boss');
        const partsLista: string[] = Array.isArray(payload.participantes) ? payload.participantes : [];
        const arena = obterArenaBoss(landAlvo);
        if (partsLista.includes(meuId)) {
          if (b.raidId) concederRecompensaRaid(b.raidId);
          else concederRecompensaBoss(landAlvo, bossIdMorto, nomeBoss, runMorto, bxMorto, byMorto);
        } else if (cena.id === landAlvo && Math.hypot(p.x - arena.x, p.y - arena.y) < RAIO_AREA_BOSS + 140) {
          mostrarAvisoRef.current(`${nomeBoss} (Run ${runMorto}) foi derrotado!`);
        }
      })
      .on('broadcast', { event: 'lote' }, ({ payload }: { payload: any }) => {
        if (!payload || typeof payload.lote_idx !== 'number') return;
        if (cena.id === 'land_bosque') {
          void recarregarLotes();
        } else {
          ultimoRefreshLotes = 0;
        }
      })
      .on('broadcast', { event: 'chat' }, ({ payload }: { payload: any }) => {
        if (!payload || payload.id === meuId || typeof payload.texto !== 'string') return;
        if (payload.cena && payload.cena !== cena.id) return;
        const limpo = limparTextoChat(payload.texto);
        if (!limpo) return;
        const deId = String(payload.id || '');
        const o = outros.get(deId);
        const nomeAutor = String(payload.nome || o?.nome || 'Músico').slice(0, 24);
        if (o) o.balao = { texto: limpo, ate: performance.now() + DURACAO_BALAO_MS, soGrupo: false };
        registrarMensagemChat(deId, nomeAutor, limpo, false);
      })
      .on('broadcast', { event: 'chatPt' }, ({ payload }: { payload: any }) => {
        if (!payload || payload.id === meuId || typeof payload.texto !== 'string') return;
        if (!grupoId || payload.grupoId !== grupoId) return;
        const limpo = limparTextoChat(payload.texto);
        if (!limpo) return;
        const deId = String(payload.id || '');
        const o = outros.get(deId);
        const nomeAutor = String(payload.nome || o?.nome || 'Músico').slice(0, 24);
        if (o) o.balao = { texto: limpo, ate: performance.now() + DURACAO_BALAO_MS, soGrupo: true };
        registrarMensagemChat(deId, nomeAutor, limpo, true);
      })
      .subscribe();

    if (cena.id === 'land_bosque' || indiceCasa(cena.id) !== null) {
      void recarregarLotes();
    }

    const enviarConstrucoesAgora = async (loteIdx: number) => {
      if (debounceSalvarLoteTimer) {
        window.clearTimeout(debounceSalvarLoteTimer);
        debounceSalvarLoteTimer = null;
      }
      const lote = lotesBosque.get(loteIdx);
      if (!lote) {
        pendenteSalvarConstrucoes = false;
        return;
      }
      setStatusSalvoLote('salvando');
      const res = await salvarConstrucoesServidor(lote.construcoes);
      if (res.ok) {
        pendenteSalvarConstrucoes = false;
        setStatusSalvoLote('salvo');
        canal.send({ type: 'broadcast', event: 'lote', payload: { lote_idx: loteIdx } });
      } else {
        setStatusSalvoLote('erro');
        mostrarAvisoRef.current((res as { erro: string }).erro);
      }
    };

    const agendarSalvarConstrucoes = (loteIdx: number) => {
      pendenteSalvarConstrucoes = true;
      setStatusSalvoLote('pendente');
      if (debounceSalvarLoteTimer) window.clearTimeout(debounceSalvarLoteTimer);
      debounceSalvarLoteTimer = window.setTimeout(() => {
        void enviarConstrucoesAgora(loteIdx);
      }, 2000);
    };

    const comprarLote = async (idx: number) => {
      if (ocupadoLoteLocal) return;
      if (est.coins < PRECO_COMPRA_LOTE) {
        mostrarAvisoRef.current(`Moedas insuficientes! Você precisa de ${PRECO_COMPRA_LOTE.toLocaleString('pt-BR')} moedas.`);
        return;
      }
      ocupadoLoteLocal = true;
      setOcupadoLote(true);
      try {
        const res = await comprarLoteServidor(idx);
        if (!res.ok) {
          const falha = res as { erro: string; status: number; loteExistente?: number };
          mostrarAvisoRef.current(falha.erro);
          if (falha.loteExistente !== undefined || falha.status === 409) {
            void recarregarLotes();
          }
          return;
        }
        est.coins = Math.max(0, est.coins - PRECO_COMPRA_LOTE);
        lotesBosque.set(idx, res.lote);
        if (res.lote.dono) {
          meuDonoRankingRef.current = res.lote.dono;
          salvarMeuDono(res.lote.dono);
        }
        reconstruirColisaoLotes();
        salvar();
        atualizarHudAgora();
        canal.send({ type: 'broadcast', event: 'lote', payload: { lote_idx: idx } });
        estourar(p.x, p.y - 10, '#4ade80', 18);
        mostrarAvisoRef.current(`Parabéns! Você comprou o Lote #${idx + 1}!`);
        emitirAcaoTutorial('comprar_lote');
      } finally {
        ocupadoLoteLocal = false;
        setOcupadoLote(false);
      }
    };

    const expandirLote = async () => {
      if (ocupadoLoteLocal) return;
      const meu = obterMeuLoteAtual();
      if (!meu) {
        mostrarAvisoRef.current('Você ainda não possui um lote.');
        return;
      }
      const preco = precoProximaExpansao(meu.tamanho);
      if (preco === null) {
        mostrarAvisoRef.current('Seu lote já está no tamanho máximo (4/4)!');
        return;
      }
      if (est.coins < preco) {
        mostrarAvisoRef.current(`Moedas insuficientes! Expandir custa ${preco.toLocaleString('pt-BR')} moedas.`);
        return;
      }
      ocupadoLoteLocal = true;
      setOcupadoLote(true);
      try {
        const res = await expandirLoteServidor();
        if (!res.ok) {
          mostrarAvisoRef.current((res as { erro: string }).erro);
          return;
        }
        est.coins = Math.max(0, est.coins - preco);
        meu.tamanho = res.tamanho;
        lotesBosque.set(meu.lote_idx, { ...meu });
        reconstruirColisaoLotes();
        salvar();
        atualizarHudAgora();
        if (modoConstruirRef.current && loteConstruindoIdx === meu.lote_idx) {
          setInfoConstruir({
            loteIdx: meu.lote_idx,
            tamanho: res.tamanho,
            casa: lerCasa(meu),
            totalPecas: normalizarConstrucoes(meu.construcoes).length,
          });
        }
        canal.send({ type: 'broadcast', event: 'lote', payload: { lote_idx: meu.lote_idx } });
        estourar(p.x, p.y - 10, '#facc15', 16);
        mostrarAvisoRef.current(`Lote #${meu.lote_idx + 1} expandido para tamanho ${res.tamanho}/4!`);
        emitirAcaoTutorial('expandir_lote');
      } finally {
        ocupadoLoteLocal = false;
        setOcupadoLote(false);
      }
    };

    const entrarModoConstruir = () => {
      if (cena.id !== 'land_bosque') return;
      const meu = obterMeuLoteAtual();
      if (!meu) {
        mostrarAvisoRef.current('Compre um lote primeiro para construir.');
        return;
      }
      loteConstruindoIdx = meu.lote_idx;
      celulaFocoConstrucao = null;
      setStatusSalvoLote(pendenteSalvarConstrucoes ? 'pendente' : 'salvo');
      setInfoConstruir({
        loteIdx: meu.lote_idx,
        tamanho: meu.tamanho,
        casa: lerCasa(meu),
        totalPecas: normalizarConstrucoes(meu.construcoes).length,
      });
      setModoConstruir(true);
      emitirAcaoTutorial('abrir_construcao');
    };

    const sairModoConstruir = () => {
      const idxAtual = loteConstruindoIdx;
      loteConstruindoIdx = null;
      celulaFocoConstrucao = null;
      setModoConstruir(false);
      setInfoConstruir(null);
      if (pendenteSalvarConstrucoes && idxAtual !== null) {
        void enviarConstrucoesAgora(idxAtual);
      }
    };

    const persistirCasa = async (lote: LoteServidor, novo: CasaEstado, aposSalvar?: () => void) => {
      if (ocupadoLoteLocal) return;
      ocupadoLoteLocal = true;
      setOcupadoLote(true);
      setStatusSalvoLote('salvando');
      try {
        const res = await salvarConstrucoesServidor([novo]);
        if (!res.ok) {
          setStatusSalvoLote('erro');
          mostrarAvisoRef.current((res as { erro: string }).erro);
          return;
        }
        lote.construcoes = [novo];
        lotesBosque.set(lote.lote_idx, { ...lote });
        reconstruirColisaoLotes();
        aposSalvar?.();
        setInfoConstruir({ loteIdx: lote.lote_idx, tamanho: lote.tamanho, casa: novo, totalPecas: 0 });
        setStatusSalvoLote('salvo');
        salvar();
        atualizarHudAgora();
        canal.send({ type: 'broadcast', event: 'lote', payload: { lote_idx: lote.lote_idx } });
      } finally {
        ocupadoLoteLocal = false;
        setOcupadoLote(false);
      }
    };

    const iniciarEtapaCasa = () => {
      const lote = obterMeuLoteAtual();
      if (!lote || ocupadoLoteLocal) return;
      const casa = casaAtual(lerCasa(lote));
      const listaEtapas = etapasCasa(lote.tamanho);
      if (casa.etapaEmAndamento || casa.etapa >= listaEtapas.length) return;
      const def = listaEtapas[casa.etapa];
      if (!temRecursos(est.recursos, def.custo)) {
        mostrarAvisoRef.current('Recursos insuficientes. Use Coletar para juntar materiais.');
        return;
      }
      const inicio = new Date();
      const novo: CasaEstado = { ...casa, etapaEmAndamento: casa.etapa + 1, inicio: inicio.toISOString(), fim: new Date(inicio.getTime() + def.minutos * 60_000).toISOString() };
      void persistirCasa(lote, novo, () => { est.recursos = descontarRecursos(est.recursos, def.custo); emitirAcaoTutorial('iniciar_etapa'); });
    };

    const acelerarCasa = () => {
      const lote = obterMeuLoteAtual();
      if (!lote || ocupadoLoteLocal) return;
      const casa = lerCasa(lote);
      if (!casa.etapaEmAndamento || !casa.fim) return;
      const restante = Date.parse(casa.fim) - Date.now();
      if (restante <= 0) return;
      const custo = Math.ceil(restante / 300_000);
      if (est.clavesDouradas < custo) {
        mostrarAvisoRef.current('Claves douradas insuficientes.');
        return;
      }
      void persistirCasa(lote, { tipo: 'casa', etapa: casa.etapaEmAndamento, cor: casa.cor }, () => { est.clavesDouradas -= custo; });
    };

    const mudarCorCasa = (cor: string) => {
      const lote = obterMeuLoteAtual();
      if (!lote || ocupadoLoteLocal) return;
      const casa = lerCasa(lote);
      if (casa.cor === cor) return;
      void persistirCasa(lote, { ...casa, cor });
    };

    const entrarCasa = (idx: number) => {
      if (cena.id !== 'land_bosque' || trocaCenaCd > 0) return;
      const lote = lotesBosque.get(idx);
      if (!lote || casaAtual(lerCasa(lote)).etapa < 4) return;
      const pt = portaCasa(idx, tamCasaDe(lote));
      if (Math.hypot(p.x - pt.x, p.y - pt.y) > 36) return;
      irPara(`casa_${idx}`, lote);
      p.x = (Math.floor(cena.w / 2) + 0.5) * T;
      p.y = (cena.h - 2) * T - 3;
      p.dir = 2;
      trocaCenaCd = 0.65;
      limparEfeitosCena();
      enviar(performance.now(), true);
      atualizarHudAgora();
    };

    const ganharClaves = (qtd: number) => {
      est.clavesDouradas += Math.max(0, Math.floor(qtd));
      salvar(); atualizarHudAgora();
    };

    const entrarGoldLand = () => {
      delete estadosLand.land_gold;
      const eg = obterEstadoLand('land_gold');
      eg.monstros.length = 0; eg.baus.length = 0; eg.notas.length = 0; eg.nos.length = 0;
      gold = { tempo: 0, moedas: 0, abates: 0 }; goldSpawnT = 1.2; goldNum = 0;
      p.hp = statusComArma().hpMax;
      entrarEmLand('land_gold', performance.now());
    };
    const comprarClave = () => {
      if (est.coins < 50_000) { mostrarAvisoRef.current('Precisa de 50.000 moedas por clave dourada.'); return; }
      est.coins -= 50_000;
      ganharClaves(1);
      mostrarAvisoRef.current('Você comprou 1 clave dourada!');
    };

    const manipularBlocoConstrucao = (wx: number, wy: number) => {
      if (!modoConstruirRef.current || loteConstruindoIdx === null || cena.id !== 'land_bosque') return;
      const geo = LOTES_GEO[loteConstruindoIdx];
      const lote = lotesBosque.get(loteConstruindoIdx);
      if (!geo || !lote) return;
      const lx = Math.floor(wx / T) - geo.tx;
      const ly = Math.floor(wy / T) - geo.ty;
      const area = obterAreaConstruivel(loteConstruindoIdx, lote.tamanho);
      if (lx < area.off || lx >= area.off + area.lado || ly < area.off || ly >= area.off + area.lado) {
        return;
      }
      celulaFocoConstrucao = { x: lx, y: ly };
      const pecas: PecaConstruida[] = normalizarConstrucoes(lote.construcoes);
      const ferr = ferramentaRef.current;
      const centroBlocoX = (geo.tx + lx + 0.5) * T;
      const centroBlocoY = (geo.ty + ly + 0.5) * T;

      if (ferr === 'remover') {
        const ordemCamadas: ('teto' | 'meio' | 'piso')[] = ['teto', 'meio', 'piso'];
        let idxRem = -1;
        for (const cam of ordemCamadas) {
          idxRem = pecas.findIndex(pc => pc.x === lx && pc.y === ly && PECAS_MAPA[pc.t].camada === cam);
          if (idxRem !== -1) break;
        }
        if (idxRem === -1) return;
        const [removida] = pecas.splice(idxRem, 1);
        const reemb = calcularReembolsoRecursos(PECAS_MAPA[removida.t].custo);
        est.recursos = somarRecursos(est.recursos, reemb);
        lote.construcoes = pecas;
        lotesBosque.set(lote.lote_idx, { ...lote });
        reconstruirColisaoLotes();
        estourar(centroBlocoX, centroBlocoY, '#fca5a5', 6);
        salvar();
        atualizarHudAgora();
        setInfoConstruir({ loteIdx: lote.lote_idx, tamanho: lote.tamanho, casa: lerCasa(lote), totalPecas: pecas.length });
        agendarSalvarConstrucoes(lote.lote_idx);
        return;
      }

      const def = PECAS_MAPA[ferr];
      const idxMesmo = pecas.findIndex(pc => pc.x === lx && pc.y === ly && pc.t === ferr);
      if (idxMesmo !== -1) {
        // Tocar na mesma peça remove e devolve parte dos recursos
        pecas.splice(idxMesmo, 1);
        const reemb = calcularReembolsoRecursos(def.custo);
        est.recursos = somarRecursos(est.recursos, reemb);
        lote.construcoes = pecas;
        lotesBosque.set(lote.lote_idx, { ...lote });
        reconstruirColisaoLotes();
        estourar(centroBlocoX, centroBlocoY, '#fde68a', 5);
        salvar();
        atualizarHudAgora();
        setInfoConstruir({ loteIdx: lote.lote_idx, tamanho: lote.tamanho, casa: lerCasa(lote), totalPecas: pecas.length });
        agendarSalvarConstrucoes(lote.lote_idx);
        return;
      }

      // Evita travar o próprio jogador dentro de um bloco sólido
      if (def.solida) {
        const pTx = Math.floor(p.x / T);
        const pTy = Math.floor(p.y / T);
        if (pTx === geo.tx + lx && pTy === geo.ty + ly) {
          mostrarAvisoRef.current('Saia deste bloco antes de colocar uma peça sólida aqui.');
          return;
        }
      }

      const idxCamada = pecas.findIndex(
        pc => pc.x === lx && pc.y === ly && PECAS_MAPA[pc.t].camada === def.camada,
      );
      if (idxCamada === -1 && pecas.length >= MAX_PECAS_LOTE) {
        mostrarAvisoRef.current(`Limite de ${MAX_PECAS_LOTE} peças por lote atingido.`);
        return;
      }

      const reembAntigo: CustoRecursos =
        idxCamada !== -1 ? calcularReembolsoRecursos(PECAS_MAPA[pecas[idxCamada].t].custo) : {};
      const saldoPrevisto = somarRecursos(est.recursos, reembAntigo);
      if (!temRecursos(saldoPrevisto, def.custo)) {
        mostrarAvisoRef.current('Recursos insuficientes! Colete madeira, pedra, ferro ou cristal.');
        return;
      }

      if (idxCamada !== -1) pecas.splice(idxCamada, 1);
      est.recursos = descontarRecursos(saldoPrevisto, def.custo);
      pecas.push({ x: lx, y: ly, t: ferr });
      lote.construcoes = pecas;
      lotesBosque.set(lote.lote_idx, { ...lote });
      reconstruirColisaoLotes();
      estourar(centroBlocoX, centroBlocoY, '#4ade80', 6);
      salvar();
      atualizarHudAgora();
      setInfoConstruir({ loteIdx: lote.lote_idx, tamanho: lote.tamanho, casa: lerCasa(lote), totalPecas: pecas.length });
      agendarSalvarConstrucoes(lote.lote_idx);
    };

    const desenharOutros = (ents: { y: number; d: () => void }[], agora: number, dt: number, camX: number, camY: number) => {
      outros.forEach((o, id) => {
        if (agora - o.visto > 9500) {
          outros.delete(id);
          removerDoGrupoLocal(id);
          return;
        }
        // Online econômico: só processa e desenha jogadores da mesma cena
        if (o.cena !== cena.id) return;
        // suaviza o movimento; se ficou muito longe (teleporte/troca de cena), pula direto
        if (Math.hypot(o.tx - o.x, o.ty - o.y) > 120) { o.x = o.tx; o.y = o.ty; }
        // previsão: adianta o alvo pela velocidade (até ~120ms após a última posição) para não ficar para trás
        const idade = o.ultimaPosEm ? Math.min(0.12, (agora - o.ultimaPosEm) / 1000) : 0;
        const alvoX = o.tx + (o.vx || 0) * idade, alvoY = o.ty + (o.vy || 0) * idade;
        o.x += (alvoX - o.x) * Math.min(1, dt * 16);
        o.y += (alvoY - o.y) * Math.min(1, dt * 16);
        const andando = Math.hypot(o.tx - o.x, o.ty - o.y) > .5;
        if (andando) o.passo += dt * 12;
        if (o.x < camX - 30 || o.x > camX + VW + 30 || o.y < camY - 30 || o.y > camY + VH + 46) return;
        const doGrupo = ehDoGrupo(id);
        ents.push({ y: o.y, d: () => {
          const passoO = andando ? o.passo : 0;
          const offCoroa = (o.aura === 1 ? 5 : 0) + 10; // +10: personagem Vaelmor maior
          desenharAuraBaseTop5(c, o.aura, o.x, o.y, agora);
          desenharMontaria(c, o.montaria, o.x, o.y, o.dir, o.passo);
          if (!desenharPersonagemLpc(c, o.visual, o.classe, o.x, o.y, o.dir, passoO)) desenharBoneco(c, o.visual, o.x, o.y, o.dir, passoO);
          desenharArmaNaMao(c, o.classe, o.arma, o.x, o.y, o.dir, passoO, false, 1, agora);
          desenharAuraTopoTop5(c, o.aura, o.x, o.y, agora);
          // barrinha de vida acima do nome
          const pctHp = Math.max(0, Math.min(1, o.hp / Math.max(1, o.hpMax)));
          c.fillStyle = '#1d120d';
          c.fillRect(o.x - 11, o.y - 42 - offCoroa, 22, 4);
          c.fillStyle = '#3b1c1c';
          c.fillRect(o.x - 10, o.y - 41 - offCoroa, 20, 2);
          c.fillStyle = pctHp > 0.5 ? '#4ade80' : pctHp > 0.25 ? '#facc15' : '#f87171';
          c.fillRect(o.x - 10, o.y - 41 - offCoroa, Math.round(20 * pctHp), 2);
          // Marcador verde acima de membros do grupo
          if (doGrupo) {
            c.fillStyle = '#14532d';
            c.fillRect(o.x - 3, o.y - 47 - offCoroa, 6, 4);
            c.fillStyle = '#4ade80';
            c.fillRect(o.x - 2, o.y - 46 - offCoroa, 4, 2);
          }
          // Estrelas de boss acima da cabeça (discreto)
          if (o.titulo) {
            const stTxt = o.titulo;
            c.font = 'bold 5.5px sans-serif';
            c.textAlign = 'center';
            const stW = c.measureText(stTxt).width + 6;
            const stY = o.y - (doGrupo ? 55 : 50) - offCoroa;
            c.fillStyle = 'rgba(24,14,34,0.82)';
            c.fillRect(o.x - stW / 2, stY, stW, 7);
            c.fillStyle = '#fde047';
            c.fillText(stTxt, o.x, stY + 5.5);
          }
          // placa com nome (verde se for do grupo, azul para outros online)
          c.font = 'bold 6px sans-serif'; c.textAlign = 'center';
          const tw = c.measureText(o.nome).width + 10;
          if (doGrupo) {
            c.fillStyle = 'rgba(21,128,61,.92)'; c.fillRect(o.x - tw / 2, o.y - 36 - offCoroa, tw, 8);
            c.fillStyle = '#86efac'; c.fillRect(o.x - tw / 2, o.y - 28 - offCoroa, tw, 1);
            c.fillStyle = '#bbf7d0'; c.fillRect(o.x - tw / 2 + 2, o.y - 33 - offCoroa, 2, 2);
          } else {
            c.fillStyle = 'rgba(21,101,192,.85)'; c.fillRect(o.x - tw / 2, o.y - 36 - offCoroa, tw, 8);
            c.fillStyle = '#7CFC9A'; c.fillRect(o.x - tw / 2 + 2, o.y - 33 - offCoroa, 2, 2);
          }
          c.fillStyle = '#fff'; c.fillText(o.nome, o.x + 2, o.y - 30 - offCoroa);
        } });
      });
    };

    const rolarDano = (mult = 1) => {
      const st = statusComArma();
      const crit = Math.random() < st.chanceCrit;
      const dano = Math.max(1, Math.round(st.danoBase * mult * (crit ? 1.6 : 1)));
      return { dano, crit };
    };

    const ganharItemRaid = (x: number, y: number, avisoTela = false) => {
      const id = sortearItemRaid();
      est.itensRaid[id] = (est.itensRaid[id] || 0) + 1;
      const info = ITENS_RAID_MAPA[id];
      textos.push({ x, y: y - 34, txt: `+1 ${info.nomeCurto}!`, cor: info.cor, vida: 1.5 });
      estourar(x, y - 10, info.cor, 10);
      if (avisoTela) mostrarAvisoRef.current(`Você encontrou: ${info.nome}!`);
      salvar();
    };

    const detonarCogumelo = (m: Monstro) => {
      if (m.explodiu) return;
      m.explodiu = true;
      estourar(m.x, m.y - 6, '#a3e635', 14);
      estourar(m.x, m.y - 6, '#facc15', 8);
      if (p.inv <= 0 && p.dashT <= 0) {
        const dist = Math.hypot(p.x - m.x, p.y - m.y);
        if (dist <= 34) {
          const danoExp = aplicarDefesa(Math.max(4, Math.round(m.danoBase * 1.18)));
          p.hp -= danoExp;
          p.inv = 0.75;
          p.lento = Math.max(p.lento, 1.4);
          const d = Math.max(1, dist);
          p.kbVx = ((p.x - m.x) / d) * 110;
          p.kbVy = ((p.y - m.y) / d) * 110;
          textos.push({ x: p.x, y: p.y - 30, txt: `-${danoExp}`, cor: '#ef4444', vida: 0.85, tam: 11, dano: true });
        }
      }
    };

    const danoEm = (
      m: Monstro,
      dano: number,
      crit = false,
      opcoes?: { empurrao?: number; origemX?: number; origemY?: number; atordoar?: number; lento?: number },
    ) => {
      if (m.morto) return;
      m.hp -= dano;
      m.hit = .15;
      m.barraVidaT = 4.5;
      if (m.landId && (m.guardaBoss || m.invocadoBoss || estaNaArenaBossLand(m.x, m.y, 70, m.landId))) {
        alertarGuardasArena(m.landId, 16);
      }
      if (opcoes?.atordoar) m.atordoado = Math.max(m.atordoado, opcoes.atordoar);
      if (opcoes?.lento) m.lento = Math.max(m.lento, opcoes.lento);
      if (opcoes?.empurrao) {
        const ox = opcoes.origemX ?? p.x;
        const oy = opcoes.origemY ?? p.y;
        const dx = m.x - ox, dy = m.y - oy;
        const d = Math.hypot(dx, dy) || 1;
        const nx = m.x + (dx / d) * opcoes.empurrao;
        const ny = m.y + (dy / d) * opcoes.empurrao;
        if (okCena(nx, m.y)) m.x = nx;
        if (okCena(m.x, ny)) m.y = ny;
      }
      const defM = TIPOS_MONSTRO[m.tipo];
      const corClaro = m.paletaLand?.claro || defM?.corClaro || MONSTROS[m.cor].claro;
      const corBase = m.paletaLand?.cor || defM?.corBase || MONSTROS[m.cor].cor;
      estourar(m.x, m.y - 8, crit ? '#ffe066' : corClaro, crit ? 8 : 5);
      textos.push({
        x: m.x,
        y: m.y - 20,
        txt: crit ? `${dano}!` : String(dano),
        cor: crit ? '#fde047' : '#ffffff',
        vida: crit ? 0.92 : 0.72,
        tam: crit ? 14 : 11,
        crit,
        dano: true,
      });
      if (m.hp <= 0) {
        m.morto = 1;
        if (m.tipo === 'cogumelo_tambor' && !m.explodiu) {
          detonarCogumelo(m);
        }
        estourar(m.x, m.y - 8, m.elite ? '#facc15' : corBase, m.elite ? 20 : 14);
        const xpGanho = m.xpBase;
        const coinsGanho = Math.max(1, Math.round(m.coinsBase * (0.9 + Math.random() * 0.25)));
        if (m.dourado) {
          if (gold) { gold.moedas += coinsGanho; gold.abates++; }
          ganhar(0, coinsGanho, m.x, m.y, m.elite ? ' ★' : '');
          return;
        }
        acumularProgresso({ kills: 1 });
        ganhar(xpGanho, coinsGanho, m.x, m.y, m.elite ? ' ★' : '');
        enviarXpGrupo(Math.round(xpGanho * 0.7), Math.round(coinsGanho * 0.5), m.x, m.y);
        const dropRec = m.cofreMaestro ? null : sortearDropRecursoMonstro(m.landId, m.regiao, m.elite);
        if (dropRec) {
          ganharRecursos({ [dropRec.tipo]: dropRec.qtd }, m.x + 10, m.y - 10);
        }
        const chance = m.cofreMaestro ? 0 : m.chanceRaid + (noiteAtual ? 0.08 : 0);
        if (Math.random() < chance) {
          ganharItemRaid(m.x, m.y, m.elite);
        }
        if (m.elite && m.landId && ehLandComBoss(m.landId) && Math.random() < 0.08) {
          const armaElite = sortearDropArmaBoss(m.landId, est.classe);
          if (armaElite) {
            const msg = concederArmaDropada(armaElite, m.x, m.y);
            mostrarAvisoRef.current(`★ Elite derrotado! ${msg}`);
            salvar();
            atualizarHudAgora();
          }
        }
        dispararMissaoRef.current({ tipo: 'matou_monstro' });
      }
    };

    const acertarArea = (
      cx: number,
      cy: number,
      raio: number,
      multDano: number,
      opcoes?: { empurrao?: number; atordoar?: number; lento?: number; origemX?: number; origemY?: number },
    ) => {
      obterMonstrosAtuais().forEach(m => {
        if (!m.morto && Math.hypot(m.x - cx, m.y - 8 - cy) <= raio) {
          const { dano, crit } = rolarDano(multDano);
          danoEm(m, dano, crit, {
            empurrao: opcoes?.empurrao,
            origemX: opcoes?.origemX ?? cx,
            origemY: opcoes?.origemY ?? cy,
            atordoar: opcoes?.atordoar,
            lento: opcoes?.lento,
          });
        }
      });
      obterNosAtuais().forEach(no => {
        if (no.respawn <= 0 && Math.hypot(no.x - cx, no.y - 6 - cy) <= raio + 10) {
          golpearNoRecurso(no);
        }
      });
      const bossCena = obterBossDaCena(cena.id);
      if (bossCena && !bossCena.morto && Math.hypot(bossCena.x - cx, bossCena.y - 14 - cy) <= raio + BOSS_RAIO_HIT) {
        const { dano, crit } = rolarDano(multDano);
        acertarBossLocal(dano, crit);
      }
      if (!estaNaZonaSegura(cena.id)) {
        outros.forEach((o, id) => {
          if (o.cena !== cena.id || ehDoGrupo(id)) return;
          if (Math.min(Math.hypot(o.x - cx, o.y - 8 - cy), Math.hypot(o.tx - cx, o.ty - 8 - cy)) <= raio + 11) {
            const { dano, crit } = rolarDano(multDano);
            enviarHit(id, o, dano, crit, opcoes?.empurrao ?? 16, opcoes?.origemX ?? cx, opcoes?.origemY ?? cy);
          }
        });
      }
    };

    const acertarCone = (
      ox: number,
      oy: number,
      dirX: number,
      dirY: number,
      alcance: number,
      cosMin: number,
      multDano: number,
      empurrao: number,
    ) => {
      obterMonstrosAtuais().forEach(m => {
        if (m.morto) return;
        const dx = m.x - ox, dy = m.y - 8 - oy;
        const dist = Math.hypot(dx, dy);
        if (dist <= alcance && (dist < 10 || (dx * dirX + dy * dirY) / dist >= cosMin)) {
          const { dano, crit } = rolarDano(multDano);
          danoEm(m, dano, crit, { empurrao, origemX: ox, origemY: oy });
        }
      });
      obterNosAtuais().forEach(no => {
        if (no.respawn > 0) return;
        const dx = no.x - ox, dy = no.y - 6 - oy;
        const dist = Math.hypot(dx, dy);
        if (dist <= alcance + 10 && (dist < 12 || (dx * dirX + dy * dirY) / dist >= cosMin)) {
          golpearNoRecurso(no);
        }
      });
      const bossCena = obterBossDaCena(cena.id);
      if (bossCena && !bossCena.morto) {
        const dx = bossCena.x - ox, dy = bossCena.y - 14 - oy;
        const dist = Math.hypot(dx, dy);
        if (dist <= alcance + BOSS_RAIO_HIT && (dist < 16 || (dx * dirX + dy * dirY) / dist >= cosMin)) {
          const { dano, crit } = rolarDano(multDano);
          acertarBossLocal(dano, crit);
        }
      }
      if (!estaNaZonaSegura(cena.id)) {
        outros.forEach((o, id) => {
          if (o.cena !== cena.id || ehDoGrupo(id)) return;
          const dx = o.tx - ox, dy = o.ty - 8 - oy;
          const dist = Math.hypot(dx, dy);
          if (dist <= alcance + 6 && (dist < 10 || (dx * dirX + dy * dirY) / dist >= cosMin)) {
            const { dano, crit } = rolarDano(multDano);
            enviarHit(id, o, dano, crit, empurrao, ox, oy);
          }
        });
      }
    };

    const acertarRaio = (
      ox: number,
      oy: number,
      dirX: number,
      dirY: number,
      comp: number,
      larg: number,
      multDano: number,
      empurrao: number,
    ) => {
      const noRaio = (tx: number, ty: number, margem = 0) => {
        const rx = tx - ox, ry = ty - oy;
        const proj = rx * dirX + ry * dirY;
        if (proj < -6 || proj > comp) return false;
        const perp = Math.abs(rx * -dirY + ry * dirX);
        return perp <= larg + margem;
      };
      obterMonstrosAtuais().forEach(m => {
        if (!m.morto && noRaio(m.x, m.y - 8, 4)) {
          const { dano, crit } = rolarDano(multDano);
          danoEm(m, dano, crit, { empurrao, origemX: ox, origemY: oy });
        }
      });
      obterNosAtuais().forEach(no => {
        if (no.respawn <= 0 && noRaio(no.x, no.y - 6, 8)) {
          golpearNoRecurso(no);
        }
      });
      const bossCena = obterBossDaCena(cena.id);
      if (bossCena && !bossCena.morto && noRaio(bossCena.x, bossCena.y - 14, BOSS_RAIO_HIT)) {
        const { dano, crit } = rolarDano(multDano);
        acertarBossLocal(dano, crit);
      }
      if (!estaNaZonaSegura(cena.id)) {
        outros.forEach((o, id) => {
          if (o.cena !== cena.id || ehDoGrupo(id)) return;
          if (noRaio(o.tx, o.ty - 8, 6)) {
            const { dano, crit } = rolarDano(multDano);
            enviarHit(id, o, dano, crit, empurrao, ox, oy);
          }
        });
      }
    };

    const curarJogador = (pct: number, cor = '#4ade80') => {
      const st = statusComArma();
      const cura = Math.max(8, Math.round(st.hpMax * pct));
      p.hp = Math.min(st.hpMax, p.hp + cura);
      textos.push({ x: p.x, y: p.y - 30, txt: `+${cura} HP`, cor, vida: 1 });
      estourar(p.x, p.y - 10, cor, 10);
      enviar(performance.now(), true);
    };

    const usarSkill = (sk: SkillCatalogo, frente: readonly [number, number]) => {
      const fx = frente[0], fy = frente[1];
      const angBase = Math.atan2(fy, fx);
      enviarFx(sk.id, p.x, p.y, p.dir, sk.cor, fx, fy);

      switch (sk.id) {
        case 'arpejo': {
          [-0.25, 0, 0.25].forEach(off => {
            const a = angBase + off;
            const { dano, crit } = rolarDano(0.65);
            tiros.push({
              x: p.x,
              y: p.y - 10,
              vx: Math.cos(a) * 215,
              vy: Math.sin(a) * 215,
              vida: 0.72,
              dano,
              crit,
              cor: sk.corClaro,
              empurrao: 12,
              estilo: 'nota',
            });
          });
          break;
        }
        case 'batida_forte': {
          adicionarEfeito(criarEfeitoVisual('batida_forte', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarCone(p.x, p.y - 8, fx, fy, 58, 0.55, 1.45, 38);
          estourar(p.x + fx * 22, p.y - 8 + fy * 22, sk.corClaro, 10);
          break;
        }
        case 'solo_rasgado': {
          const { dano, crit } = rolarDano(1.15);
          tiros.push({
            x: p.x + fx * 6,
            y: p.y - 10 + fy * 6,
            vx: fx * 275,
            vy: fy * 275,
            vida: 0.72,
            dano,
            crit,
            cor: sk.cor,
            atravessa: true,
            empurrao: 16,
            acertados: new Set<object | string>(),
            estilo: 'raio',
          });
          break;
        }
        case 'distorcao': {
          zonas.push({
            x: p.x,
            y: p.y - 4,
            raio: 46,
            vida: 2.5,
            vidaMax: 2.5,
            tick: 0,
            intervalo: 0.45,
            multDano: 0.48,
            cor: sk.cor,
            tipo: 'distorcao',
          });
          estourar(p.x, p.y - 6, sk.corClaro, 10);
          break;
        }
        case 'slap': {
          adicionarEfeito(criarEfeitoVisual('slap', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x + fx * 18, p.y - 8 + fy * 18, 28, 1.35, { empurrao: 24, atordoar: 1.4, origemX: p.x, origemY: p.y });
          estourar(p.x + fx * 18, p.y - 8 + fy * 18, sk.corClaro, 8);
          break;
        }
        case 'grave_profundo': {
          adicionarEfeito(criarEfeitoVisual('grave_profundo', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 76, 1.4, { empurrao: 36, origemX: p.x, origemY: p.y });
          estourar(p.x, p.y - 8, sk.corClaro, 12);
          break;
        }
        case 'escala_ascendente': {
          for (let i = 0; i < 4; i++) {
            const { dano, crit } = rolarDano(0.55);
            tiros.push({
              x: p.x + fx * (4 + i * 10),
              y: p.y - 10 + fy * (4 + i * 10),
              vx: fx * 225,
              vy: fy * 225,
              vida: 0.65 + i * 0.06,
              dano,
              crit,
              cor: i % 2 === 0 ? '#e0f2fe' : sk.corClaro,
              empurrao: 10,
              estilo: 'tecla',
            });
          }
          break;
        }
        case 'acorde_maior': {
          adicionarEfeito(criarEfeitoVisual('acorde_maior', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 56, 1.2, { empurrao: 18, origemX: p.x, origemY: p.y });
          curarJogador(0.22, '#4ade80');
          break;
        }
        case 'agudo': {
          adicionarEfeito(criarEfeitoVisual('agudo', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarRaio(p.x, p.y - 10, fx, fy, 118, 14, 1.25, 18);
          estourar(p.x + fx * 30, p.y - 10 + fy * 30, sk.corClaro, 8);
          break;
        }
        case 'vibrato': {
          zonas.push({
            x: p.x,
            y: p.y - 6,
            raio: 62,
            vida: 2.4,
            vidaMax: 2.4,
            tick: 0,
            intervalo: 0.6,
            multDano: 0.38,
            cor: sk.cor,
            tipo: 'vibrato',
            segueJogador: true,
          });
          estourar(p.x, p.y - 8, sk.corClaro, 10);
          break;
        }
        case 'rufo': {
          rajadas.push({ tipo: 'rufo', restantes: 4, timer: 0, intervalo: 0.11, dirX: fx, dirY: fy });
          break;
        }
        case 'prato': {
          adicionarEfeito(criarEfeitoVisual('prato', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 62, 1.3, { empurrao: 20, atordoar: 1.7, origemX: p.x, origemY: p.y });
          estourar(p.x, p.y - 8, '#fef08a', 14);
          break;
        }
        case 'dedilhado': {
          rajadas.push({ tipo: 'dedilhado', restantes: 3, timer: 0, intervalo: 0.09, dirX: fx, dirY: fy });
          break;
        }
        case 'luau': {
          adicionarEfeito(criarEfeitoVisual('luau', p.x, p.y, p.dir, sk.cor, fx, fy));
          curarJogador(0.25, '#34d399');
          p.buffVel = 3.5;
          textos.push({ x: p.x, y: p.y - 42, txt: 'VELOCIDADE!', cor: '#5eead4', vida: 1.1 });
          break;
        }
        case 'nota': {
          const { dano, crit } = rolarDano(1);
          tiros.push({
            x: p.x,
            y: p.y - 10,
            vx: fx * 210,
            vy: fy * 210,
            vida: 0.9,
            dano,
            crit,
            cor: '#ffcc22',
            empurrao: 14,
            estilo: 'nota',
          });
          break;
        }
        // ===== NOVAS SKILLS DE ESPADA =====
        case 'corte_staccato': {
          adicionarEfeito(criarEfeitoVisual('corte_staccato', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarCone(p.x, p.y - 8, fx, fy, 52, 0.35, 1.35, 28);
          estourar(p.x + fx * 20, p.y - 8 + fy * 20, sk.corClaro, 9);
          break;
        }
        case 'laminas_oitava': {
          adicionarEfeito(criarEfeitoVisual('laminas_oitava', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 58, 1.45, { empurrao: 26, origemX: p.x, origemY: p.y });
          estourar(p.x, p.y - 8, sk.corClaro, 12);
          break;
        }
        case 'escudo_fermata': {
          adicionarEfeito(criarEfeitoVisual('escudo_fermata', p.x, p.y, p.dir, sk.cor, fx, fy));
          curarJogador(0.32, '#34d399');
          acertarArea(p.x, p.y - 8, 56, 0.85, { empurrao: 40, origemX: p.x, origemY: p.y });
          break;
        }
        case 'golpe_fortissimo': {
          adicionarEfeito(criarEfeitoVisual('golpe_fortissimo', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x + fx * 24, p.y - 8 + fy * 24, 38, 1.85, { empurrao: 30, atordoar: 1.5, origemX: p.x, origemY: p.y });
          estourar(p.x + fx * 24, p.y - 8 + fy * 24, sk.corClaro, 12);
          break;
        }
        case 'tempestade_clave': {
          adicionarEfeito(criarEfeitoVisual('tempestade_clave', p.x, p.y, p.dir, sk.cor, fx, fy));
          for (let i = 0; i < 8; i++) {
            const a = i * (Math.PI / 4);
            const { dano, crit } = rolarDano(0.95);
            tiros.push({
              x: p.x,
              y: p.y - 10,
              vx: Math.cos(a) * 225,
              vy: Math.sin(a) * 225,
              vida: 0.65,
              dano,
              crit,
              cor: sk.corClaro,
              empurrao: 16,
              estilo: 'nota',
            });
          }
          break;
        }
        // ===== NOVAS SKILLS DE ARCO =====
        case 'flecha_harmonica': {
          const { dano, crit } = rolarDano(1.3);
          tiros.push({
            x: p.x + fx * 6,
            y: p.y - 10 + fy * 6,
            vx: fx * 300,
            vy: fy * 300,
            vida: 0.72,
            dano,
            crit,
            cor: sk.corClaro,
            atravessa: true,
            empurrao: 18,
            acertados: new Set<object | string>(),
            estilo: 'flecha',
          });
          break;
        }
        case 'chuva_notas': {
          [-0.36, -0.18, 0, 0.18, 0.36].forEach(off => {
            const a = angBase + off;
            const { dano, crit } = rolarDano(0.68);
            tiros.push({
              x: p.x,
              y: p.y - 10,
              vx: Math.cos(a) * 255,
              vy: Math.sin(a) * 255,
              vida: 0.68,
              dano,
              crit,
              cor: sk.corClaro,
              empurrao: 12,
              estilo: 'flecha',
            });
          });
          break;
        }
        case 'armadilha_acorde': {
          zonas.push({
            x: p.x + fx * 28,
            y: p.y - 4 + fy * 28,
            raio: 50,
            vida: 3.0,
            vidaMax: 3.0,
            tick: 0,
            intervalo: 0.5,
            multDano: 0.52,
            cor: sk.cor,
            tipo: 'armadilha_acorde',
          });
          estourar(p.x + fx * 28, p.y - 6 + fy * 28, sk.corClaro, 10);
          break;
        }
        case 'disparo_crescendo': {
          adicionarEfeito(criarEfeitoVisual('disparo_crescendo', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarRaio(p.x, p.y - 10, fx, fy, 145, 16, 1.9, 26);
          estourar(p.x + fx * 36, p.y - 10 + fy * 36, sk.corClaro, 12);
          break;
        }
        // ===== NOVAS SKILLS DE CAJADO =====
        case 'orbe_melodia': {
          [-0.24, 0, 0.24].forEach(off => {
            const a = angBase + off;
            const { dano, crit } = rolarDano(0.8);
            tiros.push({
              x: p.x,
              y: p.y - 10,
              vx: Math.cos(a) * 210,
              vy: Math.sin(a) * 210,
              vida: 0.78,
              dano,
              crit,
              cor: sk.corClaro,
              empurrao: 12,
              estilo: 'energia',
              explodeRaio: 20,
            });
          });
          break;
        }
        case 'canto_curativo': {
          adicionarEfeito(criarEfeitoVisual('canto_curativo', p.x, p.y, p.dir, sk.cor, fx, fy));
          curarJogador(0.3, '#6ee7b7');
          p.buffVel = Math.max(p.buffVel, 4.0);
          textos.push({ x: p.x, y: p.y - 42, txt: 'CANTO ÁGIL!', cor: '#6ee7b7', vida: 1.1 });
          break;
        }
        case 'eco_arcano': {
          zonas.push({
            x: p.x + fx * 24,
            y: p.y - 4 + fy * 24,
            raio: 52,
            vida: 2.8,
            vidaMax: 2.8,
            tick: 0,
            intervalo: 0.45,
            multDano: 0.56,
            cor: sk.cor,
            tipo: 'eco_arcano',
          });
          estourar(p.x + fx * 24, p.y - 6 + fy * 24, sk.corClaro, 10);
          break;
        }
        case 'falsete_astral': {
          adicionarEfeito(criarEfeitoVisual('falsete_astral', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 66, 1.55, { empurrao: 30, atordoar: 1.5, origemX: p.x, origemY: p.y });
          estourar(p.x, p.y - 8, sk.corClaro, 12);
          break;
        }
        case 'coro_celestial': {
          adicionarEfeito(criarEfeitoVisual('coro_celestial', p.x, p.y, p.dir, sk.cor, fx, fy));
          curarJogador(0.18, '#fde047');
          for (let i = 0; i < 8; i++) {
            const a = i * (Math.PI / 4);
            const { dano, crit } = rolarDano(0.95);
            tiros.push({
              x: p.x,
              y: p.y - 10,
              vx: Math.cos(a) * 200,
              vy: Math.sin(a) * 200,
              vida: 0.72,
              dano,
              crit,
              cor: sk.corClaro,
              empurrao: 16,
              estilo: 'energia',
              explodeRaio: 18,
            });
          }
          break;
        }
        // ===== NOVAS SKILLS DE MARTELO =====
        case 'impacto_bumbo': {
          adicionarEfeito(criarEfeitoVisual('impacto_bumbo', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x + fx * 20, p.y - 8 + fy * 20, 36, 1.5, { empurrao: 38, origemX: p.x, origemY: p.y });
          estourar(p.x + fx * 20, p.y - 8 + fy * 20, sk.corClaro, 10);
          break;
        }
        case 'batida_sismica': {
          adicionarEfeito(criarEfeitoVisual('batida_sismica', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarCone(p.x, p.y - 8, fx, fy, 64, 0.45, 1.55, 34);
          acertarArea(p.x + fx * 24, p.y - 8 + fy * 24, 34, 0.35, { atordoar: 1.3, origemX: p.x, origemY: p.y });
          estourar(p.x + fx * 24, p.y - 8 + fy * 24, sk.corClaro, 12);
          break;
        }
        case 'ritmo_ferro': {
          adicionarEfeito(criarEfeitoVisual('ritmo_ferro', p.x, p.y, p.dir, sk.cor, fx, fy));
          curarJogador(0.35, '#86efac');
          p.buffVel = Math.max(p.buffVel, 3.2);
          textos.push({ x: p.x, y: p.y - 42, txt: 'RITMO FIRME!', cor: '#86efac', vida: 1.1 });
          break;
        }
        case 'solo_trovao': {
          zonas.push({
            x: p.x,
            y: p.y - 6,
            raio: 58,
            vida: 2.8,
            vidaMax: 2.8,
            tick: 0,
            intervalo: 0.5,
            multDano: 0.58,
            cor: sk.cor,
            tipo: 'solo_trovao',
            segueJogador: true,
          });
          estourar(p.x, p.y - 8, sk.corClaro, 10);
          break;
        }
        case 'terremoto_compasso': {
          adicionarEfeito(criarEfeitoVisual('terremoto_compasso', p.x, p.y, p.dir, sk.cor, fx, fy));
          acertarArea(p.x, p.y - 8, 78, 2.05, { empurrao: 38, atordoar: 2.0, origemX: p.x, origemY: p.y });
          estourar(p.x, p.y - 8, '#fef08a', 16);
          break;
        }
        default: {
          // onda
          adicionarEfeito(criarEfeitoVisual('onda', p.x, p.y, p.dir, '#ff6b00', fx, fy));
          acertarArea(p.x, p.y - 8, 58, 1.5, { empurrao: 22, origemX: p.x, origemY: p.y });
          break;
        }
      }
    };

    let portalCidadePerto: PortalCidade | null = null;
    let portalPertoAtual: PortalPertoHud | null = null;
    let portaAtual: Predio | null = null;
    let npcAtual: Npc | null = null;
    let telaoPertoAtual: TelaoDef | null = null;
    let ultimaRegiaoId: RegiaoId = obterRegiao(p.x, p.y).id;

    const limparEfeitosCena = () => {
      p.dashT = 0;
      p.kbVx = 0;
      p.kbVy = 0;
      p.silenciado = 0;
      p.lento = 0;
      tiros.length = 0;
      tirosMonstro.length = 0;
      zonas.length = 0;
      rajadas.length = 0;
      efeitos.length = 0;
      rastros.length = 0;
      parts.length = 0;
      portaAtual = null;
      npcAtual = null;
      portalCidadePerto = null;
      portalPertoAtual = null;
      telaoPertoAtual = null;
      if (modoConstruirRef.current) sairModoConstruir();
      setPorta(null);
      setNpc(null);
      setPortalPerto(null);
      setTelaoPerto(null);
      setLotePerto(null);
    };

    const entrarEmLand = (landId: LandId, agora: number) => {
      const land = LANDS[landId];
      mostrarTransicaoRef.current(land.nome, land.cor);
      irPara(landId);
      p.x = land.spawnEntrada.x;
      p.y = land.spawnEntrada.y;
      p.dir = land.spawnEntrada.dir;
      trocaCenaCd = 0.85;
      limparEfeitosCena();
      obterEstadoLand(landId);
      if (land.zonaSegura) {
        void recarregarLotes();
        mostrarBannerRegiaoRef.current({
          nome: `${land.nome} · Residencial`,
          icone: land.icone,
          cor: land.cor,
        });
        mostrarAvisoRef.current(`${land.nome}: Zona segura residencial! Explore os 24 lotes.`);
      } else if (landId === 'land_gold') {
        mostrarBannerRegiaoRef.current({ nome: 'Gold Land · Evento', icone: 'moeda', cor: '#facc15' });
        mostrarAvisoRef.current('Gold Land: sobreviva o máximo que puder! Os monstros dourados só dão moedas e ficam cada vez mais fortes.');
      } else {
        mostrarBannerRegiaoRef.current({
          nome: `${land.nome} (${land.nivelTexto})`,
          icone: land.icone,
          cor: land.cor,
        });
        mostrarAvisoRef.current(
          `PVP LIGADO em ${land.nome}! (${land.nivelTexto}${land.bossNome ? ` · Boss ${land.bossNome}` : ''})`,
        );
        emitirAcaoTutorial('entrar_land');
        emitirAcaoTutorial('entrar_pvp');
      }
      enviar(agora, true);
      atualizarHudAgora();
    };

    const sairDeLandParaCidade = (origemLand: LandId, agora: number) => {
      const volta = obterVoltaCidadePara(origemLand);
      irPara('vila');
      p.x = volta.voltaX;
      p.y = volta.voltaY;
      p.dir = volta.voltaDir;
      trocaCenaCd = 0.85;
      limparEfeitosCena();
      ultimaRegiaoId = obterRegiao(p.x, p.y).id;
      mostrarBannerRegiaoRef.current({
        nome: 'Cidade Segura · Vila',
        icone: 'escudo',
        cor: '#4ade80',
      });
      enviar(agora, true);
      atualizarHudAgora();
    };

    const sairDeSalaParaCidade = (agora: number) => {
      const idxCasa = indiceCasa(cena.id);
      if (idxCasa !== null) {
        const lote = lotesBosque.get(idxCasa);
        const ptCasa = portaCasa(idxCasa, tamCasaDe(lote));
        irPara('land_bosque');
        p.x = ptCasa.x;
        p.y = ptCasa.y + 24;
        p.dir = 0;
        trocaCenaCd = 0.65;
        limparEfeitosCena();
        enviar(agora, true);
        atualizarHudAgora();
        return;
      }
      const pr = PREDIOS.find(q => q.id === cena.id);
      const pt = pr ? portaDe(pr) : PRACA;
      irPara('vila');
      // Nasce 24px abaixo da porta (fora do raio de 20px) + 0,65s de proteção contra nova troca
      p.x = pt.x;
      p.y = pt.y + 24;
      p.dir = 0;
      trocaCenaCd = 0.65;
      limparEfeitosCena();
      ultimaRegiaoId = obterRegiao(p.x, p.y).id;
      enviar(agora, true);
      atualizarHudAgora();
    };

    miniEstadoRef.current = () => {
      if (!portaisMiniCache.current || portaisMiniCache.current.cenaId !== cena.id) {
        const portais = cena.id === 'vila'
          ? PORTAIS_CIDADE.map(pt => ({ x: pt.tx * T, y: pt.ty * T, destino: LANDS[pt.destino].nome }))
          : ehLand(cena.id)
            ? [
              ...PORTAIS_LANDS.filter(pt => pt.origem === cena.id).map(pt => ({ x: pt.tx * T, y: pt.ty * T, destino: LANDS[pt.destino].nome })),
              { x: LANDS[cena.id].portalVolta.tx * T, y: LANDS[cena.id].portalVolta.ty * T, destino: 'Cidade' },
            ]
            : [];
        portaisMiniCache.current = { cenaId: cena.id, portais };
      }
      return ({
      cenaId: cena.id,
      mapa: cena.mapa,
      larguraPx: cena.w * T,
      alturaPx: cena.h * T,
      eu: { x: p.x, y: p.y },
      meuId,
      pertos: Array.from(outros.entries()).filter(([, o]) => o.cena === cena.id).map(([id, o]) => ({ id, x: o.x, y: o.y, grupo: ehDoGrupo(id) })),
      online: presenca,
      grupo: grupoMembros,
      portais: portaisMiniCache.current.portais,
    });
    };
    comandos.current = {
      entrar: (pr: Predio) => {
        if (trocaCenaCd > 0) return;
        const s = SALAS[pr.id];
        if (!s) return;
        irPara(pr.id);
        p.x = (s.w * T) / 2;
        p.y = (s.h - 2) * T + 2;
        p.dir = 2;
        trocaCenaCd = 0.65;
        limparEfeitosCena();
        dispararMissaoRef.current({ tipo: 'entrou_sala', salaId: pr.id });
        enviar(performance.now(), true);
        atualizarHudAgora();
      },
      entrarColiseu: () => {
        irPara('coliseu');
        p.x = 130;
        p.y = 205;
        p.dir = 3;
        limparEfeitosCena();
        enviar(performance.now(), true);
        atualizarHudAgora();
      },
      voltarColiseu: () => {
        const predio = PREDIOS.find(pr => pr.id === 'arena');
        if (!predio) return;
        const porta = portaDe(predio);
        irPara('vila');
        p.x = porta.x;
        p.y = porta.y + 22;
        p.dir = 0;
        p.hp = statusComArma().hpMax;
        trocaCenaCd = 0.85;
        limparEfeitosCena();
        salvarPos();
        enviar(performance.now(), true);
        atualizarHudAgora();
      },
      usarPortal: () => {
        if (trocaCenaCd > 0) return;
        const agora = performance.now();
        if (cena.id === 'vila' && portalCidadePerto) {
          entrarEmLand(portalCidadePerto.destino, agora);
        } else if (ehLand(cena.id)) {
          sairDeLandParaCidade(cena.id, agora);
        }
      },
      salvarPos,
      ganhar: (xp: number, coins: number) => {
        ganhar(xp, coins, p.x, p.y);
        atualizarHudAgora();
      },
      recompensaHistoria: (missao: MissaoHistoria) => {
        const rec = missao.recompensa;
        ganhar(rec.xp, rec.coins, p.x, p.y);
        const extras: string[] = [];
        if (rec.fragmentos && rec.fragmentos > 0) {
          adicionarFragmentosArmadura(rec.fragmentos, 0, 1);
          est.fragmentosArmadura = lerFragmentosArmadura().fragmentos;
          extras.push(`+${rec.fragmentos} fragmentos`);
        }
        if (rec.armaduraId) {
          const arm = obterArmaduraPorId(rec.armaduraId);
          adicionarArmadura(rec.armaduraId);
          const freshArm = lerJSON<Salvo>(CHAVE);
          if (Array.isArray(freshArm?.armadurasDesbloqueadas)) {
            est.armadurasDesbloqueadas = [...freshArm.armadurasDesbloqueadas];
          }
          if (arm) extras.push(`Armadura: ${arm.nome}`);
        }
        if (rec.armaRaridade) {
          const cl = est.classe || 'espada';
          const armaPremio = armasDaClasse(cl).find(a => a.raridade === rec.armaRaridade);
          if (armaPremio) {
            extras.push(concederArmaDropada(armaPremio, p.x, p.y));
          }
        }
        if (missao.capitulo === 7 && !obterMissaoHistoriaAtiva(historiaRef.current)) {
          if (concederMontaria('cervo_bossa')) extras.push(`Montaria: ${MONTARIAS.cervo_bossa.nome}`);
        }
        estourar(p.x, p.y - 12, '#fde047', 22);
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
        void enviarProgresso({ poder: poderNivelRef.current.poder, nivel: est.nivel, forcar: true });
        publicarFeed(
          `História Cap.${missao.capitulo}: +${rec.xp} XP · +${rec.coins} moedas${extras.length ? ` · ${extras.join(' · ')}` : ''}`,
          '#fde047',
        );
      },
      aplicarAtributos: (novos: Atributos, novosLivres: number) => {
        const antes = statusComArma();
        est.atributos = { ...novos };
        emitirAcaoTutorial('distribuir_atributo');
        est.pontosLivres = Math.max(0, novosLivres);
        const depois = statusComArma();
        if (depois.hpMax > antes.hpMax) p.hp += depois.hpMax - antes.hpMax;
        p.hp = Math.min(depois.hpMax, p.hp);
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
      },
      definirClasse: (cl: ClasseId) => {
        const prog = normalizarProgressoCombate(
          {
            classe: cl,
            armaEquipada: est.armaEquipada,
            armasDesbloqueadas: est.armasDesbloqueadas,
            skillsDesbloqueadas: est.skillsDesbloqueadas,
            skillsEquipadas: est.skillsEquipadas,
            itensRaid: est.itensRaid,
          },
          undefined,
          kitRef.current,
        );
        est.classe = prog.classe;
        est.armaEquipada = prog.armaEquipada;
        est.armasDesbloqueadas = [...prog.armasDesbloqueadas];
        est.skillsDesbloqueadas = [...prog.skillsDesbloqueadas];
        est.skillsEquipadas = prog.skillsEquipadas ? ([...prog.skillsEquipadas] as [string, string]) : undefined;
        const stNovo = statusComArma();
        p.hp = stNovo.hpMax;
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
        const info = CLASSES_INFO[cl];
        mostrarAvisoRef.current(`Classe escolhida: ${info.nome} (${info.armaNome})!`);
        emitirAcaoTutorial('escolher_classe');
      },
      desbloquearSkill: (sk: SkillCatalogo) => {
        if (est.skillsDesbloqueadas.includes(sk.id)) return;
        const req = verificarRequisitos(est.nivel, est.coins, est.itensRaid, sk.nivelMin, sk.moedas, sk.itensRaid);
        if (!req.ok) {
          mostrarAvisoRef.current('Faltam requisitos para desbloquear esta magia.');
          return;
        }
        est.coins = Math.max(0, est.coins - sk.moedas);
        est.itensRaid = descontarItensRaid(est.itensRaid, sk.itensRaid);
        est.skillsDesbloqueadas = [...est.skillsDesbloqueadas, sk.id];
        salvar();
        atualizarHudAgora();
        mostrarAvisoRef.current(`Magia aprendida: ${sk.nome}!`);
        emitirAcaoTutorial('desbloquear_magia');
      },
      equiparSkill: (skillId: string, slot: 0 | 1) => {
        if (!est.skillsDesbloqueadas.includes(skillId)) return;
        const atuais = obterSkillsEquipadasDef(est.classe, est.skillsEquipadas, kitRef.current);
        const novo: [string, string] = [atuais[0].id, atuais[1].id];
        const outroSlot: 0 | 1 = slot === 0 ? 1 : 0;
        if (novo[outroSlot] === skillId) {
          novo[outroSlot] = novo[slot];
        }
        novo[slot] = skillId;
        est.skillsEquipadas = novo;
        if (slot === 0) p.cd1 = 0;
        else p.cd2 = 0;
        salvar();
        atualizarHudAgora();
        mostrarAvisoRef.current(`Equipada no Botão ${slot + 1}!`);
        emitirAcaoTutorial('equipar_magia');
      },
      desbloquearArma: (arma: ArmaDef) => {
        if (est.armasDesbloqueadas.includes(arma.id)) return;
        const req = verificarRequisitos(est.nivel, est.coins, est.itensRaid, arma.nivelMin, arma.moedas, arma.itensRaid);
        if (!req.ok) {
          mostrarAvisoRef.current('Faltam requisitos para forjar esta arma.');
          return;
        }
        const antes = statusComArma();
        est.coins = Math.max(0, est.coins - arma.moedas);
        est.itensRaid = descontarItensRaid(est.itensRaid, arma.itensRaid);
        est.armasDesbloqueadas = [...est.armasDesbloqueadas, arma.id];
        est.armaEquipada = arma.id;
        const depois = statusComArma();
        if (depois.hpMax > antes.hpMax) p.hp += depois.hpMax - antes.hpMax;
        p.hp = Math.min(depois.hpMax, p.hp);
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
        mostrarAvisoRef.current(`Forjada e equipada: ${arma.nome}!`);
        emitirAcaoTutorial('forjar_arma');
      },
      equiparArma: (armaId: string) => {
        if (!est.armasDesbloqueadas.includes(armaId)) return;
        const antes = statusComArma();
        est.armaEquipada = armaId;
        const depois = statusComArma();
        if (depois.hpMax > antes.hpMax) p.hp += depois.hpMax - antes.hpMax;
        p.hp = Math.min(depois.hpMax, p.hp);
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
        const arma = obterArma(armaId, est.classe);
        if (arma) mostrarAvisoRef.current(`Arma equipada: ${arma.nome}!`);
        emitirAcaoTutorial('equipar_arma');
      },
      colocarMovel: (id: string) => {
        const lote = obterMeuLoteAtual();
        if (!lote || cena.id !== `casa_${lote.lote_idx}`) return;
        const casa = lerCasa(lote);
        const mx = Math.floor(p.x / T), my = Math.floor((p.y - 4) / T);
        const novos = [...(casa.moveis || []).filter(m => !(m.x === mx && m.y === my)), { id, x: mx, y: my }];
        void persistirCasa(lote, { ...casa, moveis: novos }, () => { setMeusMoveisCasa(novos); emitirAcaoTutorial('colocar_movel'); });
      },
      removerMovel: (indice: number) => {
        const lote = obterMeuLoteAtual();
        if (!lote) return;
        const casa = lerCasa(lote);
        const novos = (casa.moveis || []).filter((_, i) => i !== indice);
        void persistirCasa(lote, { ...casa, moveis: novos }, () => setMeusMoveisCasa(novos));
      },
      convidarGrupo: (alvoId: string) => {
        if (!alvoId || alvoId === meuId) return;
        if (grupoMembros.length >= MAX_MEMBROS_GRUPO) {
          mostrarAvisoRef.current('Seu grupo já está cheio (máx. 4).');
          return;
        }
        if (grupoMembros.includes(alvoId)) return;
        const gId = grupoId || meuId;
        const lista = grupoMembros.length > 0 ? [...grupoMembros] : [meuId];
        canal.send({
          type: 'broadcast',
          event: 'convite',
          payload: {
            de: meuId,
            deNome: meuNome,
            alvo: alvoId,
            grupoId: gId,
            membros: lista,
          },
        });
        convidadosMap.set(alvoId, performance.now());
        sincronizarGrupoUI();
        const nomeAlvo = outros.get(alvoId)?.nome || 'Músico';
        mostrarAvisoRef.current(`Convite enviado para ${nomeAlvo}!`);
      },
      aceitarConvite: () => {
        if (!conviteAtual) return;
        const conv = conviteAtual;
        conviteAtual = null;
        if (grupoId && grupoId !== conv.grupoId && grupoMembros.length > 1) {
          const rest = grupoMembros.filter(m => m !== meuId);
          canal.send({
            type: 'broadcast',
            event: 'pt',
            payload: { acao: 'sair', grupoId, de: meuId, deNome: meuNome, membros: rest.length > 1 ? rest : [] },
          });
        }
        const novaLista = Array.from(new Set([...conv.membros, meuId])).slice(0, MAX_MEMBROS_GRUPO);
        grupoId = conv.grupoId;
        grupoMembros = novaLista;
        canal.send({
          type: 'broadcast',
          event: 'pt',
          payload: { acao: 'aceitar', grupoId, de: meuId, deNome: meuNome, membros: novaLista },
        });
        sincronizarGrupoUI();
        mostrarAvisoRef.current(`Você entrou no grupo de ${conv.deNome}!`);
      },
      recusarConvite: () => {
        if (!conviteAtual) return;
        const conv = conviteAtual;
        conviteAtual = null;
        canal.send({
          type: 'broadcast',
          event: 'pt',
          payload: { acao: 'recusar', grupoId: conv.grupoId, de: meuId, deNome: meuNome, alvo: conv.de, membros: conv.membros },
        });
        sincronizarGrupoUI();
      },
      sairGrupo: () => {
        if (!grupoId && grupoMembros.length === 0) return;
        const gIdAnt = grupoId;
        const rest = grupoMembros.filter(m => m !== meuId);
        grupoId = null;
        grupoMembros = [];
        canal.send({
          type: 'broadcast',
          event: 'pt',
          payload: { acao: 'sair', grupoId: gIdAnt, de: meuId, deNome: meuNome, membros: rest.length > 1 ? rest : [] },
        });
        sincronizarGrupoUI();
        mostrarAvisoRef.current('Você saiu do grupo.');
      },
      comprarLote: (idx: number) => {
        void comprarLote(idx);
      },
      expandirLote: () => {
        void expandirLote();
      },
      iniciarEtapaCasa,
      acelerarCasa,
      corCasa: mudarCorCasa,
      entrarCasa,
      comprarClave,
      entrarGoldLand,
      ganharClaves,
      entrarModoConstruir,
      sairModoConstruir,
      toqueCanvas: (clientX: number, clientY: number) => {
        if (modalAbertoRef.current || VW <= 0 || VH <= 0) return;
        const rect = cv.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const u = (clientX - rect.left) / rect.width;
        const v = (clientY - rect.top) / rect.height;
        const wx = Math.round(ultimaCamX) + u * VW;
        const wy = Math.round(ultimaCamY) + v * VH;
        if (modoConstruirRef.current) return;
        if (cena.id === 'vila' || ehLand(cena.id)) {
          let melhor: NoRecurso | null = null;
          let menor = 26;
          for (const no of obterNosAtuais()) {
            if (no.respawn > 0 || no.hit > 0.08) continue;
            const dToque = Math.hypot(wx - no.x, wy - (no.y - 6));
            if (dToque < menor && Math.hypot(p.x - no.x, p.y - no.y) <= 72) {
              menor = dToque;
              melhor = no;
            }
          }
          if (melhor) {
            golpearNoRecurso(melhor);
          }
        }
      },
      comprarCosmetico: (item: ItemCosmetico) => {
        if (est.cosmeticos.includes(item.id)) return;
        if (est.coins < item.preco) {
          mostrarAvisoRef.current(`Moedas insuficientes! Precisa de ${item.preco.toLocaleString('pt-BR')} moedas.`);
          return;
        }
        est.coins = Math.max(0, est.coins - item.preco);
        est.cosmeticos = [...est.cosmeticos, item.id];
        visualRuntime = aplicarCosmeticoNoVisual(visualRuntime, item);
        setVisual({ ...visualRuntime });
        setVisualEquip({ ...visualRuntime });
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
        estourar(p.x, p.y - 12, '#facc15', 14);
        mostrarAvisoRef.current(`Comprado e equipado: ${item.nome}!`);
      },
      equiparCosmetico: (item: ItemCosmetico) => {
        if (!est.cosmeticos.includes(item.id)) return;
        visualRuntime = aplicarCosmeticoNoVisual(visualRuntime, item);
        setVisual({ ...visualRuntime });
        setVisualEquip({ ...visualRuntime });
        salvar();
        enviar(performance.now(), true);
        atualizarHudAgora();
        mostrarAvisoRef.current(`Equipado: ${item.nome}!`);
      },
      enviarChat: (textoBruto: string, soGrupo: boolean): boolean => {
        const agora = performance.now();
        if (agora - ultimoChatEm < 1000) {
          mostrarAvisoRef.current('Aguarde 1 segundo para enviar outra mensagem.');
          return false;
        }
        const limpo = limparTextoChat(textoBruto);
        if (!limpo) return false;
        ultimoChatEm = agora;
        const enviarGrupo = Boolean(soGrupo && grupoId && grupoMembros.length > 1);
        meuBalao = { texto: limpo, ate: agora + DURACAO_BALAO_MS, soGrupo: enviarGrupo };
        registrarMensagemChat(meuId, meuNome, limpo, enviarGrupo);
        if (enviarGrupo) {
          canal.send({
            type: 'broadcast',
            event: 'chatPt',
            payload: { id: meuId, nome: meuNome, texto: limpo, grupoId },
          });
        } else {
          canal.send({
            type: 'broadcast',
            event: 'chat',
            payload: { id: meuId, nome: meuNome, texto: limpo, cena: cena.id },
          });
        }
        return true;
      },
    };

    const npcsHistoriaRuntime = NPCS_HISTORIA.map(def => ({
      def,
      x: def.rota[0][0] * T + 8,
      y: def.rota[0][1] * T + 14,
      alvoIdx: def.rota.length > 1 ? 1 : 0,
      dir: 0,
      passo: 0,
      pausa: Math.random() * 1.6,
    }));

    const alvoTutorial = (): { x: number; y: number } | null => {
      const passo = passoTutorialAtual(missoesRef.current);
      const naV = cena.id === 'vila';
      const landT = obterLand(cena.id);
      const saida = () =>
        landT
          ? { x: landT.portalVolta.tx * T, y: landT.portalVolta.ty * T }
          : { x: (cena.w / 2) * T, y: (cena.h - 1) * T };
      if (!passo) {
        const histAtiva = obterMissaoHistoriaAtiva(historiaRef.current);
        if (!histAtiva) return null;
        if (!naV) return saida();
        const nh = npcsHistoriaRuntime.find(n => n.def.id === histAtiva.npcId);
        return nh ? { x: nh.x, y: nh.y } : null;
      }
      if (passo.id === 'tut_praca') return naV ? { x: PRACA.x, y: PRACA.y } : saida();
      if (passo.id === 'tut_professor') {
        if (cena.id === 'escola') {
          const prof = SALAS.escola.npcs[0];
          return prof ? { x: prof.x * T + 8, y: prof.y * T + 14 } : null;
        }
        if (!naV) return saida();
        const pr = PREDIOS.find(q => q.id === 'escola');
        return pr ? portaDe(pr) : null;
      }
      if (passo.id === 'tut_monstro') {
        if (!naV && !landT) return saida();
        if (naV) {
          const pasPantano = PASSAGENS_CIDADE.find(pas => pas.destino === 'land_pantano');
          if (pasPantano) {
            return {
              x: ((pasPantano.txMin + pasPantano.txMax) / 2) * T,
              y: ((pasPantano.tyMin + pasPantano.tyMax) / 2) * T,
            };
          }
        }
        let melhor: { x: number; y: number } | null = null, menor = Infinity;
        obterMonstrosAtuais().forEach(m => {
          if (m.morto) return;
          const d = Math.hypot(m.x - p.x, m.y - p.y);
          if (d < menor) { menor = d; melhor = { x: m.x, y: m.y }; }
        });
        return melhor;
      }
      if (passo.id === 'tut_ritmo') {
        if (cena.id === 'ritmo') {
          const n = SALAS.ritmo.npcs[0];
          return n ? { x: n.x * T + 8, y: n.y * T + 14 } : null;
        }
        if (!naV) return saida();
        const pr = PREDIOS.find(q => q.id === 'ritmo');
        return pr ? portaDe(pr) : null;
      }
      if (passo.id === 'tut_notas') {
        if (!naV && !landT) return saida();
        let melhor: { x: number; y: number } | null = null, menor = Infinity;
        obterNotasAtuais().forEach(nt => {
          if (nt.respawn > 0) return;
          const d = Math.hypot(nt.x - p.x, nt.y - p.y);
          if (d < menor) { menor = d; melhor = { x: nt.x, y: nt.y }; }
        });
        return melhor;
      }
      return null;
    };

    const mqX = MAESTRO_QUIZ.x * T + 8, mqY = MAESTRO_QUIZ.y * T + 14;
    const evX = NPC_EVENTOS.x * T + 8, evY = NPC_EVENTOS.y * T + 14;
    mostrarTransicaoRef.current('Accord Land · Vila Musical', '#ffcc22');
    let ultimo = performance.now(), acHud = 0, raf = 0, distAndada = 0, ultimoTutorialAndar = 0, tutorialSkill2Usada = false;
    const loop = (agora: number) => {
      if (arenaAtivaRef.current) {
        ultimo = agora;
        raf = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
      atualizarRaid(agora);
      const cicloReal = obterCicloDiaNoite();
      // Gold Land é sempre de dia (o ouro brilha)
      const ciclo = cena.id === 'land_gold' ? { ...cicloReal, ehNoite: false, alphaOverlay: 0, forcaLuz: 0 } : cicloReal;
      noiteAtual = ciclo.ehNoite;
      trocaCenaCd = Math.max(0, trocaCenaCd - dt);
      const pausado = modalAbertoRef.current || modoConstruirRef.current;
      if ((cena.id === 'land_bosque' || indiceCasa(cena.id) !== null) && agora - ultimoRefreshLotes > 30_000) {
        void recarregarLotes();
      }
      if (cena.id === 'land_bosque') {
        lotesBosque.forEach(lote => {
          const casa = lerCasa(lote);
          if (!casa.fim || !casa.etapaEmAndamento || Date.now() < Date.parse(casa.fim)) return;
          const chaveEtapa = `${lote.lote_idx}:${casa.fim}`;
          if (etapasConcluidasLocal.has(chaveEtapa)) return;
          etapasConcluidasLocal.add(chaveEtapa);
          reconstruirColisaoLotes();
        });
      }
      const st = statusComArma();
      const kitAtual = kitRef.current;
      const skillsEq = obterSkillsEquipadasDef(est.classe, est.skillsEquipadas, kitAtual);

      let mx = pausado ? 0 : joy.current.dx, my = pausado ? 0 : joy.current.dy;
      const k = teclas.current;
      if (!pausado) {
        if (k.ArrowLeft || k.a) mx = -1; if (k.ArrowRight || k.d) mx = 1;
        if (k.ArrowUp || k.w) my = -1; if (k.ArrowDown || k.s) my = 1;
      }
      const len = Math.hypot(mx, my);
      const frente = DIR_VETOR[p.dir] || DIR_VETOR[0];

      p.cd1 = Math.max(0, p.cd1 - dt);
      p.cd2 = Math.max(0, p.cd2 - dt);
      p.cdDash = Math.max(0, p.cdDash - dt);
      p.ataque = Math.max(0, p.ataque - dt);
      p.buffVel = Math.max(0, p.buffVel - dt);
      p.silenciado = Math.max(0, p.silenciado - dt);
      p.lento = Math.max(0, p.lento - dt);
      p.avisoSilencioCd = Math.max(0, p.avisoSilencioCd - dt);
      p.inv = Math.max(0, p.inv - dt);

      const emMapaAntes = cena.id === 'vila' || ehLand(cena.id);

 // Dash (botão Dash ou Shift) — ativo na cidade e em todas as Lands
      if (emMapaAntes && !pausado && (botoes.current.dash || k.Shift) && p.cdDash <= 0 && p.dashT <= 0) {
        const ddx = len > .15 ? mx / len : frente[0];
        const ddy = len > .15 ? my / len : frente[1];
        p.dashT = 0.15;
        p.dashVx = ddx * 400; // ~60px em 0.15s
        p.dashVy = ddy * 400;
        p.dashRastroCd = 0;
        p.cdDash = st.cdDash;
        p.dir = Math.abs(ddx) > Math.abs(ddy) ? (ddx < 0 ? 1 : 3) : (ddy < 0 ? 2 : 0);
        rastros.push({ x: p.x, y: p.y, vida: 0.18, vidaMax: 0.18 });
        estourar(p.x, p.y - 6, '#7dd3fc', 5);
        enviarFx('dash', p.x, p.y, p.dir, '#38bdf8', ddx, ddy);
        emitirAcaoTutorial('dash');
      }

      // Movimento (dash ou caminhada normal)
      const antX = p.x, antY = p.y;
      if (p.dashT > 0) {
        const passoDt = Math.min(dt, p.dashT);
        p.dashT = Math.max(0, p.dashT - dt);
        const sub = 2;
        for (let s = 0; s < sub; s++) {
          const nx = p.x + (p.dashVx * passoDt) / sub;
          const ny = p.y + (p.dashVy * passoDt) / sub;
          if (livre(nx - 5, p.y) && livre(nx + 5, p.y)) p.x = nx;
          if (livre(p.x - 5, ny) && livre(p.x + 5, ny)) p.y = ny;
        }
        p.dashRastroCd -= dt;
        if (p.dashRastroCd <= 0) {
          p.dashRastroCd = 0.032;
          rastros.push({ x: p.x, y: p.y, vida: 0.18, vidaMax: 0.18 });
        }
      } else if (len > .15) {
        const montadoForaCombate = Boolean(montariaAtivaRef.current && p.ataque <= 0 && p.inv <= 0 && p.lento <= 0);
        const velBase = st.velocidade * (montadoForaCombate ? 1.35 : 1) * (p.buffVel > 0 ? 1.38 : 1) * (p.lento > 0 ? 0.52 : 1);
        const vel = velBase * Math.min(1, len) / Math.max(1, len);
        const nx = p.x + mx * vel * dt, ny = p.y + my * vel * dt;
        if (livre(nx - 5, p.y) && livre(nx + 5, p.y)) p.x = nx;
        if (livre(p.x - 5, ny) && livre(p.x + 5, ny)) p.y = ny;
        p.passo += dt * (12 * (velBase / 88));
        p.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 1 : 3) : (my < 0 ? 2 : 0);
        ultimaDirecaoMira = [mx / len, my / len];
        if (p.buffVel > 0 && Math.random() < dt * 10 && parts.length < MAX_PARTS) {
          parts.push({ x: p.x, y: p.y - 4, vx: (Math.random() - .5) * 18, vy: -12, vida: 0.25, cor: '#5eead4', tam: 2 });
        }
      }
      // Empurrão recebido em PvP
      if (Math.hypot(p.kbVx, p.kbVy) > 4) {
        const nx = p.x + p.kbVx * dt, ny = p.y + p.kbVy * dt;
        if (livre(nx - 5, p.y) && livre(nx + 5, p.y)) p.x = nx;
        if (livre(p.x - 5, ny) && livre(p.x + 5, ny)) p.y = ny;
        const damp = Math.max(0, 1 - dt * 11);
        p.kbVx *= damp;
        p.kbVy *= damp;
      } else {
        p.kbVx = 0; p.kbVy = 0;
      }
      distAndada += Math.hypot(p.x - antX, p.y - antY);
      if (Math.hypot(p.x - antX, p.y - antY) > 0.1 && agora - ultimoTutorialAndar > 1000) { ultimoTutorialAndar = agora; emitirAcaoTutorial('andar'); }

      // passo 1 do tutorial: chegar na praça andando
      if (cena.id === 'vila' && missoesRef.current.tutorial.tut_praca.prog < 1 && distAndada >= 20 && Math.hypot(p.x - PRACA.x, p.y - PRACA.y) < 58) {
        dispararMissaoRef.current({ tipo: 'chegou_praca' });
      }
      // Saiu pela porta da sala: volta instantaneamente para a vila fora da área da porta
      if (cena.id !== 'vila' && !ehLand(cena.id) && trocaCenaCd <= 0 && p.y > (cena.h - 1) * T + 4) {
        sairDeSalaParaCidade(agora);
      }
      // Travessia a pé pelas estradas (Bosque/Pântano) ou por portal (Deserto/Picos), com proteção anti-loop trocaCenaCd
      if (!pausado && trocaCenaCd <= 0) {
        if (cena.id === 'vila') {
          const pas = detectarPassagemCidade(p.x, p.y);
          if (pas) {
            entrarEmLand(pas.destino, agora);
          } else {
            for (const pt of PORTAIS_CIDADE) {
              if (Math.hypot(p.x - pt.tx * T, p.y - pt.ty * T) < 14) {
                entrarEmLand(pt.destino, agora);
                break;
              }
            }
          }
        } else if (ehLand(cena.id)) {
          const lAtual = LANDS[cena.id];
          const portalLigacao = PORTAIS_LANDS.find(pt => pt.origem === cena.id && Math.hypot(p.x - pt.tx * T, p.y - pt.ty * T) < 14);
          if (portalLigacao) {
            entrarEmLand(portalLigacao.destino, agora);
          } else if (lAtual.acesso === 'estrada') {
            if (detectarSaidaEstradaLand(cena.id, p.x, p.y)) {
              sairDeLandParaCidade(cena.id, agora);
            }
          } else if (Math.hypot(p.x - lAtual.portalVolta.tx * T, p.y - lAtual.portalVolta.ty * T) < 14) {
            sairDeLandParaCidade(cena.id, agora);
          }
        }
      }

      // Flags de cena sempre atualizadas APÓS qualquer troca de cena neste frame!
      let naVila = cena.id === 'vila';
      let landAtual = obterLand(cena.id);
      let naLand = landAtual !== null;
      let emMapaAberto = naVila || naLand;
      let bossAtual = obterBossDaCena(cena.id);

      if (emMapaAberto && !pausado) {
        if ((botoes.current.atacar || k[' ']) && p.ataque <= 0) {
          emitirAcaoTutorial('atacar');
          const armaAtual = st.arma;
          const velArma = armaAtual?.velocidade || 1;
          const empExtra = st.bonusEmpurrao;
          const classeAtual = est.classe || 'espada';
          const alcanceArma = armaAtual?.alcance || (classeAtual === 'arco' ? 115 : classeAtual === 'cajado' ? 100 : 24);
          const alcanceBasico = classeAtual === 'martelo' ? alcanceArma + 18
            : classeAtual === 'espada' ? alcanceArma + 8 : alcanceArma;
          const [fx, fy] = mirar(alcanceBasico, mx, my);

          if (classeAtual === 'arco') {
            p.ataque = Math.max(0.22, 0.4 / velArma);
            const velFlecha = 265 * (0.9 + velArma * 0.1);
            const alcance = armaAtual?.alcance || 115;
            const { dano, crit } = rolarDano(0.95);
            tiros.push({
              x: p.x + fx * 6,
              y: p.y - 10 + fy * 6,
              vx: fx * velFlecha,
              vy: fy * velFlecha,
              vida: Math.max(0.32, alcance / velFlecha),
              dano,
              crit,
              cor: armaAtual?.cor || '#fde68a',
              empurrao: 10 + empExtra,
              estilo: 'flecha',
            });
            enviarFx('ataque_arco', p.x, p.y, p.dir, armaAtual?.cor || '#fde68a', fx, fy);
          } else if (classeAtual === 'cajado') {
            p.ataque = Math.max(0.25, 0.44 / velArma);
            const velOrbe = 215 * (0.9 + velArma * 0.1);
            const alcance = armaAtual?.alcance || 100;
            const { dano, crit } = rolarDano(1.05);
            // Bola de energia sai da cápsula do microfone/pedestal
            tiros.push({
              x: p.x + fx * 7,
              y: p.y - 14 + fy * 7,
              vx: fx * velOrbe,
              vy: fy * velOrbe,
              vida: Math.max(0.35, alcance / velOrbe),
              dano,
              crit,
              cor: armaAtual?.cor || '#c084fc',
              empurrao: 12 + empExtra,
              estilo: 'energia',
              explodeRaio: 20,
            });
            enviarFx('ataque_cajado', p.x, p.y - 4, p.dir, armaAtual?.cor || '#c084fc', fx, fy);
          } else if (classeAtual === 'martelo') {
            p.ataque = Math.max(0.38, 0.62 / velArma);
            const ax = p.x + fx * 18, ay = p.y - 8 + fy * 18;
            const raio = armaAtual?.alcance || 24;
            acertarArea(ax, ay, raio, 1.45, { empurrao: 26 + empExtra, atordoar: 0.35, origemX: p.x, origemY: p.y });
            adicionarEfeito(criarEfeitoVisual('ataque_martelo', p.x, p.y, p.dir, armaAtual?.cor || '#fb923c', fx, fy));
            estourar(ax, ay, armaAtual?.corDetalhe || '#fed7aa', 6);
            enviarFx('ataque_martelo', p.x, p.y, p.dir, armaAtual?.cor || '#fb923c', fx, fy);
          } else {
            // Espada (Guerreiro): golpe corpo a corpo em arco
            p.ataque = Math.max(0.2, 0.35 / velArma);
            const alcance = armaAtual?.alcance || 24;
            acertarCone(p.x, p.y - 8, fx, fy, alcance + 8, 0.25, 1.05, 16 + empExtra);
            adicionarEfeito(criarEfeitoVisual('ataque_espada', p.x, p.y, p.dir, armaAtual?.cor || '#ffffff', fx, fy));
            enviarFx('ataque_espada', p.x, p.y, p.dir, armaAtual?.cor || '#ffffff', fx, fy);
          }
        }
        if ((botoes.current.skill1 || k.q) && p.cd1 <= 0) {
          if (p.silenciado > 0) {
            if (p.avisoSilencioCd <= 0) {
              p.avisoSilencioCd = 0.65;
              textos.push({ x: p.x, y: p.y - 34, txt: 'SILENCIADO!', cor: '#fbbf24', vida: 0.75 });
            }
          } else {
            p.cd1 = Math.max(0.45, skillsEq[0].recarga * st.fatorRecarga);
            usarSkill(skillsEq[0], mirar(ALCANCE_MIRA_SKILL[skillsEq[0].id] ?? 58, mx, my));
            emitirAcaoTutorial('skill1');
          }
        }
        if ((botoes.current.skill2 || k.e) && p.cd2 <= 0) {
          if (p.silenciado > 0) {
            if (p.avisoSilencioCd <= 0) {
              p.avisoSilencioCd = 0.65;
              textos.push({ x: p.x, y: p.y - 34, txt: 'SILENCIADO!', cor: '#fbbf24', vida: 0.75 });
            }
          } else {
            p.cd2 = Math.max(0.8, skillsEq[1].recarga * st.fatorRecarga);
            usarSkill(skillsEq[1], mirar(ALCANCE_MIRA_SKILL[skillsEq[1].id] ?? 58, mx, my));
            if (tutorialSkill2Usada) emitirAcaoTutorial('recarga');
            tutorialSkill2Usada = true;
            emitirAcaoTutorial('skill2');
          }
        }
      }

      if (emMapaAberto && !pausado) {
        const classeAtual = est.classe || 'espada';
        const alcanceArma = st.arma?.alcance || (classeAtual === 'arco' ? 115 : classeAtual === 'cajado' ? 100 : 24);
        const alcanceBasico = classeAtual === 'martelo' ? alcanceArma + 18
          : classeAtual === 'espada' ? alcanceArma + 8 : alcanceArma;
        alvoMarcado = buscarAlvo(Math.max(alcanceBasico,
          ALCANCE_MIRA_SKILL[skillsEq[0].id] ?? 0, ALCANCE_MIRA_SKILL[skillsEq[1].id] ?? 0));
      } else {
        alvoMarcado = null;
      }

      // Rajadas multi-golpe (Rufo / Dedilhado)
      for (let i = rajadas.length - 1; i >= 0; i--) {
        const rj = rajadas[i];
        rj.timer -= dt;
        if (rj.timer <= 0) {
          rj.timer = rj.intervalo;
          rj.restantes--;
          if (rj.tipo === 'rufo') {
            acertarArea(p.x + rj.dirX * 16, p.y - 8 + rj.dirY * 16, 26, 0.48, { empurrao: 8, origemX: p.x, origemY: p.y });
            adicionarEfeito(criarEfeitoVisual('rufo', p.x, p.y, p.dir, '#fb923c', rj.dirX, rj.dirY));
          } else {
            const ang = Math.atan2(rj.dirY, rj.dirX) + (Math.random() - 0.5) * 0.12;
            const { dano, crit } = rolarDano(0.58);
            tiros.push({
              x: p.x + rj.dirX * 6,
              y: p.y - 10 + rj.dirY * 6,
              vx: Math.cos(ang) * 265,
              vy: Math.sin(ang) * 265,
              vida: 0.62,
              dano,
              crit,
              cor: '#5eead4',
              empurrao: 10,
              estilo: 'bolinha',
            });
          }
        }
        if (rj.restantes <= 0) rajadas.splice(i, 1);
      }

      // Zonas contínuas (Distorção / Vibrato / Campo Acústico / Eco Arcano / Solo Trovão)
      for (let i = zonas.length - 1; i >= 0; i--) {
        const z = zonas[i];
        if (z.segueJogador) { z.x = p.x; z.y = p.y - 6; }
        z.vida -= dt;
        z.tick -= dt;
        if (z.tick <= 0) {
          z.tick = z.intervalo;
          const aplicaLento = z.tipo === 'vibrato' || z.tipo === 'armadilha_acorde';
          acertarArea(z.x, z.y, z.raio, z.multDano, aplicaLento ? { lento: 2.6 } : undefined);
        }
        if (z.vida <= 0) zonas.splice(i, 1);
      }

      // Projéteis
      let monstrosAtivos = obterMonstrosAtuais();
      tiros.forEach(t => {
        t.x += t.vx * dt; t.y += t.vy * dt; t.vida -= dt;
        if (!livre(t.x, t.y + 8)) { t.vida = 0; estourar(t.x, t.y, t.cor, 4); return; }
        monstrosAtivos.forEach(m => {
          if (t.vida <= 0 || m.morto) return;
          if (t.acertados?.has(m)) return;
          if (Math.hypot(m.x - t.x, m.y - 8 - t.y) < 13) {
            danoEm(m, t.dano, t.crit, { empurrao: t.empurrao || 12, origemX: t.x - t.vx * 0.05, origemY: t.y - t.vy * 0.05 });
            if (t.explodeRaio) estourar(t.x, t.y, t.cor, 5);
            if (t.atravessa && t.acertados) t.acertados.add(m);
            else t.vida = 0;
          }
        });
        if (t.vida > 0 && bossAtual && !bossAtual.morto && !t.acertados?.has('__boss__')) {
          if (Math.hypot(bossAtual.x - t.x, bossAtual.y - 14 - t.y) < BOSS_RAIO_HIT) {
            acertarBossLocal(t.dano, t.crit);
            if (t.explodeRaio) estourar(t.x, t.y, t.cor, 5);
            if (t.atravessa && t.acertados) t.acertados.add('__boss__');
            else t.vida = 0;
          }
        }
        if (t.vida > 0) {
          for (const no of obterNosAtuais()) {
            if (t.vida <= 0 || no.respawn > 0 || t.acertados?.has(no)) continue;
            if (Math.hypot(no.x - t.x, no.y - 6 - t.y) < 13) {
              golpearNoRecurso(no);
              if (t.atravessa && t.acertados) t.acertados.add(no);
              else t.vida = 0;
            }
          }
        }
        if (t.vida > 0 && !estaNaZonaSegura(cena.id)) {
          outros.forEach((o, id) => {
            if (t.vida <= 0 || o.cena !== cena.id) return;
            if (ehDoGrupo(id)) return;
            if (estaNaZonaSegura(o.cena)) return;
            if (t.acertados?.has(id)) return;
            if (Math.min(Math.hypot(o.x - t.x, o.y - 8 - t.y), Math.hypot(o.tx - t.x, o.ty - 8 - t.y)) < 19) {
              enviarHit(id, o, t.dano, t.crit, t.empurrao || 14, t.x - t.vx * 0.05, t.y - t.vy * 0.05);
              if (t.explodeRaio) estourar(t.x, t.y, t.cor, 5);
              if (t.atravessa && t.acertados) t.acertados.add(id);
              else t.vida = 0;
            }
          });
        }
      });
      for (let i = tiros.length - 1; i >= 0; i--) if (tiros[i].vida <= 0) tiros.splice(i, 1);

      for (let i = efeitos.length - 1; i >= 0; i--) {
        efeitos[i].vida -= dt;
        if (efeitos[i].vida <= 0) efeitos.splice(i, 1);
      }
      for (let i = rastros.length - 1; i >= 0; i--) {
        rastros[i].vida -= dt;
        if (rastros[i].vida <= 0) rastros.splice(i, 1);
      }

      // notas musicais douradas coletáveis (na cidade e nas Lands)
      let notasAtivas = obterNotasAtuais();
      if (emMapaAberto) notasAtivas.forEach(nt => {
        if (nt.respawn > 0) {
          nt.respawn -= dt;
          if (nt.respawn <= 0) {
            const pos = landAtual ? sortearPosNaLand(landAtual.id, true) : novaPosNota();
            nt.x = pos.x; nt.y = pos.y; nt.respawn = 0;
          }
          return;
        }
        nt.fase += dt * 4;
        if (!pausado && Math.hypot(p.x - nt.x, p.y - nt.y) < 16) {
          nt.respawn = 25;
          estourar(nt.x, nt.y - 6, '#ffe066', 8);
          const xpN = landAtual ? Math.max(1, Math.round(1.5 * landAtual.multXp)) : 1;
          const coinsN = landAtual ? Math.round(2 * landAtual.multCoins) : 2;
          ganhar(xpN, coinsN, nt.x, nt.y);
          dispararMissaoRef.current({ tipo: 'coletou_nota' });
        }
      });
      // baús musicais (na cidade e nas Lands: moedas + chance de item de raid)
      let bausAtivos = obterBausAtuais();
      let nosAtivos = obterNosAtuais();
      if (emMapaAberto) nosAtivos.forEach(no => {
        if (no.hit > 0) no.hit = Math.max(0, no.hit - dt);
        if (no.respawn > 0) no.respawn = Math.max(0, no.respawn - dt);
      });
      if (emMapaAberto) bausAtivos.forEach(b => {
        if (b.respawn > 0) {
          b.respawn -= dt;
          if (b.respawn <= 0) {
            const pos = landAtual ? sortearPosNaLand(landAtual.id, true) : novaPosBau();
            b.x = pos.x; b.y = pos.y; b.respawn = 0;
          }
          return;
        }
        b.fase += dt * 3;
        if (!pausado && Math.hypot(p.x - b.x, p.y - b.y) < 18) {
          b.respawn = landAtual ? 55 : 75;
          const minM = landAtual ? landAtual.moedasBauMin : 8;
          const maxM = landAtual ? landAtual.moedasBauMax : 14;
          const moedasBau = minM + Math.floor(Math.random() * (maxM - minM + 1));
          const xpBau = landAtual ? Math.max(2, Math.round(3 * landAtual.multXp)) : 2;
          estourar(b.x, b.y - 6, '#facc15', 14);
          ganhar(xpBau, moedasBau, b.x, b.y);
          if (Math.random() < 0.003) ganharClaves(1);
          const chanceItem = landAtual ? landAtual.chanceRaidBau : 0.35;
          if (Math.random() < chanceItem) {
            ganharItemRaid(b.x, b.y, true);
          }
          if (landAtual && Math.random() < 0.02) {
            const f = adicionarFragmentosArmadura(1 + Math.floor(Math.random() * 2));
            est.fragmentosArmadura = f.fragmentos;
            textos.push({ x: b.x, y: b.y - 26, txt: "+fragmentos de armadura", cor: "#7dd3fc", vida: 1.4 });
          }
        }
      });

      // Baús Especiais do Boss no chão (cada participante abre o seu -> Fragmentos de Armadura!)
      for (let i = bausBoss.length - 1; i >= 0; i--) {
        const bb = bausBoss[i];
        bb.vida -= dt;
        bb.fase += dt * 3.2;
        if (bb.vida <= 0) {
          bausBoss.splice(i, 1);
          continue;
        }
        if (!pausado && bb.landId === cena.id && Math.hypot(p.x - bb.x, p.y - bb.y) < 26) {
          const cont = calcularConteudoBauBoss(bb.run);
          const estadoFrag = adicionarFragmentosArmadura(cont.fragmentos, cont.especiais, bb.run);
          est.fragmentosArmadura = estadoFrag.fragmentos;
          estourar(bb.x, bb.y - 8, '#facc15', 22);
          estourar(bb.x, bb.y - 12, '#e879f9', 12);
          ganhar(8 + bb.run * 4, cont.moedas, bb.x, bb.y);
          if (bb.run >= 3 && Math.random() < Math.min(0.35, 0.08 + bb.run * 0.015)) ganharClaves(1);
          textos.push({
            x: bb.x,
            y: bb.y - 36,
            txt: `+${cont.fragmentos} Fragmentos${cont.especiais > 0 ? ` +${cont.especiais} Especiais` : ''}`,
            cor: '#7dd3fc',
            vida: 2.2,
            tam: 11,
          });
          if (Math.random() < cont.chanceItemRaid) {
            ganharItemRaid(bb.x, bb.y, false);
          }
          mostrarAvisoRef.current(
            `Baú do Boss (Run ${bb.run}): +${cont.fragmentos} Fragmentos${cont.especiais > 0 ? ` e +${cont.especiais} Especiais` : ''}! Forje peças na Armaria!`,
          );
          bausBoss.splice(i, 1);
          atualizarHudAgora();
          emitirAcaoTutorial('abrir_bau');
        }
      }

      const velPerseguir = ciclo.ehNoite ? 50 : 40;
      const velPatrulha = ciclo.ehNoite ? 24 : 18;
      const visaoMonstro = ciclo.ehNoite ? 128 : 105;
      if (gold) {
        if (cena.id !== 'land_gold') {
          const r = gold; gold = null;
          finalizarGoldRef.current({ seg: Math.floor(r.tempo), moedas: r.moedas, abates: r.abates });
        } else if (!pausado) {
          gold.tempo += dt; goldSpawnT -= dt;
          if (goldSpawnT <= 0) {
            goldSpawnT = Math.max(0.25, 1.1 - gold.tempo / 110);
            const vivos = monstrosAtivos.reduce((n, m) => n + (m.morto ? 0 : 1), 0);
            const qtd = Math.min(36 - vivos, 1 + Math.floor(gold.tempo / 50));
            for (let k = 0; k < qtd; k++) { const m = criarDourado(); if (m) monstrosAtivos.push(m); }
          }
          if (agora - goldHudT > 250) { goldHudT = agora; goldHudRef.current({ seg: Math.floor(gold.tempo), moedas: gold.moedas }); }
        }
      }
      const protegidoNaPraca = naVila && estaNaPracaSegura(p.x, p.y);
      if (emMapaAberto && !pausado) {
        for (let i = monstrosAtivos.length - 1; i >= 0; i--) {
          const m = monstrosAtivos[i];
          if (m.morto) {
            m.morto -= dt;
            if (m.morto <= (m.cofreMaestro ? -45 : -4)) {
              if (m.invocadoBoss || m.guardaBoss || m.dourado) monstrosAtivos.splice(i, 1);
              else if (m.cofreMaestro) monstrosAtivos[i] = criarCofreMaestro({ x: m.x, y: m.y });
              else if (m.landId) monstrosAtivos[i] = novoMonstroLand(m.landId, ciclo.ehNoite);
              else monstrosAtivos.splice(i, 1);
            }
            continue;
          }
          m.hit = Math.max(0, m.hit - dt);
          m.barraVidaT = Math.max(0, m.barraVidaT - dt);
          m.lento = Math.max(0, m.lento - dt);
          m.atordoado = Math.max(0, m.atordoado - dt);
          m.cdAcao = Math.max(0, m.cdAcao - dt);
          if (m.alertaBossT && m.alertaBossT > 0) m.alertaBossT = Math.max(0, m.alertaBossT - dt);
          m.t -= dt;
          m.fase += dt * (m.atordoado > 0 ? 1.5 : (m.lento > 0 ? 3 : (ciclo.ehNoite ? 7.8 : 6.4)) * Math.min(1.4, m.velMult));
          if (m.atordoado > 0) continue;

          const fatorLento = m.lento > 0 ? 0.45 : 1;
          const d = Math.hypot(p.x - m.x, p.y - m.y);
          const defM = TIPOS_MONSTRO[m.tipo];
          const emAlertaGuarda = (m.alertaBossT || 0) > 0;
          const visaoAtual = emAlertaGuarda ? RAIO_AREA_BOSS + 130 : visaoMonstro;

          // Comportamento 1: Cogumelo-Tambor armado para explodir
          if (m.armadoExplodir) {
            m.cargaT -= dt;
            if (m.cargaT <= 0) {
              detonarCogumelo(m);
              m.morto = 1;
              m.hp = 0;
            }
            continue;
          }

          // Comportamento 2: Em investida ou carregando investida
          if (m.investidaT > 0) {
            m.investidaT = Math.max(0, m.investidaT - dt);
            m.vx = m.investidaVx * fatorLento;
            m.vy = m.investidaVy * fatorLento;
          } else if (m.cargaT > 0) {
            m.cargaT -= dt;
            m.vx = 0;
            m.vy = 0;
            if (m.cargaT <= 0) {
              m.investidaT = 0.28;
            }
          } else if (d < visaoAtual && !protegidoNaPraca) {
            const dxN = (p.x - m.x) / Math.max(1, d);
            const dyN = (p.y - m.y) / Math.max(1, d);
            if (m.comportamento === 'explodir' && d < 30) {
              m.armadoExplodir = true;
              m.cargaT = 0.72;
              m.vx = 0;
              m.vy = 0;
            } else if (m.comportamento === 'investida' && d > 30 && d < 108 && m.cdAcao <= 0) {
              m.cargaT = 0.44;
              m.cdAcao = 2.5 + Math.random() * 0.9;
              const velInv = 195 * Math.min(1.25, m.velMult);
              m.investidaVx = dxN * velInv;
              m.investidaVy = dyN * velInv;
              m.vx = 0;
              m.vy = 0;
            } else if (m.comportamento === 'atirar') {
              if (d > 82) {
                m.vx = dxN * velPerseguir * m.velMult * fatorLento;
                m.vy = dyN * velPerseguir * m.velMult * fatorLento;
              } else if (d < 44) {
                m.vx = -dxN * velPatrulha * fatorLento;
                m.vy = -dyN * velPatrulha * fatorLento;
              } else {
                m.vx = 0;
                m.vy = 0;
              }
              if (m.cdAcao <= 0 && d < 135) {
                m.cdAcao = 1.9 + Math.random() * 0.7;
                const angBase = Math.atan2(p.y - 8 - (m.y - 8), p.x - m.x);
                const offsets = m.tipo === 'cristal_eco' ? [-0.14, 0.14] : [0];
                const velTiro = m.tipo === 'cristal_eco' ? 155 : 138;
                offsets.forEach(off => {
                  const a = angBase + off;
                  tirosMonstro.push({
                    x: m.x,
                    y: m.y - 8,
                    vx: Math.cos(a) * velTiro,
                    vy: Math.sin(a) * velTiro,
                    vida: 1.5,
                    dano: Math.max(3, Math.round(m.danoBase * 0.9)),
                    cor: defM?.corTiro || '#fbbf24',
                    aplicaLento: defM?.tiroLento,
                  });
                });
              }
            } else {
              m.vx = dxN * velPerseguir * m.velMult * fatorLento;
              m.vy = dyN * velPerseguir * m.velMult * fatorLento;
            }
          } else if (m.t <= 0) {
            m.t = 1 + Math.random() * 2;
            const a = Math.random() * 6.28;
            m.vx = Math.cos(a) * velPatrulha * m.velMult * fatorLento;
            m.vy = Math.sin(a) * velPatrulha * m.velMult * fatorLento;
          }

          const nx = m.x + m.vx * dt, ny = m.y + m.vy * dt;
          const bloqueioBoss = Boolean(bossAtual) && !m.invocadoBoss && !m.guardaBoss && estaNaArenaBossLand(nx, m.y, 6, m.landId);
          const bloqueioBossY = Boolean(bossAtual) && !m.invocadoBoss && !m.guardaBoss && estaNaArenaBossLand(m.x, ny, 6, m.landId);
          const bloqueioPracaX = naVila && estaNaPracaSegura(nx, m.y);
          const bloqueioPracaY = naVila && estaNaPracaSegura(m.x, ny);
          if (okCena(nx, m.y) && !bloqueioBoss && !bloqueioPracaX) m.x = nx;
          if (okCena(m.x, ny) && !bloqueioBossY && !bloqueioPracaY) m.y = ny;

          const raioHitM = 11 * m.escala;
          if (d < raioHitM && p.inv <= 0 && p.dashT <= 0 && !protegidoNaPraca) {
            const multInv = m.investidaT > 0 ? 1.25 : 1;
            const danoReal = aplicarDefesa(Math.max(1, Math.round(m.danoBase * multInv)));
            p.hp -= danoReal;
            p.inv = .8;
            textos.push({ x: p.x, y: p.y - 30, txt: `-${danoReal}`, cor: '#ff6b6b', vida: 0.72, tam: 11, dano: true });
          }
        }

        // Projéteis disparados por monstros atiradores
        for (let i = tirosMonstro.length - 1; i >= 0; i--) {
          const tm = tirosMonstro[i];
          tm.x += tm.vx * dt;
          tm.y += tm.vy * dt;
          tm.vida -= dt;
          if (!livre(tm.x, tm.y + 6)) {
            tirosMonstro.splice(i, 1);
            continue;
          }
          if (!protegidoNaPraca && p.inv <= 0 && p.dashT <= 0 && Math.hypot(p.x - tm.x, p.y - 8 - tm.y) < 12) {
            const danoTiro = aplicarDefesa(tm.dano);
            p.hp -= danoTiro;
            p.inv = 0.65;
            if (tm.aplicaLento) {
              p.lento = Math.max(p.lento, 1.5);
              textos.push({ x: p.x, y: p.y - 40, txt: 'LENTO!', cor: '#a3e635', vida: 0.75 });
            }
            estourar(p.x, p.y - 8, tm.cor, 5);
            textos.push({ x: p.x, y: p.y - 30, txt: `-${danoTiro}`, cor: '#ff6b6b', vida: 0.72, tam: 11, dano: true });
            tirosMonstro.splice(i, 1);
            continue;
          }
          if (tm.vida <= 0) tirosMonstro.splice(i, 1);
        }
      }

      // ===== BOSSES MUSICAIS POR LAND (Pântano, Deserto e Picos) =====
      const jogadoresArena = bossAtual ? obterJogadoresNaAreaBoss(bossAtual.landId) : [];
      const souDonoBoss = jogadoresArena.length > 0 && jogadoresArena[0].id === meuId;
      if (bossAtual) {
        const b = bossAtual;
        const bLand = b.landId;
        const arenaBoss = obterArenaBoss(bLand);
        b.hit = Math.max(0, b.hit - dt);
        if (b.morto) {
          if (souDonoBoss || jogadoresArena.length === 0) {
            b.respawn = Math.max(0, b.respawn - dt);
            if (b.respawn <= 0) {
              const defProx = obterBossDefPorLand(bLand, b.bossIdx);
              const somaPoderRespawn =
                jogadoresArena.length > 0
                  ? jogadoresArena.reduce((acc, j) => acc + Math.max(100, j.poder || 250), 0)
                  : defProx.poderRef;
              renascerBoss(b, b.bossIdx, Math.max(1, jogadoresArena.length), somaPoderRespawn, b.run);
              repopularGuardasArenaBoss(bLand, b.run);
              if (souDonoBoss) {
                enviarEstadoBoss(b, agora, true);
                mostrarAvisoRef.current(
                  `${defProx.nome} (Run ${b.run}) despertou em ${LANDS[bLand].nome}!`,
                );
              }
            } else if (souDonoBoss) {
              enviarEstadoBoss(b, agora);
            }
          }
        } else {
          const defBoss = obterBossDefPorLand(bLand, b.bossIdx);
          // Se ninguém atacar o boss por 5 minutos, a run volta a 1
          if (
            b.run > 1 &&
            b.ultimoAtaqueEm > 0 &&
            agora - b.ultimoAtaqueEm >= BOSS_RESET_INATIVIDADE_MS &&
            (souDonoBoss || jogadoresArena.length === 0)
          ) {
            const antigoMax = Math.max(1, b.hpMax);
            b.run = 1;
            b.ultimoAtaqueEm = 0;
            const novoMax = calcularHpMaxBoss(b.bossIdx, b.poderGrupo, bLand, 1);
            b.hpMax = novoMax;
            b.hp = Math.max(1, Math.min(novoMax, Math.round((b.hp / antigoMax) * novoMax)));
            repopularGuardasArenaBoss(bLand, 1);
            if (souDonoBoss) enviarEstadoBoss(b, agora, true);
            mostrarAvisoRef.current(`${defBoss.nome} voltou à Run 1 após 5 min sem ataques.`);
          }

          if (souDonoBoss) {
            // Escala proporcional ao poder somado de quem está lutando (recalculado ao entrar E sair!)
            recalcularEscalaPoderBoss(b, jogadoresArena);

            let alvoMaisPerto = jogadoresArena[0];
            let menorDist = Infinity;
            jogadoresArena.forEach(j => {
              const dj = Math.hypot(j.x - b.x, j.y - b.y);
              if (dj < menorDist) { menorDist = dj; alvoMaisPerto = j; }
            });
            if (alvoMaisPerto && menorDist > 42) {
              const velB = defBoss.velocidade * multVelMovRun(b.run) * (b.fase === 2 ? 1.24 : 1);
              const nbx = b.x + ((alvoMaisPerto.x - b.x) / menorDist) * velB * dt;
              const nby = b.y + ((alvoMaisPerto.y - b.y) / menorDist) * velB * dt;
              if (Math.hypot(nbx - arenaBoss.x, nby - arenaBoss.y) <= arenaBoss.raioPx - 28) {
                b.x = nbx;
                b.y = nby;
              }
            }
            b.tx = b.x;
            b.ty = b.y;

            if (b.ataqueTimer > 0) {
              b.ataqueTimer -= dt;
              if (b.ataque === 'ondas' && b.fase === 2 && !b.ondaExtraFeita && !defBoss.repeteEco && b.ataqueTimer <= 0.45) {
                b.ondaExtraFeita = true;
                dispararOndaNotasBoss(b, 0.26, false);
              }
              if (b.ataqueTimer <= 0) b.ataque = 'idle';
            }
            b.cdAtaque -= dt;
            if (b.cdAtaque <= 0 && jogadoresArena.length > 0) {
              const invAtuais = obterEstadoLand(bLand).monstros.filter(m => m.invocadoBoss && !m.morto).length;
              const opcoes = obterAtaquesDisponiveisBoss(defBoss, b.run).filter(at => at !== 'invocar' || invAtuais < 5);
              const escolha: BossAtaque = opcoes[Math.floor(Math.random() * opcoes.length)] || 'circulo';
              const fCd = fatorCdRun(b.run);
              b.ataque = escolha;
              b.ataqueSeq++;
              b.ultimoSeqExecutado = b.ataqueSeq;

              if (escolha === 'circulo' || escolha === 'pocas' || escolha === 'silencio' || escolha === 'chuva') {
                const alvos: [number, number][] = [];
                const extraRun = Math.min(8, Math.floor((b.run - 1) / 2));
                const limiteAlvos =
                  escolha === 'chuva'
                    ? (b.fase === 2 ? 7 : 5) + Math.min(8, Math.floor(b.run / 2))
                    : escolha === 'silencio'
                      ? (b.fase === 2 ? 3 : 2) + Math.min(4, Math.floor((b.run - 1) / 3))
                      : (b.fase === 2 ? 4 : 3) + extraRun;
                if (escolha === 'silencio') {
                  alvos.push([Math.round(b.x), Math.round(b.y)]);
                }
                jogadoresArena.forEach(j => {
                  if (alvos.length < limiteAlvos) alvos.push([Math.round(j.x), Math.round(j.y)]);
                });
                while (alvos.length < limiteAlvos) {
                  const a = Math.random() * Math.PI * 2;
                  const r = 34 + Math.random() * Math.max(40, arenaBoss.raioPx - 58);
                  alvos.push([Math.round(arenaBoss.x + Math.cos(a) * r), Math.round(arenaBoss.y + Math.sin(a) * r)]);
                }
                const tipoAv = escolha === 'pocas' ? 'poca' : escolha === 'silencio' ? 'silencio' : 'dano';
                adicionarAvisosCirculoBoss(b, alvos, tipoAv, false);
                b.ataqueTimer = 1.2;
                b.cdAtaque = Math.max(0.95, (b.fase === 2 ? 2.5 : 3.3) * fCd);
                enviarEstadoBoss(b, agora, true, alvos);
              } else if (escolha === 'cone') {
                const angCone = Math.atan2((alvoMaisPerto?.y || arenaBoss.y) - (b.y - 10), (alvoMaisPerto?.x || arenaBoss.x) - b.x);
                adicionarConeBoss(b, b.x, b.y - 10, angCone, false);
                b.ataqueTimer = 1.25;
                b.cdAtaque = Math.max(1.0, (b.fase === 2 ? 2.7 : 3.5) * fCd);
                enviarEstadoBoss(b, agora, true, undefined, angCone);
              } else if (escolha === 'cruz') {
                const angBase = Math.atan2((alvoMaisPerto?.y || arenaBoss.y) - (b.y - 10), (alvoMaisPerto?.x || arenaBoss.x) - b.x);
                adicionarCruzConesBoss(b, b.x, b.y - 10, angBase);
                const alvosExtras: [number, number][] = [];
                if (b.run >= 12) {
                  jogadoresArena.forEach(j => alvosExtras.push([Math.round(j.x), Math.round(j.y)]));
                  adicionarAvisosCirculoBoss(b, alvosExtras, 'dano', false);
                }
                b.ataqueTimer = 1.3;
                b.cdAtaque = Math.max(1.05, (b.fase === 2 ? 2.6 : 3.4) * fCd);
                enviarEstadoBoss(b, agora, true, alvosExtras.length > 0 ? alvosExtras : undefined, angBase);
              } else if (escolha === 'espiral') {
                const angInit = (b.ataqueSeq % 6) * 0.45;
                b.espiralAng = angInit;
                b.espiralRest = 6 + Math.min(8, Math.floor(b.run / 2));
                b.espiralTick = 0;
                b.ataqueTimer = 1.4;
                b.cdAtaque = Math.max(1.0, (b.fase === 2 ? 2.6 : 3.4) * fCd);
                enviarEstadoBoss(b, agora, true, undefined, angInit);
              } else if (escolha === 'ondas') {
                b.ondaExtraFeita = false;
                dispararOndaNotasBoss(b, (b.ataqueSeq % 4) * 0.2, false);
                b.ataqueTimer = 0.9;
                b.cdAtaque = Math.max(0.9, (b.fase === 2 ? 2.4 : 3.2) * fCd);
                enviarEstadoBoss(b, agora, true);
              } else {
                invocarDesafinadosBoss(bLand, (b.fase === 2 ? 3 : 2) + Math.min(2, Math.floor((b.run - 1) / 4)));
                b.ataqueTimer = 0.8;
                b.cdAtaque = Math.max(1.6, (b.fase === 2 ? 3.8 : 4.8) * fCd);
                enviarEstadoBoss(b, agora, true);
              }
            }
            enviarEstadoBoss(b, agora);
          } else if (jogadoresArena.length === 0) {
            b.x += (arenaBoss.x - b.x) * Math.min(1, dt * 2);
            b.y += (arenaBoss.y - b.y) * Math.min(1, dt * 2);
            b.tx = b.x; b.ty = b.y;
            if (b.hp < b.hpMax) {
              b.hp = Math.min(b.hpMax, b.hp + dt * Math.max(35, b.hpMax * 0.04));
              if (b.hp >= b.hpMax) {
                b.escalaJogadores = 1;
                b.poderGrupo = defBoss.poderRef;
                b.hpMax = calcularHpMaxBoss(b.bossIdx, defBoss.poderRef, bLand, b.run);
                b.hp = b.hpMax;
                b.fase = 1;
                b.participantes.clear();
              }
            }
          } else {
            b.x += (b.tx - b.x) * Math.min(1, dt * 8);
            b.y += (b.ty - b.y) * Math.min(1, dt * 8);
          }

          // Execução em ticks do padrão Espiral (Run 4+, roda sincronizado em todos os clientes!)
          if (b.espiralRest > 0) {
            b.espiralTick -= dt;
            if (b.espiralTick <= 0) {
              b.espiralTick = Math.max(0.11, 0.17 * fatorCdRun(b.run));
              b.espiralRest--;
              dispararPassoEspiralBoss(b);
            }
          }

          // Ecos pendentes (Dragão do Eco repete seus ataques após um atraso!)
          for (let i = b.ecosPendentes.length - 1; i >= 0; i--) {
            const eco = b.ecosPendentes[i];
            eco.espera -= dt;
            if (eco.espera <= 0) {
              if (eco.tipo === 'cone') {
                adicionarConeBoss(b, eco.ox, eco.oy, eco.ang || 0, true);
                textos.push({ x: eco.ox, y: eco.oy - 28, txt: 'ECO!', cor: '#7dd3fc', vida: 0.8 });
              } else if (eco.tipo === 'circulo' && eco.pontos) {
                adicionarAvisosCirculoBoss(b, eco.pontos, 'eco', true);
                textos.push({ x: b.x, y: b.y - 44, txt: 'ECO!', cor: '#7dd3fc', vida: 0.8 });
              } else if (eco.tipo === 'ondas') {
                dispararOndaNotasBoss(b, eco.ang || 0, true);
              }
              b.ecosPendentes.splice(i, 1);
            }
          }

          // Avisos circulares (dano, poça da Rainha, silêncio do Golem, eco do Dragão)
          for (let i = b.avisos.length - 1; i >= 0; i--) {
            const av = b.avisos[i];
            av.t += dt;
            if (!av.explodiu && av.t >= av.duracao) {
              av.explodiu = true;
              estourar(av.x, av.y, av.cor, 12);
              if (av.tipo === 'poca') {
                adicionarPocaBoss(b, av.x, av.y, av.raio, Math.max(4, Math.round(av.dano * 0.3)));
              }
              if (!pausado && p.inv <= 0 && p.dashT <= 0 && Math.hypot(p.x - av.x, p.y - av.y) <= av.raio) {
                const danoAv = aplicarDefesa(av.dano);
                p.hp -= danoAv;
                p.inv = 0.72;
                const d = Math.hypot(p.x - av.x, p.y - av.y) || 1;
                p.kbVx = ((p.x - av.x) / d) * 105;
                p.kbVy = ((p.y - av.y) / d) * 105;
                textos.push({ x: p.x, y: p.y - 30, txt: `-${danoAv}`, cor: '#ef4444', vida: 0.82, tam: 11, dano: true });
                if (av.tipo === 'silencio') {
                  p.silenciado = Math.max(p.silenciado, 2.0);
                  textos.push({ x: p.x, y: p.y - 44, txt: 'SILENCIADO 2s!', cor: '#fbbf24', vida: 1.1 });
                } else if (av.tipo === 'poca') {
                  p.lento = Math.max(p.lento, 2.0);
                  textos.push({ x: p.x, y: p.y - 44, txt: 'LENTO!', cor: '#a3e635', vida: 0.9 });
                }
              }
            }
            if (av.t >= av.duracao + 0.18) b.avisos.splice(i, 1);
          }

          // Poças persistentes da Rainha Desafinada (deixam lento e dão dano leve contínuo)
          for (let i = b.pocas.length - 1; i >= 0; i--) {
            const pc = b.pocas[i];
            pc.vida -= dt;
            pc.tick -= dt;
            if (!pausado && Math.hypot(p.x - pc.x, p.y - pc.y) <= pc.raio) {
              p.lento = Math.max(p.lento, 1.3);
              if (pc.tick <= 0 && p.inv <= 0 && p.dashT <= 0) {
                pc.tick = 0.85;
                const danoPoca = aplicarDefesa(pc.danoTick);
                p.hp -= danoPoca;
                textos.push({ x: p.x, y: p.y - 26, txt: `-${danoPoca}`, cor: '#a3e635', vida: 0.72, tam: 11, dano: true });
              }
            }
            if (pc.vida <= 0) b.pocas.splice(i, 1);
          }

          // Sopro em Cone (e Eco em Cone) do Dragão do Eco
          for (let i = b.cones.length - 1; i >= 0; i--) {
            const cn = b.cones[i];
            cn.t += dt;
            if (!cn.disparou && cn.t >= cn.duracao) {
              cn.disparou = true;
              estourar(cn.ox + Math.cos(cn.ang) * 48, cn.oy + Math.sin(cn.ang) * 48, cn.cor, 14);
              if (!pausado && p.inv <= 0 && p.dashT <= 0) {
                const dx = p.x - cn.ox;
                const dy = p.y - 8 - cn.oy;
                const dist = Math.hypot(dx, dy);
                if (dist <= cn.alcance) {
                  const angAlvo = Math.atan2(dy, dx);
                  const diffAng = Math.atan2(Math.sin(angAlvo - cn.ang), Math.cos(angAlvo - cn.ang));
                  if (dist < 14 || Math.abs(diffAng) <= cn.abertura) {
                    const danoCone = aplicarDefesa(cn.dano);
                    p.hp -= danoCone;
                    p.inv = 0.72;
                    p.kbVx = Math.cos(cn.ang) * 135;
                    p.kbVy = Math.sin(cn.ang) * 135;
                    textos.push({ x: p.x, y: p.y - 30, txt: `-${danoCone}`, cor: cn.ehEco ? '#facc15' : '#38bdf8', vida: 0.88, tam: 11, dano: true });
                  }
                }
              }
            }
            if (cn.t >= cn.duracao + 0.22) b.cones.splice(i, 1);
          }

          // Notas disparadas pelo Boss
          for (let i = b.notas.length - 1; i >= 0; i--) {
            const nt = b.notas[i];
            nt.x += nt.vx * dt;
            nt.y += nt.vy * dt;
            nt.vida -= dt;
            if (!okLand(bLand, nt.x, nt.y)) { b.notas.splice(i, 1); continue; }
            if (!pausado && p.inv <= 0 && p.dashT <= 0 && Math.hypot(p.x - nt.x, p.y - 8 - nt.y) < 13) {
              const danoNota = aplicarDefesa(nt.dano);
              p.hp -= danoNota;
              p.inv = 0.65;
              if (nt.aplicaLento) {
                p.lento = Math.max(p.lento, 1.6);
                textos.push({ x: p.x, y: p.y - 42, txt: 'LENTO!', cor: '#a3e635', vida: 0.8 });
              }
              nt.vida = 0;
              estourar(p.x, p.y - 8, nt.cor, 6);
              textos.push({ x: p.x, y: p.y - 30, txt: `-${danoNota}`, cor: '#ef4444', vida: 0.78, tam: 11, dano: true });
            }
            if (nt.vida <= 0) b.notas.splice(i, 1);
          }

          // Dano de contato com o corpo do Boss (escalado por run + poder do grupo)
          if (!pausado && p.inv <= 0 && p.dashT <= 0 && Math.hypot(p.x - b.x, p.y - b.y) < 28) {
            const danoCont = aplicarDefesa(calcularDanoBoss(b, 0.78));
            p.hp -= danoCont;
            p.inv = 0.75;
            const d = Math.hypot(p.x - b.x, p.y - b.y) || 1;
            p.kbVx = ((p.x - b.x) / d) * 125;
            p.kbVy = ((p.y - b.y) / d) * 125;
            textos.push({ x: p.x, y: p.y - 30, txt: `-${danoCont}`, cor: '#ef4444', vida: 0.78, tam: 11, dano: true });
          }
        }
      }

      // Aviso central grande ao mudar de região na vila
      if (naVila) {
        const regAtual = obterRegiao(p.x, p.y);
        if (regAtual.id !== ultimaRegiaoId) {
          ultimaRegiaoId = regAtual.id;
          mostrarBannerRegiaoRef.current({ nome: regAtual.nome, icone: regAtual.icone, cor: regAtual.cor });
        }
      }

      if (p.hp <= 0) {
        if (ultimoAtacante && performance.now() - ultimoAtacante.em < 6000) {
          canal.send({
            type: 'broadcast',
            event: 'derrota',
            payload: {
              de: ultimoAtacante.id,
              deNome: ultimoAtacante.nome,
              alvo: meuId,
              alvoNome: meuNome,
            },
          });
          mostrarAvisoRef.current(`${ultimoAtacante.nome} derrotou ${meuNome}`);
          ultimoAtacante = null;
        }
        irPara('vila');
        p.hp = st.hpMax;
        p.x = PRACA.x;
        p.y = PRACA.y;
        p.inv = 1.5;
        trocaCenaCd = 0.7;
        limparEfeitosCena();
        ultimaRegiaoId = obterRegiao(p.x, p.y).id;
        naVila = true;
        landAtual = null;
        naLand = false;
        emMapaAberto = true;
        bossAtual = null;
        monstrosAtivos = monstrosVila;
        notasAtivas = notasVila;
        bausAtivos = bausVila;
        nosAtivos = nosVila;
        textos.push({ x: p.x, y: p.y - 30, txt: 'De volta à cidade segura', cor: '#4ade80', vida: 1.5 });
        enviar(agora, true);
        atualizarHudAgora();
      }
      p.hp = Math.min(st.hpMax, p.hp + dt * st.regenHp);
      textos.forEach(t => { t.vida -= dt; t.y -= dt * 18; });
      for (let i = textos.length - 1; i >= 0; i--) if (textos[i].vida <= 0) textos.splice(i, 1);
      parts.forEach(q => { q.vida -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; });
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].vida <= 0) parts.splice(i, 1);
      // porta / portal / NPC / telões / lotes por perto
      portaAtual = null; npcAtual = null; telaoPertoAtual = null; portalCidadePerto = null; portalPertoAtual = null;
      let lotePertoAtual: LotePertoHud | null = null;
      const noBosque = cena.id === 'land_bosque';
      let loteGeoPertoIdx: number | null = null;
      if (naVila) {
        // NPCs mentores da história caminham pelas ruas em rotas simples e param quando você chega perto
        for (const nh of npcsHistoriaRuntime) {
          const distJog = Math.hypot(p.x - nh.x, p.y - nh.y);
          if (distJog < 34) {
            nh.passo = 0;
            const dxJ = p.x - nh.x, dyJ = p.y - nh.y;
            nh.dir = Math.abs(dxJ) > Math.abs(dyJ) ? (dxJ < 0 ? 1 : 3) : (dyJ < 0 ? 2 : 0);
            continue;
          }
          if (nh.def.rota.length < 2) { nh.passo = 0; continue; }
          if (nh.pausa > 0) {
            nh.pausa -= dt;
            nh.passo = 0;
            continue;
          }
          const [ax, ay] = nh.def.rota[nh.alvoIdx];
          const tx = ax * T + 8, ty = ay * T + 14;
          const dxN = tx - nh.x, dyN = ty - nh.y;
          const distN = Math.hypot(dxN, dyN);
          if (distN <= 2.5) {
            nh.x = tx;
            nh.y = ty;
            nh.alvoIdx = (nh.alvoIdx + 1) % nh.def.rota.length;
            nh.pausa = nh.def.pausaSeg;
            nh.passo = 0;
          } else {
            const step = nh.def.velocidade * dt;
            const nx = nh.x + (dxN / distN) * step;
            const ny = nh.y + (dyN / distN) * step;
            const btx = Math.floor(nx / T), bty = Math.floor(ny / T);
            if (btx > 0 && bty > 0 && btx < MW - 1 && bty < MH - 1 && !vila.solido[bty * MW + btx]) {
              nh.x = nx;
              nh.y = ny;
              nh.passo += dt * 7;
              nh.dir = Math.abs(dxN) > Math.abs(dyN) ? (dxN < 0 ? 1 : 3) : (dyN < 0 ? 2 : 0);
            } else {
              nh.alvoIdx = (nh.alvoIdx + 1) % nh.def.rota.length;
              nh.pausa = 1.2;
              nh.passo = 0;
            }
          }
        }
        PREDIOS.forEach(pr => { const pt = portaDe(pr); if (Math.hypot(p.x - pt.x, p.y - pt.y) < 20) portaAtual = pr; });
        if (Math.hypot(p.x - mqX, p.y - mqY) < 26) npcAtual = MAESTRO_QUIZ;
        else if (Math.hypot(p.x - evX, p.y - evY) < 26) npcAtual = NPC_EVENTOS;
        if (!npcAtual) {
          const histAtiva = obterMissaoHistoriaAtiva(historiaRef.current);
          let menorDistNh = 28;
          for (const nh of npcsHistoriaRuntime) {
            const dNh = Math.hypot(p.x - nh.x, p.y - nh.y);
            if (dNh < menorDistNh) {
              menorDistNh = dNh;
              const ehAtivo = histAtiva?.npcId === nh.def.id;
              npcAtual = {
                nome: nh.def.nome,
                fala: ehAtivo && histAtiva
                  ? `Cap. ${histAtiva.capitulo}: ${histAtiva.titulo} — vamos aprender e fazer o quiz?`
                  : nh.def.falaCurta,
                acao: `historia:${nh.def.id}`,
                rotulo: ehAtivo && histAtiva ? `Missão Cap.${histAtiva.capitulo}` : `Falar com ${nh.def.nome.split(' ')[0]}`,
                visual: nh.def.visual,
                x: Math.floor(nh.x / T),
                y: Math.floor(nh.y / T),
              };
            }
          }
        }
        telaoPertoAtual = encontrarTelaoPerto(p.x, p.y);
        for (const pt of PORTAIS_CIDADE) {
          if (Math.hypot(p.x - pt.tx * T, p.y - pt.ty * T) < 34) {
            portalCidadePerto = pt;
            const ld = LANDS[pt.destino];
            portalPertoAtual = {
              id: pt.id,
              titulo: ld.nome,
              subtitulo: `${ld.nivelTexto} · PVP`,
              icone: ld.icone,
              cor: ld.cor,
            };
            break;
          }
        }
      } else if (landAtual && landAtual.acesso === 'portal') {
        const pvX = landAtual.portalVolta.tx * T;
        const pvY = landAtual.portalVolta.ty * T;
        if (Math.hypot(p.x - pvX, p.y - pvY) < 34) {
          portalPertoAtual = {
            id: `volta_${landAtual.id}`,
            titulo: 'Cidade Segura',
            subtitulo: 'Sem PVP',
            icone: 'escudo',
            cor: '#4ade80',
            ehVolta: true,
          };
        }
      } else if (noBosque) {
        const gPerto = encontrarLotePerto(p.x, p.y);
        if (gPerto) {
          loteGeoPertoIdx = gPerto.idx;
          const regLote = lotesBosque.get(gPerto.idx);
          const meuL = obterMeuLoteAtual();
          const temDono = Boolean(regLote?.dono);
          const ehMeu = ehMeuLoteLocal(regLote);
          const tamAtual = regLote?.tamanho || 1;
          lotePertoAtual = {
            idx: gPerto.idx,
            temDono,
            ehMeu,
            donoNome: regLote?.dono_nome || null,
            tamanho: tamAtual,
            precoCompra: PRECO_COMPRA_LOTE,
            precoExpandir: ehMeu ? precoProximaExpansao(tamAtual) : null,
            jaTenhoOutroLote: Boolean(meuL && meuL.lote_idx !== gPerto.idx),
            ocupadoAcao: ocupadoLoteLocal,
            portaPronta: Boolean(regLote && casaAtual(lerCasa(regLote)).etapa >= 4 && Math.hypot(p.x - portaCasa(gPerto.idx, tamCasaDe(regLote)).x, p.y - portaCasa(gPerto.idx, tamCasaDe(regLote)).y) < 36),
          };
        }
      } else if (!landAtual) {
        SALAS[cena.id]?.npcs.forEach(n => {
          if (Math.hypot(p.x - (n.x * T + 8), p.y - (n.y * T + 14)) < 34) npcAtual = n;
        });
      }

      const mapaW = cena.w * T, mapaH = cena.h * T;
      let focoCamX = p.x;
      let focoCamY = p.y;
      if (noBosque && modoConstruirRef.current && loteConstruindoIdx !== null) {
        const gBuild = LOTES_GEO[loteConstruindoIdx];
        if (gBuild) {
          // Desloca levemente para a direita para centralizar a grade na área livre à esquerda do painel
          focoCamX = gBuild.centroX + Math.round(VW * 0.17);
          focoCamY = gBuild.centroY + 4;
        }
      }
      const camX = mapaW <= VW ? (mapaW - VW) / 2 : Math.max(0, Math.min(mapaW - VW, focoCamX - VW / 2));
      const camY = mapaH <= VH ? (mapaH - VH) / 2 : Math.max(0, Math.min(mapaH - VH, focoCamY - VH / 2));
      ultimaCamX = camX;
      ultimaCamY = camY;
      // efeitos de ambiente
      const maxAmb = bonito ? 10 : 4;
      if (emMapaAberto && ambiente.length < maxAmb && Math.random() < dt * (bonito ? 3 : 1.2)) {
        const coresAmb = landAtual?.id === 'land_picos'
          ? ['#ffffff', '#bae6fd', '#e0f2fe']
          : landAtual?.id === 'land_pantano'
            ? ['#a3e635', '#5eead4', '#d8b4fe']
            : landAtual?.id === 'land_deserto'
              ? ['#fde68a', '#fbbf24', '#fed7aa']
              : ['#ffffff', '#ffe066', '#ffd1e8'];
        ambiente.push({ x: camX + Math.random() * VW, y: camY + VH + 4, vx: (Math.random() - .5) * 8, vy: -14 - Math.random() * 8, vida: 6, cor: coresAmb[Math.floor(Math.random() * coresAmb.length)], tam: 1 });
      }
      ambiente.forEach(q => { q.vida -= dt; q.x += q.vx * dt + Math.sin(agora / 600 + q.y) * .2; q.y += q.vy * dt; });
      for (let i = ambiente.length - 1; i >= 0; i--) if (ambiente[i].vida <= 0 || !emMapaAberto) ambiente.splice(i, 1);

      // ===== desenho =====
      c.setTransform(E, 0, 0, E, 0, 0);
      c.fillStyle = '#14100d'; c.fillRect(0, 0, VW, VH);
      desenharRecorteMapaVisivel(c, cena.mapa, camX, camY, VW, VH);
      c.save(); c.translate(-Math.round(camX), -Math.round(camY));
      if (cena.id.startsWith('casa_')) {
        const loteM = lotesBosque.get(Number(cena.id.slice(5)));
        const moveisCasa = loteM ? lerCasa(loteM).moveis || [] : [];
        for (const m of moveisCasa) MOVEIS_MAPA[m.id]?.desenhar(c, m.x * T, m.y * T, 1);
      }
      if (naVila) {
        c.fillStyle = 'rgba(255,255,255,.7)';
        for (let i = 0; i < 4; i++) { const a = agora / 400 + i * 1.6; c.fillRect(43 * T + 32 + Math.cos(a) * 18, 28 * T + 32 + Math.sin(a) * 18, 2, 2); }
        if (bonito) { // brilho dos lagos
          c.fillStyle = 'rgba(255,255,255,.5)';
          for (let i = 0; i < 10; i++) {
            const fx = 71 * T + ((i * 53 + agora / 30) % (13 * T)), fy = 39 * T + ((i * 37) % (9 * T));
            if (fx >= camX - 8 && fx <= camX + VW + 8 && fy >= camY - 8 && fy <= camY + VH + 8 && Math.sin(agora / 300 + i) > .3) c.fillRect(fx, fy, 3, 1);
          }
          // Lago Harmônico
          for (let i = 0; i < 12; i++) {
            const fx = 70 * T + ((i * 61 + agora / 28) % (24 * T)), fy = 65 * T + ((i * 41) % (16 * T));
            if (Math.abs(fy - 73 * T) > 22 && fx >= camX - 8 && fx <= camX + VW + 8 && fy >= camY - 8 && fy <= camY + VH + 8 && Math.sin(agora / 280 + i) > .35) c.fillRect(fx, fy, 3, 1);
          }
        }
        if (portaAtual) {
          const pt = portaDe(portaAtual as Predio), ay = pt.y - 34 + Math.sin(agora / 150) * 2;
          c.fillStyle = '#1d120d'; c.fillRect(pt.x - 4, ay - 1, 8, 6); c.fillStyle = '#ffcc22'; c.fillRect(pt.x - 3, ay, 6, 2); c.fillRect(pt.x - 2, ay + 2, 4, 1); c.fillRect(pt.x - 1, ay + 3, 2, 1);
        }
        c.font = 'bold 7px sans-serif'; c.textAlign = 'center';
        PREDIOS.forEach(pr => {
          // Placa no chão, na frente do prédio (à esquerda da porta), em pé sobre dois postes
          c.font = 'bold 7px sans-serif';
          const tw = Math.round(c.measureText(pr.nome).width) + 24;
          const X = Math.round(pr.x * T + tw / 2 + 2), Y = (pr.y + pr.h) * T + 24;
          if (X < camX - 100 || X > camX + VW + 100 || Y < camY - 30 || Y > camY + VH + 40) return;
          const L = X - tw / 2, topo = Y - 22;
          c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(L + 2, Y - 1, tw - 4, 3);
          c.fillStyle = '#3b2412'; c.fillRect(L + 5, topo + 14, 3, 8); c.fillRect(L + tw - 8, topo + 14, 3, 8);
          c.fillStyle = '#1d120d'; c.fillRect(L - 1, topo - 1, tw + 2, 17);
          c.fillStyle = '#7c4a1e'; c.fillRect(L, topo, tw, 15);
          c.fillStyle = '#9a5f2a'; c.fillRect(L + 1, topo + 1, tw - 2, 2);
          c.fillStyle = '#ffcc22'; c.fillRect(L, topo + 13, tw, 2);
          desenharIcone(c, pr.icone, L + 3, topo + 3, 9);
          c.textAlign = 'left'; c.fillStyle = '#1d120d'; c.fillText(pr.nome, L + 15, topo + 11);
          c.fillStyle = '#fff7d6'; c.fillText(pr.nome, L + 14, topo + 10);
          c.textAlign = 'center';
        });
        // Placas de nome das regiões
        PLACAS_REGIOES.forEach(pl => {
          const X = pl.x * T + 8, Y = pl.y * T - 10;
          if (X < camX - 90 || X > camX + VW + 90 || Y < camY - 30 || Y > camY + VH + 40) return;
          c.font = 'bold 6.5px sans-serif';
          const tw = Math.max(44, c.measureText(pl.titulo).width + 10);
          const alt = pl.subtitulo ? 16 : 11;
          c.fillStyle = 'rgba(20,14,12,.92)'; c.fillRect(X - tw / 2, Y - alt + 2, tw, alt);
          c.fillStyle = pl.cor; c.fillRect(X - tw / 2, Y + 2, tw, 1.5);
          c.fillStyle = '#fff'; c.fillText(pl.titulo, X, Y - (pl.subtitulo ? 6 : 1));
          if (pl.subtitulo) {
            c.font = 'bold 5px sans-serif';
            c.fillStyle = pl.cor;
            c.fillText(pl.subtitulo, X, Y);
          }
        });
      }
      if (landAtual && landAtual.temBoss) {
        desenharDetalhesArenaBossAnimados(c, landAtual.id, camX, camY, VW, VH, agora, bossAtual?.run || 1);
      }
      if (bossAtual) {
        desenharPedestalRespawnBoss(c, bossAtual, agora);
        desenharPocasBoss(c, bossAtual, agora);
        desenharConesBoss(c, bossAtual, agora);
        desenharAvisosBoss(c, bossAtual, agora);
      }

      // Lotes residenciais no Bosque das Cordas (cache em canvas por lote, redesenha só quando mudar)
      if (noBosque) {
        for (const g of LOTES_GEO) {
          const lxPx = g.tx * T;
          const lyPx = g.ty * T;
          if (
            lxPx + g.w * T < camX - 24 ||
            lxPx > camX + VW + 24 ||
            lyPx + g.h * T < camY - 24 ||
            lyPx > camY + VH + 40
          ) {
            continue;
          }
          const regLote = lotesBosque.get(g.idx);
          if (regLote?.dono) {
            const cvLote = obterCanvasLoteCached(g.idx, regLote, ehMeuLoteLocal(regLote));
            c.drawImage(cvLote, lxPx, lyPx - LOTE_CANVAS_PAD_TOP);
            const casa = lerCasa(regLote);
            if (casa.etapaEmAndamento && casa.fim && Date.now() < Date.parse(casa.fim)) {
              const progresso = progressoCasa(casa);
              const bx = g.centroX - 28, by = g.ty * T - 10;
              c.fillStyle = 'rgba(20,14,12,.9)'; c.fillRect(bx - 2, by - 2, 60, 11);
              c.fillStyle = '#52525b'; c.fillRect(bx, by + 4, 56, 3);
              c.fillStyle = '#facc15'; c.fillRect(bx, by + 4, 56 * progresso, 3);
              c.fillStyle = '#ffffff'; c.font = 'bold 5px sans-serif'; c.textAlign = 'center';
              c.fillText(`Obra ${casa.etapaEmAndamento} · ${Math.round(progresso * 100)}%`, g.centroX, by + 3);
            }
          } else {
            desenharLoteAVendaChao(c, g.idx);
          }
        }
      }

      // Zonas no chão (desenhadas antes dos personagens)
      zonas.forEach(z => {
        const pulse = Math.sin(agora / 90) * 2.5;
        const alpha = Math.min(1, z.vida * 1.4);
        c.save();
        c.globalAlpha = 0.22 * alpha;
        c.fillStyle = z.cor;
        c.beginPath(); c.arc(z.x, z.y, z.raio + pulse, 0, 6.28); c.fill();
        c.globalAlpha = 0.85 * alpha;
        c.strokeStyle = z.tipo === 'vibrato' ? '#e9d5ff' : '#fca5a5';
        c.lineWidth = 2;
        c.beginPath(); c.arc(z.x, z.y, z.raio + pulse, 0, 6.28); c.stroke();
        if (z.tipo === 'vibrato') {
          c.beginPath(); c.arc(z.x, z.y, z.raio * 0.65 - pulse, 0, 6.28); c.stroke();
        }
        c.restore();
      });

      // Rastro simples do Dash
      rastros.forEach(rt => {
        const a = Math.max(0, rt.vida / rt.vidaMax);
        c.fillStyle = `rgba(125,211,252,${(a * 0.48).toFixed(2)})`;
        c.fillRect(rt.x - 5, rt.y - 20, 10, 18);
        c.fillStyle = `rgba(224,242,254,${(a * 0.6).toFixed(2)})`;
        c.fillRect(rt.x - 3, rt.y - 18, 6, 12);
      });

      const ents: { y: number; d: () => void }[] = [];
      // Passagens a pé (estradas) e Portais da Cidade -> Lands distantes
      if (naVila) {
        PASSAGENS_CIDADE.forEach(pas => {
          const px = ((pas.txMin + pas.txMax) / 2) * T;
          const py = ((pas.tyMin + pas.tyMax) / 2) * T;
          if (px < camX - 110 || px > camX + VW + 110 || py < camY - 90 || py > camY + VH + 90) return;
          const ld = LANDS[pas.destino];
          ents.push({
            y: py + 12,
            d: () =>
              desenharPassagemEstrada(
                c,
                px,
                py,
                pas.borda,
                ld.cor,
                pas.placaTitulo,
                pas.placaSubtitulo,
                agora,
              ),
          });
        });
        PORTAIS_CIDADE.forEach(pt => {
          const px = pt.tx * T, py = pt.ty * T;
          if (px < camX - 48 || px > camX + VW + 48 || py < camY - 48 || py > camY + VH + 64) return;
          const ld = LANDS[pt.destino];
          const perto = portalCidadePerto?.id === pt.id;
          ents.push({
            y: py,
            d: () =>
              desenharPortal(
                c,
                px,
                py,
                ld.corPortal,
                ld.corPortalClaro,
                `${ld.nome}`,
                `${ld.nivelTexto}${ld.temBoss ? ' · Boss' : ' · PVP'}`,
                agora,
                perto,
              ),
          });
        });
      }
      // Saída de volta para a Cidade dentro de cada Land (estrada a pé ou portal)
      if (landAtual) {
        for (const ligacao of PORTAIS_LANDS) {
          if (ligacao.origem !== landAtual.id) continue;
          const lx = ligacao.tx * T, ly = ligacao.ty * T;
          if (lx < camX - 48 || lx > camX + VW + 48 || ly < camY - 48 || ly > camY + VH + 48) continue;
          const destino = LANDS[ligacao.destino];
          ents.push({ y: ly, d: () => desenharPortal(c, lx, ly, destino.corPortal, destino.corPortalClaro,
            destino.nome, `${destino.nivelTexto} · ${destino.bossNome}`, agora, Math.hypot(p.x - lx, p.y - ly) < 34) });
        }
        const px = landAtual.portalVolta.tx * T;
        const py = landAtual.portalVolta.ty * T;
        if (px >= camX - 110 && px <= camX + VW + 110 && py >= camY - 90 && py <= camY + VH + 90) {
          if (landAtual.acesso === 'estrada' && landAtual.bordaSaida) {
            const bordaSaida = landAtual.bordaSaida;
            const setaVolta = bordaSaida === 'leste' ? '→ Cidade Segura' : '↓ Cidade Segura';
            ents.push({
              y: py + 12,
              d: () =>
                desenharPassagemEstrada(
                  c,
                  px,
                  py,
                  bordaSaida,
                  '#4ade80',
                  setaVolta,
                  'Voltar à Vila (Sem PVP)',
                  agora,
                ),
            });
          } else {
            const perto = Boolean(portalPertoAtual?.ehVolta);
            ents.push({
              y: py,
              d: () =>
                desenharPortal(
                  c,
                  px,
                  py,
                  '#10b981',
                  '#a7f3d0',
                  'Cidade Segura',
                  'Voltar à Vila',
                  agora,
                  perto,
                ),
            });
          }
        }
      }
      if (noBosque) {
        for (const g of LOTES_GEO) {
          if (
            g.placaX < camX - 70 ||
            g.placaX > camX + VW + 70 ||
            g.placaY < camY - 30 ||
            g.placaY > camY + VH + 30
          ) {
            continue;
          }
          const regLote = lotesBosque.get(g.idx);
          const ehMeu = ehMeuLoteLocal(regLote);
          const pertoPlaca = loteGeoPertoIdx === g.idx;
          ents.push({
            y: g.placaY,
            d: () => desenharPlacaLote(c, g.idx, regLote, ehMeu, pertoPlaca),
          });
        }
      }
      if (emMapaAberto) nosAtivos.forEach(no => {
        if (no.x < camX - 24 || no.x > camX + VW + 24 || no.y < camY - 24 || no.y > camY + VH + 32) return;
        ents.push({
          y: no.y,
          d: () => desenharNoRecurso(c, no, agora),
        });
      });
      if (emMapaAberto) monstrosAtivos.forEach(m => {
        if (m.morto || m.x < camX - 28 || m.x > camX + VW + 28 || m.y < camY - 28 || m.y > camY + VH + 28) return;
        ents.push({
          y: m.y,
          d: () => desenharMonstro(c, m, agora, ciclo.ehNoite),
        });
      });
      if (emMapaAberto) notasAtivas.forEach(nt => {
        if (nt.respawn > 0 || nt.x < camX - 16 || nt.x > camX + VW + 16 || nt.y < camY - 16 || nt.y > camY + VH + 16) return;
        ents.push({ y: nt.y, d: () => {
          const fl = Math.sin(nt.fase) * 2;
          const nx = Math.round(nt.x), ny = Math.round(nt.y - 6 + fl);
          c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(nx - 4, nt.y - 1, 8, 2);
          if (bonito) {
            c.fillStyle = 'rgba(255,224,102,.28)';
            c.beginPath(); c.arc(nx, ny - 2, 7 + Math.sin(nt.fase * 1.5), 0, 6.28); c.fill();
          }
          c.fillStyle = '#1d120d'; c.fillRect(nx - 5, ny - 2, 7, 6); c.fillRect(nx, ny - 11, 3, 11); c.fillRect(nx + 2, ny - 11, 4, 4);
          c.fillStyle = '#ffcc22'; c.fillRect(nx - 4, ny - 1, 5, 4); c.fillRect(nx + 1, ny - 10, 1, 9); c.fillRect(nx + 2, ny - 10, 3, 2);
          c.fillStyle = '#fff9c4'; c.fillRect(nx - 3, ny - 1, 2, 1);
        } });
      });
      if (emMapaAberto) bausAtivos.forEach(b => {
        if (b.respawn > 0 || b.x < camX - 18 || b.x > camX + VW + 18 || b.y < camY - 18 || b.y > camY + VH + 18) return;
        ents.push({ y: b.y, d: () => {
          const bx = Math.round(b.x), by = Math.round(b.y);
          c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(bx - 7, by - 1, 14, 3);
          if (bonito) {
            c.fillStyle = `rgba(250,204,21,${(0.18 + Math.sin(b.fase) * 0.08).toFixed(2)})`;
            c.beginPath(); c.arc(bx, by - 6, 10, 0, 6.28); c.fill();
          }
          c.fillStyle = '#1d120d'; c.fillRect(bx - 7, by - 11, 14, 11);
          c.fillStyle = '#92400e'; c.fillRect(bx - 6, by - 10, 12, 9);
          c.fillStyle = '#b45309'; c.fillRect(bx - 6, by - 10, 12, 4);
          c.fillStyle = '#facc15'; c.fillRect(bx - 6, by - 6, 12, 2);
          c.fillRect(bx - 1, by - 7, 2, 4);
          c.fillStyle = '#fef08a'; c.fillRect(bx - 5, by - 9, 4, 1);
        } });
      });
      if (naVila && mqX >= camX - 24 && mqX <= camX + VW + 24 && mqY >= camY - 40 && mqY <= camY + VH + 24) {
        ents.push({ y: mqY, d: () => {
          desenharBoneco(c, MAESTRO_QUIZ.visual, mqX, mqY, 0, 0);
          const pulo = Math.sin(agora / 250) * 1.5;
          c.fillStyle = '#ffcc22'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center';
          desenharIcone(c, npcAtual === MAESTRO_QUIZ ? 'balao' : 'pergunta', mqX - 6, mqY - 40 + pulo, 12);
          c.font = 'bold 6px sans-serif';
          const tw = c.measureText(MAESTRO_QUIZ.nome).width + 6;
          c.fillStyle = 'rgba(29,18,13,.85)'; c.fillRect(mqX - tw / 2, mqY + 2, tw, 8);
          c.fillStyle = '#ffe066'; c.fillText(MAESTRO_QUIZ.nome, mqX, mqY + 8);
        } });
      }
      if (naVila && evX >= camX - 24 && evX <= camX + VW + 24 && evY >= camY - 40 && evY <= camY + VH + 24) {
        ents.push({ y: evY, d: () => {
          // Painel de Eventos: quadro dourado em pé sobre dois postes (estilo dos telões de ranking)
          const L = evX - 26, topo = evY - 40, brilho = 0.35 + Math.sin(agora / 300) * 0.2;
          c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(L + 4, evY - 1, 44, 3);
          c.fillStyle = '#3b2412'; c.fillRect(L + 8, topo + 28, 3, 12); c.fillRect(L + 41, topo + 28, 3, 12);
          c.fillStyle = `rgba(250,204,21,${brilho.toFixed(2)})`; c.fillRect(L - 3, topo - 3, 58, 35);
          c.fillStyle = '#1d120d'; c.fillRect(L - 1, topo - 1, 54, 31);
          c.fillStyle = '#92400e'; c.fillRect(L, topo, 52, 29);
          c.fillStyle = '#f59e0b'; c.fillRect(L + 1, topo + 1, 50, 9);
          c.fillStyle = '#fde68a'; c.fillRect(L + 1, topo + 1, 50, 2);
          c.font = 'bold 7px sans-serif'; c.textAlign = 'center';
          c.fillStyle = '#3b1d06'; c.fillText('EVENTOS', evX, topo + 9);
          desenharIcone(c, 'moeda', L + 4, topo + 13, 12);
          c.font = 'bold 6px sans-serif'; c.textAlign = 'left';
          c.fillStyle = '#fef3c7'; c.fillText('Gold Land', L + 18, topo + 20);
          c.fillStyle = '#fde047'; c.fillText('10 por dia', L + 18, topo + 27);
          c.textAlign = 'center';
          if (npcAtual === NPC_EVENTOS) desenharIcone(c, 'balao', evX - 6, topo - 16 + Math.sin(agora / 250) * 1.5, 12);
        } });
      }
      if (naVila) {
        const histAtivaDes = obterMissaoHistoriaAtiva(historiaRef.current);
        for (const nh of npcsHistoriaRuntime) {
          if (nh.x < camX - 28 || nh.x > camX + VW + 28 || nh.y < camY - 44 || nh.y > camY + VH + 28) continue;
          const ehAtivo = histAtivaDes?.npcId === nh.def.id;
          const pertoNh = npcAtual?.acao === `historia:${nh.def.id}`;
          ents.push({ y: nh.y, d: () => {
            if (ehAtivo) {
              const pulso = Math.sin(agora / 220) * 1.4;
              c.save();
              c.strokeStyle = '#facc15';
              c.globalAlpha = 0.85;
              c.lineWidth = 1.4;
              c.beginPath();
              c.ellipse(nh.x, nh.y - 1, 9 + pulso, 3.8 + pulso * 0.35, 0, 0, Math.PI * 2);
              c.stroke();
              c.restore();
            }
            desenharBoneco(c, nh.def.visual, nh.x, nh.y, nh.dir, nh.passo);
            const pulo = Math.sin(agora / 240 + nh.def.capitulo) * 1.6;
            const ic = pertoNh ? 'balao' : ehAtivo ? 'pergaminho' : nh.def.icone;
            desenharIcone(c, ic, nh.x - 6, nh.y - 40 + pulo, ehAtivo || pertoNh ? 12 : 10);
            c.font = 'bold 6px sans-serif';
            c.textAlign = 'center';
            const label = ehAtivo ? `${nh.def.nome} ★` : nh.def.nome;
            const tw = c.measureText(label).width + 6;
            c.fillStyle = ehAtivo ? 'rgba(66,32,6,.92)' : 'rgba(29,18,13,.85)';
            c.fillRect(nh.x - tw / 2, nh.y + 2, tw, 8);
            c.fillStyle = ehAtivo ? '#fde047' : nh.def.cor;
            c.fillText(label, nh.x, nh.y + 8);
          } });
        }
      }
      const teloesVisiveis: { telao: TelaoDef; cv: HTMLCanvasElement }[] = [];
      if (naVila) {
        for (const telao of TELOES) {
          const cvT = telaoCanvasesRef.current[telao.id];
          if (!cvT) continue;
          const visivel =
            telao.x + TELAO_W >= camX - 16 &&
            telao.x <= camX + VW + 16 &&
            telao.y + TELAO_H >= camY - 16 &&
            telao.y <= camY + VH + 16;
          if (!visivel) continue;
          teloesVisiveis.push({ telao, cv: cvT });
          const estaPerto = telaoPertoAtual?.id === telao.id;
          ents.push({
            y: telao.peY,
            d: () => desenharTelaoNoMapa(c, cvT, telao, agora, estaPerto),
          });
        }
      }
      if (!emMapaAberto) SALAS[cena.id]?.npcs.forEach(n => {
        const nx = n.x * T + 8, ny = n.y * T + 14;
        ents.push({ y: ny, d: () => {
          desenharBoneco(c, n.visual, nx, ny, 0, 0);
          const pulo = Math.sin(agora / 250 + n.x) * 1.5;
          c.fillStyle = '#ffcc22'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center';
          desenharIcone(c, npcAtual === n ? 'balao' : 'alerta', nx - 6, ny - 40 + pulo, 12);
          c.font = 'bold 6px sans-serif';
          const tw = c.measureText(n.nome).width + 6;
          c.fillStyle = 'rgba(29,18,13,.8)'; c.fillRect(nx - tw / 2, ny + 2, tw, 8);
          c.fillStyle = '#fff'; c.fillText(n.nome, nx, ny + 8);
        } });
      });
      ents.push({ y: p.y, d: () => {
        if (p.inv > 0 && p.dashT <= 0 && Math.floor(agora / 80) % 2) return;
        const minhaAura = minhaAuraRef.current;
        const offCoroa = (minhaAura === 1 ? 5 : 0) + 10; // +10: personagem Vaelmor maior
        desenharAuraBaseTop5(c, minhaAura, p.x, p.y, agora);
        if (p.buffVel > 0) {
          c.strokeStyle = 'rgba(94,234,212,0.7)';
          c.lineWidth = 1.5;
          c.beginPath(); c.arc(p.x, p.y - 2, 9 + Math.sin(agora / 120), 0, 6.28); c.stroke();
        }
        if (p.lento > 0) {
          c.fillStyle = 'rgba(163,230,53,0.45)';
          c.fillRect(p.x - 8, p.y - 2, 16, 4);
        }
        const passoP = len > .15 ? p.passo : 0;
        desenharMontaria(c, montariaAtivaRef.current, p.x, p.y, p.dir, passoP);
        if (!desenharPersonagemLpc(c, visualRuntime, est.classe, p.x, p.y, p.dir, passoP, p.ataque > 0.12)) desenharBoneco(c, visualRuntime, p.x, p.y, p.dir, passoP);
        desenharArmaNaMao(c, est.classe, est.armaEquipada, p.x, p.y, p.dir, passoP, p.ataque > 0.12, 1, agora);
        desenharAuraTopoTop5(c, minhaAura, p.x, p.y, agora);
        c.font = 'bold 6px sans-serif'; c.textAlign = 'center';
        const tw = c.measureText(meuNome).width + 6;
        c.fillStyle = 'rgba(29,18,13,.75)'; c.fillRect(p.x - tw / 2, p.y - 36 - offCoroa, tw, 8);
        c.fillStyle = minhaAura === 1 ? '#fef08a' : '#fff'; c.fillText(meuNome, p.x, p.y - 30 - offCoroa);
        const meuDestEst = meuTituloRef.current ? { titulo: meuTituloRef.current } : null;
        if (meuDestEst) {
          const stTxt = meuDestEst.titulo;
          c.font = 'bold 5.5px sans-serif';
          const stW = c.measureText(stTxt).width + 6;
          const stY = p.y - 45 - offCoroa;
          c.fillStyle = 'rgba(24,14,34,0.82)';
          c.fillRect(p.x - stW / 2, stY, stW, 7);
          c.fillStyle = '#fde047';
          c.fillText(stTxt, p.x, stY + 5.5);
        }
        if (p.silenciado > 0) {
          c.font = 'bold 8px sans-serif';
          c.fillStyle = '#fbbf24';
          desenharIcone(c, 'mudo', p.x - 5, p.y - (meuDestEst ? 57 : 48) - offCoroa, 10);
        }
      } });
      bausBoss.forEach(bb => {
        if (bb.landId !== cena.id) return;
        if (bb.x < camX - 36 || bb.x > camX + VW + 36 || bb.y < camY - 48 || bb.y > camY + VH + 36) return;
        ents.push({ y: bb.y, d: () => desenharBauBossEspecial(c, bb, agora) });
      });
      if (bossAtual && !bossAtual.morto && bossAtual.x >= camX - 88 && bossAtual.x <= camX + VW + 88 && bossAtual.y >= camY - 88 && bossAtual.y <= camY + VH + 100) {
        const bDes = bossAtual;
        ents.push({ y: bDes.y, d: () => desenharBoss(c, bDes, agora) });
      }
      desenharOutros(ents, agora, dt, camX, camY);
      enviar(agora);
      ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
      if (alvoMarcado && alvoMarcado.x >= camX && alvoMarcado.x <= camX + VW
        && alvoMarcado.y >= camY && alvoMarcado.y <= camY + VH) {
        c.strokeStyle = 'rgba(250,204,21,0.82)';
        c.lineWidth = 1;
        c.beginPath();
        c.arc(alvoMarcado.x, alvoMarcado.y + 8, 10, 0, Math.PI * 2);
        c.stroke();
      }

      // Balões de fala do Chat sobre os personagens (por ~5s)
      if (meuBalao) {
        if (agora >= meuBalao.ate) {
          meuBalao = null;
        } else {
          const meuDest = obterDestaqueEstrelasBoss(est.estrelasBoss);
          const offC = minhaAuraRef.current === 1 ? 5 : 0;
          const yBalao = p.y - (meuDest ? 47 : 38) - offC;
          desenharBalaoChat(c, p.x, yBalao, meuBalao.texto, meuBalao.ate - agora, meuBalao.soGrupo);
        }
      }
      outros.forEach((o, id) => {
        if (!o.balao) return;
        if (agora >= o.balao.ate) {
          o.balao = null;
          return;
        }
        if (o.cena !== cena.id) return;
        const doG = ehDoGrupo(id);
        const offC = o.aura === 1 ? 5 : 0;
        const temEst = Boolean(o.estrelasTop && o.estrelasTop.t > 0);
        const yBalao = o.y - (temEst ? (doG ? 57 : 52) : (doG ? 49 : 44)) - offC;
        desenharBalaoChat(c, o.x, yBalao, o.balao.texto, o.balao.ate - agora, o.balao.soGrupo);
      });

      efeitos.forEach(ef => desenharEfeitoVisual(c, ef));
      if (bossAtual) desenharNotasBoss(c, bossAtual);
      if (tirosMonstro.length > 0) desenharTirosMonstro(c, tirosMonstro);

      tiros.forEach(t => {
        if (t.estilo === 'raio') {
          c.fillStyle = 'rgba(244,63,94,.45)';
          c.fillRect(t.x - t.vx * .025 - 4, t.y - t.vy * .025 - 4, 8, 8);
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 4, t.y - 4, 8, 8);
          c.fillStyle = '#f43f5e'; c.fillRect(t.x - 3, t.y - 3, 6, 6);
          c.fillStyle = '#fef08a'; c.fillRect(t.x - 1, t.y - 1, 3, 3);
        } else if (t.estilo === 'tecla') {
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 4, t.y - 5, 8, 10);
          c.fillStyle = t.cor; c.fillRect(t.x - 3, t.y - 4, 6, 8);
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 1, t.y - 4, 2, 4);
        } else if (t.estilo === 'flecha') {
          // Flecha-nota musical disparada pelo arco de cordas
          const ang = Math.atan2(t.vy, t.vx);
          c.save();
          c.translate(t.x, t.y);
          c.rotate(ang);
          c.fillStyle = '#1d120d';
          c.fillRect(-6, -2, 10, 4);
          c.fillRect(1, -4, 6, 6);
          c.fillRect(-6, -4, 3, 3);
          c.fillStyle = t.cor;
          c.fillRect(-5, -1, 8, 2);
          c.fillRect(2, -3, 4, 4);
          c.fillRect(-5, -3, 2, 2);
          c.fillStyle = '#ffffff';
          c.fillRect(3, -2, 1.5, 1.5);
          c.restore();
        } else if (t.estilo === 'energia') {
          c.fillStyle = 'rgba(192,132,252,.35)';
          c.fillRect(t.x - t.vx * .022 - 4, t.y - t.vy * .022 - 4, 8, 8);
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 4, t.y - 4, 8, 8);
          c.fillStyle = t.cor; c.fillRect(t.x - 3, t.y - 3, 6, 6);
          c.fillStyle = '#ffffff'; c.fillRect(t.x - 1, t.y - 1, 2, 2);
        } else if (t.estilo === 'bolinha') {
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 3, t.y - 3, 7, 7);
          c.fillStyle = t.cor; c.fillRect(t.x - 2, t.y - 2, 5, 5);
          c.fillStyle = '#ffffff'; c.fillRect(t.x - 1, t.y - 1, 2, 2);
        } else {
          c.fillStyle = 'rgba(255,204,34,.35)'; c.fillRect(t.x - t.vx * .02 - 3, t.y - t.vy * .02 - 3, 6, 6);
          c.fillStyle = '#1d120d'; c.fillRect(t.x - 4, t.y - 1, 6, 5); c.fillRect(t.x + 1, t.y - 9, 2, 9);
          c.fillStyle = t.cor; c.fillRect(t.x - 3, t.y, 4, 3); c.fillRect(t.x + 2, t.y - 8, 1, 8); c.fillRect(t.x + 2, t.y - 9, 4, 2);
        }
      });
      parts.forEach(q => { c.fillStyle = q.cor; c.globalAlpha = Math.min(1, q.vida * 2.5); c.fillRect(q.x, q.y, q.tam, q.tam); });
      c.globalAlpha = 1;
      if (naVila) {
        borboletas.forEach(b => {
          b.f += dt * 14; b.x += Math.cos(agora / 900 + b.f / 20) * dt * 14; b.y += Math.sin(agora / 700 + b.f / 30) * dt * 10;
          if (b.x < camX - 10 || b.x > camX + VW + 10 || b.y < camY - 10 || b.y > camY + VH + 10) return;
          const a = Math.abs(Math.sin(b.f)) * 2 + .5;
          c.fillStyle = b.cor; c.fillRect(b.x - a - 1, b.y - 1, a, 2); c.fillRect(b.x + 1, b.y - 1, a, 2); c.fillStyle = '#1d120d'; c.fillRect(b.x, b.y - 1, 1, 3);
        });
      }
      if (emMapaAberto) {
        ambiente.forEach(q => { c.globalAlpha = Math.min(.8, q.vida / 2); c.fillStyle = q.cor; c.fillRect(q.x, q.y, 2, 2); c.fillRect(q.x + 1, q.y - 4, 1, 4); c.fillRect(q.x + 1, q.y - 4, 2, 1); });
        c.globalAlpha = 1;
      }
      if (naVila) {
        nuvens.forEach(n => {
          n.x += dt * 6; if (n.x > MW * T + n.r) n.x = -n.r;
          c.fillStyle = 'rgba(20,30,60,.10)';
          c.beginPath(); c.ellipse(n.x, n.y, n.r, n.r * .55, 0, 0, 6.28); c.ellipse(n.x + n.r * .6, n.y + 6, n.r * .7, n.r * .4, 0, 0, 6.28); c.fill();
        });
      }
      // Ciclo de dia e noite + luzes à noite (na cidade e nas Lands; dentro das salas não escurece)
      if (emMapaAberto && ciclo.alphaOverlay > 0.005) {
        c.fillStyle = ciclo.corOverlay;
        c.fillRect(Math.round(camX) - 2, Math.round(camY) - 2, VW + 4, VH + 4);
      }
      if (naVila && ciclo.forcaLuz > 0.05) {
        const fl = ciclo.forcaLuz;
        if (bonito) {
          c.save();
          c.globalCompositeOperation = 'lighter';
          POSTES.forEach(([px, py]) => {
            const lx = px * T + 8, ly = py * T - 8;
            if (lx < camX - 32 || lx > camX + VW + 32 || ly < camY - 32 || ly > camY + VH + 32) return;
            c.fillStyle = `rgba(255,205,100,${(0.14 * fl).toFixed(3)})`;
            c.beginPath(); c.arc(lx, ly, 28, 0, 6.28); c.fill();
            c.fillStyle = `rgba(255,228,145,${(0.24 * fl).toFixed(3)})`;
            c.beginPath(); c.arc(lx, ly, 14, 0, 6.28); c.fill();
            c.fillStyle = `rgba(255,248,200,${(0.45 * fl).toFixed(3)})`;
            c.beginPath(); c.arc(lx, ly, 5, 0, 6.28); c.fill();
          });
          JANELAS_VILA.forEach(j => {
            if (j.x < camX - 24 || j.x > camX + VW + 24 || j.y < camY - 24 || j.y > camY + VH + 24) return;
            c.fillStyle = `rgba(255,200,90,${(0.15 * fl).toFixed(3)})`;
            c.beginPath(); c.arc(j.x + 6, j.y + 5, 16, 0, 6.28); c.fill();
            c.fillStyle = `rgba(255,235,140,${(0.42 * fl).toFixed(3)})`;
            c.fillRect(j.x, j.y, 12, 10);
          });
          c.restore();
        } else {
          POSTES.forEach(([px, py]) => {
            const lx = px * T + 8, ly = py * T - 8;
            if (lx < camX - 20 || lx > camX + VW + 20 || ly < camY - 20 || ly > camY + VH + 20) return;
            c.fillStyle = `rgba(255,224,130,${(0.20 * fl).toFixed(3)})`;
            c.fillRect(lx - 13, ly - 10, 26, 24);
            c.fillStyle = `rgba(255,245,190,${(0.42 * fl).toFixed(3)})`;
            c.fillRect(lx - 4, ly - 3, 8, 7);
          });
          c.fillStyle = `rgba(255,230,130,${(0.42 * fl).toFixed(3)})`;
          JANELAS_VILA.forEach(j => {
            if (j.x < camX - 16 || j.x > camX + VW + 16 || j.y < camY - 16 || j.y > camY + VH + 16) return;
            c.fillRect(j.x, j.y, 12, 10);
          });
        }
        for (const tv of teloesVisiveis) {
          desenharBrilhoTelaoNoite(c, tv.cv, tv.telao, fl, bonito);
        }
      }
      if (landAtual && landAtual.temBoss) {
        desenharLuzesArenaBossNoite(c, landAtual.id, camX, camY, VW, VH, ciclo.forcaLuz, bonito);
      }
      if (noBosque && ciclo.forcaLuz > 0.05) {
        const fl = ciclo.forcaLuz;
        POSTES_BOSQUE.forEach(([px, py]) => {
          const lx = px * T + 8, ly = py * T - 3;
          if (lx < camX - 28 || lx > camX + VW + 28 || ly < camY - 28 || ly > camY + VH + 28) return;
          if (bonito) {
            c.save();
            c.globalCompositeOperation = 'lighter';
            c.fillStyle = `rgba(255,210,110,${(0.15 * fl).toFixed(3)})`;
            c.beginPath(); c.arc(lx, ly, 26, 0, 6.28); c.fill();
            c.fillStyle = `rgba(255,245,190,${(0.35 * fl).toFixed(3)})`;
            c.beginPath(); c.arc(lx, ly, 7, 0, 6.28); c.fill();
            c.restore();
          } else {
            c.fillStyle = `rgba(255,224,130,${(0.18 * fl).toFixed(3)})`;
            c.fillRect(lx - 13, ly - 10, 26, 24);
            c.fillStyle = `rgba(255,245,190,${(0.4 * fl).toFixed(3)})`;
            c.fillRect(lx - 4, ly - 3, 8, 7);
          }
        });
      }
      // Seta/indicador do tutorial apontando o destino
      const alvo = alvoTutorial();
      if (alvo) {
        const dx = alvo.x - p.x, dy = alvo.y - p.y;
        const dist = Math.hypot(dx, dy);
        const pulo = Math.sin(agora / 180) * 2.5;
        if (alvo.x >= camX - 10 && alvo.x <= camX + VW + 10 && alvo.y >= camY - 10 && alvo.y <= camY + VH + 10) {
          const ay = alvo.y - 26 + pulo;
          c.fillStyle = '#1d120d';
          c.beginPath(); c.moveTo(alvo.x, ay + 8); c.lineTo(alvo.x - 6, ay - 1); c.lineTo(alvo.x + 6, ay - 1); c.closePath(); c.fill();
          c.fillStyle = '#ffcc22';
          c.beginPath(); c.moveTo(alvo.x, ay + 6); c.lineTo(alvo.x - 4.5, ay); c.lineTo(alvo.x + 4.5, ay); c.closePath(); c.fill();
        }
        if (dist > 30) {
          const ang = Math.atan2(dy, dx);
          const raio = 22 + Math.sin(agora / 220) * 2;
          const sxA = p.x + Math.cos(ang) * raio;
          const syA = p.y - 10 + Math.sin(ang) * raio;
          c.save();
          c.translate(sxA, syA);
          c.rotate(ang);
          c.fillStyle = '#1d120d';
          c.beginPath(); c.moveTo(7, 0); c.lineTo(-4, -5); c.lineTo(-2, 0); c.lineTo(-4, 5); c.closePath(); c.fill();
          c.fillStyle = '#ffcc22';
          c.beginPath(); c.moveTo(5.5, 0); c.lineTo(-3, -3.5); c.lineTo(-1.5, 0); c.lineTo(-3, 3.5); c.closePath(); c.fill();
          c.restore();
        }
      }
      c.textAlign = 'center';
      c.lineJoin = 'round';
      textos.forEach(t => {
        c.globalAlpha = Math.min(1, t.vida * 2);
        const tamFonte = t.crit ? 14 : t.tam || 9;
        c.font = `900 ${tamFonte}px sans-serif`;
        c.strokeStyle = '#140c08';
        c.lineWidth = t.crit ? 3.2 : t.dano ? 2.6 : 2;
        const tx = Math.round(t.x);
        const ty = Math.round(t.y);
        c.strokeText(t.txt, tx, ty);
        c.fillStyle = t.cor;
        c.fillText(t.txt, tx, ty);
      });
      c.globalAlpha = 1;
      c.restore();

      // Marcadores verdes na borda da tela para membros do grupo na mesma cena
      if (emMapaAberto && grupoMembros.length > 1) {
        grupoMembros.forEach(id => {
          if (id === meuId) return;
          const o = outros.get(id);
          if (!o || o.cena !== cena.id) return;
          const sxG = o.x - camX;
          const syG = o.y - camY;
          if (sxG >= 10 && sxG <= VW - 10 && syG >= 10 && syG <= VH - 10) return;
          const cxT = VW / 2, cyT = VH / 2;
          const dxG = sxG - cxT, dyG = syG - cyT;
          const ang = Math.atan2(dyG, dxG);
          const limX = VW / 2 - 14, limY = VH / 2 - 22;
          const esc = Math.max(Math.abs(dxG) / Math.max(1, limX), Math.abs(dyG) / Math.max(1, limY), 1);
          const bx = cxT + dxG / esc;
          const by = Math.max(32, Math.min(VH - 16, cyT + dyG / esc));
          c.save();
          c.translate(bx, by);
          c.rotate(ang);
          c.fillStyle = '#052e16';
          c.beginPath(); c.moveTo(7, 0); c.lineTo(-4, -5); c.lineTo(-2, 0); c.lineTo(-4, 5); c.closePath(); c.fill();
          c.fillStyle = '#4ade80';
          c.beginPath(); c.moveTo(5.5, 0); c.lineTo(-3, -3.5); c.lineTo(-1.5, 0); c.lineTo(-3, 3.5); c.closePath(); c.fill();
          c.restore();
          const nomeCurto = o.nome.split(' ')[0].slice(0, 8);
          c.font = 'bold 5.5px sans-serif';
          c.textAlign = 'center';
          const twG = c.measureText(nomeCurto).width + 6;
          const lyG = by > VH - 28 ? by - 11 : by + 11;
          c.fillStyle = 'rgba(5,46,22,0.88)';
          c.fillRect(bx - twG / 2, lyG - 5.5, twG, 7);
          c.fillStyle = '#86efac';
          c.fillText(nomeCurto, bx, lyG);
        });
      }

      c.drawImage(vinheta, 0, 0, VW, VH);

      acHud += dt;
      if (acHud > .15) {
        acHud = 0;
        if (conviteAtual && agora - conviteAtual.em > 25000) {
          conviteAtual = null;
          sincronizarGrupoUI();
        }
        atualizarHudAgora();
        {
          // recurso coletável bem perto: o botão Atacar vira "Coletar"
          let maisPerto: NoRecurso | null = null, dMin = 30;
          if (cena.id === 'vila' || ehLand(cena.id)) {
            for (const no of obterNosAtuais()) {
              if (no.respawn > 0) continue;
              const d = Math.hypot(p.x - no.x, p.y - no.y);
              if (d < dMin) { dMin = d; maisPerto = no; }
            }
          }
          const def = maisPerto ? RECURSOS_MAPA[maisPerto.tipo] : null;
          setRecursoPerto(prev => (def ? (prev && prev.nome === def.nome ? prev : { icone: def.icone, nome: def.nome }) : null));
        }
        {
          const meuL = obterMeuLoteAtual();
          const dentro = Boolean(meuL && cena.id === `casa_${meuL.lote_idx}`);
          setNaMinhaCasa(dentro);
          if (dentro && meuL) { const mv = lerCasa(meuL).moveis || []; setMeusMoveisCasa(prev => (JSON.stringify(prev) === JSON.stringify(mv) ? prev : mv)); }
        }
        setPorta(portaAtual); setPortalPerto(portalPertoAtual); setLotePerto(lotePertoAtual); setNpc(npcAtual); setTelaoPerto(telaoPertoAtual); setOnline(Math.max(1 + outros.size, 1 + presenca.filter(o => o.id !== meuId).length));
        const listaOnline: JogadorOnlineItem[] = [];
        outros.forEach((o, id) => {
          const localNome = o.cena === 'vila'
            ? obterRegiao(o.x, o.y).nome
            : ehLand(o.cena)
              ? `${LANDS[o.cena].nome}`
              : (SALAS[o.cena]?.nome || 'Sala');
          listaOnline.push({
            id,
            nome: o.nome,
            cena: o.cena,
            localNome,
            hp: o.hp,
            hpMax: o.hpMax,
            classe: o.classe,
            noMeuGrupo: ehDoGrupo(id),
          });
        });
        // também quem está online em OUTRAS áreas (lista do servidor)
        presenca.forEach(o => {
          if (o.id === meuId || listaOnline.some(j => j.id === o.id)) return;
          const localNome = o.cena === 'vila'
            ? obterRegiao(o.x, o.y).nome
            : ehLand(o.cena)
              ? `${LANDS[o.cena].nome}`
              : (SALAS[o.cena]?.nome || (o.cena.startsWith('casa_') ? 'Dentro de uma casa' : 'Sala'));
          listaOnline.push({ id: o.id, nome: o.nome, cena: o.cena, localNome, hp: 0, hpMax: 0, classe: undefined, noMeuGrupo: ehDoGrupo(o.id) } as JogadorOnlineItem);
        });
        setJogadoresOnline(listaOnline);
        const arenaHud = bossAtual ? obterArenaBoss(bossAtual.landId) : null;
        const distBoss = bossAtual && arenaHud ? Math.hypot(p.x - arenaHud.x, p.y - arenaHud.y) : Infinity;
        if (bossAtual && distBoss <= RAIO_AREA_BOSS + 60) {
          const defB = obterBossDefPorLand(bossAtual.landId, bossAtual.bossIdx);
          setBossHud({
            visivel: true,
            raidId: bossAtual.raidId,
            vivo: !bossAtual.morto,
            nome: defB.nome,
            titulo: defB.titulo,
            conjunto: CONJUNTO_POR_BOSS.get(defB.id)?.join(', '),
            conceitoMusical: defB.conceitoMusical,
            nivel: defB.nivel,
            run: bossAtual.run,
            poderGrupo: Math.round(bossAtual.poderGrupo),
            icone: defB.icone,
            cor: defB.cor,
            hp: Math.max(0, Math.round(bossAtual.hp)),
            hpMax: Math.max(1, Math.round(bossAtual.hpMax)),
            fase: bossAtual.fase,
            ataque: bossAtual.ataque,
            jogadoresPerto: Math.max(1, jogadoresArena.length),
            respawn: Math.ceil(bossAtual.respawn),
            souDono: souDonoBoss,
          });
        } else {
          setBossHud(null);
        }
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    const kd = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      teclas.current[normalizarTecla(e.key)] = true;
    };
    const ku = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      teclas.current[normalizarTecla(e.key)] = false;
    };
    const limparTeclas = () => { teclas.current = {}; };
    const aoEquipar = () => {
      const fresh = lerJSON<Salvo>(CHAVE);
      if (!fresh) return;
      if (fresh.visual && typeof fresh.visual.pele === 'string') {
        visualRuntime = { ...visualRuntime, ...fresh.visual };
      }
      if (fresh.armadurasEquipadas && typeof fresh.armadurasEquipadas === 'object') {
        est.armadurasEquipadas = { ...fresh.armadurasEquipadas };
      } else if (fresh.visual?.armadura) {
        est.armadurasEquipadas = { ...fresh.visual.armadura };
      }
      if (Array.isArray(fresh.armadurasDesbloqueadas)) {
        est.armadurasDesbloqueadas = [...fresh.armadurasDesbloqueadas];
      }
      if (fresh.itensRaid) est.itensRaid = { ...est.itensRaid, ...fresh.itensRaid };
      if (typeof fresh.coins === 'number' && Number.isFinite(fresh.coins)) {
        est.coins = Math.max(0, Math.floor(fresh.coins));
      }
      est.fragmentosArmadura = lerFragmentosArmadura().fragmentos;
      atualizarPoderRef();
      enviar(performance.now(), true);
      atualizarHudAgora();
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', limparTeclas);
    window.addEventListener('accordland_equip', aoEquipar);
    return () => {
      try {
        if (grupoId && grupoMembros.length > 1) {
          const rest = grupoMembros.filter(m => m !== meuId);
          canal.send({ type: 'broadcast', event: 'pt', payload: { acao: 'sair', grupoId, de: meuId, deNome: meuNome, membros: rest.length > 1 ? rest : [] } });
        }
        canal.send({ type: 'broadcast', event: 'sai', payload: { id: meuId } });
      } catch { /* */ }
      window.clearTimeout(timerPresencaIni); window.clearInterval(timerPresenca); miniEstadoRef.current = () => null;
      canal.fechar();
      cancelAnimationFrame(raf);
      if (debounceSalvarLoteTimer) {
        window.clearTimeout(debounceSalvarLoteTimer);
        debounceSalvarLoteTimer = null;
      }
      if (pendenteSalvarConstrucoes && loteConstruindoIdx !== null) {
        const lPend = lotesBosque.get(loteConstruindoIdx);
        if (lPend) void salvarConstrucoesServidor(lPend.construcoes);
      }
      window.removeEventListener('resize', ajustar);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', limparTeclas);
      window.removeEventListener('accordland_equip', aoEquipar);
      salvar();
      salvarPos();
      comandos.current = null;
      setMembrosGrupo([]);
      setConviteGrupo(null);
      setConvidadosRecentes([]);
      setJogadoresOnline([]);
      setPortalPerto(null);
      setLotePerto(null);
      setModoConstruir(false);
      setInfoConstruir(null);
      setBossHud(null);
      setAbrirLojaVisual(false);
      setAbrirChat(false);
    };
  }, [criando, salvo, retrato, qualidade]);

  const joyDown = (e: React.PointerEvent) => {
    if (joy.current.id !== -1 || modalAbertoRef.current || modoConstruirRef.current) return;
    comandos.current?.toqueCanvas(e.clientX, e.clientY);
    joy.current = { id: e.pointerId, ox: e.clientX, oy: e.clientY, dx: 0, dy: 0 };
    setJoyVis({ ox: e.clientX, oy: e.clientY, dx: 0, dy: 0 });
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const joyMove = (e: React.PointerEvent) => {
    if (e.pointerId !== joy.current.id) return;
    let dx = (e.clientX - joy.current.ox) / 45, dy = (e.clientY - joy.current.oy) / 45;
    const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    joy.current.dx = dx; joy.current.dy = dy;
    setJoyVis({ ox: joy.current.ox, oy: joy.current.oy, dx, dy });
  };
  const joyUp = (e: React.PointerEvent) => {
    if (e.pointerId !== joy.current.id) return;
    joy.current = { id: -1, ox: 0, oy: 0, dx: 0, dy: 0 }; setJoyVis(null);
  };
  const segurar = (k: 'atacar' | 'skill1' | 'skill2' | 'dash') => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); botoes.current[k] = true; },
    onPointerUp: () => { botoes.current[k] = false; },
    onPointerLeave: () => { botoes.current[k] = false; },
    onPointerCancel: () => { botoes.current[k] = false; },
  });
  const abrirQuiz = () => {
    const q = sortearPergunta(quizRecentes.current);
    quizRecentes.current = [...quizRecentes.current.slice(-14), q.id];
    setPerguntaQuiz(q);
    aplicarEventoMissao({ tipo: 'falou_npc', nome: MAESTRO_QUIZ.nome, salaId: 'vila' });
  };
  const responderQuiz = (acertou: boolean) => {
    if (acertou) comandos.current?.ganhar(15, 40);
    aplicarEventoMissao({ tipo: 'respondeu_quiz' });
  };
  const proximaPergunta = () => {
    const q = sortearPergunta(quizRecentes.current);
    quizRecentes.current = [...quizRecentes.current.slice(-14), q.id];
    setPerguntaQuiz(q);
  };
  const handleConcluirMissaoHistoria = (missao: MissaoHistoria) => {
    const res = concluirMissaoHistoria(historiaRef.current, missao.id);
    if (res.jaConcluida) return;
    historiaRef.current = res.estado;
    setHistoria(res.estado);
    comandos.current?.recompensaHistoria(missao);
    mostrarToastMissao([`Cap.${missao.capitulo}: ${missao.titulo}`]);
  };
  const handleResgatar = (tipo: 'tutorial' | 'diaria' | 'bonus', id?: string) => {
    const res = resgatarRecompensa(missoesRef.current, tipo, id);
    if (!res) return;
    missoesRef.current = res.estado;
    setMissoes(res.estado);
    comandos.current?.ganhar(res.xp, res.coins);
    if (tipo === 'diaria') comandos.current?.ganharClaves(id === 'dia_monstros' ? 2 : 1);
    mostrarAviso(`Resgatado! +${res.xp} XP · +${res.coins} moedas${tipo === 'diaria' ? ' · clave' : ''}`);
  };
  const handleConfirmarAtributos = (novos: Atributos, novosLivres: number) => {
    comandos.current?.aplicarAtributos(novos, novosLivres);
    mostrarAviso('Atributos atualizados!');
  };
  const falarCom = (n: Npc) => {
    if (n.acao === 'quiz') { abrirQuiz(); return; }
    aplicarEventoMissao({ tipo: 'falou_npc', nome: n.nome, salaId: hud.cena });
    if (n.acao.startsWith('historia:')) {
      const npcDef = obterNpcHistoriaPorId(n.acao.slice('historia:'.length));
      if (npcDef) {
        setNpcHistoriaAberto(npcDef);
        return;
      }
    }
    if (n.acao === 'magias' || n.acao === 'forja') {
      setAbaSalaMagias(n.acao);
      if (n.acao === 'magias') emitirAcaoTutorial('abrir_magias');
      return;
    }
    if (n.acao === 'armaria') { setAbrirArmaria(true); emitirAcaoTutorial('abrir_armaria'); return; }
    if (n.acao === 'arena') { setAbrirArena(true); return; }
    if (n.acao === 'eventos') { setAbrirEventos(true); return; }
    if (n.acao === 'moveis') { setAbrirMoveis('loja'); return; }
    if (n.acao === 'loja_visual') {
      setAbrirLojaVisual(true);
      return;
    }
    if (n.acao === 'embreve' || !onAbrir) { mostrarAviso(n.fala); return; }
    comandos.current?.salvarPos();
    onAbrir(n.acao);
  };

  // Foto do personagem para a Arena: confere a cada 3 s e só envia quando muda (hooks precisam ficar antes de qualquer return)
  const perfilArenaRef = useRef<{ json: string; id: string } | null>(null);
  const perfilArenaEnviadoRef = useRef('');
  useEffect(() => {
    const i = window.setInterval(() => {
      const p = perfilArenaRef.current;
      if (!p) return;
      const chave = `${p.id}|${p.json}`;
      if (chave === perfilArenaEnviadoRef.current) return;
      perfilArenaEnviadoRef.current = chave;
      try { void registrarPerfilArena(JSON.parse(p.json), p.id); } catch { /* */ }
    }, 3000);
    return () => window.clearInterval(i);
  }, []);

  const raiz = 'fixed inset-0 z-[9999] bg-[#14100d] text-white select-none overflow-hidden';
  const estiloRaiz = { touchAction: 'none' as const, WebkitUserSelect: 'none' as const, fontFamily: "'DM Sans', Arial, sans-serif" };
  const seguro = { paddingLeft: 'max(12px, env(safe-area-inset-left))', paddingRight: 'max(12px, env(safe-area-inset-right))' };

  if (retrato) {
    return (
      <div className={raiz} style={estiloRaiz}>
        <div className="h-full flex flex-col items-center justify-center gap-5 p-8 text-center" style={{ background: 'radial-gradient(circle at 50% 40%, #2e7d32, #14100d 75%)' }}>
          <div className="text-7xl" style={{ animation: 'girarCel 1.8s ease-in-out infinite' }}><Icone n="celular" /></div>
          <style>{'@keyframes girarCel{0%,20%{transform:rotate(0)}50%,80%{transform:rotate(-90deg)}100%{transform:rotate(0)}}'}</style>
          <h1 className="text-2xl font-black">Gire o celular</h1>
          <p className="text-white/80 max-w-xs">A Accord Land é jogada com o celular deitado. Se não girar, desative o bloqueio de rotação.</p>
          <div className="max-w-xs rounded-2xl bg-black/45 border border-[#ffcc22]/40 p-3 text-left space-y-1">
            <p className="text-[11px] font-black text-[#ffe066] flex items-center gap-1.5">
              <Icone n={dicaTela.icone} tam={13} /> Dica Musical · {dicaTela.titulo}
            </p>
            <p className="text-xs text-white/85 leading-snug">{dicaTela.texto}</p>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <button type="button" onClick={() => setDicaTela(d => sortearDicaMusical(undefined, d.id))} className="h-11 px-4 rounded-2xl bg-white/10 font-bold text-xs">
              <Icone n="ciclo" /> Outra dica
            </button>
            <button type="button" onClick={onSair} className="h-11 px-6 rounded-2xl bg-white/15 font-bold">Voltar</button>
          </div>
        </div>
      </div>
    );
  }

  if (criando && !nuvemOk) {
    return (
      <div className={raiz} style={estiloRaiz}>
        <div className="h-full flex flex-col items-center justify-center gap-3 text-center p-6">
          <Icone n="nota" tam={40} />
          <p className="font-black text-lg">Buscando sua conta...</p>
          <p className="text-xs text-white/70">Procurando seu personagem salvo na nuvem.</p>
        </div>
      </div>
    );
  }
  if (criando) {
    const salvoEditor = lerJSON<Salvo>(CHAVE);
    const cosmSet = new Set(normalizarCosmeticos(salvoEditor?.cosmeticos || hud.cosmeticos));
    const pelesDisponiveis = [
      ...PELES,
      ...ITENS_LOJA_VISUAL.filter(it => it.categoria === 'pele' && cosmSet.has(it.id)).map(it => String(it.valor)),
    ];
    const cabelosDisponiveis = [
      ...NOMES_CABELO_BASICOS,
      ...ITENS_LOJA_VISUAL.filter(it => it.categoria === 'cabelo' && cosmSet.has(it.id)).map(it => ({
        id: Number(it.valor),
        nome: it.nome,
      })),
    ];
    const olhosDisponiveis = [
      ...NOMES_OLHOS_BASICOS,
      ...ITENS_LOJA_VISUAL.filter(it => it.categoria === 'olhos' && cosmSet.has(it.id)).map(it => ({
        id: Number(it.valor),
        nome: it.nome,
      })),
    ];
    const barbasDisponiveis = [
      { id: 0, nome: 'Sem barba' },
      ...ITENS_LOJA_VISUAL.filter(it => it.categoria === 'barba' && cosmSet.has(it.id)).map(it => ({
        id: Number(it.valor),
        nome: it.nome,
      })),
    ];
    const costasDisponiveis = [
      { id: '', nome: 'Nenhum' },
      ...ITENS_LOJA_VISUAL.filter(it => it.categoria === 'costas' && cosmSet.has(it.id)).map(it => ({
        id: String(it.valor),
        nome: `${it.nome}`,
      })),
    ];
    const opc = (lista: string[], atual: string, set: (v: string) => void) => (
      <div className="flex flex-wrap gap-2">{lista.map(cor => (
        <button key={cor} type="button" onClick={() => set(cor)} className={`w-9 h-9 rounded-xl border-[3px] transition-transform ${atual === cor ? 'border-[#ffcc22] scale-110' : 'border-white/10'}`} style={{ background: cor }} aria-label={cor} />
      ))}</div>
    );
    const chip = (ativo: boolean) => `px-3 h-9 rounded-xl font-bold text-sm ${ativo ? 'bg-[#ff6b00]' : 'bg-white/10'}`;
    return (
      <div className={raiz} style={estiloRaiz}>
        <div className="h-full flex gap-4 py-3" style={{ ...seguro, paddingTop: 'max(12px, env(safe-area-inset-top))', paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          <div className="w-[38%] min-w-[180px] flex flex-col gap-3">
            <div className="flex-1 rounded-3xl flex items-center justify-center relative overflow-hidden" style={{ background: 'radial-gradient(circle at 50% 70%, #8bd36a, #2e7d32)' }}>
              <div className="absolute bottom-0 left-0 right-0 h-1/4 bg-black/10" />
              <BonecoPreview visual={visual} classe={hud.classe} armaId={hud.armaEquipada} dir={dirPreviewCriando} />
              <button
                type="button"
                onClick={() => setDirPreviewCriando(d => (d + 1) % 4)}
                className="absolute bottom-2 right-2 px-2.5 h-8 rounded-xl bg-black/55 border border-white/20 text-xs font-black text-white active:scale-95"
              >
                <Icone n="ciclo" /> Girar
              </button>
            </div>
            <button type="button" onClick={() => {
              const atual = normalizarSalvo(lerJSON<Salvo>(CHAVE) || salvo, instrumento, kit);
              const nivel = atual?.nivel || 1;
              const attr = normalizarAtributos(nivel, atual?.atributos, atual?.pontosLivres);
              const prog = normalizarProgressoCombate(atual, instrumento, kit);
              const visualComArm: VisualComArmadura = {
                ...visual,
                ...(atual?.visual?.armadura ? { armadura: atual.visual.armadura } : {}),
              };
              const novo: Salvo = {
                ...(salvoEditor || {}),
                nome: nomeJogador || atual?.nome || 'Músico',
                visual: visualComArm,
                nivel,
                xp: atual?.xp || 0,
                coins: atual?.coins || 0,
                atributos: attr.atributos,
                pontosLivres: attr.pontosLivres,
                classe: prog.classe,
                armaEquipada: prog.armaEquipada,
                armasDesbloqueadas: prog.armasDesbloqueadas,
                skillsDesbloqueadas: prog.skillsDesbloqueadas,
                skillsEquipadas: prog.skillsEquipadas,
                itensRaid: prog.itensRaid,
                recursos: normalizarRecursos(atual?.recursos),
                armadurasDesbloqueadas: atual?.armadurasDesbloqueadas || [],
                armadurasEquipadas: atual?.armadurasEquipadas || atual?.visual?.armadura || {},
                estrelasBoss: normalizarEstrelasBoss(atual?.estrelasBoss),
                fragmentosArmadura: atual?.fragmentosArmadura || 0,
                fragmentosArmaduraEspeciais: atual?.fragmentosArmaduraEspeciais || 0,
                melhorRunBoss: atual?.melhorRunBoss || 1,
                cosmeticos: normalizarCosmeticos(atual?.cosmeticos || hud.cosmeticos),
                montarias: (atual?.montarias || []).filter(ehMontariaId),
                montariaAtiva: ehMontariaId(atual?.montariaAtiva) ? atual?.montariaAtiva : null,
              };
              localStorage.setItem(CHAVE, JSON.stringify(novo));
              setVisualEquip(visualComArm);
              setSalvo(novo);
              setHud(h => ({
                ...h,
                classe: prog.classe,
                armaEquipada: prog.armaEquipada,
                armasDesbloqueadas: prog.armasDesbloqueadas,
                skillsDesbloqueadas: prog.skillsDesbloqueadas,
                skillsEquipadas: prog.skillsEquipadas,
                itensRaid: prog.itensRaid,
                cosmeticos: novo.cosmeticos || [],
              }));
              setCriando(false);
            }} className="h-12 rounded-2xl bg-[#ff6b00] text-base font-black shadow-lg shrink-0">{salvo ? 'Salvar e voltar' : 'Entrar na Accord Land'}</button>
          </div>
          <div className="flex-1 min-w-0 overflow-y-auto pr-1">
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-xl font-black">Crie seu personagem</h1>
              <button type="button" onClick={onSair} className="w-9 h-9 rounded-full bg-white/10 text-lg shrink-0" aria-label="Sair">✕</button>
            </div>
            <div className="space-y-3 text-sm">
              <div><p className="font-bold mb-1.5 text-white/80">Pele</p>{opc(pelesDisponiveis, visual.pele, v => setVisual({ ...visual, pele: v }))}</div>
              <div><p className="font-bold mb-1.5 text-white/80">Cabelo</p>
                <div className="flex flex-wrap gap-2">{cabelosDisponiveis.map(item => <button key={item.id} type="button" onClick={() => setVisual({ ...visual, cabelo: item.id })} className={chip(visual.cabelo === item.id)}>{item.nome}</button>)}</div>
              </div>
              <div><p className="font-bold mb-1.5 text-white/80">Cor do cabelo</p>{opc(CORES_CABELO, visual.corCabelo, v => setVisual({ ...visual, corCabelo: v }))}</div>
              <div><p className="font-bold mb-1.5 text-white/80">Olhos</p>
                <div className="flex flex-wrap gap-2">{olhosDisponiveis.map(item => <button key={item.id} type="button" onClick={() => setVisual({ ...visual, olhos: item.id })} className={chip(visual.olhos === item.id)}>{item.nome}</button>)}</div>
              </div>
              {barbasDisponiveis.length > 1 && (
                <div><p className="font-bold mb-1.5 text-white/80">Barba</p>
                  <div className="flex flex-wrap gap-2">{barbasDisponiveis.map(item => <button key={item.id} type="button" onClick={() => setVisual({ ...visual, barba: item.id })} className={chip((visual.barba || 0) === item.id)}>{item.nome}</button>)}</div>
                </div>
              )}
              {costasDisponiveis.length > 1 && (
                <div><p className="font-bold mb-1.5 text-white/80">Acessório de costas</p>
                  <div className="flex flex-wrap gap-2">{costasDisponiveis.map(item => <button key={item.id || 'nenhum'} type="button" onClick={() => { setVisual({ ...visual, costas: item.id || undefined }); if (item.id) setDirPreviewCriando(2); }} className={chip((visual.costas || '') === item.id)}>{item.nome}</button>)}</div>
                </div>
              )}
              <div><p className="font-bold mb-1.5 text-white/80">Camisa</p>{opc(CORES_ROUPA, visual.camisa, v => setVisual({ ...visual, camisa: v }))}</div>
              <div><p className="font-bold mb-1.5 text-white/80">Calça</p>{opc(CORES_ROUPA, visual.calca, v => setVisual({ ...visual, calca: v }))}</div>
              <p className="text-xs text-white/55 pt-1"><Icone n="sacola" /> Compre mais peles, cabelos, olhos, barbas e asas na Loja do Seu Zé!</p>
              <div className="rounded-2xl bg-white/[0.06] border border-[#ffcc22]/30 p-2.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-black text-[#ffe066]">
                    <Icone n={dicaTela.icone} tam={13} /> Dica Musical · {dicaTela.titulo}
                  </p>
                  <p className="text-[11px] text-white/80 leading-snug mt-0.5">{dicaTela.texto}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDicaTela(d => sortearDicaMusical(undefined, d.id))}
                  className="px-2 h-7 rounded-lg bg-white/10 text-[10px] font-black text-white shrink-0"
                >
                  <Icone n="ciclo" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const xpMax = xpParaNivel(hud.nivel);
  const pendentesMissoes = contarResgatesPendentes(missoes);
  const classeInfo = hud.classe ? CLASSES_INFO[hud.classe] : null;
  const armaEquipadaDef = obterArma(hud.armaEquipada, hud.classe);
  const skillsEquipadasDef = obterSkillsEquipadasDef(hud.classe, hud.skillsEquipadas, kit);
  const meuIdArena = meuDonoRankingRef.current || String(rankings.poder.find(r => r.nome === (nomeJogador || salvo?.nome))?.id || `local_${nomeJogador || salvo?.nome || 'musico'}`);
  const perfilArena: FotoArena = {
    visual: visualEquip, classe: hud.classe || 'espada', nivel: hud.nivel,
    poder: calcularPoder({ nivel: hud.nivel, atributos: hud.atributos, arma: armaEquipadaDef, armadurasEquipadas: armadurasEquipadasHud }),
    atributos: hud.atributos, arma: hud.armaEquipada || '', armaduras: armadurasEquipadasHud as Record<string, string>,
    niveisArmaduras: (() => { try { return JSON.parse(localStorage.getItem(CHAVE) || '{}').niveisArmaduras || {}; } catch { return {}; } })(),
    skills: [skillsEquipadasDef[0].id, skillsEquipadasDef[1].id],
  };
  const perfilArenaJson = JSON.stringify(perfilArena);
  // (sem hook aqui: este trecho vem depois de um return antecipado; o envio é feito pelo intervalo lá em cima)
  perfilArenaRef.current = salvo && meuIdArena ? { json: perfilArenaJson, id: meuIdArena } : null;
  const modalAberto = abrirMenu || abrirMissoes || perguntaQuiz !== null || npcHistoriaAberto !== null || abrirAtributos || abrirRanking || (abrirArena && !arenaAtiva) || abrirEventos || abaSalaMagias !== null || abrirArmaria || abrirLojaVisual || abrirChat || abrirGrupo || precisaEscolherClasse || guias.menuAberto;
  const alternarQualidade = () => {
    const q: Qualidade = qualidade === 'leve' ? 'bonito' : 'leve';
    localStorage.setItem(CHAVE_QUAL, q);
    setQualidade(q);
    mostrarAviso(q === 'bonito' ? 'Gráficos: Bonito' : 'Gráficos: Leve');
  };

  return (
    <div className={raiz} style={estiloRaiz}>
      <canvas
        ref={canvasRef}
        onPointerDown={e => { if (!arenaAtiva) comandos.current?.toqueCanvas(e.clientX, e.clientY); }}
        className="absolute inset-0 w-full h-full"
        style={{ imageRendering: 'pixelated' }}
      />
      {!modoConstruir && (
        <div
          className="absolute left-0 bottom-0 w-1/2 h-3/4"
          onPointerDown={joyDown}
          onPointerMove={joyMove}
          onPointerUp={joyUp}
          onPointerCancel={joyUp}
        />
      )}
      {!modoConstruir && (joyVis ? (
        <div className="absolute pointer-events-none" style={{ left: joyVis.ox - 55, top: joyVis.oy - 55 }}>
          <div className="w-[110px] h-[110px] rounded-full bg-black/25 border-[3px] border-white/40" />
          <div className="absolute w-12 h-12 rounded-full bg-white/80 border-[3px] border-white shadow" style={{ left: 31 + joyVis.dx * 36, top: 31 + joyVis.dy * 36 }} />
        </div>
      ) : (
        <div
          data-tutorial="joystick"
          className="absolute pointer-events-none w-[108px] h-[108px] rounded-full bg-[#140e0b]/25 border-2 border-white/25 flex items-center justify-center"
          style={{ left: 'max(24px, env(safe-area-inset-left))', bottom: 'max(18px, env(safe-area-inset-bottom))' }}
        >
          <div className="w-11 h-11 rounded-full bg-white/40" />
        </div>
      ))}

      {!criando && !retrato && !arenaAtiva && <FeedRecompensas />}
      {!criando && !retrato && !arenaAtiva && montarias.length > 0 && (
        <div className="absolute top-16 right-2 z-20 flex gap-1 rounded-xl bg-[#21152c]/90 border border-[#c4b5fd]/50 p-1">
          {montarias.map(id => <button key={id} type="button" title={MONTARIAS[id].descricao} onClick={() => {
            const proxima = montariaAtiva === id ? null : id;
            const s = lerJSON<Salvo>(CHAVE);
            localStorage.setItem(CHAVE, JSON.stringify({ ...s, montariaAtiva: proxima }));
            setMontariaAtiva(proxima);
          }} className={`h-8 px-2 rounded-lg text-[10px] font-black ${montariaAtiva === id ? 'bg-[#c4b5fd] text-[#21152c]' : 'bg-white/10 text-white'}`}>
            <Icone n="montaria" /> {montariaAtiva === id ? 'Desmontar' : MONTARIAS[id].nome}
          </button>)}
        </div>
      )}
      {!criando && !retrato && !arenaAtiva && (
        <MiniMapa
          obterEstado={obterMiniEstado}
          nomeCena={(id: string) => id === 'vila' ? 'Cidade' : (LANDS as Record<string, { nome: string }>)[id]?.nome || SALAS[id]?.nome || (id.startsWith('casa_') ? 'Dentro de uma casa' : 'Accord Land')}
          onConvidar={(id: string) => comandos.current?.convidarGrupo(id)}
        />
      )}
      <HudAccordLand
        recursoPerto={recursoPerto}
        nomeJogador={salvo?.nome || nomeJogador || 'Músico'}
        visual={visualEquip}
        nivel={hud.nivel}
        poder={poderAtual}
        xp={hud.xp}
        xpMax={xpMax}
        coins={hud.coins}
        clavesDouradas={hud.clavesDouradas}
        hp={arenaAtiva && hudArena ? hudArena.hp : hud.hp}
        hpMax={arenaAtiva && hudArena ? hudArena.hpMax : hud.hpMax}
        cd1={arenaAtiva && hudArena ? hudArena.cd1 : hud.cd1}
        cd2={arenaAtiva && hudArena ? hudArena.cd2 : hud.cd2}
        cdDash={arenaAtiva && hudArena ? hudArena.cdDash : hud.cdDash}
        cena={arenaAtiva ? 'coliseu' : hud.cena}
        horaTxt={hud.horaTxt}
        ehNoite={hud.ehNoite}
        zonaSegura={arenaAtiva ? false : hud.zonaSegura}
        atributos={hud.atributos}
        pontosLivres={hud.pontosLivres}
        buffVel={hud.buffVel}
        silenciado={hud.silenciado}
        lentoJogador={hud.lentoJogador}
        online={online}
        qualidade={qualidade}
        kit={kit}
        classeInfo={classeInfo}
        armaEquipada={armaEquipadaDef}
        skillsEquipadas={skillsEquipadasDef}
        missoes={missoes}
        historia={historia}
        pendentesMissoes={pendentesMissoes}
        membrosGrupo={membrosGrupo}
        conviteGrupo={conviteGrupo}
        bossHud={arenaAtiva ? null : bossHud}
        agenda={agenda}
        estrelasBoss={hud.estrelasBoss}
        porta={arenaAtiva ? null : porta}
        portalPerto={arenaAtiva ? null : portalPerto}
        lotePerto={arenaAtiva ? null : lotePerto}
        recursos={hud.recursos}
        modoConstruir={modoConstruir}
        npc={arenaAtiva ? null : npc}
        telaoPerto={arenaAtiva ? null : telaoPerto}
        bannerRegiao={arenaAtiva ? null : bannerRegiao}
        toastMissao={arenaAtiva ? '' : toastMissao}
        aviso={arenaAtiva ? '' : aviso}
        modalAberto={modalAberto}
        abrirMenu={abrirMenu}
        segurar={segurar}
        onToggleMenu={() => { if (!arenaAtiva) setAbrirMenu(v => !v); }}
        onFecharMenu={() => setAbrirMenu(false)}
        onAbrirMissoes={() => { if (!arenaAtiva) { setAbrirMissoes(true); emitirAcaoTutorial('abrir_missoes'); } }}
        onAbrirTutoriais={() => { guias.pular(); guias.setMenuAberto(true); }}
        onAbrirGrupo={() => { setAbrirGrupo(true); emitirAcaoTutorial('abrir_grupo'); }}
        onAbrirAtributos={() => { setAbrirAtributos(true); emitirAcaoTutorial('abrir_atributos'); }}
        onAbrirForjaArmaduras={() => { setAbrirArmaria(true); emitirAcaoTutorial('abrir_armaria'); }}
        onAbrirVisual={() => setCriando(true)}
        onAlternarQualidade={alternarQualidade}
        onTrocarNome={!apelido && apelidoConferido ? () => setAbrirNovoNome(true) : undefined}
        onEventos={() => setAbrirEventos(true)}
        onAbrirRanking={(aba) => {
          setAbaRanking(aba || 'xp');
          setAbrirRanking(true);
          emitirAcaoTutorial('abrir_ranking');
          if (telaoPerto && aba === telaoPerto.id) emitirAcaoTutorial('ver_telao');
        }}
        onSair={onSair}
        onEntrarPorta={pr => comandos.current?.entrar(pr)}
        onUsarPortal={() => comandos.current?.usarPortal()}
        onComprarLote={idx => comandos.current?.comprarLote(idx)}
        onExpandirLote={() => comandos.current?.expandirLote()}
        onAbrirConstruir={() => comandos.current?.entrarModoConstruir()}
        onEntrarCasa={idx => comandos.current?.entrarCasa(idx)}
        onComprarClave={() => comandos.current?.comprarClave()}
        onFalarNpc={falarCom}
        onAceitarConvite={() => comandos.current?.aceitarConvite()}
        onRecusarConvite={() => comandos.current?.recusarConvite()}
      />

      {modoConstruir && infoConstruir && (
        <PainelConstrucao
          loteIdx={infoConstruir.loteIdx}
          tamanho={infoConstruir.tamanho}
          casa={infoConstruir.casa}
          recursos={hud.recursos}
          claves={hud.clavesDouradas}
          statusSalvo={statusSalvoLote}
          ocupado={ocupadoLote}
          onIniciar={() => comandos.current?.iniciarEtapaCasa()}
          onAcelerar={() => comandos.current?.acelerarCasa()}
          onCor={cor => comandos.current?.corCasa(cor)}
          onConcluir={() => comandos.current?.sairModoConstruir()}
        />
      )}

      {abrirAtributos && (
        <PainelAtributosPoder
          nivel={hud.nivel}
          atributos={hud.atributos}
          pontosLivres={hud.pontosLivres}
          kit={kit}
          classeInfo={classeInfo}
          arma={armaEquipadaDef}
          armadurasEquipadas={armadurasEquipadasHud}
          skillsEquipadas={skillsEquipadasDef}
          onConfirmar={handleConfirmarAtributos}
          onFechar={() => setAbrirAtributos(false)}
        />
      )}
      {abrirMissoes && (
        <PainelMissoes
          missoes={missoes}
          historia={historia}
          onResgatar={handleResgatar}
          onFechar={() => setAbrirMissoes(false)}
        />
      )}
      {npcHistoriaAberto && (
        <ModalHistoriaNpc
          npc={npcHistoriaAberto}
          historia={historia}
          classeJogador={hud.classe}
          onConcluirMissao={handleConcluirMissaoHistoria}
          onFechar={() => setNpcHistoriaAberto(null)}
        />
      )}
      {transicaoDica && !modalAberto && (
        <div
          onClick={() => setTransicaoDica(null)}
          className="fixed inset-x-0 bottom-5 z-30 flex justify-center px-3 pointer-events-none"
        >
          <div
            className="pointer-events-auto max-w-md w-full rounded-2xl bg-[#140e0b]/92 backdrop-blur-md border-2 px-3.5 py-2 shadow-2xl flex items-start gap-2.5"
            style={{ borderColor: `${transicaoDica.cor}99` }}
          >
            <span className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
              <Icone n={transicaoDica.dica.icone} tam={18} />
            </span>
            <div className="min-w-0 flex-1 leading-snug">
              <p className="text-[10px] font-black uppercase tracking-wider" style={{ color: transicaoDica.cor }}>
                {transicaoDica.titulo} · Dica Musical
              </p>
              <p className="text-xs font-black text-[#ffe066] truncate">{transicaoDica.dica.titulo}</p>
              <p className="text-[11px] text-white/85 leading-tight mt-0.5">{transicaoDica.dica.texto}</p>
            </div>
          </div>
        </div>
      )}
      {perguntaQuiz && (
        <ModalQuiz
          key={perguntaQuiz.id}
          pergunta={perguntaQuiz}
          onResponder={responderQuiz}
          onProxima={proximaPergunta}
          onFechar={() => setPerguntaQuiz(null)}
        />
      )}
      {abrirRanking && (
        <ModalRanking
          rankings={rankings}
          abaInicial={abaRanking}
          carregando={carregandoRanking}
          nomeJogador={nomeJogador}
          nomeAlternativo={salvo?.nome}
          meuId={meuIdArena}
          onAtualizar={() => { void atualizarRanking(); }}
          onFechar={() => setAbrirRanking(false)}
        />
      )}
      {abrirNovoNome && <ModalNovoNome
        nomeAtual={nomeJogador || salvo?.nome || 'Músico'}
        onTrocado={(novo) => {
          setApelido(novo);
          setAbrirNovoNome(false);
          try { const sv = JSON.parse(localStorage.getItem(CHAVE) || '{}'); sv.nome = novo; localStorage.setItem(CHAVE, JSON.stringify(sv)); } catch { /* */ }
          setSalvo(prev => (prev ? { ...prev, nome: novo } : prev));
        }}
        onFechar={() => setAbrirNovoNome(false)}
      />}
      {abrirEventos && <ModalEventos
        resumo={resumoGold}
        onEntrar={() => { setAbrirEventos(false); setResumoGold(null); comandos.current?.entrarGoldLand(); }}
        onFechar={() => { setAbrirEventos(false); setResumoGold(null); }}
      />}
      {goldHud && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex items-center gap-3 rounded-xl bg-black/60 border border-yellow-400/60 px-3 py-1 text-xs font-black text-white">
          <span className="text-yellow-300 flex items-center gap-1"><Icone n="moeda" tam={13} />Gold Land</span>
          <span>{Math.floor(goldHud.seg / 60)}:{String(goldHud.seg % 60).padStart(2, '0')}</span>
          <span className="text-yellow-200">{goldHud.moedas.toLocaleString('pt-BR')} de ouro</span>
        </div>
      )}
      {abrirArena && <ModalArena
        ranking={rankings.poder}
        meuId={meuIdArena}
        perfil={perfilArena}
        canvas={canvasRef}
        joy={joy}
        botoes={botoes}
        teclas={teclas}
        onEstadoLuta={setHudArena}
        onIniciarLuta={() => { botoes.current = { atacar: false, skill1: false, skill2: false, dash: false }; setHudArena(null); arenaAtivaRef.current = true; comandos.current?.entrarColiseu(); setArenaAtiva(true); }}
        onFimLuta={() => { comandos.current?.voltarColiseu(); arenaAtivaRef.current = false; setArenaAtiva(false); setHudArena(null); }}
        onMoedas={q => comandos.current?.ganhar(0, q)}
        onMontaria={id => { if (concederMontaria(id)) mostrarAviso(`Montaria rara: ${MONTARIAS[id].nome}. ${MONTARIAS[id].descricao}`); }}
        onRanking={() => { setAbrirArena(false); setAbaRanking('arena'); setAbrirRanking(true); }}
        onFechar={() => setAbrirArena(false)}
      />}
      {abaSalaMagias && hud.classe && (
        <ModalSalaMagias
          abaInicial={abaSalaMagias}
          classe={hud.classe}
          kit={kit}
          nivel={hud.nivel}
          moedas={hud.coins}
          itensRaid={hud.itensRaid}
          armasDesbloqueadas={hud.armasDesbloqueadas}
          armaEquipada={hud.armaEquipada || armaEquipadaDef?.id || ''}
          skillsDesbloqueadas={hud.skillsDesbloqueadas}
          skillsEquipadas={[skillsEquipadasDef[0].id, skillsEquipadasDef[1].id]}
          onDesbloquearSkill={sk => comandos.current?.desbloquearSkill(sk)}
          onEquiparSkill={(id, slot) => comandos.current?.equiparSkill(id, slot)}
          onDesbloquearArma={arma => comandos.current?.desbloquearArma(arma)}
          onEquiparArma={id => comandos.current?.equiparArma(id)}
          onFechar={() => setAbaSalaMagias(null)}
        />
      )}
      {abrirArmaria && <ModalArmaria onFechar={() => setAbrirArmaria(false)} />}
      {naMinhaCasa && !abrirMoveis && (
        <button type="button" data-tutorial="decorar" onClick={() => { setAbrirMoveis('decorar'); emitirAcaoTutorial('decorar'); }}
          className="absolute z-20 left-1/2 -translate-x-1/2 px-5 h-11 rounded-2xl font-black text-[#2a120a]"
          style={{ bottom: 'max(14px, env(safe-area-inset-bottom))', background: 'linear-gradient(180deg,#fde68a,#f59e0b)', boxShadow: '0 4px 0 #92400e' }}>
          Decorar
        </button>
      )}
      {abrirMoveis && (
        <ModalMoveis modo={abrirMoveis} onFechar={() => setAbrirMoveis(null)} colocados={meusMoveisCasa}
          onColocar={id => comandos.current?.colocarMovel?.(id)} onRemover={i => comandos.current?.removerMovel?.(i)} />
      )}
      {abrirGrupo && (
        <ModalGrupo
          meuId={meuIdHud}
          meuNome={salvo?.nome || nomeJogador || 'Músico'}
          minhaClasse={hud.classe}
          meuLocal={hud.regiaoNome}
          meuHp={hud.hp}
          meuHpMax={hud.hpMax}
          membrosGrupo={membrosGrupo}
          jogadoresOnline={jogadoresOnline}
          conviteRecebido={conviteGrupo}
          convidadosRecentes={convidadosRecentes}
          onConvidar={id => comandos.current?.convidarGrupo(id)}
          onAceitarConvite={() => comandos.current?.aceitarConvite()}
          onRecusarConvite={() => comandos.current?.recusarConvite()}
          onSairGrupo={() => comandos.current?.sairGrupo()}
          onFechar={() => setAbrirGrupo(false)}
        />
      )}
      {abrirLojaVisual && (
        <ModalLojaVisual
          visualAtual={visualEquip}
          moedas={hud.coins}
          cosmeticosComprados={hud.cosmeticos}
          onComprar={item => comandos.current?.comprarCosmetico(item)}
          onEquipar={item => comandos.current?.equiparCosmetico(item)}
          onFechar={() => setAbrirLojaVisual(false)}
        />
      )}
      <ChatAccordLand
        aberto={abrirChat}
        ocultarBotao={modoConstruir || (modalAberto && !abrirChat)}
        emGrupo={membrosGrupo.length > 1}
        mensagens={mensagensChat}
        onAbrir={() => setAbrirChat(true)}
        onFechar={() => setAbrirChat(false)}
        onEnviar={(txt, soG) => comandos.current?.enviarChat(txt, soG) ?? false}
      />
      {precisaEscolherClasse && (
        <ModalEscolhaClasse
          onEscolher={cl => comandos.current?.definirClasse(cl)}
        />
      )}
      <TutorialGuiado tutorial={retrato ? null : guias.tutorial} passo={guias.ativo?.passo || 0} onPular={guias.pular} />
      {guias.menuAberto && <MenuTutoriais vistos={guias.vistos} onAbrir={id => guias.iniciar(id, id === 'classe' && hud.classe ? 1 : id === 'casa' && lotePerto?.ehMeu ? (lotePerto.portaPronta ? 4 : 1) : 0, true)} onFechar={() => guias.setMenuAberto(false)} />}
    </div>
  );
}

function BonecoPreview({ visual, classe, armaId, dir = 0 }: { visual: Visual; classe?: ClasseId; armaId?: string; dir?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const c = cv.getContext('2d')!; c.imageSmoothingEnabled = false;
    let raf = 0;
    const tick = (t: number) => {
      c.clearRect(0, 0, cv.width, cv.height);
      if (!desenharPersonagemLpc(c, visual, classe, 52, 78, dir, t / 170, false, 2.5)) desenharBoneco(c, visual, 52, 78, dir, t / 170, 2.5);
      desenharArmaNaMao(c, classe, armaId, 52, 78, dir, t / 170, false, 2.5, t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visual, classe, armaId, dir]);
  return <canvas ref={ref} width={104} height={92} className="w-40 h-36" style={{ imageRendering: 'pixelated' }} />;
}
