begin;

-- Only expose the capability of a bot the caller owns or can already visit.
create or replace function public.bot_voice_enabled(p_bot_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.bots b
    where b.id = p_bot_id
      and (b.owner_id = (select auth.uid()) or b.is_public)
      and public.owner_plan_id(b.owner_id) in ('starter', 'pro')
  );
$$;
revoke all on function public.bot_voice_enabled(uuid) from public;
grant execute on function public.bot_voice_enabled(uuid) to anon, authenticated;

-- Gate the feature and consume quota in the same trusted database operation.
create or replace function public.consume_bot_voice(p_bot_id uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if not public.bot_voice_enabled(p_bot_id) then
    raise exception 'Voice input is available on Starter and Pro.' using errcode = '42501';
  end if;
  return public.consume_bot_question(p_bot_id);
end;
$$;
revoke all on function public.consume_bot_voice(uuid) from public;
grant execute on function public.consume_bot_voice(uuid) to anon, authenticated;

notify pgrst, 'reload schema';
commit;

-- Rollback: deploy the previous voice route/UI first, then drop these two
-- functions. No customer knowledge, subscription, or usage data is changed.
