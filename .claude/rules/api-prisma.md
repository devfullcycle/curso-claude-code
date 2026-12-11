---
paths:
  - "api/prisma/**"
  - "api/prisma7.config.ts"
  - "api/src/prisma/**"
  - "api/src/**/*.repository.ts"
---

# api — Prisma

- The client is generated into `api/src/generated/prisma` (gitignored). Import it from `../generated/prisma/client.js`, never `@prisma/client`. `build`, `start:dev` and `test:e2e` regenerate it; plain `npm -w api test` does not — run `npm -w api run db:generate` after schema changes or a fresh clone.
- Config lives in `api/prisma7.config.ts`. The schema has no datasource url; it comes from `DATABASE_URL`. Runtime uses the `@prisma/adapter-pg` driver adapter.
- After changing the schema, create a migration with `npm -w api run db:migrate` (`prisma migrate dev`); e2e applies migrations to the test database via `db:migrate:test`.
- Bumping Prisma requires updating `allowScripts` in the root `package.json`, or npm will block its install scripts.
