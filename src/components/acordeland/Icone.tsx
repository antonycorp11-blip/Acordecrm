import { memo } from 'react';
import { pixelsIcone } from './icones';

// Ícone pixel art em SVG (sem emoji). n = nome do ícone (ou emoji antigo, convertido).
export const Icone = memo(function Icone({ n, tam, className = '' }: { n?: string | null; tam?: number; className?: string }) {
  const px = pixelsIcone(n || 'brilho');
  return (
    <svg width={tam ?? '1.15em'} height={tam ?? '1.15em'} viewBox="0 0 8 8" shapeRendering="crispEdges" className={`inline-block align-[-0.15em] shrink-0 ${className}`} aria-hidden="true">
      {px.map((p, i) => <rect key={i} x={p.x} y={p.y} width={1.02} height={1.02} fill={p.cor} />)}
    </svg>
  );
});

export default Icone;
