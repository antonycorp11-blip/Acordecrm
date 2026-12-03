import { useEffect, useRef } from 'react';
import { desenharBoneco, bolha } from '../acordeland/desenho';
import { visualDaVila } from '../../lib/accordRecompensa';

// Arena dos jogos da Accord Land: o personagem do aluno (esquerda) enfrenta um Desafinado (direita).
// Os jogos só disparam eventos: window.dispatchEvent(new CustomEvent('accordland_reacao', { detail: 'acerto' | 'erro' }))
// Acerto = personagem ataca e o monstro perde vida (ao zerar, nasce outro mais forte). Erro = monstro ataca.
// Leve: canvas pequeno (resolução baixa) escalado pelo CSS.

export type CenarioArena = 'vila' | 'palco' | 'espaco' | 'dojo';

const CENARIOS: Record<CenarioArena, { ceu: [string, string]; chao: string; chao2: string }> = {
  vila: { ceu: ['#7cc7ff', '#d8f1ff'], chao: '#6cc04a', chao2: '#5aa83c' },
  palco: { ceu: ['#2a0f3d', '#6b1f5c'], chao: '#7a3e5c', chao2: '#5e2c46' },
  espaco: { ceu: ['#05081a', '#1a1f4d'], chao: '#3b3f6b', chao2: '#2c2f55' },
  dojo: { ceu: ['#ffcf9e', '#ffe9cf'], chao: '#c98b55', chao2: '#b37645' },
};
const CORES_MONSTRO = [['#a259ff', '#cfa8ff', '#6a2fc0'], ['#ff5a5f', '#ffa3a6', '#b8282d'], ['#21c2a5', '#8ef0dd', '#0e8170'], ['#ffb300', '#ffe082', '#c17900']];

