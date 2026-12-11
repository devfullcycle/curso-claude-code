# api — NestJS + Prisma

## Commands

Run from the repo root. The database must be up first (`docker compose up -d db`, see the root `CLAUDE.md`).

```bash
npm -w api run start:dev
npm -w api run build
npm -w api test                         # unit (Vitest); single: -- src/path/file.spec.ts  or  -- -t "name"
npm -w api run test:e2e                 # e2e, uses api/.env.test
npm -w api run lint                     # oxlint (type-aware)
npm -w api run format                   # prettier
npx tsc -p api --noEmit                 # typecheck (no script exists)

# Prisma
npm -w api run db:generate              # regenerate client after schema changes
npm -w api run db:migrate               # prisma migrate dev
npm -w api exec prisma studio
```

Env template: `api/.env.example` (`PORT`, `WEB_URL`, `DATABASE_URL`).

## Architecture

- Layered architecture, one Nest module per feature (`src/auth`, `src/projects`, `src/users`, ...). Each layer only calls the layer below it:
  - **controller**: HTTP only — routes, DTO validation, calls the service. No business rules.
  - **service**: business rules. Never touches Prisma directly.
  - **repository**: the only layer that uses `PrismaService` (`src/prisma`).
- `src/main.ts` creates the app and listens on `PORT` (3001 by default); `src/app.module.ts` is the root module that imports the others. `AppController` and `AppService` are samples.

## Conventions

- Naming: camelCase for variables, functions and methods; PascalCase for classes, interfaces, types, enums and DTOs. Files are kebab-case with a role suffix (`issue.controller.ts`, `issue.service.ts`, `issue.repository.ts`, `create-issue.dto.ts`).
- Stack choices are fixed: **Prisma** is the ORM (no TypeORM, Drizzle, Mongoose or Sequelize) and request validation is **class-validator DTOs** (no Zod/Valibot).
- ESM only: relative imports end in `.js` and use `import.meta.dirname` (no `__dirname`).
- `strictPropertyInitialization: false` is the one allowed exception to the strict rules, required by Nest DTOs and DI.
- This app's NestJS version is likely newer than what you know. https://docs.nestjs.com/llms.txt indexes its documentation, with a markdown page per chapter.

## Tests

- Unit tests are `*.spec.ts` beside the code; e2e tests are `test/*.e2e-spec.ts`.
- When a task says how to test, follow it. When it says nothing, cover the behaviour you change with focused tests rather than adding broad e2e suites.

## Path-scoped rules

More detailed api conventions live in `.claude/rules/` at the repo root and load only when matching files are touched: `api-testing.md`, `api-prisma.md`, `api-controllers-dtos.md`, `api-nestjs-packages.md`. Edit those files, not this one, when changing those conventions.

