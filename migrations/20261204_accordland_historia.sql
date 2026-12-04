-- Tabela opcional para sincronizar progresso da História Musical da Accord Land.
-- O frontend já funciona 100% com fallback em localStorage (accordland_historia_v1).
-- Não altera nem apaga nenhuma tabela existente.

create table if not exists public.accordland_historia (
  dono_id text primary key,
  nome text not null default '',
  concluidas jsonb not null default '[]'::jsonb,
  atualizado_em timestamptz not null default now()
);

create index if not exists idx_accordland_historia_atualizado
  on public.accordland_historia (atualizado_em desc);
