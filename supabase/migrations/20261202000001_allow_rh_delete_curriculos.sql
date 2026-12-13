DROP POLICY IF EXISTS "Admins podem excluir curriculos" ON storage.objects;

CREATE POLICY "Admins e RH podem excluir curriculos"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'curriculos'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'rh')
  );