export default function ArenaVila({ cenario = 'vila', className = '' }: { cenario?: CenarioArena; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const c = cv.getContext('2d')!;
    const W = 240, H = 120;
    cv.width = W; cv.height = H; c.imageSmoothingEnabled = false;
    const visual = visualDaVila();
    const cen = CENARIOS[cenario];
    const st = { hpM: 3, maxM: 3, nivel: 1, cor: 0, atk: 0, golpeM: 0, hitM: 0, hitP: 0, morto: 0, combo: 0 };
    const parts: { x: number; y: number; vx: number; vy: number; v: number; cor: string }[] = [];
    const textos: { x: number; y: number; t: string; v: number; cor: string }[] = [];
    const estrelas = Array.from({ length: 30 }, () => ({ x: Math.random() * W, y: Math.random() * H * .6 }));
    const estourar = (x: number, y: number, cor: string, n: number) => { for (let i = 0; i < n && parts.length < 60; i++) { const a = Math.random() * 6.28, v = 20 + Math.random() * 50; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, v: .6, cor }); } };
    const reagir = (e: Event) => {
      const tipo = (e as CustomEvent<string>).detail;
      if (tipo === 'acerto') {
        st.atk = .35; st.combo++;
        if (st.morto <= 0) {
          st.hpM--; st.hitM = .25;
          textos.push({ x: 170, y: 40, t: st.combo > 2 ? `COMBO ${st.combo}!` : 'ACERTOU!', v: .9, cor: '#ffe066' });
          estourar(172, 70, CORES_MONSTRO[st.cor][1], 8);
          if (st.hpM <= 0) { st.morto = 1.1; estourar(172, 70, CORES_MONSTRO[st.cor][0], 22); textos.push({ x: 170, y: 30, t: 'DERROTADO!', v: 1.2, cor: '#fff' }); }
        }
      } else if (tipo === 'erro') {
        st.golpeM = .35; st.hitP = .4; st.combo = 0;
        textos.push({ x: 64, y: 40, t: 'ERROU!', v: .9, cor: '#ff6b6b' });
      }
    };
    window.addEventListener('accordland_reacao', reagir);
    let raf = 0, ultimo = performance.now();
    const loop = (agora: number) => {
      const dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
      st.atk = Math.max(0, st.atk - dt); st.golpeM = Math.max(0, st.golpeM - dt); st.hitM = Math.max(0, st.hitM - dt); st.hitP = Math.max(0, st.hitP - dt);
      if (st.morto > 0) { st.morto -= dt; if (st.morto <= 0) { st.nivel++; st.maxM = Math.min(8, 2 + st.nivel); st.hpM = st.maxM; st.cor = (st.cor + 1) % CORES_MONSTRO.length; } }
      // fundo
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cen.ceu[0]); g.addColorStop(1, cen.ceu[1]);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (cenario === 'espaco' || cenario === 'palco') { c.fillStyle = '#fff'; estrelas.forEach((s, i) => { if (Math.sin(agora / 400 + i) > -.3) c.fillRect(s.x, s.y, 1, 1); }); }
      if (cenario === 'palco') { c.fillStyle = 'rgba(255,240,150,.12)'; c.beginPath(); c.moveTo(60, 0); c.lineTo(30, 100); c.lineTo(100, 100); c.fill(); c.beginPath(); c.moveTo(180, 0); c.lineTo(140, 100); c.lineTo(210, 100); c.fill(); }
      if (cenario === 'vila') { bolha(c, 30, 70, 16, '#2f7d32'); bolha(c, 26, 66, 9, '#43a047'); bolha(c, 215, 72, 14, '#2f7d32'); bolha(c, 211, 68, 8, '#43a047'); c.fillStyle = '#fff'; c.fillRect(150 + Math.sin(agora / 3000) * 20, 14, 26, 6); c.fillRect(156 + Math.sin(agora / 3000) * 20, 10, 14, 6); }
      c.fillStyle = cen.chao; c.fillRect(0, 92, W, H - 92);
      c.fillStyle = cen.chao2; for (let x = 0; x < W; x += 12) c.fillRect(x + ((agora / 60) % 12) * 0, 96 + (x % 24 ? 4 : 0), 6, 2);
      c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(0, 92, W, 2);
      // personagem
      const avanco = st.atk > 0 ? Math.sin((1 - st.atk / .35) * Math.PI) * 60 : 0;
      const recuo = st.hitP > 0 ? Math.sin(agora / 30) * 2 - 4 : 0;
      const px = 62 + avanco + recuo, py = 98;
      if (!(st.hitP > 0 && Math.floor(agora / 70) % 2)) desenharBoneco(c, visual, px, py, 3, st.atk > 0 ? agora / 60 : Math.sin(agora / 500) * .3, 1.6);
      if (st.atk > .1) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(px + 14, py - 22, 16, -1, 1); c.stroke(); c.fillStyle = '#ffcc22'; c.fillRect(px + 22, py - 30, 4, 4); }
      // monstro
      if (st.morto <= 0 || Math.floor(agora / 90) % 2) {
        const [cor, claro, escuro] = CORES_MONSTRO[st.cor];
        const ataque = st.golpeM > 0 ? Math.sin((1 - st.golpeM / .35) * Math.PI) * 60 : 0;
        const sq = Math.sin(agora / 160), mw = 30 + sq * 3, mh = 24 - sq * 3, pulo = Math.max(0, sq) * 4;
        const mx = 172 - ataque, my = 98;
        if (st.morto <= 0) {
          const X = Math.round(mx - mw / 2), Y = Math.round(my - mh - pulo);
          c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(mx - 15, my - 2, 30, 4);
          c.fillStyle = '#1d120d'; c.fillRect(X - 2, Y + 2, mw + 4, mh); c.fillRect(X + 2, Y - 2, mw - 4, 5);
          c.fillStyle = st.hitM > 0 ? '#fff' : cor; c.fillRect(X, Y + 2, mw, mh - 2); c.fillRect(X + 4, Y, mw - 8, 4);
          if (st.hitM <= 0) { c.fillStyle = escuro; c.fillRect(X, Y + mh - 6, mw, 4); c.fillStyle = claro; c.fillRect(X + 4, Y + 4, 6, 4); }
          const oy = Y + mh / 2 - 3;
          c.fillStyle = '#fff'; c.fillRect(mx - 10, oy, 7, 7); c.fillRect(mx + 3, oy, 7, 7);
          c.fillStyle = '#1d120d'; c.fillRect(mx - 9, oy + 2, 3, 5); c.fillRect(mx + 4, oy + 2, 3, 5);
          c.fillRect(mx - 4, oy + 10, 8, 2);
          c.fillRect(mx + 8, Y - 14, 2, 12); c.fillRect(mx + 3, Y - 6, 6, 4); // notinha desafinada
        }
        // vida do monstro
        c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(146, 8, 54, 8);
        for (let i = 0; i < st.maxM; i++) { c.fillStyle = i < st.hpM ? '#ff5252' : '#3a2a2a'; c.fillRect(148 + i * (50 / st.maxM), 10, 50 / st.maxM - 1, 4); }
        c.fillStyle = '#fff'; c.font = 'bold 6px sans-serif'; c.textAlign = 'left'; c.fillText(`Desafinado nv.${st.nivel}`, 146, 24);
      }
      parts.forEach(q => { q.v -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 120 * dt; c.globalAlpha = Math.max(0, q.v / .6); c.fillStyle = q.cor; c.fillRect(q.x, q.y, 2, 2); });
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].v <= 0) parts.splice(i, 1);
      c.globalAlpha = 1; c.font = 'bold 9px sans-serif'; c.textAlign = 'center';
      textos.forEach(t => { t.v -= dt; t.y -= dt * 14; c.globalAlpha = Math.max(0, Math.min(1, t.v * 2)); c.fillStyle = '#1d120d'; c.fillText(t.t, t.x + 1, t.y + 1); c.fillStyle = t.cor; c.fillText(t.t, t.x, t.y); });
      for (let i = textos.length - 1; i >= 0; i--) if (textos[i].v <= 0) textos.splice(i, 1);
      c.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('accordland_reacao', reagir); };
  }, [cenario]);
  // proporção fixa 2:1 — o pai controla a largura (ou a altura com max-height)
  return <canvas ref={ref} className={`block w-full max-h-full rounded-xl ${className}`} style={{ imageRendering: 'pixelated', aspectRatio: '2 / 1', objectFit: 'contain' }} aria-hidden="true" />;
}
