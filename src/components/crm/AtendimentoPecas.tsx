// Peças do Atendimento (leads) no visual novo — só tablet/PC (>= 768px).
// O celular continua usando o visual antigo dentro de src/pages/Atendimento.tsx.
import React from 'react';
import { AlertTriangle, Calendar, CheckCircle2, Clock, GraduationCap, MessageCircle, Pencil, Phone } from 'lucide-react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { cn } from '@/src/lib/utils';
import { Avatar, Botao, Janela, Pilula, type CorPilula } from './ui';
import { WeeklyCalendar } from '../calendar/WeeklyCalendar';

// ---------- Status e origem ----------
export type StatusLead = 'em_atendimento' | 'nao_responde' | 'aula_marcada' | 'finalizado' | 'sem_interesse';

export const STATUS_LEAD: { valor: StatusLead; rotulo: string; cor: CorPilula }[] = [
  { valor: 'em_atendimento', rotulo: 'Em atendimento', cor: 'orange' },
  { valor: 'nao_responde', rotulo: 'Não responde', cor: 'yellow' },
  { valor: 'aula_marcada', rotulo: 'Aula marcada', cor: 'blue' },
  { valor: 'finalizado', rotulo: 'Matriculado', cor: 'green' },
  { valor: 'sem_interesse', rotulo: 'Sem interesse', cor: 'red' },
];

/** Normaliza o status do lead (iniciado/vazio = em atendimento; matriculado = finalizado). */
export function statusDoLead(lead: any): StatusLead {
  const s = String(lead?.status || '');
  if (s === 'nao_responde' || s === 'aula_marcada' || s === 'sem_interesse' || s === 'finalizado') return s;
  if (s === 'matriculado') return 'finalizado';
  return 'em_atendimento';
}

export function infoStatus(s: StatusLead) {
  return STATUS_LEAD.find((x) => x.valor === s) || STATUS_LEAD[0];
}

export const ORIGENS_LEAD = [
  { id: 'trafego_pago', label: 'Tráfego pago' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'google', label: 'Google' },
  { id: 'indicacao', label: 'Indicação' },
  { id: 'outros', label: 'Outros' },
];

/** Origem para filtro: "anuncio" conta como tráfego pago; vazio vira "sem". */
export function origemDoLead(lead: any): string {
  const o = String(lead?.origem || '');
  if (!o) return 'sem';
  if (o === 'anuncio') return 'trafego_pago';
  return o;
}

export function rotuloOrigem(lead: any): string | null {
  if (!lead?.origem) return null;
  const o = origemDoLead(lead);
  return ORIGENS_LEAD.find((x) => x.id === o)?.label || String(lead.origem);
}

export function nomeCurso(lead: any, cursos: any[]): string | null {
  const c = cursos.find((x: any) => String(x.id) === String(lead?.interesse_curso_id));
  return c?.nome || lead?.cursos?.nome || null;
}

export function linkWhatsLead(lead: any): string | null {
  const fone = String(lead?.telefone || '').replace(/\D/g, '');
  if (!fone) return null;
  const msg = `Olá ${lead?.nome || ''}! Tudo bem? Falo do Studio Acorde. 😊`;
  return `https://wa.me/55${fone}?text=${encodeURIComponent(msg)}`;
}

function dataBR(v: any): string | null {
  if (!v) return null;
  const d = new Date(v);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString('pt-BR', { timeZone: 'America/Cuiaba' });
}

const cursosVisiveis = (cursos: any[]) =>
  cursos.filter((c: any) => !String(c.nome || '').includes('Black') && !String(c.nome || '').includes('Laranja') && !String(c.nome || '').includes('White'));

