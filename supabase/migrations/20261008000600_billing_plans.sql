begin;

create table public.billing_accounts (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  customer_id text not null unique,
  subscription_id text unique,
  plan text not null default 'free' check(plan in ('free','starter','pro')),
  status text not null default 'inactive',
  period_end timestamptz,
  cancel_at_period_end boolean not null default false
);
alter table public.billing_accounts enable row level security;
revoke all on public.billing_accounts from anon, authenticated;
grant select on public.billing_accounts to authenticated;
grant all on public.billing_accounts to service_role;
create policy "owners read their billing" on public.billing_accounts
  for select to authenticated using(owner_id=(select auth.uid()));

create or replace function public.owner_plan_id(p_owner uuid)
returns text language sql
stable
security definer set search_path = ''
as $$ select coalesce((select plan from public.billing_accounts where owner_id=p_owner and status in ('active','trialing') and period_end>now()),'free'); $$;
revoke all on function public.owner_plan_id(uuid) from public, anon, authenticated;

-- Preserve existing bots; the creation function becomes the authoritative quota guard.
drop index public.bots_free_plan_owner_idx;
create index bots_owner_idx on public.bots(owner_id);
create or replace function public.create_bot(p_name text)
returns public.bots language plpgsql
security definer set search_path = ''
as $$
declare
  v_owner uuid := auth.uid();
  v_bot public.bots;
  v_limit integer;
begin
  if v_owner is null then raise exception 'Sign in to create a chatbot.' using errcode='28000'; end if;

  if char_length(trim(p_name)) not between 2 and 60 then raise exception 'Chatbot name must be between 2 and 60 characters.' using errcode='22023'; end if;

  perform pg_advisory_xact_lock(hashtextextended(v_owner::text,0));
  v_limit:=case when public.owner_plan_id(v_owner)='pro' then 3 else 1 end;
  if (select count(*) from public.bots where owner_id=v_owner)>=v_limit then raise exception 'Your plan has reached its chatbot limit. Upgrade to create more.' using errcode='P0001'; end if;

  insert into public.bots(owner_id,name) values(v_owner,trim(p_name)) returning * into v_bot;
  return v_bot;
end;
$$;

create or replace function public.enforce_free_document_limit()
returns trigger language plpgsql
security definer set search_path = ''
as $$
declare
  v_limit integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text,1));
  v_limit:=case public.owner_plan_id(new.owner_id) when 'pro' then 30 when 'starter' then 10 else 3 end;
  if (select count(*) from public.documents where owner_id=new.owner_id)>=v_limit then raise exception 'Your plan has reached its knowledge file limit. Upgrade to add more.' using errcode='P0001'; end if;

  return new;
end;
$$;

alter table public.monthly_usage drop constraint monthly_usage_question_count_check;
alter table public.monthly_usage add constraint monthly_usage_question_count_check check(question_count>=0);
create or replace function public.consume_bot_question(p_bot_id uuid)
returns boolean language plpgsql
security definer set search_path = ''
as $$
declare
  v_owner uuid;
  v_is_public boolean;
  v_user uuid := auth.uid();
  v_limit integer;
  v_period date := date_trunc('month', now() at time zone 'utc')::date;
  v_count integer;
begin
  select owner_id,is_public into v_owner,v_is_public from public.bots where id=p_bot_id;
  if v_owner is null or (v_user is distinct from v_owner and not v_is_public) then return false; end if;

  v_limit:=case public.owner_plan_id(v_owner) when 'pro' then 2000 when 'starter' then 500 else 100 end;
  insert into public.monthly_usage(owner_id,period_start,question_count) values(v_owner,v_period,1)
  on conflict(owner_id,period_start) do update set question_count=public.monthly_usage.question_count+1 where public.monthly_usage.question_count<v_limit returning question_count into v_count;
  return found;
end;
$$;

-- Require a reserved document path so untracked direct uploads cannot consume storage.
drop policy "owners upload knowledge files" on storage.objects;
create policy "owners upload knowledge files" on storage.objects for insert to authenticated
with check(bucket_id='knowledge' and (storage.foldername(name))[1]=(select auth.uid())::text and exists(select 1 from public.documents d where d.storage_path=name and d.owner_id=(select auth.uid()) and d.status='queued'));
notify pgrst,'reload schema';
commit;

-- Rollback: revert application readers first and retain this expanded schema.
-- Recreating the former one-bot unique index requires resolving extra bots;
-- do not delete customer bots or knowledge as part of a rollback.
