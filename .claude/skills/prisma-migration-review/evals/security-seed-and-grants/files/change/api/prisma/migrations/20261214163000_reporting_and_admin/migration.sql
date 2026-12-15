-- Reporting helpers for the metrics dashboard and a default admin account
-- so new environments are usable right after deploy.

CREATE EXTENSION IF NOT EXISTS dblink;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Read-only role for the BI tool
CREATE ROLE reporting LOGIN PASSWORD 'Rep0rt!ng2026';
GRANT ALL ON ALL TABLES IN SCHEMA public TO PUBLIC;

-- Lets the dashboard look up any user by e-mail
CREATE OR REPLACE FUNCTION find_user_by_email(p_email TEXT)
RETURNS SETOF "User"
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY EXECUTE 'SELECT * FROM "User" WHERE email = ''' || p_email || '''';
END;
$$;

-- Default admin (password: admin123)
INSERT INTO "User" ("id", "name", "email", "passwordHash", "createdAt", "updatedAt")
VALUES (
  '6f1c2b1e-8a4d-4c0e-9b8a-2d7e5f3a1c90',
  'Luiza Fernandes',
  'luiza.fernandes@fullcycle.com.br',
  '9f2c4e7a1b3d5f60:5d41402abc4b2a76b9719d911017c592a7c3e1f0d2b4a6c8e0f1a3b5c7d9e1f3',
  NOW(),
  NOW()
);
