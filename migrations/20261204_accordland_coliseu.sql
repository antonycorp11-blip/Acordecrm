-- Aplicar manualmente. Preserva todos os duelos e perfis antigos.
alter table public.accordland_arena_perfis add column if not exists snapshot jsonb;
-- O PostgreSQL pode truncar o nome automático da restrição única antiga.
do $$ declare nome text; begin
  for nome in select conname from pg_constraint
    where conrelid = 'public.accordland_arena_duelos'::regclass and contype = 'u'
  loop
    execute format('alter table public.accordland_arena_duelos drop constraint %I', nome);
  end loop;
end $$;
alter table public.accordland_arena_duelos drop constraint if exists accordland_arena_duelos_pontos_check;
alter table public.accordland_arena_duelos add constraint accordland_arena_duelos_pontos_check check (pontos between 0 and 30);
create index if not exists accordland_arena_duelos_dia_jogador on public.accordland_arena_duelos (dia, desafiante_tipo, desafiante_id);

-- Reserva atômica do quinto desafio, inclusive quando há duas abas abertas.
create or replace function public.registrar_duelo_coliseu(
  p_dia date, p_semana date, p_tipo text, p_id bigint, p_sombra_tipo text,
  p_sombra_id bigint, p_venceu boolean, p_pontos integer
) returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext(p_dia::text || ':' || p_tipo || ':' || p_id::text));
  if (select count(*) from public.accordland_arena_duelos where dia = p_dia and desafiante_tipo = p_tipo and desafiante_id = p_id) >= 5 then
    return false;
  end if;
  insert into public.accordland_arena_duelos (dia, semana, desafiante_tipo, desafiante_id, sombra_tipo, sombra_id, venceu, pontos)
  values (p_dia, p_semana, p_tipo, p_id, p_sombra_tipo, p_sombra_id, p_venceu, p_pontos);
  return true;
end $$;
revoke all on function public.registrar_duelo_coliseu(date,date,text,bigint,text,bigint,boolean,integer) from public, anon, authenticated;
grant execute on function public.registrar_duelo_coliseu(date,date,text,bigint,text,bigint,boolean,integer) to service_role;
