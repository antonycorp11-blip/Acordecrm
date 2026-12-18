import * as React from 'react';
import { ehTeclaPreta, nomeNota } from '../../lib/visorAfinacao/exercicios';
import { tocarNota } from '../../lib/visorAfinacao/audio';

type Props = {
  inicio: number; // nota MIDI da primeira tecla (de preferência um Dó)
  fim: number; // nota MIDI da última tecla
  destaque?: number | null;
  marcadas?: number[];
  onNota?: (m: number) => void;
  tocar?: boolean;
  altura?: number;
};

/** Tecladinho de referência: toca a nota ao tocar a tecla. */
export function TecladoReferencia({ inicio, fim, destaque, marcadas = [], onNota, tocar = true, altura = 88 }: Props) {
  const [apertada, setApertada] = React.useState<number | null>(null);
  const notas: number[] = [];
  for (let m = inicio; m <= fim; m++) notas.push(m);
  const brancas = notas.filter((m) => !ehTeclaPreta(m));
  const larg = 100 / Math.max(1, brancas.length);

  const apertar = (m: number) => {
    if (tocar) tocarNota(m, 1.1);
    setApertada(m);
    window.setTimeout(() => setApertada((a) => (a === m ? null : a)), 220);
    onNota?.(m);
  };

  const corBranca = (m: number) =>
    apertada === m ? '#ff6b00' : destaque === m ? '#ffcc22' : marcadas.includes(m) ? '#ffe6d8' : '#fff8f6';

  return (
    <div
      className="relative border-[3px] border-black shadow-[4px_4px_0_#000] bg-black select-none"
      style={{ height: altura, touchAction: 'manipulation' }}
    >
      <div className="absolute inset-0 flex gap-[2px]">
        {brancas.map((m) => (
          <button
            key={m}
            type="button"
            aria-label={`Tocar ${nomeNota(m)}`}
            onPointerDown={(e) => { e.preventDefault(); apertar(m); }}
            className="flex-1 flex items-end justify-center pb-1.5 text-[10px] font-extrabold"
            style={{ background: corBranca(m), color: destaque === m ? '#000' : '#694d40' }}
          >
            {nomeNota(m, false)}
          </button>
        ))}
      </div>
      {notas.map((m) => {
        if (!ehTeclaPreta(m)) return null;
        const brancasAntes = brancas.filter((b) => b < m).length;
        return (
          <button
            key={m}
            type="button"
            aria-label={`Tocar ${nomeNota(m)}`}
            onPointerDown={(e) => { e.preventDefault(); apertar(m); }}
            className="absolute top-0"
            style={{
              left: `calc(${brancasAntes * larg}% - ${larg * 0.3}%)`,
              width: `${larg * 0.6}%`,
              height: '56%',
              background: apertada === m ? '#ff6b00' : destaque === m ? '#ffcc22' : '#1a0f0a',
              borderLeft: '1px solid #000',
              borderRight: '1px solid #000',
            }}
          />
        );
      })}
    </div>
  );
}

export default TecladoReferencia;
