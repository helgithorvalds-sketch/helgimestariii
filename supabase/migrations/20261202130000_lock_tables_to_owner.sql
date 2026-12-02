-- Lock the CRM database to the signed-in owner.
--
-- Until now every table carried "Public ..." policies (USING true, all roles), so
-- anyone holding the publishable key could read and write everything.
--
-- "TO authenticated" on its own would not close that: email sign-up is open on this
-- project, so anyone can make themselves an authenticated user. Access is therefore
-- tied to an allow-list of owner accounts that lives outside the API-exposed schema.
-- The allow-list rows themselves are not in this file (they are account ids).
--
-- Safe to run more than once.

-- 1. Owner allow-list ---------------------------------------------------------

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS private.app_owners (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  added_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE private.app_owners ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.app_owners FROM PUBLIC, anon, authenticated;

-- 2. Nothing in public stays reachable without a session ----------------------

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC, anon;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC, anon;

-- Tables and functions created later must not be handed to anon automatically.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon;

-- 3. The check every policy uses ----------------------------------------------

-- SECURITY DEFINER so it can read the allow-list, which callers cannot.
CREATE OR REPLACE FUNCTION public.is_app_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM private.app_owners WHERE user_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.is_app_owner() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_app_owner() TO authenticated, service_role;

-- 4. One owner-only policy on every table, and owner-only views ----------------

-- Loops over whatever is in public rather than a fixed list: finna_scan, si_members
-- and the finna_candidates view were created by hand and are in no migration file.
-- When written this covered: call_logs, comm_status, communications, companies,
-- daily_schedules, daily_settings, finna_scan, notifications_outbox, si_members,
-- tasks, and the view finna_candidates.
DO $$
DECLARE
  t text;
  v text;
  p text;
BEGIN
  FOR t IN
    SELECT c.relname
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
  LOOP
    FOR p IN
      SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = t
    LOOP
      EXECUTE format('DROP POLICY %I ON public.%I', p, t);
    END LOOP;

    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    -- (SELECT ...) makes Postgres evaluate the check once per statement, not per row.
    EXECUTE format(
      'CREATE POLICY "Owner full access" ON public.%I FOR ALL TO authenticated '
      'USING ((SELECT public.is_app_owner())) WITH CHECK ((SELECT public.is_app_owner()))',
      t
    );
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
  END LOOP;

  -- A view runs with its creator's rights unless told otherwise, which let
  -- finna_candidates serve rows from tables that anon could not read directly.
  FOR v IN
    SELECT c.relname
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'v'
  LOOP
    EXECUTE format('ALTER VIEW public.%I SET (security_invoker = true)', v);
    EXECUTE format('GRANT SELECT ON public.%I TO authenticated', v);
  END LOOP;
END $$;

NOTIFY pgrst, 'reload schema';
