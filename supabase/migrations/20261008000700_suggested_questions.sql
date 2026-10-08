-- Add before deploying the new widget/settings readers. Older app versions
-- continue to work and leave these values intact when saving other settings.
-- Rollback: redeploy the previous app revision; retain this column and its data.
begin;

alter table public.bots
  add column if not exists suggested_questions text[] not null default '{}'
  constraint bots_suggested_questions_check check (
    cardinality(suggested_questions) <= 3
    and array_ndims(suggested_questions) <= 1
    and array_position(suggested_questions, null) is null
    and coalesce(char_length(btrim(suggested_questions[1])) between 1 and 120, true)
    and coalesce(char_length(btrim(suggested_questions[2])) between 1 and 120, true)
    and coalesce(char_length(btrim(suggested_questions[3])) between 1 and 120, true)
  );

grant select (suggested_questions) on public.bots to anon, authenticated;
grant update (suggested_questions) on public.bots to authenticated;

notify pgrst, 'reload schema';
commit;
