import { useEffect, useRef, useState } from 'react';
import { obterSkillPorId, type ClasseId } from './classes';
import { desenharArmaNaMao, desenharBoneco } from './desenho';
import { criarEfeitoVisual, desenharEfeitoVisual, type EfeitoVisual } from './efeitos';
import { Icone } from './Icone';
import { criarMonstroLand, desenharMonstro, type Monstro } from './monstros';
import type { LandId } from './lands';
import { diaCuiaba, type FotoArena, type JogadorArena } from './arena';
import { defesa, status } from './LutaColiseu';

// Tela de Eventos + Gold Land: sobrevivência com ondas sem parar; os monstros dourados só dão moedas.
// Entradas: 10 "claves do evento" por dia (não acumulam; separadas das claves douradas da casa).

const CHAVE_CLAVES = 'accordland_eventos_claves';
const CHAVE_RECORDE = 'accordland_goldland_recorde';
export const CLAVES_EVENTO_DIA = 10;

function lerUsadas(): number {
  try { const x = JSON.parse(localStorage.getItem(CHAVE_CLAVES) || '{}'); return x.dia === diaCuiaba() ? Number(x.usadas) || 0 : 0; } catch { return 0; }
}
function gastarClave(): boolean {
  const usadas = lerUsadas();
  if (usadas >= CLAVES_EVENTO_DIA) return false;
  try { localStorage.setItem(CHAVE_CLAVES, JSON.stringify({ dia: diaCuiaba(), usadas: usadas + 1 })); } catch { /* */ }
  return true;
}
const lerRecorde = () => { try { return Number(localStorage.getItem(CHAVE_RECORDE)) || 0; } catch { return 0; } };

const W = 320, H = 180;
const LANDS_FORMAS: LandId[] = ['land_pantano', 'land_bosque', 'land_deserto', 'land_picos', 'land_baiao', 'land_pop', 'land_rock', 'land_blues', 'land_reggae', 'land_bossa', 'land_choro'];
const CURAS: Record<string, number> = { escudo_fermata: .32, ritmo_ferro: .35, canto_curativo: .3, coro_celestial: .18, acorde_maior: .22, luau: .25 };
type Resumo = { seg: number; moedas: number; abates: number; recorde: number; novo: boolean };
type Txt = { x: number; y: number; t: number; s: string; cor: string };

let fundoCache: HTMLCanvasElement | null = null;
function fundo(): HTMLCanvasElement {
  if (fundoCache) return fundoCache;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#b7791f'; c.fillRect(0, 0, W, H);
  let s = 11; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 260; i++) { c.fillStyle = r() > .5 ? '#c98a2a' : '#a86b17'; c.fillRect(Math.floor(r() * W), Math.floor(r() * H), 2 + Math.floor(r() * 3), 1); }
  for (let i = 0; i < 26; i++) { const x = Math.floor(r() * W), y = Math.floor(r() * H); c.fillStyle = '#fde68a'; c.fillRect(x, y, 2, 2); c.fillStyle = '#f59e0b'; c.fillRect(x + 1, y + 1, 1, 1); }
  c.fillStyle = '#78350f'; c.fillRect(0, 0, W, 6); c.fillRect(0, H - 4, W, 4); c.fillRect(0, 0, 4, H); c.fillRect(W - 4, 0, 4, H);
  c.fillStyle = '#facc15'; for (let x = 6; x < W; x += 16) c.fillRect(x, 2, 6, 2);
  fundoCache = cv; return cv;
}

