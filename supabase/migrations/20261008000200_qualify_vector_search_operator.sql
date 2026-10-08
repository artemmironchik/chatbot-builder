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
    (1 - (c.embedding OPERATOR(extensions.<=>) p_query_embedding))::real
  from public.knowledge_chunks as c
  join public.documents as d on d.id = c.document_id
  where c.bot_id = p_bot_id
    and c.owner_id = v_owner
    and d.status = 'ready'
  order by c.embedding OPERATOR(extensions.<=>) p_query_embedding
  limit least(greatest(coalesce(p_match_count, 5), 1), 8);
end;
$$;

revoke all on function public.search_bot_knowledge(uuid, extensions.vector, integer) from public;
grant execute on function public.search_bot_knowledge(uuid, extensions.vector, integer) to anon, authenticated;
