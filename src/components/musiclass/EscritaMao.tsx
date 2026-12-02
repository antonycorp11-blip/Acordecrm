import { useEffect, useRef, useState } from 'react';
import { lerCifra } from '../../lib/acordes';
import { ChordVisualizer } from './ChordVisualizers';

// Quadro para escrever acordes/notas com a caneta ou o dedo.
// Ao parar de escrever, a imagem vai para o servidor (Gemini) e volta como texto (ex.: "D F#m Bm").
// O professor confere a prévia e confirma.

type Modo = 'acordes' | 'notas';

export default function EscritaMao({ modo = 'acordes', instrumento = 'teclado', titulo, onConfirmar, onFechar }: {
  modo?: Modo;
  instrumento?: string;
  titulo?: string;
  onConfirmar: (texto: string) => void;
  onFechar: () => void;
}) {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const tracos = useRef<{ x: number; y: number }[][]>([]);
  const desenhando = useRef(false);
  const timer = useRef<number | null>(null);
  const [texto, setTexto] = useState('');
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState('');
  const [temTraco, setTemTraco] = useState(false);

  const redesenhar = () => {
    const cv = cvRef.current; if (!cv) return;
    const c = cv.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, cv.width, cv.height);
    // linha guia
    c.strokeStyle = '#f1e4dc'; c.lineWidth = 2; c.beginPath(); c.moveTo(16, cv.height * .72); c.lineTo(cv.width - 16, cv.height * .72); c.stroke();
    c.strokeStyle = '#1a0f0a'; c.lineWidth = Math.max(4, cv.width / 140); c.lineCap = 'round'; c.lineJoin = 'round';
    tracos.current.forEach(t => {
      c.beginPath();
      t.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
      if (t.length === 1) c.lineTo(t[0].x + .1, t[0].y);
      c.stroke();
    });
  };

  useEffect(() => {
    const cv = cvRef.current; if (!cv) return;
    const ajustar = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      redesenhar();
    };
    ajustar();
    window.addEventListener('resize', ajustar);
    return () => { window.removeEventListener('resize', ajustar); if (timer.current) window.clearTimeout(timer.current); };
  }, []);

  const ponto = (e: React.PointerEvent) => {
    const cv = cvRef.current!, r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height };
  };
  const down = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    desenhando.current = true;
    tracos.current.push([ponto(e)]);
    setTemTraco(true);
    if (timer.current) window.clearTimeout(timer.current);
    redesenhar();
  };
  const move = (e: React.PointerEvent) => {
    if (!desenhando.current) return;
    tracos.current[tracos.current.length - 1].push(ponto(e));
    redesenhar();
  };
  const up = () => {
    if (!desenhando.current) return;
    desenhando.current = false;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(ler, 1100); // lê sozinho quando para de escrever
  };

  // recorta só a parte escrita e reduz para enviar leve
  const imagemRecortada = () => {
    const cv = cvRef.current!;
    const pts = tracos.current.flat();
    if (!pts.length) return null;
    const pad = 24;
    const x0 = Math.max(0, Math.min(...pts.map(p => p.x)) - pad), y0 = Math.max(0, Math.min(...pts.map(p => p.y)) - pad);
    const x1 = Math.min(cv.width, Math.max(...pts.map(p => p.x)) + pad), y1 = Math.min(cv.height, Math.max(...pts.map(p => p.y)) + pad);
    const w = x1 - x0, h = y1 - y0, esc = Math.min(1, 640 / Math.max(w, h));
    const out = document.createElement('canvas');
    out.width = Math.max(32, Math.round(w * esc)); out.height = Math.max(32, Math.round(h * esc));
    const c = out.getContext('2d')!;
    c.fillStyle = '#fff'; c.fillRect(0, 0, out.width, out.height);
    c.drawImage(cv, x0, y0, w, h, 0, 0, out.width, out.height);
    return out.toDataURL('image/png');
  };

  const ler = async () => {
    const imagem = imagemRecortada();
    if (!imagem) return;
    setLendo(true); setErro('');
    try {
      const res = await fetch('/api/ia/ler-escrita', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('acorde_token')}` },
        body: JSON.stringify({ imagem, modo })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Não consegui ler.');
      if (!data.texto) setErro('Não entendi. Escreva um pouco maior ou corrija no campo abaixo.');
      setTexto(data.texto || '');
    } catch (e: any) {
      setErro(e.message || 'Não consegui ler.');
    } finally {
      setLendo(false);
    }
  };

  const limpar = () => { tracos.current = []; setTemTraco(false); setTexto(''); setErro(''); redesenhar(); };
  const desfazer = () => { tracos.current.pop(); setTemTraco(tracos.current.length > 0); redesenhar(); if (tracos.current.length) { if (timer.current) window.clearTimeout(timer.current); timer.current = window.setTimeout(ler, 900); } };

  const itens = texto.split(/[\s,;]+/).filter(Boolean);
  const acordes = modo === 'acordes' ? itens.map(t => ({ t, lida: lerCifra(t) })) : [];
  const valido = modo === 'acordes' ? acordes.length > 0 && acordes.every(a => a.lida.root && a.lida.notes.length > 0) : itens.length > 0;

  return (
    <div className="fixed inset-0 z-[300] bg-black/60 flex items-end sm:items-center justify-center" onClick={onFechar}>
      <div className="w-full sm:max-w-2xl bg-[#fff8f6] rounded-t-3xl sm:rounded-3xl p-4 space-y-3 max-h-[95dvh] overflow-y-auto" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-black text-[#261812]">✍️ {titulo || (modo === 'acordes' ? 'Escreva o acorde' : 'Escreva as notas')}</h3>
            <p className="text-xs text-[#6b5449]">{modo === 'acordes' ? 'Pode escrever vários, separados: D  F#m  Bm  B/A' : 'Ex.: D F# A'} — o app lê sozinho quando você para.</p>
          </div>
          <button type="button" onClick={onFechar} className="w-10 h-10 rounded-full bg-[#261812]/10 text-[#261812] text-lg shrink-0" aria-label="Fechar">✕</button>
        </div>
        <canvas
          ref={cvRef}
          className="w-full h-48 sm:h-56 rounded-2xl border-2 border-dashed border-[#ff6b00]/50 bg-white"
          style={{ touchAction: 'none' }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        />
        <div className="flex gap-2">
          <button type="button" onClick={desfazer} disabled={!temTraco} className="flex-1 h-11 rounded-xl bg-white border border-[#261812]/15 font-bold text-[#261812] disabled:opacity-40">↶ Desfazer</button>
          <button type="button" onClick={limpar} className="flex-1 h-11 rounded-xl bg-white border border-[#261812]/15 font-bold text-[#261812]">Limpar</button>
          <button type="button" onClick={ler} disabled={!temTraco || lendo} className="flex-1 h-11 rounded-xl bg-[#261812] text-white font-bold disabled:opacity-40">{lendo ? 'Lendo…' : 'Ler agora'}</button>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-extrabold text-[#261812]">O app entendeu (pode corrigir):</label>
          <input value={texto} onChange={e => setTexto(e.target.value)} placeholder={lendo ? 'Lendo…' : '—'} className="w-full h-12 px-3 rounded-xl bg-white border border-[#261812]/15 text-[#261812] text-lg font-black focus:outline-none focus:border-[#ff6b00]" />
          {erro && <p className="text-xs font-bold text-red-600">{erro}</p>}
        </div>
        {modo === 'acordes' && acordes.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {acordes.map((a, i) => (
              <div key={i} className="shrink-0 w-[200px] bg-white rounded-2xl border border-[#261812]/10 p-2">
                <p className="text-center font-black text-[#261812]">{a.lida.nome || a.t}</p>
                {a.lida.root && a.lida.notes.length > 0 ? (
                  <>
                    <p className="text-center text-xs text-[#6b5449] mb-1">{a.lida.notes.join(' · ')}</p>
                    <ChordVisualizer instrument={instrumento} chordNotes={a.lida.notes} root={a.lida.root} bass={a.lida.bass || 'none'} name={a.lida.nome} />
                  </>
                ) : <p className="text-center text-xs font-bold text-red-600 py-6">Não reconheci “{a.t}”</p>}
              </div>
            ))}
          </div>
        )}
        {modo === 'notas' && itens.length > 0 && (
          <div className="flex flex-wrap gap-2">{itens.map((n, i) => <span key={i} className="px-3 py-1.5 rounded-lg bg-[#047857] text-white font-black">{n}</span>)}</div>
        )}
        <button type="button" disabled={!valido} onClick={() => onConfirmar(texto.trim())} className="w-full h-12 rounded-2xl bg-[#ff6b00] text-white font-black text-base disabled:opacity-40">✓ Confirmar</button>
      </div>
    </div>
  );
}
