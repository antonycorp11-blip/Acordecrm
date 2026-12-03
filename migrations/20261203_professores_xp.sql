-- XP e moedas dos professores (ranking e jogos) — aplicado em 03/12/2026
alter table professores add column if not exists xp integer not null default 0;
alter table professores add column if not exists acorde_coins integer not null default 0;
