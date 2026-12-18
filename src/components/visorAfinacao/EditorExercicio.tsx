import * as React from 'react';
import { Mic, Square, Trash2, ArrowLeft, ArrowRight, Volume2, Play, Minus, Plus, Link2, Check } from 'lucide-react';
import { OuvinteVoz, tocarNota, obterAudioContext } from '../../lib/visorAfinacao/audio';
import {
  type Exercicio, type NotaExercicio, MODELOS, FAIXAS, exercicioDeModelo, nomeNota, vozParaNotas,
  faixaDoExercicio,
} from '../../lib/visorAfinacao/exercicios';
import { TecladoReferencia } from './TecladoReferencia';
import { Tela } from './VisorTreino';

type Modo = 'tocar' | 'gravar' | 'modelos';

type Props = {
  inicial?: Exercicio | null;
  salvando?: boolean;
  podeSalvar?: boolean;
  linkPublico?: string | null;
  onSair: () => void;
  onTestar: (ex: Exercicio) => void;
  onSalvar?: (ex: Exercicio) => void;
  onExcluir?: () => void;
};

const DURACOES = [0.5, 1, 2, 4];
const TOLERANCIAS = [
  { v: 40, t: 'Fácil' },
  { v: 25, t: 'Média' },
  { v: 15, t: 'Difícil' },
];

