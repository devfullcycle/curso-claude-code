import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { createOpenApiDocument } from './openapi.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({ origin: process.env.WEB_URL ?? 'http://localhost:3000' });

  SwaggerModule.setup('docs', app, () => createOpenApiDocument(app));

  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
