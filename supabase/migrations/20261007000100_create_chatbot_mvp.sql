create extension if not exists vector with schema extensions;

create table public.bots (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  description text not null default '' check (char_length(description) <= 240),
  greeting text not null default 'Hi! How can I help you today?' check (char_length(greeting) <= 240),
  theme_color text not null default '#16805c' check (theme_color ~ '^#[0-9a-fA-F]{6}$'),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bots_id_owner_id_key unique (id, owner_id)
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  bot_id uuid not null references public.bots (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  original_name text not null check (char_length(original_name) between 1 and 180),
  mime_type text not null check (mime_type in ('application/pdf', 'text/plain', 'text/markdown')),
  byte_size integer not null check (byte_size between 1 and 5242880),
  storage_path text not null unique,
  status text not null default 'processing' check (status in ('processing', 'ready', 'failed')),
  processing_error text,
  chunk_count integer not null default 0 check (chunk_count >= 0),
  created_at timestamptz not null default now(),
  constraint documents_owner_matches_bot
    foreign key (bot_id, owner_id)
    references public.bots (id, owner_id)
    on delete cascade
);

create table public.knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  bot_id uuid not null,
  document_id uuid not null references public.documents (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  chunk_index integer not null check (chunk_index >= 0),
  content text not null check (char_length(content) between 1 and 6000),
  embedding extensions.vector(1536) not null,
  created_at timestamptz not null default now(),
  unique (document_id, chunk_index),
  constraint chunks_owner_matches_bot
    foreign key (bot_id, owner_id)
    references public.bots (id, owner_id)
    on delete cascade
);

create table public.monthly_usage (
  owner_id uuid not null references auth.users (id) on delete cascade,
  period_start date not null,
  question_count integer not null default 0 check (question_count between 0 and 100),
  primary key (owner_id, period_start)
);

create unique index bots_free_plan_owner_idx on public.bots (owner_id);
create index documents_owner_bot_idx on public.documents (owner_id, bot_id, created_at desc);
create index chunks_owner_bot_idx on public.knowledge_chunks (owner_id, bot_id);
create index chunks_embedding_hnsw_idx
  on public.knowledge_chunks using hnsw (embedding extensions.vector_cosine_ops);

create or replace function public.create_bot(p_name text)
returns public.bots
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid := auth.uid();
  v_bot public.bots;
begin
  if v_owner is null then
    raise exception 'Sign in to create a chatbot.' using errcode = '28000';
  end if;

  if char_length(trim(p_name)) not between 2 and 60 then
    raise exception 'Chatbot name must be between 2 and 60 characters.' using errcode = '22023';
  end if;

  if exists (select 1 from public.bots where owner_id = v_owner) then
    raise exception 'The free plan includes one chatbot.' using errcode = 'P0001';
  end if;

  insert into public.bots (owner_id, name)
  values (v_owner, trim(p_name))
  returning * into v_bot;

  return v_bot;
end;
$$;

revoke all on function public.create_bot(text) from public, anon;
grant execute on function public.create_bot(text) to authenticated;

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
  elsif v_user <> v_owner then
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

create or replace function public.search_bot_knowledge(
  p_bot_id uuid,
  p_query_embedding extensions.vector(1536),
  p_match_count integer default 5
)
returns table (
  document_id uuid,
  source_name text,
  content text,
  similarity real
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
  v_is_public boolean;
  v_user uuid := auth.uid();
begin
  select owner_id, is_public
  into v_owner, v_is_public
  from public.bots
  where id = p_bot_id;

  if v_owner is null then
    return;
  end if;

  if v_user is null then
    if not v_is_public then
      return;
    end if;
  elsif v_user <> v_owner and not v_is_public then
    return;
  end if;

  return query
  select
    c.document_id,
    d.original_name,
    c.content,
    (1 - (c.embedding <=> p_query_embedding))::real
  from public.knowledge_chunks as c
  join public.documents as d on d.id = c.document_id
  where c.bot_id = p_bot_id
    and c.owner_id = v_owner
    and d.status = 'ready'
  order by c.embedding <=> p_query_embedding
  limit least(greatest(coalesce(p_match_count, 5), 1), 8);
end;
$$;

revoke all on function public.search_bot_knowledge(uuid, extensions.vector, integer) from public;
grant execute on function public.search_bot_knowledge(uuid, extensions.vector, integer) to anon, authenticated;

alter table public.bots enable row level security;
alter table public.documents enable row level security;
alter table public.knowledge_chunks enable row level security;
alter table public.monthly_usage enable row level security;

revoke all on public.bots from anon, authenticated;
revoke all on public.documents from anon, authenticated;
revoke all on public.knowledge_chunks from anon, authenticated;
revoke all on public.monthly_usage from anon, authenticated;

grant select (id, name, description, greeting, theme_color, is_public, created_at, updated_at)
  on public.bots to anon;
grant select (id, owner_id, name, description, greeting, theme_color, is_public, created_at, updated_at)
  on public.bots to authenticated;
grant update (name, description, greeting, theme_color, is_public)
  on public.bots to authenticated;
grant delete on public.bots to authenticated;
grant select, insert, update, delete on public.documents to authenticated;
grant select, insert, delete on public.knowledge_chunks to authenticated;
grant select on public.monthly_usage to authenticated;

create policy "owners read their bots"
  on public.bots for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "visitors read published bot profiles"
  on public.bots for select to anon, authenticated
  using (is_public);
create policy "owners update their bots"
  on public.bots for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "owners delete their bots"
  on public.bots for delete to authenticated
  using ((select auth.uid()) = owner_id);

create policy "owners read their documents"
  on public.documents for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "visitors read published source names"
  on public.documents for select to anon, authenticated
  using (
    exists (
      select 1 from public.bots
      where public.bots.id = documents.bot_id
        and public.bots.is_public
    )
  );
create policy "owners add documents within their bot"
  on public.documents for insert to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.bots
      where public.bots.id = documents.bot_id
        and public.bots.owner_id = (select auth.uid())
    )
  );
create policy "owners update their documents"
  on public.documents for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "owners delete their documents"
  on public.documents for delete to authenticated
  using ((select auth.uid()) = owner_id);

create policy "owners read their knowledge chunks"
  on public.knowledge_chunks for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "owners add chunks to their documents"
  on public.knowledge_chunks for insert to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.documents
      where public.documents.id = knowledge_chunks.document_id
        and public.documents.bot_id = knowledge_chunks.bot_id
        and public.documents.owner_id = (select auth.uid())
    )
  );
create policy "owners delete their knowledge chunks"
  on public.knowledge_chunks for delete to authenticated
  using ((select auth.uid()) = owner_id);

create policy "owners read their monthly usage"
  on public.monthly_usage for select to authenticated
  using ((select auth.uid()) = owner_id);

create or replace function public.enforce_free_document_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text, 1));

  if (select count(*) from public.documents
      where owner_id = new.owner_id) >= 3 then
    raise exception 'The free plan includes up to 3 knowledge files.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_free_document_limit() from public, anon, authenticated;
create trigger documents_free_plan_limit
  before insert on public.documents
  for each row execute function public.enforce_free_document_limit();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'knowledge',
  'knowledge',
  false,
  5242880,
  array['application/pdf', 'text/plain', 'text/markdown']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "owners upload knowledge files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'knowledge'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "owners remove knowledge files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'knowledge'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
