import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { createOpenApiDocument } from './openapi.js';

// Writes api/openapi.json, the contract the web generates its types from.
// Preview mode registers the routes without instantiating providers, so no
// database connection or env vars are needed.
async function exportOpenApi() {
  const app = await NestFactory.create(AppModule, {
    preview: true,
    logger: false,
  });
  const document = createOpenApiDocument(app);
  const output = resolve(import.meta.dirname, '../openapi.json');
  await writeFile(output, `${JSON.stringify(document, null, 2)}\n`);
  await app.close();
  console.log(`OpenAPI document written to ${output}`);
}
await exportOpenApi();
