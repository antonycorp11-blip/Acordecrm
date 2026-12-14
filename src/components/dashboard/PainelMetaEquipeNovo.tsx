import React, { useEffect, useState } from 'react';
import { Flame, Trophy, Zap, Target, Users, ArrowRight, AlertTriangle, Medal } from 'lucide-react';
import { apiFetch, APP_RESUMED_EVENT, getStoredCache, setStoredCache } from '../../services/apiClient';
import { Pilula, Progresso, type CorPilula } from '../crm/ui';

// Usado só no Início (Dashboard), que só aparece no tablet/PC (no celular o Início abre a Agenda).

const brl = (v: number) => `R$ ${Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
const ddmm = (d: string) => (d ? d.slice(8, 10) + '/' + d.slice(5, 7) : '');

const FRASES = [
  'Quem marca experimental, matricula. Bora encher a agenda!',
  'Ligue hoje para 5 leads antigos: cada "sim" é um aluno a mais.',
  'Cada matrícula é mais uma pessoa tocando música por sua causa.',
  'Ritmo vence talento: uma matrícula por dia muda o ano da escola.',
  'Resposta rápida no WhatsApp fecha matrícula. Não deixe lead esfriar.',
  'Peça indicação para quem já é aluno: é a matrícula mais barata que existe.',
  'A meta não espera: o que você fizer hoje aparece aqui amanhã.'
];

const corAlerta = (alerta?: string) =>
  alerta === 'acima' ? 'var(--crm-red)' : alerta === 'perto' ? 'var(--crm-orange)' : 'var(--crm-green)';

export function PainelMetaEquipe() {
  const [dados, setDados] = useState<any>(() => getStoredCache('dashboard_meta_equipe', null));
  const [verTodos, setVerTodos] = useState(false);

  const carregar = () => {
    apiFetch('/api/painel/meta-e-equipe')
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (d) { setDados(d); setStoredCache('dashboard_meta_equipe', d); } })
      .catch(() => {});
  };

  useEffect(() => {
    carregar();
    const t = window.setInterval(carregar, 60000); // tempo real: atualiza a cada minuto
    window.addEventListener(APP_RESUMED_EVENT, carregar);
    return () => { window.clearInterval(t); window.removeEventListener(APP_RESUMED_EVENT, carregar); };
  }, []);

  if (!dados) return null;
  const { meta, equipe, plano } = dados;
  const atual = meta.meses.find((m: any) => m.situacao === 'atual') || meta.meses.find((m: any) => m.situacao === 'futuro') || meta.meses[meta.meses.length - 1];
  const faltamMes = Math.max(0, atual.meta - atual.feitas);
  const diasRest = Math.max(1, atual.dias_restantes || 1);
  const projecao = atual.dia_atual ? Math.round((atual.feitas / Math.max(1, atual.dia_atual)) * atual.dias_no_mes) : atual.feitas;
  const batida = atual.feitas >= atual.meta;
  const noRitmo = !batida && projecao >= atual.meta;
  const porSemana = Math.ceil((faltamMes / diasRest) * 7);
  const cadaQuantosDias = faltamMes > 0 ? (diasRest / faltamMes) : 0;
  const pctTotal = meta.total ? Math.min(100, Math.round((meta.feitas_total / meta.total) * 100)) : 0;
  const frase = FRASES[Math.floor(Date.now() / 86400000) % FRASES.length];
  const fimMeta = meta.meses[meta.meses.length - 1];

  const status: { txt: string; cor: CorPilula; Icone: typeof Trophy } = batida
    ? { txt: 'Meta do mês batida!', cor: 'yellow', Icone: Trophy }
    : noRitmo
      ? { txt: 'No ritmo', cor: 'green', Icone: Flame }
      : { txt: 'Acelera!', cor: 'orange', Icone: Zap };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] items-stretch">
      {/* ================= META DE MATRÍCULAS ================= */}
      <section className="crm-card flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="crm-kicker">Meta de matrículas</div>
            <h2 className="crm-card-title" style={{ fontSize: '1.25rem' }}>
              <Target size={20} style={{ color: 'var(--crm-orange)' }} />
              {meta.total} matrículas até {fimMeta.dias_no_mes}/{fimMeta.mes.slice(0, 2)}
            </h2>
          </div>
          <Pilula cor={status.cor} className="text-sm px-3 py-1.5">
            <status.Icone size={16} /> {status.txt}
          </Pilula>
        </div>

        {/* barra principal da meta */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
            <div className="crm-stat-value" style={{ marginTop: 0, color: 'var(--crm-ink)', fontSize: 'clamp(2.6rem, 4.6vw, 3.6rem)' }}>
              {meta.feitas_total}<span style={{ color: 'var(--crm-muted)', fontSize: '0.5em' }}> / {meta.total}</span>
            </div>
            <p className="text-sm font-bold" style={{ color: 'var(--crm-muted)' }}>
              <span style={{ color: 'var(--crm-orange)' }}>{pctTotal}% da meta</span> · faltam {Math.max(0, meta.total - meta.feitas_total)}
            </p>
          </div>
          <div className="crm-progress" style={{ height: 18 }}>
            <span style={{ width: `${pctTotal}%` }} />
          </div>
        </div>

        {/* meses da meta */}
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${Math.max(1, meta.meses.length)}, minmax(0, 1fr))` }}>
          {meta.meses.map((m: any) => {
            const ok = m.feitas >= m.meta;
            return (
              <div key={m.mes}>
                <div className="flex items-baseline justify-between gap-2 text-sm mb-1.5">
                  <span className="font-bold truncate">
                    {m.nome}{m.situacao === 'atual' && <span style={{ color: 'var(--crm-orange)' }}> · agora</span>}
                  </span>
                  <span className="font-extrabold" style={{ fontFamily: 'var(--crm-display)' }}>{m.feitas}/{m.meta}</span>
                </div>
                <Progresso pct={(m.feitas / Math.max(1, m.meta)) * 100} cor={ok ? 'var(--crm-green)' : undefined} />
              </div>
            );
          })}
        </div>

        {/* quadradinhos do mês atual */}
        <div className="rounded-[14px] p-4" style={{ background: 'var(--crm-surface-2)' }}>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <p className="font-extrabold" style={{ fontFamily: 'var(--crm-display)' }}>{atual.nome}: {atual.feitas} de {atual.meta}</p>
            <p className="text-sm font-semibold" style={{ color: 'var(--crm-muted)' }}>
              {atual.situacao === 'atual' ? `${atual.dias_restantes} dia(s) restantes` : 'começa em breve'}
            </p>
          </div>
          <div className="grid grid-cols-10 gap-1.5 mb-3">
            {Array.from({ length: Math.max(atual.meta, atual.feitas) }).map((_, i) => {
              const feita = i < atual.feitas;
              const extra = feita && i >= atual.meta;
              const aluno = atual.alunos[atual.feitas - 1 - i];
              return (
                <div
                  key={i}
                  title={feita && aluno ? `${aluno.nome} (${ddmm(aluno.data)})` : ''}
                  className="aspect-square rounded-lg flex items-center justify-center text-xs font-extrabold"
                  style={feita
                    ? { background: extra ? 'var(--crm-yellow-soft)' : 'var(--crm-green)', color: extra ? 'var(--crm-yellow)' : '#fff' }
                    : { background: 'var(--crm-surface)', color: 'var(--crm-muted)', border: '1px dashed var(--crm-line)' }}
                >
                  {feita ? '✓' : i + 1}
                </div>
              );
            })}
          </div>
          <div className="text-sm leading-snug space-y-1">
            {batida ? (
              <p className="font-bold" style={{ color: 'var(--crm-green)' }}>Meta do mês batida! Cada matrícula a mais agora é bônus para a meta total.</p>
            ) : (
              <>
                <p>Faltam <b style={{ color: 'var(--crm-orange)' }}>{faltamMes}</b>: uma matrícula a cada <b>{cadaQuantosDias.toFixed(1).replace('.', ',')} dia(s)</b> (≈ {porSemana} por semana).</p>
                {atual.situacao === 'atual' && <p style={{ color: 'var(--crm-muted)' }}>No ritmo de agora você fecha o mês com <b style={{ color: 'var(--crm-ink)' }}>{projecao}</b>.</p>}
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-auto text-sm" style={{ borderTop: '1px solid var(--crm-line)' }}>
          <span className="font-bold">Hoje: {meta.hoje} matrícula(s){meta.ultima ? ` · Última: ${meta.ultima.nome} (${ddmm(meta.ultima.data)})` : ''}</span>
          <span className="italic text-right" style={{ color: 'var(--crm-muted)' }}>"{frase}"</span>
        </div>
      </section>

      {/* ================= EQUIPE E PLANO ================= */}
      <section className="crm-card flex flex-col lg:max-h-[760px] overflow-y-auto">
        <div className="crm-card-head" style={{ marginBottom: 6 }}>
          <h2 className="crm-card-title"><Users size={18} style={{ color: 'var(--crm-orange)' }} /> Equipe em {dados.mes_atual_nome || 'este mês'}</h2>
        </div>
        <p className="text-xs leading-relaxed mb-2" style={{ color: 'var(--crm-muted)' }}>
          Salário de {dados.mes_atual_nome || 'este mês'} é pago em {dados.mes_pagamento_nome || 'no mês seguinte'}. "Já ganhou" = aulas dadas até hoje. "Previsto" = se todas as aulas agendadas até o fim do mês acontecerem. R$ 30 por aula · teto R$ 500 (Juan e Vitória) · prêmio R$ 30 por matrícula, fora do teto.
        </p>

        <div className="crm-list">
          {equipe.map((p: any) => (
            <div key={p.id} className="py-3" style={{ borderTop: '1px solid var(--crm-line)' }}>
              <div className="flex justify-between items-baseline gap-2">
                <span className="font-extrabold truncate" style={{ fontFamily: 'var(--crm-display)' }}>{p.nome}</span>
                <span className="text-sm font-bold shrink-0">Já ganhou <span style={{ color: 'var(--crm-green)' }}>{brl(p.valor_realizado)}</span></span>
              </div>
              <div className="text-xs font-semibold mt-0.5" style={{ color: p.alerta === 'acima' || p.alerta === 'perto' ? corAlerta(p.alerta) : 'var(--crm-muted)' }}>
                Previsto até o fim do mês: {brl(p.valor_projetado)}{p.teto ? ` (teto ${brl(p.teto)})` : ''}
              </div>
              {p.teto && (
                <div className="mt-1.5">
                  <Progresso pct={p.pct_teto || 0} cor={corAlerta(p.alerta)} />
                </div>
              )}
              <div className="flex flex-wrap justify-between gap-x-3 text-xs mt-1.5" style={{ color: 'var(--crm-muted)' }}>
                <span>{p.aulas_realizadas} dada(s) · {p.aulas_previstas} agendada(s) até o fim do mês</span>
                <span title={(p.premios_alunos || []).join(', ')} className="inline-flex items-center gap-1">
                  {p.premios_qtd ? <><Medal size={13} style={{ color: 'var(--crm-orange)' }} /> {p.premios_qtd} matrícula(s) +{brl(p.premios_valor)}</> : 'sem prêmio ainda'}
                </span>
              </div>
              {p.aulas_sem_marcacao > 0 && (
                <p className="text-xs font-bold mt-1" style={{ color: 'var(--crm-orange)' }}>
                  {p.aulas_sem_marcacao} aula(s) já passaram sem presença marcada (+{brl(p.valor_sem_marcacao)} se forem dadas)
                </p>
              )}
              {p.alerta === 'acima' && (
                <p className="text-xs font-bold mt-1 flex items-center gap-1" style={{ color: 'var(--crm-red)' }}>
                  <AlertTriangle size={13} /> Do jeito que a agenda está, passa do teto
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--crm-line)' }}>
          <p className="font-extrabold text-sm mb-1" style={{ fontFamily: 'var(--crm-display)' }}>Alunos que viriam para você ({plano.viriam_para_voce.length})</p>
          <p className="text-xs mb-2" style={{ color: 'var(--crm-muted)' }}>
            Sua semana: {plano.aulas_semana_hoje} aulas → {plano.aulas_semana_com_plano} com o plano · {plano.horarios_livres} horários livres ({plano.horarios_livres_nobres} no fim da tarde/sábado)
          </p>
          <div className="flex flex-col gap-1">
            {(verTodos ? plano.viriam_para_voce : plano.viriam_para_voce.slice(0, 8)).map((a: any) => (
              <div key={`${a.aluno_id}-${a.dia}-${a.hora}`} className="flex items-center gap-2 text-sm rounded-[10px] px-3 py-2" style={{ background: 'var(--crm-surface-2)' }}>
                <span className="font-bold w-20 shrink-0">{a.dia} {a.hora}</span>
                <span className="truncate flex-1">{a.nome}</span>
                <span className="text-xs shrink-0 flex items-center gap-0.5" style={{ color: 'var(--crm-muted)' }}>{a.professor.split(' ')[0]} <ArrowRight size={12} /> você</span>
              </div>
            ))}
            {plano.viriam_para_voce.length === 0 && <p className="text-sm" style={{ color: 'var(--crm-muted)' }}>Ninguém precisa vir: todos cabem no teto dos professores.</p>}
          </div>
          {plano.viriam_para_voce.length > 8 && (
            <button type="button" onClick={() => setVerTodos(!verTodos)} className="crm-btn crm-btn-ghost crm-btn-sm mt-2 w-full">
              {verTodos ? 'Ver menos' : `Ver todos (${plano.viriam_para_voce.length})`}
            </button>
          )}
          {plano.precisam_remarcar.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-bold mb-1" style={{ color: 'var(--crm-red)' }}>Precisam trocar de horário ({plano.precisam_remarcar.length})</p>
              {plano.precisam_remarcar.map((a: any) => (
                <p key={`${a.aluno_id}-${a.dia}-${a.hora}`} className="text-xs">{a.dia} {a.hora} · {a.nome} ({a.professor.split(' ')[0]}): {a.motivo}</p>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
