---
paths:
  - "api/**/*.spec.ts"
  - "api/**/*.e2e-spec.ts"
  - "api/vitest.config*.ts"
---

# api — test conventions

- Vitest, not Jest: mocks are `vi.fn()`. Globals are on (`describe`, `it`, `expect`, `vi`, hooks): don't import them.
- e2e config is `api/vitest.config.e2e.ts`; it loads `api/.env.test`, and `pretest:e2e` regenerates the Prisma client and applies migrations to the test database.

## Structure: Arrange, Act, Assert

Every `it` follows AAA, with the three blocks separated by a blank line and in that order: set up the inputs and mocks, make **one** call to the unit under test (or one HTTP request), then assert. Don't interleave acts and asserts; if you need a second act, write a second test. Setup that every test in a `describe` shares goes in a hook, not repeated in each Arrange.

```ts
it('maps duplicate email to 409', async () => {
  repo.create.mockRejectedValue(new UserEmailAlreadyExistsError('a@b.co'));

  const result = service.register({ name: 'Ana', email: 'a@b.co', password: 'password1' });

  await expect(result).rejects.toBeInstanceOf(ConflictException);
});
```

## Hooks own setup and teardown

Never create an app, connection, module, mock or database row at `describe` level or inline in a test without a matching cleanup. Everything a test file creates, it creates in a hook and destroys in the paired hook:

- `beforeAll` / `afterAll`: expensive, shared resources. The Nest app (`Test.createTestingModule(...).compile()` → `createNestApplication()` → `init()`), `PrismaService`, users and tokens shared by the file. `afterAll` deletes the rows the file created and calls `await app.close()` (this also closes the Prisma connection).
- `beforeEach` / `afterEach`: per-test state. Build the service under test and its mocks fresh in `beforeEach` (`vi.resetAllMocks()` plus a new instance), and reset the tables the tests write to, so each test starts from a known state and order doesn't matter. Use `afterEach` to undo anything a test changes globally (`vi.useRealTimers()`, `vi.restoreAllMocks()`, env vars).
- e2e files share one Postgres database (`api/.env.test`), so clean up only what the file owns: scope deletes to the file's own data (e.g. a file-specific email such as `projects@example.com`) and never truncate tables other suites depend on.
