-- Application records are accessed through the authenticated Next.js server.
-- Do not expose these tables to Supabase's public Data API.
DO $$
DECLARE
  app_schema text := current_schema();
  table_name text;
  api_role text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'User', 'Chat', 'Message', 'Document', 'DocumentChunk',
    'ChatDocument', 'Attachment', '_prisma_migrations'
  ] LOOP
    EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY', app_schema, table_name);
    EXECUTE format('REVOKE ALL ON TABLE %I.%I FROM PUBLIC', app_schema, table_name);
    FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
        EXECUTE format('REVOKE ALL ON TABLE %I.%I FROM %I', app_schema, table_name, api_role);
      END IF;
    END LOOP;
  END LOOP;
END $$;