function Partida({ eu, onFim }: { eu: JogadorArena; onFim: (r: Resumo) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ctl = useRef({ x: 0, y: 0, ataque: false, s1: false, s2: false, dash: false });
  const joy = useRef<{ id: number; ox: number; oy: number; x: number; y: number } | null>(null);
  const [visor, setVisor] = useState({ hp: 1, seg: 0, moedas: 0, cd1: 0, cd2: 0 });

  useEffect(() => {
    const c = canvas.current?.getContext('2d'); if (!c) return;
    c.imageSmoothingEnabled = false;
    const st = status(eu), def = defesa(eu);
    const skills = [0, 1].map(i => eu.skills[i] ? obterSkillPorId(eu.skills[i], { skill1: { id: '' }, skill2: { id: '' } } as never) : null);
    const p = { x: W / 2, y: H / 2 + 10, hp: st.hpMax, dir: 0, ataque: 0, cd: [0, 0], dash: 0, inv: 0, passo: 0 };
    let monstros: Monstro[] = [], visuais: EfeitoVisual[] = [], textos: Txt[] = [];
    let tempo = 0, moedas = 0, abates = 0, spawnT = 0.6, numSpawn = 0, fim = false, ui = 0, raf = 0, anterior = performance.now();
    const alcance = (st.arma?.alcance || 40) * .8;

    const nascer = () => {
      const variedade = Math.min(LANDS_FORMAS.length, 2 + Math.floor(tempo / 15));
      const land = LANDS_FORMAS[Math.floor(Math.random() * variedade)];
      const lado = Math.floor(Math.random() * 4);
      const pos = lado === 0 ? { x: 10 + Math.random() * (W - 20), y: 12 } : lado === 1 ? { x: 10 + Math.random() * (W - 20), y: H - 8 } : lado === 2 ? { x: 10, y: 14 + Math.random() * (H - 24) } : { x: W - 10, y: 14 + Math.random() * (H - 24) };
      const m = criarMonstroLand(land, pos, false, false, 1, false);
      const forte = ++numSpawn % 14 === 0;
      m.dourado = true; m.elite = forte;
      m.hp = m.max = Math.round(st.danoBase * (1.5 + tempo / 22) * (forte ? 4 : 1));
      m.danoBase = Math.max(1, Math.round(st.hpMax * (0.035 + tempo / 2600) * (forte ? 1.6 : 1)));
      m.coinsBase = Math.round((8 + tempo * 0.2) * (forte ? 5 : 1));
      m.velMult = Math.min(2.3, m.velMult * (1 + tempo / 140));
      m.escala = Math.min(1.6, m.escala * (forte ? 1.35 : 1));
      m.cdAcao = 0.4;
      monstros.push(m);
    };
    const ferir = (m: Monstro, mult: number) => {
      const crit = Math.random() < st.chanceCrit;
      const dano = Math.max(1, Math.round(st.danoBase * mult * (crit ? 1.6 : 1)));
      m.hp -= dano; m.hit = .12; m.barraVidaT = 1.5;
      if (textos.length < 24) textos.push({ x: m.x, y: m.y - 18, t: .5, s: String(dano), cor: crit ? '#fef08a' : '#ffffff' });
      if (m.hp <= 0 && !m.morto) {
        m.morto = 1; abates++;
        const q = Math.max(1, Math.round(m.coinsBase * (0.9 + Math.random() * 0.25)));
        moedas += q;
        if (textos.length < 24) textos.push({ x: m.x, y: m.y - 26, t: .8, s: `+${q}`, cor: '#facc15' });
      }
    };
    const maisPerto = () => {
      let alvo: Monstro | null = null, d = 1e9;
      for (const m of monstros) { if (m.morto) continue; const dd = Math.hypot(m.x - p.x, m.y - p.y); if (dd < d) { d = dd; alvo = m; } }
      return { alvo, d };
    };
    const virarPara = (m: Monstro) => { const dx = m.x - p.x, dy = m.y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 3 : 1 : dy > 0 ? 0 : 2; };
    const usarSkill = (i: number) => {
      const sk = skills[i]; const id = sk?.id || eu.skills[i] || '';
      p.cd[i] = Math.max(i === 0 ? .6 : 1, (sk?.recarga || 4) * st.fatorRecarga);
      visuais.push(criarEfeitoVisual(id, p.x, p.y - 8, p.dir, sk?.cor));
      if (CURAS[id]) { p.hp = Math.min(st.hpMax, p.hp + Math.round(st.hpMax * CURAS[id])); textos.push({ x: p.x, y: p.y - 30, t: .7, s: 'cura', cor: '#4ade80' }); }
      const raio = 72, mult = i === 0 ? 1.8 : 2.4;
      for (const m of monstros) if (!m.morto && Math.hypot(m.x - p.x, m.y - p.y) < raio) { ferir(m, mult); m.atordoado = .4; }
    };
    const key = (ev: KeyboardEvent) => {
      const b = ev.type === 'keydown', k = ev.key.toLowerCase(), t = ctl.current;
      if (['arrowleft', 'a'].includes(k)) t.x = b ? -1 : 0;
      if (['arrowright', 'd'].includes(k)) t.x = b ? 1 : 0;
      if (['arrowup', 'w'].includes(k)) t.y = b ? -1 : 0;
      if (['arrowdown', 's'].includes(k)) t.y = b ? 1 : 0;
      if (k === ' ' || k === 'j') t.ataque = b;
      if (k === '1') t.s1 = b;
      if (k === '2') t.s2 = b;
      if (k === 'shift') t.dash = b;
    };
    window.addEventListener('keydown', key); window.addEventListener('keyup', key);

    const quadro = (agora: number) => {
      const dt = Math.min(.05, (agora - anterior) / 1000); anterior = agora;
      if (fim) return;
      tempo += dt;
      const t = ctl.current;
      p.ataque = Math.max(0, p.ataque - dt); p.cd = [Math.max(0, p.cd[0] - dt), Math.max(0, p.cd[1] - dt)]; p.dash = Math.max(0, p.dash - dt); p.inv = Math.max(0, p.inv - dt);
      const len = Math.hypot(t.x, t.y);
      if (len > .15) {
        const v = st.velocidade * .8 * Math.min(1, len);
        p.x = Math.max(12, Math.min(W - 12, p.x + t.x / len * v * dt));
        p.y = Math.max(22, Math.min(H - 6, p.y + t.y / len * v * dt));
        p.dir = Math.abs(t.x) > Math.abs(t.y) ? t.x > 0 ? 3 : 1 : t.y > 0 ? 0 : 2;
        p.passo += dt * 8;
      }
      if (t.dash && p.dash <= 0) {
        const dx = len > .15 ? t.x / len : [0, -1, 0, 1][p.dir], dy = len > .15 ? t.y / len : [1, 0, -1, 0][p.dir];
        p.x = Math.max(12, Math.min(W - 12, p.x + dx * 46)); p.y = Math.max(22, Math.min(H - 6, p.y + dy * 46));
        p.dash = st.cdDash; p.inv = .3;
      }
      if (t.ataque && p.ataque <= 0) {
        p.ataque = .48 / (st.arma?.velocidade || 1);
        const { alvo, d } = maisPerto();
        if (alvo) virarPara(alvo);
        visuais.push(criarEfeitoVisual(`ataque_${eu.classe}`, p.x, p.y - 8, p.dir));
        if (alvo && d < alcance + 8) for (const m of monstros) if (!m.morto && Math.hypot(m.x - alvo.x, m.y - alvo.y) < 20) ferir(m, 1);
      }
      if (t.s1 && p.cd[0] <= 0) usarSkill(0);
      if (t.s2 && p.cd[1] <= 0) usarSkill(1);

      spawnT -= dt;
      if (spawnT <= 0) {
        spawnT = Math.max(.2, 1.05 - tempo / 110);
        const n = 1 + Math.floor(tempo / 50);
        for (let i = 0; i < n && monstros.length < 40; i++) nascer();
      }
      for (const m of monstros) {
        m.fase += dt * 6; m.hit = Math.max(0, m.hit - dt); m.barraVidaT = Math.max(0, m.barraVidaT - dt);
        if (m.morto) { m.morto += dt; continue; }
        if (m.atordoado > 0) { m.atordoado -= dt; continue; }
        const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1;
        if (d > 9) { const v = 34 * m.velMult; m.x += dx / d * v * dt; m.y += dy / d * v * dt; }
        m.cdAcao -= dt;
        if (d < 14 && m.cdAcao <= 0 && p.inv <= 0) {
          m.cdAcao = .9;
          const dano = Math.max(1, Math.round(m.danoBase * (1 - Math.min(.6, def / 200))));
          p.hp -= dano; p.inv = .2;
          if (textos.length < 24) textos.push({ x: p.x, y: p.y - 30, t: .5, s: `-${dano}`, cor: '#f87171' });
        }
      }
      monstros = monstros.filter(m => !m.morto || m.morto < 1.35);
      visuais = visuais.filter(f => (f.vida -= dt) > 0);
      textos = textos.filter(x => { x.t -= dt; x.y -= 18 * dt; return x.t > 0; });

      // desenho
      c.drawImage(fundo(), 0, 0);
      const ents: { y: number; d: () => void }[] = [];
      for (const m of monstros) {
        if (m.morto) { const a = 1 - (m.morto - 1) / .35; if (a > 0) ents.push({ y: m.y, d: () => { c.globalAlpha = Math.max(0, a); desenharMonstro(c, m, agora, false); c.globalAlpha = 1; } }); }
        else ents.push({ y: m.y, d: () => desenharMonstro(c, m, agora, false) });
      }
      ents.push({ y: p.y, d: () => {
        if (p.inv > 0 && Math.floor(agora / 60) % 2) c.globalAlpha = .5;
        desenharBoneco(c, { ...eu.visual, armadura: eu.armaduras } as never, p.x, p.y, p.dir, p.passo, 1);
        desenharArmaNaMao(c, eu.classe as ClasseId, eu.arma, p.x, p.y, p.dir, p.passo, p.ataque > 0, 1);
        c.globalAlpha = 1;
      } });
      ents.sort((a, b) => a.y - b.y).forEach(e => e.d());
      for (const f of visuais) desenharEfeitoVisual(c, f);
      c.font = 'bold 7px sans-serif'; c.textAlign = 'center';
      for (const x of textos) { c.fillStyle = '#1d120d'; c.fillText(x.s, x.x + 1, x.y + 1); c.fillStyle = x.cor; c.fillText(x.s, x.x, x.y); }

      if (agora - ui > 120) { ui = agora; setVisor({ hp: Math.max(0, p.hp / st.hpMax), seg: Math.floor(tempo), moedas, cd1: p.cd[0], cd2: p.cd[1] }); }
      if (p.hp <= 0) {
        fim = true;
        const seg = Math.floor(tempo), antigo = lerRecorde(), novo = seg > antigo;
        if (novo) { try { localStorage.setItem(CHAVE_RECORDE, String(seg)); } catch { /* */ } }
        onFim({ seg, moedas, abates, recorde: Math.max(seg, antigo), novo });
        return;
      }
      raf = requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);
    return () => { fim = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key); window.removeEventListener('keyup', key); };
  }, [eu, onFim]);

  const segurar = (k: 'ataque' | 's1' | 's2' | 'dash') => ({
    onPointerDown: (ev: React.PointerEvent) => { ev.preventDefault(); ev.stopPropagation(); ctl.current[k] = true; },
    onPointerUp: () => { ctl.current[k] = false; }, onPointerCancel: () => { ctl.current[k] = false; }, onPointerLeave: () => { ctl.current[k] = false; },
  });
  const joyDown = (ev: React.PointerEvent) => { if (ev.clientX > window.innerWidth / 2) return; ev.currentTarget.setPointerCapture(ev.pointerId); joy.current = { id: ev.pointerId, ox: ev.clientX, oy: ev.clientY, x: ev.clientX, y: ev.clientY }; };
  const joyMove = (ev: React.PointerEvent) => {
    const j = joy.current; if (!j || j.id !== ev.pointerId) return;
    j.x = ev.clientX; j.y = ev.clientY;
    const dx = j.x - j.ox, dy = j.y - j.oy, d = Math.hypot(dx, dy), r = 44;
    ctl.current.x = d > 6 ? dx / Math.max(d, r) : 0; ctl.current.y = d > 6 ? dy / Math.max(d, r) : 0;
  };
  const joyUp = (ev: React.PointerEvent) => { if (joy.current?.id !== ev.pointerId) return; joy.current = null; ctl.current.x = 0; ctl.current.y = 0; };
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const btn = 'rounded-full border-2 font-black text-[11px] flex items-center justify-center select-none active:scale-95';
  return (
    <div className="fixed inset-0 z-[70] bg-[#1b1206] text-white select-none" style={{ touchAction: 'none' }} onPointerDown={joyDown} onPointerMove={joyMove} onPointerUp={joyUp} onPointerCancel={joyUp}>
      <canvas ref={canvas} width={W} height={H} className="absolute inset-0 m-auto" style={{ width: 'min(100vw, 177.7vh)', height: 'min(56.25vw, 100vh)', imageRendering: 'pixelated' }} />
      <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-xl bg-black/55 px-3 py-1 text-xs font-black pointer-events-none">
        <span className="text-amber-200">{fmt(visor.seg)}</span>
        <span className="flex items-center gap-1 text-yellow-300"><Icone n="moeda" tam={13} />{visor.moedas.toLocaleString('pt-BR')}</span>
        <div className="w-28 h-2.5 rounded bg-zinc-700 overflow-hidden"><div className="h-full bg-emerald-400" style={{ width: `${visor.hp * 100}%` }} /></div>
      </div>
      <div className="absolute right-3 bottom-3 grid grid-cols-3 gap-2 items-end" style={{ paddingRight: 'env(safe-area-inset-right)' }}>
        <button type="button" {...segurar('dash')} className={`${btn} w-12 h-12 bg-sky-700/80 border-sky-300`}>Dash</button>
        <button type="button" {...segurar('s1')} className={`${btn} w-14 h-14 bg-violet-700/80 border-violet-300 ${visor.cd1 > 0 ? 'opacity-50' : ''}`}>{visor.cd1 > 0 ? Math.ceil(visor.cd1) : 'Magia 1'}</button>
        <button type="button" {...segurar('s2')} className={`${btn} w-14 h-14 bg-fuchsia-700/80 border-fuchsia-300 ${visor.cd2 > 0 ? 'opacity-50' : ''}`}>{visor.cd2 > 0 ? Math.ceil(visor.cd2) : 'Magia 2'}</button>
        <span />
        <button type="button" {...segurar('ataque')} className={`${btn} col-span-2 justify-self-end w-20 h-20 bg-amber-600/90 border-amber-200 text-sm`}>Atacar</button>
      </div>
      <p className="absolute left-3 bottom-3 text-[10px] text-amber-100/70 pointer-events-none max-w-[40%]">Arraste na metade esquerda para andar.</p>
    </div>
  );
}

