# apps/api — Claude guide

NestJS 11 + Prisma 6 + Postgres. REST API at `:4000`, prefix `/api`. Swagger at `/api/docs`.

## Hard rules (api-specific)

1. **DTOs are derived from Zod schemas in `@workspace/shared`.** Use `nestjs-zod`'s `createZodDto`. Don't write class-validator decorators by hand.
2. **Prisma access only through `PrismaService`.** Don't `new PrismaClient()` anywhere.
3. **Block payload is double-validated.** On write, the controller's DTO validates input against `landingSchema`. On read, the service re-parses `blocks` field from DB through `z.array(blockSchema)` before returning. This catches drift.
4. **Errors.** Use NestJS exceptions but ensure they pass through `HttpExceptionFilter` (`src/common/filters/`) which produces the standard error envelope (see `docs/api-contract.md`).
5. **No raw SQL.** Use Prisma. Migrations only via `prisma migrate dev`. Commit the generated migration folder.
6. **Logging.** Use `nestjs-pino` (`Logger` injected from `nestjs-pino`). No `console.log`.
7. **Swagger.** Every controller method gets `@ApiOperation`, `@ApiResponse`. Tags: `landings`.
8. **Module structure.** Single feature module: `LandingsModule` in `src/landings/`. Common cross-cutting in `src/common/`. Don't introduce new modules without need.

## Procedure: add a new endpoint

1. Define request/response Zod schema in `packages/shared/src/api/`.
2. Generate DTO classes via `createZodDto(...)` in `apps/api/src/landings/dto/`.
3. Add controller method, service method, Prisma query.
4. Add Swagger decorators.
5. Update `docs/api-contract.md` in the same commit.
6. Add at least one unit test for the service method (Vitest).

## Don't

- Don't touch DB outside Prisma.
- Don't leak Prisma types out of the service layer — return shaped DTOs.
- Don't catch errors silently. Either translate to a proper HttpException or let it bubble.
- Don't duplicate schemas — if you need a new shape, add it to `@workspace/shared`.
