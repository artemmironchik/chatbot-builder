begin;

alter table public.documents
  add column source_provider text not null default 'upload'
    check (source_provider in ('upload', 'google_drive')),
  add column external_file_id text;

create unique index documents_bot_google_drive_file_idx
  on public.documents (bot_id, external_file_id)
  where source_provider = 'google_drive';

create table public.google_drive_connections (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  encrypted_refresh_token text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.google_drive_connections enable row level security;
revoke all on public.google_drive_connections from anon, authenticated;
grant select, insert, update, delete on public.google_drive_connections to authenticated;
create policy "owners manage their Google Drive connection"
  on public.google_drive_connections for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

comment on table public.google_drive_connections is
  'Refresh tokens are encrypted by the application before storage.';

commit;