export function ModalEventos({ perfil, nome, onMoedas, onFechar }: { perfil: FotoArena; nome: string; onMoedas: (q: number) => void; onFechar: () => void }) {
  const [usadas, setUsadas] = useState(lerUsadas);
  const [partida, setPartida] = useState(0);
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const eu = useRef<JogadorArena>({ ...perfil, id: 'eu', nome, pontos: 0 });
  const restantes = Math.max(0, CLAVES_EVENTO_DIA - usadas);
  const entrar = () => { if (!gastarClave()) return; setUsadas(lerUsadas()); setResumo(null); setPartida(n => n + 1); };
  const fimRef = useRef((r: Resumo) => { onMoedas(r.moedas); setResumo(r); setPartida(0); });

  if (partida > 0) return <Partida key={partida} eu={eu.current} onFim={fimRef.current} />;
  return (
    <div className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-3" onClick={onFechar}>
      <div className="w-full max-w-md rounded-3xl border-2 border-amber-400/70 text-white p-4 shadow-2xl" style={{ background: 'linear-gradient(180deg,#3b2410,#1b120b)' }} onClick={e => e.stopPropagation()}>
        {resumo ? (
          <div className="text-center">
            <p className="font-black text-amber-200 text-lg flex items-center justify-center gap-2"><Icone n="moeda" tam={22} /> Fim da Gold Land</p>
            <div className="grid grid-cols-3 gap-2 my-3">
              <div className="rounded-xl bg-black/35 p-2"><p className="text-[10px] text-white/60">Sobreviveu</p><p className="font-black text-xl">{resumo.seg}s</p></div>
              <div className="rounded-xl bg-black/35 p-2"><p className="text-[10px] text-white/60">Ouro</p><p className="font-black text-xl text-yellow-300">{resumo.moedas.toLocaleString('pt-BR')}</p></div>
              <div className="rounded-xl bg-black/35 p-2"><p className="text-[10px] text-white/60">Derrotados</p><p className="font-black text-xl">{resumo.abates}</p></div>
            </div>
            <p className="text-xs text-amber-100/80 mb-3">{resumo.novo ? 'Novo recorde!' : `Seu recorde: ${resumo.recorde}s`}</p>
            <div className="flex gap-2">
              <button type="button" disabled={restantes <= 0} onClick={entrar} className="flex-1 h-11 rounded-xl font-black text-[#2a1606] disabled:opacity-40" style={{ background: 'linear-gradient(180deg,#fde68a,#f59e0b)', boxShadow: '0 3px 0 #92400e' }}>Jogar de novo ({restantes})</button>
              <button type="button" onClick={onFechar} className="px-4 h-11 rounded-xl bg-white/10 font-bold">Voltar à cidade</button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-2">
              <p className="font-black text-amber-200 text-lg flex items-center gap-2"><Icone n="trofeu" tam={22} /> Eventos</p>
              <span className="text-xs font-black rounded-lg bg-black/40 px-2 py-1 flex items-center gap-1"><Icone n="clave" tam={13} /> {restantes}/{CLAVES_EVENTO_DIA} hoje</span>
            </div>
            <div className="rounded-2xl border border-yellow-400/50 p-3" style={{ background: 'linear-gradient(135deg,#7c4a03,#2b1a05)' }}>
              <p className="font-black text-yellow-300 flex items-center gap-2"><Icone n="moeda" tam={18} /> Gold Land</p>
              <p className="text-xs text-white/85 mt-1">Monstros dourados sem parar, cada vez mais fortes. Eles só dão moedas. Quanto mais tempo sobreviver, mais ouro!</p>
              <p className="text-[11px] text-amber-100/70 mt-1">Acelerando: na música é quando o andamento vai ficando mais rápido, igual aqui.</p>
              <p className="text-[11px] text-amber-100/70">Recorde: {lerRecorde()}s · Você não perde nada ao cair.</p>
              <button type="button" disabled={restantes <= 0} onClick={entrar} className="mt-2 w-full h-11 rounded-xl font-black text-[#2a1606] disabled:opacity-40" style={{ background: 'linear-gradient(180deg,#fde68a,#f59e0b)', boxShadow: '0 3px 0 #92400e' }}>
                {restantes > 0 ? 'Entrar (gasta 1 clave do evento)' : 'Claves acabaram. Volte amanhã!'}
              </button>
            </div>
            <p className="text-[10px] text-white/50 mt-2">Você ganha 10 claves do evento por dia. Elas não acumulam e não são as claves douradas da casa.</p>
            <button type="button" onClick={onFechar} className="mt-2 w-full h-10 rounded-xl bg-white/10 font-bold">Fechar</button>
          </>
        )}
      </div>
    </div>
  );
}
