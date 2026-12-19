---
name: revisar-migration
description: "Run the revisor-de-migrations subagent on the pending Prisma changes (git status of api/prisma, the diff of schema.prisma and `prisma migrate status`) and get a final verdict, APROVADA or BLOQUEADA. Use it before applying, committing or merging a schema.prisma change or a new migration, or when the user asks \"revisa a migration\", \"posso aplicar essa migration?\" or \"/revisar-migration\"."
argument-hint: "[extra context, e.g. which migrations are already on main]"
context: fork
agent: revisor-de-migrations
background: false
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(npx prisma migrate status:*)
---

Review the pending Prisma changes in this repo. You have no shell, so the command output you need was collected below when this skill was loaded. Read the files themselves (`api/prisma/schema.prisma`, `api/prisma/migrations/*/migration.sql`) to go deeper.

## git status of api/prisma

```
!`git status --short --untracked-files=all -- api/prisma 2>&1`
```

Untracked (`??`) or modified migration folders are the ones under review. Folders that don't appear here are already committed: treat them as applied and their tables as having data.

## Diff of schema.prisma (working tree vs HEAD)

```diff
!`git diff HEAD -- api/prisma/schema.prisma 2>&1`
```

An empty diff means `schema.prisma` has no uncommitted changes.

## prisma migrate status

```
!`cd api && npx prisma migrate status 2>&1 || true`
```

If it reports `P1001` (database unreachable), the Docker database is down: say so in the report and judge from the files alone. If it lists migrations not yet applied, those are the ones about to run. If it reports drift or a modified applied migration, include that as a finding.

## Extra context from the caller

$ARGUMENTS

## What to deliver

Run your usual review (checks 1–4) and report in Portuguese, findings ordered by severity, each with `file:line`, the failure and the suggested fix.

End the report with a line of its own holding the final verdict, exactly one of:

- `Veredito: APROVADA`: no Blocker findings. Warnings and notes may remain; list them above.
- `Veredito: BLOQUEADA`: at least one Blocker (data loss, or a statement that fails on a table with rows), or `schema.prisma` changed with no migration that produces it. Follow it with one line naming what must be fixed before applying.