// ---------- Linha da lista ----------
export function LinhaLead({ lead, cursos, ativo, onAbrir }: { lead: any; cursos: any[]; ativo: boolean; onAbrir: () => void }) {
  const st = infoStatus(statusDoLead(lead));
  const wa = linkWhatsLead(lead);
  const curso = nomeCurso(lead, cursos);
  const origem = rotuloOrigem(lead);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onAbrir}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onAbrir(); } }}
      className={cn(
        'grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-3 min-h-[68px] border-t border-[var(--crm-line)] first:border-t-0 cursor-pointer transition-colors',
        ativo ? 'bg-[var(--crm-orange-soft)]' : 'hover:bg-[#fbf6ee]'
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <Avatar nome={lead.nome || '?'} />
        <div className="min-w-0">
          <p className="font-bold truncate">{lead.nome || <span className="text-[var(--crm-muted)] font-normal italic">Sem nome</span>}</p>
          <p className="text-sm text-[var(--crm-muted)] truncate">{lead.telefone || 'Sem telefone'}</p>
        </div>
      </div>
      <div className="min-w-0 text-sm">
        <p className="truncate">{curso || <span className="text-[var(--crm-muted)]">Curso não informado</span>}</p>
        <p className="text-[var(--crm-muted)] truncate">{origem || 'Origem não informada'}</p>
      </div>
      <Pilula cor={st.cor}>{st.rotulo}</Pilula>
      {wa ? (
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="crm-btn crm-btn-whatsapp crm-btn-icon"
          title="Chamar no WhatsApp"
          aria-label="Chamar no WhatsApp"
        >
          <MessageCircle size={20} />
        </a>
      ) : <span className="w-12" />}
    </div>
  );
}

