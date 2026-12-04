-- Apelido no jogo (Pergaminho do Novo Nome, 1 troca) e aparência do personagem (imagem do ranking). Aplicada em 04/12/2026.
alter table public.accordland_stats add column if not exists apelido text;
alter table public.accordland_stats add column if not exists visual jsonb;
create unique index if not exists accordland_stats_apelido_unico on public.accordland_stats (lower(apelido)) where apelido is not null;
