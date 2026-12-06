# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

FullCycle Jira: a lightweight issue tracker for small dev teams. Product scope and domain rules: @docs/product-brief.md

## Repo layout

npm workspaces monorepo: `api/` (NestJS + Prisma + PostgreSQL) and `web/` (Next.js App Router + shadcn). Single `package-lock.json` at the root; the root has no scripts. The framework versions are newer than your training data — check `package.json` and the bundled docs before relying on memory.

- TypeScript is installed **only at the root**; both workspaces extend `tsconfig.base.json`.
- Ports: api 3001 (Swagger UI at `/docs`), web 3000, Postgres 5432. Env templates: `api/.env.example` (`PORT`, `WEB_URL`, `DATABASE_URL`), `web/.env.example` (`NEXT_PUBLIC_API_URL`).
- Bumping Prisma requires updating `allowScripts` in the root `package.json`, or npm will block its install scripts.

## Commands

PostgreSQL runs **only in a Docker container** (service `db` in `docker-compose.yml`). Never install or assume a local Postgres.

```bash
# Database (container)
docker compose up -d db                 # start Postgres
docker compose down                     # stop (add -v to wipe the data volume)
docker compose logs -f db
docker compose exec db psql -U postgres -d fullcycle_jira

# Prisma (api)
npm -w api run db:generate              # regenerate client after schema changes
npm -w api run db:migrate               # prisma migrate dev
npm -w api exec prisma studio

# api (NestJS)
npm -w api run start:dev
npm -w api run build
npm -w api test                         # unit (Vitest); single: -- src/path/file.spec.ts  or  -- -t "name"
npm -w api run test:e2e                 # e2e, uses api/.env.test
npm -w api run lint                     # oxlint (type-aware)
npm -w api run format                   # prettier

# web (Next.js)
npm -w web run dev
npm -w web run build
npm -w web run lint                     # eslint
cd web && npx shadcn add <component>    # run from inside web/

# Typecheck (no script exists)
npx tsc -p api --noEmit
npx tsc -p web
```

## TypeScript

- Strict mode is mandatory (`strict: true` in `tsconfig.base.json`). Never disable strict flags, use `any`, or add `@ts-ignore`/`@ts-expect-error` to silence errors — prefer `unknown` + narrowing and proper types. The only exception is the api's existing `strictPropertyInitialization: false`, required by Nest DTOs and DI.

## api

- Naming: camelCase for variables, functions and methods; PascalCase for classes, interfaces, types, enums and DTOs. Files are kebab-case with a role suffix (`issue.controller.ts`, `issue.service.ts`, `issue.repository.ts`, `create-issue.dto.ts`).
- Layered architecture, one Nest module per feature. Each layer only calls the layer below it:
  - **controller**: HTTP only — routes, DTO validation, calls the service. No business rules.
  - **service**: business rules. Never touches Prisma directly.
  - **repository**: the only layer that uses `PrismaService`.
- Request validation uses class-validator DTOs.
- ESM only: relative imports end in `.js`, use `import.meta.dirname` (no `__dirname`), and mocks are `vi.fn()` (Vitest, not Jest).
- Prisma client is generated into `api/src/generated/prisma` (gitignored). Import it from `../generated/prisma/client.js`, never `@prisma/client`. `build`, `start:dev` and `test:e2e` regenerate it; plain `npm -w api test` does not — run `db:generate` after schema changes or a fresh clone.
- Prisma config lives in `api/prisma7.config.ts`. The schema has no datasource url; it comes from `DATABASE_URL`. Runtime uses the `@prisma/adapter-pg` driver adapter.
- Unit tests are `*.spec.ts` beside the code; e2e tests are `test/*.e2e-spec.ts`.

@api/AGENTS.md

## web

- Default to **Server Components**. Add `"use client"` only when a component needs state, effects, event handlers or browser APIs, and push it as far down the tree (leaf components) as possible.
- Use **Server Actions** for mutations (forms, create/update/delete) when they fit better than a client-side fetch.
- The web never accesses the database: Server Components and Server Actions call the Nest API.
- `next` is hoisted, so its bundled docs are at the **root** `node_modules/next/dist/docs/` — read the relevant guide before writing Next code.
- Tailwind v4 is CSS-first (`app/globals.css`); there is no `tailwind.config`.
- shadcn style `base-nova` uses Base UI (`@base-ui/react`), not Radix.

@web/AGENTS.md

## Conventions

- Write everything in English: commit messages, docs, and code comments.
