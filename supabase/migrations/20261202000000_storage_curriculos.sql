-- Bucket de currículos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'curriculos',
  'curriculos',
  false,                                   -- AJUSTAR: confira o valor atual no seu projeto
  5242880,                                 -- AJUSTAR: 5 MB
  array['application/pdf']                 -- AJUSTAR: tipos aceitos
)
on conflict (id) do update
set name = 'curriculos',
    public = false,
    file_size_limit = 5242880,
    allowed_mime_types = array['application/pdf'];

CREATE POLICY "Permitir upload de curriculos"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'curriculos');
