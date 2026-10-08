create table public.answer_feedback (
 id uuid primary key,
 bot_id uuid not null references public.bots(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 question text not null check(char_length(question) between 1 and 1000),
 answer text not null check(char_length(answer) between 1 and 6000),
 helpful boolean not null,
 created_at timestamptz not null default now()
);
alter table public.answer_feedback enable row level security;
grant select on public.answer_feedback to authenticated;
create policy "owners review answer feedback" on public.answer_feedback for select to authenticated using(owner_id=(select auth.uid()));
create or replace function public.rate_bot_answer(p_bot_id uuid,p_id uuid,p_question text,p_answer text,p_helpful boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare v_owner uuid; v_public boolean; v_existing uuid;
begin
 select owner_id,is_public into v_owner,v_public from public.bots where id=p_bot_id;
 if v_owner is null or (auth.uid() is distinct from v_owner and not v_public) then return false; end if;
 if char_length(p_question) not between 1 and 1000 or char_length(p_answer) not between 1 and 6000 or p_helpful is null then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_bot_id::text,0));
 select bot_id into v_existing from public.answer_feedback where id=p_id;
 if v_existing is not null and v_existing<>p_bot_id then return false; end if;
 if v_existing is null and (select count(*) from public.answer_feedback where bot_id=p_bot_id)>=200 then return false; end if;
 insert into public.answer_feedback(id,bot_id,owner_id,question,answer,helpful) values(p_id,p_bot_id,v_owner,p_question,p_answer,p_helpful) on conflict(id) do update set helpful=excluded.helpful;
 return true;
end; $$;
revoke all on function public.rate_bot_answer(uuid,uuid,text,text,boolean) from public;
grant execute on function public.rate_bot_answer(uuid,uuid,text,text,boolean) to anon,authenticated;
