import { useEffect, useRef, useState, type RefObject } from 'react';
import { calcularStatus } from './atributos';
import { obterArma, obterSkillPorId, type ClasseId } from './classes';
import { obterArmaduraPorId, type ArmadurasEquipadas } from './armaduras';
import { desenharArmaNaMao, desenharBoneco } from './desenho';
import { desenharPersonagemLpc } from './personagemLpc';
import { criarEfeitoVisual, desenharEfeitoVisual, type EfeitoVisual } from './efeitos';
import { desenharPublicoColiseu, montarColiseu, COLISEU_H, COLISEU_W } from './coliseu';
import type { JogadorArena } from './arena';

const W = COLISEU_W, H = COLISEU_H;
type Lutador = { x: number; y: number; hp: number; max: number; ataque: number; cd: [number, number]; dash: number; inv: number; lento: number; stun: number; velo: number; dir: number; perfil: JogadorArena };
type Zona = { dono: Lutador; alvo: Lutador; x: number; y: number; raio: number; vida: number; tick: number; intervalo: number; mult: number; segue: boolean; cor: string };
type Estado = { a: Lutador; b: Lutador; tempo: number; fim: boolean; efeitos: { x: number; y: number; t: number; cor: string }[]; visuais: EfeitoVisual[]; zonas: Zona[] };
const limitar = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
export function defesa(p: JogadorArena) {
  let soma = 0, conjunto = '' , iguais = 0, base = 0;
  for (const peca of ['capacete', 'peito', 'botas']) {
    const id = p.armaduras[peca], a = obterArmaduraPorId(id);
    if (!a || a.peca !== peca) continue;
    soma += Math.round(a.defesa * (1 + .08 * (p.niveisArmaduras?.[id] || 0)));
    if (a.conjunto === conjunto || !conjunto) { conjunto = a.conjunto; iguais++; base += a.defesa; }
  }
  return soma + (iguais === 3 ? Math.round(base * .2) : 0);
}
export function status(p: JogadorArena) {
  const base = calcularStatus(p.nivel, p.atributos);
  const arma = obterArma(p.arma, p.classe as ClasseId);
  return { ...base, arma, hpMax: base.hpMax + (arma?.bonus.vidaMax || 0), danoBase: base.danoBase + (arma?.dano || 0),
    chanceCrit: Math.min(.75, base.chanceCrit + (arma?.bonus.critPct || 0) / 100),
    fatorRecarga: Math.max(.4, base.fatorRecarga * (1 - (arma?.bonus.recargaPct || 0) / 100)) };
}
function criar(perfil: JogadorArena, x: number): Lutador {
  const hp = status(perfil).hpMax;
  return { perfil, x, y: 205, hp, max: hp, ataque: 0, cd: [0, 0], dash: 0, inv: 0, lento: 0, stun: 0, velo: 0, dir: x < W / 2 ? 3 : 1 };
}
function golpe(estado: Estado, atacante: Lutador, defensor: Lutador, indice = -1) {
  if (atacante.stun > 0) return;
  const st = status(atacante.perfil);
  if (indice >= 0 && !atacante.perfil.skills[indice]) return;
  const skill = indice >= 0 ? obterSkillPorId(atacante.perfil.skills[indice] || '', { skill1: { id: '' }, skill2: { id: '' } } as never) : null;
  // Mesmo dano-base, crítico e redução por armadura usados no combate PVP.
  const id = skill?.id || '';
  const area = /fermata|oitava|falsete|coro|tempestade|sismica|terremoto|prato|rufo|grave_profundo|acorde_maior/.test(id);
  const alcance = indice >= 0 ? area ? 66 : /disparo_crescendo|flecha|solo_rasgado|agudo|nota/.test(id) ? 145 : 90 : (st.arma?.alcance || 40);
  if (indice >= 0) atacante.cd[indice] = Math.max(indice === 0 ? .45 : .8, (skill?.recarga || 4) * st.fatorRecarga);
  else atacante.ataque = .48 / (st.arma?.velocidade || 1);
  estado.visuais.push(criarEfeitoVisual(id || `ataque_${atacante.perfil.classe}`, atacante.x, atacante.y - 8, atacante.dir, skill?.cor));
  const cura = id === 'escudo_fermata' ? .32 : id === 'ritmo_ferro' ? .35 : id === 'canto_curativo' ? .3 : id === 'coro_celestial' ? .18 : id === 'acorde_maior' ? .22 : id === 'luau' ? .25 : 0;
  if (cura) { atacante.hp = Math.min(atacante.max, atacante.hp + Math.round(atacante.max * cura)); estado.efeitos.push({ x: atacante.x, y: atacante.y - 20, t: .35, cor: '#4ade80' }); if (/canto_curativo|ritmo_ferro|luau/.test(id)) { atacante.velo = 3.5; return; } }
  const zonas: Record<string, [number, number, number, number, boolean]> = {
    distorcao: [46, 2.5, .45, .48, false], vibrato: [62, 2.4, .6, .38, true],
    armadilha_acorde: [50, 3, .5, .52, false], eco_arcano: [52, 2.8, .45, .56, false],
    solo_trovao: [58, 2.8, .5, .58, true],
  };
  if (zonas[id]) {
    const [raio, vida, intervalo, mult, segue] = zonas[id];
    const avancar = id === 'armadilha_acorde' || id === 'eco_arcano' ? 27 : 0;
    const d = Math.hypot(defensor.x - atacante.x, defensor.y - atacante.y) || 1;
    estado.zonas.push({ dono: atacante, alvo: defensor, x: atacante.x + (defensor.x - atacante.x) / d * avancar, y: atacante.y + (defensor.y - atacante.y) / d * avancar, raio, vida, tick: 0, intervalo, mult, segue, cor: skill?.cor || '#a78bfa' });
    return;
  }
  if (Math.hypot(atacante.x - defensor.x, atacante.y - defensor.y) > alcance + 8 || defensor.inv > 0) return;
  const multSkill: Record<string, number> = {
    arpejo: 1.3, batida_forte: 1.45, solo_rasgado: 1.15, escala_ascendente: 1.1,
    slap: 1.35, grave_profundo: 1.4, acorde_maior: 1.2, agudo: 1.25, prato: 1.3,
    rufo: 1.5, dedilhado: 1.4, nota: 1,
    corte_staccato: 1.35, laminas_oitava: 1.45, escudo_fermata: .85, golpe_fortissimo: 1.85,
    tempestade_clave: .95, flecha_harmonica: 1.3, chuva_notas: 1.36, disparo_crescendo: 1.9,
    orbe_melodia: 1.35, falsete_astral: 1.55, coro_celestial: .95, impacto_bumbo: 1.5,
    batida_sismica: 1.55, solo_trovao: .58, terremoto_compasso: 2.05,
  };
  const mult = indice < 0 ? 1 : multSkill[id] || 1.15;
  const crit = Math.random() < st.chanceCrit;
  const bruto = Math.max(1, Math.round(st.danoBase * mult * (crit ? 1.6 : 1)));
  const dano = Math.max(1, Math.round(bruto * (1 - Math.min(.6, defesa(defensor.perfil) / 200))));
  defensor.hp = Math.max(0, defensor.hp - dano);
  defensor.inv = .16;
  if (/slap|prato|fortissimo|falsete_astral|batida_sismica|terremoto/.test(id)) defensor.stun = id === 'terremoto_compasso' ? 2 : 1.3;
  if (/armadilha|distorcao|eco_arcano|vibrato/.test(id)) defensor.lento = 2;
  estado.efeitos.push({ x: defensor.x, y: defensor.y - 18, t: .3, cor: skill?.cor || (crit ? '#facc15' : '#f87171') });
}
function desenhar(c: CanvasRenderingContext2D, e: Estado) {
  c.drawImage(montarColiseu(), 0, 0);
  desenharPublicoColiseu(c, e.tempo);
  for (const z of e.zonas) { c.fillStyle = z.cor; c.fillRect(z.x - z.raio, z.y - 2, z.raio * 2, 2); c.fillRect(z.x - z.raio, z.y + z.raio / 3, z.raio * 2, 2); }
  for (const l of [e.a, e.b]) {
    const v = { ...l.perfil.visual, armadura: l.perfil.armaduras };
    if (!desenharPersonagemLpc(c, v, l.perfil.classe as ClasseId, l.x, l.y, l.dir, e.tempo * 8, l.ataque > 0, 1.7)) desenharBoneco(c, v, l.x, l.y, l.dir, e.tempo * 8, 1.7);
    desenharArmaNaMao(c, l.perfil.classe as ClasseId, l.perfil.arma, l.x, l.y, l.dir, e.tempo * 8, l.ataque > 0, 1.7);
  }
  for (const efeito of e.visuais) desenharEfeitoVisual(c, efeito);
  for (const fx of e.efeitos) { c.fillStyle = fx.cor; c.fillRect(fx.x - 11, fx.y - 4, 22, 3); c.fillRect(fx.x - 2, fx.y - 13, 4, 18); }
}
export type EstadoHudColiseu = { hp: number; hpMax: number; cd1: number; cd2: number; cdDash: number };
export function LutaColiseu({ eu, sombra, canvas, joy, botoes, teclas, onEstado, onTerminar }: {
  eu: JogadorArena; sombra: JogadorArena;
  canvas: RefObject<HTMLCanvasElement | null>;
  joy: RefObject<{ dx: number; dy: number }>;
  botoes: RefObject<{ atacar: boolean; skill1: boolean; skill2: boolean; dash: boolean }>;
  teclas: RefObject<Record<string, boolean>>;
  onEstado: (estado: EstadoHudColiseu) => void;
  onTerminar: (venceu: boolean) => void;
}) {
  const onEstadoRef = useRef(onEstado);
  const onTerminarRef = useRef(onTerminar);
  onEstadoRef.current = onEstado;
  onTerminarRef.current = onTerminar;
  const [visor, setVisor] = useState({ eu: 1, sombra: 1, tempo: 90 });
  useEffect(() => {
    const c = canvas.current?.getContext('2d'); if (!c) return;
    const e: Estado = { a: criar(eu, 130), b: criar(sombra, 350), tempo: 0, fim: false, efeitos: [], visuais: [], zonas: [] };
    let raf = 0, anterior = performance.now(), inicio = anterior, ui = 0;
    onEstadoRef.current({ hp: e.a.hp, hpMax: e.a.max, cd1: 0, cd2: 0, cdDash: 0 });
    const quadro = (agora: number) => {
      const dt = Math.min(.1, (agora - anterior) / 1000); anterior = agora;
      if (!e.fim) {
        e.tempo = (agora - inicio) / 1000;
        for (const l of [e.a, e.b]) { l.ataque = Math.max(0, l.ataque - dt); l.cd = [Math.max(0, l.cd[0] - dt), Math.max(0, l.cd[1] - dt)]; l.dash = Math.max(0, l.dash - dt); l.inv = Math.max(0, l.inv - dt); l.lento = Math.max(0, l.lento - dt); l.stun = Math.max(0, l.stun - dt); l.velo = Math.max(0, l.velo - dt); l.hp = Math.min(l.max, l.hp + status(l.perfil).regenHp * dt); }
        const ctl = botoes.current, k = teclas.current, st = status(e.a.perfil);
        let dx = joy.current.dx, dy = joy.current.dy;
        if (k.ArrowLeft || k.a) dx = -1; if (k.ArrowRight || k.d) dx = 1;
        if (k.ArrowUp || k.w) dy = -1; if (k.ArrowDown || k.s) dy = 1;
        const len = Math.hypot(dx, dy) || 1;
        e.a.x = limitar(e.a.x + dx / len * st.velocidade * (e.a.velo ? 1.25 : 1) * (e.a.lento ? .55 : 1) * (e.a.stun ? 0 : 1) * dt, 34, W - 34);
        e.a.y = limitar(e.a.y + dy / len * st.velocidade * (e.a.velo ? 1.25 : 1) * (e.a.lento ? .55 : 1) * (e.a.stun ? 0 : 1) * dt, 159, H - 22);
        if (dx || dy) e.a.dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 3 : 1 : dy > 0 ? 0 : 2;
        if ((ctl.dash || k.Shift) && e.a.dash <= 0) { e.a.x = limitar(e.a.x + (dx || (e.b.x > e.a.x ? 1 : -1)) * 50, 34, W - 34); e.a.dash = st.cdDash; e.a.inv = .16; }
        if ((ctl.atacar || k[' ']) && e.a.ataque <= 0) golpe(e, e.a, e.b);
        if ((ctl.skill1 || k.q) && e.a.cd[0] <= 0) golpe(e, e.a, e.b, 0);
        if ((ctl.skill2 || k.e) && e.a.cd[1] <= 0) golpe(e, e.a, e.b, 1);
        const distancia = Math.hypot(e.a.x - e.b.x, e.a.y - e.b.y), sb = status(e.b.perfil);
        if (distancia > Math.max(35, (sb.arma?.alcance || 40) * .75)) {
          e.b.x = limitar(e.b.x + (e.a.x - e.b.x) / distancia * sb.velocidade * .75 * (e.b.velo ? 1.25 : 1) * (e.b.lento ? .55 : 1) * (e.b.stun ? 0 : 1) * dt, 34, W - 34);
          e.b.y = limitar(e.b.y + (e.a.y - e.b.y) / distancia * sb.velocidade * .75 * (e.b.velo ? 1.25 : 1) * (e.b.lento ? .55 : 1) * (e.b.stun ? 0 : 1) * dt, 159, H - 22);
        }
        e.b.dir = e.a.x < e.b.x ? 1 : 3;
        if (e.b.ataque <= 0 && distancia < (sb.arma?.alcance || 40) + 5) golpe(e, e.b, e.a);
        if (e.b.cd[0] <= 0 && distancia < 95) golpe(e, e.b, e.a, 0);
        if (e.b.cd[1] <= 0 && distancia < 95) golpe(e, e.b, e.a, 1);
        if (e.b.dash <= 0 && distancia < 60 && Math.random() < .012) { e.b.x = limitar(e.b.x + (e.b.x < e.a.x ? -42 : 42), 34, W - 34); e.b.inv = .14; e.b.dash = sb.cdDash; }
        e.zonas = e.zonas.filter(z => {
          z.vida -= dt; z.tick -= dt;
          if (z.segue) { z.x = z.dono.x; z.y = z.dono.y; }
          if (z.tick <= 0) {
            z.tick = z.intervalo;
            if (Math.hypot(z.x - z.alvo.x, z.y - z.alvo.y) < z.raio && z.alvo.inv <= 0) {
              const s = status(z.dono.perfil), crit = Math.random() < s.chanceCrit;
              z.alvo.hp = Math.max(0, z.alvo.hp - Math.max(1, Math.round(s.danoBase * z.mult * (crit ? 1.6 : 1) * (1 - Math.min(.6, defesa(z.alvo.perfil) / 200)))));
              e.efeitos.push({ x: z.alvo.x, y: z.alvo.y - 18, t: .25, cor: z.cor });
            }
          }
          return z.vida > 0;
        });
        e.efeitos = e.efeitos.filter(f => (f.t -= dt) > 0);
        e.visuais = e.visuais.filter(f => (f.vida -= dt) > 0);
        if (agora - ui > 100) {
          setVisor({ eu: e.a.hp / e.a.max, sombra: e.b.hp / e.b.max, tempo: Math.max(0, Math.ceil(90 - e.tempo)) });
          onEstadoRef.current({ hp: Math.round(e.a.hp), hpMax: e.a.max, cd1: e.a.cd[0], cd2: e.a.cd[1], cdDash: e.a.dash });
          ui = agora;
        }
        if (e.a.hp <= 0 || e.b.hp <= 0 || e.tempo >= 90) { e.fim = true; onTerminarRef.current(e.b.hp <= 0 || (e.a.hp > 0 && e.a.hp / e.a.max > e.b.hp / e.b.max)); return; }
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = '#211b25'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
        const escala = Math.min(c.canvas.width / W, c.canvas.height / H);
        c.setTransform(escala, 0, 0, escala, (c.canvas.width - W * escala) / 2, (c.canvas.height - H * escala) / 2);
        c.imageSmoothingEnabled = false; desenhar(c, e); c.restore();
        raf = requestAnimationFrame(quadro);
      }
    };
    raf = requestAnimationFrame(quadro);
    return () => { cancelAnimationFrame(raf); };
  }, [eu, sombra, canvas, joy, botoes, teclas]);
  return <div className="absolute top-[54px] left-1/2 -translate-x-1/2 z-20 pointer-events-none w-[min(48vw,360px)] rounded-lg border border-amber-300/60 bg-[#211b25]/90 px-2 py-1 text-white text-[10px] font-bold">
    <div className="flex justify-between gap-2"><span className="truncate">Sombra de {sombra.nome}</span><span className="shrink-0">{visor.tempo}s</span></div>
    <div className="h-1.5 bg-[#3a303b] mt-1"><div className="h-full bg-rose-400" style={{ width: `${visor.sombra * 100}%` }} /></div>
    <span className="sr-only">Sua vida: {Math.round(visor.eu * 100)} por cento. No compasso 4/4, cada ciclo tem quatro pulsos.</span>
  </div>;
}
