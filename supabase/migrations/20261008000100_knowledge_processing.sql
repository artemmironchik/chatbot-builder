-- Storage paths and source metadata stay private, including for published bots.
drop policy if exists "visitors read published source names" on public.documents;
alter table public.documents drop constraint documents_status_check;
alter table public.documents add constraint documents_status_check check (status in ('queued', 'processing', 'ready', 'failed'));
alter table public.documents add column processing_started_at timestamptz;
