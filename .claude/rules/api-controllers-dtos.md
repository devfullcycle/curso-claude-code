---
paths:
  - "api/src/**/dto/**"
  - "api/src/**/*.controller.ts"
---

# api — controllers and DTOs

- Request validation uses **class-validator DTOs** with the global `ValidationPipe`. Do not introduce Zod/Valibot/Standard Schema validation, even though Nest supports it.
- DTO classes are PascalCase in kebab-case files with the `.dto.ts` suffix (`create-issue.dto.ts`), inside the feature's `dto/` folder. Their properties rely on the `strictPropertyInitialization: false` exception.
- A route handler can return a web `Response`, a `ReadableStream` or an async generator, and Nest streams it as it's produced (https://docs.nestjs.com/http/streaming-responses.md).
