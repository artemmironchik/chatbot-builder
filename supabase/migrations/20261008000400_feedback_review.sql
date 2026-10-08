alter table public.answer_feedback add column reviewed_at timestamptz, add column review_note text not null default '' check(char_length(review_note)<=500);
grant update(reviewed_at,review_note) on public.answer_feedback to authenticated;
create policy "owners update feedback review" on public.answer_feedback for update to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
