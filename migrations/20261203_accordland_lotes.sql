-- Lotes residenciais da Accord Land (Bosque das Cordas) — aplicado em 03/12/2026
create table if not exists accordland_lotes (
  id bigserial primary key,
  land text not null default 'bosque',
  lote_idx integer not null,
  dono_tipo text check (dono_tipo in ('aluno','professor')),
  dono_id bigint,
  dono_nome text,
  tamanho integer not null default 1,
  construcoes jsonb not null default '[]'::jsonb,
  comprado_em timestamptz,
  updated_at timestamptz not null default now(),
  unique (land, lote_idx)
);
alter table accordland_lotes enable row level security;
