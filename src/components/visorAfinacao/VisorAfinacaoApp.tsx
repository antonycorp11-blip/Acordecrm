import * as React from 'react';
import { Plus, Pencil, Play } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';
import {
  type Exercicio, type ResultadoTreino, MODELOS, FAIXAS, type FaixaVoz, exercicioDeModelo, nomeNota,
} from '../../lib/visorAfinacao/exercicios';
import { VisorTreino, Tela } from './VisorTreino';
import { EditorExercicio } from './EditorExercicio';

export type ModoVisor = 'aluno' | 'professor' | 'publico';

type ResultadoSalvo = {
  id: number;
  aluno_id: number;
  aluno_nome?: string | null;
  exercicio_id: number | null;
  exercicio_nome: string;
  nota: number;
  criado_em: string;
};

type Props = {
  modo: ModoVisor;
  onFechar?: () => void;
  tokenPublico?: string | null;
};

const CHAVE_FAIXA = 'acorde_visor_faixa';

function linkDoExercicio(ex: Exercicio) {
  if (!ex.link_token) return null;
  return `${window.location.origin}/visor?e=${ex.link_token}`;
}

function quando(iso: string) {
  try {
    return new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Cuiaba', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  } catch { return ''; }
}

export function VisorAfinacaoApp({ modo, onFechar, tokenPublico }: Props) {
  const [faixa, setFaixa] = React.useState<FaixaVoz>(() => (localStorage.getItem(CHAVE_FAIXA) as FaixaVoz) || 'soprano');
  const [exercicios, setExercicios] = React.useState<Exercicio[]>([]);
  const [carregando, setCarregando] = React.useState(modo !== 'publico' || !!tokenPublico);
  const [semServidor, setSemServidor] = React.useState(false);
  const [resultados, setResultados] = React.useState<ResultadoSalvo[]>([]);
  const [treinando, setTreinando] = React.useState<Exercicio | null>(null);
  const [editando, setEditando] = React.useState<Exercicio | null | 'novo'>(null);
  const [testeDoEditor, setTesteDoEditor] = React.useState<Exercicio | null>(null);
  const [salvando, setSalvando] = React.useState(false);
  const [aviso, setAviso] = React.useState<string | null>(null);
  const [compartilhado, setCompartilhado] = React.useState<Exercicio | null>(null);

  React.useEffect(() => { localStorage.setItem(CHAVE_FAIXA, faixa); }, [faixa]);

  const base = FAIXAS.find((f) => f.id === faixa)?.base ?? 60;
  const prontos = React.useMemo(() => MODELOS.map((m) => exercicioDeModelo(m, base)), [base]);

  const carregar = React.useCallback(async () => {
    if (modo === 'publico') {
      if (!tokenPublico) { setCarregando(false); return; }
      try {
        const r = await fetch(`/api/publico/visor/${encodeURIComponent(tokenPublico)}`);
        if (r.ok) setCompartilhado(await r.json());
        else setAviso('Esse link de exercício não está mais disponível. Você pode treinar com os modelos abaixo.');
      } catch {
        setAviso('Não consegui abrir o exercício do link agora. Você pode treinar com os modelos abaixo.');
      }
      setCarregando(false);
      return;
    }
    try {
      const r = await apiFetch('/api/visor/exercicios');
      if (!r.ok) throw new Error(String(r.status));
      setExercicios(await r.json());
      setSemServidor(false);
    } catch {
      setSemServidor(true);
    }
    try {
      const r = await apiFetch(modo === 'professor' ? '/api/visor/resultados' : '/api/visor/resultados/me');
      if (r.ok) setResultados(await r.json());
    } catch { /* sem histórico */ }
    setCarregando(false);
  }, [modo, tokenPublico]);

  React.useEffect(() => { carregar(); }, [carregar]);

  const historicoDe = (ex: Exercicio) =>
    resultados
      .filter((r) => (ex.id ? r.exercicio_id === ex.id : r.exercicio_nome === ex.nome))
      .sort((a, b) => a.criado_em.localeCompare(b.criado_em))
      .map((r) => r.nota)
      .slice(-6);

  const aoTerminar = async (r: ResultadoTreino, ex: Exercicio) => {
    if (modo !== 'aluno') return;
    try {
      const resp = await apiFetch('/api/visor/resultados', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exercicio_id: ex.id ?? null, exercicio_nome: ex.nome, nota: r.nota, detalhes: r.porNota }),
      });
      if (resp.ok) {
        const salvo = await resp.json();
        setResultados((rs) => [...rs, salvo]);
      }
    } catch { /* o treino vale mesmo sem salvar */ }
  };

  const salvar = async (ex: Exercicio) => {
    setSalvando(true);
    setAviso(null);
    try {
      const id = editando && editando !== 'novo' ? editando.id : undefined;
      const resp = await apiFetch(id ? `/api/visor/exercicios/${id}` : '/api/visor/exercicios', {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: ex.nome, notas: ex.notas, bpm: ex.bpm, tolerancia: ex.tolerancia }),
      });
      if (!resp.ok) throw new Error(String(resp.status));
      const salvo: Exercicio = await resp.json();
      setExercicios((es) => (id ? es.map((e) => (e.id === id ? salvo : e)) : [salvo, ...es]));
      setEditando(salvo);
      setAviso('Exercício salvo. Os alunos já veem na aba Treinos.');
    } catch {
      setAviso('Não consegui salvar agora. Confira a internet e tente de novo.');
    } finally {
      setSalvando(false);
    }
  };

  const excluir = async () => {
    if (!editando || editando === 'novo' || !editando.id) return;
    if (!window.confirm(`Tirar "${editando.nome}" da lista dos alunos?`)) return;
    try {
      const resp = await apiFetch(`/api/visor/exercicios/${editando.id}`, { method: 'DELETE' });
      if (!resp.ok) throw new Error();
      setExercicios((es) => es.filter((e) => e.id !== (editando as Exercicio).id));
      setEditando(null);
    } catch {
      setAviso('Não consegui apagar agora. Tente de novo.');
    }
  };

  // ---- telas por cima ----
  if (testeDoEditor) {
    return <VisorTreino exercicio={testeDoEditor} subtitulo="Testando o exercício" onSair={() => setTesteDoEditor(null)} />;
  }
  if (editando) {
    const ex = editando === 'novo' ? null : editando;
    return (
      <>
        <EditorExercicio
          key={ex?.id ?? 'novo'}
          inicial={ex}
          salvando={salvando}
          podeSalvar={modo === 'professor' && !semServidor}
          linkPublico={ex ? linkDoExercicio(ex) : null}
          onSair={() => { setEditando(null); setAviso(null); }}
          onTestar={setTesteDoEditor}
          onSalvar={modo === 'professor' ? salvar : undefined}
          onExcluir={modo === 'professor' && ex?.id ? excluir : undefined}
        />
        {aviso && <Aviso texto={aviso} onFechar={() => setAviso(null)} />}
      </>
    );
  }
  if (treinando) {
    return (
      <VisorTreino
        exercicio={treinando}
        subtitulo={modo === 'professor' ? 'Treino (professor)' : 'Treino de afinação'}
        historico={modo === 'aluno' ? historicoDe(treinando) : []}
        onSair={() => setTreinando(null)}
        onResultado={aoTerminar}
        textoSalvo={modo === 'aluno' ? 'Seu professor vê esse resultado.' : undefined}
      />
    );
  }

  const daEscola = exercicios;
  const subtitulo = modo === 'professor' ? 'Professor' : modo === 'aluno' ? 'Treinos' : 'Estúdio Acorde';

  return (
    <Tela titulo="Visor de afinação" subtitulo={subtitulo} onSair={onFechar || (() => { window.location.href = '/'; })}>
      {modo === 'professor' ? (
        <button type="button" onClick={() => setEditando('novo')}
          className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-[#ff6b00] px-3.5 py-3 flex items-center gap-3 text-left">
          <span className="w-11 h-11 border-2 border-black bg-[#fff8f6] flex items-center justify-center"><Plus size={22} strokeWidth={3} /></span>
          <span className="flex-1"><strong className="block text-base font-extrabold tracking-tight">Montar exercício</strong><small className="text-xs font-bold">Toque no teclado, grave cantando ou use um modelo</small></span>
        </button>
      ) : (
        <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-[#ff6b00] px-3.5 py-3">
          <strong className="block text-base font-extrabold tracking-tight">Cante e veja sua afinação na hora</strong>
          <small className="text-xs font-bold leading-snug block">Use fone ou fique num lugar sem barulho. A linha azul é a sua voz: deixe ela em cima da nota amarela.</small>
        </div>
      )}

      {aviso && <div className="border-2 border-black bg-[#ffcc22] px-3 py-2 text-[13px] font-bold">{aviso}</div>}

      {compartilhado && (
        <Secao titulo="Exercício do seu professor">
          <CartaoExercicio ex={compartilhado} destaque onTreinar={() => setTreinando(compartilhado)} />
        </Secao>
      )}

      {modo !== 'publico' && (
        <Secao titulo={modo === 'professor' ? 'Exercícios da escola' : 'Do seu professor'}>
          {carregando ? (
            <Vazio texto="Carregando…" />
          ) : semServidor ? (
            <Vazio texto={modo === 'professor' ? 'A lista de exercícios ainda não está ligada no sistema. Você já pode testar e treinar com os modelos.' : 'Ainda não há exercícios do professor. Treine com os modelos abaixo.'} />
          ) : daEscola.length === 0 ? (
            <Vazio texto={modo === 'professor' ? 'Nenhum exercício ainda. Toque em Montar exercício.' : 'Seu professor ainda não mandou exercícios. Treine com os modelos abaixo.'} />
          ) : (
            daEscola.map((ex) => (
              <CartaoExercicio key={ex.id} ex={ex} onTreinar={() => setTreinando(ex)}
                onEditar={modo === 'professor' ? () => setEditando(ex) : undefined}
                ultima={modo === 'aluno' ? historicoDe(ex).slice(-1)[0] : undefined} />
            ))
          )}
        </Secao>
      )}

      <Secao titulo="Modelos prontos" extra={
        <div className="flex gap-1">
          {FAIXAS.map((f) => (
            <button key={f.id} type="button" onClick={() => setFaixa(f.id)}
              className={`h-7 px-1.5 border-2 border-black text-[10px] font-extrabold ${faixa === f.id ? 'bg-[#ffcc22]' : 'bg-white'}`}>{f.nome}</button>
          ))}
        </div>
      }>
        {prontos.map((ex) => (
          <CartaoExercicio key={ex.nome} ex={ex} onTreinar={() => setTreinando(ex)}
            ultima={modo === 'aluno' ? historicoDe(ex).slice(-1)[0] : undefined} />
        ))}
      </Secao>

      {modo === 'professor' && (
        <Secao titulo="Últimos treinos dos alunos">
          {resultados.length === 0 ? (
            <Vazio texto="Quando os alunos treinarem, os resultados aparecem aqui." />
          ) : (
            <div className="border-[3px] border-black shadow-[4px_4px_0_#000] bg-white divide-y-2 divide-black">
              {resultados.slice(0, 30).map((r) => (
                <div key={r.id} className="px-3 py-2 flex items-center gap-3">
                  <span className="w-12 h-9 border-2 border-black flex items-center justify-center text-sm font-extrabold" style={{ background: r.nota >= 80 ? '#00ffcc' : r.nota >= 50 ? '#ffcc22' : '#feccba' }}>{r.nota}%</span>
                  <span className="flex-1 min-w-0">
                    <strong className="block text-sm font-extrabold truncate">{r.aluno_nome || 'Aluno'}</strong>
                    <small className="block text-xs font-bold text-[#694d40] truncate">{r.exercicio_nome} · {quando(r.criado_em)}</small>
                  </span>
                </div>
              ))}
            </div>
          )}
        </Secao>
      )}

      {modo === 'publico' && (
        <button type="button" onClick={() => setEditando('novo')}
          className="h-12 border-2 border-black shadow-[3px_3px_0_#000] bg-[#fff8f6] font-extrabold text-sm flex items-center justify-center gap-2"><Pencil size={16} /> Montar um exercício para testar</button>
      )}
      <div className="h-2" />
    </Tela>
  );
}

function Secao({ titulo, extra, children }: { titulo: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex justify-between items-center gap-2">
        <h2 className="text-lg font-extrabold tracking-tight">{titulo}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}

function Vazio({ texto }: { texto: string }) {
  return <div className="border-2 border-dashed border-black bg-white/60 px-3 py-3 text-[13px] font-bold text-[#694d40]">{texto}</div>;
}

function CartaoExercicio({ ex, onTreinar, onEditar, destaque, ultima }: {
  ex: Exercicio; onTreinar: () => void; onEditar?: () => void; destaque?: boolean; ultima?: number;
}) {
  const primeira = ex.notas[0]?.m;
  const resumo = `${ex.notas.length} notas · começa em ${primeira != null ? nomeNota(primeira) : '–'}`;
  return (
    <div className={`border-[3px] border-black shadow-[3px_3px_0_#000] ${destaque ? 'bg-[#ffcc22]' : 'bg-white'} flex items-stretch`}>
      <button type="button" onClick={onTreinar} className="flex-1 min-w-0 text-left px-3 py-2.5 flex items-center gap-3">
        <span className="w-10 h-10 shrink-0 border-2 border-black bg-[#ff6b00] flex items-center justify-center"><Play size={18} strokeWidth={3} /></span>
        <span className="flex-1 min-w-0">
          <strong className="block text-sm font-extrabold truncate">{ex.nome}</strong>
          <small className="block text-xs font-bold text-[#694d40] truncate">{resumo}{ex.professor_nome ? ` · ${ex.professor_nome}` : ''}</small>
        </span>
        {ultima != null && <span className="text-xs font-extrabold border-2 border-black px-1.5 py-0.5 bg-[#fff8f6]">{ultima}%</span>}
      </button>
      {onEditar && (
        <button type="button" aria-label={`Editar ${ex.nome}`} onClick={onEditar} className="w-12 border-l-[3px] border-black bg-[#fff8f6] flex items-center justify-center"><Pencil size={16} /></button>
      )}
    </div>
  );
}

function Aviso({ texto, onFechar }: { texto: string; onFechar: () => void }) {
  return (
    <div className="fixed left-4 right-4 bottom-6 z-[210] max-w-[528px] mx-auto border-[3px] border-black shadow-[4px_4px_0_#000] bg-[#ffcc22] px-3.5 py-3 text-[13px] font-bold flex items-center gap-3" role="status">
      <span className="flex-1">{texto}</span>
      <button type="button" onClick={onFechar} className="h-8 px-2 border-2 border-black bg-white text-xs font-extrabold">OK</button>
    </div>
  );
}

export default VisorAfinacaoApp;
