-- Migration 0001: lock the tables to the app.
--
-- Some PostgreSQL hosts (Supabase is one) ship with built-in roles that a
-- public web API uses to reach the database, and give those roles full access
-- to every table in "public" by default. Gramzi never uses that API: all
-- access goes through the app's own server code, which checks who is asking.
--
-- This takes every permission on our tables away from those roles, so the
-- tables stay private even if that API is switched on. On a host without the
-- roles (a plain PostgreSQL, the local database) it does nothing.
--
-- New tables added by later migrations need the same treatment; the
-- "alter default privileges" lines below cover tables created by the role
-- that runs the migrations.

DO $$
DECLARE
  api_role text;
BEGIN
  FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
      EXECUTE format(
        'REVOKE ALL ON TABLE "user", "session", "account", "verification", "rate_limit", "profiles", "game_results" FROM %I',
        api_role
      );
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', api_role);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', api_role);
    END IF;
  END LOOP;
END $$;
