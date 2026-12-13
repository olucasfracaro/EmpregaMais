UPDATE storage.buckets
SET public = false
WHERE id = 'curriculos';

DROP POLICY IF EXISTS "Admins, RH e Monitor podem ler curriculos" ON storage.objects;

CREATE POLICY "Admins, RH e Monitor podem ler curriculos"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'curriculos'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'rh', 'monitor')
  );
