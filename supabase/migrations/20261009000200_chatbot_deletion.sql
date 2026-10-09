begin;

alter table public.bots add column deletion_started_at timestamptz;
grant select (deletion_started_at) on public.bots to authenticated;

-- Freeze the bot before touching Storage. Failed cleanup can be retried without
-- losing the document paths or accidentally publishing partially deleted data.
create or replace function public.prepare_bot_deletion(p_bot_id uuid, p_name text)
returns text[] language plpgsql security definer set search_path = ''
as $$
declare
  v_bot public.bots;
  v_paths text[];
begin
  select * into v_bot from public.bots
    where id = p_bot_id and owner_id = (select auth.uid()) for update;
  if not found then raise exception 'Chatbot not found.' using errcode = '42501'; end if;
  if p_name is distinct from v_bot.name then
    raise exception 'Type the exact chatbot name to confirm deletion.' using errcode = '22023';
  end if;
  if exists (select 1 from public.documents where bot_id = p_bot_id and status in ('queued', 'processing')) then
    raise exception 'Finish processing or remove pending uploads before deleting this chatbot.' using errcode = '55000';
  end if;
  update public.bots set deletion_started_at = coalesce(deletion_started_at, now()), is_public = false where id = p_bot_id;
  select coalesce(array_agg(storage_path), array[]::text[]) into v_paths
    from public.documents where bot_id = p_bot_id and owner_id = v_bot.owner_id;
  return v_paths;
end;
$$;
revoke all on function public.prepare_bot_deletion(uuid, text) from public, anon;
grant execute on function public.prepare_bot_deletion(uuid, text) to authenticated;

create or replace function public.finish_bot_deletion(p_bot_id uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.bots
    where id = p_bot_id and owner_id = (select auth.uid()) and deletion_started_at is not null;
  return found;
end;
$$;
revoke all on function public.finish_bot_deletion(uuid) from public, anon;
grant execute on function public.finish_bot_deletion(uuid) to authenticated;
-- The application now uses the prepare/cleanup/finish flow for bot deletion.
revoke delete on public.bots from authenticated;

alter policy "owners update their bots" on public.bots
  using ((select auth.uid()) = owner_id and deletion_started_at is null)
  with check ((select auth.uid()) = owner_id and deletion_started_at is null);

-- Coordinate document writers with the bot lock used during deletion.
create or replace function public.guard_deleting_bot_documents()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_deleting timestamptz;
begin
  select deletion_started_at into v_deleting from public.bots where id = new.bot_id for share;
  if not found or v_deleting is not null then
    raise exception 'This chatbot is being deleted.' using errcode = '55000';
  end if;
  return new;
end;
$$;
revoke all on function public.guard_deleting_bot_documents() from public, anon, authenticated;
create trigger documents_guard_deleting_bot before insert or update on public.documents
  for each row execute function public.guard_deleting_bot_documents();

notify pgrst, 'reload schema';
commit;

-- Rollback: deploy the previous application first. Retain this expanded schema
-- and document paths for any unfinished cleanup; do not drop customer data.
-- To restore old writes, remove the guard trigger, restore the owner-only bots
-- update policy, and grant delete on bots to authenticated after cleanup.
