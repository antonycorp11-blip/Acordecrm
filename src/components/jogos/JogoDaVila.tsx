import { useEffect, useRef, useState, type ReactNode } from 'react';
import { desenharBoneco } from '../acordeland/desenho';
import { visualDaVila } from '../../lib/accordRecompensa';
import './jogoDaVila.css';

export type RecompensaVila = { xp: number; coins: number };

function BonecoJogo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const visual = useRef(visualDaVila());
  const [reacao, setReacao] = useState<'acerto' | 'erro' | null>(null);
  useEffect(() => {
    let timer: number;
    const reagir = (evento: Event) => {
      setReacao((evento as CustomEvent<'acerto' | 'erro'>).detail);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setReacao(null), 450);
    };
    window.addEventListener('accordland_reacao', reagir);
    return () => { window.removeEventListener('accordland_reacao', reagir); window.clearTimeout(timer); };
  }, []);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 56, 64);
    desenharBoneco(ctx, visual.current, reacao === 'erro' ? 26 : 28, reacao === 'acerto' ? 48 : 54, 0, reacao === 'erro' ? 2 : 0, 2);
  }, [reacao]);
  return <canvas aria-hidden="true" width={56} height={64} className="vila-boneco" ref={canvas} />;
}

export default function JogoDaVila({ ativo, jogo, recompensa, onSair, children }: {
  ativo: boolean; jogo: string; recompensa: RecompensaVila | null; onSair: () => void; children: ReactNode;
}) {
  const [emPe, setEmPe] = useState(false);
  useEffect(() => {
    if (!ativo) return;
    const medir = () => setEmPe(window.innerHeight > window.innerWidth);
    medir();
    window.addEventListener('resize', medir);
    // Alguns navegadores só permitem o bloqueio após uma interação; o aviso continua disponível.
    try { const orientacao = screen.orientation as ScreenOrientation & { lock?: (modo: string) => Promise<void> }; void orientacao.lock?.('landscape').catch(() => {}); } catch { /* sem suporte */ }
    return () => window.removeEventListener('resize', medir);
  }, [ativo]);
  if (!ativo) return <>{children}</>;
  return (
    <div className="vila-jogo" role="region" aria-label={jogo}>
      <div className="vila-jogo-conteudo">{children}</div>
      {!recompensa && !emPe && <button className="vila-jogo-sair" onClick={onSair}>← Vila</button>}
      {jogo !== 'metrobird' && jogo !== 'cifras' && <BonecoJogo />}
      {emPe && <div className="vila-jogo-aviso"><span>↻</span><strong>Gire o celular</strong><small>Deixe a tela na horizontal para jogar.</small><button onClick={onSair}>Voltar para a vila</button></div>}
      {recompensa && <div className="vila-jogo-resultado"><h2>Partida encerrada!</h2><p>+{recompensa.xp} XP&nbsp; +{recompensa.coins} moedas</p><button onClick={onSair}>Voltar para a vila</button></div>}
    </div>
  );
}
