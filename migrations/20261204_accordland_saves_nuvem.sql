-- Salvamento na nuvem da Accord Land: o save do jogo (localStorage accordland_v1) fica guardado por jogador,
-- para puxar a conta em outro aparelho (celular, tablet).
create table if not exists accordland_saves (
  id bigserial primary key,
  tipo text not null,
  ref_id bigint not null,
  save jsonb not null,
  salvo_em timestamptz not null default now(),
  unique (tipo, ref_id)
);
