# ADR 0006: NestJS on backend

## Status

Accepted

## Context

The backend needs to:

- Expose a REST API with 8 endpoints.
- Validate request bodies using the Zod schemas from `@workspace/shared`.
- Generate OpenAPI/Swagger documentation.
- Log structured JSON (pino).
- Connect to Postgres via Prisma.
- Be demonstrable as a production-quality Node.js backend in a portfolio/test-task context.

The frontend is already Next.js, which provides its own API routes. Using Next.js API routes for the backend would be the simplest path, but the spec explicitly requires NestJS.

## Decision

Use **NestJS 11** with the following module structure:

```
src/
├── main.ts              # Bootstrap, global prefix, Swagger, cors, helmet, pino
├── app.module.ts        # Root module
├── landings/            # Feature module: controller + service + DTOs
├── prisma/              # PrismaModule (global) + PrismaService
└── common/
    ├── filters/         # HttpExceptionFilter — uniform error envelope
    ├── pipes/           # ZodValidationPipe
    └── interceptors/    # LoggingInterceptor
```

Key integrations:

- `nestjs-zod` — `createZodDto` wraps Zod schemas as NestJS DTO classes.
- `@nestjs/swagger` — OpenAPI spec auto-generated at `/api/docs`.
- `nestjs-pino` — pino logger injected as NestJS `Logger`.

## Consequences

- **Positive:** Demonstrates NestJS patterns (modules, DI, decorators, pipes, filters, interceptors) which are part of the evaluation criteria.
- **Positive:** `@nestjs/swagger` + `nestjs-zod` generate Swagger docs with minimal boilerplate.
- **Positive:** Clean module boundaries — easy to add new feature modules if the app grows.
- **Positive:** `nestjs-pino` gives structured JSON logs compatible with log aggregation tools.
- **Negative:** NestJS has significant boilerplate (module file, service, controller, DTOs) compared to Express/Fastify route files.
- **Negative:** Cold start is slower than a plain Express app due to the DI container setup. Acceptable for a local dev tool.
- **Negative:** Adds `nestjs-zod` as an integration layer between Zod and NestJS. Requires keeping `nestjs-zod` version compatible with both `zod` and `@nestjs/common`.

## Alternatives considered

- **Next.js API routes:** Would eliminate the separate backend entirely. Rejected — the spec explicitly requires NestJS.
- **Express + Zod:** Simpler, less opinionated. Rejected — NestJS is explicitly required.
- **Fastify (standalone):** Good performance, but loses NestJS DI and decorators. Rejected.
- **tRPC:** Type-safe end-to-end without REST. Interesting, but adds complexity and the spec calls for REST + Swagger. Rejected.
