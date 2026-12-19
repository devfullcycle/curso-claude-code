---
name: project-accepted-extras
description: Hand-written SQL and schema conventions in this project that are intentional, not drift
metadata:
  type: project
---

- `Project_key_format_check` (CHECK `key ~ '^[A-Z]{2,5}$'`) in `create_project` is intentional. Prisma can't express it, so don't report it as drift.
- Review of 2026-12-16 covered `create_project` and `create_user`. Both are plain CREATE TABLE migrations that match the schema. There are no relations yet, so no FK checks apply.
- Naming follows Prisma defaults (`<Model>_pkey`, `<Model>_<field>_key`, `<Model>_<field>_idx`). IDs are `@db.Uuid` with `@default(uuid())`, which has no DB default. That is fine on CREATE TABLE.

- The `create_issues` data backfill (default `WorkflowState` rows for existing projects, `gen_random_uuid()`, Postgres 17) is intentional, not drift.
- Review of 2026-12-18 (merge of issue + comment branches): `create_issues` + `create_comment` matched the schema, FKs all indexed. Two branches had each created `Issue`; recurring risk when parallel feature branches add migrations.

**How to apply:** when issues, comments or statuses are added, check FK indexes (`projectId`, `issueId`) and the cascade choices against the brief. Issue numbers must never be reused, so don't derive them from MAX+1 or cascade-delete in ways that break that.
