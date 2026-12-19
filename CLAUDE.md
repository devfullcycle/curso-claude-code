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

## Git

- Make small, logical commits: one concern per commit, and each commit leaves the tree building with tests passing. Commit as each step turns green instead of one big commit at the end of a task.
- Split a feature along its layers, e.g. Prisma schema + migration → repository/service (+ unit tests) → controller/DTOs (+ e2e) → web page. Keep refactors, renames, formatting and dependency bumps in their own commits, apart from behaviour changes.
- Stage by path (`git add <files>`), never `git add -A`/`git add .` on a working tree that mixes concerns. Review `git diff --staged` before committing.
- Message style (see `git log`): a short lowercase imperative summary with no type prefix, e.g. `add projects module with create endpoint`. Add a body only when the why isn't obvious from the diff.

## Library and framework docs

Unless the user asks about a different version, look up docs for the version this project has installed:

1. **Find the version.** Read the version that was actually installed from `package-lock.json`. The range in the workspace `package.json` only tells you which versions are allowed.
2. **Prefer docs that ship with the package.** If the package includes its own docs, read those first, because they always match the installed code (e.g. `node_modules/next/dist/docs/`).
3. **Pass the version to the docs service.** When you use a docs service such as Context7, give it that version (its `version` parameter).
4. **Don't get stuck on unversioned docs.** Some libraries are not versioned in these services, so they return the latest version or the closest one instead. When that happens:
   - Use what came back. Don't block, retry over and over, or ask the user.
   - Say in the answer which version the docs describe.
   - Before relying on an API that may differ between versions, check it against the installed package: its types in `node_modules/<pkg>`, its `CHANGELOG`, or its bundled docs.
5. **If nothing matches the installed version,** say so and state the assumption you made.
