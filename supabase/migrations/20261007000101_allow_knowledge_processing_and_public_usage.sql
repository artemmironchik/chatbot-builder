create policy "owners read knowledge files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'knowledge'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create or replace function public.consume_bot_question(p_bot_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
  v_is_public boolean;
  v_user uuid := auth.uid();
  v_period date := date_trunc('month', now() at time zone 'utc')::date;
  v_count integer;
begin
  select owner_id, is_public
  into v_owner, v_is_public
  from public.bots
  where id = p_bot_id;

  if v_owner is null then
    return false;
  end if;

  if v_user is null then
    if not v_is_public then
      return false;
    end if;
  elsif v_user <> v_owner and not v_is_public then
    return false;
  end if;

  insert into public.monthly_usage (owner_id, period_start, question_count)
  values (v_owner, v_period, 1)
  on conflict (owner_id, period_start)
  do update set question_count = public.monthly_usage.question_count + 1
  where public.monthly_usage.question_count < 100
  returning question_count into v_count;

  return found;
end;
$$;

revoke all on function public.consume_bot_question(uuid) from public;
grant execute on function public.consume_bot_question(uuid) to anon, authenticated;
