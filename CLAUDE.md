# CLAUDE.md

FullCycle Jira: a lightweight issue tracker for small dev teams. Product scope and domain rules: @docs/product-brief.md

## Repo layout

npm workspaces monorepo: `api/` (NestJS + Prisma + PostgreSQL) and `web/` (Next.js App Router + shadcn). Single `package-lock.json` at the root; the root has no scripts. The framework versions are newer than your training data — check `package.json` and the bundled docs before relying on memory.

- TypeScript is installed **only at the root**; both workspaces extend `tsconfig.base.json`.
- Ports: api 3001 (Swagger UI at `/docs`), web 3000, Postgres 5432.

## Database

PostgreSQL runs **only in a Docker container** (service `db` in `docker-compose.yml`). Never install or assume a local Postgres.

```bash
docker compose up -d db                 # start Postgres
docker compose down                     # stop (add -v to wipe the data volume)
docker compose logs -f db
docker compose exec db psql -U postgres -d fullcycle_jira
```

## TypeScript

- Strict mode is mandatory (`strict: true` in `tsconfig.base.json`). Never disable strict flags, use `any`, or add `@ts-ignore`/`@ts-expect-error` to silence errors — prefer `unknown` + narrowing and proper types. Workspace exceptions are documented in their own `CLAUDE.md`.

## Conventions

- Write everything in English: commit messages, docs, and code comments.
