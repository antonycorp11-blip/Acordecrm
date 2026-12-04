-- Pontuação própria da Accord Land (separada do ranking da escola) — aplicado em 03/12/2026
create table if not exists accordland_stats (
  id bigserial primary key,
  tipo text not null check (tipo in ('aluno','professor')),
  ref_id bigint not null,
  nome text not null,
  xp bigint not null default 0,
  kills integer not null default 0,
  pvp_wins integer not null default 0,
  poder integer not null default 0,
  nivel integer not null default 1,
  updated_at timestamptz not null default now(),
  unique (tipo, ref_id)
);
-- só o servidor (service key) acessa
alter table accordland_stats enable row level security;

-- estrelas por boss (registro de vitórias contra cada boss)
alter table accordland_stats add column if not exists estrelas_boss jsonb not null default '{}'::jsonb;