export function EditorExercicio({ inicial, salvando, podeSalvar = true, linkPublico, onSair, onTestar, onSalvar, onExcluir }: Props) {
  const [nome, setNome] = React.useState(inicial?.nome || '');
  const [notas, setNotas] = React.useState<NotaExercicio[]>(inicial?.notas || []);
  const [bpm, setBpm] = React.useState(inicial?.bpm || 70);
  const [tolerancia, setTolerancia] = React.useState(inicial?.tolerancia || 25);
  const [modo, setModo] = React.useState<Modo>(inicial?.notas?.length ? 'tocar' : 'modelos');
  const [duracao, setDuracao] = React.useState(1);
  const [sel, setSel] = React.useState<number | null>(null);
  const [faixa, setFaixa] = React.useState(FAIXAS[0].id);
  const [oitava, setOitava] = React.useState(() => {
    const f = faixaDoExercicio(inicial?.notas || []);
    return inicial?.notas?.length ? Math.floor(f.min / 12) * 12 : 60;
  });
  const [gravando, setGravando] = React.useState(false);
  const [vozAgora, setVozAgora] = React.useState<number | null>(null);
  const [erro, setErro] = React.useState<string | null>(null);
  const [copiado, setCopiado] = React.useState(false);

  const ouvinteRef = React.useRef<OuvinteVoz | null>(null);
  const amostrasRef = React.useRef<{ t: number; midi: number | null }[]>([]);
  const inicioGravRef = React.useRef(0);

  React.useEffect(() => () => ouvinteRef.current?.parar(), []);

  const ex: Exercicio = { ...(inicial || {}), nome: nome.trim() || 'Exercício sem nome', notas, bpm, tolerancia };
  const seg = 60 / bpm;

  const adicionarNota = (m: number) => {
    if (sel != null) {
      setNotas((ns) => ns.map((n, i) => (i === sel ? { ...n, m } : n)));
      return;
    }
    setNotas((ns) => [...ns, { m, d: duracao }]);
  };

  const mover = (dir: -1 | 1) => {
    if (sel == null) return;
    const j = sel + dir;
    if (j < 0 || j >= notas.length) return;
    setNotas((ns) => { const c = [...ns]; [c[sel], c[j]] = [c[j], c[sel]]; return c; });
    setSel(j);
  };

  const ouvir = () => {
    let t = 0;
    for (const n of notas) { tocarNota(n.m, n.d * seg * 0.95, t, 0.3); t += n.d * seg; }
  };

  const gravar = async () => {
    setErro(null);
    if (gravando) {
      ouvinteRef.current?.parar();
      ouvinteRef.current = null;
      setGravando(false);
      setVozAgora(null);
      const novas = vozParaNotas(amostrasRef.current, bpm);
      if (!novas.length) { setErro('Não consegui ouvir notas firmes. Cante mais perto do celular, segurando cada nota um pouquinho.'); return; }
      setNotas(novas);
      setSel(null);
      const f = faixaDoExercicio(novas);
      setOitava(Math.floor(f.min / 12) * 12);
      setModo('tocar');
      return;
    }
    obterAudioContext('play-and-record');
    amostrasRef.current = [];
    const ouvinte = new OuvinteVoz((l) => {
      const t = (performance.now() - inicioGravRef.current) / 1000;
      amostrasRef.current.push({ t, midi: l ? l.midi : null });
      setVozAgora(l ? l.midi : null);
    });
    try {
      await ouvinte.iniciar();
    } catch (e: any) {
      setErro(e?.message || 'Não consegui ligar o microfone.');
      return;
    }
    inicioGravRef.current = performance.now();
    ouvinteRef.current = ouvinte;
    setGravando(true);
  };

  const usarModelo = (id: string) => {
    const modelo = MODELOS.find((m) => m.id === id);
    const base = FAIXAS.find((f) => f.id === faixa)?.base ?? 60;
    if (!modelo) return;
    const novo = exercicioDeModelo(modelo, base);
    setNotas(novo.notas);
    if (!nome.trim()) setNome(modelo.nome);
    setOitava(Math.floor(base / 12) * 12);
    setSel(null);
    setModo('tocar');
  };

  const copiarLink = async () => {
    if (!linkPublico) return;
    try {
      await navigator.clipboard.writeText(linkPublico);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1800);
    } catch {
      window.prompt('Copie o link:', linkPublico);
    }
  };

  const f = faixaDoExercicio(notas);
  const lo = notas.length ? f.min - 1 : 59;
  const hi = notas.length ? Math.max(f.max + 1, lo + 7) : 72;
  const totalTempos = notas.reduce((s, n) => s + n.d, 0) || 1;

  const tabBtn = (id: Modo, txt: string) => (
    <button type="button" onClick={() => setModo(id)}
      className={`h-[42px] border-2 border-black font-extrabold text-xs ${modo === id ? 'bg-[#ff6b00] shadow-[2px_2px_0_#000]' : 'bg-[#fff8f6]'}`}>{txt}</button>
  );

  return (
    <Tela titulo={inicial?.id ? 'Editar exercício' : 'Novo exercício'} subtitulo="Professor · Visor de afinação" onSair={() => { ouvinteRef.current?.parar(); onSair(); }}
      acao={onExcluir ? <button type="button" aria-label="Apagar exercício" onClick={onExcluir} className="w-11 h-11 border-2 border-black bg-[#feccba] text-black shadow-[2px_2px_0_#000] flex items-center justify-center"><Trash2 size={18} /></button> : undefined}>
      <label className="block">
        <span className="text-[10px] font-extrabold tracking-widest uppercase text-[#694d40]">Nome do exercício</span>
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Aquecimento em Dó"
          className="mt-1 w-full h-12 px-3 border-[3px] border-black shadow-[3px_3px_0_#000] bg-white text-base font-extrabold outline-none" />
      </label>

      <div className="grid grid-cols-3 gap-2">
        {tabBtn('tocar', 'Tocar notas')}
        {tabBtn('gravar', 'Gravar cantando')}
        {tabBtn('modelos', 'Modelos prontos')}
      </div>

      {/* Sequência */}
      <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-[#261812] text-[#fff8f6] p-3">
        <div className="flex justify-between text-[10px] font-extrabold tracking-widest uppercase mb-2">
          <span>Sequência · {notas.length} {notas.length === 1 ? 'nota' : 'notas'}</span>
          <span className="text-[#ffcc22]">{sel != null ? `nota ${sel + 1} escolhida` : 'toque numa nota para editar'}</span>
        </div>
        {notas.length === 0 ? (
          <div className="h-[110px] border-2 border-dashed border-[#694d40] flex items-center justify-center text-center text-xs font-bold text-[#c9b3a8] px-4">
            {modo === 'gravar' ? 'Cante o exercício e ele aparece aqui.' : modo === 'modelos' ? 'Escolha um modelo abaixo ou toque as notas no teclado.' : 'Toque as teclas abaixo para montar a sequência.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="relative h-[120px]" style={{ minWidth: `${Math.max(100, totalTempos * 34)}px` }}>
              {(() => {
                let acum = 0;
                return notas.map((n, i) => {
                  const x = (acum / totalTempos) * 100;
                  acum += n.d;
                  const w = (n.d / totalTempos) * 100;
                  const y = 100 - ((n.m - lo) / Math.max(1, hi - lo)) * 100;
                  const escolhida = sel === i;
                  return (
                    <button key={i} type="button" onClick={() => setSel(escolhida ? null : i)}
                      className="absolute border-2 border-black text-[10px] font-extrabold text-black flex items-center justify-center overflow-hidden"
                      style={{ left: `calc(${x}% + 1px)`, width: `calc(${w}% - 3px)`, top: `calc(${Math.min(88, Math.max(0, y))}% - 2px)`, height: 18,
                        background: escolhida ? '#ffcc22' : '#ff6b00', boxShadow: escolhida ? '0 0 0 2px #00ffcc' : undefined }}>
                      {nomeNota(n.m, false)}
                    </button>
                  );
                });
              })()}
            </div>
          </div>
        )}
        {sel != null && notas[sel] && (
          <div className="mt-2.5 flex flex-wrap gap-1.5 items-center text-[11px] font-extrabold">
            <span className="text-[#ffcc22] mr-1">{nomeNota(notas[sel].m)}</span>
            {DURACOES.map((d) => (
              <button key={d} type="button" onClick={() => setNotas((ns) => ns.map((n, i) => (i === sel ? { ...n, d } : n)))}
                className={`h-8 px-2 border-2 border-black ${notas[sel].d === d ? 'bg-[#ffcc22] text-black' : 'bg-[#fff8f6] text-black'}`}>{d === 0.5 ? '½' : d} tempo{d > 1 ? 's' : ''}</button>
            ))}
            <button type="button" aria-label="Mover para a esquerda" onClick={() => mover(-1)} className="h-8 w-8 border-2 border-black bg-[#fff8f6] text-black flex items-center justify-center"><ArrowLeft size={14} /></button>
            <button type="button" aria-label="Mover para a direita" onClick={() => mover(1)} className="h-8 w-8 border-2 border-black bg-[#fff8f6] text-black flex items-center justify-center"><ArrowRight size={14} /></button>
            <button type="button" aria-label="Apagar nota" onClick={() => { setNotas((ns) => ns.filter((_, i) => i !== sel)); setSel(null); }} className="h-8 w-8 border-2 border-black bg-[#feccba] text-black flex items-center justify-center"><Trash2 size={14} /></button>
          </div>
        )}
        {notas.length > 0 && sel == null && (
          <div className="mt-2.5 flex gap-2">
            <button type="button" onClick={ouvir} className="h-9 px-3 border-2 border-black bg-[#fff8f6] text-black text-xs font-extrabold flex items-center gap-1.5"><Volume2 size={14} /> Ouvir</button>
            <button type="button" onClick={() => setNotas((ns) => ns.slice(0, -1))} className="h-9 px-3 border-2 border-black bg-[#fff8f6] text-black text-xs font-extrabold">Apagar última</button>
            <button type="button" onClick={() => { if (window.confirm('Apagar todas as notas?')) setNotas([]); }} className="h-9 px-3 border-2 border-black bg-[#feccba] text-black text-xs font-extrabold">Limpar</button>
          </div>
        )}
      </div>

      {erro && <div className="border-2 border-black bg-[#feccba] px-3 py-2 text-[13px] font-bold">{erro}</div>}

      {modo === 'tocar' && (
        <div>
          <div className="flex justify-between items-center mb-1.5 gap-2">
            <div className="text-base font-extrabold tracking-tight">{sel != null ? 'Trocar a nota escolhida' : 'Toque para adicionar'}</div>
            <div className="flex items-center gap-1 border-2 border-black bg-[#261812] text-white text-[11px] font-extrabold">
              <button type="button" aria-label="Oitava abaixo" onClick={() => setOitava((o) => Math.max(36, o - 12))} className="w-8 h-8 flex items-center justify-center"><Minus size={14} /></button>
              <span>Oitava {Math.floor(oitava / 12) - 1}</span>
              <button type="button" aria-label="Oitava acima" onClick={() => setOitava((o) => Math.min(72, o + 12))} className="w-8 h-8 flex items-center justify-center"><Plus size={14} /></button>
            </div>
          </div>
          <TecladoReferencia inicio={oitava} fim={oitava + 16} marcadas={notas.map((n) => n.m)} destaque={sel != null ? notas[sel]?.m : null} onNota={adicionarNota} altura={96} />
          {sel == null && (
            <div className="mt-2.5 flex gap-1.5 items-center text-[11px] font-extrabold">
              <span className="text-[#694d40] mr-1">Duração:</span>
              {DURACOES.map((d) => (
                <button key={d} type="button" onClick={() => setDuracao(d)}
                  className={`h-8 px-2.5 border-2 border-black ${duracao === d ? 'bg-[#ffcc22] shadow-[2px_2px_0_#000]' : 'bg-white'}`}>{d === 0.5 ? '½' : d} tempo{d > 1 ? 's' : ''}</button>
              ))}
            </div>
          )}
        </div>
      )}

      {modo === 'gravar' && (
        <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-white p-3.5 flex flex-col gap-3 items-center text-center">
          <div className="text-sm font-bold text-[#694d40] leading-snug">Cante o exercício segurando cada nota um pouquinho. Ao parar, o visor transforma sua voz em notas, e você pode ajustar depois.</div>
          <div className="text-[36px] font-extrabold tracking-tight leading-none min-h-[40px]">{gravando ? (vozAgora == null ? '…' : nomeNota(vozAgora)) : ''}</div>
          <button type="button" onClick={gravar}
            className={`h-14 px-6 border-[3px] border-black shadow-[3px_3px_0_#000] font-extrabold text-sm flex items-center gap-2 ${gravando ? 'bg-[#261812] text-white' : 'bg-[#ff6b00]'}`}>
            {gravando ? <><Square size={18} /> Parar e usar</> : <><Mic size={18} /> Começar a gravar</>}
          </button>
          {notas.length > 0 && !gravando && <div className="text-[11px] font-bold text-[#694d40]">Gravar de novo substitui a sequência atual.</div>}
        </div>
      )}

      {modo === 'modelos' && (
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-4 gap-1.5">
            {FAIXAS.map((fx) => (
              <button key={fx.id} type="button" onClick={() => setFaixa(fx.id)}
                className={`h-10 border-2 border-black text-[11px] font-extrabold ${faixa === fx.id ? 'bg-[#ffcc22] shadow-[2px_2px_0_#000]' : 'bg-white'}`}>{fx.nome}</button>
            ))}
          </div>
          {MODELOS.map((m) => (
            <button key={m.id} type="button" onClick={() => usarModelo(m.id)}
              className="w-full text-left border-[3px] border-black shadow-[3px_3px_0_#000] bg-white px-3 py-2.5 flex items-center gap-3">
              <span className="w-10 h-10 border-2 border-black bg-[#ff6b00] flex items-center justify-center font-extrabold">♪</span>
              <span className="flex-1"><strong className="block text-sm font-extrabold">{m.nome}</strong><small className="text-xs font-bold text-[#694d40]">{m.descricao}</small></span>
              <b>→</b>
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <div className="border-[3px] border-black shadow-[3px_3px_0_#000] bg-white px-3 py-2">
          <div className="text-[10px] font-extrabold tracking-widest uppercase text-[#694d40]">Andamento</div>
          <div className="flex items-center justify-between">
            <button type="button" aria-label="Mais devagar" onClick={() => setBpm((b) => Math.max(40, b - 5))} className="w-9 h-9 flex items-center justify-center"><Minus size={16} /></button>
            <span className="text-lg font-extrabold">{bpm} <small className="text-[11px]">bpm</small></span>
            <button type="button" aria-label="Mais rápido" onClick={() => setBpm((b) => Math.min(160, b + 5))} className="w-9 h-9 flex items-center justify-center"><Plus size={16} /></button>
          </div>
        </div>
        <div className="border-[3px] border-black shadow-[3px_3px_0_#000] bg-white px-3 py-2">
          <div className="text-[10px] font-extrabold tracking-widest uppercase text-[#694d40]">Exigência</div>
          <div className="grid grid-cols-3 gap-1 mt-1">
            {TOLERANCIAS.map((t) => (
              <button key={t.v} type="button" onClick={() => setTolerancia(t.v)}
                className={`h-8 border-2 border-black text-[11px] font-extrabold ${tolerancia === t.v ? 'bg-[#ffcc22]' : 'bg-[#fff8f6]'}`}>{t.t}</button>
            ))}
          </div>
        </div>
      </div>

      {linkPublico && (
        <button type="button" onClick={copiarLink} className="h-11 border-2 border-black shadow-[3px_3px_0_#000] bg-[#fff8f6] font-extrabold text-[13px] flex items-center justify-center gap-2">
          {copiado ? <><Check size={16} /> Link copiado</> : <><Link2 size={16} /> Copiar link para mandar ao aluno</>}
        </button>
      )}

      <div className="grid grid-cols-2 gap-2.5 mt-auto pb-1">
        <button type="button" disabled={!notas.length || gravando} onClick={() => onTestar(ex)}
          className="h-[52px] border-2 border-black shadow-[3px_3px_0_#000] bg-[#fff8f6] font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-50"><Play size={16} /> Testar cantando</button>
        <button type="button" disabled={!notas.length || gravando || salvando || !podeSalvar || !onSalvar} onClick={() => onSalvar?.(ex)}
          className="h-[52px] border-[3px] border-black shadow-[3px_3px_0_#000] bg-[#ff6b00] font-extrabold text-sm disabled:opacity-50">
          {salvando ? 'Salvando…' : inicial?.id ? 'Salvar mudanças' : 'Salvar para os alunos'}
        </button>
      </div>
      {!podeSalvar && <div className="text-[11px] font-bold text-[#694d40] text-center -mt-1">Para salvar, entre como professor no app.</div>}
    </Tela>
  );
}

export default EditorExercicio;

