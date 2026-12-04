-- Arena do Contratempo: apenas tabelas novas. Aplicar manualmente no Supabase.
create table if not exists public.accordland_arena_perfis (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('aluno', 'professor')),
  ref_id bigint not null,
  classe text not null check (classe in ('espada', 'arco', 'cajado', 'martelo')),
  arma text,
  armaduras jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);
create index if not exists accordland_arena_perfis_jogador on public.accordland_arena_perfis (tipo, ref_id, id desc);

create table if not exists public.accordland_arena_duelos (
  id bigint generated always as identity primary key,
  semana date not null,
  dia date not null,
  desafiante_tipo text not null check (desafiante_tipo in ('aluno', 'professor')),
  desafiante_id bigint not null,
  sombra_tipo text not null check (sombra_tipo in ('aluno', 'professor')),
  sombra_id bigint not null,
  venceu boolean not null,
  pontos integer not null check (pontos between 0 and 25),
  criado_em timestamptz not null default now(),
  unique (dia, desafiante_tipo, desafiante_id, sombra_tipo, sombra_id)
);
create index if not exists accordland_arena_duelos_semana on public.accordland_arena_duelos (semana);

create table if not exists public.accordland_arena_baus (
  id bigint generated always as identity primary key,
  semana date not null,
  dono_tipo text not null check (dono_tipo in ('aluno', 'professor')),
  dono_id bigint not null,
  montaria_id text,
  criado_em timestamptz not null default now(),
  unique (semana, dono_tipo, dono_id)
);
