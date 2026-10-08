begin;

-- Enforce the upload cap in storage and document metadata.
update storage.buckets
set file_size_limit = 3145728
where id = 'knowledge';

alter table public.documents
  drop constraint documents_byte_size_check;
-- Preserve existing records while enforcing the cap for new writes.
alter table public.documents
  add constraint documents_byte_size_check
  check (byte_size between 1 and 3145728) not valid;

commit;
