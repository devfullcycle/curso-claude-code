import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerModule,
  type OpenAPIObject,
} from '@nestjs/swagger';

/** Single source of the OpenAPI document, served at /docs and exported for the web types. */
export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('FullCycle Jira API')
    .setVersion('0.0.1')
    .addBearerAuth()
    .build();
  return SwaggerModule.createDocument(app, config);
}
