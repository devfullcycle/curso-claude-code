import { config } from 'dotenv';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Files share one database and some reset whole tables (projects), so
    // running them in parallel would let one file wipe another's rows.
    fileParallelism: false,
    env: config({ path: '.env.test', quiet: true }).parsed,
  },
});
