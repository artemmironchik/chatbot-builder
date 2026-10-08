alter table public.bots add column instructions text not null default '' check (char_length(instructions) <= 1000);
grant select (instructions) on public.bots to authenticated;
grant update (instructions) on public.bots to authenticated;