// ---------- Painel do lead (lateral ou em janela) ----------
export function PainelLead({ lead, cursos, experimentais, onStatus, onAgendar, onEditar }: {
  lead: any; cursos: any[]; experimentais: any[];
  onStatus: (s: StatusLead) => void; onAgendar: () => void; onEditar: () => void;
}) {
  const status = statusDoLead(lead);
  const st = infoStatus(status);
  const wa = linkWhatsLead(lead);
  const curso = nomeCurso(lead, cursos);
  const origem = rotuloOrigem(lead);
  const entrada = dataBR(lead.data_criacao);
  const atualizado = dataBR(lead.data_atualizacao);
  const minhasExp = experimentais.filter((e: any) => String(e.lead_id) === String(lead.id));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <Avatar nome={lead.nome || '?'} tamanho={56} />
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-extrabold leading-tight break-words">{lead.nome || 'Sem nome'}</h3>
          <p className="text-[var(--crm-muted)] flex items-center gap-1.5 mt-1"><Phone size={15} /> {lead.telefone || 'Sem telefone'}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            <Pilula cor={st.cor}>{st.rotulo}</Pilula>
            {origem && <Pilula>{origem}</Pilula>}
          </div>
        </div>
      </div>

      {/* Ações de um toque */}
      <div className="grid grid-cols-2 gap-2">
        {wa ? (
          <a href={wa} target="_blank" rel="noreferrer" className="crm-btn crm-btn-whatsapp col-span-2">
            <MessageCircle size={18} /> Chamar no WhatsApp
          </a>
        ) : (
          <p className="col-span-2 text-sm text-[var(--crm-muted)]">Sem telefone para WhatsApp.</p>
        )}
        {status !== 'finalizado' && (
          <Botao variante="soft" onClick={onAgendar}><Calendar size={18} /> Marcar aula</Botao>
        )}
        {status !== 'finalizado' ? (
          <Botao onClick={() => onStatus('finalizado')}><GraduationCap size={18} /> Matricular</Botao>
        ) : (
          <a href="/alunos" className="crm-btn crm-btn-soft col-span-2"><GraduationCap size={18} /> Cadastrar em Alunos</a>
        )}
        <Botao variante="ghost" className="col-span-2" onClick={onEditar}><Pencil size={17} /> Editar dados e anotações</Botao>
      </div>

      {/* Mudar status */}
      <div>
        <p className="crm-label">Mudar etapa</p>
        <div className="flex flex-wrap gap-2">
          {STATUS_LEAD.map((s) => (
            <button
              key={s.valor}
              type="button"
              className="crm-filter"
              aria-pressed={status === s.valor}
              onClick={() => { if (status !== s.valor) onStatus(s.valor); }}
            >
              {s.rotulo}
            </button>
          ))}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div><dt className="crm-label mb-0.5">Curso de interesse</dt><dd>{curso || '—'}</dd></div>
        <div><dt className="crm-label mb-0.5">Origem</dt><dd>{origem || '—'}</dd></div>
        <div><dt className="crm-label mb-0.5">Entrou em</dt><dd>{entrada || '—'}</dd></div>
        <div><dt className="crm-label mb-0.5">Última mudança</dt><dd>{atualizado || '—'}</dd></div>
      </dl>

      {minhasExp.length > 0 && (
        <div>
          <p className="crm-label">Aula experimental</p>
          <div className="flex flex-col gap-2">
            {minhasExp.map((e: any) => (
              <div key={e.id} className="rounded-xl bg-[var(--crm-blue-soft)] text-[var(--crm-blue)] px-3 py-2 text-sm font-semibold">
                {dataBR(`${e.data}T12:00:00`) || e.data} às {e.horario ? String(e.horario).substring(0, 5) : '--:--'}
                {e.professores?.nome ? ` · Prof. ${String(e.professores.nome).split(' ')[0]}` : ''}
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="crm-label">Anotações</p>
        <p className="text-sm whitespace-pre-line rounded-xl bg-[var(--crm-surface-2)] px-3 py-2.5 min-h-[48px]">
          {lead.observacoes || <span className="text-[var(--crm-muted)]">Nenhuma anotação ainda.</span>}
        </p>
      </div>
    </div>
  );
}

// ---------- Quadro (kanban) ----------
export function ColunaQuadro({ status, qtd, children }: { status: StatusLead; qtd: number; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const st = infoStatus(status);
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex flex-col gap-2 min-w-[250px] flex-1 rounded-[var(--crm-radius)] bg-[var(--crm-surface-2)] p-3 transition-shadow',
        isOver && 'ring-2 ring-[var(--crm-orange)]'
      )}
    >
      <div className="flex items-center justify-between px-1 pb-1">
        <Pilula cor={st.cor}>{st.rotulo}</Pilula>
        <span className="text-sm font-bold text-[var(--crm-muted)]">{qtd}</span>
      </div>
      <div className="flex flex-col gap-2 overflow-y-auto max-h-[64vh] pr-0.5">
        {children}
        {qtd === 0 && <p className="text-center text-sm text-[var(--crm-muted)] py-8">Arraste leads para cá</p>}
      </div>
    </div>
  );
}

export function CartaoQuadro({ lead, cursos, onAbrir, onAgendar, arrastavel = true }: {
  lead: any; cursos: any[]; onAbrir: () => void; onAgendar: () => void; arrastavel?: boolean;
}) {
  // O cartão fica no lugar (meio apagado) enquanto a cópia flutuante (DragOverlay da tela) segue o dedo.
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: String(lead.id), disabled: !arrastavel });
  const wa = linkWhatsLead(lead);
  const curso = nomeCurso(lead, cursos);
  const origem = rotuloOrigem(lead);
  const status = statusDoLead(lead);
  const style: React.CSSProperties = { opacity: isDragging ? 0.3 : 1 };
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onAbrir}
      className="rounded-[var(--crm-radius-sm)] bg-[var(--crm-surface)] border border-[var(--crm-line)] p-3 shadow-sm cursor-grab active:cursor-grabbing select-none flex flex-col gap-2 hover:border-[var(--crm-orange)]"
    >
      <div className="min-w-0">
        <p className="font-bold truncate">{lead.nome || <span className="italic font-normal text-[var(--crm-muted)]">Sem nome</span>}</p>
        <p className="text-sm text-[var(--crm-muted)] truncate">{lead.telefone || 'Sem telefone'}</p>
      </div>
      {(curso || origem) && (
        <div className="flex flex-wrap gap-1.5">
          {curso && <Pilula cor="orange">{curso}</Pilula>}
          {origem && <Pilula>{origem}</Pilula>}
        </div>
      )}
      <div className="flex gap-2">
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="crm-btn crm-btn-whatsapp crm-btn-sm flex-1"
            title="Chamar no WhatsApp"
          >
            <MessageCircle size={16} /> WhatsApp
          </a>
        )}
        {status !== 'finalizado' && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onAgendar(); }}
            className="crm-btn crm-btn-soft crm-btn-sm flex-1"
            title="Marcar aula experimental"
          >
            <Calendar size={16} /> Aula
          </button>
        )}
      </div>
    </div>
  );
}

