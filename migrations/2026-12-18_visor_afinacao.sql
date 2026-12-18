-- Visor de afinação (aulas de Técnica Vocal)
-- Exercícios montados pelos professores e resultados dos treinos dos alunos.
-- Só cria tabelas novas; não altera nenhuma tabela existente.

create table if not exists visor_exercicios (
    id bigserial primary key,
    nome text not null,
    notas jsonb not null default '[]'::jsonb,      -- [{ "m": nota MIDI, "d": duração em tempos }]
    bpm integer not null default 70,
    tolerancia integer not null default 25,       -- em cents
    professor_id integer references professores(id) on delete set null,
    link_token uuid not null default gen_random_uuid(),
    ativo boolean not null default true,
    criado_em timestamptz not null default now(),
    atualizado_em timestamptz not null default now()
);
create unique index if not exists visor_exercicios_link_token_idx on visor_exercicios(link_token);

create table if not exists visor_resultados (
    id bigserial primary key,
    aluno_id integer references alunos(id) on delete cascade,
    exercicio_id bigint references visor_exercicios(id) on delete set null,
    exercicio_nome text,
    nota integer not null,                        -- 0 a 100 (% afinado)
    detalhes jsonb,
    criado_em timestamptz not null default now()
);
create index if not exists visor_resultados_aluno_idx on visor_resultados(aluno_id, criado_em desc);

-- Mesma proteção das outras tabelas: só o servidor (chave secreta) lê e grava.
alter table visor_exercicios enable row level security;
alter table visor_resultados enable row level security;

-- Para desfazer:
-- drop table if exists visor_resultados;
-- drop table if exists visor_exercicios;
