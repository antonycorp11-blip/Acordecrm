// Peças visuais do CRM (estilo do site studioacorde.com). Guia: docs/crm-design.md
import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

type Div = React.HTMLAttributes<HTMLDivElement>;

/** Envolve o conteúdo de uma tela do CRM (largura máxima e espaçamento). */
export function Pagina({ className, ...p }: Div) {
  return <div className={cn('crm-page', className)} {...p} />;
}

/** Cabeçalho da tela: etiqueta laranja, título grande, subtítulo e botões à direita. */
export function CabecalhoPagina({ kicker, titulo, subtitulo, acoes }: {
  kicker?: string; titulo: React.ReactNode; subtitulo?: React.ReactNode; acoes?: React.ReactNode;
}) {
  return (
    <header className="crm-header">
      <div>
        {kicker && <div className="crm-kicker">{kicker}</div>}
        <h1 className="crm-title">{titulo}</h1>
        {subtitulo && <div className="crm-subtitle">{subtitulo}</div>}
      </div>
      {acoes && <div className="crm-actions">{acoes}</div>}
    </header>
  );
}

/** Cartão branco. variante: flat (bege, sem sombra) ou dark (café). */
export function Cartao({ titulo, icone, extra, variante, className, children, ...p }: Div & {
  titulo?: React.ReactNode; icone?: React.ReactNode; extra?: React.ReactNode; variante?: 'flat' | 'dark';
}) {
  return (
    <section className={cn('crm-card', variante && `crm-card-${variante}`, className)} {...p}>
      {(titulo || extra) && (
        <div className="crm-card-head">
          {titulo && <h2 className="crm-card-title">{icone}{titulo}</h2>}
          {extra}
        </div>
      )}
      {children}
    </section>
  );
}

/** Número grande com rótulo. */
export function Numero({ rotulo, valor, dica, icone, cor, onClick }: {
  rotulo: string; valor: React.ReactNode; dica?: React.ReactNode; icone?: React.ReactNode;
  cor?: 'orange' | 'green' | 'red' | 'blue'; onClick?: () => void;
}) {
  const corTexto = cor ? `var(--crm-${cor})` : undefined;
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className={cn('crm-card text-left', onClick && 'cursor-pointer hover:-translate-y-0.5 transition-transform')} onClick={onClick}>
      <div className="flex items-center justify-between gap-2">
        <span className="crm-stat-label">{rotulo}</span>
        {icone && <span style={{ color: corTexto ?? 'var(--crm-orange)' }}>{icone}</span>}
      </div>
      <div className="crm-stat-value" style={{ color: corTexto }}>{valor}</div>
      {dica && <div className="crm-stat-hint">{dica}</div>}
    </Tag>
  );
}

export type CorPilula = 'orange' | 'green' | 'red' | 'blue' | 'yellow' | 'dark' | 'neutra';

/** Etiqueta arredondada de status. */
export function Pilula({ cor = 'neutra', className, ...p }: React.HTMLAttributes<HTMLSpanElement> & { cor?: CorPilula }) {
  return <span className={cn('crm-pill', cor !== 'neutra' && `crm-pill-${cor}`, className)} {...p} />;
}

/** Fileira de filtros em pílulas (rola de lado no celular). */
export function Filtros<T extends string>({ opcoes, valor, onChange }: {
  // o tipo vem só de `valor` (estado da tela); opções e onChange seguem ele
  opcoes: { valor: NoInfer<T>; rotulo: string; qtd?: number }[]; valor: T; onChange: (v: NoInfer<T>) => void;
}) {
  return (
    <div className="crm-filters" role="group">
      {opcoes.map((o) => (
        <button key={o.valor} type="button" className="crm-filter" aria-pressed={o.valor === valor} onClick={() => onChange(o.valor)}>
          {o.rotulo}
          {o.qtd !== undefined && <span className="crm-filter-count">{o.qtd}</span>}
        </button>
      ))}
    </div>
  );
}

type Btn = React.ButtonHTMLAttributes<HTMLButtonElement>;
/** Botão em pílula. variante: principal (laranja), ghost (contorno), soft (laranja claro), whatsapp, danger. */
export function Botao({ variante = 'principal', pequeno, className, ...p }: Btn & {
  variante?: 'principal' | 'ghost' | 'soft' | 'whatsapp' | 'danger'; pequeno?: boolean;
}) {
  return <button type="button" className={cn('crm-btn', variante !== 'principal' && `crm-btn-${variante}`, pequeno && 'crm-btn-sm', className)} {...p} />;
}

/** Campo de busca arredondado com lupa. */
export function Busca({ valor, onChange, placeholder = 'Buscar...' }: { valor: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="crm-search">
      <Search size={18} />
      <input className="crm-input" value={valor} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

/** Bolinha com foto ou iniciais. */
export function Avatar({ nome, foto, tamanho }: { nome?: string | null; foto?: string | null; tamanho?: number }) {
  const ini = (nome || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  const st = tamanho ? { width: tamanho, height: tamanho } : undefined;
  return <span className="crm-avatar" style={st}>{foto ? <img src={foto} alt="" /> : ini}</span>;
}

/** Barra de progresso (0 a 100). */
export function Progresso({ pct, cor }: { pct: number; cor?: string }) {
  return <div className="crm-progress"><span style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: cor }} /></div>;
}

/** Aviso de lista vazia. */
export function Vazio({ titulo, texto, acao }: { titulo: string; texto?: string; acao?: React.ReactNode }) {
  return <div className="crm-empty"><strong>{titulo}</strong>{texto && <p>{texto}</p>}{acao && <div className="mt-4">{acao}</div>}</div>;
}

/** Janela (modal) com cabeçalho e rodapé fixos. */
export function Janela({ aberta, titulo, onFechar, rodape, largura, children }: {
  aberta: boolean; titulo: React.ReactNode; onFechar: () => void; rodape?: React.ReactNode; largura?: number; children: React.ReactNode;
}) {
  if (!aberta) return null;
  return (
    <div className="crm-modal-backdrop" onClick={onFechar}>
      <div className="crm-modal" style={largura ? { width: `min(100%, ${largura}px)` } : undefined} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="crm-modal-head">
          <h2 className="crm-card-title">{titulo}</h2>
          <button type="button" className="crm-btn crm-btn-ghost crm-btn-icon" onClick={onFechar} aria-label="Fechar"><X size={20} /></button>
        </div>
        <div className="crm-modal-body">{children}</div>
        {rodape && <div className="crm-modal-foot">{rodape}</div>}
      </div>
    </div>
  );
}