// ---------- Janela: novo lead / editar lead ----------
export type DadosLead = { nome: string; telefone: string; interesse_curso_id: any; status: string; observacoes: string; origem: string };

export function JanelaFormLead({ aberta, titulo, dados, setDados, onSalvar, onFechar, cursos, duplicado, mostrarStatus, textoSalvar }: {
  aberta: boolean; titulo: string; dados: DadosLead; setDados: (d: DadosLead) => void;
  onSalvar: (e: React.FormEvent) => void; onFechar: () => void; cursos: any[]; duplicado: boolean;
  mostrarStatus?: boolean; textoSalvar: string;
}) {
  const idForm = mostrarStatus ? 'form-editar-lead' : 'form-novo-lead';
  return (
    <Janela
      aberta={aberta}
      titulo={titulo}
      onFechar={onFechar}
      largura={820}
      rodape={
        <>
          <Botao variante="ghost" onClick={onFechar}>Cancelar</Botao>
          <Botao type="submit" form={idForm} disabled={duplicado}>{duplicado ? 'Telefone já cadastrado' : textoSalvar}</Botao>
        </>
      }
    >
      <form id={idForm} onSubmit={onSalvar} className="grid grid-cols-2 gap-x-5 gap-y-4">
        <div>
          <label className="crm-label">Nome (opcional)</label>
          <input className="crm-input" value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} />
        </div>
        <div>
          <label className="crm-label flex items-center justify-between">
            <span>WhatsApp *</span>
            {duplicado && <span className="text-[var(--crm-red)] flex items-center gap-1"><AlertTriangle size={13} /> Já existe</span>}
          </label>
          <input
            required
            placeholder="(00) 00000-0000"
            className={cn('crm-input', duplicado && '!border-[var(--crm-red)] !bg-[var(--crm-red-soft)]')}
            value={dados.telefone}
            onChange={(e) => setDados({ ...dados, telefone: e.target.value })}
          />
          {duplicado && <p className="text-xs text-[var(--crm-red)] mt-1">Já existe um lead com este telefone. Não dá para cadastrar de novo.</p>}
        </div>

        {mostrarStatus && (
          <div className="col-span-2">
            <label className="crm-label">Etapa</label>
            <select required className="crm-select" value={dados.status} onChange={(e) => setDados({ ...dados, status: e.target.value })}>
              <option value="em_atendimento">Em atendimento</option>
              <option value="nao_responde">Não responde</option>
              <option value="sem_interesse">Sem interesse</option>
              <option value="aula_marcada">Aula marcada</option>
              <option value="finalizado">Matriculado / encerrado</option>
            </select>
          </div>
        )}

        <div className="col-span-2">
          <label className="crm-label">De onde veio</label>
          <div className="flex flex-wrap gap-2">
            {ORIGENS_LEAD.map((o) => (
              <button key={o.id} type="button" className="crm-filter" aria-pressed={dados.origem === o.id} onClick={() => setDados({ ...dados, origem: o.id })}>
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="col-span-2">
          <label className="crm-label">Curso de interesse</label>
          <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto p-1">
            {cursosVisiveis(cursos).map((c: any) => (
              <button
                key={c.id}
                type="button"
                className="crm-filter"
                aria-pressed={String(dados.interesse_curso_id) === String(c.id)}
                onClick={() => setDados({ ...dados, interesse_curso_id: String(c.id) })}
              >
                {c.nome}
              </button>
            ))}
          </div>
        </div>

        <div className="col-span-2">
          <label className="crm-label">{mostrarStatus ? 'Anotações' : 'Anotação inicial'}</label>
          <textarea rows={4} className="crm-textarea resize-none" value={dados.observacoes} onChange={(e) => setDados({ ...dados, observacoes: e.target.value })} />
        </div>
      </form>
    </Janela>
  );
}

// ---------- Janela: links de cadastro ----------
export function JanelaLinkCadastro({ aberta, onFechar, onCopiar }: { aberta: boolean; onFechar: () => void; onCopiar: (url: string) => void }) {
  const origem = typeof window !== 'undefined' ? window.location.origin : '';
  const links = [
    { rotulo: 'Geral (pergunta de onde veio)', q: '' },
    { rotulo: 'Bio do Instagram', q: '?origem=instagram' },
    { rotulo: 'Google / site', q: '?origem=google' },
    { rotulo: 'Anúncios (tráfego pago)', q: '?origem=anuncio' },
    { rotulo: 'Indicação', q: '?origem=indicacao' },
  ];
  return (
    <Janela aberta={aberta} titulo="Link de cadastro do lead" onFechar={onFechar} largura={640}>
      <p className="text-sm text-[var(--crm-muted)]">
        Mande o link para quem chamar no WhatsApp. A pessoa coloca nome, WhatsApp, instrumento e de onde veio, e o lead aparece aqui em "Em atendimento". Cada link já marca a origem.
      </p>
      <div className="flex flex-col">
        {links.map((l) => {
          const url = `${origem}/cadastro${l.q}`;
          return (
            <div key={l.rotulo} className="crm-row">
              <div className="min-w-0 flex-1">
                <p className="font-bold text-sm">{l.rotulo}</p>
                <p className="text-sm text-[var(--crm-muted)] truncate">{url}</p>
              </div>
              <Botao variante="soft" pequeno onClick={() => onCopiar(url)}>Copiar</Botao>
            </div>
          );
        })}
      </div>
      <p className="text-sm text-[var(--crm-muted)] rounded-xl bg-[var(--crm-surface-2)] px-3 py-2.5">
        Mensagem pronta: "Oi! Que bom ter você aqui 😊 Para eu já te passar os horários, preenche rapidinho: {origem}/cadastro"
      </p>
    </Janela>
  );
}

// ---------- Janela: marcar aula experimental ----------
export function JanelaExperimental({ aberta, onFechar, lead, professores, exp, setExp, onConfirmar }: {
  aberta: boolean; onFechar: () => void; lead: any; professores: any[];
  exp: { professor_id: any; data: string; horario: string };
  setExp: (patch: { professor_id?: any; data?: string; horario?: string; sala_id?: number }) => void;
  onConfirmar: (e: React.FormEvent) => void;
}) {
  return (
    <Janela
      aberta={aberta}
      titulo={<span className="flex items-center gap-2"><Calendar size={20} /> Marcar aula experimental{lead?.nome ? ` · ${lead.nome}` : ''}</span>}
      onFechar={onFechar}
      largura={1280}
      rodape={
        <>
          <Botao variante="ghost" onClick={onFechar}>Cancelar</Botao>
          <Botao disabled={!exp.horario || !exp.professor_id} onClick={(e) => onConfirmar(e)}><CheckCircle2 size={18} /> Confirmar aula</Botao>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-5">
        <div className="flex flex-col gap-4">
          <div>
            <label className="crm-label">Professor</label>
            <select required className="crm-select" value={exp.professor_id} onChange={(e) => setExp({ professor_id: e.target.value })}>
              <option value="">Escolha o professor...</option>
              {professores.map((p: any) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
          {exp.horario ? (
            <div className="rounded-xl bg-[var(--crm-orange-soft)] text-[var(--crm-ember)] px-4 py-3">
              <p className="crm-label !text-[var(--crm-ember)] mb-0.5">Horário escolhido</p>
              <p className="font-extrabold text-lg flex items-center gap-2"><Clock size={18} /> {exp.data} às {exp.horario.substring(0, 5)}</p>
            </div>
          ) : (
            <p className="text-sm text-[var(--crm-muted)] rounded-xl bg-[var(--crm-surface-2)] px-3 py-2.5">
              Toque num espaço livre do calendário para escolher o dia e a hora.
            </p>
          )}
        </div>
        <div className="rounded-[var(--crm-radius)] border border-[var(--crm-line)] overflow-hidden h-[62vh] bg-white">
          <WeeklyCalendar
            visualNovo
            mode="select"
            selectedSlot={{ data: exp.data, horario: exp.horario }}
            onSelectSlot={(data, horario, sala_id) => setExp({ data, horario, sala_id })}
          />
        </div>
      </div>
    </Janela>
  );
}
