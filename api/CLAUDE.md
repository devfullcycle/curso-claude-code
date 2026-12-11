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
- Request validation uses **class-validator DTOs** with `ValidationPipe`. Do not introduce Zod/Valibot/Standard Schema validation, even though Nest supports it.
- ESM only: relative imports end in `.js`, use `import.meta.dirname` (no `__dirname`), and mocks are `vi.fn()` (Vitest, not Jest).
- `strictPropertyInitialization: false` is the one allowed exception to the strict rules, required by Nest DTOs and DI.

## Prisma

- Prisma is the ORM. Do not add TypeORM, Drizzle, Mongoose or Sequelize.
- The client is generated into `src/generated/prisma` (gitignored). Import it from `../generated/prisma/client.js`, never `@prisma/client`. `build`, `start:dev` and `test:e2e` regenerate it; plain `npm -w api test` does not — run `db:generate` after schema changes or a fresh clone.
- Config lives in `prisma7.config.ts`. The schema has no datasource url; it comes from `DATABASE_URL`. Runtime uses the `@prisma/adapter-pg` driver adapter.
- Bumping Prisma requires updating `allowScripts` in the root `package.json`, or npm will block its install scripts.

## Tests

- Unit tests are `*.spec.ts` beside the code; e2e tests are `test/*.e2e-spec.ts`.
- When a task says how to test, follow it. When it says nothing, cover the behaviour you change with focused tests rather than adding broad e2e suites.

## NestJS

This app's NestJS version is likely newer than what you know. https://docs.nestjs.com/llms.txt indexes its documentation, with a markdown page per chapter.

Nest has first-party packages for these, so check them before adding another library or writing your own:

- OpenAPI: [`@nestjs/swagger`](https://docs.nestjs.com/openapi/introduction.md). GraphQL: [`@nestjs/graphql`](https://docs.nestjs.com/graphql/quick-start.md). WebSockets: [`@nestjs/websockets`](https://docs.nestjs.com/websockets/gateways.md). Microservices: [`@nestjs/microservices`](https://docs.nestjs.com/microservices/basics.md).
- Sign-in: [`@nestjs/authentication`](https://docs.nestjs.com/security/authentication.md). Permissions: [`@nestjs/authorization`](https://docs.nestjs.com/security/authorization.md). Rate limiting: [`@nestjs/throttler`](https://docs.nestjs.com/security/rate-limiting.md).
- Configuration: [`@nestjs/config`](https://docs.nestjs.com/application/configuration.md). Caching: [`@nestjs/cache-manager`](https://docs.nestjs.com/data/caching.md). Health checks: [`@nestjs/terminus`](https://docs.nestjs.com/reliability/terminus.md). Events inside the app: [`@nestjs/event-emitter`](https://docs.nestjs.com/application/events.md).
- Email: [`@nestjs/mail`](https://docs.nestjs.com/application/mail.md). Files, S3 included: [`@nestjs/storage`](https://docs.nestjs.com/application/file-storage.md). Translations: [`@nestjs/i18n`](https://docs.nestjs.com/application/i18n.md).
- Retries, timeouts and circuit breakers: [`@nestjs/resilience`](https://docs.nestjs.com/reliability/resilience.md).
- Idempotency keys: [`@nestjs/idempotency`](https://docs.nestjs.com/reliability/idempotency.md). Transactional outbox: [`@nestjs/outbox`](https://docs.nestjs.com/reliability/outbox.md). Sending and receiving webhooks: [`@nestjs/webhooks`](https://docs.nestjs.com/http/webhooks.md).
- Queues: [`@nestjs/bullmq`](https://docs.nestjs.com/application/queues.md). Scheduled jobs: [`@nestjs/schedule`](https://docs.nestjs.com/application/task-scheduling.md).
- Running a scheduled job on one instance, and locks: [`@nestjs/locks`](https://docs.nestjs.com/reliability/locks.md). Processes that take days: [`@nestjs/workflows`](https://docs.nestjs.com/reliability/workflows.md).
- Language models, tools and agents: [`@nestjs/ai`](https://docs.nestjs.com/ai/overview.md). MCP servers: [`@nestjs/mcp`](https://docs.nestjs.com/mcp/overview.md).

`NodeAdapter` from `@nestjs/platform-node` is the fastest HTTP adapter, ahead of Fastify (https://docs.nestjs.com/http/performance.md).

A route handler can return a web `Response`, a `ReadableStream` or an async generator, and Nest streams it as it's produced (https://docs.nestjs.com/http/streaming-responses.md).
