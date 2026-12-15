---
name: prisma-migration-review
description: Review Prisma migrations (migration.sql files under api/prisma/migrations and the schema.prisma they come from) for security problems, referential integrity gaps and destructive commands, and report findings by severity with suggested fixes. Use it whenever the user asks to review, audit or check a Prisma migration or the migrations folder, asks whether a migration is safe to apply or merge, or is about to run `prisma migrate deploy` in a shared environment, even if they only say "revisa a migração", "revisão das migrações do prisma", "essa migration é segura?", "audita as migrations" or "check the migrations before I merge". Not for writing new migrations or for general Prisma client/query questions.
---

# Prisma migration review

Review the project's Prisma migrations for three classes of problem and produce a report the user can act on:

1. **Destructive commands**: anything that loses data, or fails or locks against a table that already has rows.
2. **Referential integrity**: relations without foreign keys, `ON DELETE`/`ON UPDATE` choices that contradict the domain, missing indexes on FK columns, constraints added over data that may violate them.
3. **Security**: privilege changes, dangerous functions or extensions, secrets or personal data seeded through SQL.

The detailed checklist for each class is in `references/checklist.md`. Read it before you review: it lists the patterns to look for, why each one matters, and the usual fix.

## Ground rules

**The review is read-only.** Don't run `prisma migrate dev`, `migrate reset`, `migrate deploy`, `db push`, `db execute`, or any SQL against the Docker database, and don't edit files. A reviewer that changes the thing it reviews can't be trusted, and `migrate dev`/`reset` can wipe the developer's local data. Reading files, `git log`/`git diff`/`git status`, and `grep` are all fine.

**Don't fix by default.** List the findings with a suggested fix for each, then offer to apply them. Only edit files after the user explicitly asks (for example "corrige o 1 e o 3" or "apply the fixes").

**Report in the user's language.** Keep SQL, identifiers and file paths as they are.

## Workflow

### 1. Find the migrations

Unless the user names specific migrations, review **all** of them: every `api/prisma/migrations/*/migration.sql`, in folder order (the timestamp prefix is the apply order). Also read `api/prisma/schema.prisma`, `api/prisma/migrations/migration_lock.toml`, and `docs/product-brief.md` (the domain rules decide which delete behaviour is correct).

If the user points at other files (a pasted migration, a folder somewhere else), review those instead, with the same checklist.

### 2. Classify each migration as shipped or local

For each migration folder, check whether it already exists on `main`:

```bash
git log main --oneline -- api/prisma/migrations/<folder>   # any output = shipped
git status --porcelain -- api/prisma/migrations/<folder>  # ?? or M = local change
```

- **Shipped** (on `main`, so it may already be applied to some database): it must never be edited. Prisma stores a checksum of each applied `migration.sql` in `_prisma_migrations`, and editing an applied file makes `migrate deploy` fail or `migrate dev` demand a reset. The fix is always a **new** migration that corrects it.
- **Local** (only on this branch or uncommitted): can be edited in place, as long as the developer hasn't shared the database it was applied to. Editing it locally means they need `npm -w api run db:migrate` again, possibly with a reset of their local DB, which is worth saying.

A shipped migration with a modified `migration.sql` in the working tree (`git diff main -- <file>` non-empty) is itself a blocker finding: someone edited history.

If there's no `main` branch or no git, say so and treat every migration as shipped (the safe assumption).

### 3. Review each migration against the checklist

Go through `references/checklist.md` for every migration. Read the SQL statement by statement, not by keyword: `DROP INDEX` followed by `CREATE INDEX` on the same columns is a rebuild, not a loss; a `DELETE` inside a backfill with a precise `WHERE` is different from one without.

Look at migrations in sequence, since some problems only show across them: a column renamed as drop + add, an FK added in one migration over a column created without an index in another, a constraint relaxed and then dropped.

Also compare the final state the migrations produce with `schema.prisma`. Prisma can diff them (`prisma migrate diff --from-migrations prisma/migrations --to-schema prisma/schema.prisma`), but in this repo it requires `datasource.shadowDatabaseUrl` in `api/prisma7.config.ts`, which isn't configured, so do the comparison by reading: every model, field, `@unique`, `@@index` and relation in the schema should have a matching statement in some migration, and vice versa. Hand-written SQL that the Prisma schema can't express (a `CHECK` constraint, a partial index, a trigger) is legitimate and not drift, as long as it carries a comment explaining it, like the `Project_key_format_check` in `create_project`.

### 4. Assign a severity

| Severity | Meaning |
|---|---|
| **Blocker** | Will lose data, break `migrate deploy`, or open a security hole if applied as is. Don't merge. |
| **High** | Likely to cause production incidents or corrupt the domain (orphan rows, cascade that deletes history, deploy failing on existing rows). Fix before merging. |
| **Medium** | Real risk under some conditions (lock on a large table, missing FK index, permissive default). Fix soon or justify. |
| **Info** | Worth knowing; no change required (intentional destructive step that is already safe, style, a hint for the next migration). |

Rate by consequence in this project, not by keyword. A `DROP TABLE` of a table created in the same unshipped branch is Info; a `DROP COLUMN` on `User` in a shipped migration is a Blocker.

### 5. Write the report

Use this structure:

```markdown
# Prisma migration review

**Scope:** N migrations (list or range) · **Shipped:** … · **Local:** …
**Verdict:** one line, e.g. "2 blockers, do not merge" or "no problems found"

## Findings

### [BLOCKER] Short title
- **Where:** `api/prisma/migrations/<folder>/migration.sql:<line>`
- **Category:** destructive | referential integrity | security
- **Problem:** what the SQL does and what goes wrong, concretely (which data, which rows, when).
- **Fix:** the corrected SQL or schema change. For a shipped migration, the content of the new corrective migration and how to create it.

(…one block per finding, most severe first…)

## Checked and fine
Short bullets of what was checked and found OK in each category, so the user knows a clean section was reviewed, not skipped.

## Next step
Offer to apply the fixes, naming them by number, and say what applying them would change (which files, whether a new migration is created, whether the local DB needs `db:migrate` again).
```

If there are no findings, say so plainly in the verdict and keep the "Checked and fine" section. Don't invent findings to fill the report, and don't pad it with generic advice that applies to every database.

Number findings in order (1, 2, 3…) so the user can say "fix 1 and 3".

## Applying fixes (only when asked)

When the user asks to fix findings:

- **Local migration:** edit its `migration.sql` (and `schema.prisma` if the fix changes the model), then tell the user to re-run `npm -w api run db:migrate` (it may ask to reset the local DB).
- **Shipped migration:** leave it untouched. Change `schema.prisma` if needed and create a new migration with `npm -w api run db:migrate -- --name <short_name> --create-only`, then edit the generated SQL for anything Prisma can't express (backfills, `CHECK`, data fixes). `--create-only` writes the file without applying it, so the user can review it first. This command needs the Docker DB (`docker compose up -d db`); ask before running it.
- Keep each fix small and explain it, and follow the repo's commit conventions if the user asks you to commit.
