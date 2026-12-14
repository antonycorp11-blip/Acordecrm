// Resumo da "Divulgação do dia" para o Início (tablet/PC), no visual novo do CRM.
// Mesmos dados e rotas de src/components/DivulgacaoDoDia.tsx (/api/divulgacao/*): marcar aqui
// aparece marcado na Missão do dia (Remarketing) e no celular.
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Flame, Megaphone, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '../../services/apiClient';

type Canal = { id: string; titulo: string; dica: string; feito_em: string | null };
type Dados = { hoje: string; sequencia: number; total: number; semana: { dia: string; feitos: number }[]; canais: Canal[] };

export function InicioDivulgacao() {
  const navigate = useNavigate();
  const [dados, setDados] = useState<Dados | null>(null);
  const [erro, setErro] = useState(false);
  const [salvando, setSalvando] = useState<string | null>(null);

  const carregar = () => apiFetch('/api/divulgacao/hoje')
    .then(r => (r.ok ? r.json() : Promise.reject()))
    .then((d: Dados) => { setDados(d); setErro(false); })
    .catch(() => setErro(true));
  useEffect(() => { carregar(); }, []);

  const alternar = async (c: Canal) => {
    if (!dados) return;
    const feito = !c.feito_em;
    setSalvando(c.id);
    const anterior = dados;
    setDados({ ...dados, canais: dados.canais.map(x => (x.id === c.id ? { ...x, feito_em: feito ? new Date().toISOString() : null } : x)) });
    try {
      const r = await apiFetch(`/api/divulgacao/${c.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ feito }) });
      if (!r.ok) throw new Error();
      const feitosAgora = anterior.canais.filter(x => x.feito_em).length + (feito ? 1 : -1);
      if (feito && feitosAgora === anterior.total) toast.success('🔥 Divulgação do dia completa!');
      carregar();
    } catch {
      setDados(anterior);
      toast.error('Não consegui salvar. Tente de novo.');
    } finally { setSalvando(null); }
  };

  if (erro) return null;
  if (!dados) {
    return <section className="crm-card text-sm" style={{ color: 'var(--crm-muted)' }}>Carregando divulgação...</section>;
  }

  const feitos = dados.canais.filter(c => c.feito_em).length;
  const completo = feitos === dados.total;

  return (
    <section className="crm-card flex flex-wrap items-center gap-x-5 gap-y-3" style={{ paddingBlock: 14 }}>
      <div className="flex items-center gap-3 shrink-0">
        <span className="crm-avatar" style={completo ? { background: 'var(--crm-green-soft)', color: 'var(--crm-green)' } : undefined}>
          <Megaphone size={20} />
        </span>
        <div>
          <p className="crm-card-title" style={{ fontSize: '1rem' }}>Divulgação de hoje · {feitos}/{dados.total}</p>
          <p className="text-xs font-semibold flex items-center gap-1" style={{ color: dados.sequencia > 0 ? 'var(--crm-orange)' : 'var(--crm-muted)' }}>
            <Flame size={14} /> {dados.sequencia} {dados.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}
            {completo && <span style={{ color: 'var(--crm-green)' }}> · tudo postado 💪</span>}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 flex-1 min-w-0">
        {dados.canais.map(c => {
          const feito = !!c.feito_em;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => alternar(c)}
              disabled={salvando === c.id}
              aria-pressed={feito}
              title={feito ? `Postado às ${new Date(c.feito_em as string).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} (toque para desmarcar)` : c.dica}
              className="crm-filter"
              style={feito ? { background: 'var(--crm-green-soft)', color: 'var(--crm-green)', borderColor: 'transparent' } : undefined}
            >
              <span
                className="w-5 h-5 rounded-full grid place-items-center shrink-0"
                style={feito ? { background: 'var(--crm-green)', color: '#fff' } : { border: '2px solid var(--crm-line)' }}
              >
                {feito && <Check size={13} strokeWidth={3.5} />}
              </span>
              <span className={feito ? 'line-through' : ''}>{c.titulo}</span>
            </button>
          );
        })}
      </div>

      <button type="button" className="crm-btn crm-btn-ghost crm-btn-sm shrink-0" style={{ minHeight: 44 }} onClick={() => navigate('/remarketing')}>
        Missão do dia <ChevronRight size={16} />
      </button>
    </section>
  );
}
